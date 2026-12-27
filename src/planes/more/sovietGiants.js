import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,flexible,gunTurret,lamps,lining,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'
import {both as join,cockpit,letter,nozzle,on,plan,rings} from './jets.js'

// Large Soviet aircraft, record aircraft and other odd types, see src/planes/more/index.js.
const both=[1,-1],lerp=(a,b,k)=>a+(b-a)*k,steps=(from,n,by)=>Array.from({length:n},(_,i)=>from+i*by)
/** The height of the middle of a wing at z, and its front edge there. */
const lift=(rows,z)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=z)),a=rows[i-1],b=rows[i];return lerp(a[3],b[3],(z-a[0])/(b[0]-a[0]))},front=(rows,z)=>on(rows,z,0)[0]
/** Corrugated sheet metal: fine ridges along the flight on all sheets, step in metres. */
const waves=step=>({top,below,left,right,scale})=>{for(const c of [top,below,left,right])for(let y=0;y<c.canvas.height;y+=step*scale){c.fillStyle='rgba(0,0,0,.17)';c.fillRect(0,y,c.canvas.width,step*scale*.42);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(0,y+step*scale*.5,c.canvas.width,step*scale*.3)}}
/** An airscrew whose parts all shine alike, so that it is one mesh. aft: it pushes. */
function screw(kit,{aft,...o}){
  colour(kit,'metal');const c=kit.colours,{metal}=c;kit.materials.spinner.side=2;c.metal=kit.dull??=kit.plain('#777d80',{side:2})
  airscrew(kit,{paint:'#26302a',tip:'#26302a',...o});c.metal=metal;if(aft)kit.props.at(-1).rotation.y=Math.PI
}
/** A liquid cooled engine in line in its cowling, built around y 0, z 0 of the tools given: x its front, w and h half its breadth and height, long its length, end the height of its tail. rad: [x, y, length, height, breadth] of the radiator. */
function engine(kit,{x,w,h,long,end=0,prop,rad,pipes=6,step=.24,high=.35}){
  const skin=colour(kit,'cowl'),{dark}=kit.materials,at=k=>x+long*k
  kit.skin(...kit.rings([[x,w*.55,h*.5,0],[x+.12,w*.75,h*.7,0],[at(.15),w*.96,h*.95,0],[at(.3),w,h,0],[at(.6),w*.95,h*.95,0],[at(.85),w*.6,h*.6,end*.7],[at(1),w*.08,h*.12,end]],{square:2.8,around:28,fine:3}),true)
  for(const s of both){kit.skin(...kit.rings([[at(.1),.03,.03,h*.8],[at(.16),w*.3,h*.2,h*.86],[at(.5),w*.3,h*.2,h*.86],[at(.62),.03,.03,h*.75]],{z:s*w*.48,around:14,fine:3}),true);for(const k of [.14,.34,.56])kit.rod([at(k),-h*.6,s*w*.985],[at(k),h*.6,s*w*.985],.012,dark,4)}
  if(pipes)exhausts(kit,{x:at(.17),y:h*high,z:w*.97,n:pipes,step,long:.2,out:.08,r:.045})
  if(rad){const [a,y,l,t,b]=rad;kit.skin(...kit.rings([[a,b*.94,t*.94,y],[a+.1,b,t,y],[a+l*.6,b,t,y],[a+l,b*.7,t*.45,y+t*.4]],{square:5,around:24,fine:3}),true);box(kit,a-.012,y,0,[.02,t*1.7,b*1.75],dark);for(const i of steps(-4,9,1))box(kit,a-.03,y,i*b*.19,[.02,t*1.7,.016],colour(kit,'crank'));for(const i of [-1,0,1])box(kit,a-.03,y+i*t*.45,0,[.02,.016,b*1.75],colour(kit,'crank'))}
  if(prop)screw(kit,{x:x-.12,...prop});return skin
}
/** A gunner in an open ring on the back, which needs a hole in the body. */
function gunner(kit,{x,y,z=0,r=.42,way=-1,guns=2,seat=-.55,long=.9}){
  const k=beside(kit,z);tub(k,[x-r,x+r,r,y,y-.95]);airman(k,{x:x-way*.02,y:y+seat,way,seat:false})
  const back=way>0?{...k,at:(a,b,c)=>k.at(2*x-a,b,c),rod:(a,b,...m)=>k.rod([2*x-a[0],a[1],a[2]],[2*x-b[0],b[1],b[2]],...m)}:k
  if(way>0){const n=kit.muzzles.length;flexible(back,{x:x+.38,y:y+.32,guns,rise:.12,long,ring:r});for(const m of kit.muzzles.slice(n))m.way[0]*=-1}else flexible(back,{x:x+.38,y:y+.32,guns,rise:.15,long,ring:r})
}
const hole=(x,y,z=0,r=.42)=>[x-r,x+r,y-.6,y+.6,z-r,z+r]
/** Two pilots side by side with wheels and instruments. */
function pilots(kit,{x,y,z=.42,far=.62,w=.75,cap='leather'}){
  board(kit,{x:x-far,y:y+.36,w,h:.32,stick:false})
  for(const s of both){const k=beside(kit,s*z);airman(k,{x,y,vest:false,cap});k.rod([x-.42,y-.2,0],[x-.38,y+.24,0],.018,kit.materials.black,8);k.rod([x-.38,y+.24,-.13],[x-.38,y+.24,.13],.016,kit.materials.black,8)}
}
/** Glass all around a nose or a tail with frames. bars: places along its outline, 0 to starboard, .25 on top. */
function glazed(kit,rows,{square=2.2,bars=steps(0,12,1/12),frame=.018,n=24,hoops=rows.map((_,i)=>i).slice(1)}){
  const e=2/square,at=([x,w,h,y,q=square],u)=>{const a=u*2*Math.PI,m=Math.sin(a),c=Math.cos(a);return [x,y+h*Math.sign(m)*Math.abs(m)**(2/q),w*Math.sign(c)*Math.abs(c)**(2/q)]}
  kit.add(kit.solid(...kit.rings(rows,{square,around:32,fine:3})),kit.materials.glass)
  for(const u of bars)for(let i=0;i<rows.length-1;i++)kit.rod(at(rows[i],u),at(rows[i+1],u),frame,kit.materials.frame,5)
  for(const k of hoops)for(let i=0;i<n;i++)kit.rod(at(rows[k],i/n),at(rows[k],(i+1)/n),frame*1.1,kit.materials.frame,5)
}
const mast=(kit,x,y,h,...to)=>{kit.rod([x,y,0],[x+.05,y+h,0],.03,colour(kit,'skin'),8);wires(kit,...to.map(b=>[[x+.05,y+h-.03,0],b]))}
const pitot=(kit,x,y,z)=>kit.rod([x+1,y,z],[x-.6,y,z],.02,colour(kit,'metal'),8)
const horns=(kit,rows,zs,s,y=.12,paint='skin')=>{for(const z of zs)box(kit,on(rows,z,.8)[0],lift(rows,z)+y,s*z,[.4,.09,.05],colour(kit,paint))}
const green={top:['#4a5a3c'],side:'#4a5a3c',under:'#8fb0c0',limit:-.35,frame:'#3d4a33',cowl:'#4a5a3c',spinner:'#3d4a33'}

