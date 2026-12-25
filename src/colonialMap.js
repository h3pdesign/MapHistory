import {begin,beyond,crowded,free,tappable,read,shape,slim,strength,vectors,town,write,veil} from './vectorMap.js'
import {joinArcs} from './arcs.js'
import {campaignMap,overlaps} from './campaignMap.js'
import {SEA,rounded} from './curve.js'
import {expeditions,journey,loadExpedition} from './catalogue.js'
import {pieces,yearsOf} from './periodMap.js'
import {outline} from './cover.js'
import {language} from './i18n.js'
import {CLOSE,shore} from './shore.js'
import {trail,writeAlong} from './routeLabels.js'

// Overseas empires: possessions, posts and trade lanes that change with the timeline, below dated voyages
// and conquests. Each empire has a button to show or hide it.
//   colonialMap(draw,'expansion')
// reads public/expansion/map.json and, for the voyages, public/campaigns/expansion.json. scripts/expansion.py
// builds the first and offers fitted() and pack() to other scripts.
//   span     first and last year of the data. The map shows the last visible year, no later than this span
//   powers   {letter:[colour,English name,German name]}. The campaign file should use the same letters as sides
//   empires  letters that get a button. The others appear only as later owners of a post
//   arcs     the lines of the shapes, points in 1/1000 of a degree, each from the one before
//   shapes   [power,first year,last year,rings]. A ring is a list of arcs, ~n for arc n backwards
//   names    [English,German,longitude,latitude,power,first year,last year,width in degrees].
//            Power "" marks peoples and states that kept their own land, written in italics
//   posts    [rank 0-2,longitude,latitude,English,German,kind,[[power,first year,last year],...]].
//            Kinds: c seat of government, f fort, p port or trading post, m mission, s mine
//   lanes    [English,German,power,kind,first year,last year,line]. Kind t trade, e transport of enslaved people.
//            Longitudes beyond 180 continue across the date line
//   parts    [[folder,{letter there:letter here}],...], optional. Other maps of this kind whose content is added,
//            so that no data are stored twice. Powers without a letter here are left out
//   home     shapes of the powers themselves, optional. The view of all maps draws those other maps itself, so
//            there parts and home are left out
//   detail.json has the same shapes for close views, points in 1/10000 of a degree. They reach out to sea, and the
//            coast of src/shore.js cuts them
//   journeys [id in Discovering the World,power], optional. Drawn while at most JOURNEYS years are visible.
//            The view of all maps draws every journey itself
const ink={border:'#4a342c',text:'#33211a',people:'#4d4a6b',slave:'#3b2430',halo:'#fbf5e4'}
// Screen pixels per degree from which each class of post appears.
const steps=[3.5,9,22],serif='Georgia,"Times New Roman",serif'
// With more groups of voyages than this in view, only a chosen one is drawn.
const MOST=4,JOURNEYS=120
const t=(en,de)=>language==='de'&&de||en
// The year whose state the map shows.
export const stateYear=(years,[first,last])=>Math.max(first,Math.min(last,years?years[1]:last))
export const during=(year,[first,last])=>first<=year&&year<=last
export const holder=(owners,year)=>owners.find(([,first,last])=>during(year,[first,last]))?.[0]

