import {TAU,clamp,cut,defs,degrees,handles,iron,mix,part} from './kit.js'

// Tesla's motor in section across the shaft, for two alternating currents that follow each other by a quarter. One unit is half a millimetre, and the shaft is at 0,0. One round of the model is one round of the magnetic field.
const cycles=60,bars=12,best=.12,full=.04
/** Pull of the motor at a slip, where 1 is the pull it was built for. Slip is how far the rotor lags, as a share of the speed of the field. */
export const pull=slip=>2*peak/(slip/best+best/slip)
const peak=(full/best+best/full)/2
/** Slip at which the motor carries a load, or null if the load is too much. */
export const slipFor=load=>load>peak?null:load<=0?.001:best*(peak/load-Math.sqrt((peak/load)**2-1))
const colours={one:'#d9694a',two:'#3f7fb5',field:'#7b5bb0',copper:'#c9773b'},outer=150,inner=112,rotor=70
const slots=[[0,'one'],[90,'two'],[180,'one'],[270,'two']]

function drawing(name){
  // A pole reaches in from the ring with its coil round it.
  const pole=([a,id],i)=>`<g transform="rotate(${a})"><path d="M-22 -${inner+4}V-92L-44 -84A95 95 0 0 1 -47 -57L-44 -57A74 74 0 0 1 44 -57L47 -57A95 95 0 0 1 44 -84L22 -92V-${inner+4}Z" fill="#a4b0b7" stroke="#39454c"/>${[-1,1].map(o=>[0,1,2].map(k=>[0,1].map(m=>`<circle cx="${o*(28+m*9)}" cy="${-109+k*9}" r="4.200" data-coil="${id}" fill="${colours[id]}" stroke="#4b2d18" stroke-width=".7"/>`).join('')).join('')).join('')}</g>`
  const wave=id=>`<path data-at="${id}Wave" fill="none" stroke="${colours[id]}" stroke-width="3"/><circle data-at="${id}Now" r="6" fill="${colours[id]}" stroke="#fff" stroke-width="1.500"/>`
  return `<svg class="engineDrawing" viewBox="-200 -186 640 377" role="img" aria-label="${name}">
${defs}<rect x="-1500" y="-1200" width="3400" height="2600" fill="#f1f0ea"/>
${part('stand',`<path d="M-96 118L-128 176H128L96 118Z" ${iron}/>`)}
${part('ring',`<circle r="${outer}" ${cut}/><circle r="${inner}" fill="#f1f0ea" stroke="#39454c"/>`)}
${part('poles',slots.filter(([,id])=>id==='one').map(pole).join(''))}
${part('polesTwo',slots.filter(([,id])=>id==='two').map(pole).join(''))}
${part('rotor',`<g data-at="rotor"><circle r="${rotor-1}" fill="#c3ccd1" stroke="#39454c"/>${[...Array(6)].map((_,i)=>`<circle cx="${(36*Math.cos(i*TAU/6)).toFixed(1)}" cy="${(36*Math.sin(i*TAU/6)).toFixed(1)}" r="6" fill="#f1f0ea" stroke="#8d999f"/>`).join('')}<path d="M-5 -14H5V-9H-5Z" fill="#39454c"/><circle r="12" class="pin"/></g>`)}
${part('bars',Array.from({length:bars},(_,i)=>`<g data-bar="${i}"><circle r="6.500" fill="${colours.copper}" stroke="#4b2d18"/><circle r="2.200" fill="#fff"/><path d="M-3 -3L3 3M3 -3L-3 3" stroke="#fff" stroke-width="1.600"/></g>`).join(''))}
${part('field',`<g data-at="field">${[-44,-16,16,44].map(x=>{const y=Math.sqrt(rotor**2-x*x)+14;return `<path d="M${x} ${y.toFixed(1)}L${(x*.86).toFixed(1)} 0L${x} -${y.toFixed(1)}" fill="none" stroke="${colours.field}" stroke-width="2.600"/>`}).join('')}<path d="M0 -104L-13 -80H-4V-72H4V-80H13Z" fill="${colours.field}"/><path d="M-131 0A131 131 0 0 1 -92 -93M131 0A131 131 0 0 0 92 -93M-131 0A131 131 0 0 0 -92 93M131 0A131 131 0 0 1 92 93" fill="none" stroke="${colours.field}" stroke-width="2.600"/></g>`)}
${part('mark',`<g data-at="mark"><path d="M0 -12V-${rotor-3}" stroke="#176b5b" stroke-width="6"/><path d="M-9 -${rotor-14}L0 -${rotor-1}L9 -${rotor-14}Z" fill="#176b5b"/></g>`)}
${part('currents',`<rect x="196" y="-150" width="222" height="150" rx="8" fill="#fff" stroke="#c9c2b4"/><path d="M206 -75H408" stroke="#8f887a" stroke-width="1.200"/>${wave('one')}${wave('two')}<path data-at="nowLine" stroke="#39454c" stroke-width="1.200" stroke-dasharray="4 4"/>`)}
${part('wires',`<path d="M-24 -${outer}V-166H176V-110H196M24 ${outer}V166H160V-90H196" fill="none" stroke="${colours.one}" stroke-width="3"/><path d="M${outer} -24H180V-50H196M-${outer} 24H-172V182H176V-30H196" fill="none" stroke="${colours.two}" stroke-width="3"/>`)}
${part('brake',`<circle cx="306" cy="96" r="58" fill="none" stroke="#39454c" stroke-width="9"/><g transform="translate(306 96)"><g data-at="pulley"><path d="M0 -54V54M-54 0H54" stroke="#55626a" stroke-width="8"/><circle r="10" class="pin"/></g></g><path data-at="belt" fill="none" stroke="#6d4c2b"/><path data-at="weight" ${iron}/>`)}
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n}=handles(svg),coils=[...svg.querySelectorAll('[data-coil]')],bar=[...svg.querySelectorAll('[data-bar]')].map(el=>[el,el.children[1],el.children[2]])
  const shape=phase=>'M'+Array.from({length:41},(_,i)=>`${n(206+i*5.050)} ${n(-75-56*Math.cos((i/40)*TAU*1.500-phase))}`).join('L')
  set('oneWave',{d:shape(0)});set('twoWave',{d:shape(Math.PI/2)})
  return function draw(s){
    const one=Math.cos(s.turn),two=Math.sin(s.turn),turn=v=>`rotate(${n(degrees(v)%360)})`,x=206+s.turn/TAU*134.700
    set('field',{transform:turn(s.turn)});set('rotor',{transform:turn(s.angle)});set('mark',{transform:turn(s.angle)});set('pulley',{transform:turn(s.angle)})
    set('oneNow',{cx:n(x),cy:n(-75-56*one)});set('twoNow',{cx:n(x),cy:n(-75-56*two)});set('nowLine',{d:`M${n(x)} -146V-4`})
    // A coil is as bright as its current is strong.
    for(const el of coils)el.setAttribute('fill',mix('#d8cfc2',colours[el.dataset.coil],Math.abs(el.dataset.coil==='one'?one:two)))
    // The field sweeps past the bars and drives a current in each: towards us on one side, away from us on the other.
    bar.forEach(([el,dot,cross],i)=>{
      const a=s.angle+i*TAU/bars,flow=Math.cos(a-s.turn)*clamp(Math.sqrt(s.slip/best)*.95+.05)
      el.setAttribute('transform',`translate(${n(60*Math.sin(a))} ${n(-60*Math.cos(a))})`)
      dot.setAttribute('opacity',n(clamp(flow*1.500)));cross.setAttribute('opacity',n(clamp(-flow*1.500)))
    })
    const grip=s.load/100
    set('belt',{d:`M242 96A64 64 0 0 1 370 96V${n(150)}M242 96V128`,'stroke-width':n(3+3*grip)});set('weight',{d:`M${n(362-7*grip)} 148h${n(16+14*grip)}v${n(8+20*grip)}h${n(-16-14*grip)}Z`})
    return {mark:[(rotor-12)*Math.sin(s.angle),-(rotor-12)*Math.cos(s.angle)],bar:[60*Math.sin(s.angle+TAU/bars*4),-60*Math.cos(s.angle+TAU/bars*4)]}
  }
}
/** The motor with a brake. load is the pull of the brake in per cent of what the motor was built for. */
export function create(){
  const s={turn:0,angle:0,load:60,slip:slipFor(.6),torque:.6,trace:[]}
  function step(by){
    // The speed settles within a few rounds here. A real rotor needs longer.
    const load=s.load/100,balance=pull(Math.max(s.slip,.001))-load
    s.slip=clamp(s.slip-balance*by*.02*(s.slip>best?1.500:1),.001,1);s.torque=s.slip>=1&&balance<0?pull(1):load
    if(s.turn+by>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=(s.turn+by)%TAU;s.angle=(s.angle+by*(1-s.slip))%TAU
    s.trace.push([s.turn/TAU,1+Math.cos(s.turn)])
  }
  const go=way=>{for(;way>1e-6;){const by=Math.min(way,.04);step(by);way-=by}}
  go(TAU-1e-4)
  return {state:s,run(seconds){go(Math.min(seconds*cycles*TAU,2*TAU))},turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
const rounds=s=>cycles*60*(1-s.slip),whole=[120,2,660],heart=[0,0,320],parts=[
  ['ring',[-106,-86],'Iron ring','Eisenring','Of thin sheets, so that the magnetism can change quickly.','Aus dünnen Blechen, damit der Magnetismus schnell wechseln kann.'],
  ['poles',[44,-108],'First pair of coils','Erstes Spulenpaar','Fed by the first current.','Vom ersten Strom gespeist.'],
  ['polesTwo',[108,44],'Second pair of coils','Zweites Spulenpaar','Its current comes a quarter of a beat later.','Sein Strom kommt eine Viertelschwingung später.'],
  ['field',[0,-34],'Magnetic field','Magnetfeld','The sum of both pairs. It turns, though nothing in the ring moves.','Die Summe beider Paare. Es dreht sich, obwohl sich im Ring nichts bewegt.'],
  ['rotor',[-26,20],'Rotor','Läufer','Iron on a shaft. No wire leads to it.','Eisen auf einer Welle. Kein Draht führt zu ihm.'],
  ['bars',({bar})=>bar,'Copper bars','Kupferstäbe','Joined at both ends. The passing field makes a current in them, and this pulls the rotor along.','An beiden Enden verbunden. Das vorbeiziehende Feld erzeugt in ihnen einen Strom, und der zieht den Läufer mit.'],
  ['mark',({mark})=>mark,'Mark on the rotor','Marke am Läufer','Watch how the green line falls behind the violet arrow.','Sehen Sie, wie die grüne Linie hinter dem violetten Pfeil zurückbleibt.'],
  ['currents',[402,-136],'The two currents','Die zwei Ströme','Both swing sixty times a second, one a quarter behind the other.','Beide schwingen sechzigmal pro Sekunde, einer ein Viertel hinter dem anderen.'],
  ['wires',[176,-166],'Wires','Leitungen','Two circuits come from the generator.','Zwei Stromkreise kommen vom Generator.'],
  ['brake',[306,40],'Brake','Bremse','Stands for the machine that the motor drives.','Steht für die Maschine, die der Motor antreibt.'],
  ['stand',[-104,160],'Foot','Fuß','Holds the ring still.','Hält den Ring fest.']
]
const tour=[
  [whole,[],1/256,'A motor without a spark','Ein Motor ohne Funken','Every electric motor had brushes that rubbed, sparked and wore out. In 1888 Nikola Tesla patented one in which nothing touches the turning part but its bearings. You see it 256 times slower.','Jeder Elektromotor hatte Bürsten, die schleiften, funkten und verschlissen. 1888 ließ Nikola Tesla einen patentieren, bei dem nur die Lager das drehende Teil berühren. Sie sehen ihn 256-mal langsamer.'],
  [whole,['currents','poles','polesTwo','wires'],1/512,'1 · Two currents','1 · Zwei Ströme','The red pair of coils is strongest when the blue is empty, then the blue takes over, then the red the other way round.','Das rote Spulenpaar ist am stärksten, wenn das blaue leer ist, dann übernimmt das blaue, dann das rote andersherum.',0],
  [heart,['field','poles','polesTwo'],1/512,'2 · The field turns','2 · Das Feld dreht sich','Together they make one magnetic field that goes round and round. This was Tesla’s great idea.','Zusammen erzeugen sie ein einziges Magnetfeld, das im Kreis läuft. Das war Teslas große Idee.'],
  [heart,['bars','field','rotor'],1/512,'3 · Pulled along','3 · Mitgezogen','The field sweeps over the copper bars and makes currents in them, without any wire. Dots flow towards you, crosses away. The field pulls at these currents, and the rotor follows.','Das Feld streicht über die Kupferstäbe und erzeugt in ihnen Ströme, ganz ohne Draht. Punkte fließen auf Sie zu, Kreuze von Ihnen weg. Das Feld zieht an diesen Strömen, und der Läufer folgt.'],
  [whole,['mark','brake','field'],1/128,'4 · Always a little behind','4 · Immer etwas zurück','If the rotor were as fast as the field, no current would arise. So it lags a little, and more under load. Above about 165 per cent it stalls. Try the slider.','Wäre der Läufer so schnell wie das Feld, entstünde kein Strom. Darum bleibt er etwas zurück, unter Last mehr. Über rund 165 Prozent bleibt er stehen. Probieren Sie den Regler.'],
  [whole,[],1/256,'5 · What came of it','5 · Was daraus wurde','George Westinghouse bought the patents. Motors of this kind drive pumps, fans, lifts, trains and many electric cars today.','George Westinghouse kaufte die Patente. Motoren dieser Art treiben heute Pumpen, Lüfter, Aufzüge, Züge und viele Elektroautos an.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-196 -180 632 372',speed:1/256,pulse:speed=>Math.min(1.500,speed*256),
  speeds:[[1/1024,'1/1024 speed','1/1024 Tempo'],[1/512,'1/512 speed','1/512 Tempo'],[1/256,'1/256 speed','1/256 Tempo'],[1/128,'1/128 speed','1/128 Tempo'],[1/64,'1/64 speed','1/64 Tempo']],
  hand:['Turn the field by hand','Feld von Hand drehen'],
  load:{key:'load',max:200,unit:' %',label:['Load on the shaft','Last an der Welle']},
  key:[[colours.one,'First current','Erster Strom'],[colours.two,'Second current','Zweiter Strom'],[colours.field,'Magnetic field','Magnetfeld'],[colours.copper,'Copper','Kupfer']],
  phrase:s=>s.slip>=.99?['Too much load: the rotor stands still','Zu viel Last: Der Läufer steht']:s.slip>best?pull(s.slip)>s.load/100?['The rotor picks up speed','Der Läufer wird schneller']:['Too much load: the rotor slows down','Zu viel Last: Der Läufer wird langsamer']:['The field turns and pulls the rotor along','Das Feld dreht sich und zieht den Läufer mit'],
  gauges:[
    [['Field','Feld'],['turns a minute','Umdrehungen/min'],()=>cycles*60,0],[['Rotor','Läufer'],['turns a minute','Umdrehungen/min'],rounds,0],[['Slip','Schlupf'],'%',s=>s.slip*100,1],
    [['Pull','Zugkraft'],['% of normal','% der normalen'],s=>s.torque*100,0],[['Power','Leistung'],'W',s=>s.slip>=.99?0:s.torque*370*(1-s.slip)/(1-full),0]
  ],
  chart:{highest:2.200,open:true,unit:'',marks:[[0,'−'],[1,'0'],[2,'+']],words:[['start','Beginn'],['one round','eine Runde']],about:['Strength of the first current during one round of the field. It flows to and fro.','Stärke des ersten Stroms während einer Runde des Feldes. Er fließt hin und her.']},
  intro:['Nikola Tesla, New York, patents of 1 May 1888. Westinghouse built the motors.','Nikola Tesla, New York, Patente vom 1. Mai 1888. Westinghouse baute die Motoren.'],
  note:['Drawn for MapHistory. The ring of thin sheets, four coils joined in pairs, two currents a quarter apart and the closed copper conductors on the rotor follow Tesla’s patents 381,968 and 382,279. The shape of the poles, twelve bars, 60 cycles a second and half a horsepower are assumed. Slip and pull are calculated with the usual formula for such motors, and the speed settles faster than it would. The arrows show only the direction of the field.','Gezeichnet für MapHistory. Der Ring aus dünnen Blechen, vier paarweise verbundene Spulen, zwei um ein Viertel versetzte Ströme und die geschlossenen Kupferleiter auf dem Läufer folgen Teslas Patenten 381.968 und 382.279. Form der Pole, zwölf Stäbe, 60 Schwingungen pro Sekunde und eine halbe Pferdestärke sind angenommen. Schlupf und Zugkraft sind mit der üblichen Formel für solche Motoren berechnet, und das Tempo stellt sich schneller ein als in Wirklichkeit. Die Pfeile zeigen nur die Richtung des Feldes.'],
  links:[['US patent 381,968','https://patents.google.com/patent/US381968A/en'],['US patent 382,279','https://patents.google.com/patent/US382279A/en']],
  more:['About the invention','Zur Erfindung']
}
