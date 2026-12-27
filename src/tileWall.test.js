import test from 'node:test'
import assert from 'node:assert/strict'
import {grouped} from './tileWall.js'

test('items are grouped by a list of keys, or by the keys as they are met',()=>{
  const items=[['Krak','Syria'],['Bodiam','England'],['Leeds','England']],land=item=>item[1]
  assert.deepEqual(grouped(items,land,['England','Wales','Syria']).map(([key,all])=>[key,all.length]),[['England',2],['Syria',1]])
  assert.deepEqual(grouped(items,land).map(([key,all])=>[key,all.length]),[['Syria',1],['England',2]])
})
