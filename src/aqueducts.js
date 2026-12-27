import {begin,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'

// Greek and Roman aqueducts, drawn over whichever historical map shows their time. scripts/aqueducts.py builds
// them from data/aqueducts.txt. The file loads once they come into view.
// Screen pixels per degree from which aqueducts of each rank show, and from which their names do.
const steps=[14,60,110,220],named=[34,150,300,600]
// From here on the lines stand on arches.
const arched=260
const last=640,serif='Georgia,"Times New Roman",serif'
// A bright channel on a row of arches, unlike the rivers, roads and routes.
export const ink={line:'#0073c4',water:'#4fd0ff',wall:'#063e6b',text:'#04467c',halo:'#fbf5e4',paper:'#fff'}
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
export const visible=years=>!years||years[0]<=last&&years[1]>=-560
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
    [,['Marked at one known point, course not shown','An einer bekannten Stelle markiert, Verlauf nicht gezeigt'],['Marked at the town, course not shown','Bei der Stadt markiert, Verlauf nicht gezeigt'],
      ['Dashed: straight lines between known places, not the real course','Gestrichelt: gerade Linien zwischen bekannten Orten, nicht der wirkliche Verlauf']][kind]?.[de]
  ].filter(Boolean).join(' · '))
  return {names,dates,text,colour:ink.line,theme:source(link,sources)}
}
// The card of a bridge or tunnel on the way.
function part(whole,how,title){
  const what=how==='t'?['Tunnel of: ','Tunnel von: ']:['Bridge of: ','Brücke von: ']
  return {...whole,names:[title,title],text:[0,1].map(de=>what[de]+whole.names[de])}
}
export function unpack({sources,items}){
  return items.map(row=>{
    const [rank,,name,first,,,,,kind,lon,lat,extra,lines,rough=[],built=[]]=row,about=describe(row,kind,sources)
    const shapes=lines.map(l=>shape(l,1e6)),ways=rough.map(l=>shape(l,1e6))
    return {rank,first,kind,name:Boolean(name),spots:{points:(extra.length?extra:[[lon,lat]]).flat().map(n=>n/1e6)},shapes,
      // How far all lines reach together, in degrees.
      reach:Math.max(0,...shapes.concat(ways).map(s=>s.reach)),about,ways,
      built:built.map(([how,x,y,title])=>({tunnel:how==='t',spot:{points:[x/1e6,y/1e6]},about:part(about,how,title)}))}
  })
}

// Two arches of a bridge on a badge: white on blue where the place is known, blue on white where only the town is.
const arches=typeof Path2D==='function'&&new Path2D('M-5-3.4H5V-1.6H-5ZM-4.4-1.6H4.4V3.6H3.4V1.7A1.45 1.45 0 0 0 .5 1.7V3.6H-.5V1.7A1.45 1.45 0 0 0-3.4 1.7V3.6H-4.4Z')
function badge(ctx,x,y,s,open){
  ctx.beginPath();ctx.roundRect(x-7.5*s,y-6.5*s,15*s,13*s,3.6*s)
  ctx.fillStyle=open?ink.paper:ink.line;ctx.fill()
  ctx.strokeStyle=open?ink.line:ink.paper;ctx.lineWidth=1.4;ctx.stroke()
  ctx.save()
  ctx.translate(x,y);ctx.scale(s,s)
  ctx.fillStyle=open?ink.line:ink.paper;ctx.fill(arches)
  ctx.restore()
}
function dot(ctx,x,y,open){
  ctx.beginPath();ctx.arc(x,y,3,0,2*Math.PI)
  ctx.fillStyle=open?ink.paper:ink.line;ctx.fill()
  ctx.strokeStyle=open?ink.line:ink.paper;ctx.lineWidth=1.3;ctx.stroke()
}
function channel(ctx,wide){
  ctx.strokeStyle=ink.wall;ctx.lineWidth=wide+1.8;ctx.stroke()
  ctx.strokeStyle=ink.water;ctx.lineWidth=wide;ctx.stroke()
}

