import {CUT,DARK,INK,IRON,ROPE,RED,line,area,areas,many,box,ring,span,dots,square,part,between,pole,block,rope,noise,bar} from '../../resolution/pen.js'
import {round,lineAt,halfAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {DEEP,GOLD,dannebrog,foliage,headFrame,rail as carved,windows} from '../ornament.js'
import {fittings,gunPiece} from '../fittings.js'
import {mastSpot} from '../stores.js'
import * as v from './plan.js'

/** Fregatten Jylland for the drawings in ../draw.js, under sail about 1862. o.alt shows her under steam in the Battle of Heligoland. */
const {gunDeck,upperDeck,banjer,floor,masts,wx,wz}=v
const at=(l,by)=>x=>lineAt(l,x)+by,gun=at(gunDeck,0),up=at(upperDeck,0),ban=at(banjer,0),low=at(floor,0)
const BLACK='#2b2724',WHITE='#f1ecdd',STEEL='#6b7478',DUSK='#8c979b',BRASS='#c9a24a',ELM='#8a6234',OAK='#a98250',COPPER='#b87333'
const both=draw=>[draw(1),draw(-1)]
const turn=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)]
const outline=()=>[[11.4,0],[10.6,15.2],[1.2,15.7],...v.counter,...span(-10.4,211,1.5).map(x=>[x,v.railAt(x)]),...v.stem]
const bandLow=at(gunDeck,2),bandHigh=at(gunDeck,5.35)

/* ---- stern: rudder, frame of the screw, lifting screw ---- */
const SHAFT=8,SCREW=7.7
const rudderSide=()=>[bar([-1,12],[-1,27],1.3,ELM),area(round([[-.1,15.6],[-1.9,15.7],[-2.6,13.8],[-4.9,9],[-5.9,3.4],[-5.8,-1.3]],3).concat([[-.1,-1.3]]),'#8a6a45',{w:1.2}),many([1.6,4.6,7.6,10.6].map(z=>[[-5.2,z],[-.2,z-.1]]),{w:.5,c:'#5a4326'}),areas([1.4,5.6,9.8,13.8].map(z=>square(-3.4,z-.22,1.5,z+.22)),BRASS,{w:.5})]
const keelSide=()=>[area([[-1.6,0],[185.2,0],[184,-1.4],[-1.8,-1.4]],OAK),many([[[-1.7,-1],[184.4,-1]]],{w:.7}),many(span(24,170,26).map(x=>[[x-2.5,-.05],[x-2.5,-.25],[x+2.5,-.8],[x+2.5,-1]]),{w:.8}),area([[0,0],[1.7,0],[1.6,15.7],[0,16.4]],OAK,{w:1}),many([[[.8,.4],[.8,15.4]]],{w:.4})]
/** Seen from the side the two blades stand one above the other, as they had to before the screw could be lifted. */
const screw=z=>{const blade=s=>area(round([[SCREW-.7,z+s*.9],[SCREW-1.5,z+s*3.2],[SCREW-1.35,z+s*5.8],[SCREW-.5,z+s*7.2],[SCREW+.55,z+s*6.6],[SCREW+1,z+s*3.4],[SCREW+.7,z+s*.9]],4),s>0?'#c69a4c':'#a87f3a',{w:1.1});return [blade(1),blade(-1),area([[SCREW-1.7,z-1],[SCREW+1.6,z-1.15],[SCREW+1.6,z+1.15],[SCREW-1.7,z+1]],'#b98d42',{w:1}),many([[[SCREW-.9,z+1],[SCREW-.9,z-1]],[[SCREW+.8,z+1.1],[SCREW+.8,z-1.1]]],{w:.6})]}
const LIFT=16.8,height=o=>o.alt?SHAFT:SHAFT+LIFT
const screwFrame=o=>{const z=height(o);return [screw(z),areas([square(4.5,z-1.5,5.3,z+8.2),square(9.8,z-1.5,10.6,z+8.2),square(4.5,z+7.5,10.6,z+8.2)],'#b98d42',{w:.8})]}

/* ---- engine and boilers ---- */
const CYL=[96,104.6]
const engine=()=>[box(90,3,110,4.4,IRON),line([[SCREW+2,SHAFT],[109,SHAFT]],{w:9,c:INK}),line([[SCREW+2,SHAFT],[109,SHAFT]],{w:7,c:'#9aa0a3'}),areas([29.4,49.6,69.6,80,88.6].flatMap(x=>[square(x-1.1,low(x)+.6,x+1.1,SHAFT-.4),square(x-.8,SHAFT-.9,x+.8,SHAFT+.95)]),IRON,{w:.7}),many([40,59.6].flatMap(x=>[-.35,.35].map(k=>[[x+k,SHAFT-.8],[x+k,SHAFT+.8]])),{w:2.2,c:INK}),ring(12.4,SHAFT,1,{f:BRASS}),
  CYL.map(x=>[area([[x-3.3,4.4],[x+3.3,4.4],[x+3.3,11.6],[x-3.3,11.6]],'#5a6569',{w:.8}),ring(x,SHAFT,3.1,{f:DUSK,w:1.1}),ring(x,SHAFT,2.6,{w:.5}),dots(span(0,17,1).map(i=>turn(x,SHAFT,2.85,i*Math.PI/9)),{w:1.8,c:INK}),
    area([[x-.7,SHAFT+1],[x+.7,SHAFT+1],[x+.55,SHAFT-2.3],[x-.55,SHAFT-2.3]],'#c7ccce',{w:.8}),ring(x,SHAFT,.75,{f:STEEL}),ring(x,SHAFT-1.7,.45,{f:STEEL,w:.8}),box(x-2.6,11.6,x+2.6,12.6,IRON,{w:.7})]),
  line([[96,12.6],[96,13.5],[113.5,13.5]],{w:5.4,c:INK}),line([[96,12.6],[96,13.5],[113.5,13.5]],{w:4,c:COPPER}),ring(100.3,11.9,.8,{f:'#fff',w:.8}),many([[[100.3,11.9],[100.7,12.4]]],{w:.8}),many(span(91,109.4,1.4).map(x=>[[x,3.1],[x,4.3]]),{w:.5,c:'#9aa0a3'})]
