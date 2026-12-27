import * as T from 'three'
import {airman,airscrew,ball,beside,board,box,canopy,colour,exhausts,fixed,flexible,lamps,lining,radial,sheet,strut,tub,turned,wheel,wires} from '../navalPlaneParts.js'

// Fine models of the German fighters of the bombing war. See src/planes/index.js.
const letter=(text,x,y,h,colour)=>({text,x,y,h,colour,face:'600'}),lerp=(a,b,k)=>a+(b-a)*k
const grey={top:['#5c6468','#474f53'],under:'#8d999e',pattern:'splinter',limit:.35,mottle:'#5c6468',frame:'#4a5256',spinner:'#22272a',cowl:'#5c6468',side:'#6c757a'}
/** A place on a wing: rows as in the form, z out, k along the depth. */
const on=(rows,z,k)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],q)+k*lerp(a[2],b[2],q),z]}
/** Lines of a wing: joints at zs, spars at the depths given, and flaps [from, to, depth of the hinge]. */
const plan=(rows,zs,spars,flaps)=>({
  lines:[...zs.map(z=>[on(rows,z,.02),on(rows,z,.98)]),...spars.map(k=>[on(rows,zs[0],k),...rows.slice(1,-1).filter(r=>r[0]>zs[0]).map(r=>on(rows,r[0],k)),on(rows,zs.at(-1),k)])],
  cuts:flaps.map(([a,b,k])=>[on(rows,a,1),on(rows,a,k),on(rows,b,k),on(rows,b,1)]),ribs:flaps.map(([a,b,k])=>[[...[k+.02,.98].map(q=>on(rows,a+.1,q)[0]),a+.1],[...[k+.02,.98].map(q=>on(rows,b-.1,q)[0]),b-.1],Math.round((b-a)*4)])})
const both=(a,b)=>Object.fromEntries(['lines','cuts','ribs'].map(k=>[k,[...a[k],...b[k]]]))
const rings=(xs,top,low)=>xs.map(x=>[[x,top],[x,low]])
/** Cockpit of one man: hole from a to b, half width w, sills, height of the bulkheads at both ends, floor, and the glass over it. */
function cockpit(kit,{a,b,w,sill,ends,floor,seat,glass}){
  tub(kit,[a,b,w,sill,floor]);[a,b].forEach((x,i)=>box(kit,x,(ends[i]+floor)/2,0,[.02,ends[i]-floor,w*1.5],colour(kit,'zinc')));board(kit,{x:a+.06,y:[sill].flat()[0]-.03,w:w*.86,h:.28});airman(kit,{x:seat[0],y:seat[1],vest:true});box(kit,seat[0]+.3,seat[1]+.68,0,[.03,.4,.34],colour(kit,'zinc'),.12);canopy(kit,{frame:.015,...glass})
}
/** A drum of an exhaust or an air inlet: rows as for a turned body, dark inside. */
const pipe=(kit,x0,x1,y,z,r,paint)=>{turned(kit,[[x1,r*.55],[lerp(x0,x1,.35),r*.95],[x0+.04,r],[x0,r*.93],[x0+.05,r*.8]],{y,z,material:colour(kit,paint)});turned(kit,[[x0+.05,r*.82],[x0+.055,.001]],{y,z,material:kit.materials.black})}

/** Clouds of the grey of the top on the pale fin, then the lines. */
const clouded=s=>{
  const {left,right,X,Y,scale,random,form:{L,paint}}=s
  for(const c of [left,right]){
    const g=c.createLinearGradient(X(L*.805),0,X(L*.85),0);g.addColorStop(0,paint.under+'00');g.addColorStop(1,paint.under);c.fillStyle=g;c.fillRect(X(L*.805),0,L*scale,Y(-.1));c.fillStyle=paint.mottle
    for(let i=0;i<230;i++){c.globalAlpha=.14+random()*.2;c.beginPath();c.ellipse(X(L*(.82+random()*.19)),Y(-.2+random()*2),scale*(.05+random()*.1),scale*(.04+random()*.08),random()*3,0,7);c.fill()}c.globalAlpha=1
  }
  lining(s)
}

