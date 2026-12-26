import * as T from 'three'

// The Zeppelins as models in metres. The nose points to +x, starboard is +z, the axis of the hull lies at y 0.
// Lengths, diameters, gondolas, engines and fins follow published measures and photographs. The spacing of the rings,
// the engine cars and the shades of the covering are simplified. The swastikas of the ships after 1933 are left out.
// hull: [length, diameter, nose, tail, sides]: nose and tail are the shares of the length that taper, sides those of the cross-section.
// cars: [kind, share of the length behind the nose, degrees from the keel, length, width, height, gap to the hull]
//   kind: car (open boat with engines), engine (closed, with a propeller behind), bridge (closed, with windows), cabin (against the hull)
// props: [share behind the nose, degrees from the keel, metres from the hull, radius, blades]
// fins: box for the shelves of the early ships, otherwise [begin, end, height, share of the chord that stays at the tip] of a cross of fins
const grey='#d8d3c2',silver='#ccd2d6'
export const airships={
  lz1:{hull:[128,11.7,.085,.085,24],colour:'#ddd6c0',keel:3,cars:[['car',.27,0,6.5,1.8,1.3,3.4],['car',.69,0,6.5,1.8,1.3,3.4]],walk:[.27,.69,3.6],props:[[.29,72,.9,.62,4],[.67,72,.9,.62,4]],rudder:1},
  lz3:{hull:[128,11.7,.085,.1,16],colour:'#ddd6c0',keel:1.6,cars:[['car',.27,0,7.5,2,1.5,2.4],['car',.69,0,7.5,2,1.5,2.4]],props:[[.27,62,1.2,1.4,3],[.67,62,1.2,1.4,3]],fins:'box',box:[.86,.97,6.5,3]},
  lz4:{hull:[136,12.95,.085,.1,16],colour:'#ddd6c0',keel:1.8,cars:[['car',.27,0,8.5,2.2,1.6,2.4],['car',.7,0,8.5,2.2,1.6,2.4]],cabin:[.44,.52],props:[[.27,62,1.3,1.5,3],[.68,62,1.3,1.5,3]],fins:'box',box:[.84,.97,7.5,3]},
  lz7:{hull:[148,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.23,0,8.5,2.3,1.7,2.6],['car',.74,0,8.5,2.3,1.7,2.6]],cabin:[.4,.57],props:[[.23,60,1.4,1.7,3],[.71,60,1.4,1.7,4],[.75,60,1.4,1.7,4]],fins:'box',box:[.86,.985,8,4],name:'DEUTSCHLAND',at:.23},
  lz10:{hull:[140,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.22,0,8.5,2.3,1.7,2.6],['car',.75,0,8.5,2.3,1.7,2.6]],cabin:[.38,.56],props:[[.71,60,1.4,1.7,4],[.755,60,1.4,1.7,4]],fins:'box',box:[.88,.995,8,4],name:'SCHWABEN',at:.2},
  lz11:{hull:[148,14,.085,.11,16],colour:grey,keel:2,cars:[['car',.21,0,8.5,2.3,1.7,2.6],['car',.75,0,8.5,2.3,1.7,2.6]],cabin:[.38,.55],props:[[.71,60,1.4,1.7,4],[.755,60,1.4,1.7,4]],fins:'box',box:[.88,.995,8,4],name:'VIKTORIA LUISE',at:.2},
  lz17:{hull:[140,14.8,.09,.12,16],colour:grey,keel:2,cars:[['car',.2,0,8.5,2.3,1.7,2.6],['car',.74,0,8.5,2.3,1.7,2.6]],cabin:[.36,.54],props:[[.7,60,1.4,1.8,4],[.745,60,1.4,1.8,4]],fins:'box',box:[.88,.995,8,4],name:'SACHSEN',at:.17},
  lz18:{hull:[158,16.6,.1,.16,17],colour:grey,cars:[['bridge',.14,0,5,2.2,2.2,1.4],['car',.25,0,8.5,2.4,2,1.8],['car',.71,0,8.5,2.4,2,1.8]],props:[[.24,58,1.4,1.8,4],[.28,58,1.4,1.8,4],[.68,58,1.4,1.8,4],[.72,58,1.4,1.8,4]],fins:'box',box:[.88,.99,9,4],name:'L 2',at:.12,cross:[.45]},
  lz24:{hull:[158,14.8,.09,.13,17],colour:grey,keel:1.9,cars:[['car',.19,0,9,2.4,2,2.4],['car',.74,0,9,2.4,2,2.4]],props:[[.7,60,1.4,1.8,4],[.745,60,1.4,1.8,4]],fins:'box',box:[.88,.99,8.5,4],name:'L 3',at:.11,cross:[.4]},
  lz38:{hull:[163.5,18.7,.17,.27,19],colour:'#cfc6ad',cars:[['bridge',.14,0,11,2.5,2.4,1.9],['car',.72,0,13,2.6,2.3,1.9]],props:[[.18,0,3.2,2.5,2],[.685,62,1.6,1.9,2],[.76,0,3.2,2.5,2]],fins:[.79,.965,8.2,.42],name:'LZ 38',at:.12,cross:[.42]},
  lz45:{hull:[163.5,18.7,.17,.27,19],colour:'#cfc6ad',cars:[['bridge',.14,0,11,2.5,2.4,1.9],['car',.72,0,13,2.6,2.3,1.9]],props:[[.18,0,3.2,2.5,2],[.685,62,1.6,1.9,2],[.76,0,3.2,2.5,2]],fins:[.79,.965,8.2,.42],name:'L 13',at:.12,cross:[.42]},
  lz62:{hull:[198,23.9,.2,.3,13],colour:'#c5bda6',under:'#4b4a45',cars:[['bridge',.13,0,13,2.7,2.6,2],['engine',.48,34,6.5,2.2,2.2,2.4],['engine',.48,-34,6.5,2.2,2.2,2.4],['car',.72,0,13,2.8,2.4,2]],props:[[.168,0,3.4,2.6,2],[.69,58,1.7,2.1,2],[.756,0,3.4,2.6,2]],fins:[.8,.965,10.5,.4],name:'L 30',at:.11,cross:[.42]},
  lz104:{hull:[226.5,23.95,.17,.27,13],colour:'#b9b19c',under:'#24252a',cars:[['bridge',.11,0,12,2.6,2.6,2],['engine',.46,34,6,2.2,2.2,2.4],['engine',.46,-34,6,2.2,2.2,2.4],['car',.74,0,9,2.6,2.3,2]],props:[[.142,0,3.4,2.6,2],[.763,0,3.4,2.6,2]],fins:[.82,.97,10.5,.4],name:'L 59',at:.1,cross:[.4]},
  lz112:{hull:[211.5,23.95,.18,.29,13],colour:'#8c887c',under:'#191a1e',cars:[['bridge',.12,0,9,2.5,2.5,2],['engine',.34,30,6,2.1,2.1,2.4],['engine',.34,-30,6,2.1,2.1,2.4],['engine',.54,30,6,2.1,2.1,2.4],['engine',.54,-30,6,2.1,2.1,2.4],['engine',.72,0,8,2.6,2.3,2]],props:[[.148,0,3.4,2.5,2]],fins:[.81,.968,10.5,.4],name:'L 70',at:.11,cross:[.44],pale:1},
  lz120:{hull:[120.8,18.7,.3,.5,17],colour:silver,cars:[['cabin',.21,0,24,3,2.7,-.5],['engine',.55,36,6,2,2,2.2],['engine',.55,-36,6,2,2,2.2],['engine',.71,0,7,2.2,2.1,1.6]],fins:[.78,.965,7.8,.42],name:'BODENSEE',at:.16},
  lz126:{hull:[200,27.6,.27,.45,24],colour:'#d3d8dc',cars:[['cabin',.17,0,24,4.2,3.2,-.6],['engine',.42,38,7.5,2.5,2.6,2.6],['engine',.42,-38,7.5,2.5,2.6,2.6],['engine',.56,38,7.5,2.5,2.6,2.6],['engine',.56,-38,7.5,2.5,2.6,2.6],['engine',.71,0,8,2.6,2.7,2]],fins:[.77,.955,11.5,.45],name:'LOS ANGELES',at:.3,star:[.17]},
  lz127:{hull:[236.6,30.5,.24,.42,28],colour:'#d0d5d9',cars:[['cabin',.115,0,30,6,3.8,-.8],['engine',.44,40,8.5,2.6,2.8,3],['engine',.44,-40,8.5,2.6,2.8,3],['engine',.57,40,8.5,2.6,2.8,3],['engine',.57,-40,8.5,2.6,2.8,3],['engine',.72,0,9,2.7,2.9,2.2]],fins:[.79,.957,12.5,.45],name:'GRAF ZEPPELIN',at:.13,low:'D–LZ 127'},
  lz129:{hull:[245,41.2,.29,.47,36],colour:'#cdd3d7',cars:[['bridge',.14,0,9,2.9,2.6,.2],['engine',.4,42,8.5,3.1,3.2,3.4],['engine',.4,-42,8.5,3.1,3.2,3.4],['engine',.6,40,8.5,3.1,3.2,3.4],['engine',.6,-40,8.5,3.1,3.2,3.4]],four:1,fins:[.77,.965,15.5,.42],name:'Hindenburg',at:.1,red:1,low:'D–LZ 129',decks:[.27,.355]},
  lz130:{hull:[245,41.2,.29,.47,36],colour:'#cdd3d7',cars:[['bridge',.14,0,9,2.9,2.6,.2],['engine',.4,42,8.5,3.1,3.2,3.4],['engine',.4,-42,8.5,3.1,3.2,3.4],['engine',.6,40,8.5,3.1,3.2,3.4],['engine',.6,-40,8.5,3.1,3.2,3.4]],four:1,pull:1,fins:[.77,.965,15.5,.42],name:'Graf Zeppelin',at:.1,red:1,low:'D–LZ 130',decks:[.27,.355]},
  nt:{hull:[75,14.2,.4,.6,64],colour:'#f1f3f4',cars:[['cabin',.34,0,10.7,2.3,2.3,-.35],['engine',.42,82,2.6,1.1,1.1,1.6],['engine',.42,-82,2.6,1.1,1.1,1.6]],three:1,fins:[.8,.965,5.6,.5],name:'ZEPPELIN NT',at:.3,blue:1,stern:1}
}

