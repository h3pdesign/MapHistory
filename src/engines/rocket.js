import {TAU,brass,clamp,cloud,cut,defs,degrees,fillRoom,flow,handles,iron,mix,part,pin,pipe,rod,wood} from './kit.js'

// Stephenson's Rocket of 1829 from the side, cut open. One unit is a centimetre; the driving axle lies at 0,0 and the engine runs to the left.
const lean=-36*Math.PI/180,[lx,ly]=[Math.cos(lean),Math.sin(lean)],air=1.01,boiler=4.4
export const size={wheel:71.8,small:38,crank:21.6,rod:98,pistonRod:58,bore:20.3,throw:4.6,valveRod:112,near:128,far:182}
const half=size.bore/2,line=-25,lap=.8,port=2.6,ports=[size.near+3,size.far-3],middle=(size.near+size.far)/2
/** Along the axis of the cylinder, away from the axle: crank pin, crosshead, piston and slide valve. The turn runs against the clock. */
export function joints(turn){
  const pinAt=[size.crank*Math.cos(turn),-size.crank*Math.sin(turn)],cross=pinAt[0]+Math.sqrt(size.rod**2-pinAt[1]**2)
  const lead=turn+Math.PI/2+.3,sheave=[size.throw*Math.cos(lead),-size.throw*Math.sin(lead)]
  return {pinAt,cross,piston:cross+size.pistonRod,sheave,valve:sheave[0]+Math.sqrt(size.valveRod**2-(sheave[1]-line)**2)-Math.sqrt(size.valveRod**2-line**2)}
}
/** How far steam and outlet are open at the end near the axle and at the far one. */
export function valves(turn){
  const v=joints(turn).valve,open=x=>clamp((x-lap)/port)
  return {near:open(v),far:open(-v),nearOut:clamp((-v+.2)/port),farOut:clamp((v+.2)/port)}
}
const onPlane=([x,y])=>[x*lx-y*ly,x*ly+y*lx]

