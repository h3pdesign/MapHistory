import {read,screenPoint} from './vectorMap.js'
import {sprites} from './moon/sprites.js'
import {language} from './i18n.js'
import {openLink} from './links.js'

// The Moon beside the globe of the history section, while its switch is on: its near side with the landing places of
// the visible years, the ways there from the launch sites, and small rockets that fly them. Sizes and distances are
// not to scale. Both sheets lie over the map, so that the map itself is not drawn again while the rockets move.
const t=(en,de)=>language==='de'?de:en
const rad=Math.PI/180,FLIGHT=9000,PAUSE=1700,MOST=4
const tones={walk:'#ffcf4a',round:'#ffcf4a',rover:'#8fe0a0',sample:'#ffa06b',lander:'#8fd3ff',probe:'#d8c4ff',crash:'#ff8f86'}
const yearOf=m=>+(m.b||m.a).slice(0,4)
const ease=u=>u*u*(3-2*u)
/** The flights to the Moon in these years, the ones with people first. */
export const flightsOf=(missions,years)=>missions.filter(m=>tones[m.g]&&(!years||yearOf(m)>=years[0]&&yearOf(m)<=years[1])).sort((a,b)=>Number(!!b.crew)-Number(!!a.crew)||a.a.localeCompare(b.a))
/** Where a place on the Moon stands on its disc, as x to the right, y down and z toward the viewer. */
export function onDisc([lon,lat],turn=0){
  const a=(lon-turn)*rad,b=lat*rad
  return [Math.cos(b)*Math.sin(a),-Math.sin(b),Math.cos(b)*Math.cos(a)]
}
/** The way from a launch site to the Moon on the screen, as the four points of a curve. */
export function way(from,middle,to,moon,r,i=0){
  const dx=from[0]-middle[0],dy=from[1]-middle[1],out=Math.hypot(dx,dy)||1,far=Math.hypot(moon[0]-from[0],moon[1]-from[1])
  const side=[(to[0]-moon[0])/r,(to[1]-moon[1])/r],lift=Math.min(far*.3,190)*(1+i%7*.13)
  return [from,[from[0]+dx/out*lift*.7+(moon[0]-from[0])*.2,from[1]+dy/out*lift*.7-lift*.6],[to[0]+side[0]*r*1.6+(from[0]-moon[0])*.18,to[1]+side[1]*r*1.6-lift*.3],to]
}
const along=([a,b,c,d],u)=>{const v=1-u;return [0,1].map(k=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k])}

