import * as T from 'three'
import {airman,airscrew,ball,beside,board,bomb,box,canopy,colour,exhausts,flexible,gills,gunTurret,lamps,lining,radial,sheet,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'

// Fine models of German aircraft of the front line that stand only in the register. See src/planes/more/index.js.
const both=[1,-1],lerp=(a,b,k)=>a+(b-a)*k,TAU=2*Math.PI
const steps=(from,n,by)=>Array.from({length:n},(_,i)=>from+i*by),rings=(xs,top,low)=>xs.map(x=>[[x,top],[x,low]])
const letter=(text,x,y,h,colour='#1b1d1f')=>({text,x,y,h,colour,face:'600'})
/** The greens of the bombers over pale blue. */
const green={top:['#46503f','#394237'],under:'#8fa9b5',pattern:'splinter',limit:-.05,frame:'#3c463a',cowl:'#46503f',spinner:'#2c352c'}
/** A place on a wing: rows as in the form, z out, k along the depth. */
const on=(rows,z,k)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],q)+k*lerp(a[2],b[2],q),z]}
/** Lines of the wing and the tail: joints at zs, spars at ks, and flaps [from, to, depth of the hinge]. */
const plan=(...parts)=>{
  const all={lines:[],cuts:[],ribs:[]}
  for(const [rows,zs,ks,flaps] of parts){
    all.lines.push(...zs.map(z=>[on(rows,z,.03),on(rows,z,.98)]),...ks.map(k=>[on(rows,zs[0],k),...rows.slice(1,-1).filter(r=>r[0]>zs[0]).map(r=>on(rows,r[0],k)),on(rows,zs.at(-1),k)]))
    for(const [a,b,k] of flaps){all.cuts.push([on(rows,a,1),on(rows,a,k),on(rows,b,k),on(rows,b,1)]);all.ribs.push([...[a+.1,b-.1].map(z=>[on(rows,z,k+.02)[0],on(rows,z,.98)[0],z]),Math.round((b-a)*4)])}
  }
  return all
}
/** A round part in a plain paint, its rows as those of a body. */
const shell=(kit,rows,material,more)=>kit.add(kit.solid(...kit.rings(rows,{around:36,fine:3,...more})),material)
/** A part of the hull that takes the drawn paint. */
const hull=(kit,rows,more,bare=true)=>kit.skin(...kit.rings(rows,{around:36,fine:4,...more}),bare)
/** A gun from its mount a to its muzzle b. */
function gun(kit,a,b,r=.014,kind='mg'){
  const p=k=>a.map((v,i)=>lerp(v,b[i],k)),l=Math.hypot(...a.map((v,i)=>v-b[i])),way=a.map((v,i)=>(b[i]-v)/l)
  kit.rod(a,p(.4),r*2,kit.materials.black,10);kit.rod(p(.4),b,r,kit.materials.steel,10);if(r<.02)for(let i=0;i<4;i++)kit.rod(p(.46+i*.1),p(.5+i*.1),r*1.5,kit.materials.black,10)
  kit.muzzles.push({at:kit.at(...b),way:[-way[0],way[1],way[2]],cal:r>.02?.02:.0079,kind})
}
/** Glass all round with its frames: rows as those of a body, bars as parts of a turn, 0 to starboard and .25 on top. */
function glazed(kit,s,{square=2,bars,thin=.014,z=0,close='tail'}){
  const edge=([x,w,h,y],u)=>{const q=u*TAU,m=Math.sin(q),c=Math.cos(q),e=2/square;return [x,y+h*Math.sign(m)*Math.abs(m)**e,z+w*Math.sign(c)*Math.abs(c)**e]}
  kit.add(kit.solid(...kit.rings(s,{square,z,around:32,fine:3,close})),kit.materials.glass)
  for(const u of bars)for(let i=1;i<s.length;i++)kit.rod(edge(s[i-1],u),edge(s[i],u),thin,kit.materials.frame,6)
  for(const row of s)if(row[1]>.08)for(let i=0;i<28;i++)kit.rod(edge(row,i/28),edge(row,(i+1)/28),thin*1.2,kit.materials.frame,6)
}
/** A row of flaps or ailerons that hangs behind and below the wing, with its arms at zs. */
function hung(kit,rows,zs,round=.1){
  for(const s of both){
    kit.skin(...kit.blade(rows,{round,side:s}),true,true)
    for(const z of zs){const [x]=on(rows,z,0),y=lerp(rows[0][3],rows.at(-1)[3],(z-rows[0][0])/(rows.at(-1)[0]-rows[0][0]));strut(kit,[x-.1,y+.045,s*z],[x+.12,y-.07,s*z],.26,.02,colour(kit,'under'))}
  }
}
/** A tail wheel on its leg. */
const tailWheel=(kit,x,y,r,top)=>{wheel(kit,x,y,0,r,r*.62);strut(kit,top,[x-.02,y+r*.4,0],.13,.05,colour(kit,'under'));for(const s of both)kit.rod([x-.03,y+r*1.3,s*r*.45],[x,y,s*r*.45],.016,colour(kit,'metal'),8)}
/** Tube of the airspeed meter before the port wing. */
const pitot=(kit,x,y,z,l=.6)=>{kit.rod([x,y,-z],[x-l,y,-z],.014,colour(kit,'metal'),8);kit.rod([x-l*.6,y,-z],[x-l*.6-.12,y,-z],.02,colour(kit,'metal'),8)}

const wing87=[[0,2.72,2.85,-.2,.17],[.5,2.75,2.78,-.26,.17],[1.9,2.83,2.42,-.56,.17],[4.3,2.93,1.7,-.17,.14],[6.9,3.05,.72,.28,.11]],tail87=[[0,9.42,.92,.62,.12],[2.5,9.46,.88,.62,.1]]

