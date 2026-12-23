import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chart,fill} from './questionCharts.js'

const read=async name=>JSON.parse(await readFile(new URL('../forschungsfragen/'+name,import.meta.url),'utf8'))
const content=await read('fragen.json'),results=await read('ergebnisse/ergebnisse.json')

test('Every question has a figure and texts whose numbers exist in both languages',()=>{
  for(const q of content.fragen)for(const lang of ['de','en']){
    for(const part of ['titel','erwartung','gegen','befund','bedeutung','grenzen','abbildung'])assert.doesNotMatch(fill(q[part][lang],results,lang),/[{}]|NaN/)
    const svg=chart(q.id,results,lang)
    assert.match(svg,/^<svg /)
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
  }
  assert.throws(()=>fill('{F1.none}',results),/No result/)
})
test('Verdicts follow the fixed rules',()=>{
  const {F1,F2,F3,F4,F5,F6}=results
  const supported={F1:F1.p<.05&&F1.intervall[0]>0,F2:F2.p<.05&&F2.abstand_m>F2.null_mittel,F3:F3.p<.05&&F3.median_m<F3.null_mittel,F4:F4.p<.05&&F4.differenz>0,F5:F5.p<.05&&F5.differenz<0,F6:F6.p<.05}
  for(const q of content.fragen)assert.equal(q.ergebnis==='gestuetzt',supported[q.id],q.id)
})
test('Published dates use open sources only',async()=>{
  const rows=(await readFile(new URL('../forschungsfragen/daten/c14.csv',import.meta.url),'utf8')).trim().split('\n').slice(1)
  assert.equal(rows.length,2742)
  assert.ok(rows.every(r=>/,(P3K14C_2025_07|XRONOS)$/.test(r)))
})
