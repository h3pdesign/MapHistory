import {begin,read,shape,strength,tappable} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'
import {aroundFrame} from './softEdge.js'

// The railways of the world as they were built, one network for all historical maps, only shown while view.rails is set.
// A map shows the tracks in use in its last visible year. The colour tells when each was opened, and those of the last
// three years stand out. scripts/railways.py builds the files in public/railways and describes them.
const NEW=3,credit={credit:'© OpenHistoricalMap contributors',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#railways'}
// Screen pixels per degree from which the finer files are used.
const middle=20,close=110
export const ages=[[1850,'#3a0f6b'],[1870,'#7b1f84'],[1890,'#b5305f'],[1914,'#d2562f'],[1945,'#a8790c'],[Infinity,'#2f6f74']]
const halo='#fffdf3',fresh='#ffd21f',first=1758
const notes=[
  [16,'Industrial or military line','Industrie- oder Militärbahn'],[2,'High-speed line','Hochgeschwindigkeitsstrecke'],[1,'Narrow gauge','Schmalspur'],
  [4,'Straight line between stations, not the real course','Gerade Linie zwischen Bahnhöfen, nicht der wirkliche Verlauf'],
  [8,'Year estimated from the stations nearby or the opening of the whole line','Jahr geschätzt nach Bahnhöfen der Umgebung oder der Eröffnung der ganzen Strecke']
]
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
    return {first:row[0],last:row[1]||Infinity,opened,age:ageOf(opened),names:names[name],closed,note,source,...shape(row.slice(3),unit)}
  })
}
export const inUse=(item,year)=>item.first<=year&&year<item.last
// What the card says about one stretch of track.
export function describe({names,opened,closed,note,source,age}){
  const own=names&&(Array.isArray(names)?names:[names,names]),wikidata=typeof source==='string',dated=note&8?['about ','um ']:['','']
  return {
    names:own||['Railway','Eisenbahn'],colour:ages[age][1],
    dates:[`opened ${dated[0]}${opened}${closed?`, closed ${closed}`:''}`,`eröffnet ${dated[1]}${opened}${closed?`, stillgelegt ${closed}`:''}`],
    text:[1,2].map(i=>notes.filter(([bit])=>note&bit).map(n=>n[i]).join(' · ')),
    theme:wikidata?{credit:'Wikidata',source:'https://www.wikidata.org/wiki/'+source}:source?{credit:credit.credit,source:'https://www.openhistoricalmap.org/way/'+source}:credit
  }
}

export function railways(draw){
  let world,key='',chosen=[],panel,stopPlaying=()=>{}
  const tiles={mid:new Map(),near:new Map()},asked=new Set()
  function fetch(file,use){
    if(asked.has(file))return
    asked.add(file)
    Promise.resolve(use===start?Promise.all([read('railways/map'),read('railways/named')]):read('railways/'+file)).then(data=>{use(data);draw()}).catch(()=>setTimeout(()=>asked.delete(file),5000))
  }
  function start([data,roads]){
    const square=wide=>([x,y])=>({file:x+'_'+y,...shape([x,y,wide,wide],1)})
    world={lines:unpack(data),cells:{mid:data.cells.mid.map(square(10)),near:data.cells.near.map(square(5))},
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
    const {year,size,fine}=scene,{seen,line}=begin(ctx,view),near=Math.max(0,Math.log2(size/6))
    const solid=strength(view.alpha)*(soft?.8:view.city?.45:1),width=Math.min(3,.65+near*.3),groups=ages.map(()=>[]),latest=[],all=[]
    for(const item of chosen)if(seen(item)){
      groups[item.age].push(item);all.push(item)
      if(item.opened>year-NEW)latest.push(item)
    }
    ctx.save()
    ctx.lineCap='butt';ctx.lineJoin=view.moving?'bevel':'round'
    // Short paths are drawn faster than a long one.
    function stroke(items,colour,wide,opacity,dash=[]){
      ctx.strokeStyle=colour;ctx.lineWidth=wide;ctx.globalAlpha=solid*opacity;ctx.setLineDash(dash)
      for(let i=0;i<items.length;i+=80){
        ctx.beginPath()
        for(let k=i;k<Math.min(i+80,items.length);k++)line(items[k],!dash.length)
        ctx.stroke()
      }
    }
    if(size>30&&!view.moving)stroke(all,halo,width+1.6,.55)
    stroke(latest,fresh,width+Math.min(3.2,.9+near*.8),.85)
    // Old lines on top, so that they stay visible in a dense network.
    for(let age=ages.length-1;age>=0;age--)if(groups[age].length)stroke(groups[age],ages[age][1],width,.6+Math.min(.35,near*.1))
    // Close up the line looks like the sign of a railway on printed maps.
    if(size>500&&!view.moving)stroke(all,halo,Math.max(1,width-1.6),.9,[6,6])
    ctx.restore()
    if(soft)soft.finish()
    // From afar the lines are too general to tell one from another.
    if(fine&&all.length)view.marks?.push({lines:all,quiet:true,pick:card})
    for(const road of world.named){
      const lines=road.parts.filter(p=>p.first<=year&&seen(p))
      if(lines.length&&year>=road.from)tappable({marks:view.marks,theme:road.about.theme},road.about,{lines})
    }
  }
  function places(ctx,view,boxes){
    const scene=view.city?null:gather(view)
    if(!scene)return
    const {year,size}=scene,{place,seen}=begin(ctx,view)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    for(const road of world.named){
      const parts=road.parts.filter(p=>p.first<=year&&seen(p))
      if(parts.length)writeAlong(ctx,{marks:view.marks,moving:view.moving,theme:road.about.theme,w:view.w,h:view.h},boxes,trail(parts,place,view.globe,size),road.about,{text:`${pick(road.about.names)} · ${road.to}`,type:10.5,halo})
    }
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
    const text=yearOf(view.years,view.theme)?pick(['Tracks in use in the last visible year, coloured by the year they opened. Yellow: new in its last three years.','Strecken, die im letzten sichtbaren Jahr in Betrieb waren, gefärbt nach dem Jahr der Eröffnung. Gelb: neu in dessen letzten drei Jahren.'])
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
