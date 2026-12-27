import {disc} from '../labs/bench.js'

// What the exhibits are made of.
const kinds={
  brass:['#6b4a16','#e9c46a','#fff0bd','#b98a35','#5c3f12'],
  iron:['#23292c','#7d8a8f','#cfd8da','#5f6b70','#1c2224'],
  silver:['#5a6468','#cdd6d8','#ffffff','#9aa6aa','#4d575b'],
  bronze:['#38261a','#a06b3c','#e0ab74','#7b4d28','#2d1d13'],
  wood:['#3d2615','#8b5e38','#a87648','#7a4f2d','#352012'],
  stone:['#6d675c','#bdb6a6','#ded8ca','#a39b8a','#5f594f'],
  clay:['#5b2f1b','#b3673f','#d9956a','#93502f','#4d2715']
}
/** A round body of a material between two points across it. */
export function matter(c,kind,x1,y1,x2,y2){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  kinds[kind].forEach((colour,i)=>g.addColorStop([0,.24,.38,.7,1][i],colour))
  return g
}
/** A rod or bar from left to right or top to bottom, shaded across its thin side. */
export function bar(c,kind,x,y,w,h,r=2){
  c.fillStyle=w>h?matter(c,kind,x,y,x,y+h):matter(c,kind,x,y,x+w,y)
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
/** The table top on which an exhibit stands. */
export function top(c,y=262){
  const g=c.createLinearGradient(0,y,0,320)
  g.addColorStop(0,'#8a6242');g.addColorStop(.07,'#6d4a30');g.addColorStop(1,'#2e1d12')
  c.fillStyle=g;c.fillRect(0,y,480,320-y)
}
export function shadow(c,x,y,w,h=7){c.fillStyle='#0006';c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()}
/** A path through points, smooth if round. */
export function shape(c,points,round=false,closed=true){
  c.beginPath()
  if(!round)points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  else{
    const n=points.length,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
    if(closed)c.moveTo(...mid(points[n-1],points[0]))
    else c.moveTo(...points[0])
    for(let i=0;i<(closed?n:n-1);i++)c.quadraticCurveTo(...points[i],...mid(points[i],points[(i+1)%n]))
    if(!closed)c.lineTo(...points[n-1])
  }
  if(closed)c.closePath()
}
/** Glass: a faint body with bright edges. */
export function glass(c,x,y,w,h,r=8){
  const g=c.createLinearGradient(x,0,x+w,0)
  g.addColorStop(0,'#cfeaf055');g.addColorStop(.12,'#cfeaf014');g.addColorStop(.8,'#cfeaf00c');g.addColorStop(1,'#cfeaf044')
  c.fillStyle=g;c.strokeStyle='#d8eef28c';c.lineWidth=1.4
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke()
  c.strokeStyle='#ffffff70';c.lineWidth=2;c.beginPath();c.moveTo(x+w*.16,y+h*.18);c.lineTo(x+w*.16,y+h*.62);c.stroke()
}
export function flame(c,x,y,h,time,colour='#ffb347',core='#fff3c4'){
  if(h<1)return
  const sway=Math.sin(time*7)*h*.05+Math.sin(time*11.3)*h*.03
  const light=c.createRadialGradient(x,y-h*.4,0,x,y-h*.4,h*2.4)
  light.addColorStop(0,colour+'66');light.addColorStop(1,colour+'00');c.fillStyle=light;disc(c,x,y-h*.4,h*2.4)
  for(const [part,tint] of [[1,colour],[.58,core]]){
    c.fillStyle=tint;c.beginPath();c.moveTo(x+sway*part,y-h*part)
    c.bezierCurveTo(x+h*.12*part,y-h*.6*part,x+h*.27*part,y-h*.3*part,x,y)
    c.bezierCurveTo(x-h*.27*part,y-h*.3*part,x-h*.12*part,y-h*.6*part,x+sway*part,y-h*part);c.fill()
  }
}
export function words(c,text,x,y,{colour='#e6eeec',size=13,align='center',bold=false}={}){
  c.fillStyle=colour;c.font=`${bold?'620 ':''}${size}px Inter Variable,Inter,sans-serif`;c.textAlign=align;c.fillText(text,x,y)
}
/** Chance that is the same on each visit. */
export function dice(seed){return ()=>{seed=seed*16807%2147483647;return seed/2147483647}}
export const held=(value,least,most)=>Math.max(least,Math.min(most,value))
