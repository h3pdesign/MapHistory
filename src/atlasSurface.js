import * as T from 'three'
import {geoNaturalEarth1} from 'd3-geo'

// Match D3's screen coordinates, so the routes remain sharp above either surface.
function flatMap(){
  const geometry=new T.PlaneGeometry(1,1,360,180)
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
  const [relief,chart]=await Promise.all([load('earth-relief.webp'),load('roberts1784.webp')])
  const surface=renderer.domElement
  surface.className='atlasSurface'
  surface.setAttribute('aria-hidden','true')
  host.prepend(surface)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,6)
  camera.position.z=3
  const uniforms={relief:{value:relief},chart:{value:chart},blend:{value:0},offset:{value:0},roundEarth:{value:false}}
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 coord;
      varying vec3 normalView;
      void main(){
        coord=uv;
        normalView=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D relief,chart;
      uniform float blend,offset;
      uniform bool roundEarth;
      varying vec2 coord;
      varying vec3 normalView;
      void main(){
        // Textures contain display colours. Keep their ink and paper in display space.
        vec2 uv=coord+vec2(offset,0.);
        vec3 base=texture2D(relief,uv).rgb;
        float ocean=smoothstep(.03,.16,base.b-base.r);
        float depth=clamp((base.g-.43)*3.1,0.,1.);
        base=mix(base,mix(vec3(.045,.20,.25),vec3(.26,.64,.65),depth),ocean);
        // Roberts runs from 30° W eastward to 330° E, between 72° S and 72° N.
        vec2 sheet=vec2(uv.x-150./360.,(uv.y-.1)/.8);
        vec3 ink=texture2D(chart,sheet).rgb;
        float margin=min(sheet.y,1.-sheet.y);
        float amount=blend*smoothstep(0.,.045,margin);
        vec3 polar=vec3(.92,.855,.72)*(.32+.8*base.g);
        base=mix(base,polar,blend*(1.-smoothstep(0.,.065,margin)));
        vec3 color=mix(base,ink,amount);
        color*=1.-amount*(1.-amount)*2.5*max(0.,.83-ink.g);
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
  const sphere=new T.SphereGeometry(1,256,160)
  const flat=flatMap()
  const mesh=new T.Mesh(sphere,material)
  scene.add(mesh)
  let width,height,ratio
  return function paint({w,h,dpr,globe,lon,lat,projection,blend}){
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
    mesh.rotation.set(globe?lat*rad:0,globe?-(90+lon)*rad:0,0,'XYZ')
    uniforms.roundEarth.value=globe
    uniforms.offset.value=globe?0:lon/360
    uniforms.blend.value=blend
    renderer.render(scene,camera)
  }
}
