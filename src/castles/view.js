import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {WATER,within} from './kit.js'
import {gridLines,raise} from './raise.js'
import {plan,SIDE} from './survey.js'
import {forest,treePaint} from '../trees.js'
import {alpinePaint,FAR as HORIZON,HALF,range,wider,woods as wild} from './beyond.js'
import {air as airs,daylight,dome as heavens,haze} from '../daylight.js'

// The picture of one castle. Stone, tiles and wood are painted by one shader from the kinds in kit.js. The land is a closed body
// too, so a cut through castle and hill counts the faces behind the plane in the stencil: what lies in stone or earth there
// is filled, what lies in a room stays open.
const rad=Math.PI/180,MAP=640
export {gridLines,natural,raise} from './raise.js'
// scripts/tv-castles.mjs makes Metal code from these pieces for Apple TV.
export const noise=`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return soft(p)*.5+soft(p*2.1+7.3)*.27+soft(p*4.3+1.7)*.15+soft(p*8.7+3.1)*.08;}
float grain(vec3 p,vec3 n){vec3 w=abs(n);w/=w.x+w.y+w.z;return cloud(p.zy)*w.x+cloud(p.xz)*w.y+cloud(p.xy)*w.z;}
// Small paving stones in rows, p and size in metres: how far the nearest joint is, the tone of the stone, and that of its row.
vec3 setts(vec2 p,vec2 size){
  float row=floor(p.y/size.y),w=size.x*(.75+.5*hash(vec2(row,5.))),x=p.x/w+hash(vec2(row,9.))*7.;
  vec2 f=vec2(fract(x)*w,fract(p.y/size.y)*size.y),e=min(f,vec2(w,size.y)-f);
  return vec3(min(e.x,e.y),hash(vec2(floor(x),row)),hash(vec2(row,17.)));
}
// What paving shows from further up: fields between gutters, places laid anew, and ways worn by feet.
float laidOut(vec2 p,float wide,float mid,float much,float drains){
  p+=(vec2(soft(p*.11),soft(p*.11+9.))-.5)*1.3;
  float lane=floor(p.y/5.4),long_=mix(6.,15.,hash(vec2(lane,4.))),x=p.x/long_+hash(vec2(lane,8.));
  vec2 to=(.5-abs(vec2(fract(x),fract(p.y/5.4))-.5))*vec2(long_,5.4),spot=floor(p/vec2(2.3,1.7));
  float gutter=1.-smoothstep(.16,.2+wide,min(to.x,to.y)),mend=step(.9,hash(spot+7.))*(1.-gutter);
  return 1.+much*(.2*(hash(vec2(floor(x),lane)+2.)-.5)-.14*drains*gutter+.3*mend*(hash(spot)-.4)-.12*smoothstep(.5,.75,cloud(p*.19+3.)*.6+mid*.4));
}
// Loose stones, at most one in each square of the ground: how much of one covers the point, its tone, and where on it the point lies.
vec4 strewn(vec2 p,float size,float share){
  vec2 at=p/size,c=floor(at);float luck=hash(c+3.7),r=mix(.1,.26,hash(c*1.9+8.));
  vec2 q=at-c-.3-.4*vec2(hash(c+11.),hash(c+23.));q=vec2(q.x*.8+q.y*.3,q.y*1.15-q.x*.3);
  return vec4(step(luck,share)*(1.-smoothstep(r*.8,r,length(q))),hash(c+31.),q/r);
}`
// Light from the open sky: how much higher the castle stands around a point than the point itself.
export const sky=`
uniform sampler2D uHeights;uniform vec4 uField;uniform float uAir;uniform vec2 uLay;
// A shore is where the surrounding relief rises above this sheet of
// water. The same field includes the edges of quays and retaining walls.
float bankAt(vec3 p,float reach){
  vec2 spot=(p.xz-uField.xy)/uField.zw*vec2(1.,-1.)+.5;
  float edge_=max(abs(spot.x-.5),abs(spot.y-.5));
  if(edge_>=.5)return 0.;
  vec2 dx=vec2(reach/uField.z,0.),dz=vec2(0.,reach/uField.w);
  float nearX=max(textureLod(uHeights,spot+dx,0.).r,textureLod(uHeights,spot-dx,0.).r);
  float nearZ=max(textureLod(uHeights,spot+dz,0.).r,textureLod(uHeights,spot-dz,0.).r);
  return (1.-smoothstep(.46,.5,edge_))*smoothstep(.06,.68,max(nearX,nearZ)-p.y);
}
float open(vec3 p,vec3 n){
  float shut=0.;vec2 rim=abs(p.xz-uField.xy)/uField.zw*2.;float fade=1.-smoothstep(.75,.98,max(rim.x,rim.y));if(fade<=0.)return 1.;
  // The horizon in six directions; a wall sees only what lies before it.
  float all=0.;
  for(int k=0;k<6;k++){
    float t=float(k)*1.0472+.4;vec2 d=vec2(cos(t),sin(t));float w=max(0.,mix(dot(n.xz,d)*1.3,1.,max(n.y,0.)));all+=w;
    if(w<=0.)continue;
    float rise=0.;
    for(int i=0;i<4;i++){float r=1.5*pow(2.2,float(i)),h=textureLod(uHeights,(p.xz+n.xz*.5+d*r-uField.xy)/uField.zw*vec2(1.,-1.)+.5,float(i)*.9).r-p.y-.2;rise=max(rise,h/sqrt(h*h+r*r));}
    shut+=w*rise*rise;
  }
  shut/=max(all,.01);
  return 1.-min(shut,1.)*.8*fade;
}`

/** The colours of the land, where a castle has none of its own. */
export const soil={uGrass:'#686f4a',uDry:'#958c6c',uSoil:'#85725a',uRock:'#98907f',uTree:'#465137',uPath:'#a3967c',uWater:'#4a6058'}

// Time of day, lamps and planar reflections. The paint calls glaze(ink, colour, how much) where a
// surface shines like water: there the sky, and in still water the castle, stand instead of the colour.
const shine=`${airs}${haze}
uniform vec3 uHigh,uLow,uGlow,uSun,uHaze;uniform float uLamps;uniform sampler2D uFeet,uMirror;uniform vec4 uStill;
vec4 mirror;
vec3 glaze(vec3 a,vec3 b,float w){mirror.a=w;return a;}
vec3 mirrored(vec3 at,vec3 up){
  vec3 eye=normalize(at-cameraPosition),d=reflect(eye,up);d.y=abs(d.y);vec3 k=heaven(d,uHigh,uLow,uGlow,uSun);
  float gleam=max(dot(d,uSun),0.);
  if(gleam>.89)k+=uGlow*(.18*pow(gleam,56.)+.9*pow(gleam,380.))*(1.-uLamps)*getShadowMask();
  if(uStill.z>0.&&abs(at.y-uStill.x)<.45){
    vec2 spot=gl_FragCoord.xy*uStill.zw;
    vec2 uv=vec2(spot.x,1.-spot.y)+up.xz*vec2(.085,.165);
    vec2 rim=min(uv,1.-uv);
    float cover=smoothstep(.0,.034,min(rim.x,rim.y))*(1.-smoothstep(.15,.45,abs(at.y-uStill.x)));
    vec4 there=textureLod(uMirror,uv,0.);
#ifdef TONE_MAPPING
    k=mix(k,toneMapping(there.rgb/max(.05,there.a)),min(there.a,1.)*cover);
#endif
  }
  return k;
}`
// After the light of the sun and the sky: glass that mirrors the sky by day and shines at dusk, lamps at the foot of the walls, leaves with the sun behind them.
const wave='if(mirror.a>0.)mirror.rgb=mirrored(vAt,normalize(face+bend*.35));'
const glowing=`
if(kind==16.)mirror.rgb=mirrored(vAt,normalize(face+bend*.35));
if(kind==15.||mirror.a>0.&&kind==17.){
  vec3 eye=normalize(cameraPosition-vAt),up=normalize(face+vec3(soft(vWall*1.7)-.5,soft(vWall.yx*1.3+4.)-.5,soft(vWall*1.1+9.)-.5)*.07);float flat_=1.-max(dot(eye,up),0.),there_=kind==17.?mirror.a:1.;
  vec3 back=reflect(-eye,up);vec3 seen_=back.y>-.05?heaven(back,uHigh,uLow,uGlow,uSun):uLow*.25;
  mirror=vec4(seen_,(.16+.75*pow(flat_,4.))*there_*(1.-uLamps*.5));
  // Which rooms are lit follows from the place, softly, so that no window is cut in two.
  float who=kind==17.?hash(floor(vWall)+vInk.xy*40.):soft(vAt.xz*.16+floor(vAt.y/4.)*3.7);
  glowed=vec3(1.,.55,.2)*uLamps*uLamps*there_*smoothstep(kind==17.?.62:.42,kind==17.?.66:.56,who)*(.75+.5*soft(vWall*2.3))*(kind==17.?.55:1.);
  // Glass in the colour of fire is a flame: it shines by itself, by day too.
  if(kind==15.&&vInk.r>.95&&vInk.b<.4){mirror=vec4(0.);glowed=vInk.rgb*vInk.rgb*mix(.75,1.6,uLamps);}
}
if(kind==29.||kind==30.){
  vec3 eye=normalize(vAt-cameraPosition),up=normalize(face+bend),back=reflect(eye,up),hue_=vInk.rgb/max(vInk.r,max(vInk.g,vInk.b));hue_*=hue_;
  float sun_=max(dot(back,uSun),0.),edge_=pow(1.-max(-dot(eye,up),.18),5.);
  vec3 env=mix(uLow*vec3(.42,.38,.31),heaven(vec3(back.x,abs(back.y),back.z),uHigh,uLow,uGlow,uSun),smoothstep(-.85,.45,back.y));
  env=mix(env,vec3(dot(env,vec3(.3,.5,.2))),.45)*(.25+.75*air)*.95+vec3(1.,.9,.72)*(.34*pow(sun_,7.)+1.1*pow(sun_,60.))*(1.-uLamps)*getShadowMask();
  mirror=vec4(env*mix(hue_,vec3(1.),edge_*.5),mirror.a*(1.+.4*edge_));
}
if(uLamps>.8&&kind!=15.&&kind!=16.&&kind!=13.){
  // Lamps on the ground throw their light up the walls of the castle.
  vec2 spot=(vAt.xz+face.xz*1.2-uField.xy)/uField.zw;vec2 rim=abs(spot)*2.;float up=vAt.y-textureLod(uFeet,spot*vec2(1.,-1.)+.5,0.).r;
  float near_=1.-smoothstep(.62,.95,max(rim.x,rim.y)),wall=smoothstep(.95,.5,abs(face.y));
  glowed+=ink*vec3(1.,.62,.3)*near_*wall*(kind==14.?.12:1.)*(.5*exp(-max(up,0.)/9.)+.26*exp(-max(up,0.)/34.))*(.75+.5*soft(vec2(vWall.x*.16,2.)));
}`
const leafy=`if(kind==14.){vec3 look_=normalize(vAt-cameraPosition);reflectedLight.directDiffuse+=ink*directionalLights[0].color*(.01+.13*pow(max(dot(look_,uSun),0.),3.))*air;}`