const engineCross=()=>[box(-11,3.6,11,4.6,IRON),area([[4.6,4.6],[12.6,4.6],[12.6,11.4],[4.6,11.4]],DUSK,{w:1.1}),many([5.2,6.6,8,9.4,10.8,12].map(y=>[[y,4.7],[y,11.3]]),{w:.5}),box(12.6,5,13.3,11,IRON,{w:.8}),box(4,5,4.7,11,IRON,{w:.8}),box(5.4,11.4,11.6,12.8,'#5a6569',{w:.9}),line([[4,8],[-3.8,8]],{w:4,c:'#c7ccce'}),
  area([[-5.4,4.6],[-13.4,4.6],[-13.4,10.4],[-12.4,11.6],[-6.4,11.6],[-5.4,10.4]],'#5a6569',{w:1.1}),many([[[-13.4,8.4],[-5.4,8.4]]],{w:.6}),dots(span(-13,-5.8,.8).flatMap(y=>[[y,4.9],[y,10.1]]),{w:1.3,c:'#c7ccce'}),ring(0,SHAFT,2.3,{f:STEEL,w:1.1}),ring(0,SHAFT,.75,{f:'#c7ccce'}),ring(1.2,SHAFT+1.1,.55,{f:'#c7ccce',w:.8}),line([[1.2,SHAFT+1.1],[-3.8,8]],{w:3.4,c:'#c7ccce'})]
const enginePlan=()=>[box(90,-14,110,14,IRON,{o:.35}),line([[12,0],[109,0]],{w:7,c:INK}),line([[12,0],[109,0]],{w:5.4,c:'#9aa0a3'}),areas([29.4,49.6,69.6,80,88.6].map(x=>square(x-.8,-1.4,x+.8,1.4)),IRON,{w:.6}),
  CYL.map(x=>[box(x-3.1,4.6,x+3.1,12.6,DUSK),many([5.4,7,8.6,10.2,11.8].map(y=>[[x-3.1,y],[x+3.1,y]]),{w:.5}),box(x-3.4,12.6,x+3.4,13.3,IRON,{w:.7}),line([[x,4.6],[x,-3.6]],{w:4,c:'#c7ccce'}),areas([square(x-1.7,-1.3,x-.9,2),square(x+.9,-1.3,x+1.7,2)],STEEL,{w:.8})]),box(91.6,-13.4,109,-5.4,'#5a6569'),many(span(94,107,2.4).map(x=>[[x,-13.2],[x,-5.6]]),{w:.5}),ring(100.3,-9.4,1.5,{f:DUSK})]
const BOIL=[[116,128.8],[130.2,143]],BY=[4.4,13.8]
const boiler=()=>BOIL.map(([a,b])=>[area([[a,4],[b,4],[b,13.6],[b-.6,14.3],[a+.6,14.3],[a,13.6]],STEEL,{w:1.2}),dots([a+.35,b-.35].flatMap(x=>span(4.4,13.8,.55).map(z=>[x,z])).concat(span(a+.6,b-.4,.55).flatMap(x=>[[x,4.3],[x,10],[x,13.9]])),{w:1.1,c:'#c7ccce'}),
  [0,1,2].map(i=>{const x=a+2.2+i*4.2;return [area(round([[x-1.4,6.1],[x-1.4,8],[x-.7,8.7],[x+.7,8.7],[x+1.4,8],[x+1.4,6.1]],3),'#33373a',{w:.8}),box(x-1,6.5,x+1,7.7,'#e07a32',{w:.6}),box(x-1.4,4.5,x+1.4,5.8,'#33373a',{w:.7}),many([[[x-1.2,7.1],[x+1.2,7.1]]],{w:.6})]})])
const stokers=()=>[many(BOIL.flatMap(([a,b])=>[[[a+1,10.8],[b-1,10.8]],[[a+1,12.4],[b-1,12.4]]]),{w:.7}),ring(129.5,12,.7,{f:'#fff',w:.8})]
const UP=[125,137.4]
const uptake=()=>[area([[119,14.3],[141,14.3],[UP[1],17],[UP[1],22.6],[135.4,24.4],[127,24.4],[UP[0],22.6],[UP[0],17]],DUSK,{w:1.1}),dots(span(UP[0]+.4,UP[1]-.3,.7).flatMap(x=>[[x,17.2],[x,22.4]]),{w:1.2,c:INK}),many([128,131.2,134.4].map(x=>[[x,17.2],[x,22.4]]),{w:.6})]
const F=131.2
/** The upper half slides down into the lower one when the ship sails. */
const TOP=o=>o.alt?56.6:43.4
const funnel=(o,from)=>{const z=TOP(o),half=Math.min(z-1.6,41.6);return [area([[F-2.85,from],[F+2.85,from],[F+2.85,half],[F-2.85,half]],'#38342f',{w:1.2}),area([[F-2.55,half],[F+2.55,half],[F+2.55,z],[F-2.55,z]],'#38342f',{w:1.2}),box(F-2.75,z-.8,F+2.75,z,'#4a443d',{w:.9}),o.alt?'':area([[F-2.9,z],[F+2.9,z],[F+1.8,z+.9],[F-1.8,z+.9]],'#4a443d',{w:.9}),areas([square(F-3,half-.4,F+3,half)],'#5a544b',{w:.6}),many([from+3,from+6].filter(q=>q<half-1).map(q=>[[F-2.85,q],[F+2.85,q]]),{w:.6,c:'#8a8377'}),
  line([[F-3.6,from],[F-3.6,half+6]],{w:4.4,c:INK}),line([[F-3.6,from],[F-3.6,half+6]],{w:3,c:COPPER}),many(both(s=>[[F+s*2.8,half-1],[F+s*9,v.railAt(F+s*9)]]),{w:.8,c:ROPE})]}
const smoke=o=>o.alt?part('smoke',span(0,16,1).map(i=>ring(F-1-i*2.7-noise(i)*2,58.6+i*1.25+noise(i+8)*2.4,2.2+i*.26+noise(i+3),{f:'#8d8882',c:'none',o:.24}))):''

