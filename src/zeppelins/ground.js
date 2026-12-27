import * as T from 'three'
import {fetch,locate} from '../files.js'
import {R,place} from './flight.js'

// The landscape below an airship: a round piece of the curved Earth whose middle follows the ship, drawn from the relief
// of the history globe (src/atlasSurface.js explains its pictures). Lengths are kilometres. The middle lies at 0,0,0, x points
// east, y up and z south. Heights are exaggerated. Clouds, waves and the finest grain are invented.
const TILE=1080,EDGE=2,FULL=TILE+2*EDGE,rad=Math.PI/180
export const RISE=2.6
const noise=`
  float hash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
  float cloud(vec3 p){float a=0.,w=.52;for(int i=0;i<4;i++){a+=w*grain(p);p=p*2.17+7.3;w*=.5;}return a;}`
const cubic=`
  vec4 taps(vec2 f,out vec2 a,out vec2 b){
    vec2 g=1.-f,w0=g*g*g/6.,w1=2./3.-.5*f*f*(2.-f),w2=2./3.-.5*g*g*(2.-g),w3=f*f*f/6.;
    a=-.5+w1/(w0+w1);b=1.5+w3/(w2+w3);return vec4(w0+w1,w2+w3);}
  vec4 smoothMap(sampler2D map,vec2 p,vec2 size){
    vec2 q=p*size-.5,base=floor(q),a,b;vec4 g=taps(q-base,a,b);a=(base+a)/size;b=(base+b)/size;
    return g.y*(g.x*textureLod(map,a,0.)+g.z*textureLod(map,vec2(b.x,a.y),0.))+g.w*(g.x*textureLod(map,vec2(a.x,b.y),0.)+g.z*textureLod(map,b,0.));}
  vec2 onMap(vec3 d){return vec2(atan(-d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);}`
// The direction from the middle of the Earth for a point of the round piece.
const round=`
  uniform mat3 basis;uniform float wide;
  attribute vec2 spot;
  vec3 far(){float c=spot.x*spot.x*(.35+.65*spot.x)*wide;return vec3(sin(c)*cos(spot.y),cos(c),sin(c)*sin(spot.y));}`

function disc(rings,parts){
  const spot=[],index=[]
  for(let r=0;r<=rings;r++)for(let p=0;p<=parts;p++){spot.push(r/rings,p/parts*2*Math.PI);if(r&&p){const a=r*(parts+1)+p;index.push(a,a-1,a-parts-2,a,a-parts-2,a-parts-1)}}
  const g=new T.BufferGeometry()
  g.setAttribute('spot',new T.Float32BufferAttribute(spot,2));g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(spot.length/2*3),3));g.setIndex(index)
  return g
}

/** The tiles that show some points of the ground best, see tiles() below. */
export function tilesFor(levels,points,most){
  const needed=[]
  for(const [d,km] of points){
    const [lon,lat]=place(d),want=km*TILE/111.2*1.3
    let k=levels.findIndex(l=>l.size<=want)
    if(k<0)k=levels.length-1
    if(want>40)continue
    for(let used=0;k>=0&&used<2;k--){
      const {size,west,north,tiles:have}=levels[k],around=Math.round(360/size),col=(Math.floor((lon-west)/size)%around+around)%around,left=west+col*size,row=Math.floor((north-lat)/size),id=col+'-'+row
      if(!have.has(id))continue
      used++
      const name=k+'-'+id
      if(!needed.some(t=>t.name===name))needed.push({name,west:left<180?left:left-360,north:north-row*size,size})
    }
  }
  return needed.slice(0,most)
}

