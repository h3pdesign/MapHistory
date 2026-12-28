import {createElement,Columns2,Pause,Play} from 'lucide'
import './mapTimes.css'
import {language,onLanguage,t} from './i18n.js'
import {byAge,smallFile,todaySmall} from './regions.js'

const $=id=>document.getElementById(id)
const escape=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
const later=ms=>new Promise(done=>setTimeout(done,ms))

/** Ways of looking at the old maps: a line between two pictures, the journey through the years, all maps in one list, and what each one tells. */
export function createMapTimes({view,update,showMap,second,dialog,modal,mobile,panel,run,notice,region,map,thumbnail,away,layer,open}){
  const {settings}=view,select=$('compareWith').querySelector('select')
  let comparing=null,journey=null,stepping=false,before,texts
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
    const words=document.createElement('p'),more=document.createElement('button')
    words.textContent=texts.stories[m.id]?.[de]||''
    more.className='more'
    const open=on=>{
      words.classList.toggle('short',!on)
      more.textContent=t(on?'Less':'More')
      more.setAttribute('aria-expanded',on)
    }
    more.onclick=()=>open(words.classList.contains('short'))
    open(false)
    row.className='sights'
    row.setAttribute('role','group')
    row.setAttribute('aria-label',t('Fly to'))
    for(const [name,at,near] of texts.sights[d.id]||[]){
      const b=document.createElement('button')
      b.textContent=name[de]
      b.onclick=()=>{view.look(at,near);if(mobile.matches)panel(false)}
      row.append(b)
    }
    box.replaceChildren(words,more,row)
    more.hidden=words.scrollHeight<=words.clientHeight+2
  }

  // One small picture for each sheet, the oldest first, and today at the end.
  const todayShown=()=>$('modern').checked&&$('blend').value==='100'
  function sheets(){
    const d=region(),list=d.id?[...d.maps].sort((a,b)=>(a.made||3000)-(b.made||3000)):d.maps
    const tile=(key,src,year,name,action)=>{
      const b=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span')
      img.src=src
      img.alt=''
      label.textContent=year
      b.append(img,label)
      b.title=name
      b.dataset.key=key
      b.setAttribute('aria-label',year+' · '+name)
      b.onclick=action
      return b
    }
    $('sheets').hidden=!list.length
    $('sheets').replaceChildren(...list.map((m,i)=>tile(m.id||'own'+d.maps.indexOf(m),m.id?'./'+smallFile(m):m.thumb??=thumbnail(m.canvas),t(m.year||'Own map'),t(m.name),()=>run(async()=>showMap(m===map()||m.id&&m.id===map()?.id?map():await layer(m))))),
      ...(d.id?[tile('today','./'+todaySmall(d),t('Today'),t(d.sky?'Satellite picture':'Modern map'),()=>run(async()=>{
        halt()
        endCompare()
        $('modern').checked=true
        if(!await second('today')){$('modern').checked=false;return}
        $('blend').value=100
        update()
      }))]:[]))
    mark()
  }
  function mark(){
    const m=map(),now=todayShown()?'today':m&&(m.id||'own'+region().maps.indexOf(m))
    for(const b of $('sheets').children){
      const on=b.dataset.key===now
      if(on&&b.getAttribute('aria-pressed')!=='true')$('sheets').scrollTo({left:b.offsetLeft-($('sheets').clientWidth-b.offsetWidth)/2,behavior:'smooth'})
      b.setAttribute('aria-pressed',on)
      b.classList.toggle('beside',b.dataset.key===comparing)
    }
  }

  // wanted() tells whether the person is still waiting for it, top is how far the halls were scrolled.
  async function gallery(wanted,top=0){
    const {mapHalls}=await import('./mapHalls.js')
    if(!wanted())return
    modal('All old maps')
    dialog.classList.add('oldMaps')
    mapHalls($('contents'),{current:map()?.id,open})
    $('contents').querySelector('.mapHalls').scrollTop=top
  }

  // A new sheet or landscape is shown.
  function sheet(){
    if(!stepping)halt()
    // Today in front would hide the sheet that was chosen.
    if(!stepping&&todayShown()){
      $('modern').checked=false
      $('blend').value=65
    }
    if(comparing&&!others().includes(region().second)){
      if(others().length&&region().second)compare('today').catch(e=>notice(e.message,7000))
      else endCompare()
    }
    labels()
    buttons()
    sheets()
    story()
  }
  onLanguage(()=>{
    if(!region())return
    labels()
    sheets()
    story()
  })
  if(region())sheet()
  return {compare,play,gallery,sheet,mark,hallTop:()=>dialog.querySelector('.mapHalls')?.scrollTop,stop(){halt();endCompare()},place:()=>comparing}
}
