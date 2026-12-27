import * as T from 'three'
import {airscrew,block,hoop,inline,lathe,person,pipe,plate,sides} from './earlyPlaneParts.js'
import {named,merged,stamped} from './partMarks.js'
// The parts that a tap on a model can name
boat=named('gondola',boat);warCar=named('gondola',warCar);cabin=named('gondola',cabin);saloon=named('gondola',saloon);pod=named('enginecar',pod)
gun=named('mg',gun);vanes=named('rudder',vanes);cross=named('fin',cross);boxes=named('fin',boxes);keel=named('keel',keel)
lattice=named('keel',lattice);outrigger=named('airscrew',outrigger);basket=named('gondola',basket);spyBasket=named('gondola',spyBasket)

// Gondolas, engine cars, fins and fittings of the airships of src/airships.js. x counts in metres from the nose to the stern, y up, z to starboard.
// Every part carries its colour in its corners, so that a whole ship is one mesh of matt things, one of metal and one of glass, besides the hull and the propellers.
const TAU=2*Math.PI,rad=Math.PI/180,lerp=(a,b,u)=>a+(b-a)*u,clamp=v=>Math.min(1,Math.max(0,v))
const shades={
  frame:['#7f7d75',1],alloy:['#a3a9ab',1],steel:['#8d9499',1],wire:['#565b5e',1],engine:['#3c4042',1],brass:['#c9a24a',1],copper:['#a06a45',1],rust:['#5a4538',1],comb:['#5b5446',1],
  dark:['#1d1f21',0],glass:['#1f2c34',2],green:['#1f8a52',2],red:['#9c2a22',2],lamp:['#e9e4cf',2],white:['#dcdad0',0],wood:['#8a6238',0],floor:['#6b5236',0],leather:['#4c2f1b',0],canvas:['#8f8468',0],rubber:['#26272a',0],
  skin:['#c99a78',0],coat:['#4d3c2a',0],suit:['#2c3140',0],trousers:['#2c3140',0],scarf:['#d8d2c0',0],hair:['#33231a',0],wicker:['#a88149',0],curtain:['#b9a98a',0],plane:['#b8bfc3',0],yellow:['#d9a520',0]
}
const kinds=[{roughness:.75,metalness:0},{roughness:.4,metalness:.55},{roughness:.1,metalness:.3}]

/** The tools with which the parts are built. more: further colours, such as those of the covering. rim(x, degrees from the keel, metres off the hull) is a place on the hull. */
export function airshipKit({L,group,props,own,fine,more,rim}){
  const heaps=[[],[],[]],tones={...shades,...more},at=([x,y,z])=>new T.Vector3(L/2-x,y,z)
  const add=(g,name)=>{
    const [colour,kind]=tones[name],c=new T.Color(colour),n=g.attributes.position.count
    g.deleteAttribute('uv');if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
    g.setAttribute('color',new T.Float32BufferAttribute(Float32Array.from({length:n*3},(_,i)=>i%3?i%3<2?c.g:c.b:c.r),3));heaps[kind].push(stamped(g))
  }
  // Closed bodies turn their faces outwards.
  const solid=(points,index)=>{
    const flat=points.flatMap(p=>at(p).toArray()),g=new T.BufferGeometry()
    let volume=0
    for(let i=0;i<index.length;i+=3){const [a,b,c]=[0,1,2].map(j=>index[i+j]*3);volume+=flat[a]*(flat[b+1]*flat[c+2]-flat[b+2]*flat[c+1])+flat[a+1]*(flat[b+2]*flat[c]-flat[b]*flat[c+2])+flat[a+2]*(flat[b]*flat[c+1]-flat[b+1]*flat[c])}
    g.setAttribute('position',new T.Float32BufferAttribute(flat,3));g.setIndex(volume<0?index.toReversed():index);g.computeVertexNormals()
    return g
  }
  const bar=(a,b,r,name,around=6,flat=1)=>{
    const from=at(a),to=at(b),way=to.clone().sub(from),g=new T.CylinderGeometry(r,r,way.length(),around,1,r<.03)
    if(flat!==1)g.scale(flat,1,1)
    add(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.normalize())).translate(...from.add(to).multiplyScalar(.5).toArray()),name)
  }
  const ball=(p,r,name,scale=[1,1,1],around=18)=>add(new T.SphereGeometry(r,around,Math.ceil(around*.66)).scale(...scale).translate(...at(p).toArray()),name)
  // Rows of [x, half width, half height, height of the middle], with rounded corners
  const body=({s,shift=0,square=2,around=20,skin})=>{
    const points=[],index=[],e=2/square,f=v=>Math.sign(v)*Math.abs(v)**e
    for(const [x,w,h,y] of s)for(let i=0;i<around;i++){const a=i/around*TAU;points.push([x,y+h*f(Math.sin(a)),shift+w*f(Math.cos(a))])}
    for(let r=1;r<s.length;r++)for(let i=0;i<around;i++){const a=(r-1)*around+i,b=(r-1)*around+(i+1)%around;index.push(a,b,b+around,a,b+around,a+around)}
    const e2=(s.length-1)*around;for(let i=1;i<around-1;i++)index.push(0,i+1,i,e2,e2+i,e2+i+1)
    add(solid(points,index),skin)
  }
  const kit={L,at,add,solid,bar,ball,body,group,props,own,fine,rim}
  kit.pair=(x,y,r,blades)=>airscrew(kit,{x,y,r,blades,wood:blades===2,hub:r*.075,cone:blades===2?undefined:r*.13})
  kit.finish=()=>heaps.forEach((list,i)=>{
    if(!list.length)return
    const mesh=new T.Mesh(own(merged(list)),own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,shadowSide:T.BackSide,...kinds[i]})))
    for(const g of list)g.dispose()
    mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  })
  return kit
}

