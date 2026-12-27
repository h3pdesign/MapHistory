import * as T from 'three'

// Smooth the display mesh only. The GIS raster retains its original heights.
function relief(d) {
  const { values, nx, ny } = d
  let src = values, dst = new Float32Array(values.length)
  const radius = d.smoothing ?? Math.max(1, Math.round(Math.max(nx,ny)/350))
  for (let pass = 0; pass < 4; pass++) {
    for (let y=0; y<ny; y++) for (let x=0; x<nx; x++) {
      let sum = 0, count = 0
      for (let k=-radius; k<=radius; k++) {
        const i = pass%2 ? x : x+k, j = pass%2 ? y+k : y
        if (i<0 || i>=nx || j<0 || j>=ny) continue
        const z = src[j*nx+i]
        if (Number.isFinite(z)) { sum += z; count++ }
      }
      dst[y*nx+x] = count ? sum/count : NaN
    }
    const last = src
    src = dst
    dst = pass ? last : new Float32Array(values.length)
  }
  return src
}

const vertex = `
varying vec2 tex;
varying vec3 slope;
varying float height;
uniform float gain;
void main(){
  tex = uv;
  height = position.y;
  slope = normalize(vec3(normal.x * gain, normal.y, normal.z * gain));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`

const fragment = `
varying vec2 tex;
varying vec3 slope;
varying float height;
uniform sampler2D chart, modern;
uniform float blend, split, fade;
uniform float opacity, low, high, interval;
uniform bool shade, contours, coastal, enhanceInk;
uniform vec3 tonePaper, toneInk;
uniform float toneColour, dim;
void main(){
  float t = clamp((height-low)/max(1.,high-low),0.,1.);
  vec3 land = mix(vec3(.39,.55,.37),vec3(.77,.78,.50),smoothstep(.06,.68,t));
  land = mix(land,vec3(.98,.91,.72),smoothstep(.6,1.,t));
  float water = coastal ? 1.-smoothstep(.05,1.3,height) : 0.;
  vec3 base = mix(land,vec3(.24,.56,.67),water);
  vec4 ink = texture2D(chart,tex);
  if(enhanceInk){
    // Sample one screen pixel to each side so fine ink survives minification.
    vec2 dx=dFdx(tex), dy=dFdy(tex);
    vec3 avg=.25*(texture2D(chart,tex+dx).rgb+texture2D(chart,tex-dx).rgb+
                  texture2D(chart,tex+dy).rgb+texture2D(chart,tex-dy).rgb);
    ink.rgb=pow(clamp(ink.rgb+(ink.rgb-avg)*1.6,0.,1.),vec3(1.8,1.8,1.6));
  }
  if(toneColour>=0.){
    // Recolour the scan. Low ground is a little darker than high ground.
    vec3 grain=mix(vec3(dot(ink.rgb,vec3(.2126,.7152,.0722))),ink.rgb,toneColour);
    ink.rgb=toneInk+(tonePaper*mix(.86,1.12,t)-toneInk)*grain;
  }
  ink.rgb*=dim;
  float amount = ink.a*opacity;
  // Preserve dark lettering as the terrain colours show through pale paper.
  vec3 color = mix(base,ink.rgb,amount);
  color *= mix(vec3(1.),ink.rgb,opacity*(1.-opacity)*ink.a*1.6);
  if(blend>0.) color=mix(color,texture2D(modern,tex).rgb,blend);
  // The second picture right of a line on the screen, or fading in over the whole map.
  float turn=split>=0. ? step(split,gl_FragCoord.x) : fade;
  if(turn>0.){
    vec4 second=texture2D(modern,tex);
    color=mix(color,mix(base,second.rgb,second.a),turn);
  }
  vec3 normal = normalize(slope);
  vec3 light = normalize(vec3(-.72,.8,-.52));
  float diffuse = dot(normal,light);
  float shadow = clamp(.54+.68*diffuse+.10*normal.y,.34,1.22);
  if(shade) color *= mix(shadow,1.,water);
  if(contours) {
    float z = height/interval;
    float line = 1.-smoothstep(0.,max(.001,fwidth(z)*1.1),abs(fract(z+.5)-.5));
    color *= 1.-.52*line*(1.-water);
  }
  gl_FragColor = vec4(color,1.);
}`

