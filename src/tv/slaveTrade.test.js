import test from 'node:test'
import assert from 'node:assert/strict'
import {figures} from '../slaveTradeMuseum/figures.js'
import {drawable} from '../slaveTradeMuseum/charts.js'
import {language} from '../i18n.js'
import {chartOf,packSlaveTrade,tableOf} from '../../scripts/tv-slavetrade.mjs'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'

test('the TV app gets every chart of the slave trade with its marks in both languages',()=>{
  const before=language,drawn=figures.filter(drawable)
  assert.ok(drawn.length>12)
  for(const figure of drawn){
    const [en,de]=chartOf(figure)
    assert.ok(en.marks.length>1,figure.id);assert.equal(en.marks.length,de.marks.length,figure.id)
    assert.notDeepEqual(en.marks,de.marks,figure.id)
    for(const mark of en.marks.keys())assert.ok(en.shapes.some(s=>s.mark===mark),figure.id+' '+mark)
    for(const s of en.shapes)assert.doesNotMatch(JSON.stringify(s),/NaN|undefined|null/,figure.id)
  }
  assert.equal(language,before)
  assert.ok(chartOf(figures.find(f=>f.id==='totals'))[0].shapes.some(s=>s.hatch))
})
test('the laws come as a list too',()=>{
  const ends=figures.find(f=>f.id==='ends'),table=tableOf(ends)
  assert.equal(table.rows.length,ends.rows.length);assert.deepEqual(table.rows[0][0],['1761','1761']);assert.notEqual(...table.rows[0][1])
})
test('a link of the museum that the app does not know stops the build',async()=>{
  const out=await mkdtemp(tmpdir()+'/slavetrade-')
  try{await assert.rejects(packSlaveTrade({out,save:async()=>{},known:new Map}),/No page for the museum/)}finally{await rm(out,{recursive:true})}
})
