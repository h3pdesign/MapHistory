import {part,line,area,areas,many,box,ring,words,sheet,span,arc,n,INK} from '../../resolution/pen.js'
import {PALE,DIM,BOOT,GLASS,HEAT,ROOM,BLUE,bar,man,ruler} from './parts.js'
import {screw} from './fit.js'

/** What an ocean liner has and a warship has not: furniture, coal-fired boilers, davits, ventilators, domes. Ten units are one metre. */
const WOODEN='#b98d5d',SEAT='#a8605a',LINEN='#fbf8ee',COAL='#4b4642',thin={w:.25},both=f=>[1,-1].map(f)
const keelBoat=[[-4.65,2.3],[-4.5,1.4],[-4.1,.55],[-3.3,.12],[0,0],[3.3,.12],[4.1,.55],[4.5,1.4],[4.65,2.3],[3.2,2.02],[0,1.9],[-3.2,2.02]]
const chair=(x,z,s)=>line([[x+s*.2,z],[x+s*.2,z+.42],[x-s*.2,z+.42],[x-s*.2,z+.9]],{w:.3,c:SEAT})
const people=(a,b,z,step)=>span(a,b,step).map(q=>man(q,z+.05))
/** Places of the furnaces in a boiler, four or three, in shares of its radius. */
const FIRES=[[-.66,.98],[-.24,.62],[.24,.62],[.66,.98]]
export const THREE=[[-.56,.86],[0,.56],[.56,.86]]
/** A coal-fired boiler from its end: shell, furnaces and tubes. */
export const boilerEnd=(y,z,r,w=.5,fine,fires=FIRES)=>[ring(y,z+r,r,{f:'#efe3dc',w}),ring(y,z+r,r*.95,{w:w*.4}),fine?areas(span(-9,9,1).flatMap(i=>span(0,8,1).map(k=>[y+i*r*.083,z+r*1.12+k*r*.083])).filter(([a,b])=>Math.hypot(a-y,b-z-r)<r*.86&&Math.abs(Math.abs(a-y)-r*.29)>r*.05).map(([a,b])=>arc(a,b,r*.028,r*.028,0,Math.PI*2,8)),BOOT,{w:0}):many(span(-3,3,1).map(i=>[[y+i*r*.2,z+r*1.15],[y+i*r*.2,z+r*(1.8-Math.abs(i)*.09)]]),{w:w*1.4,c:DIM}),
  fires.map(([a,b])=>{const u=y+a*r,v=z+b*r-r*.18;return [ring(u,v,r*.2,{f:HEAT,w:w*.8}),ring(u,v,r*.09,{f:BOOT,w:w*.4}),fine?[many([[[u-r*.19,v-r*.02],[u+r*.19,v-r*.02]]],{w:w*.8}),box(u-r*.1,v+r*.01,u+r*.1,v+r*.12,'#e98b4a',{w:w*.5})]:'']})]
/** The same boiler from the side. ends: 2 is fired from both ends. */
export const boilerSide=(x,x2,z,d,ends=2)=>[box(x,z,x2,z+d,'#efe3dc',{w:.5}),many([.25,.5,.75].map(k=>[[x+(x2-x)*k,z],[x+(x2-x)*k,z+d]]),{w:.35}),many([.42,.5,.58,.66,.74].map(k=>[[x+.7,z+d*k],[x2-(ends>1?.7:1.3),z+d*k]]),{w:.2,c:DIM}),
  (ends>1?[[x,1],[x2,-1]]:[[x2,-1]]).map(([q,s])=>[area([[q,z+d*.18],[q+s*(x2-x)*.3,z+d*.18],[q+s*(x2-x)*.3,z+d*.33],[q,z+d*.33]],HEAT,{w:.35}),area([[q,z+d*.38],[q-s*.45,z+d*.5],[q-s*.45,z+d],[q,z+d]],PALE,{w:.4})])]
