import {CUT,DARK,INK,IRON,ROPE,RED,line,area,areas,many,box,ring,span,dots,square,part,between,pole,block,rope,noise,words,bar} from '../../resolution/pen.js'
import {round,lineAt,halfAt} from '../../resolution/plan.js'
import {shipyard} from '../draw.js'
import {fittings} from '../fittings.js'
import {strip,cask} from '../stores.js'
import * as v from './plan.js'

/** Nansen's Fram for the drawings in ../draw.js, as fitted out in 1893. o.alt shows her frozen in the ice in the winter of 1893 to 1894. */
const {sx,sz,dx,rx,masts,boomSails,railAt,rigged}=v
const GREY='#ebe8de',SKIN='#7d5a38',BAND='#45413b',OAK='#a98250',ELM='#8a6234',PINE='#cba06a',STEEL='#6b7478',DUSK='#8c979b',BRASS='#c9a24a',ICE='#e4eff3',SPAR='#a8763f'
const by=(l,k)=>x=>lineAt(l,x)+k,deck=x=>lineAt(v.mainDeck,x),poop=x=>lineAt(v.poopDeck,x),cabin=x=>lineAt(v.cabinDeck,x),lower=x=>lineAt(v.lowerDeck,x)
/** The ice sheathing ends 18 inches below the uppermost strake. */
const skinTop=x=>lineAt(v.sheer,x)-2.3
const both=draw=>[draw(1),draw(-1)]
const turn=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)]
const stairs=(a,b,n=8,w=.9)=>[line([a,b],{w:1.6,c:'#7a5a35'}),line([[a[0]+w,a[1]],[b[0]+w,b[1]]],{w:1.6,c:'#7a5a35'}),many(span(1,n,1).map(i=>{const p=between(a,b,i/(n+1));return [p,[p[0]+w,p[1]]]}),{w:1.5,c:'#7a5a35'})]
const outline=()=>round([...v.stern,...span(3,62.7,2).map(x=>[x,railAt(x)]),[62.75,24],[62.8,railAt(62.9)],...span(64,127,2).map(x=>[x,railAt(x)]),...v.stem],1)

/* ---- stern: rudder and screw in their wells ---- */
const RUDDER=round([[7.9,11.2],[8.4,10.4],[6.7,9.9],[6.1,7.1],[6.7,4.4],[8,2.5],[9.9,1],[10.8,-.7],[10.4,8.6]],1)
const RUDDERSHAPE=[...round([[9.6,9.4],[8.2,9.8],[7.1,8.6],[6.65,6.2],[6.9,3.4],[8.2,.9],[10.5,-.6]],4),[10.8,-.6],[10.5,8.4]]
const lift=o=>o.alt?11.5:0
const rudderSide=o=>{const up=lift(o),m=l=>l.map(([x,z])=>[x,z+up]);return [bar([9.8,8+up],[9.8,Math.max(24.6,20+up)],1.1,ELM),area(m(RUDDERSHAPE),'#8a6a45',{w:1.2}),many([1.2,3.2,5.2,7.2].map(z=>m([[7.4,z],[10.6,z-.1]])),{w:.6,c:'#5a4326'}),areas([1.6,4.4,7.4].map(z=>m([[8.4,z-.2],[10.9,z-.2],[10.9,z+.2],[8.4,z+.2]])),IRON,{w:.5})]}
const screw=(x,z,k=1)=>[area(round([[x-.55*k,z+.5*k],[x-.95*k,z+2*k],[x-.7*k,z+3.4*k],[x,z+3.6*k],[x+.5*k,z+2.4*k],[x+.5*k,z+.5*k]],4),STEEL,{w:1}),area(round([[x+.55*k,z-.5*k],[x+.95*k,z-2*k],[x+.7*k,z-3.4*k],[x,z-3.6*k],[x-.5*k,z-2.4*k],[x-.5*k,z-.5*k]],4),DUSK,{w:1}),area([[x-1.1*k,z-.75*k],[x+1.1*k,z-.75*k],[x+1.1*k,z+.75*k],[x-1.1*k,z+.75*k]],IRON,{w:.9}),ring(x,z,.35*k,{f:'#8b949a',w:.7})]
/** The iron frame in which the screw slides up its well. */
const screwFrame=()=>[areas([square(12.1,-.9,12.6,7.4),square(15.1,-1.1,15.6,4.6)],IRON,{w:.7}),screw(13.9,2.5,.92)]
const sternPosts=()=>[area([[10.7,-1.2],[12.1,-1.2],[12.5,7.4],[10.4,8.8]],OAK,{w:1}),many([[[11.4,-1],[11.5,7.8]]],{w:.4,c:'#7a5a35'})]
const keelSide=()=>[area([[10.2,-1.35],[17.2,-1.3],...span(20,112.7,6).map(x=>[x,v.sink(x)]),[112.7,0],[111.8,-.42],[10.4,-1.85],[10,-1.6]],OAK),many([span(12,110,7).map(x=>[x,(v.sink(Math.max(17.3,x))??0)-.25])],{w:.5}),areas([[[106,-.5],[111.8,-.45],[117.5,6.9],[116.7,7.2],[111.4,.1],[106,-.05]]],IRON,{w:.5})]

/* ---- engine and boiler ---- */
const boiler=(k=1)=>[area([[41.2,3.6],[41.2,10.6],[41.6,10.9],[48.3,10.9],[48.7,10.6],[48.7,3.6],[48.3,3.3],[41.6,3.3]],STEEL,{w:1.2}),many([43.1,45,46.9].map(x=>[[x,3.3],[x,10.9]]),{w:.9,c:INK}),dots([41.5,42.9,43.3,44.8,45.2,46.7,47.1,48.4].flatMap(x=>span(3.8,10.6,.5).map(z=>[x,z])),{w:1.1,c:'#c7ccce'}),
  areas([square(41,4,41.35,6.4)],DARK,{w:.6}),ring(44.3,11.3,.55,{f:BRASS,w:.7}),box(43.9,10.9,44.7,11.4,IRON),line([[44.3,11.8],[44.3,12.6],[37.6,12.6],[37.6,11.4]],{w:2.6,c:'#b87333'}),box(41.6,2,43,3.4,IRON),box(46.8,2,48.2,3.4,IRON)]