/** host is the map, open() tells whether the section is still there. follow(view) runs with every picture of the map. */
export function skyMoon(host){
  const make=(tag,name='')=>Object.assign(document.createElement(tag),{className:name})
  const label=make('label'),input=make('input'),name=make('span'),note=make('small','moonNoteLine')
  input.type='checkbox'
  label.append(input,name)
  const sky=make('canvas','skyWays'),disc=make('canvas','skyMoon'),tag=make('button','skyName'),still=matchMedia('(prefers-reduced-motion:reduce)')
  sky.setAttribute('aria-hidden','true')
  tag.type='button'
  for(const part of [sky,disc,tag])part.hidden=true
  let on=null,wanted=false,data,photo,pictures,view=null,moon=null,flights=[],key='',turn=0,face='',frame=0,air=[],next=0,then=0,spots=[],set=false
  const active=()=>on??wanted
  const load=()=>data??=(async()=>{
    const picture=new Image()
    picture.src='./moon/moon-small.webp'
    const [found]=await Promise.all([read('moon/missions'),picture.decode()])
    const sheet=make('canvas');sheet.width=picture.width;sheet.height=picture.height
    const c=sheet.getContext('2d',{willReadFrequently:true});c.drawImage(picture,0,0)
    photo=c.getImageData(0,0,sheet.width,sheet.height)
    data=found
    pictures=sprites()
    wake()
  })().catch(()=>{data=null})
  // The Moon seen from the front, turned by `turn` degrees and lit from the left.
  function paint(){
    const dpr=Math.min(2,devicePixelRatio||1),n=Math.round(moon.r*2*dpr),now=[n,turn].join()
    if(now===face)return
    face=now
    disc.width=disc.height=n
    const c=disc.getContext('2d'),out=c.createImageData(n,n),{width:W,height:H,data:from}=photo
    for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
      const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1,q=u*u+v*v
      if(q>1)continue
      const z=Math.sqrt(1-q),lon=Math.atan2(u,z)/rad+turn,lat=-Math.asin(v)/rad
      const i=((Math.floor(((lon/360+.5)%1+1)%1*W)+W)%W+Math.min(H-1,Math.floor((.5-lat/180)*H))*W)*4,light=.35+.8*Math.max(0,-.45*u-.35*v+.82*z)
      for(let a=0;a<3;a++)out.data[k+a]=from[i+a]*light*1.12
      out.data[k+3]=255*Math.min(1,(1-Math.sqrt(q))*n/2)
    }
    c.putImageData(out,0,0)
  }
  // The card of an event takes the corner on a wide screen, so the Moon moves aside.
  const beside=()=>view.w>=900&&!!host.querySelector('.eventCard:not([hidden])')
  // Beside the globe if there is room, else in the corner.
  function settle(){
    const {w,h}=view,small=Math.min(w,h)
    const slender=w<700,r=Math.round(Math.max(30,Math.min(92,small*(slender?.085:.105)))),x=w-r-(slender?12:34)-(beside()?372:0),y=(slender?12:86)+r
    moon={x,y,r}
    disc.style.cssText=`left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px`
    tag.style.cssText=`left:${x}px;top:${y+r+5}px`
    tag.hidden=slender
    tag.textContent=t('The Moon','Der Mond')
    tag.title=t('Open the section on the Moon','Den Bereich zum Mond öffnen')
    disc.title=t('Drag to turn, tap a point to open a flight','Ziehen zum Drehen, Punkt antippen für einen Flug')
  }
  const placeOf=m=>{
    const p=m.at&&onDisc(m.at,turn)
    // What flies past or around, and what lies on the side turned away, ends at the edge.
    if(!p||p[2]<.02){
      const k=p?1/(Math.hypot(p[0],p[1])||1):1,[x,y]=p?[p[0]*k,p[1]*k]:[-.75,-.66]
      return [moon.x+x*moon.r*(p?1:1.14),moon.y+y*moon.r*(p?1:1.14)]
    }
    return [moon.x+p[0]*moon.r,moon.y+p[1]*moon.r]
  }
  function route(m,i){
    const scale=view.projection.scale(),[cx,cy]=view.projection.translate(),middle=view.globe?[cx,cy]:[view.w/2,view.h*1.4]
    let [x,y,front]=screenPoint(data.pads[m.pad].at,view)
    // A launch site behind the globe sends its rockets over the edge.
    if(view.globe&&front<0){const d=Math.hypot(x-cx,y-cy)||1;x=cx+(x-cx)/d*scale;y=cy+(y-cy)/d*scale}
    if(x<-60||y<-60||x>view.w+60||y>view.h+60)return null
    return way([x,y],middle,placeOf(m),[moon.x,moon.y],moon.r,i)
  }
  function draw(now){
    const dpr=Math.min(2,devicePixelRatio||1),{w,h}=view,wide=Math.round(w*dpr),high=Math.round(h*dpr)
    if(sky.width!==wide||sky.height!==high){sky.width=wide;sky.height=high}
    const c=sky.getContext('2d')
    c.setTransform(dpr,0,0,dpr,0,0)
    c.clearRect(0,0,w,h)
    c.lineCap='round'
    const routes=view.noRoutes?[]:flights.map(route),busy=flights.length>14?.4:.7
    // Of many flights only those with people keep their line. The others show theirs while they fly.
    const crowd=flights.length>14
    routes.forEach((r,i)=>{
      if(!r||crowd&&!flights[i].crew)return
      c.beginPath();c.moveTo(...r[0]);c.bezierCurveTo(...r[1],...r[2],...r[3])
      c.globalAlpha=busy;c.strokeStyle='#0a1c24';c.lineWidth=2.4;c.stroke()
      c.strokeStyle=tones[flights[i].g];c.lineWidth=1.1;c.stroke()
    })
    c.globalAlpha=1
    spots=flights.filter(m=>m.at).map(m=>({m,p:onDisc(m.at,turn)})).filter(s=>s.p[2]>.02).map(({m,p})=>({m,x:moon.x+p[0]*moon.r,y:moon.y+p[1]*moon.r}))
    fly(c,now,routes)
  }
  // The points go onto the sheet of the disc, which lies above the ways.
  function points(){
    paint()
    const dpr=disc.width/(moon.r*2),c=disc.getContext('2d')
    c.setTransform(dpr,0,0,dpr,0,0)
    for(const {m,x,y} of spots){
      c.beginPath();c.arc(x-moon.x+moon.r,y-moon.y+moon.r,m.crew?2.9:2.1,0,7)
      c.fillStyle='#10242c';c.lineWidth=1.8;c.strokeStyle='#10242cc0';c.stroke()
      c.fillStyle=tones[m.g];c.fill()
    }
    c.setTransform(1,0,0,1,0,0)
  }
  function fly(c,now,routes){
    if(still.matches||!routes.some(Boolean)){air=[];return}
    if(now>then){
      then=now+PAUSE
      // The next flight in turn whose launch site is in view.
      for(let k=0;k<flights.length&&air.length<MOST;k++){
        const i=next++%flights.length
        if(routes[i]&&!air.some(a=>a.m===flights[i])){air.push({m:flights[i],from:now});break}
      }
    }
    air=air.filter(a=>now-a.from<FLIGHT&&flights.includes(a.m))
    for(const a of air){
      const r=routes[flights.indexOf(a.m)]
      if(!r)continue
      const time=(now-a.from)/FLIGHT,u=time<.3?ease(time/.3)*.22+time*.1:.25+ease((time-.3)/.7)*.75,[x,y]=along(r,Math.min(1,u)),[x2,y2]=along(r,Math.min(1,u+.012)),[x1,y1]=along(r,Math.max(0,u-.012))
      const seen=Math.min(1,time*14,(1-time)*9),rising=u<.32,craft=pictures?.(rising?'rocket':'craft',rising?a.m.rocket:a.m.craft)
      // The trail grows behind the rocket.
      c.beginPath()
      for(let k=0;k<=24;k++){const p=along(r,u*k/24);k?c.lineTo(...p):c.moveTo(...p)}
      c.globalAlpha=seen*.95;c.strokeStyle=tones[a.m.g];c.lineWidth=1.9;c.stroke()
      if(!craft)continue
      const size=(rising?74:42)*Math.min(1,.75+moon.r/300)*(1-.35*Math.max(0,(u-.75)/.25)),turnTo=Math.atan2(y2-y1,x2-x1)+Math.PI/2
      c.save()
      c.translate(x,y);c.rotate(turnTo)
      if(rising){
        const long=size*(.34+.07*Math.sin(now/31)),glow=c.createLinearGradient(0,size*.42,0,size*.42+long)
        glow.addColorStop(0,'#fff6c8');glow.addColorStop(.35,'#ffb347d0');glow.addColorStop(1,'#ff6a2a00')
        c.globalAlpha=seen*(1-u/.34);c.fillStyle=glow
        c.beginPath();c.moveTo(-size*.055,size*.43);c.quadraticCurveTo(0,size*.43+long*2,size*.055,size*.43);c.fill()
        c.globalAlpha=seen
      }
      // Near the Moon the craft turns its engine forward to brake.
      else c.rotate(Math.PI*ease(Math.max(0,Math.min(1,(u-.72)/.14))))
      c.drawImage(craft,-size/2,-size/2,size,size)
      c.restore()
    }
    c.globalAlpha=1
  }
  function run(now){
    frame=0
    if(!view||disc.hidden||!host.closest('dialog')?.open)return
    draw(now)
    if(!still.matches&&!view.noRoutes&&flights.length)frame=requestAnimationFrame(run)
  }
  const wake=()=>{refresh();if(!frame)frame=requestAnimationFrame(run)}
  function refresh(){
    if(!view||!data?.missions||!photo)return
    const here=active()&&view.years?.[1]>=1959&&(on||flightsOf(data.missions,view.years).length>0)
    sky.hidden=disc.hidden=!here
    if(!here){tag.hidden=true;return}
    const now=[view.w,view.h,view.years,language].join(),aside=beside()
    if(now===key&&aside!==set){set=aside;settle();face=''}
    if(now!==key){
      set=aside
      key=now
      if(!disc.isConnected)host.append(sky,disc,tag)
      flights=flightsOf(data.missions,view.years);air=[];next=0;then=0
      settle()
      spots=[]
      face=''
    }
    draw(performance.now());points()
  }
  let held=null
  disc.onpointerdown=e=>{held={x:e.clientX,turn,moved:false};disc.setPointerCapture(e.pointerId);e.stopPropagation()}
  disc.onpointermove=e=>{
    if(!held)return
    e.stopPropagation()
    if(Math.abs(e.clientX-held.x)>4)held.moved=true
    if(held.moved){turn=held.turn-(e.clientX-held.x)/moon.r*57;face='';wake()}
  }
  disc.onpointerup=e=>{
    e.stopPropagation()
    if(!held)return
    const {moved}=held,box=disc.getBoundingClientRect(),x=e.clientX-box.left-moon.r+moon.x,y=e.clientY-box.top-moon.r+moon.y
    held=null
    if(moved)return
    const near=spots.map(s=>({m:s.m,d:Math.hypot(s.x-x,s.y-y)})).sort((a,b)=>a.d-b.d)[0]
    openLink(near&&near.d<14?'#moon?mission='+near.m.id:'#moon')
  }
  disc.onpointercancel=()=>{held=null}
  tag.onclick=()=>openLink('#moon')
  let change=()=>{}
  input.onchange=()=>{on=input.checked;show();change()}
  function show(years=show.years,own=wanted){
    show.years=years;wanted=own
    label.hidden=!years||years[1]<1959
    input.checked=active()
    note.hidden=label.hidden||!active()
    name.textContent=t('Moon with flights','Mond mit Flügen')
    note.textContent=t('The Moon beside the globe, not to scale. Drag it to turn it, tap a point to open the flight.','Der Mond neben dem Globus, nicht maßstäblich. Ziehen dreht ihn, ein Punkt öffnet den Flug.')
  }
  show(null)
  return {label,note,show,
    onchange(run){change=run},
    follow(next){
      view=next
      if(!active()||!next.years||next.years[1]<1959){for(const part of [sky,disc,tag])part.hidden=true;return}
      if(data?.missions){if(!frame)frame=requestAnimationFrame(now=>{refresh();run(now)});else refresh()}
      else load()
    },
    leave(){view=null;for(const part of [sky,disc,tag])part.hidden=true}
  }
}
