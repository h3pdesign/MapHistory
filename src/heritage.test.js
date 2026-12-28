import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {unpack,choose,tally,density,densityAt,topOf,ticks,near,toDegrees,toMetres} from './heritageData.js'
import {typeNames} from './heritageTypes.js'

// Four records: two barrows at one point, a settlement 9 km east, a record without details 30 km north.
const small=()=>unpack({date:'2026-01-01',types:[['Begravelse','Rundhøj'],['Bosættelse','Hus']],spans:[[-1700,-501],[1067,1535],[null,null]],
  sets:[[0,0],[1,1,0,2],[]],id:[5,1,4,10],x:[500500,0,9000,-9000],y:[6200500,0,0,30000],set:[0,0,1,2],ref:['1','2','3',''],protected:'1000'})

test('Columns of steps become records, and one point counts as one location',()=>{
  const d=small()
  assert.deepEqual([...d.id],[5,6,10,20])
  assert.deepEqual([...d.x],[500500,500500,509500,500500])
  assert.deepEqual([...d.place],[0,0,1,2])
  assert.equal(d.places,3)
})
test('Kind and period must belong to the same find',()=>{
  const d=small()
  assert.deepEqual([...choose(d)],[0,1,2,3])
  assert.deepEqual([...choose(d,'Burial')],[0,1,2])
  assert.deepEqual([...choose(d,'Burial','Medieval')],[])
  assert.deepEqual([...choose(d,'Settlement','Medieval')],[2])
  assert.deepEqual([...choose(d,'','Undated')],[2,3])
  for(const [k,n] of tally(d,'','').kinds)assert.equal(choose(d,k).length,n,k)
  for(const [k,n] of tally(d,'Burial','').eras)assert.equal(choose(d,'Burial',k).length,n,k)
})
test('Density counts distinct locations within 10 km',()=>{
  const d=small(),box=[450000,6150000,550000,6250000],all=density(d,choose(d),box)
  assert.equal(all.locations,3)
  assert.equal(densityAt(all,500500,6200500),2)
  assert.equal(densityAt(all,498500,6200500),1)
  assert.equal(densityAt(all,500500,6230500),1)
  assert.equal(densityAt(all,470500,6200500),0)
  assert.equal(densityAt(all,1,1),0)
  // The same as counting one by one, also at the edge of the area.
  const many=unpack({date:'',types:[],spans:[],sets:[[]],ref:[],protected:'',set:Array(300).fill(0),id:Array(300).fill(1),x:Array.from({length:300},(_,i)=>i?((i*7919)%41-20)*1000:470500),y:Array.from({length:300},(_,i)=>i?((i*104729)%37-18)*1000:6180500)})
  const area=[430000,6140000,510000,6220000],fast=density(many,choose(many),area)
  for(const [x,y] of [[470500,6180500],[430500,6140500],[509500,6219500],[455500,6200500]]){
    const seen=new Set()
    for(let i=0;i<many.count;i++){const a=many.x[i],b=many.y[i];if(a>=area[0]&&a<area[2]&&b>=area[1]&&b<area[3]&&Math.hypot(a-x,b-y)<=10000)seen.add(a+','+b)}
    assert.equal(densityAt(fast,x,y),seen.size)
  }
})
test('A tap finds the nearest record and all others at its point',()=>{
  const d=small()
  assert.deepEqual(near(d,500520,6200500,100).sort(),[0,1])
  assert.deepEqual(near(d,500520,6200500,100,i=>i!==0),[1])
  assert.deepEqual(near(d,503000,6200500,100),[])
})
test('Metres and degrees agree with a known point of the register',()=>{
  // Round tower of Copenhagen, 12.5757 E, 55.6814 N.
  const [lon,lat]=toDegrees(toMetres([12.5757,55.6814]))
  assert.ok(Math.abs(lon-12.5757)<1e-7&&Math.abs(lat-55.6814)<1e-7)
  const [x,y]=toMetres([9,56])
  assert.ok(Math.abs(x-500000)<.01&&Math.abs(y-6206000)<1000,x+' '+y)
})
test('The register is complete and lies in Denmark',async()=>{
  const d=unpack(JSON.parse(await readFile(new URL('../public/heritage/denmark.json',import.meta.url))))
  assert.ok(d.count>150000,'records '+d.count)
  for(const list of [d.x,d.y,d.set,d.ref,d.kept])assert.equal(list.length,d.count)
  assert.ok(d.id.every((n,i)=>!i||n>d.id[i-1]))
  // Wrecks lie as far out as the Danish part of the North Sea and the waters east of Bornholm.
  let outside=0
  for(let i=0;i<d.count;i++)if(d.x[i]<200000||d.x[i]>960000||d.y[i]<6000000||d.y[i]>6460000)outside++
  assert.ok(outside<d.count/1000,'outside '+outside)
  // The records of the regional maps come from the same register.
  const known=JSON.parse(await readFile(new URL('../public/sites.json',import.meta.url))).filter(r=>r.source==='SLKS'&&r.status==='Kulturhistorisk'),at=new Map(Array.from(d.id,(n,i)=>[n,i]))
  const same=known.filter(r=>{const i=at.get(+r.key.slice(3));if(i===undefined)return false;const [lon,lat]=toDegrees([d.x[i],d.y[i]]);return Math.abs(lon-r.lon)<3e-4&&Math.abs(lat-r.lat)<3e-4&&d.ref[i]===r.ref})
  assert.ok(same.length>known.length*.98,same.length+' of '+known.length)
  // Most finds have a name in English and German.
  const often=new Int32Array(d.finds.length);for(const s of d.set)often[s]++
  let named=0,all=0
  d.finds.forEach((f,i)=>{for(const {item} of f){all+=often[i];if(typeNames[item[1]])named+=often[i]}})
  assert.ok(named>all*.9,named/all)
  const heat=density(d,choose(d),[430000,6030000,910000,6420000]),top=topOf(heat),marks=ticks(top)
  assert.ok(marks[0]===0&&marks.every((n,i)=>!i||n>marks[i-1])&&marks[4]===top)
})
