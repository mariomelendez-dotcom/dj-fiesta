/* Cada género: nombre, años (opcional), intensidad 1-5, éxitos "Canción|Artista|intensidad", artistas ("?texto" = búsqueda libre) */
const G={
csv:{n:"Cumbia salvadoreña",e:4,h:`Salvadoreñas|Los Hermanos Flores|5
La Bala|Los Hermanos Flores|5
Enfermera|Los Hermanos Flores|4
El Ausente|Los Hermanos Flores|3
La Secretaria|Los Hermanos Flores|4
Linda Muchachita|Los Hermanos Flores|4
Arriba El Salvador|Los Hermanos Flores|5
La Medallita|Los Hermanos Flores|3
Estas Bien Buena|Los Hermanos Flores|5
La Colegiala|Los Hermanos Flores|4
La Cumbia Es Una Hembra|Los Hermanos Flores|4
El Carbonero|Los Hermanos Flores|3
Mi Pais|Los Hermanos Flores|3
El Diario De Un Borracho|Aniceto Molina|4
La Cumbia Sampuesana|Aniceto Molina|5
El Peluquero|Aniceto Molina|4
El Campanero|Aniceto Molina|4
Barato|La Raza Band|4`,a:["Los Hermanos Flores","Orquesta San Vicente","Marito Rivera","Aniceto Molina","Jhosse Lora","La Raza Band","Grupo Bravo","Fiebre Amarilla","?cumbia salvadoreña","?chanchona salvadoreña"]},
cmx:{n:"Cumbia mexicana",e:3,h:`Cómo Te Voy a Olvidar|Los Ángeles Azules|4
Nunca Es Suficiente|Los Ángeles Azules|4
17 Años|Los Ángeles Azules|4
Mis Sentimientos|Los Ángeles Azules|3
El Listón de Tu Pelo|Los Ángeles Azules|3
Entrega de Amor|Los Ángeles Azules|3
Tiene Espinas el Rosal|Grupo Cañaveral|4
No Te Voy a Perdonar|Grupo Cañaveral|3
Me Volví a Acordar de Ti|Los Ángeles de Charly|3
Un Sueño|Los Ángeles de Charly|3
Cumbia Sobre el Río|Celso Piña|4
Oye Mi Amor|Grupo Cañaveral|3
Mil Horas|La Sonora Dinamita|5
Que Nadie Sepa Mi Sufrir|La Sonora Dinamita|4
Escándalo|La Sonora Dinamita|4
A Mover la Colita|La Sonora Dinamita|5
El Viejo del Sombrerón|La Sonora Dinamita|5
La Boa|La Sonora Santanera|5
Como la Flor|Selena|4
Bidi Bidi Bom Bom|Selena|5
Baila Esta Cumbia|Selena|5
Techno Cumbia|Selena|5
Que No Quede Huella|Bronco|3
Sergio el Bailador|Bronco|5`,a:["Los Ángeles Azules","Grupo Cañaveral","Los Ángeles de Charly","La Sonora Dinamita","La Sonora Santanera","Rayito Colombiano","Celso Piña","Aarón y su Grupo Ilusión","Los Askis","Bronco","Selena"]},
old:{n:"Reguetón old school",y:"1998-2012",e:5,h:`Gasolina|Daddy Yankee|5
Lo Que Pasó, Pasó|Daddy Yankee|5
Rompe|Daddy Yankee|5
Llamado de Emergencia|Daddy Yankee|3
Ella Me Levantó|Daddy Yankee|4
Dile|Don Omar|4
Pobre Diabla|Don Omar|4
Danza Kuduro|Don Omar|5
Salió el Sol|Don Omar|4
Dale Don Dale|Don Omar|5
Rakata|Wisin & Yandel|5
Noche de Sexo|Wisin & Yandel|3
Pam Pam|Wisin & Yandel|4
Sexy Movimiento|Wisin & Yandel|5
Quiero Bailar|Ivy Queen|4
Te He Querido, Te He Llorado|Ivy Queen|3
Yo Voy|Zion & Lennox|4
Zun Da Da|Zion|4
Baila Morena|Héctor & Tito|5
Ella Se Arrebata|Latin Dreams|5
Oye Mi Canto|N.O.R.E.|5
Ven Báilalo|Angel & Khriz|5
El Tiburón|Alexis & Fido|5
Pa' Que Retozen|Tego Calderón|4
Mayor Que Yo|Luny Tunes|4
Down|Rakim & Ken-Y|3`,a:["Daddy Yankee","Don Omar","Wisin & Yandel","Tego Calderón","Héctor & Tito","Ivy Queen","Zion & Lennox","Alexis & Fido","Rakim & Ken-Y","Angel & Khriz"]},
per:{n:"Perreo",y:"2003-2026",e:5,h:`Safaera|Bad Bunny|5
Yo Perreo Sola|Bad Bunny|5
Tití Me Preguntó|Bad Bunny|5
Candy|Plan B|4
Fanática Sensual|Plan B|4
Es un Secreto|Plan B|4
Si No Le Contesto|Plan B|4
Guatauba|Plan B|5
Agárrale el Pantalón|Alexis & Fido|5
5 Letras|Alexis & Fido|4
Punto G|Karol G|4
Bichota|Karol G|4
La Jumpa|Arcángel|5
Hey Mor|Ozuna|4
Desesperados|Rauw Alejandro|4
Classy 101|Feid|4`,a:["Plan B","Jowell & Randy","Ñengo Flow","De La Ghetto","Arcángel","Alexis & Fido","Yaga & Mackie","Dálmata","?perreo"]},
new:{n:"Reguetón nuevo",y:"2017-2026",e:4,h:`Provenza|Karol G|4
Si Antes Te Hubiera Conocido|Karol G|5
Tusa|Karol G|4
TQG|Karol G|4
Me Porto Bonito|Bad Bunny|4
Ojitos Lindos|Bad Bunny|3
DtMF|Bad Bunny|4
Dákiti|Bad Bunny|4
Callaíta|Bad Bunny|3
Todo de Ti|Rauw Alejandro|5
Luna|Feid|3
Normal|Feid|3
Pepas|Farruko|5
Mi Gente|J Balvin|5
Despacito|Luis Fonsi|4
Taki Taki|DJ Snake|5
Con Calma|Daddy Yankee|5
Hawái|Maluma|3
La Bachata|Manuel Turizo|3
Quevedo: Bzrp Music Sessions, Vol. 52|Bizarrap|5
Baila Conmigo|Dayvi|5
Lala|Myke Towers|4`,a:["Bad Bunny","Karol G","Feid","Rauw Alejandro","Myke Towers","Ozuna","J Balvin","Maluma","Young Miko","Quevedo"]},
dis:{n:"Disco",e:4,h:`Stayin' Alive|Bee Gees|4
Night Fever|Bee Gees|4
You Should Be Dancing|Bee Gees|5
I Will Survive|Gloria Gaynor|5
Never Can Say Goodbye|Gloria Gaynor|4
Hot Stuff|Donna Summer|5
Last Dance|Donna Summer|4
Bad Girls|Donna Summer|4
September|Earth, Wind & Fire|5
Boogie Wonderland|Earth, Wind & Fire|5
Le Freak|CHIC|5
Good Times|CHIC|4
We Are Family|Sister Sledge|5
Y.M.C.A.|Village People|5
Macho Man|Village People|5
That's the Way|KC & The Sunshine Band|5
Get Down Tonight|KC & The Sunshine Band|4
Dancing Queen|ABBA|4
Gimme! Gimme! Gimme!|ABBA|5
Daddy Cool|Boney M.|5
Rasputin|Boney M.|5
Celebration|Kool & The Gang|5
Don't Stop 'Til You Get Enough|Michael Jackson|5
Billie Jean|Michael Jackson|4
Funkytown|Lipps Inc.|5
It's Raining Men|The Weather Girls|5
Born to Be Alive|Patrick Hernandez|5
Ring My Bell|Anita Ward|4
Knock on Wood|Amii Stewart|5`,a:["Bee Gees","Donna Summer","Earth, Wind & Fire","CHIC","Gloria Gaynor","KC & The Sunshine Band","Village People","ABBA","Boney M.","Kool & The Gang"]},
rnr:{n:"Rock & roll",e:4,h:`Jailhouse Rock|Elvis Presley|5
Blue Suede Shoes|Elvis Presley|5
Hound Dog|Elvis Presley|5
Johnny B. Goode|Chuck Berry|5
You Never Can Tell|Chuck Berry|4
Tutti Frutti|Little Richard|5
Long Tall Sally|Little Richard|5
Great Balls of Fire|Jerry Lee Lewis|5
Rock Around the Clock|Bill Haley|5
La Bamba|Ritchie Valens|5
Twist and Shout|The Beatles|5
The Twist|Chubby Checker|5
Let's Twist Again|Chubby Checker|5
Peggy Sue|Buddy Holly|4
Popotitos|Los Teen Tops|5
La Plaga|Los Teen Tops|5
El Rock de la Cárcel|Los Teen Tops|5
Confidente de Secundaria|Los Teen Tops|4
Agujetas de Color de Rosa|Los Hooligans|4
Eddy Eddy|Angélica María|3
Despeinada|Los Hooligans|4`,a:["Elvis Presley","Chuck Berry","Little Richard","Jerry Lee Lewis","Bill Haley","Buddy Holly","Enrique Guzmán","Los Teen Tops","Los Hooligans","César Costa","Angélica María"]},
mam:{n:"Mambo",e:4,h:`Mambo No. 5|Pérez Prado|5
Mambo No. 8|Pérez Prado|5
Qué Rico el Mambo|Pérez Prado|5
Patricia|Pérez Prado|4
Cerezo Rosa|Pérez Prado|3
El Ruletero|Pérez Prado|5
Guaglione|Pérez Prado|4
Ran Kan Kan|Tito Puente|5
Oye Cómo Va|Tito Puente|4
Mambo Gozón|Tito Puente|5
Mambo Birdland|Tito Puente|5
Bonito y Sabroso|Beny Moré|5
Mambo No. 5 (A Little Bit of...)|Lou Bega|5
Papa Loves Mambo|Perry Como|4
Mambo Italiano|Rosemary Clooney|4`,a:["Pérez Prado","Tito Puente","Tito Rodríguez","Beny Moré","Machito","Xavier Cugat"]},
que:{n:"Quebradita",e:5,h:`No Bailes de Caballito|Mi Banda El Mexicano|5
Ramito de Violetas|Mi Banda El Mexicano|4
Feliz Feliz|Mi Banda El Mexicano|5
La Bota|Mi Banda El Mexicano|5
Al Gato y al Ratón|Banda Machos|5
Las Nachas|Banda Machos|5
Casimira|Banda Machos|5
La Culebra|Banda Machos|5
Sangre de Indio|Banda Machos|4
El Alacrán|Banda Maguey|5
Tu Eterno Enamorado|Banda Maguey|3
Como una Estrella|Banda Maguey|4
Eva María|Banda Maguey|5
La Quebradora|Banda El Recodo|5
Provócame|Banda Vallarta Show|4
Te Ves Bien Buena|Banda Vallarta Show|5
La Niña Fresa|Banda Zeta|5
El Baile de la Gallina|Banda Zeta|5`,a:["Banda Machos","Banda Maguey","Mi Banda El Mexicano","Banda Arkángel R-15","Banda Vallarta Show","Banda Zeta","Banda Cuisillos","Pequeños Musical"]},
sal:{n:"Salsa bailable",e:4,h:`Cali Pachanguero|Grupo Niche|5
Gotas de Lluvia|Grupo Niche|3
Una Aventura|Grupo Niche|4
Rebelión|Joe Arroyo|5
En Barranquilla Me Quedo|Joe Arroyo|5
Tania|Joe Arroyo|4
Llorarás|Oscar D'León|5
Me Voy Pa' Cali|Oscar D'León|5
Brujería|El Gran Combo|5
Timbalero|El Gran Combo|5
Me Liberé|El Gran Combo|4
La Cura|Frankie Ruiz|4
Tu Con El|Frankie Ruiz|4
Tú Me Quemas|Eddie Santiago|3
Conciencia|Gilberto Santa Rosa|3
Que Manera de Quererte|Gilberto Santa Rosa|4
Vivir Mi Vida|Marc Anthony|5
Valió la Pena|Marc Anthony|5
Aguanile|Marc Anthony|5
Idilio|Willie Colón|4
Pedro Navaja|Rubén Blades|4
La Vida Es un Carnaval|Celia Cruz|5
Quimbara|Celia Cruz|5
La Negra Tiene Tumbao|Celia Cruz|5
Oiga, Mire, Vea|Guayacán Orquesta|5
Amores Como el Nuestro|Jerry Rivera|3
Periódico de Ayer|Héctor Lavoe|4
El Preso|Fruko y sus Tesos|5
Sin Salsa No Hay Paraíso|El Gran Combo|5`,a:["Grupo Niche","Joe Arroyo","Oscar D'León","El Gran Combo","Frankie Ruiz","Eddie Santiago","Gilberto Santa Rosa","Marc Anthony","Willie Colón","Celia Cruz","Guayacán Orquesta"]},
mer:{n:"Merengue",e:5,h:`Suavemente|Elvis Crespo|5
Tu Sonrisa|Elvis Crespo|5
Píntame|Elvis Crespo|5
La Bilirrubina|Juan Luis Guerra|5
Ojalá Que Llueva Café|Juan Luis Guerra|4
El Niágara en Bicicleta|Juan Luis Guerra|4
Las Avispas|Juan Luis Guerra|5
Visa Para un Sueño|Juan Luis Guerra|5
Abusadora|Wilfrido Vargas|5
El Jardinero|Wilfrido Vargas|5
El Africano|Wilfrido Vargas|5
La Dueña del Swing|Los Hermanos Rosario|5
Video Clip|Los Hermanos Rosario|5
Fin de Semana|Los Hermanos Rosario|5
Es Mentiroso|Olga Tañón|5
Muchacho Malo|Olga Tañón|4
El Tiburón|Proyecto Uno|5
La Ventanita|Sergio Vargas|4
Kulikitaka|Toño Rosario|5
Pegame Tu Vicio|Eddy Herrera|4
El Venao|Los Cantantes|5
Juana la Cubana|Las Chicas Del Can|5
Guallando|Fulanito|5
La Morena|Ilegales|5
Mi Reina|La Makina|4`,a:["Juan Luis Guerra","Elvis Crespo","Wilfrido Vargas","Sergio Vargas","Los Hermanos Rosario","Olga Tañón","Eddy Herrera","Toño Rosario","Proyecto Uno","La Makina","Ilegales"]},
ban:{n:"Banda",e:4,h:`El Sinaloense|Banda El Recodo|5
Y Llegaste Tú|Banda El Recodo|3
Te Presumo|Banda El Recodo|3
Acá Entre Nos|Banda El Recodo|3
Vas a Llorar por Mí|Banda El Recodo|4
Hermosa Experiencia|Banda MS|3
El Mechón|Banda MS|4
Me Vas a Extrañar|Banda MS|3
El Color de Tus Ojos|Banda MS|3
Qué Maldición|Banda MS|4
La Niña Fresa|Banda Zeta|5
Ando Bien Pedo|Banda Los Recoditos|5
Mi Último Deseo|Banda Los Recoditos|4
Ya Es Muy Tarde|La Arrolladora Banda El Limón|3
El Ruido de Tus Zapatos|La Arrolladora Banda El Limón|3
Te Hubieras Ido Antes|Julión Álvarez|3
El Amor de Su Vida|Julión Álvarez|3
La Bala|Calibre 50|4
Al Menos Tuvimos Cuándo|La Original Banda El Limón|3
La Peinada|Chuy Lizárraga|5
En Peligro de Extinción|La Adictiva|3`,a:["Banda MS","Banda El Recodo","La Arrolladora Banda El Limón","La Adictiva","Julión Álvarez","Banda Los Recoditos","Calibre 50","La Original Banda El Limón"]},
vil:{n:"Villancicos",e:3,h:`Feliz Navidad|José Feliciano|5
El Burrito de Belén|Juanes|5
Los Peces en el Río|Pandora|4
Los Peces en el Río|Gipsy Kings|4
Campana Sobre Campana|Tatiana|4
Rodolfo el Reno|Tatiana|4
Noche de Paz|Luis Miguel|1
Santa Claus Llegó a la Ciudad|Luis Miguel|4
Navidad, Navidad|Luis Miguel|4
El Niño del Tambor|Raphael|2
Aires de Navidad|Willie Colón|5
La Murga|Willie Colón|5
Cumbia de las Navidades|Los Hermanos Flores|5
Mix Navideño|Los Hermanos Flores|5
All I Want for Christmas Is You|Mariah Carey|5
Jingle Bell Rock|Bobby Helms|4
Mi Burrito Sabanero|Aldemaro Romero|4
Arbolito de Navidad|José Feliciano|3`,a:["?villancicos","?villancicos navideños","?canciones navideñas en español","?cumbia navideña","?Pandora navidad","?Tatiana navidad"]},
ins:{n:"Instrumental para comer",e:2,h:`Ballade pour Adeline|Richard Clayderman|1
Love Is Blue|Paul Mauriat|2
Songbird|Kenny G|1
Forever in Love|Kenny G|1
Corazón de Niño|Raúl Di Blasio|1
Take Five|Dave Brubeck|2
Europa|Gato Barbieri|2
A Summer Place|Percy Faith|1
Bésame Mucho|Ray Conniff|2
Feels So Good|Chuck Mangione|3
Entre Dos Aguas|Paco de Lucía|3
Wave|Antônio Carlos Jobim|2`,a:["Richard Clayderman","Kenny G","Ray Conniff","Paul Mauriat","Raúl Di Blasio","Fausto Papetti","Antônio Carlos Jobim","?bossa nova instrumental","?piano lounge instrumental","?spanish guitar instrumental"]}
};
const RESCATE=`Suavemente|Elvis Crespo|5
Cómo Te Voy a Olvidar|Los Ángeles Azules|5
Salvadoreñas|Los Hermanos Flores|5
La Bala|Los Hermanos Flores|5
Gasolina|Daddy Yankee|5
Danza Kuduro|Don Omar|5
La Vida Es un Carnaval|Celia Cruz|5
Vivir Mi Vida|Marc Anthony|5
Rebelión|Joe Arroyo|5
Cali Pachanguero|Grupo Niche|5
Bidi Bidi Bom Bom|Selena|5
Mil Horas|La Sonora Dinamita|5
La Bilirrubina|Juan Luis Guerra|5
El Tiburón|Proyecto Uno|5
No Bailes de Caballito|Mi Banda El Mexicano|5
September|Earth, Wind & Fire|5
Y.M.C.A.|Village People|5
La Plaga|Los Teen Tops|5
Mambo No. 5|Lou Bega|5
Payaso de Rodeo|Caballo Dorado|5
La Boa|La Sonora Santanera|5
A Mover la Colita|La Sonora Dinamita|5
La Cumbia Sampuesana|Aniceto Molina|5
17 Años|Los Ángeles Azules|5
La Carcacha|Selena|5
Sergio el Bailador|Bronco|5
Estas Bien Buena|Los Hermanos Flores|5
Pedro Navaja|Rubén Blades|5
Valió la Pena|Marc Anthony|5
La Dueña del Swing|Los Hermanos Rosario|5
Abusadora|Wilfrido Vargas|5
Dile|Don Omar|5
Rakata|Wisin & Yandel|5
Despacito|Luis Fonsi|5
I Will Survive|Gloria Gaynor|5
Stayin' Alive|Bee Gees|5
Billie Jean|Michael Jackson|5
La Macarena|Los Del Rio|5
Ice Ice Baby|Vanilla Ice|5
I Gotta Feeling|Black Eyed Peas|5`;
const NOMIX=["vil","ins","per"];
