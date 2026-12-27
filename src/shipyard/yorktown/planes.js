import {area,areas,line,many,ring} from '../../resolution/pen.js'
import {BOOT,DIM,GLASS,PALE} from '../steel/parts.js'

/** The three aircraft of the Yorktown at Midway, the Buffalo of the Lexington in 1941, the two of the Saratoga in 1945 and two of those meant for the Graf Zeppelin in metres, nose at 0 and tail behind it: outlines simplified, length and span as published. */
const SEA=['#6f8496','#b4bdc2'],thin={w:.3}
const types={
  wildcat:{l:8.8,span:11.6,fold:4.3,tilt:.2,
    body:[[0,1.5],[-.1,2.2],[-.6,2.45],[-2.3,2.55],[-4.7,2.5],[-7.3,2.15],[-7.6,2.2],[-8,3.25],[-8.5,3.3],[-8.8,2.6],[-8.75,1.9],[-8,1.7],[-6,1.35],[-3.6,.95],[-1.4,.9],[-.2,1.15]],glass:[[-2.3,2.55],[-2.7,3.05],[-3.7,3.1],[-4.7,2.5]],wheel:[-1.9,.33],
    top:[[0,.35],[-.15,.72],[-1.6,.76],[-1.7,5.5],[-2.1,5.8],[-3.1,5.75],[-3.6,.72],[-6.8,.4],[-7.1,2],[-7.4,2.1],[-8.1,2],[-8.2,.2],[-8.8,.05]]},
  buffalo:{l:7.8,span:10.67,tilt:.22,
    body:[[0,1.5],[-.1,2.25],[-.5,2.5],[-1.9,2.65],[-4.6,2.55],[-6.4,2.2],[-6.7,3.1],[-7.2,3.2],[-7.7,2.7],[-7.75,1.9],[-7,1.65],[-5,1.2],[-3.2,.85],[-1.3,.8],[-.2,1.05]],glass:[[-1.9,2.65],[-2.4,3.15],[-4.4,3.1],[-5.6,2.4]],wheel:[-1.6,.34],
    top:[[0,.35],[-.15,.72],[-1.5,.76],[-1.6,2.4],[-2,5],[-2.5,5.33],[-3,5.1],[-3.5,2.4],[-3.6,.72],[-6,.38],[-6.2,1.9],[-6.5,2.05],[-7.1,1.95],[-7.2,.2],[-7.8,.05]]},
  dauntless:{l:10.1,span:12.7,tilt:.17,
    body:[[0,1.7],[-.1,2.35],[-1,2.6],[-2.6,2.65],[-6.4,2.6],[-8.7,2.4],[-9.1,3.6],[-9.7,3.65],[-10.1,2.9],[-10,2.1],[-8,1.75],[-5.4,1.3],[-3.2,1.05],[-1.2,1.05],[-.2,1.35]],glass:[[-2.6,2.65],[-3,3.2],[-6,3.2],[-6.5,2.6]],wheel:[-2.5,.4],bomb:[-3.2,.85],
    top:[[0,.35],[-.15,.7],[-2.5,.72],[-2.6,2.2],[-3.4,6],[-3.8,6.35],[-4.6,6.2],[-5,2.2],[-5.1,.7],[-8.4,.32],[-8.5,2.3],[-8.8,2.45],[-9.6,2.3],[-9.6,.2],[-10.1,.05]]},
  devastator:{l:10.7,span:15.2,fold:7.9,tilt:.16,
    body:[[0,1.7],[-.1,2.45],[-1.2,2.7],[-2.5,2.75],[-7.3,2.7],[-9.3,2.45],[-9.6,3.7],[-10.3,3.75],[-10.7,2.9],[-10.6,2.1],[-8.4,1.75],[-5.6,1.2],[-3,1],[-1.2,1.05],[-.2,1.35]],glass:[[-2.4,2.75],[-2.8,3.4],[-7,3.35],[-7.5,2.7]],wheel:[-2.6,.45],
    top:[[0,.35],[-.15,.72],[-2.5,.75],[-2.6,3.2],[-3.2,7.2],[-3.6,7.6],[-4.6,7.4],[-5.8,3.2],[-5.9,.75],[-8.9,.35],[-9,2.5],[-9.3,2.7],[-10.2,2.5],[-10.3,.2],[-10.7,.05]]},
  hellcat:{l:10.24,span:13.05,fold:4.93,tilt:.19,
    body:[[0,1.6],[-.1,2.35],[-.7,2.65],[-2.4,2.8],[-3.2,2.95],[-5.6,2.85],[-8,2.4],[-8.5,2.45],[-9,3.55],[-9.5,3.6],[-10.1,2.9],[-10.24,2],[-9,1.75],[-6.5,1.3],[-4,.95],[-1.6,.85],[-.2,1.15]],glass:[[-3.2,2.95],[-3.6,3.45],[-4.7,3.5],[-5.7,2.85]],wheel:[-2.2,.41],
    top:[[0,.4],[-.15,.8],[-2,.85],[-2.2,2.2],[-2.35,6.2],[-2.8,6.5],[-4.4,6.4],[-4.9,2.2],[-5,.8],[-8.2,.4],[-8.4,2.7],[-8.7,2.85],[-9.6,2.7],[-9.7,.2],[-10.24,.05]]},
  avenger:{l:12.2,span:16.5,fold:5.8,tilt:.15,
    body:[[0,1.9],[-.1,2.7],[-1,3],[-2.8,3.1],[-7.9,3.05],[-9.9,2.6],[-10.3,4.1],[-11.1,4.15],[-12.1,3],[-12.2,2.3],[-10,1.9],[-8.6,1.35],[-7.6,1],[-4,.9],[-1.6,1],[-.2,1.4]],glass:[[-2.9,3.1],[-3.3,3.75],[-7.2,3.75],[-8,3.05]],wheel:[-3.1,.45],
    top:[[0,.4],[-.15,.85],[-2.7,.9],[-2.9,3],[-3.5,7.7],[-3.9,8.25],[-5.3,8.1],[-6,3],[-6.1,.9],[-10,.45],[-10.2,3],[-10.5,3.2],[-11.5,3],[-11.7,.25],[-12.2,.05]]},
  bf109:{l:8.76,span:11.08,fold:4.6,tilt:.19,cross:true,paint:['#7d8a80','#b9c4c8'],
    body:[[0,1.55],[-.6,1.9],[-1.2,2.1],[-2.6,2.2],[-4.6,2.15],[-7.2,1.95],[-7.5,2.05],[-7.9,2.9],[-8.4,2.95],[-8.76,2.3],[-8.7,1.8],[-7.6,1.6],[-5,1.2],[-3.2,1],[-1.6,.95],[-.5,1.15]],glass:[[-2.7,2.2],[-3.1,2.65],[-4.1,2.68],[-4.9,2.14]],wheel:[-1.9,.33],
    top:[[0,.1],[-.6,.34],[-2,.42],[-2.1,1.4],[-2.45,5.1],[-2.75,5.54],[-3.5,5.45],[-4.1,1.4],[-4.2,.44],[-7.3,.24],[-7.4,1.6],[-7.6,1.75],[-8.3,1.65],[-8.4,.15],[-8.76,.05]]},
  stuka:{l:11,span:13.8,fold:5,tilt:.13,cross:true,paint:['#77857b','#b9c4c8'],gear:true,
    body:[[0,2],[-.5,2.35],[-1.3,2.55],[-2.7,2.7],[-7.4,2.6],[-9.4,2.35],[-9.7,3.7],[-10.4,3.75],[-10.9,3],[-11,2.2],[-9.6,2],[-7,1.6],[-4.6,1.3],[-2.6,1.25],[-1.3,1.2],[-.4,1.6]],glass:[[-2.8,2.7],[-3.3,3.4],[-6.4,3.35],[-7.5,2.6]],wheel:[-2.5,.42],bomb:[-3.6,.85],
    top:[[0,.1],[-.5,.45],[-2.3,.55],[-2.4,2],[-3.1,6.4],[-3.5,6.9],[-4.6,6.8],[-5.1,2],[-5,.6],[-9,.35],[-9.1,2.4],[-9.4,2.5],[-10.5,2.4],[-10.6,.2],[-11,.05]]}
}
/** Rounded through the points: k steps from one to the next. */
const round=(list,k,close=true)=>k<2?list:list.flatMap((b,i)=>{const n=list.length,at=j=>close?list[(j+n)%n]:list[Math.max(0,Math.min(n-1,j))],[a,c,d]=[at(i-1),at(i+1),at(i+2)];if(!close&&i===n-1)return [b];return Array.from({length:k},(_,j)=>{const t=j/k;return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t*.8+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t*.8+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t*.8+(c[m]-b[m])*t*.4))})})
const star=(x,y,r,turn=0)=>Array.from({length:10},(_,i)=>{const a=turn+Math.PI/2+i*Math.PI/5,k=i%2?r*.4:r;return [x+k*Math.cos(a),y+k*Math.sin(a)]})
const beams=(x,y,r,k)=>[[1,0],[0,1]].map(([a,b])=>area([[x-(a?r:k),y-(b?r:k)],[x+(a?r:k),y-(b?r:k)],[x+(a?r:k),y+(b?r:k)],[x-(a?r:k),y+(b?r:k)]],k>r*.3?'#f4f2ea':'#2b2b2b',{w:0}))
const mark=(x,y,r,w,turn,cross)=>cross?[beams(x,y,r,r*.36),beams(x,y,r,r*.22)]:w<.3?[ring(x,y,r,{f:'#33506e',w:w*.6}),area(star(x,y,r*.96,turn),'#f4f2ea',{w:0})]:ring(x,y,r,{f:PALE,w:.3})
/** From the side, standing on its wheels. The nose lies at x and points ahead with s 1, astern with -1. Thin lines (w) bring the fine details. */
export function planeSide(kind,x,z,s=1,w=.45){
  const t=types[kind],[BLUE,GREY]=t.paint||SEA,[a0,r]=t.wheel,q=([a,b])=>[x+s*a,z+b+(a-a0)*t.tilt],o={w},fine=w<.3,k=fine?4:1
  const [f,,m,e]=t.glass,frames=fine?[.25,.5,.75].map(u=>[q([f[0]+(e[0]-f[0])*u,f[1]]),q([f[0]+(e[0]-f[0])*u,m[1]+.02])]):[]
  return [line([q([a0,r]),q([a0+.15,1.25])],{w:w*3,c:DIM}),area(round(t.body,k).map(q),BLUE,o),area([...round(t.body.slice(-6),k,false),t.body[0]].map(q),GREY,{w:0,o:.6}),area(round(t.glass,1).map(q),GLASS,{w:w*.7}),
    fine?[many(frames,{w:.14,c:PALE}),many([[[-1.35,1.05],[-1.35,2.5]],[[t.l*-.93,2.05],[t.l*-.93,3.2]],[[-t.l*.6,1.6],[-t.l*.6,2.4]],[[-1.35,1.75],[-t.l*.82,2.15]]].map(l=>l.map(q)),{w:.12,c:'#3c4c59'}),area([[-1.75,1.32],[-2.3,1.48],[-3.4,1.42],[-4.1,1.28],[-3.4,1.2],[-2.2,1.2]].map(q),'#56697a',{w:.14}),ring(...q([-t.l*.94,.2+(t.l*.94+a0)*t.tilt]),.17,{f:BOOT,w:.14}),line([q([-t.l*.94,.2+(t.l*.94+a0)*t.tilt]),q([-t.l*.92,1.9])],{w:.3,c:DIM})]:'',
    t.gear?area([[a0+.5,1.35],[a0-.6,1.35],[a0-.75,.25],[a0+.45,.25]].map(q),BLUE,{w:w*.8}):'',ring(...q([a0,r]),r,{f:BOOT,w:w*.7}),fine?ring(...q([a0,r]),r*.45,{f:PALE,w:.12}):'',
    t.bomb?area([[.7,.05],[.2,.25],[-.7,.2],[-.95,.05],[-.7,-.15],[.2,-.2]].map(([a,b])=>q([t.bomb[0]+a,t.bomb[1]+b])),'#5d6b52',{w:w*.6}):'',line([q([.08,.55]),q([.08,3.3])],{w:w*1.6,c:DIM}),mark(...q([-t.l*.68,1.98]),.42,w,0,t.cross)]
}
/** From above. turn: bearing in degrees, folded: with folded wings where the aircraft had them. */
export function planeAbove(kind,x,y,turn=0,folded,w=.45){
  const t=types[kind],[BLUE]=t.paint||SEA,c=Math.cos(turn*Math.PI/180),k=Math.sin(turn*Math.PI/180),most=folded&&t.fold?t.fold/2:99,fine=w<.3,q=([a,h])=>[x+(a+t.l/2)*c-h*k,y+(a+t.l/2)*k+h*c],two=list=>[...list.map(q),...list.map(([a,h])=>q([a,-h])).reverse()],sides=[1,-1]
  const cut=t.top.flatMap((p,i)=>{const n=t.top[(i+1)%t.top.length],at=[p[0]+(n[0]-p[0])*(most-p[1])/(n[1]-p[1]||1),most];return [...p[1]<=most?[p]:[],...(p[1]<=most)!==(n[1]<=most)?[at]:[]]})
  const wide=t.span/2
  return [area(two(cut),BLUE,{w}),fine?many(sides.flatMap(s=>[[[-1.35,s*.72],[-1.35,0]],[[-t.l*.93,s*.3],[-t.l*.93,s*(t.fold===4.3?1.8:2)]],...most>4?[[[t.top[3][0]-(t.top[3][0]-t.top[6][0])*.72,s*wide*.32],[t.top[3][0]-(t.top[3][0]-t.top[6][0])*.62,s*wide*.93]],[[t.top[2][0]-.4,s*1.1],[t.top[4][0]-.35,s*wide*.92]]]:[]].map(l=>l.map(q))),{w:.13,c:'#3c4c59'}):'',
    area(two(t.glass.filter((p,i)=>i!==1&&i!==2).flatMap(([a])=>[[a,.32]])),GLASS,{w:w*.6}),line([q([.05,-1.5]),q([.05,1.5])],{w:w*1.2,c:DIM}),most>4?sides.map(s=>mark(...q([t.top[4][0]-.55,s*(wide-1.7)]),.6,w,(turn-90)*Math.PI/180,t.cross)):'']
}
/** From ahead with folded wings, as the hangar held them. */
export const planeFront=(kind,y,z)=>{const t=types[kind],[BLUE]=t.paint||SEA,h=Math.min(5.4,t.fold||t.span*.5)/2;return [areas([1,-1].map(s=>[[y,z+1.5],[y+s*h,z+1.75],[y+s*h,z+1.95],[y,z+1.85]]),BLUE,thin),ring(y,z+1.9,.72,{f:BLUE,w:.4}),ring(y,z+1.9,.24,{f:DIM,w:.3}),[1,-1].map(s=>line([[y+s*1.4,z+.35],[y+s*.9,z+1.6]],{w:.9,c:DIM})),[1,-1].map(s=>ring(y+s*1.4,z+.35,.33,{f:BOOT,w:.2})),many([[[y-1.1,z+.9],[y+1.1,z+2.9]]],{w:.5,c:DIM})]}