const colours={steam:'#ee8650',spent:'#cfdde6',water:'#79b4d8',smoke:'#a79c92',fire:'#e2562a'}
const tint=p=>mix(colours.spent,colours.steam,clamp((p-1)/2.2))
const tubes=[-66,-57,-48,-39,-30]
const wheel=(name,r,n,wide)=>`<g data-at="${name}"><circle r="${r-3}" fill="none" stroke="#39454c" stroke-width="8"/><circle r="${r-3.5}" fill="none" stroke="#d9b45c" stroke-width="5"/>${Array.from({length:n},(_,i)=>`<path d="M-${wide} -8L-${wide*.7} -${r-6}H${wide*.7}L${wide} -8Z" fill="#d9b45c" stroke="#7d6326" stroke-width=".8" transform="rotate(${i*360/n})"/>`).join('')}<circle r="9" ${iron}/></g>`
const ways={
  smoke:'M156 -48H-40V-292',steam:'M128 -110V-134H164V-112',spent:'M118 -128H-20Q-43 -128 -43 -150V-290',feed:'M150 -30H184V-10',climb:'M196 -72V-96H146'
}
function drawing(name){
  const sleepers=Array.from({length:14},(_,i)=>`<path d="M${i*75-490} 78H${i*75-460}V86H${i*75-490}Z" ${wood}/>`).join('')
  const trees=Array.from({length:4},(_,i)=>`<g transform="translate(${i*330-560} ${i%2?0:-14})"><path d="M0 60V-20" stroke="#a88f6c" stroke-width="7"/><path d="M0 -150Q-52 -120 -40 -62Q-30 -20 0 -22Q32 -20 40 -62Q50 -120 0 -150Z" fill="#d3dcbd"/></g>`).join('')
  return `<svg class="engineDrawing" viewBox="-220 -320 700 412" role="img" aria-label="${name}">
${defs}
<rect x="-1500" y="-1200" width="3400" height="2700" fill="#eef3f2"/>
<g class="house"><g data-at="trees">${trees}</g><path d="M-1500 60H1900V1500H-1500Z" fill="#e4dcc6"/></g>
${part('track',`<g data-at="sleepers">${sleepers}</g><path d="M-1500 71.800H1900V78H-1500Z" ${iron}/>`)}
${part('tender',`<path d="M262 -4H452V6H262Z" ${wood}/><path d="M268 -50H352V-4H268Z" ${wood}/><path d="M268 -34H352M268 -19H352" stroke="#7a5630"/><path d="M272 -50Q280 -66 292 -58Q304 -72 316 -60Q334 -68 348 -50Z" fill="#4b4642"/><rect x="358" y="-88" width="90" height="84" rx="10" ${wood}/><path d="M362 -62H444V-12Q444 -8 440 -8H366Q362 -8 362 -12Z" fill="${colours.water}"/><path d="M376 -88V-4M430 -88V-4" stroke="#55626a" stroke-width="4"/>${pipe('M360 -8H350V24H214V6',4,colours.water)}`)}
<g transform="translate(300 38.800)">${wheel('tender1',33,10,2.6)}</g><g transform="translate(410 38.800)">${wheel('tender2',33,10,2.6)}</g>
<path d="M-70 -9H262V1H-70Z" ${iron}/><path d="M208 1H262V6H208Z" ${wood}/>
${part('chimney',`<path d="M-62 -276H-24V-12H-62Z" ${cut}/><path d="M-58 -280H-28V-16H-58Z" fill="${colours.smoke}"/><path d="M-64 -276L-76 -306L-67 -296L-61 -308L-52 -295L-43 -309L-34 -295L-25 -308L-19 -296L-10 -306L-22 -276Z" ${iron}/>`)}
${part('boiler',`<path d="M-28 -119H154V-17H-28Z" ${cut}/><path d="M-24 -115H150V-21H-24Z" fill="#f3e2d6"/><path d="M-24 -78H150V-21H-24Z" fill="${colours.water}"/><path data-at="waves" d="M-24 -78q7 -3 14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0" fill="none" stroke="#fff" stroke-width="1.500"/>${Array.from({length:18},(_,i)=>`<circle class="drop" data-bubble cx="${-14+i*9.4}" r="1.700"/>`).join('')}`)}
${part('tubes',tubes.map(y=>`<path d="M-30 ${y-2.6}H156V${y+2.6}H-30Z" fill="${colours.smoke}" stroke="#a65c2e" stroke-width="1.300"/>`).join('')+flow('smoke','M154 -66H-28M154 -57H-28M154 -48H-28M154 -39H-28M154 -30H-28','spent thin',11)+flow('smoke','M-36 -48V-284M-50 -48V-284','smoke',14))}
${part('firebox',`<path d="M154 -82H210V22H154Z" fill="#c67a4a" stroke="#6b3a1d"/><path d="M158 -78H206V20H200V-68H164V20H158Z" fill="${colours.water}"/><path d="M164 -68H200V22H164Z" fill="#5b3524"/><path d="M164 -68H156V-28H164Z" fill="#5b3524"/><path data-at="flames" d="M166 6Q168 -24 173 -30Q176 -14 180 -46Q186 -20 190 -34Q196 -18 198 6Z" fill="url(#seFire)"/><path d="M165 10Q170 0 176 6Q182 -2 188 5Q195 -1 199 10Z" fill="${colours.fire}"/><path d="M164 12H200M168 12V18M175 12V18M182 12V18M189 12V18M196 12V18" stroke="#26323a" stroke-width="2.500"/><path d="M200 -30H211V-10H200Z" ${iron}/>${pipe('M150 -30H150V-10H162',3.500,colours.water)}${pipe('M190 -80V-100H150',3.500,colours.steam)}`)}
${part('safety',`<path d="M16 -146H34V-117H16Z" ${brass}/><path d="M64 -146H82V-117H64Z" ${brass}/><path d="M12 -146H38V-150H12ZM60 -146H86V-150H60Z" ${brass}/>`)}
${part('regulator',`${pipe('M112 -112V-134H150V-116',5,colours.steam)}<circle cx="132" cy="-134" r="7" ${brass}/><path data-at="handle" d="M-1.500 0H1.500V-24H-1.500Z" ${iron}/>${flow('steam','M112 -108V-134H150V-114','live thin',9)}`)}
${part('blast',`${pipe('M108 -122H-14Q-43 -122 -43 -146V-176',5,colours.spent)}<path d="M-48 -176H-38L-40.500 -186H-45.500Z" ${brass}/><path data-at="puff" d="M-43 -186L-54 -276H-32Z" fill="#fff" />${flow('spent','M108 -122H-14Q-43 -122 -43 -146V-270','smoke thin',11)}`)}
<g data-at="clouds">${Array.from({length:7},()=>'<circle fill="#b9b2aa"/>').join('')}</g>
<g transform="translate(218 ${size.wheel-size.small})">${part('trailing',wheel('small',size.small,10,2.8))}</g>
${part('wheel',wheel('wheel',size.wheel,12,4.2))}
<g transform="rotate(${degrees(lean).toFixed(2)})">
${part('valve',`<path d="M${ports[0]-7} ${line-9}H${ports[1]+7}V${-half-4}H${ports[0]-7}Z" ${cut}/><path data-at="chest" d="M${ports[0]-4} ${line-6}H${ports[1]+4}V${-half-4}H${ports[0]-4}Z"/><g data-at="slider"><path d="M${ports[0]+2} ${-half-4}V${-half-9}H${ports[1]-2}V${-half-4}Z" fill="${colours.spent}"/><path d="M${ports[0]-1.700-.8} ${-half-4}V${-half-9}Q${ports[0]-2} ${-half-12} ${middle-14} ${-half-12}H${middle+14}Q${ports[1]+2} ${-half-12} ${ports[1]+2.500} ${-half-9}V${-half-4}H${ports[1]-3}V${-half-6.500}Q${ports[1]-4} ${-half-9} ${middle+12} ${-half-9}H${middle-12}Q${ports[0]+4} ${-half-9} ${ports[0]+3} ${-half-6.500}V${-half-4}Z" class="iron"/></g>${rod('valveStem',2.6)}`)}
${part('cylinder',`<path d="M${size.near-4} ${-half-4}H${size.far+4}V${half+4}H${size.near-4}Z" ${cut}/><path data-at="gasNear"/><path data-at="gasFar"/><path data-at="portNear" d="M${ports[0]-1.300} ${-half-4}H${ports[0]+1.300}V${-half}H${ports[0]-1.300}Z"/><path data-at="portFar" d="M${ports[1]-1.300} ${-half-4}H${ports[1]+1.300}V${-half}H${ports[1]-1.300}Z"/><path d="M${middle-4} ${-half-4}H${middle+4}V${-half-1.500}H${middle-4}Z" fill="${colours.spent}"/><g data-at="dotsNear">${cloud.slice(0,30).map(()=>'<circle class="drop" r=".900"/>').join('')}</g><g data-at="dotsFar">${cloud.slice(0,30).map(()=>'<circle class="drop" r=".900"/>').join('')}</g>`)}
${part('crosshead',`<path d="M66 -9H${size.near-4}M66 9H${size.near-4}" stroke="#39454c" stroke-width="3"/><path data-at="cross" d="M-7 -8H7V8H-7Z" ${brass}/>`)}
${part('piston',`<path data-at="piston" d="M-4 ${.3-half}H4V${half-.3}H-4ZM-1.800 ${-half}V${half}M1.800 ${-half}V${half}" class="iron"/>${rod('pistonRod',4)}`)}
${part('eccentric',`<g data-at="sheave"><circle r="13" ${brass}/><circle r="10" fill="#8f7434" opacity=".4"/></g>${rod('valveRod',3)}${pin('valvePin',2.200)}`)}
${part('rod',`${rod('rod',7)}${pin('crossPin',3)}<circle r="6" data-at="crankPin" ${brass}/>`)}
</g>
<circle r="5" class="pin"/>
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {all,set,n,move,line:stretch,dot,stream}=handles(svg),bubbles=[...svg.querySelectorAll('[data-bubble]')],puffs=[...all.clouds.children],near=[...all.dotsNear.children],far=[...all.dotsFar.children]
  return function draw(s,time){
    const j=joints(s.turn),v=valves(s.turn),angle=-degrees(s.turn),way=s.way*100
    move('wheel',0,0,angle);move('small',0,0,-degrees(way/size.small)%360);move('tender1',0,0,-degrees(way/33)%360);move('tender2',0,0,-degrees(way/33)%360)
    move('sleepers',way%75,0);move('trees',way*.25%330,0)
    move('cross',j.cross,0);dot('crossPin',[j.cross,0]);stretch('rod',j.pinAt,[j.cross,0]);dot('crankPin',j.pinAt)
    stretch('pistonRod',[j.cross+6,0],[j.piston-3,0]);move('piston',j.piston,0)
    move('sheave',...j.sheave);const stem=Math.sqrt(size.valveRod**2-line**2)+j.valve
    stretch('valveRod',j.sheave,[stem,line+8.500]);dot('valvePin',[stem,line+8.500]);stretch('valveStem',[stem,line+8.500],[ports[0]+j.valve,line+8.500]);move('slider',j.valve,0)
    const room=(name,a,b,p)=>set(name,{d:`M${n(a)} ${-half}H${n(b)}V${half}H${n(a)}Z`,fill:tint(p)})
    room('gasNear',size.near,j.piston-4,s.near);room('gasFar',j.piston+4,size.far,s.far)
    fillRoom(near,[size.near+1,1.200-half,j.piston-5,half-1.200],clamp((s.near-.8)/3.4),time,n);fillRoom(far,[j.piston+5,1.200-half,size.far-1,half-1.200],clamp((s.far-.8)/3.4),time,n)
    set('chest',{fill:tint(s.chest)});set('portNear',{fill:tint(v.near?s.chest:s.near)});set('portFar',{fill:tint(v.far?s.chest:s.far)})
    set('handle',{transform:`translate(132 -134) rotate(${n(-50+70*clamp(s.load/40))})`})
    const blow=Math.max(v.nearOut*clamp(s.near-1),v.farOut*clamp(s.far-1))
    set('puff',{opacity:n(.15+.75*clamp(blow*1.500))})
    set('flames',{transform:`translate(0 ${n(6-6*(1+.12*Math.sin(time*9)))}) scale(1 ${n(1+.12*Math.sin(time*9))})`})
    set('waves',{transform:`translate(0 ${n(.6*Math.sin(time*3))})`})
    bubbles.forEach((el,i)=>{const f=(time*.7+cloud[i][0])%1;el.setAttribute('cy',n(-24-52*f));el.setAttribute('opacity',n(.8*Math.sin(Math.PI*f)))})
    puffs.forEach((el,i)=>{const f=(s.flow.smoke/420+i/7)%1;el.setAttribute('cx',n(-43+f*260));el.setAttribute('cy',n(-312-22*Math.sin(f*2)));el.setAttribute('r',n(9+30*f));el.setAttribute('opacity',n(.55*(1-f)))})
    stream(s.flow,{steam:Math.max(v.near,v.far)+.2,spent:blow+.2})
    return j
  }
}

const area=Math.PI*(size.bore/200)**2,mass=7.5
/** The locomotive with its tender of 7.5 tonnes and a train. load is the weight of the train in tonnes. */
export function create(){
  const s={turn:.4,speed:7,load:13,near:2,far:1,chest:2,power:5,pull:1,way:0,trace:[],flow:{smoke:0,steam:0,spent:0}}
  let work=0,span=0
  function step(dt,free){
    const next=s.turn+s.speed*dt,{near,far,nearOut,farOut}=valves(s.turn),v=s.speed*size.wheel/100
    // The boiler and its narrow pipes deliver less pressure the faster the engine runs.
    s.chest=air+(boiler-air)/(1+v/2.6)
    const side=(p,into,out)=>{const k=(into+1.600*out)*dt*140;return k?(p*Math.exp(-k))+(into*s.chest+1.600*out*(air+.08))/(into+1.600*out)*(1-Math.exp(-k)):p}
    const a=joints(s.turn).piston,b=joints(next).piston,spare=5
    s.near=clamp(side(s.near*(a-size.near+spare)/(b-size.near+spare),near,nearOut),.6,6)
    s.far=clamp(side(s.far*(size.far-a+spare)/(size.far-b+spare),far,farOut),.6,6)
    const done=(s.near-s.far)*1e5*area*(b-a)/100
    // The second cylinder works a quarter turn later. Its share follows from the mean of the last round.
    work+=2*done;span+=dt
    if(free){
      const drag=(mass+s.load)*36+1.200*v*v,pull=s.pull*1000
      // A tenth of the true mass, so that a change of the load can be watched.
      s.speed=Math.max(1.500,s.speed+(pull-drag)/((mass+s.load)*100)*dt/(size.wheel/100))
    }
    s.way=(s.way+v*dt)%990
    s.flow.smoke+=v*dt*60;s.flow.steam+=v*dt*50;s.flow.spent+=v*dt*70
    s.trace.push([(b-size.near-4)/(2*size.crank+2),s.near])
    if(next>=TAU){
      s.power=work/span/1000;s.pull=work/(TAU*size.wheel/100)/1000
      work=span=0;s.last=s.trace;s.trace=[]
    }
    s.turn=next%TAU
  }
  return {state:s,
    run(seconds){for(let left=seconds;left>1e-7;){const by=Math.min(left,.02/s.speed);step(by,true);left-=by}},
    turnTo(turn){for(let way=((turn-s.turn)%TAU+TAU)%TAU;way>1e-6;){const by=Math.min(way,.02);step(by/s.speed);way-=by}}}
}

const near=[118,-62,300],at=(x,y)=>onPlane([x,y])
const parts=[
  ['boiler',[60,-98],'Boiler','Kessel','A barrel of iron plates, a little over a metre wide. Water fills it to above the tubes, and steam gathers on top at about 3.4 bar above the air.','Ein Fass aus Eisenplatten, gut einen Meter weit. Wasser füllt es bis über die Rohre, darüber sammelt sich Dampf mit etwa 3,4 Bar über dem Luftdruck.'],
  ['tubes',[20,-48],'Boiler tubes','Heizrohre','Twenty-five copper tubes, each three inches wide, take the hot gas through the water. The drawing shows five. They give the water far more hot surface than one large flue.','25 Kupferrohre, jedes drei Zoll weit, führen das heiße Gas durch das Wasser. Die Zeichnung zeigt fünf. So berührt das Wasser viel mehr heiße Fläche als bei einem einzigen Flammrohr.'],
  ['firebox',[182,-54],'Firebox','Feuerbüchse','A copper box with double walls and water between them. Coke burns on the grate, because the railway was not allowed to make smoke.','Ein Kupferkasten mit doppelten Wänden, dazwischen Wasser. Auf dem Rost brennt Koks, denn die Bahn durfte keinen Rauch machen.'],
  ['chimney',[-43,-236],'Chimney','Schornstein','Hot gas and used steam leave here. The tall pipe draws air through the fire.','Hier entweichen heißes Gas und verbrauchter Dampf. Das hohe Rohr zieht Luft durch das Feuer.'],
  ['blast',[-20,-136],'Blast pipe','Blasrohr','Blows the used steam up the chimney. Each puff pulls gas from the tubes and air into the fire.','Bläst den verbrauchten Dampf den Schornstein hinauf. Jeder Stoß zieht Gas aus den Rohren und Luft ins Feuer.'],
  ['regulator',[132,-152],'Regulator','Dampfregler','The driver’s valve between boiler and cylinders.','Das Ventil des Lokführers zwischen Kessel und Zylindern.'],
  ['safety',[49,-148],'Safety valves','Sicherheitsventile','They open when the pressure in the boiler grows too high. The places of the two domes follow the engraving.','Sie öffnen sich, wenn der Druck im Kessel zu hoch wird. Die beiden Dome stehen wie im Stich.'],
  ['valve',at(167,-34),'Slide valve','Schieber','A hollow slide moves over three openings. It lets fresh steam in at one end of the cylinder and used steam out at the other.','Ein hohler Schieber gleitet über drei Öffnungen. Er lässt frischen Dampf an einem Ende des Zylinders ein und verbrauchten am anderen hinaus.'],
  ['cylinder',at(188,14),'Cylinder','Zylinder','Bore 8 inches, stroke 17 inches, about 20 by 43 centimetres. There is one on each side, a quarter turn apart, so that the engine can always start.','Bohrung 8 Zoll, Hub 17 Zoll, etwa 20 mal 43 Zentimeter. Auf jeder Seite sitzt einer, um eine Vierteldrehung versetzt, damit die Maschine immer anfahren kann.'],
  ['piston',j=>at(j.piston,0),'Piston','Kolben','Steam pushes it both ways.','Der Dampf schiebt ihn in beide Richtungen.'],
  ['crosshead',j=>at(j.cross,16),'Crosshead','Kreuzkopf','Guides the piston rod in a straight line between two bars.','Führt die Kolbenstange zwischen zwei Schienen gerade.'],
  ['rod',j=>at((j.cross+j.pinAt[0])/2,j.pinAt[1]/2+10),'Connecting rod','Treibstange','Acts straight on the wheel. Earlier engines had beams and gears between.','Greift direkt am Rad an. Frühere Lokomotiven hatten Balken und Zahnräder dazwischen.'],
  ['eccentric',[-16,14],'Eccentric','Exzenter','A disc set off its centre on the axle moves the slide valve. To go backwards the driver shifted the eccentrics on the axle to another stop.','Eine außermittige Scheibe auf der Achse bewegt den Schieber. Zum Rückwärtsfahren verschob der Lokführer die Exzenter auf der Achse zu einem anderen Anschlag.'],
  ['wheel',[-50,38],'Driving wheel','Treibrad','1.44 metres across. The large front wheel turns slowly even at speed.','1,44 Meter groß. Das große Vorderrad dreht sich auch bei schneller Fahrt langsam.'],
  ['trailing',[218,34],'Trailing wheel','Laufrad','Carries the end of the engine only and is not driven.','Trägt nur das Ende der Lokomotive und wird nicht angetrieben.'],
  ['tender',[392,-46],'Tender','Tender','Brings coke and a barrel of water.','Führt Koks und ein Fass Wasser mit.'],
  ['track',[60,75],'Track','Gleis','Iron rails, 1.435 metres apart. Most railways still use this gauge.','Eisenschienen im Abstand von 1,435 Metern. Die meisten Bahnen fahren noch heute auf dieser Spur.']
]
const tour=[
  [[130,-126,740],[],1/8,'The whole locomotive','Die ganze Lokomotive','In October 1829 the Rocket won the trials at Rainhill near Liverpool. It was the only engine to finish. Boiler, firebox and cylinder are cut open. Orange is fresh steam, pale blue used steam.','Im Oktober 1829 gewann die Rocket die Wettfahrten von Rainhill bei Liverpool. Sie hielt als Einzige durch. Kessel, Feuerbüchse und Zylinder sind aufgeschnitten. Orange ist frischer Dampf, Blassblau verbrauchter.'],
  [[165,-40,230],['firebox','tender'],1/8,'1 · Fire with water around it','1 · Feuer, von Wasser umgeben','Coke burns in a copper box. Its walls are double and hold water, so no heat is lost and the copper does not melt.','Koks brennt in einem Kupferkasten. Seine Wände sind doppelt und voll Wasser, so geht keine Wärme verloren, und das Kupfer schmilzt nicht.'],
  [[70,-66,340],['tubes','boiler','firebox'],1/8,'2 · Twenty-five tubes','2 · Fünfundzwanzig Rohre','The hot gas rushes through copper tubes in the water. This was the great step: much steam from a small boiler. All later steam locomotives did the same.','Das heiße Gas strömt durch Kupferrohre im Wasser. Das war der große Schritt: viel Dampf aus einem kleinen Kessel. Alle späteren Dampflokomotiven machten es ebenso.'],
  [near,['regulator','valve','cylinder'],1/16,'3 · Steam to the cylinder','3 · Dampf zum Zylinder','Steam goes through the regulator to the slide valve. The slide opens one end of the cylinder for it.','Der Dampf strömt durch den Regler zum Schieber. Der Schieber öffnet ihm ein Ende des Zylinders.'],
  [[122,-86,170],['valve','cylinder','piston','eccentric'],1/32,'4 · Push and change over','4 · Schieben und umsteuern','Fresh steam pushes the piston while used steam leaves the other end through the hollow of the slide. Near the end of the stroke the slide changes sides.','Frischer Dampf schiebt den Kolben, während verbrauchter am anderen Ende durch die Höhlung des Schiebers entweicht. Kurz vor dem Ende des Hubs wechselt der Schieber die Seite.'],
  [[60,-20,330],['piston','crosshead','rod','wheel','eccentric'],1/16,'5 · Straight to the wheel','5 · Direkt aufs Rad','The rod turns the wheel without beam or gear. Wheel and rail grip each other only by the weight on them, and that is enough.','Die Stange dreht das Rad ohne Balken und Zahnrad. Rad und Schiene haften nur durch das Gewicht aneinander, und das genügt.'],
  [[0,-180,420],['blast','chimney','tubes'],1/16,'6 · The engine blows its own fire','6 · Die Maschine facht ihr Feuer selbst an','Used steam shoots up the chimney and drags the gas along. The faster the engine runs, the stronger the draught and the hotter the fire. You hear it as the chuffing of a steam engine.','Verbrauchter Dampf schießt den Schornstein hinauf und reißt das Gas mit. Je schneller die Lokomotive fährt, desto stärker der Zug und desto heißer das Feuer. Man hört es als das Schnaufen der Dampflok.'],
  [[130,-126,740],['wheel','cylinder','tender'],1/4,'7 · Light or heavy train','7 · Leichter oder schwerer Zug','At Rainhill the Rocket pulled 13 tonnes at 19 to 22 kilometres an hour on average and ran at about 48 without a train. Change the weight with the slider below and watch the speed.','In Rainhill zog die Rocket 13 Tonnen mit durchschnittlich 19 bis 22 Kilometern pro Stunde und fuhr ohne Zug etwa 48. Ändern Sie unten das Gewicht, und achten Sie auf das Tempo.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-215 -322 660 412',speed:1/8,slowest:1/32,pulse:speed=>Math.max(.3,speed),
  load:{key:'load',max:40,unit:' t',label:['Weight of the train','Gewicht des Zugs']},
  key:[[colours.steam,'Fresh steam','Frischer Dampf'],[colours.spent,'Used steam','Verbrauchter Dampf'],[colours.smoke,'Hot gas from the fire','Heißes Gas vom Feuer'],[colours.water,'Water','Wasser']],
  phrase(s){const v=valves(s.turn);return v.near?['Steam pushes the piston away from the wheel','Dampf schiebt den Kolben vom Rad weg']:v.far?['Steam pushes the piston towards the wheel','Dampf schiebt den Kolben zum Rad hin']:['The slide valve changes over','Der Schieber steuert um']},
  gauges:[
    [['Speed','Geschwindigkeit'],'km/h',s=>s.speed*size.wheel/100*3.6,0],
    [['Driving wheel','Treibrad'],['turns per minute','Umdrehungen pro Minute'],s=>s.speed*60/TAU,0],
    [['Steam at the valve','Dampf am Schieber'],'bar',s=>s.chest,1],
    [['Pull','Zugkraft'],'kN',s=>s.pull,2],[['Power of the steam','Leistung des Dampfs'],'kW',s=>s.power,1]
  ],
  chart:{highest:4.6,marks:[[0,'0'],[2,'2'],[4,'4'],[1,'',['pressure of the air','Luftdruck']]],words:[['piston near the wheel','Kolben am Rad'],['far end','oben']],
    about:['Pressure on one side of the piston during one turn. The faster the engine runs, the less steam gets through the narrow pipes, and the loop grows flat.','Druck auf einer Seite des Kolbens während einer Umdrehung. Je schneller die Maschine läuft, desto weniger Dampf kommt durch die engen Rohre, und die Schleife wird flach.']},
  intro:['Robert Stephenson and Company, Newcastle, 1829. The locomotive that showed how a steam railway could work.','Robert Stephenson and Company, Newcastle, 1829. Die Lokomotive, die zeigte, wie eine Dampfeisenbahn arbeiten kann.'],
  note:['Drawn for MapHistory after an engraving in R. H. Thurston, A History of the Growth of the Steam-Engine. Cylinders, wheels, tubes, pressure and weight are those given by the sources below. Other sizes are estimated. Slide valve and firebox are simplified, and one cylinder of two is seen. Pull, speed and power are calculated, not measured.','Gezeichnet für MapHistory nach einem Stich in R. H. Thurston, A History of the Growth of the Steam-Engine. Zylinder, Räder, Rohre, Druck und Gewicht sind die Angaben der Quellen unten. Andere Maße sind geschätzt. Schieber und Feuerbüchse sind vereinfacht, und von zwei Zylindern sieht man einen. Zugkraft, Tempo und Leistung sind berechnet, nicht gemessen.'],
  links:[['Science and Industry Museum','https://blog.scienceandindustrymuseum.org.uk/rocket-engineering-excellence/'],['North West Model Engineers','https://www.nwmes.org.uk/rail-stephensons-rocket/']],
  more:['Engraving of the Rocket','Stich der Rocket']
}
