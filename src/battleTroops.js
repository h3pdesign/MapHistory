import * as T from 'three'
import {finish} from './seaLight.js'
import {landAir,castShadow,shadowMaterial} from './battleLand.js'

// The troops of a land battle: small figures that march, ride, aim and wave. A man is one unit high here and looks along +x.
// Each corner knows the limb it belongs to, and where it goes when the man takes aim. The shader does the rest.
const BODY=0,LEFT=1,RIGHT=2,FLAG=4,FORE=5,HIND=6
const skin='#c99b78',black='#26221f',wood='#6a4326',steel='#a9adb0',white='#e6e1d3',leather='#5a3f2a'
const COAT='coat'

function puppet(){
  const pos=[],nor=[],aim=[],col=[],limb=[],colour=new T.Color()
  const body={
    add(g,paint,part=BODY,taken){
      if(g.index)g=g.toNonIndexed()
      const p=g.attributes.position,n=g.attributes.normal,q=taken?.isBufferGeometry?taken.toNonIndexed().attributes.position:taken?p.clone().applyMatrix4(taken):p,own=paint===COAT||paint===FLAG
      if(!own)colour.set(paint)
      for(let i=0;i<p.count;i++){
        pos.push(p.getX(i),p.getY(i),p.getZ(i));aim.push(q.getX(i),q.getY(i),q.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i))
        col.push(...own?[1,1,1,1]:[colour.r,colour.g,colour.b,0]);limb.push(part)
      }
      return body
    },
    made(){
      const g=new T.InstancedBufferGeometry()
      for(const [name,list,size] of [['position',pos,3],['aAim',aim,3],['normal',nor,3],['aColour',col,4],['aLimb',limb,1]])g.setAttribute(name,new T.Float32BufferAttribute(list,size))
      return g
    }
  }
  return body
}
const box=(x,y,z,a,b,c)=>new T.BoxGeometry(a,b,c).translate(x,y,z)
/** A round bar between two points. */
function bar(from,to,r,end=r,sides=5){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),g=new T.CylinderGeometry(end,r,d.length(),sides,1)
  return g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).setPosition(a.add(b).multiplyScalar(.5)))
}
const move=(x,y,z,tilt=0)=>new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationZ(tilt))

