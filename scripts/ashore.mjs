// Finds sea routes that cross land, as they are drawn, with their rounded corners and against the fine coast of close views.
//   node scripts/ashore.mjs [part of a file name]    lists them, the longest first
// src/seaRoutes.test.js runs the same check. Rivers and canals of data/waterways.txt count as water. A voyage of Discovering
// the World may come ashore at its numbered stops, because the marker stands in the town and not in the harbour.
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {SEA,smooth} from '../src/curve.js'
import {pieces} from '../src/voyage.js'

const root=new URL('../',import.meta.url),read=file=>JSON.parse(readFileSync(new URL('public/'+file,root)))
// Squares of the search in degrees, and how far from the middle of a river ships may be.
const CELL=.25,WIDE=.03,KM=111.2
// Shorter stretches, in kilometres, are lost in the thickness of a line. A stop of a voyage lies at most so far from the water.
const SLACK=.8,INLAND=45
const tiles=new Map(),key=(x,y)=>x*1000+y
function bucket(cells,[ax,ay,bx,by],wide=0){
  for(let x=Math.floor((Math.min(ax,bx)-wide)/CELL);x<=Math.floor((Math.max(ax,bx)+wide)/CELL);x++)
    for(let y=Math.floor((Math.min(ay,by)-wide)/CELL);y<=Math.floor((Math.max(ay,by)+wide)/CELL);y++){
      const k=key(x,y)
      if(cells.has(k))cells.get(k).push(ax,ay,bx,by)
      else cells.set(k,[ax,ay,bx,by])
    }
}
const known=new Set(read('shore/index.json').map(([c,r])=>c+'-'+r)),rivers=new Map()
for(const line of readFileSync(new URL('data/waterways.txt',root),'utf8').split('\n'))if(line&&line[0]!=='#'){
  const points=line.split('|')[1].split(' ').map(p=>p.split(',').map(Number))
  points.slice(1).forEach((p,i)=>bucket(rivers,[...points[i],...p],WIDE))
}
function tileAt(lon,lat){
  const id=Math.floor((lon+180)/10)+'-'+Math.floor((lat+90)/10)
  if(!known.has(id))return null
  if(!tiles.has(id)){
    const cells=new Map(),rows=new Map(),blank=new Map()
    for(const ring of read(`shore/${id}.json`)){
      const points=[]
      let x=0,y=0
      for(let i=0;i<ring.length;i+=2)points.push([(x+=ring[i])/1e4,(y+=ring[i+1])/1e4])
      points.push(points[0])
      for(let i=1;i<points.length;i++){
        const edge=[...points[i-1],...points[i]]
        bucket(cells,edge)
        for(let r=Math.floor(Math.min(edge[1],edge[3])/CELL);r<=Math.floor(Math.max(edge[1],edge[3])/CELL);r++){
          if(!rows.has(r))rows.set(r,[])
          rows.get(r).push(...edge)
        }
      }
    }
    tiles.set(id,{cells,rows,blank})
  }
  return tiles.get(id)
}
function solid(tile,x,y){
  const row=tile.rows.get(Math.floor(y/CELL))||[]
  let within=false
  for(let i=0;i<row.length;i+=4)if((row[i+1]>y)!==(row[i+3]>y)&&x<(row[i+2]-row[i])*(y-row[i+1])/(row[i+3]-row[i+1])+row[i])within=!within
  return within
}
function onRiver(x,y){
  const near=rivers.get(key(Math.floor(x/CELL),Math.floor(y/CELL)))
  if(!near)return false
  for(let i=0;i<near.length;i+=4){
    const dx=near[i+2]-near[i],dy=near[i+3]-near[i+1],t=Math.max(0,Math.min(1,((x-near[i])*dx+(y-near[i+1])*dy)/(dx*dx+dy*dy||1)))
    if(Math.hypot(x-near[i]-t*dx,y-near[i+1]-t*dy)<WIDE)return true
  }
  return false
}
// The stretches of a line on land as {km, at, from, to}. points are longitudes and latitudes in one list.
export function ashore(points){
  const found=[]
  let open=null
  const note=(x,y,ex,ey)=>{
    const km=Math.hypot((ex-x)*Math.cos((y+ey)/2*Math.PI/180),ey-y)*KM
    if(open){open.km+=km;open.points.push(ex,ey)}
    else found.push(open={km,points:[x,y,ex,ey]})
  }
  for(let i=2;i<points.length;i+=2){
    const ax=points[i-2],ay=points[i-1],bx=points[i],by=points[i+1],cuts=[0,1]
    if(ax===bx&&ay===by)continue
    // Cut the leg at the edges of the squares.
    for(const [a,b] of [[ax,bx],[ay,by]])if(a!==b)for(let k=Math.floor(Math.min(a,b)/CELL)+1;k*CELL<Math.max(a,b);k++)cuts.push((k*CELL-a)/(b-a))
    cuts.sort((a,b)=>a-b)
    for(let c=1;c<cuts.length;c++){
      const s=cuts[c-1],e=cuts[c]
      if(e-s<1e-9)continue
      const mid=(s+e)/2,turn=Math.floor((ax+(bx-ax)*mid+180)/360)*360,mx=ax+(bx-ax)*mid-turn,my=ay+(by-ay)*mid,tile=tileAt(mx,my)
      if(!tile){open=null;continue}
      const k=key(Math.floor(mx/CELL),Math.floor(my/CELL)),edges=tile.cells.get(k),parts=[s,e]
      if(edges){
        const x=ax-turn,dx=bx-ax,dy=by-ay
        for(let j=0;j<edges.length;j+=4){
          const ux=edges[j+2]-edges[j],uy=edges[j+3]-edges[j+1],d=dx*uy-dy*ux
          if(!d)continue
          const t=((edges[j]-x)*uy-(edges[j+1]-ay)*ux)/d,u=((edges[j]-x)*dy-(edges[j+1]-ay)*dx)/d
          if(t>s&&t<e&&u>=0&&u<=1)parts.push(t)
        }
        parts.sort((a,b)=>a-b)
      }else if(!tile.blank.has(k))tile.blank.set(k,solid(tile,mx,my))
      if(!edges&&!tile.blank.get(k)){open=null;continue}
      for(let p=1;p<parts.length;p++){
        const [f,g]=[parts[p-1],parts[p]],m=(f+g)/2
        if(g-f<1e-9)continue
        if(edges&&!solid(tile,ax+(bx-ax)*m-turn,ay+(by-ay)*m)){open=null;continue}
        // A river may cover a part of the way only.
        const river=rivers.has(k),steps=river?Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)*(g-f)/.005)):1
        for(let n=0;n<steps;n++){
          const from=f+(g-f)*n/steps,to=f+(g-f)*(n+1)/steps,half=(from+to)/2
          if(river&&onRiver(ax+(bx-ax)*half-turn,ay+(by-ay)*half))open=null
          else note(ax+(bx-ax)*from,ay+(by-ay)*from,ax+(bx-ax)*to,ay+(by-ay)*to)
        }
      }
    }
  }
  return found
}
// All lines of ships on the maps, as they are drawn: the file, the name, the points, and the stops of voyages.
export function* seaRoutes(){
  const raw=(line,unit,start=0)=>{let x=0,y=0;return line.slice(start).map((v,i)=>i%2?(y+=v)/unit:(x+=v)/unit)},lane=(...at)=>smooth(raw(...at),SEA)
  for(const file of readdirSync(new URL('public/campaigns/',root))){
    const {unit=1000,campaigns}=read('campaigns/'+file)
    // Shared campaigns stand in their own file too.
    for(const c of campaigns)if(!c.shared)for(const r of c.routes)if(r[1]==='s')yield ['campaigns/'+file,c.id+': '+r[3],lane(r.at(-1),unit)]
  }
  for(const id of readdirSync(new URL('public/',root),{withFileTypes:true}).filter(f=>f.isDirectory()).map(f=>f.name)){
    let map
    try{map=readFileSync(new URL(`public/${id}/map.json`,root),'utf8')}catch{continue}
    if(map.includes('"lanes":['))for(const l of JSON.parse(map).lanes)yield [id,l[0],lane(l[6],1000)]
  }
  for(const r of read('caliphates/map.json').routes)if(r[0]==='s')yield ['caliphates',r[2],lane(r[4],1000)]
  for(const [file,unit] of [['map',1000],['detail',10000]])for(const [n,r] of read(`mongols/${file}.json`).routes.entries())if(r[0]>1)yield ['mongols/'+file,'route '+n,lane(r,unit,1)]
  const voyage=function*(id,geometry,stops){
    for(const p of pieces(geometry))if(p.mode==='sea'||p.mode==='port')yield ['expeditions',id,[...p.points],stops]
  }
  const forster=read('forster.geojson').features.filter(f=>f.geometry.type==='Point')
  for(const [id,geometry] of Object.entries(read('atlas-core.json')))yield* voyage(id,geometry,forster.filter(f=>f.properties.journey_id===id).map(f=>f.geometry.coordinates))
  for(const file of readdirSync(new URL('public/expeditions/',root)).filter(f=>/^routes-\d/.test(f)))
    for(const [id,{path,modes,stops}] of Object.entries(read('expeditions/'+file)))yield* voyage(id,{type:'MultiLineString',coordinates:path,modes},stops)
}
export function faults(part=''){
  const found=[]
  for(const [file,name,line,stops=[]] of seaRoutes()){
    if(!file.includes(part))continue
    const landing=({km,points:p})=>km<INLAND&&stops.some(([lon,lat])=>p.some((x,i)=>i%2===0&&Math.abs(p[i+1]-lat)<.012&&Math.abs((x-lon+540)%360-180)<.012))
    const parts=ashore(line).filter(s=>s.km>SLACK&&!landing(s))
    if(parts.length)found.push({file,name,km:parts.reduce((sum,s)=>sum+s.km,0),at:parts.sort((a,b)=>b.km-a.km).map(s=>{const i=s.points.length>>2<<1;return [+s.km.toFixed(1),+s.points[i].toFixed(2),+s.points[i+1].toFixed(2)]})})
  }
  return found.sort((a,b)=>b.km-a.km)
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const all=faults(process.argv[2])
  for(const {file,name,km,at} of all)console.log(km.toFixed(1),'km',file,name,JSON.stringify(at.slice(0,5)))
  console.log(all.length,'routes on land,',all.reduce((sum,f)=>sum+f.km,0).toFixed(0),'km')
}
