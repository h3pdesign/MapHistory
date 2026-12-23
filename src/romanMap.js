import {geoNaturalEarth1Raw} from 'd3-geo'

// The Roman Empire around 200 CE as lines and labels, so it stays sharp at every zoom.
// scripts/rome.py builds the data. Each shape becomes three numbers per point that
// turn into screen coordinates without trigonometry, on the globe and on the flat map.
const rad=Math.PI/180
const tints=['#c98a63','#8faa6c','#d6b85f','#7fa48f','#b78fa6']
const ink={main:'#8c2f1c',minor:'#9a5a38',edge:'#a02a1f',border:'#5d4034',wall:'#33241d',text:'#33211a',province:'#6b2f20',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of place appears.
const steps=[5,15,34,75,150]
const middle=18
// The opacity slider mainly fades the land. Lines and names stay readable from the middle on.
const strength=alpha=>Math.min(1,alpha*1.8)

function shape(numbers,unit,skip=0){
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
function vector(lon,lat,globe,out,i){
  if(globe){
    const c=Math.cos(lat*rad)
    out[i]=c*Math.cos(lon*rad);out[i+1]=c*Math.sin(lon*rad);out[i+2]=Math.sin(lat*rad)
  }else{
    const [f,g]=geoNaturalEarth1Raw(1,lat*rad)
    out[i]=lon*rad;out[i+1]=f;out[i+2]=g
  }
}
function vectors(item,globe){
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

export function romanMap(draw){
  let map,detail,loading,wanted=false
  const read=async file=>{
    const response=await fetch('./rome/'+file+'.json')
    if(!response.ok)throw Error(file)
    return response.json()
  }
  function load(){
    return loading??=read('map').then(data=>{
      map={
        provinces:data.provinces.map(([name,lon,lat,tint,rings])=>({name:name.toUpperCase(),at:[lon,lat],tint,rings:rings.map(r=>shape(r,1000))})),
        borders:data.borders.map(b=>shape(b,1000,1)),
        roads:data.roads.map(r=>shape(r,1000,1)),
        places:data.places.map(([rank,lon,lat,name,note])=>({rank,name,fort:note==='fort',legion:note&&note!=='fort'?'Leg. '+note:'',points:[lon,lat]}))
      }
      for(const p of map.provinces)p.reach=Math.max(...p.rings.map(r=>r.reach))
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts and road courses follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('detail').then(data=>{
      detail={provinces:data.provinces.map(rings=>rings.map(r=>shape(r,10000))),roads:data.roads.map(r=>shape(r,10000,1))}
      draw()
    }).catch(()=>{})
  }
  const at=[0,0,0],spot=new Float32Array(3)
  function begin(ctx,view){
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
  // Land, borders and roads. These lie below routes and events.
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring}=begin(ctx,view),{alpha}=view,solid=strength(alpha)
    if(size>26)refine()
    const fine=size>26&&detail
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    map.provinces.forEach((p,i)=>{
      const rings=(fine?detail.provinces[i]:p.rings).filter(seen)
      if(!rings.length)return
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.36;ctx.fillStyle=tints[p.tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.5;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
    })
    function stroke(items,colour,width,opacity=1,dash=[]){
      ctx.beginPath()
      items.forEach(line)
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash)
      ctx.stroke()
    }
    const near=Math.max(0,Math.log2(size/8))
    const roads=(fine?detail.roads:map.roads).filter(seen),kind=k=>roads.filter(r=>r.kind===k)
    const main=kind(0),minor=kind(1),width=Math.min(3.2,.8+near*.42)
    if(size>11)stroke(minor,ink.minor,width*.5,Math.min(.85,.35+near*.12))
    if(fine)stroke(kind(2),ink.minor,width*.55,.8,[5,4])
    if(size>30)stroke(main,ink.halo,width+2,.75)
    stroke(main,ink.main,width,.92)
    const borders=map.borders.filter(seen),edge=k=>borders.filter(b=>b.kind===k)
    const thick=Math.min(2.2,1+near*.25)
    stroke(edge(0),ink.halo,thick+1.8,.55)
    stroke(edge(0),ink.border,thick,.9,[7,3,1.5,3])
    if(size>18)stroke(edge(1),ink.border,.9,.65,[1.5,3])
    stroke(edge(2),ink.edge,thick+4,.22)
    stroke(edge(2),ink.edge,thick,.9)
    if(size>18)stroke(edge(3),ink.wall,thick+.8,.9)
    ctx.setLineDash([])
    ctx.restore()
  }
  // Province names, towns, forts and legionary bases. Names keep clear of the boxes already in use.
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,solid=strength(view.alpha)
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round'
    const taken=[...boxes],free=(a,b,c,d)=>taken.every(([e,f,g,i])=>a>=g||c<=e||b>=i||d<=f)
    ctx.textAlign='center'
    const near=Math.max(0,Math.log2(size/8)),letters=Math.min(22,8.5+near*2.6)
    ctx.globalAlpha=solid*Math.max(.45,Math.min(.95,1.6-size/130))
    ctx.font=`600 ${letters}px Georgia,"Times New Roman",serif`
    if('letterSpacing' in ctx)ctx.letterSpacing=letters*.14+'px'
    for(const p of map.provinces){
      vector(...p.at,globe,spot,0);place(spot,0,at)
      const [x,y,z]=at,room=p.reach*size
      if(z<.1||x<0||x>w||y<0||y>h)continue
      const words=ctx.measureText(p.name).width>room*.9?p.name.replace(' ET ',' ET\u00a0').split(' '):[p.name]
      const wide=Math.max(...words.map(word=>ctx.measureText(word).width)),tall=words.length*letters*1.15
      if(wide>room*1.25)continue
      for(const shift of [0,.12,-.12,.24,-.24]){
        const top=y-tall/2-shift*room,box=[x-wide/2,top,x+wide/2,top+tall]
        if(!free(...box))continue
        taken.push(box)
        words.forEach((word,i)=>{
          const row=top+(i+.5)*letters*1.15
          ctx.strokeStyle=ink.halo;ctx.lineWidth=2.5;ctx.strokeText(word,x,row)
          ctx.fillStyle=ink.province;ctx.fillText(word,x,row)
        })
        break
      }
    }
    if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    ctx.textAlign='left';ctx.globalAlpha=solid
    let named=0
    for(const p of map.places){
      if(size<steps[p.rank]&&!(p.legion&&size>22))continue
      const v=vectors(p,globe)
      place(v,0,at)
      const [x,y,z]=at
      if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
      const r=[3.6,3,2.4,2.1,1.7][p.rank]*(size>60?1.2:1),square=p.fort||p.legion
      if(!free(x-r,y-r,x+r,y+r))continue
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      ctx.beginPath()
      if(square)ctx.rect(x-r,y-r,2*r,2*r)
      else ctx.arc(x,y,r,0,7)
      ctx.fillStyle=p.legion||p.rank===0?ink.edge:ink.halo
      ctx.fill();ctx.strokeStyle=p.legion||p.rank===0?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
      if(named>=160)continue
      const type=[13,12,11.5,11,10.5][p.rank]
      ctx.font=`${p.rank?500:700} ${type}px Georgia,"Times New Roman",serif`
      const second=p.legion&&size>45,wide=Math.max(p.wide??=ctx.measureText(p.name).width,second?ctx.measureText(p.legion).width*.9:0)
      const tall=second?type+5:type/2+2
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+tall]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(...box))continue
        taken.push(box);named++
        const write=(text,dy)=>{
          ctx.strokeStyle=ink.halo;ctx.lineWidth=3;ctx.strokeText(text,left,mid+dy)
          ctx.fillStyle=ink.text;ctx.fillText(text,left,mid+dy)
        }
        write(p.name,0)
        if(second){ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`;write(p.legion,type)}
        break
      }
    }
    ctx.restore()
  }
  return {load,base,places}
}
