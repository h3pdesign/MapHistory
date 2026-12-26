import {part,line,area,many,box,ring,words,clip,sheet,span,arc,areas,square,INK,FINE} from '../../resolution/pen.js'
import {given,water,deck,deckHalf,waterHalf,half,keel,profile,belowDeck,sections,roman,inboard,lineAt} from './plan.js'

/** The sheets of the Bismarck. Ten units are one metre. x is the frame, the bow lies on the right. */
const HULL='#99a1a5',SIDE='#c3c9cb',PALE='#dfe3e4',DIM='#7d868b',RED='#93493d',BOOT='#3a3836',TEAK='#d8bb88',GLASS='#33444c',GUN='#6f787d',CUT='#b98d5d',BLUE='#5d87a1',OIL='#8a7a5a',HEAT='#d8a08a',POWDER='#d9c27a',ROOM='#eef0ee',PAPER='#fbf7ec'
const thin={w:.45},T=given.turrets
const mirror=points=>[...points,...points.map(([x,y])=>[x,-y]).reverse()]
const bar=(a,b,t,f=SIDE,o={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[-(b[1]-a[1])/l*t/2,(b[0]-a[0])/l*t/2];return area([[a[0]+u[0],a[1]+u[1]],[b[0]+u[0],b[1]+u[1]],[b[0]-u[0],b[1]-u[1]],[a[0]-u[0],a[1]-u[1]]],f,{w:.4,...o})}
const along=(f,from,to,step=1)=>[...span(from,to-.01,step),to].map(x=>[x,f(x)])
const man=(x,z,c='#5b4a3c')=>`<g fill="${c}" opacity=".85">${ring(x,z+1.62,.12,{f:c,c:'none'})}${area([[x-.2,z+1.45],[x+.2,z+1.45],[x+.24,z+.85],[x+.14,z+.85],[x+.13,z],[x-.13,z],[x-.14,z+.85],[x-.24,z+.85]],c,{w:0})}</g>`
const scale=(x,z,length,step)=>[box(x,z,x+length,z-.7,'#fff',{w:.5}),span(0,length-step,step*2).map(s=>box(x+s,z,x+s+step,z-.7,INK,{w:.3})),span(0,length,step).map(s=>words(x+s,z-2.1,s,{s:step<5?5:11,c:FINE})),words(x+length+(step<5?.8:3),z-.7,'m',{s:step<5?5:11,c:FINE,anchor:'start'})]
const rail=(from,to,z=deck)=>[many([along(x=>z(x)+1.05,from,to),along(x=>z(x)+.55,from,to),...span(from,to,2.5).map(x=>[[x,z(x)],[x,z(x)+1.05]])],{w:.25,c:DIM})]

/* ---- superstructure: [part, from, to, lower, upper height, half breadth] ---- */
const D=15
export const blocks=[
  ['house',72,163,D,17.4,10.4],['house',76,159,17.4,19.8,8.4],['tower',138,160.5,19.8,22.4,7.4],['tower',139,158,22.4,25,6.2],['conning',152.5,160,25,28.2,3.4],['tower',140,153,25,28,4.6],['tower',141,151.5,28,31.4,3.8],['tower',141.5,150.5,31.4,34.8,3.2],['foretop',140.5,151,34.8,37.4,4],
  ['hangar',117.5,136,19.8,24.8,8.6],['hangar',94,108.5,19.8,25.2,7.2],['house',79,94,19.8,22.2,6],['aftConning',79,86,22.2,25.4,2.6]
]
const main=[['A',T.A,deck(T.A)+1.1,1],['B',T.B,deck(T.B)+6.1,1],['C',T.C,deck(T.C)+6.3,-1],['D',T.D,deck(T.D)+1.1,-1]]
const second=[[157.5,D+1.2,1],[133.8,D+3.4,1],[103.7,D+1.2,-1]]
const heavy=[[144.5,D+4.8,1],[122.5,D+4.8,1],[91.5,D+4.8,-1],[84,D+4.8,-1]]
const medium=[[136.5,25,1],[132,25,1],[88,22.3,-1],[76.5,20,-1]]
const light=[[163,17.6],[151,28.2],[108,25.3],[72.8,17.6],[147,31.6]]
/** A twin turret from the side. s: 1 looks forward. */
const turret38=(x,z,s)=>[area([[x-4.2,z],[x+4.2,z],[x+4.2,z-1.1],[x-4.2,z-1.1]],DIM,thin),area([[x-s*8,z+.5],[x-s*7.4,z+3.6],[x-s*2,z+4.3],[x+s*3.6,z+4.1],[x+s*6.1,z+1.9],[x+s*5.4,z+.2],[x-s*6,z+.2]],SIDE,{w:.7}),
  bar([x+s*4.8,z+2.4],[x+s*9,z+2.62],1.15,GUN),bar([x+s*9,z+2.62],[x+s*20.2,z+3],.74,GUN),line([[x-s*2,z+4.3],[x-s*2.2,z+.2]],{w:.3,c:DIM}),box(x-.6,z+.9,x+.6,z+2.9,PALE,{w:.3}),many(span(1.2,2.7,.3).map(h=>[[x-.4,z+h],[x+.4,z+h]]),{w:.25})]
const finder=(x,z,w=5.4)=>[box(x-1.5,z,x+1.5,z+2,PALE,thin),box(x-w/2,z+.7,x+w/2,z+1.5,SIDE,thin)]
const turret15=(x,z,s)=>[area([[x-s*3.6,z],[x-s*3.4,z+2.1],[x+s*1.7,z+2.4],[x+s*3.2,z+1.1],[x+s*3,z]],SIDE,{w:.6}),bar([x+s*2.6,z+1.3],[x+s*9.4,z+1.7],.34,GUN)]
const flak10=(x,z,s)=>[area([[x-1.8,z],[x-1.7,z+2],[x+s*1.1,z+2.3],[x+s*1.6,z]],PALE,{w:.5}),bar([x+s*.8,z+1.5],[x+s*6,z+3.5],.24,GUN),bar([x+s*.8,z+1.3],[x+s*6.1,z+3.2],.24,GUN)]
const flak3=(x,z,s)=>[area([[x-.7,z],[x+.7,z],[x+.4,z+1.1],[x-.4,z+1.1]],PALE,{w:.4}),bar([x,z+1],[x+s*2.8,z+2.3],.13,GUN)]
const flak2=(x,z)=>[line([[x-.4,z],[x,z+1],[x+.4,z]],{w:.4}),line([[x-.3,z+.9],[x+1.4,z+1.7]],{w:.7,c:GUN})]
const boat=(x,z,l=11)=>[area([[x-l/2,z+1.4],[x-l/2+.8,z],[x+l/2-1.6,z],[x+l/2,z+1.6]],'#e6cfa3',{w:.5}),line([[x-l/2+.2,z+1.1],[x+l/2-.3,z+1.2]],{w:.3})]
const plane=(x,z)=>[area([[x-5.4,z+2.6],[x-4,z+2.1],[x+3.6,z+1.7],[x+5.2,z+2.2],[x+5.2,z+3.1],[x+3.4,z+3.4],[x+1.4,z+4.1],[x-.6,z+3.7],[x-5.5,z+3.1]],'#7f8f86',{w:.5}),area([[x-5.6,z+2.8],[x-6,z+4.3],[x-4.9,z+4.3],[x-4.2,z+3.1]],'#7f8f86',{w:.4}),area([[x-3.8,z+.5],[x-2.8,z+.1],[x+3.6,z+.1],[x+4.9,z+.8],[x+3.2,z+1.1],[x-3,z+1]],PALE,{w:.5}),many([[[x+2.4,z+1.1],[x+2,z+1.9]],[[x-.6,z+1.1],[x-.4,z+2]],[[x+5.3,z+1.2],[x+5.3,z+4]]],{w:.5}),box(x-.3,z+3.7,x+1.6,z+4.1,GLASS,{w:.3})]
const light150=(x,z)=>[box(x-.5,z,x+.5,z+.7,DIM,{w:.3}),ring(x,z+1.4,.8,{f:PALE,w:.5}),ring(x,z+1.4,.5,{f:'#f8f4dc',w:.3})]

/** Small things on the walls of the superstructure: doors, ladders, railings, ventilators, rafts, paravanes. */
const fittings=[
  ...blocks.filter(q=>!/onning/.test(q[0])).map(([,x,x2,z,z2])=>[
    area([[x,z],[x+1.1,z],[x+1.1,z2],[x,z2]],DIM,{w:0,o:.35}),area([[x2-1.1,z],[x2,z],[x2,z2],[x2-1.1,z2]],'#fff',{w:0,o:.28}),
    many([along(()=>z2+1,x-.4,x2+.4,x2-x+.8),along(()=>z2+.5,x-.4,x2+.4,x2-x+.8),...span(x-.4,x2+.4,1.7).map(q=>[[q,z2],[q,z2+1]])],{w:.2,c:DIM}),
    span(x+5,x2-3,x2-x>40?11.7:7.3).map(q=>[box(q-.36,z+.1,q+.36,z+1.95,PALE,{w:.3}),ring(q+.2,z+1,.05,{w:.2})]),
    many([x+2.6,x2-2.2].flatMap(q=>[[[q,z],[q,z2]],[[q+.4,z],[q+.4,z2]],...span(z+.3,z2-.1,.35).map(h=>[[q,h],[q+.4,h]])]),{w:.2,c:FINE})]),
  [75,81.4,96.5,109.4,117,136.6,142,161.2].map(x=>[box(x-.35,17.4,x+.35,18.6,PALE,{w:.35}),area([[x-.6,18.6],[x+.6,18.6],[x+.35,19.2],[x-.35,19.2]],DIM,{w:.3})]),
  [[86,16],[92,16],[111,15.7],[146,16],[152,16]].map(([x,z])=>[area(arc(x,z,1.5,.42),'#e6cfa3',{w:.35}),area(arc(x,z,1.05,.18),SIDE,{w:.25})]),
  [[104,15.5],[131,15.5]].map(([x,z])=>many([[[x,z],[x+5,z]],[[x,z+.5],[x+5,z+.5]]],{w:.45,c:DIM}))
]
const upperParts=(o={})=>{
  const b=(id,...list)=>part(id,...list)
  return [
    b('masts',bar([143.5,37],[143.2,52],.5,DIM),bar([139.6,43],[146.8,43],.22,DIM),bar([141,48],[145.6,48],.18,DIM),bar([106.5,24],[106.2,50],.62,DIM),bar([102.5,38],[110,38],.25,DIM),bar([106.5,25],[101.8,36],.3,DIM),area([[104.8,37],[108.4,37],[108,39.3],[105.2,39.3]],SIDE,{w:.4})),
    b('aerials',many([[[143.2,51],[106.2,49]],[[143.2,49],[106.2,46]],[[143.2,51],[232,deck(232)+3]],[[143.2,48],[218,deck(218)+3]],[[106.2,49],[14,deck(14)+4]],[[106.2,46],[24,deck(24)+3]]],{w:.25,c:DIM})),
    ...blocks.map(([id,x,x2,z,z2])=>b(id,box(x,z,x2,z2,SIDE,{w:.6}),line([[x-.5,z2],[x2+.5,z2]],{w:.8,c:DIM}),many(span(z+.9,z2-.4,.9).map(h=>[[x+.2,h],[x2-.2,h]]),{w:.12,c:DIM}),id==='hangar'?[box(x+(x2-x)*.22,z+.3,x+(x2-x)*.78,z2-.5,PALE,{w:.5}),many(span(x+(x2-x)*.22,x+(x2-x)*.78,.7).map(q=>[[q,z+.3],[q,z2-.5]]),{w:.2,c:DIM})]:span(x+1.6,x2-1.6,id==='house'?3.1:2.2).map(q=>id==='conning'||id==='aftConning'?box(q-.5,z2-1.05,q+.4,z2-.75,GLASS,{w:.2}):ring(q,z+1.5,.17,{f:GLASS,w:.25})))),
    b('bridge',box(149,28,157,28.9,PALE,thin),many([span(149.6,156.8,1).map(x=>[x,28.9]).concat([[157,28.2]])],{w:.6}),box(151,29,154.6,30.2,GLASS,{w:.3}),box(147,31.4,154,31.8,DIM,{w:.4}),box(139,34.6,152.4,35,DIM,{w:.4})),
    b('radar',[[156.6,28.2],[146,37.4],[82.5,25.4]].map(([x,z])=>[finder(x,z,3),box(x-2.2,z+2,x+2.2,z+4,'none',{w:.6}),many([...span(x-1.7,x+1.8,.55).map(q=>[[q,z+2],[q,z+4]]),...span(z+2.4,z+3.8,.45).map(h=>[[x-2.2,h],[x+2.2,h]])],{w:.25})])),
    b('directors',[[151.2,22.4],[139,25],[90,22.2],[79.5,22.2]].map(([x,z],i)=>[box(x-.8,z,x+.8,z+1.4,DIM,{w:.4}),i%3?ring(x,z+2.6,1.7,{f:PALE,w:.6}):finder(x,z+1,4)])),
    b('house',fittings),
    b('funnel',area([[120.8,19.8],[122,33],[132.2,34],[133.8,19.8]],SIDE,{w:.8}),area([[120.8,19.8],[122,33],[123.4,33.1],[122.4,19.8]],DIM,{w:0,o:.35}),area([[131.9,19.8],[130.7,33.9],[132.2,34],[133.8,19.8]],'#fff',{w:0,o:.25}),area([[121.6,32.8],[121.9,34.4],[125,35.5],[130.8,36.1],[132.5,35.4],[132.4,33.9]],BOOT,{w:.6}),line([[121.7,33.4],[132.5,34.5]],{w:.35,c:DIM}),many([[[121.3,26.8],[133.2,27.3]],[[121.7,30.2],[132.8,30.9]],[[126,20],[126.4,33.3]],[[126.4,20],[126.8,33.3]],...span(20.6,33,.5).map(z=>[[126,z],[126.4,z]])],{w:.3,c:DIM}),bar([132.6,21],[131.9,35.8],.35,DIM),bar([121.9,21],[122.6,34.9],.3,DIM),box(120.2,24.8,134.6,25.3,DIM,{w:.4}),many([along(()=>26.3,120.2,134.6,14),...span(120.2,134.6,1.6).map(x=>[[x,25.3],[x,26.3]])],{w:.25,c:DIM})),
    b('searchlights',[[120.6,27.8],[133.2,27.8],[137.6,28.2],[105,26.6]].map(([x,z])=>[box(x-1.2,z-.4,x+1.2,z,DIM,{w:.3}),light150(x,z)])),
    b('catapult',box(110.2,17.6,116,18.8,DIM,thin),many(span(110.5,115.7,.65).map(x=>[[x,17.6],[x+.32,18.8]]),{w:.3}),box(112,15.2,114.2,17.6,PALE,thin)),
    o.plane===false?'':b('plane',plane(113.2,18.9)),
    b('crane',bar([118.8,17.4],[119,24],.8,DIM),bar([119,23.4],[109,30.4],.5,DIM),line([[109,30.4],[109,25]],{w:.35}),line([[118.9,24],[109.2,30.3]],{w:.3})),
    b('boats',boat(127.5,17.7),boat(140,20,9),boat(98.5,17.6,12),bar([95,17.4],[95.4,20.4],.2,DIM),bar([102,17.4],[101.6,20.4],.2,DIM)),
    b('medium',medium.map(m=>flak3(...m))),b('light',light.map(m=>flak2(...m)),box(145.6,31.4,148.6,31.7,DIM,{w:.3})),
    b('heavy',heavy.map(m=>flak10(...m))),
    b('barbette',box(T.B-5.6,deck(T.B),T.B+5.6,deck(T.B)+5.1,SIDE,{w:.6}),box(T.C-5.6,deck(T.C),T.C+5.6,deck(T.C)+5.3,SIDE,{w:.6}),box(T.B-9,deck(T.B),T.B+4,deck(T.B)+2.5,SIDE,{w:.5}),box(T.C-4,deck(T.C),T.C+9,deck(T.C)+2.4,SIDE,{w:.5})),
    b('turret',main.map(([,x,z,s])=>turret38(x,z,s))),b('finder',[main[1],main[2],main[3]].map(([,x,z,s])=>[box(x-s*7-.7,z+1.7,x-s*7+.7,z+3,PALE,{w:.5}),ring(x-s*7,z+2.35,.3,{f:GLASS,w:.3})])),
    b('second',second.map(m=>turret15(...m)))
  ]
}
/** The hull from the side as one closed outline. */
const outline=()=>[...along(deck,-3.2,247.8,1),...[...profile].reverse()]
const wetOutline=()=>[[241.55,water],...profile.filter(p=>p[1]<water).reverse(),[0,water]]
const propeller=(x,z,r=given.propeller/2,edge=true)=>edge?[area([[x-1.7,z],[x-.6,z+.6],[x+.9,z+.6],[x+.9,z-.6],[x-.6,z-.6]],'#c9a24b',{w:.4}),area([[x-.5,z+.5],[x-.7,z+r],[x+.1,z+r-.3],[x+.6,z+.5]],'#c9a24b',{w:.4}),area([[x-.4,z-.5],[x+.2,z-r*.92],[x+.9,z-r*.8],[x+.6,z-.5]],'#c9a24b',{w:.4})]:
  [span(0,2,1).map(i=>{const a=Math.PI/2+i*Math.PI*2/3,c=Math.cos,s=Math.sin;return area([[.2,-1],[.35,-.62],[.55,-.52],[.75,-.44],[.9,-.3],[.98,-.12],[1,.06],[.95,.24],[.82,.36],[.62,.44],[.42,.52],[.2,.9]].map(([q,w])=>[x+r*q*c(a+w),z+r*q*s(a+w)]),'#c9a24b',{w:.5})}),ring(x,z,.62,{f:'#a9853a',w:.5})]
const under=()=>[
  part('rudder',area([[4.6,7.6],[4.2,1.3],[8.4,1],[9.4,4],[9.2,6.2]],DIM,{w:.6}),line([[8,1.1],[8.2,6.9]],{w:.35})),
  part('propeller',bar([15.8,2.9],[34,3.2],.62,DIM),bar([22.6,3.4],[46,3.6],.62,DIM),area([[27,3.7],[28.2,3.7],[29.4,6.4],[27.6,5.8]],DIM,{w:.4}),propeller(15.2,2.9),propeller(22,3.4))
]
const armourLine=()=>part('belt',area([[32,water-2.2],[202.7,water-2.2],[202.7,water+2.6],[32,water+2.6]],'none',{w:.6}),many(span(39,198,7).map(x=>[[x,water-2.2],[x,water+2.6]]),{w:.25,c:DIM}))

export function side({sail=true,banks=false,key='s'}={}){
  const stripe=(x,s=1)=>[[x+s*2.4,water+.5],[x+7+s*2.4,water+.5],[x+7+s*7,24],[x+s*7,24]]
  const hull=[area(outline(),HULL,{w:.9}),
    part('bottom',area(wetOutline(),RED,{w:.4}),area([...along(()=>water+.55,0,241.8,20),...along(()=>water-.6,0,241.3,20).reverse()],BOOT,{w:.3})),
    armourLine(),
    part('upperBelt',box(32,water+2.6,202.7,deck(100)-.05,'none',{w:.35}),many(span(39,198,7).map(x=>[[x,water+2.6],[x,Math.min(deck(x),15)]]),{w:.18,c:DIM})),
    banks?part('stripes',clip(key+'hull',outline(),[areas([stripe(58,-1),stripe(121),stripe(181,1)],'#efefec',{w:0}),areas([stripe(51,-1),stripe(65,-1),stripe(114),stripe(128),stripe(174,1),stripe(188,1)],'#2b2724',{w:0}),area([[-4,water],[-4,20],[20,20],[13,water]],'#5a6166',{w:0}),area([[250,water],[250,20],[219,20],[226,water]],'#5a6166',{w:0}),area([[226,water],[232,water+3.2],[236,water+1.2],[241.8,water+4],[241.6,water]],'#f4f4f0',{w:.2}),area([[13,water],[8,water+2],[2,water+.8],[0,water]],'#f4f4f0',{w:.2})])):'',
    part('ports',[...span(4,30,3.1),...span(205,236,3.1)].flatMap(x=>[ring(x,deck(x)-1.4,.19,{f:GLASS,w:.25}),deck(x)-3.8>water+1.2?ring(x+1,deck(x)-3.8,.19,{f:GLASS,w:.25}):''])),
    part('degaussing',line(along(x=>Math.min(deck(x)-.7,14.5+(x>170?(x-170)*.03:0)),6,236,3),{w:.7,c:DIM})),
    part('anchor',area([[233.6,16.4],[236.4,16.4],[236,14],[235,13.2],[234,14]],BOOT,{w:.5}),line([[235,16.4],[235,14.2]],{w:.9,c:PALE}),area([[1.6,14.4],[3.4,14.4],[3.1,12.9],[1.9,12.9]],BOOT,{w:.4})),
    part('breakwater',area([[205,deck(205)],[206.2,deck(206)+1.7],[206.7,deck(206)+1.7],[206.9,deck(207)]],SIDE,{w:.4})),
    part('rails',rail(-2,38),rail(204,246),rail(70,163)),
    part('jack',line([[246.6,deck(246)],[247,deck(246)+6.6]],{w:.6}),line([[-2.4,15.4],[-4.6,22]],{w:.7}))]
  return sheet([-90,-560,2620,610],'Bismarck',[
    under(),upperParts(),hull,
    part('capstan',[[222,1.1],[226,1.1]].map(([x,h])=>box(x-.6,deck(x),x+.6,deck(x)+h,DIM,{w:.4})),[8,16,214,232].map(x=>box(x-.5,deck(x),x+.5,deck(x)+.6,BOOT,{w:.3}))),
    sail?part('sea',area([...along(x=>water+.12*Math.sin(x*.55),-9,253,1),[253,-1.6],[-9,-1.6]],BLUE,{w:0,o:.22}),line(along(x=>water+.12*Math.sin(x*.55),-9,253,1),{w:.7,c:BLUE})):line([[-9,water],[253,water]],{w:.5,c:BLUE,dash:'6 4'}),
    man(203.6,deck(204)),man(70,15),scale(70,-2.2,100,10)])
}

/* ---- lengthwise section ---- */
const fills={boiler:HEAT,turbine:'#a9bcc6',generator:'#b9c9a8',magazine:POWDER,oil:OIL,crew:ROOM}
// part, from, to, lower and upper height
const holds=[
  ['steering',2,20.5,5.6,10.3,'crew'],['oil',20.5,32,1.7,7.9,'oil'],['magazine',38,54.4,1.7,7.9,'magazine'],['magazine',56,73,1.7,7.9,'magazine'],['generator',73,82.5,1.7,7.9,'generator'],['turbine',83.6,97.4,1.7,10.3,'turbine'],['store',98.6,105.4,1.7,7.9,'crew'],['turbine',106.6,116.4,1.7,10.3,'turbine'],
  ['boiler',117.6,128.4,1.7,10.3,'boiler'],['boiler',133.1,142.4,1.7,10.3,'boiler'],['generator',143.6,153.4,1.7,7.9,'generator'],['plot',154.6,165.4,3.2,10.3,'crew'],['magazine',166.6,183,1.7,7.9,'magazine'],['magazine',184.4,201.6,1.7,7.9,'magazine'],['oil',203.4,223.4,1.7,7.9,'oil'],['chain',224.4,232.6,3.2,7.9,'crew']]
/** A barbette with working chamber, shell room and powder room below. */
const barbette=(name,x,top,s,key)=>{
  const r=5,z=2.2
  return [part('barbette',box(x-r-.34,10.3,x-r,top,BOOT,{w:.3}),box(x+r,10.3,x+r+.34,top,BOOT,{w:.3})),
    part('hoist',box(x-r+.3,top-3.2,x+r-.3,top-.3,'#cdd6da',{w:.5}),box(x-2.2,z,x+2.2,top-3.2,'#cdd6da',{w:.5}),many(span(z+.8,top-3.6,1).map(h=>[[x-2.2,h],[x+2.2,h]]),{w:.25}),[-1.2,1.2].map(q=>box(x+q-.35,z+.3,x+q+.35,top-1,PALE,{w:.35}))),
    part('shells',[-1,1].flatMap(d=>span(0,3,1).flatMap(i=>span(0,1,1).map(j=>area([[x+d*(2.9+i*.9)-.19,3.3+j*2.3],[x+d*(2.9+i*.9)+.19,3.3+j*2.3],[x+d*(2.9+i*.9)+.19,4.4+j*2.3],[x+d*(2.9+i*.9),4.97+j*2.3],[x+d*(2.9+i*.9)-.19,4.4+j*2.3]],j?'#8c6a2f':'#5d6b52',{w:.25}))))),
    part('turret',turret38(x,top,s)),words(x,deck(x)-4.2,name,{s:14})]
}
export function long({key='l'}={}){
  const inner=[area(outline(),PAPER,{w:.9}),
    part('oil',clip(key+'dbl',outline(),[box(22,0,234,1.7,'#e3dcc4',{w:.4}),many(span(24,232,2).map(x=>[[x,0],[x,1.7]]),{w:.25,c:DIM})])),
    ...holds.map(([id,x,x2,z,z2,f])=>part(id,box(x,z,x2,z2,fills[f],{w:.5}),id==='boiler'?[0,1].map(i=>{const q=x+.4+i*(x2-x)/2,w=(x2-x)/2-.8;return [area([[q,2],[q+w,2],[q+w*.8,7.6],[q+w*.2,7.6]],'#efe3dc',{w:.5}),ring(q+w/2,7.3,.75,{f:PALE,w:.5}),ring(q+w*.18,2.7,.45,{f:PALE,w:.4}),ring(q+w*.82,2.7,.45,{f:PALE,w:.4}),many([[[q+w*.18,3.1],[q+w*.45,6.7]],[[q+w*.82,3.1],[q+w*.55,6.7]]],{w:.4}),area([[q+w*.4,2.2],[q+w*.6,2.2],[q+w*.5,4]],HEAT,{w:.3})]}):
      id==='turbine'?[ring(x+2.2,4,1.6,{f:PALE,w:.5}),box(x+2.2,2.8,x2-1.6,5.2,PALE,{w:.5}),box(x+(x2-x)*.45,2.2,x+(x2-x)*.8,6,PALE,{w:.5}),many(span(x+3,x2-2,.7).map(q=>[[q,2.9],[q,5.1]]),{w:.2}),bar([x-1,3.6],[x+1,3.6],.5,DIM)]:
      id==='generator'?span(0,2,1).map(i=>[box(x+.8+i*3,2.4,x+3.2+i*3,4.4,PALE,{w:.4}),ring(x+2.8+i*3,3.4,.8,{f:SIDE,w:.4}),box(x+.8+i*3,5.6,x+3.2+i*3,7.2,PALE,{w:.4})]):
      id==='plot'?[box(x+1,3.6,x2-1,5.2,PALE,{w:.4}),many(span(x+1.5,x2-1.5,.9).map(q=>[[q,3.8],[q,5]]),{w:.3}),box(x+2,5.9,x+8,7.6,PALE,{w:.4}),man(x+9,5.5)]:
      id==='chain'?[many(span(x+1,x2-1,1.1).map((q,i)=>[[q,3.4],[q+(i%2?.5:-.4),6.6]]),{w:.7})]:
      id==='steering'?[box(x+4,6.4,x+9,8,PALE,{w:.4}),bar([x+5.8,1.6],[x+5.8,8.6],.45,DIM),box(x+11,6.4,x+14.5,8.2,SIDE,{w:.4})]:'')),
    part('decks',clip(key+'dk',outline(),[belowDeck.slice(0,1).map(([,z])=>line([[-4,z],[248,z]],{w:.7})),many([[[32,7.9],[248,7.9]],[[20.5,7.9],[32,7.9]],[[143,5.5],[240,5.5]],[[20,5.5],[83,5.5]],[[98,5.5],[106,5.5]],[[143,3.2],[240,3.2]],[[38,3.2],[83,3.2]]],{w:.45,c:INK}),line([[-4,10.3],[32,10.3]],{w:.5}),line([[202.7,10.3],[248,10.3]],{w:.5}),line(along(x=>12.6+(deck(x)-15)*.6,150,247,4),{w:.4})])),
    part('crew',[...span(34,44,2.4),...span(75,150,2.6),...span(204,232,2.6)].map(x=>[line([[x,13],[x,14.5]],{w:.3}),box(x+.2,13,x+1.9,13.15,'#e6cfa3',{w:.2}),box(x+.2,13.8,x+1.9,13.95,'#e6cfa3',{w:.2}),box(x+.2,10.8,x+1.6,11.6,'#e6cfa3',{w:.2})])),
    part('bulkheads',clip(key+'bh',outline(),[many(sections.slice(1,-1).map(x=>[[x,0],[x,12.6]]),{w:1,c:INK})])),
    part('armourDeck',area([[32,10.3],[202.7,10.3],[202.7,10.3+.1],[32,10.3+.1]],BOOT,{w:.5}),line([[8,10.4],[32,8.2]],{w:1.1,c:BOOT}),line([[32,10.35],[202.7,10.35]],{w:1.2,c:BOOT})),
    part('upperDeck',line(along(deck,10.5,224,3),{w:.9,c:BOOT}),line(along(x=>deck(x)+.08,0,240,4),{w:.7,c:TEAK})),
    part('endBulkhead',box(202.55,5.5,202.85,deck(202),BOOT,{w:.5}),box(31.85,5.5,32.15,deck(32),BOOT,{w:.5}))]
  return sheet([-90,-560,2620,680],'Bismarck',[
    under(),upperParts({}),inner,
    part('uptake',area([[118,10.3],[142.4,10.3],[133,19.8],[131.6,34.2],[122.8,33.2],[121.8,19.8]],'#e9d6cc',{w:.5}),many([[[123,12],[125,33]],[[128,11],[128,33]],[[136,11.5],[130.5,33]]],{w:.35,c:RED})),
    part('conning',box(152.5,25,160,28.2,SIDE,{w:.5}),box(152.5,25,152.85,28.2,BOOT,{w:.3}),box(159.65,25,160,28.2,BOOT,{w:.3}),box(152.5,28,160,28.22,BOOT,{w:.3}),man(156,25.1),man(158,25.1)),
    part('tube',box(155.6,10.4,156.45,25,PALE,{w:.5}),box(155.4,10.4,155.6,25,BOOT,{w:.2}),box(156.45,10.4,156.65,25,BOOT,{w:.2})),
    ...main.map(([name,x,z,s])=>barbette(name,x,z,s,key)),
    ...sections.slice(0,-1).map((x,i)=>words((x+sections[i+1])/2,-1.6,roman[i],{s:9,c:FINE})),
    line([[-9,water],[253,water]],{w:.5,c:BLUE,dash:'6 4'}),scale(70,-5,100,10)])
}

/* ---- cross-section ---- */
const facing=points=>[...points,...points.map(([y,z])=>[-y,z]).reverse()]
const hullAt=x=>{const low=keel(x),top=deck(x);return [...span(low,top-.05,.2),top].map(z=>[half(x,z),z])}
const spread=(x,z)=>Math.max(0,half(x,z))
export function cross({at:x=122,banks=false,key='c'}={}){
  const pts=hullAt(x),shape=facing(pts),inside=[],armoured=x>=32&&x<=202.7,top=deck(x),b=(id,...l)=>part(id,...l)
  const both=f=>[1,-1].map(f),W=z=>spread(x,z)
  const plank=(z,id,w=.5)=>z<top&&z>keel(x)?b(id,line([[-W(z),z],[W(z),z]],{w})):''
  const bulk=armoured?Math.max(0,W(water-2.2)-inboard(x)):0,name=sections.findIndex(s=>s>x)-1
  const room=holds.find(h=>x>=h[1]&&x<=h[2]),gun=main.find(m=>Math.abs(m[1]-x)<5)
  if(keel(x)<1.7)inside.push(b('oil',areas([facing(hullAt(x).filter(p=>p[1]<=1.75))],'#e3dcc4',{w:.5}),many(both(s=>span(1.5,W(1.7),1.8).map(y=>[[s*y,keel(x)],[s*y,1.7]])).flat(),{w:.3,c:DIM})))
  if(armoured){
    inside.push(b('oil',both(s=>area([[s*bulk,1.7],[s*W(1.7)*.98,1.7],...hullAt(x).filter(p=>p[1]>1.7&&p[1]<water-2.4).map(([y,z])=>[s*(y-.25),z]),[s*bulk,water-2.4]],OIL,{w:.4,o:.75}))))
    inside.push(b('void',both(s=>line(hullAt(x).filter(p=>p[1]>1.7&&p[1]<water-2.4).map(([y,z])=>[s*(bulk+(y-bulk)*.55),z]),{w:.5}))))
  }
  if(room){
    const [id,,,z,z2]=room,w=armoured?bulk-.3:Math.max(.5,W(z+1)-1.2),f=fills[room[5]],h=Math.min(z2,armoured?10.2:top-2.6)
    inside.push(b(id,box(-w,Math.max(z,keel(x)+.3),w,h,f,{w:.5}),id==='boiler'?[-1,0,1].map(i=>{const c=i*w*2/3;return [i<1?line([[c+w/3,1.7],[c+w/3,h]],{w:.8}):'',area([[c-2.7,2.1],[c+2.7,2.1],[c+1.1,8],[c-1.1,8]],'#efe3dc',{w:.6}),ring(c,7.7,.8,{f:PALE,w:.5}),ring(c-2.2,2.8,.45,{f:PALE,w:.4}),ring(c+2.2,2.8,.45,{f:PALE,w:.4}),many([...span(0,3,1).flatMap(k=>[[[c-2.2+k*.22,3.2],[c-.5+k*.1,7.1]],[[c+2.2-k*.22,3.2],[c+.5-k*.1,7.1]]])],{w:.25,c:RED}),area([[c-.7,2.2],[c+.7,2.2],[c,4.8]],HEAT,{w:.3})]}):
      id==='turbine'?(x<100?[0]:[-1,1]).map(i=>{const c=i*w*.52;return [ring(c-1.7,3.8,1.25,{f:PALE,w:.6}),ring(c+1.6,3.9,1.7,{f:PALE,w:.6}),ring(c,5.6,1.4,{f:PALE,w:.6}),ring(c,3.4,.45,{f:DIM,w:.5}),span(0,11,1).map(k=>line([[c+1.6,3.9],[c+1.6+1.6*Math.cos(k*Math.PI/6),3.9+1.6*Math.sin(k*Math.PI/6)]],{w:.2})),man(c+4,1.8)]}):
      id==='generator'?[-.66,-.25,.25,.66].map(k=>[box(k*w-1.2,2.2,k*w+1.2,4.6,PALE,{w:.5}),ring(k*w,3.4,.8,{f:SIDE,w:.5})]):
      id==='plot'?[box(-3,3.6,3,4.7,PALE,{w:.5}),man(-4,3.2),man(4,3.2),box(-w+1,5.8,-1,7.4,PALE,{w:.4}),box(1,5.8,w-1,7.4,PALE,{w:.4})]:
      id==='magazine'?both(s=>span(5.8,w-1,1.1).flatMap(y=>span(0,1,1).map(j=>box(s*y-.4,2.1+j*3.4,s*y+.4,4.4+j*3.4,j?'#c7ad5a':'#8f9a7a',{w:.3})))):
      id==='steering'?[box(-2,6.3,2,8,PALE,{w:.4})]:id==='chain'?many(span(-w+.4,w-.4,.5).map(y=>[[y,3.4],[y,6]]),{w:.8}):''))
  }
  for(const [id,z] of belowDeck)if(id!=='tank'&&id!=='armour'&&!(room&&/boiler|turbine/.test(room[0])&&z<10))inside.push(plank(z,'decks',.5))
  if(armoured){
    const zb=water-2.2,yb=W(zb),slope=/boiler|turbine|generator|store/.test(room?.[0]||'')?.11:.12,flat=slope===.11?.08:.1,inner=Math.max(1,bulk)
    inside.push(b('armourDeck',area([[-inner,10.3],[inner,10.3],[inner,10.3-flat],[-inner,10.3-flat]],BOOT,{w:.5}),both(s=>area([[s*inner,10.3],[s*(yb-.2),zb+.3],[s*(yb-.2),zb+.3-slope],[s*inner,10.3-slope]],BOOT,{w:.6}))),
      b('torpedo',both(s=>area([[s*bulk,.9],[s*(bulk+.045),.9],[s*(bulk+.045),10.3],[s*bulk,10.3]],BOOT,{w:.6}))),
      b('belt',both(s=>area([[s*yb,zb],[s*W(water+2.6),water+2.6],[s*(W(water+2.6)-.32),water+2.6],[s*(yb-.17),zb]],BOOT,{w:.5}))),
      b('upperBelt',both(s=>area([[s*W(water+2.6),water+2.6],[s*W(top),top],[s*(W(top)-.145),top],[s*(W(water+2.6)-.145),water+2.6]],BOOT,{w:.4}))),
      b('splinter',both(s=>line([[s*(inner+.4),10.3],[s*(inner+.4),top]],{w:.6,c:BOOT}))))
  }else if(x>8&&x<32)inside.push(b('armourDeck',line([[-W(9.6),9.4],[-W(9.8)*.5,10.3],[W(9.8)*.5,10.3],[W(9.6),9.4]],{w:1.2,c:BOOT})))
  inside.push(b('crew',both(s=>span(2,Math.max(0,W(13)-3),2.2).map(y=>[line([[s*y,12.7],[s*y,14.4]],{w:.35}),box(s*y-.6,13.1,s*y+.6,13.25,'#e6cfa3',{w:.25}),box(s*y-.6,13.9,s*y+.6,14.05,'#e6cfa3',{w:.25})]))))
  inside.push(b('upperDeck',area([[-W(top),top],[W(top),top],[W(top),top-(x>10.5&&x<224?.05:.02)],[-W(top),top-.05]],BOOT,{w:.5}),line([[-W(top),top+.09],[W(top),top+.09]],{w:.9,c:TEAK})))
  // What stands above the deck at this place.
  const above=blocks.filter(q=>x>=q[1]&&x<=q[2]).map(([id,,,z,z2,w])=>b(id,box(-w,z,w,z2,SIDE,{w:.6}),line([[-w-.9,z2],[w+.9,z2]],{w:.8,c:DIM}),id==='conning'?[box(-w,z,-w+.35,z2,BOOT,{w:.3}),box(w-.35,z,w,z2,BOOT,{w:.3}),box(-w,z2-.22,w,z2,BOOT,{w:.3}),man(-1,z),man(1,z)]:id==='hangar'?[line([[0,z],[0,z2]],{w:.6}),box(-w+1,z+.4,-1.4,z+3,'#7f8f86',{w:.4}),box(1.4,z+.4,w-1,z+3,'#7f8f86',{w:.4})]:[-w*.6,w*.6].map(y=>man(y,z))))
  if(x>121.6&&x<133.4)above.push(b('funnel',area([[-3.7,19.8],[3.7,19.8],[3.5,34.6],[-3.5,34.6]],SIDE,{w:.8}),box(-3.6,33.4,3.6,34.8,BOOT,{w:.5}),many([[[-1.2,20],[-1.2,33]],[[1.2,20],[1.2,33]]],{w:.4,c:RED})))
  if(x>110&&x<116)above.push(b('catapult',box(-16,17.6,16,18.7,DIM,{w:.5}),many(span(-15.6,15.4,.8).map(y=>[[y,17.6],[y+.4,18.7]]),{w:.3}),box(-2,15.1,2,17.6,PALE,{w:.4})))
  for(const [y,z,s] of second)if(Math.abs(y-x)<4)above.push(b('second',both(k=>[box(k*13.6-2.6,z,k*13.6+2.6,z+2.3,SIDE,{w:.6}),ring(k*13.6-1,z+1.3,.22,{f:BOOT,w:.4}),ring(k*13.6+1,z+1.3,.22,{f:BOOT,w:.4}),box(k*13.6-2.2,10.4,k*13.6-2.1,z,BOOT,{w:.3}),box(k*13.6+2.1,10.4,k*13.6+2.2,z,BOOT,{w:.3})])))
  for(const [y,z] of heavy)if(Math.abs(y-x)<2.5)above.push(b('heavy',both(k=>[box(k*11.6-1.8,z,k*11.6+1.8,z+2,PALE,{w:.5}),bar([k*11.8,z+1.4],[k*17,z+4],.24,GUN)])))
  const guns=gun?(()=>{const [n,,z,s]=gun,seen=!armoured?'':[b('barbette',both(k=>box(k*5,10.3,k*5.34,z,BOOT,{w:.3}))),b('hoist',box(-4.7,z-3.2,4.7,z-.3,'#cdd6da',{w:.5}),box(-2.2,2.2,2.2,z-3.2,'#cdd6da',{w:.5}),[-1.2,1.2].map(y=>box(y-.35,2.4,y+.35,z-1,PALE,{w:.35})))];return [seen,b('turret',area([[-4.6,z+.2],[4.6,z+.2],[5.3,z+1.8],[4.2,z+4],[-4.2,z+4],[-5.3,z+1.8]],SIDE,{w:.8}),[-1.6,1.6].map(y=>[ring(y,z+2.4,.62,{f:GUN,w:.5}),ring(y,z+2.4,.19,{f:BOOT,w:.4})])),words(0,z+4.8,{A:'Anton',B:'Bruno',C:'Cäsar',D:'Dora'}[n],{s:7})]})():''
  return sheet([-260,-420,520,480],'Bismarck',[
    area(shape,PAPER,{w:.6}),clip(key+'in',shape,inside),b('shell',line([...pts],{w:1.1,c:INK}),line(pts.map(([y,z])=>[-y,z]),{w:1.1,c:INK})),
    x>70&&x<166?b('keels',both(s=>area([[s*(W(1.6)-.1),1.5],[s*(W(1.6)+.55),.75],[s*(W(1.1)-.1),1]],DIM,{w:.4}))):'',
    x<9.4&&x>4?b('rudder',both(s=>area([[s*3-.25,1.1],[s*3+.25,1.1],[s*2.5+.3,Math.max(6,keel(x))],[s*2.5-.3,Math.max(6,keel(x))]],DIM,{w:.6}))):'',
    x>10&&x<30?b('propeller',propeller(0,2.9,2.35,false),both(s=>propeller(s*6.2,3.4,2.35,false))):'',
    ...above,guns,
    line([[-25,water],[-W(water)-.3,water]],{w:.7,c:BLUE}),line([[W(water)+.3,water],[25,water]],{w:.7,c:BLUE}),words(-24.8,water+.5,'9.33 m',{s:6,anchor:'start',c:BLUE}),man(W(top)-1.2,top+.1),words(-24.8,-2.6,`${roman[Math.max(0,name)]} · ${x}`,{s:8,anchor:'start'}),scale(-10,-1.6,20,5)])
}

/* ---- plan from above ---- */
export function above({banks=false,key='a'}={}){
  const rim=mirror(along(deckHalf,-3.2,247.8,1)),turret=(x,s)=>[area([[x-s*8,-3],[x-s*7,-4.6],[x+s*2,-5.2],[x+s*6,-3.8],[x+s*6,3.8],[x+s*2,5.2],[x-s*7,4.6],[x-s*8,3]],banks?'#7b3f35':SIDE,{w:.7}),[-1.6,1.6].map(y=>[bar([x+s*5.8,y],[x+s*9,y],1.1,GUN),bar([x+s*9,y],[x+s*20.2,y],.74,GUN)])]
  const both=f=>[1,-1].map(f)
  return sheet([-90,-240,2620,500],'Bismarck',[
    part('planks',area(rim,TEAK,{w:.9}),clip(key+'pl',rim,[many(span(-17.6,17.6,.55).map(y=>[[-3,y],[247,y]]),{w:.12,c:'#8d6f45'})])),
    part('waterline',many([mirror(along(waterHalf,0,241.55,2)).concat([[0,0]])],{w:.5,c:BLUE})),
    part('breakwater',line([[206.5,0],[204,6.4],[202.6,9.8]],{w:1}),line([[206.5,0],[204,-6.4],[202.6,-9.8]],{w:1})),
    part('capstan',both(s=>[ring(222,s*2.6,.9,{f:DIM,w:.6}),line([[222,s*2.6],[235,s*2.9]],{w:1.1,c:BOOT}),ring(229,s*1.6,.5,{f:DIM,w:.4})]),[12,18].map(x=>ring(x,0,.7,{f:DIM,w:.5}))),
    part('hatches',[[212,0],[216,3],[28,0],[24,3],[34,-3],[165.5,6],[165.5,-6],[72,-6]].map(([x,y])=>box(x-.9,y-.7,x+.9,y+.7,PALE,{w:.5}))),
    ...blocks.filter(q=>!/hangar|foretop|onning/.test(q[0])).map(([id,x,x2,,,w])=>part(id,area([[x,-w+1.6],[x+1.6,-w],[x2-2.6,-w],[x2,-w+3],[x2,w-3],[x2-2.6,w],[x+1.6,w],[x,w-1.6]],SIDE,{w:.6}))),
    part('hangar',both(s=>box(118,s*4.6,135.6,s*8.6,PALE,{w:.6})),box(94,-7.2,108.5,7.2,PALE,{w:.6}),line([[94,0],[108.5,0]],{w:.4})),
    part('catapult',box(111.9,-16,114.3,16,DIM,{w:.6}),many(span(-15.5,15.5,.9).map(y=>[[111.9,y],[114.3,y+.5]]),{w:.3})),
    part('plane',area([[112.6,-11.2],[113.7,-11.2],[113.9,-3],[113.1,-1.8]],'#7f8f86',{w:.4}),area([[112.4,-5],[113.8,-5],[113.6,5.6],[112.6,5.6]],'#7f8f86',{w:.5}),area([[107,-2.6],[119.2,-2.6],[119.2,-.6],[107,-.6]],'#7f8f86',{w:.5}),box(110.9,4.6,115.3,5.5,'#7f8f86',{w:.4})),
    part('crane',both(s=>[ring(119,s*13.4,.9,{f:DIM,w:.5}),bar([119,s*13.4],[108.6,s*13.6],.5,DIM)])),
    part('boats',both(s=>[[127.5,11.6,11],[98.5,11.8,12],[140,9.6,9]].map(([x,y,l])=>[area([[x-l/2,s*y-1.2],[x+l*.25,s*y-1.4],[x+l/2,s*y],[x+l*.25,s*y+1.4],[x-l/2,s*y+1.2]],'#e6cfa3',{w:.5}),many(span(x-l*.35,x+l*.3,1.3).map(q=>[[q,s*y-1],[q,s*y+1]]),{w:.3})]))),
    part('funnel',`<ellipse cx="1275" cy="0" rx="46" ry="35" fill="${BOOT}" stroke="${INK}" stroke-width=".8"/>`,many([[[123.6,0],[131.4,0]],[[127.5,-3.2],[127.5,3.2]]],{w:.5,c:PALE})),
    part('searchlights',[[120.6,4.6],[120.6,-4.6],[133.6,4.4],[133.6,-4.4],[105,0]].map(([x,y])=>ring(x,y,.8,{f:'#f8f4dc',w:.5}))),
    part('foretop',`<ellipse cx="1457" cy="0" rx="52" ry="40" fill="${PALE}" stroke="${INK}" stroke-width=".7"/>`),part('conning',`<ellipse cx="1562" cy="0" rx="38" ry="34" fill="${SIDE}" stroke="${INK}" stroke-width="1.4"/>`),part('aftConning',`<ellipse cx="825" cy="0" rx="34" ry="26" fill="${SIDE}" stroke="${INK}" stroke-width="1"/>`),
    part('radar',[156.6,146,82.5].map(x=>[box(x-1,-5.25,x+1,5.25,SIDE,{w:.6}),ring(x,0,1.7,{f:PALE,w:.5})])),
    part('directors',both(s=>[[151.2,8.2],[139,7.4]].map(([x,y])=>ring(x,s*y,1.7,{f:PALE,w:.6}))),[90,79.5].map(x=>ring(x,0,1.7,{f:PALE,w:.6}))),
    part('turret',main.map(([,x,,s])=>turret(x,s))),
    part('finder',main.slice(1).map(([,x,,s])=>box(x-s*7-.6,-5.25,x-s*7+.6,5.25,PALE,{w:.5}))),
    part('second',both(k=>second.map(([x,,s])=>[area([[x-s*3.6,k*13.6-2],[x+s*1.6,k*13.6-2.6],[x+s*3.2,k*13.6-1.6],[x+s*3.2,k*13.6+1.6],[x+s*1.6,k*13.6+2.6],[x-s*3.6,k*13.6+2]],SIDE,{w:.6}),[-.9,.9].map(q=>bar([x+s*3,k*13.6+q],[x+s*9.4,k*13.6+q],.34,GUN))]))),
    part('heavy',both(k=>heavy.map(([x,,s])=>[box(x-1.8,k*11-1.5,x+1.6,k*11+1.5,PALE,{w:.5}),[-.35,.35].map(q=>bar([x+s*1,k*11+q],[x+s*6,k*11+q],.22,GUN))]))),
    part('medium',both(k=>[[136.5,6],[116.6,7.4],[88,5],[76.5,8]].map(([x,y])=>[ring(x,k*y,.9,{f:PALE,w:.4}),line([[x,k*y],[x+2.4,k*y]],{w:.8,c:GUN})]))),
    part('light',both(k=>[[163.5,7],[151,6],[73.4,6.4],[108,8],[147,3.4]].map(([x,y])=>[ring(x,k*y,.45,{f:DIM,w:.3}),line([[x,k*y],[x+1.4,k*y]],{w:.5,c:GUN})]))),
    man(208,-6),scale(70,-20.6,100,10)])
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
    plate('belt',32,water-2.2,202.7,water+2.6,320),plate('upperBelt',32,water+2.6,186.7,15,145),plate('upperBelt',186.7,water+2.6,202.7,deck(195),120),
    part('endBulkhead',box(202.4,5.5,203.2,deck(202),shade(220),{w:.4}),box(31.5,5.5,32.3,deck(32),shade(220),{w:.4}),words(204.5,5.2,'145-220',{s:15,anchor:'start'})),
    part('barbette',main.map(([,x,z])=>[box(x-5.34,Math.min(15,deck(x)),x+5.34,z,shade(340),{w:.5}),words(x,(deck(x)+z)/2-.4,'340',{s:13,c:'#fff'})])),
    part('turret',main.map(([,x,z,s])=>[turret38(x,z,s),words(x-s*1.5,z+1.7,'130-360',{s:13})])),
    part('second',second.map(([x,z,s])=>[turret15(x,z,s),words(x,z+.7,'20-100',{s:10})])),
    part('conning',box(152.5,25,160,28.2,shade(350),{w:.6}),words(156.2,26.1,'350',{s:15,c:'#fff'})),part('tube',box(155.4,15,156.65,25,shade(220),{w:.4}),words(158.6,20.4,'220',{s:13,anchor:'start'})),
    part('aftConning',box(79,22.2,86,25.4,shade(150),{w:.6}),words(82.5,23.3,'150',{s:15,c:'#fff'})),part('foretop',box(140.5,34.8,151,37.4,shade(60),{w:.6}),words(145.7,35.6,'60',{s:15})),
    // The armour deck from above.
    `<g transform="translate(0 ${high*10-150})">${[
      area(mirror(along(waterHalf,0,241.55,2)),PAPER,{w:.7}),
      part('armourDeck',area(mirror(planHalf(32,202.7)),shade(110),{w:.6}),area(mirror(along(x=>Math.max(1,waterHalf(x)-inboard(x)-.3),32,202.7,2)),shade(80),{w:.6}),areas([mirror(along(x=>Math.max(1,waterHalf(x)-inboard(x)-.3),32,72,2)),mirror(along(x=>Math.max(1,waterHalf(x)-inboard(x)-.3),160,202.7,2))],shade(100),{w:.5}),words(55.2,-.4,'100',{s:17}),words(118,-.4,'80',{s:19}),words(183.4,-.4,'100',{s:17}),words(118,waterHalf(118)-3.4,'110',{s:17}),words(172,waterHalf(172)-2.7,'120',{s:17}),words(47,waterHalf(47)-2.2,'120',{s:17})),
      part('steering',area(mirror(planHalf(8,32)),shade(110),{w:.6}),words(21,-.4,'110',{s:17})),
      part('foreDeck',area(mirror(planHalf(202.7,233)),shade(20),{w:.6}),words(214,-.4,'20',{s:17})),
      part('torpedo',many([1,-1].map(s=>along(x=>s*Math.max(1,waterHalf(x)-inboard(x)),32,202.7,3)),{w:1.3,c:BOOT}),words(140,-waterHalf(140)+2.1,'45',{s:15})),
      part('barbette',main.map(([,x])=>[ring(x,0,5.34,{f:shade(220),w:.5}),ring(x,0,5,{f:PAPER,w:.4}),words(x,-.4,'220',{s:13})]))
    ].flat(9).join('')}</g>`,
    [[320,'300 mm +'],[220,'200 +'],[145,'140 +'],[110,'100 +'],[80,'60 +'],[20,'20 +']].map(([mm,t],i)=>[box(52+i*25,-42,57+i*25,-44.5,shade(mm),{w:.5}),words(58+i*25,-44.1,t,{s:18,anchor:'start'})])])
}

