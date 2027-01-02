import {geoNaturalEarth1Raw} from 'd3-geo'
import {fetch} from './files.js'
import {pageTexts} from './i18n.js'

// Geometry shared by the drawn maps. Each shape becomes three numbers per point that turn
// into screen coordinates without trigonometry, on the globe and on the flat map.
const rad=Math.PI/180
// The opacity slider mainly fades the land. Lines and names stay readable from the middle on.
export const strength=alpha=>Math.min(1,alpha*1.8)
// The colours of countries give way close up, where their simplified borders would cross towns and coasts.
export const veil=size=>Math.max(0,Math.min(1,1.6-size/2500))

// How much thinner a route of the given width is drawn: a hairline on the whole globe, half its width where a
// part of a continent fills the view, all of it close to a city. size is in pixels per degree. Dashes, arrowheads
// and light edges shrink by the same factor. No route gets thinner than half a pixel by this, so that it stays visible.
export const slim=(size,width)=>Math.max(Math.min(1,.5/width),.28+.72*Math.max(0,Math.min(1,Math.log2(size/4)/7)))

export function shape(numbers,unit,skip=0){
  // Units below a millionth of a degree need more digits.
  const n=(numbers.length-skip)/2,points=new (unit>1e6?Float64Array:Float32Array)(n*2)
  let x=0,y=0
  for(let i=0;i<n;i++){
    x+=numbers[skip+i*2];y+=numbers[skip+i*2+1]
    points[i*2]=x/unit;points[i*2+1]=y/unit
  }
  return measure(points,skip?numbers[0]:0)
}
// The same outline with its corners rounded off, for close views.
export function rounded({points}){
  // A ring may end where it starts.
  const last=points.length-2
  if(last>4&&Math.abs(points[0]-points[last])+Math.abs(points[1]-points[last+1])<1e-5)points=points.subarray(0,last)
  for(let times=0;times<2;times++){
    const n=points.length,out=new points.constructor(n*2)
    for(let i=0;i<n;i+=2){
      const j=(i+2)%n
      for(let k=0;k<2;k++){out[i*2+k]=points[i+k]*.75+points[j+k]*.25;out[i*2+2+k]=points[i+k]*.25+points[j+k]*.75}
    }
    points=out
  }
  return measure(points,0)
}
// The same from points as they are.
export const measured=(numbers,unit=1e6)=>measure(new (unit>1e6?Float64Array:Float32Array)(numbers),0)
// The place at a screen offset from the middle of the map, and the middle that puts a place at
// such an offset. Offsets beyond the globe count as its rim.
function onGlobe(x,y,scale){
  const k=Math.min(1,.95*scale/(Math.hypot(x,y)||1)),u=x*k/scale,v=-y*k/scale
  return [Math.sqrt(1-u*u-v*v),u,v]
}
const top=geoNaturalEarth1Raw(0,Math.PI/2)[1]
const within=(v,limit)=>Math.max(-limit,Math.min(limit,v))
const turn=lon=>((lon+540)%360+360)%360-180
// A map turned by some degrees, clockwise. This gives the direction on the map with north up.
export function upright(x,y,turned=0){
  const cos=Math.cos(turned*rad),sin=Math.sin(turned*rad)
  return [x*cos+y*sin,y*cos-x*sin]
}
export function pointAt({globe,lon,lat,scale,tilt=0,turned=0},x,y){
  ;[x,y]=upright(x,y,turned)
  if(globe){
    const [w,u,v]=onGlobe(x,y,scale),sin=Math.sin(lat*rad),cos=Math.cos(lat*rad)
    return [turn(lon+Math.atan2(u,w*cos-v*sin)/rad),Math.asin(within(w*sin+v*cos,1))/rad]
  }
  const height=geoNaturalEarth1Raw(0,lat*rad)[1]-y/(scale*Math.cos(tilt))
  const [east,north]=geoNaturalEarth1Raw.invert(x/scale,within(height,top))
  return [turn(lon+east/rad),north/rad]
}
export function centreFor({globe,lat,scale,tilt=0,turned=0},[east,north],x,y){
  ;[x,y]=upright(x,y,turned)
  if(globe){
    const [w,u,v]=onGlobe(x,y,scale),lift=Math.atan2(v,w)
    const a=Math.asin(within(Math.sin(north*rad)/Math.hypot(v,w),1)),near=phi=>Math.abs(phi-lat*rad)
    // Seen across a pole, the same place has a second solution.
    const phi=within([a-lift,Math.PI-a-lift,-Math.PI-a-lift].reduce((best,p)=>near(p)<near(best)?p:best),Math.PI/2)
    return [turn(east-Math.atan2(u,w*Math.cos(phi)-v*Math.sin(phi))/rad),phi/rad]
  }
  const height=geoNaturalEarth1Raw(0,north*rad)[1]+y/(scale*Math.cos(tilt))
  const wide=geoNaturalEarth1Raw(1,north*rad)[0]
  return [turn(east-x/scale/wide/rad),geoNaturalEarth1Raw.invert(0,within(height,top))[1]/rad]
}
// A shape from a list of longitude and latitude pairs.
export function course(pairs){
  const points=new Float32Array(pairs.length*2)
  for(let i=0;i<pairs.length;i++){points[i*2]=pairs[i][0];points[i*2+1]=pairs[i][1]}
  return measure(points,0)
}
// A net of lines every ten degrees in pieces of ten degrees, so that only those in view are drawn.
export function graticule(){
  const pieces=[],steps=Array.from({length:21},(_,i)=>i/2)
  for(let lon=-180;lon<180;lon+=10)for(let lat=-90;lat<90;lat+=10){
    if(Math.abs(lat+5)<80||lon%90===0)pieces.push(course(steps.map(d=>[lon,lat+d])))
    if(lat>-90)pieces.push(course(steps.map(d=>[lon+d,lat])))
  }
  return pieces
}
function measure(points,kind){
  let west=180,east=-180,south=90,north=-90
  for(let i=0;i<points.length;i+=2){
    const lon=points[i],lat=points[i+1]
    if(lon<west)west=lon
    if(lon>east)east=lon
    if(lat<south)south=lat
    if(lat>north)north=lat
  }
  // Half the diagonal, widened because the flat map stretches high latitudes.
  return {points,centre:[(west+east)/2,(south+north)/2],reach:Math.hypot(east-west,north-south)*.8,kind}
}
export function vector(lon,lat,globe,out,i){
  if(globe){
    const c=Math.cos(lat*rad)
    out[i]=c*Math.cos(lon*rad);out[i+1]=c*Math.sin(lon*rad);out[i+2]=Math.sin(lat*rad)
  }else{
    const [f,g]=geoNaturalEarth1Raw(1,lat*rad)
    out[i]=lon*rad;out[i+1]=f;out[i+2]=g
  }
}
export function vectors(item,globe){
  const key=globe?'round':'flat'
  if(item[key])return item[key]
  const {points}=item,out=new points.constructor(points.length*1.5)
  for(let i=0,j=0;i<points.length;i+=2,j+=3)vector(points[i],points[i+1],globe,out,j)
  return item[key]=out
}
const around=angle=>2*Math.PI*Math.round(angle/2/Math.PI)
// Screen position for the current view. The third value is negative behind the globe.
function viewer({projection,globe,lon,lat,tilt=0,turned=0}){
  const s=projection.scale(),[cx,cy]=projection.translate(),cos=Math.cos(turned*rad),sin=Math.sin(turned*rad)
  if(globe){
    const cl=Math.cos(lon*rad),sl=Math.sin(lon*rad),cp=Math.cos(lat*rad),sp=Math.sin(lat*rad)
    return (v,i,out)=>{
      const a=v[i]*cl+v[i+1]*sl,c=v[i+2],x=s*(v[i+1]*cl-v[i]*sl),y=s*(cp*c-sp*a)
      out[0]=cx+cos*x+sin*y;out[1]=cy+sin*x-cos*y;out[2]=sp*c+cp*a
    }
  }
  // Points lie within half a turn of the view. A shape passes the turn of its centre and stays whole.
  const from=lon*rad,flat=Math.cos(tilt)*s,level=geoNaturalEarth1Raw(0,lat*rad)[1]
  const place=(v,i,out,turn=around(v[i]-from))=>{
    const x=s*(v[i]-from-turn)*v[i+1],y=flat*(v[i+2]-level)
    out[0]=cx+cos*x+sin*y;out[1]=cy+sin*x-cos*y;out[2]=1
  }
  place.turn=item=>around(item.centre[0]*rad-from)
  return place
}

