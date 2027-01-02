import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {grown} from '../scripts/text-size.mjs'
import {nearest} from './textSize.js'

test('every size of text in pixels grows with the setting, headings half as much',()=>{
  assert.equal(grown('13px'),'calc(13px*var(--text-size))')
  assert.equal(grown('28px'),'calc(28px*var(--heading-size))')
  assert.equal(grown("550 12px/1.3 'Inter Variable',sans-serif"),"550 calc(12px*var(--text-size))/1.3 'Inter Variable',sans-serif")
  assert.equal(grown('clamp(10px,2.9vw,11.5px)'),'calc(clamp(10px,2.9vw,11.5px)*var(--text-size))')
  for(const same of ['inherit','.86em','0','calc(12.5*var(--u))'])assert.equal(grown(same),same)
})
test('a size grows only once, or PostCSS would never finish',()=>{
  for(const size of ['13px','28px','normal 21px/1.2 var(--serif)'])assert.equal(grown(grown(size)),grown(size))
})
test('the size of the device leads to the nearest step, never below the plain size',()=>{
  assert.deepEqual([12/16,1,20/16,23/17,53/17].map(nearest),[1,1,1.3,1.3,1.5])
})
test('the page sets both factors',()=>{
  const css=readFileSync(new URL('./style.css',import.meta.url),'utf8')
  assert.match(css,/--text-size:1;--heading-size:calc/)
})
