import {createElement,Pause,Play} from 'lucide'
import {button,make,t} from '../biology/parts.js'
import {readingTime} from '../readingTime.js'
import {locate} from '../files.js'
import {SEA,smooth} from '../curve.js'
import {leave,show as ground,viewOf} from './ground.js'

// A map on which someone travels: numbered stops, the way between them, and a portrait that moves along with a coach or a ship.
const svg=(tag,attributes={},...parts)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value)
  node.append(...parts)
  return node
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const coach='M-9 3h3m7 0h4m-13 0v-8q0-3 3-3h9l4 7v4h-2M-6 3a2.4 2.4 0 1 0 .1 0M5 3a2.4 2.4 0 1 0 .1 0M-6-4h5v3h-5z',ship='M-9 2h18l-3 5h-12zM0 1v-11q7 3 7 9zM-1.5 0v-8q-5 3-5.5 8z'
/**
 * The points of leg n with rounded corners, also at its stops, where it takes the direction of the legs before and after.
 * Two homes in one town make a leg that goes nowhere. It has no direction, so the leg beyond it counts.
 */
export function curved(legs,n){
  const {points,sea}=legs[n],same=(a,b)=>a&&a[0]===b[0]&&a[1]===b[1],moves=leg=>leg.points.some(p=>!same(p,leg.points[0]))
  if(!moves(legs[n]))return points
  const before=legs.slice(0,n).findLast(moves)?.points,after=legs.slice(n+1).find(moves)?.points
  const lead=same(before?.at(-1),points[0])?[before.at(-2)]:[],end=same(after?.[0],points.at(-1))?[after[1]]:[]
  const flat=smooth([...lead,...points,...end].flat(),sea?SEA:undefined),all=[]
  for(let i=0;i<flat.length;i+=2)all.push([flat[i],flat[i+1]])
  const first=all.findIndex((p,i)=>i>=lead.length&&same(p,points[0])),last=all.findLastIndex((p,i)=>i<all.length-end.length&&same(p,points.at(-1)))
  return all.slice(first,last+1)
}
/** Names beside their dots, where there is room: [x, y, words, weight] gives [x, y, anchor] or null for each. */
export function label(dots,wide,high,type){
  const taken=dots.map(([x,y])=>[x-12,y-12,x+12,y+12])
  return dots.map(([x,y,words])=>{
    const w=words.length*type*.54+4,h=type+3
    for(const [dx,dy,anchor] of [[15,0,'start'],[-15,0,'end'],[0,-20,'middle'],[0,21,'middle'],[12,-15,'start'],[-12,-15,'end'],[12,16,'start'],[-12,16,'end']]){
      const left=x+dx-(anchor==='end'?w:anchor==='middle'?w/2:0),box=[left,y+dy-h/2,left+w,y+dy+h/2]
      if(box[0]<4||box[1]<4||box[2]>wide-4||box[3]>high-4||taken.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))continue
      taken.push(box)
      return [x+dx,y+dy+type*.35,anchor]
    }
    return null
  })
}
/**
 * way: {colour, face: address of a portrait, legs: [{points: [[lon, lat]], sea, from, to: numbers of its stops}],
 * stops: [{at: [lon, lat], name, when, tone: a colour of its own, tales: [{title, text, href}]}], sign: the path of a sign beside the
 * portrait instead of a coach}. Every leg leads from one stop to a later one. Without legs the portrait goes from stop to stop.
 * others are lines of further journeys, [{points, colour, open, title}], shown as far as Europe reaches. key heads the list of stops.
 * year is that of the borders on the map.
 */