/* ---- ornaments ---- */
/** A woman with crook and ear of corn, for Jutland. She leans forward along the stem. a runs from feet to head, b to the front. */
const jutland=([x,z],k=1,lean=.72)=>{
  const p=(a,b)=>[x+k*(a*Math.sin(lean)+b*Math.cos(lean)),z+k*(a*Math.cos(lean)-b*Math.sin(lean))],R=(l,n=4)=>round(l.map(q=>p(...q)),n),SKIN='#e3b98a',ROBE='#e9e2cf'
  return [area(R([[-.4,-1.6],[2,-1.9],[4.6,-1.7],[6.6,-2.6],[8.6,-1.2],[7.6,-.6],[4.6,-.2],[1.4,.4],[-.6,0]]),'#7f9a8c',{w:.9}),area(R([[-.8,-1],[2,-1.3],[5,-1.05],[7.4,-1],[9.2,-.85],[9.6,0],[9,.85],[7.4,.8],[6,.75],[3,1.05],[.4,1.5],[-1,.8]]),ROBE,{w:1}),many([R([[-.6,-.4],[3,-.5],[7,-.4]]),R([[-.6,.3],[3,.3],[6.8,.2]]),R([[0,1],[3,.75],[6,.45]]),R([[7.2,-.95],[7.4,0],[7.3,.8]])],{w:.6,c:'#8a7a5c'}),
    line(R([[8.9,.5],[7.9,1.7],[8.4,2.9]]),{w:7*k,c:INK}),line(R([[8.9,.5],[7.9,1.7],[8.4,2.9]]),{w:5.4*k,c:SKIN}),line(R([[5.2,2],[8.4,2.9],[11.2,3.5],[12,3.2],[12.2,2.6]]),{w:2.4,c:ELM}),line(R([[8.6,-.5],[7.2,.6],[6.6,1.6]]),{w:5.4*k,c:SKIN}),line([p(6.7,1.6),p(5.6,2.3)],{w:1.4,c:GOLD}),dots(span(0,5,1).map(i=>p(5.9-i*.22,2.2+i*.1+(i%2)*.24)),{w:3,c:GOLD}),
    area(R([[9.3,-.25],[10.1,-.3],[10.1,.35],[9.3,.35]],2),SKIN,{w:.6}),ring(...p(10.7,.15),.8*k,{f:SKIN,w:.8}),area(R([[10,-.6],[10.6,-1],[11.4,-.7],[11.7,.1],[11.4,.55],[11,-.1],[10.4,-.35]]),'#8a5a2b',{w:.7}),line(R([[10.9,-.7],[11.55,.45]]),{w:1.8,c:GOLD}),dots([p(10.8,.6)],{w:1.8,c:INK}),
    foliage([p(-2.2,-1.4),p(-1.2,0),p(-1.6,1.7)],.8*k,'#7f9a8c'),area(R([[-.9,.9],[-1.9,1.2],[-2.2,2.1],[-1.3,2.4],[-.4,1.9]]),'#efe0c4',{w:.8}),many([1.2,1.6,2].map(b=>[p(-.8,1.4),p(-2,b)]),{w:.5})]
}
const FIG=[206.4,25.3]
const head=()=>[headFrame(v.cutwater,v.stem.filter(q=>q[1]<38.8),{from:-1.4,f:'#4a4038'}),foliage([[203.4,22.4],[206,26.6],[209.4,30.8]],.7,GOLD)]
const figureOn=()=>jutland(FIG,1.08)
/** Lion over nine hearts, the arms of the Goths, then taken for those of Jutland. */
const shield=([x,z],k=1)=>{
  const p=(a,b)=>[x+a*k,z+b*k],R=(l,n=4)=>round(l.map(q=>p(...q)),n),heart=(a,b)=>area(R([[a,b-.28],[a-.26,b+.04],[a-.16,b+.24],[a,b+.12],[a+.16,b+.24],[a+.26,b+.04],[a,b-.28]],2),'#b5232b',{w:.4})
  return [area(R([[-1.55,1.7],[-1.2,1.55],[0,1.85],[1.2,1.55],[1.55,1.7],[1.35,.2],[1.25,-1.2],[.8,-2],[0,-2.4],[-.8,-2],[-1.25,-1.2],[-1.35,.2],[-1.55,1.7]],3),'#e2c052',{w:1.1}),area(R([[-1,.7],[-.7,1.05],[0,1],[.5,1.3],[.9,1.15],[.8,.85],[.5,.75],[.75,.35],[.3,.6],[-.3,.6],[-.6,.25],[-.7,.6]],4),'#2a4a86',{w:.6}),line(R([[-.9,.75],[-1.15,1.1],[-.9,1.4]]),{w:1.4*k,c:'#2a4a86'}),[[-.72,-.05],[0,-.05],[.72,-.05],[-.62,-.68],[0,-.68],[.62,-.68],[-.42,-1.3],[.42,-1.3],[0,-1.86]].map(q=>heart(...q)),
    area(R([[-.9,2],[-1.15,2.9],[-.5,2.6],[0,3.15],[.5,2.6],[1.15,2.9],[.9,2]],3),GOLD,{w:.8}),line([p(-.9,2.05),p(.9,2.05)],{w:2*k,c:'#b5232b'}),line([p(0,3.1),p(0,3.6)],{w:1.4}),line([p(-.2,3.4),p(.2,3.4)],{w:1.2})]
}
const trident=([x,z],s,k=1)=>[line([[x,z],[x+s*1.3*k,z+2.4*k]],{w:2.6,c:GOLD}),many([-.45,0,.45].map(t=>{const c=[x+s*1.3*k+t*k,z+2.4*k-s*t*.55*k];return [c,[c[0]+s*.45*k,c[1]+.85*k]]}),{w:2,c:GOLD}),many([[[x+s*1.3*k-.45*k,z+2.4*k+s*.25*k],[x+s*1.3*k+.45*k,z+2.4*k-s*.25*k]]],{w:2,c:GOLD})]
const bull=([x,z],k=1)=>[line(round([[x-1.1*k,z+1.3*k],[x-.75*k,z+.6*k],[x,z+.55*k],[x+.75*k,z+.6*k],[x+1.1*k,z+1.3*k]],5),{w:2.6,c:'#efe0c4'}),area(round([[x-.6*k,z+.7*k],[x+.6*k,z+.7*k],[x+.5*k,z-.2*k],[x+.38*k,z-1.1*k],[x,z-1.35*k],[x-.38*k,z-1.1*k],[x-.5*k,z-.2*k],[x-.6*k,z+.7*k]],3),'#d9bd8c',{w:.9}),dots(both(s=>[x+s*.3*k,z+.2*k]),{w:2.2,c:INK}),dots(both(s=>[x+s*.16*k,z-.95*k]),{w:1.5,c:INK})]
const dolphin=([x,z],s)=>[area([[x+s*.35,z+1],[x-s*.1,z+1.75],[x+s*.45,z+1.45],[x+s*1,z+1.7],[x+s*.55,z+1]],'#c9d3cf',{w:.7}),area(round([[x+s*.4,z+1.3],[x+s*1,z+.2],[x+s*2,z-.4],[x+s*3.3,z-.55],[x+s*3.9,z-.8],[x+s*3.2,z-1],[x+s*1.6,z-1],[x+s*.5,z-.5],[x,z+.6]],4),'#c9d3cf',{w:.9}),dots([[x+s*3,z-.68]],{w:2,c:INK}),line([[x+s*3.9,z-.82],[x+s*3.3,z-.84]],{w:.6}),area([[x+s*1.6,z-.32],[x+s*2.1,z+.2],[x+s*2.4,z-.46]],'#c9d3cf',{w:.7})]
function sternFace(){
  const X=px=>(px-493)/30.2,Z=py=>23+(452-py)/25.2,p=(x,y)=>[X(x),Z(y)],out=[],mir=draw=>both(s=>draw((x,y)=>[s*X(x),Z(y)],s))
  out.push(area(round([p(140,150),p(300,143),p(493,140)],3).concat(round([p(493,140),p(690,143),p(846,155)],3),[p(852,210),p(882,215),p(890,300),p(897,372),p(895,445),p(893,470),p(493,473),p(96,470),p(92,445),p(90,372),p(98,300),p(106,215),p(136,210)]),BLACK,{w:1.4}))
  out.push(area([p(90,368),p(493,360),p(897,370),p(895,440),p(493,432),p(92,440)],WHITE,{w:.8}),carved([p(94,444),p(493,434),p(894,444)],2,GOLD),carved([p(97,470),p(493,470),p(892,470)],2,GOLD),carved([p(136,212),p(106,216)],2.4,GOLD),carved([p(852,212),p(882,216)],2.4,GOLD))
  out.push(mir(q=>[windows([q(330,182),q(392,182),q(392,264),q(330,264)],1,{f:'#5a544b',cols:2,rows:3,pilaster:'#38342f'}),area([q(222,340),q(298,338),q(298,428),q(222,430)],'#1d1713',{w:1}),foliage([q(150,212),q(210,196),q(270,186),q(318,180)],.62),foliage([q(120,300),q(160,322),q(205,308),q(236,278)],.8),foliage([q(290,280),q(330,318),q(385,316),q(430,270)],.8),foliage([q(404,392),q(440,396),q(470,392)],.55,'#a98a4a'),foliage([q(98,462),q(130,455),q(170,458)],.5)]))
  out.push(both(s=>[bull([s*X(724),Z(285)],1.05),dolphin([s*1.1,Z(338)],s),trident([s*1.2,Z(262)],s,.95)]),shield([0,Z(290)],.98),`<text x="0" y="${-Math.round((Z(462))*10)}" text-anchor="middle" font-size="13" letter-spacing="3" fill="${GOLD}" font-family="Georgia,'Times New Roman',serif">JYLLAND</text>`)
  return out
}

