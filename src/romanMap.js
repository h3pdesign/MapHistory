import {campaignMap} from './campaignMap.js'
import {romanPhases} from './romanPhases.js'
import {phoeniciaMap} from './phoeniciaMap.js'
import {begin,free as clear,tappable,read,shape,strength,vector,vectors,town,veil} from './vectorMap.js'

// The Roman Empire around 200 CE as lines and labels, so it stays sharp at every zoom. When the visible
// years end between 91 BCE and 284 CE, the map shows the territory of that time instead.
// For earlier years it shows the map of the Phoenicians, Greeks and Carthage with the Punic Wars.
// scripts/rome.py builds the data.
const tints=['#c98a63','#8faa6c','#d6b85f','#7fa48f','#b78fa6']
const ink={main:'#8c2f1c',minor:'#9a5a38',edge:'#a02a1f',border:'#5d4034',wall:'#33241d',text:'#33211a',province:'#6b2f20',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of place appears.
const steps=[5,15,34,75,150]
const known=[['Main Roman road','Römische Hauptstraße',ink.main],['Roman road','Römerstraße',ink.minor],['Roman road of uncertain course','Römerstraße mit unsicherem Verlauf',ink.minor]]
  .map(([en,de,colour])=>({names:[en,de],text:['Roads as in the second century','Straßennetz des 2. Jahrhunderts'],colour}))
const punic=['punic1','barcids','hannibal','punic2','punic3']
// That map ends in 146 BCE.
export const before=years=>years&&years[1]<-91?years.map(y=>Math.min(y,-146)):null
export function romanMap(draw){
  let map,detail,loading,wanted=false
  const phases=romanPhases(draw),routes=campaignMap(draw,'rome'),early=phoeniciaMap(draw)
  const at=[0,0,0],spot=new Float32Array(3)
  function load(){
    return loading??=Promise.all([read('rome/map'),routes.load(),early.load()]).then(([data])=>{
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
    routes.settle(view.years);early.campaigns.settle(view.years)
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),phase=phases.pick(view.years),past=before(view.years)
    if(past)return early.base(ctx,{...view,years:past})
    const year=phase?.year??200
    if(size>26)refine()
    const fine=size>26&&detail
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    if(phase)phases.base(ctx,view)
    else map.provinces.forEach((p,i)=>{
      const rings=(fine?detail.provinces[i]:p.rings).filter(seen)
      if(!rings.length)return
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.36;ctx.fillStyle=tints[p.tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.5*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
    })
    function stroke(items,colour,width,opacity=1,dash=[]){
      ctx.beginPath()
      for(const item of items)line(item,!dash.length)
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash)
      ctx.stroke()
    }
    const near=Math.max(0,Math.log2(size/8))
    // The road data describe the second century.
    const roads=year<98||view.noRoads?[]:(fine?detail.roads:map.roads).filter(seen),kind=k=>roads.filter(r=>r.kind===k)
    const main=kind(0),minor=kind(1),width=Math.min(3.2,.8+near*.42)
    tappable(view,known[0],{lines:main,quiet:true})
    if(size>11)tappable(view,known[1],{lines:minor,quiet:true})
    if(fine)tappable(view,known[2],{lines:kind(2),quiet:true})
    // Behind the routes of armies and over the ground plans of cities the roads step back.
    const calm=phase?.close&&size<60?.45:.4+.6*fade
    if(size>11)stroke(minor,ink.minor,width*.5,Math.min(.85,.35+near*.12)*calm)
    if(fine)stroke(kind(2),ink.minor,width*.55,.8,[5,4])
    if(size>30)stroke(main,ink.halo,width+2,.75*calm)
    stroke(main,ink.main,width*Math.sqrt(calm),.92*calm)
    const borders=map.borders.filter(b=>(!phase||b.kind===1&&year>=-7||b.kind===3&&year>=160)&&seen(b)),edge=k=>borders.filter(b=>b.kind===k)
    const thick=Math.min(2.2,1+near*.25)
    stroke(edge(0),ink.halo,thick+1.8,.55)
    stroke(edge(0),ink.border,thick,.9,[7,3,1.5,3])
    if(size>18)stroke(edge(1),ink.border,.9,.65,[1.5,3])
    stroke(edge(2),ink.edge,thick+4,.22)
    stroke(edge(2),ink.edge,thick,.9)
    if(size>18)stroke(edge(3),ink.wall,thick+.8,.9)
    ctx.setLineDash([])
    ctx.restore()
    if(phase?.close)routes.base(ctx,view)
  }
  // Province names, towns, forts and legionary bases. Names keep clear of the boxes already in use.
  function places(ctx,view,boxes=[]){
    if(!map)return
    const past=before(view.years)
    if(past)return early.places(ctx,{...view,years:past},boxes)
    const {size,place}=begin(ctx,view),{globe,w,h}=view,solid=strength(view.alpha),phase=phases.pick(view.years),year=phase?.year??200
    if(phase?.close)routes.places(ctx,view,boxes)
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round'
    const taken=boxes,free=(...box)=>clear(taken,box)
    ctx.textAlign='center'
    const near=Math.max(0,Math.log2(size/8)),letters=Math.min(22,8.5+near*2.6)
    ctx.globalAlpha=solid*Math.max(.45,Math.min(.95,1.6-size/130))
    ctx.font=`600 ${letters}px Georgia,"Times New Roman",serif`
    if('letterSpacing' in ctx)ctx.letterSpacing=letters*.14+'px'
    for(const p of phase?.units||map.provinces){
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
      const legion=year>=193&&year<=235?p.legion:''
      if(size<steps[p.rank]&&!(legion&&size>22))continue
      // Small places are recorded for the time of the road network. Before it only the major towns appear.
      if(phase&&(year<98&&p.rank>1||year<phase.founded[p.name]))continue
      const v=vectors(p,globe)
      place(v,0,at)
      const [x,y,z]=at
      if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
      const r=[3.6,3,2.4,2.1,1.7][p.rank]*(size>60?1.2:1),square=p.fort||legion
      const mark=town(view,p,x,y,r)
      if(!free(x-r,y-r,x+r,y+r))continue
      mark.drawn=true
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      ctx.beginPath()
      if(square)ctx.rect(x-r,y-r,2*r,2*r)
      else ctx.arc(x,y,r,0,7)
      ctx.fillStyle=legion||p.rank===0?ink.edge:ink.halo
      ctx.fill();ctx.strokeStyle=legion||p.rank===0?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
      if(named>=160)continue
      const type=[13,12,11.5,11,10.5][p.rank]
      ctx.font=`${p.rank?500:700} ${type}px Georgia,"Times New Roman",serif`
      const second=legion&&size>45,wide=Math.max(p.wide??=ctx.measureText(p.name).width,second?ctx.measureText(legion).width*.9:0)
      const tall=second?type+5:type/2+2
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+tall]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(...box))continue
        taken.push(mark.box=box);named++
        const write=(text,dy)=>{
          ctx.strokeStyle=ink.halo;ctx.lineWidth=3;ctx.strokeText(text,left,mid+dy)
          ctx.fillStyle=ink.text;ctx.fillText(text,left,mid+dy)
        }
        write(p.name,0)
        if(second){ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`;write(legion,type)}
        break
      }
    }
    ctx.restore()
  }
  function controls(host,api){
    routes.controls(host,api,{guests:[[early.campaigns,punic]]})
    phases.key(host)
  }
  return {load,base,places,controls}
}
