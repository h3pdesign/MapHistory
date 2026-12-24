import {begin,free,read,shape,strength,vectors,write} from './vectorMap.js'

// Ancient Egypt as shapes and labels: the flood plain, the Nile, sites and the ground plans
// of monuments. scripts/egypt.py builds the data.
const ink={plain:'#6f9440',edge:'#4d6b2c',water:'#2c7186',shore:'#174a5a',text:'#33211a',region:'#6b3f20',halo:'#fbf5e4',wall:'#5d4034'}
const fills={p:'#e0b04c',t:'#b9543a',n:'#8a6b4a',x:'#ad9268',c:'#fbf5e4',f:'#5d4034',q:'#7d7a74',h:'#2c7186',o:'#6f9440'}
// Screen pixels per degree from which sites, areas and monuments get their name.
const steps=[6,26,60,120,230],regions=[[9,260],[40,900],[90,1500],[1500,1e9],[4500,1e9],[9000,1e9]],monuments=[3000,7000,14000,26000]
const box=[24.6,21.8,36.2,31.75]
export const inEgypt=(lon,lat)=>lon>box[0]&&lon<box[2]&&lat>box[1]&&lat<box[3]
// The closest zoom of the history globe. Pyramids and temples need more than towns do.
export const closest=(lon,lat)=>inEgypt(lon,lat)?16000:240

