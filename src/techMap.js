import {project} from './warMap.js'

// A small flat map of the world for the comparison of civilisations: where a technology arose and which way it went.
const sea='#c3d6da',paper='#f1e7cd',coast='#a59574',own='#116654',brought='#a0522d',halo='#fbf5e4',ink='#33291f'
const west=-26,east=334,north=80,south=-56
// The Pacific stays in one piece, for the ways of the Polynesians: the map begins in the Atlantic, with the Americas on the right.
const turn=lon=>lon<west?lon+360:lon

/** The land of public/civilisations/overview.json: tenths of a degree, each point as the step from the last. */
export function coasts(rings){
  const area=new Path2D(),line=new Path2D()
  for(const steps of rings){
    const ring=[]
    let x=0,y=0
    for(let i=0;i<steps.length;i+=2){x+=steps[i];y+=steps[i+1];ring.push([x/10,y/10])}
    // What reaches across the edge of the map, such as Greenland, is drawn on both sides.
    for(const shift of ring.some(([lon])=>lon<west)?[0,360]:[0]){
      ring.forEach(([lon,lat],i)=>{
        const at=project(lon+shift,lat),last=ring.at(i-1)
        area[i?'lineTo':'moveTo'](...at)
        // The data cuts Siberia at 180 degrees, which is no coast.
        line[i&&!(Math.abs(lon)>179.7&&Math.abs(last[0])>179.7)?'lineTo':'moveTo'](...at)
      })
      area.closePath()
    }
  }
  return {area,line}
}
/**
 * Paints the map, all of it or with near only the Mediterranean and the Near East, where the points lie close together. points are {at:[lon,lat],name,origin,lit,chosen,from:[[lon,lat],…]}. Returns where each point lies on
 * the canvas, so that a tap can find it.
 */
export function techMap(canvas,land,points,near=false){
  const wide=canvas.clientWidth,high=canvas.clientHeight
  if(!wide||!high)return []
  const dense=Math.min(3,devicePixelRatio||1),ctx=canvas.getContext('2d')
  canvas.width=Math.round(wide*dense);canvas.height=Math.round(high*dense)
  // The part of the world that holds all points, with room for their names, and never less than fills the canvas.
  const [left,top]=project(west,north),[right]=project(east,south),all=points.flatMap(p=>[p.at,...p.from]).map(([lon,lat])=>project(turn(lon),lat)),xs=all.map(p=>p[0]),ys=all.map(p=>p[1])
  let low=Math.min(...xs)-16,far=Math.max(...xs)+20,up=Math.min(...ys)-14,down=Math.max(...ys)+18
  if(near){[low,up]=project(-8,53);[far,down]=project(66,11)}
  const scale=Math.max(wide/(right-left),Math.min(wide/(far-low),high/(down-up))),hold=(v,a,b)=>Math.min(Math.max(v,a),b)
  const dx=hold(wide/2-scale*(low+far)/2,wide-right*scale,-left*scale),dy=high/2-scale*(up+down)/2
  const place=([lon,lat])=>{const [x,y]=project(turn(lon),lat);return [x*scale+dx,y*scale+dy]}
  ctx.fillStyle=sea;ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(dense*scale,0,0,dense*scale,dense*dx,dense*dy)
  ctx.fillStyle=paper;ctx.fill(land.area)
  ctx.strokeStyle=coast;ctx.lineWidth=.8/scale;ctx.lineJoin='round';ctx.stroke(land.line)
  ctx.setTransform(dense,0,0,dense,0,0)
  const small=wide<600,r=small?4.5:6.5,spots=points.map(p=>place(p.at))
  points.forEach(({from,lit,chosen},i)=>{
    const [x,y]=spots[i]
    for(const start of from){
      const [a,b]=place(start),far=Math.hypot(x-a,y-b)
      if(far<r*2.5)continue
      // Each way bends to its left, so that there and back do not cover each other.
      const mx=(a+x)/2+(y-b)*.2,my=(b+y)/2-(x-a)*.2,angle=Math.atan2(y-my,x-mx),ex=x-Math.cos(angle)*(r+3),ey=y-Math.sin(angle)*(r+3),head=small?6:8
      for(const [colour,width] of [[halo,chosen?6:4.5],[brought,chosen?3:1.8]]){
        ctx.globalAlpha=lit?1:.18;ctx.strokeStyle=ctx.fillStyle=colour;ctx.lineWidth=width;ctx.lineCap='round'
        ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(mx,my,ex-Math.cos(angle)*head*.7,ey-Math.sin(angle)*head*.7);ctx.stroke()
      }
      ctx.beginPath();ctx.moveTo(ex,ey)
      for(const side of [.42,-.42])ctx.lineTo(ex-Math.cos(angle+side)*head*1.25,ey-Math.sin(angle+side)*head*1.25)
      ctx.closePath();ctx.fill()
    }
  })
  points.forEach(({origin,lit,chosen},i)=>{
    const [x,y]=spots[i],size=chosen?r*1.4:r
    ctx.globalAlpha=lit?1:.3
    ctx.beginPath();ctx.arc(x,y,size+2,0,7);ctx.fillStyle=halo;ctx.fill()
    ctx.beginPath();ctx.arc(x,y,size,0,7);ctx.fillStyle=origin==='own'?own:'#fff';ctx.fill()
    if(origin==='mixed'){ctx.beginPath();ctx.arc(x,y,size,Math.PI/2,Math.PI*1.5);ctx.fillStyle=own;ctx.fill()}
    ctx.beginPath();ctx.arc(x,y,size-1,0,7);ctx.strokeStyle=origin==='from'?brought:own;ctx.lineWidth=2;ctx.stroke()
  })
  // Names where there is room, the chosen one first, then those that arose on the spot.
  ctx.textBaseline='middle'
  const taken=spots.map(([x,y])=>[x-r-2,y-r-2,x+r+2,y+r+2]),rank=p=>p.chosen?0:p.origin==='own'?1:2
  for(const i of points.map((_,i)=>i).sort((a,b)=>rank(points[a])-rank(points[b]))){
    const {name,lit,chosen}=points[i],[x,y]=spots[i],size=small?11:13
    ctx.font=`${chosen?700:600} ${size}px Georgia,"Times New Roman",serif`
    const half=ctx.measureText(name).width/2
    for(const [cx,cy] of [[x+r+6+half,y],[x-r-6-half,y],[x,y-r-10],[x,y+r+10]]){
      const box=[cx-half-2,cy-size*.6,cx+half+2,cy+size*.6]
      if(box[0]<3||box[2]>wide-3||box[1]<3||box[3]>high-3||taken.some(t=>t[0]<box[2]&&t[2]>box[0]&&t[1]<box[3]&&t[3]>box[1]))continue
      taken.push(box)
      ctx.textAlign='center';ctx.globalAlpha=lit?.9:.3;ctx.strokeStyle=halo;ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeText(name,cx,cy)
      ctx.globalAlpha=lit?1:.4;ctx.fillStyle=ink;ctx.fillText(name,cx,cy)
      break
    }
  }
  ctx.globalAlpha=1
  return spots
}
