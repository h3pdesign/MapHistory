import {of,t} from '../../biology/parts.js'
import {calm,drawing,walk} from './steps.js'

// The Round City of Baghdad, drawn in metres around its centre after al-Ya'qubi and al-Khatib; north is up. Nothing of it has been found, so the size is the larger of the modern
// estimates (Creswell, 2,638 m), as in the plan of Baghdad (data/plans/baghdad.txt). Houses and lanes are drawn freely. Far to the right stands the palace seen from the front.
const OUT=1319,MAIN=1200,RING=1120,COURT=720,SIDE=10000
const at=(r,deg)=>[r*Math.sin(deg*Math.PI/180),-r*Math.cos(deg*Math.PI/180)].map(v=>v.toFixed(1))
const gates=[[45,['Khurasan Gate','Chorasan-Tor'],'start'],[135,['Basra Gate','Basra-Tor'],'start'],[225,['Kufa Gate','Kufa-Tor'],'end'],[315,['Syrian Gate','Syrisches Tor'],'end']]
const ring=(r,more)=>`<circle r="${r}" ${more}/>`
const turned=(deg,inside)=>`<g transform="rotate(${deg})">${inside}</g>`
const name=(x,y,words,more='',size=92)=>`<text x="${x}" y="${y}" font-size="${size}" ${more}>${of(words)}</text>`
// Blocks of houses between the ring street and the court, eleven lanes in each quarter.
function houses(){
  const out=[]
  for(const [gate] of gates)for(let lane=0;lane<11;lane++){
    const from=gate+5.5+lane*7.2,to=from+5.9
    for(const [inner,outer] of [[760,868],[884,984],[1000,1096]]){
      const tone=['#d8b98a','#cfae7c','#dfc498'][(lane*2+inner)%3]
      out.push(`<path fill="${tone}" d="M${at(inner,from)}A${inner} ${inner} 0 0 1 ${at(inner,to)}L${at(outer,to)}A${outer} ${outer} 0 0 0 ${at(outer,from)}Z"/>`)
      // Courtyards, which every house had.
      for(let i=1;i<4;i++)out.push(`<circle fill="#a87f4e" r="7" cx="${at((inner+outer)/2,from+i*1.48)[0]}" cy="${at((inner+outer)/2,from+i*1.48)[1]}"/>`)
    }
  }
  return out.join('')
}
const street=()=>gates.map(([deg])=>turned(deg,`<path d="M0 -${COURT}V-${MAIN}" stroke="#f3e6c8" stroke-width="46"/><path d="M-17 -${COURT}V-${RING}M17 -${COURT}V-${RING}" stroke="#96683a" stroke-width="9" stroke-dasharray="14 9"/>`)).join('')
const walls=()=>ring(1385,'fill="none" stroke="#6fa3ad" stroke-width="44"')+ring(OUT,'fill="none" stroke="#9a6b40" stroke-width="22"')+ring(MAIN,'fill="none" stroke="#7d4f2b" stroke-width="40"')+
  Array.from({length:112},(_,i)=>{const deg=i*360/112+1.6;return Math.abs((deg+45)%90-0)<3?'':turned(deg,`<circle cy="-${MAIN+20}" r="17" fill="#7d4f2b"/>`)}).join('')+
  gates.map(([deg])=>turned(deg,`<path d="M-30 -1440H30V-1300H-30Z" fill="#c9a06a"/><path d="M-52 -1352H52V-1290H-52ZM-62 -1262H62V-1140H-62Z" fill="#8a5a31"/><circle cy="-1201" r="42" fill="#b98449" stroke="#5e3a1e" stroke-width="8"/>`)).join('')
const centre=()=>`<rect x="-103.5" y="-140" width="207" height="207" fill="#c99a55" stroke="#6b4322" stroke-width="10"/><path d="M0 -140V67M-103.5 -36.5H103.5" stroke="#6b4322" stroke-width="5"/><circle cy="-36.5" r="30" fill="#3f8a63" stroke="#1f5138" stroke-width="7"/>
  <rect x="-51.8" y="67" width="103.6" height="103.6" fill="#ead9b4" stroke="#6b4322" stroke-width="9"/><rect x="-30" y="92" width="60" height="50" fill="#f8eed6" stroke="#6b4322" stroke-width="4"/>`
