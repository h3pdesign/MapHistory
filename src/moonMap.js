import {begin,course,free,read,slim,strength,tappable,town,vectors,write} from './vectorMap.js'
import {overlaps} from './campaignMap.js'
import {groundTrack} from './moon/track.js'
import {language,pageTexts} from './i18n.js'
import {openLink} from './links.js'

// Launch sites, the ground below the first satellites and the Mercury flights, and the places where crews and capsules
// came down. The flights to the Moon themselves are in the section #moon and in skyMoon.js.
const paper='#fffdf6',serif='Georgia,"Times New Roman",serif'
const tones={satellite:'#6a4aa0',vostok:'#a8322d',mercury:'#0d6a80',moon:'#4a5663',pad:'#a34a10'}
const toneOf=m=>tones[m.g]||tones.moon
const t=(en,de)=>language==='de'?de:en
// A text put together in the language of the page, where a pair of English and German is expected.
const both=text=>[text,text]
const periods=[
  [1957,1960,'First satellites','Erste Satelliten'],[1961,1963,'Vostok 1 and Mercury','Wostok 1 und Mercury'],
  [1964,1976,'Race to the Moon','Wettlauf zum Mond'],[2013,2026,'Back to the Moon','Zurück zum Mond']
]
// The pads at the Cape and at Baikonur stand close together. From afar these speak for the others.
const chief=new Set(['tyuratam','lc39a','xichang','wenchang','sriharikota','tanegashima','vostochny'])

// Whether a line is in view is told from its middle, so a turn around the Earth goes into short pieces.
const split=line=>Array.from({length:Math.max(1,Math.ceil((line.length-1)/15))},(_,i)=>course(line.slice(i*15,i*15+16)))