const wing109=[[0,2.08,2.45,-.47,.13],[.5,2.14,2.31,-.4,.135],[.62,2.15,2.2,-.385,.135],[4.96,2.62,1.12,.04,.1]],tail109=[[0,7.42,1.03,.45,.1],[.2,7.44,1.02,.45,.1],[1.45,7.68,.72,.45,.08]]
const wing190=[[0,1.62,2.94,-.47,.13],[.5,1.67,2.72,-.41,.14],[.72,1.69,2.42,-.375,.145],[.98,1.71,2.22,-.35,.15],[5.25,2.12,1.0,.03,.1]],tail190=[[0,7.48,.98,.22,.1],[1.82,7.72,.76,.22,.08]]

const wing262=[[0,3.45,2.95,-.5,.12],[.55,3.65,2.72,-.465,.12],[2.05,4.16,2.15,-.36,.11],[6.25,5.55,1.05,.05,.09]],tail262=[[0,8.62,1.45,.85,.09],[1.95,9.22,.68,.85,.08]]
const wing110=[[0,2.97,3.62,-.47,.16],[.5,3.05,3.48,-.44,.16],[.65,3.07,3.4,-.43,.16],[8.12,4.37,1.1,.03,.1]],tail110=[[0,10.95,1.7,.33,.09],[2.15,11.17,1.47,.33,.09],[2.62,11.22,.95,.33,.09]]

