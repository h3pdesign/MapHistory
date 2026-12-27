import * as T from 'three'
import {DARK,GREEN,GREY,RED,STEEL,WHITE,box,put,ring,rocketHeight,rod,solid,tint,tube} from './craft.js'

/* Launch pads in metres. The foot of the rocket stands at height 0, x points east and z south. Towers, tables and ramps
   follow photographs and published sizes, in simple forms. What stands farther around them comes from base.js. */
const CONCRETE='#b3aea3',PALE='#c4bfb3',SOOT='#4d4843',BRICK='#85705f'
/** A block with a different outline at its bottom and its top: four corners [x, z] each, in turn. */
export function block(low,y0,high,y1,colour,foot=1){
  const a=low.map(([x,z])=>[x,y0,z]),b=high.map(([x,z])=>[x,y1,z]),at=[]
  const face=(p,q,r,s)=>at.push(...p,...q,...r,...p,...r,...s)
  for(let i=0;i<4;i++){const j=(i+1)%4;face(a[i],a[j],b[j],b[i])}
  face(...b);face(...[...a].reverse())
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(at.length/3*2),2))
  g.computeVertexNormals()
  tint(g,colour)
  // Darker toward the foot, where less light comes
  if(foot<1){const c=g.attributes.color;for(let i=0;i<c.count;i++)if(at[i*3+1]===y0)c.setXYZ(i,c.getX(i)*foot,c.getY(i)*foot,c.getZ(i)*foot)}
  return g
}
const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
/** An open steel tower: corner posts, floors and braces. */
const lattice=(x,z,w,h,colour,step=w,y=0,d=w)=>{
  const parts=[],n=Math.max(2,Math.round(h/step)),a=w/2,b=d/2,corner=[[-a,-b],[a,-b],[a,b],[-a,b]],t=w*.055
  for(const [u,v] of corner)parts.push(box([t,h,t],[x+u,y+h/2,z+v],colour))
  for(let i=0;i<=n;i++)parts.push(box([w,t*.6,d],[x,y+h*i/n,z],colour))
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){const [c,e]=corner[k],[f,g]=corner[(k+1)%4],up=i%2?[1,0]:[0,1];parts.push(rod([x+c,y+h*(i+up[0])/n,z+e],[x+f,y+h*(i+up[1])/n,z+g],t*.3,colour))}
  return parts
}
/** A slender mast of three legs with a rod on top. */
export const mast=(x,z,h,y=0,colour=WHITE)=>{
  const r=h*.024,n=9,at=(k,i)=>{const s=r*(1-.72*i/n),a=k*2.094;return [x+Math.cos(a)*s,y+h*.84*i/n,z+Math.sin(a)*s]},parts=[]
  for(let k=0;k<3;k++){parts.push(rod(at(k,0),at(k,n),h*.0028,colour));for(let i=0;i<n;i++)parts.push(rod(at(k,i),at((k+1)%3,i+1),h*.0014,colour))}
  return [...parts,rod([x,y+h*.83,z],[x,y+h,z],h*.0026,colour,h*.0008)]
}
/** A bridge from the tower to the rocket. */
const arm=(x0,x1,y,z,colour,t=1.4)=>{
  const n=Math.max(2,Math.round(Math.abs(x1-x0)/t/1.6)),parts=[-1,1].flatMap(s=>[-1,1].map(q=>box([Math.abs(x1-x0),t*.13,t*.13],[(x0+x1)/2,y+q*t*.6,z+s*t*.5],colour)))
  for(let i=0;i<n;i++)for(const s of [-1,1])parts.push(rod([lerp(x0,x1,i/n),y-t*.6,z+s*t*.5],[lerp(x0,x1,(i+1)/n),y+t*.6,z+s*t*.5],t*.05,colour))
  return [...parts,box([Math.abs(x1-x0),t*.06,t],[(x0+x1)/2,y-t*.6,z],colour),box([t*.8,t*1.5,t*1.3],[x1+Math.sign(x0-x1)*t*.4,y,z],GREY)]
}
const lerp=(a,b,k)=>a+(b-a)*k
/** Concrete slabs around the rocket, with joints, and the channel for the flames; the table on which the rocket stands is as high as the given depth. */
const apron=(r,deep,trench=r*.13)=>{
  const y=-deep,n=Math.max(3,Math.round(r/9)),lines=[]
  for(let i=-n+1;i<n;i++){const p=r*i/n,l=2*Math.sqrt(Math.max(0,1.35*r*r-p*p));lines.push(box([.22,.05,Math.min(2*r,l)],[p,y+.08,0],SOOT),box([Math.min(2*r,l),.05,.22],[0,y+.08,p],SOOT))}
  const cut=r*.42,flat=(q,h,c)=>put(tint(new T.ExtrudeGeometry(new T.Shape([[-q,-q+cut],[-q+cut,-q],[q-cut,-q],[q,-q+cut],[q,q-cut],[q-cut,q],[-q+cut,q],[-q,q-cut]].map(p=>new T.Vector2(...p))),{depth:h,bevelEnabled:false}),c),[0,y+.05,0],[Math.PI/2,0,0])
  return [flat(r,.6,CONCRETE),lines,box([trench,.12,r*1.9],[0,y+.12,0],SOOT),[-1,1].map(s=>box([.7,1.1,r*1.9],[s*(trench/2+.35),y+.5,0],PALE)),block(rect(-trench/2,trench/2,-3,3),y,rect(-trench/2,trench/2,-.2,.2),y+Math.min(3,deep*.55),BRICK)]
}
/** The table with the opening for the flames. */
const table=(w,d,deep,hole,colour=GREY)=>[[-1,1].map(s=>[box([w,deep*.35,(d-hole)/2],[0,-deep*.175,s*(d+hole)/4],colour),box([(w-hole)/2,deep*.35,hole],[s*(w+hole)/4,-deep*.175,0],colour)]),[-1,1].flatMap(a=>[-1,1].map(b=>box([w*.09,deep,w*.09],[a*w*.42,-deep/2,b*d*.42],DARK))),ring(4,a=>box([.5,.9,.5],[Math.cos(a)*hole*.42,-.3,Math.sin(a)*hole*.42],DARK))]
const crane=(x,z,y,out,colour)=>[rod([x,y,z],[x,y+7,z],.6,colour),arm(x-out*.35,x+out,y+7,z,colour,1.6),rod([x,y+12,z],[x+out*.9,y+8,z],.12,colour),rod([x,y+7,z],[x,y+12,z],.3,colour)]

