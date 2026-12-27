// The running engines on the start page. Their pictures begin to move once they are in view.
import {loadEngine} from './engines/list.js'

/** Lets the engines in a section run while they are in view. Each picture stays until its drawing is ready. */
export function runEngines(section){
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const seen=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting&&!still.matches){
      seen.unobserve(target)
      start(target).catch(console.error)
    }
  })
  for(const img of section.querySelectorAll('[data-engine]'))seen.observe(img)
  async function start(img){
    const id=img.dataset.engine,[{machine}]=await Promise.all([loadEngine(id),import('./engines/page.css')])
    if(!img.isConnected)return
    const box=document.createElement('div')
    // Colours and patterns get names of their own, because the page of an engine uses the same ones.
    box.innerHTML=machine.drawing('').replace(/(id="|url\(#)se/g,'$1'+id)
    const svg=box.firstElementChild
    svg.setAttribute('viewBox',machine.cut)
    svg.setAttribute('preserveAspectRatio','xMidYMid slice')
    svg.setAttribute('aria-hidden','true')
    for(const el of svg.querySelectorAll('.house :is(image,text,rect)'))el.remove()
    for(const el of svg.querySelectorAll('.iron'))el.style.fill=`url(#${id}Iron)`
    const engine=machine.create(),draw=machine.animate(svg)
    for(let i=0;i<30;i++)engine.run(.2)
    if(machine.shown)engine.turnTo(machine.shown)
    draw(engine.state,0)
    img.replaceWith(svg)
    let last=0,time=0,frame=0
    function tick(now){
      frame=requestAnimationFrame(tick)
      // Thirty pictures a second are enough for small ones.
      if(now-last<30)return
      const by=Math.min(.05,(now-last)/1000)
      last=now
      if(!still.matches){
        engine.run(by*machine.speed)
        time+=by*machine.pulse(machine.speed)
        draw(engine.state,time)
      }
    }
    // Out of view, on another page or after a change of language they rest.
    new IntersectionObserver(entries=>{
      cancelAnimationFrame(frame)
      if(entries.at(-1).isIntersecting){last=performance.now();frame=requestAnimationFrame(tick)}
    }).observe(svg)
  }
}
