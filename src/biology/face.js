import * as T from 'three'

// Face and hands of the closed skin seen from near by: wet eyes in their lids, brows, lashes, lips, the lines of palms and joints.
// All of it is computed at places of the measured body, in metres. The Apple TV app draws the simpler eyes of tissue.js.
const f=v=>v.toFixed(5),v3=p=>`vec3(${p.map(f).join()})`
// The edges of the lids at t, from the inner corner 0 to the outer corner 1.
const eye={from:.0152,wide:.0278,middle:[.0292,1.5266,.1604]},arc=t=>Math.pow(Math.max(0,4*t*(1-t)),.62),upper=t=>1.5252+.0028*t+.0048*arc(t),lower=t=>1.5252+.0028*t-.0042*arc(t)

// The joints of one hand, from the measured bones: base of the finger, middle joint, last joint, and the way to the back of the hand.
const fingers=[[[230,744,138],[226,714,154],[222,698,167],[-.101,-.729,-.677]],[[246,737,135],[248.5,701,155],[249,681.5,176],[.149,-.906,-.397]],[[266,733,135],[271.5,696,157.5],[275,674,176],[.103,-.81,-.577]],[[287.5,731,134],[298,698,150],[304.5,683,167],[.184,-.76,-.624]],[[293,789,135],[304,774,145],[314,749.5,156.5],[.754,.004,-.657]]]
const joints=fingers.flatMap(([base,middle,last,up],finger)=>{
  const at=(a,b,t)=>new T.Vector3(...a).lerp(new T.Vector3(...b),t),row=(p,a,b,palm,back)=>{const way=at(b,b,0).sub(at(a,a,0)).normalize(),high=new T.Vector3(...up);high.addScaledVector(way,-high.dot(way)).normalize();return {p:p.divideScalar(1e3),way,high,palm,back}}
  // palm: how many folds lie on the inner side. back: how clearly the skin wrinkles on the outer side.
  return finger===4?[row(at(middle,middle,0),base,last,1,.35),row(at(last,last,0),middle,last,2,1)]:[row(at(base,middle,.52),base,middle,2,0),row(at(middle,middle,0),base,last,2,1),row(at(last,last,0),middle,last,1,.6),row(at(base,base,0),base,middle,0,.3)]
})
const list=(type,name,rows)=>`const ${type} ${name}[${joints.length}]=${type}[${joints.length}](${rows.join()});`

/** Declarations for the skin's fragment shader. */
export const closeHead=`${list('vec3','jointAt',joints.map(j=>v3(j.p.toArray())))}${list('vec3','jointWay',joints.map(j=>v3(j.way.toArray())))}${list('vec3','jointUp',joints.map(j=>v3(j.high.toArray())))}${list('vec2','jointFolds',joints.map(j=>`vec2(${f(j.palm)},${f(j.back)})`))}
float fold(float d,float w){return exp(-d*d/(w*w));}
float bend(float x,float a,float b){return clamp((x-a)/(b-a),0.,1.);}`

