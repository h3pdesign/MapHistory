// A canvas that writes what it draws into a list of numbers. TV/MapCanvas.swift reads the list and draws it.
// Keep the two in step. Only what the maps use is here.
const native=globalThis.native
const SIZE=65536,data=new Float64Array(SIZE)
let used=0,current=0,canvases=0
native.buffer(data)
let rounds=0
/** Grows with everything that is drawn. */
export const drawn=()=>rounds*SIZE+used
export function flush(){
  if(used){native.run(used);rounds++}
  used=0
}
function put(...numbers){
  if(used+numbers.length>SIZE)flush()
  for(let i=0;i<numbers.length;i++)data[used++]=numbers[i]
}

const names={white:'#ffffff',black:'#000000',transparent:'#00000000'},known=new Map()
// A colour as one number of red, green, blue and opacity.
function colour(text){
  let value=known.get(text)
  if(value!==undefined)return value
  let hex=names[text]||text
  if(hex[0]==='#'){
    if(hex.length<6)hex='#'+[...hex.slice(1)].map(c=>c+c).join('')
    value=parseInt(hex.slice(1).padEnd(8,'f'),16)
  }else{
    const [r,g,b,a=1]=hex.match(/[\d.]+(?:e-?\d+)?%?/g).map(v=>v.endsWith('%')?parseFloat(v)/100:+v)
    const whole=v=>Math.max(0,Math.min(255,Math.round(v)))
    value=((whole(r)*256+whole(g))*256+whole(b))*256+Math.round(a*255)
  }
  // A picture that glows makes new colours all the time.
  if(known.size>5000)known.clear()
  known.set(text,value)
  return value
}
const joins={miter:0,round:1,bevel:2},caps={butt:0,round:1,square:2},aligns={left:0,start:0,center:1,right:2,end:2}
const baselines={alphabetic:0,middle:1,top:2,hanging:2,bottom:3,ideographic:3}
const blends={'source-over':0,'destination-out':1,'multiply':2,'destination-over':3,'source-atop':4,'destination-in':5,'source-in':6,'lighter':7}

const fonts=new Map(),words=new Map()
function fontOf(text){
  let font=fonts.get(text)
  if(!font){
    const [,before,size,family]=text.match(/^(.*?)([\d.]+)px\s*(.*)$/),weight=before.match(/\d{3}/)
    font={id:fonts.size,wide:new Map()}
    native.font(font.id,parseFloat(size),weight?+weight[0]:before.includes('bold')?700:400,before.includes('italic'),/Georgia|Times|(^|[^-])serif/.test(family)&&!family.startsWith('system'))
    fonts.set(text,font)
  }
  return font
}
function wordOf(text){
  let id=words.get(text)
  if(id===undefined){words.set(text,id=words.size);native.word(id,text)}
  return id
}

// Paths with shapes of the map are drawn many times over in one picture, see fit() in src/shore.js. The app keeps them
// where they lie on the screen until the next picture.
let picture=0,marked=0
export function renew(){picture++;marked=0;put(24,0)}

