import * as T from 'three'
import {airman,airscrew,ball,board,bomb,box,canopy,colour,exhausts,flexible,gills,gunTurret,lamps,lining,radial,sheet,strut,tub,turned,wheel,wires} from '../../navalPlaneParts.js'
import {sign} from '../../planeModel.js'
import {both,cockpit,letter,on,plan,rings} from './jets.js'

// Soviet ground attack aircraft and bombers for the register, see src/planes/more/index.js.
const lerp=(a,b,k)=>a+(b-a)*k,dark='#10181b'
/** Rows of a body, [x, top, bottom, half width, square], of a wing, [z, front edge, rear edge, height, thickness], and of a fin, [y, front edge, rear edge, thickness], in the shape of the forms. */
const hull=rows=>rows.map(([x,t,b,w,...q])=>[x,w,(t-b)/2,(t+b)/2,...q]),leaf=rows=>rows.map(([z,a,b,...q])=>[z,a,b-a,...q]),fin=rows=>rows.map(([y,a,b,t=.08])=>[y,a,b-a,0,t])
const span=(from,to,step)=>Array.from({length:Math.floor((to-from)/step)+1},(_,i)=>from+i*step)
/** Lines of a wing and its tail with the cloth on the parts that move. */
const sheets=(wing,tail,from,step,flaps,rudder)=>{const all=both(plan(wing,span(from,flaps.at(-1)[1],step),[.15,.5],flaps),plan(tail,span(.45,rudder[1],.6),[.25],[rudder])),bands=(rows,[a,b,k])=>[[on(rows,a,k)[0],on(rows,a,.98)[0],a],[on(rows,b,k)[0],on(rows,b,.98)[0],b],Math.round((b-a)*3.5)];return {...all,ribs:[bands(wing,flaps.at(-1)),bands(tail,rudder)]}}
/** The star on a fin, and those under the wings that were in use during the war. */
const starred=(kind,x,y,r)=>(c,{X,Y,scale})=>sign(c,kind,X(x),Y(y),r*scale,true)
const below=(kind,wing,z,r)=>s=>{for(const q of [1,-1])sign(s.below,kind,s.X(on(wing,z,.45)[0]),s.Z(q*z),r*s.scale,false)}
/** Panes of glass in the skin: the corners [x, y or z] of each on the sheets given. */
const panes=(s,sheets,put,list)=>{for(const c of sheets){c.fillStyle=dark;c.strokeStyle='rgba(190,205,200,.75)';c.lineWidth=s.scale*.03;for(const p of list){c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](s.X(x),put(y)));c.closePath();c.fill();c.stroke()}}}
const rust=kit=>kit.pipe??=kit.plain('#5a4336',{metalness:.45,roughness:.55})
const muzzle=(kit,x,y,z,way,cal,kind='mg')=>kit.muzzles.push({at:kit.at(x,y,z),way,cal,kind})
/** A gun that fires forward: muzzle at x, skin at to. */
function gun(kit,x,to,y,z,cal=.0077){const r=cal>.02?.03:cal>.01?.022:.015;kit.rod([x,y,z],[to+.2,y,z],r,kit.materials.steel,12);kit.rod([lerp(to,x,.45),y,z],[to+.2,y,z],r*1.7,kit.materials.black,12);muzzle(kit,x-.02,y,z,[1,0,0],cal,cal>.015?'burst':'mg')}
/** A box that takes in air: rows as of a body, with bars in its mouth. */
function scoop(kit,z,rows,bars=0,square=3.4){
  const [x,t,b,w]=rows[0];kit.skin(...kit.rings(hull(rows),{z,square,around:28,fine:4}),true);box(kit,x-.004,(t+b)/2,z,[.012,(t-b)*.8,w*1.72],kit.materials.black)
  for(let i=1;i<bars;i++)box(kit,x-.012,(t+b)/2,z+w*(i/bars*2-1)*.86,[.01,(t-b)*.78,.012],colour(kit,'metal'))
}
/** A turned fairing behind a cockpit. */
const fairing=(kit,s,square=2.2)=>kit.skin(...kit.rings(s,{square,around:28,fine:5}),true)
/** Tail wheel with its leg, pitot tube on the wing, lamps, and mast with wires. */
function rest(kit,{tail:[tx,ty,r],pitot:[px,py,pz],lamp,end,mast:[mx,my,top],to}){
  const {rod}=kit,m=colour(kit,'metal');wheel(kit,tx,ty,0,r,r*.8);strut(kit,[tx-.2,ty+r*2,0],[tx,ty,0],.11,.07,m)
  rod([px+.4,py,pz],[px-.45,py,pz],.017,m);lamps(kit,lamp,end);strut(kit,[mx,my,0],[mx+.05,top,0],.1,.035,kit.materials.frame,.05);wires(kit,...to.map(q=>[[mx+.05,top-.02,0],q]))
}
/** The two radial engines: cowling from x with radius r and length long, then the rows [x, half width, half height, height] of the nacelle. */
function power(kit,{x,y,z,r,long,tail,prop,cone,shape}){
  const {rod}=kit
  for(const s of [z,-z]){
    kit.skin(...kit.rings([[x+.02,r*.82,r*.82,y],[x+.1,r*.93,r*.93,y],[x+.3,r,r,y],[x+long,r,r,y],[x+long+.05,r*.9,r*.9,y],...tail],{z:s,around:36,close:'tail',fine:4}),true)
    radial(kit,{x:x+.02,y,z:s,r:r*.74,rows:2,cylinders:7,lip:.05,nose:.2,shaft:.05});gills(kit,{x:x+long+.02,y,z:s,r:[r+.002,r+.002],long:.2,open:.05,n:18})
    airscrew(kit,{x:x-.08,y,z:s,r:prop,spinner:cone,shape,back:.06});scoop(kit,s,[[x+.3,y+r+.13,y+r-.12,.13],[x+.5,y+r+.14,y+r-.14,.15],[x+long+.2,y+r+.04,y+r-.2,.1]],2)
    for(const q of [1,-1]){rod([x+long-.1,y-r*.5,s+q*r*.84],[x+long+.5,y-r*.53,s+q*r*.88],.06,rust(kit),12);rod([x+long+.49,y-r*.53,s+q*r*.88],[x+long+.51,y-r*.53,s+q*r*.88],.047,kit.materials.black,12)}
  }
}
/** A gunner's weapon that looks out aft. */
function aft(kit,x,y,rise,long,cal){const c=Math.cos(rise),s=Math.sin(rise);kit.rod([x,y,0],[x+.45*c,y+.45*s,0],.045,kit.materials.black,12);kit.rod([x,y,0],[x+long*c,y+long*s,0],cal>.01?.021:.014,kit.materials.steel,10);muzzle(kit,x+long*c,y+long*s,0,[-c,s,0],cal)}

