import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {credited,describe,eras,state,unpack,unpackDetail} from './greatWall.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/greatwall/'+file+'.json',import.meta.url)))
const map=unpack(await json('map')),detail=unpackDetail(await json('detail'),map.works),work=id=>map.works.find(w=>w.id===id)
const reach=list=>[Math.min(...list.map(s=>s.centre[0]-s.reach)),Math.max(...list.map(s=>s.centre[0]+s.reach))]

test('every wall, pass and building has a card in two languages with a source',()=>{
  assert.equal(new Set(map.works.map(w=>w.id)).size,map.works.length)
  const towers=detail.towers.flatMap(c=>c.list).filter(t=>t.name).map(t=>({about:describe(t,map.works)}))
  for(const {about} of [...map.works,...map.passes,...detail.rooms,...detail.forts,...towers]){
    for(const words of [about.names,about.dates,about.text])assert.ok(words.length===2&&words.every(w=>w&&typeof w==='string'&&!/undefined|NaN/.test(w)),about.names[0])
    assert.ok(about.theme.credit&&about.theme.source.startsWith('https://'),about.names[0])
  }
  assert.equal(credited('https://whc.unesco.org/en/list/438/').credit,'UNESCO')
})
test('every wall has a course within the north of China and Mongolia',()=>{
  map.works.forEach((w,i)=>{
    const far=map.lines[i].flat(),near=detail.lines[i].flat()
    assert.ok(far.length&&near.length,w.id)
    for(const s of [...far,...near])assert.ok(s.centre[0]>88&&s.centre[0]<127&&s.centre[1]>31.5&&s.centre[1]<52,w.id)
    assert.ok(w.first<w.last&&w.era in eras,w.id)
  })
})
test('the walls follow the years: the Ming wall reaches from Jiayuguan to the Yalu',()=>{
  const at=years=>map.lines.filter((_,i)=>state(map.works[i],years)===2).flat(2)
  const [west,east]=reach(at([1600,1600]))
  assert.ok(west<98.4&&east>124.4)
  assert.ok(reach(at([-100,-90]))[0]<91.5)
  assert.equal(state(work('badaling'),[-100,200]),0)
  assert.equal(state(work('qin'),[1500,1600]),1)
  assert.equal(state(work('qin'),null),2)
})