// The shell of a gondola: seen from above an oval with exponent `p` at the bow and `tail` at the stern, rows of [share of the height, width, length] from the bottom up.
// roof(x) gives the height of the upper edge where it follows the hull. Places on it: spot(metres around it from the bow, share of the height, side, metres off it).
function shell(k,{x,y,z=0,l,w,h,p=3,tail=p,rows,name,roof,open}){
  const low=y-h/2,oval=a=>{const c=Math.cos(a),q=Math.sin(a),e=2/(c>0?p:tail);return [Math.sign(c)*Math.abs(c)**e*l/2,Math.abs(q)**e*w/2]}
  // Half of the plan, first closely along the curve, then in steps of one length: rows of [metres from the bow, x, z]
  const close=[[0,...oval(0)]],step=([t,a,b],c,d)=>[t+Math.hypot(c-a,d-b),c,d]
  for(let i=1;i<=900;i++)close.push(step(close.at(-1),...oval(i/900*Math.PI)))
  const find=(list,t)=>{const i=Math.min(list.length-1,Math.max(1,list.findIndex(r=>r[0]>=t))),[a,b]=[list[i-1],list[i]],u=clamp((t-a[0])/(b[0]-a[0]||1));return a.map((v,j)=>lerp(v,b[j],u))}
  const half=k.fine?26:12,long=close.at(-1)[0],plan=Array.from({length:half+1},(_,i)=>{const [,a,b]=find(close,long*i/half);return [long*i/half,a,b]})
  const scale=v=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=v)),[a,b]=[rows[i-1],rows[i]],u=clamp((v-a[0])/(b[0]-a[0]));return [lerp(a[1],b[1],u),lerp(a[2]??a[1],b[2]??b[1],u)]}
  // Every place lies on the faces of the shell itself, so that panes neither sink in nor float.
  const spot=(t,v,side=1,off=0)=>{
    const [,ox,oz]=find(plan,t),[sw,sl]=scale(v),e=long/half/2,[,ax,az]=find(plan,Math.max(0,t-e)),[,bx,bz]=find(plan,Math.min(long,t+e)),n=Math.hypot(bx-ax,bz-az)||1,X=x-ox*sl
    return [X-(bz-az)/n*off,lerp(low,roof?roof(X):y+h/2,v),z+side*(oz*sw-(bx-ax)/n*off)]
  }
  const points=[],index=[],many=half*2,round=i=>i<=half?[plan[i][0],1]:[plan[many-i][0],-1]
  for(const [v] of rows)for(let i=0;i<many;i++)points.push(spot(round(i)[0],v,round(i)[1]))
  for(let r=1;r<rows.length;r++)for(let i=0;i<many;i++){const a=(r-1)*many+i,b=(r-1)*many+(i+1)%many;index.push(a,b,b+many,a,b+many,a+many)}
  for(const [r,first] of open?[[0,0]]:[[0,0],[1,(rows.length-1)*many]]){const m=points.push([x,r?spot(long/2,1)[1]:low,z])-1;for(let i=0;i<many;i++)index.push(...r?[first+i,first+(i+1)%many,m]:[first+(i+1)%many,first+i,m])}
  k.add(k.solid(points,index),name)
  return {spot,long,ts:plan.map(r=>r[0]),vs:rows.map(r=>r[0]),reach:X=>close.find(([,ox])=>x-ox>=X)?.[0]??long}
}
/** One window on a shell, from t0 to t1 around it, with its frame. blind: height of a curtain. */
function pane(k,s,t0,t1,v0,v1,side,{name='frame',thick=.025,bars=0}={}){
  const cut=(a,b,list)=>[a,...list.filter(v=>v>a+.01&&v<b-.01),b],T=cut(t0,t1,s.ts),V=cut(v0,v1,s.vs),g=[],index=[],m=V.length,q=(t,v)=>s.spot(t,v,side,.025)
  for(const t of T)for(const v of V)g.push(s.spot(t,v,side,.02))
  for(let i=1;i<T.length;i++)for(let j=1;j<m;j++){const a=(i-1)*m+j-1;index.push(a,a+1,a+m+1,a,a+m+1,a+m)}
  k.add(k.solid(g,index),'glass')
  if(!k.fine)return
  for(const v of [v0,v1])for(let i=1;i<T.length;i++)k.bar(q(T[i-1],v),q(T[i],v),thick,name,4)
  for(let i=0;i<=bars+1;i++){const t=lerp(t0,t1,i/(bars+1));for(let j=1;j<m;j++)k.bar(q(t,V[j-1]),q(t,V[j]),i%(bars+1)?thick*.6:thick,name,4)}
}
/** A line around a shell at the height v, or upright at t. */
const band=(k,s,v,r,name,from=0,to=s.long,off=.01)=>{const n=k.fine?22:10;for(const side of [1,-1])for(let i=0;i<n;i++)k.bar(s.spot(lerp(from,to,i/n),v,side,off),s.spot(lerp(from,to,(i+1)/n),v,side,off),r,name,4)}
const upright=(k,s,t,r,name,to=1)=>{for(const side of [1,-1])for(let i=0;i<5;i++)k.bar(s.spot(t,i/5*to,side,.004),s.spot(t,(i+1)/5*to,side,.004),r,name,3)}
/** A door with handle and steps. */
function hatch(k,s,t,w,v0,v1,side=-1){
  const q=(a,v)=>s.spot(a,v,side,.02);k.bar(q(t,v0),q(t,v1),.018,'dark',4);k.bar(q(t+w,v0),q(t+w,v1),.018,'dark',4);k.bar(q(t,v1),q(t+w,v1),.018,'dark',4);k.bar(q(t,v0),q(t+w,v0),.018,'dark',4);const a=q(t+w*.8,(v0+v1)/2);k.bar(a,[a[0]+.14,a[1],a[2]+side*.03],.018,'brass',6)
}
export function ladder(k,a,b,wide=.32,name='alloy',across=[0,0,1]){
  const l=Math.hypot(...a.map((v,i)=>v-b[i])),n=Math.max(2,Math.round(l/.34)),q=(p,s)=>p.map((v,i)=>v+across[i]*s*wide/2)
  for(const s of [1,-1])k.bar(q(a,s),q(b,s),.022,name,5)
  for(let i=1;i<n;i++){const p=a.map((v,j)=>lerp(v,b[j],i/n));k.bar(q(p,1),q(p,-1),.015,name,5)}
}
/** The bag of air below a gondola that takes the shock of landing, in its net. */
function cushion(k,[x,y,z],r,name='leather'){
  k.ball([x,y-r*.62,z],r,name,[1.15,.78,1],20)
  if(k.fine)for(let i=0;i<6;i++){const a=i/6*Math.PI,q=j=>{const b=(j/14)*TAU;return [x+Math.cos(b)*Math.cos(a)*r*1.16,y-r*.62+Math.sin(b)*r*.79,z+Math.cos(b)*Math.sin(a)*r*1.01]};for(let j=0;j<14;j++)k.bar(q(j),q(j+1),.012,'canvas',3)}
}
/** Struts in pairs from the shell of a car to the hull, with crossed wires. */
function hang(k,s,{x,z,y,l,w,h,deg,r=.05,pairs=2,name='frame'}){
  const half=Math.min(20,w*.62/Math.max(4,-k.rim(x,0,0)[1])/rad*1.5)
  for(const side of [1,-1]){
    const feet=[],tops=[]
    for(let i=0;i<pairs;i++){const X=x+lerp(-.34,.34,pairs>1?i/(pairs-1):.5)*l,foot=s.spot(s.reach(X),.86,side,-.02);feet.push(foot);tops.push(X);for(const e of [-.09,.09])k.bar(foot,k.rim(X+e*l,deg+side*half,-.15),r,name,8,1.8)}
    if(k.fine)for(let i=1;i<pairs;i++){k.bar(feet[i-1],k.rim(tops[i],deg+side*half,-.1),.012,'wire',3);k.bar(feet[i],k.rim(tops[i-1],deg+side*half,-.1),.012,'wire',3)}
  }
}
/** Rails along the bottom by which the ground crew held a car. */
function rails(k,s,from,to,v=.06){
  const n=6;for(const side of [1,-1]){const q=(i,off)=>{const p=s.spot(lerp(from,to,i/n),v,side,off);return [p[0],p[1]-off*.6,p[2]]};for(let i=0;i<=n;i++){k.bar(q(i,0),q(i,.16),.014,'steel',4);if(i<n)k.bar(q(i,.16),q(i+1,.16),.02,'steel',6)}}
}
const wheelOf=(k,[x,y,z],r)=>{hoop(k,[x,y,z],r,.022,'wood','x',24);for(let i=0;i<4;i++){const a=i/4*Math.PI,c=Math.cos(a)*r*1.18,s=Math.sin(a)*r*1.18;k.bar([x,y-s,z-c],[x,y+s,z+c],.012,'wood',5)}}

