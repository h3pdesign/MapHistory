import {begin,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'

// The Great Wall of China: the walls of all periods with their towers, forts and passes, drawn over whichever
// historical map shows their time. scripts/greatwall.py builds the files from data/greatwall.txt and OpenStreetMap.
// Walls in use during the visible years are strong, older ones pale.
const box=[88,31.5,127,52],first=-656,serif='Georgia,"Times New Roman",serif'
// Screen pixels per degree from which each part shows, and from which the names do.
const steps={wall:7,ruins:14,detail:150,towers:1800,plans:9000},named={walls:16,towers:18000,rooms:25000}
const passSteps=[9,45,150]
const ink={halo:'#fff8e6',core:'#f3e4c4',text:'#4a1c16',floor:'#f0d6a8',room:'#d99a6c',dark:'#4b382b'}
export const eras={
  s:['#7d4fa0','Warring States','Streitende Reiche',-656,-222],q:['#d9480f','Qin','Qin',-221,-207],h:['#a77400','Han','Han',-121,220],
  n:['#2f7d4f','Northern dynasties and Sui','Nördliche Dynastien und Sui',423,618],x:['#1f6fa8','Song, Western Xia and Jin','Song, Westliche Xia und Jin',980,1234],m:['#b3232c','Ming','Ming',1368,1644]
}
// Where the buttons lead: name, place, zoom and a year that shows it.
const views=[
  [['Whole wall','Ganze Mauer'],108,40,5],[['Badaling','Badaling'],116.0085,40.3545,9000,1600],[['Mutianyu','Mutianyu'],116.563,40.436,7000,1600],
  [['Jinshanling','Jinshanling'],117.245,40.677,6000,1600],[['Juyongguan','Juyongguan'],116.0665,40.2898,16000,1600],[['Shanhaiguan','Shanhaiguan'],119.7505,40.007,9000,1600],
  [['Old Dragon’s Head','Alter Drachenkopf'],119.794,39.967,26000,1600],[['Jiayuguan','Jiayuguan'],98.2163,39.8013,30000,1600],[['Jade Gate','Jadetor'],93.87,40.355,700,-90]
]
const credits=[['travelchinaguide','Travel China Guide'],['heritagescience','Heritage Science'],['mdpi','Land · MDPI'],['cambridge','Cambridge University Press'],['artsandculture','China Great Wall Society · Google Arts & Culture'],
  ['ancient-history','Ancient History Sites'],['unesco','UNESCO'],['washington.edu','Silk Road Seattle'],['openstreetmap','© OpenStreetMap']]
export const credited=source=>({credit:credits.find(([part])=>source.includes(part))?.[1],source})
const osm={credit:'© OpenStreetMap',source:'https://www.openstreetmap.org/copyright'}
const notes=[null,['Gap between remains, course assumed','Lücke zwischen Resten, Verlauf angenommen'],['Course known only roughly, drawn from place names','Verlauf nur grob bekannt, nach Ortsangaben gezeichnet']]
const dated=year=>year<0?[`from ${-year} BCE`,`ab ${-year} v. Chr.`]:[`from ${year}`,`ab ${year}`]
const spot=(lon,lat)=>({points:Float64Array.of(lon,lat)})

// Works, passes and the lines seen from afar.
export function unpack(data){
  const works=data.works.map(([id,era,first,last,en,de,datesEn,datesDe,textEn,textDe,source],i)=>{
    const about={names:[en,de],dates:[datesEn,datesDe],text:[textEn,textDe],colour:eras[era][0],theme:credited(source)}
    return {id,era,first,last,about,name:data.names[i].length?shape(data.names[i],1e4):null,
      abouts:notes.map(note=>note?{...about,text:about.text.map((t,k)=>`${note[k]} · ${t}`)}:about)}
  })
  return {works,lines:grouped(data.lines,works,1e4),passes:data.passes.map(([rank,first,last,en,de,chinese,datesEn,datesDe,textEn,textDe,source,lon,lat])=>({rank,first,last,name:[en,de],spot:spot(lon,lat),
    about:{names:[en,de].map(n=>`${n} · ${chinese}`),dates:[datesEn,datesDe],text:[textEn,textDe],colour:ink.text,theme:credited(source)}}))}
}
// The lines of each work by kind: 0 mapped remains, 1 gap between them, 2 roughly known.
function grouped(list,works,unit){
  const out=works.map(()=>[[],[],[]])
  for(const [work,kind,points] of list)out[work][kind].push(shape(points,unit))
  return out
}
export function unpackDetail(data,works){
  // Watchtowers of Jizhou and Badaling came with Qi Jiguang.
  const since=work=>['ji','badaling'].includes(works[work].id)?1569:works[work].first
  const towers=data.towers.map(([lon,lat,work,beacon,en,de])=>({work,beacon,first:since(work),lon,lat,name:en?[en,de]:null}))
  for(const [i,ring] of data.outlines)towers[i].shape=shape(ring,1e7)
  // Neighbours together, so that only those in view are looked at.
  const cells=new Map()
  for(const t of towers){
    const key=[Math.floor(t.lon*4),Math.floor(t.lat*4),t.work].join()
    cells.has(key)?cells.get(key).push(t):cells.set(key,[t])
  }
  return {
    lines:grouped(data.lines,works,1e6),bodies:data.bodies.map(([work,ring])=>({work,shape:shape(ring,1e7)})),
    forts:data.forts.map(([work,en,de,round,ring])=>({work,round,name:en?[en,de]:null,shape:shape(ring,1e6),about:{names:en?[en,de]:['Fort or enclosure at the wall','Festung oder Anlage an der Mauer'],
      dates:works[work].about.dates,text:[`About ${round.toLocaleString('en')} m around · ${works[work].about.names[0]}`,`Etwa ${round.toLocaleString('de')} m Umfang · ${works[work].about.names[1]}`],colour:works[work].about.colour,theme:osm}})),
    towers:[...cells.values()].map(list=>{
      const points=Float64Array.from(list.flatMap(t=>[t.lon,t.lat]))
      return {work:list[0].work,first:list[0].first,list,points,centre:[(Math.floor(list[0].lon*4)+.5)/4,(Math.floor(list[0].lat*4)+.5)/4],reach:.29}
    }),
    rooms:data.rooms.map(([first,en,de,textEn,textDe,source,ring])=>{
      const outline=shape(ring,1e7)
      return {first,name:[en,de],shape:outline,spot:spot(...outline.centre),about:{names:[en,de],dates:dated(first),text:[textEn,textDe],colour:ink.text,theme:credited(source)}}
    })
  }
}
export function describe({beacon,name,work},works){
  const about=works[work].about,ming=works[work].era==='m'
  return {names:name||(beacon?['Beacon tower','Signalturm']:['Watchtower','Wachturm']),dates:about.dates,colour:about.colour,theme:osm,text:[0,1].map(de=>[
    beacon?['Beacon with smoke by day and fire by night','Gab mit Rauch am Tag und Feuer in der Nacht Alarm'][de]:ming?['Post for guards, weapons and stores on the wall','Posten für Wachen, Waffen und Vorräte auf der Mauer'][de]:'',about.names[de]
  ].filter(Boolean).join(' · '))}
}
// 2 in use during these years, 1 an older ruin, 0 not yet built.
export const visible=years=>!years||years[1]>=first
export const state=({first,last},years)=>!years||first<=years[1]&&last>=years[0]?2:first<=years[1]?1:0

const line2=(ctx,colour,width)=>{ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
// A gate tower for a pass, a square for a watchtower, a dot for a beacon.
function gate(ctx,x,y,colour,r=6){
  ctx.beginPath()
  ctx.moveTo(x-r,y+r*.8);ctx.lineTo(x-r,y-r*.1);ctx.lineTo(x-r*1.25,y-r*.1);ctx.lineTo(x-r*.55,y-r);ctx.lineTo(x+r*.55,y-r);ctx.lineTo(x+r*1.25,y-r*.1);ctx.lineTo(x+r,y-r*.1);ctx.lineTo(x+r,y+r*.8);ctx.closePath()
  line2(ctx,ink.halo,3);ctx.fillStyle=colour;ctx.fill()
  ctx.beginPath();ctx.moveTo(x-r*.35,y+r*.8);ctx.lineTo(x-r*.35,y+r*.35);ctx.arc(x,y+r*.35,r*.35,Math.PI,0);ctx.lineTo(x+r*.35,y+r*.8);ctx.closePath()
  ctx.fillStyle=ink.halo;ctx.fill()
}
function post(ctx,x,y,beacon,colour,r){
  ctx.beginPath()
  beacon?ctx.arc(x,y,r,0,2*Math.PI):ctx.rect(x-r,y-r,2*r,2*r)
  ctx.fillStyle=beacon?ink.halo:colour;ctx.fill()
  line2(ctx,beacon?colour:ink.halo,1.2)
}

export function greatWall(draw){
  const at=[0,0,0],files={}
  let shown=true,taken=[]
  // Each file loads once it is needed.
  function file(name,use){
    if(!files[name]){
      files[name]={}
      read('greatwall/'+name).then(data=>{files[name].data=use(data);draw()}).catch(()=>setTimeout(()=>delete files[name],5000))
    }
    return files[name].data
  }
  function scene(view){
    const size=view.projection.scale()*Math.PI/180
    if(!shown||size<steps.wall||!visible(view.years))return null
    const reach=Math.hypot(view.w,view.h)/2/size,wide=reach/Math.cos(55*Math.PI/180)
    if(view.lon+wide<box[0]||view.lon-wide>box[2]||view.lat+reach<box[1]||view.lat-reach>box[3])return null
    const map=file('map',unpack)
    return map&&{map,size,metre:size/111195,detail:size>=steps.detail?file('detail',data=>unpackDetail(data,map.works)):null}
  }
  function find(view,place,{points},use,edge=8){
    const [x,y,front]=(place(vectors({points},view.globe),0,at),at)
    if(front>.05&&x>-edge&&y>-edge&&x<view.w+edge&&y<view.h+edge)use(x,y)
  }
  function base(ctx,view){
    const now=scene(view)
    taken=[]
    if(!now)return
    const {map,size,metre,detail}=now,{works}=map,{place,seen,line,ring}=begin(ctx,view),lines=(detail||map).lines
    const tap=(about,where)=>tappable({marks:view.marks,theme:about.theme},about,where)
    const states=works.map(w=>state(w,view.years)),full=strength(view.alpha)
    // Pale ruins would only crowd the map from afar.
    const alpha=work=>full*(states[work]===2?1:states[work]&&size>=steps.ruins?.45:0)
    const wide=Math.min(3,1.1+Math.log2(size/7)*.24),near=metre*5.5
    ctx.save()
    ctx.lineJoin='round'
    if(detail)for(const fort of detail.forts)if(alpha(fort.work)&&fort.round*metre>24&&seen(fort.shape)){
      ctx.beginPath();ring(fort.shape)
      ctx.globalAlpha=alpha(fort.work)*.5;ctx.fillStyle=ink.floor;ctx.fill();ctx.globalAlpha=alpha(fort.work)
      line2(ctx,ink.halo,Math.min(wide,2)+1.6);line2(ctx,works[fort.work].about.colour,Math.min(wide,2)*.8)
      tap(fort.about,{lines:[fort.shape]})
    }
    // Older walls first, those in use last, and within them the Ming on top.
    const order=works.map((w,i)=>i).filter(i=>alpha(i)).sort((a,b)=>states[a]-states[b]||(works[a].era==='m')-(works[b].era==='m'))
    for(const i of order){
      const width=states[i]===2?wide:wide*.75,colour=works[i].about.colour
      ctx.globalAlpha=alpha(i)
      for(const kind of [2,1,0]){
        const parts=lines[i][kind].filter(seen)
        if(!parts.length)continue
        ctx.beginPath()
        for(const part of parts)line(part,!kind)
        if(kind){
          ctx.lineCap='butt';ctx.setLineDash(kind===2?[7,4]:[3,3])
          if(states[i]===2||size>60)line2(ctx,ink.halo,width+1);line2(ctx,colour,width)
          ctx.setLineDash([])
        }else{
          ctx.lineCap='round'
          if(states[i]===2||size>60)line2(ctx,ink.halo,Math.max(width,near)+(size>60?2:1.3))
          line2(ctx,colour,Math.max(width,near))
          if(near>4.5)line2(ctx,ink.core,near-2.6)
        }
        tap(works[i].abouts[kind],{lines:parts})
      }
    }
    ctx.lineCap='butt'
    if(detail&&size>=steps.plans){
      const bodies=detail.bodies.filter(b=>alpha(b.work)&&seen(b.shape))
      ctx.globalAlpha=full
      ctx.beginPath()
      for(const b of bodies)ring(b.shape)
      ctx.fillStyle=ink.core;ctx.fill();line2(ctx,eras.m[0],1.2)
      for(const room of detail.rooms)if((!view.years||room.first<=view.years[1])&&seen(room.shape)){
        ctx.beginPath();ring(room.shape)
        ctx.fillStyle=ink.room;ctx.fill();line2(ctx,ink.dark,1.2)
        tap(room.about,{lines:[room.shape]})
        const inner=Math.max(5,room.shape.reach*size*.3)
        find(view,place,room.spot,(x,y)=>tap(room.about,{box:[x-inner,y-inner,x+inner,y+inner]}))
      }
    }
    if(detail&&size>=steps.towers){
      const r=Math.min(3.6,1.7+size/9000)
      for(const cell of detail.towers)if(alpha(cell.work)&&(!view.years||cell.first<=view.years[1])&&seen(cell)){
        ctx.globalAlpha=alpha(cell.work)
        const v=vectors(cell,view.globe),colour=works[cell.work].about.colour
        cell.list.forEach((tower,i)=>{
          place(v,i*3,at)
          const [x,y,front]=at
          if(front<.05||x<-8||y<-8||x>view.w+8||y>view.h+8)return
          const big=tower.shape&&tower.shape.reach*size>7
          if(big){
            ctx.beginPath();ring(tower.shape)
            ctx.fillStyle=colour;ctx.fill();line2(ctx,ink.halo,1.4)
          }else post(ctx,x,y,tower.beacon,colour,r)
          if(size>=4*steps.towers){
            const half=big?Math.max(7,tower.shape.reach*size*.5):7
            tap(tower.about??=describe(tower,works),{box:[x-half,y-half,x+half,y+half]})
          }
        })
      }
    }
    // Passes are signs until their plans show.
    if(size<steps.plans*2)for(const p of map.passes){
      const now=state(p,view.years)
      if(!now||size<passSteps[p.rank]||now===1&&size<passSteps[p.rank]*3)continue
      find(view,place,p.spot,(x,y)=>{
        if(!free(taken,[x-7,y-6,x+7,y+6]))return
        ctx.globalAlpha=full*(now===2?1:.6)
        gate(ctx,x,y,p.first<0?eras.h[0]:ink.text)
        taken.push([x-9,y-8,x+9,y+8])
        tap(p.about,{box:[x-11,y-10,x+11,y+10]})
      })
    }
    ctx.restore()
  }
  // Names take the space that the map and its events leave free.
  function places(ctx,view,boxes){
    const now=scene(view)
    if(!now)return
    const {map,size,detail}=now,{place,seen}=begin(ctx,view),de=Number(language==='de')
    boxes.push(...taken)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    const label=(about,text,x,y,font,away)=>{
      ctx.font=font
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x-wide/2,y-away],[x-wide/2,y+away],[x+away-2,y],[x-away+2-wide,y]]){
        const space=[left-2,mid-7,left+wide+2,mid+7]
        if(space[0]<2||space[2]>view.w-2||space[1]<2||space[3]>view.h-2||!free(boxes,space))continue
        boxes.push(space)
        write(ctx,text,left,mid,ink.text,ink.halo)
        tappable({marks:view.marks,theme:about.theme},about,{box:space})
        return
      }
    }
    for(const p of [...map.passes].sort((a,b)=>a.rank-b.rank)){
      const now=state(p,view.years)
      if(!now||size<passSteps[p.rank]*1.4||now===1&&size<passSteps[p.rank]*3||size>=steps.plans*2)continue
      find(view,place,p.spot,(x,y)=>label(p.about,size>300?p.about.names[de]:p.name[de],x,y,`600 12px ${serif}`,15))
    }
    if(detail&&size>=named.rooms)for(const room of detail.rooms)if((!view.years||room.first<=view.years[1])&&seen(room.shape))
      find(view,place,room.spot,(x,y)=>label(room.about,room.name[de],x,y,`600 11px ${serif}`,Math.min(60,10+room.shape.reach*size*.35)))
    if(size>=named.walls){
      const own={marks:view.marks,w:view.w,h:view.h}
      const states=map.works.map(w=>state(w,view.years))
      // Walls in use come first.
      map.works.map((work,i)=>i).sort((a,b)=>states[b]-states[a]).forEach(i=>{
        const work=map.works[i],now=states[i]
        if(!now||now===1&&size<4*named.walls||work.id==='other')return
        // From afar along the calm line of the whole work, close up along the wall itself.
        const parts=size<steps.detail&&work.name?[work.name]:(detail&&size>4000?detail:map).lines[i].flat().filter(s=>s.reach*size>60)
        for(const part of parts)if(seen(part)&&writeAlong(ctx,{...own,theme:work.about.theme},boxes,trail([part],place,view.globe,size),work.about,{text:work.about.names[de],type:12,colour:work.about.colour,halo:ink.halo,gap:6}))return
      })
    }
    if(detail)for(const fort of detail.forts)if(fort.name&&fort.round*size/111195>24&&size<steps.plans*8&&state(map.works[fort.work],view.years)&&seen(fort.shape))
      find(view,place,spot(...fort.shape.centre),(x,y)=>label(fort.about,fort.name[de],x,y,`600 11px ${serif}`,12+fort.shape.reach*size*.4))
    if(detail&&size>=named.towers)for(const cell of detail.towers)if(state(map.works[cell.work],view.years)&&(!view.years||cell.first<=view.years[1])&&seen(cell)){
      const v=vectors(cell,view.globe)
      cell.list.forEach((tower,i)=>{
        if(!tower.name)return
        place(v,i*3,at)
        const [x,y]=at
        if(x>0&&y>0&&x<view.w&&y<view.h)label(tower.about??=describe(tower,map.works),tower.name[de].split(' · ')[0],x,y,`italic 600 11px ${serif}`,12+(tower.shape?tower.shape.reach*size*.5:0))
      })
    }
    ctx.restore()
  }
  // What the signs mean, drawn as on the map.
  function key(de){
    const host=Object.assign(document.createElement('div'),{className:'waterKey'}),way=ctx=>{ctx.beginPath();ctx.moveTo(1,8);ctx.lineTo(23,8)}
    for(const [names,paint] of [
      ...Object.values(eras).map(([colour,en,german])=>[[en,german],ctx=>{way(ctx);line2(ctx,colour,3.4)}]),
      [['Older wall, in ruins','Ältere Mauer, verfallen'],ctx=>{way(ctx);ctx.globalAlpha=.45;line2(ctx,eras.h[0],2.6)}],
      [['Gap between remains','Lücke zwischen Resten'],ctx=>{way(ctx);ctx.setLineDash([2.5,3.5]);line2(ctx,eras.m[0],2.2)}],
      [['Course only roughly known','Verlauf nur grob bekannt'],ctx=>{way(ctx);ctx.setLineDash([6,5]);line2(ctx,eras.s[0],2.2)}],
      [['Pass or fort','Pass oder Festung'],ctx=>gate(ctx,12,8.5,ink.text)],[['Watchtower','Wachturm'],ctx=>post(ctx,12,8,0,eras.m[0],3.4)],[['Beacon tower','Signalturm'],ctx=>post(ctx,12,8,1,eras.m[0],3.2)]
    ]){
      const item=document.createElement('span'),canvas=Object.assign(document.createElement('canvas'),{width:72,height:48}),ctx=canvas.getContext('2d')
      ctx.scale(3,3)
      paint(ctx)
      item.append(canvas,names[de])
      host.append(item)
    }
    return host
  }
  function controls(host,api,{id,box:area=[-180,-90,180,90],span=[-Infinity,Infinity]}){
    // Maps of the wider region offer the wall too, those of the whole world do not.
    if(id!=='greatwall'&&(span[0]>1644||span[1]<first||area[0]>108||area[2]<112||area[1]>38||area[3]<41||area[2]-area[0]>150))return
    const de=Number(language==='de'),list=Object.assign(document.createElement('div'),{className:'campaigns'})
    const button=(text,run)=>{
      const b=Object.assign(document.createElement('button'),{textContent:text,onclick:run})
      list.append(b)
      return b
    }
    const turn=on=>{shown=on;toggle.setAttribute('aria-pressed',on);draw()}
    const toggle=button(de?'Anzeigen':'Show',()=>turn(!shown))
    toggle.setAttribute('aria-pressed',shown)
    if(id==='greatwall')for(const [,en,german,from,to] of Object.values(eras))button([en,german][de],()=>{turn(true);api.setYears(from,to);api.camera(108,40,5)})
    for(const [names,lon,lat,zoom,year] of views){
      if(year&&id!=='greatwall'&&(year<span[0]||year>span[1]))continue
      button(names[de],()=>{
        turn(true)
        const now=api.years()
        // Years that do not show the place give way to its own.
        if(year&&now&&(now[1]<year||now[0]>(year<0?220:1644)))year<0?api.setYears(-121,220):api.setYears(1368,1644)
        api.camera(lon,lat,zoom)
      })
    }
    host.append(Object.assign(document.createElement('div'),{className:'atlasHeading',textContent:['Great Wall of China','Chinesische Mauer'][de]}),list,key(de))
  }
  return {base,places,controls}
}
