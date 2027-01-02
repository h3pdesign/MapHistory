import {modelSound} from './modelSound.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createElement,X,Footprints,History,Info,MapPin,Play,Pause,SquareSplitHorizontal,Sunrise,Sun,Sunset,Moon} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {stands,unpack} from './plans.js'
import {cityLink,openLink} from './links.js'
import {free,read,write} from './vectorMap.js'
import {dragMoves,trackpad} from './trackpad.js'
import {cityTrees} from './cityTrees.js'
import {demCredit} from './export.js'
import {still} from './flow.js'
import {ship} from './harbour.js'
import {layered,together} from './cityPlanes.js'
import {drawThing,streetPlaces,when} from './streetLife.js'
import {cityShadow,haze as haze_,inNook,nook,nooksOf,lampsOf,lights,pondOf,shine,skyOf,sunAt,water} from './cityLight.js'
import {cityRivers,fields,fieldsOf,hedgerows,inWater,readTown} from './cityTown.js'
import {moodAt,wear} from './moods.js'
import {Mesh,hex,aqueduct,area,areas,along,box,bridge,colours,drum,frame,house,houses,inside,lid,models,person,WATER,random,rider,wall} from './cityModel.js'
import {sureMark} from './certainty.js'
import {fronts} from './parisHouses.js'
import {northernFronts} from './flensburgHouses.js'
import './cityView.css'
import {photoChanged,photoStage} from './photoStage.js'
import {thenAndNow} from './cityCompare.js'
import {fullItem} from './fullScreen.js'
import {stageDock} from './stageDock.js'
import {walks} from './walks/index.js'
import {fetch} from './files.js'

// An ancient city in 3D: its plan raised to buildings on the ground of its time. The city itself is described in a file
// such as rome3d.js. Everything loads when the view opens and is freed when it closes.
const t=(en,de)=>language==='de'?de:en
const dated=year=>year<0?-year+t(' BCE',' v. Chr.'):year+t(' CE',' n. Chr.')
const country='#a9b07c',haze='#d5dfe2',METRES=111195
const usual={t:['temple',16],x:['block',10],m:['baths',18],b:['palace',12],n:['block',8],s:['block',12],a:['paving',0],o:['none',0],f:['block',10]}

// Heights on a grid around the middle, x1 and z1 to each side, along the same triangles as its mesh.
function grid(heights,nx,ny,x1,z1){
  const dx=2*x1/(nx-1),dz=2*z1/(ny-1)
  return (x,z)=>{
    const u=Math.max(0,Math.min(nx-1.001,(x+x1)/dx)),v=Math.max(0,Math.min(ny-1.001,(z+z1)/dz)),i=u|0,j=v|0,a=u-i,b=v-j,n=j*nx+i
    return a+b<=1?heights[n]*(1-a-b)+heights[n+1]*a+heights[n+nx]*b:heights[n+nx+1]*(a+b-1)+heights[n+1]*(1-b)+heights[n+nx]*(1-a)
  }
}
const decimetres=buffer=>{const data=new DataView(buffer),out=new Float32Array(buffer.byteLength/2);for(let i=0;i<out.length;i++)out[i]=data.getInt16(2*i,true)/10;return out}
// Heights between the points of the ground, which building sites level. With `far` the file goes on with the wide country
// around it: `cells` are its cells over the fine ground on each axis, `reach` those beyond it on every side.
function landscape(ground,buffer,k){
  const {west,south,east,north,nx,ny}=ground,all=decimetres(buffer),start=all.slice(0,nx*ny)
  const lon0=(west+east)/2,lat0=(south+north)/2,x1=(east-lon0)*k,z1=(lat0-south)*METRES
  const dx=2*x1/(nx-1),dz=2*z1/(ny-1)
  let far
  if(ground.far){
    const {cells,reach}=ground.far,n=cells+2*reach+1,size=n-1,heights=all.slice(nx*ny)
    far={n,cells,reach,heights,x1:x1*size/cells,z1:z1*size/cells}
    far.at=grid(heights,n,n,far.x1,far.z1)
    // The fine ground passes into the wide one at its edge.
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=i*dx-x1,z=j*dz-z1,e=Math.min(1,Math.min(x1-Math.abs(x),z1-Math.abs(z))/400)
      if(e<1){const s=e*e*(3-2*e),n=j*nx+i;start[n]=start[n]*s+far.at(Math.max(-x1+.01,Math.min(x1-.01,x)),z)*(1-s)}
    }
  }
  const heights=start.slice(),near=grid(heights,nx,ny,x1,z1)
  const ground_=far?(x,z)=>Math.abs(x)<x1&&Math.abs(z)<z1?near(x,z):Math.max(0,far.at(x,z)):near
  // A city may shape the ground of a year itself. Then `cover` gives the height of what it draws there with finer lines.
  let cover
  const at=(x,z)=>cover?.(x,z)??ground_(x,z)
  // A hollow in a slope, as deep as y in the middle and up to y+h at its rim.
  function carve([cx,cz],r0,r,y,h){
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const d=Math.hypot(i*dx-x1-cx,j*dz-z1-cz)
      if(d<r+dx*.4)heights[j*nx+i]=Math.min(heights[j*nx+i],d<r0+dx?y:y-1.5+h*Math.max(0,(d-dx-r0)/(r-r0)))
    }
  }
  function level(ring,river,fixed){
    let xa=Infinity,xb=-Infinity,za=Infinity,zb=-Infinity,sum=0,count=0
    for(const [x,z] of ring){xa=Math.min(xa,x);xb=Math.max(xb,x);za=Math.min(za,z);zb=Math.max(zb,z);sum+=at(x,z);count++}
    const cells=[],f=frame(ring)
    for(let j=Math.max(0,Math.floor((za+z1)/dz)-1);j<=Math.min(ny-1,Math.ceil((zb+z1)/dz)+1);j++)for(let i=Math.max(0,Math.floor((xa+x1)/dx)-1);i<=Math.min(nx-1,Math.ceil((xb+x1)/dx)+1);i++){
      const x=i*dx-x1-f.x,z=j*dz-z1-f.z
      if(Math.abs(x*f.ux+z*f.uz)<f.l/2+dx*.75&&Math.abs(z*f.ux-x*f.uz)<f.w/2+dz*.75)cells.push(j*nx+i)
      if(inside(ring,x+f.x,z+f.z)){sum+=heights[j*nx+i];count++}
    }
    const mean=fixed??Math.max(river+3,sum/count)
    // Water keeps its level.
    for(const c of cells)if(start[c]>river+.5)heights[c]=mean
    return mean
  }
  return {at,level,carve,far,x1,z1,dx,dz,heights,reset(){heights.set(start);cover=null},form(shape,o){const was=grid(start,nx,ny,x1,z1);cover=shape({heights,nx,ny,dx,dz,x1,z1,ground:was,...o})}}
}

