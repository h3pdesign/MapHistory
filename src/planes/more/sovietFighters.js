import * as T from 'three'
import {airscrew,ball,box,canopy,colour,exhausts,gills,lamps,lining,radial,sheet,strut,turned,wheel,wires} from '../../navalPlaneParts.js'
import {sign} from '../../planeModel.js'
import {both,cockpit,letter,on,plan,rings} from './jets.js'

// Forms of Soviet fighters for the register, see src/planes/more/index.js.
const lerp=(a,b,k)=>a+(b-a)*k,TAU=2*Math.PI
/** Rows of a body, [x, top, bottom, half width, square], and of a wing, [z, front edge, rear edge, height, thickness], in the shape of the forms. */
const hull=rows=>rows.map(([x,t,b,w,...q])=>[x,w,(t-b)/2,(t+b)/2,...q]),leaf=rows=>rows.map(([z,a,b,...q])=>[z,a,b-a,...q])
/** Height of a wing at z, on its underside with u -1 and on top with u 1. */
const skinAt=(rows,z,u=0)=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],q=(z-a[0])/(b[0]-a[0]);return lerp(a[3],b[3],q)+u*lerp(a[2]*a[4],b[2]*b[4],q)*(u<0?.36:.5)}
const steps=(from,to,by)=>Array.from({length:Math.round((to-from)/by)+1},(_,i)=>from+i*by),door=(a,b,top,low)=>[[a,top],[b,top],[b,low],[a,low],[a,top]]
/** Stars on the fin and, since the war had begun, only on the underside of the wing. */
const stars=(kind,wing,[z,k,r],fin)=>({below,left,right,X,Y,Z,scale})=>{
  if(fin)for(const [c,s] of [[left,-1],[right,1]])sign(c,kind,X(fin[0]),Y(fin[1]),fin[2]*scale,true,s)
  if(z)for(const s of [1,-1])sign(below,kind,X(on(wing,z,k)[0]),Z(s*z),r*scale,false,s)
}
const paint=(tops,under,more)=>({top:tops,under,pattern:tops[1]&&'bands',limit:-.25,frame:tops[0],spinner:tops[0],cowl:tops[0],...more})
/** The barrel of a fixed gun: its muzzle at x, z to port as well unless one is set. */
function gun(kit,x,y,z,long=.3,cal=.0076,one){
  for(const s of one?[1]:[1,-1]){
    kit.rod([x,y,s*z],[x+long,y,s*z],cal>.01?.024:.016,kit.materials.steel,10);kit.rod([x+long*.4,y,s*z],[x+long,y,s*z],cal>.01?.038:.027,kit.materials.black,12)
    kit.muzzles.push({at:kit.at(x-.02,y,s*z),way:[1,0,0],cal,kind:cal>.01?'burst':'mg'})
  }
}
/** The claw on the spinner that a car turned to start the engine. */
const claw=(kit,x)=>{const m=colour(kit,'metal');kit.rod([x,0,0],[x+.1,0,0],.032,m,12);kit.rod([x-.002,0,0],[x+.02,0,0],.018,kit.materials.black,10)}
/** The front plate of a cowling with n openings between the radii a and b, w wide, and the lip around it. */
function plate(kit,x,r,[a,b,w],n=9){
  const shape=new T.Shape(),hub=new T.Path(),skin=colour(kit,'cowl');shape.absarc(0,0,r,0,TAU);hub.absarc(0,0,a*.62,0,TAU,true);shape.holes.push(hub)
  for(let i=0;i<n;i++){const q=i/n*TAU+Math.PI/2,p=(k,o)=>[Math.cos(q)*k-Math.sin(q)*o,Math.sin(q)*k+Math.cos(q)*o],h=new T.Path();h.moveTo(...p(a,-w*.4));h.lineTo(...p(b,-w*.55));h.lineTo(...p(b,w*.55));h.lineTo(...p(a,w*.4));h.closePath();shape.holes.push(h)}
  const g=new T.ShapeGeometry(shape,24).rotateY(Math.PI/2);kit.add(g.translate(...kit.at(x,0,0)),skin)
  kit.add(new T.TorusGeometry(r-.004,.022,8,60).rotateY(Math.PI/2).translate(...kit.at(x+.02,0,0)),skin)
}
/** A box under the body that lets air in: rows of [x, top, bottom, half width], with its flap behind. */
function scoop(kit,rows,{grille=6,flap,z=0}={}){
  const [x,t,b,w]=rows[0],[e,et,eb,ew]=rows.at(-1),black=kit.materials.black
  kit.skin(...kit.rings(hull(rows),{z,square:4,around:28,fine:3}),true);box(kit,x-.004,(t+b)/2,z,[.012,(t-b)*.76,w*1.7],black)
  for(let i=1;i<grille;i++)box(kit,x-.012,(t+b)/2,z+w*(i/grille*2-1)*.85,[.01,(t-b)*.76,.012],colour(kit,'metal'))
  if(flap)sheet(kit,[[e-.12,eb+.02,ew*.9],[e+flap,eb-.07,ew*.9],[e+flap,eb-.07,-ew*.9],[e-.12,eb+.02,-ew*.9]],.014,colour(kit,'under'))
}
/** Openings for the air of the engine in the roots of a wing. */
const roots=(kit,wing,z)=>{const y=skinAt(wing,z);for(const s of [1,-1]){const x=on(wing,z,0)[0];ball(kit,x+.02,y,s*z,[.045,.055,.1],kit.materials.black);kit.add(new T.TorusGeometry(.075,.014,8,24).scale(1.5,.8,1).rotateY(Math.PI/2).translate(...kit.at(x-.006,y,s*z)),colour(kit,'cowl'))}}
/** Wheels that lie flat under the wing at z, with their legs to the hinge at leg. */
function stowed(kit,wing,x,z,r,leg){
  const under=colour(kit,'under'),way=Math.sign(leg-z)
  for(const s of [1,-1]){
    const y=skinAt(wing,z,-1),p=k=>lerp(z,leg,k),h=k=>skinAt(wing,p(k),-1)-.012
    kit.rod([x,y+.06,s*z],[x,y-.006,s*z],r*1.12,kit.materials.black,32);wheel(kit,x,y+.025,s*z,r,.15,'y')
    for(const [a,b,w] of [[.12,.62,.2],[.63,1,.11]])sheet(kit,[[x-w,h(a),s*p(a)],[x+w,h(a),s*p(a)],[x+w*.6,h(b),s*p(b)],[x-w*.6,h(b),s*p(b)]],.018,under)
    kit.rod([x,y-.025,s*(z+way*r*.2)],[x,h(.6)-.012,s*p(.6)],.03,colour(kit,'metal'),10)
  }
}
/** Tail wheel [x,y,r,foot], pitot tube [x,y,z] on the front of the port wing, lamps at the tips and at the tail. */
function rest(kit,{tail:[tx,ty,r,rise=.24],pitot:[px,py,pz],lamp,end}){
  const m=colour(kit,'metal');wheel(kit,tx,ty,0,r,r*.7);strut(kit,[tx-rise*.9,ty+rise+r*.5,0],[tx,ty,.06],.07,.05,m,.05)
  kit.rod([px,py,pz],[px-.42,py,pz],.012,m);kit.rod([px-.42,py,pz],[px-.52,py,pz],.018,m);lamps(kit,lamp,end)
}
const mast=(kit,x,y,top,to)=>{strut(kit,[x,y,0],[x+.03,top,0],.09,.03,kit.materials.frame,.045);if(to)wires(kit,[[x+.03,top-.02,0],to])}
/** Openings in the side of a cowling with a short pipe in each: angles from the top. */
function ports(kit,x,r,angles){
  const pipe=kit.pipe??=kit.plain('#5f4636',{metalness:.45,roughness:.55})
  for(const q of angles)for(const s of [1,-1]){const y=k=>Math.cos(q)*k,z=k=>s*Math.sin(q)*k;ball(kit,x,y(r-.004),z(r-.004),[.12,.05,.05],kit.materials.black);kit.rod([x-.03,y(r-.05),z(r-.05)],[x+.14,y(r+.035),z(r+.035)],.036,pipe,12);kit.rod([x+.135,y(r+.033),z(r+.033)],[x+.145,y(r+.038),z(r+.038)],.027,kit.materials.black,12)}
}