const wingIl2=leaf([[0,2.72,6.35,-.32,.15],[.75,2.76,6.15,-.31,.16],[1.2,2.8,5.98,-.29,.165],[2.1,2.92,5.78,-.22,.165],[4.1,3.08,5.35,-.07,.15],[6.3,3.27,4.92,.08,.12],[7.3,3.45,4.5,.15,.1]]),tailIl2=leaf([[0,9,11.55,.22,.08],[.42,9.17,11.42,.22,.09],[1.5,9.65,11.2,.22,.085],[2.2,9.95,11.05,.22,.08],[2.63,10.1,10.85,.22,.08]])
const wingPe2=leaf([[0,3.48,6.95,-.22,.12],[.6,3.49,6.85,-.22,.125],[1,3.5,6.68,-.22,.14],[3.1,3.58,6.66,-.17,.145],[8,4.57,5.76,.29,.105],[8.565,4.65,5.64,.34,.1]]),tailPe2=leaf([[0,10.3,12.22,.42,.08],[2.52,10.86,11.95,.68,.08]])
const wingTu2=leaf([[0,3.02,6.75,-.14,.12],[.7,3.04,6.55,-.14,.13],[1.1,3.05,6.42,-.14,.145],[3.3,3.15,6.22,-.12,.145],[8.7,4.2,5.6,.4,.105],[9.43,4.3,5.46,.47,.1]]),tailTu2=leaf([[0,11.35,13.35,.42,.08],[2.72,11.95,13.2,.6,.08]])
const wingSb=leaf([[0,2.25,6.7,.25,.09],[.5,2.25,6.55,.25,.095],[.75,2.25,6.2,.25,.12],[1.15,2.26,5.93,.26,.15],[3.1,2.3,5.66,.32,.16],[9.7,3.3,4.98,.88,.1],[10.165,3.42,4.8,.92,.09]]),tailSb=leaf([[0,9.2,11.5,.52,.07],[.25,9.35,11.72,.52,.07],[1.2,9.85,12,.52,.07],[2,10.28,11.85,.52,.07],[2.66,10.6,11.45,.52,.07]])
const wingIl4=leaf([[0,3.85,8.65,-.6,.11],[.65,3.86,8.55,-.6,.115],[.95,3.87,8.2,-.6,.135],[1.45,3.88,7.92,-.6,.155],[3.2,3.95,7.6,-.55,.155],[9.9,4.53,6.4,-.03,.11],[10.72,4.7,6.05,.03,.1]]),tailIl4=leaf([[0,11.75,14.7,-.22,.07],[.6,11.95,14.65,-.22,.075],[2,12.6,14.5,-.22,.075],[3,13.02,14.28,-.22,.075],[3.45,13.2,14.05,-.22,.075]])
const upPo2=leaf([[0,.95,2.58,1.3,.09],[.4,.92,2.58,1.3,.09],[5,.92,2.58,1.45,.09],[5.7,.95,2.5,1.47,.085]]),lowPo2=leaf([[.25,1.72,3.38,-.42,.09],[4.7,1.72,3.38,-.27,.09],[5.327,1.75,3.3,-.25,.085]]),tailPo2=leaf([[0,6.15,7.6,.2,.06],[.3,6.2,7.65,.2,.06],[1.35,6.5,7.62,.2,.06],[1.75,6.75,7.4,.2,.06]])