/** Changes a Lambert material: paint gives the colour, `lit` how much light from the sky it gets, `bend` tilts the normal. */
function painted(uniforms,{head='',varyings='',vertex='',paint,room=false,after='',light}){
  const mist=uniforms.uFade
  const material=new T.MeshLambertMaterial({color:'#fff'})
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vAt;varying vec3 vFace;${varyings.replace(/IN/g,'out')}\n${head}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\nvAt=position;vFace=normal;${vertex}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vAt;varying vec3 vFace;${varyings.replace(/IN/g,'in')}\n${noise}${sky}`)
      .replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n${shine}`)
      .replace('#include <color_fragment>',`mirror=vec4(0.);vec3 glowed=vec3(0.),face=normalize(vFace),bend=vec3(0.);float air=${room?'.62':light||'open(vAt,face)'};${paint}\ndiffuseColor.rgb=ink;`)
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\nnormal=normalize(normal+(viewMatrix*vec4(bend,0.)).xyz);`)
      .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=air;reflectedLight.directDiffuse*=mix(.8,1.,air);${after}`)
      .replace('#include <opaque_fragment>',`outgoingLight+=glowed${room?'+ink*vec3(1.,.66,.36)*uLamps*.5':''};\n#include <opaque_fragment>`)
      // Sky and haze are painted as they shall look, so they come after the tone mapping.
      .replace('#include <colorspace_fragment>',`if(mirror.a>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,mirror.rgb,mirror.a);\n#include <colorspace_fragment>`)
      .replace('#include <fog_fragment>',`#ifdef USE_FOG\nvec3 far_=vAt-cameraPosition;float thick=veil(cameraPosition,vAt,uHaze);${mist?'thick=max(thick,smoothstep(uFade.x,uFade.y,length(vAt.xz)));':''}gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(horizon(normalize(far_),uLow,uGlow,uSun),1.)).rgb,thick);\n#endif`)
    // A castle with `fade` melts into the colour of the horizon between two distances from its middle.
    if(mist)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uFade;')
  }
  material.customProgramCacheKey=()=>paint.length+'-'+after.length+(room?'r':'')+(mist?'f':'')
  return material
}
export const masonry=`
vec3 ink=vInk.rgb*vInk.rgb;float kind=floor(vInk.a*255.+.5),wide=max(length(dFdx(vWall)),length(dFdy(vWall)))+1e-5,near=1.-smoothstep(.12,.5,wide/.42);
float big=grain(vAt*.045,face),mid=grain(vAt*.42+big*3.,face);
vec3 along=abs(face.y)>.8?vec3(1,0,0):normalize(vec3(face.z,0.,-face.x)+1e-5);
// Floors and courts are laid along the walls.
bool floor_=face.y>.9&&(kind==8.||kind==20.);vec2 lain=floor_?vec2(dot(vAt.xz,uLay),dot(vAt.xz,vec2(-uLay.y,uLay.x))):vWall;
if(kind<2.5||kind==7.||kind==8.){
  float tall=kind==7.?.09:kind==2.?.27:kind==8.?.62:.43,long_=kind==7.?.28:kind==2.?.44:kind==8.?.78:.86,joint=kind==7.?.012:kind==2.?.03:.017;
  float row=floor(lain.y/tall),jump=hash(vec2(row,kind)),wise=long_*(.8+.5*hash(vec2(row,3.)));
  float x=lain.x/wise+jump*7.,col=floor(x);vec2 cell=vec2(fract(x)*wise,fract(lain.y/tall)*tall);
  vec2 edge=min(cell,vec2(wise,tall)-cell);float d=min(edge.x,edge.y);
  float line=1.-smoothstep(joint*.5,joint*.5+max(joint*.8,wide*1.2),d);line*=min(1.,joint*1.6/max(wide,joint*.6));
  float tone=hash(vec2(col+row*17.,row));
  if(kind>.5){
    ink*=1.+(tone-.5)*(kind==2.?.42:.27)*mix(.35,1.,near);ink=mix(ink,ink*vec3(1.06,.97,.86),hash(vec2(row*3.,col))*.5*near);
    ink*=1.-line*(kind==8.?.3:.42);
    vec2 lean=(step(cell,vec2(wise,tall)*.5)*2.-1.)*(1.-smoothstep(0.,.05,edge))*near*(1.-smoothstep(.01,.05,wide));
    bend+=-(along*lean.x)*.35;if(abs(face.y)<.8)bend.y-=lean.y*.4;
    bend+=along*(grain(vAt*5.,face)-.5)*.22*near;
  }
  // Rain, dust and lichen of centuries.
  float run=abs(face.y)<.6?cloud(vec2(vWall.x*1.7,vWall.y*.09)):.5;
  ink*=.70+.42*big+.16*(mid-.5)+.24*(run-.5);ink=mix(ink,ink*vec3(.74,.75,.72),smoothstep(.55,.85,mid*.55+run*.5)*.55);
  ink=mix(ink,vec3(.36,.33,.24),face.y>.8?smoothstep(.5,.75,mid)*.28:0.);
}else if(kind==3.||kind==4.){
  float tall=kind==3.?.32:.22,wise=kind==3.?.21:.2,row=floor(vWall.y/tall),x=vWall.x/wise+(kind==4.?mod(row,2.)*.5:0.),col=floor(x),fx=fract(x),fy=fract(vWall.y/tall),fine=1.-smoothstep(.06,.24,wide);
  ink*=1.+(hash(vec2(col,row))-.5)*.5*mix(.3,1.,fine);ink*=1.-(1.-smoothstep(0.,.14,fy))*.45*fine;
  if(kind==3.){float c=fx*2.-1.;bend+=along*c*.8*fine;ink*=mix(1.,.72+.4*(1.-c*c),fine);}else ink*=1.-(1.-smoothstep(0.,.07,min(fx,1.-fx)))*.4*fine;
  ink*=.72+.6*big;ink=mix(ink,vec3(.13,.14,.07),smoothstep(.55,.8,mid)*.35);
}else if(kind==5.||kind==12.){
  float board=floor(vWall.y/.22),f=fract(vWall.y/.22),fine=1.-smoothstep(.04,.18,wide);
  ink*=1.+(hash(vec2(board,1.))-.5)*.35;ink*=1.-(1.-smoothstep(0.,.09,min(f,1.-f)))*.5*fine;ink*=.82+.4*cloud(vec2(vWall.x*.8,vWall.y*14.));
}else if(kind==6.){ink*=.84+.3*mid;ink=mix(ink,ink*.72,smoothstep(.6,.85,cloud(vec2(vWall.x*1.3,vWall.y*.1))));}
else if(kind==13.){ink=vec3(.012,.01,.008);air=0.;}
else if(kind==9.){ink*=.9+.2*mid;}
else if(kind==11.){
  // Trodden earth, gravel and beds, or grass where the colour is green, by the place in space.
  float fine_=1.-smoothstep(.1,.8,wide),close_=1.-smoothstep(.03,.16,wide),turf=smoothstep(1.02,1.16,ink.g/max(ink.r,1e-4)),tuft=grain(vAt*2.3,face),grit=close_>0.?soft(vAt.xz*13.+vAt.y*9.):.5;vec4 pebble=strewn(vAt.xz,.33,.45);
  ink*=.86+.16*big+.14*mid+fine_*(tuft-.5)*mix(.3,.5,turf)+close_*(grit-.5)*.34;ink*=1.+close_*(1.-turf)*step(.5,face.y)*pebble.x*(pebble.y-.35)*.5;
  ink=mix(ink,ink*mix(vec3(.84,.8,.74),vec3(1.12,1.,.8),turf),smoothstep(.55,.72,mid)*.5);bend+=(vec3(grit,.5,soft(vAt.zx*11.+5.))-.5)*.5*close_+(vec3(tuft,.5,soft(vAt.zx*2.1))-.5)*.3*fine_;
}
else if(kind==14.){float leaf=grain(vAt*2.6,face);ink*=.45+1.1*leaf;bend+=(vec3(leaf,soft(vAt.xz*3.),soft(vAt.zy*3.))-.5)*1.1;}
else if(kind==15.){float f=min(fract(vWall.x/.17+vWall.y/.17),fract(vWall.x/.17-vWall.y/.17));ink=mix(ink*.45,ink*(.7+.9*hash(floor(vec2(vWall.x/.17+vWall.y/.17,vWall.x/.17-vWall.y/.17)))),smoothstep(.0,.16,f));}
else if(kind>18.5&&kind<20.5){
  // Rubble of uneven stones (19) and cobbles (20): cells around scattered points, the mortar where two cells meet.
  vec2 size=kind==19.?vec2(.46,.27):vec2(.2,.17),q=lain/size,at=floor(q),f=q-at,first=vec2(9.),second=vec2(9.),own=at;float d1=9.,d2=9.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(i,j),o=g+.12+.76*vec2(hash(at+g+kind),hash((at+g)*1.7+31.))-f;float d=dot(o,o);if(d<d1){d2=d1;second=first;d1=d;first=o;own=at+g;}else if(d<d2){d2=d;second=o;}}
  vec2 way=normalize(second-first+1e-5);float gap=dot(.5*(first+second),way),blur=wide/size.y,joint=1.-smoothstep(.03,.1+blur,gap),fine=1.-smoothstep(.25,.9,blur),tone=hash(own+3.),hue=hash(own*2.3+11.);
  ink*=1.+(tone-.5)*(kind==19.?.62:.36)*mix(.3,1.,fine);ink=mix(ink,ink*(hue>.78?vec3(1.16,.88,.7):hue<.3?vec3(.86,.92,.98):vec3(1.04,1.,.9)),.75*fine);
  ink=mix(ink,kind==19.?vInk.rgb*vInk.rgb*vec3(.96,.93,.86):ink*.5,joint*fine*.8);bend+=(along*way.x+(abs(face.y)<.8?vec3(0,1,0):vec3(0,0,1))*way.y)*(1.-smoothstep(0.,.24,gap))*.34*fine;bend+=along*(grain(vAt*5.,face)-.5)*.3*near;
  float run=abs(face.y)<.6?cloud(vec2(vWall.x*1.7,vWall.y*.09)):.5;ink*=.74+.36*big+.18*(mid-.5)+.24*(run-.5);ink=mix(ink,ink*vec3(.7,.73,.66),smoothstep(.55,.85,mid*.55+run*.5)*.5);
}
else if(kind==18.){
  // Limestone: weathered patches, beds, clefts and grain, by the place in space, so that nothing is stretched on a steep wall.
  vec3 q=vAt+(vec3(big,mid,grain(vAt*.21,face))-.5)*3.;float near_=1.-smoothstep(.1,.6,wide),bed=grain(q*vec3(.4,1.1,.4),face),stone=grain(vAt*2.1,face),fine=grain(vAt*7.,face);
  float cleft=(1.-smoothstep(0.,.02+wide*.1,abs(grain(vAt*vec3(.2,.5,.2)+big*2.,face)-.5)))*smoothstep(.5,.66,mid);
  ink*=.7+.3*big+.3*bed+.26*(stone-.5)+.3*(fine-.5)*near_;ink*=1.-.4*cleft;ink=mix(ink,ink*vec3(1.08,1.,.88),smoothstep(.52,.7,mid)*.5);
  bend+=(vec3(bed,stone,grain(vAt*1.7+9.,face))-.5)*.8+(vec3(fine,grain(vAt*6.+3.,face),grain(vAt*5.+17.,face))-.5)*.5*near_;
}
else if(kind==28.){
  // Turf and heaped earth, as rough as the land around.
  float tuft=cloud(vAt.xz*3.1),patch_=cloud(vAt.xz*.33+vAt.y*.2);ink*=.56+.5*tuft+.32*patch_;ink=mix(ink,ink*vec3(1.12,.98,.8),smoothstep(.45,.7,patch_)*.6);bend+=(vec3(soft(vAt.xz*2.3),.5,soft(vAt.zx*2.1+4.))-.5)*.4*near;
}else if(kind==21.){
  // Reed: stalks down the slope, layer above layer, weathered grey and with moss.
  float near_=1.-smoothstep(.03,.14,wide),stalk=soft(vec2(vWall.x*34.,vWall.y*2.3)),tuft=cloud(vec2(vWall.x*5.,vWall.y*1.1)),layer=fract(vWall.y/.46+(tuft-.5)*1.3);
  ink*=.62+.5*tuft+.3*big;ink*=1.+(stalk-.5)*.55*near_;ink*=1.-(1.-smoothstep(0.,.3,layer))*.07*(1.-smoothstep(.1,.4,wide));
  ink=mix(ink,ink*vec3(.82,.98,.6),smoothstep(.5,.72,mid)*.4);bend+=along*(stalk-.5)*.5*near_;bend.y-=(1.-smoothstep(0.,.3,layer))*.06*near_;
}
else if(kind==27.){
  // Smooth casing: large blocks set so closely that a joint is only a hair. u and v count blocks and courses.
  float row=floor(vWall.y),x=vWall.x*(.8+.4*hash(vec2(row,3.)))+hash(vec2(row,24.))*7.;vec2 cell=vec2(fract(x),fract(vWall.y)),edge=min(cell,1.-cell);float fine=1.-smoothstep(.06,.4,wide),line=1.-smoothstep(.008,.02+wide*1.3,min(edge.x*1.6,edge.y));
  ink*=.9+.1*big+.07*(mid-.5);ink*=1.+(hash(vec2(floor(x)+row*17.,row))-.5)*.09*fine;ink*=1.-line*.26*fine;
}
else if(kind==23.){
  // Wattle: rods that run before one stake and behind the next.
  float fine=1.-smoothstep(.012,.05,wide),rod=vWall.y/.05,row=floor(rod),x=vWall.x/.38+mod(row,2.),over=sin(x*3.1416),f=fract(rod)*2.-1.;
  ink*=.76+.5*cloud(vec2(vWall.x*.8,vWall.y*4.));ink*=1.+(hash(vec2(row,floor(x)))-.5)*.4*fine;ink*=mix(.8,(.66+.42*over)*(1.-.6*f*f*f*f),fine);
  if(abs(face.y)<.8)bend.y+=f*.5*fine;bend+=along*cos(x*3.1416)*.3*fine;
}else if(kind==24.){
  // Clay on wattle: patched, cracked by drying, darkened by splashes at the foot. v counts from the floor.
  float near_=1.-smoothstep(.01,.05,wide),patch_=smoothstep(.52,.6,cloud(vWall*.8+7.)),crack=1.-smoothstep(0.,.02+wide*.5,abs(soft(vWall*3.1+mid*3.)-.5));
  ink*=.8+.26*mid+.12*(big-.5);ink=mix(ink,ink*vec3(1.14,1.08,.97),patch_*.6);ink*=1.-.26*crack*near_*(1.-patch_);ink*=.94+.12*soft(vWall*vec2(9.,26.));
  ink*=1.-.34*(1.-smoothstep(0.,.55,vWall.y+(mid-.5)*.5));bend+=along*(soft(vWall*4.)-.5)*.3*near_;
}else if(kind==25.){
  // Open ground, by the place in space: earth with mud and straw where the colour is brown, grass where it is green. u above 10000: earth that turns to grass, the rest its share.
  vec2 p=vAt.xz;float wide_=length(fwidth(p)),near_=1.-smoothstep(.05,.3,wide_),spots=cloud(p*.33),fine_=cloud(p*1.9),grit=soft(p*8.);
  if(vWall.x>1e4)ink=mix(ink,vec3(.205,.29,.08),smoothstep(.4,.62,vWall.x-1e4+(spots-.5)*.9+(fine_-.5)*.5));
  float turf=smoothstep(.98,1.12,ink.g/max(ink.r,1e-4));ink*=.8+.34*spots+.3*(fine_-.5)+.34*(grit-.5)*near_;
  ink=mix(ink,ink*mix(vec3(.6,.55,.5),vec3(1.2,1.05,.8),turf),smoothstep(.5,.72,spots)*.6);
  ink=mix(ink,vec3(.42,.35,.19),step(.982,hash(floor(vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)*vec2(4.2,26.))))*near_*(1.-turf)*.45);ink*=1.+(soft(p*21.)-.5)*.7*turf*near_;
  bend+=(vec3(grit,0.,soft(p*7.+5.))-.5)*vec3(1.,0.,1.)*mix(.5,.9,turf)*near_;
}
else if(kind==17.){
  // The front of a town house: u counts its bays, v its floors.
  vec2 c=fract(vWall),cell=floor(vWall);float a=max(wide,.012),low=step(vWall.y,1.),tone=hash(cell+vInk.xy*40.);
  vec2 q=abs(c-vec2(.5,mix(.5,.47,low)))-mix(vec2(.19,.27),vec2(.23,.33),low);float d=max(q.x,q.y),there=step(0.,vWall.y)*(1.-smoothstep(.3,.9,wide));
  ink*=.84+.18*big+.14*mid;ink*=1.-(1.-smoothstep(.03,.03+a,c.y))*.14*there;ink=mix(ink,ink*.72,1.-smoothstep(0.,.22,vWall.y));
  float frame=1.-smoothstep(.035,.035+a,d),pane=1.-smoothstep(-a*.5,a*.5,d),bar=1.-smoothstep(.012,.012+a,min(abs(c.x-.5),abs(c.y-.6)));
  ink=mix(ink,vec3(.72,.69,.62),frame*.8*there);ink=mix(ink,mix(vec3(.035,.045,.055),vec3(.2,.26,.32),tone*tone),pane*there);ink=mix(ink,vec3(.62,.6,.54),pane*bar*there*.75);ink=glaze(ink,ink,pane*there*(1.-bar*.75));
  ink*=1.-smoothstep(.3,.9,wide)*.22;
}
else if(kind==22.){
  // The front of an apartment house in Paris: u counts its bays, and in its hundreds its floors, v the floors. Shops or a gate below, two
  // floors with deep joints, the noble floor with hoods and a balcony, a balcony under the cornice and the top floor in a roof of zinc.
  float floors=floor(vWall.x/512.),a=max(wide,.012),there=step(0.,vWall.y)*(1.-smoothstep(.3,.9,wide)),fine=1.-smoothstep(.03,.12,wide);
  vec2 w=vec2(mod(vWall.x,512.),vWall.y),c=fract(w)-vec2(.5,0.),cell=floor(w);float level=cell.y,tone=hash(cell+vInk.xy*40.),own=hash(vInk.xz*70.+floors);
  float roof_=step(floors-1.,vWall.y),shop=step(vWall.y,1.),lower=step(vWall.y,2.)*(1.-shop),noble=step(1.5,level)*step(level,2.5),upper=step(floors-2.5,level)*(1.-roof_)*step(4.,floors),balcony=max(noble,upper);
  vec3 pale=ink*1.22+.02,zinc=vec3(.2,.235,.27);
  ink*=.88+.14*big+.12*mid;ink*=1.+fine*.1*(hash(floor(vec2(w.x*2.6+.5*mod(floor(w.y*7.),2.),w.y*7.)))-.5);
  float course=fract(w.y*5.);ink*=1.-.36*max(shop,lower)*step(.88,course)*(1.-smoothstep(.05,.2,wide));
  float half_=.19-.02*roof_,low=mix(.07,.17,max(lower,roof_)),high=.83-.05*lower-.1*roof_;vec2 q=vec2(abs(c.x)-half_,abs(c.y-(low+high)*.5)-(high-low)*.5);float d=max(q.x,q.y);
  float frame=1.-smoothstep(.05,.05+a,d),pane=1.-smoothstep(-a*.5,a*.5,d),bar=1.-smoothstep(.012,.012+a,min(min(abs(c.x),abs(abs(c.x)-half_+.012)),abs(c.y-mix(low,high,.74))));
  // Zinc with its seams, dormers with a small gable of stone.
  ink=mix(ink,zinc*(.86+.3*mid)*(1.+.3*(step(.9,fract(w.x*4.4))-.5*step(fract(w.x*4.4),.12))*fine),roof_);
  float gable=step(high,c.y)*step(c.y,high+.17*(1.-abs(c.x)/(half_+.1)));frame=max(frame,gable*roof_);
  ink=mix(ink,pale,frame*.85*there*(1.-lower*.6));
  float hood=step(abs(c.x),half_+.1)*max(step(high+.06,c.y)*step(c.y,high+.1),step(.5,fract(cell.x*.5+.25))*step(high+.09,c.y)*step(c.y,high+.09+.055*(1.-abs(c.x)/(half_+.1))));
  ink=mix(ink,pale*1.06,hood*noble*there);ink*=1.-.35*noble*there*step(abs(c.x),half_+.09)*step(high+.035,c.y)*step(c.y,high+.06);
  ink=mix(ink,pale*1.03,step(abs(c.x),.035+.02*c.y)*step(high-.01,c.y)*step(c.y,high+.075)*there*(1.-roof_));
  vec2 g=vec2(abs(abs(c.x)-.5),(c.y-.5)*.55);float leaf=step(length(g-vec2(0.,.05+.03*sin(c.y*60.))),.045+.018*sin(c.y*90.))*step(.3,c.y)*step(c.y,.74);ink*=1.+noble*fine*leaf*.25;
  pane*=1.-shop;ink=mix(ink,mix(mix(vec3(.035,.045,.055),vec3(.2,.26,.32),tone*tone),vec3(.42,.4,.36),step(.45,tone)*step(tone,.7)*smoothstep(.03,half_,abs(c.x))*.6),pane*there);ink=mix(ink,vec3(.6,.58,.52),pane*bar*there*.8);
  // Folding shutters on some houses, railings of cast iron, blocks below the cornice.
  ink=mix(ink,vec3(.5,.49,.45)*(1.-.2*step(.5,fract(c.y*30.))*fine),step(abs(abs(c.x)-half_-.03),.028)*step(low,c.y)*step(c.y,high)*step(own,.4)*(1.-shop)*(1.-lower)*(1.-roof_)*there);
  float r=c.y-low;vec2 o=vec2(fract(c.x*9.)-.5,(r-.13)*9.);float iron=max(max(step(.245,r)*step(r,.262),step(0.,r)*step(r,.014)),step(0.,r)*step(r,.25)*max(step(abs(length(o)-.33),.09),step(.44,abs(o.x))*step(.3,abs(o.y))));
  ink=mix(ink,vec3(.02,.02,.022),step(abs(c.x),mix(half_+.02,.5,balcony))*(1.-lower)*(1.-shop)*(1.-roof_)*there*mix(step(0.,r)*step(r,.25)*.4,iron,fine));
  // Shops of painted wood with a sign, and a gate for carriages.
  float gate=step(abs(mod(cell.x,7.)-3.),.1),arch=length(vec2(c.x,max(0.,c.y-.56)))-.3;vec3 timber=own<.25?vec3(.05,.12,.09):own<.5?vec3(.25,.05,.045):own<.75?vec3(.05,.07,.13):vec3(.07,.06,.055);
  vec3 front=mix(c.y<.2?timber*1.5:mix(vec3(.05,.045,.04),vec3(.3,.25,.17),.5*tone),timber*1.3,max(step(.38,abs(c.x)),step(abs(c.x),.012)));front=mix(front,timber*1.2,step(.7,c.y));front=mix(front,vec3(.68,.55,.3),step(.745,c.y)*step(c.y,.795)*step(abs(c.x),.26)*step(.35,fract(c.x*17.))*fine*.8);
  front=mix(front,vec3(.055,.09,.07)*(1.-.6*step(abs(c.x),.008)),gate);ink=mix(ink,front,shop*there*mix(step(abs(c.x),.44)*step(c.y,.84),1.-smoothstep(0.,a,arch),gate));
  ink*=1.+there*(.12*step(.955,c.y)-.26*step(.915,c.y)*step(c.y,.955))*(1.-roof_);ink*=1.-.25*upper*step(.87,c.y)*step(c.y,.915)*step(.5,fract(c.x*12.))*fine;
  ink=glaze(ink,ink,pane*there*(1.-bar*.75));ink*=1.-smoothstep(.3,.9,wide)*.2;
}
else if(kind==29.||kind==30.){
  // Cast bronze and gold (29): the colour lies in what it mirrors, see glowing. A greenish ink is old bronze, dull and streaked by rain.
  // Giant statues (30) show the courses they were cast in, with plates that differ a little and seams between them.
  float old=smoothstep(1.24,1.06,vInk.r/max(vInk.g,.01)),run=cloud(vec2(vAt.x*1.3+vAt.z*1.1,vAt.y*.12));
  if(kind==30.){
    float row=floor(vWall.y/1.45),x=vWall.x/2.1+hash(vec2(row,5.)),col=floor(x);vec2 cell=vec2(fract(x)*2.1,fract(vWall.y/1.45)*1.45),edge=min(cell,vec2(2.1,1.45)-cell);
    float tone=hash(vec2(col+row*13.,row)),far_=1.-smoothstep(.15,.6,wide),line=1.-smoothstep(.02,.03+wide*1.3,edge.y),post=1.-smoothstep(.015,.025+wide*1.3,edge.x);
    ink*=1.+(tone-.5)*.2;ink*=1.-max(line*.42,post*.13)*far_;bend.y+=(cell.y<.7?-1.:1.)*(1.-smoothstep(0.,.07,edge.y))*.3*far_;
  }
  ink*=.8+.4*mid;ink=mix(ink,ink*vec3(.55,.5,.42),(1.-smoothstep(.35,.9,air))*.6);
  ink=mix(ink,mix(ink*.5,vec3(.16,.27,.2),smoothstep(.45,.75,run)),old*smoothstep(.42,.7,run*.6+mid*.4)*.75);bend+=(vec3(soft(vAt.zy*3.1),soft(vAt.xz*2.7),soft(vAt.xy*3.3))-.5)*(.05+.16*old);
  ink=glaze(ink,ink,mix(.62,.14,old));ink*=mix(.62,1.,old);
}
else if(kind==16.){
  // Slow swell, short waves and the sky at a low angle; far off the waves lie flat, so that nothing flickers.
  vec2 p=vAt.xz;vec3 eye=cameraPosition-vAt;float d=length(eye),calm=1.-smoothstep(90.,700.,d),swell=soft(p*vec2(.05,.09)+cloud(p*.013)*2.),chop=soft(p*vec2(.34,.6)+swell*2.),w=cloud(p*1.3);
  ink*=.8+.2*cloud(p*.008)+.24*(swell-.5)+(.4*(chop-.5)+.3*(w-.5))*calm;
  float bank=bankAt(vAt,.8+.85*swell);
  ink=mix(ink,ink*vec3(.63,.78,.67),bank*(.6+.4*chop));
  bend+=vec3(w+chop-1.,0.,soft(p.yx*1.7)-.5)*.19*calm*(1.-bank*.45);
  float glance=1.-clamp(dot(eye/max(d,.01),normalize(face+bend*.35)),0.,1.);
  ink=glaze(ink,vec3(.44,.55,.61),(.075+.78*pow(glance,4.2))*(1.-bank*.22));
}
if(floor_)ink*=laidOut(lain,wide,mid,(1.-smoothstep(.15,.9,wide))*(kind==20.?1.:.85),kind==20.?1.:.8);
`
/**
 * Egyptian relief and script, kind 26, for a castle with `signs`, the drawing of egyptArt.js. u and v say what stands there, see egyptian() in
 * egypt.js: 64 u is painted 1, lines instead of columns 2, wide figure 4; 16 v is the cell of a figure, or 0 for script, where each unit is one square.
 */
