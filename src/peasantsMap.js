import {begin,free,read,rounded,shape,strength,town,veil,vectors,write} from './vectorMap.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {kingdomMap} from './kingdomMap.js'
import {language} from './i18n.js'

// The Peasants' War of 1524 to 1526: roughly where people rose, the places of the rising and the routes of both sides.
// scripts/peasants.py builds the data. The lands below are those of German history, which the view of all maps
// shows by itself.
const ink={revolt:'#b0391c',j:'#b0391c',s:'#7a4a12',d:'#4a4a55',x:'#8f1d14',a:'#1f6f6a',halo:'#fbf5e4'}
const what={
  j:['Joined or began the rising','Beteiligt oder Ausgangsort'],s:['Besieged','Belagert'],d:['Castle or monastery taken or sacked','Burg oder Kloster besetzt oder geplündert'],
  x:['Battle or massacre','Schlacht oder Massaker'],a:['Assembly or treaty','Versammlung oder Vertrag']
}
// Screen pixels per degree from which each rank of places appears.
const steps=[24,60,120]
const serif='Georgia,"Times New Roman",serif'

export function peasantsMap(draw){
  const at=[0,0,0],campaigns=campaignMap(draw,'peasants')
  let map,loading,land
  // The lands only load when this map stands alone.
  function lands(view){
    if(view.together)return
    if(!land){
      land=kingdomMap(draw,'germany')
      land.load().then(draw).catch(()=>{land=null})
    }
    return land
  }
  function load(){
    return loading??=Promise.all([read('peasants/map'),campaigns.load()]).then(([data])=>{
      map={
        areas:data.areas.map(([first,lon,lat,en,de,when,wann,ring])=>({first,points:[lon,lat],names:[en,de],when:[when,wann],ring:rounded(shape(ring,1000))})),
        places:data.places.map(([kind,rank,first,last,lon,lat,en,de,text,german,[source,...more]])=>({
          kind,rank,years:[first,last],names:[en,de],points:[lon,lat],record:[lon,lat,en,[],['',0,0,''],what[kind],[text,german,source],more]
        }))
      }
    }).catch(error=>{loading=null;throw error})
  }
  const risen=({first},years)=>!years||first<=years[1]&&years[0]<=1526
  function base(ctx,view){
    if(!map)return
    // The lands stay pale below the areas of the rising.
    lands(view)?.base(ctx,{...view,alpha:view.alpha*.6,noRoutes:true})
    const {size,seen,ring}=begin(ctx,view),fade=veil(size)
    ctx.save()
    ctx.lineJoin='round'
    ctx.beginPath()
    for(const a of map.areas)if(risen(a,view.years)&&seen(a.ring))ring(a.ring)
    ctx.globalAlpha=view.alpha*.36*fade;ctx.fillStyle=ink.revolt;ctx.fill()
    ctx.globalAlpha=strength(view.alpha)*.55*fade;ctx.strokeStyle=ink.revolt;ctx.lineWidth=1.2;ctx.setLineDash([2,4]);ctx.stroke()
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function sign(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='x')for(const s of [1,-1]){
      const a=r*1.25,b=r*.8
      ctx.moveTo(x-s*a,y-b);ctx.lineTo(x-s*b,y-a);ctx.lineTo(x+s*a,y+b);ctx.lineTo(x+s*b,y+a);ctx.closePath()
    }
    else if(kind==='s'||kind==='d')ctx.rect(x-r*.9,y-r*.9,r*1.8,r*1.8)
    else if(kind==='a'){ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.25,y);ctx.lineTo(x,y+r*1.25);ctx.lineTo(x-r*1.25,y);ctx.closePath()}
    else ctx.arc(x,y,r,0,7)
    ctx.strokeStyle=ink.halo;ctx.lineWidth=2.4;ctx.stroke()
    ctx.fillStyle=ink[kind];ctx.fill()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,german=Number(language==='de'),near=view.together?.7:1
    campaigns.places(ctx,view,boxes)
    const spot=(item,edge)=>{
      place(vectors(item,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='left'
    for(const p of map.places){
      if(size*near<steps[p.rank]||years&&!overlaps(p.years,years)||!spot(p,4))continue
      const [x,y]=at,r=[4.4,3.8,3.3][p.rank],type=[13,12,11.5][p.rank],mark=town(view,p,x,y,r,p.kind!=='j')
      if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
      sign(ctx,p.kind,x,y,r)
      ctx.font=`${p.rank?500:700} ${type}px ${serif}`
      const name=p.names[german],wide=ctx.measureText(name).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(mark.box=box)
        write(ctx,name,left,mid,ink[p.kind],ink.halo)
        break
      }
    }
    if(size*near>36&&size<420){
      const letters=Math.min(17,11+Math.log2(size/36)*2)
      ctx.textAlign='center'
      for(const a of map.areas){
        if(!risen(a,years)||!spot(a,0))continue
        const [x,y]=at,name=a.names[german],about=a.when[german]
        ctx.font=`italic 600 ${letters}px ${serif}`
        const wide=ctx.measureText(name).width
        for(const shift of [0,-2,2,-4,4]){
          const mid=y+shift*letters,box=[x-wide/2-2,mid-letters*.6,x+wide/2+2,mid+letters*1.7]
          if(!free(boxes,box))continue
          boxes.push(box)
          write(ctx,name,x,mid,ink.revolt,ink.halo)
          ctx.font=`italic 11px ${serif}`
          write(ctx,about,x,mid+letters*1.1,ink.revolt,ink.halo,2.5)
          break
        }
      }
    }
    ctx.restore()
    // From afar the many small lands keep their names to themselves.
    lands(view)?.places(ctx,{...view,noRoutes:true,...size<60&&{cover:{has:()=>true}}},boxes)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const key=make('div','campaignKey'),tone=(colour,name)=>{
      const span=make('span','',name)
      span.style.setProperty('--tone',colour)
      key.append(span)
    }
    tone(ink.revolt+'66',german?'Gebiete des Aufstands, ungefähr':'Areas of the rising, approximate')
    for(const [kind,name] of Object.entries(what))tone(ink[kind],name[german])
    host.append(key)
    campaigns.controls(host,api)
  }
  return {load,base,places,controls}
}
