import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {finish} from './seaLight.js'
import {landAir,castShadow,shadowMaterial} from './battleLand.js'

// Woods and villages on the ground of a land battle. Where they stand comes from public/battles/<id>-land.webp:
// red for woods, green for houses, blue for water.
const clampTo=(v,n)=>Math.max(0,Math.min(n-1,v))
const dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647

/** Corners that are the same are worked out only once. A shadow needs no light, so far more of its corners are the same. */
export function lean(geometry,shadow){
  const plain=new T.BufferGeometry(),g=new T.InstancedBufferGeometry()
  for(const k in geometry.attributes)if(!(shadow&&['normal','aColour','aMore'].includes(k)))plain.setAttribute(k,geometry.attributes[k])
  const merged=mergeVertices(plain)
  for(const k in merged.attributes)g.setAttribute(k,merged.attributes[k])
  g.setIndex(merged.index)
  return g
}
/** Joins simple bodies into one geometry with a colour for each corner. */
export function shapes(){
  const pos=[],nor=[],col=[],more=[]
  const c=new T.Color()
  return {
    add(geometry,colour,extra=0,edit){
      const g=geometry.index?geometry.toNonIndexed():geometry
      if(edit){edit(g.attributes.position);g.computeVertexNormals()}
      c.set(colour)
      const p=g.attributes.position,n=g.attributes.normal
      for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b);more.push(extra)}
      geometry.dispose()
      return this
    },
    made(){
      const g=new T.InstancedBufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
      g.setAttribute('aColour',new T.Float32BufferAttribute(col,3));g.setAttribute('aMore',new T.Float32BufferAttribute(more,1))
      return lean(g)
    }
  }
}
// A crown: a ball with dents, its normals round so that it reads as foliage.
function crown(s,x,y,z,r,tall,colour,detail,seed){
  const random=dice(seed),g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,known=new Map()
  for(let i=0;i<p.count;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join(),k=known.get(key)??known.set(key,.8+random()*.36).get(key)
    p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)
  }
  const n=p.clone()
  g.applyMatrix4(new T.Matrix4().makeScale(r,tall,r).setPosition(x,y,z))
  g.setAttribute('normal',n)
  g.normalizeNormals()
  s.add(g,colour,1)
}
const trunk=(s,h,r,colour='#43372c')=>s.add(new T.CylinderGeometry(r*.6,r,h,5,1,true).translate(0,h/2,0),colour)
const looks={
  // Heights in units of the tree: a grown tree is 1 high.
  leaf:[s=>{trunk(s,.4,.045);crown(s,0,.62,0,.3,.36,'#ffffff',1,11);crown(s,.17,.5,.1,.2,.2,'#dddddd',0,5);crown(s,-.15,.5,-.12,.21,.2,'#e8e8e8',0,23)},s=>{s.add(new T.CylinderGeometry(.03,.05,.4,3,1,true).translate(0,.2,0),'#43372c');crown(s,0,.56,0,.34,.42,'#ffffff',0,11)},
    s=>{s.add(new T.OctahedronGeometry(.36).scale(1,1.36,1).translate(0,.49,0),'#ffffff')}],
  needle:[s=>{trunk(s,.25,.035);for(const [y,r,h] of [[.36,.24,.42],[.58,.185,.38],[.8,.12,.36]])s.add(new T.ConeGeometry(r,h,7,1,true).translate(0,y,0),'#ffffff',1)},s=>{s.add(new T.ConeGeometry(.24,.92,5,1,true).translate(0,.5,0),'#ffffff',1)}],
  // Bushes of a hedgerow
  bush:[s=>{crown(s,.05,.42,0,.42,.5,'#ffffff',1,7);crown(s,-.22,.28,.16,.32,.32,'#e2e2e2',1,19)},s=>{s.add(new T.OctahedronGeometry(.48).translate(0,.34,0),'#ffffff',1)}],
  bare:[s=>{trunk(s,.55,.04,'#4b4037');const r=dice(9);for(let i=0;i<9;i++){const a=i*2.4,h=.3+r()*.24,l=.34+r()*.16;s.add(new T.ConeGeometry(.014,l,3,1,true).translate(0,l/2,0).rotateZ(-.45-r()*.45).rotateY(a).translate(0,h,0),'#4b4037')}},s=>{trunk(s,.6,.035,'#4b4037');s.add(new T.ConeGeometry(.2,.5,4,1,true).rotateX(Math.PI).translate(0,.72,0),'#5a4d42')}],
  palm:[s=>{trunk(s,.78,.03,'#8a7355');for(let i=0;i<8;i++)s.add(new T.BoxGeometry(.34,.012,.07).translate(.17,0,0).rotateZ(-.32).rotateY(i*Math.PI/4).translate(0,.8,0),'#ffffff',1)},s=>{trunk(s,.78,.03,'#8a7355');s.add(new T.ConeGeometry(.28,.14,6,1,true).translate(0,.78,0),'#ffffff',1)}]
}
const greens={spring:['#7f9a45','#5f7f38','#94a554'],summer:['#56743a','#41602f','#6b8544'],autumn:['#8a7a3a','#a5672f','#6b7038'],winter:['#6b6048','#5b5442','#776a50'],desert:['#74874a','#667a40','#84925a']}
const pine=['#38543a','#2f4833','#456245']
const walls={
  stone:[['#b9ab92','#a99a80','#c9bda5'],['#7a5040','#6d4a3c','#86604a']],plaster:[['#d9cfb9','#cbbfa5','#e3dac6'],['#8d5a45','#7d5040','#9a6a50']],
  brick:[['#a56a50','#98604a','#c9bda5'],['#6a4a40','#735046','#5a4a44']],wood:[['#d8d3c5','#b9ad97','#a08f76'],['#6f675d','#5f584f','#7b7166']],mud:[['#bfa27a','#b3946b','#cbb088'],['#b3946b','#bfa27a','#a98a62']]
}

