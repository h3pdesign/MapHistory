import {landKit} from './kit.js'

// Parts that all tanks have in common. Sizes are in metres; +x is the front, z to the side.
export function tankKit(paint){
  const k=landKit(),{loft,bar,box,turned,tube,at,ball,ring}=k
  const P=[[paint].flat(),'paint'],iron=['#4a4742','iron'],dark=['#1d1c1a','rubber'],steel=['#6e6a62','iron'],rust=['#5e4634','iron'],wood=['#7a5a36','wood'],glass=['#cfd6d4','metal'],canvas=['#8a8266','cloth']
  const width=(rows,y)=>{if(!Array.isArray(rows))return rows;const i=rows.findIndex(r=>y<=r[0]);if(i<0)return rows.at(-1)[1];if(!i)return rows[0][1];const [a,b]=[rows[i-1],rows[i]];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]||1)}
  /** A body from its outline seen from the side, [x,y] each. wide is half its width, or rows [height, half width] for sloped sides. */
  const body=(outline,wide,look=P,z=0)=>loft([-1,1].map(s=>outline.map(([x,y])=>[x,y,z+s*width(wide,y)])),look)
  /** A body from its outline seen from above, [x,z] of the right half from front to back, between two heights. */
  function tower(half,y0,y1,look=P,{top=.86,shift=0,z=0,turn=0}={}){
    const all=[...half,...half.toReversed().filter(p=>p[1]>.001).map(([x,q])=>[x,-q])],mx=(half[0][0]+half.at(-1)[0])/2,place=(f,s,y)=>all.map(([x,q])=>[mx+(x-mx)*f+s,y,z+q*f])
    loft([place(1,0,y0),place(top,shift,y1)],look)
  }
  /** Round plan for cast turrets, as the right half. */
  const round=(x,front,back,wide,n=12,power=2.3)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI,c=Math.cos(a),s=Math.sin(a),e=2/power;return [x+(c>0?front:back)*Math.sign(c)*Math.abs(c)**e,wide*s**e]})
  /** A cast turret with a rounded edge. */
  function cast(half,rows,look=P){
    const all=[...half,...half.slice(1,-1).toReversed().map(([x,q])=>[x,-q])],mx=(half[0][0]+half.at(-1)[0])/2
    loft(rows.map(([y,f,s=0])=>all.map(([x,q])=>[mx+(x-mx)*f+s,y,q*f])),look,{smooth:true})
  }
  function wheel(x,y,z,r,wide,style='disc'){
    const side=Math.sign(z)||1
    at([x,y,z],[0,side>0?0:Math.PI,0],()=>at([0,0,0],[0,-Math.PI/2,0],()=>{
      const rubber=style!=='steel'&&style!=='sprocket'
      turned([[-wide/2,0],[-wide/2,r*.98],[-wide*.4,r],[wide*.4,r],[wide/2,r*.98],[wide/2,r*.84],[wide*.3,r*.82],[wide*.3,0]],rubber?dark:P,{n:32})
      turned([[wide*.3,r*.84],[wide*.4,r*.8],[wide*.2,r*.6],[wide*.24,r*.36],[wide*.62,r*.26],[wide*.66,0]],P,{n:32})
      const many={holes:8,spoke:5,sprocket:0,disc:0,steel:6,bolts:12}[style]||0
      for(let i=0;i<many;i++){const a=i/many*Math.PI*2,q=style==='spoke'?.58:.62;style==='spoke'?bar([wide*.34,Math.sin(a)*r*.26,Math.cos(a)*r*.26],[wide*.42,Math.sin(a)*r*.8,Math.cos(a)*r*.8],r*.1,P,r*.08,8):ball([wide*(style==='bolts'?.34:.33),Math.sin(a)*r*q,Math.cos(a)*r*q],[wide*.06,r*(style==='bolts'?.03:.1),r*(style==='bolts'?.03:.1)],style==='bolts'?steel:dark,{n:8})}
      if(style==='sprocket')for(let i=0;i<18;i++){const a=i/18*Math.PI*2;box([0,Math.sin(a)*r*1.02,Math.cos(a)*r*1.02],[wide*.8,r*.09,r*.09],iron,[-a,0,0])}
    }))
  }
  const hull=points=>{const p=points.toSorted((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=list=>{const h=[];for(const q of list){while(h.length>1&&cross(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h};return [...half(p),...half(p.toReversed())]}
  /** The links of a track along a closed line, for both sides. sag: how much the upper run hangs between the places. */
  function track(line,z,wide,{link=.15,thick=.045,look=iron,sides=[-1,1],spud=.03}={}){
    const parts=line.map((p,i)=>[p,line[(i+1)%line.length]]),long=parts.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])),all=long.reduce((a,b)=>a+b),n=Math.round(all/link),step=all/n
    for(let i=0,j=0,past=0;i<n;i++){
      const d=(i+.5)*step
      while(past+long[j]<d)past+=long[j++]
      const [a,b]=parts[j],f=(d-past)/long[j],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,t=Math.atan2(b[1]-a[1],b[0]-a[0])
      for(const s of sides){box([x,y,s*z],[step*.88,thick,wide],look,[0,0,t]);at([x,y,s*z],[0,0,t],()=>{box([0,-thick*.5-spud*.4,0],[step*.28,spud,wide*.96],look);box([0,thick*.9,0],[step*.4,thick*1.2,wide*.12],look)})}
    }
  }
  /** Wheels and tracks. ends: [x,y,r] of sprocket and idler, road: places of the road wheels, rollers: places of the return rollers. */
  function running({z,wide,ends,road,r,y=r+.06,style='disc',rollers=[],rollerY,rollerR=.12,overlap,thick=.05,link=.15,wheelWide=wide*.6,sprocket=0}){
    const rim=([x,cy,q])=>Array.from({length:36},(_,i)=>[x+Math.cos(i/18*Math.PI)*(q+thick*.8),cy+Math.sin(i/18*Math.PI)*(q+thick*.8)])
    track(hull([...ends,...road.map(x=>[x,y,r]),...rollers.map(x=>[x,rollerY,rollerR])].flatMap(rim)),z,wide,{link,thick})
    for(const s of [-1,1]){
      road.forEach((x,i)=>{const off=overlap?(i%2?-.24:.24)*wide:0;wheel(x,y,s*(z+off),r,overlap?wide*.42:wheelWide,style);if(!overlap)bar([x,y,s*(z-wide*.6)],[x,y,s*z],.06,iron)})
      ends.forEach(([x,cy,q],i)=>wheel(x,cy,s*z,q,wide*.5,i===sprocket?'sprocket':'spoke'))
      for(const x of rollers)wheel(x,rollerY,s*z,rollerR,wide*.4)
    }
  }
  /** A gun from its mantlet to the muzzle. */
  function gun([x,y,z=0],length,r,{brake,collar=.3,taper=.78,look=P,tilt=.02}={}){
    at([x,y,z],[0,0,tilt],()=>{
      const rows=[[0,r*1.5],[length*collar,r*1.42],[length*collar+.02,r*1.12],[length-(brake?r*5:0),r*taper]]
      if(brake){const e=length-r*5;rows.push([e,r*1.5],[e+r*1.6,r*1.7],[e+r*1.7,r*.95],[e+r*2.5,r*.95],[e+r*2.6,r*1.65],[e+r*4.6,r*1.35],[e+r*4.7,r*.7],[e+r*4,r*.62])}
      else rows.push([length,r*taper],[length,r*.62],[length-.12,r*.6])
      turned(rows,look,{n:24});turned([[length-.1,0],[length-.09,r*.6]],dark)
    })
  }
  const mg=([x,y,z=0],length=.45,tilt=0,turn=0)=>at([x,y,z],[0,turn,tilt],()=>{bar([0,0,0],[length*.6,0,0],.026,iron);bar([length*.6,0,0],[length,0,0],.013,iron)})
  function star([x,y,z],r,colour,turn=[]){at([x,y,z],turn,()=>loft([-.006,.006].map(q=>Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2+Math.PI/2,d=i%2?r*.4:r;return [Math.cos(a)*d,Math.sin(a)*d,q]})),[colour,'paint']))}
  function cross([x,y,z],r,turn=[]){at([x,y,z],turn,()=>{for(const [w,d,c] of [[.34,.004,'#e6e2d6'],[.2,.009,'#1d1c1a']])for(const v of [0,1])box([0,0,0],v?[r*2,r*w*2*.55,d*2]:[r*w*2*.55,r*2,d*2],[c,'paint'])})}
  const hatch=(x,y,z,r,high=.05)=>{turned([[0,r],[high*.7,r],[high,r*.9],[high,0]],P,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:24});tube([[x-r*.3,y+high,z],[x,y+high+.04,z],[x+r*.3,y+high,z]],[.01,.01,.01],iron,{n:6})}
  function cupola(x,y,z,r,high){hatch(x,y+high,z,r*.92);turned([[0,r],[high,r*.95],[high,0]],P,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:28});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box([x+Math.cos(a)*r*.98,y+high*.6,z+Math.sin(a)*r*.98],[.03,high*.28,r*.3],dark,[0,-a,0])}}
  const lamp=(x,y,z,r=.09)=>{turned([[-r*1.1,r*.3],[-r*.6,r*.9],[0,r],[0,r*.86]],P,{centre:[x,y,z]});turned([[-.01,r*.86],[.01,0]],glass,{centre:[x,y,z]});bar([x-r*.4,y-r*1.7,z],[x-r*.4,y-r*.8,z],.016,iron)}
  const exhaust=(x,y,z,long,r=.09,up=false)=>{up?bar([x,y,z],[x,y+long,z],r,rust,r,16):bar([x-long/2,y,z],[x+long/2,y,z],r,rust,r,16)}
  /** Fenders over the tracks. */
  const fender=(x0,x1,y,z,wide,look=P)=>{for(const s of [-1,1])box([(x0+x1)/2,y,s*z],[x1-x0,.025,wide],look)}
  const tools=(x,y,z)=>{for(const s of [z,-z]){bar([x-.5,y,s],[x+.5,y,s],.018,wood,.018,8);box([x+.55,y,s],[.16,.03,.1],steel)}}
  const grille=(x0,x1,y,z0,z1,n=7,look=dark)=>{for(let i=0;i<n;i++)box([x0+(x1-x0)*(i+.5)/n,y,(z0+z1)/2],[(x1-x0)/n*.45,.02,z1-z0],look)}
  const slit=(x,y,z,wide=.25,turn=[])=>box([x,y,z],[.02,.03,wide],dark,turn)
  const rivets=(from,to,n)=>{for(let i=0;i<n;i++){const f=i/(n-1||1);ball(from.map((v,j)=>v+(to[j]-v)*f),.016,P,{n:6})}}
  return {...k,P,iron,dark,steel,rust,wood,canvas,body,tower,round,cast,wheel,track,running,gun,mg,star,cross,hatch,cupola,lamp,exhaust,fender,tools,grille,slit,rivets,hull}
}
