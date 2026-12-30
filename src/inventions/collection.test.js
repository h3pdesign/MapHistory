import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {drawingId,engineId,technicalId,study} from './catalogue.js'
import {engines} from '../engines/list.js'
import {exhibits} from '../exhibits.js'

const asset=file=>new URL('../../public/'+file,import.meta.url)
const read=name=>JSON.parse(readFileSync(asset(name+'.json')))
const ids=new Set([...engines.map(e=>engineId(e.id)),...read('specials/specials').flatMap(g=>g[6].map(a=>technicalId(a[2])))])
for(const row of read('inventions/browse').inventions){
  const [year,title]=row
  if(!exhibits[year+' '+title])ids.add(drawingId(...row))
}

test('every illustrated study has a museum preview and finite 3D geometry',async()=>{
  // The headless renderer needs only text measurements for the painted labels.
  globalThis.native={}
  const brush=new Proxy({measureText:()=>({width:42})},{get:(target,key)=>target[key]??(()=>brush)})
  globalThis.document={createElement:()=>({getContext:()=>brush})}
  try{
    for(const id of ids){
      const entry=study(id)
      assert.ok(existsSync(asset(entry.picture)),id)
      const model=await entry.build()
      try{
        model.pose?.(.5)
        model.group.updateMatrixWorld(true)
        let vertices=0
        model.group.traverse(mesh=>{
          if(!mesh.geometry)return
          const points=mesh.geometry.attributes.position
          assert.ok(mesh.matrixWorld.elements.every(Number.isFinite)&&points.array.every(Number.isFinite),id)
          vertices+=points.count
        })
        assert.ok(vertices>0,id)
      }finally{model.dispose()}
    }
  }finally{delete globalThis.native;delete globalThis.document}
})
