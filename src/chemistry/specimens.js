import * as T from 'three'
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// What lies in the show cases: a model for each element, built from a few kinds of things. Lengths are free, y is up and the thing stands on y=0.
const TAU=2*Math.PI
/** How finely lumps and broken pieces are divided. The TV app takes less, see src/tv/invention.js. */
export const fine={share:1}
/** Chance that is the same on each visit. */
const dice=seed=>()=>{seed=(seed*16807+11)%2147483647;return seed/2147483647}
const shade=(hex,by)=>'#'+new T.Color(hex).offsetHSL(0,0,by).getHexString()
const metal=(color,more)=>new T.MeshStandardMaterial({color,metalness:1,roughness:.28,...more})
const dull=(color,more)=>new T.MeshStandardMaterial({color,metalness:0,roughness:.75,...more})
const glow=(color,power=1.6)=>new T.MeshStandardMaterial({color:'#111',emissive:color,emissiveIntensity:power,roughness:.6})
/** Glass: nearly nothing seen straight on, bright where it curves away. */
function glass(color='#dff3f2',clear=.09){
  const own=new T.MeshStandardMaterial({color,roughness:.06,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.6})
  own.userData.clear=clear
  own.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);diffuseColor.a=mix(${clear.toFixed(3)},.8,rim);\n#include <opaque_fragment>`)}
  return own
}
const vapour=(color,opacity)=>new T.MeshStandardMaterial({color,transparent:true,opacity,depthWrite:false,roughness:1})
const mesh=(geometry,material,x=0,y=0,z=0)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=!material.transparent;m.receiveShadow=true;return m}
const set=(...parts)=>{const g=new T.Group;g.add(...parts.flat());return g}
const lathe=(points,n=48)=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),n)
/** The same with a flowing outline, for blown glass. */
const blown=points=>new T.LatheGeometry(new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal').getPoints(points.length*7).map(({x,y})=>new T.Vector2(Math.max(0,x),y)),64)
const rod=(r,h,n=32)=>new T.CylinderGeometry(r,r,h,n)
/** Soft light around something that glows. It covers instead of adding, so that it also shows on a bright wall. */
function halo(color,size,power=.55){
  const canvas=Object.assign(document.createElement('canvas'),{width:128,height:128}),c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff80');g.addColorStop(.6,'#ffffff1c');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)
  const own=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color,opacity:power,transparent:true,depthWrite:false}));own.scale.setScalar(size);return own
}
/** Uneven surface, the same for the same place, so that seams stay closed. */
const waves=(x,y,z,s)=>Math.sin(x*2.1+s)*Math.cos(y*2.7-s*1.3)+Math.sin(z*3.3+x*1.7+s*2)*.6+Math.sin(x*6.1+y*5.3+z*4.7+s)*.28+Math.sin(y*11+z*9.3-x*8+s*3)*.13
function lump(r,seed=1,{rough=.16,flat=[1,.72,.86],detail=5,pits=0}={}){
  const g=new T.IcosahedronGeometry(1,Math.round(detail*6*fine.share)),p=g.attributes.position,v=new T.Vector3
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    let k=1+rough*waves(v.x,v.y,v.z,seed)
    if(pits)k-=pits*Math.max(0,Math.sin(v.x*7+seed)*Math.sin(v.y*8-seed)*Math.sin(v.z*7.5)-.25)
    p.setXYZ(i,v.x*k*r*flat[0],v.y*k*r*flat[1],v.z*k*r*flat[2])
  }
  smooth(g);g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y-r*.02,0);return g
}
/** Normals across the edges of loose triangles. */
function smooth(g){
  g.computeVertexNormals()
  const p=g.attributes.position,n=g.attributes.normal,sum=new Map,key=i=>`${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`
  for(let i=0;i<p.count;i++){const k=key(i),a=sum.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);sum.set(k,a)}
  for(let i=0;i<p.count;i++){const [x,y,z]=sum.get(key(i)),l=Math.hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)}
}
/** A broken piece: a ball from which flat faces were struck, with a fine grain. */
function shard(r,seed,{flat=[1,.75,.8],faces=20,grain=.012,detail=18}={}){
  const g=new T.IcosahedronGeometry(1,Math.round(detail*fine.share)),p=g.attributes.position,v=new T.Vector3,next=dice(seed),cuts=[]
  for(let i=0;i<faces;i++){const h=1-2*(i+.5)/faces,a=i*2.4+next()*1.5,w=Math.sqrt(1-h*h);cuts.push([new T.Vector3(Math.cos(a)*w,h+(next()-.5)*.3,Math.sin(a)*w).normalize(),.62+next()*.24])}
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    let k=1;for(const [n,far] of cuts){const d=n.dot(v);if(d>.01)k=Math.min(k,far/d)}
    k*=1+grain*waves(v.x*3,v.y*3,v.z*3,seed)
    p.setXYZ(i,v.x*k*r*1.2*flat[0],v.y*k*r*1.2*flat[1],v.z*k*r*1.2*flat[2])
  }
  smooth(g);g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);return g
}
const facets={cube:()=>new T.BoxGeometry(1,1,1),octa:()=>new T.OctahedronGeometry(.72),prism:()=>new T.CylinderGeometry(.42,.5,1.5,6),plate:()=>new T.CylinderGeometry(.75,.75,.16,6),dipyramid:()=>{const g=new T.OctahedronGeometry(.62);g.scale(.8,1.35,1);return g}}
/** Crystals that have grown into each other around a middle. */
function cluster(kind,material,seed,{many=26,size=.34,wide=.8,high=.55,even=.5}={}){
  const next=dice(seed),shape=facets[kind](),all=new T.InstancedMesh(shape,material,many),m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler
  for(let i=0;i<many;i++){
    const a=i*2.39996,k=Math.sqrt((i+.5)/many),s=size*(1.35-k*.75)*(1-even/2+next()*even),y=high*(1-k*k)*(.7+next()*.4)
    e.set((next()-.5)*1.5+Math.sin(a)*k*.9,next()*TAU,(next()-.5)*1.5-Math.cos(a)*k*.9);q.setFromEuler(e)
    all.setMatrixAt(i,m.compose(new T.Vector3(Math.cos(a)*k*wide,Math.max(s*.42,y),Math.sin(a)*k*wide*.8),q,new T.Vector3(s,s,s)))
  }
  material.flatShading=true;all.castShadow=all.receiveShadow=true
  return all
}
/** A bar as it comes from the mould, with its sign pressed in. */
function bar(color,sign,{rough=.3,w=1.9,h=.5,d=.9,...more}={}){
  const s=new T.Shape;s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(d/2-.13,h);s.lineTo(-d/2+.13,h);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:4,steps:12});g.translate(0,.05,-w/2);g.rotateY(Math.PI/2)
  const body=mesh(g,metal(color,{roughness:rough,...more})),canvas=Object.assign(document.createElement('canvas'),{width:256,height:128}),c=canvas.getContext('2d')
  c.font='700 92px Inter Variable,Inter,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffffb0';c.fillText(sign,130,69);c.fillStyle='#0a0a0ac0';c.fillText(sign,128,66)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mark=mesh(new T.PlaneGeometry(1,.5).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map,transparent:true,roughness:.6,metalness:.4,polygonOffset:true,polygonOffsetFactor:-2}),0,h+.105,0);mark.castShadow=false
  return set(body,mark)
}
function pellets(material,seed,{many=34,r=.15,wide=.85,geometry}={}){
  const next=dice(seed),all=new T.InstancedMesh(geometry||new T.SphereGeometry(1,20,14),material,many),m=new T.Matrix4,put=[]
  for(let i=0;i<many;i++){
    let best
    for(let t=0;t<30;t++){
      const a=next()*TAU,k=Math.sqrt(next())*wide*(.55+.45*i/many),x=Math.cos(a)*k,z=Math.sin(a)*k,s=r*(.85+next()*.3)
      // Each lies on those below it.
      let y=s;for(const o of put){const d=Math.hypot(o[0]-x,o[2]-z),t=o[3]+s;if(d<t*.94)y=Math.max(y,o[1]+Math.sqrt(t*t-d*d)*.9)}
      if(!best||y<best[1])best=[x,y,z,s]
    }
    put.push(best)
    all.setMatrixAt(i,m.compose(new T.Vector3(best[0],best[1],best[2]),new T.Quaternion().setFromEuler(new T.Euler(next()*6,next()*6,next()*6)),new T.Vector3(best[3],best[3]*.86,best[3])))
  }
  all.castShadow=all.receiveShadow=true;return all
}
/** Titanium, zirconium and hafnium are cleaned by letting them grow as crystals on a hot wire. */
function crystalRod(color,seed){
  const next=dice(seed),n=420,all=new T.InstancedMesh(new T.OctahedronGeometry(1),metal(color,{roughness:.24,flatShading:true}),n),m=new T.Matrix4
  for(let i=0;i<n;i++){const a=next()*TAU,x=(next()-.5)*2.3,s=.07+next()*.09,r=.23;all.setMatrixAt(i,m.compose(new T.Vector3(x,.32+Math.sin(a)*r,Math.cos(a)*r),new T.Quaternion().setFromEuler(new T.Euler(next()*6,next()*6,next()*6)),new T.Vector3(s,s*1.25,s)))}
  all.castShadow=all.receiveShadow=true
  const core=mesh(rod(.24,2.36).rotateZ(Math.PI/2),metal(shade(color,-.08),{roughness:.4}),0,.32,0)
  return set(all,core)
}
const foot=(w=.62)=>mesh(lathe([[0,0],[w,0],[w,.07],[w-.05,.12],[w-.1,.14],[0,.14]]),dull('#2a1c14',{roughness:.4}))
/** Sealed glass, drawn out to a tip, with what lies in it. */
function ampoule(inside,{r=.5,h=1.5,tint}={}){
  const g=[[0,0],[r*.8,0],[r*.96,.04],[r,.13],[r,h*.72],[r*.92,h*.84],[r*.6,h*.96],[r*.24,h*1.03],[r*.13,h*1.1],[r*.1,h*1.25],[r*.03,h*1.32],[0,h*1.33]]
  const shell=mesh(blown(g),glass(tint),0,.15,0);shell.renderOrder=3
  const own=set(...inside);own.position.y=.17
  return set(foot(r+.16),own,shell)
}
const pieces=(material,seed,many=5,r=.2,make=(s,i)=>shard(s,seed*31+i*7,{flat:[1,.8,.9]}))=>{
  const next=dice(seed),out=[]
  for(let i=0;i<many;i++){const a=i*2.4,k=i?.21:0,m=mesh(make(r*(.85+next()*.35),i),material,Math.cos(a)*k,i>3?r*1.1:0,Math.sin(a)*k);m.rotation.y=next()*6;out.push(m)}
  return out
}
/** Loose pieces side by side, two of them on top. */
const heap=(material,seed,make)=>{const next=dice(seed);return set([[0,0],[.66,.1],[-.62,.16],[.2,.62],[-.3,-.55],[.12,.12],[-.38,.3]].map(([x,z],i)=>{const m=mesh(make(.34*(.85+next()*.3),seed*17+i),material,x,i>4?.36:0,z);m.rotation.set(i>4?.3:0,next()*6,i>4?-.2:0);return m}))}
/** Gas under current: two bulbs with metal ends, joined by a thin tube in which it shines most. */
function tube(color,core='#ffffff',strong=1){
  const y=.14,p=[[0,0],[.1,0],[.26,.06],[.33,.2],[.33,.42],[.25,.56],[.11,.66],[.09,.72],[.09,1.5],[.11,1.56],[.25,1.66],[.33,1.8],[.33,2.02],[.26,2.16],[.1,2.22],[0,2.22]]
  const shell=mesh(blown(p),glass('#e8f4f6',.07),0,y+.1,0);shell.renderOrder=4
  const light=glow(color,2.1*strong),thin=glow(core,1.6*strong),gas=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.75*strong,transparent:true,opacity:.42,depthWrite:false})
  const lit=[mesh(rod(.05,.98,16),thin,0,y+1.21,0),mesh(rod(.075,.9,16),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.3*strong,transparent:true,opacity:.6,depthWrite:false}),0,y+1.21,0),...[.41,2.01].map(at=>mesh(new T.SphereGeometry(.28,24,16).scale(1,.92,1),gas,0,y+at,0))]
  const halos=[halo(color,1.5,.5),halo(color,1.15,.35),halo(color,1.15,.35)];halos[0].scale.y=2.3;halos[0].position.y=y+1.21;halos[1].position.y=y+.41;halos[2].position.y=y+2.01
  const steel=metal('#c9cdd2'),ends=[.04,2.36].map(at=>mesh(rod(.12,.16),metal('#b99346'),0,y+at,0)),pins=[.28,2.12].map(at=>mesh(rod(.03,.32,12),steel,0,y+at,0)),plates=[.4,2.0].map(at=>mesh(rod(.13,.02),steel,0,y+at,0))
  const post=mesh(rod(.04,2.55),metal('#8d7440'),-.52,y+1.25,0),arms=[.07,2.38].map(at=>mesh(rod(.03,.5,12).rotateZ(Math.PI/2),metal('#8d7440'),-.27,y+at,0))
  const group=set(foot(.74),...lit,...halos,shell,...ends,...pins,...plates,post,...arms)
  let on=true
  return {group,act:{name:['Switch the current','Strom schalten'],on:true,run(next){on=next;for(const m of [...lit,...halos])m.visible=on}},step:time=>{if(!on)return false;const k=1+Math.sin(time*31)*.03+Math.sin(time*7)*.03;light.emissiveIntensity=2.1*k;thin.emissiveIntensity=1.6*strong*k;return true}}
}
const dish=()=>mesh(lathe([[0,.02],[.7,.02],[.95,.1],[1.06,.26],[1.1,.27],[1.0,.06],[.72,-.02],[0,-.02]]),new T.MeshStandardMaterial({color:'#f3efe6',roughness:.22,side:T.DoubleSide}),0,.02,0)
/** A drop that lies flat, as mercury does. */
const drop=(r,h)=>{const p=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI-Math.PI/2;p.push([Math.max(0,r-h/2+Math.cos(a)*h/2),h/2+Math.sin(a)*h/2])}return lathe([[0,0],...p,[0,h]])}
/** An empty bell jar with a detector on which one atom has just decayed. */
function bell(sign,color,trace){
  const canvas=Object.assign(document.createElement('canvas'),{width:256,height:112}),c=canvas.getContext('2d');c.fillStyle='#c9a55a';c.fillRect(0,0,256,112);c.fillStyle='#2a1c0c';c.font='700 84px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sign,128,60)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const plate=mesh(new T.PlaneGeometry(.62,.27),new T.MeshStandardMaterial({map,metalness:.35,roughness:.4}),0,.33,1.0);plate.rotation.x=-.12;const label=set(plate);label.rotation.y=.42;label.position.y=0
  const jar=mesh(blown([[.86,0],[.86,.5],[.86,1.05],[.8,1.32],[.62,1.55],[.34,1.68],[.1,1.71],[0,1.71]]),glass('#e6f3f4',.05),0,.65,0);jar.renderOrder=5
  const wood=mesh(lathe([[0,0],[1.12,0],[1.12,.05],[1.0,.08],[.97,.56],[1,.6],[.98,.64],[0,.64]]),dull('#33231a',{roughness:.35})),knob=mesh(new T.SphereGeometry(.09,20,14),glass('#e6f3f4',.3),0,2.44,0)
  const chip=mesh(new RoundedBoxGeometry(.98,.06,.98,3,.02),metal('#3b4a6b',{roughness:.22}),0,1.07,0),stand=mesh(rod(.05,.4),metal('#b99346'),0,.85,0),lines=[]
  for(let i=0;i<=8;i++)for(const turn of [0,1]){const l=mesh(new T.BoxGeometry(turn?.012:.94,.004,turn?.94:.012),metal('#aebcd8',{roughness:.3}),turn?-.47+i*.1175:0,1.102,turn?0:-.47+i*.1175);l.castShadow=false;lines.push(l)}
  const board=set(chip,...lines);board.rotation.y=.5
  const spark=mesh(new T.SphereGeometry(.028,16,12),glow(color,3),.12,1.12,.08),around=halo(color,.62,.85);around.position.copy(spark.position)
  const rays=trace?[...Array(7)].map((_,i)=>{const a=i*.9+.3,l=.25+.13*(i%3),m=mesh(rod(.006,l,6).translate(0,l/2+.03,0),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1,transparent:true,opacity:.65,depthWrite:false}),.12,1.12,.08);m.rotation.set(Math.sin(a)*.9,0,Math.cos(a)*.9);return m}):[]
  return {group:set(wood,label,stand,board,spark,around,...rays,jar,knob),step:time=>{const k=trace?.75+.25*Math.sin(time*9)*Math.sin(time*4.1):Math.max(0,1-(time%2.6)*.75);around.material.opacity=.15+.75*k;around.scale.setScalar(.35+.4*k);for(const r of rays)r.visible=Math.sin(time*5+r.rotation.x*9)>-.2;return true}}
}
/** A trace on a metal disc in a holder of lead, seen through glass. */
function source(color,power=1,face='#cfd3d6'){
  const lead=metal('#747a83',{roughness:.62}),pot=mesh(lathe([[0,0],[.78,0],[.8,.05],[.8,.5],[.74,.56],[.56,.56],[.5,.5],[.48,.4],[0,.4]]),lead),disc=mesh(rod(.4,.06,48),metal(face,{roughness:.32}),0,.44,0),dot=mesh(drop(.17,.03),glow(color,1.5*power),0,.468,0),light=halo(color,1.1,.55*power);light.position.y=.5
  return {group:set(pot,disc,dot,light),dark:true,view:[24,34,1]}
}
/** A drawn glass tip that holds a few micrograms. */
function tip(color){
  const shell=mesh(lathe([[0,0],[.05,.02],[.1,.14],[.13,.4],[.15,1.6],[.17,1.62],[.17,1.66],[.13,1.66]]),glass('#e8f4f6',.12),0,.3,0);shell.renderOrder=4
  const dot=mesh(new T.SphereGeometry(.05,20,14),glow(color,2),0,.4,0),light=halo(color,.7,.6);light.position.y=.4
  const ring=mesh(new T.TorusGeometry(.17,.03,12,32).rotateX(Math.PI/2),metal('#b99346'),0,1.2,0),arm=mesh(rod(.025,.5,12).rotateZ(Math.PI/2),metal('#b99346'),-.4,1.2,0),post=mesh(rod(.035,1.6),metal('#b99346'),-.64,.9,0),base=foot(.8);base.position.x=-.2
  return {group:set(base,shell,dot,light,ring,arm,post),dark:true}
}
/** Bismuth: cubes whose faces grow faster at the edges, so that each side goes inward in square steps. A skin of oxide colours them. */
function stairs(){
  const looks=[...Array(12)].map((_,i)=>metal(new T.Color().setHSL((.88+i*.085)%1,.66,.58),{roughness:.17})),all=new T.Group
  for(const [x,y,z,size,steps,turn,hue] of [[0,.62,0,1.15,8,[.25,.5,.1],0],[.78,.38,.42,.7,6,[.5,1.1,-.3],3],[-.72,.36,.38,.66,6,[-.2,.2,.45],5],[.18,.26,.82,.5,5,[.4,.8,.2],7],[-.3,.42,-.62,.8,6,[.1,.9,.3],2],[.42,1.12,-.12,.5,5,[.7,.3,.5],4],[-.4,1.05,.1,.42,5,[.2,.7,-.5],6]]){
    const cube=new T.Group,wall=size*.42/steps
    for(let i=0;i<steps;i++){
      const w=size-2*i*wall,frame=new T.Shape([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>new T.Vector2(a*w/2,b*w/2))),inner=w/2-wall
      if(i<steps-1)frame.holes.push(new T.Path([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>new T.Vector2(a*inner,b*inner))))
      const g=new T.ExtrudeGeometry(frame,{depth:wall*.9,bevelEnabled:false}).translate(0,0,size/2-(i+1)*wall*.9)
      for(const [a,b] of [[0,0],[Math.PI/2,0],[-Math.PI/2,0],[Math.PI,0],[0,Math.PI/2],[0,-Math.PI/2]]){const m=mesh(g,looks[(i+hue)%12]);m.rotation.set(b,a,0);cube.add(m)}
    }
    cube.position.set(x,y,z);cube.rotation.set(...turn);all.add(cube)
  }
  all.updateMatrixWorld(true);const low=new T.Box3().setFromObject(all).min.y;for(const c of all.children)c.position.y-=low;return all
}
/** Silver as it grows in a vein: curled wires on a bit of rock. */
function wires(){
  const next=dice(41),out=[mesh(shard(.62,3,{flat:[1.1,.5,.95],grain:.05,detail:30}),dull('#8f8a80'))],stuff=metal('#e3e4e2',{roughness:.3})
  for(let i=0;i<46;i++){
    const a=next()*TAU,k=next()*.42,at=new T.Vector3(Math.cos(a)*k,.3,Math.sin(a)*k),points=[at.clone()],lean=.25+next()*.35;let turn=a,rise=.24
    for(let j=0;j<7;j++){turn+=(next()-.35)*.9;rise-=.03+next()*.045;at.add(new T.Vector3(Math.cos(turn)*lean*.45,rise,Math.sin(turn)*lean*.45));at.y=Math.max(at.y,.12);points.push(at.clone())}
    out.push(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),36,.018+next()*.045,8),stuff))
  }
  return set(...out)
}
/** Native copper: branches of small crystals, green in the hollows. */
function branches(){
  const next=dice(17),spots=[],grow=(x,y,z,a,b,size,left)=>{
    for(let i=0;i<left;i++){
      x+=Math.cos(a)*Math.cos(b)*size*.72;y+=Math.sin(b)*size*.72;z+=Math.sin(a)*Math.cos(b)*size*.72;spots.push([x,y,z,size]);size*=.965;a+=(next()-.5)*.3;b+=(next()-.5)*.25
      if(size>.06&&next()<.34)grow(x,y,z,a+(next()<.5?1:-1)*(.8+next()*.5),b+(next()-.5)*.9,size*.8,left*.5|0)
    }}
  for(const [a,b] of [[0,1.2],[1.3,.9],[2.6,.75],[3.7,1],[5,.8],[.6,.3],[3.3,.25]])grow(0,.2,0,a,b,.16,12)
  const n=spots.length,all=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({metalness:.92,roughness:.34,flatShading:true}),n),m=new T.Matrix4,c=new T.Color
  spots.forEach(([x,y,z,s],i)=>{const k=s*1.02;all.setMatrixAt(i,m.compose(new T.Vector3(x,Math.max(k*.6,y),z),new T.Quaternion().setFromEuler(new T.Euler(next()*3,next()*3,next()*3)),new T.Vector3(k,k,k)));all.setColorAt(i,next()<.12?c.set('#4f9a80'):c.set(next()<.4?'#a9552f':'#d67d4e'))})
  all.castShadow=all.receiveShadow=true;return all
}
/** A cut diamond on a piece of graphite. */
function carbon(){
  const rock=mesh(shard(.95,5,{flat:[1.15,.55,.95],grain:.035,detail:40}),new T.MeshStandardMaterial({color:'#45494f',metalness:.6,roughness:.46})),n=16,p=[],add=(r,y,k,turn)=>{for(let i=0;i<k;i++){const a=(i+turn)/k*TAU;p.push(new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r))}}
  add(.22,.16,8,.5);add(.33,.09,8,0);add(.4,.01,n,0);add(.4,-.015,n,0);add(.2,-.2,8,.5);p.push(new T.Vector3(0,-.36,0))
  const body=new ConvexGeometry(p),inner=mesh(body,new T.MeshStandardMaterial({color:'#dcebf5',metalness:.95,roughness:.03,flatShading:true,envMapIntensity:2.2,transparent:true,opacity:.86}))
  inner.castShadow=true;inner.position.set(.06,1.06,.16);inner.rotation.set(.35,.3,-.2);inner.scale.setScalar(1.1)
  return set(rock,inner)
}
function forged(){
  const g=new T.BoxGeometry(2.3,.3,.3,90,8,8),p=g.attributes.position,colours=new Float32Array(p.count*3),c=new T.Color,rust=new T.Color('#5e2c17'),steel=new T.Color('#787d82')
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.max(-1,Math.min(1,x/.62))*2.4,k=1+.03*waves(x*3,y*4,z*4,2)
    p.setXYZ(i,x,(y*Math.cos(a)-z*Math.sin(a))*k+.22,(y*Math.sin(a)+z*Math.cos(a))*k)
    c.copy(steel).lerp(rust,Math.max(0,Math.min(1,.45+.5*waves(x*2.2,y*5,z*5,7))));c.toArray(colours,i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(colours,3));g.computeVertexNormals()
  return mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.62}))
}
/** Clock face with radium paint. */
function clock(){
  const canvas=Object.assign(document.createElement('canvas'),{width:512,height:512}),c=canvas.getContext('2d');c.translate(256,256);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#8dffb0'
  c.font='700 62px Georgia,serif';for(let i=1;i<=12;i++){const a=i/12*TAU;c.fillText(i,Math.sin(a)*186,-Math.cos(a)*186)}
  for(let i=0;i<60;i++){const a=i/60*TAU,r=i%5?2.5:6;c.beginPath();c.arc(Math.sin(a)*236,-Math.cos(a)*236,r,0,7);c.fill()}
  for(const [a,l,w] of [[-.9,118,17],[.95,166,12]]){c.save();c.rotate(a);c.beginPath();c.moveTo(-w/2,14);c.lineTo(-w/2,-l*.8);c.lineTo(0,-l);c.lineTo(w/2,-l*.8);c.lineTo(w/2,14);c.fill();c.restore()}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const lit=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:'#6dffa0',emissiveIntensity:.7,transparent:true,roughness:.8}),face=mesh(new T.CircleGeometry(.84,64),lit,0,0,.075)
  const body=set(mesh(rod(.98,.2,64).rotateX(Math.PI/2),metal('#9a7a3a',{roughness:.35}),0,0,-.04),mesh(new T.CircleGeometry(.86,64),dull('#15181b'),0,0,.065),face,mesh(new T.TorusGeometry(.92,.07,16,64),metal('#c9a357',{roughness:.22}),0,0,.07),mesh(new T.SphereGeometry(.035,16,12),metal('#c9a357'),0,0,.09))
  body.position.y=1.02;body.rotation.x=-.16
  const feet=[-.5,.5].map(x=>mesh(new T.SphereGeometry(.09,16,12),metal('#9a7a3a'),x,.09,.12))
  return {group:set(body,...feet),dark:true,glowing:[lit]}
}
function lampCoil(){
  const points=[];for(let i=0;i<=240;i++){const a=i/240*TAU*12;points.push(new T.Vector3(-.62+i/240*1.24,.95+Math.sin(a)*.12,.42+Math.cos(a)*.12))}
  const hot=glow('#ffb45e',2.2),coil=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),720,.022,8),hot),light=halo('#ffb45e',1.9,.6);light.position.set(0,.95,.42);light.scale.y=1
  const legs=[-.62,.62].map(x=>mesh(rod(.025,.84),metal('#b99346'),x,.5,.54)),base=mesh(new RoundedBoxGeometry(1.7,.14,.4,3,.04),dull('#2a1c14',{roughness:.4}),0,.07,.5),stick=mesh(rod(.13,2.1).rotateZ(Math.PI/2),metal('#8d9298',{roughness:.3}),0,.13,-.2)
  return {group:set(stick,base,...legs,coil,light),act:{name:['Switch the current','Strom schalten'],on:true,run(on){hot.emissiveIntensity=on?2.2:0;hot.color.set(on?'#111':'#7d8288');light.visible=on}}}
}
/** Gallium lies as a block in its own puddle. The warmer the hand, the more of it has run. */
function melting(){
  const stuff=metal('#c4cbd6',{roughness:.12}),block=mesh(new RoundedBoxGeometry(.62,.5,.5,5,.09),stuff,0,.27,0),pool=mesh(drop(.72,.12),stuff,0,.05,0)
  let to=.35,now=.35
  const put=()=>{block.scale.set(1-now*.35,Math.max(.02,1-now),1-now*.35);block.position.y=.07+.25*(1-now);block.visible=now<.97;pool.scale.set(.35+.62*now,1,.35+.62*now)}
  put()
  return {group:set(dish(),block,pool),act:{name:['Warm it in the hand','In der Hand wärmen'],on:false,run(on){to=on?1:.35}},step:(time,past)=>{const was=now;now+=Math.sign(to-now)*Math.min(Math.abs(to-now),past*.28);if(now!==was)put();return now!==to}}
}
const lots=(color,seed,more)=>mesh(shard(.85,seed,{flat:[1.1,.7,.88],detail:44}),metal(color,{roughness:.3,...more}))
const grown=(kind,color,seed,more,how)=>cluster(kind,metal(color,{roughness:.22,...more}),seed,how)
const bead=(color,seed)=>mesh(lump(.7,seed,{rough:.035,flat:[1.12,.66,1]}),metal(color,{roughness:.12}))
const sealed=(color,seed,more)=>ampoule(pieces(metal(color,{roughness:.36,...more}),seed))
const cuts=(color,seed)=>ampoule(pieces(metal(color,{roughness:.3}),seed,5,.2,(s,i)=>new RoundedBoxGeometry(s*1.9,s*1.25,s*1.5,3,.04).translate(0,s*.63,0)))

