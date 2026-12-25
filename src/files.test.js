import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {unpacked} from './files.js'
import {packFolder} from '../vite.config.js'

test('packed data files read the same as plain ones, and other files stay as they are',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'packed-'))
  t.after(()=>rm(folder,{recursive:true}))
  await mkdir(join(folder,'deep'))
  const text=JSON.stringify({name:'Æthelstan',years:Array(500).fill(924)}),bytes=Uint8Array.from({length:3000},(_,i)=>i%7)
  await writeFile(join(folder,'deep/map.json'),text)
  await writeFile(join(folder,'ground.dem'),bytes)
  await writeFile(join(folder,'picture.webp'),bytes)
  await packFolder(folder)
  const map=await readFile(join(folder,'deep/map.json'))
  assert.ok(map.length<text.length/5)
  assert.deepEqual(await (await unpacked(new Response(map))).json(),JSON.parse(text))
  assert.deepEqual(new Uint8Array(await (await unpacked(new Response(await readFile(join(folder,'ground.dem'))))).arrayBuffer()),bytes)
  assert.deepEqual(new Uint8Array(await readFile(join(folder,'picture.webp'))),bytes)
  // Plain files from the cache of an older version, and empty ones.
  assert.equal(await (await unpacked(new Response(text))).text(),text)
  assert.equal(await (await unpacked(new Response(''))).text(),'')
})
test('every module reads files through files.js',async()=>{
  const folder=new URL('./',import.meta.url)
  for(const file of await readdir(folder,{recursive:true})){
    if(!file.endsWith('.js')||file.endsWith('.test.js')||file.startsWith('tv/')||file==='files.js')continue
    const code=await readFile(new URL(file,folder),'utf8')
    if(!/(?<![\w.])fetch\(/.test(code)||code.includes('function fetch('))continue
    assert.match(code,/import \{fetch\} from '(\.\.?\/)+files\.js'/,file+" must import fetch from files.js, because the build packs data files")
  }
})
