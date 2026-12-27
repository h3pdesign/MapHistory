import {TAU,brass,clamp,cut,defs,degrees,handles,iron,part,wood} from './kit.js'

// Singer's machine from the side, with needle, cloth and shuttle drawn four times larger than the rest. One unit is a quarter of a millimetre at the needle, and the hole of the needle in the plate is at 0,0. One round of the model is one stitch.
const rate=300,smooth=f=>f*f*(3-2*f),within=(f,a,b)=>clamp((f-a)/(b-a))
/** Height of the needle's eye over the cloth at a share of the round: up at 0, down at a half. */
export const eyeAt=f=>-14-62*Math.cos(f*TAU)
/** How far the shuttle is, from 0 at the right to 1 at the left: through the loop while the needle rises, back while it is above the cloth. */
export const shuttleAt=f=>f<.52?f<.2?1-smooth(within(f,0,.2)):0:f<.8?smooth(within(f,.52,.76)):1
/** Share of the stitch that the wheel has pushed the cloth on. It moves only while the needle is out of the cloth. */
export const fed=f=>f<.12?.5+smooth(within(f,0,.12))*.5:smooth(within(f,.88,1))*.5
const colours={upper:'#c23b3b',lower:'#2f6fae',cloth:'#c9b58f',brass:'#d9b45c'},shaft=[0,-216],thick=9