/* ---- enlarged: turret Anton, shells, plane, propeller, rudder. Each at its own scale. ---- */
const ruler=(x,z,l,step,t,s)=>[box(x,z,x+l,z-t,'#fff',{w:.12}),span(0,l-step,step*2).map(q=>box(x+q,z,x+q+step,z-t,INK,{w:.1})),span(0,l,step).map(q=>words(x+q,z-t-s*.1,q===l?q+' m':q,{s,c:FINE}))]
export function enlarged({key='e'}={}){
  const big=(k,x,y,...inner)=>`<g transform="translate(${x} ${y}) scale(${k})">${inner.flat(9).join('')}</g>`,z=12.6
  const shell=(x,l,c,band)=>area([[x-.19,0],[x+.19,0],[x+.19,l*.62],[x+.13,l*.84],[x,l],[x-.13,l*.84],[x-.19,l*.62]],c,{w:.12}),rods=(id,list)=>part(id,...list)
  return sheet([130,60,2370,1350],'Bismarck',[
    big(5.4,700,1340,[
      part('decks',many([[[-9,15-10.3+7],[-5.4,11.7]],[[5.4,11.7],[9,11.7]],[[-9,14.1],[-5.4,14.1]],[[5.4,14.1],[9,14.1]],[[-9,9.4],[9,9.4]],[[-9,7],[9,7]],[[-9,4.6],[9,4.6]],[[-9,2.2],[9,2.2]]],{w:.35})),
      part('armourDeck',box(-9,11.6,-5.34,11.7,BOOT,{w:.15}),box(5.34,11.6,9,11.7,BOOT,{w:.15})),part('upperDeck',box(-9,16.9,-5.34,16.95,BOOT,{w:.15}),box(5.34,16.9,9,16.95,BOOT,{w:.15}),line([[-9,17.03],[-5.4,17.03]],{w:.5,c:TEAK}),line([[5.4,17.03],[9,17.03]],{w:.5,c:TEAK})),
      part('barbette',[-1,1].map(s=>[box(s*5,16.95,s*5.34,18.6,BOOT,{w:.15}),box(s*5,11.7,s*5.22,16.95,BOOT,{w:.15})])),
      part('hoist',box(-4.8,16.2,4.8,18.4,'#cdd6da',{w:.25}),box(-4.4,13.2,4.4,16.1,'#dde4e6',{w:.25}),box(-2.3,2.3,2.3,13.2,'#dde4e6',{w:.25}),[-1.1,1.1].map(q=>[box(q-.4,2.5,q+.4,18.2,PALE,{w:.2}),many(span(3,17.6,.6).map(h=>[[q-.4,h],[q+.4,h]]),{w:.1})]),span(-4.4,4.4,.8).map(q=>ring(q,18.5,.16,{f:DIM,w:.12})),[-3.4,3.4].map(q=>[box(q-.7,13.4,q+.7,14.7,SIDE,{w:.2}),ring(q,15.3,.4,{f:SIDE,w:.2})]),man(-3.6,16.2),man(7.4,2.3),man(-7.6,4.7)),
      part('shells',[-1,1].flatMap(s=>span(0,5,1).map(i=>`<g transform="translate(${s*(3.1+i*.55)*10} -47)">${shell(0,1.672,'#5d6b52')}</g>`))),part('charges',[-1,1].flatMap(s=>span(0,5,1).map(i=>box(s*(3.1+i*.55)-.2,2.3,s*(3.1+i*.55)+.2,4,'#c7ad5a',{w:.15})))),
      part('turret',area([[-8,19.1],[-7.4,22.2],[-2,22.9],[3.6,22.7],[6.1,20.5],[5.4,18.8],[-6,18.8]],SHELL,{w:.35}),area([[-7.65,19.3],[-7.1,21.9],[-2,22.72],[3.5,22.5],[5.7,20.5],[5.1,19.1],[-5.8,19.1]],ROOM,{w:.2}),man(-5.6,19.1),man(-3.4,19.1)),
      part('gun',bar([-4.6,20.55],[4.6,21.05],1.15,GUN,{w:.25}),bar([4.6,21.05],[14.6,21.6],.82,GUN,{w:.25}),bar([14.6,21.6],[15.05,21.62],.95,GUN,{w:.25}),line([[-4.4,20.6],[15,21.66]],{w:.18,c:PALE}),ring(0,20.8,.95,{f:SIDE,w:.25}),area([[-1.4,19.1],[1.4,19.1],[.6,20.4],[-.6,20.4]],SIDE,{w:.2}),bar([-5.3,20.5],[-7,20.4],.3,DIM,{w:.15})),
      part('finder',box(-7.4,20.6,-6.3,21.9,PALE,{w:.25}),ring(-6.85,21.25,.3,{f:GLASS,w:.15}))]),
    big(16,1640,520,[part('shells',[[0,1.672,'#5d6b52'],[1.1,1.71,'#b98b2f'],[2.2,1.748,'#b98b2f']].map(([x,l,c])=>`<g transform="translate(${x*10} 0)">${shell(0,l,c)}${line([[-.19,.16],[.19,.16]],{w:.35,c:'#c9a24b'})}</g>`)),part('charges',box(3.2,0,3.58,1.35,'#c9a24b',{w:.12}),box(4,0,4.36,1.1,'#d9c9a0',{w:.12})),man(-1.3,0),ruler(-2,-.25,4,1,.12,1.6)]),
    big(4.6,2130,850,[part('plane',plane(0,0)),man(-7.2,0),ruler(-5,-.8,10,2,.35,5)]),
    big(6,1400,1350,[part('propeller',propeller(0,2.35,2.35,false)),man(3.6,0)]),
    big(6,2050,1350,[part('rudder',area([[-2.4,5.5],[-2.7,.2],[1.6,0],[2.5,2.8],[2.2,5.2]],DIM,{w:.3}),line([[1,.1],[1.1,7]],{w:1.4,c:SIDE})),man(-4.2,0)])])
}
const SHELL='#8d959a'
export const draw={side,long,cross:q=>cross(q),above,armour,enlarged}
