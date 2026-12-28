import {ink} from '../../labs/bench.js'
import {TAU} from './glass.js'

// Draws liquids in a round dish that is seen at a slant: mercury with the room mirrored in it, or water. The liquid is a field of
// N x N numbers over the square from -EDGE to EDGE, where the dish has the radius 1; it is wet where the number is above WET.
// Where there is no WebGL 2, as in the Apple TV app, the liquid is drawn from plain shapes instead.
export const N=256,EDGE=1.06,WET=.5,DOME=.9,SLANT=.68
const vertex=`#version 300 es
in vec2 a;out vec2 p;void main(){p=a*${EDGE};gl_Position=vec4(a.x,-a.y,0,1);}`
const fragment=`#version 300 es
precision highp float;precision highp sampler2D;
in vec2 p;out vec4 colour;uniform sampler2D field;uniform float water,acid;
const float n=${N}.;
// Smooth between the numbers of the field, so that no steps show in the mirror
float at(vec2 q){
  vec2 u=(q/${EDGE}*.5+.5)*n-.5,i=floor(u),f=u-i,g=1.-f;
  vec2 a=g*g*g/6.,b=2./3.-.5*f*f*(2.-f),c=2./3.-.5*g*g*(2.-g),d=f*f*f/6.,s=a+b,t=c+d,l=(i-.5+b/s)/n,h=(i+1.5+d/t)/n;
  return s.y*(s.x*texture(field,l).r+t.x*texture(field,vec2(h.x,l.y)).r)+t.y*(s.x*texture(field,vec2(l.x,h.y)).r+t.x*texture(field,h).r);
}
float pane(vec2 q,vec2 m,vec2 s,float soft){vec2 d=abs(q-m)-s;return (1.-smoothstep(-soft,soft,d.x))*(1.-smoothstep(-soft,soft,d.y));}
// The room above the dish: a tall window with bars, a long lamp, a dim ceiling
vec3 room(vec2 q){
  vec3 c=mix(vec3(.62,.68,.72),vec3(.13,.155,.18),smoothstep(-1.5,1.3,q.y+q.x*.35));
  float w=pane(q,vec2(-.62,-1.02),vec2(.56,.42),.035);
  w*=1.-.9*pane(q,vec2(-.62,-1.02),vec2(.022,.6),.014);w*=1.-.9*pane(q,vec2(-.62,-1.06),vec2(.7,.02),.014);
  c+=vec3(1.5,1.62,1.72)*w;
  c+=vec3(1.25,1.1,.88)*pane(q,vec2(.95,-.5),vec2(.09,.62),.05);
  c+=vec3(.42,.36,.28)*exp(-3.*length(q-vec2(.7,.7)));
  return c;
}
void main(){
  float e=${EDGE}*1.6/n,d=at(p),wide=max(fwidth(d),1e-4),inside=smoothstep(-wide,wide,d-${WET});
  float shade=.42*smoothstep(${(WET-.15).toFixed(2)},${(WET+.5).toFixed(2)},at(p+vec2(-.030,-.040)))*step(length(p),1.);
  vec3 toned=mix(vec3(1),vec3(1.,.72,.36),acid);
  if(inside<=0.){colour=vec4(vec3(0),shade*(1.-.75*water));return;}
  vec2 slope=vec2(at(p+vec2(e,0))-at(p-vec2(e,0)),at(p+vec2(0,e))-at(p-vec2(0,e)))/(2.*e);
  // The edge is round, the middle flat
  float s=clamp((d-${WET})/${DOME},0.,1.);
  float steep=.074*(1.-s)/sqrt(s*(2.-s)+.012)*.7+.0045;
  vec3 normal=normalize(vec3(-slope*steep*mix(1.,.55,water),1.)),view=vec3(0.,${Math.sqrt(1-SLANT*SLANT).toFixed(4)},${SLANT}),r=reflect(-view,normal);
  vec2 ceiling=p*.34+r.xy/max(r.z,.12)*.62;
  vec3 dish=mix(vec3(.80,.79,.75),vec3(.30,.31,.31),smoothstep(.1,-.7,r.z))*(1.-.25*r.x)*toned;
  vec3 seen=mix(dish,room(ceiling),smoothstep(.02,.24,r.z));
  if(water>.5){
    float mirror=.03+.97*pow(1.-max(dot(normal,view),0.),5.),rim=1.-s;
    vec3 c=seen*mirror*1.6+vec3(1.)*smoothstep(1.,1.7,seen.r)*.5;
    float cover=.10+.22*rim*rim;
    colour=vec4(c*inside+vec3(.13,.26,.31)*cover*inside,clamp(cover+mirror,0.,1.)*inside);return;
  }
  seen*=vec3(.80,.81,.83);seen=1.-exp(-1.55*seen);
  colour=vec4(seen*inside,mix(shade,1.,inside));
}`
function shader(){
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{premultipliedAlpha:true,antialias:false})
  if(!gl?.createShader)return null
  const program=gl.createProgram()
  for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(program,s)}
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){if(!gl.isContextLost())console.error(gl.getProgramInfoLog(program));return null}
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(program,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(program,'a'),2,gl.FLOAT,false,0,0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const [name,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,name,value)
  const water=gl.getUniformLocation(program,'water'),acid=gl.getUniformLocation(program,'acid')
  return {
    draw(field,wide,high,own){
      if(gl.isContextLost())return null
      if(canvas.width!==wide||canvas.height!==high){canvas.width=wide;canvas.height=high}
      gl.viewport(0,0,wide,high);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,N,N,0,gl.RED,gl.FLOAT,field)
      gl.uniform1f(water,own.water?1:0);gl.uniform1f(acid,own.acid||0)
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
      return canvas
    },
    end(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
  }
}

