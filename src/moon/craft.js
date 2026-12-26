import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

/* Small models of the rockets, spacecraft and landers, put together from simple solids after their real proportions.
   A rocket is as tall as its real height in metres, a spacecraft about one unit; the scene gives every model its size
   on the screen. The nose points along +y. */

const WHITE='#eef0ee',BLACK='#23262b',GREY='#9aa1a8',STEEL='#c3c9ce',GOLD='#d9a441',ORANGE='#c96f32',GREEN='#6f7f6a',BLUE='#2a4478',FOIL='#b98a3a',RED='#c0392b',DARK='#4a4f57',BRICK='#8f4a37'
const tint=(geometry,colour)=>{
  const g=geometry.index?geometry.toNonIndexed():geometry,c=new T.Color(colour),n=g.attributes.position.count,colours=new Float32Array(n*3)
  for(let i=0;i<n;i++)colours.set([c.r,c.g,c.b],i*3)
  g.setAttribute('color',new T.BufferAttribute(colours,3))
  g.deleteAttribute('uv')
  return g
}
const put=(g,[x=0,y=0,z=0]=[],[a=0,b=0,c=0]=[])=>g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,c)).setPosition(x,y,z))
/** A tube or cone from height a to height b. */
const tube=(a,b,r,top,colour,at=[0,0],sides=20)=>put(tint(new T.CylinderGeometry(top,r,b-a,sides),colour),[at[0],(a+b)/2,at[1]])
const box=(size,at,colour,turn)=>put(tint(new T.BoxGeometry(...size),colour),at,turn)
const ball=(r,at,colour,sides=20)=>put(tint(new T.SphereGeometry(r,sides,Math.ceil(sides*.7)),colour),at)
const dish=(r,at,turn,colour=WHITE)=>put(tint(new T.SphereGeometry(r,18,6,0,Math.PI*2,0,.9),colour),at,turn)
/** A rod between two points. */
function rod(a,b,r,colour,end=r){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),line=to.clone().sub(from),g=tint(new T.CylinderGeometry(end,r,line.length(),7),colour)
  return g.applyMatrix4(new T.Matrix4().compose(from.add(to).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),line.normalize()),new T.Vector3(1,1,1)))
}
const ring=(n,make,start=0)=>Array.from({length:n},(_,i)=>make(start+i*2*Math.PI/n,i)).flat()
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12,side:T.DoubleSide})
function solid(name,...parts){
  const mesh=new T.Mesh(mergeGeometries(parts.flat(3)),metal)
  mesh.name=name
  return mesh
}