export const carving=`
uniform sampler2D uSigns;
vec4 carvedCell(vec2 cell,vec2 q,float n,vec2 dx,vec2 dy){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);vec2 s=vec2(1.,-1.)/n;return textureGrad(uSigns,vec2(0.,1.)+(cell+clamp(q,.004,.996))*s,dx*s,dy*s);}
vec4 carvedName(float i,vec2 q,vec2 dx,vec2 dy){return carvedCell(vec2(mod(i,8.),floor(i/8.)),q,8.,dx,dy);}
const float WHOLE[14]=float[14](0.,1.,2.,3.,11.,13.,15.,16.,17.,18.,19.,20.,27.,30.),LEVEL[10]=float[10](5.,6.,7.,8.,9.,10.,21.,24.,25.,28.),SLIM[8]=float[8](4.,12.,14.,22.,23.,26.,29.,31.);
vec4 carvedScript(vec2 p,bool lines,vec2 dx,vec2 dy){
  vec2 cell=floor(p),q=p-cell;
  if(lines){if(hash(cell*3.+5.)>.88)return carvedName(NAMES+step(.5,q.x),vec2(.25+.5*fract(q.x*2.),q.y),dx,dy);}
  else{float g=floor(p.y/7.),from=7.*g+floor(hash(vec2(cell.x+.5,g))*5.);if(hash(vec2(g,cell.x*3.1))>.4&&p.y>=from&&p.y<from+2.)return carvedName(NAMES+step(.5,hash(vec2(cell.x,g+7.))),vec2(.25+q.x*.5,(p.y-from)*.5),dx*.5,dy*.5);}
  float t=hash(cell*1.7+2.),s;
  if(t<.36){q=(q-.5)*1.06+.5;s=WHOLE[int(hash(cell+9.)*13.99)];}
  else if(t<.72){float h=step(.5,q.y);s=LEVEL[int(hash(cell+h*5.3+3.)*9.99)];q=vec2((q.x-.5)*1.08+.5,.25+.5*fract(q.y*2.));}
  else{float h=step(.5,q.x);s=SLIM[int(hash(cell+h*4.7+13.)*7.99)];q=vec2(.25+.5*fract(q.x*2.),(q.y-.5)*1.06+.5);}
  return carvedCell(vec2(mod(s,16.),floor(s/16.)),q,16.,dx,dy);
}
vec4 carvedAt(vec2 p,float set,float mode,vec2 dx,vec2 dy){
  if(set<.5)return carvedScript(p,mod(mode,4.)>1.5,dx,dy);
  float n=set+(mode>3.5?floor(p.x):0.);return carvedName(n,vec2(fract(p.x),p.y),dx,dy);
}
`
export const carved=`else if(kind==26.){
  float mode=floor(vWall.x/64.),set=floor(vWall.y/16.);vec2 at=vWall-vec2(mode*64.,set*16.),dx=dFdx(vWall),dy=dFdy(vWall);bool script=set<.5;
  float run=abs(face.y)<.6?cloud(vec2(dot(vAt,along)*1.7,vAt.y*.09)):.5,side=sign(dot(dFdx(vAt),along)*dx.x+dot(dFdy(vAt),along)*dy.x);
  vec3 stone=ink*(.7+.42*big+.16*(mid-.5)+.24*(run-.5));bend+=along*(grain(vAt*5.,face)-.5)*.2*near;
  float rim=max(script?.03:.012,wide*.9),fine=1.-smoothstep(script?.16:.06,script?.5:.2,wide);vec4 c=carvedAt(at,set,mode,dx,dy);
  float east=carvedAt(at+vec2(rim,0.),set,mode,dx,dy).a,south=carvedAt(at+vec2(0.,rim),set,mode,dx,dy).a;vec2 fall=vec2(east-c.a,south-c.a);
  if(script){float line=mod(mode,4.)>1.5?at.y:at.x,e=abs(fract(line+.5)-.5);float l=1.-smoothstep(.012,.012+wide,e);stone*=1.-.4*l;}
  vec3 own=c.rgb/max(c.a,.02);float dark=1.-smoothstep(.02,.09,dot(own,vec3(.4)));
  if(mod(mode,2.)>.5)ink=mix(stone*1.05,own*(.72+.42*big+.2*(mid-.5)),c.a*.94);
  else ink=stone*(1.-c.a*(.1+.34*dark*fine));
  ink*=1.-min(length(fall),1.)*.42*fine;bend+=(along*fall.x*side+(abs(face.y)<.8?vec3(0.,-1.,0.):vec3(0.))*fall.y)*.75*fine;
}
`
export const land=`
float big=cloud(vAt.xz*.012),mid=cloud(vAt.xz*.11+big*5.),fine=cloud(vAt.xz*1.1),steep=1.-face.y;
vec3 ink=mix(uGrass,uDry,smoothstep(.3,.68,mid*.55+big*.5));ink=mix(ink,uSoil,smoothstep(.5,.72,fine*.35+mid*.65)*.65);
float rocks=smoothstep(.16,.42,steep+(fine-.5)*.25);ink=mix(ink,uRock*(.75+.5*cloud(vAt.xy*vec2(.7,2.4)+vAt.z*.7)),rocks);
// What can be told apart from where the eye is: grass and sand, loose stones, beds and clefts of rock. Everything fades before it gets smaller than a pixel.
vec2 at_=vec2(dot(vAt.xz,uLay),dot(vAt.xz,vec2(-uLay.y,uLay.x)));
float pixel_=max(length(dFdx(vAt.xz)),length(dFdy(vAt.xz)))+1e-5,seen_=1.-smoothstep(.1,.8,pixel_),close_=1.-smoothstep(.03,.16,pixel_);
float turf=smoothstep(.98,1.1,uGrass.g/max(uGrass.r,1e-4)),town=(1.-turf)*(1.-smoothstep(.2,.32,(uGrass.r-uGrass.b)/max(uGrass.r,1e-4)));
vec3 dent=vec3(0.);
if(seen_>0.){
  float open_=1.-rocks,tuft=soft(vAt.xz*2.7+mid*3.),blade=close_>0.?soft(vAt.xz*vec2(17.,9.)+tuft*2.):.5;
  // Grass: tussocks, darker where it stands high, worn thin in places.
  float high=smoothstep(.5,.66,cloud(vAt.xz*.37+21.)),lawn=turf*open_;
  ink*=1.+lawn*seen_*((tuft-.5)*(.42+.3*high)-.2*high)+lawn*close_*(blade-.5)*.5;
  dent+=vec3(tuft-.5,0.,blade-.5)*lawn*seen_*.5;
  // Sand: ripples across the wind, that part and join.
  float sand=(1.-turf)*(1.-town)*open_,wave_=vAt.x*.8+vAt.z*.6+(mid-.5)*3.,ripple=sin(wave_*9.+soft(vAt.xz*1.3)*4.),dune=sin(wave_*1.1+big*9.);
  ink*=1.+sand*(.07*dune*seen_+.1*ripple*close_*smoothstep(.35,.6,mid));dent+=vec3(.8,0.,.6)*sand*(.16*ripple*close_+.1*dune*seen_);
  // Loose stones, more of them below rock and on bare earth.
  float bare=clamp(rocks+(1.-turf)*.35+smoothstep(.5,.72,fine*.35+mid*.65)*.5,0.,1.)*(1.-town)*(1.-smoothstep(.3,.5,steep));
  if(bare>.05){
    vec4 one=strewn(vAt.xz,1.9,.34*bare),two=strewn(vAt.xz+40.,.62,.4*bare);float n=one.x*(1.-smoothstep(.12,.4,pixel_)),m=two.x*close_*(1.-n);
    ink=mix(ink,uRock*(.62+.75*one.y)*(1.+.25*(one.w-one.z)),n*.85);ink=mix(ink,uRock*(.6+.7*two.y)*(1.+.25*(two.w-two.z)),m*.8);
    dent+=vec3(one.z,0.,one.w)*n*.7+vec3(two.z,0.,two.w)*m*.6;
  }
  if(rocks>.02){
    float bed=grain(vAt*vec3(.35,1.35,.35)+mid*2.,face),chip=soft(vAt.xz*3.1+vAt.y*2.3);
    float cleft=1.-smoothstep(0.,.03+pixel_*.12,abs(grain(vAt*vec3(.24,.6,.24)+big*2.,face)-.5));
    ink*=1.+rocks*seen_*(.55*(bed-.5)+.3*(chip-.5)*close_-.38*cleft);dent+=(vec3(bed,chip,soft(vAt.zy*2.9))-.5)*rocks*seen_*.9;
  }
}
float d=length(vAt.xz);
// Fields and groves on the gentle ground further away.
vec2 plot=vAt.xz/vec2(92.,61.)+cloud(vAt.xz*.003)*4.;float tone=hash(floor(plot));vec2 e=min(fract(plot),1.-fract(plot));
float field=smoothstep(330.,620.,d)*(1.-smoothstep(.05,.2,steep))*uFields;ink=mix(ink,mix(ink,mix(uGrass*.72,uDry*1.12,tone),.72),field);
// Each field is ploughed its own way.
if(field>0.){float way_=tone*19.,row_=dot(vAt.xz,vec2(cos(way_),sin(way_))),apart=mix(3.,7.,fract(tone*7.));ink*=1.+field*.16*sin(row_*6.2832/apart)*(1.-smoothstep(.16,.5,pixel_/apart));}
ink*=1.-field*.3*(1.-smoothstep(.0,.045,min(e.x,e.y)))*(1.-smoothstep(2000.,5000.,d));
float grove=smoothstep(.56,.7,cloud(vAt.xz*.006+9.)*.7+soft(vAt.xz*.05)*.3)*smoothstep(280.,520.,d);ink=mix(ink,uTree*(.6+.8*soft(vAt.xz*.17)),grove*.8);
vec4 lies=max(abs(vAt.x),abs(vAt.z))<uAround*.5?texture2D(uPlan,vAt.xz/uAround*vec2(1.,-1.)+.5):vec4(0.);
ink=mix(ink,uTree*(.55+.5*mid),lies.b*.85*(1.-rocks));
// Courts between walls and the streets of a town are laid with small stones, in fields between gutters; open ways and squares are gravel,
// with such stones only along the houses, where the water drips from the roofs.
float trod=smoothstep(.35,.65,lies.r+(fine-.5)*.2),narrow=1.-smoothstep(.72,.76,air+(mid-.5)*.03),laid=max(town*(1.-trod),trod*max(town,narrow))*(1.-rocks);
if(trod>0.){
  vec3 way=uPath*(.84+.2*fine)*(.92+.16*mid);
  if(seen_>0.){
    // Gravel: grit, puddled hollows, and tracks that run on for some metres.
    float grit=close_>0.?soft(at_*13.):.5,track=soft(vec2(at_.x*.07,at_.y*.9)+mid)*.6+soft(vec2(at_.x*.13,at_.y*3.1))*.4,hollow=smoothstep(.6,.74,cloud(vAt.xz*.21+13.));vec4 pebble=strewn(vAt.xz,.33,.5);
    way*=1.+seen_*(.3*(track-.5)-.14*hollow)+close_*(.5*(grit-.5)+pebble.x*(pebble.y-.35)*.5);dent+=vec3(grit-.5,0.,soft(at_*11.+5.)-.5)*.5*close_*trod;
  }
  // Grass grows in from the edge.
  ink=mix(ink,way,trod*.94);ink*=1.-.16*seen_*trod*(1.-trod)*4.*turf;
}
if(laid>.01){
  vec3 stone_=mix(uPath,uGrass,town)*(.86+.16*mid);
  stone_*=laidOut(at_,pixel_,mid,seen_,1.);
  float fine_=1.-smoothstep(.07,.22,pixel_);
  if(fine_>0.){
    vec3 one=setts(at_,vec2(.34,.25));float joint=(1.-smoothstep(.012,.03+pixel_*.6,one.x))*min(1.,.05/max(pixel_,.05));
    stone_*=1.+fine_*(.42*(one.y-.5)+.1*(one.z-.5));stone_=mix(stone_,mix(uSoil*.5,uTree*.9,smoothstep(.5,.7,mid)*turf),joint*fine_*.6);
    dent+=vec3(one.y-.5,0.,one.z-.5)*.22*fine_*laid;
  }
  ink=mix(ink,stone_,laid*.95);
}
// Keep the surveyed bank in place. Vary only the damp soil at its margin.
float footprint=max(.07,fwidth(lies.g)*.55),margin=lies.g+(fine-.5)*.12;
float wet=smoothstep(.5-footprint,.5+footprint,margin)*(1.-smoothstep(.1,.25,steep));
float bank=smoothstep(.03,.35,lies.g)*(1.-smoothstep(.56,.94,lies.g));
ink=mix(ink,mix(uSoil*.62,uGrass*.76,smoothstep(.32,.68,mid)),bank*(1.-rocks)*.8);
air=mix(1.,air,.6);ink*=mix(.78+.44*fine,.94+.12*fine,max(trod,laid));
if(wet>0.){
  float glance=1.-clamp(normalize(cameraPosition-vAt).y,0.,1.);
  float contact=max(bank,bankAt(vAt,.75+mid));
  ink=mix(ink,uWater*(.8+.4*mid)*mix(vec3(1.),vec3(.66,.8,.68),contact),wet);
  ink=glaze(ink,vec3(.55,.66,.74),(.068+.77*pow(glance,4.))*wet*(1.-.3*contact));
}
bend+=dent*(1.-wet)+(1.-wet*.8)*(1.-.75*max(trod,laid))*vec3(soft(vAt.xz*2.3)-.5,0.,soft(vAt.zx*2.1+4.)-.5)*.5*(1.-smoothstep(40.,260.,length(vAt-cameraPosition)));
`
/** The same out to the edge of the near land, before the mountains, and finer again around the places in focus. */
function nearLines(reach,focus){
  const out=[],step=x=>Math.min(30,2.3+.17*Math.max(0,Math.abs(x)-reach),...focus.map(f=>5+.17*Math.max(0,Math.abs(x-f)-110)))
  for(let x=-HALF;x<HALF-1;x+=step(x))out.push(x)
  return [...out,HALF]
}
// A castle's "sea" also represents lakes, rivers and moats. Only add
// breaking waves on the exposed coasts. Enclosed waters stay calm.
const exposed=new Set(['bamburgh','dover','atlit','byblos','sidonsea','hammershus','lyngvig','sanjuan','sancristobal','morrohavana','pharos','kronborg','miramare','rhodes','stelmo'])
export const surfOf=castle=>castle.sea?.surf??(exposed.has(castle.id)?1:0)

