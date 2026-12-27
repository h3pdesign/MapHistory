import {TAU,brass,cut,defs,degrees,gear,handles,iron,part,wood} from './kit.js'

// The clock of Huygens seen from the front with its dial taken off. One unit is a millimetre, and the verge is at 0,0. One round of the model is one swing of the pendulum to and fro.
const g=9810,swing=.42,teeth=25,ratio=12,wheel=50,leaf=4.6,step=wheel+leaf+.6
const centre={contrate:[0,150],middle:[0,150+step],great:[0,150+2*step]},hang=-34,dial=[250,96]
/** Seconds for one swing to and fro of a pendulum of a length. Wide swings take a little longer. */
export const period=length=>TAU*Math.sqrt(length/g)*(1+swing**2/16)
const right=g/(TAU*(1+swing**2/16))**2
/** Teeth of the crown wheel that have passed after some swings. It is pushed on as the pendulum passes the middle, and pressed back a little at each end. */
export const passed=turn=>turn/TAU+.6*Math.sin(2*turn)/TAU
const colours={brass:'#d9b45c',steel:'#8d999f',weight:'#7d8a92',wood:'#b38755'}
const toothed=(name,[x,y],r,n)=>`<g data-at="${name}"><path d="${gear(r,n)}" ${brass}/><circle r="${r*.76}" fill="#f4ecdc" stroke="#6d5320" stroke-width=".8"/>${[0,45,90,135].map(a=>`<path d="M-3 -${r*.77}H3V${r*.77}H-3Z" ${brass} transform="rotate(${a})"/>`).join('')}<circle r="9" ${brass}/><path d="${gear(leaf,6)}" fill="#8d999f" stroke="#39454c" stroke-width=".8"/></g>`

