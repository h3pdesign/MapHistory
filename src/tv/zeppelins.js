// The flyovers of the airships, src/zeppelins/scene.js, for the Apple TV app. src/tv/writer.js takes the place of the renderer. The app
// has the relief of the Earth already, see TV/GlobeRelief.swift, and TV/Zeppelin.metal draws it as src/zeppelins/ground.js does.
import * as T from 'three'
import {createScene} from '../zeppelins/scene.js'
import {RISE,tilesFor} from '../zeppelins/ground.js'
import {place} from '../zeppelins/flight.js'
import {buildAirship} from '../airships.js'
import {flush} from './canvas.js'
import {browserOf,kinds,nextPicture,writer} from './writer.js'

const native=globalThis.native,SLOTS=14
/** Light from above and below, as the scene has it. */
const lights=(scene,out,at)=>{
  const [lamp,fill]=['isDirectionalLight','isHemisphereLight'].map(kind=>scene.children.find(o=>o[kind]))
  for(const [k,colour] of [lamp.color,fill.color,fill.groundColor].entries()){colour.toArray(out,at+4*k);for(let i=0;i<3;i++)out[at+4*k+i]*=(k?fill:lamp).intensity}
}
let relief
async function makeGround(renderer,redraw){
  const levels=await (await fetch('./earth/index.json')).json(),high=new Uint8Array(native.heights())
  for(const l of levels)l.tiles=new Set(l.tiles)
  /** Height of the drawn ground over the sea in kilometres, as src/zeppelins/ground.js has it. */
  function height(d){
    const [lon,lat]=place(d),x=(lon+180)*5-.5,y=Math.max(0,Math.min(898,(90-lat)*5-.5)),i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,h=(a,b)=>high[(j+b)*1800+(i+a+1800)%1800]
    return ((h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v)*.032*RISE
  }
  const value=v=>({value:v}),v3=()=>value(new T.Vector3()),uniforms={
    basis:value(new T.Matrix3()),wide:value(.1),eye:v3(),haze:value(400),sun:v3(),day:value(1),ship:value(new T.Vector4(0,0,1,0)),shipSize:value(new T.Vector2()),
    ice:value(0),cloudy:value(1),clouds:value(200),cloudHigh:value(5),sky:value(new T.Color()),near:value(new T.Color()),back:value(new T.Matrix4()),thin:value(0),dip:value(0)
  }
  const part=(kind,order,set)=>{
    const mesh=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms,...set}))
    mesh.userData.kind=kind;mesh.renderOrder=order
    return mesh
  }
  let last=''
  const ground={
    uniforms,height,busy:false,
    sky:part(kinds.SKY,-9,{depthTest:false,depthWrite:false}),mesh:part(kinds.EARTH,0,{}),veil:part(kinds.VEIL,2,{transparent:true,depthWrite:false,side:T.DoubleSide}),
    tiles(points){
      const names=tilesFor(levels,points,SLOTS),key=names.map(t=>t.name).join()
      if(key===last)return
      last=key
      native.tiles(JSON.stringify(names))
    },
    forget(){last=''},
    dispose(){}
  }
  return relief=ground
}
/** The numbers of the ground, the sky and the light, in the order of Earth in TV/Zeppelin.metal. */
const extra=new Float32Array(64)
function numbers(scene){
  const u=relief.uniforms,b=u.basis.value.elements,d=extra
  for(let i=0;i<3;i++)d.set([b[3*i],b[3*i+1],b[3*i+2],0],4*i)
  u.eye.value.toArray(d,12);d[15]=u.haze.value
  u.sun.value.toArray(d,16);d[19]=u.day.value
  u.ship.value.toArray(d,20)
  u.shipSize.value.toArray(d,24);d[26]=u.cloudy.value;d[27]=u.clouds.value
  u.sky.value.toArray(d,28);d[31]=u.cloudHigh.value
  u.near.value.toArray(d,32);d[35]=u.wide.value
  d[36]=u.thin.value;d[37]=u.dip.value;d[38]=u.ice.value
  lights(scene,d,40)
  return d
}

/** Joins meshes to one with a colour at every corner, as they lie in root. */
export function joined(meshes,root,rough=.7){
  const at=[],normal=[],colour=[],uv=[],index=[],own=new T.Matrix4(),turn=new T.Matrix3(),v=new T.Vector3(),back=root.matrixWorld.clone().invert()
  for(const {geometry:g,material:m,matrixWorld} of meshes){
    const p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,paint=m.vertexColors&&g.attributes.color,first=at.length/3
    own.multiplyMatrices(back,matrixWorld);turn.getNormalMatrix(own)
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(own);at.push(v.x,v.y,v.z)
      v.fromBufferAttribute(n,i).applyMatrix3(turn).normalize();normal.push(v.x,v.y,v.z)
      const {r,g:green,b}=m.color;colour.push(...paint?[r*paint.getX(i),green*paint.getY(i),b*paint.getZ(i)]:[r,green,b]);uv.push(t?t.getX(i):0,t?t.getY(i):0)
    }
    // A part that is mirrored turns its corners the other way round.
    const flip=own.determinant()<0,count=g.index?g.index.count:p.count,corner=i=>first+(g.index?g.index.getX(i):i)
    for(let i=0;i<count;i+=3)index.push(corner(i),corner(i+(flip?2:1)),corner(i+(flip?1:2)))
  }
  const g=new T.BufferGeometry(),set=(name,list,n)=>g.setAttribute(name,new T.Float32BufferAttribute(list,n))
  set('position',at,3);set('normal',normal,3);set('color',colour,3);set('uv',uv,2);g.setIndex(index)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:rough}))
  mesh.userData.kind=kinds.COAT
  return mesh
}
/** An airship in few pieces: the hull with its covering, everything that is fixed to it, and one for each propeller. */
function build(id,fine){
  const made=buildAirship(id,fine),group=new T.Group(),parts=[]
  made.group.updateMatrixWorld(true)
  const inside=(o,list=[])=>{if(o.isMesh)list.push(o);for(const c of o.children)if(!made.props.includes(c))inside(c,list);return list}
  const all=inside(made.group),hull=all.filter(o=>o.material.map),rest=all.filter(o=>!o.material.map)
  const skin=joined(hull,made.group,hull[0].material.roughness),canvas=hull[0].material.map.image,number=nextPicture()
  flush()
  native.print(number,canvas.canvas.id)
  canvas.width=0
  skin.material.map={id:number}
  parts.push(skin,joined(rest,made.group))
  const props=made.props.map(wheel=>{
    const mesh=joined(inside(wheel),wheel)
    mesh.position.copy(wheel.position)
    parts.push(mesh)
    return mesh
  })
  group.add(...parts)
  made.dispose()
  return {...made,group,props,dispose(){for(const m of parts)m.geometry.dispose();native.unprint(number)}}
}

