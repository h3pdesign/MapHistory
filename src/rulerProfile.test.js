import assert from 'node:assert/strict'
import test from 'node:test'
import {setImmediate as later} from 'node:timers/promises'
import {readFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {dateText,eventsNear,grouped} from './lineageData.js'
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
  for(const name of ['rome','consuls','shoguns']){
    const lineage=name==='consuls'?'rome':name,ratings=await read(`lineages/ratings/${name}.json`),people=new Map((await read(`lineages/${lineage}.json`)).people.map(p=>[p.key,p]))
    if(lineage==='rome')for(const p of (await read('lineages/rome-consuls.json')).people)people.set(p.key,p)
    for(const [key,{marks,voices,start,sources,plus,minus,battles=[],steps=[],ruled}] of Object.entries(ratings.people)){
      assert.ok(people.has(key)&&!ratings.none[key],key)
      assert.ok(ruled||people.get(key).terms,key)
      assert.ok(marks.length===6&&voices.length===ratings.voices.length&&[...marks,...voices].every(mark=>mark===null||mark>=0&&mark<=10),key)
      assert.ok(start>=1&&start<=5&&sources>=1&&sources<=3&&plus.length===2&&minus.length===2,key)
      for(const [year,result,,en,de,linked] of battles){
        assert.ok(['won','lost','open'].includes(result)&&en&&de,key)
        if(linked)assert.equal(archive.get(year+' '+en),de,`${key}: ${year} ${en}`)
      }
      for(const [year,en,de,linked] of steps)assert.ok(en&&de&&(!linked||archive.get(year+' '+en)===de),`${key}: ${year} ${en}`)
    }
    if(name==='consuls'){
      const {years}=await read('lineages/rome-consuls.json'),held=new Set(years.flatMap(([,a,b=[]])=>[...a,...b])),emperors=(await read('lineages/ratings/rome.json')).people
      for(const key of Object.keys(ratings.people))assert.ok(held.has(key)&&!emperors[key],key)
      for(const key of Object.keys(ratings.share))assert.ok(emperors[key],key)
    }
    for(const list of [ratings.end,ratings.after,ratings.none])for(const key of Object.keys(list))assert.ok(people.has(key),key)
  }
})

test('events of a Roman year come first, else those of the nearest years, without wrecks and journeys',()=>{
  const row=(year,title,rank=1,area='R',kind='b')=>[year,0,area,kind,rank,0,0,'','',title,title],rows=[row(-3,'far'),row(-1,'before'),row(1,'small',0),row(1,'great',2),row(1,'Wreck A'),row(1,'elsewhere',2,'g'),row(1,'trip',2,'R','x'),row(9,'later')]
  assert.deepEqual(eventsNear(rows,1).map(r=>r[9]),['great','small'])
  assert.deepEqual(eventsNear(rows,-2).map(r=>r[9]),['far','before'])
  assert.deepEqual(eventsNear(rows,40),[])
  assert.deepEqual(grouped([[0,0,'a'],[1,1,'b'],[9,9,'c']],3).map(g=>g[2]),[['a','b'],['c']])
})

/** As much of a page as the profiles need to build their cards. */
function element(tag){
  const classes=new Set()
  return {
    tag,children:[],dataset:{},style:{setProperty(){}},
    classList:{add:(...names)=>names.forEach(name=>classes.add(name)),remove:name=>classes.delete(name),toggle:(name,on)=>on?classes.add(name):classes.delete(name),contains:name=>classes.has(name)},
    setAttribute(){},addEventListener(){},remove(){},querySelector:()=>null,querySelectorAll:()=>[],
    get firstChild(){return this.children[0]},get lastChild(){return this.children.at(-1)},
    append(...parts){this.children.push(...parts)},appendChild(part){this.children.push(part)},replaceChildren(...parts){this.children=parts}
  }
}
const textOf=part=>part&&typeof part==='object'?[part.textContent||'',part.innerHTML||'',...part.children.map(textOf)].join(' '):String(part)

test('the page of every emperor, shogun and consul opens',async context=>{
  // Node knows no style sheets.
  const hooks=registerHooks({load:(url,about,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,about)}),{document,fetch,matchMedia,Option}=globalThis
  context.after(()=>{hooks.deregister();Object.assign(globalThis,{document,fetch,matchMedia,Option})})
  globalThis.document={createElement:element,createElementNS:(_,tag)=>element(tag)}
  globalThis.Option=function(text){return Object.assign(element('option'),{textContent:text})}
  globalThis.matchMedia=()=>({matches:false,addEventListener(){}})
  let reading=0
  globalThis.fetch=async file=>{reading++;try{return new Response(await readFile(new URL(file,root)))}finally{reading--}}
  const failed=context.mock.method(console,'error',()=>{})
  const {openProfiles}=await import('./rulerProfile.js'),{add}=await import('./consuls.js')
  const make=(tag,name='',...parts)=>{const el=element(tag);el.append(...parts.filter(part=>part||part===0));return el},press=(name,run,...parts)=>make('button',name,...parts)
  for(const lineage of ['rome','shoguns']){
    const data=await read(`lineages/${lineage}.json`)
    data.name=lineage
    data.people=new Map(data.people.map(p=>[p.key,{...p,folder:lineage,ruler:Boolean(p.terms)&&p.group!=='-'}]))
    if(lineage==='rome')data.extra=await add(data)
    const profiles=await openProfiles(data),people=[...data.people.values()].filter(profiles.has)
    assert.ok(people.length>(lineage==='rome'?1000:30),`${lineage}: ${people.length}`)
    for(const side of [0,1])for(const p of people){
      const words=pair=>pair?.[side]||pair?.[0]||'',tools={t:(...pair)=>pair[side],make,press,words,name:q=>words(q.name),face:()=>make('span'),date:(text,exact)=>dateText(text,side?'de':'en',exact),visit(){},event(){},chip:()=>make('button')}
      let page
      assert.doesNotThrow(()=>{page=profiles.page(p,tools)},`${lineage}: ${p.key}`)
      assert.doesNotMatch([...page.intro,page.board].map(textOf).join(' '),/NaN|undefined/,`${lineage}: ${p.key}`)
    }
    // Some cards fill themselves once their file is there, and only log what goes wrong.
    do await later();while(reading)
    for(let i=0;i<5;i++)await later()
    assert.deepEqual(failed.mock.calls.map(call=>String(call.arguments[0])).slice(0,3),[])
  }
})
