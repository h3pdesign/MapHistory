// The three engines on the start page. Their pictures begin to move once they are in view.
import {engines,loadEngine} from './engines/list.js'

// Name, sentence and the part of the drawing that the picture of the engine shows.
const cards={
  'watt-engine':[['Watt’s steam engine','Watts Dampfmaschine'],['Steam and vacuum move the beam, and the governor holds the speed.','Dampf und Vakuum bewegen den Balken, und der Regler hält die Drehzahl.'],'-385 -108 960 640'],
  'benz-engine':[['The engine of Benz’s car','Der Motor in Benz’ Wagen'],['Four strokes, petrol vapour and a spark drove the first car.','Vier Takte, Benzindampf und ein Funke trieben das erste Auto.'],'-450 -138 1000 625'],
  'diesel-engine':[['Diesel’s engine','Diesels Motor'],['Air pressed until it is hotter than 500 °C lights the fuel by itself.','Stark gepresste, über 500 °C heiße Luft entzündet den Kraftstoff von selbst.'],'-520 -178 1104 690']
}
export const startEngines=engines.map(({id,year,picture})=>({id,year,picture,name:cards[id][0],text:cards[id][1]}))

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
    svg.setAttribute('viewBox',cards[id][2])
    svg.setAttribute('preserveAspectRatio','xMidYMid slice')
    svg.setAttribute('aria-hidden','true')
    for(const el of svg.querySelectorAll('.house :is(image,text,rect)'))el.remove()
    for(const el of svg.querySelectorAll('.iron'))el.style.fill=`url(#${id}Iron)`
    const engine=machine.create(),draw=machine.animate(svg)
    for(let i=0;i<30;i++)engine.run(.2)
    draw(engine.state,0)
    img.replaceWith(svg)
    let last=0,time=0,frame=0
    function tick(now){
      const by=Math.min(.05,(now-last)/1000)
      last=now
      if(!still.matches){
        engine.run(by*machine.speed)
        time+=by*machine.pulse(machine.speed)
        draw(engine.state,time)
      }
      frame=requestAnimationFrame(tick)
    }
    // Out of view, on another page or after a change of language they rest.
    new IntersectionObserver(entries=>{
      cancelAnimationFrame(frame)
      if(entries.at(-1).isIntersecting){last=performance.now();frame=requestAnimationFrame(tick)}
    }).observe(svg)
  }
}