// New buildings rise out of the ground one after another. birth: when one starts, as a part of `spread`, and how far below
// its place, in metres. clock and spread count milliseconds.
const climbs=900
const rises=(shader,clock)=>{
  shader.uniforms.clock=clock.now;shader.uniforms.spread=clock.spread
  shader.vertexShader='attribute vec2 birth;uniform float clock;uniform float spread;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.y-=birth.y*pow(1.-clamp((clock-birth.x/255.*spread)/${climbs}.,0.,1.),3.);`)
}
function risingShadow(clock){
  const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  m.onBeforeCompile=shader=>rises(shader,clock)
  m.customProgramCacheKey=()=>'city-rising-shadow'
  return m
}
// Walls, windows, arches and tiles are drawn by the graphics card from the numbers of `pattern`: across, up, and the kind.
// GLOW lights a part of the picture from within at night, in the given share of the bays; WASH is the light of lamps on a wall.
// How far the look slips along a wall for each metre that it goes in behind it, in units of the pattern. So openings have depth.
const leaning=`
  vec2 leaning(vec3 eye,vec2 p){
    vec3 a=dFdx(eye),b=dFdy(eye),n=cross(a,b),way=normalize(eye);
    float area_=dot(n,n),into=dot(way,n)/sqrt(max(area_,1e-20));
    if(area_<1e-12||abs(into)<.08)return vec2(0.);
    vec3 slip=(way-n*dot(way,n)/area_)/-abs(into);
    float u=dot(cross(b,n),slip)/dot(cross(b,n),a),v=dot(cross(n,a),slip)/dot(cross(n,a),b);
    return dFdx(p)*u+dFdy(p)*v;
  }
`
const lamplight=`uniform float lit;uniform float awake;float glow_=0.;float wash_=0.;
#define GLOW(part_,share_) glow_=max(glow_,mix(.13*(share_)*awake,(part_)*step(chance(cell+3.7),(share_)*awake)*(.55+.45*chance(cell+9.2)),far))
#define WASH(up_) wash_=exp(-max(up_,0.)*.95)
`
function material(options,clock,light){
  const m=new T.MeshLambertMaterial({vertexColors:true,...options})
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 pattern;varying vec3 vPattern;varying vec3 vSite;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPattern=pattern;vSite=position;')
    Object.assign(shader.uniforms,light)
    if(clock)rises(shader,clock)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','if(int(floor(vPattern.z+.001))==17)outgoingLight=mirror(outgoingLight,vSite.xz,vSite,normalize(vViewPosition),1.);else outgoingLight+=lit*(vec3(1.,.5,.16)*glow_+diffuseColor.rgb*vec3(1.,.6,.3)*wash_*.26);\n#include <opaque_fragment>').replace('#include <aomap_fragment>',inNook('vSite')).replace('#include <fog_fragment>',haze_).replace('void main()',water+nook+leaning+lamplight+'void main()')
    shader.fragmentShader=`varying vec3 vPattern;varying vec3 vSite;
      float arch(vec2 p,float half_,float spring){return p.y<spring?abs(p.x)-half_:length(vec2(p.x,p.y-spring))-half_;}
      float chance(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      // A repeating seam. Integrate across the footprint of a pixel, then
      // blend into the mean coverage when the pattern is too small to see.
      float seamAt(float u,float radius,float span_){
        float d=abs(fract(u+.5)-.5),w=max(.001,span_*.55);
        return mix(clamp((radius+w-d)/(2.*w),0.,min(1.,radius/w)),2.*radius,smoothstep(.22,.6,span_));
      }
      float brickCourse(vec2 uv,vec2 span_,float mortar){
        float resolved=1.-smoothstep(.17,.55,max(span_.x,span_.y));
        if(resolved<=0.)return 1.;
        uv.x+=.5*step(.5,fract(uv.y*.5));
        float joint=max(seamAt(uv.y,.067,span_.y),seamAt(uv.x,.026,span_.x));
        return 1.+resolved*((chance(floor(uv))-.5)*.15+mortar*(joint-.17));
      }
      // Soft spots without a pattern, from 0 to 1.
      float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(chance(i),chance(i+vec2(1.,0.)),f.x),mix(chance(i+vec2(0.,1.)),chance(i+1.),f.x),f.y);}
      // How far a point lies outside a pointed arch: two circles whose middles are the feet of the arch.
      float ogive(vec2 p,float half_,float spring){return p.y<spring?abs(p.x)-half_:length(vec2(abs(p.x)+half_,p.y-spring))-2.*half_;}
      // A standing figure of the height 1, seen from the front.
      float person(vec2 p){return max(step(p.y,.8)*step(0.,p.y)*step(abs(p.x),.2-.09*abs(p.y-.62)),step(length(p-vec2(0.,.89)),.1));}
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {
        int kind=int(floor(vPattern.z+.001));
        float tall=fract(vPattern.z+.001)*10.;
        vec3 site=vSite;
        vec2 lean=leaning(vViewPosition,vPattern.xy);
        vec2 p=vPattern.xy,wide=fwidth(p),cell=floor(p);
        // Details blur into an even tone before they flicker.
        float far=clamp(1.6-2.2*max(wide.x,wide.y),0.,1.);
        // c counts in bays; q has the same measure in both directions, the width of a bay.
        vec2 c=vec2(fract(p.x)-.5,fract(p.y)),q=vec2(c.x,c.y*tall),soft=vec2(wide.x,wide.y*tall)+.01;
        float up=step(0.,p.y),k=1.,edge=max(soft.x,soft.y);
        vec3 paint=diffuseColor.rgb;
        #define WITHIN(at_,half_) (1.-smoothstep((half_)-soft.x,(half_)+soft.x,abs(at_)))
        // Walls get darker where they meet the ground.
        float base_=mix(.8,1.,clamp(p.y*2.2,0.,1.));
        #define BAND(at_,from_,to_) (smoothstep((from_)-wide.y,(from_)+wide.y,at_)*(1.-smoothstep((to_)-wide.y,(to_)+wide.y,at_)))
        if(kind==1){
          // The side and the sill of an opening catch the light, its depth stays dark.
          float hole=WITHIN(c.x,.15)*BAND(c.y,.32,.72),deep,trim=WITHIN(c.x,.21)*BAND(c.y,.27,.78);
          vec2 s=c+lean*.35;
          deep=step(abs(s.x),.15)*step(.32,s.y)*step(s.y,.72);
          k=mix(.92,(1.+.1*trim+.08*trim*step(c.y,.32))*(1.-hole*mix(s.y<.32?.05:s.x<0.?.18:.4,.78,deep))-.12*BAND(c.y,.93,.98),far*up)*base_;
          GLOW(hole*up*.8,1.);
          WASH(p.y);
        }else if(kind==2||kind==4||kind==7||kind==14||kind==18){
          float half_=min(kind==4?.36:kind==14?.34:.31,tall*.4),top=tall*(kind==4?.92:kind==14?.86:.8);
          float d=arch(q,half_,top-half_);
          if(kind==4){if(d<0.)discard;k=1.-.14*far*(1.-smoothstep(.0,.05,d-.02));}
          else{
            float hole=(1.-smoothstep(-edge,edge,d))*up,ring_=(1.-smoothstep(-edge,edge,d-.055))*up-hole;
            if(kind==14){
              // Large windows with bars.
              vec2 g=abs(fract(vec2(q.x,q.y)*5.)-.5);
              float bar=max(step(.42,g.x),step(.42,g.y))*far;
              k=mix(.84,1.+.08*ring_-(.62-.3*bar)*hole-.1*BAND(c.y,.94,.985)*up,far);
              GLOW(hole*(1.-.7*bar),.8);
            }else{
              // Inside an arch it gets darker towards the top.
              vec2 s=q+lean*vec2(1.,tall)*1.2;
              float back_=step(arch(s,half_,top-half_),0.)*step(0.,s.y),side_=s.y<0.?.12:abs(s.x)<half_?.5:s.x<0.?.16:.42;
              k=mix(.76,1.+.1*ring_-hole*mix(side_,.66+.16*c.y,back_)-.14*BAND(c.y,.93,.98)*up,far)*base_;
              if(kind==18){vec2 g=vec2(q.x,q.y-tall*.12)/(tall*.44);k=mix(k,.92-.22*step(.02,g.x),max(person(g),step(abs(q.x),.1)*step(q.y,tall*.12))*hole*far);}
              if(kind==7||kind==18){
                float post=1.-WITHIN(c.x,.415),line=1.-WITHIN(c.x,.4);
                k=mix(.8,k+up*(.13*post*step(c.y,.86)-.16*(line-post)*step(c.y,.86)+.08*step(.86,c.y)-.16*BAND(c.y,.85,.872)),far);
              }
            }
          }
        }else if(kind==3||kind==27){
          // A slate lies under the next course. A narrow bright lip sits
          // directly above the contact shadow. Clay cover tiles are rounded.
          bool flat_=kind==27||paint.b>paint.r;
          vec2 pitch_=flat_?vec2(.31,.23):vec2(.54,.56);
          vec2 t=p/pitch_,pixel=wide/pitch_;
          float detail=1.-smoothstep(.18,.67,max(pixel.x,pixel.y));
          k=flat_?.965:.93;
          if(detail>0.){
            if(flat_)t.x+=.5*step(.5,fract(t.y*.5));
            float fired=chance(floor(t))-.5;
            float contact=seamAt(t.y+.041,.055,pixel.y),lip=seamAt(t.y-.043,.035,pixel.y);
            float bed=1.-.23*contact+.125*lip;
            if(flat_){
              float slit=seamAt(t.x,.023,pixel.x);
              k=mix(k,(.99+.17*fired)*bed*(1.-.18*slit),detail);
            }else{
              float crown=seamAt(t.x,.12,pixel.x+.13),recess=seamAt(t.x,.193,pixel.x+.055);
              paint*=vec3(1.)+detail*fired*vec3(.23,.29,.33);
              k=mix(k,bed*(.965+.285*crown-.224*recess),detail);
            }
          }
        }else if(kind==5){
          float near_=clamp(1.6-2.2*wide.y,0.,1.);
          k=mix(.9,.8+.24*step(.45,fract(p.y*.55)),near_)*(1.-.12*step(.48,abs(fract(p.y/11.)-.5)));
          k=mix(k,1.06,step(p.x,.8)*step(.3,near_)*.7);
          // Doors to the stairs below the seats.
          vec2 g=vec2(abs(p.x-3.),abs(fract(p.y/11.)*11.-6.5));
          k*=1.-.6*step(g.x,.75)*step(g.y,1.1)*near_;k*=1.+.12*step(g.x,1.05)*step(.75,g.x)*step(g.y,1.4)*near_;
        }else if(kind==6){
          float gap=WITHIN(c.x,.27)*step(c.y,.86);
          k=mix(.62,1.-.68*gap,far);
        }else if(kind==8){
          float odd_=step(.5,fract(floor(p.x)*.5)),hole=WITHIN(c.x,.1)*BAND(c.y,.34,.34+.2/max(tall,.3))*max(odd_,step(1.6,tall));
          k=mix(.96,1.+up*(.1*(1.-WITHIN(c.x,.43))-.14*(1.-WITHIN(c.x,.415))*WITHIN(c.x,.43)-.7*hole-.14*BAND(c.y,.9,.94)),far);
        }else if(kind==9){
          k=mix(.94,.82+.2*smoothstep(.1,.42,abs(fract(p.x*2.)-.5)),clamp(1.6-4.4*wide.x,0.,1.));
        }else if(kind==10){
          float dent=step(.5,fract(p.x*2.))*BAND(c.y,.76,.9);
          k=mix(.95,1.-.16*BAND(c.y,.34,.38)-.07*BAND(c.y,.38,.72)-.14*BAND(c.y,.72,.755)-.32*dent,clamp(1.6-4.4*wide.x,0.,1.));
        }else if(kind==11){
          vec2 g=abs(c-vec2(0.,.5));
          k=mix(1.,(.95+.09*chance(cell))*(1.-.14*step(.485,max(g.x,g.y))),far);
        }else if(kind==12){
          if(c.y>.42&&c.x>.08)discard;
        }else if(kind==13||kind==31){
          // Dressed stone with alternate half-bond courses. A shallow bevel
          // catches light on the upper edge and shades the mortar below it.
          vec2 g=vec2(p.x+.5*step(.5,fract(p.y*.5)),p.y);
          float detail=1.-smoothstep(.16,.62,max(wide.x,wide.y)),luck=chance(floor(g));
          float joint=max(seamAt(g.x,.019,wide.x),seamAt(g.y,.036,wide.y));
          float bevel=seamAt(g.y+.064,.03,wide.y)-seamAt(g.y-.064,.03,wide.y);
          float tone=kind==31?.95+.21*(luck-.5)-.11*step(.94,luck):.99+.085*(luck-.5);
          k=mix(kind==31?.95:.97,tone*(1.+(kind==31&&paint.r<.36?.24:-.15)*joint+.075*bevel),detail);
        }else if(kind==15){
          // The band of pictures that winds around a column.
          float turn=p.y+p.x,near_=clamp(1.6-2.6*fwidth(p.y),0.,1.);
          vec2 g=vec2(p.x*46.,turn*3.);
          k=mix(.93,(1.-.3*step(.9,fract(turn)))*(.86+.2*chance(floor(g))),near_);
        }else if(kind==16){
          // Shops at street level, windows with shutters above.
          float luck=chance(cell),shop=step(p.y,1.)*up,upper=step(1.,p.y);
          float open_=WITHIN(c.x,.36)*BAND(c.y,-1.,.72)*step(luck,.72),lintel=WITHIN(c.x,.4)*BAND(c.y,.72,.79)*step(luck,.72);
          float hole=WITHIN(c.x,.13)*BAND(c.y,.34,.74)*step(.1,luck),shut=WITHIN(abs(c.x)-.2,.065)*BAND(c.y,.32,.76)*step(.52,luck);
          vec3 wood=mix(vec3(.13,.065,.03),vec3(.07,.1,.05),step(.8,luck));
          vec3 near_=paint*(1.-.07*chance(cell+7.));
          near_=mix(near_,paint*vec3(.62,.4,.32),shop*step(c.y,.3)*.75);
          near_=mix(near_,mix(paint*.16,wood*1.3,step(luck,.3)),shop*open_);near_=mix(near_,wood*1.7,shop*lintel);
          vec2 s=c+lean*.3;
          near_=mix(near_,paint*mix(s.y<.34?.8:s.x<0.?.72:.42,.13,step(abs(s.x),.13)*step(.34,s.y)*step(s.y,.74)),upper*hole);near_=mix(near_,wood*1.6,upper*shut);
          near_*=(1.-.13*BAND(c.y,.95,1.1)*up)*base_;
          paint=mix(paint*.88,near_,far);
          GLOW(max(upper*hole*.6,shop*open_*.45*step(.3,luck)),1.);
        }else if(kind==30){
          // A house of ancient Rome: shops with a small window above their wide doors, flats with larger ones under flat arches of brick.
          float luck=chance(cell),shop=step(p.y,1.)*up,upper=step(1.,p.y),bricks=step(paint.b*3.5,paint.r),fine=clamp(1.7-26.*max(wide.x,wide.y),0.,1.);
          vec3 wood=mix(vec3(.15,.075,.035),vec3(.09,.05,.03),step(.6,luck)),pale=vec3(.62,.5,.33),wall_=paint*(1.-.06*chance(cell+7.));
          // Thin courses of brick with pale joints; plaster has a painted foot.
          if(bricks>.5)wall_*=brickCourse(p*vec2(9.,48.),wide*vec2(9.,48.),.22);
          wall_=mix(wall_,paint*vec3(.6,.33,.26),(1.-bricks)*shop*step(c.y,.3)*.85);
          float low=.3+.02*step(.5,luck),wide_=mix(.14,.19,step(.55,chance(cell+2.)))*step(.06,luck),high=.74-.05*step(.8,luck);
          // The arch over an opening is flat and rises a little towards its middle.
          float rise_=high+.05*(1.-c.x*c.x/.05),arch_=WITHIN(c.x,.25)*step(high+.02,c.y)*(1.-smoothstep(rise_+.05,rise_+.05+wide.y,c.y))*upper;
          wall_=mix(wall_,mix(wall_*1.12,wall_*mix(1.,.8+.4*step(.5,fract(c.x*22.)),fine),bricks),arch_*step(.06,luck));
          float hole=WITHIN(c.x,wide_)*BAND(c.y,low,high)*upper,sill=WITHIN(c.x,wide_+.05)*BAND(c.y,low-.035,low)*upper*step(.06,luck);
          vec2 s=c+lean*.4;
          float in_=step(abs(s.x),wide_)*step(low,s.y)*step(s.y,high),bar=max(step(abs(s.x),.014),step(abs(s.y-low-(high-low)*.62),.016));
          vec3 near_=mix(wall_,pale,sill*.8);
          near_=mix(near_,mix(wall_*(s.y<low?.85:s.x<0.?.75:.4),mix(vec3(.028,.024,.022),wood*1.5,bar*(.35+.65*fine)),in_),hole);
          float shut=WITHIN(abs(c.x)-wide_-.06,.055)*BAND(c.y,low,high)*step(.5,luck)*upper;
          near_=mix(near_,mix(wood*1.5,vec3(.1,.14,.09),step(.86,luck))*(1.-.35*step(.55,fract(c.y*20.))*fine),shut);
          // Below: a beam of wood or stone, boards that slide in a groove, the door beside them, and the dark room behind.
          float gate_=step(luck,.8),half_=mix(.13,.37,gate_),door_=WITHIN(c.x,half_)*BAND(c.y,-1.,.62)*shop,beam_=WITHIN(c.x,half_+.05)*BAND(c.y,.62,.69)*shop;
          vec2 d=c+lean*.5;
          float inner=step(abs(d.x),half_)*step(d.y,.62),board=max(step(.36,luck)*step(c.x,half_*(luck*1.6-1.)),1.-gate_);
          vec3 room=mix(vec3(.025,.019,.015),wood*.9,step(d.y,.24)*step(d.x,.12)*gate_);room=mix(room,vec3(.2,.1,.05),step(abs(d.y-.42),.012)*step(.02,d.x)*fine);
          near_=mix(near_,mix(mix(wall_*(d.x<0.?.7:.35),room,inner),wood*1.7*(1.-.35*step(.86,fract(c.x*18.))*fine),board),door_);
          near_=mix(near_,mix(wood*1.5,pale,bricks),beam_);
          float loft_=WITHIN(c.x,.075)*BAND(c.y,.76,.88)*shop*gate_;
          near_=mix(near_,vec3(.03,.026,.024),loft_);
          near_*=(1.+.1*BAND(c.y,.965,1.1)-.17*BAND(c.y,.93,.965)*up)*base_;
          paint=mix(paint*mix(.82,.88,bricks),near_,far);
          GLOW(max(hole*.7,door_*(1.-board)*inner*.5),1.);
          WASH(p.y);
        }else if(kind==17){
          // Small waves.
          float wave=sin(p.x*.9+sin(p.y*.37)*2.)*sin(p.y*1.3+sin(p.x*.21)*2.);
          k=1.+.1*wave*clamp(1.5-wide.x,0.,1.)+.05*sin(p.x*.06+sin(p.y*.045)*2.);
        }else if(kind==19){
          // Reliefs in a gable. tall says how many figures stand on each side of the middle.
          float room=1.-abs(cell.x+.5)/(tall*2.),luck=chance(vec2(cell.x,3.));
          vec2 g=vec2(c.x*(1.-.3*luck)+(luck-.5)*.12,p.y/max(.12,room*.86));g.x/=max(.3,room*3.);
          float figure=person(vec2(g.x*1.2,g.y)),shade=person(vec2(g.x*1.2-.09,g.y-.02));
          k=mix(.9,mix(.76-.2*shade*(1.-figure),1.12-.16*step(.05,g.x),figure*step(.14,room)),clamp(1.6-2.*wide.x,0.,1.));
        }else if(kind==20){
          // Doric beams in their colours: grooved blocks in blue, between them figures on red.
          float near_=clamp(1.6-3.*wide.x,0.,1.),band=BAND(c.y,.47,.87),block_=1.-step(.38,fract(p.x)),groove=step(.72,abs(sin(fract(p.x)*24.8)));
          vec2 g=vec2((fract(p.x)-.69)*1.9,(c.y-.48)/.36);
          vec3 blue=vec3(.1,.17,.33),red=vec3(.42,.13,.08),field=mix(red,paint*1.05,person(g));
          paint=mix(paint*.86,mix(paint*(1.-.16*BAND(c.y,.41,.46)-.2*BAND(c.y,.87,.9)),mix(field,blue*(1.-.45*groove),block_),band),near_);
          paint=mix(paint,red,near_*BAND(c.y,.425,.45)*.8);
        }else if(kind==21||kind==25){
          // Tall windows with small panes. 21: in frames of stone, on walls of brick with chains of stone. 25: houses, with shutters and shops.
          bool home=kind==25;
          float luck=chance(cell),shop=home?step(p.y,1.)*up:0.,half_=home?.18:.17,low=home?.24:.14,high=home?.8:.8;
          vec3 stone=vec3(.69,.6,.42),wall_=paint*(1.-.05*chance(cell+7.));
          if(!home&&paint.r>paint.b*3.){wall_=mix(wall_*brickCourse(p*vec2(9.,26.),wide*vec2(9.,26.),.16),stone,step(.4+.035*step(.5,fract(p.y*5.)),abs(c.x)));wall_=mix(wall_,stone,BAND(c.y,.9,1.1));}
          float frame_=WITHIN(c.x,half_+.055)*BAND(c.y,low-.05,high+.07),hole=WITHIN(c.x,half_)*BAND(c.y,low,high);
          vec2 s=c+lean*.22,panes=vec2(2./half_,(home?4.:5.)/(high-low));
          float bar=max(WITHIN(s.x,.016),max(seamAt((s.x+half_)*panes.x,.05,wide.x*panes.x),seamAt((s.y-low)*panes.y,.06,wide.y*panes.y)));
          // Panes and bars show only from close up. From further away a window is one dark tone.
          float pane=clamp(1.7-22.*max(wide.x,wide.y),0.,1.);
          vec3 glass=mix(vec3(.06,.068,.072),mix(vec3(.035,.045,.055),vec3(.16,.2,.23),step(.6,chance(floor(vec2(c.x/half_*2.,c.y*6.))+cell*9.))*.5),pane);
          vec3 near_=mix(wall_,home?wall_*1.12:stone*1.08,frame_);
          near_*=1.-.22*WITHIN(c.x,half_+.075)*BAND(c.y,high+.07,high+.1);
          // The panes lie behind the wall.
          float reveal=WITHIN(s.x,half_)*BAND(s.y,low,high);
          glass*=.86+.26*smoothstep(low,high,s.y);
          near_=mix(near_,mix(wall_*(s.y<low?.95:s.x<0.?.8:.45),mix(glass,home?vec3(.5,.46,.38):vec3(.56,.52,.42),mix(.2,bar,pane)),reveal),hole);
          near_*=1.+.13*WITHIN(c.x,half_+.075)*BAND(c.y,low-.045,low-.012)-.16*WITHIN(c.x,half_+.068)*BAND(c.y,low-.075,low-.045);
          near_=mix(near_,near_*.45,hole*BAND(c.y,high-.05,high+.02));
          if(home){
            vec3 wood=luck<.35?vec3(.16,.08,.04):luck<.6?vec3(.1,.15,.1):luck<.8?vec3(.13,.17,.2):vec3(.3,.12,.07);
            float shut=WITHIN(abs(c.x)-half_-.075,.07)*BAND(c.y,low,high)*step(.45,luck)*step(1.,p.y);
            near_=mix(near_,wood*(1.27-.37*seamAt(c.y*22.,.095,wide.y*22.)),shut);
            // At street level a door or the open front of a shop below its sign.
            float open_=WITHIN(c.x,luck<.5?.2:.38)*BAND(c.y,-1.,.68),sign_=WITHIN(c.x,.42)*BAND(c.y,.7,.82)*step(.5,luck);
            near_=mix(near_,mix(wall_,luck<.5?wood*1.5*(1.-.3*step(.9,fract(c.x*10.))):mix(vec3(.045,.03,.02),wood*2.2,step(c.y,.2)),open_),shop);
            near_=mix(near_,wood*2.6,sign_*shop);
          }else near_*=1.-.09*step(.9,fract(p.y*6.))*step(p.y,1.)*(1.-frame_);
          near_*=(1.+.07*BAND(c.y,.94,1.1)-.2*BAND(c.y,.9,.935)*up)*base_;
          paint=mix(paint*(home?.88:.84),near_,far);
          GLOW(max(hole*(1.-.75*bar*pane)*(1.-shop),home?shop*step(.5,luck)*WITHIN(c.x,.38)*BAND(c.y,.18,.68):0.),1.);
          WASH(p.y);
        }else if(kind==22||kind==26){
          float half_=min(kind==26?.46:.35,tall*.4),top=tall*(kind==26?.97:.9),spring=max(top-1.732*half_,tall*.12),d=ogive(q,half_,spring);
          float hole=(1.-smoothstep(-edge,edge,d))*step(kind==26?0.:tall*.1,q.y)*up;
          if(kind==22){
            // Pointed windows: two lights and a round one above them.
            float a=ogive(vec2(abs(q.x)-half_*.5,q.y),half_*.4,spring-half_*.12),ring_=length(vec2(q.x,q.y-spring-half_*.72))-half_*.3;
            float open_=(1.-smoothstep(-edge,edge,min(a,ring_)))*step(tall*.13,q.y)*up;
            // Stained glass is dark from outside.
            vec3 glass=mix(vec3(.03,.04,.06),vec3(.06,.04,.045),step(.66,chance(floor(q*14.)+cell)))*(1.+.9*chance(floor(q*14.)));
            // The high openings of a belfry have slats and no glass.
            glass=mix(glass,vec3(.05,.045,.04)*(.5+step(.45,fract(q.y*9.))),step(2.6,tall));
            float moulding=(1.-smoothstep(-edge,edge,d-.075))-(1.-smoothstep(-edge,edge,d-.035));
            vec3 near_=paint*(1.+.05*hole-.28*moulding-.2*(hole-open_)*step(.02,a)-.15*BAND(c.y,.95,.985)*up);
            paint=mix(paint*.78,mix(near_*base_,glass,open_),far);
            GLOW(open_*.22*(1.-step(2.6,tall)),1.4);
          }else{
            // A portal: rows of figures around a relief of the last judgement, and doors of wood below it.
            float inner=half_*.62,e=ogive(q,inner,spring),rows=fract((d+half_)*18.),lintel=spring*.98;
            float relief_=person(vec2(fract(q.x*16.)-.5,fract((q.y-lintel)*7.)));
            vec3 near_=paint*(.62+.4*step(.45,rows))*(1.-.3*step(.6,fract(q.y*9.+q.x*3.)));
            near_=mix(near_,paint*(.66+.4*relief_),step(e,0.)*step(lintel,q.y));
            near_=mix(near_,vec3(.2,.07,.035)*(1.-.4*step(.88,fract(abs(q.x)/inner*4.))),step(abs(q.x),inner)*step(q.y,lintel)*step(.02,abs(q.x)));
            paint=mix(paint,mix(paint,near_,hole),far);
          }
        }else if(kind==23){
          // A rose window: twelve petals within, twenty-four around them.
          vec2 v=(p-.5)*2.;float r=length(v);
          if(r>1.)discard;
          float n=r>.56?24.:12.,s=abs(fract(atan(v.y,v.x)/6.28319*n)-.5)*2.,bar=(1.-s)*r*3.1416/n;
          float open_=step(.03,bar)*step(.045,abs(r-.56))*step(.05,abs(r-.17))*step(r,.88-.05*s*s);
          vec3 glass=mix(vec3(.035,.045,.085),vec3(.085,.04,.05),step(.5,fract(floor(atan(v.y,v.x)/6.28319*n)*.5)))*(.7+.7*chance(floor(v*18.)));
          float near_=clamp(1.7-30.*wide.x,0.,1.);
          paint=mix(paint*mix(1.,.6,step(r,.9)),mix(paint*(1.+.08*step(.92,r)),glass,open_),near_);
        }${fronts}${northernFronts}else if(kind==24){
          // Leaves in tufts.
          vec2 g=p+.3*sin(p.yx*3.1),h=p*1.7+.4*sin(p.yx*2.3+1.);
          float near_=clamp(1.7-2.6*max(wide.x,wide.y),0.,1.),tuft=chance(floor(g*2.6)),leaf=chance(floor(h*4.));
          k=mix(.96,.66+.36*tuft+.3*leaf,near_);
        }else if(kind==40){
          // A procession in relief on blue: riders, chariots and people on foot, one after another.
          float luck=chance(vec2(cell.x,5.)),near_=clamp(1.6-2.*wide.x,0.,1.);
          vec2 g=vec2(c.x*1.5+(luck-.5)*.2,c.y*1.06),b=vec2(c.x-.02,c.y-.4);
          float man=person(vec2(g.x*1.25,g.y)),steed=max(max(step(length(b*vec2(1.,2.1)),.33),step(abs(abs(b.x)-.24)+.12*b.y,.055)*step(c.y,.42)),step(length(vec2((b.x-.32)*1.2-(b.y-.18)*.5,b.y-.2)*vec2(2.2,1.)),.2)),up_=person(vec2((c.x+.04)*2.1,(c.y-.42)*1.75));
          float shape_=luck<.55?max(steed,up_):man;
          vec3 ground=paint.b>paint.r?paint*.8:mix(paint,vec3(.12,.2,.36),.75);
          paint=mix(mix(ground,vec3(.7,.63,.52),.5),mix(ground,vec3(.74,.67,.55)*(.82+.2*chance(floor(g*9.)+cell)),shape_*up),near_);
        }else if(kind==41){
          // Bare limestone: grey and yellow spots, cracks, thin layers.
          float w=max(wide.x,wide.y),big=grain(p*.13),mid=grain(p*.6+3.),small=grain(p*2.7);
          vec2 g=vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)+.7*vec2(grain(p*.5),grain(p*.5+5.)),s=vec2(g.x*.16+.37*floor(g.y*.33),g.y*.33),cut=abs(fract(s)-.5);
          float gap=max(smoothstep(.485,.498,cut.x),smoothstep(.47,.495,cut.y))*step(.35,chance(floor(s+.5)));
          paint=mix(paint,paint*vec3(1.1,1.,.86),smoothstep(.45,.8,big));
          k=.84+.2*mid+.1*(chance(floor(s))-.5)+clamp(1.4-.9*w,0.,1.)*(.24*(small-.5)-.22*gap);
        }else if(kind>=42&&kind<=44){
          // Greek houses, p.y in metres above the floor: a base of stone, plaster on clay bricks. 42: few openings, high up. 43: towards the yard. 44: none.
          float upper=step(2.9,p.y);cell.y=upper*3.+1.;
          float luck=chance(cell),near_=clamp(1.5-3.*max(wide.x,wide.y*.5),0.,1.),x_=c.x*2.5;
          float y_=p.y-upper*2.85,rough=grain(vec2(p.x*2.5+cell.x*3.,p.y)*1.3);
          vec2 s=vec2(p.x*3.4+.5*step(.5,fract(p.y*1.25)),p.y*2.5);
          vec3 stone=vec3(.42,.37,.28)*(.75+.5*chance(floor(s)))*(1.-.4*max(step(.93,fract(s.x)),step(.88,fract(s.y))));
          vec3 brick=vec3(.38,.255,.15)*brickCourse(p*vec2(5.5,8.),wide*vec2(5.5,8.),-.28);
          vec3 wall_=paint*(.9+.16*rough);
          wall_=mix(wall_,brick,step(.86,rough)*step(p.y,2.6)*.7);
          wall_=mix(wall_,stone,step(p.y,.55+.12*rough));
          float w_=0.,lo=0.,hi=0.;
          if(kind==42){if(upper>.5){if(luck>.38){w_=.3;lo=1.35;hi=2.05;}}else if(luck>.8){w_=.2;lo=1.95;hi=2.35;}}
          else if(kind==43){if(upper>.5){if(luck>.3){w_=.42;lo=.85;hi=2.;}}else if(luck>.45){w_=.5;hi=2.05;}else if(luck>.12){w_=.36;lo=1.;hi=1.95;}}
          if(w_>0.){
            vec2 g=vec2(x_,y_)+lean*.2;
            float hole=step(abs(x_),w_)*step(lo,y_)*step(y_,hi),rim=step(abs(x_),w_+.12)*step(lo-.1,y_)*step(y_,hi+.14);
            vec3 wood=luck<.6?vec3(.17,.085,.045):luck<.85?vec3(.13,.13,.08):vec3(.27,.09,.05);
            wall_=mix(wall_,wood*1.5,rim);
            float back_=step(abs(g.x),w_)*step(lo,g.y)*step(g.y,hi),shut=step(.55,fract(luck*17.))*(1.-.35*step(.9,fract(x_*5.)));
            wall_=mix(wall_,mix(paint*.3,shut>.1?wood*shut:vec3(.045,.035,.028),back_),hole);
            GLOW(hole*(1.-.75*step(.1,shut))*.8,1.);
          }
          paint=mix(paint*(kind==43?.86:.93),wall_,near_);
        }
        // Rain, dust and moss: streaks down the walls, spots and lichen on the roofs. No two buildings wear alike.
        if(kind!=17&&kind!=24){
          float footprint=length(fwidth(site));
          float spots=mix(grain(vec2(dot(site.xz,vec2(.31,.23)),site.y*.3+dot(site.xz,vec2(-.11,.17)))),.5,smoothstep(1.1,3.8,footprint));
          if(kind==3||kind==27){
            float roofScale=max(wide.x,wide.y);
            float moss=smoothstep(.55,.95,mix(grain(site.xz*.45),.5,smoothstep(.9,2.,roofScale))*.6+mix(grain(site.xz*1.9),.5,smoothstep(.18,.55,roofScale))*.5);
            paint=mix(paint*(.8+.36*spots),paint.b>paint.r?vec3(.16,.18,.13):vec3(.17,.14,.085),moss*(paint.b>.42?.12:.5));
          }else{
            // Small mineral grains in limewash and dressed façades. Use a
            // world-space sample so the finish continues across bay seams.
            if(footprint<.12&&(kind==1||kind==16||kind==21||kind==25||kind==28||kind==29||kind==30||kind==32||kind==33||kind>=42)){
              vec2 surface_=vec2(dot(site.xz,vec2(.8,.6)),site.y+dot(site.xz,vec2(-.35,.47)));
              float fleck=grain(surface_*vec2(9.,13.))-.5;
              paint*=1.+.105*fleck*(1.-smoothstep(.025,.12,footprint));
            }
            float streak=mix(grain(site.xz*2.3),.5,smoothstep(.14,.46,footprint))*(.35+.65*grain(vec2(site.y*.22,dot(site.xz,vec2(.13,.19)))));
            paint*=mix(vec3(1.),vec3(.7,.66,.6),.6*streak*clamp(1.5-.35*footprint,0.,1.))*(.93+.2*spots);
          }
        }
        diffuseColor.rgb=paint*k;
      }`)
  }
  m.customProgramCacheKey=()=>clock?'city-rising':'city'
  return m
}
// The ground: the sheet of the whole city, over it the sharp one. patch holds its middle, half its width, and 1 while it shows.
const soil=`
  uniform float setts;
  float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define DOT(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)
    return mix(mix(DOT(i),DOT(i+vec2(1.,0.)),f.x),mix(DOT(i+vec2(0.,1.)),DOT(i+1.),f.x),f.y);}
  // Streets of small dressed stones in rows, grey, brown and blue, laid in fields that do not quite match, with worn tracks and damp joints.
  vec3 cobbled(vec3 ink,vec2 p,float w,float broad,float mid){
    ink=mix(ink,vec3(dot(ink,vec3(.3,.59,.11)))*vec3(1.04,1.,.92),.45);ink*=1.-.38*smoothstep(.28,.6,ink.g);
    vec2 part=p/17.+.35*vec2(grain(p*.05),grain(p*.05+5.)),id=floor(part);
    float turn=.35+.5*floor(DOT(id+3.)*3.),laid=DOT(id+11.);
    vec2 q=vec2(cos(turn)*p.x+sin(turn)*p.y,cos(turn)*p.y-sin(turn)*p.x);q.y+=.1*sin(q.x*.9);
    vec2 s=q/vec2(.34,.25);s.x+=.5*step(.5,fract(floor(s.y)*.5))+.25*DOT(vec2(floor(s.y),7.));
    vec2 c=floor(s),f=abs(fract(s)-.5);
    float seen=1.-smoothstep(.05,.2,w),joint=smoothstep(.36,.47,max(f.x,f.y)),luck=DOT(c),rows=(1.-smoothstep(.12,.5,w))*(grain(vec2(s.x*.3,s.y))-.5);
    vec3 stone=ink*mix(vec3(.95,.97,1.05),vec3(1.06,1.,.9),DOT(c+21.));
    ink=mix(ink,stone*(.84+.34*luck)*(1.-.5*joint),seen);
    ink*=1.+.22*rows+.1*(laid-.5);
    // Tracks polished by wheels, damp and dust between them.
    float worn=grain(vec2(dot(p,vec2(.8,.6))*.05,dot(p,vec2(-.6,.8))*.55)),damp=smoothstep(.52,.78,grain(p*.11+31.)*.6+mid*.4);
    return ink*(.93+.16*worn)*mix(vec3(1.),vec3(.76,.77,.8),damp*.75);
  }
  // Earth and grass are never even: worn spots, dry spots, tufts and pebbles.
  vec3 soil(vec3 ink,vec2 p){
    if(ink.b>ink.r)return ink;
    float w=max(fwidth(p.x),fwidth(p.y)),green=smoothstep(.0,.06,ink.g-ink.r);
    float broad=grain(p*.021)*.6+grain(p*.067)*.4,mid=grain(p*.23+7.),fine=grain(p*1.7),tiny=grain(p*7.);
    ink*=.86+.28*broad;
    ink*=mix(vec3(1.),mix(vec3(.9,.86,.78),vec3(1.08,1.05,.96),mid),clamp(1.5-.35*w,0.,1.));
    ink=mix(ink,mix(vec3(.3,.24,.14),ink,.55),green*smoothstep(.6,.85,mid*.6+broad*.5));
    // Grey and pale ground is paved, brown ground is trodden.
    float near_=clamp(1.5-2.6*w,0.,1.),grey=(ink.r-ink.b)/max(ink.r,.001),stone=(1.-green)*(1.-smoothstep(.495,.525,grey)),earth=(1.-green)*(1.-stone);
    if(earth>.01){
      // Footpaths that cross each other, weeds where nobody walks, and loose stones.
      float way=1.-smoothstep(.03,.1+w*.03,abs(grain(p*.085+mid*.25)-.5)),weeds=smoothstep(.56,.74,grain(p*.31+19.)*.7+fine*.3)*(1.-way);
      float seen=clamp(1.5-.6*w,0.,1.);
      ink=mix(ink,ink*vec3(.6,.82,.42),weeds*earth*seen*.8);ink*=1.+earth*seen*(.11*way-.04);
      vec2 c=floor(p/.8),q=fract(p/.8)-.3-.4*vec2(DOT(c),DOT(c+17.));
      ink*=1.+earth*near_*step(DOT(c+5.),.22)*(1.-smoothstep(.1,.17,length(q)))*(DOT(c+31.)-.35)*.8;
    }
    if(stone*setts>.01){ink=mix(ink,cobbled(ink,p,w,broad,mid),stone);stone*=1.-setts;}
    if(stone*near_>.01){
      // Stones of many corners, cut to fit each other.
      vec2 s=p/.95,c=floor(s),f=s-c,own=c;float first=9.,second=9.;
      for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(float(a),float(b)),r=o+.15+.7*vec2(DOT(c+o),DOT(c+o+43.))-f;float d=dot(r,r);if(d<first){second=first;first=d;own=c+o;}else if(d<second)second=d;}
      float joint=1.-smoothstep(.03,.09+w*.5,sqrt(second)-sqrt(first));
      ink*=1.+stone*near_*(.24*(DOT(own+9.)-.5)-.22*joint);
    }
    // Where stones were laid anew, and where carts and feet go.
    if(stone>.01){
      float seen=clamp(1.5-.6*w,0.,1.);
      vec2 a=vec2(p.x*.9+p.y*.436,p.y*.9-p.x*.436)+(vec2(grain(p*.1),grain(p*.1+9.))-.5)*1.4;
      float lane=floor(a.y/5.6),wide=6.+8.*DOT(vec2(lane,4.)),x=a.x/wide+DOT(vec2(lane,8.))*5.;
      vec2 to=(.5-abs(vec2(fract(x),fract(a.y/5.6))-.5))*vec2(wide,5.6),c=floor(a/vec2(2.6,1.8));
      float gutter=1.-smoothstep(.15,.25+w,min(to.x,to.y));
      ink*=1.+stone*seen*(.22*(DOT(vec2(floor(x),lane+3.))-.5)-.17*gutter+.3*step(.9,DOT(c+7.))*(DOT(c)-.5)-.13*smoothstep(.5,.8,grain(p*.17+3.)*.6+mid*.4));
    }
    return ink*(1.+clamp(1.4-1.2*w,0.,1.)*(.16+.14*green)*(fine-.5)+clamp(1.4-5.*w,0.,1.)*(.2+.2*green)*(tiny-.5));
  }
`
// Ploughed strips in the open country of a city without fields of its own, where the ground has the colour of that country.
const strips=`${fields}
  uniform vec3 country_;
  vec3 farmed(vec3 ink,vec2 p){float open_=1.-smoothstep(.07,.13,distance(ink,country_));return open_>0.?ink*mix(vec3(1.),fields(p,0.)/vec3(.44,.47,.19),open_*.5):ink;}
`
function farm(shader,open){
  shader.uniforms.country_={value:new T.Color(open)}
  shader.vertexShader='varying vec2 vGround;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGround=position.xz;')
  shader.fragmentShader='varying vec2 vGround;'+strips+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=farmed(diffuseColor.rgb,vGround);')
}
function ground_(map,close,patch,gardens,light,open=country,setts=0){
  const m=new T.MeshLambertMaterial({map})
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,light)
    shader.uniforms.closeMap={value:close};shader.uniforms.patch_={value:patch};shader.uniforms.setts={value:setts}
    // What is painted bluer than red is water.
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mirror(outgoingLight,vGround,vec3(vGround.x,level_,vGround.y),normalize(vViewPosition),smoothstep(.015,.05,diffuseColor.b-diffuseColor.r));\n#include <opaque_fragment>').replace('#include <aomap_fragment>',inNook('vec3(vGround.x,-900.,vGround.y)')).replace('#include <fog_fragment>',haze_).replace('void main()',water+nook+'uniform float level_;'+soil+'void main()').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=soil(diffuseColor.rgb,vGround);')
    if(gardens){fieldsOf(shader,gardens);return}
    farm(shader,open)
    shader.fragmentShader=`uniform sampler2D closeMap;uniform vec4 patch_;
      `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {
        vec2 at_=(vGround-patch_.xy)/patch_.z;
        vec4 near_=texture2D(closeMap,vec2(at_.x,-at_.y)*.5+.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,near_.rgb,patch_.w*(1.-smoothstep(.82,.98,max(abs(at_.x),abs(at_.y)))));
      }`)
  }
  m.customProgramCacheKey=()=>gardens?'city-ground-fields':'city-ground'
  return m
}
// births: [from, to, start, depth] for the corners of what rises.
function bear(shape,births){
  const list=new Uint8Array(shape.attributes.normal.count*2)
  for(const [from,to,start,depth] of births)for(let i=from;i<to;i++){
    list[i*2]=Math.round(Math.max(0,Math.min(1,typeof start==='number'?start:start(i)))*255)
    list[i*2+1]=Math.min(255,Math.ceil(depth))
  }
  shape.setAttribute('birth',new T.BufferAttribute(list,2))
}
// keep: the numbers stay in memory for a tap. The others live only on the graphics card.
function geometry(mesh,keep){
  const g=new T.BufferGeometry(),n=mesh.count
  for(const [name,list,width,unit] of [['position',mesh.at,3],['normal',mesh.normal,4,true],['color',mesh.colour,4,true],['pattern',mesh.pattern,3]]){
    const attribute=new T.BufferAttribute(list.slice(0,n*width),width,unit)
    if(!keep||name!=='position')attribute.onUpload(function(){this.array=null})
    g.setAttribute(name,attribute)
  }
  g.computeBoundingSphere()
  return g
}

/** The models, sights and years of a city. */
export const cityFile=async id=>(await ({rome:()=>import('./rome3d.js'),paris:()=>import('./parisAges.js'),athens:()=>import('./athens3d.js'),dresden:()=>import('./dresden3d.js'),berlin:()=>import('./berlin3d.js'),lisbon:()=>import('./lisbon3d.js'),kassel:()=>import('./kassel3d.js'),munich:()=>import('./munich3d.js'),flensburg:()=>import('./flensburg3d.js'),frankfurt:()=>import('./frankfurt3d.js'),vienna:()=>import('./vienna3d.js'),prague:()=>import('./prague3d.js'),weimar:()=>import('./weimar3d.js'),jena:()=>import('./jena3d.js')})[id]())[id+'3d']
/**
 * Shows a city in 3D over the map in `host`. from is the place, scale and direction of the map, or null for the whole
 * city; setYear(year) moves the timeline, turned(degrees) reports how far the view is turned, ready() that it stands.
 * photos: the city can be photographed here. full: {on(), toggle()}, the full screen of the page around it. landed: a promise, the city appears only after it.
 * A city with `ages` has a town, models and sights for each of them, as in src/parisAges.js. The years between have no view.
 */
export function openCity({host:map,id,city:whole,year,from,setYear,turned,ready,photos=false,full,landed}){
  const {span,periods}=whole,ages=whole.ages||[whole],ageOf=y=>ages.findLast(a=>a.span[0]<=y)||ages[0]
  const el=document.createElement('section'),icon=i=>createElement(i).outerHTML
  el.id='city3d'
  el.innerHTML=`<div class="cityScene"><canvas class="cityNames" aria-hidden="true"></canvas><p class="cityWait" role="status"></p>
      <p class="cityYear"></p>
      <div class="cityFoot"><section class="cityCard" hidden aria-live="polite"><button class="icon" data-hide>${icon(X)}</button><h2></h2><p class="cityDates"></p><p></p><p></p></section></div></div>`
  map.append(el)
  const part=(name,inner='')=>Object.assign(document.createElement('div'),{className:name,innerHTML:inner})
  const q=s=>el.querySelector(s),time=part('cityTime',`<button class="icon" data-play></button><output></output><input type="range" min="${span[0]}" max="${span[1]}" step="1"><div class="cityPeriods"></div>`),glow=part('cityLight','<div class="dockChoice"></div><div class="cityClock"><input type="range" min="0" max="24" step=".25"><output></output></div>'),told=part('dockWords'),host=q('.cityScene'),names=q('.cityNames'),card=q('.cityCard'),about=part('cityAbout'),slider=time.querySelector('input'),wait=q('.cityWait'),sights=part('dockList'),play=time.querySelector('[data-play]')
  const within=next=>{
    const y=Math.max(span[0],Math.min(span[1],next))||1,{span:[,last]}=ageOf(y),after=ages.find(a=>a.span[0]>y)?.span[0]
    return y<=last?y:y-last<after-y?last:after
  }
  // What is known of the houses: they take the colours of city.known, and a list says what each means and how many there are.
  let city=ageOf(within(year)),kinds=city.known||[]
  const key=part('cityKnown'),known=document.createElement('button')
  key.hidden=true;known.className='cityTell'
  known.setAttribute('aria-pressed','false')
  known.onclick=()=>{const on=key.hidden;known.setAttribute('aria-pressed',String(on));key.hidden=!on;world?.tell(on&&kinds.map(k=>k[0]));pair.world?.tell(on&&(pair.world.city.known||[]).map(k=>k[0]));shares()}
  function shares(){
    if(key.hidden||!world)return
    const list=world.houses(),all=list.length||1
    key.replaceChildren(...kinds.map(([ink,...words],i)=>{
      const p=document.createElement('p'),n=list.filter(h=>h.sure===i).length
      p.innerHTML=`<i style="background:${ink}"></i><b>${n&&n<all*.01?'<1':Math.round(n/all*100)} %</b><span>${t(...words)}</span>`
      return p
    }))
  }
  // The hour of the day: four that suit every city, and a slider for all between them.
  const latitude=(city.ground.south+city.ground.north)/2,clock_=glow.querySelector('input'),low=(from,to)=>{let a=from,b=to;for(let i=0;i<20;i++){const m=(a+b)/2;if(sunAt(m,latitude).height<9)a=m;else b=m}return Math.round(a*4)/4}
  const hours=[[Sunrise,low(3,12),'Morning','Morgen'],[Sun,city.hour??15,'Day','Tag'],[Sunset,low(24,12),'Evening','Abend'],[Moon,22,'Night','Nacht']]
  glow.firstChild.append(...hours.map(([i,at])=>{const b=document.createElement('button');b.append(createElement(i),document.createElement('span'));b.onclick=()=>daytime(at);return b}))
  function daytime(at){
    if(at!==undefined){world?.shine(at);pair.world?.shine(at)}
    const now=at??city.hour??15
    clock_.value=now;glow.querySelector('output').textContent=`${Math.floor(now)%24}:${String(Math.round(now%1*60)).padStart(2,'0')}`
    ;[...glow.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(hours[i][1]===now)))
    bar()
  }
  clock_.oninput=()=>daytime(Number(clock_.value))
  let world,later,playing,done=false,asked=year
  year=within(year)
  // The same city in a later year over this one. Both keep the same eye, hour and colours.
  const follow=()=>{if(world)pair.world?.stand(world.held())}
  const pair=thenAndNow({host,foot:q('.cityFoot'),periods,end:span[1],dated,year:()=>year,choose:next=>choose(next),
    changed(on){el.classList.toggle('comparing',on);card.hidden=true;photoChanged();bar();world?.redraw()},
    redraw(){world?.redraw();pair.world?.redraw()},
    async build(at,host,names,hidden){
      const city=ageOf(at),parts=await partsOf(city)
      if(done)return
      const made=scene({city,...parts,host,names,year:()=>at,show,stand:world?.held()||held,turned(){},led:true,hidden})
      made.shine(Number(clock_.value))
      if(!key.hidden)made.tell((city.known||[]).map(k=>k[0]))
      // The view may have moved while it was built.
      made.stand(world?.held()||held)
      return Object.assign(made,{city})
    }})
  // The view below has its own keys.
  el.addEventListener('keydown',e=>e.stopPropagation())
  q('[data-hide]').onclick=()=>{card.hidden=true}
  // The bar at the foot of the picture, the same as in every 3D place.
  const sound=modelSound('city',id),dock=stageDock(host,{zoom:k=>world?.zoom(k),home:()=>world?.home()}),walk=walks.find(w=>w.more?.[2].startsWith(`#cities?city=${id}&`))
  function bar(){
    const now=Number(clock_.value)
    dock.set(world?[
      {id:'light',icon:now<hours[0][1]-1||now>hours[2][1]+1?Moon:now<=hours[0][1]?Sunrise:now>=hours[2][1]?Sunset:Sun,name:t('Light','Licht'),tray:glow},
      {id:'year',icon:History,name:t('Year','Jahr'),value:dated(year),tray:time,shown(){const on=time.querySelector('[aria-pressed=true]');if(on)on.parentElement.scrollLeft=on.offsetLeft-on.parentElement.offsetLeft-20}},
      {id:'compare',icon:SquareSplitHorizontal,name:t('Compare','Vergleich'),on:pair.on,run:()=>{dock.close();pair.toggle()}},
      {id:'places',icon:MapPin,name:t('Places','Orte'),tray:sights,once:true},
      walk&&{id:'walk',icon:Footprints,name:t('Walk','Rundgang'),run:()=>openLink('#walks?place='+walk.id)},
      {id:'info',icon:Info,name:t('Info','Info'),tray:told},
      {id:'sound',button:sound},
      full&&fullItem(full.on(),full.toggle)]:[])
  }
  function dates(){
    const german=Number(language==='de'),beyond=asked>span[1]?t(' · the 3D view ends here',' · hier endet die 3D-Ansicht'):asked<span[0]?t(' · the 3D view begins here',' · hier beginnt die 3D-Ansicht'):asked&&asked!==year?t(` · no 3D view for ${asked}`,` · keine 3D-Ansicht für ${asked}`):''
    q('.cityYear').textContent=`${city.name[german]} ${t('around','um')} ${dated(year)}${beyond}`
    time.querySelector('output').textContent=dated(year);bar()
    slider.value=year
    slider.setAttribute('aria-valuetext',dated(year))
    slider.style.setProperty('--pct',(year-span[0])/(span[1]-span[0])*100+'%')
    ;[...time.querySelector('.cityPeriods').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(periods[i][0]===year)))
    pair.years()
  }
  const title=(b,text)=>{b.title=text;b.setAttribute('aria-label',text)}
  const make=(text,action)=>{const b=document.createElement('button');b.textContent=text;b.onclick=action;return b}
  function labels(){
    el.setAttribute('aria-label',t(city.name[0]+' in 3D',city.name[1]+' in 3D'))
    slider.setAttribute('aria-label',t('Year','Jahr'))
    title(q('[data-hide]'),t('Close','Schließen'))
    title(play,playing?'Pause':t('Play the development','Entwicklung abspielen'))
    glow.setAttribute('aria-label',t('Time of day','Tageszeit'));clock_.setAttribute('aria-label',t('Hour','Uhrzeit'));[...glow.querySelectorAll('button')].forEach((b,i)=>{b.lastChild.textContent=t(...hours[i].slice(2))})
    known.textContent=t('Which houses are known?','Welche Häuser sind belegt?');shares()
    time.querySelector('.cityPeriods').replaceChildren(...periods.map(([y,name])=>make(t(...name)+' · '+dated(y),()=>choose(y))))
    told.replaceChildren(sureMark('city','reconstructed',['The ground plans come from the plan of the city. Most heights are estimated, and columns, windows and roofs follow what was usual, not a survey. The card of a building says where its height comes from.','Die Grundrisse stammen aus dem Plan der Stadt. Die meisten Höhen sind geschätzt, Säulen, Fenster und Dächer folgen dem Üblichen, nicht einer Vermessung. Woher seine Höhe stammt, sagt die Karte eines Gebäudes.']),...city.known?[known,key]:[],about)
    sights.replaceChildren(...city.sights.map(([name,lon,lat,far,turn,first=-Infinity])=>make(t(...name),()=>{
      if(city.dated){if(first>0&&year!==first)choose(first)}else if(year<first)choose(city.usual)
      world?.look(lon,lat,far,turn)
    })))
    wait.textContent=t('Building the city…','Die Stadt entsteht …')
    about.innerHTML=t(...city.about)+
      `<p>${city.sources.map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener">${name}</a>`).join(' · ')} · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> (ODbL)</p><p>${demCredit}</p>`
    pair.labels();dates()
    world?.redraw();pair.world?.redraw()
  }
  // Full screen has no timeline, so the periods play here.
  function pause(){
    clearInterval(playing);playing=null
    play.replaceChildren(createElement(Play));title(play,t('Play the development','Entwicklung abspielen'))
  }
  function choose(next){pause();setYear(next)}
  function step(){
    const next=periods.find(([y])=>y>year)
    if(next)setYear(next[0])
    if(!next||next===periods.at(-1))pause()
  }
  play.onclick=()=>{
    if(playing)return pause()
    playing=setInterval(step,5400)
    play.replaceChildren(createElement(Pause));title(play,'Pause')
    if(year>=periods.at(-1)[0])setYear(periods[0][0])
    else step()
  }
  pause()
  slider.oninput=()=>{pause();time.querySelector('output').textContent=dated(Number(slider.value)||1);clearTimeout(later);later=setTimeout(()=>setYear(Number(slider.value)||1),160)}
  daytime();labels()
  const stopLabels=onLanguage(labels)
  const failed=e=>{
    console.error(e)
    el.classList.add('failed')
    // Without a connection the plan of the city is missing, which has nothing to do with WebGL.
    wait.textContent=/WebGL/.test(e?.message)?t('The 3D view could not be opened. It needs WebGL 2.','Die 3D-Ansicht ließ sich nicht öffnen. Sie braucht WebGL 2.'):
      t('The 3D view could not be loaded. Check the connection and try again.','Die 3D-Ansicht konnte nicht geladen werden. Bitte die Verbindung prüfen und erneut versuchen.')
  }
  // stand: the view of the age before, which the next one keeps.
  const partsOf=mine=>Promise.all([Promise.all([read('plans/'+id),mine.town&&readTown(mine.town_||id,mine)]),fetch('./'+mine.ground.file).then(r=>{if(!r.ok)throw Error(mine.ground.file);return r.arrayBuffer()}),new Promise(r=>setTimeout(r,30)),mine.load?.()])
    .then(([[plan,town],buffer])=>({items:unpack(town?town.join(mine.moved?plan.items.filter(i=>!mine.moved.includes(`${i[5]}|${i[2]}`)):plan.items):plan.items,plan.unit),town,buffer}))
  function load(stand){
    const mine=city
    return Promise.all([partsOf(mine),landed]).then(([parts])=>{
      if(done||mine!==city)return
      world=scene({city,...parts,host,names,year:()=>year,show,from,stand,turned(degrees){turned(degrees);follow()},hidden:pair.covers,front:()=>pair.leads()&&pair.world})
      follow()
      if(clock_.value!=world.hour())world.shine(Number(clock_.value))
      wait.hidden=true
      el.classList.add('ready');bar()
      if(!key.hidden)world.tell(kinds.map(k=>k[0]))
      shares()
      if(!stand)ready()
      if(photos)noPhoto=forPhotos(world)
    }).catch(failed)
  }
  /** Makes the city known to the photo mode. Its eye: hour and camera. */
  let noPhoto
  const forPhotos=mine=>photoStage({...mine.photo,shown:()=>!el.classList.contains('comparing'),link:()=>`${cityLink(id)}?year=${year}`,name:()=>[t(...city.name),dated(year)],
    eye:()=>[mine.hour(),...mine.held().flat()],stand([hour,...seen]){daytime(hour);mine.stand([seen.slice(0,3),seen.slice(3)])}})
  let held
  function change(){
    noPhoto?.()
    city=ageOf(year);kinds=city.known||[]
    held=world?.held()||held
    world?.dispose();world=null;bar()
    card.hidden=true;wait.hidden=false
    labels();load(held)
  }
  load()
  function show(item){
    card.hidden=!item
    if(!item)return
    const [dates,text,high]=card.querySelectorAll('p'),german=Number(language==='de'),{height,source,rough}=item.model
    wear(card,moodAt(year,(city.ground.west+city.ground.east)/2,(city.ground.south+city.ground.north)/2))
    card.querySelector('h2').textContent=item.name[german]
    dates.textContent=item.about.dates[german];text.textContent=item.about.text[german]
    high.replaceChildren()
    if(height){
      const metres=(Math.round(height*10)/10).toLocaleString(language)
      if(source){
        high.append(t(`About ${metres} m high · `,`Etwa ${metres} m hoch · `))
        high.append(Object.assign(document.createElement('a'),{textContent:source[0],href:source[1],target:'_blank',rel:'noopener'}))
      }else high.append(t(`About ${metres} m high, estimated`,`Etwa ${metres} m hoch, geschätzt`))
    }
    // A building that the castle museum shows with all its land.
    if(item.more?.castle)high.append(high.childNodes.length?' · ':'',Object.assign(document.createElement('button'),{className:'cityMuseum',textContent:t('See it with its park','Mit seinem Park ansehen'),onclick:()=>openLink('#castles?castle='+item.more.castle)}))
  }
  let building
  return {
    id,get city(){return city},
    get ready(){return Boolean(world)},
    // The year of the plan, which may lie outside the years in 3D.
    sync(next){
      if(next===asked)return
      asked=next
      const before=year
      year=within(next)
      dates()
      if(year===before)return
      if(ageOf(year)!==city){clearTimeout(building);return change()}
      if(!world)return
      clearTimeout(building);building=setTimeout(()=>{world?.build();shares()},120)
    },
    has:(lon,lat)=>{const {west,south,east,north}=city.ground;return lon>west&&lon<east&&lat>south&&lat<north},
    look:(lon,lat)=>world?.look(lon,lat,650),
    home:()=>world?.home(),zoom:k=>world?.zoom(k),north:()=>world?.north(),
    // The full screen has changed.
    bar,
    parts:()=>world?.parts(),walk:(...a)=>world?.walk(...a),
    // Centre, scale and direction of the map that shows the same.
    eye:()=>world?.eye(),
    // Turns back to a map seen from above. then() gets its centre, pixels per metre and direction.
    flatten(then){pair.close();el.classList.add('leaving');world.flatten(then)},
    remove(fade){
      if(done)return
      done=true
      pair.close()
      noPhoto?.()
      pause();clearTimeout(later);clearTimeout(building);stopLabels();dock.remove()
      el.classList.remove('ready')
      setTimeout(()=>{world?.dispose();el.remove()},fade?300:0)
    }
  }
}

// led: another view moves the camera. hidden() tells that nobody sees the picture now. front() is the scene that lies over
// this one and gets its taps.
function scene({city,items,town,buffer,host,names,year,show,from,stand,turned,led=false,hidden,front}){
  // A city can bring houses of its own, drawn with the same arguments as house() in cityModel.js.
  const drawHouse=city.house||house,drawPerson=city.person||person
  const {ground}=city,k=Math.cos((ground.south+ground.north)/360*Math.PI)*METRES,lon0=(ground.west+ground.east)/2,lat0=(ground.south+ground.north)/2
  const place=(lon,lat)=>[(lon-lon0)*k,(lat0-lat)*METRES]
  const land=landscape(ground,buffer,k),{x1,z1}=land,{nx,ny}=ground
  const shapes={...models,...city.shapes},heart=place(...city.heart),streams=city.streams||{},green=city.country||country,air=city.haze||haze
  const line=numbers=>{const {points}=numbers,out=[];for(let i=0;i<points.length;i+=2)out.push(place(points[i],points[i+1]));return out}
  const ringOf=numbers=>{const r=line(numbers),a=r[0],b=r.at(-1);if(Math.hypot(a[0]-b[0],a[1]-b[1])<.2)r.pop();return r}
  for(const item of items){
    item.parts=areas(item.areas.map(ringOf).filter(r=>r.length>2));item.ways=item.lines.map(line);item.spot=place(...item.points)
    const [kind,height,source,more={}]=city.models[item.name[0]]||city.common?.[item.kind]||usual[item.kind]||['none',0]
    // A square with a colonnade in the plan gets one here too.
    item.model=item.kind==='a'&&item.parts[0]?.holes.length&&!height?{kind:'court',height:11}:{kind:item.parts.length?kind:'none',height,source}
    item.more=more.at?{...more,centre:place(...more.at)}:more
    if(town){
      item.more={...item.more,slopes:town.roofs[item.name[0]]}
      if(more.dome)Object.assign(item.more,{centre:place(...more.dome),domeRadius:more.dome[2]})
      // Rank 9 is ground that is only painted.
      if(item.rank===9)item.model={kind:'none',height:0}
    }
    if(city.groves?.test(item.name[0]))item.kind='o'
  }
  // A river whose bank was moved has an outline for each time. That of today cuts the streets.
  const rivers=cityRivers(city,items,place)
  let river=rivers.find(i=>i.row[3]===null)||rivers[0]
  // The river can have no name in the plan. Then the city gives it, with its place.
  if(city.waterName)for(const item of rivers)Object.assign(item,{name:city.waterName,spot:place(...city.waterAt)})
  // Streets of today that cross the river where no bridge stood in these years.
  const streets_=city.timed?items.filter(i=>i.kind==='r'&&!new RegExp(city.bridges).test(i.name[0])).map(i=>[i,i.ways]):[]
  const ringsOf=item=>item.parts.flatMap(p=>[p.ring,...p.holes])
  let banks=[]
  const cut=()=>{
    if(!river)return
    banks=ringsOf(river).flat()
    const wet=([x,z])=>inWater(river.parts,x,z)
    for(const [item,ways] of streets_)item.ways=ways.flatMap(way=>{
      const parts=[wet(way[0])?[]:[way[0]]]
      way.slice(1).forEach((b,i)=>{
        const a=way[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/20)
        for(let k=1;k<=n;k++){const p=[a[0]+k/n*(b[0]-a[0]),a[1]+k/n*(b[1]-a[1])];if(wet(p)){if(parts.at(-1).length)parts.push([])}else if(k===n||!parts.at(-1).length||wet([p[0]+(b[0]-a[0])/n,p[1]+(b[1]-a[1])/n]))parts.at(-1).push(p)}
      })
      return parts.filter(p=>p.length>1)
    })
  }
  cut()
  const phone=Math.min(innerWidth,innerHeight)<700

  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),canvas=renderer.domElement
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  renderer.setClearColor(air)
  host.prepend(canvas)
  canvas.tabIndex=0
  const world=new T.Scene();world.fog=new T.Fog(air,...city.fog||[5500,19000])
  const hemisphere=new T.HemisphereLight('#cfe0f5','#9c8763',1.45),light={...lights(),level_:{value:city.river??0}},lamps=lampsOf(light),pond=!phone&&river&&pondOf(light,city.river)
  const sky=skyOf(light,soil),nooks=nooksOf(light,{x1,z1,step:Math.max(phone?6:4,x1/700)})
  world.add(hemisphere,sky,lamps.group)
  const woods=cityTrees(renderer,light,phone);world.add(woods.group)
  const sun=new T.DirectionalLight('#ffefd6',3.3),bounce=new T.DirectionalLight,aim=light.toSun.value
  let hour=city.hour??15
  const daylight=()=>shine(light,{hour,latitude:lat0,air,windows:city.windows,sun,bounce,hemisphere,fog:world.fog,reach:city.fog||[5500,19000]})
  daylight()
  sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?2048:4096);sun.shadow.intensity=.9
  world.add(sun,sun.target,bounce)
  const camera=new T.PerspectiveCamera(38,1,5,40000),controls=new OrbitControls(camera,canvas)
  Object.assign(controls,{maxPolarAngle:1.5,minPolarAngle:.02,minDistance:70,maxDistance:9000,screenSpacePanning:false,zoomSpeed:1.2})
  dragMoves(controls)

  /* The ground with everything that lies flat on it. */
  const shape=new T.PlaneGeometry(2*x1,2*z1,nx-1,ny-1).rotateX(-Math.PI/2)
  const sheet=document.createElement('canvas');sheet.width=phone?3072:4096;sheet.height=Math.round(sheet.width*z1/x1)
  const paint=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  // The ground around the place in view has a sheet of its own, drawn sharply once the view rests.
  const close=document.createElement('canvas');close.width=close.height=phone?1536:2048
  const closePaint=close.getContext('2d'),closeTexture=new T.CanvasTexture(close),patch=new T.Vector4(0,0,1,0)
  closeTexture.colorSpace=T.SRGBColorSpace;closeTexture.anisotropy=texture.anisotropy
  // Towns of the modern age have small paving stones, ancient ones slabs.
  const setts=Boolean(town)&&city.setts!==false,walks=setts?['#7d766a','#b3ab9c','#a39b8d','#6f695f','#8b8478']:['#9a8963','#ddd0b0','#c9bda2','#80755f','#a89d86']
  const meadow=town&&gardenSheet()
  // Painted ground lies on the fields with its own transparency.
  if(town)for(const sheet of [texture,closeTexture])Object.assign(sheet,{colorSpace:T.NoColorSpace,premultiplyAlpha:true})
  const earth=ground_(texture,closeTexture,patch,meadow&&{map:meadow.texture,x1,z1},light,green,setts?1:0),floor=new T.Group()
  // In 36 parts that share their corners, so that those outside the view are skipped.
  const tiles=[],{array:faces}=shape.index
  for(let b=0;b<6;b++)for(let a=0;a<6;a++){
    const list=[],[i0,i1]=[a,a+1].map(q=>Math.round(q*(nx-1)/6)),[j0,j1]=[b,b+1].map(q=>Math.round(q*(ny-1)/6)),part=new T.BufferGeometry()
    for(let j=j0;j<j1;j++)for(let i=i0*6,row=j*(nx-1)*6;i<i1*6;i++)list.push(faces[row+i])
    part.attributes=shape.attributes;part.setIndex(list)
    const mesh=new T.Mesh(part,earth);mesh.castShadow=mesh.receiveShadow=true
    floor.add(mesh);tiles.push(part)
  }
  const apron=new T.Mesh(new T.BufferGeometry(),earth);apron.receiveShadow=true;floor.add(apron)
  // The outskirts and the detailed terrain meet at the same atmospheric depth.
  function distant(shader){
    Object.assign(shader.uniforms,light)
    shader.fragmentShader='uniform vec3 toSun;uniform vec3 glow;uniform float warm;uniform float dayAir;\n'+shader.fragmentShader.replace('#include <fog_fragment>',haze_)
  }
  const beyond=new T.Mesh(new T.RingGeometry(Math.min(x1,z1)*.9,60000,48).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:land.far?air:country}));beyond.position.y=land.far?-3:2
  beyond.material.onBeforeCompile=distant
  // Between the pieces of the ground a pixel can stay open for a moment. A dark bed below it keeps such places from sparkling.
  const bed=new T.Mesh(new T.CircleGeometry(Math.min(x1,z1)*.95,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#5c7f86'}));bed.position.y=-4
  const stone=material({side:T.DoubleSide},null,light),plaster=material({},null,light)
  // What was built since the last year rises out of the ground, houses too.
  const clock={now:{value:1e9},spread:{value:1}},rising=material({side:T.DoubleSide},clock,light),sprouting=material({},clock,light),shadow=risingShadow(clock),fresh=new T.Mesh(new T.BufferGeometry(),rising),freshPosts=new T.Mesh(new T.BufferGeometry(),rising)
  const monuments=new T.Mesh(new T.BufferGeometry(),stone),posts=new T.Mesh(new T.BufferGeometry(),stone),quarters=new T.Group()
  for(const mesh of [monuments,posts,fresh,freshPosts])mesh.castShadow=true
  fresh.customDepthMaterial=freshPosts.customDepthMaterial=shadow
  monuments.receiveShadow=posts.receiveShadow=fresh.receiveShadow=freshPosts.receiveShadow=true
  world.add(floor,bed,beyond,monuments,posts,fresh,freshPosts,quarters)
  const wide_=land.far&&countryside()
  if(wide_)world.add(wide_)
  // The hills and the sea around the city, without the part that the fine ground fills.
  function countryside(){
    const {n,cells,reach,heights,x1,z1}=land.far,shape=new T.PlaneGeometry(2*x1,2*z1,n-1,n-1).rotateX(-Math.PI/2),{position}=shape.attributes,ink=[],index=[],{array}=shape.index
    for(let i=0;i<n*n;i++)position.setY(i,Math.max(0,heights[i]))
    shape.computeVertexNormals()
    const c=new T.Color(),plain=new T.Color(green),wood=new T.Color('#7c8a5c'),bare=new T.Color('#b3a88f'),sea=new T.Color('#3f7f92')
    for(let i=0;i<n*n;i++){
      const y=heights[i],steep=1-shape.attributes.normal.getY(i)
      if(y<=0)c.copy(sea)
      else c.copy(plain).lerp(wood,Math.min(.85,Math.max(0,(y-130)/250)+steep*2)).lerp(bare,Math.min(.7,Math.max(0,(y-500)/700)))
      ink.push(c.r,c.g,c.b)
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(ink,3))
    for(let q=0;q<array.length;q+=6){
      const i=q/6%(n-1),j=Math.floor(q/6/(n-1))
      if(i<reach||j<reach||i>=reach+cells||j>=reach+cells)index.push(...array.slice(q,q+6))
    }
    shape.setIndex(index)
    const m=new T.MeshLambertMaterial({vertexColors:!city.fields})
    m.onBeforeCompile=shader=>{if(city.fields)fieldsOf(shader);else farm(shader,green);distant(shader)}
    return new T.Mesh(shape,m)
  }
  // The river beyond the fine ground.
  if(town?.river){
    const water=new Mesh()
    for(const rings of town.river)lid(water,{ring:rings[0],holes:rings.slice(1)},city.river+1.2,'river',1,WATER)
    world.add(new T.Mesh(geometry(water),plaster))
  }
  // Where the gardens around the houses lie, at one point in 20 metres.
  function gardenSheet(){
    const sheet=document.createElement('canvas');sheet.width=sheet.height=512
    const texture=new T.CanvasTexture(sheet)
    return {texture,draw(list){
      const ctx=sheet.getContext('2d'),sx=512/(2*x1),sz=512/(2*z1),r=Math.max(2,95*sx)
      ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,512,512);ctx.fillStyle='#fff';ctx.globalAlpha=.16
      list.forEach((h,i)=>{if(i%3)return;ctx.beginPath();ctx.arc((h.x+x1)*sx,(h.z+z1)*sz,r*(.6+h.tint*.8),0,7);ctx.fill()})
      texture.needsUpdate=true
    }}
  }
  // Where houses may stand: 1 metre in 4.
  const plot=document.createElement('canvas'),fine=4;plot.width=Math.ceil(2*x1/fine);plot.height=Math.ceil(2*z1/fine)
  const pen=plot.getContext('2d',{willReadFrequently:true})
  const trace=(ctx,scale,rings,close=true)=>{
    ctx.beginPath()
    for(const ring of rings){ring.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo']((x+x1)*scale,(z+z1)*scale));if(close)ctx.closePath()}
  }
  const wide=rank=>[9,7,5.5,5][rank]||5

  const cleared=city.clear.map(([from,to,ink,ring,trees])=>[from,to,ink,ring.map(p=>place(...p)),trees])
  const clear=()=>cleared.filter(([from,to])=>from<=year()&&(to??Infinity)>=year())

  const squares_=(city.paved||[]).map(([from,to,ink,ring,over])=>[from,to,ink,ring.map(p=>place(...p)),over]),paved=()=>squares_.filter(([from,to])=>from<=year()&&to>=year())

  // s: pixels of a metre. The sharp sheet starts at x0, z0 and gets kerbs and paving.
  function draw(paint,s,now,town_,x0=-x1,z0=-z1,near){
    const next=random(3),W=2*x1*s,H=2*z1*s
    const fill=(rings,ink,alpha=1,rule='evenodd')=>{trace(paint,s,rings);paint.globalAlpha=alpha;paint.fillStyle=ink;paint.fill(rule);paint.globalAlpha=1}
    paint.setTransform(1,0,0,1,-(x0+x1)*s,-(z0+z1)*s)
    if(town){paint.save();paint.setTransform(1,0,0,1,0,0);paint.clearRect(0,0,paint.canvas.width,paint.canvas.height);paint.restore()}
    else{paint.fillStyle=green;paint.fillRect(0,0,W,H)}
    // Fields and pastures.
    if(!town)for(let i=0;i<900;i++){
      paint.save();paint.translate(next()*W,next()*H);paint.rotate(Math.floor(next()*3)*.5+.2)
      paint.globalAlpha=.28;paint.fillStyle=['#c3b878','#8f9f63','#b7a86c','#7f9258','#cbbd86'][Math.floor(next()*5)]
      paint.fillRect(0,0,(60+next()*170)*s,(50+next()*110)*s);paint.restore()
    }
    paint.lineJoin=paint.lineCap='round'
    const line_=(ways,ink,width)=>{trace(paint,s,ways,false);paint.strokeStyle=ink;paint.lineWidth=width*s;paint.stroke()}
    if(town_){const soil=city.soil?.(year())||'#c6b48c';fill([town_],soil);trace(paint,s,[town_]);paint.strokeStyle=soil;paint.lineWidth=24*s;paint.globalAlpha=.6;paint.stroke();paint.globalAlpha=1}
    // Yards, gardens and workshops where a city has grown, in place of fields.
    if(city.timed)for(const item of now)if(item.kind==='g')fill(ringsOf(item),city.hedges?'#98a06a':'#adaa7c')
    for(const [,,ink,ring] of paved()){
      // The paving ends little by little.
      if(city.timed)for(const width of [44,30,18,8]){trace(paint,s,[ring]);paint.strokeStyle=ink;paint.lineWidth=width*s;paint.globalAlpha=.22;paint.stroke();paint.globalAlpha=1}
      fill([ring],ink)
    }
    for(const [,,ink,ring] of clear())fill([ring],ink)
    if(city.hedges){
      // A garden to each house outside the old streets: grass, beds and a hedge.
      const plots=random(83),hidden=paved().map(p=>p[3])
      for(const h of homes){
        const u=plots(),v=plots(),side_=v<.5?1:-1,deep=9+u*13,a=h.l/2+2+v*3,b0=side_*(h.w/2-1),b1=side_*(h.w/2+deep),{x,z,ux,uz}=h
        if(Math.abs(x-x0-paint.canvas.width/2/s)>paint.canvas.width/2/s+40||Math.abs(z-z0-paint.canvas.height/2/s)>paint.canvas.height/2/s+40||hidden.some(r=>inside(r,x,z)))continue
        const q=(c,b)=>[x+c*ux-b*uz,z+c*uz+b*ux],ring=[q(-a,b0),q(a,b0),q(a,b1),q(-a,b1)]
        fill([ring],['#7f9a55','#8ca05f','#748f4f','#97a468'][Math.floor(u*4)],.9)
        if(near||s>.9)for(let k=0;k<3;k++){const c=-a+(k+.3)*a*.6,d=b0+(b1-b0)*.42;fill([[q(c,d),q(c+a*.42,d),q(c+a*.42,b1*.96),q(c,b1*.96)]],['#7a6a48','#8b7a50','#6c7f43'][Math.floor(v*97+k)%3],.75)}
        trace(paint,s,[ring]);paint.strokeStyle='#4f6a38';paint.lineWidth=1.3*s;paint.stroke()
      }
    }
    if(town){
      // Trodden earth around the houses, which makes the streets between them.
      const x9=x0+paint.canvas.width/s+20,z9=z0+paint.canvas.height/s+20
      paint.fillStyle='#b8a67f';paint.beginPath()
      let drawn=0
      for(const h of homes){
        if(h.x<x0-20||h.x>x9||h.z<z0-20||h.z>z9)continue
        const a=h.l/2+3.4,b=h.w/2+3.4,{ux,uz}=h,x=h.x+x1,z=h.z+z1
        paint.moveTo((x-a*ux+b*uz)*s,(z-a*uz-b*ux)*s);paint.lineTo((x+a*ux+b*uz)*s,(z+a*uz-b*ux)*s);paint.lineTo((x+a*ux-b*uz)*s,(z+a*uz+b*ux)*s);paint.lineTo((x-a*ux-b*uz)*s,(z-a*uz+b*ux)*s);paint.closePath()
        // One path for all of them would take seconds.
        if(++drawn%100===0){paint.fill();paint.beginPath()}
      }
      paint.fill()
      if(setts)for(const [,,ink,ring] of paved())fill([ring],ink,.72)
    }
    for(const item of now)if(item.kind==='o'&&item.rank<9){fill(ringsOf(item),'#7f9a58');trace(paint,s,ringsOf(item));paint.strokeStyle='#b8a878';paint.lineWidth=3*s;paint.stroke()}
    if(town)for(const item of now)if(item.kind==='e'){line_(item.ways,'#94876f',7);line_(item.ways,'#5f564a',near?1.5:2.6);if(near)line_(item.ways,'#94876f',1.2)}
    for(const item of now)if(item.kind==='q'&&streams[item.name[0]]){const w=streams[item.name[0]];line_(item.ways,'#8d8a5e',w*1.6);line_(item.ways,'#b2aa79',w*1.3);line_(item.ways,'#608992',w)}
    const roads=now.filter(i=>i.kind==='r'&&!i.bridge)
    // Streets between blocks whose outline is known: a paved roadway, and walks along the houses.
    const fronts=(town?.blocks||[]).filter(b=>b.first<=year()&&b.rings[0].some(([x,z])=>Math.abs(x-x0-paint.canvas.width/2/s)<paint.canvas.width/2/s+60&&Math.abs(z-z0-paint.canvas.height/2/s)<paint.canvas.height/2/s+60))
    const edge=(ink,width)=>{for(const b of fronts){trace(paint,s,b.rings);paint.strokeStyle=ink;paint.lineWidth=width*s;paint.stroke()}}
    if(fronts.length)edge(near?'#a89d86':'#b9ad93',22)
    for(const item of roads)line_(item.ways,walks[0],wide(item.rank)+(near?1.6:2.5))
    // Raised walks on both sides of a roadway of dark stone. From afar both blend into one tone.
    for(const item of roads)line_(item.ways,walks[near?1:2],wide(item.rank)+(near?1:0))

    if(near){
      const inView=(x,z)=>x>x0-3&&z>z0-3&&(x-x0)*s<paint.canvas.width+3*s&&(z-z0)*s<paint.canvas.height+3*s
      for(const item of roads)line_(item.ways,walks[3],wide(item.rank)*.7+.5)
      for(const item of roads)line_(item.ways,walks[4],wide(item.rank)*.7)
      // Single slabs, as large as those of the Via Appia.
      if(s>1.1&&!setts)for(const item of roads)for(const way of item.ways){
        const half=wide(item.rank)*.35,rows=Math.max(3,Math.round(half*2/1.15)),step=half*2/rows
        for(const [x,z,ux,uz] of along(way,1.25))if(inView(x,z))for(let k=0;k<rows;k++){
          const b=-half+(k+.5)*step,a=(k%2)*.6+(next()-.5)*.3,tone=next()
          paint.setTransform(ux*s,uz*s,-uz*s,ux*s,(x+a*ux-b*uz-x0)*s,(z+a*uz+b*ux-z0)*s)
          paint.fillStyle=['#b4a991','#a0957e','#aba08a','#978c77','#bbb09a'][Math.floor(tone*5)]
          paint.beginPath();paint.moveTo(-.55,-.3);paint.lineTo(-.2,-.5);paint.lineTo(.4,-.46);paint.lineTo(.56,.1);paint.lineTo(.2,.5);paint.lineTo(-.42,.42);paint.fill()
        }
      }
      paint.setTransform(1,0,0,1,-(x0+x1)*s,-(z0+z1)*s)
    }
    for(const [,,ink,ring,over] of paved())if(over)fill([ring],ink)
    if(fronts.length){edge(near?'#ddd0b0':'#c9bda2',near?6:4);for(const b of fronts)fill(b.rings,'#a79a76')}
    if(town)for(const item of now)if(item.rank===9&&'ao'.includes(item.kind))fill(ringsOf(item),item.kind==='a'?'#d3c59c':'#7f9a55')
    for(const item of now)if(item.kind==='a'&&item.rank<9||['temple','baths','bathsDome','court'].includes(item.model.kind)){
      const rings=item.parts.map(p=>p.ring)
      fill(rings,item.kind==='m'?'#b9b98a':city.timed?'#bcb09a':'#d9cfb8')
      if(!near||item.kind==='m')continue
      // Slabs of a square, laid along its long side as in lid() of cityModel.js.
      for(const ring of rings){
        const f=frame(ring),grid=[]
        for(let b=-3*Math.floor(f.w/6);b<=f.w/2;b+=3)grid.push([[-f.l/2,b],[f.l/2,b]])
        for(let a=-3*Math.floor(f.l/6);a<=f.l/2;a+=3)grid.push([[a,-f.w/2],[a,f.w/2]])
        paint.save();trace(paint,s,[ring]);paint.clip()
        trace(paint,s,grid.map(g=>g.map(([a,b])=>[f.x+a*f.ux-b*f.uz,f.z+a*f.uz+b*f.ux])),false);paint.strokeStyle='#8f836a';paint.globalAlpha=.3;paint.lineWidth=.12*s;paint.stroke()
        paint.restore();trace(paint,s,[ring]);paint.strokeStyle='#a99d82';paint.lineWidth=.5*s;paint.stroke()
      }
    }
    // Close to a wall less light comes from the sky.
    if(near){
      const reach=[[4.2,.1],[2.6,.13],[1.2,.17]],seen=homes.filter(h=>Math.abs((h.x-x0)*s-paint.canvas.width/2)<paint.canvas.width/2+20*s&&Math.abs((h.z-z0)*s-paint.canvas.height/2)<paint.canvas.height/2+20*s)
      paint.fillStyle=paint.strokeStyle='#4a3b28'
      for(const [d,alpha] of reach){
        paint.globalAlpha=alpha
        for(let i=0;i<seen.length;i+=100)fill(seen.slice(i,i+100).map(({x,z,ux,uz,l,w})=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*(l/2+d)*ux-b*(w/2+d)*uz,z+a*(l/2+d)*uz+b*(w/2+d)*ux])),'#4a3b28',alpha,'nonzero')
        paint.globalAlpha=alpha;paint.lineWidth=d*2.6*s
        for(const item of now)if(item.model.kind!=='none'&&item.parts.length&&item.more?.shade!==false&&!'ghoijrwq'.includes(item.kind)){trace(paint,s,item.parts.map(p=>p.ring));paint.stroke()}
      }
      paint.globalAlpha=1
    }
    // Only the landward half of each bank survives. Paint all banks before
    // filling the water, so no road or bank cuts across a confluence.
    const water=now.filter(i=>i.kind==='h'&&i.parts.length&&(town||i.rank<9))
      .map(i=>({rings:ringsOf(i),width:i.rank===9?.8:i===river||i.rank===0?city.bankWidth??3:1.5,
        colour:i.rank===9?'#5f8f98':town?colours.river:colours.water}))
    for(const {rings,width} of water){
      trace(paint,s,rings)
      // Preserve the underlying grass or paving at the top of the bank.
      paint.strokeStyle=town?'#a59d7680':'#8d8a5e80';paint.lineWidth=2*width*s;paint.stroke()
      paint.strokeStyle=town?'#b8ab88ba':'#a79f72ba';paint.lineWidth=width*s;paint.stroke()
    }
    for(const {rings,colour,width} of water){
      fill(rings,colour)
      // Confine the shallow shelf to the water side, including around islands.
      if(width*s<.5)continue
      paint.save();paint.clip('evenodd')
      paint.strokeStyle='#74aeaf45';paint.lineWidth=width*3*s;paint.stroke()
      paint.strokeStyle='#2c535b80';paint.lineWidth=width*.56*s;paint.stroke()
      paint.restore()
    }
    // The edge fades into the country beyond.
    for(const [a,b,c,d] of [[0,0,1,0],[1,0,0,0],[0,0,0,1],[0,1,0,0]]){
      const e=700*s,g=paint.createLinearGradient(a?W:0,b?H:0,a?W-e:c?e:0,b?H-e:d?e:0)
      if(town)continue
      g.addColorStop(0,green);g.addColorStop(1,green+'00');paint.fillStyle=g;paint.fillRect(0,0,W,H)
    }
  }
  // Draws the sharp sheet again when the view has moved to another part or scale.
  let standing=[],settled
  function sharpen(force){
    const {x,z}=controls.target,far=camera.position.distanceTo(controls.target),half=Math.max(150,Math.min(700,far*.95))
    if(far>1500){patch.w=0;return}
    if(!force&&patch.w&&Math.hypot(x-patch.x,z-patch.y)<patch.z*.3&&half<patch.z*1.3&&half>patch.z*.55)return
    const began=performance.now()
    patch.set(x,z,half,1)
    draw(closePaint,close.width/(2*half),standing,settled,x-half,z-half,true)
    closeTexture.needsUpdate=true
    performance.measure('ground',{start:began})
  }

  // touch: which triangles belong to which monument
  const crossing=new RegExp(city.bridges||'^Pons ')
  let shown=[],marks=[],touch=[],built_,climb,news=new Set(),homes=[],told
  function build(){
    const began=performance.now(),flows=built_!==undefined&&built_!==year()&&!still()
    if(flows)keepOld()
    const y0=year(),now=items.filter(i=>stands(i.row,y0)),mesh=new Mesh(),lift=city.river??-10,late=new Mesh()
    mesh.posts=new Mesh();late.posts=new Mesh()
    // Corners of ground that a quay lays over the slope of the shore, and the lamps on it.
    mesh.apron=[];mesh.lights=[]
    // Going forward in time, what is new gets a list of its own.
    news=new Set(built_<y0?now.filter(i=>!standing.includes(i)&&!standing.some(o=>o.name[0]&&o.name[0]===i.name[0])):[]);const before=built_;built_=y0
    const into=item=>news.has(item)?late:mesh
    // Where the corners of each new building begin and end.
    const births=[],postBirths=[]
    const part=(item,make)=>{
      const list=into(item),a=list.count,b=list.posts.count
      list.part(item,()=>make(list))
      if(list===late){births.push([a,list.count,item]);postBirths.push([b,list.posts.count,item])}
    }
    for(const item of now)item.bridge=item.kind==='r'&&crossing.test(item.name[0])
    const grounds=now.filter(i=>i.kind==='g'),town_=town?null:(grounds.filter(g=>g.parts[0]&&inside(g.parts[0].ring,...heart)).at(-1)||grounds.at(-1))?.parts[0]?.ring
    land.reset()
    const now_=rivers.find(i=>stands(i.row,y0))||river
    if(now_!==river){river=now_;cut()}
    if(city.form)land.form(city.form,{place,year:y0,river})
    // Large sites are levelled first, so that a temple stands on the terrace of its court.
    for(const item of now)if(item.more.stages)item.model.height=(item.more.stages.find(([until])=>y0<until)||[0,item.more.full??=item.model.height])[1]
    const built=now.filter(i=>i.parts.length&&!'ghoij'.includes(i.kind)&&i.model.kind!=='none')
    const size=i=>Math.abs(area(i.parts[0].ring))
    built.sort((a,b)=>size(b)-size(a))
    for(const item of built){
      const {kind}=item.model,{r,r0,base}=item.more
      if(item.more.keep||kind==='rampart')continue
      if(r0){land.carve(item.more.centre,r0,r,base,item.model.height);continue}
      // Parts far from each other, as four temples in a row, share one level.
      const levels=item.parts.map(p=>land.level(p.ring,lift,base))
      item.base=kind==='camp'?levels[0]:Math.max(...levels.slice(0,1))
    }
    for(const item of built)item.base=item.more.base??Math.max(lift+2,land.at(frame(item.parts[0].ring).x,frame(item.parts[0].ring).z))
    const front=/Venus Genetrix|Magna Mater/
    for(const item of built){
      const {kind,height}=item.model,o={ground:land.at,year:y0,spot:item.spot,...item.more,paved:item.kind==='a',green:/Elagabalus|Sun/.test(item.name[0])}
      if(kind==='circus'&&item.name[0]==='Circus Maximus')o.obelisks=[...y0>=-10?[[.02,24]]:[],...y0>=357?[[-.1,32]]:[]]
      if(kind==='circus'&&/Stadium|Naumachia/.test(item.name[0]))o.spina=false
      if(kind==='arena')o.rank=0
      item.top=item.base+height
      part(item,list=>shapes[kind](list,item.parts,height,item.base,o))
    }
    const walls=now.filter(i=>i.kind==='w'),nearest=([x,z])=>{
      let best,far=130
      for(const w of walls)for(const way of w.ways)for(const p of along(way,8)){const d=Math.hypot(p[0]-x,p[1]-z);if(d<far){far=d;best=p}}
      return best
    }
    for(const item of walls){
      const {raised}=city.walls,own=city.walls[item.name[0]],[h,source,ink,towers]=own||city.walls.default,high=!own&&raised&&y0>=raised[0]?raised[1]:h
      item.model={kind:'wall',height:high,source}
      part(item,list=>{for(const way of item.ways)wall(list,way,high,land.at,ink,towers,heart)})
    }
    for(const item of now){
      if(item.kind==='x'&&city.gates.test(item.name[0])&&(!item.parts.length||item.model.kind==='gate')){
        const p=nearest(item.spot)
        if(!p)continue
        const base=land.at(p[0],p[1]);item.top=base+15;item.model={kind:'none',height:15}
        part(item,list=>models.gate(list,[],15,base,{direction:[p[2],p[3]],at:[p[0],p[1]],square:city.squareGates}))
      }else if(item.kind==='q'){
        const h=city.arcades?.[item.name[0]]||(!item.name[0]&&city.arcades?.['Aqua Claudia'])
        if(h){item.model={kind:'arcade',height:h};part(item,list=>{for(const way of item.ways)aqueduct(list,way,h,land.at)})}
      }else if(item.bridge)part(item,list=>{for(const way of town?spans(item.ways):item.ways)item.top=(city.crossings?.[item.name[0]]?.(list,way,lift,land.at,y0)??bridge(list,way,lift,land.at,item.name[0]==='Pons Sublicius',town?7.5:4.2,city.refuges?.test(item.name[0])))+2;const ruler=city.riders?.[item.name[0]];if(ruler?.[0]<=y0){const [,lon,lat,tall,turn]=ruler,[x,z]=place(lon,lat),a=turn*Math.PI/180;rider(list,{x,z,ux:-Math.cos(a),uz:-Math.sin(a)},item.top-2,tall,land.at(x,z)-3)}if(city.housed?.[item.name[0]]>=y0)onBridge(list,spans(item.ways),item.top-1.5)})
    }

    if(river)for(const [first,a,b,top,more] of city.quays||[])if(first<=y0)shapes.quay(mesh,bank(place(...a),b&&place(...b)),lift,land.at,top,y0,(city.quiet||[]).map(([lon,lat,far])=>[...place(lon,lat),far]),more)
    if(river)for(const [first,...at] of city.stages||[])if(first<=y0)shapes.stage(mesh,ringsOf(river)[0],place(...at),lift,land.at)

    /* Houses, first as a map of what is free. */
    const {kind:style,share,tall:high,sizes,gap}=city.houses(y0),[cx,cz]=heart
    let list=[],bounds,free_
    const kept=clear().map(c=>c[3])
    if(town)list=town.houses.filter(h=>h.first<=y0&&h.last>=y0&&!kept.some(ring=>inside(ring,h.x,h.z)))
    else{
    const f=1/fine
    pen.globalCompositeOperation='source-over';pen.fillStyle='#000';pen.fillRect(0,0,plot.width,plot.height)
    if(town_){trace(pen,f,[town_]);pen.fillStyle='#fff';pen.fill()}
    pen.fillStyle=pen.strokeStyle='#000';pen.lineJoin='round'
    for(const item of now){
      if('gzj'.includes(item.kind))continue
      const line_='rwq'.includes(item.kind)
      if(line_){trace(pen,f,item.ways,false);pen.lineWidth=(item.kind==='r'?wide(item.rank)+3:12)*f;pen.stroke()}
      else if(item.parts.length&&item.model.kind!=='none'||'oh'.includes(item.kind)&&item.parts.length){for(const {ring} of item.parts){trace(pen,f,[ring]);pen.fill()}trace(pen,f,item.parts.map(p=>p.ring));pen.lineWidth=(item.kind==='h'?26:item.rank===0&&item.model.height>20?36:9)*f;pen.stroke()}
    }
    // The orchestra of a theatre is open in the plan.
    for(const item of now)if(item.model.kind==='theatre'){const a=frame(item.parts[0].ring);pen.beginPath();pen.arc((a.x+x1)*f,(a.z+z1)*f,a.w*f/2,0,7);pen.fill()}
    for(const [,,,ring] of clear()){trace(pen,f,[ring]);pen.fill()}
    const {data}=pen.getImageData(0,0,plot.width,plot.height),open=new Uint8Array(plot.width*plot.height)
    for(let i=0;i<open.length;i++)open[i]=data[i*4]>127?1:0
    const spot=(x,z)=>{const i=Math.floor((x+x1)*f),j=Math.floor((z+z1)*f);return i<0||j<0||i>=plot.width||j>=plot.height?-1:j*plot.width+i}
    free_=(x,z)=>{const i=spot(x,z);return i>=0&&open[i]===1}
    const take=r=>{for(let a=-r.l/2;a<=r.l/2;a+=2.5)for(let b=-r.w/2;b<=r.w/2;b+=2.5){const i=spot(r.x+a*r.ux-b*r.uz,r.z+a*r.uz+b*r.ux);if(i>=0)open[i]=0}}
    const streets=now.filter(i=>i.kind==='r'&&!i.bridge).flatMap(i=>i.ways)
    const tall=(x,z)=>high(Math.hypot(x-cx,z-cz))
    if(town_){
      bounds=[Infinity,Infinity,-Infinity,-Infinity];for(const [x,z] of town_)bounds=[Math.min(bounds[0],x),Math.min(bounds[1],z),Math.max(bounds[2],x),Math.max(bounds[3],z)]
      list=houses({box:bounds,free:free_,take,streets,tall,kind:style,share,sizes,gap})
    }
    }
    // The houses around a place, and whether none stands there.
    const beside=new Map(),cell=(x,z)=>Math.floor(x/30)*9999+Math.floor(z/30)
    for(const h of list){const r=Math.hypot(h.l,h.w)/2+9,at=new Set();for(let x=h.x-r;x<h.x+r+30;x+=30)for(let z=h.z-r;z<h.z+r+30;z+=30)at.add(cell(Math.min(x,h.x+r),Math.min(z,h.z+r)));for(const k of at)beside.has(k)?beside.get(k).push(h):beside.set(k,[h])}
    const unbuilt=(x,z,r=0)=>!beside.get(cell(x,z))?.some(h=>Math.abs((x-h.x)*h.ux+(z-h.z)*h.uz)<h.l/2+r&&Math.abs((z-h.z)*h.ux-(x-h.x)*h.uz)<h.w/2+r)
    // In squares of 700 metres, so that those outside the view are skipped and distant ones stay simple.
    const squares=new Map(),square=(x,z)=>{const i=Math.floor(x/700),j=Math.floor(z/700),key=i+','+j;if(!squares.has(key))squares.set(key,{x:(i+.5)*700,z:(j+.5)*700,houses:[],trees:[]});return squares.get(key)}
    for(const h of list)square(h.x,h.z).houses.push(h)
    const next=random(11),gardens=town?[]:now.filter(i=>i.kind==='o')
    // Trees and people on a raised terrace stand on its top.
    const decks=built.filter(i=>i.more.deck),floor=(x,z)=>decks.find(i=>i.parts.some(p=>inside(p.ring,x,z)))?.top??land.at(x,z)
    const plant=(x,z,h)=>square(x,z).trees.push([x,z,floor(x,z)-.3,h,town?.6+.4*next():next()])
    if(town)for(const t of town.trees)if(t.first<=y0&&t.last>=y0&&!(city.quays&&inWater(river.parts,t.x,t.z)))plant(t.x,t.z,t.h)
    if(city.hedges){
      // Gardens behind the houses outside the old streets, and hedges with trees around the fields.
      const held=new Set(list.flatMap(h=>[-1,0,1].flatMap(a=>[-1,0,1].map(b=>(Math.floor(h.x/16)+a)*9999+Math.floor(h.z/16)+b)))),stony=paved().map(p=>p[3])
      const wet=(x,z)=>river&&land.at(x,z)<lift+6&&inWater(river.parts,x,z),open=(x,z,some=0)=>Math.abs(x)<x1-40&&Math.abs(z)<z1-40&&(some>.8||!stony.some(r=>inside(r,x,z)))&&!wet(x,z)
      const yard=random(61)
      for(const q of squares.values()){
        for(const h of q.houses)for(let i=0;i<(phone?1:3);i++){const a=(yard()-.5)*(h.l+14),b=(h.w/2+4+yard()*15)*(yard()<.5?1:-1),x=h.x+a*h.ux-b*h.uz,z=h.z+a*h.uz+b*h.ux;if(yard()<.5&&open(x,z,yard())&&unbuilt(x,z,2))plant(x,z,2.5+yard()*5.5)}
      }
      for(let i=0;i<(phone?900:2600);i++){const x=(yard()*2-1)*x1,z=(yard()*2-1)*z1;if(!held.has(Math.floor(x/16)*9999+Math.floor(z/16))&&land.at(x,z)>lift+2.5&&open(x,z))plant(x,z,4+yard()*8)}
      hedges_??=hedgerows(x1,z1,(x,z)=>land.at(x,z)>lift+2.5)
      for(const [x,z,l] of hedges_)if(l<(phone?.35:.8)&&!held.has(Math.floor(x/16)*9999+Math.floor(z/16))&&open(x,z))plant(x,z,l<.06?8+l*60:2.2+l*2.4)
    }
    for(const [a,b,lon,lat,r,n] of city.planted||[])if(a<=y0&&b>=y0)for(let i=0;i<n;i++){const [x,z]=place(lon,lat),u=(next()*2-1)*r,v=(next()*2-1)*r;if(!built.some(b=>b.parts.some(p=>inside(p.ring,x+u,z+v)||inside(p.ring,x+u+4,z+v)||inside(p.ring,x+u-4,z+v))))plant(x+u,z+v,8+next()*6)}
    for(const item of gardens){const a=frame(item.parts[0].ring);for(let i=0;i<a.l*a.w/260;i++){const x=a.x+(next()-.5)*a.l*1.1,z=a.z+(next()-.5)*a.l*1.1;if(inside(item.parts[0].ring,x,z))plant(x,z,7+next()*8)}}
    for(const [,,ink,ring,trees=420] of clear())if(ink==='#b5b184'){const a=frame(ring);for(let i=0;i<trees;i++){const x=a.x+(next()-.5)*a.l,z=a.z+(next()-.5)*a.l;if(inside(ring,x,z)&&!built.some(b=>{const f=frame(b.parts[0].ring);return Math.abs((x-f.x)*f.ux+(z-f.z)*f.uz)<f.l/2+5&&Math.abs((z-f.z)*f.ux-(x-f.x)*f.uz)<f.w/2+5}))plant(x,z,6+next()*8)}}
    for(const item of now)if(item.kind==='m'&&item.parts[0]?.holes.length){
      const hole=item.parts[0].holes[0],a=frame(hole),b=item.parts[1]&&frame(item.parts[1].ring)
      for(let i=0;i<a.l*a.w/900;i++){
        const x=a.x+(next()-.5)*a.l*1.1,z=a.z+(next()-.5)*a.l*1.1
        if(inside(hole,x,z)&&!(b&&Math.abs((x-b.x)*b.ux+(z-b.z)*b.uz)<b.l/2+22&&Math.abs((z-b.z)*b.ux-(x-b.x)*b.uz)<b.w/2+22))plant(x,z,8+next()*5)
      }
    }
    if(!town)for(let i=0;i<(phone?3500:5500);i++){
      const x=(next()*2-1)*(x1-60),z=(next()*2-1)*(z1-60),h=5+next()*8
      if(town_&&inside(town_,x,z)){if(next()<.25&&free_(x,z))plant(x,z,h);continue}
      if(land.at(x,z)<lift+2.5||(river&&inWater(river.parts,x,z))||built.some(b=>inside(b.parts[0].ring,x,z)))continue
      plant(x,z,h)
    }
    // People on streets and squares and before the houses. They only show how large everything is.
    const luck=random(29),moved=rivers.length>1&&river,walk=(x,z)=>{if(luck()<.8&&!(moved&&inWater(moved.parts,x,z)))people.push([x,z,luck(),floor(x,z)])}
    people=[];manner=style
    for(const item of now){
      if(item.kind==='r')for(const way of item.bridge?[]:item.ways)for(const [x,z,ux,uz] of along(way,11)){const b=(luck()-.5)*wide(item.rank)*1.1,a=luck()*9;walk(x+a*ux-b*uz,z+a*uz+b*ux)}
      else if(item.kind==='a'&&item.parts.length&&(/none|paving/.test(item.model.kind)||item.more.people)){const {ring,holes=[]}=item.parts[0],a=frame(ring);for(let i=0;i<Math.min(260,a.l*a.w/70);i++){const x=a.x+(luck()-.5)*a.l,z=a.z+(luck()-.5)*a.l;if(inside(ring,x,z)&&!holes.some(h=>inside(h,x,z)))walk(x,z)}}
    }
    for(const h of list)if(luck()<.3){const b=(h.w/2+1.2+luck()*2)*(luck()<.5?1:-1),a=(luck()-.5)*h.l;walk(h.x+a*h.ux-b*h.uz,h.z+a*h.uz+b*h.ux)}
    // Carts, markets and benches, where no house or monument stands.
    when.year=y0
    const great=built.filter(i=>i.model.kind!=='paving').flatMap(i=>i.parts.map(p=>({ring:p.ring,holes:p.holes||[],f:frame(p.ring)})))
    const empty=(x,z,r=0,wide=r)=>unbuilt(x,z,r)&&!great.some(({ring,holes,f})=>Math.hypot(x-f.x,z-f.z)<(f.l+f.w)/2+wide&&[[0,0],[wide,0],[-wide,0],[0,wide],[0,-wide],[wide/2,0],[-wide/2,0],[0,wide/2],[0,-wide/2]].some(([a,b])=>inside(ring,x+a,z+b)&&!holes.some(h=>inside(h,x+a,z+b))))&&!(river&&inWater(river.parts,x,z))
    const crossings_=now.filter(i=>i.bridge).flatMap(i=>i.ways.flatMap(way=>along(way,8))),spanned=(x,z,r)=>crossings_.some(p=>Math.hypot(p[0]-x,p[1]-z)<r)
    const fair=city.markets||/market|markt|rynek|halles|agora|am hof|freyung|forum boarium|old town square/i
    life_=streetPlaces({roads:now.filter(i=>i.kind==='r'&&!i.bridge).flatMap(i=>i.ways.map(way=>[way,wide(i.rank)])),squares:now.filter(i=>i.kind==='a'&&i.parts.length&&/none|paving/.test(i.model.kind)).map(i=>[i.parts[0],fair.test(i.name[0]||'')]).concat((city.fairs||[]).filter(([a,b])=>a<=y0&&b>=y0).map(([,,lon,lat,r])=>{const [x,z]=place(lon,lat);return [{ring:[[-r,-r*.7],[r,-r*.7],[r,r*.7],[-r,r*.7]].map(([a,b])=>[x+a*.94-b*.34,z+a*.34+b*.94])},true]})),at:floor,free:empty,year:y0,classical:style!=='northern'})
    // Boats along the banks near houses, and a few on their way.
    if(river&&y0<1950)for(const [wide_,long,every,least=.4] of city.boats?[city.boats]:[]){
      const luck=random(71),moored=[];let n=0
      // Those near the middle of the city first.
      for(const [x,z,u,v] of ringsOf(river).flatMap(ring=>along([...ring,ring[0]],every)).sort((p,q)=>Math.hypot(p[0]-cx,p[1]-cz)-Math.hypot(q[0]-cx,q[1]-cz))){
        const a=luck(),b=luck(),c=luck(),sailing=c>.8,s=inWater(river.parts,x-v*4,z+u*4)?1:-1,off=sailing?wide_*(3+b*3):wide_*.5+1.6,l=long*(.7+b*.5),f={x:x-v*s*off,z:z+u*s*off,ux:u,uz:v}
        if(a<least||n>=46||moored.some(p=>Math.hypot(p[0]-f.x,p[1]-f.z)<l*1.5))continue
        if(!sailing&&![15,32,50,66].some(d=>!empty(x+v*s*d,z-u*s*d,9)))continue
        if([-.5,-.25,0,.25,.5].some(t=>[-.5,.5].some(q=>!inWater(river.parts,f.x+t*l*u-q*wide_*v,f.z+t*l*v+q*wide_*u)))||spanned(f.x,f.z,l*.5+9))continue
        ship(mesh,b<.5?f:{...f,ux:-u,uz:-v},lift+.1,l,wide_,{year:y0,luck:c,flag:false,barge:true});moored.push([f.x,f.z]);n++
      }
    }
    together([mesh,mesh.posts,late,late.posts])
    const swap=(object,made)=>{object.geometry.dispose();object.geometry=made}
    swap(monuments,geometry(mesh,true));touch=[[monuments,mesh.parts],[fresh,late.parts]];swap(posts,geometry(mesh.posts,city.walked))
    swap(fresh,geometry(late,true));swap(freshPosts,geometry(late.posts,city.walked));fresh.visible=late.count>0
    cancelAnimationFrame(climb);climb=0;clock.now.value=1e9
    // Houses rise only where none stood before.
    const grown=flows&&built_>before?newHouses(list,homes):new Map()
    homes=list
    const growing=flows&&(births.length>0||grown.size>0)
    if(growing){
      clock.spread.value=grown.size>40?2100:Math.min(2100,(births.length+grown.size-1)*160)
      const starts=order(births.map(b=>b[2]))
      for(const [object,m,ranges] of [[fresh,late,births],[freshPosts,late.posts,postBirths]])bear(object.geometry,ranges.map(([a,b,item])=>{
        const start=starts.get(item)
        // Walls and aqueducts rise along their course.
        return [a,b,'wq'.includes(item.kind)?i=>start*.6+.4*(Math.atan2(m.at[i*3+2]-cz,m.at[i*3]-cx)/Math.PI/2+.5):start,depth(m,a,b)]
      }))
    }
    clearTown()
    if(growing)grow()
    // near: 0 for the distance, 1 for phones, 2 for everything.
    blocks=[...squares.values()].filter(q=>q.houses.length).map(q=>{
      const make=near=>{
        const part=new Mesh(),births=[],rises_=growing&&climb
        for(const h of q.houses){
          const a=part.count
          drawHouse(part,h,land.at,style,near,undefined,told&&told[h.sure])
          if(rises_&&grown.has(h))births.push([a,part.count,grown.get(h),h.h*1.4+5])
        }
        layered(part)
        const m=new T.Mesh(geometry(part),births.length?sprouting:plaster)
        if(births.length){bear(m.geometry,births);m.customDepthMaterial=shadow}
        // Houses on both sides of a border between squares share no plane either.
        m.position.set(Math.floor(q.x/700)&1?.05:0,0,Math.floor(q.z/700)&1?.05:0)
        m.castShadow=m.receiveShadow=true;quarters.add(m)
        return m
      }
      return {...q,make,far:make(0)}
    })
    woods.set([...squares.values()].flatMap(q=>q.trees))
    nooks.set([...list.map(h=>({...h,top:land.at(h.x,h.z)+h.h})),...built.filter(i=>i.model.height>4&&i.more.shade!==false).flatMap(i=>i.parts.map(p=>{const f=frame(p.ring),area=[p.ring,...p.holes||[]].reduce((sum,ring,n)=>sum+(n?-1:1)*Math.abs(ring.reduce((a,[x,z],k)=>{const [u,v]=ring[(k+1)%ring.length];return a+(x*v-u*z)/2},0)),0);return {...f,top:i.base+Math.min(14,i.model.height*.6),share:Math.max(0,Math.min(1,area/(f.l*f.w||1)))}}))])
    pave(mesh.apron)
    const position=shape.attributes.position
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),z=position.getZ(i),edge=Math.min(1,Math.min(x1-Math.abs(x),z1-Math.abs(z))/600)
      position.setY(i,land.far?land.heights[i]:2.1+(land.heights[i]-2.1)*(edge*edge*(3-2*edge)))
    }
    position.needsUpdate=true;shape.computeVertexNormals();for(const tile of tiles)boundsOf(tile)
    standing=now;settled=town_
    meadow?.draw(list)
    draw(paint,sheet.width/(2*x1),now,town_);texture.needsUpdate=true;sharpen(true)
    shown=now.filter(i=>i.name[0]&&i.kind!=='g'&&i.model.kind!=='gone')
    host.dataset.houses=list.length
    const lit_=lanterns(now,y0);if(city.lamps?.(y0))lit_[0].push(...mesh.lights);posts_=lit_[0];lamps.set(...lit_)
    shade(true);redraw()
    dress(true)
    if(flows)fadeOld()
    performance.measure('city',{start:began})
  }

  // The shore of the river between two points, the shorter way round, or without b the whole shore on which a lies.
  function bank(a,b){
    const away=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),nearest=(ring,p)=>ring.reduce((best,q,i)=>away(q,p)<away(ring[best],p)?i:best,0)
    const ring=ringsOf(river).map(r=>[r,away(r[nearest(r,a)],a)+(b?away(r[nearest(r,b)],b):0)]).reduce((x,y)=>y[1]<x[1]?y:x)[0]
    if(!b)return [...ring,ring[0]]
    const i=nearest(ring,a),j=nearest(ring,b),n=ring.length,go=step=>{const out=[ring[i]];for(let k=i;k!==j;)out.push(ring[k=(k+step+n)%n]);return out},long=way=>way.slice(1).reduce((sum,p,k)=>sum+away(p,way[k]),0)
    const one=go(1),two=go(-1)
    return long(one)<long(two)?one:two
  }
  function pave(corners){
    const made=new T.BufferGeometry(),n=corners.length
    made.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3))
    made.setAttribute('normal',new T.Float32BufferAttribute(corners.flatMap(()=>[0,1,0]),3))
    made.setAttribute('uv',new T.Float32BufferAttribute(corners.flatMap(([x,,z])=>[(x+x1)/2/x1,1-(z+z1)/2/z1]),2))
    apron.geometry.dispose();apron.geometry=made;apron.visible=n>0
  }
  // The sphere around the corners that a part of the ground uses, not around all of them.
  function boundsOf(tile){
    const box=new T.Box3(),{position}=tile.attributes
    for(const i of tile.index.array)box.expandByPoint(v.fromBufferAttribute(position,i))
    tile.boundingSphere=box.getBoundingSphere(tile.boundingSphere||new T.Sphere())
  }
  // Bridges as single lines: the longest over each arm of the river.
  function spans(ways){
    const long=way=>Math.hypot(way[0][0]-way.at(-1)[0],way[0][1]-way.at(-1)[1]),out=[]
    for(const way of ways.toSorted((a,b)=>long(b)-long(a))){
      const [x,z]=middle(way)
      if(long(way)>(out.length?45:0)&&!out.some(o=>Math.hypot(x-middle(o)[0],z-middle(o)[1])<long(o)/2))out.push(way)
    }
    return out.map(straight)
  }
  // A bridge is straight. The bends of the road before it stay on the land.
  function straight(way){
    const parts=way.slice(1).map((b,i)=>[b[0]-way[i][0],b[1]-way[i][1]]),size=p=>Math.hypot(...p),main=parts.reduce((a,b)=>size(b)>size(a)?b:a)
    const along_=p=>(p[0]*main[0]+p[1]*main[1])/((size(p)*size(main))||1)>.985
    let from=parts.indexOf(main),to=from
    while(from>0&&along_(parts[from-1]))from--
    while(to<parts.length-1&&along_(parts[to+1]))to++
    return size(main)>size([way.at(-1)[0]-way[0][0],way.at(-1)[1]-way[0][1]])*.6?way.slice(from,to+2):way
  }
  const middle=way=>[(way[0][0]+way.at(-1)[0])/2,(way[0][1]+way.at(-1)[1])/2]
  function onBridge(list,ways,y){
    const next=random(5)
    for(const way of ways)for(const [x,z,ux,uz] of along([way[0],way.at(-1)],6.6))for(const s of [-1,1])
      drawHouse(list,{x:x-uz*s*6.4,z:z+ux*s*6.4,ux,uz,l:6.5,w:6.6,h:11+next()*2,tint:next(),shape:next(),street:-s},()=>y,'northern',city.house?1:0)
  }
  // How far a new building has to rise: as much as it stands above the ground.
  function depth(list,from,to){
    let most=0
    for(let i=from;i<to;i++)most=Math.max(most,list.at[i*3+1]-land.at(list.at[i*3],list.at[i*3+2]))
    return most+2
  }
  const away_=({x,z})=>Math.hypot(x-heart[0],z-heart[1])
  // Street lamps on both sides in turn, along the streets, the bridges and the blocks whose outline is known.
  function lanterns(now,y0){
    const power=city.lamps?.(y0)||0,out=[]
    if(!power)return [[],0,1]
    const held=(town?.blocks||[]).filter(b=>b.first<=y0).map(({rings:[ring]})=>({ring,box:[Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1]))]}))
    const free=(x,z)=>!held.some(({ring,box:[a,b,c,d]})=>x>a&&x<c&&z>b&&z<d&&inside(ring,x,z))
    const wet=(x,z)=>river&&inWater(river.parts,x,z)
    const add=(x,z,lift)=>{if(Math.abs(x)<x1&&Math.abs(z)<z1&&free(x,z)&&(lift!==undefined||!wet(x,z)))out.push([x,lift??land.at(x,z),z])}
    const lit_=now.filter(i=>i.kind==='g').flatMap(i=>i.parts.map(p=>p.ring)),town9=(x,z)=>!lit_.length||lit_.some(ring=>inside(ring,x,z))
    for(const item of now)if(item.kind==='r')for(const way of item.bridge&&town?spans(item.ways):item.ways)along(way,item.bridge?26:36).forEach(([x,z,ux,uz],i)=>{
      const s=(i%2?1:-1)*(item.bridge?5:wide(item.rank)/2+1.4)
      if(item.bridge)add(x-uz*s,z+ux*s,(item.top??land.at(x,z)+2)-2);else if(town9(x,z))add(x-uz*s,z+ux*s)
    })
    for(const {ring} of held){
      const turn=Math.sign(ring.reduce((sum,[x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];return sum+x*b-a*z},0))
      for(const [x,z,ux,uz] of along([...ring,ring[0]],42))add(x+uz*turn*3,z-ux*turn*3)
    }
    return [out,power,h*sharp()/(2*Math.tan(camera.fov*Math.PI/360))]
  }
  // When each new monument starts, from 0 to 1: the older first, within a year the middle of the city before its edge.
  function order(list){
    const far=item=>Math.hypot(item.spot[0]-heart[0],item.spot[1]-heart[1])
    list=list.toSorted((a,b)=>a.row[2]-b.row[2]||far(a)-far(b))
    list.forEach((item,i)=>{item.start=i/Math.max(1,list.length-1)})
    return new Map(list.map(item=>[item,item.start]))
  }
  // The houses on ground where none stood, with their start: the city spreads from its middle.
  function newHouses(list,old){
    const cell=14,key=(i,j)=>i*4096+j,held=new Set(old.map(h=>key(Math.floor(h.x/cell),Math.floor(h.z/cell))))
    const added=list.filter(({x,z})=>{
      const i=Math.floor(x/cell),j=Math.floor(z/cell)
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(held.has(key(i+a,j+b)))return false
      return true
    }),far=Math.max(1,...added.map(away_))
    return new Map(added.map(h=>[h,away_(h)/far*.9+h.tint*.1]))
  }
  // How much of a monument has risen.
  const risen=item=>news.has(item)?Math.max(0,Math.min(1,(clock.now.value-(item.start||0)*clock.spread.value)/climbs)):1
  function grow(){
    let last=0,spent=0,drawn=0
    const step=now=>{
      // The first frames after building take long. The city does not leap over them.
      if(last)spent+=Math.min(50,now-last)
      last=now
      clock.now.value=spent
      const done=spent>=clock.spread.value+climbs
      if(done||now-drawn>(phone?250:100)){drawn=now;renderer.shadowMap.needsUpdate=true}
      if(done){
        climb=0;clock.now.value=1e9
        for(const m of quarters.children)if(m.material===sprouting){m.material=plaster;m.customDepthMaterial=undefined;m.geometry.deleteAttribute('birth')}
        dress(true)
      }else climb=requestAnimationFrame(step)
      redraw()
    }
    clock.now.value=0;climb=requestAnimationFrame(step)
  }
  // The picture of the year before lies over the city and fades, so that what is gone or changed does not vanish at once.
  const old_=document.createElement('canvas');old_.className='cityNames';old_.width=0
  let fading
  function keepOld(){
    if(!w||!h||lost)return
    renderer.render(world,camera)
    old_.width=canvas.width;old_.height=canvas.height
    const ctx=old_.getContext('2d')
    ctx.drawImage(canvas,0,0);ctx.drawImage(names,0,0,old_.width,old_.height)
    fading?.cancel();fading=null
    names.after(old_)
  }
  function fadeOld(){
    if(!old_.width)return
    const run=fading=old_.animate({opacity:[1,0]},{duration:1200,easing:'ease-in-out',fill:'forwards'})
    run.onfinish=()=>{if(fading===run)dropOld()}
  }
  function dropOld(){old_.remove();old_.width=0;fading=null}

  /* Houses near the camera get their details, one square a frame. Those left behind lose them. */
  let blocks=[]
  const sight=new T.Frustum(),reach_=phone?750:1500
  function clearTown(){for(const old of quarters.children)old.geometry.dispose();quarters.clear();blocks=[]}
  function refine(){
    let made=false,wanting=false
    sight.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // The nearest squares come first.
    for(const b of blocks)b.away=Math.hypot(b.x-camera.position.x,camera.position.y-30,b.z-camera.position.z)-350
    blocks.sort((a,b)=>a.away-b.away)
    for(const b of blocks){
      const {away}=b
      if(b.near&&away>reach_*1.25){b.near.geometry.dispose();quarters.remove(b.near);b.near=null;b.far.visible=true;made=true}
      else if(!b.near&&away<reach_&&sight.intersectsSphere(b.far.geometry.boundingSphere)){
        if(made){wanting=true;continue}
        b.near=b.make(phone?1:2);b.far.visible=false;made=true
      }
    }
    // Columns are too thin to be seen from far away.
    const thin=camera.position.distanceTo(controls.target)<(phone?1700:3000)
    if(posts.visible!==thin){posts.visible=freshPosts.visible=thin;made=true}
    if(made)renderer.shadowMap.needsUpdate=true
    return wanting
  }

  /* Shadows are drawn again only when the view has moved to another part or scale. */
  let shaded
  /* The edges of the houses and the people around the place in view, drawn once the view rests. */
  const edges=new T.Mesh(new T.BufferGeometry(),plaster),crowd=new T.Mesh(new T.BufferGeometry(),plaster)
  let people=[],manner,dressed
  edges.receiveShadow=crowd.castShadow=crowd.receiveShadow=true;world.add(edges,crowd)
  // A post of cast iron with its lantern, or before the gas a lantern on a wooden pole.
  let posts_=[],life_=[],hedges_
  function lampPost(m,[x,y,z],gas){
    const f={x,z,ux:1,uz:0},iron=gas?[.1,.13,.12]:[.24,.18,.13]
    if(gas)drum(m,x,z,.17,.12,y-.1,y+.7,iron,6)
    drum(m,x,z,.07,.05,y+(gas?.7:-.1),y+3.7,iron,5);if(gas)box(m,f,-.34,.34,-.03,.03,y+3.35,y+3.41,iron)
    drum(m,x,z,.11,.21,y+3.7,y+4.25,[.85,.83,.7],4);drum(m,x,z,.26,.03,y+4.25,y+4.55,iron,4)
  }
  function dress(force){
    const {target}=controls,away=camera.position.distanceTo(target),reach=phone?230:330
    edges.visible=crowd.visible=away<reach*2.2&&!climb
    if(!edges.visible)return
    // More of what lies before the target is large in the picture than of what lies behind it.
    const x=target.x*.65+camera.position.x*.35,z=target.z*.65+camera.position.z*.35
    if(!force&&dressed&&Math.hypot(x-dressed.x,z-dressed.z)<reach*.25)return
    dressed={x,z}
    const began=performance.now(),close=(a,b)=>Math.hypot(a-x,b-z)<reach,lines=new Mesh(),folk=new Mesh()
    for(const h of homes)if(close(h.x,h.z))drawHouse(null,h,land.at,manner,phone?1:2,lines,told&&told[h.sure])
    for(const thing of life_)if(close(thing[1].x,thing[1].z))drawThing(folk,thing)
    for(const p of posts_)if(close(p[0],p[2]))lampPost(folk,p,(city.lamps?.(year())||0)>.4)
    for(const [a,b,look,y] of people)if(close(a,b))drawPerson(folk,a,y,b,look,manner)
    for(const [mesh,list] of [[edges,lines],[crowd,folk]]){mesh.geometry.dispose();mesh.geometry=geometry(list);mesh.visible=list.count>0}
    renderer.shadowMap.needsUpdate=true
    performance.measure('dress',{start:began})
  }
  function shade(force){
    const reach=Math.min(4800,Math.max(260,camera.position.distanceTo(controls.target)*.95)),{x,z}=controls.target
    if(!force&&shaded&&Math.hypot(x-shaded.x,z-shaded.z)<shaded.reach*.25&&reach<shaded.reach*1.35&&reach>shaded.reach*.6)return
    shaded={x,z,reach}
    sun.target.position.set(x,20,z);sun.position.copy(aim).multiplyScalar(6000).add(sun.target.position)
    Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:100,far:13000});sun.shadow.camera.updateProjectionMatrix()
    Object.assign(sun.shadow,cityShadow(reach,sun.shadow.mapSize.x,sun.shadow.camera.far-sun.shadow.camera.near))
    sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true
  }

  /* Names on their own sheet above the city. */
  const ctx=names.getContext('2d'),v=new T.Vector3()
  let w=0,h=0,pending,settle,lost=false
  // Sample once after movement settles, never read back the moving WebGL frame.
  const sample=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  function labelLight(){
    const day=sunAt(hour,lat0).height>6
    // While the city moves, a name keeps the outline measured at the last rest, so that it does not flicker.
    if(!sample||settle||climb)return (x,y,width,item)=>item.bright??day
    const cols=Math.ceil(w/8),rows=Math.ceil(h/8)
    if(sample.canvas.width!==cols||sample.canvas.height!==rows){
      sample.canvas.width=cols;sample.canvas.height=rows
    }
    sample.drawImage(canvas,0,0,cols,rows)
    const pixels=sample.getImageData(0,0,cols,rows).data
    return (x,y,width,item)=>{
      const row=Math.floor(y*rows/h),left=Math.floor((x-width/2)*cols/w),right=Math.floor((x+width/2)*cols/w)
      let sum=0
      for(let i=left;i<=right;i++){
        const k=4*(row*cols+i)
        sum+=.213*pixels[k]+.715*pixels[k+1]+.072*pixels[k+2]
      }
      // A name changes its outline only when the ground is clearly lighter or darker than before.
      return item.bright=sum>=(item.bright==null?116:item.bright?92:140)*(right-left+1)
    }
  }
  function title(){
    const german=Number(language==='de'),ratio=names.width/w,light=city.labels==='light'
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.textBaseline='middle';ctx.lineJoin='round'
    marks=[]
    const boxes=[],said=new Set(),far=camera.position.distanceTo(controls.target)
    const frame=host.getBoundingClientRect()
    for(const control of host.closest('.atlasMap')?.querySelectorAll('.atlasZoom,.developCity,.cityYear,.windRose,.dockBar,.dockTray,.dockZoom')||[]){
      const r=control.getBoundingClientRect()
      if(r.width&&r.height)boxes.push([r.left-frame.left,r.top-frame.top,r.right-frame.left,r.bottom-frame.top])
    }
    const list=[]
    for(const item of shown){
      const district=item.kind==='j',lines='rwq'.includes(item.kind)
      if(district?far<900:lines&&(far>1500||item.kind==='q'&&item.model.kind!=='arcade'&&!streams[item.name[0]]))continue
      const [x,z]=item.spot,y=item.top??land.at(x,z),stream=light&&item===river
      const away=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)
      if(!district&&away>[14000,light?9500:4200,light?3200:1900,900,500,300][item.rank]&&!(news.has(item)&&item.rank<3&&away<9000))continue
      if(!item.top&&!district&&!lines&&!stream&&item.model.kind==='none'&&!(light&&item.kind==='o'&&item.rank<3))continue
      v.set(x,y+(district?14:3),z).project(camera)
      if(v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1)continue
      list.push([item,(v.x+1)*w/2,(1-v.y)*h/2,item.rank*2500+away+(district?1500:0)-(news.has(item)?9000:0)])
    }
    list.sort((a,b)=>a[3]-b[3])
    const bright=labelLight()
    for(const [item,x,y] of list){
      const text=item.name[german],stream=light&&item===river,district=item.kind==='j'||stream
      if(said.has(text)||marks.length>(phone?16:34))continue
      const size=stream?15:district?12:item.rank===0?12.5:item.rank===1?11.5:11
      ctx.font=`${stream||district&&!light?'italic ':''}300 ${size}px "Helvetica Neue","Inter Variable",system-ui,sans-serif`
      ctx.letterSpacing=stream?'4px':'0px'
      const wide_=ctx.measureText(text).width,up=district?0:16,box=[x-wide_/2-4,y-up-Math.max(10,size*.8),x+wide_/2+4,y-up+Math.max(10,size*.8)]
      if(box[0]<2||box[2]>w-2||box[1]<48||box[3]>h-2||!free(boxes,box))continue
      boxes.push(box);said.add(text)
      ctx.globalAlpha=risen(item)
      if(!district&&!light){ctx.strokeStyle='#33211a99';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-up+size*.7);ctx.lineTo(x,y);ctx.stroke()}
      if(bright(x,y-up,wide_,item))write(ctx,text,x-wide_/2,y-up,news.has(item)?'#912f10':'#000','#fffdf2d9',1.65)
      else write(ctx,text,x-wide_/2,y-up,news.has(item)?'#ffe08a':'#fff','#100f0dd9',1.65)
      marks.push([box,item])
    }
    ctx.globalAlpha=1
  }
  // Where frames take long, the moving picture is drawn with fewer pixels and sharpened once it rests.
  let last=0,late=0,coarse=false
  const sharp=()=>Math.min(2,devicePixelRatio)
  function pace(now){
    const gap=now-last
    last=now
    if(gap<200)late=Math.max(0,late+(gap>28?1:-1))
    if(late>8&&!coarse&&sharp()>1){coarse=true;renderer.setPixelRatio(Math.max(1,sharp()*.6))}
  }
  function redraw(){
    if(pending||lost||hidden?.())return
    pending=requestAnimationFrame(now=>{
      pending=0
      if(!w||!h||lost)return
      pace(now)
      camera.updateMatrixWorld()
      const more=refine()
      woods.update(camera,canvas.height)
      reflect();renderer.render(world,camera);title()
      if(more)redraw()
    })
  }
  // The river mirrors the city where it lies near the view.
  function reflect(){
    if(!pond)return
    const {target}=controls,away=camera.position.distanceTo(target)
    if(coarse||away>2600||camera.position.y<city.river+3||!banks.some(([x,z])=>Math.hypot(x-target.x,z-target.z)<away*1.6))return pond.rest()
    woods.plain(true);pond.draw(renderer,world,camera,target);woods.plain(false)
  }
  let holding=false
  // The direction of the look, clockwise from north.
  const heading=()=>{const {x,z}=camera.position.clone().sub(controls.target);return Math.atan2(-x,z)}
  controls.addEventListener('change',()=>{
    if(holding)return
    // It does not fit the city once the view moves.
    fading?.updatePlaybackRate(6)
    holding=true
    // The view stays above the ground, and what it turns about lies on it. One that is led stands where the other does.
    const {target}=controls
    if(!led){
    target.x=Math.max(-x1*.9,Math.min(x1*.9,target.x));target.z=Math.max(-z1*.9,Math.min(z1*.9,target.z))
    const lift=land.at(target.x,target.z)+6-target.y
    if(Math.abs(lift)>.5){target.y+=lift*.2;camera.position.y+=lift*.2}
    const floor_=land.at(camera.position.x,camera.position.z)+14
    if(camera.position.y<floor_){camera.position.y=floor_;camera.lookAt(target)}
    }
    holding=false
    // High above the town nothing is near, and the further away the nearest thing may be, the finer depth is told apart.
    camera.near=Math.max(2,camera.position.distanceTo(target)/60,(camera.position.y-land.at(camera.position.x,camera.position.z)-450)*.5);camera.updateProjectionMatrix()
    turned(-heading()*180/Math.PI)
    redraw()
    clearTimeout(settle);settle=setTimeout(()=>{settle=0;if(coarse){coarse=false;renderer.setPixelRatio(sharp())}shade();sharpen();dress();redraw()},140)
  })
  function zoom(factor){
    const away=camera.position.clone().sub(controls.target),l=away.length()
    camera.position.copy(controls.target).add(away.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,l/factor))))
    controls.update()
  }
  let flight
  function fly(to,then,from=[controls.target.clone(),camera.position.clone()]){
    cancelAnimationFrame(flight)
    if(still()){controls.target.copy(to[0]);camera.position.copy(to[1]);controls.update();then?.();return}
    const start=performance.now()
    const step=now=>{
      const p=Math.min(1,(now-start)/900),e=p*p*(3-2*p)
      controls.target.lerpVectors(from[0],to[0],e);camera.position.lerpVectors(from[1],to[1],e);controls.update()
      if(p<1)flight=requestAnimationFrame(step)
      else then?.()
    }
    flight=requestAnimationFrame(step)
  }
  // turn is the direction of the look, clockwise from north.
  function goal(lon,lat,far,turn,down=far>2500?.88:1.02){
    const [x,z]=place(lon,lat),target=new T.Vector3(x,land.at(x,z)+6,z),a=turn*Math.PI/180
    // A narrow screen needs more distance for the same width.
    const l=far*Math.max(1,Math.min(1.7,1.15/camera.aspect))
    return [target,target.clone().add(new T.Vector3(-Math.sin(a)*Math.sin(down)*l,Math.cos(down)*l,Math.cos(a)*Math.sin(down)*l))]
  }
  // A sight may say how low the look is, from 0 straight down to 1.5 along the ground.
  const tilt=(lon,lat)=>city.sights.find(s=>s[1]===lon&&s[2]===lat)?.[6]
  const look=(lon,lat,far,turn=heading()*180/Math.PI)=>fly(goal(lon,lat,far,turn,tilt(lon,lat))),start=()=>city.sights[0].slice(1,5)
  trackpad(canvas,{zoom,rotate:deg=>{controls.rotateLeft(-deg*Math.PI/180);controls.update()},swipe:(dx,dy)=>{controls.rotateLeft(dx*Math.PI/h);controls.rotateUp(dy*Math.PI/h);controls.update()}})
  canvas.addEventListener('keydown',e=>{
    const [turn,tip]={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]||[]
    if(turn!==undefined){controls.rotateLeft(turn*.12);controls.rotateUp(tip*.08);controls.update()}
    else if('+=-'.includes(e.key))zoom(e.key==='-'?1/1.3:1.3)
    else return
    e.preventDefault()
  })
  let down
  canvas.addEventListener('pointerdown',e=>{cancelAnimationFrame(flight);down=e.isPrimary?[e.clientX,e.clientY]:null})
  canvas.addEventListener('pointerup',e=>{
    if(!down||!e.isPrimary||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
    const r=canvas.getBoundingClientRect(),point=[e.clientX-r.left,e.clientY-r.top]
    show(front?.()?front().at(...point):at(...point))
  })
  // The building at a point of the picture, or nothing.
  function at(x,y){
    const named=marks.find(([[a,b,c,d]])=>x>=a-3&&x<=c+3&&y>=b-3&&y<=d+3)
    if(named)return named[1]
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),camera)
    // Only the corners are still in memory.
    let first
    for(const [mesh,parts] of touch){
      const {position}=mesh.geometry.attributes
      if(!position?.count)continue
      const solid=new T.Mesh(new T.BufferGeometry(),stone);solid.geometry.setAttribute('position',position);solid.geometry.boundingSphere=mesh.geometry.boundingSphere
      const [hit]=ray.intersectObject(solid)
      if(hit&&(!first||hit.distance<first.distance))first={distance:hit.distance,item:parts.find(([a,b])=>hit.faceIndex>=a&&hit.faceIndex<b)?.[2]}
    }
    const item=first?.item
    return item?.name[0]?item:null
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    const ratio=sharp()
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
    names.width=w*ratio;names.height=h*ratio
    camera.aspect=w/h;camera.updateProjectionMatrix();redraw()
  }
  const observer=new ResizeObserver(resize);observer.observe(host)
  // A phone may take the graphics card away while the page is in the background.
  // Only a view that stays asks for its context back. Safari keeps the memory of a closed one otherwise.
  canvas.addEventListener('webglcontextlost',e=>{lost||e.preventDefault();lost=true})
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;woods.renew();build()})
  resize()
  // The height from which the ground has as many pixels per metre as the map, and back.
  const reach=2*Math.tan(camera.fov*Math.PI/360),above=(x,z,away,a)=>{
    const target=new T.Vector3(x,land.at(x,z)+6,z)
    return [target,target.clone().add(new T.Vector3(-Math.sin(a)*Math.sin(.02)*away,Math.cos(.02)*away,Math.cos(a)*Math.sin(.02)*away))]
  }
  const away=from&&h/reach/from.scale
  const [target,position]=stand?stand.map(p=>new T.Vector3(...p)):from?above(...place(from.lon,from.lat),away,-from.turned*Math.PI/180):goal(...start(),tilt(...start()));controls.target.copy(target);camera.position.copy(position);controls.update()
  build()
  // The tilted view goes closer than the map. The way back undoes this, so that a mere look leaves the map as it was.
  const nearer=from?Math.min(.8,start()[2]/away):.8
  if(from&&!stand)look(from.lon,from.lat,away*nearer,-from.turned)
  return {build,look,zoom,redraw,at,houses:()=>homes,held:()=>[controls.target.toArray(),camera.position.toArray()],
    stand([target,eye]){cancelAnimationFrame(flight);controls.target.fromArray(target);camera.position.fromArray(eye);controls.update();redraw()},
    photo:{canvas,renderer,draw(){if(lost)return;camera.updateMatrixWorld();refine();woods.update(camera,canvas.height);reflect();renderer.render(world,camera)}},
    // The hour of the day, from 0 to 24.
    hour:()=>hour,shine(next){hour=next;daylight();shade(true);redraw()},
    tell(inks){told=inks&&inks.map(hex);build();dress(true);redraw()},home:()=>look(...start()),
    north(){const away=camera.position.clone().sub(controls.target),flat=Math.hypot(away.x,away.z);fly([controls.target.clone(),controls.target.clone().add(new T.Vector3(0,away.y,flat))])},
    eye(){
      const {x,z}=controls.target,away=camera.position.distanceTo(controls.target)/nearer/Math.max(1,Math.min(1.7,1.15/camera.aspect))
      return {lon:lon0+x/k,lat:lat0-z/METRES,scale:h/reach/away,turned:-heading()*180/Math.PI}
    },
    flatten(then){
      const {x,z}=controls.target,eye=this.eye()
      fly(above(x,z,Math.min(controls.maxDistance,h/reach/eye.scale),heading()),()=>then(eye))
    },
    // For the table of the museum of cities, see scripts/cityTable.js.
    parts:()=>({scene:world,camera,renderer,place,ground:land.at,water:city.river??-1e9,solid:[earth,stone,plaster,rising,...woods.materials],dome:sky,aside:[beyond,wide_,lamps.group].filter(Boolean),woods,aim,shade}),
    // For walking through the streets at eye level, see src/walks/romeCity.js: draws the houses around a place in detail and leaves the picture to the caller.
    walk(x,z,reach){
      lost=true;cancelAnimationFrame(pending);cancelAnimationFrame(climb);clearTimeout(settle)
      for(const b of blocks)if(!b.near&&Math.hypot(b.x-x,b.z-z)<reach){b.near=b.make(phone?1:2);b.far.visible=false}
      dress(true);posts.visible=freshPosts.visible=true
      return {sun,crowd,homes,standing,solid:[monuments,fresh,posts,freshPosts].map(m=>m.geometry.attributes.position).filter(a=>a?.count)}
    },
    dispose(){
      observer.disconnect();cancelAnimationFrame(pending);cancelAnimationFrame(flight);cancelAnimationFrame(climb);clearTimeout(settle);lost=true
      controls.dispose();apron.geometry.dispose();bed.geometry.dispose();bed.material.dispose();edges.geometry.dispose();crowd.geometry.dispose();texture.dispose();closeTexture.dispose();shape.dispose();for(const tile of tiles)tile.dispose();monuments.geometry.dispose();posts.geometry.dispose();beyond.geometry.dispose();fresh.geometry.dispose();freshPosts.geometry.dispose();wide_?.geometry.dispose();wide_?.material.dispose()
      clearTown()
      dropOld()
      for(const m of [stone,rising,sprouting,shadow,plaster,earth,beyond.material])m.dispose()
      woods.dispose();nooks.dispose();pond?.dispose?.();sun.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss()
      sheet.width=close.width=plot.width=0;canvas.remove()
    }}
}
