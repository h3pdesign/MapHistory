import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {t as tr} from './i18n.js'
import {dragMoves,trackpad,turnKeys} from './trackpad.js'
import {seaLight,swellAt,common,clouds,shade,finish} from './seaLight.js'
import {shipYard,pointsOf,lookOf,formOf} from './shipModel.js'
import {isSteel,steelYard,steelPoints} from './steelShip.js'
import {isOared,armsOf} from './oaredShip.js'
import {seaSmoke,puff,glow,chip} from './seaSmoke.js'
import {seaArrows} from './seaArrows.js'
import {airWing} from './airWing.js'
import {planeLength as planeSize} from './aircraft.js'
import {seaLand,shoalsOf} from './seaLand.js'
import {wakeTrails} from './seaWake.js'
import {gulls,wreckage} from './seaLife.js'
/* global __NAVAL__ */
import {fleetBatteries} from './navalGuns.js'
import {motorOf,battleDrive} from './motors.js'

// The sea battle in 3D. Everything about one battle comes from data.sea, see docs/battles.md.
// East is +x, south is +z, one unit is a metre.
const rad=Math.PI/180
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const ease=k=>{k=clamp(k);return k*k*(3-2*k)}
const mix=(a,b,k)=>a+(b-a)*k
const turn=(a,b,k)=>a+(((b-a)%360+540)%360-180)*k

