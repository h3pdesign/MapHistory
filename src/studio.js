// A studio picture with a canvas in it, where the painting grows in the right perspective. The arm of the painter bends with
// the brush, and for the details the view goes into the canvas until it stands straight before us.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,f)=>a+(b-a)*f,ease=f=>f*f*(3-2*f)

/** The 3 x 3 matrix, row by row, that takes the unit square to four corners: top left, top right, bottom right, bottom left. */
export function toCorners([[x0,y0],[x1,y1],[x2,y2],[x3,y3]]){
  const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3,a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2,det=a*d-b*c
  const g=(dx*d-b*dy)/det,h=(a*dy-dx*c)/det
  return [x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1]
}
export function inverse([a,b,c,d,e,f,g,h,i]){
  const A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,det=a*A+b*B+c*C
  return [A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,C,b*g-a*h,a*e-b*d].map(v=>v/det)
}
const times=(m,n)=>m.map((_,i)=>m[i-i%3]*n[i%3]+m[i-i%3+1]*n[i%3+3]+m[i-i%3+2]*n[i%3+6])
export const applied=(m,x,y)=>{
  const w=m[6]*x+m[7]*y+m[8]
  return [(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]
}

const vertex=`attribute vec2 at;uniform mat3 place;uniform vec2 size,shoulder,elbow,tip,move;uniform float width;varying vec2 uv;
vec2 near(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return vec2(t,distance(p,a+d*t));}
void main(){
  uv=at;vec2 p=at*size;
  if(width>0.){
    vec2 u=near(p,shoulder,elbow),v=near(p,elbow,tip);float a=distance(shoulder,elbow),b=distance(elbow,tip);
    float along=u.y<v.y?u.x*a/(a+b):(a+v.x*b)/(a+b),off=min(u.y,v.y)/width;
    p+=move*smoothstep(0.,1.,along)*exp(-off*off);
  }
  vec3 q=place*vec3(p,1.);gl_Position=vec4(q.xy,0.,q.z);
}`
const fragment=`precision mediump float;varying vec2 uv;uniform sampler2D picture,front;uniform vec3 tone;uniform vec2 fall;uniform float alpha,masked;
void main(){vec3 c=texture2D(picture,uv).rgb*tone*mix(fall.x,fall.y,uv.x);float a=alpha*(masked>0.?texture2D(front,uv).r:1.);gl_FragColor=vec4(c*a,a);}`

/** images: room, the studio, and front, white where something stands before the canvas. */
export function createStudio(scene,images,painting){
  const [sw,sh]=scene.size,{arm}=scene,fromRoom=inverse(toCorners(scene.quad)),onRoom=toCorners(scene.quad),unit=painting.W
  const glass=document.createElement('canvas'),gl=glass.getContext('webgl',{premultipliedAlpha:true,antialias:true})
  if(!gl)throw Error('WebGL')
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader)
  }
  gl.linkProgram(program);gl.useProgram(program)
  const at=Object.fromEntries(['place','size','shoulder','elbow','tip','move','width','picture','front','tone','fall','alpha','masked'].map(n=>[n,gl.getUniformLocation(program,n)]))
  const cells=56,points=[]
  for(let y=0;y<cells;y++)for(let x=0;x<cells;x++)for(const [a,b] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])points.push((x+a)/cells,(y+b)/cells)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
  const corner=gl.getAttribLocation(program,'at')
  gl.enableVertexAttribArray(corner);gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  function texture(slot,source){
    gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    for(const [name,value] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,name,value)
    if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source)
  }
  texture(0,images.room);texture(1,images.front);texture(2)
  if(arm)for(const [i,n] of ['shoulder','elbow','tip'].entries())gl.uniform2f(at[n],...arm.points[i])
  // From afar the painting goes to the graphics card in the size in which it is seen, so that it does not flicker.
  const little=document.createElement('canvas'),l=little.getContext('2d')

  const isRoom=view=>typeof view==='string'
  // The corners of the painting on the stage for a view: 'room' and 'easel' are given by the scene, others are the middle
  // and width of a cut, as shares of the painting.
  function aim(view,w,h){
    if(isRoom(view)){
      const [cx,cy,wide]=scene[view],scale=Math.max(Math.min(w,h*1.02)/wide,w/sw,h/sh)
      const left=clamp(cx-w/scale/2,0,sw-w/scale),top=clamp(cy-h/scale/2,0,sh-h/scale)
      return scene.quad.map(([x,y])=>[(x-left)*scale,(y-top)*scale])
    }
    const [cx,cy,wide]=view,W=Math.min(w,h*1.35)/wide,H=W*painting.H/painting.W
    const left=W<w?(w-W)/2:clamp(w/2-cx*W,w-W,0),top=H<h?(h-H)/2:clamp(h/2-cy*H,h-H,0)
    return [[left,top],[left+W,top],[left+W,top+H],[left,top+H]]
  }
  const length=([a,b,c,d])=>(Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(b[0]-c[0],b[1]-c[1])+Math.hypot(c[0]-d[0],c[1]-d[1]))/3
  let now=null,before=null,move=[0,0],spot=null,seen=0
  /** Call it when another view begins, so that the way there starts from the present one. */
  const leave=()=>{before=now&&{...now}}
  /** view: where the view goes, f: how far it is on the way. tip: where the brush is. Returns whether all is at rest. */
  function draw(ctx,w,h,ratio,view,f,tip,time,still){
    const goal=aim(view,w,h),deep=isRoom(view)?0:1
    let corners=goal,close=deep
    if(before&&f<1){
      const r=length(goal)/length(before.corners),g=Math.abs(r-1)<.01?f:(r**f-1)/(r-1)
      corners=goal.map((p,i)=>p.map((v,j)=>mix(before.corners[i][j],v,g)));close=mix(before.close,deep,f)
    }
    now={corners,close}
    ctx.fillStyle='#171310';ctx.fillRect(0,0,w,h)
    if(close===1){
      ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=30*ratio;ctx.shadowOffsetY=8*ratio
      ctx.fillRect(corners[0][0],corners[0][1],corners[1][0]-corners[0][0],corners[3][1]-corners[0][1]);ctx.restore()
    }
    const W=Math.round(w*ratio),H=Math.round(h*ratio)
    if(glass.width!==W||glass.height!==H){glass.width=W;glass.height=H}
    gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
    const onStage=toCorners(corners),screen=[2/w,0,-1,0,-2/h,1,0,0,1]
    // The arm follows the brush as far as it reaches.
    let rest=true
    if(arm){
      const [tx,ty]=arm.points[2]
      let want=[0,0]
      if(tip){
        const [x,y]=applied(onRoom,tip.x,tip.y),d=Math.hypot(x-tx,y-ty)||1,k=Math.min(1,arm.reach/d),swing=still?0:Math.sin(time/60)*arm.reach*.05
        want=[(x-tx)*k+Math.cos(tip.turn)*swing,(y-ty)*k+Math.sin(tip.turn)*swing]
      }
      const follow=still?1:tip?.2:.05
      move=move.map((v,i)=>mix(v,want[i],follow))
      rest=!!tip||Math.hypot(...move)<.4
    }
    const paint=(slot,size,place,{tone=[1,1,1],fall=[1,1],alpha=1,masked=0,bend=false})=>{
      gl.uniform1i(at.picture,slot);gl.uniform1i(at.front,1);gl.uniform2f(at.size,...size)
      const m=times(screen,place)
      gl.uniformMatrix3fv(at.place,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]])
      gl.uniform2f(at.move,...move);gl.uniform1f(at.width,bend&&arm?arm.width:0)
      gl.uniform3f(at.tone,...tone);gl.uniform2f(at.fall,...fall);gl.uniform1f(at.alpha,alpha);gl.uniform1f(at.masked,masked)
      gl.drawArrays(gl.TRIANGLES,0,points.length/2)
    }
    const roomThere=clamp((.62-close)/.4),room=times(onStage,fromRoom)
    if(roomThere)paint(0,[sw,sh],room,{alpha:roomThere,bend:true})
    const wide=Math.min(unit,Math.ceil(length(corners)*ratio*1.3)),source=wide<unit*.7?little:painting.canvas
    if(source===little){
      // In steps, because a new size costs time.
      const step=Math.min(unit,Math.ceil(wide/96)*96)
      if(little.width!==step){little.width=step;little.height=Math.round(step*painting.H/painting.W);l.imageSmoothingQuality='high'}
      l.drawImage(painting.canvas,0,0,little.width,little.height)
    }
    gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source)
    const dim=v=>mix(v,1,close)
    paint(2,[1,1],onStage,{tone:(scene.tone||[1,1,1]).map(dim),fall:(scene.fall||[1,1]).map(dim)})
    if(roomThere&&images.front)paint(0,[sw,sh],room,{alpha:roomThere,masked:1,bend:true})
    ctx.drawImage(glass,0,0,w,h)
    // From close by there is only the brush.
    const shown=(tip?1:0)*clamp(close*2-1)
    seen=still?shown:clamp(seen+(shown>seen?.08:-.06),0,Math.max(shown,seen))
    if(tip){
      const [x,y]=applied(onStage,tip.x,tip.y),size=length(corners)*tip.r,swing=still?0:Math.sin(time/55)*Math.min(12,size*1.2)
      const next=[x+Math.cos(tip.turn)*swing,y+Math.sin(tip.turn)*swing]
      spot=!spot||still||f<1?next:spot.map((v,i)=>mix(v,next[i],.35))
      brush(ctx,spot,clamp(size*1.6,2.4,Math.min(w,h)*.03),Math.min(w,h),seen)
    }
    return rest
  }
  function brush(ctx,[x,y],thick,room,alpha){
    if(alpha<=.01)return
    if(scene.chalk)return stick(ctx,x,y,Math.max(thick,room*.014),room*.2,alpha)
    const [ux,uy]=scene.handle||[.55,.835],long=room*.62,hair=thick*3.1,ferrule=hair+thick*3.4,at=d=>[x+ux*d,y+uy*d]
    const piece=(a,b,from,to,colour)=>{
      const [ax,ay]=at(a),[bx,by]=at(b)
      ctx.beginPath();ctx.moveTo(ax-uy*from,ay+ux*from);ctx.lineTo(bx-uy*to,by+ux*to);ctx.lineTo(bx+uy*to,by-ux*to);ctx.lineTo(ax+uy*from,ay-ux*from);ctx.closePath()
      const [mx,my]=at((a+b)/2),shine=ctx.createLinearGradient(mx-uy*from,my+ux*from,mx+uy*from,my-ux*from)
      colour.forEach((c,i)=>shine.addColorStop(i/(colour.length-1),c))
      ctx.fillStyle=shine;ctx.fill()
    }
    ctx.save();ctx.globalAlpha=alpha
    ctx.shadowColor='#0009';ctx.shadowBlur=thick*2.5;ctx.shadowOffsetX=thick*1.6;ctx.shadowOffsetY=thick*1.3
    piece(ferrule,long,thick*.62,thick*.34,['#4a2a15','#a9703f','#7a4a26','#3a2010'])
    ctx.shadowColor='transparent'
    piece(hair,ferrule,thick*.56,thick*.64,['#6d6146','#e4d9b8','#a89a75','#5a4f38'])
    const [bx,by]=at(hair*1.05),[cx,cy]=at(hair*.55),s=thick*.56,b=thick*.72
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.quadraticCurveTo(cx-uy*b,cy+ux*b,bx-uy*s,by+ux*s);ctx.lineTo(bx+uy*s,by-ux*s);ctx.quadraticCurveTo(cx+uy*b,cy-ux*b,x,y)
    ctx.fillStyle='#33241a';ctx.fill()
    ctx.restore()
  }
  // Pastel is drawn with a stick of chalk.
  function stick(ctx,x,y,thick,long,alpha){
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(-.58)
    ctx.shadowColor='#0009';ctx.shadowBlur=thick*2;ctx.shadowOffsetX=ctx.shadowOffsetY=thick
    const shine=ctx.createLinearGradient(-thick,0,thick,0);['#8b5a48','#d9a48c','#b07a64','#6f4638'].forEach((c,i)=>shine.addColorStop(i/3,c))
    ctx.fillStyle=shine
    ctx.beginPath();ctx.moveTo(-thick*.5,0);ctx.lineTo(thick*.6,-thick*.3);ctx.lineTo(thick,thick*.8);ctx.lineTo(thick,long);ctx.lineTo(-thick,long);ctx.lineTo(-thick,thick*.6);ctx.closePath();ctx.fill()
    ctx.restore()
  }
  return {draw,leave,end:()=>gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
