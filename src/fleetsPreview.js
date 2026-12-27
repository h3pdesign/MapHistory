import {geoOrthographic} from 'd3-geo'
import {createElement,Pause,Play} from 'lucide'
import {links} from './links.js'

// A small map on which the fleets of the Seven Years' War sail by themselves, for the start page and the museum of battles.
// The sea and the land are one picture, made by scripts/start-previews.mjs with the view below. The routes and the ships are
// drawn over it by the same code as on the large map, which loads once the picture is in view.
/** The view of the picture public/start/fleets.avif: its middle, the radius of the globe and its size in pixels. */
export const VIEW={lon:-33,lat:39,scale:600,size:[1000,450]}
// Days in a second while a fleet is under way in the picture, and while all lie still.
const PACE=9,CALM=70,DAY=1440
// It opens in the summer of 1759, when the most fleets were at sea. The number of the moment.
const OPENING=14

/** The map as a link to the large one. language gives the current one, t picks between English and German. */
export function fleetsPreview(t,language){
  const el=document.createElement('div')
  el.className='fleetsPreview'
  el.innerHTML=`<a href="${links.fleets}"><img src="./start/fleets.avif" alt="" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas><span><strong>${t('The fleets of the Seven Years’ War','Die Flotten des Siebenjährigen Krieges')}</strong> <em></em></span></a><button type="button" hidden></button>`
  const link=el.querySelector('a'),canvas=el.querySelector('canvas'),told=el.querySelector('em'),button=el.querySelector('button')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let resting=still.matches,seen=false,frame=0,last=0,play=null,loading
  function mark(){
    button.replaceChildren(createElement(resting?Play:Pause))
    button.ariaLabel=button.title=resting?t('Let the ships sail','Schiffe fahren lassen'):t('Stop the ships','Schiffe anhalten')
  }
  button.onclick=()=>{resting=!resting;mark();run()}
  mark()
  async function load(){
    const {campaignMap}=await import('./campaignMap.js')
    const map=campaignMap(()=>{if(!frame)play?.(0)},'sevenyears')
    await map.load()
    const [campaign]=map.campaigns(['fleets']),entry=await map.voyage(campaign),{moments}=entry
    // Ships in the Indian Ocean do not hold up the time.
    const near=campaign.routes.filter(({places})=>places[0]<30)
    const first=moments[0][0],end=moments.at(-1)[0],ctx=canvas.getContext('2d')
    const date=new Intl.DateTimeFormat(language()==='de'?'de':'en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})
    let now=moments[OPENING][0],at=-1
    map.pick({campaign})
    play=passing=>{
      const busy=near.some(({track:{keys}})=>keys.some(([minutes,way],i)=>i&&now>=keys[i-1][0]&&now<minutes&&way-keys[i-1][1]>.05))
      now+=passing*(busy?PACE:CALM)*DAY
      if(now>end)now=first
      const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1)
      if(!w)return
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.clearRect(0,0,w,h)
      // The picture fills the frame, so what does not fit is cut off on both sides.
      const by=Math.max(w/VIEW.size[0],h/VIEW.size[1])
      const view={w,h,dpr,globe:true,lon:VIEW.lon,lat:VIEW.lat,alpha:1,projection:geoOrthographic().scale(VIEW.scale*by).translate([w/2,h/2]).rotate([-VIEW.lon,-VIEW.lat])}
      // The words at the lower edge keep their place.
      map.clock(now)
      map.base(ctx,view)
      map.places(ctx,view,[[0,h-64,w,h]])
      const next=moments.findLastIndex(([minutes])=>minutes<=now)
      if(next!==at){at=next;link.href=`${links.fleets}?war=fleets&moment=${at}`}
      const text=date.format(now*6e4)
      if(told.textContent!==text)told.textContent=text
    }
    if(!still.matches)button.hidden=false
    play(0)
  }
  function tick(time){
    if(!el.isConnected){frame=0;return}
    frame=requestAnimationFrame(tick)
    // Thirty pictures a second are enough.
    if(time-last<30)return
    const passing=Math.min(.1,(time-last)/1000)
    last=time
    play(passing)
  }
  function run(){
    cancelAnimationFrame(frame)
    frame=0
    if(!play||!seen)return
    if(resting)return play(0)
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  new IntersectionObserver(entries=>{
    seen=entries.at(-1).isIntersecting
    if(seen)(loading??=load()).then(run).catch(error=>{loading=null;console.error(error)})
    else run()
  }).observe(el)
  new ResizeObserver(()=>{if(!frame)play?.(0)}).observe(canvas)
  return el
}
