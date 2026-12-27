import * as T from 'three'

// Where an airship is held: masts, sheds and the men with the ropes, in metres. The ship points to +x with her nose at x 0 and the ground
// lies at y 0. Each berth is one mesh with a colour at every corner, so that src/tv/zeppelins.js can hand it to the Apple TV app.
const V=T.Vector3,steel='#8f969c',dark='#4a4f55',rope='#cbbf9f',wall='#a8a59a',roof='#6d7276',inside='#25282b',cloth='#2b3a55',skin='#c79a78',wood='#7b6248'

/** Collects simple bodies in one geometry. */
function heap(){
  const at=[],normal=[],colour=[],tone=new T.Color()
  const add=(g,c)=>{
    const flat=g.index?g.toNonIndexed():g;tone.set(c)
    at.push(...flat.attributes.position.array);normal.push(...flat.attributes.normal.array)
    for(let i=0;i<flat.attributes.position.count;i++)colour.push(tone.r,tone.g,tone.b)
    g.dispose();flat.dispose()
  }
  const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c)
  const bar=(a,b,thick,c,sides=5)=>{
    const from=new V(...a),d=new V(...b).sub(from),long=d.length()
    add(new T.CylinderGeometry(thick,thick,long,sides,1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize())).translate(...from.addScaledVector(d,.5).toArray()),c)
  }
  return {add,box,bar,mesh(){
    const g=new T.BufferGeometry()
    for(const [name,list] of [['position',at],['normal',normal],['color',colour]])g.setAttribute(name,new T.Float32BufferAttribute(list,3))
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}));mesh.frustumCulled=false
    return mesh
  }}
}
/** A tower of lattice with three or four legs that lean together. */
function tower(h,x,high,foot,head,legs=4,turn=Math.PI/4){
  const leg=(k,y)=>{const r=foot+(head-foot)*y/high,a=turn+k/legs*2*Math.PI;return [x+Math.cos(a)*r,y,Math.sin(a)*r]},floors=Math.max(3,Math.round(high/6))
  for(let k=0;k<legs;k++){
    h.bar(leg(k,0),leg(k,high),.32,steel)
    for(let i=0;i<floors;i++){const a=i/floors*high,b=(i+1)/floors*high;h.bar(leg(k,a),leg(k+1,b),.13,steel,4);h.bar(leg(k+1,a),leg(k,b),.13,steel,4);h.bar(leg(k,b),leg(k+1,b),.17,steel,4)}
  }
}
/** The cup at the top that takes the nose. */
function cup(h,x,high){h.bar([x,high-1.6,0],[x,high,0],.7,dark,10);h.add(new T.ConeGeometry(1.25,2.4,12,1,true).rotateZ(Math.PI/2).translate(x-.6,high,0),dark)}
/** Men on both sides below the hull, with ropes to it. */
function crew(h,long,rise,wide,many=26){
  for(const s of [1,-1])for(let i=0;i<many;i++){
    const x=-long*(.09+.78*i/(many-1)),z=s*(wide*.75+(i*7%5)*1.4),lean=s*.5
    h.bar([x,0,z],[x,1.05,z],.24,cloth);h.bar([x,1,z],[x,1.55,z-lean*.4],.3,cloth);h.add(new T.SphereGeometry(.2,6,5).translate(x,1.75,z-lean*.5),skin)
    if(i%3===1)h.bar([x,1.3,z],[x+(i%2?2:-2),rise,s*wide*.38],.07,rope,4)
  }
}
/** A hall with an arched roof, open towards the ship. from: where the opening lies, way: 1 when it stretches ahead of the ship, -1 behind her. */
function shed(h,from,way,long,wide,high,floating){
  const n=16,arch=i=>{const a=Math.PI*i/n;return [Math.sin(a)**.62*high,Math.cos(a)*wide/2]},shell=[],push=(...p)=>shell.push(...p.flat())
  const a=from,b=from+way*long
  for(let i=0;i<n;i++){const [y,z]=arch(i),[v,w]=arch(i+1);push([a,y,z],[b,y,z],[b,v,w],[a,y,z],[b,v,w],[a,v,w])
    // The far end is closed
    push([b,0,0],[b,y,z],[b,v,w])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(shell,3));g.computeVertexNormals();h.add(g,roof)
  for(let k=0;k<=12;k++){const x=a+(b-a)*k/12;for(let i=0;i<n;i++){const p=arch(i),q=arch(i+1);h.bar([x,p[0]*1.006,p[1]*1.006],[x,q[0]*1.006,q[1]*1.006],k?.35:.9,k?wall:dark,4)}}
  h.box((a+b)/2,.15,0,long,.3,wide*.94,inside)
  // The leaves of the door stand open beside the entrance
  for(const s of [1,-1])h.box(a-way*.8,high*.36,s*(wide*.5+wide*.13),1.2,high*.72,wide*.26,wall)
  if(floating){h.box((a+b)/2,-.6,0,long*1.03,1.8,wide*1.12,wood);for(const s of [1,-1])for(let k=0;k<9;k++)h.box(a+(b-a)*k/8,-1,s*wide*.58,7,1.8,3,dark)}
}
/** The height of the axis of the hull above the ground, in metres. */
export const rests=(held,thick)=>held.k==='low'||held.k==='guyed'?Math.max(held.h,thick/2+1.5):held.k==='short'?thick/2+43:held.k==='water'?thick/2+1:thick/2+3.6
/** Builds what holds a ship of a length and thickness. ahead: she has arrived nose first; otherwise she has just been led out. */
export function buildBerth(held,long,thick,ahead){
  const h=heap(),rise=rests(held,thick)
  if(held.k==='hangar'||held.k==='lake'){
    const gap=long*.09,span=[long*1.12,thick*1.75,thick*1.5]
    if(ahead)shed(h,gap,1,...span,held.k==='lake');else shed(h,-long-gap,-1,...span,held.k==='lake')
    if(held.k==='hangar')crew(h,long,rise-thick*.4,thick*.62)
    if(held.high){const x=-long*.35,w=heap();tower(w,0,46,9,2);for(const [y,r] of [[40,5],[46,3.6]])w.add(new T.CylinderGeometry(r,r,.6,14).translate(0,y,0),dark);cup(w,0,49);const m=w.mesh();h.add(m.geometry.translate(x,0,-thick*4.2),steel)}
  }else if(held.k==='low'){tower(h,1.5,held.h-1.2,Math.max(5,held.h*.42),.9,3,0);cup(h,1,held.h);crew(h,long,rise-thick*.4,thick*.62,14)}
  else if(held.k==='guyed'){
    h.bar([1.5,0,0],[1.5,held.h-1,0],.55,steel,10);cup(h,1,held.h)
    for(let k=0;k<6;k++){const a=(k+.5)/6*2*Math.PI;h.bar([1.5,held.h*.86,0],[1.5+Math.cos(a)*held.h*1.1,0,Math.sin(a)*held.h*1.1],.09,rope,4)}
    crew(h,long,rise-thick*.4,thick*.62,14)
  }else if(held.k==='short'){
    // The mast on rails, 213 metres from the ship: a wide frame below and a slender head.
    const x=213;tower(h,x,held.h-2,12,1.6,4);cup(h,x-1,held.h)
    for(const s of [1,-1]){h.box(x,.9,s*8.5,20,1.6,2.4,dark);h.box(x-30,.12,s*8.5,190,.24,.5,dark)}
  }else if(held.k==='crew')crew(h,long,rise-thick*.4,thick*.62,34)
  return h.mesh()
}
