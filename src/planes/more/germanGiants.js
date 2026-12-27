import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,flexible,gills,gunTurret,lamps,lining,radial,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'
import {germanBombers} from '../germanLarge.js'

const both=[1,-1],lerp=(a,b,k)=>a+(b-a)*k,steps=(from,n,by)=>Array.from({length:n},(_,i)=>from+i*by)
/** A machine gun from its mount to its muzzle. */
function gun(kit,a,b,r=.014,kind='mg'){
  const p=k=>a.map((v,i)=>v+(b[i]-v)*k),l=Math.hypot(...a.map((v,i)=>v-b[i])),way=a.map((v,i)=>(b[i]-v)/l)
  kit.rod(a,p(.4),r*2.2,kit.materials.black,10);kit.rod(p(.4),b,r,kit.materials.steel,10);for(let i=0;i<4;i++)kit.rod(p(.46+i*.1),p(.5+i*.1),r*1.5,kit.materials.black,10)
  kit.muzzles.push({at:kit.at(...b),way:[-way[0],way[1],way[2]],cal:r>.02?.02:.0079,kind})
}
/** Two pilots side by side with their instruments and wheels. */
function pilots(kit,{x,y,z=.36,far=.6,w=.62}){
  board(kit,{x:x-far,y:y+.42,w,h:.32,stick:false})
  for(const s of both){const k=beside(kit,s*z);airman(k,{x,y,vest:false,cap:'#22262b'});k.rod([x-.42,y-.2,0],[x-.38,y+.24,0],.018,kit.materials.black,8);k.rod([x-.38,y+.24,-.13],[x-.38,y+.24,.13],.016,kit.materials.black,8)}
}
/** A point [x, z] of a wing, k along its chord. */
const on=(rows,z,k)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=z)),a=rows[i-1],b=rows[i],u=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],u)+lerp(a[2],b[2],u)*k,z]}
/** Lines of the wing and the tail: ribs, spars, and the gaps before the parts that move, each [first z, last z, place on the chord]. */
function plan(wing,tail,moves,elevator,step=1.2){
  const gap=rows=>([a,b,k])=>[on(rows,a,1),on(rows,a,k),on(rows,b,k),on(rows,b,1)],end=rows=>rows.at(-1)[0]-.4,spar=(rows,k)=>rows.map(r=>on(rows,Math.min(r[0],end(rows)),k)),ribs=(rows,n)=>steps(rows[0][0]+n,Math.floor((end(rows)-rows[0][0])/n),n).map(z=>[on(rows,z,.02),on(rows,z,.98)])
  return {cuts:[...moves.map(gap(wing)),...elevator?[gap(tail)(elevator)]:[]],lines:[...[.12,.36,.62].map(k=>spar(wing,k)),...tail?[spar(tail,.3),...ribs(tail,step*.7)]:[],...ribs(wing,step)]}
}
const frames=(from,to,n,high,low)=>steps(from,n,(to-from)/(n-1)).map(x=>[[x,high],[x,low]])
/** Glass all around a body with its frames. rows as those of a body, bars: places along its outline, 0 to starboard, .25 on top. */
function glazed(kit,rows,{z=0,square=2.2,bars,frame=.018,n=28,off=()=>0,hoops=rows.map((_,i)=>i).slice(1)}){
  const [p,index]=kit.rings(rows,{square,around:36,fine:4,z}),e=2/square,at=([x,w,h,y],u)=>{const q=u*Math.PI*2,m=Math.sin(q),c=Math.cos(q);return [x,y+h*Math.sign(m)*Math.abs(m)**e+off(x),z+w*Math.sign(c)*Math.abs(c)**e]}
  kit.add(kit.solid(p.map(([x,y,a])=>[x,y+off(x),a]),index),kit.materials.glass)
  for(const u of bars)for(let i=0;i<rows.length-1;i++)kit.rod(at(rows[i],u),at(rows[i+1],u),frame,kit.materials.frame,6)
  for(const k of hoops)for(let i=0;i<n;i++)kit.rod(at(rows[k],i/n),at(rows[k],(i+1)/n),frame*1.1,kit.materials.frame,6)
}
/** A dark German airscrew. Its spinner takes light on both sides like the blades, so that they join into one mesh. */
function screw(kit,o){kit.materials.spinner.side=2;airscrew(kit,{paint:'#26302a',tip:'#26302a',...o})}
/** Rings that are open in front. A point deep inside closes them, so that the model still knows which side is outside. */
function pod(kit,rows,opts,own=true){const [p,index]=kit.rings(rows,{around:32,fine:4,...opts}),[x,y]=[rows[0][0],rows[0][3]];p[p.length-2]=[x+5,y,opts.z||0];kit.skin(p,index,own)}
/** The face of a radial engine in few triangles, for types with four or six of them. */
function face(kit,{x,y,z,r,cylinders,rows}){
  const c=n=>colour(kit,n),off=(q,k)=>[y+Math.cos(q)*k,z+Math.sin(q)*k]
  turned(kit,[[x+.01,r+.05],[x-.018,r+.025],[x+.01,r+.003],[x+.12,r*1.04]],{y,z,material:c('cowl'),sides:36});turned(kit,[[x+.12,r*1.04],[x+.6,r*1.1],[x+.6,.02]],{y,z,material:kit.materials.black,sides:24})
  turned(kit,[[x+.3,r*.44],[x+.05,r*.4],[x-.02,r*.28],[x-.12,r*.18],[x-.25,.06]],{y,z,material:c('crank')});turned(kit,[[x+.03,r*.5],[x+.045,r*.53],[x+.06,r*.5]],{y,z,material:c('brass')})
  for(let i=0;i<cylinders;i++){
    const row=rows>1&&i%2?.2:0,q=i/cylinders*2*Math.PI,px=x+.17+row,t=Math.min(.105,r*Math.PI/cylinders*(rows>1?.62:.38))
    kit.rod([px,...off(q,r*.34)],[px,...off(q,r)],t*.75,c('fins'),7);for(const k of [.55,.68,.81,.93])kit.rod([px,...off(q,r*k)],[px,...off(q,r*k+.02)],t*(k>.8?1.15:1),c(k>.8?'crank':'fins'),9)
    for(const s of rows>1?[1]:both)kit.rod([px-.1,...off(q+s*.05,r*.42)],[px-.08,...off(q+s*t*.8/r,r*.95)],.011,c('metal'),4)
  }
}
/** A radial engine in its cowling with the nacelle behind it. x, y of its lip, r the opening, R the cowling, end: more rows [x behind the lip, half width, half height, y above the middle]. */
function star(kit,{x,y,z=0,r,R=r*1.16,cowl=1.2,end,prop,blades=3,spinner=null,shape,twin=1,cylinders=9,open=.05,fine,ahead=.26,pipes=true}){
  const pipe=kit.pipe??=kit.plain('#4a3d34',{metalness:.45,roughness:.45})
  pod(kit,[[x,r*1.05,r*1.05,y],[x+.1,R*.98,R*.98,y],[x+.32,R,R,y],[x+cowl,R*.98,R*.98,y],[x+cowl+.02,R*.88,R*.88,y],...end.map(([a,w,h,d])=>[x+a,w,h,y+d])],{z})
  if(fine)radial(kit,{x,y,z,r,rows:twin,cylinders,deep:.6,lip:.05,nose:.2,shaft:.1});else face(kit,{x,y,z,r,cylinders,rows:twin})
  screw(kit,{x:x-ahead,y,z,r:prop,blades,spinner,shape})
  gills(kit,{x:x+cowl-.05,y,z,r:[R*.98,R*.98],long:.2,open,n:18})
  if(pipes)for(const s of both){kit.rod([x+cowl-.05,y-R*.62,z+s*R*.62],[x+cowl+.55,y-R*.68,z+s*R*.66],.07,pipe,10);kit.rod([x+cowl+.54,y-R*.68,z+s*R*.66],[x+cowl+.56,y-R*.68,z+s*R*.66],.056,kit.materials.dark,10)}
}
/**
 * A flying boat's hull. rows of [x, half width, deck, chine, keel, square of the top]; the same x twice makes a step.
 */
