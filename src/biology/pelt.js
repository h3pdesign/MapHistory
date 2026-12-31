import * as T from 'three'

// Hairs and feathers on the skin of an animal: many thin leaves drawn in one go, each fixed to a point of the skin and bent with its bones.
const kinds={fur:{long:2.4,thin:.13,lift:.34,most:1},shaggy:{long:4.2,thin:.09,lift:.2,most:1},wool:{long:1.5,thin:.3,lift:.95,most:.8},feather:{long:3.9,thin:.46,lift:.1,most:.15,full:7}}
// A leaf of hair is a tuft: near by it parts into five hairs, each with a shade and an end of its own.
const strands=`{float t=vAlong.y,u=vAlong.x/(1.-.15*smoothstep(.35,.7,t)-.35*smoothstep(.7,1.,t))*2.5+2.5,far=fwidth(u),i=floor(u),h=fract(sin(i*12.9+vOne*78.2)*437.5),part=1.-smoothstep(.35,.9,far);
if(part>.02){if(abs(u-i-.5)*2.>mix(1.3,1.02-.75*t,part)||t>1.-.45*h*part)discard;diffuseColor.rgb*=1.+(h-.5)*.55*part;}else if(abs(vAlong.x)>1.05-t*.75)discard;}`
/** A row of numbers that looks random and is the same each time. */
const dice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
/**
 * count: how many on the whole body. coat.grow(x,y,z,bone) tells how many times longer than usual they are at a place. coat may set long in metres, lift and most in parts, bare: colours of naked skin (below the height low, if set), open: [x,y,z,radius] places left free, such as the eyes.
 */
