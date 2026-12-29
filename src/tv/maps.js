// Draws the maps of History of the World for the Apple TV app, with the same code as the website. The app gives a
// view and gets a picture, see TV/MapEngine.swift. What render() of src/atlas.js draws below the events comes from here.
import {describe,onChange,press,pressable,ring} from './browser.js'
import {flush,renew} from './canvas.js'
import './fit.js'
import {geoDistance,geoNaturalEarth1Raw,geoOrthographic,geoProjection} from 'd3-geo'
import {areaGroups,areas,groups,maps,related} from '../maps.js'
import {language,setLanguage} from '../i18n.js'
import {showInventor} from '../inventorsMap.js'
import {chooseOrder} from '../ordersMap.js'
import {showHistorian} from '../historiansMap.js'
import {cities,plans,yearShown} from '../plans.js'
import {layOver,sheets} from '../planSheets.js'
import {aqueducts} from '../aqueducts.js'
import {hadriansWall} from '../hadriansWall.js'
import {greatWall} from '../greatWall.js'
import {confessions,keys as faithNames,tints} from '../confessions.js'
import {railways} from '../railways.js'
import {cityOutlines} from '../cityOutlines.js'
import {roads} from '../roads.js'
import {ice,iceSwitch,polar} from '../ice.js'
import {islands} from '../islands.js'
import {periodMap} from '../periodMap.js'
import {hasEmpire,withEmpire} from '../empireBorder.js'
import {highlight,nearby,routeCard} from '../routeCard.js'
import {spotAt,townAt,townCard} from '../townCard.js'
import {voyages} from '../voyages.js'
import {shipPicture} from '../ships.js'
import {shipControls} from '../shipSize.js'
import {begin,course,graticule,read} from '../vectorMap.js'

const native=globalThis.native,make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
const entries=Object.values(import.meta.glob('../maps/*.js',{eager:true,import:'default'}))
const charts=Object.fromEntries(maps.map(m=>[m.id,m]))
charts.period={load:async()=>periodMap}
// Cities in 3D need WebGL, which the Apple TV has not.
for(const city of cities)delete city.relief

// What the app needs before the first map: regions, maps and how close the view may come. Written by scripts/tv-maps.mjs.
export const info=()=>({
  groups:areaGroups.map(({name,tone,areas,spans})=>({name,tone,areas:areas.map(({id,name,view,years},i)=>{
    const entry=entries.find(m=>m.area?.id===id)
    return {id,name,view,years,map:entry?.load&&entry.id,box:entry?.box,span:entry?.span,time:spans?.[i],pages:[entry?.overview,entry?.navies,entry?.armies].filter(Boolean),ice:id==='A'||polar(entry)||undefined,related:related(id).map(({area,side})=>({id:area.id,side}))}
  })})),
  maps:Object.entries(groups).map(([id,name])=>({name,maps:maps.filter(m=>m.group===id).map(({id,label,credit})=>({id,label,credit}))})),
  closeUps:entries.flatMap(m=>m.closeUps||[]),
  voyages:voyages.map(({file,id,area,year,words,name,label,events})=>({file,id,area,year,words:words?.source,name,label,events:events?.map(([year,words,at])=>({year,words:words.source,at:Date.parse(at+'Z')/6e4}))})),
  faiths:Object.entries(faithNames).map(([kind,name])=>({kind:Number(kind),name,tone:tints[kind]}))
})

const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
let quiet=false
const draw=()=>{if(!quiet)native.redraw()}
const layers=new Map(),arriving={},ground=plans(draw),waters=aqueducts(draw),wall=hadriansWall(draw),greatwall=greatWall(draw),ways=roads(draw),tracks=railways(draw),outlines=cityOutlines(draw),churches=confessions(draw),frost=ice(draw),grid=graticule()
let frame={},scene,rivers,chosen=null,controlled=''

function prepare(id){
  return arriving[id]??=charts[id].load().then(async create=>{
    const map=create(draw,{maps,prepare,release})
    await map.load()
    const layer=id!=='period'&&hasEmpire(charts[id])?withEmpire(map,draw,charts[id]):map
    layers.set(id,layer)
    return layer
  }).catch(error=>{delete arriving[id];throw error})
}
function release(id){
  if(id===frame.chart)return
  delete arriving[id];layers.delete(id)
}
function layerOf(id){
  if(!charts[id])return null
  if(!layers.has(id))prepare(id).then(draw).catch(error=>console.error(error))
  return layers.get(id)
}

