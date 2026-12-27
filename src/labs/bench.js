import {language} from '../i18n.js'
import {raised} from '../formula.js'

// The table on which an experiment of the science section stands: a dark screen to draw on, sliders, choices and readings.
// Each experiment is a function lab(bench) in this folder. src/scienceLabs.js lists them.
export const say=(en,de)=>language==='de'?de:en
/** A number in the reader's language with a fixed count of decimals. */
export const num=(value,digits=0)=>value.toLocaleString(language==='de'?'de':'en',{minimumFractionDigits:digits,maximumFractionDigits:digits})
export const ink={ground:'#0e191d',grid:'#22343a',line:'#8fa5a8',text:'#e6eeec',soft:'#a9bbbb',sun:'#ffd166',warm:'#ff8f5c',cool:'#5cc8ff',green:'#7fdc8a',pink:'#f58fc0'}
const make=(tag,name='',...parts)=>{const el=document.createElement(tag);if(name)el.className=name;el.append(...parts);return el}
let count=0

/** Puts a table into host. label describes the screen to screen readers. rests() tells that nothing needs to move. dispose() stops everything on it. */
export function makeBench(host,label,rests=()=>false){
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,screen=make('div','labScreen'),controls=make('div','labControls'),readings=make('dl','labReadings'),told=make('p','labTold'),ends=[]
  let shown=true,ended=false
  readings.setAttribute('aria-live','off')
  told.setAttribute('role','status')
  host.replaceChildren(screen,make('div','labPanel',controls,readings,told))
  const sight=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting});sight.observe(screen)
  ends.push(()=>sight.disconnect())
  const bench={
    screen,calm,
    onEnd:end=>ends.push(end),
    visible:()=>shown&&!document.hidden&&!rests(),
    /** A sheet to draw on. draw(c,width,height) works in CSS pixels; the result draws again. */
    sheet(draw){
      const canvas=make('canvas'),c=canvas.getContext('2d')
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label)
      screen.append(canvas)
      let waiting=0
      const paint=()=>{
        waiting=0
        const w=screen.clientWidth,h=screen.clientHeight,ratio=Math.min(2,devicePixelRatio||1)
        if(!w||!h||ended)return
        if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
        c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);c.lineWidth=1.5;c.lineCap=c.lineJoin='round';c.font='13px Inter Variable,Inter,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.globalAlpha=1
        draw(c,w,h)
      }
      const redraw=()=>{waiting||=requestAnimationFrame(paint)},size=new ResizeObserver(redraw)
      size.observe(screen);ends.push(()=>size.disconnect())
      redraw.canvas=canvas
      return redraw
    },
    /** Calls step(seconds) for each picture while the screen can be seen. Starts by itself unless the reader wants little motion. */
    clock(step,{button=true}={}){
      let frame=0,last=0,on=!calm||!button
      const loop=now=>{
        frame=on&&!ended?requestAnimationFrame(loop):0
        const past=Math.min(.05,(now-last)/1000);last=now
        if(bench.visible())step(past)
      }
      const start=()=>{if(on&&!frame){last=performance.now();frame=requestAnimationFrame(loop)}}
      const show=()=>{key.textContent=on?say('Pause','Pause'):say('Run','Starten')},key=make('button','labKey')
      key.type='button';key.onclick=()=>{on=!on;show();start()}
      if(button){show();controls.append(key)}
      start()
      return {set(next){on=next;show();start()}}
    },
    slider(name,{min,max,step=1,value,show=v=>num(v)},change){
      const id='lab'+ ++count,input=Object.assign(make('input'),{type:'range',id,min,max,step,value}),out=make('output'),tag=Object.assign(make('label','',name),{htmlFor:id})
      const tell=()=>{input.style.setProperty('--pct',(input.valueAsNumber-min)/(max-min)*100+'%');out.textContent=show(input.valueAsNumber);input.setAttribute('aria-valuetext',out.textContent)}
      input.oninput=()=>{tell();change(input.valueAsNumber)}
      tell();controls.append(make('div','labSlider',tag,out,input))
      return {get value(){return input.valueAsNumber},set value(v){input.value=v;tell()},input}
    },
    choice(name,options,value,change){
      const box=make('div','labChoice'),keys=options.map(([id,text])=>{const b=make('button','',text);b.type='button';b.onclick=()=>{mark(id);change(id)};return b})
      const mark=id=>options.forEach(([own],i)=>keys[i].setAttribute('aria-pressed',String(own===id)))
      box.setAttribute('role','group');box.setAttribute('aria-label',name);box.append(...keys);mark(value);controls.append(box)
      return {set:mark,box,keys}
    },
    button(name,press){const b=make('button','labKey',name);b.type='button';b.onclick=press;controls.append(b);return b},
    /** A value under the screen. Gives back a function that sets it. */
    reading(name){const value=make('dd'),box=make('div','',make('dt','',name),value);readings.append(box);let shown;return text=>{if(shown!==text)value.replaceChildren(...raised(shown=text))}},
    /** One sentence on what is to be seen now. */
    tell(text){if(told.textContent!==text)told.textContent=text},
    dispose(){ended=true;for(const end of ends)end();host.replaceChildren()}
  }
  return bench
}
/** An arrow from a to b. */
export function arrow(c,x1,y1,x2,y2,head=8){
  const a=Math.atan2(y2-y1,x2-x1)
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.moveTo(x2-head*Math.cos(a-.45),y2-head*Math.sin(a-.45));c.lineTo(x2,y2);c.lineTo(x2-head*Math.cos(a+.45),y2-head*Math.sin(a+.45));c.stroke()
}
export const line=(c,...points)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
export const disc=(c,x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,2*Math.PI);c.fill()}
/** A ball lit from the upper left. */
export function ball(c,x,y,r,light,dark){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.35,light);g.addColorStop(1,dark);c.fillStyle=g;disc(c,x,y,r)}
/** Soft light around a point. */
export function shine(c,x,y,r,colour){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colour+'88');g.addColorStop(.4,colour+'2e');g.addColorStop(1,colour+'00');c.fillStyle=g;disc(c,x,y,r)}
/** The colour of light of a wavelength in nanometres. */
export function lightColour(nm){
  const [r,g,b]=nm<440?[(440-nm)/60,0,1]:nm<490?[0,(nm-440)/50,1]:nm<510?[0,1,(510-nm)/20]:nm<580?[(nm-510)/70,1,0]:nm<645?[1,(645-nm)/65,0]:[1,0,0]
  const k=nm<420?.35+.65*Math.max(0,nm-380)/40:nm>700?.35+.65*Math.max(0,780-nm)/80:1,q=v=>Math.round(255*(Math.max(0,Math.min(1,v))*k)**.8)
  return `rgb(${q(r)},${q(g)},${q(b)})`
}
