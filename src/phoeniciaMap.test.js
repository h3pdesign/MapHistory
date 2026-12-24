import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {landYear,stands} from './phoeniciaMap.js'
test('lands follow the start of the visible years',()=>{
  assert.equal(landYear([-218,-203]),-218)
  assert.equal(landYear([-1080,-146]),-264)
  assert.equal(landYear([-1080,-550]),-550)
})
test('towns stand from their foundation to their end',async()=>{
  assert.ok(stands([-600,0],[-650,-600])&&!stands([-600,0],[-700,-601])&&!stands([-648,-409],[-400,-300]))
  const {places,shapes}=JSON.parse(await readFile(new URL('../public/phoenicia/map.json',import.meta.url)))
  for(const [kind,rank,,,year,,end,...names] of places)assert.ok('pgo'.includes(kind)&&rank<4&&year<=0&&(!end||end>year)&&names.length===4&&names[0]&&names[1])
  assert.ok(shapes.every(([kind,from,to])=>'pgcr'.includes(kind)&&(!to||from<=to)))
})