const wing16=leaf([[0,1,4,-.36,.1],[.6,1.01,3.95,-.38,.1],[.8,1.02,3.55,-.4,.125],[1,1.03,3.28,-.41,.145],[1.35,1.04,3.05,-.41,.16],[2,1.07,2.94,-.385,.16],[3,1.12,2.71,-.33,.14],[4,1.2,2.42,-.28,.115],[4.502,1.25,2.24,-.25,.1]])
const tail16=leaf([[0,4.35,5.9,.04,.08],[.3,4.45,6.13,.04,.08],[.9,4.88,6.08,.04,.08],[1.3,5.2,5.94,.04,.08],[1.6,5.42,5.78,.04,.08]])
const wing153=leaf([[0,1.3,2.75,.6,.1],[.35,1.3,2.78,.66,.105],[.75,1.28,2.88,.88,.11],[1.2,1.27,2.95,1.03,.11],[1.6,1.28,2.96,1.07,.11],[3.6,1.38,2.93,1.14,.1],[5,1.5,2.85,1.19,.09]]),low153=leaf([[0,1.8,3.5,-.5,.1],[.6,1.8,3.4,-.5,.105],[.9,1.8,3.28,-.49,.11],[2.8,1.88,3.18,-.42,.105],[3.75,1.95,3.08,-.385,.09]])
const tail153=leaf([[0,4.75,5.95,.3,.07],[.4,4.8,6.02,.3,.08],[1,4.98,5.97,.3,.08],[1.45,5.18,5.75,.3,.08]])
const wingMig=leaf([[0,2.08,5.05,-.58,.09],[.5,2.09,4.95,-.59,.095],[.75,2.11,4.66,-.61,.12],[1.1,2.14,4.45,-.625,.135],[1.6,2.18,4.36,-.62,.14],[3,2.28,4.1,-.49,.125],[4.2,2.38,3.87,-.38,.11],[5.1,2.47,3.66,-.3,.1]])
const tailMig=leaf([[0,6.4,7.95,.04,.08],[.3,6.52,8.2,.04,.08],[1,6.88,8.22,.04,.08],[1.6,7.2,8.03,.04,.08],[2.05,7.44,7.82,.04,.08]])
const wingYak=leaf([[0,2.05,5.1,-.5,.09],[.42,2.06,4.95,-.51,.095],[.7,2.13,4.57,-.53,.125],[1,2.19,4.43,-.53,.14],[2,2.31,4.18,-.44,.135],[3,2.42,3.94,-.34,.12],[4.3,2.56,3.62,-.22,.105],[5,2.64,3.44,-.16,.1]])
const tailYak=leaf([[0,6.95,8.1,.24,.08],[.3,7,8.28,.24,.08],[.9,7.1,8.27,.24,.08],[1.4,7.18,8.1,.24,.08],[1.95,7.32,7.8,.24,.08]])
const wingLa=leaf([[0,2.12,5.05,-.5,.09],[.45,2.13,4.9,-.52,.095],[.75,2.17,4.6,-.54,.125],[1.1,2.21,4.44,-.55,.14],[1.55,2.26,4.35,-.545,.145],[3,2.45,4.02,-.38,.125],[4.2,2.6,3.74,-.25,.11],[4.9,2.69,3.57,-.17,.1]])
const tailLa=leaf([[0,6.95,8.1,.28,.08],[.3,7,8.3,.28,.08],[1,7.2,8.26,.28,.08],[1.75,7.44,7.96,.28,.08]])

