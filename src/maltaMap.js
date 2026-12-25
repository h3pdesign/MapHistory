import {begin,course,free,read,shape,strength,town,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'

// Every site of Malta, Gozo and Comino, each with the sign of its group. scripts/malta.py builds the data.
const paper='#fffaf0',serif='Georgia,"Times New Roman",serif'
// Colour, names and drawing of each group. A drawing lies within 5 units around the middle.
export const groups={
  T:['#a8431f','Temples','Tempel','M-4.8 4.2A5 5 0 0 1-3.4-3.4L-1.2-4.4V1.4H1.2V-4.4L3.4-3.4A5 5 0 0 1 4.8 4.2H1.4V2.8H-1.4V4.2Z'],
  G:['#7b5a4c','Tombs and catacombs','Gräber und Katakomben','M-4.4 4.4V-.6A4.4 4.4 0 0 1 4.4-.6V4.4H2.2V-.4A2.2 2.2 0 0 0-2.2-.4V4.4Z'],
  D:['#34567f','Dolmens and standing stones','Dolmen und Menhire','M-5-3.6H5V-1.4H-5ZM-4-1.4H-2V4H-4ZM2-1.4H4V4H2Z'],
  S:['#66762a','Caves and prehistoric villages','Höhlen und Dörfer der Vorzeit','M-5 4C-4.6-2.6-2-4.6 0-4.6S4.6-2.6 5 4H2.4C2.2.8 1.2-.8 0-.8S-2.2.8-2.4 4Z'],
  C:['#8f7a00','Cart ruts','Schleifspuren','M-3.8-4.6H-1.8L-2.8 4.6H-4.8ZM1.8-4.6H3.8L4.8 4.6H2.8Z'],
  R:['#6a3fa3','Phoenician, Punic and Roman','Phönizisch, punisch und römisch','M-4.6-4.4H4.6V-2.8H-4.6ZM-3.6-2H-1.8V3H-3.6ZM-.9-2H.9V3H-.9ZM1.8-2H3.6V3H1.8ZM-4.6 3.4H4.6V4.8H-4.6Z'],
  M:['#1f8080','Towns and the Middle Ages','Städte und Mittelalter','M-4.6 4.4V-3H-2.8V-1.4H-.9V-4.4H.9V-1.4H2.8V-3H4.6V4.4H1.2V1.6H-1.2V4.4Z'],
  K:['#b3202c','Forts and towers of the Knights','Festungen und Türme der Ritter','M-1.6-4.8H1.6L.8-.8 4.8-1.6V1.6L.8.8 1.6 4.8H-1.6L-.8.8-4.8 1.6V-1.6L-.8-.8Z'],
  A:['#a0457c','Palaces and public buildings','Paläste und öffentliche Bauten','M-4.8-1.4L0-4.8 4.8-1.4ZM-4.2-.6H4.2V4.4H1.2V1.4H-1.2V4.4H-4.2Z'],
  E:['#1b6d9c','Churches and chapels','Kirchen und Kapellen','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  W:['#2e7a49','Windmills, water and stores','Windmühlen, Wasser und Speicher','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  B:['#4f5b66','Blockade of 1798 and British period','Blockade von 1798 und britische Zeit','M-4.8 3.6V.4L-2.4-2H2.4L4.8.4V3.6ZM-.8-4.8H.8V-2.4H-.8Z'],
  X:['#222','Second World War','Zweiter Weltkrieg','M-.8-4.8H.8V-1.6L4.8.8V2.4L.8 1.2V3.2L2 4.2V5H-2V4.2L-.8 3.2V1.2L-4.8 2.4V.8L-.8-1.6Z']
}
// Pixels per degree from which each level of sites shows: the best known, others with a text, and then those without.
export const steps=[300,1400,3200,5200,9000,42000]
// Among the maps of all regions the islands stay calm: fewer sites, and from closer by.
export const reach=(size,together)=>together?size/4:size
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const islands=[14.39,35.94,400]
const periods=[
  [-6500,-3601,'First people and farmers','Erste Menschen und Bauern',...islands],[-3600,-2400,'Age of the temples','Zeit der Tempel',...islands],
  [-2399,-701,'Bronze Age','Bronzezeit',...islands],[-700,869,'Phoenicians, Carthage, Rome','Phönizier, Karthago, Rom',...islands],
  [870,1529,'Middle Ages','Mittelalter',...islands],[1530,1797,'The Knights','Die Ritter',...islands],
  [1798,1938,'French and British','Franzosen und Briten',...islands],[1939,1945,'Second World War','Zweiter Weltkrieg',...islands]
]
const places=[
  [['All islands','Alle Inseln'],...islands],[['Valletta and Grand Harbour','Valletta und Großer Hafen'],14.516,35.894,5200],[['Mdina and Rabat','Mdina und Rabat'],14.401,35.884,7000],
  [['Ħaġar Qim and Mnajdra','Ħaġar Qim und Mnajdra'],14.439,35.827,7000],[['Tarxien and Ħal Saflieni','Tarxien und Ħal Saflieni'],14.509,35.87,9000],[['Marsaxlokk Bay','Bucht von Marsaxlokk'],14.54,35.833,2600],
  [['Mellieħa and St Paul’s Bay','Mellieħa und St. Paul’s Bay'],14.375,35.96,1900],[['Gozo','Gozo'],14.25,36.047,1300],[['Citadel of Gozo','Zitadelle von Gozo'],14.2396,36.0462,16000],[['Comino','Comino'],14.336,36.011,3800]
]
// A site shows once its time has begun, among other maps only in its time.
export const alive=([,,first,last],years,together)=>!years||first<=years[1]&&(!together||last>=years[0])
export function site({kinds},[kind,,,,dates,lon,lat,[en,de=en],text,source]){
  const [,name,german]=kinds[kind]
  return {names:[en,de],points:[lon,lat],record:[lon,lat,en,dates,['',0,0,''],[name,german],text||null,typeof source==='string'?['https://www.wikidata.org/wiki/'+source]:source]}
}

export function maltaMap(draw){
  const at=[0,0,0],hidden=new Set(),pictures=new Map(),shapes={}
  let map,loading
  function load(){
    return loading??=read('malta/map').then(data=>{
      map={coast:data.coast.map(ring=>shape(ring,1e5)),spots:course(data.sites.map(s=>[s[5],s[6]])),
        list:data.sites.map(s=>({s,group:data.kinds[s[0]][0],level:s[1],place:site(data,s)}))}
      draw()
    }).catch(error=>{loading=null;throw error})
  }
  // Each sign is drawn once and then copied.
  function picture(group,r){
    const scale=Math.min(3,window.devicePixelRatio||1),key=group+r+'/'+scale
    if(!pictures.has(key)){
      const wide=Math.ceil(r*2+4),sheet=Object.assign(document.createElement('canvas'),{width:wide*scale,height:wide*scale}),ctx=sheet.getContext('2d'),[colour,,,path]=groups[group]
      ctx.scale(scale,scale);ctx.translate(wide/2,wide/2)
      ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI)
      ctx.fillStyle=colour;ctx.fill()
      ctx.strokeStyle=paper;ctx.lineWidth=r>6?1.5:1;ctx.stroke()
      if(r>4){
        ctx.scale(r/7.6,r/7.6);ctx.fillStyle=paper
        ctx.fill(shapes[group]??=new Path2D(path),'evenodd')
      }
      pictures.set(key,{sheet,wide})
    }
    return pictures.get(key)
  }
  function base(ctx,view){
    if(!map)return
    const {place,seen,size,line,ring}=begin(ctx,view),{years,together,w,h}=view,near=reach(size,together)
    for(const item of map.list)item.at=null
    if(!seen(map.spots)||size<steps[0])return
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    // The outlines of the other maps are coarse at this scale.
    ctx.lineJoin='round'
    // The coast of the globe is some hundred metres off and has no creeks. Along the true shore the sea is painted
    // outside it and the land inside, both softly towards what the globe shows.
    const mend=(colour,bands,sea)=>{
      ctx.save()
      ctx.beginPath();if(sea)ctx.rect(-9,-9,w+18,h+18)
      for(const land of map.coast)if(seen(land))ring(land)
      ctx.clip('evenodd')
      ctx.beginPath();for(const land of map.coast)if(seen(land))ring(land)
      ctx.strokeStyle=colour
      const full=ctx.globalAlpha
      for(const [wide,part] of bands){ctx.globalAlpha=full*part;ctx.lineWidth=wide*size;ctx.stroke()}
      ctx.restore()
    }
    mend('#2a6e74',[[.024,.35],[.018,.55],[.012,1]],true)
    // Among other maps the coast is put right before the sites appear.
    if(near<steps[0]){ctx.restore();return}
    if(!together){
      mend('#d8c493',[[.012,.3],[.008,.5],[.005,1]])
      ctx.beginPath();for(const land of map.coast)if(seen(land))ring(land)
      ctx.fillStyle='rgba(246,236,208,.62)';ctx.fill()
      // For the same reason land closes over it as the view comes near.
      const solid=Math.min(1,(size-4000)/9000)
      if(solid>0){const full=ctx.globalAlpha;ctx.globalAlpha=full*solid;ctx.fillStyle='#ead9b4';ctx.fill();ctx.globalAlpha=full}
    }
    ctx.beginPath();for(const land of map.coast)if(seen(land))line(land,true)
    ctx.strokeStyle='#6b5a3c';ctx.lineWidth=1.1;ctx.stroke()
    const v=vectors(map.spots,view.globe),full=ctx.globalAlpha
    // From the last to the first, so that the best known lie on top.
    for(let i=map.list.length-1;i>=0;i--){
      const item=map.list[i],{level,group,s}=item
      if(near<steps[level]||hidden.has(group)||!alive(s,years,together))continue
      place(v,i*3,at)
      const [x,y,front]=at
      if(front<.05||x<-12||y<-12||x>w+12||y>h+12)continue
      const r=near>steps[level]*4?9:level<2?8:level<4?6.5:5.5,sign=picture(group,r)
      // What was no longer in use in the visible years stands back.
      item.past=!!years&&s[3]<years[0]
      ctx.globalAlpha=item.past?full*.5:full
      ctx.drawImage(sign.sheet,x-sign.wide/2,y-sign.wide/2,sign.wide,sign.wide)
      item.at=[x,y,r]
      item.mark=town(view,item.place,x,y,r)
      item.mark.drawn=true
    }
    ctx.restore()
  }
  // Names take the space that is left, the best known sites first.
  function names(ctx,view,taken=[]){
    if(!map)return
    const german=Number(language==='de'),{w,h}=view,list=map.list.filter(item=>item.at)
    for(const {at:[x,y,r],level} of list)if(level<3)taken.push([x-r,y-r,x+r,y+r])
    ctx.save()
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    let count=0
    for(const item of list){
      if(count>=90)break
      const [x,y,r]=item.at,text=item.place.names[german],type=item.level<1?13:item.level<3?12:11,size=type+3
      ctx.font=`600 ${type}px ${serif}`
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x+r+3,y],[x-r-3-wide,y],[x-wide/2,y-r-8],[x-wide/2,y+r+8]]){
        const area=[left-2,mid-size/2,left+wide+2,mid+size/2]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
        taken.push(area)
        ctx.globalAlpha=strength(view.alpha)*(item.past?.7:1)
        write(ctx,text,left,mid,groups[item.group][0],paper)
        item.mark.box=area;count++
        break
      }
    }
    ctx.restore()
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),views=make('div','campaigns'),key=make('div','stoneKey')
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{onclick:run});parent.append(b);return b}
    for(const [first,last,en,de,...view] of periods)button(list,[en,de][german],()=>{api.setYears(first,last);api.camera(...view)})
    for(const [text,...view] of places)button(views,text[german],()=>api.camera(...view))
    for(const [id,[,en,de]] of Object.entries(groups)){
      const b=button(key,'',()=>{
        if(!hidden.delete(id))hidden.add(id)
        b.setAttribute('aria-pressed',!hidden.has(id))
        draw()
      })
      b.setAttribute('aria-pressed',!hidden.has(id))
      const {sheet,wide}=picture(id,9),sign=Object.assign(document.createElement('canvas'),{width:sheet.width,height:sheet.height})
      sign.getContext('2d').drawImage(sheet,0,0)
      sign.style.width=sign.style.height=wide+'px'
      b.append(sign,[en,de][german])
    }
    const count=(map?.list.length||0).toLocaleString(german?'de':'en')
    host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,make('div','atlasHeading',german?'Arten':'Kinds'),key,
      make('small','stoneNote',german?`${count} Stätten. Näher heran erscheinen mehr. Blass sind Stätten, die in den gezeigten Jahren nicht mehr genutzt wurden. Kirchen ohne bekanntes Baujahr zeigen sich ab 1500.`
        :`${count} sites. More appear as you zoom in. Pale sites were no longer in use in the years shown. Churches without a known year show from 1500 on.`),
      make('div','atlasHeading',german?'Gebiete':'Areas'),views)
  }
  return {load,base,places:names,controls}
}
