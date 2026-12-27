import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {criteria,moment,score,views,yearsOf} from './rulerScore.js'

const root=new URL('../public/',import.meta.url),read=async file=>JSON.parse(await readFile(new URL(file,root),'utf8'))

test('years in power leave out the year zero and count overlapping terms once',()=>{
  assert.equal(moment('1')-moment('-1'),1)
  assert.ok(Math.abs(yearsOf([['-27-01-16','14-08-19']])-40.6)<.05)
  assert.equal(yearsOf([['300','310'],['305','320']]),20)
  assert.equal(yearsOf([['271','271']]),.5)
})

test('the model keeps to 0 to 100 and draws a short rule to the middle',()=>{
  const best={marks:[10,10,10,10,10,10],start:5,sources:3},worst={marks:[0,0,0,0,0,0],start:1,sources:1}
  assert.equal(score(best,40).total,100)
  assert.equal(score(worst,1000).total,0)
  assert.ok(score(best,.5).total<score({...best,start:3},.9).total)
  assert.equal(score({marks:[null,null,6,6,null,null],start:3,sources:2},1e9).total,60)
  for(const weights of Object.values(views))assert.equal(weights.length,criteria.length)
})

test('ratings belong to rulers, and their battles to the map',async()=>{
  const {pages}=await read('history/manifest.json'),archive=new Map((await Promise.all(pages.map((_,i)=>read(`history/index-${i}.json`)))).flat().map(row=>[row[0]+' '+row[9],row[10]]))
  for(const name of ['rome','shoguns']){
    const ratings=await read(`lineages/ratings/${name}.json`),people=new Map((await read(`lineages/${name}.json`)).people.map(p=>[p.key,p]))
    if(name==='rome')for(const p of (await read('lineages/rome-consuls.json')).people)people.set(p.key,p)
    for(const [key,{marks,voices,start,sources,plus,minus,battles=[],ruled}] of Object.entries(ratings.people)){
      assert.ok(people.has(key)&&!ratings.none[key],key)
      assert.ok(ruled||people.get(key).terms,key)
      assert.ok(marks.length===6&&voices.length===ratings.voices.length&&[...marks,...voices].every(mark=>mark===null||mark>=0&&mark<=10),key)
      assert.ok(start>=1&&start<=5&&sources>=1&&sources<=3&&plus.length===2&&minus.length===2,key)
      for(const [year,result,,en,de,linked] of battles){
        assert.ok(['won','lost','open'].includes(result)&&en&&de,key)
        if(linked)assert.equal(archive.get(year+' '+en),de,`${key}: ${year} ${en}`)
      }
    }
    for(const list of [ratings.end,ratings.after,ratings.none])for(const key of Object.keys(list))assert.ok(people.has(key),key)
  }
})