// Rivers appear by rank while zooming in. A map with its own rivers leaves these out within its box.
function streams(view,zoom,ink){
  if(!rivers){
    rivers=[]
    read('earth/rivers').then(found=>{
      const ranks=new Map()
      for(const [rank,lines] of found){
        if(!ranks.has(rank))ranks.set(rank,[])
        for(const points of lines)ranks.get(rank).push(course(points))
      }
      rivers=[...ranks]
      draw()
    })
  }
  const most=2+2.6*Math.log2(zoom),{seen,line}=begin(ctx,view)
  ctx.lineJoin=ctx.lineCap='round'
  ctx.strokeStyle=ink
  for(const [rank,courses] of rivers){
    if(rank>most)break
    ctx.beginPath()
    for(const course of courses)if(seen(course))line(course,true)
    ctx.globalAlpha=.85*Math.min(1,most-rank+.25)
    ctx.lineWidth=Math.min(2.2,.55+.16*(most-rank))
    ctx.stroke()
  }
  ctx.globalAlpha=1
}
function outside([west,south,east,north,from=0],{projection,globe,lon,lat,w,h}){
  if(projection.scale()*Math.PI/180<from)return
  if(globe&&geoDistance([(west+east)/2,(south+north)/2],[lon,lat])>1.4)return
  ctx.beginPath()
  ctx.rect(0,0,w,h)
  ;[[west,south],[east,south],[east,north],[west,north]].map(p=>projection(p)).forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))
  ctx.closePath()
  ctx.clip('evenodd')
}

// The app has the choices for the size and the look of the ships.
const [{children:[,,size]},{children:[,look]}]=shipControls().children
let sized,styled

// Draws one view. Lengths are in points of the web page, dpr is their size in pixels.
export function picture(next){
  if(next.lang!==language)setLanguage(next.lang)
  // The app has not yet heard of the years that a button chose.
  if(next.heard<asked)next.years=wanted
  if(next.chart!==frame.chart){chosen=null;show(null)}
  if(next.voyage===voyageCount)joined=voyageCount
  if(sailing){
    quiet=true
    if(next.voyage===voyageCount)sailing.show(next.clock)
    else if(joined===voyageCount){
      // The app has closed the voyage. Before it joined, it had only not heard of it.
      const {leave}=sailing
      sailing=null
      leave()
    }
    quiet=false
  }
  frame=next
  renew()
  const {w,h,dpr,globe,lon,lat,tilt,scale,alpha,noRoutes,noRoads,europeRoads,noSmall,rails,faiths,zoom,river,history,foot,lands}=frame,cold=frame.ice?.length?frame.ice:null,years=history||lands?frame.years:null,layer=layerOf(frame.chart)
  globalThis.devicePixelRatio=dpr
  if(next.shipSize!==sized){sized=size.value=next.shipSize;size.oninput()}
  if(next.shipStyle!==styled){styled=look.value=next.shipStyle;look.onchange()}
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  showIce(cold)
  // The expeditions show the ice on the bare globe and on old maps too.
  const bare=!layer&&!history&&cold&&!charts[frame.chart]
  if(!layer&&!bare){flush();return {credit:'',ready:false,canvas:canvas.canvas.id}}
  const projection=globe?geoOrthographic().rotate([-lon,-lat]):geoProjection((a,b)=>{const [x,y]=geoNaturalEarth1Raw(a,b);return [x,y*Math.cos(tilt)]}).rotate([-lon,0]).center([0,lat])
  projection.scale(scale).translate([w/2,h/2]).clipExtent([[0,0],[w,h]])
  const theme=charts[frame.chart]?.id?charts[frame.chart]:null
  const view=scene={projection,scale,globe,lon,lat,tilt,turned:0,w,h,surface:true,alpha,years,noRoutes,noRoads,europeRoads,ice:cold,rails:history&&rails,faiths:history&&faiths,noSmall:history&&noSmall,opened:chosen?.place,foot,theme,marks:[],towns:[],spots:[],moving:false}
  if(bare){
    const whole={...view,alpha:1}
    frost.base(ctx,whole);frost.places(ctx,whole)
    flush()
    return {credit:'',ready:true,canvas:canvas.canvas.id}
  }
  if(lat>50)view.islands=islands(view,draw)
  if(history){view.city=ground.here(view);view.plan=ground.lead(view);view.covers=ground.covers(view)}
  offerSheets(view.city?.id)
  if(zoom>1.8){
    ctx.save()
    if(theme?.rivers)outside(theme.rivers,view)
    if(view.plan?.detail===1)outside(view.plan.city.box,view)
    streams(view,zoom,river)
    ctx.restore()
  }
  const {seen,line}=begin(ctx,view)
  ctx.beginPath()
  for(const piece of grid)if(seen(piece))line(piece,true)
  ctx.lineWidth=.6;ctx.strokeStyle='#233c3c35';ctx.stroke()
  ctx.lineJoin=ctx.lineCap='round'
  let done=false
  view.roads=(ctx,armies)=>{if(!done){done=true;churches.base(ctx,view);ways.base(ctx,view,armies);tracks.base(ctx,view)}}
  frost.base(ctx,view)
  layer.base(ctx,view)
  view.roads(ctx)
  if(history){outlines.base(ctx,view);waters.base(ctx,view);wall.base(ctx,view);greatwall.base(ctx,view);ground.base(ctx,view)}
  // A museum shows only the lands of a year and writes the names itself.
  if(lands){flush();return {credit:'',ready:true,canvas:canvas.canvas.id}}
  if(chosen&&!chosen.place)highlight(ctx,view,view.marks,chosen)
  const boxes=frame.boxes.map(([a,b,c,d,text])=>Object.assign([a,b,c,d],{text}))
  if(!view.city)frost.places(ctx,view,boxes)
  if(!history||!ground.places(ctx,view,boxes)||layer.ownNames)layer.places(ctx,view,boxes)
  tracks.places(ctx,view,boxes)
  ways.places(ctx,view,boxes)
  if(history){wall.places(ctx,view,boxes);greatwall.places(ctx,view,boxes);waters.places(ctx,view,boxes)}
  flush()
  controls(layer)
  return {credit:layer.credit?.()||theme?.credit||'',ready:true,canvas:canvas.canvas.id}
}

