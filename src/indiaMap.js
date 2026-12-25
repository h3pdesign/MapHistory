import {begin,beyond,free,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {outline} from './cover.js'
import {shore} from './shore.js'

// India in eleven periods: realms, places of the time and routes. The visible years choose the period.
// scripts/india.py builds the data, data/campaigns/india.txt holds the routes and the years of each period.
const tints=['#c4613f','#8faa6c','#d6b85f','#7fa48f','#b78fa6','#8fa3bf']
const ink={border:'#5d4034',text:'#33211a',realm:'#6b2f20',halo:'#fbf5e4',capital:'#a3341f',holy:'#5b3a7a',edict:'#1f6f78',port:'#1d4f9e'}
// Screen pixels per degree from which each class of place appears.
const steps=[8,16,32,62]
const serif='Georgia,"Times New Roman",serif'
const german=()=>Number(language==='de')
// The period that shares most with the visible years. A view of several periods shows the Maurya Empire.
// The map ends in 1707: later years have no period (-1).
export function choose(periods,years){
  if(!years||years[1]-years[0]>900)return Math.max(0,periods.findIndex(p=>p.id==='maurya'))
  if(years[0]>Math.max(...periods.map(p=>p.years[1])))return -1
  let best=0,most=-Infinity
  periods.forEach(({years:[first,last]},i)=>{
    const shared=Math.min(last,years[1])-Math.max(first,years[0])
    // Without shared years the nearest period counts.
    const score=shared<0?shared:(shared+1)/(Math.max(last,years[1])-Math.min(first,years[0])+1)
    if(score>most){most=score;best=i}
  })
  return best
}
// Realms of the west, which other maps draw when all show at once. The others lead over these maps, see cover.js.
const west=new Set(['Persian Empire','Ghaznavids'])
const own=(realm,view)=>!view.together||!west.has(realm.name[0])
export function indiaMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'india')
  let map,detail,loading,wanted=false,note,shown=-1
  function load(){
    return loading??=Promise.all([read('india/map'),read('campaigns/india'),campaigns.load()]).then(([data,{campaigns:spans}])=>{
      map={
        periods:data.periods.map(({id,year,realms})=>({
          id,year,years:spans.find(c=>c.id===id).years,
          realms:realms.map(([en,de,lon,lat,tint,rings])=>{
            const shapes=rings.map(r=>shape(r,1000))
            return {name:[en,de],points:[lon,lat],tint,rings:shapes,reach:Math.max(0,...shapes.map(r=>r.reach))}
          })
        })),
        places:data.places.map(([rank,lon,lat,name,kind,when,seat])=>({rank,name:name.split('~')[0],kind,when,seat,points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Finer borders follow once the overview would look angular. They reach a little out to sea, and the coast of src/shore.js cuts them.
  function refine(){
    if(wanted)return
    wanted=true
    read('india/detail').then(data=>{detail=data.map(realms=>realms.map(rings=>rings.map(r=>shape(r,10000))));draw()}).catch(()=>{wanted=false})
  }
  // Routes of other periods stay hidden while many periods are visible.
  function current(view){
    const i=choose(map.periods,view.years),years=map.periods[i]?.years
    return [i,!view.years||view.years[1]-view.years[0]>900?{...view,years}:view]
  }
  function caption(){
    const year=map.periods[shown]?.year
    if(note)note.textContent=!year?'':german()?`Grenzen um ${year<0?-year+' v. Chr.':year}, vereinfacht`:`Borders around ${year<0?-year+' BCE':year}, simplified`
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),[period,now]=current(view)
    if(period!==shown){shown=period;caption()}
    if(period<0)return campaigns.base(ctx,now)
    if(size>40)refine()
    const open=beyond(ctx,view),coast=fade&&shore(ctx,view,draw),fine=coast&&detail
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const paint=pick=>map.periods[period].realms.forEach((realm,i)=>{
      const rings=own(realm,view)?pick(fine?detail[period][i]:realm.rings).filter(seen):[]
      if(!rings.length)return
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.5;ctx.fillStyle=tints[realm.tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.6*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.9;ctx.stroke()
    })
    if(fade)fine?coast.on(paint):paint(rings=>rings)
    ctx.restore()
    open()
    campaigns.base(ctx,now)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,solid=strength(view.alpha),[period,now]=current(view),bit=1<<period
    campaigns.places(ctx,now,boxes)
    if(period<0)return
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=solid
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function towns(low,high){
      ctx.textAlign='left'
      for(const p of map.places){
        if(!(p.when&bit)||p.rank<low||p.rank>high||size<steps[p.rank]||named>=120||!spot(p,4))continue
        const [x,y]=at,seat=p.seat&bit,r=[3.8,3.2,2.7,2.3][p.rank],type=[13,12.5,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='e'||p.kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
        else if(p.kind==='h'){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x+r*1.3,y+r);ctx.lineTo(x-r*1.3,y+r);ctx.closePath()}
        else ctx.arc(x,y,r,0,7)
        const full=seat?ink.capital:{h:ink.holy,e:ink.edict,p:ink.port}[p.kind]
        ctx.fillStyle=full||ink.halo;ctx.fill()
        ctx.strokeStyle=full?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
        ctx.font=`${seat||!p.rank?700:500} ${type}px ${serif}`
        const wide=ctx.measureText(p.name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(boxes,area))continue
          boxes.push(mark.box=area);named++
          write(ctx,p.name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    towns(0,0)
    const letters=Math.min(20,9+Math.max(0,Math.log2(size/12))*2.4)
    ctx.textAlign='center'
    ctx.font=`600 ${letters}px ${serif}`
    if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
    for(const realm of map.periods[period].realms){
      if(!realm.name[0]||!own(realm,view)||view.cover?.has(realm)||size>400||!spot(realm,0))continue
      const [x,y]=at,text=realm.name[german()].toUpperCase(),whole=ctx.measureText(text).width,room=realm.reach*size*1.5
      const words=whole>room*.6?text.split(' '):[text],wide=Math.max(...words.map(word=>ctx.measureText(word).width)),tall=words.length*letters*1.15
      if(wide>room)continue
      for(const shift of [0,-1.4,1.4,-2.8,2.8]){
        const top=y-tall/2+shift*letters,area=[x-wide/2-2,top,x+wide/2+2,top+tall]
        if(!free(boxes,area))continue
        boxes.push(area)
        words.forEach((word,i)=>write(ctx,word,x,top+(i+.5)*letters*1.15,ink.realm,ink.halo,2.5))
        break
      }
    }
    if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    towns(1,3)
    ctx.restore()
  }
  function controls(host,api){
    campaigns.controls(host,api)
    const key=document.createElement('div')
    key.className='campaignKey'
    for(const [colour,...name] of [[ink.capital,'Seat of rule','Herrschersitz'],[ink.holy,'▲ Holy site or temple','▲ Heiliger Ort oder Tempel'],[ink.edict,'■ Edict of Ashoka','■ Edikt Ashokas'],[ink.port,'Port','Hafen']]){
      const item=document.createElement('span')
      item.textContent=name[german()]
      item.style.setProperty('--tone',colour)
      key.append(item)
    }
    note=document.createElement('small')
    key.append(note)
    host.append(key)
    caption()
  }
  function cover(years,size){
    const i=map&&years&&years[1]-years[0]<=900?choose(map.periods,years):-1,now=map?.periods[i],kept=size>40&&detail?'fine':'rough'
    if(now)return outline((now.led??={})[kept]??=now.realms.flatMap((r,n)=>west.has(r.name[0])?[]:kept==='fine'?detail[i][n]:r.rings))
  }
  return {load,base,places,controls,cover}
}