export const germanWar={
  ju87:{
    L:11.1,span:13.8,seed:87,square:2.25,around:56,open:true,round:.3,tailRound:.06,scale:138,low:-1.2,high:2.2,paint:{...green,limit:.02,rise:.4},
    body:[[.5,.35,.36,.17],[1,.42,.5,.14],[2,.46,.62,.2],[3.2,.475,.77,.27],[3.7,.475,.74,.2],[5.4,.465,.7,.16],[6.25,.42,.5,.15],[7,.35,.42,.2],[8,.27,.34,.28],[9,.19,.27,.36],[10,.1,.21,.36],[10.6,.05,.15,.33],[11.06,.012,.05,.3]],
    holes:[[3.52,5.9,.58,2,-.37,.37]],wing:wing87,tail:tail87,
    fins:[{round:.12,start:.1,s:[[.22,10.3,.8,0,.06],[.6,9.1,2.02,0,.06],[1,9.38,1.68,0,.08],[1.86,9.92,.98,0,.08]]}],
    plan:plan([wing87,[.75,1.35,1.95,2.6,3.3,4.05,4.8,5.5,6.2],[.14,.42,.72],[]],[tail87,[.5,1.1,1.7,2.25],[.3],[[.16,2.44,.58]]]),
    profile:{cuts:[[[10.42,1.86],[10.42,.2]],[[.98,.65],[.98,-.3]],[[2.35,.9],[2.35,-.4]],[[1,.12],[2.35,.06]]],lines:[...rings([3.05,6.4,7,7.6,8.2,8.8,9.4],1.1,-.6),[[2.4,.3],[10,.42]],[[6,-.02],[9.8,.22]],[[1.65,.75],[1.65,.1]]],ribs:[[[10.48,11.05,.35],[10.48,10.86,1.76],7]]},
    soot:[[2,-.02,2.6,.22,.17]],
    signs:{kind:'cross',wing:[4.75,.45,.52],body:[7.45,.18,.29],letters:[letter('T6',6.72,.18,.4),letter('AN',8.3,.24,.38)],bands:[]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under'),steel=kit.materials.steel
      airscrew(kit,{x:.5,y:.17,r:1.68,shape:[.075,.17,.12],spinner:[.35,.5,1.1],paint:'#263026',tip:'#263026'})
      exhausts(kit,{x:.98,y:.0,z:.42,n:6,step:.2,long:.15,out:.06,flat:1.3})
      // The deep bath of the radiator with its slats and flaps, the oil cooler on top, the scoop of the supercharger to starboard
      hull(kit,[[.8,.29,.3,-.4],[.95,.33,.33,-.41],[1.5,.35,.33,-.41],[1.88,.31,.27,-.38]],{square:3.6,close:false});box(kit,.9,-.4,0,[.02,.52,.52],black);box(kit,1.8,-.38,0,[.02,.46,.52],black)
      for(const i of steps(-3,7,1))box(kit,.87,-.4,i*.075,[.03,.52,.014],colour(kit,'crank'));for(const i of steps(-2,5,1))box(kit,1.93,-.4+i*.02,i*.11,[.2,.44,.018],skin,-.05)
      hull(kit,[[1.02,.17,.05,.62],[1.12,.21,.09,.63],[1.8,.13,.05,.73]],{square:3,around:24});box(kit,1.03,.62,0,[.02,.07,.3],black);hull(kit,[[2.05,.08,.1,.3],[2.15,.1,.12,.3],[2.5,.03,.04,.28]],{z:.48,around:20});box(kit,2.06,.3,.5,[.02,.17,.1],black)
      // Pilot and gunner back to back under the long glass
      tub(kit,[3.53,5.88,.37,.6,-.28]);board(kit,{x:3.62,y:.66,w:.32,h:.3});for(const [x,h] of [[3.54,.8],[5.87,.62]])box(kit,x,(h-.28)/2,0,[.02,h+.28,.5],colour(kit,'zinc'));airman(kit,{x:4.35,y:.12});airman(kit,{x:5.25,y:.12,way:-1});box(kit,4.8,.32,0,[.22,.5,.5],colour(kit,'crank'))
      canopy(kit,{square:2.9,s:[[3.22,.2,.03,1],[3.68,.385,.72,.6],[3.98,.395,.75,.59],[4.36,.4,.77,.59],[4.74,.4,.77,.59],[5.12,.395,.76,.59],[5.5,.385,.74,.59],[5.75,.37,.68,.59],[6.2,.22,.2,.6]],bars:[.2,.36,.64,.8],frame:.013});flexible(kit,{x:5.88,y:1,guns:1,rise:.05,long:.75,ring:0,cal:.0079})
      rod([3.8,1.18,0],[3.55,1.18,0],.028,black,10)
      strut(kit,[4.86,1.34,0],[4.86,2.12,0],.09,.035,skin,.05);wires(kit,[[4.86,2.1,0],[9.98,1.84,0]])
      // The double wing: flaps and ailerons hang free behind the edge
      hung(kit,[[.62,5.46,.52,-.4,.13],[1.9,5.24,.5,-.66,.13]],[.85,1.6]);hung(kit,[[1.95,5.23,.5,-.66,.13],[4.24,4.62,.42,-.27,.13]],[2.3,3.2,4]);hung(kit,[[4.3,4.6,.42,-.26,.13],[6.75,3.82,.3,.16,.13]],[4.7,5.6,6.5])
      for(const s of both){
        const z=s*1.98,k=beside(kit,z)
        // Trousers of the fixed wheels and the guns above them
        strut(kit,[3.12,-.5,z],[3.08,-1.22,z],.62,.3,skin,.46);shell(kit,[[2.5,.03,.05,-1.42],[2.62,.13,.24,-1.42],[2.95,.19,.38,-1.42],[3.3,.18,.36,-1.42],[3.75,.08,.18,-1.38],[4.08,.01,.02,-1.33]],skin,{z,around:28});wheel(kit,2.98,-1.5,z,.4,.19)
        k.rod([2.98,-1.42,.2],[2.98,-1.42,.17],.09,colour(kit,'crank'),14);for(const [a,b] of [[-.85,-.92],[-1.02,-1.05]])k.rod([3.1,a,0],[3.1,b,0],.165,colour(kit,'cowl'),16)
        gun(kit,[2.95,-.46,s*2.3],[2.35,-.46,s*2.3],.014);box(kit,2.78,-.44,s*2.3,[.35,.08,.1],skin)
        // Dive brakes of two slats that turn into the wind
        for(const [dx,dy] of [[0,0],[.13,-.02]])sheet(kit,[[3.12+dx,-.68+dy,s*2.42],[3.2+dx,-.7+dy,s*2.42],[3.22+dx,-.4+dy,s*4.35],[3.14+dx,-.38+dy,s*4.35]],.02,under);for(const u of [.08,.5,.92])strut(kit,[3.25,lerp(-.52,-.22,u),s*lerp(2.42,4.35,u)],[3.2,lerp(-.7,-.4,u),s*lerp(2.42,4.35,u)],.14,.025,under)
        // Two small bombs on racks under each wing
        for(const [u,y] of [[3.02,-.56],[3.42,-.5]]){box(kit,3.75,y+.05,s*u,[.4,.1,.05],under);bomb(kit,{x:3.35,y:y-.12,z:s*u,l:1.08,r:.1,bands:false})}
        strut(kit,[9.85,.24,s*.1],[9.8,.58,s*1.35],.09,.035,skin);sheet(kit,[[9.4,.5,s*2.51],[10.3,.52,s*2.51],[10.3,.74,s*2.51],[9.5,.74,s*2.51]],.025,skin)
        rod([5.5,-.08,s*.47],[5.7,-.12,s*.5],.02,black,6)
      }
      // The large bomb on the fork that swings it past the airscrew
      bomb(kit,{x:3.15,y:-.8,l:1.65,r:.19});for(const s of both)rod([3.05,-.45,s*.24],[3.95,-.74,s*.21],.018,steel,8);rod([3.95,-.74,-.22],[3.95,-.74,.22],.02,steel,8)
      tailWheel(kit,10.18,-.36,.17,[9.98,.2,0]);pitot(kit,3.05,.12,5.95,.55);lamps(kit,[3.35,.27,6.86],[11.08,.3,0])
    },draw:lining
  },
  fi156:{
    L:9.91,span:14.25,seed:156,square:4.2,around:48,open:true,round:.35,tailRound:.6,scale:135,low:-1.9,high:1.6,paint:{...green,limit:-.62,rise:-.5},
    body:[[.3,.17,.16,.0,2.4],[.42,.3,.24,-.03,3],[.8,.36,.38,-.15,3.2],[1.4,.4,.47,-.24],[1.85,.43,.53,-.29],[2.3,.47,.55,-.35],[3.2,.48,.44,-.54],[4.4,.45,.49,-.6],[4.9,.41,.54,-.58],[5.6,.35,.48,-.65],[7,.24,.375,-.79],[8.3,.13,.3,-.89],[9,.07,.25,-.93],[9.35,.03,.2,-.94]],
    holes:[[2.0,4.5,-.42,2,-.41,.41]],
    wing:[[.5,2.52,1.62,.72,.13],[6.4,2.52,1.62,.8,.13],[7.1,2.55,1.55,.81,.12]],tail:[[0,7.95,1.3,-.86,.07],[1.1,8.3,1.25,-.86,.07],[1.65,8.52,1.1,-.86,.07],[2.45,8.8,.7,-.86,.06]],
    fins:[{round:.3,s:[[-1.1,9.2,.6,0,.05],[-.7,8.5,1.35,0,.06],[-.45,8.2,1.68,0,.07],[.02,8.93,.98,0,.08],[.3,9.08,.8,0,.08],[.58,9.18,.62,0,.07]]}],
    plan:{lines:[[[2.8,.6],[2.8,7]],[[3.5,.6],[3.5,7]],[[8.9,.12],[8.9,1.66]]],cuts:[[[8.9,.1],[8.98,1.66],[8.55,1.66]]],ribs:[[[2.56,4.12,.7],[2.56,4.1,6.9],16],[[8.95,9.5,.2],[9,9.5,2.2],8]]},
    profile:{cuts:[[[9.12,.5],[9.12,-1.1]],[[1.82,.3],[1.72,-.8]]],lines:[[[.5,-.08],[1.75,-.02]],[[.75,-.32],[1.72,-.4]],[[2.25,-.3],[2.2,-.9]],[[4.7,-.75],[9,-.88]]],ribs:[[[4.9,8.3,-.35],[4.9,8.3,-1],3],[[9.16,9.85,-.95],[9.14,9.7,.45],7]]},
    soot:[[1.5,-.62,2.2,.16,.12]],
    signs:{kind:'cross',wing:[5.2,.5,.5],body:[6.5,-.72,.24],letters:[letter('5F',5.75,-.68,.36),letter('YK',7.15,-.76,.33)],bands:[{x:7.6,w:.4,colours:['#c9a227']}]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under'),frame=kit.materials.frame,metal=colour(kit,'metal')
      airscrew(kit,{x:.28,y:0,r:1.3,blades:2,shape:[.06,.14,.1],spinner:[.17,.28,1.1],paint:'#263026',tip:'#263026',back:.06})
      // Inlets of the air for the inverted engine, its exhausts, and the bath of the oil cooler
      for(const s of both){box(kit,.405,-.09,s*.19,[.05,.12,.13],black);rod([1.35,-.5,s*.34],[1.62,-.72,s*.42],.035,kit.pipe??=kit.plain('#4a3d34',{metalness:.5,roughness:.6}),12);for(const i of steps(0,5,1))box(kit,1.5+i*.05,-.13,s*.41,[.02,.16,.02],black)}
      hull(kit,[[1.1,.1,.06,-.66],[1.2,.13,.09,-.67],[1.55,.1,.05,-.73]],{square:3,around:20});box(kit,1.1,-.67,0,[.02,.09,.17],black)
      // The glazed cabin that bulges over the sides: sloping screen, side panes, and the pane of the gunner aft
      const p=(x,y,z)=>[x,y,z],pane=(...q)=>kit.add(kit.solid(q,[0,1,2,0,2,3]),kit.materials.glass),bar=(a,b,r=.014)=>rod(a,b,r,frame,6)
      const frames=[[1.8,.26,.4,.4,.24,.3],[2.42,.44,.6,.46,.68,.44],[3.05,.46,.61,.47,.72,.46],[3.7,.46,.6,.46,.7,.45],[4.35,.44,.54,.44,.6,.4],[4.78,.4,.42,.4,-.04,.32]],low=[.02,-.3,-.32,-.3,-.24,-.12],waist=[.14,.18,.2,.16,.1,-.08]
      const at=(i,s)=>[p(frames[i][0],low[i],s*frames[i][1]),p(frames[i][0],waist[i],s*frames[i][2]),p(frames[i][0],frames[i][4],s*frames[i][5])]
      for(let i=0;i<5;i++){for(const s of both){const a=at(i,s),b=at(i+1,s);for(const k of [0,1]){pane(a[k],b[k],b[k+1],a[k+1]);bar(a[k],b[k]);bar(a[k],a[k+1],.016)}bar(a[2],b[2],.018);if(i===5-1)for(const k of [0,1])bar(b[k],b[k+1])}
        const [a,b,c,d]=[at(i,1)[2],at(i+1,1)[2],at(i+1,-1)[2],at(i,-1)[2]];pane(a,b,c,d);bar(a,d);bar(b,c)}
      bar([1.8,.24,.12],[2.42,.68,.16]);bar([1.8,.24,-.12],[2.42,.68,-.16]);for(const s of both)bar([2.42,.18,s*.6],[3.05,-.32,s*.46],.018),bar([3.7,-.3,s*.46],[3.05,.2,s*.61],.012)
      tub(kit,[2,4.5,.38,[-.3,-.26],-.7]);board(kit,{x:2.02,y:.06,w:.32,h:.26});airman(kit,{x:2.9,y:-.42});airman(kit,{x:4.0,y:-.42,way:-1});box(kit,3.45,-.35,0,[.2,.5,.55],colour(kit,'crank'))
      flexible(kit,{x:4.62,y:.3,guns:1,rise:.2,long:.75,ring:0,cal:.0079})
      // Slats along the whole edge, slotted flaps and ailerons behind
      hung(kit,[[.62,4.12,.52,.6,.13],[3.9,4.12,.52,.645,.13]],[1,2.2,3.6],.05);hung(kit,[[3.96,4.12,.52,.645,.13],[7.05,4.12,.44,.69,.13]],[4.4,5.6,6.7],.2)
      for(const s of both){
        kit.skin(...kit.blade([[.62,2.3,.3,.76,.2],[7.0,2.3,.3,.84,.2]],{round:.08,side:s}),true,true);for(const z of steps(.8,8,.87))strut(kit,[2.46,.76+z*.012,s*z],[2.62,.76+z*.012,s*z],.16,.015,skin)
        box(kit,3.25,.71,s*.5,[1.35,.1,.03],skin)
        // Struts of the wing, and the long legs that give way on a hard landing
        const foot=[3.05,-.86,s*.47],hub=[1.95,-1.55,s*1.38];strut(kit,foot,[2.86,.7,s*3.55],.12,.045,skin);strut(kit,foot,[3.72,.68,s*3.55],.1,.04,skin);for(const [x,k] of [[2.95,.5],[3.38,.5]])strut(kit,[x,lerp(-.86,.7,k),s*lerp(.47,3.55,k)],[x<3?2.8:3.6,.69,s*1.95],.05,.02,skin)
        strut(kit,[2.62,.2,s*.6],[2.2,-.85,s*1.12],.12,.1,skin,.15);rod([2.24,-.75,s*1.08],[1.98,-1.6,s*1.4],.085,skin,14);rod([2.0,-1.5,s*1.38],[1.86,-1.93,s*1.52],.05,metal,12);rod([2.62,.2,s*.6],[2.5,.66,s*.5],.03,skin,8)
        strut(kit,[1.75,-.72,s*.34],hub,.09,.04,skin);strut(kit,[3.0,-.95,s*.36],hub,.09,.04,skin);rod([1.86,-1.93,s*1.5],[1.86,-1.93,s*1.68],.03,metal,10);wheel(kit,1.86,-1.93,s*1.62,.29,.16)
        strut(kit,[8.62,-1.12,s*.08],[8.72,-.88,s*1.25],.07,.03,skin)
        strut(kit,[4.4,.5,s*6.6],[4.42,.62,s*6.6],.1,.02,skin)
      }
      strut(kit,[8.9,-1.05,0],[8.95,-1.42,0],.07,.05,skin);rod([8.95,-1.4,0],[8.98,-1.55,0],.03,metal,8);strut(kit,[8.5,-1.1,0],[8.95,-1.4,0],.05,.03,skin);box(kit,9.02,-1.56,0,[.26,.03,.08],black,-.15)
      rod([3.55,.72,0],[3.6,1.2,0],.018,skin,8);pitot(kit,2.4,.76,5,.6);wires(kit,[[3.6,1.18,0],[9.2,.55,0]]);lamps(kit,[2.75,.81,7.08],[9.9,-.7,0])
    },draw:lining
  },
  do217:{
    L:18.2,span:19,seed:217,square:2.35,around:56,open:true,round:1.5,tailRound:.1,scale:92,low:-1.6,high:2.2,paint:{...green,limit:-.3,rise:.45},
    body:[[.62,.46,.6,-.06,2.1],[1,.6,.72,-.17],[1.6,.72,.81,-.26],[2.4,.79,.85,-.3],[3.5,.82,.88,-.33],[5,.82,.9,-.34],[7,.8,.9,-.35],[9,.75,.81,-.34],[11,.66,.69,-.31],[13,.54,.55,-.24],[15,.4,.41,-.15],[16.3,.27,.3,-.11],[17.1,.2,.21,-.1],[17.7,.12,.13,-.1],[18.18,.01,.015,-.1]],
    holes:[[1.36,3.12,.3,2,-.57,.57],[3.3,4.2,.42,2,-.42,.42],[3.48,3.95,-2,-1.02,-.3,.3]],
    wing:[[0,4.65,3.95,.2,.16],[.8,4.7,3.86,.2,.16],[2.85,4.86,3.45,.25,.15],[9.5,5.42,1.98,.48,.1]],tail:[[0,14.55,1.98,.08,.09],[2.95,14.98,1.4,.08,.09]],
    fins:[{z:2.95,round:.25,start:.05,s:[[-.36,15.55,1.15,0,.05],[-.08,14.9,1.95,0,.05],[.3,15.1,1.72,0,.08],[1.2,15.36,1.36,0,.08],[1.55,15.55,1,0,.08]]}],
    plan:plan([[[0,4.65,3.95],[2.85,4.86,3.45],[9.5,5.42,1.98]],[1.1,1.75,3.75,4.5,5.25,6,6.75,7.5,8.2],[.13,.4,.62],[[.95,2.3,.78],[3.4,4.9,.78],[4.95,8.5,.78]]],[[[0,14.55,1.98],[2.95,14.98,1.4]],[.6,1.2,1.8,2.4],[.3],[[.35,2.85,.6]]]),
    profile:{cuts:[[[16.12,1.5],[16.12,-.35]],[[5.1,-.72],[9.6,-.72]],[[17.05,.2],[17.05,-.4]]],lines:[...rings([.95,1.7,2.5,3.35,4.5,5.7,6.9,8.1,9.7,10.9,12.1,13.3,14.4,15.6],.7,-1.3),[[1,.12],[16.8,-.02]],[[4.4,.4],[14.5,.15]],[[9.6,-.72],[15.5,-.35]]],ribs:[[[16.2,16.8,.1],[16.2,16.62,1.35],7]]},
    soot:[],signs:{kind:'cross',wing:[6.5,.42,.72],body:[10.6,-.14,.42],letters:[letter('U5',9.4,-.12,.58),letter('KN',11.9,-.08,.52)]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under'),zinc=colour(kit,'zinc')
      // The nose of many flat panes, with the guns of the bomb aimer
      glazed(kit,[[0,.04,.04,.0],[.07,.17,.2,.0],[.25,.32,.38,-.01],[.45,.41,.52,-.04],[.63,.465,.61,-.06]],{square:2.1,bars:steps(.03,12,1/12)});gun(kit,[.4,.0,0],[-.45,.02,0]);gun(kit,[1.2,-.93,-.2],[-.05,-.93,-.2],.024,'burst')
      box(kit,.95,-.42,0,[.7,.03,.8],zinc)
      // Four men close together: pilot to port, observer before and below, the gunners aft
      tub(kit,[1.37,3.1,.56,[.3,.32],-.62],'crank');airman(beside(kit,-.27),{x:2.0,y:.0});board(beside(kit,-.25),{x:1.42,y:.4,w:.24,h:.26});airman(beside(kit,.27),{x:1.55,y:-.22,cap:'#3b3f3a'});box(kit,2.75,.15,.3,[.4,.5,.4],black);box(kit,3.1,.05,0,[.03,.9,1],zinc)
      canopy(kit,{square:2.7,s:[[.78,.12,.03,.52],[1.05,.44,.4,.36],[1.45,.58,.66,.31],[1.95,.62,.72,.3],[2.45,.63,.72,.3],[2.9,.62,.68,.31],[3.2,.57,.36,.38]],bars:[.17,.3,.43,.57,.7,.83],frame:.016})
      gunTurret(kit,{x:3.74,y:.5,r:.43,high:.6,face:Math.PI,rise:.06,guns:1,long:.7,cal:.013,ribs:8,square:1.5,seat:-.62});rod([3.74,.42,0],[3.74,.5,0],.45,skin,32);tub(kit,[3.32,4.18,.4,.42,-.5])
      // The deep step under the nose ends in the gunner's glass
      hull(kit,[[.68,.12,.08,-.72],[1,.34,.3,-.8],[1.7,.43,.36,-.91],[3.4,.44,.4,-1]],{square:2.6});glazed(kit,[[3.4,.44,.4,-1],[3.78,.4,.35,-1],[4.15,.2,.2,-1.05]],{square:2.6,bars:[.55,.65,.75,.85,.95],thin:.017});gun(kit,[3.85,-1.1,0],[4.65,-1.32,0],.018)
      for(const s of both){
        for(const x of [2.5,2.85])box(kit,x,-1.0,s*.42,[.26,.17,.05],black);gun(kit,[2.55,.55,s*.55],[2.05,.6,s*1.2])
        const z=s*2.85,y=.03,k=beside(kit,z,y)
        shell(kit,[[2.5,.55,.55,y],[2.56,.6,.6,y],[2.7,.625,.625,y]],colour(kit,'cowl'),{z,close:false}).material.side=2
        hull(kit,[[2.68,.625,.625,y],[3.1,.645,.645,y],[3.85,.64,.64,y]],{z,around:40,close:false});hull(kit,[[3.8,.6,.6,y],[4.6,.6,.63,.0],[5.8,.56,.6,-.1],[7,.44,.5,-.2],[8,.27,.32,-.2],[8.9,.02,.03,-.12]],{z,square:2.2,around:40,close:'tail'})
        radial(kit,{x:2.51,y,z,r:.52,lip:.035,rows:2,cylinders:7,nose:.2,shaft:.05});airscrew(kit,{x:2.4,y,z,r:1.95,blades:3,spinner:[.25,.42,.9],shape:[.08,.16,.11],paint:'#263026',tip:'#263026',back:.14})
        for(let i=0;i<12;i++){const q=i/12*TAU,d=(r,a)=>[y+Math.cos(q+a)*r,z+Math.sin(q+a)*r];strut(kit,[2.48,...d(.23,0)],[2.48,...d(.48,.12)],.07,.05,colour(kit,'crank'))}
        gills(k,{x:3.83,r:[.64,.64],long:.2,open:.05,n:22,skip:[[.44,.56]]});for(const q of [.12,-.2])exhausts(k,{x:4.12,y:q,z:.6,n:3,step:.13,long:.2,out:.05})
        hull(kit,[[2.75,.13,.07,.65],[2.9,.16,.1,.66],[3.75,.03,.02,.66]],{z,around:20});box(kit,2.75,.66,z,[.02,.08,.2],black)
        for(const o of [.12,-.12])rod([5,-.62+Math.abs(o)*.1,z+o],[7,-.7,z+o],.007,black,5)
        for(const x of [7.05])for(const u of [5.4,8])strut(kit,[x,.36,s*u],[x+.35,.2,s*u],.12,.03,under)
        rod([16.15,1.0,s*3.0],[16.5,1.0,s*3.06],.012,black,5)
      }
      // The brake for diving, folded to a point behind the tail
      for(let i=0;i<4;i++){const q=(i+.5)*TAU/4,d=r=>[-.1+Math.cos(q)*r,Math.sin(q)*r];rod([17.1,...d(.212)],[18.0,...d(.05)],.012,black,6)}
      tailWheel(kit,14.6,-.62,.2,[14.3,-.35,0]);strut(kit,[3.05,.95,.2],[3.1,1.6,.2],.12,.04,skin,.07);wires(kit,[[3.1,1.58,.2],[15.8,1.5,2.95]],[[3.1,1.58,.2],[15.8,1.5,-2.95]]);ball(kit,5.3,.6,0,[.35,.14,.13],skin)
      pitot(kit,5.4,.44,8.2,.7);lamps(kit,[6.1,.5,9.42],[16.73,1.2,2.95])
    },draw:lining
  },
  fw189:{
    L:12.03,span:18.4,seed:189,square:2.2,around:48,open:true,round:1.1,tailRound:.05,scale:105,low:-1.5,high:1.8,paint:{...green,limit:-.52,rise:.25},
    // The short hull between two booms; its nose and its tail are glass
    body:[[2.95,.72,.74,.13],[3.4,.73,.73,.13],[3.9,.7,.68,.13],[4.6,.6,.56,.13]],
    holes:[[3.12,3.88,.6,2,-.36,.36]],
    wing:[[0,2.5,2.65,-.1,.14],[2.7,2.52,2.68,-.1,.14],[3.3,2.58,2.62,-.04,.14],[9.2,4.3,.98,.5,.1]],tail:[[0,10.5,1.35,-.18,.09],[2.66,10.5,1.35,-.18,.09]],
    fins:[{z:2.72,round:.38,start:.05,s:[[-.5,10.5,1.38,0,.04],[-.25,9.7,2.15,0,.05],[.3,10.2,1.62,0,.08],[.9,10.62,1.2,0,.08],[1.36,10.9,.88,0,.08]]}],
    plan:plan([[[0,2.5,2.65],[3.3,2.58,2.62],[9.2,4.3,.98]],[.95,1.5,3.5,4.2,4.9,5.6,6.3,7,7.7],[.15,.42],[[.75,2.15,.78],[3.35,4.7,.78],[4.75,8.4,.72]]],[[[0,10.5,1.35],[2.66,10.5,1.35]],[.7,1.4,2.1],[.3],[[.05,2.58,.62]]]),
    profile:{cuts:[[[11.28,1.4],[11.28,-.35]],[[2.1,.2],[2.1,-1.1]],[[2.1,-.17],[.55,-.17]]],lines:[...rings([3.3,4.6,5.6,6.6,7.6,8.6,9.6],.3,-1.2),[[2.2,-.42],[11,-.4]]],ribs:[[[11.34,11.85,-.3],[11.34,11.8,1.1],8]]},
    windows:[{x:4.15,y:.36,w:.5,h:.32}],soot:[],signs:{kind:'cross',wing:[6.2,.45,.6],body:[7.1,-.5,.3],letters:[letter('V7',6.4,-.5,.36),letter('1H',7.85,-.46,.33)],bands:[{x:8.35,w:.42,colours:['#c9a227']}]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under'),metal=colour(kit,'metal'),zinc=colour(kit,'zinc')
      // The cabin of flat panes from the nose to the wing
      const nose=[[.88,.02,.02,.12],[.9,.1,.12,.12],[.98,.3,.34,.11],[1.3,.5,.58,.11],[1.75,.63,.7,.12],[2.2,.7,.75,.13],[2.6,.72,.76,.13],[2.96,.72,.745,.13]]
      glazed(kit,nose,{square:2.3,bars:steps(0,14,1/14),thin:.013});box(kit,2.3,-.38,0,[1.25,.03,.8],zinc);box(kit,2.93,-.2,0,[.03,.5,1.2],zinc)
      airman(beside(kit,-.28),{x:2.15,y:-.08});board(beside(kit,-.28),{x:1.6,y:.2,w:.22,h:.2});airman(beside(kit,.3),{x:2.35,y:-.12,cap:'#3b3f3a'});box(beside(kit,.3),1.55,-.25,0,[.3,.25,.25],black);tub(kit,[3.13,3.87,.35,.62,-.4]);airman(kit,{x:3.4,y:.1,way:-1,seat:false})
      gunTurret(kit,{x:3.5,y:.74,r:.38,high:.27,face:Math.PI,rise:.14,guns:1,long:.6,cal:.0079,ribs:8,gunner:false});
      glazed(kit,[[4.55,.6,.56,.13],[5.1,.47,.44,.12],[5.75,.32,.3,.11],[6.4,.17,.17,.1],[6.85,.05,.05,.09]],{square:2.2,bars:steps(.0625,8,.125)});rod([6.36,.1,0],[6.42,.1,0],.18,skin,24);gun(kit,[6.3,.1,0],[7.2,.12,0]);for(const s of both)gun(kit,[2.9,-.16,s*.98],[2.25,-.16,s*.98])
      for(const s of both){
        const z=s*2.72,y=-.17,k=beside(kit,z)
        hull(kit,[[.5,.29,.3,-.2],[.62,.37,.5,-.42],[1.2,.45,.58,-.46],[2.5,.52,.63,-.5],[4,.5,.61,-.54],[5.5,.42,.52,-.52],[7.5,.3,.39,-.52],[9.5,.17,.25,-.47],[11,.07,.14,-.45],[11.95,.012,.03,-.44]],{z,square:2.6,around:40},false)
        // Two blades, and before them the vanes by which the wind turns their pitch
        airscrew(kit,{x:.42,y,z,r:1.32,blades:2,spinner:[.17,.4,.8],shape:[.07,.16,.11],paint:'#263026',tip:'#263026',back:.12})
        for(let i=0;i<8;i++){const q=i/8*TAU,g=new T.BoxGeometry(.3,.13,.012).rotateX(.35).translate(.13,.2,0).rotateX(q),m=new T.Mesh(kit.own(g),kit.materials.spinner);kit.props.at(-1).add(m)}
        box(kit,.56,-.62,z,[.05,.26,.34],black);for(const o of both)box(kit,.5,-.17,z+o*.21,[.04,.18,.07],black)
        exhausts(k,{x:.95,y:-.72,z:.47,n:6,step:.17,long:.13,r:.028,out:.05,fall:-.005,flat:1.2});for(const o of both)for(const i of steps(0,6,1))box(kit,1.75+i*.05,-.45,z+o*.485,[.018,.22,.02],black)
        hull(kit,[[1.0,.08,.07,.12],[1.12,.1,.09,.12],[1.7,.02,.02,.12]],{z,around:18});box(kit,1.0,.13,z,[.02,.08,.12],black)
        for(const o of [.02,.3,-.3])rod([2.7,-1.12+Math.abs(o)*.17,z+o],[4.7,-1.12+Math.abs(o)*.17,z+o],.007,black,5)
        // Small bombs under the wing outboard of the booms
        for(const u of [3.55,4]){box(kit,3.75,-.2,s*u,[.4,.12,.05],under);bomb(kit,{x:3.3,y:-.36,z:s*u,l:1.08,r:.1,bands:false})}
        strut(kit,[4.4,.35,s*7],[4.4,.12,s*7],.05,.02,under)
      }
      tailWheel(kit,10.95,-.92,.18,[10.8,-.2,0]);rod([3.05,.86,.25],[3.12,1.35,.25],.02,skin,8);for(const s of both)wires(kit,[[3.12,1.33,.25],[11.1,1.3,s*2.72]])
      pitot(kit,3.3,.2,5.45,.9);lamps(kit,[4.75,.51,9.14],[11.94,-.44,2.72])
    },draw:lining
  },
  hs129:{
    L:9.75,span:14.2,seed:129,round:.4,tailRound:.5,scale:135,low:-1.2,high:2.4,paint:{...green,limit:.02,rise:.1},
    // A keel hidden in the hull, whose own shape stands below: three-cornered, narrow on top
    body:[[3,.2,.2,.2],[6,.2,.2,.2]],
    holes:[[1.22,2.02,.5,2,-.26,.26]],
    wing:[[0,1.83,2.62,.02,.18],[2.15,1.84,2.24,.03,.17],[7.1,1.88,1.05,.32,.1]],tail:[[0,8.42,1.24,.1,.09],[2.42,8.72,.84,.1,.09]],
    fins:[{round:.18,start:.05,s:[[.08,8.9,.78,0,.05],[.45,8.22,1.45,0,.06],[1.2,8.54,1.08,0,.09],[1.8,8.82,.72,0,.09],[2.06,8.95,.5,0,.08]]}],
    plan:plan([[[0,1.83,2.62],[2.15,1.84,2.24],[7.1,1.88,1.05]],[.8,1.4,2.9,3.6,4.3,5,5.7,6.3],[.16,.42],[[.62,3.3,.8],[3.35,6.75,.72]]],[[[0,8.42,1.24],[2.42,8.72,.84]],[.6,1.2,1.8],[.3],[[.14,2.05,.6]]]),
    profile:{cuts:[[[9.15,1.75],[9.15,.3]],[[8.88,2.1],[8.98,1.78],[9.15,1.75]],[[4.95,.38],[5.5,.38],[5.5,.05],[4.95,.05],[4.95,.38]]],lines:[...rings([.55,1.05,2.12,3,4.7,5.6,6.4,7.2,8],1,-.25),[[.6,.12],[8.6,.12]],[[2.2,.66],[7.8,.36]]],ribs:[[[9.21,9.66,.3],[9.21,9.5,1.9],8]]},
    soot:[],signs:{kind:'cross',wing:[4.8,.45,.52],body:[6.1,.2,.26],letters:[letter('F',5.58,.2,.34,'#e8e6df')],bands:[{x:6.75,w:.4,colours:['#c9a227']}]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under')
      const rows=[[0,.02,.02,.03],[.06,.13,.1,.05],[.3,.3,.21,.09],[.7,.42,.33,.16],[1.05,.475,.43,.24],[1.4,.5,.52,.31],[2.05,.51,.58,.37],[3,.51,.585,.37],[4.4,.47,.55,.35],[6,.36,.44,.29],[7.4,.24,.32,.22],[8.6,.13,.2,.15],[9.4,.05,.09,.09],[9.73,.01,.02,.07]]
      const [points,index]=kit.rings(rows,{square:2.5,around:44,fine:4}),mid=x=>{let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(x-a[0])/(b[0]-a[0]);return [lerp(a[3],b[3],q),lerp(a[2],b[2],q)]}
      kit.skin(points.map(([x,y,z])=>{const [m,h]=mid(x);return [x,y,z*(1-.42*Math.max(-.15,Math.min(1,(y-m)/Math.max(.02,h))))]}),index)
      // One man in a narrow box of armour behind thick glass; three of the dials sit outside on the engines
      tub(kit,[1.23,2.01,.255,.6,-.12],'crank');board(kit,{x:1.28,y:.56,w:.2,h:.2});airman(kit,{x:1.72,y:.06});box(kit,1.98,.62,0,[.04,.62,.42],colour(kit,'crank'),.08)
      canopy(kit,{square:3.6,s:[[.98,.24,.03,.6],[1.24,.29,.42,.58],[1.72,.3,.44,.58],[2.08,.3,.41,.58]],bars:[.22,.78],frame:.022,material:skin});rod([.92,.6,0],[1.02,.72,0],.018,black,8)
      for(const s of both){
        // Two cannon and two machine guns along the sides, their breeches under long blisters
        kit.skin(...kit.rings([[3.1,.03,.05,.32],[3.35,.12,.2,.36],[4.2,.13,.22,.38],[4.75,.08,.16,.38],[4.9,.02,.05,.38]],{z:s*.43,around:24,fine:3}),true);hull(kit,[[1.15,.02,.03,.12],[1.35,.06,.08,.12],[3.1,.07,.1,.24],[3.4,.04,.06,.28]],{z:s*.47,around:20})
        gun(kit,[1.5,.13,s*.49],[.88,.13,s*.49],.022,'burst');gun(kit,[1.7,-.02,s*.45],[1.0,-.02,s*.45],.014)
        const z=s*2.15,y=-.06,k=beside(kit,z,y)
        shell(kit,[[.83,.43,.43,y],[.88,.48,.48,y],[1,.505,.505,y]],colour(kit,'cowl'),{z,close:false}).material.side=2
        hull(kit,[[.98,.505,.505,y],[1.3,.52,.52,y],[1.85,.505,.505,y]],{z,around:40,close:false});radial(kit,{x:.84,y,z,r:.41,lip:.03,rows:2,cylinders:7,nose:.2,shaft:.05});airscrew(kit,{x:.74,y,z,r:1.3,blades:3,shape:[.08,.17,.12],spinner:[.24,.52,.8],paint:'#263026',tip:'#263026',back:.1})
        gills(k,{x:1.82,r:[.505,.505],long:.14,open:.035,n:20,skip:[[.42,.58]]});hull(kit,[[1.85,.45,.46,y],[2.4,.46,.46,-.05],[3,.4,.42,-.08],[3.5,.28,.36,-.14],[4.05,.1,.2,-.2],[4.25,.02,.04,-.2]],{z,around:36,close:'tail'})
        // Filters of the air on top, exhausts, oil cooler, and the wheel that stays half in the open
        hull(kit,[[1.0,.07,.05,.45],[1.1,.1,.08,.46],[2.2,.09,.06,.44],[2.7,.02,.02,.36]],{z,square:3,around:20});box(kit,1.0,.45,z,[.02,.07,.13],black);for(const o of both)rod([1.95,-.38,z+o*.4],[2.35,-.46,z+o*.47],.05,kit.pipe??=kit.plain('#4a3d34',{metalness:.5,roughness:.6}),12)
        hull(kit,[[1.0,.13,.07,-.58],[1.12,.17,.1,-.58],[1.75,.12,.06,-.56]],{z,square:3,around:20});box(kit,1.0,-.58,z,[.02,.1,.24],black);wheel(kit,3.35,-.42,z,.34,.19);for(const o of both)sheet(kit,[[2.7,-.4,z+o*.2],[3.85,-.36,z+o*.17],[3.7,-.58,z+o*.17],[2.85,-.6,z+o*.2]],.015,under)
        box(kit,1.45,.41,z-s*.24,[.12,.07,.09],black);strut(kit,[2.9,.1,s*5.4],[2.95,-.1,s*5.4],.05,.02,under)
        for(const u of [3,3.35])box(kit,2.7,-.15+(u-3)*.05,s*u,[.5,.25,.05],under),bomb(kit,{x:2.2,y:-.4+(u-3)*.05,z:s*u,l:1.08,r:.1,bands:false})
      }
      tailWheel(kit,9.1,-.42,.18,[8.9,.02,0]);rod([3.2,.92,0],[3.25,1.4,0],.02,skin,8);wires(kit,[[3.25,1.38,0],[8.95,1.98,0]]);pitot(kit,1.95,.22,5.3,.6);lamps(kit,[2.2,.32,7.06],[9.74,.07,0])
    },draw:lining
  },
  me410:{
    L:12.48,span:16.34,seed:410,square:2.25,around:56,open:true,round:.9,tailRound:.6,scale:112,low:-1.2,high:2.5,paint:{top:['#626b6f','#4f585c'],under:'#93a0a6',pattern:'splinter',limit:.15,rise:-.9,mottle:'#5a6468',frame:'#515b5f',cowl:'#626b6f',spinner:'#22282a'},
    body:[[.405,.02,.02,.24],[.42,.1,.1,.24],[.48,.24,.25,.22],[.75,.42,.47,.2],[1.05,.51,.66,.19],[1.4,.56,.78,.19],[2.2,.6,.8,.15],[3.2,.6,.74,.1],[4.2,.58,.69,.06],[5.2,.55,.64,.05],[6.5,.46,.56,-.03],[8,.35,.47,-.15],[9.8,.2,.37,-.34],[11.2,.1,.29,-.47],[12.1,.04,.19,-.52],[12.42,.012,.06,-.5]],
    holes:[[1.62,4.3,.5,2,-.41,.41]],
    wing:[[0,2.1,3.55,-.17,.15],[.55,2.13,3.4,-.16,.15],[2.45,2.26,2.85,-.06,.15],[8.17,2.86,1.12,.36,.1]],tail:[[0,10.85,1.45,-.35,.09],[2.95,11.35,.86,-.35,.09]],
    fins:[{round:.45,start:.05,s:[[-.45,10.9,1.4,0,.04],[-.05,9.85,2.52,0,.06],[.6,10.3,2.08,0,.08],[1.2,10.66,1.68,0,.09],[1.72,11,1.22,0,.09],[2.06,11.22,.88,0,.08]]}],
    plan:plan([[[0,2.1,3.55],[.55,2.13,3.4],[2.45,2.26,2.85],[8.17,2.86,1.12]],[1,1.6,3.2,3.9,4.6,5.4,6.1,6.8,7.5],[.14,.42],[[.62,1.9,.78],[3.1,4.65,.78],[4.7,7.5,.72]]],[[[0,10.85,1.45],[2.95,11.35,.86]],[.6,1.2,1.8],[.3],[[.14,2.5,.6]]]),
    profile:{cuts:[[[11.72,2.05],[11.66,-.1]],[[1.05,.5],[1.05,-.45]],[[1.3,-.45],[3.6,-.5]]],lines:[...rings([4.55,5.3,6.6,7.4,8.2,9,9.8,10.6],.8,-.9),[[1.2,.1],[5.4,.1]],[[6.6,.15],[10.8,-.2]],[[6.4,-.3],[11.4,-.6]]],ribs:[[[11.72,12.35,.05],[11.78,12.2,1.85],8]]},
    soot:[],signs:{kind:'cross',wing:[5.7,.45,.58],body:[8.1,-.1,.29],letters:[letter('3U',7.44,-.06,.38,'#22282a'),letter('CP',8.8,-.16,.34,'#22282a')]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,skin=colour(kit,'skin'),under=colour(kit,'under'),metal=colour(kit,'metal')
      // The short nose with two cannon and two machine guns
      for(const s of both){gun(kit,[.8,-.02,s*.2],[.26,-.02,s*.2],.024,'burst');gun(kit,[.8,.2,s*.26],[.34,.2,s*.26],.014)}
      // Pilot, and the gunner behind who looks aft and steers both barbettes from afar
      tub(kit,[1.63,4.28,.4,[.62,.48],-.42]);board(kit,{x:1.72,y:.72,w:.34,h:.32});airman(kit,{x:2.4,y:.14});airman(kit,{x:3.5,y:-.02,way:-1});box(kit,2.92,.45,0,[.05,.75,.6],colour(kit,'crank'),.1);box(kit,4.02,.3,0,[.2,.28,.5],black);rod([3.95,.44,0],[3.92,.66,0],.03,black,8);ball(kit,3.92,.68,0,[.07,.05,.07],metal)
      canopy(kit,{square:2.5,s:[[1.3,.2,.03,.95],[1.62,.42,.46,.72],[1.98,.47,.83,.69],[2.45,.49,.87,.66],[2.98,.49,.82,.62],[3.5,.5,.66,.58],[3.95,.48,.5,.54],[4.38,.38,.28,.52],[5.05,.08,.04,.63]],bars:[.2,.4,.6,.8],frame:.015})
      for(const s of both)ball(kit,3.72,.76,s*.47,[.28,.15,.1],kit.materials.glass)
      for(const s of both){
        // The barbettes: a drum in each side of the hull with one heavy machine gun
        rod([6.0,.0,s*.4],[6.0,.0,s*.51],.36,skin,36);kit.add(new T.TorusGeometry(.36,.012,6,36).translate(...kit.at(6.0,.0,s*.51)),black);kit.skin(...kit.rings([[5.5,.03,.04,0],[5.72,.14,.16,0],[6.05,.17,.19,0],[6.4,.1,.11,0],[6.55,.05,.05,0]],{z:s*.54,around:24,fine:3}),true)
        gun(kit,[6.3,.0,s*.62],[7.12,.0,s*.66],.018);box(kit,5.95,.03,s*.7,[.35,.035,.03],black)
        const z=s*2.42,y=-.02,k=beside(kit,z)
        airscrew(kit,{x:.62,y,z,r:1.68,blades:3,shape:[.085,.185,.13],spinner:[.36,.62,1],paint:'#22282a',tip:'#22282a',back:.06})
        hull(kit,[[.64,.355,.37,y],[1.1,.42,.47,-.07],[1.8,.47,.56,-.13],[2.6,.485,.6,-.16],[3.5,.46,.58,-.2],[4.3,.34,.44,-.25],[5,.14,.2,-.27],[5.4,.02,.03,-.26]],{z,square:2.2,around:40})
        exhausts(k,{x:1.25,y:-.2,z:.44,n:6,step:.17,long:.15,r:.042,out:.055});for(const o of both)box(kit,1.68,-.12,z+o*.485,[1.1,.012,.05],colour(kit,'crank'))
        // Scoop of the supercharger outboard, inlet under the spinner, radiators under the wing
        k.skin(...kit.rings([[1.7,.1,.11,.12],[1.85,.13,.14,.12],[2.5,.03,.05,.1]],{z:s*.52,around:20,fine:3}),true);box(kit,1.7,.12,z+s*.52,[.02,.16,.14],black);hull(kit,[[1.35,.2,.08,-.58],[1.5,.25,.12,-.6],[2.5,.1,.04,-.7]],{z,square:3,around:24});box(kit,1.35,-.58,z,[.02,.12,.34],black)
        hull(kit,[[3.35,.4,.1,-.27],[3.45,.43,.13,-.27],[4,.42,.11,-.22],[4.55,.4,.03,-.13]],{z:s*3.45,square:5,around:28});box(kit,3.35,-.27,s*3.45,[.02,.16,.72],black);box(kit,4.45,-.16,s*3.45,[.02,.05,.7],black)
        for(const o of [.03,.27,-.27])rod([2.4,-.74+Math.abs(o)*.18,z+o],[4.2,-.7+Math.abs(o)*.3,z+o],.007,black,5)
        // Slats of the dive brakes above and below the outer wing
        for(const i of steps(0,3,1))for(const u of both)box(kit,3.62+i*.07,(u>0?.21:-.05)+.004*i,s*4.0,[.035,.02,1.3],black,0,-s*.075)
        strut(kit,[4.3,.1,s*6.2],[4.32,-.05,s*6.2],.06,.02,under)
      }
      box(kit,2.2,-.655,0,[1.7,.012,.01],black);strut(kit,[2.78,1.5,0],[2.86,2.2,0],.1,.035,skin,.05);wires(kit,[[2.86,2.18,0],[11.3,1.98,0]]);rod([5.6,-.55,.1],[5.75,-.85,.1],.01,metal,6)
      tailWheel(kit,10.5,-.98,.16,[10.35,-.65,0]);pitot(kit,2.9,.32,7.3,.6);lamps(kit,[3.2,.38,8.12],[12.44,-.48,0])
    },draw:lining
  }
}