/** Colour and relief of face and hands. Sets closeBy (how much a place belongs to them), high (relief in metres), wet, and the eye. */
export const closeUp=`float closeBy=0.,high=0.,eyeOn=0.;vec3 eyeNormal=normal0;{
vec3 p=vec3(abs(vRest.x),vRest.yz),out3=normalize(normal0*vBent);float head=smoothstep(1.4,1.46,p.y),hand=smoothstep(.2,.212,p.x)*(1.-smoothstep(.8,.87,p.y));closeBy=max(head,hand);
if(head>0.){
  float front=smoothstep(.12,.17,p.z);
  // Blood lies nearer to the surface on nose, cheeks and ears, the skin below the eyes is thin.
  float nose=exp(-dot((p-vec3(0.,1.4945,.207))/vec3(.014,.012,.02),(p-vec3(0.,1.4945,.207))/vec3(.014,.012,.02))),cheek=exp(-pow(length((p.xy-vec2(.041,1.499))/vec2(.017,.015)),2.))*front,ear=smoothstep(.074,.08,p.x)*smoothstep(1.48,1.5,p.y)*(1.-smoothstep(1.555,1.57,p.y));
  float under=exp(-pow(length((p.xy-vec2(.027,1.5155))/vec2(.013,.0045)),2.))*front,mottle=n3(vRest*260.)*.6+n3(vRest*620.)*.4;
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.8,.77),clamp(nose*.6+cheek*.42+ear*.4,0.,1.)*(.7+.6*mottle));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.88,.82,.85),under*.55);diffuseColor.rgb*=mix(vec3(1.),vec3(.955,.93,.92),smoothstep(.5,.75,mottle)*head*.8);
  // Fine upright folds of the lips.
  float smile=1.-pow(p.x/.027,2.),lip=smile>0.&&p.z>.15?fold(p.y-1.4698,.0062*sqrt(smile)):0.,grooves=abs(n3(vec3(vRest.x*1500.,vRest.y*120.,3.))-.5)*2.;
  high-=lip*(1.-grooves)*(1.-grooves)*.00016;diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.2,1.,1.05),vec3(1.22,1.24,1.2),manly),lip);wet=max(wet,lip*.42);
  diffuseColor.rgb*=1.-.3*fold(p.y-1.4688-.0008*cos(p.x*160.),.0007)*step(.0001,lip)*smoothstep(.05,.6,smile);
}
if(p.z>.13&&p.x>.011&&p.x<.047&&abs(p.y-1.5266)<.012){
  float t=clamp((p.x-${f(eye.from)})/${f(eye.wide)},0.,1.),arc=pow(4.*t*(1.-t),.62),up=1.5252+.0028*t+.0048*arc,low=1.5252+.0028*t-.0042*arc,e=max(fwidth(p.y)*.8,.00006);
  float open=smoothstep(low-e,low+e,p.y)*(1.-smoothstep(up-e,up+e,p.y))*smoothstep(0.,.05,arc);
  // The ray goes on through the open lids to the ball behind them, bends in the cornea and meets the iris.
  vec3 ray=normalize(-vViewPosition*vBent);ray.x*=sign(vRest.x);vec3 o=p-${v3(eye.middle)},n=out3;n.x*=sign(vRest.x);vec3 dye=vec3(.64,.4,.36);
  float b=dot(o,ray),q=b*b-dot(o,o)+.000144;
  if(q>0.){
    vec3 hit=o+ray*(-b-sqrt(q));n=hit/.012;
    float vein=(1.-smoothstep(.0,.07,abs(n3(vec3(hit.x*330.,hit.y*900.,hit.z*330.)+n3(hit*1400.)*1.6)-.5)))*smoothstep(.0062,.0105,abs(hit.x));
    dye=mix(vec3(.80,.755,.71),vec3(.72,.42,.36),clamp(vein*.42+smoothstep(.0075,.0125,abs(hit.x))*.35,0.,1.));
    vec3 w=o-vec3(0.,0.,.0052);float b2=dot(w,ray),q2=b2*b2-dot(w,w)+.0000624;
    if(q2>0.&&-b2-sqrt(q2)<-b-sqrt(q)){
      vec3 at=o+ray*(-b2-sqrt(q2)),m=(at-vec3(0.,0.,.0052))/.0079,deep=refract(ray,m,.75);vec3 on=at+deep*((.0098-at.z)/min(deep.z,-.05));
      float r=length(on.xy)/.0059,a=atan(on.y,on.x),fibre=n3(vec3(cos(a)*9.,sin(a)*9.,r*1.6))*.55+n3(vec3(cos(a)*24.,sin(a)*24.,r*2.5+5.))*.45,soft=max(fwidth(r),.03);
      vec3 iris=mix(mix(vec3(.20,.15,.075),vec3(.13,.062,.024),manly),mix(vec3(.40,.36,.20),vec3(.38,.2,.085),manly),smoothstep(.3,.72,fibre));
      iris=mix(iris*vec3(1.25,.95,.6),iris,smoothstep(.4,.6,r+fibre*.12));iris*=.68;iris*=mix(1.,.28,smoothstep(.76,1.,r));iris*=1.+.55*smoothstep(.1,-.6,on.y/.0059)*smoothstep(1.,.6,r);
      iris*=smoothstep(.35-soft,.37+soft,r+fibre*.015);dye=mix(iris,dye,smoothstep(.93,1.08,r));n=normalize(mix(m,n,smoothstep(.95,1.1,r)));
    }
  }
  // The pink fold in the inner corner, the shade of the upper lid, the wet edge of the lower one.
  float corner=1.-smoothstep(.05,.12,t+abs(p.y-low-(up-low)*.45)*18.);dye=mix(dye,vec3(.62,.29,.25),corner);
  dye*=mix(.3,1.,smoothstep(0.,.0036,up-p.y))*mix(.72,1.,smoothstep(0.,.0012,p.y-low))*mix(.7,1.,smoothstep(0.,.35,arc));
  float rim=fold(p.y-low+.0004,.0005)*smoothstep(.2,.5,arc)*(1.-open);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.43,.37),rim*.7);wet=max(wet,rim*.8);
  diffuseColor.rgb*=1.-.62*fold(p.y-up-.0002,.0006)*smoothstep(.1,.5,arc);
  diffuseColor.rgb=mix(diffuseColor.rgb,dye,open);wet*=1.-open;eyeOn=open;n.x*=sign(vRest.x);eyeNormal=normalize(vBent*n);
}
if(hand>0.){
  float inner=smoothstep(.0,.5,out3.z)*smoothstep(.72,.742,p.y),tone=n3(vRest*170.)*.6+n3(vRest*420.)*.4,red=0.;vec3 q=p*1000.;
  for(int i=0;i<${joints.length};i++){
    vec3 d=(p-jointAt[i])*1000.;if(dot(d,d)>240.)continue;
    vec3 way=jointWay[i],up=jointUp[i];float v=dot(d,way);vec3 c=d-way*v;float far=length(c),s=dot(c/max(far,.01),up),u=dot(c,cross(way,up)),near=1.-smoothstep(10.5,12.5,far),see=near*(1.-smoothstep(.3,1.1,fwidth(v)));if(see<=0.)continue;
    float palm=smoothstep(.2,-.3,s),back=smoothstep(.25,.75,s)*jointFolds[i].y,bow=v+.012*u*u+(n3(vec3(u*.35,float(i)*3.,1.))-.5)*1.3,folds=jointFolds[i].x>1.5?fold(bow-1.15,.42)+.75*fold(bow+1.15,.4):jointFolds[i].x>.5?fold(bow,.45):0.;
    float rings=pow(1.-abs(sin(v*1.45+n3(vec3(u*.45,v*.5,float(i)))*2.6)),2.6)*exp(-v*v/17.-u*u/30.);
    high-=see*(palm*folds*.00042+back*rings*.0003);diffuseColor.rgb*=1.-see*vec3(.22,.36,.36)*(palm*folds*.8+back*rings*.38);
    red+=near*jointFolds[i].y*exp(-v*v/40.)*.35;
  }
  if(inner>0.){
    // The three great lines of the palm, and finer ones between them.
    float see=inner*(1.-smoothstep(.3,1.2,fwidth(q.x)+fwidth(q.y))),wave=(n3(q*.16)-.5)*2.4;
    float a=bend(q.x,226.,284.),b=bend(q.x,238.,292.),c=bend(q.y,806.,764.),one=q.y-(750.+3.*sin(a*3.1)-14.*a*a*a+5.*a)-wave*.5,two=q.y-(768.+9.*b-12.*b*b*b)-wave*.5,three=q.x-(258.+4.*c+28.*c*c*c*c)-wave*.6;
    float ends=smoothstep(224.,230.,q.x)*(1.-smoothstep(278.,286.,q.x)),ends2=smoothstep(236.,246.,q.x)*(1.-smoothstep(288.,295.,q.x)),ends3=smoothstep(763.,767.,q.y)*(1.-smoothstep(796.,808.,q.y));
    float lines=fold(one,.55)*ends+fold(two,.5)*ends2+fold(three,.6)*ends3,fine=pow(1.-abs(n3(vec3(q.x*.3+q.y*.12,q.y*.26-q.x*.1,2.))-.5)*2.,14.)*.35;
    float wrist=(fold(q.y-809.-wave*.4,.5)+.6*fold(q.y-815.+wave*.4,.45))*step(238.,q.x)*step(q.x,280.);
    high-=see*(lines*.00045+wrist*.0003+fine*.0002);diffuseColor.rgb*=1.-see*vec3(.2,.34,.34)*clamp(lines*.8+wrist*.55+fine*.6,0.,1.);
    red+=inner*(.3+.5*smoothstep(.4,.7,tone));
  }
  diffuseColor.rgb*=mix(vec3(1.),vec3(.99,.8,.77),clamp(red,0.,1.)*.75*hand);
}}`

