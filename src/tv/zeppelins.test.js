import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('the ground of the TV app knows every value that the zeppelin scene of the website sets',()=>{
  const read=file=>readFileSync(new URL(file,import.meta.url),'utf8'),scene=read('../zeppelins/scene.js'),own=read('./zeppelins.js')
  const known=own.match(/uniforms=\{([^]*?)\n  \}/)[1],names=[...new Set([...scene.matchAll(/\bU\.(\w+)\.value/g)].map(m=>m[1]))]
  assert.ok(names.length>8)
  for(const name of names)assert.match(known,new RegExp('\\b'+name+':'),`${name} is set in src/zeppelins/scene.js: add it to src/tv/zeppelins.js and TV/Zeppelin.metal`)
})
