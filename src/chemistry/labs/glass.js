import {ink} from '../../labs/bench.js'

// Glassware and tools that the experiments of the chemistry laboratory draw with. Every sheet is 400 units high; frame() says how wide it is.
export const TAU=2*Math.PI
/** Scales a sheet to 400 units of height. Words keep their size on the screen. */
export function frame(c,w,h){
  const k=h/400,size=Math.min(17,13/k)
  c.scale(k,k)
  return {W:w/k,k,words(text,x,y,{color=ink.soft,align='left',bold=false,big=1}={}){c.font=`${bold?'650 ':''}${size*big}px Inter Variable,Inter,sans-serif`;c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y)}}
}
export const shape=(c,points,close)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()}
/** The edge of a table under the apparatus. */
export function top(c,W,y=352){const g=c.createLinearGradient(0,y,0,400);g.addColorStop(0,'#3a4a4d');g.addColorStop(.12,'#253236');g.addColorStop(1,'#141d20');c.fillStyle=g;c.fillRect(0,y,W,400-y);c.fillStyle='#ffffff22';c.fillRect(0,y,W,1.2)}
const wall='#cfe6ea'
/** Draws the outline of a glass twice, for its thickness, and a streak of light on its left. */
export function glass(c,path,{streak}={}){
  c.save();c.strokeStyle=wall+'30';c.lineWidth=6;path();c.stroke();c.strokeStyle=wall+'c8';c.lineWidth=1.6;path();c.stroke();c.restore()
  if(streak){const [x,y,h]=streak;c.save();c.strokeStyle='#ffffff50';c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h);c.stroke();c.restore()}
}
/** A beaker with its liquid. x is its middle, y its foot. level goes from 0 to 1. */
export function beaker(c,x,y,w,h,{color,level=.7,opacity=.55}){
  const l=x-w/2,r=x+w/2,at=y-3-(h-10)*level
  if(color&&level>0){
    c.save();c.globalAlpha=opacity;c.fillStyle=color;c.beginPath();c.moveTo(l+3,at);c.lineTo(l+3,y-12);c.quadraticCurveTo(l+3,y-3,l+13,y-3);c.lineTo(r-13,y-3);c.quadraticCurveTo(r-3,y-3,r-3,y-12);c.lineTo(r-3,at);c.fill()
    c.globalAlpha=Math.min(1,opacity+.25);c.beginPath();c.ellipse(x,at,w/2-3,Math.min(9,w*.06),0,0,TAU);c.fill()
    c.globalAlpha=.3;c.strokeStyle='#fff';c.lineWidth=1;c.stroke();c.restore()
  }
  glass(c,()=>{c.beginPath();c.moveTo(l-6,y-h-4);c.quadraticCurveTo(l,y-h,l,y-h+8);c.lineTo(l,y-13);c.quadraticCurveTo(l,y,l+13,y);c.lineTo(r-13,y);c.quadraticCurveTo(r,y,r,y-13);c.lineTo(r,y-h)},{streak:[l+11,y-h+18,h*.5]})
  return at
}
/** A Bunsen burner. x is the middle of its tube, y its foot. Gives back the height of its mouth. */
export function burner(c,x,y){
  const g=c.createLinearGradient(x-9,0,x+9,0);g.addColorStop(0,'#6b7478');g.addColorStop(.35,'#e2e8ea');g.addColorStop(1,'#596266')
  c.fillStyle='#465156';c.beginPath();c.moveTo(x-34,y);c.quadraticCurveTo(x-30,y-13,x-9,y-15);c.lineTo(x+9,y-15);c.quadraticCurveTo(x+30,y-13,x+34,y);c.fill()
  c.strokeStyle='#8c5b36';c.lineWidth=7;c.beginPath();c.moveTo(x-24,y-6);c.quadraticCurveTo(x-60,y-6,x-84,y+10);c.stroke()
  c.fillStyle=g;c.fillRect(x-8,y-94,16,80);c.fillStyle='#b9893f';c.fillRect(x-11,y-40,22,15);c.fillStyle='#1a2326';c.beginPath();c.arc(x,y-32,4,0,TAU);c.fill()
  return y-94
}
/** A flame that flickers with the time t. color tints its outer cone, strength from 0 to 1 says how much. */
export function flame(c,x,y,h,t,color='#4a8dff',strength=.35){
  const cone=(wide,high,fill)=>{
    const s=Math.sin(t*9)*3+Math.sin(t*15.7)*2
    c.beginPath();c.moveTo(x-wide*.55,y);c.bezierCurveTo(x-wide*1.25,y-high*.35,x-wide*.5+s*.3,y-high*.7,x+s,y-high-s);c.bezierCurveTo(x+wide*.5+s*.3,y-high*.7,x+wide*1.25,y-high*.35,x+wide*.55,y);c.closePath();c.fillStyle=fill;c.fill()
  }
  c.save();c.globalCompositeOperation='lighter'
  const glow=c.createRadialGradient(x,y-h*.5,0,x,y-h*.5,h*1.15);glow.addColorStop(0,color+hex(.5*strength));glow.addColorStop(1,color+'00');c.fillStyle=glow;c.fillRect(x-h*1.2,y-h*1.8,h*2.4,h*2.4)
  const outer=c.createLinearGradient(0,y,0,y-h);outer.addColorStop(0,'#3a6cff66');outer.addColorStop(.3,color+hex(.35+.6*strength));outer.addColorStop(.85,color+hex(.25+.6*strength));outer.addColorStop(1,color+'00')
  c.filter='blur(1.5px)';cone(h*.17,h,outer);c.filter='none'
  const inner=c.createLinearGradient(0,y,0,y-h*.42);inner.addColorStop(0,'#7fd0ff30');inner.addColorStop(1,'#a9e4ffd0');cone(h*.085,h*.42,inner)
  c.restore()
}
export const hex=v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')
/** Mixes two colours such as #ff8000; k from 0 to 1 goes to the second. */
export const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
/** Rising bubbles. add(x,y) sets one free, move(seconds,surface) lets them rise, draw(c) shows them. */
export function bubbles(limit=160){
  const all=[]
  return {all,add(x,y,r=1+Math.random()*2.2){if(all.length<limit)all.push({x,y,r,s:Math.random()*9})},
    move(dt,surface){for(const b of all){b.y-=(38+b.r*14)*dt;b.x+=Math.sin(b.y*.12+b.s)*12*dt}for(let i=all.length;i--;)if(all[i].y<surface)all.splice(i,1)},
    draw(c){c.save();c.strokeStyle='#eefaffb0';c.fillStyle='#ffffff30';c.lineWidth=.9;for(const {x,y,r} of all){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke()}c.restore()}}
}
/** The frame of a diagram with its axes. Gives back x(v) and y(v). */
export function diagram(c,sheet,{x,y,w,h,from,to,bottom,upto,across,up,ticks=[],steps=[]}){
  const X=v=>x+(v-from)/(to-from)*w,Y=v=>y+h-(v-bottom)/(upto-bottom)*h
  c.save();c.fillStyle='#0a1316b0';c.fillRect(x,y,w,h);c.strokeStyle=ink.grid;c.lineWidth=1
  for(const [v] of ticks){shape(c,[[X(v),y],[X(v),y+h]]);c.stroke()}
  for(const [v] of steps){shape(c,[[x,Y(v)],[x+w,Y(v)]]);c.stroke()}
  c.strokeStyle=ink.line;c.lineWidth=1.4;shape(c,[[x,y],[x,y+h],[x+w,y+h]]);c.stroke();c.restore()
  for(const [v,text] of ticks)sheet.words(text,X(v),y+h+16,{align:'center',big:.88})
  for(const [v,text] of steps)sheet.words(text,x-6,Y(v)+4,{align:'right',big:.88})
  if(across)sheet.words(across,x+w,y+h+33,{align:'right',big:.88});if(up)sheet.words(up,x,y-9,{big:.88})
  return {X,Y}
}
