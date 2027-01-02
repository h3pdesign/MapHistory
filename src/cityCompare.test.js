import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

// The module draws with the page, so only its two rules are read from it.
const code=await readFile(new URL('./cityCompare.js',import.meta.url),'utf8')
const rules=code.match(/^export const (latest|earlier)=.*$/gm).join('\n')
const {latest,earlier}=await import('data:text/javascript,'+encodeURIComponent(rules))
const jena=[[1775,['a','a']],[1799,['b','b']],[2026,['c','c']]]

test('a city is compared with its last period',()=>assert.equal(latest(jena),2026))
test('the year of the timeline is the past, unless it is close to the last period',()=>{
  assert.equal(earlier(jena,1810),1810)
  assert.equal(earlier(jena,2026),1775)
  assert.equal(earlier(jena,1950),1775)
})
