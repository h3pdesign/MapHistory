import * as T from 'three'
import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {across,arc,brass,copper,dark,drum,gone,iron,oak,place,ropeBrake,steel,upright} from './tools.js'

// Jacobi's motor of 1834: four horseshoe magnets stand, four turn in front of them, and the commutator changes the current of those that turn. The shaft lies along x.
export const motion=['Connect the battery','Batterie anschließen'],look=[24,17,1]
const TAU=Math.PI*2,Y=.74,R=.34,STEP=TAU/8,DISCS=[.3,.39,.48,.57],EBONY=['#1d1a1b','enamel'],around=(a,r=R)=>[r*Math.cos(a),r*Math.sin(a)]
/** Four horseshoes on a circle, their legs along x from the yoke to the poles. */
function horseshoes(k,yoke,pole){
  const s=Math.sign(pole-yoke)
  for(let i=0;i<8;i++){
    const [y,z]=around(i*STEP),from=yoke+s*.055,to=pole-s*.055
    k.turned(drum(Math.min(yoke,pole),Math.max(yoke,pole),.032),iron,{centre:[0,y,z],n:20})
    k.turned([[Math.min(from,to),0],...Array.from({length:23},(_,j)=>[Math.min(from,to)+Math.abs(to-from)*j/22,j%2?.057:.049]),[Math.max(from,to),0]],copper,{centre:[0,y,z],n:18})
    if(i%2===0)k.tube([0,.5,1].map(f=>[yoke,...around((i+f)*STEP)]),.034,iron,{n:12,steps:4})
  }
}
export function draw(k,o){
  const turn=t=>o.using?o.turn:t*6
  k.pad([0,.04,0],[2.1,.08,1.24],oak,[],.02)
  k.at([0,Y,0],[],()=>{
    // The wooden frame with the four magnets that stand still
    k.turned([[-.84,.06],[-.84,.45],[-.83,.46],[-.79,.46],[-.78,.45],[-.78,.06]],dark,{n:56})
    horseshoes(k,-.745,-.41)
    for(const s of [-1,1]){k.box([-.81,-.42,s*.27],[.07,.5,.09],dark);k.pad([-.81,-.645,s*.27],[.2,.04,.14],dark,[],.01)}
    k.turned(drum(-.87,-.76,.06),brass,{n:24})
    // Everything on the shaft
    k.moves(t=>place(0,0,0,[turn(t),0,0]),()=>{
      k.turned(drum(-.95,.72,.022),steel,{n:16})
      horseshoes(k,-.055,-.39);k.turned([[-.02,0],[-.02,.44],[-.01,.45],[.03,.45],[.04,.44],[.04,0]],oak,{n:56});k.turned(drum(.04,.09,.07),brass,{n:24})
      // Four discs of copper, with ebony let in where no current shall pass
      DISCS.forEach((x,i)=>{k.turned(drum(x-.013,x+.013,.1),copper,{n:40});k.at([x,0,0],[0,Math.PI/2,0],()=>{for(let j=0;j<8;j++)arc(k,[.095,.125],[(j+i%2)*STEP+.006,(j+1+i%2)*STEP-.006],[-.013,.013],j%2?EBONY:copper,4)})})
      k.turned(drum(.25,.62,.042),EBONY,{n:24})
    })
    for(const x of [.17,.66]){k.box([x,-.32,0],[.045,.66,.1],dark);k.pad([x,-.645,0],[.1,.04,.3],dark,[],.01);k.turned(drum(x-.03,x+.03,.05),brass,{n:24})}
    // A lever rests on each disc and dips its other end into a cup of mercury.
    k.box([.435,.07,-.4],[.44,.05,.12],dark);for(const x of [.25,.62])k.box([x,-.31,-.4],[.05,.72,.08],dark)
    DISCS.forEach(x=>{
      k.tube([[x,.134,.015],[x,.139,-.04],[x,.18,-.2],[x,.21,-.34],[x,.19,-.395],[x,.12,-.4]],.009,copper,{n:8,steps:4})
      upright(k,[[0,0],[0,.032],[.05,.034],[.05,.027],[.01,.025],[.01,0]],['#dfeef0','lens'],[x,.095,-.4],20);upright(k,drum(.01,.036,.026),['#d5dadc','bright'],[x,.095,-.4],18)
    })
    // Sparks where a lever passes from copper to ebony
    DISCS.forEach((x,i)=>k.moves(()=>o.using&&o.spark>0&&i%2===o.side?place(x,.133,.012,[o.turn*9,0,0],.6+o.spark*6):gone(),()=>k.ball([0,0,0],[.01,.012,.022],['#cfe6ff','gem'],{n:8})))
  })
  k.at([0,Y,0],[0,Math.PI/2,0],()=>ropeBrake(k,[0,0,.79],.1,Y-.08,t=>-turn(t),()=>o.using?o.load:.6))
  // Four cells: a trough of copper with acid, and a plate of zinc that can be lifted out
  const CELLS=[-.02,.17,.36,.55]
  CELLS.forEach((x,i)=>k.at([x,.08,.44],[],()=>{
    for(const s of [-1,1]){k.box([s*.07,.1,0],[.01,.2,.24],copper);k.box([0,.1,s*.115],[.15,.2,.01],copper)}
    k.box([0,.08,0],[.13,.15,.22],['#a9c4bd','lens'])
    k.moves(()=>place(0,o.using&&i>=o.cells?.17:0,0),()=>{k.box([0,.12,0],[.018,.21,.18],['#8d979c','metal']);k.box([0,.235,0],[.05,.02,.21],dark);k.bar([0,.24,.06],[0,.275,.06],.008,brass,.008,8)})
    if(i<3)k.tube([[.075,.2,-.06],[.095,.24,-.06],[.115,.2,-.06]],.007,copper,{n:6,steps:4})
  }))
  const lead=p=>k.tube(p,.0085,['#3f6b4e','shade'],{n:7,steps:6})
  lead([[-.095,.27,.4],[-.2,.24,.4],[-.32,.1,.42],[-.6,.1,.36],[-.72,.3,.33],[-.75,Y-.2,.26]])
  lead([[.625,.27,.4],[.72,.2,.3],[.73,.1,.0],[.7,.12,-.35],[.67,.5,-.45],[.57,Y+.11,-.41]])
  lead([[-.75,Y-.2,-.26],[-.68,.3,-.42],[-.3,.1,-.46],[.1,.12,-.46],[.2,.5,-.46],[.3,Y+.11,-.41]])
}
// Simplified: 1.25 volts for each cell, and values that give about 15 watts at 100 turns a minute, as Jacobi measured.
const FORCE=.0161,OHMS=.285,USUAL=1.43
/** Which way the current flows in the turning magnets: the commutator changes it each time their poles stand opposite the fixed ones, eight times in a turn. */
export const sense=(turn,fixed)=>fixed?1:Math.floor(((turn%TAU)+TAU)%TAU/STEP+1e-9)%2?-1:1
/** One step of the motor. s.speed is in radians a second. */
export function drive(s,past){
  let work=0,amps=0
  for(let left=past;left>1e-9;){
    const by=Math.min(left,.002);left-=by
    const v=Math.abs(s.speed),current=s.cells*1.25/(OHMS+FORCE*v),way=sense(s.turn,s.fixed)
    const pull=FORCE*current*current*Math.PI/2*Math.sin(4*s.turn)*way,rub=s.load*USUAL+(s.cells||v>.05?.1:0)+.025*v+.002*v*v
    const free=s.speed+pull*by/.3,held=rub*by/.3
    s.speed=Math.abs(free)<=held?0:free-Math.sign(free)*held
    s.turn=(s.turn+s.speed*by)%TAU;work+=s.load*USUAL*Math.abs(s.speed)*by;amps+=current*by
  }
  s.watts=past?work/past:0;s.amps=past?amps/past:0
}
export function use(b,m){
  const {s}=m
  Object.assign(s,{using:true,turn:STEP/2,speed:0,cells:0,load:.5,fixed:false,pole:1,spark:0,side:0})
  // The ends of the magnets show their poles: north red, south blue.
  const shape=m.own(new T.CylinderGeometry(.0345,.0345,.05,20)),look=m.own(new T.MeshStandardMaterial({roughness:.5})),ends=new T.InstancedMesh(shape,look,16),grey=new T.Color('#5a6064'),north=new T.Color('#e2472f'),south=new T.Color('#2f78d8'),lie=new T.Matrix4().makeRotationZ(Math.PI/2),spot=new T.Matrix4()
  ends.userData.key='';ends.frustumCulled=false;m.group.add(ends);m.own(ends)
  const colour=()=>{
    const way=sense(s.turn,s.fixed)
    for(let i=0;i<16;i++){
      const turns=i>7,[y,z]=around((i%8)*STEP+(turns?s.turn:0)),sign=(i%2?-1:1)*s.pole*(turns?way:1)
      ends.setMatrixAt(i,spot.makeTranslation(turns?-.3655:-.4345,Y+y,z).multiply(lie));ends.setColorAt(i,s.cells?sign>0?north:south:grey)
    }
    ends.instanceMatrix.needsUpdate=ends.instanceColor.needsUpdate=true
  }
  const turns=b.reading(say('Turns a minute','Umdrehungen/min')),power=b.reading(say('Power at the brake','Leistung an der Bremse')),flow=b.reading(say('Current, about','Strom, etwa'))
  let shown=0,watts=0,amps=0,before=1
  const slider=b.slider(say('Cells of the battery','Zellen der Batterie'),{min:0,max:4,value:0,show:v=>v?num(v):say('none','keine')},v=>{wake();s.cells=v;knock({f:2100,long:.05,loud:.35});label()})
  b.slider(say('Load on the shaft','Last an der Welle'),{min:0,max:200,step:10,value:50,show:v=>num(v)+' %'},v=>{s.load=v/100})
  const main=b.button('',()=>{wake();slider.value=s.cells=s.cells?0:4;knock({f:2100,long:.05,loud:.4});label()});main.classList.add('main')
  const label=()=>{main.textContent=s.cells?say('Stop','Anhalten'):say('Start','Starten')};label()
  const push=()=>{wake();s.speed+=3;knock({f:700,long:.08,loud:.4})}
  b.button(say('Push the wheel','Rad anstoßen'),push)
  const hold=b.button('',()=>{wake();s.fixed=!s.fixed;name()}),name=()=>{hold.textContent=s.fixed?say('Use the commutator','Mit Kommutator'):say('Without the commutator','Ohne Kommutator')};name()
  b.button(say('Swap the battery wires','Batteriedrähte tauschen'),()=>{wake();s.pole=-s.pole;swapped=6;knock({f:2600,long:.04,loud:.4})})
  let swapped=0
  m.spot([0,Y+.2,.2],.24,push)
  function tell(){
    turns(num(Math.round(shown*60/TAU)));power(num(watts,watts<9.95?1:0)+' W');flow(num(amps)+' A')
    const still=shown<.3
    b.tell(!s.cells?say('Dip the zinc plates into the acid. Then current flows through all eight horseshoes and makes them magnets.','Tauche die Zinkplatten in die Säure. Dann fließt Strom durch alle acht Hufeisen und macht sie zu Magneten.')
      :s.fixed?say('Without the commutator each red pole stops in front of a blue one and stays there. The motor runs down and gets no further.','Ohne Kommutator bleibt jeder rote Pol vor einem blauen stehen. Der Motor läuft aus und kommt nicht weiter.')
      :swapped>0?say('All poles changed, those that stand and those that turn. So the pull is the same, and the wheel keeps its direction.','Alle Pole haben gewechselt, die festen und die drehenden. Der Zug bleibt also gleich, und das Rad behält seine Richtung.')
      :still?say('The pull is too weak for this load, or the poles stand exactly opposite each other. Push the wheel, take off load or add cells.','Der Zug ist zu schwach für diese Last, oder die Pole stehen genau voreinander. Stoße das Rad an, nimm Last weg oder gib Zellen dazu.')
      :say('Red pulls blue. Just as they meet, the commutator turns the current round, and pull becomes push. This happens eight times in each turn.','Rot zieht Blau an. Genau wenn sie sich treffen, kehrt der Kommutator den Strom um, und aus Ziehen wird Stoßen. Das geschieht achtmal je Umdrehung.'))
  }
  m.at();colour();tell()
  return past=>{
    swapped=Math.max(0,swapped-past)
    drive(s,past)
    const f=Math.min(1,past*3);shown+=(Math.abs(s.speed)-shown)*f;watts+=(s.watts-watts)*f;amps+=(s.amps-amps)*f
    const way=sense(s.turn,s.fixed);s.spark=Math.max(0,s.spark-past*2.5)
    if(way!==before){before=way;if(s.cells&&s.speed){s.spark=.12;s.side=way>0?0:1;knock({f:3400,long:.02,loud:.16})}}
    m.at();colour();tell()
  }
}