const rad=Math.PI/180,V=T.Vector3
/** Radius of the hull as a share of the largest one, x from 0 at the nose to 1 at the stern. */
export function girth(spec,x){
  const [,,nose,tail]=spec.hull
  if(x<nose){const u=1-x/nose;return Math.sqrt(Math.max(0,1-u**2.1))}
  if(x>1-tail){const u=(x-1+tail)/tail;return Math.max(.012,tail>.2?1-u**2.05:Math.sqrt(Math.max(0,1-u**2.2)))}
  return 1
}

/** The covering: rings and seams, dark undersides, windows, names and signs. u runs from stern to nose, v from the back down starboard to the keel and up port. */
function skin(spec,fine){
  const W=fine?4096:1024,H=W/4,canvas=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=canvas.getContext('2d'),[L,D,nose,tail,n]=spec.hull,k=W/4096
  let seed=11
  const chance=()=>(seed=seed*16807%2147483647)/2147483647
  c.fillStyle=spec.colour;c.fillRect(0,0,W,H)
  const rings=Math.max(10,Math.round(L/(L>190?10:8)))
  if(n<64)for(let r=0;r<rings;r++)for(let i=0;i<n;i++){const v=chance();c.fillStyle=v>.5?`rgba(255,255,255,${(v-.5)*.1})`:`rgba(40,36,28,${(.5-v)*.09})`;c.fillRect(r*W/rings,i*H/n,W/rings+1,H/n+1)}
  if(spec.under){
    const [from,to]=spec.pale?[.17,.23]:[.2,.29],g=c.createLinearGradient(0,0,0,H)
    for(const [at,a] of [[0,0],[from,0],[to,1],[1-to,1],[1-from,0],[1,0]])g.addColorStop(at,spec.under+(a?'ff':'00'))
    c.fillStyle=g;c.fillRect(0,0,W,H)
  }
  if(n<64){
    c.strokeStyle='rgba(30,28,24,.2)';c.lineWidth=2.2*k
    for(let r=1;r<rings;r++){c.beginPath();c.moveTo(r*W/rings,0);c.lineTo(r*W/rings,H);c.stroke()}
    c.strokeStyle='rgba(255,255,255,.12)'
    for(let r=1;r<rings;r++){c.beginPath();c.moveTo(r*W/rings+3*k,0);c.lineTo(r*W/rings+3*k,H);c.stroke()}
    c.strokeStyle='rgba(30,28,24,.16)';c.lineWidth=1.6*k
    for(let i=0;i<n;i++){c.beginPath();c.moveTo(0,i*H/n);c.lineTo(W,i*H/n);c.stroke()}
  }
  // One metre along the hull and one around it, in dots
  const mx=W/L,my=H/(Math.PI*D),dark=spec.under&&spec.pale
  /** Draws at a place of both sides, upright for someone who looks at it. at: share behind the nose, high: degrees above the middle of the side. */
  const sides=(at,high,action)=>{for(const port of [0,1]){c.save();c.translate((1-at)*W,(port?.75+high/360:.25-high/360)*H);if(port)c.rotate(Math.PI);c.scale(mx,my);action(port);c.restore()}}
  const text=(words,at,size,high,colour,font='600 1px Arial,Helvetica,sans-serif')=>sides(at,high,port=>{c.scale(size,size);c.font=font.replace('1px','10px');c.scale(.1,.1);c.textBaseline='middle';c.textAlign=port?'left':'right';c.fillStyle=colour;c.fillText(words,0,0)})
  const letter=spec.red?'#a3261f':spec.blue?'#174a8c':dark?'#d9d4c4':'#24252a'
  if(spec.name)text(spec.name,spec.at,D*(spec.red?.2:spec.name.length<7?.2:.15),spec.red||spec.under?4:10,letter,spec.red?'600 1px "UnifrakturCook","Old English Text MT",Georgia,serif':undefined)
  if(spec.low)text(spec.low,.47,D*.15,-6,'#24252a')
  for(const at of spec.cross||[])sides(at,spec.under?26:4,()=>{const s=D*.15;c.fillStyle='#ece8dc';c.beginPath();c.arc(0,0,s*1.25,0,7);c.fill();c.fillStyle='#1b1b1c';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-s*.1,0);c.lineTo(-s*.42,-s);c.quadraticCurveTo(0,-s*.84,s*.42,-s);c.lineTo(s*.1,0);c.fill()}})
  for(const at of spec.star||[])sides(at,8,()=>{const s=D*.13;c.fillStyle='#24386b';c.beginPath();c.arc(0,0,s,0,7);c.fill();c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const r=i%2?s*.38:s,a=i*Math.PI/5;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}c.fill();c.fillStyle='#b3262e';c.beginPath();c.arc(0,0,s*.3,0,7);c.fill()})
  // The promenades of the largest ships
  if(spec.decks)for(const high of [-52,-58])sides((spec.decks[0]+spec.decks[1])/2,high,()=>{const long=(spec.decks[1]-spec.decks[0])*L;for(let i=0;i<12;i++){c.fillStyle='#1f2a33';c.fillRect(-long/2+i*long/12,-.55,long/12*.8,1.1)}})
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}