// Short waves have sharper crests than troughs. Ships only feel the long ones, see swellAt().
const crest=`
float crested(int i,float s){return i<3?s:s+.35*(s*s-1.);}
float steepened(int i,float s){return i<3?1.:1.+.7*s;}`
/** mirror: a picture of the ships upside down, for reflections. The Apple TV app does without. lite: without the finest touches, for phones. */
const seaMaterial=(light,wake,shoals,mirror,lite)=>new T.ShaderMaterial({uniforms:{...light.uniforms,...wake,...shoals,...mirror},
  vertexShader:`
varying vec3 vWorld;varying float vFlat;
${common}${crest}
void main(){
  vec3 p=position;p.xz+=uEye.xz;
  float far=length(position.xz);
  float h=0.;
  for(int i=0;i<6;i++){vec4 w=uWave[i];float k=uWave[i].z;h+=w.w*uSwell*crested(i,sin(dot(w.xy,p.xz)*k-sqrt(9.81*k)*uTime))*smoothstep(26./k,8./k,far);}
  p.y=h;vWorld=p;vFlat=far;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,
  fragmentShader:`
varying vec3 vWorld;varying float vFlat;
uniform sampler2D uMarks;uniform vec4 uMarksAt;
uniform sampler2D uShoal;uniform vec4 uShoalAt;${mirror?'\nuniform sampler2D uMirror;uniform vec3 uMirrorAt;':''}
${common}${shade}${crest}
void main(){
  vec3 to=uEye-vWorld;float far=length(to);vec3 v=to/far;
  vec2 slope=vec2(0.);float crest=0.;
  for(int i=0;i<6;i++){
    vec4 w=uWave[i];float a=w.w*uSwell,phase=dot(w.xy,vWorld.xz)*w.z-sqrt(9.81*w.z)*uTime,near=smoothstep(60./w.z,10./w.z,far);
    slope+=w.xy*a*w.z*cos(phase)*steepened(i,sin(phase))*near;crest+=a*sin(phase);
  }
  vec2 p=vWorld.xz,flow=uWind*uTime;
  vec4 a=texture2D(uNoise,p*.021+flow*.011),b=texture2D(uNoise,p*.083-flow.yx*vec2(.013,-.013)+.37),c=texture2D(uNoise,p*.0043+flow*.0016);
  // Gusts roughen the water in patches, calm streaks lie between them.
  float gust=smoothstep(.25,.75,c.z*.65+a.z*.35);
  float ripple=(.10+.10*uSwell)*(.6+.8*gust);
  vec4 e=texture2D(uNoise,p*.29+flow*.031+a.xy*.03);
  vec2 fine=(a.xy-.5)*ripple*1.5*smoothstep(1800.,60.,far)+(b.xy-.5)*ripple*1.7*smoothstep(420.,15.,far)+(e.xy-.5)*ripple*1.5*smoothstep(150.,8.,far)+(c.xy-.5)*.16;
  vec3 n=normalize(vec3(-slope.x-fine.x,1.,-slope.y-fine.y));
  float facing=max(dot(n,v),.02);
  float mirror=.02+.98*pow(1.-facing,5.);
  mirror=min(mirror,.62+.25*smoothstep(3000.,200.,far));
  vec3 r=reflect(-v,n);r.y=abs(r.y)+.03;
  vec4 marks=vec4(0.);
  vec2 q=(p-uMarksAt.xy)*uMarksAt.z+.5;
  if(all(lessThan(abs(q-.5),vec2(.495))))marks=texture2D(uMarks,vec2(q.x,q.y));
  if(marks.b>.5&&uMarksAt.z>.0008)discard;
  float lit=sunlit(vWorld+vec3(0.,.3,0.));
  float day=dot(uSunColour,vec3(.33))*.36+.12;
  vec3 deep=mix(vec3(.007,.045,.062),vec3(.03,.05,.055),smoothstep(.5,1.,uCloud))*day*(.55+.45*lit);
  vec3 through=vec3(.03,.17,.15)*day*clamp(crest*.22/(.4+uSwell*.5)+.28,0.,1.)*pow(max(dot(-v,vec3(uSun.x,0.,uSun.z)),0.)*.6+.4,2.);
  vec2 bank=(p-uShoalAt.xy)*uShoalAt.zw+.5;
  float shallow=all(lessThan(abs(bank-.5),vec2(.5)))?texture2D(uShoal,bank).r:0.;
  vec3 colour=mix(deep+through*.55,vec3(.11,.17,.11)*day*(.8+.5*c.z),shallow*.75);
  vec3 up=normalize(r),sky=skyColour(up);
${lite?'':`  // The clouds stand in the water too, washed out by the waves.
  float bank2=smoothstep(mix(.74,.2,uCloud),mix(.94,.62,uCloud),texture2D(uNoise,(up.xz/(up.y+.09)+uEye.xz/1400.)*.045+uWind*uTime*.00022).z);
  sky=mix(sky,uSunColour*.2+uHorizon*.45+uZenith*.2,bank2*.45*(1.-smoothstep(.5,.9,uCloud)));
`}  sky*=.62+.3*c.z;${mirror?`
  if(uMirrorAt.z>0.){
    vec2 at=gl_FragCoord.xy/uMirrorAt.xy;at.y=1.-at.y;
    vec2 off=(slope+fine)*vec2(.06,.17)*(120./(120.+far)+.14);
    vec4 image=texture2D(uMirror,at+off)*.6+texture2D(uMirror,at+off*1.9+vec2(0.,.004))*.4;
    sky=sky*(1.-image.a*uMirrorAt.z)+image.rgb*uMirrorAt.z;
    // A dark side swallows the light of the sky, so its image shows even where the water mirrors little.
    colour*=1.-.35*image.a*uMirrorAt.z;mirror=mix(mirror,max(mirror,.2),image.a*uMirrorAt.z);
  }`:''}
  colour=mix(colour,sky,mirror);
  colour*=1.-.62*marks.g;
  vec3 half2=normalize(uSun+v);
  float glint=pow(max(dot(n,half2),0.),mix(90.,340.,smoothstep(900.,20.,far)))*lit*(1.-marks.g);
  colour+=uSunColour*glint*1.5*(1.-smoothstep(.55,.9,uCloud));
  float wild=smoothstep(1.7,3.4,uSwell);
  float cap=smoothstep(.62-.22*wild,.8-.16*wild,a.z*.5+b.z*.16+e.z*.09+crest/(uSwell*1.35+.2)*.24+wild*.1)*mix(.2,.75,wild)*smoothstep(4000.,500.,far);
  float streak=wild*.35*smoothstep(.5,.8,texture2D(uNoise,vec2(dot(p,uWind),dot(p,vec2(-uWind.y,uWind.x)))*vec2(.004,.05)).z);
  // Foam breaks up into lace when seen from near.
  float lace=mix(b.w,e.w*.6+b.w*.4,smoothstep(260.,30.,far));
  float foam=clamp(cap*(.3+.7*smoothstep(.25,.75,lace))+streak*b.z*(.25+.75*lace)+marks.r*smoothstep(.36,.74,lace*.72+a.w*.3+marks.r*.24),0.,1.);
  colour=mix(colour,(uSunColour*(.16+.2*lit)+uHorizon*.42+uZenith*.15),foam*.85);
  colour+=flashAt(vWorld)*vec3(.9,.35,.08)*(.3+mirror)*.5;
  gl_FragColor=vec4(inHaze(colour,vWorld),1.);
  ${finish}
}`})
const skyMaterial=(light,lite)=>new T.ShaderMaterial({uniforms:{...light.uniforms},side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader:`
varying vec3 vDir;
${common}
${clouds}
float dice(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
void main(){
  vec3 d=normalize(vDir);
  vec3 c=skyColour(vec3(d.x,max(d.y,0.),d.z));
  float s=max(dot(d,uSun),0.);
  c+=uSunColour*(smoothstep(.99985,.99996,s)*9.+pow(s,900.)*1.3)*(1.-smoothstep(.55,.95,uCloud));
  // Stars on a dark night, fewer near the horizon
  float night=smoothstep(.17,.1,uZenith.b)*(1.-smoothstep(.5,.85,uCloud));
  if(night>.01&&d.y>.02){
    vec3 g=d*150.,cell=floor(g);float n=dice(cell);
    vec3 at=vec3(dice(cell+3.1),dice(cell+7.7),dice(cell+11.3))*.5+.25;
    c+=vec3(.75,.85,1.)*step(.972,n)*smoothstep(.17,.03,length(g-cell-at))*(.25+30.*(n-.972))*(.8+.2*sin(uTime*3.+n*900.))*smoothstep(.02,.3,d.y)*night;
  }
  if(d.y>.004){
    vec2 p=d.xz/(d.y+.09),drift=uEye.xz/1400.;
  ${lite?'':`  // Thin streaks of high cloud
    vec2 q=vec2(dot(p,uWind),dot(p,vec2(-uWind.y,uWind.x)));
    float high=texture2D(uNoise,q*vec2(.012,.05)+.6).z*.6+texture2D(uNoise,q*vec2(.05,.21)+.1).z*.4;
    c=mix(c,uSunColour*(.16+.3*pow(s,8.))+uHorizon*.5+uZenith*.15,smoothstep(.5,.85,high)*.42*smoothstep(.02,.25,d.y)*(1.-smoothstep(.3,.8,uCloud)));
`}    p+=drift;
    // The finest grain only frays the edges.
    float want=mix(.74,.2,uCloud),soft=mix(.2,.42,uCloud),k=cover(p)${lite?'':'+(texture2D(uNoise,p*.61+uWind*uTime*.0009).z-.5)*.11*smoothstep(.02,.2,d.y)'};
    float body=smoothstep(want,want+soft,k);
    float toward=cover(p+normalize(uSun.xz)*.22/(.3+uSun.y));
    float light=clamp(.6+(k-toward)*3.1,0.,1.);
    float grey=smoothstep(.5,1.,uCloud);
    vec3 cloud=uSunColour*(.08+.36*light)*mix(1.,.4,body*.6)+uHorizon*.42+uZenith*.18;
    cloud=mix(cloud,mix(uZenith*.62,uHorizon*1.02,smoothstep(.2,.8,k+(k-toward)*1.4)),grey*.8);
    cloud+=uSunColour*pow(s,12.)*.35*(1.-body)*(1.-grey);
    c=mix(c,cloud,body*smoothstep(.0,.13,d.y)*mix(.86,.96,uCloud));
  }
  c+=uFlash*min(1.,uFlashAt.z*.001)*vec3(.5,.2,.05)*.25;
  gl_FragColor=vec4(c,1.);
  ${finish}
}`})

// Round grid: fine near the camera, coarse at the horizon.
function seaMesh(rings,spokes){
  const pos=[0,0,0],index=[]
  for(let j=1;j<=rings;j++){
    const r=1.6*(Math.pow(24000/1.6,j/rings))+j*.6
    for(let i=0;i<spokes;i++){const a=i/spokes*Math.PI*2;pos.push(Math.cos(a)*r,0,Math.sin(a)*r)}
  }
  const at=(j,i)=>1+(j-1)*spokes+(i%spokes)
  for(let i=0;i<spokes;i++)index.push(0,at(1,i+1),at(1,i))
  for(let j=1;j<rings;j++)for(let i=0;i<spokes;i++)index.push(at(j,i),at(j,i+1),at(j+1,i),at(j,i+1),at(j+1,i+1),at(j+1,i))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index)
  return g
}

// Flags on one sheet. Before 1801 the Union Jack had no red saltire.
export const flagOf={white:0,french:1,spanish:2,jack:3,george:4,blue:5,danish:6,dutch:7,oldWhite:8,oldJack:9,oldBlueEnsign:10,blueEnsign:11,red:12,italy:13,russian:14,ottoman:15,usa:16,argentina:17,germanWar:18,union:19,confederate:20,bourbon:21,redEnsign1660:22,redEnsign1707:23,blueEnsign1660:24,japan:25,austria:26,prussia:27,italy1861:28,german1938:29,usa48:30,sweden:31,venice:32,burgundy:33,papal:34,turkish:35,malta:36,korea:37,japan1597:38,holstein:39,greek:40,brandenburg:41}
function flagSheet(){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=14*171
  const c=canvas.getContext('2d'),W=256,H=170
  const cell=(i,draw)=>{c.save();c.beginPath();c.rect(i%3*W,Math.floor(i/3)*(H+1),W,H);c.clip();c.translate(i%3*W,Math.floor(i/3)*(H+1));draw();c.restore()}
  const fill=(colour,...r)=>{c.fillStyle=colour;c.fillRect(...r)}
  const red='#b3161f',blue='#13255c',white='#e9e4d6'
  const line=(colour,width,...p)=>{c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.stroke()}
  const jack=(w,h,old)=>{
    c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
    fill(blue,0,0,w,h)
    for(const p of [[0,0,w,h],[w,0,0,h]]){line(white,h*.2,...p);if(!old)line(red,h*.07,...p)}
    fill(white,w/2-h*.17,0,h*.34,h);fill(white,0,h*.33,w,h*.34);fill(red,w/2-h*.1,0,h*.2,h);fill(red,0,h*.4,w,h*.2)
    c.restore()
  }
  const george=()=>{fill(white,0,0,W,H);fill(red,W/2-15,0,30,H);fill(red,0,H/2-15,W,30)}
  cell(0,()=>{george();fill(white,0,0,W/2-15,H/2-15);jack(W/2-15,H/2-15)})
  cell(1,()=>{fill(blue,0,0,W/3,H);fill(white,W/3,0,W/3,H);fill(red,W*2/3,0,W/3+1,H)})
  cell(2,()=>{fill(red,0,0,W,H);fill('#d9a521',0,H/4,W,H/2);fill(red,W*.27,H*.36,30,H*.28);fill('#d9a521',W*.27+7,H*.4,16,12)})
  cell(3,()=>jack(W,H));cell(4,george);cell(5,()=>fill(blue,0,0,W,H))
  cell(6,()=>{fill(red,0,0,W,H);fill(white,W*.3,0,24,H);fill(white,0,H/2-12,W,24)})
  cell(7,()=>{fill(red,0,0,W,H/3);fill(white,0,H/3,W,H/3);fill('#1c3576',0,H*2/3,W,H/3+1)})
  cell(8,()=>{george();fill(white,0,0,W/2-15,H/2-15);jack(W/2-15,H/2-15,true)});cell(9,()=>jack(W,H,true))
  cell(10,()=>{fill(blue,0,0,W,H);jack(W/2,H/2,true)});cell(11,()=>{fill(blue,0,0,W,H);jack(W/2,H/2)})
  cell(12,()=>fill(red,0,0,W,H))
  // Kingdom of Italy under Napoleon
  cell(13,()=>{fill(red,0,0,W,H);c.fillStyle=white;c.beginPath();c.moveTo(W/2,0);c.lineTo(W,H/2);c.lineTo(W/2,H);c.lineTo(0,H/2);c.fill();fill('#2c7a45',W/4,H/4,W/2,H/2)})
  cell(14,()=>{fill(white,0,0,W,H);line('#2a4f9c',28,0,0,W,H);line('#2a4f9c',28,W,0,0,H)})
  cell(15,()=>{fill(red,0,0,W,H);for(const [x,r,colour] of [[W*.42,46,white],[W*.42+16,37,red]]){c.fillStyle=colour;c.beginPath();c.arc(x,H/2,r,0,7);c.fill()}
    c.fillStyle=white;c.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?9:22;c.lineTo(W*.66+Math.cos(a)*r,H/2+Math.sin(a)*r)}c.fill()})
  // Fifteen stars and fifteen stripes, 1795 to 1818
  cell(16,()=>{fill(white,0,0,W,H);for(let k=0;k<15;k+=2)fill(red,0,k*H/15,W,H/15);fill(blue,0,0,W*.42,H*8/15)
    c.fillStyle=white;for(let k=0;k<15;k++){const x=W*.42*((k%3*2+(Math.floor(k/3)%2)+.75)/6.5),y=H*8/15*((Math.floor(k/3)+.5)/5);c.beginPath();for(let q=0;q<10;q++){const a=q*Math.PI/5-Math.PI/2,r=q%2?3:7;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}})
  // Buenos Aires
  cell(17,()=>{fill('#6fa3d0',0,0,W,H);fill(white,0,H/3,W,H/3)})
  // War flag of the German Empire, 1903 to 1919, with a simplified eagle
  cell(18,()=>{fill(white,0,0,W,H);const x=W*.42,y=H/2,black='#111';fill(black,0,y-9,W,18);fill(black,x-9,0,18,H);fill(white,0,y-5,W,2);fill(white,0,y+3,W,2);fill(white,x-5,0,2,H);fill(white,x+3,0,2,H)
    for(const [size,colour] of [[33,black],[29,white]]){c.fillStyle=colour;c.beginPath();c.arc(x,y,size,0,7);c.fill()}
    c.fillStyle=black;c.beginPath();for(const [u,v] of [[0,-22],[5,-15],[4,-9],[9,-14],[21,-15],[18,-7],[20,1],[13,6],[7,5],[12,17],[4,13],[0,23],[-4,13],[-12,17],[-7,5],[-13,6],[-20,1],[-18,-7],[-21,-15],[-9,-14],[-4,-9],[-5,-15]])c.lineTo(x+u,y+v);c.fill()
    const w=x-9,h=y-9;fill(black,0,0,w,h/3);fill(white,0,h/3,w,h/3);fill(red,0,h*2/3,w,h/3)
    for(const [grow,colour] of [[3,white],[0,black]]){c.fillStyle=colour;for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){c.beginPath();for(const [u,v] of [[-4-grow,0],[-10-grow,-24-grow],[10+grow,-24-grow],[4+grow,0]])c.lineTo(w/2+u*b-v*a,h/2+u*a+v*b);c.fill()}}})
  // The white flag of the Bourbons, and English ensigns: with the cross of Saint George until 1707, then with the first Union Jack
  cell(21,()=>fill(white,0,0,W,H))
  for(const [i,colour] of [[22,red],[24,blue]])cell(i,()=>{fill(colour,0,0,W,H);fill(white,0,0,W*.4,H/2);fill(red,W*.2-9,0,18,H/2);fill(red,0,H/4-9,W*.4,18)})
  cell(23,()=>{fill(red,0,0,W,H);jack(W/2,H/2,true)})
  // United States with 34 stars, 1861 to 1863, and the first flag of the Confederate States
  const star=(x,y,size)=>{c.beginPath();for(let q=0;q<10;q++){const a=q*Math.PI/5-Math.PI/2,r=q%2?size*.4:size;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}
  cell(19,()=>{fill(white,0,0,W,H);for(let k=0;k<13;k+=2)fill(red,0,k*H/13,W,H/13);fill(blue,0,0,W*.42,H*7/13);c.fillStyle=white
    ;[7,7,6,7,7].forEach((n,j)=>{for(let k=0;k<n;k++)star(W*.42*(k+.5+(7-n)/2)/7,H*7/13*(j+.5)/5,6)})})
  cell(20,()=>{fill(red,0,0,W,H);fill(white,0,H/3,W,H/3);fill(blue,0,0,W*.4,H*2/3);c.fillStyle=white;for(let k=0;k<11;k++){const a=k*Math.PI*2/11-Math.PI/2;star(W*.2+Math.cos(a)*36,H/3+Math.sin(a)*36,9)}})
  // Naval ensign of Japan, sixteen rays from a disc nearer the hoist
  cell(25,()=>{fill(white,0,0,W,H);const x=W*.42,y=H/2;c.fillStyle=red;for(let k=0;k<16;k++){const a=k*Math.PI/8;c.beginPath();c.moveTo(x,y);c.lineTo(x+320*Math.cos(a-Math.PI/32),y+320*Math.sin(a-Math.PI/32));c.lineTo(x+320*Math.cos(a+Math.PI/32),y+320*Math.sin(a+Math.PI/32));c.fill()}c.beginPath();c.arc(x,y,42,0,7);c.fill()})
  const shield=(colour,x,y,w,h)=>{c.fillStyle=colour;c.beginPath();for(const [u,v] of [[-.5,-.5],[.5,-.5],[.5,.08],[.42,.24],[.24,.38],[0,.5],[-.24,.38],[-.42,.24],[-.5,.08]])c.lineTo(x+u*w,y+v*h);c.fill()}
  // Austrian war flag from 1786: red, white and red with crowned shield
  cell(26,()=>{fill(red,0,0,W,H);fill(white,0,H/3,W,H/3);fill('#c79a2a',W*.36-14,H*.24,28,12);shield('#c79a2a',W*.36,H*.5,56,72);shield(red,W*.36,H*.5,48,64);fill(white,W*.36-24,H*.5-10,48,20)})
  // Prussian war flag: white with the eagle, a black cross at the hoist
  const eagle=colour=>{fill(white,0,0,W,H);const x=W*.5,y=H/2;c.fillStyle=colour;c.beginPath();for(const [u,v] of [[0,-40],[9,-30],[7,-16],[16,-26],[40,-32],[46,-12],[36,10],[22,12],[12,12],[20,30],[7,24],[0,44],[-7,24],[-20,30],[-12,12],[-22,12],[-36,10],[-46,-12],[-40,-32],[-16,-26],[-7,-16],[-9,-30]])c.lineTo(x+u*1.25,y+v*1.25);c.fill()}
  cell(27,()=>{eagle('#111')
    for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){c.beginPath();for(const [u,v] of [[-4,0],[-10,-24],[10,-24],[4,0]])c.lineTo(36+u*b-v*a,34+u*a+v*b);c.fill()}})
  // Electoral Brandenburg: the red eagle on white
  cell(41,()=>eagle(red))
  // Kingdom of Italy, 1861: tricolour with the shield of Savoy
  cell(28,()=>{fill('#2c7a45',0,0,W/3,H);fill(white,W/3,0,W/3,H);fill(red,W*2/3,0,W/3+1,H);shield('#1c3f8f',W/2,H/2,62,76);shield(red,W/2,H/2,52,66);fill(white,W/2-7,H/2-33,14,64);fill(white,W/2-26,H/2-12,52,14)})
  // War ensign of the Kriegsmarine, 7 November 1935 to 1945, as it was, in the form of 1938. Only for ships that flew it, see docs/ships.md.
  cell(29,()=>{fill(red,0,0,W,H);const x=W*.42,y=H/2,black='#111',disc=(r,colour)=>{c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    disc(45,white);disc(42.5,black)
    for(const [w,colour] of [[15,white],[12.5,black],[10.5,white],[8,black]]){fill(colour,0,y-w,W,w*2);fill(colour,x-w,0,w*2,H);if(w===10.5)disc(40,white)}
    disc(38,white)
    c.fillStyle=black;c.beginPath();for(let k=0;k<4;k++)for(const [u,v] of [[-.5,-2.5],[2.5,-2.5],[2.5,-1.5],[.5,-1.5],[.5,-.5]]){const a=k*Math.PI/2+Math.PI/4,r=9.4;c.lineTo(x+r*(u*Math.cos(a)-v*Math.sin(a)),y+r*(u*Math.sin(a)+v*Math.cos(a)))}c.fill()
    // The Iron Cross in the canton
    for(const [grow,colour] of [[2.5,white],[0,black]]){c.fillStyle=colour;for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){c.beginPath();for(const [u,v] of [[-3-grow,0],[-9-grow,-22-grow],[9+grow,-22-grow],[3+grow,0]])c.lineTo((x-15)/2+u*b-v*a,(y-15)/2+u*a+v*b);c.fill()}}})
  // 48 stars, 1912 to 1959
  cell(30,()=>{fill(white,0,0,W,H);for(let k=0;k<13;k+=2)fill(red,0,k*H/13,W,H/13+.5);const w=W*.42,h=H*7/13;fill(blue,0,0,w,h);c.fillStyle=white
    for(let k=0;k<48;k++){const x=w*(k%8+.5)/8,y=h*(Math.floor(k/8)+.5)/6;c.beginPath();for(let q=0;q<10;q++){const a=q*Math.PI/5-Math.PI/2,r=q%2?2:5;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}})
  // Sweden, and the tricolour of Schleswig-Holstein of 1848
  cell(31,()=>{fill('#1d4f91',0,0,W,H);fill('#e3b21f',W*.3,0,30,H);fill('#e3b21f',0,H/2-15,W,30)})
  cell(39,()=>{fill('#1c3f8f',0,0,W,H/3);fill(white,0,H/3,W,H/3);fill(red,0,H*2/3,W,H/3+1)})
  // Greek warships: nine stripes and a white cross, without the crown of the kingdom
  cell(40,()=>{fill('#2a5fa8',0,0,W,H);for(let k=1;k<9;k+=2)fill(white,0,k*H/9,W,H/9);const h=H*5/9;fill('#2a5fa8',0,0,h,h);fill(white,h*.4,0,h*.2,h);fill(white,0,h*.4,h,h*.2)})
  // Flags of the galley battles and of 1588, simplified. The lion of Venice, 1571
  const shape=(colour,points)=>{c.fillStyle=colour;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.fill()}
  cell(32,()=>{fill('#8f1420',0,0,W,H);const g='#d9a521';for(const y of [0,H-14])fill(g,0,y,W,14)
    shape(g,[[70,120],[84,82],[72,60],[86,40],[108,42],[116,62],[150,72],[178,70],[190,120],[176,120],[168,96],[122,96],[112,122],[98,122],[100,92],[86,122]])
    shape('#e9c55a',[[112,64],[126,24],[182,16],[168,30],[176,38],[158,46],[164,54],[140,66]]);c.fillStyle='#8f1420';c.beginPath();c.arc(90,52,3,0,7);c.fill();fill(white,48,96,26,26);fill('#13255c',52,100,18,3);fill('#13255c',52,107,18,3)})
  // The ragged cross of Burgundy, flown by the ships of Spain
  cell(33,()=>{fill(white,0,0,W,H);for(const [a,b] of [[1,1],[-1,1]]){const at=k=>[W/2+a*(k-.5)*W*.86,H/2+b*(k-.5)*H*.86];line(red,17,...at(0),...at(1));for(let k=1;k<8;k++){const [x,y]=at(k/8);line(red,9,x-b*13,y-a*13-7,x+b*13,y+a*13+7)}}})
  // The Pope's galleys: gold and white with the crossed keys
  cell(34,()=>{fill('#d9a521',0,0,W/2,H);fill(white,W/2,0,W/2,H);for(const [a,colour] of [[1,'#8f1420'],[-1,'#6d5a1c']]){const x=k=>W/2+a*k,y=k=>H/2+k;line(colour,11,x(-42),y(46),x(38),y(-42));c.fillStyle=colour;c.beginPath();c.arc(x(-46),y(50),15,0,7);c.fill();line(colour,10,x(38),y(-42),x(54),y(-24));line(colour,10,x(22),y(-24),x(38),y(-6))}})
  // Ottoman galleys, after the banners taken at Lepanto: red, green edge, crescents
  cell(35,()=>{fill('#a3141d',0,0,W,H);fill('#1d6b3f',0,0,W,22);fill('#1d6b3f',0,H-22,W,22);for(const [x,q] of [[62,1],[128,-1],[194,1]]){c.fillStyle='#e2c463';c.beginPath();c.arc(x,H/2,25,0,7);c.fill();c.fillStyle='#a3141d';c.beginPath();c.arc(x+9*q,H/2,20,0,7);c.fill()}})
  // Order of St John: white cross on red
  cell(36,()=>{fill('#a9121c',0,0,W,H);fill(white,W/2-17,0,34,H);fill(white,0,H/2-17,W,34)})
  // Korean commander's flag of 1597: a yellow field with a red border and the character for commander
  cell(37,()=>{fill('#b3281e',0,0,W,H);fill('#d8b13a',16,16,W-32,H-32);const k='#1a1512',x=W/2,y=H/2;line(k,8,x-30,y-44,x-30,y+44);line(k,8,x-30,y-10,x-46,y+4);line(k,8,x-4,y-36,x+34,y-36);line(k,8,x+30,y-36,x+4,y-8);line(k,8,x-12,y+6,x+42,y+6);line(k,8,x+24,y-8,x+24,y+42);line(k,8,x+24,y+42,x+10,y+36);line(k,8,x+2,y+18,x+10,y+28)})
  // Japanese ships of 1597: white with a black disc on waves, a general form of a clan's badge
  cell(38,()=>{fill(white,0,0,W,H);c.fillStyle='#17130f';c.beginPath();c.arc(W/2,H/2-12,42,0,7);c.fill();for(const y of [H-34,H-18])fill('#17130f',0,y,W,8);fill('#17130f',0,0,16,H)})
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}
/** The number of a flag that streams towards x, z whatever the wind: its cell, and in the fraction the direction. */
export const streaming=(cell,x,z)=>cell+.02+.45*(((Math.atan2(z,x)/Math.PI/2)%1+1)%1)
export function flagLocker(scene,light,most){
  const g=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(1,1,14,5)
  for(const k of ['position','uv'])g.setAttribute(k,plane.attributes[k])
  g.setIndex(plane.index)
  const at=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage),what=new T.InstancedBufferAttribute(new Float32Array(most*2),2).setUsage(T.DynamicDrawUsage)
  g.setAttribute('iAt',at);g.setAttribute('iWhat',what)
  const sheet=flagSheet()
  const mesh=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.uniforms,uSheet:{value:sheet}},
    vertexShader:`
attribute vec4 iAt;attribute vec2 iWhat;varying vec2 vUv2;varying vec3 vWorld,vN;varying float vCell;
${common}
void main(){
  float u=position.x+.5,s=iAt.w,blow=clamp(.55+uSwell*.22,0.,1.);
  // The fraction of the cell holds a direction of its own, see streaming(); without one the flag follows the wind.
  float own=fract(iWhat.x+.001),turn=(own-.021)/.45*6.283185;
  vec2 dir=own>.01?vec2(cos(turn),sin(turn)):uWind,side=vec2(-dir.y,dir.x);
  float w=u*7.-uTime*(4.+uSwell)+iWhat.y;
  float sway=sin(w)*.13*u*s,sway2=cos(w)*.9*u;
  vec3 p=iAt.xyz+vec3(dir.x,0.,dir.y)*u*s*1.5*mix(.8,1.,blow)+vec3(side.x,0.,side.y)*sway;
  p.y+=(position.y-.5)*s-u*u*s*.55*(1.-blow);
  vN=normalize(vec3(side.x,0.,side.y)-vec3(dir.x,0.,dir.y)*sway2*.35);
  vUv2=uv;vCell=iWhat.x;vWorld=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,
    fragmentShader:`
varying vec2 vUv2;varying vec3 vWorld,vN;varying float vCell;uniform sampler2D uSheet;
${common}
void main(){
  // The number arrives a little off on some devices.
  float which=floor(vCell+.5);
  vec2 cell=vec2(mod(which,3.),floor(which/3.));
  vec3 c=texture2D(uSheet,vec2((cell.x+mix(.01,.99,vUv2.x))/3.,1.-(cell.y+mix(.01,.985,1.-vUv2.y))/14.)).rgb;
  float d=dot(normalize(vN),uSun);
  c*=uSunColour*(.16+.3*abs(d))+uHorizon*.45+uZenith*.2;
  gl_FragColor=vec4(inHaze(c,vWorld),1.);
  ${finish}
}`}))
  mesh.frustumCulled=false
  scene.add(mesh)
  let n=0
  return {begin(){n=0},add([x,y,z],size,cell,seed){if(n<most){at.setXYZW(n,x,y,z,size);what.setXY(n++,cell,seed)}},end(){g.instanceCount=n;at.needsUpdate=what.needsUpdate=true},dispose(){g.dispose();mesh.material.dispose();sheet.dispose()}}
}

