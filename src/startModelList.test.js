import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {startModels} from './startModelList.js'
import {exhibits} from './exhibits.js'
import {carModels} from './cars/data.js'
import {trainModels} from './trains/data.js'
import {planeModels} from './airRegister.js'

test('Every model in the header of the start page has a picture and a page',()=>{
  const ships=JSON.parse(readFileSync(new URL('../public/ships/index.json',import.meta.url))),known=new Set([...ships,...carModels,...trainModels,...planeModels].map(s=>s.id))
  assert.equal(new Set(startModels.map(([id])=>id)).size,startModels.length)
  for(const [id,to,names,year] of startModels){
    assert.ok(existsSync(new URL(`../public/start/models/${id}.webp`,import.meta.url)),id+' has no picture, see scripts/start-model-pictures.mjs')
    assert.ok(names[0]&&year,id)
    const [,key]=to.split('=')
    if(to.startsWith('#ships'))assert.ok(known.has(key),to)
    else assert.ok(exhibits[decodeURIComponent(key)],to)
  }
})