/** The Yak-1 with the high back, and with a dome in its place the Yak-9. */
function yak({L,span,dome,tops,under,kind,letters,seed}){
  const k=span/10,wing=wingYak.map(([z,...r])=>[z*k,...r]),far=dome?.35:0,d=L-8.5
  return {
    L,span,square:2.25,around:60,open:true,seed,round:.85,tailRound:.6,scale:165,low:-1.3,high:1.8,paint:paint(tops,under,{spinner:dome?'#a5241d':tops[0],more:stars(kind,wing,[3.4*k,.45,.5],[7.95+d,.8,.27])}),
    body:hull([[.5,.27,-.28,.28],[.75,.34,-.42,.35],[1,.4,-.53,.4],[1.5,.47,-.67,.445],[2,.5,-.75,.46],[3,.51,-.8,.47],[3.4,.49,-.8,.47],[4.1,.45,-.79,.45],...dome?[[4.7,.43,-.75,.42],[5.2,.42,-.7,.38],[6,.4,-.58,.31],[6.6,.38,-.49,.25]]:[[4.6,.5,-.76,.43],[4.76,.67,-.75,.43],[5.4,.62,-.67,.36],[6,.555,-.58,.31],[6.6,.47,-.49,.25]],[7.1,.38,-.42,.19],[7.6,.3,-.34,.12],[8,.23,-.25,.06],[8.3+d,.16,-.16,.02]]),
    holes:[[3.5,4.42,.2,1,-.32,.32]],wing,tail:tailYak,
    fins:[{round:.18,start:.06,s:[[-.17,7.9,.42+d,0,.06],[.1,7.4,1.06+d,0,.07],[.38,6.95,1.52+d,0,.075],[.6,7.13,1.32+d,0,.085],[1,7.37,.92+d,0,.085],[1.28,7.56,.52+d,0,.085],[1.42,7.7,.24+d,0,.08]]}],
    plan:both(plan(wing,steps(.75,4.5,.5),[.16,.46],[[.8,2.42,.84],[2.48*k,4.45*k,.78]]),plan(tailYak,[.4,.9,1.4],[.3],[[.25,1.75,.52]])),
    profile:{cuts:[[[7.96,1.4],[7.96,-.24]],[[.95,.13],[2.35,.13],[2.35,-.3]],door(5.3,5.75,.12,-.22),[[2.42,.5],[2.42,-.72]]],lines:[...rings([3.1,4.8,5.35,5.9,6.4,6.9],.65,-.75),[[.55,.13],[2.4,.17],[7.2,.2]],[[2.42,-.25],[7.4,-.12]]],ribs:[[[8,8.44,-.1],[7.99,8.25,1.05],8]]},
    soot:[[1.2,-.02,2.6,.24,.17]],
    signs:{kind,body:[5.95,.02,.32],letters},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl')
      airscrew(kit,{x:.5,y:0,r:1.5,shape:[.07,.17,.12],spinner:[.28,.47,1.1],back:.03});rod([0,0,0],[.12,0,0],.026,kit.materials.steel,12);kit.muzzles.push({at:kit.at(-.02,0,0),way:[1,0,0],cal:.02,kind:'burst'})
      // Guns over the engine in their troughs
      for(const s of dome?[-1]:[1,-1]){ball(kit,1.12,.385,s*.19,[.24,.045,.05],cowl,.13);gun(kit,.86,.375,s*.19,.22,dome?.0127:.0076,true)}
      exhausts(kit,{x:1.07,y:.02,z:.44,step:.2,n:6,long:.17,r:.036,out:.05,flat:1.4,fall:.001})
      for(const s of [1,-1])box(kit,1.65,.085,s*.46,[1.26,.014,.05],cowl)
      scoop(kit,[[.98,-.42,-.71,.27],[1.2,-.44,-.75,.31],[1.6,-.55,-.78,.3],[1.85,-.62,-.77,.26]],{flap:.12})
      scoop(kit,[[3.45+far,-.72,-1.02,.32],[3.65+far,-.7,-1.04,.35],[4.1+far,-.68,-1,.34],[4.5+far,-.66,-.88,.28]],{grille:8,flap:.18})
      const seat=[4.12,-.24]
      if(dome)cockpit(kit,{a:3.51,b:4.41,w:.31,sill:.3,ends:[.44,.42],floor:-.48,seat,glass:{square:2.3,s:[[3.08,.3,.1,.42],[3.4,.35,.4,.34],[3.6,.355,.46,.33],[4.3,.36,.47,.32],[4.42,.355,.46,.32],[4.85,.27,.33,.35],[5.2,.1,.1,.39]],bars:[.32,.68],hoops:[0,1,2,4]}})
      else{
        cockpit(kit,{a:3.51,b:4.41,w:.31,sill:.3,ends:[.44,.42],floor:-.48,seat,glass:{square:2.7,s:[[3.03,.24,.04,.48],[3.2,.32,.31,.39],[3.48,.345,.43,.33],[4.06,.355,.44,.32],[4.1,.355,.44,.32],[4.73,.35,.39,.33]],bars:[.32,.68]}})
        box(kit,4.44,.2,0,[.025,.72,.5],colour(kit,'zinc'))
      }
      if(dome)box(kit,4.45,.52,0,[.05,.36,.36],kit.materials.glass)
      stowed(kit,wing,2.75,.62,.33,1.62)
      // Air for the engine in the roots of the wing
      roots(kit,wing,.63)
      mast(kit,dome?5.25:4.82,dome?.4:.64,1.3,[7.75,1.38,0]);rest(kit,{tail:[7.25,-.56,.14],pitot:[2.52,-.24,-4.1*k],lamp:[2.8,-.155,4.86*k],end:[L-.02,.25,0]})
      if(!dome)claw(kit,-.0)
    },draw:lining
  }
}
export const sovietFighters={
  i16:{
    L:6.13,span:9.004,square:2.05,around:64,open:true,seed:501,round:.85,tailRound:.45,scale:190,low:-1,high:1.9,paint:paint(['#4b5a3c'],'#86a9b8',{limit:-.3,rise:.3,spinner:'#4b5a3c'}),
    body:hull([[.36,.63,-.61,.63],[.42,.67,-.645,.67],[.6,.685,-.655,.685],[1.4,.69,-.65,.69],[2.2,.7,-.64,.68],[2.8,.69,-.6,.63],[3.4,.665,-.54,.56],[4,.6,-.46,.47],[4.5,.51,-.36,.375],[5,.39,-.24,.26],[5.45,.27,-.12,.15],[5.8,.16,-.03,.06],[5.95,.1,.02,.02]]),
    holes:[[2.62,3.24,.34,1,-.29,.29]],wing:wing16,tail:tail16,
    fins:[{round:.2,start:.06,s:[[.2,5.3,.62,0,.06],[.42,4.62,1.44,0,.075],[.72,4.38,1.71,0,.08],[1,4.65,1.42,0,.085],[1.3,4.93,1.02,0,.085],[1.5,5.12,.65,0,.08],[1.63,5.26,.34,0,.08]]}],
    plan:both(plan(wing16,steps(.9,4.2,.3),[.14,.47],[[1.6,4.32,.84]]),plan(tail16,[.5,.8,1.1,1.4],[.35],[[.25,1.5,.6]])),
    profile:{cuts:[[[5.35,1.62],[5.36,.33],[5.85,.14]],[[.62,.7],[.62,-.65]],[[1.47,.7],[1.47,-.62]],door(2.68,3.18,.68,.24)],lines:[...rings([2.2,3.35,3.9,4.4,4.9],.8,-.6),[[1.5,.3],[5.2,.2]],[[1.5,-.08],[5.3,.02]]],ribs:[[[5.39,6.08,.4],[5.39,5.85,1.35],8]]},
    soot:[[1.2,.42,1.7,.16,.16],[1.2,-.02,1.9,.16,.16]],
    signs:{kind:'red',wing:[3.15,.46,.5],body:[4.1,.1,.29],letters:[letter('21',5.72,.86,.5)]},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl'),black=kit.materials.black
      plate(kit,.36,.64,[.35,.57,.17]);radial(kit,{x:.42,r:.57,lip:.004,cylinders:9,nose:.2,shaft:.02})
      airscrew(kit,{x:.3,r:1.4,blades:2,shape:[.075,.17,.12],spinner:[.255,.24,.95],back:.05});claw(kit,0)
      ports(kit,1.05,.69,[.86,1.57,2.2])
      // Two guns over the engine in troughs, two in the wing, the sight before the pilot
      for(const s of [1,-1]){box(kit,1.45,.665,s*.27,[1.2,.035,.05],cowl);rod([.42,.61,s*.24],[.7,.61,s*.24],.045,cowl,14)}
      gun(kit,.29,.61,.24,.26);for(const s of [1,-1])for(const z of [1.72]){const x=on(wing16,z,0)[0],y=skinAt(wing16,z);rod([x-.05,y,s*z],[x+.2,y,s*z],.035,cowl,12);gun(kit,x-.2,y,s*z,.3,.0076,true)}
      cockpit(kit,{a:2.63,b:3.23,w:.28,sill:.52,ends:[.55,.55],floor:-.3,seat:[3,-.02],glass:{square:2.3,s:[[2.27,.13,.04,.67],[2.42,.24,.26,.61],[2.64,.285,.4,.56]],bars:[.3,.7],hoops:[1,2]}})
      rod([2.36,.83,0],[2.78,.83,0],.022,black,12)
      // The padded rest behind the head runs into the fin
      kit.skin(...kit.rings(hull([[3.21,.89,.4,.23],[3.4,.875,.4,.22],[3.8,.81,.4,.17],[4.2,.755,.35,.1],[4.55,.72,.3,.05]]),{square:2.2,around:32,fine:4}),true);box(kit,3.2,.72,0,[.03,.26,.3],colour(kit,'leather'))
      stowed(kit,wing16,1.62,.82,.33,1.68)
      rest(kit,{tail:[5.66,-.38,.09,.17],pitot:[1.1,-.37,-2.6],lamp:[1.6,-.245,4.43],end:[6.09,.6,0]})
    },draw:lining
  },
  i153:{
    L:6.17,span:10,square:2.1,around:64,open:true,seed:503,round:.8,tailRound:.5,scale:175,low:-1,high:1.8,paint:paint(['#7f8887'],'#7f8887',{limit:undefined,spinner:'#8c2a20',cowl:'#7f8887',frame:'#59605f'}),
    body:hull([[.42,.6,-.6,.6],[.48,.635,-.635,.635],[.7,.655,-.655,.655],[1.3,.665,-.67,.66],[2,.69,-.68,.6],[2.6,.7,-.67,.54,2.3],[3,.69,-.64,.5,2.7],[3.7,.66,-.54,.43,2.7],[4,.6,-.47,.36,2.3],[4.5,.52,-.36,.29],[5.1,.43,-.21,.18],[5.6,.36,-.08,.08],[5.8,.32,-.02,.03]]),
    holes:[[3.02,3.66,.38,1,-.28,.28]],wing:wing153,tail:tail153,second:{rows:low153,plan:{...plan(low153,steps(.8,3.5,.27),[.14,.5],[]),cuts:[[[4.83,.2],[5.5,.2],[5.48,1.35]]]}},
    fins:[{round:.25,start:.08,s:[[-.02,5.6,.36,0,.06],[.3,5.1,1.02,0,.07],[.55,4.62,1.55,0,.075],[.85,4.95,1.18,0,.085],[1.1,5.15,.9,0,.085],[1.38,5.35,.52,0,.08]]}],
    plan:both(plan(wing153,steps(1.3,4.9,.3),[.14,.5],[[2.6,4.6,.76]]),plan(tail153,[.5,.8,1.1],[.35],[[.2,1.35,.56]])),
    profile:{cuts:[[[5.5,1.35],[5.52,0]],[[.95,.66],[.95,-.67]],[[1.45,.68],[1.45,-.68]],door(3.05,3.6,.67,.22)],lines:[...rings([2.1,2.8,3.75,4.3,4.8,5.2],.75,-.66),[[1.45,.34],[5.4,.24]],[[1.45,-.2],[5.4,.06]]],ribs:[[[5.55,6.12,.1],[5.54,5.88,1.2],7]]},
    soot:[[1.35,.1,1.8,.3,.14],[1.35,-.35,1.8,.2,.14]],
    signs:{kind:'red',wing:[3.4,.5,.48],body:[4.35,.1,.25],letters:[letter('6',5.72,.8,.5,'#a5241d')]},
    extra(kit){
      const {rod}=kit,{second}=kit.form,cowl=colour(kit,'cowl'),black=kit.materials.black,dark=kit.materials.dark
      for(const s of [1,-1])kit.skin(...kit.blade(second.rows,{round:.7,side:s}),true,true)
      plate(kit,.42,.61,[.31,.55,.2]);radial(kit,{x:.48,r:.55,lip:.004,cylinders:9,nose:.2,shaft:.02})
      airscrew(kit,{x:.36,r:1.4,blades:2,shape:[.075,.17,.12],spinner:[.21,.3,.95],back:.05});claw(kit,0)
      gills(kit,{x:.96,r:[.662,.662],long:.16,open:.035,n:22});ports(kit,1.22,.665,[1.2,1.9])
      for(const s of [1,-1])for(const [y,z] of [[.52,.3],[.1,.62]])box(kit,1.35,y,s*z,[.9,.05,.05],cowl)
      gun(kit,.4,.5,.3,.3);gun(kit,.4,.1,.585,.3)
      cockpit(kit,{a:3.03,b:3.65,w:.265,sill:.5,ends:[.52,.52],floor:-.3,seat:[3.4,-.1],glass:{square:2.4,s:[[2.76,.17,.04,.67],[2.9,.24,.24,.62],[3.06,.275,.33,.58]],bars:[.3,.7],hoops:[1,2]}})
      rod([2.6,.82,0],[3.15,.82,0],.022,black,12);kit.skin(...kit.rings(hull([[3.63,.87,.4,.23],[3.8,.85,.4,.21],[4.2,.72,.35,.13],[4.7,.56,.3,.05]]),{square:2.2,around:32,fine:4}),true);box(kit,3.62,.7,0,[.03,.24,.28],colour(kit,'leather'))
      stowed(kit,low153,2.45,.62,.31,1.4)
      // One broad strut and crossed wires on each side
      for(const s of [1,-1]){
        const z=s*2.85,up=[2.02,skinAt(wing153,2.85,-1),z],down=[2.42,skinAt(low153,2.85,1),z],mid=[2.22,.36,z]
        strut(kit,up,mid,.42,.06,cowl,.2);strut(kit,mid,down,.2,.06,cowl,.42)
        for(const x of [-.05,.05]){rod([1.9+x,1.02,z],[2.3+x,-.5,s*.6],.007,dark,5);rod([2.35+x,-.36,z],[1.95+x,.86,s*.85],.007,dark,5);rod([5.35,1.02,s*.04],[5.45,.33,s*.85],.004,dark,4)}
        strut(kit,[5.15,.27,s*.72],[5.1,-.1,s*.14],.08,.03,cowl)
      }
      rest(kit,{tail:[5.35,-.36,.1,.2],pitot:[1.44,1.15,-4],lamp:[1.95,1.2,4.93],end:[6.13,.55,0]})
    },draw:lining
  },
  mig3:{
    L:8.25,span:10.2,square:2.2,around:64,open:true,seed:505,round:.75,tailRound:.6,scale:165,low:-1.4,high:1.8,paint:paint(['#d9dbd5'],'#8fb0bd',{limit:-.42,rise:.25,frame:'#b9bdb8',spinner:'#a5241d',more:stars('red',wingMig,[3.6,.45,.5],[7.58,.78,.26])}),
    body:hull([[.58,.29,-.31,.31],[.8,.35,-.44,.36],[1,.4,-.52,.4],[1.5,.48,-.63,.45],[2,.52,-.7,.465],[2.6,.53,-.74,.47],[3.6,.52,-.76,.47],[4.2,.5,-.75,.46],[4.75,.46,-.7,.42],[5.05,.52,-.65,.4],[5.36,.585,-.62,.37],[6,.48,-.55,.31],[6.5,.39,-.47,.26],[7,.3,-.38,.18],[7.5,.2,-.28,.1],[7.95,.08,-.17,.03]]),
    holes:[[3.86,4.72,.22,1,-.32,.32]],wing:wingMig,tail:tailMig,
    fins:[{round:.2,start:.06,s:[[-.12,7.6,.48,0,.06],[.1,7.1,1.1,0,.07],[.38,6.62,1.62,0,.075],[.6,6.8,1.45,0,.085],[1,7.1,1.05,0,.085],[1.28,7.32,.6,0,.085],[1.43,7.46,.28,0,.08]]}],
    plan:both(plan(wingMig,steps(.8,4.8,.45),[.15,.45],[[.8,2.7,.84],[2.78,4.8,.82]]),plan(tailMig,[.5,1,1.5],[.35],[[.2,1.85,.57]])),
    profile:{cuts:[[[7.63,1.4],[7.63,-.24]],[[1.05,.2],[2.4,.2],[2.4,-.27],[1.02,-.27]],[[2.4,.52],[2.4,-.7]],[[3.02,.52],[3.02,-.7]],door(5.55,5.95,.12,-.2)],lines:[...rings([.9,3.6,4.85,5.4,6.1,6.6],.55,-.7),[[2.4,.2],[7,.16]],[[2.4,-.27],[7.2,-.1]]],ribs:[[[7.67,8.23,-.05],[7.66,8.02,1.1],8]]},
    soot:[[1.5,.1,2.5,.2,.17]],
    signs:{kind:'red',body:[6.15,-.03,.29],letters:[letter('42',5.05,.0,.55,'#a5241d')]},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl'),black=kit.materials.black
      airscrew(kit,{x:.58,r:1.5,shape:[.07,.17,.12],spinner:[.31,.55,1.1],back:.03});claw(kit,0)
      exhausts(kit,{x:1.08,y:.13,z:.43,step:.22,n:6,long:.2,r:.042,out:.055,flat:1.6,fall:.001})
      // The coolers of the oil on both cheeks, that of the water under the cockpit, the air for the engine in the roots of the wing
      for(const s of [1,-1]){kit.skin(...kit.rings([[1,.09,.12,-.15],[1.15,.11,.14,-.16],[1.8,.1,.14,-.18],[2.4,.03,.05,-.2]],{z:s*.41,square:2.3,around:28,fine:4}),true);rod([.992,-.15,s*.415],[1.01,-.15,s*.415],.085,black,20)}
      roots(kit,wingMig,.65)
      scoop(kit,[[3.02,-.7,-1.03,.24],[3.2,-.68,-1.05,.27],[3.9,-.66,-1,.27],[4.5,-.62,-.87,.23]],{grille:7,flap:.2});scoop(kit,[[1.55,-.55,-.72,.1],[1.7,-.55,-.73,.12],[2,-.6,-.7,.08]],{grille:0})
      // Three guns over the engine: the heavy one in the middle
      for(const z of [-.14,.14]){ball(kit,1.75,.475,z,[.5,.04,.05],cowl,.04);gun(kit,1.16,.445,z,.26,.0076,true)}gun(kit,.98,.4,0,.3,.0127,true)
      cockpit(kit,{a:3.87,b:4.71,w:.31,sill:.32,ends:[.44,.44],floor:-.46,seat:[4.4,-.26],glass:{square:2.6,s:[[3.7,.27,.05,.48],[3.86,.34,.28,.38],[4.02,.35,.39,.32],[4.68,.36,.38,.32],[4.76,.36,.37,.32],[5.05,.3,.21,.46],[5.4,.1,.03,.6]],bars:[.32,.68],hoops:[1,2,3,4]}})
      stowed(kit,wingMig,2.72,.68,.33,1.75)
      mast(kit,3.05,.48,1.42,[7.5,1.38,0]);ball(kit,3.35,.5,.17,[.07,.02,.03],black)
      rest(kit,{tail:[6.55,-.6,.12,.2],pitot:[2.42,-.37,-4.35],lamp:[2.85,-.295,5.03],end:[8.22,.4,0]})
    },draw:lining
  },
  yak1:yak({L:8.5,span:10,seed:507,tops:['#4d5c3c','#262a26'],under:'#86a9b8',kind:'red',letters:[letter('1',5.1,.02,.6)]}),
  yak9:yak({L:8.55,span:9.74,dome:true,seed:509,tops:['#6b767a','#475157'],under:'#8fb0bd',kind:'redRim',letters:[letter('22',5.12,-.1,.55)]}),
  la5:{
    L:8.67,span:9.8,square:2.1,around:64,open:true,seed:511,round:.75,tailRound:.55,scale:165,low:-1.2,high:1.8,paint:paint(['#6b767a','#475157'],'#8fb0bd',{spinner:'#a5241d',more:stars('redRim',wingLa,[3.4,.46,.5],[7.95,.86,.29])}),
    body:hull([[.52,.55,-.55,.55],[.6,.6,-.6,.6],[.8,.63,-.63,.63],[1.4,.655,-.655,.65],[2.05,.665,-.67,.65],[2.15,.655,-.67,.58],[2.7,.655,-.7,.53],[3.4,.64,-.72,.5],[4,.6,-.71,.475],[4.7,.55,-.66,.43],[5.3,.51,-.58,.37],[6,.45,-.47,.3],[6.7,.38,-.36,.225],[7.3,.31,-.25,.15],[7.8,.24,-.15,.08],[8.2,.17,-.06,.025]]),
    holes:[[3.68,4.6,.3,1.2,-.31,.31]],wing:wingLa,tail:tailLa,
    fins:[{round:.2,start:.06,s:[[-.05,7.85,.5,0,.06],[.15,7.3,1.28,0,.07],[.4,6.62,2.03,0,.075],[.6,6.92,1.75,0,.08],[.9,7.2,1.4,0,.085],[1.2,7.42,1.02,0,.085],[1.42,7.6,.62,0,.08],[1.54,7.74,.32,0,.08]]}],
    plan:both(plan(wingLa,steps(.8,4.7,.45),[.13,.46],[[.8,2.7,.84],[2.78,4.62,.82]]),plan(tailLa,[.5,.95,1.4],[.35],[[.2,1.6,.56]])),
    profile:{cuts:[[[7.98,1.5],[7.98,-.12]],[[2.1,.66],[2.1,-.68]],[[.9,.63],[.9,-.64]],[[2.1,.26],[.9,.26]],door(5.05,5.45,.14,-.2),[[3.5,.6],[3.5,-.3]]],lines:[...rings([2.75,3.1,4.75,5.6,6.2,6.8],.65,-.7),[[2.2,.26],[7.2,.18]],[[2.2,-.28],[7.4,-.04]]],ribs:[[[8.02,8.6,.1],[8.01,8.4,1.25],8]]},
    soot:[[2.15,-.05,2.6,.5,.2]],
    signs:{kind:'redRim',body:[5.98,.0,.31],letters:[letter('14',5.0,.0,.58)]},
    extra(kit){
      const {rod}=kit,cowl=colour(kit,'cowl'),black=kit.materials.black
      turned(kit,[[.67,.6],[.665,.642],[.62,.636],[.55,.6],[.5,.53],[.52,.47],[.6,.45]],{material:cowl,sides:56});radial(kit,{x:.6,r:.47,lip:.004,rows:2,cylinders:7,nose:.2,shaft:.02,deep:.6})
      airscrew(kit,{x:.5,r:1.55,shape:[.075,.18,.125],spinner:[.28,.46,1.05],back:.06});claw(kit,0)
      // The long channel for the air of the engine over the cowling marks the FN, the guns lie beside it
      scoop(kit,[[.66,.755,.615,.12],[.85,.775,.58,.155],[1.7,.775,.58,.16],[2.4,.73,.56,.12],[2.85,.66,.55,.05]],{grille:0})
      for(const s of [1,-1])ball(kit,1.35,.575,s*.29,[.62,.045,.06],cowl);gun(kit,.72,.575,.29,.35,.02)
      // Exhausts of seven cylinders on each side behind the edge of the cowling
      const pipe=kit.pipe??=kit.plain('#5f4636',{metalness:.45,roughness:.55})
      for(const s of [1,-1]){
        box(kit,2.12,-.02,s*.6,[.06,.68,.05],black)
        for(let i=0;i<7;i++){const y=.26-i*.095;rod([2.02,y,s*.57],[2.3,y,s*.61],.036,pipe,12);rod([2.295,y,s*.609],[2.305,y,s*.611],.028,black,12)}
      }
      scoop(kit,[[2.95,-.66,-.95,.2],[3.1,-.64,-.97,.23],[3.6,-.64,-.94,.23],[4.05,-.62,-.82,.18]],{flap:.16})
      cockpit(kit,{a:3.69,b:4.59,w:.3,sill:.36,ends:[.5,.48],floor:-.36,seat:[4.28,-.12],glass:{square:2.5,s:[[3.3,.27,.05,.6],[3.5,.34,.33,.5],[3.7,.36,.43,.46],[4.4,.365,.45,.43],[4.5,.36,.44,.43],[4.9,.27,.27,.48],[5.25,.09,.06,.51]],bars:[.32,.68],hoops:[1,2,3,4]}});box(kit,4.64,.64,0,[.05,.34,.34],kit.materials.glass)
      stowed(kit,wingLa,2.82,.68,.33,1.72)
      // Slats along the front of the outer wing
      for(const s of [1,-1])for(const u of [1,-1])for(const z of [2.7])rod([on(wingLa,z,.03)[0],skinAt(wingLa,z)+.02*u,s*z],[on(wingLa,4.55,.03)[0],skinAt(wingLa,4.55)+.014*u,s*4.55],.004,black,4)
      mast(kit,5.35,.48,1.25,[7.85,1.48,0]);rest(kit,{tail:[6.85,-.46,.13,.2],pitot:[2.66,-.24,-4.35],lamp:[2.95,-.165,4.83],end:[8.63,.55,0]})
    },draw:lining
  }
}
