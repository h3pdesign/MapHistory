import {TAU,brass,clamp,cut,defs,flow,handles,iron,mix,part,pipe} from './kit.js'

// Parsons's first steam turbine in section along the shaft, with a row of its blades unrolled below and drawn larger. One unit is a millimetre, and the middle of the shaft is at 0,0.
const drum=34,first=20,pitch=27,stages=7,blade=10
/** Half the width of the way of the steam at each stage: blades grow longer as the steam expands. */
const height=i=>[12,12,15,15,19,19,24][i]
const centre=(side,i,moving)=>side*(first+i*pitch+(moving?18:5))
const boiler=6.500,air=1,speedOf=share=>18360-720*share
/** Pressure at a place along the turbine, from 0 at the inlet to 1 at the exhaust. Each row takes the same share of what is left. */
export const pressureAt=(place,inlet)=>{const row=clamp(place)*stages*2,done=Math.floor(row);return inlet*(air/inlet)**(Math.min(stages*2,done+clamp((row-done)*1.800))/(stages*2))}
const colours={steam:'#ee8650',spent:'#cfdde6',fixed:'#7f95a3',moving:'#d3a94e',oil:'#c9b04a',copper:'#c9773b'}
const tint=p=>mix(colours.spent,colours.steam,clamp((p-1)/4))
// The unrolled blades: columns of fixed and moving blades, and the way of the steam between them.
const unrolled=[-390,166,470,420],columns=[0,1,2].flatMap(i=>[[-290+i*250,false],[-165+i*250,true]]),gap=48,wide=74
const profile=moving=>{const k=moving?-1:1;return `M0 ${-k*18}C${wide*.35} ${-k*20} ${wide*.7} ${-k*4} ${wide} ${k*24}C${wide*.62} ${k*6} ${wide*.3} ${-k*7} 0 ${-k*18}Z`}
const bends=()=>{
  // Fixed blades turn the steam down, moving blades turn it back while they give way downwards.
  let d='',y=0
  columns.forEach(([x,moving],i)=>{
    if(!i)d=`M${x-60} 0H${x}`
    d+=moving?`C${x+wide*.5} ${y+26} ${x+wide*.6} ${y+30} ${x+wide} ${y+30}`:`C${x+wide*.5} ${y} ${x+wide*.7} ${y+12} ${x+wide} ${y+34}`
    y+=moving?30:34
    const next=columns[i+1]
    if(next)d+=moving?`H${next[0]}`:`L${next[0]} ${y+=40}`
    else d+='h60'
  })
  return d
}
const slant=bends()