/** Triple expansion: three cylinders, each wider than the one before. */
const engine=()=>{
  const out=[box(29.2,2.8,38,3.5,IRON),line([[13.9,2.5],[29.6,3.9],[38,4.6]],{w:5.4,c:INK}),line([[13.9,2.5],[29.6,3.9],[38,4.6]],{w:3.8,c:'#9aa0a3'}),areas([18.5,23,27.4].map(x=>{const z=2.5+(x-13.9)*.089;return square(x-.5,1.9,x+.5,z+.7)}),IRON,{w:.6})]
  for(const [x,r,h] of [[31,1.5,2.1],[33.9,1.15,1.9],[36.3,.8,1.7]]){const c=4.05+(x-31)*.09,a=x*2.1
    out.push(areas([[[x-r-.1,3.5],[x-r*.55,8.2],[x-r*.25,8.2],[x-r*.65,3.5]],[[x+r+.1,3.5],[x+r*.55,8.2],[x+r*.25,8.2],[x+r*.65,3.5]]],'#4d5559',{w:.6}),ring(x,c,.75,{f:'#7b8488',w:.7}),line([turn(x,c,.55,a),[x,6.6],[x,8.4]],{w:2.2,c:'#c7ccce'}),box(x-r,8.2,x+r,8.2+h,DUSK,{w:1}),box(x-r-.15,8.2+h,x+r+.15,8.45+h,IRON,{w:.6}),many(span(x-r+.3,x+r-.2,.42).map(q=>[[q,8.4],[q,8.1+h]]),{w:.5,c:'#5c6569'}),dots(span(x-r+.1,x+r-.1,.4).map(q=>[q,8.33+h]),{w:1.3,c:INK}))}
  return [...out,line([[32.5,10.4],[33.3,10.9],[34.4,10.9],[35.2,10.4],[35.9,10.7]],{w:2.2,c:'#b87333'}),box(29.2,5.4,30,7.6,'#5a7058',{w:.7}),ring(29.6,6.6,.32,{f:'#fff',w:.7})]
}
const ringPlan=(x,y,r,f)=>ring(x,y,r,{f,w:.9})
const enginePlan=()=>[box(29,-1.9,38,1.9,IRON,{o:.55}),line([[14,0],[29,0]],{w:4,c:'#9aa0a3'}),[[31,1.5],[33.9,1.15],[36.3,.8]].map(([x,r])=>[ring(x,0,r,{f:DUSK}),ring(x,0,r*.75,{w:.5}),dots(span(0,11,1).map(i=>turn(x,0,r*.88,i*Math.PI/6)),{w:1.1,c:INK})])]
const boilerPlan=()=>[box(41.2,-4.1,48.7,4.1,STEEL),many([43.1,45,46.9].map(x=>[[x,-4.1],[x,4.1]]),{w:.8}),ring(44.3,0,.6,{f:BRASS})]
const boilerCross=()=>[ring(0,6.7,4.1,{f:STEEL,w:1.4}),ring(0,6.7,3.75,{w:.6}),dots(span(0,35,1).map(i=>turn(0,6.7,3.92,i*Math.PI/18)),{w:1.2,c:'#c7ccce'}),both(s=>[ring(s*1.7,5.3,1.15,{f:'#33373a'}),ring(s*1.7,5.2,.75,{f:'#e07a32',w:.6}),dots(span(0,5,1).flatMap(i=>span(0,3,1).map(j=>[s*(.5+i*.5),7.4+j*.55])),{w:3,c:'#33373a'})]),ring(0,10,.4,{f:'#fff',w:.8}),both(s=>box(s*1.6,2,s*2.8,3.2,IRON))]
const engineCross=()=>[box(-2.3,2.4,2.3,3.5,IRON),both(s=>area([[s*2.1,3.5],[s*1.2,8.2],[s*.7,8.2],[s*1.3,3.5]],'#4d5559',{w:.7})),ring(0,4.2,.8,{f:'#7b8488'}),line([[0,4.4],[0,8.3]],{w:2.6,c:'#c7ccce'}),box(-1.5,8.2,1.5,10.3,DUSK),box(-1.7,10.3,1.7,10.6,IRON)]

/* ---- funnel, deckhouse, bridge ---- */
const FUNNEL=[40.3,42.7]
const funnel=o=>o.alt?[area([[41,27.75],[62.9,27.75],[62.9,30],[41,30]],BRASS,{w:1.2}),area([[59.2,27.75],[62.9,27.75],[62.9,30],[59.2,30]],BAND,{w:.8}),many([45,50,55].map(x=>[[x,27.75],[x,30]]),{w:.6}),box(40.3,21,42.7,25,BRASS),ring(41.5,25,.5,{f:IRON}),line([[42.6,25],[43.4,27.8]],{w:1.4,c:IRON})]:
  [area([[40.2,21],[42.8,21],[42.55,46.9],[40.3,46.9]],BRASS,{w:1.2}),area([[40.33,43],[42.6,43],[42.55,46.9],[40.3,46.9]],BAND,{w:.9}),many([25,31,37].map(z=>[[40.2,z],[42.75,z]]),{w:.6}),areas([square(40,24.9,43,25.4)],IRON,{w:.6}),line([[43.4,21],[43.4,39.8]],{w:2.6,c:STEEL}),ring(43.4,40,.35,{f:BRASS,w:.6}),box(43,30.6,43.8,31.8,BRASS,{w:.7})]
const house=()=>[box(46,21.2,57.8,27.4,'#e8dcbf',{w:1.2}),many(span(46.8,57.4,.8).map(x=>[[x,21.4],[x,27.2]]),{w:.35,c:'#a8895a'}),box(45.6,27.4,58.4,27.85,ELM),box(53.1,21.5,55.4,26.8,'#b98d5d',{w:.8}),box(53.5,24.2,55,26.3,'#cfe0e4',{w:.6}),box(48.2,23.8,50.4,26,'#cfe0e4',{w:.8}),many([[[49.3,23.8],[49.3,26]],[[48.2,24.9],[50.4,24.9]]],{w:.5}),dots([[55.1,23.8]],{w:2,c:INK})]
const houseLong=()=>[box(46,21.2,57.8,27.4,'#f0e6cb',{w:1}),box(45.6,27.4,58.4,27.85,ELM),areas([square(46,21.2,46.5,27.4),square(49.6,21.2,49.95,27.4),square(57.3,21.2,57.8,27.4)],CUT,{w:.7})]
const study=()=>[box(46.7,23.6,48.9,23.85,ELM),many([[[46.9,21.3],[46.9,23.6]],[[48.7,21.3],[48.7,23.6]]],{w:1.4,c:ELM}),ring(48,24.9,.28,{f:'#f7c55a',w:.6}),line([[48,23.9],[48,24.6]],{w:1}),areas([square(46.7,25.4,49.3,25.55)],ELM,{w:.4}),areas(span(46.8,48.9,.32).map((x,i)=>square(x,25.55,x+.25,26.1+noise(i)*.4)),'#8aa089',{w:.3})]
const chart=()=>[box(50.4,23.8,53,24.05,ELM),many([[[50.6,21.3],[50.6,23.8]],[[52.8,21.3],[52.8,23.8]]],{w:1.4,c:ELM}),areas([square(50.7,24.05,52.6,24.15)],'#fff',{w:.4}),areas([22,22.5,23].map(z=>square(50.7,z,52.7,z+.35)),'#c9a874',{w:.4}),ring(52.6,25.6,.4,{f:'#fff',w:.8}),ring(51.6,25.6,.4,{f:'#fff',w:.8}),box(53.6,21.4,55.8,26.8,'#b98d5d',{w:.7}),box(54,24.2,55.4,26.3,'#cfe0e4',{w:.5})]
const HALF=8.3
const houseCross=x=>[box(-HALF,poop(x),HALF,27.4,x>49.8?'#f0e6cb':'#e9e4d2',{w:1}),areas([square(-HALF,poop(x),-HALF+.5,27.4),square(HALF-.5,poop(x),HALF,27.4),square(-HALF-.5,27.4,HALF+.5,27.85)],CUT,{w:.8}),both(s=>box(s*HALF,24,s*(HALF-.5),26,'#cfe0e4',{w:.6}))]
const housePlan=()=>[box(46,-HALF,57.8,HALF,'#f0e6cb'),areas([square(46,-HALF,46.5,HALF),square(57.3,-HALF,57.8,HALF),square(46,-HALF,57.8,-HALF+.5),square(46,HALF-.5,57.8,HALF)],CUT,{w:.8})]
const bridge=()=>[areas([square(30,27.5,34.4,27.9)],ELM,{w:.8}),many([30.2,32.3,34.2].map(x=>[[x,27.9],[x,31.2]]).concat([[[30.2,31.2],[34.2,31.2]],[[30.2,29.6],[34.2,29.6]]]),{w:1.6,c:ELM}),many([30.4,34].map(x=>[[x,poop(x)],[x,27.5]]),{w:2,c:ELM}),stairs([28.6,poop(28.6)],[30.2,27.6],5,.8)]
/** Windmill for the dynamo. Its place is recorded, its size is not. */
const MILL=[72.4,0]
const vanes=(x,z,r,turned=.4)=>span(0,3,1).map(i=>{const a=turned+i*Math.PI/2,p=(t,k)=>{const q=turn(x,z,r*t,a);return [q[0]-Math.sin(a)*k,q[1]+Math.cos(a)*k]};return [line([[x,z],p(1,0)],{w:2,c:ELM}),area([p(.22,.1),p(.98,.1),p(.98,1.9),p(.22,1.5)],'#efe6d0',{w:.7}),many(span(.34,.9,.14).map(t=>[p(t,.1),p(t,1.8)]),{w:.4,c:'#8a7a5c'})]})
const mill=base=>[areas([[[70.4,base],[70.9,base],[72.2,37],[71.9,37]],[[74.4,base],[73.9,base],[72.6,37],[72.9,37]]],ELM,{w:.7}),many([.25,.5,.75].map(t=>[between([70.6,base],[72,37],t),between([74.2,base],[72.8,37],t+.2>1?1:t)]),{w:1.3,c:ELM}),line([[72.4,base],[72.4,37.4]],{w:2,c:IRON}),box(71.4,37,73.6,38,OAK),vanes(72.4,38.6,9),ring(72.4,38.6,.6,{f:IRON})]

