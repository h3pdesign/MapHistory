import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {planeForms} from './planeForms.js'
import {planeOf,planes,planesOf} from './planeData.js'
import {startRaids} from './startRaids.js'
import {classes,deadText,middle,raidFigures,shareText,toneOf} from './raidsScale.js'

const {cities,raids,months}=JSON.parse(await readFile(new URL('../public/bombing/map.json',import.meta.url),'utf8'))

test('every town has its place, a known class of destruction and damage that only grows',()=>{
  const steps=[0,20,30,40,50,60,70,80]
  assert.ok(cities.length>200)
  for(const [[en,de],lon,lat,people,share,inner,exact,raf,us,days,list] of cities){
    assert.ok(en&&de&&lon>5.5&&lon<21&&lat>47&&lat<55.3&&people>=0,de)
    for(const [i,value] of [share,inner].entries())if(value!==null){
      assert.ok(steps.includes(value),de)
      // The exact share lies in the class of the atlas, or at its edge.
      if(exact[i])assert.ok(exact[i]>=value-1&&(value===80||exact[i]<=value+11),`${de} ${value} ${exact[i]}`)
    }
    assert.ok(Math.abs(list.reduce((sum,[,a,b])=>sum+a+b,0)-raf-us)<=Math.max(5,list.length*2),de+' '+days)
    list.forEach((row,i)=>assert.ok(!i||row[0]>list[i-1][0]&&row[3]>=list[i-1][3],de))
  }
  assert.ok(months.every(([m])=>m>=0&&m<65))
})
test('the great raids follow one another and carry both languages and a source',()=>{
  raids.forEach(([day,,force,city,names,text,book,url,,,,dead,,proof],i)=>{
    assert.match(dead,/^(\d+(–\d+|\+)?)?$/,names[0])
    assert.ok(!proof||dead&&proof[0]&&proof[1].startsWith('https://'),names[0])
    assert.ok(!i||day>=raids[i-1][0])
    assert.ok('BAJ'.includes(force)&&cities[city]&&names.length===2&&text.length===2&&[...names,...text,book].every(Boolean)&&url.startsWith('https://'),names[0])
  })
})
test('the start page gives the same figures as the map',()=>{
  for(const [en,de,share,exact=0] of startRaids){
    const city=cities.find(c=>c[0][1]===de)
    assert.deepEqual([city[0][0],city[4],city[6][0]||0],[en,share,exact])
  }
})
test('the colour follows the class',()=>{
  assert.equal(toneOf(19),classes[0][1])
  assert.equal(toneOf(70),classes[5][1])
  assert.equal(middle(80),90)
  assert.equal(shareText(70),'70–80 %')
  assert.equal(shareText(40,44),'44 %')
})
test('the number of dead says how exact it is',()=>{
  assert.equal(deadText('469'),'469')
  assert.equal(deadText('2541+',true),'mindestens 2.541')
  assert.equal(deadText('35000–40000'),'about 35,000–40,000')
  assert.deepEqual(raidFigures({dead:'10000',tons:1833,planes:0}),['about 10,000 people killed','1,800 tonnes of bombs'])
  assert.deepEqual(raidFigures({dead:'',tons:0,planes:0}),[])
})
test('every aircraft has its model with the measures of its page, its pictures, both languages and a source',()=>{
  assert.deepEqual(planes.map(p=>p.id).sort(),Object.keys(planeForms).sort())
  for(const p of planes){
    const {L,span,wing}=planeForms[p.id]
    assert.ok(Math.abs(L-p.length)<.1&&span===p.span&&Math.abs(wing.at(-1)[0]*2-span)<.06,p.id)
    assert.ok([p.role,p.engine,p.arms,p.built,p.text].every(pair=>!pair||pair.length===2&&pair.every(Boolean))&&p.links.length&&p.links.every(([,url])=>url.startsWith('https://')),p.id)
    for(const end of ['','-top'])assert.ok(existsSync(new URL(`../public/bombing/planes/${p.id}${end}.webp`,import.meta.url)),p.id+end)
  }
})
test('each great raid has bombers of its side and time',()=>{
  for(const [day,,force] of raids){
    const date=new Date(Date.UTC(1940,0,1+day)).toISOString().slice(0,10),{bombers,escorts}=planesOf(force,date),sides=new Set(bombers.map(id=>planeOf(id).side))
    assert.deepEqual([...sides].sort().join(''),force==='J'?'AB':force,date)
    for(const id of [...bombers,...escorts])assert.ok((planeOf(id).since||0)<=+date.slice(0,4),id+' '+date)
  }
})
