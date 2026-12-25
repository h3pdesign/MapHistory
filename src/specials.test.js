import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'

const text=JSON.stringify(JSON.parse(readFileSync(new URL('../public/specials/specials.json',import.meta.url),'utf8')))

test('every picture of the specials exists and every machine has one',()=>{
  const files=new Set(text.match(/[a-z0-9-]+\.(?:webp|svg)/g))
  assert.equal(files.size,35)
  for(const file of files)assert.ok(existsSync(new URL(`../public/specials/${file}`,import.meta.url)),file)
})
