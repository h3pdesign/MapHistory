import * as T from 'three'
import {girth,airships} from '../airships.js'
import {ease} from '../steady.js'

// The fire of Lakehurst, 6 May 1937, as a function of the seconds since the first flame, so that the player can go back and forth.
// Course after the report of the Commerce Department and the witnesses named there: first flames in front of the upper fin, the stern burns
// and sinks first, the bow rises and burns out, after about 34 seconds the ship lies on the ground, leaning a little to starboard.
// The single flames and the smoke are made up. No people are shown.
const V=T.Vector3,ID='lz129',spec=airships[ID],[L,D]=spec.hull,R=D/2,HOVER=R+43,BINS=18
const odd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+1.7)*43758.5453;return v-Math.floor(v)},mix=(a,b,k)=>a+(b-a)*k
const curve=(points,x)=>{let i=1;while(i<points.length-1&&points[i][0]<x)i++;const [a,b]=points[i-1],[c,d]=points[i];return mix(b,d,Math.max(0,Math.min(1,(x-a)/(c-a))))}
// Share of the length behind the nose that the fire has reached, by seconds, and the other way round
const front=[[0,.8],[2,.76],[4,.66],[8,.44],[12,.2],[15.5,0]],back=[...front].reverse().map(([s,u])=>[u,s])
const reached=u=>u>.8?(u-.8)*12:curve(back,u)
/** Second at which the covering is gone at a share of the length. */
const bare=u=>reached(u)+3+9*(1-u)
/** Pitch and roll in radians and height of the axis in metres. */
export function pose(s){
  const pitch=.68*ease((s-3.5)/11)*(1-ease((s-17.5)/15.5)),lying=Math.sin(pitch)*L/2+mix(R*.86,4,ease(pitch/.4))
  return {pitch,roll:.17*ease((s-22)/12),high:mix(HOVER,lying,ease((s-3)/9.5)),flat:1-.5*ease((s-31)/9)}
}
/** The frame that is left: rings and girders. */
function frame(){
  const at=[],bar=(a,b,w)=>{
    const d=new V().subVectors(b,a).normalize(),e=new V().crossVectors(d,Math.abs(d.x)>.9?new V(0,1,0):new V(1,0,0)).normalize().multiplyScalar(w),f=new V().crossVectors(d,e)
    for(const k of [e,f])at.push(...a.clone().add(k),...b.clone().add(k),...b.clone().sub(k),...a.clone().add(k),...b.clone().sub(k),...a.clone().sub(k))
  },n=24,point=(u,i)=>{const r=girth(spec,u)*R*.97;return new V(L/2-u*L,Math.cos(i/n*2*Math.PI)*r,Math.sin(i/n*2*Math.PI)*r)}
  const rings=Array.from({length:17},(_,i)=>.02+.95*i/16)
  rings.forEach((u,k)=>{for(let i=0;i<n;i++){bar(point(u,i),point(u,i+1),.42);if(k)bar(point(rings[k-1],i),point(u,i),.3)}})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.computeVertexNormals()
  g.setAttribute('color',new T.Float32BufferAttribute(at.map(()=>.055),3))
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));m.frustumCulled=false
  return m
}
/** A soft round spot without a picture: the corners at the rim are clear. */
function spotShape(){
  const at=[0,0,0],colour=[1,1,1,1],index=[],n=18,rings=[[.3,.78],[.55,.4],[.78,.12],[1,0]]
  rings.forEach(([r,a],k)=>{for(let i=0;i<n;i++){at.push(Math.cos(i/n*2*Math.PI)*r,Math.sin(i/n*2*Math.PI)*r,0);colour.push(1,1,1,a)
    const p=1+k*n+i,q=1+k*n+(i+1)%n;if(!k)index.push(0,p,q);else index.push(p-n,p,q,p-n,q,q-n)}})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,4));g.setIndex(index)
  return g
}
/** Prepares the ship for the fire. The group `air` with flames and smoke belongs into the scene, not to the ship. */
export function createFire(ship,fine){
  const pieces=[],own=[],group=ship.group,home=new T.Matrix4(),rel=new T.Matrix4(),v=new V()
  group.updateMatrixWorld(true);home.copy(group.matrixWorld).invert()
  const meshes=[];group.traverse(o=>{if(o.isMesh)meshes.push(o)})
  // The covering is cut into rings that vanish one after the other
  for(const m of meshes){
    rel.multiplyMatrices(home,m.matrixWorld)
    const g=m.geometry,p=g.attributes.position,xs=[];for(let i=0;i<p.count;i++)xs.push(v.fromBufferAttribute(p,i).applyMatrix4(rel).x)
    let from=Infinity,to=-Infinity;for(const x of xs){from=Math.min(from,x);to=Math.max(to,x)}
    if(to-from<L/8){const u=.5-(from+to)/2/L;pieces.push([m,bare(u)+1.5]);continue}
    const corner=g.index?i=>g.index.getX(i):i=>i,count=g.index?g.index.count:p.count,bins=Array.from({length:BINS},()=>[])
    for(let i=0;i<count;i+=3){const a=corner(i),b=corner(i+1),c=corner(i+2),u=.5-(xs[a]+xs[b]+xs[c])/3/L;bins[Math.max(0,Math.min(BINS-1,Math.floor(u*BINS)))].push(a,b,c)}
    bins.forEach((list,k)=>{
      if(!list.length)return
      const part=new T.BufferGeometry();const used=[...new Set(list)],place=new Map(used.map((n,i)=>[n,i]));for(const [name,a] of Object.entries(g.attributes))part.setAttribute(name,new T.Float32BufferAttribute(used.flatMap(n=>Array.from({length:a.itemSize},(_,c)=>a.getComponent(n,c))),a.itemSize));part.setIndex(list.map(n=>place.get(n)))
      const mesh=new T.Mesh(part,m.material);mesh.userData=m.userData;mesh.matrixAutoUpdate=false;mesh.matrix.copy(rel);mesh.frustumCulled=false
      group.add(mesh);own.push(mesh);pieces.push([mesh,bare((k+.5)/BINS)+odd(k,3)*1.6,m])
    })
  }
  const bones=frame();group.add(bones)
  const shape=spotShape(),air=new T.Group(),many=fine?[130,110]:[80,64],spots=[]
  many.forEach((n,smoke)=>{for(let i=0;i<n;i++){
    const m=new T.Mesh(shape,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:smoke?T.NormalBlending:T.AdditiveBlending}))
    m.frustumCulled=false;m.renderOrder=smoke?4:5;air.add(m);spots.push({m,smoke,k:i})
  }})
  const place=new V(),tone=new T.Color(),matrix=new T.Matrix4()
  let on=null
  return {
    bones,air,
    /** s: seconds since the first flame. frame: matrix from metres (x to the bow, y up, ground at 0) to the scene. scale: size of a metre there. */
    show(s,frame,scale,eye){
      const burning=s>0
      if(burning||on!==false){for(const [m,end,whole] of pieces){m.visible=whole?burning&&s<end:s<end;if(whole)whole.visible=!burning}bones.visible=burning;air.visible=burning;on=burning}
      if(!burning)return
      const p=pose(s),turn=new T.Matrix4().makeRotationZ(p.pitch).multiply(new T.Matrix4().makeRotationX(p.roll))
      for(const {m,smoke,k} of spots){
        const long=smoke?8+5*odd(k,1):.8+.9*odd(k,1),late=odd(k,2)*long,cycle=Math.floor((s-late)/long),born=cycle*long+late,age=(s-born)/long
        m.visible=born>=0
        if(born<0)continue
        // Where it burns now: from the front of the fire back to where the covering has been gone for a while
        const h=j=>odd(k*7.3+j,cycle*3.1+j),first=born>15.5?0:curve(front,born),last=Math.min(.97,Math.max(first+.1,born<3?.8+born*.05:curve([[3,.96],[16,.96],[24,.8],[40,.75]],born)))
        const u=mix(first,last,h(1)**(smoke?1:1.25)),heat=ease(born/1.6+.12)*(1-.94*ease((born-(smoke?30:26))/(smoke?26:16))),r=girth(spec,u)*R,a=(h(2)-.5)*(born<2?1:3.6)
        place.set(L/2-u*L,Math.cos(a)*r*.85,Math.sin(a)*r*.85).applyMatrix4(turn);place.y=Math.max(2,place.y*p.flat+p.high*mix(1,.55,ease((s-31)/9)))
        const up=smoke?30+age*(120+60*h(4)):age*(16+34*h(4))*Math.min(1,.4+born/6)
        place.y+=up;place.x-=smoke?age*(70+40*h(5)):age*7;place.z+=(h(6)-.5)*(smoke?40*age:8)
        const wide=(smoke?mix(18,82,age**.7):mix(7,19,Math.sin(Math.PI*Math.min(1,age*1.15+.1))))*(.6+.7*h(7))*mix(.35,1,ease(born/5+.1))
        if(smoke){tone.setRGB(.035,.033,.032);m.material.opacity=.62*heat*ease(age*5)*(1-age)**.8}
        else{const hot=1-age;tone.setRGB(1,mix(.1,.42,hot*hot),mix(.004,.09,hot**4));m.material.opacity=.55*heat*Math.min(1,age*6)*(1-age)**.7}
        m.material.color.copy(tone)
        m.position.copy(place.applyMatrix4(frame));m.quaternion.copy(eye);m.scale.setScalar(wide*scale)
      }
    },
    /** The matrix of the frame and pieces inside the ship when the wreck gives way. */
    settle(s){matrix.makeScale(1,s>0?pose(s).flat:1,1);bones.matrixAutoUpdate=false;bones.matrix.copy(matrix)},
    dispose(){for(const m of own)m.geometry.dispose();bones.geometry.dispose();bones.material.dispose();shape.dispose();for(const {m} of spots)m.material.dispose();air.removeFromParent()}
  }
}
export {HOVER}
