// A ship of the register on her stand, for the Apple TV app. What src/shipStage.js builds with three.js for the page comes
// from here as plain numbers. TV/ShipStand.swift draws them with the shaders of that file, so keep the two in step.
import * as T from 'three'
import {modelKit,tint,METAL,PAINT,SIDE,WOOD} from '../modelKit.js'
import {voyageModel} from '../voyageModels.js'
import {linerModel} from '../linerModels.js'
import {buildPlane} from '../planeModel.js'
import {buildEarlyPlane} from '../earlyPlaneModel.js'
import {buildAirship} from '../airships.js'
import {frameOf} from '../airshipFrame.js'
import {buildLand} from '../land/build.js'
import {buildTrain} from '../trains/build.js'
import {motorOf} from '../motors.js'
import {buildAir} from '../airModel.js'
import {OAR} from '../oaredModel.js'
import {buildOrdnance,ordnanceForms} from '../land/ordnanceForms.js'
import {rocket,rover,spacecraft} from '../moon/craft.js'
import {craftScale} from '../compareData.js'
import {flush} from './canvas.js'

const native=globalThis.native,cars=import.meta.glob('../cars/models/*.js',{eager:true})
/** Position, normal, place in the picture, colour and kind of every corner, one after the other. */
function woven({position:p,normal:n,uv:t,aColour:c,aKind:k}){
  const out=new Float32Array(p.count*12)
  for(let i=0,o=0;i<p.count;i++,o+=12){
    for(let j=0;j<3;j++){out[o+j]=p.array[i*3+j];out[o+3+j]=n.array[i*3+j];out[o+8+j]=c.array[i*3+j]}
    out[o+6]=t.array[i*2];out[o+7]=t.array[i*2+1];out[o+11]=k.array[i]===OAR?WOOD:k.array[i]
  }
  return out
}
// The oldest Apple TV takes pictures of this size. A larger one would end the app, so rather leave the still picture on the page.
const LARGEST=8192
export function show(name,{canvas:{id,width,height}}){
  if(Math.max(width,height)>LARGEST)throw Error(`The picture ${name} is too large: ${width} by ${height}`)
  native.paint(name,id)
}
export const give=(name,{attributes,index})=>native.mesh(name,woven(attributes),Uint32Array.from(index.array))
export function plate(text,sub){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192
  const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1024,192);g.addColorStop(0,'#c9a24a');g.addColorStop(.45,'#efd58c');g.addColorStop(1,'#b98f38')
  c.fillStyle=g;c.fillRect(0,0,1024,192);c.strokeStyle='#6d4f16';c.lineWidth=5;c.strokeRect(14,14,996,164)
  c.fillStyle='#3a2908';c.textAlign='center';c.textBaseline='middle'
  let size=84;do c.font=`600 ${size}px Georgia,"Times New Roman",serif`;while(c.measureText(text).width>930&&(size-=4)>30)
  c.fillText(text,512,sub?80:98)
  if(sub){let s=36;do c.font=`500 ${s}px "Inter Variable",Inter,Arial,sans-serif`;while(c.measureText(sub).width>930&&(s-=2)>18);c.fillText(sub,512,145)}
  return canvas
}
/** The water of the stand: a fine sheet and the four sides below it. Lift says how far a corner takes part in the swell. */
function water(mid,long,wide,sea,L,open){
  const points=[],index=[],put=(x,y,z,n,lift)=>points.push(mid+x,y,z,...n,lift)/7-1
  const nx=144,nz=64,stride=nx+1
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=(i/nx-.5)*long,z=(j/nz-.5)*wide
    put(x,0,z,[0,1,0],Math.min(1,(long/2-Math.abs(x))/(L*.03),(wide/2-Math.abs(z))/(L*.03)))
    // Cells that lie wholly in an open hull stay out. open is half her breadth at the water at 33 places from stern to bow.
    const inside=open&&[0,1].every(a=>[0,1].every(b=>Math.abs((j+b)/nz-.5)*wide<(open[Math.round((mid+((i+a)/nx-.5)*long)/L*32+16)]||0)))
    if(i<nx&&j<nz&&!inside){const k=j*stride+i;index.push(k,k+stride,k+1,k+stride,k+stride+1,k+1)}
  }
  const a=long/2,b=wide/2,top=0,low=-sea
  for(const [p,q,n] of [[[-a,b],[a,b],[0,0,1]],[[a,-b],[-a,-b],[0,0,-1]],[[a,b],[a,-b],[1,0,0]],[[-a,-b],[-a,b],[-1,0,0]]]){
    const k=points.length/7
    put(p[0],low,p[1],n,0);put(q[0],low,q[1],n,0);put(q[0],top,q[1],n,0);put(p[0],top,p[1],n,0)
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  native.mesh('water',Float32Array.from(points),Uint32Array.from(index))
}
// How the skins of src/earlyPlaneModel.js look, in the shader that scripts/tv-sea.mjs makes for the stand. Their pattern repeats, so the shader draws it.
const LINEN=8,RIDGED=9,SHEETS=10,LETTERS=11,repeats=1000
export const LACQUER=18
const skin=m=>m.bumpMap?RIDGED:m.metalness>.5?SHEETS:LINEN
// What fires on a stand. The parts of a model that move lie one after the other at the end of its index, so that the app can draw each in its own place.
const inOrder=meshes=>[...meshes].sort((a,b)=>(a.userData.part??-1)-(b.userData.part??-1))
/** Muzzles and parts of landKit or src/planeModel.js in the places of the stand. ranges holds the part, the first index and how many there are. */
function battery({muzzles=[],parts=[],footed},{elements:e},grow,[x0,y0,z0],ranges){
  if(!muzzles.length)return {}
  const spot=([x,y,z])=>[0,1,2].map(k=>e[k]*x+e[4+k]*y+e[8+k]*z+e[12+k]-[x0,y0,z0][k]),way=([x,y,z])=>[0,1,2].map(k=>(e[k]*x+e[4+k]*y+e[8+k]*z)/grow)
  return {battery:{grow,footed:!!footed,origin:spot([0,0,0]),ranges,muzzles:muzzles.map(m=>({at:spot(m.at),way:way(m.way),cal:m.cal,kind:m.kind,arm:m.arm,part:m.part??null})),
    parts:parts.map(p=>({kind:p.kind,run:(p.run||0)*grow,r:(p.r||1)*grow,way:p.way?way(p.way):[1,0,0],at:p.at?spot(p.at):[0,0,0]}))}}
}
/** The guns of a ship built from plans that run in: the triangles of each gun come together at the end of the index. */
function broadside(guns,{attributes:{aHome:h},index}){
  if(!guns?.length)return {}
  if(!h)return {side:guns}
  const still=[],each=new Map()
  for(let i=0;i<index.count;i+=3){
    const v=index.array[i],home=[h.array[v*3],h.array[v*3+1],h.array[v*3+2]],key=home.join()
    if(!home[2])still.push(index.array[i],index.array[i+1],index.array[i+2])
    else{if(!each.has(key))each.set(key,{home,list:[]});each.get(key).list.push(index.array[i],index.array[i+1],index.array[i+2])}
  }
  let at=still.length
  index.array.set(still)
  const runs=[...each.values()].map(({home,list})=>{index.array.set(list,at);at+=list.length;return {home,from:at-list.length,count:list.length}})
  return {side:guns,runs,still:still.length}
}
/** How many units of the model make one metre, as small things stand enlarged, and its true length, width and height in metres, for the page that compares two models. */
function trueSize({group,box,tall}){
  const metre=group.scale.x
  return {metre,real:box&&!box.isEmpty?.()?[box.max.x-box.min.x,box.max.z-box.min.z,tall??box.max.y-box.min.y].map(v=>v/metre):undefined}
}
/** An aircraft of src/planeModel.js or src/earlyPlaneModel.js, or an airship of src/airships.js in one mesh. Its sheets of paint lie one below the other on a single picture. */
function aircraft(made){
  // What is seen through, such as the covering of an airship that shows her frame, comes last of all and is drawn as glass.
  const clear=m=>made.within&&m.transparent&&m.opacity<.5
  const sheets=[],rows=[],index=[],box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
  made.group.rotation.z=3*Math.PI/180
  made.group.updateMatrixWorld(true)
  made.group.traverse(({material})=>{const canvas=material&&!clear(material)&&material.map?.wrapS!==repeats&&material.map?.image;if(canvas&&!sheets.includes(canvas))sheets.push(canvas)})
  const paint=document.createElement('canvas'),tops=[],k=Math.min(1,LARGEST/sheets.reduce((sum,s)=>sum+s.height,0))
  paint.width=Math.max(8,...sheets.map(s=>s.width*k));paint.height=Math.max(8,sheets.reduce((sum,s)=>{tops.push(sum);return sum+s.height*k},0))
  const c=paint.getContext('2d'),all=[],ranges=[]
  sheets.forEach((s,i)=>c.drawImage(s,0,tops[i],s.width*k,s.height*k))
  // Propellers turn in the app, so each comes at the end with its axle.
  const AXLE=1000
  made.props?.forEach((wheel,i)=>wheel.traverse(part=>{if(part.isMesh)part.userData.part=AXLE+i}))
  made.group.traverse(part=>{if(part.isMesh){all.push(part);if(clear(part.material))part.userData.part=PANES}})
  inOrder(all).forEach(part=>{
    const of=part.userData.part??null,start=index.length
    const {geometry:g,material:m,matrixWorld:{elements:e}}=part,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,own=m.vertexColors&&g.attributes.color,pane=of===PANES,at=pane?-1:sheets.indexOf(m.map?.image),first=rows.length/12
    // Glass and bare metal shine as the metal of a ship does.
    const pattern=at<0&&!pane&&m.map,kind=pattern?skin(m):at>=0?m.transparent?LETTERS:SIDE:m.metalness>.5||m.transparent?METAL:PAINT,{r,g:green,b}=m.color,grow=Math.hypot(e[0],e[1],e[2])||1
    for(let i=0;i<p.count;i++){
      const [x,y,z,u,v,w]=[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)],place=[0,1,2].map(k=>e[k]*x+e[4+k]*y+e[8+k]*z+e[12+k])
      place.forEach((q,k)=>{box[k]=Math.min(box[k],q);box[3+k]=Math.max(box[3+k],q)})
      const over=pane?[m.opacity,0]:pattern?[t.getX(i),t.getY(i)]:at<0?[0,0]:[t.getX(i)*sheets[at].width*k/paint.width,1-(tops[at]+(1-t.getY(i))*sheets[at].height*k)/paint.height]
      rows.push(...place,...[0,1,2].map(k=>(e[k]*u+e[4+k]*v+e[8+k]*w)/grow),...over,...at>=0?[.3,.3,.3]:own?[r*own.getX(i),green*own.getY(i),b*own.getZ(i)]:[r,green,b],kind)
    }
    if(g.index)for(let i=0;i<g.index.count;i++)index.push(first+g.index.getX(i))
    else for(let i=0;i<p.count;i++)index.push(first+i)
    if(ranges.at(-1)?.[0]===of)ranges.at(-1)[2]+=index.length-start
    else ranges.push([of,start,index.length-start])
  })
  native.mesh('ship',Float32Array.from(rows),Uint32Array.from(index))
  flush()
  show('side',c)
  const turning=ranges.filter(([of])=>of>=AXLE&&of!==PANES).map(([of,from,count])=>{
    const wheel=made.props[of-AXLE],e=wheel.matrixWorld.elements,a=wheel.parent.matrixWorld.elements,long=Math.hypot(a[0],a[1],a[2])||1
    return {at:[e[12],e[13],e[14]],way:[a[0]/long,a[1]/long,a[2]/long],from,count}
  })
  const sized=trueSize(made),{length,span,belly}=made,opens=made.inside?true:undefined,arms=battery(made,made.group.matrixWorld,made.group.scale.x,[0,0,0],ranges.filter(([of])=>!(of>=AXLE)))
  if(turning.length)Object.assign(arms,{props:turning,parked:!!made.parked})
  if(made.within)Object.assign(arms,{fixed:ranges.filter(([of])=>!(of>=AXLE)).map(([,from,count])=>({from,count})),glass:ranges.filter(([of])=>of===PANES).map(([,from,count])=>({from,count}))[0]})
  made.dispose()
  return {length,span,belly,box,arms:{...arms,opens,...sized}}
}
/** An aircraft on a brass rod over a wooden foot, as src/planeStage.js sets it. */
/** An airship whose covering is seen through, with the frame, the cells of gas and the rooms below it. */
function opened(made){if(made.inside){made.inside.fit(frameOf);made.inside.open(true);made.within=true}return made}
function hangar({plane,early,airship,land,inside,title,sub}){
  const {length,span,belly,box,arms}=aircraft((inside?opened:made=>made)(land?buildAir(land,false):plane?buildPlane(plane,{sharp:.75}):early?buildEarlyPlane(early,{sharp:.75}):buildAirship(airship,!inside))),size=Math.max(span,length),floor=belly-size*.13,long=size*.34,deep=size*.19,high=size*.036,low=floor-high*1.31,kit=modelKit()
  kit.using({kind:WOOD,colour:tint('#4a2a18')},()=>{kit.box(0,floor-high,0,long,high,deep,{cut:high*.25});kit.box(0,low,0,long*1.07,high*.42,deep*1.13,{cut:high*.15})})
  kit.using({kind:METAL,colour:tint('#b98f38')},()=>{kit.spar([0,floor,0],[0,belly+.25,0],size*.0085,size*.0065,16);kit.spar([0,floor,0],[0,floor+size*.008,0],size*.028,size*.024,24)})
  give('stand',kit.made().mesh)
  const name=plate(title,sub)
  flush()
  show('plate',name)
  const tall=high*.72,broad=tall*1024/192
  return {...arms,length:size,beam:span,box,dry:true,air:true,from:-long/2,to:long/2,mid:0,long,wide:deep,sea:-floor,high:floor-low,lip:0,plate:[0,floor-high*.5,deep/2+.004*size,broad,tall]}
}
// The fine sheets of src/land/kit.js for cloth, leather, fur, mail, scales and tartan, told apart by their relief. All of them lie side by side
// on the picture 'cloth', each with a border of its own repeat, and the shader that scripts/tv-sea.mjs makes lays them over the colour.
export const reliefs=[.7,.5,1.4,2,2.2,.4],FINE=12
const CELL=256,EDGE=16
export function sheets(parts){
  const strip=document.createElement('canvas'),c=strip.getContext('2d'),laid=new Set
  strip.width=CELL*reliefs.length;strip.height=CELL
  for(const {material:m} of parts)if(m.bumpMap&&!laid.has(m.map.image)){
    const i=reliefs.indexOf(m.bumpScale),size=CELL-EDGE*2
    if(i<0)throw Error('Unknown sheet of a soldier')
    laid.add(m.map.image)
    c.save();c.beginPath();c.rect(i*CELL,0,CELL,CELL);c.clip()
    for(const x of [-1,0,1])for(const y of [-1,0,1])c.drawImage(m.map.image,i*CELL+EDGE+x*size,EDGE+y*size,size,size)
    c.restore()
  }
  if(!laid.size)return
  flush()
  show('cloth',c)
}
/** Trodden earth with a little grass, as src/planeStage.js has it. */
function earth(c,x,y,w,h,[soil,grass]=['#6d5b40','#5d6a38']){
  let s=11
  const roll=()=>(s=(s*16807)%2147483647)/2147483647
  c.fillStyle=soil;c.fillRect(x,y,w,h)
  for(let i=0;i<2600;i++){c.globalAlpha=.12+roll()*.35;c.fillStyle=i%3?i%2?'#2e2415':'#a8946d':grass;c.fillRect(x+roll()*(w-6),y+roll()*(h-8),1+roll()*4,1+roll()*(i%3?3:8))}
  c.globalAlpha=1
}
// What of a train or a car is drawn after all the rest, because one sees through it.
const PANES=1e6,AXLE=1000
/** How the rolling parts of a train go round: for each the distance after which it comes back to its place, and its places on the way, as the six numbers of a turn in the plane of the rails. */
function rolling(parts,meshes,world,[x0,y0]){
  const from=new T.Matrix4().makeTranslation(-x0,-y0,0),motions=[...new Set(meshes.map(m=>m.userData.part))].filter(i=>parts[i]?.kind==='motion')
  const at=(i,d)=>{const m=parts[i].base.clone().multiply(parts[i].pose(d));return from.clone().multiply(world).multiply(m)}
  const step=(i,d,rest)=>{const {elements:e}=at(i,d).multiply(rest);return [e[0],e[1],e[4],e[5],e[12],e[13]]}
  const rests=new Map(motions.map(i=>[i,at(i,0).invert()])),apart=(a,b)=>Math.max(...a.map((v,k)=>Math.abs(v-b[k])))
  // A wheel turns by its way along its rim. Rods come back with one of the wheels.
  const rounds=new Set()
  for(const i of motions){const [a,b]=step(i,.01,rests.get(i)),turn=Math.abs(Math.atan2(b,a));if(turn>1e-4)rounds.add(Math.round(2*Math.PI*.01/turn*1e4)/1e4)}
  const known=[...rounds].sort((a,b)=>a-b),same=(i,d)=>[.13,.41,.77].every(k=>apart(step(i,d*k,rests.get(i)),step(i,d*(k+1),rests.get(i)))<.02)
  return motions.flatMap(i=>{const round=known.find(d=>same(i,d));return round?[{part:i,round,places:Array.from({length:SHOWN},(_,k)=>step(i,round*k/SHOWN,rests.get(i)).map(v=>Math.round(v*1e5)/1e5)).flat()}]:[]})
}
const SHOWN=40
/** A rocket or a spacecraft of src/moon/craft.js in metres, as src/compareStage.js sets it up. */
function traveller(id){
  const name=id.slice(id.indexOf('-')+1),group=new T.Group(),box=new T.Box3()
  let tall
  if(id.startsWith('rocket-')){
    const r=rocket(name)
    r.flame.removeFromParent();r.group.scale.setScalar(r.height);group.add(r.group);tall=r.height
  }else{
    const m=[craftScale[name][0]].flat(),made=name.startsWith('rover-')?{group:rover(name.slice(6))}:spacecraft(name)
    // The two ships of an Apollo flight are not drawn at one scale.
    if(name==='apollo')for(const [part,mesh] of Object.entries(made.parts))if(!['descent','ascent'].includes(part))mesh.removeFromParent()
    made.group.scale.set(...m.length===3?m:[m[0],m[0],m[0]]);group.add(made.group)
  }
  const hidden=[]
  group.traverse(m=>{if(m.isMesh&&!m.visible||m.isSprite)hidden.push(m)})
  for(const m of hidden)m.removeFromParent()
  group.updateMatrixWorld(true);box.setFromObject(group,true)
  const {x,z}=box.getSize(new T.Vector3())
  // The nozzles of a rocket reach a little below its foot and do not count.
  return {group,box,tall,foot:box.clone(),length:x,span:Math.max(x,z),props:[],parts:[],earth:['#77736a','#6b675f'],dispose(){}}
}
const vehicle=(id,bare)=>bare&&Object.hasOwn(ordnanceForms,id)?buildOrdnance(id,{bare}):/^(rocket|craft)-/.test(id)?traveller(id):id.startsWith('rail-')?buildTrain(id,1,{bare}):id.startsWith('car-')?cars[`../cars/models/${id.slice(4)}.js`].build():buildLand(id)
/** A train, a car, a tank, a field gun or a unit of soldiers of src/land on a base with a floor of earth, as src/planeStage.js sets it. The middle of its floor is at 0. */
function ground({land,bare,title,sub}){
  const made=vehicle(land,bare),sized=trueSize(made),{min,max}=made.box,size=Math.max(made.span,made.length,max.y),x0=(made.foot.min.x+made.foot.max.x)/2,z0=(made.foot.min.z+made.foot.max.z)/2,y0=min.y
  const soil=size*.018,long=made.foot.max.x-made.foot.min.x+size*.12,deep=made.foot.max.z-made.foot.min.z+size*.12,high=size*(made.run?.034:.055),meshes=[]
  made.group.updateMatrixWorld(true)
  made.props.forEach((wheel,i)=>wheel.traverse(m=>{if(m.isMesh)m.userData.part=AXLE+i}))
  made.group.traverse(m=>{if(m.isMesh)meshes.push(m)})
  if(made.props.length||made.run)for(const m of meshes)if(m.material.opacity<.5)m.userData.part=PANES
  // Its camouflage repeats. Each paint lies on the picture as often as the model needs it, and the earth below them all.
  const W=1536,bands=new Map()
  sheets(meshes)
  for(const {material:{map,bumpMap},geometry} of meshes)if(map&&!bumpMap){
    const uv=geometry.attributes.uv,b=bands.get(map.image)||[Infinity,Infinity,-Infinity,-Infinity]
    for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);b[0]=Math.min(b[0],u);b[1]=Math.min(b[1],v);b[2]=Math.max(b[2],u);b[3]=Math.max(b[3],v)}
    bands.set(map.image,b)
  }
  let tall=0
  for(const [image,[u,v,U,V]] of bands){
    const left=Math.floor(u),low=Math.floor(v),across=Math.max(1,Math.ceil(U)-left),up=Math.max(1,Math.ceil(V)-low),side=Math.min(512,W/across)
    bands.set(image,{left,low,across,up,side,top:tall});tall+=side*up
  }
  const paint=document.createElement('canvas'),floor=384
  paint.width=W;paint.height=Math.ceil(tall)+floor
  const c=paint.getContext('2d')
  for(const [image,b] of bands)for(let i=0;i<b.across;i++)for(let j=0;j<b.up;j++)c.drawImage(image,i*b.side,b.top+j*b.side,b.side,b.side)
  earth(c,0,Math.ceil(tall),W,floor,made.earth)
  const {elements:e}=made.group.matrixWorld,grow=Math.hypot(e[0],e[1],e[2]),all=meshes.map(m=>m.geometry),turn=new T.Matrix3()
  // The four sides and the top of the slab come last.
  const rows=new Float32Array((all.reduce((sum,g)=>sum+g.attributes.position.count,0)+20)*12),index=new Uint32Array(all.reduce((sum,g)=>sum+(g.index||g.attributes.position).count,0)+30)
  let at=0,to=0
  const ranges=[]
  for(const {material:m,geometry:g,userData,matrixWorld} of inOrder(meshes)){
    const of=userData.part??null,start=to,{elements:w}=matrixWorld,{elements:r3}=turn.getNormalMatrix(matrixWorld),shorter=grow
    const p=g.attributes.position.array,n=g.attributes.normal.array,t=g.attributes.uv?.array,count=p.length/3,fine=m.bumpMap&&m.map.repeat.x,b=!fine&&m.map&&bands.get(m.map.image),first=at/12,own=m.vertexColors&&g.attributes.color,kind=fine?FINE+reliefs.indexOf(m.bumpScale):b?SIDE:m.metalness>.7||of===PANES?METAL:m.clearcoat>0?LACQUER:PAINT,{r,g:green,b:blue}=m.color
    for(let i=0;i<count;i++){
      // Panes tell in place of the picture how much of them is seen.
      let u=of===PANES?m.opacity:0,v=0
      if(b){u=(t[i*2]-b.left)*b.side/W;v=1-(b.top+(b.up-(t[i*2+1]-b.low))*b.side)/paint.height}
      else if(fine){u=t[i*2]*fine;v=t[i*2+1]*fine}
      const j=i*3
      for(let k=0;k<3;k++)rows[at+k]=w[k]*p[j]+w[4+k]*p[j+1]+w[8+k]*p[j+2]+w[12+k]
      rows[at++]-=x0;rows[at++]-=y0;rows[at++]-=z0
      for(let k=0;k<3;k++)rows[at++]=(r3[k]*n[j]+r3[3+k]*n[j+1]+r3[6+k]*n[j+2])*shorter
      rows[at++]=u;rows[at++]=v
      rows[at++]=b?.12:own?r*own.getX(i):r;rows[at++]=b?.12:own?green*own.getY(i):green;rows[at++]=b?.1:own?blue*own.getZ(i):blue
      rows[at++]=kind
    }
    if(g.index)for(const i of g.index.array)index[to++]=first+i
    else for(let i=0;i<count;i++)index[to++]=first+i
    if(ranges.at(-1)?.[0]===of)ranges.at(-1)[2]+=to-start
    else ranges.push([of,start,to-start])
  }
  const range=of=>{const r=ranges.find(r=>r[0]===of);return r&&{from:r[1],count:r[2]}}
  ranges.push([-1,to,30])
  // The slab of earth: its top and four sides.
  const a=long*.4825,b=(deep*.965-size*.012)/2,v=y=>1-(Math.ceil(tall)+4+y*(floor-8))/paint.height
  for(const [corners,normal,cut] of [[[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b]],[0,1,0],1],[[[-a,-soil,b],[a,-soil,b],[a,0,b],[-a,0,b]],[0,0,1],.05],[[[a,-soil,-b],[-a,-soil,-b],[-a,0,-b],[a,0,-b]],[0,0,-1],.05],
    [[[a,-soil,b],[a,-soil,-b],[a,0,-b],[a,0,b]],[1,0,0],.05],[[[-a,-soil,-b],[-a,-soil,b],[-a,0,b],[-a,0,-b]],[-1,0,0],.05]]){
    const first=at/12
    corners.forEach((q,i)=>{rows.set([...q,...normal,i===1||i===2?1:0,v(i<2?cut:0),.3,.25,.17,SIDE],at);at+=12})
    index.set([first,first+1,first+2,first,first+2,first+3],to);to+=6
  }
  const arms=battery(made,made.group.matrixWorld,grow,[x0,y0,z0],ranges)
  if(arms.battery){
    const engine=motorOf(land)
    if(engine?.tank)arms.battery.tankSpeed=engine.arms?.speed||700
  }
  if(made.props.length||made.run){
    const free=ranges.filter(([of])=>of===null||of<0||made.parts[of]&&made.parts[of].kind!=='motion').map(([,from,count])=>({from,count}))
    Object.assign(arms,{parked:true,glass:range(PANES),fixed:free,props:made.props.map((wheel,i)=>{const {elements:q}=wheel.matrixWorld,l=Math.hypot(q[0],q[1],q[2]);return {...range(AXLE+i),at:[q[12]-x0,q[13]-y0,q[14]-z0],way:[q[0]/l,q[1]/l,q[2]/l]}})})
    if(made.run){
      const moves=rolling(made.parts,meshes,made.group.matrixWorld,[x0,y0]),moving=new Set(moves.map(m=>m.part))
      arms.moves=moves.map(({part,...m})=>({...range(part),...m}));arms.pace=Math.min(9,motorOf(land).pace)
      for(const [of,from,count] of ranges)if(made.parts[of]?.kind==='motion'&&!moving.has(of))free.push({from,count})
    }
  }
  native.mesh('ship',rows,index)
  flush()
  show('side',c)
  const kit=modelKit()
  kit.using({kind:WOOD,colour:tint('#4a2a18')},()=>{kit.box(0,-soil-high,0,long,high,deep,{cut:high*.25});kit.box(0,-soil-high*1.31,0,long*1.07,high*.42,deep*1.13,{cut:high*.15})})
  give('stand',kit.made().mesh)
  const name=plate(title,sub),broad=Math.min(long*.62,high*.8*1024/192)
  flush()
  show('plate',name)
  made.dispose()
  return {...arms,...sized,length:size,beam:made.span,box:[min.x-x0,0,min.z-z0,max.x-x0,max.y-y0,max.z-z0],dry:true,land:true,from:-long/2,to:long/2,mid:0,long,wide:deep,sea:soil,high:high*1.31,lip:0,plate:[0,-soil-high*.5,deep/2+.004*size,broad,broad*192/1024]}
}
/** text holds {plane} of the bombing war, {early} for an aircraft before 1940, {airship}, {land} of a tank, gun or unit or, with air- before it, of an aircraft or airship of the register, {name} of a vessel of the expeditions, {size,form} of an ocean liner, or the measures of a ship of the battles, with title and sub of the plate. */
export function stand(text){
  const {title,sub,...given}=JSON.parse(text),make=document.createElement,made=[]
  document.createElement=tag=>{const e=make(tag);if(tag==='canvas')made.push(e);return e}
  try{
    if(given.plane||given.early||given.airship||given.land?.startsWith('air-'))return JSON.stringify(hangar({title,sub,...given}))
    if(given.land)return JSON.stringify(ground({title,sub,...given}))
    let ship=given
    if(given.name||given.form){
      const v=given.form?linerModel(given.size,given.form):voyageModel(given.name),p=v.mesh.attributes.position.array,box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
      for(let i=0;i<p.length;i++){box[i%3]=Math.min(box[i%3],p[i]);box[3+i%3]=Math.max(box[3+i%3],p[i])}
      const arms=broadside(v.guns,v.mesh)
      ship={arms,water:v.water,length:v.length,beam:v.beam,wide:v.wide||0,dry:!!v.dry,box}
      give('ship',v.mesh)
      if(v.lines){
        const {position:q,aColour:c}=v.lines.attributes,out=new Float32Array(q.count*6)
        for(let i=0;i<q.count;i++)for(let j=0;j<3;j++){out[i*6+j]=q.array[i*3+j];out[i*6+3+j]=c.array[i*3+j]}
        native.mesh('rope',out,null)
      }
      flush()
      show('side',v.side);show('cloth',v.cloth)
    }
    const {length:L,beam:B,box}=ship
    const from=Math.min(box[0],-L/2)-L*.07,to=Math.max(box[3],L/2)+L*.05,mid=(from+to)/2,long=to-from,wide=Math.max(B*1.75,L*.2,(ship.wide||0)*1.04),sea=L*.016,high=L*.062,lip=L*.012
    const kit=modelKit(),step=(l,w,y0,y1)=>kit.box(mid,y0,0,l,y1-y0,w,{cut:lip*.5})
    kit.using({kind:WOOD,colour:tint('#4a2817')},()=>{step(long+lip*3,wide+lip*3,-sea-high*.14,-sea);step(long+lip*1.6,wide+lip*1.6,-sea-high*.8,-sea-high*.14);step(long+lip*3.4,wide+lip*3.4,-sea-high,-sea-high*.8)})
    kit.using({kind:METAL,colour:tint('#b98f38')},()=>{for(const s of [1,-1]){kit.spar([mid-long/2-lip,-sea+lip*.05,s*(wide/2+lip*.8)],[mid+long/2+lip,-sea+lip*.05,s*(wide/2+lip*.8)],lip*.09);kit.spar([mid+s*(long/2+lip*.8),-sea+lip*.05,-wide/2-lip],[mid+s*(long/2+lip*.8),-sea+lip*.05,wide/2+lip],lip*.09)}})
    give('stand',kit.made().mesh)
    water(mid,long,wide,sea,L,ship.water)
    const name=plate(title,sub)
    flush()
    show('plate',name)
    const broad=Math.min(Math.min(long*.5,high*.54*1024/192),high*.54*1024/192),tall=broad*192/1024
    return JSON.stringify({...ship.arms,length:L,beam:B,box,dry:!!ship.dry,from,to,mid,long,wide,sea,high,lip,plate:[mid,-sea-high*.47,wide/2+lip*.8+.002*L,broad,tall]})
  }finally{
    document.createElement=make
    for(const e of made)e.width=0
    flush()
  }
}
