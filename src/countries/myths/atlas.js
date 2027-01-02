import {createElement,ArrowLeft,ArrowRight,Globe,Landmark} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'
import {fetch} from '../../files.js'
import {openLink} from '../../links.js'
import {journeys,stopsOf} from './journeys.js'

// The map of the myths: a story is told stop by stop, and the map moves along with it. The stories stand in journeys.js, the land in public/countries/myths/land.json (scripts/myths_land.py).
// Units of the drawing are hundredths of a degree in the projection of Mercator. --u is how many of them one pixel takes, so that pins keep their size.
const SVG='http://www.w3.org/2000/svg'
export const spot=([lon,lat])=>[lon*100,-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*18000/Math.PI]
// The peoples: name, the region of the History globe that shows their places, and its years.
const peoples={greek:[['Greek','Griechisch'],'G','-800--400'],roman:[['Roman','Römisch'],'R','-100-200'],egyptian:[['Egyptian','Ägyptisch'],'E','-1500--300'],norse:[['Norse','Nordisch'],'þ','800-1100']}
let land
const loadLand=()=>land||=fetch('./countries/myths/land.json').then(r=>r.json()).catch(error=>{land=undefined;throw error})
const draw=(tag,attributes,parent)=>{
  const el=document.createElementNS(SVG,tag)
  for(const [name,value] of Object.entries(attributes))el.setAttribute(name,value)
  parent?.append(el)
  return el
}
/** The ways between the stops of a journey as rounded curves, one for each stop but the first. */
export function ways(journey){
  const points=journey.stops.map(spot),out=[]
  let path=''
  for(let i=1;i<points.length;i++){
    const [a,b,c,d]=[points[i-2]||points[i-1],points[i-1],points[i],points[i+1]||points[i]]
    // Handles no longer than a third of the way, so that a short step beside a long one makes no loop.
    const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]),way=length(b,c)
    const handle=(from,to)=>{const l=length(from,to)||1;return [(to[0]-from[0])/l*way/3,(to[1]-from[1])/l*way/3]}
    const [u,v]=[handle(a,c),handle(b,d)],n=x=>x.toFixed(1)
    path||=`M${n(b[0])} ${n(b[1])}`
    path+=`C${n(b[0]+u[0])} ${n(b[1]+u[1])} ${n(c[0]-v[0])} ${n(c[1]-v[1])} ${n(c[0])} ${n(c[1])}`
    if(journey.stops[i].length>2){out.push(path);path=''}
  }
  return out
}
/** The map with the journeys of these ids, or with all. visit(id) opens an exhibit. */
export function atlas(ids,visit){
  const own=ids?ids.map(id=>journeys.find(j=>j.id===id)):journeys
  const svg=draw('svg',{class:'maMap',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'}),ground=draw('g',{},svg),lines=draw('g',{},svg),pins=draw('g',{},svg),names=draw('g',{class:'maNames'},svg)
  const sheet=make('div','maSheet',svg),said=make('div','gdSaid'),dots=make('div','gdDots'),links=make('div','cmLinks')
  const back=button('cmLink',()=>go(at-1),createElement(ArrowLeft),t('Back','Zurück')),next=button('cmLink gdNext',()=>go(at+1))
  const choice=make('div','maChoice',own.map(j=>{
    const b=button('',()=>tell(j),make('i'),of(j.title));b.dataset.people=j.people;return b
  }))
  choice.hidden=own.length<2
  choice.setAttribute('role','group');choice.setAttribute('aria-label',t('Stories','Geschichten'))
  // at -1 is the whole journey with what it is about.
  let story,at=-1,view,running,marks=[]
  const stops=()=>stopsOf(story),size=()=>{const r=svg.getBoundingClientRect();return [r.width||900,r.height||600]}
  function show([x,y,wide]){
    const [w,h]=size(),high=wide*h/w
    view=[x,y,wide]
    svg.setAttribute('viewBox',`${x-wide/2} ${y-high/2} ${wide} ${high}`)
    svg.style.setProperty('--u',wide/w)
  }
  /** Middle and width of a view that holds these points, no narrower than least. */
  function around(points,least){
    const [w,h]=size(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),[l,r,top,foot]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]
    const room=Math.max(.5,1-150/w),tall=Math.max(.5,1-110/h)
    return [(l+r)/2,(top+foot)/2,Math.max(least,(r-l)/room,(foot-top)/tall*w/h)]
  }
  function move(to,quick){
    cancelAnimationFrame(running)
    names.replaceChildren()
    const from=view,end=()=>{show(to);label()}
    if(quick||!from||matchMedia('(prefers-reduced-motion:reduce)').matches)return end()
    const start=performance.now(),far=Math.hypot(to[0]-from[0],to[1]-from[1])/Math.max(from[2],to[2]),time=600+Math.min(700,far*900)
    const step=now=>{
      const p=Math.min(1,(now-start)/time),e=p<.5?4*p**3:1-(2-2*p)**3/2
      if(p===1||!svg.isConnected)return end()
      show([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e,from[2]*(to[2]/from[2])**e])
      running=requestAnimationFrame(step)
    }
    running=requestAnimationFrame(step)
  }
  /** Names beside the pins, the open stop first, each only where it covers nothing. */
  function label(){
    const [w,h]=size(),[x,y,wide]=view,u=wide/w,all=stops(),taken=all.map(s=>{const [a,b]=spot(s),px=(a-x)/u+w/2,py=(b-y)/u+h/2;return [px-11,py-11,px+11,py+11]})
    names.replaceChildren()
    const order=all.map((_,i)=>i).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))
    for(const i of order){
      const box=taken[i],words=of(all[i][3]).replace(/^\d+\. /,''),long=words.length*7.1+6,px=box[0]+11,py=box[1]+11
      if(px<0||px>w||py<0||py>h)continue
      for(const [l,anchor,dy] of [[px+14,'start',0],[px-14-long,'end',0],[px-long/2,'middle',-22],[px-long/2,'middle',23]]){
        const mine=[l,py+dy-9,l+long,py+dy+9]
        if(mine[0]<2||mine[2]>w-2||mine[1]<2||mine[3]>h-2||taken.some((o,n)=>n!==i&&o[0]<mine[2]&&o[2]>mine[0]&&o[1]<mine[3]&&o[3]>mine[1]))continue
        const middle=anchor==='start'?14:anchor==='end'?-14:0,[sx,sy]=spot(all[i]),text=draw('text',{x:middle,y:dy+4.5,'text-anchor':anchor,style:`--x:${sx}px;--y:${sy}px`},names)
        text.textContent=words
        taken.push(mine)
        break
      }
    }
  }
  function go(to,quick){
    const all=stops()
    at=Math.max(-1,Math.min(all.length-1,to))
    const stop=all[at],points=all.map(spot)
    lines.querySelectorAll('.maWay').forEach((way,i)=>{way.classList.toggle('on',i<at);way.classList.toggle('now',i===at-1)})
    marks.forEach((pin,i)=>pin.classList.toggle('on',i===at))
    if(at>=0)pins.append(marks[at])
    const [people,area,years]=peoples[story.people]
    if(stop){
      const [lon,lat,sure,name,text,piece]=stop
      said.replaceChildren(make('span','gdNo',t(`${at+1} of ${all.length}`,`${at+1} von ${all.length}`)),make('h3','',of(name)),make('p','',of(text)),
        ...(sure?[make('p','maSure',sure>1?t('A place beyond the known world. The pin only marks the direction.','Ein Ort jenseits der bekannten Welt. Die Nadel zeigt nur die Richtung.'):t('The place is a guess. The card shows where it was looked for.','Der Ort ist vermutet. Die Karte zeigt, wo man ihn suchte.'))]:[]))
      links.replaceChildren(...(piece?[button('cmLink',()=>visit(piece),createElement(Landmark),t('See the exhibit','Zum Ausstellungsstück'))]:[]),...(sure<2?[button('cmLink',()=>openLink(`#history?area=${area}&years=${years}&at=${lon},${lat}`),createElement(Globe),t('On the globe','Auf dem Globus'))]:[]))
      const near=story.loose?[points[at]]:points.slice(Math.max(0,at-1),at+1)
      move(around(near,story.loose?900:420),quick)
    }else{
      said.replaceChildren(make('span','gdNo',of(people)),make('h3','',of(story.title)),make('p','',t('Told by: ','Erzählt nach: ')+of(story.told).replace(/\.?$/,'.')),make('p','maSure',make('span','',make('i','maPin'),t('The source names the place','Die Quelle nennt den Ort')),make('span','',make('i','maPin guess'),t('Only guessed','Nur vermutet'))))
      links.replaceChildren()
      move(around(points,500),quick)
    }
    back.disabled=at<0
    next.replaceChildren(at<0?t('Begin','Beginnen'):t('Next','Weiter'),createElement(ArrowRight))
    next.disabled=at===all.length-1
    ;[...dots.children].forEach((dot,i)=>i===at?dot.setAttribute('aria-current','step'):dot.removeAttribute('aria-current'))
  }
  // On a phone the stories stand in one row that scrolls.
  const showChoice=()=>{const b=choice.querySelector('[aria-pressed=true]');if(b)choice.scrollLeft=b.offsetLeft-choice.offsetLeft-(choice.clientWidth-b.offsetWidth)/2}
  function tell(j){
    story=j
    el.dataset.people=j.people
    choice.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',own[i]===j))
    showChoice()
    lines.replaceChildren();pins.replaceChildren()
    if(!j.loose)for(const d of ways(j)){draw('path',{d,class:'maDots'},lines);draw('path',{d,class:'maWay',pathLength:1},lines)}
    marks=stops().map((stop,i)=>{
      const [x,y]=spot(stop),pin=draw('g',{class:stop[2]?'guess':'',style:`--x:${x}px;--y:${y}px`},pins)
      draw('circle',{r:10},pin);draw('text',{y:4},pin).textContent=i+1
      pin.onclick=()=>go(i)
      return pin
    })
    dots.replaceChildren(...stops().map((s,i)=>Object.assign(button('',()=>go(i),String(i+1)),{title:of(s[3]),ariaLabel:of(s[3])})))
    go(-1,!view)
  }
  said.setAttribute('aria-live','polite')
  const el=make('div','maAtlas',choice,make('div','maLesson',sheet,make('div','gdStep',said,links,make('div','gdMoves',back,next),dots)))
  // The land is drawn when the map comes near, and the view is measured again when its size changes.
  const near=new IntersectionObserver(seen=>{
    if(!seen.some(s=>s.isIntersecting))return
    near.disconnect()
    loadLand().then(shape=>{for(const name of ['land','lakes','rivers'])draw('path',{d:shape[name],class:'ma-'+name},ground)}).catch(console.error)
  },{rootMargin:'600px'})
  near.observe(el)
  let wide=0
  new ResizeObserver(()=>{const [w]=size();if(svg.isConnected&&w!==wide){wide=w;showChoice();go(at,true)}}).observe(svg)
  tell(ids?own[0]:own.find(j=>j.id==='odyssey'))
  return el
}
