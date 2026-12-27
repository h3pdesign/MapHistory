import * as T from 'three'

// Standard trees for the views in 3D. Each kind is built once, when the view opens, from a trunk, limbs and cards with painted leaves; no file is
// loaded. Trees near the eye are copies of that model. The others are flat pictures of the same model, taken from four heights, that turn
// to the eye: two triangles each. Between them one form dissolves into the other. src/castles/view.js uses it.
const tau=Math.PI*2,{sin,cos,sqrt,abs,min,max,floor,ceil,hypot}=Math
const dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
const mix=(a,b,t)=>a+(b-a)*t,unit=v=>{const l=hypot(...v)||1;return v.map(c=>c/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
/** A number from 0 to 1 that belongs to a place, so that a tree looks the same each time. */
export const chance=(x,z)=>{const s=sin(x*12.9898+z*78.233)*43758.5453;return s-floor(s)}

// Painted leaves: four squares side by side, a spray of broad leaves, small leaves, a bough of needles, tufts of long needles.
const BROAD=0,SMALL=1,BOUGH=2,TUFT=3
function leaves(size=256){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),roll=dice(77);canvas.width=size*4;canvas.height=size
  g.fillStyle='#000';g.fillRect(0,0,size*4,size)
  // Red is the brightness, green where a leaf is.
  const tone=v=>`rgb(${Math.round(max(0,min(1,v))*255)},255,0)`
  const leaf=(x,y,a,l,w,v)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=tone(v);g.beginPath();g.moveTo(-l/2,0);g.quadraticCurveTo(0,-w,l/2,0);g.quadraticCurveTo(0,w,-l/2,0);g.fill();g.restore()}
  const square=(k,draw)=>{g.save();g.beginPath();g.rect(k*size,0,size,size);g.clip();g.translate((k+.5)*size,size/2);g.scale(size/2,size/2);draw();g.restore()}
  const spray=(count,l,w)=>{for(let i=0;i<count;i++){const t=i/count,a=roll()*tau,r=sqrt(roll())*(.86-.12*sin(a*3+1)-.1*sin(a*5));leaf(cos(a)*r,sin(a)*r,a+(roll()-.5)*2.4,l*(.7+roll()*.6),w*(.7+roll()*.6),.34+.5*t+roll()*.2)}}
  square(BROAD,()=>spray(150,.27,.12));square(SMALL,()=>spray(270,.16,.085))
  const line=(x,y,u,v,w,k)=>{g.strokeStyle=tone(k);g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  // The bough runs from left to right and has twigs on both sides.
  square(BOUGH,()=>{g.lineCap='round';for(let i=0;i<30;i++){const x=-.96+i/30*1.8,l=(.92-.72*(i/30))*(.72+roll()*.4),s=i%2?1:-1,u=x+l*.5,v=s*l*.86;for(let j=0;j<13;j++){const t=j/13,a=mix(x,u,t),b=v*t,n=.13*(1.1-t*.5);for(const q of [-1,1])line(a,b,a+n*(.75+.2*q),b+n*(q+s*.4),.034,.4+.4*t+roll()*.2)}}})
  square(TUFT,()=>{g.lineCap='round';for(let i=0;i<34;i++){const a=roll()*tau,r=sqrt(roll())*.68,x=cos(a)*r,y=sin(a)*r,k=.35+.45*i/34;for(let j=0;j<17;j++){const b=j/17*tau+roll()*.3,l=.27*(.7+roll()*.4);line(x,y,x+cos(b)*l,y+sin(b)*l,.03,k+roll()*.2)}}})
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.NoColorSpace;t.anisotropy=4
  return t
}

/** Collects the triangles of one tree that is 1 high. look: how much light reaches a corner, and 1 for bark. */
function model(seed){
  const at=[],normal=[],uv=[],look=[],index=[],roll=dice(seed)
  const corner=(p,n,u,v,shade,bark=0)=>{at.push(...p);normal.push(...n);uv.push(u,v);look.push(shade,bark);return at.length/3-1}
  function limb(a,b,r0,r1,n=4,shade=.8){
    const d=unit(b.map((v,i)=>v-a[i])),s=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,s),first=at.length/3
    for(let i=0;i<=n;i++){const c=cos(i/n*tau),e=sin(i/n*tau),m=s.map((v,j)=>v*c+t[j]*e);corner(a.map((v,j)=>v+m[j]*r0),m,i/n,0,shade,1);corner(b.map((v,j)=>v+m[j]*r1),m,i/n,1,shade,1)}
    for(let i=0;i<n;i++){const q=first+i*2;index.push(q,q+1,q+2,q+2,q+1,q+3)}
  }
  /** A card of leaves; light(p) gives normal and shade of a corner. */
  function card(p,s,t,kind,light){
    const e=.004,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const c=p.map((v,i)=>v+s[i]*a+t[i]*b);return corner(c,...(([n,k])=>[n,(kind+mix(e,1-e,(a+1)/2))/4,mix(e,1-e,(b+1)/2),k])(light(c)))})
    index.push(q[0],q[1],q[2],q[0],q[2],q[3])
  }
  /** Round heads of leaves. heads: [[x, y, z, radius]]; round them the light falls as on a ball, and deep inside it is dark. */
  function crown(heads,kind,{each=9,size=.92,flat=1}={}){
    const n=heads.length,mid=[0,1,2].map(i=>heads.reduce((s,h)=>s+h[i]/n,0)),low=min(...heads.map(h=>h[1]-h[3])),high=max(...heads.map(h=>h[1]+h[3])),wide=max(...heads.map(h=>hypot(h[0]-mid[0],h[2]-mid[2])+h[3]))
    const light=h=>p=>{
      const own=unit([p[0]-h[0],(p[1]-h[1])/flat,p[2]-h[2]]),all=[(p[0]-mid[0])/wide,(p[1]-mid[1])/(high-low)*2,(p[2]-mid[2])/wide],up=(p[1]-low)/(high-low)
      return [unit(own.map((v,i)=>v*.75+all[i]*.8+(i===1?.18:0))),min(1,(.4+.38*min(1,hypot(...all)))*(.78+.34*up)*(1+.26*own[1])+.1)]
    }
    for(const h of heads)for(let i=0;i<each;i++){
      const y=1-(i+.5)/each*1.75,a=i*2.4+h[0]*40,r=sqrt(max(0,1-y*y)),d=unit([cos(a)*r+(roll()-.5)*.5,y+(roll()-.5)*.4,sin(a)*r+(roll()-.5)*.5]),s=unit(cross(d,[roll()-.5,roll()+.2,roll()-.5])),t=cross(d,s),q=h[3]*size*(.82+roll()*.36),o=h[3]*.52
      card([h[0]+d[0]*o,h[1]+d[1]*o*flat,h[2]+d[2]*o],s.map(v=>v*q),t.map((v,j)=>v*q*(j===1?mix(1,flat,.6):1)),kind,light(h))
    }
  }
  return {roll,limb,card,crown,made:()=>({at,normal,uv,look,index})}
}
/** A broad tree: a trunk that divides, and heads of leaves around its crown. shape(t): half the width of the crown from its foot, 0, to its top, 1. */
function broad(seed,{foot,wide,trunk=.03,rows,head,kind=BROAD,each=9,shape,limbs=true}){
  const m=model(seed),{roll}=m,heads=[],fork=[(roll()-.5)*.03,foot+.1,(roll()-.5)*.03]
  if(trunk){m.limb([0,-.03,0],[0,.05,0],trunk*1.5,trunk,6,.6);m.limb([0,.05,0],fork,trunk,trunk*.72,6,.7);m.limb(fork,[fork[0]*2,.78,fork[2]*2],trunk*.7,trunk*.2,4,.5)}
  rows.forEach((n,j)=>{const t=(j+.5)/rows.length;for(let i=0;i<n;i++){const a=(i+j*.37+(roll()-.5)*.5)/n*tau,s=shape(t),r=n>1?max(0,wide*s-head*.62)*(.88+roll()*.24):0,y=mix(foot+head*.7,1-head*.92,j/max(1,rows.length-1))+(roll()-.5)*head*.35,q=[cos(a)*r,y,sin(a)*r,head*(.86+roll()*.3)];heads.push(q);if(trunk&&limbs&&j<rows.length-1&&n>1)m.limb([fork[0],mix(foot-.02,.62,t),fork[2]],[q[0]*.9,q[1],q[2]*.9],trunk*.42,trunk*.12,3,.5)}})
  m.crown(heads,kind,{each})
  return m.made()
}
/** A tree with a straight trunk and boughs in rings. droop: how far the ends hang. */
function conifer(seed,{foot,wide,rings,boughs,droop,thick}){
  const m=model(seed),{roll}=m
  m.limb([0,-.03,0],[0,.97,0],.02,.002,5,.4)
  for(let j=0;j<rings;j++){
    const t=j/(rings-1),y=mix(foot,.95,1-(1-t)**1.4),r=max(.03,wide*(1-t)**.74*(.88+roll()*.24)),n=max(4,Math.round(mix(boughs,4,t)))
    for(let i=0;i<n;i++){
      const a=(i+j*.43+(roll()-.5)*.35)/n*tau,out=[cos(a),0,sin(a)],side=[-sin(a),0,cos(a)],l=r*(.86+roll()*.28),fall=droop*l*(1.1-t*.8),w=l*mix(thick,.8,t)
      // Two halves meet along the bough like a roof.
      for(const s of [-1,1]){
        const mid=[out[0]*l*.5+side[0]*s*w*.42,y-fall*.5-w*.2,out[2]*l*.5+side[2]*s*w*.42]
        m.card(mid,[out[0]*l*.54,-fall*.5,out[2]*l*.54],[side[0]*w*.62*s,-w*.42,side[2]*w*.62*s],BOUGH,p=>{const d=hypot(p[0],p[2]);return [unit([p[0]/(d+.02)*.8+side[0]*s*.25,.5+t*.2,p[2]/(d+.02)*.8+side[2]*s*.25]),min(1,.3+.62*min(1,d/r)+.12*t)]})
      }
    }
  }
  // The top shoot.
  for(const a of [0,1.57])m.card([0,.945,0],[0,.07,0],[cos(a)*.032,0,sin(a)*.032],BOUGH,p=>[unit([p[0]*9,.6,p[2]*9]),.95])
  return m.made()
}
function pine(seed){
  const m=model(seed),{roll}=m,heads=[[0,.9,0,.15]],fork=[.03,.56,-.02]
  m.limb([0,-.03,0],[.01,.3,-.01],.027,.021,6,.8);m.limb([.01,.3,-.01],fork,.021,.018,6,.8);m.limb(fork,[0,.88,0],.014,.006,4,.6)
  for(let i=0;i<8;i++){const a=(i+roll()*.5)/8*tau,r=i%2?.27:.2,q=[cos(a)*r,.8+roll()*.05,sin(a)*r,.13+roll()*.03];heads.push(q);m.limb(fork,[q[0]*.9,q[1]-.02,q[2]*.9],.011,.004,3,.6)}
  m.crown(heads,TUFT,{each:10,flat:.6,size:1})
  return m.made()
}
/** A slim flame: leaves lie upright around the trunk, widest in the lower third. */
function cypress(seed){
  const m=model(seed),{roll}=m,rings=12
  m.limb([0,-.03,0],[0,.12,0],.022,.018,5,.6)
  for(let j=0;j<rings;j++){
    const t=j/(rings-1),y=mix(.09,.93,t),r=.112*min(1,.62+t*1.7)*(1-t*.97)**.62+.008,n=t>.8?4:6
    for(let i=0;i<n;i++){
      const a=(i+j*.5+(roll()-.5)*.4)/n*tau,x=cos(a),z=sin(a),w=r*(.8+roll()*.25)+.006,o=r*.5,h=.075*(.9+roll()*.3)
      m.card([x*o,y,z*o],[-z*w+x*w*.35,0,x*w+z*w*.35],[-x*r*.3,h,-z*r*.3],SMALL,p=>{const d=hypot(p[0],p[2]);return [unit([p[0]/(d+.01),.28,p[2]/(d+.01)]),min(1,.38+.42*min(1,d/r)+.16*p[1])]})
    }
  }
  return m.made()
}
const kinds={
  oak:()=>broad(11,{foot:.2,wide:.43,trunk:.034,rows:[5,6,4,1],head:.17,shape:t=>[.86,1,.72,0][floor(t*4)],each:8}),
  linden:()=>broad(23,{foot:.13,wide:.33,rows:[4,5,4,3,1],head:.15,shape:t=>[.95,1,.86,.6,0][floor(t*5)],kind:SMALL,each:8}),
  beech:()=>broad(37,{foot:.17,wide:.37,rows:[4,5,5,1],head:.17,shape:t=>[.7,.96,.9,0][floor(t*4)],each:9}),
  fruit:()=>broad(41,{foot:.24,wide:.42,trunk:.036,rows:[5,4,1],head:.21,shape:t=>[1,.74,0][floor(t*3)],kind:SMALL,each:9}),
  bush:()=>broad(53,{foot:.15,wide:.52,trunk:0,rows:[5,3,1],head:.26,shape:t=>[1,.66,0][floor(t*3)],kind:SMALL,each:8}),
  fir:()=>conifer(61,{foot:.13,wide:.23,rings:15,boughs:7,droop:.42,thick:.56}),
  spruce:()=>conifer(71,{foot:.08,wide:.2,rings:14,boughs:6,droop:.8,thick:.6}),
  cypress:()=>cypress(83),
  pine:()=>pine(97)
}
export const treeKinds=Object.keys(kinds)
export const treeModel=kind=>kinds[kind]()
const COLS=treeKinds.length,ROWS=4,SPAN=.68,LIFT=30
/** The kind of a tree: broad ones stand together with others of their sort. */
export function kindOf(kind,x,z,h){
  if(kind in kinds)return kind
  if(h<5.2)return 'fruit'
  const own=chance(x+3.1,z),patch=chance(floor(x/70),floor(z/70)+.5)
  return ['oak','linden','beech'][floor((own<.7?patch:chance(z,x))*2.999)]
}