// A path that keeps its commands. It can start from the notation of SVG.
export class Path{
  constructor(source){
    this.steps=[]
    if(source instanceof Path){this.steps=[...source.steps];this.shapes=source.shapes}
    else if(source)this.read(source)
  }
  moveTo(x,y){this.steps.push([4,x,y])}
  lineTo(x,y){this.steps.push([5,x,y])}
  closePath(){this.steps.push([6])}
  arc(x,y,r,from,to,back=false){this.steps.push([7,x,y,r,from,to,Number(back)])}
  rect(x,y,w,h){this.steps.push([8,x,y,w,h])}
  roundRect(x,y,w,h,r=0){this.steps.push([9,x,y,w,h,Array.isArray(r)?r[0]:r])}
  bezierCurveTo(a,b,c,d,x,y){this.steps.push([22,a,b,c,d,x,y])}
  quadraticCurveTo(a,b,x,y){this.steps.push([23,a,b,x,y])}
  follow(item,view,mode){this.steps.push([19,item,view,mode]);this.shapes=true}
  ellipse(x,y,rx,ry,turn,from,to,back=false){
    const n=24
    let sweep=to-from
    if(Math.abs(sweep)>2*Math.PI)sweep=2*Math.PI*Math.sign(sweep)
    if(back&&sweep>0)sweep-=2*Math.PI
    for(let i=0;i<=n;i++){
      const a=from+sweep*i/n,u=rx*Math.cos(a),v=ry*Math.sin(a)
      this.lineTo(x+u*Math.cos(turn)-v*Math.sin(turn),y+u*Math.sin(turn)+v*Math.cos(turn))
    }
  }
  read(source){
    // bent is the last control point, for a curve that goes on smoothly from the one before.
    let x=0,y=0,startX=0,startY=0,bent=null
    for(const [,letter,rest] of source.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)){
      const lower=letter.toLowerCase(),near=letter===lower,take={m:2,l:2,h:1,v:1,c:6,s:4,q:4,t:2,a:7,z:0}[lower]
      const n=lower==='a'?arcs(rest):(rest.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[]).map(Number)
      if(lower==='z'){this.closePath();x=startX;y=startY;continue}
      for(let i=0;i<n.length;i+=take){
        const v=n.slice(i,i+take),dx=near?x:0,dy=near?y:0
        let held=null
        if(lower==='h'){x=v[0]+dx;this.lineTo(x,y)}
        else if(lower==='v'){y=v[0]+dy;this.lineTo(x,y)}
        else{
          const toX=v[take-2]+dx,toY=v[take-1]+dy
          if(lower==='m'&&!i){this.moveTo(toX,toY);startX=toX;startY=toY}
          else if(lower==='m'||lower==='l')this.lineTo(toX,toY)
          else if(lower==='c'||lower==='s'){
            const own=lower==='c',at=own?[v[0]+dx,v[1]+dy]:bent?.cubic?[2*x-bent.x,2*y-bent.y]:[x,y],end=v.slice(own?2:0)
            this.bezierCurveTo(...at,end[0]+dx,end[1]+dy,toX,toY)
            held={x:end[0]+dx,y:end[1]+dy,cubic:true}
          }else if(lower==='q'||lower==='t'){
            const at=lower==='q'?[v[0]+dx,v[1]+dy]:bent&&!bent.cubic?[2*x-bent.x,2*y-bent.y]:[x,y]
            this.quadraticCurveTo(...at,toX,toY)
            held={x:at[0],y:at[1]}
          }
          else if(lower==='a')this.bow(x,y,v,toX,toY)
          else throw Error('Path command '+letter)
          x=toX;y=toY
        }
        bent=held
      }
    }
  }
  // An elliptical arc between two points, as the SVG standard describes it.
  bow(x1,y1,[rx,ry,turned,large,sweep],x2,y2){
    if(!rx||!ry)return this.lineTo(x2,y2)
    const phi=turned*Math.PI/180,cos=Math.cos(phi),sin=Math.sin(phi),hx=(x1-x2)/2,hy=(y1-y2)/2
    const x=cos*hx+sin*hy,y=cos*hy-sin*hx,grow=Math.sqrt(Math.max(1,(x/rx)**2+(y/ry)**2))
    rx*=grow;ry*=grow
    const k=(large===sweep?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*y*y-ry*ry*x*x)/(rx*rx*y*y+ry*ry*x*x)))
    const u=k*rx*y/ry,v=-k*ry*x/rx,from=Math.atan2((y-v)/ry,(x-u)/rx)
    let way=Math.atan2((-y-v)/ry,(-x-u)/rx)-from
    if(sweep&&way<0)way+=2*Math.PI
    if(!sweep&&way>0)way-=2*Math.PI
    this.ellipse(cos*u-sin*v+(x1+x2)/2,sin*u+cos*v+(y1+y2)/2,rx,ry,phi,from,from+way)
  }
}
// The two flags of an arc may stand without a space, such as "0 01.5 2".
const arcs=text=>[...text.matchAll(/\s*,?\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([-\d.]+)[\s,]+([01])[\s,]*([01])[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))/g)].flatMap(m=>m.slice(1).map(Number))

class Gradient{
  // op is the number of the command, line where the gradient lies.
  constructor(op,...line){this.op=op;this.line=line;this.stops=[]}
  addColorStop(at,text){this.stops.push(at,colour(text))}
}
const fresh=()=>({fillStyle:'#000000',strokeStyle:'#000000',globalAlpha:1,lineWidth:1,lineJoin:'miter',lineCap:'butt',font:'10px sans-serif',textAlign:'left',
  textBaseline:'alphabetic',letterSpacing:'0px',globalCompositeOperation:'source-over',shadowColor:'transparent',shadowBlur:0,shadowOffsetY:0,dash:[],matrix:[1,0,0,1,0,0]})
