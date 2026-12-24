import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {aboutWay} from './siteMap.js'
import {brief} from './routeLabels.js'
import {german} from './siteNames.js'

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

test('names of sites have a German form',()=>{
  for(const [en,de] of [['Western Desert','Westliche Wüste'],['Eastern Desert','Östliche Wüste'],['Pyramid of Khafre','Pyramide des Chephren'],['Temple of Seti I','Tempel von Sethos I.'],
    ['Tomb of Khonsu called To (TT 31)','Grab von Khonsu genannt To (TT 31)'],['長安 · capital','長安 · Hauptstadt'],['c. 800–50 BCE','um 800–50 v. Chr.'],['Structure Ma-9','Struktur Ma-9'],['Abydos','Abydos'],['','']])assert.equal(german(en),de)
  const english=/\b(of|the|and|with|Temple|Tombs?|tombs?|Palace|Pyramid|House|Building|Structure|Court|Great|North|South|Wall|City|Village|River|Lake|Mountains?|Mine|Caves?|Cemetery|State|Capital|capital|Desert|Sea|BCE|CE)\b/
  for(const region of ['egypt','mesopotamia','china','maya','aztec','inca'])for(const file of ['map','detail']){
    const {regions=[],places=[],labels=[]}=JSON.parse(readFileSync(new URL(`../public/${region}/${file}.json`,import.meta.url)))
    for(const [, , ,name,other] of [...regions,...places,...labels.map(l=>l.slice(0,4))])for(const text of [name,other])if(text)assert.doesNotMatch(german(text),english,text)
  }
})