/* Rockets: every stage is a mesh of its own, so that it can fall away. */
const engines=(n,r,y,size,colour=DARK)=>[n%2?tube(y-size*1.6,y,size,size*.5,colour,[0,0],10):[],...ring(n-n%2,a=>tube(y-size*1.6,y,size,size*.5,colour,[Math.cos(a)*r,Math.sin(a)*r],10),Math.PI/4)]
const fins=(n,r,y,w,h,colour)=>ring(n,a=>put(box([w,h,.18],[r+w/2,y+h/2,0],colour),[],[0,-a,0]))
const tower=(y,r,h,colour=WHITE)=>[tube(y,y+h*.55,r*.12,r*.12,RED),tube(y+h*.55,y+h,r*.3,r*.24,colour),tube(y+h,y+h*1.12,r*.24,0,colour)]
const mercuryTop=(y,s=.95)=>[tube(y,y+s*2,s,s*.42,BLACK),tube(y+s*2,y+s*2.7,s*.42,s*.4,BLACK),tower(y+s*2.7,s*1.3,5,ORANGE)]
const fairing=(y,h,r,base,colour=WHITE)=>[tube(y-r*.7,y,base,r,colour),tube(y,y+h*.6,r,r,colour),tube(y+h*.6,y+h*.85,r,r*.62,colour),tube(y+h*.85,y+h,r*.62,.12,colour)]
const sideboosters=(n,at,h,r,colour,nose=r*2.4,start=0)=>ring(n,a=>{const p=[Math.cos(a)*at,Math.sin(a)*at];return [tube(0,h,r,r,colour,p),tube(h,h+nose,r,.05,colour,p),tube(-1.2,0,r*.75,r*.5,DARK,p,10)]},start)
const korolev=()=>solid('boosters',ring(4,a=>{
  const x=Math.cos(a),z=Math.sin(a),lean=g=>g.applyMatrix4(new T.Matrix4().makeRotationAxis(new T.Vector3(z,0,-x),-.07)).translate(x*2.75,0,z*2.75)
  return [lean(tube(0,3.5,1.34,1.3,GREY)),lean(tube(3.5,16,1.3,.6,GREEN)),lean(tube(16,19.5,.6,.05,GREEN)),...[[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]].map(p=>lean(tube(-1,0,.45,.25,DARK,p,8)))]
},Math.PI/4))
const rockets={
  saturnv:()=>[110,
    solid('first',engines(5,3.2,0,1.8),tube(0,6,5.05,5.05,WHITE),ring(4,a=>tube(0,7,1.5,.3,WHITE,[Math.cos(a)*4.4,Math.sin(a)*4.4],10),Math.PI/4),fins(4,5.2,0,2.6,4,WHITE),tube(6,14,5.05,5.05,WHITE),ring(4,a=>put(box([.1,8,3.9],[5.03,14,0],BLACK),[],[0,-a,0])),tube(14,36,5.05,5.05,WHITE),tube(36,42,5.07,5.07,BLACK),tube(30,33,5.06,5.06,WHITE)),
    solid('second',engines(5,2.6,42,1),tube(42,45,5.05,5.05,BLACK),tube(45,61,5.05,5.05,WHITE),tube(61,67,5.05,3.35,WHITE)),
    solid('third',engines(1,0,67.5,1),tube(67,70,3.32,3.32,BLACK),tube(70,85,3.3,3.3,WHITE),tube(85,86,3.32,3.32,BLACK),tube(86,94.5,3.3,1.98,WHITE)),
    solid('top',tube(94.5,102,1.96,1.96,STEEL),tube(102,105.3,1.96,.4,WHITE),tower(105.3,1.7,8))],
  sls:()=>[98,
    solid('boosters',[-1,1].map(s=>[tube(0,46,1.86,1.86,WHITE,[s*6.2,0]),tube(46,50,1.86,.3,WHITE,[s*6.2,0]),tube(-1.5,0,1.9,1.2,GREY,[s*6.2,0]),tube(14,15,1.9,1.9,BLACK,[s*6.2,0]),tube(28,29,1.9,1.9,BLACK,[s*6.2,0])])),
    solid('first',engines(4,2.2,0,1.2),tube(0,56,4.2,4.2,ORANGE),tube(56,61,4.2,3.9,ORANGE)),
    solid('third',tube(61,68,4.1,2.7,WHITE),tube(68,79,2.6,2.6,WHITE),engines(1,0,69,.9)),
    solid('top',tube(79,86,2.6,2.6,WHITE),tube(86,89.3,2.55,.9,WHITE),tower(89.3,2.2,9))],
  r7:()=>[30,korolev(),solid('first',engines(4,.6,0,.45),tube(0,14,1,1.03,GREEN),tube(14,20,1.03,1.47,GREEN),tube(20,25,1.47,1.3,GREEN)),solid('top',tube(25,30,1.28,.25,STEEL))],
  vostok:()=>[38,korolev(),solid('first',engines(4,.6,0,.45),tube(0,14,1,1.03,GREEN),tube(14,20,1.03,1.47,GREEN),tube(20,28,1.47,1.3,GREEN)),solid('third',tube(28.4,31.5,1.3,1.3,GREY)),solid('top',tube(31.5,36,1.32,1.32,WHITE),tube(36,38.4,1.32,.15,WHITE))],
  molniya:()=>[43,korolev(),solid('first',engines(4,.6,0,.45),tube(0,14,1,1.03,GREEN),tube(14,20,1.03,1.47,GREEN),tube(20,28,1.47,1.3,GREEN)),solid('third',tube(28.4,36,1.33,1.33,GREEN)),solid('top',tube(36,41,1.33,1.33,WHITE),tube(41,43.4,1.33,.15,WHITE))],
  soyuz2:()=>[46,korolev(),solid('first',engines(4,.6,0,.45),tube(0,14,1,1.03,GREY),tube(14,20,1.03,1.47,GREY),tube(20,28,1.47,1.3,GREY)),solid('third',tube(28.4,35.5,1.33,1.33,WHITE)),solid('top',fairing(37.5,8.5,2.05,1.33))],
  redstone:()=>[25,solid('first',engines(1,0,0,.6),tube(0,17.6,.89,.89,WHITE),tube(5,8.5,.9,.9,BLACK),fins(4,.89,0,.9,2.4,BLACK),tube(17.6,18.4,.9,.9,BLACK)),solid('top',mercuryTop(18.4))],
  atlas:()=>[29,solid('first',engines(3,1.2,0,.6),tube(0,3,2.2,1.55,STEEL),tube(3,17,1.52,1.52,STEEL),tube(17,20.5,1.52,.95,WHITE)),solid('top',mercuryTop(20.5))],
  atlasagena:()=>[36,solid('first',engines(3,1.2,0,.6),tube(0,3,2.2,1.55,STEEL),tube(3,17,1.52,1.52,STEEL),tube(17,20.5,1.52,.8,WHITE)),solid('third',tube(20.5,28,.78,.78,WHITE)),solid('top',tube(28,32,.8,.8,GREY),tube(32,35,.8,.15,GREY))],
  atlascentaur:()=>[36,solid('first',engines(3,1.2,0,.6),tube(0,3,2.2,1.55,STEEL),tube(3,19,1.52,1.52,STEEL)),solid('third',tube(19,28,1.52,1.52,WHITE)),solid('top',tube(28,32,1.54,1.54,WHITE),tube(32,36,1.54,.2,WHITE))],
  juno:()=>[21,solid('first',engines(1,0,0,.6),tube(0,14,.89,.89,WHITE),fins(4,.89,0,.8,2,BLACK),tube(6,9,.9,.9,BLACK),tube(14,16.5,.89,.5,WHITE)),solid('third',tube(16.5,18,.42,.42,GREEN)),solid('top',tube(18,20,.09,.09,WHITE),tube(20,21.2,.09,0,GREY))],
  vanguard:()=>[23,solid('first',engines(1,0,0,.45),tube(0,13.4,.57,.57,WHITE)),solid('third',tube(13.4,16,.57,.41,GREY),tube(16,20,.41,.41,WHITE)),solid('top',tube(20,23,.41,.05,WHITE))],
  proton:()=>[57,solid('first',engines(6,2.9,0,.7),tube(0,19,2.05,2.05,WHITE),ring(6,a=>[tube(0,18,.8,.8,GREY,[Math.cos(a)*2.85,Math.sin(a)*2.85],12),tube(18,20,.8,.1,GREY,[Math.cos(a)*2.85,Math.sin(a)*2.85],12)],Math.PI/4)),solid('second',tube(21,37,2.05,2.05,WHITE),tube(19,21,1.9,1.9,DARK)),solid('third',tube(37,44,2.05,2.05,WHITE)),solid('top',tube(44,52,2,2,GREY),tube(52,57,2,.2,GREY))],
  cz3b:()=>[55,solid('boosters',sideboosters(4,2.85,15,1.12,WHITE,3.4,Math.PI/4)),solid('first',engines(4,.9,0,.6),tube(0,23,1.67,1.67,WHITE),tube(10,11,1.69,1.69,BLUE)),solid('second',tube(23,33,1.67,1.67,WHITE)),solid('third',tube(33,45,1.5,1.5,WHITE)),solid('top',fairing(46,9,2,1.5))],
  cz5:()=>[57,solid('boosters',sideboosters(4,4.3,24,1.67,WHITE,4,Math.PI/4)),solid('first',engines(2,1.1,0,.8),tube(0,32,2.5,2.5,WHITE),tube(22,23,2.53,2.53,BLUE)),solid('third',tube(32,44,2.5,2.5,WHITE)),solid('top',fairing(45,12,2.6,2.5))],
  falcon9:()=>[70,solid('first',engines(9,1.15,0,.42),tube(0,41,1.83,1.83,WHITE),tube(41,47,1.84,1.84,BLACK),ring(4,a=>put(box([.35,9,.9],[1.9,5,0],BLACK),[],[0,-a,0]))),solid('third',tube(47,57,1.83,1.83,WHITE)),solid('top',fairing(58,12,2.6,1.83))],
  lvm3:()=>[43,solid('boosters',[-1,1].map(s=>[tube(0,22,1.6,1.6,WHITE,[0,s*3.7]),tube(22,26,1.6,.1,WHITE,[0,s*3.7]),tube(-1.3,0,1.4,.9,DARK,[0,s*3.7])])),solid('first',engines(2,.9,0,.7),tube(0,20,2,2,GREY)),solid('third',tube(20,32,2,2,WHITE)),solid('top',fairing(33,10.5,2.5,2))],
  h2a:()=>[53,solid('boosters',sideboosters(2,3.3,13,1.25,WHITE,2.4)),solid('first',engines(1,0,0,1),tube(0,37,2,2,ORANGE)),solid('third',tube(37,41,2,2,WHITE)),solid('top',fairing(42,11,2.05,2))]
}

