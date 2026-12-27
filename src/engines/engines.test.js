import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {boiler,bottom,condenser,createEngine,falling,joints,size,top,topTurn,valves} from './steam/motion.js'
import * as diesel from './diesel/motion.js'
import * as benz from './benz/motion.js'
import {strokeOf} from './fourStroke.js'
import {engines} from './list.js'
import * as bessemer from './bessemer.js'
import * as dynamo from './dynamo.js'
import {error,period} from './clock.js'
import {cutRope,machine as elevatorMachine} from './elevator.js'
import {machine as hammerMachine} from './hammer.js'
import {cycle} from './jet.js'
import {machine as motorMachine,pull,slipFor} from './motor.js'
import {cocks,needed,pistonAt} from './newcomen.js'
import * as rocket from './rocket.js'
import {eyeAt,fed,shuttleAt} from './sewing.js'
import * as turbine from './turbine.js'

const turns=Array.from({length:720},(_,i)=>i*Math.PI/360),apart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

test('no bar of the linkage changes its length and the piston rod goes straight',()=>{
  for(const turn of turns){
    const j=joints(turn)
    for(const [a,b,length] of [[j.left,j.planet,size.rod],[[0,0],j.end,size.arm],[[0,0],j.left,size.arm],[j.end,j.head,size.link],[j.half,j.corner,size.link],[j.corner,j.head,size.arm/2],[j.anchor,j.corner,size.arm/2],[size.sun,j.planet,size.throw]])assert.ok(Math.abs(apart(a,b)-length)<1e-6)
    assert.ok(Math.abs(j.head[0]-size.arm)<.3)
  }
  assert.ok(Math.abs(bottom-top-122)<.5)
})
test('the sun wheel turns twice while the planet goes round once, and their teeth mesh',()=>{
  const step=2*Math.PI/size.teeth
  assert.ok(Math.abs(joints(2*Math.PI).wheel-joints(0).wheel-4*Math.PI)<1e-9)
  for(const turn of turns){
    const j=joints(turn),sun=(turn-j.wheel)/step,planet=(turn+Math.PI-j.lean)/step
    // Where the wheels touch, a tooth of one meets a gap of the other.
    assert.ok(Math.abs(((sun+planet)%1+1)%1-.5)<1e-6)
  }
})
test('the pairs of valves are never open together and steam drives each stroke',()=>{
  for(const turn of turns){
    const {down,up}=valves(turn)
    assert.ok(!down||!up)
  }
  const middle=topTurn+Math.PI/2
  assert.ok(falling(middle)&&valves(middle).down===1&&valves(middle+Math.PI).up===1)
})
test('the governor holds the speed when the load changes',()=>{
  const engine=createEngine(),s=engine.state,strokes=[]
  for(const machines of [43,20,0]){
    s.machines=machines
    for(let i=0;i<400;i++)engine.run(.1)
    let turned=0
    for(let i=0;i<100;i++){const before=s.turn;engine.run(.1);turned+=((s.turn-before)/(2*Math.PI)+1)%1}
    strokes.push(turned*6)
    assert.ok(s.above>condenser*.8&&s.above<boiler*1.3)
  }
  assert.ok(strokes[0]>22&&strokes[0]<strokes[1]&&strokes[1]<strokes[2]&&strokes[2]<29,strokes.join())
})
// The two engines with four strokes over two turns.
const degree=Math.PI/180,round=Array.from({length:1440},(_,i)=>i*Math.PI/360)
test('the linkages of the diesel and the petrol engine keep their lengths',()=>{
  for(const turn of round){
    const d=diesel.joints(turn),b=benz.joints(turn)
    assert.ok(Math.abs(apart(d.cross,d.pin)-diesel.size.rod)<1e-6&&d.piston>=diesel.size.head+3)
    assert.ok(Math.abs(apart([b.wrist,0],b.pin)-benz.size.rod)<1e-6)
    const {centre,lug,off}=benz.slider(turn)
    assert.ok(Math.abs(apart(centre,[lug,benz.lineOf])-150)<1e-6&&off>-1e-3)
  }
})
test('valves open for intake and exhaust, and both are shut while the gas is pressed and burns',()=>{
  for(const engine of [diesel,benz]){
    assert.ok(engine.inlet(90*degree)>.9&&engine.outlet(630*degree)>.9)
    for(const turn of round)if(turn>232*degree&&turn<490*degree)assert.ok(!engine.inlet(turn)&&!engine.outlet(turn),String(turn/degree))
  }
  assert.ok(diesel.needle(370*degree)>.5&&!diesel.needle(300*degree)&&benz.sparking(355*degree))
  assert.deepEqual([10,200,380,700].map(turn=>strokeOf(turn*degree)),[0,1,2,3])
})
function measure(engine){
  const s=engine.state,found={slow:Infinity,fast:0,pressure:0,heat:0}
  for(let i=0;i<300;i++)engine.run(.1)
  for(let i=0;i<1500;i++){
    engine.run(.004)
    const rpm=s.speed*30/Math.PI
    found.slow=Math.min(found.slow,rpm);found.fast=Math.max(found.fast,rpm);found.pressure=Math.max(found.pressure,s.pressure);found.heat=Math.max(found.heat,s.heat)
  }
  return {...found,power:s.power}
}
test('the diesel engine runs at about 172 turns, and its governor holds the speed',()=>{
  const engine=diesel.createEngine()
  engine.state.load=100
  const full=measure(engine)
  assert.ok(full.slow>160&&full.fast<182&&full.power>14.7&&full.power<24&&full.pressure>30&&full.pressure<46,JSON.stringify(full))
  engine.state.load=0
  const free=measure(engine)
  assert.ok(free.fast<200&&free.slow>full.slow&&free.power<full.power/3,JSON.stringify(free))
})
test('the engine of Benz runs at about 400 turns with the gas open and slower with less',()=>{
  const engine=benz.createEngine()
  engine.state.gas=100
  const full=measure(engine)
  assert.ok(full.slow>340&&full.fast<430&&full.power>.55&&full.power<1.1&&full.pressure<10,JSON.stringify(full))
  engine.state.gas=30
  assert.ok(measure(engine).fast<full.slow*.7)
})
test('the Rocket lets steam to one side of the piston at a time and runs slower with more wagons',()=>{
  for(const turn of turns){
    const {near,far,nearOut,farOut}=rocket.valves(turn),{piston}=rocket.joints(turn)
    assert.ok(piston>rocket.size.near&&piston<rocket.size.far&&!(near&&far)&&!(near&&nearOut)&&!(far&&farOut),String(turn))
  }
  const speeds=[0,13,40].map(tonnes=>{
    const engine=rocket.machine.create()
    engine.state.load=tonnes
    for(let i=0;i<600;i++)engine.run(.2)
    return engine.state.speed
  })
  assert.ok(speeds[0]>speeds[1]&&speeds[1]>speeds[2]&&speeds[2]>0,speeds.join())
})
test('the converter keeps its metal below the lip and away from the tuyeres until the air blows',()=>{
  const engine=bessemer.machine.create(),s=engine.state
  let least=9
  for(let i=0;i<280;i++){
    engine.run(6)
    assert.ok(s.metal<=bessemer.holds(s.tilt)+1,String(s.minute))
    if(!s.blast&&s.metal>5){
      // The mouths of the tuyeres stand 63 below the trunnion while the vessel is upright.
      const level=bessemer.levelOf(s.metal,s.tilt),lowest=Math.max(...[-24,24].map(x=>x*Math.sin(s.tilt)+63*Math.cos(s.tilt)))
      assert.ok(level>=lowest,String(s.minute))
    }
    least=Math.min(least,s.carbon)
  }
  assert.ok(least<.1)
})
test('the dynamo excites itself above about 400 turns a minute only',()=>{
  const amps=[300,1000].map(rpm=>{
    const engine=dynamo.machine.create(),s=engine.state
    s.rpm=rpm;s.current=0
    for(let i=0;i<30;i++)engine.run(.1)
    return s.amps
  })
  assert.ok(amps[0]<.5&&amps[1]>7.5&&amps[1]<8.5,amps.join())
})
test('the pressure falls step by step along the turbine, and more lamps open the valve',()=>{
  const falls=Array.from({length:101},(_,i)=>turbine.pressureAt(i/100,5)),open=[0,75].map(load=>{
    const engine=turbine.machine.create()
    engine.state.load=load
    for(let i=0;i<20;i++)engine.run(.1)
    return engine.state
  })
  assert.ok(falls.every((p,i)=>!i||p<=falls[i-1])&&falls[0]===5&&Math.abs(falls[100]-1)<1e-9)
  assert.ok(open[0].open<open[1].open&&open[0].speed>open[1].speed&&open[1].speed>17000)
})
test('a longer pendulum makes the clock slow, a shorter one fast',()=>{
  assert.ok(Math.abs(period(243)-1)<.01&&Math.abs(error(243))<5&&error(300)<-60&&error(200)>60)
})
test('Newcomen’s engine never opens steam and cold water together, and the air is strong enough for its pit',()=>{
  for(const turn of turns){
    const f=turn/(2*Math.PI),{steam,injection}=cocks(f)
    assert.ok(!(steam&&injection)&&pistonAt(f)>=0&&pistonAt(f)<=1)
  }
  assert.ok(needed(46.6)>.4&&needed(60)<.9)
})
test('the steam hammer hits harder the higher it is lifted, and the iron gets thinner',()=>{
  const engine=hammerMachine.create(),s=engine.state
  s.force=100;s.thick=.7
  engine.turnTo(6);engine.turnTo(1)
  const thick=s.thick
  assert.ok(thick<.7&&Math.abs(s.hit-Math.sqrt(2*9.810*1.200))<1e-9)
  s.force=5
  engine.turnTo(6);engine.turnTo(1)
  assert.ok(thick-s.thick<(.7-thick)/5)
})
test('the needle of the sewing machine is out of the cloth when the cloth moves, and below it when the shuttle comes',()=>{
  for(const turn of turns){
    const f=turn/(2*Math.PI)
    if(fed(f)>0&&fed(f)<1&&fed(f)!==.5)assert.ok(eyeAt(f)+16<0,String(f))
  }
  assert.ok(eyeAt(.52)>9&&shuttleAt(.52)===0&&shuttleAt(.76)===1)
})
test('the safety elevator falls only a few centimetres when its rope is cut, and runs on with a new one',()=>{
  const engine=elevatorMachine.create(),s=engine.state
  engine.turnTo(2)
  const height=s.height
  cutRope(s);engine.run(3)
  assert.ok(s.fell>.01&&s.fell<.15&&s.open===1&&height>1,String(s.fell))
  cutRope(s);engine.run(5)
  assert.ok(!s.open&&!s.rejoin&&s.height>height)
})
test('the induction motor lags more under load and stalls when it is too much',()=>{
  assert.ok(Math.abs(pull(slipFor(1))-1)<1e-9&&slipFor(.5)<slipFor(1)&&slipFor(2)===null)
  const [light,heavy]=[50,200].map(load=>{const engine=motorMachine.create();engine.state.load=load;for(let i=0;i<60;i++)engine.run(.1);return engine.state.slip})
  assert.ok(light<.04&&heavy===1)
})
test('the jet engine gives 850 pounds of thrust at full speed and far less at part of it',()=>{
  const full=cycle(1),half=cycle(.5)
  assert.ok(Math.abs(full.thrust-3.781)<.01&&full.ratio>3&&full.ratio<4&&half.thrust<full.thrust/6&&full.exit<full.before)
})
test('every part of the texts is in its drawing, and each tour names only such parts',async()=>{
  const machines=await Promise.all(engines.map(async({load})=>(await load()).machine))
  for(const {drawing,parts,tour,gauges} of machines){
    const drawn=new Set([...drawing('',en=>en).matchAll(/data-part="(\w+)"/g)].map(m=>m[1])),named=new Set(parts.map(p=>p[0]))
    for(const id of named)assert.ok(drawn.has(id),id)
    for(const id of drawn)assert.ok(named.has(id)||id==='column',id)
    for(const [,ids] of tour)for(const id of ids)assert.ok(named.has(id),id)
    for(const row of parts)assert.ok(row.length===6&&row.slice(2).every(Boolean),row[0])
    assert.equal(gauges.length,5)
  }
  for(const {picture} of engines)assert.ok(existsSync(new URL('../../public/'+picture.slice(2),import.meta.url)),picture)
})
test('every running engine has its event and its drawing',()=>{
  const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8'),specials=read('public/specials/specials.json')
  const events=readdirSync(new URL('../../data/',import.meta.url)).filter(name=>name.endsWith('.txt')).map(name=>read('data/'+name)).join('\n')
  for(const {event,drawing} of engines)assert.ok(events.includes(event.slice(4))&&(!drawing||specials.includes(drawing)),event)
})
