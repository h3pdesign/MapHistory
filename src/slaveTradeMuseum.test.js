import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {chart,drawable,numbers} from './slaveTradeMuseum/charts.js'
import {figures} from './slaveTradeMuseum/figures.js'
import {flows} from './slaveTradeMuseum/flows.js'
import {halls,pieces,ways} from './slaveTradeMuseum/halls.js'
import {people} from './slaveTradeMuseum/people.js'
import {sources} from './slaveTradeMuseum/sources.js'
import {works} from './slaveTradeMuseum/works.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8'),open=path=>existsSync(new URL('../public/'+path,import.meta.url))
const sum=list=>list.reduce((a,b)=>a+b,0),figure=id=>figures.find(f=>f.id===id),pair=(words,from)=>assert.ok(words.length===2&&words.every(s=>typeof s==='string'&&s.length),from)
function leads(ref,from){
  const [what,to]=ref.split(':')
  assert.ok({piece:()=>pieces.has(to),ship:()=>open(`ships/models/${to}.webp`),go:()=>ways[to]}[what]?.(),from+' leads to '+ref)
}
test('every figure, picture and person hangs once in the museum of the slave trade, with texts in two languages and links that exist',()=>{
  const hung=halls.flatMap(h=>h.hang)
  assert.equal(hung.length,new Set(hung).size)
  assert.deepEqual([...hung].sort(),[...figures,...works,...people].map(p=>p.id).sort())
  for(const p of [...figures,...works,...people]){
    for(const words of [p.name,p.text,p.what||p.role||p.painter])pair(words,p.id)
    if(p.quote)pair(p.quote,p.id)
    for(const ref of p.links)leads(ref,p.id)
    for(const id of p.from)assert.ok(sources.has(id),p.id+' names the source '+id)
  }
  for(const h of halls){
    pair(h.title,h.id);pair(h.text,h.id)
    for(const ref of [...h.links,...h.stand])leads(ref,h.id)
    if(h.voice?.[2])assert.ok(sources.has(h.voice[2]),h.id)
  }
})
test('every figure names its sources and gives its numbers as a table, and every source is used',()=>{
  const used=new Set([...figures,...works,...people].flatMap(p=>p.from).concat(halls.map(h=>h.voice?.[2])))
  for(const f of figures)assert.ok(f.from.length,f.id)
  assert.deepEqual([...sources.keys()].filter(id=>!used.has(id)),['baba'],'Ahmad Baba is told in the hall of the law')
  for(const {url} of sources.values())assert.ok(url.startsWith('https://')&&!url.includes('wikipedia'),url)
})
test('the numbers of the Atlantic trade agree with each other',()=>{
  const all=sum(figure('quarters').rows.map(r=>r[1]))
  assert.equal(all,12521335)
  assert.equal(all,figure('totals').rows[0].low)
  assert.equal(all,sum(figure('coasts').rows.flatMap(r=>r.cells)))
  // The table by flag and the one by coast are rounded each on its own.
  assert.ok(Math.abs(all-sum(figure('flags').rows.flatMap(r=>r.cells)))<100)
  for(const i of [0,1,2,3])assert.ok(Math.abs(sum(figure('coasts').rows.map(r=>r.cells[i]))-sum(figure('flags').rows.map(r=>r.cells[i])))<100,'century '+i)
  assert.equal(Math.round(sum(figure('arrivals').rows.map(r=>r.counted))/1e5),107)
  assert.equal(Math.round(sum(figure('peryear').atlantic.map(([a,b,n])=>n*(b===1866?16:b-a)))),all)
})
test('the Sahara by period adds up to the total, and both charts of the trades to the Islamic world agree',()=>{
  const sahara=figure('sahara').islamic
  assert.equal(sum(sahara.map(([a,b,n])=>n*(b-a))),figure('totals').rows[1].low)
  sahara.forEach(([a,b,n],i)=>{const [from,to,low]=figure('peryear').islamic[i];assert.deepEqual([from,to],[a,b]);assert.ok(low>=n)})
  const [,desert,red,east]=figure('totals').rows,lovejoy=figure('estimates').rows[1]
  assert.equal(desert.low+red.low+east.low,lovejoy.low)
  assert.equal(desert.low+red.high+east.low,lovejoy.high)
})
test('the charts can be drawn for a wall and a phone, and no bar is longer than its axis',()=>{
  for(const f of figures)if(drawable(f))for(const w of [900,340]){
    const svg=chart(f,w)
    assert.ok(!/NaN|undefined|Infinity/.test(svg),f.id)
    assert.ok(svg.includes('data-tip'),f.id)
  }
  for(const f of figures.filter(f=>f.max))for(const r of f.rows)for(const n of r.cells?.flat()||[r.high||r.low||r.counted])assert.ok(n<=f.max,f.id)
  assert.equal(typeof numbers,'function')
})
test('the bands on the globe have the numbers of the charts',()=>{
  const flow=id=>flows.find(f=>f.id===id),[,desert,red,east,ships,tatars,barbary]=figure('totals').rows,landed=figure('arrivals').rows.map(r=>r.counted)
  assert.equal(flow('brazil').low,landed[0]);assert.equal(flow('caribbean').low,landed[1]+landed[3]+landed[4]+landed[7]);assert.equal(flow('spanish').low,landed[2]);assert.equal(flow('america').low,landed[5])
  for(const [id,row] of [['middle',desert],['redsea',red],['arabia',east],['islands',ships],['blacksea',tatars],['barbary',barbary]])assert.deepEqual([flow(id).low,flow(id).high],[row.low,row.high],id)
})
test('every picture is free and has its files, and events on the map exist',()=>{
  const pictures=JSON.parse(read('./slaveTradeMuseum/pictures.json'))
  assert.deepEqual(Object.keys(pictures).sort(),[...works,...people].map(p=>p.id).sort())
  for(const [id,[w,h,file,,licence]] of Object.entries(pictures)){
    assert.ok(w>0&&h>0&&file&&/^(Public domain|CC0|CC BY|No restrictions)/.test(licence)&&!/NC|ND/.test(licence),id)
    assert.ok(open(`slavetrade/${id}.webp`),id)
  }
  for(const {id} of works)assert.ok(open(`slavetrade/large/${id}.avif`),id)
  assert.ok(open('slavetrade/flows.webp')&&open('start/slavetrade.webp'))
  const events=new Set(readdirSync(new URL('../data/',import.meta.url)).filter(f=>f.startsWith('chronology')).flatMap(f=>read('../data/'+f).split('\n')).map(row=>{const [head,en]=row.split('|');return head.replace('~','').split('/')[0].trim().split(' ')[0]+' '+en?.trim()}))
  for(const [id,[href]] of Object.entries(ways)){const event=href.split('event=')[1];if(event)assert.ok(events.has(event),id+': '+event)}
})
