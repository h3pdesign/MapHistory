import * as T from 'three'
import {airman,ball,board,bomb,box,canopy,colour,lamps,lining,sheet,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'

// Forms of German jet and rocket aircraft for the register, see src/planes/more/index.js.
const TAU=2*Math.PI,lerp=(a,b,k)=>a+(b-a)*k
const letter=(text,x,y,h,colour='#e8e6df')=>({text,x,y,h,colour,face:'600'}),rings=(xs,top,low)=>xs.map(x=>[[x,top],[x,low]])
export const greens=more=>({top:['#4f5a45','#66694c'],under:'#93a6ad',pattern:'splinter',limit:-.2,mottle:'#4f5a45',frame:'#4b5340',side:'#4f5a45',cowl:'#4f5a45',spinner:'#4f5a45',...more})
/** A place on a wing: rows as in the form, z out, k along the depth. */
export const on=(rows,z,k)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return [lerp(a[1],b[1],q)+k*lerp(a[2],b[2],q),z]}
/** Lines of a wing: joints at zs, spars at the depths given, and flaps [from, to, depth of the hinge]. */
export const plan=(rows,zs,spars,flaps)=>({
  lines:[...zs.map(z=>[on(rows,z,.02),on(rows,z,.98)]),...spars.map(k=>[on(rows,zs[0],k),...rows.slice(1,-1).filter(r=>r[0]>zs[0]&&r[0]<zs.at(-1)).map(r=>on(rows,r[0],k)),on(rows,zs.at(-1),k)])],
  cuts:flaps.map(([a,b,k])=>[on(rows,a,1),on(rows,a,k),on(rows,b,k),on(rows,b,1)])})
export const both=(a,b)=>({lines:[...a.lines,...b.lines],cuts:[...a.cuts,...b.cuts]})
/** Cockpit of one man: hole from a to b, half width w, sill, height of the bulkheads, floor, seat [x, y] and the glass over it. */
export function cockpit(kit,{a,b,w,sill,ends,floor,seat,glass}){
  const zinc=colour(kit,'zinc');tub(kit,[a,b,w,sill,floor]);[a,b].forEach((x,i)=>box(kit,x,(ends[i]+floor)/2,0,[.02,ends[i]-floor,w*1.5],zinc))
  board(kit,{x:a+.07,y:sill-.03,w:w*.9,h:.28});airman(kit,{x:seat[0],y:seat[1]});box(kit,seat[0]+.3,seat[1]+.66,0,[.03,.4,.32],zinc,.12);canopy(kit,{frame:.013,...glass})
}
/** A jet engine in its cowling: x the front, l the length, r the radius. Cone of the starter in front, the moving cone in the nozzle behind. */
export function nacelle(kit,{x,y,z=0,l,r,square=2}){
  const at=k=>x+l*k,{black,dark}=kit.materials,metal=colour(kit,'metal'),crank=colour(kit,'crank')
  kit.skin(...kit.rings([[at(.015),r*.8,r*.8,y],[at(.05),r*.91,r*.91,y],[at(.2),r,r,y],[at(.5),r,r,y],[at(.75),r*.93,r*.93,y],[at(.89),r*.75,r*.75,y],[at(.98),r*.62,r*.62,y]],{z,square,around:44,close:false,fine:4}),true)
  turned(kit,[[at(.03),r*.83],[x,r*.77],[x,r*.7],[at(.07),r*.68],[at(.2),r*.66]],{y,z,material:metal,sides:36});turned(kit,[[at(.2),r*.66],[at(.2)+.01,.001]],{y,z,material:black})
  turned(kit,[[at(-.01),.001],[at(0),r*.14],[at(.04),r*.28],[at(.1),r*.38],[at(.2),r*.42]],{y,z,material:colour(kit,'cowl')});for(let i=0;i<3;i++){const q=i/3*TAU+.5;kit.rod([at(.1),y+Math.cos(q)*r*.36,z+Math.sin(q)*r*.36],[at(.1),y+Math.cos(q)*r*.67,z+Math.sin(q)*r*.67],.02,metal,8)}
  turned(kit,[[at(.965),r*.65],[at(1),r*.59],[at(.87),r*.6],[at(.85),.001]],{y,z,material:crank,sides:32});turned(kit,[[at(.85),r*.42],[at(.93),r*.38],[at(1.04),.001]],{y,z,material:colour(kit,'fins')})
  for(const k of [.24,.52,.74])kit.add(new T.TorusGeometry(r*(k>.7?.938:1.003),.006,6,44).rotateY(Math.PI/2).translate(...kit.at(at(k),y,z)),dark)
}
/** The nozzle of a rocket engine at x, radius r. */
export const nozzle=(kit,x,y,r,z=0)=>{turned(kit,[[x-.1,r*.8],[x,r],[x-.03,r*.88],[x-.16,r*.4],[x-.2,.001]],{y,z,material:colour(kit,'crank'),sides:28})}
/** The small airscrew in the nose that drives a generator or counts the way. */
function windmill(kit,x,y,r){for(const s of [1,-1])sheet(kit,[[x-.012,y,s*.01],[x+.012,y+.02,s*.01],[x+.02,y+.025,s*r],[x-.005,y-.012,s*r]],.006,colour(kit,'metal'));turned(kit,[[x-.05,.001],[x-.035,.018],[x+.03,.026]],{y,material:colour(kit,'metal'),sides:16})}

