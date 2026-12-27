import test from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {clearness,describe,remain,roads,unpack,widthAt,window} from './roads.js'
import {geoOrthographic} from 'd3-geo'
import {nearby} from './routeCard.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/roads/'+file+'.json',import.meta.url)))
const map=await read('map'),remains=await read('remains'),sweden=await read('sweden'),east=await read('east')

test('every road has a period, a place, a known degree of certainty and a source',async()=>{
  const files=(await readdir(new URL('../public/roads',import.meta.url))).filter(f=>!/map|remains|sweden|east/.test(f))
  assert.deepEqual(files.map(f=>f.replace('.json','')).sort(),map.cells.map(c=>c.join('_')).sort())
  for(const [data,unit] of [[map,1000],[await read('0_40'),10000],[await read('20_40'),10000]]){
    const items=unpack(data,unit)
    assert.ok(items.length>500)
    for(const r of items){
      assert.ok('prmc'.includes(r.period)&&r.rank>=0&&r.rank<4&&[1,2,3,4].includes(r.course)&&r.first<=r.last&&r.card&&map.sources[r.card[2]])
      for(let i=0;i<r.points.length;i+=2)assert.ok(r.points[i]>-25&&r.points[i]<66&&r.points[i+1]>20&&r.points[i+1]<72)
    }
  }
})
test('roads written up by hand name their stops and their page',()=>{
  assert.ok(map.named.length>=40&&east.named.length===5)
  for(const [period,first,last,en,de,words,who,link,stops,lines] of [...map.named,...east.named]){
    assert.ok('prmc'.includes(period)&&first<last&&en&&de&&who&&stops.length>1&&lines.length,en)
    assert.ok(words.length&&words.every(w=>w.length===2&&w[0]&&w[1]),en)
    assert.equal(new URL(link).protocol,'https:')
  }
})
test('a card says how well the course is known, and does not guess the state of today',()=>{
  const card=describe({period:'r',course:1,first:-312,last:1500,card:['Via Appia','',0,-312]},map.sources)
  assert.deepEqual([card.names[0],card.dates[1]],['Via Appia','ab 312 v. Chr.'])
  assert.equal(card.text[0],'Course certain · Later use not proven · State today not recorded in the source')
  assert.match(describe({period:'c',course:3,first:1708,last:1757,card:[['Post road','Poststraße'],'',4,'']},map.sources).dates[0],/1708–1757/)
  const levelled=remains.rows.find(r=>r[1]===1)
  assert.match(remain(remains,levelled).text[0],/^Levelled/)
  const damaged=sweden.rows.find(r=>r[1]===5)
  assert.match(remain(sweden,damaged).text[0],/^Damaged/)
  assert.match(remain(sweden,damaged).theme.source,/lamning\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/)
  for(const [data,row] of [remains,sweden].flatMap(d=>d.rows.slice(0,3000).map(row=>[d,row]))){
    const about=remain(data,row)
    assert.ok(about.names.every(Boolean)&&about.dates.every(d=>d&&!/undefined/.test(d))&&/^https:/.test(about.theme.source))
  }
})
test('a map shows the roads of its last two hundred years, a view of all history none',()=>{
  assert.deepEqual(window([-753,476],{id:'rome200',span:[-91,374]}),[174,374])
  assert.deepEqual(window([1700,1750],{}),[1700,1750])
  assert.equal(window([-3000,2026],{}),null)
  assert.deepEqual(window(null,{year:1400}),[1400,1400])
})
test('a tap on a network finds the one road below it',()=>{
  const line=y=>({...unpack({about:[['','',0,'']],roads:[['r',0,2,98,500,0,0,y,1000,0]]},1000)[0]})
  const scale=5000,view={globe:false,lon:.5,lat:0,w:400,h:400,projection:{scale:()=>scale,translate:()=>[200,200]}}
  const [a,b]=[line(0),line(1000)],pick=item=>item===a?{names:['A','A'],dates:['1','1']}:{names:['B','B'],dates:['1','1']}
  assert.deepEqual(nearby([{lines:[a,b],quiet:true,pick}],view,200,202,9).map(f=>f.about.names[0]),['A'])
})

test('the roads of Europe load only when they are switched on, those of East Asia unless they are switched off',t=>{
  const asked=[],before=globalThis.fetch
  globalThis.fetch=async url=>{asked.push(String(url));return new Promise(()=>{})}
  t.after(()=>{globalThis.fetch=before})
  const show=view=>{asked.length=0;roads(()=>{}).base(null,{years:[100,200],projection:{scale:()=>500},lat:40,...view});return asked.length}
  assert.equal(show({lon:10}),0)
  assert.equal(show({lon:10,europeRoads:true}),1)
  assert.equal(show({lon:138}),1)
  assert.equal(show({lon:138,noRoads:true,europeRoads:true}),0)
})
test('after the last records the known network stays, and the panel says so',async t=>{
  const before=globalThis.fetch,doc=globalThis.document
  const element=()=>({append(...nodes){(this.nodes??=[]).push(...nodes)},getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})
  globalThis.fetch=async()=>({ok:true,json:async()=>map})
  globalThis.document={createElement:element}
  t.after(()=>{globalThis.fetch=before;globalThis.document=doc})
  const layer=roads(()=>{}),host=element(),ctx=new Proxy({},{get:()=>()=>{},set:()=>true})
  layer.controls(host,{},{id:'prussia',span:[1226,1947]})
  const note=host.nodes[1],view=(years,more)=>({years,europeRoads:true,theme:{id:'prussia',span:[1226,1947]},globe:true,lon:9,lat:52,w:390,h:310,alpha:1,marks:[],projection:geoOrthographic().rotate([-9,-52]).scale(2600).translate([195,155]),...more})
  layer.base(ctx,view([1920,1940]))
  await new Promise(done=>setTimeout(done,20))
  const show=(years,more)=>{const v=view(years,more);layer.base(ctx,v);return v.marks}
  const [old]=show([1920,1940])
  assert.ok(old.lines.length>100)
  assert.match(old.pick(old.lines[0]).text[0],/Later use not proven/)
  assert.match(note.textContent,/^Dark brown/)
  const [own]=show([1750,1800])
  assert.doesNotMatch(own.pick(own.lines[0]).text[0],/Later use/)
  assert.equal(note.textContent,'')
  show([1960,2000],{theme:{}})
  assert.match(note.textContent,/after 1950/)
  show([-3000,2000],{theme:{}})
  assert.match(note.textContent,/shorter span/)
})
test('smaller roads fade in with the zoom, main roads grow from a hairline to a band',()=>{
  assert.deepEqual([4,14,60,400].map(size=>clearness(0,size)),[1,1,1,1])
  assert.equal(clearness(1,14),0)
  assert.ok(clearness(2,55)>0&&clearness(2,55)<1)
  assert.equal(clearness(3,400),1)
  assert.ok(widthAt(4)<1&&widthAt(5000)>4)
})
