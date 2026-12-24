import {begin,free,tappable,read,shape,slim,strength,vector,vectors,town,write,veil} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {SEA,rounded} from './curve.js'

// The Mongol Empire and its neighbours from 1206 to 1368, the Silk Road and its towns. The borders
// follow the last visible year. scripts/mongols.py builds the data.
const tints=['#b5543c','#c9803a','#8f9f45','#b0607c','#4f8f88','#c9bfa8','#bfae8c','#a9b39a','#c4a99a','#a8abb8']
const ink={border:'#5d4034',edge:'#7a2417',road:'#7a4a12',minor:'#94703f',sea:'#1f5f7a',text:'#33211a',realm:'#6b2f20',halo:'#fbf5e4',capital:'#8c2f1c',trade:'#c28a1e',plague:'#26222b'}
// Screen pixels per degree from which each class of town appears.
const steps=[4,12,26]
const serif='Georgia,"Times New Roman",serif'
// The four khanates, shown while the visible years cover the whole period.
const usual=1294
export function stageOf(stages,years){
  const last=years?.[1]
  if(last===undefined||last<stages[0][0]||last>1400||years[0]<=stages[0][0]&&last>=stages.at(-1)[0])return stages.find(s=>s[0]===usual)
  return stages.findLast(s=>s[0]<=last)
}
// Land routes have the kinds 0 and 1, sea routes 2 and 3.
const span=['Joins the routes of many centuries, not only of Mongol times','Fasst die Wege vieler Jahrhunderte zusammen, nicht nur der Mongolenzeit']
const known=[['Silk Road, main route','Seidenstraße, Hauptweg',ink.road],['Silk Road, side route','Seidenstraße, Nebenweg',ink.minor],['Sea trade, main route','Seehandel, Hauptweg',ink.sea],['Sea trade, side route','Seehandel, Nebenweg',ink.sea]]
  .map(([en,de,colour])=>({names:[en,de],kind:'t',text:span,colour}))
const way=(line,unit)=>rounded(shape(line,unit,1),line[0]>1?SEA:undefined)

