// What stands in the rooms of the Lexington and the Saratoga, drawn from the side and in the cross-section.
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {furnish} from '../steel/liner.js'
import {DIM,PALE,bar,man} from '../steel/parts.js'
import {N} from './hull.js'
import {planeFront,planeSide} from '../yorktown/planes.js'

const thin={w:.3}
export const fill={officers:'cabin',captain:'cabin',admiral:'cabin',crew:'bunk',mess:'dining',pilots:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',torpedoes:'fish',bombs:'bombs',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbo',motor:'drive',generator:'generator',magazine:'magazine',chain:'chain',windlass:'winch',steering:'steering',catapult:'winch',radio:'radio',control:'plot',command:'plot',bridge:'plot',conning:'plot',switches:'plot',hangar:'planes',offices:'office',hospital:'cabin'}
/** small, large: the aircraft in the hangar, by their names in planes.js. */
export function interior(small,large){
  const inRoom={cabin:furnish.cabin,bunk:furnish.bunk,dining:furnish.dining,galley:furnish.galley,shelves:furnish.shelves,uptake:furnish.uptake,winch:furnish.winch,
    bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})]),
    bombs:(a,b,z,z2)=>span(a+.6,b-.5,.95).map((q,i)=>area([[-.22,0],[.22,0],[.24,.9],[.1,1.3],[-.1,1.3],[-.24,.9]].map(([u,v])=>[q+u,z+.05+Math.min(1,(z2-z)/1.7)*v*(i%3?1:1.15)]),i%3?'#7a8d5f':'#5d6b52',thin)),
    fish:(a,b,z)=>[.3,1.15].map(k=>span(a+.2,b-4.4,4.9).map(q=>[box(q,z+k,q+3.6,z+k+.57,'#8d959a',thin),area([[q+3.6,z+k],[q+4.2,z+k+.14],[q+4.2,z+k+.43],[q+3.6,z+k+.57]],'#c9a24b',thin)])),
    gas:(a,b,z,z2)=>b-a<1?'':[box(a+.3,z+.25,b-.3,z2-.25,'#e7bf9f',{w:.5}),many(span(a+1.4,b-1,1.6).map(q=>[[q,z+.25],[q,z2-.25]]),{w:.2})],
    // The turbine stands forward of its generator, the condenser hangs below it.
    turbo:(a,b,z)=>[box(a+1,z+.4,b-1,z+1.2,DIM,thin),box(b-7.4,z+1.2,b-2.6,z+3.4,'#cfe0e6',{w:.5}),area([[b-7.2,z+4.2],[b-5.6,z+6.1],[b-3.6,z+5.8],[b-2.2,z+4.7],[b-2.2,z+3.9],[b-7.2,z+3.4]],PALE,{w:.6}),many(span(b-6.8,b-2.8,.5).map(q=>[[q,z+3.9],[q,z+5.2]]),{w:.2}),box(a+2.6,z+2.2,b-8.2,z+6,'#b9c9a8',{w:.6}),many(span(a+3,b-8.6,.45).map(q=>[[q,z+2.4],[q,z+5.8]]),{w:.2}),box(a+1.5,z+3.3,a+2.6,z+4.9,PALE,thin),bar([b-8.2,z+4.2],[b-7.2,z+4.2],.5,DIM),man(a+.9,z)],
    // Two motors stand one behind the other on each shaft.
    drive:(a,b,z)=>[.06,.53].map(k=>{const x=a+(b-a)*k,w=(b-a)*.36;return [box(x,z+.1,x+w,z+1,DIM,thin),box(x+w*.12,z+.4,x+w*.88,z+5,'#b9c9a8',{w:.6}),many(span(x+w*.2,x+w*.8,.35).map(q=>[[q,z+.6],[q,z+4.8]]),{w:.2}),box(x-.2,z+2.2,x+w*.12,z+3.2,PALE,thin),box(x+w*.88,z+2.2,x+w+.2,z+3.2,PALE,thin)]}).concat(bar([a,z+2.7],[b,z+2.7],.45,DIM),man(b-.7,z)),
    planes:(a,b,z)=>b-a>20?span(a+.8,b-13,12.6).map((q,i)=>part('plane',planeSide(i%3?small:large,q+(i%3?10.8:12.2),z,1,.3))):''}
  const inBreadth={planes:(y,y2,z)=>{const k=Math.max(1,Math.floor((y2-y)/6)),w=(y2-y)/k;return part('plane',span(0,k-1,1).map(i=>planeFront(i%3===1?large:small,y+(i+.5)*w,z)))},
    turbo:(y,y2,z)=>{const m=(y+y2)/2;return [box(m-3.4,z+.4,m+3.4,z+3,'#cfe0e6',{w:.5}),ring(m,z+4.4,1.95,{f:'#b9c9a8',w:.7}),ring(m,z+4.4,1.25,{f:PALE,w:.5}),span(0,11,1).map(q=>line([[m+1.25*Math.cos(q*Math.PI/6),z+4.4+1.25*Math.sin(q*Math.PI/6)],[m+1.95*Math.cos(q*Math.PI/6),z+4.4+1.95*Math.sin(q*Math.PI/6)]],{w:.3})),man(m+3.6,z)]},
    drive:(y,y2,z)=>{const m=(y+y2)/2,r=Math.min(2.29,(y2-y)*.42);return [box(m-r,z+.05,m+r,z+.7,DIM,thin),ring(m,z+2.7,r,{f:'#b9c9a8',w:.7}),ring(m,z+2.7,r*.72,{f:PALE,w:.5}),span(0,11,1).map(q=>line([[m+r*.72*Math.cos(q*Math.PI/6),z+2.7+r*.72*Math.sin(q*Math.PI/6)],[m+r*Math.cos(q*Math.PI/6),z+2.7+r*Math.sin(q*Math.PI/6)]],{w:.3})),ring(m,z+2.7,.28,{f:DIM,w:.4})]}}
  return {furnish:inRoom,across:inBreadth}
}
/** Boilers, turbines, the switch room and the motors on their shafts, seen from above, with the wires between them. */
export function electricDrive(hold,screws){
  const of=id=>hold.filter(r=>r[0]===id)
  const at2=([,a,b,y,y2])=>[N(a),y,N(b),y2],mid=([,a,b,y,y2])=>[(N(a)+N(b))/2,(y+y2)/2],hub=[N(136.5),0]
  return [part('boiler',of('boiler').map(r=>[box(...at2(r),'#efe3dc',{w:.25}),ring(...mid(r),1.7,{f:PALE,w:.2})]),of('boiler').map(r=>{const [x,y]=mid(r),t=of('turbine').map(mid).sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0];return line([[x,y-Math.sign(y)*1.7],[x,Math.sign(y)*4.6],[t[0]+3,Math.sign(y)*4.6],[t[0]+3,Math.sign(y)*1.6]],{w:.5,c:'#b86a5a'})})),
    part('turbine',of('turbine').map(r=>{const [x,,x2]=at2(r);return [box(...at2(r),'none',{w:.25}),box(x2-7,-1.5,x2-2.2,1.5,PALE,{w:.4}),box(x+2.6,-1.9,x2-8,1.9,'#a9bcc6',{w:.4})]})),
    part('switches',box(N(139.9),-4.4,N(133.2),4.8,'#dbe2cf',{w:.4}),of('turbine').map((r,i)=>line([[mid(r)[0]-3,(i-1.5)*.7],[hub[0],(i-1.5)*.7]],{w:.45,c:'#c9a24b'}))),
    part('motor',of('motor').map(r=>{const [x,y,x2,y2]=at2(r),m=(y+y2)/2,p=screws.find(q=>Math.sign(m)&&Math.abs(q.y-Math.abs(m))<3);return [box(x,y,x2,y2,'none',{w:.25}),[.08,.55].map(k=>box(x+(x2-x)*k,m-1.7,x+(x2-x)*(k+.34),m+1.7,'#b9c9a8',{w:.4})),line(Math.abs(m)>5?[[N(139.9),Math.sign(m)*3.6],[x2-2,Math.sign(m)*3.6],[x2-2,m]]:[[N(139.9),Math.sign(m)*1.2],[x2+1.5,Math.sign(m)*1.2],[x2+1.5,m],[x2-2,m]],{w:.45,c:'#c9a24b'}),line([[x,m],[p.x,Math.sign(m)*p.y]],{w:1,c:DIM}),area([[p.x-1.1,Math.sign(m)*p.y-2.2],[p.x+.2,Math.sign(m)*p.y-2.2],[p.x+.9,Math.sign(m)*p.y],[p.x+.2,Math.sign(m)*p.y+2.2],[p.x-1.1,Math.sign(m)*p.y+2.2],[p.x-.5,Math.sign(m)*p.y]],'#c9a24b',{w:.3})]}))]
}
/** The propellers with their struts in the side view. */
export const propellers=screws=>part('propeller',screws.map(({x,z,r,shaft})=>[bar([x,z],[x+shaft,z+.25],.62,DIM),line([[x+3,z],[x+4,z+3.6]],{w:3,c:DIM}),area([[x-1.7,z],[x-.6,z+.6],[x+.9,z+.55],[x+.9,z-.55],[x-.6,z-.6]],'#c9a24b',{w:.4}),[1,-1].map(s=>area([[x-.4,z+s*.4],[x-.6,z+s*r],[x+.2,z+s*r*.92],[x+.6,z+s*.4]],'#c9a24b',{w:.4}))]))