/* ---- on deck ---- */
const BRIDGE=[34.2,38.4]
const bridge=()=>[areas([square(BRIDGE[0],36.6,BRIDGE[1],37)],ELM,{w:.8}),many(BRIDGE.map(x=>[[x,up(x)],[x,36.6]]),{w:2.4,c:ELM}),many([...[BRIDGE[0]+.1,36.3,BRIDGE[1]-.1].map(x=>[[x,37],[x,40.4]]),[[BRIDGE[0],40.4],[BRIDGE[1],40.4]],[[BRIDGE[0],38.7],[BRIDGE[1],38.7]]],{w:1.5,c:IRON})]
const davits=(x,z,l)=>[.14,.86].map(t=>{const p=x+l*t;return [line(round([[p,z-5],[p,z+4.6],[p+.4,z+5.8],[p+1.3,z+6]],4),{w:3,c:IRON}),rope([p+1.3,z+5.9],[p+1.1,z+2.4],1),block(p+1.2,z+5.1,.4),block(p+1.15,z+3,.4)]})
const quarterBoat=(x,z,l)=>[area(round([[x,z+3.6],[x+.8,z+1.1],[x+3,z],[x+l-4,z],[x+l-1.4,z+1],[x+l,z+3.8]],4).concat([[x+l*.6,z+3],[x+l*.4,z+3]]),WHITE,{w:1.2}),many([.9,1.7,2.4].map(k=>span(x+.7,x+l-.7,1).map(q=>[q,z+k*.8+Math.max(0,q-(x+l-4))*.18+Math.max(0,x+3-q)*.2])),{w:.45,c:'#a89a80'})]
const boatsSide=()=>[quarterBoat(18.4,36.8,21),davits(18.4,36.8,21),line([[-9.6,35.4],[-14.7,38.4]],{w:2.8,c:IRON}),line([[-14.6,38.2],[-14.6,37.2]],{w:1.6,c:ROPE}),ring(-14.6,35.8,1.5,{f:'none',w:7,c:INK}),ring(-14.6,35.8,1.5,{f:'none',w:5,c:WHITE})]
const pennant=()=>{const x=masts.main+2,z=v.rigged.main.truck-.5,e=(t,s)=>[x-t*60,z-2.2-t*5.5+Math.sin(t*7)*1.1+s*(1.1-t*.8)];return part('pennant',area([...span(0,1,.05).map(t=>e(t,1)),e(.96,0),...span(0,1,.05).reverse().map(t=>e(t,-1))],'#c1272d',{w:.7}),line([e(.16,1),e(.16,-1)],{w:4,c:WHITE}),line([e(0,0),e(.4,0)],{w:3,c:WHITE}))}
const hits=o=>o.alt?part('hits',v.hits.map(([x,z],i)=>[area(span(0,11,1).map(k=>turn(x,z,(k%2?.62:1.15)+noise(i*13+k)*.35,k*Math.PI/6+i)),'#e9dcbb',{w:.6}),ring(x,z,.5,{f:'#1d1713',w:.7})])):''
const over=o=>[o.alt?part('screw',screw(SHAFT)):'',part('funnel',funnel(o,33)),smoke(o),part('galleyPipe',line([[179.4,33],[179.4,50.6],[181,50.6]],{w:9,c:INK}),line([[179.4,33],[179.4,50.6],[181,50.6]],{w:7,c:'#5a5f62'})),part('sternBody',foliage([[-6.2,25.6],[-3.8,25.7],[-1.4,25.4]],.6),foliage([[-8.6,31.6],[-6,31.2],[-3,31.4]],.6)),hits(o),part('gangway',areas([square(91.5,bulwark(91.5)-4.4,95.3,v.railAt(93)+.1)],'#e6cfa3',{w:1}),many(span(91.8,95.1,.5).map(x=>[[x,bulwark(93)-4.3],[x,v.railAt(93)]]),{w:.5}))]
const bulwark=v.bulwark
/** Seen along the ship the bulwark stands behind the deck. */
const portFrames=()=>areas(v.deckPorts.map(x=>square(x-.3,up(x)+.9,x+3.3,up(x)+4.2)),'none',{w:.6})
const slope=v.slope,sprit={...v.sprit,slope}
const f=(px,py)=>[wx(px),wz(py)]
const moreSails=(R,key)=>[part('flyingJib',R.triangle(key+'fly',f(1445,560),f(1738,768),f(1625,770))),
  part('studdingSails',[[[1312,397],[1355,394],[1408,500],[1336,498]],[[1346,522],[1416,516],[1498,712],[1388,704]],[[1088,404],[1130,402],[1106,500],[1036,502]],[[1024,532],[1090,522],[1062,700],[950,708]],[[716,362],[758,360],[742,470],[676,472]]].map((l,i)=>R.cloth(key+'stu'+i,l.map(q=>f(...q)),{bulge:.6})),many([[[1300,393],[1357,391]],[[1380,508],[1420,506]],[[1086,403],[1135,401]],[[1018,531],[1095,521]],[[712,361],[765,358]]].map(l=>l.map(q=>f(...q))),{w:4,c:'#6b4a2b'}))]

