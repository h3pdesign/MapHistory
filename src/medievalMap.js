import {begin,crowded,free,tappable,read,shape,slim,strength,vector,vectors,town,write,veil} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {language} from './i18n.js'
import {rounded} from './curve.js'
import {fit} from './shore.js'

// Europe around 1400: realms, named routes and towns. The roads are those of roads.js. scripts/medieval.py builds the data.
// In the view of all maps the borders are those of the nearest year in stages of map.json, each with files of its own from
// scripts/stages.py, such as 1310.json and 1310-detail.json.
// renaissanceMap.js draws Europe in 1494 with it and gives its own notes and marks for towns.
const tints=['#c98a63','#8faa6c','#d6b85f','#7fa48f','#b78fa6','#8fa3bf']
const ink={road:'#8c2f1c',route:'#1f4e5f',border:'#5d4034',empire:'#7a3b78',text:'#33211a',realm:'#6b2f20',halo:'#fbf5e4',see:'#5b3a7a',hanse:'#1f6f78',pass:'#6b5a43'}
// Screen pixels per degree from which each class of place appears.
const steps=[5,17,42,85,150]
const serif='Georgia,"Times New Roman",serif'
const t=(en,de)=>language==='en'?en:de||en
function about(notes){
  const words=[]
  for(const n of notes.split(' ')){
    if(n==='h')words.push(t('Hanseatic town','Hansestadt'))
    if(n==='k')words.push(t('Kontor of the Hanse','Hansekontor'))
    if(n==='s')words.push(t('Archbishopric','Erzbistum'))
    if(n==='m')words.push(t('Trade fair','Messe'))
    if(n[0]==='u')words.push(t('University ','Universität ')+n.slice(1))
    if(n==='p')words.push('Pass')
  }
  return words.join(' · ')
}
// Outline and colour of a town, or nothing for a plain one.
function mark(notes){
  if(notes==='p')return ['peak',ink.pass]
  if(/\b[hk]\b/.test(notes))return ['square',ink.hanse]
  if(/\bs\b/.test(notes))return ['dot',ink.see]
}
export function medievalMap(draw,style={folder:'medieval',year:1400,about,mark}){
  const at=[0,0,0],spot=new Float32Array(3)
  const sheets=new Map()
  let map,loading,held
  function load(){
    return loading??=read(style.folder+'/map').then(data=>{
      map={
        ...lands(data),file:'detail',unit:10000,stages:data.stages,
        routes:data.routes.map(([en,de,line])=>{
          const way=rounded(shape(line,1000))
          return {en,de,line:way,about:{names:[en,de],kind:'j',colour:ink.route,points:way.points}}
        }),
        places:data.places.map(([rank,lon,lat,en,de,notes])=>({rank,en,de,notes,mark:style.mark(notes),points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  function lands(data){
    const realms=data.realms.map(([en,de,lon,lat,tint,rings])=>({en,de,at:[lon,lat],tint,rings:rings.map(r=>shape(r,1000))}))
    for(const r of realms)r.reach=Math.max(0,...r.rings.map(x=>x.reach))
    return {realms,borders:data.borders.map(b=>shape(b,1000,1))}
  }
  // The borders to draw, or those before while a file loads.
  function sheet({together,years}){
    if(!together||!years||!map.stages)return map
    const year=map.stages.reduce((best,y)=>Math.abs(y-years[1])<Math.abs(best-years[1])?y:best)
    if(year===style.year)return held=map
    if(!sheets.has(year)){
      sheets.set(year,null)
      read(style.folder+'/'+year).then(data=>{sheets.set(year,{...lands(data),file:year+'-detail',unit:1000});draw()}).catch(()=>sheets.delete(year))
    }
    return sheets.get(year)?held=sheets.get(year):held||map
  }
  function refine(now){
    if(now.wanted)return
    now.wanted=true
    read(style.folder+'/'+now.file).then(data=>{
      now.detail={realms:data.realms.map(rings=>rings.map(r=>shape(r,now.unit)))}
      draw()
    }).catch(()=>{now.wanted=false})
  }
  // The named ways of the medieval map run on its roads, so either switch hides them.
  // Before 1300 only its borders serve the view of all maps. Its towns and roads are those of 1400.
  const early=view=>style.folder==='medieval'&&view.together&&view.years?.[1]<1300
  const bare=view=>early(view)||view.noRoutes||!view.europeRoads&&style.folder==='medieval'
  // Realms, borders and named routes. These lie below events.
  function base(screen,view){
    if(!map)return
    const {ctx,finish}=softEdge(screen,view,style.folder)
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    const now=sheet(view)
    if(size>55)refine(now)
    const fine=size>55&&now.detail,near=Math.max(0,Math.log2(size/8))
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const lands=()=>now.realms.forEach((r,i)=>{
      const rings=(fine?fine.realms[i]:r.rings).filter(seen)
      if(!rings.length)return
      ctx.beginPath()
      rings.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.46;ctx.fillStyle=tints[r.tint];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.45*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.7;ctx.stroke()
    })
    fine?fit(ctx,view,draw,lands):lands()
    function stroke(items,colour,width,opacity=1,dash=[]){
      // The full picture returns as soon as the globe rests: soft bands and round ends of lines.
      if(!items.length||view.moving&&width>4)return
      if(view.moving){ctx.lineCap='butt';ctx.lineJoin='bevel'}
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash)
      // Many short paths are drawn faster than a long one, but where they meet they show twice.
      const some=view.moving?60:items.length
      for(let i=0;i<items.length;i+=some){
        ctx.beginPath()
        for(let k=i;k<Math.min(i+some,items.length);k++)line(items[k])
        ctx.stroke()
      }
    }
    const borders=now.borders.filter(seen),thick=Math.min(2,.9+near*.22)
    // The course is only known roughly, so a wide soft band replaces the line close up.
    stroke(borders.filter(b=>b.kind===0),ink.border,thick+Math.max(0,near-3)*3,near>3?.16:.12)
    stroke(borders.filter(b=>b.kind===0),ink.border,thick,near>4?.5:.8,[7,3,1.5,3])
    stroke(borders.filter(b=>b.kind===1),ink.empire,thick+4,.22)
    stroke(borders.filter(b=>b.kind===1),ink.empire,thick*.8,.8)
    ctx.restore()
    finish()
    // Roads and named routes lie above the land and need no fading.
    view.roads?.(screen)
    const ways=bare(view)?[]:map.routes.filter(r=>seen(r.line)),width=Math.min(2.8,.6+near*.4),less=slim(size,width+1),above=begin(screen,view)
    if(!ways.length)return
    screen.save()
    screen.lineJoin=screen.lineCap='round'
    screen.beginPath()
    for(const r of ways){tappable(view,r.about,{lines:[r.line]});above.line(r.line,true)}
    screen.globalAlpha=solid*.7;screen.strokeStyle=ink.halo;screen.lineWidth=(width+3)*less;screen.stroke()
    screen.globalAlpha=solid*.95;screen.strokeStyle=ink.route;screen.lineWidth=(width+1)*less;screen.stroke()
    screen.restore()
  }
  function spacing(ctx,px){if('letterSpacing' in ctx)ctx.letterSpacing=px+'px'}
  // The name of a route runs along its line, near the middle of the part on the screen.
  function routeNames(ctx,place,view,taken,size){
    const {globe,w,h}=view,type=Math.min(14,10.5+Math.log2(size/20))
    ctx.font=`italic 600 ${type}px ${serif}`
    ctx.textAlign='center'
    const used=new Set()
    for(const r of map.routes){
      const name=t(r.en,r.de)
      if(used.has(name))continue
      const v=vectors(r.line,globe),path=[]
      let far=0,x0,y0
      for(let i=0;i<v.length;i+=3){
        place(v,i,at)
        if(at[2]<.05||at[0]<10||at[0]>w-10||at[1]<10||at[1]>h-10)continue
        if(path.length){const step=Math.hypot(at[0]-x0,at[1]-y0);if(step<3)continue;far+=step}
        x0=at[0];y0=at[1];path.push([x0,y0,far])
      }
      const wide=ctx.measureText(name).width
      if(far<wide*1.5)continue
      for(const part of [.5,.35,.65,.2,.8]){
        const mid=far*part,a=path.find(p=>p[2]>=mid-wide/2),b=path.find(p=>p[2]>=mid+wide/2)
        if(!a||!b)continue
        // A bent stretch would leave its name far from the line.
        const chord=Math.hypot(b[0]-a[0],b[1]-a[1])
        if(chord<(b[2]-a[2])*.9)continue
        let turn=Math.atan2(b[1]-a[1],b[0]-a[0])
        if(turn>Math.PI/2)turn-=Math.PI
        if(turn<-Math.PI/2)turn+=Math.PI
        const x=(a[0]+b[0])/2+Math.sin(turn)*type*.9,y=(a[1]+b[1])/2-Math.cos(turn)*type*.9
        // Small boxes along the text keep the space beside a slanted name free.
        const boxes=[]
        for(let s=-wide/2+type/2;s<=wide/2;s+=type)boxes.push([x+Math.cos(turn)*s-type*.6,y+Math.sin(turn)*s-type*.6,x+Math.cos(turn)*s+type*.6,y+Math.sin(turn)*s+type*.6])
        if(!boxes.every(box=>free(taken,box)))continue
        taken.push(...boxes);used.add(name)
        ctx.save()
        ctx.translate(x,y);ctx.rotate(turn)
        write(ctx,name,0,0,ink.route,ink.halo)
        ctx.restore()
        break
      }
    }
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,solid=strength(view.alpha),taken=boxes
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='center'
    const near=Math.max(0,Math.log2(size/8)),letters=Math.min(20,8+near*2.4)
    ctx.globalAlpha=solid*Math.max(.45,Math.min(.95,1.6-size/130))
    ctx.font=`600 ${letters}px ${serif}`
    spacing(ctx,letters*.14)
    for(const r of sheet(view).realms){
      if(!r.en||view.cover?.has(r)||view.together&&taken.named?.has(t(r.en,r.de)))continue
      vector(...r.at,globe,spot,0);place(spot,0,at)
      const [x,y,z]=at,room=r.reach*size
      if(z<.1||x<0||x>w||y<0||y>h)continue
      const name=t(r.en,r.de).toUpperCase(),whole=ctx.measureText(name).width
      const words=whole>room*.8?name.split(' '):[name],wide=Math.max(...words.map(word=>ctx.measureText(word).width)),tall=words.length*letters*1.15
      if(wide>room)continue
      for(const shift of [0,.1,-.1,.2,-.2]){
        const top=y-tall/2-shift*room,box=[x-wide/2,top,x+wide/2,top+tall]
        if(!free(taken,box))continue
        taken.push(box)
        if(view.together)(taken.named??=new Set()).add(t(r.en,r.de))
        words.forEach((word,i)=>write(ctx,word,x,top+(i+.5)*letters*1.15,ink.realm,ink.halo,2.5))
        break
      }
    }
    spacing(ctx,0)
    ctx.globalAlpha=solid
    const marks=[]
    if(!early(view))for(const p of map.places){
      if(size<steps[p.rank])break
      if(crowded(view,p,size))continue
      place(vectors(p,globe),0,at)
      const [x,y,z]=at
      if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
      const r=[3.8,3,2.4,2.1,1.7][p.rank]*(size>60?1.2:1)
      const mark=town(view,p,x,y,r)
      if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      const [form,colour]=p.mark||[]
      ctx.beginPath()
      if(form==='peak'){ctx.moveTo(x,y-r*1.4);ctx.lineTo(x+r*1.4,y+r);ctx.lineTo(x-r*1.4,y+r);ctx.closePath()}
      else if(form==='square')ctx.rect(x-r,y-r,2*r,2*r)
      else ctx.arc(x,y,r,0,7)
      ctx.fillStyle=colour||(p.rank===0?ink.road:ink.halo)
      ctx.fill();ctx.strokeStyle=p.rank===0||colour?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
      marks.push([p,x,y,r,mark])
    }
    if(size>13&&!bare(view))routeNames(ctx,place,view,taken,size)
    ctx.textAlign='left'
    let named=0
    for(const [p,x,y,r,mark] of marks){
      if(named>=160)break
      const type=[13.5,12,11.5,11,10.5][p.rank],name=t(p.en,p.de),note=p.notes&&size>60?style.about(p.notes):''
      ctx.font=`${p.rank?500:700} ${type}px ${serif}`
      let wide=ctx.measureText(name).width
      if(note){
        ctx.font=`italic ${type-1.5}px ${serif}`
        wide=Math.max(wide,ctx.measureText(note).width)
      }
      const low=note?type+5:type/2+2
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-low-1],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+low]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(mark.box=box);named++
        ctx.font=`${p.rank?500:700} ${type}px ${serif}`
        write(ctx,name,left,mid,ink.text,ink.halo)
        if(note){ctx.font=`italic ${type-1.5}px ${serif}`;write(ctx,note,left,mid+type,ink.realm,ink.halo)}
        break
      }
    }
    ctx.restore()
  }
  return {load,base,places}
}