const placed=`
attribute vec3 aColour;attribute float aMore;attribute vec4 iAt;attribute vec3 iTint;
${landAir}${castShadow}
uniform sampler2D uClear;
uniform vec2 uPlanFrom,uPlanSize;
`
export function materials(uniforms,sway){
  const vertex=`
  vec2 q=iAt.xy;
  float g=landAt(q).x,a=fract(iAt.w*17.31)*6.283,c=cos(a),s=sin(a);
  ${sway?`// Trees step aside where troops stand, so that nobody is lost in the wood.
  float open=textureLod(uClear,(q-uPlanFrom)/uPlanSize,0.).r,size=iAt.z*(1.-.8*open);`:`c=cos(iAt.w);s=sin(iAt.w);float size=iAt.z;`}
  vec3 p=position*size;
  ${sway?`float w=sin(uTime*1.5+iAt.x*.13+iAt.w*6.)+.5*sin(uTime*3.1+iAt.y*.2);p.xz+=uWind*w*.018*size*position.y*position.y*2.;`:''}
  p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+vec3(q.x,g,q.y);`
  const solid=new T.ShaderMaterial({uniforms,vertexShader:`${placed}
varying vec3 vC,vAdd;varying float vKeep;varying vec3 vLeaf;
void main(){${vertex}
  vec3 n=normalize(vec3(c*normal.x-s*normal.z,normal.y,s*normal.x+c*normal.z));
  vC=mix(aColour,aColour*iTint,aMore);
  ${sway?'vC*=mix(1.,.55+.6*position.y,aMore);vC=mix(vC,vec3(.8,.85,.92),uSnow*aMore*.6*smoothstep(.1,.8,n.y));':'vC=mix(vC,vec3(.8,.85,.92),uSnow*.85*step(1.5,aMore)*smoothstep(.2,.6,n.y));'}
  // Light and air for each corner; the leaves only show from near.
  vC=litBy(vC,n,cloudShade(q));vKeep=airTo(p,landAt(q).y,p.y-g,vAdd);
  vLeaf=vec3(vec2(p.x+p.y*.7,p.z-p.y*.6)*.16,smoothstep(420.,150.,length(p-uEye)));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,fragmentShader:`varying vec3 vC,vAdd,vLeaf;varying float vKeep;
uniform sampler2D uNoise;
void main(){vec3 c=vC;${sway?'if(vLeaf.z>0.)c*=1.+.76*vLeaf.z*(texture2D(uNoise,vLeaf.xy).a-.5);':''}gl_FragColor=vec4(c*vKeep+vAdd,1.);
${finish}}`,side:T.DoubleSide})
  return [solid,shadowMaterial(uniforms,`${placed}
void main(){${vertex}p=laidDown(p,g);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)]
}

/**
 * @param uniforms those of the light and the ground
 * @param at turns plan coordinates into [x, z]
 * @param cover {data, width, height} of the picture with woods, houses and water
 * @param photo the same of an air photo: its dark lines are the real hedgerows, so no trees are invented
 */
export function growth(scene,uniforms,{at,plan,cover,photo,scene:{season,trees=['leaf'],houses='plaster',snow,shore=0},phone,random=dice(4242)}){
  const all=[],shared={...uniforms}
  const [treeLook,treeShadow]=materials(shared,true),[houseLook,houseShadow]=materials(shared,false)
  const read=(x,y,k)=>cover.data[(Math.min(cover.height-1,Math.max(0,Math.floor(y/plan.height*cover.height)))*cover.width+Math.min(cover.width-1,Math.max(0,Math.floor(x/1200*cover.width))))*4+k]
  // Things lie in squares of the plan, so that those out of sight cost nothing and those far away little.
  function lay(items,[near,far,plain=far],[look,shadow],reach,across=phone?5:8){
    const cast=lean(plain,true),down=Math.max(2,Math.round(across*plan.height/1200))
    const squares=Array.from({length:across*down},()=>[])
    for(const it of items)squares[Math.min(down-1,Math.floor(it.y/plan.height*down))*across+Math.min(across-1,Math.floor(it.x/1200*across))].push(it)
    for(const list of squares){
      if(!list.length)continue
      // Mixed, so that any part of the list is spread over the whole square
      for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
      const iAt=new T.InstancedBufferAttribute(new Float32Array(list.length*4),4),iTint=new T.InstancedBufferAttribute(new Float32Array(list.length*3),3),box=new T.Box3()
      list.forEach((it,i)=>{const [x,z]=at([it.x,it.y]);iAt.setXYZW(i,x,z,it.size,it.turn);iTint.setXYZ(i,it.tint.r,it.tint.g,it.tint.b);box.expandByPoint(new T.Vector3(x,0,z))})
      // Inside a wood nobody sees a shadow on the ground.
      const edge=list.flatMap((it,i)=>it.inner?[]:[i]),edgeAt=new T.InstancedBufferAttribute(new Float32Array(edge.flatMap(i=>[...iAt.array.subarray(i*4,i*4+4)])),4)
      const placed=(g,material,iAt,count)=>{
        const copy=new T.InstancedBufferGeometry()
        for(const k in g.attributes)copy.setAttribute(k,g.attributes[k])
        copy.setIndex(g.index)
        copy.setAttribute('iAt',iAt);if(count===list.length)copy.setAttribute('iTint',iTint);copy.instanceCount=count
        const mesh=new T.Mesh(copy,material)
        mesh.frustumCulled=false
        scene.add(mesh)
        return mesh
      }
      // The plainest shape is enough for a shadow.
      const meshes=[placed(near,look,iAt,list.length),placed(far,look,iAt,list.length)],dark=placed(cast,shadow,edgeAt,edge.length)
      dark.renderOrder=1
      all.push({meshes,dark,box,reach,n:list.length,edge:edge.length,thin:look===treeLook,middle:box.getCenter(new T.Vector3()),sphere:box.getBoundingSphere(new T.Sphere()),copies:[...meshes,dark].map(m=>m.geometry)})
    }
  }
  // Woods: as close as the number of trees allows
  let wooded=0
  for(let i=0;i<cover.data.length;i+=4)wooded+=cover.data[i]>110
  const area=wooded/(cover.width*cover.height)*1200*plan.height,most=phone?1800:4200,gap=Math.max(5.2,Math.sqrt(area/most)),wood=[],kinds=trees.map(()=>[])
  const shade=(list,k)=>new T.Color(list[Math.floor(random()*list.length)]).multiplyScalar(k)
  if(!photo)for(let y=gap/2;y<plan.height;y+=gap)for(let x=gap/2;x<1200;x+=gap){
    const px=x+(random()-.5)*gap*.95,py=y+(random()-.5)*gap*.95
    if(px<0||px>1200||py<0||py>=plan.height||read(px,py,0)<90+random()*70)continue
    const inner=[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>read(px+a*gap*1.3,py+b*gap*1.3,0)>150)
    wood.push([px,py,gap*(1.15+random()*.6),inner])
  }
  // Single trees by the houses and here and there in the fields
  const loose=phone?350:1000
  for(let i=0;i<loose;i++){
    const x=random()*1200,y=random()*plan.height,village=read(x,y,1)>40
    // None on the beach
    if(shore&&[.4,.8,1.2].some(k=>read(x+k*shore*.35,y-k*shore,2)>60))continue
    if(read(x,y,2)<60&&(village||!photo&&random()<(season==='desert'?.03:.3)))wood.push([x,y,3.6+random()*2.6])
  }
  for(const [x,y,size,inner] of wood){
    const patch=Math.sin(x*.013+1.7)+Math.sin(y*.017+.6),k=trees.length>1&&patch+random()*1.6>.9?1:0,needle=trees[k]==='needle'
    kinds[k].push({x,y,inner,size:Math.min(size,11),turn:random(),tint:shade(needle?pine:greens[season],.8+random()*.4)})
  }
  const made=[]
  if(photo){
    const {data,width,height}=photo,bushes=[],step=phone?4.6:3.4
    // Green light of a place, and of the wider ground around it
    const tone=(x,y)=>data[(clampTo(Math.floor(y/plan.height*height),height)*width+clampTo(Math.floor(x/1200*width),width))*4+1]
    for(let y=step/2;y<plan.height;y+=step)for(let x=step/2;x<1200;x+=step){
      const px=x+(random()-.5)*step*.8,py=y+(random()-.5)*step*.8,k=tone(px,py)
      if(k>104||read(px,py,2)>60)continue
      const around=[[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,-5],[5,-5],[-5,5]].reduce((sum,[a,b])=>sum+tone(px+a,py+b),0)/8
      if(k>78&&around-k<13)continue
      bushes.push({x:px,y:py,inner:true,size:step*(.6+random()*.55),turn:random(),tint:shade(greens[season],.62+random()*.36)})
    }
    const pair=looks.bush.map(draw=>{const s=shapes();draw(s);return s.made()})
    made.push(...pair)
    lay(bushes,pair,[treeLook,treeShadow],phone?110:190)
  }
  trees.forEach((name,k)=>{
    const pair=looks[name].map(draw=>{const s=shapes();draw(s);return s.made()})
    made.push(...pair)
    lay(kinds[k],pair,[treeLook,treeShadow],phone?150:240)
  })
  // Houses: one colour for the walls, one for the roof. Green above 235 marks a church.
  const [wall,roof]=walls[houses],flat=houses==='mud',types=Array.from({length:4},()=>{
    const s=shapes(),i=Math.floor(random()*3),w=.9+random()*.5,h=.5+random()*.2,d=.62
    s.add(new T.BoxGeometry(w,h,d).translate(0,h/2,0),wall[i%3])
    if(flat){s.add(new T.BoxGeometry(w*.5,h*.6,d*.7).translate(w*.12,h*1.3,0),wall[(i+1)%3])}
    else s.add(new T.CylinderGeometry(d*.62,d*.62,w*1.06,3,1).rotateX(-Math.PI/2).rotateY(Math.PI/2).scale(1,.75,1).translate(0,h+d*.23,0),roof[i%3],2)
    return s.made()
  })
  const church=(()=>{
    const s=shapes()
    if(flat)s.add(new T.BoxGeometry(1.3,.7,1.1).translate(0,.35,0),wall[0]).add(new T.SphereGeometry(.42,10,5,0,Math.PI*2,0,Math.PI/2).translate(0,.7,0),wall[2],2).add(new T.CylinderGeometry(.09,.12,2.1,8).translate(.8,1.05,.5),wall[2])
    else s.add(new T.BoxGeometry(1.7,.8,.8).translate(0,.4,0),wall[2]).add(new T.CylinderGeometry(.52,.52,1.75,3,1).rotateX(-Math.PI/2).rotateY(Math.PI/2).translate(0,1.02,0),roof[0],2)
      .add(new T.BoxGeometry(.55,1.7,.55).translate(-1,.85,0),wall[2]).add(new T.ConeGeometry(.42,1.1,4).rotateY(Math.PI/4).translate(-1,2.25,0),roof[1],2)
    return s.made()
  })()
  made.push(...types,church)
  const lots=types.map(()=>[]),churches=[],step=phone?5:4,plain=new T.Color(1,1,1)
  for(let y=step/2;y<plan.height;y+=step)for(let x=step/2;x<1200;x+=step){
    const v=read(x,y,1)
    if(v<50||v>235||random()>v/255*1.05)continue
    lots[Math.floor(random()*4)].push({x:x+(random()-.5)*2.4,y:y+(random()-.5)*2.4,size:2.3+random()*1.1,turn:Math.round(random()*4)*Math.PI/2+Math.sin(x*.02)*.8+random()*.3,tint:plain})
  }
  for(let j=0;j<cover.height;j++)for(let i=0;i<cover.width;i++)if(cover.data[(j*cover.width+i)*4+1]>235)churches.push({x:(i+.5)/cover.width*1200,y:(j+.5)/cover.height*plan.height,size:3.4,turn:Math.PI,tint:plain})
  lots.forEach((list,k)=>lay(list.slice(0,phone?700:2000),[types[k],types[k]],[houseLook,houseShadow],1e9,3))
  lay(churches,[church,church],[houseLook,houseShadow],1e9,3)
  const sphere=new T.Sphere()
  let part=1
  return {
    count:{trees:wood.length,houses:lots.flat().length},
    /** All squares, which the Apple TV app draws itself, see src/tv/fields.js. */
    squares:all,
    /** share of the trees that stand, plain: only light forms, dark: with shadows. Trees go one after the other, not at once. */
    update(camera,frustum,rise,shown,{share=1,plain=false,dark=true}={}){
      part=Math.max(share,part-.02)
      for(const s of all){
        sphere.copy(s.sphere);sphere.center.y=rise/2;sphere.radius+=rise/2+14
        const seen=shown&&frustum.intersectsSphere(sphere),close=!plain&&s.box.distanceToPoint(camera.position)<s.reach
        s.meshes.forEach((m,k)=>{m.visible=seen&&close===(k===0)})
        s.dark.visible=seen&&dark&&s.edge>0
        if(s.thin&&part<1){for(const m of s.meshes)m.geometry.instanceCount=Math.ceil(s.n*part);s.dark.geometry.instanceCount=Math.ceil(s.edge*part)}
      }
    },
    dispose(){for(const s of all)s.copies.forEach(g=>g.dispose());for(const x of [...made,treeLook,treeShadow,houseLook,houseShadow])x.dispose()}
  }
}
