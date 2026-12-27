import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {unpack} from './megalithMap.js'
import {alive,dates,groups,house} from './ordersMap.js'
import {distance,orderColours} from './orderColours.js'
import {habit} from './habits.js'
import {days,figuresOf,hours,models,orderOf,planOrders} from './monasteryLife.js'
import {cities} from './plans.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/orders/'+file+'.json',import.meta.url)))
const [map,list,ways]=await Promise.all(['map','sites','overview'].map(read))
const chunks=unpack(list),n=list.kind.length
test('every order has a family, two names and a text with its source',()=>{
  for(const [group,en,de,year,,lon,lat,count,[text,german,url]] of map.orders){
    assert.ok(groups[group],en)
    assert.ok(en&&de&&text&&german&&count>=0&&year>=250&&year<=2026,en)
    assert.ok(Math.abs(lon)<=180&&Math.abs(lat)<=90,en)
    assert.match(url,/^https:\/\//,en)
    assert.doesNotMatch(url,/wikipedia/,en)
  }
})
test('every house has an order, a place, a register number and years in order',()=>{
  assert.equal(map.total,n+map.best.length)
  assert.equal(list.counts.reduce((a,b)=>a+b),n)
  for(const part of [list.land,list.name,list.ref,list.date,list.first,list.last])assert.equal(part.length,n)
  assert.equal(list.at.length,n*2)
  assert.ok(list.kind.every(kind=>map.orders[kind])&&list.land.every(land=>list.lands[land]!==undefined))
  assert.ok(list.ref.every(ref=>Number.isInteger(ref)&&ref>0))
  assert.ok(list.first.every((first,i)=>!list.last[i]||first<=list.last[i]))
  for(const [kind,first,last,,,en,de,[text]] of map.best)assert.ok(map.orders[kind]&&(!last||first<last)&&en&&de&&text,en)
  assert.ok(list.pairs.every(i=>i>=0&&i<n+map.best.length)&&list.pairs.length%2===0)
  assert.equal(chunks.at(-1).from+chunks.at(-1).points.length/2,n)
})
test('few houses show from afar',()=>{
  const shown=size=>chunks.reduce((sum,chunk)=>sum+(chunk.step<=size?chunk.points.length/2:0),0)
  assert.ok(shown(3)<200)
  assert.equal(shown(1e4),n)
})
test('the card of a house names its order, its years and its register',()=>{
  const own={steps:[0],counts:[2],at:[-30000,470000,10,10],kind:[0,0],land:[0,0],lands:['FR'],name:['Pontigny',['Abbey','Abtei']],ref:[12,7],date:[[1114,9,1791,9],[0,1803,9]]}
  const data={orders:[['W','Cistercians','Zisterzienser',1098,'',0,0,2,['a','b','https://x']]],list:own,chunks:unpack(own)},[a,b]=[house(data,0,0),house(data,0,1)]
  assert.deepEqual(a.names,['Pontigny','Pontigny'])
  assert.deepEqual(b.names,['Abbey','Abtei'])
  assert.deepEqual(a.record[3],[['f',1114,9,0,''],['x',1791,9,0,'']])
  assert.deepEqual(b.record[3],[['x',1803,9,0,'']])
  assert.deepEqual(a.record[7],['https://www.wikidata.org/wiki/Q12'])
  assert.deepEqual(dates(),[])
})
test('a house shows from its foundation to its end, among other maps only if that year is known',()=>{
  assert.ok(alive(1114,1791,true,[1200,1300],true)&&!alive(1114,1791,true,[900,1000],false)&&!alive(1114,1791,true,[1800,1900],false))
  assert.ok(alive(1098,0,false,[1200,1300],false)&&!alive(1098,0,false,[1200,1300],true))
})
test('every named order has an origin, a rule, a way of life and a habit with its source',()=>{
  assert.equal(ways.length,map.orders.findIndex(order=>order[0]==='U'))
  ways.forEach(([key,older,founder,[end,sort],rule,life,who,spec,words,source,size,centuries,lands],k)=>{
    assert.ok(founder[0]&&founder[1]&&'BAFCSO'.includes(rule)&&/^[chpkntmr]+$/.test(life)&&['m','w','mw'].includes(who),key)
    assert.ok([0,1,2,3].includes(sort)&&(sort===0||sort===3&&!end||end>map.orders[k][3]),key)
    for(const [parent] of older)assert.ok(parent!==k&&map.orders[parent][3]<=map.orders[k][3],key)
    assert.ok(!spec||words&&/^<svg/.test(habit(spec)),key)
    if(source){assert.match(source[1],/^https:/,key);assert.doesNotMatch(source[1],/wikipedia/,key)}
    if(size)assert.ok(size[0]&&size[1],key)
    assert.ok(centuries.reduce((sum,[,n])=>sum+n,0)<=map.orders[k][7]&&lands.length<=6,key)
  })
})
test('every order has a colour of its own on which the white sign can be read',()=>{
  const colours=orderColours(map.orders,groups),light=hex=>[1,3,5].reduce((sum,i,n)=>{
    const c=parseInt(hex.slice(i,i+2),16)/255
    return sum+[.2126,.7152,.0722][n]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
  },0)
  assert.equal(new Set(colours).size,map.orders.length)
  colours.forEach((colour,k)=>{
    assert.ok(1.05/(light(colour)+.05)>=3,map.orders[k][1])
    for(const other of colours.slice(k+1))assert.ok(distance(colour,other)>.02,map.orders[k][1])
  })
})
test('every second figure has a name, a picture and words with a source',()=>{
  assert.ok(ways.filter(way=>way[13]).length>=16)
  ways.forEach((way,k)=>{
    const drawn=figuresOf(way,map.orders[k][0])
    assert.equal(drawn.length,(way[7]?1:0)+(way[13]?1:0),way[0])
    for(const [name,figure] of drawn)assert.ok(name[0]&&name[1]&&/^<svg/.test(habit(figure,way[5])),way[0])
    if(!way[13])return
    const [,,words,[,url]]=way[13]
    assert.ok(words[0]&&words[1],way[0])
    assert.match(url,/^https:/,way[0])
    assert.doesNotMatch(url,/wikipedia/,way[0])
  })
})
test('every ground plan in the museum has a picture and a known order',async()=>{
  const plans=cities.filter(city=>city.region==='monasteries'),ids=plans.map(({id})=>id)
  assert.ok(Object.values(planOrders).flat().every(id=>ids.includes(id)))
  for(const {id} of plans){
    assert.ok(!orderOf[id]||ways.some(way=>way[0]===orderOf[id]),id)
    assert.match(await readFile(new URL('../public/orders/plans/'+id+'.svg',import.meta.url),'utf8'),/^<svg/,id)
  }
})
test('each day runs from midnight in order, and every room of the patterns has two names',()=>{
  for(const {name,parts} of days){
    assert.equal(parts[0][0],0,name[0])
    assert.ok(parts.every(([from,kind],i)=>hours[kind]&&from<24&&(!i||from>parts[i-1][0])),name[0])
  }
  for(const {id,rooms} of models)for(const [,,,title,text] of rooms)assert.ok(!title||title[0]&&title[1]&&text[0]&&text[1],id)
})
