import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

test('the Apple TV app unpacks the same kinds of files that its build packs',async()=>{
  const read=file=>readFile(new URL('../../'+file,import.meta.url),'utf8')
  const packs=(await read('scripts/tv-collections.mjs')).match(/const packed=\/\\\.\(([\w|]+)\)\$\//)[1].split('|')
  const unpacks=(await read('TV/Collections.swift')).match(/packed:Set=\[([^\]]+)\]/)[1].replaceAll('"','').split(',')
  assert.deepEqual(unpacks,packs)
})
