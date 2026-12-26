import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {startRaids} from './startRaids.js'
import {classes,middle,shareText,toneOf} from './raidsScale.js'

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
  raids.forEach(([day,,force,city,names,text,book,url],i)=>{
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
