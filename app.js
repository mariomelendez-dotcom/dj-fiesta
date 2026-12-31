"use strict";
const $=id=>document.getElementById(id), KEYS=Object.keys(G).sort((a,b)=>(b==="hora")-(a==="hora"));
const get=(k,d)=>{try{const v=localStorage.getItem("dj_"+k);return v===null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{const put=()=>localStorage.setItem("dj_"+k,JSON.stringify(v));
  try{put()}catch(e){if(k!=="memo")try{localStorage.removeItem("dj_memo");put()}catch(e2){}}}; // si se llena, primero se sueltan las búsquedas
const redirect=location.origin+location.pathname, wait=ms=>new Promise(r=>setTimeout(r,ms));
const say=t=>$("msg").textContent=t||"";
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]/g,"");
const base=s=>s.replace(/^(.+?)\s*[(\[].*$/,"$1").replace(/ - .*$/,"");
const mmss=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const NEED="playlist-modify-private", STALE=14*864e5, VER=3, NOW_MAX=12, GAP_SLOW=2500, GAP_FAST=350, LIST=60, LOW=8;

let mode=get("mode",null), list=get("list",[]), pos=get("pos",-1), reqs=get("reqs",[]), energy=get("energy",3), when=get("when","end");
let played=new Set(get("played",[])), banned=new Set(get("banned",[]));
let info=get("info",{}), pools={}, pending=null, now=null, moving=false, seq=0, endT=null, pollT=null, coolUntil=get("cool",0), strikes=0, lastQ=0, prepping=false, slow=false;

/* ---------- Sesión (PKCE, sin client secret) ---------- */
async function login(){
  const id=$("cid").value.trim(); if(!id)return say("Falta el Client ID"); set("cid",id);
  const abc="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const ver=[...crypto.getRandomValues(new Uint8Array(64))].map(x=>abc[x%62]).join(""); set("ver",ver);
  const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ver));
  const ch=btoa(String.fromCharCode(...new Uint8Array(h))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  location.href="https://accounts.spotify.com/authorize?"+new URLSearchParams({client_id:id,response_type:"code",redirect_uri:redirect,code_challenge_method:"S256",code_challenge:ch,scope:"user-read-playback-state user-modify-playback-state "+NEED});
}
async function token(body){
  const r=await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:get("cid",""),...body})});
  const j=await r.json();
  if(!r.ok){if(j.error==="invalid_grant")set("tok",null);throw new Error("Sesión de Spotify vencida: recarga la página y conecta de nuevo")}
  const o=get("tok",null)||{};
  set("tok",{a:j.access_token,r:j.refresh_token||o.r,s:j.scope||o.s||"",exp:Date.now()+(j.expires_in-60)*1e3});
}
let refreshing=null;
const refresh=()=>refreshing||(refreshing=token({grant_type:"refresh_token",refresh_token:get("tok").r}).finally(()=>refreshing=null));
async function api(path,opt={},retry=2){
  if(path.startsWith("/search")&&Date.now()<coolUntil)throw new Error("Spotify pidió pausar las búsquedas "+Math.ceil((coolUntil-Date.now())/6e4)+" min. Lo ya preparado sigue funcionando");
  let t=get("tok",null); if(!t)throw new Error("Conecta Spotify de nuevo (recarga la página)");
  if(Date.now()>t.exp){await refresh();t=get("tok")}
  const r=await fetch("https://api.spotify.com/v1"+path,{method:opt.method||"GET",headers:{Authorization:"Bearer "+t.a,"Content-Type":"application/json"},body:opt.body?JSON.stringify(opt.body):undefined});
  if(r.status===401&&retry){await refresh();return api(path,opt,retry-1)}
  if(r.status===429){
    const h=+r.headers.get("Retry-After"), s=h||[30,60,180,600][Math.min(strikes++,3)];
    if(s<=15&&retry){await wait(s*1e3);return api(path,opt,retry-1)}
    if(path.startsWith("/search")){coolUntil=Date.now()+s*1e3;set("cool",coolUntil);status();return api(path,opt,0)}
    throw new Error("Spotify está saturado. Intenta de nuevo en "+s+" s");
  }
  const txt=await r.text(); let j=null; try{j=JSON.parse(txt)}catch(e){}
  if(!r.ok){
    if(r.status===404)throw new Error("Abre Spotify en la tablet, reproduce algo un segundo y vuelve aquí");
    throw new Error("Spotify "+r.status+": "+(j?.error?.message||txt||"sin detalle"));
  }
  return j;
}

