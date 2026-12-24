"use strict";
/* Radios de El Salvador: la lista viene del directorio público Radio Browser */
const radio=new Audio(); let stations=get("radios",{t:0,l:[]}), rnow=null;
const rsay=t=>$("rstate").textContent=t||"";
async function loadRadios(force){
  if(!force&&stations.l.length&&Date.now()-stations.t<864e5)return drawRadios();
  rsay("Buscando radios...");
  for(const h of ["de1","de2","fi1","at1"]){
    try{
      const r=await fetch(`https://${h}.api.radio-browser.info/json/stations/bycountrycodeexact/SV?hidebroken=true&order=clickcount&reverse=true`);
      if(!r.ok)continue;
      const seen=new Set(), l=(await r.json()).map(s=>({n:(s.name||"").trim(),u:s.url_resolved||s.url||""}))
        .filter(s=>s.n&&s.u.startsWith("https:")&&!seen.has(s.u)&&seen.add(s.u));
      stations={t:Date.now(),l}; set("radios",stations); rsay(""); return drawRadios();
    }catch(e){}
  }
  rsay("No pude cargar la lista de radios. Revisa el internet y toca Actualizar lista."); drawRadios();
}
function drawRadios(){
  const f=norm($("rf").value);
  $("rc").textContent=stations.l.length?stations.l.length+" radios":"";
  $("rl").replaceChildren(...stations.l.filter(s=>norm(s.n).includes(f)).map(s=>{
    const b=document.createElement("button");b.textContent=s.n;b.className=rnow?.u===s.u?"on":"";b.onclick=run(()=>tune(s));return b}));
}
function radioStop(){
  if(!rnow)return; rnow=null; radio.pause(); radio.removeAttribute("src"); radio.load();
  $("rnow").textContent="Radio apagada"; rsay(""); drawRadios();
}
async function tune(s){
  s.at=Date.now(); rnow=s; clearTimeout(endT); radio.src=s.u; $("rnow").textContent=s.n; rsay("Conectando..."); drawRadios();
  const playing=radio.play(); // se llama en el mismo toque para que el navegador lo permita
  api("/me/player/pause",{method:"PUT"}).catch(()=>{}).finally(()=>poll(700));
  try{await playing}catch(e){if(rnow===s)rsay("Esta radio no responde. Prueba otra.")}
}
const step=d=>run(async()=>{const l=stations.l;if(!l.length)return;const i=l.findIndex(s=>s.u===rnow?.u);await tune(l[i<0?0:(i+d+l.length)%l.length])});
radio.onplaying=()=>{if(rnow)rsay("Sonando")};
radio.onwaiting=()=>{if(rnow)rsay("Cargando...")};
radio.onerror=()=>{if(rnow)rsay("Esta radio no responde. Prueba otra.")};
$("dradio").ontoggle=()=>{if($("dradio").open)loadRadios()};
$("rf").oninput=drawRadios; $("rprev").onclick=step(-1); $("rnext").onclick=step(1);
$("rstop").onclick=radioStop; $("rload").onclick=()=>loadRadios(true);
