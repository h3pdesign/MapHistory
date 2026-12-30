import * as T from 'three'
import {ball,bomb,box,colour,lamps,lining,sheet,strut,turned,wheel} from '../../navalPlaneParts.js'
import {both,cockpit,letter,on,plan,rings} from './jets.js'

// Forms of Soviet jet aircraft for the register, see src/planes/more/index.js. No recognition posters: measured by the published length and span and the known outlines.
const TAU=2*Math.PI,lerp=(a,b,k)=>a+(b-a)*k
/** Rings that wander from z to `to` and whose mouth leans: the upper lip stands forward by `rake` for each metre of height. */
function tube(kit,rows,{z=0,to=z,rake=0,fade=1.6,side=1,...more}){
  const a=rows[0][0],y0=rows[0][3],b=more.end||rows.at(-1)[0],[p,i]=kit.rings(rows,{around:36,fine:3,close:false,...more})
  return [p.map(([x,y,q])=>[x-rake*(y-y0)*Math.max(0,1-(x-a)/fade),y,side*(q+lerp(z,to,Math.min(1,(x-a)/(b-a))))]),i]
}
/** An engine duct with an open mouth and a dark throat, on both sides. */
function ducts(kit,s,more){
  const [x,w,h,y,q]=s[0],{black}=kit.materials;black.side=T.DoubleSide
  for(const side of [1,-1]){
    kit.skin(...tube(kit,[[x,w-.035,h-.035,y,q],[x+.02,w,h,y,q],...s.slice(1)],{...more,side}),true)
    kit.add(kit.solid(...tube(kit,[[x,w-.03,h-.03,y,q],[x+1.5,w*.8,h*.8,y,q]],{...more,end:s.at(-1)[0],side,close:'tail'})),black)
  }
}
/** The nozzle of an engine with afterburner: petals from x over the length l, the rings that hold the flame inside. */
function burner(kit,{x,y,z=0,r,l,n=18,shut=.8}){
  const crank=colour(kit,'crank'),dark=kit.materials.dark
  turned(kit,[[x-.04,r*.97],[x,r],[x+l*.5,r*lerp(1,shut,.35)],[x+l,r*shut],[x+l-.01,r*shut-.03],[x+l*.4,r*.8],[x-.1,r*.74]],{y,z,material:crank,sides:36})
  turned(kit,[[x-.08,r*.76],[x-.1,.001]],{y,z,material:kit.materials.black,sides:28});for(const k of [.55,.3])turned(kit,[[x-.02,r*k],[x+.03,r*k+.03],[x+.03,r*k-.03],[x-.02,r*k]],{y,z,material:colour(kit,'fins'),sides:28})
  for(let i=0;i<n;i++){const q=i/n*TAU,at=(px,k)=>[px,y+Math.cos(q)*k,z+Math.sin(q)*k];kit.rod(at(x+.01,r),at(x+l*.5,r*lerp(1,shut,.35)),.007,dark,4);kit.rod(at(x+l*.5,r*lerp(1,shut,.35)),at(x+l,r*shut),.007,dark,4)}
}
/** A fin that leans outward, on both sides. */
function fin(kit,rows,{z,lean=0,round=.15,start=.05,thick=.045}){
  for(const s of [1,-1]){const [p,i]=kit.blade(rows,{thick,round,start,upright:true});kit.skin(p.map(([x,y,q])=>[x,y,s*(z+q+lean*(y-rows[0][0]))]),i)}
}
/** Missiles on both sides with cross-shaped fins: f rows of [distance from the nose, depth, reach]. up: height of the wing over the pylon. */
function missiles(kit,{x,y,z,l,r,f,up,paint='#d3d5d1',nose='#5b6063',blunt=.4}){
  const white=kit['m'+paint]??=kit.plain(paint),tip=kit['m'+nose]??=kit.plain(nose),steel=colour(kit,'crank')
  for(const s of [1,-1]){
    turned(kit,[[x,.001],[x+r*.4,r*blunt],[x+r*2,r*.82],[x+r*4,r]],{y,z:s*z,material:tip,sides:18});turned(kit,[[x+r*4,r],[x+l,r],[x+l-.01,r*.7],[x+l-.1,.001]],{y,z:s*z,material:white,sides:18})
    for(const k of [.32,.6])turned(kit,[[x+l*k,r+.003],[x+l*k+.03,r+.003]],{y,z:s*z,material:steel,sides:18})
    for(const [d,c,h] of f)for(let i=0;i<4;i++){const q=TAU*(i+.5)/4,p=(px,k)=>[x+px,y+Math.cos(q)*k,s*z+Math.sin(q)*k];sheet(kit,[p(d,r*.9),p(d+c*.62,r+h),p(d+c,r+h),p(d+c,r*.9)],.012,white)}
    if(up!==undefined){strut(kit,[x+l*.52,y+r*.8,s*z],[x+l*.52,up,s*z],l*.3,.07,colour(kit,'under'),l*.42);box(kit,x+l*.5,y+r+.03,s*z,[l*.55,.06,.07],steel)}
  }
}
/** Paints the radome and other places on the sheets before the lines come: [from, to, colour, lowest height on the sides]. */
const coat=list=>o=>{
  for(const [a,b,k,low] of list)for(const c of low===undefined?[o.top,o.below,o.left,o.right]:[o.left,o.right]){c.fillStyle=k;c.fillRect(o.X(a),0,(b-a)*o.scale,low===undefined?o.deep+o.high:o.Y(low))}
  lining(o)
}
/** Lines round and along a body, the ends of which are given. */
const seams=(xs,top,low,...ys)=>[...rings(xs,top,low),...ys.map(([a,b,y,z=y])=>[[a,y],[b,z]])]
const probe=(kit,x0,x1,y,z=0,r=.022)=>{const m=colour(kit,'metal');kit.rod([x0,y,z],[lerp(x0,x1,.45),y,z],r*.55,m,8);kit.rod([lerp(x0,x1,.45),y,z],[x1,y,z],r,m,10)}
const gun=(kit,x,y,z,long,r,cal)=>{kit.rod([x+long,y,z],[x,y,z],r,kit.materials.dark,10);kit.rod([x+.12,y,z],[x-.01,y,z],r*1.35,kit.materials.steel,10);kit.muzzles.push({at:kit.at(x,y,z),way:[1,0,0],cal,kind:'burst'})}