const wing163=[[0,1.5,2.75,-.2,.13],[.5,1.72,2.55,-.19,.13],[4.665,3.9,1.12,.0,.09]]
const wing229=[[0,1.3,5.05,0,.14],[1.44,1.3,4.29,0,.14],[1.46,.94,4.64,0,.14],[1.55,.98,4.55,.0,.14],[2.1,1.32,4.05,.01,.14],[8.4,5.35,1.1,.12,.09]]
const wing234=[[0,4.1,2.6,.6,.13],[2.2,4.38,2.2,.64,.13],[7.05,5.1,1.02,.86,.1]],tail234=[[0,10.45,1.5,.6,.1],[2.3,10.95,.85,.62,.09]]
const wing162=[[0,3.2,2.05,.38,.13],[.5,3.23,1.92,.39,.13],[3.12,3.52,1.02,.5,.1],[3.605,3.75,.72,.2,.1]],tail162=[[0,7.95,1.05,.2,.09],[1.32,8.1,.78,.53,.09]]
const wing349=[[0,2.55,1,.06,.12],[2,2.55,1,.06,.12]],tail349=[[0,4.92,.95,.98,.09],[1.27,4.98,.84,.98,.09]]
const wing103=[[0,2.75,1.06,-.02,.14],[2.86,2.75,1.06,-.02,.13]],tail103=[[0,5.72,.8,.0,.1],[1.03,5.72,.8,.0,.1]]

