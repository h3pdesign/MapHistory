import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=name=>JSON.parse(readFileSync(new URL('../public/'+name,import.meta.url)))
const both=(words,about)=>assert(words.length===2&&words.every(Boolean),about)
test('every inventor and musician has a fuller life in both languages',()=>{
  const lives=read('inventors/lives.json')
  for(const [key] of read('inventors/map.json').people)both(lives[key]||[],key)
  const more=read('art/musicians.json')
  for(const [key,{kind}] of Object.entries(read('art/art.json').people)){
    if(kind!=='musician')continue
    const {t,stations,works}=more[key]
    both(t,key)
    assert(stations.length,key)
    for(const {y,n} of stations){assert(Number.isInteger(y),key);both(n,key)}
    for(const {y,n,t} of works){assert(Number.isInteger(y),key);both(n,key);both(t,key)}
  }
})
test('the texts on how inventions work belong to an invention',()=>{
  const known=new Set(read('inventions/browse.json').inventions.map(([year,title])=>year+' '+title)),{texts,inventions}=read('inventions/details.json')
  for(const words of texts)both(words,words[0])
  for(const [event,numbers] of Object.entries(inventions)){
    assert(known.has(event),event)
    assert(numbers.length&&numbers.every(i=>texts[i]),event)
  }
})
