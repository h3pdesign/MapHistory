import {begin,free,tappable,read,shape,slim,strength,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {language} from './i18n.js'
import {rounded} from './curve.js'
import {realmsMap} from './realmsMap.js'
import {CLOSE,shore} from './shore.js'

// Kingdoms, towns and trade roads of Africa in the visible years, below the routes of the chapters.
// scripts/africa.py builds the data. From STATES on scripts/africastates.py gives the lands and borders of every year.
const STATES=1800
// In these years a map of the whole world shows Africa with the sides of its war.
const WARS=[[1914,1918],[1937,1945]]
const tints=['#c98a63','#c9606c','#e0b84a','#4f97a6','#b78fa6','#8fa3bf']
const ink={border:'#5d4034',road:'#8c4a1c',text:'#33211a',realm:'#6b2f20',land:'#6b5a43',halo:'#fbf5e4'}
const fills={c:'#a8321f',t:'#fbf5e4',h:'#2c7178',r:'#5b3a7a',n:'#8a6b4a',x:'#ad9268',s:'#ffffff',g:'#e0b04c'}
// Screen pixels per degree from which each class of place appears.
const steps=[4,11,26],serif='Georgia,"Times New Roman",serif'
// More centuries than this overlap too much for realms that only show a phase.
const LONG=450
const t=(en,de)=>language==='de'&&de||en
export function dates(first,last){
  const year=y=>y<0?t(-y+' BCE',-y+' v. Chr.'):String(y)
  return t('c. ','ca. ')+(first<0&&last<0?`${-first}–${year(last)}`:year(first)+'–'+(first<0?t(last+' CE',last+' n. Chr.'):last))
}
export const shown=(items,years,long=years?years[1]-years[0]>LONG:true)=>items.filter(i=>!(i.phase&&long)&&(!years||overlaps(i.years,years)))

export function africaMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'africa'),states=realmsMap(draw,'africastates',1,false)
  let map,loading,wanted
  function load(){
    return loading??=Promise.all([read('africa/map'),campaigns.load(),states.load()]).then(([data])=>{
      map={
        realms:data.realms.map(([en,de,first,last,lon,lat,tint,phase,rings])=>({en,de,years:[first,last],points:[lon,lat],tint,phase,rings:rings.map(r=>shape(r,1000))})),
        trade:data.trade.map(([en,de,first,last,line])=>{
          // The name of a road stands beside its middle stop.
          const road=shape(line,1000),p=road.points,i=Math.floor((p.length/2-1)/2)*2
          return {en,de,years:[first,last],about:{names:[en,de],years:[first,last],kind:'t',colour:ink.road,points:road.points},line:rounded(road),points:[(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2]}
        }),
        places:data.places.map(([rank,lon,lat,en,de,kind,first,last])=>({rank,en,de,kind,years:[first,last],points:[lon,lat]})),
        regions:data.regions.map(([en,de,lon,lat,first,last])=>({en,de,years:[first,last],points:[lon,lat]}))
      }
      for(const r of map.realms)r.reach=Math.max(...r.rings.map(x=>x.reach))
    }).catch(error=>{loading=null;throw error})
  }
  // Close up the coasts are those of the relief, see shore.js.
  function refine(){
    if(wanted)return
    wanted=true
    read('africa/detail').then(({realms})=>{realms.forEach((rings,i)=>{map.realms[i].fine=rings.map(r=>shape(r,1000))});draw()}).catch(()=>{wanted=false})
  }
  const modern=({years})=>Boolean(years)&&years[1]>=STATES&&years[1]-years[0]<=LONG
  const war=years=>WARS.some(([first,last])=>first<=years[1]&&years[1]<=last)
  const cover=years=>modern({years})&&!war(years)?states.cover():null
  function base(ctx,view){
    if(!map)return
    if(modern(view)&&!(view.together&&war(view.years)))states.base(ctx,view)
    const {size,seen,line,ring}=begin(ctx,view),{years}=view,fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    const long=!years||years[1]-years[0]>LONG
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const realms=fade&&!modern(view)?shown(map.realms,years):[]
    if(size>=CLOSE*.8)refine()
    const coast=realms.length&&map.realms[0].fine?shore(ctx,view,draw):null
    const paint=mine=>{for(const {rings,fine,tint} of realms){
      const near=mine(coast?fine:rings).filter(seen)
      if(!near.length)continue
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*(long?.12:.28);ctx.fillStyle=ink.halo;ctx.fill('evenodd')
      ctx.globalAlpha=alpha*(long?.4:.55);ctx.fillStyle=tints[tint];ctx.fill('evenodd')
      // Borders are only known roughly, so they are soft.
      ctx.globalAlpha=solid*.16*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=5;ctx.stroke()
      ctx.globalAlpha=solid*.6*fade;ctx.lineWidth=.9;ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([])
    }}
    if(coast)coast.on(paint)
    else paint(rings=>rings)
    const ways=size>7&&!view.noRoutes?shown(map.trade,years).filter(r=>seen(r.line)):[],roads=ways.map(r=>r.line)
    for(const r of ways)tappable(view,r.about,{lines:[r.line]})
    if(roads.length){
      ctx.beginPath()
      roads.forEach(line)
      const wide=Math.min(2.2,.7+Math.log2(size/6)*.35),less=slim(size,wide),width=wide*less
      ctx.globalAlpha=solid*.6;ctx.strokeStyle=ink.halo;ctx.lineWidth=width+1.8*less;ctx.stroke()
      ctx.globalAlpha=solid*.85;ctx.strokeStyle=ink.road;ctx.lineWidth=width;ctx.setLineDash([less,width*2.6]);ctx.stroke();ctx.setLineDash([])
    }
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function symbol(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='n'){ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.3,y+r);ctx.lineTo(x-r*1.3,y+r);ctx.closePath()}
    else if(kind==='g'||kind==='s'){ctx.moveTo(x,y-r*1.35);ctx.lineTo(x+r*1.35,y);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x-r*1.35,y);ctx.closePath()}
    else if(kind==='r'||kind==='x')ctx.rect(x-r,y-r,2*r,2*r)
    else ctx.arc(x,y,r,0,7)
    ctx.fillStyle=fills[kind];ctx.fill()
    ctx.strokeStyle=kind==='c'?ink.halo:ink.text;ctx.lineWidth=1.2;ctx.stroke()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,taken=boxes
    campaigns.places(ctx,view,taken)
    if(modern(view)&&!(view.together&&war(years)))states.places(ctx,view,taken)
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
      for(const p of shown(map.places,years)){
        if(p.rank<low||p.rank>high||size<steps[p.rank]||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3.2,2.7][p.rank],type=[13,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        symbol(ctx,p.kind,x,y,r)
        if(named>=160)continue
        const name=t(p.en,p.de)
        ctx.font=`${p.rank?500:700} ${type}px ${serif}`
        const wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
          taken.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    function names(items,letters,colour,realm){
      ctx.textAlign='center'
      const used=new Set()
      for(const p of items){
        if(used.has(p.en)||!spot(p,0))continue
        const [x,y]=at,name=realm?t(p.en,p.de).toUpperCase():t(p.en,p.de),when=realm&&size>6?dates(...p.years):''
        ctx.font=`${realm?600:'italic 500'} ${letters}px ${serif}`
        if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
        const wide=ctx.measureText(name).width
        if(realm&&wide>Math.max(46,p.reach*size*2.4)){if('letterSpacing' in ctx)ctx.letterSpacing='0px';continue}
        for(const shift of [0,-1.5,1.5,-3,3]){
          const mid=y+shift*letters,area=[x-wide/2-2,mid-letters*.6,x+wide/2+2,mid+letters*(when?1.7:.6)]
          if(!free(taken,area))continue
          taken.push(area);used.add(p.en)
          write(ctx,name,x,mid,colour,ink.halo,2.5)
          if('letterSpacing' in ctx)ctx.letterSpacing='0px'
          if(when){ctx.font=`italic ${letters*.82}px ${serif}`;write(ctx,when,x,mid+letters*1.15,ink.text,ink.halo,2.5)}
          break
        }
        if('letterSpacing' in ctx)ctx.letterSpacing='0px'
      }
    }
    const letters=Math.min(18,8.5+Math.max(0,Math.log2(size/5))*2)
    towns(0,0)
    if(size>4&&size<500&&!modern(view))names(shown(map.realms,years),letters,ink.realm,true)
    towns(1,1)
    if(size>7&&size<200){
      names(shown(map.regions,years),letters*.95,ink.land,false)
      if(size>16&&!view.noRoutes)names(shown(map.trade,years),11.5,ink.road,false)
    }
    towns(2,2)
    ctx.restore()
  }
  function controls(host,api){
    states.controls(host,api)
    campaigns.controls(host,api)
  }
  return {load,base,places,controls,cover}
}
