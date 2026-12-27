import {area,areas,box,line,many,ring,span,words,INK} from '../../resolution/pen.js'
import {BOOT,DIM,GLASS,GUN,HEAT,PALE,SIDE,bar,man} from './parts.js'

/** Guns of every size from the outlines of the 3D models: layers [height, [[ahead, half breadth], ...]] and the hood of the range-finder. */
const plain=(l,w,h)=>[[.1,[[l*.46,w*.36],[l*.22,w/2],[-l*.3,w/2],[-l*.54,w*.3]]],[h,[[l*.4,w*.34],[l*.2,w*.46],[-l*.3,w*.46],[-l*.52,w*.28]]]]
const abreast=[[0],[-.2,.2],[-.29,0,.29],[-.34,-.12,.12,.34]]
/** Middles of the barrels beside the middle of the turret. A third entry of the outlines gives where the outer ones lie, if it was measured. */
const apart=(n,w,own)=>own?.[2]?n===3?[-own[2],0,own[2]]:[-own[2],own[2]]:abreast[Math.min(4,n)-1].map(p=>p*w)
export const layersOf=(type,dims,own)=>own?own[0]:plain(...dims)
/** Muzzle of a barrel ahead of the middle of its turret. */
export const muzzle=d=>d[0]*.42+d[4]
/** A barrel in three steps from the front of its turret. */
const barrel=(q,from,to,r,z,up=0)=>{const at=k=>q(from+(to-from)*k,z+up*k);return [bar(at(0),at(.22),r*3.1,GUN,{w:.35}),bar(at(.22),at(.5),r*2.5,GUN,{w:.35}),bar(at(.5),at(1),r*1.75,GUN,{w:.35})]}
/** From the side. s: 1 looks to the bow. */
export function gunSide(x,z,s,d,own){
  const [l,w,h,n,reach,r]=d,q=(a,b)=>[x+s*a,z+b]
  if(l<3&&!own)return light(x,z,s,d)
  const layers=layersOf(0,d,own),front=layers.map(([y,e])=>q(Math.max(...e.map(p=>p[0])),y)),back=layers.map(([y,e])=>q(Math.min(...e.map(p=>p[0])),y)).reverse(),hood=own?.[1]
  const lip=(y,e)=>e.slice(1,-1).map(p=>q(p[0],y)),[a,b]=[layers[0],layers.at(-1)]
  return [barrel(q,l*.36,muzzle(d),r,h*.52),area([...front,...back],SIDE,{w:l>5?.7:.5}),many(lip(...a).map((p,i)=>[p,lip(...b)[i]||p]),{w:.3,c:DIM}),
    l>5?many(span(.6,h-.5,.35).map(y=>[q(-l*.42,y),q(-l*.39,y)]),{w:.25}):'',
    hood?[box(...q(hood[0]-hood[2]/2,hood[3]),...q(hood[0]+hood[2]/2,hood[3]+hood[4]),PALE,{w:.5}),ring(...q(hood[0],hood[3]+hood[4]/2),.3,{f:GLASS,w:.3})]:'']
}
function light(x,z,s,[l,w,h,n,reach,r]){
  const size=Math.max(.5,l*.32),up=Math.min(1.1,h*.7),end=[x+s*reach*.93,z+up+reach*.36],tip=r<.055?.7:1
  return [area([[x-size,z],[x+size,z],[x+size*.45,z+up],[x-size*.45,z+up]],DIM,{w:.35}),n>2?box(x-size*.9,z+.45,x+size*.9,z+up+.45,PALE,{w:.4}):h>1.6?area([[x-s*size*.5,z+up*.5],[x+s*size*.7,z+up*.4],[x+s*size*.5,z+up+.8],[x-s*size*.3,z+up+.7]],PALE,{w:.4}):'',
    bar([x-s*size*.4,z+up-.15],end,Math.max(.09,r*2),GUN,{w:.3}),n>1&&tip===1?bar([x-s*size*.4,z+up+.1],[end[0],end[1]+.28],Math.max(.09,r*2),GUN,{w:.3}):'']
}
/** From above. turn: bearing in degrees, 0 to the bow. */
export function gunAbove(x,y,turn,d,own,f=SIDE){
  const [l,w,h,n,reach,r]=d,c=Math.cos(turn*Math.PI/180),k=Math.sin(turn*Math.PI/180),q=(a,b)=>[x+a*c-b*k,y+a*k+b*c],whole=e=>[...e.map(p=>q(p[0],p[1])),...e.map(p=>q(p[0],-p[1])).reverse()]
  const tubes=apart(n,w,own)
  if(l<3&&!own)return [ring(x,y,Math.max(.4,l*.42),{f:PALE,w:.4}),n>1||l>1?area([q(-l*.4,-w*.4),q(l*.3,-w*.4),q(l*.3,w*.4),q(-l*.4,w*.4)],PALE,{w:.35}):'',tubes.map(p=>line([q(0,p),q(reach*.95,p)],{w:Math.max(.45,r*12),c:GUN}))]
  const layers=layersOf(0,d,own),hood=own?.[1]
  return [tubes.map(p=>barrel((a,b)=>q(a,p),l*.3,muzzle(d),r,0)),hood?[1,-1].map(s=>area([q(hood[0]-hood[2]/2,s*(hood[1]-hood[5]/2)),q(hood[0]+hood[2]/2,s*(hood[1]-hood[5]/2)),q(hood[0]+hood[2]/2,s*(hood[1]+hood[5]/2)),q(hood[0]-hood[2]/2,s*(hood[1]+hood[5]/2))],PALE,{w:.5})):'',
    area(whole(layers[0][1]),f,{w:.7}),layers.length>2?area(whole(layers.at(-2)[1]),f,{w:.4}):'',area(whole(layers.at(-1)[1]),f,{w:.4}),l>5?[1,-1].map(s=>box(...q(l*.1-.5,s*w*.2-.35),...q(l*.1+.5,s*w*.2+.35),PALE,{w:.3})):'']
}
/** From ahead, as the cross-section shows it. */
export function gunFront(y,z,d,own,s=1){
  const [l,w,h,n,reach,r]=d
  if(l<3&&!own)return [box(y-w*.4,z,y+w*.4,z+h*.75,PALE,{w:.4}),abreast[Math.min(4,n)-1].map(p=>bar([y+p*w,z+h*.5],[y+p*w+s*reach*.5,z+h*.5+reach*.6],Math.max(.09,r*2),GUN,{w:.3}))]
  const layers=layersOf(0,d,own).map(([a,e])=>[a,Math.max(...e.map(p=>p[1]))]),hood=own?.[1]
  return [hood?[1,-1].map(k=>box(y+k*(hood[1]-hood[5]/2),z+hood[3],y+k*(hood[1]+hood[5]/2),z+hood[3]+hood[4],PALE,{w:.5})):'',area([...layers.map(([a,b])=>[y+b,z+a]),...layers.map(([a,b])=>[y-b,z+a]).reverse()],SIDE,{w:.8}),apart(n,w,own).map(p=>[ring(y+p,z+h*.52,r*1.6,{f:GUN,w:.5}),ring(y+p,z+h*.52,r*.8,{f:BOOT,w:.4})])]
}

