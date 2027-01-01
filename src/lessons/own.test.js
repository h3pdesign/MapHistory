import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {facts,gaps,match,order,tasksOf,truths} from './own.js'
import {qr} from './qr.js'

const vasa={name:'Vasa',text:['King Gustav Adolf had the Vasa built for his war with Poland. In 1961 she was raised almost whole from the harbour.','Her captain was set free in 1628 after a hearing. A gust pushed her over after about 1,300 metres.'],
  facts:[['Built','1627, Stockholm'],['Crew','450']],dates:[[1628,'Sinks off Stockholm'],[1626,'Laid down'],[1961,'Raised'],[1956,'Found in 1956']]}
const others=[{name:'Bodiam Castle',year:1385,text:['A rich knight built this house in the middle of a wide moat.']},{name:'Krak des Chevaliers',year:1142,text:['The Knights of Saint John made it the strongest fortress in Syria.']},{name:'Aggstein',year:-20,text:['Aggstein stands on a rock above the Danube in Austria.']}]

test('a gap holds a word of the text, each only once and never the name of the page',()=>{
  const all=vasa.text.join(' ')
  for(const seed of [1,2,3]){
    const rows=gaps([vasa],seed)
    assert.ok(rows.length>2)
    for(const r of rows)assert.ok(all.includes(r.before+r.word+r.after)&&r.word!=='Vasa')
    assert.equal(new Set(rows.map(r=>r.word)).size,rows.length)
  }
  assert.deepEqual(gaps([{name:'',text:['Short.']}],1),[])
})
test('half of the statements are wrong, and the right year is known',()=>{
  const all=vasa.text.join(' ')
  for(const seed of [1,2,3]){
    const rows=truths([vasa],seed)
    assert.equal(rows.length,2)
    assert.equal(rows.filter(r=>r.right).length,1)
    for(const r of rows){assert.equal(all.includes(r.text),r.right);assert.ok(all.includes(r.was))}
  }
  assert.deepEqual(truths([{name:'',text:['She was pushed over after about 1,300 metres, with 1500 m to go.']}],1),[])
})
test('rows are in their order, from the pages themselves or from the dates of one',()=>{
  assert.deepEqual(order([vasa]).map(r=>r[0]),[1626,1628,1961])
  assert.deepEqual(order(others).map(r=>r[1]),['Aggstein','Krak des Chevaliers','Bodiam Castle'])
  assert.deepEqual(order([others[0]]),[])
})
test('a text to match does not hold its name',()=>{
  assert.deepEqual(match(others),[])
  assert.equal(match([...others.slice(0,2),vasa]).length,3)
  assert.ok(match([...others.slice(0,2),vasa]).every(([name,line])=>!line.includes(name)))
})
test('a page without facts or dates still makes a sheet',()=>{
  assert.deepEqual(facts([{name:'x',text:[]}]),[])
  assert.deepEqual(tasksOf({items:[{name:'x',text:[],facts:[],dates:[]}],seed:1}),{gap:[],truth:[],facts:[],order:[],match:[]})
})
// Read with zxing on 1 January 2027, versions 2 to 10. The sums notice any change.
test('the codes are those that were read',()=>{
  const sum=text=>createHash('sha256').update(qr(text)[1]).digest('hex').slice(0,12)
  const address=n=>'https://orbiseum.com/#history?event='+'%C3'.repeat(99).slice(0,n-36)
  assert.deepEqual(['https://orbiseum.com/#rome-3d',address(100),address(265)].map(sum),['13509b9af7ed','e6be13aec6b3','f9d9dd1cf2fa'])
  assert.equal(qr('x'.repeat(300)),null)
})