// The channel stands on small arches that hang on one side of it, all in one path. k is their size.
const step=9
function arcade(ctx,line,every=step,k=1){
  const {width,height}=ctx.canvas,beyond=([x,y])=>(x<-20?1:x>width+20?2:0)|(y<-20?4:y>height+20?8:0)
  let from=null,run=0
  every*=k
  const ends=line.filter(Boolean),side=ends.length&&ends.at(-1)[0]<ends[0][0]?-1:1
  for(const to of line){
    if(from&&to){
      if(beyond(from)&beyond(to)){from=to;continue}
      const dx=to[0]-from[0],dy=to[1]-from[1],far=Math.sqrt(dx*dx+dy*dy)||1,u=dx/far,v=dy/far,turn=Math.atan2(v,u)
      let d=every-run
      for(;d<=far;d+=every){
        const x=from[0]+u*d,y=from[1]+v*d
        if(beyond([x,y]))continue
        // A round arch between two piers.
        const nx=-v*side,ny=u*side,r=2.6*k,top=4*k,foot=6.5*k
        ctx.moveTo(x-u*r+nx*foot,y-v*r+ny*foot)
        ctx.lineTo(x-u*r+nx*top,y-v*r+ny*top)
        ctx.arc(x+nx*top,y+ny*top,r,turn+Math.PI,turn,side<0)
        ctx.lineTo(x+u*r+nx*foot,y+v*r+ny*foot)
      }
      run=far-(d-every)
    }else run=every/2
    from=to
  }
}
// Bridges are three arches, tunnels a dark mouth.
function structure(ctx,x,y,tunnel){
  ctx.beginPath()
  if(tunnel){
    ctx.moveTo(x-6,y+5);ctx.lineTo(x-6,y);ctx.arc(x,y,6,Math.PI,0);ctx.lineTo(x+6,y+5);ctx.closePath()
    ctx.fillStyle=ink.halo;ctx.strokeStyle=ink.wall;ctx.lineWidth=1.4;ctx.fill();ctx.stroke()
    ctx.beginPath();ctx.moveTo(x-3.2,y+5);ctx.lineTo(x-3.2,y+.5);ctx.arc(x,y+.5,3.2,Math.PI,0);ctx.lineTo(x+3.2,y+5)
    ctx.fillStyle=ink.wall;ctx.fill()
    return
  }
  ctx.rect(x-10,y-5,20,3)
  for(let i=-1;i<2;i++){
    const m=x+i*6.4
    ctx.moveTo(m-3.6,y-2);ctx.lineTo(m+3.6,y-2);ctx.lineTo(m+3.6,y+6);ctx.lineTo(m+2.2,y+6);ctx.lineTo(m+2.2,y+1.4)
    ctx.arc(m,y+1.4,2.2,0,Math.PI,true);ctx.lineTo(m-2.2,y+6);ctx.lineTo(m-3.6,y+6);ctx.closePath()
  }
  ctx.strokeStyle=ink.halo;ctx.lineWidth=2.6;ctx.stroke()
  ctx.fillStyle=ink.wall;ctx.fill()
}

