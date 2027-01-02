import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {order,share} from './dockOrder.js'

test('a bar with room shows all its controls',()=>assert.deepEqual(share(['light','names','photo'],3),[['light','names','photo'],[]]))
test('what does not fit goes behind More, which takes a place itself, and the order stays',()=>{
  const ids=['light','year','cut','names','sound','photo','full','closer','away','home'],[front,rest]=share(ids,7)
  assert.equal(front.length,6);assert.deepEqual([...front,...rest].toSorted(),ids.toSorted())
  assert.deepEqual(front,ids.filter(id=>front.includes(id)))
  for(const id of ['light','year','photo','full'])assert.ok(front.includes(id),id)
})
test('every control can go behind More',()=>{for(const id of order)assert.equal(share([id,...order.filter(o=>o!==id)],1)[0].length,1)})
test('the 3D places have the shared bar',()=>{
  for(const file of ['castles','cityView','walks','aboardView','moon','zeppelins','waterloo'])assert.match(readFileSync(new URL(`./${file}.js`,import.meta.url),'utf8'),/stageDock\(/,file)
})