/**
 * One airship, in full detail or lighter for a phone. Gives {group,props,length,span,belly,box,dispose} for src/planeStage.js:
 * props turn around their x, belly is the height where a stand meets the ship.
 */
export function buildAirship(id,fine=true){
  const spec=airships[id],[L,D,nose,tail,n]=spec.hull,R=D/2,group=new T.Group(),props=[],owned=[],own=o=>{owned.push(o);return o}
  const add=(g,m,x=0,y=0,z=0,parent=group)=>{const mesh=new T.Mesh(own(g),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh}
  const plain=(color,roughness=.7,metalness=0)=>own(new T.MeshStandardMaterial({color,roughness,metalness}))
  const dim=spec.under?'#c4c4c4':'#b2b2b2',shade=c=>new T.Color(c).multiply(new T.Color(dim)),metal=n<64&&L>190&&!spec.under,cover=own(new T.MeshStandardMaterial({map:own(skin(spec,fine)),color:dim,roughness:metal?.5:.78,metalness:metal?.18:0}))
  const flat=plain(shade(spec.under||spec.colour),.75),fin=plain(shade(spec.pale?'#5a5954':spec.colour),.75),frame=plain('#8d8a80',.6,.3),dark=plain('#2a2c30',.5),glass=plain('#26333d',.15,.3),wood=plain('#6d4a2b',.55),car=plain(spec.under?'#77746a':'#a9a69a',.6)
  // The hull: flat between the lengthwise girders, smooth along them
  {
    const steps=fine?96:48,at=[],normal=[],uv=[],index=[],xs=Array.from({length:steps+1},(_,i)=>{const t=i/steps;return .5-.5*Math.cos(Math.PI*t)})
    const wide=x=>girth(spec,x)*R
    for(let i=0;i<n;i++){
      const a=[i/n,(i+1)/n].map(v=>v*2*Math.PI),mid=(a[0]+a[1])/2,round=n>=64
      for(let s=0;s<=steps;s++){
        const x=xs[s],r=wide(x),e=.002,slope=(wide(Math.min(1,x+e))-wide(Math.max(0,x-e)))/(L*(Math.min(1,x+e)-Math.max(0,x-e)))
        for(const q of a){
          const w=round?q:mid,m=new V(slope,Math.cos(w),Math.sin(w)).normalize()
          at.push(L/2-x*L,Math.cos(q)*r,Math.sin(q)*r);normal.push(m.x,m.y,m.z);uv.push(1-x,1-q/2/Math.PI)
        }
        if(s<steps){const k=(i*(steps+1)+s)*2;index.push(k,k+2,k+1,k+1,k+2,k+3)}
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
    add(g,cover)
  }
  /** Point outside the hull: share behind the nose, degrees from the keel towards starboard, metres from the hull. */
  const spot=(x,deg,off)=>{const r=girth(spec,x)*R+off;return new V(L/2-x*L,-Math.cos(deg*rad)*r,Math.sin(deg*rad)*r)}
  const bar=(a,b,thick=.09,m=frame)=>{const d=b.clone().sub(a),mesh=add(new T.CylinderGeometry(thick,thick,d.length(),5),m);mesh.position.copy(a).addScaledVector(d,.5);mesh.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return mesh}
  function propeller(p,r,blades){
    const wheel=new T.Group(),blade=new T.BoxGeometry(.08,r,r*.17).translate(0,r/2,0)
    for(let i=0;i<blades;i++){const b=add(blade.clone(),wood,0,0,0,wheel);b.rotation.set(i/blades*2*Math.PI,.35,0)}
    blade.dispose()
    add(new T.SphereGeometry(r*.13,10,8),dark,0,0,0,wheel)
    wheel.position.copy(p);group.add(wheel);props.push(wheel)
  }
  // The keel below the early ships
  if(spec.keel){
    const from=.12,to=.88,y=-R,shape=new T.Shape([new T.Vector2(-1.5,.6),new T.Vector2(1.5,.6),new T.Vector2(0,-spec.keel)]),long=(to-from)*L
    if(!spec.walk)add(new T.ExtrudeGeometry(shape,{depth:long,bevelEnabled:false}).rotateY(-Math.PI/2),flat,L/2-from*L,y,0)
  }
  if(spec.walk){
    const [a,b,down]=spec.walk
    for(const z of [-.5,.5])bar(new V(L/2-a*L,-R-down,z),new V(L/2-b*L,-R-down,z),.1)
    add(new T.BoxGeometry(1.4,.7,.8),dark,L*(.5-(a+b)/2),-R-down-.8,0)
  }
  if(spec.cabin){
    const [a,b]=spec.cabin,long=(b-a)*L,x=L*(.5-(a+b)/2)
    add(new T.BoxGeometry(long,2.6,2.6),flat,x,-R-1.1,0)
    const panes=Math.round(long/2.2);for(let i=0;i<panes;i++)for(const s of [1,-1])add(new T.BoxGeometry(1.35,1,.08),glass,x-long/2+(i+.5)*long/panes,-R-1,s*1.31)
  }
  const hung=(kind,x,deg,l,w,h,gap)=>{
    const p=spot(x,deg,gap+h/2),holder=new T.Group();holder.position.copy(p);group.add(holder)
    const closed=kind!=='car',body=new T.SphereGeometry(1,24,16),q=body.attributes.position
    // A boat with round ends and flat sides
    for(let i=0;i<q.count;i++){const f=v=>Math.sign(v)*Math.abs(v)**(kind==='engine'?.72:.5);let y=f(q.getY(i));if(!closed)y=Math.min(y,.35);q.setXYZ(i,Math.sign(q.getX(i))*Math.abs(q.getX(i))**(kind==='cabin'?.42:.7)*l/2,y*h/2,f(q.getZ(i))*w/2*(y<0?1-.25*y*y:1))}
    body.computeVertexNormals()
    add(body,kind==='cabin'||spec.four||L>190&&!spec.under?flat:car,0,0,0,holder)
    const row=(from,to,y,many)=>{for(let i=0;i<many;i++)for(const s of [1,-1])add(new T.BoxGeometry((to-from)*l/many*.72,h*.3,.1),glass,((from+to)/2-(from+(i+.5)*(to-from)/many))*-l,y*h,s*w*.495,holder)}
    if(kind==='bridge')row(.05,.42,.12,4)
    if(kind==='cabin'){row(-.4,.24,.05,Math.round(l/3));row(.28,.46,.08,3);add(new T.BoxGeometry(.12,h*.34,w*.8),glass,l*.497,h*.08,0,holder)}
    if(kind==='bridge')add(new T.BoxGeometry(.12,h*.32,w*.7),glass,l*.492,h*.1,0,holder)
    if(kind==='car')for(const s of [-1,1])for(const e of [-.25,.25])add(new T.BoxGeometry(1.4,.9,.7),dark,e*l,h*.28,s*.35,holder)
    if(kind==='engine'){const r=spec.stern?1.3:Math.min(3.2,R*.19+.2),front=spec.pull?1:-1;propeller(p.clone().add(new V(front*(l/2+.25),0,0)),r,spec.four?4:spec.stern?3:2)}
    if(gap>.3)for(const e of [-.32,.32])for(const s of [-1,1]){const foot=p.clone().add(new V(e*l,h*.2,s*w*.4)),top=spot(x-e*l/L,deg+s*Math.min(16,60/R*2),-.1);bar(foot,top)}
  }
  for(const [kind,...rest] of spec.cars)hung(kind,...rest)
  for(const [x,deg,off,r,blades] of spec.props||[])for(const s of deg?[1,-1]:[1]){
    const p=spot(x,deg*s,off);propeller(p,r,blades)
    if(deg)for(const e of [-1,1])bar(p.clone().add(new V(.2,0,0)),spot(x-e*1.6/L,deg*s-6*e,-.1))
  }
  // Fins
  const sheet=(points,thick,m=fin)=>add(new T.ExtrudeGeometry(new T.Shape(points.map(p=>new T.Vector2(...p))),{depth:thick,bevelEnabled:true,bevelThickness:thick*.35,bevelSize:thick*.35,bevelSegments:1}).translate(0,0,-thick/2),m)
  if(spec.fins==='box'){
    const [a,b,wide,many]=spec.box,x=L*(.5-(a+b)/2),chord=(b-a)*L,y0=girth(spec,a)*R*.1
    // Shelves on both sides and rudders between them
    for(const s of [1,-1]){
      for(let i=0;i<many;i++)add(new T.BoxGeometry(chord*.55,.16,wide),fin,x-chord*.1,y0+(i-(many-1)/2)*1.7,s*(R*.62+wide/2))
      for(const e of [.15,.55,.95])add(new T.BoxGeometry(chord*.4,(many-1)*1.7+.4,.14),fin,x-chord*.28,y0,s*(R*.62+wide*e))
    }
    for(const up of [1,-1]){const m=sheet([[L*(.5-a+.02),R*.75],[L*(.5-b),R*.2],[L*(.5-b),R*1.22],[L*(.5-a-.04),R*1.22]],.18);if(up<0)m.scale.y=-1}
  }else if(spec.fins){
    const [a,b,high,tip]=spec.fins,front=L*(.5-a),back=L*(.5-b),low=x=>girth(spec,.5-x/L)*R-.4,many=spec.three?[0,125,-125]:[0,90,180,270],thick=Math.max(.35,L/420)
    const top=low((front+back)/2)+high,long=front-back,edge=Array.from({length:7},(_,i)=>{const x=back+long*i/6;return [x,low(x)]})
    for(const deg of many){const m=sheet([...edge,[front-long*.3,low(front-long*.3)+high*.72],[back+long*tip,top],[back-long*.06,top],[back-long*.12,low(back)+high*.3]],thick);m.rotation.x=deg*rad
      // The gap in front of the rudder
      const gap=add(new T.BoxGeometry(.18,high*.92,thick*1.9),dark,back+long*.13,low(back+long*.13)+high*.5,0);const pivot=new T.Group();group.add(pivot);pivot.add(gap);pivot.rotation.x=deg*rad}
    if(spec.stern)propeller(new V(-L/2-.5,0,0),1.1,3)
  }
  if(spec.rudder)for(const s of [1,-1])for(const x of [.045,.955])add(new T.BoxGeometry(2.4,1.7,.1),fin,L*(.5-x),R*.75,s*R*.8)
  const box=new T.Box3().setFromObject(group),span=box.max.z-box.min.z
  return {group,props,length:L,span,belly:-R*girth(spec,.5)-(spec.keel&&!spec.walk?spec.keel:0),box,dispose(){for(const o of owned)o.dispose()}}
}
