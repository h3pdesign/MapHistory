import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cp,mkdtemp,mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {locate,unpacked} from './files.js'
import {dropUnused,missing,packFolder} from '../vite.config.js'
import {movables} from '../scripts/movables.mjs'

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
test('a build leaves out what only Apple TV shows, and the apps carry no articles',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'unused-'))
  t.after(()=>rm(folder,{recursive:true}))
  for(const name of ['inventions','articles'])await mkdir(join(folder,name))
  for(const file of ['inventions/lego.svg','inventions/lego.webp','inventions/us22186.webp','articles/index.html'])await writeFile(join(folder,file),'x')
  await dropUnused(folder,true)
  assert.deepEqual((await readdir(join(folder,'inventions'))).sort(),['lego.svg','us22186.webp'])
  assert.deepEqual(await readdir(join(folder,'articles')),['index.html'])
  await dropUnused(folder,false)
  assert.ok(!(await readdir(folder)).includes('articles'))
})
test('every module reads files through files.js',async()=>{
  const folder=new URL('./',import.meta.url)
  for(const file of await readdir(folder,{recursive:true})){
    if(!file.endsWith('.js')||file.endsWith('.test.js')||file.startsWith('tv/')||file==='files.js')continue
    const code=await readFile(new URL(file,folder),'utf8')
    if(!/(?<![\w.])fetch\(/.test(code)||code.includes('function fetch('))continue
    assert.match(code,/import \{fetch(,\w+)*\} from '(\.\.?\/)+files\.js'/,file+" must import fetch from files.js, because the build packs data files")
  }
})
test('the second website is put together without packages and without the rest of public/',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'second-'))
  t.after(()=>rm(folder,{recursive:true}))
  for(const file of ['package.json','scripts/media-site.mjs','scripts/movables.mjs','src/files.js'])await cp(new URL('../'+file,import.meta.url),join(folder,file))
  await mkdir(join(folder,'public/earth'),{recursive:true})
  await writeFile(join(folder,'public/earth/a.webp'),'a')
  execFileSync(process.execPath,['scripts/media-site.mjs','site'],{cwd:folder})
  assert.deepEqual((await readdir(join(folder,'site'),{recursive:true})).sort(),['earth','earth/a.webp','index.html','index.json'])
})
test('large files come from the second website once it holds the same version',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'media-'))
  t.after(()=>rm(folder,{recursive:true}))
  for(const [file,text] of [['earth/a.webp','a'],['earth/index.json','{}'],['music/b.mp3','b'],['music/c.mp3','c'],['plans/d.webp','d']]){
    await mkdir(join(folder,file.split('/')[0]),{recursive:true})
    await writeFile(join(folder,file),text)
  }
  const files=await movables(folder)
  assert.deepEqual(Object.keys(files),['earth/a.webp','music/b.mp3','music/c.mp3'])
  assert.deepEqual(missing(files,{...files,'music/b.mp3':'older'}),['music/b.mp3'])
  assert.deepEqual(missing(files,{}),Object.keys(files))
  const media={site:'https://two.example/',here:['music/b.mp3']}
  assert.equal(locate('./earth/a.webp',media),'https://two.example/earth/a.webp')
  for(const url of ['./music/b.mp3','./earth/index.json','./plans/d.webp'])assert.equal(locate(url,media),url)
  assert.equal(locate('./earth/a.webp'),'./earth/a.webp')
})