// The picture of a vessel of the expeditions, drawn once. The app keeps it, so its canvases go at once.
export function ship(name,wide,left,style){
  const make=document.createElement,made=[]
  document.createElement=tag=>{const e=make(tag);if(tag==='canvas')made.push(e);return e}
  try{
    // A width of its own, so that the maps never get a canvas that is gone.
    const picture=shipPicture(name,wide-.001,left,style)
    flush()
    native.keep(picture.canvas.id)
  }finally{document.createElement=make}
  for(const e of made)e.width=0
  flush()
}

export {stand} from './stand.js'
export {war} from './wars.js'
export {closeTable,openTable,tableAct,tableFrame} from './table.js'
export {technology} from './civilisations.js'
export {flags} from './flags.js'
export {sheet,shipWords} from './sheet.js'
export {act as moonAct,arrived,frame as moonFrame,moon,moonRest} from './moon.js'
export {zeppelins,zeppelinsAct,zeppelinsFrame,zeppelinsRest} from './zeppelins.js'

// The buttons and keys of the maps -----------------------------------------------------------------
const panel=make('div'),card=make('div'),frozen=make('div')
panel.rooted=card.rooted=frozen.rooted=true
// What the colours of the ice mean. The app has the switch itself.
const iceKey=iceSwitch(()=>{})
let iceShown
{
  const tags=make('div')
  tags.append(...iceKey.key.children.filter(e=>e.tagName==='span'))
  iceKey.key.prepend(tags)
}
function showIce(years){
  const now=years&&years+language
  if(now===iceShown)return
  iceShown=now
  const [input]=iceKey.label.children
  if(input.checked!==!!years){input.checked=!!years;input.onchange()}
  iceKey.show(years)
  frozen.replaceChildren(...years?[iceKey.key]:[])
}
let asked=0,wanted=null
const say=message=>native.post(JSON.stringify(message))
const api={
  years:()=>asked>(frame.heard??0)?wanted:frame.years,
  setYears(lo,hi){
    const [first,last]=frame.extent
    wanted=lo?[Math.max(lo,Math.min(hi,first)),Math.min(hi,Math.max(lo,last))]:[first,last]
    say({years:lo?wanted:null,heard:++asked})
    return wanted
  },
  camera:(lon,lat,zoom)=>say({camera:[lon,lat,zoom]}),
  home:()=>say({home:true}),
  // The events to keep to, each given as year and English title, or all of them.
  only:events=>say({only:events||[]}),
  showRoutes:()=>say({routes:true}),
  showRoads:()=>say({roads:true}),
  openHistorians:start=>say({link:'#historians='+start}),
  // A campaign that plays by day and hour. The app has the clock and sends it with each view.
  playDays(next){
    sailing=next
    say({voyage:{count:++voyageCount,name:next.name,clock:next.clock,byDay:next.byDay,squadrons:next.squadrons,moments:next.moments.map(([at,en,de,text,german,view,scene])=>({at,name:[en,de],text:[text,german],view,scene}))}})
  },
  playable(file,run){
    playable.set(file,run)
    if(awaited?.file===file)play(file,awaited.id)
  }
}
// The old maps and pictures of the plan in view, for the card of the app. See src/planSheets.js.
let offered
function offerSheets(id=null){
  if(id===offered)return
  offered=id
  say({sheets:sheets.filter(s=>s.plan===id).map(({file,year,title,credit,corners,off})=>({file,year,title,credit,off:corners?off:undefined}))})
}
/** Lays one of them over its plan, or none. */
export function lay(file,share){layOver(file,share);draw()}
let sailing=null,voyageCount=0,joined=0,awaited=null
const playable=new Map()
// Plays a campaign of a map at once, or as soon as that map is there.
export function play(file,id){
  awaited={file,id}
  const run=playable.get(file)
  if(!run)return
  awaited=null
  run(id)
}
function controls(layer){
  const key=frame.chart+language
  if(key===controlled)return
  controlled=key
  const chart=charts[frame.chart],own=make('div')
  playable.clear()
  panel.replaceChildren()
  // First, right under their switch. The lists of the maps are long for a remote.
  tracks.controls(panel,api,chart)
  layer.controls?.(own,api)
  panel.append(own)
  ways.controls(panel,api,chart)
  if(chart.aqueducts!==false)waters.controls(panel,api,chart)
  wall.controls(panel,api,chart)
  greatwall.controls(panel,api,chart)
  ground.controls(panel,api,chart)
  // The railways show their buttons with the next picture.
  if(frame.rails)draw()
}
// Opens the town or the routes in the middle of the last picture. Once more, it goes on to the next route there.
export function pick(){
  if(!scene)return false
  const x=scene.w/2,y=scene.h/2,town=townAt(scene.towns,x,y,18)||spotAt(scene.spots,x,y,18)
  const here=town?[town]:nearby(scene.marks,scene,x,y,20),at=here.findIndex(f=>f.about===chosen)
  if(at>=0&&here.length>1)show(here,here[(at+1)%here.length])
  else show(here.length?here:null)
  return here.length>0
}
// The page of an inventor on the map of the inventors, once its panel is there.
export function order(name,move){chooseOrder(name,move).catch(error=>console.error(error))}
// A historian on the map of the historians.
export function historian(key){showHistorian(key)}
export function person(key,work){showInventor(key,work?JSON.parse(work):undefined)}
export function show(found,current=found?.[0]){
  const before=chosen
  chosen=current?.about||null
  card.replaceChildren()
  if(found){
    const section=make('div'),{about,theme}=current
    card.append(section)
    if(found.length>1)card.append(make('div',language==='de'?'Auch hier':'Also here','atlasHeading'),...found.filter(f=>f!==current).map(other=>
      Object.assign(make('button',other.about.names[Number(language==='de')]),{onclick:()=>show(found,other)})))
    if(about.place)townCard(section,{about},plan=>{
      show(null)
      if(yearShown(plan,api.years())===null)api.setYears(...plan.span)
      api.camera(...plan.view)
    }).catch(error=>console.error(error))
    else routeCard(section,{about,theme},{follow:id=>say({follow:id}),
      region:theme?.area&&!areas.some(a=>a.id===theme.area.id&&a.id===frame.area)?id=>say({area:id}):null})
  }
  if(chosen!==before)draw()
}
let due=false,said=''
onChange(()=>{
  if(due)return
  due=true
  setTimeout(()=>{
    due=false
    pressable.clear()
    const text=JSON.stringify({panel:describe(panel),ice:frozen.childElementCount?describe(frozen):null,card:card.childElementCount?{...describe(card),tone:card.children[0].style['--tone']}:null})
    if(text!==said){said=text;flush();native.post(text)}
  })
})
export {press,ring}
