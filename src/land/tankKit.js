import {BufferGeometry,Float32BufferAttribute} from 'three'
import {landKit} from './kit.js'
import {named,namedAll,start} from '../partMarks.js'

// Parts that all tanks have in common. Sizes are in metres; +x is the front, z to the side.
// joint: how the plates hold together, weld, rivet or none. tread: the face of the track links, cleat, rubber (blocks with a chevron), waffle or plate.
export function tankKit(paint,{joint='weld',tread='cleat'}={}){
  const k=landKit(),{loft,bar,box,turned,tube,at,ball,ring}=k
  const P=[[paint].flat(),'paint'],iron=['#4a4742','iron'],dark=['#1d1c1a','rubber'],steel=['#6e6a62','iron'],rust=['#5e4634','iron'],wood=['#7a5a36','wood'],glass=['#cfd6d4','metal'],canvas=['#8a8266','cloth']
  const width=(rows,y)=>{if(!Array.isArray(rows))return rows;const i=rows.findIndex(r=>y<=r[0]);if(i<0)return rows.at(-1)[1];if(!i)return rows[0][1];const [a,b]=[rows[i-1],rows[i]];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]||1)}
  /** Small blocks as one shape: [x0,x1,y0,y1,z0,z1,in at the top,hidden sides]. Hidden sides (letters of the axis, capital for the far one) are left out. */
  wheel=named('roadwheel',wheel);track=named('track',track);bogie=named('bogie',bogie) // running() draws them too
  function blocks(list){
    const p=[],n=[]
    for(const [x0,x1,y0,y1,z0,z1,tip=0,without=''] of list){
      const [a,b]=[tip].flat().length>1?tip:[tip,tip],c=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0+a,y1,z0+b],[x1-a,y1,z0+b],[x1-a,y1,z1-b],[x0+a,y1,z1-b]]
      for(const [name,i] of [['y',[0,1,2,3]],['Y',[7,6,5,4]],['z',[4,5,1,0]],['Z',[3,2,6,7]],['x',[0,3,7,4]],['X',[5,6,2,1]]]){
        if(without.includes(name))continue
        const [A,B,C,D]=i.map(q=>c[q]),u=B.map((q,k)=>q-A[k]),w=D.map((q,k)=>q-A[k]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...m)||1
        p.push(...A,...B,...C,...A,...C,...D);for(let k=0;k<6;k++)n.push(m[0]/l,m[1]/l,m[2]/l)
      }
    }
    const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));return g
  }
  /** The head of a bolt or rivet: six sides and a flat top, along x. */
  const studs=new Map()
  function stud(centre,r,look=steel,turn=[]){
    const q=r.toFixed(4)
    if(!studs.has(q)){
      const p=[],n=[],at=(i,f,x)=>[x,Math.cos(i/6*Math.PI*2)*r*f,Math.sin(i/6*Math.PI*2)*r*f]
      for(let i=0;i<6;i++){const a=at(i,1,0),b=at(i+1,1,0),c=at(i,.62,r*.7),d=at(i+1,.62,r*.7),m=at(i+.5,1,r*.6),l=Math.hypot(...m);p.push(...a,...b,...c,...b,...d,...c,r*.7,0,0,...c,...d);for(let k=0;k<6;k++)n.push(m[0]/l,m[1]/l,m[2]/l);for(let k=0;k<3;k++)n.push(1,0,0)}
      const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));studs.set(q,g)
    }
    at(centre,turn,()=>k.add(studs.get(q).clone(),look))
  }
  /** The joint of two plates between two places: a bead of weld, or a row of rivets that look out to one side. */
  function seam(a,b,out=[0,1,0],how=joint){
    const l=Math.hypot(...a.map((q,i)=>q-b[i]))
    if(how==='none'||l<.08)return
    if(how==='weld')return bar(a,b,.009,P,.009,5)
    const n=Math.max(2,Math.round(l/.13)),turn=out[1]?[0,0,Math.sign(out[1])*Math.PI/2]:[0,Math.atan2(-out[2],out[0]),0]
    for(let i=0;i<n;i++){const f=(i+.5)/n;stud(a.map((q,j)=>q+(b[j]-q)*f),.017,P,turn)}
  }
  /** A body from its outline seen from the side, [x,y] each. wide is half its width, or rows [height, half width] for sloped sides. */
  function body(outline,wide,look=P,z=0){
    const part=list=>loft([-1,1].map(s=>list.map(([x,y])=>[x,y,z+s*width(wide,y)])),look)
    if(look===P&&Math.max(...outline.map(p=>p[1]))-Math.min(...outline.map(p=>p[1]))>.25){
      const low=Math.min(...outline.map(p=>p[1]))+.12,rows=Array.isArray(wide)?wide.map(q=>q[0]):[],mid=[0,1].map(i=>outline.reduce((s,p)=>s+p[i],0)/outline.length),inset=joint==='rivet'?.045:0
      const inside=([x,y])=>{const d=Math.hypot(mid[0]-x,mid[1]-y)||1;return [x+Math.sign(mid[0]-x)*inset,y+(mid[1]-y)/d*inset*(Math.abs(mid[1]-y)>.05?1.4:0)]}
      outline.forEach((p,i)=>{
        const q=outline[(i+1)%outline.length]
        if(Math.max(p[1],q[1])<low)return
        const cuts=[0,...rows.map(h=>(h-p[1])/(q[1]-p[1]||1e-9)).filter(f=>f>.02&&f<.98).sort((a,b)=>a-b),1].map(f=>inside(p.map((v,j)=>v+(q[j]-v)*f)))
        for(const s of [-1,1])for(let j=1;j<cuts.length;j++)seam(...[cuts[j-1],cuts[j]].map(([x,y])=>[x,y,z+s*width(wide,y)]),[0,0,s])
        if(p[1]>low&&joint==='weld')seam([p[0],p[1],z-width(wide,p[1])],[p[0],p[1],z+width(wide,p[1])])
      })
    }
    if(!Array.isArray(wide))return part(outline)
    // Cut at the heights where the slope of the sides changes, so that every plate is flat.
    const cut=(list,h,up)=>list.flatMap((a,i)=>{const b=list[(i+1)%list.length],inside=p=>up?p[1]>=h:p[1]<=h,f=(h-a[1])/(b[1]-a[1]);return [...inside(a)?[a]:[],...inside(a)!==inside(b)?[[a[0]+(b[0]-a[0])*f,h]]:[]]}).filter((p,i,all)=>{const q=all[(i+1)%all.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.003})
    const ys=outline.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),steps=[lo,...wide.map(q=>q[0]).filter(y=>y>lo+.004&&y<hi-.004),hi]
    for(let i=1;i<steps.length;i++){const list=cut(cut(outline,steps[i-1],true),steps[i],false);if(list.length>2)part(list)}
  }
  /** A body from its outline seen from above, [x,z] of the right half from front to back, between two heights. */
  function tower(half,y0,y1,look=P,{top=.86,shift=0,z=0,turn=0}={}){
    const all=[...half,...half.toReversed().filter(p=>p[1]>.001).map(([x,q])=>[x,-q])],mx=(half[0][0]+half.at(-1)[0])/2,place=(f,s,y)=>all.map(([x,q])=>[mx+(x-mx)*f+s,y,z+q*f])
    const low=place(1,0,y0),high=place(top,shift,y1);loft([low,high],look)
    if(look===P&&y1-y0>.2)high.forEach((p,i)=>{
      const q=high[(i+1)%high.length],b=low[i],e=low[(i+1)%low.length],l=Math.hypot(q[0]-p[0],q[2]-p[2])
      if(joint==='weld'){seam(p,q);if(all.length<15)seam(b,p);return}
      if(l<.2)return
      const out=[-(q[2]-p[2])/l,0,(q[0]-p[0])/l],flip=out[0]*(p[0]-mx)+out[2]*(p[2]-z)<0?-1:1,side=out.map(v=>v*flip),on=(a,b,f)=>a.map((v,j)=>v+(b[j]-v)*f)
      seam(on(p,b,.09),on(q,e,.09),side);seam(on(b,p,.09),on(e,q,.09),side)
    })
  }
  /** Round plan for cast turrets, as the right half. */
  const round=(x,front,back,wide,n=12,power=2.3)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI,c=Math.cos(a),s=Math.sin(a),e=2/power;return [x+(c>0?front:back)*Math.sign(c)*Math.abs(c)**e,wide*s**e]})
  /** A cast turret with a rounded edge. */
  function cast(half,rows,look=P){
    const all=[...half,...half.slice(1,-1).toReversed().map(([x,q])=>[x,-q])],mx=(half[0][0]+half.at(-1)[0])/2
    loft(rows.map(([y,f,s=0])=>all.map(([x,q])=>[mx+(x-mx)*f+s,y,q*f])),look,{smooth:true})
  }
  /** A wheel. style: disc, holes, spoke (open between the spokes), bare (the same without rubber), rib (cast, with ribs), bolts, steel (without rubber) or sprocket. */
  function wheel(x,y,z,r,wide,style='disc'){
    const side=Math.sign(z)||1,small=r<.2,n=small?20:32
    at([x,y,z],[0,side>0?-Math.PI/2:Math.PI/2,0],()=>{
      const rubber=!['steel','sprocket','bare'].includes(style),open=['spoke','bare'].includes(style)&&!small,out=wide*.3+Math.min(wide*.36,.08),around=(count,f,draw,from=0)=>{for(let i=0;i<count;i++){const a=(i+from)/count*Math.PI*2;draw(Math.sin(a)*r*f,Math.cos(a)*r*f,a)}},bolt=Math.min(.017,r*.05)
      turned([[-wide*.3,r*.8],[-wide/2,r*.84],[-wide/2,r*.97],[-wide*.42,r],[-wide*.06,r],[-wide*.05,r*.95],[wide*.05,r*.95],[wide*.06,r],[wide*.42,r],[wide/2,r*.97],[wide/2,r*.84],[wide*.3,r*.8]],rubber?dark:P,{n})
      if(open){
        turned([[-wide*.42,r*.74],[-wide*.42,r*.85],[wide*.42,r*.85],[wide*.42,r*.78],[wide*.2,r*.73]],P,{n});turned([[-wide*.3,0],[-wide*.3,r*.3],[wide*.36,r*.3],[out-.01,r*.22],[out,0]],P,{n:20})
        around(r>.45?7:5,.52,(p,q,a)=>k.at([wide*.12,p,q],[Math.PI/2-a,0,0],()=>k.add(blocks([[-wide*.2,wide*.2,-r*.27,r*.27,-r*.1,r*.1,[wide*.05,r*.025],'yY']]),P)))
      }else{
        // The dish with its rim, the ring of the hub and the cap
        turned([[-wide*.3,0],[-wide*.3,r*.84],[wide*.36,r*.84],[wide*.44,r*.82],[wide*.43,r*.78],[wide*.2,r*.7],[wide*.16,r*.5],[wide*.22,r*.36],[wide*.3+(out-wide*.3)*.4,r*.3],[out-.01,r*.22],[out,0]],P,{n})
        if(style==='holes')around(8,.6,(p,q)=>{turned([[0,r*.1],[wide*.035,r*.1],[wide*.035,r*.085]],P,{centre:[wide*.17,p,q],n:12});turned([[0,r*.085],[wide*.02,0]],dark,{centre:[wide*.19,p,q],n:12})})
        if(style==='rib'||style==='steel'&&!small)around(style==='rib'?12:8,.55,(p,q,a)=>k.at([wide*.14,p,q],[Math.PI/2-a,0,0],()=>k.add(blocks([[0,wide*.2,-r*.22,r*.24,-r*.022,r*.022,0,'xyY']]),P)))
        if(style==='bolts')around(small?8:16,.755,(p,q)=>stud([wide*.33,p,q],bolt))
      }
      if(!small)around(8,.27,(p,q)=>stud([open?wide*.34:wide*.28,p,q],bolt),.5)
      bar([out-.01,0,0],[out+.02,0,0],r*.1,steel,r*.08,8)
      if(style==='sprocket'){around(18,1.03,(p,q,a)=>k.at([0,p,q],[Math.PI/2-a,0,0],()=>k.add(blocks([-.36,.36].map(e=>[e*wide-wide*.06,e*wide+wide*.06,-r*.08,r*.09,-r*.06,r*.06,[0,r*.03],'y'])),steel)));around(12,.8,(p,q)=>stud([wide*.42,p,q],bolt))}
    })
  }
  const hull=points=>{const p=points.toSorted((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=list=>{const h=[];for(const q of list){while(h.length>1&&cross(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h};return [...half(p),...half(p.toReversed())]}
  let top=0
  const worn=['#5a4f44','iron']
  /** One link, with its face to the ground, the horn that guides it and the ends of its pins: [iron, bare or rubber]. */
  function shoe(step,thick,wide,spud){
    const a=step*.44,t=thick/2,w=wide/2,p=step*.5,small=wide<.3
    const plate=[-a,a,-t,t,-w,w],pin=[-1,1].map(s=>[p-step*.17,p+step*.17,-t*1.35,t*1.35,s<0?-w-.012:w-wide*.09,s<0?-w+wide*.09:w+.012])
    const horn=(z,h=1.9)=>[-step*.18,step*.2,t,t+Math.min(.085,wide*.15)*h*.75,z-wide*.045,z+wide*.045,[step*.09,wide*.02],'y'],foot=(x0,x1,z0,z1,h=spud,tip=.004)=>[x0,x1,-t,-t-h,z0,z1,tip,'y']
    if(tread==='plate')return [[plate,foot(step*.3,step*.46,-w,w)],[]]
    if(tread==='rubber')return [[plate,...pin,...pin.map(q=>[q[0]+step*.05,q[1]-step*.05,t,t+wide*.11,q[4],q[5],[step*.05,0],'y'])],[foot(-a*.96,a*.96,-w*.8,w*.8,spud*.6),foot(-step*.12,step*.12,-w*.8,w*.8,spud*1.1)]]
    if(tread==='waffle')return [[plate,...pin,horn(0,2.3),...small?[]:[foot(-a,a,-w,-w*.84),foot(-a,a,w*.84,w),foot(-a,a,-w*.06,w*.06),foot(-a,-a*.68,-w*.84,w*.84),foot(a*.68,a,-w*.84,w*.84),foot(-a*.12,a*.12,-w*.84,w*.84)],...small?[foot(-step*.14,step*.14,-w*.96,w*.96)]:[]],[]]
    return [[plate,...pin,...small?[horn(0)]:[horn(-w*.4),horn(w*.4)],foot(-step*.14,step*.14,-w*.96,w*.96),...small?[]:[foot(step*.24,step*.4,-w*.6,-w*.16,spud*.7),foot(step*.24,step*.4,w*.16,w*.6,spud*.7)]],[]]
  }
  /** The links of a track along a closed line, for both sides. */
  function track(line,z,wide,{link=.15,thick=.045,look=iron,sides=[-1,1],spud=.03}={}){
    const parts=line.map((p,i)=>[p,line[(i+1)%line.length]]),long=parts.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])),all=long.reduce((a,b)=>a+b),n=Math.round(all/link),step=all/n
    top=Math.max(top,...line.map(p=>p[1]))
    const [main,pads]=shoe(step,thick,wide,spud).map(list=>list.length?blocks(list):null)
    for(let i=0,j=0,past=0;i<n;i++){
      const d=(i+.5)*step
      while(past+long[j]<d)past+=long[j++]
      const [a,b]=parts[j],f=(d-past)/long[j],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,t=Math.atan2(b[1]-a[1],b[0]-a[0])
      for(const s of sides)at([x,y,s*z],[0,0,t],()=>{k.add(main.clone(),look);if(pads)k.add(pads.clone(),dark)})
    }
    main.dispose();pads?.dispose()
  }
  /** The arm of a torsion bar or crank from the hull to a wheel. */
  function arm(x,y,z,s,[dx,dy]=[.32,.16]){bar([x+dx,y+dy,s*z],[x,y,s*z],.05,P,.042,8);bar([x+dx,y+dy,s*(z-.1)],[x+dx,y+dy,s*(z+.04)],.075,P,.07,10)}
  /** Two wheels on a bogie. kind: volute (American, with its roller) or leaf (springs of the Panzer IV). */
  function bogie([a,b],y,z,wide,kind='volute'){
    const m=(a+b)/2,d=(b-a)/2
    for(const s of [-1,1]){
      if(kind==='leaf'){
        for(const e of [-1,1])bar([m+e*d,y,s*(z-wide*.62)],[m+e*d*.2,y+.17,s*(z-wide*.62)],.05,P,.05,8)
        for(let i=0;i<4;i++)box([m-.05,y+.06-i*.018,s*(z-wide*.5)],[d*(2-i*.3),.015,.09],steel);turned([[-.05,.09],[.03,.09],[.05,.06],[.05,0]],P,{centre:[m+d*.2,y+.17,s*(z-wide*.45)],turn:[0,-s*Math.PI/2,0],n:14});continue
      }
      const t=wide*.36,plate=(list,z0,z1)=>loft([z0,z1].map(q=>list.map(([x,h])=>[m+x,y+h,s*q])),P)
      // The bracket with its springs, the two arms and the skid above them
      plate([[-.15,.12],[.15,.12],[.17,.42],[.1,.6],[-.1,.6],[-.17,.42]],z-t,z+t*.8);for(const e of [-1,1])plate([[e*.02,.2],[e*.05,.1],[e*(d-.03),-.055],[e*(d+.05),-.03],[e*(d+.03),.06],[e*.12,.24]],z+wide*.31,z+wide*.42)
      plate([[-.25,.3],[.25,.3],[.2,.36],[-.2,.36]],z-t,z+wide*.44);for(const e of [-1,1]){turned([[0,.055],[.03,.05],[.04,0]],steel,{centre:[m+e*.055,y+.2,s*(z+wide*.4)],turn:[0,-s*Math.PI/2,0],n:12});for(const h of [.42,.54])stud([m+e*.09,y+h,s*(z+t*.8)],.018,steel,[0,-s*Math.PI/2,0])}
    }
  }
  /** Wheels and tracks. ends: [x,y,r] of sprocket and idler, road: places of the road wheels, rollers: places of the return rollers. */
  function running({z,wide,ends,road,r,y=r+.06,style='disc',rollers=[],rollerY,rollerR=.12,overlap,thick=.05,link=.15,wheelWide=wide*.6,sprocket=0,arms=!overlap&&style!=='steel'&&r>.22,bogies}){
    const rim=([x,cy,q])=>Array.from({length:36},(_,i)=>[x+Math.cos(i/18*Math.PI)*(q+thick*.8),cy+Math.sin(i/18*Math.PI)*(q+thick*.8)])
    track(hull([...ends,...road.map(x=>[x,y,r]),...rollers.map(x=>[x,rollerY,rollerR])].flatMap(rim)),z,wide,{link,thick})
    for(const s of [-1,1]){
      road.forEach((x,i)=>{const off=overlap?(i%2?-.24:.24)*wide:0;wheel(x,y,s*(z+off),r,overlap?wide*.42:wheelWide,style);if(!overlap)bar([x,y,s*(z-wide*.6)],[x,y,s*z],.06,iron);if(arms&&!bogies)arm(x,y,z-wide*.42,s)})
      ends.forEach(([x,cy,q],i)=>wheel(x,cy,s*z,q,wide*.5,i===sprocket?'sprocket':'spoke'))
      for(const x of rollers){wheel(x,rollerY,s*z,rollerR,wide*.4);bar([x,rollerY,s*(z-wide*.6)],[x,rollerY,s*z],.035,P,.035,8)}
    }
    if(bogies)for(let i=0;i<road.length;i+=2)bogie([road[i],road[i+1]],y,z,wide,bogies)
  }
  /** A gun from its mantlet to the muzzle. sleeve: [place, length] of the thicker part that draws off the smoke, as parts of the barrel. */
  function gun([x,y,z=0],length,r,{brake,collar=.3,taper=.78,look=P,tilt=.02,sleeve}={}){
    at([x,y,z],[0,0,tilt],()=>k.slides(Math.min(.35,length*.13),()=>{
      k.muzzle([length,0,0],r*1.25)
      const rows=[[0,r*1.5],[length*collar,r*1.42],[length*collar+.02,r*1.12],[length-(brake?r*5:0),r*taper]]
      if(brake){const e=length-r*5;rows.push([e,r*1.5],[e+r*1.6,r*1.7],[e+r*1.7,r*.95],[e+r*2.5,r*.95],[e+r*2.6,r*1.65],[e+r*4.6,r*1.35],[e+r*4.7,r*.7],[e+r*4,r*.62])}
      else rows.push([length,r*taper],[length,r*.62],[length-.12,r*.6])
      turned(rows,look,{n:24});turned([[length-.1,0],[length-.09,r*.6]],dark)
      if(sleeve){const [a,l]=sleeve.map(q=>q*length);turned([[a,r],[a+.03,r*1.55],[a+l-.03,r*1.55],[a+l,r]],look,{n:24})}
    }))
  }
  /** The shield of a gun, round in front, in place of a block of the same size. */
  function shield([x,y,z],[a,b,c],look=P,turn=[]){
    const half=Array.from({length:9},(_,i)=>{const w=(i/8-.5)*Math.PI;return [a*(.5-Math.min(1,b/a*.5))+Math.cos(w)**.7*Math.min(a,b*.5),Math.sin(w)*b/2]}),line=[[-a/2,-b/2],...half,[-a/2,b/2]]
    at([x,y,z],turn,()=>{loft([[-.5,.8],[-.47,.94],[-.42,1],[.42,1],[.47,.94],[.5,.8]].map(([q,f])=>line.map(([u,v])=>[-a/2+(u+a/2)*f,v*f,q*c])),look,{smooth:true})
      for(const s of [-1,1])for(const h of [-.3,.3])stud([a*.3,h*b,s*c*.44],Math.min(.016,b*.05),steel,[0,-s*Math.PI/2,0])})
  }
  /** The ball of a machine gun in its socket on a plate that looks forward. */
  function mount(p,r){turned([[-r*.6,r*1.12],[r*.12,r*1.12],[r*.34,r*.95],[r*.36,r*.72],[0,r*.7]],P,{centre:p,n:24});ball([p[0]+r*.12,p[1],p[2]],r*.68,P,{n:16});for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;stud([p[0]+r*.2,p[1]+Math.sin(a)*r,p[2]+Math.cos(a)*r],r*.09)}}
  const mg=([x,y,z=0],length=.45,tilt=0,turn=0)=>at([x,y,z],[0,turn,tilt],()=>{k.muzzle([length,0,0],.008,'mg');bar([0,0,0],[length*.6,0,0],.026,iron);bar([length*.6,0,0],[length,0,0],.013,iron)})
  function star([x,y,z],r,colour,turn=[]){at([x,y,z],turn,()=>loft([-.006,.006].map(q=>Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2+Math.PI/2,d=i%2?r*.4:r;return [Math.cos(a)*d,Math.sin(a)*d,q]})),[colour,'paint']))}
  function cross([x,y,z],r,turn=[]){at([x,y,z],turn,()=>{for(const [w,d,c] of [[.34,.004,'#e6e2d6'],[.2,.009,'#1d1c1a']])for(const v of [0,1])box([0,0,0],v?[r*2,r*w*2*.55,d*2]:[r*w*2*.55,r*2,d*2],[c,'paint'])})}
  const hatch=(x,y,z,r,high=.05)=>{for(const s of [-1,1])box([x-r*.95,y+high*.5,z+s*r*.35],[r*.32,high*1.1,r*.2],P);bar([x-r*1.02,y+high*.6,z-r*.5],[x-r*1.02,y+high*.6,z+r*.5],.012,iron);turned([[0,r],[high*.7,r],[high,r*.9],[high,0]],P,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:24});tube([[x-r*.3,y+high,z],[x,y+high+.04,z],[x+r*.3,y+high,z]],[.01,.01,.01],iron,{n:6})}
  function cupola(x,y,z,r,high){hatch(x,y+high,z,r*.92);turned([[0,r],[high,r*.95],[high,0]],P,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:28});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box([x+Math.cos(a)*r*.97,y+high*.62,z+Math.sin(a)*r*.97],[.05,high*.5,r*.42],P,[0,-a,0]);box([x+Math.cos(a)*r*1.02,y+high*.62,z+Math.sin(a)*r*1.02],[.02,high*.26,r*.3],dark,[0,-a,0])}}
  const lamp=(x,y,z,r=.09)=>{turned([[-r*1.1,r*.3],[-r*.6,r*.9],[0,r],[0,r*.86]],P,{centre:[x,y,z]});ball([x-r*.06,y,z],[r*.26,r*.86,r*.86],glass,{n:14});turned([[-r*.02,r*.84],[r*.1,r*.92],[r*.1,r*1.02],[-r*.1,r*1.02]],P,{centre:[x,y,z],n:20});bar([x-r*.4,y-r*1.7,z],[x-r*.4,y-r*.8,z],.016,iron)}
  const exhaust=(x,y,z,long,r=.09,up=false)=>{up?bar([x,y,z],[x,y+long,z],r,rust,r,16):bar([x-long/2,y,z],[x+long/2,y,z],r,rust,r,16)}
  /** Fenders over the tracks. */
  const fender=(x0,x1,y,z,wide,look=P)=>{const h=Math.max(y,top+.04);for(const s of [-1,1]){box([(x0+x1)/2,h,s*z],[x1-x0,.022,wide],look);box([(x0+x1)/2,h-.03,s*(z+wide/2)],[x1-x0,.07,.014],look);for(const [x,e] of [[x0,-1],[x1,1]])box([x+e*.09,h-.055,s*z],[.23,.02,wide],look,[0,0,-e*.5]);for(let i=1;i<6;i++)box([x0+(x1-x0)*i/6,h+.014,s*z],[.03,.012,wide],look)}}
  const tools=(x,y,z)=>{for(const s of [z,-z]){bar([x-.5,y,s],[x+.5,y,s],.018,wood,.018,8);box([x+.55,y,s],[.16,.03,.1],steel)}}
  const grille=(x0,x1,y,z0,z1,n=7,look=dark)=>{const w=Math.abs(x1-x0),d=Math.abs(z1-z0),x=(x0+x1)/2,z=(z0+z1)/2;for(const s of [-1,1]){box([x,y,z+s*d/2],[w+.04,.035,.04],P);box([x+s*w/2,y,z],[.04,.035,d],P)};for(let i=0;i<n;i++)box([x0+(x1-x0)*(i+.5)/n,y,(z0+z1)/2],[(x1-x0)/n*.45,.02,z1-z0],look)}
  const slit=(x,y,z,wide=.25,turn=[])=>box([x,y,z],[.02,.03,wide],dark,turn)
  const rivets=(from,to,n)=>{for(let i=0;i<n;i++){const f=i/(n-1||1);ball(from.map((v,j)=>v+(to[j]-v)*f),.017,P,{n:5})}}
  /** What crews carried and what sat on the plates. Places are [x,y,z]; spec names them, see tankFit.js. */
  function equip(spec){
    const {tow=[],tools=[],cable=[],spare=[],bins=[],rolls=[],masts=[],scopes=[],eyes=[],hatches=[],cans=[],jack=[],vents=[],plates=[],rails=[],bolts=[],sight=[],pots=[],boxes=[]}=spec
    start('tow')
    for(const [x,y,z] of tow)for(const s of [-1,1]){box([x,y,s*z],[.12,.1,.04],P);ring([x+Math.sign(x)*.09,y-.02,s*z],.055,.016,steel,[0,0,0],16)}
    start('tools')
    // Shovel, axe and crowbar in their clamps; s is the side
    for(const [x,y,z,flat=0] of tools)at([x,y,z],[flat,0,0],()=>{const s=Math.sign(z)||1;bar([-.55,.0,0],[.2,0,0],.016,wood,.016,8);loft([[.18,.02],[.26,.09],[.44,.085],[.48,.02]].map(([a,w])=>[[a,-w,-.007],[a,w,-.007],[a,w,.007],[a,-w,.007]]),steel);bar([-.5,.13,s*.01],[.32,.13,s*.01],.015,wood,.013,8);loft([[.24,.1,.01],[.34,.16,.004]].map(([a,b,t])=>[[a,.13-b*.9,-t],[a,.13+b*.45,-t],[a,.13+b*.45,t],[a,.13-b*.9,t]]),steel);bar([-.6,-.12,0],[.45,-.12,0],.012,iron,.012,6);for(const a of [-.35,.05])box([a,0,0],[.03,.34,.03],iron)})
    start('tow')
    // A steel rope with an eye at each end, given by its places
    for(const line of cable){tube(line,line.map(()=>.018),steel,{n:7,steps:6});for(const [p,q] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){const d=Math.atan2(p[1]-q[1],p[0]-q[0]);ring([p[0]+Math.cos(d)*.07,p[1]+Math.sin(d)*.07,p[2]],.055,.016,steel,Math.abs(p[1]-q[1])<.02&&Math.abs(p[2]-q[2])>.2?[Math.PI/2,0,0]:[0,0,0],16)}}
    start('spare')
    // Spare track links beside each other: place, number, size, slope of the plate
    for(const [x,y,z,n,w=.34,slope=0,side=false] of spare)at([x,y,z],[side?Math.PI/2:0,0,slope],()=>{for(let i=0;i<n;i++)at(side?[(i-(n-1)/2)*.17,0,0]:[0,0,(i-(n-1)/2)*(w+.02)],[],()=>{box([0,.025,0],[.14,.045,w],i%2?iron:worn);box([0,.06,0],[.05,.05,w*.12],iron);for(const e of [-1,1])box([0,.03,e*w*.44],[.16,.06,w*.09],worn)})})
    start('bins')
    for(const [x,y,z,a,b,c] of bins){box([x,y,z],[a,b,c],P);box([x,y+b/2,z],[a+.03,.025,c+.03],P);for(const s of [-1,1])box([x+s*a*.28,y+b*.36,z+Math.sign(z||1)*c/2],[.04,.09,.03],iron)}
    for(const [x,y,z,a,b,c] of boxes){box([x,y,z],[a,b,c],['#7a6440','wood']);box([x,y,z],[.03,b+.02,c+.02],iron)}
    for(const [x,y,z,long,r=.1] of rolls){turned([[-long/2,0],[-long/2,r*.85],[-long*.46,r],[long*.46,r],[long/2,r*.85],[long/2,0]],canvas,{centre:[x,y,z],turn:[0,Math.PI/2,0],n:16});for(const f of [-.28,.28])ring([x,y,z+long*f],r*1.03,.012,['#4b3521','leather'],[],18)}
    start('aerial')
    for(const [x,y,z,h=1.6] of masts){bar([x,y,z],[x,y+.12,z],.035,iron,.022,10);bar([x,y+.1,z],[x-.12,y+h,z],.008,iron,.004,6)}
    start('scope')
    for(const [x,y,z] of scopes){box([x,y+.04,z],[.11,.08,.15],P);box([x+.057,y+.045,z],[.01,.045,.11],glass)}
    start('tow')
    for(const [x,y,z] of eyes)ring([x,y,z],.045,.013,P,[],14)
    start('hatch')
    for(const [x,y,z,a,c] of hatches){box([x,y+.012,z],[a,.03,c],P);for(const s of [-1,1])bar([x-a/2,y+.03,z+s*c*.22],[x-a/2,y+.03,z+s*c*.42],.016,iron,.016,8);tube([[x+a*.2,y+.02,z-.06],[x+a*.2,y+.07,z-.04],[x+a*.2,y+.07,z+.04],[x+a*.2,y+.02,z+.06]],[.009,.009,.009,.009],iron,{n:6})}
    start('bins')
    for(const [x,y,z] of cans){box([x,y,z],[.16,.42,.33],P);box([x+.081,y,z],[.01,.3,.05],iron,[.75,0,0]);box([x+.081,y,z],[.01,.3,.05],iron,[-.75,0,0]);bar([x,y+.235,z-.07],[x,y+.235,z+.07],.012,iron)}
    start('tools')
    for(const [x,y,z] of jack){bar([x-.2,y,z],[x+.16,y,z],.06,iron,.06,14);bar([x+.16,y,z],[x+.27,y,z],.035,steel);box([x-.2,y,z],[.05,.16,.16],iron)}
    start('grille')
    for(const [x,y,z,r=.13] of vents)ball([x,y,z],[r,r*.5,r],P,{to:Math.PI/2,n:16})
    start()
    for(const [x,y,z,a,b,c,rz=0] of plates){box([x,y,z],[a,b,c],P,[0,0,rz])}
    start('rail')
    for(const [a,b] of rails){const d=b.map((q,i)=>q-a[i]),n=Math.hypot(...d)>.7?3:2,out=Math.sign(a[2])*.05;tube([[a[0],a[1],a[2]-out],a,b,[b[0],b[1],b[2]-out]],[.012,.012,.012,.012],P,{n:6});if(n>2)bar([a[0]+d[0]/2,a[1]+d[1]/2,a[2]-out],[a[0]+d[0]/2,a[1]+d[1]/2,a[2]],.01,P,.01,6)}
    start()
    for(const [a,b,n] of bolts)for(let i=0;i<n;i++){const f=i/(n-1||1);ball(a.map((q,j)=>q+(b[j]-q)*f),.016,P,{n:5})}
    start('scope')
    for(const [x,y,z] of sight){bar([x-.02,y,z],[x+.05,y,z],.03,P,.026,12);bar([x+.045,y,z],[x+.055,y,z],.016,dark,.016,10)}
    start('smoke')
    // Dischargers for smoke
    for(const [x,y,z] of pots)for(let i=0;i<3;i++)bar([x+i*.09,y,z],[x+.08+i*.09,y+.15,z+Math.sign(z)*.05],.04,iron,.04,12)
    start()
  }
  return namedAll({tankturret:'tower cast',mantlet:'shield mount',gun:'gun',mg:'mg',badge:'star cross',hatch:'hatch cupola',headlamp:'lamp',exhaust:'exhaust',fender:'fender',tools:'tools',grille:'grille',scope:'slit'},{...k,equip,arm,P,iron,dark,steel,rust,wood,canvas,glass,body,tower,round,cast,wheel,track,running,blocks,stud,shield,mount,seam,bogie,gun,mg,star,cross,hatch,cupola,lamp,exhaust,fender,tools,grille,slit,rivets,hull})
}
