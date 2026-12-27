import test from 'node:test'
import assert from 'node:assert/strict'
import {search,termsOf} from './searchRank.js'

const entry=(name,words=name,more={})=>({names:[name,name],words:words.toLowerCase(),...more})
const names=(entries,query)=>search(entries,termsOf(query),4,'en').best.map(e=>e.names[0])
test('the best names come first and accents do not matter',()=>{
  assert.deepEqual(names([entry('The death of Rome'),entry('Rome'),entry('Romeo'),entry('Jerome')],'Röme'),['Rome','Romeo','The death of Rome'])
})
test('loose entries are also found inside of words, but last',()=>{
  assert.deepEqual(names([entry('Jerome','jerome',{loose:true}),entry('Rome','rome',{loose:true})],'rome'),['Rome','Jerome'])
})
test('a longer word also finds the names that hold it, but last',()=>{
  assert.deepEqual(names([entry('Wollhaarmammut'),entry('Mammut')],'Mammut'),['Mammut','Wollhaarmammut'])
  assert.deepEqual(names([entry('Jerome')],'rome'),[])
})
test('an empty or strange search finds nothing and does not fail',()=>{
  assert.equal(search([entry('Rome')],termsOf('  '),4,'en').count,0)
  assert.equal(search([entry('Rome')],termsOf('(*['),4,'en').count,0)
})
test('a name that ends with the words comes before one in which they only begin a longer word',()=>{
  assert.deepEqual(names([entry('Friedrich III.'),entry('Friedrich II. von Preußen')],'Friedrich II'),['Friedrich II. von Preußen','Friedrich III.'])
})