// Shader text. A tree is iAt: its foot and height, iLook: width, turn, column in the picture of all kinds, luck; iInk: colour.
const placed=`attribute vec4 iAt;attribute vec4 iLook;attribute vec3 iInk;uniform vec3 uEye;uniform float uNear;uniform vec3 uSun;
varying vec4 vTree;varying vec4 vLeaf;
float share_(){return uNear<=0.?0.:1.-smoothstep(uNear*.97,uNear,distance(uEye,iAt.xyz)/iAt.w);}`
const facing=`
vec3 mid_=iAt.xyz+vec3(0.,iAt.w*.5,0.),d_=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-mid_);
vec3 right_=normalize(cross(vec3(0.,1.,0.),d_)+vec3(1e-5,0.,0.)),up_=cross(d_,right_);
vec3 stands_=mid_+(right_*position.x*iLook.x+up_*position.y)*iAt.w*${(SPAN*2).toFixed(3)};`
// The two pictures from the heights above and below the eye, mixed.
const pictures=`
vec4 taken(vec4 l){float row=clamp(l.w,0.,${ROWS-1}.),low=min(floor(row),${ROWS-2}.);vec2 u=vec2((l.z+clamp(l.x,.004,.996))/${COLS}.,(low+clamp(l.y,.004,.996))/${ROWS}.);vec4 t=mix(texture2D(uTrees,u),texture2D(uTrees,u+vec2(0.,${1/ROWS})),row-low);return vec4(t.rgb/max(t.a,.01),t.a);}`
const rowOf=`asin(clamp(d_.y,0.,1.))*${(180/Math.PI/LIFT).toFixed(4)}`
// Which pixels belong to the near and which to the far form while one dissolves into the other.
const dissolve='float sieve=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));'
const colour=`
ink*=.42+.9*tone;ink=mix(ink,ink*vec3(1.16,1.05,.76),fract(vTree.a*7.3)*.32);`
export const treePaint={
  near:{
    head:`attribute vec2 leaf;attribute vec2 look;${placed}`,varyings:'\nvarying float vShare;',
    vertex:`float a_=iLook.y*6.2832,c_=cos(a_),s_=sin(a_);vec3 g_=position*vec3(iLook.x,1.,iLook.x)*iAt.w;
transformed=vec3(c_*g_.x-s_*g_.z,g_.y,s_*g_.x+c_*g_.z)+iAt.xyz;vAt=transformed;vFace=vec3(c_*normal.x-s_*normal.z,normal.y,s_*normal.x+c_*normal.z);
vTree=vec4(iInk,iLook.w);vLeaf=vec4(leaf,look);vShare=share_();`,
    paint:`${dissolve}if(sieve>=vShare)discard;
vec4 leaf_=texture2D(uLeaves,vLeaf.xy);float bark=step(.5,vLeaf.w),tone=leaf_.r/max(leaf_.g,.05)*vLeaf.z*1.5;
diffuseColor.a=max(bark,leaf_.g*(1.+.3*max(0.,log2(max(1e-5,length(fwidth(vLeaf.xy*vec2(1024.,256.))))))));
vec3 ink=vTree.rgb;float kind=14.;${colour}ink=mix(ink,vec3(.105,.078,.055)*vLeaf.z*1.3,bark);bend=face*40.;`
  },
  far:{
    head:placed,varyings:'\nvarying float vShare;varying vec3 vRight,vUp;',
    vertex:`${facing}transformed=stands_;vAt=stands_;vFace=d_;vRight=right_;vUp=up_;vShare=share_();
float turn_=iLook.y<.5?-1.:1.;vRight*=turn_;vTree=vec4(iInk,iLook.w);vLeaf=vec4(position.x*turn_+.5,position.y+.5,iLook.z,${rowOf});`,
    paint:`${dissolve}if(sieve<vShare)discard;
vec4 seen_=taken(vLeaf);vec2 lean_=seen_.rg*2.-1.;float tone=max(0.,seen_.b-.27)*2.6,leafy_=smoothstep(.17,.27,seen_.b);
diffuseColor.a=seen_.a*(1.+.22*max(0.,log2(max(1e-5,length(fwidth(vLeaf.xy))*180.))));
face=normalize(vRight*lean_.x+vUp*lean_.y+face*sqrt(max(.02,1.-dot(lean_,lean_))));vec3 ink=vTree.rgb;float kind=14.;${colour}ink=mix(vec3(.105,.078,.055)*seen_.b*7.6,ink,leafy_);bend=face*40.;`
  },
  fragment:`varying vec4 vTree;varying vec4 vLeaf;uniform sampler2D uLeaves,uTrees;${pictures}`
}

