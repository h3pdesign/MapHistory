import {begin,course,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'
import {joined} from './joinRoads.js'

// The roads of Europe and the Roman world, and those of East Asia in a file of their own, one network for all historical maps. Each map shows the roads of its
// last 200 visible years, those of map.json only with view.europeRoads, those of east.json unless view.noRoads is set. The colour tells the period, the style of the line how well the course is known.
// scripts/roads.py builds the files in public/roads and describes them, scripts/roads_east.py builds east.json.
const REACH=200,LONG=1500
// Screen pixels per degree from which roads of each rank, the exact courses, and the registered remains show.
const steps=[0,14,45,130],close=55,closest=400,cased=700
// Smaller roads fade in over a stretch of the zoom, so that none springs up at once.
export const clearness=(rank,size)=>rank?Math.max(0,Math.min(1,(size/steps[rank]-1)/.7)):1
// The width of a main road: a hairline on the globe, from the size `cased` on a band with two dark edges, as on old road maps.
export const widthAt=size=>Math.max(.6,Math.min(5,.65+.46*Math.max(0,Math.log2(size/6))))
// The roads of Viabundus lie so close in Germany and the Netherlands that they stay somewhat faint from afar.
const dense=item=>item.card?.[2]===1
const serif='Georgia,"Times New Roman",serif'
export const ink={p:'#4f6f2f',r:'#8c2f1c',m:'#8a4513',c:'#36415c',late:'#6e5442',kept:'#6a3a1c',ferry:'#3b6b85',remains:'#1f6b45',halo:'#fbf5e4'}
const eras={
  p:[['Prehistoric track','Vorgeschichtlicher Weg'],[-1700,-1500]],r:[['Roman road','Römerstraße'],[100,300]],
  m:[['Medieval or early modern road','Straße des Mittelalters oder der frühen Neuzeit'],[1350,1500]],c:[['Post road or highway','Poststraße oder Chaussee'],[1780,1840]]
}
const short={p:['Prehistoric','Vorgeschichte'],r:['Roman','Römisch'],m:['Medieval and later','Mittelalter und später'],c:['Post roads, highways','Poststraßen, Chausseen']}
const courses={
  1:['Course certain','Verlauf gesichert'],2:['Course roughly known','Verlauf ungefähr bekannt'],
  3:['Course only presumed','Verlauf nur vermutet'],4:['Ferry','Fähre']
}
// When the sources recorded their roads. The French post roads have years of their own.
const recorded={1:['1350–1650','1350–1650'],2:['about 1360–1430','um 1360–1430'],3:['1546','1546'],5:['Roman','Römisch']}
const unknown=['State today not recorded in the source','Heutiger Zustand in der Quelle nicht angegeben']
const states=[
  ['Still visible as an earthwork or structure when it was recorded','Bei der Aufnahme noch als Erdwerk oder Bauwerk sichtbar'],
  ['Levelled, seen only as traces in crops or soil','Eingeebnet, nur noch als Spur in Bewuchs oder Boden erkennbar'],
  ['Recorded monument','Erfasstes Denkmal'],
  ['Not damaged when it was recorded','Bei der Aufnahme nicht beschädigt'],
  ['Slightly damaged','Gering beschädigt'],
  ['Damaged','Beschädigt'],
  ['Severely damaged','Stark beschädigt'],
  ['Destroyed','Zerstört'],
  ['State not recorded','Zustand nicht erfasst']
]
// Of these nothing can be seen above the ground.
const gone=state=>state===1||state===7
// The registers and the part of the map that each belongs to: west, south, east, north.
const areas={remains:[-11,49,2,56],sweden:[10,55,25,70]}
const project='https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#roads-of-europe'
const registers={
  h:id=>({credit:'Historic England',source:id?'https://www.heritagegateway.org.uk/Gateway/Results_Single.aspx?uid='+id+'&resourceID=19191':project}),
  l:id=>({credit:'Historic England',source:'https://historicengland.org.uk/listing/the-list/list-entry/'+id}),
  i:id=>({credit:'National Monuments Service',source:'https://heritagedata.maps.arcgis.com/apps/webappviewer/index.html?id=0c9eb9575b544081b0d296436d8f60f8&query=18a4b61b268-layer-9%2CSMRS%2C'+id}),
  s:id=>({credit:'Riksantikvarieämbetet',source:'https://pub.raa.se/visa/objekt/lamning/'+uuid(id)})
}
const uuid=id=>[...atob(id.replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/,'$1-$2-$3-$4-')
const both=text=>Array.isArray(text)?text:[text,text]
const since=y=>y<0?[`from ${-y} BCE`,`ab ${-y} v. Chr.`]:[`from ${y} CE`,`ab ${y} n. Chr.`]
const overlap=(first,last,years)=>first<=years[1]&&last>=years[0]

// The years whose roads a view shows, or nothing where a view of all maps covers most of history.
// Years in which a source ends, not its roads. Until 1950 these roads stay on the map in a brown of their own.
const ends={m:[1850],c:[1860]}
const lasting=item=>ends[item.period]?.includes(item.last)?1950:item.last
const reach={p:[-3807,900],r:[-312,1500],m:[900,1850],c:[1632,1950]}
export function window(years,theme){
  if(!years)return theme?.year===undefined?null:[theme.year,theme.year]
  if(years[1]-years[0]>LONG&&!theme?.id)return null
  // The timeline can reach beyond the time of a map.
  const last=Math.max(years[0],Math.min(years[1],theme?.span?.[1]??years[1]))
  return [Math.max(years[0],last-REACH),last]
}
// Whether any road shows in these years.
export function visible(years,theme){
  const shown=window(years,theme)
  return Boolean(shown)&&shown[0]<=1950&&shown[1]>=reach.p[0]
}
export function unpack({about,roads},unit){
  return roads.map(row=>({period:row[0],rank:row[1],course:row[2],first:row[3],last:row[4],card:about[row[5]],...shape(row.slice(6),unit)}))
}
// What the card says about one stretch of road.
export function describe({period,course:known,first,last,card:[name,words,by,date]},sources,kept){
  const text=both(words),names=name?both(name):known===4?courses[4]:eras[period][0]
  const dates=by===4?[`Listed ${first}–${last}`,`Verzeichnet ${first}–${last}`]:by?recorded[by]:date===''?['2nd century CE','2. Jahrhundert n. Chr.']:since(date)
  return {
    names,dates,colour:known===4?ink.ferry:kept?ink.kept:ink[period],
    text:[0,1].map(de=>[text[de],known<4&&by!==4&&courses[known][de],(kept||period==='r'&&last>500)&&['Later use not proven','Spätere Nutzung nicht belegt'][de],unknown[de]].filter(Boolean).join(' · ')),
    theme:{credit:sources[by][0],source:sources[by][1]}
  }
}
export function remain({kinds},[kind,state,first,last,words,id]){
  const [en,de,register]=kinds[kind],named=register==='l',dated=first||last,y=n=>Math.abs(n)
  const span=de=>first<0&&last<=0?`${y(first)}–${y(last)} ${de?'v. Chr.':'BCE'}`:first<0?`${y(first)} ${de?'v. Chr.':'BCE'} – ${last} ${de?'n. Chr.':'CE'}`:`${first}–${last}`
  return {
    names:named?[words,words]:[en,de],dates:dated?[span(0),span(1)]:['Date unknown','Zeit unbekannt'],colour:ink.remains,
    text:[0,1].map(de=>[states[state][de],named?[en,de][de]:words&&(de&&register!=='s'?'Eintrag (englisch): ':'')+words].filter(Boolean).join(' · ')),
    theme:registers[register](id)
  }
}

export function roads(draw){
  let map,key='',town,chosen=[],named=[],note=null
  const maps={}
  const remains=[],asked=new Set(),cells=new Map(),at=[0,0,0]
  function fetch(file,use){
    if(asked.has(file))return
    asked.add(file)
    read('roads/'+file).then(data=>{use(data);draw()}).catch(()=>setTimeout(()=>asked.delete(file),5000))
  }
  function start(data){
    const about=([period,first,last,en,de,words,who,link,stops],extra)=>({
      names:[en,de],dates:first===last?since(first):[0,1].map(i=>first<0?since(first)[i]:`${first}–${last}`),colour:ink[period],theme:{credit:who,source:link},
      text:[0,1].map(i=>[...words.map(w=>w[i]),stops?.join(' – '),extra?.[i]].filter(Boolean).join(' · '))
    })
    const map={
      sources:data.sources,lines:unpack(data,1000),
      cells:data.cells.map(([x,y])=>({file:x+'_'+y,box:course([[x,y],[x+10,y+10]])})),
      named:data.named.map(row=>{
        const lines=row[9].map(l=>({period:row[0],rank:0,course:l[0],...shape(l,1000,1)}))
        return {first:row[1],last:row[2],lines,about:about(row,lines.some(l=>l.course===3)&&['Dashed: straight lines between known places, not the real course','Gestrichelt: gerade Linien zwischen bekannten Orten, nicht der wirkliche Verlauf'])}
      }),
      marks:data.marks.map(row=>({first:row[1],last:row[2],points:[row[8]/1000,row[9]/1000],about:about(row.slice(0,8))}))
    }
    // Roman roads with a name, such as the Via Appia, count as one road each.
    const known=new Map()
    for(const item of map.lines){
      const [name]=item.card
      if(typeof name!=='string'||!name)continue
      if(!known.has(name))known.set(name,{first:item.first,last:item.last,own:[],about:{names:[name,name],dates:eras.r[0],colour:ink.r,text:courses[2],theme:{credit:map.sources[0][0],source:map.sources[0][1]}}})
      const road=known.get(name)
      road.own.push(item);road.first=Math.min(road.first,item.first)
    }
    map.roman=[...known.values()]
    return map
  }
  const pick=item=>item.about??=Object.assign(describe(item,map.sources),{item})
  const pickKept=item=>item.later??=Object.assign(describe(item,map.sources,true),{item})
  // Says in the panel why no road shows, or that those on the map were recorded for earlier years.
  function tell(view,found){
    if(!note||!view.europeRoads||view.lon>95)return
    const german=language==='de',years=window(view.years,view.theme),name=y=>y<0?-y+(german?' v. Chr.':' BCE'):y
    const none=()=>(german?'Hier sind keine Straßen verzeichnet für ':'No roads on record here for ')+(years[0]===years[1]?name(years[0]):name(years[0])+'–'+name(years[1]))+'.'
    const text=!years?(german?'Wählen Sie eine kürzere Zeitspanne, um Straßen zu sehen.':'Choose a shorter span of years to see roads.')
      :years[0]>1950?(german?'Nach 1950 sind keine Straßen verzeichnet.':'No roads on record after 1950.')
      :!found?''
      :found.kept?(german?'Dunkelbraun: das zuletzt verzeichnete Netz, bis 1850 oder 1860. Spätere Nutzung nicht belegt.':'Dark brown: the last network on record, up to 1850 or 1860. Later use not proven.')
      :found.own?'':found.closer?(german?'Vergrößern Sie die Karte, um Straßen zu sehen.':'Zoom in to see roads.'):none()
    if(note.textContent!==text){note.textContent=text;note.hidden=!text}
  }
  // The roads for the view, once they have arrived.
  function gather(view){
    const east=view.lon>95,years=(east?!view.noRoads:view.europeRoads)&&window(view.years,view.theme),size=view.projection.scale()*Math.PI/180
    if(!years||years[0]>1950||view.lon<-60||view.lon>95&&view.lon<115||view.lon>155||view.lat<-10)return null
    const file=east?'east':'map'
    fetch(file,data=>{maps[file]=start(data)})
    map=maps[file]
    if(!map)return null
    const {seen}=begin(null,view),near=size>=close?map.cells.filter(c=>seen(c.box)):[]
    for(const cell of near)fetch(cell.file,data=>cells.set(cell.file,unpack(data,10000)))
    const fine=near.length>0&&near.every(c=>cells.has(c.file)),next=file+years+'|'+(fine?near.map(c=>c.file):''),ways=fine&&view.plan?.ways
    if(next!==key||ways!==town){
      key=next;town=ways
      chosen=(fine?near.flatMap(c=>cells.get(c.file)):map.lines).filter(r=>overlap(r.first,lasting(r),years))
      named=map.named.filter(r=>overlap(r.first,r.last,years))
      // Roads lead to the streets of the city whose plan is open.
      if(ways){
        const lead=roads=>roads.flatMap(r=>joined(r,ways.grounds,ways.ends,ways.box))
        chosen=lead(chosen);named=named.map(r=>({...r,lines:lead(r.lines)}))
      }
    }
    return {years,size,named}
  }
  function base(ctx,view,armies=!view.theme?.id){
    const scene=gather(view)
    if(!scene)return tell(view)
    const {years,size,named}=scene,{seen,line,place}=begin(ctx,view),near=Math.max(0,Math.log2(size/8)),mark=(about,where)=>tappable({marks:view.marks,theme:about.theme},about,where)
    // Behind armies and over the plans of cities the roads step back.
    const calm=view.city?1-.35*(view.plan?.detail??1):armies?Math.min(1,.65+Math.max(0,size-20)/110):1
    const solid=strength(view.alpha)*calm,width=widthAt(size)*Math.sqrt(calm),late=years[0]>500,faint=Math.max(.6,Math.min(1,(size-10)/90))
    ctx.save()
    ctx.lineJoin=ctx.lineCap=view.moving?'butt':'round'
    if(view.moving)ctx.lineJoin='bevel'
    const groups=new Map(),all=[],old=[],found={}
    const add=item=>{
      const id=item.course===4?'ferry':(item.last<years[0]?'kept':item.period==='r'&&late?'late':item.period)+item.rank+(item.course===3?'d':item.course===1?'s':'')+(faint<1&&dense(item)?'f':'')
      if(!groups.has(id))groups.set(id,[])
      groups.get(id).push(item)
    }
    for(const item of chosen)if(seen(item)){
      if(size<steps[item.rank]){found.closer=true;continue}
      add(item);(item.last<years[0]?old:all).push(item)
    }
    if(all.length)view.marks?.push({lines:all,quiet:true,pick})
    if(old.length)view.marks?.push({lines:old,quiet:true,pick:pickKept})
    for(const road of named){
      const lines=road.lines.filter(seen)
      if(!lines.length)continue
      lines.forEach(add)
      mark(road.about,{lines})
      found.own=true
    }
    found.own||=all.length>0
    found.kept=old.length>0
    tell(view,found)
    // Minor roads first, main roads on top. Short paths are drawn faster than a long one.
    const ranked=[...groups].sort(([a],[b])=>rankOf(b)-rankOf(a))
    function stroke(items,colour,wide,opacity,dash=[]){
      ctx.strokeStyle=colour;ctx.lineWidth=wide;ctx.globalAlpha=solid*opacity;ctx.setLineDash(dash)
      for(let i=0;i<items.length;i+=80){
        ctx.beginPath()
        for(let k=i;k<Math.min(i+80,items.length);k++)line(items[k],!dash.length)
        ctx.stroke()
      }
    }
    for(const [id,items] of ranked){
      if(id==='ferry'){stroke(items,ink.ferry,width*.8,.85,[1,5]);continue}
      const [,period,rank,mode,far]=id.match(/^(\D+)(\d)([ds]?)(f?)$/),clear=far?faint:1,wide=width*[1,.6,.45,.38][rank]*(period==='late'?.8:1),shown=clear*clearness(+rank,size)
      // A light edge marks main roads, a stronger line those whose course is certain.
      if(rank==='0'&&size>18&&!view.moving)stroke(items,ink.halo,wide+1.5,clear*Math.min(.65,.35+(size-18)/120))
      if(mode==='d')stroke(items,ink[period],wide*.9,.8*shown,[2.5+wide*1.4,2+wide])
      else{
        stroke(items,ink[period],mode==='s'?wide*1.4:wide,shown*(rank==='0'?.9:Math.min(.85,.3+near*.12)))
        if(rank==='0'&&size>=cased&&!view.moving)stroke(items,ink.halo,Math.max(.8,(mode==='s'?wide*1.4:wide)-2.8),shown*.75)
      }
    }
    ctx.setLineDash([])
    if(size>=closest)leftovers(ctx,view,size,solid)
    for(const m of map.marks)if(size>=45&&overlap(m.first,m.last,view.years||years)){
      place(vectors(m,view.globe),0,at)
      const [x,y,z]=at
      if(z<.05||x<0||y<0||x>view.w||y>view.h)continue
      sign(ctx,x,y,4.5,2)
      mark(m.about,{box:[x-8,y-8,x+8,y+8]})
    }
    ctx.restore()
  }
  const rankOf=id=>id==='ferry'?-1:+id.match(/\d/)[0]
  // Remains from the registers: a line along the feature, or a mark where it is short.
  function leftovers(ctx,view,size,solid){
    for(const [file,[west,south,east,north]] of Object.entries(areas))if(view.lon>west&&view.lon<east&&view.lat>south&&view.lat<north){
      fetch(file,data=>{
        for(const row of data.rows){
          const where=[]
          let x=0,y=0
          for(let i=6;i<row.length;i+=2)where.push([(x+=row[i])/1e5,(y+=row[i+1])/1e5])
          remains.push({...course(where),state:row[1],first:row[2],last:row[3],row,data})
        }
      })
    }
    if(!remains.length)return
    const years=view.years||[-1e4,1e4],tall=Math.hypot(view.w,view.h)/size*.55,wide=tall/Math.max(.2,Math.cos(view.lat*Math.PI/180)),{line,seen,place}=begin(ctx,view)
    if(years[0]>1900)return
    const inside=remains.filter(r=>Math.abs(r.centre[0]-view.lon)<wide&&Math.abs(r.centre[1]-view.lat)<tall&&(!r.first&&!r.last||overlap(r.first,r.last,years))&&seen(r))
    if(!inside.length)return
    ctx.globalAlpha=solid
    const long=r=>r.points.length>2&&r.reach*size>9
    for(const lost of [true,false]){
      const lines=inside.filter(r=>gone(r.state)===lost&&long(r))
      ctx.setLineDash(lost?[2.5,3]:[]);ctx.lineCap='butt'
      ctx.beginPath();lines.forEach(r=>line(r))
      if(!lost){ctx.strokeStyle=ink.halo;ctx.lineWidth=4.6;ctx.stroke()}
      ctx.strokeStyle=ink.remains;ctx.lineWidth=2.4;ctx.stroke()
    }
    ctx.setLineDash([])
    const r=Math.min(4.4,2.2+Math.log2(size/closest)*.6)
    for(const item of inside)if(!long(item)){
      place(vectors(item,view.globe),0,at)
      sign(ctx,at[0],at[1],r,item.state)
    }
    const card=item=>item.about??=Object.assign(remain(item.data,item.row),{item})
    view.marks?.push({lines:inside,quiet:true,pick:card})
  }
  // A diamond: full where something is visible or a monument is on record, open where it is levelled or destroyed.
  function sign(ctx,x,y,r,state){
    ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath()
    // The light edge lies below, or it would cover a small diamond.
    if(!gone(state)){ctx.strokeStyle=ink.halo;ctx.lineWidth=2;ctx.stroke()}
    ctx.fillStyle=gone(state)?ink.halo:ink.remains;ctx.fill()
    if(gone(state)){ctx.strokeStyle=ink.remains;ctx.lineWidth=1;ctx.stroke()}
  }
  // Names along the lines take the space that the map and its events leave free.
  function places(ctx,view,boxes){
    const scene=view.city?null:gather(view)
    if(!scene||scene.size<28)return
    const {years,size,named}=scene,{place,seen}=begin(ctx,view),german=Number(language==='de'),plain=name=>name.split(',')[0]
    // A map can name a road itself.
    const used=new Set(view.marks?.filter(m=>m.about&&!named.some(r=>r.about===m.about)).map(m=>m.about.names[german]))
    let count=0
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    const roman=years[1]>500?[]:map.roman.filter(r=>overlap(r.first,r.last,years))
    for(const road of [...named,...roman]){
      if(count>=16)break
      const text=plain(road.about.names[german]),parts=(road.lines||road.own).filter(seen)
      if(!parts.length||used.has(text))continue
      const own={marks:view.marks,moving:view.moving,theme:road.about.theme,w:view.w,h:view.h}
      if(writeAlong(ctx,own,boxes,trail(parts,place,view.globe,size),road.about,{text,type:10.5,halo:ink.halo})){count++;used.add(text)}
    }
    ctx.font=`italic 600 11px ${serif}`;ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    if(size>=60)for(const m of map.marks)if(overlap(m.first,m.last,view.years||years)){
      place(vectors(m,view.globe),0,at)
      const [x,y,z]=at,text=m.about.names[german],box=[x+7,y-7,x+11+ctx.measureText(text).width,y+7]
      if(z<.05||x<4||y<8||y>view.h-8||box[2]>view.w-2||!free(boxes,box))continue
      boxes.push(box)
      write(ctx,text,x+9,y,ink.remains,ink.halo)
    }
    ctx.restore()
  }
  // What the colours and lines mean, drawn as on the map.
  function legend(german,span){
    const box=Object.assign(document.createElement('div'),{className:'waterKey'})
    const stroke=(colour,wide,dash=[])=>ctx=>{ctx.setLineDash(dash);ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(1,8);ctx.lineTo(23,8);ctx.strokeStyle=colour;ctx.lineWidth=wide;ctx.stroke()}
    const signs=[
      ...Object.keys(eras).filter(id=>overlap(...reach[id],span)).map(id=>[short[id],stroke(ink[id],3)]),
      ...span[1]>1850?[[['Recorded only for earlier years','Nur für frühere Jahre verzeichnet'],stroke(ink.kept,3)]]:[],
      [courses[1],stroke('#555',3.6)],[courses[2],stroke('#555',1.8)],[['Course presumed or straight line','Verlauf vermutet oder gerade Linie'],stroke('#555',1.8,[5,3])],
      [['Remains visible or on record','Reste sichtbar oder erfasst'],stroke(ink.remains,3)],[['Remains levelled or destroyed','Reste eingeebnet oder zerstört'],stroke(ink.remains,3,[3,3])],
      [['Recorded monument or short stretch','Erfasstes Denkmal oder kurzes Stück'],ctx=>sign(ctx,12,8,5,2)]
    ]
    for(const [names,paint] of signs){
      const item=document.createElement('span'),canvas=Object.assign(document.createElement('canvas'),{width:72,height:48}),ctx=canvas.getContext('2d')
      ctx.scale(3,3)
      paint(ctx)
      item.append(canvas,names[german])
      box.append(item)
    }
    return box
  }
  // A button for each period of roads within the map in use.
  function controls(host,api,{box=[-180,-90,180,90],span=[-1e5,1e5]}){
    note=null
    if(span[0]>1950||span[1]<reach.p[0]||box[0]>40||box[2]<-10||box[1]>65||box[3]<25)return
    const german=Number(language==='de'),list=Object.assign(document.createElement('div'),{className:'campaigns'})
    const button=(text,run)=>{
      const b=Object.assign(document.createElement('button'),{textContent:text,onclick:run})
      list.append(b)
      return b
    }
    for(const [id,[,years]] of Object.entries(eras))if(years[0]>=span[0]&&years[1]<=span[1])button(short[id][german],()=>{api.showRoads?.();api.setYears(...years)})
    note=Object.assign(document.createElement('small'),{hidden:true})
    host.append(Object.assign(document.createElement('div'),{className:'atlasHeading',textContent:german?'Straßen':'Roads'}),note,list,legend(german,span))
  }
  return {base,places,controls}
}
