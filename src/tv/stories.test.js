import assert from 'node:assert/strict'
import test from 'node:test'
import {cityPlaces,viewOf} from '../../scripts/tv-stories.mjs'
import {stories} from '../stories/index.js'

const known={get:()=>7}
test('The TV app has a view for every step of the guided stories',async()=>{
  for(const {id,load} of stories)for(const {to,flat,tv} of (await load()).default)for(const link of [tv||to,flat].filter(Boolean)){
    const view=viewOf(link,known)
    assert.ok(['map','battle','city','march','piece','art','ship'].includes(view.kind),id+': '+link)
    if(view.kind==='map')assert.ok(view.area&&(view.event||view.at||view.days),link)
    if(view.phase!==undefined)assert.ok(Number.isFinite(view.phase),link)
  }
})
test('An address that the TV app does not know stops the build',()=>{
  assert.throws(()=>viewOf('#questions',known),/cannot show/)
  assert.throws(()=>viewOf('#history?area=2&event=1941%20Nothing',new Map()),/Unknown event/)
})
test('The steps in Rome have their places',async()=>assert.deepEqual(await cityPlaces('rome'),['12.4755,41.8950','12.4862,41.8935']))
