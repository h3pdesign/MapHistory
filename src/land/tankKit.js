import {landKit} from './kit.js'

// Parts that all tanks have in common. Sizes are in metres; +x is the front, z to the side.
export function tankKit(paint){
  const k=landKit(),{loft,bar,box,turned,tube,at,ball,ring}=k
  const P=[[paint].flat(),'paint'],iron=['#4a4742','iron'],dark=['#1d1c1a','rubber'],steel=['#6e6a62','iron'],rust=['#5e4634','iron'],wood=['#7a5a36','wood'],glass=['#cfd6d4','metal'],canvas=['#8a8266','cloth']
  const width=(rows,y)=>{if(!Array.isArray(rows))return rows;const i=rows.findIndex(r=>y<=r[0]);if(i<0)return rows.at(-1)[1];if(!i)return rows[0][1];const [a,b]=[rows[i-1],rows[i]];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]||1)}
  /** A body from its outline seen from the side, [x,y] each. wide is half its width, or rows [height, half width] for sloped sides. */
  function body(outline,wide,look=P,z=0){
    const part=list=>loft([-1,1].map(s=>list.map(([x,y])=>[x,y,z+s*width(wide,y)])),look)
    if(!Array.isArray(wide))return part(outline)
    // Cut at the heights where the slope of the sides changes, so that every plate is flat.
    const cut=(list,h,up)=>list.flatMap((a,i)=>{const b=list[(i+1)%list.length],inside=p=>up?p[1]>=h:p[1]<=h,f=(h-a[1])/(b[1]-a[1]);return [...inside(a)?[a]:[],...inside(a)!==inside(b)?[[a[0]+(b[0]-a[0])*f,h]]:[]]}).filter((p,i,all)=>{const q=all[(i+1)%all.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.003})
    const ys=outline.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),steps=[lo,...wide.map(q=>q[0]).filter(y=>y>lo+.004&&y<hi-.004),hi]
    for(let i=1;i<steps.length;i++){const list=cut(cut(outline,steps[i-1],true),steps[i],false);if(list.length>2)part(list)}
  }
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
      turned([[-wide*.3,r*.8],[-wide/2,r*.84],[-wide/2,r*.97],[-wide*.42,r],[-wide*.06,r],[-wide*.05,r*.95],[wide*.05,r*.95],[wide*.06,r],[wide*.42,r],[wide/2,r*.97],[wide/2,r*.84],[wide*.3,r*.8]],rubber?dark:P,{n:32})
      turned([[-wide*.3,0],[-wide*.3,r*.84],[wide*.3,r*.84],[wide*.4,r*.8],[wide*.2,r*.6],[wide*.24,r*.36],[wide*.62,r*.26],[wide*.66,0]],P,{n:32})
      const many={holes:8,spoke:5,sprocket:0,disc:0,steel:6,bolts:12}[style]||0
      for(let i=0;i<many;i++){const a=i/many*Math.PI*2,q=style==='spoke'?.58:.62;style==='spoke'?bar([wide*.34,Math.sin(a)*r*.26,Math.cos(a)*r*.26],[wide*.42,Math.sin(a)*r*.8,Math.cos(a)*r*.8],r*.1,P,r*.08,8):ball([wide*(style==='bolts'?.34:.33),Math.sin(a)*r*q,Math.cos(a)*r*q],[wide*.06,r*(style==='bolts'?.03:.1),r*(style==='bolts'?.03:.1)],style==='bolts'?steel:dark,{n:8})}
      // Bolts around the hub, and the grease cap
      for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;ball([wide*.6,Math.sin(a)*r*.17,Math.cos(a)*r*.17],Math.min(.014,r*.05),steel,{n:6})}
      bar([wide*.6,0,0],[wide*.74,0,0],r*.09,steel,r*.07,10)
      if(style==='sprocket'){for(let i=0;i<18;i++){const a=i/18*Math.PI*2;for(const x of [-.36,.36])box([x*wide,Math.sin(a)*r*1.03,Math.cos(a)*r*1.03],[wide*.12,r*.12,r*.1],steel,[-a,0,0])}for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ball([wide*.36,Math.sin(a)*r*.72,Math.cos(a)*r*.72],Math.min(.018,r*.06),steel,{n:6})}}
    }))
  }
  const hull=points=>{const p=points.toSorted((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=list=>{const h=[];for(const q of list){while(h.length>1&&cross(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h};return [...half(p),...half(p.toReversed())]}
  let top=0
  const worn=['#5a4f44','iron']
  /** The links of a track along a closed line, for both sides. sag: how much the upper run hangs between the places. */
  function track(line,z,wide,{link=.15,thick=.045,look=iron,sides=[-1,1],spud=.03}={}){
    const parts=line.map((p,i)=>[p,line[(i+1)%line.length]]),long=parts.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])),all=long.reduce((a,b)=>a+b),n=Math.round(all/link),step=all/n
    top=Math.max(top,...line.map(p=>p[1]))
    for(let i=0,j=0,past=0;i<n;i++){
      const d=(i+.5)*step
      while(past+long[j]<d)past+=long[j++]
      const [a,b]=parts[j],f=(d-past)/long[j],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,t=Math.atan2(b[1]-a[1],b[0]-a[0])
      for(const s of sides){box([x,y,s*z],[step*.88,thick,wide],look,[0,0,t]);at([x,y,s*z],[0,0,t],()=>{box([0,-thick*.5-spud*.4,0],[step*.28,spud,wide*.96],look);box([0,thick*1.1,0],[step*.32,thick*1.7,wide*.1],i%3?look:worn);for(const e of [-1,1])box([step*.5,0,e*wide*.44],[step*.34,thick*1.35,wide*.1],i%2?look:worn)})}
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
    at([x,y,z],[0,0,tilt],()=>k.slides(Math.min(.35,length*.13),()=>{
      k.muzzle([length,0,0],r*1.25)
      const rows=[[0,r*1.5],[length*collar,r*1.42],[length*collar+.02,r*1.12],[length-(brake?r*5:0),r*taper]]
      if(brake){const e=length-r*5;rows.push([e,r*1.5],[e+r*1.6,r*1.7],[e+r*1.7,r*.95],[e+r*2.5,r*.95],[e+r*2.6,r*1.65],[e+r*4.6,r*1.35],[e+r*4.7,r*.7],[e+r*4,r*.62])}
      else rows.push([length,r*taper],[length,r*.62],[length-.12,r*.6])
      turned(rows,look,{n:24});turned([[length-.1,0],[length-.09,r*.6]],dark)
    }))
  }
  const mg=([x,y,z=0],length=.45,tilt=0,turn=0)=>at([x,y,z],[0,turn,tilt],()=>{k.muzzle([length,0,0],.008,'mg');bar([0,0,0],[length*.6,0,0],.026,iron);bar([length*.6,0,0],[length,0,0],.013,iron)})
  function star([x,y,z],r,colour,turn=[]){at([x,y,z],turn,()=>loft([-.006,.006].map(q=>Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2+Math.PI/2,d=i%2?r*.4:r;return [Math.cos(a)*d,Math.sin(a)*d,q]})),[colour,'paint']))}
  function cross([x,y,z],r,turn=[]){at([x,y,z],turn,()=>{for(const [w,d,c] of [[.34,.004,'#e6e2d6'],[.2,.009,'#1d1c1a']])for(const v of [0,1])box([0,0,0],v?[r*2,r*w*2*.55,d*2]:[r*w*2*.55,r*2,d*2],[c,'paint'])})}
  const hatch=(x,y,z,r,high=.05)=>{for(const s of [-1,1])box([x-r*.95,y+high*.5,z+s*r*.35],[r*.32,high*1.1,r*.2],P);bar([x-r*1.02,y+high*.6,z-r*.5],[x-r*1.02,y+high*.6,z+r*.5],.012,iron);turned([[0,r],[high*.7,r],[high,r*.9],[high,0]],P,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:24});tube([[x-r*.3,y+high,z],[x,y+high+.04,z],[x+r*.3,y+high,z]],[.01,.01,.01],iron,{n:6})}
  function cupola(x,y,z,r,high){hatch(x,y+high,z,r*.92);turned([[0,r],[high,r*.95],[high,0]],P,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:28});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box([x+Math.cos(a)*r*.97,y+high*.62,z+Math.sin(a)*r*.97],[.05,high*.5,r*.42],P,[0,-a,0]);box([x+Math.cos(a)*r*1.02,y+high*.62,z+Math.sin(a)*r*1.02],[.02,high*.26,r*.3],dark,[0,-a,0])}}
  const lamp=(x,y,z,r=.09)=>{turned([[-r*1.1,r*.3],[-r*.6,r*.9],[0,r],[0,r*.86]],P,{centre:[x,y,z]});turned([[-.01,r*.86],[.01,0]],glass,{centre:[x,y,z]});bar([x-r*.4,y-r*1.7,z],[x-r*.4,y-r*.8,z],.016,iron)}
  const exhaust=(x,y,z,long,r=.09,up=false)=>{up?bar([x,y,z],[x,y+long,z],r,rust,r,16):bar([x-long/2,y,z],[x+long/2,y,z],r,rust,r,16)}
  /** Fenders over the tracks. */
  const fender=(x0,x1,y,z,wide,look=P)=>{const h=Math.max(y,top+.04);for(const s of [-1,1]){box([(x0+x1)/2,h,s*z],[x1-x0,.022,wide],look);box([(x0+x1)/2,h-.03,s*(z+wide/2)],[x1-x0,.07,.014],look);for(const [x,e] of [[x0,-1],[x1,1]])box([x+e*.09,h-.055,s*z],[.23,.02,wide],look,[0,0,-e*.5]);for(let i=1;i<6;i++)box([x0+(x1-x0)*i/6,h+.014,s*z],[.03,.012,wide],look)}}
  const tools=(x,y,z)=>{for(const s of [z,-z]){bar([x-.5,y,s],[x+.5,y,s],.018,wood,.018,8);box([x+.55,y,s],[.16,.03,.1],steel)}}
  const grille=(x0,x1,y,z0,z1,n=7,look=dark)=>{const w=Math.abs(x1-x0),d=Math.abs(z1-z0),x=(x0+x1)/2,z=(z0+z1)/2;for(const s of [-1,1]){box([x,y,z+s*d/2],[w+.04,.035,.04],P);box([x+s*w/2,y,z],[.04,.035,d],P)};for(let i=0;i<n;i++)box([x0+(x1-x0)*(i+.5)/n,y,(z0+z1)/2],[(x1-x0)/n*.45,.02,z1-z0],look)}
  const slit=(x,y,z,wide=.25,turn=[])=>box([x,y,z],[.02,.03,wide],dark,turn)
  const rivets=(from,to,n)=>{for(let i=0;i<n;i++){const f=i/(n-1||1);ball(from.map((v,j)=>v+(to[j]-v)*f),.016,P,{n:6})}}
  /** What crews carried and what sat on the plates. Places are [x,y,z]; spec names them, see tankFit.js. */
  function equip(spec){
    const {tow=[],tools=[],cable=[],spare=[],bins=[],rolls=[],masts=[],scopes=[],eyes=[],hatches=[],cans=[],jack=[],vents=[],plates=[],rails=[],bolts=[],sight=[],pots=[],boxes=[]}=spec
    for(const [x,y,z] of tow)for(const s of [-1,1]){box([x,y,s*z],[.12,.1,.04],P);ring([x+Math.sign(x)*.09,y-.02,s*z],.055,.016,steel,[0,0,0],16)}
    // Shovel, axe and crowbar in their clamps; s is the side
    for(const [x,y,z,flat=0] of tools)at([x,y,z],[flat,0,0],()=>{const s=Math.sign(z)||1;bar([-.55,.0,0],[.2,0,0],.016,wood,.016,8);loft([[.18,.02],[.26,.09],[.44,.085],[.48,.02]].map(([a,w])=>[[a,-w,-.007],[a,w,-.007],[a,w,.007],[a,-w,.007]]),steel);bar([-.5,.13,s*.01],[.32,.13,s*.01],.015,wood,.013,8);loft([[.24,.1,.01],[.34,.16,.004]].map(([a,b,t])=>[[a,.13-b*.9,-t],[a,.13+b*.45,-t],[a,.13+b*.45,t],[a,.13-b*.9,t]]),steel);bar([-.6,-.12,0],[.45,-.12,0],.012,iron,.012,6);for(const a of [-.35,.05])box([a,0,0],[.03,.34,.03],iron)})
    // A steel rope with an eye at each end, given by its places
    for(const line of cable){tube(line,line.map(()=>.018),steel,{n:7,steps:6});for(const [p,q] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){const d=Math.atan2(p[1]-q[1],p[0]-q[0]);ring([p[0]+Math.cos(d)*.07,p[1]+Math.sin(d)*.07,p[2]],.055,.016,steel,Math.abs(p[1]-q[1])<.02&&Math.abs(p[2]-q[2])>.2?[Math.PI/2,0,0]:[0,0,0],16)}}
    // Spare track links beside each other: place, number, size, slope of the plate
    for(const [x,y,z,n,w=.34,slope=0,side=false] of spare)at([x,y,z],[side?Math.PI/2:0,0,slope],()=>{for(let i=0;i<n;i++)at(side?[(i-(n-1)/2)*.17,0,0]:[0,0,(i-(n-1)/2)*(w+.02)],[],()=>{box([0,.025,0],[.14,.045,w],i%2?iron:worn);box([0,.06,0],[.05,.05,w*.12],iron);for(const e of [-1,1])box([0,.03,e*w*.44],[.16,.06,w*.09],worn)})})
    for(const [x,y,z,a,b,c] of bins){box([x,y,z],[a,b,c],P);box([x,y+b/2,z],[a+.03,.025,c+.03],P);for(const s of [-1,1])box([x+s*a*.28,y+b*.36,z+Math.sign(z||1)*c/2],[.04,.09,.03],iron)}
    for(const [x,y,z,a,b,c] of boxes){box([x,y,z],[a,b,c],['#7a6440','wood']);box([x,y,z],[.03,b+.02,c+.02],iron)}
    for(const [x,y,z,long,r=.1] of rolls){turned([[-long/2,0],[-long/2,r*.85],[-long*.46,r],[long*.46,r],[long/2,r*.85],[long/2,0]],canvas,{centre:[x,y,z],turn:[0,Math.PI/2,0],n:16});for(const f of [-.28,.28])ring([x,y,z+long*f],r*1.03,.012,['#4b3521','leather'],[],18)}
    for(const [x,y,z,h=1.6] of masts){bar([x,y,z],[x,y+.12,z],.035,iron,.022,10);bar([x,y+.1,z],[x-.12,y+h,z],.008,iron,.004,6)}
    for(const [x,y,z] of scopes){box([x,y+.04,z],[.11,.08,.15],P);box([x+.057,y+.045,z],[.01,.045,.11],glass)}
    for(const [x,y,z] of eyes)ring([x,y,z],.045,.013,P,[],14)
    for(const [x,y,z,a,c] of hatches){box([x,y+.012,z],[a,.03,c],P);for(const s of [-1,1])bar([x-a/2,y+.03,z+s*c*.22],[x-a/2,y+.03,z+s*c*.42],.016,iron,.016,8);tube([[x+a*.2,y+.02,z-.06],[x+a*.2,y+.07,z-.04],[x+a*.2,y+.07,z+.04],[x+a*.2,y+.02,z+.06]],[.009,.009,.009,.009],iron,{n:6})}
    for(const [x,y,z] of cans){box([x,y,z],[.16,.42,.33],P);box([x+.081,y,z],[.01,.3,.05],iron,[.75,0,0]);box([x+.081,y,z],[.01,.3,.05],iron,[-.75,0,0]);bar([x,y+.235,z-.07],[x,y+.235,z+.07],.012,iron)}
    for(const [x,y,z] of jack){bar([x-.2,y,z],[x+.16,y,z],.06,iron,.06,14);bar([x+.16,y,z],[x+.27,y,z],.035,steel);box([x-.2,y,z],[.05,.16,.16],iron)}
    for(const [x,y,z,r=.13] of vents)ball([x,y,z],[r,r*.5,r],P,{to:Math.PI/2,n:16})
    for(const [x,y,z,a,b,c,rz=0] of plates){box([x,y,z],[a,b,c],P,[0,0,rz])}
    for(const [a,b] of rails){const d=b.map((q,i)=>q-a[i]),n=Math.hypot(...d)>.7?3:2,out=Math.sign(a[2])*.05;tube([[a[0],a[1],a[2]-out],a,b,[b[0],b[1],b[2]-out]],[.012,.012,.012,.012],P,{n:6});if(n>2)bar([a[0]+d[0]/2,a[1]+d[1]/2,a[2]-out],[a[0]+d[0]/2,a[1]+d[1]/2,a[2]],.01,P,.01,6)}
    for(const [a,b,n] of bolts)for(let i=0;i<n;i++){const f=i/(n-1||1);ball(a.map((q,j)=>q+(b[j]-q)*f),.014,P,{n:6})}
    for(const [x,y,z] of sight){bar([x-.02,y,z],[x+.05,y,z],.03,P,.026,12);bar([x+.045,y,z],[x+.055,y,z],.016,dark,.016,10)}
    // Dischargers for smoke
    for(const [x,y,z] of pots)for(let i=0;i<3;i++)bar([x+i*.09,y,z],[x+.08+i*.09,y+.15,z+Math.sign(z)*.05],.04,iron,.04,12)
  }
  return {...k,equip,P,iron,dark,steel,rust,wood,canvas,body,tower,round,cast,wheel,track,running,gun,mg,star,cross,hatch,cupola,lamp,exhaust,fender,tools,grille,slit,rivets,hull}
}