const wing15=[[0,2.15,3.1,-.05,.1],[.7,2.72,2.62,-.05,.1],[5.05,6.1,1.42,-.2,.09]],tail15=[[0,7.6,1.62,1.42,.09],[1.58,9.27,.96,1.42,.08]]
const wing21=[[0,6.3,6,-.04,.045],[.6,7.25,5.05,-.04,.045],[3.575,11.82,.48,-.14,.045]],tail21=[[0,12.1,2.25,-.04,.05],[.5,12.8,1.88,-.04,.05],[1.87,14.82,.94,-.04,.05]]
const wing25=[[0,9.2,6.4,.62,.04],[1.7,10.3,5.55,.6,.04],[6.93,14.9,2.15,.14,.04]],tail25=[[1.2,18.1,3.6,-.12,.045],[1.7,18.75,3.2,-.12,.045],[4.37,22.1,1.72,-.12,.04]]
const wing29=[[0,3.9,8.3,.2,.045],[.55,4.1,8.1,.2,.045],[.85,5.25,6.95,.2,.045],[1.3,7.05,5.2,.19,.045],[1.7,7.9,4.42,.18,.045],[5.68,11.5,1.35,-.02,.045]],tail29=[[1.3,13.35,2.75,-.12,.05],[1.7,13.75,2.5,-.12,.05],[3.89,16.3,1.02,-.17,.04]]
const wing25s=[[0,5.75,3.2,.55,.11],[1.35,6.2,2.85,.52,.11],[3.55,6.85,2.38,.41,.11],[3.57,6.7,2.53,.41,.11],[7.02,7.95,1.35,.24,.1]],tail25s=[[0,12.5,2.35,.35,.08],[2.33,13.45,1.15,.52,.08]]
const wing27=[[0,5.9,9.2,.2,.04],[.62,6.3,8.8,.2,.04],[1.05,7.5,7.62,.19,.04],[1.55,8.95,6.3,.18,.045],[2.1,9.95,5.45,.17,.045],[7.18,14.5,2.0,.0,.04]],tail27=[[1.75,16.6,3.45,-.15,.05],[2.15,17,3.15,-.15,.05],[4.94,19.95,1.5,-.15,.04]]
const top29='#7c847d',grey='#858c8e'

