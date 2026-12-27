import {TAU,brass,clamp,cloud,cut,defs,degrees,fillRoom,flow,handles,iron,mix,part,pipe,wood,brick} from './kit.js'

// Newcomen's engine in section. One unit is 2 centimetres, and the beam turns about 0,0. One round of the model is one stroke of the pump.
const arm=112,stroke=88,radius=arm,cylinder={x:arm,half:13,top:78,bottom:196},smooth=f=>f*f*(3-2*f),within=(f,a,b)=>clamp((f-a)/(b-a))
/** Place of the piston at a share of the round: 0 at the top, 1 at the bottom. The air drives it down fast, the pump rods draw it up slowly. */
export const pistonAt=f=>f<.5?smooth(within(f,.1,.42)):1-smooth(within(f,.52,1))
/** Which cocks are open. */
export const cocks=f=>({steam:f>.5&&f<.985,injection:f>.03&&f<.3})
/** Vacuum in bars that a depth in metres asks for: ten gallons of water hang on 21 inches of piston. */
export const needed=depth=>45.460*9.810*depth/1.800/.2235/1e5
const colours={steam:'#ee8650',water:'#79b4d8',vacuum:'#dfe8ee',wood:'#b38755'}
const pressureAt=(f,depth)=>f<.03?1.020:f<.1?1.020-(needed(depth)+.02)*smooth(within(f,.03,.1)):f<.42?1-needed(depth):f<.5?1-needed(depth)*(1-within(f,.42,.5)):1.020
const shaft=-arm,ways={spray:'M62 58H78V204H99',out:'M126 200H168V262H214',up:`M${shaft} 420V236H-190`}

