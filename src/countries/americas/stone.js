import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'

// The Sun Stone, from the rim inwards to the face. The rings lie over the photograph: all measures are thousandths of the width of the photograph on Commons, from which scripts/americas_cut.py cut the stone.
const PICTURE=[152,37,686,636],X=527,Y=379,TALL=1.02
const at=(r,a)=>{const w=a*Math.PI/180;return [X+r*Math.sin(w),Y-r*Math.cos(w)*TALL].map(v=>v.toFixed(1)).join(' ')}
/** Part of a ring from radius a to b, from one angle to another, in degrees clockwise from the top. */
export function part(a,b,from=0,to=360){
  const steps=Math.max(2,Math.ceil((to-from)/4)),arc=(r,back)=>Array.from({length:steps+1},(_,i)=>at(r,from+(to-from)*(back?steps-i:i)/steps))
  return to-from>=360?`M${arc(b).join('L')}Z${a?`M${arc(a,true).join('L')}Z`:''}`:`M${[...arc(b),...a?arc(a,true):[at(0,0)]].join('L')}Z`
}
export const signs=[['Cipactli',['crocodile','Krokodil']],['Ehecatl',['wind','Wind']],['Calli',['house','Haus']],['Cuetzpalin',['lizard','Eidechse']],['Coatl',['serpent','Schlange']],['Miquiztli',['death','Tod']],['Mazatl',['deer','Hirsch']],['Tochtli',['rabbit','Kaninchen']],['Atl',['water','Wasser']],['Itzcuintli',['dog','Hund']],['Ozomatli',['monkey','Affe']],['Malinalli',['grass','Gras']],['Acatl',['reed','Rohr']],['Ocelotl',['jaguar','Jaguar']],['Cuauhtli',['eagle','Adler']],['Cozcacuauhtli',['vulture','Geier']],['Ollin',['movement','Bewegung']],['Tecpatl',['flint','Feuerstein']],['Quiahuitl',['rain','Regen']],['Xochitl',['flower','Blume']]]
// The days run against the clock, from the crocodile left of the top.
const day=i=>part(128,160,360-18*(i+1),360-18*i)
export const steps=[
  {title:['The whole stone','Der ganze Stein'],text:['A block of basalt of 25 tonnes, hauled for more than twenty kilometres. The raw rock at the left shows that it broke during the work. The carving is 3.58 metres wide and was painted in bright colours. It reads from the middle outwards or the other way round. We begin at the rim.','Ein Basaltblock von 25 Tonnen, mehr als zwanzig Kilometer weit herangeschleppt. Der rohe Fels links zeigt, dass er bei der Arbeit brach. Das Bild ist 3,58 Meter breit und war leuchtend bemalt. Lesen kann man es von innen nach außen oder umgekehrt. Wir beginnen am Rand.'],show:[]},
  {title:['Two serpents of fire','Zwei Schlangen aus Feuer'],text:['Their tails meet at the top, their heads at the bottom. Flames rise from the squares on their bodies. Out of each pair of jaws looks the face of a god. The serpents carry the sun across the sky, from its rise to its setting.','Ihre Schwänze treffen sich oben, ihre Köpfe unten. Aus den Vierecken ihrer Körper schlagen Flammen. Aus jedem Rachen blickt das Gesicht eines Gottes. Die Schlangen tragen die Sonne über den Himmel, vom Aufgang bis zum Untergang.'],show:[part(243,293),part(168,243,152,208)]},
  {title:['A date: 13 Reed','Ein Datum: 13 Rohr'],text:['Between the tips of the tails stands a square with thirteen dots and a reed. In a year 13 Reed the gods met at Teotihuacan, and one of them leapt into the fire to become our sun. The year came round every 52 years, in 1427 and 1479 as well.','Zwischen den Schwanzspitzen steht ein Viereck mit dreizehn Punkten und einem Rohr. In einem Jahr 13 Rohr trafen sich die Götter in Teotihuacan, und einer von ihnen sprang ins Feuer, um unsere Sonne zu werden. Alle 52 Jahre kam das Jahr wieder, auch 1427 und 1479.'],show:[part(240,294,-7,7)]},
  {title:['Rays, feathers and drops of blood','Strahlen, Federn und Blutstropfen'],text:['Eight large points are the rays of the sun, one for each direction. Between them lie rows of eagle feathers, jade beads and sprays of blood. The small squares with five dots stand for turquoise, and turquoise stood for the year and for fire. This is the sun in all its finery.','Acht große Zacken sind die Strahlen der Sonne, einer für jede Richtung. Dazwischen liegen Reihen aus Adlerfedern, Jadeperlen und spritzendem Blut. Die kleinen Quadrate mit fünf Punkten stehen für Türkis, und Türkis stand für das Jahr und das Feuer. Das ist die Sonne in vollem Schmuck.'],show:[part(160,243,0,152),part(160,243,208,360)]},
  {title:['Twenty days','Zwanzig Tage'],text:['This ring gave the stone its wrong name. It shows the twenty days, which repeat without end like our days of the week. Each was joined with a number from 1 to 13, so after 260 days all pairs had been used. Choose a day, in the picture or below. They run against the clock.','Von diesem Ring hat der Stein seinen falschen Namen. Er zeigt die zwanzig Tage, die sich endlos wiederholen wie unsere Wochentage. Jeder bekam dazu eine Zahl von 1 bis 13, nach 260 Tagen waren also alle Paare verbraucht. Wählen Sie einen Tag, im Bild oder darunter. Sie laufen gegen den Uhrzeiger.'],show:[part(128,160)],days:true},
  {title:['Four worlds that perished','Vier untergegangene Welten'],text:['Each square names the day on which a world ended. Top right, 4 Jaguar: giants lived then, and jaguars ate them. Top left, 4 Wind: a storm blew everything away. Bottom left, 4 Rain: it rained fire. Bottom right, 4 Water: a flood, and people became fish.','Jedes Viereck nennt den Tag, an dem eine Welt endete. Oben rechts, 4 Jaguar: Damals lebten Riesen, und Jaguare fraßen sie. Oben links, 4 Wind: Ein Sturm blies alles fort. Unten links, 4 Regen: Es regnete Feuer. Unten rechts, 4 Wasser: eine Flut, und die Menschen wurden Fische.'],show:[part(64,128,21,60),part(64,128,303,342),part(64,128,198,237),part(64,128,121,158)],
    marks:[[96,40,'1'],[96,322,'2'],[96,218,'3'],[96,139,'4']]},
  {title:['The face in the middle','Das Gesicht in der Mitte'],text:['The four squares, the face and the two claws together form the sign 4 Movement. On such a day our own world will end, in earthquakes. The face has a knife for a tongue, and the claws at both sides hold human hearts. Most see in it Tonatiuh, the sun, who is thirsty. Others see the earth. The sun and the earth lived on the same food.','Die vier Vierecke, das Gesicht und die beiden Krallen bilden zusammen das Zeichen 4 Bewegung. An einem solchen Tag wird unsere eigene Welt enden, in Erdbeben. Das Gesicht hat ein Messer als Zunge, und die Krallen zu beiden Seiten halten Menschenherzen. Die meisten sehen darin Tonatiuh, die Sonne, die Durst hat. Andere sehen die Erde. Sonne und Erde lebten von derselben Speise.'],show:[part(0,64),part(62,126,68,112),part(62,126,248,292)]}
]
const SVG='http://www.w3.org/2000/svg'
export function stone(){
  const svg=document.createElementNS(SVG,'svg'),[x,y,w,h]=PICTURE
  svg.setAttribute('class','amStone');svg.setAttribute('viewBox',PICTURE.join(' '));svg.setAttribute('role','img')
  svg.innerHTML=`<defs><mask id="amShown"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><g fill="#000"></g></mask></defs><image href="./countries/americas/large/sunstone.avif" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/><image class="amDark" href="./countries/americas/large/sunstone.avif" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" mask="url(#amShown)"/><g class="amEdges"></g><g class="amMarks"></g><g class="amDays">${signs.map((_,i)=>`<path d="${day(i)}" data-i="${i}"/>`).join('')}</g>`
  const holes=svg.querySelector('mask g'),edges=svg.querySelector('.amEdges'),marks=svg.querySelector('.amMarks'),sectors=svg.querySelector('.amDays')
  let here=0
  const no=make('span','gdNo'),title=make('h3'),text=make('p'),told=make('p','amName'),chips=make('div','amChips',signs.map(([name,meaning],i)=>button('',()=>choose(i),make('b','',name),of(meaning))))
  const dots=make('div','gdDots',steps.map((s,i)=>Object.assign(button('',()=>go(i),String(i+1)),{title:of(s.title),ariaLabel:of(s.title)})))
  const back=button('cmLink',()=>go(here-1),createElement(ArrowLeft),t('Back','Zurück')),next=button('cmLink gdNext',()=>go(here+1),t('Next','Weiter'),createElement(ArrowRight))
  const said=make('div','gdSaid',no,title,text,told);said.setAttribute('aria-live','polite')
  const light=shapes=>{holes.innerHTML=shapes.map(d=>`<path d="${d}" fill-rule="evenodd"/>`).join('');edges.innerHTML=shapes.map(d=>`<path d="${d}"/>`).join('');svg.classList.toggle('on',shapes.length>0)}
  function choose(i){
    if(!steps[here].days)go(steps.findIndex(s=>s.days))
    light([day(i)])
    const [name,meaning]=signs[i]
    told.textContent=t(`Day ${i+1}: ${name}, ${of(meaning)}`,`Tag ${i+1}: ${name}, ${of(meaning)}`)
    ;[...chips.children].forEach((chip,n)=>chip.setAttribute('aria-pressed',String(n===i)))
  }
  function go(i){
    here=i
    const s=steps[i]
    no.textContent=t(`Step ${i+1} of ${steps.length}`,`Schritt ${i+1} von ${steps.length}`);title.textContent=of(s.title);text.textContent=of(s.text);told.textContent=''
    light(s.show)
    marks.innerHTML=(s.marks||[]).map(([r,a,words])=>{const [mx,my]=at(r,a).split(' ');return `<circle cx="${mx}" cy="${my}" r="13"/><text x="${mx}" y="${+my+5.5}">${words}</text>`}).join('')
    chips.hidden=!s.days
    for(const chip of chips.children)chip.setAttribute('aria-pressed','false')
    svg.setAttribute('aria-label',t('The Sun Stone: ','Der Sonnenstein: ')+of(s.title))
    ;[...dots.children].forEach((dot,n)=>n===i?dot.setAttribute('aria-current','step'):dot.removeAttribute('aria-current'))
    back.disabled=!i;next.disabled=i===steps.length-1
  }
  sectors.onclick=e=>e.target.dataset.i&&choose(+e.target.dataset.i)
  go(0)
  return make('div','bench amBench',make('div','amRock',svg),make('div','gdStep',said,chips,make('div','gdMoves',back,next),dots,make('p','bnNote',t('Photograph: El Comandante, CC BY-SA 3.0, background removed, rings marked. Scholars do not agree on every sign.','Foto: El Comandante, CC BY-SA 3.0, Hintergrund entfernt, Ringe hervorgehoben. Nicht über jedes Zeichen sind sich die Forscher einig.'))))
}
