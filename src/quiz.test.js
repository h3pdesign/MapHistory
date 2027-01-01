import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {castle,hash,isRight,kinds,makeQuiz} from './quiz/questions.js'
import {dayNumber,opening,streak,validDay} from './quiz/store.js'

const url=name=>new URL('../'+name,import.meta.url),read=name=>JSON.parse(readFileSync(url(name)))
const files=['quiz/events','art/art','writers/writers'].map(name=>read('public/'+name+'.json')),quiz=makeQuiz(files)
const there=file=>existsSync(url('public/'+file.replace('./','')))

function check(q,where){
  assert.equal(q.ask.length,2,where)
  if(q.kind==='order'){
    assert.equal(q.items.length,4,where)
    assert.deepEqual([...q.right].sort(),[0,1,2,3],where)
    assert.ok(isRight(q,[...q.right])&&!isRight(q,[...q.right].reverse()),where)
    return
  }
  assert.equal(q.options.length,4,where)
  for(const lang of [0,1])assert.equal(new Set(q.options.map(o=>o.name[lang])).size,4,where+' names')
  assert.ok(q.right>=0&&q.right<4,where)
  assert.ok(q.after.to.startsWith('#')&&q.after.go.length===2&&(q.after.text||q.after.title),where)
  for(const file of [q.image,q.large])if(file)assert.ok(there(file),where+' '+file)
  if(q.points)assert.ok(q.points.every(([x,y])=>Math.abs(x)<=180&&Math.abs(y)<=90),where)
}
const start=dayNumber(opening),days=Array.from({length:400},(_,i)=>quiz.daily(start+i))
test('every day has one good question of each kind',()=>{
  for(const [i,all] of days.entries()){
    assert.deepEqual(all.map(q=>q.kind),kinds.map(k=>k.id))
    for(const q of all)check(q,`day ${i} ${q.kind} ${q.id}`)
    // The start page asks the first question without the files.
    assert.deepEqual(castle({day:start+i}),all[0])
  }
})
test('practice does not repeat itself at once',()=>{
  for(const {id} of kinds){
    const seen=new Set(),n=id==='thing'?20:60,asked=Array.from({length:n},(_,i)=>{const q=quiz.any(id,seen,id+i);check(q,id+i+' '+q.id);return q.id})
    if(id!=='thing'&&id!=='castle'&&id!=='face')assert.equal(new Set(asked).size,n,id)
  }
})
test('the right answer stands at every place alike',()=>{
  for(const [i,{id}] of kinds.entries()){
    if(id==='order')continue
    const places=[0,0,0,0]
    for(const day of days)places[day[i].right]++
    assert.ok(Math.min(...places)>50,id+' '+places)
  }
})
test('days near each other ask for other things, and a new event changes few days',()=>{
  const ids=quiz=>Array.from({length:120},(_,i)=>quiz.daily(start+i)[2].id),now=ids(quiz)
  for(let i=1;i<now.length;i++)assert.ok(!now.slice(Math.max(0,i-29),i).includes(now[i]),now[i])
  const [events,...rest]=files,more=ids(makeQuiz([[...events,[1500,'Something new','Etwas Neues','Here','Hier',10,50,'Text','Text']],...rest]))
  assert.ok(now.filter((id,i)=>id!==more[i]).length<12)
  assert.equal(hash('quiz'),hash('quiz'))
})
test('the events of the quiz are those of data/quiz.txt and of the archive',()=>{
  const {pages}=read('public/history/manifest.json')
  const known=new Map(pages.flatMap((_,i)=>read(`public/history/index-${i}.json`)).map(row=>[row[0]+' '+row[9],row[10]]))
  for(const [year,en,de] of files[0])assert.equal(known.get(year+' '+en),de,year+' '+en+': run python3 scripts/quiz.py')
  assert.deepEqual(files[0].map(r=>r[0]+' '+r[1]),readFileSync(url('data/quiz.txt'),'utf8').split('\n').filter(line=>line&&line[0]!=='#'),'run python3 scripts/quiz.py')
})
test('days in a row count only when finished on the day',()=>{
  const live={marks:[1,1,1,1,1,1,1],live:1},late={marks:[1,1,1,1,1,1,1]}
  assert.equal(streak({},'2027-01-10'),0)
  assert.equal(streak({'2027-01-08':live,'2027-01-09':live},'2027-01-10'),2)
  assert.equal(streak({'2027-01-08':live,'2027-01-09':live,'2027-01-10':live},'2027-01-10'),3)
  assert.equal(streak({'2027-01-08':live,'2027-01-09':late,'2027-01-10':live},'2027-01-10'),1)
  assert.equal(validDay('2026-12-31','2027-01-10'),'2027-01-10')
  assert.equal(validDay('2027-01-11','2027-01-10'),'2027-01-10')
  assert.equal(validDay('2027-01-03','2027-01-10'),'2027-01-03')
})
