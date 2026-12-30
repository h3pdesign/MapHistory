import {language} from './i18n.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {expeditions,journey,loadExpedition} from './catalogue.js'
import {pieces} from './voyage.js'
import {trail,writeAlong} from './routeLabels.js'
import {share} from './cover.js'
import {begin,course,free,slim,tappable,strength,write} from './vectorMap.js'

export {pieces}

// Every drawn map, route and expedition of the visible years at once, for regions without a map of
// their own. The maps come from src/maps, see span, box and routes there. Only maps in view load, once
// the timeline rests, and only the last few stay in memory.
const REACH=200,LONG=1500,KEEP=8,PAUSE=160
const ink={route:'#1f4a6b',halo:'#fbf5e4'},dashes={sea:[],land:[9,5],polar:[9,5],port:[1,4],river:[6,3,1,3],air:[2,5]}
const t=(en,de)=>language==='de'?de:en
// A file without a span counts for a century from its year.
export const spanOf=m=>m.span||m.area?.years||[m.year,m.year+99]
// The years in which a map takes part: churches still stand long after the time of their map.
const lasting=m=>[spanOf(m)[0],m.remains??spanOf(m)[1]]
const extent=([w,s,e,n])=>Math.max(0,e-w)*Math.max(0,n-s)
const size=m=>m.box?extent(m.box):Infinity
// Whether a map covers most of the land of another. A small country never hides a map of the continent.
function covers(over,under){
  const a=over.land||over.box,b=under.land||under.box
  if(!a||!b)return false
  return extent([Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])])>.5*extent(b)
}
// The maps of the last 200 visible years, largest first. Each gets the part of these years that it
// describes. Where one map ends before another of the same area, only its routes remain.
// Views of most of history show the events alone.
export function active(all,[from,to]){
  if(to-from>LONG)return []
  const years=[Math.max(from,to-REACH),to],gap=m=>Math.max(0,to-lasting(m)[1]),full=[]
  const found=all.filter(m=>!m.joined&&overlaps(lasting(m),years)).sort((a,b)=>gap(a)-gap(b))
  return found.map(map=>{
    const whole=map.over||!full.some(other=>gap(other)<gap(map)&&covers(other,map)),[first,last]=lasting(map)
    if(whole&&!map.over)full.push(map)
    return {map,whole,years:[Math.max(first,years[0]),Math.min(last,to)]}
  }).filter(({map,whole})=>whole||map.routes).sort((a,b)=>size(b.map)-size(a.map))
}
// First and last year of texts such as "c. 865–878" or "325–324 BCE".
export function yearsOf(text){
  const years=text.match(/\d+/g).map(n=>text.includes('BCE')?-n:+n)
  return [years[0],years.at(-1)]
}
export function periodMap(draw,{maps,prepare,release}){
  const layers=new Map(),armies=new Map(),failed=new Set(),journeys=new Map(),batches=new Map(),boxes=new Map()
  let key='',shown=[],drawn=[],trips=[],rows=null,wanted=new Set(),timer,host,api
  // The timeline calls for many periods in passing. Only the one where it rests loads.
  function want(id){
    if(wanted.has(id)||failed.has(id))return
    wanted.add(id)
    clearTimeout(timer)
    timer=setTimeout(fetchAll,PAUSE)
  }
  function fetchAll(){
    for(const id of wanted){
      const map=maps.find(m=>m.id===id)
      if(map)prepare(id).then(layer=>{layers.set(id,layer);trim();draw()}).catch(()=>failed.add(id)).finally(()=>wanted.delete(id))
    }
    for(const row of trips)if(!journeys.has(row.id)){
      journeys.set(row.id,null)
      loadExpedition(row,batches).then(({path,modes})=>{
        journeys.set(row.id,pieces({type:'MultiLineString',coordinates:path,modes}))
        draw()
      }).catch(()=>{batches.delete(row.page);journeys.delete(row.id)})
    }
  }
  function trim(){
    for(const id of layers.keys()){
      if(layers.size<=KEEP)return
      if(!shown.some(s=>s.map.id===id)){layers.delete(id);release(id)}
    }
  }
  function update({years,noRoutes}){
    const next=years+'|'+!!noRoutes
    if(next===key)return
    key=next
    // Without routes, maps that only add their routes to a later map have nothing to show.
    shown=active(maps,years).filter(({whole})=>whole||!noRoutes)
    failed.clear()
    wanted.clear()
    clearTimeout(timer)
    choose(years,noRoutes)
    explain(years)
  }
  function choose([from,to],noRoutes){
    const years=[Math.max(from,to-REACH),to]
    trips=(noRoutes||to-from>LONG?[]:rows||[]).filter(row=>row.page!==null&&overlaps(row.span,years))
    if(trips.some(row=>!journeys.has(row.id))){clearTimeout(timer);timer=setTimeout(fetchAll,PAUSE)}
  }
  function load(){
    // Without the list of expeditions the maps still work.
    expeditions().then(found=>{
      rows=found.map(row=>({...row,span:yearsOf(row.years),about:journey(row,ink.route)}))
      key=''
      draw()
    }).catch(()=>{})
  }
  const inView=(map,seen,globe)=>{
    if(!map.box)return true
    const [w,s,e,n]=map.box
    // A box around a pole is a cap on the globe.
    const cap=e-w===360&&Math.abs(s+n)>90
    if(cap&&!globe)return true
    if(!boxes.has(map.id))boxes.set(map.id,course(!cap?[[w,s],[e,n]]:s>0?[[0,s],[0,180-s]]:[[0,n],[0,-180-n]]))
    return seen(boxes.get(map.id))
  }
  // Every map in view that has arrived, with its own view.
  function found(ctx,view){
    // The maps that colour the land beneath all others, see src/shore.js.
    const {seen,size:scale}=begin(ctx,view),list=[],floor=[]
    for(const {map,whole,years} of shown){
      if(!inView(map,seen,view.globe))continue
      let layer
      if(whole){
        layer=layers.get(map.id)
        if(!layer)want(map.id)
        else{layers.delete(map.id);layers.set(map.id,layer)}
      }else{
        layer=armies.get(map.id)
        if(!layer){
          armies.set(map.id,layer=campaignMap(draw,map.routes))
          layer.load().then(draw).catch(()=>armies.delete(map.id))
        }
      }
      if(layer)list.push([layer,{...view,years,together:true,floor,theme:map,roads:null,noRoutes:view.noRoutes||view.lensRoutes?.includes(map.routes)}])
    }
    share(list,view.years[1],scale)
    drawn=list.filter(([,{theme}])=>layers.has(theme.id)).map(([,{theme}])=>theme)
    return list
  }
  function base(ctx,view){
    if(!view.years)return
    update(view)
    for(const [layer,own] of found(ctx,view))layer.base(ctx,own)
    voyages(ctx,view)
  }
  function voyages(ctx,view){
    const {size,seen,line}=begin(ctx,view),modes=new Map(),less=slim(size,1.5)
    for(const row of trips){
      const near=(journeys.get(row.id)||[]).filter(seen)
      if(near.length)tappable(view,row.about,{lines:near})
      for(const piece of near){
        if(!modes.has(piece.mode))modes.set(piece.mode,[])
        modes.get(piece.mode).push(piece)
      }
    }
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    ctx.globalAlpha=strength(view.alpha)
    for(const [mode,items] of modes){
      ctx.beginPath()
      for(const item of items)line(item)
      ctx.setLineDash([]);ctx.strokeStyle=ink.halo;ctx.lineWidth=3*less;ctx.stroke()
      ctx.setLineDash((dashes[mode]||[]).map(d=>d*less));ctx.strokeStyle=ink.route;ctx.lineWidth=1.5*less;ctx.stroke()
    }
    ctx.restore()
  }
  function places(ctx,view,taken=[]){
    if(!view.years)return
    for(const [layer,own] of found(ctx,view))layer.places(ctx,own,taken)
    voyageNames(ctx,view,taken)
  }
  // base and places in parts, so that src/turning.js can spread them over several frames.
  function parts(ctx,view,taken){
    if(!view.years)return {base:[],places:[]}
    update(view)
    const list=found(ctx,view)
    return {
      base:[...list.map(([layer,own])=>()=>layer.base(ctx,own)),()=>voyages(ctx,view)],
      places:[...list.map(([layer,own])=>()=>layer.places(ctx,own,taken)),()=>voyageNames(ctx,view,taken)]
    }
  }
  function voyageNames(ctx,view,taken){
    const {place,seen,size}=begin(ctx,view),beside=trips.length<7||size>=5,{w,h}=view,at=[0,0,0]
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    for(const row of trips){
      const course=journeys.get(row.id)||[],near=course.filter(seen)
      if(view.ship){
        const water=near.filter(p=>p.mode==='sea'||p.mode==='river'),piece=water[Math.floor(water.length/2)]
        if(piece){
          const v=piece[view.globe?'round':'flat']
          place(v,Math.floor(v.length/6)*3,at)
          const [x,y,z]=at,box=[x-18,y-25,x+18,y+6]
          if(z>.05&&x>=0&&x<w&&y>=0&&y<h&&free(taken,box)){
            view.ship(row,piece.mode,x,y)
            taken.push(box)
            tappable(view,row.about,{box})
          }
        }
      }
      if(!near.length||writeAlong(ctx,view,taken,trail(course,place,view.globe,size),row.about)||!beside)continue
      ctx.font='italic 600 11.5px Georgia,"Times New Roman",serif'
      const text=row[language],wide=ctx.measureText(text).width
      for(const part of [.5,.3,.7,.1,.9]){
        const piece=near[Math.floor(part*near.length)]
        if(!piece)break
        const v=piece[view.globe?'round':'flat'],i=Math.floor(v.length/6)*3
        place(v,i,at)
        const x=at[0]+7,y=at[1]-8,box=[x-2,y-8,x+wide+2,y+8]
        if(at[2]<.05||x<2||x+wide>w-2||y<8||y>h-8||!free(taken,box))continue
        taken.push(box)
        tappable(view,row.about,{box})
        write(ctx,text,x,y,ink.route,ink.halo)
        break
      }
    }
    ctx.restore()
  }
  // The maps of the period as buttons that move there.
  function explain(years){
    if(!host||!years)return
    const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',t('Maps of these years','Karten dieser Jahre')),list=make('div',''),note=make('small','')
    heading.className='atlasHeading';list.className='campaigns'
    list.append(...shown.map(({map})=>{
      const b=make('button',map.area?t(...map.area.name):t(...map.label))
      b.onclick=()=>map.area&&api.camera(...map.area.view)
      return b
    }))
    note.textContent=years[1]-years[0]>LONG?t('Drag across the timeline to choose a period. Its borders, routes and expeditions then appear.','Ziehen Sie über die Zeitleiste, um einen Zeitraum zu wählen. Dann erscheinen seine Grenzen, Routen und Expeditionen.')
      :!shown.length?t('No borders are drawn for the end of this period. Move the timeline to see others.','Für das Ende dieses Zeitraums sind keine Grenzen gezeichnet. Verschieben Sie die Zeitleiste.')
      :years[1]-years[0]>REACH?t('Borders at the end of the visible years, routes of the last 200.','Grenzen am Ende der sichtbaren Jahre, Routen der letzten 200.')
      :t('Borders at the end of the visible years.','Grenzen am Ende der sichtbaren Jahre.')
    host.replaceChildren(heading,list,note)
  }
  function controls(box,given){
    host=box;api=given
    key=''
    draw()
  }
  const credit=()=>[...new Set(shown.flatMap(({map})=>map.credit.split(/ [·/] /)))].filter(name=>name!=='Natural Earth').join(' · ')||'Orbiseum'
  return {load,base,places,parts,controls,credit,
    // The maps in view that draw their borders.
    drawn:()=>drawn}
}