export const sovietJets={
  mig15:{
    L:10.15,span:10.1,seed:401,around:64,open:true,round:.25,tailRound:.2,scale:165,low:-1.3,high:2.8,paint:{metal:true,top:['#c2c7c9'],side:'#c2c7c9',under:'#bcc2c5',cowl:'#a9afb2',frame:'#8e9699'},
    body:[[.03,.375,.375,0],[.1,.415,.415,0],[.5,.5,.505,0],[1.2,.6,.62,0],[2,.68,.7,0],[3,.725,.73,0],[4,.725,.73,0],[5,.69,.7,.01],[6,.6,.63,.02],[7,.46,.51,.04],[7.8,.34,.38,.06],[8.2,.29,.31,.06]],
    holes:[[1.96,3.02,.3,2,-.31,.31]],wing:wing15,tail:tail15,
    fins:[{round:.18,start:.1,s:[[.35,5.35,2.85,0,.05],[.75,6.15,2.3,0,.08],[2.2,8.5,.98,0,.09]]}],
    plan:both(plan(wing15,[.85,1.7,2.6,3.5,4.4],[.15,.62],[[.8,2.75,.76],[2.85,4.7,.76]]),plan(tail15,[.5,1],[.35],[[.08,1.4,.68]])),
    profile:{cuts:[[[8.55,1.2],[8.0,.42]],[[9.05,1.55],[9.25,2.1]],[[6.1,.3],[7.0,.28],[7.0,-.18],[6.1,-.22],[6.1,.3]],[[4.55,.8],[4.55,-.75]]],lines:seams([.55,1.25,1.8,3.3,4,5.4,6,7.3,7.9],.72,-.72,[.5,8,.25],[.5,8,-.3],[6.9,9,1])},
    signs:{kind:'redRim',wing:[3.4,.5,.42],body:[8.15,1.05,.3],letters:[letter('546',1.35,.12,.42,'#a83228')]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,skin=colour(kit,'cowl'),metal=colour(kit,'metal'),red=kit.plain('#a83228')
      // Air enters at the nose and passes on both sides of the pilot
      turned(kit,[[.012,.35],[.02,.345],[.3,.33],[1.2,.33],[1.21,.001]],{material:black,sides:44});turned(kit,[[.05,.392],[.01,.375],[0,.362],[.015,.35],[.1,.342]],{material:red,sides:44});box(kit,.62,0,0,[1.05,.67,.045],metal);rod([.09,.34,0],[.09,-.34,0],.028,metal,10)
      cockpit(kit,{a:1.97,b:3.01,w:.31,sill:.6,ends:[.69,.73],floor:-.02,seat:[2.62,.1],glass:{square:2.2,s:[[1.68,.2,.04,.6],[1.96,.32,.36,.57],[2.3,.36,.5,.55],[2.7,.37,.53,.55],[3.1,.34,.46,.57],[3.5,.2,.2,.64],[3.75,.04,.03,.71]],bars:[],hoops:[1,4]}})
      // One cannon of 37 mm to starboard, two of 23 mm to port, on a tray that a winch lowers
      gun(kit,.72,-.57,.21,.9,.03,.037);gun(kit,1.0,-.61,-.17,.7,.021,.023);gun(kit,1.12,-.55,-.33,.7,.021,.023)
      ball(kit,1.55,-.57,.21,[.55,.12,.09],skin,-.06);ball(kit,1.65,-.61,-.17,[.42,.08,.065],skin,-.06);ball(kit,1.75,-.55,-.33,[.42,.08,.065],skin,-.06)
      // Fences keep the air from sliding outward along the swept wing
      for(const s of [1,-1])for(const z of [2.05,3.45]){const [a]=on(wing15,z,.03),[b]=on(wing15,z,.97),y=lerp(-.05,-.2,(z-.7)/4.35);sheet(kit,[[a,y+.03,s*z],[a+.25,y+.2,s*z],[b-.15,y+.13,s*z],[b,y+.03,s*z]],.012,skin)}
      turned(kit,[[8.18,.3],[8.34,.275],[8.33,.25],[7.8,.25],[7.79,.001]],{y:.06,material:colour(kit,'crank'),sides:36});turned(kit,[[7.8,.17],[8.05,.13],[8.25,.001]],{y:.06,material:colour(kit,'fins')})
      const [px]=on(wing15,4.55,0);probe(kit,px-.75,px+.15,-.18,4.55,.016);rod([3.55,.7,.18],[3.75,1.35,.18],.011,metal,6);rod([3.75,1.35,.18],[8.6,2.15,0],.0045,kit.materials.dark,4);lamps(kit,[6.75,-.2,5.03],[9.34,2.05,0])
    },draw:coat([[-1,.34,'#a83228']])
  },
  mig21:{
    L:15.76,span:7.15,seed:402,around:60,open:true,round:.04,tailRound:.05,scale:115,low:-1.6,high:3,paint:{top:['#8a7f5e','#55623f'],pattern:'bands',under:'#a3b4ba',limit:-.3,frame:'#59644a',cowl:'#7c7e5e'},
    body:[[2.52,.42,.42,0],[2.62,.46,.46,0],[3.2,.53,.54,0],[4.2,.6,.615,0],[5.5,.62,.64,0],[7,.62,.65,0],[10,.62,.65,0],[12,.62,.63,0],[13.4,.58,.59,0],[14.3,.52,.52,0],[14.5,.5,.5,0]],
    holes:[[4.96,6.08,.25,2,-.31,.31]],wing:wing21,tail:tail21,
    fins:[{round:.06,start:.05,s:[[.5,10.4,4.0,0,.03],[.8,11.35,3.2,0,.05],[2.45,14.05,1.36,0,.055]]},{round:.1,start:.05,s:[[-1.02,12.35,1.65,0,.04],[-.5,11.7,2.45,0,.04]]}],
    plan:both(plan(wing21,[.75,1.3,1.9,2.5,3.1],[.3,.7],[[.7,2.0,.82],[2.05,3.3,.72]]),plan(tail21,[.9,1.4],[.45],[])),
    profile:{cuts:[[[14.6,.75],[14.85,2.3]],[[11.4,.7],[11.4,-.65]],[[3.35,.2],[3.65,.2],[3.65,-.2],[3.35,-.2],[3.35,.2]]],lines:seams([2.95,4.4,6.4,7.3,8.3,9.3,10.4,12.3,13.2,14],1,-.7,[2.8,14.4,.28],[2.8,14.4,-.32],[12.3,15.1,1.25],[13.2,15.3,1.85])},
    signs:{kind:'redRim',wing:[2.05,.62,.36],body:[13.75,1.3,.34],letters:[letter('37',4.15,.04,.52,'#b3271f')]},
    extra(kit){
      const {black}=kit.materials,skin=colour(kit,'cowl'),metal=colour(kit,'metal')
      // The cone in the intake holds the radar and moves with the speed
      turned(kit,[[2.62,.462],[2.5,.425],[2.53,.4],[3,.41],[4,.42],[4.01,.001]],{material:black,sides:44});turned(kit,[[2.62,.462],[2.5,.425],[2.52,.402],[2.6,.4]],{material:metal,sides:44});turned(kit,[[1.98,.001],[2.55,.2],[2.95,.33],[3.4,.36]],{material:kit.plain('#4d5a4c'),sides:36})
      probe(kit,0,2.9,.47,.06,.03);for(const s of [1,-1])sheet(kit,[[1.25,.46,.06+s*.02],[1.37,.46,.06+s*.12],[1.42,.46,.06+s*.12],[1.42,.46,.06+s*.02]],.008,metal)
      cockpit(kit,{a:4.97,b:6.07,w:.31,sill:.5,ends:[.6,.64],floor:-.15,seat:[5.68,-.02],glass:{square:2.2,s:[[4.62,.2,.03,.56],[4.95,.33,.36,.5],[5.3,.36,.49,.5],[5.7,.365,.52,.5],[6.1,.34,.49,.51],[6.35,.32,.46,.51]],bars:[],hoops:[1,4,5]}})
      kit.skin(...kit.rings([[6.3,.32,.46,.51],[7,.33,.48,.5],[9.5,.29,.43,.5],[11.5,.2,.32,.5],[13.6,.08,.15,.5]],{around:32,fine:4}),true)
      gun(kit,7.25,-.72,.05,.8,.018,.023);gun(kit,7.25,-.72,-.05,.8,.018,.023);ball(kit,8.4,-.64,0,[.95,.13,.2],skin)
      missiles(kit,{x:7.95,y:-.5,z:1.75,l:2.83,r:.064,f:[[.28,.3,.13],[2.35,.45,.2]],up:-.1});missiles(kit,{x:9.3,y:-.46,z:2.45,l:2.09,r:.06,f:[[.18,.16,.09],[1.7,.36,.14]],up:-.12})
      turned(kit,[[6.4,.001],[6.8,.13],[7.6,.25],[9.3,.26],[10.4,.17],[11,.02]],{y:-1.08,material:colour(kit,'under'),sides:28});strut(kit,[8.4,-.86,0],[8.4,-.6,0],1.3,.1,skin);for(const q of [-1,0,1])sheet(kit,[[10.3,-1.08+(q?-.08:.1),q*.12],[10.7,-1.08+(q?-.28:.3),q*.32],[11,-1.08+(q?-.28:.3),q*.32],[10.9,-1.08,0]],.012,skin)
      burner(kit,{x:14.48,y:0,r:.485,l:.32,shut:.88})
      for(const s of [1,-1]){sheet(kit,[[10.75,-.1,s*2.98],[10.95,.06,s*2.98],[11.5,.05,s*2.98],[11.6,-.1,s*2.98]],.012,skin);sheet(kit,[[4.55,.45,s*.4],[4.62,.62,s*.5],[4.7,.62,s*.5],[4.78,.45,s*.4]],.01,black)}
      turned(kit,[[14.0,.03],[14.05,.085],[15.05,.08],[15.12,.001]],{y:.66,material:skin,sides:18});lamps(kit,[12.05,-.14,3.56],[15.29,2.2,0])
    },draw:coat([[13.9,15.6,'#5d6a55',2.15]])
  },
  mig25:{
    L:23.82,span:13.95,seed:403,around:60,square:2.2,round:.1,tailRound:.1,scale:78,low:-2.1,high:4,paint:{top:[grey],side:grey,under:'#8d9496',limit:-1.9,frame:'#7f8686',cowl:grey},
    body:[[1.15,.03,.03,-.12],[1.5,.13,.13,-.12],[2.2,.29,.3,-.1],[3.2,.47,.49,-.06],[4.4,.61,.65,-.01],[5.5,.69,.77,.03],[6.6,.74,.84,.04],[8,.8,.86,.03],[10,.95,.8,0],[14,1.1,.74,0],[18,1.1,.68,0],[20,.85,.56,0],[21.2,.35,.35,0]],
    holes:[[5.62,6.92,.4,2.2,-.34,.34]],wing:wing25,tail:tail25,fins:[],
    plan:both(plan(wing25,[1.95,3,4.1,5.2,6.2],[.2,.7],[[2.0,3.9,.84],[4,6.3,.78]]),plan(tail25,[2.3,3.4],[.5],[])),
    profile:{cuts:[[[20.4,1.0],[21.15,2.7]],[[4.75,.75],[4.75,-.7]]],lines:seams([5.4,7.2,8.1,9.6,11],1,-.8,[4.8,12,.3],[4.8,12,-.35],[17.5,21.2,1.5],[19,21.6,2.6])},
    signs:{kind:'redRim',wing:[4.7,.55,.62],body:[19.75,1.85,.52],letters:[letter('31',5.45,-.12,.72,'#b3271f')]},
    extra(kit){
      const {black}=kit.materials,skin=colour(kit,'skin'),metal=colour(kit,'metal')
      probe(kit,0,1.3,-.12,0,.04);for(const s of [1,-1])probe(kit,4.6,5.1,-.35,s*.72,.014)
      cockpit(kit,{a:5.63,b:6.91,w:.34,sill:.68,ends:[.78,.86],floor:.0,seat:[6.5,.2],glass:{square:2.2,s:[[5.1,.2,.03,.72],[5.6,.35,.34,.7],[6,.385,.5,.69],[6.5,.39,.53,.69],[6.95,.37,.46,.71],[7.6,.27,.27,.76],[8.4,.06,.05,.85]],bars:[],hoops:[1,4]}})
      // Two huge intakes with sloping mouths lead to engines each as wide as a man is tall
      ducts(kit,[[7.1,.54,.92,-.32,7],[9,.56,.95,-.3,6],[12,.62,.96,-.22,4],[15,.76,.9,-.1,2.6],[18,.8,.82,-.04,2.1],[20.6,.78,.78,0]],{z:1.32,to:.93,rake:.62,fade:2.4});for(const s of [1,-1]){sheet(kit,[[6.42,.58,s*.77],[7.55,-1.2,s*.77],[8.8,-1.2,s*.77],[8.8,.58,s*.77]],.03,metal);box(kit,8.3,-.32,s*1.31,[.04,1.7,1],black,-.5)}
      for(const s of [1,-1]){burner(kit,{x:20.6,y:0,z:s*.93,r:.76,l:1.2,n:24,shut:.86});turned(kit,[[13.9,.001],[14.2,.08],[14.9,.11],[16.6,.1],[17.15,.03]],{y:.14,z:s*6.865,material:skin,sides:18})}
      fin(kit,[[.4,14.7,5.6,0,.03],[.75,15.9,4.65,0,.04],[3.45,19.75,1.75,0,.04]],{z:1.3,lean:.14});fin(kit,[[-1.6,18.1,1.8],[-.6,17.3,3]],{z:1.45,lean:-.2})
      for(const [x,z,up] of [[10.6,3.35,.4],[12.05,5.05,.25]])missiles(kit,{x,y:-.42,z,l:5.9,r:.155,f:[[.75,.55,.2],[3.6,1.75,.46],[5.3,.4,.2]],up,nose:z>4?'#7d8272':'#c9cbc6',blunt:.5})
      sheet(kit,[[8.9,.85,0],[9.2,1.12,0],[9.4,1.12,0],[9.5,.85,0]],.02,skin);turned(kit,[[20.7,.2],[21.6,.16],[21.9,.05],[21.92,.001]],{y:.12,material:skin});lamps(kit,[16.9,.14,6.95],[21.4,3.4,1.72])
    },draw:coat([[-1,4.72,'#4d5558'],[19,22,'#6f7675',3.0]])
  },
  mig29:{
    L:17.32,span:11.36,seed:404,around:56,square:2.15,round:.12,tailRound:.1,scale:105,low:-1.6,high:3.2,paint:{top:[top29,'#646e5e'],pattern:'bands',under:'#a5adae',limit:-.32,frame:'#5a6159',cowl:'#7f887c'},
    body:[[.95,.03,.03,-.12],[1.25,.16,.16,-.11],[1.9,.35,.36,-.07],[2.8,.5,.53,-.02],[3.7,.57,.65,.03],[4.7,.61,.7,.07],[6,.68,.68,.1],[7.5,.85,.58,.12],[9.5,1,.48,.12],[12,1,.4,.08],[14,.8,.32,.03],[15.3,.6,.2,0],[16.0,.45,.08,0]],
    holes:[[4.22,5.52,.35,2.2,-.34,.34]],wing:wing29,tail:tail29,fins:[],
    plan:both(plan(wing29,[1.85,2.8,3.8,4.8],[.13,.66],[[1.9,3.35,.76],[3.45,5.2,.76]]),plan(tail29,[2.4,3.2],[.5],[])),
    profile:{cuts:[[[15.35,.9],[15.95,2.1]],[[2.85,.6],[2.85,-.55]]],lines:seams([3.4,4.1,5.6,6.6,7.7],.8,-.6,[3,8,-.25],[13.4,16,1.0],[14.4,16.1,1.9])},
    signs:{kind:'redRim',wing:[3.7,.5,.5],body:[14.95,1.5,.42],letters:[letter('08',3.42,-.02,.58,'#2f4a86')]},
    extra(kit){
      const {black,dark,glass}=kit.materials,skin=colour(kit,'cowl')
      probe(kit,0,1.05,-.12,0,.03);sheet(kit,[[.6,-.12,.02],[.72,-.12,.14],[.8,-.12,.14],[.82,-.12,.02]],.008,dark);sheet(kit,[[.6,-.12,-.02],[.72,-.12,-.14],[.8,-.12,-.14],[.82,-.12,-.02]],.008,dark)
      cockpit(kit,{a:4.23,b:5.51,w:.34,sill:.62,ends:[.7,.76],floor:-.1,seat:[5.05,.08],glass:{square:2.2,s:[[3.72,.2,.03,.6],[4.15,.36,.33,.58],[4.6,.41,.52,.58],[5.1,.42,.56,.6],[5.6,.37,.46,.63],[6.3,.2,.2,.7],[6.75,.03,.03,.76]],bars:[],hoops:[1,4]}})
      ball(kit,3.72,.68,.13,[.11,.1,.1],glass);ball(kit,3.78,.66,.13,[.12,.1,.11],skin)
      // The engines hang apart under a body that lifts like a wing
      ducts(kit,[[6.45,.42,.47,-.52,6],[7.6,.44,.5,-.5,5],[9.5,.5,.53,-.42,3.4],[12,.57,.58,-.24,2.3],[14.2,.57,.57,-.14,2],[15.2,.53,.53,-.1]],{z:1.0,to:.88,rake:.55,fade:1.6})
      for(const s of [1,-1]){
        burner(kit,{x:15.18,y:-.1,z:s*.88,r:.51,l:.85,n:20});kit.skin(...tube(kit,[[11.4,.2,.14,.08],[12.6,.3,.22,.02],[14.4,.26,.2,-.06],[15.9,.12,.1,-.1]],{z:1.5,side:s,around:20,close:true}),true)
        for(let i=0;i<5;i++)box(kit,5.75+i*.28,.335,s*(.76+i*.085),[.17,.02,.12+i*.03],black)
      }
      fin(kit,[[.05,10.7,4.9,0,.02],[.4,12.35,3.1,0,.045],[.6,12.75,2.75,0,.045],[2.75,14.85,1.32,0,.045]],{z:1.5,lean:.105})
      box(kit,5.2,.2,-.72,[.5,.09,.07],black);gun(kit,5.02,.2,-.72,.3,.022,.03)
      missiles(kit,{x:7.5,y:-.42,z:2.35,l:4.08,r:.115,f:[[.95,.35,.14],[1.7,.55,.3],[3.6,.35,.26]],up:.1,blunt:.25});for(const [x,z,up] of [[9.3,3.35,.06],[10.15,4.35,.02]])missiles(kit,{x,y:-.32,z,l:2.9,r:.085,f:[[.32,.16,.11],[2.35,.4,.17]],up,nose:'#4b5052',blunt:.6})
      lamps(kit,[12.1,-.02,5.66],[16.05,.02,0])
    },draw:coat([[-1,2.72,'#8b9493'],[14,17,'#5c6a55',2.45]])
  },
  su25:{
    L:15.53,span:14.36,seed:405,around:56,square:2.35,round:.05,tailRound:.1,scale:110,low:-1.5,high:3.4,paint:{top:['#7f7553','#4f5d3b'],pattern:'bands',under:'#9fb3bb',limit:-.32,frame:'#59623f',cowl:'#6f7450'},
    body:[[.8,.17,.13,-.22],[.95,.28,.24,-.21],[1.5,.44,.42,-.13],[2.4,.56,.61,-.03],[3.4,.61,.73,.03],[5,.65,.82,.08],[7,.65,.84,.1],[9,.58,.74,.13],[11,.45,.58,.17],[13,.32,.4,.2],[14.6,.2,.23,.22],[15.3,.12,.13,.22],[15.51,.03,.03,.22]],
    holes:[[2.96,4.12,.35,2.2,-.31,.31]],wing:wing25s,tail:tail25s,
    fins:[{round:.12,start:.05,s:[[.55,10.6,4.2,0,.03],[.9,12.05,2.95,0,.07],[3.0,13.6,1.62,0,.08]]}],
    plan:both(plan(wing25s,[1.6,2.6,3.56,4.6,5.7,6.7],[.14,.6],[[1.55,3.5,.72],[3.6,5.1,.72],[5.2,6.9,.74]]),plan(tail25s,[.7,1.5],[.3],[[.3,2.2,.66]])),
    profile:{cuts:[[[14.1,.8],[14.72,2.9]],[[1.75,.35],[1.75,-.6]],[[14,1.75],[14.4,1.75]]],lines:seams([2.6,4.4,5.2,10.8,11.7,12.6,13.6,14.5],1,-.8,[1.8,5,-.2],[10.8,15,.2],[12.6,15,1.35],[13.2,15.1,2.3])},
    signs:{kind:'redRim',wing:[5.1,.45,.42],body:[13.5,1.55,.38],letters:[letter('29',2.32,.02,.5,'#b3271f')]},
    extra(kit){
      const {rod}=kit,{black,glass}=kit.materials,skin=colour(kit,'cowl'),under=colour(kit,'under'),bombs=colour(kit,'bomb')
      probe(kit,0,1.0,-.02,-.12,.02);probe(kit,.12,1.0,-.02,.12,.02);turned(kit,[[.79,.001],[.8,.1],[.9,.13]],{y:-.22,material:glass,sides:20})
      cockpit(kit,{a:2.97,b:4.11,w:.31,sill:.62,ends:[.72,.8],floor:-.08,seat:[3.7,.13],glass:{square:2.5,s:[[2.55,.2,.03,.58],[2.95,.32,.36,.6],[3.3,.35,.48,.6],[3.8,.35,.49,.62],[4.2,.33,.44,.63]],bars:[.25,.75],hoops:[1,2,4]}})
      kit.skin(...kit.rings([[4.17,.33,.44,.63],[4.7,.31,.38,.66],[5.8,.25,.22,.75],[7.4,.1,.05,.88]],{around:28,square:2.4,fine:3}),true)
      // Engines at the sides of the armoured body
      ducts(kit,[[4.55,.36,.5,-.05,2.8],[5.3,.42,.55,-.03,2.7],[7.5,.47,.56,0,2.5],[9.4,.42,.46,-.02],[10.6,.31,.32,-.05]],{z:.98,to:.86,rake:-.28,fade:1.2})
      for(const s of [1,-1]){
        turned(kit,[[10.5,.32],[10.78,.29],[10.77,.265],[10.2,.26],[10.19,.001]],{y:-.05,z:s*.86,material:colour(kit,'crank'),sides:28})
        // The pods at the tips open as brakes
        kit.skin(...kit.rings([[7.5,.03,.05,.22],[7.8,.12,.14,.22],[8.5,.158,.19,.22],[9.6,.155,.18,.22],[10.2,.06,.08,.22]],{z:s*7.01,around:20,fine:3}),true);rod([8.6,.22,s*7.18],[10,.22,s*7.16],.008,black,4)
        for(const [i,z] of [1.95,2.95,3.95,4.95].entries()){
          const x=6.55+i*.38,up=lerp(.5,.3,i/3);strut(kit,[x+1,.02,s*z],[x+1.05,up,s*z],1.4,.09,skin,1.7)
          if(i%2)bomb(kit,{x:x-.1,y:-.2,z:s*z,l:2.1,r:.165,bands:false})
          else{turned(kit,[[x-.3,.17],[x-.33,.19],[x-.2,.205],[x+1.7,.205],[x+2.2,.13],[x+2.21,.001]],{y:-.22,z:s*z,material:bombs,sides:24});turned(kit,[[x-.3,.17],[x-.29,.001]],{y:-.22,z:s*z,material:black,sides:20});for(let k=0;k<12;k++){const q=k/12*TAU,p=[-.22+Math.cos(q)*.125,s*z+Math.sin(q)*.125];rod([x-.32,...p],[x-.28,...p],.03,colour(kit,'crank'),8);if(!(k%3))kit.muzzles.push({at:kit.at(x-.33,...p),way:[1,0,0],cal:.08,kind:'rocket'})}}
        }
      }
      missiles(kit,{x:7.35,y:-.02,z:5.85,l:2.09,r:.06,f:[[.18,.16,.09],[1.7,.36,.14]],up:.25})
      for(const z of [-.24,-.33])gun(kit,1.72,-.53,z,1,.022,.03);ball(kit,2.6,-.55,-.28,[.75,.09,.13],skin,-.05);rod([5.4,.95,0],[5.6,1.35,0],.012,under,6);for(const s of [1,-1])for(const z of [.02,.09])box(kit,12.0,.66-z,s*(.2+z),[.7,.04,.05],black)
      lamps(kit,[8.4,.24,7.17],[15.17,2.75,0])
    },draw:coat([[13.4,15.4,'#5f6d49',2.72]])
  },
  su27:{
    L:21.9,span:14.7,seed:406,around:60,square:2.1,round:.1,tailRound:.1,scale:85,low:-1.9,high:3.9,paint:{top:['#93acba','#7391a4'],pattern:'bands',under:'#a9bec8',limit:-.35,frame:'#5f7480',cowl:'#8aa3b1'},
    body:[[.55,.03,.03,-.36],[.9,.17,.17,-.35],[1.7,.38,.39,-.29],[2.8,.55,.57,-.18],[4,.64,.7,-.05],[5.2,.67,.77,.05],[6.5,.7,.8,.14],[8,.8,.72,.22],[10,.88,.55,.22],[13,.86,.44,.17],[16,.72,.36,.1],[18.4,.5,.3,.06],[20,.27,.25,.06],[21.5,.2,.2,.06],[21.88,.06,.06,.06]],
    holes:[[5.02,6.32,.4,2.4,-.36,.36]],wing:wing27,tail:tail27,fins:[],
    plan:both(plan(wing27,[2.35,3.6,4.9,6.1],[.12,.68],[[2.4,5.0,.76],[2.4,6.9,.09]]),plan(tail27,[2.9,3.9],[.5],[])),
    profile:{cuts:[[[19.15,.9],[19.75,2.6]],[[2.95,.5],[2.95,-.75]],[[20.4,.35],[20.4,-.2]]],lines:seams([3.9,4.6,6.6,7.6,8.6,19.2],1.1,-.8,[3.1,9,-.2],[16.6,20,1.05],[17.8,20.2,2.2])},
    signs:{kind:'redRim',wing:[4.7,.5,.62],body:[18.7,1.7,.5],letters:[letter('21',4.05,-.1,.66,'#b3271f')]},
    extra(kit){
      const {black,glass}=kit.materials,skin=colour(kit,'cowl')
      probe(kit,0,.7,-.36,0,.028)
      cockpit(kit,{a:5.03,b:6.31,w:.36,sill:.7,ends:[.78,.9],floor:-.0,seat:[5.85,.2],glass:{square:2.15,s:[[4.38,.2,.03,.62],[4.85,.38,.34,.64],[5.35,.43,.56,.65],[5.9,.44,.6,.68],[6.45,.39,.48,.73],[7.2,.23,.24,.82],[7.8,.03,.03,.91]],bars:[],hoops:[1,4]}})
      ball(kit,4.42,.68,0,[.13,.12,.12],glass);ball(kit,4.5,.65,0,[.14,.11,.13],skin)
      ducts(kit,[[8.25,.46,.55,-.62,6],[10,.49,.6,-.6,5],[12.5,.58,.64,-.45,3],[15.5,.64,.64,-.27,2.1],[18.6,.62,.62,-.2]],{z:1.32,to:1.2,rake:.55,fade:2})
      for(const s of [1,-1]){
        burner(kit,{x:18.58,y:-.2,z:s*1.2,r:.6,l:1.25,n:22,shut:.78});kit.skin(...tube(kit,[[14.2,.2,.12,.08],[15.6,.34,.24,-.02],[18,.3,.22,-.1],[19.9,.12,.1,-.13]],{z:1.95,side:s,around:20,close:true}),true)
        box(kit,14.6,.0,s*7.24,[2.6,.08,.1],skin)
      }
      fin(kit,[[.0,14.9,4.35,0,.03],[.4,15.6,3.7,0,.045],[3.4,18.75,1.55,0,.04]],{z:2.0});fin(kit,[[-1.35,17.3,1.25],[-.1,16.1,2.8]],{z:1.95})
      box(kit,7.0,.27,.84,[.45,.07,.06],black);gun(kit,6.78,.27,.84,.3,.022,.03)
      if(kit.form===sovietJets.su33){
        lamps(kit,[16,0,7.29],[21.12,.12,0])
        return
      }
      missiles(kit,{x:13.3,y:0,z:7.26,l:2.9,r:.08,f:[],nose:'#4b5052',blunt:.6})
      missiles(kit,{x:9.9,y:-.55,z:3.2,l:4.08,r:.115,f:[[.95,.35,.14],[1.7,.55,.3],[3.6,.35,.26]],up:.1,blunt:.25});missiles(kit,{x:12.3,y:-.3,z:5.6,l:2.9,r:.085,f:[[.32,.16,.11],[2.35,.4,.17]],up:.06,nose:'#4b5052',blunt:.6})
      missiles(kit,{x:10.2,y:-1.42,z:1.28,l:4.7,r:.13,f:[[.95,.35,.14],[1.7,.55,.3],[4.2,.35,.26]],up:-1.0,blunt:.25})
      lamps(kit,[16,.0,7.29],[21.85,.12,0])
    },draw:coat([[-1,2.82,'#d6d9d3'],[18,21,'#d6d9d3',3.0]])
  }
}