/** Furniture of rooms, from the side and in the cross-section alike: from, to, floor, ceiling. */
export const furnish={
  cabin:(a,b,z,z2)=>b-a<1.6?'':[box(a+.15,z+.35,a+Math.min(2,(b-a)*.55),z+.6,LINEN,thin),box(a+.15,z,a+Math.min(2,(b-a)*.55),z+.35,WOODEN,thin),box(a+.15,z+.35,a+.5,z+.8,LINEN,thin),b-a>3?[box(b-.9,z,b-.2,z+.8,WOODEN,thin),box(b-.8,z+1.1,b-.3,Math.min(z2-.3,z+1.8),GLASS,thin)]:''],
  bunk:(a,b,z)=>span(a+.2,b-1.7,2.4).map(q=>[many([[[q,z],[q,z+1.9]],[[q+1.6,z],[q+1.6,z+1.9]]],{w:.35}),[.4,1.3].map(k=>box(q,z+k,q+1.6,z+k+.16,'#e6cfa3',thin))]),
  dining:(a,b,z)=>[span(a+1.6,b-1.4,2.7).map(q=>[box(q-.6,z+.72,q+.6,z+.8,LINEN,thin),line([[q,z],[q,z+.72]],{w:.4}),chair(q-.85,z,1),chair(q+.85,z,-1)]),b-a>9?people(a+3,b-2,z,8.1):''],
  lounge:(a,b,z,z2)=>[span(a+1.1,b-1,3.4).map(q=>[area([[q-.45,z],[q+.45,z],[q+.45,z+.45],[q-.2,z+.45],[q-.3,z+1.1],[q-.5,z+1.1]],SEAT,thin),q+1.5<b-.5?[box(q+.75,z+.55,q+1.35,z+.63,WOODEN,thin),line([[q+1.05,z],[q+1.05,z+.55]],{w:.35})]:'']),many(span(a+.7,b-.5,1.7).map(q=>[[q,z2-.7],[q,z2]]),{w:.2,c:WOODEN}),b-a>8?people(a+4,b-1.5,z,7.3):''],
  galley:(a,b,z,z2)=>[span(a+.3,b-1.5,1.9).map((q,i)=>[box(q,z,q+1.5,z+.85,i%3?BOOT:PALE,thin),i%3?ring(q+.75,z+.45,.2,{f:HEAT,w:.2}):'',box(q+.3,z+.85,q+.7,z+1.1,'#c98f55',thin)]),b-a>5?man((a+b)/2+.4,z+.05):''],
  stair:(a,b,z,z2)=>{const w=Math.min(4,b-a-.4),c=(a+b)/2,steps=span(0,7,1).flatMap(i=>[[c-w/2+w*i/8,z+(z2-z)*i/8],[c-w/2+w*i/8,z+(z2-z)*(i+1)/8]]);return w<1?'':[line([...steps,[c+w/2,z2]],{w:.7,c:WOODEN}),line([[c-w/2,z+.9],[c+w/2-(w*.9/(z2-z)),z2]],{w:.4,c:WOODEN})]},
  uptake:(a,b,z,z2)=>many([.3,.5,.7].map(k=>[[a+(b-a)*k,z],[a+(b-a)*k,z2]]),{w:.4,c:'#a8452f'}),
  mail:(a,b,z)=>span(a+.5,b-.4,.8).map((q,i)=>[ring(q,z+.35,.34,{f:'#cdbb90',w:.25}),i%2?ring(q-.4,z+.92,.32,{f:'#cdbb90',w:.25}):'']),
  coalFire:(a,b,z)=>people(a+1.6,b-1,z,7),
  scotch:(a,b,z,z2)=>boilerSide(a,b,z+.45,5.45,b-a>5?2:1),
  lp:(a,b,z)=>{const c=z+3.7,m=(a+b)/2,h=(b-a)/2-1.6;return [bar([a,c],[b,c],.5,DIM),area([[m-h,c-1.7],[m-h*.5,c-2.4],[m+h*.55,c-2.4],[m+h,c-1.7],[m+h,c+1.7],[m+h*.55,c+2.4],[m-h*.5,c+2.4],[m-h,c+1.7]],'#dfe3e4',{w:.6}),many(span(m-h+1,m+h-1,.8).map(q=>[[q,c-1.7],[q,c+1.7]]),{w:.25}),box(m-h*.55,z+.1,m-h*.35,c-2.3,DIM,thin),box(m+h*.35,z+.1,m+h*.55,c-2.3,DIM,thin),man(a+1,z+.05),man(b-1,z+.05)]},
  stowage:(a,b,z,z2)=>span(a+.4,b-1.5,1.9).map((q,i)=>[box(q,z,q+1.5,z+1.1,'#d8cba8',thin),z2-z>3&&i%3?box(q+.2,z+1.1,q+1.6,z+2+i%2*.3,'#cdbb90',thin):'']),
  winch:(a,b,z)=>span(a+1.4,b-1,3).map(q=>[box(q-.8,z,q+.8,z+.35,DIM,thin),ring(q,z+.8,.55,{f:PALE,w:.4})]),
  shelves:(a,b,z,z2)=>b-a<1?'':[many([.6,1.2,1.8].filter(k=>z+k<z2-.3).map(k=>[[a+.2,z+k],[b-.2,z+k]]),{w:.3,c:WOODEN}),span(a+.4,b-.6,.7).map((q,i)=>box(q,z+.6*(i%3),q+.42,z+.6*(i%3)+.35,i%2?'#cdbb90':'#a9b59a',{w:.15}))]
}
/** The cross-section shows boilers and turbines from their ends. */
export const across={
  scotch:(a,b,z)=>{const k=Math.max(1,Math.round((b-a)/5.9)),w=(b-a)/k;return span(0,k-1,1).map(i=>boilerEnd(a+(i+.5)*w,z+.45,Math.min(2.72,w*.47)))},
  lp:(a,b,z)=>{const k=b-a>8?[-1,1]:[0];return k.map(s=>{const y=(a+b)/2+s*2.95,r=k.length>1?2.4:1.7;return [ring(y,z+3.7,r,{f:PALE,w:.6}),ring(y,z+3.7,r*.72,{w:.4}),many(span(0,23,1).map(i=>{const t=i*Math.PI/12;return [[y+r*.72*Math.cos(t),z+3.7+r*.72*Math.sin(t)],[y+r*.94*Math.cos(t),z+3.7+r*.94*Math.sin(t)]]}),{w:.25}),ring(y,z+3.7,.25,{f:DIM,w:.4}),both(q=>box(y+q*r*.7-.2,z+.1,y+q*r*.7+.2,z+3.7-r*.72,DIM,thin))]})}
}
/** A lifeboat that hangs in its curved davits, from the side. */
export const davits=(x,z,l=9.3)=>part('boats',area(keelBoat.map(([a,b])=>[x+a*l/9.3,z+.7+b*.72]),'#f1eee4',{w:.55}),line(keelBoat.slice(-3).concat([keelBoat[0]]).map(([a,b])=>[x+a*l/9.3,z+.45+b*.72]),{w:.35,c:WOODEN}),both(s=>line([[x+s*(l/2+.35),z-3],[x+s*(l/2+.35),z+2.5],[x+s*(l/2+.05),z+3.3],[x+s*(l/2-1),z+3.6]],{w:.9,c:BOOT})),both(s=>line([[x+s*(l/2-1),z+3.6],[x+s*(l/2-1),z+2.1]],{w:.35})))
/** A cowl on its pipe, its mouth to the bow. */
export const cowl=(x,z,h=3.6)=>part('cowls',box(x-.75,z,x+.35,z+h*.55,'#efe9da',{w:.4}),area([[x-.75,z+h*.5],[x-.55,z+h*.82],[x-.1,z+h*.97],[x+.45,z+h],[x+.45,z+h*.5]],'#efe9da',{w:.4}),line([[x+.45,z+h],[x+.45,z+h*.5]],{w:1.1,c:'#c9472a'}))
export const cowlAbove=(x,y,mouth='#c9472a')=>part('cowls',ring(x-.2,y,.62,{f:'#efe9da',w:.4}),box(x,y-.62,x+.5,y+.62,mouth,{w:.3}))
/** Dome of glass from above. */
export const domeAbove=(x,x2,w)=>part('dome',area(arc((x+x2)/2,0,(x2-x)/2,w),'#c8d7dc',{w:.5}),many(span(0,11,1).map(i=>{const t=i*Math.PI/6;return [[(x+x2)/2,0],[(x+x2)/2+(x2-x)/2*Math.cos(t),w*Math.sin(t)]]}),{w:.2}))
/** The last sheet: a boiler from its end and its side, the propellers, a lifeboat, a funnel and the rudder, each at its own scale. */
export const details=({boiler:[len,d],blades,r,small=r,funnel,paint='#c9472a',fires,rudder})=>({ship})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${n(x)} ${n(y)}) scale(${n(k*10)/10})">${inner.flat(9).join('')}</g>`,f=funnel,k3=Math.min(8.5,22.5/r),k6=Math.min(4.6,52/Math.max(...rudder.map(q=>q[1])))
  const round=(...q)=>arc(...q,0,Math.PI*2,64)
  return sheet([0,0,2360,1290],ship.name,[
    big(9,330,600,[part('boiler',boilerEnd(0,0,d/2,.22,true,fires)),man(d/2+.9,0),ruler(-d/2,-.35,5,1,.12,1.6)]),
    big(9,720,600,[part('boiler',boilerSide(0,len,0,d,2)),man(len+1.3,0),many([[[-.9,0],[len+2.4,0]]],{w:.3})]),
    ...blades.map((k,i)=>{const q=i?small:r;return big(k3,330+i*570,1180,[part('propeller',screw(0,q+.6,q,k)),man(q+.9,0)])}),
    big(7,1880,480,[part('boats',area(keelBoat,'#e6cfa3',{w:.35}),many([.45,.8,1.15,1.5].map(z=>span(-4.4,4.4,.8).map(q=>[q*(.9+z*.05),z+(q/4.4)**4*.42])),{w:.15}),many(span(-3.6,3.6,.9).map(q=>[[q,1.95],[q,2.3]]),{w:.2}),both(s=>[line([[s*5,-2],[s*5,2.4],[s*4.85,3.1],[s*4.4,3.6],[s*3.6,3.8]],{w:.7,c:BOOT}),many([[[s*3.6,3.8],[s*3.55,2.1]],[[s*3.75,3.75],[s*3.7,2.1]]],{w:.18})])),many([[[-5.4,-2],[7,-2]]],{w:.3}),man(6.2,-2),ruler(-5,-2.5,10,2,.14,2)]),
    big(6.2,1530,1130,[part('funnel',area(round(0,3,f[0]/2,f[1]/2),paint,{w:.4}),area(round(0,3,f[0]/2-.25,f[1]/2-.25),PALE,{w:.3}),area(round(0,3,f[0]/2-.75,f[1]/2-.75),BOOT,{w:.3})),man(f[0]/2+1,3-f[1]/2),ruler(-f[0]/2,2.6-f[1]/2,5,1,.14,2)]),
    big(k6,2080,1180,[part('rudder',area(rudder.map(([a,b])=>[a-5,b]),DIM,{w:.3}),many([.3,.5,.7].map(k=>{const z=k*Math.max(...rudder.map(q=>q[1])),xs=rudder.flatMap(([a,b],i)=>{const [c,d]=rudder[(i+1)%rudder.length];return (b>z)!==(d>z)?[a+(c-a)*(z-b)/(d-b)-5]:[]});return xs.map(x=>[x,z])}),{w:.2})),man(5.6,0)])])
}