/* ---- inside ---- */
const L='banjer',G='gunDeck'
const room=(id,deck,x0,x1,y0,y1,kind,name,more)=>({id,deck,x0,x1,y0,y1,kind,name,...more})
const fix=(id,x,near,q)=>({id,at:x,near,x,...q})
const sofa=(x0,x1,z)=>[box(x0,z,x1,z+1.5,'#a8452f',{w:.8}),box(x0,z+1.5,x1,z+3.2,'#8a3626',{w:.8}),dots(span(x0+.5,x1-.3,.8).flatMap(x=>[[x,z+2],[x+.3,z+2.7]]),{w:1.3,c:'#5c1f16'})]
const lumps=(x0,x1,y0,y1,n,k)=>span(0,n,1).map(i=>ring(x0+.4+noise(i+k)*(x1-x0-.8),y0+.3+noise(i+31+k)*Math.max(.2,y1-y0-.6),.34,{f:'#3a3836',w:.3}))
const kinds={
  saloon:{fill:'#dfe6d2',long:(x0,x1,z,c)=>[many(span(x0+.6,x1-2,2.4).flatMap(x=>[[[x,z(x)+3.6],[x+1.9,z(x)+3.6],[x+1.9,c(x)-.4],[x,c(x)-.4],[x,z(x)+3.6]]]),{w:.5,c:'#8fa083'}),sofa(x0+.4,3.6,z(1)),line([[1,c(1)],[1,c(1)-.8]],{w:.8}),ring(1,c(1)-1.2,.4,{f:'#f7e08a',w:.8})],
    cross:(y0,y1,z,c,s,w)=>{const e=w(z+1.5)-.2;return [box(s*(e-2.4),z,s*e,z+1.5,'#a8452f',{w:.8}),box(s*(e-.7),z+1.5,s*e,z+3.2,'#8a3626',{w:.8})]},
    plan:(x0,x1,y0,y1,s,p)=>[area([...span(x0+.8,x1-1,2).map(x=>[x,s*(lineAt(p,x)-1.8)]),...span(x0+.8,x1-1,2).reverse().map(x=>[x,s*(lineAt(p,x)-4.2)])],'#a8452f',{w:.8}),s>0?box(-1.4,3.4,2.8,8,ELM,{w:.8}):[box(-1.2,-7.8,2.6,-3.6,ELM,{w:.8}),box(-.4,-6.8,1.6,-4.8,'#fff',{w:.5})]]},
  bunkers:{fill:'#8d8882',long:(x0,x1,z,c)=>x1-x0>30?'':lumps(x0,x1,z(x0)+.3,z(x0)+(c(x0)-z(x0))*.72,Math.round((x1-x0)*9),x0),cross:(y0,y1,z,c,s,w)=>span(0,80,1).map(i=>{const q=z+.3+noise(i+57)*(c-z)*.8,a=y0+.3,y=a+noise(i+s*3)*Math.max(.2,Math.min(y1,w(q))-a-.5);return ring(s*y,q,.34,{f:'#3a3836',w:.3})}),plan:(x0,x1,y0,y1,s,p)=>{const a=Math.abs(y0),b=Math.min(Math.abs(y1),lineAt(p,(x0+x1)/2)-1.9);return b<a+.8?'':lumps(x0,x1,a,b,Math.round((x1-x0)*(b-a)*.9),x0).map(q=>q.replace(/cy="(-?[\d.]+)"/,(_,n)=>`cy="${s>0?n:-n}"`))}},
  works:{fill:'#dfe0da',long:()=>'',cross:()=>'',plan:()=>''},alley:{fill:'#d9d6c8',long:()=>'',cross:()=>'',plan:()=>''}}
