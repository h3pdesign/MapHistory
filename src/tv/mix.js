// The table of the museum of chemistry on which visitors put things together, for the Apple TV app. The page of the website runs as it is,
// src/chemistry/mix.js. Its shelf is left aside, TV/MixTV.swift has one of its own. What the page says comes as a list.
import {mixPage,readMix} from '../chemistry/mix.js'

let page=null
/** id holds the things and the temperature at which they stand ready, such as Fe2O3,Al or CuO,C@950. Gives the bench of the page. */
export function openMix(id,wide,high){
  const [things,heat]=id.split('@'),none=()=>{}
  page=mixPage(readMix(things),{go:none,element:none,lab:none,rests:()=>false},heat?+heat:undefined).el
  page.room=[wide,high]
  return page.querySelector('.mixBench')
}
export function closeMix(){page=null}
const lowered='₀₁₂₃₄₅₆₇₈₉'
const words=node=>typeof node==='string'?node:node.tagName==='svg'?'':node.tagName==='sub'?node.textContent.replace(/\d/g,d=>lowered[d]):node.childNodes.map(words).join('')
/** The sliders for the amounts, which stand beside the things and not under the picture. */
export const amounts=()=>page.querySelectorAll('.mixAmount').map(n=>({input:n.querySelector('input'),shown:words(n.querySelector('output'))}))
/** What came out, in the words of the page. */
export function outcome(){
  const own=page.querySelector('.mixResult').children,by=name=>own.find(n=>n.className===name),said=node=>node&&words(node).trim()||undefined
  return {
    title:said(own.find(n=>n.tagName==='h3')),formula:said(by('mixFormula')),text:said(own.find(n=>n.tagName==='p'&&!n.className)),story:said(by('mixStory')),sure:said(by('chemSource')),
    made:by('mixMade')?.children.map(li=>{const [mark,name,share]=li.children;return {colour:mark.style.background,formula:words(name.children[0]),name:words(name.children[1]),share:words(share)}}),
    facts:by('chemFacts')?.children.map(row=>row.children.map(words))
  }
}