let shapes=0
const freed=new WeakMap()

class Context{
  constructor(canvas){this.canvas=canvas;this.kept=[];Object.assign(this,fresh())}
  // As in a browser, a colour that is missing leaves the one before.
  get fillStyle(){return this.ink} set fillStyle(v){if(v!==undefined)this.ink=v}
  get strokeStyle(){return this.pen} set strokeStyle(v){if(v!==undefined)this.pen=v}
  use(){this.canvas.marks++;if(current!==this.canvas.id){current=this.canvas.id;put(0,current)}}
  reset(){this.kept=[];this.seen=null;Object.assign(this,fresh())}
  save(){this.use();this.kept.push(Object.fromEntries(Object.keys(fresh()).map(k=>[k,this[k]])));put(11)}
  restore(){if(this.kept.length){this.use();Object.assign(this,this.kept.pop());put(12)}}
  setLineDash(list){this.dash=list}
  getLineDash(){return this.dash}
  getTransform(){const [a,b,c,d,e,f]=this.matrix;return {a,b,c,d,e,f}}
  setTransform(a,b,c,d,e,f){this.matrix=typeof a==='object'?[a.a,a.b,a.c,a.d,a.e,a.f]:[a,b,c,d,e,f];this.use();put(10,...this.matrix)}
  // As in a browser, a turn by something that is not a number does nothing.
  transform(a,b,c,d,e,f){if((a+b+c+d+e+f)*0!==0)return;const [p,q,r,s,t,u]=this.matrix;this.setTransform(p*a+r*b,q*a+s*b,p*c+r*d,q*c+s*d,p*e+r*f+t,q*e+s*f+u)}
  translate(x,y){this.transform(1,0,0,1,x,y)}
  scale(x,y){this.transform(x,0,0,y,0,0)}
  rotate(a){this.transform(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0)}
  beginPath(){this.use();put(3)}
  // As in a browser, a point that is not a number is left out.
  moveTo(x,y){if(x*y*0===0){this.use();put(4,x,y)}}
  lineTo(x,y){if(x*y*0===0){this.use();put(5,x,y)}}
  closePath(){this.use();put(6)}
  arc(x,y,r,from,to,back=false){this.use();put(7,x,y,r,from,to,Number(back))}
  rect(x,y,w,h){this.use();put(8,x,y,w,h)}
  roundRect(x,y,w,h,r=0){this.use();put(9,x,y,w,h,Array.isArray(r)?r[0]:r)}
  bezierCurveTo(a,b,c,d,x,y){this.use();put(22,a,b,c,d,x,y)}
  quadraticCurveTo(a,b,x,y){this.use();put(23,a,b,x,y)}
  ellipse(...all){const path=new Path();path.ellipse(...all);this.follows(path)}
  follows(path){
    this.use()
    if(path.shapes&&path.picture===picture&&path.long===path.steps.length)return put(25,path.mark)
    for(const step of path.steps)if(step[0]===19)this.follow(step[1],step[2],step[3]);else put(...step)
    if(path.shapes){path.picture=picture;path.long=path.steps.length;put(24,path.mark=++marked)}
  }
  clip(path,rule){
    this.use()
    if(path instanceof Path){put(3);this.follows(path)}else rule=path
    put(13,Number(rule==='evenodd'))
  }
  fill(path,rule){
    this.use()
    if(path instanceof Path){put(3);this.follows(path)}else rule=path
    const even=Number(rule==='evenodd'),blend=blends[this.globalCompositeOperation]??0,style=this.fillStyle
    if(style instanceof Gradient)put(style.op,...style.line,style.stops.length/2,...style.stops,this.globalAlpha,even,blend)
    else put(14,colour(style),this.globalAlpha,even,blend)
  }
  stroke(path){
    this.use()
    if(path instanceof Path){put(3);this.follows(path)}
    const style=this.strokeStyle
    if(style instanceof Gradient){
      put(30,this.lineWidth,joins[this.lineJoin],caps[this.lineCap])
      return put(style.op,...style.line,style.stops.length/2,...style.stops,this.globalAlpha,0,blends[this.globalCompositeOperation]??0)
    }
    put(15,colour(this.strokeStyle),this.globalAlpha,this.lineWidth,joins[this.lineJoin],caps[this.lineCap],blends[this.globalCompositeOperation]??0,this.dash.length,...this.dash)
  }
  // With a gradient, and for strokeRect, the rectangle takes the place of the path.
  fillRect(x,y,w,h){
    if(this.fillStyle instanceof Gradient){this.beginPath();this.rect(x,y,w,h);return this.fill()}
    this.use();put(21,x,y,w,h,colour(this.fillStyle),this.globalAlpha,blends[this.globalCompositeOperation]??0)
  }
  strokeRect(x,y,w,h){this.beginPath();this.rect(x,y,w,h);this.stroke()}
  clearRect(x,y,w,h){this.use();put(2,x,y,w,h)}
  createLinearGradient(...line){return new Gradient(20,...line)}
  createRadialGradient(...line){return new Gradient(28,...line)}
  createConicGradient(...line){return new Gradient(29,...line)}
  measureText(text){
    const {id,wide}=fontOf(this.font),spacing=parseFloat(this.letterSpacing)||0,key=spacing?spacing+'|'+text:text
    let width=wide.get(key)
    if(width===undefined)wide.set(key,width=native.measure(id,spacing,String(text)))
    return {width}
  }
  write(text,x,y,ink,width){
    this.use()
    put(16,wordOf(String(text)),fontOf(this.font).id,x,y,aligns[this.textAlign],baselines[this.textBaseline],parseFloat(this.letterSpacing)||0,colour(ink),this.globalAlpha,width,joins[this.lineJoin])
  }
  // Text wider than most is squeezed, as in a browser.
  fillText(text,x,y,most){
    const wide=most?this.measureText(text).width:0
    if(wide<=most||!wide)return this.write(text,x,y,this.fillStyle,0)
    this.save();this.translate(x,y);this.scale(most/wide,1);this.write(text,0,0,this.fillStyle,0);this.restore()
  }
  strokeText(text,x,y){this.write(text,x,y,this.strokeStyle,this.lineWidth)}
  drawImage(image,...at){
    const from=image.canvas||image
    if(at.length<4)at=[at[0],at[1],from.width,from.height]
    if(at.length<8)at=[0,0,from.width,from.height,...at]
    this.use()
    // Only pictures cast shadows.
    if(this.shadowColor!=='transparent')put(27,this.shadowBlur,this.shadowOffsetY,colour(this.shadowColor))
    put(17,from.id,...at,this.globalAlpha,blends[this.globalCompositeOperation]??0)
  }
  getImageData(x,y,w,h){flush();return {width:w,height:h,data:native.pixels(this.canvas.id,x,y,w,h)}}
  // For src/tv/fit.js. TV/MapFit.swift does the work.
  // Paints all that this canvas gets from now on with hard edges.
  hard(){this.use();put(26)}
  // Closes the gaps between the lands on this canvas and the fine coast, and ends them there. isles may be missing.
  close({cover,colours,land,gap,isles},wide,foreign){flush();native.close(this.canvas.id,...[cover,colours,land,gap].map(c=>c.canvas.id),isles?isles.canvas.id:0,wide,foreign)}
  // Clears the lines along the rough coast, as far as they reach. Then ends them at the fine coast.
  trim(far){flush();native.trim(this.canvas.id,far)}
  // Adds a line (0), a line that may leave out points (1) or a ring (2) of a shape to the path. The app places its
  // points on the screen, which takes far less time there than here.
  follow(item,view,mode){
    if(item.shape===undefined){
      item.shape=++shapes
      freed.set(item,native.shape(item.shape,item.points,...item.centre))
    }
    this.use()
    if(this.seen!==view){
      const {projection,globe,lon,lat,tilt=0,turned=0,w,h}=view,[x,y]=projection.translate()
      put(18,Number(globe),projection.scale(),x,y,lon,lat,tilt,turned,w,h)
      this.seen=view
    }
    put(19,item.shape,mode)
  }
}
export class Canvas{
  constructor(){this.id=++canvases;this.marks=0;this.wide=300;this.high=150;this.size()}
  size(){
    this.context?.reset()
    current=this.id
    put(0,this.id,1,this.wide,this.high)
  }
  get width(){return this.wide}
  set width(v){this.wide=Math.floor(v);this.size()}
  get height(){return this.high}
  set height(v){this.high=Math.floor(v);this.size()}
  getContext(){return this.context??=new Context(this)}
}
