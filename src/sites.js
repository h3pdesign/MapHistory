import {language,t,onLanguage,translateTemplate} from './i18n.js'
import { LocateFixed, ArrowLeft } from 'lucide'
import { download } from './export.js'

const $=id=>document.getElementById(id)
import {colors,periods,period,sitePeriod,shapes,category,badge,icon} from './symbols.js'
import {fetch} from './files.js'
const fmt=y=>y==null?'?':y<0?-y+' '+t('BCE'):y===0?'0':y+' '+t('CE')
const range=item=>item[2]==null && item[3]==null?t(period(item)):t(period(item))+' · '+fmt(item[2])+' – '+fmt(item[3])
const title=r=>r.name||r.items[0]?.[1]||r.status
const known=r=>!['Administrativ, uvis anlæg','Ikke-kulturhistorisk'].includes(r.status)
const categoriesFor=records=>new Set(records.flatMap(r=>r.items.length?r.items.map(category):['Other sites']))

function renderLegend(container,options,onChange) {
  container.innerHTML=`
    <div class="clusterKey"><b>12</b>Number of nearby records</div>
    <p>Click a number to see the records. Dark green groups combine categories. A white border means different periods.</p>
    <div class="categoryTitle"><strong>Category · symbol and fill</strong></div><div class="shapeKey"></div>
    <strong>Period · outer ring</strong><div class="periodKey"></div>`
  translateTemplate(container)
  for(const c of Object.keys(shapes)){
    if(!options.has(c))continue
    const label=document.createElement(onChange?'label':'span')
    if(onChange){
      const input=document.createElement('input')
      input.type='checkbox'
      input.value=c
      input.checked=true
      input.onchange=onChange
      label.append(input)
    }
    label.append(icon(c,colors[c]),t(c))
    container.querySelector('.shapeKey').append(label)
  }
  if(onChange)for(const text of ['All','None']){
    const button=document.createElement('button')
    button.textContent=t(text)
    button.onclick=()=>{
      for(const input of container.querySelectorAll('input'))input.checked=text==='All'
      onChange()
    }
    container.querySelector('.categoryTitle').append(button)
  }
  for(const [k,[a,b,color]] of Object.entries(periods)){
    const label=document.createElement('span')
    const dot=document.createElement('i')
    dot.style.borderColor=color
    label.append(dot,t(k)+(a==null?'':a===-250000?' · '+t('before 3950 BCE'):b===Infinity?' · '+t('from 1661'): ' · '+fmt(a)+' – '+fmt(b)))
    container.querySelector('.periodKey').append(label)
  }
}
export function inBounds(records,[w,s,e,n]) {
  return records.filter(r=>r.lon>=w && r.lon<=e && r.lat>=s && r.lat<=n)
}
export function matchingCategory(record,type,era) {
  const allowed=c=>!type||(type instanceof Set?type.has(c):type===c)
  if(!record.items.length)return allowed('Other sites')&&(!era||era==='Undated')?'Other sites':null
  const anyDate=!era||(era==='Broad or multiple'&&sitePeriod(record)===era)
  const match=record.items.find(i=>allowed(category(i))&&(anyDate||period(i)===era))
  return match?category(match):null
}
export function filterSites(records,query,type,era,all) {
  const needle=query.trim().toLowerCase()
  return records.filter(r=>{
    if(!all&&!known(r))return false
    if(needle && ![r.name,r.key,r.ref,r.status,...r.items.flatMap(i=>[i[0],i[1],category(i),t(category(i))])].join(' ').toLowerCase().includes(needle))return false
    if(!era && !type)return true
    return !!matchingCategory(r,type,era)
  })
}
export function archaeology(view,modal,choice,notice,panel) {
  const file=fetch('./sites.json').then(response=>{
    if(!response.ok)throw Error('Site index unavailable')
    return response.json()
  }).catch(()=>null)
  let current,local=[],filtered=[],query='',type='',period='',all=false
  const key=$('siteLegend').querySelector('.siteKey')
  $('siteLegend').open=matchMedia('(min-width:1200px) and (min-height:700px)').matches
  function chooseCategories(){
    const checked=[...key.querySelectorAll('input:checked')].map(input=>input.value)
    type=checked.length===key.querySelectorAll('input').length?'':checked.length===1?checked[0]:new Set(checked)
    filtered=filterSites(local,query,type,period,all)
    show()
  }
  function show(selected=null){
    const active=$('sites').checked
    if(selected&&!filtered.includes(selected)){
      filtered=[selected]
      type=query=period=''
    }
    for(const r of filtered){
      r.symbol=badge(r,matchingCategory(r,type,period))
    }
    for(const input of key.querySelectorAll('input'))input.checked=!type||(type instanceof Set?type.has(input.value):type===input.value)
    view.setSites(active?filtered:[],selected)
    $('siteCount').textContent=filtered.length.toLocaleString(language)
    $('legendCount').textContent=$('siteCount').textContent
    $('siteCredit').hidden=!active
    $('siteLegend').hidden=!active
    $('siteCredit').textContent=local.some(r=>r.region==='rugen')?t('© OpenStreetMap contributors · ODbL · Wikidata'):'Fund og Fortidsminder · SLKS'
  }
  onLanguage(()=>{
    if(!current)return
    renderLegend(key,categoriesFor(local),chooseCategories)
    for(const input of key.querySelectorAll('input'))input.checked=!type||(type instanceof Set?type.has(input.value):type===input.value)
    $('legendCount').textContent=$('siteCount').textContent=filtered.length.toLocaleString(language)
    if(local.some(r=>r.region==='rugen'))$('siteCredit').textContent=t('© OpenStreetMap contributors · ODbL · Wikidata')
  })
  async function region(d) {
    current=d
    $('sites').disabled=$('browse').disabled=true
    const records=await file
    if(current!==d)return
    if(!records){$('siteCount').textContent='Offline';return}
    local=inBounds(records,d.bounds)
    renderLegend(key,categoriesFor(local),chooseCategories)
    query=type=period=''
    all=false
    filtered=local.filter(known)
    $('sites').disabled=!local.length
    if(!local.length)$('sites').checked=false
    $('browse').disabled=false
    show()
  }
  function detail(r,back) {
    modal('Site record','<h3 id="siteTitle"></h3><div id="siteInfo"></div>')
    $('siteTitle').textContent=title(r)
    function add(text){
      const p=document.createElement('p')
      p.textContent=t(text)
      $('siteInfo').append(p)
    }
    add([r.key,r.ref,r.status].filter(Boolean).join(' · '))
    add(r.lat.toFixed(5)+'° N, '+r.lon.toFixed(5)+'° '+(language==='de'?'O':'E'))
    if(r.protection)add(t('Protection ID')+' '+r.protection)
    for(const i of r.items)add(t(category(i))+' · '+i[1]+' · '+range(i))
    if(r.period)add('Period attribution · Landschaftspflegeverband Rügen, Heilige Stätten')
    if(r.source==='SLKS')add(r.events+' '+t('recorded events · Source date')+' '+r.date)
    else add(t('Source date')+' '+r.date+' · '+t('Location may represent a group or the centre of an area.'))
    const link=document.createElement('a')
    link.href=r.url
    link.target='_blank'
    link.rel='noopener'
    link.textContent=t(r.source==='SLKS'?'Search Kulturarvskortet by system number':r.source==='OSM'?'Open OpenStreetMap record':'Open Wikidata record')
    $('siteInfo').append(link)
    choice(LocateFixed,'Show on map','Centre on this record',()=>{
      $('sites').checked=true
      show(r)
      if(matchMedia('(max-width:760px)').matches)panel(false)
    })
    choice(ArrowLeft,'Back to sites','Return to the list',back)
  }
  async function database(){
    const response=await fetch('./archaeology.gpkg')
    if(!response.ok)throw Error('Database download unavailable')
    download(await response.blob(),'MapHistory-archaeology.gpkg','application/geopackage+sqlite3')
  }
  function browse(cluster) {
    if(cluster?.length===1) return detail(cluster[0],()=>browse())
    modal(cluster?'Nearby sites':'Archaeology',`
      <div class="filters">
        <input id="query" type="search" aria-label="Search records" placeholder="Site name, type or reference">
        <select id="category" aria-label="Category"><option value="">All categories</option></select>
        <select id="era" aria-label="Archaeological period"><option value="">All periods</option></select>
      </div>
      <details id="legend"><summary>Symbols and archaeological periods</summary><div class="siteKey"></div><small>The symbol and fill show the first recorded category or your selected category. The outer ring shows the period across all finds.</small></details>
      <label id="includeLabel">Include uncertain and non-cultural records<input id="include" type="checkbox"></label>
      <p class="summary" id="summary"></p>
      <div id="results"></div>
      <div class="siteActions"><button class="primary" id="showMatches">Show on map</button><button class="outline" id="getDB">GeoPackage ↓</button></div>
      <small id="siteNote"></small>`)
    const base=cluster||local
    $('includeLabel').hidden=base.every(known)
    $('siteNote').textContent=base.some(r=>r.region==='rugen')?
      'Partial public inventory · © OpenStreetMap contributors (ODbL) and Wikidata. Includes nearby coasts.':
      'Fund og Fortidsminder · Periods match individual finds. Broad dates stay separate. The GeoPackage covers all regions.'
    if(!base.length)$('siteNote').textContent='No records in this extent. The database covers the Aarhus, Bryrup and Rügen map areas.'
    $('siteNote').textContent=t($('siteNote').textContent)
    const options=categoriesFor(base)
    renderLegend($('legend').querySelector('.siteKey'),options)
    for(const c of Object.keys(shapes))if(options.has(c))$('category').add(new Option(t(c),c))
    for(const k of Object.keys(periods))$('era').add(new Option(t(k),k))
    $('query').value=cluster?'':query
    if(!cluster&&type instanceof Set)$('category').add(new Option(t('Selected categories')+' ('+type.size+')','selection'))
    $('category').value=cluster?'':type instanceof Set?'selection':type
    const selectedType=()=>$('category').value==='selection'?type:$('category').value
    $('era').value=cluster?'':period
    $('include').checked=all
    let matches
    function search(){
      matches=filterSites(base,$('query').value,selectedType(),$('era').value,$('include').checked)
      $('summary').textContent=matches.length.toLocaleString(language)+' '+t('of')+' '+base.length.toLocaleString(language)+' '+t('records')
      $('results').replaceChildren()
      let offset=0
      function more(){
        $('more')?.remove()
        for(const r of matches.slice(offset,offset+50)) {
          const b=document.createElement('button')
          const label=document.createElement('span')
          const sub=document.createElement('small')
          label.textContent=title(r)
          const {shape,color,era,ring}=badge(r,matchingCategory(r,selectedType(),$('era').value))
          sub.textContent=r.key+' · '+t(era)
          const text=document.createElement('div')
          text.append(label,sub)
          b.append(icon(shape,color,ring),text)
          b.onclick=()=>{remember();detail(r,()=>browse(cluster))}
          $('results').append(b)
        }
        offset+=50
        if(offset<matches.length){
          const b=document.createElement('button')
          b.id='more';b.textContent=t('Load more');b.onclick=more
          $('results').append(b)
        }
      }
      more()
      $('results').scrollTop=0
      $('showMatches').disabled=!matches.length
    }
    function remember(){
      if(cluster)return
      query=$('query').value;type=selectedType();period=$('era').value;all=$('include').checked
    }
    for(const id of ['query','category','era','include'])$(id).oninput=search
    $('getDB').onclick=()=>database().catch(e=>notice(e.message))
    $('showMatches').onclick=()=>{
      remember()
      filtered=matches
      document.querySelector('dialog').close()
      $('sites').checked=true
      view.reset()
      show()
      if(matchMedia('(max-width:760px)').matches)panel(false)
    }
    search()
    if(cluster)choice(ArrowLeft,'All regional sites','Return to regional filters',()=>browse())
  }
  $('sites').disabled=$('browse').disabled=$('modern').disabled=true
  $('browse').onclick=()=>browse()
  $('sites').onchange=()=>{
    show()
    if($('sites').checked&&matchMedia('(max-width:760px)').matches)panel(false)
  }
  return {region,browse,database}
}
