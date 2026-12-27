import {TAU,brass,brick,clamp,cut,defs,degrees,flow,handles,iron,part,pipe,wood} from './kit.js'

// Otis's safety elevator in a warehouse of five floors, cut open. One unit is 2.5 centimetres, and the lowest floor is at y 0. One round of the model is one trip up and down.
const g=9.810,floor=3.200,floors=4,unit=40,car=600,within=(f,a,b)=>clamp((f-a)/(b-a))
export const pace=.2,trip=2*floors*floor/pace/.88
/** Height of the platform in metres at a share of the round. */
export const heightAt=f=>floors*floor*(f<.5?within(f,.03,.47):1-within(f,.53,.97))
const tooth=.1,wake=.06
const colours={rope:'#8a6a3f',spring:'#b9472e',steam:'#ee8650',wood:'#b38755'},shaft=84,drum=[250,-572]

function drawing(name){
  const rail=x=>`<path d="M${x-7} -590H${x+7}V20H${x-7}Z" ${wood}/><path d="${Array.from({length:150},(_,i)=>`M${x<0?x+7:x-7} ${-590+i*4}l${x<0?5:-5} 0l${x<0?-5:5} 3.500Z`).join('')}" fill="#39454c"/>`
  const people=(x,y,i)=>`<g data-man="${i}" transform="translate(${x} ${y})"><circle cy="-62" r="5.500" fill="#4d5a61"/><path d="M-7 -54Q0 -58 7 -54L9 -28H5L5 0H0.500V-24H-0.500V0H-5L-5 -28H-9Z" fill="${['#5b6d77','#7a5a48','#4d6b5e','#6b5a78','#7a6b48','#566a86'][i]}"/></g>`
  return `<svg class="engineDrawing" viewBox="-600 -650 1160 683" role="img" aria-label="${name}">
${defs}<rect x="-2500" y="-1800" width="5000" height="3800" fill="#eef1f0"/>
<g class="house"><path d="M-330 -620H-${shaft+22}V20H-330Z" fill="#f2e9da"/><path d="M${shaft+22} -620H420V20H${shaft+22}Z" fill="#f2e9da"/><path d="M-346 -650H436V-620H-346ZM-346 -620H-330V20H-346ZM420 -620H436V20H420Z" ${brick}/><path d="M-2500 20H2500V2000H-2500Z" fill="#cbbba0"/>${[0,1,2,3,4].map(i=>`<path d="M-330 ${-i*128}H-${shaft+22}V${8-i*128}H-330ZM${shaft+22} ${-i*128}H420V${8-i*128}H${shaft+22}Z" ${wood}/>`).join('')}${[[-300,0],[-262,0],[-281,-34],[-290,-256],[170,-128],[208,-128],[330,-384],[-240,-384]].map(([x,y])=>`<path d="M${x} ${y-32}h34v32h-34Z" fill="#c9a26c" stroke="#7a5630"/>`).join('')}</g>
${part('rails',rail(-shaft)+rail(shaft))}
${part('sheave',`<path d="M-30 -616H${drum[0]+20}V-606H-30Z" ${iron}/><circle cx="8" cy="-594" r="12" ${brass}/>`)}
${part('drum',`<path d="M${drum[0]-44} ${drum[1]+44}H${drum[0]+120}V${drum[1]+52}H${drum[0]-44}Z" ${iron}/><g transform="translate(${drum})"><g data-at="drum"><circle r="34" ${wood}/><path d="M-30 0H30M0 -30V30" stroke="#7a5630" stroke-width="5"/><circle r="6" class="pin"/></g></g>`)}
${part('engine',`<path d="M${drum[0]+64} ${drum[1]+4}H${drum[0]+108}V${drum[1]+44}H${drum[0]+64}Z" ${cut}/><path d="M${drum[0]+69} ${drum[1]+9}H${drum[0]+103}V${drum[1]+39}H${drum[0]+69}Z" fill="${colours.steam}"/><path data-at="piston" ${iron}/><path data-at="rod" stroke="#5f6d75" stroke-width="5"/>${pipe(`M${drum[0]+100} ${drum[1]+4}V-600H470`,6,colours.steam)}${flow('steam',`M470 -600H${drum[0]+100}V${drum[1]+8}`,'live thin',10)}`)}
${part('rope','<path data-at="rope" fill="none" stroke="'+colours.rope+'" stroke-width="4.500"/><path data-at="end" fill="none" stroke="'+colours.rope+'" stroke-width="4.500"/>')}
<g data-at="car">
${part('platform',`<path d="M-72 -4H72V6H-72Z" ${wood}/><path d="M-72 -96H-66V-4H-72ZM66 -96H72V-4H66ZM-72 -102H72V-94H-72Z" ${iron}/>`)}
${part('load',[-48,-29,-10,10,29,48].map((x,i)=>people(x,-4,i)).join(''))}
${part('spring',`<path data-at="spring" fill="none" stroke="${colours.spring}" stroke-width="6" stroke-linecap="round"/><path data-at="spring2" fill="none" stroke="${colours.spring}" stroke-width="4" stroke-linecap="round"/><path data-at="hook" stroke="#39454c" stroke-width="4"/>`)}
${part('dogs',`<path data-at="dogLeft" ${brass}/><path data-at="dogRight" ${brass}/>`)}
</g>
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,move,stream}=handles(svg),men=[...svg.querySelectorAll('[data-man]')]
  return function draw(s){
    const y=-s.height*unit,up=1-s.open
    move('car',0,y)
    // The weight on the rope bends the spring like a bow. Without the rope it is straight, and its ends push out the two teeth.
    const bend=22*up,reach=64+10*s.open,top=-112
    set('spring',{d:`M${n(-reach)} ${n(top+6)}Q0 ${n(top+6-2*bend)} ${n(reach)} ${n(top+6)}`});set('spring2',{d:`M${n(-reach*.6)} ${n(top+8-bend*.2)}Q0 ${n(top+11-1.700*bend)} ${n(reach*.6)} ${n(top+8-bend*.2)}`})
    set('hook',{d:`M0 ${n(top+6-bend)}V${n(top-6-bend)}`})
    for(const o of [-1,1])set(o<0?'dogLeft':'dogRight',{d:`M${n(o*(reach-4))} ${top}H${n(o*(reach+7))}L${n(o*(reach+12))} ${top+9}H${n(o*(reach-4))}Z`})
    const hook=y+top-6-bend
    if(s.cut)set('rope',{d:`M8 -606Q-4 -606 -4 -594V-570M8 -606L${drum[0]} ${drum[1]-34}`}),set('end',{d:`M0 ${n(hook)}Q5 ${n(hook-14)} -3 ${n(hook-24)}`})
    else set('rope',{d:`M0 ${n(hook)}V-594Q0 -606 8 -606L${drum[0]} ${drum[1]-34}`}),set('end',{d:'M0 -600'})
    const a=s.wound*unit/34;set('drum',{transform:`rotate(${n(degrees(a))})`})
    const px=16*Math.cos(a*3)
    set('piston',{d:`M${n(drum[0]+84+px*.8)} ${drum[1]+9}h5v30h-5Z`});set('rod',{d:`M${n(drum[0]+30*Math.cos(a*3)*.5)} ${n(drum[1]+16*Math.sin(a*3))}L${n(drum[0]+84+px*.8)} ${drum[1]+24}`})
    men.forEach((el,i)=>el.setAttribute('opacity',i<s.people?1:0))
    stream({steam:s.flow.steam},{steam:s.moving?1:0})
    return {spring:[0,y+top-bend-2],dogs:[-reach-8,y+top-10],car:[60,y+1],load:[-48,y-44]}
  }
}
/** The elevator on its trips. cutRope breaks the rope, or ties a new one. */
export const cutRope=s=>{
  if(s.cut){s.cut=false;s.rejoin=true}
  else{s.cut=true;s.since=0;s.from=s.height;s.speed=0;s.fell=0}
}
export function create(){
  const s={turn:0,people:3,height:0,cut:false,open:0,speed:0,fell:0,since:0,from:0,wound:0,moving:false,trace:[],flow:{steam:0}}
  function step(dt){
    if(s.cut){
      s.since+=dt;s.moving=false
      // The spring needs a moment. Then the teeth catch the next notch and hold.
      if(s.since<4){
        const notch=(Math.floor((s.from-g*wake**2/2)/tooth))*tooth
        s.open=clamp(s.since/wake)
        s.height=Math.max(0,s.from-g*s.since**2/2,notch);s.fell=s.from-s.height
      }
      return
    }
    if(s.rejoin){
      // A new rope lifts the platform the few centimetres back.
      s.open=Math.max(0,s.open-dt*2);const back=heightAt(s.turn/TAU)
      s.height+=clamp(back-s.height,-dt*.1,dt*.1)
      if(s.open===0&&Math.abs(back-s.height)<1e-6)s.rejoin=false
      return
    }
    const next=s.turn+dt/trip*TAU
    if(next>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=next%TAU
    const was=s.height
    s.height=heightAt(s.turn/TAU);s.moving=s.height!==was;s.speed=(s.height-was)/dt;s.wound=s.height
    s.flow.steam+=s.moving?dt*30:0;s.trace.push([s.turn/TAU,s.height])
  }
  const run=seconds=>{for(;seconds>1e-6;){const by=Math.min(seconds,s.cut&&s.since<1?.004:.1);step(by);seconds-=by}}
  run(trip-.05)
  return {state:s,run,turnTo(turn){
    s.cut=s.rejoin=false;s.open=0
    run(((turn-s.turn)%TAU+TAU)%TAU/TAU*trip)
  }}
}
const load=s=>car+s.people*75,whole=[-20,-308,1160],follow=[0,-300,420],parts=[
  ['spring',({spring})=>spring,'Wagon spring','Wagenfeder','The rope holds the platform by this spring. The weight keeps it bent like a bow.','An dieser Feder hängt die Plattform am Seil. Das Gewicht hält sie krumm wie einen Bogen.'],
  ['dogs',({dogs})=>dogs,'Iron teeth','Eisenzähne','The spring draws them in. When it straightens, they shoot out into the rails.','Die Feder hält sie zurück. Wird sie gerade, schießen sie in die Schienen.'],
  ['rails',[-shaft,-540],'Notched rails','Gezahnte Schienen','Guide the platform and give the teeth a hold at any height.','Führen die Plattform und geben den Zähnen in jeder Höhe Halt.'],
  ['rope',[60,-598],'Rope','Seil','Of hemp. When it broke, a hoist without a brake fell.','Aus Hanf. Riss es, stürzte ein Aufzug ohne Bremse ab.'],
  ['platform',({car})=>car,'Platform','Plattform','Open at the sides, first for goods, soon for people.','An den Seiten offen, erst für Waren, bald für Menschen.'],
  ['load',({load})=>load,'People','Menschen','Choose with the slider how many ride along.','Mit dem Regler bestimmen Sie, wie viele mitfahren.'],
  ['sheave',[-20,-611],'Pulley','Umlenkrolle','Leads the rope to the winch.','Führt das Seil zur Winde.'],
  ['drum',[drum[0]-30,drum[1]+30],'Winch','Winde','Winds the rope up.','Wickelt das Seil auf.'],
  ['engine',[drum[0]+118,drum[1]+24],'Steam engine','Dampfmaschine','Drives the winch.','Treibt die Winde an.']
]
const tour=[
  [whole,[],2,'All safe, gentlemen','Alles sicher, meine Herren','Hoists were old, and so was the fear that the rope would break. In New York Elisha Otis stood on his platform high above the crowd in 1854 and had the rope cut. It stayed where it was.','Aufzüge waren alt, und ebenso die Angst, dass das Seil reißt. 1854 stand Elisha Otis in New York auf seiner Plattform hoch über der Menge und ließ das Seil durchschlagen. Sie blieb, wo sie war.'],
  [follow,['spring','dogs','rope'],.5,'1 · A bent spring','1 · Eine gespannte Feder','The platform hangs from a wagon spring. Its own weight bends the spring, and this holds the two iron teeth away from the rails.','Die Plattform hängt an einer Wagenfeder. Ihr eigenes Gewicht biegt die Feder, und das hält die beiden Eisenzähne von den Schienen fern.',.26],
  [follow,['spring','dogs','rails'],.0625,'2 · The rope breaks','2 · Das Seil reißt','Without the pull of the rope the spring snaps straight. It drives the teeth into the notches. The platform drops only a few centimetres.','Ohne den Zug des Seils schnellt die Feder gerade. Sie treibt die Zähne in die Kerben. Die Plattform sackt nur ein paar Zentimeter ab.',s=>{if(!s.cut)cutRope(s)}],
  [whole,['engine','drum','sheave','rope'],2,'3 · A new rope','3 · Ein neues Seil','With a new rope the weight bends the spring again, the teeth let go, and the steam engine winds on. Cut the rope yourself with the button.','Mit einem neuen Seil biegt das Gewicht die Feder wieder, die Zähne lassen los, und die Dampfmaschine zieht weiter. Kappen Sie das Seil mit dem Knopf selbst.',s=>{if(s.cut)cutRope(s)}],
  [whole,[],2,'4 · What it changed','4 · Was er veränderte','Nobody had liked to climb above the fifth floor. With a lift one could trust, houses grew into skyscrapers, and the top floors became the dearest.','Über den fünften Stock stieg niemand gern. Mit einem Aufzug, dem man trauen konnte, wuchsen Häuser zu Wolkenkratzern, und die obersten Stockwerke wurden die teuersten.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-345 -640 790 494',speed:2,pulse:speed=>speed,shown:1.900,
  speeds:[[.0625,'1/16 speed','1/16 Tempo'],[.5,'1/2 speed','1/2 Tempo'],[1,'Real speed','Echtes Tempo'],[2,'Twice as fast','Doppelt so schnell'],[8,'8 times faster','8-fach']],
  hand:['Move it by hand','Von Hand bewegen'],act:['Cut or mend the rope','Seil kappen oder flicken',cutRope],
  load:{key:'people',max:6,label:['People on the platform','Menschen auf der Plattform']},
  key:[[colours.rope,'Rope','Seil'],[colours.spring,'Spring','Feder'],[colours.steam,'Steam','Dampf']],
  phrase:s=>s.cut?s.open<1?['The rope is cut!','Das Seil ist durch!']:['The teeth hold the platform','Die Zähne halten die Plattform']:s.rejoin?['A new rope bends the spring again','Ein neues Seil spannt die Feder wieder']:!s.moving?['Waiting at the floor','Halt im Stockwerk']:s.speed>0?['Going up','Aufwärts']:['Going down','Abwärts'],
  gauges:[
    [['Height','Höhe'],'m',s=>s.height,1],[['Speed','Tempo'],['metres a minute','Meter pro Minute'],s=>s.moving?pace*60:0,0],[['Weight','Gewicht'],'kg',load,0],
    [['Pull on the rope','Zug am Seil'],'kN',s=>s.cut?0:load(s)*g/1000,1],[['Drop after the cut','Sturz nach dem Schnitt'],'cm',s=>s.fell*100,0]
  ],
  chart:{highest:14,open:true,unit:'m',marks:[[0,'0'],[6.400,'6'],[12.800,'13']],words:[['start','Beginn'],['one trip','eine Fahrt']],about:['Height of the platform on its way up and down.','Höhe der Plattform auf dem Weg hinauf und hinab.']},
  intro:['Elisha Graves Otis, Yonkers near New York, 1853. His brake made lifts safe.','Elisha Graves Otis, Yonkers bei New York, 1853. Seine Bremse machte Aufzüge sicher.'],
  note:['Drawn for MapHistory. The wagon spring above the platform, the two iron teeth and the notched rails follow a history of the invention in American Heritage. The sources give 1853 or 1854 for the show in New York. The house, all sizes and weights and the pace of 12 metres a minute are assumed. The drop is calculated: a free fall for the six hundredths of a second that the spring is given here, then on to the next notch.','Gezeichnet für MapHistory. Die Wagenfeder über der Plattform, die zwei Eisenzähne und die gezahnten Schienen folgen einer Geschichte der Erfindung in American Heritage. Für die Vorführung in New York nennen die Quellen 1853 oder 1854. Das Haus, alle Maße und Gewichte und das Tempo von 12 Metern pro Minute sind angenommen. Der Sturz ist berechnet: freier Fall in den sechs Hundertstelsekunden, die die Feder hier braucht, dann weiter bis zur nächsten Kerbe.'],
  links:[['American Heritage: All safe, gentlemen','https://www.americanheritage.com/all-safe-gentlemen-all-safe']],
  more:['About the invention','Zur Erfindung']
}
