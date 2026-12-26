import {onLanguage,t} from './i18n.js'

// How large ships and stops are drawn, in percent. One choice for the expeditions, History of the World and the voyages
// by day. They start small, so that the map stays in front.
const key='maphistory.shipsPercent',usual=40,least=20,most=200,listeners=new Set()
const within=value=>Math.min(most,Math.max(least,Number(value)||usual))
let percent=usual
try{percent=within(localStorage.getItem(key))}catch{}

// Both grow with the map, from small on the whole globe to about twice that close by. scale is the radius of the globe in pixels.
const near=scale=>Math.min(1.5,Math.max(.75,.8*(scale/350)**.3))
export const shipSize=scale=>percent/100*near(scale)
// Stops grow less than ships, so that they stay small beads.
export const stopSize=scale=>Math.sqrt(percent/60*near(scale))
// Ships are drawn with depth from ahead, or from the side.
const styleKey='maphistory.shipLook'
let style='solid'
try{if(localStorage.getItem(styleKey)==='drawn')style='drawn'}catch{}
export const shipStyle=()=>style
/** Both choices in a few words. */
export const shipChoice=()=>percent+'% · '+(style==='solid'?'3D':t('From the side'))
export const onShipSize=fn=>{listeners.add(fn)}

// The slider and the choice of the look belong together.
export function shipControls(){
  const box=document.createElement('div'),look=document.createElement('label'),looks=document.createElement('span'),pick=document.createElement('select')
  const label=document.createElement('label'),name=document.createElement('span'),value=document.createElement('output'),slider=document.createElement('input')
  box.className='shipControls'
  pick.append(new Option('3D','solid'),new Option('','drawn'))
  look.append(looks,pick)
  box.append(label,look)
  Object.assign(slider,{type:'range',min:least,max:most,step:10})
  label.append(name,value,slider)
  const sync=()=>{
    slider.value=percent
    slider.style.setProperty('--pct',(percent-least)/(most-least)*100+'%')
    value.textContent=percent+'%'
    pick.value=style
  }
  pick.onchange=()=>{
    style=pick.value
    try{localStorage.setItem(styleKey,style)}catch{}
    for(const fn of listeners)fn()
  }
  slider.oninput=()=>{
    percent=within(slider.value)
    try{localStorage.setItem(key,percent)}catch{}
    for(const fn of listeners)fn()
  }
  onShipSize(sync)
  onLanguage(()=>{
    name.textContent=t('Size of ships and stops')
    looks.textContent=t('Look of the ships')
    pick.options[1].text=t('From the side')
  })
  sync()
  return box
}