const boxed=(half,z0,z1)=>[box(-half,z0,half,z1,'#dfe7ea',{w:.9}),both(s=>box(s*half,z0,s*(half+.9),z1,CUT,{w:.8}))]
const TOWER=o=>TOP(o)
/** Crossed riders on the inner side of the hull, named on the midship section: a net of oak bars from the floor to the battery deck. */
const riders=()=>part('riders',[[floor,3.4,banjer,-1.8],[banjer,.6,gunDeck,-1.9]].map(([a,p,b,q])=>[1,-1].map(s=>areas(span(18,178,10.6).filter(x=>x<88||x>146||a===banjer).map(x=>{const A=lineAt(a,x)+p,B=lineAt(b,x)+q,x1=x+(s>0?0:9),x2=x+(s>0?9:0);return [[x1-.5,A],[x1+.5,A],[x2+.5,B],[x2-.5,B]]}),'#cdaa74',{w:.55,o:.75}))))
const plates=(q,{z,wide,x})=>x>14&&x<190?part('riders',both(s=>[areas((x>88&&x<144?[[15.6,18]]:[[3.6,6],[8,10.6],[15.6,18]]).map(([a,b])=>{const e=t=>wide(t);return [[s*e(a),a],[s*(e(a)-.8),a+.1],[s*(e(b)-.8),b],[s*e(b),b]]}),'#cdaa74',{w:.7})])):''
export const spec={
  name:'Fregatten Jylland',without:['chainPumps','pump','lantern','blocks'],length:204.4,breadth:v.recorded.breadth,midship:104,water:v.WATER,reach:[12,203],stations:v.stations,bowRail:212,waleFrom:-3,
  box:{back:-16,front:216,top:60,high:200,head:120,end:52,cut:49,left:360,right:3060},keel:[-1.6,185.2,1.4],keelSide,deadwood:[...v.post,[12.6,15.2],[13.6,9],[16,6],[22,3.6],[34,1.6],[34,0]],transoms:false,stem:v.stem,post:v.post,stemThick:2.2,
  outline,rail:v.railAt,section:v.section,floor,keelson:floor.map(([x,z])=>[x,z+1.7]),keelsonDeep:1.6,thick:z=>1.95-.85*Math.min(1,Math.max(0,(z-17)/15)),
  rows:{bottom:20},sheer:v.bulwark,
  wales:[{low:at(gunDeck,-2.8),high:at(gunDeck,1.2),planks:5},{low:bandLow,high:bandHigh,planks:0,flat:true,f:()=>WHITE}],
  colours:()=>({wood:BLACK,bottom:'copper',wale:BLACK,lid:BLACK,shut:BLACK,seam:'#5d554c',upperSeam:'#5d554c',bands:[[bandLow,bandHigh,WHITE],[v.bulwark,x=>v.bulwark(x)+3,'#4a443d']]}),
  mouldings:()=>[{z:bandLow,w:1.6,c:INK,gold:false},{z:bandHigh,w:1.6,c:INK,gold:false},{z:at(gunDeck,6.7),w:3,c:'#1d1713',gold:false},{z:v.bulwark,w:3.4,c:'#e9e2cf',gold:false}],
  decks:[
    {id:L,line:banjer,from:11,to:196,beam:.9,plank:.3,step:5.2},{id:G,line:gunDeck,from:-4.8,to:204,beam:1.25,plank:.35,step:5.6,half:v.halfDeck.gun,f:'#f3ead2'},
    {id:'upperDeck',line:upperDeck,from:-9.6,to:208,beam:1,plank:.33,step:5.6,half:v.halfDeck.upper}],
  hatches:[
    {decks:['upperDeck'],x0:45.8,x1:49.6,h:2.8,kind:'ladder'},{decks:[G],x0:45.8,x1:49.6,h:2.8,kind:'ladder'},{decks:['upperDeck',G],x0:50.2,x1:54.4,h:2.8,kind:'grate'},{decks:['upperDeck',G],x0:65.4,x1:69.4,h:2.8,kind:'ladder'},{decks:['upperDeck',G,L],x0:70.4,x1:76.2,h:2.8,kind:'grate',id:'mainHatch'},
    {decks:['upperDeck',G,L],x0:93.4,x1:106,h:3.6,kind:'grate',id:'engineHatch'},{decks:['upperDeck',G],x0:117.6,x1:123.8,h:3,kind:'grate',id:'boilerHatch'},{decks:['upperDeck',G],x0:138.6,x1:142.6,h:3,kind:'ladder'},{decks:['upperDeck',G,L],x0:150.4,x1:156,h:3,kind:'grate',id:'foreHatch'},{decks:['upperDeck'],x0:169,x1:172.6,h:2,kind:'ladder'},{decks:[G],x0:183,x1:186,h:1.8,kind:'ladder'},{decks:[L],x0:38.4,x1:41.4,h:2,kind:'ladder'},{decks:[L],x0:172.6,x1:176,h:2,kind:'ladder'}],
  kinds,
  rooms:[
    room('shaftAlley','floor',12.4,85,-2.6,2.6,'alley',undefined,{top:L}),
    room('afterPowder','floor',14,29.6,2.8,99,'powder',['Powder'],{both:true,size:11}),room('spiritRoom','floor',30,43.4,2.8,99,'spirit',['Spirit','room'],{both:true,size:11}),room('hold','floor',43.8,71.4,2.8,99,'casks','After hold',{both:true,size:13}),room('shotLocker','floor',71.8,75,2.8,12,'shot',undefined,{both:true}),room('coal','floor',75.2,88.8,3.4,99,'bunkers','Coal',{both:true}),
    room('engineRoom','floor',89,114.8,-14.2,14.2,'works',undefined,{open:'both'}),room('coal','floor',89,143.6,15.8,99,'bunkers',undefined,{both:true}),room('stokehold','floor',115,143.6,-15.6,15.6,'works',undefined,{top:L,open:'both'}),
    room('coal','floor',144.2,150,undefined,undefined,'bunkers','Coal',{size:10}),room('hold','floor',150.4,167.4,undefined,undefined,'casks','Fore hold',{size:13}),room('shotLocker','floor',167.8,171.6,-6,6,'shot'),room('magazine','floor',172,183,undefined,undefined,'powder',['Fore','powder'],{size:11}),
    room('aftStores',L,12.4,21.2,undefined,undefined,'store',['Stores'],{at:5}),room('juniorMess',L,21.6,35.6,-5,5,'ward',['Junior','officers'],{size:11,table:25.4,at:-3.7}),room('cabins',L,21.6,35.6,5.4,99,'cabin',undefined,{both:true}),room('wardroom',L,38,61,-10.4,10.4,'ward',"Officers' room",{size:13,table:52,at:-6}),room('cabins',L,38,69.4,10.8,99,'cabin',["Officers' cabins"],{both:true}),
    room('mess',L,76.6,115,8.4,99,'mess',undefined,{both:true,open:'both'}),room('coal',L,116.4,143.8,11,99,'bunkers','Coal',{both:true}),room('mess',L,144.4,164.4,5,99,'mess',undefined,{both:true,open:'both'}),
    room('foreStores',L,166.4,180.6,6.6,99,'store',['Stores'],{both:true}),room('bowStore',L,181,195.6,undefined,undefined,'store',['Boatswain'],{size:10,at:3.6}),
    room('saloon',G,-4.4,13.6,undefined,undefined,'saloon',["Captain's",'saloon'],{at:-9.4,size:11}),room('officersMess',G,14,34.8,-12.4,12.4,'ward',["Officers' mess"],{table:22,at:-7,open:'both',f:'#e4ead9'}),room('galley',G,170.6,181,-5,5,'galley',undefined,{open:'both'}),room('manger',G,196,203.4,undefined,undefined,'pens')],
  batteries:[
    {id:'lowerGuns',deck:G,ports:v.gunPorts,empty:v.emptyPorts,w:3.4,h:2.8,sill:2.1,gun:{long:9.4,k:1.42,shot:30}},
    {id:'upperGuns',deck:'upperDeck',ports:v.deckPorts,empty:v.deckEmpty,w:3,h:2.7,sill:1.4,lid:false,racks:false,gun:{long:8,k:1.3,shot:30}}],
  fixtures:[
    fix('screwWell',7.6,0,{deck:G,cross:()=>'',long:(q,{z})=>[area([[4.2,15.4],[10.9,15.2],[10.9,up(10)],[4.2,up(4)]],'#dfe7ea',{w:1,o:.8}),areas([square(3.3,15.7,4.2,up(4)+.6),square(10.9,15.2,11.9,up(10)+.6)],CUT,{w:.8}),many([4.7,10.4].map(x=>[[x,2],[x,up(8)+1]]),{w:1.6,c:'#8a6a2a'})],plan:()=>[box(4.2,-1.9,10.9,1.9,'#8c979b'),areas([square(3.3,-2.7,4.2,2.7),square(10.9,-2.7,11.8,2.7),square(4.2,1.9,10.9,2.7),square(4.2,-2.7,10.9,-1.9)],CUT,{w:.8}),area(round([[7,-1.7],[8.4,-1.7],[8.6,0],[8.2,1.7],[6.8,1.7],[6.6,0],[7,-1.7]],4),'#c69a4c',{w:.9})]}),
    fix('screwWell',7.6,0,{deck:'upperDeck',cross:()=>'',long:()=>'',plan:()=>[box(4.2,-1.9,10.9,1.9,'#c9a874'),many(span(4.7,10.6,.6).map(x=>[[x,-1.9],[x,1.9]]),{w:.9,c:ELM}),box(3.6,-2.5,11.5,2.5,'none',{w:1.4})]}),
    fix('screw',7.7,0,{when:false,cross:()=>'',plan:false,long:()=>screwFrame({})}),fix('screw',7.7,0,{when:true,cross:()=>'',plan:false,long:()=>screwFrame({alt:true})}),
    fix('engine',100.3,9.6,{deck:'floor',long:engine,cross:(q,{x})=>engineCross(),plan:enginePlan}),fix('shaft',56,31,{deck:'floor',long:()=>'',plan:false,cross:(q,{x})=>x>86?'':[box(-1.2,low(x)+.4,1.2,SHAFT-.6,IRON,{w:.8}),ring(0,SHAFT,.62,{f:'#9aa0a3',w:1.1}),ring(0,SHAFT,.95,{w:1.6,c:IRON})]}),
    fix('boilers',129.6,13.4,{deck:'floor',long:()=>[boiler(),stokers()],cross:()=>both(s=>[area([[s*BY[0],4],[s*(BY[1]-1.6),4],[s*BY[1],6.4],[s*BY[1],12.4],[s*(BY[1]-1.2),13.8],[s*(BY[0]+1),13.8],[s*BY[0],12.8]],STEEL,{w:1.2}),area([[s*(BY[0]+.3),6],[s*(BY[1]-2.6),6],[s*(BY[1]-2.6),8.6],[s*(BY[0]+.3),8.6]],'#33373a',{w:.8}),box(s*(BY[0]+.6),6.3,s*(BY[1]-4),7.2,'#e07a32',{w:.6}),many(span(9.4,12.4,.5).map(z=>[[s*(BY[0]+.8),z],[s*(BY[1]-2.6),z]]),{w:1.3,c:'#33373a'}),dots(span(6.6,12.2,.6).map(z=>[s*(BY[1]-.3),z]),{w:1.3,c:'#c7ccce'})]),
      plan:()=>both(s=>BOIL.map(([a,b])=>[box(a,s*BY[0],b,s*BY[1],STEEL),many(span(a+1.6,b-1,1.6).map(x=>[[x,s*BY[0]],[x,s*BY[1]]]),{w:.5}),[0,1,2].map(i=>box(a+.9+i*4.2,s*BY[0],a+3.5+i*4.2,s*(BY[0]+.6),'#33373a',{w:.6})),dots(span(a+.4,b-.3,.7).flatMap(x=>[[x,s*(BY[0]+.3)],[x,s*(BY[1]-.3)]]),{w:1.2,c:'#c7ccce'})]))}),
    fix('uptake',131.2,6.2,{deck:L,long:uptake,cross:(q,{x})=>[area([[-12,14.3],[12,14.3],[7.4,17],[7.4,22],[3.6,24.4],[-3.6,24.4],[-7.4,22],[-7.4,17]],DUSK,{w:1.1}),many([-4,0,4].map(y=>[[y,15],[y,23]]),{w:.6})],plan:()=>[box(UP[0],-7.4,UP[1],7.4,DUSK),ring(F,0,2.85,{f:'#33373a'}),many([[[UP[0],-3.6],[UP[1],-3.6]],[[UP[0],3.6],[UP[1],3.6]]],{w:.7})]}),
    ...[false,true].map(alt=>fix('funnel',F,2.8,{when:alt,deck:'upperDeck',long:()=>funnel({alt},24.2).slice(0,-1),cross:()=>{const z=Math.min(TOP({alt}),48);return [box(-2.85,24.2,2.85,z,'#38342f',{w:1.2}),box(-4.4,up(F),4.4,up(F)+1.1,IRON,{w:.8}),box(-2.95,41,2.95,41.6,'#5a544b',{w:.7})]},plan:()=>[box(126,-4.6,136.4,4.6,'#c7ccce'),ring(F,0,2.85,{f:'#33373a',w:1.4}),ring(F,0,2.5,{w:.6,c:'#8b949a'}),ring(F-3.7,0,.4,{f:COPPER})]})),
    fix('funnel',F,0,{deck:G,long:()=>'',cross:()=>'',plan:()=>[box(126.6,-4,135.8,4,'#c7ccce'),ring(F,0,2.85,{f:'#33373a',w:1.4})]}),
    ...['main','fore'].map(k=>fix(k+'Mast',masts[k],0,{deck:'floor',long:()=>'',cross:()=>'',plan:()=>mastSpot(v.rigged[k],v.rigged[k].low.thick/24)})),
    {id:'capstan',kind:'capstan',x:146.4,deck:G,up:'upperDeck'},{id:'wheel',kind:'wheel',x:42,deck:'upperDeck',k:1.25},{id:'binnacle',kind:'binnacle',x:44.6,deck:'upperDeck'},{id:'skylight',kind:'skylight',x:25,l:4,deck:'upperDeck'},
    {id:'tiller',kind:'tiller',x0:-1.6,x1:3,deck:G,high:5,wheel:{x:42,deck:'upperDeck'}},{id:'handPumps',kind:'handPumps',x:81.6,deck:G},
    fix('bridge',36.3,2,{deck:'upperDeck',long:bridge,cross:(q,{wide})=>[box(-17,36.6,17,37,ELM,{w:.9}),many([-16.6,-8.4,8.4,16.6].map(y=>[[y,up(36)],[y,36.6]]),{w:2.4,c:ELM}),many(span(-16.8,16.8,4.2).map(y=>[[y,37],[y,40.4]]).concat([[[-16.8,40.4],[16.8,40.4]],[[-16.8,38.7],[16.8,38.7]]]),{w:1.5,c:IRON})],plan:()=>[box(BRIDGE[0],-17,BRIDGE[1],17,'#e3cfa0',{o:.92}),many(span(BRIDGE[0]+.5,BRIDGE[1]-.3,.7).map(x=>[[x,-17],[x,17]]),{w:.5}),dots(span(-16.8,16.8,4.2).flatMap(y=>BRIDGE.map(x=>[x,y])),{w:3,c:IRON})]}),
    {id:'bitts',kind:'bitts',x:161,deck:G,half:4.2,k:.8,h:4},{id:'galley',kind:'stove',x:172.6,k:1.2,wide:7.4,deck:G,funnel:'upperDeck'},{id:'bell',kind:'bell',x:167,deck:'upperDeck',k:1.1}],
  plans:{
    upper:{name:'Upper deck',decks:['upperDeck'],boats:true,outside:true,wall:.9},gun:{name:'Battery deck',decks:[G],wall:1.6},banjer:{name:'Banjer deck',decks:[L],wall:1.8,half:[[8,3],...span(12,192,6).map(x=>[x,halfAt(v.section(x),ban(x)+1.6)]),[196,.6]]},
    hold:{name:'Hold',decks:[],below:L,floor:true,masts:false,wall:1.2,knees:false,half:[[11.6,1.4],...span(16,186,5).map(x=>[x,halfAt(v.section(x),Math.max(low(x)+4,8.6))]),[191.4,.6]]}},
  boats:[{x:91.4,z:30.4,l:33,wide:8,y:8.2},{x:91.4,z:30.4,l:33,wide:8,y:-8.2,f:'#d5c094'}],boatsSide,
  rig:v.rigged,sprit:{...sprit,low:v.spars.bowsprit,from:-12,show:34,boom:v.spars.jibboom,boomFrom:30,mainStay:[159,32],bob:[[34,203.4,19.6],[37,205,22]],striker:16.6,strikerTo:[216.6,33.4],heel:[188.6,30.3]},
  gaff:{feet:v.spars.gaff.feet,thick:v.spars.gaff.thick,up:.541,drop:5.4,clear:5.6,boom:{...v.spars.boom,rise:1.3}},taff:-11,moreSails,men:[[60,'upperDeck'],[110,G],[86,L],[111.6,'floor']],
  paint:{mast:'#ead9a6',yard:'#4a4038',hoop:'#c9b27a'},
  rudder:{own:rudderSide,shape:[[0,16]],irons:[],wide:1},marks:false,
  hawse:[[198.6,27.6],[201,27.8]],anchor:{at:[186.4,33.6],long:16,cable:.55},cathead:[189.4,37],steps:[93],
  catheadSide:()=>[area([[185.4,35.6],[190.6,38.6],[191.6,38.4],[191.4,37.2],[186.6,34.4]],'#4a4038'),line([[190.4,38.5],[190.6,37]],{w:.9,c:WHITE}),dots([[190.9,38]],{w:2.2,c:WHITE})],
  head,figure:figureOn,sternFace,over,lanterns:()=>[],
  ensign:o=>[dannebrog([wx(436),wz(632)],15,{lean:.1}),pennant()],
  longBehind:()=>[riders(),part('boats',areas([99,107,115].map(x=>square(x-.5,up(x)+.1,x+.5,30.7)),ELM,{w:.7}))],crossExtra:(x,o,q)=>[plates(q,{...q,x}),x>=89&&x<=143?part('engineRoom',''):''],
  headPlan:()=>[area([[208,1.2],[220,.7],[220,-.7],[208,-1.2]],'#4a4038')],
  bowFace:r=>[both(s=>foliage([[r+s*1.2,25],[r+s*2.4,28],[r+s*4.6,30.6]],.7)),area(round([[r-1.6,27],[r-1.3,31],[r-.8,34.4],[r+.8,34.4],[r+1.3,31],[r+1.6,27],[r,25.6]],4),'#e9e2cf',{w:1}),many([[[r-.6,27],[r-.4,33]],[[r+.5,27],[r+.3,33]]],{w:.6,c:'#8a7a5c'}),ring(r,35.4,.9,{f:'#e3b98a',w:.9}),line(round([[r-.9,35.4],[r-.6,36.4],[r,36.6],[r+.6,36.4],[r+.9,35.4]],4),{w:4,c:'#8a5a2b'}),line([[r+1,33.4],[r+2.6,31.6]],{w:5,c:'#e3b98a'}),line(round([[r+2.4,28],[r+2.8,34],[r+3,37],[r+2.4,38],[r+1.9,37.4]],4),{w:2.4,c:ELM}),line([[r-1,33.4],[r-2.4,32]],{w:5,c:'#e3b98a'}),dots(span(0,4,1).map(i=>[r-2.5-(i%2)*.3,32.2+i*.4]),{w:3,c:GOLD})],
  tones:()=>[[46,42,38],[76,70,64]],
  stripped:{rig:v.cleared,studding:false}}
