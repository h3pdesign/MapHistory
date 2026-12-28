import {geoAzimuthalEqualArea,geoCentroid,geoDistance,geoGraticule10,geoNaturalEarth1,geoPath} from 'd3-geo'
import {fetch} from '../files.js'

// The maps of the overview: all journeys at once, one journey with its stops, and a journey as a small drawing in place of a portrait.
const lines=list=>({type:'MultiLineString',coordinates:list.map(flat=>Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]]))})
const load=file=>fetch(file).then(response=>{if(!response.ok)throw Error(file);return response.json()})
let coarse,fine
/** {land,journeys:{id:{km,line}}}, see scripts/expedition-overview.mjs. */
export const overview=()=>coarse||=load('./expeditions/overview.json').then(({land,journeys})=>({
  // Each coast is a polygon of its own, as the small ones may lie the other way round.
  land:{type:'MultiLineString',coordinates:lines(land).coordinates},
  journeys:Object.fromEntries(Object.entries(journeys).map(([id,[km,path]])=>[id,{km,line:lines(path)}]))
})).catch(error=>{coarse=null;throw error})
const coasts=()=>fine||=load('./land.json').catch(error=>{fine=null;throw error})

function canvasOf(canvas,w,h){
  const dpr=Math.min(devicePixelRatio||1,2),ctx=canvas.getContext('2d')
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.lineJoin=ctx.lineCap='round'
  return ctx
}
/** All journeys on one world map, each in the colour of its way of travel. */
export function world(canvas,{land,journeys},rows,colours){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  // The map fills the width and is cut above and below.
  const wide=Math.max(w,h*1.75),projection=geoNaturalEarth1().fitWidth(wide,{type:'Sphere'}),[,y]=projection([0,16]),[,at]=projection.translate()
  // On a phone the Atlantic with its coasts is in the middle.
  projection.translate([w/2-(wide>w?wide*.02:0),at-y+h*.47])
  const ctx=canvasOf(canvas,w,h),path=geoPath(projection,ctx),stroke=(what,colour,width)=>{ctx.beginPath();path(what);ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
  stroke(geoGraticule10(),'#ffffff12',1)
  stroke(land,'#ffffff5c',.8)
  ctx.globalCompositeOperation='lighter'
  for(const r of rows)if(journeys[r.id])stroke(journeys[r.id].line,colours[r.kind]+'66',w<700?.8:1.1)
  ctx.globalCompositeOperation='source-over'
}
// Turned so that the journey lies in the middle, and as large as the picture allows.
export function around(line,w,h,pad){
  const points=line.coordinates.flat(),middle=geoCentroid({type:'MultiPoint',coordinates:points}),far=Math.max(...points.map(p=>geoDistance(p,middle)))
  const box=[[pad,pad],[w-pad,h-pad]]
  // A tiny journey still shows some country around it.
  if(far<1.45)return geoAzimuthalEqualArea().rotate([-middle[0],-middle[1]]).fitExtent(box,far<.01?{type:'MultiPoint',coordinates:[[middle[0]-.8,middle[1]-.5],[middle[0]+.8,middle[1]+.5]]}:line)
  return geoNaturalEarth1().rotate([-middle[0],0]).fitExtent([[6,6],[w-6,h-6]],{type:'Sphere'})
}
/** One journey with its stops on a canvas. stops: [[lon,lat],…]. */
export async function route(canvas,line,stops,colour){
  const land=await coasts(),w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||!canvas.isConnected)return
  // The tokens hold light-dark(), which only a real property resolves.
  const tone=name=>{canvas.style.color=`var(${name})`;return getComputedStyle(canvas).color}
  const ctx=canvasOf(canvas,w,h),projection=around(line,w,h,34).clipExtent([[-20,-20],[w+20,h+20]]),path=geoPath(projection,ctx)
  const [sea,ground,edge,paper]=['--mapSea','--mapLand','--mapEdge','--mapPaper'].map(tone)
  ctx.fillStyle=sea;ctx.fillRect(0,0,w,h)
  ctx.beginPath();path(geoGraticule10());ctx.strokeStyle=edge;ctx.globalAlpha=.35;ctx.lineWidth=.7;ctx.stroke();ctx.globalAlpha=1
  ctx.beginPath();path(land);ctx.fillStyle=ground;ctx.fill()
  // Near the South Pole the outline would show the seam of the map at 180°.
  if(projection.rotate()[1]<60){ctx.strokeStyle=edge;ctx.lineWidth=.8;ctx.stroke()}
  ctx.beginPath();path(line);ctx.strokeStyle=paper;ctx.lineWidth=5.5;ctx.stroke();ctx.strokeStyle=colour;ctx.lineWidth=2.6;ctx.stroke()
  const few=stops.length<=26
  ctx.font='600 10px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [i,stop] of [...stops.entries()].reverse()){
    const at=projection(stop)
    if(!at)continue
    ctx.beginPath();ctx.arc(...at,few?8:3.6,0,7);ctx.fillStyle=few?colour:paper;ctx.fill();ctx.strokeStyle=few?paper:colour;ctx.lineWidth=few?1.6:2;ctx.stroke()
    if(few){ctx.fillStyle='#fff';ctx.fillText(i+1,at[0],at[1]+.5)}
  }
}
/** A journey as a drawing without a map, for those of whom there is no picture. */
export function sketch({line}){
  const w=150,h=150,path=geoPath(around(line,w,h,16)),el=document.createElement('span')
  const [a]=line.coordinates[0],b=line.coordinates.at(-1).at(-1),dot=p=>path.pointRadius(4)({type:'Point',coordinates:p})||''
  el.className='elSketch'
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${path(line)||''}"/><path class="end" d="${dot(a)}${dot(b)}"/></svg>`
  return el
}