export const germanFighters={
  bf109:{
    L:8.84,span:9.92,seed:101,square:2.15,around:64,open:true,round:.95,tailRound:.42,scale:170,low:-1.3,high:2.1,paint:grey,
    body:[[.6,.335,.36,.005],[.8,.37,.42,0],[1.2,.395,.485,-.02],[2,.415,.57,-.06],[2.5,.42,.585,-.075],[3.05,.425,.605,-.1],[3.6,.42,.625,-.12],[4.15,.41,.645,-.1],[4.6,.4,.65,-.07],[5.2,.36,.59,-.07],[6,.295,.49,-.065],[7,.2,.345,-.04],[7.5,.145,.28,-.03],[8,.075,.2,-.06],[8.2,.04,.15,-.08]],
    holes:[[3.05,4.36,.24,2,-.33,.33]],wing:wing109,tail:tail109,
    fins:[{round:.33,start:.12,s:[[-.14,7.9,.75,0,.05],[.1,7.4,1.43,0,.08],[.3,7.2,1.62,0,.085],[.6,7.41,1.35,0,.09],[.9,7.65,1.02,0,.09],[1.19,7.86,.68,0,.08]]}],
    engines:[],
    plan:both(plan(wing109,[.75,1.25,1.8,2.35,2.9,3.5,4.05,4.42],[.14,.42],[[.62,1.5,.78],[1.5,2.82,.78],[2.82,4.42,.74]]),plan(tail109,[.3,.75,1.1],[.3],[[.14,1.3,.66]])),
    profile:{cuts:[[[7.83,1.1],[8.2,.83],[8.2,-.24]],[[8.2,.55],[7.45,.55]],[[2.5,.5],[2.5,.02],[.8,-.05],[.8,.5]]],lines:[...rings([4.75,5.3,5.85,6.4,6.95],.7,-.8),...rings([.8,2.5],.5,-.7),[[4.4,.3],[7.3,.12]],[[4.4,-.35],[7.3,-.18]],[[1.05,-.24],[1.05,-.6],[2.1,-.62]]],ribs:[[[8.25,8.78,-.05],[8.25,8.6,1],7]]},
    soot:[[2.1,-.2,2.8,.26,.16]],
    signs:{kind:'cross',wing:[3.6,.45,.45],body:[6,.02,.3],letters:[letter('4',5.1,0,.46,'#e8e6df')],bands:[{x:6.6,w:.42,colours:['#a8322a']}]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,under=colour(kit,'under'),skin=colour(kit,'cowl'),metal=colour(kit,'metal')
      airscrew(kit,{x:.58,y:0,r:1.5,shape:[.07,.19,.14],spinner:[.33,.58,1.25],paint:'#2c332b',tip:'#2c332b'});rod([.03,0,0],[-.02,0,0],.035,black,12)
      kit.muzzles.push({at:kit.at(-.02,0,0),way:[1,0,0],cal:.02,kind:'burst'})
      exhausts(kit,{x:.98,y:-.16,z:.385,step:.185,n:6,long:.17,r:.05,out:.06,flat:1.35});for(const s of [1,-1])box(kit,1.5,-.1,s*.415,[1.2,.012,.09],colour(kit,'crank'))
      // Two heavy machine guns behind their bulges over the engine
      for(const s of [1,-1]){box(kit,1.35,.43,s*.2,[.78,.02,.055],black,-.06);rod([1.75,.415,s*.2],[1.35,.4,s*.2],.018,kit.materials.steel,10);kit.muzzles.push({at:kit.at(1.0,.43,s*.2),way:[1,.02,0],cal:.013,kind:'mg'})
        ball(kit,2.28,.28,s*.3,[.34,.15,.12],skin)}
      // Air inlet of the supercharger to port, oil cooler under the engine
      kit.skin(...kit.rings([[2.06,.12,.12,.06],[2.12,.13,.13,.06],[2.35,.11,.12,.06],[2.6,.03,.05,.06]],{z:-.47,around:20,fine:4}),true);pipe(kit,2.02,2.2,.06,-.475,.115,'cowl')
      kit.skin(...kit.rings([[1.22,.18,.13,-.5],[1.35,.21,.15,-.5],[1.8,.21,.14,-.52],[2.15,.17,.05,-.6]],{square:3,around:28,fine:3}),true);box(kit,1.22,-.53,0,[.02,.16,.31],black);box(kit,2.12,-.62,0,[.02,.06,.3],black)
      cockpit(kit,{a:3.06,b:4.35,w:.33,sill:[.29,.31],ends:[.46,.5],floor:-.42,seat:[3.74,-.3],glass:{square:4.4,s:[[3.0,.32,.17,.29],[3.24,.335,.325,.285],[3.42,.34,.345,.285],[4.04,.335,.35,.285],[4.36,.27,.21,.4],[4.62,.05,.05,.55]],bars:[.27,.73]}})
      rod([3.03,.31,.31],[3.4,.6,.27],.013,kit.materials.frame,6);rod([3.03,.31,-.31],[3.4,.6,-.27],.013,kit.materials.frame,6)
      strut(kit,[4.54,.56,0],[4.52,1.14,0],.09,.03,skin,.045);wires(kit,[[4.53,1.13,0],[7.84,1.1,0]],[[4.95,.5,0],[5.6,1.12,0]])
      // Radiators, wheels folded outwards and the balance weights of the ailerons
      for(const s of [1,-1]){
        const y=z=>-.4+(z-.5)*.099-.13
        kit.skin(...kit.rings([[3.02,.4,.09,-.525],[3.1,.42,.11,-.53],[3.6,.42,.1,-.5],[4.1,.4,.03,-.42]],{z:s*1.01,square:5,around:28,fine:3}),true);box(kit,3.02,-.53,s*1.01,[.02,.13,.7],black);box(kit,3.99,-.46,s*1.01,[.02,.05,.68],black)
        wheel(kit,2.86,y(1.62)-.015,s*1.72,.33,.14,'y');kit.add(new T.CylinderGeometry(.37,.37,.02,32).rotateX(s*-.1).translate(...kit.at(2.86,y(1.7)+.035,s*1.72)),black)
        sheet(kit,[[2.6,y(.6)-.02,s*.55],[2.82,y(.6)-.02,s*.55],[2.98,y(1.5)-.025,s*1.52],[2.64,y(1.5)-.025,s*1.52]],.02,under)
        strut(kit,[3.65,-.06,s*4.05],[3.5,-.22,s*4.05],.05,.02,under)
      }
      rod([2.45,-.11,-4.05],[2.2,-.12,-4.05],.012,metal,8);rod([2.65,-.1,-4.05],[2.45,-.11,-4.05],.012,metal,8)
      wheel(kit,7.72,-.36,0,.13,.09);strut(kit,[7.55,-.22,0],[7.72,-.34,0],.16,.06,skin,.08)
      lamps(kit,[3.05,.04,4.93],[8.83,.12,0])
    },draw:clouded
  },
  fw190:{
    L:8.95,span:10.5,seed:103,around:64,open:true,round:.5,tailRound:.35,scale:165,low:-1.3,high:2.2,paint:grey,
    body:[[.6,.46,.47,.01],[.64,.5,.52,.01],[.72,.55,.57,.015],[.85,.59,.61,.02],[1.1,.615,.635,.02],[2,.61,.665,.015],[3,.57,.695,.015],[3.6,.535,.7,.01],[4.5,.47,.7,.03],[4.85,.44,.68,.04],[5.5,.375,.59,-.01],[6,.32,.51,-.06],[6.8,.23,.41,-.09],[7.4,.165,.37,-.055],[7.9,.1,.29,-.02],[8.2,.05,.2,0]],
    holes:[[3.2,4.52,.47,2,-.33,.33]],wing:wing190,tail:tail190,
    fins:[{round:.12,start:.12,s:[[-.2,8.1,.66,0,.05],[0,7.75,1.15,0,.07],[.32,7.25,1.68,0,.08],[.42,7.4,1.52,0,.085],[.6,7.55,1.36,0,.09],[1,7.82,1.02,0,.09],[1.4,8.08,.56,0,.08]]}],
    engines:[],
    plan:both(plan(wing190,[1.1,1.65,2.25,2.93,3.5,4.1,4.75],[.16,.45],[[1.02,2.92,.76],[2.92,5.05,.76]]),plan(tail190,[.4,.9,1.4],[.3],[[.16,1.72,.6]])),
    profile:{cuts:[[[8.4,1.42],[8.4,1.05],[8.5,1.05],[8.5,-.3]],[[2,.68],[2,-.65]]],lines:[...rings([.72,.9],.68,-.66),...rings([2.75,4.65,5.2,5.8,6.4,7],.8,-.75),[[.9,0],[2,0]],[[2.8,.3],[7.6,.12]],[[4.4,-.35],[7.6,-.12]]],ribs:[[[8.54,8.88,-.1],[8.54,8.74,1.15],8]]},
    soot:[[2.25,.17,2.9,.34,.2]],
    signs:{kind:'cross',wing:[3.75,.45,.46],body:[6.05,-.02,.3],letters:[letter('6',5.2,-.02,.48,'#d9b23c')],bands:[{x:6.6,w:.4,colours:['#d9b23c']}]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,under=colour(kit,'under'),skin=colour(kit,'cowl'),metal=colour(kit,'metal')
      radial(kit,{x:.6,r:.41,lip:.05,rows:1,cylinders:7,nose:.1,shaft:.02});airscrew(kit,{x:.42,r:1.65,shape:[.07,.165,.125],spinner:[.24,.42,1.2],back:.14,paint:'#2c332b',tip:'#2c332b'})
      // The fan that cools the engine
      for(let i=0;i<12;i++){const q=i/12*2*Math.PI,p=(r,o,x)=>[x,Math.cos(q)*r-Math.sin(q)*o,Math.sin(q)*r+Math.cos(q)*o];sheet(kit,[p(.2,-.03,.6),p(.39,-.05,.6),p(.39,.05,.67),p(.2,.03,.67)],.01,metal)}
      for(const s of [1,-1]){
        kit.skin(...kit.rings([[.95,.03,.05,-.17],[1.12,.1,.14,-.17],[1.5,.1,.13,-.18],[1.85,.03,.05,-.2]],{z:s*.62,around:20,fine:4}),true)
        // Exhausts in their recess, then the cooling slots
        box(kit,2.1,.17,s*.582,[.2,.38,.07],black);for(let i=0;i<4;i++)rod([2.0,.31-i*.095,s*.54],[2.19,.305-i*.095,s*.605],.036,colour(kit,'crank'),12);for(const x of [2.3,2.41])box(kit,x,.17,s*.582,[.03,.24,.03],black)
        rod([2.05,.63,s*.18],[1.5,.625,s*.18],.022,black,10);box(kit,1.8,.635,s*.18,[.5,.03,.05],black);kit.muzzles.push({at:kit.at(1.5,.625,s*.18),way:[1,0,0],cal:.0079,kind:'mg'})
        // Wheels folded inwards
        const y=z=>-.53+(z-.7)*.087
        wheel(kit,2.35,-.6,s*.45,.34,.13,'y');sheet(kit,[[2.1,y(.75)-.02,s*.78],[2.62,y(.75)-.02,s*.78],[2.5,y(1.95)-.015,s*1.95],[2.2,y(1.95)-.015,s*1.95]],.02,under)
        ball(kit,2.75,-.28,s*2.72,[.22,.07,.09],under)
      }
      fixed(kit,{x:1.72,y:-.33,z:1.1,long:.38,r:.022,cal:.02});fixed(kit,{x:1.95,y:-.2,z:2.62,long:.25,r:.022,cal:.02})
      cockpit(kit,{a:3.2,b:4.51,w:.33,sill:[.5,.5],ends:[.62,.6],floor:-.25,seat:[3.85,-.02],glass:{square:2.7,s:[[2.98,.2,.05,.7],[3.2,.3,.27,.6],[3.56,.345,.47,.48],[4.1,.335,.4,.48],[4.52,.27,.3,.48],[4.72,.12,.12,.63]],bars:[.3,.7],hoops:[0,2,4,5]}})
      ball(kit,2.42,.7,.18,[.09,.03,.04],skin);ball(kit,2.42,.7,-.18,[.09,.03,.04],skin)
      wires(kit,[[4.08,.88,0],[8.1,1.4,0]]);rod([5.2,-.6,.1],[5.4,-.82,.1],.01,metal,6)
      rod([1.95,-.17,2.99],[1.2,-.17,2.99],.014,metal,8)
      wheel(kit,8.17,-.28,0,.15,.1);strut(kit,[7.95,-.12,0],[8.15,-.24,0],.2,.07,skin,.1)
      lamps(kit,[2.55,.05,5.24],[8.93,.12,0])
    },draw:clouded
  },
  me262:{
    L:10.6,span:12.5,seed:113,round:.35,tailRound:.2,scale:140,low:-1.4,high:2.4,paint:{top:['#525a45','#6b6a4c'],under:'#93a3aa',pattern:'splinter',limit:-.3,mottle:'#525a45',frame:'#4b5340',cowl:'#525a45',spinner:'#525a45'},
    // A keel hidden in the hull, whose own shape stands below: wide at the belly and narrow on top
    body:[[3.6,.2,.2,-.5],[6,.2,.2,-.5]],
    holes:[[4,5.3,.5,2,-.31,.31]],wing:wing262,tail:tail262,
    fins:[{round:.16,s:[[.15,7.9,2.4,0,.05],[.5,8.32,2.27,0,.07],[.85,8.7,1.87,0,.085],[1.4,9.1,1.34,0,.09],[1.95,9.5,.83,0,.085]]}],
    engines:[],
    plan:both(plan(wing262,[.75,1.35,2.75,3.4,4.05,4.7,5.35,5.95],[.13,.45],[[.62,1.6,.74],[2.55,4.1,.78],[4.1,6,.78]]),plan(tail262,[.4,.9,1.4],[.35],[[.16,1.85,.68]])),
    profile:{cuts:[[[10.05,1.9],[10.0,.32]],[[.62,.25],[.62,-.62]],[[1.05,.12],[2.75,.2],[2.75,.6]],[[1.05,.12],[1.05,.4]]],lines:[...rings([2.75,3.4,5.9,6.6,7.3,8,8.7,9.4],.8,-.85),[[2.8,.25],[9.6,.3]],[[1.1,-.3],[9.4,.08]],[[8.6,1.35],[10.2,1.35]]],ribs:[[[10.1,10.5,.45],[10.04,10.3,1.75],7]]},
    signs:{kind:'cross',wing:[4.2,.45,.48],body:[7.1,.1,.3],letters:[letter('9',6.2,.08,.46,'#d9b23c')],bands:[{x:7.75,w:.33,colours:['#1f3f7a','#a8322a']}]},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,metal=colour(kit,'metal'),skin=colour(kit,'cowl')
      const [points,index]=kit.rings([[.02,.04,.05,-.25],[.12,.13,.15,-.25],[.35,.23,.25,-.235],[.8,.35,.385,-.19],[1.5,.46,.51,-.12],[2.5,.54,.63,-.05],[3.5,.57,.705,-.01],[4.5,.56,.725,0],[5.5,.51,.695,.02],[6.5,.42,.59,.07],[7.5,.325,.475,.12],[8.5,.22,.345,.17],[9.6,.11,.2,.22],[10.2,.04,.11,.25]],{square:2.3,around:64,fine:4})
      const middle=x=>x<4.5?-.25+.25*Math.min(1,x/4.5)**.6:.25*((x-4.5)/5.7),high=x=>x<4.5?.725*Math.min(1,x/4.5)**.35:lerp(.725,.11,(x-4.5)/5.7)
      kit.skin(points.map(([x,y,z])=>[x,y,z*(1-.3*Math.max(-.5,Math.min(1,(y-middle(x))/high(x))))]),index)
      cockpit(kit,{a:4.01,b:5.29,w:.3,sill:[.55,.55],ends:[.68,.66],floor:-.3,seat:[4.72,.0],glass:{square:2.4,s:[[3.96,.31,.46,.5],[4.35,.325,.505,.5],[5.05,.315,.47,.5],[5.5,.25,.33,.53],[6.05,.06,.07,.66]],bars:[],hoops:[0,2,3,4]}})
      canopy(kit,{square:3,s:[[3.5,.17,.04,.655],[3.96,.31,.46,.5]],bars:[.32,.68],hoops:[0],frame:.016});rod([4.18,.66,0],[4.1,.78,0],.03,black,8)
      // Four heavy cannon in the nose behind flush ports
      for(const s of [1,-1])for(const [x,y,z] of [[.88,.17,.13],[1.14,.18,.21]]){ball(kit,x,y,s*z,[.15,.034,.032],black,-.32);kit.muzzles.push({at:kit.at(x-.17,y,s*z),way:[1,0,0],cal:.03,kind:'burst'})}
      for(const s of [1,-1]){
        const z=s*2.05,y=-.69,shut=(x,w,l)=>rod([x,-.735,s*w],[x+l,-.74,s*w],.006,black,5)
        kit.skin(...kit.rings([[3.07,.335,.335,y],[3.12,.375,.375,y],[3.3,.415,.42,y],[3.8,.45,.455,y],[5,.46,.465,y],[6,.44,.445,y],[6.55,.365,.37,y],[6.9,.3,.3,y]],{z,around:44,close:false,fine:4}),true)
        // Lip, starter cone, and the cone in the nozzle
        turned(kit,[[3.12,.378],[3.05,.352],[3.05,.325],[3.3,.31],[3.75,.3]],{y,z,material:metal,sides:36});turned(kit,[[3.75,.3],[3.76,.001]],{y,z,material:black,sides:24})
        turned(kit,[[3.0,.001],[3.03,.07],[3.15,.13],[3.4,.18],[3.75,.19]],{y,z,material:skin});for(let i=0;i<3;i++){const q=i/3*2*Math.PI+.5;rod([3.42,y+Math.cos(q)*.16,z+Math.sin(q)*.16],[3.42,y+Math.cos(q)*.31,z+Math.sin(q)*.31],.022,metal,8)}
        turned(kit,[[6.86,.305],[6.93,.285],[6.4,.29],[6.3,.001]],{y,z,material:colour(kit,'crank'),sides:32});turned(kit,[[6.3,.2],[6.6,.18],[7.08,.001]],{y,z,material:colour(kit,'fins')})
        for(const x of [3.95,5.05,6.0])kit.add(new T.TorusGeometry(x<4?.452:x<5.5?.463:.443,.006,6,44).rotateY(Math.PI/2).translate(...kit.at(x,y,z)),kit.materials.dark)
        shut(3.9,.33,1.35);shut(4.0,.03,1.2)
        box(kit,1.7,-.12,s*.545,[.22,.05,.02],black)
      }
      rod([5.6,.04,-6.1],[5.15,.04,-6.1],.013,metal,8);kit.add(new T.TorusGeometry(.13,.012,8,28).translate(...kit.at(6.6,.76,0)),metal);wires(kit,[[5.9,.74,0],[9.45,1.85,0]]);rod([6.4,-.48,.1],[6.55,-.75,.1],.01,metal,6)
      lamps(kit,[5.72,.05,6.24],[10.42,1.2,0])
    },draw:lining
  },
  bf110:{
    L:12.65,span:16.25,seed:107,square:2.1,around:56,round:.22,tailRound:.06,scale:112,low:-1.6,high:2.2,paint:{top:['#8b9599'],side:'#8b9599',under:'#9aa5a9',limit:.1,mottle:'#626b6f',frame:'#737d81',spinner:'#30373a'},
    body:[[.38,.03,.03,0],[.44,.13,.13,0],[.6,.24,.245,0],[.85,.32,.37,-.01],[1.2,.38,.495,-.015],[1.7,.42,.595,-.025],[2.3,.445,.665,-.035],[3,.45,.675,-.045],[4.5,.45,.67,-.04],[5.6,.41,.65,-.03],[7,.345,.55,-.02],[8.5,.285,.485,-.015],[10,.215,.405,-.015],[11.3,.15,.315,-.01],[12.2,.09,.17,.04],[12.62,.015,.03,.05]],
    holes:[[2.78,5.3,.41,2,-.33,.33]],wing:wing110,tail:tail110,
    fins:[{z:2.62,round:.55,start:.32,s:[[-.06,11.36,1.2,0,.07],[.4,11.33,1.32,0,.08],[.85,11.42,1.22,0,.08],[1.42,11.62,.98,0,.08]]}],
    engines:[],
    plan:both(plan(wing110,[.95,1.5,3.2,3.9,4.6,5.3,6,6.7,7.4],[.12,.4],[[.68,4.6,.8],[4.6,7.9,.8],[4.65,7.85,.02]]),plan(tail110,[.5,1,1.5,2.05],[.3],[[.2,2.5,.56]])),
    profile:{cuts:[[[11.75,1.15],[12.04,.9],[12.04,-.38]],[[1.68,.6],[1.68,-.6]]],lines:[...rings([2.3,5.7,6.5,7.3,8.1,8.9,9.7,10.5],.75,-.8),[[1,.05],[11.2,.05]],[[5.7,.42],[11,.22]],[[5.7,-.4],[11,-.2]]],ribs:[[[12.08,12.6,-.1],[12.08,12.55,.95],6]]},
    signs:{kind:'cross',wing:[5.9,.45,.6],body:[9,.0,.31],letters:[letter('G9',7.85,.0,.46,'#30363a'),letter('EZ',10.1,.0,.4,'#30363a')]},radar:{x:.55,y:0,wide:.75,high:.62,long:.52},
    extra(kit){
      const {rod}=kit,black=kit.materials.black,under=colour(kit,'under'),skin=colour(kit,'skin'),metal=colour(kit,'metal'),zinc=colour(kit,'zinc')
      // Pilot, radar operator and gunner in one long cabin
      tub(kit,[2.79,5.29,.33,.44,-.45]);board(kit,{x:2.85,y:.42,w:.28,h:.3});for(const [x,h] of [[2.8,.58],[5.28,.52]])box(kit,x,(h-.45)/2,0,[.02,h+.45,.5],zinc)
      airman(kit,{x:3.3,y:-.04});airman(kit,{x:4.15,y:-.06});airman(kit,{x:4.8,y:-.06,way:-1});box(kit,3.62,.55,0,[.03,.4,.4],zinc,.1);box(kit,3.72,.25,0,[.18,.3,.46],black);for(const s of [1,-1])rod([3.8,.29,s*.12],[3.83,.29,s*.12],.06,colour(kit,'lampGreen'),16)
      canopy(kit,{square:3.4,s:[[2.36,.24,.03,.6],[2.74,.345,.47,.42],[3.35,.35,.48,.42],[3.65,.35,.475,.42],[3.95,.35,.47,.42],[4.3,.35,.46,.42],[4.7,.345,.45,.42],[5.28,.31,.41,.43]],bars:[.2,.36,.64,.8],frame:.014})
      canopy(kit,{square:3,s:[[5.45,.28,.24,.45],[5.75,.09,.05,.57]],bars:[.3,.7],frame:.014})
      flexible(kit,{x:5.25,y:.72,rise:.18,long:.85,ring:0,cal:.0079})
      for(const s of [1,-1]){
        for(const [x,y,z,l,cal] of [[.75,.3,.13,.4,.03],[.62,-.22,.1,.42,.02]]){rod([x,y,s*z],[x-l,y,s*z],cal>.02?.033:.024,black,12);kit.muzzles.push({at:kit.at(x-l,y,s*z),way:[1,0,0],cal,kind:'burst'})}
        const z=s*2.37
        kit.skin(...kit.rings([[1.97,.285,.3,-.17],[2.2,.335,.375,-.205],[2.45,.385,.47,-.27],[2.65,.42,.575,-.365],[3,.465,.655,-.39],[3.7,.5,.7,-.4],[4.4,.49,.7,-.41],[5.1,.42,.61,-.42],[5.7,.25,.36,-.42],[6.05,.03,.04,-.42]],{z,square:2.15,around:44,close:'tail',fine:4}),true)
        airscrew(kit,{x:1.95,y:-.17,z,r:1.7,shape:[.07,.17,.13],spinner:[.285,.42,1.1],paint:'#2c332b',tip:'#2c332b',back:.05})
        exhausts(beside(kit,z),{x:2.5,y:-.2,z:.43,step:.135,long:.13,r:.042,out:.04})
        // Flame dampers that hide the exhausts at night
        for(const o of [1,-1]){rod([2.5,-.22,z+o*.44],[3.35,-.24,z+o*.53],.06,colour(kit,'crank'),14);rod([3.35,-.24,z+o*.53],[3.75,-.27,z+o*.56],.05,colour(kit,'crank'),14);rod([3.74,-.27,z+o*.56],[3.76,-.27,z+o*.56],.04,black,12)}
        box(kit,2.62,-.77,z,[.03,.17,.4],black,-.3)
        // Radiator, wheel doors, mass balance of the rudder
        kit.skin(...kit.rings([[4.55,.36,.1,-.5],[4.65,.38,.12,-.5],[5.3,.38,.1,-.47],[5.95,.35,.03,-.4]],{z:s*3.32,square:5,around:28,fine:3}),true);box(kit,4.55,-.51,s*3.32,[.02,.15,.64],black)
        for(const o of [.18,-.18])rod([3.6,-1.095+Math.abs(o)*.18,z+o],[5.0,-1.02+Math.abs(o)*.15,z+o],.006,black,5)
        rod([4.9,-.06,s*6.9],[5.55,-.28,s*6.9],.012,metal,6);wires(kit,[[4.2,1.7,0],[11.75,1.15,s*2.62]])
      }
      strut(kit,[4.23,.86,0],[4.2,1.72,0],.09,.03,skin,.045);strut(kit,[6.7,-.52,0],[6.7,-1.05,0],.07,.025,skin)
      rod([4.3,-.02,-7.4],[3.85,-.02,-7.4],.014,metal,8);strut(kit,[11.5,-.26,0],[11.68,-.5,0],.12,.05,skin);wheel(kit,11.7,-.6,0,.13,.09)
      lamps(kit,[4.9,.05,8.1],[12.6,.05,0])
    },draw:lining
  }
}
