import {onLanguage,t} from './i18n.js'

// How large ships and stops are drawn, in percent. One choice for the expeditions, History of the World and the voyages
// by day. They start small, so that the map stays in front.
const key='maphistory.shipSize',usual=60,least=40,most=200,listeners=new Set()
const within=value=>Math.min(most,Math.max(least,Number(value)||usual))
let percent=usual
try{percent=within(localStorage.getItem(key))}catch{}

// Both grow with the map, from small on the whole globe to about twice that close by. scale is the radius of the globe in pixels.
const near=scale=>Math.min(1.5,Math.max(.75,.8*(scale/350)**.3))
export const shipSize=scale=>percent/100*near(scale)
// Stops grow less than ships, so that they stay small beads.
export const stopSize=scale=>Math.sqrt(percent/usual*near(scale))
export const onShipSize=fn=>{listeners.add(fn)}

export function sizeSlider(){
  const label=document.createElement('label'),name=document.createElement('span'),value=document.createElement('output'),slider=document.createElement('input')
  label.className='shipSize'
  Object.assign(slider,{type:'range',min:least,max:most,step:10})
  label.append(name,value,slider)
  const sync=()=>{
    slider.value=percent
    slider.style.setProperty('--pct',(percent-least)/(most-least)*100+'%')
    value.textContent=percent+'%'
  }
  slider.oninput=()=>{
    percent=within(slider.value)
    try{localStorage.setItem(key,percent)}catch{}
    for(const fn of listeners)fn()
  }
  onShipSize(sync)
  onLanguage(()=>{name.textContent=t('Size of ships and stops')})
  sync()
  return label
}
