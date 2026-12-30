import './stage.css'
import {effects,onEffects} from '../effects.js'

// A small stage for an exhibit that is used on the spot: a picture of 480 x 320 to draw on, and handles that are taken with the
// finger, the mouse or the arrow keys. All stages share one clock. A stage that nobody sees, or on which nothing moves, costs nothing.
// Until somebody touches it, a stage moves its own handles, unless the reader wants little motion.
export const WIDE=480,HIGH=320
const calm=matchMedia('(prefers-reduced-motion:reduce)'),live=new Set
let frame=0,last=0
function tick(now){
  const past=Math.min(.05,(now-last)/1000)
  last=now
  for(const turn of live)turn(past)
  frame=live.size?requestAnimationFrame(tick):0
}
const wake=turn=>{live.add(turn);if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}

let audio,output
/** A short tone. Only a touch of the reader may ask for one. */
export function tone(pitch,{length=.6,type='sine',loud=.12,to=pitch}={}){
  try{
    if(!effects.on||!effects.volume)return
    if(!audio){
      audio=new AudioContext()
      output=audio.destination
      // The TV stage has a tone collector instead of a browser audio graph.
      if(audio.createDynamicsCompressor){
        const trim=audio.createGain()
        output=audio.createDynamicsCompressor()
        output.threshold.value=-14;output.ratio.value=4
        output.connect(trim).connect(audio.destination)
        onEffects(()=>trim.gain.setTargetAtTime(effects.on?effects.volume*1.35:0,audio.currentTime,.012))
        document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.suspend().catch(()=>{})})
      }
    }
    audio.resume()
    const now=audio.currentTime,source=audio.createOscillator(),gain=audio.createGain()
    source.type=type;source.frequency.setValueAtTime(pitch,now);source.frequency.exponentialRampToValueAtTime(to,now+length)
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(loud,now+Math.min(.012,length*.18));gain.gain.exponentialRampToValueAtTime(.0001,now+length)
    source.connect(gain).connect(output);source.start(now);source.stop(now+length+.02)
  }catch{/* Without sound the exhibit works all the same. */}
}

/**
 * Lays a stage into host. label describes the picture, rests() tells that something else covers it.
 * An exhibit is a function of the stage. It calls paint(draw), and as it needs them step, handle and tell.
 */
export function stage(host,{label,rests=()=>false,tell=()=>{}}){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),handles=[]
  let draw=()=>{},step=()=>false,seen=false,touched=false,near=false,ended=false,age=0,scale=1,ratio=1,held=0
  host.classList.add('stage')
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label',label)
  host.replaceChildren(canvas)
  const show=()=>{
    if(!scale||ended)return
    c.setTransform(scale*ratio,0,0,scale*ratio,0,0)
    c.clearRect(0,0,WIDE,HIGH)
    c.lineWidth=1.5;c.lineCap=c.lineJoin='round';c.globalAlpha=1;c.textAlign='left';c.textBaseline='alphabetic'
    c.font='13px Inter Variable,Inter,sans-serif'
    draw(c)
    for(const {node,at,r} of handles){
      const [x,y]=at(),size=Math.max(44,2*r*scale)
      node.style.width=node.style.height=size+'px'
      node.style.transform=`translate(${x*scale-size/2}px,${y*scale-size/2}px)`
    }
  }
  const turn=past=>{
    if(!seen||ended)return live.delete(turn)
    if(rests())return
    const alone=!touched&&!near&&!calm.matches
    if(alone){
      age+=past
      for(const {demo,move} of handles){const to=demo?.(age);if(to)move(...to)}
      for(const own of handles)if(own.every&&age>=(own.due??=own.first??1)){own.due+=own.every;own.press(false)}
    }
    const moves=step(past)
    show()
    if(!moves&&!held&&!(alone&&handles.some(({demo,every})=>demo||every)))live.delete(turn)
  }
  const touch=()=>{
    if(!touched){touched=true;host.classList.add('touched')}
    wake(turn)
  }
  // What moves by itself is hard to take: it waits under the mouse and stops at a tap.
  host.onpointerenter=event=>{near=event.pointerType==='mouse'}
  host.onpointerleave=()=>{near=false;wake(turn)}
  canvas.onclick=touch
  const sight=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;if(seen)wake(turn)},{rootMargin:'40px'})
  sight.observe(host)
  const size=new ResizeObserver(()=>{
    ratio=Math.min(2,devicePixelRatio||1)
    scale=host.clientWidth/WIDE
    canvas.width=Math.round(host.clientWidth*ratio)
    canvas.height=Math.round(host.clientWidth*HIGH/WIDE*ratio)
    show()
  })
  size.observe(host)
  return {
    /** draw(c) paints everything. Units are those of the stage, whatever its size on the page. */
    paint(next){draw=next;show()},
    /** next(seconds) lets time go by, and gives back whether anything still moves. */
    step(next){step=next},
    /**
     * A thing to take. at() gives its middle, r its size. move(x,y) follows the finger, drop() is the end of that, press(byHand) a tap.
     * demo(seconds) gives the place to which the stage moves it before the first touch, every the seconds between two presses then.
     */
    handle({name,at,r=26,move=()=>{},drop=()=>{},press,demo,every,first,stride=12}){
      const node=document.createElement('button')
      node.type='button'
      node.className=move.length?'stageGrip':'stagePress'
      node.setAttribute('aria-label',name)
      node.title=name
      let from=null,far=false
      const point=event=>{const box=canvas.getBoundingClientRect();return [(event.clientX-box.left)/scale,(event.clientY-box.top)/scale]}
      const end=()=>{if(!from)return;from=null;held--;if(far)drop();wake(turn)}
      node.onpointerdown=event=>{
        if(event.button||from)return
        node.setPointerCapture(event.pointerId)
        const [x,y]=point(event),[ax,ay]=at()
        from=[ax-x,ay-y,x,y];far=false;held++
        touch()
      }
      node.onpointermove=event=>{
        if(!from)return
        const [x,y]=point(event)
        far||=Math.hypot(x-from[2],y-from[3])>4
        if(far)move(x+from[0],y+from[1])
      }
      node.onpointerup=node.onpointercancel=node.onlostpointercapture=end
      node.onclick=()=>{touch();if(!far)press?.(true);far=false}
      node.onkeydown=event=>{
        const way={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key]
        if(!way||!move.length)return
        event.preventDefault();event.stopPropagation()
        const [x,y]=at()
        touch();move(x+way[0]*stride,y+way[1]*stride)
      }
      // The keys end where the finger would let go.
      node.onkeyup=event=>{if(event.key.startsWith('Arrow')&&move.length){drop();wake(turn)}}
      host.append(node)
      handles.push({node,at,r,move,press,demo,every,first})
      show()
    },
    tell,
    /** A tone, but only once the reader has touched the stage. */
    tone:(...how)=>{if(touched)tone(...how)},
    get touched(){return touched},
    dispose(){ended=true;live.delete(turn);sight.disconnect();size.disconnect();host.onpointerenter=host.onpointerleave=null;host.replaceChildren()}
  }
}
