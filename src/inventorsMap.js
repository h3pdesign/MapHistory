import {begin,course,free,read,slim,strength,town,vectors,write} from './vectorMap.js'
import {kingdomMap} from './kingdomMap.js'
import {peoplePanel} from './people.js'
import {overlaps} from './campaignMap.js'
import {bend} from './weimarMap.js'
import {language,say} from './i18n.js'
import './inventorTexts.js'

// German inventors and industrialists: their workshops, works and laboratories by field, and the way of life of a chosen
// person. scripts/inventors.py builds the data. The lands below are those of German history, which the view of all maps
// shows by itself.
const paper='#fffaf0',ink='#33211a',serif='Georgia,"Times New Roman",serif'
// One sign for each field within 5 units around the middle, in the order of the data: electricity, machines, iron,
// cars, flight, optics, chemistry, medicine, daily life.
const signs=[
  'M1-5-3.4.8H-.4L-1.4 5 3.4-1.4H.4Z',
  'M-4.6-3.6H-.8V-.8H1.6V-3.4H3.4V-.8H4.6V2.6H-4.6ZM-3.4-2.4V-.8H-2V-2.4ZM-4.2 3.1A1.5 1.5 0 0 0-1.2 3.1ZM1 3.1A1.5 1.5 0 0 0 4 3.1Z',
  'M-4.6 4.4V-4.6H-2.8V-.4L.2-2.4V-.4L3.2-2.4V-.4H4.6V4.4Z',
  'M-4.8 2V-.4L-3-.8-1.8-3.2H1.8L3.2-.8 4.8-.2V2ZM-3.8 2.5A1.4 1.4 0 0 0-1 2.5ZM1 2.5A1.4 1.4 0 0 0 3.8 2.5Z',
  'M0-5Q.9-4.4.9-2.6V-1.2L5 1.4V2.6L.9 1.4V3.2L2.2 4.2V5L0 4.4-2.2 5V4.2L-.9 3.2V1.4L-5 2.6V1.4L-.9-1.2V-2.6Q-.9-4.4 0-5Z',
  'M0-4.8Q3.4 0 0 4.8-3.4 0 0-4.8ZM-4.8-.5H-2.4V.5H-4.8ZM2.4-.5H4.8V.5H2.4Z',
  'M-1.8-4.8H1.8V-3.8H1.2V-1L4.2 3.6Q4.4 4.8 3.4 4.8H-3.4Q-4.4 4.8-4.2 3.6L-1.2-1V-3.8H-1.8Z',
  'M-1.6-4.6H1.6V-1.6H4.6V1.6H1.6V4.6H-1.6V1.6H-4.6V-1.6H-1.6Z',
  'M0-4.8L4.8-.6H3.4V4.4H1V1.2H-1V4.4H-3.4V-.6H-4.8Z'
]
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const periods=[
  [1800,1846,'Pioneers and first machine works','Wegbereiter und erste Maschinenfabriken',10,51,13],[1847,1870,'Telegraph, railway and cast steel','Telegraf, Eisenbahn und Gussstahl',10,51.4,13],
  [1871,1890,'Dynamo, engine and motor car','Dynamo, Motor und Automobil',10,50.5,14],[1891,1914,'Electricity, chemistry and flight','Elektrizität, Chemie und Luftfahrt',10,50.5,14],
  [1915,1932,'War, rockets and radio','Krieg, Raketen und Rundfunk',10,51,14],[1933,1945,'Inventors under National Socialism','Erfinder im Nationalsozialismus',10,51,14]
]
const areas=[
  [['Berlin','Berlin'],13.35,52.5,420],[['Ruhr and Rhine','Ruhr und Rhein'],7,51.3,95],[['Stuttgart and Mannheim','Stuttgart und Mannheim'],9,49,70],[['Rhine and Main','Rhein und Main'],8.5,50,95],
  [['Saxony and Thuringia','Sachsen und Thüringen'],12.4,51,50],[['Bavaria','Bayern'],11.2,48.9,45],[['Kassel and Hanover','Kassel und Hannover'],9.7,52,50],[['Lake Constance','Bodensee'],9.4,47.7,120]
]
const first=['wernersiemens','bosch','benz','berthabenz','daimler','diesel','virchow','henschel','alfredkrupp','zeiss','roentgen','zuse']
// Screen pixels per degree from which each rank shows, alone and among other maps.
const steps=[[0,13,38],[16,45,120]]

// The gallery chooses a person here, also before the map is ready.
let asked=null,answer=null
/** Chooses an inventor by key and, if given, goes to one of their works. */
export function showInventor(key,work){
  asked=[key,work]
  answer?.()
}