// Foam and dark water around the hulls, drawn from above into a small picture that the sea reads.
function wakes(light,most,size){
  const target=new T.WebGLRenderTarget(size,size,{depthBuffer:false}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3])
  const at=new T.InstancedBufferAttribute(new Float32Array(most*4),4),form=new T.InstancedBufferAttribute(new Float32Array(most*4),4)
  g.setAttribute('iAt',at);g.setAttribute('iForm',form)
  const uniforms={uMarks:{value:target.texture},uMarksAt:{value:new T.Vector4(0,0,1/1000,0)}}
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{uMarksAt:uniforms.uMarksAt},transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    vertexShader:`attribute vec4 iAt,iForm;uniform vec4 uMarksAt;varying vec2 vAt;varying vec4 vForm;
void main(){
  vec2 q=position.xy*vec2(iForm.x*2.1,iForm.y*3.);q.x-=iForm.x*1.1;
  vAt=q;vForm=iForm;
  vec2 f=iAt.zw,p=iAt.xy+f*q.x+vec2(-f.y,f.x)*q.y;
  gl_Position=vec4((p-uMarksAt.xy)*uMarksAt.z*2.,0.,1.);
}`,
    fragmentShader:`varying vec2 vAt;varying vec4 vForm;uniform vec4 uMarksAt;
void main(){
  float L=vForm.x*.5,B=vForm.y*.5;
  vec2 e=vec2(vAt.x/L,vAt.y/B);
  float hull=length(vec2(pow(abs(e.x),1.6),e.y));
  float ring=smoothstep(1.55,1.02,hull)*smoothstep(.6,1.,hull)*(.35+.5*mod(vForm.w,2.));
  float back=-(vAt.x+L);
  float tail=back>-4.?exp(-back/(L*2.4))*smoothstep(B*(.75+back/L*.35),0.,abs(vAt.y))*smoothstep(-4.,3.,back)*max(vForm.z,0.):0.;
  float bow=smoothstep(3.2,0.,abs(abs(vAt.y)-max(0.,(L-vAt.x)*.24+1.)))*smoothstep(L*1.15,L*.8,vAt.x)*smoothstep(-L*1.4,L*.6,vAt.x)*abs(vForm.z);
  float dark=smoothstep(2.3,.7,hull)*.85;
  // Room inside the hull that the sea leaves out, on ships that float.
  float s=e.x*.5,wide=B*(s>.24?sqrt(max(0.,1.-pow((s-.24)/.26,2.1))):1.-.6*pow(max(0.,(-.2-s)/.3),1.6));
  // The edge runs over two points of the picture, so that the sea can cut it off without steps.
  float dry=step(1.5,vForm.w)*clamp(.5+min((.98-abs(e.x))*L,wide*.94-.1-abs(vAt.y))*uMarksAt.z*${(size/2).toFixed(1)},0.,1.);
  gl_FragColor=vec4(max(ring,max(tail,bow*.8)),dark,dry,1.);
}`}))
  mesh.frustumCulled=false
  scene.add(mesh)
  let n=0
  return {uniforms,scene,
    /** The picture moves in whole points, or the foam would shimmer. */
    begin(x,z,extent){n=0;const one=extent/size;uniforms.uMarksAt.value.set(Math.round(x/one)*one,Math.round(z/one)*one,1/extent,0)},
    /** speed: how strong wake and bow wave are; below zero without the straight wake, for ships that leave a trail. */
    add(x,z,h,L,B,speed,rough){at.setXYZW(n,x,z,Math.sin(h*rad),-Math.cos(h*rad));form.setXYZW(n++,L,B,speed,rough)},
    end(renderer){g.instanceCount=n;at.needsUpdate=form.needsUpdate=true;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null)},
    dispose(){target.dispose();g.dispose();mesh.material.dispose()}}
}