// leads is a box [west,south,east,north] in which the possessions lead over the neighbours of other maps, see cover.js.
// until gives the pixels per degree from which another map draws the posts, with their sites.
export function colonialMap(draw,folder,{leads,until=Infinity}={}){
  const at=[0,0,0],hidden=new Set(),campaigns=campaignMap(draw,folder,MOST,hidden)
  const batches=new Map(),led={}
  let map,loading,note,noted,rows,fine
  // Shapes, names, posts and lanes of a file. Letters stands for the powers of another map, see parts above.
  const outlines=({arcs,shapes},unit,as,extra)=>shapes.filter(s=>as(s[0])).map(([power,first,last,rings])=>({extra,power:as(power),years:[first,last],rings:rings.map(r=>shape(joinArcs(arcs,r),unit))}))
  // The outlines of the close views, once needed.
  function refine(){
    if(fine)return
    fine=[]
    Promise.all(map.files.map(([other])=>read(other+'/detail'))).then(all=>{
      fine=all.flatMap(({arcs,shapes,home=[],homeArcs},i)=>[...outlines({arcs,shapes},10000,l=>i?map.files[i][1][l]:l,i>0),...outlines({arcs:homeArcs,shapes:home},10000,l=>l,true)])
      draw()
    }).catch(()=>{fine=null})
  }
  function content({arcs,shapes,names=[],posts=[],lanes=[]},powers,letters){
    const as=l=>letters?letters[l]:l,extra=Boolean(letters)
    return {
      shapes:outlines({arcs,shapes},1000,as,extra),
      names:names.filter(n=>!n[4]||as(n[4])).map(([en,de,lon,lat,power,first,last,wide])=>({extra,en,de,power:power&&as(power),years:[first,last],wide,points:[lon,lat]})),
      posts:posts.map(([rank,lon,lat,en,de,kind,owners])=>({extra,rank,en,de,kind,owners:owners.filter(([o])=>as(o)).map(([o,...years])=>[as(o),...years]),points:[lon,lat]})),
      lanes:lanes.filter(l=>as(l[2])).map(([en,de,power,kind,first,last,line])=>{
        const lane=rounded(shape(line,1000),SEA),[colour,...side]=powers[as(power)]
        return Object.assign(lane,{extra,en,de,power:as(power),slaves:kind==='e',years:[first,last],about:{names:[en,de],years:[first,last],kind,side,colour,points:lane.points}})
      })
    }
  }
  function load(){
    return loading??=Promise.all([read(folder+'/map'),campaigns.load()]).then(async([data])=>{
      const {powers,parts=[],home=[],homeArcs}=data,own=content(data,powers),same=Object.fromEntries(Object.keys(powers).map(l=>[l,l]))
      const others=await Promise.all(parts.map(([other])=>read(other+'/map')))
      const all=[own,content({arcs:homeArcs,shapes:home},powers,same),...others.map((part,i)=>content(part,powers,parts[i][1]))]
      map={files:[[folder],...parts],span:data.span,powers,empires:data.empires,joined:parts.length>0}
      for(const kind of ['shapes','names','posts','lanes'])map[kind]=all.flatMap(c=>c[kind])
      // Peoples and states that this map names itself are not taken from the others.
      const named=new Set(own.names.map(n=>n.en))
      map.names=map.names.filter(n=>!n.extra||n.power||!named.has(n.en))
      others.forEach((part,i)=>data.journeys.push(...part.journeys.map(([id,power])=>[id,parts[i][1][power]]).filter(j=>j[1])))
      // Without the list of journeys the map still works.
      if(data.journeys)expeditions().then(found=>{
        const powers=new Map(data.journeys)
        rows=found.filter(row=>row.page!==null&&powers.has(row.id)).map(row=>({...row,power:powers.get(row.id),years:yearsOf(row.years),about:journey(row,data.powers[powers.get(row.id)][0])}))
        draw()
      }).catch(()=>{})
    }).catch(error=>{loading=null;throw error})
  }
  // The journeys of the visible years. Their courses load when they first appear.
  function journeys({years,together,noRoutes}){
    if(noRoutes||campaigns.chosen()||together||!rows||!years||years[1]-years[0]>JOURNEYS)return []
    const found=rows.filter(r=>!hidden.has(r.power)&&overlaps(r.years,years))
    for(const row of found)if(!row.path){
      row.path=[]
      loadExpedition(row,batches).then(({path,modes})=>{
        row.path=pieces({type:'MultiLineString',coordinates:path,modes})
        draw()
      }).catch(()=>{batches.delete(row.page);row.path=null})
    }
    return found
  }
  // Trade lanes of the visible years, but of a long view, or with the lanes of several maps, only those in use at its end.
  // A chosen group of voyages has the map to itself.
  const lanes=({years,noRoutes,together},year)=>noRoutes||campaigns.chosen()?[]:map.lanes.filter(l=>!hidden.has(l.power)&&!(l.extra&&together)&&(!years||map.joined||years[1]-years[0]>60?during(year,l.years):overlaps(l.years,years)))
  function explain(year){
    if(!note||noted===year+language)return
    noted=year+language
    note.textContent=t(`Possessions and posts as they stood in ${year}. Move the timeline to follow them.`,`Besitzungen und Stützpunkte im Stand von ${year}. Die Zeitleiste zeigt andere Jahre.`)
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring}=begin(ctx,view),{years}=view,fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),year=stateYear(years,map.span)
    if(!view.together)explain(year)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    if(fade&&size>=CLOSE*.8)refine()
    const coast=fade&&fine?.length?shore(ctx,view,draw):null
    const paint=mine=>{
      for(const {power,years,rings,extra} of coast?fine:map.shapes){
        if(hidden.has(power)||!during(year,years)||extra&&view.together)continue
        const near=mine(rings).filter(seen)
        if(!near.length)continue
        ctx.beginPath()
        near.forEach(ring)
        ctx.globalAlpha=alpha*.26;ctx.fillStyle=ink.halo;ctx.fill('evenodd')
        ctx.globalAlpha=alpha*.56;ctx.fillStyle=map.powers[power][0];ctx.fill('evenodd')
        // Inland limits are only known roughly, so they are soft.
        ctx.globalAlpha=solid*.55*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
      }
    }
    // Where another map leads, it paints the land.
    const open=beyond(ctx,view)
    if(coast)coast.on(paint)
    else if(fade)paint(rings=>rings)
    open()
    const wide=Math.max(1,Math.min(2.6,.8+Math.log2(size/3)*.4)),less=slim(size,wide),width=wide*less
    for(const l of lanes(view,year)){
      if(!seen(l))continue
      tappable(view,l.about,{lines:[l]})
      ctx.beginPath()
      line(l)
      ctx.setLineDash([])
      ctx.globalAlpha=solid*.55;ctx.strokeStyle=ink.halo;ctx.lineWidth=width+1.8*less;ctx.stroke()
      ctx.globalAlpha=solid*.9;ctx.strokeStyle=map.powers[l.power][0];ctx.lineWidth=width
      ctx.setLineDash(l.slaves?[less,width*2.8]:[width*5,width*2.6]);ctx.stroke()
    }
    for(const row of journeys(view)){
      const near=(row.path||[]).filter(seen)
      if(!near.length)continue
      tappable(view,row.about,{lines:near})
      ctx.beginPath()
      for(const piece of near)line(piece)
      ctx.setLineDash([])
      ctx.globalAlpha=solid;ctx.strokeStyle=ink.halo;ctx.lineWidth=width+2.4*less;ctx.stroke()
      ctx.strokeStyle=map.powers[row.power][0];ctx.lineWidth=width+.4*less;ctx.stroke()
    }
    ctx.restore()
    campaigns.base(ctx,view)
  }
  function symbol(ctx,kind,x,y,r,colour){
    ctx.beginPath()
    if(kind==='f')ctx.rect(x-r,y-r,2*r,2*r)
    else if(kind==='s'){ctx.moveTo(x,y-r*1.35);ctx.lineTo(x+r*1.35,y);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x-r*1.35,y);ctx.closePath()}
    else if(kind==='m'){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x+r*1.3,y+r);ctx.lineTo(x-r*1.3,y+r);ctx.closePath()}
    else ctx.arc(x,y,kind==='c'?r*1.25:r,0,7)
    ctx.fillStyle=colour;ctx.fill()
    ctx.strokeStyle=kind==='c'?ink.text:ink.halo;ctx.lineWidth=kind==='c'?1.6:1.2;ctx.stroke()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,place,seen}=begin(ctx,view),{globe,w,h,years}=view,taken=boxes,year=stateYear(years,map.span)
    campaigns.places(ctx,view,taken)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function posts(low,high){
      if((view.together?size/4:size)>=until)return
      ctx.textAlign='left'
      for(const p of map.posts){
        if(p.rank<low||p.rank>high||size<steps[p.rank]||p.extra&&view.together||crowded(view,p,size))continue
        const power=holder(p.owners,year)
        // A post that passed to another power stays visible with either of its empires.
        if(!power||p.owners.every(([o])=>hidden.has(o)||!map.empires.includes(o))||hidden.has(power)||!spot(p,4))continue
        const [x,y]=at,r=[3.7,3.1,2.6][p.rank],type=[12.5,11.5,11][p.rank]
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
        symbol(ctx,p.kind,x,y,r,map.powers[power][0])
        if(named>=140)continue
        const name=t(p.en,p.de)
        ctx.font=`${p.rank?500:700} ${type}px ${serif}`
        const wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
          taken.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    function names(items,letters){
      const said=new Set()
      ctx.textAlign='center'
      for(const p of items){
        if(!during(year,p.years)||hidden.has(p.power)||!spot(p,0))continue
        if(p.extra&&view.together||said.has(p.en)||(p.power?view.cover?.parts.some(c=>c.names&&c.has(p)):view.cover?.hides(p))||view.together&&taken.named?.has(t(p.en,p.de)))continue
        const [x,y]=at,own=Boolean(p.power),name=own?t(p.en,p.de).toUpperCase():t(p.en,p.de),tall=own?letters:letters*.95
        ctx.font=`${own?600:'italic 500'} ${tall}px ${serif}`
        if('letterSpacing' in ctx)ctx.letterSpacing=tall*(own?.1:.03)+'px'
        const wide=ctx.measureText(name).width
        if(wide<=Math.max(own?40:0,p.wide*size*1.25))for(const shift of [0,-1.4,1.4,-2.8,2.8]){
          const mid=y+shift*tall,area=[x-wide/2-2,mid-tall*.6,x+wide/2+2,mid+tall*.6]
          if(!free(taken,area))continue
          taken.push(area)
          said.add(p.en)
          if(view.together)(taken.named??=new Set()).add(t(p.en,p.de))
          write(ctx,name,x,mid,own?ink.text:ink.people,ink.halo,2.6)
          break
        }
        if('letterSpacing' in ctx)ctx.letterSpacing='0px'
      }
    }
    const letters=Math.min(19,9+Math.max(0,Math.log2(size/4))*2)
    posts(0,0)
    if(size<400)names(map.names,letters)
    posts(1,1)
    ctx.textAlign='left'
    const beside=`italic 600 11.5px ${serif}`
    for(const row of journeys(view)){
      const near=(row.path||[]).filter(seen)
      if(!near.length||writeAlong(ctx,view,taken,trail(row.path,place,globe,size),row.about))continue
      ctx.font=beside
      const name=row[language],wide=ctx.measureText(name).width
      for(const part of [.5,.3,.7,.1,.9]){
        const piece=near[Math.floor(part*near.length)]
        if(!piece)break
        const v=vectors(piece,globe)
        place(v,Math.floor(v.length/6)*3,at)
        const x=at[0]+7,y=at[1]-9,area=[x-2,y-8,x+wide+2,y+8]
        if(at[2]<.05||area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
        taken.push(area)
        tappable(view,row.about,{box:area})
        write(ctx,name,x,y,map.powers[row.power][0],ink.halo,3.2)
        break
      }
    }
    if(!view.together){
      for(const l of lanes(view,year)){
        if(!seen(l)||writeAlong(ctx,view,taken,trail([l],place,globe,size),l.about,{colour:l.slaves?ink.slave:map.powers[l.power][0]})||size<=4)continue
        ctx.font=beside
        const v=vectors(l,globe),turn=place.turn?.(l),name=t(l.en,l.de),wide=ctx.measureText(name).width
        for(const part of [.5,.4,.6,.3,.7,.2,.8]){
          place(v,Math.round(part*(v.length/3-1))*3,at,turn)
          const x=at[0]+7,y=at[1]-9,area=[x-2,y-8,x+wide+2,y+8]
          // Near the edge of the globe the text would stand beside it.
          if(at[2]<.3||area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
          taken.push(area)
          tappable(view,l.about,{box:area})
          write(ctx,name,x,y,l.slaves?ink.slave:map.powers[l.power][0],ink.halo,3.2)
          break
        }
      }
    }
    posts(2,2)
    ctx.restore()
  }
  // A button for each empire, the year of the map, a key, and the groups of voyages.
  function controls(host,api){
    const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const heading=make('div',t('Empires','Reiche')),list=make('div'),key=make('div'),box=make('div')
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey'
    note=make('small');noted=''
    list.append(...map.empires.map(power=>{
      const [colour,...name]=map.powers[power],b=make('button',t(...name))
      b.style.borderLeft='5px solid '+colour
      b.setAttribute('aria-pressed',String(!hidden.has(power)))
      b.onclick=()=>{
        if(!hidden.delete(power))hidden.add(power)
        b.setAttribute('aria-pressed',String(!hidden.has(power)))
        draw()
      }
      return b
    }))
    key.append(make('small',t('● Port   ■ Fort   ◆ Mine   ▲ Mission   ╌╌ Trade   ── Journey   ····· Enslaved people','● Hafen   ■ Fort   ◆ Bergwerk   ▲ Mission   ╌╌ Handel   ── Reise   ····· Versklavte Menschen')))
    campaigns.controls(box,api)
    host.append(heading,list,note,key,...box.childNodes)
    draw()
  }
  function cover(years,size){
    if(!map||!leads)return
    const close=size>=CLOSE&&fine?.length,year=stateYear(years,map.span),shapes=(close?fine:map.shapes).filter(s=>!s.extra&&map.empires.includes(s.power)&&during(year,s.years))
    const inside=({points:[x,y]})=>x>leads[0]&&x<leads[2]&&y>leads[1]&&y<leads[3]
    // One list of rings for each state of the map, so that its outline is made once.
    const key=(close?'fine':'rough')+shapes.map(s=>s.power+s.years).join()
    return outline(led[key]??=shapes.flatMap(s=>s.rings.filter(inside)))
  }
  return {load,base,places,controls,cover}
}