function hull(kit,rows){
  const up=26,down=4,list=[]
  rows.forEach((a,i)=>{
    const b=rows[i+1];if(!b)return list.push(a);const w=b[0]-a[0];if(w<.05)return list.push(a,a)
    const p=i&&a[0]-rows[i-1][0]>.05?rows[i-1]:a,n=rows[i+2]&&rows[i+2][0]-b[0]>.05?rows[i+2]:b,m=Math.max(2,Math.min(10,Math.ceil(w/.5)))
    if(p===a&&i)list.push(a)
    for(let k=0;k<m;k++){const u=k/m;list.push(a.map((v,j)=>{if(!j)return v+w*u;const m0=(b[j]-p[j])/(b[0]-p[0])*w,m1=(n[j]-v)/(n[0]-a[0])*w;return (2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*m0+(3*u*u-2*u**3)*b[j]+(u**3-u*u)*m1}))}
  })
  const ring=([x,w,top,low,keel,sq=2.6])=>[...steps(0,up+1,1).map(i=>{const q=i/up*Math.PI,c=Math.cos(q);return [x,low+(top-low)*Math.sin(q)**(2/sq),w*Math.sign(c)*Math.abs(c)**(2/sq)]}),...steps(0,down+1,1).map(i=>[x,lerp(low,keel,(i/down)**.85),-w*(1-i/down)]),...steps(0,down+1,1).map(i=>[x,lerp(keel,low,1-(1-i/down)**.85),w*i/down])]
  const points=list.flatMap(ring),n=up+2*down+3,index=[]
  for(let r=0;r<list.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,a=r*n;index.push(a+i,a+n+j,a+j,a+i,a+n+i,a+n+j)}
  for(const [r,o] of [[0,0],[list.length-1,1]]){const [x,,top,,keel]=list[r],m=points.push([x,(top+keel)/2,0])-1;for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;index.push(...o?[a,m,b]:[a,b,m])}}
  kit.skin(points,index)
}
const mast=(kit,x,y,h,...to)=>{kit.rod([x,y,0],[x+.05,y+h,0],.028,colour(kit,'skin'),8);wires(kit,...to.map(b=>[[x+.05,y+h-.03,0],b]))}
const pitot=(kit,x,y,z)=>kit.rod([x+1,y,z],[x-.7,y,z],.018,colour(kit,'metal'),8)
const green=['#3f4a3d','#343d33'],land={top:green,under:'#8fa9b5',pattern:'splinter',limit:-.15,rise:.1,frame:'#3f4a3d',cowl:'#3f4a3d',spinner:'#2f3a30'},sea={...land,top:['#3c4a4c','#33403f'],frame:'#3c4a4c',cowl:'#3c4a4c'}

// The BV 141 stands with the middle of its wing at z 0: the boom with the engine to port, the cabin to starboard.
const boom=-.76,cabin=1.65,wing141=[[0,2.6,3.15,-.05,.17],[4.9,2.6,3.15,-.05,.17],[8.73,3.3,2.05,.62,.11]],tail141=[[.76,12.35,1.45,.42,.1],[4.5,12.8,.85,.42,.09]]
const wing323=[[0,4.2,8.4,2.72,.155],[1.7,4.3,8.2,2.72,.155],[13.8,4.9,5.45,2.72,.155],[27.5,5.95,2,4.45,.13]],tail323=[[0,24.3,3.2,.85,.08],[7.7,25.4,1.7,.95,.08]]

