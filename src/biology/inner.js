import * as T from 'three'

// What lies under the skin seen from near by: bundles and tendons of the muscles, pores of the bones, lobes and vessels of the organs.
// Computed on the graphics card at places of the measured body, in millimetres. The Apple TV app draws the simpler tissues of tissue.js.
const gut=['stomach','smallbowel','colon','oesophagus','bladder'],gland=['liver','spleen','kidneys','adrenals','pancreas','thymus','gallbladder'],wall=['airway','larynx','discs','ribgristle','nosegristle','callosum','hippocampus','ganglia','thalamus','stem','opticnerve']
/** The kind of close look for a part, or none. The skin, the organs of reproduction, teeth and eyes keep theirs. */
export const inner=(layer,id)=>layer==='muscles'?id==='breasts'?'':['achilles','iliotibial'].includes(id)?'sinew':['face','scalp','pectoral'].includes(id)?'flesh':'muscle':wall.includes(id)?'wall':layer==='bones'?id==='teeth'?'':'bone'
  :layer==='organs'?id==='lungs'?'lung':gut.includes(id)?'gut':gland.includes(id)?'gland':'':layer==='blood'?id==='heart'?'heart':'wall':layer==='brain'&&id!=='ventricles'?'brain':''

const muscle=tendon=>`vec3 g=normalize(vGrain+1e-5);float l=dot(mm,g);vec3 q=mm-g*l+(n3(mm*.045)-.5)*2.6;
  // Bundles with a pale sheath between them, and in each bundle its fibres.
  float bundle=n3(q*.62+g*l*.009),seam=smoothstep(.56,.82,n3(q*1.15+g*l*.013+9.))*near(1.4),thread=n3(q*2.6+g*l*.05),fine=near(.45);
  dye*=mix(1.,.78+.42*bundle,near(2.2));up+=((bundle-.5)*.42+seam*.04)*near(2.2)+(thread-.5)*.07*fine;
  dye*=mix(1.,.8+.4*thread,fine);dye=mix(dye,vec3(.66,.40,.34),seam*.4*natural);
  dye*=mix(vec3(1.),vec3(1.07,.93,.88),n3(mm*.03)-.35);
  // Where a muscle grows thin towards its end it is tendon.
  float cord=${tendon},strand=n3(q*1.5+g*l*.012);
  dye=mix(dye,mix(vec3(.66,.55,.43),vec3(.86,.80,.70),strand),cord*.8*natural);sheen=cord;`
