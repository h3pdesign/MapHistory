import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {joinArcs} from './arcs.js'
import {stageAt} from './realmsMap.js'
import {begin,crowded,free,read,shape,strength,vector,vectors,town,write,veil} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {fit} from './shore.js'

// Europe from 1800 to 1815 in nine stages: states, capitals and fortresses below the routes of the campaigns.
// The last visible year chooses the borders, a view of the whole time shows those of 1812.
// scripts/napoleon.py builds the data. The tints follow the colours of the armies.
const tints={F:'#4f73c4',V:'#8fabe6',C:'#a58bc9',A:'#dba93a',P:'#7f8894',R:'#5fa577',B:'#d9695f',S:'#d3cd55',D:'#4fb3ab',O:'#b98a5a',W:'#d9bd9b',H:'#cdbfd8',N:'#d9d2b0'}
const ink={border:'#5b4a3f',empire:'#1d4f9e',text:'#2b2320',state:'#3d2f2a',halo:'#fbf5e4',fort:'#8f2a1e'}
// Screen pixels per degree from which each class of town appears.
const steps=[9,20,42]
const league={at:[10.6,50.6],reach:5.5,names:['CONFEDERATION OF THE RHINE','RHEINBUND']}
export function napoleonMap(draw){
  const campaigns=campaignMap(draw,'napoleon'),at=[0,0,0],spot=new Float32Array(3)
  let map,detail,loading,wanted=false,buttons=[]
  // The lines and rings of all stages, each made once. A stage keeps its own list for as long as the map lives.
  function unfold(data,unit){
    const made=new Map()
    const once=(numbers,kind)=>{
      const key=kind+':'+numbers
      if(!made.has(key))made.set(key,kind<0?shape(joinArcs(data.arcs,numbers),unit):shape([kind,...joinArcs(data.arcs,numbers)],unit,1))
      return made.get(key)
    }
    return data.sheets.map(({states,borders})=>({states:states.map(rings=>rings.map(r=>once(r,-1))),borders:borders.map(([kind,...line])=>once(line,kind))}))
  }
  const number=years=>map.stages.indexOf(stageAt(map.stages,map.usual,years))
  function load(){
    return loading??=Promise.all([read('napoleon/map'),campaigns.load()]).then(([data])=>{
      const drawn=unfold({...data,sheets:data.sheets.map(s=>({...s,states:s.states.map(row=>row[5])}))},1000)
      map={
        stages:data.stages,usual:data.usual,
        sheets:data.sheets.map(({states},n)=>({
          borders:drawn[n].borders,
          states:states.map(([group,en,de,lon,lat],i)=>({group,names:[en.toUpperCase(),de.replaceAll('ß','ẞ').toUpperCase()],at:[lon,lat],rings:drawn[n].states[i]}))
        })),
        towns:data.towns.map(([rank,kind,lon,lat,en,de])=>({rank,kind,names:[en,de],wide:[],points:[lon,lat]}))
      }
      for(const {states} of map.sheets)for(const s of states)s.reach=Math.max(...s.rings.map(r=>r.reach))
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts and borders follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('napoleon/detail').then(data=>{
      detail=unfold(data,10000)
      draw()
    }).catch(()=>{})
  }
  function base(screen,view){
    if(!map)return
    const n=number(view.years),sheet=map.sheets[n]
    for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===n))
    const {ctx,finish}=softEdge(screen,view,'napoleon')
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    if(size>40)refine()
    const fine=size>40&&detail?.[n]
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const lands=()=>sheet.states.forEach((s,i)=>{
      const rings=(fine?fine.states[i]:s.rings).filter(seen)
      if(!rings.length)return
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*.36;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.5;ctx.fillStyle=tints[s.group];ctx.fill('evenodd')
    })
    if(fade)fit(ctx,view,draw,lands)
    const borders=(fine||sheet).borders.filter(seen),near=Math.max(0,Math.log2(size/8)),thick=Math.min(2.4,.9+near*.3)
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
    const all=map.sheets[number(view.years)].states,states=size<30&&all.some(s=>s.group==='C')?[...all.filter(s=>s.group!=='C'),league]:all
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
  // One button for each set of borders, then the campaigns.
  function controls(host,api){
    if(map){
      const german=Number(language==='de'),make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
      const heading=make('div',german?'Grenzen':'Borders'),list=make('div','')
      heading.className='atlasHeading';list.className='campaigns'
      buttons=map.stages.map(([,first,last,...name])=>{
        const b=make('button',(first===last?first:first+'–'+String(last).slice(2))+' · '+name[german])
        b.onclick=()=>{api.setYears(first,last);api.home();draw()}
        return b
      })
      list.append(...buttons)
      host.append(heading,list)
    }
    campaigns.controls(host,api)
  }
  return {load,base,places,controls}
}
