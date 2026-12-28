import * as T from 'three'
import {fetch} from '../files.js'
import {block,merged,solid,stone} from './kit.js'

/**
 * The castle hill of Pergamon around the altar, about 170 BCE and as a field of ruins today. Heights and ruined walls are measured (scripts/sculpt/pergamon_hill.py), the
 * great buildings stand where their ruins are, houses and trees are free. x runs to the south, z to the west, y=0 is the ground of the altar.
 */
const NEAR=81,FAR=61,pi=Math.PI
const inside=(poly,x,z)=>{let on=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)on=!on}return on}
// Levelled ground: outline and height. The altar's own comes first.
const terraces=[
  {y:0,edge:[[-37,26],[-22,36],[27,37],[50,33],[47,-26],[-33,-54]]},
  {y:19,edge:[[-83,17],[-86,-26],[-100,-52],[-163,-36],[-142,14],[-112,26]]},
  {y:-9.5,edge:[[56,28],[101,14],[96,-30],[54,-28]]},
  {y:28,edge:[[-106,-62],[-118,-108],[-196,-112],[-184,-50]]}]
const theatre={x:-95,z:93,y:-20,r:13,out:66,high:36,half:1.3},walk=[[-168,140],[-158,122],[-95,103],[66,58],[72,74],[-90,119]]
const random=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647}
export async function build(){
  const answer=await fetch('./art/models/pergamon-hill.bin');if(!answer.ok)throw Error('pergamon-hill')
  const data=new Int16Array(await answer.arrayBuffer()),grid=(from,n,step)=>(x,z)=>{
    const u=Math.max(0,Math.min(n-1.001,x/step+(n-1)/2)),v=Math.max(0,Math.min(n-1.001,z/step+(n-1)/2)),i=u|0,j=v|0,a=u-i,b=v-j,q=(p,o)=>data[from+(j+o)*n+i+p]/10
    return (q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b
  }
  const near=grid(0,NEAR,10),far=grid(NEAR*NEAR,FAR,150),natural=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<399?near(x,z):far(x,z)
  /** Height of the theatre's rows, or null beside it. It opens to the west. */
  const rows=(x,z)=>{const a=x-theatre.x,b=theatre.z-z,r=Math.hypot(a,b);return r<theatre.out&&Math.abs(Math.atan2(a,b))<theatre.half?theatre.y+Math.max(0,(r-theatre.r)/(theatre.out-theatre.r))*theatre.high:null}
  const level=(x,z,old)=>{
    if(old){if(inside(terraces[0].edge,x,z))return 0}
    else{for(const t of terraces)if(inside(t.edge,x,z))return t.y;if(inside(walk,x,z))return theatre.y;const h=rows(x,z);if(h!==null)return h}
    return null
  }
  const group=new T.Group(),old=new T.Group(),today=new T.Group();group.add(old,today)
  const grass=stone({colour:'#fff',stain:'#8c8458',rough:1,grain:2.5}),rock=stone({colour:'#b9ab91',stain:'#85775c',joints:[1.1,.5]}),marble=stone({colour:'#e6dcc6',joints:[1.2,.6]}),plaster=stone({colour:'#ddcfb2',stain:'#b59e78'}),tile=stone({colour:'#94604a',stain:'#6b4233',joints:[.6,.8]}),tuff=stone({colour:'#a3876a',stain:'#6f5c47',joints:[1,.42]}),paving=stone({colour:'#cdbf9f',stain:'#a3946f',joints:[1.4,.9]}),leaf=stone({colour:'#5d6b3b',stain:'#3c4a26',rough:1}),bark=stone({colour:'#6b5742'})
  grass.vertexColors=true
  const inks=['#8b8156','#76744a','#93876e','#66714f'].map(c=>new T.Color(c))
  /** Ground of n by n fields of a step; hole leaves out its middle. */
  function land(n,step,height,hole=0){
    const pos=[],tint=[],index=[],half=n*step/2,c=new T.Color()
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const x=i*step-half,z=j*step-half,y=height(x,z);pos.push(x,y,z)
      const steep=Math.hypot(natural(x+8,z)-natural(x-8,z),natural(x,z+8)-natural(x,z-8))/16,spots=.5+.5*Math.sin(x*.031+Math.sin(z*.023)*2)*Math.cos(z*.027+x*.011)
      c.copy(inks[0]).lerp(inks[1],spots).lerp(inks[2],Math.max(0,Math.min(1,(steep-.45)*2.2)));if(hole)c.lerp(inks[3],Math.min(.6,Math.max(0,-y/300)));tint.push(c.r,c.g,c.b)
      if(i<n&&j<n&&!(hole&&Math.max(Math.abs(x+step/2),Math.abs(z+step/2))<hole)){const k=j*(n+1)+i;index.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(index);g.computeVertexNormals()
    const m=new T.Mesh(g,grass);m.receiveShadow=true;return m
  }
  const rough=(x,z)=>Math.sin(x*.21+Math.sin(z*.17)*2)*.14+Math.sin(z*.33+x*.12)*.1
  // Below levelled places the ground lies deeper, so that it does not come through.
  const under=before=>(x,z)=>{
    let y=natural(x,z)+rough(x,z)
    for(const [a,b] of [[0,0],[3.2,0],[-3.2,0],[0,3.2],[0,-3.2],[3.2,3.2],[-3.2,3.2],[3.2,-3.2],[-3.2,-3.2]]){const h=level(x+a,z+b,!before);if(h!==null)y=Math.min(y,h-(a||b?.8:.6))}
    return y
  }
  old.add(land(250,3.2,under(true)));today.add(land(250,3.2,under(false)))
  // The plain and the mountains; 400 m around the altar belong to the finer ground.
  group.add(land(60,150,(x,z)=>Math.max(Math.abs(x),Math.abs(z))<451?natural(x,z)-(Math.max(Math.abs(x),Math.abs(z))<350?40:2):far(x,z),300))
  /** A levelled place with its walls: down to the slope, and up where it is cut into the hill. */
  function terrace({y,edge},top=paving){
    const shape=new T.ShapeGeometry(new T.Shape(edge.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2).translate(0,y,0).toNonIndexed();shape.deleteAttribute('uv')
    const flat=new T.Mesh(shape,top),list=[];flat.receiveShadow=true
    edge.forEach(([x,z],i)=>{
      const [u,v]=edge[(i+1)%edge.length],l=Math.hypot(u-x,v-z),n=Math.ceil(l/6)
      for(let k=0;k<n;k++){
        const m=(k+.5)/n,a=x+(u-x)*m,b=z+(v-z)*m,h=[-4,0,4].map(o=>natural(a+(v-z)/l*o,b-(u-x)/l*o)),low=Math.min(y,...h)-3,high=Math.max(y+(Math.max(...h)<y-1?.9:0),Math.min(Math.max(...h)+.4,y+18))
        list.push(block(-l/n/2-.3,l/n/2+.3,low,high,high>y+1?-3.4:-.45,.45).rotateY(-Math.atan2(v-z,u-x)).translate(a,0,b))
      }
    })
    return [flat,solid(merged(list),rock)]
  }
  for(const t of terraces)old.add(...terrace(t))
  old.add(...terrace({y:theatre.y,edge:walk}));today.add(...terrace(terraces[0],Object.assign(paving.clone(),{onBeforeCompile:paving.onBeforeCompile,customProgramCacheKey:paving.customProgramCacheKey,color:new T.Color('#a59a6b')})))
  // Theatre: every second row, and two ways across.
  const seats=[],n=38,arc=48;for(let i=0;i<n;i++){
    const w=(theatre.out-theatre.r)/n,a=theatre.r+i*w,b=a+w,y=theatre.y+(i+1)*theatre.high/n-(i===13||i===26?theatre.high/n*.6:0),y0=y-theatre.high/n*1.7
    const at=(r,k,h)=>{const t=-theatre.half+k/arc*theatre.half*2;return [theatre.x+Math.sin(t)*r,h,theatre.z-Math.cos(t)*r]}
    for(let k=0;k<arc;k++){const p=[at(a,k,y0),at(a,k+1,y0),at(a,k+1,y),at(a,k,y),at(b,k+1,y),at(b,k,y)];for(const q of [0,3,2,0,2,1,3,5,4,3,4,2])seats.push(...p[q])}
  }
  const bowl=new T.BufferGeometry();bowl.setAttribute('position',new T.Float32BufferAttribute(seats,3));bowl.computeVertexNormals();const ranks=solid(bowl,marble);marble.side=T.DoubleSide;old.add(ranks)
  // Its walls: down both sides and around the top.
  const flanks=[],flankAt=(r,t,l,turn)=>{const x=theatre.x+Math.sin(t)*r,z=theatre.z-Math.cos(t)*r,y=theatre.y+Math.max(0,(r-theatre.r)/(theatre.out-theatre.r))*theatre.high;flanks.push(block(-l/2-.2,l/2+.2,Math.min(y,natural(x,z))-6,Math.max(y+2,Math.min(natural(x,z)+1,y+14)),-.8,.8).rotateY(turn).translate(x,0,z))}
  for(const s of [-1,1])for(let i=0;i<20;i++)flankAt(theatre.r+(i+.5)*(theatre.out-theatre.r)/20,s*(theatre.half+.012),(theatre.out-theatre.r)/20,pi/2-s*(theatre.half+.012))
  for(let i=0;i<36;i++){const t=-theatre.half+(i+.5)/18*theatre.half;flankAt(theatre.out+.4,t,theatre.out*theatre.half/18,-t)}
  const flanking=solid(merged(flanks),rock);old.add(flanking)
  // Buildings by material, each [geometry, x, y, z, turn in degrees]. blocks keeps their outlines for those who walk.
  const parts=new Map(),blocks=[],put=(material,g,x,y,z,turn=0)=>{(parts.get(material)||parts.set(material,[]).get(material)).push(g.rotateY(turn*pi/180).translate(x,y,z))}
  const gable=(w,d,h,over=.4)=>{const a=w/2+over,b=d/2+over,p=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[0,h,b],[0,h,-b]],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,4,2,3,5,1,2,5,1,5,4,3,0,4,3,4,5,0,3,2,0,2,1].flatMap(i=>p[i]),3));g.computeVertexNormals();return g}
  const pillar=(r,h)=>{const g=merged([new T.CylinderGeometry(r*.84,r,h-.4,12,1,true).translate(0,(h-.4)/2,0).toNonIndexed(),new T.CylinderGeometry(r*1.3,r*.84,.2,12).translate(0,h-.3,0).toNonIndexed(),new T.BoxGeometry(r*2.7,.22,r*2.7).translate(0,h-.1,0).toNonIndexed()]);g.deleteAttribute('uv');return g}
  const house=(x,z,y,w,d,h,turn=0,wall=plaster,rise=.22)=>{put(wall,block(-w/2,w/2,-4,h,-d/2,d/2),x,y,z,turn);put(tile,gable(w,d,w*rise),x,y+h,z,turn);blocks.push([x,z,w/2,d/2,turn])}
  /** A hall with columns along one long side, on one or two floors. */
  const stoa=(x,z,y,long,deep,turn,floors=1)=>{
    const h=4.2;for(let f=0;f<floors;f++){for(let i=0,k=Math.round(long/2.6);i<=k;i++)put(marble,pillar(.3,h-.6).translate(-long/2+i*long/k,0,deep/2-.4),x,y+f*h,z,turn);put(marble,block(-long/2-.4,long/2+.4,h-.6,h,-deep/2,deep/2),x,y+f*h,z,turn)}
    put(plaster,block(-long/2,long/2,-3,floors*h,-deep/2-.4,-deep/2+.3),x,y,z,turn);put(tile,gable(deep,long,deep*.2).rotateY(pi/2),x,y+floors*h,z,turn);blocks.push([x,z,long/2+.4,deep/2,turn])
  }
  const temple=(x,z,y,w,d,across,along,h,turn)=>{
    for(let i=0;i<3;i++)put(marble,block(-w/2-.9+i*.3,w/2+.9-i*.3,i?i*.3-.3:-2,i*.3+.3,-d/2-.9+i*.3,d/2+.9-i*.3),x,y,z,turn)
    for(let i=0;i<across;i++)for(let j=0;j<along;j++)if(!i||!j||i===across-1||j===along-1)put(marble,pillar(.42,h).translate(-w/2+.5+i*(w-1)/(across-1),.9,-d/2+.5+j*(d-1)/(along-1)),x,y,z,turn)
    put(marble,block(-w/2+2.4,w/2-2.4,.9,h+.9,-d/2+3,d/2-3),x,y,z,turn);put(marble,block(-w/2,w/2,h+.9,h+2.2,-d/2,d/2),x,y,z,turn);put(marble,block(-w/2-.3,w/2+.3,h+2.2,h+2.45,-d/2-.3,d/2+.3),x,y,z,turn);put(tile,gable(w,d,w*.2),x,y+h+2.45,z,turn);blocks.push([x,z,w/2+.9,d/2+.9,turn])
  }
  temple(-103,2,19,12.7,21.9,6,10,5.2,65)
  stoa(-130,-37,19,62,9,-15,2);stoa(-93,-34,19,24,8,-120,2);house(-146,-46,20,14,34,8,75)
  temple(-160,128,theatre.y,13,20,4,5,8,90)
  stoa(-20,72,theatre.y-1,90,5,162);stoa(75,-24,-9.5,40,7,3);stoa(97,-8,-9.5,30,7,-93)
  for(const [x,z,turn] of [[-134,-82,-8],[-165,-84,-6]]){for(const [a,b,w,d] of [[0,-12,25,6],[0,12,25,6],[-12,0,6,18],[12,0,6,18]])house(x+a,z+b,28,w,d,5,turn);for(let i=0;i<5;i++)for(const s of [-1,1])put(marble,pillar(.25,4),x-6+i*3,28,z+s*7.6,0)}
  for(let i=0;i<5;i++)house(-262-i*11,60+i*3,natural(-262-i*11,60+i*3)-.5,7.5,38,6,8)
  // Wall of the castle: along the upper edge of the hill, with towers.
  const ring=[[58,-32],[20,-72],[-34,-104],[-100,-142],[-190,-138],[-268,-70],[-330,20],[-318,100],[-240,112],[-186,84]]
  ring.slice(1).forEach(([u,v],i)=>{const [x,z]=ring[i],l=Math.hypot(u-x,v-z),k=Math.ceil(l/8),turn=-Math.atan2(v-z,u-x)*180/pi;for(let j=0;j<k;j++){const m=(j+.5)/k,a=x+(u-x)*m,b=z+(v-z)*m;put(rock,block(-l/k/2-.4,l/k/2+.4,-6,6.5,-1.1,1.1),a,natural(a,b),b,turn);blocks.push([a,b,l/k/2+.4,1.1,turn])}put(rock,block(-4,4,-8,10,-4,4),u,natural(u,v),v,turn)})
  // Houses down the south slope, along its lines of height, and trees.
  const dice=random(1878),town=[];let tries=0
  while(town.length<230&&tries++<6000){
    const x=112+dice()*280,z=-150+dice()*300;if(level(x,z)!==null||town.some(t=>Math.hypot(t[0]-x,t[1]-z)<13))continue
    const a=natural(x+6,z)-natural(x-6,z),b=natural(x,z+6)-natural(x,z-6);if(Math.hypot(a,b)/12>.62)continue
    const w=6+dice()*3,d=8+dice()*5;town.push([x,z]);house(x,z,natural(x,z)-.6,w,d,3.6+dice()*3,Math.atan2(a,b)*180/pi+90+(dice()<.4?90:0),plaster,.2)
  }
  for(const [material,list] of parts){for(const g of list)if(g.attributes.uv)g.deleteAttribute('uv');old.add(solid(merged(list),material))}
  const crown=detail=>{const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position;g.deleteAttribute('uv');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*Math.sin(x*5+y*3)+.13*Math.sin(z*6-y*4)+(detail>3?.05*Math.sin(x*17+z*13)*Math.sin(y*19):0);p.setXYZ(i,x*k,y*k*.8,z*k)}g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(p.array),3));g.normalizeNormals();return g}
  const stem=new T.CylinderGeometry(.09,.15,1,6,1,true).translate(0,.5,0).toNonIndexed();stem.deleteAttribute('uv')
  function wood(list,where,detail=2){
    const a=new T.InstancedMesh(crown(detail),leaf,list.length),b=new T.InstancedMesh(stem,bark,list.length),m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color()
    list.forEach(([x,y,z,r,h],i)=>{q.setFromAxisAngle(T.Object3D.DEFAULT_UP,x*7);a.setMatrixAt(i,m.compose(new T.Vector3(x,y+h,z),q,new T.Vector3(r,r*.9,r)));a.setColorAt(i,c.setHSL(.2+.05*Math.sin(x),.12,.78+.2*Math.sin(z*3)));b.setMatrixAt(i,m.compose(new T.Vector3(x,y-.3,z),q,new T.Vector3(r*.9,h+.3,r*.9)))})
    for(const o of [a,b]){o.castShadow=true;o.receiveShadow=true;where.add(o)}
  }
  const trees=(count,before)=>{const list=[];for(let i=0;list.length<count&&i<count*8;i++){const x=-390+dice()*780,z=-390+dice()*780;if(level(x,z,!before)!==null||before&&(town.some(t=>Math.hypot(t[0]-x,t[1]-z)<8)||blocks.some(b=>Math.hypot(b[0]-x,b[1]-z)<Math.max(b[2],b[3])+3))||rows(x,z)!==null)continue;const r=1.3+dice()*1.8;list.push([x,natural(x,z),z,r,r*1.1+dice()])}return list}
  wood(trees(420,true),old)
  // Today: the grid of foundations with its steps, two pines, and the walls that stand around.
  const base=[];for(let i=0;i<12;i++){const x=-16.4+i*2.98;base.push(block(x-.55,x+.55,-.4,.95+.35*Math.sin(i*2.3),-15.6,15.6))}for(let i=0;i<11;i++){const z=-15+i*3;base.push(block(-16.9,16.9,-.4,.85+.3*Math.sin(i*1.7),z-.5,z+.5))}
  for(let i=0;i<3;i++)base.push(block(-18.2+i*.4,-9,-.2,.26*(i+1),15.6-i*.4,17.4-i*.4),block(-19+i*.4,-17,-.2,.26*(i+1),-15,17.4-i*.4))
  today.add(solid(merged(base),tuff));wood([[-6.5,.5,-5,5.2,9],[7.5,.5,3.5,4.4,7.6]],today,5);wood(trees(260,false),today)
  let o=NEAR*NEAR+FAR*FAR;const ruins=[],stumps=[];for(let k=data[o++];k--;){
    const line=[];for(let i=data[o++];i--;)line.push([data[o++]/10,data[o++]/10])
    line.slice(1).forEach(([u,v],i)=>{const [x,z]=line[i],l=Math.hypot(u-x,v-z),n=Math.ceil(l/7);for(let j=0;j<n;j++){const m=(j+.5)/n,a=x+(u-x)*m,b=z+(v-z)*m;if(inside(terraces[0].edge,a,b)&&Math.max(Math.abs(a),Math.abs(b))<19)continue;const turn=-Math.atan2(v-z,u-x);ruins.push(block(-l/n/2-.2,l/n/2+.2,-2.5,1.2+.8*Math.abs(Math.sin(a*.9+b)),-.42,.42).rotateY(turn).translate(a,today_(a,b),b));stumps.push([a,b,l/n/2+.2,.42,turn*180/pi])}})
  }
  function today_(x,z){return level(x,z,true)??natural(x,z)}
  today.add(solid(merged(ruins),rock))
  const ruinTheatre=new T.Mesh(bowl,rock);rock.side=T.DoubleSide;ruinTheatre.receiveShadow=true;ruinTheatre.position.y=.5;today.add(ruinTheatre)
  // The sky, paler towards the horizon.
  const sky=new T.Mesh(new T.SphereGeometry(9500,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.86,.89,.88),vec3(.36,.56,.8),pow(clamp(h*1.5+.02,0.,1.),.6)),1.);}'}));group.add(sky)
  const meets=(list,x,z)=>list.some(([a,b,w,d,turn])=>{const t=turn*pi/180,u=x-a,v=z-b,c=Math.cos(t),s=Math.sin(t);return Math.abs(u*c-v*s)<w+.3&&Math.abs(u*s+v*c)<d+.3})
  const box=(x,z,w,d,y,h)=>new T.Box3(new T.Vector3(x-w,y,z-d),new T.Vector3(x+w,y+h,z+d)),spots={hill:[['athena',box(-103,2,13,9,19,10)],['theatre',box(-95,72,60,24,-20,30)],['palaces',box(-150,-83,32,16,28,8)]],remains:[['remains',box(0,0,18,17,-1,2)]]}
  return {group,boxes:state=>spots[state]||[],
    show(state){group.visible=state==='hill'||state==='remains';old.visible=state==='hill';today.visible=state==='remains'},
    height(x,z){
      if(Math.max(Math.abs(x),Math.abs(z))>380)return null
      if(old.visible)return meets(blocks,x,z)?null:level(x,z)??natural(x,z)+rough(x,z)
      if(Math.abs(x)<17.6&&Math.abs(z)<16.2)return .95
      return meets(stumps,x,z)?null:level(x,z,true)??natural(x,z)+rough(x,z)
    },
    dispose(){for(const x of [grass,rock,marble,plaster,tile,tuff,paving,leaf,bark,sky.material])x.dispose()}}
}