function hat(b,kind,y=.93,x=0,fine=true){
  const n=fine?8:5,round=(r,h,at,paint,top=r)=>b.add(new T.CylinderGeometry(top,r,h,n).translate(x,y+at,0),paint)
  if(kind==='shako'){round(.062,.13,.075,black,.07);if(fine){b.add(box(x+.066,y+.03,0,.05,.012,.09),black);b.add(bar([x+.05,y+.14,0],[x+.05,y+.22,0],.014,.01),COAT);b.add(box(x+.066,y+.09,0,.012,.045,.045),'#c9a24a')}}
  else if(kind==='bearskin'){b.add(new T.SphereGeometry(.088,n,5).scale(1,1.35,1).translate(x,y+.1,0),black);if(fine)b.add(bar([x,y+.12,.08],[x,y+.25,.07],.014,.008),COAT)}
  else if(kind==='bicorne'){b.add(new T.SphereGeometry(.085,n,4,0,Math.PI*2,0,Math.PI/2).scale(.62,1.25,1.75).translate(x,y+.015,0),black);if(fine)b.add(box(x+.05,y+.06,0,.02,.05,.03),COAT)}
  else if(kind==='kepi'){round(.066,.06,.035,COAT,.056);if(fine)b.add(box(x+.075,y+.012,0,.055,.012,.09),black)}
  else if(kind==='pickel'){b.add(new T.SphereGeometry(.072,n,4,0,Math.PI*2,0,Math.PI/2).scale(1,1.1,1).translate(x,y,0),black);b.add(new T.ConeGeometry(.013,.075,4).translate(x,y+.11,0),'#c9a24a');if(fine){b.add(box(x+.07,y+.008,0,.04,.01,.09),black);b.add(box(x+.066,y+.04,0,.012,.035,.04),'#c9a24a')}}
  else if(kind==='helmet'){b.add(new T.SphereGeometry(.082,n,4,0,Math.PI*2,0,Math.PI/2).scale(1.08,1,1).translate(x,y-.01,0),'#4d5136')}
  else if(kind==='stahlhelm'){b.add(new T.SphereGeometry(.08,n,4,0,Math.PI*2,0,Math.PI/2).scale(1.1,1,1).translate(x,y-.005,0),'#474d49');round(.098,.03,-.015,'#474d49',.082)}
  else if(kind==='broad'){round(.12,.014,.012,'#4a3a2c');round(.062,.08,.055,'#4a3a2c',.05);if(fine)b.add(bar([x-.02,y+.05,.06],[x-.13,y+.09,.07],.02,.008),COAT)}
  else if(kind==='slouch'){round(.112,.014,.012,'#8a7a5e');round(.06,.07,.05,'#8a7a5e',.052)}
  else if(kind==='turban'){b.add(new T.SphereGeometry(.088,n,5).scale(1,.72,1).translate(x,y+.03,0),white);b.add(new T.SphereGeometry(.04,5,4).translate(x,y+.09,0),'#9a3328')}
  else if(kind==='crest'){b.add(new T.SphereGeometry(.072,n,4,0,Math.PI*2,0,Math.PI/2).translate(x,y,0),steel);b.add(new T.TorusGeometry(.07,.022,4,6,Math.PI*.95).translate(x,y+.03,0),black)}
}
const long={musket:.86,rifle:.76,short:.62}
/** arms: musket, rifle, short, pike or flag */
function man({head='shako',arms='musket',legs='#d9d3c2',pack='#8a6a45',belts=white,skirt=true,fine=true}){
  const b=puppet()
  for(const [z,part] of [[-.055,LEFT],[.055,RIGHT]]){
    b.add(bar([0,.48,z],[.005,.09,z],.05,.036,fine?6:4),legs,part)
    b.add(box(.03,.03,z,.135,.06,.062),black,part)
    if(fine)b.add(bar([.004,.2,z],[.004,.05,z],.043,.045,6),black,part)
  }
  b.add(new T.CylinderGeometry(.088,.076,.33,fine?8:5).scale(.8,1,1.15).translate(0,.64,0),COAT)
  if(skirt)b.add(new T.CylinderGeometry(.078,.11,.14,fine?8:5,1,true).scale(.85,1,1.1).translate(-.012,.44,0),COAT)
  if(fine){
    b.add(new T.SphereGeometry(.058,8,6).scale(.95,1.15,.88).translate(.008,.89,0),skin)
    b.add(bar([0,.79,0],[0,.86,0],.034,.03,6),COAT)
    if(belts){b.add(box(.012,.64,0,.15,.3,.024).applyMatrix4(new T.Matrix4().makeTranslation(0,.64,0).multiply(new T.Matrix4().makeRotationX(.62)).multiply(new T.Matrix4().makeTranslation(0,-.64,0))),belts);b.add(box(.012,.64,0,.148,.3,.024).applyMatrix4(new T.Matrix4().makeTranslation(0,.64,0).multiply(new T.Matrix4().makeRotationX(-.62)).multiply(new T.Matrix4().makeTranslation(0,-.64,0))),belts)}
    if(pack){b.add(box(-.115,.67,0,.085,.17,.17),pack);b.add(bar([-.115,.785,-.1],[-.115,.785,.1],.032,.032,6),'#8f8b80')}
  }else{
    b.add(new T.OctahedronGeometry(.066).translate(.005,.89,0),skin)
    if(pack)b.add(box(-.11,.67,0,.08,.2,.16),pack)
  }
  hat(b,head,.92,0,fine)
  const arm=(from,to)=>bar(from,to,.034,.026,fine?5:3)
  if(arms==='pike'){
    b.add(arm([0,.76,.1],[.09,.6,.09]),COAT).add(arm([0,.76,-.1],[.1,.74,.02]),COAT)
    b.add(bar([.1,.02,.06],[.1,2.5,.06],.011,.009,4),wood,BODY,move(-.35,.72,0,-1.35)).add(new T.ConeGeometry(.024,.12,4).translate(.1,2.55,.06),steel,BODY,move(-.35,.72,0,-1.35))
  }else if(arms==='flag'){
    b.add(arm([0,.76,.1],[.1,.62,.05]),COAT).add(arm([0,.76,-.1],[.1,.78,.0]),COAT)
    b.add(bar([.1,.1,.03],[.1,1.85,.03],.014,.011,5),wood)
    const cloth=new T.PlaneGeometry(.62,.46,fine?8:4,2).translate(-.31,1.58,.03)
    b.add(cloth.translate(.1,0,0),FLAG,FLAG)
  }else{
    // Shouldered on the march; the same piece levelled when he fires
    const l=long[arms],piece=[[bar([-.05,.5,.1],[-.1,.74,.1],.022,.02,4),wood],[bar([-.1,.74,.1],[-.1-.22*l,.74+l*.72,.1],.016,.011,fine?5:3),wood],[bar([-.095-.2*l,.74+l*.66,.1],[-.1-.33*l,.74+l*1.02,.1],.009,.006,4),steel]]
    const level=new T.Matrix4().makeTranslation(.1,.8,.045).multiply(new T.Matrix4().makeRotationZ(-1.87)).multiply(new T.Matrix4().makeTranslation(.09,-.66,-.1))
    for(const [g,paint] of piece)b.add(g,paint,BODY,level)
    b.add(arm([0,.77,.1],[-.03,.56,.12]),COAT,BODY,arm([0,.77,.1],[.14,.76,.05])).add(arm([0,.77,-.1],[.03,.56,-.12]),COAT,BODY,arm([0,.77,-.1],[.34,.78,.03]))
  }
  return b.made()
}
function rider({head='shako',legs='#d9d3c2',horse='#5b3d28',fine=true,sabre=true}){
  const b=puppet(),n=fine?7:4
  for(const [x,z,part] of [[.36,-.1,FORE],[.36,.1,HIND],[-.4,-.1,HIND],[-.4,.1,FORE]]){
    b.add(bar([x,.66,z],[x+(x>0?.02:-.05),.36,z],.062,.036,fine?5:3),horse,part);b.add(bar([x+(x>0?.02:-.05),.36,z],[x,.05,z],.034,.028,fine?5:3),horse,part)
    if(fine)b.add(box(x+.012,.025,z,.09,.05,.066),black,part)
  }
  b.add(new T.SphereGeometry(.2,fine?9:6,fine?6:4).scale(2.55,1,.9).translate(-.02,.78,0),horse)
  b.add(bar([.36,.84,0],[.66,1.22,0],.135,.075,n),horse)
  b.add(bar([.62,1.24,0],[.88,1.08,0],.078,.045,n),horse)
  b.add(bar([-.5,.86,0],[-.66,.42,0],.05,.015,4),black)
  if(fine){b.add(box(.45,1.06,0,.06,.38,.03).applyMatrix4(new T.Matrix4().makeTranslation(-.06,.03,0)),black);b.add(new T.ConeGeometry(.022,.07,4).translate(.63,1.33,.035),horse);b.add(new T.ConeGeometry(.022,.07,4).translate(.63,1.33,-.035),horse)}
  b.add(box(-.05,.95,0,.42,.05,.37),COAT)
  for(const z of [-.2,.2]){b.add(bar([-.03,1.02,z*.6],[.13,.78,z*1.08],.06,.05,fine?5:3),legs);b.add(bar([.13,.78,z*1.08],[.05,.5,z*1.1],.045,.034,fine?5:3),black);if(fine)b.add(box(.09,.485,z*1.1,.13,.045,.055),black)}
  b.add(new T.CylinderGeometry(.09,.078,.36,n).scale(.8,1,1.15).translate(-.04,1.2,0),COAT)
  b.add(fine?new T.SphereGeometry(.058,8,6).scale(.95,1.15,.88).translate(-.03,1.46,0):new T.OctahedronGeometry(.066).translate(-.03,1.46,0),skin)
  hat(b,head,1.49,-.035,fine)
  b.add(bar([-.03,1.34,-.1],[.14,1.12,-.04],.034,.028,4),COAT)
  if(sabre){
    const up=new T.Matrix4().makeTranslation(-.02,1.32,.11).multiply(new T.Matrix4().makeRotationZ(1.05)).multiply(new T.Matrix4().makeTranslation(.02,-1.32,-.11))
    b.add(bar([-.02,1.33,.11],[.13,1.14,.14],.034,.028,4),COAT,BODY,up);b.add(bar([.13,1.14,.14],[.1,1.62,.16],.011,.006,4),steel,BODY,up)
  }
  return b.made()
}
function tank({fine=true}){
  const b=puppet(),paint=COAT,dark='#2c2c28',side=(z)=>{
    const s=new T.Shape([[-1.42,.28],[-1.2,.06],[1.05,.06],[1.45,.36],[1.4,.5],[-1.38,.5]].map(p=>new T.Vector2(...p)))
    b.add(new T.ExtrudeGeometry(s,{depth:.24,bevelEnabled:false}).translate(0,0,z-.12),dark)
    if(fine)for(let i=0;i<6;i++)b.add(new T.CylinderGeometry(.13,.13,.27,8).rotateX(Math.PI/2).translate(-1+i*.4,.2,z),paint)
  }
  side(.5);side(-.5)
  const hull=new T.Shape([[-1.4,.34],[1.3,.32],[1.42,.5],[.72,.86],[-1.25,.86],[-1.42,.6]].map(p=>new T.Vector2(...p)))
  b.add(new T.ExtrudeGeometry(hull,{depth:.86,bevelEnabled:false}).translate(0,0,-.43),paint)
  b.add(new T.CylinderGeometry(.36,.46,.34,fine?10:6).scale(1.15,1,1).translate(.02,1.02,0),paint)
  b.add(bar([.4,1.03,0],[1.5,1.05,0],.052,.042,6),paint);b.add(bar([1.45,1.05,0],[1.56,1.05,0],.06,.06,6),dark)
  if(fine){b.add(new T.CylinderGeometry(.13,.14,.08,8).translate(-.12,1.22,.12),paint);b.add(box(-1.1,.93,0,.4,.14,.5),'#6b6147');b.add(bar([-.3,1.2,-.25],[-.36,2,-.25],.008,.004,3),dark)}
  return b.made()
}
function boat({fine=true}){
  const b=puppet(),grey='#6d7672'
  b.add(box(0,.1,0,3.1,.3,1.06),grey);for(const z of [-.52,.52])b.add(box(0,.42,z,3.1,.42,.06),grey)
  b.add(box(1.58,.42,0,.07,.62,1.02),'#7c8580');b.add(box(-1.5,.42,0,.1,.42,1.04),grey);b.add(box(-1.05,.52,.2,.35,.5,.35),'#5c6460')
  for(let i=0;i<(fine?16:8);i++){
    const x=-.55+Math.floor(i/(fine?4:2))*.47,z=((i%(fine?4:2))-(fine?1.5:.5))*(fine?.24:.45)
    b.add(new T.CylinderGeometry(.08,.09,.3,5).translate(x,.52,z),COAT);b.add(new T.SphereGeometry(.085,fine?6:5,3,0,Math.PI*2,0,Math.PI/2).translate(x,.7,z),'#4d5136');if(fine)b.add(new T.SphereGeometry(.05,5,4).translate(x+.015,.69,z),skin)
  }
  return b.made()
}
function warship({fine=true}){
  const b=puppet(),grey='#7d868b',dark='#5a6166',plan=new T.Shape([[-4.4,-.42],[-4.6,0],[-4.4,.42],[1.4,.56],[3.4,.34],[4.8,0],[3.4,-.34],[1.4,-.56]].map(p=>new T.Vector2(...p)))
  b.add(new T.ExtrudeGeometry(plan,{depth:.62,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-.1,0),grey)
  b.add(box(.9,.75,0,1.3,.5,.6),grey);b.add(box(1.1,1.15,0,.6,.45,.46),grey);b.add(bar([.75,1.2,0],[.75,2.4,0],.05,.02,5),dark)
  for(const x of [-.4,-1.4])b.add(new T.CylinderGeometry(.19,.21,.8,8).scale(1.35,1,1).translate(x,.95,0),dark)
  b.add(box(-2.1,.68,0,.9,.36,.55),grey)
  for(const [x,y,s] of [[2.9,.62,1],[2.1,.9,1],[-3,.62,-1],[-3.7,.6,-1]]){b.add(box(x,y,0,.42,.24,.42),grey);b.add(bar([x+.15*s,y+.04,0],[x+.85*s,y+.14,0],.036,.03,5),dark)}
  return b.made()
}

const vertex=`
attribute vec3 aAim;attribute vec4 aColour;attribute float aLimb;
attribute vec4 iAt,iPose;attribute vec3 iTint;
${landAir}${castShadow}
uniform float uBuoy;
vec3 posed(out float ground,out vec2 turned){
  // iAt: x, z, way he looks, height of a man. iPose: step, pace, aim, own number.
  float pace=iPose.y,seed=iPose.w;
  vec3 p=mix(position,aAim,iPose.z);
  if(aLimb==1.||aLimb==2.){
    float a=sin(iPose.x+(aLimb==2.?3.14159:0.))*.62*pace,k=p.y-.48;
    p=vec3(p.x+sin(a)*k,.48+cos(a)*k,p.z);
  }else if(aLimb==5.||aLimb==6.){
    float a=sin(iPose.x*1.15+(aLimb==6.?2.1:0.)+(p.x>0.?.6:0.))*.66*pace,k=p.y-.68,x=p.x>0.?.36:-.4;
    p=vec3(x+(p.x-x)+sin(a)*k,.68+cos(a)*k,p.z);
  }else if(aLimb==4.){
    float k=.1-p.x;
    p.z+=k*(.16*sin(k*9.-uTime*5.+seed*9.)+.1*sin(k*17.-uTime*7.3+p.y*3.));
    p.y-=k*k*.16;
  }
  p.y+=abs(sin(iPose.x))*.035*pace;
  p.x+=(p.y*.055)*pace;
  // Men are not all of one height, and never stand quite still.
  p*=.94+.12*fract(seed*7.7);
  p.x+=sin(uTime*(.7+seed)+seed*40.)*.012*p.y*(1.-uBuoy);
  float c=cos(iAt.z),s=sin(iAt.z);
  ground=landAt(iAt.xy).x;
  if(uBuoy>.5){float w=sin(uTime*1.3+seed*20.)*.05;p.y+=sin(uTime*1.1+seed*30.)*.05+p.x*w*.6-.06;p.y+=p.z*sin(uTime*.9+seed*11.)*.05;}
  turned=vec2(c,s);
  return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)*iAt.w+vec3(iAt.x,ground,iAt.y);
}
`
const most=2200
/**
 * @param dress for each army {foot, horse, legs, coat, arms, pikes, horses}
 * @param kinds what is needed: a set of foot, pike, flag, horse, tank, boat, ship
 */
export function troops(scene,uniforms,{colours,dress,kinds,phone}){
  const shared={...uniforms},made=[],bins={}
  const materials=buoy=>{
    const own={...shared,uBuoy:{value:buoy}}
    const look=new T.ShaderMaterial({uniforms:own,side:T.DoubleSide,vertexShader:`${vertex}
varying vec3 vC,vN,vW;varying float vLow,vAbove,vShade;
void main(){
  float ground;vec2 r;vec3 p=posed(ground,r);
  vN=vec3(r.x*normal.x-r.y*normal.z,normal.y,r.y*normal.x+r.x*normal.z);
  vC=mix(aColour.rgb,iTint,aColour.a)*(.86+.28*fract(iPose.w*31.7));
  vW=p;vLow=landAt(iAt.xy).y;vAbove=p.y-ground;vShade=cloudShade(iAt.xy)*(.62+.38*smoothstep(0.,.5,position.y));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,fragmentShader:`varying vec3 vC,vN,vW;varying float vLow,vAbove,vShade;
${landAir}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(inAir(litBy(vC,n,vShade)*(.8+.2*vShade),vW,vLow,vAbove),1.);
${finish}}`})
    const dark=shadowMaterial(own,`${vertex}void main(){float g;vec2 r;vec3 p=laidDown(posed(g,r),g);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)
    made.push(look,dark)
    return [look,dark]
  }
  const ashore=materials(0),afloat=materials(1),tints=colours.map(c=>new T.Color(c))
  function bin(key,build,pair,room){
    const levels=[true,false].map(fine=>{
      const g=build(fine),at=new T.InstancedBufferAttribute(new Float32Array(room*4),4),pose=new T.InstancedBufferAttribute(new Float32Array(room*4),4),tint=new T.InstancedBufferAttribute(new Float32Array(room*3),3)
      for(const [name,a] of [['iAt',at],['iPose',pose],['iTint',tint]]){a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)}
      const meshes=pair.map(m=>new T.Mesh(g,m))
      meshes.forEach((m,i)=>{m.frustumCulled=false;m.renderOrder=i;scene.add(m)})
      made.push(g)
      return {g,at,pose,tint,meshes,n:0,room}
    })
    bins[key]=levels
  }
  colours.forEach((_,a)=>{
    const d=dress[a]||dress[0],room=most
    if(kinds.has('foot'+a)){
      bin('foot'+a,fine=>man({head:d.foot,arms:d.arms,legs:d.legs,belts:d.belts,pack:d.pack,skirt:d.skirt,fine}),ashore,room)
      bin('flag'+a,fine=>man({head:d.foot,arms:'flag',legs:d.legs,belts:d.belts,pack:d.pack,skirt:d.skirt,fine}),ashore,60)
      if(d.pikes)bin('pike'+a,fine=>man({head:d.foot,arms:'pike',legs:d.legs,belts:null,pack:null,skirt:true,fine}),ashore,room)
    }
    if(kinds.has('horse'+a))for(const [i,colour] of ['#5a3b26','#3a2a20','#7a6450'].entries())bin('horse'+a+i,fine=>rider({head:d.horse||d.foot,legs:d.legs,horse:colour,fine}),ashore,400)
  })
  if(kinds.has('tank'))bin('tank',fine=>tank({fine}),ashore,200)
  if(kinds.has('boat'))bin('boat',fine=>boat({fine}),afloat,300)
  if(kinds.has('ship'))bin('ship',fine=>warship({fine}),afloat,40)
  return {
    begin(){for(const k in bins)for(const l of bins[k])l.n=0},
    /** One figure. fine draws every strap, otherwise only what shows from afar. */
    put(kind,fine,army,x,z,yaw,size,step,pace,aim,seed){
      const l=bins[kind]?.[fine?0:1]
      if(!l||l.n>=l.room)return
      const i=l.n++,c=dress[army]?.coat?.[Math.floor(seed*97)%dress[army].coat.length]
      l.at.setXYZW(i,x,z,yaw,size);l.pose.setXYZW(i,step,pace,aim,seed)
      const tint=c||tints[army]
      l.tint.setXYZ(i,tint.r,tint.g,tint.b)
    },
    end(){
      for(const k in bins)for(const l of bins[k]){
        l.g.instanceCount=l.n
        for(const m of l.meshes)m.visible=l.n>0
        if(l.n)for(const a of [l.at,l.pose,l.tint]){a.clearUpdateRanges();a.addUpdateRange(0,l.n*a.itemSize);a.needsUpdate=true}
      }
    },
    dispose(){for(const x of made)x.dispose()}
  }
}
