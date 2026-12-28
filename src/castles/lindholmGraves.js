import {arc,at,DARK,frame,LEAVES,PLAIN,PLASTER,THATCH,within,WOOD} from './kit.js'
import {chance} from './viking.js'

// Graves and houses of Lindholm Høje: boulders, stones set as ships, ovals, circles, triangles and squares, houses with bowed walls, drifting sand and a ridged field.
const INKS=['#97928a','#a89a90','#aa8f84','#85827d','#b5aea2','#8f8579','#7a7773','#a07f74']
const mix=(a,b,t)=>a+(b-a)*t

/** k: the kit, G(x, z): the ground the stones stand on. */
export function graves(k,G){
  let n=0,plain=true
  const roll=()=>chance(++n*1.37+.11)
  /** A boulder, w and d wide, h high above the ground. */
  function stone(x,z,w,d,h,turn=roll()*360,ink=INKS[Math.floor(roll()*INKS.length)]){
    const y=G(x,z)-.06,f=frame(x,z,turn),big=h>.62,m=big?8:6,tip=[(roll()-.5)*w*.34,(roll()-.5)*d*.34],rows=(big?[[-.12,1],[h*.42,1],[h*.8,.74]]:[[-.1,1],[h*.6,.84]]).map(([up,r],j)=>Array.from({length:m},(_,i)=>{
      const a=i/m*6.2832,e=r*(.86+.28*roll()),u=Math.cos(a)*w/2*e+tip[0]*j*.5,v=Math.sin(a)*d/2*e+tip[1]*j*.5,[p,q]=at(f,u,v),[s,t]=at({...f,x:0,z:0},Math.cos(a)/w,Math.sin(a)/d),c=[s,[.05,.55,1.3][j+(big?0:1)*(j>0)]/(h+.3)*.75,t],l=Math.hypot(...c);return [[p,y+up+(j?(roll()-.5)*h*.16:0),q],c.map(o=>o/l)]
    })),[tx,tz]=at(f,...tip),top=[[tx,y+h,tz],[0,1,0]]
    const face=(...c)=>k.tri(...c.map(o=>o[0]),c.map(([o])=>[o[0]+o[2],o[1]]),c.map(o=>o[1]))
    k.using({ink,kind:PLAIN,loose:plain||'roof'},()=>{for(let i=0;i<m;i++){const o=(i+1)%m;for(let j=0;j<rows.length-1;j++){const [a,b,c,e]=[rows[j][i],rows[j][o],rows[j+1][o],rows[j+1][i]];face(b,a,e);face(b,e,c)};face(rows.at(-1)[o],rows.at(-1)[i],top)}})
  }
  /** Stones along a line of points in the frame of a grave, about `every` metres apart. size(t): how high at the part t of the way. */
  function along(f,line,every,size,closed=true,gone=.05){
    const pts=closed?[...line,line[0]]:line,parts=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])),all=parts.reduce((a,b)=>a+b,0),m=Math.max(3,Math.round(all/every))
    for(let i=0;i<m;i++){
      let s=(i+.5)/m*all,j=0;while(j<parts.length-1&&s>parts[j])s-=parts[j++]
      const t=s/parts[j],a=mix(pts[j][0],pts[j+1][0],t),b=mix(pts[j][1],pts[j+1][1],t),h=size((i+.5)/m)*(.72+.56*roll());if(roll()<gone)continue
      const [x,z]=at(f,a+(roll()-.5)*.16,b+(roll()-.5)*.16),turn=f.turn+Math.atan2(pts[j+1][1]-pts[j][1],pts[j+1][0]-pts[j][0])*57.3+(roll()-.5)*26
      stone(x,z,Math.min(every*1.02,h*(1.15+.7*roll())),h*(.8+.4*roll()),h,turn)
    }
  }
  /** Stones set as a ship: two bowed sides, high stones at stem and stern. */
  function ship(x,z,turn,l,w){
    const f=frame(x,z,turn),big=.34+l*.017,every=Math.max(.72,.6+l*.022),side=s=>Array.from({length:13},(_,i)=>{const t=-1+2*i/12;return [t*(l/2-.55),s*w/2*(1-Math.abs(t)**2.1)]})
    for(const s of [-1,1])along(f,side(s),every,t=>big*(.88+.5*Math.abs(t*2-1)**2),false)
    for(const s of [-1,1]){const h=big*(s>0?2.15:1.8)*(.85+.4*roll()),[a,b]=at(f,s*l/2,0);stone(a,b,h*.72,h*.52,h,turn+90+(roll()-.5)*30)}
  }
  const oval=(x,z,turn,l,w)=>along(frame(x,z,turn),Array.from({length:16},(_,i)=>[Math.cos(i/16*6.2832)*l/2,Math.sin(i/16*6.2832)*w/2]),.78,()=>.4)
  const circle=(x,z,r,post)=>{along(frame(x,z,roll()*360),arc(0,0,r,0,360,16),.86,()=>.44);if(post)stone(x,z,.62,.45,1.15+roll()*.5)}
  /** Three sides that bend inwards, with higher stones at the corners. */
  function triangle(x,z,turn,l,post){
    const f=frame(x,z,turn),c=[0,1,2].map(i=>[Math.cos(i*2.0944)*l*.577,Math.sin(i*2.0944)*l*.577]),bend=.1+roll()*.12
    c.forEach((p,i)=>{const q=c[(i+1)%3];along(f,Array.from({length:7},(_,j)=>{const t=j/6,b=1-bend*4*t*(1-t);return [mix(p[0],q[0],t)*b,mix(p[1],q[1],t)*b]}),.9,()=>.4,false);const [a,b]=at(f,...p);stone(a,b,.6,.5,.8+roll()*.4)})
    if(post)stone(x,z,.66,.46,1.2+roll()*.55)
  }
  const square=(x,z,turn,l,post)=>{const r=l/2;along(frame(x,z,turn),[[-r,-r],[r,-r],[r,r],[-r,r]],.88,()=>.42);if(post)stone(x,z,.6,.45,1.1+roll()*.4)}
  /** A low mound of earth over burnt bones. */
  const low=(x,z,r,h,ink='#7f8350')=>k.using({ink,kind:PLASTER,loose:true},()=>{const m=9,ring=(q,up)=>Array.from({length:m},(_,i)=>{const a=-i/m*6.2832,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;return [u,G(u,v)+up,v]}),a=ring(r,-.06),b=ring(r*.55,h*.82),up=[0,1,0],lean=i=>{const t=-i/m*6.2832,e=h/r*1.2;return [Math.cos(t)*e,1,Math.sin(t)*e].map(v=>v/Math.hypot(1,e))}
    for(let i=0;i<m;i++){const o=(i+1)%m,uv=l=>l.map(p=>[p[0],p[2]]);k.quad(a[i],a[o],b[o],b[i],uv([a[i],a[o],b[o],b[i]]),[lean(i),lean(o),lean(o),lean(i)]);const t=[b[i],b[o],[x,G(x,z)+h,z]];k.tri(...t,uv(t),[lean(i),lean(o),up])}
  })
  /** Stones that the small picture on the map shows. */
  const marked=draw=>{plain=false;draw();plain=true}
  return {roll,marked,stone,ship,oval,circle,triangle,square,low}
}

