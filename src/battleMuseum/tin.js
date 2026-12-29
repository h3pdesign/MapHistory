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
// Trunk with skirts, collar, cuffs and hands, and a head with a nose under the hat
const body=(coat,legs,belts,lift=0,trim)=>[
  [tube([0,.54+lift,0],[0,.79+lift,0],.105,.138,9),coat],[tube([0,.79+lift,0],[0,.83+lift,0],.138,.06,9),coat],[new T.CylinderGeometry(.108,.15,.16,9,1,true).scale(1.05,1,.95).translate(-.012,.49+lift,0),coat],[tube([0,.815+lift,0],[0,.85+lift,0],.066,.062,7),trim||coat],
  ...[[.15,.125,.62],[-.15,-.105,.6]].flatMap(([z,to,y])=>[[tube([0,.775+lift,z*.93],[.045,.65+lift,z*1.12],.048,.04,6),coat],[tube([.045,.65+lift,z*1.12],[.155,y+lift,to],.04,.032,6),coat],[ball(.175,y+lift,to,.034,1,1,1,5,4),skin]]),
  [ball(0,.905+lift,0,.082,1,1.12,.94,8,6),skin],[box(.082,.9+lift,0,.03,.035,.025),skin],...belts?[1,-1].map(k=>[tube([.075*k*.2+.1,.57+lift,-.09*k],[.1,.79+lift,.085*k],.014,.014,4),belts]):[]]