export function pelt(mesh,names,coat,count){
  const kind=kinds[coat.kind||'fur'];if(!kind||!count)return null
  const g=mesh.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,seen=g.attributes.shade?.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,index=g.index.array,rand=dice(7)
  const tris=index.length/3,sum=new Float32Array(tris);let area=0
  for(let i=0;i<tris;i++){
    const a=index[i*3]*3,b=index[i*3+1]*3,d=index[i*3+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2]
    // The head gets more and shorter hairs than the body.
    const x=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2,at=names[si[a/3*4]];area+=x*(at==='head'||at==='jaw'?3.2:/Foot|hand|legLow/.test(at)?1.8:1);sum[i]=area
  }
  count=Math.round(count*(coat.most||kind.most))
  const long=coat.long??kind.long*(coat.size||.012),wide=Math.min(long*kind.thin,(kind.full||3.4)*area/(count*long))
  const feather=coat.kind==='feather',under=coat.low??1e9,bare=(coat.bare||[]).map(v=>new T.Color(v)),open=coat.open||[],root=new Float32Array(count*3),way=new Float32Array(count*4),normal=new Float32Array(count*3),colour=new Float32Array(count*3),bone=new Uint16Array(count*4),weight=new Float32Array(count*4)
  let made=0
  for(let i=0;i<count;i++){
    const goal=rand()*area;let lo=0,hi=tris-1;while(lo<hi){const m=lo+hi>>1;if(sum[m]<goal)lo=m+1;else hi=m}
    let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
    const a=index[lo*3],b=index[lo*3+1],d=index[lo*3+2],mix=(l,k,w)=>l[a*k+w]*(1-u-v)+l[b*k+w]*u+l[d*k+w]*v
    const x=mix(p,3,0),y=mix(p,3,1),z=mix(p,3,2),r=mix(c,3,0),q=mix(c,3,1),s=mix(c,3,2)
    if(y<under&&bare.some(o=>Math.abs(o.r-r)+Math.abs(o.g-q)+Math.abs(o.b-s)<.012+o.r*.22)||open.some(o=>(x-o[0])**2+(y-o[1])**2+(Math.abs(z)-o[2])**2<o[3]**2))continue
    const name=names[si[a*4]],limb=/^(fore|hind|leg|arm|hand)/.test(name),face=name==='head'||name==='jaw',low=/Foot|hand/.test(name)
    let nx=mix(n,3,0),ny=mix(n,3,1),nz=mix(n,3,2);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
    // Hair lies from the nose to the tail and down the legs.
    const tail=/^tail/.test(name)&&long>.05;let fx=limb||tail?-.35:-1,fy=limb||tail?-1:coat.kind==='shaggy'?-1.6:face?-.1:-.42,fz=0
    fx+=(rand()-.5)*.5;fy+=(rand()-.5)*.5;fz+=(rand()-.5)*.6
    const dot=fx*nx+fy*ny+fz*nz;fx-=dot*nx;fy-=dot*ny;fz-=dot*nz;const m=Math.hypot(fx,fy,fz)||1
    root.set([x,y,z],made*3);way.set([fx/m,fy/m,fz/m,long*(coat.grow?.(x,y,z,name)??1)*(.6+rand()*.7)*(face?feather?.24:.36:low?.42:limb?.62:1)],made*4);normal.set([nx,ny,nz],made*3)
    const shade=(.8+rand()*.42)*(seen?.42+.58*mix(seen,1,0):1);colour.set([r*shade,q*shade,s*shade],made*3)
    for(let k=0;k<4;k++){bone[made*4+k]=si[a*4+k];weight[made*4+k]=sw[a*4+k]}
    made++
  }
  const leaf=new T.InstancedBufferGeometry
  leaf.setAttribute('position',new T.Float32BufferAttribute(feather?[-.35,0,0, .35,0,0, -1,.45,0, 1,.45,0, -.8,.8,0, .8,.8,0, 0,1,0]:[-1,0,0, 1,0,0, -1,.35,0, 1,.35,0, -.85,.7,0, .85,.7,0, -.5,1,0, .5,1,0],3));leaf.setIndex(feather?[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]:[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6,5,7,6])
  for(const [k,a,w] of [['root',root,3],['way',way,4],['normal',normal,3],['color',colour,3],['skinIndex',bone,4],['skinWeight',weight,4]])leaf.setAttribute(k,new T.InstancedBufferAttribute(a.slice(0,made*w),w))
  leaf.instanceCount=made
  const material=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:feather?.7:.82,sheen:coat.kind==='shaggy'?.06:.3,sheenRoughness:.5,sheenColor:new T.Color('#cdbfae')}),curl=coat.kind==='wool'?'1.':'0.',lift=(coat.lift??kind.lift).toFixed(3)
  material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 root;attribute vec4 way;varying vec2 vAlong;varying float vOne;')
      .replace('#include <begin_vertex>',`float t=position.y,one=fract(sin(dot(root,vec3(127.1,311.7,74.7))*91.)*437.5);vAlong=vec2(position.x,t);vOne=one;
        vec3 across=cross(normal,way.xyz);
        vec3 transformed=root+way.xyz*way.w*t+normal*way.w*(${lift}*(.6+one*.8)*(t-.55*t*t)+${feather?'.03+.02*one':'0.'})+across*(position.x*${wide.toFixed(5)}*(way.w/${long.toFixed(5)}*.5+.5)+way.w*(one-.5)*.35*t*t);
        ${coat.kind==='shaggy'?'transformed.y-=way.w*t*t*.5;':''}
        transformed+=${curl}*way.w*.35*(across*sin(t*7.+one*6.28)+way.xyz*(cos(t*7.+one*6.28)-1.));`)
    // Both sides of a hair take the light of the skin below. It is dark at its root. Turned away from the eye it would shine grey, so it is turned back a little.
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vAlong;varying float vOne;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal),seen=normalize(vViewPosition);normal=normalize(normal+seen*max(0.,.4-dot(normal,seen)));vec3 nonPerturbedNormal=normal;')
      .replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb*=${feather?'mix(.62,1.12,vAlong.y)*(1.-.22*smoothstep(.12,.0,abs(vAlong.x)))*(1.-.12*step(.55,fract((vAlong.y+abs(vAlong.x)*.35)*14.)))':'mix(.5,1.12,smoothstep(0.,.75,vAlong.y))'};${feather?'':strands}`)
  }
  material.customProgramCacheKey=()=>['pelt',coat.kind,lift,long,wide].join()
  const hairs=new T.SkinnedMesh(leaf,material);hairs.bind(mesh.skeleton,mesh.bindMatrix);hairs.receiveShadow=true;hairs.frustumCulled=false;hairs.raycast=()=>{};hairs.boundingSphere=mesh.boundingSphere
  return hairs
}
