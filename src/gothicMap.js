import {begin,course,free,read,strength,town,vectors,write} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'

// Gothic cathedrals and great churches. Each grows with the years: a pale church fills with colour from its first stone
// to its completion, and gets its spires with the last late works. scripts/gothic.py builds the data.
const paper='#fffaf0',serif='Georgia,"Times New Roman",serif'
export const styles={
  E:['#1d6b57','Early Gothic','Frühgotik'],
  H:['#23509b','High Gothic','Hochgotik'],
  F:['#8a3a8f','Late Gothic','Spätgotik'],
  G:['#a32638','English Gothic','Englische Gotik'],
  B:['#b4541a','Brick Gothic','Backsteingotik'],
  S:['#8a6a00','Gothic of the South','Gotik des Südens']
}
// The front of a church within 5 units around the middle, with spires and with bare towers.
const spires='M-4.4 5V-1L-3.1-5.4-1.8-1V-.8L0-3 1.8-.8V-1L3.1-5.4 4.4-1V5H1.2V3Q1.2 1.6 0 .8-1.2 1.6-1.2 3V5Z'
const towers='M-4.4 5V-2.4H-1.8V-1.2L0-3 1.8-1.2V-2.4H4.4V5H1.2V3Q1.2 1.6 0 .8-1.2 1.6-1.2 3V5Z'
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const periods=[
  [1135,1193,'Beginnings around Paris','Anfänge um Paris',2.6,49.1,45],[1194,1250,'The great French cathedrals','Die großen französischen Kathedralen',3,48.8,28],
  [1220,1330,'Gothic spreads across Europe','Die Gotik erobert Europa',7,49,8],[1331,1430,'The Parlers and high towers','Die Parler und hohe Türme',11,48.8,12],
  [1431,1550,'Late splendour','Späte Pracht',4,47,8],[1551,2026,'Completed, destroyed, restored','Vollendet, zerstört, erneuert',8,49,8]
]
const areas=[
  [['Paris and the north','Paris und der Norden'],2.9,49.2,45],[['Normandy','Normandie'],0,49.2,55],[['Southern France','Südfrankreich'],2,44.4,25],[['England','England'],-1.4,52.4,22],[['Scotland and Ireland','Schottland und Irland'],-5,55,18],
  [['Low Countries','Niederlande und Flandern'],4.5,51.4,45],[['Rhine','Rhein'],7.4,49.6,28],[['Bavaria and Swabia','Bayern und Schwaben'],11,48.8,36],[['Baltic brick','Backstein an der Ostsee'],14.5,54.6,18],[['Bohemia and Austria','Böhmen und Österreich'],15.5,49.2,28],
  [['Poland','Polen'],18.6,52,18],[['Scandinavia','Skandinavien'],14.5,60,9],[['Castile','Kastilien'],-4.5,41.2,24],[['Catalonia','Katalonien'],2,41,34],[['Italy','Italien'],10.8,44.2,18],[['Cyprus','Zypern'],33.5,35.1,90]
]
// Screen pixels per degree from which each rank shows, alone and among other maps.
const steps=[[0,11,26],[16,45,90]]
// "Kathedrale von Sens" and "St. Nikolai, Stralsund" are short for their towns.
const short=name=>name.replace(/^.+, (?=[^,]+$)| (Cathedral|Minster|Abbey Church)$|^(Kathedrale|Dom) (von|zu) /g,'')
// How much of a church stands in a year, from 0 to 1. Without a year all of it.
export const share=({begun,done},year)=>year===undefined?1:Math.max(0,Math.min(1,(year-begun)/(done-begun)))

