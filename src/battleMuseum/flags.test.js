import test from 'node:test'
import assert from 'node:assert/strict'
import {battles,loadBattle} from '../battles/index.js'
import {flagFor,known} from './flags.js'

test('every formation of a land battle has a flag, or none on purpose',async()=>{
  for(const {id} of battles.filter(b=>!b.sea))for(const unit of (await loadBattle(id)).units){
    const key=flagFor(id,unit)
    assert.ok(known(key),`${id}: ${unit[2]} (${key}). Add the battle to carried in src/battleMuseum/flags.js`)
    if(key===null)assert.ok(['marathon','cannae'].includes(id),`${id}: ${unit[2]} has no flag`)
  }
})
