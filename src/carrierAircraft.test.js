import test from 'node:test'
import assert from 'node:assert/strict'
import './navies/superCarriers.js'
import {classOf} from './steelShip.js'
import {planeModels} from './airRegister.js'
import {motorOf} from './motors.js'
import {buildPlane} from './planeModel.js'
import {deckForms,parkedForms} from './planes/more/carrier.js'
import {rows} from './planes/more/carrierData.js'

test('each modern carrier aircraft has a gallery entry, matching dimensions and engine',()=>{
  const deployed=new Set(['enterprise64','nimitz68','vinson70','ford78','kennedy79'].flatMap(id=>classOf(id).wing.map(([name])=>name)))
  assert.deepEqual(deployed,new Set(rows.map(r=>r.deck)))
  for(const {deck,id,span,length} of rows){
    const key='air-'+id,entry=planeModels.find(m=>m.id===key),model=deckForms[deck]
    assert.equal(entry?.l,length,key)
    assert.equal(model.L,length,key)
    assert.equal(model.span,span,key)
    const motor=motorOf(key)
    assert.ok(motor.name[0]&&motor.count>0,key)
  }
})

test('carrier meshes stay finite and parked panels clear the adjacent spot',()=>{
  for(const [name,form] of Object.entries(deckForms)){
    const parked=parkedForms[name]
    for(const shape of new Set([form,parked].filter(Boolean))){
      const model=buildPlane(shape,{mounted:true})
      try{
        let vertices=0
        model.group.traverse(o=>{
          if(!o.isMesh)return
          for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),name)
          vertices+=o.geometry.attributes.position.count
        })
        assert.ok(vertices>0&&vertices<8000,name)
        const width=model.box.max.z-model.box.min.z
        if(shape!==form)assert.ok(width<form.span*.85,name)
        else assert.ok(Math.abs(width/form.span-1)<.05,name)
      }finally{model.dispose()}
    }
  }
})
