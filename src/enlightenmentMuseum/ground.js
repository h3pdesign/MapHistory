import {geoOrthographic} from 'd3-geo'
import {kingdomMap} from '../kingdomMap.js'

// The ground of the travel maps: the globe of the site at rest, with its relief (src/atlasSurface.js) and the lands of the year
// (public/germany), in the map colours chosen there. All travel maps share one globe, which moves to the map that was painted last.
const rad=Math.PI/180
/** The view of the globe that holds all points, with room for the names. least is the smallest height in degrees. */
export function viewOf(points,w,h,least=2.4){
  const projection=geoOrthographic().translate([w/2,h/2]).scale(1e4)
  let lon=points[0][0],lat=points[0][1],box
  // The middle of the points on the map, which shifts a little each time the globe turns.
  for(let i=0;i<6;i++){
    projection.rotate([-lon,-lat])
    const placed=points.map(projection),x=placed.map(p=>p[0]),y=placed.map(p=>p[1])
    box=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
    ;[lon,lat]=projection.invert([(box[0]+box[2])/2,(box[1]+box[3])/2])
  }
  projection.rotate([-lon,-lat])
  const scale=1e4*Math.min(w/1.3/Math.max(1,box[2]-box[0]),h/1.38/Math.max(1,box[3]-box[1]),h/(least*rad)/1e4)
  // The whole globe is the farthest view.
  projection.scale(Math.max(scale,Math.min(w,h)*.47)).clipExtent([[0,0],[w,h]])
  return {projection,lon,lat,w,h}
}

let globe,lands,shown,frame,parting
const again=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>shown&&picture(shown))}
function start(){
  const host=document.createElement('div')
  return Promise.all([import('../atlasSurface.js').then(m=>m.createSurface(host,again)),import('../battles/tones.js')]).then(([paint,tones])=>({host,paint,tones}))
}
function picture({board,canvas,view,year}){
  const {w,h}=view,dpr=Math.min(devicePixelRatio||1,2),ctx=canvas.getContext('2d')
  if(globe?.paint){
    const {host,paint,tones:{tone}}=globe
    if(host.parentNode!==board)board.prepend(host)
    paint({...view,dpr,globe:true,turned:0,tilt:0,blend:0,gain:3,tone:tone.globe,dim:tone.dim||1})
  }
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr))Object.assign(canvas,{width:Math.round(w*dpr),height:Math.round(h*dpr)})
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  if(year)lands.base(ctx,{...view,globe:true,surface:true,alpha:.5,years:[year,year],noRoutes:true,noRoads:true})
}
/** Shows the globe on a board, below the canvas for the lands. year is that of the borders, if any. */
export function show(next){
  clearTimeout(parting)
  shown=next
  if(!globe){
    const own=globe={}
    start().then(found=>{Object.assign(own,found);again()}).catch(error=>console.error(error))
  }
  if(next.year&&!lands){
    lands=kingdomMap(again,'germany')
    lands.load().then(again).catch(error=>console.error(error))
  }
  again()
}
/** A map that leaves gives the globe back. Without another one the graphics card is free again after a while. */
export function leave(board){
  if(shown?.board!==board)return
  shown=null
  parting=setTimeout(()=>{globe?.paint?.dispose();globe=null},2e4)
}
