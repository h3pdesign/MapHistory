import * as T from 'three'
// Colours and small helps for the models of inventions. They are drawn about two metres large, as the surfaces of landKit are made for that.
export const oak=['#8a6137','wood'],dark=['#53351f','wood'],pale=['#b99464','wood'],brass=['#c79f48','bright'],iron=['#34373a','iron'],steel=['#b4babd','metal'],copper=['#b4683c','bright'],black=['#17181a','enamel'],paper=['#e9e0ca','shade'],green=['#2f5a41','cloth'],glass=['#dfeef0','lens']
/** The place of a part: where, turned by angles around x, y and z, and how large. */
export const place=(x,y,z,[a=0,b=0,c=0]=[],scale=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YZX')),new T.Vector3(scale,scale,scale))
/** Out of sight. */
export const gone=()=>place(0,0,0,[],1e-5)
/** Stretches a part that is drawn along x, one metre long, between two places in the plane of x and y. */
export const stretch=([x,y],[X,Y])=>{const l=Math.hypot(X-x,Y-y);return place(x,y,0,[0,0,Math.atan2(Y-y,X-x)]).scale(new T.Vector3(l,1,1))}
/** From 0 to 1 between two moments, softly. */
export const ease=(t,from,to)=>{const f=Math.min(1,Math.max(0,(t-from)/(to-from)));return f*f*(3-2*f)}
/** A turned body that stands: rows of [height, radius]. */
export const upright=(k,rows,look,centre=[0,0,0],n=28)=>k.turned(rows,look,{centre,turn:[0,0,Math.PI/2],n})
/** A turned body that lies across, along z. */
export const across=(k,rows,look,centre=[0,0,0],n=28)=>k.turned(rows,look,{centre,turn:[0,-Math.PI/2,0],n})
export const drum=(from,to,r)=>[[from,0],[from,r],[to,r],[to,0]]
/** A clamp for a wire: a brass post with a round screw. */
export const post=(k,x,y,z,s=1)=>upright(k,[[0,0],[0,.035],[.02,.035],[.03,.018],[.07,.018],[.08,.03],[.11,.03],[.12,.01],[.13,.01],[.14,.026],[.165,.026],[.17,0]].map(([h,r])=>[h*s,r*s]),brass,[x,y,z],16)
// Capital letters and figures as lines on a grid two wide and four high: pairs of x and y.
const strokes={A:'001420 0222',B:'000414231202 12211000',C:'241403011020',D:'00041423211000',E:'24040020 0212',F:'240400 0212',G:'2414030110202212',H:'0004 2024 0222',I:'1014',J:'24211001',K:'0004 240220',L:'040020',M:'0004122420',N:'00042024',O:'10010314232110',P:'000414231202',Q:'10010314232110 1120',R:'000414231202 1220',S:'24140312211000',T:'0424 1014',U:'0401102124',V:'041024',W:'0400122024',X:'0024 0420',Y:'041224 1210',Z:'04240020',2:'0414230020',3:'042412211000',4:'10140121',5:'24040212211000',6:'24030110211202',7:'042410',8:'1203142312 1201102112',9:'00212314031222','-':'0222',',':'1100','.':'1011','?':'0314231211 1011'}
/** A letter that lies flat around a place, size metres high. */
export function letter(k,sign,[x,y,z],size,look){
  const u=size/4
  for(const line of strokes[sign].split(' ')){
    const p=line.match(/../g).map(([a,b])=>[(a-1)*u,(b-2)*u])
    p.slice(1).forEach(([a,b],i)=>{const [A,B]=p[i];k.box([x+(a+A)/2,y,z-(b+B)/2],[Math.hypot(a-A,b-B)+u*.5,size*.06,u*.6],look,[0,Math.atan2(b-B,a-A),0])})
  }
}
/** An induction coil on its board, 1.1 long: the winding, its two posts with a gap for the spark, and the hammer that breaks the current. */
export function inductor(k,[x,y,z],s=1){
  k.at([x,y,z],[],()=>{
    k.pad([0,.035,0],[1.1,.07,.46],dark,[],.015);for(const e of [-1,1])k.turned(drum(-.018,.018,.165),['#1b1a1c','enamel'],{centre:[e*.34,.27,0],n:40})
    k.turned([[-.32,0],[-.32,.135],...Array.from({length:31},(_,i)=>[-.3+i*.02,i%2?.132:.139]),[.32,.135],[.32,0]],['#1f4a3c','cloth'],{centre:[0,.27,0],n:36});k.turned(drum(-.4,.42,.035),iron,{centre:[0,.27,0],n:20})
    for(const e of [-1,1])k.box([e*.34,.1,0],[.05,.08,.2],dark)
    k.box([.47,.19,0],[.01,.24,.03],steel);k.turned(drum(-.02,.012,.032),iron,{centre:[.46,.27,0],n:18});k.box([.51,.17,0],[.02,.2,.035],brass);k.bar([.49,.25,0],[.54,.25,0],.01,brass,.01,10)
    for(const e of [-1,1]){upright(k,[[.43,.02],[.45,.02],[.46,.012],[.56,.012],[.57,.028],[.6,.028],[.61,0]],brass,[e*.24,0,0],16);k.ball([e*.24,.585,0],.026,brass,{n:14})}
    post(k,-.46,.07,.14,.9);post(k,-.46,.07,-.14,.9)
  },s)
}
/** A soft light around a place, for lamps and tubes: fades with opacity of its material. */
export function halo(...colours){
  const canvas=Object.assign(document.createElement('canvas'),{width:128,height:128}),c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
  colours.forEach((colour,i)=>g.addColorStop([0,.18,.5,1][i],colour));c.fillStyle=g;c.fillRect(0,0,128,128)
  return new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}))
}
/** A flash with branches from the origin along x, long metres, another one for each seed. */
export function bolt(k,long,seed,look=['#e8f0ff','shade'],r=.007){
  let s=seed*7919+1;const roll=()=>(s=s*16807%2147483647)/2147483647
  const run=([x,y,z],a,b,l,r,depth)=>{
    const n=Math.max(3,Math.round(l/.075)),d=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],p=[[x,y,z]]
    for(let i=1;i<=n;i++){const q=i<n||depth?l*.11:0;p.push([x+d[0]*l*i/n+(roll()-.5)*q*.4,y+d[1]*l*i/n+(roll()-.5)*q,z+d[2]*l*i/n+(roll()-.5)*q])}
    p.slice(1).forEach((q,i)=>k.bar(p[i],q,r*(1-i/n*.6),look,r*(1-(i+1)/n*.6),5))
    if(depth<2)for(let i=1;i<n;i++)if(roll()<.4)run(p[i],a+(roll()-.5)*1.8,b+(roll()-.5)*1.2,l*(.18+roll()*.3),r*.6,depth+1)
  }
  run([0,0,0],0,0,long,r,0)
}