export const jets={
  me163:{
    L:5.85,span:9.33,seed:301,square:2.1,around:60,open:false,round:.4,scale:170,low:-1.2,high:2,paint:greens({limit:-.12,rise:.1}),
    body:[[.06,.05,.05,-.06],[.18,.13,.13,-.055],[.45,.26,.28,-.03],[.9,.4,.45,.01],[1.45,.51,.61,.04],[2,.56,.69,.05],[2.6,.57,.7,.05],[3.3,.52,.655,.07],[4,.43,.55,.09],[4.7,.31,.41,.1],[5.25,.22,.28,.09],[5.52,.18,.2,.08]],
    holes:[[1.62,2.72,.46,2,-.32,.32]],wing:wing163,
    fins:[{round:.35,start:.1,s:[[.35,3.25,2.2,0,.04],[.62,3.85,1.85,0,.08],[1.1,4.35,1.44,0,.09],[1.72,4.75,.98,0,.09]]}],
    plan:plan(wing163,[.75,1.4,2.1,2.8,3.5,4.2],[.12,.42],[[.65,2.05,.78],[2.1,4.3,.74],[2.35,4.4,.05]]),
    profile:{cuts:[[[5.12,1.7],[5.12,.42]],[[1.25,.62],[1.25,-.6]],[[3.45,.6],[4.3,.55],[4.3,.05],[3.45,.05],[3.45,.6]]],lines:[...rings([.55,3.1,4.55,5],.7,-.7),[[1.25,.1],[5.4,.14]],[[1.25,-.3],[5.3,-.1]]]},
    signs:{kind:'cross',wing:[3.2,.45,.42],body:[4.0,.2,.26],letters:[letter('14',3.05,.12,.42,'#d9b23c')]},
    extra(kit){
      const {rod}=kit,{black,steel}=kit.materials,skin=colour(kit,'cowl'),under=colour(kit,'under'),metal=colour(kit,'metal')
      windmill(kit,.05,-.06,.13)
      cockpit(kit,{a:1.63,b:2.71,w:.31,sill:.51,ends:[.64,.7],floor:-.3,seat:[2.25,-.03],glass:{square:2.2,s:[[1.4,.2,.04,.52],[1.6,.31,.26,.5],[1.85,.345,.44,.49],[2.15,.35,.54,.48],[2.45,.335,.52,.48],[2.75,.27,.36,.52],[3.02,.13,.14,.63],[3.15,.03,.02,.71]],bars:[],hoops:[1,5]}})
      box(kit,1.8,.74,0,[.05,.3,.4],kit.materials.glass,-.35);rod([1.72,.54,0],[1.7,.72,0],.02,black,8)
      // Two heavy cannon in the roots of the wing
      for(const s of [1,-1]){rod([2.1,-.13,s*.78],[1.72,-.13,s*.78],.035,black,12);rod([1.72,-.13,s*.78],[1.64,-.13,s*.78],.024,steel,12);kit.muzzles.push({at:kit.at(1.64,-.13,s*.78),way:[1,0,0],cal:.03,kind:'burst'});for(const x of [2.35,2.75])box(kit,x,-.02+(x>2.5?.01:0),s*.72,[.3,.01,.16],skin)}
      // The skid on which it landed; the wheels fell off after take-off
      kit.skin(...kit.rings([[1.5,.04,.03,-.7],[1.7,.13,.09,-.7],[2.4,.15,.09,-.72],[3.2,.13,.08,-.68],[3.6,.03,.03,-.62]],{square:3,around:24,fine:3}),true);box(kit,2.5,-.8,0,[1.75,.03,.17],metal)
      wheel(kit,4.85,-.38,0,.13,.09);strut(kit,[4.7,-.2,0],[4.83,-.34,0],.24,.1,under,.14)
      nozzle(kit,5.6,.08,.15);rod([5.45,-.13,0],[5.62,-.16,0],.018,metal,8)
      strut(kit,[3.05,.65,0],[3.12,1.08,0],.07,.025,skin,.04);rod([4.62,.02,-4.2],[3.1,.02,-4.2],.012,metal,8);ball(kit,1.05,.38,.2,[.1,.04,.03],skin)
      for(const s of [1,-1])for(const x of [3.55,3.75])rod([x,.68-(x-3.55)*.12,s*.1],[x+.03,.685-(x-3.55)*.12,s*.1],.05,black,14)
      lamps(kit,[4.1,.02,4.64],[5.72,.62,0])
    },draw:lining
  },
  ho229:{
    L:7.47,span:16.8,seed:302,square:2.2,around:52,round:.55,scale:110,low:-1.4,high:1.8,paint:greens({top:['#59624c'],pattern:undefined,mottle:undefined,side:'#59624c',cowl:'#59624c',limit:-.18}),
    body:[[.02,.04,.04,-.02],[.15,.14,.13,-.02],[.5,.32,.29,0],[1,.45,.43,.04],[1.7,.54,.55,.07],[2.5,.57,.59,.07],[3.5,.53,.52,.06],[4.6,.41,.37,.05],[5.8,.25,.2,.03],[6.8,.11,.09,.02],[7.45,.02,.02,.02]],
    holes:[[1.18,2.32,.36,2,-.34,.34]],wing:wing229,fins:[],
    plan:both(plan(wing229,[2.15,3.1,4,5,6,7,7.8],[.14,.5],[[2.25,3.95,.8],[4.05,5.85,.78],[5.9,7.95,.76]]),{lines:[[[2.6,.1],[5.4,.1]],[[2.4,1.45],[5.2,1.45]]],cuts:[[[3.7,4.4],[4.3,4.4],[4.62,5.4]],[[6.2,7.1],[6.35,8.0]]]}),
    profile:{lines:rings([.8,2.7,3.6,4.6,5.6],.7,-.6)},
    signs:{kind:'cross',wing:[5.6,.45,.5],letters:[]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,skin=colour(kit,'cowl'),metal=colour(kit,'metal'),steel=colour(kit,'crank')
      cockpit(kit,{a:1.19,b:2.31,w:.32,sill:.41,ends:[.5,.6],floor:-.26,seat:[1.85,-.07],glass:{square:2.4,s:[[.96,.24,.05,.42],[1.18,.33,.27,.4],[1.5,.35,.47,.4],[2,.345,.49,.4],[2.4,.3,.38,.42],[2.85,.18,.17,.52],[3.15,.04,.03,.63]],bars:[.3,.7],hoops:[1,2,4]}})
      // Two jet engines buried in the middle part, which breathe through the front edge and blow over the wing
      for(const s of [1,-1]){
        const z=s*.98,y=.07
        kit.skin(...kit.rings([[.6,.38,.36,0],[.72,.44,.42,.0],[1.1,.48,.47,.02],[1.8,.49,.5,.05],[2.8,.48,.51,.08],[3.7,.44,.47,.11],[4.35,.36,.38,.17]],{z,around:44,close:false,fine:4}),true)
        turned(kit,[[.64,.4],[.58,.37],[.58,.345],[.7,.33],[1.25,.32],[1.26,.001]],{y:0,z,material:metal,sides:36});turned(kit,[[1.15,.32],[1.16,.001]],{y:0,z,material:black});turned(kit,[[.72,.001],[.76,.07],[.9,.13],[1.15,.17]],{y:0,z,material:skin})
        for(let i=0;i<4;i++){const q=i/4*TAU+.4;rod([1,Math.cos(q)*.14,z+Math.sin(q)*.14],[1,Math.cos(q)*.32,z+Math.sin(q)*.32],.016,metal,8)}
        turned(kit,[[4.3,.36],[4.46,.3],[4.2,.31],[4.1,.001]],{y:.17,z,material:steel,sides:32});turned(kit,[[4.1,.2],[4.3,.17],[4.6,.001]],{y:.17,z,material:colour(kit,'fins')})
        // Steel plates save the wood behind the nozzle
        sheet(kit,[[4.4,.215,z-.4],[4.4,.215,z+.4],[5.5,.09,z+.3],[5.5,.09,z-.3]],.02,steel)
      }
      for(const s of [1,-1])rod([5.5,.09,s*7.2],[5.55,.09,s*7.2],.02,black,8)
      rod([4.92,.09,-7.6],[4.3,.09,-7.6],.013,metal,8);rod([3.4,.55,0],[3.5,.95,0],.012,metal,6)
      lamps(kit,[5.62,.12,8.36],[7.42,.03,0])
    },draw:lining
  },
  ar234:{
    L:12.64,span:14.1,seed:303,square:2.15,around:56,open:true,round:.35,tailRound:.25,scale:125,low:-1.6,high:2.6,paint:greens({limit:-.12,rise:.12}),
    body:[[1.72,.53,.69,.04],[2.5,.56,.725,.05],[4,.57,.735,.05],[6,.56,.715,.06],[8,.46,.6,.13],[10,.31,.43,.22],[11.4,.18,.28,.29],[12.25,.08,.14,.32]],
    wing:wing234,tail:tail234,
    fins:[{round:.3,start:.1,s:[[.5,9.3,3,0,.04],[.72,10.1,2.45,0,.07],[1.1,10.7,1.94,0,.09],[2.25,11.45,1.07,0,.09]]}],
    plan:both(plan(wing234,[.65,1.4,2.7,3.5,4.3,5.1,5.9,6.6],[.14,.5],[[.62,1.55,.74],[2.5,4.3,.74],[4.35,6.8,.76]]),plan(tail234,[.5,1.1,1.7],[.35],[[.25,2.2,.64]])),
    profile:{cuts:[[[11.85,2.2],[11.75,.5]],[[8.8,-.35],[9.7,-.2]]],lines:[...rings([2.5,3.3,4.1,6.6,7.4,8.2,9,9.8,10.6],.85,-.75),[[1.8,.3],[11.4,.4]],[[1.8,-.25],[11,.12]]]},
    signs:{kind:'cross',wing:[4.75,.45,.5],body:[9.1,.18,.3],letters:[-1,1].flatMap(only=>[{...letter('F1',9.1+only,.21+only*.03,.4,'#15181a'),only},{...letter('GS',9.1-only,.21-only*.03,.4,'#15181a'),only}])},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,skin=colour(kit,'cowl'),under=colour(kit,'under'),metal=colour(kit,'metal'),zinc=colour(kit,'zinc')
      // The pilot sat alone in the glazed nose
      kit.cabin({s:[[.02,.03,.03,-.12],[.1,.16,.18,-.11],[.3,.29,.34,-.08],[.65,.41,.5,-.04],[1.1,.48,.61,.0],[1.72,.53,.69,.04]],square:2.15,bars:[.08,.2,.3,.42,.6,.75,.9]})
      ball(kit,1.71,.04,0,[.02,.67,.51],zinc);box(kit,1.25,-.42,0,[.8,.03,.45],zinc);airman(kit,{x:1.25,y:-.28});board(kit,{x:.8,y:.08,w:.36,h:.2});rod([.35,-.45,0],[.75,-.1,0],.06,black,12)
      rod([1.55,.66,0],[1.55,.95,0],.035,skin,12);box(kit,1.54,.96,0,[.09,.09,.08],skin)
      for(const s of [1,-1]){
        const z=s*2.02;nacelle(kit,{x:3.05,y:.1,z,l:3.85,r:.44});kit.skin(...kit.rings([[4.35,.05,.05,.48],[4.7,.14,.16,.5],[5.6,.15,.18,.5],[6.45,.05,.07,.52]],{z,around:20,fine:3}),true)
        bomb(kit,{x:3.75,y:-.68,z,l:2.05,r:.235});for(const x of [4.35,5.0])rod([x,-.3,z],[x,-.48,z],.04,skin,10)
      }
      rod([4.95,.8,-6.3],[4.15,.8,-6.3],.013,metal,8);kit.add(new T.TorusGeometry(.13,.012,8,28).translate(...kit.at(7.4,.85,0)),metal);wires(kit,[[2.6,.82,0],[11.5,2.1,0]]);rod([2.6,.75,0],[2.6,.84,0],.012,metal,6)
      strut(kit,[8.4,-.42,0],[8.55,-.72,0],.1,.025,under,.05);lamps(kit,[5.2,.86,7.02],[12.6,.9,0])
    },draw:lining
  },
  he162:{
    L:9.06,span:7.21,seed:304,square:2.1,around:56,open:false,round:.12,tailRound:.05,scale:170,low:-1.1,high:1.9,paint:greens({limit:-.05,rise:.1,cowl:'#4f5a45'}),
    body:[[.02,.02,.02,-.12],[.25,.1,.11,-.11],[.7,.24,.26,-.08],[1.2,.35,.4,-.03],[1.8,.41,.5,0],[2.7,.43,.55,.01],[3.8,.42,.54,.03],[5,.38,.47,.07],[6.2,.3,.37,.11],[7.4,.19,.26,.15],[8.3,.1,.15,.17],[8.75,.04,.06,.18]],
    holes:[[1.62,2.66,.3,2,-.32,.32]],wing:wing162,tail:tail162,
    fins:[{z:1.33,round:.2,start:.18,s:[[-.02,8.28,.7,0,.08],[.45,8.13,.92,0,.09],[.8,8.2,.8,0,.09],[1.12,8.36,.56,0,.09]]}],
    plan:both(plan(wing162,[.75,1.4,2.05,2.7],[.14,.5],[[.5,1.75,.74],[1.8,3.05,.75]]),plan(tail162,[.5],[.35],[[.2,1.2,.66]])),
    profile:{cuts:[[[8.72,1.05],[8.72,.02]],[[.75,.2],[.75,-.36]],[[4.4,-.12],[5.4,-.05],[5.4,-.35],[4.4,-.42],[4.4,-.12]]],lines:[...rings([1.35,2.95,3.7,4.5,5.4,6.3,7.2],.6,-.6),[[.8,-.05],[8,.14]]]},
    signs:{kind:'cross',wing:[2.3,.45,.36],body:[6.05,.12,.24],nose:'#8f2a23',noseTo:.45,letters:[letter('23',3.55,-.05,.42)]},
    extra(kit){
      const {rod}=kit,{black,steel}=kit.materials,skin=colour(kit,'cowl'),metal=colour(kit,'metal')
      cockpit(kit,{a:1.63,b:2.65,w:.31,sill:.33,ends:[.46,.55],floor:-.26,seat:[2.2,-.13],glass:{square:2.2,s:[[1.32,.17,.04,.34],[1.58,.3,.27,.31],[1.9,.33,.46,.3],[2.25,.335,.51,.3],[2.6,.31,.44,.31],[2.9,.2,.24,.4]],bars:[],hoops:[1,3,4]}})
      // The engine rides on the back of the body
      nacelle(kit,{x:2.98,y:.98,l:3.45,r:.42});kit.skin(...kit.rings([[2.95,.05,.1,.5],[3.2,.2,.2,.5],[4,.27,.22,.5],[5.2,.2,.2,.5],[6.3,.03,.08,.45]],{around:28,square:2.6,fine:3}),true)
      for(const x of [4.6,5.2])sheet(kit,[[x,1.33,.25],[x+.35,1.33,.25],[x+.35,1.33,.27],[x,1.33,.27]],.008,black)
      for(const s of [1,-1]){
        ball(kit,1.08,-.2,s*.3,[.32,.04,.035],black,-.1);rod([1.05,-.21,s*.315],[.72,-.21,s*.315],.018,steel,12);kit.muzzles.push({at:kit.at(.72,-.21,s*.315),way:[1,0,0],cal:.02,kind:'burst'})
      }
      rod([3.4,.5,-2.9],[2.75,.5,-2.9],.012,metal,8);wires(kit,[[5.2,1.38,0],[8.35,1.0,1.33]],[[5.2,1.38,0],[8.35,1.0,-1.33]])
      kit.add(new T.TorusGeometry(.12,.011,8,28).translate(...kit.at(6.55,.56,0)),metal);lamps(kit,[3.64,.48,3.18],[8.78,.18,0])
    },draw:lining
  },
  ba349:{
    L:6,span:4,seed:305,square:2.05,around:56,open:false,round:.05,tailRound:.05,scale:220,low:-1.2,high:1.8,paint:{top:['#a9ab98'],side:'#a9ab98',under:'#a4aeb0',limit:-.2,frame:'#7c8074',cowl:'#a9ab98'},
    body:[[.06,.3,.31,0],[.12,.325,.345,0],[.5,.38,.42,0],[1.2,.43,.51,.01],[2,.455,.55,.02],[2.8,.455,.55,.02],[3.6,.42,.5,.03],[4.4,.35,.41,.04],[5.2,.26,.3,.05],[5.85,.18,.2,.05]],
    holes:[[1.72,2.62,.3,2,-.32,.32]],wing:wing349,tail:tail349,
    fins:[{round:.12,start:.1,s:[[.25,4.35,1.45,0,.07],[.45,4.68,1.18,0,.09],[1.6,4.95,.9,0,.09]]},{round:.1,start:.12,s:[[-.85,4.95,.85,0,.09],[-.1,4.6,1.2,0,.08]]}],
    plan:both(plan(wing349,[.55,1,1.5],[.3,.7],[]),plan(tail349,[.4,.85],[.4],[[.08,1.2,.66]])),
    profile:{cuts:[[[5.55,1.55],[5.55,.35]],[[5.55,-.2],[5.55,-.82]],[[.55,.42],[.55,-.42]],[[3.75,.5],[3.75,-.48]]],lines:[...rings([1.1,1.65,2.75,3.2,4.4,5.1],.6,-.55),[[.55,.05],[5.5,.05]]]},
    signs:{kind:'cross',wing:[1.3,.5,.27],body:[3.9,.05,.22],letters:[letter('M 23',1.05,.12,.24,'#15181a')]},
    extra(kit){
      const {rod}=kit,{black,steel,dark}=kit.materials,skin=colour(kit,'cowl'),crank=colour(kit,'crank'),metal=colour(kit,'metal')
      // Twenty-four rockets in the nose; the cap that covered them is thrown off
      turned(kit,[[.12,.31],[.03,.305],[.03,.28],[.2,.28],[.21,.001]],{material:dark,sides:36})
      const cells=[];for(const [n,r] of [[3,.052],[8,.142],[13,.236]])for(let i=0;i<n;i++){const q=i/n*TAU+r*4;cells.push([Math.sin(q)*r,Math.cos(q)*r])}
      cells.forEach(([y,z],i)=>{turned(kit,[[.2,.045],[.0,.045],[.0,.037],[.12,.036]],{y,z,material:metal,sides:10});turned(kit,[[.03,.001],[.07,.022],[.12,.03]],{y,z,material:crank,sides:8});if(i%2)kit.muzzles.push({at:kit.at(0,y,z),way:[1,0,0],cal:.073,kind:'rocket'})})
      cockpit(kit,{a:1.73,b:2.61,w:.31,sill:.36,ends:[.48,.55],floor:-.33,seat:[2.22,-.17],glass:{square:3,s:[[1.55,.28,.16,.36],[1.76,.315,.4,.34],[2.35,.315,.45,.34],[2.62,.29,.4,.35],[2.95,.18,.17,.42],[3.3,.05,.04,.5]],bars:[.25,.75],hoops:[0,1,3]}})
      for(const s of [1,-1])for(const v of [1,-1]){
        // The four boosters that burnt for ten seconds
        const y=.05+v*.27,z=s*(.4+(v<0?.02:0)),p=[[4.12,.001],[4.16,.05],[4.26,.085],[5.55,.085],[5.62,.05],[5.74,.075]];turned(kit,p,{y,z,material:crank,sides:18});turned(kit,[[5.73,.065],[5.66,.001]],{y,z,material:black,sides:14});for(const x of [4.45,5.35])box(kit,x,y*.8+.01,s*.33,[.08,.05,.12],skin)
      }
      nozzle(kit,5.98,.05,.15);rod([1.2,.48,0],[1.2,.74,0],.012,steel,8);kit.add(new T.TorusGeometry(.07,.009,8,24).rotateY(Math.PI/2).translate(...kit.at(1.2,.8,0)),steel);rod([1.62,.5,0],[1.62,.62,0],.01,steel,6)
    },draw:lining
  },
  fi103:{
    L:7.62,span:5.72,seed:306,around:48,round:.03,tailRound:.03,scale:190,low:-1,high:1.7,paint:{top:['#5a6350'],side:'#5a6350',under:'#8fa1a8',limit:-.12,frame:'#4a5242',cowl:'#5a6350'},
    body:[[.05,.03,.03,0],[.15,.1,.1,0],[.45,.22,.22,0],[.9,.33,.33,0],[1.5,.405,.405,0],[2.1,.42,.42,0],[4.4,.42,.42,0],[5.2,.37,.37,0],[5.9,.27,.27,0],[6.45,.16,.16,0],[6.62,.11,.11,0]],
    wing:wing103,tail:tail103,
    fins:[{round:.05,start:.06,s:[[.15,5.3,1.4,0,.1],[.6,5.62,1.02,0,.13],[.78,5.66,.96,0,.13]]}],
    plan:both(plan(wing103,[.5,1.1,1.7,2.3,2.75],[.25,.6],[]),plan(tail103,[.35,.7],[.4],[[.1,.98,.7]])),
    profile:{cuts:[...[1.05,2.35,4.2,5.15].map(x=>[[x,.45],[x,-.45]]),[[6.38,.75],[6.38,.3]]],lines:[[[1.05,.18],[5.9,.15]],[[1.05,-.18],[5.9,-.15]],...rings([1.7,3,3.6,4.7,5.6],.45,-.45)]},
    signs:{kind:'cross',letters:[letter('943',1.75,.1,.16,'#d6d4c8'),letter('A 1',4.75,.12,.13,'#d6d4c8')]},
    extra(kit){
      const {rod}=kit,{black,dark}=kit.materials,skin=colour(kit,'cowl'),crank=colour(kit,'crank'),y=.92
      windmill(kit,.05,0,.14);rod([.75,-.3,0],[.72,-.42,0],.016,crank,8)
      // The pulse jet: shutters behind the inlet, the chamber, and the long pipe
      kit.skin(...kit.rings([[3.92,.24,.24,y],[4.0,.285,.285,y],[4.3,.3,.3,y],[4.95,.29,.29,y],[5.45,.235,.235,y],[5.85,.205,.205,y],[7.55,.2,.2,y]],{around:40,close:false,fine:3}),true)
      turned(kit,[[3.98,.27],[3.9,.245],[3.92,.225],[4.15,.22],[4.16,.001]],{y,material:crank,sides:32});for(let i=-4;i<=4;i++)box(kit,4.12,y+i*.045,0,[.04,.012,2*Math.sqrt(.205**2-(i*.045)**2)],colour(kit,'metal'))
      turned(kit,[[7.5,.203],[7.62,.203],[7.61,.185],[7.0,.18],[6.99,.001]],{y,material:crank,sides:32});for(const x of [4.42,5.5,6.7])kit.add(new T.TorusGeometry(x<5?.301:x<6?.232:.204,.007,6,40).rotateY(Math.PI/2).translate(...kit.at(x,y,0)),dark)
      strut(kit,[4.62,.38,0],[4.55,.66,0],.42,.09,skin,.3);strut(kit,[6.2,.7,0],[6.2,.8,0],.55,.1,skin)
      box(kit,3.3,.425,0,[.12,.03,.1],crank);rod([6.6,0,0],[6.78,0,0],.045,crank,12);for(const s of [1,-1])rod([4.0,.4,s*.06],[4.35,.68,s*.05],.012,crank,6)
      for(const [x,q] of [[1.05,.5],[1.05,-.5],[2.35,.5],[2.35,-.5]])ball(kit,x,Math.sin(q)*.4,Math.cos(q)*(x<2?.35:.41),[.02,.012,.012],black)
    },draw:lining
  }
}
// Also for the Soviet jets
export {letter,rings}
