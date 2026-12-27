import {TAU,clamp,cloud,cut,defs,degrees,flow,handles,iron,mix,part,pipe} from './kit.js'

// A Bessemer converter in section. One unit is 2 centimetres, and the vessel turns about 0,0. One round of the model is one whole charge of 28 minutes.
/** Minutes at which each stage begins. */
export const stages={fill:0,raise:3,silicon:4,carbon:9,drop:18.5,lower:20,spiegel:21,wait:22.5,pour:23.5,slag:26,back:27,end:28}
const minutes=turn=>turn/TAU*stages.end,ease=f=>f*f*(3-2*f),within=(m,a,b)=>clamp((m-a)/(b-a))
/** The curve through given points in time: [minute, value], ... */
const curve=(points,m)=>{const i=points.findIndex(([at])=>at>=m);return i<1?points[i<0?points.length-1:0][1]:points[i-1][1]+(points[i][1]-points[i-1][1])*(m-points[i-1][0])/(points[i][0]-points[i-1][0])}
const rounded=(points,times=3)=>{
  for(;times--;)points=[points[0],...points.slice(1).flatMap((b,i)=>{const a=points[i];return [[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]}),points.at(-1)]
  return points
}
const shell=rounded([[-13,-92],[0,-68],[59,-34],[60,52],[38,80],[-38,80],[-60,52],[-59,-34],[-48,-72]])
/** The room inside the lining, as a polygon from the right lip round the bottom to the left lip. */
export const room=rounded([[-21,-88],[-13,-62],[44,-28],[45,40],[33,64],[-33,64],[-45,40],[-44,-28],[-40,-74]])
const turned=(points,a)=>{const c=Math.cos(a),s=Math.sin(a);return points.map(([x,y])=>[x*c-y*s,x*s+y*c])}
/** Area of a polygon below a level, with y downwards. */
function below(points,level){
  let sum=0
  const kept=[]
  points.forEach((a,i)=>{
    const b=points[(i+1)%points.length]
    if(a[1]>=level)kept.push(a)
    if((a[1]>=level)!==(b[1]>=level)){const f=(level-a[1])/(b[1]-a[1]);kept.push([a[0]+(b[0]-a[0])*f,level])}
  })
  kept.forEach((a,i)=>{const b=kept[(i+1)%kept.length];sum+=a[0]*b[1]-b[0]*a[1]})
  return Math.abs(sum)/2
}
/** Level at which a given area of metal stands in the vessel at a tilt. */
export function levelOf(area,tilt){
  const points=turned(room,tilt)
  let top=-100,low=100
  for(let i=0;i<18;i++){const at=(top+low)/2;if(below(points,at)>area)top=at;else low=at}
  return low
}
const full=1500
/** How much metal the vessel holds at a tilt before it runs over the lip. */
export const holds=tilt=>{const points=turned(room,tilt);return below(points,Math.max(points[0][1],points.at(-1)[1]))}
const right=Math.PI/2
export function tiltAt(m){
  if(m<stages.raise)return right
  if(m<stages.silicon)return right*(1-ease(m-stages.raise))
  if(m<stages.lower)return 0
  if(m<stages.spiegel)return right*ease(m-stages.lower)
  if(m<stages.pour)return right
  if(m<stages.slag)return right+.75*ease(within(m,stages.pour,stages.slag-.2))
  if(m<stages.back)return right+.75+.75*ease(m-stages.slag)
  return right+1.5*(1-ease(m-stages.back))
}
const colours={iron:'#f08a2c',steel:'#ffd36b',slag:'#9a7b62',air:'#cfe3ee',lining:'#b9a58c',flame:'#ffb347'}
const carbonAt=(m,last)=>curve([[0,3.8],[4,3.8],[9,3.5],[13,2.1],[18.5,.08],[21,.05],[22.5,last],[28,last]],m)
const siliconAt=m=>curve([[0,1.8],[4,1.8],[7,.7],[9.5,.12],[12,.03],[28,.02]],m)
const heatAt=m=>curve([[0,1250],[4,1230],[9,1500],[18.5,1640],[21,1610],[28,1540]],m)
const poly=points=>'M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'Z'
const engineAt=[-236,96],ladleAt=[96,96]

function drawing(name){
  return `<svg class="engineDrawing" viewBox="-340 -172 640 376" role="img" aria-label="${name}">
${defs}<defs><clipPath id="seVessel"><path data-at="inside" d="${poly(room)}"/></clipPath></defs>
<rect x="-1500" y="-1200" width="3000" height="2700" fill="#f3ede1"/>
<g class="house"><path d="M-1500 112H-110V1500H-1500ZM-110 160H120V1500H-110ZM120 190H1500V1500H120Z" fill="#ddd3c2"/><path d="M-1500 112H-110V118H-1500Z" fill="#c9bba3"/>
<g fill="#cfc4b2"><circle cx="-150" cy="33" r="6"/><path d="M-159 43Q-150 39 -141 43L-138 77H-142L-143 60L-145 112H-150L-150 82L-151 112H-156L-157 60L-158 77H-162Z"/></g></g>
${part('hood',`<path d="M-104 -1200V-172L-128 -112H-122L-96 -170V-1200ZM-16 -1200V-158L-10 -128H-4L-8 -160V-1200Z" ${iron}/>`)}
${part('blower',`<path d="M${engineAt[0]-34} -10H${engineAt[0]+34}V60H${engineAt[0]-34}Z" ${cut}/><path data-at="airAbove" fill="${colours.air}"/><path data-at="airBelow" fill="${colours.air}"/><g data-at="ram"><path d="M-28 -4H28V4H-28Z" class="iron"/><path d="M-2.500 4V62H2.500V4Z" class="steel" fill="url(#seSteel)"/></g><path d="M${engineAt[0]-40} 60H${engineAt[0]+40}V68H${engineAt[0]-40}ZM${engineAt[0]-34} 68V112H${engineAt[0]-26}V68ZM${engineAt[0]+26} 68V112H${engineAt[0]+34}V68Z" ${iron}/>${pipe(`M${engineAt[0]+34} -2H-178V0H-64`,7,colours.air)}${pipe(`M${engineAt[0]+34} 52H-178V0`,7,colours.air)}<g data-at="cock" transform="translate(-124 0)"><circle r="7.500" ${iron}/><path d="M-6 0H6" stroke="#e4c273" stroke-width="3"/><path d="M0 -7V-20" stroke="#39454c" stroke-width="2.500"/></g>${flow('air',`M${engineAt[0]+34} -2H-178V0H-60`,'spent thin',10)}`)}
${part('stand',`<path d="M-66 -9H-52V160H-78V150H-66ZM66 -9H52V160H78V150H66Z" ${iron} opacity=".9"/>`)}
${part('hydraulic',`<path d="M21 96H37V160H21Z" ${iron}/><path d="M24.500 100H33.500V160H24.500Z" fill="#79b4d8"/><g data-at="rack"><path d="M26 0H32V118H26Z" ${iron}/><path d="M26 0V118" stroke="#e4c273" stroke-width="2.500" stroke-dasharray="3 3"/></g>`)}
<g data-at="flame"><path data-at="flameOut" fill="${colours.flame}" opacity=".75"/><path data-at="flameIn" fill="#fff3c0" opacity=".9"/></g>
<g data-at="sparks">${Array.from({length:26},()=>'<circle r="1.300" fill="#ff9a2e"/>').join('')}</g>
<g data-at="vessel">
${part('shell',`<path d="${poly(shell)}" ${iron}/>`)}
${part('lining',`<path d="${poly(shell.map(([x,y])=>[x*.945,y*.96-.5]))}" fill="${colours.lining}" stroke="#7d6a52"/>`)}
<path d="${poly(room)}" fill="#4a372c"/>
${part('windbox',`<path d="M-34 78H34V96H-34Z" ${iron}/><path d="M-30 81H30V92H-30Z" fill="${colours.air}"/>`)}
${part('tuyeres',[-24,-16,-8,0,8,16,24].map(x=>`<path d="M${x-2.600} 63H${x+2.600}L${x+3.600} 81H${x-3.600}Z" fill="#e6d6bf" stroke="#7d6a52" stroke-width=".7"/><path d="M${x} 63V81" stroke="${colours.air}" stroke-width="1.600"/>`).join(''))}
${part('windpipe',`${pipe('M-58 0Q-73 0 -73 14V72Q-73 87 -58 87H-32',6,colours.air)}${flow('blast','M-58 0Q-73 0 -73 14V72Q-73 87 -58 87H-32','spent thin',9)}`)}
</g>
<g clip-path="url(#seVessel)">${part('bath',`<rect x="-120" width="240" height="240" data-at="metal"/><rect x="-120" width="240" height="4" data-at="slag" fill="${colours.slag}"/>`)}<g data-at="bubbles">${Array.from({length:36},()=>'<circle fill="#fff" r="1.500"/>').join('')}</g></g>
${part('runner',`<path d="M262 -66L128 -36L129 -30L264 -58Z" ${iron}/><path data-at="run" d="M262 -66L127 -36" stroke="${colours.iron}" stroke-width="4"/><path data-at="fall" fill="none" stroke="${colours.iron}" stroke-width="5" stroke-linecap="round"/>`)}
${part('trunnion',`<circle r="19" ${iron}/><path data-at="pinion" d="${Array.from({length:16},(_,i)=>`M${(19*Math.cos(i*TAU/16)).toFixed(1)} ${(19*Math.sin(i*TAU/16)).toFixed(1)}L${(23*Math.cos(i*TAU/16)).toFixed(1)} ${(23*Math.sin(i*TAU/16)).toFixed(1)}`).join('')}" stroke="#39454c" stroke-width="4"/><circle r="9" fill="#e4c273" stroke="#5d4a1f"/><path data-at="mark" d="M0 0V-17" stroke="#e4c273" stroke-width="3"/>`)}
${part('moulds',[150,182,214].map(x=>`<path d="M${x} 140H${x+24}L${x+27} 190H${x-3}Z" ${cut}/><path d="M${x+5} 143H${x+19}L${x+21} 187H${x+3}Z" fill="#4a372c"/>`).join('')+`<path data-at="ingots" fill="${colours.steel}"/>`)}
<path data-at="pouring" fill="none" stroke="${colours.steel}" stroke-width="6" stroke-linecap="round"/><path data-at="teem" stroke="${colours.steel}" stroke-width="3.500"/>
${part('ladle',`<g data-at="ladle"><path d="M-28 -24H28L23 26H-23Z" ${iron}/><path d="M-23 -22H23L19 21H-19Z" fill="#4a372c"/><path data-at="inLadle" fill="${colours.steel}"/><path d="M-34 -16V-60H34V-16" fill="none" stroke="#39454c" stroke-width="4"/><path d="M0 -1000V-60" stroke="#39454c" stroke-width="4"/></g>`)}
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,move,stream}=handles(svg),bubbles=[...svg.querySelector('[data-at=bubbles]').children],sparks=[...svg.querySelector('[data-at=sparks]').children]
  const moulds=[150,182,214]
  return function draw(s,time){
    const {minute:m,tilt,metal}=s,turn=`rotate(${n(degrees(tilt))})`,at=points=>turned([points],tilt)[0]
    for(const name of ['vessel','inside','pinion','mark'])set(name,{transform:turn})
    move('rack',0,-20+tilt*19);set('cock',{transform:`translate(-124 0) rotate(${s.blast?0:90})`})
    // Molten iron is orange, hotter steel nearly white.
    const hot=mix(colours.iron,'#fff0b0',clamp((s.heat-1230)/420)),blowing=m>stages.silicon&&m<stages.lower
    const level=metal>5?levelOf(metal,tilt):200,shake=s.blast&&blowing?1.500*Math.sin(time*17):0
    set('metal',{y:n(level+shake),fill:hot});set('slag',{y:n(level-3+shake),opacity:metal>5&&m>stages.silicon?1:0})
    // The blast goes through the metal as bubbles.
    bubbles.forEach((el,i)=>{
      const f=(time*(1.400+cloud[i][0]*.6)+cloud[i][1])%1,start=-24+8*(i%7)
      el.setAttribute('cx',n(start+7*Math.sin(f*7+i)));el.setAttribute('cy',n(62-f*(62-level+14)));el.setAttribute('r',n(1.200+2*f));el.setAttribute('opacity',blowing&&s.blast?.75:0)
    })
    // Sparks first, then a long white flame that drops when the carbon is gone.
    const fierce=blowing?curve([[4,.18],[9,.3],[11,.85],[17.5,1],[18.5,.8],[19.3,.16],[20,.1]],m):0,[x,y]=at([-31,-84]),long=16+94*fierce,wave=Math.sin(time*13)*3+Math.sin(time*7.300)*4
    const tongue=(size,wide)=>`M${n(x-9*wide)} ${n(y+5)}Q${n(x-26*wide*size-wave)} ${n(y-long*size*.5)} ${n(x-12+wave)} ${n(y-long*size)}Q${n(x+16*wide*size+wave)} ${n(y-long*size*.45)} ${n(x+9*wide)} ${n(y-4)}Z`
    set('flame',{opacity:n(clamp(fierce*3))});set('flameOut',{d:tongue(1,1)});set('flameIn',{d:tongue(.75,.55),opacity:n(clamp(fierce*1.300-.15))})
    const shower=blowing?curve([[4,1],[8,1],[11,.4],[18,.25],[20,.1]],m):0
    sparks.forEach((el,i)=>{
      const f=(time*.8+cloud[i][0])%1,u=cloud[i][1]-.5
      el.setAttribute('cx',n(x+u*150*f));el.setAttribute('cy',n(y-(70+50*cloud[i][0])*f+75*f*f));el.setAttribute('opacity',i<shower*26?n(1-f):0)
    })
    // Iron runs in while the vessel lies on its side, and so does the spiegeleisen later.
    const running=m<2.700||m>stages.spiegel&&m<stages.spiegel+.9
    set('run',{opacity:running?1:0});set('fall',{opacity:running?1:0,d:`M127 -36Q102 -35 82 -30Q38 -20 34 ${n(Math.min(level,60))}`})
    // At the lip the steel leaves for the ladle. The crane then swings it over the moulds.
    const away=m<2.500?ease(1-within(m,1.500,2.500)):ease(within(m,stages.back,stages.end)),lx=ladleAt[0]+(194-ladleAt[0])*away
    move('ladle',lx,ladleAt[1])
    const lip=at([-21,-88]),flows=m>stages.pour&&m<stages.slag&&s.rate>1
    set('pouring',{opacity:flows?1:0,d:`M${n(lip[0]-3)} ${n(lip[1]-2)}Q${n(ladleAt[0]+4)} ${n(lip[1])} ${n(ladleAt[0]+4)} ${n(ladleAt[1]+18-38*s.inLadle)}`})
    const f=s.inLadle,h=40*f;set('inLadle',{d:`M${n(-19-4*f)} ${n(21-h)}H${n(19+4*f)}L19 21H-19Z`,opacity:f>.01?1:0})
    set('teem',{d:`M${n(lx)} 121V186`,opacity:m<1.500&&f>.01?1:0})
    const cast=m<1.500?1-f:m<4?1:0
    set('ingots',{d:moulds.map(a=>{const y=187-42*cast;return `M${a+5} ${n(y)}H${a+19}L${a+21} 187H${a+3}Z`}).join(''),opacity:cast>.02?n(1-within(m,3,4)*.9):0})
    const stroke=34*Math.sin(s.flow.pump)
    move('ram',engineAt[0],25+stroke*.75)
    set('airAbove',{d:`M${engineAt[0]-28} -5H${engineAt[0]+28}V${n(21+stroke*.75)}H${engineAt[0]-28}Z`});set('airBelow',{d:`M${engineAt[0]-28} ${n(29+stroke*.75)}H${engineAt[0]+28}V55H${engineAt[0]-28}Z`})
    stream({air:s.flow.air,blast:s.flow.air},{air:s.blast?.9:0,blast:s.blast?.9:0})
    return {tilt,at,ladle:[lx,ladleAt[1]+26]}
  }
}
/** One charge after another. carbon is what the spiegeleisen brings the steel to, in hundredths of a percent. */
export function create(){
  const s={turn:0,minute:0,tilt:right,metal:0,carbon:3.8,silicon:1.8,heat:1250,blast:0,inLadle:1,rate:0,wanted:40,trace:[],flow:{air:0,pump:0}}
  function set(m,dt){
    const {fill,raise,pour}=stages,was=s.metal
    s.minute=m;s.tilt=tiltAt(m);s.carbon=carbonAt(m,s.wanted/100);s.silicon=siliconAt(m);s.heat=heatAt(m)
    s.blast=m>raise&&m<stages.spiegel?1.7:0
    s.metal=m<pour?full*clamp((m-fill)/2.600):Math.min(was,holds(s.tilt))
    s.rate=dt?(was-s.metal)/dt:0
    s.inLadle=m<1.500?1-m/1.500:m<pour?0:1-s.metal/full
    s.flow.air+=s.blast?dt*90:0;s.flow.pump+=s.blast?dt*9:0
  }
  function step(dt){
    const next=s.turn+dt/stages.end*TAU
    if(next>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=next%TAU
    set(minutes(s.turn),dt)
    if(s.minute>=stages.raise&&s.minute<stages.pour)s.trace.push([(s.minute-stages.raise)/(stages.pour-stages.raise),s.carbon])
  }
  // The diagram shows a whole charge from the start.
  for(let i=0;i<stages.end/.1;i++)step(.1)
  s.last=s.trace.length?s.trace:s.last;s.trace=[];s.turn=0;set(0,0)
  return {state:s,
    run(seconds){for(let left=seconds/60;left>1e-9;){const by=Math.min(left,.05);step(by);left-=by}},
    turnTo(turn){for(let way=((turn-s.turn)%TAU+TAU)%TAU*stages.end/TAU;way>1e-6;){const by=Math.min(way,.05);step(by);way-=by}}}
}
const vessel=[-20,-46,420],whole=[-20,16,640],when=m=>m/stages.end
const parts=[
  ['shell',({at})=>at([58,20]),'Vessel','Gefäß','Pear-shaped, of riveted iron plates, about 2.4 metres wide and over 4 metres high. The crooked mouth points away from the workers.','Birnenförmig, aus genieteten Eisenplatten, rund 2,4 Meter weit und über 4 Meter hoch. Die schiefe Mündung zeigt von den Arbeitern weg.'],
  ['lining',({at})=>at([-50,30]),'Lining','Ausmauerung','About 30 centimetres of ganister, a stone rich in silica. It holds liquid steel but does not take up phosphorus. In 1878 Thomas found a lining that does.','Rund 30 Zentimeter Ganister, ein Gestein voll Kieselsäure. Es hält flüssigen Stahl aus, bindet aber keinen Phosphor. 1878 fand Thomas ein Futter, das es kann.'],
  ['tuyeres',({at})=>at([12,72]),'Tuyeres','Düsen','Clay plugs with fine holes in the bottom. The air must blow before the metal covers them, otherwise it runs in. A bottom lasted for six to ten charges.','Tonpfropfen mit feinen Löchern im Boden. Die Luft muss blasen, bevor das Metall sie bedeckt, sonst läuft es hinein. Ein Boden hielt sechs bis zehn Füllungen.'],
  ['windbox',({at})=>at([-20,88]),'Wind box','Windkasten','Spreads the air to all tuyeres.','Verteilt die Luft auf alle Düsen.'],
  ['windpipe',({at})=>at([-73,40]),'Air pipe','Windrohr','Turns with the vessel and brings the air from the hollow trunnion to the bottom.','Dreht sich mit dem Gefäß und führt die Luft vom hohlen Zapfen zum Boden.'],
  ['trunnion',[0,0],'Trunnion and pinion','Zapfen und Zahnrad','The vessel hangs on two trunnions. One is hollow for the air, the other carries the gear wheel that tilts it.','Das Gefäß hängt an zwei Zapfen. Der eine ist hohl für die Luft, der andere trägt das Zahnrad zum Kippen.'],
  ['hydraulic',[29,142],'Hydraulic ram','Hydraulik','Water under pressure moves a rack, and the rack turns the wheel. A boy at a lever could tilt tonnes of steel.','Druckwasser bewegt eine Zahnstange, und sie dreht das Rad. Ein Junge am Hebel konnte Tonnen von Stahl kippen.'],
  ['bath',({at})=>at([0,46]),'Metal','Metall','Five to six tonnes of pig iron at the start, steel at the end. Slag floats on top.','Am Anfang fünf bis sechs Tonnen Roheisen, am Ende Stahl. Oben schwimmt Schlacke.'],
  ['blower',[engineAt[0],25],'Blowing engine','Gebläse','A steam engine drives this pump. It presses over 200 cubic metres of air a minute through the metal, at about 1.7 bar.','Eine Dampfmaschine treibt diese Pumpe. Sie presst mit rund 1,7 Bar über 200 Kubikmeter Luft pro Minute durch das Metall.'],
  ['hood',[-112,-150],'Hood','Haube','Leads flame, sparks and smoke away.','Führt Flamme, Funken und Rauch ab.'],
  ['runner',[196,-60],'Runner','Rinne','Liquid iron from the furnace runs in here.','Hier läuft flüssiges Eisen aus dem Ofen hinein.'],
  ['ladle',({ladle})=>ladle,'Ladle','Gießpfanne','Takes up the steel. A plug in its bottom lets it out from below, so the slag stays behind.','Nimmt den Stahl auf. Ein Stopfen im Boden lässt ihn unten hinaus, so bleibt die Schlacke zurück.'],
  ['moulds',[194,134],'Moulds','Kokillen','Iron moulds shape the steel into ingots for the rolling mill.','Eiserne Formen machen aus dem Stahl Blöcke für das Walzwerk.'],
  ['stand',[66,120],'Stand','Gestell','Carries the trunnions.','Trägt die Zapfen.']
]
const tour=[
  [whole,[],30,'Steel in twenty minutes','Stahl in zwanzig Minuten','Pig iron from the blast furnace holds about 4 per cent carbon and breaks easily. Steel has less than 2, mostly less than 1. In 1856 Bessemer burnt the carbon away with nothing but air. The page shows one charge, thirty times faster than it was.','Roheisen aus dem Hochofen enthält rund 4 Prozent Kohlenstoff und bricht leicht. Stahl hat weniger als 2, meist weniger als 1. Bessemer brannte den Kohlenstoff 1856 allein mit Luft heraus. Die Seite zeigt eine Füllung, dreißigmal schneller als in Wirklichkeit.'],
  [[40,0,360],['runner','bath','shell'],10,'1 · Filling','1 · Füllen','The vessel lies on its side. Liquid iron runs into its belly and stays below the holes in the bottom.','Das Gefäß liegt auf der Seite. Flüssiges Eisen läuft in seinen Bauch und bleibt unter den Löchern im Boden.',when(.3)],
  [vessel,['trunnion','hydraulic','tuyeres','windbox','windpipe','blower'],10,'2 · Air on, then up','2 · Luft an, dann hoch','First the blast starts, then the vessel rises. The air holds the metal up over the open holes.','Erst beginnt die Luft zu blasen, dann richtet sich das Gefäß auf. Die Luft trägt das Metall über den offenen Löchern.',when(3)],
  [vessel,['bath','tuyeres','hood'],30,'3 · Silicon burns first','3 · Zuerst brennt Silizium','Oxygen from the air burns silicon and manganese in the iron. They turn into slag. This fire heats the metal by hundreds of degrees, without any fuel. Sparks fly, the flame is still short.','Sauerstoff aus der Luft verbrennt Silizium und Mangan im Eisen. Sie werden zu Schlacke. Dieses Feuer erhitzt das Metall um Hunderte Grad, ganz ohne Brennstoff. Funken fliegen, die Flamme ist noch kurz.',when(4.500)],
  [vessel,['bath','hood'],30,'4 · Now the carbon','4 · Nun der Kohlenstoff','The carbon burns to gas. The metal boils, and a roaring white flame stands above the mouth. The diagram shows how the carbon falls.','Der Kohlenstoff verbrennt zu Gas. Das Metall kocht, und eine tosende weiße Flamme steht über der Mündung. Das Diagramm zeigt, wie der Kohlenstoff sinkt.',when(10.500)],
  [vessel,['bath','hood','hydraulic'],10,'5 · The flame drops','5 · Die Flamme fällt','When the carbon is gone, the flame falls within seconds. The blower must stop now. If he waits too long, the iron itself burns.','Ist der Kohlenstoff verbrannt, fällt die Flamme in Sekunden zusammen. Jetzt muss der Meister die Luft abstellen. Wartet er zu lange, verbrennt das Eisen selbst.',when(17.800)],
  [[40,0,360],['runner','bath'],10,'6 · Some carbon back','6 · Etwas Kohlenstoff zurück','The metal is now too soft and full of oxygen. Spiegeleisen, an iron with manganese and carbon, mends both. Robert Mushet found this. Choose the carbon with the slider below: little for sheets, more for rails and tools.','Das Metall ist jetzt zu weich und voller Sauerstoff. Spiegeleisen, ein Eisen mit Mangan und Kohlenstoff, behebt beides. Das fand Robert Mushet. Wählen Sie unten den Kohlenstoff: wenig für Bleche, mehr für Schienen und Werkzeug.',when(21)],
  [[70,30,400],['shell','ladle','bath'],10,'7 · Pouring','7 · Abstich','The vessel tilts further and the steel runs into the ladle. The crane takes it to the moulds.','Das Gefäß kippt weiter, und der Stahl läuft in die Pfanne. Der Kran bringt sie zu den Kokillen.',when(23.300)],
  [whole,['moulds','ladle'],30,'8 · What it changed','8 · Was es veränderte','Before, a few dozen kilograms of steel took days or weeks. Now rails, ships and bridges could be built of it. Bessemer’s first licensees failed, because their ore held phosphorus.','Vorher brauchten ein paar Dutzend Kilogramm Stahl Tage oder Wochen. Nun ließen sich Schienen, Schiffe und Brücken daraus bauen. Bessemers erste Lizenznehmer scheiterten, weil ihr Erz Phosphor enthielt.',when(26.800)]
]
const phrases=[['fill','Liquid iron runs in','Flüssiges Eisen läuft ein'],['raise','The air blows and the vessel rises','Die Luft bläst, und das Gefäß richtet sich auf'],['silicon','Silicon and manganese burn, sparks fly','Silizium und Mangan verbrennen, Funken fliegen'],['carbon','The carbon burns with a white flame','Der Kohlenstoff verbrennt mit weißer Flamme'],['drop','The flame drops: the carbon is gone','Die Flamme fällt: Der Kohlenstoff ist verbrannt'],['lower','The vessel is lowered','Das Gefäß wird gesenkt'],['spiegel','Spiegeleisen brings back some carbon','Spiegeleisen bringt etwas Kohlenstoff zurück'],['wait','The metal comes to rest','Das Metall beruhigt sich'],['pour','The steel runs into the ladle','Der Stahl läuft in die Pfanne'],['slag','The slag is tipped out','Die Schlacke wird ausgekippt'],['back','Ready for the next charge','Bereit für die nächste Füllung']]
export const machine={
  drawing,animate,create,parts,tour,cut:'-280 -170 540 338',shown:2.8,speed:30,pulse:speed=>speed/30,
  speeds:[[5,'5 times faster','5-fach'],[10,'10 times faster','10-fach'],[30,'30 times faster','30-fach'],[90,'90 times faster','90-fach']],
  hand:['Through the charge','Durch den Ablauf'],
  load:{key:'wanted',least:5,max:120,label:['Carbon in the steel, hundredths of a per cent','Kohlenstoff im Stahl, hundertstel Prozent']},
  key:[[colours.iron,'Pig iron','Roheisen'],[colours.steel,'Steel','Stahl'],[colours.slag,'Slag','Schlacke'],[colours.air,'Air','Luft'],[colours.lining,'Lining','Ausmauerung']],
  phrase:s=>phrases.findLast(([id])=>s.minute>=stages[id]).slice(1),
  gauges:[
    [['Time','Zeit'],['minutes','Minuten'],s=>s.minute,1],[['Carbon','Kohlenstoff'],'%',s=>s.carbon,2],[['Silicon','Silizium'],'%',s=>s.silicon,2],
    [['Heat of the metal','Temperatur des Metalls'],'°C',s=>s.heat,0],[['Blast','Gebläse'],['bar above the air','bar Überdruck'],s=>s.blast,1]
  ],
  chart:{highest:4,open:true,unit:'% C',marks:[[0,'0'],[2,'2'],[4,'4']],words:[['air on','Luft an'],['before pouring','vor dem Abstich']],
    about:['Carbon in the metal. It hardly falls while the silicon burns, then fast. At the end the spiegeleisen brings back as much as the steel needs.','Kohlenstoff im Metall. Er sinkt kaum, solange das Silizium brennt, dann schnell. Am Ende bringt das Spiegeleisen so viel zurück, wie der Stahl braucht.']},
  intro:['Henry Bessemer, 1856. Air blown through liquid iron made steel cheap. The tilting vessel shown here followed a few years later.','Henry Bessemer, 1856. Luft, durch flüssiges Eisen geblasen, machte Stahl billig. Das kippbare Gefäß, das hier zu sehen ist, folgte wenige Jahre später.'],
  note:['Drawn for MapHistory. Size, charge, lining, tuyeres, blast and the stages of the flame follow the American Cyclopaedia of the 1870s. The arrangement of the plant is simplified, with runner, ladle and moulds close together. The curves of carbon, silicon and heat are typical values, not measurements of one charge.','Gezeichnet für MapHistory. Größe, Füllung, Futter, Düsen, Gebläse und die Stufen der Flamme folgen der American Cyclopaedia der 1870er-Jahre. Die Anlage ist vereinfacht, Rinne, Pfanne und Kokillen stehen dicht beisammen. Die Kurven von Kohlenstoff, Silizium und Temperatur sind typische Werte, keine Messung einer Füllung.'],
  links:[['American Cyclopaedia: Steel','https://chestofbooks.com/reference/American-Cyclopaedia-11/Steel.html']],
  more:['About the invention','Zur Erfindung']
}