/** Sand or bare earth on the ground where want(x, z) is above 0, its edge cut along that line. */
export function spread(k,ground,want,[x0,z0,x1,z1],step,ink,lift=.1,kind=PLASTER){
  const p=(x,z)=>[x,ground(x,z)+lift,z,want(x,z)]
  k.using({ink,kind,loose:true},()=>{for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step){
    const a=p(x,z),b=p(x+step,z),c=p(x+step,z+step),d=p(x,z+step)
    for(const t of [[a,d,c],[a,c,b]]){
      const cut=t.flatMap((q,i)=>{const r=t[(i+1)%3],s=q[3]/(q[3]-r[3]);return [...q[3]>=0?[q]:[],...q[3]*r[3]<0?[q.map((v,j)=>v+(r[j]-v)*s)]:[]]})
      if(cut.length>2)k.polygon(cut.map(q=>q.slice(0,3)))
    }
  }})
}

/** Parts of the village: a house with bowed walls and the field with its ridges. */
export function village(k,G){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:'roof'},draw)
  /** A long house whose walls and ridge bow like a ship. Doors in both long walls, slanting posts outside. */
  function bowed(x,z,turn,l,w,{end=w*.72,eaves=1.9,rise=w*.62,reed='#8a7d66',wall='#86705a',seed=1}={}){
    const f=frame(x,z,turn),m=10,half=t=>mix(end/2,w/2,1-t*t),spots=Array.from({length:m+1},(_,i)=>-1+2*i/m),y=spots.flatMap(t=>[-1,1].map(s=>G(...at(f,t*l/2,s*half(t))))).reduce((a,b)=>a+b)/(2*m+2)+.06,p=(u,v,h)=>{const [a,b]=at(f,u,v);return [a,y+h,b]},peak=t=>eaves+rise*(1-.12*t*t),o=.55,over=t=>eaves-o*rise/half(t)*.8
    const both=(s,...q)=>s>0?k.quad(...q):k.quad(q[1],q[0],q[3],q[2],q[4]&&[q[4][1],q[4][0],q[4][3],q[4][2]])
    for(let i=0;i<m;i++){const a=spots[i],b=spots[i+1],u=a*l/2,v=b*l/2,g=l/2+.45,U=a*g,V=b*g
      for(const s of [-1,1]){
        loose(wall,WOOD,()=>both(s,p(u,s*half(a),-.6),p(v,s*half(b),-.6),p(v,s*half(b),eaves+.05),p(u,s*half(a),eaves+.05),[[-.6,u],[-.6,v],[eaves,v],[eaves,u]]))
        loose(reed,THATCH,()=>{const A=p(U,s*(half(a)+o),over(a)),B=p(V,s*(half(b)+o),over(b)),C=p(V,0,peak(b)+.1),D=p(U,0,peak(a)+.1),down=q=>[q[0],q[1]-.3,q[2]],L=Math.hypot(half(a)+o,rise)
          both(s,A,B,C,D,[[U,0],[V,0],[V,L],[U,L]]);both(s,down(A),down(B),B,A,[[U,-.3],[V,-.3],[V,0],[U,0]]);both(-s,down(A),down(B),down(C),down(D),[[U,0],[V,0],[V,L],[U,L]])})
        loose('#76653f',LEAVES,()=>both(s,p(U,s*.42,peak(a)-.05),p(V,s*.42,peak(b)-.05),p(V,0,peak(b)+.26),p(U,0,peak(a)+.26)))
      }
    }
    for(const s of [-1,1]){
      loose(wall,WOOD,()=>{const e=end/2,q=[p(s*l/2,s*e,-.6),p(s*l/2,-s*e,-.6),p(s*l/2,-s*e,eaves),p(s*l/2,0,peak(1)),p(s*l/2,s*e,eaves)],t=[[-.6,0],[-.6,end],[eaves,end],[peak(1),e],[eaves,0]];for(let i=1;i<4;i++)k.tri(q[0],q[i],q[i+1],[t[0],t[i],t[i+1]])})
      loose(reed,THATCH,()=>{const g=s*(l/2+.45),e=half(1)+o;for(const v of [-1,1])both(s*v,p(g,v*e,over(1)-.3),p(g,0,peak(1)-.2),p(g,0,peak(1)+.1),p(g,v*e,over(1)))})
      // Crossed boards above the gables and the hole for the smoke.
      loose('#6a5842',WOOD,()=>{for(const v of [-1,1])k.beam(p(s*(l/2+.5),v*(half(1)+.4),over(1)+.05),p(s*(l/2+.5),-v*.45,peak(1)+.75),.09,.2)})
      loose('#17130f',DARK,()=>{const d=s*(l/2+.02),q=[p(d,s*.3,peak(1)-1.05),p(d,-s*.3,peak(1)-1.05),p(d,0,peak(1)-.45)];k.polygon(s>0?q:[q[1],q[0],q[2]])})
      loose('#75644d',WOOD,()=>{const c=Math.max(4,Math.round(l/1.9));for(let i=0;i<=c;i++){const t=-1+2*i/c,u=t*(l/2-.12);k.beam(p(u,s*(half(t)+.95),-.3),p(u,s*(half(t)+.06),eaves-.05),.18,.14)}})
      const d=s*l*.2,t=d/(l/2),q=(a,h,b)=>p(d+a,s*(half(t)+b),h)
      loose('#17130f',DARK,()=>both(s,q(-.45,0,.07),q(.45,0,.07),q(.45,1.68,.07),q(-.45,1.68,.07)))
      loose('#6d5a43',WOOD,()=>{for(const a of [-.52,.52])k.beam(q(a,-.1,.08),q(a,1.8,.08),.13);k.beam(q(-.65,1.76,.08),q(.65,1.76,.08),.15)})
    }
  }
  /** A field ploughed into narrow, high ridges that run along turn, inside a ring. */
  function ridges(ring,turn,ink='#6d5842',{apart=1.35,high=.3}={}){
    const c=ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]),f=frame(...c,turn),reach=Math.max(...ring.map(([x,z])=>Math.hypot(x-c[0],z-c[1])))
    k.using({ink,kind:PLASTER,loose:true},()=>{for(let b=-reach;b<reach;b+=apart){
      const inside=[];for(let a=-reach;a<=reach;a+=1)if(within(ring,...at(f,a,b)))inside.push(a)
      if(inside.length<5)continue
      const from=inside[0],to=inside.at(-1),m=Math.ceil((to-from)/5),p=(i,e,h)=>{const [x,z]=at(f,mix(from,to,i/m),b+e*apart+Math.sin((i*5+b)*.21)*.16);return [x,G(x,z)+h,z]}
      for(let i=0;i<m;i++)for(const [e0,h0,e1,h1] of [[.5,.06,.22,high],[.22,high,-.22,high],[-.22,high,-.5,.06]]){const q=[p(i,e0,h0),p(i+1,e0,h0),p(i+1,e1,h1),p(i,e1,h1)];k.quad(...q)}
    }})
  }
  return {bowed,ridges}
}