const war={under:'#8eaebd',pattern:'bands',spinner:'#2c342a'}
export const sovietBombers={
  il2:{
    L:11.65,span:14.6,square:2.2,around:64,open:true,seed:511,round:1,tailRound:.55,scale:125,low:-1.3,high:2.4,paint:{...war,top:['#5a6538','#37392e'],limit:-.3,rise:.25,frame:'#4a5531',cowl:'#4a5531'},
    body:hull([[.66,.35,-.37,.33],[1,.48,-.47,.42],[1.5,.58,-.57,.5],[2,.65,-.63,.54],[2.4,.71,-.66,.56],[3,.77,-.68,.58],[3.6,.8,-.68,.58],[5,.77,-.62,.57],[6,.74,-.54,.55],[7,.72,-.48,.52],[8,.68,-.42,.47],[9,.62,-.3,.4],[10,.5,-.13,.29],[11,.36,.06,.15],[11.5,.3,.15,.05]]),
    holes:[[3.62,5.62,.5,2,-.35,.35]],wing:wingIl2,tail:tailIl2,fins:[{round:.4,s:fin([[.2,8.8,11.6,.05],[.65,9.08,11.5,.08],[1.2,9.5,11.35],[1.7,9.8,11.18],[2.15,10.05,10.98]])}],
    plan:sheets(wingIl2,tailIl2,1.2,.75,[[.95,4.1,.8],[4.2,6.6,.76]],[.35,2.35,.55]),
    profile:{cuts:[[[10.52,2.1],[10.55,.55],[11.5,.5]],[[3.4,.8],[3.4,-.68]],[[.75,.16],[3.35,.24]],[[5.75,.72],[5.75,-.55]]],lines:[...rings([1.3,2,2.7],.7,-.65),...rings([6.5,7.3,8.1,8.9,9.7],.75,-.5),[[5.8,.25],[11.3,.24]]],ribs:[[[10.56,11.5,.6],[10.54,11.15,2],6]]},soot:[[2.3,.08,2.6,.24,.17]],
    signs:{kind:'redRim',body:[7.3,.14,.4],letters:[letter('18',6.25,.16,.55,'#e8e6df')],tail:starred('redRim',10.3,1.25,.38)},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,skin=colour(kit,'cowl'),under=colour(kit,'under')
      airscrew(kit,{x:.64,r:1.7,shape:[.08,.18,.13],spinner:[.345,.64,1.25],back:.03});exhausts(kit,{x:1.32,y:.11,z:.47,step:.21,n:6,long:.2,r:.045,out:.1})
      cockpit(kit,{a:3.63,b:4.75,w:.35,sill:.6,ends:[.68,1.02],floor:-.35,seat:[4.3,.05],glass:{square:3,bars:[.18,.36,.64,.82],s:[[3.48,.29,.05,.76],[3.84,.35,.62,.62],[4.4,.37,.64,.61],[4.72,.37,.63,.61],[5.12,.37,.52,.61]]}})
      // The gunner behind the armour, his ring open aft
      tub(kit,[4.77,5.6,.35,.6,-.3]);airman(kit,{x:5.12,y:.0,way:-1,seat:false});flexible(kit,{x:5.4,y:.9,guns:1,rise:.16,long:1.15,cal:.0127,ring:.3});box(kit,4.74,.6,0,[.03,.95,.62],colour(kit,'crank'))
      // Air for the radiator over the engine, oil cooler in its armoured box
      scoop(kit,0,[[2.33,.83,.6,.25],[2.6,.85,.55,.28],[3.2,.83,.55,.26],[3.5,.76,.6,.18]],3);scoop(kit,0,[[3.08,-.45,-.83,.36],[3.25,-.42,-.88,.39],[4.3,-.4,-.84,.37],[4.8,-.42,-.74,.32]],7)
      for(const s of [1,-1]){
        kit.skin(...kit.rings([[2.55,.05,.05,-.36],[2.65,.19,.19,-.37],[2.9,.29,.32,-.4],[3.4,.32,.38,-.43],[4.1,.3,.34,-.4],[4.7,.17,.2,-.33],[5.1,.03,.04,-.28]],{z:s*1.83,around:32,fine:4}),true);wheel(kit,4.05,-.57,s*1.83,.36,.24)
        for(const o of [.21,-.21])sheet(kit,[[3.2,-.72,s*1.83+o],[4.35,-.66,s*1.83+o],[4.35,-.45,s*1.83+o*1.3],[3.2,-.45,s*1.83+o*1.3]],.02,under)
        gun(kit,2.15,2.95,-.2,s*2.42,.023);gun(kit,2.72,2.97,-.18,s*2.72)
        // Rockets RS-82 on their rails
        for(const z of [3.3,3.62]){box(kit,3.75,-.33,s*z,[.95,.12,.03],skin);turned(kit,[[3.2,.001],[3.3,.03],[3.38,.041],[3.85,.041],[3.87,.03],[4.05,.03]],{y:-.42,z:s*z,material:colour(kit,'bomb'),sides:14});for(const q of [.8,-.8])sheet(kit,[[3.88,-.42,s*z],[4.06,-.42,s*z],[4.06,-.42+.1*Math.cos(q),s*z+.1*Math.sin(q)],[3.95,-.42+.1*Math.cos(q),s*z+.1*Math.sin(q)]],.006,skin)}
      }
      rod([3.05,.86,0],[3.05,.98,0],.012,black);rest(kit,{tail:[11.22,-.17,.17],pitot:[3.25,.05,6.1],lamp:[3.75,.15,7.24],end:[11.62,.24,0],mast:[5.95,.72,1.6],to:[[10.3,2.1,0]]})
    },draw(s){lining(s);below('redRim',wingIl2,5.3,.62)(s)}
  },
  pe2:{
    L:12.66,span:17.13,square:2.2,around:64,open:true,seed:523,round:.75,tailRound:.05,scale:105,low:-1.3,high:2,paint:{...war,top:['#4f5c36','#2e322b'],limit:-.12,rise:.12,frame:'#465230',cowl:'#465230'},
    body:hull([[.02,.13,.07,.03],[.08,.22,-.04,.11],[.25,.33,-.12,.21],[.5,.42,-.2,.3],[1,.62,-.36,.43],[1.4,.76,-.47,.5],[1.8,.87,-.55,.55],[2.3,.9,-.61,.57],[3.5,.92,-.62,.58],[4.5,.91,-.6,.57],[5.5,.88,-.56,.55],[7,.82,-.45,.48],[8,.76,-.36,.42],[9,.7,-.28,.36],[10,.62,-.2,.28],[11,.5,-.08,.2],[12,.37,.07,.1],[12.6,.26,.17,.03]]),
    holes:[[1.72,3.38,.58,2,-.41,.41]],wing:wingPe2,tail:tailPe2,fins:[{z:2.52,round:.5,start:.35,s:fin([[.2,10.66,12.03,.07],[.72,10.62,12.06],[1.15,10.72,11.98],[1.62,10.95,11.85,.07]])}],
    plan:sheets(wingPe2,tailPe2,1.1,.8,[[.75,1.95,.8],[3.05,5,.8],[5.1,8.05,.76]],[.25,2.4,.55]),
    profile:{cuts:[[[11.37,1.6],[11.37,-.1]],[[1.75,-.55],[1.75,.6]],[[3.5,.9],[3.5,-.6]],[[6.9,.8],[6.9,-.45]]],lines:[...rings([2.6,4.3,5.1,6,7.7,8.5,9.3,10.1,10.9],.9,-.6),[[1.8,.3],[12.3,.24]],[[.3,.1],[1.7,.15]]]},
    windows:[{x:6.2,y:.32,w:.26,h:.26,round:1}],
    signs:{kind:'redRim',body:[8.55,.22,.37],letters:[letter('7',7.4,.24,.62,'#e8e6df')],tail:starred('redRim',11.35,.78,.4)},
    extra(kit){
      const {rod}=kit,{black}=kit.materials
      cockpit(kit,{a:1.75,b:3.36,w:.4,sill:.66,ends:[.7,.75],floor:-.3,seat:[2.38,.1],glass:{square:2.7,bars:[.16,.36,.64,.84],s:[[1.42,.12,.03,.76],[1.84,.39,.43,.68],[2.1,.43,.51,.66],[2.75,.44,.54,.66],[3.1,.44,.52,.66],[3.42,.42,.46,.66]]}})
      airman(kit,{x:2.92,y:.08,way:-1,seat:false});fairing(kit,[[3.4,.41,.36,.67],[3.7,.33,.3,.7],[4.2,.15,.18,.76],[4.6,.02,.04,.86]]);aft(kit,3.3,1.05,.12,1.05,.0127)
      for(const s of [1,-1])gun(kit,.04,.32,.2,s*.18,s>0?.0127:.0077)
      // Gunner under the body
      kit.skin(...kit.rings([[6.85,.05,.05,-.42],[7,.2,.16,-.41],[7.4,.24,.2,-.4],[7.7,.2,.17,-.38],[7.85,.08,.08,-.36]],{around:24,fine:3}),true);aft(kit,7.72,-.46,-.12,.75,.0127)
      for(const z of [2.47,-2.47]){
        kit.skin(...kit.rings(hull([[1.6,.12,-.38,.25],[1.85,.21,-.5,.35],[2.2,.29,-.78,.44],[2.6,.33,-.93,.48],[3.5,.35,-.97,.5],[4.5,.32,-.98,.48],[5.5,.2,-.95,.42],[6.3,.03,-.85,.29],[6.95,-.28,-.55,.05]]),{z,square:2.3,around:36,fine:4}),true)
        airscrew(kit,{x:1.58,y:-.13,z,r:1.5,shape:[.08,.19,.14],spinner:[.255,.52,1.1],back:.04});scoop(kit,z,[[1.84,-.42,-.85,.3],[2.05,-.4,-.92,.34],[2.8,-.5,-.95,.36],[3.4,-.6,-.93,.3]],7)
        for(const o of [1,-1]){sheet(kit,[[1.98,-.02,z+o*.46],[3.45,.12,z+o*.52],[3.45,.12,z+o*.6],[1.98,-.02,z+o*.56]],.1,colour(kit,'cowl'));for(let i=0;i<6;i++)rod([2.1+i*.23,-.05+i*.022,z+o*.46],[2.24+i*.23,-.08+i*.022,z+o*.56],.04,rust(kit),10)}
        wheel(kit,5.7,-.72,z,.34,.24);for(const o of [.17,-.17])sheet(kit,[[4.6,-.95,z+o],[6.1,-.86,z+o],[6.1,-.75,z+o*1.3],[4.6,-.8,z+o*1.3]],.02,colour(kit,'under'))
      }
      // Mouths of the water coolers in the front of the wing
      for(const s of [1,-1])for(const z of [1.2,3.6]){const [x]=on(wingPe2,z,0);box(kit,x+.03,z>3?-.12:-.21,s*z,[.1,.13,.5],black)}
      rest(kit,{tail:[10.3,-.34,.16],pitot:[4.4,.23,7.3],lamp:[5,.34,8.5],end:[12.64,.22,0],mast:[3.55,.95,1.9],to:[[11.3,1.6,2.52],[11.3,1.6,-2.52]]})
    },draw(s){
      lining(s);below('redRim',wingPe2,6.1,.72)(s);const {below:b,top,left,right,X,Z,Y,scale}=s
      panes(s,[b],Z,span(.32,1.3,.3).flatMap(x=>[-1,0,1].map(i=>{const w=(.13+x*.09);return [[x,(i-.46)*w],[x+.25,(i-.46)*w],[x+.25,(i+.46)*w],[x,(i+.46)*w]]})));panes(s,[left,right],Y,[[[.35,0],[.62,-.02],[.62,-.2],[.35,-.12]],[[.68,-.03],[1.05,-.08],[1.05,-.34],[.68,-.23]],[[1.11,-.1],[1.5,-.18],[1.5,-.46],[1.11,-.36]]])
      for(const q of [1,-1])for(const z of [1.35,3.6])for(let i=0;i<4;i++){top.fillStyle=dark;top.fillRect(X(4.05+i*.09),Z(q*z)-scale*.24,scale*.04,scale*.48)}
    }
  },
  tu2:{
    L:13.8,span:18.86,square:2.2,around:64,open:true,seed:541,round:.9,tailRound:.05,scale:98,low:-1.4,high:2.1,paint:{...war,top:['#56623a','#43392b'],limit:-.2,rise:.15,frame:'#4a5531',cowl:'#43392b'},
    body:hull([[.02,.05,-.07,.05],[.12,.15,-.19,.15],[.35,.26,-.31,.27],[.8,.42,-.46,.41],[1.4,.6,-.59,.52],[1.9,.74,-.67,.57],[2.6,.8,-.71,.6],[4.5,.82,-.73,.6],[6,.78,-.71,.58],[7.4,.72,-.63,.53],[8.5,.67,-.5,.46],[10,.6,-.29,.35],[11.5,.53,-.07,.23],[13,.42,.12,.1],[13.75,.34,.23,.02]]),
    holes:[[2,3.95,.5,2,-.41,.41],[6.05,7.15,.45,2,-.36,.36]],wing:wingTu2,tail:tailTu2,fins:[{z:2.72,round:.45,start:.3,s:fin([[.12,11.85,13.45,.07],[.6,11.72,13.6],[1.1,11.85,13.52],[1.7,12.15,13.3,.07]])}],
    plan:sheets(wingTu2,tailTu2,1.2,.85,[[.8,2.1,.8],[3.4,5.6,.8],[5.7,8.8,.76]],[.35,2.55,.58]),
    profile:{cuts:[[[12.75,1.7],[12.75,-.1]],[[1.95,-.66],[1.95,.65]],[[4.6,.8],[4.6,-.7]],[[8.2,.65],[8.2,-.5]]],lines:[...rings([2.7,3.6,5.3,6.1,7,7.7,8.9,9.7,10.5,11.3,12.1],.8,-.7),[[2,.3],[13.4,.3]],[[2,-.3],[8.2,-.25]]]},
    windows:[{x:7.75,y:.18,w:.3,h:.24}],
    signs:{kind:'redRim',body:[9.6,.17,.36],letters:[letter('12',8.72,.2,.5,'#e8e6df')],tail:starred('redRim',12.62,.8,.42)},
    extra(kit){
      cockpit(kit,{a:2.02,b:3.2,w:.4,sill:.6,ends:[.66,.8],floor:-.35,seat:[2.75,.06],glass:{square:2.8,bars:[.16,.36,.64,.84],s:[[1.68,.12,.03,.69],[2.1,.41,.5,.59],[2.4,.44,.58,.58],[3.1,.44,.59,.58],[3.55,.44,.55,.58],[3.95,.4,.44,.6]]}})
      tub(kit,[3.22,3.92,.4,.6,-.3]);airman(kit,{x:3.42,y:.05,way:-1,seat:false});fairing(kit,[[3.93,.39,.34,.6],[4.4,.3,.28,.64],[5,.12,.14,.7],[5.4,.02,.03,.8]]);aft(kit,3.75,1.0,.12,1.05,.0127)
      // Radio operator with his gun behind the wing, a second gun below
      tub(kit,[6.07,7.13,.34,.55,-.3]);airman(kit,{x:6.5,y:.02,way:-1,seat:false});aft(kit,6.85,.88,.12,1.15,.0127);canopy(kit,{square:2.4,bars:[.2,.5,.8],s:[[5.75,.05,.03,.76],[6.1,.35,.35,.56],[6.5,.37,.43,.55],[6.95,.35,.38,.55],[7.16,.32,.28,.55]]})
      kit.skin(...kit.rings([[7.75,.04,.04,-.55],[8,.2,.17,-.5],[8.5,.23,.2,-.43],[8.9,.17,.16,-.36],[9.05,.06,.06,-.33]],{around:24,fine:3}),true);aft(kit,8.9,-.42,-.14,.8,.0127)
      power(kit,{x:1.5,y:-.12,z:2.72,r:.65,long:1.1,prop:1.9,cone:[.26,.55,1.05],shape:[.07,.16,.12],tail:[[3,.56,.6,-.15],[4,.53,.63,-.25],[5,.46,.58,-.3],[6,.32,.4,-.32],[6.9,.05,.08,-.22]]})
      for(const s of [1,-1]){
        gun(kit,2.75,3.05,-.18,s*.86,.02);wheel(kit,5.55,-.56,s*2.72,.42,.26);for(const o of [.19,-.19])sheet(kit,[[4.2,-.88,s*2.72+o],[6,-.72,s*2.72+o],[6,-.5,s*2.72+o*1.3],[4.2,-.6,s*2.72+o*1.3]],.02,colour(kit,'under'))
        for(const z of [1.55,3.75]){const [x]=on(wingTu2,z,0);box(kit,x+.03,z>3?-.07:-.13,s*z,[.1,.13,.42],kit.materials.black)}
      }
      rest(kit,{tail:[11.7,-.22,.18],pitot:[4.05,.3,8],lamp:[4.8,.47,9.36],end:[13.78,.29,0],mast:[4.25,.9,1.85],to:[[12.65,1.68,2.72],[12.65,1.68,-2.72]]})
    },draw(s){
      lining(s);below('redRim',wingTu2,6.6,.75)(s);const {below:b,left,right,Z,Y}=s
      panes(s,[b],Z,span(.3,1.5,.32).flatMap(x=>[-1,0,1].map(i=>{const w=.13+x*.12;return [[x,(i-.46)*w],[x+.27,(i-.46)*w],[x+.27,(i+.46)*w],[x,(i+.46)*w]]})));panes(s,[left,right],Y,[[[.3,.12],[.62,.16],[.62,-.3],[.3,-.22]],[[.68,.17],[1.05,.2],[1.05,-.42],[.68,-.33]],[[1.11,.2],[1.5,.16],[1.6,-.5],[1.11,-.44]]])
    }
  },
  sb2:{
    L:12.27,span:20.33,square:2.15,around:64,open:true,seed:547,round:1,tailRound:.6,scale:92,low:-1.2,high:2.7,paint:{top:['#878f8c'],side:'#878f8c',under:'#8499a1',limit:-.35,frame:'#6f7773',spinner:'#878f8c',cowl:'#878f8c'},
    body:hull([[.85,.62,-.52,.54],[1.2,.67,-.56,.55],[2,.72,-.62,.55],[3.08,.8,-.66,.53],[3.3,1.03,-.66,.51],[3.8,1.05,-.66,.49],[5,.99,-.66,.48],[6,.91,-.63,.46],[7,.86,-.58,.43],[8,.8,-.5,.38],[9,.73,-.36,.31],[10,.68,-.2,.21],[11,.6,-.08,.1],[11.9,.4,.05,.03]]),
    holes:[[2.38,3.06,.6,2,-.31,.31],[6.28,7.3,.46,2,-.5,.5]],wing:wingSb,tail:tailSb,fins:[{round:.6,start:.1,s:fin([[.1,10.6,12,.05],[.45,10.1,12.22,.05],[.72,9.4,12.26,.06],[1.2,9.95,12.2],[1.8,10.42,12.06],[2.47,10.85,11.75,.07]])}],
    plan:sheets(wingSb,tailSb,1.2,.9,[[1.25,4.6,.82],[4.7,9.7,.75]],[.2,2.4,.5]),
    profile:{cuts:[[[11.1,2.4],[11.12,.6]],[[.9,.6],[.9,-.5]],[[2.2,.7],[2.2,-.6]]],lines:[...rings([1.6,3.4,4.2,5,5.8,7.5,8.3,9.1],1,-.65),[[1,.3],[11,.4]],[[1,-.2],[10.4,.05]]],ribs:[[[11.15,12.2,.7],[11.12,11.9,2.2],7]]},
    signs:{kind:'red',wing:[7.2,.45,.85],body:[8.1,.17,.42],letters:[letter('4',11.55,1.45,.7,'#b3231c')]},
    extra(kit){
      const {rod}=kit,{black}=kit.materials,metal=colour(kit,'metal')
      // Glass nose with two guns that swing up and down in slits
      kit.cabin({s:[[.0,.05,.06,.04],[.06,.2,.22,.04],[.2,.35,.37,.045],[.45,.47,.49,.05],[.7,.525,.55,.05],[.88,.54,.57,.05]],square:2.15,bars:[0,.12,.25,.38,.5,.62,.75,.88]});airman(kit,{x:1.02,y:-.38,vest:false,seat:false});box(kit,1.4,.06,0,[.03,.86,.7],colour(kit,'zinc'))
      for(const s of [.1,-.1]){rod([.55,.05,s],[.02,.05,s],.035,black,10);rod([.02,.05,s],[-.4,.05,s],.016,kit.materials.steel,10);muzzle(kit,-.42,.05,s,[1,0,0],.0077)}
      cockpit(kit,{a:2.4,b:3.05,w:.3,sill:.64,ends:[.7,.8],floor:-.3,seat:[2.8,-.02],glass:{square:2.6,bars:[.2,.4,.6,.8],s:[[2.12,.12,.03,.71],[2.42,.33,.38,.64],[2.72,.35,.42,.63],[3.1,.36,.41,.63],[3.26,.36,.4,.64]]}})
      tub(kit,[6.3,7.28,.36,.46,-.12]);box(kit,7.34,.32,0,[.02,.8,.62],colour(kit,'zinc'));airman(kit,{x:6.75,y:-.1,way:-1,seat:false});flexible(kit,{x:7.1,y:.78,guns:1,rise:.25,long:.9,ring:.26});canopy(kit,{square:2,bars:[.2,.5,.8],open:[[7,7.32]],s:[[6.26,.405,.44,.45],[6.63,.4,.43,.45],[7,.39,.41,.45],[7.32,.38,.39,.45]]})
      for(const z of [2.6,-2.6]){
        kit.skin(...kit.rings([[.94,.44,.57,.1],[1.0,.49,.63,.1],[1.15,.52,.66,.1],[2.2,.52,.66,.08],[3.2,.48,.6,-.02],[4.2,.38,.46,-.12],[5,.2,.26,-.08],[5.5,.03,.05,.02]],{z,square:2.35,around:40,close:'tail',fine:4}),true)
        // The water cooler fills the front, its shutters behind the airscrew
        turned(kit,[[.97,.44],[.975,.001]],{y:.1,z,material:black,sides:36,flat:1.28});for(let i=-5;i<=5;i++){const h=.56*Math.sqrt(1-(i/6)**2);rod([.965,.1-h,z+i*.072],[.965,.1+h,z+i*.072],.012,metal,6)}
        turned(kit,[[.97,.43],[.93,.445],[.96,.465]],{y:.1,z,material:colour(kit,'cowl'),sides:36,flat:1.27});airscrew(kit,{x:.86,y:.1,z,r:1.65,blades:2,shape:[.07,.17,.12],spinner:[.17,.42,1.1],back:.12})
        for(const o of [1,-1])for(let i=0;i<6;i++){rod([1.4+i*.2,.5,z+o*.42],[1.52+i*.2,.52,z+o*.52],.034,rust(kit),10)}
        wheel(kit,4.2,-.34,z,.42,.24);for(const o of [.17,-.17])sheet(kit,[[3.2,-.6,z+o],[4.9,-.42,z+o],[4.9,-.25,z+o*1.2],[3.2,-.4,z+o*1.3]],.02,colour(kit,'under'));scoop(kit,z,[[1.3,-.5,-.68,.1],[1.45,-.48,-.7,.12],[2,-.5,-.62,.08]])
      }
      for(const s of [1,-1]){strut(kit,[10.85,1.85,s*.06],[10.7,.55,s*1.5],.05,.02,metal);strut(kit,[10.75,.48,s*1.4],[10.5,-.05,s*.12],.05,.02,metal)}
      rest(kit,{tail:[10.72,-.6,.18],pitot:[2.75,.52,-6.3],lamp:[3.9,.93,10.1],end:[12.25,.6,0],mast:[3.6,1.0,1.75],to:[[10.75,2.35,0]]});rod([10.72,-.2,0],[10.72,-.5,0],.04,metal,10)
    },draw:lining
  },
  il4:{
    L:14.8,span:21.44,square:2.15,around:64,open:true,seed:557,round:1.1,tailRound:.6,scale:87,low:-1.6,high:2.8,paint:{...war,top:['#4b5835','#2d312a'],limit:-.45,rise:.2,frame:'#465230',cowl:'#33382c'},
    body:hull([[1.08,.47,-.63,.5],[1.5,.59,-.73,.55],[2,.68,-.83,.585],[3,.75,-.94,.6],[4,.75,-1.01,.6],[6,.71,-1.07,.62],[8,.65,-1.08,.63],[9.5,.59,-1.08,.6],[11,.52,-1.05,.53],[12,.41,-.97,.44],[13,.22,-.88,.31],[13.7,.05,-.68,.2],[14.3,-.08,-.42,.1],[14.75,-.17,-.26,.02]]),
    holes:[[3.72,5.1,.48,2,-.35,.35]],wing:wingIl4,tail:tailIl4,fins:[{round:.5,s:fin([[.0,11,14.7,.04],[.5,11.42,14.58,.06],[1.1,12,14.52],[2,12.75,14.32],[2.55,13.1,14.05,.07]])}],
    plan:sheets(wingIl4,tailIl4,1.5,.95,[[1.5,5.1,.82],[5.2,9.9,.76]],[.6,3.1,.52]),
    profile:{cuts:[[[13.55,2.5],[13.55,.15],[14.6,.1]],[[2.7,.75],[2.7,-.9]],[[6.6,.7],[6.6,-1.05]],[[3.9,-.78],[8.3,-.82]]],lines:[...rings([3.4,5,5.8,7.5,8.2,9.8,10.6,11.4,12.2,13],.7,-1),[[2.8,.2],[13.6,-.1]],[[2.8,-.4],[13.6,-.4]]],ribs:[[[13.6,14.6,.2],[13.58,14.25,2.4],9]]},
    windows:[.45,.24,.03].map(y=>({x:1.36,y,n:4,step:.37,w:.32,h:.16})),
    signs:{kind:'redRim',body:[10.9,-.22,.5],letters:[letter('9',9.85,-.2,.75,'#e8e6df')],tail:starred('redRim',13.35,1.25,.5)},
    extra(kit){
      const {rod}=kit,{black}=kit.materials
      kit.cabin({s:[[0,.05,.06,0],[.12,.17,.18,-.01],[.4,.32,.33,-.03],[.75,.43,.46,-.06],[1.1,.5,.55,-.08]],square:2.15,bars:[0,.12,.25,.38,.5,.62,.75,.88]});airman(kit,{x:1.3,y:-.5,vest:false,seat:false})
      rod([.35,0,0],[-.0,.0,0],.035,black,10);rod([0,0,0],[-.35,-.02,0],.016,kit.materials.steel,10);muzzle(kit,-.37,-.02,0,[1,-.04,0],.0077)
      cockpit(kit,{a:3.74,b:5.08,w:.35,sill:.54,ends:[.62,.64],floor:-.35,seat:[4.35,.02],glass:{square:2.6,bars:[.17,.38,.62,.83],s:[[3.28,.12,.03,.69],[3.68,.34,.42,.58],[4.1,.37,.51,.56],[4.55,.37,.51,.56],[5.12,.36,.46,.55]]}})
      fairing(kit,[[5.1,.355,.46,.54],[5.6,.27,.38,.55],[6.2,.12,.22,.58],[6.7,.02,.04,.7]]);gunTurret(kit,{x:8.88,y:.63,r:.49,high:.5,deep:.14,face:Math.PI,guns:1,rise:.1,long:.8,cal:.0127,seat:-.5})
      aft(kit,9.95,-1.02,-.18,.95,.0077);kit.skin(...kit.rings([[9.2,.04,.04,-1.04],[9.4,.2,.1,-1.05],[9.9,.2,.12,-1.04],[10.15,.05,.06,-1.02]],{around:20,fine:3}),true)
      power(kit,{x:2.4,y:-.64,z:2.42,r:.69,long:1.25,prop:1.6,cone:[.24,.47,1.1],shape:[.08,.19,.13],tail:[[4.1,.6,.63,-.64],[4.8,.52,.6,-.68],[5.6,.36,.48,-.76],[6.4,.12,.18,-.8],[6.7,.02,.03,-.75]]})
      for(const s of [1,-1]){wheel(kit,5.65,-.95,s*2.42,.45,.28);for(const o of [.2,-.2])sheet(kit,[[4.5,-1.27,s*2.42+o],[6.2,-1.05,s*2.42+o],[6.2,-.9,s*2.42+o*1.3],[4.5,-1,s*2.42+o*1.3]],.02,colour(kit,'under'))}
      rod([1.75,-.75,.2],[1.75,-.98,.2],.013,black);rest(kit,{tail:[14,-.93,.18],pitot:[4.4,-.1,9],lamp:[5.2,.03,10.66],end:[14.76,-.2,0],mast:[2.75,.7,1.75],to:[[13.35,2.5,0]]});rod([13.75,-.6,0],[13.98,-.9,0],.035,colour(kit,'metal'),10)
    },draw(s){lining(s);below('redRim',wingIl4,7.4,.85)(s)}
  },
  po2:{
    L:8.17,span:11.4,square:3.2,around:56,open:true,seed:563,round:.75,tailRound:.6,scale:155,low:-1.1,high:1.8,paint:{top:['#4f5e37'],side:'#4f5e37',under:'#86a8ba',limit:-.28,frame:'#3a3f35',spinner:'#2c342a',cowl:'#4f5e37'},
    body:hull([[.72,.16,-.2,.2,2],[.95,.29,-.34,.31,2.3],[1.25,.36,-.4,.35,2.7],[2,.42,-.42,.36],[2.7,.45,-.42,.37],[4.7,.38,-.38,.35],[5.6,.29,-.29,.25],[6.6,.22,-.17,.13],[7.4,.18,-.07,.04]]),
    holes:[[2.78,3.4,.34,2,-.27,.27],[3.98,4.62,.3,2,-.26,.26]],wing:upPo2,tail:tailPo2,fins:[{round:.35,start:.15,s:fin([[.0,7.35,8.02,.05],[.2,6.55,8.12,.05],[.6,6.85,8.17,.06],[1.05,7.2,8.1,.06],[1.3,7.38,7.98,.06]])}],
    second:{rows:lowPo2,plan:sheets(lowPo2,tailPo2,.7,.45,[[1.9,4.95,.76]],[.15,1.6,.5])},
    plan:sheets(upPo2,tailPo2,.7,.45,[[1.9,5.3,.76]],[.15,1.6,.5]),
    profile:{cuts:[[[7.4,1.2],[7.4,-.1]],[[1.28,.36],[1.28,-.4]]],lines:[[[1.3,.12],[7.2,.08]],[[1.3,-.2],[7.2,-.02]],...rings([2.05,2.72],.45,-.42)],ribs:[[[5,7.3,-.25],[5,7.3,.22],4],[[7.43,8.1,.05],[7.43,8,1.2],5]]},
    signs:{kind:'red',body:[5.55,-.01,.23],letters:[letter('14',4.98,0,.32,'#e8e6df')],tail:starred('red',7.68,.62,.27)},
    extra(kit){
      const {rod}=kit,{black,steel}=kit.materials,skin=colour(kit,'cowl'),{metal,crank}=kit.colours,cap=kit.colours.fins,wire=(a,b)=>rod(a,b,.0055,steel,4)
      // Five cylinders in the wind, each with its pipe
      turned(kit,[[.28,.03],[.3,.1],[.42,.16],[.6,.17],[.75,.17]],{material:crank,sides:28});airscrew(kit,{x:.2,r:1.2,blades:2,spinner:null,shape:[.09,.13,.1],paint:'#6b4a2b',tip:'#6b4a2b'})
      for(let i=0;i<5;i++){
        const q=i/5*2*Math.PI,p=(k,o=0)=>[Math.cos(q+o)*k,Math.sin(q+o)*k];rod([.55,...p(.14)],[.55,...p(.5)],.055,cap,14);for(let k=0;k<9;k++)rod([.55,...p(.24+k*.028)],[.55,...p(.25+k*.028)],.082,k>5?metal:cap,16)
        for(const o of [.08,-.08])rod([.44,...p(.15,o*2)],[.46,...p(.52,o)],.01,metal,6);rod([.62,...p(.46)],[.86,...p(.4,.2)],.026,rust(kit),10)
      }
      kit.add(new T.TorusGeometry(.4,.032,8,40).rotateY(Math.PI/2).translate(...kit.at(.86,0,0)),rust(kit));rod([.86,-.36,.18],[1.75,-.5,.22],.035,rust(kit),12)
      // Two open places with their windscreens, the second for the navigator and her gun
      ;[[2.78,3.4,.34,3.2],[3.98,4.62,.3,4.4]].forEach(([a,b,y,seat],i)=>{
        tub(kit,[a,b,.27,y+.04,-.32]);board(kit,{x:a+.05,y:y-.1,w:.24,h:.2});airman(kit,{x:seat,y:-.16+(i?-.02:0),vest:false});canopy(kit,{square:2.4,frame:.009,bars:[.3,.7],s:[[a-.2,.14,.02,.42-i*.03],[a+.04,.22,.25,.36-i*.03]]})
        for(const s of [1,-1])rod([a,y+.06,s*.27],[b,y+.05,s*.27],.022,colour(kit,'leather'),8)
      });flexible(kit,{x:4.72,y:.68,guns:1,rise:.18,long:.75,ring:.27})
      for(const side of [1,-1])kit.skin(...kit.blade(lowPo2,{round:.7,side}),true,true)
      const up=(k,z)=>{const [x]=on(upPo2,z,k);return [x,1.3+(z-.4)*.0326-.03,z]},low=(k,z)=>{const [x]=on(lowPo2,z,k);return [x,-.42+(z-.25)*.0337+.03,z]}
      for(const s of [1,-1]){
        const f=([x,y,z])=>[x,y,s*z],S=(a,b,d=.1,t=.035)=>strut(kit,f(a),f(b),d,t,skin),W=(a,b)=>wire(f(a),f(b))
        S(up(.12,3.7),low(.12,3.65));S(up(.68,3.7),low(.68,3.65));S(up(.68,3.7),low(.12,3.65),.07,.03)
        for(const o of [0,.1]){W(up(.12,.55+o),low(.12,3.65));W(up(.68,.55+o),low(.68,3.65));W(up(.12,3.7),[1.9,-.38,.36+o]);W(up(.68,3.7),[2.85,-.38,.36+o])}
        S([1.3,.33,.28],up(.12,.55));S([2.3,.42,.28],up(.68,.55));S([1.3,.33,.28],up(.68,.55),.07,.03);W([1.3,.33,.28],up(.12,-.5));for(const z of [2.6,4.75])W(up(.7,z),low(.7,z))
        // Wheels on a frame of struts with a through axle
        S([1.3,-.38,.32],[1.62,-1.02,.72],.08,.04);S([2.35,-.38,.32],[1.62,-1.02,.72],.07,.035);W([1.3,-.38,-.3],[1.62,-1.02,.72]);wheel(kit,1.62,-1.02,s*.84,.35,.12)
        ball(kit,1.62,-1.02,s*.88,[.23,.23,.045],skin)
        S([7.35,.85,.03],[7.1,.23,1.1],.05,.02);S([7.1,.17,1],[6.95,-.1,.08],.05,.02);W([4.4,.2,.36],[7.45,.45,.12]);W([4.4,-.15,.36],[7.45,.02,.1])
        for(const z of [1.15,1.75,2.35]){bomb(kit,{x:2.1,y:-.62+z*.03,z:s*z,l:.82,r:.1,bands:false});box(kit,2.45,-.48+z*.033,s*z,[.35,.12,.04],black)}
      }
      rod([1.62,-1.02,-.8],[1.62,-1.02,.8],.028,steel,10);strut(kit,[6.9,-.1,0],[7.35,-.42,0],.07,.05,metal);box(kit,7.38,-.43,0,[.22,.025,.07],metal)
      ball(kit,1.75,1.36,0,[.45,.09,.3],skin);rod([1.05,1.22,4.3],[.75,1.22,4.3],.012,metal);rod([1.05,1.22,4.3],[1.05,1.42,4.3],.012,metal);lamps(kit,[1.7,1.47,5.66],[8.17,.55,0])
    },draw(s){lining(s);if(!s.form.paint.top){for(const q of [1,-1])sign(s.below,'red',s.X(2.45),s.Z(q*4.1),.55*s.scale,false)}}
  }
}
