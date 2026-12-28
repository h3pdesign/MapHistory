import * as T from 'three'
import {pull} from '../engines/motor.js'
import {num,say} from '../labs/bench.js'
import {knock,steady,wake} from './sound.js'
import {across,arc,brass,copper,drum,iron,letter,oak,place,post,ropeBrake,steel} from './tools.js'

// Tesla's motor of 1888 for two alternating currents, and the generator that makes them, as in his patents 381,968 and 382,279. Everything turns 60 times slower than it would.
export const motion=['Turn the generator','Generator drehen'],look=[17,15,1]
const RED=['#d9694a','shade'],BLUE=['#3f7fb5','shade'],VIOLET=['#8f63d8','shade'],MOTOR=[-.52,.8,0],SOURCE=[.62,.62,0],TAU=Math.PI*2
/** Two coils at right angles, wound lengthwise around a drum of radius r that lies along z. */
function wound(k,r,deep,looks,wire){
  looks.forEach((look,c)=>k.at([0,0,0],[0,0,c*Math.PI/2],()=>{
    const z=deep+wire*(1.2+c*2.6)
    for(const d of [-.36,-.28,-.2,-.12,.12,.2,.28,.36].map(d=>d*r)){const w=Math.sqrt(r*r-d*d)+wire*.8;k.tube([[-w,d,0],[-w,d,-deep],[-w*.8,d,-z],[w*.8,d,-z],[w,d,-deep],[w,d,deep],[w*.8,d,z],[-w*.8,d,z],[-w,d,deep],[-w,d,0]],wire,look,{n:6,steps:2})}
  }))
}
export function draw(k,o){
  const turn=t=>o.using?o.turn:t*4,rotor=t=>o.using?o.rotor:-t*3.6,field=t=>o.using?o.field:[-t*4,1]
  k.pad([0,.04,0],[2.2,.08,1.12],oak,[],.02)
  // Motor: a ring of thin iron sheets with four coils, those that face each other joined to a pair
  k.at(MOTOR,[],()=>{
    across(k,[[-.15,.4],...Array.from({length:25},(_,i)=>[-.15+i*.0125,i%2?.492:.5]),[.15,.4],[-.15,.4]],iron,[0,0,0],72)
    for(let c=0;c<4;c++)for(let i=0;i<12;i++)k.at([0,0,0],[0,0,c*Math.PI/2+(i-5.5)*.072],()=>k.tube([[.378,0,-.14],[.378,0,.14],[.405,0,.172],[.495,0,.172],[.522,0,.14],[.522,0,-.14],[.495,0,-.172],[.405,0,-.172],[.378,0,-.14]],.0145,c%2?BLUE:RED,{n:6,steps:2}))
    for(const s of [-1,1])k.box([s*.32,-.56,0],[.09,.36,.24],['#53351f','wood'])
    // Rotor: a drum of iron. Each of its two coils is closed in itself and has no wire to the outside.
    k.moves(t=>place(0,0,0,[0,0,rotor(t)]),()=>{across(k,[[-.15,0],[-.15,.32],[.15,.32],[.15,0]],['#8f989d','metal'],[0,0,0],56);wound(k,.322,.15,[copper,copper],.0125);across(k,drum(-.42,.56,.025),steel,[0,0,0],18)})
    // The field, as an arrow in front of the rotor
    k.moves(t=>{const [a,size]=field(t);return place(0,0,.236,[0,0,a]).scale(new T.Vector3(1,Math.max(.001,size),1))},()=>{k.box([0,.13,0],[.034,.16,.012],VIOLET);k.box([0,-.19,0],[.034,.28,.012],VIOLET);k.loft([[[-.062,.2,-.006],[.062,.2,-.006],[0,.33,-.006]],[[-.062,.2,.006],[.062,.2,.006],[0,.33,.006]]],VIOLET)})
    for(const z of [-.3,.3]){k.box([0,-.37,z],[.055,.7,.03],iron);k.pad([0,-.705,z],[.2,.03,.08],iron,[],.01);across(k,drum(z-.03,z+.03,.05),brass,[0,0,0],24)}
  })
  ropeBrake(k,[MOTOR[0],MOTOR[1],.45],.12,MOTOR[1]-.08,rotor,()=>o.using?o.load:.5)
  // Generator: two coils at right angles turn between the poles of a magnet. Rings and brushes lead both currents out.
  k.at(SOURCE,[],()=>{
    for(const s of [-1,1]){arc(k,[.2,.29],s>0?[-.95,.95]:[Math.PI-.95,Math.PI+.95],[-.16,.16],iron);k.box([s*.295,-.24,0],[.09,.5,.26],iron);k.at([s*.245,0,.163],[Math.PI/2,0,0],()=>letter(k,s<0?'N':'S',[0,0,0],.09,brass))}
    k.box([0,-.49,0],[.68,.1,.26],iron)
    k.moves(t=>place(0,0,0,[0,0,-turn(t)]),()=>{
      across(k,drum(-.15,.15,.165),['#8f989d','metal'],[0,0,0],40);wound(k,.166,.15,[RED,BLUE],.009);across(k,drum(-.44,.47,.02),steel,[0,0,0],16)
      ;[RED,RED,BLUE,BLUE].forEach((look,i)=>{across(k,drum(.215+i*.045,.24+i*.045,.055),brass,[0,0,0],28);across(k,drum(.24+i*.045,.246+i*.045,.06),look,[0,0,0],28)})
      k.ring([0,0,-.37],.3,.024,iron,[],52);across(k,drum(-.4,-.34,.045),iron,[0,0,0],20);for(let i=0;i<6;i++){const a=i*TAU/6;k.bar([Math.cos(a)*.03,Math.sin(a)*.03,-.37],[Math.cos(a)*.29,Math.sin(a)*.29,-.37],.013,iron,.01,8)}
    })
    for(const z of [-.27,.42]){k.box([0,-.28,z],[.045,.52,.03],iron);across(k,drum(z-.022,z+.022,.04),brass,[0,0,0],20)}
    for(let i=0;i<4;i++){const s=i%2?1:-1,z=.2275+i*.045;k.box([s*.062,-.035,z],[.012,.12,.02],copper);k.box([s*.12,-.085,z],[.12,.012,.02],copper)}
    for(const s of [-1,1])k.box([s*.175,-.31,.295],[.03,.46,.19],['#53351f','wood'])
  })
  // Two circuits: red and blue, each there and back
  for(let i=0;i<4;i++){const x=.02+i*.07;post(k,x,.08,.4,.55)}
  const [gx,gy]=SOURCE,[mx,my]=MOTOR,lead=(p,look)=>k.tube(p,.0085,look,{n:7,steps:6})
  ;[RED,RED,BLUE,BLUE].forEach((look,i)=>{
    const x=.02+i*.07,s=i%2?1:-1,z=.2275+i*.045
    lead([[gx+s*.18,gy-.085,z],[gx+s*.23,gy-.2,z+.02],[gx+s*.2,.13,.4+i*.02],[gx-.24,.1,.47-i*.012],[x+.02,.125,.44],[x,.13,.4]],look)
  })
  lead([[.02,.13,.4],[-.02,.2,.34],[-.02,.5,.26],[mx+.5,my-.2,.17]],RED);lead([[.09,.13,.4],[.05,.3,.05],[.02,.7,-.2],[mx+.45,my+.26,-.17]],RED)
  lead([[.16,.13,.4],[-.1,.11,.33],[mx+.24,.12,.23],[mx+.18,my-.47,.17]],BLUE);lead([[.23,.13,.4],[.12,.4,-.1],[-.02,1.1,-.25],[mx+.2,my+.46,-.17]],BLUE)
  // Joints between the coils that face each other, behind the ring
  lead([[mx-.44,my+.12,-.17],[mx-.3,my+.27,-.215],[mx+.3,my+.27,-.215],[mx+.44,my+.12,-.17]],RED);lead([[mx-.12,my+.44,-.17],[mx-.34,my+.27,-.235],[mx-.34,my-.27,-.235],[mx-.12,my-.44,-.17]],BLUE)
}
/**
 * One step of the motor. s.speed is that of the rotor in turns a second, like the frequency f of the currents. The pull depends on how much faster the field turns than the rotor.
 * With one current alone the field only swings to and fro: that is the same as two fields of half strength that turn in opposite directions.
 */
