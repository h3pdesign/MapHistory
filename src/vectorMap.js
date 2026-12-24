import {geoNaturalEarth1Raw} from 'd3-geo'

// Geometry shared by the drawn maps. Each shape becomes three numbers per point that turn
// into screen coordinates without trigonometry, on the globe and on the flat map.
const rad=Math.PI/180
const middle=20
// The opacity slider mainly fades the land. Lines and names stay readable from the middle on.
export const strength=alpha=>Math.min(1,alpha*1.8)

export function shape(numbers,unit,skip=0){
  const n=(numbers.length-skip)/2,points=new Float32Array(n*2)
  let x=0,y=0,west=180,east=-180,south=90,north=-90
  for(let i=0;i<n;i++){
    x+=numbers[skip+i*2];y+=numbers[skip+i*2+1]
    const lon=x/unit,lat=y/unit
    points[i*2]=lon;points[i*2+1]=lat
    if(lon<west)west=lon
    if(lon>east)east=lon
    if(lat<south)south=lat
    if(lat>north)north=lat
  }
  // Half the diagonal, widened because the flat map stretches high latitudes.
  return {points,centre:[(west+east)/2,(south+north)/2],reach:Math.hypot(east-west,north-south)*.8,kind:skip?numbers[0]:0}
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
  const {points}=item,out=new Float32Array(points.length*1.5)
  for(let i=0,j=0;i<points.length;i+=2,j+=3)vector(points[i],points[i+1],globe,out,j)
  return item[key]=out
}
// Screen position for the current view. The third value is negative behind the globe.
function viewer({projection,globe,lon,lat,tilt=0}){
  const s=projection.scale(),[cx,cy]=globe?projection.translate():projection([lon,0])
  if(globe){
    const cl=Math.cos(lon*rad),sl=Math.sin(lon*rad),cp=Math.cos(lat*rad),sp=Math.sin(lat*rad)
    return (v,i,out)=>{
      const a=v[i]*cl+v[i+1]*sl,b=v[i+1]*cl-v[i]*sl,c=v[i+2]
      out[0]=cx+s*b;out[1]=cy-s*(cp*c-sp*a);out[2]=sp*c+cp*a
    }
  }
  const turn=lon*rad+2*Math.PI*Math.round((middle-lon)/360),flat=Math.cos(tilt)*s
  return (v,i,out)=>{out[0]=cx+s*(v[i]-turn)*v[i+1];out[1]=cy-flat*v[i+2];out[2]=1}
}

export function screenPoint(point,view){
  const v=[],out=[]
  vector(...point,view.globe,v,0)
  viewer(view)(v,0,out)
  return out
}

const at=[0,0,0],spot=new Float32Array(3)
export function begin(ctx,view){
  const place=viewer(view),{globe,w,h}=view,size=view.projection.scale()*rad
  const seen=item=>{
    vector(...item.centre,globe,spot,0)
    place(spot,0,at)
    const r=item.reach*size+4
    return at[2]>-.3&&at[0]>-r&&at[0]<w+r&&at[1]>-r&&at[1]<h+r
  }
  function line(item){
    const v=vectors(item,globe),last=v.length-3
    let x=0,y=0,open=false
    for(let i=0;i<=last;i+=3){
      place(v,i,at)
      if(at[2]<0){open=false;continue}
      if(!open)ctx.moveTo(at[0],at[1])
      else if(i<last&&Math.abs(at[0]-x)+Math.abs(at[1]-y)<.8)continue
      else ctx.lineTo(at[0],at[1])
      x=at[0];y=at[1];open=true
    }
  }
  function ring(item){
    const v=vectors(item,globe),{lon,projection}=view,[cx,cy]=projection.translate(),s=projection.scale()
    let x=1e9,y=1e9,first=true
    for(let i=0;i<v.length;i+=3){
      place(v,i,at)
      // Move points behind the globe to its rim.
      if(at[2]<0){const k=s/(Math.hypot(at[0]-cx,at[1]-cy)||1);at[0]=cx+(at[0]-cx)*k;at[1]=cy+(at[1]-cy)*k}
      if(!first&&Math.abs(at[0]-x)+Math.abs(at[1]-y)<.8)continue
      first?ctx.moveTo(at[0],at[1]):ctx.lineTo(at[0],at[1])
      x=at[0];y=at[1];first=false
    }
    ctx.closePath()
  }
  return {place,size,seen,line,ring}
}

export async function read(file){
  const response=await fetch('./'+file+'.json')
  if(!response.ok)throw Error(file)
  return response.json()
}
// True where a box overlaps none of the boxes in use.
export const free=(taken,[a,b,c,d])=>taken.every(([e,f,g,i])=>a>=g||c<=e||b>=i||d<=f)
export function write(ctx,text,x,y,ink,halo,width=3){
  ctx.strokeStyle=halo;ctx.lineWidth=width;ctx.strokeText(text,x,y)
  ctx.fillStyle=ink;ctx.fillText(text,x,y)
}
