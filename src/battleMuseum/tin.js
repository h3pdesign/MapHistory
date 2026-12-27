import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The small things on the tables of the museum of battles: tin figures, guns, trees, houses and cotton wool, all of a few plain
// forms with their colours in the corners. A man is one unit high and looks along +x.
const tint=new T.Color()
export function painted(parts){
  const all=parts.map(([geometry,colour])=>{
    const g=geometry.index?geometry.toNonIndexed():geometry,n=g.attributes.position.count,c=new Float32Array(n*3);tint.set(colour)
    for(let i=0;i<n;i++)tint.toArray(c,i*3)
    g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv')
    return g
  })
  const one=mergeGeometries(all);for(const g of all)g.dispose()
  return one
}
const box=(x,y,z,l,h,w)=>new T.BoxGeometry(l,h,w).translate(x,y,z)
const tube=(from,to,r0,r1=r0,sides=6)=>{
  const a=new T.Vector3(...from),b=new T.Vector3(...to),way=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,way.length(),sides)
  return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.clone().normalize())).translate(...a.add(b).multiplyScalar(.5))
}
const ball=(x,y,z,r,sx=1,sy=1,sz=1,w=7,h=5)=>new T.SphereGeometry(r,w,h).scale(sx,sy,sz).translate(x,y,z)

const steelGrey='#8b8d8c',wood='#5a3b22',skin='#d7a988',brass='#b08a3c'
// What stands on the heads, by the names of src/battles/scenes.js
function hat(kind,trim='#c9a24a'){
  const band=(y,r,c)=>[new T.CylinderGeometry(r,r,.03,8).translate(0,y,0),c]
  return ({
    shako:()=>[[new T.CylinderGeometry(.12,.1,.2,8).translate(0,.99,0),'#17181a'],band(1.08,.125,trim),[box(.11,.91,0,.08,.02,.14),'#17181a']],
    bearskin:()=>[[ball(0,1.02,0,.14,1,1.25,1),'#1c1714'],[tube([-.02,1.1,.12],[-.02,1.24,.12],.02),'#b8352c']],
    bicorne:()=>[[ball(0,.96,0,.19,.42,.62,1),'#17181a']],crest:()=>[[ball(0,.95,0,.12),'#1c1d20'],[box(0,1.06,0,.26,.09,.04),'#c8a33a']],
    kepi:()=>[[new T.CylinderGeometry(.075,.11,.13,8).translate(.02,.98,0),trim==='#c9a24a'?'#23304a':trim],[box(.12,.92,0,.08,.02,.14),'#17181a']],
    slouch:()=>[[new T.CylinderGeometry(.19,.2,.025,9).translate(0,.93,0),'#8a7a5c'],[new T.CylinderGeometry(.08,.11,.11,8).translate(0,.99,0),'#8a7a5c']],
    broad:()=>[[new T.CylinderGeometry(.2,.21,.025,9).translate(0,.93,0),'#3a2c20'],[new T.CylinderGeometry(.08,.11,.12,8).translate(0,.99,0),'#3a2c20'],[tube([0,.97,.08],[-.2,1.05,.12],.02),'#c4483a']],
    pickel:()=>[[ball(0,.94,0,.125),'#17181a'],[tube([0,1.03,0],[0,1.16,0],.018,.004),brass]],
    turban:()=>[[ball(0,.97,0,.15,1,.75,1),'#e9e2d2'],[ball(0,1.05,0,.07),'#b8352c']],
    corinthian:()=>[[ball(0,.93,0,.125,1.05,1.15,1),brass],[box(-.02,1.1,0,.3,.1,.035),trim]],tiara:()=>[[ball(-.01,.95,0,.13),'#b99a52'],[ball(.05,1.06,0,.06),'#b99a52']],
    galea:()=>[[ball(0,.95,0,.125),brass],[tube([0,1.04,0],[-.04,1.26,0],.03,.012,4),'#3a2a26']],nasal:()=>[[new T.ConeGeometry(.13,.26,8).translate(0,1.03,0),steelGrey],[ball(-.02,.87,0,.1),'#777c7e']],
    bascinet:()=>[[ball(0,.95,0,.125,1,1.2,1),'#a4a9ac'],[new T.ConeGeometry(.07,.14,6).rotateZ(-Math.PI/2).translate(.12,.9,0),'#8d9295']],hood:()=>[[ball(-.02,.92,0,.115),'#6d5137']],
    helmet:()=>[[ball(0,.93,0,.135,1,.95,1),'#59603c']],stahlhelm:()=>[[ball(0,.92,0,.135,1.05,.95,1.05),'#454c48']]
  }[kind]||(()=>[]))()
}
const body=(coat,legs,belts,lift=0)=>[
  [tube([0,.52+lift,0],[0,.8+lift,0],.115,.135,7),coat],[tube([.02,.76+lift,.13],[.16,.6+lift,.12],.042,.036,5),coat],[tube([.02,.76+lift,-.13],[.14,.58+lift,-.1],.042,.036,5),coat],
  [ball(0,.89+lift,0,.085),skin],...belts?[[new T.TorusGeometry(.13,.014,4,8).rotateY(Math.PI/2).rotateX(.7).scale(1,1.1,1).translate(0,.67+lift,0),belts]]:[]]