/* What stands in the rooms, from the side: from, to, floor, ceiling. */
const engine=(x,x2,z,z2)=>{const h=Math.min(5,z2-z-.8),m=z+.6+h*.42;return [ring(x+.9+h*.3,m,h*.32,{f:PALE,w:.5}),box(x+.9+h*.3,m-h*.22,x2-1.4,m+h*.22,PALE,{w:.5}),box(x+(x2-x)*.45,z+.6,x+(x2-x)*.8,m+h*.4,PALE,{w:.5}),many(span(x+2+h*.3,x2-1.8,.7).map(q=>[[q,m-h*.2],[q,m+h*.2]]),{w:.2}),bar([x,m],[x+1,m],.5,DIM)]}
// A ship's diesel with nine cylinders, its exhaust pipe and the gear. s: 1 has the gear at the forward end, -1 at the after end.
const motor=(x,x2,z,z2,s)=>{const w=x2-x,q=(a,b)=>[s>0?x+a*w:x2-a*w,z+b],h=Math.min(4.8,z2-z-1.2),b=(a,c,d,e,f,o)=>area([q(a,c),q(d,c),q(d,e),q(a,e)],f,o);return [bar(q(0,h*.3),q(1,h*.3),.4,DIM),b(.15,.3,.68,h*.55,SIDE,{w:.5}),b(.15,h*.55,.68,h*.92,PALE,{w:.5}),span(0,8,1).map(i=>[b(.165+i*.0565,h*.6,.21+i*.0565,h,PALE,{w:.35}),b(.18+i*.0565,h,.195+i*.0565,h+.45,DIM,{w:.25})]),line([q(.15,h*.7),q(.1,h*.72),q(.08,h*.95)],{w:2.6,c:DIM}),ring(...q(.08,h+.25),.5,{f:PALE,w:.6}),b(.74,.2,.96,h*.38,SIDE,{w:.5}),b(.76,h*.38,.84,h*.62,PALE,{w:.4}),b(.85,h*.38,.94,h*.55,PALE,{w:.4})]}
export const inside={
  boiler:(x,x2,z,z2)=>{const n=Math.max(1,Math.round((x2-x)/6.5)),w=(x2-x)/n-.8,h=Math.min(6.4,z2-z-1);return span(0,n-1,1).map(i=>{const q=x+.4+i*(x2-x)/n,b=z+.35;return [area([[q,b],[q+w,b],[q+w*.8,b+h*.86],[q+w*.2,b+h*.86]],'#efe3dc',{w:.5}),ring(q+w/2,b+h*.84,h*.12,{f:PALE,w:.5}),ring(q+w*.18,b+h*.13,h*.08,{f:PALE,w:.4}),ring(q+w*.82,b+h*.13,h*.08,{f:PALE,w:.4}),many([[[q+w*.18,b+h*.2],[q+w*.45,b+h*.75]],[[q+w*.82,b+h*.2],[q+w*.55,b+h*.75]]],{w:.4}),area([[q+w*.4,b+.1],[q+w*.6,b+.1],[q+w*.5,b+h*.35]],HEAT,{w:.3})]})},
  turbine:engine,
  diesel:(x,x2,z,z2)=>motor(x,x2,z,z2,1),
  diesel2:(x,x2,z,z2)=>motor(x,x2,z,z2,-1),
  generator:(x,x2,z,z2)=>{const h=Math.min(2,z2-z-.6);return span(0,Math.max(0,Math.floor((x2-x-3)/3.2)),1).map(i=>[box(x+.6+i*3.2,z+.3,x+2.9+i*3.2,z+.3+h,PALE,{w:.4}),ring(x+2.6+i*3.2,z+.3+h*.5,h*.4,{f:SIDE,w:.4})])},
  plot:(x,x2,z)=>x2-x<4?man((x+x2)/2,z+.05):[box(x+.6,z+.2,x2-2.4,z+1.2,PALE,{w:.4}),many(span(x+1,x2-3,.7).map(q=>[[q,z+.35],[q,z+1.1]]),{w:.3}),man(x2-1.4,z+.05)],
  radio:(x,x2,z)=>[box(x+.5,z+.2,x2-2.2,z+1.7,PALE,{w:.4}),span(x+1.1,x2-3,.9).map(q=>ring(q,z+1.1,.2,{f:GLASS,w:.2})),man(x2-1.3,z+.05)],
  chain:(x,x2,z,z2)=>many(span(x+.3,x2-.3,.45).map((q,i)=>[[q,z+.2],[q+(i%2?.2:-.2),z2-.4]]),{w:.7}),
  steering:(x,x2,z)=>[box(x+.5,z+.1,x+(x2-x)*.55,z+1.4,PALE,{w:.4}),ring(x+(x2-x)*.75,z+.9,.7,{f:SIDE,w:.5})],
  magazine:(x,x2,z,z2)=>span(x+.7,x2-.5,.75).map(q=>box(q-.2,z+.2,q+.2,Math.min(z2-.3,z+1.6),'#c7ad5a',{w:.2})),
  shellRoom:(x,x2,z)=>span(x+.6,x2-.5,.75).map(q=>shellAt(q,z+.12,.18,1.6)),
  store:(x,x2,z,z2)=>[many([[[x+.4,z+(z2-z)*.5],[x2-.4,z+(z2-z)*.5]]],{w:.4}),span(x+.7,x2-1.2,1.5).map((q,i)=>[box(q,z,q+.9,z+.55+i%3*.12,'#d8cba8',{w:.2}),box(q+.2,z+(z2-z)*.5,q+1,z+(z2-z)*.5+.45,'#d8cba8',{w:.2})])],
  pumps:(x,x2,z)=>span(x+1.2,x2-1,2.4).map(q=>[box(q-.6,z,q+.6,z+.5,DIM,{w:.3}),ring(q,z+.95,.5,{f:PALE,w:.4})]),
  stokehold:(x,x2,z)=>[man((x+x2)/2,z+.05)],
  coal:(x,x2,z,z2)=>areas([[[x+.2,z],[x2-.2,z],[x2-.2,z+(z2-z)*.7],[x+(x2-x)*.6,z+(z2-z)*.82],[x+.2,z+(z2-z)*.62]]],'#4b4642',{w:.3})
}
export const shellAt=(x,z,r,l,c='#5d6b52')=>area([[x-r,z],[x+r,z],[x+r,z+l*.6],[x+r*.68,z+l*.83],[x,z+l],[x-r*.68,z+l*.83],[x-r,z+l*.6]],c,{w:.2})

