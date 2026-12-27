import * as T from 'three'
import {geoNaturalEarth1} from 'd3-geo'
import {framing} from './turning.js'
import {fetch,locate} from './files.js'

// Match D3's screen coordinates, so the routes remain sharp above either surface.
function flatMap(){
  const geometry=new T.PlaneGeometry(1,1,720,360)
  const project=geoNaturalEarth1().translate([0,0]).scale(1)
  const {uv,position}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const [x,y]=project([uv.getX(i)*360-180,uv.getY(i)*180-90])
    position.setXYZ(i,x,-y,0)
  }
  return geometry
}

// Relief tiles for the globe, from scripts/earth.py. Every tile stacks two grey pictures:
// shaded relief above and the distance to the shore below, 16 cells from black to white.
// South of 60° south the tiles come from scripts/south.py and lie on a plane around the pole, where
// the distance from the middle is the angle from the pole in degrees and 0° of longitude points up.
const TILE=1080,EDGE=2,FULL=TILE+2*EDGE,SLOTS=20,ICE=-60

// Older versions of Safari decode pictures without turning them over as asked.
const upright={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}
async function flips(){
  try{
    const canvas=Object.assign(document.createElement('canvas'),{width:1,height:2}),ctx=canvas.getContext('2d')
    ctx.fillRect(0,1,1,1)
    const image=await createImageBitmap(await new Promise(done=>canvas.toBlob(done)),upright)
    ctx.clearRect(0,0,1,2)
    ctx.drawImage(image,0,0)
    image.close()
    return ctx.getImageData(0,0,1,1).data[3]>200
  }catch{return false}
}