/** Lays the relief and the eye's own light into the normal. */
export const closeNormal=`if(closeBy>0.){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);vec3 lean=sign(det)*(clamp(dFdx(high),-.0002,.0002)*r1+clamp(dFdy(high),-.0002,.0002)*r2);normal=normalize(abs(det)*normal-lean);}normal=normalize(mix(normal,eyeNormal,eyeOn));`
/** Light that goes into living skin comes out again redder, just where the shade begins. */
export const closeLight=`
#if NUM_DIR_LIGHTS > 0
{float turned=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.15,.045,.025)*closeBy*(1.-eyeOn)*smoothstep(-.35,.05,turned)*(1.-smoothstep(.05,.5,turned));}
#endif
`

/** Takes the flat facets of the simplified scan out of the face and the hands: points move to the middle of their neighbours and a little back. */
export function calm(g){
  const at=g.attributes.position.array,ix=g.index.array,n=at.length/3,ramp=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},much=new Float32Array(n),many=new Uint16Array(n),sum=new Float32Array(at.length),bumps=new Float32Array(n)
  for(let i=0;i<n;i++){
    const x=Math.abs(at[i*3]),y=at[i*3+1],z=at[i*3+2]
    // Lids, wings of the nose and lips keep their edges.
    const keep=Math.max(ramp(.0095,.006,Math.abs(y-1.5265))*ramp(.05,.044,x)*ramp(.009,.013,x),ramp(.013,.008,Math.abs(y-1.489))*ramp(.0185,.0145,x),ramp(.012,.007,Math.abs(y-1.4695))*ramp(.034,.028,x))
    much[i]=y>1.4?ramp(1.42,1.45,y)*ramp(.1,.125,z)*ramp(.076,.068,x)*(1-.72*keep):.45*ramp(.205,.215,x)*ramp(.85,.82,y)
    // The scan is lumpy above the lids, beside the bridge and beside the wings of the nose.
    const spot=(a,b,u,v)=>Math.max(0,1-((x-a)/u)**2-((y-b)/v)**2);if(z>.14)bumps[i]=Math.min(1,2*Math.max(spot(.03,1.5405,.024,.0065),spot(.0125,1.529,.0055,.013),spot(.0225,1.494,.005,.008)))
  }
  const near=[];for(let k=0;k<ix.length;k+=3)if(much[ix[k]]||much[ix[k+1]]||much[ix[k+2]]){near.push(k);for(let c=0;c<3;c++)many[ix[k+c]]+=2}
  for(let t=0;t<24;t++){
    sum.fill(0)
    for(const k of near){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;for(let o=0;o<3;o++){const p=at[a+o],q=at[b+o],r=at[c+o];sum[a+o]+=q+r;sum[b+o]+=p+r;sum[c+o]+=p+q}}
    for(let i=0;i<n;i++)if(much[i]&&many[i])for(let o=0;o<3;o++)at[i*3+o]+=(sum[i*3+o]/many[i]-at[i*3+o])*much[i]*(t%2?-.52*(1-bumps[i]):t<12?.5:.5*bumps[i])*(t%2&&t>11?0:1)
  }
  g.computeVertexNormals()
}

