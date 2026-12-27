import {drum,gone,letter,place,upright} from './tools.js'
// Small helps for the computers: signs, faces of racks, lamps and valves.
/** The front of a box: draw with x to the right, y towards the viewer and z down. */
export const face=(k,at,draw,lean=0)=>k.at(at,[Math.PI/2-lean,0,0],draw)
/** Words or figures that lie flat, centred on a place. */
export function words(k,text,[x,y,z],size,look){
  const step=size*.72,signs=[...String(text)]
  signs.forEach((sign,i)=>{if(sign!==' ')letter(k,{0:'O',1:'I'}[sign]||sign,[x+(i-(signs.length-1)/2)*step,y,z],size,look)})
}
/** Lamps in groups that go on and off by themselves, many of them as plain boxes. spots: [x,y,z] on the present face, groups: how many patterns, pace: seconds of a step, off() hides them all. */
export function lamps(k,spots,r,look,{groups=6,pace=.16,share=.5,seed=1,off=()=>false}={}){
  for(let g=0;g<groups;g++){
    const mine=spots.filter((_,i)=>(i*7+(i>>2)*3+seed)%groups===g)
    if(!mine.length)continue
    k.moves(t=>{if(off())return gone();const s=Math.floor(t/pace),q=Math.sin((s+1)*(12.9898+g*7.13)+g*4.1+seed)*43758.5;return q-Math.floor(q)<share?place(0,0,0):gone()},()=>{for(const p of mine)spots.length>60?k.box(p,[r*1.7,r*1.6,r*1.7],look):upright(k,drum(0,r*.8,r),look,p,8)})
  }
}
/** An electron valve that stands: glass, silvered top, glowing wire and base. */
export function valve(k,at,s=1){
  k.at(at,[],()=>{
    upright(k,drum(0,.16,.1),['#1c1a19','enamel'],[0,0,0],12);upright(k,[[.16,.09],[.2,.12],[.46,.12],[.56,.07],[.6,0]],['#cfdfe2','lens'],[0,0,0],14)
    upright(k,drum(.2,.42,.06),['#55595c','metal'],[0,0,0],10);upright(k,drum(.42,.47,.03),['#ff9a3c','shade'],[0,0,0],8)
  },s)
}
/** A figure of seven strokes on a face, each lit while on(figure) says so. show(t) gives the figure from 0 to 9, or -1 for none. */
const seven=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011']
export function sevenSegments(k,[x,y,z],size,look,show){
  const w=size*.5,h=size,u=size*.09,spots=[[0,-h/2,1],[-w/2,-h/4,0],[w/2,-h/4,0],[0,0,1],[-w/2,h/4,0],[w/2,h/4,0],[0,h/2,1]]
  spots.forEach(([a,b,flat],i)=>k.moves(t=>{const n=show(t);return n>=0&&seven[n][i]==='1'?place(x+a,y,z+b):gone()},()=>k.box([0,0,0],flat?[w-u*1.3,u*.3,u]:[u,u*.3,h/2-u*1.3],look)))
}
/** How far a wheel of a counter has turned, in steps, when the value goes from one whole number to the next. value(n) is what the wheel counts. */
export const steps=(t,pace,value,ease)=>{const n=Math.floor(Math.max(0,t)/pace),f=ease(Math.max(0,t)-n*pace,0,pace*.45);return value(n)+(value(n+1)-value(n))*f}