// Carrier airframes. The wheel contacts share one plane for parking on the deck.
function deckGear(kit,nose,main,track,base,r,twin=false){
  const metal=colour(kit,'metal')
  for(const s of [-1,1]){
    kit.rod([main-.38,-.16,s*track*.78],[main,base+r,s*track],r*.2,metal,10)
    kit.rod([main+1,-.15,s*track*.89],[main-.12,base+r+.38,s*track*.95],r*.095,metal,8)
    wheel(kit,main,base+r,s*track,r,r*.49)
    if(twin)wheel(kit,nose,base+.71*r,s*r*.23,.71*r,.39*r)
  }
  kit.rod([nose+.25,-.25,0],[nose,base+.71*r,0],.18*r,metal,10)
  if(!twin)wheel(kit,nose,base+.71*r,0,.71*r,.41*r)
}

const flanker=sovietJets.su27
sovietJets.su33={
  ...flanker,L:21.19,seed:411,low:-2.7,
  paint:{...flanker.paint,top:['#86a9bc','#567996','#bbcbd1'],under:'#bdccd1'},
  body:[...flanker.body.slice(0,-2),[20.76,.18,.17,.06],[21.19,.035,.04,.06]],
  wing:[...wing27.slice(0,-1),[7.35,14.45,2.1,0,.045]],tail:[...tail27.slice(0,-1),[4.94,19.65,1.49,-.15,.04]],
  signs:{...flanker.signs,letters:[letter('67',4.05,-.1,.66,'#c3372c')]},
  extra(kit){
    flanker.extra(kit)
    // Forward canards, wing-fold hinges, short tail sting and arresting hook.
    for(const s of [-1,1]){
      kit.skin(...kit.blade([[.73,6.81,2.64,.26,.055],[1.3,7.27,2.1,.29,.055],[3.22,8.77,.84,.49,.055]],{round:.09,side:s}),false,true)
      kit.rod([11.7,.22,s*3.71],[15.75,.2,s*3.71],.04,colour(kit,'metal'),8)
    }
    kit.rod([17.57,-.23,0],[20.7,-.81,0],.067,kit.materials.steel,10)
    kit.rod([20.7,-.81,0],[20.48,-.93,0],.078,kit.materials.steel,10)
    deckGear(kit,5.67,13.1,2.19,-2.36,.5,true)
  }
}