/**
 * All trees of a view. list: [{x, y, z, h, kind, ink, span}]. uniforms: those of the view, with uSun, the way to the sun. material(form, more): makes
 * the material from treePaint.near or .far. update(camera, high) before each picture, high: its height in pixels. set(list) plants other trees;
 * kinds: those it may use, if not only those of the first list.
 */
export function forest(renderer,list,uniforms,{small=false,material,kinds:able}){
  const keep=[],own=x=>{keep.push(x);return x},group=new T.Group(),most=small?60:150,used=treeKinds.filter(k=>able?able.includes(k):list.some(t=>t.kind===k))
  const picture=own(leaves(small?128:256)),cell=small?128:256,atlas=own(new T.WebGLRenderTarget(cell*COLS,cell*ROWS,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}))
  picture.anisotropy=small?2:4
  Object.assign(uniforms,{uLeaves:{value:picture},uTrees:{value:atlas.texture},uEye:{value:new T.Vector3()},uNear:{value:0}})
  const shapes=new Map(used.map(k=>{
    const m=treeModel(k),g=own(new T.BufferGeometry())
    g.setAttribute('position',new T.Float32BufferAttribute(m.at,3));g.setAttribute('normal',new T.Float32BufferAttribute(m.normal,3));g.setAttribute('leaf',new T.Float32BufferAttribute(m.uv,2));g.setAttribute('look',new T.Float32BufferAttribute(m.look,2));g.setIndex(m.index)
    return [k,g]
  }))
  // The pictures of all kinds: direction of the leaves in red and green, brightness in blue, bark below .2.
  function take(){
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-SPAN,SPAN,SPAN,-SPAN,.1,10),paint=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uLeaves:uniforms.uLeaves},
      vertexShader:'attribute vec2 leaf,look;varying vec4 v;varying vec3 n;void main(){v=vec4(leaf,look);n=(viewMatrix*vec4(normal,0.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec4 v;varying vec3 n;uniform sampler2D uLeaves;void main(){vec4 l=texture2D(uLeaves,v.xy);if(v.w<.5&&l.g<.42)discard;vec3 m=normalize(n);gl_FragColor=vec4(m.xy*.5+.5,v.w>.5?v.z*.17:.27+.73*min(1.,l.r/max(l.g,.05)*v.z*1.5/1.9),1.);}'})
    const mesh=new T.Mesh(undefined,paint);mesh.frustumCulled=false;scene.add(mesh)
    const colour=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),auto=renderer.autoClear,target=renderer.getRenderTarget()
    renderer.autoClear=false;atlas.viewport.set(0,0,cell*COLS,cell*ROWS);atlas.scissorTest=false
    renderer.setRenderTarget(atlas);renderer.setClearColor(0,0);renderer.clear()
    atlas.texture.generateMipmaps=false
    for(const [k,g] of shapes)for(let r=0;r<ROWS;r++){
      const e=min(89,r*LIFT)*Math.PI/180;mesh.geometry=g;camera.position.set(0,.5+5*sin(e),5*cos(e));camera.up.set(0,1,0);camera.lookAt(0,.5,0)
      atlas.viewport.set(treeKinds.indexOf(k)*cell,r*cell,cell,cell);renderer.setRenderTarget(atlas);renderer.render(scene,camera)
    }
    // Smaller sizes are made once, after the last kind.
    atlas.texture.generateMipmaps=true;atlas.viewport.set(0,0,1,1);renderer.setRenderTarget(atlas);mesh.visible=false;renderer.render(scene,camera)
    renderer.setRenderTarget(target);renderer.setClearColor(colour,alpha);renderer.autoClear=auto;paint.dispose()
  }
  take()

  const ready=list=>list.map(t=>{const luck=chance(t.x,t.z),c=new T.Color(t.ink);return {...t,data:[t.x,t.y,t.z,t.h,.92+chance(t.z,t.x)*.2,chance(t.x*1.7,t.z*.6),treeKinds.indexOf(t.kind),luck,c.r,c.g,c.b]}})
  const buffers=(g,n)=>{const all=[['iAt',4],['iLook',4],['iInk',3]].map(([name,w])=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*w),w);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a});return {put(i,d){all[0].array.set(d.slice(0,4),i*4);all[1].array.set(d.slice(4,8),i*4);all[2].array.set(d.slice(8),i*3)},done(n){g.instanceCount=n;for(const a of all){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}}}}
  const instanced=(from,n)=>{const g=own(new T.InstancedBufferGeometry());for(const k in from.attributes)g.setAttribute(k,from.attributes[k]);g.setIndex(from.index);return [g,buffers(g,n)]}
  const nearLook=own(material(treePaint.near)),farLook=own(material(treePaint.far))
  const near=new Map(used.map(k=>{const [g,b]=instanced(shapes.get(k),able?most:min(most,list.filter(t=>t.kind===k).length)),mesh=new T.Mesh(g,nearLook);mesh.frustumCulled=false;mesh.receiveShadow=true;group.add(mesh);return [k,{mesh,b,n:0}]}))
  const plate=own(new T.PlaneGeometry(1,1));let room=max(1,list.length),[g,all]=instanced(plate,room)
  const far=new T.Mesh(g,farLook);far.frustumCulled=false;far.receiveShadow=true;group.add(far)
  // The shadow of every tree is that of its flat picture turned to the sun, drawn only when the light changes. It stands a little
  // towards the sun, so that the ground does not cut it. This mesh shows nothing itself.
  const dark=own(new T.ShaderMaterial({clipping:true,side:T.DoubleSide,uniforms,vertexShader:`${placed}\n#include <clipping_planes_pars_vertex>\nvoid main(){${facing}vLeaf=vec4(position.xy+.5,iLook.z,${rowOf});vTree=vec4(0.);vec4 mvPosition=viewMatrix*vec4(stands_+uSun*iAt.w*.3,1.);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}`,
    fragmentShader:`varying vec4 vLeaf;uniform sampler2D uTrees;${pictures}\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nif(taken(vLeaf).a<.5)discard;gl_FragColor=vec4(1.);}`}))
  const hidden=own(new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}))
  const caster=new T.Mesh(g,hidden);caster.customDepthMaterial=dark;caster.castShadow=true;caster.frustumCulled=false;group.add(caster)

  let trees=ready(list),shown=trees
  const seen=new T.Frustum(),m=new T.Matrix4(),ball=new T.Sphere(),eye=uniforms.uEye.value
  /** Only trees of this year; clear(x, z) leaves some out. */
  function year(y){shown=trees.filter(t=>t.span[0]<=y&&y<=t.span[1]);shown.forEach((t,i)=>all.put(i,t.data));all.done(shown.length)}
  year(1e9)
  function set(list){
    if(list.length>room){g.dispose();room=ceil(list.length*1.2);[g,all]=instanced(plate,room);far.geometry=caster.geometry=g}
    trees=ready(list);year(1e9)
  }
  function update(camera,high){
    eye.setFromMatrixPosition(camera.matrixWorld)
    // A tree gets its full form as soon as it is higher than about 110 pixels, but only the nearest ones.
    const reach=high*camera.projectionMatrix.elements[5]/2/110,close=[]
    for(const t of shown){const q=hypot(t.x-eye.x,t.y-eye.y,t.z-eye.z)/t.h;if(q<reach)close.push([q,t])}
    let limit=reach
    if(close.length>most){close.sort((a,b)=>a[0]-b[0]);limit=close[most][0];close.length=most}
    uniforms.uNear.value=limit
    seen.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const n of near.values())n.n=0
    for(const [,t] of close){ball.center.set(t.x,t.y+t.h*.5,t.z);ball.radius=t.h*.75;if(!seen.intersectsSphere(ball))continue;const n=near.get(t.kind);n.b.put(n.n++,t.data)}
    for(const n of near.values()){n.mesh.visible=n.n>0;if(n.n)n.b.done(n.n)}
  }
  return {group,materials:[nearLook,farLook,hidden],year,update,set,
    /** Takes the pictures again after the graphics card was lost. */
    renew:take,
    /** Draws only the flat pictures, for the mirror in water. */
    plain(on){for(const n of near.values())n.mesh.visible=!on&&n.n>0;if(on){group.userData.near=uniforms.uNear.value;uniforms.uNear.value=0}else uniforms.uNear.value=group.userData.near},
    dispose(){for(const x of keep)x.dispose()}}
}