export function gothicMap(draw){
  const at=[0,0,0],hidden=new Set(),pictures=new Map(),shapes={},routes=campaignMap(draw,'gothic',4)
  let churches,loading
  function load(){
    return loading??=Promise.all([read('gothic/map'),routes.load()]).then(([data])=>{
      churches=data.map(([style,rank,about,begun,done,late,lost,lon,lat,en,de,text,german,source])=>({
        style,rank,begun,done,late,lost,spot:course([[lon,lat]]),
        place:{names:[en,de],points:[lon,lat],rank,record:[lon,lat,en,
          [['g',begun,9,about,''],['v',done,9,0,''],...(late?[['y',late,9,0,'']]:[]),...(lost?[['w',lost,9,0,'']]:[])],
          ['',0,0,''],styles[style].slice(1),[text,german,source]]}
      }))
    }).catch(error=>{loading=null;throw error})
  }
  // Each sign is drawn once and then copied. part runs from 0 to 8 eighths of the building.
  function picture(style,r,part,whole){
    const scale=Math.min(3,window.devicePixelRatio||1),key=[style,r,part,whole,scale].join()
    if(!pictures.has(key)){
      const wide=Math.ceil(r*2.4+4),sheet=Object.assign(document.createElement('canvas'),{width:wide*scale,height:wide*scale}),ctx=sheet.getContext('2d'),colour=styles[style][0]
      const path=shapes[whole]??=new Path2D(whole?spires:towers)
      ctx.scale(scale,scale);ctx.translate(wide/2,wide/2);ctx.scale(r/5,r/5)
      ctx.lineJoin='round'
      ctx.strokeStyle=paper;ctx.lineWidth=15/r;ctx.stroke(path)
      ctx.fillStyle=paper;ctx.fill(path)
      ctx.save()
      ctx.beginPath();ctx.rect(-6,5-10.4*part/8,12,12);ctx.clip()
      ctx.fillStyle=colour;ctx.fill(path)
      ctx.restore()
      ctx.strokeStyle=colour;ctx.lineWidth=4.5/r;ctx.stroke(path)
      pictures.set(key,{sheet,wide})
    }
    return pictures.get(key)
  }
  function base(ctx,view){
    if(!view.together)routes.base(ctx,view)
  }
  // Among the maps of later times only the greatest churches stay.
  function places(ctx,view,boxes=[]){
    if(!churches)return
    const {place,size}=begin(ctx,view),{globe,w,h,years,together}=view,german=Number(language==='de'),from=steps[Number(!!together)],year=years?.[1],large=together||size<9?5.5:size<30?7:9,after=together&&years?.[0]>1550
    if(!together)routes.places(ctx,view,boxes)
    const shown=[],named=new Set()
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    for(const item of churches){
      if(size<from[item.rank]||after&&item.rank||hidden.has(item.style)||year<item.begun)continue
      place(vectors(item.spot,globe),0,at)
      let [x,y,front]=at
      const r=large-item.rank*.9
      if(front<.05||x<-9||y<-9||x>w+9||y>h+9)continue
      const mark=town(view,item.place,x,y,r+1),fits=([a,b])=>free(boxes,[x+a-r,y+b-r,x+a+r,y+b+r])
      if(mark.hidden)continue
      // Where the town of another map has the spot, a great church stands beside it. The town gives the name.
      const aside=!together||item.rank||size<30?[[0,0]]:[[0,0],[-r-5,0],[0,-r-8],[0,r+8],[-r-12,0]],spot=aside.find(fits)
      if(!spot)continue
      x=mark.x=x+spot[0];y=mark.y=y+spot[1]
      const box=[x-r,y-r,x+r,y+r]
      mark.drawn=true
      boxes.push(box)
      const lost=item.lost&&years&&years[0]>=item.lost
      const {sheet,wide}=picture(item.style,r,lost?0:Math.floor(share(item,year)*8),!lost&&(!item.late||year===undefined||year>=item.late)&&share(item,year)===1)
      ctx.drawImage(sheet,x-wide/2,y-wide/2,wide,wide)
      if(spot===aside[0])shown.push([item,x,y,r,mark])
    }
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    if(size>=(together?60:9))for(const [item,x,y,r,mark] of shown){
      const type=size<30?11.5:13-item.rank*.6
      ctx.font=`600 ${type}px ${serif}`
      // From afar the town is enough.
      const full=item.place.names[german],text=size<200?short(full):full
      // A town with several churches says its name once.
      if(named.has(text))continue
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x+r+3,y],[x-r-3-wide,y],[x-wide/2,y-r-8],[x-wide/2,y+r+8]]){
        const box=[left-2,mid-7,left+wide+2,mid+7]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(mark.box=box)
        named.add(text)
        write(ctx,text,left,mid,styles[item.style][0],paper)
        break
      }
    }
    ctx.restore()
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),views=make('div','campaigns'),key=make('div','stoneKey'),journeys=make('div','')
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{onclick:run});parent.append(b);return b}
    const sign=(style,part,whole)=>{
      const {sheet,wide}=picture(style,9,part,whole),copy=Object.assign(document.createElement('canvas'),{width:sheet.width,height:sheet.height})
      copy.getContext('2d').drawImage(sheet,0,0)
      copy.style.width=copy.style.height=wide+'px'
      return copy
    }
    for(const [first,last,en,de,...view] of periods)button(list,[en,de][german],()=>{api.setYears(first,last);api.camera(...view)})
    for(const [text,...view] of areas)button(views,text[german],()=>api.camera(...view))
    for(const [id,[,...names]] of Object.entries(styles)){
      const b=button(key,'',()=>{
        if(!hidden.delete(id))hidden.add(id)
        b.setAttribute('aria-pressed',!hidden.has(id))
        draw()
      })
      b.setAttribute('aria-pressed',!hidden.has(id))
      b.append(sign(id,8,true),names[german])
    }
    host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,make('div','atlasHeading',german?'Baustile':'Styles'),key,
      make('small','stoneNote',german?`${churches.length} Kirchen. Bis zum gewählten Jahr füllt sich ein Zeichen vom Grundstein bis zur Vollendung mit Farbe. Spitze Türme bekommt es mit den letzten späten Bauten. Näher heran erscheinen mehr.`
        :`${churches.length} churches. Up to the chosen year a sign fills with colour from the first stone to completion. It gets its spires with the last late works. More appear as you zoom in.`),
      journeys,make('div','atlasHeading',german?'Gebiete':'Areas'),views)
    routes.controls(journeys,api)
  }
  return {load,base,places,controls,controlsFirst:true,settle:routes.settle,pick:routes.pick,voyage:routes.voyage}
}
