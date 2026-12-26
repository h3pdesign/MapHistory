import {begin,course,free,read,slim,strength,town,vectors,write} from './vectorMap.js'
import {overlaps} from './campaignMap.js'
import {peoplePanel,years as span} from './people.js'
import {bend} from './weimarMap.js'
import {language} from './i18n.js'

// Greek and Roman historians: who lived where in the visible years, with their portraits, and the way of life of a
// chosen person. scripts/historians.py builds the data. Alone on the globe, the lands below are those of the map of the time.
const ink='#33211a',paper='#fbf5e4',serif='Georgia,"Times New Roman",serif'
// Last year for which each map gives the lands.
const lands=[[-338,'greece'],[-201,'alexander'],[374,'rome200'],[565,'migrations']]
// Times to choose: years, longitude, latitude, zoom and name.
const stages=[
  [-550,-404,25,38,12,'From Hecataeus to Thucydides','Von Hekataios bis Thukydides'],[-404,-336,24,38,11,'Xenophon and the fourth century','Xenophon und das vierte Jahrhundert'],
  [-336,-250,34,34,6,'Alexander and his successors','Alexander und die Diadochen'],[-216,-118,18,39,9,'Rome conquers the Mediterranean','Rom erobert das Mittelmeer'],
  [-60,17,16,40,10,'Civil wars and Augustus','Bürgerkriege und Augustus'],[60,130,20,38,8,'Tacitus, Plutarch, Josephus','Tacitus, Plutarch, Josephus'],
  [150,240,22,39,9,'Pausanias, Dio, Herodian','Pausanias, Dio, Herodian'],[310,420,22,38,7,'Ammianus and the Christians','Ammianus und die Christen'],[430,565,27,39,8,'Priscus and Procopius','Priskos und Prokop']
]
const first=['herodotus','thucydides','xenophon','polybius','caesar','livy','strabo','josephus','tacitus','plutarch','pausanias','procopius']

// The overview chooses a person here, also before the map is ready.
let asked=null,answer=null
// The journeys from the drawing of the overview, which scripts/historians.py measures from 11° W and 56° N.
const journeysOf=({travels})=>Object.entries(travels).map(([key,[from,dates,,,,,path,stops]])=>{
  const to=Number(dates.match(/(\d+)\D*$/)[1])*(dates.endsWith('BCE')?-1:1),point=(x,y)=>[x/78-11,56-y/100]
  const lines=path.split('M').slice(1).map(part=>{
    const [first,rest]=part.split('l'),numbers=rest.split(' ').map(Number)
    let [x,y]=first.split(' ').map(Number)
    const points=[point(x,y)]
    for(let n=0;n<numbers.length;n+=2)points.push(point(x+=numbers[n],y+=numbers[n+1]))
    return course(points)
  })
  return {key,years:[from,to],lines,stops:stops.map(([x,y])=>({points:point(x,y)}))}
})
/** Chooses a historian by key. */
export function showHistorian(key){
  asked=key
  answer?.()
}