export function screenPoint(point,view){
  const v=[],out=[]
  vector(...point,view.globe,v,0)
  viewer(view)(v,0,out)
  return out
}

const at=[0,0,0]
// The middle of a shape, kept because every frame asks for it.
function middle(item,globe){
  const key=globe?'midRound':'midFlat'
  if(!item[key])vector(...item.centre,globe,item[key]=new Float32Array(3),0)
  return item[key]
}
export function begin(ctx,view){
  const place=viewer(view),{globe,w,h}=view,size=view.projection.scale()*rad
  const seen=item=>{
    place(middle(item,globe),0,at)
    const r=item.reach*size+4
    return at[2]>-.3&&at[0]>-r&&at[0]<w+r&&at[1]>-r&&at[1]<h+r
  }
  // Points closer than this to the last one are left out. While the globe moves, also as a picture
  // (src/turning.js), a coarser line does.
  const least=view.moving||view.passing?2:.8
  // Which edges of the view a point lies beyond. Points in a row that all lie beyond
  // one edge add nothing to the picture, so only the last of them is kept.
  const beyond=()=>(at[0]<-20?1:at[0]>w+20?2:0)|(at[1]<-20?4:at[1]>h+20?8:0)
  // Dashes follow the length of a path, so only solid lines may leave out points.
  function line(item,solid=false){
    const whole=view.islands?.(item)
    if(whole){isles(whole);return}
    if(ctx.follow)return ctx.follow(item,view,solid?1:0)
    const v=vectors(item,globe),last=v.length-3,turn=place.turn?.(item)
    let x=0,y=0,open=false,side=0,held=false
    for(let i=0;i<=last;i+=3){
      place(v,i,at,turn)
      if(at[2]<0){if(held)ctx.lineTo(x,y);open=held=false;continue}
      const edge=solid?beyond():0
      if(open&&edge&side){x=at[0];y=at[1];side&=edge;held=true;continue}
      if(!open)ctx.moveTo(at[0],at[1])
      else if(!held&&i<last&&Math.abs(at[0]-x)+Math.abs(at[1]-y)<least)continue
      else{
        if(held)ctx.lineTo(x,y)
        ctx.lineTo(at[0],at[1])
        held=false
      }
      x=at[0];y=at[1];side=edge;open=true
    }
  }
  function ring(item){
    const whole=view.islands?.(item)
    if(whole)isles(whole)
    else outline(item)
  }
  // Islets smaller than a pixel are left out.
  function isles(rings){
    for(const r of rings)if(r.reach*size>.8&&seen(r))outline(r)
  }
  function outline(item){
    // The canvas of the Apple TV app follows a shape by itself, see src/tv/canvas.js.
    if(ctx.follow)return ctx.follow(item,view,2)
    const v=vectors(item,globe),{projection}=view,[cx,cy]=projection.translate(),s=projection.scale(),turn=place.turn?.(item)
    const {parts,step}=item
    let x=1e9,y=1e9,startX=0,startY=0,first=true,side=0,held=false
    for(let i=0;i<v.length;i+=3){
      // A part of a long outline that lies beyond the same edge as the last point adds nothing either.
      if(parts&&side&&i%(step*3)===0){
        const part=parts[i/step/3],r=part.reach*size+30
        place(middle(part,globe),0,at,turn)
        const edge=at[2]<.1?0:(at[0]<-r?1:at[0]>w+r?2:0)|(at[1]<-r?4:at[1]>h+r?8:0)
        if(edge&side){
          i=Math.min(v.length,i+step*3)-3
          place(v,i,at,turn)
          x=at[0];y=at[1];side&=edge;held=true
          continue
        }
      }
      place(v,i,at,turn)
      // Move points behind the globe to its rim.
      if(at[2]<0){const k=s/(Math.hypot(at[0]-cx,at[1]-cy)||1);at[0]=cx+(at[0]-cx)*k;at[1]=cy+(at[1]-cy)*k}
      const edge=beyond()
      if(!first&&edge&side){x=at[0];y=at[1];side&=edge;held=true;continue}
      if(!first&&!held&&Math.abs(at[0]-x)+Math.abs(at[1]-y)<least)continue
      else{
        if(held)ctx.lineTo(x,y)
        if(first){ctx.moveTo(at[0],at[1]);startX=at[0];startY=at[1]}
        else ctx.lineTo(at[0],at[1])
        held=false
      }
      x=at[0];y=at[1];side=edge;first=false
    }
    if(held)ctx.lineTo(x,y)
    // closePath looks at the whole path again each time, which is slow for hundreds of rings.
    ctx.lineTo(startX,startY)
  }
  return {place,size,seen,line,ring}
}