function sides(d, positions) {
  const { nx, ny } = d
  const rim = []
  for (let x=0; x<nx; x++) rim.push(x)
  for (let y=1; y<ny; y++) rim.push(y*nx+nx-1)
  for (let x=nx-2; x>=0; x--) rim.push((ny-1)*nx+x)
  for (let y=ny-2; y>=0; y--) rim.push(y*nx)
  const coords = [], indices = []
  rim.forEach((index,i) => {
    const x = positions.getX(index), z = positions.getZ(index)
    coords.push(x,positions.getY(index),z,x,0,z)
    const a=2*i, b=(a+2)%(2*rim.length)
    indices.push(a,b,a+1,b,b+1,a+1)
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geometry.setIndex(indices)
  const material = new T.ShaderMaterial({
    side: T.DoubleSide, uniforms:{ span:{value:Math.max(d.width,d.depth)} },
    vertexShader:`
    varying vec3 v;
    void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`
    varying vec3 v;
    uniform float span;
    void main(){
      vec3 p=v/span;
      float u=p.x+p.z;
      float y=p.y+.002*sin(21.*u)+.0008*sin(58.*u);
      float band=sin(y*700.)*.035 + sin(y*1570.)*.022 + sin(y*3400.)*.016;
      float grain=fract(sin(dot(floor(vec2(u,p.y)*1900.),vec2(12.9898,78.233)))*43758.5453)*.06;
      float side=abs(normalize(cross(dFdx(v),dFdy(v))).x);
      vec3 rock=mix(vec3(.36,.30,.23),vec3(.68,.57,.42),smoothstep(-.044,.02,p.y));
      gl_FragColor=vec4((rock+band+grain)*(1.-.22*side),1.);
    }`
  })
  return new T.Mesh(geometry,material)
}

export function makeTerrain(d) {
  const { width, depth, nx, ny, min, max } = d
  const span = Math.max(width,depth)
  const grid = new T.PlaneGeometry(width,depth,nx-1,ny-1).rotateX(-Math.PI/2)
  const points = grid.attributes.position
  const smooth = relief(d)
  const triangles = []
  for (let i=0; i<smooth.length; i++) {
    const h = Number.isFinite(smooth[i]) ? smooth[i] : min
    points.setY(i, d.coastal ? Math.max(0,h) : h)
  }
  for (let i=0; i<grid.index.count; i+=3) {
    const a=grid.index.array[i], b=grid.index.array[i+1], c=grid.index.array[i+2]
    if (Number.isFinite(d.values[a]+d.values[b]+d.values[c])) triangles.push(a,b,c)
  }
  grid.setIndex(triangles)
  grid.computeVertexNormals()
  const uniforms = {
    gain:{value:1}, low:{value:min}, high:{value:max}, opacity:{value:0},
    modern:{value:null}, blend:{value:0}, split:{value:-1}, fade:{value:0}, chart:{value:null}, contours:{value:false}, shade:{value:true},
    interval:{value:10**Math.round(Math.log10(Math.max(1,(max-min)/12)))},
    coastal:{value:!!d.coastal},enhanceInk:{value:false},
    tonePaper:{value:new T.Vector3()},toneInk:{value:new T.Vector3()},toneColour:{value:-1},dim:{value:1}
  }
  const mesh = new T.Mesh(grid,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment}))
  const rim = sides(d,points)
  const shadow = new T.Mesh(new T.PlaneGeometry(width+span*.4,depth+span*.4).rotateX(-Math.PI/2),
    new T.ShaderMaterial({
      transparent:true, depthWrite:false,
      uniforms:{size:{value:new T.Vector2(width/span,depth/span)},span:{value:span}},
      vertexShader:`varying vec2 p; uniform float span;
      void main(){p=position.xz/span;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform vec2 size;
      void main(){
        float dist=length(max(abs(p)-size*.5,0.));
        gl_FragColor=vec4(.15,.16,.13,.21*exp(-dist*dist*240.)+.16*exp(-dist*dist*3600.));
      }`
    }))
  function update(settings) {
    const gain = settings.flat ? 0 : settings.gain
    mesh.scale.y = gain || 1e-8
    mesh.position.y = -min*gain
    uniforms.gain.value = settings.gain
    uniforms.shade.value = settings.shade
    uniforms.contours.value = settings.contours
    uniforms.opacity.value = settings.opacity
    uniforms.blend.value = settings.blend||0
    uniforms.split.value = settings.split??-1
    uniforms.fade.value = settings.fade||0
    rim.visible = !settings.flat
    const pos = rim.geometry.attributes.position
    for (let i=0; i<pos.count; i+=2) {
      pos.setY(i,(rim.geometry.userData.original[i*3+1]-min)*gain)
      pos.setY(i+1,-span*.036)
    }
    pos.needsUpdate = true
    rim.geometry.computeBoundingSphere()
    shadow.position.set(span*.009, settings.flat ? -1 : -span*.044,span*.012)
  }
  rim.geometry.userData.original = rim.geometry.attributes.position.array.slice()
  function setImage(canvas,anisotropy,layer='chart') {
    uniforms[layer].value?.dispose()
    const texture = canvas ? new T.CanvasTexture(canvas) : null
    if (texture) texture.anisotropy = anisotropy
    uniforms[layer].value = texture
  }
  return { mesh, rim, shadow, setImage, update, interval:uniforms.interval.value }
}

// An orthographic pointer ray crosses only a few rows of the height field.
// Walk those cells front-to-back instead of testing every triangle per move.
export function hitGrid(mesh,d,ray) {
  const local=ray.clone().applyMatrix4(mesh.matrixWorld.clone().invert())
  const geom=mesh.geometry
  const p=geom.attributes.position
  if(!geom.boundingBox) geom.computeBoundingBox()
  const entry=local.intersectBox(geom.boundingBox,new T.Vector3())
  if(!entry) return
  const sx=(d.nx-1)/d.width, sy=(d.ny-1)/d.depth
  const x=(entry.x+d.width/2)*sx, y=(entry.z+d.depth/2)*sy
  const vx=local.direction.x*sx, vy=local.direction.z*sy
  const dx=Math.sign(vx),dy=Math.sign(vy)
  let i=T.MathUtils.clamp(Math.floor(x),0,d.nx-2), j=T.MathUtils.clamp(Math.floor(y),0,d.ny-2)
  let tx=vx?(i+(vx>0?1:0)-x)/vx:Infinity, ty=vy?(j+(vy>0?1:0)-y)/vy:Infinity
  const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), hit=new T.Vector3()
  function test(l,m,n) {
    if(!Number.isFinite(d.values[l]+d.values[m]+d.values[n])) return false
    return local.intersectTriangle(a.fromBufferAttribute(p,l),b.fromBufferAttribute(p,m),c.fromBufferAttribute(p,n),true,hit)
  }
  while(i>=0 && i<d.nx-1 && j>=0 && j<d.ny-1) {
    const k=j*d.nx+i
    if(test(k,k+d.nx,k+1) || test(k+d.nx,k+d.nx+1,k+1)) {
      return [T.MathUtils.clamp(hit.x/d.width+.5,0,1), T.MathUtils.clamp(hit.z/d.depth+.5,0,1)]
    }
    if(!dx && !dy) break
    if(tx<=ty){i+=dx;tx+=Math.abs(1/vx)}
    else {j+=dy;ty+=Math.abs(1/vy)}
  }
}
