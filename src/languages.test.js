import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {datedText} from './i18n.js'
import {areas,files,keyOf,reached,rows,translatable,waiting} from '../scripts/languages.mjs'

test('each line of src/languages has four texts with the same values, and no text stands twice',()=>{
  const check=(file,seen)=>{
    for(const row of rows(file)){
      const [en]=row
      assert.equal(row.length,4,file+': '+en)
      assert.ok(row.every(text=>text.trim()),file+': '+en)
      assert.ok(!seen.has(en),`${en}: in ${seen.get(en)} and ${file}`)
      seen.set(en,file)
      // Numbered values may be left out, such as the English ending of "4th", but have to exist.
      const holes=text=>text.match(/\{\d*\}/g)||[],many=holes(en).length
      for(const text of row){
        const own=holes(text)
        assert.ok(own.length&&own.every(hole=>hole!=='{}')?own.every(hole=>+hole.slice(1,-1)<=many):own.length===many,file+': '+text)
      }
    }
  }
  const common=new Map()
  for(const file of files())check(file,common)
  // Two pages may have the same text, but what all pages share is not repeated in one of them.
  for(const area of areas())check(`pages/${area}.txt`,new Map(common))
})
test('a page with long texts of its own waits for them',()=>{
  const code={'a.js':"import './b.js'\nimport {x} from './c/d.js'",'c/d.js':"export * from '../e.js'"}
  assert.deepEqual([...reached('a.js',file=>code[file])],['a.js','b.js','c/d.js','e.js'])
  const areasOf=module=>module==='c/page.js'?['c']:[]
  assert.equal(waiting("import('./page.js');import('./other.js')",'c/index.js',areasOf).split('\n')[0],`$with(["c"],import('./page.js'));import('./other.js')`)
  assert.equal(waiting("import('./other.js')",'c/index.js',areasOf),null)
  for(const area of areas())assert.ok([area+'.js',area+'/',`../public/${area}.json`].some(path=>existsSync(new URL(path,import.meta.url))),area+' is no page in src and no data in public')
  // What main.js imports at once opens before any page could wait. A module without words may.
  const first=[...reached('main.js',file=>existsSync(new URL(file,import.meta.url))?readFileSync(new URL(file,import.meta.url),'utf8'):'')]
  for(const area of areas())assert.ok(!first.some(file=>file===area+'.js'||file.startsWith(area+'/')&&/german|language/.test(readFileSync(new URL(file,import.meta.url),'utf8'))),area+' is open from the start')
})
test('dates need no line of their own',()=>{
  const list=text=>['fr','es','da'].map(language=>datedText(text,language))
  assert.deepEqual(list('31 May and 1 June 1916'),['31 mai et 1er juin 1916','31 de mayo y 1 de junio de 1916','31. maj og 1. juni 1916'])
  assert.deepEqual(list('September 490 BC'),['septembre 490 av. J.-C.','septiembre de 490 a. C.','september 490 f.Kr.'])
  assert.deepEqual(list('7–8 February 1807'),['7–8 février 1807','7–8 de febrero de 1807','7.–8. februar 1807'])
  assert.deepEqual(list('March on Rome'),[undefined,undefined,undefined])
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
test('notes joined with a dot and numbers in a text need no line of their own',async()=>{
  globalThis.document??={documentElement:{}}
  const {withTexts,setLanguage,say}=await import('./i18n.js')
  withTexts({fr:async()=>({default:{'After ':'D’après ',Paved:'Pavée',CE:'apr. J.-C.','Built about {} to {}':'Construit vers {}–{}'}})})
  await setLanguage('fr')
  assert.equal(say('Alesia–Cabilonum · Paved · After Provost 2009'),'Alesia–Cabilonum · Pavée · D’après Provost 2009')
  assert.equal(say('Built about 1220 to 1260'),'Construit vers 1220–1260')
  await setLanguage('en')
})
