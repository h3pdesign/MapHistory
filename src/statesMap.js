import {begin,crowded,free,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {fit} from './shore.js'

// Colonies or states with their towns, below the routes of the armies.
// scripts/revolution.py and scripts/civilwar.py build the data.
//   tints  colours of the groups, pale  the group drawn fainter, key  names of the groups for the panel
const ink={border:'#5d4034',line:'#6d3b8c',text:'#33211a',colony:'#6b2f20',people:'#4d4a6b',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of town appears.
const steps=[9,24,48,95]
export function statesMap(draw,folder,{tints,pale,key}){
  const at=[0,0,0],campaigns=campaignMap(draw,folder)
  let map,detail,loading,wanted=false
  const shapes=(data,unit)=>data.shapes.map(([colony,west,rings])=>({colony,west,rings:rings.map(r=>shape(r,unit))}))
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load()]).then(([data])=>{
      map={
        shapes:shapes(data,1000),line:data.line&&shape(data.line,1000),
        colonies:data.colonies.map(([en,de,lon,lat,tint])=>({name:[en,de],tint,points:[lon,lat],reach:0})),
        peoples:data.peoples.map(([en,de,lon,lat])=>({name:[en,de],points:[lon,lat]})),
        places:data.places.map(([rank,lon,lat,name,kind])=>({rank,name,kind,points:[lon,lat]}))
      }
      for(const s of map.shapes)map.colonies[s.colony].reach=Math.max(map.colonies[s.colony].reach,...s.rings.map(r=>r.reach))
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read(folder+'/detail').then(data=>{detail=shapes(data,10000);draw()}).catch(()=>{})
  }
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,folder)
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    if(size>60)refine()
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    if(fade)fit(ctx,view,draw,()=>{for(const {colony,west,rings} of size>60&&detail||map.shapes){
      const near=rings.filter(seen)
      if(!near.length)continue
      // Land beyond the Proclamation Line was claimed but mostly not settled, so it stays pale.
      const {tint}=map.colonies[colony],full=west?.45:tint===pale?.7:1
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*.3*full;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.62*full;ctx.fillStyle=tints[tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*(west?.3:.55)*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
    }})
    if(map.line&&seen(map.line)){
      ctx.beginPath()
      line(map.line)
      ctx.globalAlpha=solid*.6;ctx.strokeStyle=ink.halo;ctx.lineWidth=3.6;ctx.stroke()
      ctx.globalAlpha=solid*.9;ctx.strokeStyle=ink.line;ctx.lineWidth=1.6;ctx.setLineDash([8,4]);ctx.stroke()
    }
    ctx.restore()
    finish()
    campaigns.base(screen,view)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,taken=boxes,german=Number(language==='de')
    campaigns.places(ctx,view,taken)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function towns(low,high){
      ctx.textAlign='left'
      for(const p of map.places){
        if(p.rank<low||p.rank>high||size<steps[p.rank]||named>=160||crowded(view,p,size)||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3.2,2.6,2.2][p.rank],type=[13,12.5,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.rank?ink.halo:ink.colony;ctx.fill()
        ctx.strokeStyle=p.rank?ink.text:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
        ctx.font=`${p.rank<2?700:500} ${type}px Georgia,"Times New Roman",serif`
        const wide=ctx.measureText(p.name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
          taken.push(mark.box=area);named++
          write(ctx,p.name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    function names(items,style,letters,colour,room){
      ctx.textAlign='center'
      ctx.font=`${style} ${letters}px Georgia,"Times New Roman",serif`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
      for(const p of items){
        if(view.cover?.has(p)||!spot(p,0))continue
        const [x,y]=at,text=room?p.name[german].toUpperCase():p.name[german],wide=ctx.measureText(text).width
        if(room&&wide>p.reach*size*1.5)continue
        for(const shift of [0,-1.3,1.3,-2.6,2.6]){
          const mid=y+shift*letters,area=[x-wide/2-2,mid-letters*.6,x+wide/2+2,mid+letters*.6]
          if(!free(taken,area))continue
          taken.push(area)
          write(ctx,text,x,mid,colour,ink.halo,2.5)
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    const letters=Math.min(20,8.5+Math.max(0,Math.log2(size/12))*2.4)
    towns(0,0)
    if(size>10&&size<700)names(map.colonies,600,letters,ink.colony,true)
    if(size>18&&size<400)names(map.peoples,'italic 500',letters*.95,ink.people,false)
    towns(1,3)
    ctx.restore()
  }
  function controls(host,api){
    campaigns.controls(host,api)
    if(!key)return
    const list=document.createElement('div')
    list.className='campaignKey'
    list.append(...key.map((name,i)=>{
      const s=document.createElement('span')
      s.textContent=name[Number(language==='de')]
      s.style.setProperty('--tone',tints[i])
      return s
    }))
    host.append(list)
  }
  return {load,base,places,controls}
}