// An open boat of aluminium with its engines, tanks, wheels and crew, as below the ships until 1914
function boat(k,{x,deg,l,w,h,gap,motors,cylinders,front}){
  const [,y0]=k.rim(x,deg,gap),y=y0-h/2,name='car',low=y-h/2,rim=low+h*.82
  const s=shell(k,{x,y:low+h*.41,l,w,h:h*.82,p:2.7,rows:[[0,.34,.62],[.05,.52,.74],[.2,.76,.87],[.45,.93,.96],[.75,.99,.995],[1,1,1]],name,open:true})
  band(k,s,1,.045,'frame',0,s.long,0);band(k,s,.5,.012,'frame')
  const deck=[];for(const side of [1,-1])for(let i=0;i<12;i++){const p=s.spot(s.long*(side>0?i:12-i)/12,.24,side);deck.push([p[0],low+h*.2,p[2]])}
  plate(k,deck,.03,'floor')
  hang(k,s,{x,z:0,y,l,w,h,deg:0,r:.045,pairs:l>7?3:2});cushion(k,[x,low+.1,0],w*.3)
  if(!k.fine){for(let i=0;i<motors;i++)block(k,[x+(i-(motors-1)/2)*1.9,low+h*.55,0],[1.4,.7,.6],'engine');return}
  for(let i=1;i<9;i++)upright(k,s,s.long*i/9,.013,'frame')
  for(const e of [-.3,.3])for(const q of [1,-1])k.bar([x+e*l,low+.05,q*w*.24],[x+e*l*.4,low-.22,q*w*.24],.02,'steel',6)
  for(const q of [1,-1])k.bar([x-l*.12,low-.22,q*w*.24],[x+l*.12,low-.22,q*w*.24],.025,'wood',6)
  // Engines, each with its radiator, flywheel and shafts to the propellers at the hull
  const floor=low+h*.21
  for(let i=0;i<motors;i++){
    const X=x+(front?.8:.2)+(i-(motors-1)/2)*2.7,big=cylinders>4
    inline(k,{x:X-.7,y:floor+.34,n:cylinders,pitch:big?.19:.24,r:big?.075:.095,h:.42,l:cylinders*(big?.19:.24)+.2,base:.17,fins:0,jacket:'steel',cap:'brass',shaft:.3})
    lathe(k,[X-.98,floor+.34,0],[[0,.01],[0,.3],[.08,.3],[.08,.01]],'steel',26)
    const r=[X-1.18,floor+.55,0];block(k,r,[.12,.75,w*.42],'comb');for(const q of [1,-1]){block(k,[r[0],r[1],q*w*.215],[.15,.8,.04],'brass');block(k,[r[0],r[1]+q*.39,0],[.15,.05,w*.45],'brass')}
    lathe(k,[X+.85,floor+.75,0],[[0,.01],[.02,.16],[.5,.16],[.52,.01]],'brass',18)
  }
  if(front){
    const X=x-l*.36;for(const [a,z] of [[0,.36],[0,-.36]]){k.bar([X+a,floor,z],[X+a,floor+1.0,z],.03,'alloy',8);wheelOf(k,[X+a+.05,floor+.98,z],.24)}
    block(k,[X-.25,floor+1.05,0],[.06,.3,w*.5],'wood');for(let i=0;i<4;i++)k.bar([X-.21,floor+1.07,(i-1.5)*.2],[X-.19,floor+1.07,(i-1.5)*.2],.07,'white',12)
    person(k,[X+.62,floor+.93,-.36,'stand','suit',[.5,.13]]);person(k,[X+.62,floor+.93,.4,'stand','suit',[.5,.13]])
  }
  person(k,[x+l*.36,floor+.93,.12,'stand','suit',[.3,.05]])
  ladder(k,[x+l*.24,rim-.2,-w*.12],[x+l*.19,k.rim(x+l*.19,0,0)[1],-w*.12])
  // Hand rail of rope around the crew
  for(const q of [1,-1]){const top=i=>{const p=s.spot(s.long*lerp(.06,.94,i/8),1,q);return [p[0],rim+.42,p[2]]};for(let i=0;i<=8;i++){const p=top(i);k.bar([p[0],rim,p[2]],p,.012,'steel',4);if(i<8)k.bar(p,top(i+1),.012,'canvas',4)}}
}
// A closed car of the war: a glazed bridge in front of an engine room, or an engine room alone
function warCar(k,{x,deg,l,w,h,gap,bridge,pusher,guns}){
  const [,y0]=k.rim(x,deg,gap),y=y0-h/2,low=y-h/2
  const s=shell(k,{x,y,l,w,h,p:bridge?2.6:2.3,tail:1.7,rows:[[0,.4,.8],[.05,.62,.9],[.18,.86,.96],[.4,1,1],[.72,.99,.99],[.92,.9,.96],[1,.7,.88]],name:'car'})
  hang(k,s,{x,z:0,y,l,w,h,deg:0,r:.055,pairs:l>8?4:2});cushion(k,[x-l*.22,low+.1,0],w*.27)
  const step=.72,end=bridge?Math.min(s.long*.44,5.6):0
  for(const side of [1,-1]){
    // The panes run around the bow of the bridge, larger in front.
    for(let t=.03;t+step<end+.05;t+=step)pane(k,s,t,t+step*.92,.5,.82,side)
    const from=bridge?s.long*.56:s.long*.2,many=bridge?2:3;for(let i=0;i<many;i++)pane(k,s,from+i*1.35,from+i*1.35+.62,.52,.78,side,{bars:1})
  }
  // Radiators above the engine room, exhaust pipes and louvres
  const X=x+l*(bridge?.2:-.1);for(const q of [1,-1])block(k,[X,y+h*.46,q*w*.26],[.16,.62,w*.34],'comb')
  if(!k.fine)return
  for(const q of [1,-1]){const at=[X,y+h*.46,q*w*.26];for(const e of [1,-1]){block(k,[at[0],at[1]+e*.32,at[2]],[.2,.05,w*.36],'alloy');block(k,[at[0],at[1],at[2]+e*w*.175],[.2,.66,.04],'alloy')}}
  band(k,s,.4,.014,'frame');band(k,s,.88,.014,'frame');for(let i=1;i<10;i++)upright(k,s,s.long*i/10,.01,'frame',.45);rails(k,s,s.long*.2,s.long*.7)
  for(const side of [1,-1]){for(let i=0;i<7;i++){const t=s.long*.76+i*.13;k.bar(s.spot(t,.42,side,.01),s.spot(t,.6,side,.01),.02,'dark',4)}
    const p=s.spot(s.long*.68,.8,side);pipe(k,[p,[p[0]+.2,p[1]+.1,p[2]+side*.25],[p[0]+1.6,p[1]+.16,p[2]+side*.3],[p[0]+2,p[1]+.3,p[2]+side*.3]],.075,'rust',5,9)}
  hatch(k,s,s.long*.47,.62,.12,.84);ladder(k,[x+l*.02,y+h*.42,0],[x+l*.02,k.rim(x+l*.02,0,-.1)[1],0]);if(pusher)lathe(k,[x+l*.44,y,0],[[0,.32],[.5,.24],[l*.06+.75,.11]],'alloy',18)
  if(guns)for(const side of [1,-1])gun(k,s.spot(bridge?end+.3:s.long*.3,.84,side,.05),side)
}
/** A machine gun on its post. */
function gun(k,[x,y,z],side=0){
  const w=side?[.05,-.06,side*.98]:[-.98,.16,0],p=u=>[x+w[0]*u,y+.32+w[1]*u,z+w[2]*u]
  k.bar([x,y,z],[x,y+.28,z],.025,'steel',7);k.bar(p(-.18),p(.32),.045,'dark',8);k.bar(p(.32),p(.92),.05,'engine',12);k.bar(p(.92),p(1.02),.02,'dark',8);k.bar(p(-.3),p(-.18),.02,'wood',6);k.bar([x-.1,y+.24,z+.1],[x+.1,y+.24,z+.1],.07,'canvas',10)
}
// A streamlined pod for one engine: radiator with shutters at the bow, exhaust pipes, struts, ladder and rails. big: the clad pods from 1924 on
function pod(k,{x,deg,l,w,h,gap,prop,blades,pull,big,small,both}){
  const [,cy,z]=k.rim(x,deg,gap+h/2),y=cy,X=u=>x+(u-.5)*l
  const form=[[0,.3],[.015,.46],[.05,.62],[.12,.8],[.24,.95],[.38,1],[.55,.97],[.72,.8],[.86,.53],[.95,.3],[1,.17]],rows=pull?form.map(([u,r])=>[1-u,r]).reverse():form,size=u=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=u)),[a,b]=[rows[i-1],rows[i]];return lerp(a[1],b[1],(u-a[0])/(b[0]-a[0]))},square=2.5
  k.body({s:rows.map(([u,r])=>[X(u),w/2*r,h/2*r,y]),shift:z,square,around:k.fine?32:16,skin:big||small?'cover':'car'})
  const e=2/square,f=v=>Math.sign(v)*Math.abs(v)**e,on=(u,a,off=0)=>{const r=size(u);return [X(u),y+f(Math.sin(a))*(h/2*r+off),z+f(Math.cos(a))*(w/2*r+off)]}
  const end=pull?0:1,d=pull?-1:1
  // Shaft and propeller
  lathe(k,[X(end),y,z],[[-.1,.17*h/2.2],[.22,.1*h/2.2]].map(([a,r])=>[d*a,r]).sort((a,b)=>a[0]-b[0]),'alloy',14)
  airscrew(k,{x:X(end)+d*.3,y,z,r:prop,blades,wood:!small,hub:prop*.075,cone:small||big?prop*.13:undefined,way:deg<0?-1:1,wide:small?1.3:1.1})
  if(both){lathe(k,[X(0)-.24,y,z],[[0,.1*h/2.2],[.34,.17*h/2.2]],'alloy',14);airscrew(k,{x:X(0)-.3,y,z,r:prop*1.12,blades,wood:true,hub:prop*.075,cone:prop*.13,way:deg<0?1:-1,wide:1.1})}
  // Struts to the hull with their feet on girders, and the ladder in its fairing
  const away=deg>=0?1:-1,t=big?.085:.05
  if(!small)for(const u of [.24,.66])for(const s of [1,-1]){const foot=on(u,Math.PI/2-s*.75);k.bar(foot,k.rim(X(u)+(u<.5?-1:1)*l*.1,deg+s*Math.min(16,58/Math.max(4,-k.rim(x,0,0)[1])*1.7),-.2),t,big?'cover':'frame',8,2.2);k.bar(foot,k.rim(X(u)+(u<.5?1:-1)*l*.12,deg+s*4,-.2),t*.8,big?'cover':'frame',8,2)}
  else for(const u of [.2,.75])for(const s of [1,-1])k.bar(on(u,Math.PI*(away>0?1:0)+s*.5),k.rim(X(u),deg+s*9,-.1),.05,'frame',8,1.6)
  if(!pull&&!small&&!both)k.ball([X(.02),y,z],h*.17,'comb',[.3,1,1],18)
  if(small)return
  const windows=[[.3,.42],[.47,.59]];for(const s of [0,Math.PI])for(const [a,b] of windows){
    const q=(u,v)=>on(u,s?Math.PI-v:v,.03),g=[q(a,.18),q(b,.18),q(b,.5),q(a,.5)],net=[],index=[]
    for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){net.push(q(lerp(a,b,i/4),lerp(.18,.5,j/4)));if(i&&j){const n=(i-1)*5+j-1;index.push(n,n+1,n+6,n,n+6,n+5)}}
    k.add(k.solid(net,index),'glass');if(k.fine)for(let i=0;i<4;i++)k.bar(g[i],g[(i+1)%4],.02,'frame',4)
  }
  if(!k.fine)return
  const ring=(u,r,name)=>{for(let i=0;i<24;i++)k.bar(on(u,i/24*TAU,.004),on(u,(i+1)/24*TAU,.004),r,name,3)}
  for(const u of [.13,.27,.45,.62,.78])ring(u,.011,'frame')
  if(!both)hoop(k,[X(pull?1:0)-(pull?-.01:.01),y,z],h*.18,.04,'alloy');if(!pull&&!both)for(let i=-3;i<=3;i++){const a=i*h*.045,b=Math.sqrt(Math.max(0,(h*.16)**2-a*a));k.bar([X(0)-.09,y-b,z+a],[X(0)-.09,y+b,z+a],.018,'alloy',4)}
  for(const s of [0,Math.PI]){
    for(let i=0;i<8;i++){const u=.63+i*.016;k.bar(on(u,s?Math.PI+.1:-.1,.012),on(u,s?Math.PI-.42:.42,.012),.022,'dark',4)}
    // Exhaust, blackened, along the upper side
    const q=(u,o)=>on(u,s?Math.PI-.85:.85,o);pipe(k,[q(.36,0),q(.39,.12),q(.6,.16),q(.76,.24)],.07*h/2.2,'rust',5,9)
    for(let i=0;i<5;i++){const a=on(.28+i*.09,s?Math.PI+.95:-.95),b=on(.28+(i+1)*.09,s?Math.PI+.95:-.95),o=p=>[p[0],p[1]-.12,p[2]+(s?-.1:.1)];k.bar(a,o(a),.014,'steel',4);k.bar(o(a),o(b),.02,'steel',5);if(i===4)k.bar(b,o(b),.014,'steel',4)}
  }
  const foot=on(.4,Math.PI/2);ladder(k,foot,k.rim(X(.4),deg,-.1),.3,'alloy',[1,0,0])
  cushion(k,on(.42,-Math.PI/2),h*.14)
}
// The gondola with bridge and cabins against the hull, from the Bodensee to the Zeppelin NT
function cabin(k,{x,l,w,h,gap,bridge,modern,rooms}){
  const [,y0]=k.rim(x,0,gap),y=y0-h/2,low=y-h/2,roof=X=>Math.max(k.rim(X,0,-.12)[1],low+h*.7)
  const s=shell(k,{x,y,l,w,h,p:modern?2.3:2.8,tail:modern?1.9:2.2,rows:modern?[[0,.36,.7],[.06,.6,.85],[.2,.86,.95],[.42,1,1],[.7,1,.97],[1,.86,.86]]:[[0,.62,.93],[.05,.8,.97],[.16,.95,.995],[.32,1,1],[.8,.99,.985],[1,.93,.94]],name:'cover',roof})
  const v0=modern?.34:.4,v1=modern?.78:.74,front=bridge?s.long*.94:s.long*(modern?.86:.27),n=Math.round(front/(modern?1.35:bridge?.85:.95))
  for(const side of [1,-1]){
    for(let i=0;i<n;i++)pane(k,s,front*(i+.03)/n,front*(i+.95)/n,v0,v1,side,{name:modern?'dark':'frame',thick:modern?.02:.03,bars:modern||bridge?0:1})
    if(rooms){const from=s.long*.33,to=s.long*.78;for(let i=0;i<rooms;i++){const a=lerp(from,to,(i+.14)/rooms),b=lerp(from,to,(i+.86)/rooms);pane(k,s,a,b,.42,.74,side,{bars:1});if(k.fine)for(const [c,d] of [[a+.05,a+.22],[b-.22,b-.05]]){const g=[[c,.44],[d,.44],[d,.72],[c,.72]].map(([t,v])=>s.spot(t,v,side,.028));k.add(k.solid(g,[0,1,2,0,2,3]),'curtain')}}
      pane(k,s,s.long*.82,s.long*.82+.8,.46,.72,side)}
  }
  if(!k.fine)return {s,low}
  if(!modern){band(k,s,.34,.016,'frame');band(k,s,.8,.016,'frame');rails(k,s,s.long*.08,s.long*.7,.04)
    for(let i=1;i<18;i++)upright(k,s,s.long*i/18,.008,'frame',.38)
    for(const side of [1,-1])for(let i=0;i<(rooms||3);i+=2){const p=s.spot(s.long*(.36+i*.05),.9,side);k.ball(p,.13,'cover',[1.5,.8,.8],10)}}
  if(!bridge)hatch(k,s,s.long*(modern?.6:.285),modern?.95:.8,.1,.8,-1)
  return {s,low}
}
/** A landing wheel in its fork. */
function gear(k,[x,y,z],r,name='cover'){
  k.add(new T.TorusGeometry(r*.7,r*.3,12,28).translate(...k.at([x,y,z]).toArray()),'rubber');k.bar([x,y,z-r*.24],[x,y,z+r*.24],r*.5,'alloy',16)
  for(const s of [1,-1])k.bar([x,y,z+s*r*.42],[x-.05,y+r*2.1,z+s*r*.36],r*.12,name,8,1.6);k.bar([x-.05,y+r*1.9,z],[x-.05,y+r*3,z],r*.4,name,12)
}
export const cars={boat,warCar,pod,cabin}

