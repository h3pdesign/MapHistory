// The small maps of the World Wars for the TV app, drawn by src/warMap.js. TV/WarsTV.swift shows them.
import {warMap} from '../warMap.js'
import {flush} from './canvas.js'
const native=globalThis.native,maps={}
/**
 * Draws one day of a war and hands the picture over. order holds war ('ww1' or 'ww2'), at, frame, german, wide, high and dense.
 * The first call only loads the map: it is there as soon as the app asks again.
 */
export function war(order){
  const {war:id,at,frame,german,wide,high,dense}=JSON.parse(order)
  if(!maps[id]){
    maps[id]={}
    warMap(id).then(map=>{maps[id].map=map},error=>{native.log(String(error));delete maps[id]})
    return false
  }
  if(!maps[id].map)return false
  const canvas=Object.assign(document.createElement('canvas'),{clientWidth:wide,clientHeight:high}),before=globalThis.devicePixelRatio
  globalThis.devicePixelRatio=dense
  try{maps[id].map.draw(canvas,at,frame,german)}finally{globalThis.devicePixelRatio=before}
  flush()
  native.keep(canvas.getContext('2d').canvas.id)
  canvas.width=0
  flush()
  return true
}