/** A dish on the table b. place(c,sheet) puts it into the sheet and draws it, liquid(c,at,field,own) what lies in it: own holds water, acid (0 to 1) and plain(c,grow), which adds the shapes of the liquid to a path where no WebGL is at hand. */
export function dish(b){
  const lens=shader()
  if(lens)b.onEnd(lens.end)
  return {
    place(c,{W},acid=0){
      const S=Math.min((W-36)/2/1.07,176/SLANT/1.07),x=W/2,y=201,oval=(r,dy=0)=>{c.beginPath();c.ellipse(x,y+dy,S*r,S*r*SLANT,0,0,TAU)}
      const shadow=c.createRadialGradient(0,0,S*.8,0,0,S*1.32);shadow.addColorStop(0,'#000000b0');shadow.addColorStop(1,'#00000000')
      c.save();c.translate(x+8,y+17);c.scale(1,SLANT);c.fillStyle=shadow;c.beginPath();c.arc(0,0,S*1.32,0,TAU);c.fill();c.restore()
      const rim=c.createLinearGradient(x-S,y-S*SLANT,x+S,y+S*SLANT);rim.addColorStop(0,'#fffefa');rim.addColorStop(.5,'#cfcdc6');rim.addColorStop(1,'#8f908c')
      c.fillStyle='#77797a';oval(1.07,7);c.fill();c.fillStyle=rim;oval(1.07);c.fill()
      const inner=c.createRadialGradient(0,0,S*.1,0,0,S);inner.addColorStop(0,'#eceae3');inner.addColorStop(.72,'#e0ded6');inner.addColorStop(.93,'#c3c2bb');inner.addColorStop(1,'#a5a5a0')
      c.save();c.translate(x,y);c.scale(1,SLANT);c.fillStyle=inner;c.beginPath();c.arc(0,0,S,0,TAU);c.fill()
      if(acid){c.globalAlpha=acid;const g=c.createRadialGradient(0,0,S*.1,0,0,S);g.addColorStop(0,'#f0a04a');g.addColorStop(.85,'#d97b1e');g.addColorStop(1,'#a85a12');c.fillStyle=g;c.beginPath();c.arc(0,0,S*.97,0,TAU);c.fill()}
      c.restore()
      return {S,x,y,to:(px,py)=>[x+px*S,y+py*S*SLANT]}
    },
    /** The mirror on canvases; scale is the number of pixels to a unit of the sheet. */
    liquid(c,{S,x,y},field,own,scale){
      const half=S*EDGE,seen=lens?.draw(field,Math.min(1600,Math.round(2*half*scale)),Math.min(1200,Math.round(2*half*SLANT*scale)),own)
      if(seen)return c.drawImage(seen,x-half,y-half*SLANT,2*half,2*half*SLANT)
      c.save();c.translate(x,y);c.scale(S,S*SLANT)
      for(const [grow,dx,dy,tone] of own.water?[[1,0,0,'#5f8f9c70'],[.8,0,0,'#cfe6ea60']]:[[1.05,.018,.03,'#00000050'],[1,0,0,'#59646a'],[.88,-.003,-.006,'#a5b0b5'],[.76,-.006,-.011,'#c9d2d5'],[.64,-.009,-.015,'#dfe6e8']]){
        c.save();c.translate(dx,dy);c.fillStyle=tone;c.beginPath();own.plain(c,grow);c.fill();c.restore()
      }
      c.restore()
    }
  }
}
/** Where a pointer is on a sheet that is 400 units high. */
export const spot=(canvas,e)=>{const box=canvas.getBoundingClientRect(),k=400/box.height;return [(e.clientX-box.left)*k,(e.clientY-box.top)*k]}
/** A rod of glass whose lower end stands at x, y. */
export function rod(c,x,y,color=ink.text){
  c.save();c.lineCap='round';c.strokeStyle='#00000030';c.lineWidth=9;c.beginPath();c.moveTo(x+3,y+4);c.lineTo(x+70,y-66);c.stroke()
  c.strokeStyle='#8fb0b8d0';c.lineWidth=9;c.beginPath();c.moveTo(x,y);c.lineTo(x+66,y-120);c.stroke()
  c.strokeStyle=color+'c0';c.lineWidth=2.4;c.beginPath();c.moveTo(x-1.5,y-2);c.lineTo(x+63,y-121);c.stroke();c.restore()
}
