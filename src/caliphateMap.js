import {aside,begin,beyond,free,tappable,read,shape,slim,strength,vector,vectors,town,write,veil} from './vectorMap.js'
import {campaignMap} from './campaignMap.js'
import {SEA,rounded} from './curve.js'
import {language} from './i18n.js'
import {outline as led} from './cover.js'
import {trail,writeAlong} from './routeLabels.js'
import {fit} from './shore.js'

// The Islamic world from 622 to 1258. Over long spans the map shows the conquests in three steps,
// otherwise the realms of the period that fills most of the visible years. scripts/caliphates.py builds the data.
const tints=['#5f9a6a','#c98a63','#b78fa6','#8fa3bf','#d6b85f','#a3a86a']
const stages=['#3f7f55','#7fae6c','#cdbb62'],neighbour='#b9ad97'
const ink={border:'#5d4034',text:'#33211a',realm:'#214d33',beside:'#6d6152',halo:'#fbf5e4',capital:'#8c2f1c',land:'#7a3f1d',sea:'#1f4e5f'}
// Screen pixels per degree from which each class of town appears.
const steps=[4.5,11,24]
const serif='Georgia,"Times New Roman",serif'

// The period for the visible years, or null for the map of the conquests.
export function period(periods,years){
  if(!years)return null
  const [from,to]=years,first=periods[0].years[0],last=periods.at(-1).years[1]
  if(to<first||from>last||to-from>200)return null
  const shared=p=>Math.min(to,p.years[1])-Math.max(from,p.years[0])
  return periods.reduce((best,p)=>shared(p)>shared(best)?p:best)
}