/* ---- boats ---- */
const bigBoat=()=>[area(round([[66,27.6],[66.4,25],[69,23.7],[80,23.4],[89,24],[93.6,26],[95.6,28.4]],5).concat([[84,27.7],[72,27.4]]),'#f3efe2',{w:1.3}),many([.25,.5,.75].map(t=>span(67,93,2).map(x=>[x,23.7+Math.max(0,(x-84)*.12)*(1+t)+t*3.6+Math.max(0,68-x)*.4])),{w:.5,c:'#a89a80'}),area([[70,27.5],[92,28],[91,28.6],[71,28.1]],'#c9a874',{w:.7}),line([[66,27.6],[80,27.6],[95.6,28.4]],{w:2,c:ELM})]
const gallows=()=>[72.9,88.5].map(x=>[box(x-.35,deck(x),x+.35,24.6,OAK),areas([square(x-.7,23.2,x+.7,23.7)],ELM,{w:.6})])
const sealBoat=(x,z,l=20)=>[area(round([[x,z+2.4],[x+1.2,z+.5],[x+4,z],[x+l-4,z],[x+l-1.2,z+.5],[x+l,z+2.4]],5).concat([[x+l*.6,z+1.9],[x+l*.4,z+1.9]]),'#f3efe2',{w:1.1}),many([.5,1,1.5].map(k=>[[x+1,z+k+.5],[x+l*.3,z+k],[x+l*.7,z+k],[x+l-1,z+k+.5]]),{w:.45,c:'#a89a80'})]
const davits=(x,z,l=20)=>[.18,.82].map(t=>{const p=x+l*t;return [line(round([[p,z-5.4],[p,z+3.6],[p+.5,z+4.7],[p+1.4,z+4.6]],4),{w:2.6,c:IRON}),rope([p+1.4,z+4.5],[p+1.2,z+1.8],.9),block(p+1.35,z+3.7,.35),block(p+1.25,z+2.3,.35)]})

/* ---- rig ---- */
const EYES={mizzen:[27,28.3,34.2,34.9],main:[47.8,50.2,52.8,55.1,60.3],fore:[82.5,85,87.6,90.1,95]}
const shrouds=k=>{const m=rigged[k],head=[m.x-.1,m.tree],eyes=EYES[k],z=railAt,step=(e,h)=>e+(head[0]-e)*(h-z(e))/(head[1]-z(e)),rows=span(z(eyes[0])+3,m.tree-3,1.3)
  return part(k+'Shrouds',eyes.map(e=>[rope([e,z(e)+1.9],head,1.5),many([-.18,0,.18].map(q=>[[e+q,z(e)+.3],[e+q,z(e)+1.8]]),{w:.6,c:ROPE}),ring(e,z(e)+.35,.34,{f:'#4a3828',w:.6}),ring(e,z(e)+1.85,.34,{f:'#4a3828',w:.6})]),many(rows.map(h=>[[step(eyes[0],h),h],[step(eyes.at(-2),h),h]]),{w:.6,c:ROPE}))}
const FORESTAY=[[94.2,68.6],[121.6,29]],HEADSTAY=[[94.2,78.6],[136,29.8]],TIP=[153.6,34.7]
const stays=()=>[rope([59.9,119],TIP,1.1),rope([59.9,107.8],TIP,1.2),rope(...FORESTAY,1.8),rope(...HEADSTAY,1.4),rope([59.2,118.6],[32.6,96.4],.9),rope([59.2,107.4],[32.6,96.6],.9),rope([94,73.5],[59.9,82.3],1.1),
  // The martingale below the bowsprit.
  pole([138,30.4],[140.6,20.2],7,5),rope(TIP,[140.6,20.6],1.1),rope([140.4,20.9],[119,20.3],1.1),rope([140,23],[117.6,23.6],.8),rope([137.8,30],[123.8,16.6],1.2),
  many([[[59.9,107.8],[47,railAt(47)]],[[59.9,119],[45.4,railAt(45.4)]],[[94,88],[80.5,railAt(80.5)]]],{w:.7,c:ROPE})]
/** Gaffs and booms with their gear, the gaffs hoisted or lowered on the boom. */
const booms=o=>['mizzen','main','fore'].map(k=>{
  const s=boomSails[k],m=rigged[k],gaff=v.spars[k+'Gaff'],b=s.boom,down=o.alt,end=b[1],near=b[0],u=[(end[0]-near[0])/v.spars[k+'Boom'].feet,(end[1]-near[1])/v.spars[k+'Boom'].feet]
  const g=down?[[near[0],near[1]+2.1],[near[0]+u[0]*gaff.feet,near[1]+2.1+u[1]*gaff.feet]]:[s.throat,s.peak],on=t=>between(g[0],g[1],t)
  const peaks=[[.88,75.3],[.68,72.6],[.48,69.8]].map(([t,z],i)=>[on(t),[m.x-.5,z+(k==='main'?7:0)-i*.4]])
  return [part('boom',pole(near,end,v.spars[k+'Boom'].thick,v.spars[k+'Boom'].thick*.75,SPAR)),down?part(k+'Furled',area(round([[near[0],near[1]+.4],[near[0],near[1]+2.6],...span(.15,.95,.16).map((t,i)=>[near[0]+u[0]*gaff.feet*t,near[1]+u[1]*gaff.feet*t+2.5-(i%2)*.35]),[end[0]+2,end[1]+.6],...[.75,.5,.25].map(t=>[near[0]+(end[0]-near[0])*t,near[1]+(end[1]-near[1])*t+.45])],3),'#efe6d0',{w:1}),many(span(.06,.92,.09).map(t=>{const x=near[0]+(end[0]-near[0])*t,z=near[1]+(end[1]-near[1])*t;return [[x,z-.4],[x+.2,z+2.5]]}),{w:1,c:ROPE})):'',
    part('gaff',pole(g[0],g[1],gaff.thick,gaff.thick*.7,SPAR)),
    part('lines',peaks.map(([a,q],i)=>[many([[a,q],[[a[0],a[1]-.35],[q[0],q[1]-.7]]],{w:.7,c:ROPE}),block(...a,.42),block(...q,.42)]),rope([m.x+.6,75],[m.x+1,railAt(m.x)+1],.6),rope([end[0]*.92+near[0]*.08,end[1]],[m.x-.3,m.tree-2],.6),
      [0,.5].map(q=>rope([near[0]+(end[0]-near[0])*.72+q,near[1]+(end[1]-near[1])*.72-.3],[Math.max(near[0]+(end[0]-near[0])*.68,3)+q,railAt(Math.max(near[0]+(end[0]-near[0])*.68,3))+.3],.8)),block(near[0]+(end[0]-near[0])*.72,near[1]+(end[1]-near[1])*.72-.7,.5),down?rope(g[1],[g[1][0]-.4,g[1][1]-2],.8):'')]})
const crow=()=>part('crowsNest',area([[57.3,116.2],[60.1,116.2],[59.8,110.2],[57.7,110.2]],'#c9a874',{w:1.1}),many([58,58.7,59.4].map(x=>[[x,116.1],[x-(x-58.7)*.15,110.3]]),{w:.5,c:'#7a5a35'}),areas([square(57.25,115.5,60.1,115.9),square(57.6,110.7,59.9,111.1)],IRON,{w:.5}))
const slope=.2915,sprit={x:111,z:22.4,slope}
const sails=(R,key)=>[
  ...['mizzen','main','fore'].map(k=>{const s=boomSails[k];return [s.topsail?part(k+'Topsail',R.triangle(key+k+'t',...s.topsail)):'',part(k+'Sail',R.cloth(key+k,[s.peak,s.throat,s.tack,s.clew],{bulge:.7,seam:2.4,reefs:0}),many([.3,.44,.58].map(t=>[between(s.clew,s.peak,t*.62),between(s.tack,s.throat,t)]),{w:1.2,c:'#cdbf9f'}))]}),
  ...Object.entries(v.staySails).map(([id,[a,b,c]])=>part(id,R.triangle(key+id,a,c,b),many(span(.03,.97,.045).map(t=>{const p=between(a,c,t);return [[p[0]-.1,p[1]-.25],[p[0]+.35,p[1]+.25]]}),{w:.6,c:ROPE})))]
