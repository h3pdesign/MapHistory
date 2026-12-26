import {part,line,area,many,box,ring,words,clip,sheet,span,arc,areas,square,n,INK,FINE} from '../../resolution/pen.js'
import {given,water,deck,deckHalf,waterHalf,half,keel,profile,levels,sections,sectionAt,roman,torpedo,camber,lineAt} from './plan.js'
import {barbette,catapult,crane,directors,finders,funnel,heavy,holds,houses,lamps,light,main,medium,plans,roofs,second,turretRoof,turretSide,turretTop} from './yard.js'

/** The sheets of the Bismarck. Ten units are one metre. x is the frame, the bow lies on the right. */
const HULL='#99a1a5',SIDE='#c3c9cb',PALE='#dfe3e4',DIM='#7d868b',RED='#93493d',BOOT='#3a3836',TEAK='#d8bb88',GLASS='#33444c',GUN='#6f787d',CUT='#b98d5d',BLUE='#5d87a1',OIL='#8a7a5a',HEAT='#d8a08a',POWDER='#d9c27a',ROOM='#eef0ee',PAPER='#fbf7ec',SHELL='#8d959a',RADIO='#c5cfe0',SHELLS='#a9b59a'
const thin={w:.45}
const mirror=points=>[...points,...points.map(([x,y])=>[x,-y]).reverse()]
const bar=(a,b,t,f=SIDE,o={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[-(b[1]-a[1])/l*t/2,(b[0]-a[0])/l*t/2];return area([[a[0]+u[0],a[1]+u[1]],[b[0]+u[0],b[1]+u[1]],[b[0]-u[0],b[1]-u[1]],[a[0]-u[0],a[1]-u[1]]],f,{w:.4,...o})}
const along=(f,from,to,step=1)=>[...span(from,to-.01,step),to].map(x=>[x,f(x)])
const man=(x,z,c='#5b4a3c')=>`<g fill="${c}" opacity=".85">${ring(x,z+1.62,.12,{f:c,c:'none'})}${area([[x-.2,z+1.45],[x+.2,z+1.45],[x+.24,z+.85],[x+.14,z+.85],[x+.13,z],[x-.13,z],[x-.14,z+.85],[x-.24,z+.85]],c,{w:0})}</g>`
const scale=(x,z,length,step)=>[box(x,z,x+length,z-.7,'#fff',{w:.5}),span(0,length-step,step*2).map(s=>box(x+s,z,x+s+step,z-.7,INK,{w:.3})),span(0,length,step).map(s=>words(x+s,z-2.1,s,{s:step<5?5:11,c:FINE})),words(x+length+(step<5?.8:3),z-.7,'m',{s:step<5?5:11,c:FINE,anchor:'start'})]
const rail=(from,to,z=deck)=>[many([along(x=>z(x)+1.05,from,to),along(x=>z(x)+.55,from,to),...span(from,to,2.5).map(x=>[[x,z(x)],[x,z(x)+1.05]])],{w:.25,c:DIM})]

/* ---- superstructure ---- */
/** A twin turret from the side. s: 1 looks forward. */
const turret38=(x,z,s)=>{
  const q=(a,b)=>[x+s*a,z+b]
  return [bar(q(4.7,1.25),q(7.2,1.25),1.1,GUN),bar(q(7.2,1.25),q(9.6,1.25),.86,GUN),bar(q(9.6,1.25),q(18.05,1.25),.6,GUN),area(turretSide.map(p=>q(...p)),SIDE,{w:.7}),line([q(2.7,3.44),q(2.3,.1)],{w:.3,c:DIM}),line([q(-6.6,3.44),q(-7,.2)],{w:.3,c:DIM}),
    many(span(.6,2.9,.35).map(h=>[q(-5.4,h),q(-5,h)]),{w:.25})]
}
const turret15=({x,z,s})=>[bar([x+s*2.4,z+1.35],[x+s*7.1,z+1.35],.3,GUN),area([[2.6,0],[2.1,1.8],[-.7,2.55],[-4,2],[-4,0]].map(([a,b])=>[x+s*a,z+b]),SIDE,{w:.6}),line([[x-s*.7,z+2.5],[x-s*.7,z+.1]],{w:.25,c:DIM})]
const flak10=({x,z,s})=>[box(x-.9,z,x+.9,z+.7,DIM,{w:.4}),area([[-1.6,.6],[-1.4,2],[.9,2.3],[1.3,.6]].map(([a,b])=>[x+s*a,z+b]),PALE,{w:.5}),bar([x+s*.8,z+1.5],[x+s*5.4,z+2.5],.24,GUN),bar([x+s*.8,z+1.25],[x+s*5.5,z+2.2],.24,GUN)]
const flak3=({x,z,s})=>[area([[x-.7,z],[x+.7,z],[x+.4,z+1.1],[x-.4,z+1.1]],PALE,{w:.4}),bar([x,z+1],[x+s*2.4,z+1.7],.13,GUN)]
const flak2=({x,z})=>[line([[x-.4,z],[x,z+1],[x+.4,z]],{w:.4}),line([[x-.3,z+.9],[x+1.4,z+1.6]],{w:.7,c:GUN})]
const boat=(x,z,l=11)=>[area([[x-l/2,z+1.4],[x-l/2+.8,z],[x+l/2-1.6,z],[x+l/2,z+1.6]],'#e6cfa3',{w:.5}),line([[x-l/2+.2,z+1.1],[x+l/2-.3,z+1.2]],{w:.3})]
const plane=(x,z)=>[area([[x-5.4,z+2.6],[x-4,z+2.1],[x+3.6,z+1.7],[x+5.2,z+2.2],[x+5.2,z+3.1],[x+3.4,z+3.4],[x+1.4,z+4.1],[x-.6,z+3.7],[x-5.5,z+3.1]],'#7f8f86',{w:.5}),area([[x-5.6,z+2.8],[x-6,z+4.3],[x-4.9,z+4.3],[x-4.2,z+3.1]],'#7f8f86',{w:.4}),area([[x-3.8,z+.5],[x-2.8,z+.1],[x+3.6,z+.1],[x+4.9,z+.8],[x+3.2,z+1.1],[x-3,z+1]],PALE,{w:.5}),many([[[x+2.4,z+1.1],[x+2,z+1.9]],[[x-.6,z+1.1],[x-.4,z+2]],[[x+5.3,z+1.2],[x+5.3,z+4]]],{w:.5}),box(x-.3,z+3.7,x+1.6,z+4.1,GLASS,{w:.3})]
const lamp=(x,z)=>[box(x-.5,z,x+.5,z+.6,DIM,{w:.3}),ring(x,z+1.2,.85,{f:PALE,w:.5}),ring(x,z+1.2,.55,{f:'#f8f4dc',w:.3})]
const railing=(from,to,z)=>many([[[from,z+1],[to,z+1]],[[from,z+.5],[to,z+.5]],...span(from,to,1.7).map(q=>[[q,z],[q,z+1]])],{w:.2,c:DIM})
const breadth=(edge,x)=>x<edge[0][0]||x>edge.at(-1)[0]?0:lineAt(edge,x)

/** The walls of a house from the side with doors, ladders and round windows. */
function wall([id,z,z2,edge]){
  const x=edge[0][0],x2=edge.at(-1)[0],plain=/onning|foretop|admiralBridge|nightPost|mast/.test(id),long=x2-x>40
  // Corners in the outline show as upright edges.
  const edges=edge.slice(1,-1).filter(([q])=>q>x+.6&&q<x2-.6&&!plain&&!long).map(([q])=>[[q,z],[q,z2]])
  return part(id,box(x,z,x2,z2,SIDE,{w:.6}),area([[x,z],[x+.8,z],[x+.8,z2],[x,z2]],DIM,{w:0,o:.3}),area([[x2-.8,z],[x2,z],[x2,z2],[x2-.8,z2]],'#fff',{w:0,o:.28}),line([[x-.15,z2],[x2+.15,z2]],{w:.8,c:DIM}),many(edges,{w:.3,c:DIM}),
    id==='hangar'?[box(x+(x2-x)*.12,z+.3,x+(x2-x)*.88,z2-.6,PALE,{w:.5}),many(span(x+(x2-x)*.12,x+(x2-x)*.88,.7).map(q=>[[q,z+.3],[q,z2-.6]]),{w:.2,c:DIM})]:
    id==='mast'?[many(span(z+.4,z2-.3,.45).map(h=>[[x+1.1,h],[x+1.6,h]]),{w:.2,c:FINE}),span(z+1.5,z2-1,2.4).map(h=>ring(x+4.2,h,.17,{f:GLASS,w:.25})),railing(x-.6,x2+.6,32.9)]:
    /onning/.test(id)?span(x+1,x2-.6,1.7).map(q=>box(q,z2-.75,q+.8,z2-.45,GLASS,{w:.2})):
    id==='foretop'?(z2-z>1?many(span(x+.8,x2-.6,.9).map(q=>[[q,z],[q,z2]]),{w:.2,c:DIM}):''):plain?many(span(x+.7,x2-.6,.9).map(q=>[[q,z],[q,z2]]),{w:.2,c:DIM}):
    [span(x+1.4,x2-1,long?3.1:2.1).map(q=>ring(q,z+1.5,.17,{f:GLASS,w:.25})),span(x+3,x2-3,long?12:7.3).map(q=>box(q-.36,z+.1,q+.36,z+1.9,PALE,{w:.3})),id==='house'?railing(x,x2,z2):''])
}
/** The slanted front below the bridge and the wall around the open bridge. */
const bridgeFront=()=>[part('tower',area([[157.8,23.1],[157.8,24.3],[164.3,23.6],[164.4,23.1]],SIDE,{w:.5})),
  part('bridge',area([[149.3,25.45],[149.3,26.5],[153.9,26.8],[157.5,26.8],[157.4,25.45]],PALE,{w:.5}),box(157,23.1,158.05,24.7,DIM,{w:.4}),line([[157.05,23.1],[158,20.3]],{w:.4}))]
const drum=([x,z,z2,arm,r],s=1)=>[box(x-r,z,x+r,z2,PALE,{w:.5}),box(x-.5,z+(z2-z)*.4,x+.5,z+(z2-z)*.4+1,SIDE,{w:.5}),ring(x,z+(z2-z)*.4+.5,.28,{f:GLASS,w:.3}),line([[x-r,z2],[x+r,z2]],{w:.8,c:DIM})]
// The mattress aerial hung in front of the drum. It is not on the plan of the yard.
const mattress=([x,z,z2])=>{const s=x>100?1:-1,q=x+s*1.75;return [box(q-.12,z+.3,q+.12,z2+1.4,DIM,{w:.4}),many([...span(z+.6,z2+1.2,.45).map(h=>[[q-.3,h],[q+.3,h]]),[[q-s*.1,z+1],[x+s*1.4,z+1]]],{w:.35})]}
const mastLines=()=>[
  part('masts',bar([136.2,42.1],[136.2,51.4],.38,DIM),bar([133.6,46.6],[138.8,46.6],.18,DIM),bar([102,15.4],[102,56.5],.6,DIM),bar([97.2,25.3],[101.8,40.5],.34,DIM),bar([98.6,43],[105.4,43],.2,DIM),bar([85.9,28],[85.9,34.7],.2,DIM)),
  part('aerials',many([[[136.2,50.8],[102,54.5]],[[136.2,48],[102,50]],[[136.2,50.8],[232,deck(232)+3]],[[136.2,48],[218,deck(218)+3]],[[102,54.5],[14,deck(14)+4]],[[102,50],[24,deck(24)+3]]],{w:.25,c:DIM}))]
const upperParts=(o={})=>[
  mastLines(),
  ...houses.map(wall),bridgeFront(),
  part('finder',finders.map(f=>drum(f))),part('radar',finders.map(mattress)),
  part('directors',directors.map(([x,,z,h])=>[box(x-1.5,z,x+1.5,h-1.6,DIM,{w:.4}),ring(x,h,2.1,{f:PALE,w:.6}),line([[x-2.05,h-.4],[x+2.05,h-.4]],{w:.3,c:DIM}),box(x-.35,h+.2,x+.35,h+1,GLASS,{w:.25})]),box(93.8,24,97.4,24.25,DIM,{w:.4}),railing(93.8,97.4,24.25)),
  part('funnel',area(funnel.side,SIDE,{w:.8}),area([[116.25,17.85],[117.6,17.85],[117.6,32.3],[116.25,32.3]],DIM,{w:0,o:.35}),area(funnel.cap,BOOT,{w:.6}),box(116,32.3,126.4,32.9,DIM,{w:.4}),many([...span(18.4,32,.5).map(z=>[[120.4,z],[120.8,z]]),[[120.4,18],[120.4,32.3]],[[120.8,18],[120.8,32.3]]],{w:.25,c:DIM}),bar([123.2,24],[123.2,35.6],.3,DIM),
    box(114.1,27.3,118.7,27.55,DIM,{w:.4}),railing(114.1,118.7,27.55),box(122.8,26.8,126.6,27.05,DIM,{w:.4}),railing(122.8,126.6,27.05)),
  part('searchlights',box(139.7,34.75,144.3,35,DIM,{w:.4}),box(142.5,35,143.5,36,DIM,{w:.3}),lamps.map(([x,,z])=>lamp(x,z))),
  part('catapult',box(catapult.x,catapult.z,catapult.x2,catapult.z2,DIM,thin),box(111.7,15.3,113.1,catapult.z,PALE,thin)),
  o.plane===false?'':part('plane',plane(112.4,catapult.z2)),
  part('crane',box(114.7,crane.foot,118.1,crane.foot+.6,DIM,{w:.4}),bar([115.2,16.3],crane.head,.45,DIM),bar([117.8,16.3],crane.head,.45,DIM),bar(crane.heel,crane.tip,.6,DIM),many([[crane.head,crane.tip],[crane.tip,[100.8,24]],...span(0,13,1).map(i=>[[116.3-i*1.1,17.5+i*.823],[115.8-i*1.1,18.5+i*.823]])],{w:.3})),
  part('boats',boat(118.5,18),boat(106,18,9)),
  part('medium',medium.map(flak3)),part('light',light.map(flak2)),part('heavy',heavy.map(flak10)),
  part('barbette',main.map(([,x,z])=>box(x-barbette.r,deck(x)+camber(x)-.2,x+barbette.r,z,SIDE,{w:.6}))),
  part('turret',main.map(([,x,z,s])=>turret38(x,z,s))),part('finder',main.slice(1).map(([,x,z,s])=>[area([[-3.7,1.4],[-3.7,3],[-6,3],[-6,1.4]].map(([a,b])=>[x+s*a,z+b]),PALE,{w:.5}),ring(x-s*4.85,z+2.2,.3,{f:GLASS,w:.3})])),
  part('second',second.map(q=>[box(q.x-2.5,deck(q.x),q.x+2.5,q.z,DIM,{w:.4}),turret15(q)])),
  part('spares',area([[54.6,15.9],[61,15.9],[61,16.2],[54.6,16.2]],'#c9a24b',{w:.4})),
  part('breakwater',area([[166.6,deck(167)],[172.4,deck(172)],[172.2,deck(172)+1.2],[166.6,deck(167)+.9]],SIDE,{w:.4}))
]

/** The hull from the side as one closed outline. */
const outline=()=>[...along(deck,-3.3,247.75,1),...[...profile].reverse()]
const wetOutline=()=>[[241.55,water],...profile.filter(p=>p[1]<water).reverse(),[0,water]]
const propeller=(x,z,r=given.propeller/2,edge=true)=>edge?[area([[x-1.7,z],[x-.6,z+.6],[x+.9,z+.6],[x+.9,z-.6],[x-.6,z-.6]],'#c9a24b',{w:.4}),area([[x-.5,z+.5],[x-.7,z+r],[x+.1,z+r-.3],[x+.6,z+.5]],'#c9a24b',{w:.4}),area([[x-.4,z-.5],[x+.2,z-r*.92],[x+.9,z-r*.8],[x+.6,z-.5]],'#c9a24b',{w:.4})]:
  [span(0,2,1).map(i=>{const a=Math.PI/2+i*Math.PI*2/3,c=Math.cos,s=Math.sin;return area([[.2,-1],[.35,-.62],[.55,-.52],[.75,-.44],[.9,-.3],[.98,-.12],[1,.06],[.95,.24],[.82,.36],[.62,.44],[.42,.52],[.2,.9]].map(([q,w])=>[x+r*q*c(a+w),z+r*q*s(a+w)]),'#c9a24b',{w:.5})}),ring(x,z,.62,{f:'#a9853a',w:.5})]
const under=()=>[
  part('rudder',area([[8.5,6.6],[9.06,2.5],[14.1,2.45],[14.7,6.1]],DIM,{w:.6}),line([[12.6,2.5],[12.6,6.6]],{w:.35})),
  part('propeller',bar([22.8,3],[40,3.1],.6,DIM),area([[25.6,3.2],[26.8,3.2],[28.4,5.6],[26.6,5.4]],DIM,{w:.4}),propeller(16.5,2.45),propeller(23.4,3))
]
const armourLine=()=>part('belt',area([[32,water-2.2],[202.7,water-2.2],[202.7,water+2.6],[32,water+2.6]],'none',{w:.6}),many(span(39,198,7).map(x=>[[x,water-2.2],[x,water+2.6]]),{w:.25,c:DIM}))

export function side({sail=true,banks=false,key='s'}={}){
  const stripe=(x,s=1)=>[[x+s*2.4,water+.5],[x+7+s*2.4,water+.5],[x+7+s*7,24],[x+s*7,24]]
  const hull=[area(outline(),HULL,{w:.9}),
    part('bottom',area(wetOutline(),RED,{w:.4}),area([...along(()=>water+.55,0,241.8,20),...along(()=>water-.6,0,241.3,20).reverse()],BOOT,{w:.3})),
    armourLine(),
    part('upperBelt',area([...along(deck,32,202.7,4),[202.7,water+2.6],[32,water+2.6]],'none',{w:.35}),many(span(39,198,7).map(x=>[[x,water+2.6],[x,deck(x)]]),{w:.18,c:DIM})),
    banks?part('stripes',clip(key+'hull',outline(),[areas([stripe(58,-1),stripe(121),stripe(181,1)],'#efefec',{w:0}),areas([stripe(51,-1),stripe(65,-1),stripe(114),stripe(128),stripe(174,1),stripe(188,1)],'#2b2724',{w:0}),area([[-4,water],[-4,20],[20,20],[13,water]],'#5a6166',{w:0}),area([[250,water],[250,20],[219,20],[226,water]],'#5a6166',{w:0}),area([[226,water],[232,water+3.2],[236,water+1.2],[241.8,water+4],[241.6,water]],'#f4f4f0',{w:.2}),area([[13,water],[8,water+2],[2,water+.8],[0,water]],'#f4f4f0',{w:.2})])):'',
    part('ports',[...span(4,30,3.1),...span(205,236,3.1)].flatMap(x=>[ring(x,deck(x)-1.4,.19,{f:GLASS,w:.25}),deck(x)-3.8>water+1.2?ring(x+1,deck(x)-3.8,.19,{f:GLASS,w:.25}):''])),
    part('degaussing',line(along(x=>Math.min(deck(x)-.7,14.5+(x>170?(x-170)*.03:0)),6,236,3),{w:.7,c:DIM})),
    part('anchor',area([[233.6,16.4],[236.4,16.4],[236,14],[235,13.2],[234,14]],BOOT,{w:.5}),line([[235,16.4],[235,14.2]],{w:.9,c:PALE}),area([[1.6,14.4],[3.4,14.4],[3.1,12.9],[1.9,12.9]],BOOT,{w:.4})),
    part('breakwater',area([[204.6,deck(205)],[204.8,deck(205)+.9],[207.6,deck(207)+1.5],[207.9,deck(208)]],SIDE,{w:.4})),
    part('rails',rail(-2,34),rail(204,246)),
    part('jack',line([[246.4,deck(246)],[246.4,deck(246)+6.6]],{w:.6}),line([[-2.4,16.6],[-4.6,22.6]],{w:.7}))]
  return sheet([-90,-585,2620,635],'Bismarck',[
    under(),upperParts(),hull,
    part('capstan',[25.6,211.8].map(x=>box(x-.7,deck(x),x+.7,deck(x)+1.1,DIM,{w:.4})),[6,14,204,226,234].map(x=>box(x-.5,deck(x),x+.5,deck(x)+.6,BOOT,{w:.3}))),
    sail?part('sea',area([...along(x=>water+.12*Math.sin(x*.55),-9,253,1),[253,-1.6],[-9,-1.6]],BLUE,{w:0,o:.22}),line(along(x=>water+.12*Math.sin(x*.55),-9,253,1),{w:.7,c:BLUE})):line([[-9,water],[253,water]],{w:.5,c:BLUE,dash:'6 4'}),
    man(203.6,deck(204)),man(72,17.85),scale(70,-2.2,100,10)])
}

/* ---- lengthwise section ---- */
const fills={boiler:HEAT,turbine:'#a9bcc6',generator:'#b9c9a8',magazine:POWDER,shells:SHELLS,oil:OIL,crew:ROOM,plot:RADIO}
/** A barbette with working chamber and the hoists down to the powder and the shells. */
const pit=(name,x,top,s)=>[
  part('barbette',[-1,1].map(d=>box(x+d*(barbette.r-barbette.wall),10.35,x+d*barbette.r,top,BOOT,{w:.3}))),
  part('hoist',box(x-4.6,top-3,x+4.6,top-.3,'#cdd6da',{w:.5}),box(x-4.35,7.95,x+4.35,top-3.1,'#dde4e6',{w:.4}),box(x-2.2,2.9,x+2.2,7.95,'#cdd6da',{w:.5}),many(span(3.6,top-3.4,1).map(h=>[[x-1.9,h],[x+1.9,h]]),{w:.25}),[-1.2,1.2].map(q=>box(x+q-.35,3.2,x+q+.35,top-1,PALE,{w:.35}))),
  part('charges',[-1,1].flatMap(d=>span(0,2,1).map(i=>box(x+d*(2.6+i*.55)-.2,8.1,x+d*(2.6+i*.55)+.2,9.5,'#c7ad5a',{w:.25})))),
  part('shells',[-1,1].flatMap(d=>span(0,2,1).map(i=>area([[-.19,0],[.19,0],[.19,1],[0,1.67],[-.19,1]].map(([a,b])=>[x+d*(2.6+i*.55)+a,5.65+b]),'#5d6b52',{w:.25})))),
  part('turret',turret38(x,top,s)),words(x,deck(x)-4.2,name,{s:14})]
const furnish={
  boiler:(x,x2)=>[0,1].map(i=>{const q=x+.4+i*(x2-x)/2,w=(x2-x)/2-.8;return [area([[q,2],[q+w,2],[q+w*.8,7.6],[q+w*.2,7.6]],'#efe3dc',{w:.5}),ring(q+w/2,7.3,.75,{f:PALE,w:.5}),ring(q+w*.18,2.7,.45,{f:PALE,w:.4}),ring(q+w*.82,2.7,.45,{f:PALE,w:.4}),many([[[q+w*.18,3.1],[q+w*.45,6.7]],[[q+w*.82,3.1],[q+w*.55,6.7]]],{w:.4}),area([[q+w*.4,2.2],[q+w*.6,2.2],[q+w*.5,4]],HEAT,{w:.3})]}),
  turbine:(x,x2)=>[ring(x+2.2,4.2,1.6,{f:PALE,w:.5}),box(x+2.2,3,x2-1.6,5.4,PALE,{w:.5}),box(x+(x2-x)*.45,2.4,x+(x2-x)*.8,6.2,PALE,{w:.5}),many(span(x+3,x2-2,.7).map(q=>[[q,3.1],[q,5.3]]),{w:.2}),bar([x,4.2],[x+1,4.2],.5,DIM)],
  generator:(x,x2)=>span(0,Math.floor((x2-x-3.4)/3),1).map(i=>[box(x+.8+i*3,2.4,x+3.2+i*3,4.4,PALE,{w:.4}),ring(x+2.8+i*3,3.4,.8,{f:SIDE,w:.4})]),
  plot:(x,x2,z,z2)=>[box(x+.6,z+.2,x2-2.6,z+1.2,PALE,{w:.4}),many(span(x+1,x2-3,.7).map(q=>[[q,z+.35],[q,z+1.1]]),{w:.3}),man(x2-1.6,z+.05)],
  radio:(x,x2,z)=>[box(x+.5,z+.2,x2-2.4,z+1.7,PALE,{w:.4}),span(x+1.1,x2-3,.9).map(q=>ring(q,z+1.1,.2,{f:GLASS,w:.2})),man(x2-1.4,z+.05)],
  chain:(x,x2,z,z2)=>many(span(x+.3,x2-.3,.45).map((q,i)=>[[q,z+.2],[q+(i%2?.2:-.2),z2-.6]]),{w:.7}),
  steering:(x,x2,z)=>x<25?[box(x+.6,z+.1,x+3.4,z+1.4,PALE,{w:.4}),box(x+3.8,z+.1,x+5,z+1.6,SIDE,{w:.4})]:[ring(x+2.4,z+1.2,.85,{w:.7}),many([[[x+1.6,z+1.2],[x+3.2,z+1.2]],[[x+2.4,z+.3],[x+2.4,z+2]]],{w:.4})],
  magazine:(x,x2,z)=>span(x+.7,x2-.6,.75).map(q=>box(q-.2,z+.2,q+.2,z+1.5,'#c7ad5a',{w:.2})),
  shellRoom:(x,x2,z)=>span(x+.6,x2-.5,.7).map(q=>area([[q-.17,z+.15],[q+.17,z+.15],[q+.17,z+1.1],[q,z+1.7],[q-.17,z+1.1]],'#5d6b52',{w:.2}))
}
export function long({key='l'}={}){
  const middle=holds.filter(h=>h[6]==null||h[6]<=0&&h[7]>=0),shaft=(x,z)=>x<77?z:null
  const inner=[area(outline(),PAPER,{w:.9}),
    part('oil',clip(key+'dbl',outline(),[box(22,0,234,levels.tank,'#e3dcc4',{w:.4}),box(217.4,1.75,230,5.5,OIL,{w:.4,o:.75}),box(27,1.75,72.3,3.1,OIL,{w:.4,o:.5}),many(span(24,232,2).map(x=>[[x,0],[x,1.75]]),{w:.25,c:DIM})])),
    ...middle.map(([id,x,x2,z,z2,f])=>part(id,box(x,z,x2,z2,fills[f],{w:.5}),furnish[id]?.(x,x2,z,z2)||'')),
    part('shafts',bar([18.2,2.5],[77.3,4.1],.42,DIM),span(30,75,6).map(x=>box(x-.4,2,x+.4,2.5+(x-18)*.027,PALE,{w:.3})),box(73,2.6,76,5.4,SIDE,{w:.4})),
    part('decks',clip(key+'dk',outline(),[line(along(x=>levels.battery+(deck(x)-15)*.75+.2,-3,248,4),{w:.7}),many([[[202.7,7.95],[248,7.95]],[[15,7.95],[21.5,7.95]],[[202.7,5.5],[236,5.5]],[[166,3.1],[217,3.1]]],{w:.45,c:INK}),line([[-4,10.35],[32,10.35]],{w:.5}),line([[202.7,10.35],[248,10.35]],{w:.5})])),
    part('crew',[...span(34,38,2.4),...span(76,150,2.6),...span(204,232,2.6)].map(x=>[line([[x,13.1],[x,14.6]],{w:.3}),box(x+.2,13.1,x+1.9,13.25,'#e6cfa3',{w:.2}),box(x+.2,13.9,x+1.9,14.05,'#e6cfa3',{w:.2}),box(x+.2,10.6,x+1.6,11.4,'#e6cfa3',{w:.2})])),
    part('bulkheads',clip(key+'bh',outline(),[many(sections.slice(1,-1).map(x=>[[x,0],[x,levels.battery]]),{w:1,c:INK})])),
    part('armourDeck',line([[8,10.35],[32,10.35]],{w:1.1,c:BOOT}),line([[32,10.35],[202.7,10.35]],{w:1.3,c:BOOT})),part('foreDeck',line([[202.7,7.95],[233,7.95]],{w:.8,c:BOOT})),
    part('upperDeck',line(along(x=>deck(x)+camber(x)*.5,10.5,224,3),{w:.9,c:BOOT}),line(along(x=>deck(x)+camber(x)*.5+.08,0,230,4),{w:.7,c:TEAK})),
    part('endBulkhead',box(202.55,5.5,202.85,deck(202),BOOT,{w:.5}),box(31.85,5.5,32.15,deck(32),BOOT,{w:.5}))]
  return sheet([-90,-590,2620,710],'Bismarck',[
    under(),upperParts(),inner,
    part('uptake',area([[113.5,10.3],[116.3,15.4],[116.3,32.3],[126.1,32.3],[126.2,29],[127.6,25.7],[131.6,22.9],[133.7,21.7],[140.1,17.85],[144.4,10.3],[133,10.3],[131.7,15.4],[126.2,15.4],[125,10.3]],'#e9d6cc',{w:.5}),many([[[116,11],[118.5,16],[118.5,32]],[[122,11],[122,32]],[[138,11],[134,19],[124.5,27],[124.5,32]]],{w:.35,c:RED})),
    part('conning',box(145.9,25.4,155.1,28.2,SIDE,{w:.5}),box(145.9,25.4,146.25,28.2,BOOT,{w:.3}),box(154.75,25.4,155.1,28.2,BOOT,{w:.3}),box(145.9,27.98,155.1,28.2,BOOT,{w:.3}),man(148.6,25.45),man(152.4,25.45)),
    part('tube',box(150.3,10.4,151.15,25.4,PALE,{w:.5}),box(150.1,10.4,150.3,25.4,BOOT,{w:.2}),box(151.15,10.4,151.35,25.4,BOOT,{w:.2})),
    ...main.map(([name,x,z,s])=>pit(name,x,z,s)),
    ...sections.slice(0,-1).map((x,i)=>words((x+sections[i+1])/2,-1.6,roman[i],{s:9,c:FINE})),
    line([[-9,water],[253,water]],{w:.5,c:BLUE,dash:'6 4'}),scale(70,-5,100,10)])
}

/* ---- cross-section ---- */
const facing=points=>[...points,...points.map(([y,z])=>[-y,z]).reverse()]
const hullAt=x=>{const low=keel(x),top=deck(x);return [...span(low,top-.05,.2),top].map(z=>[half(x,z),z])}
export function cross({at:x=122,banks=false,key='c'}={}){
  const pts=hullAt(x),shape=facing(pts),inside=[],armoured=x>=32&&x<=202.7,top=deck(x),b=(id,...l)=>part(id,...l),rise=camber(x)
  const both=f=>[1,-1].map(f),W=z=>Math.max(0,half(x,z)),bulk=armoured?Math.min(torpedo(x),W(6)-.6):0,far=armoured?bulk:Infinity
  // Decks rise a little towards the middle.
  const arch=(z,w,by=rise)=>span(-6,6,1).map(i=>[w*i/6,z+by*(1-(i/6)**2)])
  const plank=(z,by)=>z<top&&z>keel(x)?b('decks',line(arch(z,W(z),by),{w:.5})):'',gun=main.find(m=>Math.abs(m[1]-x)<5)
  if(keel(x)<1.7)inside.push(b('oil',areas([facing(hullAt(x).filter(p=>p[1]<=1.8))],'#e3dcc4',{w:.5}),many(both(s=>span(1.5,W(1.7),1.8).map(y=>[[s*y,keel(x)],[s*y,1.75]])).flat(),{w:.3,c:DIM})))
  if(armoured){
    // The slanted wall in the side: oil inside it, an empty cell outside.
    const w=W(7)-bulk,a=Math.max(bulk+.3,Math.min(bulk+w*.37,W(4)-.3)),c=Math.min(bulk+w*.62,W(8.6)-.3),foot=W(3.2)*.99
    inside.push(b('oil',both(s=>area([[bulk,1.75],[W(1.75)*.97,1.75],[W(2.5)*.98,2.5],[foot,3.2],[a,4],[c,9],[bulk,10.2]].map(([y,z])=>[s*Math.max(bulk,y),z]),OIL,{w:.4,o:.75}))),
      b('void',both(s=>area([[foot,3.2],...span(3.6,8.2,.4).map(z=>[W(z)-.15,z]),[c,9],[a,4]].map(([y,z])=>[s*y,z]),'#fff',{w:.5}))))
  }
  for(const [id,,,z,z2,f,from,to] of holds.filter(h=>x>=h[1]&&x<h[2])){
    const w=Math.max(.5,Math.min(far-.05,W(z+.6)-.4)),low=Math.max(z,keel(x)+.3),lanes=from==null?[[-w,w]]:from>0?[[from,Math.min(w,to)],[-Math.min(w,to),-from]]:from===0?[[0,w],[-w,0]]:[[from,to]]
    inside.push(b(id,lanes.map(([y,y2])=>box(y,low,y2,z2,fills[f],{w:.5})),
      id==='boiler'?[-1,0,1].map(i=>{const c=i*w*2/3;return [i<1?line([[c+w/3,1.75],[c+w/3,z2]],{w:.8}):'',area([[c-2.7,2.1],[c+2.7,2.1],[c+1.1,8],[c-1.1,8]],'#efe3dc',{w:.6}),ring(c,7.7,.8,{f:PALE,w:.5}),ring(c-2.2,2.8,.45,{f:PALE,w:.4}),ring(c+2.2,2.8,.45,{f:PALE,w:.4}),many(span(0,3,1).flatMap(k=>[[[c-2.2+k*.22,3.2],[c-.5+k*.1,7.1]],[[c+2.2-k*.22,3.2],[c+.5-k*.1,7.1]]]),{w:.25,c:RED}),area([[c-.7,2.2],[c+.7,2.2],[c,4.8]],HEAT,{w:.3})]}):
      id==='turbine'?(from<0?[0]:[-6,6]).map(c=>[ring(c-1.7,4,1.25,{f:PALE,w:.6}),ring(c+1.6,4.1,1.7,{f:PALE,w:.6}),ring(c,5.8,1.4,{f:PALE,w:.6}),ring(c,4.2,.4,{f:DIM,w:.5}),span(0,11,1).map(k=>line([[c+1.6,4.1],[c+1.6+1.6*Math.cos(k*Math.PI/6),4.1+1.6*Math.sin(k*Math.PI/6)]],{w:.2})),man(c+4.2,1.8)]):
      id==='generator'?lanes.flatMap(([y,y2])=>span(y+2,y2-1.6,4.2).map(q=>[box(q-1.2,2.2,q+1.2,4.6,PALE,{w:.5}),ring(q,3.4,.8,{f:SIDE,w:.5})])):
      /plot|radio/.test(id)?[box(-3,z+.2,3,z+1.2,PALE,{w:.5}),man(-4,z),man(4,z)]:
      id==='magazine'?lanes.flatMap(([y,y2])=>span(y+.8,y2-.6,1).filter(q=>!gun||Math.abs(q)>4.8).map(q=>box(q-.2,z+.25,q+.2,z+1.6,'#c7ad5a',{w:.25}))):
      id==='shellRoom'?span(-w+.8,w-.6,.9).filter(q=>!gun||Math.abs(q)>2.4).map(q=>area([[q-.19,z+.15],[q+.19,z+.15],[q+.19,z+1.15],[q,z+1.8],[q-.19,z+1.15]],'#5d6b52',{w:.25})):
      id==='shafts'?[0,-5.4,5.4].filter(y=>Math.abs(y)<w).map(y=>ring(y,x>72?4.1:3.8,.32,{f:DIM,w:.5})):
      id==='steering'?box(-2,z+.1,2,z+1.5,PALE,{w:.4}):id==='chain'?many(span(-w+.4,w-.4,.4).map(y=>[[y,z+.2],[y,z+1.9]]),{w:.8}):''))
  }
  inside.push(plank(levels.battery,rise))
  if(!armoured)for(const z of [levels.armour,levels.upperPlatform,levels.middlePlatform,levels.lowerPlatform])inside.push(plank(z,0))
  if(armoured){
    const zb=water-2.2,yb=W(zb),thick=x>70&&x<166,slope=thick?.11:.12,flat=thick?.08:.1
    inside.push(b('armourDeck',area([[-bulk,10.35],[bulk,10.35],[bulk,10.35-flat],[-bulk,10.35-flat]],BOOT,{w:.5}),both(s=>area([[s*bulk,10.35],[s*(W(8.35)-.1),8.4],[s*(W(8.35)-.1),8.4-slope],[s*bulk,10.35-slope]],BOOT,{w:.6}))),
      b('torpedo',both(s=>area([[s*bulk,Math.max(.4,keel(x))],[s*(bulk+.045),Math.max(.4,keel(x))],[s*(bulk+.045),10.35],[s*bulk,10.35]],BOOT,{w:.6}))),
      b('belt',both(s=>area([[s*yb,zb],[s*W(water+2.6),water+2.6],[s*(W(water+2.6)-.32),water+2.6],[s*(yb-.17),zb]],BOOT,{w:.5}))),
      b('upperBelt',both(s=>area([[s*W(water+2.6),water+2.6],[s*W(top),top],[s*(W(top)-.145),top],[s*(W(water+2.6)-.145),water+2.6]],BOOT,{w:.4}))),
      b('splinter',both(s=>line([[s*bulk,10.35],[s*bulk,top]],{w:.6,c:BOOT}))))
  }else if(x>8&&x<32)inside.push(b('armourDeck',line([[-W(10.3),10.35],[W(10.3),10.35]],{w:1.2,c:BOOT})))
  else if(x>202.7&&x<233)inside.push(b('foreDeck',line([[-W(7.95),7.95],[W(7.95),7.95]],{w:.8,c:BOOT})))
  inside.push(b('crew',both(s=>span(2,Math.max(0,Math.min(far,W(13))-1.4),2.2).filter(y=>!gun||y>6.2).map(y=>[line([[s*y,12.9],[s*y,14.5]],{w:.35}),box(s*y-.6,13.2,s*y+.6,13.35,'#e6cfa3',{w:.25}),box(s*y-.6,14,s*y+.6,14.15,'#e6cfa3',{w:.25})]))))
  // What stands above the deck at this place.
  const upper=arch(top,W(top)),above=[b('upperDeck',area([...upper,...upper.map(([y,z])=>[y,z-(x>10.5&&x<224?.05:.02)]).reverse()],BOOT,{w:.5}),line(upper.map(([y,z])=>[y,z+.09]),{w:.9,c:TEAK}))]
  for(const [id,z,z2,edge] of houses){
    const w=breadth(edge,x)
    if(w<.15)continue
    above.push(b(id,box(-w,Math.max(z,top),w,z2,SIDE,{w:.6}),line([[-w-.15,z2],[w+.15,z2]],{w:.8,c:DIM}),id==='conning'?[box(-w,z,-w+.35,z2,BOOT,{w:.3}),box(w-.35,z,w,z2,BOOT,{w:.3}),box(-w,z2-.22,w,z2,BOOT,{w:.3}),man(-1,z),man(1,z)]:
      id==='hangar'?(z2-z>4&&x>120?both(s=>[line([[s*2.45,z],[s*2.45,z2]],{w:.6}),box(s*3.2,z+.4,s*6.8,z+3,'#7f8f86',{w:.4})]):both(s=>box(s*.8,z+.4,s*5.4,z+3,'#7f8f86',{w:.4}))):
      z2-z<2||w<1.2?'':id==='mast'?many(span(z+.4,z2-.3,.45).map(h=>[[-.25,h],[.25,h]]),{w:.2}):[-w*.6,w*.6].map(y=>man(y,Math.max(z,top+rise*.6)))))
  }
  for(const [id,z,edge] of roofs){const w=breadth(edge,x);if(w>.2)above.push(b(id,line([[-w,z],[w,z]],{w:.8,c:DIM}),many(both(s=>[[s*w,z],[s*w,z+1]]),{w:.4,c:DIM})))}
  if(x>=145.9&&x<=155.1&&!gun)above.push(b('tube',box(-.62,10.35,.62,25.4,BOOT,{w:.3}),box(-.42,10.35,.42,25.4,PALE,{w:.3})))
  if(x>116.2&&x<126.2)above.push(b('uptake',area([[-2.4,10.35],[2.4,10.35],[2.4,18],[-2.4,18]],'#e9d6cc',{w:.4})),b('funnel',box(-2.6,17.85,2.6,32.4,SIDE,{w:.8}),box(-funnel.half,32.3,funnel.half,32.9,DIM,{w:.5}),area([[-2.3,32.9],[2.3,32.9],[1.9,34.4],[-1.9,34.4]],BOOT,{w:.5}),many([[[-.9,18],[-.9,32]],[[.9,18],[.9,32]]],{w:.4,c:RED})))
  for(const [q,y,z,h] of directors)if(Math.abs(q-x)<1.5)above.push(b('directors',(y?both(s=>s*y):[0]).map(c=>[box(c-1.5,z,c+1.5,h-1.6,DIM,{w:.5}),ring(c,h,2.1,{f:PALE,w:.6}),box(c-2.9,h-.3,c+2.9,h+.3,SIDE,{w:.4})])))
  for(const [q,z,z2,arm,r] of finders)if(Math.abs(q-x)<r)above.push(b('finder',box(-arm,z+(z2-z)*.4,arm,z+(z2-z)*.4+1,SIDE,{w:.5}),box(-r,z,r,z2,PALE,{w:.5}),both(s=>ring(s*(arm-.5),z+(z2-z)*.4+.5,.28,{f:GLASS,w:.3}))),b('radar',box(-2,z2-.6,2,z2+1.4,'none',{w:.5}),many([...span(-1.7,1.8,.5).map(y=>[[y,z2-.6],[y,z2+1.4]]),...span(z2-.3,z2+1.2,.45).map(h=>[[-2,h],[2,h]])],{w:.25})))
  for(const [q,y,z] of lamps)if(Math.abs(q-x)<1)above.push(b('searchlights',(y?both(s=>s*y):[0]).map(c=>[lamp(c,z),line([[0,z],[c,z]],{w:.5,c:DIM})])))
  if(x>=catapult.x&&x<=catapult.x2)above.push(b('catapult',box(-catapult.y,catapult.z,catapult.y,catapult.z2,DIM,{w:.5}),many(span(-14.2,14,.8).map(y=>[[y,catapult.z],[y+.4,catapult.z2]]),{w:.3}),box(-2,15.4,2,catapult.z,PALE,{w:.4})))
  if(x>114.7&&x<118.1)above.push(b('crane',both(s=>[box(s*crane.y-1.4,crane.foot-.5,s*crane.y+1.4,crane.foot+.6,DIM,{w:.4}),bar([s*crane.y-1,16.3],[s*crane.y,21],.4,DIM),bar([s*crane.y+1,16.3],[s*crane.y,21],.4,DIM)])))
  for(const {x:q,y,z} of second)if(Math.abs(q-x)<2.5)above.push(b('second',both(k=>[area([[-2.4,0],[-2.1,1.9],[-1.2,2.5],[1.2,2.5],[2.1,1.9],[2.4,0]].map(([a,h])=>[k*y+a,z+h]),SIDE,{w:.6}),[-.9,.9].map(a=>ring(k*y+a,z+1.35,.2,{f:BOOT,w:.4})),box(k*y-2.5,15.1,k*y+2.5,z,DIM,{w:.4}),box(k*y-1.2,10.35,k*y-1.1,15.1,BOOT,{w:.3}),box(k*y+1.1,10.35,k*y+1.2,15.1,BOOT,{w:.3})])))
  for(const {x:q,y,z} of heavy)if(Math.abs(q-x)<1.5)above.push(b('heavy',both(k=>[box(k*y-1.3,z,k*y+1.3,z+2,PALE,{w:.5}),bar([k*y,z+1.4],[k*(y+4),z+4],.24,GUN)])))
  for(const {x:q,y,z} of medium)if(Math.abs(q-x)<.9)above.push(b('medium',both(k=>[box(k*y-.7,z,k*y+.7,z+1.1,PALE,{w:.4}),bar([k*y,z+1],[k*(y+2),z+2.4],.13,GUN)])))
  const guns=gun?(()=>{const [n,,z]=gun,r=barbette.r;return [b('barbette',both(k=>box(k*(r-barbette.wall),10.35,k*r,z,BOOT,{w:.3}))),b('hoist',box(-4.6,z-3,4.6,z-.3,'#cdd6da',{w:.5}),box(-4.35,7.95,4.35,z-3.1,'#dde4e6',{w:.4}),box(-2.2,2.9,2.2,7.95,'#cdd6da',{w:.5}),[-1.2,1.2].map(y=>box(y-.35,3.2,y+.35,z-1,PALE,{w:.35}))),
    b('charges',both(k=>span(0,2,1).map(i=>box(k*(2.6+i*.55)-.2,8.1,k*(2.6+i*.55)+.2,9.5,'#c7ad5a',{w:.25})))),b('turret',area([[-3.8,0],[-4.3,1.2],[-4.3,2.4],[-2.95,3.44],[2.95,3.44],[4.3,2.4],[4.3,1.2],[3.8,0]].map(([y,h])=>[y,z+h]),SIDE,{w:.8}),[-1.85,1.85].map(y=>[ring(y,z+1.25,.55,{f:GUN,w:.5}),ring(y,z+1.25,.19,{f:BOOT,w:.4})])),n==='A'?'':b('finder',both(k=>box(k*4.3,z+1.4,k*5.55,z+3,PALE,{w:.5}))),words(0,z+4.3,{A:'Anton',B:'Bruno',C:'Cäsar',D:'Dora'}[n],{s:7})]})():''
  return sheet([-260,-450,520,510],'Bismarck',[
    area(shape,PAPER,{w:.6}),clip(key+'in',shape,inside),b('shell',line([...pts],{w:1.1,c:INK}),line(pts.map(([y,z])=>[-y,z]),{w:1.1,c:INK})),
    x>70&&x<166?b('keels',both(s=>area([[s*(W(1.6)-.1),1.5],[s*(W(1.6)+.55),.75],[s*(W(1.1)-.1),1]],DIM,{w:.4}))):'',
    x<14.7&&x>8.5?b('rudder',both(s=>area([[s*2.75-.25,2.45],[s*2.75+.25,2.45],[s*1.9+.3,Math.max(6.2,keel(x))],[s*1.9-.3,Math.max(6.2,keel(x))]],DIM,{w:.6}))):'',
    x>10&&x<30?b('propeller',propeller(0,2.45,2.35,false),both(s=>propeller(s*5.7,3,2.35,false))):'',
    ...above,guns,
    line([[-25,water],[-W(water)-.3,water]],{w:.7,c:BLUE}),line([[W(water)+.3,water],[25,water]],{w:.7,c:BLUE}),words(-24.8,water+.5,'9.33 m',{s:6,anchor:'start',c:BLUE}),man(W(top)-.6,top+.1),words(-24.8,-2.6,`${sectionAt(x)} · ${x}`,{s:8,anchor:'start'}),scale(-10,-1.6,20,5)])
}

/* ---- from above ---- */
const flat=(edge,o={})=>area(mirror(edge),o.f||SIDE,{w:.6,...o})
export function above({banks=false,key='a'}={}){
  const rim=mirror(along(deckHalf,-3.3,247.75,1)),both=f=>[1,-1].map(f),paint=banks?'#7b3f35':SIDE
  const turret=([,x,,s])=>{const q=l=>l.map(([a,b])=>[x+s*a,b]);return [[-1.85,1.85].map(y=>[bar([x+s*4.6,y],[x+s*7.2,y],1.1,GUN),bar([x+s*7.2,y],[x+s*9.6,y],.86,GUN),bar([x+s*9.6,y],[x+s*18.05,y],.6,GUN)]),area(mirror(q(turretTop)),paint,{w:.7}),area(mirror(q(turretRoof)),paint,{w:.35}),many(both(k=>[[[x+s*2.75,k*2.95],[x+s*5.2,k*3.75]],[[x-s*6.7,k*2.95],[x-s*7.3,k*4.3]]]).flat(),{w:.3})]}
  const stack=[...houses].map(h=>part(h[0],flat(h[3],{f:h[0]==='hangar'?PALE:SIDE}),h[0]==='hangar'&&h[3][0][0]>120?area([[122.3,-2.4],[133.7,-2.4],[133.7,2.4],[122.3,2.4]],SIDE,{w:.4}):''))
  return sheet([-90,-240,2620,500],'Bismarck',[
    part('planks',area(rim,TEAK,{w:.9}),clip(key+'pl',rim,[many(span(-17.6,17.6,.55).map(y=>[[-3,y],[230,y]]),{w:.12,c:'#8d6f45'}),box(230,-6,248,6,HULL,{w:.4})])),
    part('waterline',many([mirror(along(waterHalf,0,241.55,2)).concat([[0,0]])],{w:.5,c:BLUE})),
    part('breakwater',line([[207.8,0],[204.6,6.4],[203,9.6]],{w:1}),line([[207.8,0],[204.6,-6.4],[203,-9.6]],{w:1}),both(s=>line([[172.2,s*6.3],[166.6,s*13.8]],{w:1}))),
    part('capstan',both(s=>[ring(211.8,s*2.7,.9,{f:DIM,w:.6}),line([[211.8,s*2.7],[235,s*3]],{w:1.1,c:BOOT}),ring(25.6,s*2.3,.8,{f:DIM,w:.5})])),
    part('hatches',[[222,0],[199.4,8],[28,0],[36,-7],[18,3]].map(([x,y])=>box(x-.9,y-.7,x+.9,y+.7,PALE,{w:.5}))),
    part('spares',both(s=>propeller(57.8,s*3.9,2.35,false))),
    part('barbette',main.map(([,x])=>ring(x,0,barbette.r,{f:SIDE,w:.6}))),part('second',second.flatMap(({x,y})=>both(k=>ring(x,k*y,2.5,{f:SIDE,w:.4})))),
    stack.slice(0,1),part('barbette',main.slice(1,3).map(([,x])=>ring(x,0,barbette.r,{f:SIDE,w:.6}))),part('boats',both(s=>[[118.5,11.9,11],[106,10.9,9]].map(([x,y,l])=>[area([[x-l/2,s*y-1],[x+l*.25,s*y-1.2],[x+l/2,s*y],[x+l*.25,s*y+1.2],[x-l/2,s*y+1]],'#e6cfa3',{w:.5}),many(span(x-l*.35,x+l*.3,1.3).map(q=>[[q,s*y-.8],[q,s*y+.8]]),{w:.3})]))),
    part('deckhouse',flat(roofs[0][2],{w:.5})),stack.slice(1,11),part('bridge',flat(roofs[1][2],{f:PALE}),both(s=>area([[150.2,s*7.7],[157,s*7.7],[157,s*8.6],[150.2,s*8.6]],PALE,{w:.4}))),stack.slice(11),
    part('catapult',box(catapult.x,-catapult.y,catapult.x2,catapult.y,DIM,{w:.6}),many(span(-14,14,.9).map(y=>[[catapult.x,y],[catapult.x2,y+.5]]),{w:.3})),
    part('plane',area([[111.9,-10.6],[112.9,-10.6],[113.1,-2.4],[112.4,-1.2]],'#7f8f86',{w:.4}),area([[111.7,-4.4],[113.1,-4.4],[112.9,6.2],[111.9,6.2]],'#7f8f86',{w:.5}),area([[106.3,-2],[118.5,-2],[118.5,0],[106.3,0]],'#7f8f86',{w:.5}),box(110.2,5.2,114.6,6.1,'#7f8f86',{w:.4})),
    part('crane',both(s=>[ring(crane.x,s*crane.y,1.5,{f:DIM,w:.5}),bar([crane.x,s*crane.y],[crane.tip[0],s*crane.y],.7,DIM)])),
    part('funnel',area(arc(121.2,0,5.2,funnel.half),DIM,{w:.8}),area(arc(121,0,4,1.85),BOOT,{w:.6}),many([[[117.2,0],[124.9,0]],[[121,-1.8],[121,1.8]]],{w:.5,c:PALE})),
    part('searchlights',lamps.flatMap(([x,y])=>(y?both(s=>s*y):[0]).map(c=>[ring(x,c,1.15,{f:DIM,w:.4}),ring(x,c,.75,{f:'#f8f4dc',w:.4})]))),
    part('finder',finders.map(([x,,,a,r])=>[box(x-.5,-a,x+.5,a,SIDE,{w:.6}),ring(x,0,r,{f:PALE,w:.6})]),main.slice(1).flatMap(([,x,,s])=>both(k=>area([[-3.7,3.1],[-6,3.1],[-6,5.3],[-3.7,5.55]].map(([a,b])=>[x+s*a,k*b]),PALE,{w:.5})))),
    part('radar',finders.map(([x])=>box(x+(x>100?1.6:-1.6)-.15,-2,x+(x>100?1.6:-1.6)+.15,2,DIM,{w:.5}))),
    part('directors',directors.flatMap(([x,y])=>(y?both(s=>s*y):[0]).map(c=>ring(x,c,2.1,{f:PALE,w:.6})))),
    part('masts',ring(102,0,.4,{f:DIM,w:.4}),many(both(s=>[[101.8,0],[97.2,s*2.7]]),{w:.8,c:DIM})),
    part('turret',main.map(turret)),
    part('second',both(k=>second.map(({x,y,s})=>[area([[2.5,-1.5],[1.6,-2.3],[-3.4,-2.1],[-4,0],[-3.4,2.1],[1.6,2.3],[2.5,1.5]].map(([a,h])=>[x+s*a,k*y+h]),paint,{w:.6}),[-.9,.9].map(q=>bar([x+s*2.4,k*y+q],[x+s*7.1,k*y+q],.3,GUN))]))),
    part('heavy',both(k=>heavy.map(({x,y,s})=>[area([[-1.6,-1.3],[1.2,-1.5],[1.2,1.5],[-1.6,1.3]].map(([a,h])=>[x+s*a,k*y+h]),PALE,{w:.5}),[-.35,.35].map(q=>bar([x+s,k*y+q],[x+s*5.5,k*y+q],.22,GUN))]))),
    part('medium',both(k=>medium.map(({x,y,s})=>[ring(x,k*y,.8,{f:PALE,w:.4}),line([[x,k*y],[x+s*2.4,k*y]],{w:.8,c:GUN})]))),
    part('light',both(k=>light.map(({x,y})=>[ring(x,k*y,.4,{f:DIM,w:.3}),line([[x,k*y],[x+(x<70?-1.4:1.4),k*y]],{w:.5,c:GUN})]))),
    man(216,-6),scale(70,-20.6,100,10)])
}

/* ---- the superstructure deck by deck ---- */
const tones={flag:'#e8cfa0',staff:'#e8cfa0',cabins:'#efe6cd',offices:'#dbe2cf',service:'#eceeec',shelter:'#d9d3ce',hangar:'#d3ded6',uptake:'#e9d6cc',conning:'#c9ced3',aftConning:'#c9ced3',chart:RADIO,bridge:'#d5e3ea',admiralBridge:'#d5e3ea',bridgeCabin:'#e8cfa0',nightCrew:'#d9d3ce',weather:RADIO,lookout:'#d5e3ea',foretop:'#c9ced3',mast:'#eceeec',directors:PALE,searchlights:'#f8f4dc'}
/** Words in a room, broken into lines and made as large as they fit. */
const label=([,x,x2,y,y2,text])=>{
  const w=x2-x,h=y2-y,parts=text.split(' ')
  let best={s:0}
  for(let n=1;n<=parts.length;n++){
    const lines=Array.from({length:n},()=>[]),most=text.length/n+1
    let i=0
    for(const p of parts){if(lines[i].length&&(lines[i].join(' ')+' '+p).length>most&&i<n-1)i++;lines[i].push(p)}
    const rows=lines.filter(l=>l.length).map(l=>l.join(' ')),s=Math.min(7.5,(w*10-1.5)/(Math.max(...rows.map(r=>r.length))*.5),(h*10-1)/(rows.length*1.12))
    if(s>best.s)best={s,rows}
  }
  return best.rows.map((r,i)=>words((x+x2)/2,(y+y2)/2+((best.rows.length-1)/2-i)*best.s*.112-best.s*.032,r,{s:Math.round(best.s*10)/10}))
}
export function decks({key='d'}={}){
  const rows=[-16,-43,-65.5,-86]
  return sheet([590,-20,1190,960],'Bismarck',[
    plans.map(({name,z,row,dx=0,edge,wall,rooms},i)=>{
      // The house in which a room lies cuts off what reaches beyond its walls.
      const around=houses.filter(h=>h[1]<=z+.1&&h[2]>z+.1&&!/onning/.test(h[0])),inside=(r,k)=>{const h=r[0]!=='uptake'&&around.find(h=>breadth(h[3],(r[1]+r[2])/2)>0);return h?clip(`${key}${i}-${k}`,mirror(h[3]),[area(square(r[1],r[3],r[2],r[4]),tones[r[0]],{w:.4})]):area(square(r[1],r[3],r[2],r[4]),tones[r[0]],{w:.4})}
      const y=rows[row],from=edge[0][0],to=edge.at(-1)[0],wide=Math.max(...edge.map(p=>p[1]))
      return `<g transform="translate(${dx*10} ${-y*10})">${[
        part(/^(Ober|Unteres M|Brücken|Unteres B)/.test(name)?'tower':name==='Aufbaudeck'?'house':name==='Bordwetterwarte'?'mast':name==='Admiralsbrücke'?'admiralBridge':name==='Scheinwerferdeck'?'searchlights':name==='Vormars'?'foretop':'deckhouse',area(mirror(edge),'#e4ddc8',{w:.8}),(name==='Aufbaudeck'?[houses[1][3],houses[7][3]]:wall?[wall]:[]).map(e=>area(mirror(e),PAPER,{w:.9}))),
        name==='Aufbaudeck'?[part('barbette',main.slice(1,3).map(([,x])=>[ring(x,0,barbette.r,{f:PAPER,w:.9}),ring(x,0,barbette.r-barbette.wall,{f:PAPER,w:.5})])),part('conning',flat(houses[11][3],{f:tones.conning,w:1})),part('second',second.flatMap(({x,y})=>[1,-1].map(k=>ring(x,k*y,2.5,{f:SIDE,w:.5})))),part('directors',ring(75.7,0,1.45,{f:PALE,w:.7})),part('heavy',heavy.flatMap(({x,y})=>[1,-1].map(k=>ring(x,k*y,.6,{f:PALE,w:.5}))))]:'',
        /Brückendeck|Unteres M/.test(name)?part('conning',flat(houses[11][3],{f:tones.conning,w:1.1})):/^Deckshaus|^Achterer/.test(name)?part('aftConning',flat(houses[5][3],{f:tones.aftConning,w:1})):'',
        /Brückendeck/.test(name)?part('directors',[7,-7].map(c=>ring(137.65,c,1.5,{f:PALE,w:.6}))):'',
        rooms.map((r,k)=>part(r[0],/onning/.test(r[0])?'':inside(r,k),label(r))),wall?many([mirror(wall).concat([[wall[0][0],wall[0][1]]])],{w:.9,c:INK}):name==='Aufbaudeck'?many([houses[1][3],houses[2][3],houses[7][3]].map(e=>[...mirror(e),e[0]]),{w:.9,c:INK}):''
      ].flat(9).join('')}${words((from+to)/2,wide+(row===3?2.2:1.1),`${name} · ${String(z).replace('.',',')} m`,{s:row===3&&dx?8.5:13})}</g>`
    }),
    man(62,-2.4),scale(64,-95,20,5)])
}

/* ---- armour ---- */
const shade=mm=>mm>=300?'#1d1713':mm>=200?'#55504c':mm>=140?'#7d7672':mm>=100?'#a59e98':mm>=60?'#c7c1bb':'#e2ddd6'
export function armour({key='r'}={}){
  const plate=(id,x,z,x2,z2,mm,label=mm)=>part(id,box(x,z,x2,z2,shade(mm),{w:.5}),label?words((x+x2)/2,(z+z2)/2-.45,label,{s:17,c:mm>=140?'#fff':INK}):''),high=38
  const lower=y=>y-high
  const planHalf=(from,to)=>along(x=>Math.max(0,waterHalf(x)-.3),from,to,2)
  return sheet([-90,-430,2620,900],'Bismarck',[
    area(outline(),PAPER,{w:.8}),line([[-9,water],[253,water]],{w:.6,c:BLUE,dash:'6 4'}),
    part('lightPlate',area([[202.7,7.1],[233,7.1],[233,13.2],[202.7,13.2]],shade(60),{w:.5}),words(217,9.6,'60',{s:17}),box(12,7.1,32,12,shade(80),{w:.5}),words(22,9.1,'80',{s:17})),
    plate('belt',32,water-2.2,202.7,water+2.6,320),part('upperBelt',area([...along(deck,32,186.7,4),[186.7,water+2.6],[32,water+2.6]],shade(145),{w:.5}),words(110,13.1,'145',{s:17,c:'#fff'}),area([...along(deck,186.7,202.7,4),[202.7,water+2.6],[186.7,water+2.6]],shade(120),{w:.5}),words(199.8,13.2,'120',{s:17})),
    part('endBulkhead',box(202.4,5.5,203.2,deck(202),shade(220),{w:.4}),box(31.5,5.5,32.3,deck(32),shade(220),{w:.4}),words(204.5,5.2,'145-220',{s:15,anchor:'start'})),
    part('barbette',main.map(([,x,z])=>[box(x-barbette.r,deck(x),x+barbette.r,z,shade(340),{w:.5}),words(x,(deck(x)+z)/2-.4,'340',{s:13,c:'#fff'})])),
    part('turret',main.map(([,x,z,s])=>[turret38(x,z,s),words(x-s*1.5,z+1.2,'130-360',{s:13})])),
    part('second',second.map(q=>[turret15(q),words(q.x-q.s*.8,q.z+.7,'20-100',{s:10})])),
    part('conning',box(145.9,25.4,155.1,28.2,shade(350),{w:.6}),words(150.5,26.3,'350',{s:15,c:'#fff'})),part('tube',box(150.1,15.4,151.35,25.4,shade(220),{w:.4}),words(152,22,'220',{s:13,anchor:'start'})),
    part('aftConning',box(81.8,22.6,87.4,25.4,shade(150),{w:.6}),words(84.6,23.5,'150',{s:15,c:'#fff'})),part('foretop',box(133.85,37.4,140.2,39.65,shade(60),{w:.6}),words(137,38,'60',{s:15})),
    // The armour deck from above.
    `<g transform="translate(0 ${high*10-150})">${[
      area(mirror(along(waterHalf,0,241.55,2)),PAPER,{w:.7}),
      part('armourDeck',area(mirror(planHalf(32,202.7)),shade(110),{w:.6}),area(mirror(along(x=>Math.max(1,torpedo(x)),32,202.7,2)),shade(80),{w:.6}),areas([mirror(along(x=>Math.max(1,torpedo(x)),32,72,2)),mirror(along(x=>Math.max(1,torpedo(x)),160,202.7,2))],shade(100),{w:.5}),words(55.2,-.4,'100',{s:17}),words(118,-.4,'80',{s:19}),words(183.4,-.4,'100',{s:17}),words(118,waterHalf(118)-3.4,'110',{s:17}),words(172,waterHalf(172)-2.7,'120',{s:17}),words(47,waterHalf(47)-2.2,'120',{s:17})),
      part('steering',area(mirror(planHalf(8,32)),shade(110),{w:.6}),words(21,-.4,'110',{s:17})),
      part('foreDeck',area(mirror(planHalf(202.7,233)),shade(20),{w:.6}),words(214,-.4,'20',{s:17})),
      part('torpedo',many([1,-1].map(s=>along(x=>s*Math.max(1,torpedo(x)),32,202.7,3)),{w:1.3,c:BOOT}),words(140,-waterHalf(140)+2.1,'45',{s:15})),
      part('barbette',main.map(([,x])=>[ring(x,0,barbette.r,{f:shade(220),w:.5}),ring(x,0,barbette.r-.22,{f:PAPER,w:.4}),words(x,-.4,'220',{s:13})]))
    ].flat(9).join('')}</g>`,
    [[320,'300 mm +'],[220,'200 +'],[145,'140 +'],[110,'100 +'],[80,'60 +'],[20,'20 +']].map(([mm,t],i)=>[box(52+i*25,-42,57+i*25,-44.5,shade(mm),{w:.5}),words(58+i*25,-44.1,t,{s:18,anchor:'start'})])])
}

/* ---- enlarged: turret Anton, shells, plane, propeller, rudder. Each at its own scale. ---- */
const ruler=(x,z,l,step,t,s)=>[box(x,z,x+l,z-t,'#fff',{w:.12}),span(0,l-step,step*2).map(q=>box(x+q,z,x+q+step,z-t,INK,{w:.1})),span(0,l,step).map(q=>words(x+q,z-t-s*.1,q===l?q+' m':q,{s,c:FINE}))]
export function enlarged({key='e'}={}){
  const big=(k,x,y,...inner)=>`<g transform="translate(${x} ${y}) scale(${k})">${inner.flat(9).join('')}</g>`
  const shell=(x,l,c)=>area([[x-.19,0],[x+.19,0],[x+.19,l*.62],[x+.13,l*.84],[x,l],[x-.13,l*.84],[x-.19,l*.62]],c,{w:.12})
  return sheet([130,60,2370,1350],'Bismarck',[
    big(5.4,700,1340,[
      part('decks',many([14.1].flatMap(h=>[[[-9,h-1],[-5.4,h-1]],[[5.4,h-1],[9,h-1]]]),{w:.35}),many([[[-9,8],[9,8]],[[-9,5.5],[9,5.5]],[[-9,3.1],[9,3.1]]],{w:.35})),
      part('armourDeck',box(-9,10.25,-5.3,10.35,BOOT,{w:.15}),box(5.3,10.25,9,10.35,BOOT,{w:.15})),part('upperDeck',box(-9,15.7,-5.3,15.75,BOOT,{w:.15}),box(5.3,15.7,9,15.75,BOOT,{w:.15}),line([[-9,15.83],[-5.4,15.83]],{w:.5,c:TEAK}),line([[5.4,15.83],[9,15.83]],{w:.5,c:TEAK})),
      part('barbette',[-1,1].map(s=>[box(s*4.96,15.75,s*5.3,16.75,BOOT,{w:.15}),box(s*5.08,10.35,s*5.3,15.75,BOOT,{w:.15})])),
      part('hoist',box(-4.7,14.1,4.7,16.5,'#cdd6da',{w:.25}),box(-4.35,8.1,4.35,14,'#dde4e6',{w:.25}),box(-2.3,2.9,2.3,8.1,'#dde4e6',{w:.25}),[-1.1,1.1].map(q=>[box(q-.4,3.2,q+.4,16.3,PALE,{w:.2}),many(span(3.6,16,.6).map(h=>[[q-.4,h],[q+.4,h]]),{w:.1})]),span(-4.4,4.4,.8).map(q=>ring(q,16.6,.14,{f:DIM,w:.12})),[-3.4,3.4].map(q=>[box(q-.7,11.2,q+.7,12.5,SIDE,{w:.2}),ring(q,13.1,.4,{f:SIDE,w:.2})]),man(-3.6,14.1),man(7.6,8.05),man(-7.8,5.55)),
      part('charges',[-1,1].flatMap(s=>span(0,3,1).map(i=>box(s*(5+i*.55)-.2,8.1,s*(5+i*.55)+.2,9.8,'#c7ad5a',{w:.15})))),part('shells',[-1,1].flatMap(s=>span(0,5,1).map(i=>`<g transform="translate(${n(s*(3.1+i*.55)*10)} -56)">${shell(0,1.672,'#5d6b52')}</g>`))),
      `<g transform="translate(0 -167.5)">${[part('turret',area(turretSide,SHELL,{w:.35}),area([[4.8,.3],[4.45,2.2],[2.5,3.22],[-6.5,3.25],[-7.5,2.75],[-8.45,2.4],[-8.45,.45],[-5.1,.3]],ROOM,{w:.2}),man(-5.6,.4),man(-3.6,.4)),
        part('gun',bar([-1.6,1.25],[7.2,1.25],1.1,GUN,{w:.25}),bar([7.2,1.25],[9.6,1.25],.86,GUN,{w:.25}),bar([9.6,1.25],[18.05,1.25],.6,GUN,{w:.25}),line([[-1.4,1.25],[18.05,1.25]],{w:.18,c:PALE}),ring(2.6,1.25,.8,{f:SIDE,w:.25}),bar([-1.6,1.2],[-3,1.1],.3,DIM,{w:.15})),
        part('finder',box(-6,1.4,-3.7,3,'none',{w:.25}),ring(-4.85,2.2,.3,{f:GLASS,w:.15}))].join('')}</g>`]),
    big(16,1640,520,[part('shells',[[0,1.672,'#5d6b52'],[1.1,1.71,'#b98b2f'],[2.2,1.748,'#b98b2f']].map(([x,l,c])=>`<g transform="translate(${x*10} 0)">${shell(0,l,c)}${line([[-.19,.16],[.19,.16]],{w:.35,c:'#c9a24b'})}</g>`)),part('charges',box(3.2,0,3.58,1.35,'#c9a24b',{w:.12}),box(4,0,4.36,1.1,'#d9c9a0',{w:.12})),man(-1.3,0),ruler(-2,-.25,4,1,.12,1.6)]),
    big(4.6,2130,850,[part('plane',plane(0,0)),man(-7.2,0),ruler(-5,-.8,10,2,.35,5)]),
    big(6,1400,1350,[part('propeller',propeller(0,2.35,2.35,false)),man(3.6,0)]),
    big(6,2050,1350,[part('rudder',area([[-3.4,4.1],[-2.84,0],[2.2,-.05],[2.8,3.6]],DIM,{w:.3}),line([[.7,.1],[.7,5.6]],{w:1.4,c:SIDE})),man(-4.6,0)])])
}
export const draw={side,long,cross:q=>cross(q),decks,above,armour,enlarged}
