import {begin,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'
import {aroundFrame} from './softEdge.js'

// The railways of the world as they were built, one network for all historical maps, only shown while view.rails is set.
// A map shows the tracks in use in its last visible year. The colour tells when each was opened, and those of the last
// three years stand out. scripts/railways.py builds the files in public/railways and describes them.
const NEW=3,credit={credit:'© OpenHistoricalMap contributors',source:'https://github.com/h3pdesign/Orbiseum/blob/main/docs/historical-maps.md#railways'}
// Screen pixels per degree from which the finer files are used, stations show, and a track is drawn with its sleepers.
const middle=20,close=110,stops=280,sleepers=2600
// Main, second and minor lines: how much thinner each is drawn, and between which sizes it fades in.
const MAIN=32,SECOND=64,ranks=[[1,0,1],[.72,7,16],[.5,24,55]]
// Until then so few railways lie on the map that every one shows from afar.
const pioneers=1860
const between=(size,[,from,to])=>Math.max(0,Math.min(1,(size-from)/(to-from)))
export const rankOf=note=>note&MAIN?0:note&SECOND?1:2
// The width of a main line: a hairline on the globe, a broad band beside a city.
export const widthAt=size=>Math.max(.7,Math.min(5,.7+.52*Math.max(0,Math.log2(size/5))**.95))
// How clearly the lines of a rank show.
export const clearness=(rank,size,year)=>year<=pioneers?1:between(size,ranks[rank])
export const ages=[[1850,'#3a0f6b'],[1870,'#7b1f84'],[1890,'#b5305f'],[1914,'#d2562f'],[1945,'#a8790c'],[Infinity,'#2f6f74']]
const halo='#fffdf3',fresh='#ffd21f',ink='#4a3526',first=1758
const notes=[
  [16,'Industrial or military line','Industrie- oder Militärbahn'],[2,'High-speed line','Hochgeschwindigkeitsstrecke'],[1,'Narrow gauge','Schmalspur'],
  [4,'Straight line between stations, not the real course','Gerade Linie zwischen Bahnhöfen, nicht der wirkliche Verlauf'],
  [8,'Year estimated from the stations nearby or the opening of the whole line','Jahr geschätzt nach Bahnhöfen der Umgebung oder der Eröffnung der ganzen Strecke']
]
const sans='Inter,system-ui,sans-serif'
const pick=names=>names[Number(language==='de')]
export const ageOf=year=>ages.findIndex(([last])=>year<=last)
// The year whose railways a view shows, or nothing where it ends before the first of them.
export function yearOf(years,theme){
  const last=years?Math.min(years[1],Math.max(years[0],theme?.span?.[1]??years[1])):theme?.year
  return last>=first?last:null
}
export function unpack({unit,names,about,lines}){
  return lines.map(row=>{
    const [name,opened,closed,note,source]=about[row[2]]
    return {first:row[0],last:row[1]||Infinity,opened,age:ageOf(opened),rank:rankOf(note),names:names[name],closed,note,source,...shape(row.slice(3),unit)}
  })
}
export const inUse=(item,year)=>item.first<=year&&year<item.last
// What the card says about one stretch of track.
export function describe({names,opened,closed,note,source,age}){
  const own=names&&(Array.isArray(names)?names:[names,names]),wikidata=typeof source==='string',dated=note&8?['about ','um ']:['','']
  return {
    names:own||['Railway','Eisenbahn'],colour:ages[age][1],
    dates:closed?[`opened ${dated[0]}${opened}, closed ${closed}`,`eröffnet ${dated[1]}${opened}, stillgelegt ${closed}`]:[`opened ${dated[0]}${opened}`,`eröffnet ${dated[1]}${opened}`],
    text:[1,2].map(i=>notes.filter(([bit])=>note&bit).map(n=>n[i]).join(' · ')),
    theme:wikidata?{credit:'Wikidata',source:'https://www.wikidata.org/wiki/'+source}:source?{credit:credit.credit,source:'https://www.openhistoricalmap.org/way/'+source}:credit
  }
}

export function railways(draw){
  let world,key='',chosen=[],panel,stopPlaying=()=>{}
  const tiles={mid:new Map(),near:new Map()},halls=new Map(),asked=new Set()
  function fetch(file,use){
    if(asked.has(file))return
    asked.add(file)
    Promise.resolve(use===start?Promise.all([read('railways/map'),read('railways/named')]):read('railways/'+file)).then(data=>{use(data);draw()}).catch(()=>setTimeout(()=>asked.delete(file),5000))
  }
  function start([data,roads]){
    const square=wide=>([x,y])=>({file:x+'_'+y,...shape([x,y,wide,wide],1)})
    world={lines:unpack(data),cells:{mid:data.cells.mid.map(square(10)),near:data.cells.near.map(square(5)),stations:data.cells.stations.map(square(5))},
      named:roads.map(([id,from,to,view,en,de,factEn,factDe,who,link,stops,lines])=>{
        const parts=lines.map(row=>({first:row[0],...shape(row.slice(1),1000)}))
        const way=stops.map(s=>s.join(' – ')).join(' · ')
        return {id,from,to,view,parts,about:{names:[en,de],years:[from,to],kind:'b',colour:ages[ageOf(to)][1],text:[factEn,factDe].map(f=>[f,way].filter(Boolean).join(' · ')),theme:{credit:who,source:link}}}
      })}
  }
  const card=item=>item.about??=Object.assign(describe(item),{item})
  function gather(view){
    const year=view.rails&&yearOf(view.years,view.theme),size=view.projection.scale()*Math.PI/180
    if(!year)return null
    fetch('map',start)
    if(!world)return null
    const {seen}=begin(null,view)
    let use='',cells=[]
    // Until all finer files of the view are there, the next coarser ones stay.
    for(const step of size>=close?['near','mid']:size>=middle?['mid']:[]){
      const list=world.cells[step].filter(seen)
      for(const {file} of list)fetch(step+'/'+file,data=>tiles[step].set(file,unpack(data)))
      if(!use&&list.every(({file})=>tiles[step].has(file))){use=step;cells=list.map(c=>c.file)}
    }
    const next=[year,use,...cells].join()
    if(next!==key){
      key=next
      chosen=(use?cells.flatMap(file=>tiles[use].get(file)):world.lines).filter(item=>inUse(item,year))
    }
    return {year,size,fine:!!use}
  }
  function base(screen,view){
    if(panel)refresh(view)
    const scene=gather(view)
    if(!scene)return
    // A city plan with tracks of its own takes over from these at its edge.
    const tracks=view.plan?.detail>.5&&view.plan.ways?.tracks,soft=tracks&&aroundFrame(screen,view,...tracks)
    if(tracks&&!soft)return
    const ctx=soft?soft.ctx:screen
    const {year,size,fine}=scene,{seen,line}=begin(ctx,view),solid=strength(view.alpha)*(soft?.8:view.city?1-.45*(view.plan?.detail??1):1),wide=widthAt(size),still=!view.moving&&!view.passing
    const shown=ranks.map((_,rank)=>clearness(rank,size,year)),groups=new Map(),byRank=ranks.map(()=>[]),latest=[],all=[]
    for(const item of chosen)if(shown[item.rank]&&seen(item)){
      const straight=size>=middle*3&&item.note&4?1:0,id=item.rank*100+(ages.length-1-item.age)*10+straight
      if(!groups.has(id))groups.set(id,[])
      groups.get(id).push(item);all.push(item);byRank[item.rank].push(item)
      if(item.opened>year-NEW)latest.push(item)
    }
    ctx.save()
    ctx.lineCap='butt';ctx.lineJoin=view.moving?'bevel':'round'
    // Short paths are drawn faster than a long one.
    function stroke(items,colour,width,opacity,dash=[]){
      ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.globalAlpha=solid*opacity;ctx.setLineDash(dash)
      for(let i=0;i<items.length;i+=80){
        ctx.beginPath()
        for(let k=i;k<Math.min(i+80,items.length);k++)line(items[k],!dash.length)
        ctx.stroke()
      }
    }
    const thick=rank=>Math.max(.5,wide*ranks[rank][0])
    // The light edge lifts main lines first, the smaller ones as soon as there is room between them.
    if(still)byRank.forEach((items,rank)=>{if(size>[30,90,220][rank])stroke(items.filter(i=>!(i.note&4)),halo,thick(rank)+1.6,.6)})
    // New lines glow, from afar only as much as a thin line can bear.
    stroke(latest,fresh,wide+Math.min(3.2,.5+wide*.75),Math.min(.85,.45+size/200))
    const tied=size>=sleepers&&still
    // Main lines lie on top, and among equals the old ones, so that they stay visible in a dense network.
    for(const [id,items] of [...groups].sort(([a],[b])=>Math.floor(b/100)-Math.floor(a/100)||a-b)){
      const rank=Math.floor(id/100),colour=ages[ages.length-1-Math.floor(id%100/10)][1],width=thick(rank),clear=shown[rank]*[.95,.55+Math.min(.35,size/400),.45+Math.min(.35,size/900)][rank],straight=id%10
      // Close to a town a track gets its sleepers. A straight line between stations stays a dashed one.
      if(tied&&!straight)stroke(items,ink,width+4,.75*clear,[1.6,4.4])
      stroke(items,colour,width,clear,straight?[4+width*2,2+width]:[])
    }
    // The sign of a railway on printed maps, near a town the light between the two rails.
    if(tied)byRank.forEach((items,rank)=>stroke(items.filter(i=>!(i.note&4)),halo,Math.max(.6,thick(rank)-3),.8))
    else if(size>420&&still)byRank.slice(0,2).forEach((items,rank)=>stroke(items.filter(i=>!(i.note&4)),halo,Math.max(.8,thick(rank)-1.7),.92,rank?[5,5]:[8,8]))
    ctx.restore()
    if(soft)soft.finish()
    // From afar the lines are too general to tell one from another.
    if(fine&&all.length)view.marks?.push({lines:all,quiet:true,pick:card})
    for(const road of world.named){
      const lines=road.parts.filter(p=>p.first<=year&&seen(p))
      if(lines.length&&year>=road.from)tappable({marks:view.marks,theme:road.about.theme},road.about,{lines})
    }
  }
  // Stations as on a railway map: great ones first, with their names as far as there is room.
  function halts(ctx,view,boxes,{year,size}){
    if(size<stops)return
    const {place,seen}=begin(ctx,view),cells=world.cells.stations.filter(seen),wide=widthAt(size),plain=size<900,named=new Set((view.towns||[]).flatMap(m=>[].concat(m.place?.names||m.place?.name||[],m.place?.en||[],m.place?.de||[]))),at=[0,0,0]
    for(const {file} of cells)fetch('stations/'+file,data=>halls.set(file,data.map(([rank,first,last,x,y,en,de=en])=>({rank,first,last:last||Infinity,points:[x/1e4,y/1e4],centre:[x/1e4,y/1e4],reach:0,names:[en,de]}))))
    const found=[]
    for(const {file} of cells)for(const stop of halls.get(file)||[]){
      if(!inUse(stop,year)||size<[stops,stops*2,700][stop.rank]||!seen(stop))continue
      place(vectors(stop,view.globe),0,at)
      if(at[2]>.05&&at[0]>0&&at[1]>0&&at[0]<view.w&&at[1]<view.h)found.push([stop,at[0],at[1]])
    }
    found.sort(([a],[b])=>a.rank-b.rank||a.first-b.first)
    ctx.lineWidth=1.4;ctx.setLineDash([])
    for(let i=found.length;i--;){
      const [stop,x,y]=found[i],r=Math.max(1.8,wide*[.95,.8,.6][stop.rank])
      ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=halo;ctx.fill();ctx.strokeStyle=ink;ctx.stroke()
      const about=stop.about??={names:stop.names,colour:ink,kind:'b',dates:stop.last<Infinity?[`Station, from ${stop.first} to ${stop.last}`,`Bahnhof, ab ${stop.first} bis ${stop.last}`]:[`Station, from ${stop.first}`,`Bahnhof, ab ${stop.first}`],text:['',''],theme:{credit:'Wikidata',source:'https://www.wikidata.org'}}
      tappable({marks:view.marks,theme:about.theme},about,{box:[x-r-3,y-r-3,x+r+3,y+r+3]})
    }
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    let count=0
    for(const [stop,x,y] of found){
      if(count>=60)break
      ctx.font=`${stop.rank?500:600} ${stop.rank?10:11}px ${sans}`
      const text=pick(stop.names),r=wide+4,long=ctx.measureText(text).width
      // Where a town already has its name, the stop beside it needs none.
      if(size<420||plain&&stop.rank>1||named.has(text))continue
      const spot=[[x+r,y],[x-r-long,y]].find(([a,b])=>a>2&&a+long<view.w-2&&b>8&&b<view.h-8&&free(boxes,[a-2,b-6,a+long+2,b+6]))
      if(!spot)continue
      count++;boxes.push([spot[0]-2,spot[1]-6,spot[0]+long+2,spot[1]+6])
      write(ctx,text,...spot,ink,halo)
    }
  }
  function places(ctx,view,boxes){
    const scene=gather(view)
    if(!scene)return
    const {year,size}=scene,{place,seen}=begin(ctx,view)
    // Over a plan with tracks of its own these stations would lie beside them.
    if(view.plan?.detail>.5&&view.plan.ways?.tracks)return
    if(view.city){ctx.save();ctx.globalAlpha=strength(view.alpha);halts(ctx,view,boxes,scene);ctx.restore();return}
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    for(const road of world.named){
      const parts=road.parts.filter(p=>p.first<=year&&seen(p))
      if(parts.length)writeAlong(ctx,{marks:view.marks,moving:view.moving,theme:road.about.theme,w:view.w,h:view.h},boxes,trail(parts,place,view.globe,size),road.about,{text:`${pick(road.about.names)} · ${road.to}`,type:10.5,halo})
    }
    halts(ctx,view,boxes,scene)
    ctx.restore()
  }

  // Buttons for years and great lines, a player and the key. They stay hidden until the railways are shown.
  function controls(host,api,{box=[-180,-90,180,90],span=[-1e5,1e5]}){
    stopPlaying();panel=null
    if(span[1]<1825)return
    const german=language==='de',make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
    const own=make('div','','mapControls'),chips=make('div','','campaigns'),lines=make('div','','campaigns'),key=make('div','','waterKey')
    const button=(list,text,run)=>{const b=make('button',text);b.onclick=run;list.append(b);return b}
    const show=year=>api.setYears(Math.max(1700,year-20),year),end=Math.min(1940,span[1]),begins=Math.max(1826,Math.min(span[0],end))
    const play=button(chips,'',()=>{
      if(play.timer)return stopPlaying()
      let year=begins,wanted=show(year)
      play.textContent=german?'Anhalten':'Stop'
      play.timer=setInterval(()=>{
        // Whoever moves the timeline or hides the railways takes over.
        if(!own.isConnected||own.hidden||api.years().join()!==wanted.join()||year>=end)return stopPlaying()
        year=Math.min(end,year+1);wanted=show(year)
      },350)
    })
    stopPlaying=()=>{clearInterval(play.timer);play.timer=null;play.textContent=(german?'Abspielen ':'Play ')+begins+'–'+end}
    stopPlaying()
    for(const year of [1840,1850,1870,1890,1914,1950,2020])if(year>=span[0]&&year<=span[1])button(chips,year,()=>{stopPlaying();show(year)})
    ages.forEach(([last,colour],i)=>{
      const from=i?ages[i-1][0]+1:0,item=make('span'),dot=make('canvas')
      if(from>span[1])return
      dot.width=72;dot.height=48
      const ctx=dot.getContext('2d');ctx.fillStyle=colour;ctx.fillRect(3,20,66,9)
      item.append(dot,!i?(german?'bis ':'to ')+last:last===Infinity?(german?'ab ':'from ')+from:from+'–'+last)
      key.append(item)
    })
    const hint=make('small'),by=make('a','© OpenHistoricalMap contributors · © OpenStreetMap contributors · Wikidata')
    Object.assign(by,{href:credit.source,target:'_blank',rel:'noopener'})
    const thanks=make('small');thanks.append(by)
    own.append(make('div',german?'Eisenbahnen':'Railways','atlasHeading'),hint,chips,lines,key,thanks)
    own.hidden=true
    host.append(own)
    panel={own,hint,lines,box,span,button,api,filled:false}
  }
  function refresh(view){
    const {own,hint,lines,box,span,button,api}=panel
    if(own.hidden===!!view.rails)own.hidden=!view.rails
    if(!view.rails)return
    const text=yearOf(view.years,view.theme)?pick(['Tracks in use in the last visible year, coloured by the year they opened. Yellow: new in its last three years. Broad: main lines. Dashed: straight between stations, course not known. Zoom in for smaller lines and stations.','Strecken, die im letzten sichtbaren Jahr in Betrieb waren, gefärbt nach dem Jahr der Eröffnung. Gelb: neu in dessen letzten drei Jahren. Breit: Hauptstrecken. Gestrichelt: gerade Linie zwischen Bahnhöfen, Verlauf nicht bekannt. Näher heran erscheinen kleinere Strecken und Bahnhöfe.'])
      :pick(['The visible years end before the first railways. Choose a year.','Die sichtbaren Jahre enden vor den ersten Eisenbahnen. Wählen Sie ein Jahr.'])
    if(hint.textContent!==text)hint.textContent=text
    if(!world)return fetch('map',start)
    if(panel.filled)return
    panel.filled=true
    for(const road of world.named){
      const [x,y]=road.view
      if(road.to<span[0]||road.from>span[1]||x<box[0]||x>box[2]||y<box[1]||y>box[3])continue
      button(lines,pick(road.about.names),()=>{stopPlaying();api.setYears(road.from-10,road.to);api.camera(...road.view)})
    }
  }
  return {base,places,controls}
}