function drawing(name){
  const marks=Array.from({length:12},(_,i)=>`<path d="M0 -54V-${i%3?60:64}" stroke="#2c3438" stroke-width="${i%3?2:4}" transform="rotate(${i*30})"/>`).join('')
  const put=(id,at)=>`<g transform="translate(${at})">${toothed(id,at,wheel,72)}</g>`
  return `<svg class="engineDrawing" viewBox="-310 -70 800 471" role="img" aria-label="${name}">
${defs}<rect x="-1500" y="-900" width="3200" height="2400" fill="#f3efe6"/>
<g class="house"><path d="M-104 -60H104V398H-104Z" fill="#e7dac3" stroke="#7a5630" stroke-width="7"/></g>
${part('weight',`<path data-at="rope" stroke="#6b5b48" stroke-width="2.500" fill="none"/><g data-at="load"><path d="M-14 0H14V60Q14 66 8 66H-8Q-14 66 -14 60Z" ${iron}/></g><g data-at="counter"><circle r="8" ${iron}/></g>`)}
${part('great',put('great',centre.great)+`<circle cx="0" cy="${centre.great[1]}" r="24" ${wood}/><circle cx="0" cy="${centre.great[1]}" r="6" class="pin"/>`)}
${part('middle',put('middle',centre.middle))}
${part('contrate',put('contrate',centre.contrate))}
${part('crown',`<path d="M-2.500 30H2.500V104H-2.500Z" ${iron}/><path data-at="leaves" d="M-6 92H6V108H-6Z" fill="#8d999f" stroke="#39454c"/><path data-at="back" fill="#a58235" stroke="#6d5320" stroke-width=".7"/><path d="M-36 26H36V36H-36Z" ${brass}/><path data-at="front" fill="${colours.brass}" stroke="#6d5320" stroke-width=".7"/>`)}
${part('verge',`<g data-at="verge"><path d="M-2 0L-15 11L-12.500 14L2 3Z" fill="#5f6d75" stroke="#2c3438"/><path d="M2 0L15 11L12.500 14L-2 3Z" fill="#c5ced3" stroke="#2c3438"/><circle r="4.500" class="pin"/></g>`)}
${part('cheeks',`<path d="M-26 ${hang-14}H26V${hang-6}H-26Z" ${iron}/><path d="M-1 ${hang-6}Q-2 ${hang+10} -13 ${hang+20}L-17 ${hang+16}V${hang-6}ZM1 ${hang-6}Q2 ${hang+10} 13 ${hang+20}L17 ${hang+16}V${hang-6}Z" ${brass}/>`)}
${part('crutch',`<g data-at="crutch"><path d="M0 0V58M-6 58H6" stroke="#39454c" stroke-width="3" fill="none"/></g>`)}
${part('pendulum',`<path data-at="rod" fill="none" stroke="#39454c" stroke-width="2.600"/><g data-at="bob"><circle r="15" ${brass}/><circle r="5" class="pin"/></g>`)}
${part('dial',`<circle cx="${dial[0]}" cy="${dial[1]}" r="84" ${wood}/><circle cx="${dial[0]}" cy="${dial[1]}" r="72" fill="#fbf7ec" stroke="#6d5320" stroke-width="2"/><g transform="translate(${dial})">${marks}<path data-at="hour" d="M-3 8L-2 -36L0 -40L2 -36L3 8Z" fill="#2c3438"/><path data-at="minute" d="M-2.500 10L-1.500 -56L0 -60L1.500 -56L2.500 10Z" fill="#2c3438"/><circle r="4" class="pin"/></g>`)}
${part('drive',`<path d="M8 ${centre.middle[1]}H${dial[0]-70}V${dial[1]+60}" fill="none" stroke="#6d5320" stroke-width="2" stroke-dasharray="5 5"/>`)}
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,move}=handles(svg)
  // Teeth of the crown wheel stand up. We see it from the side: those in front go left, those behind go right.
  const crown=(turn,front)=>{
    let d=''
    for(let i=0;i<teeth;i++){
      const a=turn+i*TAU/teeth,near=Math.cos(a)>=0
      if(near!==front)continue
      const x=-35*Math.sin(a),w=3.600*Math.abs(Math.cos(a))+.6,lean=front?-1:1
      d+=`M${n(x-w)} 27L${n(x+lean*w)} 11L${n(x+w)} 27Z`
    }
    return d||'M0 0Z'
  }
  return function draw(s){
    const angle=swing*Math.sin(s.turn),teethOn=s.swings+passed(s.turn),crownTurn=teethOn*TAU/teeth
    set('front',{d:crown(crownTurn,true)});set('back',{d:crown(crownTurn,false)})
    set('leaves',{d:`M-5 92H5V108H-5Z`+[0,1,2,3,4,5].map(i=>crownTurn+i*TAU/6).filter(a=>Math.cos(a)>0).map(a=>`M${n(-5*Math.sin(a))} 92V108`).join('')})
    set('contrate',{transform:`rotate(${n(degrees(crownTurn/ratio))})`});set('middle',{transform:`rotate(${n(-degrees(crownTurn/ratio**2))})`});set('great',{transform:`rotate(${n(degrees(crownTurn/ratio**3))})`})
    set('verge',{transform:`rotate(${n(-degrees(angle))})`});set('crutch',{transform:`rotate(${n(-degrees(angle))})`})
    // The cord lies against a cheek near the end of each swing, so the pendulum gets shorter there.
    const x=Math.sin(angle)*s.length,y=hang+Math.cos(angle)*s.length
    set('rod',{d:`M0 ${hang-4}Q${n(x*.02)} ${hang+12} ${n(x*.13)} ${n(hang+(y-hang)*.14)}L${n(x)} ${n(y)}`});move('bob',x,y)
    set('minute',{transform:`rotate(${n(s.shown/10)})`});set('hour',{transform:`rotate(${n(s.shown/120)})`})
    const low=centre.great[1]+34+(s.shown/43200*150+10)%30,up=centre.great[1]+118-(low-centre.great[1])*.5
    set('rope',{d:`M22 ${centre.great[1]}V${n(low)}M-22 ${centre.great[1]}V${n(up)}M-24 ${centre.great[1]}A24 24 0 0 1 24 ${centre.great[1]}`})
    move('load',22,low);move('counter',-22,up)
    return {bob:[x,y],load:[22,low+34]}
  }
}
export function create(){
  const s={turn:0,swings:0,length:Math.round(right),shown:36600,gone:0,trace:[]}
  function go(way){
    for(;way>1e-6;){
      const by=Math.min(way,.06)
      if(s.turn+by>=TAU){s.swings++;s.last=s.trace;s.trace=[]}
      s.turn=(s.turn+by)%TAU
      // The hands count swings and take each for one second.
      s.shown=(s.shown+by/TAU)%43200;s.gone+=by/TAU*period(s.length)
      s.trace.push([s.turn/TAU,30+degrees(swing)*Math.sin(s.turn)])
      way-=by
    }
  }
  go(TAU-.01)
  return {state:s,run(seconds){
    const way=seconds/period(s.length)*TAU
    // A leap of many swings needs no drawing in between.
    if(way>3*TAU){const whole=Math.floor(way/TAU)-1;s.swings+=whole;s.shown=(s.shown+whole)%43200;s.gone+=whole*period(s.length);go(way-whole*TAU)}else go(way)
  },turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
/** Minutes that the clock gains in a day, or loses if below 0. */
export const error=length=>1440*(period(right)/period(length)-1)
const whole=[90,165,800],escape=[0,20,190],parts=[
  ['pendulum',({bob})=>bob,'Pendulum','Pendel','It swings at its own steady pace, which depends on its length and hardly on anything else.','Es schwingt in seinem eigenen gleichmäßigen Takt. Der hängt von der Länge ab und kaum von etwas anderem.'],
  ['cheeks',[22,hang-10],'Curved cheeks','Gebogene Backen','The cord leans against them at the ends. That makes wide swings take as long as small ones. Huygens later found the exact curve, the cycloid.','An den Enden legt sich der Faden an sie an. So dauern weite Schwünge so lang wie kleine. Die genaue Kurve, die Zykloide, fand Huygens später.'],
  ['crutch',[0,58],'Crutch','Gabel','Ties the verge to the pendulum without carrying it.','Verbindet die Spindel mit dem Pendel, ohne es zu tragen.'],
  ['verge',[17,4],'Verge with two pallets','Spindel mit zwei Lappen','One flag stands in front, one behind. They catch the teeth of the crown wheel in turn. This makes the tick and the tock.','Ein Lappen steht vorn, einer hinten. Sie fangen abwechselnd die Zähne des Kronrads. So entstehen Tick und Tack.'],
  ['crown',[-36,31],'Crown wheel','Kronrad','Its teeth stand up like those of a crown. It moves on by one tooth with each swing to and fro.','Seine Zähne stehen hoch wie bei einer Krone. Mit jedem Schwung hin und her rückt es einen Zahn weiter.'],
  ['contrate',[-40,150],'Second wheel','Zweites Rad','Turns once in five minutes in this model.','Dreht sich in diesem Modell einmal in fünf Minuten.'],
  ['middle',[-40,centre.middle[1]],'Hour wheel','Stundenrad','Turns once an hour and carries the minute hand.','Dreht sich einmal pro Stunde und trägt den Minutenzeiger.'],
  ['great',[-40,centre.great[1]],'Great wheel','Großes Rad','The rope pulls it round.','Das Seil zieht es herum.'],
  ['weight',({load})=>load,'Weight','Gewicht','Gives the clock its power. With his endless rope Huygens could wind it up without stopping it.','Gibt der Uhr ihre Kraft. Mit seinem endlosen Seil ließ sie sich aufziehen, ohne stehen zu bleiben.'],
  ['dial',[dial[0]+60,dial[1]-44],'Dial','Zifferblatt','Drawn beside the works. It stands in front of them.','Neben das Werk gezeichnet. Es sitzt davor.'],
  ['drive',[140,centre.middle[1]],'Drive of the hands','Antrieb der Zeiger','The hour wheel turns the hands.','Das Stundenrad dreht die Zeiger.']
]
const tour=[
  [whole,[],1,'A clock that keeps time','Eine Uhr, die richtig geht','Before 1656 good clocks were wrong by about a quarter of an hour a day. Christiaan Huygens let a pendulum set the pace, and the error fell to seconds. You see it at its real speed.','Vor 1656 gingen gute Uhren am Tag rund eine Viertelstunde falsch. Christiaan Huygens ließ ein Pendel den Takt geben, und der Fehler sank auf Sekunden. Sie sehen sie in echtem Tempo.'],
  [escape,['verge','crown'],.25,'1 · Tick and tock','1 · Tick und Tack','The crown wheel wants to spin. One pallet stops a tooth, lets it slip as the pendulum swings, and then the other pallet catches a tooth on the far side.','Das Kronrad will sich drehen. Ein Lappen hält einen Zahn auf und lässt ihn beim Schwingen los, dann fängt der andere Lappen einen Zahn auf der Gegenseite.'],
  [escape,['verge','crown','crutch'],.25,'2 · A small push back','2 · Ein kleiner Stoß zurück','As a tooth slips past, it pushes the pallet. Through the crutch this push keeps the pendulum swinging.','Beim Vorbeigleiten stößt der Zahn den Lappen an. Über die Gabel hält dieser Stoß das Pendel in Schwung.'],
  [[0,80,430],['pendulum','cheeks'],.5,'3 · Length makes time','3 · Länge macht Zeit','A pendulum of about 24 centimetres swings to and fro in one second. Change its length with the slider and watch the error per day.','Ein Pendel von rund 24 Zentimetern schwingt in einer Sekunde hin und her. Ändern Sie die Länge mit dem Regler und sehen Sie auf den Fehler pro Tag.'],
  [whole,['weight','great','middle','contrate','dial','drive'],60,'4 · From weight to hand','4 · Vom Gewicht zum Zeiger','Now sixty times faster. The weight turns the wheels, each twelve times faster than the one before, up to the crown wheel. The hands count the swings.','Jetzt sechzigmal schneller. Das Gewicht dreht die Räder, jedes zwölfmal schneller als das vorige, bis zum Kronrad. Die Zeiger zählen die Schwünge.'],
  [whole,[],1,'5 · What it changed','5 · Was es veränderte','Astronomers could time the stars, and a minute hand made sense at last. Pendulum clocks stayed the best clocks for almost 300 years.','Astronomen konnten Sterne nach der Zeit messen, und ein Minutenzeiger lohnte sich endlich. Pendeluhren blieben fast 300 Jahre lang die besten Uhren.']
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-210 -66 640 400',speed:1,pulse:speed=>speed,
  speeds:[[.25,'1/4 speed','1/4 Tempo'],[.5,'1/2 speed','1/2 Tempo'],[1,'Real speed','Echtes Tempo'],[60,'60 times faster','60-fach'],[600,'600 times faster','600-fach']],
  hand:['Swing by hand','Von Hand schwingen'],
  load:{key:'length',least:150,max:350,unit:' mm',label:['Length of the pendulum','Länge des Pendels']},
  key:[[colours.brass,'Brass wheels','Messingräder'],[colours.steel,'Iron','Eisen'],[colours.wood,'Wood','Holz']],
  phrase:s=>{const wrong=error(s.length);return Math.abs(wrong)<3?(s.turn%Math.PI<Math.PI/2?['Tick','Tick']:['Tock','Tack']):wrong>0?['Too short: the clock runs fast','Zu kurz: Die Uhr geht vor']:['Too long: the clock runs slow','Zu lang: Die Uhr geht nach']},
  gauges:[
    [['One swing to and fro','Ein Schwung hin und her'],['seconds','Sekunden'],s=>period(s.length),2],[['Ticks','Ticks'],['per minute','pro Minute'],s=>120/period(s.length),0],
    [['Error','Fehler'],['minutes a day','Minuten am Tag'],s=>error(s.length),0],[['Clock shows','Uhr zeigt'],['minutes past the hour','Minuten nach voll'],s=>Math.floor(s.shown%3600/60),0],[['Counted here','Hier gezählt'],['swings','Schwünge'],s=>s.swings,0]
  ],
  chart:{highest:60,open:true,unit:'°',marks:[[0,'-30'],[30,'0'],[60,'30']],words:[['start of swing','Beginn'],['to and fro','hin und her']],about:['Angle of the pendulum during one swing to and fro.','Winkel des Pendels während eines Schwungs hin und her.']},
  intro:['Christiaan Huygens, The Hague, 1656. Salomon Coster built the clocks from 1657 on.','Christiaan Huygens, Den Haag, 1656. Salomon Coster baute die Uhren ab 1657.'],
  note:['Drawn for MapHistory after descriptions of the first pendulum clocks. The verge, the wide swing, the length of the pendulum, the cheeks and the weight follow them. The numbers of teeth and all sizes of the works are chosen so that the hands run right, and the wheels stand one above the other to be seen. The first clocks had other details, some a spring instead of a weight.','Gezeichnet für MapHistory nach Beschreibungen der ersten Pendeluhren. Spindel, weiter Schwung, Länge des Pendels, Backen und Gewicht folgen ihnen. Zähnezahlen und Maße des Werks sind so gewählt, dass die Zeiger richtig gehen, und die Räder stehen zur besseren Sicht übereinander. Die ersten Uhren wichen im Einzelnen ab, manche hatten eine Feder statt des Gewichts.'],
  links:[['University of Vermont: Huygens’s clocks','https://cdanfort.w3.uvm.edu/courses/266/huygens.pdf']],
  more:['About the invention','Zur Erfindung']
}