const makers={
  H:()=>tube('#ff6fa8','#ffd9ea'),He:()=>tube('#ffc39a','#fff1de'),N:()=>tube('#b889ff','#f0dcff'),O:()=>tube('#c9c4ff','#f4f0ff',.85),Ne:()=>tube('#ff4a1f','#ffc08a'),Ar:()=>tube('#a86bff','#ecd6ff'),Kr:()=>tube('#cfd9ff','#ffffff',.9),Xe:()=>tube('#6f9bff','#e2edff'),
  F:()=>ampoule([mesh(rod(.45,1.05),vapour('#f1eda0',.3),0,.55,0)]),
  Cl:()=>ampoule([mesh(rod(.45,1.05),vapour('#c8dc3c',.5),0,.55,0)]),
  Br:()=>ampoule([mesh(lathe([[0,0],[.42,0],[.46,.08],[.46,.42],[0,.42]]),new T.MeshStandardMaterial({color:'#5a0f06',roughness:.08})),mesh(rod(.45,.7),vapour('#b8441a',.5),0,.77,0)]),
  I:()=>ampoule([cluster('plate',metal('#3a3348',{roughness:.25}),9,{many:20,size:.2,wide:.3,high:.24}),mesh(rod(.45,.95),vapour('#8a3fc4',.34),0,.6,0)]),
  Rn:()=>{const light=halo('#8affc8',1.7,.5);light.position.y=.85;return {group:set(ampoule([mesh(rod(.45,1.05),new T.MeshStandardMaterial({color:'#8affc8',emissive:'#5affb0',emissiveIntensity:.5,transparent:true,opacity:.2,depthWrite:false}),0,.55,0)]),light),dark:true}},
  Li:()=>cuts('#c9c6bd',2),Na:()=>cuts('#dcd8cc',3),K:()=>cuts('#c3c8d6',4),
  Rb:()=>ampoule([mesh(lathe([[0,0],[.42,0],[.46,.08],[.46,.3],[.3,.4],[0,.36]]),metal('#d6d3cf',{roughness:.16}))]),
  Cs:()=>ampoule([mesh(lathe([[0,0],[.42,0],[.46,.08],[.46,.36],[.36,.32],[0,.29]]),metal('#ecc86f',{roughness:.1}))]),
  Sr:()=>sealed('#d8cfae',5),Ba:()=>sealed('#c9cbbd',6),La:()=>sealed('#c5c3bd',7),Ce:()=>sealed('#b3b0aa',8),Pr:()=>sealed('#c3c4ae',9),Eu:()=>sealed('#d2c48e',10),Tl:()=>sealed('#9aa3b0',11,{roughness:.5}),
  Be:()=>lots('#9da1a4',12,{roughness:.42}),B:()=>heap(new T.MeshStandardMaterial({color:'#2a282b',metalness:.4,roughness:.3}),13,shard),
  C:carbon,Mg:()=>grown('plate','#dfe2e4',14,{},{many:34,size:.36}),Al:()=>bar('#dfe3e6','Al'),Si:()=>lots('#5c6673',15,{roughness:.14}),
  P:()=>{const stuff=new T.MeshStandardMaterial({color:'#efe9c4',emissive:'#9dff7a',emissiveIntensity:.22,roughness:.5}),light=halo('#a8ff86',1.3,.35);light.position.y=.45;return {group:set(ampoule([...pieces(stuff,16,5,.17,s=>rod(s*.8,s*2.2,20).rotateZ(1.4).translate(0,s*.8,0)),mesh(rod(.45,.75),vapour('#bfe4ea',.26),0,.4,0)]),light),dark:true,glowing:[stuff]}},
  S:()=>set(mesh(shard(.98,8,{flat:[1.1,.42,.92],grain:.05,detail:36}),dull('#77716a')),cluster('dipyramid',new T.MeshStandardMaterial({color:'#ffdc1c',emissive:'#a87800',emissiveIntensity:.22,roughness:.16}),18,{many:34,size:.4,wide:.7,high:.4}).translateY(.42)),
  Ca:()=>lots('#c9c7bd',19,{roughness:.62,metalness:.7}),Sc:()=>grown('prism','#d8d3c2',20,{},{size:.36}),Ti:()=>crystalRod('#b5b7bb',21),V:()=>grown('cube','#b9bfc6',22,{},{size:.42}),
  Cr:()=>grown('cube','#d3dbe2',23,{roughness:.1},{many:30,size:.44}),Mn:()=>{const all=heap(metal('#9a928c',{roughness:.38}),24,(r,i)=>shard(r*1.35,i,{flat:[1,.34,.85],grain:.03}));for(const m of all.children)m.position.y*=.62;return all},
  Fe:forged,Co:()=>set(pellets(metal('#9ba0aa',{roughness:.4}),25,{many:22,r:.14,wide:.55}).translateX(-.42),mesh(new RoundedBoxGeometry(.62,.62,.62,4,.06),new T.MeshStandardMaterial({color:'#0f2fd0',emissive:'#0a1c9a',emissiveIntensity:.45,roughness:.06,transparent:true,opacity:.92}),.62,.31,.05)),
  Ni:()=>pellets(metal('#c8c2b2',{roughness:.2}),26),Cu:branches,Zn:()=>bar('#b7c0ca','Zn',{rough:.42}),Ga:melting,Ge:()=>lots('#8d9194',27,{roughness:.2}),
  As:()=>grown('plate','#6d7074',28,{roughness:.36},{many:36,size:.3}),Se:()=>heap(new T.MeshStandardMaterial({color:'#2b2025',emissive:'#5a0d10',emissiveIntensity:.22,metalness:.5,roughness:.16}),29,shard),
  Y:()=>grown('prism','#c9cac8',30,{},{size:.34}),Zr:()=>crystalRod('#c6c4bf',31),
  Nb:()=>{const all=grown('cube','#ffffff',32,{roughness:.2},{many:30,size:.4}),c=new T.Color;for(let i=0;i<30;i++)all.setColorAt(i,c.setHSL([.6,.74,.11,.5,.86,.62][i%6],i%3?.5:.12,.62));return all},
  Mo:()=>lots('#a8adb0',33,{roughness:.24}),Tc:()=>source('#8fb7ff',.35,'#b9bcc0'),Ru:()=>grown('prism','#c3c9ce',34,{roughness:.14},{size:.32}),Rh:()=>bead('#dfe0e4',35),Pd:()=>bar('#d9d6cf','Pd',{w:1.6,h:.34,d:.9}),Ag:wires,
  Cd:()=>set(mesh(rod(.24,2.1).rotateZ(Math.PI/2),metal('#c1c9d2',{roughness:.3}),0,.24,0),mesh(rod(.24,1.2).rotateZ(Math.PI/2).rotateY(.5),metal('#c1c9d2',{roughness:.3}),.1,.24,.62)),
  In:()=>{const left=bar('#d4d8e2','In',{rough:.2,w:1.15}),right=mesh(new RoundedBoxGeometry(.55,.52,.85,4,.06),metal('#d4d8e2',{roughness:.12}),.98,.28,.1);left.position.x=-.3;right.rotation.y=-.35;return set(left,right)},
  Sn:()=>bar('#d6d5cf','Sn',{rough:.24}),Sb:()=>grown('plate','#cdd6de',36,{roughness:.12},{many:40,size:.36}),Te:()=>grown('prism','#c9c6bf',37,{roughness:.14},{many:30,size:.3,high:.6}),
  Nd:()=>{const m=mesh(lump(.46,39,{rough:.12,flat:[1.1,.7,.9]}),metal('#a9a49a',{roughness:.45}),-.62,0,.1),stack=[0,1,2].map(i=>mesh(rod(.36,.17,48),metal('#eef1f3',{roughness:.26}),.5+i*.012,.085+i*.176,0)),next=dice(5),hairs=[...Array(70)].map(()=>{const a=next()*TAU,l=.1+next()*.13,h=mesh(new T.ConeGeometry(.012,l,5).translate(0,l/2,0),metal('#3a3d40',{roughness:.5}),.52+Math.cos(a)*.33*next()**.3,.52,Math.sin(a)*.33*next()**.3);h.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);return h});return set(m,...stack,...hairs)},
  Pm:()=>source('#7fd0ff',.8),Sm:()=>grown('prism','#c7bfae',40,{},{size:.34}),Gd:()=>lots('#b4b5b3',41),Tb:()=>lots('#bcbab4',42),Dy:()=>grown('plate','#cfd0ce',43,{},{size:.36}),Ho:()=>lots('#c4bfae',44),Er:()=>lots('#c6c4c0',45),Tm:()=>grown('prism','#cdd1d4',46,{},{size:.32}),Yb:()=>lots('#d1c7a9',47),Lu:()=>lots('#cccfd2',48),
  Hf:()=>crystalRod('#bdbec4',49),Ta:()=>grown('octa','#8e929f',50,{},{size:.42}),W:lampCoil,Re:()=>bead('#b3b7bd',51),Os:()=>grown('prism','#93a8c6',52,{roughness:.1},{many:34,size:.3}),Ir:()=>bead('#e4e4df',53),
  Pt:()=>mesh(lump(.8,54,{rough:.13,pits:.5}),metal('#c9c6bf',{roughness:.36})),Au:()=>mesh(lump(.85,55,{rough:.19,pits:.6}),metal('#ffc53d',{roughness:.24})),
  Hg:()=>{const stuff=metal('#dfe4ea',{roughness:.03});return set(dish(),mesh(drop(.62,.15),stuff,-.08,.05,0),...[[.68,.12,.09],[.6,-.32,.06],[.78,-.1,.045],[-.55,.55,.07],[.35,.66,.05]].map(([x,z,r])=>mesh(new T.SphereGeometry(r,20,14),stuff,x,.05+r+(Math.hypot(x,z)>.75?.05:0),z)))},
  Pb:()=>bar('#7d8590','Pb',{rough:.55}),Bi:stairs,
  Po:()=>source('#7fb0ff',.8),At:()=>bell('At','#c5a4ff',true),Fr:()=>bell('Fr','#ffb08a',true),Ra:clock,Ac:()=>source('#6fb4ff',1.1),Th:()=>lots('#85888a',56,{roughness:.45}),
  Pa:()=>ampoule([mesh(shard(.17,57),metal('#c6c8c4'))],{r:.36,h:1.1}),
  U:()=>{const stuff=new T.MeshStandardMaterial({color:'#b6f23c',emissive:'#6fd80c',emissiveIntensity:.5,roughness:.08,transparent:true,opacity:.8,side:T.DoubleSide}),cup=mesh(lathe([[0,0],[.3,0],[.3,.04],[.07,.1],[.06,.34],[.2,.44],[.38,.62],[.43,1],[.4,1],[.35,.66],[.18,.49],[0,.46]]),stuff,.62,0,.05),light=halo('#a6ff3a',1.3,.3);light.position.set(.62,.65,.05);return {group:set(mesh(lump(.52,58,{rough:.08,flat:[1,.55,.95]}),metal('#5b5a52',{roughness:.5}),-.55,0,0),cup,light),dark:true,glowing:[stuff]}},
  Np:()=>sealed('#a8aba6',59),Pu:()=>sealed('#9a958a',60,{roughness:.5}),
  Am:()=>({group:set(mesh(lathe([[0,0],[.8,0],[.86,.06],[.8,.16],[.5,.2],[.46,.12],[0,.12]]),metal('#c8ccd0',{roughness:.3})),mesh(rod(.3,.06,48),metal('#d9b45a',{roughness:.2}),0,.15,0),mesh(rod(.13,.03,32),metal('#b7bcc2',{roughness:.2}),0,.19,0),...[0,1,2].map(i=>mesh(rod(.05,.08,16),metal('#8f959c'),Math.cos(i*2.1)*.65,.21,Math.sin(i*2.1)*.65)))}),
  Cm:()=>source('#c07bff',1.2),Bk:()=>tip('#8fe3a8'),Cf:()=>tip('#8fc7ff'),Es:()=>source('#6fc0ff',1.3)
}
for(const sign of ['Fm','Md','No','Lr'])makers[sign]=()=>bell(sign,'#ffd166',true)
for(const sign of ['Rf','Db','Sg','Bh','Hs','Mt','Ds','Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og'])makers[sign]=()=>bell(sign,'#ffd166',false)

