import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chapter} from './greekMap.js'
import {before} from './romanMap.js'

test('the Greek world passes from the colonies to Alexander and Rome',()=>{
  for(const [years,map] of [[undefined,'colonies'],[[-6750,415],'colonies'],[[-750,-433],'colonies'],[[-334,-331],'wars'],[[-480,-146],'wars'],[[-20,150],'rome']])assert.equal(chapter(years),map,String(years))
})
test('the Roman world shows the Punic Wars before 91 BCE only',()=>{
  assert.deepEqual(before([-218,-203]),[-218,-203])
  assert.deepEqual(before([-140,-100]),[-146,-146])
  for(const years of [undefined,[-91,-78],[-814,616]])assert.equal(before(years),null)
})
test('the joined maps offer campaigns that exist',async()=>{
  for(const [code,constant,file] of [['greekMap','colonies','phoenicia'],['greekMap','wars','alexander'],['romanMap','punic','phoenicia']]){
    const text=await readFile(new URL(code+'.js',import.meta.url),'utf8')
    const {campaigns}=JSON.parse(await readFile(new URL(`../public/campaigns/${file}.json`,import.meta.url)))
    const ids=text.match(new RegExp(`\\b${constant}=\\[(.*?)\\]`))[1].match(/\w+/g)
    for(const id of ids)assert.ok(campaigns.some(c=>c.id===id),id)
  }
})
