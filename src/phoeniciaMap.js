import {begin,free,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {fit} from './shore.js'

// Phoenician and Greek towns from 1100 to 146 BCE with the lands of Carthage and Rome, below the
// routes of traders, settlers and armies. scripts/phoenicia.py builds the data. Towns appear with
// their foundation, so the visible years change the map.
const tones={p:'#9c3f86',g:'#2f78bd',c:'#9c3f86',r:'#c8472f'}
const ink={p:'#5e1f52',g:'#1a4c78',o:'#4a3b30',text:'#33211a',people:'#5b4a35',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of town appears.
const steps=[7,19,42,85]
const serif='Georgia,"Times New Roman",serif'
// The lands shown are those at the start of the visible years. A longer view shows 264 BCE,
// the eve of the wars between Carthage and Rome.
export const landYear=([first,last])=>first>=-480?first:Math.min(last,-264)
export const stands=([from,to],[first,last])=>from<=last&&(!to||to>=first)

export function phoeniciaMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'phoenicia',6)
  let map,detail,loading,wanted=false
  const shapes=(data,unit)=>data.shapes.map(([kind,from,to,rings])=>({kind,span:[from,to],rings:rings.map(r=>shape(r,unit))}))
  function load(){
    return loading??=Promise.all([read('phoenicia/map'),campaigns.load()]).then(([data])=>{
      map={
        shapes:shapes(data,1000),
        places:data.places.map(([kind,rank,lon,lat,year,about,end,en,de,mother,mutter])=>({kind,rank,year,about,span:[year||-1e4,end],names:[en,de],mothers:[mother,mutter],points:[lon,lat]})).sort((a,b)=>a.rank-b.rank),
        labels:data.labels.map(([rank,en,de,lon,lat])=>({rank,names:[en,de],points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('phoenicia/detail').then(data=>{detail=shapes(data,10000);draw()}).catch(()=>{})
  }
  const era=view=>view.years||[-1200,-146]
  function base(ctx,view){
    if(!map)return
    const {size,seen,ring}=begin(ctx,view),alpha=view.alpha*veil(size),years=era(view),year=landYear(years)
    if(size>45)refine()
    const near={p:[],g:[],c:[],r:[]}
    for(const {kind,span,rings} of size>45&&detail||map.shapes){
      const land=kind==='c'||kind==='r'
      if(land?span[0]<=year&&span[1]>=year:stands(span,years))near[kind].push(...rings.filter(seen))
    }
    ctx.save()
    // Belts of neighbouring towns overlap. Filled as one path they keep an even tone.
    fit(ctx,view,draw,()=>{for(const kind of ['c','r','p','g']){
      if(!near[kind].length)continue
      ctx.beginPath()
      near[kind].forEach(ring)
      const land=kind==='c'||kind==='r'
      if(!land){ctx.globalAlpha=alpha*.2;ctx.fillStyle='#f6ecd2';ctx.fill()}
      ctx.globalAlpha=alpha*(land?.42:.7);ctx.fillStyle=tones[kind];ctx.fill()
      if(land){ctx.globalAlpha=strength(alpha)*.7;ctx.strokeStyle=tones[kind];ctx.lineWidth=1;ctx.stroke()}
    }})
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,years=era(view),german=Number(language==='de')
    campaigns.places(ctx,view,boxes)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='left'
    let named=0
    for(const p of map.places){
      if(size<steps[p.rank]||named>=140||!stands(p.span,years)||!spot(p,4))continue
      const [x,y]=at,r=[4.2,3.4,2.8,2.4][p.rank],type=[13,12.5,12,11.5][p.rank]
      const mark=town(view,p,x,y,r)
      if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
      ctx.beginPath()
      if(p.kind==='p')ctx.rect(x-r,y-r,2*r,2*r)
      else ctx.arc(x,y,r,0,7)
      ctx.fillStyle=p.kind==='o'?ink.halo:ink[p.kind];ctx.fill()
      ctx.strokeStyle=p.kind==='o'?ink.o:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
      // Close up, a town also names its mother city and the year of its foundation.
      const founded=size>70&&p.year&&p.kind!=='o'?[p.mothers[german],(p.about?german?'ca. ':'c. ':'')+-p.year+(german?' v. Chr.':' BCE')].filter(Boolean).join(' · '):''
      ctx.font=`italic 11px ${serif}`
      const second=founded?ctx.measureText(founded).width:0
      const font=`${p.rank<2?700:500} ${type}px ${serif}`,name=p.names[german]
      ctx.font=font
      const wide=Math.max(second,ctx.measureText(name).width),low=founded?type*1.6:type/2
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-low-1],[x-wide/2,y+r+type*.8]]){
        const area=[left-2,mid-type/2-2,left+wide+2,mid+low+2]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(boxes,area))continue
        boxes.push(mark.box=area);named++
        write(ctx,name,left,mid,ink[p.kind],ink.halo)
        if(founded){ctx.font=`italic 11px ${serif}`;write(ctx,founded,left,mid+type*1.1,ink.text,ink.halo,2.5)}
        break
      }
    }
    const letters=Math.min(18,9+Math.max(0,Math.log2(size/12))*2.2)
    if(size>11&&size<500){
      ctx.textAlign='center';ctx.font=`italic 500 ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
      for(const p of map.labels){
        if(p.rank&&size<60||!spot(p,0))continue
        const [x,y]=at,text=p.names[german],wide=ctx.measureText(text).width
        for(const shift of [0,-1.4,1.4]){
          const mid=y+shift*letters,area=[x-wide/2-2,mid-letters*.6,x+wide/2+2,mid+letters*.6]
          if(!free(boxes,area))continue
          boxes.push(area)
          write(ctx,text,x,mid,ink.people,ink.halo,2.5)
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    ctx.restore()
  }
  return {load,base,places,campaigns,controls:campaigns.controls}
}
