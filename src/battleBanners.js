import * as T from 'three'
import {landAir,castShadow,shadowMaterial} from './battleLand.js'
import {finish} from './seaLight.js'
import {clothForm,eagled,flagFor,flagSheet} from './battles/flags.js'
import {eagleTop,signumForm} from './battleMuseum/tin.js'

// The flags of a land battle in 3D: a staff with a cloth that streams with the wind, for the French with an eagle, and the standards of Rome.
const vertex=`
attribute vec4 iAt;attribute vec2 iFlag;attribute vec4 aColour;attribute vec2 aCloth;
${landAir}${castShadow}
varying vec2 vUv2;varying float vCloth;
vec3 hung(out float ground,out vec3 n){
  // iAt: x, z, height of a man, height of the staff in men. iFlag: cell on the sheet, own number.
  vec3 p=position;n=normal;
  if(aColour.a<.5){p.y+=iAt.w*(aCloth.y);}
  else{
    float k=p.x,sway=.13*sin(k*5.2-uTime*5.+iFlag.y*9.)+.05*sin(k*9.-uTime*7.3+p.y*3.),bend=cos(k*5.2-uTime*5.+iFlag.y*9.)*.55;
    vec2 w=uWind,side=vec2(-w.y,w.x);
    p=vec3(w.x*k+side.x*sway*k,p.y+iAt.w-.04-k*k*.1,w.y*k+side.y*sway*k);
    n=normalize(vec3(side.x,.15,side.y)-vec3(w.x,0.,w.y)*bend*k);
  }
  vUv2=uv;vCloth=aColour.a;
  ground=landAt(iAt.xy).x;
  return p*iAt.z+vec3(iAt.x,ground,iAt.y);
}
`
/** What a flag stands on: plain, eagle, or signum for the standards of Rome. */
export const bannerKind=key=>key==='signum'?key:eagled(key)?'eagle':'plain'
/** The corners of one flag of a kind. */
export function bannerForm(kind){
  // The foot of the staff stays on the ground, its head rises.
  const staff=()=>[new T.CylinderGeometry(.013,.016,1,5,1,true).translate(0,.5,0).scale(1,.001,1),0,y=>y>.0005?1:0,'#5a3b22'],plain=()=>[staff(),[clothForm().scale(.92,.92,1),1,0]]
  // Each part: its form, 1 if it is the cloth, 1 if it rises with the top of the staff
  const parts=kind==='signum'?[[signumForm(),0,0]]:kind==='eagle'?[...plain(),[eagleTop().scale(.72,.72,.72),0,1]]:[...plain(),[new T.ConeGeometry(.03,.13,5).translate(0,.06,0),0,1,'#b08a3c']]
  const pos=[],nor=[],uv=[],col=[],at=[]
  for(const [raw,cloth,top,paint] of parts){
    const g=raw.index?raw.toNonIndexed():raw,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,c=g.attributes.color,one=paint&&new T.Color(paint)
    for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(t?.getX(i)||0,t?.getY(i)||0);at.push(0,typeof top==='function'?top(p.getY(i)):top);col.push(...c?[c.getX(i),c.getY(i),c.getZ(i)]:one?one.toArray():[1,1,1],cloth)}
  }
  const g=new T.InstancedBufferGeometry();for(const [name,list,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['aColour',col,4],['aCloth',at,2]])g.setAttribute(name,new T.Float32BufferAttribute(list,size))
  return g
}
/** units as in the battle, id its name. Null where nobody carried a flag. */
export function battleBanners(scene,uniforms,id,units){
  const keys=units.map(u=>flagFor(id,u)),drawn=[...new Set(keys.filter(k=>k&&k!=='signum'))]
  if(!keys.some(Boolean))return null
  const sheet=drawn.length?flagSheet(drawn):null,own={...uniforms,uSheet:{value:sheet?.map||null},uCells:{value:new T.Vector2(sheet?.across||1,sheet?.down||1)}}
  const look=new T.ShaderMaterial({uniforms:own,side:T.DoubleSide,vertexShader:`${vertex}
varying vec3 vC,vLit,vAdd;varying float vKeep;uniform vec2 uCells;
void main(){
  float ground;vec3 n,p=hung(ground,n);
  // A thin cloth is light on both sides.
  float shade=cloudShade(iAt.xy);if(vCloth>.5&&dot(n,uSun)<0.)n=-n;
  vC=aColour.rgb;vLit=litBy(vec3(1.),n,shade)*(.8+.2*shade);
  vKeep=airTo(p,landAt(iAt.xy).y,p.y-ground,vAdd);
  vUv2=(vec2(mod(iFlag.x,uCells.x),uCells.y-1.-floor(iFlag.x/uCells.x))+mix(vec2(.012),vec2(.988),vUv2))/uCells;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,fragmentShader:`varying vec3 vC,vLit,vAdd;varying float vKeep,vCloth;varying vec2 vUv2;uniform sampler2D uSheet;
void main(){vec3 c=vCloth>.5?texture2D(uSheet,vUv2).rgb:vC;gl_FragColor=vec4(c*vLit*vKeep+vAdd,1.);
${finish}}`})
  const dark=shadowMaterial(own,`${vertex}void main(){float g;vec3 n,p=laidDown(hung(g,n),g);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`),made=[look,dark]
  if(sheet)made.push(sheet.map)
  function form(kind){
    const g=bannerForm(kind)
    const rows=[['iAt',4],['iFlag',2]].map(([name,size])=>{const a=new T.InstancedBufferAttribute(new Float32Array(units.length*size),size).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a})
    const meshes=[look,dark].map((m,i)=>{const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=i;scene.add(mesh);return mesh});made.push(g)
    return {g,rows,meshes,n:0}
  }
  const forms={}
  for(const key of keys)if(key){const kind=bannerKind(key);forms[kind]??=form(kind)}
  return {
    begin(){for(const k in forms)forms[k].n=0},
    /** The flag of unit i, on foot or on horseback, at x, z. size is the height of a man there. */
    put(i,x,z,size,mounted){
      const key=keys[i]
      if(!key)return
      const f=forms[bannerKind(key)],k=f.n++
      f.rows[0].setXYZW(k,x,z,size,mounted?2.85:2.4);f.rows[1].setXY(k,Math.max(0,drawn.indexOf(key)),i*.37%1)
    },
    end(shadows=true){for(const k in forms){const f=forms[k];f.g.instanceCount=f.n;f.meshes.forEach((m,i)=>{m.visible=f.n>0&&(!i||shadows)});for(const a of f.rows)a.needsUpdate=true}},
    dispose(){for(const x of made)x.dispose()}
  }
}
