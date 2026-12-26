// The map of one technology for the TV app, drawn by src/techMap.js. TV/CivilisationsTV.swift shows it.
import {coasts,techMap} from '../techMap.js'
import {flush} from './canvas.js'
const native=globalThis.native
let land
/** order holds the points for techMap(), near, wide, high and dense. */
export function technology(order){
  const {points,near,wide,high,dense}=JSON.parse(order)
  land??=coasts(JSON.parse(native.read('civilisations/land.json')))
  const canvas=Object.assign(document.createElement('canvas'),{clientWidth:wide,clientHeight:high}),before=globalThis.devicePixelRatio
  globalThis.devicePixelRatio=dense
  try{techMap(canvas,land,points,near)}finally{globalThis.devicePixelRatio=before}
  flush()
  native.keep(canvas.getContext('2d').canvas.id)
  canvas.width=0
  flush()
}
