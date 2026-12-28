import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {faults,limits,placeText,reportLink} from './reportData.js'

test('the form on GitHub has a field for each one of the dialog',()=>{
  const ids=[...readFileSync(new URL('../.github/ISSUE_TEMPLATE/error.yml',import.meta.url),'utf8').matchAll(/^ {4}id: (\w+)$/gm)].map(m=>m[1])
  assert.deepEqual(ids.sort(),['kind','page','browser',...Object.keys(limits)].sort())
})
test('a report opens the form filled in, without empty fields',()=>{
  const link=new URL(reportLink({kind:'fact',subject:' Lützen & Co ',wrong:'a\nb',right:' ',page:'x',browser:''}))
  assert.equal(link.pathname,'/h3pdesign/Orbiseum/issues/new')
  assert.deepEqual(Object.fromEntries(link.searchParams),{template:'error.yml',title:'Fact: Lützen & Co',kind:'Fact',subject:'Lützen & Co',wrong:'a\nb',page:'x'})
})
test('the place names page, address and detail',()=>{
  assert.equal(placeText({title:'Ships · Orbiseum',hash:'#ships?ship=a',detail:'ship:a'}),'Ships · Orbiseum · https://orbiseum.com/#ships?ship=a · ship:a')
  assert.equal(placeText({}),'https://orbiseum.com/')
})
test('the longest report still fits into an address that GitHub accepts',()=>{
  const full=Object.fromEntries(Object.entries(limits).map(([id,n])=>[id,'Text '.repeat(n/5)]))
  assert.ok(reportLink({...full,kind:faults[2].id,page:'x'.repeat(450),browser:'x'.repeat(250)}).length<8000)
})