const wingTb=[[0,5.2,8.2,-.35,.2],[4,5.5,7.5,-.32,.19],[19.75,8.9,2.9,.65,.11]],tailTb=[[0,19.2,4.2,.92,.1],[5.7,20.7,2.3,.97,.08]]
const wing20=[[0,8.2,11.6,-.3,.2],[5.2,8.7,10.4,-.25,.19],[31.5,13.6,4.2,1.9,.1]],tail20=[[0,26,5.7,1.3,.1],[8.6,28.4,2.9,1.4,.08]]
const wing25=[[0,3.05,4.2,-.36,.2],[1.2,3.1,4,-.35,.19],[17,4.45,1.1,.72,.1]],tail25=[[0,10.6,1.95,.22,.1],[3.3,11.3,.95,.25,.08]]
const wingMb=[[0,3.9,3.95,.72,.17],[1.6,3.9,3.95,.72,.17],[9.4,5.1,1.75,1.02,.1]],tailMb=[[0,10.7,2.1,1.75,.09],[2.9,11.2,1.25,1.75,.08]]
const wing8=[[0,5.63,7,-.02,.17],[1,5.7,6.85,-.02,.17],[19.565,8.4,2.7,.95,.1]],tail8=[[0,18.7,4,.05,.1],[5.5,21,1.6,.12,.08]]
const wingBi=[[0,2.3,1.5,-.24,.13],[.4,2.32,1.46,-.24,.13],[3.24,2.72,.72,-.06,.09]],tailBi=[[0,5.32,.68,.36,.09],[1.08,5.46,.44,.36,.08]]