/** Merchant flag of Norway. */
const flag=([x,z],l,lean=.12)=>{const h=l*.72,p=(a,b)=>[x-l*a,z-l*lean*a-h*b+Math.sin(a*5)*.35],at=(a0,a1,b0,b1)=>[...span(a0,a1,(a1-a0)/8).map(a=>p(a,b0)),...span(a0,a1,(a1-a0)/8).reverse().map(a=>p(a,b1))];return [area(at(0,1,0,1),'#ba2f36',{w:.9}),areas([at(6/22,10/22,0,1),at(0,1,6/16,10/16)],'#fbf8f0',{w:0,c:'none'}),areas([at(7/22,9/22,0,1),at(0,1,7/16,9/16)],'#28406f',{w:0,c:'none'}),line(at(0,1,0,1),{w:.9,close:true})]}

/* ---- ice ---- */
const iceSide=()=>{const top=span(-26,166,3).map((x,i)=>[x,13.9+noise(i+4)*1.3+(x<-4||x>131?noise(i*7)*4.6:0)]);return part('ice',area([...top,[166,7.5],...span(-20,160,9).reverse().map((x,i)=>[x,6.4+noise(i+50)*2.2]),[-26,7.5]],ICE,{w:1.1,o:.9}),many(span(2,60,1).map(i=>{const x=-24+i*3.1,z=9+noise(i)*4;return [[x,z],[x+1.6+noise(i+9)*3,z+noise(i+2)*1.1-.4]]}),{w:.6,c:'#8fb3c2'}))}
const iceCross=(q,{x})=>{const c=v.section(x),half=z=>halfAt(c,z);return both(s=>[
  area([[s*(half(13.2)+.3),13.2],[s*(half(13.6)+1.6),16.4],[s*(half(13.6)+4.4),17.6],[s*26,15.6],[s*30,15],[s*30,6.4],[s*(half(6)+7),6.2],...[7,8.5,10,11.5].map(z=>[s*(half(z)+.35),z])],ICE,{w:1.1}),area([[s*(half(6)+6.4),5.9],[s*(half(3)+2.2),1.6],[s*(half(-.2)+1.5),-1.6],[s*(half(-.2)+6),-3.4],[s*26,2.4],[s*29,5.6]],'#d3e4ea',{w:1}),many([[[s*24,14],[s*20.4,10.6]],[[s*27,12],[s*23,8.6]]],{w:.7,c:'#8fb3c2'}),
  line([[s*28.5,10.5],[s*22.4,10.5]],{w:3,c:RED}),area([[s*22.6,11.5],[s*20.6,10.5],[s*22.6,9.5]],RED,{w:0})])}

