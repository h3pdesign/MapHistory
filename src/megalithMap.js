import {begin,course,free,read,spots,strength,town,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'

// Megalithic sites of the world, each with the sign of its kind. scripts/megaliths.py builds map.json with the best
// known sites and sites.json with all others, and gives each a level: how close one must be for it to show.
const paper='#fffaf0',serif='Georgia,"Times New Roman",serif'
// Colour, names and drawing of each group. A drawing lies within 5 units around the middle.
export const groups={
  D:['#8c4a24','Dolmens','Dolmen','M-5-3.6H5V-1.4H-5ZM-4-1.4H-2V4H-4ZM2-1.4H4V4H2Z'],
  P:['#d2452b','Passage graves and chambered cairns','Ganggräber und Kammerhügel','M-5 3.8A5 6.6 0 0 1 5 3.8H1.2V.6H-1.2V3.8Z'],
  G:['#cc7a00','Gallery, court, wedge and giants’ tombs, cists','Galerie-, Hof-, Keil- und Gigantengräber, Steinkisten','M-5-3H5V-1H-5ZM-5 1H5V3H-5ZM-5-1H-3.4V1H-5Z'],
  K:['#7b5a4c','Megalithic tombs, kind not recorded','Megalithgräber, Art nicht verzeichnet','M-4.4-4.4H4.4V4.4H-4.4ZM-2.2-2.2V2.2H2.2V-2.2Z'],
  L:['#66762a','Long barrows','Langhügel','M-5 3C-4-3.6 3-2.6 5 3Z'],
  M:['#34567f','Standing stones','Menhire','M-2.6 4.4L-1.7-3.6 0-4.8 2-3.2 2.6 4.4Z'],
  R:['#1f8080','Stone rows','Steinreihen','M-5 3.4V-1H-3V3.4ZM-1 3.4V-3H1V3.4ZM3 3.4V-1.8H5V3.4Z'],
  C:['#6a3fa3','Stone circles and henges','Steinkreise und Henges','M-1.2-5H1.2V-2.8H-1.2ZM-1.2 2.8H1.2V5H-1.2ZM-5-1.2H-2.8V1.2H-5ZM2.8-1.2H5V1.2H2.8ZM-4.2-4.2H-2.2V-2.2H-4.2ZM2.2-4.2H4.2V-2.2H2.2ZM-4.2 2.2H-2.2V4.2H-4.2ZM2.2 2.2H4.2V4.2H2.2Z'],
  S:['#1b6d9c','Stone ships','Schiffssetzungen','M-5 0C-2.4-4 2.4-4 5 0 2.4 4-2.4 4-5 0ZM-2.8 0C-1.2 2 1.2 2 2.8 0 1.2-2-1.2-2-2.8 0Z'],
  N:['#ab2368','Nuraghi, talayots and navetas','Nuraghen, Talayots und Navetas','M-4 4.4L-2.8-4.4H2.8L4 4.4H1.2V1.4H-1.2V4.4Z'],
  A:['#8f7a00','Temples, sanctuaries and platforms','Tempel, Heiligtümer und Plattformen','M-5 4.4V2.8H5V4.4ZM-3.6 2V-1.8H-1.8V2ZM1.8 2V-1.8H3.6V2ZM-5-2.6V-4.4H5V-2.6Z'],
  F:['#2e7a49','Statues and carved stones','Statuen und verzierte Steine','M-2.4-4.8H2.4V-.6H1.6V.4H3.6V4.8H-3.6V.4H-1.6V-.6H-2.4Z'],
  U:['#666','Megaliths, kind not recorded','Megalithe, Art nicht verzeichnet','M0-4.6L4.6 0 0 4.6-4.6 0Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const periods=[
  [-9600,-5000,'The first monuments','Die ersten Anlagen',38,36,6],[-5000,-3000,'Age of the tombs','Zeit der Großsteingräber',2,48,6],
  [-3200,-2000,'Circles and temples','Kreise und Tempel',-3,54,8],[-2000,-500,'Towers of the islands','Türme der Inseln',8,40.2,16],
  [-1500,300,'Asia and Africa','Asien und Afrika',85,24,2.4],[1,1700,'Late megaliths','Späte Megalithe',-60,5,1.6]
]
const places=[
  [['Carnac','Carnac'],-3.03,47.59,600],[['Stonehenge and Avebury','Stonehenge und Avebury'],-1.84,51.3,350],[['Orkney','Orkney'],-3.1,59,250],[['Boyne Valley','Boyne-Tal'],-6.6,53.72,250],
  [['Sardinia','Sardinien'],9,40.1,45],[['Menorca','Menorca'],4.1,39.95,220],[['Malta','Malta'],14.4,35.93,350],[['Falbygden','Falbygden'],13.55,58.2,250],[['Évora','Évora'],-7.95,38.57,250],
  [['Caucasus','Kaukasus'],39.6,44,90],[['Korea','Korea'],126.8,35.6,60],[['Easter Island','Osterinsel'],-109.35,-27.12,900],[['Senegambia','Senegambien'],-15.2,13.75,120]
]
export const alive=([,,,first,last],years,together)=>!years||(first||last?first<=years[1]&&(!together||last>=years[0]):!together)

// The lists of scripts/megaliths.py as groups of neighbours on one level, so that only those in view are looked at.
export function unpack({steps,counts,at,kind},size=64){
  const chunks=[]
  let x=0,y=0,i=0
  counts.forEach((count,level)=>{
    const end=i+count
    while(i<end){
      const pairs=[],from=i
      let first=null
      while(i<end&&pairs.length<size){
        const lon=x+at[i*2],lat=y+at[i*2+1],column=Math.floor(lon/5e4)
        if(first!==null&&(column!==first||Math.abs(lat/1e4-pairs.at(-1)[1])>3))break
        first=column;x=lon;y=lat;i++
        pairs.push([lon/1e4,lat/1e4])
      }
      chunks.push({step:steps[level]??steps.at(-1)*2,from,...course(pairs)})
    }
  })
  return chunks
}
const page={
  n:id=>'https://www.openstreetmap.org/node/'+id,w:id=>'https://www.openstreetmap.org/way/'+id,r:id=>'https://www.openstreetmap.org/relation/'+id,
  s:()=>'https://doi.org/10.5281/zenodo.25284765',h:id=>'https://historicengland.org.uk/listing/the-list/list-entry/'+id,Q:id=>'https://www.wikidata.org/wiki/Q'+id
}
// The card of a site from the lists: its kind, the usual time of that kind, and where the site is recorded.
export function site({kinds,list,chunks},id,i){
  const chunk=chunks[id],n=chunk.from+i,[,en,de,first,last]=kinds[list.kind[n]],name=list.name[n],ref=list.ref[n],[lon,lat]=chunk.points.slice(i*2,i*2+2)
  return (chunk.places??=[])[i]??={names:name?[name,name]:[en,de],points:[lon,lat],
    record:[lon,lat,name,first||last?[['u',first,last,0,'m']]:[],['',0,0,list.lands[list.land[n]]],[en,de],null,[page[ref[0]](ref.slice(1))]]}
}

// Malta and Easter Island have maps of their own.
const islands=([lon,lat])=>lon>14.17&&lon<14.6&&lat>35.78&&lat<36.1||lon>-109.47&&lon<-109.21&&lat>-27.22&&lat<-27.04

export function megalithMap(draw){
  const at=[0,0,0],hidden=new Set(),pictures=new Map(),shapes={}
  let map,loading
  function load(){
    return loading??=read('megaliths/map').then(data=>{
      map={total:data.total,kinds:data.kinds,best:data.best.map(([group,en,de,first,last,lon,lat,name,german,text])=>({
        group,kind:[group,en,de,first,last],first,spot:course([[lon,lat]]),
        place:{names:[name,german],points:[lon,lat],record:[lon,lat,name,[],['',0,0,''],[en,de],text]}
      }))}
      read('megaliths/sites').then(list=>{map.list=list;map.chunks=unpack(list);draw()}).catch(()=>{loading=null})
    }).catch(error=>{loading=null;throw error})
  }
  // Each sign is drawn once and then copied, which is much faster than drawing thousands of shapes.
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
  const sizes=(size,together)=>({small:size<14?3:size<60?4:size<250?5.5:7,large:together&&size<40?6:size<14?7:9})
  function base(ctx,view){
    if(!map)return
    const {place,seen,size}=begin(ctx,view),{years,together,w,h}=view,{small,large}=sizes(size,together)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    if(map.chunks){
      // Among other maps fewer sites show, and only those of the visible years.
      const reach=together?size/2.5:size,r=together?Math.min(small,5.5):small,show=map.kinds.map(kind=>!hidden.has(kind[0])&&alive(kind,years,together)&&picture(kind[0],r))
      const list=spots(view,r,(id,i)=>site(map,id,i)),{kind,land,lands}=map.list
      // The maps of Denmark and Malta have their own monuments close up.
      const own=together&&size>450?lands.indexOf('DK'):-1,islands=together&&size>=1200?lands.indexOf('MT'):-1
      for(let id=map.chunks.length-1;id>=0;id--){
        const chunk=map.chunks[id]
        if(chunk.step>reach||!seen(chunk))continue
        const v=vectors(chunk,view.globe)
        for(let i=0,n=chunk.from;i<v.length;i+=3,n++){
          const sign=show[kind[n]]
          if(!sign||land[n]===own||land[n]===islands)continue
          place(v,i,at)
          const [x,y,front]=at
          if(front<.05||x<-9||y<-9||x>w+9||y>h+9)continue
          ctx.drawImage(sign.sheet,x-sign.wide/2,y-sign.wide/2,sign.wide,sign.wide)
          list.push(x,y,id,i/3)
        }
      }
    }
    for(const item of map.best){
      item.at=null
      if(hidden.has(item.group)||!alive(item.kind,years,together)||together&&size>=1200&&islands(item.place.points))continue
      place(vectors(item.spot,view.globe),0,at)
      const [x,y,front]=at
      if(front<.05||x<-12||y<-12||x>w+12||y>h+12)continue
      const sign=picture(item.group,large)
      ctx.drawImage(sign.sheet,x-sign.wide/2,y-sign.wide/2,sign.wide,sign.wide)
      item.at=[x,y]
      item.mark=town(view,item.place,x,y,large)
      item.mark.drawn=true
    }
    ctx.restore()
  }
  // Names of the best known sites, and close up those of the others. They take the space that is left.
  function names(ctx,view,taken=[]){
    if(!map)return
    const {size}=begin(ctx,view),{large,small}=sizes(size,view.together),german=Number(language==='de'),{w,h}=view
    if(size<(view.together?40:9))return
    const signs=map.best.filter(item=>item.at)
    for(const {at:[x,y]} of signs)taken.push([x-large,y-large,x+large,y+large])
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    function label(text,x,y,r,type,colour){
      ctx.font=`600 ${type}px ${serif}`
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x+r+3,y],[x-r-3-wide,y],[x-wide/2,y-r-8],[x-wide/2,y+r+8]]){
        const area=[left-2,mid-7,left+wide+2,mid+7]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
        taken.push(area)
        write(ctx,text,left,mid,colour,paper)
        return area
      }
    }
    for(const item of signs){
      const area=label(item.place.names[german],...item.at,large,size<40?11:12.5,groups[item.group][0])
      if(area)item.mark.box=area
    }
    const list=!view.together&&size>=400&&view.spots?.find(group=>group.theme===view.theme)?.list
    if(list){
      let count=0
      for(let i=list.length-4;i>=0&&count<70;i-=4){
        const chunk=map.chunks[list[i+2]],n=chunk.from+list[i+3],text=map.list.name[n]
        if(!text||size<900&&chunk.step>200)continue
        if(label(text.length>34?text.slice(0,32)+'…':text,list[i],list[i+1],small,11,groups[map.kinds[map.list.kind[n]][0]][0]))count++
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
    const count=map.total.toLocaleString(german?'de':'en')
    host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,make('div','atlasHeading',german?'Arten':'Kinds'),key,
      make('small','stoneNote',german?`${count} Stätten. Näher heran erscheinen mehr. Eine Stätte zeigt sich, sobald ihre Zeit begonnen hat. Bei den meisten ist nur die übliche Zeit ihrer Art bekannt.`
        :`${count} sites. More appear as you zoom in. A site shows once its time has begun. For most only the usual time of their kind is known.`),
      make('div','atlasHeading',german?'Gebiete':'Areas'),views)
  }
  return {load,base,places:names,controls}
}
