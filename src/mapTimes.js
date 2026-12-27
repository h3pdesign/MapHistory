import {createElement,Columns2,Pause,Play} from 'lucide'
import './mapTimes.css'
import {language,onLanguage,t} from './i18n.js'
import {byAge,regions,smallFile} from './regions.js'

const $=id=>document.getElementById(id)
const escape=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
const later=ms=>new Promise(done=>setTimeout(done,ms))
const kinds=[['','All landscapes'],['mountain','Mountains'],['city','Cities'],['coast','Coasts and islands'],['country','Countryside']]
const orders=[['old','Oldest first'],['new','Newest first'],['place','By landscape'],['maker','By maker']]

/** Ways of looking at the old maps: a line between two pictures, the journey through the years, all maps in one list, and what each one tells. */
export function createMapTimes({view,update,showMap,second,dialog,modal,mobile,panel,run,notice,region,map,away,layer,open}){
  const {settings}=view,select=$('compareWith').querySelector('select')
  let comparing=null,journey=null,stepping=false,arrived=false,before,texts
  const line=document.createElement('div')
  line.id='mapDivider'
  line.hidden=true
  line.tabIndex=0
  line.setAttribute('role','slider')
  line.setAttribute('aria-valuemin','0')
  line.setAttribute('aria-valuemax','100')
  line.innerHTML='<b></b><i></i><b></b>'
  line.children[1].append(createElement(Columns2))
  const caption=document.createElement('div')
  caption.id='mapYear'
  caption.hidden=true
  caption.setAttribute('role','status')
  $('markers').before(line,caption)

  const yearOf=id=>id==='today'?t('Today'):t(region().maps.find(m=>m.id===id)?.year||'')
  // The pictures that can stand beside the present map. An imported terrain has no picture of today without asking a service.
  const others=()=>{
    const d=region()
    if(!d?.id)return []
    return ['today',...d.maps.filter(m=>m.id&&m.id!==map()?.id).sort(byAge).map(m=>m.id)]
  }

  function place(share){
    settings.divide=Math.min(.98,Math.max(.02,share))
    line.style.left=settings.divide*100+'%'
    line.setAttribute('aria-valuenow',Math.round(settings.divide*100))
    view.update()
  }
  line.onpointerdown=e=>{
    if(e.button)return
    e.preventDefault()
    line.focus()
    line.setPointerCapture(e.pointerId)
  }
  line.onpointermove=e=>{
    if(!line.hasPointerCapture(e.pointerId))return
    const box=line.parentElement.getBoundingClientRect()
    place((e.clientX-box.left)/box.width)
  }
  line.onkeydown=e=>{
    const to={ArrowLeft:settings.divide-.03,ArrowRight:settings.divide+.03,Home:0,End:1}[e.key]
    if(to==null)return
    e.preventDefault()
    place(to)
  }
  function labels(){
    if(comparing){
      line.children[0].textContent=t(map()?.year||'')
      line.children[2].textContent=yearOf(comparing)
      line.setAttribute('aria-valuetext',line.children[0].textContent+' | '+line.children[2].textContent)
    }
    line.setAttribute('aria-label',t('Line between the two maps'))
    select.replaceChildren(...others().map(id=>new Option(id==='today'?t('Today'):yearOf(id)+' · '+t(region().maps.find(m=>m.id===id).name),id,false,id===comparing)))
  }
  function buttons(){
    $('compareMaps').setAttribute('aria-pressed',!!comparing)
    $('playMaps').setAttribute('aria-pressed',!!journey)
    $('compareWith').hidden=line.hidden=!comparing
    $('playMaps').querySelector('svg').replaceWith(createElement(journey?Pause:Play))
    const possible=others().length>0
    $('compareMaps').disabled=!possible||!map()
    $('playMaps').disabled=!possible
  }
  function solid(){
    before??=$('opacity').value
    $('opacity').value=100
    $('modern').checked=false
  }
  async function compare(id=others()[0]){
    if(!others().includes(id))return
    halt()
    try { if(!await second(id))return }
    catch(e){ endCompare();throw e }
    const started=!comparing
    comparing=id
    if(started)solid()
    buttons()
    labels()
    place(started?.5:settings.divide)
    update()
  }
  function endCompare(){
    if(!comparing)return
    comparing=null
    settings.divide=null
    lookAsBefore()
  }
  function lookAsBefore(){
    if(before!=null)$('opacity').value=before
    before=null
    buttons()
    update()
  }
  $('compareMaps').onclick=()=>comparing?endCompare():run(()=>compare())
  select.onchange=()=>run(()=>compare(select.value))

  // From the oldest sheet to today. The next picture is loaded while the present one is shown.
  async function play(){
    endCompare()
    if(journey||!others().length)return
    const own=journey={},d=region(),still=()=>journey===own&&region()===d&&!away()
    const sheets=d.maps.filter(m=>m.id).sort(byAge),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
    const say=m=>{
      caption.innerHTML=`<strong>${escape(t(m?m.year:'Today'))}</strong><span>${escape(m?t(m.name):t(d.sky?'Satellite picture':'Modern map'))}</span>`
      caption.hidden=false
    }
    solid()
    buttons()
    if(mobile.matches)panel(false)
    try {
      const first=map()?.id===sheets[0].id?map():await layer(sheets[0])
      if(!still())return
      step(first)
      say(sheets[0])
      for(let i=1;i<=sheets.length;i++){
        const next=sheets[i]
        const [ready,picture]=await Promise.all([second(next?.id||'today'),next?layer(next):null,later(3200)])
        if(!still())return
        if(!ready)break
        say(next)
        const start=performance.now()
        while(!calm&&settings.fade<1){
          settings.fade=Math.min(1,(performance.now()-start)/1600)
          view.update()
          await new Promise(requestAnimationFrame)
          if(!still())return
        }
        settings.fade=0
        if(next)step(picture)
        else{
          $('modern').checked=true
          $('blend').value=100
          arrived=true
        }
        update()
      }
      await later(2600)
    } finally { if(journey===own)halt() }
  }
  function step(picture){
    stepping=true
    showMap(picture)
    stepping=false
  }
  // Ends the journey. The picture it has reached stays.
  function halt(){
    if(!journey)return
    journey=null
    settings.fade=0
    caption.hidden=true
    lookAsBefore()
  }
  $('playMaps').onclick=()=>journey?halt():play().catch(e=>notice(e.message,7000))

  async function story(){
    const box=$('mapStory'),m=map(),d=region()
    box.hidden=!m?.id
    if(!m?.id)return
    texts??=await import('./regionStories.js')
    if(map()!==m)return
    const de=language==='de'?1:0,row=document.createElement('div')
    const words=document.createElement('p'),by=document.createElement('small')
    words.textContent=texts.stories[m.id]?.[de]||''
    by.textContent=t(m.maker)
    row.className='sights'
    for(const [name,at,near] of texts.sights[d.id]||[]){
      const b=document.createElement('button')
      b.textContent=name[de]
      b.onclick=()=>{view.look(at,near);if(mobile.matches)panel(false)}
      row.append(b)
    }
    box.replaceChildren(words,by,row)
  }

  let kind='',order='old'
  function gallery(){
    modal('All old maps','<div class="mapFilters"><select aria-label="Landscapes"></select><select aria-label="Order"></select><span role="status"></span></div><ul class="mapList"></ul>')
    dialog.classList.add('oldMaps')
    const [byKind,byOrder]=dialog.querySelectorAll('.mapFilters select'),list=dialog.querySelector('.mapList')
    byKind.replaceChildren(...kinds.map(([id,name])=>new Option(t(name),id,false,id===kind)))
    byOrder.replaceChildren(...orders.map(([id,name])=>new Option(t(name),id,false,id===order)))
    const all=regions.flatMap(r=>r.maps.map(m=>({r,m})))
    const draw=()=>{
      kind=byKind.value
      order=byOrder.value
      const name=(a,b)=>a.localeCompare(b,language)
      const rows=all.filter(({r})=>!kind||r.kind===kind).sort((a,b)=>({new:()=>b.m.made-a.m.made,place:()=>name(t(a.r.name),t(b.r.name)),maker:()=>name(t(a.m.maker),t(b.m.maker))}[order]?.()||byAge(a.m,b.m)))
      dialog.querySelector('.mapFilters span').textContent=rows.length+' '+t('maps')
      list.replaceChildren(...rows.map(({r,m})=>{
        const li=document.createElement('li'),b=document.createElement('button')
        b.innerHTML=`<img src="./${smallFile(m)}" alt="" loading="lazy" decoding="async"><b>${escape(t(m.year))}</b><strong>${escape(t(r.name))}</strong><span>${escape(t(m.name))}</span><small>${escape(t(m.maker))}</small>`
        if(m.id===map()?.id)b.setAttribute('aria-current','true')
        b.onclick=()=>{dialog.close();run(()=>open(r,m))}
        li.append(b)
        return li
      }))
    }
    byKind.onchange=byOrder.onchange=draw
    draw()
  }

  // A new sheet or landscape is shown.
  function sheet(){
    if(!stepping)halt()
    // The journey ends with today in front, which would hide the sheet chosen next.
    if(arrived&&!stepping){
      arrived=false
      $('modern').checked=false
      $('blend').value=65
    }
    if(comparing&&!others().includes(region().second)){
      if(others().length&&region().second)compare('today').catch(e=>notice(e.message,7000))
      else endCompare()
    }
    labels()
    buttons()
    story()
  }
  onLanguage(()=>{
    if(!region())return
    labels()
    story()
  })
  if(region())sheet()
  return {compare,play,gallery,sheet,stop(){halt();endCompare()},place:()=>comparing}
}