/** Without the coarse brows of the scan, which single hairs replace, and with an edge that sinks into the skin, so that no hard line is seen. */
export function hairline(g){
  const at=g.attributes.position.array,normal=g.attributes.normal.array,n=at.length/3
  const own=[],ix=g.index.array;for(let k=0;k<ix.length;k+=3)if(![0,1,2].every(c=>{const i=ix[k+c]*3;return Math.abs(at[i])<.0625&&at[i+1]<1.5625&&at[i+1]>1.53&&at[i+2]>.143}))own.push(ix[k],ix[k+1],ix[k+2])
  const seen=new Map,key=(a,b)=>Math.min(a,b)*n+Math.max(a,b);for(let k=0;k<own.length;k++){const id=key(own[k],own[k-k%3+(k+1)%3]);seen.set(id,(seen.get(id)||0)+1)}
  const far=new Float32Array(n).fill(1);for(const [id,times] of seen)if(times===1){far[Math.floor(id/n)]=0;far[id%n]=0}
  for(let t=0;t<10;t++)for(let k=0;k<own.length;k++){const i=own[k],j=own[k-k%3+(k+1)%3],d=Math.hypot(at[i*3]-at[j*3],at[i*3+1]-at[j*3+1],at[i*3+2]-at[j*3+2]);far[i]=Math.min(far[i],far[j]+d);far[j]=Math.min(far[j],far[i]+d)}
  g.setIndex(own);g.userData.edge=far.slice()
  for(let i=0;i<n;i++){const sink=.0055*Math.max(0,1-far[i]/.011);for(let o=0;o<3;o++)at[i*3+o]-=normal[i*3+o]*sink}
}

