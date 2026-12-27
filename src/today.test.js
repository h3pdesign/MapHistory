import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {addressOf,kindOf} from './startToday.js'

const read=async name=>JSON.parse(await readFile(new URL('../'+name,import.meta.url)))
const {pages}=await read('public/history/manifest.json')
// Rows of the archive hold the year first, the kind fourth and the English title tenth.
const known=new Map((await Promise.all(pages.map((_,i)=>read(`public/history/index-${i}.json`)))).flat().map(row=>[row[0]+' '+row[9],row[3]]))
const {people}=await read('public/genealogy/genealogy.json')
const months=await Promise.all(Array.from({length:12},(_,i)=>read(`public/today/${i+1}.json`)))
// Shown when the events have changed since.
const renew=': run python3 scripts/today.py'

test('every day of the year has events, and all of them exist',()=>{
  months.forEach((month,i)=>{
    assert.equal(Object.keys(month).length,new Date(2024,i+1,0).getDate(),'month '+(i+1))
    for(const [day,rows] of Object.entries(month)){
      assert.ok(rows.length>0&&rows.length<5,`${day}.${i+1}.`)
      for(const [year,title,,,,topic,julian,person] of rows){
        if(person)assert.equal(people[person].b,`${String(year).padStart(4,'0')}-${String(i+1).padStart(2,'0')}-${day.padStart(2,'0')}`,title)
        else assert.equal(known.get(year+' '+title),topic,year+' '+title+renew)
        // Before the reform every day is Julian, and since 1752 hardly any.
        if(year<1582)assert.equal(julian,1,title)
        if(year>1752)assert.ok(!julian,title)
      }
    }
  })
})
test('the events of the random discovery exist',async()=>{
  for(const [year,title,,,,topic] of await read('public/today/any.json'))assert.equal(known.get(year+' '+title),topic,year+' '+title+renew)
})
test('the widget shows the same events as the start page',async()=>{
  const widget=await read('iOS/Widget/today.json')
  months.forEach((month,i)=>{
    for(const [day,rows] of Object.entries(month))assert.deepEqual(widget[`${i+1}-${day}`].map(([row])=>row),rows,`${day}.${i+1}.`)
  })
})
test('an event opens on the globe and a birth from the family trees there',()=>{
  assert.equal(addressOf([1912,'Sinking of the Titanic']),'#history?event=1912%20Sinking%20of%20the%20Titanic')
  assert.equal(addressOf([1830,'Birth of Franz Joseph I','','','','l',0,'Q51056']),'#genealogy?person=Q51056')
})
test('only a birth is called one',()=>{
  assert.equal(kindOf([1500,'Birth of Charles V','','','','d'])[0],'Birth')
  assert.equal(kindOf([1919,'Treaty of Saint-Germain','','','','d'])[0],'Event')
})
