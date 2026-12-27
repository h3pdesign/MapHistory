import {TAU,brass,clamp,defs,flow,handles,iron,mix,part,pipe} from './kit.js'

// Whittle's W.1 in section along the shaft. One unit is a millimetre, and the middle of the impeller is at 0,0. Air comes in on both sides of the impeller.
const top=16500,tip=241,wheelAt=440,outer=470,air=1.013
/** Pressures, heat and thrust at a share of the full speed. At full speed they meet the 850 pounds of the first flight. */
export function cycle(share){
  const ratio=(1+.55*share*share)**2.920,behind=293*(1+(ratio**.286-1)/.68),before=Math.max(behind+250,behind+650*share**.8)
  return {ratio,behind,before,exit:before-(behind-293)*.87,thrust:3.781*share**3.200,fuel:.1+.29*share**2.500}
}
const colours={cold:'#cfe3ee',press:'#8fb9d8',fire:'#ff9a2e',hot:'#f0a35e',fuel:'#c9a227'}
const mirror=d=>[1,-1].map(o=>`<g transform="scale(1 ${o})">${d}</g>`).join('')
const ways={
  front:'M-420 -112H-80Q-44 -112 -32 -150V-250',rear:'M150 -330V-250Q150 -112 76 -112Q44 -112 32 -150V-250',up:'M0 -250V-330Q0 -450 70 -450H560',
  back:'M560 -450Q650 -450 650 -400Q650 -372 590 -372H250',down:'M250 -372Q190 -372 190 -300Q190 -196 300 -186H470',jet:'M470 -178Q560 -170 640 -110H1010'
}