const dice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
/** Brows and lashes as single hairs on the skin. at, normal: the measured skin. shift: the way to the body that wears them, or nothing. */
export function lashes(at,normal,shift){
  const rand=dice(5),cell=.004,near=new Map,key=(x,y)=>Math.round(x/cell)*1e4+Math.round(y/cell),root=[],mid=[],tip=[],up=[],woman=!!shift
  for(let i=0;i<at.length;i+=3)if(at[i+1]>1.51&&at[i+1]<1.57&&at[i+2]>.14&&Math.abs(at[i])<.07){const k=key(at[i],at[i+1]);near.has(k)?near.get(k).push(i):near.set(k,[i])}
  const under=(x,y)=>{let best=-1,least=1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const i of near.get(key(x+a*cell,y+b*cell))||[]){const d=(at[i]-x)**2+(at[i+1]-y)**2;if(d<least){least=d;best=i}}return best}
  const add=(a,b,c,i,wide)=>{if(Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])>.0115)return // It lost the skin.
    const s=o=>shift?shift[i+o]:0;root.push(...a.map((v,o)=>v+s(o)));mid.push(...b.map((v,o)=>v+s(o)));tip.push(...c.map((v,o)=>v+s(o)),wide);up.push(normal[i],normal[i+1],normal[i+2])}
  for(const side of [-1,1]){
    for(let k=0;k<(woman?330:460);k++){
      // A brow is full in its inner half, rises to two thirds and ends in a thin tail.
      const t=rand(),thick=(woman?.0027:.0034)*Math.min(1,.55+t*2.4)*(1-.65*Math.max(0,(t-.45)/.55)),x=.0125+t*(woman?.036:.0395),middle=1.5476+.0042*Math.sin(Math.min(1,t/.66)*1.57)-.0075*Math.max(0,t-.66)**1.2*2.2,v=(rand()+rand()-1)*thick,y=middle+v,i=under(side*x,y);if(i<0)continue
      const lean=(woman?.75:1)*(1-t)**2*(v<0?1.15:.7)-.25*t-v/thick*.32+(rand()-.5)*.3,long=(woman?.0052:.0068)*(.65+rand()*.6)*(1-.3*t),way=[side*Math.cos(lean),Math.sin(lean)],n=[normal[i],normal[i+1],normal[i+2]]
      const p=[side*x,y,at[i+2]-(n[0]*(side*x-at[i])+n[1]*(y-at[i+1]))/Math.max(.3,n[2])],on=(l,h)=>{const q=[p[0]+way[0]*l,p[1]+way[1]*l],j=under(...q);const z=j<0?p[2]:at[j+2]-(normal[j]*(q[0]-at[j])+normal[j+1]*(q[1]-at[j+1]))/Math.max(.3,normal[j+2]);return [q[0]+n[0]*h,q[1]+n[1]*h,z+n[2]*h]}
      add(p,on(long*.5,.0007),on(long,.0004+rand()*.0005),i,.000075)
    }
    for(const [many,edge,rise,long] of [[woman?120:95,upper,1,woman?.0082:.0062],[woman?46:34,lower,-1,woman?.0034:.0028]])for(let k=0;k<many;k++){
      const t=.1+.88*(k+rand()*.8)/many,x=eye.from+eye.wide*t,y=edge(t)+rise*.0002,i=under(side*x,y+rise*.001);if(i<0)continue
      const l=long*(.6+.4*Math.sin(t*2.6))*(.75+rand()*.4),fan=(t-.42)*1.15+(rand()-.5)*.28,z=at[i+2]-.0002,p=[side*x,y,z]
      // They leave the lid forward and curve away from the eye.
      add(p,[p[0]+side*fan*l*.4,p[1]+rise*l*.02,z+l*.58],[p[0]+side*fan*l*.85,p[1]+rise*l*.5,z+l*.86],i,.00006)
    }
  }
  const leaf=new T.InstancedBufferGeometry,rows=5,flat=[],corners=[];for(let r=0;r<=rows;r++){flat.push(-1,r/rows,0,1,r/rows,0);if(r<rows)corners.push(r*2,r*2+1,r*2+2,r*2+1,r*2+3,r*2+2)}
  leaf.setAttribute('position',new T.Float32BufferAttribute(flat,3));leaf.setIndex(corners)
  for(const [k,a,w] of [['root',root,3],['middle',mid,3],['tip',tip,4],['normal',up,3]])leaf.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),w))
  leaf.instanceCount=root.length/3
  const material=new T.MeshPhysicalMaterial({color:woman?'#6b452f':'#4a2f20',side:T.DoubleSide,roughness:1,specularIntensity:.1,transparent:true,depthWrite:false})
  material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 root,middle;attribute vec4 tip;varying float vFull;')
      // A hair is never drawn thinner than half a pixel. It becomes fainter instead.
      .replace('#include <begin_vertex>',`float t=position.y;vec3 turn=2.*middle-.5*(root+tip.xyz),line=mix(mix(root,turn,t),mix(turn,tip.xyz,t),t),way=normalize(mix(turn-root,tip.xyz-turn,t)+1e-7),seen=normalize(cameraPosition-line);
        float own=tip.w*(1.-.8*t*t),least=distance(cameraPosition,line)*.00032,wide=max(own,least);vFull=own/wide;vec3 transformed=line+normalize(cross(seen,way)+1e-7)*position.x*wide;`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFull;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a=min(1.,vFull*1.35)*.85;')
      .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;')
  }
  material.customProgramCacheKey=()=>'lashes'
  const hairs=new T.Mesh(leaf,material);hairs.frustumCulled=false;hairs.renderOrder=1;hairs.raycast=()=>{};return hairs
}
/** Lets a material end softly by covering a part of each pixel, without the order that glass needs. The picture stays closed towards the page. */
export const thin=m=>Object.assign(m,{alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor})
