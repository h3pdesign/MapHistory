import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {motorOf,driveOf,driveText,battleDrive,known,fielded,movingAt} from './motors.js'
import {motorLoops,loopRate,hornOf} from './motorSound.js'
import {landModels} from './land/register.js'
import {airshipModels,planeModels} from './airRegister.js'
import {battles,loadBattle} from './battles/index.js'
import {isSteel} from './steelShip.js'
import {isOared} from './oaredShip.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/ships/'+name,import.meta.url),'utf8'))
const {ships,classes}=read('details.json'),english=en=>en,say=m=>driveText(m,english,String)
const vehicles=[...landModels.filter(s=>s.k==='tank'),...planeModels,...airshipModels(JSON.parse(readFileSync(new URL('../public/zeppelins/zeppelins.json',import.meta.url),'utf8')))]
/** The strength of one frequency in a sound. */
function strength(d,hertz){let a=0,b=0;const n=Math.min(d.length,loopRate*2);for(let i=0;i<n;i++){const p=2*Math.PI*hertz*i/loopRate,w=d[i]*Math.sin(Math.PI*i/n)**2;a+=w*Math.cos(p);b+=w*Math.sin(p)}return Math.hypot(a,b)}
function sound(loops,name){
  assert.ok(loops.length,name)
  for(const {data} of loops){
    let peak=0,step=0
    for(let i=0;i<data.length;i++){const v=Math.abs(data[i]);if(!(v<=1))assert.fail(`${name}: ${data[i]}`);if(v>peak)peak=v;if(i)step=Math.max(step,Math.abs(data[i]-data[i-1]))}
    assert.ok(peak>.05,`${name} is silent`)
    assert.ok(Math.abs(data[0]-data.at(-1))<=step*1.01+.02,`${name} jumps where the loop begins again`)
  }
}
test('every tank, aircraft and airship of the register has its engine in src/motors.js',()=>{
  assert.deepEqual(vehicles.filter(s=>!driveOf(s)).map(s=>s.id),[],'These vehicles have no sound. Add a line for each to src/motors.js, see docs/sounds.md, "Adding a vehicle"')
  for(const s of vehicles)assert.ok(!/undefined|NaN/.test(say(driveOf(s))),`${s.id}: ${say(driveOf(s))}`)
  assert.equal(driveOf(landModels.find(s=>s.k==='cannon')),undefined)
})
test('every ship moves by something',()=>{
  const kinds=new Map()
  for(const s of read('index.json')){const m=driveOf(s,{...classes[ships[s.id].as],...ships[s.id]}),text=say(m);assert.ok(text&&!/undefined|NaN/.test(text)&&m.length>0,`${s.id}: ${text}`);kinds.set(text+m.rpm,[m,s.id])}
  assert.ok(kinds.size>25)
  for(const [m,id] of kinds.values())sound(motorLoops(m,id,true),id)
})
test('ships and aircraft of the sea battles are heard when they are near',async()=>{
  for(const {id,year} of battles.filter(b=>b.sea)){
    const {units,sea}=await loadBattle(id)
    for(const kind of new Set((sea.planes||[]).map(p=>p[2].split('*')[0])))assert.ok(motorOf('air-'+kind),`${id}: ${kind}`)
    for(const u of units){const kind=u[1];assert.ok(battleDrive('',kind,{y:year,steam:year>1860,oars:false,length:80}).drive,`${id}: ${kind}`)}
  }
  assert.equal(battleDrive('trireme','Galley',{y:-480,steam:isSteel('trireme'),oars:isOared('trireme'),length:35}).drive,'oars')
  assert.equal(battleDrive('74','Two-decker',{y:1805,steam:false,oars:false,length:60}).drive,'sail')
})
test('tanks, aircraft and ships of the land battles are heard',async()=>{
  for(const {id} of battles.filter(b=>!b.sea)){
    const {units}=await loadBattle(id),known=fielded[id]||{},names=units.map(u=>u[2])
    assert.deepEqual(units.filter(u=>!/^(Infantry|Cavalry|Artillery)$/.test(u[1])&&!(u[2] in known)).map(u=>u[2]),[],`${id}: these units have no sound. Add them to fielded in src/motors.js, see docs/sounds.md`)
    assert.deepEqual(Object.keys(known).filter(name=>!names.includes(name)),[],`${id}: names in fielded that are no unit`)
    for(const [name,entry] of Object.entries(known))if(entry)assert.ok(entry[1]?.drive,`${id}: ${name}`)
  }
  const place=([, , ,path],t)=>{const i=path.findIndex(([k])=>k>t);if(i<1)return i?path.at(-1).slice(1):null;const [a,x,y]=path[i-1],[b,u,v]=path[i],k=(t-a)/(b-a);return [x+(u-x)*k,y+(v-y)*k]}
  const {units}=await loadBattle('dday'),heard=t=>new Set(movingAt('dday',units,t,place).map(m=>m.id))
  assert.ok(heard(1).has('air-c47')&&heard(11).has('air-stirling')&&heard(6).has('panzer4'))
  assert.ok(!heard(3).has('air-c47')&&!heard(1).has('panzer4'))
})
test('engines sound with the beat that their cylinders and turns give',()=>{
  for(const [id,hertz] of [['tiger1',12*3000*.82/120],['sherman',9*2400*.82/120]]){
    const loud=motorLoops(motorOf(id),id).find(l=>l.run&&!l.idle).data
    assert.ok(strength(loud,hertz)>2*strength(loud,hertz*1.13),id)
  }
  const [a,b]=['bf109','p51'].map(id=>motorLoops(motorOf('air-'+id),id,true)[0].data)
  assert.ok(a.length!==b.length||a.some((v,i)=>v!==b[i]))
  assert.ok(hornOf(270,'x')[0]<hornOf(60,'x')[0])
})
test('no vehicle has a broken loop',()=>{
  // All loops for one vehicle of each form of engine, the one of a battle for the rest.
  const heard=new Set()
  for(const s of vehicles){const m=driveOf(s),key=m.drive+m.at+(m.engines||[]).map(e=>e.plan+e.diesel);sound(motorLoops(m,s.id,heard.has(key)),s.id);heard.add(key)}
  assert.equal(motorLoops(motorOf('tiger1'),'x',true).length,1)
  assert.ok(Object.values(known.engines).every(e=>e[1]))
})