/** Masts, sheds and the burnt frame stand in the light of the Earth too. */
function dress(mesh){
  const g=mesh.geometry
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));mesh.userData.kind=kinds.COAT
  return mesh
}

let scene=null,opening,still=false,german=false,data,frame=null
const browser=browserOf(()=>still),host=Object.assign(document.createElement('div'),{rooted:true,offsetParent:{}})
/** Opens the scene, or takes a new size or language. */
export async function zeppelins(text){
  const next=JSON.parse(text)
  still=next.still;german=next.german
  browser.take()
  if(host.clientWidth!==next.w||host.clientHeight!==next.h||devicePixelRatio!==next.ratio){
    Object.assign(host,{clientWidth:next.w,clientHeight:next.h})
    globalThis.devicePixelRatio=next.ratio
    browser.resize?.()
  }
  opening??=(async()=>{
    data=await (await fetch('./zeppelins/zeppelins.json')).json()
    const surface=writer(()=>numbers(frame)),draw=surface.render
    surface.render=(s,camera)=>{frame=s;draw(s,camera)}
    const made=await createScene(host,{language:()=>german?'de':'en',renderer:surface,makeGround,build,dress})
    made.setFlights(data.flights,f=>data.ships.find(s=>s.id===f.ship).g)
    scene=made
    scene.surface=surface
  })()
  await opening
  relief.forget()
  scene.redraw()
}
const flightOf=id=>data.flights.find(f=>f.id===id)
const acts={
  show:kept=>scene.setShow(kept),
  view:id=>scene.view(id?'route':'all',id?flightOf(id):null),
  play:([id,at,going])=>scene.play(flightOf(id),at,going),
  pause:off=>scene.pause(off??undefined),
  seek:share=>scene.playing&&scene.seek(share*scene.playing.p.total),
  skip:seconds=>scene.playing&&scene.seek(scene.playing.t+seconds*1000),
  /** To the next stop that has a text, or back to the one before. */
  stop(by){
    const p=scene.playing
    if(!p)return
    const list=p.p.captions,i=list.findLastIndex(c=>p.t>=c.start),to=by<0&&p.t-list[i].start>2500?i:i+by
    scene.seek(list[Math.max(0,Math.min(list.length-1,to))].start)
  },
  pace:x=>scene.pace(x),
  camera:name=>scene.camera(name),
  home:()=>scene.home(),
  redraw:()=>scene.redraw(),
  /** The relief is there now, so its tiles are asked for once more. */
  again:()=>{relief.forget();scene.redraw()}
}
export function zeppelinsAct(text){
  const [name,value]=JSON.parse(text)
  opening?.then(()=>{browser.take();acts[name](value)}).catch(error=>console.error(error))
}
function turn(dx,dy){
  if(scene.mode==='all'){
    const s=scene.state,k=.36*Math.min(1,scene.hand.zoom*1.1)*500/Math.max(300,host.clientHeight)
    s.lon-=dx*k/Math.max(.3,Math.cos(s.lat*Math.PI/180));s.lat=Math.max(-80,Math.min(85,s.lat+dy*k))
  }else{scene.hand.yaw+=dx*.006;scene.hand.pitch=Math.max(-1.5,Math.min(1.5,scene.hand.pitch+dy*.005))}
  // This also stops the globe from turning by itself.
  scene.zoom(1)
}
/** Moves the view and draws, if anything has changed. Says how far a flight has come. */
export function zeppelinsFrame(dx,dy,zoom){
  if(!scene)return null
  browser.take()
  if(dx||dy)turn(dx,dy)
  if(zoom)scene.zoom(Math.exp(zoom))
  const run=browser.wanted,before=scene.surface.drawn
  browser.wanted=null
  run?.(performance.now())
  if(scene.surface.drawn===before)return null
  flush()
  const p=scene.playing,said=p?p.p.captions.findLastIndex(c=>p.t>=c.start):-1
  return {labels:host.children[1].canvas.id,mode:scene.mode,flying:!!p,going:!!p?.going,share:p?p.t/p.p.total:0,way:p?p.p.along(p.t)/p.p.long:0,phase:p?String(said):'',name:[],camera:scene.cameraName}
}
/** Lets the app rest while its page is closed. */
export function zeppelinsRest(){if(scene?.playing)scene.pause(true)}