const wing38=[[0,6.02,4.76,.52,.06],[1.02,6.57,3.98,.49,.065],[3.66,9.01,1.39,-.06,.07]]
sovietJets.yak38={
  L:15.5,span:7.32,seed:412,around:48,scale:120,round:.12,tailRound:.13,low:-2.05,high:3.18,
  paint:{top:['#475f75'],frame:'#3f5264',cowl:'#435a70',under:'#6b918a',limit:-.27},
  body:[[.75,.04,.04,-.2],[1.36,.28,.31,-.15],[2.5,.51,.51,0],[3.27,.53,.61,.03],[4.58,.65,.82,.08],[6.68,.7,.86,.06],[9.54,.71,.83,.03],[10.78,.6,.74,.08],[11.27,.45,.53,.22],[12.72,.29,.35,.34],[14.82,.11,.14,.41],[15.49,.018,.03,.45]],
  holes:[[2.83,4.06,.37,1.6,-.32,.32]],wing:wing38,tail:[[.14,12.11,2.84,.17,.08],[.48,12.31,2.59,.18,.08],[2.56,14.22,.93,.29,.085]],
  fins:[{round:.12,s:[[.33,10.81,4.67,0,.045],[.98,11.98,3.37,0,.05],[3.05,13.94,1.11,0,.062]]}],
  signs:{kind:'redRim',wing:[2.43,.57,.45],body:[13.8,1.62,.45],letters:[letter('36',2.55,-.03,.42)]},
  plan:plan(wing38,[1.15,1.95,2.58],[.18,.66],[[1.05,3.51,.77]]),
  profile:{lines:rings([2.11,4.35,5.41,6.6,8.11,9.54,10.43,11.24],.93,-.9),cuts:[[[14.15,.56],[14.65,2.97]]]},
  extra(kit){
    probe(kit,0,.85,-.2)
    cockpit(kit,{a:2.84,b:4.05,w:.32,sill:.46,ends:[.54,.82],floor:-.24,seat:[3.65,-.07],glass:{s:[[2.43,.15,.02,.46],[3.14,.36,.53,.48],[3.72,.37,.61,.51],[4.52,.23,.17,.75]],bars:[.31],frame:.024}})
    ducts(kit,[[4.23,.33,.51,.11,2.5],[4.87,.39,.61,.03,2.7],[6.44,.41,.69,0,2.6],[8.65,.43,.63,-.04,2.5],[10.3,.35,.41,-.09,2]],{z:.71,to:.49,rake:.17})
    // Two vertical lift engines under a common dorsal door, paired swivelling outlets aft.
    for(const x of [5.06,5.99]){
      box(kit,x,.902,0,[.84,.049,.65],colour(kit,'cowl'))
      box(kit,x,-.796,0,[.73,.038,.52],kit.materials.dark)
      for(let j=0;j<6;j++)box(kit,x-.3+j*.12,-.824,0,[.081,.02,.53],colour(kit,'metal'),.22)
    }
    for(const s of [-1,1]){
      ball(kit,10.32,-.17,s*.68,[.59,.39,.36],colour(kit,'crank'))
      turned(kit,[[10.36,.33],[10.91,.37],[11.24,.35],[11.23,.31],[10.65,.28]],{y:-.18,z:s*.78,material:colour(kit,'crank')})
      ball(kit,11.04,-.18,s*.78,[.045,.307,.307],kit.materials.black)
    }
    deckGear(kit,3.32,8.61,1.27,-1.92,.34)
    lamps(kit,[9.49,-.05,3.65],[15.43,.42,0])
  },draw:coat([[-1,1.57,'#c3c6c7']])
}