const nets=`float net(vec3 p,float w){return 1.-smoothstep(0.,w,abs(n3(p+(n3(p*2.1)-.5)*.8)-.5));}`
const cells=`vec2 cell(vec3 p){vec3 i=floor(p),f=p-i;float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z),c=i+o;vec3 r=o+vec3(h3(c+3.7),h3(c+19.1),h3(c+41.3))*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b)-sqrt(a));}`
const looks={
  muscle:muscle('smoothstep(.3,.72,vSinew+(n3(q*.55+g*l*.02)-.5)*.75)'),sinew:muscle('.75'),flesh:muscle('0.'),
  bone:`float patch3=n3(mm*.05)*.6+n3(mm*.19)*.4,grit=n3(mm*1.1),pore=smoothstep(.70,.80,n3(mm*vec3(1.5,1.1,1.5)))*near(.7);
  dye*=mix(vec3(1.),mix(vec3(.98,.84,.71),vec3(1.12,1.01,.93),patch3),natural);
  // Small holes let vessels in. They lie closer where the bone is hollowed.
  pore*=.35+.65*smoothstep(.0,.6,vHollow+n3(mm*.12)-.35);dye*=mix(vec3(1.),vec3(.52,.38,.26),pore*.8);up-=pore*.16;up+=(grit-.5)*.10*near(1.)+(n3(mm*.34)-.5)*.22*near(3.);
  dye=mix(dye,dye*vec3(.64,.46,.30),low*.8);dye*=1.+raised*.12;`,
  lung:`vec2 c=cell(mm*.085+(n3(mm*.2)-.5)*.35),d=cell(mm*.42);
  // The lung is built of small lobes. Dust of a lifetime darkens their seams.
  float seam=(1.-smoothstep(.02,.13,c.y)),soot=seam*(.45+.55*n3(mm*.11));dye*=mix(vec3(1.),vec3(.50,.42,.45),soot*.62*near(3.)*natural);dye*=.9+.2*n3(mm*.06);
  float bead=1.-d.x;dye*=mix(1.,.84+.3*bead,near(1.6));up+=bead*.22*near(1.6)-seam*.22*near(3.);dye=mix(dye,dye*vec3(.62,.40,.40),low*.8);`,
  gland:`vec2 c=cell(mm*.62);dye*=mix(1.,.84+.26*smoothstep(0.,.3,c.y),near(1.2));up+=smoothstep(0.,.35,c.y)*.07*near(1.2);
  dye*=mix(vec3(.84,.80,.80),vec3(1.12,1.08,1.05),n3(mm*.055)*.6+n3(mm*.21)*.4);dye=mix(dye,dye*vec3(.5,.38,.36),low*.8);`,
  gut:`float big=net(mm*.045,.045)*near(1.5),small=net(mm*.15+7.,.05)*near(.7),fold=n3(mm*vec3(.5,.9,.5));
  dye*=mix(vec3(.92,.86,.82),vec3(1.06,1.03,1.),n3(mm*.05));dye=mix(dye,vec3(.50,.09,.08),(big*.5+small*.28)*natural);up+=big*.12+(fold-.5)*.2*near(1.6);dye=mix(dye,dye*vec3(.60,.32,.28),low*.9);`,
  heart:`float turn=atan(mm.z-110.,mm.x-10.)*22.,thread=n3(vec3(turn*.5+mm.y*.30,mm.y*.07-turn*.02,mm.x*.05)*2.2),fat=smoothstep(.12,.62,vHollow+(n3(mm*.17)-.5)*.7);
  // The muscle winds round the heart. Fat fills the furrows in which its own vessels run.
  dye*=mix(1.,.80+.4*thread,near(1.4));up+=(thread-.5)*.16*near(1.4);dye=mix(dye,vec3(.80,.56,.26)*(.8+.4*n3(mm*.7)),fat*.62*natural);up+=fat*n3(mm*.8)*.16*near(1.);dye=mix(dye,vec3(.34,.03,.04),net(mm*.12,.045)*.3*near(.8)*(1.-fat)*natural);`,
  brain:`float big=net(mm*.05+3.,.035)*near(1.2),small=net(mm*.16,.045)*near(.7);
  dye*=.9+.2*n3(mm*.09);dye=mix(dye,vec3(.46,.07,.08),(big*.6+small*.34)*natural);up+=big*.12;dye=mix(dye,dye*vec3(.40,.19,.18),low);dye*=1.+raised*.10;`,
  wall:`dye*=.92+.16*n3(mm*.11);dye*=mix(1.,.92+.16*n3(mm*1.3),near(1.));up+=(n3(mm*.55)-.5)*.09*near(1.8);dye*=1.-.4*low;`
}
/** Adds the close look to a material that tissue() has made. natural: 1 in the colours of life, 0 in those for study. */
export function closer(m,kind,natural){
  const before=m.onBeforeCompile,fibre=['muscle','sinew','flesh'].includes(kind),own=m.customProgramCacheKey,grown=m.userData.tissue?.fibre
  m.onBeforeCompile=s=>{
    before(s)
    s.uniforms.natural=natural
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute float hollow;varying float vHollow;${fibre?'attribute float sinew;varying float vSinew;':''}${fibre&&!grown?'attribute vec3 grain;varying vec3 vGrain;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvHollow=hollow;${fibre?'vSinew=sinew;':''}${fibre&&!grown?'vGrain=grain;':''}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vHollow;uniform float natural;${fibre?'varying float vSinew;':''}${fibre&&!grown?'varying vec3 vGrain;':''}float up=0.,sheen=0.,grid3;`)
      // near(s): 1 while a detail of s millimetres is wider than a pixel, so that nothing flickers from afar.
      .replace('void main() {',`float near(float s){return 1.-smoothstep(.3,.9,grid3/s);}${/net\(/.test(looks[kind])?nets:''}${/cell\(/.test(looks[kind])?cells:''}\nvoid main() {`)
      .replace('#include <roughnessmap_fragment>',`{vec3 mm=vRest*1000.,dye=diffuseColor.rgb;grid3=length(fwidth(mm));float low=clamp(vHollow,0.,1.),raised=clamp(-vHollow,0.,1.);${fibre?'dye=mix(dye,dye*vec3(.42,.30,.30),low*.75);':''}${looks[kind]}\ndiffuseColor.rgb=dye;}\n#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,sheen);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        {vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1),most=grid3*.0009;normal=normalize(abs(det)*normal-sign(det)*(clamp(dFdx(up)*.001,-most,most)*r1+clamp(dFdy(up)*.001,-most,most)*r2));}`)
  }
  m.customProgramCacheKey=()=>own()+kind
  return m
}
/** How much each point of a muscle is tendon: where its piece, which grain() has found, runs out thin along its fibres. */
export function sinew(g){
  const at=g.attributes.position.array,way=g.attributes.grain.array,ix=g.index.array,n=at.length/3,up=Uint32Array.from({length:n},(_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},steps=28
  for(let k=0;k<ix.length;k+=3){const a=root(ix[k]);up[root(ix[k+1])]=a;up[root(ix[k+2])]=a}
  const pieces=new Map,along=new Float32Array(n),out=new Float32Array(n)
  for(let i=0;i<n;i++){const o=i*3,r=root(i),l=along[i]=at[o]*way[o]+at[o+1]*way[o+1]+at[o+2]*way[o+2];let p=pieces.get(r);if(!p)pieces.set(r,p={from:l,to:l,rows:new Float64Array(steps*4),wide:null});p.from=Math.min(p.from,l);p.to=Math.max(p.to,l)}
  const place=(p,l)=>Math.max(0,Math.min(1,(l-p.from)/Math.max(1e-6,p.to-p.from)))*(steps-1)
  for(let i=0;i<n;i++){const p=pieces.get(root(i)),k=Math.round(place(p,along[i]))*4,o=i*3;p.rows[k]++;for(let c=0;c<3;c++)p.rows[k+1+c]+=at[o+c]-way[o+c]*along[i]}
  for(const p of pieces.values())p.wide=new Float64Array(steps)
  for(let i=0;i<n;i++){const p=pieces.get(root(i)),s=Math.round(place(p,along[i])),k=s*4,o=i*3;let d=0;for(let c=0;c<3;c++)d+=(at[o+c]-way[o+c]*along[i]-p.rows[k+1+c]/p.rows[k])**2;p.wide[s]+=Math.sqrt(d)/p.rows[k]}
  for(const p of pieces.values()){
    const most=[...p.wide].sort((a,b)=>b-a)[4]||1e-9
    p.wide=p.wide.map((w,s)=>{const t=Math.abs(s/(steps-1)*2-1),ends=T.MathUtils.smoothstep(t,.3,.7);return ends*(1-T.MathUtils.smoothstep(w/most,.28,.62))})
    p.wide=p.wide.map((w,s)=>(w*2+p.wide[Math.max(0,s-1)]+p.wide[Math.min(steps-1,s+1)])/4)
  }
  for(let i=0;i<n;i++){const p=pieces.get(root(i)),s=place(p,along[i]),a=Math.min(steps-2,Math.floor(s));out[i]=p.wide[a]+(p.wide[a+1]-p.wide[a])*(s-a)}
  g.setAttribute('sinew',new T.BufferAttribute(out,1))
}
