import {begin,course,free,tappable,read,shape,slim,strength,vectors,town,write} from './vectorMap.js'
import {shore} from './shore.js'
import {expeditions,journey,loadExpedition} from './catalogue.js'
import {pieces,yearsOf} from './periodMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'
import {iceShelves,tones} from './iceShelves.js'

// The Arctic and Antarctica: sea ice, peoples, stations, territorial claims, the drift of the magnetic
// pole and the routes of the expeditions. scripts/polar.py builds the data. The routes are those of
// Discovering the World, so a journey added there needs only its id in the groups below.
const serif='Georgia,"Times New Roman",serif'
const ink={sea:'#2c5f7c',land:'#4d4a6b',people:'#8a3b22',shelf:'#3c6d88',ice:'#3a6f92',text:'#33211a',halo:'#fbf8ef',claim:'#6b4a7d',pole:'#7a3f8f'}
const marks={r:'#1f6f8b',w:'#8c5a2b',t:'#33211a',d:'#1f6f8b',m:'#5b3f7a'}
const hues=['#b0391e','#1e6a9c','#2f7d4f','#8a3f94','#b0750f','#0f7f86','#a02c5a','#4a55a8','#6d6a1f','#7c4a2d']
const dashes={land:[9,5],polar:[9,5],port:[1,4],river:[6,3,1,3],air:[2,5]}
// Screen pixels per degree from which names and places of each rank appear.
const steps=[3.4,9,24,60,150]
// The glaciers of Svalbard, about as they are today, and the screen pixels per degree from which they show.
const ICE=40
export const groups={
  arctic:[
    ['Northwest Passage','Nordwestpassage',1576,1944,'frobisher hudson baffin parry ross-boothia franklin rae mcclure gjoa st-roch'],
    ['Northeast Passage','Nordostpassage',1553,1925,'willoughby barentsz dezhnev vega jeannette toll vilkitsky maud'],
    ['Greenland and the Inuit','Grönland und die Inuit',980,1931,'viking-erik vinland qitdlarssuaq greenland peary-greenland rasmussen wegener'],
    ['Towards the North Pole','Zum Nordpol',1827,1969,'parry-pole payer nares greely nansen fram sverdrup cagni henson herbert'],
    ['Aircraft and drifting ice','Luftfahrt und Eisdrift',1893,2020,'fram andree karluk n25 norge wilkins-arctic italia papanin nautilus mosaic']
  ],
  antarctica:[
    ['Around the ice','Rund um das Eis',1772,1843,'resolution bellingshausen weddell biscoe durville wilkes ross-antarctic'],
    ['First winters','Erste Überwinterungen',1897,1912,'belgica borchgrevink scott-discovery drygalski nordenskjold scotia charcot charcot-2 filchner'],
    ['Towards the South Pole','Zum Südpol',1901,1917,'scott-discovery nimrod mawson-magnetic amundsen scott shirase mawson shackleton ross-sea'],
    ['Aircraft and crossings','Luftfahrt und Durchquerungen',1928,1997,'wilkins-antarctic byrd ellsworth fuchs arnesen ousland']
  ]
}
const short={'viking-erik':['Erik the Red','Erik der Rote'],vinland:['Vinland','Vinland'],'ross-antarctic':['J. C. Ross','J. C. Ross'],'ross-boothia':['John Ross','John Ross'],belgica:['Gerlache','Gerlache'],greenland:['Nansen','Nansen'],jeannette:['De Long','De Long'],nautilus:['Nautilus','Nautilus'],mosaic:['MOSAiC','MOSAiC']}
const svalbard=course([[10,76.4],[29,80.9]])
const during=([first,last],[from,to])=>(!first||first<=to)&&(!last||last>=from)