export function egyptMap(draw){
  const at=[0,0,0]
  let map,detail,loading,wanted=false
  function load(){
    return loading??=read('egypt/map').then(data=>{
      map={
        flood:data.flood.map(r=>shape(r,1000)),nile:data.nile.map(r=>shape(r,2000)),lakes:data.lakes.map(r=>shape(r,1000)),
        places:data.places.map(([rank,lon,lat,name,other,kind])=>({rank,name,other,kind,points:[lon,lat]})),
        regions:data.regions.map(([rank,lon,lat,name,other])=>({rank,name:name.toUpperCase(),other,points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  function refine(){
    if(wanted)return
    wanted=true
    read('egypt/detail').then(data=>{
      detail={
        flood:data.flood.map(r=>shape(r,10000)),nile:data.nile.map(r=>shape(r,20000)),lakes:data.lakes.map(r=>shape(r,10000)),
        marks:data.marks.map(([kind,rings])=>({kind,rings:rings.map(r=>shape(r,1e6))})),walls:data.walls.map(w=>shape(w,1e6)),
        labels:data.labels.map(([rank,lon,lat,name,kind,half])=>({rank,name,half,points:[lon,lat]}))
      }
      draw()
    }).catch(()=>{})
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring,place}=begin(ctx,view),solid=strength(view.alpha),{globe}=view
    if(size>45)refine()
    const from=size>45&&detail||map
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    function area(rings,fill,edge,width,opacity){
      ctx.beginPath()
      rings.filter(seen).forEach(ring)
      ctx.globalAlpha=opacity;ctx.fillStyle=fill;ctx.fill('evenodd')
      ctx.globalAlpha=solid;ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()
    }
    area(from.flood,ink.plain,ink.edge,.9,view.alpha*.85)
    area(from.lakes,ink.water,ink.shore,.7,solid)
    area(from.nile,ink.water,size>300?ink.shore:ink.water,size>300?1:1.5,solid)
    if(detail&&size>1200){
      ctx.beginPath()
      detail.walls.filter(seen).forEach(line)
      ctx.globalAlpha=solid*.85;ctx.strokeStyle=ink.wall;ctx.lineWidth=Math.min(2.4,size/9000);ctx.stroke()
      for(const {kind,rings} of detail.marks){
        if(!seen(rings[0]))continue
        ctx.beginPath()
        rings.forEach(ring)
        ctx.globalAlpha=solid;ctx.fillStyle=fills[kind];ctx.fill('evenodd')
        ctx.strokeStyle=ink.text;ctx.lineWidth=Math.min(1,size/9000)
        // The four edges that rise to the top of a pyramid.
        if(kind==='p'&&rings[0].points.length===10&&size>5000){
          const corners=[0,3,6,9].map(i=>{place(vectors(rings[0],globe),i,at);return [at[0],at[1]]})
          for(const [a,b] of [[0,2],[1,3]]){ctx.moveTo(...corners[a]);ctx.lineTo(...corners[b])}
        }
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  function symbol(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='p'){ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.35,y+r);ctx.lineTo(x-r*1.35,y+r);ctx.closePath()}
    else if(kind==='t'||kind==='n')ctx.rect(x-r,y-r,2*r,2*r)
    else if(kind==='f'||kind==='q'){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x+r*1.3,y);ctx.lineTo(x,y+r*1.3);ctx.lineTo(x-r*1.3,y);ctx.closePath()}
    else ctx.arc(x,y,r,0,7)
    ctx.fillStyle=fills[kind];ctx.fill()
    ctx.strokeStyle=ink.text;ctx.lineWidth=1.2;ctx.stroke()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,taken=[...boxes]
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function tag(p,x,y,r,type,weight){
      ctx.font=`${weight} ${type}px Georgia,"Times New Roman",serif`
      const second=p.other&&size>60,wide=Math.max(ctx.measureText(p.name).width,second?ctx.measureText(p.other).width*.92:0),low=second?type+5:type/2+2
      // Large ground plans carry their name inside.
      const inside=p.half*size>Math.min(20,wide*.42)?[[x-wide/2,y]]:[]
      for(const [left,mid] of [...inside,[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-low-1],[x-wide/2,y+r+type*.8]]){
        const area=[left-2,mid-type/2-2,left+wide+2,mid+low]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
        taken.push(area);named++
        write(ctx,p.name,left,mid,ink.text,ink.halo)
        if(second){ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`;write(ctx,p.other,left,mid+type,ink.region,ink.halo)}
        break
      }
    }
    const area=high=>{
      ctx.textAlign='center'
      for(const p of map.regions){
        const [least,most]=regions[p.rank]
        if(p.rank<3!==high||size<least||size>most||!spot(p,0))continue
        const [x,y]=at,letters=p.rank<3?Math.min(20,10+Math.log2(size/8)*1.8):12.5
        ctx.font=`600 ${letters}px Georgia,"Times New Roman",serif`
        if('letterSpacing' in ctx)ctx.letterSpacing=letters*.14+'px'
        const wide=ctx.measureText(p.name).width,second=p.other&&size>14
        for(const shift of [0,-1.6,1.6,-3.2,3.2]){
          const mid=y+shift*letters,bounds=[x-wide/2-2,mid-letters*.7,x+wide/2+2,mid+letters*(second?1.7:.7)]
          if(!free(taken,bounds))continue
          taken.push(bounds)
          write(ctx,p.name,x,mid,ink.region,ink.halo,2.5)
          if('letterSpacing' in ctx)ctx.letterSpacing='0px'
          if(second){ctx.font=`italic ${letters*.82}px Georgia,"Times New Roman",serif`;write(ctx,p.other,x,mid+letters*1.1,ink.region,ink.halo,2.5)}
          break
        }
        if('letterSpacing' in ctx)ctx.letterSpacing='0px'
      }
      ctx.textAlign='left'
    }
    area(true)
    area(false)
    for(const p of map.places){
      if(size<steps[p.rank]||!spot(p,4))continue
      // Ground plans replace the symbols of single monuments.
      if(size>9000&&'ptn'.includes(p.kind))continue
      const [x,y]=at,r=[4,3.4,3,2.6,2.2][p.rank]
      if(!free(taken,[x-r,y-r,x+r,y+r]))continue
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      symbol(ctx,p.kind,x,y,r)
      if(named<160)tag(p,x,y,r,[13.5,12.5,12,11.5,11][p.rank],p.rank?500:700)
    }
    if(detail&&size>monuments[0])for(const p of detail.labels){
      if(size<monuments[p.rank]||named>=160||!spot(p,4))continue
      tag(p,at[0],at[1],Math.min(70,p.half*size),p.rank?11.5:12.5,p.rank?500:700)
    }
    ctx.restore()
  }
  return {load,base,places}
}