function rainfall(scene,light){
  const n=2600,pos=new Float32Array(n*6),end=new Float32Array(n*2)
  for(let i=0;i<n;i++){const p=[Math.random(),Math.random(),Math.random()];pos.set([...p,...p],i*6);end[i*2+1]=1}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aEnd',new T.BufferAttribute(end,1))
  const strength={value:0}
  const mesh=new T.LineSegments(g,new T.ShaderMaterial({uniforms:{...light.uniforms,uRain:strength},transparent:true,depthWrite:false,
    vertexShader:`attribute float aEnd;uniform vec3 uEye;uniform float uTime;uniform vec2 uWind;varying float vA;
void main(){vec3 v=vec3(uWind.x*9.,-17.,uWind.y*9.),box=vec3(46.,34.,46.);vec3 p=position*box+v*uTime;p=mod(p-uEye+box*.5,box)-box*.5+uEye;vA=smoothstep(23.,6.,length(p-uEye));p+=v*aEnd*.032;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float uRain;varying float vA;void main(){gl_FragColor=vec4(vec3(.62,.68,.72),.42*uRain*vA);}'}))
  mesh.frustumCulled=false
  scene.add(mesh)
  return {set(v){strength.value=v;mesh.visible=v>.02},dispose(){g.dispose();mesh.material.dispose()}}
}

// Beams of searchlights: a cone from the lamp to the ship it has found.
function searchlights(scene,light){
  const g=new T.CylinderGeometry(1,.06,1,24,1,true).translate(0,.5,0).rotateX(Math.PI/2),made=[]
  const material=new T.ShaderMaterial({uniforms:{...light.uniforms,uStrength:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying float vK;varying vec3 vN,vV;void main(){vK=position.z;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float uStrength;varying float vK;varying vec3 vN,vV;void main(){gl_FragColor=vec4(vec3(.8,.88,1.)*pow(abs(dot(vN,vV)),2.)*mix(.5,.13,vK)*uStrength,1.);}'})
  let n=0
  return {begin(){n=0},add(from,to,strength){
    const mesh=made[n]||(made[n]=new T.Mesh(g,material)),far=Math.hypot(...to.map((v,i)=>v-from[i]))
    if(!mesh.parent){mesh.frustumCulled=false;mesh.renderOrder=6;scene.add(mesh)}
    n++;mesh.position.set(...from);mesh.lookAt(...to);mesh.scale.set(far*.045,far*.045,far);material.uniforms.uStrength.value=strength
  },end(){made.forEach((m,i)=>{m.visible=i<n})},dispose(){g.dispose();material.dispose()}}
}

// Signal lanterns at night.
function lanterns(scene,light,most){
  const g=new T.BufferGeometry(),at=new T.BufferAttribute(new Float32Array(most*16),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',at)
  const mesh=new T.Points(g,new T.ShaderMaterial({uniforms:light.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying float vA;void main(){vec4 p=viewMatrix*vec4(position.xyz,1.);vA=1.;gl_Position=projectionMatrix*p;gl_PointSize=clamp(900./-p.z,2.5,26.);}',
    fragmentShader:'varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.34)*pow(max(0.,1.-r),2.)*1.6,1.);}'}))
  mesh.frustumCulled=false;mesh.renderOrder=6
  scene.add(mesh)
  let n=0
  return {begin(){n=0},add(p,strength){if(n<most*4)at.setXYZW(n++,...p,strength)},end(){g.setDrawRange(0,n);mesh.visible=n>0;at.needsUpdate=true},dispose(){g.dispose();mesh.material.dispose()}}
}

/**
 * @param host element that gets the canvas
 * @param options data of the battle, fleet from fleetOf(), time() in phases, playing(), changed() after a new picture, boom(distance, whether something blows up, {cal,gun,bores,count,over} of the guns) and engine(place, id, drive, metres, pan, tune) for sound
 */
export function seaView(host,{data,year,fleet,time,playing,changed,free,boom,engine}){
  const {sea,units,barrages}=data,{ships}=sea,scenes=sea.scenes,metres=scenes?1:sea.metres,height=scenes?1200:data.plan.height
  const phone=matchMedia('(pointer:coarse)').matches||innerWidth<700,still=matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer=new T.WebGLRenderer({antialias:!phone||devicePixelRatio<2.5,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  renderer.setClearColor(0,0)
  const canvas=renderer.domElement
  host.prepend(canvas)
  const scene=new T.Scene(),light=seaLight(sea),u=light.uniforms
  const marks=wakes(light,ships.length,phone?512:1024),trails=wakeTrails(marks.scene,marks.uniforms.uMarksAt,phone?12:32),shoals=shoalsOf(sea.shoals,metres,height),coast=seaLand(scene,light,sea,ships,units,{metres,height})
  // Ships and coast stand on their heads in the water. The picture is less than half as wide and high, and small devices do without.
  const mirror=!phone&&{uMirror:{value:null},uMirrorAt:{value:new T.Vector3(1,1,0)}},mirrored=mirror&&new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType}),mirrorCamera=mirror&&new T.PerspectiveCamera()
  if(mirror){mirror.uMirror.value=mirrored.texture;mirrorCamera.matrixAutoUpdate=mirrorCamera.matrixWorldAutoUpdate=false}
  const water=new T.Mesh(seaMesh(phone?110:170,phone?120:200),seaMaterial(light,marks.uniforms,shoals,mirror||undefined,phone))
  const dome=new T.Mesh(new T.SphereGeometry(1,32,20),skyMaterial(light,phone))
  water.frustumCulled=dome.frustumCulled=false
  dome.renderOrder=3;water.renderOrder=2
  scene.add(water,dome)
  const yard=shipYard(scene,light,ships.length),flags=flagLocker(scene,light,ships.length*4),smoke=seaSmoke(scene,light,(phone?900:2400)*(sea.scenes?2.5:1)),rain=rainfall(scene,light)
  const oared=ships.map(s=>isOared(s.kind)),arms=ships.map(s=>armsOf(s.kind)),arrows=arms.some(a=>a==='arrows'||a==='shot')&&seaArrows(scene,light,phone?1500:4000)
  const metal=ships.map(s=>isSteel(s.kind)),steel=metal.some(Boolean)&&steelYard(scene,light,sea.planes?Math.max(ships.length,40):ships.length,yard.view,yard.shadowView),beams=steel&&searchlights(scene,light)
  const parts=ships.map((s,i)=>metal[i]?steelPoints(s.kind):pointsOf(formOf(s)))
  const batteries=fleetBatteries(data,year,typeof __NAVAL__==='undefined'?undefined:__NAVAL__)
  function report(i,far,count,over){
    const {cal,gun}=batteries[i]
    // Sample all decks even when only a few shots can be heard.
    boom?.(far,false,{cal,gun:gun&&(k=>gun(k/Math.max(1,count-1))),count,over})
  }
  // Aircraft, in battles that play in scenes
  const air=sea.planes&&airWing(sea.planes,{points:code=>parts[fleet.index[code]],seconds:k=>scenes[k][2]*60,place:(code,t)=>{const at=fleet.at(t)[fleet.index[code]];if(!at)return null;const [x,z]=world(at.x,at.y);return {x,z,h:at.h}}})
  // What the fleets fly, and what happens when: phases, or never.
  const {approach=[0,0],flight=[99,99],gale:storming=99,ensigns=['white','french','spanish'],jack='jack',nations=[0,1,2],flags:own={},banners={},sailing={},founder=.32}=sea
  const lights=lanterns(scene,light,ships.length)
  const birds=(sea.land||sea.ground)&&gulls(scene,light,phone?9:16)
  // Shadows of the ships near the point in view
  const cast=new T.WebGLRenderTarget(phone?1024:2048,phone?1024:2048)
  cast.depthTexture=new T.DepthTexture(cast.width,cast.height)
  const castScene=new T.Scene(),castCamera=new T.OrthographicCamera(-150,150,150,-150,1,900),toMap=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
  u.uShadow.value=cast.depthTexture

  const camera=new T.PerspectiveCamera(36,1,1,40000),controls=new OrbitControls(camera,canvas)
  controls.maxPolarAngle=1.545
  controls.minPolarAngle=.05
  controls.minDistance=28
  controls.maxDistance=scenes?12000:8500
  controls.enableDamping=!still
  controls.screenSpacePanning=false
  dragMoves(controls,false)

  // How much each ship has suffered: shots received, up to 1.
  const hits=ships.map((_,i)=>barrages.filter(b=>b[3]===units[i]).map(([from,to])=>[from,to]))
  const battleFrom=ships.map((_,i)=>Math.min(...barrages.filter(b=>b[2]===units[i]||b[3]===units[i]).map(b=>b[0])))
  const harm=(i,t)=>clamp(hits[i].reduce((sum,[a,b])=>sum+Math.max(0,Math.min(t,b)-a),0)*.11)
  const number=new Map(units.map((unit,i)=>[unit,i]))
  const guns=barrages.map(([from,to,a,b],i)=>({from,to,a:number.get(a),b:number.get(b),period:4+i*2.37%3.5,shift:i*3.71%7}))

  const q=new T.Quaternion(),yaw=new T.Quaternion(),tilt=new T.Quaternion(),euler=new T.Euler(),v=new T.Vector3(),frustum=new T.Frustum(),both=new T.Matrix4(),sphere=new T.Sphere()
  let w=0,h=0,clock=100,last=0,frame=0,lastT=-1,seen,state=[],mode={follow:true},goal,lead,placed=false,slow=0,weak=false,ratio=Math.min(2,devicePixelRatio),moved=true,view=''

  // `winds` holds [phase, bearing] where the wind goes round. Sails follow it, waves and smoke keep the bearing of `wind`.
  const windAt=t=>{
    const all=sea.winds
    if(!all)return sea.wind
    const next=all.find(([at])=>at>t),was=all.findLast(([at])=>at<=t)??all[0]
    return next?was[1]+((next[1]-was[1])%360+540)%360*((t-was[0])/(next[0]-was[0]))-180*((t-was[0])/(next[0]-was[0])):was[1]
  }

  const world=(x,y)=>[(x-600)*metres,(y-height/2)*metres]
  const wood=wreckage(scene,light,wrecks())
  // Where ships lost masts, blew up or went down, wreckage floats. In scenes it stays in its own.
  function wrecks(){
    const sites=[],add=(i,at,many,wide,over)=>{const p=fleet.at(at-.002)[i];if(p&&many){const [x,z]=world(p.x,p.y);sites.push({at,x,z,many,wide,over,steel:metal[i],until:scenes?Math.floor(at)+1:undefined})}}
    ships.forEach((ship,i)=>{
      const {length:L,beam:B}=parts[i],few=phone?.5:1
      if(ship.blast)add(i,ship.blast+.03,Math.round((metal[i]?26:54)*few),L*.75,.05)
      else if(ship.sinking)add(i,mix(ship.sinking[0],ship.sinking[1],.7),Math.round(L*.35*few),L*.4,Math.max(.02,(ship.sinking[1]-ship.sinking[0])*.4))
      if(!metal[i])for(const m of ['f','m','z','ft','mt','zt'])if(ship.masts?.[m]>0)add(i,ship.masts[m]+.09,Math.round((m[1]?3:7)*few),L*.35+B,.3)
    })
    return sites
  }
  function shipState(i,t,size){
    const at=seen[i]
    if(!at)return null
    const ship=ships[i],p=parts[i],[x,z]=world(at.x,at.y),s=Math.sin(at.h*rad),c=Math.cos(at.h*rad),L=p.length*.36,B=p.beam*.45
    const wave=ship.kind==='fort'?()=>0:(f,r)=>swellAt(light.set,size,x+s*f+c*r,z-c*f+s*r,u.uTime.value)
    const bow=wave(L,0),aft=wave(-L,0),right=wave(0,B),left=wave(0,-B)
    const sink=ship.sinking?ease((t-ship.sinking[0])/(ship.sinking[1]-ship.sinking[0])):0,[,,over=0,down=0]=ship.sinking||[],lost=over||down?clamp((t-ship.sinking[0])/(ship.sinking[1]-ship.sinking[0])):0
    // Wind on the sails: how far the yards are braced round and how well the sails fill.
    const from=((windAt(t)-at.h)%360+540)%360-180,side=clamp(from/14,-1,1)*clamp((180-Math.abs(from))/14),brace=clamp((180-Math.abs(from))*.5,0,40)*clamp(from/14,-1,1)
    const full=clamp(Math.cos((from+180+brace)*rad)*1.25,-.25,1)
    // A turning ship leans outwards.
    const before=fleet.at(Math.max(0,t-.01))[i],lean=ship.kind==='fort'?0:clamp((((at.h-(before??at).h)%360+540)%360-180)*.012,-.05,.05)
    const lee=-side,roll=(Math.atan2(right-left,2*B)*.75)+lee*.02*(1+size*.4)-lean+(lost?over*rad*ease(lost*1.5):sink*.2)
    const pitch=Math.atan2(bow-aft,2*L)*.85+(lost?down*rad*ease(lost*1.3):sink*.05)
    const y=(bow+aft+right+left)/4*.85-(lost?ease((lost-.3)/.7)*(p.deck+p.beam*.7+p.length*.5*Math.abs(Math.sin(down*rad))):sink*(ship.sinking?.[4]??(p.ancient?2.6:5)))
    // Model: bow +x, starboard +z.
    yaw.setFromAxisAngle(v.set(0,1,0),(90-at.h)*rad)
    tilt.setFromEuler(euler.set(roll,0,pitch,'YZX'))
    return {i,x,z,y,h:at.h,afloat:!sink&&!p.low,q:yaw.clone().multiply(tilt),brace,full,lee}
  }
  // Sails and wake follow the way a ship makes, where a battle has ships at anchor.
  const way=(i,t)=>sea.anchored?ease(fleet.speed(i,t)/90):1
  const local=(s,[x,y,z=0])=>{v.set(x,y,z).applyQuaternion(s.q);return [v.x+s.x,v.y+s.y,v.z+s.z]}
  const fall=(ship,m,t)=>{
    if(ship.hulk)return ship.wreck?2:3
    if(ship.bare&&m[1]==='t')return 2
    const at=ship.masts[m]
    if(at===undefined||t<at)return 0
    // Falls, trails alongside for a while and is then cut away.
    return Math.min(1,(t-at)/.09)+clamp((t-at-.5)/.3)
  }

  // Gunfire. In the dark the last flashes light up the smoke, the sails and the water.
  const shine=[]
  const lightUp=(x,z,when,strength,wide)=>{shine.push([x,z,when,strength,wide]);if(shine.length>24)shine.shift()}
  function splinters(s,dx,dz,when,many){
    const p=parts[s.i],side=dx*Math.cos(s.h*rad)+dz*Math.sin(s.h*rad)>0?-1:1
    for(let k=0;k<many;k++){
      const at=local(s,[(Math.random()-.5)*p.length*.7,p.deck*(.5+Math.random()*.6),side*p.beam*.48])
      for(let j=0;j<4;j++)smoke.puff(chip,at,[(Math.random()-.5)*9-dx*5,2+Math.random()*8,(Math.random()-.5)*9-dz*5],when+k*.13,1.6,.14+Math.random()*.2,.1+Math.random()*.2)
      smoke.puff(puff.dark,at,[-dx*3,1,-dz*3],when+k*.13,2.4,.5,3.2)
    }
  }
  function broadside(g,when,t,eye,sound){
    const a=state[g.a],b=state[g.b]
    if(!a||!b)return
    const p=parts[g.a],dx=b.x-a.x,dz=b.z-a.z,gap=Math.hypot(dx,dz)
    if(arms[g.a]!=='side'){missiles(g,a,b,gap,when,eye,sound);if(arms[g.a]!=='all')return}
    const s=Math.sin(a.h*rad),c=Math.cos(a.h*rad),side=dx*c+dz*s>0?1:-1,ahead=(dx*s-dz*c)/gap
    const far=Math.hypot(a.x-eye.x,a.z-eye.z),n=far>2600?2:far>1100?4:phone?6:10,grow=far>1100?1.6:1
    const worn=1-.5*harm(g.a,t),count=Math.max(1,Math.round(n*worn))
    for(let k=0;k<count;k++){
      const f=(k+.5)/count,deck=p.ports[k%p.ports.length],x=(.36-.78*f)*p.length,out=local(a,[x,deck,side*p.beam*.5])
      const late=when+f*1.5+Math.random()*.25,skew=clamp(ahead,-.5,.5)*side
      const go=[c*side+s*skew,0,s*side-c*skew].map(q=>q*(9+Math.random()*6)*Math.min(1,gap/30))
      go[1]=.6+Math.random()
      if(far<1800)smoke.puff(puff.flash,out,go.map(q=>q*.6),late,.24,1.2,5*grow)
      if(k%3===0)lightUp(out[0],out[2],late,.8,38)
      smoke.puff(puff.smoke+glow(.4),out,go,late,28+Math.random()*24,1.3*grow,(12+Math.random()*13)*grow)
    }
    if(gap>70&&far<1500)for(let k=0;k<3;k++){
      const off=(Math.random()-.5)*60,over=(Math.random()-.4)*50,q=[b.x+dx/gap*over-dz/gap*off,.3,b.z+dz/gap*over+dx/gap*off],late=when+.9+Math.random()*1.4
      for(let j=0;j<4;j++)smoke.puff(puff.splash,q,[Math.random()-.5,6+j*2.3+Math.random()*1.5,Math.random()-.5],late,2.2,.8,2.5-j*.35)
    }
    if(gap<260&&far<650)splinters(b,dx/gap,dz/gap,when+.35+gap/300,phone?2:4)
    if(sound)report(g.a,far,Math.min(4,count),1.6)
  }
  // Ships of oars: arrows and javelins, fire pots where the battle has them, arquebuses, or the guns over the bow of a galley.
  function missiles(g,a,b,gap,when,eye,sound){
    const p=parts[g.a],q=parts[g.b],far=Math.hypot(a.x-eye.x,a.z-eye.z),kind=arms[g.a]
    if(far>2600)return
    if(kind==='bow'||kind==='all'){
      const count=far>1000?2:4,ahead=[Math.sin(a.h*rad),0,-Math.cos(a.h*rad)]
      if(((b.x-a.x)*ahead[0]+(b.z-a.z)*ahead[2])/gap>.35){
        for(let k=0;k<count;k++){
          const out=local(a,[p.bow[0]+1,p.bow[1],(k-(count-1)/2)*.8]),late=when+k*.12
          smoke.puff(puff.flash,out,ahead.map(v=>v*7),late,.2,.7,3.2);smoke.puff(puff.smoke,out,ahead.map(v=>v*(13+Math.random()*7)),late,16+Math.random()*12,1.4,9+Math.random()*8)
        }
        if(gap>60)for(let j=0;j<4;j++)smoke.puff(puff.splash,[b.x+(Math.random()-.5)*30,.3,b.z+(Math.random()-.5)*30],[0,8+j*2.5,0],when+1.1,2.2,.5,1.6-j*.3)
        if(sound)report(g.a,far,Math.min(3,count),count*.12)
        if(kind==='bow'&&gap>90)return
      }else if(kind==='all')return
    }
    if(gap>170)return
    if(sound&&kind!=='arrows'&&far<900)boom?.(far,false,{muskets:true})
    const many=(far>900?5:phone?9:18),fire=sea.fireArrows&&when/7%1<.5
    for(let k=0;k<many;k++){
      const from=local(a,[(Math.random()-.5)*p.length*.75,p.deck+1.5,(Math.random()-.5)*p.beam*.6]),to=local(b,[(Math.random()-.5)*q.length*.95,q.deck+.4,(Math.random()-.5)*q.beam*1.6]),late=when+Math.random()*1.6
      if(kind==='arrows')arrows.shoot(from,to,late,.5+gap*(.012+Math.random()*.008))
      if(kind==='arrows'&&fire&&k%5===0){const flight=1+gap*.014,go=[(to[0]-from[0])/flight,(to[1]-from[1])/flight+4.9*flight,(to[2]-from[2])/flight];smoke.puff(puff.ember,from,go,late,flight*1.1,.45,.5)}
      // Muskets: a small flash and a thread of smoke
      if(kind!=='arrows'&&k%2===0){const go=[(b.x-a.x)/gap*4,.6,(b.z-a.z)/gap*4];if(far<700)smoke.puff(puff.flash,from,go,late,.12,.2,.7);smoke.puff(puff.smoke,from,go,late,7+Math.random()*6,.4,3+Math.random()*2.5)}
      if(kind==='shot'&&k%3===0&&arrows)arrows.shoot(from,to,late,.5+gap*.014)
    }
  }
  // A ram strikes home: spray and splinters where two ships of oars meet.
  function impact(t,from,to){
    for(const [at,until,x,y] of sea.grapples){
      if(t<at||t>Math.min(until,at+.1))continue
      const a=state[fleet.index[x]],b=state[fleet.index[y]]
      if(!a||!b||!parts[a.i].oars)continue
      const s=Math.sin(a.h*rad),c=Math.cos(a.h*rad),k=parts[a.i].length*.55*((b.x-a.x)*s-(b.z-a.z)*c>0?1:-1)
      for(let n=Math.floor(from*4)+1;n<=Math.floor(to*4);n++)for(let j=0;j<5;j++)smoke.puff(puff.splash,[a.x+s*k+(Math.random()-.5)*5,.4,a.z-c*k+(Math.random()-.5)*5],[(Math.random()-.5)*5,4+Math.random()*6,(Math.random()-.5)*5],n/4,1.8,.5,1.5)
    }
  }
  // How hard a ship rows, from -1 astern to 1, and how much sail she carries.
  function effort(i,t){
    const ship=ships[i],s=state[i]
    if(ship.sinking&&t>ship.sinking[0]||ship.struck!==undefined&&t>ship.struck)return 0
    const a=fleet.at(Math.max(0,t-.02))[i],b=seen[i],dx=(b.x-a.x)*metres,dy=(b.y-a.y)*metres,ahead=dx*Math.sin(s.h*rad)-dy*Math.cos(s.h*rad)
    const held=sea.grapples.some(([from,to,x,y])=>t>from&&t<to&&(fleet.index[x]===i||fleet.index[y]===i))
    return clamp(ahead/1.6,-1,1)*(held?.25:1)
  }
  function canvasUp(i,t){
    const spans=sailing[ships[i].code]??sailing[ships[i].army]
    if(!spans)return parts[i].sails?.85:0
    return Math.max(0,...spans.map(([from,to,most=1])=>most*ease((t-from)/.12)*ease((to-t)/.12)))
  }
  // Turrets follow the target slowly. Which ship each one fires at, or is about to.
  const trained=ships.map(()=>({aim:0,k:0}))
  function train(i,t,dt,jumped){
    const s=state[i],now=trained[i]
    if(!s)return now
    let foe
    for(const g of guns)if(g.a===i&&t>g.from-.12&&t<g.to+.03&&state[g.b]&&(!foe||t<g.to))foe=state[g.b]
    if(foe){
      const a=Math.atan2(foe.x-s.x,s.z-foe.z)-s.h*rad,want=now.k<.02?a:now.aim+Math.atan2(Math.sin(a-now.aim),Math.cos(a-now.aim))
      now.aim=jumped?a:mix(now.aim,want,1-Math.exp(-dt*1.6))
    }
    now.k=jumped?+!!foe:mix(now.k,+!!foe,1-Math.exp(-dt*1.2))
    return now
  }
  const reachOf=(gun,aim)=>Math.abs(Math.atan2(Math.sin(aim-gun.dir),Math.cos(aim-gun.dir)))<gun.reach
  // A salvo: one gun of every turret that bears, then the shells raise columns of water round the target.
  function salvo(g,when,t,eye,sound){
    const a=state[g.a],b=state[g.b]
    if(!a||!b||clock-when>16)return
    const p=parts[g.a],q=parts[g.b],dx=b.x-a.x,dz=b.z-a.z,gap=Math.hypot(dx,dz)||1,aim=Math.atan2(dx,-dz)-a.h*rad,far=Math.hypot(a.x-eye.x,a.z-eye.z),near=Math.hypot(b.x-eye.x,b.z-eye.z)
    const go=[dx/gap,.12,dz/gap],bearing=p.guns.filter(gun=>reachOf(gun,aim)),big=bearing[0]?.size??1
    bearing.slice(0,phone?3:6).forEach((gun,k)=>{
      const at=local(a,[gun.x+Math.cos(aim)*gun.out,gun.y+gun.out*.07,gun.z+Math.sin(aim)*gun.out]),late=when+k*.09
      if(far<7000)smoke.puff(puff.flash,at,go.map(n=>n*14),late,.34,4*big,26*big)
      if(k===0)lightUp(at[0]+go[0]*20,at[2]+go[2]*20,late,.9,110*big)
      for(let n=0;n<(far<1600&&!phone?3:1);n++)smoke.puff(puff.smoke+glow(.45),at.map((v,i)=>v+go[i]*n*7*big),go.map(v=>v*(46-9*n)*big),late+.03,9+Math.random()*7,5*big,(26+Math.random()*16)*big)
    })
    if(near<6500&&clock-when<7){
      const size=Math.max(.45,big),count=big>.7?4:2
      for(let k=0;k<count;k++){
        const over=(Math.random()-.45)*(130+q.length*.5),off=(Math.random()-.5)*q.length*.9,x=b.x+dx/gap*over+Math.sin(b.h*rad)*off,z=b.z+dz/gap*over-Math.cos(b.h*rad)*off,late=when+2.2+k*.12+Math.random()*.2
        for(let j=0;j<(phone?5:12);j++){const f=j/(phone?5:12);smoke.puff(puff.splash,[x+(Math.random()-.5)*3*size,1,z+(Math.random()-.5)*3*size],[(Math.random()-.5)*2,(7+f*24)*Math.sqrt(size),(Math.random()-.5)*2],late,4.2,4.4*size,(12.5-f*7)*size)}
        if(!phone)for(let j=0;j<4;j++){const a=j*1.57+k;smoke.puff(puff.splash,[x,1,z],[Math.cos(a)*7,7*Math.sqrt(size),Math.sin(a)*7],late+.05,1.9,1.5*size,5.5*size)}
      }
      if(Math.random()<.16){const at=local(b,[(Math.random()-.5)*q.length*.6,q.deck+2,(Math.random()-.5)*q.beam*.5]);smoke.puff(puff.flash,at,[0,6,0],when+2.3,.5,4,24*size);for(let j=0;j<8;j++)smoke.puff(j%2?chip:puff.ember,at,[(Math.random()-.5)*26,8+Math.random()*20,(Math.random()-.5)*26],when+2.3,2+Math.random()*1.5,.5*size,.4*size);for(let j=0;j<3;j++)smoke.puff(puff.dark+glow(.4),at,[go[0]*4,9+j*4,go[2]*4],when+2.35,7+Math.random()*4,4,20*size)}
    }
    if(sound&&bearing.length){
      const {at,gun}=batteries[g.a]
      if(gun)report(g.a,far*.6,Math.min(bearing.length,4),.35)
      else{
        const mounts=bearing.map(at).filter(Boolean).sort((a,b)=>b-a)
        if(!mounts.length)return
        // Keep the main and secondary batteries in the mix even when the salvo is capped at four reports.
        const last=mounts.length-1,bores=last<4?mounts:[0,1,2,3].map(k=>mounts[Math.round(k*last/3)])
        boom?.(far*.6,false,{cal:bores[0],bores,count:bores.length,over:.35})
      }
    }
  }
  // Smoke from the funnels: thick from coal, thin where sea.oil is set
  function steam(t,from,to,eye){
    ships.forEach((ship,i)=>{
      const s=state[i]
      if(!s||!parts[i].funnels)return
      const d=Math.hypot(s.x-eye.x,s.z-eye.z),going=way(i,t)
      if(d>(sea.oil?1500:4600)||going<.2)return
      // Puffs follow one another closely enough to make one trail, however fast the scene runs.
      const p=parts[i],fast=fleet.speed(i,t)/(sea.pace??24000)*1000,apart=(sea.oil?4.5:9)*(d<700?1:d<1300?1.7:d<2600?3.4:5.5)*(phone?2:1),often=clamp(fast/apart,1,d<1300?14:d<2600?5:2.5)
      const wide=d<1300?1:d<2600?1.5:2.2,shift=i*.37%1,aft=[-Math.sin(s.h*rad)*fast,Math.cos(s.h*rad)*fast]
      for(let k=Math.floor(from*often+shift)+1;k<=Math.floor(to*often+shift);k++){
        const f=p.funnels[k%p.funnels.length],small=p.small?.6:1
        // Smoke of the last seconds starts where the ship was then.
        const at=local(s,[f[0],f[1]+1,f[3]||0]),born=Math.min(to,(k-shift+Math.random()*.8)/often)
        at[0]+=aft[0]*(to-born);at[2]+=aft[1]*(to-born)
        smoke.puff(puff.dark,at,[0,5+Math.random()*2,0],born,(8+Math.random()*5)*(sea.oil?.42:1),f[2]*(sea.oil?.55+Math.random()*.3:.75)*wide,(18+Math.random()*9)*small*wide*(sea.oil?.42:1))
      }
    })
  }
  // Spray at the bow: in a seaway, and where a ship runs fast.
  function spray(t,from,to,eye){
    const rough=u.uSwell.value
    for(const s of state){
      if(!s||!s.afloat||ships[s.i].hulk)continue
      const d=Math.hypot(s.x-eye.x,s.z-eye.z),p=parts[s.i],real=fleet.speed(s.i,t)/(sea.pace??24000)*1000
      if(d>(phone?350:800)||p.oars||p.length<25||ships[s.i].kind==='fort')continue
      const force=clamp((metal[s.i]?.3:-.25)+rough*.5)*way(s.i,t)*(scenes?1:clamp(real/12))
      if(force<.12)continue
      const often=5+5*force,shift=s.i*.31%1,sin=Math.sin(s.h*rad),cos=Math.cos(s.h*rad),run=Math.min(real,14)
      for(let k=Math.floor(from*often+shift)+1;k<=Math.floor(to*often+shift);k++){
        // She throws up water when her bow comes down.
        const when=(k-shift)/often,dip=.5-.5*Math.sin(when*.9+s.i),high=force*(.35+.9*dip*rough)
        for(const side of [1,-1]){
          const at=local(s,[p.length*(.47-Math.random()*.07),0,side*p.beam*(.08+Math.random()*.12)]);at[1]=.6
          const out=(1.5+3.5*Math.random())*side,go=run*.75
          smoke.puff(puff.splash,at,[sin*go+cos*out,(2.2+Math.random()*3)*(.6+high),-cos*go+sin*out],when,1.1+Math.random()*.5,.4,(1.1+Math.random()*1.4+1.8*high)*clamp(p.length/110,.5,1.4))
        }
      }
    }
  }
  function burn(s,when,strength){
    const p=parts[s.i]
    // A fire ship burns to the mastheads.
    const tall=ships[s.i].kind==='fireship'
    const near=Math.hypot(s.x-camera.position.x,s.z-camera.position.z)<900,many=tall?7:near&&!phone?4:2
    for(let k=0;k<many;k++){
      const at=local(s,[(.42-Math.random()*(tall?.8:.6))*p.length,p.deck+Math.random()*(tall?p.height*.6:4),(Math.random()-.5)*p.beam*.6])
      smoke.puff(puff.fire,at,[0,2+Math.random()*3,0],when+k*.04,.8+Math.random(),1.4*strength,(tall?7:3+Math.random()*2.4)*strength)
    }
    if(near)smoke.puff(puff.ember,local(s,[(.4-Math.random()*.6)*p.length,p.deck+4,0]),[(Math.random()-.5)*5,9+Math.random()*9,(Math.random()-.5)*5],when,2+Math.random()*2,.22,.16)
    smoke.puff(puff.dark+glow(.45),local(s,[(.35-Math.random()*.5)*p.length,p.deck+6,0]),[0,4,0],when,16+Math.random()*8,3,17*strength)
  }
  function explode(s,when,sound){
    const at=[s.x,8,s.z]
    for(let k=0;k<42;k++){const a=Math.random()*6.28,r=Math.random();smoke.puff(puff.fire,[at[0]+Math.cos(a)*r*14,4+Math.random()*16,at[2]+Math.sin(a)*r*14],[Math.cos(a)*r*34,20+Math.random()*50,Math.sin(a)*r*34],when+Math.random()*.4,1.2+Math.random()*1.5,6,24)}
    for(let k=0;k<70;k++){const a=Math.random()*6.28,r=8+Math.random()*30;smoke.puff(puff.ember,at,[Math.cos(a)*r,22+Math.random()*42,Math.sin(a)*r],when+Math.random()*.2,4+Math.random()*4,.5,.3+Math.random()*.9)}
    for(let k=0;k<46;k++){const a=Math.random()*6.28,r=Math.random()*20;smoke.puff((k%3?puff.dark:puff.smoke)+glow(.45),[at[0]+Math.cos(a)*r,6+k*1.6,at[2]+Math.sin(a)*r],[Math.cos(a)*16,14+k*.7,Math.sin(a)*16],when+.3+Math.random(),30+Math.random()*14,9,34)}
    // The blow whips up the water in a ring, and timber rains down.
    for(let k=0;k<(phone?16:44);k++){const a=(k+Math.random())/(phone?16:44)*6.283;smoke.puff(puff.splash,[at[0]+Math.cos(a)*26,.5,at[2]+Math.sin(a)*26],[Math.cos(a)*(18+Math.random()*9),6+Math.random()*8,Math.sin(a)*(18+Math.random()*9)],when+.1+Math.random()*.15,2.6,5,14)}
    for(let k=0;k<(phone?16:44);k++){const a=Math.random()*6.28,r=6+Math.random()*26;smoke.puff(chip,at,[Math.cos(a)*r,18+Math.random()*34,Math.sin(a)*r],when+Math.random()*.2,5+Math.random()*3,.25+Math.random()*.6,.25+Math.random()*.6)}
    if(sound)boom?.(Math.hypot(s.x-camera.position.x,s.z-camera.position.z)*.3,true)
  }
  // Star shells hang on parachutes behind the ship they light up, a new one every nine seconds.
  function stars(t,from,to){
    for(const [start,end,code] of sea.stars||[]){
      const s=state[fleet.index[code]]
      if(!s||t<start||t>=end)continue
      const eye=camera.position,dx=s.x-eye.x,dz=s.z-eye.z,l=Math.hypot(dx,dz)||1
      for(let k=Math.floor(Math.max(from,to-1)*10)+1;k<=Math.floor(to*10);k++)for(let n=Math.floor(k/90)-3;n<=Math.floor(k/90);n++){
        const age=k/10-n*9,side=Math.sin(n*2.4)*520,far=620+Math.sin(n*4.1)*180,at=[s.x+dx/l*far-dz/l*side,330-age*5.2,s.z+dz/l*far+dx/l*side]
        smoke.puff(puff.flash,at,[0,0,0],k/10,.24,15,11)
        if(k%4===0)smoke.puff(puff.smoke,at,[0,2,0],k/10,9,3,12)
      }
    }
  }
  function fight(t,from,to,sound){
    const eye=camera.position
    stars(t,from,to)
    for(const g of guns){
      if(t<g.from||t>=g.to)continue
      for(let k=Math.floor((from+g.shift)/g.period)+1;k<=Math.floor((to+g.shift)/g.period);k++)(metal[g.a]?salvo:broadside)(g,k*g.period-g.shift,t,eye,sound)
    }
    if(oared.some(Boolean))impact(t,Math.max(from,to-1),to)
    if(steel)steam(t,Math.max(from,to-14),to,eye)
    spray(t,Math.max(from,to-1.5),to,eye)
    for(let i=0;i<ships.length;i++){
      const {fire}=ships[i],s=state[i]
      if(fire&&s&&t>=fire[0]&&t<=fire[1]+.05)for(let k=Math.floor(from*5)+1;k<=Math.floor(to*5);k++)burn(s,k/5,.6+.6*ease((t-fire[0])/(fire[1]-fire[0])))
    }
  }

  // Camera
  function pose(shot){
    const [,at,distance,bearing,pitch]=shot
    let x,z,y=0
    if(typeof at==='string'){
      const i=fleet.index[at],s=seen[i]||fleet.at(Math.min(time(),(ships[i].blast||units[i][5])-.001))[i]||{x:600,y:600}
      ;[x,z]=world(s.x,s.y);y=parts[i].height*.3
    }else [x,z]=world(...at)
    return {x,z,y,distance:distance*(w<h?1.3:1),bearing,pitch}
  }
  const between=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:mix(a.z,b.z,k),distance:Math.exp(mix(Math.log(a.distance),Math.log(b.distance),k)),bearing:turn(a.bearing,b.bearing,k),pitch:mix(a.pitch,b.pitch,k)})
  function shotAt(t){
    // In scenes the camera glides from one view of a phase to the next and cuts between the phases.
    if(scenes){
      const k=Math.min(scenes.length-1,Math.floor(t)),own=sea.shots.filter(s=>Math.floor(s[0])===k),n=own.findIndex(s=>s[0]>t)
      if(n<1)return pose(own.at(n<0?-1:0))
      return between(pose(own[n-1]),pose(own[n]),ease((t-own[n-1][0])/(own[n][0]-own[n-1][0])))
    }
    let i=sea.shots.findIndex(s=>s[0]>t)
    if(i<0)i=sea.shots.length
    const a=pose(sea.shots[Math.max(0,i-1)]),next=sea.shots[i]
    return next&&!next[5]?between(a,pose(next),ease((t-next[0]+.32)/.32)):a
  }
  // A shot marked with 1 at its end is a cut: the camera jumps there instead of gliding over miles of water.
  const cutBetween=(a,b)=>sea.shots.some(s=>s[5]&&(a<s[0])!==(b<s[0]))
  function stand(p){
    const a=p.bearing*rad,e=p.pitch*rad
    controls.target.set(p.x,p.y,p.z)
    camera.position.set(p.x-Math.sin(a)*Math.cos(e)*p.distance,p.y+Math.sin(e)*p.distance,p.z+Math.cos(a)*Math.cos(e)*p.distance)
  }
  const wide=()=>w<h?54:36
  let tracked,cutNow=false,cutAt=-9
  function steer(t,dt){
    if(mode.follow||mode.fly){
      const want=mode.follow?shotAt(t):pose(mode.fly)
      if(mode.follow&&!still)want.bearing+=(scenes?2:5)*Math.sin(clock*.07)
      if(mode.follow&&(scenes?cutNow:cutBetween(lastT,t)))goal=null
      // Two steps after one another: the camera sets off as gently as it arrives.
      const soft=1-Math.exp(-dt*(playing()?5:6))
      if(goal&&placed&&!still){lead=between(lead||goal,want,soft);goal=between(goal,lead,soft)}else goal=lead=want
      placed=true
      stand(goal)
      if(mode.fly&&Math.abs(goal.distance/want.distance-1)<.01&&Math.hypot(goal.x-want.x,goal.z-want.z)<want.distance*.01){mode={ship:mode.ship};tracked=null}
      moved=true
    }else if(mode.ship!==undefined){
      const s=state[mode.ship]
      if(s){
        if(tracked){const dx=s.x-tracked[0],dz=s.z-tracked[1];controls.target.x+=dx;controls.target.z+=dz;camera.position.x+=dx;camera.position.z+=dz}
        tracked=[s.x,s.z]
      }
    }
    if(!still||!mode.follow)controls.update(dt||.016)
    const water=swellAt(light.set,u.uSwell.value,camera.position.x,camera.position.z,u.uTime.value)
    if(camera.position.y<water+3.2)camera.position.y=water+3.2
    camera.lookAt(controls.target)
    const far=camera.position.distanceTo(controls.target)
    camera.near=clamp(far*.012,.6,30)
    camera.fov=wide()
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  controls.addEventListener('start',()=>{if(mode.follow||mode.fly){mode={ship:mode.ship};tracked=null;goal=null;free?.()}})
  controls.addEventListener('change',()=>{moved=true;if(still)request()})

  // Where the ships were in the last third of a phase, in even steps, for their trails.
  const shown=[],better=[],record=new Map(),stride=.03
  let past=[]
  function retrace(t){
    const last=Math.floor(t/stride),first=scenes?Math.floor(t):-Infinity
    past=[]
    for(let k=last;k>last-12&&k*stride>=first&&k>=0;k--){
      if(!record.has(k))record.set(k,fleet.at(k*stride))
      past.push(record.get(k))
    }
    if(record.size>40)for(const k of record.keys())if(k>last||k<last-12)record.delete(k)
  }
  let pictures=0,mirroring=1
  const flip=new T.Matrix4().makeScale(1,-1,1)
  function reflect(far){
    // Only in water that is calm enough to show them, and only while the device keeps up.
    const k=clamp((2.1-u.uSwell.value)/1.7,0,.92)*clamp((1700-far)/500)*mirroring
    if(weak)mirroring=Math.max(0,mirroring-.05)
    mirror.uMirrorAt.value.z=0
    if(k<.05||++pictures<4)return
    const size=[Math.ceil(canvas.width*.4),Math.ceil(canvas.height*.4)]
    if(mirrored.width!==size[0]||mirrored.height!==size[1])mirrored.setSize(...size)
    // Upside down twice, in the world and in the picture, so that front sides stay front sides.
    mirrorCamera.projectionMatrix.multiplyMatrices(flip,camera.projectionMatrix)
    mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert()
    mirrorCamera.matrixWorldInverse.multiplyMatrices(camera.matrixWorldInverse,flip)
    mirrorCamera.matrixWorld.copy(mirrorCamera.matrixWorldInverse).invert()
    const kept=yard.view.value.clone(),hidden=scene.children.filter(o=>o.visible&&(o===water||o===dome||o.renderOrder>4||o.isLineSegments||o.isPoints))
    yard.view.value.multiplyMatrices(mirrorCamera.projectionMatrix,mirrorCamera.matrixWorldInverse)
    for(const o of hidden)o.visible=false
    renderer.setRenderTarget(mirrored);renderer.clear();renderer.render(scene,mirrorCamera);renderer.setRenderTarget(null)
    for(const o of hidden)o.visible=true
    yard.view.value.copy(kept)
    mirror.uMirrorAt.value.set(canvas.width,canvas.height,k)
  }
  // Eight times a second: which aircraft and which ship is nearest to the ear.
  let heardAt=0,heard=null,beside=-1
  function listen(plane,order,jumped){
    const now=performance.now()/1000,past=now-heardAt
    if(!engine||!playing()||past<.12)return
    heardAt=now
    const pan=(x,y,z)=>clamp(v.set(x,y,z).project(camera).x,-1,1)*.7
    // The pitch rises while an aircraft comes and falls as it goes.
    const tune=plane&&heard?.kind===plane.kind&&!jumped&&past<.5&&Math.abs(heard.d-plane.d)<250*past?clamp(1+(heard.d-plane.d)/past/340,.86,1.18):1
    heard=plane
    engine('air',plane&&'air-'+plane.kind,plane&&(()=>motorOf('air-'+plane.kind)),plane?.d,plane?pan(plane.x,plane.y,plane.z):0,tune)
    // Of two ships at about the same distance the one heard before stays.
    const last=order.find(o=>o.s.i===beside),ship=last&&last.d<order[0].d*1.3?last:order[0]
    const s=ship&&ship.d<420&&ships[ship.s.i].kind!=='fort'&&ship.s.afloat?ship.s:null
    beside=s?s.i:-1
    engine('sea',s&&ships[s.i].code,s&&(()=>battleDrive(ships[s.i].kind,units[s.i][1],{y:year,steam:metal[s.i],oars:oared[s.i],length:parts[s.i].length})),ship?.d*.55,s?pan(s.x,s.y,s.z)*.6:0)
  }
  function draw(dt){
    const t=time()
    seen=fleet.at(t)
    const {size,storm,dark}=light.at(t)
    u.uTime.value=clock
    state=ships.map((_,i)=>shipState(i,t,size))
    cutNow=!!scenes&&Math.floor(t)!==Math.floor(lastT)
    if(cutNow&&lastT>=0){
      // A free view stays with the battle when the scene changes.
      if(!mode.follow&&!mode.fly){const p=pose(sea.shots.find(s=>Math.floor(s[0])===Math.min(scenes.length-1,Math.floor(t))));const off=v.copy(camera.position).sub(controls.target).clone();controls.target.set(p.x,p.y,p.z);camera.position.copy(controls.target).add(off);tracked=null;mode={ship:undefined}}
      cutAt=clock
    }
    if(scenes)canvas.style.opacity=playing()&&!still?Math.min(1,.05+(clock-cutAt)/.7,.05+(Math.floor(t)+1-t)/.02):1
    steer(t,dt)
    u.uEye.value.copy(camera.position)
    // A jump in time clears the air and lets the smoke of the last half minute rise at once.
    const jumped=lastT<0||cutNow||t<lastT-.001||t>lastT+.25
    if(jumped){smoke.clear();if(arrows)arrows.clear();fight(t,clock-45,clock,false)}
    else fight(t,clock-dt,clock,true)
    if(wood)wood.set(t)
    if(air){const long=scenes[Math.min(scenes.length-1,Math.floor(t))][2]*60;air.effects(jumped?Math.max(Math.floor(t),t-45/long):lastT,t,e=>clock-(t-e)*long,smoke,{eye:camera.position,boom:jumped?null:boom,phone})}
    u.uFlash.value=0
    ships.forEach((ship,i)=>{
      if(!ship.blast||t<ship.blast)return
      const at=fleet.at(ship.blast-.002)[i],[x,z]=world(at.x,at.y)
      if(!jumped&&lastT<ship.blast)ship.boom=clock
      if(!jumped&&lastT<ship.blast)explode({i,x,z},clock,true)
      else if(jumped){ship.boom=-1e6;if(t<ship.blast+founder+.03)explode({i,x,z},clock-9,false)}
      const glare=1.2*Math.exp(-(clock-(ship.boom??-1e6))*2.2)
      if(glare>.001){u.uFlash.value=glare;u.uFlashAt.value.set(x,z,1500)}
      seen=fleet.at(t)
    })
    // A burning ship lights the night around her.
    if(dark)ships.forEach(({fire,blast=99},i)=>{
      const s=state[i]
      if(fire&&s&&t>fire[0]&&t<Math.min(blast,fire[1]+.05)&&u.uFlash.value<.05){
        u.uFlash.value=dark*(scenes?.45:.9)*ease((t-fire[0])/(fire[1]-fire[0])*1.6)*(.85+.15*Math.sin(clock*9)*Math.sin(clock*5.3))
        u.uFlashAt.value.set(s.x,s.z,85)
      }
    })
    if(dark)for(const [start,end,code] of sea.stars||[]){const s=state[fleet.index[code]];if(s&&t>=start&&t<end&&u.uFlash.value<.05){u.uFlash.value=dark*(.06+.01*Math.sin(clock*7)*Math.sin(clock*4.3));u.uFlashAt.value.set(s.x,s.z,260)}}
    // The youngest flash of the guns that can be seen. By day the sun outshines them.
    if(dark>.05&&u.uFlash.value<.35){
      let most=u.uFlash.value
      for(const [x,z,when,strength,wide] of shine){const k=clock<when?0:dark*strength*Math.exp(-(clock-when)*9);if(k>most){most=k;u.uFlash.value=k;u.uFlashAt.value.set(x,z,wide)}}
    }
    smoke.flush();if(arrows)arrows.flush()
    lastT=t

    const target=controls.target,far=camera.position.distanceTo(target)
    both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(both)
    yard.view.value.copy(both)
    yard.begin();steel&&steel.begin();flags.begin();lights.begin();trails.begin();const seaPiece=clamp(far*2.6,420,5200);marks.begin(target.x,target.z,seaPiece);retrace(t)
    // How fine a model is follows from the length of the ship on the screen, in points: light far away, the finest for the one ship in view.
    // Ships that already show the finer model keep it a little longer, or they would flicker between two.
    const scale=h/2/Math.tan(camera.fov*rad/2)*Math.sqrt(Math.min(2,ratio)),from=(limit,now,level)=>limit*(now>=level?.85:1)
    const order=state.filter(Boolean).map(s=>({s,d:Math.hypot(s.x-camera.position.x,s.y+15-camera.position.y,s.z-camera.position.z)})).map(o=>({...o,wide:parts[o.s.i].length/Math.max(1,o.d)*scale})).sort((a,b)=>b.wide-a.wide)
    let fine=phone?3:7,finest=weak?0:1,medium=weak?0:phone?1:3
    for(const {s,d,wide} of order){
      const ship=ships[s.i],p=parts[s.i]
      if(ship.kind!=='fort'){
      const going=way(s.i,t),pace=playing()?1:.75,slow=1-.65*ease((t-battleFrom[s.i]+.1)/.4)*ease((storming-.6-t)/.4)
      const strength=mix(.6*pace*slow*going,.3,ease((t-storming-.2)/.4)),trail=p.length>14&&Math.hypot(s.x-target.x,s.z-target.z)<seaPiece*.75
      marks.add(s.x,s.z,s.h,p.length,p.beam,trail?-strength:strength,clamp(size*.5)+(s.afloat&&!p.oars&&!metal[s.i]?2:0)) // steel hulls are closed, so the sea needs no gap for them
      if(trail)trails.add(s,past.map(seen=>seen[s.i]).filter(Boolean).map(at=>world(at.x,at.y)),p,Math.min(1,strength*(metal[s.i]?1.5:1.15)),p.length*(metal[s.i]?5:3.4))
      }
      sphere.center.set(s.x,s.y+p.height*.4,s.z);sphere.radius=metal[s.i]?p.length*.6:p.height*1.1
      const visible=frustum.intersectsSphere(sphere),near=Math.hypot(s.x-target.x,s.z-target.z)<(metal[s.i]?330:230)
      if(!visible&&!near)continue
      const was=shown[s.i]??0,detail=!visible?0:wide>from(150,was,2)&&fine-->0?2:wide>from(45,was,1)?1:0
      shown[s.i]=detail
      if(metal[s.i]){
        const {aim,k}=train(s.i,t,dt,jumped)
        const how={x:s.x,y:s.y,z:s.z,q:s.q,aim,trained:k,damage:Math.min(1,harm(s.i,t)*1.6)},own=better[s.i]??={level:0,show:0}
        let level=0
        if(detail===2){
          if(finest>0&&wide>from(Math.min(520,w*.7),own.level,3)&&steel.refined(ship.kind,3)){level=3;finest--}
          else if(medium>0&&wide>from(260,own.level,2.5)&&steel.refined(ship.kind,2.5)){level=2.5;medium--}
        }
        // A finer model comes in and goes out over half a second.
        if(own.show===0)own.level=level
        own.show=own.level?clamp(own.show+(own.level===level?1:-1)*(jumped?1:dt*2)):0
        const there=own.show>0&&steel.refined(ship.kind,own.level)
        if(there)steel.add(ship.kind,own.level,{...how,show:own.show})
        if(!there||own.show<1)steel.add(ship.kind,detail,how)
        if(d<4200){
          // A ship under steam makes her own wind, so her flags stream aft unless she lies still.
          const colours=flagOf[ensigns[ship.army]],seed=s.i*1.7,size=p.flag,go=1.8*way(s.i,t),flown=cell=>streaming(cell,u.uWind.value.x-Math.sin(s.h*rad)*go,u.uWind.value.y+Math.cos(s.h*rad)*go)
          flags.add(local(s,p.ensign),size,flown(colours),seed)
          if(d<1500&&!p.small&&colours===flagOf.white)flags.add(local(s,p.jack[0]),size*.6,flown(flagOf[jack]),seed+1)
          if(ship.flag)flags.add(local(s,[p.masts[ship.flag==='Admiral'?1:0][0],p.masts[ship.flag==='Admiral'?1:0][1]+.6]),size*.7,flown(colours===flagOf.white?flagOf.george:colours),seed+3)
        }
        continue
      }
      if(oared[s.i]){
        const damage=harm(s.i,t)*(p.ancient?.7:1),up=canvasUp(s.i,t),going=ship.struck!==undefined&&t>ship.struck+.2?.35:1,lying=sea.anchored?.25+.75*way(s.i,t):1,sails=up*going*lying
        yard.add(ship.kind,detail,{x:s.x,y:s.y,z:s.z,q:s.q,nation:nations[ship.army]??0,trim:[s.brace*rad,s.full,lookOf[ship.look],damage],
          fall:['b','f','m','z'].map(m=>fall(ship,m,t)),top:[...['ft','mt','zt'].map(m=>fall(ship,m,t)),sails],set:p.sails?[sails*mix(1,.55,ease((t-battleFrom[s.i])/.3)),sails,0,p.oars?effort(s.i,t):0]:[sails,0,s.i*1.7,p.oars?effort(s.i,t):0]})
        const cell=flagOf[banners[ship.code]??ensigns[ship.army]]
        if(cell===undefined||d>4200||ship.struck!==undefined&&t>=ship.struck)continue
        const seed=s.i*1.7,big=p.sails?p.length*.1:3.2
        flags.add(local(s,p.tower||p.ensign),big,cell,seed)
        if(d<1800&&!fall(ship,'m',t)&&!fall(ship,'mt',t))flags.add(local(s,[p.masts[1][0],p.masts[1][1]+.4]),big*(ship.flag?1:.6),cell,seed+1)
        if(ship.flag&&!fall(ship,'f',t)&&!fall(ship,'ft',t))flags.add(local(s,[p.masts[0][0],p.masts[0][1]+.4]),big*.9,flagOf[own[ship.code]]??cell,seed+2)
        continue
      }
      const began=battleFrom[s.i],fought=ease((t-began+.25)/.4),gale=ease((t-storming)/.6),going=p.funnels?0:way(s.i,t),british=ship.army===0,running=t>flight[0]&&!british&&!ship.struck&&t<flight[1]
      const damage=harm(s.i,t)
      const course=british?(1-fought)*(1-gale):running?.8:.06,top=mix(1,.42,gale)*(ship.struck&&t>ship.struck+.3?.75:1),gallant=(british?1-fought*.9:.8*(1-fought))*(1-gale)
      const extra=british&&ship.kind!=='schooner'&&ship.kind!=='gunboat'?ease((t-approach[0])/.4)*(1-ease((t-Math.min(began,approach[1])+.45)/.3)):0
      if(ship.kind!=='fort')yard.add(formOf(ship),detail,{x:s.x,y:s.y,z:s.z,q:s.q,nation:nations[ship.army],trim:[s.brace*rad,s.full,lookOf[ship.look],damage],
        fall:['b','f','m','z'].map(m=>fall(ship,m,t)),top:[...['ft','mt','zt'].map(m=>fall(ship,m,t)),mix(british?.9:.8,.25,Math.max(gale,fought*.5))*going],
        set:[course*going,top*going,gallant*going,extra*going]})
      if(dark>.1&&british&&sea.lanterns&&ship.kind>=50)for(let k=0;k<4;k++)lights.add(local(s,[p.ensign[0]-1+k*1.3,p.ensign[1]+2.4,0]),dark)
      if(d>4200)continue
      const colours=flagOf[ensigns[ship.army]],seed=s.i*1.7
      if(ship.struck===undefined||t<ship.struck){
        const mizen=parts[s.i].masts.length>2?'z':'m',down=fall(ship,mizen,t)>0
        flags.add(local(s,down?p.staff:p.ensign),p.length*.115,colours,seed)
        if(british&&d<1500&&!fall(ship,'f',t)&&!fall(ship,'ft',t)&&ship.kind>=50)flags.add(local(s,p.jack[0]),p.length*.05,flagOf[jack],seed+1)
        if(british&&d<1500&&!fall(ship,'m',t)&&!fall(ship,'mt',t)&&ship.kind>=50)flags.add(local(s,p.jack[1]),p.length*.05,flagOf[jack],seed+2)
        if(ship.flag){
          // An admiral's flag flies at the main, a vice-admiral's at the fore, a rear-admiral's at the mizen.
          const lead=units[s.i],mast={Admiral:1,'Vice-Admiral':0,'Rear-Admiral':2}[ship.flag],code='fmz'[mast]
          if(!fall(ship,code,t)&&!fall(ship,code+'t',t))flags.add(local(s,[p.masts[mast][0],p.masts[mast][1]+.3]),p.length*.055,british?flagOf[own[ship.code]||'george']:colours,seed+3)
        }
      }
    }
    let plane=null
    if(air)air.draw(t,(kind,[x,y,z],q)=>{const d=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z);const near=d*(heard?.kind===kind?.7:1);if(near<(plane?.near??700)&&near<700)plane={d,near,kind,x,y,z};const wide=planeSize(kind)/Math.max(1,d)*scale;if(d<9000)steel.add(kind,wide>42?2:wide>13?1:0,{x,y,z,q})})
    listen(plane,order,jumped)
    // Ships that blew up break in two and go down. Some stand on the bottom with bow and stern out of the water.
    if(steel)ships.forEach((ship,i)=>{
      if(!metal[i]||!ship.blast||t<ship.blast||t>(ship.stands?Math.floor(ship.blast)+1:ship.blast+founder))return
      const {x,y,h}=fleet.at(ship.blast-.002)[i],[wx,wz]=world(x,y),p=parts[i],k=ease((t-ship.blast)/(ship.stands?.2:founder-.02)),s=Math.sin(h*rad),c=Math.cos(h*rad)
      for(const half of [1,-1]){
        const up=half*k*(ship.stands?66:48)*rad,arm=p.length*.25*half
        yaw.setFromAxisAngle(v.set(0,1,0),(90-h)*rad);tilt.setFromEuler(euler.set(k*.3*half,0,up,'YZX'))
        const q=yaw.clone().multiply(tilt),deep=ship.stands?p.length*.02*k:-p.length*.62*k*k,side=arm*(1-.25*k)
        v.set(arm,0,0).applyQuaternion(q)
        steel.add(ship.kind,1,{x:wx+s*side-v.x,y:deep-v.y,z:wz-c*side-v.z,q,half,damage:1})
      }
    })
    if(beams){
      beams.begin()
      if(dark)for(const [from,to,a,b] of sea.beams||[]){const p=state[fleet.index[a]],q=state[fleet.index[b]];if(p&&q&&t>=from&&t<to){beams.add(local(p,[parts[p.i].funnels[0][0],parts[p.i].deck+9,0]),[q.x,6,q.z],dark);if(u.uFlash.value<.05){u.uFlash.value=.5*dark;u.uFlashAt.value.set(q.x,q.z,60)}}}
      beams.end()
    }
    yard.end();steel&&steel.end();flags.end();lights.end();trails.end()
    renderer.autoClear=true
    marks.end(renderer)
    // One shadow map around the ship or place in view
    const shadows=far<900&&storm<.7
    u.uShadowOn.value=shadows?1:0
    if(shadows){
      // The map grows in steps and moves by whole points, so that the edges of shadows stand still while the camera moves.
      const reach=75*Math.pow(1.12,Math.ceil(Math.log(clamp(far*.62,75,240)/75)/Math.log(1.12)-.001)),texel=2*reach/cast.width
      Object.assign(castCamera,{left:-reach,right:reach,top:reach,bottom:-reach})
      castCamera.position.set(target.x,20,target.z).addScaledVector(u.uSun.value,450)
      castCamera.lookAt(target.x,20,target.z);castCamera.updateMatrixWorld()
      v.setFromMatrixPosition(castCamera.matrixWorld).applyQuaternion(q.copy(castCamera.quaternion).invert())
      castCamera.position.add(v.set(Math.round(v.x/texel)*texel-v.x,Math.round(v.y/texel)*texel-v.y,0).applyQuaternion(castCamera.quaternion))
      castCamera.updateProjectionMatrix();castCamera.updateMatrixWorld()
      both.multiplyMatrices(castCamera.projectionMatrix,castCamera.matrixWorldInverse)
      yard.shadowView.value.copy(both)
      u.uShadowFrom.value.multiplyMatrices(toMap,both)
      castScene.clear()
      for(const mesh of steel?[...yard.casters(),...steel.casters()]:yard.casters())castScene.add(mesh)
      renderer.setRenderTarget(cast);renderer.clear();renderer.render(castScene,castCamera);renderer.setRenderTarget(null)
    }
    rain.set(ease((t-storming-.15)/.4))
    if(birds){
      let near,least=1500
      for(const s of state)if(s){const d=Math.hypot(s.x-target.x,s.z-target.z);if(d<least){least=d;near=s}}
      const loud=guns.some(g=>t>g.from-.1&&t<g.to+.1&&(g.a===near?.i||g.b===near?.i))
      birds.set(!!near&&dark<.3&&storm<.8,near?.x,near?.z,loud?3.2:1,dt)
    }
    if(mirror)reflect(far)
    renderer.render(scene,camera)
    const key=[t,...camera.position.toArray().map(n=>n.toFixed(1)),target.x.toFixed(1)].join()
    if(key!==view){view=key;changed()}
    moved=false
  }
  function tick(now){
    frame=0
    if(!w||!h)return
    const dt=Math.min(.1,Math.max(0,(now-last)/1000))
    last=now
    if(!still)clock+=dt
    // A slow device gets a smaller picture rather than a lower frame rate. This empties the canvas, so it comes before the drawing.
    if(!still){
      slow=slow*.95+dt*.05
      if(slow>.034&&mirror&&!weak&&pictures>20){weak=true;slow=.016}
      else if(slow>.034&&ratio>.9){ratio=Math.max(.9,ratio*.8);slow=.016;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)}
    }
    draw(still?.05:dt)
    if(still){if(playing()||mode.fly||goal&&moved&&!mode.follow)request()}
    else request()
  }
  function request(){if(!frame&&w&&h)frame=requestAnimationFrame(tick)}
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h){cancelAnimationFrame(frame);frame=0;return}
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    placed=false
    last=performance.now()
    request()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)

  function zoom(k){
    if(mode.follow||mode.fly){mode={ship:mode.ship};tracked=null;goal=null;free?.()}
    v.copy(camera.position).sub(controls.target)
    v.setLength(clamp(v.length()/k,controls.minDistance,controls.maxDistance))
    camera.position.copy(controls.target).add(v)
    moved=true;if(still)request()
  }
  const orbit=(a,b)=>{controls.dispatchEvent({type:'start'});controls.rotateLeft(a);controls.rotateUp(b);if(still)request()}
  trackpad(canvas,{zoom,rotate:deg=>orbit(-deg*rad,0),swipe:(dx,dy)=>orbit(dx*Math.PI/h,dy*Math.PI/h)})
  turnKeys(canvas,{zoom,swipe:(dx,dy)=>orbit(dx*Math.PI/h,dy*Math.PI/h)})
  /** Follow the battle, fly to a ship by its code, or show a place [x,y] from a distance. */
  function look(at,distance,bearing,pitch){
    // Stand on the side of the ship that the sun lights.
    const away=(i,s=seen?.[i]?.h??90)=>[s-128,s+128,s-52,s+52].map(b=>[b,Math.cos(b*rad-Math.atan2(-u.uSun.value.x,u.uSun.value.z))]).sort((a,b)=>b[1]-a[1])[0][0]
    lead=null
    goal=placed||goal?{x:controls.target.x,y:controls.target.y,z:controls.target.z,distance:camera.position.distanceTo(controls.target),
      bearing:Math.atan2(controls.target.x-camera.position.x,camera.position.z-controls.target.z)/rad,pitch:Math.asin(clamp((camera.position.y-controls.target.y)/camera.position.distanceTo(controls.target),-1,1))/rad}:null
    if(at==='follow')mode={follow:true}
    else if(typeof at==='string'){const i=fleet.index[at];mode={ship:i,fly:[0,at,parts[i].length*(metal[i]?1.7:3.3),away(i),metal[i]?9:7]}}
    else mode={fly:[0,at,distance,bearing,pitch]}
    if(still)goal=null
    request()
  }
  function screen([x,y,z]){v.set(x,y,z).project(camera);return v.z>1?null:[(v.x+1)*w/2,(1-v.y)*h/2]}
  return {
    canvas,renderer,resize,zoom,look,request,
    picture(){draw(0)},
    view:()=>[...controls.target,...camera.position],
    restore(at){mode={};tracked=null;goal=null;free?.();controls.target.fromArray(at);camera.position.fromArray(at,3);controls.update();moved=true;request()},
    reset:()=>look('follow'),
    /** Where a ship's name goes: x, y, the distance over the water and from the eye, in metres. */
    label(i){
      const s=state[i]
      if(!s)return null
      const at=screen([s.x,s.y+parts[i].height*1.06,s.z])
      return at&&[...at,Math.hypot(s.x-camera.position.x,s.z-camera.position.z),camera.position.distanceTo(v.set(s.x,s.y,s.z))]
    },
    pick(x,y){
      let best=-1,least=Infinity
      state.forEach((s,i)=>{
        if(!s)return
        const low=screen([s.x,s.y,s.z]),high=screen([s.x,s.y+parts[i].height,s.z])
        if(!low||!high)return
        const tall=low[1]-high[1],k=clamp((low[1]-y)/Math.max(tall,1)),off=Math.hypot(x-mix(low[0],high[0],k),y-mix(low[1],high[1],k)),d=Math.hypot(s.x-camera.position.x,s.z-camera.position.z)
        const reach=Math.max(tall*.52*(1-.4*k),16)
        if(off<reach&&d*(.5+off/reach)<least){least=d*(.5+off/reach);best=i}
      })
      return best
    },
    panMode(on){dragMoves(controls,on);canvas.setAttribute('aria-label',tr(data.title)+' · '+tr(on?'3D sea. Drag to move, right-drag to turn, scroll to zoom.':'3D sea. Drag to turn, right-drag to move, scroll to zoom.'))},
    info:()=>({...renderer.info.render,ratio}),
    dispose(){
      observer.disconnect();cancelAnimationFrame(frame);w=0
      controls.dispose();yard.dispose();if(steel){steel.dispose();beams.dispose()}flags.dispose();smoke.dispose();if(arrows)arrows.dispose();marks.dispose();trails.dispose();if(wood)wood.dispose();if(birds)birds.dispose();if(mirror)mirrored.dispose();lights.dispose();coast.dispose();shoals.uShoal.value.dispose();rain.dispose();light.dispose();cast.dispose()
      for(const m of [water,dome]){m.geometry.dispose();m.material.dispose()}
      renderer.dispose();renderer.forceContextLoss()
    }
  }
}