/** Aircraft of the ships, 10 units to the metre, nose to the right. Outlines only; the figures of length and span are published ones. */
const craftOf={
  kingfisher:{l:10.3,span:10.9,f:'#8295a8',float:1},seagull:{l:9.6,span:10.97,f:'#8295a8',float:1,two:1},ar196:{l:11,span:12.4,f:'#7f8f86',float:2},he60:{l:11.5,span:13.5,f:'#8b9298',float:2,two:1},walrus:{l:11.4,span:14,f:'#9aa1a3',float:0,two:1}
}
// The Arado in the measures of src/navalPlaneForms.js: metres behind the nose and above the keel of the floats, or off the middle
const arado={
  body:[[1.32,3.3],[1.6,3.45],[2.27,3.45],[2.35,3.39],[3.1,3.39],[6.4,3.38],[8.7,3.32],[9.45,3.4],[9.95,4.9],[10.3,5],[10.7,4.85],[10.98,4.3],[10.95,3.35],[10.4,2.9],[8.9,2.47],[7.2,2.38],[5.75,2.18],[3.5,2.15],[2.3,2.17],[1.6,2.15],[1.32,2.3]],
  glass:[[3.12,3.39],[3.5,3.82],[5.5,3.85],[6.35,3.4]],float:[[.05,.49],[.5,.71],[1.8,.87],[4,1.09],[6.2,1.27],[7.1,1.34],[7.5,1.45],[7.66,1.25],[7.6,.95],[7.1,.95],[4.05,.35],[4,.17],[1.8,.04],[.5,.19]],
  legs:[[[2.9,2.3],[2.9,.98]],[[3.75,2.35],[2.98,1]],[[3.8,2.35],[4.9,1.17]],[[5.05,2.3],[5.02,1.18]]],
  wing:[[3.12,.55],[3.18,5],[3.3,5.95],[3.75,6.2],[4.5,6.15],[4.95,5.8],[5.1,5],[5.5,1.5],[5.6,.55]],tail:[[9.35,.25],[9.8,2],[10.1,2.33],[10.65,2.25],[10.9,1.6],[10.95,.1]],
  above:[[1.32,.45],[1.6,.65],[2.27,.65],[2.35,.56],[5.75,.55],[7.2,.45],[8.9,.31],[10.4,.04]],floatAbove:[[.05,1.4],[.5,1.7],[1.8,1.85],[4,1.85],[6.2,1.63],[7.1,1.47],[7.1,1.33],[6.2,1.17],[4,.95],[1.8,.95],[.5,1.1]]
}
export function planeSide(name,x,z,s=1){
  if(name==='ar196'){const q=([a,b])=>[x+s*(4.62-a),z+b],o={w:.4},f=craftOf.ar196.f;return [many(arado.legs.map(l=>l.map(q)),{w:1.1,c:DIM}),area(arado.float.map(q),f,o),line([q([4.02,1.09]),q([4.02,.2])],{w:.25}),area(arado.body.map(q),f,o),many([[[2.3,3.42],[2.3,2.17]],[[9.75,4.2],[9.95,2.75]],[[9.5,3.07],[10.95,3.07]]].map(l=>l.map(q)),{w:.3}),
    area(arado.glass.map(q),GLASS,{w:.35}),many([3.7,4.4,5,5.6].map(a=>[[a,3.39],[a,3.83]].map(q)),{w:.3}),area([[3.12,2.42],[3.6,2.62],[5.6,2.45],[3.6,2.32]].map(q),DIM,{w:.3}),[1,-1].map(k=>line([q([7.28,2.86+k*.3]),q([7.28,2.86])],{w:1.6})),line([q([6.98,2.86]),q([7.58,2.86])],{w:1.6}),line([q([1.12,1.25]),q([1.12,4.35])],{w:.7})]}
  const {l,f,float,two}=craftOf[name]||craftOf.ar196,q=(a,b)=>[x+s*a*l,z+b],o={w:.45}
  return [area([[-.5,2.7],[-.36,2.15],[.32,1.75],[.46,2.1],[.48,2.75],[.3,3.35],[.12,3.6],[-.05,3.5],[-.5,3.05]].map(p=>q(...p)),f,o),area([[-.5,2.8],[-.53,4.3],[-.44,4.35],[-.36,3.05]].map(p=>q(...p)),f,o),area([[.13,3.5],[.1,4.05],[-.12,4],[-.17,3.4]].map(p=>q(...p)),GLASS,{w:.35}),
    float?[area([[-.34,.55],[-.26,.1],[.34,.05],[.47,.75],[.3,1.05],[-.26,.95]].map(p=>q(...p)),PALE,o),many([[q(.24,1),q(.2,1.9)],[q(-.08,1),q(-.05,2)],[q(-.08,1),q(.2,1.9)]],{w:.5})]:'',two?[line([q(-.02,4.6),q(.2,4.75)],{w:2,c:DIM}),many([[q(.02,3.4),q(.02,4.6)],[q(.16,3.2),q(.16,4.7)]],{w:.4})]:line([q(-.03,2.35),q(.2,2.25)],{w:1.6,c:DIM}),line([q(.49,1.1),q(.49,3.9)],{w:.6})]
}
export function planeAbove(name,x,y,turn){
  if(name==='ar196'){const r=turn*Math.PI/180,c=Math.cos(r),k=Math.sin(r),q=([a,h])=>[x+(4.62-a)*c-h*k,y+(4.62-a)*k+h*c],side=(l,s)=>l.map(([a,h])=>q([a,s*h])),two=l=>[...side(l,1),...side(l,-1).reverse()],f=craftOf.ar196.f
    return [[1,-1].map(s=>area(side(arado.floatAbove,s),PALE,{w:.4})),area(two(arado.wing),f,{w:.5}),area(two(arado.tail),f,{w:.4}),area(two(arado.above),f,{w:.5}),line([q([9,0]),q([11,0])],{w:.7}),area(two([[3.2,.15],[3.6,.36],[5.7,.36],[6.35,.15]]),GLASS,{w:.3}),
      [1,-1].map(s=>many([[[3.65,s*4.35],[4.85,s*4.35]],[[4.25,s*3.75],[4.25,s*4.95]],[[5.35,s*1.5],[4.95,s*1.5],[4.7,s*5.7]]].map(l=>l.map(q)),{w:.5})),line([q([1.12,-1.55]),q([1.12,1.55])],{w:.6})]}
  const {l,span:b,f}=craftOf[name]||craftOf.ar196,c=Math.cos(turn*Math.PI/180),k=Math.sin(turn*Math.PI/180),q=(a,h)=>[x+a*l*c-h*k,y+a*l*k+h*c],two=list=>[...list.map(p=>q(...p)),...list.map(([a,h])=>q(a,-h)).reverse()]
  return [area(two([[.22,.4],[.18,b/2-.6],[.12,b/2],[.02,b/2-.3],[-.01,.4]]),f,{w:.5}),area(two([[-.38,.2],[-.4,1.9],[-.5,1.8],[-.5,.1]]),f,{w:.4}),area(two([[.48,.35],[.4,.62],[.1,.62],[-.5,.12]]),f,{w:.5}),area(two([[.12,.38],[-.16,.32]]),GLASS,{w:.3}),line([q(.49,-1.5),q(.49,1.5)],{w:.5})]
}
/** A propeller seen from behind with any number of blades. */
export const screw=(x,z,r,n=3)=>[span(0,n-1,1).map(i=>{const a=Math.PI/2+i*Math.PI*2/n,c=Math.cos,s=Math.sin,k=n>3?.78:1;return area([[.2,-1],[.35,-.62],[.55,-.52],[.75,-.44],[.9,-.3],[.98,-.12],[1,.06],[.95,.24],[.82,.36],[.62,.44],[.42,.52],[.2,.9]].map(([q,w])=>[x+r*q*c(a+w*k),z+r*q*s(a+w*k)]),'#c9a24b',{w:.5})}),ring(x,z,r*.25,{f:'#a9853a',w:.5})]
export const note=(x,z,text,s=13,o={})=>words(x,z,text,{s,c:INK,...o})
