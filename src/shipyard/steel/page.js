import {createDrawing} from '../../shipDrawing.js'
import {rights,sheets} from './words.js'

/**
 * The page of a steel ship from its drawing and its words. facts: [what, value] each in two languages. measures: rows of the check
 * [name, as written, figure of the source, figure of the drawing, round]. head: small, title, text.
 */
export const steelPage=(ship,{draw,hull},texts)=>host=>{
  const got=hull.check()
  return createDrawing(host,{sheets,...texts,draw,foot:1,reach:[1,Math.floor(hull.L)-1],mini:[-90,hull.L*10+180,-(ship.height+4)*10,(ship.height+4)*10+95],at:Math.round(ship.at),
    place:ship.where,from:['the stern','vom Heck'],shown:['Water','Wasser'],states:texts.states||[['',''],['','']],changing:new Set(texts.states?['side','above']:[]),
    head:texts.head,checked:{title:['Checked against the figures','An den Maßen geprüft'],written:['In the source','In der Quelle'],text:texts.checked,rows:texts.measures(got)},rights})
}
