import {begin,read,shape,strength,vector,vectors} from './vectorMap.js'

// The Roman Empire around 200 CE as lines and labels, so it stays sharp at every zoom.
// scripts/rome.py builds the data.
const tints=['#c98a63','#8faa6c','#d6b85f','#7fa48f','#b78fa6']
const ink={main:'#8c2f1c',minor:'#9a5a38',edge:'#a02a1f',border:'#5d4034',wall:'#33241d',text:'#33211a',province:'#6b2f20',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of place appears.
const steps=[5,15,34,75,150]
export function romanMap(draw){
  let map,detail,loading,wanted=false
  const at=[0,0,0],spot=new Float32Array(3)
  function load(){
    return loading??=read('rome/map').then(data=>{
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
    read('rome/detail').then(data=>{
      detail={provinces:data.provinces.map(rings=>rings.map(r=>shape(r,10000))),roads:data.roads.map(r=>shape(r,10000,1))}
      draw()
    }).catch(()=>{})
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
