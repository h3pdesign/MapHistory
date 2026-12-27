import {t,onLanguage} from '../i18n.js'

const plain=[[235,239,228],[241,237,218],[229,216,188],[207,187,157],[178,157,134]]

// Map colours for all battles, the research relief and the globe of History of the World. Each tone maps the scan from ink to paper and
// keeps part of its own colour, so printed troop positions stay readable.
// `land` holds the elevation tints from low to high ground. They vary mainly in
// lightness and stay paler than the site symbols.
// `globe` holds land from shade to light, then deep and shallow sea.
// `dim` darkens the original colours a little. The first tone is the default.
export const tones=[
  {id:'original',name:'Original colours',dim:.88,desk:['#ddd4c0','#aea07f'],land:plain.map(c=>c.map(v=>Math.round(v*.88)))},
  {id:'green',name:'Green',paper:[.73,.84,.69],ink:[.05,.19,.13],colour:.6,desk:['#dfeade','#a3bba6'],land:[[224,235,216],[203,221,192],[175,201,166],[145,178,142],[115,151,118]],globe:[[.13,.27,.19],[.75,.85,.68],[.10,.25,.25],[.36,.57,.53]]},
  {id:'parchment',name:'Parchment',paper:[.98,.94,.85],ink:[.22,.17,.12],colour:.6,desk:['#eee6d4','#c0b392'],land:plain,globe:[[.36,.28,.19],[.88,.82,.69],[.25,.35,.35],[.56,.66,.61]]},
  {id:'blue',name:'Blue',paper:[.74,.83,.89],ink:[.08,.14,.22],colour:.55,desk:['#e0e9ee','#a5b8c4'],land:[[196,213,224],[178,199,213],[157,181,198],[133,161,181],[108,138,160]],globe:[[.21,.30,.38],[.75,.82,.87],[.08,.19,.30],[.32,.51,.63]]},
  {id:'grey',name:'Grey',paper:[.91,.91,.9],ink:[.13,.14,.15],colour:.45,desk:['#ececea','#bcbfbd'],land:[[238,238,236],[222,223,221],[201,203,201],[177,180,178],[151,155,153]],globe:[[.29,.30,.30],[.83,.83,.81],[.23,.27,.29],[.52,.57,.59]]}
]
const key='maphistory.mapColours',listeners=new Set()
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

// The colour of open land on the globe, a little darker than its light, for soft edges of names that must not stand out in white.
export const landGlow=alpha=>`rgba(${tone.globe?tone.globe[0].map((dark,i)=>Math.round(255*(dark*.35+tone.globe[1][i]*.65))):[148,170,124]},${alpha})`

function apply(){
  const {style}=document.documentElement
  style.setProperty('--map-tone',tone.paper?`url(#tone-${tone.id})`:`brightness(${tone.dim})`)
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
