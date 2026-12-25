import {begin,free,read,shape,strength,tappable,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'

// The ice shelves of Antarctica or the Arctic, a part of ice.js: the floating ice, its front to the sea, the line where
// it lifts off the ground, and what broke off. A piece counts to its shelf until the visible years reach its break.
// scripts/shelves.py builds the file for Antarctica, scripts/arcticshelves.py that for the Arctic.
const serif='Georgia,"Times New Roman",serif',halo='#fbf8ef'
export const tones={shelf:'#3f9fd6',front:'#0f5c93',ground:'#4a6f86',lost:'#c8452b'}
// Screen pixels per degree from which names of each rank and the lost pieces without a name of their own appear.
const steps=[4,11,24],small=30
const months=[['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sep.','Okt.','Nov.','Dez.']]
const credit={shelf:['© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'],mask:['Greene et al. 2022, Nature','https://doi.org/10.1038/s41586-022-05037-w']}
const theme=([name,source])=>({credit:name,source})
const area=km=>[`about ${km.toLocaleString('en')} km²`,`etwa ${km.toLocaleString('de')} km²`]

export function unpack({unit,shelves,names,lost}){
  const lines=list=>list.map(row=>shape(row,unit))
  const areas=shelves.map(([km,gone,fill,front,ground])=>({km,gone,fill:lines(fill),front:lines(front),ground:lines(ground),names:[]}))
  const labels=names.map(([rank,lon,lat,at,en,de,...text])=>{
    const label={rank,points:[lon,lat],shelf:areas[at],names:[en,de],text}
    areas[at].names.push(label)
    return label
  }).sort((a,b)=>a.rank-b.rank)
  for(const label of labels){
    // Some shelves flow into one another, so the outline holds both.
    const beside=label.shelf.names.filter(other=>other!==label),joined=[0,1].map(i=>beside.length?(i?'Zusammen mit ':'Together with ')+beside.map(b=>b.names[i]).join(', '):'')
    label.about={names:label.names,dates:area(label.shelf.km),colour:tones.front,text:label.text.map((text,i)=>[text,joined[i]].filter(Boolean).join(' · ')),theme:theme(credit.shelf)}
  }
  const pieces=lost.map(([year,from,to,km,rings,own])=>{
    const when=i=>from&&[from,to].map(([y,m])=>months[i][m-1]+' '+y)
    const between=from?[`Broke off between ${when(0).join(' and ')}`,`Abgebrochen zwischen ${when(1).join(' und ')}`]:['','']
    const [en,de,textEn,textDe,who,link]=own||['Ice that broke off','Abgebrochenes Eis','','']
    // The outline of a named iceberg is what the masks show as still missing, so only the text gives its size.
    const dates=own?[String(year),String(year)]:area(km)
    return {year,own:!!own,wide:Math.sqrt(km)/111,names:[en,de],rings:lines(rings),about:{names:[en,de],dates,colour:tones.lost,text:own?[textEn,textDe]:between,theme:theme(own?[who,link]:credit.mask)}}
  })
  return {areas,labels,pieces}
}
export const broken=(piece,years)=>piece.year<=years[1]

// which is the folder, 'antarctica' or 'arctic'.
export function iceShelves(draw,which){
  const at=[0,0,0]
  let map,loading
  function load(){
    loading??=read(which+'/shelves').then(data=>{map=unpack(data);draw()}).catch(()=>{loading=null})
  }
  // These cards name the source of the layer, not that of the whole map.
  const marker=view=>({about},where)=>tappable(view,about,{...where,theme:about.theme})
  function base(ctx,view,years){
    if(!map)return load()
    const mark=marker(view)
    const {size,seen,line,ring}=begin(ctx,view),solid=strength(view.alpha),wide=Math.max(.6,Math.min(1,size/12))
    const stroke=(items,tone,width,dash=[])=>{
      ctx.beginPath()
      for(const item of items)if(seen(item))line(item,!dash.length)
      ctx.strokeStyle=tone;ctx.lineWidth=width*wide;ctx.setLineDash(dash);ctx.stroke()
    }
    const lost=map.pieces.filter(p=>p.rings.length),gone=lost.filter(p=>broken(p,years)),kept=lost.filter(p=>!broken(p,years))
    const whole=map.areas.filter(a=>!a.gone||a.gone>years[1]),ended=map.areas.filter(a=>a.gone&&a.gone<=years[1])
    const fill=(rings,tone,alpha)=>{
      ctx.beginPath()
      for(const item of rings)if(seen(item))ring(item)
      ctx.globalAlpha=view.alpha*alpha;ctx.fillStyle=tone;ctx.fill('evenodd')
    }
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    fill(whole.flatMap(a=>a.fill),tones.shelf,.42)
    // Pieces can reach into the outline of a shelf, so they are a path of their own.
    fill(kept.flatMap(p=>p.rings),tones.shelf,.42)
    fill([...gone.flatMap(p=>p.rings),...ended.flatMap(a=>a.fill)],tones.lost,.4)
    ctx.globalAlpha=solid*.8
    stroke(whole.flatMap(a=>a.ground),tones.ground,1,[4,3])
    ctx.globalAlpha=solid
    stroke(whole.flatMap(a=>a.front),tones.front,2)
    stroke([...gone.flatMap(p=>p.rings),...ended.flatMap(a=>[...a.front,...a.ground])],tones.lost,1.1)
    ctx.setLineDash([])
    ctx.restore()
    for(const shelf of whole)if(shelf.names[0]&&size>steps[shelf.names[0].rank])mark(shelf.names[0],{lines:shelf.front})
    for(const piece of gone)if(piece.own||size>small)mark(piece,{lines:piece.rings})
  }
  function places(ctx,view,years,taken){
    if(!map)return
    const mark=marker(view)
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de')
    function name(label,type,tone){
      place(vectors(label,globe),0,at)
      const [x,y,front]=at
      if(front<.05||x<0||x>w||y<0||y>h)return
      const text=label.names[german]
      ctx.font=`italic 600 ${type}px ${serif}`
      const wide=ctx.measureText(text).width
      for(const shift of [0,-1.3,1.3,-2.6,2.6]){
        const mid=y+shift*type,box=[x-wide/2-2,mid-type*.6,x+wide/2+2,mid+type*.6]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(box)
        mark(label,{box})
        write(ctx,text,x,mid,tone,halo,2.5)
        return
      }
    }
    ctx.save()
    // The name of a lost piece waits until the piece is about seven pixels wide.
    ctx.globalAlpha=strength(view.alpha);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
    const type=Math.min(15,10.5+Math.max(0,Math.log2(size/6)))
    for(const piece of map.pieces)if(piece.own&&size>steps[1]&&size*piece.wide>7&&broken(piece,years)&&piece.rings[0])name(Object.assign(piece,{points:piece.rings[0].centre}),type*.92,tones.lost)
    for(const label of map.labels)if(size>steps[label.rank]&&!(label.shelf.gone&&label.shelf.gone<=years[1]))name(label,type*(1-.06*label.rank),tones.front)
    else if(size>steps[label.rank]&&label.shelf.gone){
      const end=map.pieces.find(p=>p.own&&!p.rings.length&&p.year===label.shelf.gone)
      if(end&&size*end.wide>7)name({...end,points:label.points},type*.92,tones.lost)
    }
    ctx.restore()
  }
  return {base,places}
}
