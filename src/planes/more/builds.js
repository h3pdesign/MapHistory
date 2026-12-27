import * as T from 'three'
import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,lamps,lining,radial,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'

// Forms of aircraft for the register, see src/planes/more/index.js: experimental builds and helicopters.
const both=[1,-1],lerp=(a,b,k)=>a+(b-a)*k,letter=(text,x,y,h,colour='#1b1d1f')=>({text,x,y,h,colour,face:'600'}),rings=(xs,top,low)=>xs.map(x=>[[x,top],[x,low]])
/** The four letters of a call sign, which read from left to right on both sides. */
const code=(a,b,[front,fy],[rear,ry],h)=>[[a,front,fy,-1],[b,rear,ry,-1],[b,front,fy,1],[a,rear,ry,1]].map(([text,x,y,only])=>({...letter(text,x,y,h),only}))
/** A place on a wing: rows as in the form, z out, k along the depth. */
const on=(rows,z,k)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],q)+k*lerp(a[2],b[2],q),z]}
/** Joints of wings at zs, spars at a depth, and flaps [from, to, depth of the hinge], for each [rows, zs, spars, flaps]. */
const plan=(...wings)=>{
  const all={lines:[],cuts:[],ribs:[]}
  for(const [rows,zs,spars,flaps] of wings){
    all.lines.push(...zs.map(z=>[on(rows,z,.02),on(rows,z,.98)]),...spars.map(k=>[on(rows,zs[0],k),on(rows,zs.at(-1),k)]))
    all.cuts.push(...flaps.map(([a,b,k])=>[on(rows,a,1),on(rows,a,k),on(rows,b,k),on(rows,b,1)]))
    all.ribs.push(...flaps.map(([a,b,k])=>[[...[k+.02,.98].map(q=>on(rows,a+.1,q)[0]),a+.1],[...[k+.02,.98].map(q=>on(rows,b-.1,q)[0]),b-.1],Math.round((b-a)*4)]))
  }
  return all
}
/** A pod with a jet engine Jumo 004, 3.85 m long, with starter cone and the cone in the nozzle. */
function jet(kit,x,y,z){
  const {rod}=kit,metal=colour(kit,'metal'),black=kit.materials.black
  kit.skin(...kit.rings([[0,.36,.36],[.06,.4,.4],[.3,.44,.45],[.9,.46,.48],[2,.45,.47],[2.9,.41,.42],[3.5,.34,.35],[3.75,.3,.3]].map(([a,w,h])=>[x+a,w,h,y]),{z,around:40,close:false,fine:4}),true)
  turned(kit,[[x+.07,.4],[x-.01,.37],[x,.34],[x+.3,.31],[x+.7,.3]],{y,z,material:metal,sides:32});turned(kit,[[x+.7,.3],[x+.71,.001]],{y,z,material:black})
  turned(kit,[[x,.001],[x+.03,.07],[x+.15,.13],[x+.4,.18],[x+.7,.19]],{y,z,material:colour(kit,'cowl')})
  turned(kit,[[x+3.7,.305],[x+3.8,.285],[x+3.2,.28],[x+3.1,.001]],{y,z,material:colour(kit,'crank'),sides:32});turned(kit,[[x+3.1,.2],[x+3.4,.18],[x+3.85,.001]],{y,z,material:colour(kit,'fins')})
  for(const a of [.85,1.9,2.85])kit.add(new T.TorusGeometry(a<1?.466:a<2?.46:.417,.007,6,40).rotateY(Math.PI/2).translate(...kit.at(x+a,y,z)),kit.materials.dark)
}
/** A rotor with an upright axis, turning like an airscrew: three blades from their hinges, dampers and the wash plate below. */
function rotor(kit,[x,y,z],r,{chord=.3,droop=.045,spin=1,hub=1,skin}){
  const stand=new T.Group(),turn=new T.Group(),c=['metal','crank','red'].map(n=>colour(kit,n)),put=(g,m)=>{const mesh=new T.Mesh(kit.own(g),m);mesh.castShadow=mesh.receiveShadow=true;turn.add(mesh)}
  for(let i=0;i<3;i++){
    const q=i/3*2*Math.PI+.3,arm=(from,to,w,t,m,sides=14)=>put(new T.CylinderGeometry(.5,.5,to-from,sides).scale(t,1,w).rotateY(.12*spin).translate(0,(from+to)/2,0).rotateZ(droop).rotateX(q),m)
    arm(.1*hub,r*.14,.13*hub,.12*hub,c[0]);arm(r*.05,r*.075,.24*hub,.18*hub,c[1]);arm(r*.13,r*.2,chord*.45,.05,skin);arm(r*.18,r*.975,chord,.035,skin,20);arm(r*.975,r,chord*.94,.03,c[2],20)
    put(new T.CylinderGeometry(.018,.018,.3,8).translate(-.12,.24,.11).scale(hub,hub,hub).rotateX(q),c[0])
  }
  for(const [g,m] of [[new T.CylinderGeometry(.13,.17,.26,24).rotateZ(-Math.PI/2),1],[new T.SphereGeometry(.12,20,10).translate(.13,0,0),0],[new T.CylinderGeometry(.24,.24,.04,28).rotateZ(-Math.PI/2).translate(-.2,0,0),0]])put(g.scale(hub,hub,hub),c[m])
  stand.position.set(...kit.at(x,y,z));stand.rotation.z=Math.PI/2;turn.userData.spin=spin;stand.add(turn);kit.group.add(stand);kit.props.push(turn)
}
/** A boom of steel tubes from the body out to a rotor: corners at the root and at the head, with crossing stays. */
function boom(kit,root,head,s,r,n,skin){
  const at=(i,k)=>root[i].map((v,j)=>lerp(v,head[i][j],k)*(j===2?s:1)),m=root.length
  for(let i=0;i<m;i++){
    kit.rod(at(i,0),at(i,1),r,skin,10)
    for(let k=0;k<n;k++){kit.rod(at(i,k/n),at((i+1)%m,(k+1)/n),r*.5,skin,6);if(k)kit.rod(at(i,k/n),at((i+1)%m,k/n),r*.55,skin,6)}
  }
}
/** A wheel on a leg, in a spat if one is asked for: x,y,z of the axle, top of the leg. */
function leg(kit,[x,y,z],top,r,wide,thick=.06){
  kit.rod(top,[top[0]*.3+x*.7,top[1]*.3+y*.7,top[2]*.3+z*.7],thick*1.25,colour(kit,'crank'),14);kit.rod(top,[x,y+.02,z],thick,colour(kit,'metal'),14);wheel(kit,x,y,z,r,wide)
}