// The offices and the houses of the princes around the great court, written of by al-Ya'qubi; their plan is not known.
const offices=()=>Array.from({length:40},(_,i)=>{const deg=i*9+4.5;return Math.abs(deg%90-45)<5?'':turned(deg,'<rect x="-42" y="-700" width="84" height="56" fill="#dcc08f" stroke="#8a6238" stroke-width="5"/>')}).join('')
const river='<path d="M820 -3200C900 -2500 1180 -2100 1330 -1500S1560 -560 1900 -200S3000 420 3300 1000S3900 2100 4200 2600" fill="none" stroke="#6fa3ad" stroke-width="230" stroke-linecap="round"/>'
const town=(x,y,w,h,seed)=>{let out='',s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<w*h/26000;i++){const a=r()*6.283,d=Math.sqrt(r());out+=`<rect x="${(x+Math.cos(a)*d*w/2-35).toFixed(0)}" y="${(y+Math.sin(a)*d*h/2-28).toFixed(0)}" width="${(50+r()*60).toFixed(0)}" height="${(44+r()*40).toFixed(0)}" fill="${['#d8b98a','#cfae7c','#dfc498'][i%3]}" stroke="#a87f4e" stroke-width="5"/>`}return out}
const suburbs=()=>town(500,2150,2300,1150,7)+town(-1500,-2150,1700,900,11)+town(2550,-1500,1300,1500,23)+
  '<path d="M1150 -1250L1390 -1380L1330 -1500L1100 -1370Z" fill="#c99a55" stroke="#6b4322" stroke-width="12"/>'+
  '<path d="M1340 -1010L1830 -1090" stroke="#6b4322" stroke-width="34"/><path d="M1350 -1012L1820 -1088" stroke="#e6cf9e" stroke-width="14" stroke-dasharray="26 12"/>'
const names=()=>gates.map(([deg,words,anchor])=>{const [x,y]=at(1520,deg);return name(x,+y+(deg>90&&deg<270?60:-10),words,`text-anchor="${anchor}"`)}).join('')
// The palace from the front: 400 cubits wide and a dome 80 cubits high, as al-Khatib writes, with the cubit of 51.8 cm that Herzfeld and Creswell took. Everything else on it is free.
function front(){
  const arches=Array.from({length:22},(_,i)=>{const x=-97+i*9.24;return Math.abs(x+4)<16?'':`<path d="M${x-2.6} 0V-6.5Q${x-2.6} -10.4 ${x} -11.4Q${x+2.6} -10.4 ${x+2.6} -6.5V0Z" fill="#7a4d28"/>`}).join('')
  return `<g transform="translate(${SIDE})"><rect x="-400" y="-260" width="800" height="260" fill="#9cc0cc"/><rect x="-400" y="0" width="800" height="200" fill="#c8a873"/>
    <path d="M-103.5 0V-15H103.5V0Z" fill="#cf9f5e"/><path d="M-103.5 -15V-17H103.5V-15Z" fill="#a8743c"/>${arches}
    ${Array.from({length:42},(_,i)=>`<path d="M${-102.5+i*5} -17v-1.6h2.6V-17Z" fill="#a8743c"/>`).join('')}
    <path d="M-15 0V-22H15V0Z" fill="#d9ad6c"/><path d="M-5.2 0V-12Q-5.2 -17.6 0 -19.6Q5.2 -17.6 5.2 -12V0Z" fill="#5d3a20"/>
    <path d="M-10.5 -22H10.5V-28H-10.5Z" fill="#c08f4e"/><path d="M-9.6 -28Q-10.6 -36 0 -41.4Q10.6 -36 9.6 -28Z" fill="#3f8a63"/><path d="M-4 -28.5Q-5 -36 0 -41.4" fill="none" stroke="#6fb58e" stroke-width=".8"/>
    <g class="isRider" transform="translate(0 -41.4)"><path d="M0 0V-2.4M-2.2 -2.4L-2 -4.4H1.6L2.9 -6.2L3.7 -5.4L2.5 -3.9L2 -2.4L1.5 -3.4H-1.3ZM-.6 -4.4L-.3 -7H.5L.7 -4.4ZM.1 -7.1A.65 .65 0 1 1 .2 -7.1ZM-3.8 -4.2L5.2 -6.6" fill="#22170d" stroke="#22170d" stroke-width=".36"/></g>
    <path d="M118 0V-1.75" stroke="#22170d" stroke-width=".7"/><circle cx="118" cy="-1.95" r=".36" fill="#22170d"/>
    <path d="M122 0V-41.4M120.4 0h3.2M120.4 -41.4h3.2" stroke="#3b2413" stroke-width=".7" fill="none"/><text x="125" y="-19" font-size="7">${t('about 41 m','rund 41 m')}</text></g>`
}
const other=(x,y,w,h,words,colour)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colour}" fill-opacity=".82" stroke="#fff" stroke-width="14"/>${name(x+w/2,y+h/2+28,words,'text-anchor="middle" fill="#fff" style="fill:#fff"',84)}`

