import {begin,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'

// Hadrian's Wall with its ditch, Vallum, forts, milecastles and turrets, drawn over whichever historical map shows
// its time. scripts/hadrian.py builds the files from surveys. The Wall shows the state of the last visible year.
const first=122,last=410,oldest=72,box=[-3.6,54.6,-1.35,55.2],serif='Georgia,"Times New Roman",serif'
// Screen pixels per degree from which each part shows, and from which the names do.
const steps={wall:12,forts:260,works:900,castles:1100,turrets:3000,detail:14000},named={wall:400,forts:900,castles:5200,turrets:16000,rooms:130000}
const ink={stone:'#4b382b',core:'#f1e3c6',turf:'#59702c',grass:'#c6d08c',bank:'#a87b3d',ditch:'#5d7a72',fort:'#a3321f',floor:'#f3d9b8',room:'#dfab7d',camp:'#7a5a94',water:'#0073c4',text:'#5c2116',halo:'#fbf5e4',paper:'#fff'}
const wallGIS={credit:'WallGIS · Newcastle University (CC BY 4.0)',source:'https://doi.org/10.5284/1100071'}
const heritage=entry=>({credit:'Historic England',source:entry?'https://historicengland.org.uk/listing/the-list/list-entry/'+entry:'https://historicengland.org.uk/research/results/aerial-archaeology-mapping-explorer/'})
// Where the buttons lead: name, place and zoom.
const views=[
  [['Whole Wall','Ganzer Wall'],-2.33,54.98,110],[['Housesteads','Housesteads'],-2.3302,55.0133,34000],[['Chesters','Chesters'],-2.1392,55.0258,34000],
  [['Birdoswald','Birdoswald'],-2.6024,54.9894,34000],[['Vindolanda','Vindolanda'],-2.3606,54.9911,38000],[['Corbridge','Corbridge'],-2.029,54.9784,34000],
  [['South Shields','South Shields'],-1.4309,55.0045,34000],[['Crags and gaps','Felskante'],-2.375,55.003,4200]
]
const words={
  stone:{names:["Hadrian's Wall","Hadrianswall"],dates:['122 to about 410','122 bis um 410'],text:[
    '73 miles long, up to 4.6 m high and 2.4 to 3 m wide · A milecastle every Roman mile with two turrets between them',
    '117 km lang, bis 4,6 m hoch und 2,4 bis 3 m breit · Alle römische Meile ein Meilenkastell, dazwischen zwei Türme']},
  turf:{names:["Hadrian's Wall, Turf Wall",'Hadrianswall, Rasensodenwall'],dates:['122 to about 160','122 bis um 160'],text:[
    'West of the Irthing the Wall was first built of turf, 6 m wide · Replaced in stone, beside Birdoswald in the 130s and further west later in the century',
    'Westlich des Irthing bestand der Wall zuerst aus Rasensoden, 6 m breit · Durch eine Mauer ersetzt, bei Birdoswald in den 130er Jahren, weiter westlich später im Jahrhundert']},
  ditch:{names:['Ditch of the Wall','Wallgraben'],dates:['122 to about 410','122 bis um 410'],text:[
    'About 8 to 12 m wide and up to 3 m deep on the north side · Left out where the crags protect the Wall',
    'Etwa 8 bis 12 m breit und bis 3 m tief auf der Nordseite · Fehlt dort, wo Felsen den Wall schützen']},
  vallum:{names:['Vallum','Vallum'],dates:['from about 124','ab etwa 124'],text:[
    'Ditch between two mounds, about 35 m wide in all · Closed off the military zone south of the Wall, with crossings at the forts',
    'Graben zwischen zwei Dämmen, insgesamt etwa 35 m breit · Schloss die Militärzone südlich des Walls ab, mit Übergängen an den Kastellen']},
  water:{names:['Aqueduct of Great Chesters','Aquädukt von Great Chesters'],dates:['from about 128','ab etwa 128'],text:['Open channel that wound along the slopes north of the Wall to the fort','Offener Kanal, der sich nördlich des Walls an den Hängen entlang zum Kastell wand']}
}
for(const about of Object.values(words))about.colour=ink.stone
const states={Restored:['Remains on display','Reste zu besichtigen'],'Near Intact':['Well preserved','Gut erhalten'],Damaged:['Partly preserved','Teilweise erhalten'],
  Destroyed:['Nothing remains','Nichts erhalten'],'By Record':['Known from an excavation','Aus einer Grabung bekannt'],'Not known':['Nothing visible','Nichts sichtbar']}
const unsure=['Position assumed from the spacing, not confirmed','Lage nach den Abständen angenommen, nicht bestätigt']
const local=(n,de)=>n.toLocaleString(de?'de':'en')
const years=(from,to)=>[`${from===first?'':'about '}${from} to about ${to}`,`${from===first?'':'um '}${from} bis um ${to}`]

// The card of a milecastle or turret.
export function describe([name,known,sure,state,height,size,from,to],turret){
  const named=!/^\d/.test(name),built=name.replace(/ ?(TW|SW|I+)$/,''),turf=/TW$/.test(name)
  const kind=named?[/Tower$/.test(name)?'':'Tower at ',/Tower$/.test(name)?'':'Turm am ']:turret?['Turret ','Turm ']:['Milecastle ','Meilenkastell ']
  return {names:kind.map(k=>k+built+(known&&known!==name&&!named?` · ${known}`:'')),dates:years(from,to),colour:ink.fort,theme:wallGIS,text:[0,1].map(de=>[
    turf&&['On the Turf Wall','Am Rasensodenwall'][de],
    size.length&&`${local(size[0],de)} × ${local(size[1],de)} m ${size[2]?['inside','innen'][de]:['outside','außen'][de]}`,
    height&&(de?`Mauern bis ${local(height,de)} m hoch erhalten`:`Walls stand up to ${height} m high`),
    sure?states[state]?.[de]:unsure[de]
  ].filter(Boolean).join(' · '))}
}
const middle=numbers=>({points:Float64Array.from(numbers,n=>n/1e7)})
export function unpack(data){
  const line=l=>shape(l,1e7)
  const small=(row,turret)=>({name:row[0].replace(/ ?(TW|SW|I+)$/,''),sure:row[2],first:row[6],last:row[7],spot:middle(row[8]),shape:line(row[9]),about:describe(row,turret)})
  return {
    curtain:data.curtain.map(([turf,first,last,l])=>({turf,first,last,shape:line(l)})),
    ditch:data.ditch.map(([first,last,l])=>({first,last,shape:line(l)})),vallum:data.vallum.map(([first,last,l])=>({first,last,shape:line(l)})),
    forts:data.forts.map(([name,latin,first,until,about,size,text,link,rings,since])=>{
      const shapes=rings.map(line)
      return {name,first,last,until,since,shapes,spot:{points:Float64Array.from(shapes[0].centre)},about:{names:Array(2).fill(name===latin?name:`${name} · ${latin}`),colour:ink.fort,
        dates:[`from ${about?'about ':''}${first}`,`ab ${about?'etwa ':''}${first}`],text:text.map(t=>size?`${t} · ${size}`:t),theme:link?{credit:'English Heritage',source:link}:wallGIS}}
    }),
    castles:data.castles.map(row=>small(row,false)),turrets:data.turrets.map(row=>small(row,true)),
    coast:data.coast.map(([tower,number,place,entry,at])=>({name:number,sure:1,first,last:160,tower,spot:middle(at),about:{
      names:[`${tower?'Tower':'Milefortlet'} ${number} · ${place}`,`${tower?'Turm':'Kleinkastell'} ${number} · ${place}`],dates:['2nd century','2. Jahrhundert'],colour:ink.fort,theme:heritage(entry),
      text:['Part of the chain that continued the Wall down the Cumbrian coast','Teil der Kette, die den Wall an der Küste Cumbrias fortsetzte']}}))
  }
}
export function unpackDetail({earth,camps,water,rooms},forts){
  const line=l=>shape(l,1e7)
  return {earth:earth.map(list=>list.map(line)),water:water.map(line),
    camps:camps.map(([name,entry,rings])=>({shapes:rings.map(line),about:{names:[name?`Roman camp · ${name}`:'Roman camp',name?`Römisches Lager · ${name}`:'Römisches Lager'],dates:['Roman, year unknown','Römisch, Jahr unbekannt'],
      text:['Ditch and bank of a temporary or practice camp','Graben und Erdwall eines Marsch- oder Übungslagers'],colour:ink.camp,theme:heritage(entry)}})),
    rooms:rooms.map(([fort,en,de,first,at,text])=>{
      const room=line(at),whole=at.length>2
      return {first,whole,names:[en,de],shape:room,spot:{points:Float64Array.from(room.centre)},about:{names:[`${en} · ${forts[fort].name}`,`${de} · ${forts[fort].name}`],
        dates:[`from about ${first}`,`ab etwa ${first}`],text,colour:ink.fort,theme:forts[fort].about.theme}}
    })}
}
// The year whose state shows, or nothing before the first fort and after the end of Roman rule.
export const yearOf=years=>!years?last:years[0]>last||years[1]<oldest?null:Math.min(last,years[1])
// The country maps have a simple line of the Wall. It gives way while this layer draws the real course.
export const covers=({centre:[lon,lat]},years)=>lon>box[0]&&lon<box[2]&&lat>box[1]&&lat<box[3]&&yearOf(years)>=first
// The Roman map marks the same forts by these names.
export const latin=new Set(['Arbeia','Segedunum','Pons Aeli','Condercum','Vindovala','Onnum','Cilurnum','Brocolitia','Vercovicium','Vindolanda','Aesica','Magnis','Banna','Camboglanna','Uxelodunum','Aballava','Congavata','Maia','Coriosopitum'])
export const standing=(item,year)=>item.first<=year&&(item.last>year||item.last===last)

// A line moved sideways on the screen, for the two mounds of the Vallum.
function beside(line,by){
  const out=[]
  for(let i=0;i<line.length;i++){
    if(!line[i]){out.push(null);continue}
    const a=line[i-1]||line[i],b=line[i+1]||line[i],dx=b[0]-a[0],dy=b[1]-a[1],far=Math.hypot(dx,dy)||1
    out.push([line[i][0]-dy/far*by,line[i][1]+dx/far*by])
  }
  return out
}
function trace(ctx,line){
  let open=false
  for(const p of line){
    if(!p)open=false
    else if(open)ctx.lineTo(p[0],p[1])
    else{ctx.moveTo(p[0],p[1]);open=true}
  }
}
function stroke(ctx,colour,width){ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
function curtain(ctx,turf,wide){
  stroke(ctx,turf?ink.turf:ink.stone,wide+2)
  if(wide>1.2)stroke(ctx,turf?ink.grass:ink.core,wide)
}
// Signs from afar: a fort with its four gates, a small square for a milecastle, a dot for a turret. Hollow where only assumed.
function sign(ctx,x,y,kind,sure=1){
  const r=kind===2?6:kind?3.6:2.6
  ctx.beginPath()
  if(kind)ctx.roundRect(x-r,y-r,2*r,2*r,kind===2?2:.8)
  else ctx.arc(x,y,r,0,2*Math.PI)
  ctx.fillStyle=sure?ink.fort:ink.paper;ctx.fill()
  stroke(ctx,sure?ink.paper:ink.fort,1.3)
  if(kind!==2)return
  ctx.beginPath();ctx.moveTo(x-r+1.5,y);ctx.lineTo(x+r-1.5,y);ctx.moveTo(x,y-r+1.5);ctx.lineTo(x,y+r-1.5)
  stroke(ctx,ink.paper,1.4)
}

export function hadriansWall(draw){
  const at=[0,0,0],files={}
  let shown=true,taken=[]
  // Each file loads once it is needed.
  function file(name,use){
    if(!files[name]){
      files[name]={}
      read('hadrian/'+name).then(data=>{files[name].data=use(data);draw()}).catch(()=>setTimeout(()=>delete files[name],5000))
    }
    return files[name].data
  }
  function scene(view){
    const size=view.projection.scale()*Math.PI/180,year=yearOf(view.years)
    if(!shown||!year||size<steps.wall)return null
    const reach=Math.hypot(view.w,view.h)/2/size,wide=reach/Math.cos(55*Math.PI/180)
    if(view.lon+wide<box[0]||view.lon-wide>box[2]||view.lat+reach<box[1]||view.lat-reach>box[3])return null
    const map=file('map',unpack)
    return map&&{map,size,year,metre:size/111195,detail:size>=steps.detail?file('detail',data=>unpackDetail(data,map.forts)):null}
  }
  function spot(view,place,{points},use,edge=8){
    const [x,y,front]=(place(vectors({points},view.globe),0,at),at)
    if(front>.05&&x>-edge&&y>-edge&&x<view.w+edge&&y<view.h+edge)use(x,y)
  }
  // Milecastles and turrets become outlines once they are large enough.
  const outlined=(item,metre)=>item.shape&&metre*(item.shape.reach*111195)>14
  const marks=({map,size,year})=>[...size>=steps.castles?[...map.castles,...map.coast.filter(c=>!c.tower)].map(c=>[c,1]):[],
    ...size>=steps.turrets?[...map.turrets,...map.coast.filter(c=>c.tower)].map(t=>[t,0]):[]].filter(([item])=>standing(item,year))
  function base(ctx,view){
    const now=scene(view)
    taken=[]
    if(!now)return
    const {map,size,year,metre,detail}=now,{place,seen,ring}=begin(ctx,view),tap=(about,where)=>tappable({marks:view.marks,theme:about.theme||wallGIS},about,where)
    const lines=(list,test=()=>true)=>list.filter(item=>standing(item,year)&&test(item)&&seen(item.shape)).map(item=>[item,trail([item.shape],place,view.globe,size)])
    const rings=list=>{ctx.beginPath();for(const item of list)if(seen(item))ring(item)}
    // The army moved north to the Antonine Wall for these years.
    const empty=view.years&&view.years[0]>=142&&view.years[1]<=158,full=strength(view.alpha)*(empty ? .5 : 1)
    ctx.save()
    ctx.globalAlpha=full
    ctx.lineJoin='round';ctx.lineCap='butt';ctx.setLineDash([])
    if(size>=steps.works){
      const vallum=lines(map.vallum),ditch=lines(map.ditch),apart=15*metre
      ctx.beginPath()
      if(apart>2.6){
        for(const [,line] of vallum){trace(ctx,beside(line,apart));trace(ctx,beside(line,-apart))}
        ctx.globalAlpha=full*(detail ? .3 : .75)
        stroke(ctx,ink.bank,Math.max(1.3,6*metre))
        ctx.beginPath()
        for(const [,line] of vallum)trace(ctx,line)
        stroke(ctx,ink.ditch,Math.max(1.3,6*metre))
      }else{
        for(const [,line] of vallum)trace(ctx,line)
        ctx.globalAlpha=full*.85
        stroke(ctx,ink.halo,3.6);stroke(ctx,ink.bank,1.6)
      }
      if(vallum.length)tap(words.vallum,{lines:vallum.map(([v])=>v.shape)})
      if(9*metre>.35){
        ctx.beginPath()
        for(const [,line] of ditch)trace(ctx,line)
        ctx.globalAlpha=full*(detail ? .3 : .7)
        stroke(ctx,ink.ditch,Math.max(1.2,9*metre))
        if(ditch.length)tap(words.ditch,{lines:ditch.map(([d])=>d.shape)})
      }
      ctx.globalAlpha=full
    }
    if(detail){
      for(const [i,colour] of [ink.bank,ink.ditch].entries()){
        rings(detail.earth[i])
        ctx.globalAlpha=full*.5;ctx.fillStyle=colour;ctx.fill('evenodd')
      }
      ctx.globalAlpha=full*.7
      const camps=detail.camps.filter(c=>c.shapes.some(seen))
      rings(camps.flatMap(c=>c.shapes));ctx.fillStyle=ink.camp;ctx.fill('evenodd');stroke(ctx,ink.camp,.8)
      for(const c of camps)tap(c.about,{lines:c.shapes})
      rings(detail.water);stroke(ctx,ink.water,1.4)
      const water=detail.water.filter(seen)
      if(water.length)tap(words.water,{lines:water})
      ctx.globalAlpha=full
    }
    // The ground of the forts lies below the Wall, which ends at them.
    const forts=map.forts.filter(f=>standing(f,year)),plan=130*metre>16
    if(plan)for(const f of forts)if((year<f.until||f.until===last)&&f.shapes.some(seen)){
      ctx.beginPath()
      f.shapes.forEach((s,i)=>{if(f.since[i]<=year)ring(s)})
      ctx.globalAlpha=full*.55;ctx.fillStyle=ink.floor;ctx.fill();ctx.globalAlpha=full
      stroke(ctx,ink.stone,Math.max(1.6,2*metre)+1.6);stroke(ctx,ink.core,Math.max(.8,2*metre))
      tap(f.about,{lines:f.shapes})
    }
    if(detail){
      const rooms=detail.rooms.filter(r=>r.whole&&r.first<=year&&seen(r.shape))
      rings(detail.earth[3]);ctx.globalAlpha=full*.6;ctx.fillStyle=ink.core;ctx.fill('evenodd')
      rings(rooms.map(r=>r.shape));ctx.globalAlpha=full*.7;ctx.fillStyle=ink.room;ctx.fill();stroke(ctx,ink.stone,1);ctx.globalAlpha=full
      if(year>=124){rings(detail.earth[2]);ctx.fillStyle=ink.stone;ctx.fill('evenodd');if(metre<1.5)stroke(ctx,ink.stone,.5)}
      for(const r of rooms){
        tap(r.about,{lines:[r.shape]})
        const inner=r.shape.reach*size*.3
        spot(view,place,r.spot,(x,y)=>tap(r.about,{box:[x-inner,y-inner,x+inner,y+inner]}))
      }
    }
    for(const turf of [1,0]){
      const wall=lines(map.curtain,c=>c.turf===turf)
      if(!wall.length)continue
      ctx.beginPath()
      for(const [,line] of wall)trace(ctx,line)
      if(size>=300)stroke(ctx,ink.halo,Math.min(2.2,.8+size/2500)+4.6)
      curtain(ctx,turf,size<300?.4:Math.max(Math.min(2.2,.8+size/2500),(turf?6:2.7)*metre))
      tap(turf?words.turf:words.stone,{lines:wall.map(([w])=>w.shape)})
    }
    if(!plan&&size>=steps.forts)for(const f of forts)spot(view,place,f.spot,(x,y)=>{
      if(!free(taken,[x-4,y-4,x+4,y+4]))return
      sign(ctx,x,y,2)
      taken.push([x-7,y-7,x+7,y+7])
      tap(f.about,{box:[x-9,y-9,x+9,y+9]})
    })
    for(const [item,kind] of marks(now)){
      if(outlined(item,metre)){
        if(!seen(item.shape))continue
        ctx.beginPath();ring(item.shape)
        ctx.globalAlpha=full*(item.sure ? .8 : .35);ctx.fillStyle=ink.floor;ctx.fill();ctx.globalAlpha=full
        if(!item.sure)ctx.setLineDash([5,4])
        stroke(ctx,item.sure?ink.stone:ink.fort,item.sure?Math.max(1.4,(kind?2.4:1)*metre):1.2)
        ctx.setLineDash([])
        tap(item.about,{lines:[item.shape]})
      }
      spot(view,place,item.spot,(x,y)=>{
        if(!outlined(item,metre)){
          if(!free(taken,[x-1.5,y-1.5,x+1.5,y+1.5]))return
          sign(ctx,x,y,kind,item.sure)
          taken.push([x-4,y-4,x+4,y+4])
        }
        tap(item.about,{box:[x-7,y-7,x+7,y+7]})
      })
    }
    ctx.restore()
  }
  // Names take the space that the map and its events leave free.
  function places(ctx,view,boxes){
    const now=scene(view)
    if(!now)return
    const {map,size,year,metre,detail}=now,{place,seen}=begin(ctx,view),de=Number(language==='de')
    boxes.push(...taken)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    const label=(item,text,font,away,over)=>spot(view,place,item.spot,(x,y)=>{
      ctx.font=font
      const wide=ctx.measureText(text).width
      for(const [left,mid] of over?[[x-wide/2,y],[x-wide/2,y-14],[x-wide/2,y+14]]:[[x-wide/2,y-away],[x-wide/2,y+away],[x+away-2,y],[x-away+2-wide,y]]){
        const space=[left-2,mid-7,left+wide+2,mid+7]
        if(space[0]<2||space[2]>view.w-2||space[1]<2||space[3]>view.h-2||!free(boxes,space))continue
        boxes.push(space)
        write(ctx,text,left,mid,ink.text,ink.halo)
        tappable({marks:view.marks,theme:item.about.theme},item.about,{box:space})
        return
      }
    })
    if(size>=named.forts)for(const f of map.forts)if(standing(f,year)){
      const high=130*metre>16?f.shapes[0].reach*size*.4:0
      if(high<view.h*.45)label(f,size>=2600?f.about.names[de]:f.name,`600 12px ${serif}`,14+high)
    }
    if(detail&&size>=named.rooms)for(const r of detail.rooms)if(r.first<=year)label(r,r.names[de],`600 11px ${serif}`,0,true)
    if(size>=named.wall){
      const own={marks:view.marks,theme:wallGIS,w:view.w,h:view.h},line=(list,about,text)=>{
        const parts=list.filter(item=>standing(item,year)&&seen(item.shape)).map(item=>item.shape)
        if(parts.length)writeAlong(ctx,own,boxes,trail(parts,place,view.globe,size),about,{text,type:12,colour:ink.text,halo:ink.halo})
      }
      line(map.curtain.filter(c=>!c.turf),words.stone,words.stone.names[de])
      line(map.curtain.filter(c=>c.turf),words.turf,['Turf Wall','Rasensodenwall'][de])
      if(15*metre>2)line(map.vallum,words.vallum,'Vallum')
    }
    for(const [item,kind] of marks(now))if(size>=(kind?named.castles:named.turrets)){
      const high=outlined(item,metre)?item.shape.reach*size*.7:0
      if(high<view.h*.45)label(item,size>=named.turrets?item.about.names[de]:item.name,`italic 600 11px ${serif}`,12+high)
    }
    ctx.restore()
  }
  // What the signs mean, drawn as on the map.
  function key(de){
    const host=Object.assign(document.createElement('div'),{className:'waterKey'}),way=(ctx,y=8)=>{ctx.beginPath();ctx.moveTo(1,y);ctx.lineTo(23,y)}
    for(const [names,paint] of [
      [['Stone wall','Mauer'],ctx=>{way(ctx);curtain(ctx,0,2.2)}],[['Turf Wall','Rasensodenwall'],ctx=>{way(ctx);curtain(ctx,1,2.2)}],
      [['Ditch','Graben'],ctx=>{way(ctx);stroke(ctx,ink.ditch,3)}],[['Vallum','Vallum'],ctx=>{for(const y of [3,8,13]){way(ctx,y);stroke(ctx,y===8?ink.ditch:ink.bank,2)}}],
      [['Fort','Kastell'],ctx=>sign(ctx,12,8,2)],[['Milecastle','Meilenkastell'],ctx=>sign(ctx,12,8,1)],[['Turret','Turm'],ctx=>sign(ctx,12,8,0)],
      [['Position assumed','Lage angenommen'],ctx=>{sign(ctx,7,8,1,0);sign(ctx,17,8,0,0)}],[['Roman camp, close up','Römisches Lager, von Nahem'],ctx=>{ctx.beginPath();ctx.roundRect(5,2,14,12,3);stroke(ctx,ink.camp,2)}]
    ]){
      const item=document.createElement('span'),canvas=Object.assign(document.createElement('canvas'),{width:72,height:48}),ctx=canvas.getContext('2d')
      ctx.scale(3,3)
      paint(ctx)
      item.append(canvas,names[de])
      host.append(item)
    }
    return host
  }
  function controls(host,api,{box:area=[-180,-90,180,90],span=[-Infinity,Infinity]}){
    if(span[0]>last||span[1]<first||area[0]>-3||area[2]<-1.5||area[1]>54.9||area[3]<55)return
    const de=Number(language==='de'),list=Object.assign(document.createElement('div'),{className:'campaigns'})
    const button=(text,run)=>{
      const b=Object.assign(document.createElement('button'),{textContent:text,onclick:run})
      list.append(b)
      return b
    }
    const turn=on=>{shown=on;toggle.setAttribute('aria-pressed',on);draw()}
    const toggle=button(de?'Anzeigen':'Show',()=>turn(!shown))
    toggle.setAttribute('aria-pressed',shown)
    for(const [names,lon,lat,zoom] of views)button(names[de],()=>{
      turn(true)
      const now=api.years()
      if(now&&(now[1]<first||now[0]>last))api.setYears(Math.max(200,span[0]),Math.min(300,span[1]))
      api.camera(lon,lat,zoom)
    })
    host.append(Object.assign(document.createElement('div'),{className:'atlasHeading',textContent:words.stone.names[de]}),list,key(de))
  }
  return {base,places,controls}
}