export function historiansMap(draw,{prepare}={}){
  const at=[0,0,0],faces=new Map(),below=new Map()
  let data,homes,ways,trips=[],travelling,loading,chosen=null
  function ground({together,years}){
    if(together||!years||!prepare)return
    const middle=(years[0]+years[1])/2,[,id]=lands.find(([last])=>middle<=last)||lands.at(-1)
    if(!below.has(id)){
      below.set(id,null)
      prepare(id).then(map=>{below.set(id,map);draw()}).catch(()=>{})
    }
    return below.get(id)
  }
  function load(){
    return loading??=read('historians/map').then(found=>{
      data=found
      // Those of whom the events tell most come first.
      const weight=data.people.map((_,i)=>data.passages.filter(p=>p[5]===i).length)
      homes=data.places.map(([lon,lat,en,de])=>({points:[lon,lat],names:[en,de],stays:[]}))
      data.people.forEach(([key,group,en,de,name,voll,,,,,stays],i)=>{
        for(const [place,a,b,guess] of stays)homes[place].stays.push({i,key,years:[a,b],guess,names:[en,de],full:[name,voll],colour:data.groups[group][0],weight:weight[i]})
      })
      for(const p of homes){
        p.stays.sort((a,b)=>b.weight-a.weight||a.years[0]-b.years[0])
        const text=n=>p.stays.toSorted((a,b)=>a.years[0]-b.years[0]).map(s=>s.full[n]+' ('+(s.guess?['c. ','um '][n]:'')+span(...s.years)+')').join(', ')+'.'
        // The dates follow the language, so the text is made anew each time.
        Object.defineProperty(p,'record',{get:()=>[...p.points,p.names[0],[],['',0,0,''],['Home of historians','Wohnort von Historikern'],
          ['Lived here: '+text(0),'Hier lebten: '+text(1),'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#greek-and-roman-historians'],[]]})
      }
      homes=homes.filter(p=>p.stays.length).sort((a,b)=>b.stays[0].weight-a.stays[0].weight)
      ways=data.people.map(person=>{
        const stops=person[10].map(([place])=>data.places[place].slice(0,2)).filter((p,n,all)=>!n||p[0]!==all[n-1][0]||p[1]!==all[n-1][1])
        return stops.length>1?course(bend(stops)):null
      })
    }).catch(error=>{loading=null;throw error})
  }
  function base(ctx,view){
    if(!data)return
    ground(view)?.base(ctx,{...view,noRoutes:true})
    // Journeys belong to the theme itself, not to the view of all maps. A chosen person without one shows the moves between homes.
    if(!view.together&&!travelling)travelling=read('historians/travels').then(found=>{trips=journeysOf(found);draw()}).catch(()=>{travelling=null})
    const alone=chosen!==null,own=alone&&trips.find(trip=>trip.key===data.people[chosen][0])
    const shown=alone?own?[own]:ways[chosen]?[{key:data.people[chosen][0],lines:[ways[chosen]],stops:[]}]:[]:view.together||view.noRoutes?[]:trips.filter(trip=>!view.years||overlaps(trip.years,view.years))
    if(!shown.length)return
    const {size,seen,line,place}=begin(ctx,view),less=slim(size,2.4),strong=alone?1:.72
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    for(const {key,lines,stops} of shown){
      const parts=lines.filter(seen)
      if(!parts.length)continue
      const colour=data.groups[data.people.find(p=>p[0]===key)[1]][0]
      ctx.globalAlpha=strength(view.alpha)*strong
      ctx.beginPath();parts.forEach(part=>line(part))
      ctx.strokeStyle=paper;ctx.lineWidth=5*less*strong;ctx.stroke()
      ctx.strokeStyle=colour;ctx.lineWidth=2.4*less*strong;ctx.stroke()
      if(alone)for(const stop of stops){
        place(vectors(stop,view.globe),0,at)
        if(at[2]<.05)continue
        ctx.beginPath();ctx.arc(at[0],at[1],4*less,0,7)
        ctx.fillStyle=paper;ctx.fill();ctx.strokeStyle=colour;ctx.lineWidth=2*less;ctx.stroke()
      }
    }
    ctx.restore()
  }
  // The portrait in a circle, drawn once and then copied. Without one the first letter stands there.
  function face({key,colour,names},r){
    const scale=Math.min(3,window.devicePixelRatio||1),id=key+r+scale
    if(!faces.has(id)){
      const wide=Math.ceil(r*2+4),sheet=Object.assign(document.createElement('canvas'),{width:wide*scale,height:wide*scale}),pen=sheet.getContext('2d')
      pen.scale(scale,scale);pen.translate(wide/2,wide/2)
      const ring=()=>{
        pen.beginPath();pen.arc(0,0,r,0,7)
        pen.strokeStyle=paper;pen.lineWidth=4;pen.stroke()
        pen.strokeStyle=colour;pen.lineWidth=2;pen.stroke()
      }
      pen.beginPath();pen.arc(0,0,r,0,7);pen.fillStyle=colour;pen.fill()
      pen.fillStyle=paper;pen.font=`700 ${r}px ${serif}`;pen.textAlign='center';pen.textBaseline='middle';pen.fillText(names[0][0],0,1)
      ring()
      if(data.pictures[key]){
        const image=new Image()
        image.onload=()=>{
          const side=Math.min(image.naturalWidth,image.naturalHeight)
          pen.save()
          pen.beginPath();pen.arc(0,0,r,0,7);pen.clip()
          pen.fillStyle='#e9edeb';pen.fillRect(-r,-r,2*r,2*r)
          pen.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)*.2,side,side,-r,-r,2*r,2*r)
          pen.restore()
          ring()
          draw()
        }
        image.src='./art/people/'+key+'.webp'
      }
      faces.set(id,{sheet,wide})
    }
    return faces.get(id)
  }
  function places(ctx,view,boxes=[]){
    if(!data)return
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,german=Number(language==='de'),near=view.together?.55:1
    const r=size*near<9?9:size*near<26?12:15,most=size*near<9?1:size*near<26?3:6
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='left'
    for(const p of homes){
      const own=chosen===null?[]:p.stays.filter(s=>s.i===chosen)
      if(!own.length&&(chosen!==null||size*near<5))continue
      const all=own.length?own:p.stays.filter(s=>!years||overlaps(s.years,years)),here=all.filter((s,n)=>all.findIndex(o=>o.i===s.i)===n)
      if(!here.length)continue
      place(vectors(p,globe),0,at)
      const [x,y]=at
      if(at[2]<.05||x<4||x>w-4||y<4||y>h-4)continue
      const mark=town(view,p,x,y,4)
      if(mark.hidden)continue
      // The portraits stand in a row over the town. Without space for all, the first ones, or the next side.
      const type=12,name=p.names[german].split(' · ')[0]
      ctx.font=`600 ${type}px ${serif}`
      const below=own.length?own.map(s=>(s.guess?['c. ','um '][german]:'')+span(...s.years)).join(', '):here.length===1||size*near>=26?here.slice(0,most).map(s=>s.names[german]).join(', '):''
      let spot
      for(let count=Math.min(here.length,most);count&&!spot;count=count>3?3:count-1){
        const step=r*1.7,wide=2*r+step*(count-1)
        for(const [left,top] of [[x-wide/2,y-7-2*r],[x+8,y-r],[x-8-wide,y-r],[x-wide/2,y+8]]){
          const box=[left-2,top-2,left+wide+2,top+2*r+2]
          if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
          boxes.push(box)
          spot={box,left,top,count,step}
          break
        }
      }
      if(!spot)continue
      mark.drawn=true
      mark.box=spot.box
      ctx.globalAlpha=strength(view.alpha)
      ctx.beginPath();ctx.arc(x,y,3,0,7)
      ctx.strokeStyle=paper;ctx.lineWidth=2.4;ctx.stroke()
      ctx.fillStyle=here[0].colour;ctx.fill()
      for(let n=spot.count-1;n>=0;n--){
        const {sheet,wide}=face(here[n],r)
        ctx.drawImage(sheet,spot.left+r+spot.step*n-wide/2,spot.top+r-wide/2,wide,wide)
      }
      const more=here.length-spot.count,lines=[[name+(more&&!own.length?' +'+more:''),ink],...below?[[below,here[0].colour]]:[]]
      const widths=lines.map(([text])=>ctx.measureText(text).width),broad=Math.max(...widths),tall=lines.length*13
      for(const [left,top] of [[x-broad/2,y+6],[spot.box[2]+3,spot.top+r-tall/2],[spot.box[0]-3-broad,spot.top+r-tall/2],[x-broad/2,spot.top-tall-3]]){
        const box=[left-2,top-1,left+broad+2,top+tall+1]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(box)
        lines.forEach(([text,colour],n)=>write(ctx,text,left,top+7+13*n,colour,paper))
        break
      }
    }
    ctx.restore()
    ground(view)?.places(ctx,{...view,noRoutes:true},boxes)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{type:'button',onclick:run});parent.append(b);return b}
    const show=(lon,lat,a,b,zoom)=>{api.setYears(a,b);api.camera(lon,lat,zoom);draw()}
    const overview=make('div','campaigns'),list=make('div','campaigns'),key=make('div','campaignKey'),people=make('div','')
    for(const [view,...name] of [['cards','All historians','Alle Historiker'],['journeys','Their journeys','Ihre Reisen'],['references','Passages by event','Textstellen nach Ereignis'],['time','Timeline','Zeitleiste']])
      button(overview,name[german],()=>api.openHistorians(view))
    for(const [from,to,lon,lat,zoom,...name] of stages)button(list,name[german],()=>show(lon,lat,from,to,zoom))
    for(const [colour,...name] of data.groups){
      const part=make('span','',name[german])
      part.style.setProperty('--tone',colour)
      key.append(part)
    }
    const open=peoplePanel(people,data,{
      title:['People','Personen'],first,chosen,words:[['Together with','Zusammen mit'],['From the life','Aus dem Leben'],['Homes','Wohnorte']],
      choose(i){
        chosen=i
        // Beside the homes of a person only the events of the life and those told by this person stay.
        const own=i===null?null:[...data.meetings.filter(m=>m[1].includes(i)).map(m=>m[0]+' '+m[4]),...data.passages.filter(p=>p[5]===i).map(p=>p[0]+' '+p[1])]
        api.only(own?.length?own:null)
        if(i===null)api.home()
        else{
          const [,,,,,,born,died,,,stays]=data.people[i],points=[...stays.map(([place])=>data.places[place]),...trips.find(trip=>trip.key===data.people[i][0])?.stops.map(stop=>stop.points)||[]],lon=points.map(p=>p[0]),lat=points.map(p=>p[1])
          const [west,east,south,north]=[Math.min(...lon),Math.max(...lon),Math.min(...lat),Math.max(...lat)]
          show((west+east)/2,(south+north)/2,born,died,Math.max(3,Math.min(18,90/Math.max(east-west,(north-south)*1.6,1))))
        }
        draw()
      },
      visit:([year,,lon,lat])=>show(lon,lat,year,year,20),
      home:(lon,lat,a,b)=>show(lon,lat,a,b,20),
      more(i){
        const told=data.passages.filter(p=>p[5]===i),row=make('div','campaigns')
        if(told.length)button(row,german?`Alle ${told.length} Ereignisse zeigen, von denen die Textstellen handeln`:`Show all ${told.length} events told in the passages`,()=>{
          const lon=told.map(p=>p[3]),lat=told.map(p=>p[4]),[west,east,south,north]=[Math.min(...lon),Math.max(...lon),Math.min(...lat),Math.max(...lat)]
          show((west+east)/2,(south+north)/2,told[0][0],told.at(-1)[0]+1,Math.max(3,Math.min(18,80/Math.max(east-west,(north-south)*1.6,1))))
        })
        button(row,german?'Werke, Textstellen und Reisen':'Works, passages and journeys',()=>api.openHistorians(data.people[i][0]))
        return [make('h4','',german?'Mehr':'More'),row]
      }
    })
    answer=()=>{
      const i=data.people.findIndex(p=>p[0]===asked)
      asked=null
      if(i>=0)open(i)
    }
    host.append(overview,people,make('div','atlasHeading',german?'Zeiten':'Times'),list,key)
    if(asked)answer()
  }
  return {load,base,places,controls}
}
