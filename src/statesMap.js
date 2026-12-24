import {begin,free,read,shape,strength,vectors,write} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'

// The states of one year with their lands and towns, below the routes of the armies of a war.
//   statesMap(draw,'northern')
// reads public/northern/map.json, detail.json for close views and public/campaigns/northern.json.
//   tints     colours
//   states    [English name, German name, longitude, latitude, tint], in which an empty name stays unnamed
//   shapes    [state, pale, rings], points in 1/1000 of a degree (detail: 1/10000), each from the one before.
//             Pale marks land that the state lost in the war
//   lands     [English name, German name, longitude, latitude] of regions, written small. A second line follows ' · '
//   places    [rank 0-3, longitude, latitude, English name, German name, c town or f fort]
// scripts/northern.py is an example that builds these files.
const ink={border:'#5d4034',text:'#33211a',state:'#6b2f20',land:'#4d4a6b',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of town appears.
const steps=[7,17,34,70]
const serif='Georgia,"Times New Roman",serif'
export function statesMap(draw,folder){
  const at=[0,0,0],campaigns=campaignMap(draw,folder)
  let map,detail,loading,wanted=false
  const shapes=(data,unit)=>data.shapes.map(([state,pale,rings])=>({state,pale,rings:rings.map(r=>shape(r,unit))}))
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load()]).then(([data])=>{
      map={
        tints:data.tints,shapes:shapes(data,1000),
        states:data.states.map(([en,de,lon,lat,tint])=>({name:[en,de],tint,points:[lon,lat],reach:0})),
        lands:data.lands.map(([en,de,lon,lat])=>({name:[en,de],points:[lon,lat]})),
        places:data.places.map(([rank,lon,lat,en,de,kind])=>({rank,name:[en,de],kind,points:[lon,lat]}))
      }
      for(const s of map.shapes)map.states[s.state].reach=Math.max(map.states[s.state].reach,...s.rings.map(r=>r.reach))
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read(folder+'/detail').then(data=>{detail=shapes(data,10000);draw()}).catch(()=>{wanted=false})
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,ring}=begin(ctx,view),{alpha}=view,solid=strength(alpha)
    if(size>45)refine()
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    for(const {state,pale,rings} of size>45&&detail||map.shapes){
      const near=rings.filter(seen)
      if(!near.length)continue
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*(pale?.36:.72);ctx.fillStyle=map.tints[map.states[state].tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.55;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
    }
    ctx.restore()
    campaigns.base(ctx,view)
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
        if(p.rank<low||p.rank>high||size<steps[p.rank]||named>=160||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3.2,2.6,2.2][p.rank],type=[13,12.5,12,11.5][p.rank]
        if(!free(taken,[x-r,y-r,x+r,y+r]))continue
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.rank?ink.halo:ink.state;ctx.fill()
        ctx.strokeStyle=p.rank?ink.text:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
        ctx.font=`${p.rank<2?700:500} ${type}px ${serif}`
        const name=p.name[german],wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
          taken.push(area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    // Names of states break into lines where they are wider than the state.
    function names(items,style,letters,colour,state){
      ctx.textAlign='center'
      ctx.font=`${style} ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*(state?.1:.04)+'px'
      const width=text=>ctx.measureText(text).width
      for(const p of items){
        if(!p.name[german]||!spot(p,0))continue
        const [x,y]=at,room=p.reach*size*1.2,text=p.name[german]
        const rows=!state?text.split(' · '):width(text.toUpperCase())>room*.8?text.toUpperCase().split(' '):[text.toUpperCase()]
        const wide=Math.max(...rows.map(width)),tall=rows.length*letters*1.15
        if(state&&wide>room)continue
        for(const shift of [0,-1.3,1.3,-2.6,2.6]){
          const top=y+shift*letters-tall/2,area=[x-wide/2-2,top,x+wide/2+2,top+tall]
          if(!free(taken,area))continue
          taken.push(area)
          rows.forEach((row,i)=>write(ctx,row,x,top+(i+.5)*letters*1.15,colour,ink.halo,2.5))
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    const letters=Math.min(20,8.5+Math.max(0,Math.log2(size/8))*2.4)
    towns(0,0)
    if(size>5&&size<500)names(map.states,600,letters,ink.state,true)
    if(size>20&&size<400)names(map.lands,'italic 500',letters*.85,ink.land,false)
    towns(1,3)
    ctx.restore()
  }
  return {load,base,places,controls:campaigns.controls}
}