/* Complex 39: the hill of concrete with the trench from north to south and the ramp for the crawler, the mobile platform on its six feet, and its tower. */
const HILL=-28,STAND=-14.3
const complex39=(colour,h,arms,extra=[])=>({
  floor:[[-1,1].map(s=>[
    block(rect(...[9*s,96*s].sort((a,b)=>a-b),-94,94),HILL,rect(...[9*s,60*s].sort((a,b)=>a-b),-59,59),STAND,CONCRETE),
    // The crawler's ramp, one lane on each side of the trench
    block(rect(...[9*s,25*s].sort((a,b)=>a-b),50,300),HILL-.2,[[s>0?9:-25,50],[s>0?25:-9,50],[s>0?25:-9,59],[s>0?9:-25,59]],STAND+.12,PALE),
    box([.8,1.2,118],[s*9.4,STAND+.6,0],PALE)]),
    box([18,.4,190],[0,HILL+.2,0],SOOT),block(rect(-9,9,-16,16),HILL,rect(-9,9,-1,1),HILL+12.5,BRICK)],
  still:[[-1,1].map(s=>[box([49,7.6,13.5],[-8,-3.8,s*13.7],GREY),box([14,7.6,14],[s*17.5-8,-3.8,0],GREY),box([49,.25,.3],[-8,1.1,s*20.4],STEEL)]),
    [-28,-8,12].flatMap(x=>[-1,1].map(s=>[tube(STAND,-7.6,1.9,1.5,DARK,[x,s*15],12),box([5,1,5],[x,-7.9,s*15],DARK)])),
    lattice(-22,0,12,h,colour,6.1),box([4,h,4],[-24,h/2,0],'#8b8f92'),crane(-22,0,h,24,colour),rod([-22,h+12,0],[-22,h+24,0],.35,WHITE,.1),extra],
  arms:arms.map(y=>arm(-16,-4.7,y,0,colour,2.4))
})
const sideTower=(gap,w,h,colour,arms,r,crane_=true)=>({
  still:[lattice(-gap-w/2,0,w,h,colour,w*.72),box([w*.36,h,w*.36],[-gap-w*.66,h/2,0],'#8b8f92'),crane_?crane(-gap-w/2,0,h,gap+w*.4,colour):[],rod([-gap-w*.8,h,0],[-gap-w*.8,h+9,0],.22,WHITE,.06)],
  arms:arms.map(k=>arm(-gap,-r,h*k,0,colour,w*.2))
})
/** The tower that was wheeled up to a rocket to work on it, rolled back before the launch. */
const gantry=(x,z,h,colour)=>[[-1,1].map(s=>lattice(x,z+s*5.5,4,h,colour,4)),[.3,.5,.68,.84,1].map(k=>box([4.4,.3,8],[x,h*k,z],colour)),box([13,1.6,3],[x+4,h+.8,z],colour),box([3,2.4,3],[x+8,h-1,z],GREY),box([6,1.4,16],[x,.9,z],DARK)]
const rails=(x0,x1,z,y)=>[-5.5,5.5].map(d=>box([x1-x0,.18,.5],[(x0+x1)/2,y+.15,z+d],DARK))
/** Mercury-Redstone, Explorer 1 and Vanguard: a flat pad, a small table, a thin mast for the cables, and the gantry. */
const small=(h,r,w=1.7)=>{
  const t=sideTower(r+1.3,w,h*1.04,RED,[.42,.7,.93],r,false)
  return {floor:[apron(26,2.4,3.4),rails(-62,-6,0,-2.4)],still:[table(r*4.4,r*4.4,2.4,r*1.7),t.still,gantry(-52,0,40,RED).map(lowered(-2.4))],arms:t.arms}
}
const lowered=y=>function down(g){return Array.isArray(g)?g.map(down):g.translate(0,y,0)}
/** The Atlas pads: a deck of concrete high above the flame bucket, with a long ramp from the south. */
const atlas=(h,r,w=2.6)=>{
  const deep=7,t=sideTower(r+2.2,w,h*1.06,RED,[.4,.66,.93],r,false)
  return {
    floor:[box([44,.5,60],[-4,-deep-.18,-4],CONCRETE),block(rect(-9,9,8,92),-deep,rect(-9,9,8,9),-.9,PALE),block(rect(-10,10,-14,-7),-deep,rect(-10,10,-14,-7),-deep+.6,SOOT),box([9,.1,30],[0,-deep+.15,-25],SOOT),rails(-70,-14,-22,-deep)],
    still:[[-1,1].map(s=>box([5.5,6.1,17],[s*7.2,-3.95,.5],CONCRETE)),box([20,.9,4.6],[0,-.45,6.9],GREY),box([20,.9,3.4],[0,-.45,-6.6],GREY),[-1,1].map(s=>box([6,.9,11],[s*7,-.45,.2],GREY)),block(rect(-4.4,4.4,-9,4),-deep,rect(-4.4,4.4,3,4),-1.6,BRICK),ring(4,a=>rod([Math.cos(a)*r*1.7,-.4,Math.sin(a)*r*1.7],[Math.cos(a)*r*1.05,1.2,Math.sin(a)*r*1.05],.28,DARK)),t.still,gantry(-60,-22,48,RED).map(lowered(-deep))],
    arms:t.arms}
}
/** The pads of the R-7: the rocket hangs with its engines below the deck, over a wide pit, held by four arms that swing open like a flower. */
const DECK=6.4,PIT=52
const r7=(h,[px,pz])=>{
  // px, pz points into the pit
  const turn=([a,b])=>[a*px-b*pz,a*pz+b*px],quad=(x0,x1,z0,z1)=>rect(x0,x1,z0,z1).map(turn),D=DECK,side=([a,b],y)=>{const [x,z]=turn([a,b]);return [x,y,z]}
  const flat=(x0,x1,z0,z1,y0,y1,c)=>block(quad(x0,x1,z0,z1),y0,quad(x0,x1,z0,z1),y1,c)
  const petals=ring(4,a=>[{a}],Math.PI/4)
  return {
    deep:-D,
    // Seen from inside: walls that lead down to the floor of the pit, and up again far out as a slope
    pit:[block(quad(8,52,-24,24),D-34,quad(-9.5,PIT*2-9.5,-PIT,PIT),D+.05,'#a39c8e',.35),flat(8,52,-24,24,D-34,D-33.6,SOOT)],
    floor:[flat(-46,-9,-34,34,D-.5,D+.12,CONCRETE),[-1,1].map(s=>flat(-9.5,40,s>0?PIT:-PIT-5,s>0?PIT+5:-PIT,D-.4,D+.12,CONCRETE)),[-3,3].map(z=>flat(-150,-9,z-.75,z-.45,D,D+.3,DARK))],
    still:[
      flat(-10,-5.4,-11,11,D-3,D+.4,GREY),flat(5.4,9,-11,11,D-3,D+.4,GREY),flat(-5.4,5.4,5.4,11,D-3,D+.4,GREY),flat(-5.4,5.4,-11,-5.4,D-3,D+.4,GREY),
      [-1,1].flatMap(s=>[-3,5].map(x=>rod(side([x,s*10],D-3),side([x-6,s*13],D-26),1,'#a39c8e'))),
      lattice(...turn([-12.5,0]),2.8,h*.86-D,GREEN,2.8,D),
      // The two halves of the service tower, laid down to the sides
      [-1,1].map(s=>{const [x,z]=turn([-3,s*13]);const m=new T.Matrix4().makeRotationFromEuler(px?new T.Euler(s*px*1.32,0,0):new T.Euler(0,0,s*pz*1.32));return lattice(0,0,4.4,30,GREEN,4.4).map(g=>g.applyMatrix4(m).translate(x,D+2.6,z))}),
      [-1,1].map(s=>mast(...turn([-34,s*44]),h*1.9,D))],
    arms:[arm(...(px?[-11.2*px,-1.4*px]:[-1.4,-1.5]),h*.7,0,GREEN,.8)].filter(()=>px),
    petals:petals.map(({a})=>({a,at:[Math.cos(a)*8.2,D+.4,Math.sin(a)*8.2],parts:[rod([0,0,0],[-Math.cos(a)*5.9,11.6,-Math.sin(a)*5.9],.62,GREEN,.36),rod([0,0,0],[-Math.cos(a)*3.4,11.2,-Math.sin(a)*3.4],.3,GREEN,.2),rod([0,0,0],[Math.cos(a)*2.6,3.4,Math.sin(a)*2.6],1,GREEN,1.3)]}))
  }
}
/* Where lightning masts and the pit really are: metres to the east and south of the rocket, and height */
const known={
  lc39b:{masts:[[129,-40,183],[-99,117,183],[-140,-68,183]]},slc40:{masts:[[-28,-59,85],[50,-46,85],[-51,63,85],[27,78,85]]},
  sriharikota:{masts:[[6,68,120],[70,5,120],[-71,-8,120],[-7,-72,120]]},tyuratam:{pit:[1,0]},vostochny:{pit:[0,-1]}
}
const around=(site,n,r,h,y)=>(known[site]?.masts||ring(n,a=>[[Math.cos(a)*r,Math.sin(a)*r,h]],Math.PI/4)).map(([x,z,high])=>mast(x,z,high,y))
/** A pad of our day: apron, table, tower and masts. */
const modern=(r,deep,[w,d,hole],tower,masts,site,more=[])=>({floor:apron(r,deep,hole),still:[table(w,d,deep,hole),tower.still,around(site,...masts,-deep),more],arms:tower.arms})
const house=(x,z,w,h,d,y,c=WHITE)=>[box([w,h,d],[x,y+h/2,z],c),box([w*1.02,.5,d*1.02],[x,y+h,z],GREY)]
const pads={
  saturnv:()=>complex39(RED,116,[12,27,40,52,67,77,86,97,104]),
  sls:site=>complex39('#8d9399',107,[14,42,61,72,84,96],around(site,3,120,183,HILL)),
  r7:site=>r7(30,known[site]?.pit||[1,0]),vostok:site=>r7(38,known[site]?.pit||[1,0]),molniya:site=>r7(43,known[site]?.pit||[1,0]),soyuz2:site=>r7(46,known[site]?.pit||[1,0]),
  redstone:()=>small(25,.89),juno:()=>small(21,.89),vanguard:()=>small(23,.57,1.4),atlas:()=>atlas(29,2.2),atlasagena:()=>atlas(36,2.2),atlascentaur:()=>atlas(36,2.2,3.4),
  proton:site=>modern(46,5,[16,16,8.5],sideTower(6,7,58,GREY,[.3,.62,.86],3.7),[4,56,90],site,house(-26,-16,12,6,9,-5)),
  cz3b:site=>modern(42,5,[17,17,9],sideTower(6.5,9,72,'#4c7d9b',[.25,.5,.72,.88],4),[3,50,105],site,house(-24,0,10,9,18,-5)),
  cz5:site=>modern(50,7,[26,22,13],sideTower(9,10,72,'#9aa7b3',[.25,.5,.72,.86],6),[4,62,115],site,house(-28,0,12,10,22,-7)),
  falcon9:site=>modern(38,4,[14,14,6],{still:[box([2.2,1.2,7],[-7,.4,0],DARK)],arms:[lattice(-4.6,0,3.2,60,WHITE,3.2),box([2.4,1.2,5.4],[-3.4,47,0],WHITE),box([2,1,5.4],[-3.3,59,0],WHITE)]},[4,48,95],site),
  lvm3:site=>modern(46,5,[16,18,9],sideTower(7,9,68,'#b5563c',[.3,.55,.8],4),[4,55,110],site,house(-24,14,10,6,10,-5)),
  h2a:site=>({floor:apron(44,5),still:[box([22,3.6,25],[-4,-3.1,0],GREY),[-1,1].map(s=>lattice(-8,s*9,4.5,62,WHITE)),around(site,2,48,95,-5)],arms:[.4,.75].map(k=>arm(-7,-2,60*k,0,GREY,1))})
}
// Of the pit only the inner sides show. The faces of a block look inward; all other parts are drawn from both sides.
const inside=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
/** The launch pad of a rocket at a launch site, in its true size beside it: one unit is the height of the rocket. */
export function launchPad(name,site=''){
  const height=rocketHeight(name),{floor,pit,still,arms=[],petals=[],deep}=pads[name](site),group=new T.Group(),scale=g=>g.scale(1/height,1/height,1/height)
  const add=(kind,parts)=>{const list=parts.flat(Infinity);if(!list.length)return null;const mesh=solid(kind,list);scale(mesh.geometry);group.add(mesh);return mesh}
  add('pad',still);const ground=add('floor',floor);
  const hollow=add('pit',pit||[]);if(hollow)hollow.material=inside
  add('arms',arms)
  for(const p of petals){const mesh=add('petal',p.parts);mesh.position.set(...p.at).divideScalar(height);mesh.userData.axis=new T.Vector3(Math.sin(p.a),0,-Math.cos(p.a))}
  ground.geometry.computeBoundingBox()
  const low=deep===undefined?-ground.geometry.boundingBox.min.y:deep/height,hill=['saturnv','sls'].includes(name)
  // The concrete around the table, on which the shadow falls, and the hole in the ground for a pit
  group.userData={deep:low,top:hill?-STAND/height:low-.2/height,hole:pit?{at:(known[site]?.pit||[1,0]).map((v,i)=>v*(PIT-9.5)*(i?-1:1)),half:PIT-.4}:null}
  return group
}
/** Lets go of the rocket: k from 0, held, to 1. */
export function release(pad,k){
  for(const o of pad.children)if(o.name==='arms')o.position.x=-k*4/110;else if(o.name==='petal')o.quaternion.setFromAxisAngle(o.userData.axis,-k*.95)
}