/** The open car of a ship without a frame, on ropes from a band around the hull, with two propellers beside it. */
export function basket(k,{x,l,w,h,gap}){
  const y0=k.rim(x,0,gap)[1],low=y0-h,s=shell(k,{x,y:low+h/2,l,w,h,p:3,tail:3,rows:[[0,.6,.86],[.1,.82,.94],[.4,1,1],[1,1,1]],name:'alloy',open:true}),floor=low+.15
  band(k,s,1,.04,'wood',0,s.long,0);if(k.fine)for(let i=1;i<10;i++)upright(k,s,s.long*i/10,.014,'steel')
  const deck=[];for(const side of [1,-1])for(let i=0;i<12;i++){const p=s.spot(s.long*(side>0?i:12-i)/12,.12,side);deck.push([p[0],floor,p[2]])}
  plate(k,deck,.03,'floor')
  // Ropes in a fan to the band, each split in two on its way
  const n=k.fine?7:4,half=k.L*.24;let last
  for(const side of [1,-1]){last=null;for(let i=0;i<n;i++){
    const u=i/(n-1)*2-1,foot=s.spot(s.reach(x+u*l*.46),1,side),knot=[x+u*(l*.46+half*.42),y0+gap*.42,side*w*1.15];k.bar(foot,knot,.018,'canvas',4)
    for(const e of [-1,1]){const top=k.rim(x+u*half+e*half/n*.5,side*62,.09);k.bar(knot,top,.012,'canvas',3);if(last)k.bar(last,top,.05,'seam',4);last=top}
  }}
  for(const e of [-1,1]){
    const X=x+l*.12+e*1.1;inline(k,{x:X-.6,y:floor+.42,n:4,pitch:.24,r:.09,h:.4,l:1.15,base:.17,fins:0,jacket:'steel',cap:'brass',shaft:.2})
    // Its propeller stands on a frame above the edge and is driven by a shaft
    const hub=[x+l*.12+.1,low+h+1.5,e*(w/2+1.5)];airscrew(k,{x:hub[0]+.25,y:hub[1],z:hub[2],r:1.75,blades:4,wood:false,hub:.13,way:e,wide:1.4});lathe(k,hub,[[-.25,.05],[-.2,.13],[.2,.13],[.25,.05]],'alloy',14)
    for(const a of [-.9,.9])k.bar([hub[0]+a,low+h,e*w*.48],hub,.035,'steel',7);k.bar([hub[0],low+h,-e*w*.3],hub,.03,'steel',7);k.bar([X,floor+.5,e*.1],hub,.026,'steel',6)
  }
  block(k,[x-l*.02,floor+.7,0],[.14,.9,w*.6],'comb')
  if(k.fine){for(const [a,z] of [[-.4,.35],[-.33,-.35],[-.2,.3],[-.12,-.3],[.36,.2]])person(k,[x+a*l,floor+.92,z,'stand',a<-.25?'suit':'leather',[.4,.1]]);wheelOf(k,[x-l*.44,floor+.95,.1],.26);ladder(k,[x+l*.3,low+h,0],[x+l*.3,k.rim(x+l*.3,0,0)[1],0],.34,'canvas')}
  cushion(k,[x,low+.05,0],w*.28)
}
/** The basket for a man who looked out below the clouds while the ship stayed in them. It hung far lower than here. */
export function spyBasket(k,x){
  const top=k.rim(x,0,-.1)[1],y=top-11,p=(a,b,c=0)=>[x+a,y+b,c];k.bar([x,top,0],p(0,1.1),.02,'wire',4)
  k.body({s:[[x-1.1,.05,.06,y],[x-.9,.26,.28,y],[x-.3,.4,.42,y],[x+.4,.36,.36,y+.02],[x+1.3,.14,.14,y+.08],[x+1.7,.03,.04,y+.1]],around:18,skin:'wicker'})
  for(const a of [-.5,.5])k.bar(p(a,.34),p(0,1.1),.014,'steel',4)
  plate(k,[p(1.2,.05,-.6),p(1.2,.05,.6),p(1.75,.05,.5),p(1.75,.05,-.5)],.03,'canvas');plate(k,[p(1.2,0),p(1.25,.65),p(1.75,.6),p(1.75,0)],.03,'canvas')
  if(k.fine){person(k,p(-.25,.32,0));for(const a of [-.7,-.1,.4])hoop(k,p(a,0),.4-Math.abs(a+.1)*.12,.02,'floor')}
}
/** A Sparrowhawk, 6.3 metres long, hanging from the trapeze below the hangar of the Akron or the Macon. */
export function scoutPlane(k,x){
  const top=k.rim(x,0,0)[1],y=top-6.2,p=(a,b,c=0)=>[x+a,y+b,c]
  // The opening in the belly, in the shape of a T
  for(const [a,l,w] of [[0,9,4.2],[-4.6,2.4,9]]){const g=[[a-l/2,-w/2],[a+l/2,-w/2],[a+l/2,w/2],[a-l/2,w/2]].map(([m,z])=>[x+m,k.rim(x+m,0,.05)[1],z]);plate(k,g,.05,'dark')}
  for(const s of [1,-1]){k.bar([x-.9,top,s*1.1],p(0,1.75,s*.5),.05,'alloy',6);k.bar([x+1.4,top,s*1.1],p(0,1.75,s*.5),.05,'alloy',6)}
  k.bar(p(0,1.75,-.7),p(0,1.75,.7),.045,'steel',6);k.bar(p(0,1.75),p(-.1,1.1),.04,'steel',6)
  k.body({s:[[x-2.5,.42,.42,y],[x-2.3,.52,.52,y],[x-1.5,.46,.52,y],[x-.2,.42,.55,y+.02],[x+1.2,.3,.42,y+.05],[x+3.1,.08,.16,y+.12]],around:18,skin:'plane'})
  airscrew(k,{x:x-2.62,y,z:0,r:1.35,blades:2,wood:false,hub:.1,way:-1})
  const wing=(b,half,a)=>{for(const s of [1,-1])plate(k,[p(a,b,0),p(a,b+.12,s*half),p(a+1.05,b+.12,s*half),p(a+1.15,b,0)],.09,b>.5?'yellow':'plane')};wing(.92,3.85,-1.2);wing(-.42,3.6,-.6)
  for(const s of [1,-1]){for(const e of [-.9,-.15]){k.bar(p(e+.2,-.4,s*2.5),p(e,.98,s*2.5),.03,'steel',5);k.bar(p(e,.2,s*.35),p(e,.92,s*.5),.025,'steel',5)}
    k.bar(p(-1.1,-.4,s*.3),p(-1.3,-1.15,s*.85),.05,'plane',6);k.add(new T.TorusGeometry(.24,.1,8,18).translate(...k.at(p(-1.3,-1.2,s*.9)).toArray()),'rubber')
    plate(k,[p(2.3,.15,0),p(2.5,.15,s*1.3),p(3.1,.15,s*1.2),p(3.1,.15,0)],.05,'plane')}
  plate(k,[p(2.2,.2),p(2.7,1.05),p(3.2,.95),p(3.15,.15)],.05,'red');k.ball(p(-.05,.5),.2,'dark',[1.3,.7,1],10);person(k,p(-.05,.1,0))
}
/** The small rudders of LZ 1: a pair above and below its bow and one on each side of its stern. */
export function vanes(k,xs){
  for(const x of xs)for(const s of [1,-1])for(const o of [-.55,.55]){
    const [,y,z]=k.rim(x,s*125,.9),q=(a,b)=>[x+a,y+b,z+s*o];plate(k,[q(-1.2,-.85),q(1.2,-.85),q(1.2,.85),q(-1.2,.85)],.06,'fin')
    for(const [a,b,c,d] of [[-1.2,-.85,1.2,-.85],[-1.2,.85,1.2,.85],[-1.2,-.85,-1.2,.85],[1.2,-.85,1.2,.85],[0,-.85,0,.85]])k.bar(q(a,b),q(c,d),.035,'frame',5)
    k.bar(q(0,-.8),k.rim(x+.4,s*118,-.1),.03,'frame',6);k.bar(q(0,.8),k.rim(x+.4,s*140,-.1),.03,'frame',6)
  }
}
/** Brackets at the hull that carry the propellers of the early ships, with the shaft from the engine and its gears. */
export function outrigger(k,{x,deg,off,r,blades,from,wood,strong}){
  for(const s of [1,-1]){
    const c=k.rim(x,deg*s,off),drive=[c[0]+.18,c[1],c[2]]
    airscrew(k,{x:c[0]-.24,y:c[1],z:c[2],r,blades,wood,hub:r*.09,way:s,wide:wood?1:1.5})
    lathe(k,[c[0]-.16,c[1],c[2]],[[0,.05],[.04,.15],[.42,.15],[.52,.05]],'alloy',14)
    for(const e of [-1,1])for(const q of [-1,1])k.bar(drive,k.rim(x+e*(strong?2.4:1.7),deg*s+q*7,-.1),strong?.09:.032,strong?'cover':'frame',7,strong?2.2:1.5)
    if(from){const a=[from[0],from[1],s*from[2]];k.bar(a,drive,.028,'steel',8);if(k.fine)for(const u of [.33,.66]){const p=a.map((v,i)=>lerp(v,drive[i],u));k.ball(p,.055,'brass',[1,1,1],8)}}
    if(k.fine)for(const e of [-1,1]){const p=k.rim(x+e*2.6,deg*s,-.05);k.bar(drive,p,.008,'wire',3)}
  }
}
// The keel below the early ships: a walk in a frame, covered with cloth and with panes of celluloid
export function keel(k,{from,to,deep,wide=1.5}){
  const n=Math.round((to-from)/4),low=X=>k.rim(X,0,0)[1],points=[],index=[]
  for(let i=0;i<=n;i++){const u=i/n,X=lerp(from,to,u),taper=Math.min(1,Math.min(u,1-u)*n/2+.12),q=low(X);points.push([X,q+.55,wide],[X,q-deep*taper,.05],[X,q-deep*taper,-.05],[X,q+.55,-wide]);if(i)for(let j=0;j<3;j++){const a=(i-1)*4+j;index.push(a,a+1,a+5,a,a+5,a+4)}}
  // Faces with corners of their own, so that the edge below stays sharp
  k.add(k.solid(index.map(i=>points[i]),index.map((_,i)=>i)),'cover')
  if(k.fine)for(let i=1;i<n;i++){const X=lerp(from,to,i/n);for(const s of [1,-1])k.bar([X,low(X)+.2,s*wide*.88],[X,low(X)-deep*.98,s*.06],.022,'seam',4);if(i%2){for(const s of [1,-1]){const q=(a,v)=>[X+a,lerp(low(X)+.55,low(X)-deep,v),s*(lerp(wide,.05,v)+.02)],g=[q(.8,.42),q(1.7,.42),q(1.7,.66),q(.8,.66)];k.add(k.solid(g,[0,1,2,0,2,3]),'glass')}}}
}
/** The cabin for passengers in the keel of the DELAG ships. */
export function saloon(k,{x,l}){
  const y=k.rim(x,0,0)[1],s=shell(k,{x,y:y-1.15,l,w:2.7,h:2.5,p:9,tail:9,rows:[[0,.8,.985],[.08,.96,.995],[.2,1,1],[1,1,1]],name:'cover'}),n=Math.round(l/2.1)
  for(const side of [1,-1])for(let i=0;i<n;i++){const t=1.35+(i+.12)*(l-.4)/n;pane(k,s,t,t+(l-.4)/n*.76,.4,.8,side,{name:'wood',thick:.04,bars:2});if(k.fine)for(const e of [.06,.66]){const a=t+(l-.4)/n*e*1.0,g=[[a,.44],[a+.14,.44],[a+.14,.78],[a,.78]].map(([q,v])=>s.spot(q,v,side,.03));k.add(k.solid(g,[0,1,2,0,2,3]),'curtain')}}
  if(k.fine){band(k,s,.34,.022,'wood');band(k,s,.86,.022,'wood');hatch(k,s,l*.52,.8,.06,.86,-1);const p=s.spot(l*.52+.4,.04,-1);ladder(k,[p[0],p[1]+.1,p[2]-.05],[p[0],p[1]-.75,p[2]-.35],.6,'wood',[1,0,0])}
}
/** Lattice walk between the cars of LZ 1 with the weight that ran along it to trim the ship. */
export function lattice(k,{from,to,y}){
  const n=26,w=.45,h=.7,q=(i,j)=>[lerp(from,to,i/n),y+(j?h:0),0]
  for(let i=0;i<n;i++){for(const s of [w,-w])k.bar([q(i,0)[0],y,s],[q(i+1,0)[0],y,s],.04,'frame',5);k.bar(q(i,1),q(i+1,1),.04,'frame',5);if(k.fine)for(const s of [w,-w]){k.bar([q(i,0)[0],y,s],q(i,1),.022,'frame',4);k.bar(q(i,1),[q(i+1,0)[0],y,s],.022,'frame',4)}}
  for(let i=1;i<n;i+=4)k.bar(q(i,1),k.rim(q(i,1)[0],0,-.1),.015,'wire',4)
  const m=lerp(from,to,.62);lathe(k,[m,y-1,0],[[0,.02],[.1,.3],[1.5,.3],[1.6,.02]],'dark',18);for(const e of [.3,1.3])k.bar([m+e,y-.7,0],[m+e,y,0],.02,'steel',5)
}

