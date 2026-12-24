import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {aboutWay} from './siteMap.js'
import {brief} from './routeLabels.js'

for(const region of ['maya','aztec','inca'])test(`every road of the ${region} map has a name and a line`,()=>{
  const read=file=>JSON.parse(readFileSync(new URL(`../public/${region}/${file}.json`,import.meta.url)))
  const {ways,roads=[],causeways=[]}=read('map'),detail=read('detail')
  const drawn=(...layers)=>new Set(layers.flat().map(([way])=>way)),all=new Set(ways.keys())
  assert.deepEqual(new Set([...drawn(detail.roads||[],detail.causeways||[])].sort((a,b)=>a-b)),all)
  assert.ok([...drawn(roads,causeways)].every(way=>all.has(way)))
  for(const way of ways){
    const {names,label,dates,text}=aboutWay(way)
    assert.ok(names.every(Boolean)&&label.every(words=>words&&brief(words)),names[0])
    assert.ok(!dates||dates.every(Boolean),names[0])
    // The card always says how sure the course is.
    assert.match(text[0],/The (drawn )?course/)
    assert.match(text[1],/Verlauf/)
  }
})
