import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {begin,crowded,free,read,shape,strength,vector,vectors,town,write,veil} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {fit} from './shore.js'

// Europe in 1812: states, capitals and fortresses below the routes of the campaigns.
// scripts/napoleon.py builds the data. The tints follow the colours of the armies.
const tints={F:'#4f73c4',V:'#8fabe6',C:'#a58bc9',A:'#dba93a',P:'#7f8894',R:'#5fa577',B:'#d9695f',S:'#d3cd55',D:'#4fb3ab',O:'#b98a5a',W:'#d9bd9b'}
const ink={border:'#5b4a3f',empire:'#1d4f9e',text:'#2b2320',state:'#3d2f2a',halo:'#fbf5e4',fort:'#8f2a1e'}
// Screen pixels per degree from which each class of town appears.
const steps=[9,20,42]
const league={at:[10.6,50.6],reach:5.5,names:['CONFEDERATION OF THE RHINE','RHEINBUND']}
export function napoleonMap(draw){
  const campaigns=campaignMap(draw,'napoleon'),at=[0,0,0],spot=new Float32Array(3)
  let map,detail,loading,wanted=false
  function load(){
    return loading??=Promise.all([read('napoleon/map'),campaigns.load()]).then(([data])=>{
      map={
        states:data.states.map(([group,en,de,lon,lat,rings])=>({group,names:[en.toUpperCase(),de.replaceAll('ß','ẞ').toUpperCase()],at:[lon,lat],rings:rings.map(r=>shape(r,1000))})),
        borders:data.borders.map(b=>shape(b,1000,1)),
        towns:data.towns.map(([rank,kind,lon,lat,en,de])=>({rank,kind,names:[en,de],wide:[],points:[lon,lat]}))
      }
      for(const s of map.states)s.reach=Math.max(...s.rings.map(r=>r.reach))
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts and borders follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('napoleon/detail').then(data=>{
      detail={states:data.states.map(rings=>rings.map(r=>shape(r,10000))),borders:data.borders.map(b=>shape(b,10000,1))}
      draw()
    }).catch(()=>{})
  }
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,'napoleon')
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    if(size>40)refine()
    const fine=size>40&&detail
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const lands=()=>map.states.forEach((s,i)=>{
      const rings=(fine?detail.states[i]:s.rings).filter(seen)
      if(!rings.length)return
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*.36;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.5;ctx.fillStyle=tints[s.group];ctx.fill('evenodd')
    })
    if(fade)fit(ctx,view,draw,lands)
    const borders=(fine?detail.borders:map.borders).filter(seen),near=Math.max(0,Math.log2(size/8)),thick=Math.min(2.4,.9+near*.3)
    function stroke(kind,colour,width,opacity,dash=[]){
      ctx.beginPath()
      for(const b of borders)if(b.kind===kind)line(b,!dash.length)
      ctx.globalAlpha=solid*opacity*fade;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash)
      ctx.stroke()
    }
    // Borders between powers, inside the Confederation, and around the French Empire.
    if(size>12)stroke(1,ink.border,thick*.7,.6,[4,3])
    stroke(0,ink.halo,thick+1.8,.5)
    stroke(0,ink.border,thick,.85)
    stroke(2,ink.empire,thick+3.5,.22)
    stroke(2,ink.empire,thick,.9)
    ctx.setLineDash([])
    ctx.restore()
    finish()
    campaigns.base(screen,view)
  }
  // Names of routes, states and towns. Names keep clear of the boxes already in use.
  function places(ctx,view,boxes=[]){
    if(!map)return
    const taken=boxes
    campaigns.places(ctx,view,taken)
    const {size,place}=begin(ctx,view),{globe,w,h}=view,solid=strength(view.alpha),german=Number(language==='de')
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='center'
    const near=Math.max(0,Math.log2(size/8))
    const states=size<30?[...map.states.filter(s=>s.group!=='C'),league]:map.states
    for(const s of states){
      const name=s.names[german]
      if(!name||view.cover?.has(s))continue
      vector(...s.at,globe,spot,0);place(spot,0,at)
      const [x,y,z]=at,room=s.reach*size
      if(z<.1||x<0||x>w||y<0||y>h)continue
      const letters=Math.max(9,Math.min(20,7+near*2+Math.log2(s.reach)))
      ctx.globalAlpha=solid*Math.max(.5,Math.min(.95,1.6-size/160))
      ctx.font=`600 ${letters}px Georgia,"Times New Roman",serif`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.12+'px'
      const rows=ctx.measureText(name).width>room*.9?name.replace(/ (OF|AND|UND|THE) /g,' $1\u00a0').replace('OF\u00a0THE ','OF\u00a0THE\u00a0').split(' '):[name]
      const wide=Math.max(...rows.map(row=>ctx.measureText(row).width)),tall=rows.length*letters*1.15
      if(wide>room*(s.group==='C'?1:1.3))continue
      for(const shift of [0,.1,-.1,.2,-.2]){
        const top=y-tall/2-shift*Math.min(room,300),box=[x-wide/2,top,x+wide/2,top+tall]
        if(!free(taken,box))continue
        taken.push(box)
        rows.forEach((row,i)=>write(ctx,row,x,top+(i+.5)*letters*1.15,ink.state,ink.halo,2.6))
        break
      }
    }
    if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    ctx.textAlign='left';ctx.globalAlpha=solid
    for(const t of map.towns){
      if(size<steps[t.rank]||crowded(view,t,size))continue
      place(vectors(t,globe),0,at)
      const [x,y,z]=at
      if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
      const r=[3.4,2.8,2.3][t.rank]*(size>60?1.2:1)
      const mark=town(view,t,x,y,r)
      if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      ctx.beginPath()
      // Red dots are capitals, squares are fortresses.
      if(t.kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
      else ctx.arc(x,y,r,0,7)
      ctx.fillStyle=t.kind==='c'?ink.fort:ink.halo;ctx.fill()
      ctx.strokeStyle=t.kind==='c'?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
      const type=[13,12,11][t.rank],name=t.names[german]
      ctx.font=`${t.kind==='c'?700:500} ${type}px Georgia,"Times New Roman",serif`
      const wide=t.wide[german]??=ctx.measureText(name).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(mark.box=box)
        write(ctx,name,left,mid,ink.text,ink.halo)
        break
      }
    }
    ctx.restore()
  }
  return {load,base,places,controls:campaigns.controls}
}