/** A cross of fins, each with its rudder, hinges and ribs. wires: braced, as during the war; the thick fins after it carried themselves. */
export function cross(k,{front,back,high,tip,angles,thick,wires,tabs,name='fin'}){
  const long=back-front,low=X=>-k.rim(X,0,0)[1],top=low((front+back)/2)+high-.4,lead=v=>front+(1-tip)*long*v**2+(v>.94?(v-.94)**2*long*18:0),hinge=front+long*.86,trail=v=>back+long*(.1-.05*v)-(v<.16?(.16-v)*long*.9:0)-(v>.94?(v-.94)**2*long*14:0)
  const nv=k.fine?14:6,nu=k.fine?10:5,deep=v=>lerp(thick,Math.max(.16,thick*.34),v)
  for(const deg of angles){
    const c=Math.cos(deg*rad),s=Math.sin(deg*rad),turn=(X,up,o)=>[X,up*c-o*s,up*s+o*c],height=(X,v)=>lerp(low(Math.min(X,k.L-.4))-.25,top,v)
    // Half thickness of the surface where the flight meets it at `from`
    const half=(X,v,from)=>deep(v)/2*Math.min(1,Math.sqrt(clamp((X-from)/(long*.22))))*lerp(1,.6,clamp((X-front)/long))
    const surface=(a,b,over,paint)=>{
      const points=[],index=[],row=nu*2
      for(let i=0;i<=nv;i++){const v=i/nv<.6?i/nv/.6*.9:.9+.1*(i/nv-.6)/.4,A=a(v),B=b(v);for(let j=0;j<row;j++){const u=j<=nu?j/nu:2-j/nu,side=j<=nu?1:-1,X=lerp(A,B,u**1.4);points.push(turn(X,height(X,v),side*over(X,v,A,B)))}}
      for(let i=0;i<nv;i++)for(let j=0;j<row;j++){const p=i*row+j,q=i*row+(j+1)%row;index.push(p,q,q+row,p,q+row,p+row)}
      const e=nv*row;for(let j=1;j<row-1;j++)index.push(e,e+j,e+j+1);k.add(k.solid(points,index),paint)
    }
    surface(lead,()=>hinge,(X,v,A)=>half(X,v,A),name)
    surface(()=>hinge+long*.012,trail,(X,v,A,B)=>half(hinge,v,lead(v))*(1-.9*(X-A)/(B-A)),name)
    const line=(p,r,paint,n=3)=>{for(let i=1;i<p.length;i++)k.bar(p[i-1],p[i],r,paint,n)}
    for(const side of [1,-1]){
      line(Array.from({length:7},(_,i)=>{const v=i/6;return turn(hinge+long*.006,height(hinge,v),side*(half(hinge,v,lead(v))-long*.003))}),long*.0045,'dark',4)
      if(!k.fine)continue
      // Ribs across, spars along, and the hinges
      for(let i=1;i<9;i++){const v=i/9,A=lead(v)+long*.02;line(Array.from({length:11},(_,j)=>{const X=lerp(A,hinge-.05,(j/10)**1.4);return turn(X,height(X,v),side*(half(X,v,lead(v))+.012))}),.06,'seam')
        const B=trail(v);line([0,1].map(j=>{const X=lerp(hinge+long*.02,B,j);return turn(X,height(X,v),side*(half(hinge,v,lead(v))*(1-.9*j)+.012))}),.05,'seam')}
      for(const u of [.38,.66]){const X=front+long*u,most=Math.sqrt(clamp((X-front)/((1-tip)*long)))*.95;line(Array.from({length:7},(_,i)=>{const v=Math.min(.97,most)*i/6;return turn(X,height(X,v),side*(half(X,v,lead(v))+.014))}),.055,'seam')}
      for(const v of [.2,.5,.8]){const X=hinge,o=side*half(hinge,v,lead(v));k.bar(turn(X-.25,height(X,v),o),turn(X+.45,height(X,v),o*1.02),.045,'steel',6)}
      const v=.42,o=half(hinge,v,lead(v));plate(k,[turn(hinge+.15,height(hinge,v),side*o),turn(hinge+.75,height(hinge,v),side*o*.9),turn(hinge+.2,height(hinge,v),side*(o+.6))],.04,'steel');k.bar(turn(hinge+.2,height(hinge,v),side*(o+.55)),k.rim(hinge-long*.45,deg===0?180:deg===180?0:180-deg+side*4,.02),.01,'wire',3)
      if(tabs){const q=(X,w)=>turn(X,height(X,w),side*(half(hinge,w,lead(w))*(1-.9*(X-hinge)/(trail(w)-hinge))+.012)),a=trail(.5)-long*.06;line([q(a,.3),q(a,.62)],.025,'dark');for(const w of [.3,.62])line([q(a,w),q(trail(w)-.05,w)],.025,'dark')}
    }
    if(wires&&k.fine){
      // Wires from each fin to the next and to the hull, with a post on both sides
      const X=front+long*.62,next=deg+90,cn=Math.cos(next*rad),sn=Math.sin(next*rad),u=height(X,.72);k.bar(turn(X,u,0),[X,u*cn,u*sn],.014,'wire',3);const Y=front+long*.84,w=height(Y,.72);k.bar(turn(Y,w,0),[Y,w*cn,w*sn],.014,'wire',3)
    }
  }
}
/** Frames with several planes at the stern of the ships until 1914: elevators on both sides, rudders between them, and fixed fins above and below. */
export function boxes(k,{from,to,wide,many,R}){
  const chord=to-from,x=(from+to)/2,y=-k.rim(from,0,0)[1]*.1,step=1.7,h=(many-1)*step,inner=R*.62,X0=x-chord*.17,X1=x+chord*.38
  const sheet=(corners,thick=.09)=>{plate(k,corners,thick,'fin');if(k.fine)for(let i=0;i<corners.length;i++)k.bar(corners[i],corners[(i+1)%corners.length],thick*.6,'seam',5)}
  for(const s of [1,-1]){
    for(let i=0;i<many;i++){
      const Y=y+i*step-h/2,a=s*inner,b=s*(inner+wide);sheet([[X0,Y+.06,a],[X0+.5,Y+.1,b],[X1,Y-.04,b],[X1,Y-.04,a]])
      if(k.fine)for(let j=1;j<7;j++){const Z=lerp(a,b,j/7);k.bar([X0+.1,Y+.13,Z],[X1,Y+.02,Z],.02,'seam',3)}
    }
    for(const e of [.15,.55,.95]){const Z=s*(inner+wide*e);sheet([[X0+chord*.12,y-h/2-.2,Z],[X0+chord*.12,y+h/2+.2,Z],[X1+chord*.1,y+h/2+.2,Z],[X1+chord*.1,y-h/2-.2,Z]],.07);if(k.fine)for(let j=1;j<4;j++){const Y=y-h/2+h*j/4;k.bar([X0+chord*.13,Y,Z+s*.045],[X1+chord*.1,Y,Z+s*.045],.016,'seam',3)}}
    // Struts in front and behind with crossed wires, and arms from the hull
    if(k.fine)for(const X of [X0+.35,X1-.3]){const p=(e,v)=>[X,y+(v?h/2:-h/2),s*(inner+wide*e)];for(const e of [.02,.35,.75,.99])k.bar(p(e,0),p(e,1),.035,'frame',6);for(const [a,b] of [[.02,.35],[.35,.75],[.75,.99]]){k.bar(p(a,0),p(b,1),.009,'wire',3);k.bar(p(b,0),p(a,1),.009,'wire',3)}}
    for(const X of [X0+.4,X1-.4])for(const v of [1,-1])k.bar([X,y+v*h/2,s*(inner+wide*.5)],k.rim(Math.min(k.L*.985,X),90+v*38*1,-.1).map((c,i)=>i===2?s*Math.abs(c):c),.035,'frame',6)
    // Fixed fin, level with the ship
    const lead=from-chord*.75;sheet([[lead,y,s*(-k.rim(lead,0,.05)[1])],[from+chord*.1,y,s*(inner+wide*.55)],[x,y,s*(inner+wide*.55)],[x,y,s*inner*.8]],.12)
  }
  for(const up of [1,-1]){
    const top=R*1.24,p=(X,v)=>[X,up*lerp(-k.rim(X,0,.2)[1],top,v),0],a=from-chord*.5,b=from+chord*.75
    sheet([p(a,0),p(from+chord*.05,1),p(b,1),p(b,0),p((a+b)/2,0)],.16)
    if(k.fine)for(const o of [.09,-.09])for(let j=1;j<7;j++){const X=lerp(from,b,j/7),q=p(X,.03),t=p(X,.98);k.bar([q[0],q[1],o],[t[0],t[1],o],.022,'seam',3)}
    sheet([p(b+.15,.12),p(b+.15,1.04),p(b+chord*.3,1.04),p(b+chord*.34,.2)],.1)
  }
}