export function polarMap(which){
  return draw=>{
    const at=[0,0,0],pole=which==='arctic'?90:-90,circle=[],shelves=which==='antarctica'?iceShelves(draw):null
    let glaciers,map,loading,rows=null,routes=new Map(),pick=null,buttons=[],list=null,box,api
    for(let w=-180;w<180;w+=15)circle.push(course(Array.from({length:6},(_,i)=>[w+i*3,pole*.739])))
    function load(){
      return loading??=read(which+'/map').then(data=>{
        const lines=list=>list.map(r=>shape(r,data.unit||100))
        map={
          ice:Object.fromEntries(Object.entries(data.ice).map(([month,[fill,edge,whole=[]]])=>[month,{fill:lines(fill),edge:lines(edge),whole:lines(whole)}])),
          track:pieces({type:'MultiLineString',coordinates:[data.track.map(([,lon,lat])=>[lon,lat])],modes:[{start:0,mode:'sea'}]}),
          years:data.track.filter(([year])=>[1900,1950,2000,2025].includes(year)).map(([year,...points])=>({year,points})),
          labels:data.labels.map(([kind,rank,lon,lat,first,last,...names])=>({kind,rank,span:[first,last],names,points:[lon,lat]})).sort((a,b)=>a.rank-b.rank),
          places:data.places.map(([kind,rank,lon,lat,first,last,...names])=>({kind,rank,span:[first,last],names,points:[lon,lat]})).sort((a,b)=>a.rank-b.rank),
          claims:data.claims.map(([west,east,year,lat,...names])=>{
            const wide=Array.from({length:Math.ceil((east-west)/3)+1},(_,i)=>Math.min(east,west+i*3)),turned=west>=160?-360:0
            return {year,names,points:[(west+east)/2+turned,lat],arc:course(wide.map(lon=>[lon+turned,lat])),sides:[west,east].map(lon=>course(Array.from({length:7},(_,i)=>[lon+turned,-90+(lat+90)*i/6])))}
          })
        }
      }).catch(error=>{loading=null;throw error})
    }
    const era=view=>view.years||[1500,2030]
    // Routes load when the map is first drawn on its own. The view of all regions draws them itself.
    function journeys(){
      if(rows)return
      rows=[]
      expeditions().then(async found=>{
        const wanted=[...new Set(groups[which].flatMap(g=>g[4].split(' ')))],batches=new Map()
        rows=wanted.map(id=>found.find(row=>row.id===id)).filter(Boolean).map(row=>({...row,span:yearsOf(row.years)})).sort((a,b)=>a.year-b.year)
        rows.forEach(row=>{row.about=journey(row,colour(row))})
        entries()
        const core=rows.some(row=>row.page===null)?read('atlas-core'):null
        await Promise.all(rows.map(async row=>{
          const geometry=row.page===null?(await core)[row.id]:await loadExpedition(row,batches).then(({path,modes})=>({type:'MultiLineString',coordinates:path,modes}))
          routes.set(row.id,pieces(geometry))
          draw()
        }))
      }).catch(()=>{rows=null})
    }
    const chosen=()=>pick===null?null:groups[which][pick][4].split(' ')
    function visible(years){
      const ids=chosen()
      return (rows||[]).filter(row=>routes.has(row.id)&&(ids?ids.includes(row.id):during(row.span,years)))
    }
    const colour=row=>hues[rows.indexOf(row)%hues.length]
    function base(ctx,view){
      if(!map)return
      const {size,seen,line,ring}=begin(ctx,view),solid=strength(view.alpha),years=era(view)
      ctx.save()
      ctx.lineJoin=ctx.lineCap='round'
      if(which==='arctic'&&size>ICE&&seen(svalbard)){
        glaciers??=(read('arctic/svalbard').then(rings=>{glaciers=rings.map(r=>shape(r,10000));draw()}).catch(()=>{glaciers=null}),[])
        ctx.beginPath()
        for(const item of glaciers)if(seen(item))ring(item)
        ctx.globalAlpha=view.alpha*.5*Math.min(1,(size-ICE)/30);ctx.fillStyle='#e3f1f8';ctx.fill('evenodd')
        ctx.globalAlpha*=1.4;ctx.strokeStyle='#7fa9bf';ctx.lineWidth=.8;ctx.stroke()
      }
      if(!view.together){
        const coast=which==='arctic'&&shore(ctx,view,draw)
        // Median edge of the ice from 1981 to 2010: the larger area at the end of winter, the smaller of summer.
        const [winter,summer]=which==='arctic'?[3,9]:[9,3]
        for(const [month,tone] of [[winter,.34],[summer,.42]]){
          const {fill,whole}=map.ice[month],paint=()=>{
            ctx.beginPath()
            for(const item of coast?whole:fill)if(seen(item))ring(item)
            ctx.globalAlpha=view.alpha*tone;ctx.fillStyle='#eef7fb';ctx.fill('evenodd')
          }
          if(coast)coast.off(paint)
          else paint()
          ctx.beginPath()
          for(const item of map.ice[month].edge)if(seen(item))line(item)
          ctx.globalAlpha=solid*.8;ctx.strokeStyle=month===winter?'#4f8fb0':'#2c6a8c';ctx.lineWidth=1.1
          ctx.setLineDash(month===winter?[5,4]:[]);ctx.stroke()
        }
      }
      if(!view.together)shelves?.base(ctx,view,years)
      ctx.globalAlpha=solid*.6;ctx.strokeStyle='#7b6a4b';ctx.lineWidth=1;ctx.setLineDash([2,5])
      ctx.beginPath()
      for(const item of circle)if(seen(item))line(item)
      ctx.stroke()
      if(!view.together){
        ctx.globalAlpha=solid;ctx.setLineDash([]);ctx.strokeStyle=ink.claim
        for(const claim of map.claims)if(claim.year<=years[1]){
          ctx.globalAlpha=solid*.85;ctx.lineWidth=3;ctx.beginPath();line(claim.arc);ctx.stroke()
          ctx.globalAlpha=solid*.3;ctx.lineWidth=.8;ctx.beginPath();claim.sides.forEach(side=>line(side));ctx.stroke()
        }
        ctx.globalAlpha=solid*.75;ctx.strokeStyle=ink.pole;ctx.lineWidth=2;ctx.setLineDash([1,4])
        ctx.beginPath()
        if(years[1]>=1900)for(const item of map.track)if(seen(item))line(item)
        ctx.stroke()
        if(!view.noRoutes)journeys()
        const shown=view.noRoutes?[]:visible(years),many=shown.length>8,less=slim(size,many?1.5:2)
        ctx.globalAlpha=solid*(many?.8:1)
        for(const row of shown){
          const modes=new Map()
          // Far from the pole many voyages at once would only hide the map.
          for(const item of routes.get(row.id))if(seen(item)&&(!many||item.centre[1]*Math.sign(pole)>48)){
            if(!modes.has(item.mode))modes.set(item.mode,[])
            modes.get(item.mode).push(item)
          }
          tappable(view,row.about,{lines:[...modes.values()].flat()})
          for(const [mode,items] of modes){
            ctx.beginPath()
            for(const item of items)line(item)
            ctx.setLineDash([]);ctx.strokeStyle=many?'#fbf8ef80':ink.halo;ctx.lineWidth=(many?2.6:4)*less;ctx.stroke()
            ctx.setLineDash((dashes[mode]||[]).map(d=>d*less));ctx.strokeStyle=colour(row);ctx.lineWidth=(many?1.5:2)*less;ctx.stroke()
          }
        }
      }
      ctx.restore()
    }
    function places(ctx,view,taken=[]){
      if(!map)return
      const {size,place,seen}=begin(ctx,view),{globe,w,h}=view,years=era(view),german=Number(language==='de')
      const spot=(p,edge)=>{
        place(vectors(p,globe),0,at)
        return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
      }
      const fits=area=>area[0]>2&&area[2]<w-2&&area[1]>2&&area[3]<h-2&&free(taken,area)
      ctx.save()
      ctx.globalAlpha=strength(view.alpha)
      ctx.textBaseline='middle';ctx.lineJoin='round'
      if(!view.together){
        ctx.textAlign='left'
        if(!view.noRoutes)for(const row of visible(years)){
          const near=routes.get(row.id).filter(item=>Math.abs(item.centre[1])>58&&item.centre[1]*pole>0&&seen(item))
          const leader=short[row.id]?.[german]||row.people.split(' · ')[0].split(' ').at(-1),text=leader+' '+row.year
          if(!near.length||writeAlong(ctx,view,taken,trail(routes.get(row.id),place,globe,size),row.about,{text,colour:colour(row),halo:ink.halo,type:10.5}))continue
          ctx.font=`italic 600 12px ${serif}`
          const wide=ctx.measureText(text).width
          for(const part of [.6,.4,.75,.25,.9,.1]){
            const item=near[Math.floor(part*near.length)]
            if(!item)break
            const v=vectors(item,globe)
            place(v,Math.floor(v.length/6)*3,at)
            const x=at[0]+7,y=at[1]-8,area=[x-2,y-8,x+wide+2,y+8]
            if(at[2]<.05||!fits(area))continue
            taken.push(area)
            tappable(view,row.about,{box:area})
            write(ctx,text,x,y,colour(row),ink.halo)
            break
          }
        }
        ctx.textAlign='center';ctx.font=`600 11px ${serif}`
        for(const claim of map.claims)if(claim.year<=years[1]&&size>4&&spot(claim,4)){
          const text=claim.names[german]+' '+claim.year,wide=ctx.measureText(text).width,area=[at[0]-wide/2-2,at[1]-17,at[0]+wide/2+2,at[1]-3]
          if(!fits(area))continue
          taken.push(area);write(ctx,text,at[0],at[1]-10,ink.claim,ink.halo,2.5)
        }
        for(const p of map.years)if(size>5&&years[1]>=1900&&spot(p,4)){
          const [x,y]=at,text=p.year===2025?(german?'Magnetpol ':'Magnetic pole ')+p.year:String(p.year)
          ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fillStyle=ink.pole;ctx.fill()
          ctx.textAlign='left'
          const area=[x+4,y-7,x+8+ctx.measureText(text).width,y+7]
          if(fits(area)){taken.push(area);write(ctx,text,x+6,y,ink.pole,ink.halo,2.5)}
        }
      }
      function names(kinds,rank,style,letters,colour,upper){
        ctx.textAlign='center';ctx.font=`${style} ${letters}px ${serif}`
        if('letterSpacing' in ctx)ctx.letterSpacing=letters*(upper?.12:.04)+'px'
        for(const p of map.labels){
          if(!kinds.includes(p.kind)||p.rank!==rank||size<steps[rank]||!during(p.span,years)||!spot(p,0))continue
          const [x,y]=at,text=upper?p.names[german].toUpperCase():p.names[german],wide=ctx.measureText(text).width
          for(const shift of [0,-1.3,1.3,-2.6,2.6]){
            const mid=y+shift*letters,area=[x-wide/2-2,mid-letters*.6,x+wide/2+2,mid+letters*.6]
            if(!fits(area))continue
            taken.push(area);write(ctx,text,x,mid,colour,ink.halo,2.5)
            break
          }
        }
        if('letterSpacing' in ctx)ctx.letterSpacing='0px'
      }
      function towns(rank){
        ctx.textAlign='left'
        for(const p of map.places){
          if(p.rank!==rank||size<steps[rank]*1.6||!during(p.span,years)||!spot(p,4))continue
          const [x,y]=at,r=rank?2.8:3.4
          const mark=town(view,p,x,y,r)
          if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
          mark.drawn=true
          taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
          ctx.beginPath()
          if(p.kind==='t')ctx.arc(x,y,r,0,7)
          else if(p.kind==='w')ctx.rect(x-r,y-r,2*r,2*r)
          else if(p.kind==='m'){ctx.moveTo(x,y-r-1);ctx.lineTo(x+r+1,y);ctx.lineTo(x,y+r+1);ctx.lineTo(x-r-1,y);ctx.closePath()}
          else{ctx.moveTo(x,y-r-1);ctx.lineTo(x+r+1,y+r);ctx.lineTo(x-r-1,y+r);ctx.closePath()}
          ctx.fillStyle=marks[p.kind];ctx.fill();ctx.strokeStyle=ink.halo;ctx.lineWidth=1.2;ctx.stroke()
          const type=rank?11.5:12.5
          ctx.font=`${rank?500:650} ${type}px ${serif}`
          const text=p.names[german],[first,last]=p.span
          const dated=size>45&&first?text+' · '+(last?first+'–'+last:(german?'seit ':'since ')+first):text,wide=ctx.measureText(dated).width
          for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
            const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
            if(!fits(area))continue
            taken.push(mark.box=area);write(ctx,dated,left,mid,marks[p.kind],ink.halo)
            break
          }
        }
      }
      if(!view.together)shelves?.places(ctx,view,years,taken)
      const letters=Math.min(19,10+Math.max(0,Math.log2(size/6))*1.9)
      for(let rank=0;rank<steps.length&&size>=steps[rank];rank++){
        const type=Math.max(10.5,letters*(1-.1*rank))
        names(['people'],rank,'italic 600',type,ink.people)
        towns(rank)
        names(['land'],rank,'600',type*.95,ink.land,!rank)
        names(['sea'],rank,'italic 500',type,ink.sea)
        if(view.together||!shelves?.on())names(['shelf'],rank,'italic 500',type*.9,ink.shelf)
        names(['ice'],rank,'italic 500',type*.9,ink.ice)
      }
      ctx.restore()
    }
    const t=(en,de)=>language==='de'?de:en
    const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    // The journeys of the chosen group, each a way into Discovering the World.
    function entries(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',(i||null)===(pick===null?null:pick+1)))
      if(!list||!rows)return
      const ids=chosen()
      list.replaceChildren(...rows.filter(row=>ids?.includes(row.id)).map(row=>{
        const link=make('a',row.year+' · '+row[language]),tone=make('span')
        link.href='#forster?route='+row.id
        tone.append(link);tone.style.setProperty('--tone',colour(row))
        return tone
      }))
      list.hidden=!ids
    }
    function choose(i){
      pick=i
      entries()
      if(i===null)api.setYears(...home)
      else{api.showRoutes();api.setYears(groups[which][i][2],groups[which][i][3])}
      draw()
    }
    const home=which==='arctic'?[1550,2026]:[1772,2026]
    function controls(host,given){
      box=host;api=given
      const heading=make('div',t('Expeditions','Expeditionen')),bar=make('div'),key=make('div'),note=make('small')
      heading.className='atlasHeading';bar.className='campaigns';key.className='campaignKey'
      list=make('div');list.className='campaignKey polarTrips'
      buttons=[t('All','Alle'),...groups[which].map(g=>t(g[0],g[1]))].map((text,i)=>{
        const b=make('button',text)
        b.onclick=()=>choose(i?i-1:null)
        return b
      })
      bar.append(...buttons)
      for(const [text,tone] of [[t('People','Volk'),ink.people],[t('Research station','Forschungsstation'),marks.r],[t('Whaling, hut','Walfang, Hütte'),marks.w],...(which==='arctic'?[[t('Mine','Bergwerk'),marks.m]]:[]),
        [t('Magnetic pole','Magnetpol'),ink.pole],...(which==='arctic'?[]:[[t('Territorial claim','Gebietsanspruch'),ink.claim]])]){
        const span=make('span',text);span.style.setProperty('--tone',tone);key.append(span)
      }
      note.textContent=which==='arctic'?t('Sea ice: median edge 1981–2010, dashed in March, solid in September. Earlier ice reached farther.','Meereis: mittlerer Rand 1981–2010, gestrichelt im März, durchgezogen im September. Früher reichte das Eis weiter.')
        :t('Sea ice: median edge 1981–2010, dashed in September, solid in March. The claims are frozen by the Antarctic Treaty.','Meereis: mittlerer Rand 1981–2010, gestrichelt im September, durchgezogen im März. Die Ansprüche ruhen durch den Antarktisvertrag.')
      key.append(note)
      host.replaceChildren(...shelves?ice():[],heading,bar,list,key)
      entries()
    }
    // The switch of the ice shelves with its own key.
    function ice(){
      const label=make('label'),input=make('input'),key=make('div'),note=make('small',t('Outlines from satellite pictures of the last decades. Red: broke off since 1997 and had not grown back by March 2021. Tap a name for its size.','Umrisse nach Satellitenbildern der letzten Jahrzehnte. Rot: seit 1997 abgebrochen und bis März 2021 nicht nachgewachsen. Ein Tipp auf einen Namen zeigt die Größe.'))
      input.type='checkbox';input.id='iceShelves';input.checked=shelves.on()
      label.append(input,make('span',t('Ice shelves','Schelfeis')))
      key.className='campaignKey';key.hidden=!input.checked
      for(const [text,tone] of [[t('Floating ice','Schwimmendes Eis'),tones.shelf],[t('Front to the sea','Front zum Meer'),tones.front],[t('Lifts off the ground','Löst sich vom Grund'),tones.ground],[t('Broken off','Abgebrochen'),tones.lost]]){
        const span=make('span',text);span.style.setProperty('--tone',tone);key.append(span)
      }
      key.append(note)
      input.onchange=()=>{key.hidden=!input.checked;shelves.toggle(input.checked)}
      return [label,key]
    }
    return {load,base,places,controls,shows:()=>shelves?.on()}
  }
}