export const ship=shipyard(spec)
const battery=id=>spec.batteries.find(b=>b.id===id)
export const enlarged=()=>fittings(spec,[gunPiece(ship,battery('lowerGuns'),'30-pounder of the battery · 30-Pfünder der Batterie'),
  ['screw','screw','Lifting screw, from the side and from astern · Heißbare Schraube, von der Seite und von achtern',[-4,8],-8.4,[`<g transform="translate(-97 0)">${screw(0).join('')}</g>`,`<g transform="translate(45 0)">${[both(k=>area(round([[k*-.5,k*.8],[k*-2.6,k*3.4],[k*-2.7,k*5.9],[k*-1.2,k*7.7],[k*.9,k*7.6],[k*2,k*5.6],[k*1.6,k*3],[k*.6,k*.8]],5),k>0?'#c69a4c':'#b98d42',{w:1.1})),ring(0,0,1.25,{f:'#b98d42',w:1.2}),ring(0,0,.65,{w:.8})].flat().join('')}</g>`],26,16.4],
  ['engine','engine','Engine from ahead · Maschine von vorn',[-14,14],-.6,`<g transform="translate(0 25)">${engineCross().flat(9).join('')}</g>`,29,11],
  ['jutland','figurehead','Figurehead · Galionsfigur',[-1,3],-3,jutland([-3.4,0],1.05),12,10],['shield','sternBody','Arms on the stern · Wappen am Heck',[-1,1],-2.8,[shield([0,0],1),both(s=>[dolphin([s*1.1,-1.8],s),trident([s*1.3,1],s,.95)])],9,4.8]])