function drawing(name){
  const blade=o=>`<path d="M${o*14} -48L${o*72} -70Q${o*66} -128 ${o*30} -172L${o*20} -${tip}H0V-48Z" fill="#aeb9bf" stroke="#39454c"/>`
  return `<svg class="engineDrawing" viewBox="-520 -590 1640 965" role="img" aria-label="${name}">
${defs}<rect x="-3000" y="-2200" width="7000" height="4600" fill="#eef2f4"/>
${part('intake',mirror(`<path d="M-250 -186Q-130 -180 -92 -140L-62 -190L-62 -262H-78V-206Q-150 -206 -250 -206Z" ${iron}/><path d="M62 -262H78V-206Q112 -206 146 -196Q104 -180 92 -140L62 -190Z" ${iron}/>`))}
${part('chamber',mirror(`<path d="M-36 -262V-340Q-36 -${outer+12} 74 -${outer+12}H596Q690 -${outer+12} 690 -395Q690 -318 596 -318H262Q246 -318 246 -300Q246 -222 330 -222H420V-134H318Q172 -140 172 -300V-404H84Q36 -404 36 -340V-262Z" ${iron}/><path data-press="up" d="M-26 -256V-340Q-26 -${outer+2} 74 -${outer+2}H596Q680 -${outer+2} 680 -395Q680 -328 596 -328H258Q236 -328 236 -300Q236 -212 330 -212H420V-144H318Q182 -150 182 -300V-414H84Q26 -414 26 -340V-256Z"/>`))}
${part('flame',mirror(`<path d="M590 -418H262Q196 -414 196 -300Q196 -156 318 -152H420V-204H330Q226 -206 226 -300Q230 -338 262 -338H590Z" fill="#f7e3c8" stroke="#6d5320" stroke-width="4"/><path data-press="hot" d="M250 -412Q202 -408 202 -300Q202 -160 318 -156H420V-200H330Q220 -204 220 -300Q222 -344 262 -344H330V-412Z"/><path d="M329 -412H586V-344H329Z" fill="url(#seWarm)"/><path data-fire="" fill="url(#seFlame)"/>`))}
${part('burner',mirror(`${pipe('M760 -378H600',9,colours.fuel)}<path d="M604 -390H584L574 -378L584 -366H604Z" ${brass}/>${flow('fuel','M760 -378H604','smoke thin',14)}`))}
${part('stator',mirror(`<path d="M392 -210H418V-146H392Z" ${brass}/>`))}
${part('pipe',mirror(`<path d="M420 -222H500Q600 -212 690 -170L980 -150V-136L684 -154Q590 -196 500 -208H420Z" ${iron}/>`)+`<path data-press="exit" d="M470 -204H500Q590 -194 684 -152L980 -134V134L684 152Q590 194 500 204H470Z"/>`)}
${part('cone',`<path d="M476 -140Q600 -120 760 0Q600 120 476 140Z" ${iron}/>`)}
${part('shaft',`<path d="M-140 -22H430V22H-140Z" class="steel" fill="url(#seSteel)"/>`)}
${part('bearings',[-124,232].map(x=>`<path d="M${x-30} -48H${x+30}V48H${x-30}Z" ${iron}/>${[-32,32].map(y=>`<circle cx="${x-12}" cy="${y}" r="9" class="pin"/><circle cx="${x+12}" cy="${y}" r="9" class="pin"/>`).join('')}`).join(''))}
${part('impeller',mirror(blade(1)+blade(-1))+`<path data-at="vanes" fill="none" stroke="#55626a" stroke-width="3"/><path d="M-14 -60H14V60H-14Z" ${iron}/>`)}
${part('turbine',`<path d="M428 -142H456V142H428Z" ${iron}/>${mirror('<path d="M430 -208H454V-142H430Z" fill="#d3a94e" stroke="#6d5320"/>')}<path data-at="blades" stroke="#6d5320" stroke-width="3" fill="none"/>`)}
${part('air',Object.entries(ways).map(([id,d])=>mirror(flow(id,d,id==='front'||id==='rear'||id==='up'?'spent':'live',26))).join(''))}
${part('exhaust',`<g data-at="puffs">${Array.from({length:12},()=>`<circle fill="${colours.hot}"/>`).join('')}</g><path data-at="thrust" fill="#176b5b"/>`)}
<defs><linearGradient id="seWarm"><stop stop-color="#f58a2c"/><stop offset="1" stop-color="#f58a2c" stop-opacity="0"/></linearGradient><linearGradient id="seFlame"><stop stop-color="#ffd76a" stop-opacity=".2"/><stop offset=".55" stop-color="#ffb02e"/><stop offset="1" stop-color="#e2501b"/></linearGradient></defs>
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,stream}=handles(svg),press=[...svg.querySelectorAll('[data-press]')],fires=[...svg.querySelectorAll('[data-fire]')],puffs=[...svg.querySelector('[data-at=puffs]').children]
  return function draw(s,time){
    const {ratio,exit,fuel}=s.now,glow=clamp((exit-500)/600)
    for(const el of press)el.setAttribute('fill',el.dataset.press==='up'?mix(colours.cold,'#5f9bc7',clamp((ratio-1)/3)):mix('#f3d9b8',el.dataset.press==='hot'?'#f58a2c':'#f3a868',glow))
    // Edges of the vanes and blades pass by on the side that faces us.
    let vanes='',blades=''
    for(let i=0;i<14;i++){
      const a=s.turn+i*TAU/14
      if(Math.cos(a)<=0)continue
      const v=Math.sin(a);vanes+=`M-20 ${n(-tip*v)}H20M-66 ${n(-100*v)}L-24 ${n(-170*v)}M66 ${n(-100*v)}L24 ${n(-170*v)}`;blades+=`M430 ${n(-205*v)}H454`
    }
    set('vanes',{d:vanes});set('blades',{d:blades})
    fires.forEach((el,i)=>{const w=Math.sin(time*11+i)*8,x=572-(190+110*fuel/.4);el.setAttribute('d',`M572 -378Q520 ${n(-408-w*.4)} ${n(x+90)} ${n(-402+w*.4)}Q${n(x+30)} ${n(-394-w)} ${n(x)} ${n(-378+w)}Q${n(x+30)} ${n(-358+w*.6)} ${n(x+90)} ${n(-354-w*.4)}Q520 ${n(-348+w*.4)} 572 -378Z`)})
    puffs.forEach((el,i)=>{const u=(time*.9+i/12)%1;el.setAttribute('cx',n(985+u*300));el.setAttribute('cy',n(Math.sin(i*2.400)*90*(1+u*.4)));el.setAttribute('r',n(22+u*38));el.setAttribute('opacity',n((1-u)*.4*s.share))})
    const long=60+300*s.now.thrust/3.800
    set('thrust',{d:`M-300 -14H${n(-300-long*.4)}V-34L${n(-350-long*.4)} 0L${n(-300-long*.4)} 34V14H-300Z`})
    stream(s.flow);return {}
  }
}
/** The engine on its stand. throttle is the wanted speed in per cent. */
export function create(){
  const s={turn:0,throttle:100,share:1,now:cycle(1),trace:[],flow:{fuel:0,...Object.fromEntries(Object.keys(ways).map(k=>[k,0]))}}
  // Pressure on the way through: up in the impeller, level through the fire, down in the turbine and the pipe.
  const along=x=>{const p=s.now.ratio*air,mid=air*(s.now.exit/s.now.before)**4.300*s.now.ratio*.95;return x<.12?air:x<.32?air+(p-air)*(x-.12)/.2:x<.68?p*(1-.05*(x-.32)/.36):x<.78?p*.95+(Math.max(mid,air*1.050)-p*.95)*(x-.68)/.1:Math.max(mid,air*1.050)+(air-Math.max(mid,air*1.050))*(x-.78)/.22}
  function step(by){
    // The speed follows the throttle within a few rounds here. In the real engine it took many seconds.
    s.share+=(s.throttle/100-s.share)*(1-Math.exp(-by/5));s.now=cycle(s.share)
    if(s.turn+by>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=(s.turn+by)%TAU;s.trace.push([s.turn/TAU,along(s.turn/TAU)])
    for(const k in s.flow)s.flow[k]+=by*(k==='jet'?170:k==='fuel'?20:80)*(k==='fuel'?s.now.fuel*4:s.share)
  }
  const go=way=>{for(;way>1e-6;){const by=Math.min(way,.05);step(by);way-=by}}
  go(TAU-1e-4)
  return {state:s,run(seconds){go(Math.min(seconds*top*s.share/60*TAU,TAU))},turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
const whole=[300,-30,1700],heart=[60,-190,820],fire=[430,-300,760],back=[620,0,960],parts=[
  ['intake',[-190,-196],'Air intake','Lufteinlass','Air streams in from the front and from behind.','Luft strömt von vorn und von hinten ein.'],
  ['impeller',[0,-150],'Impeller','Verdichterrad','A disc with 29 vanes on both sides, 48 centimetres wide. It flings the air outwards and presses it together.','Eine Scheibe mit 29 Schaufeln auf beiden Seiten, 48 Zentimeter groß. Sie schleudert die Luft nach außen und verdichtet sie.'],
  ['chamber',[330,-476],'Outer casing','Außenmantel','Ten such chambers stand in a circle. You see two of them.','Zehn solche Kammern stehen im Kreis. Zwei davon sehen Sie.'],
  ['flame',[330,-400],'Flame tube','Flammrohr','The air turns round and flows back through the fire. That kept the engine short.','Die Luft kehrt um und strömt durch das Feuer zurück. So blieb das Triebwerk kurz.'],
  ['burner',[720,-378],'Burner','Brenner','Sprays the fuel.','Zerstäubt den Kraftstoff.'],
  ['stator',[405,-240],'Guide blades','Leitschaufeln','Aim the hot gas at the turbine.','Richten das heiße Gas auf die Turbine.'],
  ['turbine',[442,-178],'Turbine','Turbine','72 blades in the hot gas. All their work goes into the impeller.','72 Schaufeln im heißen Gas. Ihre ganze Arbeit treibt das Verdichterrad.'],
  ['shaft',[330,0],'Shaft','Welle','Joins turbine and impeller. This is the only moving part.','Verbindet Turbine und Verdichterrad. Das ist das einzige bewegte Teil.'],
  ['bearings',[-124,0],'Bearings','Lager','Carry the shaft at 275 turns a second.','Tragen die Welle bei 275 Umdrehungen pro Sekunde.'],
  ['cone',[590,40],'Cone','Kegel','Leads the gas together.','Führt das Gas zusammen.'],
  ['pipe',[830,-156],'Jet pipe','Schubrohr','Narrows, so that the gas shoots out fast.','Wird enger, damit das Gas schnell hinausschießt.'],
  ['air',[60,-450],'Air and gas','Luft und Gas','Blue is air, red is hot gas.','Blau ist Luft, rot ist heißes Gas.'],
  ['exhaust',[-360,0],'Thrust','Schub','The gas flies backwards and pushes the engine forwards. The arrow grows with the thrust.','Das Gas fliegt nach hinten und schiebt das Triebwerk nach vorn. Der Pfeil wächst mit dem Schub.']
]
const tour=[
  [whole,[],1/1024,'Flying without a propeller','Fliegen ohne Propeller','Frank Whittle patented his idea in 1930, as a young officer of the air force. In 1937 his first engine ran. This is the W.1, which carried a British aircraft into the air in May 1941. You see it about a thousand times slower.','Frank Whittle ließ seine Idee 1930 patentieren, als junger Offizier der Luftwaffe. 1937 lief sein erstes Triebwerk. Dies ist das W.1, das im Mai 1941 ein britisches Flugzeug in die Luft brachte. Sie sehen es rund tausendmal langsamer.'],
  [heart,['intake','impeller','air'],1/2048,'1 · Suck and squeeze','1 · Ansaugen und verdichten','The impeller flings the air outwards. Its pressure rises to more than three times that outside.','Das Rad schleudert die Luft nach außen. Ihr Druck steigt auf mehr als das Dreifache.'],
  [fire,['flame','burner','chamber'],1/2048,'2 · Burn','2 · Verbrennen','Fuel burns all the time, not in strokes. The gas grows hot and wants to spread. Keeping such a fire alight was Whittle’s hardest problem.','Der Kraftstoff brennt ständig, nicht in Takten. Das Gas wird heiß und will sich ausdehnen. Ein solches Feuer am Brennen zu halten, war Whittles schwerstes Problem.'],
  [fire,['turbine','stator','shaft'],1/2048,'3 · Pay for the squeezing','3 · Das Verdichten bezahlen','The gas first drives the turbine, and this turns the impeller at the other end of the shaft.','Das Gas treibt zuerst die Turbine, und die dreht das Verdichterrad am anderen Ende der Welle.'],
  [back,['pipe','exhaust','cone'],1/1024,'4 · Blow','4 · Ausstoßen','What is left shoots out at the back and pushes the aircraft on. Move the throttle: thrust falls much faster than speed.','Was übrig ist, schießt hinten hinaus und schiebt das Flugzeug an. Bewegen Sie den Schubhebel: Der Schub sinkt viel schneller als die Drehzahl.'],
  [whole,[],1/1024,'5 · What came of it','5 · Was daraus wurde','Hans von Ohain had flown a jet engine in Germany in August 1939. After the war jets shrank the world. Today’s engines work in the same four steps.','Hans von Ohain hatte in Deutschland schon im August 1939 ein Strahltriebwerk in der Luft. Nach dem Krieg ließen Düsenflugzeuge die Welt schrumpfen. Auch heutige Triebwerke arbeiten in denselben vier Schritten.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-420 -530 1540 962',speed:1/1024,pulse:speed=>clamp(speed*1024,.25,1.500),
  speeds:[[1/4096,'1/4096 speed','1/4096 Tempo'],[1/2048,'1/2048 speed','1/2048 Tempo'],[1/1024,'1/1024 speed','1/1024 Tempo'],[1/512,'1/512 speed','1/512 Tempo']],
  load:{key:'throttle',least:40,max:100,unit:' %',label:['Throttle','Schubhebel']},
  key:[[colours.cold,'Air','Luft'],[colours.press,'Pressed air','Verdichtete Luft'],[colours.fire,'Fire','Feuer'],[colours.hot,'Hot gas','Heißes Gas'],[colours.fuel,'Fuel','Kraftstoff']],
  phrase:s=>s.throttle/100>s.share+.02?['The engine speeds up','Das Triebwerk dreht hoch']:s.throttle/100<s.share-.02?['The engine slows down','Das Triebwerk wird langsamer']:['Suck, squeeze, burn, blow: all at once','Ansaugen, verdichten, verbrennen, ausstoßen: alles zugleich'],
  gauges:[
    [['Speed','Drehzahl'],['turns a minute','Umdrehungen/min'],s=>Math.round(s.share*top/50)*50,0],[['Thrust','Schub'],'kN',s=>s.now.thrust,2],[['Pressure behind the impeller','Druck hinter dem Rad'],'bar',s=>s.now.ratio*air,1],
    [['Gas before the turbine','Gas vor der Turbine'],'°C',s=>Math.round((s.now.before-273)/10)*10,0],[['Rim of the impeller','Rand des Rads'],['metres a second','Meter/Sekunde'],s=>s.share*top/60*TAU*tip/1000,0]
  ],
  chart:{highest:4,open:true,marks:[[0,'0'],[1,'1',['pressure of the air','Luftdruck']],[2,'2'],[3,'3'],[4,'4']],words:[['intake','Einlass'],['jet','Strahl']],about:['Pressure on the way through the engine: up in the impeller, level through the fire, down in turbine and jet pipe.','Druck auf dem Weg durch das Triebwerk: hoch im Verdichterrad, gleich im Feuer, hinab in Turbine und Schubrohr.']},
  intro:['Frank Whittle, Rugby and Lutterworth, first run in 1937, first flight in 1941.','Frank Whittle, Rugby und Lutterworth, erster Lauf 1937, erster Flug 1941.'],
  note:['Drawn for MapHistory. The impeller with 29 vanes on two sides, ten chambers with reversed flow, the turbine with 72 blades and 850 pounds of thrust at 16,500 turns a minute are Whittle’s own figures and those of the National Air and Space Museum. The first engine of 1937 had a single chamber. Casing, pipes and bearings are simplified and their sizes estimated. Pressures and heat are calculated with a simple model, not measured.','Gezeichnet für MapHistory. Das Verdichterrad mit 29 Schaufeln auf zwei Seiten, zehn Kammern mit Umkehrströmung, die Turbine mit 72 Schaufeln und 850 Pfund Schub bei 16.500 Umdrehungen pro Minute sind Angaben von Whittle selbst und vom National Air and Space Museum. Das erste Triebwerk von 1937 hatte eine einzige Kammer. Gehäuse, Rohre und Lager sind vereinfacht, ihre Maße geschätzt. Drücke und Temperaturen sind mit einem einfachen Modell berechnet, nicht gemessen.'],
  links:[['Whittle: The early history of the jet','https://commons.princeton.edu/motorcycledesign/wp-content/uploads/sites/70/2019/08/whittle.pdf'],['National Air and Space Museum: W.1X','https://www.si.edu/object/nasm_A19500082000']],
  more:['About the invention','Zur Erfindung']
}
