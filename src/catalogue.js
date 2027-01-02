import {createElement,Play,X,Search,Download} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {download} from './export.js'
import {explorers,face,summary} from './explorers.js'
import {fetch} from './files.js'
import {travellers} from './travellers.js'

const text=(en,de)=>language==='de'?de:en
export const dates=years=>language==='de'?years.replace('BCE','v. Chr.').replace('c. ','ca. '):years
const periods=[
  [-Infinity,'All periods','Alle Epochen'],[-10000,'Antiquity · before 500','Antike · vor 500'],
  [500,'500–1491','500–1491'],[1492,'1492–1599','1492–1599'],[1600,'1600–1699','1600–1699'],
  [1700,'1700–1799','1700–1799'],[1800,'1800–1899','1800–1899'],[1900,'Since 1900','Ab 1900']
]
export async function searchRoutes(rows,query,min,max,cancelled=()=>false,area=-1,mode=""){
  const words=query.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ß','ss').trim().split(/\s+/)
  const result=[]
  let start=performance.now()
  for(let i=0;i<rows.length;i++){
    const row=rows[i]
    if((area<0||row.areas.includes(area))&&(!mode||row.kind===mode)&&row.year>=min&&row.year<max&&words.every(w=>row.terms.includes(w)))result.push(row)
    if(i%128===0&&performance.now()-start>4){
      await new Promise(resolve=>setTimeout(resolve,0))
      if(cancelled())return []
      start=performance.now()
    }
  }
  return result
}
// The journeys by period of departure, each period with its names. Those without journeys are left out.
export const byPeriod=rows=>periods.slice(1).map(([from,...names],i)=>({names,rows:rows.filter(r=>r.year>=from&&r.year<(periods[i+2]?.[0]??Infinity))})).filter(p=>p.rows.length)
async function load(file){
  const response=await fetch('./expeditions/'+file,{cache:'no-cache'})
  if(!response.ok)throw Error(file)
  return response
}

