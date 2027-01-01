import {begin,course,free,read,strength,town,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'
import {castlePlans} from './castlePlans.js'
import {castleOf} from './castles/index.js'
import {landGlow} from './battles/tones.js'

// Castles and palaces of Europe and the crusader castles. The sign of each follows the years, from the first castle to the
// palace, the fortress or the ruin that it became. scripts/castles.py builds the data, castlePlans.js names the ground plans.
const serif='Georgia,"Times New Roman",serif'
export const states={
  B:['#6b4a2b','Castle','Burg'],
  S:['#8a3a78','Palace or country house','Schloss'],
  F:['#a3372b','Fortress against cannon','Festung gegen Kanonen'],
  O:['#1f4f86','Castle of crusaders or orders','Burg der Kreuzfahrer oder Orden'],
  T:['#2f6f73','Tower or monument','Turm oder Denkmal'],
  C:['#4a5a94','Church','Kirche'],
  R:['#6f6a60','Ruin','Ruine'],
  X:['#6f6a60','Gone','Verschwunden']
}
// Names are darker than the signs, with a soft edge in the colour of the land, so that the small models stand out and not the text.
const inks={B:'#38220f',S:'#4c1741',F:'#5e1610',O:'#0f2c50',T:'#153f42',C:'#232d5a',R:'#33302a',X:'#33302a'}
// Signs within 5 units around the middle.
const door='V5H1.2V2.6Q1.2 1.3 0 1.3-1.2 1.3-1.2 2.6V5Z'
const forms={
  B:'M-4.4 5V-4.6H-2.6V-3.2H-.9V-4.6H.9V-3.2H2.6V-4.6H4.4'+door,
  S:'M-4.8 5V-1L0-4.8 4.8-1'+door,
  F:'M0-5 1.7-1.9 4.8-1.6 2.8 1 3 4.4 0 3.3-3 4.4-2.8 1-4.8-1.6-1.7-1.9Z',
  O:'M-4.4 5V-1H-1V-2.4H-2.3V-4H-1V-5.2H1V-4H2.3V-2.4H1V-1H4.4'+door,
  T:'M-2.6 5-1.6-2.2H-2.4V-3.4H-1.5L0-5.2 1.5-3.4H2.4V-2.2H1.6L2.6 5Z',
  C:'M-4.4 5V-.4L-1.6-2.4V-3.2Q-1.6-4.6 0-5.4 1.6-4.6 1.6-3.2V-2.4L4.4-.4V5'+door,
  R:'M-4.4 5V-3.8L-2.9-2.6-2-4.4-.6-.8 1.2.2 2.4-1.2 4.4 1.8'+door,
  X:'M-3.6-3.6H3.6V3.6H-3.6Z'
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const periods=[
  [950,1100,'Towers of the first lords','Türme der ersten Herren',4,48.5,9],[1100,1291,'Castles of the crusaders','Burgen der Kreuzfahrer',35.8,34,28],
  [1101,1350,'The great age of castles','Die große Zeit der Burgen',8,49.5,8],[1351,1500,'Castles become homes','Burgen werden Wohnsitze',3,48,9],
  [1501,1650,'Renaissance palaces and fortresses','Schlösser und Festungen der Renaissance',6,50,8],[1651,1790,'Palaces of the Baroque','Schlösser des Barock',10,49,8],
  [1791,1918,'Ruins and new dreams','Ruinen und neue Träume',9,49.5,9]
]
const areas=[
  [['Loire','Loire'],.8,47.4,60],[['Denmark','Dänemark'],10.8,55.8,34],[['Rhine','Rhein'],7.6,50.1,60],[['Bavaria','Bayern'],11.4,48.6,30],[['Saxony and Brandenburg','Sachsen und Brandenburg'],13.2,51.8,34],
  [['France','Frankreich'],2.5,46.6,14],[['Britain and Ireland','Britische Inseln'],-3.5,54,12],[['Low Countries','Niederlande und Belgien'],5.2,51.4,45],[['Spain and Portugal','Spanien und Portugal'],-4.5,40.3,14],[['Italy','Italien'],11.5,43.5,13],
  [['The Alps','Alpen'],11.5,47,24],[['Bohemia, Poland, Hungary','Böhmen, Polen, Ungarn'],18,50,13],[['Baltic','Ostsee'],22,58.5,11],[['Crusader states','Kreuzfahrerstaaten'],35.9,33.8,34],[['Cyprus and Rhodes','Zypern und Rhodos'],31,35.6,26],[['Caribbean','Karibik'],-72,18.6,9]
]
// Pixels per degree from which each rank shows, alone and among other maps.
const steps=[[0,14,36],[24,60,130]]
// The state of a castle in a year, without a year the last one. Undefined before its first.
export const stateIn=(dates,year)=>year===undefined?dates.at(-1)[0]:dates.findLast(([,since])=>since<=year)?.[0]

export function castlesMap(draw){
  const at=[0,0,0],hidden=new Set(),pictures=new Map(),shapes={}
  let castles,loading
  // Over an open plan the neighbours keep their signs, for castles stand close together on the Rhine. The plan in the middle
  // of the view shows its castle itself, and so does the plan of a town.
  const near=1400,reach=new Map(castlePlans.map(({id,box:[w,s,e,n],inside})=>[id,inside?[w-.1,s-.1,e+.1,n+.1]:[w,s,e,n]]))
  const open=(plan,lon,lat)=>{
    const [w,s,e,n]=reach.get(plan)||[1,1,0,0]
    return lon>w&&lon<e&&lat>s&&lat<n
  }
  function load(){
    return loading??=read('castles/map').then(data=>{
      castles=data.map(([rank,dates,lon,lat,en,de,text,german,source,plan,id=plan])=>({
        rank,dates,spot:course([[lon,lat]]),three:castleOf(id),
        place:{names:[en,de],points:[lon,lat],plan,rank,get pages(){const three=castleOf(id);return three?[[['towers','wonders'].includes(three.list)?language==='de'?'Bauwerk in 3D zeigen':'Show the landmark in 3D':language==='de'?'Burg in 3D zeigen':'Show the castle in 3D',three.link]]:[]},record:[lon,lat,en,dates.map(([state,year,about])=>[state,year,9,about,'']),
          ['',0,0,''],states[(dates.findLast(([state])=>!'RX'.includes(state))||dates[0])[0]].slice(1),[text,german,source]]}
      }))
    }).catch(error=>{loading=null;throw error})
  }
  // Each sign is drawn once and then copied.
  function picture(state,r){
    const scale=Math.min(3,window.devicePixelRatio||1),key=[state,r,scale].join()
    if(!pictures.has(key)){
      const wide=Math.ceil(r*2.4+4),sheet=Object.assign(document.createElement('canvas'),{width:wide*scale,height:wide*scale}),ctx=sheet.getContext('2d'),colour=states[state][0]
      const path=shapes[state]??=new Path2D(forms[state])
      ctx.scale(scale,scale);ctx.translate(wide/2,wide/2);ctx.scale(r/5,r/5)
      // No light edge, so that the small models stand out. A castle that is gone is an empty square.
      if(state==='X'){ctx.lineJoin='round';ctx.strokeStyle=colour;ctx.lineWidth=5/r;ctx.stroke(path)}
      else{ctx.fillStyle=colour;ctx.fill(path)}
      pictures.set(key,{sheet,wide})
    }
    return pictures.get(key)
  }
  // The castles in 3D stand on the map as small models. Their pictures load once one comes into view.
  const minis=new Map()
  function mini({id}){
    if(!minis.has(id)){const image=new Image();image.onload=draw;image.src=`./castles/${id}.webp`;minis.set(id,image)}
    const image=minis.get(id)
    return image.complete&&image.naturalWidth?image:null
  }
  function places(ctx,view,boxes=[]){
    if(!castles)return
    const {place,size}=begin(ctx,view),{globe,w,h,years,together}=view,german=Number(language==='de'),from=steps[Number(!!together)],year=years?.[1],large=together||size<14?5.5:size<40?7:9
    const shown=[],[lon,lat]=size>=near&&view.projection.invert?.([w/2,h/2])||[]
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    for(const item of castles){
      if(size<from[item.rank])continue
      const state=stateIn(item.dates,year)
      if(!state||hidden.has(state)||lon!==undefined&&open(item.place.plan,lon,lat))continue
      place(vectors(item.spot,globe),0,at)
      const model=item.three&&size>=(together?60:22)&&state!=='X'&&mini(item.three),front=at[2],r=model?Math.min(34,13+size*.05):large-item.rank*.8
      // A small model moves aside for a mark of events at its place.
      const [x,y]=model&&[[0,0],[0,-r-13],[-r-14,0],[0,r+13],[r+14,0]].map(([a,b])=>[at[0]+a,at[1]+b]).find(([a,b])=>free(boxes,[a-r,b-r,a+r,b+r]))||at
      if(front<.05||x<-9||y<-9||x>w+9||y>h+9)continue
      const mark=town(view,item.place,x,y,r+1),box=[x-r,y-r,x+r,y+r]
      if(mark.hidden||!free(boxes,box))continue
      mark.drawn=true
      boxes.push(box)
      if(model){
        // A tower stands no taller than twice the usual width.
        const tall=model.naturalHeight/model.naturalWidth,wide=Math.min(r*2.5,r*5/tall),high=wide*tall,top=y+r*.62-high
        ctx.drawImage(model,x-wide/2,top,wide,high);shown.push([item,x,y,r,mark,state,[x-wide/2,top,x+wide/2,top+high]])
        continue
      }
      const {sheet,wide}=picture(state,r)
      ctx.drawImage(sheet,x-wide/2,y-wide/2,wide,wide)
      shown.push([item,x,y,r,mark,state])
    }
    // Names keep clear of the whole picture of every model, not only of its middle.
    for(const [,,,,,,whole] of shown)if(whole)boxes.push(whole)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    if(size>=(together?90:16))for(const [item,x,y,r,mark,state,whole] of shown){
      ctx.font=`600 ${size<40?10:11.5-item.rank*.5}px ${serif}`
      const text=item.place.names[german],wide=ctx.measureText(text).width
      const [a,b,c,d]=whole||[x-r,y-r,x+r,y+r],under=[x-wide/2,d+8],sides=[[c+4,y],[a-4-wide,y]],over=[x-wide/2,b-8]
      for(const [left,mid] of whole?[under,...sides,over]:[...sides,over,under]){
        const box=[left-2,mid-6,left+wide+2,mid+6]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(mark.box=box)
        write(ctx,text,left,mid,inks[state],landGlow(.75),3)
        break
      }
    }
    ctx.restore()
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),views=make('div','campaigns'),key=make('div','stoneKey')
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{onclick:run});parent.append(b);return b}
    const sign=state=>{
      const {sheet,wide}=picture(state,9),copy=Object.assign(document.createElement('canvas'),{width:sheet.width,height:sheet.height})
      copy.getContext('2d').drawImage(sheet,0,0)
      copy.style.width=copy.style.height=wide+'px'
      return copy
    }
    for(const [first,last,en,de,...view] of periods)button(list,[en,de][german],()=>{api.setYears(first,last);api.camera(...view)})
    for(const [text,...view] of areas)button(views,text[german],()=>api.camera(...view))
    for(const [id,[,...names]] of Object.entries(states)){
      const b=button(key,'',()=>{
        if(!hidden.delete(id))hidden.add(id)
        b.setAttribute('aria-pressed',!hidden.has(id))
        draw()
      })
      b.setAttribute('aria-pressed',!hidden.has(id))
      b.append(sign(id),names[german])
    }
    host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,make('div','atlasHeading',german?'Zustand im gewählten Jahr':'State in the chosen year'),key,
      make('small','stoneNote',german?`${castles.length} Burgen und Schlösser. Jedes Zeichen zeigt, was am Ende der gewählten Jahre dort steht. Näher heran erscheinen mehr, und fast alle haben einen Grundriss.`
        :`${castles.length} castles and palaces. Each sign shows what stands there at the end of the chosen years. More appear as you zoom in, and nearly all have a ground plan.`),
      make('div','atlasHeading',german?'Gebiete':'Areas'),views)
  }
  return {load,base(){},places,controls,ownNames:true}
}
