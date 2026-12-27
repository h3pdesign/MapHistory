import {TAU,brass,clamp,cut,defs,degrees,flow,handles,iron,mix,part,wood} from './kit.js'

// Siemens's dynamo in section across the shaft, with its commutator drawn larger beside it. One unit is a millimetre, and the shaft is at 0,0.
// The machine fits what its museum gives for 1,000 turns a minute: 20 volts at 8 amperes.
const lamp=2.5,own=1,soft=5,left=.02,inductance=.28,power=.0449
/** Magnetism of the iron at a current, from 0 to 1. A trace of it stays without any current. */
export const magnetism=amps=>left+(1-left)*amps/(amps+soft)
/** Volts made in the coil on average at a speed in turns a minute. */
export const volts=(rpm,amps)=>power*rpm*magnetism(amps)
const colours={north:'#d9694a',south:'#4f86b5',copper:'#c9773b',current:'#e9a91c',field:'#dcbcff'}
const comm=[-300,-10],glow=[300,262],wires={
  a:`M${comm[0]+64} ${comm[1]}H-130V-158H104V-126`,b:'M396 -126V-158H484V150H396V126',c:`M104 126V196H${glow[0]}V222`,d:`M${glow[0]} 302V346H-430V${comm[1]}H${comm[0]-64}`
}
const coil=[13,23,33,43].flatMap(x=>[-24,-12,0,12,24].filter(y=>Math.hypot(x,y)<50).map(y=>[x+4,y])),across=(points,mark)=>points.map(([x,y])=>mark?`M${x-2.500} ${y-2.500}l5 5m0 -5l-5 5`:`M${x-1.300} ${y}a1.300 1.300 0 1 0 2.600 0a1.300 1.300 0 1 0 -2.600 0`).join('')
const winding=(points,at='')=>points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${colours.copper}" stroke="#7a4218" stroke-width=".8"/>`).join('')+at
const row=y=>Array.from({length:22},(_,i)=>[118+i*12.4,y])
const lines=[-2,-1,1,2]