function drawing(name){
  const sides=[-1,1],row=(side,i,moving)=>{
    const x=centre(side,i,moving)-blade/2,h=height(i)
    return [-1,1].map(o=>`<rect x="${x}" y="${o<0?-drum-h+1:drum}" width="${blade}" height="${h-1}"/>`).join('')
  }
  const all=moving=>sides.flatMap(side=>Array.from({length:stages},(_,i)=>row(side,i,moving))).join('')
  // The bore of the casing follows the length of the blades.
  const steps=[[0,12],[72,12],[72,15],[126,15],[126,19],[180,19],[180,24],[214,24],[214,40],[262,40],[262,16]],half=side=>o=>steps.map(([x,h],i)=>`${i?'L':''}${side*x} ${o*(i>9?h:drum+h)}`).join('')
  const bore=o=>`M${half(1)(o)}L262 0H0Z`+`M${half(-1)(o)}L-262 0H0Z`
  const zones=(o,side)=>Array.from({length:stages},(_,i)=>`<rect data-zone="${i}" x="${side>0?i?first+i*pitch-4:0:-(first+(i+1)*pitch-4)}" y="${o<0?-drum-height(i):drum}" width="${i?pitch+.3:first+pitch-4}" height="${height(i)}"/>`).join('')
  const stream=(side,o)=>`M0 ${o*(drum+6)}H${side*60}L${side*214} ${o*(drum+11)}`,leave=(side,o)=>`M${side*214} ${o*(drum+11)}H${side*238}V112`
  return `<svg class="engineDrawing" viewBox="-550 -249 1160 683" role="img" aria-label="${name}">
${defs}<defs><clipPath id="seRow"><rect x="${unrolled[0]}" y="${unrolled[1]}" width="${unrolled[2]-unrolled[0]}" height="${unrolled[3]-unrolled[1]}" rx="8"/></clipPath></defs>
<rect x="-2000" y="-1300" width="4000" height="3000" fill="#eef1f0"/>
${part('bed',`<path d="M-440 78H560V98H-440ZM-420 98H-396V128H-420ZM520 98H544V128H520Z" ${iron}/>`)}
${part('exhaust',pipe('M238 60V130H-300V112H-470M-238 60V130',26,colours.spent)+flow('out','M238 60V130H-300V112H-470','spent',14))}
${part('casing',`<path d="M-278 -84H278V84H-278Z" ${cut}/><path d="M-26 -84V-106H26V-84Z" ${cut}/>`)}
<path d="${bore(-1)}${bore(1)}" fill="${colours.spent}"/>
${part('steam',`<g data-at="zones">${sides.flatMap(side=>[zones(-1,side),zones(1,side)]).join('')}</g>${pipe('M-470 -160H0V-46',18,colours.steam)}<path data-at="inlet" d="M-9 -108H9V-46H-9Z"/>${flow('in','M-470 -160H0V-42','live',14)}${sides.flatMap(side=>[-1,1].map(o=>flow('through',stream(side,o),'live thin',12)+flow('out',leave(side,o),'spent thin',12))).join('')}`)}
${part('shaft',`<path d="M-400 -8H420V8H-400Z" class="steel" fill="url(#seSteel)"/><path d="M-262 -15H262V15H-262Z" class="steel" fill="url(#seSteel)"/>`)}
${part('drum',`<path d="M-212 ${-drum}H212V${drum}H-212Z" ${brass}/><path data-at="ticks" stroke="#6d5320" stroke-width="1.200" fill="none"/>`)}
${part('fixed',`<g fill="${colours.fixed}" stroke="#39454c" stroke-width=".8">${all(false)}</g>`)}
${part('moving',`<g fill="${colours.moving}" stroke="#6d5320" stroke-width=".8">${all(true)}</g>`)}
${part('bearings',[-318,318].map(x=>`<path d="M${x-26} -34H${x+26}V78H${x-26}Z" ${iron}/><path d="M${x-20} -24H${x+20}V24H${x-20}Z" fill="${colours.oil}"/>${Array.from({length:7},(_,i)=>`<path d="M${x-18+i*5.500} ${i%2?-22:-19}V-9M${x-18+i*5.500} 9V${i%2?22:19}" stroke="${i%2?'#39454c':'#8f9ca4'}" stroke-width="3.800"/>`).join('')}<path d="M${x-20} -9H${x+20}M${x-20} 9H${x+20}" stroke="#6d5320" stroke-width="2.500"/>`).join(''))}
${part('governor',`<path d="M-452 -44H-398V44H-452Z" ${cut}/><path d="M-447 -39H-398V39H-447Z" fill="${colours.spent}"/><path data-at="fan" fill="${colours.moving}" stroke="#6d5320"/>${pipe('M-440 -40V-92H-392',7,colours.spent)}<path d="M-394 -112H-352V-76H-394Z" ${iron}/><path d="M-389 -107H-357V-81H-389Z" fill="${colours.spent}"/><path data-at="diaphragm" fill="none" stroke="#7a4b2a" stroke-width="4"/>`)}
${part('throttle',`<circle cx="-373" cy="-160" r="17" ${iron}/><g data-at="valve" transform="translate(-373 -160)"><path d="M-14 0H14" stroke="#e4c273" stroke-width="5" stroke-linecap="round"/></g><path data-at="link" stroke="#39454c" stroke-width="4"/>`)}
${part('generator',`<path d="M356 -132H520V-46H484V-98H392V-46H356Z" ${iron}/><path d="M356 -46H520V-32H356ZM356 32H520V78H356Z" ${iron}/><g fill="${colours.copper}" stroke="#7a4218">${[0,1,2,3].map(i=>`<path d="M350 ${-94+i*12}H398V${-85+i*12}H350ZM478 ${-94+i*12}H526V${-85+i*12}H478Z"/>`).join('')}</g><path d="M362 -28H514V28H362Z" fill="#8f9ca4" stroke="#39454c"/><path data-at="wires" stroke="${colours.copper}" stroke-width="2.500" fill="none"/><path d="M528 -14H552V14H528Z" ${brass}/><path d="M514 -8H564V8H514Z" class="steel" fill="url(#seSteel)" opacity=".5"/><path d="M535 -14V-28M545 14V28" stroke="#39454c" stroke-width="7"/>`)}
${part('unrolled',`<path d="M52 32H128V58H52ZM52 58L${unrolled[0]+8} ${unrolled[1]}M128 58L${unrolled[2]-8} ${unrolled[1]}" fill="none" stroke="#176b5b" stroke-width="1.500" stroke-dasharray="5 5" opacity=".6"/><rect x="${unrolled[0]}" y="${unrolled[1]}" width="${unrolled[2]-unrolled[0]}" height="${unrolled[3]-unrolled[1]}" rx="8" fill="#fbf3ea" stroke="#176b5b" stroke-width="2"/>
<g clip-path="url(#seRow)">${[-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i=>`<path class="flow live" data-flow="bend" data-gap="16" stroke-dasharray="0 16" d="${slant}" transform="translate(0 ${186+i*gap})"/>`).join('')}
${columns.map(([x,moving],c)=>`<g${moving?` data-at="row${c>>1}"`:''} fill="${moving?colours.moving:colours.fixed}" stroke="${moving?'#6d5320':'#39454c'}">${Array.from({length:9},(_,i)=>`<path d="${profile(moving)}" transform="translate(${x} ${130+i*gap})"/>`).join('')}</g>`).join('')}</g>`)}
<g data-at="signs"></g>
</svg>`
}
const lines=[-1,1].flatMap(side=>Array.from({length:stages},(_,i)=>centre(side,i,true)))
function animate(svg){
  const {set,n,stream}=handles(svg),zones=[...svg.querySelectorAll('[data-zone]')]
  return function draw(s){
    zones.forEach(el=>el.setAttribute('fill',tint(pressureAt((+el.dataset.zone+.5)/stages,s.inlet))))
    set('inlet',{fill:tint(s.inlet)})
    // Marks on the drum pass by on the side that faces us.
    let ticks='',wires=''
    for(let i=0;i<10;i++){
      const a=s.turn+i*TAU/10
      if(Math.cos(a)<=0)continue
      const y=n(drum*Math.sin(a));for(const x of lines)ticks+=`M${x-6} ${y}h12`
      wires+=`M364 ${n(27*Math.sin(a))}H512`
    }
    set('ticks',{d:ticks});set('wires',{d:wires})
    const fan=36*Math.cos(s.turn);set('fan',{d:`M-430 ${n(-fan)}L-412 ${n(-fan*.9)}V${n(fan*.9)}L-430 ${n(fan)}Z`})
    // More speed, more suction: the leather bends down and shuts the valve a little.
    const sag=12-14*s.open;set('diaphragm',{d:`M-389 -94Q-373 ${n(-94+2*sag)} -357 -94`});set('link',{d:`M-373 ${n(-94+sag)}V-146`})
    set('valve',{transform:`translate(-373 -160) rotate(${n(82*(1-s.open))})`})
    const shift=s.turn/TAU*30*gap%gap
    for(const i of [0,1,2])set('row'+i,{transform:`translate(0 ${n(shift)})`})
    stream(s.flow)
    return {}
  }
}
/** The turbine with its generator. load is the power taken by the lamps in tenths of a kilowatt. */
export function create(){
  const s={turn:0,load:50,speed:18000,open:.7,inlet:4.500,power:5,trace:[],flow:{in:0,through:0,out:0,bend:0}}
  // The steam of the first turbines could not wait: its flow and speed settle within a few turns here.
  function step(by){
    const share=s.load/75,k=1-Math.exp(-by/2)
    s.open+=(.12+.88*share-s.open)*k;s.speed+=(speedOf(share)-s.speed)*k
    s.inlet=1.400+(boiler-1.700)*s.open;s.power=(s.open-.12)/.88*7.500
    if(s.turn+by>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=(s.turn+by)%TAU
    s.trace.push([s.turn/TAU,pressureAt(s.turn/TAU,s.inlet)-air])
    s.flow.in+=by*30*(.3+s.open);s.flow.through+=by*34*(.3+s.open);s.flow.out+=by*30*(.3+s.open);s.flow.bend+=by*150
  }
  const go=way=>{for(;way>1e-6;){const by=Math.min(way,.05);step(by);way-=by}}
  go(6*TAU-1e-5);s.last=s.trace;s.trace=[];s.turn=0
  return {state:s,run(seconds){go(Math.min(seconds*s.speed/60*TAU,TAU))},turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
const whole=[30,92,1160],blades=[40,280,900],middle=[0,-20,640],parts=[
  ['steam',[-200,-160],'Steam pipe','Dampfrohr','Steam enters in the middle and flows both ways. The two pushes along the shaft cancel each other.','Der Dampf tritt in der Mitte ein und strömt nach beiden Seiten. So heben sich die Kräfte längs der Welle auf.'],
  ['casing',[-150,-74],'Casing','Gehäuse','Two halves bolted together. It opens like a box.','Zwei verschraubte Hälften. Es lässt sich wie eine Kiste öffnen.'],
  ['fixed',[centre(1,5,false),-46],'Fixed blades','Leitschaufeln','Rings of blades in the casing. They steer the steam and make it faster.','Schaufelringe im Gehäuse. Sie lenken den Dampf und machen ihn schneller.'],
  ['moving',[centre(1,6,true),-50],'Moving blades','Laufschaufeln','Rings of blades on the shaft. The steam pushes them round.','Schaufelringe auf der Welle. Der Dampf schiebt sie herum.'],
  ['drum',[-60,0],'Rotor','Läufer','Gun-metal rings on a steel shaft. The blades were cut into their edges at an angle of about 45 degrees.','Ringe aus Rotguss auf einer Stahlwelle. Die Schaufeln wurden mit rund 45 Grad schräg in ihren Rand geschnitten.'],
  ['shaft',[284,0],'Shaft','Welle','Turns 300 times a second.','Dreht sich 300-mal in der Sekunde.'],
  ['bearings',[318,-24],'Springy bearings','Federnde Lager','Loose washers around the bearing, pressed together by a spring. They let the shaft find its own centre, so it does not shake.','Lose Scheiben um das Lager, von einer Feder zusammengepresst. So findet die Welle ihre eigene Mitte und schlägt nicht.'],
  ['exhaust',[150,126],'Exhaust','Abdampf','The spent steam leaves at both ends.','Der verbrauchte Dampf tritt an beiden Enden aus.'],
  ['governor',[-425,-54],'Fan and leather disc','Lüfter und Lederscheibe','A small fan on the shaft sucks air. The faster it turns, the more the leather bends.','Ein kleiner Lüfter auf der Welle saugt Luft an. Je schneller er dreht, desto stärker wölbt sich das Leder.'],
  ['throttle',[-346,-176],'Throttle valve','Drosselventil','The leather disc closes it a little when the turbine runs too fast.','Die Lederscheibe schließt es etwas, wenn die Turbine zu schnell läuft.'],
  ['generator',[440,-115],'Generator','Generator','Parsons built it with the turbine, because no other could stand such a speed.','Parsons baute ihn zusammen mit der Turbine, denn kein anderer hielt dieses Tempo aus.'],
  ['bed',[0,88],'Bed','Grundplatte','The whole set is only 1.73 metres long.','Der ganze Satz ist nur 1,73 Meter lang.'],
  ['unrolled',[unrolled[2]-26,unrolled[3]-24],'Blades unrolled','Schaufeln, abgerollt','Six rows seen from above, enlarged. Grey rows stand still, yellow rows move.','Sechs Reihen von oben, vergrößert. Graue Reihen stehen still, gelbe bewegen sich.']
]
const tour=[
  [whole,[],1/1024,'Steam that turns straight away','Dampf, der sofort dreht','The steam engines that drove the factories pushed a piston to and fro. In 1884 Charles Parsons let steam blow through blades instead, like wind through a mill. His first turbine ran at 18,000 turns a minute. The page shows it about a thousand times slower.','Die Dampfmaschinen der Fabriken schoben einen Kolben hin und her. 1884 ließ Charles Parsons den Dampf stattdessen durch Schaufeln strömen wie Wind durch eine Mühle. Seine erste Turbine lief mit 18.000 Umdrehungen pro Minute. Die Seite zeigt sie rund tausendmal langsamer.'],
  [middle,['steam','casing','exhaust'],1/1024,'1 · In at the middle','1 · Hinein in der Mitte','Steam enters in the middle and splits. Half flows left, half flows right, and both leave at the ends.','Der Dampf tritt in der Mitte ein und teilt sich. Eine Hälfte strömt nach links, eine nach rechts, und beide treten an den Enden aus.'],
  [blades,['unrolled','fixed'],1/2048,'2 · Fixed blades steer','2 · Leitschaufeln lenken','Between the grey blades the way gets narrower. The steam speeds up and comes out at a slant.','Zwischen den grauen Schaufeln wird der Weg enger. Der Dampf wird schneller und tritt schräg aus.'],
  [blades,['unrolled','moving'],1/2048,'3 · Moving blades take','3 · Laufschaufeln nehmen','The yellow blades turn the steam back again. As it changes direction, it pushes them on, and the shaft turns. Then the next grey row steers it anew.','Die gelben Schaufeln lenken den Dampf wieder zurück. Dabei schiebt er sie weiter, und die Welle dreht sich. Dann lenkt ihn die nächste graue Reihe von Neuem.'],
  [middle,['fixed','moving','drum'],1/1024,'4 · Many small steps','4 · Viele kleine Schritte','This was Parsons’s real idea. Steam let out all at once is far too fast for any wheel. So each row uses up only a little pressure. The diagram shows the staircase. The steam swells on its way, so the blades grow longer.','Das war Parsons’ eigentliche Idee. Dampf, der sich auf einmal entspannt, ist für jedes Rad viel zu schnell. Darum verbraucht jede Reihe nur ein wenig Druck. Das Diagramm zeigt die Treppe. Der Dampf dehnt sich unterwegs aus, darum werden die Schaufeln länger.'],
  [[180,-10,620],['bearings','shaft','generator'],1/1024,'5 · Kept from shaking','5 · Ohne Schlagen','At this speed the smallest imbalance would tear a stiff bearing apart. Parsons let the bearings give a little.','Bei diesem Tempo würde die kleinste Unwucht ein starres Lager zerreißen. Parsons ließ die Lager etwas nachgeben.'],
  [[-250,-60,560],['governor','throttle','steam'],1/1024,'6 · Holding the speed','6 · Das Tempo halten','Switch lamps on or off with the slider. The fan, the leather disc and the valve give just as much steam as needed.','Schalten Sie mit dem Regler Lampen zu oder ab. Lüfter, Lederscheibe und Ventil geben genau so viel Dampf, wie nötig ist.'],
  [whole,[],1/1024,'7 · What came of it','7 · Was daraus wurde','In 1897 his ship Turbinia raced through the review of the British fleet, and no patrol boat could catch it. Today most of the world’s electricity still comes from steam turbines.','1897 raste sein Schiff Turbinia durch die Parade der britischen Flotte, und kein Wachboot holte es ein. Noch heute kommt der meiste Strom der Welt aus Dampfturbinen.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-300 -214 600 375',speed:1/1024,pulse:speed=>Math.min(1.500,speed*1024),
  speeds:[[1/4096,'1/4096 speed','1/4096 Tempo'],[1/2048,'1/2048 speed','1/2048 Tempo'],[1/1024,'1/1024 speed','1/1024 Tempo'],[1/512,'1/512 speed','1/512 Tempo']],
  load:{key:'load',max:75,label:['Lamps, tenths of a kilowatt','Lampen, zehntel Kilowatt']},
  key:[[colours.steam,'Steam under pressure','Dampf unter Druck'],[colours.spent,'Spent steam','Entspannter Dampf'],[colours.fixed,'Fixed blades','Leitschaufeln'],[colours.moving,'Moving blades','Laufschaufeln'],[colours.copper,'Copper wire','Kupferdraht']],
  phrase:s=>s.load/75*.88+.12>s.open+.02?['More lamps: the valve opens','Mehr Lampen: Das Ventil öffnet sich']:s.load/75*.88+.12<s.open-.02?['Fewer lamps: the valve closes a little','Weniger Lampen: Das Ventil schließt sich etwas']:['Steam pushes every row of blades at once','Der Dampf schiebt alle Schaufelreihen zugleich'],
  gauges:[
    [['Speed','Drehzahl'],['turns a minute','Umdrehungen/min'],s=>Math.round(s.speed/10)*10,0],[['Speed of the blades','Tempo der Schaufeln'],['metres a second','Meter/Sekunde'],s=>s.speed/60*TAU*.042,0],[['Power','Leistung'],'kW',s=>s.power,1],
    [['Steam at the inlet','Dampf am Einlass'],['bar above the air','bar Überdruck'],s=>s.inlet-air,1],[['Throttle','Drossel'],['% open','% offen'],s=>s.open*100,0]
  ],
  chart:{highest:6,open:true,marks:[[0,'0'],[2,'2'],[4,'4'],[6,'6']],words:[['inlet','Einlass'],['exhaust','Auslass']],
    about:['Pressure above the air along the way of the steam. Each row of blades takes one small step.','Überdruck längs des Dampfwegs. Jede Schaufelreihe nimmt eine kleine Stufe.']},
  intro:['Charles Parsons, Gateshead, 1884. His first steam turbine, built as one set with the generator it drives.','Charles Parsons, Gateshead, 1884. Seine erste Dampfturbine, als ein Satz mit dem Generator gebaut, den sie antreibt.'],
  note:['Drawn for MapHistory. Speed, length, the inlet in the middle, the blades cut at about 45 degrees, the springy bearings and the fan with its leather disc follow the Science Museum and early descriptions. The real machine had more and finer rows than the seven on each side here. Steam pressure, the growing length of the blades and all sizes inside are estimated. The pressures are calculated, and the governor settles faster than it really did.','Gezeichnet für MapHistory. Drehzahl, Länge, Einlass in der Mitte, mit rund 45 Grad geschnittene Schaufeln, federnde Lager und der Lüfter mit der Lederscheibe folgen dem Science Museum und frühen Beschreibungen. Die echte Maschine hatte mehr und feinere Reihen als die sieben je Seite hier. Dampfdruck, zunehmende Länge der Schaufeln und alle Maße im Inneren sind geschätzt. Die Drücke sind berechnet, und der Regler stellt sich schneller ein als in Wirklichkeit.'],
  links:[['Science Museum: Parsons’s first turbine','https://collection.sciencemuseumgroup.org.uk/objects/co51109'],['Grace’s Guide: early Parsons turbines','https://www.gracesguide.co.uk/Parsons_Turbines:_Early_Examples']],
  more:['About the invention','Zur Erfindung']
}