export function travelMap(way,{key,others=[],numbered=true,year}={}){
  const canvas=make('canvas'),over=svg('svg',{'aria-hidden':way?'true':'false'}),board=make('div','amBoard',canvas,over),told=make('ol','amStops')
  const start=button('amPlay',()=>playing?stop():play()),el=make('div','amTravel',make('div','amMap',board),way&&make('div','amWay',make('div','amWayHead',make('h3','',key),start),told))
  canvas.setAttribute('aria-hidden','true')
  let ended=false,playing=null,at=0,size='',lines=[],face,place,redraw,own,close=false
  const rows=(way?.stops||[]).map((s,i)=>{
    const row=make('li','',button('amStop',()=>{stop();show(i)},make('i','',numbered?String(i+1):''),make('span','',make('strong','',s.name),s.when&&make('small','',s.when))),
      make('div','amTales',(s.tales||[]).map(({title,text,href})=>make('div','',make('b','',title),make('p','',text),href&&Object.assign(make('a','',t('On the globe','Auf dem Globus')),{href})))))
    if(s.tone)row.style.setProperty('--own',s.tone)
    return row
  })
  told.append(...rows)
  if(way)told.style.setProperty('--tone',way.colour)
  const mark=()=>{
    start.replaceChildren(createElement(playing?Pause:Play),playing?t('Pause','Pause'):way?.legs.length?t('Travel along','Mitreisen'):t('One by one','Der Reihe nach'))
    rows.forEach((row,i)=>{row.classList.toggle('now',i===at);row.classList.toggle('past',i<at)})
    over.querySelectorAll('.amDot').forEach((dot,i)=>dot.classList.toggle('now',i===at))
  }
  /** Puts the traveller at a part of a leg. */
  function move(leg,part){
    if(!face)return
    lines.forEach(({done,total},i)=>{done.setAttribute('stroke-dasharray',`${i<leg?total:i===leg?total*part:0} ${total+9}`)})
    const {done,total}=lines[Math.min(leg,lines.length-1)]||{},{sea}=way.legs[leg]||{}
    const p=done?done.getPointAtLength(total*part):{x:place(way.stops[at].at)[0],y:place(way.stops[at].at)[1]}
    face.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
    face.lastChild.lastChild.setAttribute('d',sea?ship:way.sign||coach)
  }
  const settle=()=>{const leg=way.legs.findLastIndex(l=>l.to<=at);leg<0?move(0,0):move(leg,1)}
  function show(i,follow=true){
    at=i
    mark()
    if(place)settle()
    const row=rows[i]
    // The list scrolls by itself, the page stays where it is.
    if(follow)told.scrollTo({top:row.offsetTop-told.offsetTop-told.clientHeight/3,behavior:calm()?'auto':'smooth'})
  }
  function stop(){
    if(!playing)return
    cancelAnimationFrame(playing.frame);clearTimeout(playing.wait)
    playing=null
    mark()
  }
  function play(){
    if(at>=way.stops.length-1)at=0
    playing={}
    show(at)
    const rest=()=>{const tales=way.stops[at].tales||[];return calm()?1800:tales.length?readingTime(tales[0].title+tales[0].text):700}
    const next=()=>{
      if(!playing)return
      const leg=way.legs.findIndex(l=>l.from>=at)
      if(!lines.length&&at<way.stops.length-1){show(at+1);playing.wait=setTimeout(next,rest());return}
      if(leg<0)return stop()
      const {total}=lines[leg],last=calm()?0:Math.max(700,Math.min(5200,total*9)),begun=performance.now()
      const step=now=>{
        if(!playing)return
        const part=last?Math.min(1,(now-begun)/last):1
        move(leg,part<.5?2*part*part:1-2*(1-part)**2)
        if(part<1)playing.frame=requestAnimationFrame(step)
        else{show(way.legs[leg].to);playing.wait=setTimeout(next,rest())}
      }
      playing.frame=requestAnimationFrame(step)
    }
    playing.wait=setTimeout(next,500)
  }
  function draw(){
    const wide=board.clientWidth,high=board.clientHeight,now=wide+'x'+high
    if(ended||!wide||now===size)return
    size=now
    const legs=way?.legs.map((_,i)=>curved(way.legs,i)),view=viewOf(way?legs.flat().concat(way.stops.map(s=>s.at)):others.flatMap(o=>o.points).filter(p=>p[0]>-12),wide,high)
    place=view.projection
    own={board,canvas,view,year}
    if(close)ground(own)
    over.setAttribute('viewBox',`0 0 ${wide} ${high}`)
    const line=points=>'M'+points.map(p=>place(p).map(v=>v.toFixed(1)).join(' ')).join('L')
    over.replaceChildren(...others.map(({points,colour,open,title})=>{
      const d=line(points),group=svg('g',{class:'amOther'},svg('path',{d,stroke:'#fbf4e2','stroke-width':5,'stroke-opacity':.7}),svg('path',{d,stroke:colour,'stroke-width':2.6}),svg('path',{d,stroke:'#0000','stroke-width':18,class:'amHit'}))
      group.append(svg('title',{},title))
      group.onclick=open
      return group
    }))
    if(!way)return
    lines=way.legs.map(({sea},i)=>{
      const d=line(legs[i]),all={fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},done=svg('path',{d,...all,stroke:way.colour,'stroke-width':3.6})
      over.append(svg('path',{d,...all,stroke:'#fdf7e8','stroke-width':6,'stroke-opacity':.75}),svg('path',{d,...all,stroke:way.colour,'stroke-width':2,'stroke-opacity':.6,'stroke-dasharray':sea?'1 6':'7 5'}),done)
      return {done,total:done.getTotalLength()}
    })
    const type=wide<520?12:14,spots=way.stops.map(s=>[...place(s.at),s.name]),names=label(spots,wide,high,type)
    way.stops.forEach((s,i)=>{
      const [x,y]=spots[i],dot=svg('g',{class:'amDot'},svg('circle',{cx:x,cy:y,r:numbered?9.5:6,fill:s.tone||way.colour,stroke:'#fff','stroke-width':1.6}))
      if(numbered)dot.append(svg('text',{x,y:y+3.7,'text-anchor':'middle',class:'amNo'},String(i+1)))
      // A place that comes again in the journey keeps its first name only.
      if(names[i]&&way.stops.findIndex(o=>o.name===s.name)===i)dot.append(svg('text',{x:names[i][0],y:names[i][1],'text-anchor':names[i][2],class:'amName','font-size':type},s.name))
      dot.onclick=()=>{stop();show(i)}
      over.append(dot)
    })
    const id='amFace'+Math.random().toString(36).slice(2)
    face=svg('g',{class:'amFace'},svg('clipPath',{id},svg('circle',{cy:-27,r:19})),svg('path',{d:'M0 0L-7-10H7Z',fill:'#fff'}),svg('circle',{cy:-27,r:21.5,fill:'#fff'}),svg('circle',{cy:-27,r:19,fill:way.colour}),
      ...way.face?[svg('image',{href:locate(way.face),x:-19,y:-46,width:38,height:50.7,preserveAspectRatio:'xMidYMin slice','clip-path':`url(#${id})`})]:[],
      svg('g',{transform:'translate(20 -12)'},svg('circle',{r:12.5,fill:'#fff',stroke:way.colour,'stroke-width':1.5}),svg('path',{d:coach,fill:'none',stroke:'#3a2c18','stroke-width':1.5,'stroke-linejoin':'round',transform:'scale(.78)'})))
    over.append(face)
    settle();mark()
  }
  const sizes=new ResizeObserver(()=>{cancelAnimationFrame(redraw);redraw=requestAnimationFrame(draw)})
  sizes.observe(board)
  // The globe loads once the map comes near.
  const sight=new IntersectionObserver(([{isIntersecting}])=>{if(!isIntersecting)return;close=true;sight.disconnect();if(own)ground(own)},{rootMargin:'300px'})
  sight.observe(board)
  if(way)mark()
  return {el,play,dispose(){ended=true;stop();cancelAnimationFrame(redraw);sizes.disconnect();sight.disconnect();leave(board)}}
}
