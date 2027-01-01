import {SEA,rounded} from './curve.js'
import {language} from './i18n.js'
import {writeAlong} from './routeLabels.js'
import {reached,trackOf} from './voyages.js'
import {shipSize,shipStyle} from './shipSize.js'
import {drawSprite,drawWake,navyOf,singleShip} from './shipSprites.js'
import {drawSquadrons,restOf} from './squadrons.js'
import {SHIP,drawShip,keel,sailingIn} from './ships.js'
import {begin,free,tappable,read,shape,slim,strength,vectors,write} from './vectorMap.js'

// Routes of armies and fleets, drawn over the relief or over another drawn map.
// scripts/campaigns.py describes the data in data/campaigns.
//   const map=campaignMap(draw,'napoleon')
// Call map.base last in the base of another map and map.places first in its places, with the
// same boxes, so that names below keep clear. map.controls offers one button for each campaign.
const halo='#fbf5e4'
const dashes={r:[9,6],s:[2,6],l:[14,5]}
// A route that a saga tells, on land and at sea.
const TOLD=[11,4,2.5,4]
// The width of a route where few share the map, before slim() of vectorMap.js.
const broad=size=>Math.max(1.6,Math.min(4.6,1.1+Math.log2(size/5)*.75))
export const overlaps=(a,b)=>a[0]<=b[1]&&a[1]>=b[0]

// Gives routes that share a stretch their own lanes, so that neither hides the other.
export function lanes(routes){
  const done=[]
  return routes.map(points=>{
    const stops=[],parts=new Set()
    for(let i=0;i<points.length;i+=2)stops.push(points[i].toFixed(3)+','+points[i+1].toFixed(3))
    stops.slice(1).forEach((stop,i)=>parts.add([stops[i],stop].sort().join(' ')))
    const used=done.filter(d=>[...parts].some(part=>d.parts.has(part))).map(d=>d.lane)
    let lane=0
    while(used.includes(lane))lane++
    done.push({parts,lane})
    return lane
  })
}

// Marks routes that an earlier campaign of the same file has too, such as a voyage in a war and in the life of
// its captain. They show only when their own campaign is chosen. Shared campaigns can be hidden, so they do not count.
export function twins(campaigns){
  const known=new Set()
  for(const {routes} of campaigns.filter(c=>!c.shared))for(const r of routes){
    const key=[r.side,r.kind,r.years,r.names,r.dates,r.points].join('|')
    r.twin=known.has(key)
    known.add(key)
  }
}

// How far lanes of their own may move ships off their course, in degrees. Farther out they would sail over land.
const ASIDE=.01

// Whether a ship is on her way at a time, not waiting.
const under=({keys},time)=>keys.some(([minutes,way],i)=>i&&time>keys[i-1][0]&&time<minutes&&way-keys[i-1][1]>1e-6)

// The part of a line from where it first comes near the map to where it leaves it for good, and how long the line is before it.
export function cropped(trace,w,h,by=40){
  const near=i=>{const [a,b]=trace[i],[c,d]=trace[i+1];return Math.max(a,c)>-by&&Math.min(a,c)<w+by&&Math.max(b,d)>-by&&Math.min(b,d)<h+by}
  let first=0,last=trace.length-2,before=0
  while(first<=last&&!near(first)){before+=Math.hypot(trace[first+1][0]-trace[first][0],trace[first+1][1]-trace[first][1]);first++}
  while(last>first&&!near(last))last--
  return [first>last?[]:trace.slice(first,last+2),before]
}