// Two He 111 with their middles this far to each side, and a wing between them
const he=germanBombers.he111,apart=6.35,wing111=[[0,2.1,4.9,-.38,.16],[3.6,2.1,4.9,-.39,.16],[4.7,2.1,4.42,-.4,.18],[5.45,2.1,5.3,-.4,.16],...he.wing.map(([z,...r])=>[z+apart,...r])],outer=list=>list.map(p=>p.map(([x,z])=>[x,z+apart])),inner=list=>list.map(p=>p.map(([x,z])=>[x,apart-z]))
const wing222=[[0,13.4,6.3,2.15,.16],[2,13.4,6.3,2.15,.16],[13,13.7,6.3,2.15,.155],[23,14.8,4.1,3.1,.11]],tail222=[[0,33,3.9,3.65,.09],[7,35.4,1.4,3.65,.08]]
const wing177=[[0,5.7,5.1,-.1,.17],[4.6,5.8,4.85,-.1,.17],[15.72,6.75,2.1,.85,.1]],tail177=[[0,17.8,3.15,.62,.1],[4.55,19.35,1.4,.62,.08]]
const wing264=[[0,6.6,4.8,.5,.17],[1.2,6.65,4.7,.5,.17],[21.5,8.7,1.25,1.75,.1]],tail264=[[0,17.7,2.6,.95,.09],[4.4,18.3,1.8,1.45,.09]]