/* Spacecraft, about one unit across. */
const legs=(n,r,top,foot,out,colour=GOLD,start=Math.PI/4,pad=.05)=>ring(n,a=>{
  const c=Math.cos(a),s=Math.sin(a),end=[c*out,foot,s*out]
  return [rod([c*r,top,s*r],end,.016,colour),rod([c*r*.9,top*.35+foot*.65,s*r*.9],[c*out*.88,foot+(top-foot)*.28,s*out*.88],.011,colour),tube(foot-.012,foot+.012,pad,pad,colour,[end[0],end[2]],12)]
},start)
const solar=(w,h,at,turn)=>[box([w,h,.012],at,BLUE,turn),box([w*1.03,h*.02,.02],at,STEEL,turn)]
const capsule=(y,r=.3)=>[tube(y,y+r*1.5,r,r*.24,GREY),tube(y-.03,y,r*.95,r,BRICK)]
const lunar=()=>[
  // Descent stage in gold foil with four legs, ascent stage above.
  solid('descent',put(tint(new T.CylinderGeometry(.33,.33,.22,8),FOIL),[0,.31,0],[0,Math.PI/8,0]),tube(.1,.2,.12,.07,DARK),legs(4,.3,.4,.02,.62,GOLD,Math.PI/4,.07),rod([.3,.42,.3],[.44,.05,.44],.01,STEEL),box([.12,.02,.09],[.3,.43,.3],STEEL,[0,-Math.PI/4,0])),
  solid('ascent',put(tint(new T.CylinderGeometry(.19,.19,.36,12),STEEL),[0,.6,0],[Math.PI/2,0,0]),box([.3,.26,.24],[0,.56,-.16],GREY),box([.44,.16,.18],[0,.52,0],GREY),ball(.09,[.24,.55,-.02],GREY,12),ball(.09,[-.24,.55,-.02],GREY,12),box([.08,.06,.01],[.09,.64,.185],BLACK),box([.08,.06,.01],[-.09,.64,.185],BLACK),tube(.79,.84,.1,.1,DARK),rod([.1,.75,-.1],[.16,.94,-.14],.008,STEEL),dish(.07,[.18,.9,-.14],[.9,0,-.5]),ring(4,a=>tube(.55,.63,.03,.03,DARK,[Math.cos(a)*.3,Math.sin(a)*.3],8),Math.PI/4))]