/* ---- inside ---- */
const L='lowerDeck',C='cabinDeck'
const room=(id,d,x0,x1,y0,y1,kind,name,more)=>({id,deck:d,x0,x1,y0,y1,kind,name,...more})
const bunk=(x0,x1,z)=>[box(x0,z,x1,z+.5,ELM,{w:.7}),area(round([[x0+.1,z+.5],[x0+.1,z+1.1],[x1-.9,z+.95],[x1-.1,z+1.2],[x1-.1,z+.5]],3),'#efe6d0',{w:.7}),box(x1-1.3,z+.75,x1-.2,z+1.25,'#fff',{w:.5})]
const BOOKS=['#8aa089','#a8452f','#c9a874','#5d7a93']
const books=(x0,x1,z)=>[box(x0,z-.12,x1,z,ELM,{w:.4}),BOOKS.map((f,k)=>areas(span(x0+.05,x1-.25,.26).filter((_,i)=>i%4===k).map((x,i)=>square(x,z,x+.21,z+.62+noise(i+k*9)*.3)),f,{w:.25}))]
/** Two iron tanks one behind the other, for petroleum. */
const tank=(x0,x1,z,h)=>[box(x0,z,x1,z+h,'#7b8488',{w:1}),many([[[x0,z+h*.5],[x1,z+h*.5]],[[(x0+x1)/2,z],[(x0+x1)/2,z+h]]],{w:.6}),dots(span(x0+.3,x1-.2,.45).flatMap(x=>[[x,z+.2],[x,z+h-.2]]),{w:1,c:'#d8d4c8'}),box((x0+x1)/2-.5,z+h,(x0+x1)/2+.5,z+h+.3,IRON,{w:.6})]
const crates=(x0,x1,f,c)=>span(x0+.2,x1-2.4,2.5).flatMap((x,i)=>span(0,Math.max(0,Math.floor((c(x+1)-Math.max(f(x),f(x+2.3))-2.6)/1.35)),1).filter(k=>k<4).map(k=>{const z=Math.max(f(x),f(x+2.3))+k*1.35,tin=(i+k)%3===0;return [box(x,z,x+2.35,z+1.28,tin?'#c4cccf':'#c9a874',{w:.7}),many(tin?[[[x+.8,z],[x+.8,z+1.28]],[[x+1.6,z],[x+1.6,z+1.28]]]:[[[x,z+.64],[x+2.35,z+.64]],[[x+.3,z],[x+.3,z+1.28]],[[x+2.05,z],[x+2.05,z+1.28]]],{w:.4})]}))
const kinds={
  bunks:{fill:'#dfe5ea',long:(x0,x1,f,c)=>[bunk(x0+.3,x0+6.2,f(x0)+1),bunk(x0+.3,x0+6.2,f(x0)+4.1),books(x0+6.6,x1-.4,f(x0)+5),box(x0+6.6,f(x0),x1-.5,f(x0)+1.3,OAK,{w:.7})],
    cross:(y0,y1,z,c,s,w)=>[1,4.1].map(k=>{const e=w(z+k)-.2;return [box(s*(e-2.6),z+k,s*e,z+k+.5,ELM,{w:.7}),box(s*(e-2.6),z+k+.5,s*e,z+k+1.1,'#efe6d0',{w:.6})]}),
    plan:(x0,x1,y0,y1,s,p)=>{const e=x=>lineAt(p,x)-1.5;return [area([[x0+.6,s*(e(x0+.6)-2.4)],[x0+6.3,s*(e(x0+6.3)-2.4)],[x0+6.3,s*e(x0+6.3)],[x0+.6,s*e(x0+.6)]],'#efe6d0',{w:.8}),area([[x0+6.6,s*4.8],[x1-.2,s*4.8],[x1-.2,s*e(x1)],[x0+6.6,s*e(x0+6.6)]],'#efe6d0',{w:.8}),dots(span(x0+1,x1-.4,.7).flatMap((x,i)=>[1,1.7].map(k=>[x,s*(e(x)-k)])),{w:1.2,c:'#8a7a5c'})]}},
  berth:{fill:'#dfe5ea',long:(x0,x1,f)=>[bunk(x0+.2,x1-.2,f(x0)+1.6),box(x0+.3,f(x0)+.1,x1-.4,f(x0)+1.5,OAK,{w:.7}),many([(x0*2+x1)/3,(x0+x1*2)/3].map(x=>[[x,f(x0)+.1],[x,f(x0)+1.5]]),{w:.6}),books(x0+.5,x1-.5,f(x0)+4.6),line([[x1-1.2,f(x0)+5.4],[x1-1.2,f(x0)+4]],{w:1.4,c:'#5b4a3c'})],
    cross:(y0,y1,z,c,s,w)=>{const e=w(z+1.8)-.2;return [box(s*(e-2.6),z,s*e,z+2.1,OAK,{w:.7}),box(s*(e-2.6),z+2.1,s*e,z+2.8,'#efe6d0',{w:.7}),box(s*(y0+.4),z+2.6,s*(y0+2),z+2.8,ELM,{w:.6})]},
    plan:(x0,x1,y0,y1,s,p)=>{const e=x=>lineAt(p,x)-1.5;return [area([[x0+.3,s*(e(x0)-2.4)],[x1-.3,s*(e(x1)-2.4)],[x1-.3,s*e(x1)],[x0+.3,s*e(x0)]],'#efe6d0',{w:.8}),dots(span(x0+.8,x1-.6,.7).flatMap(x=>[.7,1.6].map(k=>[x,s*(e(x)-k)])),{w:1.2,c:'#8a7a5c'}),area([[x1-1.6,s*(e(x1)-2.3)],[x1-.4,s*(e(x1)-2.3)],[x1-.4,s*(e(x1)-.2)],[x1-1.6,s*(e(x1-1.6)-.2)]],'#fff',{w:.6}),box(x0+.3,s*(Math.abs(y0)+.5),x0+2,s*(Math.abs(y0)+2.6),'#b98d5d',{w:.7})]}},
  saloon:{fill:'#dfe6d2',long:(x0,x1,f,c)=>{const z=f(30);return [many(span(x0+.8,x1-.6,1.9).flatMap(x=>[[[x,z+.4],[x+1.5,z+.4],[x+1.5,z+2.6],[x,z+2.6],[x,z+.4]],[[x,z+3],[x+1.5,z+3],[x+1.5,c(x)-.5],[x,c(x)-.5],[x,z+3]]]),{w:.45,c:'#8fa083'}),box(31.9,z+2.2,35.2,z+2.45,ELM),many([[[33.5,z],[33.5,z+2.2]]],{w:3,c:ELM}),line([[33.5,c(33)],[33.5,c(33)-.9]],{w:.7}),ring(33.5,c(33)-1.2,.34,{f:'#f7e08a',w:.8}),area([[35.7,z],[37.4,z],[37.4,z+3.2],[37,z+3.2],[36.8,z+1.6],[35.7,z+1.5]],'#a8452f',{w:.8}),box(28.4,z,30.4,z+3.4,'#8c5a2b',{w:.9}),areas(span(28.6,30.1,.2).map(x=>square(x,z+2.3,x+.12,z+3)),'#c9a874',{w:.25}),box(24.6,z,26,z+3.2,IRON,{w:.8}),box(24.9,z+.7,25.7,z+1.5,'#e07a32',{w:.5})]},
    cross:(y0,y1,z,c,s)=>s<0?'':[box(-5,z+2.2,5,z+2.45,ELM,{w:.8}),many([[[-3.4,z],[-3.4,z+2.2]],[[3.4,z],[3.4,z+2.2]]],{w:2.4,c:ELM}),line([[0,c],[0,c-.9]],{w:.7}),ring(0,c-1.2,.34,{f:'#f7e08a',w:.8})],
    plan:(x0,x1,y0,y1,s)=>s<0?'':[box(32.1,-5,35,5,ELM),many([[[33.5,-5],[33.5,5]]],{w:.5}),box(35.9,-4.2,37.5,4.2,'#a8452f'),dots(span(-3.8,3.8,.6).map(y=>[36.7,y]),{w:1.4,c:'#5c2a1e'}),area([...span(0,8,1).map(i=>turn(32,0,2.1,Math.PI/2+i*Math.PI/8)),[32,-1.2],[32,1.2]],'#a8452f',{w:.8})]},
  kitchen:{fill:'#eed8bb',long:(x0,x1,f)=>{const z=f(40);return [box(38.4,z,41.2,z+3,IRON),box(38.9,z+.8,39.8,z+1.8,'#e07a32',{w:.6}),area(round([[39.2,z+3],[39.3,z+3.8],[40.6,z+3.8],[40.7,z+3]],3),'#b87333',{w:.7}),books(41.6,42.9,z+4.4),dots([[41.9,z+3.8],[42.4,z+3.6]],{w:4,c:STEEL})]},
    cross:(y0,y1,z,c,s)=>s<0?'':[box(-2,z,2,z+3,IRON),both(q=>box(q*.4,z+.8,q*1.4,z+1.8,q>0?'#e07a32':'#5a5f62',{w:.6})),area(round([[-.7,z+3],[-.8,z+3.8],[.7,z+3.8],[.7,z+3]],3),'#b87333',{w:.8})],
    plan:(x0,x1,y0,y1,s)=>s<0?'':[box(38.6,-2.4,41,2.4,IRON),both(q=>ring(39.3,q*3.35,.7,{f:'#b87333'})),ring(39.8,1.1,.55,{f:'#5a5f62'}),ring(39.8,-1.1,.55,{f:'#5a5f62'})]},
  bunker:{fill:'#8d8882',long:()=>'',cross:(y0,y1,z,c,s,w)=>span(0,90,1).map(i=>{const q=z+.3+noise(i+57)*(c-z)*.75,y=y0+.4+noise(i+s*3)*Math.max(.3,w(q)-y0-.6);return ring(s*y,q,.33,{f:'#3a3836',w:.3})}),plan:(x0,x1,y0,y1,s,p)=>span(0,150,1).map(i=>{const x=x0+.4+noise(i)*(x1-x0-.8),e=lineAt(p,x)-1.8;return ring(x,s*(Math.abs(y0)+.4+noise(i+31)*(e-Math.abs(y0)-.4)),.33,{f:'#3a3836',w:.3})})},
  tanks:{fill:'#dcd9cd',long:(x0,x1,f,c)=>span(x0+.6,x1-6,7.2).map((x,i)=>x<masts.main+2&&x>masts.main-7?'':tank(x,x+6.2,f(x)+2.4,Math.min(3.9,c(x)-f(x)-2.9))),cross:(y0,y1,z,c,s,w)=>{const e=Math.min(7.4,w(z+1.6)-.4);return e<2.4?'':[box(s*1.1,z+.9,s*e,Math.min(c-.7,z+4.9),'#7b8488',{w:1}),dots(span(1.4,e-.2,.5).flatMap(y=>[[s*y,z+1.1],[s*y,Math.min(c-.9,z+4.7)]]),{w:1,c:'#d8d4c8'})]},
    plan:(x0,x1,y0,y1,s,p)=>span(x0+.6,x1-6,7.2).map(x=>{const e=Math.min(8,lineAt(p,x+3)-2.4,lineAt(p,x+6)-1.8);return e<3||Math.abs(x+3-masts.main)<4?'':[box(x,s*1.4,x+6.2,s*e,'#7b8488'),dots(span(x+.4,x+6,.7).flatMap(a=>[[a,s*1.7],[a,s*(e-.3)]]),{w:1.2,c:'#d8d4c8'}),ring(x+3.1,s*(e+1.4)/2,.55,{f:IRON})]})},
  crates:{fill:'#e8e2c4',long:(x0,x1,f,c)=>crates(x0,x1,f,c),cross:(y0,y1,z,c,s,w)=>span(0,3,1).flatMap(k=>span(1.2,w(z+k*1.35+.2)-2.6,2.5).filter(()=>z+k*1.35+1.5<c-1).map((y,i)=>box(s*y,z+k*1.35,s*(y+2.35),z+k*1.35+1.28,(i+k)%3?'#c9a874':'#c4cccf',{w:.7}))),
    plan:(x0,x1,y0,y1,s,p)=>span(x0+.4,x1-2.4,2.6).flatMap((x,i)=>span(5,13,2.5).filter(y=>y+3.6<Math.min(lineAt(p,x),lineAt(p,x+2.4))).map((y,k)=>box(x,s*y,x+2.4,s*(y+2.3),(i+k)%3?'#c9a874':'#c4cccf',{w:.7})))},
  works:{fill:'#ece3cc',long:(x0,x1,f)=>[ring(56.2,f(56)+1.5,1.05,{f:'#4d5559'}),ring(56.2,f(56)+1.5,.5,{f:'#b87333'}),box(54.6,f(56),57.8,f(56)+.45,IRON),line([[57.1,f(56)+2],[57.6,f(56)+6.4]],{w:.8,c:'#a8452f'}),box(52,f(52)+2.6,54.2,f(52)+2.8,ELM),many([[[52.2,f(52)],[52.2,f(52)+2.6]],[[54,f(52)],[54,f(52)+2.6]]],{w:1.4,c:ELM})],cross:(y0,y1,z,c,s)=>s<0?'':[ring(3.4,z+1.5,1.05,{f:'#4d5559'}),box(2,z,4.8,z+.45,IRON)],plan:(x0,x1,y0,y1,s)=>s<0?'':[box(54.6,1.9,57.8,4.9,'#4d5559'),ring(56.2,3.4,.8,{f:'#b87333'}),box(51.8,-8,54.4,-3,'#b98d5d')]},
  engineRoom:{fill:'#dfe0da',long:()=>'',cross:()=>'',plan:()=>''}}