const steps=[
  {year:['30 July 762','30. Juli 762'],title:['A circle drawn in ashes','Ein Kreis aus Asche'],view:[0,0,4300],layers:['line'],
    text:['Caliph al-Mansur wanted a capital of his own, where canals link the Tigris and the Euphrates. He had the plan drawn on the ground in lines of ash and walked through it, from gate to gate. Then, the story goes, cotton seeds soaked in naphtha were laid along the lines and set alight, so that he could see his city glow at night.','Kalif al-Mansur wollte eine eigene Hauptstadt, dort, wo Kanäle Tigris und Euphrat verbinden. Er ließ den Plan mit Asche auf den Boden zeichnen und ging darin von Tor zu Tor. Dann, so wird erzählt, legte man Baumwollsamen mit Naphtha auf die Linien und zündete sie an, damit er seine Stadt in der Nacht leuchten sah.'],
    parts:[['The day was chosen by astrologers.','Den Tag wählten Astrologen.'],['The official name was Madinat al-Salam, City of Peace.','Der amtliche Name war Madinat as-Salam, Stadt des Friedens.']]},
  {year:['762–766','762–766'],title:['Moat, two walls and four gates','Graben, zwei Mauern und vier Tore'],view:[0,0,3900],layers:['walls','names'],
    text:['A moat, an outer wall, an open strip and the high main wall, all of mud brick. Four gates stood at equal distances, each named after the place its road led to. Whoever came in had to turn a corner first and then pass below a domed hall.','Ein Graben, eine äußere Mauer, ein freier Streifen und die hohe Hauptmauer, alles aus Lehmziegeln. Vier Tore lagen in gleichem Abstand und hießen nach dem Ziel ihrer Straße. Wer hineinwollte, musste erst um eine Ecke und dann unter einer Kuppelhalle hindurch.'],
    parts:[['Al-Khatib counts 162,000 bricks for every layer in the lower third of the wall.','Al-Chatib zählt 162.000 Ziegel für jede Lage im unteren Drittel der Mauer.'],['Some 28 towers stood between two gates.','Zwischen zwei Toren standen etwa 28 Türme.']]},
  {year:['from 766','ab 766'],title:['A ring of houses','Ein Ring aus Häusern'],view:[0,0,2900],layers:['walls','houses'],
    text:['Between the walls and the centre lay a ring of houses for officers, officials and their people. Its lanes ran like the spokes of a wheel and could be closed at night. Four vaulted streets with shops led from the gates to the middle.','Zwischen Mauer und Mitte lag ein Ring aus Häusern für Offiziere, Beamte und ihre Leute. Die Gassen liefen wie die Speichen eines Rades und ließen sich nachts schließen. Vier überwölbte Straßen mit Läden führten von den Toren zur Mitte.']},
  {year:['from 766','ab 766'],title:['The caliph in the middle','Der Kalif in der Mitte'],view:[0,0,1750],layers:['walls','houses','centre'],
    text:['The middle was almost empty. In a huge court stood the Palace of the Golden Gate and, wall to wall with it, the great mosque. Around the edge were offices and houses of the princes. Only the caliph was allowed to ride here.','Die Mitte war fast leer. In einem riesigen Hof stand der Palast des Goldenen Tors und Wand an Wand mit ihm die große Moschee. Am Rand lagen Ämter und Häuser der Prinzen. Reiten durfte hier nur der Kalif.'],
    parts:[['Palace: 400 by 400 cubits, about 207 m','Palast: 400 mal 400 Ellen, rund 207 m'],['Mosque: 200 by 200 cubits, about 104 m','Moschee: 200 mal 200 Ellen, rund 104 m']]},
  {year:['until 941','bis 941'],title:['The green dome','Die grüne Kuppel'],view:[SIDE+12,-45,310],layers:['front'],
    text:['Above the throne room rose a green dome that could be seen from every quarter of the town. On top stood a horseman with a lance. People said he turned by himself and pointed to where enemies would come from. The dome fell in a stormy night in 941.','Über dem Thronsaal erhob sich eine grüne Kuppel, die man aus der ganzen Stadt sah. Obenauf stand ein Reiter mit einer Lanze. Man erzählte, er drehe sich von selbst und zeige dorthin, woher Feinde kämen. In einer Sturmnacht des Jahres 941 stürzte die Kuppel ein.'],
    parts:[['Width and height follow al-Khatib. What the palace looked like is not known; the front is drawn freely.','Breite und Höhe folgen al-Chatib. Wie der Palast aussah, ist nicht bekannt, die Front ist frei gezeichnet.']]},
  {year:['from 768','ab 768'],title:['The city outgrows its circle','Die Stadt wächst aus dem Kreis'],view:[500,0,6900],layers:['river','suburbs','walls','houses','centre','outside'],
    text:['Soon the circle was too small. In 773 the caliph moved the noisy markets out to al-Karkh in the south. His son got a quarter of his own across the river, reached over a bridge of boats. Within a few decades Baghdad was one of the largest cities on Earth, and the Round City only its old core.','Bald war der Kreis zu klein. 773 verlegte der Kalif die lauten Märkte hinaus nach al-Karch im Süden. Sein Sohn bekam ein eigenes Viertel jenseits des Flusses, zu dem eine Schiffsbrücke führte. Nach wenigen Jahrzehnten war Bagdad eine der größten Städte der Erde und die Runde Stadt nur noch ihr alter Kern.']},
  {year:['to scale','maßstäblich'],title:['How large was it?','Wie groß war sie?'],view:[0,330,4900],layers:['walls','houses','centre','compare'],
    text:['The Forbidden City in Beijing would fit into the circle five times over. Central Park in New York is longer, but far narrower. All this rests on texts: no excavation has ever found a wall of the Round City, because modern Baghdad stands where it must have been.','Die Verbotene Stadt in Peking hätte fünfmal in den Kreis gepasst. Der Central Park in New York ist länger, aber viel schmaler. All das beruht auf Texten: Keine Grabung hat je eine Mauer der Runden Stadt gefunden, denn dort, wo sie gelegen haben muss, steht das heutige Bagdad.'],
    parts:[['Estimates of the diameter run from about 1,650 to 2,640 metres. The drawing shows the largest.','Die Schätzungen für den Durchmesser reichen von rund 1650 bis 2640 Metern. Die Zeichnung zeigt den größten.']]}
]
const layers={
  river:()=>river,suburbs,line:()=>`<g class="isAsh">${ring(OUT,'')}${ring(MAIN,'')}${ring(COURT,'')}<path d="${gates.map(([deg])=>`M${at(COURT,deg)}L${at(OUT,deg)}`).join('')}"/></g>`,
  walls,houses:()=>houses()+street(),centre:()=>offices()+centre(),names,front,
  outside:()=>name(500,2230,['al-Karkh, the markets','al-Karch, die Märkte'],'text-anchor="middle" class="isPlace"',170)+name(-1500,-2100,['Harbiyya, the army','Harbiyya, das Heer'],'text-anchor="middle" class="isPlace"',170)+name(2560,-1450,['Rusafa','Rusafa'],'text-anchor="middle" class="isPlace"',170)+name(2450,780,['Tigris','Tigris'],'text-anchor="middle" fill="#fff"',150)+name(1060,-1490,['al-Khuld Palace','Palast al-Chuld'],'text-anchor="end" class="isPlace"',130),
  compare:()=>other(-2000,1420,4000,800,['Central Park, 4,000 × 800 m','Central Park, 4000 × 800 m'],'#3d6f4a')+other(-480,-376,961,753,['Forbidden City','Verbotene Stadt'],'#8f2c22')
}
export function roundCity(){
  const RATIO=1.25,svg=drawing('bnDrawing isCity','0 0 1 1')
  svg.innerHTML=Object.entries(layers).map(([id,draw])=>`<g data-layer="${id}">${draw()}</g>`).join('')
  let here=null,running=0
  const look=([x,y,w])=>{here=[x,y,w];svg.setAttribute('viewBox',`${x-w/2} ${y-w/RATIO/2} ${w} ${w/RATIO}`)}
  function travel(to){
    const from=here,mine=++running
    if(!from||calm()||Math.abs(from[0]-to[0])>5000)return look(to)
    const start=performance.now(),step=now=>{
      if(mine!==running||!svg.isConnected)return
      const p=Math.min(1,(now-start)/900),e=p*p*(3-2*p)
      look([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e,from[2]*(to[2]/from[2])**e])
      if(p<1)requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  return walk(steps,svg,s=>{
    for(const g of svg.children)g.classList.toggle('on',s.layers.includes(g.dataset.layer))
    svg.setAttribute('aria-label',of(s.title))
    travel(s.view)
  },t('Drawn after al-Ya’qubi (9th century) and al-Khatib (11th century) and modern reconstructions. North is up. Houses, lanes and suburbs are drawn freely.','Gezeichnet nach al-Yaqubi (9. Jahrhundert) und al-Chatib (11. Jahrhundert) und heutigen Rekonstruktionen. Norden ist oben. Häuser, Gassen und Vorstädte sind frei gezeichnet.'))
}