const command=()=>[solid('cabin',tube(.74,.78,.19,.205,BRICK),tube(.78,1.03,.205,.05,STEEL),tube(1.03,1.07,.05,.05,DARK)),solid('command',tube(.05,.72,.2,.2,STEEL),tube(.72,.75,.2,.2,WHITE),tube(-.18,.05,.13,.05,DARK),ring(4,a=>box([.05,.09,.05],[Math.cos(a)*.22,.55,Math.sin(a)*.22],WHITE)),ring(4,a=>dish(.05,[.3+Math.cos(a)*.05,.02+Math.sin(a)*.05,0],[0,0,-1.6])),rod([.18,.08,0],[.3,.02,0],.01,GREY))]
const lander=(body,...parts)=>solid('descent',body,...parts)
const craft={
  sputnik1:()=>[solid('command',ball(.25,[0,.15,0],STEEL,28),tube(.13,.17,.255,.255,GREY),ring(4,a=>rod([Math.cos(a)*.16,.0,Math.sin(a)*.16],[Math.cos(a)*.5,-.85,Math.sin(a)*.5],.009,STEEL,.004)))],
  sputnik2:()=>[solid('command',tube(-.4,.5,.36,.09,STEEL),tube(.5,.56,.09,.02,STEEL),ball(.13,[0,.12,0],GREY),tube(-.45,-.4,.37,.37,GREEN),ring(4,a=>rod([Math.cos(a)*.3,-.3,Math.sin(a)*.3],[Math.cos(a)*.55,-.75,Math.sin(a)*.55],.008,STEEL)))],
  explorer1:()=>[solid('command',tube(-.6,.4,.045,.045,WHITE),tube(-.25,-.1,.047,.047,GREEN),tube(.05,.15,.047,.047,GREEN),tube(.4,.55,.045,0,GREY),ring(4,a=>rod([Math.cos(a)*.04,-.05,Math.sin(a)*.04],[Math.cos(a)*.38,-.05,Math.sin(a)*.38],.006,STEEL)))],
  vanguard1:()=>[solid('command',ball(.2,[0,0,0],STEEL,24),ring(6,(a,i)=>{const up=i%2?.5:-.5,v=[Math.cos(a)*.8,up,Math.sin(a)*.8];return rod(v.map(x=>x*.2),v.map(x=>x*.62),.009,STEEL)}),ring(6,a=>box([.09,.09,.02],[Math.cos(a)*.19,0,Math.sin(a)*.19],BLUE,[0,Math.PI/2-a,0])))],
  vostok:()=>[solid('service',tube(-.42,-.12,.12,.3,GREY),tube(-.12,.02,.3,.24,GREEN),ring(12,a=>ball(.045,[Math.cos(a)*.27,.03,Math.sin(a)*.27],STEEL,8)),rod([.2,0,0],[.55,.4,0],.008,STEEL)),solid('capsule',ball(.27,[0,.26,0],GREY,26),put(tint(new T.CylinderGeometry(.07,.07,.02,16),BLACK),[0,.3,.262],[Math.PI/2,0,0]),put(tint(new T.TorusGeometry(.272,.012,6,30),DARK),[0,.26,0],[Math.PI/2,0,0]))],
  mercury:()=>[solid('service',tube(-.5,-.36,.12,.14,DARK),ring(3,a=>rod([Math.cos(a)*.3,-.34,Math.sin(a)*.3],[Math.cos(a)*.13,-.46,Math.sin(a)*.13],.012,STEEL))),solid('capsule',tube(-.34,-.3,.33,.36,BRICK),tube(-.3,.3,.35,.15,BLACK),tube(.3,.5,.15,.14,BLACK),tube(.5,.56,.14,.1,GREY),box([.1,.12,.01],[0,.05,.245],STEEL,[-.32,0,0]),put(tint(new T.TorusGeometry(.25,.006,4,24),GREY),[0,0,0],[Math.PI/2,0,0]))],
  luna2:()=>[solid('command',ball(.26,[0,0,0],STEEL,26),tube(-.02,.02,.266,.266,GREY),ring(4,a=>rod([Math.cos(a)*.15,-.15,Math.sin(a)*.15],[Math.cos(a)*.4,-.62,Math.sin(a)*.4],.008,STEEL)),rod([0,.25,0],[0,.62,0],.02,STEEL,.01),tube(.62,.68,.04,.04,GREY))],
  luna3:()=>[solid('command',tube(-.35,.35,.26,.26,STEEL),tube(.35,.45,.26,.16,GREY),tube(-.45,-.35,.16,.26,GREY),ring(8,a=>box([.13,.55,.02],[Math.cos(a)*.262,0,Math.sin(a)*.262],BLUE,[0,Math.PI/2-a,0])),ring(4,a=>rod([Math.cos(a)*.2,.4,Math.sin(a)*.2],[Math.cos(a)*.45,.75,Math.sin(a)*.45],.008,STEEL)),tube(.45,.5,.06,.06,BLACK))],
  ranger:()=>[solid('command',put(tint(new T.CylinderGeometry(.24,.24,.12,6),GOLD),[0,-.2,0]),tube(-.14,.55,.17,.09,STEEL),box([.12,.1,.02],[0,.2,.13],BLACK),solar(.6,.22,[.58,-.2,0],[Math.PI/2,0,0]),solar(.6,.22,[-.58,-.2,0],[Math.PI/2,0,0]),dish(.17,[0,-.42,.2],[Math.PI*.8,0,0]))],
  luna9:()=>[solid('command',tube(.3,.62,.2,.16,GREEN),tube(.14,.3,.1,.2,DARK),[-1,1].map(s=>box([.16,.34,.2],[s*.27,.46,0],GREY))),solid('descent',ball(.14,[0,.76,0],STEEL),ring(4,a=>put(box([.17,.012,.13],[.2,.05,0],STEEL),[],[0,-a,0])),ring(4,a=>rod([Math.cos(a)*.05,.06,Math.sin(a)*.05],[Math.cos(a)*.16,.6,Math.sin(a)*.16],.006,STEEL)))],
  luna10:()=>[solid('command',tube(-.3,.25,.19,.19,GREY),tube(.25,.5,.19,.1,STEEL),tube(-.45,-.3,.08,.15,DARK),rod([.1,.4,0],[.6,.4,0],.008,STEEL),box([.05,.05,.05],[.6,.4,0],GOLD),ball(.1,[-.25,-.05,0],GREEN))],
  surveyor:()=>[lander(tube(.24,.3,.2,.2,STEEL),ring(3,a=>rod([Math.cos(a)*.2,.3,Math.sin(a)*.2],[0,.72,0],.013,STEEL),Math.PI/6),legs(3,.2,.32,.02,.6,STEEL,Math.PI/6,.07),box([.16,.18,.14],[.17,.4,.05],WHITE),box([.13,.2,.13],[-.17,.4,.08],GREY),rod([0,.7,0],[0,1.05,0],.012,STEEL),solar(.34,.3,[.13,1.04,0],[.5,0,.2]),box([.3,.3,.02],[-.2,.98,0],WHITE,[.5,0,-.2]),tube(.3,.55,.045,.06,WHITE,[.05,-.2],10),tube(.1,.24,.08,.05,DARK),ball(.07,[-.08,.36,-.18],GOLD,12))],
  zond:()=>[solid('service',tube(-.4,.1,.22,.2,GREEN),tube(-.5,-.4,.25,.22,GREY),solar(.6,.2,[.55,-.15,0]),solar(.6,.2,[-.55,-.15,0]),dish(.12,[0,.2,.28],[1.2,0,0])),solid('capsule',tube(.1,.4,.21,.13,GREY),ball(.13,[0,.4,0],GREY),tube(.08,.1,.2,.21,BRICK))],
  csm:()=>command(),
  apollo:()=>[...command(),...lunar()],
  apollorover:()=>[...command(),...lunar()],
  orion:()=>[solid('command',tube(-.05,.32,.24,.24,WHITE),tube(.32,.38,.27,.27,GREY),tube(-.2,-.05,.1,.05,DARK),ring(4,a=>put(mergeGeometries(solar(.62,.17,[.58,.1,0])),[],[0,-a,0]),Math.PI/4)),solid('capsule',tube(.38,.42,.27,.27,BRICK),tube(.42,.72,.27,.09,STEEL),tube(.72,.76,.09,.09,DARK))],
  luna16:()=>[lander(ring(4,a=>ball(.14,[Math.cos(a)*.2,.3,Math.sin(a)*.2],STEEL,14)),tube(.36,.5,.2,.18,GREEN),legs(4,.24,.32,.02,.5,STEEL,0,.07),rod([.2,.45,.2],[.42,.12,.42],.02,GREY),tube(.08,.2,.09,.05,DARK)),solid('ascent',ball(.1,[0,.6,0],GREY),ring(3,a=>ball(.08,[Math.cos(a)*.13,.58,Math.sin(a)*.13],GREY,12)),tube(.66,.8,.09,.08,GREEN)),solid('capsule',ball(.09,[0,.87,0],STEEL,16))],
  lunokhod:()=>[lander(ring(4,a=>ball(.13,[Math.cos(a)*.2,.26,Math.sin(a)*.2],STEEL,14)),box([.5,.05,.4],[0,.4,0],GREEN),legs(4,.24,.3,.02,.46,STEEL,0,.06),box([.5,.015,.1],[.48,.22,.12],GREY,[0,0,-.75]),box([.5,.015,.1],[.48,.22,-.12],GREY,[0,0,-.75]))],
  change:()=>[lander(box([.42,.24,.42],[0,.36,0],GOLD),box([.3,.04,.3],[0,.5,0],GREY),legs(4,.24,.42,.02,.55,STEEL,Math.PI/4,.06),solar(.4,.3,[.42,.52,0],[Math.PI/2,0,0]),solar(.4,.3,[-.42,.52,0],[Math.PI/2,0,0]),tube(.12,.24,.1,.05,DARK))],
  changereturn:()=>[solid('cabin',tube(1.35,1.4,.19,.21,BRICK),tube(1.4,1.6,.21,.09,GREY)),solid('command',tube(.95,1.35,.22,.22,GOLD),solar(.6,.2,[.55,1.15,0]),solar(.6,.2,[-.55,1.15,0])),lander(box([.42,.22,.42],[0,.32,0],GOLD),legs(4,.24,.38,.02,.55,STEEL,Math.PI/4,.06),solar(.3,.3,[.4,.4,0],[Math.PI/2,0,0]),solar(.3,.3,[-.4,.4,0],[Math.PI/2,0,0]),rod([.2,.42,.2],[.45,.1,.35],.015,GREY),tube(.1,.22,.1,.05,DARK)),solid('ascent',tube(.44,.7,.17,.17,STEEL),ball(.08,[.15,.55,.1],GREY),ball(.08,[-.15,.55,-.1],GREY),tube(.7,.78,.08,.08,GREY))],
  vikram:()=>[lander(put(tint(new T.CylinderGeometry(.22,.3,.36,4),GOLD),[0,.36,0],[0,Math.PI/4,0]),legs(4,.24,.36,.02,.5,STEEL,Math.PI/4,.06),ring(3,a=>solar(.3,.26,[Math.cos(a)*.21,.38,Math.sin(a)*.21],[0,Math.PI/2-a,0])),box([.24,.015,.44],[0,.15,.4],GREY,[.5,0,0]),rod([.1,.54,.1],[.1,.72,.1],.01,STEEL))],
  slim:()=>[lander(box([.5,.3,.36],[0,.3,0],GOLD),solar(.48,.28,[0,.31,.185]),tube(.02,.16,.08,.05,DARK,[.12,0]),tube(.02,.16,.08,.05,DARK,[-.12,0]),ring(4,a=>ball(.04,[Math.cos(a)*.24,.13,Math.sin(a)*.18],GREY,8),Math.PI/4))],
  novac:()=>[lander(put(tint(new T.CylinderGeometry(.17,.17,.72,6),WHITE),[0,.6,0]),solar(.17,.5,[0,.62,.15]),solar(.17,.5,[.13,.62,-.075],[0,Math.PI*2/3,0]),legs(6,.15,.36,.02,.42,STEEL,0,.045),tube(.12,.24,.08,.05,DARK),dish(.08,[.12,1.02,0],[0,0,-.8]))],
  blueghost:()=>[lander(put(tint(new T.CylinderGeometry(.34,.34,.2,8),GOLD),[0,.32,0]),box([.62,.02,.62],[0,.43,0],DARK),solar(.3,.24,[.2,.56,0],[0,Math.PI/2,0]),solar(.3,.24,[-.2,.56,0],[0,Math.PI/2,0]),legs(4,.32,.4,.02,.6,STEEL,Math.PI/4,.07),rod([.2,.43,.2],[.2,.78,.2],.01,STEEL),tube(.12,.22,.09,.05,DARK))],
  smalllander:()=>[lander(put(tint(new T.CylinderGeometry(.22,.26,.34,8),WHITE),[0,.36,0]),ring(4,a=>solar(.17,.26,[Math.cos(a)*.25,.38,Math.sin(a)*.25],[0,Math.PI/2-a,0]),Math.PI/4),legs(4,.22,.34,.02,.46,STEEL,0,.05),tube(.1,.2,.08,.05,DARK))]
}
const wheel=(x,z,r=.1)=>put(tint(new T.TorusGeometry(r*.8,r*.24,6,16),GREY),[x,r,z])
const rovers={
  // Two seats, four wire wheels and the umbrella-like antenna
  apollorover:()=>solid('rover',[[-.34,.2],[.34,.2],[-.34,-.2],[.34,-.2]].map(([x,z])=>[wheel(x,z,.13),box([.24,.012,.09],[x,.27,z],FOIL)]),box([.86,.03,.26],[0,.18,0],STEEL),[-.1,.1].map(z=>[box([.14,.02,.13],[-.05,.3,z],WHITE),box([.02,.2,.13],[-.13,.4,z],WHITE)]),box([.1,.16,.12],[.17,.28,0],GREY),rod([.4,.18,0],[.4,.62,0],.008,STEEL),dish(.13,[.4,.6,0],[0,0,Math.PI-.6],GOLD),box([.14,.16,.24],[-.35,.3,0],WHITE)),
  lunokhod:()=>solid('rover',[-.3,-.1,.1,.3].map(x=>[wheel(x,.22,.09),wheel(x,-.22,.09)]),put(tint(new T.CylinderGeometry(.3,.2,.24,18),STEEL),[0,.32,0]),put(tint(new T.CylinderGeometry(.31,.31,.02,18),BLUE),[-.33,.62,0],[0,0,1.25]),rod([.24,.4,.1],[.36,.44,.1],.03,BLACK),rod([.24,.4,-.1],[.36,.44,-.1],.03,BLACK),rod([.1,.42,.12],[.1,.75,.12],.008,STEEL),tube(.7,.8,.02,.05,GOLD,[.1,.12],10)),
  change:()=>solid('rover',[-.22,0,.22].map(x=>[wheel(x,.2,.075),wheel(x,-.2,.075)]),box([.4,.16,.28],[0,.24,0],GOLD),solar(.26,.28,[.3,.36,0],[Math.PI/2,.35,0]),solar(.26,.28,[-.3,.36,0],[Math.PI/2,-.35,0]),rod([.14,.3,0],[.14,.62,0],.012,STEEL),box([.05,.05,.16],[.14,.63,0],WHITE)),
  vikram:()=>solid('rover',[-.2,0,.2].map(x=>[wheel(x,.17,.07),wheel(x,-.17,.07)]),box([.42,.12,.26],[0,.2,0],GOLD),solar(.4,.3,[0,.42,-.14],[.25,0,0]))
}
const roverOf={apollorover:'apollorover',lunokhod:'lunokhod',change:'change',vikram:'vikram'}

