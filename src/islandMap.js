import {begin,course,free,read,shape,strength,town,vectors,write} from './vectorMap.js'
import {language} from './i18n.js'
import {campaignMap} from './campaignMap.js'

// The map of a small island or a chain of them: the true coast and every site, each with the sign of its group. Malta,
// Easter Island, Hawaii and Tahiti describe themselves in maltaMap.js, rapanuiMap.js, hawaiiMap.js and tahitiMap.js:
//   file      data in public, built by a script such as scripts/malta.py: kinds, coast and sites
//   groups    colour, names and drawing of each group. A drawing lies within 5 units around the middle
//   periods   years, names, and view as longitude, latitude and zoom
//   places    names and view
//   note      text under the list of groups in both languages, from the number of sites
//   closing   how far a plain colour covers the land close up: 1 where the globe shows another coast there, less
//             where the relief of the globe should stay visible
//   wide      how much earlier the sites show, 1 for a single island, more for a chain seen from farther away
//   routes    campaign file of data/campaigns whose routes lie under the sites
//   alone     true for sites that show only in their own theme, because other maps have some of them too
//   mended    false where the relief of the globe already has the true coast
//   pages     gives name and address of a page from an id at the end of a site
//   prepare   makes shapes from further data of the file, once
//   ground    draws these on the land, beneath the coast and the sites, in every frame. A group without sites is a
//             button for a part of them: `hidden` holds the groups that are switched off
const paper='#fffaf0',serif='Georgia,"Times New Roman",serif'
// Pixels per degree from which each level of sites shows: the best known, others with a text, and then those without.
export const steps=[300,1400,3200,5200,9000,42000]
// Among the maps of all regions the islands stay calm: fewer sites, and from closer by.
export const reach=(size,together)=>together?size/4:size
// A site shows once its time has begun, among other maps only in its time.
export const alive=([,,first,last],years,together)=>!years||first<=years[1]&&(!together||last>=years[0])
// A site may end with its ships, as name and id in the ships register, or with ids of other pages, which `pages` turns into name and address.
export function site({kinds},[kind,,,,dates,lon,lat,[en,de=en],text,source,last],pages){
  const [,name,german]=kinds[kind]
  return {names:[en,de],points:[lon,lat],...last&&(pages?{pages:last.map(pages)}:{ships:last}),record:[lon,lat,en,dates,['',0,0,''],[name,german],text||null,typeof source==='string'?['https://www.wikidata.org/wiki/'+source]:source]}
}

// Islands of less than about five kilometres, which the relief of the globe can miss. A map can fill them in `ground`.
export const islets=({coast})=>coast.filter(ring=>{
  let x=0,y=0,w=0,s=0,e=0,n=0
  for(let i=2;i<ring.length;i+=2){x+=ring[i];y+=ring[i+1];w=Math.min(w,x);e=Math.max(e,x);s=Math.min(s,y);n=Math.max(n,y)}
  return Math.max(e-w,n-s)<5000
}).map(ring=>shape(ring,1e5))

export const islandMap=({file,groups,periods,places,note,prepare,ground,closing=1,wide=1,mended=true,alone=false,routes,pages})=>draw=>{
  const ways=routes&&campaignMap(draw,routes)
  const at=[0,0,0],hidden=new Set(),pictures=new Map(),shapes={}
  let map,loading
  function load(){
    return loading??=Promise.all([read(file),ways?.load()]).then(([data])=>{
      map={coast:data.coast.map(ring=>shape(ring,1e5)),more:prepare?.(data),spots:course(data.sites.map(s=>[s[5],s[6]])),
        list:data.sites.map(s=>({s,group:data.kinds[s[0]][0],level:s[1],place:site(data,s,pages)}))}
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
    const {place,seen,size,line,ring}=begin(ctx,view),{years,together,w,h}=view,near=reach(size,together)*wide
    for(const item of map.list)item.at=null
    if(!seen(map.spots)||size*wide<steps[0]||alone&&together)return ways?.base(ctx,view)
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
    if(mended)mend('#2a6e74',[[.024,.35],[.018,.55],[.012,1]],true)
    // Among other maps the coast is put right before the sites appear.
    if(near<steps[0]){ctx.restore();return ways?.base(ctx,view)}
    if(!together){
      if(mended)mend('#d8c493',[[.012,.3],[.008,.5],[.005,1]])
      ctx.beginPath();for(const land of map.coast)if(seen(land))ring(land)
      ctx.fillStyle='rgba(246,236,208,.62)';ctx.fill()
      // For the same reason land closes over it as the view comes near.
      const solid=Math.min(1,(size-4000)/9000)
      if(solid>0){const full=ctx.globalAlpha;ctx.globalAlpha=full*solid*closing;ctx.fillStyle='#ead9b4';ctx.fill();ctx.globalAlpha=full}
    }
    ground?.(ctx,view,map.more,{seen,size,near,line,ring,hidden,draw})
    ctx.beginPath();for(const land of map.coast)if(seen(land))line(land,true)
    ctx.strokeStyle='#6b5a3c';ctx.lineWidth=1.1;ctx.stroke()
    if(ways){const full=ctx.globalAlpha;ctx.restore();ways.base(ctx,view);ctx.save();ctx.globalAlpha=full}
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
    ways?.places(ctx,view,taken)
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
      make('small','stoneNote',note(count)[german]),
      make('div','atlasHeading',german?'Gebiete':'Areas'),views)
    if(ways){const list=make('div','');ways.controls(list,api);host.append(list)}
  }
  return {load,base,places:names,controls,...ways&&{settle:ways.settle,pick:ways.pick,voyage:ways.voyage,chosen:ways.chosen}}
}