export const signs=Object.keys(makers)
/**
 * The model of an element: {group,step,act,dark}. step(seconds since the start, seconds since the last picture) moves it and gives back whether it goes on.
 * act is what one can do with it, dark tells that it is worth switching off the light.
 */
export function buildSpecimen(sign){
  const made=makers[sign](),own=made.group?made:{group:made}
  own.lightOff=off=>{for(const m of own.glowing||[]){m.userData.usual??=m.emissiveIntensity;m.emissiveIntensity=m.userData.usual*(off?2.4:1)}}
  return own
}
/** The atom after Bohr: a core and the electrons in shells. A picture to count by, real electrons have no paths. */
export function buildAtom({shells,number}){
  const group=new T.Group,next=dice(number+3),core=new T.Group,n=Math.min(60,number*2),ball=new T.SphereGeometry(1,14,10),r=.07,wide=.09+.085*Math.cbrt(n)
  for(const [i,color] of ['#e2574c','#d9dde0'].entries()){
    const many=Math.max(i?0:1,Math.floor(n/2)+(i?0:n%2)),all=new T.InstancedMesh(ball,dull(color,{roughness:.4}),many),m=new T.Matrix4
    if(number===1&&i)continue
    for(let j=0;j<many;j++){const h=1-2*(j*2+i+.5)/n,a=(j*2+i)*2.39996,w=Math.sqrt(Math.max(0,1-h*h)),k=number===1?0:(wide-r)*(.75+next()*.25);all.setMatrixAt(j,m.makeScale(r,r,r).setPosition(Math.cos(a)*w*k,h*k,Math.sin(a)*w*k))}
    core.add(all)
  }
  group.add(core)
  const tones=['#ffd166','#7fdc8a','#5cc8ff','#b7a6ff','#f58fc0','#ff8f5c','#e6eeec'],rings=shells.map((many,i)=>{
    const ring=new T.Group,radius=wide+.3+i*.3,color=tones[i],dots=new T.InstancedMesh(new T.SphereGeometry(.052,14,10),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.5,roughness:.4}),many),m=new T.Matrix4
    ring.add(new T.Mesh(new T.TorusGeometry(radius,.006,6,160).rotateX(Math.PI/2),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.25,transparent:true,opacity:.6})),dots)
    for(let j=0;j<many;j++)dots.setMatrixAt(j,m.makeTranslation(Math.cos(j/many*TAU)*radius,0,Math.sin(j/many*TAU)*radius))
    group.add(ring);return ring
  })
  const step=time=>{rings.forEach((ring,i)=>{ring.rotation.y=time*(.8/(1+i*.45))*(i%2?-1:1)});core.rotation.y=time*.2;return true}
  group.rotation.x=.12
  return {group,step}
}
