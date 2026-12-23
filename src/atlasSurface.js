import * as T from 'three'
import {geoNaturalEarth1} from 'd3-geo'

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

export async function createSurface(host){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  const loader=new T.TextureLoader()
  const load=async file=>{
    const texture=await loader.loadAsync('./'+file)
    texture.wrapS=T.RepeatWrapping
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    return texture
  }
  const [relief,chart,heights]=await Promise.all([load('earth-relief.webp'),load('roberts1784.webp'),load('earth-height.png')])
  heights.colorSpace=T.NoColorSpace
  const surface=renderer.domElement
  surface.className='atlasSurface'
  surface.setAttribute('aria-hidden','true')
  host.prepend(surface)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,6)
  camera.position.z=3
  const uniforms={meridian:{value:150},bounds:{value:new T.Vector4()},heights:{value:heights},gain:{value:0},scale:{value:1},relief:{value:relief},chart:{value:chart},blend:{value:0},offset:{value:0},toned:{value:false},shade:{value:1},tones:{value:[0,1,2,3].map(()=>new T.Vector3())},roundEarth:{value:false}}
  // Two by two tiles per visible layer, with a shared two-request limit.
  // Keep the overview bound until a detail tile is actually ready.
  const slots=[],pending=new Set(),failed=new Set()
  let shader='',wanted=[],signature='',timer,large
  for(const [layer,rows] of [['earth',5],['chart',4]]){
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
  function detail(lon,lat,pixels,blend){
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
    if(pixels>4500&&(blend<1||Math.abs(lat)>60))add('earth',5,0,180)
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
      varying vec3 normalView;
      void main(){
        coord=uv;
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
      uniform sampler2D relief,chart,heights;
      uniform float gain,scale,shade;
      uniform float blend,offset,meridian;
      uniform vec4 bounds;
      uniform bool roundEarth,toned;
      uniform vec3 tones[4];
      varying vec2 coord;
      varying vec3 normalView;
      void main(){
        // Textures contain display colours. Keep their ink and paper in display space.
        vec2 uv=coord+vec2(offset,0.);
        vec3 base=earthDetail(uv,texture2D(relief,uv).rgb);
        float ocean=smoothstep(.03,.16,base.b-base.r);
        float depth=clamp((base.g-.43)*3.1,0.,1.);
        // Regional sheets leave most of the relief uncovered.
        float cover=bounds.z>0.?0.:blend;
        // The relief's land is close to white. Deepen it where no chart covers it.
        vec3 land=mix(pow(base,vec3(1.65))*vec3(.88,.87,.84),base,cover);
        vec3 shallow=mix(vec3(.22,.55,.57),vec3(.26,.64,.65),cover);
        vec3 deep=vec3(.045,.20,.25);
        if(toned){
          // Keep the relief's light and shade and a little of its own colour.
          float light=smoothstep(.12,.86,dot(land,vec3(.2126,.7152,.0722)));
          // Close up the relief is coarser than the screen, so soften it.
          float near=smoothstep(2000.,8000.,scale);
          light=mix(light,.7,.45*near);
          land=mix(land,mix(tones[0],tones[1],light),(.8+.12*near)*(1.-cover));
          deep=mix(tones[2],deep,cover);
          shallow=mix(tones[3],shallow,cover);
        }
        base=mix(land,mix(deep,shallow,depth),ocean)*mix(shade,1.,cover);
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
        // Central differences on the 0.1 degree height grid. East-west
        // distances decrease with latitude. Leave the engraved sea untouched.
        vec2 stepUV=vec2(1./3600.,1./1800.);
        float east=texture2D(heights,uv+vec2(stepUV.x,0.)).r-texture2D(heights,uv-vec2(stepUV.x,0.)).r;
        float north=texture2D(heights,uv+vec2(0.,stepUV.y)).r-texture2D(heights,uv-vec2(0.,stepUV.y)).r;
        vec2 slope=vec2(east/max(.15,sin(uv.y*3.141593)),north)*gain*8160./22240.;
        float lightSlope=dot(normalize(vec3(-slope,1.)),normalize(vec3(-.72,.63,.58)));
        color*=clamp(1.+.66*(lightSlope-.518),.72,1.23);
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
  const sphere=new T.SphereGeometry(1,720,360)
  const flat=flatMap()
  const mesh=new T.Mesh(sphere,material)
  scene.add(mesh)
  let width,height,ratio
  let change=0
  // Bounds are west, south, east and north in degrees. World charts have none.
  async function setChart(name,{bounds,detail}={}){
    const revision=++change
    const next=name==='roberts1784'?chart:await load(name+'.webp')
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
    if(previous!==chart)previous.dispose()
  }
  function paint({w,h,dpr,globe,lon,lat,projection,blend,gain,tilt,tone,shade=1}){
    if(w!==width||h!==height||dpr!==ratio){
      width=w;height=h;ratio=dpr
      renderer.setPixelRatio(dpr)
      renderer.setSize(w,h,false)
    }
    const scale=projection.scale()
    const [cx,cy]=globe?projection.translate():projection([lon,0])
    Object.assign(camera,{left:-cx/scale,right:(w-cx)/scale,top:cy/scale,bottom:(cy-h)/scale})
    camera.updateProjectionMatrix()
    mesh.geometry=globe?sphere:flat
    const rad=Math.PI/180
    mesh.rotation.set(globe?lat*rad:-tilt,globe?-(90+lon)*rad:0,0,'XYZ')
    uniforms.roundEarth.value=globe
    uniforms.offset.value=globe?0:lon/360
    uniforms.gain.value=gain
    uniforms.scale.value=scale
    uniforms.blend.value=blend
    uniforms.toned.value=!!tone
    uniforms.shade.value=shade
    tone?.forEach((c,i)=>uniforms.tones.value[i].set(...c))
    detail(lon,lat,scale*dpr*2*Math.PI,blend)
    renderer.render(scene,camera)
  }
  return Object.assign(paint,{setChart,maxSize:renderer.capabilities.maxTextureSize})
}