/** Stanchions and diagonal stays that hold the sides against the ice, as in the two sections of plate II. */
function braces(x,o,{shell,wide}){
  const out=[],tie=(a,b)=>[bar(a,b,.55,'#d2a86c',{w:.8}),dots([between(a,b,.08),between(a,b,.92)],{w:1.8,c:INK})]
  both(s=>{
    const m=l=>l.map(([y,z])=>[s*y,z])
    if(x>=51.3&&x<=112){
      const top=deck(x)-1.35,mid=lower(x)-1.2,low=lineAt(v.floor,x),k=Math.min(7,wide(mid)*.5),a=Math.min(wide(top)-5,8.6)
      out.push(line(m([[k,lower(x)],[k,top]]),{w:5,c:INK}),line(m([[k,lower(x)],[k,top]]),{w:3.6,c:'#cba06a'}),areas([square(s*(k-.22),top-1.6,s*(k+.22),top),square(s*(k-.22),lower(x),s*(k+.22),lower(x)+1.4)],IRON,{w:.4}))
      if(a>2){const z=lower(x)+2.7,e=wide(z);out.push(tie(...m([[a,top],[e-.1,z]])))}
      const b=wide(low+2.9);if(b>k+1)out.push(tie(...m([[k+.1,mid-.1],[b-.1,low+2.9]])))
    }else if(x>17&&x<51.2){
      const top=poop(x)-1.2,floor=cabin(x)-1.25,a=wide(top)*.62,e=wide(16)
      out.push(tie(...m([[a,top],[e-.1,16]])))
      const f=wide(9),g=wide(5.6);if(f>7)out.push(tie(...m([[f*.78,floor],[f-.1,9]])));if(g>5.6)out.push(tie(...m([[4.5,floor],[g-.1,5.6]])))
    }
  })
  return out
}
const fix=(id,x,near,q)=>({id,at:x,near,x,...q})
export const spec={
  name:'Fram',without:['capstan','capstanTop','side','shrouds','pump','wheel','anchor','top','binnacle','lantern'],length:125,breadth:36,midship:63,water:13.6,reach:[6,117],stations:v.stations,waleFrom:2,
  box:{back:-9,front:131,top:34,high:134,head:190,left:300,end:34,cut:36},keel:[17.2,112.7,.45],keelSide,sink:v.sink,deadwood:[...v.post,[16.8,4.8],[18,3.4],[27,2.2],[40,1.2],[40,v.sink(40)]],stem:v.stem,post:v.post,stemThick:4,transoms:false,
  outline,rail:railAt,section:v.section,floor:v.floor,keelson:v.keelson,keelsonDeep:1.25,thick:z=>2.35-1.45*Math.min(1,Math.max(0,(z-17.6)/1.2)),
  rows:{bottom:20},bottomTop:x=>skinTop(x)-2.6,sheer:railAt,
  wales:[{low:x=>skinTop(x)-2.7,high:skinTop,planks:4,flat:true,f:()=>BAND}],
  colours:()=>({wood:GREY,bottom:'ice',seam:'#a9a698',upperSeam:'#a9a698'}),
  mouldings:()=>[{z:by(v.sheer,0),w:2.4,c:'#8b8779',gold:false},{z:by(v.bulwark,0),w:3.4,c:'#5a4632',gold:false},{z:x=>railAt(x)-.12,w:3.6,c:'#5a4632',gold:false}],
  decks:[
    {id:L,line:v.lowerDeck,from:51.2,to:115.6,beam:.95,plank:.25,beams:v.beams,wide:.45},{id:C,line:v.cabinDeck,from:15.2,to:50.8,beam:.9,plank:.35,step:4.2,f:'#eee3c6'},
    {id:'mainDeck',line:v.mainDeck,from:50.2,to:123.4,beam:1,plank:.33,beams:[...v.beams,109.6,114],wide:.45,high:.6},{id:'poopDeck',line:v.poopDeck,from:.5,to:62.7,beam:.85,plank:.33,step:4.6,high:.8,f:'#f0ddb8'},
    {id:'forecastle',line:v.forecastle,from:109.4,to:126,beam:.7,plank:.25,step:4.4,light:true}],
  hatches:[{decks:['mainDeck'],x0:66.8,x1:78,h:4.1,kind:'grate',id:'mainHatch'},{decks:[L],x0:67.4,x1:77.6,h:3.6,kind:'grate',id:'mainHatch'},{decks:['mainDeck'],x0:97,x1:102.1,h:2.6,kind:'grate',id:'foreHatch'},{decks:[L],x0:97,x1:102.1,h:2.4,kind:'grate',id:'foreHatch'}],
  kinds,
  rooms:[
    room('engineRoom','floor',17.4,50.4,undefined,undefined,'engineRoom',undefined,{top:C}),
    room('underHold','floor',51.4,92.4,undefined,undefined,'tanks','Under-hold',{top:L,size:14}),room('underForeHold','floor',92.7,109.4,undefined,undefined,'crates',undefined,{top:L}),
    room('dynamoRoom',L,51.4,62,undefined,undefined,'works','Dynamo',{top:'mainDeck',at:-9.6}),room('mainHold',L,62.2,92.4,undefined,undefined,'crates','Main hold',{top:'mainDeck',size:13,at:-6}),room('foreHold',L,92.7,112,undefined,undefined,'crates','Fore-hold',{top:'mainDeck',at:4.6}),
    room('fourBerths',C,15.3,23.9,1.5,99,'bunks',['Four','berths'],{both:true,at:3.2}),
    room('blessing',C,24.1,30.5,6,99,'berth','Blessing',{size:12}),room('sverdrup',C,30.7,37.5,7.4,99,'berth','Sverdrup',{size:12}),
    room('hansen',C,24.1,30.5,-99,-6,'berth','Scott-Hansen',{size:12}),room('nansen',C,30.7,37.5,-99,-7.4,'berth','Nansen',{size:12}),
    room('saloon',C,24.1,37.6,-5.7,5.7,'saloon','Saloon',{at:-3.6}),room('galley',C,38,43.1,-4.6,4.6,'kitchen','Galley',{at:0,size:12}),
    room('coal',C,38,49.6,8.6,99,'bunker','Coal',{both:true,size:13})],
  batteries:[],
  fixtures:[
    fix('sternPosts',14.2,0,{cross:()=>'',plan:false,long:sternPosts}),
    fix('rudderWell',6.6,1.9,{deck:C,long:()=>[area([[4.6,13.1],[6,11.4],[7.1,11.1],[8.7,10],[8.7,22.4],[4.6,22.8]],'#dfe7ea',{w:1,o:.55}),areas([[[3.9,14.1],[4.6,13.1],[4.6,23],[3.9,23.1]],[[8.7,10],[10.3,8.9],[10.3,22.4],[8.7,22.6]]],CUT,{w:.8}),bar([9.6,8],[9.6,24.6],1,ELM)],cross:(q,{x})=>[box(-1.1,9,1.1,poop(x),'#dfe7ea',{w:.8}),both(s=>box(s*1.1,9.4,s*2.3,poop(x),CUT))],plan:()=>[box(4.2,-1.1,8.6,1.1,'#dfe7ea'),box(8.6,-1.1,10.2,1.1,CUT),ringPlan(9.4,0,.55,ELM),both(s=>box(4.2,s*1.1,15,s*2.3,'#b98d5d'))]}),
    fix('screwWell',12.6,2.1,{deck:C,long:()=>[area([[10.4,8.8],[12.5,7.4],[14.2,5.9],[14.2,22.2],[10.4,22.4]],'#dfe7ea',{w:1,o:.55}),areas([[[14.2,5.9],[15.4,4.9],[15.4,22.1],[14.2,22.2]]],CUT,{w:.8}),many([[[10.7,8],[10.7,22.6]],[[13.9,6],[13.9,22.6]]],{w:1.4,c:IRON}),line([[12.3,6.4],[12.3,24]],{w:.8,c:ROPE,dash:'5 4'})],cross:(q,{x})=>[box(-1.1,5,1.1,poop(x),'#dfe7ea',{w:.8}),both(s=>box(s*1.1,6.4,s*2.3,poop(x),CUT))],plan:()=>[box(10.2,-1.1,13.6,1.1,'#dfe7ea'),both(s=>many([[[10.4,s*.8],[13.4,s*.8]]],{w:1.2,c:IRON}))]}),
    fix('screw',14,1,{long:screwFrame,cross:()=>[area(round([[.5,2],[2.1,1.2],[3.5,2],[3.4,3],[2,3.4],[.5,3]],4),STEEL),area(round([[-.5,3],[-2.1,3.8],[-3.5,3],[-3.4,2],[-2,1.6],[-.5,2]],4),DUSK),ring(0,2.5,.8,{f:IRON})],plan:false}),
    fix('engine',33.6,4.8,{deck:'floor',long:engine,cross:engineCross,plan:enginePlan}),fix('boiler',45,3.8,{deck:'floor',long:boiler,cross:boilerCross,plan:boilerPlan}),
    fix('engineLadder',21.6,2.4,{deck:C,long:()=>[stairs([26.8,2.8],[24.2,13.2],9),stairs([20.8,13.4],[25.4,21.4],7)],cross:(q,{x})=>many(span(3.6,20.6,1.1).map(z=>[[-1,z],[1,z]]).concat([[[-1,3],[-1,21]],[[1,3],[1,21]]]),{w:1.6,c:'#7a5a35'}),plan:()=>[box(20.8,-1.9,24,1.9,'#c9a874'),many(span(21.2,23.8,.5).map(x=>[[x,-1.7],[x,1.7]]),{w:1.4,c:ELM})]}),
    {id:'skylight',kind:'skylight',x:26,l:3.8,deck:'poopDeck'},
    fix('companions',47.4,2.8,{deck:C,long:()=>stairs([44.4,13.4],[49.2,21.2],8),cross:(q,{x,wide})=>both(s=>[many(span(0,7,1).map(i=>{const z=13.4+i*1.05;return [[s*5.1,z],[s*7.7,z]]}),{w:2,c:'#7a5a35'}),many([5,7.8].map(y=>[[s*y,13.4],[s*y,20.6]]),{w:1.6,c:'#7a5a35'})]),plan:()=>both(s=>[box(43.4,s*4.9,49.8,s*7.8,'#e3cfa0'),many(span(44.9,49.7,.6).map(x=>[[x,s*5],[x,s*7.7]]),{w:1.6,c:ELM})])}),
    fix('deckhouse',52,5.7,{deck:'poopDeck',long:houseLong,cross:(q,{x})=>houseCross(x),plan:housePlan}),
    fix('study',48,1.6,{deck:'poopDeck',long:study,cross:(q,{x})=>[box(-6.6,23.6,-2.6,23.85,ELM),many([[[-6.2,21.4],[-6.2,23.6]],[[-3,21.4],[-3,23.6]]],{w:1.4,c:ELM})],plan:()=>[box(46.6,-HALF+.6,49.6,HALF-.6,'#e4ead9'),box(46.7,-6.6,48.7,-2.6,'#b98d5d'),both(s=>box(46.6,s*4.9,49.6,s*7.8,'#e3cfa0')),both(s=>many(span(46.9,49.4,.6).map(x=>[[x,s*5],[x,s*7.7]]),{w:1.4,c:ELM}))]}),
    fix('chartRoom',53,3.1,{deck:'poopDeck',long:chart,cross:(q,{x})=>[box(-4,23.8,.6,24.05,ELM),many([[[-3.6,21.4],[-3.6,23.8]],[[.2,21.4],[.2,23.8]]],{w:1.4,c:ELM}),both(s=>ring(s*5.6,25.2,.45,{f:'#fff',w:.8}))],plan:()=>[box(49.9,-HALF+.6,57.2,HALF-.6,'#e9e4d2'),box(50.2,-4.4,53,2.4,'#b98d5d'),box(50.6,-3.4,52.6,1.4,'#fff',{w:.6}),box(54.9,4.9,57.1,7.7,'#e3cfa0'),many(span(5.2,7.6,.5).map(y=>[[55,y],[57,y]]),{w:1.4,c:ELM})]}),
    fix('holdLadder',56,1.2,{deck:'mainDeck',long:()=>[many(span(9.8,20.6,.95).map(z=>[[55.1,z],[56.8,z]]).concat([[[55,9.4],[55,21]],[[56.9,9.4],[56.9,21]]]),{w:1.7,c:'#7a5a35'})],cross:()=>many(span(9.8,20.6,.95).map(z=>[[5.4,z],[7.2,z]]).concat([[[5.3,9.4],[5.3,21]],[[7.3,9.4],[7.3,21]]]),{w:1.7,c:'#7a5a35'}),plan:()=>[box(54.9,5,57.1,7.7,'#33302b'),many(span(5.3,7.6,.45).map(y=>[[55,y],[57,y]]),{w:1.4,c:'#c9a56b'})]}),
    fix('poopSteps',64.2,1.6,{deck:'mainDeck',long:()=>stairs([65.8,17.1],[62.7,21.2],4),cross:()=>both(s=>many(span(17.6,21,.85).map(z=>[[s*10.4,z],[s*14.3,z]]),{w:2,c:'#7a5a35'})),plan:()=>both(s=>[box(62.6,s*10.5,65.8,s*14.4,'#e3cfa0'),many(span(63.1,65.6,.6).map(x=>[[x,s*10.6],[x,s*14.3]]),{w:1.6,c:ELM})])}),
    {id:'windlass',kind:'windlass',x:106.4,deck:'mainDeck',half:3.4},
    fix('pawlBitt',110.6,.9,{deck:'mainDeck',long:()=>[box(110,7.4,111.2,26.8,OAK),box(109.7,26.8,111.5,27.3,ELM),box(107.2,5.4,108.4,21,OAK),bar([111.4,20.2],[120.5,15.2],.8,'#c0935a')],cross:()=>box(-.6,7.4,.6,26.8,OAK),plan:()=>box(110,-.6,111.2,.6,OAK)}),
    {id:'bell',kind:'bell',x:113.6,deck:'forecastle',k:.85,plan:false},
    ...[false,true].map(when=>fix('funnel',41.5,1.4,{when,deck:'poopDeck',long:()=>[box(40.5,10.9,42.5,21.3,BRASS),funnel({alt:when})],cross:()=>when?box(-1.2,10.8,1.2,25,BRASS):box(-1.2,10.8,1.2,34,BRASS),plan:()=>ring(41.5,0,1.25,{f:BRASS})})),
    fix('bridge',32.3,1.9,{deck:'poopDeck',long:bridge,cross:(q,{wide})=>{const w=wide(24)+.2;return [box(-w,27.5,w,27.9,ELM),many([-w,-w/2,w/2,w].map(y=>[[y*.99,24],[y*.99,31.2]]).concat([[[-w,31.2],[w,31.2]],[[-w,29.6],[w,29.6]]]),{w:1.6,c:ELM})]},plan:false}),
    fix('windmill',72.4,1.6,{when:true,deck:'mainDeck',long:()=>mill(17.3),cross:()=>[areas([[[8,17.4],[8.5,17.4],[10,37],[9.7,37]],[[12.4,17.4],[11.9,17.4],[10.4,37],[10.7,37]]],ELM,{w:.7}),line([[10.2,17.4],[10.2,37.6]],{w:2,c:IRON})],plan:()=>[both(s=>box(70.4,10.2+s*2-.25,74.4,10.2+s*2+.25,ELM)),box(71.6,9.4,73.2,11,OAK),ring(72.4,10.2,.4,{f:IRON})]}),
    fix('ice',60,99,{when:true,long:()=>'',cross:iceCross,plan:false}),
    fix('gallows',72.9,.8,{deck:'mainDeck',long:gallows,cross:()=>[both(s=>box(s*9.3,deck(73),s*10,24.6,OAK)),box(-10.6,23.2,10.6,23.7,OAK)],plan:false})],
  plans:{
    main:{name:'Main deck and poop',decks:['mainDeck','poopDeck'],boats:true,outside:true,wall:1,knees:false,half:v.water.rail,over:(o,{half})=>[part('skylight',box(24.1,-1.9,27.9,1.9,'#cfe0e4'),many([25,26,27].map(x=>[[x,-1.9],[x,1.9]]),{w:.8,c:'#7a5a35'})),part('boats',both(s=>[smallBoat(5,s)]))]},
    cabins:{name:'Cabins and hold',decks:[C,L],wall:2.2,knees:false,half:v.water.deck},
    hold:{name:'Engine room and under-hold',decks:[],below:L,floor:true,wall:2.2,knees:false,half:v.water.w3}},
  boats:[{x:66,z:23.7,l:29.5,wide:9,y:5,f:'#f3efe2'},{x:66,z:23.7,l:29.5,wide:9,y:-5,f:'#f3efe2'}],
  rig:rigged,sprit:{...sprit,low:v.spars.bowsprit,from:0,show:26,heel:[sprit.x,sprit.z],extra:(R,o)=>[booms(o),crow()]},
  taff:2,men:[[29.6,C],[79.4,'mainDeck'],[58.4,L]],
  rudder:{own:rudderSide,shape:[[0,11]],irons:[],wide:1},marks:false,ownRig:{stays},stripped:{},
  studding:false,running:false,jib:false,moreSails:sails,
  hawse:[[117.8,19]],
  head:()=>part('screw',sternPosts(),screwFrame()),lanterns:()=>[],ensign:o=>[line([[3.4,24],[1.6,39]],{w:2.6,c:ELM}),flag([1.9,38.6],11)],longOver:()=>'',
  over:o=>[part('boats',gallows(),bigBoat(),davits(7,28.4,20),sealBoat(7,28.4,20)),part('bridge',bridge()),part('deckhouse',house()),part('funnel',funnel(o)),['mizzen','main','fore'].map(shrouds),part('anchor',trotman([112.5,19.6],8)),o.alt?[part('windmill',mill(21)),iceSide()]:''],
  crossExtra:(x,o,tools)=>part('braces',braces(x,o,tools)),
  headPlan:()=>[],bowFace:()=>''}