// In the view of all maps some maps lead in their area, as view.cover, see src/cover.js. Until the function that this
// returns is called, a map beneath it draws its lands and borders only outside that area.
export function beyond(ctx,view){
  if(!view.cover)return ()=>{}
  ctx.save()
  outside(ctx,view,view.cover.parts)
  return ()=>ctx.restore()
}
function outside(ctx,view,parts){
  const {seen,ring}=begin(ctx,view)
  for(const {rings} of parts){
    const near=rings.filter(seen)
    if(!near.length)continue
    ctx.beginPath();ctx.rect(-9,-9,view.w+18,view.h+18)
    near.forEach(ring)
    ctx.clip('evenodd')
  }
}
// Draws the neighbours of a map's own countries, which only one map does in each place.
export function aside(ctx,view,draw){
  const {cover}=view
  if(!cover)return draw()
  ctx.save()
  outside(ctx,view,cover.others)
  draw()
  ctx.restore()
  if(!cover.own)return
  const {seen,ring}=begin(ctx,view),near=cover.own.rings.filter(seen)
  if(!near.length)return
  ctx.save()
  ctx.beginPath()
  near.forEach(ring)
  ctx.clip('evenodd')
  draw()
  ctx.restore()
}
// From afar the leading map alone shows towns within its area, up close the others add theirs, great ones first.
const CROWD=[45,75,120]
export const crowded=(view,p,size)=>Boolean(view.cover)&&size<CROWD[Math.min(2,p.rank||0)]&&view.cover.has(p)
export async function read(file){
  const [response]=await Promise.all([fetch('./'+file+'.json'),pageTexts(file)])
  if(!response.ok)throw Error(file)
  return response.json()
}
// Notes the lines or the names of a route while a map draws, so that a tap finds it. See routeCard.js.
export function tappable(view,about,where){
  view.marks?.push({about,theme:view.theme,...where})
}
// Pixels per degree from which places of the second rank count as large towns.
const NEAR=40
// Notes a town or site while a map draws, so that a tap finds it. The map then sets drawn if there was space for it,
// and box to the space of its name. See townCard.js. hidden tells the map to leave the town out: with view.noSmall only
// rank 0 stays from afar and ranks 0 and 1 close up, besides the town of the open card, and battles and sieges. The mark remains for the marker of an event there.
export function town(view,place,x,y,r,battle=false){
  const [lon,lat]=view.noSmall&&view.opened?.points||[]
  const hidden=!!view.noSmall&&place.rank>(view.projection.scale()*rad<NEAR?0:1)&&!battle&&!(place.points[0]===lon&&place.points[1]===lat)
  const mark={place,x,y,r,theme:view.theme,hidden}
  view.towns?.push(mark)
  return mark
}
// Marks without a name of their own, such as thousands of barrows: the caller adds x, y and two numbers for each to
// the list, and pick turns these numbers into a place once the mouse or a finger is on one.
export function spots(view,r,pick){
  const list=[]
  view.spots?.push({list,r,pick,theme:view.theme})
  return list
}
// True where a box overlaps none of the boxes in use.
export function free(taken,[a,b,c,d]){
  for(let i=0;i<taken.length;i++){
    const box=taken[i]
    if(a<box[2]&&c>box[0]&&b<box[3]&&d>box[1])return false
  }
  return true
}
export function write(ctx,text,x,y,ink,halo,width=3){
  ctx.strokeStyle=halo;ctx.lineWidth=width;ctx.strokeText(text,x,y)
  ctx.fillStyle=ink;ctx.fillText(text,x,y)
}
