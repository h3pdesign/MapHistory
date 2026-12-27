import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {made,sharpPictures} from '../scripts/sharp.mjs'
import {sharpName} from './sharpName.js'

test('every sharp picture of the museum of ships has its file, and most still show the same model',()=>{
  const all=Object.keys(made())
  for(const src of all)assert.ok(existsSync(new URL('../public/ships/large/'+sharpName(src),import.meta.url)),src)
  assert.equal(new Set(all.map(sharpName)).size,all.length)
  assert.ok(sharpPictures().length>all.length/2,'Run node scripts/sharp-pictures.mjs')
})