const smallBoat=(x,s)=>{const w=x=>lineAt(v.water.rail,x)+3.6;return area(round([[x,s*w(x+4)],[x+4,s*(w(x+6)-2.6)],[x+15,s*(w(x+16)-2.8)],[x+20,s*w(x+18)],[x+15,s*(w(x+16)+2.6)],[x+4,s*(w(x+6)+2.6)],[x,s*w(x+4)]],4),'#f3efe2',{w:1.1})}
/** Trotman's anchor: the arms swing on a bolt, so that the upper one lies flat on the shank. */
function trotman([x,z],l){const c=[x-l,z-.4],a=[[c[0]+l*.3,c[1]+l*.3],[c[0]+l*.06,c[1]+l*.2],[c[0],c[1]],[c[0]+l*.1,c[1]-l*.2],[c[0]+l*.36,c[1]-l*.29]];return [line([[x,z],c],{w:4.6,c:INK}),line([[x,z],c],{w:2.8,c:'#5a6165'}),line(round(a,5),{w:5.4,c:INK}),line(round(a,5),{w:3.4,c:'#5a6165'}),areas([[a[0],[a[0][0]-1.5,a[0][1]+.5],[a[0][0]-.9,a[0][1]-1]],[a[4],[a[4][0]-1.6,a[4][1]-.3],[a[4][0]-.8,a[4][1]+1.1]]],'#5a6165',{w:.8}),ring(...c,.5,{f:BRASS,w:.9}),line([[x-.9,z+l*.3],[x-.9,z-l*.3]],{w:3.4,c:INK}),line([[x-.9,z+l*.3],[x-.9,z-l*.3]],{w:2,c:'#5a6165'}),[1,-1].map(k=>ring(x-.9,z+k*l*.3,.35,{f:'#5a6165',w:.8})),ring(x+.4,z,.5,{w:1.8,c:IRON})]}
export const ship=shipyard(spec)