export function catalogue(openRoute,showRoutes){
  const dialog=document.createElement('dialog')
  dialog.id='expeditions'
  const icon=i=>createElement(i).outerHTML
  dialog.innerHTML=`
    <div class="archiveTop"><h2></h2><button class="archiveClose">${icon(X)}</button></div>
    <div class="archiveFilters"><label>${icon(Search)}<input type="search"></label><select id="periodFilter"></select><select id="areaFilter"></select><select id="modeFilter"></select></div>
    <div class="pickTools"><button class="allMap" disabled></button><button class="pickMatches"></button><button class="clearPicked"></button></div><div class="archiveTools"><span role="status"></span><button class="archiveMap"></button><button class="archivePlay">${icon(Play)}<span></span></button></div>
    <div class="archiveResults"></div>
    <div class="archiveFoot"><button class="archiveDB">${icon(Download)} SQLite</button><small></small></div>`
  document.body.append(dialog)
  const q=s=>dialog.querySelector(s)
  const input=q('input'),period=q('select'),list=q('.archiveResults'),status=q('[role=status]'),play=q('.archivePlay')
  const area=q('#areaFilter'),mode=q('#modeFilter'),map=q('.archiveMap')
  const picked=new Set()
  const selection=()=>picked.size?rows.filter(r=>picked.has(r.id)):matches
  function actions(){
    const n=picked.size||matches.length
    play.disabled=map.disabled=!n
    q('.clearPicked').disabled=!picked.size
    q('.pickMatches').disabled=!matches.length
    status.textContent=matches.length+' / '+rows.length+text(' journeys',' Reisen')
    map.textContent=(picked.size?text('Show selected','Auswahl zeigen'):text('Show on map','Auf Karte zeigen'))+' · '+n
    q('.archivePlay span').textContent=text('Play','Abspielen')+' · '+n
    q('.clearPicked').textContent=text('Clear selection','Auswahl löschen')+' ('+picked.size+')'
  }
  let regions=[]
  function filters(){
    const a=area.value||'-1',m=mode.value
    area.replaceChildren(new Option(text('All regions','Alle Regionen'),'-1'),...regions.map(([en,de],i)=>new Option(text(en,de),i)))
    area.value=a
    area.setAttribute('aria-label',text('Region of stop','Region der Station'))
    mode.replaceChildren(...[['','All types','Alle Arten'],['sea','Sea','Seefahrt'],['river','River','Fluss'],['land','Land','Landweg'],['polar','Polar','Polarreise'],['air','Air','Luftfahrt']].map(([key,en,de])=>new Option(text(en,de),key)))
    mode.value=m
    mode.setAttribute('aria-label',text('Journey type','Reiseart'))
    map.textContent=text('Show on map','Auf Karte zeigen')
  }
  let rows,about,matches=[],revision=0,offset=0
  function page(){
    q('.moreRoutes')?.remove()
    const fragment=document.createDocumentFragment()
    for(const row of matches.slice(offset,offset+24)){
      const button=document.createElement('button')
      button.className='archiveRow'
      button.innerHTML='<time></time><span><strong></strong><small></small></span>'+icon(Play)
      const known=about?.journeys[row.id]
      if(known)button.querySelector('span').append(Object.assign(document.createElement('p'),{textContent:summary(known)}))
      button.prepend(known&&about.pictures[known[0]]?face(known[0]):document.createElement('i'))
      button.querySelector('time').textContent=dates(row.years)
      button.querySelector('strong').textContent=travellers(row,language)
      button.querySelector('small').textContent=row[language]+' · '+row.count+text(' stops',' Stationen')
      button.onclick=()=>{dialog.close();openRoute([row])}
      const item=document.createElement('div'),check=document.createElement('input')
      item.className='archiveItem'
      check.type='checkbox'
      check.checked=picked.has(row.id)
      check.setAttribute('aria-label',dates(row.years)+' · '+row[language]+' · '+travellers(row,language))
      check.onchange=()=>{
        if(check.checked)picked.add(row.id)
        else picked.delete(row.id)
        actions()
      }
      button.title=text('Play only this expedition','Nur diese Expedition abspielen')
      item.append(check,button)
      fragment.append(item)
    }
    offset+=24
    if(offset<matches.length){
      const more=document.createElement('button')
      more.className='moreRoutes'
      more.textContent=text('More expeditions','Weitere Expeditionen')
      more.onclick=page
      fragment.append(more)
    }
    list.append(fragment)
  }
  async function search(){
    if(!rows)return
    const token=++revision,i=period.selectedIndex
    map.disabled=play.disabled=true
    const result=await searchRoutes(rows,input.value,periods[i][0],i?periods[i+1]?.[0]??Infinity:Infinity,()=>revision!==token,+area.value,mode.value)
    if(token!==revision)return
    matches=result
    actions()
    list.replaceChildren()
    list.scrollTop=offset=0
    if(matches.length)page()
    else list.textContent=text('No matching journeys. Try another name or period.','Keine passenden Reisen. Anderen Namen oder Zeitraum versuchen.')
  }
  onLanguage(()=>{
    filters()
    dialog.lang=language
    q('h2').textContent=text('Expeditions','Expeditionen')
    dialog.setAttribute('aria-label',q('h2').textContent)
    q('.archiveClose').setAttribute('aria-label',text('Close','Schließen'))
    input.placeholder=text('Person, ship, place or year','Person, Schiff, Ort oder Jahr')
    input.setAttribute('aria-label',input.placeholder)
    const previous=period.value||'0'
    period.replaceChildren(...periods.map(([,en,de],i)=>new Option(text(en,de),i)))
    period.value=previous
    period.setAttribute('aria-label',text('Period of departure','Epoche des Aufbruchs'))
    q('.allMap').textContent=text('Show all on map','Alle auf Karte zeigen')
    q('.pickMatches').textContent=text('Select results','Treffer auswählen')
    q('.clearPicked').textContent=text('Clear selection','Auswahl löschen')
    q('.archiveFoot small').textContent=text('By departure year. Regions match stops in approximate areas. Routes are schematic.','Nach Startjahr. Regionen filtern nach Stationen in ungefähren Gebieten. Schematische Routen.')
    if(dialog.open)search()
  })
  input.oninput=period.onchange=area.onchange=mode.onchange=search
  q('.pickMatches').onclick=()=>{matches.forEach(r=>picked.add(r.id));search()}
  q('.clearPicked').onclick=()=>{picked.clear();search()}
  map.onclick=()=>{dialog.close();showRoutes(selection(),picked.size?undefined:regions[+area.value])}
  q('.allMap').onclick=()=>{dialog.close();showRoutes(rows)}
  play.onclick=()=>{dialog.close();openRoute(selection())}
  q('.archiveClose').onclick=()=>dialog.close()
  q('.archiveDB').onclick=async()=>{
    try{download(await (await load('expeditions.sqlite')).blob(),'Orbiseum-expeditions.sqlite','application/vnd.sqlite3')}
    catch{status.textContent=text('Download failed','Download fehlgeschlagen')}
  }
  return async(all=false)=>{
    if(!all)dialog.showModal()
    if(!rows){
      map.disabled=play.disabled=true
      status.textContent=text('Loading…','Laden …')
      try{
        const manifest=await (await load('manifest.json')).json()
        const pages=manifest.pages
        regions=manifest.regions
        filters()
        // The archive works without the pictures and summaries too.
        about=await explorers().catch(error=>console.error(error))
        const index=[]
        for(let i=0;i<pages;i++)index.push(...await (await load('index-'+i+'.json')).json())
        rows=index
        q('.allMap').disabled=false
      }catch{if(!dialog.open)dialog.showModal();status.textContent=text('Archive unavailable','Archiv nicht verfügbar');return}
    }
    if(all)return showRoutes(rows)
    input.focus()
    search()
  }
}

export async function expeditions(){
  const {pages}=await (await load('manifest.json')).json()
  return (await Promise.all(Array.from({length:pages},async(_,i)=>(await load('index-'+i+'.json')).json()))).flat()
}
// What the card of a route says about an expedition, see routeCard.js.
export const journey=(row,colour)=>({names:[row.en,row.de],dates:[row.years,row.years.replace('BCE','v. Chr.').replace('c. ','ca. ')],kind:'x',people:row.people,colour,expedition:row.id})
export async function findExpedition(id){
  const {pages}=await (await load('manifest.json')).json()
  for(let i=0;i<pages;i++){
    const row=(await (await load('index-'+i+'.json')).json()).find(r=>r.id===id)
    if(row)return row
  }
}
export async function loadExpedition(row,batches=new Map()){
  if(!batches.has(row.page))batches.set(row.page,Promise.all([load('routes-'+row.page+'.json').then(r=>r.json()),import('./journeyTexts.js')]).then(([routes])=>routes))
  return (await batches.get(row.page))[row.id]
}
export function localRoute(row,record){
  const properties={journey_id:row.id,accuracy:'schematic',source:record.source,reference:record.credit}
  const points=record.stops.map(([lon,lat,date,en,de,enNote,deNote],i)=>({
    type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},
    properties:{...properties,id:row.id+'-'+(i+1),sequence:i+1,name:text(en,de),date,description:text(enNote,deNote)}
  }))
  const line={type:'Feature',geometry:{type:'MultiLineString',coordinates:record.path,modes:record.modes},properties:{...properties,name:row[language]}}
  return {points,line}
}
