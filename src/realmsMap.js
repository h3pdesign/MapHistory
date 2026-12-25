import {begin,crowded,free,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {joinArcs} from './arcs.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {area,outline} from './cover.js'
import {fit,shore} from './shore.js'

// The states of one year with their lands and towns, below the routes of the armies of a war.
//   realmsMap(draw,'northern')
// reads public/northern/map.json, detail.json for close views and public/campaigns/northern.json.
//   tints     colours
//   states    [English name, German name, longitude, latitude, tint], in which an empty name stays unnamed
//   shapes    [state, pale, rings], points in 1/1000 of a degree (detail: 1/10000), each from the one before.
//             Pale marks land that the state lost in the war. First and last year can follow, if the
//             borders change
//   arcs      optional lines that several shapes share. Rings then are lists of their numbers, ~n for
//             line n backwards
//   periods   optional [first year, English name, German name] for a button for each set of borders
//   lands     [English name, German name, longitude, latitude] of regions, written small. A second line follows ' · '.
//             First and last year can follow, if the borders change
//   places    [rank 0-3, longitude, latitude, English name, German name, c town, f fort, p pirate haven or w wreck].
//             First and last year can follow
//   shore     optional 1: the shapes of detail.json reach out to sea, and the coast of src/shore.js cuts them
//   cover     optional rings of the area in which this map leads over the others of the same years, see cover.js. It names all lands there
//   tone      optional share of the usual strength of the colours, so that more of the ground shows
//   key       optional [tint, English name, German name] for a key to the colours
// scripts/northern.py is an example that builds these files.
// Borders that follow the timeline: map.json has, in place of states, shapes and lands,
//   stages    [year of the borders, first and last year, English name, German name]
//   usual     year of the stage shown while all of them are visible. Set with periods too, it stands for the whole time
//   own       number of the first tints that belong to the country itself. Together with other maps only its lands show
// and each stage its own files, such as 1766.json and 1766-detail.json. Then a place can end with its first
// year on the map. scripts/prussia.py is an example.
const ink={border:'#5d4034',text:'#33211a',state:'#6b2f20',land:'#4d4a6b',halo:'#fbf5e4',haven:'#1d1a20'}
// Screen pixels per degree from which each class of town appears.
const steps=[7,17,34,70]
const serif='Georgia,"Times New Roman",serif'
// The stage in which the last visible year falls.
export function stageAt(stages,usual,years){
  if(!years||years[0]<=stages[0][1]&&years[1]>=stages.at(-1)[1])return stages.find(s=>s[0]===usual)
  return stages.findLast(s=>s[1]<=years[1])||stages[0]
}
// Whether the last visible year lies after all stages. The view of all maps then leaves the land to the maps of that year.
export const over=(stages,years)=>!!years&&years[0]>stages[0][1]&&years[1]>stages.at(-1)[2]
// Set most to hide the routes while more campaigns than that are visible, see campaignMap. Without routes another
// map draws the campaigns. A theme that ends before the last stages sets first, the stage that opens in place of usual.
export function realmsMap(draw,folder,most,routes=true,first){
  const nothing=()=>{},at=[0,0,0],campaigns=routes?campaignMap(draw,folder,most):{load:nothing,base:nothing,places:nothing,controls:nothing}
  const sheets=new Map()
  let map,sheet,loading,buttons=[]
  function shapes(data,unit){
    const made=new Map()
    // A ring that stays the same for several periods is made only once.
    const ring=r=>{
      if(!data.arcs)return shape(r,unit)
      const key=r.join()
      if(!made.has(key))made.set(key,shape(joinArcs(data.arcs,r),unit))
      return made.get(key)
    }
    return data.shapes.map(([state,pale,rings,first,last])=>({state,pale,first,last,rings:rings.map(ring)}))
  }
  function unfold(data){
    const own={
      shapes:shapes(data,1000),
      states:data.states.map(([en,de,lon,lat,tint])=>({name:[en,de],tint,points:[lon,lat],reach:0})),
      lands:data.lands.map(([en,de,lon,lat,first=-Infinity,last=Infinity])=>({name:[en,de],first,last,points:[lon,lat]}))
    }
    for(const s of own.shapes)own.states[s.state].reach=Math.max(own.states[s.state].reach,...s.rings.map(r=>r.reach))
    return own
  }
  // The borders of a stage load once. Until then those before stay on the map.
  function open(year){
    if(!sheets.has(year))sheets.set(year,read(folder+'/'+year).then(data=>Object.assign(unfold(data),{file:year+'-detail'})).catch(error=>{sheets.delete(year);throw error}))
    return sheets.get(year)
  }
  // The borders of the last visible year, or the last borders of all.
  const current=(list,years)=>{
    if(!map.periods)return list
    const whole=map.usual!==undefined&&(!years||years[0]<=map.usual&&years[1]>=map.periods.at(-1).first)
    const year=whole?map.usual:Math.max(map.periods[0].first,Math.min(map.periods.at(-1).last,years?.[1]??Infinity))
    return list.filter(s=>s.first<=year&&s.last>=year)
  }
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load()]).then(async([data])=>{
      const own={
        shore:data.shore,tone:data.tone??1,cover:data.cover&&Object.assign(area(data.cover.map(r=>shape(r,1000))),{names:true}),tints:data.tints,key:data.key,stages:data.stages,usual:first??data.usual,own:data.own,
        places:data.places.map(([rank,lon,lat,en,de,kind,since=-Infinity,until=Infinity])=>({rank,name:[en,de],kind,since,until,points:[lon,lat]}))
      }
      sheet=data.stages?await open(own.usual):Object.assign(unfold(data),{file:'detail'})
      sheet.year=own.usual
      if(data.stages)own.buttons=data.stages.map(([year,first,last,...name])=>({year,first,last,name}))
      if(data.periods)own.buttons=own.periods=data.periods.map(([first,en,de],i)=>({first,last:data.periods[i+1]?.[0]-1||Math.max(...sheet.shapes.map(s=>s.last)),name:[en,de]}))
      map=own
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(own){
    if(own.wanted)return
    own.wanted=true
    read(folder+'/'+own.file).then(data=>{own.detail=shapes(data,10000);draw()}).catch(()=>{own.wanted=false})
  }
  let next
  function choose(years){
    if(!map.stages)return
    const year=stageAt(map.stages,map.usual,years)[0]
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.year===year))
    if(next===year||next===undefined&&sheet.year===year)return
    next=year
    open(year).then(own=>{
      own.year=year
      if(next!==year)return
      sheet=own
      draw()
    }).catch(()=>{if(next===year)next=undefined})
  }
  const shown=(state,view)=>!view.together||!map.own||state.tint<map.own&&!(map.stages&&over(map.stages,view.years))
  function base(screen,view){
    if(!map)return
    choose(view.years)
    const {ctx,finish}=softEdge(screen,view,folder)
    const {size,seen,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    if(size>45)refine(sheet)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const coast=map.shore&&fade?shore(ctx,view,draw):null,fine=sheet.detail&&(map.shore?coast:size>45)
    const paint=(mine,all)=>{
      for(const {state,pale,rings} of current(fine?sheet.detail:sheet.shapes,view.years)){
        const here=shown(sheet.states[state],view)
        if(!here&&!all)continue
        const near=mine(rings).filter(seen)
        if(!near.length)continue
        ctx.beginPath()
        near.forEach(ring)
        if(!here){ctx.globalAlpha=0;ctx.fill('evenodd');continue}
        ctx.globalAlpha=alpha*.3*map.tone;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
        ctx.globalAlpha=alpha*(pale?.36:.72)*map.tone;ctx.fillStyle=map.tints[sheet.states[state].tint];ctx.fill('evenodd')
        ctx.globalAlpha=solid*.55*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
      }
    }
    if(fade)fine&&coast?coast.on(paint):fine?fit(ctx,view,draw,all=>paint(rings=>rings,all)):paint(rings=>rings)
    ctx.restore()
    finish()
    campaigns.base(screen,view)
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,taken=boxes,german=Number(language==='de')
    const last=map.stages&&!first&&sheet.year===map.usual?Infinity:view.years?.[1]??Infinity
    // The last borders stand for all years.
    const from=view.years?.[0]??map.periods?.at(-1).last??-Infinity
    campaigns.places(ctx,view,taken)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function towns(low,high){
      ctx.textAlign='left'
      for(const p of map.places){
        if(p.rank<low||p.rank>high||p.since>last||p.until<from||size<steps[p.rank]||named>=160||crowded(view,p,size)||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3.2,2.6,2.2][p.rank],type=[13,12.5,12,11.5][p.rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(p.kind==='f'||p.kind==='k')ctx.rect(x-r,y-r,2*r,2*r)
        else if(p.kind==='p'){const d=r*1.5;ctx.moveTo(x,y-d);ctx.lineTo(x+d,y);ctx.lineTo(x,y+d);ctx.lineTo(x-d,y);ctx.closePath()}
        else if(p.kind==='w'){ctx.moveTo(x-r,y-r);ctx.lineTo(x+r,y+r);ctx.moveTo(x+r,y-r);ctx.lineTo(x-r,y+r)}
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=p.kind==='k'?ink.text:p.kind==='p'?ink.haven:p.rank?ink.halo:ink.state;ctx.fill()
        ctx.strokeStyle=p.rank?ink.text:ink.halo;ctx.lineWidth=1.3;ctx.stroke()
        ctx.font=`${p.rank<2?700:500} ${type}px ${serif}`
        const name=p.name[german],wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
          taken.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    // Names of states break into lines where they are wider than the state.
    function names(items,style,letters,colour,state){
      ctx.textAlign='center'
      ctx.font=`${style} ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*(state?.1:.04)+'px'
      const width=text=>ctx.measureText(text).width
      for(const p of items){
        if(!p.name[german]||view.cover?.has(p)||view.together&&taken.named?.has(p.name[german])||!spot(p,0))continue
        const [x,y]=at,room=p.reach*size*1.2,text=p.name[german]
        const rows=!state?text.split(' · '):width(text.toUpperCase())>room*.8?text.toUpperCase().split(' '):[text.toUpperCase()]
        const wide=Math.max(...rows.map(width)),tall=rows.length*letters*1.15
        if(state&&wide>room)continue
        for(const shift of [0,-1.3,1.3,-2.6,2.6]){
          const top=y+shift*letters-tall/2,area=[x-wide/2-2,top,x+wide/2+2,top+tall]
          if(!free(taken,area))continue
          taken.push(area)
          // Two maps of the same years can name the same state.
          if(view.together)(taken.named??=new Set()).add(p.name[german])
          rows.forEach((row,i)=>write(ctx,row,x,top+(i+.5)*letters*1.15,colour,ink.halo,2.5))
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    const letters=Math.min(20,8.5+Math.max(0,Math.log2(size/8))*2.4)
    const drawn=new Set(current(sheet.shapes,view.years).map(s=>s.state)),states=sheet.states.filter((s,i)=>drawn.has(i)&&shown(s,view))
    towns(0,0)
    if(size>5&&size<500)names(states,600,letters,ink.state,true)
    if(size>20&&size<400)names(current(sheet.lands,view.years),'italic 500',letters*.85,ink.land,false)
    towns(1,3)
    ctx.restore()
  }
  // One button for each set of borders, then the campaigns.
  function controls(host,api){
    if(map?.buttons){
      const german=Number(language==='de'),make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
      const heading=make('div',german?'Grenzen':'Borders'),list=make('div','')
      const yearName=n=>(n<0?-n+(german?' v. Chr.':' BCE'):n)
      heading.className='atlasHeading';list.className='campaigns'
      buttons=map.buttons.map(({year,first,last,name})=>{
        const b=make('button',yearName(first)+' · '+name[german])
        b.year=year
        b.onclick=()=>{api.setYears(first,last);api.home();draw()}
        return b
      })
      list.append(...buttons)
      host.append(heading,list)
      if(map.key){
        const key=make('div','')
        key.className='campaignKey'
        key.append(...map.key.map(([tint,...name])=>{const s=make('span',name[german]);s.style.setProperty('--tone',map.tints[tint]);return s}))
        // Which borders stand for the whole time.
        if(map.periods&&map.usual!==undefined)key.append(make('small',german?`Über die ganze Zeit: Stand ${yearName(map.usual)}`:`For the whole time: as of ${yearName(map.usual)}`))
        host.append(key)
      }
    }
    campaigns.controls(host,api)
  }
  // The country's own lands lead over other maps of these years, see cover.js.
  function cover(years,size){
    if(map?.cover)return map.cover
    if(!map?.own||map.stages&&over(map.stages,years))return
    const kept=size>45&&sheet.detail?'detail':'shapes',now=current(sheet[kept],years).filter(s=>sheet.states[s.state].tint<map.own),key=kept+now[0]?.first
    return outline((sheet.led??={})[key]??=now.flatMap(s=>s.rings))
  }
  return {load,base,places,controls,cover}
}
