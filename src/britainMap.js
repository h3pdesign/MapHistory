import {covers} from './hadriansWall.js'
import {begin,beyond,free,read,shape,spots,strength,tappable,town,vector,vectors,write,veil} from './vectorMap.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {language} from './i18n.js'
import {outline} from './cover.js'
import {fit} from './shore.js'

// Britain and Ireland from the last Ice Age to the present: the realms of 13 periods, tribes, regions and clans,
// towns, castles, abbeys, military roads and walls. scripts/britain.py builds the files in public/britain.
// Each realm is a set of cells that also cover the sea and are drawn through the shape of the land.
const tints=['#d9a08c','#8fa9c9','#7fae9a','#d9bb6a','#b99ab8','#a9b377']
const ink={border:'#a02a1f',text:'#33211a',state:'#5b2b1c',halo:'#fbf5e4',region:'#6d5a3f',military:'#4a4a55',wall:'#5a2d1c',fort:'#6b4a1f',battle:'#a02a1f'}
// Kinds of places: colour and names. t town, c castle, a abbey, m prehistoric, b broch, f Roman fort, i industry, p royal or Pictish.
const kinds={
  t:['#5b2b1c','Towns','Städte'],c:['#5a2d1c','Castles','Burgen'],a:['#2f5f7a','Churches and abbeys','Kirchen und Klöster'],
  m:['#7a5a33','Prehistoric sites','Vorgeschichte'],b:['#6d6152','Brochs','Brochs'],f:['#a33b22','Roman forts','Römische Lager'],
  p:['#7a3f8c','Royal and Pictish sites','Königssitze und Pikten'],i:['#3f3a36','Mines and works','Gruben und Werke']
}
// Screen pixels per degree from which each rank of place appears.
const steps=[14,45,110]
const serif='Georgia,"Times New Roman",serif'
const works={m:['Military road','Militärstraße'],d:['Earthwork','Erdwall'],w:['Roman wall','Römischer Wall']}
// The period with most of the visible years. Over several periods the countries of today appear, or beside other
// maps those of the last visible year.
export function period(periods,years,together){
  const last=periods.at(-1)
  if(!years)return last
  const [from,to]=years,inside=periods.filter(p=>p.years[0]>=from&&p.years[1]<=to).length
  if(together)return periods.find(p=>to<=p.years[1])||last
  if(inside>2)return last
  const shared=p=>Math.min(to,p.years[1])-Math.max(from,p.years[0])
  return periods.reduce((best,p)=>shared(p)>shared(best)?p:best)
}

