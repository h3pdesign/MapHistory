import {t,onLanguage} from '../i18n.js'

// Map colours for all battles. Each tone maps the scan from ink to paper and
// keeps part of its own colour, so printed troop positions stay readable.
export const tones=[
  {id:'green',name:'Green',paper:[.73,.84,.69],ink:[.05,.19,.13],colour:.6,desk:['#dfeade','#a3bba6']},
  {id:'parchment',name:'Parchment',paper:[.98,.94,.85],ink:[.22,.17,.12],colour:.6,desk:['#eee6d4','#c0b392']},
  {id:'blue',name:'Blue',paper:[.74,.83,.89],ink:[.08,.14,.22],colour:.55,desk:['#e0e9ee','#a5b8c4']},
  {id:'grey',name:'Grey',paper:[.91,.91,.9],ink:[.13,.14,.15],colour:.45,desk:['#ececea','#bcbfbd']},
  {id:'original',name:'Original colours',desk:['#eee6d4','#c0b392']}
]
const key='maphistory.battleTone',listeners=new Set()
let saved
try{saved=localStorage.getItem(key)}catch{}
export let tone=tones.find(x=>x.id===saved)||tones[0]

export function toneMatrix({paper,ink,colour}){
  const luma=[.2126,.7152,.0722]
  return paper.map((p,row)=>[...luma.map((l,i)=>(p-ink[row])*(l*(1-colour)+(i===row?colour:0))),0,ink[row]])
}

// One filter per tone. Safari does not repaint an image when a filter in use changes.
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
svg.setAttribute('aria-hidden','true')
svg.style.cssText='position:absolute;width:0;height:0'
svg.innerHTML=tones.filter(x=>x.paper).map(x=>`<filter id="tone-${x.id}" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%"><feColorMatrix values="${toneMatrix(x).flat().map(n=>n.toFixed(4)).join(' ')} 0 0 0 1 0"/></filter>`).join('')
document.body.append(svg)

function apply(){
  const {style}=document.documentElement
  style.setProperty('--map-tone',tone.paper?`url(#tone-${tone.id})`:'brightness(1)')
  style.setProperty('--map-desk',`radial-gradient(ellipse,${tone.desk})`)
}
apply()

export function onTone(fn){
  listeners.add(fn)
  return ()=>listeners.delete(fn)
}
export function tonePicker(){
  const label=document.createElement('label'),select=document.createElement('select')
  label.className='markerPicker tonePicker'
  label.append('',select)
  select.innerHTML=tones.map(x=>`<option value="${x.id}"></option>`).join('')
  select.onchange=()=>{
    tone=tones.find(x=>x.id===select.value)
    try{localStorage.setItem(key,tone.id)}catch{}
    apply()
    for(const fn of listeners)fn()
  }
  const sync=()=>{select.value=tone.id}
  sync()
  const stops=[onTone(sync),onLanguage(()=>{
    label.firstChild.data=t('Map colours')+' '
    tones.forEach((x,i)=>{select.options[i].textContent=t(x.name)})
  })]
  return {label,stop:()=>stops.forEach(stop=>stop())}
}
