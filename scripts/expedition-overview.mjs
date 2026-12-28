// Length and a coarse line of every journey, for the overview of the expedition leaders: node scripts/expedition-overview.mjs
// Reads public/expeditions/routes-N.json and public/forster.geojson, writes public/expeditions/overview.json {land:[[lon,lat,…],…],journeys:{id:[kilometres,[[lon,lat,…],…]]}}. Run it when a route changes, expeditionLeaders.test.js notices.
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {geoDistance} from 'd3-geo'

const folder=new URL('../public/expeditions/',import.meta.url)
// The journeys of Cook and the Forsters have a file of their own.
const own=()=>Object.fromEntries(['russland','endeavour','resolution','discovery','rhein'].map(id=>[id,{path:JSON.parse(fs.readFileSync(new URL('../forster.geojson',folder))).features.filter(f=>f.properties.journey_id===id&&f.geometry.type!=='Point').flatMap(({geometry:{type,coordinates}})=>type==='LineString'?[coordinates]:coordinates)}]))
export const routes=()=>Object.assign(own(),...fs.readdirSync(folder).filter(f=>/^routes-\d+\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(new URL(f,folder)))))
/** Kilometres along the drawn line. */
export const kilometres=path=>Math.round(path.reduce((sum,line)=>sum+line.reduce((s,p,i)=>i?s+geoDistance(line[i-1],p)*6371:0,0),0))
// Leaves out what lies less than half a degree beside the straight line.
function coarse(line){
  const [a,b]=[line[0],line.at(-1)],length=Math.hypot(b[0]-a[0],b[1]-a[1])
  let far=0,at
  for(let i=1;i<line.length-1;i++){
    const [x,y]=line[i],d=length?Math.abs((b[0]-a[0])*(a[1]-y)-(a[0]-x)*(b[1]-a[1]))/length:Math.hypot(x-a[0],y-a[1])
    if(d>far)[far,at]=[d,i]
  }
  return far>.5?[...coarse(line.slice(0,at+1)).slice(0,-1),...coarse(line.slice(at))]:[a,b]
}
// Adding 0 turns -0, which JSON does not know, into 0.
const round=n=>Math.round(n*10)/10+0
const flat=line=>coarse(line).flatMap(([x,y])=>[round(x),round(y)])
// Outer coasts only, without the small islands.
const land=()=>JSON.parse(fs.readFileSync(new URL('../land.json',folder))).geometries.flatMap(({type,coordinates})=>(type==='Polygon'?[coordinates]:coordinates).map(rings=>rings[0]))
  .filter(ring=>{const x=ring.map(p=>p[0]),y=ring.map(p=>p[1]);return Math.max(...x)-Math.min(...x)>1.6||Math.max(...y)-Math.min(...y)>1.6})
  // A ring begins and ends at one point, so it is halved first.
  .map(ring=>{const half=ring.length>>1;return [...flat(ring.slice(0,half+1)).slice(0,-2),...flat(ring.slice(half))]})
export const overview=()=>({land:land(),journeys:Object.fromEntries(Object.entries(routes()).map(([id,{path}])=>[id,[kilometres(path),path.filter(line=>line.length>1).map(flat)]]))})
if(import.meta.url===pathToFileURL(process.argv[1]).href)fs.writeFileSync(new URL('overview.json',folder),JSON.stringify(overview())+'\n')
