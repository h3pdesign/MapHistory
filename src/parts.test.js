import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {partOf,parts,situation} from './parts.js'
import {hashes,pack,take} from '../scripts/app-parts.mjs'

test('the apps carry texts, lists, the start page and the coarse globe, and load the rest',()=>{
  for(const file of ['index.html','assets/main.js','castles/map.json','earth/index.json','earth/0-1-1.webp','earth/1-3-2.webp','earth/cover.webp','start/a.webp','score/a.mp3','history/events.sqlite','plans.json'])assert.equal(partOf(file),undefined,file)
  for(const [file,id] of [['earth/2-3-4.webp','globe'],['castles/krak.dem','castles'],['plans/rome.json','plans'],['ships/a.webp','ships'],['aarhus1922.webp','maps'],['spruner500-detail.webp','maps']])assert.equal(partOf(file),id,file)
  assert.equal(new Set(parts.map(p=>p.id)).size,parts.length)
})
test('program code never leaves the app',async()=>{
  const files=await readdir(new URL('../public/',import.meta.url),{recursive:true})
  for(const file of files.filter(file=>partOf(file)))assert.doesNotMatch(file,/\.(m?js|css|html|wasm)$/)
})
test('a published part leaves the app, and another one stays',async t=>{
  const root=await mkdtemp(join(tmpdir(),'parts-'))
  t.after(()=>rm(root,{recursive:true}))
  const put=async(folder,files)=>{for(const [file,text] of Object.entries(files)){await mkdir(join(root,folder,file,'..'),{recursive:true});await writeFile(join(root,folder,file),text)}}
  const files={'plans/a.json':'{\n}','plans/b.json':'[]','music/c.mp3':'sound','index.html':'page'}
  await put('public',files)
  await put('dist',{...files,'plans/a.json':'packed'})
  await pack(join(root,'dist'),join(root,'out'),join(root,'public'))
  const names=await hashes(join(root,'public')),plans=JSON.parse(await readFile(join(root,'out',`plans-${names.plans}.json`),'utf8'))
  // The place of a file follows from the sizes before it.
  const bytes=await readFile(join(root,'out',plans.name+'.part'),'utf8')
  assert.equal(bytes,'packed[]')
  assert.deepEqual(plans.files[0],['plans/a.json',6,createHash('sha256').update('packed').digest('hex').slice(0,32)])
  const warn=console.warn
  console.warn=()=>{}
  t.after(()=>{console.warn=warn})
  const stay=await take(join(root,'dist'),join(root,'public'),async name=>{if(name===plans.name)return plans;throw Error('status 404')})
  assert.ok(stay.includes('music')&&!stay.includes('plans'))
  assert.deepEqual((await readdir(join(root,'dist'),{recursive:true,withFileTypes:true})).filter(f=>f.isFile()).map(f=>f.name).sort(),['c.mp3','index.html','parts.json'])
  // Windows line ends of Git on a Mac change nothing, another text does.
  await writeFile(join(root,'public/plans/a.json'),'{\r\n}')
  assert.equal((await hashes(join(root,'public'))).plans,names.plans)
  await writeFile(join(root,'public/plans/a.json'),'{ }')
  assert.notEqual((await hashes(join(root,'public'))).plans,names.plans)
})
test('a part shows what can be done with it',()=>{
  const part={id:'art',size:100,here:0,wanted:false}
  assert.deepEqual(situation(part,null),{state:'away',action:'get'})
  assert.deepEqual(situation({...part,wanted:true,here:40},'art'),{state:'loading',action:'remove'})
  assert.deepEqual(situation({...part,wanted:true},'music'),{state:'waiting',action:'remove'})
  assert.deepEqual(situation({...part,wanted:true,here:40},null),{state:'stopped',action:'get'})
  assert.deepEqual(situation({...part,wanted:true,here:100},null),{state:'here',action:'remove'})
})