const base=(army,l=.24,w=.2)=>[new T.CylinderGeometry(1,1,.05,12).scale(l,1,w).translate(0,.025,0),army]
// The shield before the left side, and spear, sword or bow
const shields={round:[.24,.24],oval:[.17,.31],kite:[.16,.33]}
function oldArms(kind,shield,face){
  const parts=[]
  if(shield&&kind!=='bow'){const [w,h]=shields[shield];parts.push([new T.CylinderGeometry(1,.94,.035,shield==='kite'?7:12).rotateZ(-Math.PI/2).scale(1,h,w).translate(.2,.62,-.1),face],[ball(.22,.62,-.1,.045),brass])}
  if(kind==='spear')parts.push([tube([.2,.06,.16],[.16,1.75,.16],.014,.01,4),wood],[tube([.16,1.75,.16],[.156,1.9,.16],.03,.003,4),steelGrey])
  if(kind==='sword')parts.push([tube([.16,.6,.14],[.34,1.12,.14],.022,.006,4),steelGrey])
  if(kind==='bow')parts.push([new T.TorusGeometry(.5,.016,4,10,1.9).rotateZ(-.95).translate(-.2,.7,-.1),wood],[tube([-.13,.55,-.02],[-.17,1.02,-.02],.04,.04,5),'#5a3f2a'])
  return parts
}
/** kind: musket, short, pike, spear, sword, bow, flag or crew. */
export function foot({coat,legs='#ddd7c7',foot:head,belts='#ece7da',pack,trim,shield,face},army,kind='musket',colour=army){
  const parts=[base(army),[tube([.03,.05,.055],[0,.54,.05],.045,.06,5),legs],[tube([-.03,.05,-.055],[0,.54,-.05],.045,.06,5),legs],...body(coat,legs,belts),...hat(head,trim)]
  if(pack)parts.push([box(-.17,.68,0,.09,.2,.2),pack])
  parts.push(...oldArms(kind,shield,face||army))
  if(kind==='musket')parts.push([tube([.17,.34,.1],[.08,1.12,.13],.02,.014,5),wood],[tube([.08,1.12,.13],[.055,1.34,.137],.01,.004,4),steelGrey])
  if(kind==='short')parts.push([tube([-.02,.55,.15],[.3,.72,.05],.024,.012,5),wood])
  if(kind==='pike')parts.push([tube([.17,.06,.12],[.13,2.1,.12],.014,.01,4),wood])
  if(kind==='flag'){
    parts.push([tube([.17,.05,.1],[.17,2.3,.1],.018,.014,5),wood],[ball(.17,2.33,.1,.035),brass])
    const cloth=new T.PlaneGeometry(.95,.68,6,1).translate(-.49,0,0),p=cloth.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*6)*.07*-p.getX(i))
    parts.push([cloth.translate(.17,1.92,.1),colour],[cloth.clone().rotateY(Math.PI).translate(.34-.0,0,.2),colour])
    parts.at(-1)[0]=flipped(parts.at(-2)[0])
  }
  return painted(parts)
}
// The other side of a cloth
function flipped(g){const c=g.clone(),ix=c.index.array;for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];const n=c.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return c}
export function rider({coat,legs='#ddd7c7',foot:head,horse,belts,trim,lance,bard},army,hide='#5a3b26'){
  const up=.42,legsOf=[[.42,.11,.16],[.4,-.11,-.06],[-.4,.12,-.1],[-.42,-.12,.12]]
  return painted([base(army,.62,.26),[ball(0,.78,0,.21,2.3,1.05,.95,9,6),hide],[tube([.38,.86,0],[.66,1.2,0],.14,.09,7),hide],[tube([.62,1.21,0],[.88,1.05,0],.085,.05,6),hide],
    [tube([.36,1,0],[.6,1.28,0],.05,.03,4),'#1b1512'],[tube([-.46,.86,0],[-.68,.4,0],.05,.02,5),'#1b1512'],...legsOf.map(([x,z,k])=>[tube([x+k,.05,z],[x,.72,z],.028,.07,5),hide]),
    [box(-.02,.96,0,.36,.05,.42),army],[tube([.02,1,.17],[.12,.62,.22],.06,.045,5),legs],[tube([.02,1,-.17],[.12,.62,-.22],.06,.045,5),legs],
    ...body(coat,legs,belts,up),...hat(horse||head,trim).map(([g,c])=>[g.translate(0,up,0),c]),...bard?[[new T.CylinderGeometry(.27,.34,.4,10,1,true).scale(2,1,.85).translate(0,.7,0),army]]:[],lance?[tube([-.35,.95,.17],[.95,1.45,.17],.018,.01,4),wood]:[tube([.17,1.04,.14],[.42,1.66,.16],.014,.006,4),'#c9ccce']])
}
export function cannon(army){
  const wheel=z=>[[new T.TorusGeometry(.33,.035,5,14).translate(0,.36,z),wood],...[0,1,2,3].map(i=>{const a=i*Math.PI/4;return [tube([Math.cos(a)*-.33,.36-Math.sin(a)*.33,z],[Math.cos(a)*.33,.36+Math.sin(a)*.33,z],.016,.016,4),wood]})]
  return painted([base(army,.85,.52),[tube([-.42,.5,0],[.72,.62,0],.1,.068,9),brass],[ball(-.45,.5,0,.1),brass],...wheel(.3),...wheel(-.3),[tube([0,.36,-.3],[0,.36,.3],.045,.045,6),wood],[box(-.45,.27,.08,1,.09,.06),wood],[box(-.45,.27,-.08,1,.09,.06),wood]])
}
export function tank(army,colour){
  return painted([base(army,1.3,.8),[box(0,.42,0,2,.34,1),colour],[box(0,.24,.45,2.2,.36,.22),'#33342e'],[box(0,.24,-.45,2.2,.36,.22),'#33342e'],[box(-.1,.74,0,.95,.34,.7),colour],[tube([.3,.76,0],[1.35,.8,0],.05,.04,7),colour]])
}
/** A warship of the landings, long one unit of its own. */
export function craft(){
  const plan=new T.Shape([[-1.6,-.17],[-1.65,.17],[.7,.22],[1.75,0],[.7,-.22]].map(p=>new T.Vector2(...p))),grey='#7f888c'
  return painted([[new T.ExtrudeGeometry(plan,{depth:.22,bevelEnabled:false}).rotateX(-Math.PI/2),grey],[box(.3,.36,0,.5,.3,.24),grey],[box(-.35,.34,0,.5,.24,.2),grey],[tube([-.1,.4,0],[-.1,.72,0],.08,.08,7),'#4a5054'],[tube([.35,.5,0],[.35,1.05,0],.02,.01,4),'#4a5054'],[tube([.9,.3,0],[1.3,.36,0],.03,.025,5),grey],[tube([-1,.3,0],[-1.4,.36,0],.03,.025,5),grey]])
}
/** A landing craft with men, on the water. */
export const boat=army=>painted([[box(0,.16,0,1.5,.3,.62),'#6f7a72'],[box(.02,.33,0,1.36,.04,.5),'#33382f'],[box(.76,.3,0,.05,.5,.6),'#7d877f'],[box(-.6,.42,0,.24,.26,.3),'#66716a'],[box(-.72,.62,0,.02,.18,.24),army],...[0,1,2,3,4,5,6,7].map(i=>[ball(-.3+(i>>1)*.25,.42,i%2?.12:-.12,.085),'#59603c'])])
export const parachute=()=>painted([[new T.SphereGeometry(.62,10,4,0,Math.PI*2,0,Math.PI/2).scale(1,.75,1).translate(0,2.2,0),'#e6e1d0'],...[0,1,2,3,4].map(i=>{const a=i*1.2566;return [tube([Math.cos(a)*.6,2.2,Math.sin(a)*.6],[0,1,0],.008,.008,3),'#cfc8b4']})])
const rough=(g,by,seed)=>{const p=g.attributes.position;let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647-.5,seen=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join(),d=seen.get(k)||[r()*by,r()*by,r()*by];seen.set(k,d);p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2])}g.computeVertexNormals();return g}
/** kind as in src/battles/scenes.js: leaf, needle, bare, palm. One unit high. */
export function tree(kind){
  if(kind==='needle')return painted([[tube([0,0,0],[0,.25,0],.04),wood],...[[.2,.3,.34],[.42,.24,.3],[.64,.17,.36]].map(([y,r,h])=>[new T.ConeGeometry(r,h,7).translate(0,y+h/2,0),'#ffffff'])])
  if(kind==='bare')return painted([[tube([0,0,0],[0,.6,0],.045,.02),'#5b4a3a'],[rough(new T.IcosahedronGeometry(.27,1),.16,71).translate(0,.7,0),'#ffffff']])
  if(kind==='palm')return painted([[tube([0,0,0],[.06,.8,0],.04,.03),'#8a6b45'],...[0,1,2,3,4,5].map(i=>[new T.ConeGeometry(.07,.42,3).scale(1,1,.3).rotateZ(-1.9).translate(.2,0,0).rotateY(i*1.05).translate(.06,.82,0),'#ffffff'])])
  return painted([[tube([0,0,0],[0,.4,0],.05,.04),wood],[rough(new T.IcosahedronGeometry(.32,1),.17,33).scale(1,.95,1).translate(0,.62,0),'#ffffff']])
}
/** A fort of stone, one wide and long */
export const fort=()=>{
  const wall='#b8a98c',ground='#8c8a5c',parts=[[box(0,.03,0,1,.06,1),ground],[box(0,.2,0,.3,.4,.3),'#a99a7e'],[box(0,.42,0,.34,.04,.34),wall]]
  for(const s of [-1,1]){parts.push([box(0,.1,s*.42,.84,.2,.08),wall],[box(s*.42,.1,0,.08,.2,.84),wall]);for(const q of [-1,1])parts.push([tube([s*.42,0,q*.42],[s*.42,.27,q*.42],.12,.1,8),wall])}
  return painted(parts)
}
const houses={plaster:['#e5dcc8','#8d4a34'],brick:['#a86248','#5b4238'],stone:['#c3b9a4','#7a5a48'],wood:['#a58d6c','#6a5a48'],mud:['#c9ab7c','#b39465']}
export function house(kind='plaster'){
  const [wall,roof]=houses[kind]||houses.plaster
  if(kind==='mud')return painted([[box(0,.3,0,1,.6,.8),wall],[box(0,.62,0,.9,.05,.7),roof]])
  const gable=new T.ExtrudeGeometry(new T.Shape([[-.5,0],[.5,0],[0,.5]].map(p=>new T.Vector2(...p))),{depth:1.16,bevelEnabled:false}).translate(0,0,-.58).rotateY(Math.PI/2)
  return painted([[box(0,.28,0,1,.56,.78),wall],[gable.translate(0,.55,0),roof],[tube([.25,.8,.1],[.25,1.14,.1],.07,.07,4),'#6e4b3c'],[box(-.2,.2,.392,.16,.36,.02),'#4a3626'],[box(.2,.34,.392,.14,.16,.02),'#3b4a52']])
}
/** A tuft of cotton wool, as model makers use it for smoke. */
export const wool=()=>{const g=mergeGeometries([[0,0,0,.5],[.42,.12,.1,.36],[-.38,.08,-.12,.38],[.06,.34,-.06,.38],[-.1,.05,.4,.33],[.12,.02,-.42,.34]].map(([x,y,z,r],i)=>rough(new T.IcosahedronGeometry(r,2),r*.13,91+i).translate(x,y,z)));g.computeVertexNormals();return g}
export const flame=()=>painted([[new T.ConeGeometry(.3,1,7).translate(0,.5,0),'#ff8a2a'],[new T.ConeGeometry(.2,.7,6).translate(.18,.35,.1),'#ffb63a'],[new T.ConeGeometry(.17,.6,6).translate(-.17,.3,-.08),'#ff6a1c']])
