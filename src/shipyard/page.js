import {createDrawing} from '../shipDrawing.js'
import {drawnIn,everySheet} from './words.js'

/** Brings the drawings of a ship from draw.js and its words together for the page. more: head, checked, rights, states, changing, place, from, at. */
export const shipPage=(host,ship,enlarged,texts,more)=>{
  const {frame,cuts}=ship,o=o=>({...o,alt:o?.banks}),plans=Object.fromEntries(Object.keys(ship.S.plans).map(id=>[id,q=>ship.deckPlan(id,o(q))]))
  return createDrawing(host,{...texts,...more,reach:ship.reach,mini:frame,
    // Asks for every sheet once. The Apple TV app leaves that out while it draws.
    get parts(){return texts.partsOf(drawnIn(everySheet(ship,enlarged)),cuts({alt:false}))},
    draw:{side:q=>ship.side(o(q)),long:q=>ship.long(o(q)),cross:q=>ship.cross(q.at,o(q)),...plans,ends:q=>ship.ends(o(q)),fittings:enlarged}})
}