const VOYAGES=100
// Minutes for which the cross of a lost squadron stays.
const LOST=45*1440
// From how many pixels per degree each route shows while many campaigns share the map. The longest advance
// of each campaign comes first, then the others, retreats last. A route waits until there is room between
// those before it: each cell of two degrees holds one line for every 22 pixels of its width. In a war at home
// voyages come after the marches and wait for a closer view.
export function room(campaigns,home){
  const cells=new Map(),need=new Map()
  const long=({points:p})=>{let sum=0;for(let i=2;i<p.length;i+=2)sum+=Math.hypot((p[i]-p[i-2])*Math.cos(p[i+1]*Math.PI/180),p[i+1]-p[i-1]);return sum}
  const ranked=campaigns.flatMap(routes=>routes.map(r=>({r,long:long(r),back:Number(r.kind==='r'||!!home&&r.kind==='s')}))
    .sort((a,b)=>a.back-b.back||b.long-a.long).map((item,rank)=>({...item,rank})))
  for(const {r,rank} of ranked.sort((a,b)=>a.rank-b.rank||b.long-a.long)){
    const touched=new Set(),p=r.points
    for(let i=0;i<p.length;i+=2){
      const row=Math.floor(p[i+1]/2)
      touched.add(row*1000+Math.floor(p[i]*Math.cos((row*2+1)*Math.PI/180)/2))
    }
    let before=0
    for(const cell of touched){const n=cells.get(cell)||0;before+=n;cells.set(cell,n+1)}
    // Front lines and the main route of a campaign always show.
    need.set(r,rank&&r.kind!=='f'?Math.max(home&&r.kind==='s'?VOYAGES:0,before/touched.size*11):0)
  }
  return need
}

