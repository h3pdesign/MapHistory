import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadBattle} from '../battles/index.js'
import {packSea} from '../../scripts/tv-sea.mjs'

// The Apple TV app is built from the sea scene of the website. This fails when the scene uses something its packer does not know.
test('Apple TV can still pack the sea battles',async()=>{
  const folder=await mkdtemp(join(tmpdir(),'sea-'))
  try{
    await packSea(null,[await loadBattle('nile')],join(folder,'Sea.metal'))
    assert.match(await readFile(join(folder,'Sea.metal'),'utf8'),/waterVertex/)
  }finally{await rm(folder,{recursive:true})}
})
