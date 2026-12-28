import {createElement,ArrowLeft,ArrowRight,Box} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'
import {openLink} from '../../links.js'

// From the bench to the pyramid: one drawing in metres in which all tombs stand side by side, cut open. A step moves the camera over it, so every size can be compared.
// Outlines are measured. Rooms inside Meidum, Dahshur and the first brick tomb are drawn after descriptions, those of Khufu after Petrie, Perneb's after Lythgoe and Ransom.
// x runs along the drawing, y is negative above the ground.
const P=points=>points.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ')
const poly=(points,fill,more='')=>`<polygon points="${P(points)}" fill="${fill}" ${more}/>`
const box=(l,top,r,bottom,fill,more='')=>poly([[l,top],[r,top],[r,bottom],[l,bottom]],fill,more)
/** A tomb with sloping faces: half its width, height, and what its faces lean back over that height. */
const bench=(x,half,h,lean,fill)=>poly([[x-half,0],[x-half+lean,-h],[x+half-lean,-h],[x+half,0]],fill)
/** n steps from l to r, each face leaning back by a, each terrace w wide. */
function stairs(l,r,n,high,a,w){
  const left=[],right=[],h=high/n
  for(let i=0,at=0;i<n;i++,at+=a+w){left.push([l+at,-i*h],[l+at+a,-(i+1)*h]);right.push([r-at,-i*h],[r-at-a,-(i+1)*h])}
  return [...left,...right.reverse()]
}
const room='url(#bnRoom)',line='class="bnLine"'
const passage=(points,width=1.6)=>`<polyline points="${P(points)}" class="bnWay" stroke-width="${width}"/>`
const corbel=(x,floor,half,high)=>poly([[x-half,-floor],[x-half,-floor-high*.3],[x-half*.72,-floor-high*.52],[x-half*.45,-floor-high*.75],[x-.35,-floor-high],[x+.35,-floor-high],[x+half*.45,-floor-high*.75],[x+half*.72,-floor-high*.52],[x+half,-floor-high*.3],[x+half,-floor]],room)
const person=(x,y=0,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" class="bnMan" d="M-.12 0V-.82L-.2-.8V-1.35Q-.2-1.42 0-1.42T.2-1.35V-.8L.12-.82V0ZM0-1.7a.13.13 0 1 0 .001 0Z"/>`

const BRICK=[0,24.3],PERNEB=80,D=220,MEIDUM=400,BENT=595,RED=825,KHUFU=1072,ALL=1600
function brick(){
  const [l,w]=BRICK,L=-40,out=[]
  // The long side from outside, with the niches of a palace wall.
  out.push(poly([[L,0],[L+.4,-5],[L+34.8,-5],[L+35.2,0]],'#e9dcc0'))
  for(let i=0;i<9;i++){
    const x=L+1.5+i*3.72
    out.push(box(x,-4.5,x+2.5,-.3,i%2?'#3f7f86':'#a8442f'),box(x+.45,-4.1,x+2.05,-.3,'#f0e4c8'),box(x+.85,-3.7,x+1.65,-.3,'#5f3a24'))
    for(let y=0;y<4;y++)out.push(box(x+.55,-3.9+y*.9,x+.8,-3.5+y*.9,'#c9962e'),box(x+1.7,-3.9+y*.9,x+1.95,-3.5+y*.9,'#c9962e'))
  }
  out.push(box(L-.6,-.3,L+35.8,0,'#d9c8a4'))
  // Cut across: walls and stores of brick above, the pit with its roof of beams below.
  out.push(poly([[l,0],[l+.5,-5],[l+w-.5,-5],[l+w,0]],'url(#bnBrick)'))
  for(let i=0;i<5;i++)out.push(box(l+2.5+i*4.1,-3.9,l+5.3+i*4.1,-.3,'#d8bd88'))
  out.push(box(l+7.4,0,l+16.9,4.4,room),box(l+6.8,.2,l+17.5,.7,'#6b4527'),box(l+10.2,3.2,l+14,4.1,'#8a5a30'))
  for(const x of [l+9.4,l+15])out.push(box(x-.15,.7,x+.15,4.4,'#6b4527'))
  return out.join('')+person(l+w+2.5)
}
function perneb(){
  const x=PERNEB
  return bench(x,6.1,5.5,.55,'url(#bnStone)')+poly([[x-5,0],[x-4.55,-4.9],[x+4.55,-4.9],[x+5,0]],'url(#bnRubble)')+
    // Shaft and chamber.
    box(x-3.6,-5.5,x-2.1,16.8,'url(#bnFill)')+box(x-2.1,14.8,x+1.9,16.8,room)+box(x-.4,15.35,x+1.1,16.8,'#e6dcc4')+box(x-.5,15.1,x+1.2,15.4,'#d5c8a8')+
    // Serdab with a statue, chapel with its door, the passage to the court.
    box(x-1.1,-2.6,x+.1,-.1,room)+`<path d="M${x-.75} -.1v-1.1h.12v-.55a.2.2 0 1 1 .3 0v.55h.25v1.1Z" fill="#b06a38"/>`+box(x+.1,-1.6,x+.85,-1.35,room)+
    box(x+.85,-3.4,x+4.1,-.1,'#f3e4c0')+box(x+.72,-2.9,x+1,-.1,'#a8442f')+box(x+4.1,-2.2,x+6.1,-.1,'#f3e4c0')+
    ['#a8442f','#3f7f86','#c9962e'].map((c,i)=>box(x+1.4+i*.85,-2.7,x+2+i*.85,-1.1,c,'opacity=".55"')).join('')+
    person(x+3.2,-.1)+person(x+8.6)
}
const M=[[D-31.5,D+31.5],[D-35.7,D+35.7],[D-35.7,D+44.1]],P1=stairs(D-38.6,D+47,4,42,3,5.9),P2=stairs(D-71,D+50,6,62.5,3,5.9)
const flat=([l,r],h)=>poly([[l,0],[l+1.2,-h],[r-1.2,-h],[r,0]],'#d3b787',line)
/** Djoser's tomb in the stage n: 0 the first mastaba, 1 widened, 2 with four steps, 3 with six. */
export function djoser(n){
  const out=[]
  if(n>2)out.push(poly(P2,'url(#bnStone)',line))
  if(n>1)out.push(poly(P1,n>2?'#dcc498':'url(#bnStone)',line))
  if(n>0)out.push(flat(M[2],7.4),flat(M[1],7.9))
  out.push(flat(M[0],8.4))
  if(n>1)for(let i=1;i<=(n>2?9:5);i++)for(const s of [-1,1]){
    // The layers lean inwards, which holds them together.
    const x=s<0?D-40+(n>2?-26:0)+i*2.6*(n>2?1.15:1):D+46-i*2.6+(n>2?2.5:0),d=s<0?x-(n>2?D-71:D-38.6):(n>2?D+50:D+47)-x,h=Math.min(n>2?6:4,Math.floor(Math.max(0,d)/8.9)+1)*(n>2?62.5/6:10.5)
    out.push(`<path d="M${x} 0L${x-s*h*.29} ${-h}" class="bnLayer"/>`)
  }
  // The great shaft with the granite vault at its foot, galleries around, and the row of shafts for the family.
  out.push(passage([[D-44,32.5],[D+20,32.5]]),passage([[D+15,30],[D+30,30]]),box(D+20,28.6,D+28,33,'#2f8f95'),box(D-34,30.5,D-26,33.2,room),box(D-3.5,n?-4:0,D+3.5,28,'url(#bnFill)'),box(D-3.5,22.5,D+3.5,28,'#a5604c'),box(D-1.2,25,D+1.2,27.2,room))
  if(n>0)out.push(box(D+37,-7,D+39.4,32,n>1?'url(#bnFill)':room),passage([[D+38,31],[D+12,31.6]]))
  return out.join('')+person(D+62)
}
const pyramid=(x,half,h,fill='url(#bnStone)')=>poly([[x-half,0],[x,-h],[x+half,0]],fill,line)
function meidum(){
  const x=MEIDUM
  return pyramid(x,72,92)+poly(stairs(x-60,x+60,8,85,2.8,4.4),'#dcc498',line)+poly(stairs(x-54,x+54,7,68,2.8,4.6),'#cdb083',line)+passage([[x+59,-16.5],[x+9,6],[x+1,6],[x+1,0]])+corbel(x,0,1.4,5.2)
}
function bent(){
  const x=BENT
  return poly([[x-94.3,0],[x-60.8,-47],[x,-104.7],[x+60.8,-47],[x+94.3,0]],'url(#bnStone)',line)+passage([[x+85.6,-12],[x+18,22],[x+12,22]])+corbel(x+9,-22.4,2.6,17)+corbel(x-6,3.2,2.6,16.5)+passage([[x-3,-4],[x+7,-6]],1.1)+passage([[x-8,-4.4],[x-24,-4.4],[x-66,-33]])
}
function red(){
  const x=RED
  return pyramid(x,110,104.7)+passage([[x+80.5,-28],[x+24,-.8],[x+12,-.8]])+corbel(x+14,0,4.1,12.3)+corbel(x+2,0,4.1,12.3)+passage([[x-2,-8.4],[x-8,-8.4]],1.3)+corbel(x-11.5,8,4.1,14.7)
}
function khufu(){
  const x=KHUFU
  return pyramid(x,115.2,146.6)+passage([[x+101.9,-17],[x+8,29.8]],1.2)+box(x-8,26.3,x+6,30,room)+passage([[x+76.7,-4.4],[x+43.1,-20.9]],1.2)+
    poly([[x+43.1,-20.9],[x+2,-41.3],[x+2,-49.9],[x+43.1,-29.5]],room)+passage([[x+43.1,-21.4],[x+3,-21.4]],1.2)+poly([[x-2.9,-21],[x-2.9,-25.7],[x,-27.2],[x+2.9,-25.7],[x+2.9,-21]],room)+
    passage([[x+3,-43.6],[x-4,-43.6]],1.2)+box(x-9.4,-48.8,x-4.2,-43,'#8d4c3c')+box(x-8.6,-48.4,x-4.8,-43,room)+
    [51,54,57,60].map(h=>box(x-9.4,-h-1,x-4.2,-h,room)).join('')+poly([[x-9.4,-63],[x-6.8,-65],[x-4.2,-63]],room)
}

/** The outlines of all tombs, one before the other, from the Great Pyramid to Perneb's mastaba. */
function all(){
  const x=ALL,o=(points,fill)=>poly(points,fill,'class="bnEdge"'),t=points=>points.map(([a,b])=>[a-D+10.5+x,b])
  return o([[x-115.2,0],[x,-146.6],[x+115.2,0]],'#f0e2bf')+o([[x-110,0],[x,-104.7],[x+110,0]],'#d9a07c')+o([[x-94.3,0],[x-60.8,-47],[x,-104.7],[x+60.8,-47],[x+94.3,0]],'#e4c993')+
    o([[x-72,0],[x,-92],[x+72,0]],'#cfab70')+o(t(P2),'#b98d55')+o([[x-31.5,0],[x-30.3,-8.4],[x+30.3,-8.4],[x+31.5,0]],'#8f6238')+o([[x-6.1,0],[x-5.55,-5.5],[x+5.55,-5.5],[x+6.1,0]],'#f6ecd2')+person(x+10)
}

export const steps=[
  {year:['c. 2900 BCE','um 2900 v. Chr.'],title:['A bench of brick','Eine Bank aus Lehmziegeln'],size:['24 × 35 m, about 5 m high','24 × 35 m, etwa 5 m hoch'],view:[-8,1,76],
    text:['The dead of the villages lay in a pit in the sand. For the great of the First Dynasty a house was built over it, a flat block of sun-dried mud brick with leaning walls. Workmen at Saqqara later called such tombs “mastaba”, the Arabic word for the bench in front of a house. This is tomb 3505. Its owner’s name is uncertain.','Die Toten der Dörfer lagen in einer Grube im Sand. Den Großen der Ersten Dynastie baute man darüber ein Haus, einen flachen Block aus luftgetrockneten Lehmziegeln mit schrägen Wänden. Arbeiter in Sakkara nannten solche Gräber später „Mastaba“, wie die Bank vor dem Haus auf Arabisch heißt. Dies ist Grab 3505. Wem es gehörte, ist unsicher.'],
    parts:[[-22,-2.6,['From outside: niches like those of the royal palace, plastered white and painted with bright mats. How the top looked is not known.','Von außen: Nischen wie am Königspalast, weiß verputzt und mit bunten Matten bemalt. Wie der obere Teil aussah, ist nicht bekannt.']],[12,-2.4,['Cut open: stores filled with jars, food and sand','Aufgeschnitten: Kammern mit Krügen, Vorräten und Sand']],[8.8,2.4,['The burial in the pit, under a roof of beams. The form of the pit is drawn in general terms.','Das Begräbnis in der Grube, unter einer Decke aus Balken. Die Form der Grube ist vereinfacht gezeichnet.']]]},
  {year:['c. 2350 BCE','um 2350 v. Chr.'],title:['The parts of a mastaba','Die Teile einer Mastaba'],size:['12 × 16.5 m, 5.5 m high, shaft 16.8 m deep','12 × 16,5 m, 5,5 m hoch, Schacht 16,8 m tief'],view:[80,5.6,39],models:true,
    text:['This one was built in stone 550 years later, long after the first pyramids, when mastabas had become the tombs of officials. It belonged to Perneb and was measured to the inch when it was moved to New York. The living used the upper part, the dead the lower. For this drawing its rooms are moved one behind the other.','Diese hier ist aus Stein und 550 Jahre jünger, gebaut lange nach den ersten Pyramiden, als Mastabas die Gräber der Beamten geworden waren. Sie gehörte Perneb und wurde genau vermessen, als man sie nach New York brachte. Oben war der Teil der Lebenden, unten der des Toten. Für diese Zeichnung sind die Räume hintereinandergerückt.'],
    parts:[[77.15,6,['The shaft. It led from the roof straight down into the rock. After the funeral it was filled with stones.','Der Schacht. Er führte vom Dach senkrecht in den Fels. Nach dem Begräbnis füllte man ihn mit Steinen.']],[78.7,15.4,['The burial chamber with a sarcophagus of limestone, walled up for ever','Die Grabkammer mit einem Sarkophag aus Kalkstein, für immer zugemauert']],[83.3,-3.9,['The offering chapel, open to family and priests. Its walls show harvest, hunting, fishing and boat building.','Die Opferkapelle, offen für Familie und Priester. Ihre Wände zeigen Ernte, Jagd, Fischfang und Bootsbau.']],[80.85,-3.6,['The false door, a door of solid stone through which only the dead could come','Die Scheintür, eine Tür aus massivem Stein, durch die nur der Tote kommen konnte']],[79.4,-3.3,['The serdab, a walled-up room for the statue. Only a slot let voices and incense in.','Der Serdab, ein zugemauerter Raum für die Statue. Nur ein Schlitz ließ Stimmen und Weihrauch hinein.']],[76.2,-2.6,['The core of rubble and mud, dressed with fine limestone. The faces lean back.','Der Kern aus Bruchstein und Lehm, verkleidet mit feinem Kalkstein. Die Wände neigen sich nach hinten.']]]},
  {year:['c. 2650 BCE','um 2650 v. Chr.'],title:['Djoser begins with a mastaba too','Auch Djoser beginnt mit einer Mastaba'],size:['63 × 63 m, 8.4 m high','63 × 63 m, 8,4 m hoch'],view:[D+4,9,128],stage:0,models:true,
    text:['King Djoser’s tomb at Saqqara was a mastaba as well, but a square one, and built of stone instead of brick. Nobody had ever built anything so large of stone. Later Egyptians gave the credit to Imhotep, the king’s chancellor.','Auch das Grab von König Djoser in Sakkara war eine Mastaba, aber quadratisch und aus Stein statt aus Ziegeln. Etwas so Großes hatte noch nie jemand aus Stein gebaut. Spätere Ägypter schrieben es Imhotep zu, dem Siegler des Königs.'],
    parts:[[D,14,['A shaft 7 metres square and 28 metres deep','Ein Schacht, 7 mal 7 Meter weit und 28 Meter tief']],[D+7.5,25.5,['A vault of granite from Aswan, closed with a plug of 3.5 tonnes','Eine Kammer aus Granit von Assuan, verschlossen mit einem Pfropfen von 3,5 Tonnen']],[D+24,37,['Rooms lined with blue faience tiles, part of almost 6 kilometres of galleries','Räume mit blauen Fayencefliesen, Teil von fast 6 Kilometern Gängen']]]},
  {year:['a little later','wenig später'],title:['It grows sideways','Sie wächst in die Breite'],size:['about 71 × 80 m','etwa 71 × 80 m'],view:[D+4,9,128],stage:1,models:true,
    text:['First four metres were added on all sides, then some nine more in the east, to cover eleven shafts for the royal family. The new parts were lower than the old one. That is why we know the order.','Erst kamen auf allen Seiten vier Meter hinzu, dann im Osten noch einmal rund neun, um elf Schächte für die Familie des Königs zu überbauen. Die neuen Teile waren niedriger als der alte. Daran erkennt man die Reihenfolge.'],
    parts:[[D-38.5,-11,['Four metres more all round','Ringsum vier Meter mehr']],[D+44,13,['Eleven shafts, some 32 metres deep. In their galleries lay 40,000 vessels of stone.','Elf Schächte, rund 32 Meter tief. In ihren Gängen lagen 40.000 Gefäße aus Stein.']]]},
  {year:['soon after','bald darauf'],title:['Then it grows upwards','Dann wächst sie in die Höhe'],size:['four steps, about 42 m','vier Stufen, etwa 42 m'],view:[D+4,-6,150],stage:2,models:true,
    text:['Somebody had the idea of setting mastaba upon mastaba. But the tomb was not simply stacked. Layers of masonry were leaned against the core at an angle, so that their weight presses inwards. The first pyramid stood there, with four steps.','Jemand kam auf den Gedanken, Mastaba auf Mastaba zu setzen. Doch gestapelt wurde nicht einfach. Man lehnte Schichten aus Mauerwerk schräg an den Kern, sodass ihr Gewicht nach innen drückt. Da stand die erste Pyramide, mit vier Stufen.'],
    parts:[[D,-4.2,['The old mastaba is still inside.','Die alte Mastaba steckt noch darin.']],[D+36,-20,['Leaning layers of stone, each about 2.6 metres thick','Schräge Schichten aus Stein, jede etwa 2,6 Meter dick']]]},
  {year:['c. 2630 BCE','um 2630 v. Chr.'],title:['Six steps to heaven','Sechs Stufen in den Himmel'],size:['121 × 109 m, about 62 m high','121 × 109 m, etwa 62 m hoch'],view:[D-6,-15,176],stage:3,models:true,
    text:['The plan was changed once more. The pyramid grew to the north and west and to six steps, 330,000 cubic metres of stone. Around it lay courts, chapels and a wall more than ten metres high. All that is a mastaba, enlarged again and again.','Noch einmal änderte man den Plan. Die Pyramide wuchs nach Norden und Westen und auf sechs Stufen, 330.000 Kubikmeter Stein. Darum herum lagen Höfe, Kapellen und eine mehr als zehn Meter hohe Mauer. Das alles ist eine Mastaba, die immer wieder vergrößert wurde.'],
    parts:[[D-52,-14,['The last and largest addition','Die letzte und größte Erweiterung']],[D,-34,['The pyramid of four steps within','Darin die Pyramide mit vier Stufen']],[D+13,14,['The tomb itself lies where it lay at the start.','Das Grab selbst liegt, wo es von Anfang an lag.']]]},
  {year:['c. 2600 BCE','um 2600 v. Chr.'],title:['The steps disappear','Die Stufen verschwinden'],size:['Meidum: 144 m wide, 92 m high','Meidum: 144 m breit, 92 m hoch'],view:[MEIDUM,-34,182],
    text:['At Meidum a pyramid of seven steps was enlarged to eight. Then the steps were filled in and covered with smooth stone: the first slope from the ground to the tip. That outer coat has come down. When it did is debated.','In Meidum vergrößerte man eine Pyramide von sieben auf acht Stufen. Dann füllte man die Stufen auf und deckte sie mit glattem Stein: die erste Schräge vom Boden bis zur Spitze. Dieser äußere Mantel ist abgerutscht. Wann, ist umstritten.'],
    parts:[[MEIDUM-61,-9,['The smooth coat, today mostly gone','Der glatte Mantel, heute meist verschwunden']],[MEIDUM,-45,['Two step pyramids, one inside the other. Their outlines within are approximate.','Zwei Stufenpyramiden, eine in der anderen. Ihre Umrisse im Inneren sind ungefähr.']],[MEIDUM-8,-6,['For the first time the chamber lies not in a deep shaft but at ground level.','Zum ersten Mal liegt die Kammer nicht in einem tiefen Schacht, sondern auf Höhe des Bodens.']]]},
  {year:['c. 2590 BCE','um 2590 v. Chr.'],title:['Too steep','Zu steil'],size:['Bent Pyramid, Dahshur: 188 m wide, 105 m high','Knickpyramide, Dahschur: 188 m breit, 105 m hoch'],view:[BENT,-34,222],
    text:['King Snefru wanted a true pyramid from the start, with a slope of 54 degrees. The ground gave way and cracks opened in the chambers. At a height of 47 metres the builders went on at 43 degrees, to save weight.','König Snofru wollte von Anfang an eine echte Pyramide, mit einer Neigung von 54 Grad. Der Boden gab nach, und in den Kammern öffneten sich Risse. In 47 Metern Höhe bauten die Leute mit 43 Grad weiter, um Gewicht zu sparen.'],
    parts:[[BENT+68,-50,['The bend','Der Knick']],[BENT-20,-15,['Two chambers with two entrances. Their exact places are simplified here.','Zwei Kammern mit zwei Eingängen. Ihre genaue Lage ist hier vereinfacht.']]]},
  {year:['c. 2580 BCE','um 2580 v. Chr.'],title:['The first that is right','Die erste, die gelingt'],size:['Red Pyramid, Dahshur: 220 m wide, 105 m high','Rote Pyramide, Dahschur: 220 m breit, 105 m hoch'],view:[RED,-34,258],
    text:['Snefru tried once more, two kilometres to the north, and this time at 43 degrees from the ground up. It has stood for 4,600 years. In three pyramids he had more stone moved than his son Khufu.','Snofru versuchte es noch einmal, zwei Kilometer nördlich, und diesmal vom Boden an mit 43 Grad. Sie steht seit 4600 Jahren. In drei Pyramiden ließ er mehr Stein bewegen als sein Sohn Cheops.'],
    parts:[[RED-24,-16,['Three chambers one after another, with ceilings that close step by step, up to 12 metres high and more','Drei Kammern hintereinander, deren Decken sich Stufe um Stufe schließen, 12 Meter hoch und mehr']]]},
  {year:['c. 2560 BCE','um 2560 v. Chr.'],title:['The Great Pyramid','Die Große Pyramide'],size:['Khufu, Giza: 230 m wide, 147 m high','Cheops, Gizeh: 230 m breit, 147 m hoch'],view:[KHUFU,-54,274],link:['#castles?castle=giza',['Open it in 3D','In 3D öffnen']],
    text:['Some ninety years after Djoser’s mastaba his successors built the tallest building in the world, and it stayed so for almost 4,000 years. The dead king now lay high above the ground. In streets around him his officials had their tombs. They were mastabas.','Rund neunzig Jahre nach Djosers Mastaba bauten seine Nachfolger das höchste Bauwerk der Welt, und das blieb es fast 4000 Jahre lang. Der tote König lag nun hoch über dem Boden. In Straßen um ihn herum hatten seine Beamten ihre Gräber. Es waren Mastabas.'],
    parts:[[KHUFU-20,-46,['The King’s Chamber of granite, with five relieving chambers above it','Die Königskammer aus Granit, darüber fünf Entlastungskammern']],[KHUFU+31,-46,['The Grand Gallery','Die Große Galerie']],[KHUFU-13,-24,['The Queen’s Chamber. No queen lay there; the name is modern.','Die Königinnenkammer. Eine Königin lag dort nie, der Name ist neuzeitlich.']],[KHUFU-17,28,['A chamber in the rock, never finished: the old way of burial, given up','Eine nie fertige Kammer im Fels: die alte Art der Bestattung, aufgegeben']]]},
  {year:['2900–2560 BCE','2900–2560 v. Chr.'],title:['All at one scale','Alle im selben Maßstab'],size:['from 5 to 147 metres','von 5 auf 147 Meter'],view:[ALL,-62,282],models:true,
    text:['All seven stand here one before the other. Between Djoser’s first mastaba and the Great Pyramid lie barely three generations. Mastabas went on being built for centuries, for everybody who was not king.','Alle sieben stehen hier hintereinander. Zwischen Djosers erster Mastaba und der Großen Pyramide liegen kaum drei Generationen. Mastabas baute man noch jahrhundertelang, für alle, die nicht König waren.'],
    parts:[[ALL-98,-12,['Khufu, Giza: 147 m','Cheops, Gizeh: 147 m']],[ALL+93,-6,['Red Pyramid: 105 m','Rote Pyramide: 105 m']],[ALL-66,-29,['Bent Pyramid: 105 m','Knickpyramide: 105 m']],[ALL,-76,['Meidum: 92 m','Meidum: 92 m']],[ALL,-42,['Djoser’s Step Pyramid: 62 m','Djosers Stufenpyramide: 62 m']],[ALL-22,-4.2,['Djoser’s first mastaba: 8.4 m','Djosers erste Mastaba: 8,4 m']],[ALL,-11.5,['Perneb’s mastaba, with a visitor beside it: 5.5 m','Die Mastaba des Perneb, daneben ein Mensch: 5,5 m']]]}
]
/** The whole drawing, with an empty group each for Djoser's tomb and the numbers. scripts/tv-countries.mjs draws the pictures of the Apple TV app with it. */
export const scene=()=>`<defs>
    <linearGradient id="bnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f93b4"/><stop offset=".75" stop-color="#a3c5d3"/><stop offset="1" stop-color="#cfe0e0"/></linearGradient>
    <linearGradient id="bnRoom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d14"/><stop offset="1" stop-color="#5b3d26"/></linearGradient>
    <pattern id="bnRock" width="46" height="13" patternUnits="userSpaceOnUse"><rect width="46" height="13" fill="#a98a5e"/><path d="M0 3Q12 1.6 24 3.2T46 3M0 8.4Q10 9.8 22 8.6T46 8.4" stroke="#937548" stroke-width=".35" fill="none"/></pattern>
    <pattern id="bnStone" width="4.4" height="2.6" patternUnits="userSpaceOnUse"><rect width="4.4" height="2.6" fill="#eadbb8"/><path d="M0 0H4.4M0 1.3H4.4M1 0V1.3M3.2 1.3V2.6" stroke="#cdb88c" stroke-width=".12"/></pattern>
    <pattern id="bnBrick" width="1.2" height=".7" patternUnits="userSpaceOnUse"><rect width="1.2" height=".7" fill="#a47a4f"/><path d="M0 0H1.2M0 .35H1.2M.3 0V.35M.9 .35V.7" stroke="#8a6340" stroke-width=".05"/></pattern>
    <pattern id="bnRubble" width="2.2" height="1.7" patternUnits="userSpaceOnUse"><rect width="2.2" height="1.7" fill="#bd9c6c"/><path d="M.1 .3L.7 .1 1 .5 .6 .8ZM1.3 .2L1.9 .3 2 .8 1.4 .7ZM.4 1.1L1 1 1.2 1.5 .5 1.6ZM1.5 1.1L2 1.2 1.9 1.6Z" fill="#cfb384"/></pattern>
    <pattern id="bnFill" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><rect width="1.6" height="1.6" fill="#77583a"/><path d="M.2 .3L.7 .2 .8 .7 .3 .7ZM1 .9L1.5 1 1.3 1.5 .9 1.3Z" fill="#9a7850"/></pattern></defs>
    <rect x="-900" y="-700" width="3400" height="702" fill="url(#bnSky)"/><rect x="-900" y="0" width="3400" height="700" fill="url(#bnRock)"/><rect x="-900" y="-.12" width="3400" height=".5" fill="#d9bf8c"/>
    ${brick()}${perneb()}<g class="bnDjoser"></g>${meidum()}${bent()}${red()}${khufu()}${all()}<g class="bnMarks"></g>`
const SVG='http://www.w3.org/2000/svg'
export function rise(){
  const svg=document.createElementNS(SVG,'svg')
  svg.setAttribute('class','bnDrawing');svg.setAttribute('role','img')
  svg.innerHTML=scene()
  const grave=svg.querySelector('.bnDjoser'),marks=svg.querySelector('.bnMarks')
  let at=0,here=null,running=0
  const no=make('span','gdNo'),title=make('h3'),size=make('p','bnSize'),text=make('p'),parts=make('ol','bnParts'),foot=make('div','bnMore')
  const dots=make('div','gdDots',steps.map((s,i)=>Object.assign(button('',()=>go(i),String(i+1)),{title:of(s.title),ariaLabel:of(s.title)})))
  const back=button('cmLink',()=>go(at-1),createElement(ArrowLeft),t('Back','Zurück')),next=button('cmLink gdNext',()=>go(at+1),t('Next','Weiter'),createElement(ArrowRight))
  const said=make('div','gdSaid',no,title,size,text,parts);said.setAttribute('aria-live','polite')
  const RATIO=1.5,show=([x,y,w])=>{here=[x,y,w];svg.setAttribute('viewBox',`${x-w/2} ${y-w/RATIO/2} ${w} ${w/RATIO}`)}
  function travel(to){
    const from=here,mine=++running
    if(!from||matchMedia('(prefers-reduced-motion:reduce)').matches||from.every((v,i)=>v===to[i]))return show(to)
    const start=performance.now(),long=Math.abs(from[0]-to[0])>(from[2]+to[2])/2
    // Between tombs that lie apart the camera goes back a little, like somebody stepping back.
    const far=long?Math.abs(from[0]-to[0])*.7:0
    const step=now=>{
      if(mine!==running||!svg.isConnected)return
      const p=Math.min(1,(now-start)/(long?1300:800)),e=p*p*(3-2*p)
      show([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e,from[2]*(to[2]/from[2])**e+far*4*e*(1-e)*.5])
      if(p<1)requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const light=n=>{for(const el of [...marks.children,...parts.children])el.classList.toggle('on',el.dataset.n===String(n))}
  function go(i){
    at=i
    const s=steps[i],r=s.view[2]*.0165
    no.textContent=of(s.year);title.textContent=of(s.title);size.textContent=of(s.size);text.textContent=of(s.text)
    grave.innerHTML=djoser(s.stage??3)
    marks.innerHTML=s.parts.map(([x,y],n)=>`<g data-n="${n}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y+r*.38}" font-size="${r*1.15}">${n+1}</text></g>`).join('')
    parts.replaceChildren(...s.parts.map(([,,words],n)=>{const li=make('li','',of(words));li.dataset.n=n;li.onpointerenter=()=>light(n);li.onpointerleave=()=>light(-1);return li}))
    parts.hidden=!s.parts.length
    for(const mark of marks.children)mark.onclick=()=>light(mark.dataset.n)
    svg.setAttribute('aria-label',`${of(s.title)}, ${of(s.size)}`)
    foot.replaceChildren(...(s.models?[button('cmLink',()=>openLink('#castles?castle=saqqara'),createElement(Box),t('Walk through Saqqara in 3D','Sakkara in 3D begehen'))]:s.link?[button('cmLink',()=>openLink(s.link[0]),createElement(Box),of(s.link[1]))]:[]))
    ;[...dots.children].forEach((dot,n)=>n===i?dot.setAttribute('aria-current','step'):dot.removeAttribute('aria-current'))
    back.disabled=!i;next.disabled=i===steps.length-1
    travel(s.view)
  }
  const el=make('div','bench',make('div','bnStage',svg),make('div','gdStep',said,make('div','gdMoves',back,next),dots,foot,make('p','bnNote',t('Outlines after measurements, all at one scale. The cut runs through the middle; passages and rooms are simplified, colours and joints are drawn freely.','Umrisse nach Messungen, alle im selben Maßstab. Der Schnitt geht durch die Mitte; Gänge und Räume sind vereinfacht, Farben und Fugen frei gezeichnet.'))))
  go(0)
  return el
}
