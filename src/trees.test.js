import test from 'node:test'
import assert from 'node:assert/strict'
import {castleKit} from './castles/kit.js'
import {props} from './castles/props.js'
import {southern} from './castles/southern.js'
import {kindOf,treeKinds,treeModel} from './trees.js'

test('a gathered tree uses as many random numbers as a drawn one, so that nothing else in a castle moves',()=>{
  const flat=()=>0
  for(const kind of ['round','crown','bush','cypress','fir','spruce','leaf','pine']){
    const next=[false,true].map(forest=>{
      const k=castleKit(7,{forest})
      if(kind==='pine')southern(k,flat).pine(3,4);else props(k,flat).tree(3,4,{kind})
      if(forest)assert.ok(k.trees.length===1&&treeKinds.includes(k.trees[0].kind)&&k.count()===0,kind)
      return k.roll()
    })
    assert.equal(next[0],next[1],kind)
  }
})
test('models of the trees are whole, light and 1 high',()=>{
  for(const kind of treeKinds){
    const {at,normal,uv,look,index}=treeModel(kind),n=at.length/3,up=at.filter((_,i)=>i%3===1)
    assert.ok([at,normal,uv,look].every(l=>l.every(Number.isFinite))&&normal.length===n*3&&uv.length===n*2&&look.length===n*2&&Math.max(...index)<n,kind)
    assert.ok(index.length/3<480,`${kind}: ${index.length/3} triangles`)
    assert.ok(Math.max(...up)>.85&&Math.max(...up)<1.18&&Math.min(...up)>-.18,`${kind}: ${Math.min(...up)} to ${Math.max(...up)}`)
  }
  assert.equal(kindOf('round',10,20,12),kindOf('round',10,20,12))
})