/* ---- enlarged ---- */
const layers=[['Frames, oak · Spanten, Eiche',.9,'#d8b483'],['Oak 3 in · Eiche 3 Zoll',.25,'#c08f57'],['Oak 4 in · Eiche 4 Zoll',.33,'#a8763f'],['Greenheart 6 in · Grünherz 6 Zoll',.5,'#6d5a3a']]
const sideOf=()=>{
  const out=[];let x=-.62
  out.push(box(-1.05,-3,-.62,3,'#e6cfa3',{w:.9}),many(span(-2.6,2.8,.62).map(z=>[[-1.05,z],[-.62,z]]),{w:.7}))
  for(const [name,w,f] of layers){out.push(box(x,-3,x+w,3,f,{w:1}));if(w<.6)out.push(many(span(-2.7+w,2.8,.72).map(z=>[[x,z],[x+w,z]]),{w:.7}));else out.push(many([[[x+w*.5,-3],[x+w*.5,3]]],{w:.5}),many(span(-2.8,2.8,.4).map(z=>[[x+.08,z],[x+w-.08,z+.12]]),{w:.35,c:'#a8895a'}));x+=w}
  out.push(many([[[-1.05,1.5],[.86,1.5]],[[-1.05,-1.2],[.86,-1.2]]],{w:2.2,c:IRON}),many([-.2,.7,2.2,-2].map(z=>[[.5,z],[1.36,z]]),{w:1.4,c:IRON}))
  let at=-.62;layers.forEach(([name,w],i)=>{const m=at+w/2,z=2.2-i*1.35;out.push(line([[m,z],[1.9,z]],{w:.5}),words(2,z-.06,name,{s:2.9,anchor:'start'}));at+=w})
  out.push(line([[-.85,-2.5],[1.9,-2.5]],{w:.5}),words(2,-2.56,'Lining, pine · Innenplanken, Kiefer',{s:2.9,anchor:'start'}))
  return out
}
const move=(dx,dz,k,...inner)=>`<g transform="translate(${dx*10} ${-dz*10}) scale(${k})" style="--k:${k}">${inner.flat(9).join('')}</g>`
export const enlarged=()=>fittings(spec,[
  ['shell','futtocks','Side of the ship cut · Bordwand im Schnitt',[-1,1],-3.2,sideOf(),9.4,3.2],
  ['screw','screw','Screw and rudder below their wells · Schraube und Ruder unter ihren Schächten',[-2,2],-2.2,move(-11.4,0,1,sternPosts(),screwFrame(),rudderSide({}).slice(1),area([[17.2,-1.3],[16.4,3.8],[12.5,7.4],[12.5,9.6],[18.6,9.6],[18.6,-1.3]],'#b98d5d')),14,11],
  ['engine','engine','Triple expansion engine · Dreifachexpansionsmaschine',[-4,4],2,move(-33.6,0,1,engine()[0],engine().slice(4)),12,12],
  ['boiler','boiler','Boiler · Kessel',[-4,4],1.6,boilerCross(),10,12],
  ['windmill','windmill','Windmill for the light · Windmühle für das Licht',[-5,5],-1,move(-72.4,-17.3,1,mill(17.3)),21,32],
  ['crow','crowsNest','Crow’s nest · Krähennest',[-2,2],-.5,move(-58.7,-110.2,1,crow().replace('data-part','data-was')),5,7],
  ['trotman','anchor','Trotman’s anchor · Trotman-Anker',[-3,3],-4,trotman([4,0],8),11,4]])
