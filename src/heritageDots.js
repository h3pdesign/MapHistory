// All sites as points on the graphics card, so that moving the map stays smooth with every one of them.
const vertex=`#version 300 es
in vec2 at;uniform vec2 centre,room;uniform float metre,size;
void main(){gl_Position=vec4((at-centre)/metre*2./room,0.,1.);gl_PointSize=size;}`
const fragment=`#version 300 es
precision highp float;uniform float size,strength;out vec4 colour;
void main(){
  float far=length(gl_PointCoord-.5)*size,edge=size*.5;
  float inside=1.-smoothstep(edge-1.,edge,far),rim=smoothstep(edge*.62-.5,edge*.62+.5,far)*step(5.,size);
  colour=vec4(mix(vec3(.05,.25,.24),vec3(1.,.99,.95),rim),1.)*inside*strength;
}`
/** strength and size of a dot in pixels for a view of so many metres per pixel */
export const look=metre=>{
  const near=Math.max(0,Math.min(1,Math.log(700/metre)/Math.log(700/25)))
  return {size:1.4+near*7.6,strength:.13+.82*Math.min(1,near*1.6)}
}
export function dotLayer(canvas,again){
  const gl=canvas.getContext('webgl2',{antialias:false,premultipliedAlpha:true})
  let set,count=0,held,ratio=1,W=1,H=1
  function prepare(){
    const program=gl.createProgram()
    for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,code)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
    }
    gl.bindAttribLocation(program,0,'at')
    gl.linkProgram(program)
    set={program,buffer:gl.createBuffer(),...Object.fromEntries(['centre','room','metre','size','strength'].map(n=>[n,gl.getUniformLocation(program,n)]))}
    if(held)upload()
  }
  function upload(){
    gl.bindBuffer(gl.ARRAY_BUFFER,set.buffer)
    gl.bufferData(gl.ARRAY_BUFFER,held,gl.STATIC_DRAW)
  }
  if(gl){
    prepare()
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();set=null})
    canvas.addEventListener('webglcontextrestored',()=>{prepare();again()})
  }
  const flat=gl?null:canvas.getContext('2d')
  return {
    size(w,h,r){W=w;H=h;ratio=r;canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)},
    points({x,y},chosen,[west,south]){
      count=chosen.length
      held=new Float32Array(count*2)
      for(let k=0;k<count;k++){held[k*2]=x[chosen[k]]-west;held[k*2+1]=y[chosen[k]]-south}
      if(set)upload()
    },
    draw(view,on,[west,south]){
      const {size,strength}=look(view.m)
      if(flat){
        // Without WebGL plain squares do.
        flat.setTransform(ratio,0,0,ratio,0,0)
        flat.clearRect(0,0,W,H)
        flat.globalAlpha=strength
        flat.fillStyle='#0d403d'
        for(let k=0;on&&k<count;k++){
          const a=W/2+(held[k*2]+west-view.x)/view.m,b=H/2-(held[k*2+1]+south-view.y)/view.m
          if(a>-9&&b>-9&&a<W+9&&b<H+9)flat.fillRect(a-size/2,b-size/2,size,size)
        }
        return
      }
      if(!set)return
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clearColor(0,0,0,0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if(!on||!count)return
      gl.useProgram(set.program)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
      gl.bindBuffer(gl.ARRAY_BUFFER,set.buffer)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
      gl.uniform2f(set.centre,view.x-west,view.y-south)
      gl.uniform2f(set.room,W,H)
      gl.uniform1f(set.metre,view.m)
      gl.uniform1f(set.size,size*ratio)
      gl.uniform1f(set.strength,strength)
      gl.drawArrays(gl.POINTS,0,count)
    }
  }
}
