import {language} from './i18n.js'
import {begin,free,strength,town,vectors,write} from './vectorMap.js'

// Towns, castles, battles and sieges of a war, for worldWarMap.js.
//   [rank 0-3, longitude, latitude, English name, German name, kind], with a first and last year if it shows for a time only
// Kinds: t town, c castle, a abbey, b battle, s siege.
const ink={text:'#33211a',halo:'#fbf5e4',b:'#a02a1f',s:'#a02a1f',c:'#5a2d1c',a:'#2f5f7a',t:'#33211a'}
const serif='Georgia,"Times New Roman",serif'
// Screen pixels per degree from which each rank appears.
const steps=[14,48,110,220]
export function warPlaces(list){
  const at=[0,0,0]
  const all=list.map(([rank,lon,lat,en,de,kind,first=-Infinity,last=Infinity])=>({rank,kind,first,last,name:[en,de],points:[lon,lat]}))
  function sign(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='c')ctx.rect(x-r*.85,y-r*.85,r*1.7,r*1.7)
    else if(kind==='a'){ctx.rect(x-1.2,y-r*1.4,2.4,r*2.8);ctx.rect(x-r,y-r*.9,2*r,2.4)}
    else if(kind==='b'){ctx.moveTo(x-r,y-r);ctx.lineTo(x+r,y+r);ctx.moveTo(x+r,y-r);ctx.lineTo(x-r,y+r)}
    else ctx.arc(x,y,kind==='s'?r*1.15:r,0,7)
  }
  // Draws the places from the first to the last of the given ranks and adds the space they use to taken.
  return (ctx,view,taken,[low,high])=>{
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,german=Number(language==='de')
    let named=0
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin=ctx.lineCap='round'
    for(const p of all){
      if(p.rank<low||p.rank>high||size<steps[p.rank]||named>=140||years&&(p.first>years[1]||p.last<years[0]))continue
      place(vectors(p,globe),0,at)
      const [x,y,z]=at
      if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
      const r=[3.8,3.2,2.8,2.5][p.rank],type=[13,12.5,12,11.5][p.rank],fight=p.kind==='b'||p.kind==='s'
      const mark=town(view,p,x,y,r,fight)
      if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      sign(ctx,p.kind,x,y,r)
      ctx.strokeStyle=ink.halo;ctx.lineWidth=fight?4.4:2.6;ctx.stroke()
      if(fight){ctx.strokeStyle=ink[p.kind];ctx.lineWidth=1.9;ctx.stroke()}
      else{
        ctx.fillStyle=p.kind==='t'&&p.rank?ink.halo:ink[p.kind];ctx.fill()
        if(p.kind==='t'){ctx.strokeStyle=ink.text;ctx.lineWidth=1.3;ctx.stroke()}
      }
      ctx.font=`${fight?'italic 600':p.rank<2?700:500} ${type}px ${serif}`
      const name=p.name[german],wide=ctx.measureText(name).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(mark.box=box);named++
        write(ctx,name,left,mid,ink[p.kind],ink.halo)
        break
      }
    }
    ctx.restore()
  }
}
