import './mapPicker.css'
import {Check,createElement} from 'lucide'
import {t} from './i18n.js'
import {ages,byAge,kinds,makerOf,regions,smallFile} from './regions.js'

const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const make=(tag,name,...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.filter(Boolean))
  return el
}

/** The list from which landscape and old map are chosen: small pictures by landscape, narrowed by words, landscape, period and maker.
    region and current are what is open now, actions are [icon,name,action] for the foot of the list. */
export function mapPicker(host,{region,current,open,actions}){
  const search=make('input'),counts=Map.groupBy(regions.flatMap(r=>r.maps),makerOf)
  search.type='search'
  search.placeholder=t('Search place, map or maker')
  search.setAttribute('aria-label',search.placeholder)
  const select=(name,options)=>{
    const el=make('select','',...options.map(([id,text])=>new Option(text,id)))
    el.setAttribute('aria-label',t(name))
    return el
  }
  const kind=select('Landscapes',kinds.map(([id,name])=>[id,t(name)]))
  const age=select('Period',[['',t('All periods')],...ages.map(([name],i)=>[i,t(name)])])
  const maker=select('Maker',[['',t('All makers')],...[...counts].filter(([,own])=>own.length>1).sort((a,b)=>b[1].length-a[1].length).map(([name])=>[name,t(name)]),['other',t('Other makers')]])
  const list=make('div','pickList'),filters=[kind,age,maker]
  list.tabIndex=-1

  function card(r,m){
    const here=m===current||!!m.id&&m.id===current?.id
    const img=make('img')
    img.src=m.id?'./'+smallFile(m):m.thumb
    img.alt=''
    img.loading='lazy'
    img.decoding='async'
    const b=make('button','pickCard',make('span','pickImage',img,here&&createElement(Check)),make('strong','',t(m.year||'Own map')),make('span','',t(m.name)))
    b.title=[t(m.name),m.maker&&t(m.maker),m.partial&&t('Partial coverage'),m.id==='city1670'&&t('Approximate illustration')].filter(Boolean).join(' · ')
    if(here)b.setAttribute('aria-current','true')
    b.onclick=()=>open(r,m)
    return b
  }
  // Imported maps stand with the landscape they were laid on, an imported terrain at the top.
  const own=(region?.maps||[]).filter(m=>!m.id&&m.thumb)
  const places=[...(region&&!region.id&&own.length?[{r:region,maps:own}]:[]),...regions.map(r=>({r,maps:[...[...r.maps].sort(byAge),...(region?.id===r.id?own:[])]}))]
  function draw(){
    const words=plain(search.value).split(/\s+/).filter(Boolean),span=ages[age.value]
    const rows=places.map(({r,maps})=>({r,maps:maps.filter(m=>{
      if(!m.id)return !words.length&&filters.every(f=>!f.value)
      const text=plain([r.name,t(r.name),r.country,t(r.country),m.name,t(m.name),m.maker,t(m.maker),m.year].join(' '))
      const by=makerOf(m)
      return words.every(w=>text.includes(w))&&(!kind.value||r.kind===kind.value)&&(age.value===''||m.made>=span[1]&&m.made<span[2])&&(!maker.value||(maker.value==='other'?counts.get(by).length===1:by===maker.value))
    })})).filter(row=>row.maps.length)
    for(const f of filters)f.classList.toggle('on',f.value!=='')
    if(rows.length)return list.replaceChildren(...rows.map(({r,maps})=>{
      const here=r===region||!!r.id&&r.id===region?.id
      const el=make('div','pickPlace',make('h3','',r.id?t(r.name):r.name,make('small','',r.id?t(r.country):t('Your own terrain')),here&&make('b','',t('Open now'))),make('div','pickCards',...maps.map(m=>card(r,m))))
      if(here)el.dataset.here=''
      return el
    }))
    const reset=make('button','pickReset',t('Show all'))
    reset.onclick=()=>{search.value='';for(const f of filters)f.value='';draw()}
    list.replaceChildren(make('div','pickNone',t('No old map matches.'),reset))
  }
  search.oninput=draw
  for(const f of filters)f.onchange=()=>{draw();list.scrollTop=0}
  host.replaceChildren(make('div','pickFilters',search,...filters),list,make('div','pickActions',...actions.map(([icon,name,action])=>{
    const b=make('button','',createElement(icon),t(name))
    b.onclick=action
    return b
  })))
  draw()
  const here=list.querySelector('[data-here]')
  if(here)list.scrollTop=here.offsetTop
}