// Set most to leave the map clear while more campaigns than that are visible and none is chosen. Those in lead stay.
// Sides in the set hidden are left out. With view.noRoutes only front lines remain,
// view.noFronts leaves them to the map.
export function campaignMap(draw,file,most=Infinity,hidden=new Set(),lead=[],home=false){
  let data,loading,focus=null,mark=()=>{},crowd=''
  // The minutes of a campaign that plays by day and hour, otherwise null.
  let clock=null
  const at=[0,0,0]
  function load(){
    return loading??=read('campaigns/'+file).then(({sides,campaigns,title,short,told,unit=1000})=>{
      data={title,sides,short,told,campaigns:campaigns.map(c=>{
        const courses=c.routes.map(r=>shape(r.at(-1),unit)),lane=lanes(courses.map(r=>r.points)),most=Math.max(1,...lane)
        return {...c,routes:c.routes.map(([side,kind,years,en,de,when,wann],n)=>{
          const item=rounded(courses[n],kind==='s'?SEA:undefined)
          const about={names:[en,de],dates:[when,wann],years,colour:sides[side][0],kind,side:sides[side].slice(1),campaign:c.name,told,stops:[file,c.id,n],points:courses[n].points}
          return Object.assign(item,{places:courses[n].points,about,side,kind,years,lane:lane[n],most,colour:sides[side][0],names:[en,de],dates:[when,wann]})
        })}
      })}
      twins(data.campaigns)
    }).catch(error=>{loading=null;throw error})
  }
  // A chosen campaign stays alone on the map until the visible years change.
  function settle(years){
    if(focus&&years&&focus.span&&(years[0]!==focus.span[0]||years[1]!==focus.span[1]))pick(null)
  }
  // Campaigns shared from another file, or told again in detail by one, already show with that file when several maps are together.
  function visible(years,together){
    settle(years)
    if(focus)return [focus.campaign]
    const all=data.campaigns.filter(c=>!c.squadrons&&!(together&&(c.shared||c.again))&&(!years||overlaps(c.years,years)))
    return all.length>most?all.filter(c=>lead.includes(c.id)):all
  }
  function pick(next){
    focus=next
    clock=null
    mark()
  }
  const routes=(campaigns,{years,noRoutes,noFronts})=>campaigns.flatMap(c=>c.routes).filter(r=>(r.kind==='f'?!noFronts:!noRoutes)&&!hidden.has(r.side)&&(focus||!r.twin&&(!years||overlaps(r.years,years))))
  // Loads the times of a campaign once and gives each of its ships a track.
  async function voyage(campaign){
    if(!campaign.days)return null
    const [stem,id]=campaign.days,entry=(await read('days/'+stem))[id]
    for(const [n,[times,lost]] of Object.entries(entry.routes)){
      const r=campaign.routes[n]
      r.track??=trackOf(r.places,r.points,times)
      r.lost=lost
      if(entry.ships?.[n])r.crew={count:entry.ships[n][0],ships:entry.ships[n][1]}
    }
    return entry
  }
  // How far a ship has come. One whose next voyage has begun leaves the end of the last, and aircraft go home.
  function passed(r){
    if(clock===null||!r.track)return Infinity
    const end=r.track.keys.at(-1)[0]
    // Squadrons leave the map once nothing more is known of them, and a cross marks for some weeks where one was lost.
    if(r.crew)r.gone=clock>end+(r.lost?LOST:0)
    else if(clock>end&&(r.kind==='l'||focus.campaign.routes.some(o=>o!==r&&o.track&&o.names[0]===r.names[0]&&o.track.keys[0][0]>=end&&o.track.keys[0][0]<=clock)))r.gone=true
    else r.gone=false
    return reached(r.track,clock)
  }
  function base(ctx,view){
    // The roads lie below the armies.
    view.roads?.(ctx,true)
    if(!data)return
    const {size,seen,place}=begin(ctx,view),campaigns=visible(view.years,view.together),solid=strength(view.alpha)
    const calm=campaigns.length>3,shown=routes(campaigns,view),full=broad(size)
    // Many campaigns together: fine lines and few routes from afar, stronger lines and all routes close up.
    const near=Math.max(0,Math.min(1,(size-20)/60)),fine=Math.max(1.2,Math.min(1.6,size/14)),wide=calm?fine+(full*.72-fine)*near:full,less=slim(size,wide),width=wide*less
    if(calm){
      const key=campaigns.map(c=>c.id)+'|'+view.years+'|'+!!view.noRoutes+'|'+[...hidden]
      if(key!==crowd){
        crowd=key
        const need=room(campaigns.map(c=>c.routes.filter(r=>shown.includes(r))),home)
        for(const r of shown)r.need=need.get(r)
      }
    }
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    for(const r of shown){
      r.trace=r.ship=null
      const open=!calm||!r.need?1:Math.min(1,(size/r.need-1)*6)
      if(open<=0||!seen(r))continue
      const until=passed(r)
      if(until===null||r.crew&&r.gone)continue
      const v=vectors(r,view.globe),turn=place.turn?.(r),trace=[],aside=r.lane*Math.min(width*1.4,r.kind==='s'?ASIDE*size/r.most:Infinity)
      for(let i=0;i<v.length;i+=3){
        place(v,i,at,turn)
        const spot=at[2]>0&&[at[0]+aside,at[1]+aside]
        // The ship is on its way from the last point to this one.
        if(i/3>until){
          const before=trace.at(-1),part=until-(i/3-1)
          if(spot&&before)trace.push(before.map((from,k)=>from+(spot[k]-from)*part))
          break
        }
        if(spot)trace.push(spot)
        else if(trace.length)break
      }
      if(until<Infinity&&!r.gone){
        r.ship=trace.at(-1)
        // Its bow points where it sails. On a course due north or south it stays as it was.
        const back=trace.findLast(p=>Math.abs(p[0]-r.ship[0])>3)
        if(back){r.left=back[0]>r.ship[0];r.way=[r.ship[0]-back[0],r.ship[1]-back[1]]}
        r.sailing=under(r.track,clock)
      }
      if(trace.length<2)continue
      r.trace=trace
      tappable(view,r.about,{trace})
      const [ex,ey]=trace.at(-1)
      let bx,by
      // The arrowhead points along the last stretch of the line.
      for(let i=trace.length-2;i>=0;i--){[bx,by]=trace[i];if(Math.hypot(ex-bx,ey-by)>width*3.2)break}
      const long=Math.hypot(ex-bx,ey-by)||1,ux=(ex-bx)/long,uy=(ey-by)/long,head=Math.max(5,wide*2.6)*less,arrow=r.kind!=='f'&&until===Infinity
      // Close to a city most of a route lies far outside the map, where drawing it would only take time.
      const [line,before]=view.plan?cropped(trace,view.w,view.h):[trace,0],ends=arrow&&line.at(-1)===trace.at(-1)
      if(!line.length)continue
      const path=ctx=>{
        ctx.beginPath()
        line.forEach(([x,y],i)=>{
          if(ends&&i&&(x-ex)*ux+(y-ey)*uy>-head*.8&&Math.hypot(x-ex,y-ey)<head)return
          i?ctx.lineTo(x,y):ctx.moveTo(x,y)
        })
        if(ends)ctx.lineTo(ex-ux*head*.8,ey-uy*head*.8)
      }
      const tip=(ctx,grow)=>{
        const h=head+grow,b=head*.56+grow
        ctx.beginPath()
        ctx.moveTo(ex+ux*grow,ey+uy*grow)
        ctx.lineTo(ex-ux*h-uy*b,ey-uy*h+ux*b);ctx.lineTo(ex-ux*h+uy*b,ey-uy*h-ux*b)
        ctx.closePath();ctx.fill()
      }
      const paint=(ctx,by)=>{
        ctx.globalAlpha=by*solid*open*(calm?.75+.05*near:.95)
        ctx.strokeStyle=ctx.fillStyle=halo;ctx.lineWidth=width+(calm?1.3+.2*near:2.4)*less;ctx.setLineDash([])
        path(ctx);ctx.stroke()
        if(ends)tip(ctx,1.3*less)
        ctx.globalAlpha=by*solid*open*.95
        ctx.strokeStyle=ctx.fillStyle=r.colour;ctx.lineWidth=width;ctx.setLineDash(((data.told?TOLD:dashes[r.kind])||[]).map(d=>d*less));ctx.lineDashOffset=before
        path(ctx);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
        if(ends)tip(ctx,0)
      }
      paint(ctx,1)
      // The ground of a city plan hides the route, so it shows faintly over the plan again.
      if(view.plan)view.over?.push(ctx=>{ctx.lineJoin=ctx.lineCap='round';paint(ctx,.35)})
    }
    ctx.restore()
  }
  // Whole squadrons, where they are at the hour of the player, otherwise where they lay longest in the visible years.
  function squadrons(ctx,view,boxes,campaign){
    if(!campaign.routes[0].crew){
      campaign.coming??=voyage(campaign).then(draw).catch(error=>{campaign.coming=null;console.error(error)})
      return
    }
    const {size,place}=begin(ctx,view),fleet=[]
    for(const r of campaign.routes){
      if(!r.crew||hidden.has(r.side)||clock===null&&view.years&&!overlaps(r.years,view.years))continue
      const until=clock===null?reached(r.track,restOf(r.track)):passed(r)
      if(until===null||clock!==null&&r.gone)continue
      const v=vectors(r,view.globe),turn=place.turn?.(r),spot=i=>{place(v,i*3,at,turn);return at[2]>0?[at[0],at[1]]:null}
      const first=Math.floor(until),a=spot(first),b=spot(Math.min(v.length/3-1,first+1))
      if(!a||!b)continue
      r.ship=a.map((from,k)=>from+(b[k]-from)*(until-first))
      const far=p=>p&&Math.hypot(p[0]-r.ship[0],p[1]-r.ship[1])>3
      // Her bow points along the way she came, or before the start where she will go.
      let i=first
      while(i>=0&&!far(spot(i)))i--
      if(i>=0)r.way=spot(i).map((from,k)=>r.ship[k]-from)
      else{
        i=first+1
        while(i<v.length/3&&!far(spot(i)))i++
        r.way=i<v.length/3?spot(i).map((to,k)=>to-r.ship[k]):[1,0]
      }
      r.sailing=clock!==null&&under(r.track,clock)
      r.sunk=clock!==null&&r.lost&&clock>=r.track.keys.at(-1)[0]
      fleet.push(r)
    }
    drawSquadrons(ctx,view,fleet,boxes,{size,navy:r=>navyOf(data.sides[r.side][1],campaign.years[0]),redraw:draw})
  }
  // The ships of a campaign that plays, with their names. A cross marks one that is lost.
  // Each stands above its place on the course, unless another ship is already there. Then its place alone is marked.
  function ships(ctx,shown,boxes,{w,h,projection,dpr=devicePixelRatio||1}){
    const scale=projection.scale(),german=Number(language==='de'),wide=(w<600?46:58)*shipSize(scale),tall=wide*SHIP[1]/SHIP[0],drawn=[],sunk=r=>r.lost&&clock>=r.track.keys.at(-1)[0]
    for(const r of shown)boxes.push([r.ship[0]-7,r.ship[1]-7,r.ship[0]+7,r.ship[1]+7])
    for(const r of shown){
      const name=sailingIn(r.names[0]),[x,y]=r.ship
      r.above=0
      r.model=shipStyle()==='solid'?singleShip(r.names[0]):null
      if(r.model&&!sunk(r)){
        const long=(w<600?120:165)*shipSize(scale)*r.model.size,box=[x-long*.3,y-long*.14,x+long*.3,y+long*.12]
        if(!free(drawn,box)){r.model=null;continue}
        drawn.push(box)
        r.model.wide=long
        continue
      }
      r.model=null
      if(!name||r.lost&&clock>=r.track.keys.at(-1)[0])continue
      const [,v]=keel(name),box=[x-wide*.46,y-tall*Math.min(v,.95),x+wide*.46,y-6]
      if(!free(drawn,box))continue
      drawn.push(box)
      r.above=tall*.7
    }
    boxes.push(...drawn)
    ctx.textBaseline='middle';ctx.textAlign='left'
    ctx.font='700 12.5px Georgia,"Times New Roman",serif'
    for(const r of shown){
      const [x,y]=r.ship
      ctx.beginPath()
      if(sunk(r)){
        ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y+5);ctx.moveTo(x+5,y-5);ctx.lineTo(x-5,y+5)
        ctx.strokeStyle=halo;ctx.lineWidth=6;ctx.stroke()
        ctx.strokeStyle=r.colour;ctx.lineWidth=3;ctx.stroke()
      }else if(r.model){
        if(r.sailing)drawWake(ctx,x,y,r.model.wide,r.way||[1,0])
        drawSprite(ctx,r.model.key,x,y,r.model.wide,r.way||[1,0],draw)
      }else{
        ctx.arc(x,y,r.above?3.4:5,0,7)
        ctx.fillStyle=r.colour;ctx.fill()
        ctx.strokeStyle=halo;ctx.lineWidth=2;ctx.stroke()
        if(r.above)drawShip(ctx,sailingIn(r.names[0]),x,y,wide,r.left,dpr)
      }
      const name=r.names[german],long=ctx.measureText(name).width
      const beside=r.model?[[x-long/2,y+r.model.wide*.2+9],[x-long/2,y-r.model.wide*.26-9],[x+r.model.wide*.42+4,y],[x-r.model.wide*.42-4-long,y]]:[]
      for(const [left,mid] of [...beside,[x+10,y],[x-10-long,y],[x-long/2,y+15],[x-long/2,y-15-r.above],[x+10,y-13],[x+10,y+13],[x-10-long,y-13],[x-10-long,y+13],[x+34,y-20],[x-34-long,y-20],[x+14,y+27],[x+14,y-27-r.above],[x-14-long,y+27],[x-14-long,y-27-r.above]]){
        const box=[left-2,mid-7,left+long+2,mid+7]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))continue
        boxes.push(box)
        write(ctx,name,left,mid,r.colour,halo,3.4)
        break
      }
    }
  }
  // Names and dates of the routes, along their lines where there is room, otherwise beside them. Adds the space they use to boxes.
  function places(ctx,view,boxes=[]){
    if(!data)return
    const campaigns=visible(view.years,view.together),{size}=begin(ctx,view),{w,h}=view,german=Number(language==='de')
    const far=!focus&&campaigns.length>3&&size<45,gap=2+broad(size)*slim(size,broad(size))/2
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.lineJoin='round'
    const type=size<14?11:12.5
    // The main route of each campaign chooses its place first.
    const all=routes(campaigns,view)
    const fleets=focus?focus.campaign.squadrons&&focus.campaign:!view.together&&!view.noRoutes&&!view.plan&&data.campaigns.find(c=>c.squadrons===true)
    if(fleets)squadrons(ctx,view,boxes,fleets)
    else if(clock!==null)ships(ctx,all.filter(r=>r.ship),boxes,view)
    const shown=all.filter(r=>r.trace&&(clock===null||!r.track)).sort((a,b)=>(a.need||0)-(b.need||0))
    for(const r of shown){
      const trace=r.trace
      // From afar only what fits along the lines.
      if(r.need>size||writeAlong(ctx,view,boxes,trace,r.about,{short:data.short,halo,gap,type:far?10:10.5})||far)continue
      ctx.textBaseline='middle';ctx.textAlign='left'
      const name=r.names[german],when=r.dates[german]
      ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`
      const second=ctx.measureText(when).width
      ctx.font=`700 ${type}px Georgia,"Times New Roman",serif`
      const wide=Math.max(ctx.measureText(name).width,second)
      let x=0,y=0
      const spot=[.5,.38,.62,.25,.78,.12,.92].some(part=>{
        const [px,py]=trace[Math.round(part*(trace.length-1))]
        return [[px+9,py],[px-9-wide,py],[px-wide/2,py-type*2.1],[px-wide/2,py+type*1.2]].some(([left,mid])=>{
          const box=[left-3,mid-type*.7,left+wide+3,mid+type*1.75]
          if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2||!free(boxes,box))return false
          boxes.push(box);x=left;y=mid
          tappable(view,r.about,{box})
          return true
        })
      })
      if(!spot)continue
      write(ctx,name,x,y,r.colour,halo,3.4)
      ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`
      write(ctx,when,x,y+type*1.1,'#33211a',halo,3)
    }
    ctx.restore()
  }
  // One button for each campaign and a key to the colours. only lists the ids to offer. guests are pairs of
  // another campaignMap and its ids, for a map that shows both, see romanMap.js. It must call settle() of all.
  function controls(host,api,{only,guests=[]}={}){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const list=make('div'),key=make('div'),heading=make('div',data.title?.[german]||(german?'Feldzüge':'Campaigns'))
    heading.className='atlasHeading';list.className='campaigns';key.className='campaignKey routeKey'
    const team=[self,...guests.map(([map])=>map)]
    const offers=[[self,only],...guests].flatMap(([map,ids])=>map.campaigns(ids).map(campaign=>[campaign,map]))
    if(guests.length)offers.sort((a,b)=>a[0].years[0]-b[0].years[0])
    const buttons=[[null],...offers].map(([campaign,owner])=>{
      const b=make('button',campaign?campaign.name[german]:german?'Alle':'All')
      b.campaign=campaign
      b.onclick=()=>{
        for(const map of team)map.pick(null)
        const span=campaign?api.setYears(...campaign.years):api.setYears()
        if(campaign){api.showRoutes();owner.pick({campaign,span});api.camera(...campaign.view)}
        else api.home()
        draw()
        // Its times arrive a moment later. By then the person may have chosen something else.
        if(campaign?.days&&api.playDays)owner.voyage(campaign).then(entry=>{
          if(owner.focused(campaign))api.playDays({name:campaign.name,days:campaign.days,squadrons:!!campaign.squadrons,...entry,show:owner.tick,leave:()=>owner.tick(null)})
        }).catch(error=>console.error(error))
      }
      return b
    })
    mark=()=>{
      const chosen=team.map(map=>map.chosen()).find(Boolean)||null
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.campaign===chosen))
    }
    for(const [map] of guests)map.follow(mark)
    mark()
    list.append(...buttons)
    api.playable?.(file,id=>buttons.find(b=>b.campaign?.days?.join()===file+','+id)?.click())
    api.playable?.('journey',id=>buttons.find(b=>b.campaign?.id===id)?.click())
    const sides=offers.flatMap(([c,map])=>map.sides(c)).filter(([,name],i,all)=>all.findIndex(s=>s[1]===name)===i)
    key.append(...sides.map(([colour,...name])=>{const s=make('span',name[german]);s.style.setProperty('--tone',colour);return s}))
    const kinds=new Set(offers.flatMap(([c])=>c.routes.map(r=>r.kind)))
    key.append(make('small',[['a','━▶ Advance','━▶ Vormarsch'],['r','╍▶ Retreat','╍▶ Rückzug'],['j','━▶ Journey or trade','━▶ Reise oder Handel'],['d','━▶ Deportation','━▶ Deportation'],['s','┈▶ By sea','┈▶ Zur See'],['l','━ ━▶ By air','━ ━▶ Aus der Luft'],['f','━━ Front','━━ Front']].filter(k=>kinds.has(k[0])).map(k=>k[1+german]).join('   ')))
    if(offers.length>3)key.append(make('small',german?'Näher heran erscheinen weitere Routen.':'Zoom in to see more routes.'))
    host.append(heading,list,key)
  }
  const self={
    load,base,places,controls,settle,pick,voyage,
    tick(minutes){self.clock(minutes);draw()},
    // Sets the clock for a caller that draws by itself, see fleetsPreview.js.
    clock(minutes){clock=focus?minutes:null},
    focused:campaign=>focus?.campaign===campaign,
    chosen:()=>focus?.campaign,
    follow:run=>{mark=run},
    sides:campaign=>campaign.routes.map(r=>data.sides[r.side]),
    campaigns:ids=>data.campaigns.filter(c=>!ids||ids.includes(c.id))
  }
  return self
}