function drawing(name){
  const arch=o=>`M0 -13L${o*78} -13V-46A${radius} ${radius} 0 0 ${o>0?1:0} ${o*Math.sqrt(radius**2-46**2)} -46A${radius} ${radius} 0 0 ${o>0?1:0} ${o*Math.sqrt(radius**2-46**2)} 46L${o*78} 46V13H0Z`
  return `<svg class="engineDrawing" viewBox="-330 -84 660 388" role="img" aria-label="${name}">
${defs}<rect x="-1500" y="-900" width="3000" height="2400" fill="#eef3f2"/>
<g class="house"><path d="M-1500 296H-148V1500H-1500ZM-76 296H1500V1500H-76Z" fill="#cbbba0"/><path d="M-148 296H-76V1500H-148Z" fill="#8b7a63"/><path d="M-1500 296H-148V301H-1500ZM-76 296H1500V301H-76Z" fill="#9db27e"/></g>
${part('house',`<path d="M-24 22H24V296H-24Z" ${brick}/>`)}
${part('boiler',`<path d="M42 300V262H56V300ZM168 262H182V300H168Z" ${brick}/><path d="M54 272V246Q54 212 100 208H124Q170 212 170 246V272Z" ${iron}/><path d="M58 268V247Q60 216 102 212H122Q164 216 166 247V268Z" fill="#f3e2d6"/><path d="M58 268V240H166V268Z" fill="${colours.water}"/><path data-at="fire" fill="url(#seFire)"/><path d="M56 296H168V300H56Z" ${iron}/>`)}
${part('cylinder',`<path d="M${arm-17} ${cylinder.top}H${arm+17}V200H${arm-17}Z" ${cut}/><path d="M${arm-13} ${cylinder.top-1}H${arm+13}V196H${arm-13}Z" fill="#fff"/><path data-at="below" /><g data-at="dots">${cloud.map(()=>'<circle r="1.300" fill="#fff"/>').join('')}</g>`)}
${part('spray',`${pipe(ways.spray,4,colours.water)}<path data-at="jet" d="M99 196L103 168M103 196L112 152M108 196L121 170" stroke="${colours.water}" stroke-width="2" stroke-dasharray="3 2.500"/><circle cx="78" cy="150" r="6" ${brass}/><path data-at="tap" d="M-9 0H9" stroke="#39454c" stroke-width="3"/>${flow('spray',ways.spray,'water thin',9)}`)}
${part('steamcock',`<path d="M107 198H117V212H107Z" ${iron}/><path data-at="cock" d="M-6 0H6" stroke="#e4c273" stroke-width="3.500"/>`)}
${part('drain',`${pipe(ways.out,4,colours.water)}<path d="M196 262H250V292H196Z" ${wood}/><path d="M200 268H246V288H200Z" fill="${colours.water}"/>${flow('out',ways.out,'water thin',9)}`)}
${part('snift',`<path d="M126 188H142V178H150V192H126Z" ${iron}/><path data-at="flap" d="M140 178H152" stroke="#e4c273" stroke-width="3"/><g data-at="puff">${[0,1,2].map(i=>`<circle cx="${148+i*7}" cy="${170-i*8}" r="${4+i*2}" fill="#dfe6e9"/>`).join('')}</g>`)}
${part('tank',`<path d="M34 28H92V58H34Z" ${wood}/><path d="M37 36H89V55H37Z" fill="${colours.water}"/>${pipe('M60 50V60',3,colours.water)}<path data-at="topup" d="M88 50Q100 52 104 74" fill="none" stroke="${colours.water}" stroke-width="2"/>`)}
${part('piston',`<g data-at="piston"><path d="M${arm-12.500} -5H${arm+12.500}V0H${arm-12.500}Z" fill="${colours.water}"/><path d="M${arm-12.500} 0H${arm+12.500}V9H${arm-12.500}Z" ${iron}/><path d="M${arm-2} 0V-34H${arm+2}V0Z" class="steel" fill="url(#seSteel)"/></g><path data-at="chain" stroke="#39454c" stroke-width="3" stroke-dasharray="4 1.500"/>`)}
${part('pump',`<path data-at="rods" stroke="#7a5630" stroke-width="7"/><path data-at="chainTwo" stroke="#39454c" stroke-width="3" stroke-dasharray="4 1.500"/><path d="M${shaft-15} 226H${shaft+15}V520H${shaft-15}Z" fill="none" stroke="#39454c" stroke-width="4"/><path data-at="column" d="M${shaft-13} 236H${shaft+13}V520H${shaft-13}Z" fill="${colours.water}" opacity=".8"/>${pipe(`M${shaft-13} 240H-176V262`,7,colours.water)}<path data-at="spill" d="M-176 262V300" stroke="${colours.water}" stroke-width="6"/><path d="M-230 292H-150V302H-230Z" fill="${colours.water}"/>`)}
${part('beam',`<g data-at="beam"><path d="${arch(1)}${arch(-1)}" ${wood}/><circle r="9" class="pin"/><path d="M52 0V26" stroke="#39454c" stroke-width="3"/></g>`)}
${part('plug',`<path data-at="plug" stroke="#7a5630" stroke-width="5"/><g data-at="pegs"><circle cx="52" cy="104" r="3.500" class="pin"/><circle cx="52" cy="140" r="3.500" class="pin"/></g>`)}
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,move,stream}=handles(svg),dots=[...svg.querySelector('[data-at=dots]').children]
  return function draw(s,time){
    const f=s.turn/TAU,p=s.place,y=cylinder.top+16+p*stroke,open=cocks(f),lean=(p-.5)*stroke/radius
    set('beam',{transform:`rotate(${n(degrees(lean))})`})
    move('piston',0,y);set('chain',{d:`M${arm} ${n(lean*radius*.2-4)}V${n(y-34)}`})
    const up=-(p-.5)*stroke
    set('chainTwo',{d:`M${-arm} ${n(-lean*radius*.2)}V${n(112+up)}`});set('rods',{d:`M${-arm} ${n(110+up)}V520`})
    set('plug',{d:`M52 ${n(24+(p-.5)*40)}V${n(158+(p-.5)*40)}`});move('pegs',0,(p-.5)*40)
    const share=clamp((s.pressure-.3)/.7)
    set('below',{d:`M${arm-12.500} ${n(y+9)}H${arm+12.500}V196H${arm-12.500}Z`,fill:mix(colours.vacuum,colours.steam,share)})
    fillRoom(dots,[arm-10,y+13,arm+10,192],share*.6,time,n)
    set('jet',{opacity:open.injection?1:0});set('tap',{transform:`translate(78 150) rotate(${open.injection?90:0})`});set('cock',{transform:`translate(112 205) rotate(${open.steam?90:0})`})
    const blow=f>.5&&f<.62?1:0
    set('puff',{opacity:blow*.9});set('flap',{transform:blow?'rotate(-25 140 178)':'rotate(0)'})
    set('spill',{opacity:f>.1&&f<.46?1:.15});set('topup',{opacity:f>.6?.9:.2})
    const w=Math.sin(time*9)*3,v=Math.sin(time*6.300)*4
    set('fire',{d:`M66 296Q${n(72+w)} 284 ${n(80+v)} 278Q88 286 ${n(98-w)} 275Q108 284 ${n(116+w)} 274Q126 284 ${n(136-v)} 277Q148 286 158 296Z`})
    stream({spray:s.flow.spray,out:s.flow.out},{spray:open.injection?1:0,out:blow?1:0})
    return {piston:[arm,y+5]}
  }
}
/** The engine at its pit. depth is how far the water is lifted, in metres. */
export function create(){
  const s={turn:0,depth:47,rate:12,place:0,pressure:1.020,trace:[],flow:{spray:0,out:0}}
  function step(by){
    s.rate=12+(47-s.depth)*.1
    if(s.turn+by>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=(s.turn+by)%TAU
    const f=s.turn/TAU
    s.place=pistonAt(f);s.pressure=pressureAt(f,s.depth)
    s.trace.push([s.place,s.pressure]);s.flow.spray+=by*40;s.flow.out+=by*50
  }
  const go=way=>{for(;way>1e-6;){const by=Math.min(way,.03);step(by);way-=by}}
  go(TAU-1e-4)
  return {state:s,run(seconds){go(Math.min(seconds*s.rate/60*TAU,2*TAU))},turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
const whole=[0,110,660],close=[112,170,300],parts=[
  ['boiler',[62,232],'Boiler','Kessel','Shaped like a haystack. Its steam is hardly stronger than the air.','Geformt wie ein Heuhaufen. Sein Dampf ist kaum stärker als die Luft.'],
  ['steamcock',[112,205],'Steam cock','Dampfhahn','Lets steam up into the cylinder.','Lässt Dampf in den Zylinder.'],
  ['cylinder',[133,120],'Cylinder','Zylinder','Open at the top, 53 centimetres wide and 2.4 metres high.','Oben offen, 53 Zentimeter weit und 2,4 Meter hoch.'],
  ['piston',({piston})=>piston,'Piston','Kolben','A layer of water on top keeps the air out.','Eine Schicht Wasser darauf hält die Luft ab.'],
  ['spray',[78,150],'Cold spray','Kaltwasserstrahl','Turns the steam to water in a moment. It was said to have been found by chance, through a leak.','Macht den Dampf im Nu zu Wasser. Es heißt, ein Leck habe zufällig darauf gebracht.'],
  ['tank',[42,44],'Water tank','Wassertank','Stands high, so that the water shoots in.','Steht hoch, damit das Wasser kräftig einschießt.'],
  ['drain',[222,280],'Drain','Ablauf','Used water runs down and goes back to the boiler.','Verbrauchtes Wasser läuft ab und kommt zurück in den Kessel.'],
  ['snift',[156,190],'Snifting valve','Schnüffelventil','Blows out the air that came in with the water. It is named after its sound.','Bläst die Luft aus, die mit dem Wasser kam. Es heißt nach seinem Geräusch.'],
  ['beam',[-52,0],'Beam','Balken','Swings like a see-saw. Its curved ends keep the chains upright.','Schwingt wie eine Wippe. Die runden Enden halten die Ketten senkrecht.'],
  ['plug',[52,122],'Plug rod','Steuerstange','Hangs from the beam. Its pegs open and close the cocks.','Hängt am Balken. Ihre Stifte öffnen und schließen die Hähne.'],
  ['pump',[-arm,196],'Pump rods','Pumpenstangen','So heavy that they pull the piston up again.','So schwer, dass sie den Kolben wieder hochziehen.'],
  ['house',[0,150],'Lever wall','Balkenmauer','Carries the beam.','Trägt den Balken.']
]
const tour=[
  [whole,[],1,'The first engine that worked for its living','Die erste Maschine, die sich bezahlt machte','In 1712 Thomas Newcomen kept a coal pit near Dudley Castle dry. Twelve times a minute his engine lifted 45 litres of water from 47 metres down.','1712 hielt Thomas Newcomen eine Kohlengrube bei Dudley Castle trocken. Zwölfmal in der Minute hob seine Maschine 45 Liter Wasser aus 47 Metern Tiefe.'],
  [close,['steamcock','boiler','cylinder'],.5,'1 · Steam fills the cylinder','1 · Dampf füllt den Zylinder','The heavy pump rods pull the piston up. Steam only follows and fills the room below. It does not push.','Die schweren Pumpenstangen ziehen den Kolben hoch. Der Dampf folgt nur und füllt den Raum darunter. Er schiebt nicht.',.55],
  [close,['spray','tank','cylinder'],.25,'2 · A splash of cold water','2 · Ein Schwall kaltes Wasser','The steam cock shuts, and cold water sprays in. The steam shrinks to water and leaves almost nothing behind.','Der Dampfhahn schließt, und kaltes Wasser spritzt hinein. Der Dampf fällt zu Wasser zusammen und lässt fast nichts zurück.',.01],
  [whole,['piston','beam','pump'],.5,'3 · The air does the work','3 · Die Luft leistet die Arbeit','Now the weight of the air presses the open piston down and lifts the water on the other side. That is why it is called an atmospheric engine.','Jetzt drückt das Gewicht der Luft den offenen Kolben hinab und hebt auf der anderen Seite das Wasser. Darum heißt sie atmosphärische Maschine.',.09],
  [close,['drain','snift','plug'],.25,'4 · Breathing out','4 · Ausatmen','Fresh steam blows out water and air. The plug rod works all the cocks, so the engine runs by itself.','Frischer Dampf bläst Wasser und Luft hinaus. Die Steuerstange bedient alle Hähne, so läuft die Maschine von selbst.',.47],
  [whole,[],1,'5 · What was wrong with it','5 · Was ihr fehlte','The cylinder is cooled and heated again with every stroke. That took mountains of coal, which only a coal pit had. James Watt solved this in 1765 with a separate condenser.','Mit jedem Hub wird der Zylinder abgekühlt und wieder erhitzt. Das fraß Berge von Kohle, und die hatte nur eine Kohlengrube. James Watt löste das 1765 mit einem eigenen Kondensator.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-215 -84 480 384',speed:1,pulse:speed=>speed,
  speeds:[[.125,'1/8 speed','1/8 Tempo'],[.25,'1/4 speed','1/4 Tempo'],[.5,'1/2 speed','1/2 Tempo'],[1,'Real speed','Echtes Tempo'],[2,'Twice as fast','Doppelt so schnell']],
  hand:['Work it by hand','Von Hand bewegen'],
  load:{key:'depth',least:15,max:60,unit:' m',label:['Depth of the pit','Tiefe der Grube']},
  key:[[colours.steam,'Steam','Dampf'],[colours.vacuum,'Vacuum','Vakuum'],[colours.water,'Water','Wasser'],[colours.wood,'Wood','Holz']],
  phrase:s=>{const f=s.turn/TAU;return f<.1?['Cold water makes the steam collapse','Kaltes Wasser lässt den Dampf zusammenfallen']:f<.46?['The air presses the piston down, the pump lifts','Die Luft drückt den Kolben hinab, die Pumpe hebt']:f<.62?['Steam blows out water and air','Dampf bläst Wasser und Luft hinaus']:['The pump rods pull the piston up','Die Pumpenstangen ziehen den Kolben hoch']},
  gauges:[
    [['Strokes','Hübe'],['per minute','pro Minute'],s=>s.rate,0],[['Pressure in the cylinder','Druck im Zylinder'],'bar',s=>s.pressure,2],[['Pull on the chain','Zug an der Kette'],['tonnes','Tonnen'],s=>needed(s.depth)*2.235/.981,1],
    [['Water lifted','Gehobenes Wasser'],['litres a minute','Liter pro Minute'],s=>s.rate*45.460,0],[['Power','Leistung'],'kW',s=>s.rate/60*45.460*9.810*s.depth/1000,1]
  ],
  chart:{highest:1.25,marks:[[0,'0'],[.5,'0.5'],[1,'1',['pressure of the air','Luftdruck']]],words:[['piston at the top','Kolben oben'],['at the bottom','unten']],about:['Pressure below the piston. The deeper it falls under the pressure of the air, the harder the air pushes.','Druck unter dem Kolben. Je tiefer er unter den Luftdruck fällt, desto stärker schiebt die Luft.']},
  intro:['Thomas Newcomen, near Dudley Castle, 1712. The first steam engine that did steady work.','Thomas Newcomen, bei Dudley Castle, 1712. Die erste Dampfmaschine mit dauerhafter Arbeit.'],
  note:['Drawn for MapHistory. Cylinder, twelve strokes a minute, ten gallons a stroke and 153 feet of depth are the figures handed down for the engine of 1712. Boiler, beam, pipes and the length of the stroke are estimated. The vacuum is calculated from the weight of the water.','Gezeichnet für MapHistory. Zylinder, zwölf Hübe pro Minute, zehn Gallonen je Hub und 153 Fuß Tiefe sind die überlieferten Zahlen der Maschine von 1712. Kessel, Balken, Rohre und Hublänge sind geschätzt. Das Vakuum ist aus dem Gewicht des Wassers berechnet.'],
  links:[['The Hopkin Thomas Project: The Newcomen engine','https://www.thehopkinthomasproject.com/TheHopkinThomasProject/TimeLine/Wales/Steam/ThomasNewcomen/Wallace/Wallace.htm']],
  more:['About the invention','Zur Erfindung']
}
