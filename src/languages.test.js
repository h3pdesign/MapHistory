import test from 'node:test'
import assert from 'node:assert/strict'
import {files,keyOf,rows,translatable} from '../scripts/languages.mjs'

test('each line of src/languages has four texts with the same values, and no text stands twice',()=>{
  const seen=new Map()
  for(const file of files())for(const row of rows(file)){
    const [en]=row
    assert.equal(row.length,4,file+': '+en)
    assert.ok(row.every(text=>text.trim()),file+': '+en)
    assert.ok(!seen.has(en),`${en}: in ${seen.get(en)} and ${file}`)
    seen.set(en,file)
    const holes=text=>(text.match(/\{\d*\}/g)||[]).length
    for(const text of row)assert.equal(holes(text),holes(en),file+': '+text)
  }
})
test('the build leads every choice between English and German through the other languages',()=>{
  const line=(code,known=new Set)=>translatable(code,known)?.split('\n')[0]??code
  for(const [code,expected] of [
    ["const t=(en,de)=>language==='de'?de:en","const t=(en,de)=>$say(language==='de'?de:en,de)"],
    ["a=language==='de'?'Merkur':'Mercury'","a=$say(language==='de'?'Merkur':'Mercury','Merkur')"],
    ["a=names[language==='de'?1:0]","a=$say(names[language==='de'?1:0])"],
    ["const german=Number(language==='de');a=p?.names[german]","const german=Number(language==='de');a=$say(p?.names[german])"],
    ["a=p.names[german].split(' ')","a=$say(p.names[german]).split(' ')"],
    ["a=german&&thing.german||thing.name","a=$say(german&&thing.german||thing.name)"],
    ["a=row[language]","a=$say(row[$column(language)])"],
    ["lands[language]??=1;a=lands[language]","lands[language]??=1;a=lands[language]"],
    ["n.toLocaleString(language==='de'?'de':'en')","n.toLocaleString($place(language==='de'?'de':'en'))"],
    // Keys of data, places in a row and targets stay as they are.
    ["a=q[language==='de'?'de':'en']","a=q[language==='de'?'de':'en']"],
    ["names[german]=1","names[german]=1"]
  ])assert.equal(line(code),expected)
  assert.equal(line('a=`${n} castles`',new Set(['{} castles'])),'a=$phrase`${n} castles`')
  assert.equal(line('a=`${n} houses`',new Set(['{} castles'])),'a=`${n} houses`')
  assert.equal(keyOf(['',' castles']),'{} castles')
})