export function aqueducts(draw){
  const at=[0,0,0]
  let items,asked=false,shown=true,taken=[]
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
    taken=[]
    if(!list.length)return
    const {place,size,seen}=begin(ctx,view),drawn=[]
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.lineJoin=ctx.lineCap='round'
    ctx.setLineDash([])
    for(const a of list)if(!small(a,size)){
      const own=a.shapes.filter(seen),ways=a.ways.filter(seen)
      if(!own.length&&!ways.length)continue
      const lines=own.map(item=>trail([item],place,view.globe,size)),rough=ways.map(item=>trail([item],place,view.globe,size))
      drawn.push([a,lines,rough])
      tappable({marks:view.marks,theme:a.about.theme},a.about,{lines:own.concat(ways)})
    }
    const wide=Math.min(2.2,.9+size/2500),k=Math.min(1,.45+size/1200),trace=lines=>{
      for(const line of lines){
        let open=false
        for(const p of line){
          if(!p)open=false
          else if(open)ctx.lineTo(p[0],p[1])
          else{ctx.moveTo(p[0],p[1]);open=true}
        }
      }
    }
    // One after the other, so that aqueducts side by side stay apart. The most important comes last.
    for(const [,lines,rough] of drawn.reverse()){
      ctx.beginPath()
      trace(lines);trace(rough)
      ctx.strokeStyle=ink.halo;ctx.lineWidth=wide+3.4;ctx.stroke()
      if(size>=arched){
        ctx.beginPath()
        for(const line of lines)arcade(ctx,line,step,k)
        // Few arches where only the direction is known.
        for(const line of rough)arcade(ctx,line,step*3,k)
        ctx.strokeStyle=ink.halo;ctx.lineWidth=1.9+k;ctx.stroke()
        ctx.strokeStyle=ink.wall;ctx.lineWidth=.45+.7*k;ctx.stroke()
      }
      ctx.beginPath()
      trace(lines)
      channel(ctx,wide)
      if(rough.length){
        ctx.setLineDash([6,5]);ctx.lineCap='butt'
        ctx.beginPath()
        trace(rough)
        ctx.strokeStyle=ink.line;ctx.lineWidth=wide+.4;ctx.stroke()
        ctx.setLineDash([]);ctx.lineCap='round'
      }
    }
    // Bridges and tunnels, close up.
    for(const [a] of drawn)if(size>=Math.max(500,named[a.rank]*1.5))for(const {tunnel,spot,about} of a.built)
      spots(view,place,{spots:spot},(x,y)=>{
        const box=[x-11,y-8,x+11,y+8]
        if(!free(taken,box))return
        structure(ctx,x,y,tunnel)
        taken.push(box)
        tappable({marks:view.marks,theme:about.theme},about,{box})
      })
    // Badges, the most important first. A line gets one if none is near. The less important begin as dots.
    for(const a of list){
      const line=!small(a,size),full=!a.rank||size>=steps[a.rank]*1.7,s=a.rank?.9:1.15
      if(line&&(!full||a.reach*size<45))continue
      spots(view,place,a,(x,y)=>{
        const w=full?8.5*s:4.5,box=[x-w,y-w,x+w,y+w]
        if(!free(taken,line?[x-26,y-20,x+26,y+20]:full?[x-w/2,y-w/2,x+w/2,y+w/2]:[x,y,x,y]))return
        if(full)badge(ctx,x,y,s,a.kind===2)
        else dot(ctx,x,y,a.kind===2)
        taken.push(box)
        tappable({marks:view.marks,theme:a.about.theme},a.about,{box:[x-9,y-9,x+9,y+9]})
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
    boxes.push(...taken)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    for(const a of list){
      if(count>=40)break
      if(size<named[a.rank])continue
      const text=a.about.names[german],own={marks:view.marks,moving:view.moving,theme:a.about.theme,w:view.w,h:view.h}
      if(!small(a,size)){
        const parts=(a.shapes.length&&a.kind!==3?a.shapes:a.ways).filter(seen)
        if(parts.length&&writeAlong(ctx,own,boxes,trail(parts,place,view.globe,size),a.about,{text,type:11,colour:ink.text,halo:ink.halo}))count++
        continue
      }
      ctx.font=`italic 600 11px ${serif}`
      ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
      const wide=ctx.measureText(text).width
      let done=false
      spots(view,place,a,(x,y)=>{
        if(done)return
        for(const [left,mid] of [[x+13,y],[x-13-wide,y],[x-wide/2,y-17],[x-wide/2,y+17]]){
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
  // What the signs mean, drawn as on the map.
  function key(german){
    const box=Object.assign(document.createElement('div'),{className:'waterKey'})
    const signs=[
      [['Course','Verlauf'],ctx=>{
        ctx.beginPath();arcade(ctx,[[2,5],[25,5]],8);ctx.strokeStyle=ink.wall;ctx.lineWidth=1.15;ctx.stroke()
        ctx.beginPath();ctx.moveTo(2,5);ctx.lineTo(22,5);channel(ctx,2)
      }],
      [['Approximate line','Ungefähre Linie'],ctx=>{
        ctx.beginPath();arcade(ctx,[[-1,5],[23,5]],12);ctx.strokeStyle=ink.wall;ctx.lineWidth=1.15;ctx.stroke()
        ctx.setLineDash([5,3]);ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(1,5);ctx.lineTo(23,5);ctx.strokeStyle=ink.line;ctx.lineWidth=2.4;ctx.stroke()
      }],
      [['Bridge','Brücke'],ctx=>structure(ctx,12,8)],
      [['Tunnel','Tunnel'],ctx=>structure(ctx,12,8,true)],
      [['Known place','Bekannte Stelle'],ctx=>badge(ctx,12,8,1)],
      [['At the town, course unknown','Bei der Stadt, Verlauf unbekannt'],ctx=>badge(ctx,12,8,1,true)]
    ]
    for(const [names,paint] of signs){
      const item=document.createElement('span'),sign=Object.assign(document.createElement('canvas'),{width:72,height:48}),ctx=sign.getContext('2d')
      ctx.scale(3,3);ctx.lineCap='round'
      paint(ctx)
      item.append(sign,names[german])
      box.append(item)
    }
    return box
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
    host.append(Object.assign(document.createElement('div'),{className:'atlasHeading',textContent:german?'Aquädukte':'Aqueducts'}),list,key(german))
  }
  return {base,places,controls}
}
