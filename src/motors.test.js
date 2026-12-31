import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {motorOf,driveOf,driveText,battleDrive,known,fielded,movingAt} from './motors.js'
import {motorLoops,loopRate,hornOf} from './motorSound.js'
import {introOf} from './otherSounds.js'
import {eventSound} from './eventSound.js'
import {cryOf} from './trains/sound.js'
import {tankShot} from './tankSound.js'
import {landModels} from './land/register.js'
import {carModels} from './cars/data.js'
import {recordings} from './cars/recordings.js'
import {playRecording} from './cars/recordingSound.js'
import {vehicleVoice} from './soundTools.js'
import {trainModels} from './trains/data.js'
import {airshipModels,planeModels} from './airRegister.js'
import {battles,loadBattle} from './battles/index.js'
import {isSteel} from './steelShip.js'
import {isOared} from './oaredShip.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/ships/'+name,import.meta.url),'utf8'))
const {ships,classes}=read('details.json'),english=en=>en,say=m=>driveText(m,english,String)
const vehicles=[...landModels.filter(s=>s.k==='tank'),...carModels,...trainModels,...planeModels,...airshipModels(JSON.parse(readFileSync(new URL('../public/zeppelins/zeppelins.json',import.meta.url),'utf8')))]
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
test('every tank, car, train, aircraft and airship of the register has its engine in src/motors.js',()=>{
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
test('ships are heard with the machinery that their page names',()=>{
  const list=new Map(read('index.json').map(s=>[s.id,s])),wrong=[]
  const drive=id=>{const d={...classes[ships[id].as],...ships[id]};return [driveOf(list.get(id),d),d.rig?.[0]||'']}
  for(const id of list.keys()){
    const [m,rig]=drive(id),petrol=/petrol engine/i.test(rig)
    if(petrol&&!(m.drive==='motor'&&!m.engines[0].diesel)||/reactor/i.test(rig)&&m.plant!=='nuclear'||/^(piston engines|triple[- ]expansion)/i.test(rig)&&!/turbines/i.test(rig)&&!/triple|simple/.test(m.plant)||/^gas turbines/i.test(rig)&&m.drive!=='jet'||/^(two |three |four |six )?diesel engines?\b/i.test(rig)&&!m.engines?.[0].diesel)wrong.push(`${id}: ${rig} / ${say(m)}`)
    const count=/^(two|three|four|six) (petrol|diesel) engines/i.exec(rig)
    if(count&&m.engines?.[0].count!=={two:2,three:3,four:4,six:6}[count[1].toLowerCase()])wrong.push(`${id}: ${rig} / ${say(m)}`)
  }
  assert.deepEqual(wrong,[])
  for(const [id,text] of [['pt-109','3 × Packard 4M-2500, V12'],['mtb-617','4 × Packard 4M-2500, V12'],['g-5-motor-torpedo-boat','2 × Mikulin GAM-34, V12'],['mtb-102','3 × Isotta Fraschini, W18'],['nimitz','Reactor and steam turbines'],['kerch','Gas turbines']])assert.equal(say(drive(id)[0]),text)
})
test('vehicle voices follow individual register entries, including ships sharing a model',()=>{
  const list=read('index.json'),voices=new Set()
  for(const s of [...list,...vehicles]){
    const drive=driveOf(s,s.land?undefined:{...classes[ships[s.id].as],...ships[s.id]})
    assert.equal(drive.soundId,s.id)
    const voice=JSON.stringify(vehicleVoice(s.id))
    assert.ok(!voices.has(voice),s.id)
    voices.add(voice)
  }
  for(const [a,b] of [['u-69','u-70'],['s-14','s-15'],['m-301','m-321']]){
    const [one,two]=[a,b].map(id=>list.find(s=>s.id===id))
    assert.equal(one.p,two.p)
    const soundOf=s=>motorLoops(driveOf(s,{...classes[ships[s.id].as],...ships[s.id]}),undefined,true)[0].data
    const d=soundOf(one)
    assert.deepEqual(d,soundOf(one))
    assert.notDeepEqual(d,soundOf(two))
  }
})
test('a shared engine recording keeps its samples and loop while the selected car sets its playback filters',()=>{
  const buffer={},play=voiceId=>{
    const filters=[],node=()=>({connect(to){return to},disconnect(){}})
    const source={...node(),start(){},playbackRate:{value:1}}
    const audio={currentTime:0,createGain:node,createBufferSource:()=>source,createBiquadFilter(){
      const filter={...node(),frequency:{},gain:{},Q:{}}
      filters.push(filter);return filter
    }}
    playRecording(buffer,{id:'shared',loop:[2,4]},{audio,to:node()},{voiceId,alive:()=>true,done(){}})
    source.onended()
    assert.equal(source.buffer,buffer)
    assert.deepEqual([source.loop,source.loopStart,source.loopEnd,source.playbackRate.value],[true,2,4,1])
    return filters.map(f=>[f.frequency.value,f.Q.value,f.gain.value])
  }
  assert.notDeepEqual(play('car-samba'),play('car-beetle'))
})
test('ships and aircraft of the sea battles are heard when they are near',async()=>{
  for(const {id,year} of battles.filter(b=>b.sea)){
    const {units,sea}=await loadBattle(id)
    for(const kind of new Set((sea.planes||[]).map(p=>p[2].split('*')[0])))assert.ok(motorOf('air-'+kind),`${id}: ${kind}`)
    for(const u of units){const kind=u[1];assert.ok(battleDrive('',kind,{y:year,steam:year>1860,oars:false,length:80}).drive,`${id}: ${kind}`)}
  }
  assert.equal(battleDrive('trireme','Galley',{y:-480,steam:isSteel('trireme'),oars:isOared('trireme'),length:35}).drive,'oars')
  for(const {id,year} of battles.filter(b=>b.sea))for(const s of (await loadBattle(id)).sea.ships)if(year<1860&&!isSteel(s.kind))assert.match(battleDrive(s.kind,'',{y:year,steam:false,oars:isOared(s.kind),length:50}).drive,/sail|oars/,`${id}: ${s.kind}`)
  assert.equal(battleDrive('74','Two-decker',{y:1805,steam:false,oars:false,length:60}).drive,'sail')
})
test('tanks, aircraft and ships of the land battles are heard',async()=>{
  for(const {id} of battles.filter(b=>!b.sea)){
    const {units}=await loadBattle(id),known=fielded[id]||{},names=units.map(u=>u[2])
    assert.deepEqual(units.filter(u=>!/^(Infantry|Archers|Cavalry|Artillery)$/.test(u[1])&&!(u[2] in known)).map(u=>u[2]),[],`${id}: these units have no sound. Add them to fielded in src/motors.js, see docs/sounds.md`)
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
// What the small loudspeaker of a telephone gives back: hardly anything below 450 Hz.
function onPhone(d){let a=0,b=0,sum=0;const k=1-Math.exp(-2*Math.PI*450/loopRate);for(const v of d){a+=k*(v-a);b+=k*(v-a-b);sum+=(v-a-b)**2}return Math.sqrt(sum/d.length)}
test('sails, oars, soldiers, horses and torpedoes are heard, on a telephone too',()=>{
  const list=read('index.json'),ship=id=>{const s=list.find(s=>s.id===id);return driveOf(s,{...classes[ships[id].as],...ships[id]})},land=id=>driveOf(landModels.find(s=>s.id===id))
  for(const [id,m,drive] of [['victory-1795',ship('victory-1795'),'sail'],['trireme',ship('trireme'),'oars'],['gokstad',ship('gokstad'),'oars'],['legionary',land('legionary'),'march'],['old-guard',land('old-guard'),'march'],['cuirassier',land('cuirassier'),'ride'],['to-g7e',land('to-g7e'),'torpedo'],['launch',{drive:'launch'},'launch'],['rail-mallard',motorOf('rail-mallard'),'rail'],['rail-tgv',motorOf('rail-tgv'),'rail']]){
    assert.equal(m.drive,drive,id)
    const loops=motorLoops(m,id);sound(loops,id)
    assert.ok(Math.hypot(...loops.map(l=>onPhone(l.data)*l.run))>.055,`${id} is too soft for a telephone`)
  }
  assert.deepEqual([ship('trireme').beat,ship('gokstad').beat,land('hoplite-sparta').beat,land('old-guard').beat],['pipe','','pipe','drum'])
  assert.ok(introOf(ship('victory-1795'),'x').every(v=>Math.abs(v)<1)&&!introOf(ship('trireme'),'x'))
})
/** How much of the time a sound beats evenly 8 to 90 times a second, as an engine does: 0 to 1. */
function puttering(d){
  const env=[],w=350,seen=[];let y=0
  for(let i=0;i<loopRate*11;i++){y+=.03*(Math.abs(d[i%d.length])-y);if(i%(loopRate/1000)===0)env.push(y)}
  for(let a=0;a+w*1.4<env.length;a+=100){
    const part=env.slice(a,a+w+130),mean=part.reduce((s,v)=>s+v,0)/part.length,own=part.slice(0,w).reduce((s,v)=>s+(v-mean)**2,0)
    let best=0,dipped=false
    for(let lag=3;lag<=125;lag++){let s=0,e=0;for(let i=0;i<w;i++){s+=(part[i]-mean)*(part[i+lag]-mean);e+=(part[i+lag]-mean)**2}const k=s/Math.sqrt(own*e||1);if(k<.05)dipped=true;if(dipped&&lag>=11&&k>best)best=k}
    seen.push(best*Math.min(1,Math.sqrt(own/w)/mean*3)>.4)
  }
  return seen.filter(Boolean).length/seen.length
}
test('no ship without an engine sounds like one',()=>{
  const list=read('index.json'),drive=id=>{const s=list.find(s=>s.id===id);return driveOf(s,{...classes[ships[id].as],...ships[id]})}
  for(const id of ['victory-1795','constitution','endeavour','bounty','terror1813','trireme','gokstad']){
    const m=drive(id);assert.match(m.drive,/sail|oars/,id)
    // Canvas and timber, the two loops made of single knocks
    const beats=motorLoops(m,id).slice(-2).map(l=>puttering(l.data));assert.ok((beats[0]+beats[1])/2<.09,`${id} beats like an engine: ${beats}`)
  }
  // Ships with sails and an engine keep both.
  for(const id of ['alabama','kearsarge','victory'])assert.ok(drive(id).drive==='steam'&&drive(id).sails,id)
})
test('trains whistle before they start, except the first ones and the propeller',()=>{
  assert.deepEqual(trainModels.filter(s=>!cryOf(motorOf(s.id),s.id)).map(s=>s.id),['rail-puffingbilly','rail-locomotion','rail-siemens','rail-zeppelin'])
  for(const s of trainModels)assert.ok((cryOf(motorOf(s.id),s.id)||[]).every(v=>Math.abs(v)<=1),s.id)
})
test('no kind of the register is silent',()=>{
  for(const s of landModels.filter(s=>s.k!=='cannon')){const m=driveOf(s);assert.ok(m,`${s.id} has no sound, see docs/sounds.md`);assert.ok(!/undefined|NaN/.test(say(m)),`${s.id}: ${say(m)}`)}
  for(const s of landModels){const m=driveOf(s);if(m?.drive==='event'){const d=eventSound(m,s.id);assert.ok(d.every(v=>Math.abs(v)<=1)&&onPhone(d)>.03,s.id)}}
})
test('tanks are told apart by engine, tracks and gun, on a telephone too',()=>{
  const of=id=>driveOf(landModels.find(s=>s.id===id)),ids=['t34','tiger1','sherman','cromwell','mark4','abrams','m10'],mixes=ids.map(id=>{
    const m=of(id),loops=motorLoops(m,id).filter(l=>l.run),d=new Float32Array(loopRate);sound(loops,id)
    for(const l of loops)for(let i=0;i<d.length;i++)d[i]+=l.data[i%l.data.length]*l.run*Math.sqrt(l.copies)
    assert.ok(onPhone(d)>.07,`${id} is too soft for a telephone`)
    // Loudness of twelve bands from 400 to 6,000 Hz, in decibels against their mean
    const bands=Array.from({length:12},(_,b)=>{const hz=400*15**(b/11),w=Math.PI*2*hz/loopRate,a=Math.sin(w)/8,b1=-2*Math.cos(w)/(1+a),b2=(1-a)/(1+a),g=a/(1+a);let x1=0,x2=0,y1=0,y2=0,sum=0;for(const x of d){const y=g*(x-x2)-b1*y1-b2*y2;x2=x1;x1=x;y2=y1;y1=y;sum+=y*y}return 10*Math.log10(sum)}),mean=bands.reduce((a,b)=>a+b)/12
    return bands.map(v=>v-mean)
  })
  for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++)assert.ok(Math.sqrt(mixes[i].reduce((s,v,k)=>s+(v-mixes[j][k])**2,0)/12)>1.5,`${ids[i]} sounds like ${ids[j]}`)
  assert.ok(of('t34').pace>of('tiger1').pace&&of('tiger1').mass===57&&of('mark4').era<1922)
  const shots=[[37,741],[88,773],[150,240]].map(([mm,speed])=>{const d=tankShot({mm,speed});assert.ok(d.every(v=>Math.abs(v)<=1));return onPhone(d)/Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length)})
  assert.ok(shots[0]>shots[1]*1.1&&shots[1]>shots[2]*1.05,shots.join())
})
test('every recording of a car is there, small, and named with its source and licence on the page',()=>{
  const files=readdirSync(new URL('../public/carsounds/',import.meta.url))
  assert.deepEqual(files.sort(),Object.keys(recordings).map(id=>id+'.mp3').sort())
  for(const [id,r] of Object.entries(recordings)){
    const car=carModels.find(c=>c.id==='car-'+id),size=statSync(new URL(`../public/carsounds/${id}.mp3`,import.meta.url)).size
    assert.ok(size<240000,id);assert.ok(car.land.sources.some(([name,url])=>url===r.url&&name[0].includes(r.licence)&&name[1].includes(r.by)),id)
    assert.match(r.licence,/^CC(0| BY)/,id);assert.equal(motorOf('car-'+id).recording.id,id)
    if(r.loop)assert.ok(r.loop[0]<r.loop[1]&&r.loop[1]<size/8000,id)
  }
})
