import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {exhibits,mergeShelves,readRoutes,shareAddress} from './collectionData.js'

test('links contain only public addresses, one per exhibit',()=>{
  const rows=[...exhibits].map(([link,step])=>{
    assert(existsSync(new URL('../public/'+step[3]+'.webp',import.meta.url)))
    return {link,note:'private',paths:[[[1,2]]]}
  })
  const share=shareAddress([...rows,rows[0]])
  assert(!share.includes('private')&&!share.includes('paths'))
  const routes=new URLSearchParams(new URL(share).hash.split('?')[1]).get('collection')
  assert.deepEqual(readRoutes(routes,()=>true),[...exhibits.keys()])
  assert.deepEqual(readRoutes('["javascript:alert(1)","#invalid","#ships"]',v=>v!=='#invalid'),['#ships'])
})
test('newer deletion wins over stale edits, independent of merge order',()=>{
  const a=[{id:'one',time:2},{id:'two',time:4}],b=[{id:'one',time:3,deleted:true}]
  assert.deepEqual(mergeShelves(a,b),[...b,a[1]])
  assert.deepEqual(mergeShelves(a,b),mergeShelves(b,a))
})