// TV/Zeppelin.metal has these shaders for the Apple TV app. Keep the two in step.
export async function createGround(renderer,redraw,{fine=true}={}){
  const SLOTS=fine?14:9,loader=new T.TextureLoader(),most=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  const load=async (file,grey)=>{const t=await loader.loadAsync(locate('./'+file));if(grey)t.format=T.RedFormat;t.wrapS=T.RepeatWrapping;t.anisotropy=most;t.colorSpace=T.NoColorSpace;return t}
  const [cover,shade,shore,sea,heights,levels]=await Promise.all([load('earth/cover.webp'),load('earth/shade.webp',1),load('earth/shore.webp',1),load('earth/sea.webp',1),load('earth-height.png'),fetch('./earth/index.json').then(r=>{if(!r.ok)throw Error('earth');return r.json()})])
  for(const l of levels)l.tiles=new Set(l.tiles)
  // The same heights for the height of the ship
  const read=Object.assign(document.createElement('canvas'),{width:1800,height:900}),pen=read.getContext('2d',{willReadFrequently:true})
  pen.drawImage(heights.image,0,0,1800,900)
  const high=pen.getImageData(0,0,1800,900).data.filter((_,i)=>i%4===0)
  read.width=0
  /** Height of the drawn ground over the sea in kilometres. */
  function height(d){
    const [lon,lat]=place(d),x=(lon+180)*5-.5,y=Math.max(0,Math.min(898,(90-lat)*5-.5)),i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,h=(a,b)=>high[(j+b)*1800+(i+a+1800)%1800]
    return ((h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v)*.032*RISE
  }
  const atlas=new T.DataArrayTexture(null,FULL,FULL*2,SLOTS)
  Object.assign(atlas,{format:T.RedFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,unpackAlignment:1,needsUpdate:true})
  renderer.initTexture(atlas)
  const uniforms={
    basis:{value:new T.Matrix3()},wide:{value:.1},heights:{value:heights},cover:{value:cover},shadeMap:{value:shade},shoreMap:{value:shore},seaMap:{value:sea},atlas:{value:atlas},
    spots:{value:Array.from({length:SLOTS},()=>new T.Vector4(0,0,-1,0))},eye:{value:new T.Vector3()},haze:{value:400},sun:{value:new T.Vector3(.4,.8,.4)},day:{value:1},ship:{value:new T.Vector4(0,0,1,0)},shipSize:{value:new T.Vector2()},
    ice:{value:0},cloudy:{value:1},clouds:{value:200},cloudHigh:{value:5},sky:{value:new T.Color()},near:{value:new T.Color()}
  }
  const light=`
    uniform vec3 eye,sun,sky,near;uniform float haze,day;
    // The air between the eye and the ground
    vec3 air(vec3 c,vec3 at){float k=distance(eye,at)/haze;return mix(c,mix(near,sky,smoothstep(.4,1.6,k)),1.-exp(-k*k*1.1));}
    vec3 lit(vec3 c){float g=dot(c,vec3(.3,.6,.1));vec3 night=mix(vec3(g),c,.45)*vec3(.36,.46,.66)+vec3(.012,.02,.045);return mix(night,c,day);}`
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:`precision highp float;
      ${round}${cubic}
      uniform sampler2D heights;varying vec3 local,dir;
      void main(){
        vec3 n=far();dir=basis*n;
        float h=smoothMap(heights,onMap(dir),vec2(3600.,1800.)).r*8.16*${RISE.toFixed(1)};
        local=n*(${R}.+h)-vec3(0.,${R}.,0.);
        // Near the middle the sum above loses digits.
        float s=spot.x*spot.x*(.35+.65*spot.x)*wide*.5;local.y=-2.*sin(s)*sin(s)*${R}.+h*n.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(local,1.);
      }`,
    fragmentShader:`precision highp float;precision highp sampler2DArray;
      ${noise}${cubic}${light}
      uniform sampler2D cover,shadeMap,shoreMap,seaMap;uniform sampler2DArray atlas;uniform vec4 spots[${SLOTS}],ship;uniform vec2 shipSize;uniform float cloudy,clouds,ice;
      varying vec3 local,dir;
      float smoothTile(vec2 at,float slot,float below){
        vec2 q=at-.5,base=floor(q),a,b,size=vec2(${FULL}.,${FULL*2}.);vec4 g=taps(q-base,a,b);base.y+=below;a=(base+a)/size;b=(base+b)/size;
        return g.y*(g.x*textureLod(atlas,vec3(a,slot),0.).r+g.z*textureLod(atlas,vec3(b.x,a.y,slot),0.).r)+g.w*(g.x*textureLod(atlas,vec3(a.x,b.y,slot),0.).r+g.z*textureLod(atlas,vec3(b,slot),0.).r);}
      // From 1 in the gap between two floes to 0 on them
      float floes(vec2 at,float fine){vec2 i=floor(at);float a=9.,b=9.;
        for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=i+vec2(x,y);float d=length(c+vec2(hash(vec3(c,1.)),hash(vec3(c,7.)))-at);if(d<a){b=a;a=d;}else b=min(b,d);}
        return 1.-smoothstep(.02,.05+fine,b-a);}
      void main(){
        vec3 n=normalize(dir);vec2 uv=onMap(n),p=vec2(uv.x*360.-180.,uv.y*180.-90.);
        // Degrees per pixel on the screen
        float step=sqrt(length(dFdx(local))*length(dFdy(local)))/111.2;
        vec4 best=vec4(0.,0.,1e3,0.);float slot=-1.;
        for(int i=0;i<${SLOTS};i++){vec4 s=spots[i];
          if(s.z>0.&&s.z<best.z&&s.z/1080.>step*.45&&p.x>=s.x&&p.x<s.x+s.z&&p.y<=s.y&&p.y>s.y-s.z){best=s;slot=float(i);}}
        // The four coarse pictures jump at the date line, so their steps are given.
        vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        float shade,coast,cell;
        if(slot<0.){
          cell=360./5400.;
          shade=step<cell*.6?smoothMap(shadeMap,uv,vec2(5400.,2700.)).r:textureGrad(shadeMap,uv,dx,dy).r;
          coast=step<cell*.6?smoothMap(shoreMap,uv,vec2(5400.,2700.)).r:textureGrad(shoreMap,uv,dx,dy).r;
        }else{
          cell=best.z/1080.;
          vec2 at=vec2(p.x-best.x,best.y-p.y)/cell+2.;
          shade=smoothTile(at,slot,0.);coast=smoothTile(at,slot,${FULL}.);
        }
        float shoreline=(coast-.5)*16.*cell/step,ocean=clamp(.5-shoreline,0.,1.),off=-(coast-.5)*16.*cell*111.2;
        // Only the kind of ground that shows is worked out.
        vec3 land=vec3(0.),water=vec3(0.);float km=step*111.2;vec3 q=n*${R}.;
        if(ocean<1.){
          land=smoothMap(cover,uv,vec2(4096.,2048.)).rgb;
          land=pow(land,vec3(1.6));
          // Quieter than on the map, like a photograph from the air
          float grey=dot(land,vec3(.3,.6,.1)),green=smoothstep(.0,.05,land.g-land.r);land=mix(vec3(grey),land,.62)*vec3(.89,.90,.79);
          // Invented fields and woods, finer than the pictures show
          float woods=0.;
          if(km<4.){float a=grain(q/9.),b=grain(q/2.3);woods=((a-.5)*.5*(1.-smoothstep(1.5,4.,km))+(b-.5)*.55*(1.-smoothstep(.35,1.1,km)))*(1.-smoothstep(.62,.8,grey));
            if(km<.35)woods+=(grain(q/.55)-.5)*.35*(1.-smoothstep(.1,.35,km))*(1.-smoothstep(.62,.8,grey));}
          land*=1.+woods*.34;
          // Fields where the land is green and mild, and woods with clear edges. Like the ship they are drawn too large.
          float mild=smoothstep(.10,.2,grey)*(1.-smoothstep(.72,.85,grey))*green*(1.-smoothstep(56.,62.,abs(p.y)))*smoothstep(22.,32.,abs(p.y));
          if(km<1.6&&mild>.01){
            vec2 at=vec2(p.x*cos(floor(p.y)*.0174533),p.y)*111.2;at+=.5*sin(at.yx*.42);
            vec2 big=floor(at/7.6);float turn=hash(vec3(big,3.))*3.14;vec2 f=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*at/vec2(2.5,1.35);
            vec2 id=floor(f),in1=abs(fract(f)-.5);float h=hash(vec3(id,big.x)),see=mild*(1.-smoothstep(.4,1.6,km));
            vec3 crop=h<.3?vec3(1.2,1.1,.88):h<.55?vec3(.86,1.02,.80):h<.8?vec3(1.1,1.1,.92):vec3(1.12,.96,.88);
            land*=mix(vec3(1.),crop,see*.65);
            land*=1.-.22*see*smoothstep(.5-min(.4,.03+km*.5),.5,max(in1.x,in1.y))*(1.-smoothstep(.2,.7,km));
          }
          if(km<3.&&green>.01){float b=grain(q/7.3+11.)*.5+grain(q/2.6)*.32+grain(q/.8)*.18,edge=max(.01,km*.035);land=mix(land,land*vec3(.50,.60,.52),smoothstep(.55-edge,.55+edge,b)*.8*(1.-smoothstep(1.2,3.,km))*(1.-smoothstep(.72,.85,grey))*green);}
          if(ice>0.)land=mix(land,vec3(.66,.71,.75),.72*smoothstep(60.,63.,p.y));
          land*=clamp(1.+(shade*1.1-.6)*1.45,.3,1.75);
        }
        if(ocean>0.){
          float deep=smoothMap(seaMap,uv,vec2(3600.,1800.)).r,floorLight=1.+(textureGrad(shadeMap,uv,dx,dy).r*1.1-.6)*.6;
          water=mix(vec3(.035,.145,.21),vec3(.17,.45,.50),smoothstep(.25,.95,deep)*.8);
          water=mix(water,vec3(.27,.58,.58),.55*exp(-max(0.,off)/max(3.,cell*150.)))*mix(1.,floorLight,.35);
        }
        vec3 toEye=normalize(eye-local),up=normalize(local+vec3(0.,${R}.,0.));
        float ripple=km<1.2?(grain(q/1.1+vec3(0.,day,0.))-.5)*(1.-smoothstep(.3,1.2,km)):0.;
        water*=1.+ripple*.18;
        vec3 wave=normalize(up+vec3(ripple,0.,ripple)*.08);
        water+=vec3(1.,.9,.68)*pow(max(dot(reflect(-sun,wave),toEye),0.),60.)*.4*day*(1.-smoothstep(200.,1500.,eye.y));
        water+=mix(vec3(.1,.16,.28),vec3(.35,.45,.5),day)*pow(1.-max(dot(up,toEye),0.),4.)*.5;
        // Pack ice of spring in floes. Its edge is a rough curve: far north beside Svalbard, far south towards the Bering Strait.
        if(ice>0.&&ocean>0.&&p.y>60.){
          float edge=72.-8.5*cos((p.x+170.)*.0174533),pack=smoothstep(-.5,.5,p.y-edge+(grain(q/55.)-.5)*3.);
          vec2 at=q.xz+vec2(grain(q/4.),grain(q/4.+9.))*2.;
          float open=smoothstep(.42,.72,grain(q/47.+3.)),crack=max(floes(at/26.,km/26.)*(.25+.75*open),floes(at/8.,km/8.)*(.15+.6*open)*(1.-smoothstep(.8,2.4,km)));
          water=mix(water,vec3(.62,.70,.76)*(.86+.28*grain(q/5.)*(1.-smoothstep(1.5,5.,km))+.1*grain(q/40.)),pack*(1.-.8*crack));
        }
        vec3 c=mix(land,water,ocean);
        float rim=1.-smoothstep(0.,1.5,abs(shoreline));
        c=mix(c,vec3(.93,.9,.78),rim*.28*(1.-smoothstep(1.,4.,km)));
        // Shadows of the clouds and of the ship
        if(cloudy>0.){float s=cloud(n*clouds+sun*.16);c*=1.-.34*smoothstep(.54,.7,s)*cloudy*day;}
        vec2 rel=local.xz-ship.xy;vec2 turned=vec2(dot(rel,ship.zw),dot(rel,vec2(-ship.w,ship.z)))/shipSize;
        c*=1.-.5*(1.-smoothstep(.55,1.15,length(turned)))*step2(shipSize.x)*mix(.35,1.,day);
        c*=mix(vec3(1.),mix(mix(vec3(1.18,.86,.62),vec3(1.06,.95,.93),ice),vec3(1.05,1.02,.97),smoothstep(.0,.45,sun.y)),day);
        gl_FragColor=vec4(air(lit(c),local),1.);
      }`.replace('step2(shipSize.x)','(shipSize.x>0.?1.:0.)')})
  const mesh=new T.Mesh(disc(fine?230:150,fine?300:200),material)
  mesh.frustumCulled=false
  const veil=new T.Mesh(disc(70,140),new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`precision highp float;
      ${round}
      uniform float cloudHigh;varying vec3 local,dir;
      void main(){vec3 n=far();dir=basis*n;local=n*(${R}.+cloudHigh)-vec3(0.,${R}.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(local,1.);}`,
    fragmentShader:`precision highp float;
      ${noise}${light}
      uniform float cloudy,clouds;varying vec3 local,dir;
      void main(){
        vec3 n=normalize(dir);float a=cloud(n*clouds);
        // Close to the ship the clouds get finer edges.
        float far=distance(eye,local);
        if(a>.5&&far<160.)a+=((grain(n*clouds*23.)-.5)*.075+(grain(n*clouds*51.)-.5)*.045*(1.-smoothstep(25.,70.,far)))*(1.-smoothstep(70.,160.,far));
        float thick=smoothstep(.55,.72,a)*cloudy;
        if(thick<.01)discard;
        float b=cloud(n*clouds+sun*.09),light=clamp(.93+(a-b)*2.6,.68,1.12);
        // No cloud right in front of the eye
        thick*=smoothstep(cloudHigh2,cloudHigh2*3.,far);
        vec3 c=vec3(.96,.97,.99)*light*mix(vec3(1.),mix(vec3(1.1,.8,.62),vec3(1.),smoothstep(0.,.4,sun.y)),day);
        gl_FragColor=vec4(air(lit(c),local),thick*.82);
      }`.replace('uniform float cloudy','uniform float cloudHigh,cloudy').replaceAll('cloudHigh2','cloudHigh')}))
  veil.frustumCulled=false;veil.renderOrder=2
  // The sky: one large triangle behind everything
  const sky=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),new T.ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{...uniforms,back:{value:new T.Matrix4()},thin:{value:0},dip:{value:0}},
    vertexShader:'varying vec2 at;void main(){at=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`precision highp float;${noise}
      uniform mat4 back;uniform vec3 sun,sky,near;uniform float day,thin,dip;varying vec2 at;
      void main(){
        vec4 q=back*vec4(at,1.,1.);vec3 d=normalize(q.xyz);float e=asin(clamp(d.y,-1.,1.))+dip;
        vec3 high=mix(mix(vec3(.02,.03,.08),vec3(.20,.42,.72),day),vec3(.012,.02,.04),thin);
        vec3 c=mix(sky,high,1.-exp(-max(e,0.)*mix(5.5,48.,thin)));
        float s=max(dot(d,sun),0.);
        c+=vec3(1.,.8,.5)*(pow(s,900.)*1.2+pow(s,18.)*.16)*day;
        vec3 cell=floor(d*190.);float star=step(.9965,hash(cell+7.));vec3 f=fract(d*190.)-.5;
        c+=star*smoothstep(.32,.0,length(f))*max(1.-day,thin)*smoothstep(.02,.2,e)*(.35+.65*hash(cell));
        gl_FragColor=vec4(c,1.);
      }`}))
  sky.frustumCulled=false;sky.renderOrder=-9

  const held=Array(SLOTS).fill(''),asked=new Set(),missing=new Set()
  let needed=[],gone=false
  renderer.domElement.addEventListener('webglcontextrestored',()=>{held.fill('');for(const s of uniforms.spots.value)s.z=-1;redraw()})
  /** The tiles for some points of the ground: [unit vector, kilometres per pixel there], the most important first. */
  function tiles(points){
    needed=tilesFor(levels,points,SLOTS)
    get()
  }
  function get(){
    for(const tile of needed){
      if(asked.size>=4)return
      const {name}=tile
      if(held.includes(name)||asked.has(name)||missing.has(name))continue
      asked.add(name)
      fetch('./earth/'+name+'.webp').then(r=>{if(!r.ok)throw Error(name);return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(image=>{
        const names=needed.map(t=>t.name)
        if(!gone&&names.includes(name)){
          let slot=held.indexOf('')
          if(slot<0)slot=held.findIndex(h=>!names.includes(h))
          const picture=new T.Texture(image)
          Object.assign(picture,{format:T.RedFormat,flipY:false,generateMipmaps:false,unpackAlignment:1})
          renderer.copyTextureToTexture(picture,atlas,null,new T.Vector3(0,0,slot))
          held[slot]=name
          uniforms.spots.value[slot].set(tile.west,tile.north,tile.size,0)
          picture.dispose();redraw()
        }
        image.close()
      }).catch(()=>missing.add(name)).finally(()=>{asked.delete(name);get()})
    }
  }
  return {mesh,veil,sky,uniforms,height,tiles,get busy(){return asked.size>0||needed.some(t=>!held.includes(t.name)&&!missing.has(t.name))},
    dispose(){gone=true;for(const t of [cover,shade,shore,sea,heights,atlas])t.dispose();for(const m of [mesh,veil,sky]){m.geometry.dispose();m.material.dispose()}}}
}