function drawing(name){
  // Current comes towards us on one side of an iron plate and goes away on the other.
  const plate=(id,up)=>{
    const y=up?-1:1,outer=[...row(y*121),...row(y*131)],inner=[...row(y*75),...row(y*65)],marks=(points,mark)=>`<path d="${across(points,mark)}" fill="none" stroke="#fff" stroke-width="1.400"/>`
    return part(id,winding([...outer,...inner])+`<g data-at="${id}Marks">${marks(outer,true)}${marks(inner,false)}</g>`)
  }
  const pole=(y,colour)=>`<path d="M-88 ${-y*114}H440V${-y*82}H88V${-y*22}H${62.6}A66.400 66.400 0 0 ${y>0?0:1} -62.600 ${-y*22}H-88Z" ${iron}/><path d="M-88 ${-y*114}H88V${-y*22}H62.600A66.400 66.400 0 0 ${y>0?0:1} -62.600 ${-y*22}H-88Z" fill="${colour}" data-at="${y>0?'north':'south'}"/>`
  return `<svg class="engineDrawing" viewBox="-460 -200 960 565" role="img" aria-label="${name}">
${defs}<rect x="-1800" y="-1200" width="3600" height="2700" fill="#f1efe8"/>
<g class="house"><path d="M-1800 352H1800V1500H-1800Z" fill="#ddd5c6"/></g>
${part('wire',Object.values(wires).map(d=>`<path d="${d}" fill="none" stroke="#7a4218" stroke-width="6" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${colours.copper}" stroke-width="3.500" stroke-linejoin="round"/>`).join('')+Object.entries(wires).map(([id,d])=>flow(id,d,'current',16)).join(''))}
${part('poles',pole(1,colours.north)+pole(-1,colours.south))}
${part('yoke',`<path d="M414 -114H446V114H414Z" ${iron}/>`)}
${plate('coilTop',true)}${plate('coilBottom',false)}
${part('armature',`<g data-at="armature"><circle r="62" fill="#e9dcc6" stroke="#5f6d75"/><path d="M-52 -34A62 62 0 0 1 52 -34L12 -30V30L52 34A62 62 0 0 1 -52 34L-12 30V-30Z" ${iron}/>${part('coil',winding([...coil,...coil.map(([x,y])=>[-x,y])]))}${['One','Two'].map((id,i)=>`<path data-at="sense${id}" d="${across(coil,i)}${across(coil.map(([x,y])=>[-x,y]),!i)}" fill="none" stroke="#fff" stroke-width="1.400"/>`).join('')}<circle r="9" class="pin"/></g>`)}
${part('field',lines.map((_,i)=>`<path data-at="line${i}" fill="none" stroke="${colours.field}" stroke-width="2.800"/>`).join('')+`<g data-at="arrows" fill="${colours.field}">${lines.map(o=>`<path d="M${230+o*4} ${-98-o*5}l9 -4.500v9ZM${240+o*4} ${98+o*5}l-9 -4.500v9Z"/>`).join('')}</g>`)}
${part('commutator',`<g data-at="ring" transform="translate(${comm})"><path d="M-46 -4A46 46 0 0 1 46 -4H18A18 18 0 0 0 -18 -4Z" ${brass}/><path d="M-46 4A46 46 0 0 0 46 4H18A18 18 0 0 1 -18 4Z" fill="#a9b6bd" stroke="#39454c"/><circle r="17" ${wood}/><circle r="9" class="pin"/><path d="M0 -46V-24M0 46V24" stroke="#7a4218" stroke-width="4"/></g>`)}
${part('brushes',[-1,1].map(o=>`<path d="M${comm[0]+o*47} ${comm[1]-8}H${comm[0]+o*68}V${comm[1]+8}H${comm[0]+o*47}Z" ${cut}/>`).join(''))}
${part('lamp',`<circle data-at="shine" cx="${glow[0]}" cy="${glow[1]}" r="92" fill="#ffe08a"/><circle cx="${glow[0]}" cy="${glow[1]}" r="38" fill="#fff" fill-opacity=".55" stroke="#8d999f" stroke-width="2"/><path data-at="glow" d="M${glow[0]} 222V240q-9 3 0 6t0 6t0 6t0 6t0 6t0 6t0 6V302" fill="none" stroke-width="3.500"/><path d="M${glow[0]-14} 218H${glow[0]+14}V228H${glow[0]-14}ZM${glow[0]-14} 296H${glow[0]+14}V306H${glow[0]-14}Z" ${brass}/>`)}
<g transform="translate(-10 236)">
${part('drive',`<path d="M-392 -46H-344V46H-392Z" ${iron}/><path d="M-384 -46H-352V46H-384Z" fill="#a9825a" stroke="#7a5630"/><path data-at="belt" d="M-368 -46V46" stroke="#6d4c2b" stroke-width="30" stroke-dasharray="2.500 12.830"/>`)}
<path d="M-344 -6H70V6H-344Z" class="steel" fill="url(#seSteel)"/>
<path d="M-322 -16H-296V116H-322ZM40 -16H62V116H40Z" ${iron}/><path d="M-270 -76H-64V-58H-270ZM-270 58H-64V76H-270Z" ${iron} opacity=".55"/>
<path d="M-272 -44H-62V44H-272Z" ${iron}/><path data-at="sideCoil" fill="${colours.copper}" stroke="#7a4218"/><path d="M-40 -20H4V20H-40Z" ${brass}/><path data-at="sideGap" stroke="#5a3d22" stroke-width="3"/><path d="M-24 -20V-34M-12 20V34" stroke="#39454c" stroke-width="7"/>
</g>
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,stream}=handles(svg)
  return function draw(s,time){
    const turn=`rotate(${n(degrees(s.turn))})`,c=Math.cos(s.turn)**2,lean=Math.sin(2*s.turn),share=clamp(s.current/9),carries=Math.sin(s.turn)>0
    set('armature',{transform:turn});set('ring',{transform:`translate(${comm}) ${turn}`})
    // The field takes the way through the iron: along the neck of the armature, or round through its two heads.
    lines.forEach((o,i)=>{
      const side=Math.sign(o),x=o*30,m=o*5*c+side*(40+Math.abs(o)*6)*(1-c),out=98+o*5,far=430-o*5,bend=lean*24*c
      set('line'+i,{d:`M${far} 0V${-out}H${x}V-66Q${n(m-bend)} -40 ${n(m)} 0Q${n(m+bend)} 40 ${x} 66V${out}H${far}Z`,opacity:n(.12+.88*clamp(s.magnet*1.300))})
    })
    set('arrows',{opacity:n(.12+.88*clamp(s.magnet*1.300))})
    set('north',{opacity:n(.15+.75*s.magnet)});set('south',{opacity:n(.15+.75*s.magnet)})
    set('senseOne',{opacity:n(carries?share*1.500:0)});set('senseTwo',{opacity:n(carries?0:share*1.500)})
    set('coilTopMarks',{opacity:n(share*1.500)});set('coilBottomMarks',{opacity:n(share*1.500)})
    set('shine',{opacity:n(.75*share**2)});set('glow',{stroke:mix('#6b5b52','#ffb52e',clamp(share*1.400))})
    const wave=n(32*Math.sin(s.turn)),from=n(32*Math.sin(s.turn+Math.PI/2))
    set('sideCoil',{d:`M-262 ${from-9}H-72V${+from+9}H-262Z`,opacity:Math.cos(s.turn+Math.PI/2)>-.2?1:.25})
    set('sideGap',{d:`M-40 ${n(wave*.6)}H4`})
    set('belt',{'stroke-dashoffset':n(-s.turn*46)})
    stream({a:s.flow.charge,b:s.flow.charge,c:s.flow.charge,d:s.flow.charge},{a:share*2,b:share*2,c:share*2,d:share*2})
  }
}
/** The machine, driven by a belt at a wanted speed. Its own current feeds its magnets. */
export function create(){
  const s={turn:0,speed:1000,rpm:1000,current:8,magnet:magnetism(8),made:0,volts:20,amps:8,trace:[],flow:{charge:0}}
  function step(dt){
    s.speed+=(s.rpm-s.speed)*Math.min(1,dt/.12)
    const next=s.turn+s.speed/60*TAU*dt
    if(next>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=next%TAU
    // The commutator turns both halves of the wave the same way round.
    s.made=volts(s.speed,s.current)*Math.PI/2*Math.abs(Math.sin(s.turn))
    s.current=Math.max(0,s.current+(s.made-s.current*(lamp+own))/inductance*dt)
    s.magnet=magnetism(s.current)
    s.amps+=(s.current-s.amps)*Math.min(1,dt/.03);s.volts=s.amps*lamp
    s.flow.charge+=s.current*dt*900
    if(s.speed>1)s.trace.push([s.turn/TAU,s.made])
  }
  for(let i=0;i<4000;i++)step(.0004)
  return {state:s,
    run(seconds){for(let left=Math.min(seconds,.2);left>1e-9;left-=.0004)step(Math.min(left,.0004))},
    turnTo(turn){
      let way=((turn-s.turn)%TAU+TAU)%TAU
      if(s.speed<60)s.turn=turn
      else while(way>1e-6){const by=Math.min(way,.03);step(by/(s.speed/60*TAU));way-=by}
    }}
}
const machineAt=[150,-10,640],parts=[
  ['armature',[0,0],'Armature','Anker','An iron core shaped like a double T turns between the poles. Siemens had designed it in 1856.','Ein Eisenkern in Form eines doppelten T dreht sich zwischen den Polen. Siemens hatte ihn 1856 entworfen.'],
  ['coil',[34,34],'Armature coil','Ankerwicklung','Copper wire in the two slots. A cross marks current flowing away from you, a dot current coming towards you.','Kupferdraht in den zwei Nuten. Ein Kreuz zeigt Strom, der von Ihnen weg fließt, ein Punkt Strom, der auf Sie zukommt.'],
  ['poles',[-74,-98],'Magnet poles','Magnetpole','Soft iron, not a permanent magnet. It turns into a strong magnet only when current flows in its coils.','Weiches Eisen, kein Dauermagnet. Erst der Strom in den Spulen macht es zum starken Magneten.'],
  ['yoke',[430,60],'Yoke','Joch','Closes the way of the magnetism from one pole to the other.','Schließt den Weg des Magnetismus von einem Pol zum anderen.'],
  ['coilTop',[180,-126],'Upper field coil','Obere Feldspule','The machine’s own current runs round the iron here.','Hier läuft der eigene Strom der Maschine um das Eisen.'],
  ['coilBottom',[180,126],'Lower field coil','Untere Feldspule','Wound the other way, so that the lower pole becomes the opposite one.','Umgekehrt gewickelt, damit der untere Pol der entgegengesetzte wird.'],
  ['field',[330,-98],'Magnetic field','Magnetfeld','Light violet lines show the way of the magnetism. The stronger it is, the clearer they are.','Hellviolette Linien zeigen den Weg des Magnetismus. Je stärker er ist, desto deutlicher sind sie.'],
  ['commutator',[comm[0],comm[1]-34],'Commutator','Kommutator','Drawn larger than it was. Two half rings, one for each end of the coil. They swap brushes with every half turn.','Größer gezeichnet, als er war. Zwei halbe Ringe, einer für jedes Ende der Wicklung. Sie wechseln mit jeder halben Drehung die Bürste.'],
  ['brushes',[comm[0]+58,comm[1]],'Brushes','Bürsten','Springy metal that rubs on the half rings and takes up the current.','Federndes Metall, das auf den Halbringen schleift und den Strom abnimmt.'],
  ['wire',[-430,170],'Circuit','Stromkreis','One single ring: brush, upper coil, lower coil, glow wire, brush. The dots show the current.','Ein einziger Ring: Bürste, obere Spule, untere Spule, Glühdraht, Bürste. Die Punkte zeigen den Strom.'],
  ['lamp',[glow[0]+38,glow[1]],'Glow wire','Glühdraht','Stands for whatever uses the current.','Steht für alles, was den Strom verbraucht.'],
  ['drive',[-378,236],'Belt pulley','Riemenscheibe','A steam engine drives the shaft by a belt. Below it you see the machine from the side.','Eine Dampfmaschine treibt die Welle über einen Riemen. Daneben sehen Sie die Maschine von der Seite.']
]
const tour=[
  [[20,82,960],[],1/32,'Power from nothing but motion','Strom aus bloßer Bewegung','Earlier generators needed permanent magnets, which were weak and heavy. In 1866 Werner Siemens let the machine make its own magnet with its own current. The page shows it 32 times slower than it ran.','Frühere Generatoren brauchten Dauermagnete, und die waren schwach und schwer. 1866 ließ Werner Siemens die Maschine ihren Magneten mit dem eigenen Strom selbst erzeugen. Die Seite zeigt sie 32-mal langsamer, als sie lief.'],
  [machineAt,['armature','coil','poles'],1/64,'1 · A coil turns','1 · Eine Spule dreht sich','The magnetism through the coil changes all the time as the core turns. This drives a current through the wire. Michael Faraday had found the effect in 1831.','Beim Drehen ändert sich ständig, wie viel Magnetismus durch die Spule geht. Das treibt einen Strom durch den Draht. Michael Faraday hatte die Wirkung 1831 entdeckt.'],
  [[-180,-10,500],['commutator','brushes','coil'],1/128,'2 · The commutator','2 · Der Kommutator','After each half turn the current in the coil changes direction. At this very moment the half rings change brushes. So the current outside always flows the same way.','Nach jeder halben Drehung kehrt der Strom in der Spule um. Genau dann wechseln die Halbringe die Bürsten. So fließt der Strom draußen immer in dieselbe Richtung.'],
  [[20,82,960],['wire','coilTop','coilBottom','lamp'],1/64,'3 · Once round the magnet','3 · Einmal um den Magneten','The current does not go straight to the user. First it runs through the coils of the magnet.','Der Strom geht nicht direkt zum Verbraucher. Erst läuft er durch die Spulen des Magneten.'],
  [[20,82,960],['field','poles','yoke','armature'],1/16,'4 · It builds itself up','4 · Sie schaukelt sich auf','Now the machine has just started. The iron has kept only a trace of magnetism. It makes a tiny current, the current makes the magnet stronger, and the stronger magnet makes more current. Watch the lines grow.','Jetzt läuft die Maschine gerade erst an. Das Eisen hat nur eine Spur Magnetismus behalten. Sie erzeugt einen winzigen Strom, der Strom stärkt den Magneten, und der stärkere Magnet erzeugt mehr Strom. Sehen Sie, wie die Linien wachsen.',s=>{s.current=s.amps=0;s.magnet=left}],
  [machineAt,['field','coilTop','coilBottom'],1/32,'5 · Where it stops','5 · Wo es endet','Iron can take only so much magnetism. When it is nearly full, current and voltage settle. The machine in the museum gave 20 volts and 8 amperes at 1,000 turns a minute.','Eisen kann nur begrenzt viel Magnetismus aufnehmen. Ist es fast gesättigt, bleiben Strom und Spannung stehen. Die Maschine im Museum gab bei 1000 Umdrehungen pro Minute 20 Volt und 8 Ampere.'],
  [[20,82,960],['drive','lamp'],1/16,'6 · Try it yourself','6 · Selbst ausprobieren','Pull the speed below about 400 turns with the slider. The build-up fails and the wire goes dark. Then raise it again.','Ziehen Sie die Drehzahl mit dem Regler unter etwa 400. Das Aufschaukeln gelingt nicht mehr, und der Draht wird dunkel. Dann wieder hinauf.'],
  [[20,82,960],[],1/32,'7 · What came of it','7 · Was daraus wurde','Dynamos could now be built as large as anyone wished. Light, trams and factories ran on them within twenty years. Charles Wheatstone and Samuel Varley found the same idea in England at almost the same time.','Dynamos ließen sich nun beliebig groß bauen. Binnen zwanzig Jahren versorgten sie Licht, Straßenbahnen und Fabriken. Charles Wheatstone und Samuel Varley fanden in England fast zur selben Zeit dieselbe Idee.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-125 -165 600 375',speed:1/32,pulse:speed=>Math.min(1.500,speed*32),
  speeds:[[1/128,'1/128 speed','1/128 Tempo'],[1/64,'1/64 speed','1/64 Tempo'],[1/32,'1/32 speed','1/32 Tempo'],[1/16,'1/16 speed','1/16 Tempo'],[1/8,'1/8 speed','1/8 Tempo']],
  load:{key:'rpm',max:1400,label:['Turns a minute','Umdrehungen pro Minute']},
  key:[[colours.north,'One pole','Ein Pol'],[colours.south,'Opposite pole','Gegenpol'],[colours.copper,'Copper wire','Kupferdraht'],[colours.current,'Current','Strom'],[colours.field,'Magnetic field','Magnetfeld']],
  phrase:s=>s.speed<5?['The machine stands still','Die Maschine steht']:s.magnet<.05?['Only a trace of magnetism','Nur eine Spur Magnetismus']:Math.abs(Math.sin(s.turn))<.2?['The half rings change brushes','Die Halbringe wechseln die Bürsten']:s.made>s.current*(lamp+own)*1.600&&s.magnet<.5?['Current and magnet build each other up','Strom und Magnet stärken einander']:['The coil drives current through the circuit','Die Spule treibt Strom durch den Kreis'],
  gauges:[
    [['Speed','Drehzahl'],['turns a minute','Umdrehungen/min'],s=>s.speed,0],[['Voltage','Spannung'],'V',s=>s.volts,1],[['Current','Strom'],'A',s=>s.amps,1],
    [['Magnetism','Magnetismus'],['% of full','% vom vollen'],s=>s.magnet*100,0],[['Power given out','Abgegebene Leistung'],'W',s=>s.volts*s.amps,0]
  ],
  chart:{highest:75,open:true,unit:'V',marks:[[0,'0'],[25,'25'],[50,'50'],[75,'75']],words:[['start of turn','Beginn'],['one full turn','eine Umdrehung']],
    about:['Voltage made in the coil during one turn, after the commutator. It comes in two pulses and never changes sign. The dashed line is the turn before.','Spannung aus der Wicklung während einer Umdrehung, nach dem Kommutator. Sie kommt in zwei Stößen und wechselt nie das Vorzeichen. Gestrichelt ist die Umdrehung davor.']},
  intro:['Werner Siemens, Berlin, 1866. The machine makes its own magnetism. It opened the way to electric power on a large scale.','Werner Siemens, Berlin, 1866. Die Maschine erzeugt ihren Magnetismus selbst. Sie öffnete den Weg zum elektrischen Strom im großen Maßstab.'],
  note:['Drawn for MapHistory after the dynamo of 1868 in the Deutsches Museum: armature, commutator, field magnets, 1,000 turns a minute, 20 volts and 8 amperes come from there. Sizes inside the machine, the number of wires and the time it takes to build up are estimated. Water cooling of the magnets is left out. Voltage and current are calculated from a simple magnetisation curve.','Gezeichnet für MapHistory nach dem Dynamo von 1868 im Deutschen Museum: Anker, Kommutator, Feldmagnete, 1000 Umdrehungen pro Minute, 20 Volt und 8 Ampere stammen von dort. Maße im Inneren, Zahl der Drähte und Dauer des Aufschaukelns sind geschätzt. Die Wasserkühlung der Magnete fehlt. Spannung und Strom sind mit einer einfachen Magnetisierungskurve berechnet.'],
  links:[['Deutsches Museum: dynamo machine','https://digital.deutsches-museum.de/en/digital-catalogue/collection-object/3566/']],
  more:['About the invention','Zur Erfindung']
}
