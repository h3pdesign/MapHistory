import {begin,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'

// Greek and Roman aqueducts, drawn over whichever historical map shows their time. scripts/aqueducts.py builds
// them from data/aqueducts.txt. The file loads once they come into view.
// Screen pixels per degree from which aqueducts of each rank show, and from which their names do.
const steps=[14,60,110,220],named=[34,150,300,600]
const last=640,serif='Georgia,"Times New Roman",serif'
const ink={line:'#1d7f8c',text:'#0f5560',halo:'#fbf5e4'}
const project='https://github.com/h3pdesign/MapHistory/blob/main/docs/history-of-the-world.md#aqueducts'
const periods={
  c:['Archaic or Classical Greek','Archaisch oder klassisch griechisch'],h:['Hellenistic','Hellenistisch'],
  b:['Hellenistic or Roman','Hellenistisch oder römisch'],r:['Roman','Römisch'],l:['Late Roman','Spätrömisch']
}
// Where the buttons lead: name, place, zoom and the year from which there is something to see.
const views=[
  [['Rome','Rom'],12.66,41.86,110,226],[['Pont du Gard','Pont du Gard'],4.52,43.9,250,50],[['Segovia','Segovia'],-4.1,40.9,400,100],
  [['Cologne','Köln'],6.85,50.7,130,80],[['Carthage','Karthago'],10.2,36.62,130,160],[['Athens','Athen'],23.8,38.02,300,-520],
  [['Samos','Samos'],26.93,37.69,300,-530],[['Constantinople','Konstantinopel'],28.4,41.3,45,373]
]
const visible=years=>!years||years[0]<=last&&years[1]>=-560
export const standing=({first},years)=>!years||years[1]>=first&&years[0]<=last

function source(link,sources){
  if(typeof link==='number')return {credit:sources[link][0],source:sources[link][1]}
  if(link[0]==='p')return {credit:'Pleiades',source:'https://pleiades.stoa.org/places/'+link.slice(1)}
  if(link[0]==='w')return {credit:'Wikidata',source:'https://www.wikidata.org/wiki/'+link.slice(1)}
  if(link[0]==='v')return {credit:'Vici.org',source:'https://vici.org/vici/'+link.slice(1)}
  return link==='a'?{credit:'Ancient World Mapping Center',source:'https://github.com/AWMC/geodata'}:{credit:'MapHistory',source:project}
}
// What the card says about one aqueduct.
export function describe([,place,name,first,precision,km,fact,link],kind,sources){
  const [ancient,...today]=place,known=ancient!=='?',nowhere=!known&&today[0]==='?'
  const names=[0,1].map(de=>name?name[de]:nowhere?['Unnamed Roman aqueduct','Unbenannter römischer Aquädukt'][de]
    :(known?['Aqueduct of ','Aquädukt von ']:['Roman aqueduct near ','Römischer Aquädukt bei '])[de]+today[de])
  const about=precision==='a',count=Math.abs(first)
  const dates=periods[precision]||[(about?'around ':'')+(first<0?count+' BCE':count+' CE'),(about?'um ':'')+count+(first<0?' v. Chr.':' n. Chr.')]
  const text=[0,1].map(de=>[
    known&&(ancient===today[de]?['Supplied ','Versorgte '][de]+ancient:de?`Versorgte ${ancient}, heute ${today[de]}`:`Supplied ${ancient}, today ${today[de]}`),
    km&&(de?`${km.toLocaleString('de')} km lang`:`${km.toLocaleString('en')} km long`),
    fact&&fact[de].replace(/\.$/,''),
    [,['Marked at one known point, course not shown','An einer bekannten Stelle markiert, Verlauf nicht gezeigt'],['Marked at the town, course not shown','Bei der Stadt markiert, Verlauf nicht gezeigt']][kind]?.[de]
  ].filter(Boolean).join(' · '))
  return {names,dates,text,colour:ink.line,theme:source(link,sources)}
}
export function unpack({sources,items}){
  return items.map(row=>{
    const [rank,,name,first,,,,,kind,lon,lat,extra,lines]=row,shapes=lines.map(l=>shape(l,1e6))
    return {rank,first,kind,name:Boolean(name),spots:{points:(extra.length?extra:[[lon,lat]]).flat().map(n=>n/1e6)},shapes,
      // How far all lines reach together, in degrees.
      reach:Math.max(0,...shapes.map(s=>s.reach)),about:describe(row,kind,sources)}
  })
}

export function aqueducts(draw){
  const at=[0,0,0]
  let items,asked=false,shown=true
  function load(){
    if(asked)return
    asked=true
    read('aqueducts/map').then(data=>{items=unpack(data);draw()}).catch(()=>setTimeout(()=>asked=false,5000))
  }
  const sizeOf=view=>view.projection.scale()*Math.PI/180
  // The aqueducts for the view and its years, the most important first.
  function scene(view){
    const size=sizeOf(view)
    if(!shown||size<steps[0]||!visible(view.years)||view.lon<-40||view.lon>75||view.lat<0||view.lat>75)return []
    load()
    return (items||[]).filter(a=>size>=steps[a.rank]&&standing(a,view.years))
  }
  // Two arches with their deck. Hollow where only the town is known.
  function arch(ctx,x,y,s,hollow){
    ctx.beginPath()
    ctx.moveTo(x-5*s,y+4*s);ctx.lineTo(x-5*s,y-4*s);ctx.lineTo(x+5*s,y-4*s);ctx.lineTo(x+5*s,y+4*s)
    ctx.lineTo(x+4*s,y+4*s);ctx.arc(x+2.25*s,y+.5*s,1.75*s,0,Math.PI,true)
    ctx.lineTo(x+.5*s,y+4*s);ctx.lineTo(x-.5*s,y+4*s);ctx.arc(x-2.25*s,y+.5*s,1.75*s,0,Math.PI,true)
    ctx.lineTo(x-4*s,y+4*s);ctx.closePath()
    ctx.strokeStyle=ink.halo;ctx.lineWidth=2.6;ctx.stroke()
    ctx.fillStyle=hollow?ink.halo:ink.line;ctx.fill()
    if(hollow){ctx.strokeStyle=ink.line;ctx.lineWidth=.9;ctx.stroke()}
  }
  const small=(a,size)=>a.reach*size<14
  function spots(view,place,a,use){
    const v=vectors(a.spots,view.globe)
    for(let i=0;i<v.length;i+=3){
      place(v,i,at)
      const [x,y,front]=at
      if(front>.05&&x>-8&&y>-8&&x<view.w+8&&y<view.h+8)use(x,y)
    }
  }
  function base(ctx,view){
    const list=scene(view)
    if(!list.length)return
    const {place,size,seen,line}=begin(ctx,view),shapes=[]
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.lineJoin=ctx.lineCap='round'
    ctx.setLineDash([])
    for(const a of list)if(!small(a,size)){
      const own=a.shapes.filter(seen)
      if(!own.length)continue
      shapes.push(...own)
      tappable({marks:view.marks,theme:a.about.theme},a.about,{lines:own})
    }
    if(shapes.length){
      const wide=Math.min(2.6,1.3+size/2500)
      ctx.beginPath()
      for(const item of shapes)line(item,true)
      ctx.strokeStyle=ink.halo;ctx.lineWidth=wide+1.8;ctx.stroke()
      ctx.strokeStyle=ink.line;ctx.lineWidth=wide;ctx.stroke()
    }
    // The less important ones come first, so that they lie below.
    for(let i=list.length;i--;){
      const a=list[i],s=a.rank?.85:1
      if(!small(a,size))continue
      spots(view,place,a,(x,y)=>{
        arch(ctx,x,y,s,a.kind===2)
        tappable({marks:view.marks,theme:a.about.theme},a.about,{box:[x-8,y-7,x+8,y+7]})
      })
    }
    ctx.restore()
  }
  // Names take the space that the map and its events leave free.
  function places(ctx,view,boxes){
    const list=scene(view)
    if(!list.length)return
    const {place,size,seen}=begin(ctx,view),german=Number(language==='de')
    let count=0
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    for(const a of list){
      if(count>=40)break
      if(size<named[a.rank])continue
      const text=a.about.names[german],own={marks:view.marks,theme:a.about.theme,w:view.w,h:view.h}
      if(!small(a,size)){
        const parts=a.shapes.filter(seen)
        if(parts.length&&writeAlong(ctx,own,boxes,trail(parts,place,view.globe,size),a.about,{text,type:11,colour:ink.text,halo:ink.halo}))count++
        continue
      }
      ctx.font=`italic 600 11px ${serif}`
      ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
      const wide=ctx.measureText(text).width
      let done=false
      spots(view,place,a,(x,y)=>{
        if(done)return
        for(const [left,mid] of [[x+9,y],[x-9-wide,y],[x-wide/2,y-13],[x-wide/2,y+13]]){
          const box=[left-2,mid-7,left+wide+2,mid+7]
          if(box[0]<2||box[2]>view.w-2||box[1]<2||box[3]>view.h-2||!free(boxes,box))continue
          boxes.push(box)
          write(ctx,text,left,mid,ink.text,ink.halo)
          tappable(own,a.about,{box})
          done=true;count++
          break
        }
      })
    }
    ctx.restore()
  }
  // A switch, and a button for some of the best known within the map in use.
  function controls(host,api,{box=[-180,-90,180,90],span=[-Infinity,Infinity]}){
    if(span[0]>last||span[1]<-560||box[0]>30||box[2]<0||box[1]>45||box[3]<30)return
    const german=Number(language==='de'),list=Object.assign(document.createElement('div'),{className:'campaigns'})
    const button=(text,run)=>{
      const b=Object.assign(document.createElement('button'),{textContent:text,onclick:run})
      list.append(b)
      return b
    }
    const turn=on=>{shown=on;toggle.setAttribute('aria-pressed',on);draw()}
    const toggle=button(german?'Anzeigen':'Show',()=>turn(!shown))
    toggle.setAttribute('aria-pressed',shown)
    for(const [names,lon,lat,zoom,first] of views)if(lon>box[0]&&lon<box[2]&&lat>box[1]&&lat<box[3]&&span[1]>=first)button(names[german],()=>{
      turn(true)
      const years=api.years()
      if(years&&(years[1]<first||years[0]>last))api.setYears(Math.max(first,span[0]),Math.min(last,span[1]))
      api.camera(lon,lat,zoom)
    })
    host.append(Object.assign(document.createElement('div'),{className:'atlasHeading',textContent:german?'Aquädukte':'Aqueducts'}),list)
  }
  return {base,places,controls}
}