export async function createSurface(host,redraw=()=>{}){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  // Decode beside the main thread, so that large pictures do not hold up the page.
  const beside=await flips(),loader=beside?new T.ImageBitmapLoader().setOptions(upright):new T.TextureLoader()
  // The graphics card holds its own copy after the first use, so let go of the picture.
  const files=new Map(),fill=(texture,image)=>{
    texture.image=image
    texture.needsUpdate=true
    texture.onUpdate=()=>{image.close();texture.onUpdate=null}
  }
  const load=async (file,format)=>{
    const loaded=await loader.loadAsync(locate('./'+file)),texture=beside?new T.Texture():loaded
    if(beside){
      texture.flipY=false
      fill(texture,loaded)
      files.set(texture,file)
      texture.addEventListener('dispose',()=>files.delete(texture))
    }
    if(format)texture.format=format
    texture.wrapS=T.RepeatWrapping
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    return texture
  }
  const grey=file=>load('earth/'+file,T.RedFormat)
  const [cover,shade,shore,sea,heights,levels,south]=await Promise.all([
    load('earth/cover.webp'),grey('shade.webp'),grey('shore.webp'),grey('sea.webp'),load('earth-height.png'),
    ...['earth','south'].map(name=>fetch(`./${name}/index.json`).then(r=>{if(!r.ok)throw Error(name);return r.json()}))
  ])
  for(const level of [...levels,...south])level.tiles=new Set(level.tiles)
  heights.colorSpace=T.NoColorSpace
  const surface=renderer.domElement
  surface.className='atlasSurface'
  surface.setAttribute('aria-hidden','true')
  host.prepend(surface)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,6)
  camera.position.z=3
  // The first sheet is large and not every section shows it, so it loads once it is needed.
  const none=new T.DataTexture(new Uint8Array(4),1,1)
  none.needsUpdate=true
  let chart,arriving
  const first=()=>arriving??=load('roberts1784.webp').then(texture=>chart=texture).catch(error=>{arriving=null;throw error})
  const uniforms={meridian:{value:150},bounds:{value:new T.Vector4()},heights:{value:heights},gain:{value:0},scale:{value:1},cover:{value:cover},shadeMap:{value:shade},shoreMap:{value:shore},seaMap:{value:sea},pixels:{value:1},density:{value:1},chart:{value:none},blend:{value:0},offset:{value:0},toned:{value:false},dim:{value:1},tones:{value:[0,1,2,3].map(()=>new T.Vector3())},roundEarth:{value:false}}
  // Relief tiles share one array texture. `spots` holds west, north and size in degrees,
  // and 1 for a tile on the plane around the South Pole.
  const atlas=new T.DataArrayTexture(null,FULL,FULL*2,SLOTS)
  Object.assign(atlas,{format:T.RedFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,unpackAlignment:1,needsUpdate:true})
  renderer.initTexture(atlas)
  uniforms.atlas={value:atlas}
  uniforms.spots={value:Array.from({length:SLOTS},()=>new T.Vector4(0,0,-1,0))}
  const held=Array(SLOTS).fill(''),asked=new Set(),missing=new Set()
  let needed=[]
  // Phones may take the graphics card's copies away. Load them again.
  surface.addEventListener('webglcontextrestored',()=>{
    held.fill('')
    for(const spot of uniforms.spots.value)spot.z=-1
    for(const [texture,file] of files){
      texture.version=0
      loader.loadAsync(locate('./'+file)).then(image=>{
        if(!files.has(texture)){image.close();return}
        fill(texture,image)
        redraw()
      }).catch(()=>{})
    }
    redraw()
  })
  function fetchTiles(){
    for(const tile of needed){
      if(asked.size>=4)return
      const {name}=tile
      if(held.includes(name)||asked.has(name)||missing.has(name))continue
      asked.add(name)
      fetch('./'+name+'.webp').then(r=>{if(!r.ok)throw Error(name);return r.blob()})
        .then(blob=>createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(image=>{
          const names=needed.map(t=>t.name)
          if(names.includes(name)){
            let slot=held.indexOf('')
            if(slot<0)slot=held.findIndex(h=>!names.includes(h))
            const picture=new T.Texture(image)
            Object.assign(picture,{format:T.RedFormat,flipY:false,generateMipmaps:false,unpackAlignment:1})
            renderer.copyTextureToTexture(picture,atlas,null,new T.Vector3(0,0,slot))
            held[slot]=name
            uniforms.spots.value[slot].set(tile.west,tile.north,tile.size,tile.polar?1:0)
            // The maps above stay as they are. Drawing them anew for every tile would stop a drag.
            renderer.render(scene,camera)
          }
          image.close()
        }).catch(()=>missing.add(name)).finally(()=>{asked.delete(name);fetchTiles()})
    }
  }
  function polarTiles(lon,lat,density,wide,tall,globe){
    if(density<8||lat-tall>ICE)return []
    let level=south.findIndex(l=>TILE/l.size>=density*.8)
    if(level<0)level=south.length-1
    const rad=Math.PI/180,sin=Math.sin(lat*rad),cos=Math.cos(lat*rad),found=[]
    for(let k=level,used=0;k>=0&&used<3;k--){
      const {size,tiles}=south[k],near=[]
      for(const id of tiles){
        const [col,row]=id.split('-').map(Number),west=-36+col*size,north=36-row*size,x=west+size/2,y=north-size/2
        const at=Math.hypot(x,y)-90,turn=Math.atan2(x,y)-lon*rad
        const far=Math.acos(Math.max(-1,Math.min(1,sin*Math.sin(at*rad)+cos*Math.cos(at*rad)*Math.cos(turn))))/rad
        const off=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))/rad,room=size*.75
        // The flat map stretches the far south to more than half the width of the equator.
        if(globe?far<Math.hypot(wide,tall)+room:Math.abs(at-lat)<tall+room&&(at<room-90||off*.55<wide+room/Math.cos(at*rad)))
          near.push({name:`south/${k}-${id}`,west,north,size,polar:true,far})
      }
      if(!near.length)continue
      near.sort((a,b)=>a.far-b.far)
      found.push(...near.slice(0,used++?4:12))
    }
    return found
  }
  // Tiles of the level that matches the screen, nearest first, then the next coarser one.
  function terrain(lon,lat,scale,ratio,w,h,globe){
    const density=scale*ratio*Math.PI/180
    let level=density<19?-1:levels.findIndex(l=>TILE/l.size>=density*.8)
    if(level<0&&density>=19)level=levels.length-1
    const deg=180/Math.PI,half=x=>globe?Math.asin(Math.min(1,x/2/scale))*deg:x/2/scale*deg
    const tall=half(h),polar=Math.min(89,Math.abs(lat)+tall),wide=Math.min(180,half(w)*1.05/Math.max(.05,Math.cos(polar/deg)))
    const found=[],southern=()=>polarTiles(lon,lat,density,half(w),tall,globe)
    // Finer levels cover only some regions, so go on until three have tiles here.
    for(let k=level,used=0;k>=0&&used<3;k--){
      const {size,west,north,tiles}=levels[k],row=v=>Math.floor((north-v)/size),near=[]
      // The plane around the pole serves the far south.
      const ice=lat<ICE?-54:ICE
      const start=Math.floor((lon-wide-west)/size),end=Math.min(start+Math.round(360/size)-1,Math.floor((lon+wide-west)/size))
      for(let y=row(Math.min(90,lat+tall));y<=row(Math.max(-89.99,lat-tall));y++)for(let col=start;col<=end;col++){
        const x=T.MathUtils.euclideanModulo(col,Math.round(360/size)),id=x+'-'+y
        if(!tiles.has(id)||north-y*size<=ice)continue
        const dx=(west+(col+.5)*size-lon)*Math.cos(lat/deg),dy=north-(y+.5)*size-lat
        const left=west+x*size
        near.push({name:'earth/'+k+'-'+id,west:left<180?left:left-360,north:north-y*size,size,far:Math.hypot(dx,dy)})
      }
      if(!near.length)continue
      near.sort((a,b)=>a.far-b.far)
      found.push(...near.slice(0,used++?4:12))
    }
    needed=(lat<ICE?[...southern(),...found]:[...found,...southern()]).slice(0,SLOTS)
    fetchTiles()
  }
  // Two by two tiles per visible layer, with a shared two-request limit.
  // Keep the overview bound until a detail tile is actually ready.
  const slots=[],pending=new Set(),failed=new Set()
  let shader='',wanted=[],signature='',timer,large
  for(const [layer,rows] of [['chart',4]]){
    let sample=''
    for(let i=0;i<4;i++){
      const id=layer+i
      const tile={value:null},key={value:new T.Vector2(-1,-1)}
      slots.push({layer,tile,key})
      uniforms[id]=tile
      uniforms[id+'Key']=key
      shader+='uniform sampler2D '+id+'; uniform vec2 '+id+'Key;\n'
      sample+=`if(all(equal(cell,${id}Key)))return mix(low,textureGrad(${id},local,dx,dy).rgb,weight);\n`
    }
    shader+=`vec3 ${layer}Detail(vec2 p,vec3 low){
      vec2 xy=vec2(10.*p.x,${rows}.*(1.-p.y));
      vec2 cell=floor(xy);
      cell.x=mod(cell.x,10.);
      vec2 local=vec2(fract(xy.x),1.-fract(xy.y));
      vec2 dx=dFdx(xy)*vec2(1.,-1.),dy=dFdy(xy)*vec2(1.,-1.);
      vec2 edge=min(local,1.-local);
      float weight=smoothstep(0.,.004,min(edge.x,edge.y));
      ${sample}
      return low;
    }\n`
  }
  function pump(){
    if(timer)return
    for(const {layer,x,y,url} of wanted){
      if(pending.size>=2)return
      if(pending.has(url)||failed.has(url)||slots.some(s=>s.url===url))continue
      pending.add(url)
      load(url).then(texture=>{
        const slot=slots.find(s=>s.layer===layer&&!wanted.some(t=>t.url===s.url))
        if(!slot||!wanted.some(t=>t.url===url)){texture.dispose();return}
        texture.wrapS=T.ClampToEdgeWrapping
        slot.tile.value?.dispose()
        slot.tile.value=texture
        slot.key.value.set(x,y)
        slot.url=url
        renderer.render(scene,camera)
      }).catch(()=>failed.add(url)).finally(()=>{pending.delete(url);pump()})
    }
  }
  // Swap in the 8K version of a regional sheet once the standard one would look soft.
  function enlarge(){
    const url=large,revision=change
    large=null
    load(url).then(texture=>{
      if(change!==revision){texture.dispose();return}
      uniforms.chart.value.dispose()
      uniforms.chart.value=texture
      renderer.render(scene,camera)
    }).catch(()=>{})
  }
  function chartTiles(lon,lat,pixels,blend){
    if(large&&blend>0&&pixels>9000)enlarge()
    const next=[]
    function add(layer,rows,meridian,span){
      const left=Math.floor((lon-meridian+180)/36-.5)
      const top=T.MathUtils.clamp(Math.floor((.5-lat/span)*rows-.5),0,rows-2)
      for(let y=top;y<top+2;y++)for(let col=left;col<left+2;col++){
        const x=T.MathUtils.euclideanModulo(col,10)
        next.push({layer,x,y,url:`atlas-detail/${layer}-${x}-${y}.webp`})
      }
    }
    if(pixels>6200&&blend>0&&uniforms.meridian.value===150)add('chart',4,150,144)
    const id=next.map(t=>t.url).join()
    if(id===signature)return
    signature=id
    wanted=next
    clearTimeout(timer)
    timer=setTimeout(()=>{timer=null;pump()},160)
  }
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      uniform sampler2D heights;
      uniform float gain,offset,scale;
      uniform bool roundEarth;
      varying vec2 coord;
      varying vec3 normalView,spot;
      void main(){
        coord=uv;
        spot=position;
        normalView=normalMatrix*normal;
        // Each stored level is 32 metres. Both meshes use Earth radii as units.
        float rise=texture2D(heights,uv+vec2(offset,0.)).r*8160.*gain/6371000.;
        vec4 view=modelViewMatrix*vec4(position,1.);
        view.xyz+=normalView*rise;
        // Limit parallax against the independent D3 overlay to one CSS pixel.
        view.xy-=normalView.xy*max(0.,rise-1./scale);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      ${shader}
      uniform sampler2D cover,shadeMap,shoreMap,seaMap,chart;
      uniform sampler2DArray atlas;
      uniform vec4 spots[${SLOTS}];
      uniform float gain,dim,pixels,density;
      uniform float blend,offset,meridian;
      uniform vec4 bounds;
      uniform bool roundEarth,toned;
      uniform vec3 tones[4];
      varying vec2 coord;
      varying vec3 normalView,spot;
      // Cubic B-spline from four linear samples. Smooth where a cell covers several pixels.
      vec4 taps(vec2 f,out vec2 a,out vec2 b){
        vec2 g=1.-f,w0=g*g*g/6.,w1=2./3.-.5*f*f*(2.-f),w2=2./3.-.5*g*g*(2.-g),w3=f*f*f/6.;
        a=-.5+w1/(w0+w1);
        b=1.5+w3/(w2+w3);
        return vec4(w0+w1,w2+w3);
      }
      float smoothWorld(sampler2D map,vec2 p,vec2 size){
        vec2 q=p*size-.5,base=floor(q),a,b;
        vec4 g=taps(q-base,a,b);
        a=(base+a)/size;b=(base+b)/size;
        return g.y*(g.x*texture(map,a).r+g.z*texture(map,vec2(b.x,a.y)).r)+g.w*(g.x*texture(map,vec2(a.x,b.y)).r+g.z*texture(map,b).r);
      }
      float smoothTile(vec2 at,float slot,float below){
        vec2 q=at-.5,base=floor(q),a,b,size=vec2(${FULL}.,${FULL*2}.);
        vec4 g=taps(q-base,a,b);
        base.y+=below;
        a=(base+a)/size;b=(base+b)/size;
        return g.y*(g.x*texture(atlas,vec3(a,slot)).r+g.z*texture(atlas,vec3(b.x,a.y,slot)).r)+g.w*(g.x*texture(atlas,vec3(a.x,b.y,slot)).r+g.z*texture(atlas,vec3(b,slot)).r);
      }
      // Shaded relief, distance to the shore in cells and cells per pixel.
      vec3 terrain(vec2 uv){
        vec2 p=vec2(fract(uv.x)*360.-180.,uv.y*180.-90.);
        // The same place on the plane around the South Pole. The sphere gives it without the seams of its net.
        float turn=radians(p.x);
        vec2 q=(90.+p.y)*vec2(sin(turn),cos(turn));
        if(roundEarth){
          float away=max(length(spot.xz),1e-7);
          q=degrees(atan(away,-spot.y))*vec2(-spot.z,spot.x)/away;
        }
        vec4 best=vec4(0.,0.,1e3,0.);
        float slot=-1.;
        for(int i=0;i<${SLOTS};i++){
          vec4 s=spots[i];
          vec2 at=s.w>0.?q:p;
          if(s.z>0.&&(s.w>0.?p.y<${ICE}.&&(best.w<.5||s.z<best.z):best.w<.5&&s.z<best.z)&&at.x>=s.x&&at.x<s.x+s.z&&at.y<=s.y&&at.y>s.y-s.z){best=s;slot=float(i);}
        }
        if(slot<0.){
          float rate=15./pixels;
          float light=texture2D(shadeMap,uv).r;
          if(rate<.8)light=mix(smoothWorld(shadeMap,uv,vec2(5400.,2700.)),light,smoothstep(.4,.8,rate));
          return vec3(light,texture2D(shoreMap,uv).r,rate);
        }
        float rate=${TILE}./best.z/pixels;
        if(best.w>0.)p=q;
        vec2 at=vec2(p.x-best.x,best.y-p.y)*${TILE}./best.z+${EDGE}.;
        float light=texture(atlas,vec3(at/vec2(${FULL}.,${FULL*2}.),slot)).r;
        if(rate<.8)light=mix(smoothTile(at,slot,0.),light,smoothstep(.4,.8,rate));
        return vec3(light,smoothTile(at,slot,${FULL}.),rate);
      }
      void main(){
        // Textures contain display colours. Keep their ink and paper in display space.
        vec2 uv=coord+vec2(offset,0.);
        vec3 ground=terrain(uv);
        float strength=min(1.5,gain/3.);
        float relief=1.+(ground.x*1.1-.6)*.88*strength;
        float shoreline=(ground.y-.5)*16./clamp(ground.z,.02,1.6);
        float ocean=clamp(.5-shoreline,0.,1.);
        float depth=smoothWorld(seaMap,uv,vec2(3600.,1800.));
        // Regional sheets leave most of the relief uncovered.
        float covered=bounds.z>0.?0.:blend;
        vec3 land=texture2D(cover,uv).rgb;
        // Land cover is close to white. Deepen it where no chart covers it.
        land=mix(pow(land,vec3(1.65))*vec3(.91,.90,.87),land,covered);
        // The picture of the land cover smears towards the pole. Its ice has one colour, so give it here.
        land=mix(land,vec3(.83,.865,.885),(1.-covered)*smoothstep(-60.,-61.,uv.y*180.-90.));
        vec3 deep=vec3(.045,.20,.25);
        vec3 shallow=mix(vec3(.22,.55,.57),vec3(.26,.64,.65),covered);
        if(toned){
          float light=smoothstep(.12,.86,dot(land,vec3(.2126,.7152,.0722)));
          land=mix(land,mix(tones[0],tones[1],light),.8*(1.-covered));
          deep=mix(tones[2],deep,covered);
          shallow=mix(tones[3],shallow,covered);
        }
        // The sea floor is coarser than the land everywhere, so one grid serves all levels.
        float floorLight=1.+(smoothWorld(shadeMap,uv,vec2(5400.,2700.))*1.1-.6)*strength;
        vec3 water=mix(deep,shallow,mix(.3,.78,depth))*mix(1.,floorLight,.4);
        // A lighter band and a fine line keep the coast crisp.
        float rim=1.-smoothstep(0.,1.6,abs(shoreline)/density);
        water*=1.+.10*(1.-smoothstep(0.,min(7.,7.5/clamp(ground.z,.02,1.6)/density),-shoreline/density));
        vec3 base=mix(land,water,ocean)*mix(dim,1.,covered);
        base*=1.-.34*rim*smoothstep(12.,40.,pixels/density);
        // Roberts runs from 30° W eastward to 330° E, between 72° S and 72° N.
        vec2 sheet=vec2(uv.x-meridian/360.,(uv.y-.1)/.8);
        vec3 ink;
        float amount;
        if(bounds.z>0.){
          // Regional sheets carry their printed edge in alpha. Wrap longitude opposite the sheet.
          sheet=vec2(fract(uv.x-bounds.x+.5)-.5,uv.y-bounds.y)/bounds.zw+.5;
          vec4 region=texture2D(chart,sheet);
          vec2 inside=step(abs(sheet-.5),vec2(.5));
          ink=region.rgb;
          amount=blend*region.a*inside.x*inside.y;
        }else{
          ink=meridian==0.?texture2D(chart,sheet).rgb:chartDetail(sheet,texture2D(chart,sheet).rgb);
          float margin=min(sheet.y,1.-sheet.y);
          amount=blend*smoothstep(0.,.045,margin);
          vec3 polar=vec3(.92,.855,.72)*(.32+.8*base.g);
          base=mix(base,polar,blend*(1.-smoothstep(0.,.065,margin)));
        }
        vec3 color=mix(base,ink,amount);
        color*=1.-amount*(1.-amount)*2.5*max(0.,.83-ink.g);
        // Terrain light lies over a chart too. Leave the engraved sea untouched.
        color*=mix(1.,mix(relief,clamp(relief,.72,1.2),amount),1.-ocean);
        if(roundEarth){
          vec3 n=normalize(normalView);
          float light=dot(n,normalize(vec3(-.48,.55,.88)));
          float edge=pow(1.-clamp(n.z,0.,1.),3.);
          color*=.58+.52*smoothstep(-.45,1.,light);
          color+=vec3(.23,.41,.42)*edge;
          color+=vec3(.055,.042,.026)*pow(max(light,0.),10.);
        }
        gl_FragColor=vec4(color,1.);
      }`
  })
  // The drawn maps as a picture that turns with the Earth, see src/turning.js. Each dot of the screen finds its
  // place on the globe and from there its place in the picture.
  const maps={sheet:{value:null},size:{value:new T.Vector2()},high:{value:1},ratio:{value:1},now:{value:new T.Matrix3()},then:{value:new T.Matrix3()},nowAt:{value:new T.Vector3()},thenAt:{value:new T.Vector3()}}
  const drawn=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:maps,transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D sheet;
      uniform vec2 size;
      uniform float high,ratio;
      uniform mat3 now,then;
      uniform vec3 nowAt,thenAt;
      void main(){
        vec2 q=(vec2(gl_FragCoord.x,high-gl_FragCoord.y)/ratio-nowAt.xy)/nowAt.z;
        float rest=1.-dot(q,q);
        if(rest<0.)discard;
        // The rows of a matrix are the directions right, down and out of the screen.
        vec3 p=then*(vec3(q,sqrt(rest))*now);
        vec2 at=(thenAt.xy+thenAt.z*p.xy)/size;
        if(p.z<0.||at.x<0.||at.y<0.||at.x>1.||at.y>1.)discard;
        gl_FragColor=texture2D(sheet,at)*smoothstep(0.,.05,p.z);
      }`
  }))
  drawn.frustumCulled=false
  drawn.renderOrder=1
  drawn.visible=false
  scene.add(drawn)
  function lay(picture,view){
    drawn.visible=!!picture
    if(!picture)return
    const {canvas}=picture,old=maps.sheet.value
    if(old?.image!==canvas||old.shows!==picture.version){
      // Another size needs new room on the graphics card.
      if(old&&(old.wide!==canvas.width||old.tall!==canvas.height)){old.dispose();maps.sheet.value=null}
      const texture=maps.sheet.value||=Object.assign(new T.Texture(),{flipY:false,premultiplyAlpha:true,generateMipmaps:false,minFilter:T.LinearFilter,wide:canvas.width,tall:canvas.height})
      texture.image=canvas
      texture.shows=picture.version
      texture.needsUpdate=true
    }
    const put=(matrix,at,{x,y,scale,right,down,out})=>{matrix.set(...right,...down,...out);at.set(x,y,scale)}
    put(maps.now.value,maps.nowAt.value,framing(view))
    put(maps.then.value,maps.thenAt.value,picture.then)
    maps.size.value.set(picture.w,picture.h)
    maps.ratio.value=ratio
    maps.high.value=surface.height
  }
  const sphere=new T.SphereGeometry(1,720,360)
  const flat=flatMap()
  const mesh=new T.Mesh(sphere,material)
  scene.add(mesh)
  let width,height,ratio
  let change=0
  // Bounds are west, south, east and north in degrees. World charts have none.
  async function setChart(name,{bounds,detail}={}){
    const revision=++change
    const next=name==='roberts1784'?await first():await load(name+'.webp')
    if(change!==revision){
      if(next!==chart)next.dispose()
      return
    }
    large=detail&&renderer.capabilities.maxTextureSize>=8192?name+'-detail.webp':null
    const previous=uniforms.chart.value
    uniforms.chart.value=next
    uniforms.meridian.value=bounds||name==='sharpe1847'?0:150
    const [west,south,east,north]=bounds||[0,0,0,0]
    uniforms.bounds.value.set((west+east)/720+.5,(south+north)/360+.5,(east-west)/360,(north-south)/180)
    if(previous!==chart&&previous!==none)previous.dispose()
  }
  function paint({w,h,dpr,globe,lon,lat,projection,blend,gain,tilt,tone,dim=1,turned=0,picture}){
    if(w!==width||h!==height||dpr!==ratio){
      width=w;height=h;ratio=dpr
      renderer.setPixelRatio(dpr)
      renderer.setSize(w,h,false)
    }
    if(blend&&!change)setChart('roberts1784').then(redraw).catch(()=>{})
    if(uniforms.chart.value===none)blend=0
    const scale=projection.scale()
    const [cx,cy]=globe?projection.translate():projection([lon,0])
    Object.assign(camera,{left:-cx/scale,right:(w-cx)/scale,top:cy/scale,bottom:(cy-h)/scale})
    camera.updateProjectionMatrix()
    mesh.geometry=globe?sphere:flat
    const rad=Math.PI/180
    camera.rotation.z=turned*rad
    mesh.rotation.set(globe?lat*rad:-tilt,globe?-(90+lon)*rad:0,0,'XYZ')
    uniforms.roundEarth.value=globe
    uniforms.offset.value=globe?0:lon/360
    uniforms.gain.value=gain
    uniforms.scale.value=scale
    uniforms.blend.value=blend
    uniforms.toned.value=!!tone
    uniforms.dim.value=dim
    uniforms.density.value=dpr
    uniforms.pixels.value=scale*dpr*Math.PI/180
    tone?.forEach((c,i)=>uniforms.tones.value[i].set(...c))
    chartTiles(lon,lat,scale*dpr*2*Math.PI,blend)
    // The upright area around a turned view.
    const cos=Math.abs(Math.cos(turned*rad)),sin=Math.abs(Math.sin(turned*rad))
    terrain(lon,lat,scale,dpr,w*cos+h*sin,h*cos+w*sin,globe)
    lay(picture,{projection,lon,lat,turned})
    renderer.render(scene,camera)
  }
  return Object.assign(paint,{setChart,maxSize:renderer.capabilities.maxTextureSize,dispose(){atlas.dispose();for(const texture of [...files.keys()])texture.dispose();renderer.dispose();renderer.forceContextLoss()}})
}