export function mongolMap(draw){
  const at=[0,0,0],spot=new Float32Array(3),campaigns=campaignMap(draw,'mongols')
  let map,detail,loading,wanted=false,note
  const areas=(data,unit)=>data.shapes.map(rings=>rings.map(r=>shape(r,unit)))
  function load(){
    return loading??=Promise.all([read('mongols/map'),campaigns.load()]).then(([data])=>{
      const shapes=areas(data,1000)
      map={
        shapes,routes:data.routes.map(r=>way(r,1000)),
        stages:data.stages.map(([year,rows])=>[year,rows.map(([realm,lon,lat,id])=>{
          const [en,de,tint]=data.realms[realm]
          return {name:[en,de],tint,at:[lon,lat],id,reach:Math.max(...shapes[id].map(r=>r.reach))}
        })]),
        places:data.places.map(([rank,lon,lat,en,de,kind,note,notiz,from,to])=>({rank,name:[en,de],kind,note:[note,notiz],from,to,points:[lon,lat]})),
        plague:data.plague.map(([year,lon,lat,name])=>({year,name,points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('mongols/detail').then(data=>{detail={shapes:areas(data,10000),routes:data.routes.map(r=>way(r,10000))};draw()}).catch(()=>{wanted=false})
  }
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,'mongols')
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),[year,realms]=stageOf(map.stages,view.years)
    if(size>40)refine()
    const from=size>40&&detail||map
    if(note)caption(year)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    if(fade)for(const {tint,id} of realms){
      const rings=from.shapes[id].filter(seen)
      if(!rings.length)continue
      const mongol=tint<5
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*(mongol?.3:.2);ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*(mongol?.6:.45);ctx.fillStyle=tints[tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*(mongol?.85:.5)*fade;ctx.strokeStyle=mongol?ink.edge:ink.border;ctx.lineWidth=mongol?1.3:.7;ctx.stroke()
    }
    const near=Math.max(0,Math.log2(size/6)),width=Math.min(3,1+near*.4),kinds=[[],[],[],[]]
    if(!view.noRoutes)for(const r of from.routes)if((r.kind===0||r.kind===2||size>7)&&seen(r))kinds[r.kind].push(r)
    kinds.forEach((lines,i)=>tappable(view,known[i],{lines,quiet:true}))
    function stroke(items,colour,width,opacity,dash=[],less=slim(size,width)){
      if(!items.length)return
      ctx.beginPath()
      for(const item of items)line(item,!dash.length)
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width*less;ctx.setLineDash(dash.map(d=>d*less));ctx.stroke()
    }
    stroke(kinds[3],ink.sea,width*.6,.45,[3,5])
    stroke(kinds[2],ink.sea,width*.9,.75,[7,5])
    stroke(kinds[1],ink.minor,width*.6,Math.min(.8,.4+near*.12))
    stroke(kinds[0],ink.halo,width+2,.7,[],slim(size,width))
    stroke(kinds[0],ink.road,width,.95)
    ctx.restore()
    finish()
    campaigns.base(screen,view)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,taken=boxes,german=Number(language==='de'),[year,realms]=stageOf(map.stages,view.years)
    campaigns.places(ctx,view,taken)
    const solid=strength(view.alpha),near=Math.max(0,Math.log2(size/6))
    ctx.save()
    ctx.globalAlpha=solid
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function towns(low,high){
      ctx.textAlign='left'
      for(const p of map.places){
        if(p.rank<low||p.rank>high||size<steps[p.rank]||named>=120||p.from>Math.max(year,view.years?.[1]<=1400?view.years[1]:0)||p.to<year)continue
        place(vectors(p,globe),0,at)
        const [x,y,z]=at,r=[3.8,3.1,2.5][p.rank]
        if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
        const mark=town(view,p,x,y,r)
        if(!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='c')ctx.rect(x-r,y-r,2*r,2*r)
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.kind==='c'?ink.capital:p.kind==='t'?ink.trade:ink.halo;ctx.fill()
        ctx.strokeStyle=p.kind==='c'?ink.halo:ink.text;ctx.lineWidth=1.2;ctx.stroke()
        const type=[13,12,11.5][p.rank],name=p.name[german],more=size>45?p.note[german]:''
        ctx.font=`italic ${type-1.5}px ${serif}`
        const second=more?ctx.measureText(more).width:0
        ctx.font=`${p.rank?500:700} ${type}px ${serif}`
        const wide=Math.max(ctx.measureText(name).width,second),tall=more?type+5:type/2+2
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-tall-1],[x-wide/2,y+r+type*.8]]){
          const box=[left-2,mid-type/2-2,left+wide+2,mid+tall]
          if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
          taken.push(mark.box=box);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          if(more){ctx.font=`italic ${type-1.5}px ${serif}`;write(ctx,more,left,mid+type,ink.realm,ink.halo)}
          break
        }
      }
    }
    // Names of realms, the Mongol ones first and larger.
    function names(mongol){
      ctx.textAlign='center'
      for(const r of realms){
        if(r.tint<5!==mongol)continue
        const letters=Math.min(22,(mongol?11:8.5)+near*(mongol?2.4:1.9)),room=r.reach*size
        vector(...r.at,globe,spot,0);place(spot,0,at)
        const [x,y,z]=at
        if(z<.1||x<0||x>w||y<0||y>h)continue
        ctx.font=`${mongol?700:600} ${letters}px ${serif}`
        if('letterSpacing' in ctx)ctx.letterSpacing=letters*.12+'px'
        const name=r.name[german].toUpperCase(),words=ctx.measureText(name).width>room*.9?name.split(' '):[name]
        const wide=Math.max(...words.map(word=>ctx.measureText(word).width)),tall=words.length*letters*1.15
        if(wide<=room*1.1)for(const shift of [0,-1.4,1.4,-2.8,2.8]){
          const top=y-tall/2+shift*letters,box=[x-wide/2-2,top,x+wide/2+2,top+tall]
          if(!free(taken,box))continue
          taken.push(box)
          words.forEach((word,i)=>write(ctx,word,x,top+(i+.5)*letters*1.15,mongol?ink.edge:ink.realm,ink.halo,2.6))
          break
        }
        if('letterSpacing' in ctx)ctx.letterSpacing='0px'
      }
    }
    // Towns reached by the Black Death up to the last visible year. The newest are red.
    function plague(){
      const last=view.years?.[1]
      if(!(last>=1347&&last<=1353))return
      ctx.textAlign='left'
      ctx.font=`500 11.5px ${serif}`
      for(const p of map.plague){
        if(p.year>last)break
        place(vectors(p,globe),0,at)
        const [x,y,z]=at,r=size>12?3.4:2.4
        if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
        ctx.beginPath();ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.year===last?ink.capital:ink.plague;ctx.fill()
        ctx.strokeStyle=ink.halo;ctx.lineWidth=1;ctx.stroke()
        if(size<26)continue
        const text=`${p.name} ${p.year}`,box=[x+r+2,y-8,x+r+6+ctx.measureText(text).width,y+8]
        if(box[2]>w-2||!free(taken,box))continue
        taken.push(box)
        write(ctx,text,x+r+4,y,ink.text,ink.halo)
      }
    }
    plague()
    names(true)
    towns(0,0)
    names(false)
    towns(1,2)
    ctx.restore()
  }
  function caption(year){
    const text=language==='de'?`Grenzen um ${year}. Wähle einen kürzeren Zeitraum, dann folgen sie dem letzten sichtbaren Jahr.`:`Borders around ${year}. Choose a shorter period and they follow its last year.`
    if(note.textContent!==text)note.textContent=text
  }
  function controls(host,api){
    campaigns.controls(host,api)
    const german=language==='de',key=document.createElement('div')
    key.className='campaignKey'
    for(const [colour,text] of [[ink.road,german?'Seidenstraße':'Silk Road'],[ink.sea,german?'Seewege des Handels':'Sea trade'],[ink.plague,german?'Städte mit Pest 1347–1353':'Plague towns 1347–1353']]){
      const s=document.createElement('span')
      s.textContent=text;s.style.setProperty('--tone',colour);key.append(s)
    }
    note=document.createElement('small')
    key.append(note)
    host.append(key)
    draw()
  }
  return {load,base,places,controls}
}
