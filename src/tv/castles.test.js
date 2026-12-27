import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import vm from 'node:vm'
import {castles3d} from '../castles/index.js'
import {packBuilder} from '../../scripts/tv-maps.mjs'

// The app runs the castles in JavaScriptCore, which knows only the language itself and nothing of a browser.
test('the castles need nothing in the TV app that only a browser has',async t=>{
  const out=await mkdtemp(tmpdir()+'/castles-')
  t.after(()=>rm(out,{recursive:true}))
  await packBuilder(out)
  const world=vm.createContext({}),wrong=[]
  vm.runInContext(await readFile(out+'/builder.js','utf8'),world)
  const castles=vm.runInContext('castles',world)
  for(const {id} of castles3d)await castles.prepare(id).catch(error=>wrong.push(id+': '+error))
  assert.deepEqual(wrong,[])
  // Two with a town around them, whose houses are packed as numbers, and roofs with parts of their own. TV/CastleBuilder.swift reads what comes out.
  for(const id of ['heidelberg','louvre']){
    const land=await readFile(new URL(`../../public/castles/${id}.dem`,import.meta.url)),buffer=vm.runInContext(`new ArrayBuffer(${land.length})`,world)
    new Uint8Array(buffer).set(land)
    const {data,words}=castles.build(id,buffer),{parts,lands}=JSON.parse(words)
    assert.ok(data.length>=parts.length*4+lands.length&&parts.length)
    for(const p of parts)assert.ok(typeof p.loose==='boolean'&&Number.isInteger(p.count)&&p.span.length===2&&p.span.every(Number.isFinite)&&p.marks.every(m=>m.every(Number.isInteger)),id+' '+JSON.stringify(p).slice(0,200))
  }
})