const wing335=[[0,4.35,4.1,-.48,.15],[.6,4.4,3.95,-.45,.15],[6.9,5.95,1.45,.12,.1]],tail335=[[0,10.45,2.1,.3,.1],[2.75,11.15,1.15,.34,.08]]
const wing287=[[0,9.1,4.7,-.15,.14],[.95,8.75,4.45,-.1,.14],[10.055,5.35,1.75,.42,.1]],tail287=[[0,14.75,2.6,.45,.1],[4.4,15.35,1.35,1.05,.08]]
const wing1101=[[0,2.75,2.75,.36,.1],[.58,3.22,2.45,.36,.1],[4.12,6.12,1.22,.3,.09]],tail1101=[[0,7.35,1.1,1.0,.08],[1.3,8.35,.62,1.12,.07]]
const hidden=x=>[[0,x,.5,0,.1],[.2,x,.4,0,.1]]
const pale={under:'#8fa4a8',pattern:'splinter',frame:'#4a5240',cowl:'#4a5240',spinner:'#23282a'}

export const builds={
  do335:{
    L:13.85,span:13.8,seed:335,square:2.25,around:60,open:true,round:.35,tailRound:.25,scale:118,low:-1.9,high:2.6,paint:{...pale,top:['#4a5240','#5d6144'],limit:-.12,rise:.35},
    body:[[1,.535,.535,0],[1.5,.56,.6,-.01],[2.3,.56,.69,-.02],[3.1,.58,.8,0],[3.9,.6,.86,.02],[5,.6,.89,.02],[6.5,.6,.87,.03],[8,.57,.81,.06],[9.5,.5,.67,.12],[11,.38,.48,.19],[12.3,.26,.31,.24],[13.12,.19,.2,.25]],
    holes:[[3.9,5.1,.5,2,-.36,.36]],wing:wing335,tail:tail335,
    fins:[{round:.3,s:[[.3,10.35,2.45,0,.08],[.7,10.75,2.1,0,.09],[2.15,11.6,1.15,0,.08]]},{start:.35,round:.02,s:[[-1.55,11.55,1.05,0,.08],[-.2,10.75,2,0,.09],[.1,10.7,2,0,.09]]}],
    plan:plan([wing335,[.8,1.6,2.45,3.3,4.1,4.9,5.7,6.4],[.12,.45],[[.75,3.7,.76],[3.7,6.6,.74]]],[tail335,[.5,1.1,1.7,2.3],[.35],[[.3,2.55,.62]]]),
    profile:{cuts:[[[12.45,2.05],[12.25,.55]],[[12.35,-.1],[12.3,-1.45]],[[1.5,.62],[1.5,-.62]],[[3.3,.6],[3.3,-.75]],[[1.55,-.08],[3.3,-.1]],[[8.6,.6],[8.6,.1],[10.5,.12],[10.5,.5]]],lines:[...rings([5.4,6.2,7,7.8,9.4,10.2],.9,-.8),[[3.3,.3],[10.4,.35]],[[3.3,-.42],[10.6,-.05]],[[11.1,1.35],[12.8,1.35]]],ribs:[[[12.45,12.95,.7],[12.55,12.75,1.9],6],[[12.4,12.75,-.3],[12.4,12.6,-1.3],5]]},
    soot:[[2.4,.3,2.6,.2,.16],[10.3,.42,1.9,.16,.14]],signs:{kind:'cross',wing:[4.7,.45,.5],body:[7,.1,.34],letters:code('VG','PH',[6.05,.08],[7.95,.12],.46)},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'cowl'),metal=colour(kit,'metal'),zinc=colour(kit,'zinc')
      // Ring of the front radiator with its gills
      turned(kit,[[1.06,.55],[.86,.585],[.74,.57],[.7,.53],[.74,.49],[.95,.47]],{material:skin,sides:48});turned(kit,[[.9,.5],[.91,.001]],{material:black,sides:32});for(let i=0;i<16;i++){const q=i/16*2*Math.PI;rod([.88,Math.cos(q)*.32,Math.sin(q)*.32],[.88,Math.cos(q)*.5,Math.sin(q)*.5],.008,metal,5)}
      airscrew(kit,{x:.68,r:1.75,shape:[.075,.18,.14],spinner:[.36,.68,1.1],paint:'#2c332b',tip:'#2c332b',back:.1})
      // The second airscrew behind the tail pushes
      airscrew(kit,{x:13.22,y:.25,r:1.65,shape:[.075,.18,.14],spinner:[.21,.63,1.1],paint:'#2c332b',tip:'#2c332b',back:.1,spin:-1});kit.props.at(-1).rotation.y=Math.PI
      exhausts(kit,{x:1.75,y:.28,z:.52,step:.2,long:.15,r:.045,out:.05});exhausts(kit,{x:8.95,y:.42,z:.46,step:.2,long:.15,r:.042,out:.03,fall:-.005})
      tub(kit,[3.91,5.09,.35,.72,-.25]);board(kit,{x:4.0,y:.68,w:.3,h:.32});airman(kit,{x:4.55,y:.12});box(kit,4.85,.75,0,[.04,.62,.4],zinc,.12);for(const x of [3.92,5.08])box(kit,x,.25,0,[.02,.98,.62],zinc)
      canopy(kit,{square:2.7,s:[[3.3,.2,.03,.78],[3.78,.38,.5,.7],[4.3,.4,.64,.7],[5,.4,.63,.7],[5.55,.36,.48,.7],[6.2,.18,.14,.78]],bars:[.28,.72],hoops:[1,2,3,4],frame:.016})
      // Scoop of the rear radiator under the body
      kit.skin(...kit.rings([[7.05,.38,.24,-.8],[7.25,.42,.28,-.82],[8.3,.42,.28,-.76],[9.4,.36,.2,-.6],[10,.28,.08,-.48]],{square:3.4,around:36,fine:4}),true);box(kit,7.045,-.81,0,[.02,.36,.66],black)
      kit.skin(...kit.rings([[1.9,.02,.02,.5],[2.05,.11,.1,.52],[2.6,.1,.09,.56],[3,.02,.02,.62]],{z:-.47,around:16,fine:3}),true);ball(kit,1.95,.52,-.47,[.03,.07,.08],black)
      // One cannon through the airscrew, two above the engine
      rod([.12,0,0],[-.03,0,0],.034,black,12);kit.muzzles.push({at:kit.at(-.04,0,0),way:[1,0,0],cal:.03,kind:'burst'})
      for(const s of both){rod([1.62,.56,s*.17],[1.3,.56,s*.17],.022,black,10);ball(kit,1.7,.56,s*.17,[.28,.05,.05],skin);kit.muzzles.push({at:kit.at(1.28,.56,s*.17),way:[1,0,0],cal:.015,kind:'burst'});for(const [a,b] of [[.75,2.2],[2.2,2.25]])rod([5,-.68+a*.09,s*a],[7,-.66+b*.09,s*b],.006,black,5)}
      rod([5.95,.04,-6],[5.2,.04,-6],.014,metal,8);wires(kit,[[5.9,.95,0],[11.75,2.1,0]]);kit.add(new T.TorusGeometry(.14,.012,8,28).translate(...kit.at(8.4,1,0)),metal);lamps(kit,[6.1,.13,6.85],[12.8,1.75,0])
    },draw:lining
  },
  ju287:{
    L:18.3,span:20.11,seed:287,square:2.7,around:64,open:true,round:.5,tailRound:.35,scale:92,low:-2.3,high:4.2,paint:{...pale,top:['#46503f','#3a4438'],limit:-.35,rise:.3},
    body:[[1.75,.86,1.02,0],[2.4,.9,1.1,0],[4,.92,1.13,0],[8,.92,1.13,0],[11,.88,1.06,.04],[13.5,.7,.85,.14],[15.5,.48,.6,.27],[17,.3,.38,.38],[18,.14,.18,.45],[18.27,.04,.05,.46]],
    wing:wing287,tail:tail287,fins:[{round:.3,s:[[.7,13.9,3.2,0,.06],[1,14.6,2.75,0,.08],[1.5,15,2.4,0,.09],[3.55,15.75,1.35,0,.08]]}],
    plan:plan([wing287,[1.1,2.1,3.2,4.6,5.7,6.8,7.9,9],[.15,.5],[[1.05,5.2,.76],[5.2,9.6,.75]]],[tail287,[.8,1.6,2.4,3.2,3.9],[.3],[[.5,4.15,.62]]]),
    profile:{cuts:[[[16.65,3.45],[16.9,.85]],[[4.9,-.75],[7.1,-.75],[7.1,-1.1]],[[10.6,.35],[11.4,.35],[11.4,-.5],[10.6,-.5],[10.6,.35]]],lines:[...rings([2.4,3.3,4.2,5.1,6,7,8,9.4,10.6,12,13.2,14.4,15.6],1.2,-1.2),[[1.8,.5],[15.5,.6]],[[1.8,-.5],[15.5,.05]],[[15.4,2.3],[17.4,2.3]]],ribs:[[[16.95,17.5,1.1],[16.72,17.1,3.3],9]]},
    windows:[{x:3.1,y:.45,n:1,w:.45,h:.36},{x:9,y:.55,n:2,step:.8,w:.32,h:.28}],
    signs:{kind:'cross',wing:[7.2,.45,.7],body:[13.35,.4,.38],letters:code('RS','RA',[12.25,.4],[14.45,.42],.5)},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'cowl'),metal=colour(kit,'metal'),spat=(rows,z)=>kit.skin(...kit.rings(rows,{z,square:2.4,around:32,fine:4}),true)
      // The glazed cabin of a Heinkel He 177 with two pilots
      kit.cabin({s:[[.02,.06,.06,-.15],[.12,.3,.32,-.14],[.35,.5,.56,-.1],[.75,.68,.8,-.05],[1.25,.8,.95,0],[1.76,.86,1.02,0]],square:2.5,bars:[0,.125,.25,.375,.5,.625,.75,.875]})
      box(kit,1.78,0,0,[.03,1.45,1.2],colour(kit,'zinc'));box(kit,1.25,-.62,0,[.95,.03,1.25],black);for(const s of both){const k=beside(kit,s*.36);board(k,{x:.72,y:.0,w:.24,h:.26});airman(k,{x:1.36,y:-.3,vest:false})}
      ball(kit,2.55,1.12,0,[.42,.2,.3],kit.materials.glass);for(const a of [-.2,.2])rod([2.55+a,1.1,.28],[2.55+a,1.1,-.28],.012,kit.materials.frame)
      for(const s of both){
        // Two jets beside the nose, two under the wing, each of these with a rocket for the start below
        jet(kit,2.75,-.32,s*1.42);strut(kit,[4.1,-.25,s*.8],[4.1,-.25,s*1.2],1.7,.22,skin)
        jet(kit,8.5,-.78,s*4.4);strut(kit,[9.4,-.6,s*4.4],[9.4,.02,s*4.4],2.3,.2,skin)
        turned(kit,[[9.3,.001],[9.4,.13],[9.7,.2],[10.9,.2],[11.05,.15],[11.25,.17]],{y:-1.52,z:s*4.4,material:colour(kit,'under')});for(const x of [9.75,10.75])rod([x,-1.2,s*4.4],[x,-1.35,s*4.4],.03,black)
        // Fixed wheels: a pair from a Liberator in front, two large ones of a Ju 352 behind, all in spats
        leg(kit,[3.6,-2.05,s*.42],[3.75,-1,s*.42],.38,.24,.07);spat([[3.05,.03,.05,-1.92],[3.2,.19,.27,-1.9],[3.6,.23,.36,-1.86],[4.1,.2,.28,-1.85],[4.65,.03,.04,-1.82]],s*.42);strut(kit,[3.8,-1.05,s*.42],[3.75,-1.85,s*.42],.55,.18,skin)
        leg(kit,[10,-2.05,s*2.15],[10.1,-.2,s*1.9],.68,.42,.1);spat([[9.05,.05,.08,-1.82],[9.3,.28,.42,-1.78],[10,.36,.58,-1.68],[10.8,.3,.45,-1.66],[11.7,.03,.05,-1.55]],s*2.15);strut(kit,[10.2,-.25,s*1.95],[10.1,-1.6,s*2.14],1.05,.28,skin);rod([10.1,-1.2,s*2.05],[10.1,-.7,s*.85],.05,skin,10)
        rod([5.8,.36,s*9.3],[5.1,.36,s*9.3],.014,metal,8)
      }
      // Camera on the back that filmed the threads of wool on the wing, parachute box at the tail
      strut(kit,[13.2,.9,0],[13.2,1.6,0],.3,.1,skin);box(kit,13.15,1.68,0,[.34,.2,.2],black)
      wires(kit,[[3.4,1.75,0],[16.1,3.5,0]]);strut(kit,[3.4,1.05,0],[3.4,1.78,0],.1,.03,skin);lamps(kit,[5.9,.43,10],[18.28,.46,0])
    },draw:lining
  },
  fa223:{
    L:12.25,span:24.5,seed:223,square:3,around:56,open:true,round:.1,scale:88,low:-1.7,high:3.2,paint:{...pale,top:['#4b5444'],side:'#4b5444',limit:-.45,rise:.5},
    body:[[1.55,.72,.93,0],[2.2,.76,.97,0],[3.6,.76,.97,0],[4.05,.76,.95,.02]],wing:hidden(3),
    fins:[{round:.2,s:[[.35,9.6,2.2,0,.05],[.7,10.05,1.95,0,.08],[1.95,10.75,1.4,0,.08]]},{start:.2,round:.02,s:[[-.45,10.7,.95,0,.06],[.3,10.3,1.6,0,.07]]}],
    profile:{cuts:[[[11.35,2],[11.2,-.4]],[[1.9,.75],[2.8,.75],[2.8,-.75],[1.9,-.75],[1.9,.75]]],lines:[[[3.4,.95],[3.4,-.95]],...rings([5.6,6.6,7.6,8.6,9.6],1,-1),[[5,.4],[11,.4]],[[5,-.35],[11,.12]]],ribs:[[[11.4,11.95,-.2],[11.45,11.95,1.85],8],[[5.1,9.8,-.3],[5.1,9.8,.55],7]]},
    windows:[{x:2.35,y:.35,w:.62,h:.5},{x:3.15,y:.35,w:.4,h:.5}],soot:[[5.6,-.45,3,.25,.18]],signs:{kind:'cross',body:[7.4,.1,.34],letters:code('GW','PA',[6.5,.12],[8.3,.14],.42)},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),metal=colour(kit,'metal'),crank=colour(kit,'crank'),blade=kit.plain('#a9a58f',{roughness:.7})
      kit.cabin({s:[[.02,.08,.1,-.12],[.15,.32,.4,-.11],[.45,.52,.66,-.07],[.95,.66,.85,-.02],[1.56,.72,.93,0]],square:2.6,bars:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9]})
      box(kit,1.3,-.6,0,[1.5,.03,1.15],black);for(const s of both)airman(beside(kit,s*.33),{x:1.45,y:-.28,vest:false});board(beside(kit,-.33),{x:.85,y:.0,w:.2,h:.26});box(kit,1.95,-.1,0,[.03,1.3,1],colour(kit,'zinc'))
      rod([.62,-.05,.3],[.05,-.03,.3],.026,black,10);rod([.05,-.03,.3],[-.38,-.02,.3],.015,kit.materials.steel,10);kit.muzzles.push({at:kit.at(-.38,-.02,.3),way:[1,.02,0],cal:.0079,kind:'mg'})
      // The engine lies in the middle of the body; the gap round it takes its cooling air
      turned(kit,[[4.06,.7],[4.1,.62],[4.75,.62]],{material:black,sides:36});radial(kit,{x:4.1,r:.6,lip:.02,nose:.1,shaft:.02});for(let i=0;i<10;i++){const q=i/10*2*Math.PI;rod([3.95,Math.sin(q)*.78,Math.cos(q)*.66],[4.75,Math.sin(q)*.78,Math.cos(q)*.66],.022,skin,8)}
      kit.skin(...kit.rings([[4.68,.76,.92,.02,2.8],[4.85,.78,.95,.02,2.8],[5.6,.74,.92,.03,2.6],[7,.6,.76,.1,2.5],[8.5,.44,.56,.2,2.4],[10,.28,.38,.3,2.3],[11.2,.14,.24,.38,2.2],[11.55,.03,.1,.4,2.2]],{square:2.6,around:52,close:'tail'}))
      turned(kit,[[4.7,.72],[4.72,.001]],{material:black,sides:32})
      for(const s of both){
        const z=s*6.25,hub=[4.72,1.72,z],in4=[[4,.82,.45],[5.35,.8,.42],[5.35,-.05,.66],[4,-.05,.68]],out=[[4.5,1.42,6.05],[4.95,1.42,6.05],[4.95,1.12,6.05],[4.5,1.12,6.05]]
        boom(kit,in4,out,s,.038,6,skin);rod([4.72,.55,s*.6],[4.72,1.28,s*6.05],.05,crank,12)
        ball(kit,4.72,1.28,z,[.36,.24,.3],skin);rod([4.72,1.3,z],[4.72,1.66,z],.09,crank,18);for(const a of [.2,-.2])rod([4.72+a,1.42,z],[4.72+a*.95,1.56,z],.018,metal,8)
        rotor(kit,hub,6,{chord:.42,spin:s,skin:blade})
        leg(kit,[5.25,-1.42,s*1.35],[5.2,-.35,s*.72],.36,.2,.05);rod([5.2,-.85,s*.5],[5.25,-1.36,s*1.25],.035,metal,10);rod([3.9,-.78,s*.5],[5.2,-1.3,s*1.25],.03,metal,10)
        exhausts(kit,{x:5.15,y:-.62,z:.66,n:1,long:.3,r:.05,out:.08})
        // The tailplane sits on top of the fin, held by stays
        kit.skin(...kit.blade([[0,10.6,1.3,1.95,.1],[1.55,10.75,1.05,1.95,.09]],{round:.3,side:s}),true,true);rod([11,.6,s*.12],[11.1,1.9,s*1.05],.022,skin,8)
      }
      rod([1.8,-.9,0],[1.75,-1.15,0],.06,crank,12);for(const s of both)rod([1.75,-1.12,s*.13],[1.7,-1.48,s*.13],.022,metal,8);wheel(kit,1.7,-1.5,0,.28,.15);leg(kit,[10.9,-.8,0],[10.95,-.35,0],.16,.1,.03)
      wires(kit,[[4.72,1.4,6.1],[4.72,1.4,-6.1]],[[5.6,.98,0],[10.9,2,0]]);rod([.3,-.55,-.3],[-.1,-.55,-.3],.012,metal,8);lamps(kit,[4.5,1.3,6.6],[12.2,1.95,0])
    },draw:lining
  },
  fw61:{
    L:7.3,span:14.3,seed:61,square:2.7,around:44,open:true,round:.1,scale:128,low:-1.6,high:2,paint:{top:['#c3c6c3'],side:'#c3c6c3',under:'#b6bab8',frame:'#9da2a0',cowl:'#a9aeac',spinner:'#a9aeac',limit:-1.5},
    body:[[.72,.3,.32,0],[1.1,.36,.4,0],[1.8,.39,.45,.01],[2.8,.4,.47,.02],[3.7,.36,.42,.03],[4.8,.26,.33,.05],[6,.14,.22,.08],[6.85,.04,.14,.1]],
    holes:[[2.85,3.55,.25,1,-.27,.27]],wing:hidden(1.6),
    fins:[{round:.2,s:[[.1,5.6,1.5,0,.04],[.4,6,1.25,0,.06],[1.1,6.3,.95,0,.07]]}],
    profile:{cuts:[[[6.75,1.15],[6.7,-.05]]],lines:[...rings([1.15,2,2.7,4,4.7,5.4],.5,-.5),[[1.2,.2],[6.2,.18]],[[1.2,-.18],[6.2,-.0]]],ribs:[[[6.78,7.2,.15],[6.8,7.2,1],6],[[3.9,6,-.15],[3.9,6,.2],4]]},
    signs:{letters:[letter('D-EKRA',4.85,.05,.36)]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),metal=colour(kit,'metal'),crank=colour(kit,'crank'),black=kit.materials.black,blade=kit.plain('#d8d3bf',{roughness:.7})
      // Seven bare cylinders of the Bramo and the short airscrew that only cools them
      turned(kit,[[.74,.3],[.6,.27],[.56,.2],[.34,.2],[.28,.15],[.2,.06],[.12,.045],[.1,.001]],{material:crank,sides:32})
      for(let i=0;i<7;i++){
        const q=i/7*2*Math.PI,at=(x,k,a=0)=>[x,Math.cos(q)*k-Math.sin(q)*a,Math.sin(q)*k+Math.cos(q)*a]
        rod(at(.46,.18),at(.46,.42),.05,colour(kit,'fins'),14);for(let k=0;k<9;k++)rod(at(.46,.22+k*.024),at(.46,.228+k*.024),k>5?.082:.074,k>5?crank:colour(kit,'fins'),16)
        for(const a of [-.035,.035]){rod(at(.34,.17,a*.8),at(.38,.42,a),.008,metal,6);ball(kit,...at(.43,.435,a),[.06,.022,.022],crank)}
        rod(at(.52,.38,.05),at(.72,.33,.1),.02,colour(kit,'red'),8)
      }
      airscrew(kit,{x:.16,r:.52,blades:2,shape:[.12,.24,.2],spinner:false,paint:'#6b4a2b',tip:'#6b4a2b'})
      tub(kit,[2.86,3.54,.26,.32,-.3]);board(kit,{x:2.93,y:.32,w:.21,h:.2});airman(kit,{x:3.3,y:-.12,vest:false})
      canopy(kit,{square:2,s:[[2.62,.2,.02,.46],[2.86,.24,.24,.42]],bars:[.3,.7],hoops:[1],frame:.01});ball(kit,3.72,.44,0,[.32,.16,.18],skin)
      for(const s of both){
        const hub=[1.95,1.42,s*3.65]
        boom(kit,[[1.35,.33,.17],[2.5,.38,.18],[1.95,-.2,.33]],[[1.8,1.18,3.55],[2.1,1.18,3.55],[1.95,1.0,3.55]],s,.024,5,skin);rod([1.95,.15,s*.35],[1.95,1.12,s*3.6],.028,crank,10)
        rod([1.4,-.35,s*.3],[1.88,1.02,s*2.9],.02,skin,8);ball(kit,1.95,1.12,s*3.65,[.2,.15,.17],skin);rod([1.95,1.1,s*3.65],[1.95,1.36,s*3.65],.055,crank,14)
        rotor(kit,hub,3.5,{chord:.26,hub:.6,spin:s,skin:blade})
        leg(kit,[2.45,-1.02,s*.98],[2.35,.1,s*.42],.27,.13,.035);rod([1.75,-.35,s*.3],[2.4,-.98,s*.88],.022,metal,8);rod([2.9,-.38,s*.3],[2.5,-.98,s*.88],.022,metal,8)
        kit.skin(...kit.blade([[0,6.05,1,1.1,.08],[1.05,6.2,.75,1.1,.07]],{round:.3,side:s}),true,true);rod([6.3,.2,s*.08],[6.4,1.06,s*.7],.014,skin,8)
      }
      rod([.95,-.3,0],[.85,-.95,0],.03,metal,10);wheel(kit,.85,-1.05,0,.2,.1,'z',.18);rod([1.6,-.4,0],[.86,-.86,0],.018,metal,8)
      rod([6.5,-.02,0],[6.75,-.3,0],.022,metal,8);wheel(kit,6.78,-.34,0,.08,.05);wires(kit,[[1.95,1.2,3.6],[1.95,1.2,-3.6]],[[1.95,1.1,3.5],[.9,-.3,.1]],[[1.95,1.1,-3.5],[.9,-.3,-.1]])
    },draw:lining
  },
  p1101:{
    L:9.13,span:8.24,seed:1101,square:2.05,around:64,open:true,round:.2,tailRound:.15,scale:170,low:-1.5,high:2.5,paint:{top:['#9aa19c'],side:'#9aa19c',under:'#aab0ac',frame:'#6d746f',cowl:'#9aa19c',limit:-.55,metal:true},
    body:[[.1,.36,.36,-.12],[.5,.47,.49,-.1],[1.2,.57,.64,-.04],[2,.62,.73,0],[3,.63,.75,0],[4,.6,.73,.02],[5,.5,.62,.08],[5.8,.38,.44,.22],[6.6,.27,.29,.4],[7.6,.19,.22,.56],[8.5,.11,.15,.68],[8.85,.04,.06,.74]],
    holes:[[1.45,2.4,.4,2,-.31,.31]],wing:wing1101,tail:tail1101,
    fins:[{round:.2,s:[[.7,6.85,1.6,0,.05],[1,7.25,1.4,0,.08],[1.95,8.2,.85,0,.08]]}],
    plan:plan([wing1101,[.75,1.4,2,2.6,3.2,3.75],[.15,.5],[[.75,2.3,.74],[2.3,3.95,.74]]],[tail1101,[.45,.85],[.35],[[.2,1.2,.62]]]),
    profile:{cuts:[[[8.72,1.95],[8.35,.95]],[[4.55,.55],[4.55,-.55]],[[.62,.4],[.62,-.6]],[[2.9,.1],[4.2,.1],[4.2,-.5],[2.9,-.5],[2.9,.1]]],lines:[...rings([1.3,2.6,3.6,5.2,6,6.8,7.5],.8,-.8),[[.7,.18],[7.8,.55]],[[.7,-.4],[5.2,-.3]]],ribs:[[[8.45,8.7,1.05],[8.74,9,1.85],5]]},
    signs:{kind:'cross',letters:[]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,metal=colour(kit,'metal'),crank=colour(kit,'crank'),zinc=colour(kit,'zinc'),skin=colour(kit,'skin')
      turned(kit,[[.12,.36],[.02,.345],[0,.32],[.05,.295],[.6,.29],[1,.28]],{y:-.12,material:metal,sides:40});turned(kit,[[1,.29],[1.01,.001]],{y:-.12,material:black,sides:32});turned(kit,[[.62,.001],[.7,.08],[.95,.13]],{y:-.12,material:crank})
      // Nozzle of the jet under the boom of the tail
      kit.skin(...kit.rings([[4.3,.42,.42,-.28],[4.9,.4,.4,-.28],[5.4,.34,.34,-.27],[5.75,.29,.29,-.26]],{around:36,close:false,fine:4}),true)
      turned(kit,[[5.7,.3],[5.85,.275],[5.3,.27],[5.2,.001]],{y:-.26,material:crank,sides:32});turned(kit,[[5.2,.19],[5.5,.17],[5.98,.001]],{y:-.26,material:colour(kit,'fins')})
      tub(kit,[1.46,2.39,.3,.56,.05]);board(kit,{x:1.52,y:.56,w:.25,h:.22,stick:false});airman(kit,{x:2.05,y:.08,vest:false});for(const x of [1.47,2.38])box(kit,x,.32,0,[.02,.6,.54],zinc)
      canopy(kit,{square:2.3,s:[[1.02,.14,.02,.6],[1.4,.32,.4,.55],[1.8,.34,.5,.55],[2.35,.33,.46,.56],[2.9,.25,.26,.62],[3.4,.08,.05,.74]],bars:[],hoops:[1,3],frame:.016});rod([1.02,.62,0],[1.4,.95,0],.012,kit.materials.frame)
      // Wheels as she stood in her hall
      leg(kit,[1.35,-1.2,0],[1.55,-.55,0],.23,.13,.045);for(const s of both){leg(kit,[4.25,-1.12,s*.78],[4.05,-.3,s*.42],.31,.18,.05);box(kit,3.7,-.78,s*.4,[.7,.46,.02],skin,0,-s*.25);box(kit,1.75,-.78,s*.17,[.5,.3,.015],skin,0,-s*.12);kit.add(new T.CylinderGeometry(.16,.16,.02,24).translate(...kit.at(3.66,.455,s*.72)),crank)}
      rod([.1,-.3,.3],[-.05,-.3,.3],.01,metal,6);lamps(kit,[6.7,.3,4.05],[8.91,1.6,0])
    },draw:lining
  }
}