export function moonMap(draw){
  const at=[0,0,0]
  let pads,flights,landings,loading,chosen=null
  const load=()=>loading??=Promise.all([read('moon/missions'),pageTexts('moon')]).then(([data])=>{
    const events=list=>list.map(m=>m.n[0]).join(', ')
    pads=Object.entries(data.pads).map(([id,p])=>{
      const own=data.missions.filter(m=>m.pad===id),[from,to]=p.y.split('-'),last=to==='today'?9999:+to,[lon,lat]=p.at
      const started=n=>own.map(m=>m.n[n]+' ('+m.a.slice(0,4)+')').join(', ')
      return {id,names:p.n,rank:Number(!chief.has(id)),years:[+from,last],spot:course([p.at]),
        place:{names:p.n,points:p.at,rank:Number(!chief.has(id)),get record(){return [lon,lat,p.n[0],[['f',+from,9,0,''],...(last<9999?[['x',last,9,0,'']]:[])],['',0,0,''],['Launch site','Startplatz'],
          [...both(t(p.p[0],p.p[1])+' '+t(`Flights shown here: ${started(0)}.`,`Hier gezeigte Flüge: ${started(1)}.`)),['NASA','https://www.nasa.gov/']],[]]}}}
    })
    flights=data.missions.filter(m=>m.orbit).map(m=>{
      const pieces=groundTrack(m,data.pads[m.pad].at),year=+m.a.slice(0,4),turns=m.orbit[3]
      return {m,years:[year,year],tracks:pieces.map(split),about:{names:m.n,years:[year,year],colour:toneOf(m),people:m.crew?.join(', '),
        get text(){return turns?both(t(m.t[0],m.t[1])+'. '+(pieces.length>1?t('Ground below the first turns, calculated from height and tilt of the orbit','Boden unter den ersten Umläufen, berechnet aus Höhe und Neigung der Bahn'):t('Ground below the flight, calculated from height and tilt of the orbit','Boden unter dem Flug, berechnet aus Höhe und Neigung der Bahn'))):m.t}}}
    })
    landings=data.missions.filter(m=>m.down).map(m=>({m,years:[+m.z.slice(0,4),+m.z.slice(0,4)],spot:course([m.down]),
      about:{get names(){return both(t(m.n[0],m.n[1])+': '+t('back on the Earth','zurück auf der Erde'))},years:[+m.z.slice(0,4),+m.z.slice(0,4)],colour:toneOf(m),people:m.crew?.join(', '),text:m.t}}))
  }).catch(error=>{loading=null;throw error})
  const shown=(item,years)=>chosen?item.m===chosen:!years||overlaps(item.years,years)
  function base(ctx,view){
    if(!flights||view.noRoutes)return
    const {size,seen,line}=begin(ctx,view),own=flights.filter(f=>shown(f,view.years)),less=Math.max(.7,slim(size,1.8))
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.lineJoin=ctx.lineCap='round'
    for(const {m,tracks,about} of own){
      // Many flights at once show their first turn only.
      const lines=(own.length>4?tracks.slice(0,1):tracks).flat().filter(seen)
      if(!lines.length)continue
      ctx.beginPath()
      for(const item of lines)line(item,true)
      ctx.strokeStyle=paper;ctx.lineWidth=3.6*less;ctx.stroke()
      ctx.strokeStyle=toneOf(m);ctx.lineWidth=1.8*less;ctx.stroke()
      tappable(view,about,{lines})
    }
    ctx.restore()
  }
  function places(ctx,view,boxes=[]){
    if(!pads)return
    const {place,size}=begin(ctx,view),{globe,w,h,years}=view,german=Number(language==='de'),names=[]
    const seen=spot=>{
      place(vectors(spot,globe),0,at)
      return at[2]>=.05&&at[0]>-9&&at[1]>-9&&at[0]<w+9&&at[1]<h+9
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    for(const p of pads){
      if(p.rank&&size<700||chosen&&chosen.pad!==p.id||years&&!overlaps(p.years,years)||!seen(p.spot))continue
      const [x,y]=at,r=size<20?5:7,mark=town(view,p.place,x,y,r+2)
      if(mark.hidden)continue
      mark.drawn=true
      boxes.push([x-r,y-r,x+r,y+r])
      ctx.beginPath()
      ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r,y+r*.75);ctx.lineTo(x-r,y+r*.75);ctx.closePath()
      ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.stroke()
      ctx.fillStyle=tones.pad;ctx.fill()
      names.push([size<700&&!p.rank?p.names[german].split(',')[0]:p.names[german],x,y,r,tones.pad,mark])
    }
    for(const l of landings){
      if(!shown(l,years)||!seen(l.spot))continue
      const [x,y]=at,r=size<20?2.6:4
      ctx.beginPath();ctx.arc(x,y,r,0,7)
      ctx.strokeStyle=toneOf(l.m);ctx.lineWidth=r+1.6;ctx.stroke()
      ctx.strokeStyle=paper;ctx.lineWidth=r*.7;ctx.stroke()
      tappable(view,l.about,{box:[x-9,y-9,x+9,y+9]})
      if(size>9||chosen)names.push([l.m.n[german],x,y,r+2,toneOf(l.m)])
    }
    for(const [text,x,y,r,colour,mark] of names){
      ctx.font=`600 ${size<20?11:12.5}px ${serif}`
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-10],[x-wide/2,y+r+10]]){
        const box=[left-2,mid-7,left+wide+2,mid+7]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(box)
        if(mark)mark.box=box
        write(ctx,text,left,mid,colour,paper)
        break
      }
    }
    ctx.restore()
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{type:'button',onclick:run});parent.append(b);return b}
    const times=make('div','campaigns'),list=make('div','campaigns'),more=make('div','campaigns'),mark=()=>{for(const b of list.children)b.setAttribute('aria-pressed',b.flight===chosen)}
    for(const [from,to,...names] of periods)button(times,names[german],()=>{chosen=null;mark();api.setYears(from,to);api.home();draw()})
    for(const {m} of flights){
      const b=button(list,m.n[german],()=>{
        chosen=chosen===m?null:m
        mark()
        if(chosen){const year=+m.a.slice(0,4);api.setYears(year,year);api.showRoutes();api.camera(...m.orbit[3]?[pads.find(p=>p.id===m.pad).place.points[0]+30,15,1.05]:[-78.5,28,38])}
        else api.setYears(1957,1963)
        draw()
      })
      b.flight=m
    }
    mark()
    button(more,t('The Moon and all flights in 3D','Der Mond und alle Flüge in 3D'),()=>openLink('#moon'))
    button(more,t('All journeys','Alle Reisen'),()=>openLink('#moon?view=journey'))
    host.append(more,make('div','atlasHeading',t('Periods','Zeitalter')),times,make('div','atlasHeading',t('Satellites, Vostok and Mercury','Satelliten, Wostok und Mercury')),list,
      make('small','stoneNote',t('Triangles are launch sites, rings are landings. The lines follow the ground below each flight.','Dreiecke sind Startplätze, Ringe sind Landungen. Die Linien folgen dem Boden unter jedem Flug.')))
  }
  return {load,base,places,controls}
}