/** What sits on the back, the bow and the sides of the hull. */
export function fittings(k,{R,L,D,guns,spindle,vents,lamps,decks,wheels,battens,tail}){
  const up=(x,off=0)=>k.rim(x,180,off)
  if(spindle){
    // Mooring cone with its battens over the bow
    lathe(k,[0,0,0],[[-1.1,.02],[-1.05,.16],[-.75,.18],[-.6,.3],[-.1,.42],[.5,Math.min(1.5,R*.09)],[.9,Math.min(1.9,R*.11)]],'alloy',22)
    if(k.fine)for(let i=0;i<battens;i++){const a=(i+.5)/battens*360,p=[.012,.02,.032,.046].map(u=>k.rim(u*L,a,.02));for(let j=1;j<p.length;j++)k.bar(p[j-1],p[j],.05,'seam',4)}
  }else if(k.fine){lathe(k,[0,0,0],[[-.06,.02],[-.02,.3],[.12,.62]],'alloy',18);for(const s of [1,-1])hoop(k,k.rim(L*.02,40*s,.08),.14,.03,'steel','x',14)}
  if(vents&&k.fine)for(let x=L*.12;x<L*.86;x+=L/26){const p=up(x,-.05);k.ball(p,.42,'cover',[1.7,.7,1],12);block(k,[p[0]+.55,p[1]+.1,0],[.1,.22,.5],'dark')}
  if(k.fine){for(const u of [.2,.5,.78]){const p=up(L*u,.03);hoop(k,p,.42,.04,'frame','y',20);block(k,[p[0],p[1],0],[.7,.05,.06],'frame')}
    // Rope along the back for the men who walked on it
    if(L<230&&!battens)for(let x=L*.12;x<L*.84;x+=3.2)k.bar(up(x,.16),up(x+3.2,.16),.012,'canvas',3)}
  if(guns){
    // Platform for the gunners on the back
    const x=L*.09,p=up(x+1.6,0),y=p[1]+.02;block(k,[x+1.4,y,0],[3.6,.1,2.4],'floor')
    const post=[[-.35,1.15],[1.2,1.2],[3.1,1.1]];if(k.fine){for(const s of [1,-1])post.forEach(([a,z],i)=>{k.bar([x+a,y,s*z],[x+a,y+.8,s*z],.02,'steel',5);if(i)for(const h of [.42,.8])k.bar([x+post[i-1][0],y+h,s*post[i-1][1]],[x+a,y+h,s*z],.014,'steel',4)})
      plate(k,[[x-.38,y,1.15],[x-.38,y,-1.15],[x-.5,y+.55,-1.15],[x-.5,y+.55,1.15]],.03,'canvas');for(const s of [1,-1])gun(k,[x+.15,y+.35,s*.6]);person(k,[x+1.15,y+.95,.6,'stand','leather',[.62,-.05]])}
    // And one at the end of the stern
    if(k.fine&&tail){const e=up(L*.985,0);block(k,[L-.9,e[1]+.05,0],[1.2,.1,.9],'wood');gun(k,[L-.9,e[1]+.1,0])}
  }
  if(lamps){for(const s of [1,-1])k.ball(k.rim(L*.45,90*s,.05),Math.min(.24,D*.009),s>0?'green':'red',[1.6,.8,.8],12);k.ball([L-.1,0,0],.22,'lamp',[1.3,1,1],12);k.ball(k.rim(L*.09,0,.05),.22,'lamp',[1.3,.7,1],12)}
  if(decks){
    // The windows of the promenades: two rows on each side, slanting with the hull, in frames of metal
    const [a,b]=decks.map(u=>u*L),n=14
    for(const s of [1,-1])for(const [d0,d1] of [[29.5,32.6],[35.4,38.8]])for(let i=0;i<n;i++){const x0=lerp(a,b,(i+.08)/n),x1=lerp(a,b,(i+.92)/n),q=(x,d)=>k.rim(x,s*d,.03),g=[q(x0,d0),q(x1,d0),q(x1,d1),q(x0,d1)];k.add(k.solid(g,[0,1,2,0,2,3]),'glass');if(k.fine){for(let j=0;j<4;j++)k.bar(g[j],g[(j+1)%4],.05,'alloy',4);k.bar(q((x0+x1)/2,d0),q((x0+x1)/2,d1),.03,'alloy',4)}}
    // Stairs let down from the belly
    if(k.fine)for(const s of [1,-1]){const x=(a+b)/2+4,p=k.rim(x,s*13,.03),e=k.rim(x+5,s*13,.03);for(const z of [-.7,.7])k.bar([p[0],p[1]-.02,p[2]+z],[e[0],e[1]-.02,e[2]+z],.045,'dark',4);for(const q of [p,e])k.bar([q[0],q[1]-.02,q[2]-.7],[q[0],q[1]-.02,q[2]+.7],.045,'dark',4)}
  }
  for(const p of wheels||[])gear(k,p.slice(0,3),p[3])
}