export const sovietGiants={
  tb3:{
    L:24.4,span:39.5,seed:603,square:5,around:52,open:true,round:1.5,tailRound:.9,scale:50,low:-2,high:5,paint:{...green,more:waves(.11)},
    body:[[1.15,.84,.98,.02,3.4],[2.2,.98,1.14,0,4.4],[4,1.03,1.2,0],[6,1.05,1.24,0],[13,1.02,1.14,.08],[17,.84,.92,.28],[21,.52,.62,.52],[23.7,.1,.4,.66]],
    holes:[hole(1.95,1.1),[3.55,4.75,.7,2,-.82,.82],hole(14.2,1.2,-.38),hole(15.9,1.2,.3)],wing:wingTb,tail:tailTb,
    fins:[{round:.7,s:[[.9,18.6,5.2,0,.03],[1.5,20.1,4.1,0,.08],[2.9,21.3,3.1,0,.09],[4.4,22.1,2.2,0,.08]]}],
    plan:join(plan(wingTb,steps(2.2,11,1.6),[.14,.36,.6],[[9.6,18.4,.8]]),plan(tailTb,[1.4,2.8,4.2],[.3],[[.5,5,.6]])),
    profile:{cuts:[[[22.2,4.4],[22.2,.2]],[[17,.7],[18,.7],[18,-.5],[17,-.5],[17,.7]]],lines:[...rings(steps(2.6,17,1.2),1.3,-1.3),[[1.2,.75],[22,.9]],[[1.2,-.7],[22,.2]]]},
    windows:[{x:2.75,y:.35,n:1,w:.5,h:.4},{x:12.6,y:.5,n:4,step:.95,w:.4,h:.36}],
    signs:{kind:'red',wing:[14.6,.45,1.15],body:[19.3,.5,.44],letters:[letter('7',16.2,.25,.8,'#d8d5c8')]},
    extra(kit){
      const {rod}=kit,{dark,black}=kit.materials,skin=colour(kit,'skin'),under=colour(kit,'under')
      glazed(kit,[[0,.2,.3,-.08,2.4],[.12,.45,.55,-.05,2.6],[.5,.68,.8,0,3],[1.15,.84,.98,.02,3.4]],{bars:[0,.08,.17,.25,.33,.42,.5,.6,.7,.8,.9]})
      box(kit,1.2,-.1,0,[.04,1.5,1.3],colour(kit,'zinc'))
      gunner(kit,{x:1.95,y:1.14,way:1});gunner(kit,{x:14.2,y:1.24,z:-.38});gunner(kit,{x:15.9,y:1.17,z:.3})
      tub(kit,[3.55,4.75,.8,1.21,.05]);pilots(kit,{x:4.25,y:.42,w:.7});for(const s of both){box(kit,3.5,1.34,s*.42,[.02,.32,.62],kit.materials.glass,-.4);rod([3.44,1.48,s*.42-.31],[3.44,1.48,s*.42+.31],.014,black,5)}
      for(const s of both){
        for(const z of [4.1,8.8]){
          const y=lift(wingTb,z)+.22,x=front(wingTb,z)-1.95,k=beside(kit,s*z,y)
          engine(k,{x,w:.42,h:.52,long:4.4,end:.35,rad:[x+.35,-.78,1.7,.36,.4],prop:{r:1.55,blades:2,spinner:[.2,.32,.8],paint:'#6d4c30',tip:'#6d4c30',shape:[.07,.15,.1]}})
        }
        // Two wheels one behind the other on a beam, which the legs carry
        const z=4.1,y=-2.75;for(const x of [6.9,8.5]){wheel(kit,x,y,s*z,.68,.3);rod([x,y,s*(z-.34)],[x,y,s*(z+.34)],.07,black,10)}
        for(const d of [-.32,.32]){strut(kit,[7.7,y+.3,s*(z+d)],[7.5,-.6,s*(z+d)],.24,.12,under);rod([6.9,y,s*(z+d)],[7.7,y+.32,s*(z+d)],.06,black,8);rod([8.5,y,s*(z+d)],[7.7,y+.32,s*(z+d)],.06,black,8)}
        strut(kit,[7.7,y+.3,s*3.75],[7.7,-.7,s*1],.2,.1,under);strut(kit,[7.8,y+.3,s*z],[10.2,-.5,s*z],.18,.09,under)
        strut(kit,[21,.05,s*.45],[21.3,.86,s*3.4],.2,.08,under);strut(kit,[21.4,1,s*3.2],[21.8,2.9,s*.08],.14,.05,skin)
        horns(kit,wingTb,[10.5,13,15.5,18],s)
      }
      strut(kit,[21.9,0,0],[22.5,-.62,0],.2,.1,under);wheel(kit,22.55,-.62,0,.2,.12)
      mast(kit,5.6,1.2,1.1,[22.2,4.2,0]);pitot(kit,8,.52,17.2);rod([12.2,1.2,.5],[12.2,1.6,.5],.04,skin,6);lamps(kit,[10.2,.67,19.7],[24.3,2.6,0])
    },draw:lining
  },
  ant20:{
    L:33,span:63,seed:620,square:4.4,around:56,open:true,round:2.4,tailRound:1.4,scale:32,low:-3,high:7.6,
    paint:{top:['#a3aaad'],side:'#a3aaad',under:'#9ba3a7',frame:'#6f777a',cowl:'#a3aaad',spinner:'#8c231c',more(s){waves(.16)(s);const {left,right,X,Y,scale}=s;for(const c of [left,right]){c.fillStyle='#8c231c';c.fillRect(X(2.6),Y(-.5),23.4*scale,.17*scale);c.fillRect(X(29.9),Y(7),4*scale,.7*scale)}}},
    body:[[2,1.4,1.4,0,3],[3.4,1.62,1.62,.02,3.8],[6,1.72,1.7,.03],[18,1.7,1.66,.06],[23,1.35,1.3,.38],[28,.8,.85,.75],[31.8,.2,.5,.98]],
    holes:[[4.6,5.9,1.3,3,-1.05,1.05]],wing:wing20,tail:tail20,
    fins:[{round:1.1,s:[[1.4,24.6,7.4,0,.03],[2.4,27,5.6,0,.08],[4.6,28.7,4.1,0,.09],[7,30,2.6,0,.08]]}],
    plan:join(plan(wing20,steps(3.4,12,2.3),[.14,.36,.6],[[14.5,29.5,.8]]),plan(tail20,[2,4,6],[.3],[[.8,7.5,.6]])),
    profile:{cuts:[[[30,7],[30,.4]],[[20.2,1.3],[21.2,1.3],[21.2,-.8],[20.2,-.8],[20.2,1.3]]],lines:[...rings(steps(3.4,14,1.9),1.8,-1.8),[[2,1.05],[29,1.3]],[[2,-1],[29,.3]]]},
    windows:[{x:3,y:.55,n:2,step:.85,w:.55,h:.5},{x:6.5,y:.75,n:2,step:1.1,w:.6,h:.5},{x:22.2,y:.85,n:3,step:1.1,w:.55,h:.45}],
    signs:{letters:[letter('МАКСИМ ГОРЬКИЙ',14.4,.22,.82,'#8c231c')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),under=colour(kit,'under'),zinc=colour(kit,'zinc'),prop={r:2,blades:2,spinner:[.26,.42,.8],paint:'#8d9396',tip:'#8c231c'}
      glazed(kit,[[0,.4,.45,-.25,2.6],[.18,.8,.85,-.18,2.8],[.8,1.14,1.18,-.06,2.9],[2,1.4,1.4,0,3]],{bars:steps(0,16,1/16),frame:.03})
      box(kit,2.1,0,0,[.05,2.2,2.1],zinc);box(kit,1.4,-.75,0,[1.4,.04,1.6],zinc);airman(beside(kit,-.35),{x:1.45,y:-.45,vest:false});airman(beside(kit,.45),{x:1.7,y:-.45,vest:false})
      tub(kit,[4.6,5.9,1.03,1.71,.5],'crank');pilots(kit,{x:5.4,y:1.05,z:.5,w:.9});canopy(kit,{s:[[4.1,.9,.05,1.66],[4.6,1.06,.62,1.69],[5.3,1.1,.78,1.71],[5.9,1.08,.7,1.72],[6.6,.8,.06,1.73]],square:3.4,bars:[.12,.24,.36,.5,.64,.76,.88],frame:.028})
      for(const s of both){
        for(const z of [5.6,10.9,16.2]){const x=front(wing20,z)-2.1,k=beside(kit,s*z,lift(wing20,z)+.3);engine(k,{x,w:.55,h:.66,long:5.4,end:.5,step:.3,rad:[x+.5,-.98,2,.42,.5],prop})}
        // Two wheels one behind the other under one large fairing
        const z=5.2;kit.skin(...kit.rings([[9,.1,.2,-3.3],[9.5,.4,.72,-3.2],[10.8,.5,1,-3.02],[13,.5,.98,-3],[14.8,.36,.62,-2.95],[16,.05,.12,-2.8]],{z:s*z,square:2.8,around:32}),true)
        for(const x of [10.6,12.9])wheel(kit,x,-3.42,s*z,.95,.45);strut(kit,[11.7,-2.3,s*z],[11.6,-.7,s*z],3.2,.5,under,3.6);strut(kit,[11.8,-2.6,s*4.9],[12,-1.2,s*1.6],.45,.18,under)
        horns(kit,wing20,[16,20,24,28],s,.2);strut(kit,[28,.2,s*.7],[28.5,1.2,s*4.6],.35,.13,under);strut(kit,[28.6,1.5,s*4.4],[29.4,4.6,s*.1],.25,.09,skin)
        // Windows of the cabins in the roots of the wing
        for(const x of [10.4,11.8,13.2])box(kit,x,lift(wing20,3)+1.0,s*2.9,[.75,.05,.55],kit.materials.dark)
        // The pair of engines above the body stands on struts
        for(const [a,b] of [[9.9,10.4],[13.2,12.7],[11.2,12]])strut(kit,[a,1.35,s*1.35],[b,3.6,s*.3],.32,.12,skin)
      }
      const k=beside(kit,0,4.05);engine(k,{x:8.4,w:.6,h:.68,long:6.2,end:0,rad:[9.2,-.95,2.2,.4,.55],prop,step:.28})
      kit.skin(...kit.rings([[11.6,.55,.62,4.05],[12.6,.6,.68,4.05],[13.8,.55,.6,4.05],[14.7,.33,.35,4.05]],{square:2.8,around:28,fine:3}),true);exhausts(k,{x:12.1,y:.25,z:.57,n:6,step:.28,long:.2,out:.08,r:.045});screw(kit,{...prop,x:14.82,y:4.05,aft:true})
      strut(kit,[29.6,.1,0],[30.4,-.9,0],.3,.14,under);wheel(kit,30.45,-.9,0,.35,.2)
      wires(kit,[[7.6,3,0],[30.4,6.8,0]]);rod([7.6,1.7,0],[7.65,3.05,0],.045,skin,8);pitot(kit,12.6,1.75,28.5);lamps(kit,[15.2,1.93,31.4],[32.9,4,0])
    },draw:lining
  },
  ant25:{
    L:13,span:34,seed:625,square:2.7,around:48,round:.7,tailRound:.5,scale:56,low:-1.6,high:2.8,
    paint:{top:['#8c231c'],side:'#b3b8b8',under:'#8c231c',frame:'#4b5052',cowl:'#b3b8b8',spinner:'#8c231c',more:({top,below,left,right,X,Y,Z,scale})=>{for(const c of [top,below]){c.fillStyle='#b3b8b8';c.fillRect(0,Z(-.45),X(10.4),.9*scale)}for(const c of [left,right]){c.fillStyle='#8c231c';c.fillRect(X(11.7),0,2*scale,Y(.55))}}},
    body:[[.42,.27,.3,0],[.7,.4,.46,-.01],[1.4,.47,.6,-.03],[3,.5,.7,-.04],[5,.5,.72,-.03],[7,.42,.6,.0],[9.5,.27,.4,.07],[11.6,.14,.25,.14],[12.6,.04,.16,.18]],
    wing:wing25,tail:tail25,holes:[[4.05,5.15,.3,1.5,-.32,.32],[6.3,7.05,.3,1.5,-.27,.27]],
    fins:[{round:.35,s:[[.25,10.3,2.3,0,.05],[.6,10.95,1.85,0,.09],[1.3,11.4,1.55,0,.1],[2.1,11.85,1,0,.09]]}],
    plan:join(plan(wing25,steps(1.6,12,1.25),[.14,.4],[[7.5,16.2,.78]]),plan(tail25,[1,2],[.3],[[.3,3,.6]])),
    profile:{cuts:[[[12.05,2.1],[12.05,-.05]],[[2.7,.6],[2.7,-.7]]],lines:[...rings([1.2,2,3.4,4.4,5.6,6.6,7.8,9,10.2],.7,-.75),[[.6,.3],[11.5,.3]],[[.6,-.3],[11.5,.02]]]},
    windows:[{x:4.4,y:.35,n:2,step:.5,w:.3,h:.18}],soot:[[1.3,.2,4,.3,.1]],
    signs:{letters:[letter('СТАЛИНСКИЙ МАРШРУТ',8.35,.12,.24,'#8c231c')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'cowl'),red=colour(kit,'under'),{dark}=kit.materials
      screw(kit,{x:.32,r:1.95,spinner:[.26,.32,.8],paint:'#8d9396',tip:'#8d9396',shape:[.06,.13,.1]})
      exhausts(kit,{x:1,y:.22,z:.45,n:6,step:.24,long:.2,out:.07});for(const s of both)kit.skin(...kit.rings([[.75,.03,.03,.36],[1,.13,.12,.42],[2.3,.13,.12,.52],[2.7,.03,.03,.52]],{z:s*.2,around:14,fine:3}),true)
      // The radiator, which could be drawn in
      kit.skin(...kit.rings([[1.75,.27,.23,-.84],[1.85,.3,.26,-.84],[2.4,.3,.25,-.82],[2.9,.12,.08,-.72]],{square:4,around:24,fine:3}),true);box(kit,1.74,-.84,0,[.02,.4,.48],dark);for(const i of steps(-4,9,1))box(kit,1.725,-.84,i*.055,[.02,.4,.01],colour(kit,'crank'))
      tub(kit,[4.05,5.15,.31,.6,-.3]);board(kit,{x:4.12,y:.5,w:.26,h:.26});airman(kit,{x:4.65,y:-.1,vest:false});canopy(kit,{s:[[3.65,.2,.03,.62],[4.05,.3,.33,.6],[4.6,.32,.42,.6],[5.15,.3,.36,.6],[5.9,.12,.05,.62]],bars:[.2,.38,.62,.8]})
      tub(kit,[6.3,7.05,.26,.54,-.3]);airman(kit,{x:6.7,y:-.2,vest:false});canopy(kit,{s:[[6.05,.14,.03,.57],[6.3,.25,.24,.55],[6.7,.26,.3,.52],[7.05,.24,.24,.5],[7.5,.1,.04,.48]],bars:[.25,.5,.75]})
      for(const s of both){
        // The wheels are half drawn into fairings behind the front spar
        kit.skin(...kit.rings([[3.3,.03,.04,-.62],[3.7,.27,.2,-.72],[4.7,.34,.27,-.76],[5.9,.24,.2,-.66],[7.1,.03,.04,-.5]],{z:s*2.3,around:28,fine:4}),true);for(const d of [-.16,.16])wheel(kit,4.9,-.86,s*(2.3+d),.36,.16)
        horns(kit,wing25,[8.6,11.4,14.4],s,.07,'under');wires(kit,[[11.6,.3,s*2.2],[11.9,1.5,s*.05]],[[11.6,.2,s*2.2],[11.6,-.05,s*.1]])
      }
      strut(kit,[11.7,-.05,0],[12,-.38,0],.14,.06,skin);wheel(kit,12.05,-.4,0,.12,.07);mast(kit,5.95,.62,.75,[12.3,2.05,0]);pitot(kit,4.6,.35,11);lamps(kit,[4.95,.74,16.95],[12.98,.9,0])
      rod([3,.65,.2],[3,.85,.2],.025,red,8)
    },draw:lining
  },
  pe8:{
    L:23.2,span:39.13,seed:608,square:2.1,around:52,open:true,round:1.4,tailRound:.8,scale:50,low:-2.4,high:4.8,paint:{...green,top:['#46553a','#2e352e'],side:'#46553a',cowl:'#46553a',pattern:'bands',limit:-.45,rise:.1},
    body:[[1,.62,.72,-.12],[1.6,.73,.96,-.2],[3,.86,1.17,-.26],[5,.92,1.28,-.3],[8,.93,1.27,-.3],[11,.9,1.18,-.26],[13.5,.82,.97,-.27],[17,.64,.8,-.29],[20,.45,.64,-.29],[22.5,.33,.5,-.29]],
    holes:[[3.55,6.1,.6,2,-.42,.42],[10.25,11.15,.5,2,-.44,.44]],wing:wing8,tail:tail8,
    fins:[{round:.4,s:[[.2,18.3,4.8,0,.05],[.7,18.85,4.1,0,.08],[3.95,20.85,1.9,0,.09]]}],
    plan:join(plan(wing8,steps(2,12,1.5),[.14,.36,.62],[[1.6,8.6,.82],[8.9,18.2,.8]]),plan(tail8,[1.2,2.5,3.8],[.35],[[.5,5,.62]])),
    profile:{cuts:[[[21.35,3.9],[21.35,.3]],[[13.5,.5],[14.3,.5],[14.3,-.6],[13.5,-.6],[13.5,.5]],[[4.5,-1.25],[11.5,-1.2]]],lines:[...rings(steps(1.6,17,1.2),1.1,-1.6),[[1.2,.3],[22,.05]],[[1.2,-.5],[22,-.5]]]},
    windows:[{x:1.75,y:.1,n:2,step:.36,w:.3,h:.34},{x:15.3,y:-.05,w:.36,h:.36},{x:7.4,y:.45,n:2,step:1,w:.3,h:.24},...[-.72,-.96].map((y,i)=>({x:1.35+i*.25,y,n:4-i,step:.3,w:.26,h:.2}))],soot:[[4.6,.3,4,.4,.12]],
    signs:{kind:'red',wing:[13.2,.5,1.05],body:[16.7,-.2,.5],letters:[letter('8',20,1.35,1,'#c9c5b6')]},
    extra(kit){
      const {rod}=kit,{dark,glass,black}=kit.materials,skin=colour(kit,'skin'),under=colour(kit,'under')
      glazed(kit,[[0,.1,.1,0],[.1,.35,.38,0],[.45,.55,.62,-.05],[1,.62,.72,-.12]],{bars:steps(0,14,1/14)});box(kit,1.02,-.1,0,[.04,1.1,1],colour(kit,'zinc'));airman(kit,{x:.95,y:-.42,vest:false,seat:false})
      const gun=(a,b,r=.022)=>{const m=a.map((v,i)=>lerp(v,b[i],.45)),l=Math.hypot(...a.map((v,i)=>b[i]-v)),w=a.map((v,i)=>(b[i]-v)/l);rod(a,m,r*1.9,black,10);rod(m,b,r,kit.materials.steel,10);kit.muzzles.push({at:kit.at(...b),way:[-w[0],w[1],w[2]],cal:r>.02?.02:.0127,kind:'mg'})}
      gun([.4,.12,0],[-.55,.3,0]);ball(kit,.32,.12,0,[.16,.16,.16],black)
      // The two pilots sit one behind the other under the long canopy, and a ridge runs from it to the turret
      tub(kit,[3.55,6.1,.4,.94,-.1]);for(const x of [4.35,5.55]){board(kit,{x:x-.55,y:.75,w:.34,h:.3});airman(kit,{x,y:.32,vest:false})}
      canopy(kit,{s:[[3.05,.36,.03,.9],[3.4,.45,.52,.92],[4.2,.47,.66,.93],[5.2,.47,.66,.95],[6.1,.47,.62,.95],[6.5,.47,.55,.95]],square:3,bars:[.1,.22,.36,.5,.64,.78,.9],frame:.018})
      kit.skin(...kit.rings([[6.45,.47,.5,.98,3],[8,.47,.44,.96,3],[9.7,.42,.34,.92,3],[10.15,.3,.1,.88,3]],{around:32}),true)
      gunTurret(kit,{x:10.7,y:.94,r:.5,high:.55,deep:.25,face:Math.PI,rise:.12,guns:1,long:.85,cal:.02,ribs:9})
      glazed(kit,[[22.5,.33,.5,-.29],[22.75,.36,.5,-.27],[23.05,.27,.38,-.25],[23.2,.06,.08,-.22]],{hoops:[0,1,2],bars:steps(0,10,.1)});gun([22.85,-.2,0],[23.95,.05,0]);ball(kit,22.62,.0,0,[.1,.12,.09],colour(kit,'leather'))
      for(const s of both){
        const prop={r:2.05,spinner:[.27,.5,.8],shape:[.06,.14,.105]},y=lift(wing8,7.65)+.05
        engine(beside(kit,s*3.44,.03),{x:2.7,w:.5,h:.54,long:4.9,end:.3,prop,pipes:6,step:.3})
        engine(beside(kit,s*7.65,y),{x:4,w:.5,h:.52,long:4.6,end:.25,prop,step:.28})
        // The deep inner nacelles hold the radiators of two engines each, the wheel, and a gunner in the end
        const z=s*3.44;kit.skin(...kit.rings([[4,.46,.46,-.8,4],[4.25,.52,.55,-.84,3.4],[5.6,.55,.72,-.95,3],[8,.55,.78,-.96,2.6],[9.8,.5,.68,-.9,2.4],[10.7,.38,.5,-.78,2.2]],{z,around:36}),true)
        box(kit,3.99,-.8,z,[.02,.8,.8],dark);for(const i of steps(-5,11,1))box(kit,3.975,-.8,z+i*.072,[.02,.8,.012],colour(kit,'crank'));box(kit,3.965,-.8,z,[.02,.86,.04],under)
        wheel(kit,8.4,-1.42,z,.62,.34);for(const d of [-.34,.34])rod([7.4,-1.62,z+d],[9.4,-1.55,z+d],.013,dark,5)
        ball(kit,10.7,-.72,z,[.42,.42,.36],glass);turned(kit,[[10.68,.4],[10.74,.4]],{y:-.75,z,material:kit.materials.frame,sides:24});for(const [x,y,r,m] of [[10.85,-.6,.09,'face'],[10.83,-.57,.095,'leather'],[10.78,-.88,.17,'suit']])ball(kit,x,y,z,[r,r*1.2,r],colour(kit,m));gun([10.95,-.72,z],[11.95,-.82,z],.016)
        horns(kit,wing8,[10.5,14,17],s);strut(kit,[21.3,.2,s*3.4],[21.5,.5,s*3.4],.2,.03,skin)
      }
      rod([3,-1.4,0],[3.05,-2.1,0],.03,skin,8);rod([2.75,-2.1,0],[3.1,-2.1,0],.025,skin,8);strut(kit,[21.4,-.7,0],[21.6,-1.15,0],.14,.08,under);wheel(kit,21.65,-1.2,0,.22,.13)
      mast(kit,1.4,.75,.95,[7.75,1.75,0]);rod([7.75,1.38,0],[7.78,1.75,0],.02,skin,6);wires(kit,[[7.78,1.74,0],[20.9,3.75,0]]);pitot(kit,7.9,.75,16);lamps(kit,[9.4,.97,19.5],[22.78,3.2,0])
    },draw:lining
  },
  mbr2:{
    L:13.5,span:18.8,seed:632,round:.9,tailRound:.6,scale:96,low:-1.8,high:4,paint:{...green,top:['#4b5b45'],side:'#4b5b45',cowl:'#4b5b45',limit:-.2,rise:.9},
    body:[[4.5,.2,.2,.2],[5,.2,.2,.2]],wing:wingMb,tail:tailMb,holes:[hole(1.25,.62,0,.4),[2.35,3.45,.4,1.6,-.6,.6],[8.06,8.74,.4,1.7,-.31,.31]],
    fins:[{round:.6,s:[[.9,10,3.1,0,.05],[1.5,10.6,2.75,0,.09],[2.6,11.15,2.25,0,.1],[3.5,11.6,1.6,0,.09]]}],
    plan:join(plan(wingMb,steps(1.6,9,.85),[.14,.4,.62],[[4.9,8.8,.76]]),plan(tailMb,[.9,1.8],[.3],[[.35,2.6,.58]])),
    profile:{cuts:[[[12.2,3.6],[12.2,.6]]],lines:[...rings([.7,1.9,3.8,5,6.2,7.4,8.9,9.9,10.8],1.1,-.9),[[.3,.35],[12,1]],[[.4,-.2],[11.8,.7]]]},
    windows:[{x:2,y:.3,w:.24,round:true},{x:4.6,y:.35,n:2,step:1,w:.26,round:true}],
    signs:{kind:'red',wing:[6.9,.45,.7],body:[9.6,.52,.32],letters:[letter('5',5.7,.25,.62,'#d8d5c8')]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),under=colour(kit,'under'),{dark}=kit.materials
      // The hull: rows of [x, half width, deck, chine, keel]
      const rows=[[0,.05,.25,.1,.02],[.25,.36,.45,-.12,-.42],[.8,.6,.58,-.32,-.8],[1.8,.74,.68,-.46,-1.04],[3.3,.8,.82,-.52,-1.14],[5,.8,.92,-.52,-1.14],[6.9,.77,.95,-.48,-1.06],[6.92,.77,.95,-.4,-.82],[8.5,.64,.93,-.2,-.6],[10.2,.42,.95,.18,-.12],[10.22,.42,.95,.24,.02],[11.6,.22,1.0,.52,.42],[12.7,.05,1.0,.72,.68]]
      const at=x=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=x-1e-6)),a=rows[i-1],b=rows[i],k=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0])));return a.map((v,j)=>lerp(v,b[j],k))}
      const [p,index]=kit.rings(rows.map(([x,w,top,low])=>[x,w,(top-low)/2,(top+low)/2]),{square:3.4,around:44,fine:4})
      kit.skin(p.map(([x,y,z])=>{const [,w,top,low,keel]=at(x);return y<(top+low)/2-(top-low)*.42?[x,lerp(keel,low,Math.min(1,Math.abs(z)/w)),z]:[x,y,z]}),index)
      gunner(kit,{x:1.25,y:.63,r:.38,way:1,guns:1})
      tub(kit,[2.35,3.45,.58,.78,-.3]);pilots(kit,{x:3,y:.08,z:.29,w:.5,far:.58});canopy(kit,{s:[[1.95,.44,.03,.7],[2.35,.57,.42,.74],[2.9,.6,.6,.78],[3.45,.6,.6,.82],[4.1,.5,.2,.88]],square:3,bars:[.15,.32,.5,.68,.85],frame:.016})
      gunTurret(kit,{x:8.4,y:.95,r:.46,high:.55,deep:.2,face:Math.PI,rise:.1,guns:1,long:.7,ribs:9})
      // The engine pushes and stands high above the wing on struts, behind its radiator
      const k=beside(kit,0,2.6),x=4.35;engine(k,{x,w:.43,h:.5,long:3.1,step:.26,high:.1})
      kit.skin(...kit.rings([[x-.35,.5,.56,2.55],[x-.25,.56,.62,2.55],[x+.25,.54,.6,2.56],[x+.75,.42,.48,2.6]],{square:3.2,around:32,fine:3}),true);box(kit,x-.36,2.55,0,[.02,.9,.8],dark);for(const i of steps(-6,13,1))box(kit,x-.38,2.55,i*.062,[.02,.9,.012],colour(kit,'crank'))
      turned(kit,[[6.6,.36],[7.2,.24],[7.5,.17]],{y:2.6,material:skin});screw(kit,{x:7.55,y:2.6,r:1.45,blades:4,spinner:[.17,.28,.8],paint:'#6d4c30',tip:'#6d4c30',shape:[.07,.15,.1],aft:true})
      for(const s of both){
        for(const [a,b] of [[4.35,4.7],[6.3,6.1],[6.3,4.8]])strut(kit,[a,.98,s*1.05],[b,2.25,s*.3],.15,.07,skin);strut(kit,[5.4,1,s*1.1],[5.4,2.3,-s*.1],.1,.05,skin)
        kit.add(kit.solid(...kit.rings([[4.7,.03,.06,-.22],[5.1,.2,.2,-.34],[6,.26,.26,-.38],[7,.18,.18,-.3],[7.9,.03,.04,-.16]],{z:s*6.5,square:2.6,around:24,fine:4})),under)
        for(const q of [5.6,6.7])strut(kit,[q,-.15,s*6.5],[q,.8,s*6.5],.13,.05,under);rod([5.6,-.12,s*6.5],[5.7,.78,s*5.5],.022,under,6);rod([5.6,-.12,s*6.5],[5.7,.86,s*7.3],.022,under,6)
        strut(kit,[11.5,.75,s*.2],[11.7,1.7,s*1.9],.13,.05,skin);strut(kit,[11.7,1.8,s*1.8],[12,3,s*.06],.1,.04,skin);horns(kit,wingMb,[5.8,7.6],s,.08)
      }
      wires(kit,[[5,3.1,0],[11.9,3.48,0]]);pitot(kit,4.9,1.0,7.6);lamps(kit,[5.7,1.03,9.36],[13.45,2.2,0]);rod([.02,.18,0],[-.0,.18,0],.05,dark,8)
    },draw:lining
  },
  bi1:{
    L:6.4,span:6.48,seed:601,square:2.05,around:52,round:.3,tailRound:.08,scale:170,low:-1.2,high:2,paint:{top:['#9aa3a1'],side:'#9aa3a1',under:'#a9bcc4',limit:-.12,frame:'#7b8482',cowl:'#9aa3a1',spinner:'#9aa3a1'},
    body:[[.02,.03,.03,-.05],[.14,.12,.12,-.05],[.45,.25,.25,-.03],[1,.37,.38,0],[1.8,.44,.45,.01],[2.8,.45,.47,.02],[3.8,.4,.43,.04],[4.8,.29,.33,.07],[5.6,.2,.23,.07],[6.1,.15,.16,.05]],
    wing:wingBi,tail:tailBi,holes:[[2.6,3.5,.28,1.4,-.28,.28]],
    fins:[{round:.18,s:[[.2,4.85,1.35,0,.05],[.45,5.25,1.03,0,.09],[1.2,5.62,.68,0,.09]]},{z:1.06,round:.12,start:.12,s:[[.2,5.42,.6,0,.07],[.52,5.46,.52,0,.07]],bare:true}],
    plan:join(plan(wingBi,[.55,1.1,1.65,2.2,2.75],[.15,.45],[[.55,1.6,.76],[1.65,3,.74]]),plan(tailBi,[.5],[.35],[[.15,1.02,.62]])),
    profile:{cuts:[[[5.95,1.3],[5.95,.32]],[[.62,.3],[2,.36],[2,.12],[.62,.08],[.62,.3]]],lines:[...rings([.62,1.4,2.3,3.6,4.3,5,5.6],.5,-.5),[[.6,-.02],[5.9,.06]]]},
    signs:{kind:'red',wing:[2.35,.46,.3],body:[4.4,.1,.22]},
    extra(kit){
      const {rod}=kit,{black,dark,steel}=kit.materials,skin=colour(kit,'cowl'),metal=colour(kit,'metal')
      cockpit(kit,{a:2.6,b:3.5,w:.27,sill:.4,ends:[.46,.5],floor:-.32,seat:[3.12,-.12],glass:{square:2.2,s:[[2.36,.2,.03,.43],[2.6,.27,.27,.41],[2.95,.29,.42,.4],[3.3,.28,.41,.41],[3.6,.22,.26,.43],[4.15,.04,.03,.47]],bars:[.3,.7],hoops:[1,2,4]}})
      // Two cannon lie on top of the nose
      for(const s of both){kit.skin(...kit.rings([[.6,.03,.02,.27],[.85,.075,.05,.3],[1.8,.08,.05,.41],[2.3,.02,.02,.45]],{z:s*.15,around:16,fine:3}),true);rod([.8,.305,s*.15],[.42,.285,s*.15],.02,steel,10);rod([.62,.297,s*.15],[.5,.29,s*.15],.028,black,10);kit.muzzles.push({at:kit.at(.42,.285,s*.15),way:[1,0,0],cal:.02,kind:'burst'})}
      for(const s of both){
        rod([5.6,-.08,s*.1],[5.62,.34,s*.98],.013,metal,6);rod([5.65,.38,s*.96],[5.75,1,s*.03],.013,metal,6)
        // The doors of the wheels under the wing
        const g=[[2.55,-.285,.72],[2.95,-.285,.72],[2.95,-.24,1.3],[2.55,-.24,1.3]].map(([x,y,z])=>[x,y,s*z]);g.forEach((a,i)=>rod(a,g[(i+1)%4],.006,dark,4));rod([2.6,-.09,s*2.6],[2.3,-.09,s*2.6],.01,metal,6)
      }
      kit.skin(...kit.rings([[4.3,.02,.03,-.28],[4.6,.08,.1,-.3],[5.5,.07,.12,-.2],[6,.02,.05,-.12]],{around:18,fine:3}),true);wheel(kit,5.55,-.31,0,.09,.06)
      nozzle(kit,6.27,.05,.15);turned(kit,[[6.05,.155],[6.12,.14]],{y:.05,material:metal,sides:28});rod([-.0+.03,-.05,0],[0,-.05,0],.012,metal,6);strut(kit,[4.1,.44,0],[4.16,.82,0],.07,.025,skin,.04);wires(kit,[[4.16,.8,0],[5.95,1.18,0]])
      for(const x of [1.25,2.15])ball(kit,x,.45,0,[.05,.015,.05],dark);lamps(kit,[2.95,-.06,3.22],[6.25,.75,0])
    },draw:lining
  }
}