export const germanGiants={
  bv141:{
    L:13.95,span:17.46,round:.6,scale:110,low:-1.6,high:2.4,seed:141,paint:land,
    body:[[3.6,.2,.08,-.05],[4.6,.2,.08,-.05]],wing:wing141,fins:[],
    plan:plan(wing141,tail141,[[5,8.3,.76],[.1,4.8,.8]],[.95,4.2,.6],.8),
    profile:{cuts:[[[13.35,1.6],[13.35,-.9]]],lines:[...frames(2.4,12.4,11,.8,-.9),[[2.2,.3],[13,.05]],[[2.2,-.3],[13,-.25]]]},soot:[[2.2,-.3,3,.35,.1]],
    signs:{kind:'cross',wing:[6.6,.45,.62],body:[9.3,-.13,.36]},
    extra(kit){
      const {rod}=kit,b=beside(kit,boom),g=beside(kit,cabin),dark=kit.materials.dark,zinc=colour(kit,'zinc'),skin=colour(kit,'skin')
      // The boom with engine, fin and the tailplane to port
      kit.skin(...kit.rings([[2.05,.6,.61,-.01],[2.6,.66,.63,-.02],[4,.66,.61,-.04],[6,.57,.6,-.06],[8,.47,.53,-.12],[10,.36,.43,-.17],[11.8,.26,.34,-.2],[13,.14,.28,-.22],[13.9,.03,.2,-.22]],{z:boom,square:2.2,around:44,close:'tail'}))
      star(kit,{x:.62,y:0,z:boom,r:.56,R:.66,cowl:1.4,end:[[1.7,.58,.6,0],[2.3,.4,.4,0]],prop:1.95,spinner:[.3,.55,.8],shape:[.07,.16,.12],twin:2,cylinders:7,fine:true,ahead:.07,pipes:false})
      exhausts(b,{x:2.05,y:-.36,z:.52,n:3,step:.16,long:.22,out:.06});box(b,1.5,.66,0,[1.1,.09,.3],skin);box(b,.94,.67,0,[.02,.07,.26],dark)
      kit.skin(...kit.blade([[-.8,13.2,.5,0,.08],[-.3,12.9,.95,0,.09],[.35,12.75,1.18,0,.09],[1.5,13.12,.8,0,.08]],{upright:true,z:boom,round:.18,start:.12}))
      kit.skin(...kit.blade(tail141,{side:-1,round:.35}),false,true);kit.skin(...kit.blade([[-.76,12.35,1.45,.42,.1],[.02,12.5,1.25,.42,.1]],{side:1,round:.2}),false,true)
      strut(kit,[13,-.25,boom-.1],[13.05,.38,boom-1.5],.12,.04,skin);wheel(kit,12.35,-.52,boom,.17,.1)
      // The cabin of the crew: glass in front, on top and in its long tail
      const nose=[[.5,.24,.28,-.06],[.6,.44,.52,-.04],[1,.59,.69,.02],[1.65,.67,.75,.05],[2.45,.69,.77,.05]],stern=[[5,.67,.71,.04],[5.75,.6,.6,0],[6.6,.42,.42,-.13],[7.35,.2,.2,-.3],[7.9,.03,.04,-.42]]
      glazed(kit,nose,{z:cabin,square:2.7,hoops:[0,1,2,3,4],bars:[.04,.12,.2,.3,.38,.46,.55,.65,.75,.85,.95]});glazed(kit,stern,{z:cabin,square:2.5,bars:[0,.1,.2,.3,.4,.5,.62,.75,.88],hoops:[1,2,3]})
      rod([.49,.12,cabin-.24],[.49,.12,cabin+.24],.016,kit.materials.frame,6);rod([.49,-.33,cabin],[.49,.2,cabin],.016,kit.materials.frame,6)
      kit.skin(...kit.rings([nose[4],[3.6,.69,.77,.05],stern[0]],{z:cabin,square:2.7,around:44,close:false}),true)
      for(const x of [2.95,4.9])box(g,x,.04,0,[.03,1.1,.92],zinc);box(g,1.95,-.5,0,[1.8,.04,.8],zinc);box(g,5.8,-.42,0,[1.8,.04,.5],zinc)
      airman(beside(kit,cabin-.3),{x:2.05,y:-.2,cap:'#22262b'});board(beside(kit,cabin-.28),{x:1.35,y:.12,w:.27,h:.3});airman(beside(kit,cabin+.32),{x:2.5,y:-.22,cap:'#3b3f3a'});rod([1.2,-.46,cabin+.3],[1.55,.1,cabin+.3],.05,kit.materials.black,10)
      tub(g,[3.75,4.65,.36,.8,.1]);airman(g,{x:4.05,y:.2,way:-1,seat:false});canopy(g,{s:[[3.45,.3,.05,.76],[3.75,.42,.38,.72],[4.2,.44,.46,.72],[4.7,.42,.36,.72],[4.95,.3,.05,.76]],bars:[.2,.4,.6,.8]});gun(g,[4.35,1.05,0],[5.45,1.18,0])
      airman(g,{x:5.9,y:-.3,way:-1,seat:false});gun(g,[7.1,-.24,0],[8.35,-.3,0])
      for(const s of both)gun(g,[1.1,-.5,s*.16],[.3,-.5,s*.16],.014,'burst')
      rod([3.1,.8,cabin],[3.14,1.6,cabin],.024,skin,8);wires(kit,[[3.14,1.57,cabin],[13.2,1.45,boom]]);pitot(kit,2.4,-.02,5.6)
      for(const s of both)for(const z of [5.6,7])box(kit,5.6,.0+(z-4.9)*.17,s*z,[.35,.05,.05],skin)
      lamps(kit,[3.6,.62,8.7],[13.9,-.1,boom])
    },draw:lining
  },
  me323:{
    L:28.15,span:55,square:3,around:48,open:true,round:.7,tailRound:.6,scale:42,low:-2.3,high:7,seed:323,paint:{...land,limit:-.7,rise:.6},
    body:[[0,.16,.2,-.1,2.3],[.25,.72,.78,-.08,2.3],[.8,1.18,1.2,.03,2.4],[1.6,1.48,1.55,.2,2.6],[2.6,1.65,1.83,.33,3],[3.6,1.7,1.95,.36,3.2],[9.5,1.7,1.93,.34,3.2],[12,1.55,1.66,.45,3],[15,1.3,1.4,.36,2.8],[20,.95,1.1,.26,2.6],[25,.52,.76,.26,2.4],[27.4,.18,.45,.36],[28,.05,.35,.4]],
    holes:[[2.95,4.5,1.1,3.3,-.56,.56]],wing:wing323,tail:tail323,
    fins:[{round:.8,s:[[.5,24.4,3.7,0,.05],[1.4,25,3.12,0,.1],[4.5,25.55,2.5,0,.1],[6.5,26.1,1.75,0,.08]]}],
    plan:plan(wing323,tail323,[[2.3,13.6,.8],[13.9,20.5,.76],[20.6,26.9,.76]],[.6,7.2,.56],1.25),
    profile:{cuts:[[[2.75,3],[2.75,-2]],[[27.05,6.2],[27.05,.7]],[[13.6,.95],[14.7,.95],[14.7,-.75],[13.6,-.75],[13.6,.95]]],lines:[...frames(1.1,2.5,3,2.4,-1.6),...frames(3.6,24,18,2.4,-1.6),[[.6,.7],[24.5,.6]],[[.6,-.6],[24.5,-.1]],[[3,1.6],[24,.85]]],ribs:[[[25,28,1.4],[25.8,28,6],8]]},
    windows:[{x:3.7,y:1.1,n:1,w:.55,h:.42},{x:11,y:.9,n:3,step:1.05,w:.5,h:.42},{x:17.5,y:.5,n:1,w:.45,h:.4}],
    signs:{kind:'cross',wing:[19.5,.45,1.05],body:[18.9,.25,.72]},
    extra(kit){
      const {rod}=kit,dark=kit.materials.dark,skin=colour(kit,'skin'),under=colour(kit,'under')
      // The flight deck on top, in front of the wing
      tub(kit,[2.98,4.48,.55,2.17,1.05],'crank');pilots(kit,{x:4,y:1.75,z:.28,far:.62,w:.48})
      canopy(kit,{s:[[2.7,.48,.06,2.14],[3.1,.57,.68,2.13],[3.6,.6,1.08,2.13],[4.5,.62,1.16,2.13],[5,.62,1.1,2.13]],square:3.2,bars:[.16,.28,.4,.5,.6,.72,.84],frame:.024})
      // The doors of the nose meet in the middle
      const [seam]=kit.rings(kit.form.body.slice(0,5),{square:3,around:48,fine:5});for(const i of [12,36])for(let k=0;k<20;k++)rod(seam[k*48+i],seam[k*48+48+i],.022,dark,5)
      for(const s of both){
        for(const [x,y,z] of [[.75,.55,.9],[.95,-.45,1.05]]){ball(kit,x,y,s*z,[.2,.2,.2],kit.materials.glass);gun(kit,[x,y,s*z],[x-.95,y+.05,s*(z+.12)])}
        // Chests with five wheels, one behind the other
        kit.skin(...kit.rings([[1.75,.06,.2,-1.05],[2.3,.4,.5,-1.12],[3.6,.52,.64,-1.12],[9.6,.52,.64,-1.1],[11.6,.08,.25,-.9]],{z:s*2.02,square:3.6,around:32,fine:4}),true)
        for(const [x,r] of [[2.75,.42],[3.95,.42],[5.55,.58],[7.2,.58],[8.85,.58]])wheel(kit,x,-2.08+r,s*2.05,r,.34)
        // Struts to the wing, and the engines
        strut(kit,[6,-1.05,s*2.45],[6.15,2.1,s*9.3],.42,.14,under);strut(kit,[9.2,-1.05,s*2.45],[8.6,2.1,s*9.3],.36,.12,under);for(const [x,k] of [[6.1,.62],[8.8,.62]])strut(kit,[x,lerp(-1.05,2.1,k),s*lerp(2.45,9.3,k)],[x+.1,2.15,s*5.6],.2,.08,under)
        strut(kit,[25.5,.1,s*.35],[25.8,.82,s*3.3],.2,.07,under)
        for(const z of [3.75,7.6,11.6])star(kit,{x:2.35-(z<5?.2:0)+(z>10?.2:0),y:2.75,z:s*z,r:.56,R:.66,cowl:1.05,end:[[1.7,.55,.58,0],[2.7,.5,.55,0],[4,.08,.3,0]],prop:1.65,spinner:[.17,.42,.8],shape:[.06,.13,.1],twin:2,cylinders:14,ahead:.1})
        box(kit,4.48,2.8,s*5.65,[.16,.36,.9],kit.materials.glass);rod([4.38,2.8,s*5.3],[4.38,2.8,s*6],.02,kit.materials.frame,6)
        // Gunners behind the wing and at the windows
        const k=beside(kit,s*.62);tub(k,[14.6,15.6,.28,[1.57,1.43],.6]);airman(k,{x:15,y:1.02,way:-1,seat:false});flexible(k,{x:15.5,y:1.82,guns:1,rise:.15,long:1.1,cal:.0079,ring:.3});canopy(k,{s:[[14.2,.2,.05,1.68],[14.5,.34,.38,1.57],[14.85,.36,.5,1.53]],bars:[.25,.5,.75]})
        for(const x of [11,13.1])gun(kit,[x,.9,s*1.4],[x+.3,.95,s*2.35])
        for(const z of steps(3,14,1.7))box(kit,on(wing323,z,1)[0]-.35,(z<13.8?2.55:2.55+(z-13.8)*.126),s*z,[.6,.12,.06],under)
      }
      rod([5.6,3.3,0],[5.65,4.3,0],.035,skin,8);wires(kit,[[5.65,4.26,0],[26.6,6.4,0]]);pitot(kit,5.3,3.55,20);strut(kit,[23.4,-.55,0],[24,-1.05,0],.2,.1,under)
      lamps(kit,[6.7,4.45,27.48],[28.1,.6,0])
    },draw:lining
  },
  he111z:{
    ...he,L:16.4,span:35.2,scale:52,seed:112,body:[[3,.3,.2,-.4],[5,.3,.15,-.4]],
    holes:both.flatMap(s=>he.holes.map(([a,b,c,d,e,f])=>[a,b,c,d,e+s*apart,f+s*apart])),wing:wing111,tail:undefined,fins:[],
    plan:{cuts:[...outer(he.plan.cuts),...inner([he.plan.cuts[2]]),[[6.2,.7],[6.2,5],[7,5]]],lines:[...outer(he.plan.lines),...steps(.8,5,.8).map(z=>[[2.15,z],[6.95,z]]),[[3,0],[3,5.3]],[[5,0],[5,5.3]]],ribs:both.flatMap(s=>he.plan.ribs.slice(s>0?0:1).map(([a,b,n])=>[...[a,b].map(([c,d,z])=>[c,d,apart+s*z]),n]))},
    signs:{kind:'cross',wing:[apart+7.6,.45,.78],body:he.signs.body},
    extra(kit){
      const dark=kit.materials.dark
      for(const s of both){
        const dz=s*apart,k=beside(kit,dz),out=z=>Math.abs(z)>7&&z*s<0
        k.cabin=o=>kit.cabin({...o,z:(o.z||0)+dz})
        // The lamps and the pitot tube belong to the outer wings alone
        const {at,rod:pole}=k;k.at=(x,y,z)=>out(z)?at(3.4,-.4,0):at(x,y,z);k.rod=(a,b,r,m,n=8)=>out(a[2])?null:pole(a,b,r,m,Math.min(n,8))
        kit.skin(...kit.rings(he.body,{square:he.square,around:44,close:'tail',z:dz}))
        kit.skin(...kit.blade(he.fins[0].s,{thick:.1,round:.25,upright:true,z:dz}));for(const side of both)k.skin(...kit.blade(he.tail,{thick:.11,round:.35,side}),false,true)
        he.extra.call(he,k)
      }
      // The fifth engine
      const y=-.35;pod(kit,[[.62,.33,.38,y],[1,.45,.53,-.32],[1.6,.5,.61,-.27],[2.3,.5,.62,-.28],[3,.38,.54,-.28],[3.8,.06,.3,-.2]],{square:2.4,around:36})
      kit.skin(...kit.rings([[1.95,.36,.32,-1.05],[2.1,.41,.35,-1.03],[2.9,.42,.34,-.98],[4,.3,.25,-.8],[4.8,.04,.08,-.65]],{square:4,around:32,fine:3}),true);box(kit,1.94,-1.05,0,[.02,.52,.6],dark);for(const i of steps(-3,7,1))box(kit,1.93,-1.05,i*.09,[.02,.52,.012],colour(kit,'crank'))
      exhausts(kit,{x:.98,y:-.62,z:.4,n:6,step:.19,long:.17,out:.1,flat:1.3});screw(kit,{x:.5,y,r:1.75,spinner:[.33,.42,.9],shape:[.07,.16,.115],back:.12})
      kit.skin(...kit.rings([[1.3,.1,.12,-.02],[1.5,.13,.15,-.02],[2.2,.03,.05,0]],{z:.5,around:18,fine:3}),true);box(kit,1.29,-.02,.5,[.02,.12,.09],dark)
      wires(kit,[[7.32,2.5,-apart],[7.32,2.5,apart]])
    }
  },
  bv222:{
    L:37,span:46,round:1.1,tailRound:.8,scale:48,low:-3.2,high:9,seed:222,paint:{...sea,limit:-.1,rise:1.6},
    body:[[8,.05,.9,-1.75],[9,.05,.9,-1.75]],holes:[[3.95,5.35,1.3,4,-.86,.86]],wing:wing222,tail:tail222,
    fins:[{round:1,s:[[1.8,30.8,6,0,.05],[3.6,32.6,4.35,0,.1],[5.5,33.7,3.25,0,.1],[8.4,35.1,1.7,0,.09]]}],
    plan:plan(wing222,tail222,[[2.4,12.8,.78],[13,22.2,.76]],[.6,6.4,.62],1.25),
    profile:{cuts:[[[35.4,8.2],[35.4,2.3]],[[3.4,.9],[4.2,.9],[4.2,-.6],[3.4,-.6],[3.4,.9]],[[20.6,1.6],[21.6,1.6],[21.6,-.1],[20.6,-.1],[20.6,1.6]]],lines:[...frames(1.2,31,26,3.2,-2.6),[[1.5,1.2],[32,2.4]],[[.8,.1],[32,1.7]],[[2,-.7],[28,.4]]]},
    windows:[{x:2.75,y:.35,w:.38,round:true},{x:6.1,y:.3,n:5,step:.97,w:.52,h:.4},{x:12.2,y:.4,n:2,step:1.6,w:.52,h:.4},{x:7.1,y:2.2,n:2,step:2.5,w:.6,h:.34},{x:24.3,y:1.65,n:4,step:.8,w:.5,h:.36}],
    signs:{kind:'cross',wing:[17.5,.45,1.15],body:[28.4,1.75,.62]},
    extra(kit){
      const {rod}=kit,skin=colour(kit,'skin'),under=colour(kit,'under')
      hull(kit,[[0,.06,.05,-.2,-.28,2],[.3,.6,.6,-.5,-.8,2],[1.3,1.18,1.25,-.8,-1.42,2.2],[2.6,1.52,1.78,-1.05,-1.85,2.4],[4,1.74,2.18,-1.28,-2.2,2.6],[5.6,1.88,2.62,-1.5,-2.45,2.8],[7,1.96,2.95,-1.62,-2.58,2.9],[10,2.02,3.2,-1.75,-2.72,3],[16.6,2.02,3.24,-1.75,-2.72,3],[16.61,2.02,3.24,-1.6,-2.4,3],[21,1.9,3.13,-.95,-1.55,2.8],[27.6,1.38,2.96,.1,-.12,2.6],[27.61,1.38,2.96,.2,.05,2.6],[32,.78,2.8,1.05,.9,2.4],[35.4,.32,2.6,1.72,1.62,2.2],[36.95,.06,2.4,1.95,1.9,2]])
      tub(kit,[3.95,5.35,.84,[1.86,2.2],.95],'crank');pilots(kit,{x:4.95,y:1.6,z:.42,far:.72,w:.75});canopy(kit,{s:[[3.55,.8,.05,1.75],[3.95,.92,.62,1.8],[4.5,.96,.82,1.98],[5.35,.96,.74,2.2],[5.9,.9,.14,2.5]],square:3,bars:[.14,.28,.42,.5,.58,.72,.86],frame:.024})
      for(const s of both)for(const z of [3.75,7.75,11.8])star(kit,{x:11.4+z*.02,y:2.12,z:s*z,r:.62,R:.74,cowl:1.35,end:[[2,.66,.68,0],[3.2,.6,.6,.02],[4.8,.1,.3,.1]],prop:1.65,spinner:[.2,.55,.8],shape:[.06,.14,.11],ahead:.12})
      // Turrets on the back, a gun in the bow, guns at the side windows
      gunTurret(kit,{x:6.6,y:2.92,r:.5,high:.52,deep:.25,face:0,rise:.1,guns:1,long:.7,cal:.02,ribs:9});gunTurret(kit,{x:22.6,y:3.08,r:.5,high:.52,deep:.25,face:Math.PI,rise:.1,guns:1,long:.7,cal:.02,ribs:9})
      gunTurret(kit,{x:1.75,y:1.36,r:.36,high:.4,deep:.2,face:0,rise:.05,guns:1,long:.6,cal:.013,ribs:8});for(const s of both)for(const [x,y,z] of [[13.8,.4,1.98],[24.3,1.65,1.6]])gun(kit,[x,y,s*z],[x+.35,y+.05,s*(z+.85)])
      // The floats lie folded up in the wing
      for(const s of both){kit.skin(...kit.rings([[13.9,.1,.06,1.94],[14.7,.62,.24,1.86],[17.6,.6,.24,1.9],[19,.08,.06,2.1]],{z:s*14.6,square:2.6,around:24,fine:4}),true);for(const z of steps(3.4,6,1.8))box(kit,19.55,2.02,s*z,[.5,.1,.06],under)}
      mast(kit,7.6,3,1.35,[34.8,7.9,0],[16,2.7,14],[16,2.7,-14]);kit.rod([10.5,3.15,0],[10.55,3.75,0],.05,skin,8);turned(kit,[[10.3,.02],[10.42,.17],[10.62,.17],[10.95,.02]],{y:3.85,material:skin})
      pitot(kit,14.6,2.95,19.5);rod([36.2,2.45,0],[37,2.45,0],.02,kit.materials.dark,6);lamps(kit,[16.6,3.12,22.97],[36.9,3.4,0])
    },draw:lining
  },
  he177:{
    L:21.97,span:31.44,square:2.6,around:52,open:true,round:.9,tailRound:.2,scale:72,low:-1.6,high:4.4,seed:177,paint:{...land,limit:-.2},
    body:[[2.15,.76,.93,.3],[3.5,.77,.97,.3],[8,.77,.97,.28],[12.5,.74,.94,.3],[16,.65,.76,.42],[19,.48,.53,.55],[20.6,.34,.4,.62],[21.1,.3,.36,.63]],
    holes:[[12.4,13.2,.9,1.6,-.4,.4]],wing:wing177,tail:tail177,
    fins:[{round:.18,s:[[.9,17.4,3.9,0,.05],[1.3,17.85,3.45,0,.09],[4,19.35,1.95,0,.09]]}],
    plan:plan(wing177,tail177,[[1.1,5.3,.78],[5.4,9.2,.78],[9.3,15,.76]],[.6,4.4,.6],1.1),
    profile:{cuts:[[[20.05,4],[20.05,1.15]],[[4.3,-.62],[12.3,-.62]]],lines:[...frames(2.8,19.6,18,1.4,-.8),[[2.2,.75],[20,.8]],[[2.2,.2],[20,.5]],[[2.2,-.3],[17,.1]]]},
    windows:[{x:3.1,y:.75,n:2,step:.75,w:.42,h:.26},{x:14.2,y:.6,n:1,w:.4,h:.26}],soot:[[4.6,-.1,4,.4,.12]],sootBelow:[[7,4,3.5,.8,.1]],
    signs:{kind:'cross',wing:[10.6,.45,.85],body:[15.4,.42,.42]},
    extra(kit){
      const {rod}=kit,dark=kit.materials.dark,black=kit.materials.black,skin=colour(kit,'skin'),zinc=colour(kit,'zinc')
      glazed(kit,[[0,.06,.06,.1],[.14,.3,.31,.12],[.55,.55,.6,.18],[1.25,.71,.82,.26],[2.15,.76,.93,.3]],{square:2.4,bars:[0,.08,.17,.25,.33,.42,.5,.59,.67,.75,.83,.91]})
      box(kit,2.75,.27,0,[.04,1.3,1],zinc);box(kit,1.75,-.36,0,[1.3,.04,.95],zinc);airman(beside(kit,-.32),{x:2.2,y:.05,cap:'#22262b'});board(beside(kit,-.3),{x:1.5,y:.38,w:.28,h:.28});airman(beside(kit,.34),{x:2.1,y:-.08,cap:'#3b3f3a'});gun(kit,[.35,.12,.05],[-.02,.1,.05],.012)
      // The tub below with a cannon forward and guns aft
      const tubRows=[[1.75,.42,.28,-.9],[2.6,.44,.3,-.92],[3.3,.4,.27,-.83]];glazed(kit,[[1.02,.05,.07,-.74],[1.25,.25,.19,-.82],[1.75,.42,.28,-.9]],{square:2.6,bars:[.55,.65,.75,.85,.95]});kit.skin(...kit.rings(tubRows,{square:2.6,around:32,close:false}),true);glazed(kit,[tubRows[2],[3.65,.28,.2,-.66],[3.95,.05,.05,-.52]],{square:2.6,bars:[.55,.65,.75,.85,.95],hoops:[1]})
      gun(kit,[1.7,-.86,.1],[.55,-.88,.1],.024);for(const s of both)gun(kit,[3.5,-.76,s*.07],[4.3,-.92,s*.07]);box(kit,1.8,-.84,0,[.03,.5,.6],dark);box(kit,3.25,-.76,0,[.03,.45,.55],dark)
      // The barbette that a gunner aims from his dome, the turret aft of it, and the gunner in the tail
      ball(kit,3.75,1.22,0,[.32,.25,.27],kit.materials.glass);turned(kit,[[3.42,.3],[3.44,.32]],{y:1.24,material:kit.materials.frame,flat:.2})
      kit.add(kit.solid(...kit.rings([[6.35,.1,.05,1.24],[6.55,.36,.2,1.3],[7.1,.38,.24,1.32],[7.5,.1,.06,1.26]],{square:2.6,around:24,fine:3})),skin);for(const s of both)gun(kit,[7.1,1.4,s*.12],[8.25,1.46,s*.12],.017)
      gunTurret(kit,{x:12.8,y:1.22,r:.43,high:.5,deep:.3,face:Math.PI,rise:.08,guns:1,long:.8,cal:.013,ribs:9})
      glazed(kit,[[20.6,.24,.2,.98],[20.95,.27,.34,.92],[21.35,.22,.3,.8],[21.6,.08,.12,.66]],{square:2.2,bars:[0,.12,.25,.38,.5],hoops:[1,2]});for(const [x,y,m] of [[20.97,1.02,'face'],[20.95,1.045,'leather']])ball(kit,x,y,0,[.092,.12,.085],colour(kit,m));kit.skin(...kit.rings([[21.1,.3,.36,.63],[21.4,.22,.26,.62],[21.62,.08,.1,.6]],{square:2.4,around:28}),true);gun(kit,[21.3,.62,0],[21.97,.62,0],.022)
      for(const s of both){
        const z=s*4.05,k=beside(kit,z),y=-.08
        pod(kit,[[4,.56,.56,y],[4.1,.64,.64,y],[4.4,.69,.7,y],[5.6,.71,.73,y-.02],[6.6,.7,.74,y-.03],[7.6,.62,.7,y-.03],[8.9,.4,.52,y-.05],[10.2,.05,.1,y-.08]],{z,around:40})
        // Two coupled engines behind one round radiator, with a row of exhausts for each bank
        turned(kit,[[4.02,.6],[3.97,.57],[4.02,.54],[4.3,.53]],{y,z,material:colour(kit,'cowl'),sides:36});turned(kit,[[4.22,.55],[4.24,.05]],{y,z,material:black,sides:28});for(let i=0;i<28;i++){const q=i/28*2*Math.PI;rod([4.18,y+Math.cos(q)*.3,z+Math.sin(q)*.3],[4.18,y+Math.cos(q)*.55,z+Math.sin(q)*.55],.007,colour(kit,'crank'),4)}
        for(const h of [.2,-.42])exhausts(k,{x:4.75,y:y+h,z:.68-(h<0?.12:0),n:6,step:.2,long:.17,out:.07,flat:1.3});gills(kit,{x:5.85,y:y-.02,z,r:[.7,.72],long:.24,open:.05,n:18,skip:[[.2,.8]]})
        screw(kit,{x:3.9,y,z,r:2.26,blades:4,spinner:[.4,.62,.75],shape:[.055,.125,.1]});kit.skin(...kit.rings([[4.7,.09,.1,.62],[4.9,.13,.13,.64],[5.7,.03,.04,.62]],{z:z+s*.2,around:16,fine:3}),true);box(kit,4.69,.62,z+s*.2,[.02,.13,.13],dark)
        // Closed doors of the wheels and the racks for bombs under the wing
        for(const d of [-.95,.95])rod([6.6,-.6,z+d],[9.6,-.45,z+d],.012,dark,5);for(const z2 of [2.6,7.4]){const h=Math.max(0,z2-4.6)*.0854;strut(kit,[7.3,-.62+h,s*z2],[7.4,-.32+h,s*z2],1.1,.14,colour(kit,'under'));rod([6.9,-.64+h,s*z2],[7.8,-.64+h,s*z2],.035,dark,6)}
      }
      mast(kit,4.9,1.25,.75,[19.5,3.95,0]);pitot(kit,6.7,.65,13.4);strut(kit,[12.9,-.62,0],[13.3,-.95,0],.16,.05,skin)
      lamps(kit,[7.6,.87,15.7],[21.05,3,0])
    },draw:lining
  },
  me264:{
    L:20.9,span:43,square:2.1,around:52,open:true,round:.8,tailRound:.3,scale:54,low:-1.6,high:3.6,seed:264,paint:{...sea,limit:-.25,rise:.3},
    body:[[2.3,.98,1.1,.02],[3.6,1.05,1.2,.03],[7,1.05,1.2,.05],[11,.98,1.1,.12],[14.5,.76,.84,.28],[17.5,.46,.52,.52],[19.6,.2,.26,.72],[20.6,.04,.07,.8]],
    holes:[[13.3,14.2,.8,1.8,-.36,.36]],wing:wing264,tail:tail264,
    fins:[{z:4.4,round:.55,start:.5,s:[[.1,18.55,1.55,0,.08],[.9,18,2.6,0,.1],[1.9,18.05,2.55,0,.1],[3.1,18.7,1.55,0,.08]]}],
    plan:plan(wing264,tail264,[[1.6,11,.78],[11.1,20.4,.74]],[.4,3.9,.66],1.2),
    profile:{cuts:[[[19.6,3.5],[19.6,-.4]],[[7.2,-.75],[11,-.7]]],lines:[...frames(3,19,15,1.2,-1.3),[[2.4,.6],[19,.9]],[[2.4,0],[19,.65]],[[2.4,-.55],[17,.2]]]},
    windows:[{x:3.3,y:.55,n:2,step:.9,w:.4,h:.3},{x:11.5,y:.5,w:.45,h:.34}],
    signs:{kind:'cross',wing:[14,.45,.8],body:[14.3,.3,.45],letters:[{text:'RE',x:12.9,y:.18,h:.7,colour:'#1b1d1f'},{text:'EN',x:15.8,y:.42,h:.6,colour:'#1b1d1f'}]},
    extra(kit){
      const {rod}=kit,zinc=colour(kit,'zinc'),dark=kit.materials.dark
      glazed(kit,[[0,.08,.08,-.1],[.1,.32,.34,-.1],[.45,.6,.66,-.07],[1.2,.85,.94,-.02],[2.3,.98,1.1,.02]],{square:2.1,bars:[0,.08,.17,.25,.33,.42,.5,.59,.67,.75,.83,.91],frame:.022})
      box(kit,3,.02,0,[.04,1.6,1.4],zinc);box(kit,1.85,-.5,0,[1.7,.04,1.3],zinc);pilots(kit,{x:2.35,y:.02,z:.42,far:.68,w:.6});airman(kit,{x:1.35,y:-.42,cap:'#3b3f3a',seat:false})
      for(const s of both){
        for(const [z,x,y] of [[3.9,5.05,.42],[8.7,5.5,.62]])star(kit,{x,y,z:s*z,r:.6,R:.71,cowl:1.35,end:[[2,.66,.7,-.02],[3.4,.62,.7,-.06],[5,.36,.5,-.02],[6.3,.05,.12,.08]],prop:1.8,spinner:[.27,.5,.8],shape:[.07,.15,.115],twin:2,cylinders:14,ahead:.09})
        for(const d of [-.55,.55])rod([7.6,-.18,s*(3.9+d*.6)],[10,-.02,s*(3.9+d*.5)],.012,dark,5);for(const z of steps(2.5,8,2.3))box(kit,on(wing264,z,1)[0]-.3,.42+(z-1.2)*.0616,s*z,[.4,.07,.05],colour(kit,'under'))
        gun(kit,[11.5,.5,s*.9],[11.9,.5,s*1.7])
      }
      gunTurret(kit,{x:5.1,y:1.14,r:.45,high:.45,deep:.2,face:0,rise:.1,guns:1,long:.7,cal:.013,ribs:9});tub(kit,[13.3,14.2,.36,.93,.1]);airman(kit,{x:13.6,y:.5,way:-1,seat:false});canopy(kit,{s:[[13,.2,.04,1.02],[13.35,.4,.42,.9],[13.8,.42,.48,.87],[14.3,.34,.24,.86]],bars:[.2,.4,.6,.8]});gun(kit,[14.05,1.2,0],[15.1,1.32,0],.022)
      mast(kit,6.1,1.2,.95,[18.4,2.5,4.4],[18.4,2.5,-4.4]);pitot(kit,8.7,1.55,18.6);lamps(kit,[9.2,1.79,21.47],[20.62,.8,0])
    },draw:lining
  }
}
