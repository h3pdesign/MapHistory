// The sheets of the ships drawn in detail, for the Apple TV app. The drawings are the SVG text of the website, and
// TV/SheetDrawing.swift reads and draws them.
import {side,long,cross,deckUpper,deckGun,deckLower,deckHold,ends} from '../resolution/draw.js'

const draw={side,long,cross:o=>cross(o.at,o),upper:deckUpper,gun:deckGun,lower:deckLower,hold:deckHold,ends}
export const sheet=order=>{
  const {sheet:name,...state}=JSON.parse(order)
  return draw[name](state)
}