export function caliphateMap(draw){
  const at=[0,0,0],spot=new Float32Array(3),campaigns=campaignMap(draw,'caliphates')
  let map,detail,loading,wanted=false,trade=false,end=Infinity,marked,buttons=[]
  const outline=(rings,unit)=>rings.map(r=>shape(r,unit))
  function load(){
    return loading??=Promise.all([read('caliphates/map'),campaigns.load()]).then(([data])=>{
      map={
        periods:data.periods.map(p=>({...p,realms:p.realms.map(([en,de,lon,lat,tint,rings])=>{
          const shapes=outline(rings,1000)
          return {names:[en,de],at:[lon,lat],tint,rings:shapes,reach:Math.max(0,...shapes.map(r=>r.reach))}
        })})),
        conquests:data.conquests.map(rings=>outline(rings,1000)),
        regions:data.regions.map(([en,de,lon,lat,reach])=>({names:[en,de],at:[lon,lat],reach})),
        routes:data.routes.map(([kind,from,en,de,line])=>{
          const way=rounded(shape(line,1000),kind==='l'?undefined:SEA)
          return {names:[en,de],kind,from,line:way,about:{names:[en,de],dates:[`in use by ${from}`,`spätestens ${from} in Gebrauch`],kind:'t',colour:kind==='l'?ink.land:ink.sea,points:way.points}}
        }),
        places:data.places.map(([rank,lon,lat,en,de,from,note,merk])=>({rank,names:[en,de||en],from,notes:[note,merk],points:[lon,lat]}))
      }
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('caliphates/detail').then(data=>{
      detail={periods:data.periods.map(p=>p.map(r=>outline(r,10000))),conquests:data.conquests.map(r=>outline(r,10000))}
      draw()
    }).catch(()=>{wanted=false})
  }
  // The borders of the chosen years and the trade routes in use then.
  function state({years,noRoutes}){
    const now=period(map.periods,years)
    end=now?years[1]:Infinity
    if(marked!==now)mark(now)
    return {now,index:now?map.periods.indexOf(now):-1,routes:trade&&!noRoutes?map.routes.filter(r=>r.from<=end):[]}
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),{now,index,routes}=state(view)
    if(size>40)refine()
    const fine=size>40&&detail,near=Math.max(0,Math.log2(size/8))
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    function area(rings,colour,opacity,edge=.5){
      const shown=rings.filter(seen)
      if(!shown.length)return
      ctx.beginPath()
      shown.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*opacity;ctx.fillStyle=colour;ctx.fill('evenodd')
      ctx.globalAlpha=solid*edge*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
    }
    // Around the conquests stand the neighbours of 740.
    const shown=now||map.periods[2],i=now?index:2,lands=beside=>shown.realms.forEach((r,n)=>{
      if((r.tint===9)!==beside)return
      area(fine?detail.periods[i][n]:r.rings,r.tint===9?neighbour:tints[r.tint],r.tint===9?.3:.56,r.tint===9?.3:.6)
    })
    fit(ctx,view,draw,()=>{
      aside(ctx,view,()=>lands(true))
      const open=beyond(ctx,view)
      if(now)lands(false)
      if(!now)map.conquests.forEach((rings,n)=>area(fine?detail.conquests[n]:rings,stages[n],.6))
      open()
    })
    const lines=routes.filter(r=>seen(r.line)),wide=Math.min(3.2,1.5+near*.35),less=slim(size,wide),width=wide*less
    for(const r of lines)tappable(view,r.about,{lines:[r.line]})
    if(lines.length){
      const path=list=>{ctx.beginPath();for(const r of list)line(r.line)}
      ctx.globalAlpha=solid*.75;ctx.strokeStyle=ink.halo;ctx.lineWidth=width+2.4*less
      path(lines);ctx.stroke()
      for(const [kind,dash] of [['l',[]],['s',[7,5]]]){
        ctx.globalAlpha=solid*.95;ctx.strokeStyle=kind==='l'?ink.land:ink.sea;ctx.lineWidth=width;ctx.setLineDash(dash.map(d=>d*less))
        path(lines.filter(r=>r.kind===kind));ctx.stroke()
      }
      ctx.setLineDash([])
    }
    ctx.restore()
    if(!trade)campaigns.base(ctx,view)
  }
  // Each trade route is named beside its line, at the first place that is free.
  function routeNames(ctx,place,view,taken,routes,size){
    const {w,h,globe}=view,type=Math.min(13.5,11+Math.max(0,Math.log2(size/12))),german=Number(language==='de')
    ctx.textAlign='left'
    for(const r of routes){
      if(writeAlong(ctx,view,taken,trail([r.line],place,globe,size),r.about,{halo:ink.halo,type:10.5}))continue
      ctx.font=`italic 700 ${type}px ${serif}`
      const v=vectors(r.line,globe),count=v.length/3,name=r.names[german],wide=ctx.measureText(name).width
      search:for(const part of [.5,.4,.6,.3,.7,.2,.8,.1,.9]){
        place(v,Math.round(part*(count-1))*3,at)
        if(at[2]<.05)continue
        const [x,y]=at
        for(const [left,mid] of [[x+9,y],[x-9-wide,y],[x-wide/2,y-type*1.1],[x-wide/2,y+type*1.1]]){
          const box=[left-2,mid-type*.6,left+wide+2,mid+type*.6]
          if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
          taken.push(box)
          tappable(view,r.about,{box})
          write(ctx,name,left,mid,r.kind==='l'?ink.land:ink.sea,ink.halo,3.4)
          break search
        }
      }
    }
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,solid=strength(view.alpha),taken=boxes,{now,routes}=state(view),german=Number(language==='de')
    if(!trade)campaigns.places(ctx,view,taken)
    ctx.save()
    ctx.textBaseline='middle';ctx.lineJoin='round'
    function names(list,letters,colour,spread){
      ctx.font=`600 ${letters}px ${serif}`;ctx.textAlign='center'
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.12+'px'
      for(const r of list){
        if(!r.names[0]||(r.tint===9?view.cover?.hides(r):view.cover?.has(r)))continue
        vector(...r.at,globe,spot,0);place(spot,0,at)
        const [x,y,z]=at,room=r.reach*size*spread
        if(z<.1||x<0||x>w||y<0||y>h)continue
        const name=r.names[german].toUpperCase(),words=ctx.measureText(name).width>room?name.split(' '):[name]
        const wide=Math.max(...words.map(word=>ctx.measureText(word).width)),tall=words.length*letters*1.15
        if(wide>room)continue
        for(const shift of [0,1.2,-1.2,2.4,-2.4]){
          const top=y-tall/2+shift*letters,box=[x-wide/2,top,x+wide/2,top+tall]
          if(!free(taken,box))continue
          taken.push(box)
          words.forEach((word,i)=>write(ctx,word,x,top+(i+.5)*letters*1.15,colour,ink.halo,2.6))
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    const letters=Math.min(20,9+Math.max(0,Math.log2(size/8))*2.2),shown=(now||map.periods[2]).realms
    ctx.globalAlpha=solid*Math.max(.5,Math.min(.95,1.7-size/130))
    if(now)names(shown.filter(r=>r.tint!==9),letters,ink.realm,1)
    else names(map.regions,letters*.95,ink.realm,1.3)
    ctx.globalAlpha=solid
    routeNames(ctx,place,view,taken,routes,size)
    let named=0
    for(const p of map.places){
      if(size<steps[p.rank])break
      if(p.from>end)continue
      place(vectors(p,globe),0,at)
      const [x,y,z]=at,r=[3.8,3,2.4][p.rank]*(size>60?1.2:1),type=[13,12,11.5][p.rank]
      if(z<.05||x<4||x>w-4||y<4||y>h-4)continue
      const mark=town(view,p,x,y,r)
      if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      ctx.beginPath();ctx.arc(x,y,r,0,7)
      ctx.fillStyle=p.rank?ink.halo:ink.capital;ctx.fill()
      ctx.strokeStyle=p.rank?ink.text:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
      if(named>=160)continue
      const name=p.names[german],note=size>36?p.notes[german]:''
      ctx.textAlign='left'
      ctx.font=`italic ${type-1.5}px ${serif}`
      const second=note?ctx.measureText(note).width:0
      ctx.font=`${p.rank>1?500:700} ${type}px ${serif}`
      const wide=Math.max(ctx.measureText(name).width,second),low=note?type+5:type/2+2
      for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-low-1],[x-wide/2,y+r+type*.8]]){
        const box=[left-2,mid-type/2-2,left+wide+2,mid+low]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(taken,box))continue
        taken.push(mark.box=box);named++
        write(ctx,name,left,mid,ink.text,ink.halo)
        if(note){ctx.font=`italic ${type-1.5}px ${serif}`;write(ctx,note,left,mid+type,ink.realm,ink.halo)}
        break
      }
    }
    ctx.globalAlpha=solid*.85
    names(shown.filter(r=>r.tint===9),letters*.85,ink.beside,1)
    ctx.restore()
  }
  function mark(now){
    marked=now
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.period===now))
  }
  // Buttons for the periods and the trade routes, above those of the campaigns.
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,text='',css='')=>Object.assign(document.createElement(tag),{textContent:text,className:css})
    const list=make('div','','campaigns'),key=make('div','','campaignKey'),roads=make('div','','campaigns'),army=make('div','','mapControls'),toggle=make('button',german?'Handelswege':'Trade routes')
    buttons=[null,...map.periods].map(p=>{
      const b=make('button',p?`${p.years.join('–')} ${p.name[german]}`:german?'Eroberungen bis 750':'Conquests to 750')
      b.period=p
      b.onclick=()=>{
        api.setYears(...p?.years??[])
        api.home()
        draw()
      }
      return b
    })
    mark(marked??null)
    list.append(...buttons)
    const colours=[[stages[0],'to 633','bis 633'],[stages[1],'to 655','bis 655'],[stages[2],'to 740','bis 740']]
    key.append(...colours.map(([tone,...name])=>{const s=make('span',name[german]);s.style.setProperty('--tone',tone);return s}))
    key.append(make('small',german?'Farben der Eroberungen. Grenzen in Wüsten sind nur ungefähr.':'Colours of the conquests. Borders in deserts are only approximate.'))
    function show(on){
      trade=on
      toggle.setAttribute('aria-pressed',String(on))
      army.hidden=on
      legend.hidden=!on
    }
    const legend=make('div','','campaignKey')
    legend.append(make('small',german?'━━ Über Land   ╍╍ Zur See. Der Verlauf zwischen den Stationen ist ungefähr.':'━━ By land   ╍╍ By sea. The course between the stations is approximate.'))
    toggle.onclick=()=>{
      show(!trade)
      if(trade)api.showRoutes()
      // Before 690 there are no routes to show, so the map moves on to the time when all are in use.
      if(trade&&!map.routes.some(r=>r.from<=end))api.setYears(...map.periods[5].years)
      draw()
    }
    roads.append(toggle)
    show(trade)
    host.append(make('div',german?'Zeitabschnitte':'Periods','atlasHeading'),list,key,make('div',german?'Handel':'Trade','atlasHeading'),roads,legend,army)
    campaigns.controls(army,api)
  }
  // The caliphs' lands lead over other maps of these years, see cover.js.
  function cover(years,size){
    const now=map&&period(map.periods,years),kept=size>40&&detail?'fine':'rough'
    if(now)return led((now.led??={})[kept]??=now.realms.flatMap((r,n)=>r.tint===9?[]:kept==='fine'?detail.periods[map.periods.indexOf(now)][n]:r.rings))
  }
  return {load,base,places,controls,cover,neighbours:true}
}