/* ---------- Catálogo: éxitos primero ---------- */
const BAD=/karaoke|tribute|tributo|made famous|en el estilo|originally performed|ringtone|8d audio|sped up|slowed|nightcore/i;
const LIVE=/\b(live|en vivo|en directo|remix|acoustic|acústic)/i;
const hkey=k=>k==="res"?"hit40_res":"hit2_"+k;
if(!get("fix1",0)){for(const k of ["hit2_csv","art2_csv","mix_csv"])localStorage.removeItem("dj_"+k);set("fix1",1)}
const hitsOf=k=>k==="res"?get("hit40_res",RESCATE):get("hit2_"+k,G[k].h), artsOf=k=>k==="res"?[]:get("art2_"+k,G[k].a);
const inMix=k=>get("mix_"+k,!NOMIX.includes(k));
const parse=t=>[...new Map(t.split("\n").map(l=>l.split("|").map(s=>s.trim())).filter(p=>p[0]&&p[1]).map(p=>[norm(p[0])+"|"+norm(p[1]),p])).values()].map(p=>({n:p[0],a:p[1],e:Math.min(5,Math.max(1,+p[2]||3))}));
const slim=(t,g,e,tier)=>({u:t.uri,n:t.name,a:t.artists.map(a=>a.name).join(", "),i:(t.album.images||[]).at(-2)?.url||(t.album.images||[])[0]?.url||"",d:t.duration_ms,x:!!t.explicit,g,e,tier});
const okTrack=t=>t&&t.uri&&t.is_playable!==false&&!BAD.test(t.name+" "+t.album.name+" "+t.artists.map(a=>a.name).join(" "));
const byArtist=(t,a)=>t.artists.some(x=>{const p=norm(x.name),q=norm(a);return p.includes(q)||(p.length>4&&q.includes(p))});
const sameSong=(t,n)=>{const p=norm(base(t.name)),q=norm(base(n));return p===q||(q.length>4&&p.startsWith(q))||(p.length>4&&q.startsWith(p))};
const memo=new Map(Object.entries(get("memo",{}))), inflight=new Map();
const lite=t=>({uri:t.uri,name:t.name,explicit:t.explicit,duration_ms:t.duration_ms,album:{name:t.album.name,images:(t.album.images||[]).slice(-2)},artists:t.artists.map(a=>({name:a.name}))});
const saveMemo=()=>set("memo",Object.fromEntries([...memo].filter(([q])=>!q.startsWith("track:"))));
saveMemo();
let gate=Promise.resolve();
const turn=()=>gate=gate.then(async()=>{const g=slow?GAP_SLOW:GAP_FAST, d=lastQ+g-Date.now();if(d>0)await wait(Math.min(d,g));lastQ=Date.now()});
const search=(q,off=0)=>{
  const key=off?q+"#"+off:q;
  if(memo.has(key))return Promise.resolve(memo.get(key));
  if(!inflight.has(key))inflight.set(key,(async()=>{
    await turn(); const j=await api("/search?"+new URLSearchParams({q,type:"track",limit:10,...(off?{offset:off}:{})}));
    strikes=0; const l=j.tracks.items.filter(okTrack).map(lite); memo.set(key,l); if(!q.startsWith("track:"))saveMemo(); return l;
  })().finally(()=>inflight.delete(key)));
  return inflight.get(key);
};
async function each(arr,fn){let i=0;await Promise.all([0,1,2].map(async()=>{while(i<arr.length){await fn(arr[i++])}}))}
async function findHit(h,g){
  const it=(await search(`track:"${base(h.n).replace(/"/g,"")}" artist:"${h.a.replace(/"/g,"")}"`)).filter(t=>byArtist(t,h.a)&&sameSong(t,h.n));
  const t=it.find(t=>!LIVE.test(t.name))||it[0]; return t?slim(t,g,h.e,1):null;
}
const loading={}, partial=new Set(), ids=get("ids",{});
const hid=h=>norm(h.n)+"|"+norm(h.a);
async function lookup(h,g){ // cada éxito se busca una sola vez y queda guardado en la tablet
  const id=hid(h); if(!(id in ids)){ids[id]=await findHit(h,g)||0;set("ids",ids)}
  return ids[id]?{...ids[id],g,e:h.e,tier:1}:null;
}
const ver=k=>k==="res"?1:G[k]?.v||0;
const fresh=(k,c)=>!!c&&c.v===VER&&(c.gv||0)===ver(k)&&Date.now()-c.t<STALE;
function pool(k){
  if(pools[k]&&(!partial.has(k)||Date.now()<coolUntil))return Promise.resolve(pools[k]);
  const c=get("pool_"+k,null); if(fresh(k,c))return Promise.resolve(pools[k]=c.l);
  return loading[k]||(loading[k]=makePool(k).finally(()=>delete loading[k]));
}
async function makePool(k){
  const g=k==="res"?"Rescate":G[k].n, ge=k==="res"?5:G[k].e, hits=parse(hitsOf(k)), out=[], seen=new Set(), raw=[], got=new Set();
  const add=t=>{const key=norm(base(t.n))+"|"+norm(t.a.split(",")[0]);if(!seen.has(key)){seen.add(key);out.push(t)}};
  let blocked=null;
  await each(artsOf(k),async s=>{if(blocked)return;try{
    const free=s.startsWith("?"), y=G[k].y?" year:"+G[k].y:"";
    const q=free?s.slice(1)+y:`artist:"${s}"${y}`;
    for(let pg=0;pg<(free?1:G[k].pages||1);pg++){
      const it=await search(q,pg*10);
      it.filter(t=>free||byArtist(t,s)).forEach((t,i)=>raw.push([t,pg*10+i]));
      if(it.length<5)break;
    }
  }catch(e){blocked=e}});
  const miss=[]; let todo=0, budget=NOW_MAX;
  hits.forEach((h,i)=>{const m=raw.find(([t])=>byArtist(t,h.a)&&sameSong(t,h.n)&&!LIVE.test(t.name));if(!m)return miss.push(h);
    const t=slim(m[0],g,h.e,1); add(t); ids[hid(h)]=ids[hid(h)]||t});
  set("ids",ids);
  const lost=[];
  await each(miss,async h=>{
    if(!(hid(h) in ids)&&(blocked||budget--<=0)){todo++;return}
    try{const t=await lookup(h,g);t?add(t):lost.push(h.n+" ("+h.a+")")}catch(e){blocked=e;todo++}});
  raw.filter(([t])=>t.duration_ms>9e4&&t.duration_ms<6e5).sort((a,b)=>a[1]-b[1]).forEach(([t,i])=>add(slim(t,g,ge,i<(G[k]?.top||5)&&!LIVE.test(t.name)?2:3)));
  if(blocked){if(!out.length)throw blocked;pools[k]=out;partial.add(k);return out} // incompleto: no se guarda
  pools[k]=out; partial.delete(k);
  set("pool_"+k,{v:VER,gv:ver(k),t:Date.now(),l:out,lost,todo}); return out;
}
const usable=(l,skip)=>l.filter(t=>!banned.has(t.u)&&!skip.has(t.u)&&!($("clean").checked&&t.x)&&!($("only").checked&&t.tier>2));
const heat=e=>Math.pow(2,(e-3)*(energy-3)*1.1);
const draw=(l,w)=>l.map(x=>[Math.pow(Math.random(),1/w(x)),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
const weight=t=>[0,4,1.5,.5][t.tier]*heat(t.e);
function spread(l){ // evita el mismo artista dos veces seguidas
  const o=[],r=[...l];while(r.length){const last=o.length?norm(o.at(-1).a.split(",")[0]):"";let i=r.findIndex(t=>norm(t.a.split(",")[0])!==last);o.push(r.splice(i<0?0:i,1)[0])}return o;
}
const wanted=()=>get("wanted",[]);
const remember=t=>set("wanted",[...wanted().filter(x=>x.u!==t.u),{...t,g:"Pedidos",tier:1}]);
async function build(m,n,skip){
  if(m==="ped"){ // primero los pedidos; después sigue el último género para que no se corte
    const all=wanted().filter(t=>!banned.has(t.u)&&!($("clean").checked&&t.x)); if(!all.length)throw new Error("Todavía no hay pedidos. Busca una canción en Pedidos y toca Poner siguiente");
    let l=all.filter(t=>!skip.has(t.u)&&!played.has(t.u)); if(!l.length&&mode!=="ped")l=all.filter(t=>!skip.has(t.u));
    l.forEach(t=>info[t.u]=t); l=l.slice(0,n);
    let more=[]; if(l.length<n)try{more=await build(get("last","mix"),n-l.length,new Set([...skip,...all.map(t=>t.u)]))}catch(e){if(!l.length)throw e}
    return [...l,...more];
  }
  const take=(l,c,sk)=>{let u=usable(l,new Set([...sk,...played]));if(u.length<Math.min(c,3)){l.forEach(t=>played.delete(t.u));u=usable(l,sk)}return draw(u,weight).slice(0,c)};
  let out=[];
  if(m!=="mix")out=spread(take(await pool(m),n,skip));
  else{
    const ks=KEYS.filter(inMix); if(!ks.length)throw new Error("No hay géneros incluidos en el Mix");
    const cached=k=>pools[k]||get("pool_"+k,null);
    for(const k of draw(ks,()=>1)){if(ks.filter(cached).length>=Math.min(4,ks.length))break;await pool(k)}
    const ready=ks.filter(cached); for(const k of ready)await pool(k);
    const sk=new Set(skip); let prev=null, idle=0;
    while(out.length<n&&idle<ready.length*2){
      let cyc=draw(ready,k=>heat(G[k].e)); if(cyc.length>1&&cyc[0]===prev)cyc.push(cyc.shift());
      for(const k of energy===3?cyc:cyc.slice(0,Math.ceil(cyc.length*.6))){
        const b=spread(take(pools[k],3,sk)); if(!b.length)idle++;
        b.forEach(t=>sk.add(t.u)); out.push(...b); prev=k; if(out.length>=n)break;
      }
      idle++;
    }
  }
  out.forEach(t=>info[t.u]=t); return out.slice(0,n);
}
let doing="";
function status(){
  const w=Math.ceil((coolUntil-Date.now())/1000), el=$("state");
  el.textContent=w>0?"Spotify pausó las búsquedas. Se reintenta solo en "+(w>90?Math.ceil(w/60)+" min":w+" s")+". La música preparada sigue funcionando.":doing;
  const n=$("count");if(n)n.textContent="Éxitos ya buscados: "+done()+" de "+total();
}
const allIds=()=>[...new Set([...KEYS,"res"].flatMap(k=>parse(hitsOf(k)).map(hid)))];
const total=()=>allIds().length, done=()=>allIds().filter(i=>i in ids).length;
async function prepare(quiet){
  if(prepping)return; prepping=true; slow=true;
  try{for(const k of [...KEYS,"res"]){
    const c=get("pool_"+k,null); if(fresh(k,c))continue;
    doing="Preparando "+(G[k]?.n||"Rescate")+"..."; status(); await pool(k); report();
  }}catch(e){if(!quiet)say(e.message)}
  prepping=false; doing=""; report(); fill();
}
let filling=false, again=null;
async function fill(){ // completa despacio los éxitos que faltan y los agrega al género
  if(filling)return; filling=true; slow=true; clearTimeout(again);
  try{for(const k of [...KEYS,"res"]){
    let c=get("pool_"+k,null); if(!c){await pool(k);report();c=get("pool_"+k,null)}
    if(!c)throw new Error("Falta terminar "+(G[k]?.n||"Rescate")+". Se reintenta solo");
    if(!c.todo)continue;
    const g=k==="res"?"Rescate":G[k].n;
    for(const h of parse(hitsOf(k))){
      if(hid(h) in ids)continue;
      doing="Buscando "+g+": "+h.n; status();
      const t=await lookup(h,g); c.todo=Math.max(0,c.todo-1);
      if(t){if(!c.l.some(x=>x.u===t.u))c.l.push(t)}else(c.lost=c.lost||[]).push(h.n+" ("+h.a+")");
      set("pool_"+k,c); pools[k]=c.l; status();
    }
    for(const h of parse(hitsOf(k))){const t=ids[hid(h)];if(t&&!c.l.some(x=>x.u===t.u))c.l.push({...t,g,e:h.e,tier:1})}
    c.todo=0; set("pool_"+k,c); pools[k]=c.l; report();
  }
  doing="Toda la música está preparada."}
  catch(e){doing=e.message; again=setTimeout(fill,Math.max(6e4,coolUntil-Date.now()+2000))}
  filling=false; slow=false; report();
}
function report(){
  const r=$("report"); r.replaceChildren();
  for(const k of [...KEYS,"res"]){
    const c=get("pool_"+k,null), p=document.createElement("div");
    if(c){const a=c.l.filter(t=>t.tier===1).length,b=usable(c.l,new Set());
      p.textContent=`${G[k]?.n||"Rescate"}: ${a} éxitos, ${b.length} canciones disponibles, ${(b.reduce((s,t)=>s+t.d,0)/36e5).toFixed(1)} h`+(c.todo?`, faltan ${c.todo} por buscar`:"")+(c.lost?.length?". No encontradas: "+c.lost.join(", "):"");}
    else p.textContent=`${G[k]?.n||"Rescate"}: sin preparar`;
    r.append(p);
  }
  const n=document.createElement("p");n.id="count";r.prepend(n);status();
}

/* ---------- Ver listas ---------- */
function lists(){
  if(!$("dlist").open)return;
  const k=$("lg").value, c=k==="ped"?wanted():pools[k]||get("pool_"+k,null)?.l, f=norm($("lf").value), box=$("ll");
  if(!c){$("lc").textContent="Este género aún no está preparado. Toca Preparar toda la música.";box.replaceChildren();return}
  const all=usable(c,new Set()), l=all.filter(t=>norm(t.n+" "+t.a).includes(f)).sort((a,b)=>a.a.localeCompare(b.a,"es")||a.n.localeCompare(b.n,"es"));
  $("lc").textContent=(f?l.length+" de ":"")+all.length+" canciones, "+(all.reduce((s,t)=>s+t.d,0)/36e5).toFixed(1)+" h, "+new Set(all.map(t=>norm(t.a.split(",")[0]))).size+" artistas";
  box.replaceChildren(...l.map(t=>{
    const d=document.createElement("div"),m=document.createElement("div"),a=document.createElement("div"),b=document.createElement("button"),x=document.createElement("button");
    d.className="song";m.textContent=t.n;a.className="muted";a.textContent=t.a+(t.tier===1?" · Éxito":"");m.append(a);b.textContent="Poner siguiente";x.textContent="Quitar";
    b.onclick=run(async()=>{b.disabled=true;try{await api("/me/player/queue?uri="+encodeURIComponent(t.u),{method:"POST"})}catch(e){b.disabled=false;throw e}
      info[t.u]=t;reqs.push(t.u);remember(t);persist();clearTimeout(endT);b.textContent="Agregada";paint()});
    x.onclick=()=>{if(k==="ped")set("wanted",wanted().filter(y=>y.u!==t.u));else{banned.add(t.u);set("banned",[...banned])}lists()};
    d.append(m,b,x);return d}));
}

/* ---------- Reproducción ---------- */
async function device(){
  const d=(await api("/me/player/devices")).devices.filter(x=>!x.is_restricted);
  const x=d.find(x=>x.is_active)||d.find(x=>x.type==="Tablet")||d[0];
  if(!x)throw new Error("Abre Spotify en la tablet, reproduce algo un segundo y vuelve aquí"); return x;
}
async function faded(act,playing){ // baja volumen, actúa, sube; siempre devuelve el volumen original
  const d=await device(), saved=get("vol0",null), v=saved??d.volume_percent;
  const can=$("smooth").checked&&playing&&d.supports_volume&&v>0, vol=p=>api(`/me/player/volume?volume_percent=${Math.round(v*p)}&device_id=${d.id}`,{method:"PUT"});
  if(!can){await act(d.id);return}
  set("vol0",v);
  try{for(const p of [.7,.4,.15]){await vol(p);await wait(220)}await act(d.id);await wait(350);for(const p of [.4,.7]){await vol(p);await wait(220)}}
  finally{try{await vol(1);set("vol0",null)}catch(e){}}
}
async function start(uris,name){
  if(moving)return; radioStop(); moving=true; clearTimeout(endT);
  try{
    await faded(async id=>{
      await api("/me/player/play?device_id="+id,{method:"PUT",body:{uris}});
      list=uris; pos=0; pending=null; if(name){mode=name;if(name!=="ped")set("last",name)} persist();
      for(const p of ["shuffle?state=false","repeat?state=off"])api("/me/player/"+p+"&device_id="+id,{method:"PUT"}).catch(()=>{});
    },now?.playing);
    say(""); lock();
  }finally{moving=false}
  paint(); poll(900);
}
function persist(){
  const keep=new Set([...list,...reqs,...(pending?.uris||[])]), o={}; for(const u of keep)if(info[u])o[u]=info[u]; info=o;
  set("info",info);set("list",list);set("pos",pos);set("reqs",reqs);set("mode",mode);
}
const run=fn=>async(...a)=>{try{await fn(...a)}catch(e){say(e.message)}};
const rest=()=>list.slice(pos+1);
const inSet=()=>now&&(list.includes(now.u)||now.req);
/* Arma lista nueva para un modo y la pone ya, o la deja lista para el final de la canción */
const change=run(async(m,label,force)=>{
  const my=++seq; const wasSlow=slow; slow=false; say("Buscando éxitos...");
  const l=await build(m,LIST,new Set(now?[now.u]:[])).finally(()=>slow=wasSlow); if(my!==seq)return;
  if(!l.length)throw new Error("No hay canciones disponibles con estos filtros");
  const uris=l.map(t=>t.u);
  if(force||when==="now"||!now?.playing||!inSet())await start(uris,m);
  else{pending={uris,mode:m,label};say("");paint();schedule()}
  prepare(true);
});
function schedule(){
  clearTimeout(endT); if(!now?.playing||moving||reqs.length||!inSet())return;
  if(!pending&&!(mode&&rest().length<=LOW))return;
  const lead=$("smooth").checked?3200:1100, left=now.d-(now.p+Date.now()-now.at)-lead;
  if(left<0)return; endT=setTimeout(run(atEnd),left);
}
async function atEnd(){
  const s=await api("/me/player"); if(!s?.is_playing||s.item?.uri!==now?.u||s.item.duration_ms-s.progress_ms>9000)return poll(500);
  if(pending)return start(pending.uris,pending.mode);
  const r=rest(), more=await build(mode,LIST-r.length,new Set([now.u,...r]));
  await start([...r,...more.map(t=>t.u)],mode);
}
function poll(ms){clearTimeout(pollT);pollT=setTimeout(tick,ms)}
async function tick(){
  let again=10000;
  try{
    if(moving||!get("tok",null))return;
    const s=await api("/me/player"); if(moving)return;
    if(s?.is_playing&&rnow&&Date.now()-rnow.at>5000)radioStop();
    if(!s?.item||!s.item.artists){now=null;paint();return}
    const t=s.item, old=now?.u, changed=old!==t.uri;
    if(!info[t.uri])info[t.uri]=slim(t,"",3,3);
    const ri=reqs.indexOf(t.uri), i=list.indexOf(t.uri);
    now={u:t.uri,n:t.name,a:t.artists.map(a=>a.name).join(", "),i:t.album.images?.[0]?.url||"",d:t.duration_ms,p:s.progress_ms,at:Date.now(),playing:s.is_playing,req:ri>=0||(!changed&&now?.req),url:t.external_urls?.spotify};
    if(ri>=0)reqs.splice(0,ri+1);
    if(i>=0&&!now.req)pos=i;
    if(changed){played.add(t.uri);set("played",[...played].slice(-1500));persist()}
    if(changed&&old&&pending&&!now.req&&i>=0&&s.is_playing){paint();return void run(start)(pending.uris,pending.mode)}
    if(s.is_playing)again=Math.min(again,Math.max(1200,t.duration_ms-s.progress_ms+1200));
    paint(); schedule();
  }catch(e){say(e.message);again=15000}
  finally{poll(again)}
}

/* ---------- Pantalla ---------- */
function paint(){
  $("track").textContent=now?now.n:"Elige un género"; 
  $("artist").textContent=now?now.a+(info[now.u]?.g?" · "+info[now.u].g:"")+(now.req?" · Pedido":""):"";
  const c=$("cover"); if(now?.i){if(c.src!==now.i)c.src=now.i;c.style.visibility="visible"}else c.style.visibility="hidden";
  $("open").hidden=!now?.url; if(now?.url)$("open").href=now.url;
  document.querySelectorAll("[data-k]").forEach(b=>b.className=pending?.mode===b.dataset.k&&pending.mode!==mode?"wait":b.dataset.k===mode?"on":"");
  $("atEnd").className=when==="end"?"on":""; $("atNow").className=when==="now"?"on":"";
  $("pend").hidden=!pending; if(pending)$("pendT").textContent="Al terminar esta canción: "+pending.label;
  $("led").replaceChildren(...[1,2,3,4,5].map(n=>{const i=document.createElement("i");i.style.height=n*20+"%";if(n<=energy)i.className="on";return i}));
  $("led").setAttribute("aria-label","Energía "+energy+" de 5");
  const nx=[...reqs.map(u=>[u,1]),...(pending?pending.uris:rest()).map(u=>[u,0])].slice(0,5);
  $("next").replaceChildren(...nx.map(([u,r])=>{const l=document.createElement("li"),t=info[u];l.textContent=(t?t.n+" - "+t.a:"Canción")+(r?" (pedido)":"");return l}));
}
setInterval(status,1000);
setInterval(()=>{if(!now)return;const p=Math.min(now.d,now.p+(now.playing?Date.now()-now.at:0));$("prog").style.width=p/now.d*100+"%";$("el").textContent=mmss(p);$("left").textContent="Faltan "+mmss(now.d-p)},500);
async function lock(){try{await navigator.wakeLock.request("screen")}catch(e){}}

const pb=document.createElement("button");pb.textContent="Pedidos";pb.dataset.k="ped";pb.onclick=()=>change("ped","Pedidos");$("genres").append(pb);
$("mix").dataset.k="mix"; $("mix").onclick=()=>change("mix","Mix de fiesta");
$("setG").add(new Option("Mix de fiesta","mix"));
for(const k of KEYS){
  const b=document.createElement("button");b.textContent=G[k].n;b.dataset.k=k;b.onclick=()=>change(k,G[k].n);$("genres").append(b);
  $("sel").add(new Option(G[k].n,k));$("setG").add(new Option(G[k].n,k));
}
$("sel").add(new Option("Rescate","res"));
for(const k of KEYS)$("lg").add(new Option(G[k].n,k));
$("lg").add(new Option("Pedidos","ped"));
$("dlist").ontoggle=lists;$("lg").onchange=()=>{$("lf").value="";lists()};$("lf").oninput=lists;
$("atEnd").onclick=()=>{when="end";set("when",when);paint()};
$("atNow").onclick=()=>{when="now";set("when",when);paint()};
$("goNow").onclick=run(async()=>{if(pending)await start(pending.uris,pending.mode)});
const bump=d=>()=>{const e=Math.min(5,Math.max(1,energy+d));if(e===energy)return;energy=e;set("energy",e);paint();if(mode)change(pending?.mode||mode,"energía "+e+" de 5")};
$("less").onclick=bump(-1);$("more").onclick=bump(1);
$("skip").onclick=run(async()=>{
  if(moving)return; radioStop();
  if(pending&&!reqs.length)return start(pending.uris,pending.mode);
  moving=true;clearTimeout(endT);
  try{await faded(id=>api("/me/player/next?device_id="+id,{method:"POST"}),now?.playing)}finally{moving=false}
  poll(700);
});
$("pause").onclick=run(async()=>{
  radioStop();
  const s=await api("/me/player");
  if(s?.is_playing)await api("/me/player/pause",{method:"PUT"});
  else await api("/me/player/play?device_id="+(await device()).id,{method:"PUT"});
  poll(500);
});
/* mover dentro de la canción o volver a la anterior */
async function seek(to){
  radioStop(); const s=await api("/me/player"); if(!s?.item)throw new Error("No hay ninguna canción sonando");
  const ms=Math.min(Math.max(0,to(s.progress_ms)),s.item.duration_ms-2000);
  clearTimeout(endT); await api("/me/player/seek?position_ms="+Math.round(ms),{method:"PUT"});
  if(now){now.p=ms;now.at=Date.now()} poll(700);
}
$("again").onclick=run(()=>seek(()=>0));
$("back").onclick=run(()=>seek(p=>p-15000));
$("fwd").onclick=run(()=>seek(p=>p+15000));
$("prev").onclick=run(async()=>{
  if(moving)return; radioStop(); moving=true; clearTimeout(endT);
  try{await faded(id=>api("/me/player/previous?device_id="+id,{method:"POST"}),now?.playing)}
  catch(e){throw /403/.test(e.message)?new Error("No hay canción anterior en esta lista"):e}
  finally{moving=false; poll(700)}
});
$("ban").onclick=()=>{if(!now)return;banned.add(now.u);set("banned",[...banned]);$("skip").onclick()};
$("rescue").onclick=run(async()=>{
  ++seq; let t;
  const c=pools.res||get("pool_res",null)?.l;
  if(c){let u=usable(c,played);if(!u.length)u=usable(c,new Set(now?[now.u]:[]));t=draw(u,()=>1)[0]}
  else for(const h of draw(parse(hitsOf("res")),()=>1).slice(0,5)){t=await findHit(h,"Rescate");if(t&&!banned.has(t.u)&&!($("clean").checked&&t.x))break;t=null}
  if(!t)throw new Error("No encontré un éxito de rescate disponible");
  info[t.u]=t; const r=(pending?pending.uris:rest()).filter(u=>u!==t.u), m=pending?.mode||mode;
  await start([t.u,...r],m);
});
$("rq").onsubmit=e=>{e.preventDefault();run(async()=>{
  const q=$("q").value.trim();if(!q)return; $("q").blur();
  const l=(await search(q)).slice(0,6), box=$("res");
  if(!l.length){box.textContent="Sin resultados";return}
  box.replaceChildren(...l.map(t=>{
    const x=slim(t,"",3,2),d=document.createElement("div"),i=document.createElement("img"),m=document.createElement("div"),b=document.createElement("button"),a=document.createElement("div");
    d.className="hit";i.src=x.i;i.alt="";m.textContent=x.n+(x.x?" (explícita)":"");a.className="muted";a.textContent=x.a;m.append(a);b.textContent="Poner siguiente";
    b.onclick=run(async()=>{b.disabled=true;try{await api("/me/player/queue?uri="+encodeURIComponent(x.u),{method:"POST"})}catch(e){b.disabled=false;throw e}
      x.g="";info[x.u]=x;reqs.push(x.u);remember(x);persist();clearTimeout(endT);b.textContent="Agregada";paint()});
    d.append(i,m,b);return d}));
})()};
$("mkset").onclick=run(async()=>{
  const out=$("setOut"); out.replaceChildren();
  if(!(get("tok",{}).s||"").includes(NEED)){
    const b=document.createElement("button");b.textContent="Dar permiso para guardar playlists";b.onclick=run(login);out.append(b);return}
  const m=$("setG").value,h=+$("setH").value; say("Armando el set...");
  if(m==="mix")for(const k of KEYS.filter(inMix))await pool(k);
  const keep=new Set(played), l=await build(m,h*17+10,new Set()); played=keep;
  let ms=0; const pick=l.filter(t=>{if(ms>=h*36e5)return false;ms+=t.d;return true});
  if(!pick.length)throw new Error("No hay canciones para el set");
  if(m!=="mix")pick.sort((a,b)=>a.e-b.e);
  const name="DJ Fiesta - "+(m==="mix"?"Mix":G[m].n)+" "+h+"h";
  const p=await api("/me/playlists",{method:"POST",body:{name,description:"Creado con DJ de Fiesta",public:false}});
  for(let i=0;i<pick.length;i+=100)await api("/playlists/"+p.id+"/items",{method:"POST",body:{uris:pick.slice(i,i+100).map(t=>t.u)}});
  say(""); const a=document.createElement("a");a.className="btn";a.target="_blank";a.rel="noopener";a.href=p.external_urls?.spotify||"https://open.spotify.com/playlist/"+p.id;a.textContent="Abrir en Spotify y tocar Mix";
  out.append(name+": "+pick.length+" canciones, "+(ms/36e5).toFixed(1)+" h. ",a);
});
$("prep").onclick=()=>prepare(false);
/* Una playlist privada en Spotify por cada lista; al repetir se actualizan, no se duplican */
let saving=false;
$("allpl").onclick=run(async()=>{
  const out=$("plOut"); out.replaceChildren();
  if(!(get("tok",{}).s||"").includes(NEED)){
    const b=document.createElement("button");b.textContent="Dar permiso para guardar playlists";b.onclick=run(login);out.append(b);return}
  if(saving)return; saving=true;
  try{
    const all=KEYS.map(k=>[k,G[k].n,get("pool_"+k,null)?.l]).concat([["res","Rescate",get("pool_res",null)?.l],["ped","Pedidos",wanted()]]);
    const done=get("plists",{}), missing=[]; let ok=0;
    for(const [k,n,l] of all){
      const uris=usable(l||[],new Set()).map(t=>t.u);
      if(!uris.length){if(k!=="ped")missing.push(n);continue}
      const sig=uris.join();
      let h=0; for(let i=0;i<sig.length;i++)h=(h*31+sig.charCodeAt(i))|0;
      const p=done[k]||{};
      if(p.h!==h){
        out.textContent="Guardando "+n+" ("+uris.length+" canciones)...";
        if(!p.id){p.id=(await api("/me/playlists",{method:"POST",body:{name:"DJ Fiesta - "+n,description:"Creado con DJ de Fiesta",public:false}})).id;done[k]=p;set("plists",done)}
        for(let i=0;i<uris.length;i+=100){
          await api("/playlists/"+p.id+"/items",{method:i?"POST":"PUT",body:{uris:uris.slice(i,i+100)}}); await wait(500)}
        p.h=h; done[k]=p; set("plists",done);
      }
      ok++;
    }
    out.textContent="Listo: "+ok+" playlists en tu Spotify, con nombre DJ Fiesta."+(missing.length?" Sin preparar: "+missing.join(", ")+".":"");
  }catch(e){out.textContent="Se detuvo: "+e.message+". Vuelve a tocar el botón y sigue donde quedó."}
  finally{saving=false}
});
/* Pasar la música preparada a otro dispositivo (sin la sesión de Spotify) */
const SHARE=/^dj_(pool_|hit\d*_|art2_|mix_|ids$|wanted$|banned$|cid$|plists$)/;
$("exp").onclick=()=>{
  const data={}; for(const k of Object.keys(localStorage))if(SHARE.test(k))data[k]=localStorage.getItem(k);
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify({app:"dj-fiesta",data})],{type:"application/json"}));
  a.download="dj-fiesta-musica.json"; document.body.append(a); a.click(); a.remove();
  say("Archivo guardado en Descargas: dj-fiesta-musica.json");
};
$("imp").onclick=()=>$("impf").click();
$("impf").onchange=run(async()=>{
  const f=$("impf").files[0]; if(!f)return; $("impf").value="";
  let j; try{j=JSON.parse(await f.text())}catch(e){}
  if(j?.app!=="dj-fiesta"||!j.data)throw new Error("Ese archivo no es de DJ Fiesta");
  localStorage.removeItem("dj_memo");
  try{for(const [k,v] of Object.entries(j.data))if(SHARE.test(k))localStorage.setItem(k,v)}
  catch(e){throw new Error("No hay espacio en este navegador para importar")}
  location.reload();
});
for(const [id,d] of [["clean",true],["only",true],["smooth",true]]){$(id).checked=get(id,d);$(id).onchange=()=>{set(id,$(id).checked);if(id!=="smooth"){report();if(mode)change(pending?.mode||mode,"lista con el nuevo filtro")}}}
function editor(){const k=$("sel").value,r=k==="res";$("eh").value=hitsOf(k);$("ea").value=artsOf(k).join("\n");$("eaL").hidden=$("imL").hidden=r;if(!r)$("inmix").checked=inMix(k)}
const forget=k=>{delete pools[k];set("pool_"+k,null);report()};
$("sel").onchange=editor;
$("save").onclick=()=>{const k=$("sel").value;set(hkey(k),$("eh").value);if(k!=="res"){set("art2_"+k,$("ea").value.split("\n").map(s=>s.trim()).filter(Boolean));set("mix_"+k,$("inmix").checked)}forget(k);say("Guardado")};
const unfix=k=>{for(const x of [hkey(k),"art2_"+k,"mix_"+k])localStorage.removeItem("dj_"+x)};
$("reset").onclick=()=>{const k=$("sel").value;unfix(k);forget(k);editor();say("Restaurado")};
$("logout").onclick=()=>{set("tok",null);location.reload()};
$("login").onclick=run(login);
$("full").onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&get("tok",null)){if(mode)lock();poll(100)}});

(async()=>{
  $("redir").textContent=redirect;$("cid").value=get("cid","");
  const q=new URLSearchParams(location.search),code=q.get("code");
  if(q.get("error"))say("Spotify no autorizó: "+q.get("error"));
  if(code)await run(()=>token({grant_type:"authorization_code",code,redirect_uri:redirect,code_verifier:get("ver","")}))();
  if(code||q.get("error"))history.replaceState(null,"",redirect);
  const ok=!!get("tok",null);$("setup").hidden=ok;$("app").hidden=!ok;
  editor();report();paint();
  if(ok){
    const v=get("vol0",null);if(v)run(async()=>{await api("/me/player/volume?volume_percent="+v,{method:"PUT"});set("vol0",null)})();
    tick();
  }
})();
