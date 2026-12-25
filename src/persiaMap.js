import {begin,beyond,free,tappable,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {rounded} from './curve.js'
import {outline} from './cover.js'
import {fit} from './shore.js'

// The Persian Empire, Alexander and his successors, 560 to 30 BCE. The borders follow the last
// visible year. scripts/persia.py builds the data.
const tints=['#a8759b','#cf6d4f','#6fa3a0','#dcbf5c','#8faa6c','#8fa3bf','#c2a27c','#b9b264','#7d8f9c','#bf6f62']
const ink={border:'#5d4034',realm:'#6b2f20',land:'#5a4a63',text:'#33211a',road:'#7a3b1f',halo:'#fbf5e4'}
const serif='Georgia,"Times New Roman",serif'
// Screen pixels per degree from which each class of town appears.
const steps=[7,20,42]
// Without a chosen period the map shows Alexander's march and the empire he left.
const first=-560,last=-30,march=[-334,-323]
// Realms at the rim that other maps describe. All others lead over the maps of these years, see cover.js.
const rim=new Set(['Greek states','Macedon','Rome','Kush','Yuezhi','Nanda Empire','Maurya Empire','Shunga'])
const wide=([from,to])=>to-from>200||to<first||from>last
export function persiaMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'alexander'),fine=new Map()
  let map,loading,note,shown
  const rings=(rows,unit)=>rows.map(r=>r.map(ring=>shape(ring,unit)))
  function load(){
    return loading??=Promise.all([read('persia/map'),campaigns.load()]).then(([data])=>{
      const point=(lon,lat)=>({points:[lon,lat]})
      map={
        states:data.states.map(([from,to,year,realms])=>({from,to,year,realms:realms.map(([en,de,lon,lat,tint,shapes])=>{
          const [own]=rings([shapes],1000)
          return {...point(lon,lat),names:[en,de],tint,rings:own,reach:Math.max(...own.map(r=>r.reach))}
        })})),
        lands:data.lands.map(([en,de,lon,lat,from,to])=>({...point(lon,lat),names:[en,de],from,to})),
        towns:data.towns.map(([rank,en,de,lon,lat,from,to])=>({...point(lon,lat),rank,names:[en,de],from,to})),
        road:{from:data.road[0],to:data.road[1],names:data.road.slice(2,4),...rounded(shape(data.road[4],1000))}
      }
      map.road.about={names:map.road.names,years:[map.road.from,map.road.to],kind:'o',colour:ink.road,points:map.road.points}
    }).catch(error=>{loading=null;throw error})
  }
  function refine(year){
    if(fine.has(year))return fine.get(year)
    fine.set(year,null)
    read('persia/detail'+year).then(data=>{fine.set(year,rings(data,5000));draw()}).catch(()=>{})
    return null
  }
  const period=view=>!view.years||wide(view.years)?march:view.years
  function state(view){
    const [,to]=period(view),year=Math.max(first,Math.min(last,to)),now=map.states.find(s=>year>=s.from&&year<=s.to)
    if(now!==shown){shown=now;explain()}
    return now
  }
  const during=(item,[from,to])=>item.from<=to&&item.to>=from
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),{realms,year}=state(view)
    const detail=size>26&&refine(year)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const open=beyond(ctx,view)
    fit(ctx,view,draw,()=>realms.forEach((r,i)=>{
      const near=(detail?.[i]||r.rings).filter(seen)
      if(!near.length)return
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.62;ctx.fillStyle=tints[r.tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.7*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=1;ctx.stroke()
    }))
    open()
    if(!view.noRoads&&during(map.road,[shown.from,shown.to])&&size>9&&seen(map.road)){
      tappable(view,map.road.about,{lines:[map.road]})
      ctx.beginPath()
      line(map.road)
      ctx.globalAlpha=solid*.7;ctx.strokeStyle=ink.halo;ctx.lineWidth=3.4;ctx.stroke()
      ctx.globalAlpha=solid*.9;ctx.strokeStyle=ink.road;ctx.lineWidth=1.5;ctx.setLineDash([7,4]);ctx.stroke()
    }
    ctx.restore()
    campaigns.base(ctx,{...view,years:period(view)})
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),{realms,from,to}=state(view),span=period(view)
    // Towns that exist in the last visible year.
    const last=Math.max(from,Math.min(to,span[1])),year=[last,last]
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function towns(rank){
      if(size<steps[rank])return
      ctx.textAlign='left'
      for(const p of map.towns){
        if(p.rank!==rank||named>=120||!during(p,year)||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3,2.4][rank],type=[13,12,11.5][rank],name=p.names[german]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath();ctx.arc(x,y,r,0,7)
        ctx.fillStyle=rank?ink.halo:ink.realm;ctx.fill()
        ctx.strokeStyle=rank?ink.text:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
        ctx.font=`${rank<2?700:500} ${type}px ${serif}`
        const long=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-long,y],[x-long/2,y-r-type*.8],[x-long/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+long+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(boxes,area))continue
          boxes.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    function names(items,style,letters,colour,large){
      ctx.textAlign='center'
      ctx.font=`${style} ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
      for(const p of items){
        if(view.cover?.has(p)||!spot(p,0))continue
        const [x,y]=at,text=large?p.names[german].toUpperCase():p.names[german],long=ctx.measureText(text).width
        if(large&&long>p.reach*size*1.4)continue
        for(const shift of [0,-1.3,1.3,-2.6,2.6]){
          const mid=y+shift*letters,area=[x-long/2-2,mid-letters*.6,x+long/2+2,mid+letters*.6]
          if(!free(boxes,area))continue
          boxes.push(area)
          write(ctx,text,x,mid,colour,ink.halo,2.5)
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    const near=Math.max(0,Math.log2(size/8)),letters=Math.min(20,9.5+near*2.4)
    names(realms.filter(r=>!view.cover?.has(r)),600,letters,ink.realm,true)
    campaigns.places(ctx,{...view,years:span},boxes)
    towns(0)
    if(size>13)names(map.lands.filter(p=>during(p,year)),'italic 500',Math.min(15,10+near),ink.land,false)
    towns(1);towns(2)
    ctx.restore()
  }
  function explain(){
    if(!note||!shown)return
    const german=language==='de'
    note.textContent=(german?'Grenzen um ':'Borders about ')+Math.abs(shown.year)+(german?' v. Chr.':' BCE')
      +(shown.from<=map.road.to?german?' · gestrichelt: Königsstraße':' · dashed: Royal Road':'')
  }
  function controls(host,api){
    campaigns.controls(host,api)
    host.querySelector('.atlasHeading').textContent=language==='de'?'Phasen':'Phases'
    note=document.createElement('small')
    host.querySelector('.campaignKey').append(note)
    explain()
  }
  function cover(years,size){
    if(!map||!years||wide(years))return
    const {realms,year}=state({years}),kept=size>26&&refine(year)
    return outline((shown.led??={})[kept?'fine':'rough']??=realms.flatMap((r,i)=>rim.has(r.names[0])?[]:kept?kept[i]:r.rings))
  }
  return {load,base,places,controls,cover,campaigns}
}
