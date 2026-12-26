import {fetch} from './files.js'
import {shape} from './vectorMap.js'

// A small flat map of a world war for its overview: who held which land on certain days, and the fronts.
// It draws the data of the large maps, which heldLand.js and worldWarMap.js describe.
const sea='#c3d6da',paper='#f6ecd2',ink='#2c1a16',border='#5d4034',halo='#fbf5e4'
const rad=Math.PI/180
// Miller's projection, in degrees of longitude.
export const project=(lon,lat)=>[lon,-1.25*Math.log(Math.tan(Math.PI/4+.4*lat*rad))/rad]
/** Parts of the world that the map can show: west, south, east, north. */
export const frames={europe:[-12,29,56,63],world:[-172,-48,180,76]}
const read=async name=>{
  const response=await fetch(`./${name}.json`)
  if(!response.ok)throw Error(name+': '+response.status)
  return response.json()
}
const trace=(path,{points},close)=>{
  for(let i=0;i<points.length;i+=2){
    const [x,y]=project(points[i],points[i+1])
    if(i)path.lineTo(x,y);else path.moveTo(x,y)
  }
  if(close)path.closePath()
}

/** Loads the war 'ww1' or 'ww2'. draw(canvas,stage,frame,german) paints one of its stages. */
export async function warMap(id){
  const [{states},{sides,zones,stages}]=await Promise.all([read(id+'/map'),read(id+'/stages')])
  const lands=states.map(([en,de,lon,lat,,,rings])=>{
    const path=new Path2D(),shapes=rings.map(ring=>shape(ring,1000))
    shapes.forEach(ring=>trace(path,ring,true))
    return {names:[en,de],at:project(lon,lat),path,reach:Math.max(0,...shapes.map(ring=>ring.reach))}
  })
  const areas=zones.map(rings=>{
    const path=new Path2D()
    rings.forEach(ring=>trace(path,shape(ring,1000),true))
    return path
  })
  const lines=stages.map(([,,,,fronts])=>fronts.map(front=>{
    const path=new Path2D()
    trace(path,shape(front.at(-1),1000))
    return path
  }))
  function draw(canvas,at,frame,german){
    const [,,,held,,renamed]=stages[at],wide=canvas.clientWidth,high=canvas.clientHeight
    if(!wide||!high)return
    const dense=Math.min(3,devicePixelRatio||1),ctx=canvas.getContext('2d')
    canvas.width=Math.round(wide*dense);canvas.height=Math.round(high*dense)
    const [w,s,e,n]=frames[frame],[left,top]=project(w,n),[right,bottom]=project(e,s)
    // The world fits in from west to east. A part of it fills the canvas.
    const across=wide/(right-left),scale=frame==='world'?across:Math.max(across,high/(bottom-top)),dx=wide/2-scale*(left+right)/2,dy=high/2-scale*(top+bottom)/2
    ctx.fillStyle=sea;ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(dense*scale,0,0,dense*scale,dense*dx,dense*dy)
    ctx.lineJoin=ctx.lineCap='round'
    lands.forEach(({path},i)=>{
      const [own,holder,...parts]=held[i]||['-','-']
      const paint=(shape,side)=>{
        ctx.globalAlpha=1;ctx.fillStyle=paper;ctx.fill(shape,'evenodd')
        ctx.globalAlpha=side==='-'?.4:side===own?.8:.55;ctx.fillStyle=sides[side][0];ctx.fill(shape,'evenodd')
      }
      paint(path,holder)
      if(parts.length){
        ctx.save();ctx.clip(path,'evenodd')
        for(const [side,...numbers] of parts)for(const z of numbers)paint(areas[z],side)
        ctx.restore()
      }
      ctx.globalAlpha=.65;ctx.strokeStyle=border;ctx.lineWidth=.6/scale;ctx.stroke(path)
    })
    for(const [colour,width,alpha] of [[halo,frame==='world'?2.6:5,.9],[ink,frame==='world'?1.2:2.4,1]])for(const path of lines[at]){
      ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=width/scale;ctx.stroke(path)
    }
    ctx.setTransform(dense,0,0,dense,0,0)
    ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle'
    const taken=[]
    for(const i of lands.map((_,i)=>i).sort((a,b)=>lands[b].reach-lands[a].reach)){
      const {names,at:[x,y],reach}=lands[i],size=Math.min(13,wide<500?9.5:11+reach*scale/200),text=((renamed[i]||names)[german?1:0]||'').toUpperCase()
      ctx.font=`600 ${size}px Georgia,"Times New Roman",serif`
      const px=x*scale+dx,py=y*scale+dy,half=ctx.measureText(text).width/2
      if(!text||half*2>reach*scale*1.5||px-half<4||px+half>wide-4||py<10||py>high-10)continue
      const box=[px-half-3,py-size*.7,px+half+3,py+size*.7]
      if(taken.some(t=>t[0]<box[2]&&t[2]>box[0]&&t[1]<box[3]&&t[3]>box[1]))continue
      taken.push(box)
      ctx.globalAlpha=.85;ctx.strokeStyle=halo;ctx.lineWidth=2.6;ctx.strokeText(text,px,py)
      ctx.globalAlpha=1;ctx.fillStyle='#4a2c20';ctx.fillText(text,px,py)
    }
  }
  return {stages:stages.map(([date,...name])=>({date,name:name.slice(0,2)})),sides,draw,
    /** The sides that hold land on this day, for the key. */
    present:at=>Object.keys(sides).filter(side=>side!=='-'&&Object.values(stages[at][3]).some(([,holder,...parts])=>holder===side||parts.some(([part])=>part===side)))}
}