export function britainMap(draw){
  const at=[0,0,0],spot=new Float32Array(3),campaigns=campaignMap(draw,'britain',4)
  let map,detail,loading,wanted=false,marked,buttons=[],note
  function load(){
    return loading??=Promise.all([read('britain/map'),campaigns.load()]).then(([data])=>{
      map={
        land:data.land.map(r=>shape(r,1000)),
        reach:data.reach.map(r=>shape(r,1000)),
        periods:data.periods.map(p=>({...p,
          realms:p.realms.map(([en,de,lon,lat,tint,room,cells])=>({names:[en,de],at:[lon,lat],tint,room,cells:cells.map(r=>shape(r,1000))})),
          borders:p.borders.map(l=>shape(l,1000)),
          inner:p.inner.map(l=>shape(l,1000))
        })),
        places:data.places.map(([kind,rank,lon,lat,en,de,...years])=>({kind,rank,years,names:[en,de],points:[lon,lat]})),
        regions:data.regions.map(([first,last,en,de,lon,lat,room])=>({years:[first,last],names:[en,de],at:[lon,lat],room})),
        works:data.works.map(([kind,first,last,en,de,line])=>({kind,years:[first,last],about:{names:[en,de],dates:[`from ${first}`,`ab ${first}`],text:works[kind],colour:kind==='m'?ink.military:ink.wall},names:[en,de],...shape(line,1000)}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts, hillforts and battlefields follow in close views.
  function refine(){
    if(wanted)return
    wanted=true
    read('britain/detail').then(data=>{
      detail={
        land:data.land.map(r=>shape(r,10000)),
        periods:data.periods.map(p=>({realms:p.realms.map(cells=>cells.map(r=>shape(r,10000))),borders:p.borders.map(l=>shape(l,10000)),inner:p.inner.map(l=>shape(l,10000))})),
        forts:data.forts.map(([lon,lat,name])=>({names:name?[name,name]:['Hillfort','Wallburg'],name,points:[lon,lat],record:[lon,lat,name,[['u',-800,43,0,'a']],['',0,0,''],'H']})),
        battles:data.battles.map(([year,name,lon,lat,rings])=>({year,name,points:[lon,lat],rings:rings.map(r=>shape(r,10000))}))
      }
      draw()
    }).catch(()=>{wanted=false})
  }
  // The period, and whether the view is short enough for the regions and walls of that time.
  function state({years,together}){
    const now=period(map.periods,years,together),exact=Boolean(years)&&overlaps(now.years,years)&&(together||map.periods.filter(p=>p.years[0]>=years[0]&&p.years[1]<=years[1]).length<3)
    if(marked!==now&&!together)mark(now)
    return {now,exact,within:item=>exact&&overlaps(item,[Math.max(years[0],now.years[0]),Math.min(years[1],now.years[1])])}
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),{now,within}=state(view),near=Math.max(0,Math.log2(size/8))
    if(size>70)refine()
    const fine=size>70&&detail||map,course=fine===map?now:detail.periods[map.periods.indexOf(now)],least=1.2/size,calm=1-.3*Math.max(0,Math.min(1,size/400-.75))
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const land=fine.land.filter(r=>r.reach>least&&seen(r))
    if(fade&&land.length){
      ctx.save()
      const open=beyond(ctx,view)
      fit(ctx,view,draw,close=>{
      ctx.save()
      // The realms run on over the sea, also to the continent.
      ctx.beginPath();(close?map.reach:land).forEach(ring);ctx.clip()
      for(const [i,r] of now.realms.entries()){
        const cells=(fine===map?r.cells:course.realms[i]).filter(seen)
        if(!cells.length)continue
        ctx.beginPath();cells.forEach(ring)
        ctx.globalAlpha=alpha*.3*calm;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
        ctx.globalAlpha=alpha*.55*calm;ctx.fillStyle=tints[r.tint];ctx.fill('evenodd')
      }
      const thick=Math.min(2.4,.9+near*.25)
      ctx.beginPath();for(const l of course.borders)if(seen(l))line(l,true)
      ctx.strokeStyle=ink.border
      ctx.globalAlpha=solid*.2*fade;ctx.lineWidth=thick+4;ctx.stroke()
      ctx.globalAlpha=solid*.85*fade;ctx.lineWidth=thick;ctx.stroke()
      // Borders between the countries of one state.
      ctx.beginPath();for(const l of course.inner)if(seen(l))line(l)
      ctx.globalAlpha=solid*.85*fade;ctx.lineWidth=Math.max(1.1,thick*.8);ctx.setLineDash([8,4]);ctx.stroke();ctx.setLineDash([])
      ctx.restore()
      if(close)return
      ctx.beginPath();land.forEach(ring)
      ctx.globalAlpha=solid*.55*fade;ctx.strokeStyle='#5d4034';ctx.lineWidth=.8;ctx.stroke()
      })
      open()
      ctx.restore()
    }
    function stroke(items,colour,width,dash=[]){
      if(!items.length)return
      ctx.beginPath();for(const l of items)line(l,!dash.length)
      ctx.globalAlpha=solid*.65;ctx.strokeStyle=ink.halo;ctx.lineWidth=width+1.6;ctx.stroke()
      ctx.globalAlpha=solid*.85;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
    }
    const width=Math.min(2.8,.4+near*.3)
    if(size>18)for(const [kind,colour,wide,dash] of [['m',ink.military,width,[6,3]],['d',ink.wall,width*1.2,[2,4]],['w',ink.wall,width*1.5]]){
      if(kind==='m'&&!view.europeRoads)continue
      const lines=map.works.filter(w=>w.kind===kind&&within(w.years)&&!(kind==='w'&&covers(w,view.years))&&seen(w))
      for(const w of lines)tappable(view,w.about,{lines:[w]})
      stroke(lines,colour,wide,dash)
    }
    if(size>300&&detail)for(const b of detail.battles)if(within([b.year,b.year])){
      const rings=b.rings.filter(seen)
      if(!rings.length)continue
      ctx.beginPath();rings.forEach(ring)
      ctx.globalAlpha=solid*.2;ctx.fillStyle=ink.battle;ctx.fill()
      ctx.globalAlpha=solid*.8;ctx.strokeStyle=ink.battle;ctx.lineWidth=1.4;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([])
    }
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function symbol(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='c')ctx.rect(x-r*.85,y-r*.85,r*1.7,r*1.7)
    else if(kind==='a'){ctx.rect(x-1.2,y-r*1.4,2.4,r*2.8);ctx.rect(x-r,y-r*.9,2*r,2.4)}
    else if(kind==='m'||kind==='p'){ctx.moveTo(x,y-r*1.2);ctx.lineTo(x+r*1.2,y);ctx.lineTo(x,y+r*1.2);ctx.lineTo(x-r*1.2,y);ctx.closePath()}
    else if(kind==='f'){ctx.rect(x-r*1.2,y-r*.75,r*2.4,r*1.5)}
    else if(kind==='i'){ctx.moveTo(x,y-r);ctx.lineTo(x+r*1.1,y+r*.8);ctx.lineTo(x-r*1.1,y+r*.8);ctx.closePath()}
    else ctx.arc(x,y,r,0,7)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h,years}=view,taken=boxes,solid=strength(view.alpha),german=Number(language==='de'),{now,within}=state(view)
    campaigns.places(ctx,view,taken)
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round'
    const spread=on=>{if('letterSpacing' in ctx)ctx.letterSpacing=on?letters*.12+'px':'0px'}
    let letters
    function names(list,type,colour,font){
      letters=type
      ctx.font=`${font} ${letters}px ${serif}`;ctx.textAlign='center';spread(true)
      for(const r of list){
        if(font[0]==='6'&&(view.cover?.has(r)||view.together&&taken.named?.has(r.names[german])))continue
        vector(...r.at,globe,spot,0);place(spot,0,at)
        const [x,y,z]=at,room=r.room*size
        if(z<.1||x<0||x>w||y<0||y>h)continue
        const name=font[0]==='6'?r.names[german].toUpperCase():r.names[german],words=ctx.measureText(name).width>room?name.split(' '):[name]
        const wide=Math.max(...words.map(word=>ctx.measureText(word).width)),tall=words.length*letters*1.15
        if(wide>room)continue
        for(const shift of [0,1.2,-1.2,2.4,-2.4]){
          const top=y-tall/2+shift*letters,box=[x-wide/2,top,x+wide/2,top+tall]
          if(!free(taken,box))continue
          taken.push(box)
          words.forEach((word,i)=>write(ctx,word,x,top+(i+.5)*letters*1.15,colour,ink.halo,2.6))
          if(font[0]==='6'&&view.together)(taken.named??=new Set()).add(r.names[german])
          break
        }
      }
      spread(false)
    }
    const type=Math.min(19,9+Math.max(0,Math.log2(size/8))*2)
    if(size<420){
      ctx.globalAlpha=solid*Math.max(.6,Math.min(.95,1.7-size/200))
      names(now.realms,type,ink.state,'600')
    }
    ctx.globalAlpha=solid
    let count=0
    ctx.textAlign='left'
    function label(name,x,y,r,letters,colour,mark={}){
      const wide=ctx.measureText(name).width
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-letters*.8],[x-wide/2,y+r+letters*.8]]){
        const box=[left-2,mid-letters/2-2,left+wide+2,mid+letters/2+2]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(mark.box=box);count++
        write(ctx,name,left,mid,colour,ink.halo)
        return
      }
    }
    // Screen position, or false outside the view.
    const shown=p=>{place(vectors(p,globe),0,at);return at[2]>.05&&at[0]>4&&at[0]<w-4&&at[1]>4&&at[1]<h-4}
    function row(list){
      for(const p of list){
        // hadriansWall.js marks these forts itself.
        if(p.kind==='f'&&size>260&&covers({centre:p.points},years))continue
        if(size<steps[p.rank]||count>=140||years&&!overlaps(p.years,years)||!shown(p))continue
        const [x,y]=at,r=[3.8,3.2,2.7][p.rank],letters=[13,12,11.5][p.rank],colour=kinds[p.kind][0]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        symbol(ctx,p.kind,x,y,r)
        ctx.strokeStyle=ink.halo;ctx.lineWidth=2.6;ctx.stroke()
        ctx.fillStyle=p.kind==='t'&&p.rank?ink.halo:colour;ctx.fill()
        if(p.kind==='t'){ctx.strokeStyle=ink.text;ctx.lineWidth=1.3;ctx.stroke()}
        ctx.font=`${p.kind==='t'?p.rank?500:700:'italic 500'} ${letters}px ${serif}`
        label(p.names[german],x,y,r,letters,p.kind==='t'?ink.text:colour,mark)
      }
    }
    row(map.places.filter(p=>!p.rank))
    // Tribes, regions and clans stay between the large towns and the rest.
    if(size>40&&size<900)names(map.regions.filter(r=>within(r.years)),Math.min(15,9+Math.log2(size/40)*1.6),ink.region,'italic 500')
    ctx.textAlign='left'
    row(map.places.filter(p=>p.rank===1))
    if(size>300&&detail){
      ctx.font=`italic 600 11.5px ${serif}`
      for(const b of detail.battles)if(within([b.year,b.year])&&shown(b))label(`${b.name} (${b.year})`,at[0],at[1],0,11.5,ink.battle)
    }
    row(map.places.filter(p=>p.rank>1))
    if(size>90&&detail&&within([-800,43])){
      const r=Math.min(4,1.2+Math.log2(size/90)*.6)
      ctx.beginPath()
      const visible=[],list=spots(view,r,i=>detail.forts[i])
      for(const [i,f] of detail.forts.entries())if(shown(f)){
        const [x,y]=at
        ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7)
        list.push(x,y,i,0)
        if(f.name)visible.push([f,x,y])
      }
      ctx.globalAlpha=solid*.7;ctx.fillStyle=ink.fort;ctx.fill();ctx.globalAlpha=solid
      if(size>220){
        ctx.font=`italic 500 11px ${serif}`
        for(const [f,x,y] of visible){if(count>=140)break;label(f.name,x,y,r,11,ink.fort,town(view,f,x,y,r))}
      }
    }
    ctx.restore()
  }
  function mark(now){
    marked=now
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.period===now))
    explain()
  }
  // What the marks of the period mean.
  function explain(){
    if(!note||!marked)return
    const german=Number(language==='de'),[first,last]=marked.years,tone=(colour,name)=>{
      const span=Object.assign(document.createElement('span'),{textContent:name})
      span.style.setProperty('--tone',colour)
      return span
    }
    const extra=[
      [first<43,ink.fort,'Hillforts','Wallburgen'],[first<=1850&&last>=1726,ink.military,'Military roads','Militärstraßen']
    ].filter(e=>e[0])
    note.replaceChildren(
      ...Object.values(kinds).filter((_,i)=>map.places.some(p=>p.kind===Object.keys(kinds)[i]&&overlaps(p.years,marked.years))).map(([colour,...name])=>tone(colour,name[german])),
      ...extra.map(([,colour,...name])=>tone(colour,name[german])),
      Object.assign(document.createElement('small'),{textContent:german?'Näher heran: Straßen, Burgen, Klöster, Wallburgen und Schlachtfelder. Frühe Grenzen sind nur ungefähr.':'Zoom in for roads, castles, abbeys, hillforts and battlefields. Early borders are only approximate.'})
    )
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),army=make('div','historyPanel')
    note=make('div','campaignKey')
    buttons=map.periods.map(p=>{
      const b=make('button','',p.name[german])
      b.period=p
      b.onclick=()=>{api.setYears(p.years[0],Math.min(p.years[1],new Date().getFullYear()));api.home();draw()}
      return b
    })
    list.append(...buttons)
    host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,note,army)
    campaigns.controls(army,api)
    mark(marked??map.periods.at(-1))
  }
  // Both islands belong to this map while it knows their realms, see cover.js, and from 1286 on the Channel Islands.
  // The outline runs a little out to sea, so that nothing of a coarser map remains along the coast.
  let main
  const cover=years=>{
    const now=map&&years&&period(map.periods,years,true)
    if(now?.realms.length)return outline(now.years[0]<1286?main??=map.reach.filter(r=>r.centre[1]>49.8):map.reach)
  }
  return {load,base,places,controls,cover}
}