export function drive(s,f,past){
  const way=s.flip?-1:1,of=hertz=>pull(hertz/60)
  for(let left=past;left>1e-9;){
    const by=Math.min(left,.004);left-=by
    s.pull=f<.5?0:s.cut?(of(f*way-s.speed)-of(f*way+s.speed))/4:way*of(f-way*s.speed)
    // The brake can only hold, not drive.
    const rub=s.load+.03,free=s.speed+s.pull*by*28,held=rub*by*28
    s.speed=Math.abs(free)<=held?0:free-Math.sign(free)*held
    s.turn=(s.turn+f/60*TAU*by)%TAU;s.rotor=(s.rotor-s.speed/60*TAU*by)%TAU
  }
  const one=f<.5?0:Math.cos(s.turn),two=f<.5||s.cut?0:way*Math.sin(s.turn),size=Math.hypot(one,two)
  s.currents=[one,two];s.field=[size>1e-3?-Math.atan2(two,one):0,size]
}
export function use(b,m){
  const {s}=m,hum=steady({f:240,q:1.2,tone:60})
  Object.assign(s,{using:true,turn:0,rotor:0,speed:0,load:.3,flip:false,cut:false})
  let f=0,goal=0
  // Coils shine as strongly as their current flows.
  const shine=['#ff8a5c','#5cb8ff'].map((colour,i)=>{
    const look=m.own(new T.MeshBasicMaterial({color:colour,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
    for(const half of [0,1]){
      const from=i*Math.PI/2+half*Math.PI-.43,shape=new T.Shape();shape.absarc(0,0,.545,from,from+.86,false);shape.absarc(0,0,.355,from+.86,from,true)
      const mesh=new T.Mesh(m.own(new T.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:false,curveSegments:14})),look);mesh.position.set(MOTOR[0],MOTOR[1],-.19);mesh.userData.key='';m.group.add(mesh)
    }
    return look
  })
  const turns=v=>num(Math.round(Math.abs(v)*6)*10),field=b.reading(say('Field, turns a minute','Feld, Umdrehungen/min')),rotor=b.reading(say('Rotor, turns a minute','Läufer, Umdrehungen/min')),slip=b.reading(say('The rotor lags by','Der Läufer bleibt zurück um'))
  const slider=b.slider(say('Generator','Generator'),{min:0,max:60,value:0,show:v=>v?num(v)+' Hz':say('off','aus')},v=>{wake();goal=v;label()})
  b.slider(say('Load on the shaft','Last an der Welle'),{min:0,max:200,step:5,value:30,show:v=>num(v)+' %'},v=>{s.load=v/100;m.at()})
  const main=b.button('',()=>{wake();goal=slider.value=goal?0:60;knock({f:1500,long:.05,loud:.4});label()});main.classList.add('main')
  const label=()=>{main.textContent=goal?say('Stop','Anhalten'):say('Start','Starten')};label()
  b.button(say('Swap the wires of the blue circuit','Drähte des blauen Kreises tauschen'),()=>{wake();s.flip=!s.flip;knock({f:2600,long:.04,loud:.4})})
  const cut=b.button('',()=>{wake();s.cut=!s.cut;knock({f:3200,long:.04,loud:.4});name()}),name=()=>{cut.textContent=s.cut?say('Close the blue circuit','Blauen Kreis schließen'):say('Cut the blue circuit','Blauen Kreis trennen')};name()
  m.spot([SOURCE[0],SOURCE[1]+.1,.2],.3,()=>main.click());b.onEnd(()=>hum.stop())
  function tell(){
    const way=s.flip?-1:1,lag=1-way*s.speed/f,still=Math.abs(s.speed)<.4
    field(s.cut?say('does not turn','dreht sich nicht'):turns(f));rotor(turns(s.speed));slip(f<.5||s.cut||still||lag>=1?'–':num(lag*100,1)+' %')
    b.tell(f<.5?say('Start the generator. Its two coils give two alternating currents, one a quarter of a turn behind the other.','Starte den Generator. Seine zwei Spulen geben zwei Wechselströme, einer eine Viertelumdrehung hinter dem anderen.')
      :s.cut?still?say('With one current the violet field only swings to and fro. The motor cannot start by itself. Close the circuit again.','Mit nur einem Strom schwingt das violette Feld bloß hin und her. Der Motor läuft nicht von selbst an. Schließe den Kreis wieder.'):say('The field only swings to and fro now, but a rotor that already turns is still pulled along, if the load is small.','Das Feld schwingt jetzt nur hin und her, aber ein Läufer, der sich schon dreht, wird bei kleiner Last weiter mitgezogen.')
      :still?say('The field turns, but the load holds the rotor. Take some off, or turn the generator more slowly: then the motor pulls harder at the start.','Das Feld dreht sich, aber die Last hält den Läufer fest. Nimm etwas weg oder drehe den Generator langsamer: Dann zieht der Motor beim Anlauf stärker.')
      :lag>1?say('Two swapped wires turn the field round. It brakes the rotor and then drives it the other way.','Zwei vertauschte Drähte kehren das Feld um. Es bremst den Läufer und treibt ihn dann andersherum.')
      :lag>.15?say('Red and blue take turns, so the violet field goes round. It makes currents in the closed copper coils of the rotor and pulls them along.','Rot und Blau wechseln sich ab, darum läuft das violette Feld im Kreis. Es erzeugt Ströme in den geschlossenen Kupferspulen des Läufers und zieht sie mit.')
      :say('The rotor never quite catches up with the field. If it did, no current would arise in it. That is why the motor is called asynchronous. More load, more lag.','Der Läufer holt das Feld nie ganz ein. Sonst entstünde in ihm kein Strom. Darum heißt der Motor asynchron. Mehr Last, mehr Rückstand.'))
  }
  drive(s,0,0);m.at();tell()
  return past=>{
    f+=(goal-f)*Math.min(1,past*2.5);if(Math.abs(goal-f)<.05)f=goal
    const before=s.speed;if(!f&&!s.speed&&!before&&!shine[0].opacity)return
    drive(s,f,past);shine.forEach((look,i)=>{look.opacity=.42*Math.abs(s.currents[i])});hum.set(f<.5?0:.035,Math.max(.3,f/60));m.at();tell()
  }
}
