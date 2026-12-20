import { LocateFixed, ArrowLeft } from 'lucide'
import { download } from './export.js'

const $=id=>document.getElementById(id)
import {colors,periods,period,sitePeriod,shapes,category,badge,icon} from './symbols.js'
const fmt=y=>y==null?'?':y<0?-y+' BCE':y===0?'0':y+' CE'
const range=item=>item[2]==null && item[3]==null?period(item):period(item)+' · '+fmt(item[2])+' – '+fmt(item[3])
const title=r=>r.name||r.items[0]?.[1]||r.status
const known=r=>!['Administrativ, uvis anlæg','Ikke-kulturhistorisk'].includes(r.status)
export function inBounds(records,[w,s,e,n]) {
  return records.filter(r=>r.lon>=w && r.lon<=e && r.lat>=s && r.lat<=n)
}
export function filterSites(records,query,type,era,all) {
  const needle=query.trim().toLowerCase()
  return records.filter(r=>{
    if(!all&&!known(r))return false
    if(needle && ![r.name,r.key,r.ref,r.status,...r.items.flatMap(i=>[i[0],i[1],category(i)])].join(' ').toLowerCase().includes(needle))return false
    if(!era && !type)return true
    if(era==='Broad or multiple'&&sitePeriod(r)===era)return !type||r.items.some(i=>category(i)===type)
    if(!r.items.length)return (!type||type==='Other sites')&&(!era||era==='Undated')
    return r.items.some(i=>(!type||category(i)===type)&&(!era||period(i)===era))
  })
}
export function archaeology(view,modal,choice,notice,panel) {
  const file=fetch('./sites.json').then(response=>{
    if(!response.ok)throw Error('Site index unavailable')
    return response.json()
  }).catch(()=>null)
  let current,local=[],filtered=[],query='',type='',period='',all=false
  function show(selected=null){
    const active=$('sites').checked
    if(selected&&!filtered.includes(selected))filtered=[selected]
    for(const r of filtered){
      const shape=type && r.items.some(i=>category(i)===type)?type:''
      r.symbol=badge(r,shape)
    }
    view.setSites(active?filtered:[],selected)
    $('siteCount').textContent=filtered.length.toLocaleString('en')
    $('siteCredit').hidden=!active
    $('siteCredit').textContent=local.some(r=>r.region==='rugen')?'© OpenStreetMap contributors · ODbL · Wikidata':'Fund og Fortidsminder · SLKS'
  }
  async function region(d) {
    current=d
    $('sites').disabled=$('browse').disabled=true
    const records=await file
    if(current!==d)return
    if(!records){$('siteCount').textContent='Offline';return}
    local=inBounds(records,d.bounds)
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
      p.textContent=text
      $('siteInfo').append(p)
    }
    add([r.key,r.ref,r.status].filter(Boolean).join(' · '))
    add(r.lat.toFixed(5)+'° N, '+r.lon.toFixed(5)+'° E')
    if(r.protection)add('Protection ID '+r.protection)
    for(const i of r.items)add(category(i)+' · '+i[1]+' · '+range(i))
    if(r.period)add('Period attribution · Landschaftspflegeverband Rügen, Heilige Stätten')
    if(r.source==='SLKS')add(r.events+' recorded events · Source date '+r.date)
    else add('Source date '+r.date+' · Location may represent a group or the centre of an area.')
    const link=document.createElement('a')
    link.href=r.url
    link.target='_blank'
    link.rel='noopener'
    link.textContent=r.source==='SLKS'?'Search Kulturarvskortet by system number':r.source==='OSM'?'Open OpenStreetMap record':'Open Wikidata record'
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
      <details id="legend"><summary>Symbols and archaeological periods</summary><div id="shapes"></div><div id="palette"></div><small>The symbol and fill show the first recorded category or your selected category. The outer ring shows the period across all finds. Numbers group nearby records.</small></details>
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
    const options=new Set(base.flatMap(r=>r.items.length?r.items.map(category):['Other sites']))
    for(const c of Object.keys(shapes)){
      if(!options.has(c))continue
      $('category').add(new Option(c,c))
      const label=document.createElement('span')
      label.append(icon(c,colors[c]),c)
      $('shapes').append(label)
    }
    for(const [k,[a,b,color]] of Object.entries(periods)){
      $('era').add(new Option(k,k))
      const label=document.createElement('span')
      const dot=document.createElement('i')
      dot.style.backgroundColor=color
      label.append(dot,k+(a==null?'':a===-250000?' · before 3950 BCE':b===Infinity?' · from 1661': ' · '+fmt(a)+' – '+fmt(b)))
      $('palette').append(label)
    }
    $('query').value=cluster?'':query
    $('category').value=cluster?'':type
    $('era').value=cluster?'':period
    $('include').checked=all
    let matches
    function search(){
      matches=filterSites(base,$('query').value,$('category').value,$('era').value,$('include').checked)
      $('summary').textContent=matches.length.toLocaleString('en')+' of '+base.length.toLocaleString('en')+' records'
      $('results').replaceChildren()
      let offset=0
      function more(){
        $('more')?.remove()
        for(const r of matches.slice(offset,offset+50)) {
          const b=document.createElement('button')
          const label=document.createElement('span')
          const sub=document.createElement('small')
          label.textContent=title(r)
          const {shape,color,era,ring}=badge(r,$('category').value)
          sub.textContent=r.key+' · '+era
          const text=document.createElement('div')
          text.append(label,sub)
          b.append(icon(shape,color,ring),text)
          b.onclick=()=>{remember();detail(r,()=>browse(cluster))}
          $('results').append(b)
        }
        offset+=50
        if(offset<matches.length){
          const b=document.createElement('button')
          b.id='more';b.textContent='Load more';b.onclick=more
          $('results').append(b)
        }
      }
      more()
      $('results').scrollTop=0
      $('showMatches').disabled=!matches.length
    }
    function remember(){
      if(cluster)return
      query=$('query').value;type=$('category').value;period=$('era').value;all=$('include').checked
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
  $('sites').onchange=()=>show()
  return {region,browse,database}
}