/** The level of the largest still water of a castle and the box around it, or null. */
function poolOf(sheets,sea,around,ground,reach){
  if(sea)return {y:sea.y,box:new T.Box3(new T.Vector3(-3000,sea.y,-3000),new T.Vector3(3000,sea.y,3000))}
  const levels=new Map(),v=new T.Vector3()
  for(const s of sheets)for(let i=0;i<s.n;i+=3)if(s.colour[i*4+3]===WATER){
    const a=s.at,k=i*3,size=Math.abs((a[k+3]-a[k])*(a[k+8]-a[k+2])-(a[k+6]-a[k])*(a[k+5]-a[k+2])),y=Math.round(a[k+1]*10)/10,l=levels.get(y)||{y:a[k+1],size:0,box:new T.Box3()}
    l.size+=size;for(let j=0;j<9;j+=3)l.box.expandByPoint(v.set(a[k+j],a[k+j+1],a[k+j+2]));levels.set(y,l)
  }
  // Moats of a survey are painted on the land.
  const wet=around?.areas.filter(([kind])=>kind===1).map(([,rings])=>rings)||[],step=Math.max(3,reach/45)
  if(wet.length)for(let x=-reach*1.5;x<reach*1.5;x+=step)for(let z=-reach*1.5;z<reach*1.5;z+=step)if(wet.some(rings=>rings.reduce((odd,ring)=>odd!==within(ring,x,z),false))){
    const y=ground(x,z),key=Math.round(y*2)/2,l=levels.get(key)||{y,size:0,box:new T.Box3()}
    l.size+=step*step;l.box.expandByPoint(v.set(x,y,z));levels.set(key,l)
  }
  return [...levels.values()].sort((a,b)=>b.size-a.size).find(l=>l.size>200)||null
}
/** The way most walls of a castle run, for the rows of its paving: [cos, sin] of the bearing, the same for walls at right angles. */
export function layOf(sheets){
  const turns=new Float64Array(90)
  for(const {part,loose,n,at,normal} of sheets)if(part==='solid'&&!loose)for(let i=0;i<n;i+=3){
    const k=i*3,x=normal[i*4],y=normal[i*4+1],z=normal[i*4+2]
    if(Math.abs(y)>Math.hypot(x,z)*.1)continue
    const a=[at[k+3]-at[k],at[k+4]-at[k+1],at[k+5]-at[k+2]],b=[at[k+6]-at[k],at[k+7]-at[k+1],at[k+8]-at[k+2]]
    turns[(Math.round(Math.atan2(z,x)/rad)+360)%90]+=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
  }
  const near=i=>turns[(i+89)%90]+2*turns[i]+turns[(i+1)%90],best=turns.reduce((top,_,i)=>near(i)>near(top)?i:top,0)*rad
  return [Math.cos(best),Math.sin(best)]
}
/** beyond: what beyond() of beyond.js gives, or nothing. */
export function castleStage(host,castle,buffer,{small=false,onPick,onMove,beyond=null,folk,raised}={}){
  const others=(beyond?.others||[]).map(o=>({...o,...raise(o.castle,o.buffer,{forest:true})})),away=beyond&&{...beyond,others},alps=beyond?.land
  const {ground:near_,sheets,around,trees:grown}=raise(castle,buffer,{forest:true,folk,widen:away&&(own=>wider(own,away))}),reach=castle.reach||150,hazy=(castle.haze||.000115)*(alps?.35:1)
  // For a walk: the castle as numbers, before they go to the graphics card.
  raised?.({ground:near_,sheets})
  // Where the castle shares its land with others, the land of all of them takes the place of its own, see regionView.js.
  let region=null
  const ground=(x,z,year)=>region?region.ground(x,z):near_(x,z,year)
  // Trees set by chance make room for the woods of the pictures and for the trees at the other castles. jungle: leafy woods up to where `clear` ends.
  const close=castle.jungle?castle.clear:(x,z)=>Math.max(Math.abs(x),Math.abs(z))<246,trees=[...alps&&!beyond.own?grown.filter(t=>close(t.x,t.z)):grown,
    ...others.flatMap(o=>o.trees.filter(t=>close(t.x,t.z)).map(t=>({...t,x:t.x+o.x,y:t.y+o.y,z:t.z+o.z}))),
    ...alps&&!beyond.own?wild(alps,ground,(x,z)=>close(x,z)||castle.clear?.(x,z)||others.some(o=>close(x-o.x,z-o.z)),small?16:11,castle.jungle):[]]
  const renderer=new T.WebGLRenderer({antialias:true,stencil:true,powerPreference:'high-performance'}),canvas=renderer.domElement
  renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=castle.bright||.98
  host.append(canvas);canvas.tabIndex=0
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1.5,1,alps?HORIZON*1.5:30000)
  // The haze itself is painted by the materials; this only switches it on.
  scene.fog=new T.FogExp2('#dfe3dd',hazy)
  const heights=new T.WebGLRenderTarget(MAP,MAP,{type:T.HalfFloatType,format:T.RedFormat,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
  const field=[...castle.field||[0,0,reach*2,reach*2]],feet=heights.clone(),still=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:small?0:4}),way=new T.Vector3(),colours=Object.fromEntries(['uHigh','uLow','uGlow','uCloud','uCloudShade'].map(n=>[n,{value:new T.Color()}])),light={...colours,uSun:{value:way},uStars:{value:0}}
  const uniforms={...light,uHaze:{value:new T.Vector3()},uLamps:{value:0},uFeet:{value:feet.texture},uMirror:{value:still.texture},uStill:{value:new T.Vector4()},uHeights:{value:heights.texture},uField:{value:new T.Vector4(...field)},uAir:{value:1},uLay:{value:new T.Vector2(...layOf(sheets))},...Object.fromEntries(Object.entries({...soil,...castle.soil}).map(([n,c])=>[n,{value:new T.Color(c)}])),uFields:{value:castle.fields??1},uAround:{value:around?SIDE:0},uPlan:{value:null},...castle.fade&&{uFade:{value:new T.Vector2(...castle.fade)}}}
  const keep=[],own=x=>{keep.push(x);return x}
  if(around){const t=own(new T.CanvasTexture(plan(around,small?1024:2048)));t.anisotropy=8;uniforms.uPlan.value=t}
  if(alps){
    const t=own(new T.Texture(beyond.picture));Object.assign(t,{colorSpace:T.SRGBColorSpace,flipY:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,anisotropy:small?2:8,needsUpdate:true})
    uniforms.uLandscape={value:t};uniforms.uBeyond={value:new T.Vector2(beyond.from-10,beyond.from+70)}
  }

  // Light by time of day, see src/daylight.js: sun or moon, and the sky. castle.sun, air and haze belong to the day.
  const usual=castle.sun||[232,38],sun=new T.DirectionalLight(),around_=new T.HemisphereLight(),c=[...castle.shade||[0,0,reach*1.25]]
  const round_=n=>[...Array(n).keys()].map(i=>i*2*Math.PI/n),valley=Math.min(...[1,2,3].flatMap(k=>round_(12).map(a=>ground(c[0]+Math.sin(a)*reach*k,c[1]+Math.cos(a)*reach*k)))),foot=ground(c[0],c[1])
  /** How high the hills stand in a direction, in degrees. A low sun has to come over them. */
  const hills=from=>Math.max(...[1.6,2.2,3,4,5,6.5].map(k=>Math.atan2(ground(c[0]+Math.sin(from*rad)*reach*k,c[1]-Math.cos(from*rad)*reach*k)-foot,reach*k)/rad))
  let time='day',given=null
  const dim={value:1}
  function setTime(id,own=given){
    const day=id==='day',now=daylight(id,{from:castle.home[1],usual:own||usual,hills})
    time=id;given=own
    way.set(...now.way);sun.position.set(c[0],0,c[1]).addScaledVector(way,Math.max(900,c[2]*3));sun.color.set(now.sun);sun.intensity=now.strong
    // Low sunlight crosses more air. Retain the preset colours at dusk and night.
    const altitude=T.MathUtils.smoothstep(way.y,.08,.72)
    if(day){
      sun.color.lerp(new T.Color('#ffd39a'),.5*(1-altitude))
      sun.intensity*=.84+.16*altitude
    }
    around_.color.set(now.sky);around_.groundColor.set(now.earth);around_.intensity=now.fill*(day?1.08-.08*altitude:1)
    for(const [n,colour] of [['uHigh',day&&castle.air?.[0]||now.high],['uLow',day&&castle.air?.[1]||now.low],['uGlow',now.glow],['uCloud',now.cloud],['uCloudShade',now.cloudShade]])colours[n].value.set(colour)
    light.uStars.value=now.stars;uniforms.uLamps.value=now.lit;dim.value=1-now.lit*.8;uniforms.uHaze.value.set(hazy*1.5*now.haze,now.mist*.0007,valley)
    dirty=true
  }
  /** The sun of a sight, [bearing, height], or none. It counts by day. */
  const setSun=own=>{if((own||null)!==given)setTime(time,own||null)}
  let dirty=true
  setTime('day');sun.target.position.set(c[0],0,c[1]);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-c[2],right:c[2],top:c[2],bottom:-c[2],near:300,far:Math.max(1500,c[2]*5)});sun.shadow.mapSize.set(small?2048:4096,small?2048:4096);sun.shadow.bias=-.0002;sun.shadow.normalBias=.12;sun.shadow.radius=small?1.4:2.2
  scene.add(sun,sun.target,around_)
  const dome=new T.Mesh(own(new T.SphereGeometry(24000,24,16)),own(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:light,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform vec3 uHigh,uLow,uGlow,uSun,uCloud,uCloudShade;uniform float uStars;${noise}${airs}${heavens}
void main(){gl_FragColor=vec4(firmament(normalize(v),uHigh,uLow,uGlow,uSun,uCloud,uCloudShade,uStars),1.);
#include <colorspace_fragment>
}`})))
  dome.renderOrder=-6;scene.add(dome)

  // The castle.
  const clip=new T.Plane(new T.Vector3(-1,0,0),0),clips=[clip],group=new T.Group();scene.add(group)
  const parts={varyings:'\nvarying vec4 vInk;varying vec2 vWall;',head:'attribute vec4 ink;',vertex:'vInk=ink;vWall=wall;',paint:castle.signs?masonry+carved:masonry,after:leafy+glowing}
  parts.head+='attribute vec2 wall;'
  const stone=own(painted(uniforms,parts)),inner=own(painted(uniforms,{...parts,room:true,after:'mirror.a=0.;'+(castle.underground===undefined?'':'glowed+=ink*vec3(.32,.28,.22);')}))
  // An Egyptian place brings a drawing with its hieroglyphs and reliefs.
  if(castle.signs){
    const t=own(new T.CanvasTexture(castle.signs(small?1024:2048)));Object.assign(t,{colorSpace:T.SRGBColorSpace,premultiplyAlpha:true,anisotropy:small?4:8});uniforms.uSigns={value:t}
    for(const m of [stone,inner])m.onBeforeCompile=(old=>s=>{old(s);s.fragmentShader=s.fragmentShader.replace('void main() {',carving.replace(/NAMES/g,`${castle.signs.names}.`)+'void main() {')})(m.onBeforeCompile)
  }
  /** The paint of the land. more: other uniforms, change: turns its text into another one, head: what that declares. */
  const soilOf=(more={},change=text=>text,head='')=>{
    const m=own(painted({...uniforms,...more},{head:'',vertex:'',paint:change(alps?land.replace('vec4 lies=',alpinePaint+'vec4 lies='):land),after:wave}))
    m.onBeforeCompile=(old=>s=>{old(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uGrass,uDry,uSoil,uRock,uTree,uPath,uWater;uniform float uFields,uAround;uniform sampler2D uPlan;uniform sampler2D uLandscape;uniform vec2 uBeyond;'+head)})(m.onBeforeCompile)
    return m
  }
  const earth=soilOf()
  inner.side=T.DoubleSide
  // The trees: leaves let the light of a low sun through, and the lamps of the castle reach those beside it.
  const planted=list=>own(forest(renderer,list,uniforms,{small,material:({fragment:_,...form})=>{
    const m=painted(uniforms,{...form,light:'1.',after:leafy+`if(uLamps>.8){vec2 rim=abs((vAt.xz-uField.xy)/uField.zw)*2.;glowed+=ink*vec3(1.,.62,.3)*(1.-smoothstep(.62,.95,max(rim.x,rim.y)))*.05;}`})
    m.onBeforeCompile=(old=>s=>{
      old(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+treePaint.fragment)
      // The shadow of a tree does not fall on itself: its flat picture would cut it in two.
      s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=uSun*iAt.w*.8;\n#endif')
    })(m.onBeforeCompile)
    // Soft edges with the samples of the picture; its opacity stays as it is.
    return Object.assign(m,{side:T.DoubleSide,alphaTest:.45,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})
  }}))
  let woods=trees.length?planted(trees):null
  if(woods)scene.add(woods.group)
  // Marks: 128 a room, 64 stone; the six bits below count.
  // Counting faces behind the plane, see above. The plane first writes its depth, which is wiped again before the picture.
  const count=(side,op,mask)=>own(Object.assign(new T.MeshBasicMaterial({side,colorWrite:false,depthWrite:false,depthFunc:T.GreaterDepth}),{stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilWriteMask:mask,stencilZPass:op}))
  const back=count(T.BackSide,T.IncrementWrapStencilOp,255),front=count(T.FrontSide,T.DecrementWrapStencilOp,255),back7=count(T.BackSide,T.IncrementWrapStencilOp,63),front7=count(T.FrontSide,T.DecrementWrapStencilOp,63)
  const cutting=new T.Group(),counted=[];cutting.visible=false;scene.add(cutting)
  const tally=(geometry,order,room)=>[room?back:back7,room?front:front7].map(m=>{const mesh=new T.Mesh(geometry,m);mesh.renderOrder=order;mesh.frustumCulled=false;cutting.add(mesh);return mesh})
  const sheet=new T.PlaneGeometry(60000,60000);own(sheet)
  const fill=(order,func,ref,mask,colour)=>{
    const material=own(colour?new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,uniforms:{ink:{value:new T.Color(colour[0])},line:{value:new T.Color(colour[1])},across:{value:new T.Vector3(0,0,1)},dim},vertexShader:'varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 v;uniform vec3 ink,line,across;uniform float dim;${noise}void main(){vec2 p=vec2(dot(v,across),v.y);float w=fwidth(p.x+p.y),f=abs(fract((p.x+p.y)/${colour[2]})-.5)*${colour[2]},k=1.-smoothstep(.05,.05+w*1.4,f);k*=min(1.,.16/max(w,.02));vec3 c=ink*(.86+.28*cloud(p*.7));${colour[3]||''}gl_FragColor=vec4(mix(c,line,k*.5)*dim,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}):new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:T.DoubleSide}))
    Object.assign(material,{stencilWrite:true,stencilRef:ref,stencilFunc:func,stencilFuncMask:mask,stencilWriteMask:255,stencilFail:T.KeepStencilOp,stencilZFail:T.KeepStencilOp,stencilZPass:T.ReplaceStencilOp})
    const mesh=new T.Mesh(sheet,material);mesh.renderOrder=order;mesh.frustumCulled=false;cutting.add(mesh);counted.push(mesh)
  }
  const pool=poolOf(sheets,castle.sea,around,ground,reach)
  // castle.canopy: solid parts that last until this year stand on columns and do not darken what is below them.
  // loose:'airy' is a roof that lets the light into the hall below it.
  const meshes=sheets.map(s=>{
    const g=own(new T.BufferGeometry()),add=(name,list,width,normalized)=>g.setAttribute(name,new T.BufferAttribute(list.slice(0,s.n*width),width,normalized))
    add('position',s.at,3);add('normal',s.normal,4,true);add('wall',s.uv,2);add('ink',s.colour,4,true)
    for(const key of ['at','normal','uv','colour'])s[key]=null
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,s.part==='solid'?stone:inner);mesh.castShadow=s.loose!=='airy';mesh.receiveShadow=true;mesh.userData=s;group.add(mesh)
    if(!s.loose)mesh.userData.tally=tally(g,s.part==='room'?-19:s.part==='solid'?-17:-15,s.part==='room')
    return mesh
  })
  // The land: a grid, close under the castle and wide far off, with sides and a bottom.
  const lines=alps?nearLines(reach,others.map(o=>o.x)):gridLines(reach,castle.wide,castle.grid),deep=alps?nearLines(reach,others.map(o=>o.z)):lines,n=lines.length,rows=deep.length
  const field_=new T.Group(),soils=[...castle.lands||[],1e4].map((last,k,all)=>{
    const soil=own(new T.BufferGeometry())
    const total=n*rows,at=new Float32Array((total+2*n+2*rows+4)*3),normal=new Float32Array(at.length),h=new Float32Array(total),index=[]
    let low=1e9
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const y=ground(lines[i],deep[j],last);h[j*n+i]=y;low=Math.min(low,y)}
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const k=j*n+i,a=Math.max(0,i-1),b=Math.min(n-1,i+1),c=Math.max(0,j-1),d=Math.min(rows-1,j+1),gx=(h[j*n+b]-h[j*n+a])/(lines[b]-lines[a]),gz=(h[d*n+i]-h[c*n+i])/(deep[d]-deep[c]),l=Math.hypot(gx,1,gz)
      at.set([lines[i],h[k],deep[j]],k*3);normal.set([-gx/l,1/l,-gz/l],k*3)
      if(i<n-1&&j<rows-1){const p=k,q=k+1,r=k+n,s=k+n+1;Math.abs(h[p]-h[s])<Math.abs(h[q]-h[r])?index.push(p,r,s,p,s,q):index.push(p,r,q,q,r,s)}
    }
    const rim=[...lines.keys()].map(i=>i).concat([...deep.keys()].slice(1).map(j=>j*n+n-1),[...lines.keys()].slice(0,-1).reverse().map(i=>(rows-1)*n+i),[...deep.keys()].slice(1,-1).reverse().map(j=>j*n)),floor=low-300
    rim.forEach((k,i)=>{at.set([at[k*3],floor,at[k*3+2]],(total+i)*3);normal[(total+i)*3+1]=1})
    rim.forEach((k,i)=>{const m=(i+1)%rim.length;index.push(k,rim[m],total+i,rim[m],total+m,total+i)})
    const mid=total+rim.length;at.set([0,floor,0],mid*3);normal[mid*3+1]=1;rim.forEach((_,i)=>index.push(total+i,total+(i+1)%rim.length,mid))
    soil.setAttribute('position',new T.BufferAttribute(at,3));soil.setAttribute('normal',new T.BufferAttribute(normal,3));soil.setIndex(index)
    const mesh=new T.Mesh(soil,earth);mesh.receiveShadow=mesh.castShadow=true;mesh.frustumCulled=false;mesh.userData={from:k?all[k-1]+1:-1e4,last,tally:tally(soil,-12,false)};field_.add(mesh)
    return mesh
  })
  scene.add(field_)
  if(alps){
    const {at,normal,pieces}=range(ground,small?2:1),places=new T.BufferAttribute(at,3),ways=new T.BufferAttribute(normal,3),v=new T.Vector3()
    for(const piece of pieces){
      const g=own(new T.BufferGeometry()),box=new T.Box3();g.setAttribute('position',places);g.setAttribute('normal',ways);g.setIndex(piece)
      for(const i of piece)box.expandByPoint(v.fromBufferAttribute(places,i))
      g.boundingSphere=box.getBoundingSphere(new T.Sphere());field_.add(new T.Mesh(g,earth))
    }
  }
  // Castles in sight, as they are drawn themselves, but without rooms and small trimmings, which nobody can see from here.
  const distant=new T.Group(),walls=[];scene.add(distant)
  for(const o of others){
    // Its own lamps light it at night.
    const stone=own(painted(uniforms,{...parts,after:parts.after+`if(uLamps>.8&&kind<15.&&kind!=13.)glowed+=ink*vec3(1.,.62,.3)*smoothstep(.95,.5,abs(face.y))*(kind==14.?.05:.34)*exp(-max(vAt.y-(${(o.y-5).toFixed(1)}),0.)/30.);`}));walls.push(stone)
    for(const s of o.sheets){
      if(s.part!=='solid'||s.span[0]>o.castle.usual||s.span[1]<o.castle.usual)continue
      const keep=[],p=s.at,size=i=>{const u=[0,1,2].map(j=>p[i+3+j]-p[i+j]),v=[0,1,2].map(j=>p[i+6+j]-p[i+j]);return Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}
      for(let i=0;i<s.n;i+=3)if(!s.loose||size(i*3)>.08)keep.push(i,i+1,i+2)
      const g=own(new T.BufferGeometry())
      for(const [name,list,width,normalized] of [['position',p,3],['normal',s.normal,4,true],['wall',s.uv,2],['ink',s.colour,4,true]]){const all=new list.constructor(keep.length*width);keep.forEach((k,i)=>{for(let j=0;j<width;j++)all[i*width+j]=list[k*width+j]+(name==='position'?[o.x,o.y,o.z][j]:0)});g.setAttribute(name,new T.BufferAttribute(all,width,normalized))}
      for(const key of ['at','normal','uv','colour'])s[key]=null
      g.computeBoundingSphere();const mesh=new T.Mesh(g,stone);mesh.userData={from:o.from,item:{name:o.castle.name,text:o.entry.about,castle:o.entry}};distant.add(mesh)
    }
  }
  if(castle.sea){
    const g=own(new T.BufferGeometry()),r=12700;g.setAttribute('position',new T.Float32BufferAttribute([-r,castle.sea.y,-r,-r,castle.sea.y,r,r,castle.sea.y,r,r,castle.sea.y,-r],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3])
    const water=own(painted(uniforms,{paint:`float d=length(vAt-cameraPosition),calm=1.-smoothstep(120.,900.,d);vec3 eye=normalize(cameraPosition-vAt);
// Long swell, short waves and ripples; the far ones lie flat, so that nothing flickers.
vec2 p=vAt.xz,s=p*.045+cloud(p*.012)*2.;float swell=soft(s*vec2(1.,2.2)),chop=soft(p*vec2(.32,.62)+swell*2.),fine_=cloud(p*1.4+chop);
vec3 up=normalize(vec3((swell-.5)*.05+(chop-.5)*.16*calm+(fine_-.5)*.2*(1.-smoothstep(30.,220.,d)),1.,(soft(s.yx+5.)-.5)*.05+(soft(p.yx*vec2(.4,.55)+9.)-.5)*.16*calm+(soft(p*2.3+3.)-.5)*.14*(1.-smoothstep(30.,220.,d))));
vec3 ink=uTree*(.8+.16*cloud(p*.006)+.22*(swell-.5)+.3*(chop-.5)*calm);
float coast=bankAt(vAt,1.6+swell*2.7),lace=smoothstep(.5,.82,fine_*.6+chop*.4)*coast*calm*uSurf;
up=normalize(mix(vec3(0.,1.,0.),up,.46+.54*uSurf));
ink=mix(ink,ink*mix(vec3(.66,.81,.77),vec3(.74,1.14,1.04),uSurf),coast*.7);
ink=mix(ink,vec3(.63,.71,.67),lace*.53);
float glance=(.055+.89*pow(1.-clamp(dot(eye,up),0.,1.),4.5))*(1.-lace*.66);vec3 back=reflect(-eye,up);
ink=glaze(ink,vec3(0.),min(.85,glance));
float glow=max(dot(back,uSun),0.),near_=1.-smoothstep(60.,260.,d);
if(glow>.88)ink+=vec3(1.,.9,.72)*(pow(glow,40.)*.09+pow(glow,260.)*near_*smoothstep(.5,.8,soft(p*3.1))*1.2)*(1.-uLamps)*getShadowMask();
bend+=up-vec3(0.,1.,0.);`,after:wave}))
    water.onBeforeCompile=(old=>s=>{old(s);s.uniforms.uSurf={value:surfOf(castle)};s.uniforms.uTree={value:new T.Color(castle.sea.ink||'#3f6470')};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uTree;uniform float uSurf;')})(water.onBeforeCompile);water.customProgramCacheKey=()=>'sea'+(castle.fade?'f':'')
    const mesh=new T.Mesh(g,water);mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.userData.sea=true;scene.add(mesh);field_.userData.sea=mesh
  }
  const depth=new T.Mesh(sheet,own(new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,depthFunc:T.AlwaysDepth}))),wipe=new T.Mesh(sheet,own(new T.ShaderMaterial({colorWrite:false,side:T.DoubleSide,depthFunc:T.AlwaysDepth,vertexShader:'void main(){gl_Position=vec4(sign(position.xy),1.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'})))
  depth.renderOrder=-30;wipe.renderOrder=-9;for(const m of [depth,wipe]){m.frustumCulled=false;cutting.add(m)}
  counted.push(depth)
  fill(-18,T.NotEqualStencilFunc,128,127);fill(-16,T.EqualStencilFunc,128,128);fill(-14,T.NotEqualStencilFunc,64,63);fill(-11,T.EqualStencilFunc,128,128)
  fill(8,T.EqualStencilFunc,192,64,castle.cutStone||['#cdb48c','#7b5a36','1.1']);fill(9,T.NotEqualStencilFunc,128,63,castle.cutEarth||['#8d7355','#4f3d2a','3.4'])

  // Heights of the castle from above, for the light in yards and corners.
  const tallness=own(new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float h;void main(){h=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'}))
  const above=new T.OrthographicCamera(-field[2]/2,field[2]/2,field[3]/2,-field[3]/2,1,1000);above.position.set(field[0],500,field[1]);above.up.set(0,0,-1);above.lookAt(field[0],0,field[1])
  function survey(){
    const old=[scene.overrideMaterial,dome.visible,cutting.visible,renderer.toneMapping],hide=meshes.filter(m=>m.visible&&(m.userData.loose||m.userData.part!=='solid'||m.userData.span[1]===castle.canopy)),shadows=renderer.shadowMap.enabled
    for(const m of hide)m.visible=false
    if(woods)woods.group.visible=false
    if(field_.userData.sea)field_.userData.sea.visible=false
    dome.visible=cutting.visible=false;scene.overrideMaterial=tallness;renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false
    renderer.setClearColor(0,1);renderer.setRenderTarget(heights);renderer.clear();renderer.render(scene,above)
    // The lamps at night stand on the ground.
    if(uniforms.uLamps.value>.8){group.visible=false;renderer.setRenderTarget(feet);renderer.clear();renderer.render(scene,above);group.visible=true}
    renderer.setRenderTarget(null)
    ;[scene.overrideMaterial,dome.visible,cutting.visible,renderer.toneMapping]=old;renderer.shadowMap.enabled=shadows
    for(const m of hide)m.visible=true
    if(woods)woods.group.visible=true
    if(field_.userData.sea)field_.userData.sea.visible=true
  }

  // The light around a fire that shone out to sea: castle.fires, [x, y, z, metres across, first year, last year]. It keeps its size in the picture from afar.
  const fires=(castle.fires||[]).map(given=>{
    const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=128;const r=g.createRadialGradient(64,64,0,64,64,64);for(const [at,a] of [[0,1],[.06,.75],[.16,.3],[.4,.09],[1,0]])r.addColorStop(at,`rgba(255,170,80,${a})`);g.fillStyle=r;g.fillRect(0,0,128,128)
    const f=new T.Sprite(own(new T.SpriteMaterial({map:own(new T.CanvasTexture(c)),blending:T.AdditiveBlending,depthWrite:false})));f.visible=false;f.userData.given=given;scene.add(f);return f
  })
  function shine(){
    for(const f of fires){
      const [x,y,z,size,from,to]=f.userData.given,power=uniforms.uLamps.value;f.visible=power>.05&&year>=from&&year<=to&&!section;if(!f.visible)continue
      const far=f.position.set(x,y,z).distanceTo(camera.position);f.material.opacity=power;f.scale.setScalar(Math.max(size,far*.16));f.position.lerp(camera.position,Math.min(.5,7/far))
    }
  }

  // Still water mirrors the castle: a second picture from below its surface. Keep it small on phones.
  const under=new T.PerspectiveCamera(),view_=new T.Matrix4(),seen_=new T.Frustum(),plane=new T.Plane(),low=new T.Vector4(),corner=new T.Vector4(),glance=new T.Vector3()
  function reflect_(){
    uniforms.uStill.value.z=0
    if(!pool||section||camera.position.y<=pool.y+.1||camera.position.y-pool.y>(small?195:700)||!seen_.setFromProjectionMatrix(view_.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(pool.box))return
    const w=Math.max(1,canvas.width>>(small?2:1)),h=Math.max(1,canvas.height>>(small?2:1))
    if(still.width!==w||still.height!==h)still.setSize(w,h)
    camera.getWorldDirection(glance)
    under.position.copy(camera.position);under.position.y=2*pool.y-camera.position.y;glance.y*=-1;under.lookAt(glance.add(under.position));under.updateMatrixWorld()
    // Nothing below the water is drawn: the near plane of the picture lies on it.
    const p=under.projectionMatrix.copy(camera.projectionMatrix),e=p.elements
    plane.set(glance.set(0,1,0),-pool.y-.06).applyMatrix4(under.matrixWorldInverse);low.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    corner.set((Math.sign(low.x)+e[8])/e[0],(Math.sign(low.y)+e[9])/e[5],-1,(1+e[10])/e[14]);low.multiplyScalar(2/low.dot(corner));e[2]=low.x;e[6]=low.y;e[10]=low.z+1;e[14]=low.w
    under.projectionMatrixInverse.copy(p).invert()
    const sky_=dome.visible;dome.visible=false;lit.visible=false;woods?.plain(true);uniforms.uMirror.value=null
    renderer.setClearColor(0,0);renderer.setRenderTarget(still);renderer.clear();renderer.render(scene,under);renderer.setRenderTarget(null)
    dome.visible=sky_;lit.visible=true;woods?.plain(false);uniforms.uMirror.value=still.texture;uniforms.uStill.value.set(pool.y,0,1/canvas.width,1/canvas.height)
  }

  const controls=new OrbitControls(camera,canvas);Object.assign(controls,{enableDamping:true,dampingFactor:.09,minDistance:6,maxDistance:castle.farthest||1500,maxPolarAngle:Math.PI*.497,zoomToCursor:false,screenSpacePanning:false})
  let year=castle.usual,section=null,asked=0,flight=null,chosen=null,seen=true
  const ask=()=>{asked||=requestAnimationFrame(draw)}
  controls.addEventListener('change',ask);controls.addEventListener('start',()=>{flight=null})
  function shown(){
    for(const m of meshes){
      const s=m.userData,on=s.span[0]<=year&&year<=s.span[1];m.visible=on&&(s.part==='solid'||!!section)
      for(const t of s.tally||[])t.visible=on
    }
    for(const m of soils){m.visible=m.userData.from<=year&&year<=m.userData.last;for(const t of m.userData.tally)t.visible=m.visible}
    // The plan of today is not painted on the land of the years up to `castle.bare`.
    uniforms.uAround.value=around&&!(year<=castle.bare)?SIDE:0
    for(const m of distant.children)m.visible=m.userData.from<=year
    woods?.year(year);region?.setYear(year)
  }
  function setYear(y){year=y;shown();dirty=true;select(null);ask()}
  function setCut(cut){
    section=cut;cutting.visible=!!cut
    for(const m of [stone,inner,earth,...walls,...woods?.materials||[],...field_.userData.sea?[field_.userData.sea.material]:[]]){const next=cut?clips:null;if(!!m.clippingPlanes!==!!next){m.clippingPlanes=next;m.clipShadows=!!next;m.needsUpdate=true}}
    if(cut){
      const [[x,z],at]=cut;clip.normal.set(-x,0,-z);clip.constant=at
      for(const m of counted){m.position.set(x*at,0,z*at);m.lookAt(x*(at+1),0,z*(at+1));m.material.uniforms?.across.value.set(z,0,x)}
    }
    shown();dirty=true;ask()
  }
  // Raycasts through what is shown. Gives [name, text] and marks the part.
  const ray=new T.Raycaster(),glow=own(new T.MeshBasicMaterial({color:'#ffb42e',transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),lit=new T.Group();scene.add(lit)
  function select(item){
    chosen=item
    for(const m of [...lit.children]){lit.remove(m);m.geometry.dispose()}
    if(item)for(const m of meshes)if(m.visible)for(const [a,b,i] of m.userData.marks)if(i===item){const g=new T.BufferGeometry();g.setAttribute('position',m.geometry.attributes.position);g.setDrawRange(a*3,(b-a)*3);const mesh=new T.Mesh(g,glow);mesh.frustumCulled=false;lit.add(mesh)}
    glow.clippingPlanes=section?clips:null
    ask()
  }
  function pick(x,y){
    const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera)
    const hit=ray.intersectObjects([...distant.children.filter(m=>m.visible),...meshes.filter(m=>m.visible&&!m.userData.loose),...soils.filter(m=>m.visible),...region?.meshes.filter(m=>m.visible)||[]],false).find(h=>!section||clip.distanceToPoint(h.point)>=-.01)
    if(!hit||soils.includes(hit.object))return null
    if(region?.meshes.includes(hit.object))return region.item(hit)
    if(hit.object.userData.item)return hit.object.userData.item
    let best=null
    for(const [a,b,item] of hit.object.userData.marks)if(hit.faceIndex>=a&&hit.faceIndex<b&&(!best||b-a<best[1]-best[0]))best=[a,b,item]
    return best?.[2]||null
  }
  /** Named parts of the present year with the place of their label. */
  function names(){
    const all=new Map(),v=new T.Vector3()
    // Where rooms have names of their own, a cut shows these instead.
    const part=section&&castle.rooms?'room':'solid'
    for(const m of meshes)if(m.visible&&m.userData.part===part){
      const p=m.geometry.attributes.position
      for(const [a,b,item] of m.userData.marks){const box=all.get(item.name[0])||{item,box:new T.Box3()};for(let i=a*3;i<b*3;i+=3)box.box.expandByPoint(v.fromBufferAttribute(p,i));all.set(item.name[0],box)}
    }
    for(const m of distant.children)if(m.visible){const {item}=m.userData,box=all.get(item.name[0])||{item,box:new T.Box3()};m.geometry.computeBoundingBox();box.box.union(m.geometry.boundingBox);all.set(item.name[0],box)}
    return [...region?.names||[],...[...all.values()].filter(({box})=>part==='solid'||Math.abs(clip.distanceToPoint(box.getCenter(v)))<12).map(({item,box})=>({item,at:[(box.min.x+box.max.x)/2,box.max.y+1.5,(box.min.z+box.max.z)/2]}))]
  }
  let down=null
  canvas.addEventListener('keydown',e=>{
    const [turn,tip]={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]||[]
    if(turn!==undefined){flight=null;controls.rotateLeft(turn*.12);controls.rotateUp(tip*.08);controls.update();ask()}
    else if(!e.ctrlKey&&!e.metaKey&&['+','=','-'].includes(e.key))zoom(e.key==='-'?1.3:1/1.3)
    else return
    e.preventDefault()
  })
  function zoom(by){const v=camera.position.clone().sub(controls.target);v.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,v.length()*by)));camera.position.copy(controls.target).add(v);controls.update();ask()}
  canvas.addEventListener('pointerdown',e=>{down=e.isPrimary?[e.clientX,e.clientY,performance.now()]:null})
  canvas.addEventListener('pointerup',e=>{if(!down||!e.isPrimary)return;const [x,y,at]=down;down=null;if(Math.hypot(e.clientX-x,e.clientY-y)<6&&performance.now()-at<500){const item=pick(e.clientX,e.clientY);select(item);onPick?.(item)}})
  /** view: [place [x,y,z], bearing the eye looks from, its height in degrees, distance]. */
  const eye=([p,from,up,far])=>{const wide=Math.max(1,1.25/camera.aspect);far*=wide;return [new T.Vector3(...p),new T.Vector3(p[0]+Math.sin(from*rad)*Math.cos(up*rad)*far,p[1]+Math.sin(up*rad)*far,p[2]-Math.cos(from*rad)*Math.cos(up*rad)*far)]}
  function look(view,quick=false){
    const [to,at]=eye(view)
    if(quick||matchMedia('(prefers-reduced-motion:reduce)').matches){controls.target.copy(to);camera.position.copy(at);flight=null;controls.update();return ask()}
    const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),goal=new T.Spherical().setFromVector3(at.sub(to));let turn=goal.theta-from.theta;turn-=Math.round(turn/(2*Math.PI))*2*Math.PI
    flight={t:0,last:performance.now(),a:controls.target.clone(),b:to,from,goal,turn};ask()
  }
  function draw(now){
    asked=0
    if(!seen)return
    if(flight){
      const f=flight;f.t=Math.min(1,f.t+Math.min(60,Math.max(0,now-f.last))/1600);f.last=now
      const k=f.t*f.t*f.t*(f.t*(f.t*6-15)+10),s=new T.Spherical(Math.exp(Math.log(f.from.radius)*(1-k)+Math.log(f.goal.radius)*k),f.from.phi+(f.goal.phi-f.from.phi)*k,f.from.theta+f.turn*k)
      controls.target.lerpVectors(f.a,f.b,k);camera.position.setFromSpherical(s).add(controls.target)
      if(f.t>=1)flight=null
      ask()
    }
    controls.update()
    paint()
  }
  function paint(){
    const t=controls.target,[west,north,east,south]=region?.frame||castle.pan||[-900,-900,900,900];t.x=Math.max(west,Math.min(east,t.x));t.z=Math.max(north,Math.min(south,t.z))
    // Halls inside a hill, `underground` in the castle: where the cut took the hill away the eye may stand in it, down to that level.
    const open=castle.underground!==undefined&&section&&clip.distanceToPoint(camera.position)<0,low=open?castle.underground:Math.max(ground(camera.position.x,camera.position.z),castle.sea?.y??-1e9)+1.7;if(camera.position.y<low)camera.position.y=low
    const far=camera.position.distanceTo(t);camera.near=Math.max(.3,Math.min(8,far*.03));camera.updateProjectionMatrix();camera.lookAt(t)
    if(region)region.update(camera,canvas.height,flight)
    // From behind the cut there is nothing to fill.
    if(section)cutting.visible=clip.distanceToPoint(camera.position)<0
    if(dirty){survey();renderer.shadowMap.needsUpdate=true;dirty=false}
    camera.updateMatrixWorld();woods?.update(camera,canvas.height);shine();reflect_()
    renderer.render(scene,camera);for(const f of fires)f.visible=false;onMove?.()
  }
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();ask()}
  const watch=new ResizeObserver(resize);watch.observe(host);resize()
  shown();look(castle.home,true)
  const spot=new T.Vector3()
  /** Lays the land that castles share around this one and sets the others into it. data: from loadRegion of regionView.js. */
  function join(data,settle){
    region=settle(data,{scene:field_,small,uniforms,soilOf,stone,own,near:near_,reach,castle,trees})
    for(const m of soils.splice(0)){field_.remove(m);for(const t of m.userData.tally)cutting.remove(t)}
    for(const m of region.land)m.userData={from:-1e4,last:1e4,tally:[]}
    soils.push(...region.land)
    if(woods)scene.remove(woods.group)
    woods=planted(region.trees);scene.add(woods.group);controls.maxDistance=Math.max(controls.maxDistance,region.farthest)
    region.target=controls.target
    /** Light and shadow follow the eye from palace to palace. */
    region.roam=(x,z,wide)=>{
      c[0]=x;c[1]=z;c[2]=wide;field[0]=x;field[1]=z;uniforms.uField.value.set(...field);above.position.set(x,500,z)
      sun.target.position.set(x,0,z);const deep=Math.max(900,wide*3);Object.assign(sun.shadow.camera,{left:-wide,right:wide,top:wide,bottom:-wide,near:Math.min(300,deep-wide*2),far:Math.max(1500,deep+wide*2)});sun.shadow.camera.updateProjectionMatrix()
      setTime(time)
    }
    shown();dirty=true;ask()
  }
  return {
    join,
    canvas,renderer,castle,look,get sun(){return given},setYear,setCut,select,names,setSun,setTime:id=>{setTime(id);ask()},get time(){return time},ask,paint,get chosen(){return chosen},get triangles(){return renderer.info.render.triangles},
    /** Where a place is on the picture, or null behind the eye. */
    place(p){spot.set(...p).project(camera);return spot.z>1?null:[(spot.x+1)/2*host.clientWidth,(1-spot.y)/2*host.clientHeight,camera.position.distanceTo(new T.Vector3(...p))]},
    zoom,
    state:()=>[camera.position.toArray(),controls.target.toArray()],
    restore([p,t]){flight=null;camera.position.fromArray(p);controls.target.fromArray(t);controls.update();ask()},
    /** Only the castle above the height `foot`, without land and sky, for its picture on the map. loose: with ships, people and the like. */
    bare(foot,loose){
      paint();field_.visible=dome.visible=distant.visible=false;if(woods)woods.group.visible=false;if(field_.userData.sea)field_.userData.sea.visible=false;scene.fog=null;renderer.setClearColor(0,0)
      if(!loose)for(const m of meshes)if(m.userData.loose===true)m.visible=false
      stone.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-foot)];stone.side=T.DoubleSide;stone.needsUpdate=true
      renderer.render(scene,camera)
    },
    /**
     * For a walk through the castle, src/walks/wonderView.js: the stage no longer turns by itself. Gives what draws it from the eye of a visitor, with
     * shadows around him up to `wide` metres away.
     */
    stroll(wide){
      seen=false;cancelAnimationFrame(asked);watch.disconnect();controls.dispose()
      let last=null
      return eye=>{
        camera.position.copy(eye.position);camera.quaternion.copy(eye.quaternion);Object.assign(camera,{fov:eye.fov,aspect:eye.aspect,zoom:eye.zoom,near:.12,far:30000});camera.updateProjectionMatrix();camera.updateMatrixWorld()
        if(!last||last.distanceToSquared(eye.position)>(wide*.22)**2){
          last=eye.position.clone();const {x,z}=last;Object.assign(c,[x,z,wide]);Object.assign(field,[x,z,wide*2.4,wide*2.4]);uniforms.uField.value.set(...field);sun.target.position.set(x,last.y,z);sun.position.copy(last).addScaledVector(way,900)
          Object.assign(above,{left:-wide*1.2,right:wide*1.2,top:wide*1.2,bottom:-wide*1.2});above.position.set(x,500,z);above.updateProjectionMatrix()
          Object.assign(sun.shadow.camera,{left:-wide,right:wide,top:wide,bottom:-wide,near:300,far:1500});sun.shadow.camera.updateProjectionMatrix();dirty=true
        }
        renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=castle.bright||.98
        if(dirty){survey();renderer.shadowMap.needsUpdate=true;dirty=false}
        woods?.update(camera,canvas.height);shine();reflect_();renderer.render(scene,camera);for(const f of fires)f.visible=false
      }
    },
    /** What scripts/castleTable/table.js needs to set the castle on a table, for its picture in the museum. */
    parts:()=>({scene,camera,renderer,ground,solid:[stone,inner,...new Set(soils.map(m=>m.material)),...woods?.materials||[],...field_.userData.sea?[field_.userData.sea.material]:[]],dome,water:castle.sea?.y??-1e9}),
    /** Stops drawing while the page is hidden. */
    show(on){seen=on;if(on)ask()},
    dispose(){seen=false;cancelAnimationFrame(asked);watch.disconnect();controls.dispose();heights.dispose();feet.dispose();still.dispose();sun.shadow.map?.dispose();for(const x of keep)x.dispose();for(const m of [...lit.children])m.geometry.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