function drawing(name){
  return `<svg class="engineDrawing" viewBox="-300 -290 700 412" role="img" aria-label="${name}">
${defs}<rect x="-1500" y="-1200" width="3200" height="2600" fill="#f3efe8"/>
${part('arm',`<path d="M-34 -262H250Q316 -262 316 -196V34H262V-176Q262 -196 242 -196H34V-176H-34V-262Z" ${iron}/><path d="M-26 -172H-20V-92H-26ZM20 -172H26V-92H20Z" ${iron}/>`)}
${part('table',`<path d="M-280 14H-12V22H-280ZM12 14H330V22H12Z" ${cut}/>`)}
${part('spool',`<path d="M150 -276H190V-270H150ZM150 -322H190V-316H150Z" ${wood}/><path d="M155 -316H185V-276H155Z" fill="${colours.upper}"/><path d="M155 -308H185M155 -300H185M155 -292H185M155 -284H185" stroke="#8e2626"/>`)}
${part('wheel',`<g transform="translate(336 -222)"><g data-at="hand"><circle r="46" fill="none" stroke="#39454c" stroke-width="9"/><path d="M-44 0H44M0 -44V44" stroke="#39454c" stroke-width="6"/><circle r="8" class="pin"/><circle cx="32" cy="-10" r="6" ${wood}/></g></g><path d="M34 -228H300V-216H34Z" class="steel" fill="url(#seSteel)"/>`)}
${part('crank',`<circle cx="0" cy="${shaft[1]}" r="36" ${brass}/><path data-at="slot" d="M-40 -5H40V5H-40Z" ${iron}/><circle data-at="pin" class="pin" r="6"/>`)}
${part('feed',`<g transform="translate(-86 92)"><g data-at="feed"><circle r="70" ${iron}/><circle r="54" fill="#efe9dd" stroke="#39454c"/><path d="M-54 0H54M0 -54V54" stroke="#55626a" stroke-width="7"/>${Array.from({length:40},(_,i)=>`<path d="M-2 -69L0 -75L2 -69Z" fill="#39454c" transform="rotate(${i*9})"/>`).join('')}<circle r="9" class="pin"/></g></g>`)}
${part('cloth',`<path d="M-1500 0H1500V${thick}H-1500Z" fill="${colours.cloth}" stroke="#8f7c55" stroke-width=".8"/><path d="M-1500 ${thick/2}H1500" stroke="#8f7c55" stroke-width=".8"/>`)}
${part('stitch','<path data-at="topStitch" fill="none" stroke="'+colours.upper+'" stroke-width="2.600" stroke-linecap="round"/><path data-at="lowStitch" fill="none" stroke="'+colours.lower+'" stroke-width="2.600" stroke-linecap="round"/>')}
${part('foot',`<path d="M34 -172H42V-20H66Q74 -16 66 -3H-38Q-48 -3 -44 -10L-8 -14V-3H8V-20H34Z" ${iron} fill-opacity=".85"/>`)}
${part('thread',`<path data-at="upper" fill="none" stroke="${colours.upper}" stroke-width="2.400" stroke-linejoin="round"/><path data-at="loop" fill="none" stroke="${colours.upper}" stroke-width="2.400"/>`)}
${part('needle',`<g data-at="needle"><path d="M-6 -150H6V-46H-6Z" class="steel" fill="url(#seSteel)"/><path d="M-3 -46H3V6L0 16L-3 6Z" fill="#dfe5e8" stroke="#39454c" stroke-width=".9"/><path d="M-1.200 -3H1.200V3H-1.200Z" fill="#39454c"/></g>`)}
${part('lower','<path data-at="lower" fill="none" stroke="'+colours.lower+'" stroke-width="2.400"/>')}
${part('shuttle',`<path d="M-66 61H124V66H-66Z" ${iron}/><g data-at="shuttle"><path d="M-34 6Q-10 -9 30 -9V13H-22Q-30 12 -34 6Z" fill="#c5ced3" stroke="#39454c" stroke-width="1.200"/><path d="M-8 -3H24V8H-8Z" fill="${colours.lower}" stroke="#1d4b78" stroke-width=".8"/></g>`)}
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,move}=handles(svg)
  return function draw(s){
    const f=s.turn/TAU,eye=eyeAt(f),long=s.stitch/10*4*2.200,shift=fed(f)*long,down=-Math.cos(f*TAU)
    set('hand',{transform:`rotate(${n(degrees(s.turn))})`})
    const x=36*Math.sin(s.turn),y=shaft[1]-31*Math.cos(s.turn)
    set('pin',{cx:n(x*.86),cy:n(y)});move('slot',0,y);move('needle',0,eye)
    set('feed',{transform:`rotate(${n(-degrees((s.stitches+((f+.5)%1<.5?0:0))*long/75+((f<.5?fed(f)-.5:fed(f)+.5))*long/75))})`})
    // Finished stitches: the upper thread lies on top, the lower one below, and they hook into each other inside the cloth.
    const at=i=>-((f<.5?fed(f)-1:fed(f)))*long-i*long-0
    let over='',under=''
    for(let i=0;i<Math.ceil(300/long)+1;i++){
      const a=at(i),b=a-long,start=i===0
      over+=`M${n(b)} ${thick/2}V-1.500${start&&f>.25&&f<.98?`H${n(a)}`:`H${n(a)}V${thick/2}`}`;under+=`M${n(b)} ${thick/2}V${thick+1.500}H${n(a)}V${thick/2}`
    }
    set('topStitch',{d:over});set('lowStitch',{d:under})
    const pass=shuttleAt(f),sx=84-pass*122
    move('shuttle',sx,48)
    // From the spool over the guide and the thread lever to the eye. The lever pulls the stitch tight.
    const lever=-150+34*down-(f>.76&&f<.97?26*Math.sin(within(f,.76,.97)*Math.PI):0)
    set('upper',{d:`M170 -276L60 -268L-52 ${n(lever-60)}L-14 -168L-9 ${n(Math.min(eye,-20)-40)}L-3 ${n(eye)}`+(eye<0?`L${n(at(0))} -1`:'')})
    // Below the cloth the thread first runs along the needle, then bulges to a loop, goes round the shuttle and shrinks.
    let loop=''
    if(eye>=0||f>.5&&f<.94){
      const open=smooth(within(f,.5,.58)),shrink=1-smooth(within(f,.78,.92)),low=f<.52?eye:Math.max(thick,(eyeAt(.5)+26*open)*shrink+thick*(1-shrink)),w=(3+30*open)*shrink
      loop=f<.5?`M-3 0L-3 ${n(eye)}M3 0V${n(eye)}`:`M-2 0C${n(-2-w)} ${n(low*.45)} ${n(-w-4)} ${n(low)} 0 ${n(low)}C${n(w+4)} ${n(low)} ${n(2+w)} ${n(low*.45)} 2 0`
    }
    set('loop',{d:loop||'M0 0'});set('lower',{d:`M${n(at(0))} ${thick+1}L${n(sx-6)} 48`})
    return {needle:[0,eye-30],shuttle:[sx+8,50],feed:0}
  }
}
/** The machine at the treadle. stitch is the length of a stitch in tenths of a millimetre. */
export function create(){
  const s={turn:0,stitch:25,stitches:0,sewn:0,trace:[]}
  function step(by){
    if(s.turn+by>=TAU){s.last=s.trace;s.trace=[];s.stitches++;s.sewn+=s.stitch/100}
    s.turn=(s.turn+by)%TAU
    s.trace.push([s.turn/TAU,(76-eyeAt(s.turn/TAU)-14)/4+0])
  }
  const go=way=>{for(;way>1e-6;){const by=Math.min(way,.05);step(by);way-=by}}
  go(TAU-1e-4)
  return {state:s,run(seconds){go(Math.min(seconds*rate/60*TAU,6*TAU))},turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
const whole=[50,-104,740],close=[10,6,260],parts=[
  ['needle',({needle})=>needle,'Needle','Nadel','Its eye is at the point. It carries the thread through the cloth and comes back the same way.','Ihr Öhr sitzt an der Spitze. Sie bringt den Faden durch den Stoff und kommt denselben Weg zurück.'],
  ['shuttle',({shuttle})=>shuttle,'Shuttle','Schiffchen','Carries the lower thread and slips through the loop of the upper one.','Trägt den Unterfaden und schlüpft durch die Schlinge des Oberfadens.'],
  ['thread',[-40,-206],'Upper thread','Oberfaden','A small lever moves with the needle, gives thread and pulls it tight.','Ein kleiner Hebel bewegt sich mit der Nadel, gibt Faden und zieht ihn fest.'],
  ['lower',[30,30],'Lower thread','Unterfaden','Never goes through the cloth. It only locks the loops.','Geht nie durch den Stoff. Er sperrt nur die Schlingen.'],
  ['stitch',[-60,-6],'Lockstitch','Steppstich','Both threads hook into each other in the middle of the cloth. So the seam does not run open.','Beide Fäden haken sich in der Mitte des Stoffs ein. So geht die Naht nicht auf.'],
  ['cloth',[180,5],'Cloth','Stoff','Two layers become one.','Zwei Lagen werden eine.'],
  ['foot',[58,-40],'Presser foot','Nähfuß','Holds the cloth down while the needle pulls out.','Hält den Stoff unten, wenn die Nadel herauszieht.'],
  ['feed',[-86,150],'Feed wheel','Transportrad','Its small teeth push the cloth on, while the needle is up.','Seine kleinen Zähne schieben den Stoff weiter, solange die Nadel oben ist.'],
  ['crank',[24,shaft[1]+22],'Crank','Kurbel','Turns the round motion into up and down.','Macht aus der Drehung ein Auf und Ab.'],
  ['wheel',[336,-176],'Handwheel','Handrad','A foot on the treadle keeps it turning, so both hands are free.','Der Fuß auf dem Tritt hält es in Schwung, so sind beide Hände frei.'],
  ['arm',[288,-90],'Arm','Arm','Reaches over the cloth.','Reicht über den Stoff.'],
  ['spool',[196,-300],'Spool','Garnrolle','The upper thread.','Der Oberfaden.'],
  ['table',[250,18],'Table','Tisch','Carries the cloth.','Trägt den Stoff.']
]
const tour=[
  [whole,[],.125,'Two threads, one stitch','Zwei Fäden, ein Stich','A hand draws one thread through the cloth and back. A machine cannot let go of its needle. So it uses two threads that lock each other. Isaac Singer built a machine in 1851 that did it reliably.','Eine Hand zieht einen Faden durch den Stoff und zurück. Eine Maschine kann ihre Nadel nicht loslassen. Darum nimmt sie zwei Fäden, die sich gegenseitig festhalten. 1851 baute Isaac Singer eine Maschine, die das zuverlässig konnte.'],
  [close,['needle','thread','cloth'],.03125,'1 · Down through the cloth','1 · Hinab durch den Stoff','The needle takes the red thread down with it, folded double.','Die Nadel nimmt den roten Faden doppelt gelegt mit hinab.',.22],
  [close,['thread','needle'],.015625,'2 · A loop opens','2 · Eine Schlinge öffnet sich','The needle rises a little. The thread sticks to the cloth, cannot follow and bulges out.','Die Nadel steigt ein wenig. Der Faden haftet am Stoff, kann nicht folgen und wölbt sich.',.49],
  [close,['shuttle','thread','lower'],.03125,'3 · The shuttle slips through','3 · Das Schiffchen schlüpft durch','The shuttle takes the blue thread through the red loop.','Das Schiffchen trägt den blauen Faden durch die rote Schlinge.',.53],
  [close,['stitch','thread'],.03125,'4 · Pulled tight','4 · Festgezogen','The lever above pulls the loop up. The threads now cross inside the cloth.','Der Hebel oben zieht die Schlinge hoch. Die Fäden kreuzen sich nun im Stoff.',.76],
  [close,['feed','foot','cloth'],.03125,'5 · One step on','5 · Ein Schritt weiter','The needle is up, and the wheel pushes the cloth on by one stitch. The slider sets how far.','Die Nadel ist oben, und das Rad schiebt den Stoff um einen Stich weiter. Der Regler stellt ein, wie weit.',.88],
  [whole,[],.125,'6 · What it changed','6 · Was sie veränderte','Howe, Hunt and others had found parts of it before, and the courts were busy for years. Clothes from the factory became cheap, and Singer sold his machines by instalments into homes all over the world.','Howe, Hunt und andere hatten Teile davon schon vorher gefunden, und die Gerichte hatten jahrelang zu tun. Kleider aus der Fabrik wurden billig, und Singer verkaufte seine Maschinen auf Raten in Wohnungen der ganzen Welt.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-190 -270 580 362',speed:.125,pulse:speed=>speed,shown:3.500,
  speeds:[[1/64,'1/64 speed','1/64 Tempo'],[1/32,'1/32 speed','1/32 Tempo'],[1/16,'1/16 speed','1/16 Tempo'],[1/8,'1/8 speed','1/8 Tempo'],[1/4,'1/4 speed','1/4 Tempo'],[1/2,'1/2 speed','1/2 Tempo']],
  load:{key:'stitch',least:12,max:50,label:['Length of a stitch, tenths of a millimetre','Stichlänge, zehntel Millimeter']},
  key:[[colours.upper,'Upper thread','Oberfaden'],[colours.lower,'Lower thread','Unterfaden'],[colours.cloth,'Cloth','Stoff']],
  phrase(s){const f=s.turn/TAU;return f<.12||f>.88?['The wheel pushes the cloth on','Das Rad schiebt den Stoff weiter']:f<.5?['The needle takes the thread down','Die Nadel bringt den Faden hinab']:f<.55?['A loop opens','Eine Schlinge öffnet sich']:f<.77?['The shuttle slips through the loop','Das Schiffchen schlüpft durch die Schlinge']:['The stitch is pulled tight','Der Stich wird festgezogen']},
  gauges:[
    [['Stitches','Stiche'],['per minute','pro Minute'],()=>rate,0],[['Length of a stitch','Stichlänge'],'mm',s=>s.stitch/10,1],[['Seam','Naht'],['centimetres a minute','Zentimeter pro Minute'],s=>rate*s.stitch/100,0],
    [['Sewn here','Hier genäht'],'cm',s=>s.sewn,1],[['Stitches here','Stiche hier'],['done','fertig'],s=>s.stitches,0]
  ],
  chart:{highest:40,open:true,unit:'mm',marks:[[0,'0'],[19,'',['the cloth','der Stoff']],[31,'31']],words:[['needle up','Nadel oben'],['one stitch','ein Stich']],about:['Height of the needle during one stitch.','Höhe der Nadel während eines Stichs.']},
  intro:['Isaac Merritt Singer, Boston and New York, 1851. Patent no. 8,294 of 12 August.','Isaac Merritt Singer, Boston und New York, 1851. Patent Nr. 8294 vom 12. August.'],
  note:['Drawn for MapHistory. The straight needle with its eye at the point, the shuttle on a straight way, the thread tension and the foot treadle follow the description of the model of 1851. Needle, cloth and shuttle are drawn much too large so that the stitch can be seen, and the shuttle is shown moving along the seam. All sizes, the timing and 300 stitches a minute are assumed.','Gezeichnet für MapHistory. Die gerade Nadel mit dem Öhr an der Spitze, das gerade geführte Schiffchen, die Fadenspannung und der Fußtritt folgen der Beschreibung des Modells von 1851. Nadel, Stoff und Schiffchen sind viel zu groß gezeichnet, damit der Stich zu sehen ist, und das Schiffchen läuft hier längs der Naht. Alle Maße, der zeitliche Ablauf und 300 Stiche pro Minute sind angenommen.'],
  links:[['Google Arts & Culture: Singer’s patent model','https://artsandculture.google.com/asset/sewing-machine-patent-model/VQGvJPpNSI_7PA']],
  more:['About the invention','Zur Erfindung']
}