const earth='#66703f'
// The foot of a figure: grass with a rim of the colour of the army
const base=(army,l=.21,w=.17)=>[[new T.CylinderGeometry(1,1.04,.03,12).scale(l,1,w).translate(0,.015,0),army],[new T.CylinderGeometry(.86,.9,.02,12).scale(l,1,w).translate(0,.036,0),earth]]
const leg=(x,z,colour,boot,lift=0)=>[[tube([x,.08+lift,z],[x*.5,.3+lift,z*1.02],.036,.046,6),boot],[tube([x*.5,.3+lift,z*1.02],[0,.54+lift,z*.95],.046,.062,6),colour],[box(x+.03,.065+lift,z,.13,.05,.062),boot]]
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
export function foot({coat,legs='#ddd7c7',foot:head,belts='#ece7da',pack,trim,shield,face,boot='#26211d'},army,kind='musket'){
  const parts=[...base(army),...leg(.05,.058,legs,boot),...leg(-.05,-.058,legs,boot),...body(coat,legs,belts,0,shield?undefined:trim),...hat(head,trim)]
  if(pack)parts.push([box(-.175,.68,0,.09,.19,.2),pack],[tube([-.175,.805,-.12],[-.175,.805,.12],.038,.038,7),'#8d8a80'])
  parts.push(...oldArms(kind,shield,face||army))
  if(kind==='musket')parts.push([tube([.17,.34,.1],[.08,1.12,.13],.02,.014,5),wood],[tube([.08,1.12,.13],[.055,1.34,.137],.01,.004,4),steelGrey])
  if(kind==='short')parts.push([tube([-.02,.55,.15],[.3,.72,.05],.024,.012,5),wood])
  if(kind==='pike')parts.push([tube([.17,.06,.12],[.13,2.1,.12],.014,.01,4),wood])
  // The cloth hangs on the staff in land.js, for it streams with the wind.
  if(kind==='flag')parts.push(...staff())
  if(kind==='signum')parts.push(...signum())
  return painted(parts)
}
export const pole={x:.17,z:.1,foot:2.45,horse:2.75}
const staff=(top=pole.foot)=>[[tube([pole.x,.05,pole.z],[pole.x,top,pole.z],.018,.014,5),wood],[tube([pole.x,top,pole.z],[pole.x,top+.13,pole.z],.034,.004,6),brass]]
// Pliny names eagle, wolf, minotaur, horse and boar as the standards of the legions before Marius. This is a boar on its plate, with the crossbar below.
const signum=()=>[[tube([pole.x,.05,pole.z],[pole.x,2.1,pole.z],.02,.016,5),wood],[box(pole.x,2.11,pole.z,.42,.03,.1),brass],[ball(pole.x,2.29,pole.z,.11,1.7,.95,.7,8,6),brass],[tube([pole.x+.12,2.3,pole.z],[pole.x+.3,2.24,pole.z],.07,.035,6),brass],...[-.1,.1].map(x=>[tube([pole.x+x,2.11,pole.z],[pole.x+x,2.26,pole.z],.022,.03,5),brass]),...[1.55,1.72,1.89].map(y=>[ball(pole.x,y,pole.z,.085,1,.3,1,9,5),brass])]
/** The same alone, with the staff at 0,0 */
export const signumForm=()=>painted(signum()).translate(-pole.x,0,-pole.z)
/** The eagle of the French on the top of a staff at 0,0 */
export const eagleTop=()=>painted([[box(0,.05,0,.14,.1,.09),brass],[ball(0,.21,0,.06,1,1.5,.9),brass],[ball(.03,.33,0,.032),brass],...[1,-1].map(k=>[new T.ConeGeometry(.055,.26,4).scale(1,1,.4).rotateZ(k*2.5).translate(-k*.12,.27,0),brass])])
/** kind flag: carries the staff in place of a sabre */
export function rider({coat,legs='#ddd7c7',foot:head,horse,belts,trim,lance,bard,boot='#26211d'},army,hide='#5a3b26',kind){
  const up=.42,dark='#1b1512',legsOf=[[.4,.1,.2,.02],[.36,-.1,-.05,.05],[-.4,.11,-.12,-.05],[-.43,-.11,.1,-.08]]
  return painted([...base(army,.56,.22),[ball(-.32,.8,0,.2,1.15,1.05,.95,9,7),hide],[ball(.27,.79,0,.185,1.15,1.1,.9,9,7),hide],[tube([-.36,.79,0],[.3,.79,0],.18,.175,9),hide],
    [tube([.32,.84,0],[.6,1.2,0],.15,.085,8),hide],[tube([.56,1.24,0],[.7,1.16,0],.085,.075,7),hide],[tube([.7,1.16,0],[.86,1.03,0],.072,.048,7),hide],...[.035,-.035].map(z=>[new T.ConeGeometry(.022,.08,4).translate(.57,1.34,z),hide]),
    [tube([.27,1.03,0],[.53,1.29,0],.045,.03,4).scale(1,1,.7),dark],[tube([-.5,.88,0],[-.62,.66,0],.045,.055,6),dark],[tube([-.62,.66,0],[-.64,.34,0],.055,.015,6),dark],
    ...legsOf.flatMap(([x,z,k,bend])=>{const knee=[x+k*.6+bend,.42,z];return [[tube([x,.74,z],knee,.075,.04,6),hide],[tube(knee,[x+k,.13,z],.036,.026,6),hide],[tube([x+k,.13,z],[x+k+.02,.05,z],.03,.045,6),dark]]}),
    [box(-.05,.945,0,.42,.06,.4),trim||army],[box(-.03,.99,0,.24,.05,.24),'#4a2f1d'],...[1,-1].flatMap(z=>[[tube([.02,.99,.13*z],[.17,.8,.215*z],.066,.05,6),legs],[tube([.17,.8,.215*z],[.1,.56,.225*z],.046,.036,6),boot],[box(.135,.55,.225*z,.12,.045,.055),boot]]),
    ...body(coat,legs,belts,up,trim),...hat(horse||head,trim).map(([g,c])=>[g.translate(0,up,0),c]),...bard?[[new T.CylinderGeometry(.27,.34,.4,12,1,true).scale(2,1,.85).translate(0,.7,0),army]]:[],
    ...kind==='flag'?staff(pole.horse):lance?[[tube([-.35,.95,.17],[.95,1.45,.17],.018,.01,4),wood]]:[[tube([.17,1.04,.14],[.42,1.66,.16],.014,.006,4),'#c9ccce']]])
}
export function cannon(army){
  const wheel=z=>[[new T.TorusGeometry(.33,.032,5,20).translate(0,.36,z),wood],[tube([0,.36,z-.05],[0,.36,z+.05],.06,.06,8),wood],...[0,1,2,3,4].map(i=>{const a=i*Math.PI/5;return [tube([Math.cos(a)*-.33,.36-Math.sin(a)*.33,z],[Math.cos(a)*.33,.36+Math.sin(a)*.33,z],.016,.016,4),wood]})]
  return painted([...base(army,.85,.52),[tube([-.42,.5,0],[.72,.62,0],.1,.066,12),brass],[tube([.68,.616,0],[.76,.624,0],.066,.085,12),brass],[tube([.05,.55,0],[.1,.555,0],.1,.1,12),brass],[ball(-.45,.5,0,.1),brass],[ball(-.57,.49,0,.04),brass],...wheel(.3),...wheel(-.3),[tube([0,.36,-.3],[0,.36,.3],.045,.045,6),wood],[box(-.45,.27,.08,1,.09,.06),wood],[box(-.45,.27,-.08,1,.09,.06),wood]])
}
export function tank(army,colour){
  return painted([...base(army,1.3,.8),[box(0,.42,0,2,.34,1),colour],[box(0,.24,.45,2.2,.36,.22),'#33342e'],[box(0,.24,-.45,2.2,.36,.22),'#33342e'],[box(-.1,.74,0,.95,.34,.7),colour],[tube([.3,.76,0],[1.35,.8,0],.05,.04,7),colour]])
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
  return painted([[tube([0,0,0],[.02,.42,0],.055,.035),wood],...crowned([[0,.62,0,.3,1],[.17,.5,.1,.19,0],[-.17,.53,-.08,.2,0],[.02,.55,-.19,.17,0]],33)])
}
// Tufts of leaves, dark below and light above, with the light running round the whole crown
function crowned(tufts,seed){
  const tones=['#8f9a8a','#dfe4d8','#ffffff']
  return tufts.flatMap(([x,y,z,r,fine],i)=>{
    const g=rough(new T.IcosahedronGeometry(r,fine),r*.42,seed+i*7).scale(1,.92,1).translate(x,y,z),n=g.attributes.normal,p=g.attributes.position,v=new T.Vector3()
    for(let k=0;k<p.count;k++){v.set(p.getX(k),(p.getY(k)-.5)*1.1,p.getZ(k)).normalize();n.setXYZ(k,...v.multiplyScalar(1.3).add(new T.Vector3(n.getX(k),n.getY(k),n.getZ(k))).normalize().toArray())}
    // One piece for each tone, by the height of the faces
    return tones.map((tone,part)=>{const keep=[];for(let k=0;k<p.count;k+=3){const m=(p.getY(k)+p.getY(k+1)+p.getY(k+2))/3;if((m<.5?0:m<.66?1:2)===part)keep.push(k,k+1,k+2)}
      if(!keep.length)return null
      const h=new T.BufferGeometry();for(const name of ['position','normal','uv']){const at=g.attributes[name],out=new Float32Array(keep.length*at.itemSize);keep.forEach((k,q)=>{for(let e=0;e<at.itemSize;e++)out[q*at.itemSize+e]=at.array[k*at.itemSize+e]});h.setAttribute(name,new T.BufferAttribute(out,at.itemSize))}
      return [h,tone]}).filter(Boolean)
  })
}
/** A fort of stone, one wide and long */
export const fort=()=>{
  const wall='#b8a98c',ground='#8c8a5c',parts=[[box(0,.03,0,1,.06,1),ground],[box(0,.2,0,.3,.4,.3),'#a99a7e'],[box(0,.42,0,.34,.04,.34),wall]]
  for(const s of [-1,1]){parts.push([box(0,.1,s*.42,.84,.2,.08),wall],[box(s*.42,.1,0,.08,.2,.84),wall]);for(const q of [-1,1])parts.push([tube([s*.42,0,q*.42],[s*.42,.27,q*.42],.12,.1,8),wall])}
  return painted(parts)
}
const houses={plaster:['#e5dcc8','#8d4a34'],brick:['#a86248','#5b4238'],stone:['#c3b9a4','#7a5a48'],wood:['#a58d6c','#6a5a48'],mud:['#c9ab7c','#b39465']}
export function house(kind='plaster',church=false){
  const [wall,roof]=houses[kind]||houses.plaster
  if(kind==='mud')return painted([[box(0,.3,0,1,.6,.8),wall],[box(0,.62,0,.9,.05,.7),roof]])
  const ridge=(l,w,h)=>new T.ExtrudeGeometry(new T.Shape([[-w/2,0],[-w/2,-.04],[0,h-.04],[w/2,-.04],[w/2,0],[0,h+.02]].map(p=>new T.Vector2(...p))),{depth:l,bevelEnabled:false}).translate(0,0,-l/2).rotateY(Math.PI/2)
  const end=(w,h,l)=>new T.ExtrudeGeometry(new T.Shape([[-w/2,0],[w/2,0],[0,h]].map(p=>new T.Vector2(...p))),{depth:l,bevelEnabled:false}).translate(0,0,-l/2).rotateY(Math.PI/2)
  const pane=(x,y,z)=>[[box(x,y,z,.13,.17,.03),'#efe9dc'],[box(x,y,z*1.012,.09,.13,.03),'#33424b']]
  if(church)return painted([[box(.12,.34,0,1.15,.68,.62),wall],[end(.62,.42,1.15).translate(.12,.68,0),wall],[ridge(1.25,.76,.5).translate(.12,.67,0),roof],[box(-.6,.6,0,.4,1.2,.4),wall],[new T.ConeGeometry(.33,.85,4).rotateY(Math.PI/4).translate(-.6,1.62,0),roof],[tube([-.6,2,0],[-.6,2.18,0],.012),'#c9a24a'],[box(-.6,2.12,0,.09,.018,.018),'#c9a24a'],
    ...[-.12,.2,.52].flatMap(x=>[...pane(x,.38,.311),...pane(x,.38,-.311)]),[box(-.6,1,.201,.12,.2,.02),'#2b2622'],[box(-.801,.22,0,.02,.4,.2),'#4a3626']])
  return painted([[box(0,.28,0,1,.56,.7),wall],[box(0,.03,0,1.03,.06,.73),'#8b8374'],[end(.7,.42,1).translate(0,.56,0),wall],[ridge(1.12,.9,.54).translate(0,.52,0),roof],[box(.24,.98,.1,.12,.3,.12),'#7a4a3a'],[box(-.22,.2,.351,.15,.38,.02),'#4a3626'],[box(.1,.2,-.351,.15,.38,.02),'#4a3626'],...pane(.05,.34,.351),...pane(.32,.34,.351),...pane(-.25,.34,-.351),...pane(.34,.34,-.351),[box(.501,.66,0,.02,.14,.11),'#33424b'],[box(-.501,.66,0,.02,.14,.11),'#33424b']])
}
/** A tuft of cotton wool, as model makers use it for smoke. */
export const wool=()=>{const g=mergeGeometries([[0,0,0,.5],[.42,.12,.1,.36],[-.38,.08,-.12,.38],[.06,.34,-.06,.38],[-.1,.05,.4,.33],[.12,.02,-.42,.34]].map(([x,y,z,r],i)=>rough(new T.IcosahedronGeometry(r,2),r*.13,91+i).translate(x,y,z)));g.computeVertexNormals();return g}
export const flame=()=>painted([[new T.ConeGeometry(.3,1,7).translate(0,.5,0),'#ff8a2a'],[new T.ConeGeometry(.2,.7,6).translate(.18,.35,.1),'#ffb63a'],[new T.ConeGeometry(.17,.6,6).translate(-.17,.3,-.08),'#ff6a1c']])

/** Representative miniatures for an individual formation, including units
 * stationed outside the cropped table and units absent in the chosen phase. */
export function unitFigures([,type,name],dress,flag){
  if(type==='Ships'||/gunboats|mortar boats/i.test(name))return ['ship']
  if(type==='Artillery')return ['gun','crew']
  if(type==='Armour')return ['tank']
  if(type==='Archers')return ['bow']
  if(type==='Cavalry')return flag&&flag!=='signum'?['horse','guide']:['horse']
  return ['man',...dress.pikes?['pike']:[],...flag?[flag==='signum'?'signum':'flag']:[],...type==='Airborne'?['chute']:[]]
}
