import test from 'node:test'
import assert from 'node:assert/strict'
import {between,lost,navies,sources,wars} from './naviesData.js'
import {battles} from './battles/index.js'
import {sectionOf} from './links.js'

test('every ship of the list is complete and stands in the right war',()=>{
  const years=[[1914,1918],[1939,1945]]
  lost.forEach((ships,war)=>{
    assert.equal(new Set(ships.map(s=>s.name[0]+s.navy)).size,ships.length)
    for(const s of ships){
      assert.ok([...navies,'ot'].includes(s.navy)&&[...navies,'ot','-'].includes(s.by),s.name[0])
      assert.match(s.kind,/^[bkcer]$/,s.name[0])
      assert.match(s.cause,/^[gsamtcxwo]$/,s.name[0])
      assert.match(s.date,/^\d{4}(-\d\d-\d\d)?$/,s.name[0])
      assert.ok(+s.date.slice(0,4)>=years[war][0]&&+s.date.slice(0,4)<=years[war][1],s.name[0])
      assert.ok(s.place[0]&&s.place[1],s.name[0])
      // An accident or the own crew has nobody behind it. A mine can be one's own.
      if('xwo'.includes(s.cause))assert.equal(s.by,'-',s.name[0])
      else if(s.cause!=='m')assert.notEqual(s.by,'-',s.name[0])
      assert.ok(s.by===s.navy?s.navy==='ot':true,s.name[0])
    }
  })
})
test('large ships lost agree with the totals of the sources',()=>{
  const count=(war,navy,kinds)=>lost[war].filter(s=>s.navy===navy&&kinds.includes(s.kind)).length
  // JANAC: 11 battleships, 21 carriers with escort carriers, 41 cruisers of all kinds.
  assert.deepEqual(['bk','ce','r'].map(k=>count(1,'jp',k)),[11,21,41])
  // Admiral King, appendix C.
  assert.deepEqual(['bk','ce','r'].map(k=>count(1,'us',k)),[2,11,10])
  assert.equal(count(0,'uk','b'),13)
  assert.equal(count(0,'uk','k'),3)
  assert.equal(between(1,'uk','jp').length,8)
})
test('fleets, dead, trade and battles are complete and lead to pages that exist',()=>{
  for(const war of wars){
    assert.deepEqual(war.fleets.map(f=>f.navy),navies)
    assert.deepEqual(war.dead.map(d=>d[0]),navies)
    for(const f of war.fleets)assert.ok(f.strength.length===5&&f.lost.length===5&&[...f.strength,...f.lost].every(Number.isInteger))
    for(const id of [...war.fleets.flatMap(f=>f.from),...war.dead.flatMap(d=>d[5]),...war.more.map(m=>m[5])])assert.ok(sources[id],id)
    for(const [date,name,winner,losers,text,target] of war.battles){
      assert.ok(name[1]&&text[1],date)
      assert.ok([...navies,'ot',''].includes(winner)&&losers.split(' ').every(id=>[...navies,'ot'].includes(id)),name[0])
      if(target)assert.ok(target.startsWith('history?')||battles.some(b=>b.id===target),target)
    }
  }
  assert.equal(wars[1].uboats.reduce((n,u)=>n+u[1],0),785)
  assert.equal(sectionOf('#navies?war=1'),'navies')
})
