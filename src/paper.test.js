import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {ages,ageOf,addDays,compose,dayAt,keyOf,numberOfDay,numberOfWeek,readDay,reportOf,tally,weekOf} from './paper/edition.js'

const read=async name=>JSON.parse(await readFile(new URL('../'+name,import.meta.url)))
const {pages}=await read('public/history/manifest.json')
const known=new Map((await Promise.all(pages.map((_,i)=>read(`public/history/index-${i}.json`)))).flat().map(row=>[row[0]+' '+row[9],row[3]]))
const {people}=await read('public/genealogy/genealogy.json')
const months=await Promise.all(Array.from({length:12},(_,i)=>read(`public/paper/${i+1}.json`)))
const pictures=await read('public/paper/pictures.json')
const css=await readFile(new URL('./paper/paper.css',import.meta.url),'utf8')
// Shown when the events have changed since.
const renew=': run python3 scripts/today.py, then node scripts/paper.mjs'
const report=(year,more={})=>({...reportOf([year,'Event of '+year,'','','','p',0,'','',0,0,5],dayAt(2026,1,1)),...more})

test('every day of the year has reports, and all of them exist',()=>{
  months.forEach((month,i)=>{
    assert.equal(Object.keys(month).length,new Date(2024,i+1,0).getDate(),'month '+(i+1))
    for(const [day,rows] of Object.entries(month)){
      assert.ok(rows.length,`${day}.${i+1}.`)
      for(const row of rows){
        const r=reportOf(row,dayAt(2026,i+1,+day))
        if(r.person)assert.ok(people[r.person],r.key+renew)
        else assert.equal(known.get(r.key),r.topic,r.key+renew)
        for(const both of [r.title,r.place,r.text])assert.ok(both[0]&&both[1],r.key)
        assert.ok(ageOf(r.year),r.key)
      }
    }
  })
})
test('every picture belongs to a report, and its file exists',async()=>{
  const reports=new Set(months.flatMap(month=>Object.values(month).flat().map(([year,title])=>year+' '+title)))
  for(const [key,[file]] of Object.entries(pictures)){
    assert.ok(reports.has(key),key+renew)
    await access(new URL('../public/'+file,import.meta.url))
  }
})
test('the ages follow each other without a gap',()=>{
  for(let i=1;i<ages.length;i++)assert.equal(ages[i].span[0],ages[i-1].span[1]+1)
})
test('the age with most reports decides, then their weight, then the later age',()=>{
  assert.equal(tally([1805,1812,1944].map(y=>report(y))).most.id,'empire')
  assert.equal(tally([report(1805,{weight:9}),report(1944)]).most.id,'empire')
  assert.equal(tally([report(1805),report(1944)]).most.id,'wars')
})
test('weeks run from Monday to Sunday and count by ISO 8601',()=>{
  assert.deepEqual(weekOf(dayAt(2027,1,3)).map(keyOf).filter((_,i)=>i%6===0),['2026-12-28','2027-01-03'])
  assert.deepEqual([dayAt(2026,12,31),dayAt(2027,1,3),dayAt(2027,1,4),dayAt(2024,12,30)].map(numberOfWeek),[53,53,1,1])
  assert.equal(numberOfDay(dayAt(2024,12,31)),366)
  assert.equal(keyOf(addDays(dayAt(2026,3,28),2)),'2026-03-30')
})
test('an address with a day that does not exist is not read',()=>{
  assert.equal(keyOf(readDay('2028-02-29')),'2028-02-29')
  for(const key of ['2026-02-29','2026-13-01','today','',undefined])assert.equal(readDay(key),null)
})
test('there is no year 0',()=>assert.equal(report(-44).since,2069))
test('an edition holds every report once',()=>{
  for(let month=0;month<12;month++){
    const day=n=>months[month][n].map(row=>reportOf(row,dayAt(2026,month+1,n)))
    for(const days of [[day(1)],[1,2,3,4,5,6,7].map(day)]){
      const {all,lead,side,notices,days:more}=compose(days,pictures),printed=[lead,...side,...notices,...more.flat()]
      assert.equal(printed.length,all.length)
      assert.equal(new Set(printed).size,all.length)
    }
  }
})
test('ink and headings can be read in every look, by day and at night',()=>{
  const light=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
  const ratio=(a,b)=>{const [x,y]=[light(a),light(b)].sort((a,b)=>b-a);return (x+.05)/(y+.05)}
  const long=hex=>hex.length===4?'#'+[...hex.slice(1)].map(c=>c+c).join(''):hex
  const colours=(block,name)=>block.match(new RegExp(`--${name}:light-dark\\((#\\w+),(#\\w+)\\)`))?.slice(1).map(long)
  const usual=colours(css.slice(css.indexOf('/* The looks.')),'red')
  for(const {id} of ages){
    const block=css.match(new RegExp(`\\.npSheet\\[data-age=${id}\\]\\{[^}]*\\}`))[0],paper=colours(block,'paper')
    for(const name of ['ink','red'])(colours(block,name)??usual).forEach((colour,i)=>assert.ok(ratio(colour,paper[i])>=4.5,`${id} ${name} ${i?'at night':'by day'}`))
  }
})
