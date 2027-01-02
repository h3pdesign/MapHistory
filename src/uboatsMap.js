import {islandMap,steps} from './islandMap.js'
import {worldWarMap} from './worldWarMap.js'
import {begin,course,free,spots,strength,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'

// The U-boats of both World Wars: bases, shipyards, ships that they sank, convoy battles and the places where 951 boats were lost,
// over the lands of the war that is in view. scripts/uboats.py builds the data. A drawing lies within 5 units around the middle.
export const groups={
  B:['#1f5f6b','Bases','Stützpunkte','M-.8-1.9A1.9 1.9 0 1 1 .8-1.9V2.9Q2.8 2.5 3.4 .9L2.3 1.2 4.2-.9 5 1.7 4.3 1.3Q3.2 4.6 0 4.9Q-3.2 4.6-4.3 1.3L-5 1.7-4.2-.9-2.3 1.2-3.4 .9Q-2.8 2.5-.8 2.9ZM0-4.2A.7 .7 0 1 0 .1-2.8A.7 .7 0 0 0 0-4.2Z'],
  Y:['#7a5c12','Shipyards','Werften','M-5 4.4V-.6L-2.4-2.6V-.6L.2-2.6V-.6H1.4L2-4.6H3.6L4.2-.6H5V4.4Z'],
  S:['#a8322a','Sunk by U-boats','Von U-Booten versenkt','M-4.8 .6L3.6-3 4.6-.4Q3.6 3 .4 3.4ZM-2.2-1.6L-3-4 -1.4-4.6-.4-2.4ZM-5 4H5V5H-5Z'],
  C:['#6b3f8f','Convoy battles','Geleitzugschlachten','M-5-2.2H-1L-1.8-.2H-4.2ZM1-2.2H5L4.2-.2H1.8ZM-2 1.8H2L1.2 3.8H-1.2ZM-3.6-4H-2.4V-2.2H-3.6ZM2.4-4H3.6V-2.2H2.4ZM-.6 0H.6V1.8H-.6Z'],
  H:['#2c5c9a','Hunting the boats','Jagd auf die Boote','M0-5A5 5 0 1 0 .1-5ZM0-3.6A3.6 3.6 0 1 1-.1-3.6ZM-.6-2.6H.6V-.6H2.6V.6H.6V2.6H-.6V.6H-2.6V-.6H-.6Z'],
  M:['#4d5a35','Museums and memorials','Museen und Gedenkorte','M-5 4.6V3.2H5V4.6ZM-4 2.4V-1.4H-2.6V2.4ZM-.7 2.4V-1.4H.7V2.4ZM2.6 2.4V-1.4H4V2.4ZM-5-2.2L0-5 5-2.2Z'],
  // Lost boats. Form and colour both tell the cause.
  d:['#1b1b1b','Lost to ships','Durch Schiffe verloren','M0-3.6A3.6 3.6 0 1 0 .1-3.6Z'],
  a:['#c65a11','Lost to aircraft','Durch Flugzeuge verloren','M0-4.4L4.4 3.4H-4.4Z'],
  b:['#7d3c98','Lost to ships and aircraft','Durch Schiffe und Flugzeuge verloren','M0-4.6L4.6 0 0 4.6-4.6 0Z'],
  m:['#0e6f8c','Lost to mines','Durch Minen verloren','M-3.6-3.6H3.6V3.6H-3.6Z'],
  t:['#2e7d32','Lost to submarines','Durch andere U-Boote verloren','M-1.5-4.6H1.5V-1.5H4.6V1.5H1.5V4.6H-1.5V1.5H-4.6V-1.5H-1.5Z'],
  u:['#6b6b6b','Accident, scuttled or unknown','Unfall, Selbstversenkung, ungeklärt','M-4.4-2.6L-2.6-4.4 0-1.8 2.6-4.4 4.4-2.6 1.8 0 4.4 2.6 2.6 4.4 0 1.8-2.6 4.4-4.4 2.6-1.8 0Z']
}
export const causes={D:'d',R:'d',G:'d',N:'d',C:'d',A:'a',B:'b',M:'m',O:'m',T:'t',X:'u',S:'u',Q:'u',U:'u'}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [1914,1916,'First World War: trial and protest','Erster Weltkrieg: Versuch und Protest',-2,53,7],
  [1917,1918,'Unrestricted war and convoys','Uneingeschränkter Krieg und Geleitzüge',-6,51,6],
  [1939,1940,'From the North Sea to France','Von der Nordsee nach Frankreich',-6,54,5],
  [1941,1941,'Wolf packs in the Atlantic','Wolfsrudel im Atlantik',-25,54,4],
  [1942,1942,'America and the southern seas','Amerika und die südlichen Meere',-50,28,2.2],
  [1943,1943,'The turn in the Atlantic','Die Wende im Atlantik',-28,48,3],
  [1944,1945,'Retreat and end','Rückzug und Ende',2,56,4.6]
]
const places=[
  [['Atlantic','Atlantik'],-28,45,2.4],[['Around Britain','Rund um Großbritannien'],-4,54,9],[['Flanders','Flandern'],2.6,51.3,60],[['Kiel and the Baltic','Kiel und die Ostsee'],13,55,20],
  [['French bases','Stützpunkte in Frankreich'],-3,46.8,28],[['Bay of Biscay','Golf von Biskaya'],-8,45.5,13],[['Norway','Norwegen'],9,63,9],[['Mediterranean','Mittelmeer'],15,37.5,8],
  [['American coast','Amerikanische Küste'],-72,37,8],[['Caribbean','Karibik'],-70,17,8],[['Arctic Ocean','Nordmeer'],15,71,7],[['Indian Ocean','Indischer Ozean'],72,-4,2.6]
]
const months=[['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],['Jan.','Feb.','März','April','Mai','Juni','Juli','Aug.','Sept.','Okt.','Nov.','Dez.']]
function day(date,german){
  const [year,month,day]=date.split('-').map(Number)
  return [day&&(german?day+'.':day),month&&months[german][month-1],year].filter(Boolean).join(' ')
}
const how={
  D:['sunk by ships','von Schiffen versenkt'],R:['rammed by a ship','von einem Schiff gerammt'],G:['sunk by gunfire','durch Geschützfeuer versenkt'],N:['lost in a net','in einem Netz verloren'],C:['captured','erbeutet'],
  A:['sunk by aircraft','von Flugzeugen versenkt'],B:['sunk by ships and aircraft','von Schiffen und Flugzeugen versenkt'],M:['lost on a mine','durch eine Mine verloren'],O:['lost on its own mines','durch die eigenen Minen verloren'],
  T:['torpedoed by a submarine','von einem U-Boot torpediert'],X:['lost by accident','durch einen Unfall verloren'],S:['stranded','gestrandet'],Q:['scuttled by its crew','von der Besatzung versenkt'],U:['lost, cause unknown','aus unbekannter Ursache verloren']
}
// Squadrons stand in the data as numbers.
const air={RAF:['RAF','der RAF'],RCAF:['RCAF, Canada','der RCAF, Kanada'],RAAF:['RAAF, Australia','der RAAF, Australien'],SAAF:['SAAF, South Africa','der SAAF, Südafrika'],FAA:['Fleet Air Arm','der britischen Marine'],USAAF:['US Army Air Forces','der US-Heeresluftwaffe'],FNFL:['Free French','der freien Franzosen']}
export const by=(text,german)=>text.split(', ').map(name=>{
  const [,force,number]=name.match(/^([A-Z]+) (\d+)$/)||[]
  if(/^V[A-Z]+-\d/.test(name))return german?'Staffel '+name.replace(/^\S+/,'$& der US-Marine'):'US Navy squadron '+name
  return air[force]?german?`Staffel ${number} ${air[force][1]}`:`No. ${number} Squadron ${air[force][0]}`:german&&name==='RAF aircraft'?'Flugzeug der RAF':german&&/ aircraft$/.test(name)?name.replace('Soviet','sowjetisches').replace('Brazilian','brasilianisches').replace(/(.*) aircraft/,(_,own)=>/isches$/.test(own)?own+' Flugzeug':'Flugzeug der '+own):name
}).join(', ')
// Boats bombed before they entered service.
const unfinished=new Set(['U 329','U 884','U 886','U 906','U 2532','U 2537','U 4708'])
// Numbers of 1910 to 1918 that came again in the Second World War: the ships register adds the year to their address.
const years={1910:[5,6,7,11,12,13],1911:[8,10,14,15],1912:[18,20],1913:[23,26],1914:[27,28,29,31,32,34,36,37,44],1915:[40,41,45,48,49,50,51,66,68,69,74],1916:[58,59,61,64,75,76,78,81,83,84,85,87,88,89,93],1917:[92,95,99,102,103,104,106,109,110,154,156]}
const page=(name,date)=>name.toLowerCase().replace(' ','-')+(date<'1939'&&name.startsWith('U ')?'-'+Object.keys(years).find(y=>years[y].includes(+name.slice(2))):'')
// The card of a place where boats were lost.
export function wreck([lon,lat,rough,boats],shown=boats){
  const many=shown.length>1
  const text=german=>shown.map(([name,date,cause,who])=>`${many?name+': ':''}${day(date,german)}, ${how[cause][german]}${who?` (${by(who,german)})`:''}.`).join(' ')
    +(rough?german?' Der Ort ist nur ungefähr bekannt.':' The place is only roughly known.':'')
  const title=shown.map(b=>b[0]).join(', ')
  const ships=shown.filter(([name])=>!unfinished.has(name)).map(([name,date])=>[name,page(name,date)])
  return {names:[title,title],points:[lon,lat],ships,record:[lon,lat,title,'',['',0,0,''],many?['U-boats lost here','Hier verlorene U-Boote']:['U-boat lost here','Hier verlorenes U-Boot'],[text(0),text(1)],
    [...new Set(shown.map(([name,date])=>date<'1939'?'https://uboat.net/wwi/fates/losses/':`https://uboat.net/boats/${name.replace(/\W/g,'').toLowerCase()}.htm`))].slice(0,3)]}
}
// Ships hit in each year after uboat.net, and boats lost in each year after the data of the map.
export const hit={1914:15,1915:761,1916:1523,1917:3726,1918:1649,1939:165,1940:563,1941:501,1942:1322,1943:582,1944:243,1945:98}
const wide=100
let losses
function prepare({lost}){
  losses={}
  for(const [,,,boats] of lost)for(const [,date] of boats){const year=date.slice(0,4);losses[year]=(losses[year]||0)+1}
  // Neighbours in the list lie anywhere on the globe, so all share one line of points.
  return {lost,line:course(lost.map(([lon,lat])=>[lon,lat])),paths:Object.fromEntries('dabmtu'.split('').map(id=>[id,new Path2D(groups[id][3])]))}
}
const visible=(boats,years,hidden)=>boats.filter(([,date,cause])=>(!years||date.slice(0,4)>=years[0]&&date.slice(0,4)<=years[1])&&!hidden.has(causes[cause]))
let labels=[]
function ground(ctx,view,{lost,line,paths},{size,hidden}){
  const {place}=begin(ctx,view)
  const at=[0,0,0],v=vectors(line,view.globe),{years,w,h}=view,r=size<6?2.6:size<14?3.4:size<40?4.4:size<200?5.6:7
  const list=spots(view,Math.max(r,5),i=>wreck(lost[i],visible(lost[i][3],years,hidden))),full=ctx.globalAlpha,scale=r/4.4
  labels=[]
  ctx.save()
  ctx.strokeStyle='#fffaf0';ctx.lineWidth=2/scale
  for(let i=0;i<lost.length;i++){
    const boats=visible(lost[i][3],years,hidden)
    if(!boats.length)continue
    place(v,i*3,at)
    const [x,y,front]=at
    if(front<.05||x<-9||y<-9||x>w+9||y>h+9)continue
    const id=causes[boats[0][2]]
    ctx.save()
    ctx.translate(x,y);ctx.scale(scale,scale)
    ctx.globalAlpha=full*(size<14?.85:1)
    ctx.stroke(paths[id])
    ctx.fillStyle=groups[id][0];ctx.fill(paths[id])
    ctx.restore()
    list.push(x,y,i,0)
    if(size>=130)labels.push([x,y,r,boats.length>3?`${boats[0][0]} +${boats.length-1}`:boats.map(b=>b[0]).join(', '),id])
  }
  ctx.restore()
}
const map=islandMap({file:'uboats/map',groups,periods,places,wide,mended:false,alone:true,routes:'uboats',prepare,ground,note:count=>[
  `${count} places and 951 lost boats, 172 of the First and 779 of the Second World War. Boats that surrendered or were scuttled at the end are not shown. Positions follow the navies’ lists and later research. Many are only estimates, as their cards say.`,
  `${count} Orte und 951 verlorene Boote, 172 des Ersten und 779 des Zweiten Weltkriegs. Boote, die am Ende übergeben oder selbst versenkt wurden, sind nicht eingezeichnet. Die Positionen folgen den Listen der Marinen und späterer Forschung. Viele sind nur geschätzt, wie ihre Karten sagen.`]})
// One row of bars, with the value above each.
function bars(title,values,war,colour){
  const box=document.createElement('figure'),most=Math.max(...war.map(year=>values[year]||0)),number=n=>n.toLocaleString(language==='de'?'de':'en')
  box.className='uboatYears'
  box.append(Object.assign(document.createElement('figcaption'),{textContent:title}))
  const row=document.createElement('ol')
  for(const year of war){
    const value=values[year]||0,item=document.createElement('li'),bar=document.createElement('i')
    bar.style.height=Math.max(2,value/most*46)+'px';bar.style.background=colour
    item.append(Object.assign(document.createElement('b'),{textContent:number(value)}),bar,Object.assign(document.createElement('span'),{textContent:year}))
    row.append(item)
  }
  box.append(row)
  return box
}
export const uboatsMap=draw=>{
  const own=map(draw),lands={ww1:worldWarMap(draw,'ww1',1914,true),ww2:worldWarMap(draw,'ww2',1939,true)},ready=new Set()
  // The lands of the war in view lie beneath. Other maps bring their own.
  const under=({years,together})=>together?null:years&&years[1]<1937?years[1]>=1914&&years[0]<=1918?lands.ww1:null:!years||years[0]<=1945?lands.ww2:null
  const quiet=view=>({...view,noRoutes:true,towns:null,marks:null})
  return {...own,
    // The lands load once their war is in view.
    base(ctx,view){
      const war=under(view)
      war?.load().then(()=>{if(!ready.has(war)){ready.add(war);draw()}}).catch(()=>{})
      war?.base(ctx,quiet(view))
      labels=[]
      own.base(ctx,view)
    },
    places(ctx,view,taken=[]){
      own.places(ctx,view,taken)
      ctx.save()
      ctx.globalAlpha=strength(view.alpha);ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round';ctx.font='600 11px Georgia,"Times New Roman",serif'
      let count=0
      for(const [x,y,r,text,id] of labels){
        if(count>=80)break
        const long=ctx.measureText(text).width
        for(const left of [x+r+3,x-r-3-long]){
          const area=[left-2,y-7,left+long+2,y+7]
          if(area[0]<2||area[2]>view.w-2||!free(taken,area))continue
          taken.push(area);write(ctx,text,left,y,groups[id][0],'#fffaf0');count++
          break
        }
      }
      ctx.restore()
      under(view)?.places(ctx,{...quiet(view),undated:own.chosen()?.days},taken)
    },
    controls(host,api){
      own.controls(host,api)
      if(!losses)return
      const german=language==='de',first=[1914,1915,1916,1917,1918],second=[1939,1940,1941,1942,1943,1944,1945],part=document.createElement('div')
      part.append(Object.assign(document.createElement('div'),{className:'atlasHeading',textContent:german?'In Zahlen':'In numbers'}))
      for(const [war,name] of [[first,german?'Erster Weltkrieg':'First World War'],[second,german?'Zweiter Weltkrieg':'Second World War']])part.append(
        bars(`${name}: ${german?'getroffene Schiffe':'ships hit'}`,hit,war,'var(--uboat-ships)'),bars(`${name}: ${german?'verlorene U-Boote':'U-boats lost'}`,losses,war,'var(--uboat-lost)'))
      part.append(Object.assign(document.createElement('small'),{className:'stoneNote',textContent:german?'Getroffene Schiffe nach uboat.net, verlorene Boote nach dieser Karte.':'Ships hit after uboat.net, boats lost after this map.'}))
      host.append(part)
    }
  }
}