export function inventorsMap(draw){
  const at=[0,0,0],hidden=new Set(),pictures=new Map(),shapes=signs.map(()=>null)
  let data,works,ways,loading,land,chosen=null
  // The lands only load when this map stands alone.
  function lands(view){
    if(view.together)return
    if(!land){
      land=kingdomMap(draw,'germany')
      land.load().then(draw).catch(()=>{land=null})
    }
    return land
  }
  function load(){
    return loading??=read('inventors/map').then(found=>{
      data=found
      const names=(who,n)=>who.map(i=>data.people[i][4+n]).join(', ')
      works=data.works.map(([field,rank,from,to,lost,lon,lat,en,de,who,text,german,...source])=>({
        field,rank,who,years:[from,to||9999],spot:course([[lon,lat]]),
        place:{names:[en,de],points:[lon,lat],rank,record:[lon,lat,en,[['f',from,9,0,''],...(to?[[lost?'w':'x',to,9,0,'']]:[])],['',0,0,''],
          data.groups[field].slice(1),Object.defineProperty(['',german+' '+names(who,1)+'.',source],0,{get:()=>say(text)+' '+names(who,0)+'.'}),[]]}
      })).sort((a,b)=>a.rank-b.rank)
      // The homes of each person, and the way between them.
      ways=data.people.map(person=>{
        const homes=new Map()
        for(const [place,a,b] of person[10]){
          if(!homes.has(place)){const [lon,lat,en,de]=data.places[place];homes.set(place,{spot:course([[lon,lat]]),names:[en,de],years:[]})}
          homes.get(place).years.push(a===b?a:a+'–'+b)
        }
        const stops=person[10].map(([place])=>data.places[place].slice(0,2)).filter((p,n,all)=>!n||p[0]!==all[n-1][0]||p[1]!==all[n-1][1])
        return {homes:[...homes.values()],line:stops.length>1?course(bend(stops)):null}
      })
    }).catch(error=>{loading=null;throw error})
  }
  // Each sign is drawn once and then copied.
  function picture(field,r){
    const scale=Math.min(3,window.devicePixelRatio||1),key=[field,r,scale].join()
    if(!pictures.has(key)){
      const wide=Math.ceil(r*2+5),sheet=Object.assign(document.createElement('canvas'),{width:wide*scale,height:wide*scale}),ctx=sheet.getContext('2d')
      ctx.scale(scale,scale);ctx.translate(wide/2,wide/2)
      ctx.beginPath();ctx.arc(0,0,r,0,7)
      ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.stroke()
      ctx.fillStyle=data.groups[field][0];ctx.fill()
      ctx.scale(r/7.4,r/7.4)
      ctx.fillStyle=paper;ctx.fill(shapes[field]??=new Path2D(signs[field]),'evenodd')
      pictures.set(key,{sheet,wide})
    }
    return pictures.get(key)
  }
  function base(ctx,view){
    if(!data)return
    lands(view)?.base(ctx,{...view,alpha:view.alpha*.6,noRoutes:true})
    const way=chosen===null?null:ways[chosen].line
    if(!way)return
    const {size,seen,line}=begin(ctx,view)
    if(!seen(way))return
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.lineJoin=ctx.lineCap='round'
    const less=slim(size,2.4)
    ctx.beginPath();line(way)
    ctx.strokeStyle=paper;ctx.lineWidth=5*less;ctx.stroke()
    ctx.strokeStyle=data.groups[data.people[chosen][1]][0];ctx.lineWidth=2.4*less;ctx.stroke()
    ctx.restore()
  }
  // Writes a name with an optional second line beside a point and returns its box.
  function label(ctx,boxes,w,h,x,y,r,type,name,colour,below=''){
    ctx.font=`600 ${type}px ${serif}`
    const wide=Math.max(ctx.measureText(name).width,below?ctx.measureText(below).width*.9:0),tall=below?12:0
    for(const [left,mid] of [[x+r+3,y],[x-r-3-wide,y],[x-wide/2,y-r-8-tall],[x-wide/2,y+r+8]]){
      const box=[left-2,mid-7,left+wide+2,mid+7+tall]
      if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
      boxes.push(box)
      write(ctx,name,left,mid,colour,paper)
      if(below){ctx.font=`600 10.5px ${serif}`;write(ctx,below,left,mid+12,ink,paper)}
      return box
    }
  }
  function places(ctx,view,boxes=[]){
    if(!data)return
    const {place,size}=begin(ctx,view),{globe,w,h,years,together}=view,german=Number(language==='de'),from=steps[Number(!!together)],large=together||size<20?7:size<60?9:11
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    const seen=(spot,edge)=>{
      place(vectors(spot,globe),0,at)
      return at[2]>=.05&&at[0]>-edge&&at[1]>-edge&&at[0]<w+edge&&at[1]<h+edge
    }
    // First the homes of the chosen person, with the years there.
    if(chosen!==null){
      const colour=data.groups[data.people[chosen][1]][0],names=[]
      for(const home of ways[chosen].homes){
        if(!seen(home.spot,9))continue
        const [x,y]=at,r=4.5
        boxes.push([x-r,y-r,x+r,y+r])
        ctx.beginPath();ctx.arc(x,y,r,0,7)
        ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.stroke()
        ctx.fillStyle=colour;ctx.fill()
        names.push([home,x,y,r])
      }
      for(const [home,x,y,r] of names)label(ctx,boxes,w,h,x,y,r,12.5,home.names[german],colour,home.years.join(', '))
    }
    const shown=[]
    for(const item of works){
      const own=chosen!==null&&item.who.includes(chosen)
      if(!own&&(chosen!==null||size<from[item.rank]||hidden.has(item.field)||years&&!overlaps(item.years,years)))continue
      if(!seen(item.spot,14))continue
      let [x,y]=at
      const r=large-item.rank,mark=town(view,item.place,x,y,r+1)
      if(mark.hidden)continue
      // Where a home or the town of another map has the spot, a work stands beside it.
      const aside=!own&&item.rank&&size<30?[[0,0]]:[[0,0],[-r-6,-2],[0,-r-8],[0,r+8],[r+6,-2],[-r-14,0]]
      const spot=aside.find(([a,b])=>free(boxes,[x+a-r,y+b-r,x+a+r,y+b+r]))
      if(!spot)continue
      x=mark.x=x+spot[0];y=mark.y=y+spot[1]
      mark.drawn=true
      boxes.push([x-r,y-r,x+r,y+r])
      const {sheet,wide}=picture(item.field,r)
      ctx.drawImage(sheet,x-wide/2,y-wide/2,wide,wide)
      shown.push([item,x,y,r,mark])
    }
    if(size>=(together?90:20))for(const [item,x,y,r,mark] of shown){
      const name=item.place.names[german],box=label(ctx,boxes,w,h,x,y,r,size<60?11.5:12.5,size<150?name.split(',')[0]:name,data.groups[item.field][0])
      if(box)mark.box=box
    }
    ctx.restore()
    // From afar the many small lands keep their names to themselves.
    lands(view)?.places(ctx,{...view,noRoutes:true,...size<60&&{cover:{has:()=>true}}},boxes)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),views=make('div','campaigns'),key=make('div','stoneKey')
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{type:'button',onclick:run});parent.append(b);return b}
    for(const [from,to,en,de,...view] of periods)button(list,[en,de][german],()=>{api.setYears(from,to);api.camera(...view);draw()})
    for(const [text,...view] of areas)button(views,text[german],()=>api.camera(...view))
    data.groups.forEach(([,...names],field)=>{
      const b=button(key,'',()=>{
        if(!hidden.delete(field))hidden.add(field)
        b.setAttribute('aria-pressed',!hidden.has(field))
        draw()
      }),{sheet,wide}=picture(field,9),copy=Object.assign(document.createElement('canvas'),{width:sheet.width,height:sheet.height})
      copy.getContext('2d').drawImage(sheet,0,0)
      copy.style.width=copy.style.height=wide+'px'
      b.setAttribute('aria-pressed',!hidden.has(field))
      b.append(copy,names[german])
    })
    const show=(lon,lat,a,b,zoom)=>{api.setYears(a,b);api.camera(lon,lat,zoom);draw()}
    const visit=([,,from,to,,lon,lat])=>show(lon,lat,from,to||1945,250)
    const people=make('div','')
    const open=peoplePanel(people,data,{
      title:['People','Personen'],first,chosen,words:[['Linked with','Verbunden mit'],['Links and inventions','Verbindungen und Erfindungen'],['Stations','Stationen']],
      choose(i){
        chosen=i
        // Beside the way of a person only their own inventions and events stay.
        api.only(i===null?null:data.meetings.filter(m=>m[1].includes(i)).map(m=>m[0]+' '+m[4]))
        if(i===null)api.home()
        else{
          const homes=data.people[i][10],points=homes.map(([place])=>data.places[place]),lon=points.map(p=>p[0]),lat=points.map(p=>p[1])
          const [west,east,south,north]=[Math.min(...lon),Math.max(...lon),Math.min(...lat),Math.max(...lat)]
          show((west+east)/2,(south+north)/2,homes[0][1],homes.at(-1)[2],Math.max(3,Math.min(60,90/Math.max(east-west,(north-south)*1.6,1))))
        }
        draw()
      },
      visit:([year,,lon,lat])=>show(lon,lat,year,year,40),
      home:(lon,lat,a,b)=>show(lon,lat,a,b,40),
      more(i){
        const own=data.works.filter(w=>w[9].includes(i)),row=make('div','campaigns')
        for(const work of own)button(row,work[7+german],()=>visit(work))
        return own.length?[make('h4','',german?'Wirkungsstätten':'Works'),row]:[]
      }
    })
    answer=()=>{
      const [who,work]=asked
      asked=null
      open(data.people.findIndex(p=>p[0]===who))
      if(work)visit(work)
    }
    host.append(people,make('div','atlasHeading',german?'Zeitalter':'Periods'),list,make('div','atlasHeading',german?'Gebiete der Technik':'Fields'),key,
      make('small','stoneNote',german?`${works.length} Werke, Werkstätten und Labore. Näher heran erscheinen mehr.`:`${works.length} works, workshops and laboratories. More appear as you zoom in.`),
      make('div','atlasHeading',german?'Orte':'Areas'),views)
    if(asked)answer()
  }
  return {load,base,places,controls}
}
