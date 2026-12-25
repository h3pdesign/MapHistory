import test from 'node:test'
import assert from 'node:assert/strict'
import {readingTime} from './readingTime.js'

test('a step of a playback stays longer the more there is to read',()=>{
  assert.equal(readingTime('',4500),4500)
  assert.equal(readingTime('x'.repeat(200),4500),15000)
})