function glow(r,h){
  const g=new T.ConeGeometry(r,h,14,1,true).rotateX(Math.PI).translate(0,-h/2,0),colours=[]
  for(let i=0;i<g.attributes.position.count;i++){const k=1+g.attributes.position.getY(i)/h;colours.push(1,.4+.5*k,.1+.6*k*k,k*k*.8)}
  g.setAttribute('color',new T.Float32BufferAttribute(colours,4))
  return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
}
/** The rocket of a mission, one unit tall, with its stages by name. */
export function rocket(name){
  const [height,...stages]=rockets[name](),group=new T.Group(),inner=new T.Group(),wide=name==='sls'?2.6:name==='saturnv'?3.2:Math.min(1.3,height*.032)
  const flame=glow(wide,height*.3)
  flame.position.y=-2
  inner.add(...stages,flame)
  inner.scale.setScalar(1/height)
  inner.position.y=-.5
  group.add(inner)
  return {group,stages:Object.fromEntries(stages.map(s=>[s.name,s])),flame,height}
}
/** The spacecraft and lander, with its parts by name: command, service, capsule, descent, ascent. */
export function spacecraft(name){
  const group=new T.Group(),parts=Object.fromEntries(craft[name]().map(p=>[p.name,p]))
  group.add(...Object.values(parts))
  return {group,parts}
}
/** An astronaut with the backpack, for the walks. */
const astronaut=()=>solid('rover',[-.07,.07].map(z=>[tube(0,.36,.055,.065,WHITE,[0,z],10),box([.16,.05,.09],[.02,.025,z],GREY)]),tube(.34,.72,.13,.14,WHITE,[0,0],14),box([.14,.42,.26],[-.17,.6,0],WHITE),ball(.12,[0,.84,0],WHITE,16),ball(.1,[.045,.84,0],GOLD,16),[-1,1].map(s=>[rod([0,.68,s*.15],[.08,.46,s*.21],.045,WHITE),rod([.08,.46,s*.21],[.24,.42,s*.17],.04,WHITE)]))
/** The launch pad: a slab and the tower beside the rocket, one unit tall. */
export const pad=()=>solid('pad',tube(-.03,0,.34,.3,GREY,[0,0],8),box([.09,1.02,.09],[-.2,.51,0],RED),[.3,.55,.8].map(y=>box([.16,.02,.03],[-.1,y,0],GREY)))
export const rover=name=>name==='walk'?astronaut():roverOf[name]?rovers[roverOf[name]]():null
export function flame(){const f=glow(.09,.5);f.visible=false;return f}
/** Three round parachutes for the way down to the sea. */
export function parachutes(n=3){
  const group=new T.Group()
  group.add(solid('chutes',ring(n,a=>{
    const x=n>1?Math.cos(a)*.42:0,z=n>1?Math.sin(a)*.42:0,parts=[]
    for(let i=0;i<8;i++)parts.push(put(tint(new T.SphereGeometry(.42,3,6,i*Math.PI/4,Math.PI/4,0,1.35),i%2?WHITE:ORANGE),[x,1.25,z]),rod([x+Math.cos(i*Math.PI/4)*.4,1.36,z+Math.sin(i*Math.PI/4)*.4],[0,.5,0],.004,WHITE))
    return parts
  })))
  return group
}
export const models={rockets:Object.keys(rockets),craft:Object.keys(craft)}
