import * as T from 'three'
import {black,brass,copper,cream,dull,glass,iron,lampLight,red,steel,white,wood} from './parts.js'

// Electric and diesel locomotives, railcars and high-speed trains. Of long trains the model shows the leading car.
const flip=[1,-1],paint=c=>[c,'enamel'],grille=['#2b2d30','iron']
/** The edges of doors. */
const doors=(s,list,ya,yb,edge=grille,wide=.62)=>{for(const x of list){for(const e of flip)s.side(x+e*wide/2-.014,x+e*wide/2+.014,ya,yb,edge,.012)}}
/** A nose that thins out over long metres before end. ends: what is left of it at the tip. */
const eased=(x,end,long,power=2)=>Math.max(0,1-Math.max(0,(x-(end-long))/long)**power)
/** A smooth line through measured points [x, value], for noses read off a photograph. It never swings beyond them. */
const through=points=>{
  const n=points.length,d=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0])),m=points.map((_,i)=>!i?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]))
  return x=>{if(x<=points[0][0])return points[0][1];let i=0;while(i<n-2&&x>points[i+1][0])i++;const [a,p]=points[i],[b,q]=points[i+1],h=b-a,t=Math.min(1,(x-a)/h),u=1-t;return p*(1+2*t)*u*u+m[i]*h*t*u*u+q*t*t*(3-2*t)-m[i+1]*h*t*t*u}
}

/** A locomotive body seen as outlines one above the other: rows of [height, half length, half width, depth of the rounded front]. q: how square its corners are. */
function hull(k,rows,{q=3.2,n=18}={}){
  const at=y=>{let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;const [a,b]=[rows[i-1],rows[i]],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));return [1,2,3].map(j=>a[j]+(b[j]-a[j])*t)}
  // u runs over the front from -1 to 1.
  const point=(y,u,e=1,off=0)=>{const f=w=>{const [l,h,d]=at(y),a=Math.min(1,Math.abs(w));return [l-d*(1-(1-a**q)**(1/q)),y,w*h]};const [x,,z]=f(u);if(!off)return [e*x,y,z]
    const s=.01,A=f(Math.max(-1,u-s)),B=f(Math.min(1,u+s)),C=f(u),lo=Math.max(rows[0][0],y-.02),hi=Math.min(rows.at(-1)[0],y+.02),g=w=>{const [l,h,d]=at(w),a=Math.min(1,Math.abs(u));return [l-d*(1-(1-a**q)**(1/q)),w,u*h]},D=g(lo),F=g(hi)
    const o=new T.Vector3(B[0]-A[0],0,B[2]-A[2]).cross(new T.Vector3(F[0]-D[0],F[1]-D[1],F[2]-D[2]));if(o.x*1e-3+o.z*C[2]+o.x*C[0]<0)o.negate();o.normalize();return [e*(x+o.x*off),y+o.y*off,z+o.z*off]}
  const sheet=(grid,look)=>{const m=grid[0].length,P=grid.flat(2),I=[];for(let i=0;i<grid.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j;I.push(a,a+m,a+1,a+1,a+m,a+m+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
    // Faces look away from the middle of the body.
    const v=g.attributes.position,o=g.attributes.normal;let sum=0;for(let i=0;i<v.count;i++)sum+=o.getX(i)*v.getX(i)*.2+o.getZ(i)*v.getZ(i)+o.getY(i)*(v.getY(i)-2)*.2
    if(sum<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals()}k.add(g,look)}
  const us=Array.from({length:n+1},(_,i)=>Math.sin((i/n-.5)*Math.PI))
  return {point,at,
    /** The body between two heights, all around. */
    band(ya,yb,look,off=0){for(const e of flip)sheet([ya,yb].map(y=>us.map(u=>point(y,u,e,off))),look);for(const s of flip){const row=y=>{const a=point(y,s,1,off);return [-1,-.5,0,.5,1].map(t=>[a[0]*t,y,a[2]])};sheet([row(ya),row(yb)],look)}},
    lid(y,look){const a=us.map(u=>point(y,u)),b=us.map(u=>point(y,u,-1));sheet([a,b],look)},
    /** Something flat on the front between two heights and two places of u, which may change with the height. */
    panel(ya,yb,ua,ub,look,off=.014,e=1,m=3,w=10){const f=v=>typeof v==='function'?v:()=>v;sheet(Array.from({length:m+1},(_,i)=>{const y=ya+(yb-ya)*i/m,a=f(ua)(y),b=f(ub)(y);return Array.from({length:w+1},(_,j)=>point(y,a+(b-a)*j/w,e,off))}),look)}
  }
}

export const motors={
  siemens(k){
    // The little engine of 1879 with one of its three carriages. Its driver sat astride.
    const green=paint('#34503c'),r=.14
    for(const x of [.36,-.36])k.wheelset(x,r,{tone:iron,spokes:0,wide:.05,hub:.04})
    for(const s of flip){k.box([0,.24,s*.36],[1.4,.12,.05],iron);k.box([0,.42,s*.3],[1.2,.2,.03],green)}
    k.pad([0,.5,0],[1.15,.36,.56],green,[],.05);k.pad([-.05,.75,0],[.8,.14,.34],['#4a2c1c','leather'],[],.06);k.box([.5,.75,0],[.12,.28,.3],iron)
    k.turned([[-.3,.01],[-.3,.17],[.3,.17],[.3,.01]],copper,{n:24,centre:[0,.3,0]});k.bar([.52,.8,0],[.52,1.0,0],.015,steel);k.bar([.52,1,-.14],[.52,1,.14],.014,brass);k.vase([[.88,.05],[.9,.05]],brass,[.36,0,.05],16)
    for(const e of flip)k.box([e*.72,.27,0],[.05,.14,.5],iron);k.bar([.05,.03,0],[.05,.24,0],.02,copper)
    const m=-2.05;for(const x of [.6,-.6])k.wheelset(m+x,.14,{tone:iron,spokes:0,wide:.05,hub:.04})
    k.box([m,.27,0],[2.2,.08,.62],wood);for(const e of flip)k.box([m+e*1.05,.62,0],[.05,.68,.62],wood);k.box([m,.52,0],[2.05,.05,.7],wood);k.box([m,.78,0],[2.05,.42,.035],wood)
    for(const s of flip){k.box([m,.2,s*.52],[2,.03,.18],wood);for(const x of [-.9,.9])k.bar([m+x,.27,s*.33],[m+x,.21,s*.55],.012,iron)}k.bar([-.72,.27,0],[m+1.1,.27,0],.02,iron)
    k.track(-3.7,1.4,{gap:.42,third:true,long:.95})
  },
  crocodile(k){
    const green=paint('#2f4a36'),r=.675
    for(const e of flip){
      const X=x=>e*x,at=[3.05,4.75,6.45]
      k.engine({at:at.map(X),r,c:.3,spokes:14,tone:red,main:0,gear:false});k.wheelset(X(8.25),.475,{spokes:10})
      // The jackshaft turns with the wheels and moves them by slanting and level rods.
      for(const s of flip){const Z=s*(k.across+.24),c=.3,a=[X(1.72),1.02],pose=(x,y)=>d=>{const q=-d/r+(s>0?0:-Math.PI/2);return new T.Matrix4().makeTranslation(x+Math.cos(q)*c,y+Math.sin(q)*c,Z)}
        k.moves(pose(...a),()=>{k.bar([0,0,0],[X(3.05)-a[0],r-a[1],0],.055,steel,.055,10);k.bar([0,0,0],[X(4.75)-a[0],r-a[1],0],.045,steel,.045,10);k.spun([[-.05,.01],[-.05,.12],[.05,.12],[.05,.01]],steel,18)})
        k.moves(d=>new T.Matrix4().makeRotationZ(-d/r+(s>0?0:-Math.PI/2)).setPosition(a[0],a[1],s*(k.across+.13)),()=>{k.spun([[-.05,.01],[-.05,.42],[.05,.42],[.05,.01]],red,28);k.box([-.24,0,s*.04],[.3,.5,.05],red)})
        k.box([X(5),1.32,s*1.2],[8.2,.14,.08],black);k.box([X(5.2),1.42,s*1.15],[7.9,.04,.55],black)}
      k.box([X(5.3),1.05,0],[7.6,.45,1.1],black)
      // The long low snout with its gratings
      k.pad([X(5.35),2.08,0],[6.7,1.3,1.75],green,[],.1);k.box([X(5.35),2.76,0],[6.5,.06,1.6],green);for(const s of flip)for(let i=0;i<5;i++){k.box([X(2.85+i*1.2),2.15,s*.88],[.85,.62,.015],i%2?green:grille);k.box([X(2.85+i*1.2),2.15,s*.885],[.9,.02,.02],green)}
      for(const s of flip)k.bar([X(2.1),2.95,s*.72],[X(8.5),2.95,s*.72],.018,steel,.018,6)
      k.buffers(X(9.1),e);k.box([X(8.85),1.42,0],[.6,.05,2.7],black);for(const s of flip)k.lamp(X(9.05),1.62,s*.85,.13,black,e);k.lamp(X(8.72),2.95,0,.13,black,e);k.steps(X(8.6),1.25,[.4,.75])
    }
    k.pad([0,2.62,0],[4.4,2.5,2.92],green,[],.08);k.roof(-2.45,2.45,1.52,3.84,.32,paint('#4c4f50'))
    for(const s of flip)for(const [x,w] of [[-1.72,.55],[-.62,.8],[.62,.8],[1.72,.55]]){k.box([x,3.2,s*1.465],[w,.7,.015],glass);k.box([x,2.8,s*1.47],[w+.1,.04,.03],steel)}
    for(const e of flip)for(const s of flip)k.box([e*2.205,3.3,s*.98],[.015,.62,.66],glass)
    for(const s of flip)k.box([0,1.72,s*1.47],[4.2,.03,.01],cream),k.sign(0,2.25,s*1.47,.9,.2)
    k.pantograph(1.35,4.12,{high:1});k.pantograph(-1.35,4.12,{down:true});k.track(-10.4,10.4)
  },
  zeppelin(k){
    const silver=['#c3c6c6','bright'],r=.5
    for(const x of [9.8,-9.8]){k.wheelset(x,r,{tone:dull,spokes:0});for(const s of flip)k.box([x,.62,s*(k.across+.14)],[.9,.2,.1],black)}
    const form=x=>{const a=Math.max(0,(x-9.6)/3.1),q=Math.sqrt(Math.max(.004,1-a*a)),b=Math.max(0,(-8.2-x)/4.4),t=1-.86*b**1.6;return {w:1.33*(.12+.88*q)*t,y0:x>0?1.75-1.35*Math.sqrt(q)+.0:.42+b*1.55,ys:1.75+.55*q*t,y1:1.8+1.0*q*(t*.92+.08)+b*.35,p:2.05,tuck:.3+.15*(1-q)}}
    const s=k.skin(form,[...k.tip(-12.6,-4.4,10).toReversed().map(x=>x).sort((a,b)=>a-b),...k.span(-7.6,9.4,14),...k.tip(12.7,3.1,14)],silver)
    s.windows(Array.from({length:12},(_,i)=>-6.7+i*1.22),.92,1.72,2.32);s.patch(10.9,12.3,x=>.42,1,glass,.014,true);for(const x of [11.35,11.85])s.patch(x-.03,x+.03,.4,1,silver,.022,true)
    doors(s,[8.6,-7.9],.75,2.35);s.side(-9,10.6,1.5,1.53,paint('#6d7072'),.006)
    // The screw of ash wood pushes from behind, its shaft slants upwards.
    k.vase([[2.75,.35],[2.95,.3],[3.0,.02]],silver,[-8.4,0,0]);for(const q of flip)for(let i=0;i<6;i++)k.tube([[-9.3-i*.28,2.55-i*.02,q*.42],[-9.38-i*.28,2.68-i*.02,q*.62]],[.045,.045],iron,{n:8})
    k.at([-12.62,2.18,0],[0,0,-.12],()=>k.moves(d=>new T.Matrix4().makeRotationX(d*1.6),()=>{k.turned([[-.42,.01],[-.34,.12],[-.1,.2],[.12,.2],[.12,.01]],silver,{n:22});for(let i=0;i<4;i++)k.at([-.05,0,0],[i*Math.PI/2,0,0],()=>k.loft([[.1,.05,.1],[.5,.13,.075],[.95,.15,.045],[1.3,.1,.025],[1.4,.02,.015]].map(([y,w,h])=>{const a=.75-y*.32;return Array.from({length:10},(_,j)=>{const q=j/10*Math.PI*2,u=Math.cos(q)*w,v=Math.sin(q)*h;return [u*Math.sin(a)*-1+v*Math.cos(a),y,u*Math.cos(a)+v*Math.sin(a)]})}),['#8a5a32','wood'],{smooth:true}))}))
    s.lamps(12.25,1.0,.12,silver);k.buffers(-11.4,-1,{tone:black,wide:1.6,apart:.62,r:.15,y:1.0});k.track(-14,14,{gap:.7})
  },
  hamburger(k){
    const violet=paint('#5b3d6b'),pale=paint('#e2d6b5'),r=.5
    k.bogie(0,[1.75,-1.75],r,{});for(const e of flip)k.bogie(e*16.9,[1.75,-1.75],r,{})
    const form=x=>{const q=eased(Math.abs(x),20.74,2.3,2.4);return {w:1.42*(.42+.58*Math.sqrt(q)),y0:.6,ys:2.55+.35*q,y1:2.75+1.05*Math.sqrt(q),p:2.5,tuck:.1}}
    for(const e of flip){
      const s=k.skin(form,e>0?[.28,...k.span(1,18.4,14),...k.tip(20.7,2.4,12)]:[...k.tip(-20.7,-2.4,12).toReversed(),...k.span(-18.4,-1,14),-.28].sort((a,b)=>a-b),violet)
      const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.side(...X(.28,20.64),2.02,3.02,pale,.008);s.windows(Array.from({length:9},(_,i)=>e*(2.2+i*1.55)),1.05,2.1,2.9)
      // Windscreen, coupling cover, the engine room with its louvres
      s.patch(...X(19.34,20.24),x=>s.level(x,2.32),x=>s.level(x,2.98),glass);for(const q of flip){k.box([e*20.46,2.62,q*.27],[.05,.6,.48],glass);k.lamp(e*20.36,1.25,q*.6,.13,violet,e)}
      s.windows([16.6,17.3,18].map(x=>e*x),.45,1.2,1.75,grille);doors(s,[e*1.15,e*18.9],.8,2.95);k.pad([e*20.71,.98,0],[.5,.46,.6],violet,[],.12);s.patch(...X(.6,18.8),.93,1,paint('#8b8d90'),.01,true)
      for(let i=0;i<4;i++)k.box([e*(4+i*3.4),3.84,0],[.6,.12,.34],paint('#8b8d90'))
    }
    k.box([0,2.05,0],[.6,2.7,2.45],['#2a2a2c','rubber']);k.track(-22.4,22.4,{gap:.7})
  },
  zephyr(k){
    // The leading car, read off the drawing with dimensions in Railway Age, 1934: bogies 60 feet 8 1/4 inches apart, axles 8 feet, wheels 3 feet
    const bright=['#cfd3d6','bright'],r=.457
    k.bogie(8.2,[1.22,-1.22],r,{high:.24});k.bogie(-10.3,[1.22,-1.22],r,{high:.24})
    // The front is a half cylinder that leans back; behind the engine room the roof steps down.
    const top=through([[-10.05,3.39],[2.04,3.39],[3.57,3.75],[10.2,3.76],[10.85,3.7],[11.08,3.32],[11.38,2.6],[11.55,1.98],[11.99,1],[12.35,.22]]),turn=through([[9.6,2.72],[10.4,2.2],[11.2,1.3],[11.8,.62],[12.35,.2]]),half=x=>x<9.9?1.37:1.37*Math.sqrt(Math.max(.02,1-((x-9.9)/2.46)**2.6))
    const s=k.skin(x=>({w:half(x),y0:x>11.6?.17:.29,ys:turn(x),y1:top(x),p:x>9.9?2.05:2.4,tuck:.05}),[...k.span(-10.05,1.8,10),2.04,2.3,2.8,3.3,3.57,...k.span(4.5,9.6,5),9.9,10.2,10.5,10.7,10.85,10.97,11.08,11.2,11.3,11.38,11.47,11.55,11.7,11.85,12,12.12,12.24,12.33,12.35],bright),under=y=>x=>Math.min(y,top(x)-.004)
    // Fluted sheets below the windows and on the roof, a dark line around the foot
    for(let i=0;i<8;i++)s.side(-10.05,9.2,1.1+i*.1,1.13+i*.1,dull,.012);for(let i=0;i<5;i++){s.side(-10.05,1.9,2.78+i*.1,2.805+i*.1,dull,.012);s.side(3.6,9.2,2.78+i*.12,2.805+i*.12,dull,.012)}
    for(const [y,h] of [[.98,.07],[1.93,.035],[2.72,.035]])s.side(-10.05,12.3,x=>Math.min(y,top(x)-.01),under(y+h),y<1?black:dull,.016)
    // Windows around the cab, the grating of the coolers above them, one lamp on top
    s.side(9.35,10.3,2.03,under(2.62),glass,.014);s.side(10.42,11.5,x=>Math.min(2.03,top(x)-.01),under(2.6),glass,.014);for(const x of [10.95,11.3])s.side(x-.03,x+.03,2.0,under(2.64),bright,.03)
    s.patch(10.97,11.3,x=>.72,1,black,.014,true);for(let i=0;i<3;i++)s.patch(11.02+i*.08,11.045+i*.08,.72,1,bright,.024,true);k.lamp(10.95,3.72,0,.17,bright)
    // Doors, the windows of the post office, the plates with the names
    doors(s,[9.0],.6,2.65);doors(s,[2.08,-6.2],.95,2.65);s.windows([-.72,-2.15,-3.6],.8,2.02,2.5);s.windows([-5.85,-6.6],.62,2.1,2.5)
    for(const q of flip){k.box([5.25,1.4,q*1.375],[4,.44,.03],bright);k.letters('BURLINGTON',5.25,1.27,q*1.395,.27,black,.2);k.letters('9900',10.05,1.3,q*1.38,.25,black,.2);k.box([-2.1,1.42,q*1.375],[3.6,.4,.03],bright);k.letters('US MAIL RAILROAD POST OFFICE',-2.1,1.36,q*1.395,.13,black,.16)}
    k.box([-10.15,1.95,0],[.2,2.7,2.4],['#2a2a2c','rubber']);k.box([-1,.42,0],[13.6,.3,2.2],['#8f9396','iron']);for(const z of [.3,-.3])k.vase([[3.7,.16],[3.92,.14],[3.92,.08]],black,[5.4,0,z],16)
    k.track(-11.9,13.2,{gap:.6})
  },
  gg1(k){
    const green=paint('#1f3a2c'),gold=paint('#d9b04a'),r=.724
    for(const e of flip){k.engine({at:[2.11,4.2,6.28].map(x=>e*x),r,spokes:14,tone:black,coupled:false,c:0,gear:false,box:false});k.bogie(e*9.55,[.965,-.965],.457,{});for(const s of flip){k.box([e*4.2,1.16,s*(k.across+.2)],[6.3,.26,.14],black);for(const x of [2.11,4.2,6.28])k.box([e*x,r,s*(k.across+.22)],[.36,.42,.16],dull)}}
    // One welded skin: low at both ends, high in the middle, by Raymond Loewy
    const form=x=>{const a=Math.abs(x),m=a<2.2?1:a>4.1?0:.5+.5*Math.cos((a-2.2)/1.9*Math.PI),q=eased(a,11.95,1.5,2.6),n=Math.sqrt(q);return {w:(1.12+.45*m-.1*Math.max(0,a-4.1)/8)*(.3+.7*n),y0:1.3,ys:2.35+.95*m-.3*(1-n),y1:2.95+1.35*m-.75*(1-n)-.12*Math.max(0,a-4.1)/8,p:2.3,tuck:0}}
    const s=k.skin(form,[...k.tip(-11.9,-1.7,9).sort((a,b)=>a-b),...k.span(-10,-4.4,6),...k.span(-4.1,4.1,18),...k.span(4.4,10,6),...k.tip(11.9,1.7,9)].sort((a,b)=>a-b),green)
    for(let i=0;i<5;i++)s.side(-11.8,11.8,x=>1.62+i*.085+.0,x=>1.645+i*.085,gold,.01)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.windows([e*1.65],.55,3.0,3.5);s.patch(...X(2.75,3.12),x=>.62,x=>.8,glass,.016);s.side(...X(4.8,9.4),2.15,2.55,grille);k.lamp(e*11.9,2.05,0,.16,green,e);k.pad([e*11.4,1.0,0],[1.1,.75,2.3],green,[],.25);k.knuckle(e*11.58,e);k.pantograph(e*2.6,4.05,{high:.75,down:e<0,tone:dull});for(const q of flip)k.bar([e*4.3,3.05,q*.7],[e*10.8,2.85,q*.6],.016,steel,.016,6)
      for(const q of flip)k.ladder(e*10.9,.35,1.3,1.24,q)}
    doors(s,[0],1.55,3.3);k.track(-13.6,13.6,{gap:.6})
  },
  e94(k){
    const green=paint('#3b4d3a'),grey=paint('#7d8183'),r=.625
    for(const e of flip){
      const X=x=>e*x;for(const x of [2.25,4.55,6.85])k.wheelset(X(x),r,{spokes:14,tone:black})
      for(const s of flip){k.box([X(4.55),1.0,s*(k.across+.2)],[5.9,.42,.1],black);for(const x of [2.25,4.55,6.85]){k.box([X(x),r,s*(k.across+.26)],[.32,.36,.14],dull);for(const o of [-.34,.34])k.bar([X(x+o),.5,s*(k.across+.26)],[X(x+o),.8,s*(k.across+.26)],.06,dull,.06,8)}}
      // Long hoods to both sides, each on a frame of its own
      k.pad([X(6.2),2.12,0],[4.75,1.62,1.95],green,[],.1);for(const s of flip)for(let i=0;i<3;i++)for(let j=0;j<6;j++)k.box([X(4.85+i*1.35),1.72+j*.16,s*.985],[1.05,.05,.03],grey)
      k.box([X(6.3),1.28,0],[5,.12,2.9],black);k.buffers(X(8.7),e);for(const s of flip){k.lamp(X(8.62),1.62,s*.85,.13,black,e);k.bar([X(4.2),1.95,s*1.4],[X(8.4),1.95,s*1.4],.018,steel,.018,6);for(let i=0;i<5;i++)k.bar([X(4.2+i*1.05),1.3,s*1.4],[X(4.2+i*1.05),1.95,s*1.4],.016,steel,.016,6)}k.lamp(X(8.62),3.0,0,.13,black,e);k.steps(X(8.2),1.3,[.4,.75])
      for(const s of flip)k.box([X(3.82),3.12,s*.95],[.02,.62,.62],glass)
    }
    k.pad([0,2.55,0],[7.6,2.45,2.95],green,[],.08);k.roof(-3.95,3.95,1.52,3.76,.3,grey)
    for(const s of flip){for(const x of [-3.25,3.25]){k.box([x,3.12,s*1.48],[.7,.62,.015],glass);k.box([x,2.76,s*1.49],[.8,.04,.03],steel)}for(const x of [-1.6,0,1.6]){k.box([x,3.2,s*1.48],[1.1,.4,.015],glass);for(let j=0;j<5;j++)k.box([x,2.05+j*.15,s*1.485],[1.15,.05,.03],grey)}for(const x of [-2.45,2.45])k.box([x,2.5,s*1.48],[.6,1.9,.01],['#33432f','enamel']);k.sign(0,1.65,s*1.485,.9,.18)}
    k.pantograph(2.5,4.03,{high:1.05});k.pantograph(-2.5,4.03,{down:true});for(let i=0;i<5;i++)k.bar([-1.2+i*.6,4.1,0],[-1.2+i*.6,4.32,0],.05,['#6b4a34','enamel'],.03,8);k.bar([-1.2,4.34,0],[1.2,4.34,0],.02,copper)
    k.track(-10.4,10.4)
  },
  f7(k){
    // The red and silver of the Santa Fe is the best known of its many liveries.
    const silver=['#c9cdd0','bright'],redPaint=paint('#a8201d'),yellow=paint('#e0b53c'),r=.508
    for(const x of [4.572,-4.572])k.bogie(x,[1.37,-1.37],r,{high:.24,tone:['#8f9396','iron']})
    // The bulldog nose
    const form=x=>{const a=Math.max(0,(x-6.05)/1.55),q=Math.sqrt(Math.max(.02,1-a**2.3)),c=x>5.5?Math.min(1,(x-5.5)/.75):0,z=c*c*(3-2*c);return {w:1.56*(.32+.68*q),y0:.95-.5*z,ys:3.35-z*.72-.55*(1-q),y1:4.15-z*1.05-.72*(1-q),p:2.4,tuck:x>5.8?.08:0}}
    const s=k.skin(form,[...k.span(-7.55,5.4,14),5.5,5.6,5.7,5.8,5.9,6,6.1,6.25,...k.tip(7.6,1.2,9)],silver)
    s.patch(4.25,7.58,x=>.02,1,redPaint,.008,true);s.side(-7.55,4.25,x=>3.02,x=>3.4,redPaint,.008);s.side(-7.55,4.3,2.96,3.02,yellow,.012);for(const e of [4.25])s.patch(e-.05,e+.03,.02,1,yellow,.013,true)
    s.side(4.2,7.56,x=>1.0,x=>1.06,yellow,.014);s.side(6.4,7.58,1.62,1.72,yellow,.014)
    s.patch(5.62,6.0,x=>.56,x=>.94,glass,.02);s.side(4.72,5.28,2.72,3.25,glass,.016)
    s.end(7.6,redPaint);k.lamp(7.62,2.2,0,.2,redPaint);k.box([7.63,1.65,0],[.02,.28,.62],yellow);k.box([7.64,1.65,0],[.02,.2,.5],redPaint)
    s.side(-6.6,3.7,2.62,2.94,grille,.012);for(let i=0;i<14;i++)s.side(-6.5+i*.75,-6.46+i*.75,2.62,2.94,silver,.02);for(const x of [-3.6,.4])s.windows([x],.4,2.05,2.5);for(let i=0;i<9;i++)s.side(-7.5,3.9,1.08+i*.1,1.11+i*.1,dull,.01)
    doors(s,[4.05,-6.9],1.05,2.95);for(const x of [-5.4,-4.2,-3,-1.8])k.vase([[4.05,.42],[4.2,.4],[4.2,.1]],dull,[x,0,0],20);for(const x of [.2,1.5])k.vase([[4.05,.17],[4.3,.15],[4.3,.08]],black,[x,0,0],16);k.box([2.9,4.25,.25],[.7,.12,.12],brass)
    k.pad([7.25,.55,0],[.8,.42,2],redPaint,[],.18);k.knuckle(7.18,1,.85);k.box([0,.72,0],[3.6,.55,2.3],black);k.box([-7.65,2.2,0],[.2,2.3,1],['#2a2a2c','rubber']);k.track(-9,9.2,{gap:.58})
  },
  v200(k){
    const wine=paint('#8d1a22'),slate=paint('#3a3f44'),pale=paint('#d9dbd8'),r=.475
    for(const x of [5.75,-5.75])k.bogie(x,[1.6,-1.6],r,{high:.22})
    const form=x=>{const a=Math.abs(x),q=eased(a,8.75,1.35,2.5),n=Math.sqrt(q),t=Math.max(0,(a-6.7)/1.6),z=Math.min(1,t);return {w:1.541*(.5+.5*n),y0:.72,ys:3.1-.75*z*z,y1:4.1-.98*z*z*(3-2*z)-.25*(1-n),p:2.5,tuck:.06}}
    const s=k.skin(form,[...k.tip(-8.7,-1.4,9),...k.span(-7.1,-6.6,3),...k.span(-6,6,14),...k.span(6.6,7.1,3),...k.tip(8.7,1.4,9)].sort((a,b)=>a-b),wine)
    s.side(-8.66,8.66,.78,1.42,slate,.008);s.patch(-6.6,6.6,.84,1,slate,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      // The bright V on the front and the band along the side
      s.side(...X(0,8.69),x=>1.5+Math.max(0,Math.abs(x)-6.9)*-.05,x=>1.6,pale,.013);k.tube([[e*8.6,2.05,.72],[e*8.79,1.72,.36],[e*8.8,1.45,0],[e*8.79,1.72,-.36],[e*8.6,2.05,-.72]],Array(5).fill(.035),pale,{n:8})
      s.patch(...X(7.18,7.86),.56,1,glass,.016,true);s.patch(...X(7.15,7.9),.985,1,wine,.03,true);s.side(...X(6.25,6.95),2.5,3.08,glass,.014)
      s.lamps(e*8.58,1.86,.13,pale,e);k.lamp(e*8.66,2.55,0,.12,pale,e);k.buffers(e*8.64,e,{tone:slate,wide:2.3,high:.3});for(const q of flip)k.ladder(e*6.6,.45,1.2,1.42,q)}
    s.windows([-2.9,-1.5,0,1.5,2.9],.7,2.5,3.0);for(const x of [-4.45,4.45])s.side(x-.75,x+.75,2.0,3.05,grille,.012);for(const e of flip)doors(s,[e*5.85],1.05,3.05);for(const x of [-3.2,3.2]){k.vase([[4.0,.5],[4.15,.48],[4.15,.1]],slate,[x,0,0],24);k.box([x-1.1,4.08,0],[.35,.16,.7],black)}
    k.box([0,.62,0],[4.6,.55,2.4],black);k.track(-10.2,10.2)
  },
  tee(k){
    const wine=paint('#8a1420'),pale=paint('#e8dcb8'),r=.45
    k.bogie(6.35,[1.7,-1.7],r,{high:.22});k.bogie(-6.6,[1.7,-1.7],r,{high:.22})
    // Behind the bulging nose the driver looks out from a dome on the roof.
    const form=x=>{const a=Math.max(0,(x-6.6)/2.9),q=Math.sqrt(Math.max(.004,1-a**2.1)),h=x>5.4?Math.min(1,(x-5.4)/2.4):0,z=h*h*(3-2*h);return {w:1.506*(.14+.86*q),y0:.55+.35*(1-q),ys:2.72-.75*z-.25*(1-q),y1:3.6-.75*z-.75*(1-q),p:2.35,tuck:.12}}
    const s=k.skin(form,[...k.span(-9.4,5.2,16),5.4,5.8,6.2,6.6,7,...k.tip(9.5,2.4,12)],wine)
    s.side(-9.4,8.7,x=>x>5.4?2.3-.52*Math.min(1,(x-5.4)/3):2.3,x=>x>5.4?2.42-.52*Math.min(1,(x-5.4)/3):2.42,pale,.012);s.side(-9.4,9.3,.62,.95,['#33363a','enamel'],.008);s.patch(-9.4,5,.88,1,paint('#9a9da0'),.008,true)
    const c=k.skin(x=>{const a=Math.max(0,(x-5.6)/.95),b=Math.max(0,(4.1-x)/1.1),q=Math.sqrt(Math.max(.01,1-a*a))*Math.sqrt(Math.max(.01,1-b*b));return {w:1.18*(.3+.7*q),y0:2.9,ys:3.3+.32*q,y1:3.4+.72*q,p:2.6,tuck:0}},[3,3.05,3.15,3.35,3.7,4.1,4.6,5.1,5.6,5.9,6.15,6.35,6.48,6.54],wine)
    c.patch(5.55,6.42,.12,.64,glass,.014);k.box([6.48,3.42,0],[.12,.36,1.1],glass);c.side(4.4,5.35,3.3,3.72,glass,.014)
    s.lamps(8.95,1.4,.14,pale);for(const q of flip){s.side(2.2,3.9,1.2,2.1,grille,.012);s.side(-1.4,.6,1.2,2.1,grille,.012)}k.lamp(9.46,1.95,0,.13,pale);k.box([9.52,1.5,0],[.06,.2,.62],pale)
    s.windows([-8.2,-6.9,-5.6,-4.3],.95,1.75,2.23);doors(s,[4.75,-3.1],.75,2.65);k.vase([[3.5,.55],[3.72,.52],[3.72,.1]],grille,[1.4,0,0],24);k.box([-.4,3.66,0],[.8,.16,.6],black);k.box([-9.55,2,0],[.3,2.7,2.5],['#2a2a2c','rubber']);k.pad([9.15,.72,0],[.7,.4,.9],wine,[],.14)
    k.track(-10.9,10.9)
  },
  deltic(k){
    const green=paint('#24472f'),lime=paint('#8fae3f'),r=.5715
    for(const x of [6.86,-6.86])k.bogie(x,[2.06,0,-2.06],r,{high:.24})
    // Two short noses with a windscreen above them
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-8.05)/.62)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,10.08,.9,2.6));return {w:1.34*(.62+.38*q),y0:.82,ys:2.95-.62*z-.2*(1-q),y1:3.82-1.08*z-.25*(1-q),p:2.6,tuck:.04}}
    const s=k.skin(form,[...k.tip(-10.0,-1,8),...k.span(-8.9,-7.9,7),...k.span(-7.3,7.3,12),...k.span(7.9,8.9,7),...k.tip(10.0,1,8)].sort((a,b)=>a-b),green)
    s.side(-9.98,9.98,.86,1.16,lime,.008);s.side(-8,8,1.95,1.98,white,.012)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(8.12,8.55),.6,1,glass,.016,true);s.patch(...X(8.1,8.58),.98,1,green,.03,true);s.side(...X(7.35,7.9),2.35,2.92,glass,.014);k.box([e*10.01,1.95,0],[.04,.95,1.4],paint('#e4b61e'));k.box([e*10.04,2.2,0],[.03,.26,.85],lampLight);for(const q of flip)k.lamp(e*9.96,1.32,q*.75,.08,green,e);k.buffers(e*10.0,e,{y:1.02,wide:2.4,high:.32,tone:red});doors(s,[e*6.8],1.0,2.92)
      for(const x of [2.1,5.0]){k.vase([[3.72,.55],[3.88,.52],[3.88,.1]],grille,[e*x,0,0],24);k.box([e*(x-1.35),3.84,0],[.5,.14,.42],black)}}
    for(const x of [-5.4,-2.7,2.7,5.4])s.side(x-.75,x+.75,2.4,2.88,grille,.012);s.windows([-4,0,4],.6,2.45,2.8);k.box([0,.62,0],[4.4,.6,2.35],black);for(const q of flip)k.sign(-.6,1.55,q*1.36,1.5,.16,red);k.track(-12,12)
  },
  shinkansen(k){
    const ivory=paint('#eeeadd'),blue=paint('#1d4b91'),r=.455,E=12.4
    for(const x of [8.4,-8.75])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const form=x=>{const a=Math.max(0,(x-7.9)/(E+.1-7.9)),q=Math.sqrt(Math.max(.002,1-a**2.15)),h=Math.max(0,(x-6.9)/3.9),z=Math.min(1,h)**2*(3-2*Math.min(1,h));return {w:1.69*(.1+.9*q),y0:.42+.35*(1-q),ys:2.95-1.05*z-.35*(1-q),y1:3.85-1.05*z-.95*(1-q),p:2.35,tuck:.13}}
    const s=k.skin(form,[...k.span(-12.1,6.6,18),6.9,7.3,7.7,8.1,...k.tip(E,4,15)],ivory)
    // The band ends in a half circle beside the driver's cab, the skirt runs round the nose: both seen on the car in York
    const round=x=>x<6.55?1:Math.sqrt(Math.max(0,1-((x-6.55)/.4)**2));s.side(-12.1,6.95,x=>2.33-.4*round(x),x=>2.33+.4*round(x),blue,.01);s.side(-12.1,12.35,.45,.9,blue,.01)
    s.windows(Array.from({length:15},(_,i)=>-10+i*1.02),.62,2.02,2.6);doors(s,[-11.1,6.35],.95,2.85);s.side(7.2,7.75,2.3,2.8,glass,.02)
    // Windscreen of two panes with corner windows
    s.patch(8.15,9.35,x=>.47,1,glass,.016,true);s.patch(8.1,9.4,.982,1,ivory,.026,true);for(const x of [8.62])s.patch(x-.03,x+.03,.47,.72,ivory,.026)
    // The round cap over the coupling was lit from inside
    k.ball([E-.22,1.42,0],[.42,.64,.66],paint('#e4e4de'),{n:28});for(const q of flip)k.lamp(E-.62,1.62,q*1.0,.2,steel)
    k.loft([[9.9,1.5],[11.2,1.36],[12.0,1.08],[12.45,.7],[12.62,.3]].map(([x,w])=>[[x,.16,-w],[x,.82,-w*.94],[x,.82,w*.94],[x,.16,w]]),blue,{smooth:true});for(const x of [-6.3,-2.6,1.2,4.9])k.box([x,3.88,0],[1.7,.22,1.5],paint('#d8d8d2'));k.box([-12.25,2.1,0],[.3,2.9,2.7],['#2a2a2c','rubber']);k.pantograph(-9.4,3.86,{high:.85,tone:dull});k.track(-13.7,13.8,{sleeper:['#9c988d','iron'],gap:.6})
  },
  hst(k){
    // 17.81 m long, 2.72 m wide, 3.91 m high. Front, colours and signs after a photograph of 43002 in York, painted as in 1976.
    const blue=paint('#1c4356'),yellow=paint('#eeb02f'),pale=paint('#c3c8c8'),roof=paint('#2b2e30'),r=.508
    for(const x of [5.15,-5.15])k.bogie(x,[1.3,-1.3],r,{high:.24})
    const top=through([[4.6,3.83],[5.7,3.8],[6.35,3.56],[7.4,2.42],[8.35,1.98],[8.7,1.76],[8.86,1.52],[8.91,1.32]]),low=through([[6.1,.92],[6.75,.36],[7.6,.33],[8.3,.46],[8.7,.8],[8.86,1.08],[8.91,1.24]]),side=through([[5.2,3.0],[6.3,2.85],[7.4,2.12],[8.4,1.66],[8.91,1.28]]),half=through([[5.8,1.36],[7.4,1.29],[8.2,1.14],[8.6,.95],[8.8,.7],[8.91,.3]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:side(x),y1:top(x),p:2.8,tuck:.07}),[...k.span(-8.7,5.2,14),5.6,5.9,6.1,6.25,6.4,6.55,6.75,7,7.25,7.42,7.7,8,8.15,8.3,8.4,8.5,8.62,8.72,8.8,8.86,8.89,8.91],blue)
    s.patch(-8.7,5.25,.76,1,roof,.012,true);s.patch(5.25,6.42,x=>.7,1,yellow,.012,true);s.patch(8.3,8.91,.01,1,yellow,.017,true);k.loft([6.4,6.75,7.2,7.7,8.2,8.5,8.7,8.86].map(x=>{const y=low(x),w=half(x)*.93;return [[x,y-.012,-w],[x,y+.03,-w],[x,y+.03,w],[x,y-.012,w]]}),yellow)
    s.side(.25,6.4,x=>low(x)+.02,x=>1.96,yellow,.006);s.side(6.4,8.3,x=>low(x)+.02,1.4,yellow,.016);s.side(6.4,8.3,1.4,1.7,yellow,.016);s.side(6.4,8.3,1.65,1.96,yellow,.026);s.side(-.15,.25,x=>1.96-(x+.15)*2.5,x=>1.96,yellow,.006)
    s.patch(6.5,7.4,x=>.68,1,glass,.018,true);s.side(5.85,6.42,x=>2.25,x=>3.0-Math.max(0,x-6.1)*.8,glass,.016);doors(s,[5.2],.75,3.0,glass,.4);for(const x of [4.72,5.68])s.side(x-.02,x+.02,1.5,2.8,steel,.05)
    // Lamps under glass, the grating between them, the coupling behind a cover
    s.side(8.02,8.66,x=>1.5,x=>1.74-Math.max(0,x-8.35)*.25,glass,.026);for(const q of flip)for(const [x,z] of [[8.38,1.03],[8.66,.86]])k.lamp(x,1.63,q*z,.1,yellow);s.patch(8.42,8.74,x=>.74,1,grille,.03,true);k.box([8.9,1.12,0],[.05,.03,.9],roof)
    // The room of the guard is pale, the coolers and the engine room stand before it
    s.side(-8.7,-6.95,1.5,3.0,pale,.01);doors(s,[-7.6],.75,2.85,glass,.4);s.side(-6.75,-4.9,1.05,2.95,grille,.014);for(const x of [-5.83])s.side(x-.03,x+.03,1.05,2.95,blue,.022)
    for(let i=0;i<9;i++)k.box([-6.2+i*1.1,3.79,0],[.9,.1,1.5],roof);for(const x of [-6.1,-4.6])k.vase([[3.76,.6],[3.9,.58],[3.9,.1]],grille,[x,0,0],24);k.box([-.8,3.84,0],[.9,.14,.6],black)
    for(const q of flip){k.letters('INTERCITY 125',1.55,2.5,q*1.372,.28,pale,.09);k.sign(1.3,2.18,q*1.375,1,.2,paint('#b3262a'))
      const z=q*1.375,X=x=>3.75+q*x;for(const y of [2.42,2.62])k.box([3.75,y,z],[.72,.055,.014],white);for(const [a,b] of [[[.1,2.82],[-.22,2.62]],[[-.22,2.62],[.22,2.42]],[[.22,2.42],[-.1,2.22]]])k.bar([X(a[0]),a[1],z],[X(b[0]),b[1],z],.03,white,.03,6)}
    k.box([0,.66,0],[4.4,.56,2.3],black);k.box([-8.8,2.1,0],[.2,2.8,2.4],['#2a2a2c','rubber'])
    k.track(-10.3,10.3)
  },
  tgv(k){
    // Power car, 22.15 m long. Bonnet, windscreen, lamps, cap and apron follow a photograph of set 01 in Annecy; the paint is the orange of the first years
    const orange=paint('#e2601f'),grey=paint('#54585c'),pale=paint('#e9e7df'),r=.46,E=11.05
    for(const x of [6.95,-7.05])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const top=through([[-11,3.8],[5.3,3.8],[5.9,3.62],[6.9,3.56],[7.25,3.4],[8.05,2.72],[9.4,2.22],[10.15,1.84],[10.6,1.56],[10.9,1.36],[E,1.14]]),low=through([[-11,.46],[9.7,.46],[10.5,.62],[10.9,.76],[E,.9]]),turn=through([[5,2.85],[7.3,2.5],[9.4,1.8],[10.6,1.2],[E,1.02]]),half=through([[5.6,1.407],[8,1.32],[9.6,1.15],[10.5,1.0],[10.85,.85],[11,.68],[E,.5]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.9,tuck:.09}),[...k.span(-11,5.1,16),5.5,5.9,6.4,6.9,7.1,7.3,7.55,7.8,8.05,8.3,8.8,9.3,9.7,10,10.25,10.5,10.7,10.85,10.95,11.01,E],orange)
    const line=x=>1.95-Math.max(0,x-6.4)*.215;s.patch(-11,8.15,.74,1,grey,.008,true);s.side(-11,9.9,line,x=>2.64-Math.max(0,x-6.4)*.29,grey,.012);s.side(-11,9.95,x=>line(x)-.12,x=>line(x)-.05,pale,.014);s.side(-11,10.4,.48,.8,grey,.012)
    // Two wide panes, a small window beside them, the large grating behind the door
    s.patch(7.22,8.02,x=>.54,1,glass,.024,true);s.patch(7.18,8.06,.975,1,grey,.034,true);s.side(6.55,7.0,2.45,3.0,glass,.03);s.side(5.95,6.2,2.3,2.95,glass,.03);doors(s,[5.35,-10.1],.8,2.85);s.side(.6,4.6,2.02,2.58,grille,.022);for(const x of [-7.6,-5.6,-3.6,-1.6])s.side(x-.75,x+.75,2.1,2.55,grille,.022)
    // Lamps under dark glass on both sides of a grating, white outside and red inside
    s.patch(9.86,10.34,x=>.42,.86,glass,.018,true);s.patch(9.88,10.32,.9,1,grille,.016,true);for(const q of flip){k.lamp(10.18,1.78,q*.74,.1,black);k.ball([10.17,1.83,q*.47],[.05,.09,.09],red,{n:14})}
    s.side(10.36,10.39,.66,x=>top(x)-.06,black,.014);k.loft([[9.3,1.2],[10.1,1.08],[10.6,.86],[10.72,.6]].map(([x,w])=>[[x,.2,-w],[x,.62,-w*.9],[x,.62,w*.9],[x,.2,w]]),grey,{smooth:true})
    k.pantograph(-4.2,3.72,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.2,3.72,{style:'arm',down:true,tone:dull});for(let i=0;i<4;i++)k.box([.4+i*1.1,3.84,0],[.8,.14,1.1],grey);k.box([-11,2.1,0],[.2,2.7,2.4],['#2a2a2c','rubber'])
    k.track(-12.6,12.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  duplex(k){
    // Power car of the train with two floors. Nose, lamps, the slits below the windscreen and the paint follow a photograph of set 208 in Paris.
    const silver=paint('#c3c7c9'),blue=paint('#2b47a8'),pale=paint('#eceded'),seam=paint('#5c6165'),r=.46,E=11.05
    for(const x of [6.95,-7.05])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const top=through([[-11,4.02],[4.8,4.02],[5.8,3.94],[6.8,3.7],[7.8,3.28],[8.6,2.82],[9.0,2.62],[9.6,2.46],[10.1,2.24],[10.5,1.98],[10.8,1.68],[10.98,1.36],[E,1.05]]),low=x=>x>9.2?.66+Math.max(0,x-10.5)**2*.5:x>8.7?.5+(x-8.7)*.32:.5,turn=through([[4.5,2.95],[7.8,2.3],[9.6,1.7],[10.6,1.2],[E,.98]]),half=through([[6.4,1.448],[8.4,1.38],[9.6,1.22],[10.4,1.02],[10.8,.8],[10.97,.58],[E,.3]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.7,tuck:.07}),[...k.span(-11,4.6,15),5.2,5.8,6.3,6.8,7.3,7.8,8.2,8.6,8.8,9.0,9.3,9.6,9.9,10.1,10.3,10.5,10.66,10.8,10.9,10.98,11.02,E],silver);s.end(E,blue)
    // Blue below, rising from the nose to the back, with a pale line above
    const line=through([[-11,2.68],[3.6,2.66],[5.5,2.38],[7.5,1.92],[9.4,1.42],[10.2,1.24],[10.9,1.16]]);s.side(-11,11.02,x=>low(x)+.012,line,blue,.012);s.side(-11,11.0,line,x=>line(x)+.17,pale,.014)
    // One wide windscreen above a row of dark slits
    s.patch(6.7,8.9,x=>.755,1,black,.016,true);s.patch(6.8,8.5,x=>.775,1,glass,.026,true);for(const q of [-.66,-.4,-.13,.13,.4,.66])k.bar([8.5,top(8.5)+.02,q],[8.98,top(8.98)+.02,q],.02,silver,.02,6);s.panes([4.55],.66,2.86,3.38,.12,pale,.018);s.panes([4.55],.54,2.92,3.32,.1,glass,.026)
    // Lamps under one glass on each side of a grating, seams of bonnet and hatches
    s.patch(9.86,10.28,x=>s.level(x,top(x)-.34),.86,['#2a2f35','glass'],.018,true);s.patch(9.84,10.3,.875,1,['#a7abad','iron'],.024,true);for(const q of flip){k.ball([10.06,2.06,q*.72],[.06,.09,.1],lampLight,{n:14});k.ball([10.04,2.1,q*.5],[.05,.08,.08],red,{n:12})}
    s.side(9.34,9.37,.72,x=>top(x)-.02,seam,.018);s.side(10.33,10.36,.72,x=>top(x)-.04,seam,.018);for(const x of [7.2,8.3])s.side(x-.012,x+.012,1.35,2.3,seam,.02);s.side(7.2,8.3,2.28,2.3,seam,.02);doors(s,[3.6,-10.1],.9,2.95,seam)
    for(const q of flip){k.letters('208',7.6,1.55,q*(s.point(7.6,s.level(7.6,1.55),1)[2]+.02),.2,pale,.17);k.box([5.1,1.86,q*1.455],[.86,.56,.02],['#a61c52','enamel']);k.letters('SNCF',5.1,1.86,q*1.468,.22,white,.18);k.letters('TGV',-3.2,1.7,q*1.455,.7,white,.13);k.letters('DUPLEX',-5.6,1.5,q*1.455,.3,white,.13)}
    for(const x of [-8.6,-6.6,1.6])s.side(x-.75,x+.75,2.95,3.3,grille,.018)
    k.loft([[9.0,1.25],[9.9,1.12],[10.35,.9],[10.5,.6]].map(([x,w])=>[[x,.16,-w],[x,.62,-w*.95],[x,.62,w*.95],[x,.16,w]]),black,{smooth:true})
    k.pantograph(-4.2,3.97,{style:'arm',high:1.05,tone:dull});k.pantograph(-8.2,3.97,{style:'arm',down:true,tone:dull});for(let i=0;i<4;i++)k.box([.2+i*1.1,4.04,0],[.8,.1,1.1],seam);k.box([-11,2.1,0],[.2,2.8,2.4],['#2a2a2c','rubber'])
    k.track(-12.6,12.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  ice1(k){
    // Power car, 20.56 m long. Windows, door, stripe, letters and the cap over the coupling follow a photograph of 401 570
    const pale=paint('#e6e6e1'),stripe=paint('#c21f2b'),seam=paint('#8d9396'),r=.515,E=10.25
    for(const x of [5.73,-5.73])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const top=through([[-10.2,3.84],[5.4,3.84],[6.3,3.74],[7,3.46],[8.4,2.6],[9.2,2.12],[9.7,1.88],[10.02,1.66],[10.18,1.4],[E,1.1]]),low=x=>x<7.55?.98:x<7.8?.98-(x-7.55)*2.5:.355+Math.max(0,x-9.7)**2*1.3,turn=through([[4.8,2.75],[7.6,2.3],[9.6,1.5],[E,.98]]),half=through([[6.4,1.53],[8.4,1.47],[9.4,1.34],[9.9,1.12],[10.12,.84],[E,.35]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.5,tuck:.08}),[...k.span(-10.2,5,15),5.5,6,6.5,7,7.5,7.55,7.8,8.2,8.6,9,9.35,9.62,9.8,9.95,10.06,10.14,10.2,E],pale)
    const fall=x=>x<6.4?0:Math.min(.32,(x-6.4)*.115);s.side(-10.2,9.45,x=>1.36-fall(x),x=>1.64-fall(x)*1.25,stripe,.014);s.side(9.5,10.2,1.03,1.17,stripe,.014);s.side(-10.2,9.4,.985,1.01,seam,.01);s.side(9.44,9.48,.42,x=>top(x)-.35,seam,.016)
    s.patch(7.15,8.3,x=>.6,1,glass,.018,true);s.patch(7.12,8.33,.985,1,pale,.03,true)
    for(const x of [-9,-8.55,4.72,5.3])s.windows([x],x<0?.38:.52,x<0?2.25:2.12,x<0?2.75:2.78);s.side(6.05,6.75,2.14,x=>2.8-(x-6.05)*.85,glass,.016);doors(s,[3.85],.98,2.8);for(const q of flip)k.letters('ICE',-5.4,2.3,q*1.545,.76,['#b4b7b7','enamel'],.13)
    s.side(9.72,10.06,1.36,1.54,lampLight,.02);for(let i=0;i<3;i++)k.box([10.2,1.36+i*.07,0],[.05,.03,.62],black);k.box([10.26,1.1,0],[.02,.14,.75],stripe)
    // The transformer hangs open between the bogies
    k.box([0,.66,0],[6.4,.62,2.7],['#4b4f52','iron']);s.patch(-10.2,5,.88,1,seam,.008,true)
    k.pantograph(-2.9,3.78,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.2,3.78,{style:'arm',down:true,tone:dull});for(let i=0;i<3;i++)k.box([.4+i*1.4,3.82,0],[1.0,.1,1.2],seam);k.box([-10.23,2.25,0],[.2,2.5,2.5],['#2a2a2c','rubber'])
    k.track(-11.8,11.7,{sleeper:['#9c988d','iron'],gap:.6})
  },
  fuxing(k){
    // The leading car of the CR400AF, measured on a side view of No. 2064 that a line camera took; the mask over the cab follows a photograph of No. 2021 in Beijing
    const silver=paint('#c6cbcd'),scarlet=paint('#d2414d'),mask=['#2b2f33','enamel'],dark=['#1d2024','glass'],pane=['#39404a','glass'],grey=paint('#5b5f62'),seam=paint('#2f3336'),r=.46,E=13.6
    for(const x of [7.8,-9.93])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const top=through([[-13.7,4.05],[4.4,4.05],[5.9,3.95],[7.07,3.76],[8.3,3.43],[9.86,2.93],[11.1,2.4],[12.5,1.8],[13.15,1.5],[13.47,1.2],[E,.95]]),low=x=>x<-11.6?.16:x<-11.55||(x>-8.3&&x<-8.25)?.4:x<-8.3?.62:x<5.9?.16:x<9.7?.62:x<9.75?.4:.13+Math.max(0,x-12)**2*.24,turn=through([[3.5,2.7],[8,2.1],[11,1.45],[13,1.0],[E,.9]]),half=through([[7,1.68],[9.5,1.6],[11.2,1.4],[12.4,1.08],[13,.8],[13.4,.48],[E,.06]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.25,tuck:.13}),[-13.7,-12.6,-11.62,-11.58,-10.4,-9.2,-8.32,-8.27,-7,-5.6,-4.2,-2.8,-1.4,0,1.2,2.4,3.5,4.4,5.2,5.87,5.92,6.5,7.1,7.7,8.3,9,9.67,9.72,9.78,10.4,11,11.5,12,12.4,12.75,13,13.2,13.36,13.48,13.55,E],silver)
    s.side(-13.7,13.0,x=>low(x)+.01,x=>.7,grey,.012)
    // The dark mask with its red edge runs from the roof down to the nose
    const upto=(x,d)=>s.level(x,top(x)-d);s.patch(4.9,12.3,x=>upto(x,.17-Math.max(0,x-11)*.05),1,scarlet,.014,true);s.patch(4.7,12.2,x=>upto(x,.13-Math.max(0,x-11)*.045),1,mask,.024,true);s.patch(8.5,11.0,x=>upto(x,.12),1,glass,.036,true)
    // The dark band of windows ends in a point, and the red line below it spreads in front of it like a blade
    const redLow=through([[2,1.63],[4.4,1.62],[6.6,1.53],[8.83,1.44],[10.23,1.39],[12.07,1.11]]),redUp=through([[6.2,2.62],[8.1,2.37],[9.86,1.9],[11.04,1.55],[12.07,1.13]]),roofline=through([[1.5,2.8],[3.7,2.73],[6.04,2.55],[7.73,2.3],[8.83,1.97],[9.94,1.48]]),sill=through([[1.5,1.84],[4.42,1.79],[6.63,1.7],[8.83,1.58],[9.94,1.46]])
    s.side(-13.7,6.2,redLow,x=>redLow(x)+.13,scarlet,.02);s.side(6.1,12.07,redLow,redUp,scarlet,.02);s.side(5.2,10.15,x=>sill(x)-.045,x=>Math.max(roofline(x)+.04,sill(x)),silver,.03);s.side(-13.7,9.94,sill,roofline,dark,.04)
    for(const [a,b] of [[2.33,3.94],[4.6,6.26]])s.side(a,b,x=>sill(x)+.06,x=>roofline(x)-.1,pane,.05);s.side(6.85,8.0,x=>sill(x)+.05,x=>roofline(x)-.07,pane,.05);s.panes([-2.65,-4.69,-6.72,-8.76],1.4,1.97,2.66,.08,pane,.05)
    for(const x of [.73,-13.0]){for(const e of flip)s.side(x+e*.52-.02,x+e*.52+.02,1.17,3.3,seam,.05);for(const y of [1.17,3.28])s.side(x-.52,x+.52,y,y+.035,seam,.05);s.panes([x],.48,2.2,3.0,.24,pane,.055)}
    // Slanted window beside the driver, lamps under glass, the cap over the coupling
    const pick=through([[7.03,3.27],[7.9,2.77],[8.6,2.6],[9.57,2.57]]);s.side(7.03,9.57,pick,x=>3.29-(x-7.03)*.273,glass,.04);s.side(9.13,11.1,x=>2.49-(x-9.13)*.21,x=>Math.min(2.52-(x-9.13)*.07,2.46-(x-10.1)*.38),['#8f9aa2','glass'],.04);s.side(9.6,10.6,x=>2.42-(x-9.6)*.2,x=>2.46-(x-9.6)*.14,lampLight,.05);s.side(13.0,13.02,.62,x=>top(x)-.02,seam,.016)
    for(const [x,y,w,h] of [[-2.26,3.05,.65,.15],[-11.1,3.58,.95,.14]])s.side(x-w/2,x+w/2,y-h/2,y+h/2,grille,.02)
    for(const q of flip){k.letters('CR400AF-2064',5.6,1.32,q*1.7,.15,black,.16);k.letters('CR',-11.57,2.3,q*1.735,.3,white,.2)}
    k.pad([-10.6,4.02,0],[4.2,.16,1.7],paint('#aab0b3'),[],.06);k.pantograph(-10.6,4.05,{style:'arm',high:1.05,tone:dull});k.box([-13.75,2.1,0],[.2,2.9,2.7],['#2a2a2c','rubber'])
    k.track(-15.2,14.8,{sleeper:['#9c988d','iron'],gap:.6})
  },
  taiga(k){
    // Soviet M62 for the Reichsbahn: 17.55 m over the buffers, 2.95 m wide, 4.49 m high, wheels of 1.05 m
    const wine=paint('#8c1f22'),pale=paint('#e6dcc0'),grey=paint('#5b5f61'),r=.525
    for(const x of [4.3,-4.3])k.bogie(x,[2.1,0,-2.1],r,{high:.24})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-6.95)/.75)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,8.2,.8,2.6));return {w:1.475*(.7+.3*q),y0:1.12,ys:3.45-1.05*z-.12*(1-q),y1:4.3-1.55*z-.12*(1-q),p:2.5+z,tuck:0}}
    const s=k.skin(form,[...k.tip(-8.15,-.9,7),...k.span(-7.7,-6.9,7),...k.span(-6.2,6.2,12),...k.span(6.9,7.7,7),...k.tip(8.15,.9,7)].sort((a,b)=>a-b),wine)
    s.side(-8.13,8.13,x=>1.95-Math.max(0,Math.abs(x)-7)*.25,x=>2.12-Math.max(0,Math.abs(x)-7)*.25,pale,.012);s.patch(-6.9,6.9,.86,1,grey,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.patch(...X(7.05,7.5),.56,1,glass,.016,true);s.patch(...X(7.02,7.54),.975,1,wine,.028,true);s.side(...X(6.1,6.7),2.75,3.35,glass,.014);doors(s,[e*5.35],1.2,3.3)
      s.lamps(e*8.02,1.72,.13,black,e);k.lamp(e*7.62,3.3,0,.19,wine,e);k.buffers(e*8.19,e,{wide:2.75,high:.36});for(const q of flip)k.ladder(e*5.35,.4,1.25,1.42,q)}
    // Round portholes and gratings of the engine room, the large fans on the roof
    for(const x of [-3.9,-2.6,-1.3,0,1.3])for(const q of flip){k.turned([[-.02,.01],[-.02,.27],[.02,.27],[.03,.22],[.03,.01]],steel,{n:22,centre:[x,2.95,q*1.475],turn:[0,Math.PI/2,0]});k.turned([[-.035,.01],[-.035,.21],[.035,.21],[.035,.01]],glass,{n:22,centre:[x,2.95,q*1.475],turn:[0,Math.PI/2,0]})}
    s.side(2.4,4.6,2.5,3.3,grille,.012);for(let i=0;i<5;i++)s.side(2.45,4.55,2.6+i*.15,2.63+i*.15,wine,.022);for(const x of [3.1,4.4])k.vase([[4.2,.56],[4.36,.54],[4.36,.1]],grille,[x,0,0],24)
    k.box([-1.6,4.32,0],[1.6,.14,.7],black);k.vase([[4.2,.2],[4.49,.18],[4.49,.1]],black,[-2.9,0,0],18);k.box([0,.72,0],[3.4,.62,2.4],black);k.track(-10,10)
  },
  schienenbus(k){
    // Uerdingen railcar: 13.95 m over the buffers, two axles 6 m apart, wheels of 90 cm
    const tone=paint('#8f1f24'),grey=paint('#8a8d8f'),r=.45
    for(const x of [3,-3]){k.wheelset(x,r,{tone:iron,spokes:0});for(const s of flip){k.box([x,r,s*(k.across+.16)],[.3,.3,.16],black);k.box([x,.72,s*(k.across+.16)],[1.5,.09,.1],black)}}
    const form=x=>{const q=Math.sqrt(eased(Math.abs(x),6.42,.6,2.8));return {w:1.5*(.74+.26*q),y0:.68,ys:2.72-.06*(1-q),y1:3.2-.18*(1-q),p:2.5,tuck:.04}}
    const s=k.skin(form,[...k.tip(-6.4,-.62,8),...k.span(-5.6,5.6,16),...k.tip(6.4,.62,8)].sort((a,b)=>a-b),tone)
    s.patch(-6.1,6.1,.68,1,grey,.008,true);s.windows([-3.72,-2.48,-1.24,0,1.24,2.48,3.72],1.12,1.72,2.55)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.side(...X(5.98,6.33),1.75,2.56,glass,.014);for(const z of [-.62,0,.62])k.box([e*6.41,2.16,z],[.03,.8,.52],glass);k.box([e*6.4,1.2,0],[.03,.05,1.9],paint('#e6dcc0'))
      doors(s,[e*5.1],.72,2.62,grille,.92);s.windows([e*4.88,e*5.32],.36,1.72,2.5);for(const q of flip){k.lamp(e*6.4,1.28,q*.72,.11,tone,e);k.box([e*5.1,.5,q*1.42],[.85,.04,.22],black)}k.lamp(e*6.3,2.9,0,.1,tone,e)
      k.buffers(e*6.42,e,{tone:black,y:.98,wide:2.1,high:.2,r:.17,apart:.82});for(const x of [2.2,4.2])k.box([e*x,3.23,0],[.45,.12,.4],grey)}
    k.box([0,.62,0],[4.2,.34,1.5],black);for(const q of flip)k.box([1.1*q,.5,q*.75],[1.1,.4,.5],black);k.track(-8,8)
  },
  my(k){
    // The noses of the F types of General Motors at both ends: 18.90 m long, 4.27 m high, wheels of 1.016 m
    const wine=paint('#6d1a24'),pale=paint('#dfcfa2'),r=.508
    for(const e of flip)k.bogie(e*5.15,[1.7,0,-1.7],r,{high:.24})
    const form=x=>{const a=Math.abs(x),b=Math.max(0,(a-7.35)/1.55),q=Math.sqrt(Math.max(.02,1-b**2.3)),c=Math.min(1,Math.max(0,(a-6.75)/.75)),z=c*c*(3-2*c);return {w:1.46*(.36+.64*q),y0:1.02-.32*z,ys:3.42-.66*z-.5*(1-q),y1:4.12-.98*z-.7*(1-q),p:2.4,tuck:0}}
    const s=k.skin(form,[...k.tip(-8.88,-1.3,9),...k.span(-7.6,-6.7,8),...k.span(-6,6,12),...k.span(6.7,7.6,8),...k.tip(8.88,1.3,9)].sort((a,b)=>a-b),wine)
    s.side(-6.6,6.6,3.28,3.42,pale,.01);s.side(-8.86,8.86,x=>1.62-Math.max(0,Math.abs(x)-6.9)*.05,x=>1.76-Math.max(0,Math.abs(x)-6.9)*.05,pale,.012)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.patch(...X(6.86,7.26),.57,.94,glass,.02);s.side(...X(5.95,6.5),2.72,3.24,glass,.016);k.lamp(e*8.86,2.3,0,.19,wine,e);for(const q of flip){k.lamp(e*8.72,1.42,q*.72,.12,wine,e);k.ladder(e*5.3,.4,1.15,1.42,q)}
      // The winged wheel of the State Railways, only hinted at
      k.turned([[0,.2],[.03,.19],[.04,.01]].map(([a,b])=>[a*e,b]),pale,{n:20,centre:[e*8.88,1.86,0]});k.box([e*8.86,1.88,0],[.03,.07,1.1],pale);k.buffers(e*8.86,e,{tone:black,wide:2.4,high:.3});doors(s,[e*5.3],1.1,3.2)}
    s.side(-4.4,4.4,2.86,3.2,grille,.012);for(let i=0;i<11;i++)s.side(-4.4+i*.86,-4.36+i*.86,2.86,3.2,wine,.02);for(const x of [-3,-1,1,3])k.turned([[-.03,.01],[-.03,.2],[.03,.2],[.03,.01]],glass,{n:20,centre:[x,2.35,1.455],turn:[0,Math.PI/2,0]}),k.turned([[-.03,.01],[-.03,.2],[.03,.2],[.03,.01]],glass,{n:20,centre:[x,2.35,-1.455],turn:[0,Math.PI/2,0]})
    for(const x of [-3.6,-2.4,-1.2,0])k.vase([[4.05,.42],[4.2,.4],[4.2,.1]],dull,[x,0,0],20);for(const x of [1.6,3.0])k.vase([[4.05,.17],[4.27,.15],[4.27,.08]],black,[x,0,0],16);k.box([0,.72,0],[3.4,.62,2.4],black);k.track(-10.6,10.6)
  },
  citysouth(k){
    // 14 feet long, 6 feet 8½ inches wide, 8 feet 6 inches high, on wheels of 27 inches 6 feet apart
    const tone=paint('#8a4a24'),dark=paint('#3a2418'),r=.343,L=1.92
    for(const x of [.915,-.915]){k.wheelset(x,r,{tone:iron,spokes:0,wide:.12,hub:.12});k.spun([[-.42,.01],[-.42,.3],[.42,.3],[.42,.01]],copper,28,[x,r,0]);for(const s of flip)k.box([x,r+.02,s*.87],[.3,.3,.14],black)}
    k.box([0,.62,0],[L*2,.2,1.9],black);for(const s of flip)k.box([0,.5,s*.9],[3.1,.3,.08],black)
    // Upright sides that lean in above, so that the engine fits the round tunnel
    const cut=x=>[[.72,-1.02],[1.72,-1.02],[2.25,-.84],[2.48,-.52],[2.59,0],[2.48,.52],[2.25,.84],[1.72,1.02],[.72,1.02]].map(([y,z])=>[x,y,z])
    k.loft([cut(-L),cut(L)],tone);for(const s of flip){for(const x of [-1.35,1.35])k.at([x,1.99,s*.945],[-s*.33,0,0],()=>k.box([0,0,0],[.62,.4,.02],glass));for(const x of [-.55,.55])k.box([x,1.2,s*1.03],[1.0,.82,.012],dark);k.box([0,1.74,s*1.025],[3.7,.05,.02],brass);k.box([0,.78,s*1.03],[3.7,.05,.02],brass);k.letters('10',0,1.24,s*1.045,.26,['#e0b95a','enamel'])}
    for(const e of flip){k.box([e*(L+.01),1.45,0],[.02,1.35,.56],dark);k.box([e*(L+.02),1.85,0],[.02,.45,.42],glass);for(const s of flip){k.box([e*(L+.015),1.9,s*.6],[.02,.42,.38],glass);k.box([e*(L+.06),.68,s*.62],[.16,.28,.3],wood)}k.lamp(e*L,1.38,.62,.09,black,e);k.knuckle(e*(L-.1),e,.62);k.bar([e*(L+.05),1.0,-.38],[e*(L+.05),1.6,-.38],.014,brass,.014,6)}
    for(const x of [-.915,.915])k.box([x,.05,.25],[.35,.04,.1],copper);k.track(-3.4,3.4,{gap:.55});k.box([0,-.02,.25],[6.8,.06,.05],steel)
  },
  rotepfeil(k){
    // 21.50 m over the buffers, bogies 16.30 m apart, wheels of 90 cm; low noses with the engine before and behind
    const scarlet=paint('#b21e24'),silver=paint('#c5c9ca'),cream=paint('#e4dfd0'),slate=paint('#5d5f60'),r=.45
    for(const x of [8.15,-8.15])k.bogie(x,[1.25,-1.25],r,{high:.2})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-8.55)/.6)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,10.42,1.1,2.5));return {w:1.42*(.45+.55*q),y0:.55,ys:2.75-1.12*z-.12*(1-q),y1:3.42-1.4*z-.22*(1-q),p:2.4,tuck:.1}}
    const s=k.skin(form,[...k.tip(-10.38,-1.1,8),...k.span(-9.25,-8.5,7),...k.span(-8,8,16),...k.span(8.5,9.25,7),...k.tip(10.38,1.1,8)].sort((a,b)=>a-b),scarlet)
    s.patch(-9.0,9.0,.74,1,cream,.012,true);s.side(-10.36,10.36,.55,.86,slate,.01)
    s.windows([-5.2,-3.75,-2.3,-.85,.85,2.3,3.75,5.2],1.2,1.72,2.55);for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.patch(...X(8.62,9.02),.56,1,glass,.016,true);s.patch(...X(8.6,9.04),.985,1,scarlet,.028,true);s.side(...X(7.7,8.35),1.95,2.62,glass,.014);doors(s,[e*6.75],.62,2.65,grille,.85);s.windows([e*6.75],.5,1.75,2.5)
      for(const q of flip){k.lamp(e*10.2,1.52,q*.78,.13,scarlet,e);k.turned([[9.6,.01],[9.7,.17],[10.5,.13],[10.68,.12],[10.68,.25],[10.72,.25],[10.75,.2],[10.75,.01]].map(([x,r])=>[e*x,r]).sort((a,b)=>a[0]-b[0]),scarlet,{n:22,centre:[0,1.06,q*.88]});k.turned([[-.02,.01],[-.02,.255],[.02,.25],[.03,.01]].map(([x,r])=>[e*x,r]).sort((a,b)=>a[0]-b[0]),black,{n:26,centre:[e*10.72,1.06,q*.88]})}k.lamp(e*8.72,3.4,0,.11,cream,e);k.lamp(e*8.72,3.18,0,.09,cream,e);k.box([e*10.4,1.12,0],[.16,.14,.2],black);s.side(...X(9.05,9.75),1.28,1.62,grille,.012)}
    k.box([0,.62,0],[8,.5,2],black);k.pantograph(-6.9,3.42,{high:.95,tone:dull});k.box([-4.8,3.5,0],[1.4,.16,.9],silver);k.track(-11.6,11.6)
  },
  settebello(k){
    // The leading car, 24.50 m long, 2.80 m wide, 4.25 m high: travellers sit in the round front, the driver above them
    const green=paint('#1f7650'),mist=paint('#b9bab4'),white=paint('#deded8'),r=.5,E=12.25
    for(const x of [7.6,-9.2])k.bogie(x,[1.5,-1.5],r,{high:.22})
    const form=x=>{const a=Math.max(0,(x-9.2)/(E-9.2)),q=Math.sqrt(Math.max(.004,1-a**2.3));return {w:1.4*(.16+.84*q),y0:.5+.3*(1-q),ys:2.72-.35*(1-q)-.15*a,y1:3.55-.9*(1-q)-.25*a,p:2.35,tuck:.14}}
    const s=k.skin(form,[...k.span(-12.2,8.9,20),...k.tip(E-.02,3,14)],mist)
    // Green below and around the windows, grey between
    s.side(-12.2,12.1,.55,1.28,green,.008);s.side(-12.2,9.2,1.78,2.6,green,.008);s.patch(-12.2,9.2,.7,1,white,.008,true);for(const x of [-7,-5.6,-3.4,-2,.2,1.6])s.side(x-.45,x+.45,.68,1.16,grille,.014)
    s.side(9.0,12.16,x=>1.62,x=>2.42-Math.max(0,x-11)*.12,glass,.014);for(const x of [9.75,10.5,11.2,11.75])s.side(x-.035,x+.035,1.6,2.44,green,.024);k.box([12.15,2.0,0],[.12,.7,.05],green)
    for(const x of [-9.6,-7.9,-6.2,-4.5,-2.8,-1.1,.6,2.3])s.side(x-.7,x+.7,1.77,2.57,white,.011);for(const q of flip){k.letters('IL SETTEBELLO',-3.9,1.45,q*1.42,.17,green);k.sign(-5.6,1.52,q*1.405,.36,.36,green)}s.windows([-9.6,-7.9,-6.2,-4.5,-2.8,-1.1,.6,2.3],1.3,1.82,2.52);doors(s,[-11.3,4.4],.7,2.7);s.windows([5.8,7.2],.9,1.82,2.52)
    // The cabin of the driver
    const c=k.skin(x=>{const a=Math.max(0,(x-6.7)/1.5),b=Math.max(0,(4.6-x)/1.7),q=Math.sqrt(Math.max(.01,1-a*a))*Math.sqrt(Math.max(.01,1-b*b));return {w:1.08*(.3+.7*q),y0:3.0,ys:3.42+.3*q,y1:3.5+.72*q,p:2.6,tuck:0}},[2.95,3,3.1,3.35,3.75,4.2,4.6,5.2,5.9,6.7,7.1,7.5,7.8,8.0,8.12,8.18],green)
    c.patch(6.75,8.0,.14,.66,glass,.014);k.box([8.1,3.48,0],[.14,.34,1.0],glass);c.side(5.4,6.5,3.42,3.86,glass,.014)
    s.lamps(11.85,1.02,.15,mist);k.lamp(12.22,1.35,0,.12,mist);k.pantograph(-10.2,3.52,{high:1.0,tone:dull});for(const x of [-6.6,-3.4,-.2])k.box([x,3.6,0],[1.6,.16,1.1],white);k.box([-12.35,2.05,0],[.3,2.7,2.4],['#2a2a2c','rubber']);k.box([-1,.66,0],[9,.5,2.2],['#4a4d4c','iron']);k.pad([12.0,.72,0],[.5,.36,.8],green,[],.14)
    k.track(-13.6,13.4)
  },
  cc7107(k){
    // 18.92 m over the buffers, six wheels of 1.25 m in each half, the axles of a bogie 4.845 m apart
    const green=paint('#2f5d56'),bright=paint('#cfd2cd'),r=.625
    for(const x of [4.55,-4.55])k.bogie(x,[2.4225,0,-2.4225],r,{high:.26,tone:['#3c4546','iron']})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-7.75)/1.0)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,8.92,.75,2.6));return {w:1.485*(.72+.28*q),y0:1.05,ys:3.05-.55*z-.1*(1-q),y1:3.78-.95*z-.15*(1-q),p:2.5+z*.6,tuck:.02}}
    const s=k.skin(form,[...k.tip(-8.9,-.8,7),...k.span(-8.6,-7.7,7),...k.span(-7,7,14),...k.span(7.7,8.6,7),...k.tip(8.9,.8,7)].sort((a,b)=>a-b),green)
    for(const y of [1.3,1.86])s.side(-8.88,8.88,y,y+.07,bright,.014);s.patch(-7.7,7.7,.82,1,paint('#6c7271'),.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(7.95,8.5),.56,1,glass,.016,true);s.patch(...X(7.92,8.52),.97,1,green,.028,true);s.side(...X(7.1,7.65),2.25,2.9,glass,.014);doors(s,[e*6.45],1.15,2.95);s.lamps(e*8.78,1.6,.13,bright,e);k.buffers(e*8.85,e,{wide:2.6,high:.32});for(const q of flip)k.ladder(e*6.45,.45,1.2,1.42,q);k.pantograph(e*5.6,3.76,{high:1.05,down:e>0,tone:dull})}
    for(const x of [-4.8,-3.2,-1.6,0,1.6,3.2,4.8]){s.side(x-.62,x+.62,2.25,2.88,grille,.012);for(let i=0;i<4;i++)s.side(x-.6,x+.6,2.33+i*.15,2.36+i*.15,green,.02)}
    for(const q of flip)k.letters('CC 7107',0,1.6,q*1.498,.2,bright);for(const x of [-2.2,0,2.2])k.box([x,3.86,0],[1.3,.18,1.1],paint('#6c7271'));k.track(-10.6,10.6)
  },
  e103(k){
    // 19.50 m over the buffers, 9.60 m between the bogies, wheels of 1.25 m
    const ivory=paint('#e4d9bd'),wine=paint('#7d1a2a'),grey=paint('#8b9093'),dark=paint('#3a3d40'),r=.625
    for(const x of [4.8,-4.8])k.bogie(x,[2.25,0,-2.25],r,{high:.28,tone:['#2c2f31','iron']})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-6.7)/2.45)),q=Math.sqrt(eased(a,9.22,1.5,2.5)),z=t**1.35;return {w:1.545*(.55+.45*q),y0:.72+.1*(1-q),ys:2.62-.62*z-.18*(1-q),y1:3.9-1.72*z-.28*(1-q),p:2.35,tuck:.12}}
    const s=k.skin(form,[...k.tip(-9.18,-1.5,9),...k.span(-7.6,-6.6,6),...k.span(-6,6,12),...k.span(6.6,7.6,6),...k.tip(9.18,1.5,9)].sort((a,b)=>a-b),ivory)
    s.side(-9.15,9.15,x=>1.06,x=>1.74,wine,.01);s.side(-9.15,9.15,x=>.76,x=>1.05,dark,.01);s.patch(-6.5,6.5,.78,1,grey,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(7.35,8.25),.56,1,glass,.016,true);s.patch(...X(7.32,8.28),.975,1,ivory,.026,true);s.side(...X(6.55,7.15),2.12,2.66,glass,.014);doors(s,[e*5.95],.8,2.7)
      s.lamps(e*9.0,1.42,.14,ivory,e);k.lamp(e*7.35,3.42,0,.13,ivory,e);k.buffers(e*9.17,e,{tone:dark,wide:2.2,high:.28});k.pantograph(e*5.3,3.88,{high:1.0,down:e>0});}
    for(const y of [1.98,2.36])for(let i=0;i<7;i++)s.side(-5.05+i*1.45-.0,-5.05+i*1.45+1.32,y,y+.3,grille,.012);for(let i=0;i<6;i++)k.bar([-2.2+i*.88,3.9,0],[-2.2+i*.88,4.14,0],.05,['#6b4a34','enamel'],.03,8);k.bar([-2.3,4.16,0],[2.3,4.16,0],.02,copper);k.box([0,.66,0],[2.6,.5,2.2],black);k.track(-11,11)
  },
  ice4(k){
    // The end car. Nose, windscreen, lamps, window band and stripe follow a photograph of set 9002 in Hanover.
    const pale=paint('#e9eaea'),stripe=paint('#c8202e'),seam=paint('#8b9196'),band=['#1a1e22','glass'],under=paint('#63686c'),r=.46,E=14.2
    for(const x of [8.6,-10.9])k.bogie(x,[1.3,-1.3],r,{high:.22})
    const top=through([[6.5,3.9],[8,3.86],[9.2,3.7],[10.2,3.4],[11.2,2.94],[12.1,2.46],[12.8,2.08],[13.3,1.84],[13.68,1.62],[13.95,1.38],[14.12,1.14],[E,.88]]),low=x=>x>10.6?.36+Math.max(0,x-13.3)**2*.35:x>10.2?.86-(x-10.2)*1.25:x>6.85?.86:x>6.5?.42+(x-6.5)*1.25:.42,turn=through([[5.5,2.75],[9,2.35],[11.5,1.65],[13.3,1.12],[14,.86],[E,.76]]),half=through([[8,1.426],[10.4,1.39],[12,1.24],[13,1.06],[13.6,.88],[13.95,.66],[14.12,.42],[E,.12]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.5,tuck:.1}),[...k.span(-14.1,6,16),6.5,6.85,7.4,8,8.6,9.2,9.7,10.2,10.6,11,11.4,11.8,12.1,12.5,12.8,13.05,13.3,13.5,13.68,13.82,13.95,14.04,14.12,14.17,E],pale)
    const line=through([[-14.1,1.34],[6.8,1.34],[8.5,1.27],[10.4,1.06],[12,.93],[13.4,.89],[14.15,.88]]);s.side(-14.1,14.16,x=>line(x)-.02,x=>line(x)+Math.max(.1,.27-Math.max(0,x-8)*.028),stripe,.014)
    // The band of windows begins with a slanted pane beside the driver
    s.side(-13.9,5.0,1.82,2.72,band,.014);s.side(6.45,10.15,x=>1.82+Math.max(0,x-9.6)*1.0,x=>2.72-Math.max(0,x-8.2)*.15,band,.014);for(let i=0;i<8;i++)s.panes([-12.2+i*2.15],1.75,1.88,2.66,.06,['#3a464f','glass'],.02);for(const x of [7.2,8.5,9.25])s.side(x-.02,x+.02,1.84,2.5,seam,.02)
    doors(s,[5.72],.75,2.95,seam,.94);s.panes([5.72],.36,1.9,2.72,.08,glass,.018)
    // Windscreen between white pillars, slanted lamps at its foot, the two covers of the coupling
    s.patch(10.0,12.35,x=>.74+Math.max(0,10.5-x)*.12,1,black,.016,true);s.patch(10.35,12.1,x=>.775,1,glass,.026,true);for(const q of flip)k.bar([12.2,top(12.2)+.05,q*.1],[11.0,top(11.0)+.07,q*-.25],.016,black,.016,5)
    s.patch(12.42,12.95,x=>.62,.74,['#9aa3aa','glass'],.02);s.patch(12.5,12.85,x=>.645,.72,lampLight,.03);s.patch(13.28,13.31,.3,1,seam,.014,true);s.side(10.9,10.93,.45,2.0,seam,.014);s.side(10.93,13.0,.62,.64,seam,.014);s.patch(13.0,13.28,.9,1,pale,.02,true);for(const q of flip){k.box([13.14,top(13.14)+.03,q*.16],[.2,.02,.03],stripe);k.box([13.14+q*.09,top(13.14)+.03-q*.045,0],[.03,.02,.34],stripe)}k.box([14.17,.72,0],[.06,.14,.1],black)
    for(const q of flip){k.letters('ICE',-11.9,1.08,q*1.442,.2,stripe,.16);k.letters('9002',7.5,1.06,q*1.43,.13,seam,.14)}
    s.side(-14.1,6.4,.44,.84,under,.01);s.patch(-14.1,6.4,.86,1,paint('#b9bdbf'),.008,true);for(const x of [-9,-4.5,0])k.pad([x,3.92,0],[3.2,.16,1.6],paint('#c9cccd'),[],.05);k.box([-14.15,2.0,0],[.2,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-15.6,15.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  shin500(k){
    // The end car: 27 m long, of which 15 m are nose, 3.38 m wide, its round body 3.69 m high. The nose is read off a photograph of car 521-1.
    const silver=paint('#c9cdd0'),violet=paint('#434e96'),slate=paint('#59636e'),r=.43,E=13.5
    for(const x of [7.75,-9.75])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#8d9194','iron']})
    const top=through([[-1.5,3.69],[2,3.66],[5,3.52],[7.6,3.24],[8.7,2.96],[9.7,2.62],[10.43,2.36],[11.2,2.13],[12,1.86],[12.83,1.55],[13.2,1.4],[13.42,1.26],[E,1.12]]),low=through([[-1.5,.3],[10.4,.3],[11.3,.48],[12.03,.72],[13.1,.94],[E,1.08]]),side=through([[-1.5,2.0],[5,1.85],[9,1.5],[12,1.22],[E,1.1]]),half=through([[-1.5,1.69],[3,1.66],[7,1.52],[9.5,1.22],[11.4,.82],[12.7,.46],[13.25,.24],[13.44,.11],[E,.02]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:side(x),y1:top(x),p:2.05,tuck:.2}),[...k.span(-13.4,-1.5,12),-.5,.6,1.7,2.8,3.9,5,6,7,7.6,8.2,8.7,9.2,9.7,10.1,10.43,10.8,11.2,11.6,12,12.4,12.75,13,13.2,13.33,13.42,13.48],silver)
    // The band of the windows climbs along the cab and covers the top of the nose.
    const rise=through([[1,0],[7,.12],[10.4,.24]]);s.patch(-13.4,10.4,x=>.47+rise(x),x=>.66+rise(x)*.62,violet,.01);s.patch(10.4,13.42,x=>.71,1,violet,.01,true);s.patch(-13.4,7,.84,1,slate,.008,true);s.patch(-13.4,11,.1,.17,slate,.01)
    s.windows(Array.from({length:9},(_,i)=>-11.4+i*1.04),.6,2.1,2.62);doors(s,[-12.6,-1.4],.85,2.7);s.patch(7.25,10.4,x=>.82-Math.max(0,x-8.6)*.035,1,glass,.018,true);for(const x of [8.35])s.patch(x-.04,x+.04,.8,1,silver,.026,true)
    s.side(5.7,6.2,2.0,2.5,glass,.018);doors(s,[4.75],.75,2.65);s.side(11.55,12.05,x=>1.34-(x-11.55)*.08,x=>1.5-(x-11.55)*.12,lampLight,.016)
    k.box([-13.55,2.0,0],[.3,2.9,2.7],['#2a2a2c','rubber']);k.pad([-9.5,3.72,0],[3.4,.3,1.6],slate,[],.12);k.vase([[3.8,.16],[4.4,.13],[4.4,.05]],dull,[-9.5,0,0],14);k.bar([-9.5,4.46,-.85],[-9.5,4.46,.85],.05,dull,.05,10)
    k.track(-14.8,14.6,{sleeper:['#9c988d','iron'],gap:.6})
  },
  eurostar(k){
    // Power car, 22.15 m long, 3.83 m high, bogies 14 m apart. Colours and front after a photograph of No. 3308 in York.
    const white=paint('#e4e3dc'),navy=paint('#22283a'),yellow=paint('#f0a92c'),slate=paint('#55585c'),r=.46,E=11.05
    for(const x of [6.95,-7.05])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-5.3)/(E-5.3)),q=Math.sqrt(Math.max(.006,1-t**3.4));return {w:1.407*(1-.12*t*t)*(.2+.8*q),y0:.4+.2*(1-q),ys:2.7-1.35*t**1.25-.12*(1-q),y1:3.7-2.08*t**1.32-.2*(1-q),p:2.4+t*.6,tuck:.12}}
    const s=k.skin(form,[...k.span(-11,5,16),5.3,5.9,6.6,7.3,8,8.6,9.2,9.7,10.1,10.4,10.65,10.82,10.94,11.01,11.04],white)
    // Yellow from the roof behind the cab down to the lamps, with a dark cap around the window
    const edge=through([[4.9,.66],[6.2,.6],[7.6,.5],[9.2,.38],[10.35,.34]]);s.patch(4.9,10.35,edge,1,yellow,.01,true);s.patch(4.4,8.75,x=>x<7?.74:.74+(x-7)*.03,1,navy,.018,true);s.patch(-11,4.4,.8,1,navy,.01,true)
    s.patch(7.15,8.5,x=>.72+Math.max(0,x-7.9)*.06,1,glass,.026,true);s.side(4.75,5.1,2.15,2.7,glass,.02);doors(s,[4.9,-10.1],.7,2.8,grille,.7)
    s.side(-9.6,3.9,1.0,2.95,slate,.01);for(const x of [-8.2,-6.7,-5.2,-3.7,-2.2,-.7,.8,2.3])s.side(x-.02,x+.02,1.0,2.95,white,.018)
    // Lamps under one glass, a grating between them, a black apron
    s.side(9.85,10.5,x=>1.42-(x-9.85)*.12,x=>1.68-(x-9.85)*.16,['#1c1f24','glass'],.02);s.side(10.05,10.4,x=>1.47-(x-9.85)*.12,x=>1.6-(x-9.85)*.14,lampLight,.03);k.box([10.42,1.62,0],[.12,.16,.5],grille);s.side(-11,10.95,.4,.6,navy,.012)
    k.lamp(6.5,s.point(6.4,1,1)[1]+.02,0,.15,navy);k.letters('EUROSTAR',6.75,1.55,1.41,.3,yellow)
    k.pantograph(-4.2,3.67,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.4,3.67,{style:'arm',down:true,tone:dull});for(let i=0;i<4;i++)k.box([.2+i*1.05,3.76,0],[.8,.14,1.1],slate);k.box([-11,2.05,0],[.2,2.7,2.4],['#2a2a2c','rubber']);k.track(-12.6,12.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  ice3(k){
    // The end car: 25.835 m long, 2.95 m wide, 3.89 m high. Behind the driver a glass wall, so travellers see the line ahead.
    const pale=paint('#ecece8'),stripe=paint('#c8202c'),r=.46,E=12.9
    for(const x of [8.7,-8.68])k.bogie(x,[1.25,-1.25],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-7.6)/(E-7.6)),q=Math.sqrt(Math.max(.003,1-t**2.5));return {w:1.475*(.14+.86*q),y0:.34+.24*(1-q),ys:2.6-1.2*t**1.3-.15*(1-q),y1:3.89-2.2*t**1.55-.3*(1-q),p:2.3,tuck:.14}}
    const s=k.skin(form,[...k.span(-12.8,7.2,18),7.6,8.1,8.7,9.3,9.9,...k.tip(E-.02,2.6,13)],pale)
    s.side(-12.8,6.2,1.86,2.72,['#1c2126','glass'],.01);s.side(7.5,10.9,x=>1.72-(x-7.5)*.09,x=>1.74+.92*Math.max(0,1-((x-7.5)/3.4)**1.6)-(x-7.5)*.09,['#1c2126','glass'],.016)
    // The stripe leaves room for the letters below the driver's window and falls towards the lamps
    const fall=x=>Math.max(0,x-9)**1.4*.085;s.side(-12.8,7.55,1.46,1.68,stripe,.013);s.side(9.35,12.2,x=>1.42-fall(x),x=>1.64-fall(x),stripe,.013);for(const q of flip)k.letters('ICE',8.45,1.28,q*1.478,.42,['#8a9094','enamel'],.12);s.side(-12.8,12.7,.36,.66,paint('#767b7f'),.01)
    s.windows(Array.from({length:12},(_,i)=>-10.9+i*1.36),1.05,1.94,2.62,['#3a464f','glass'],.016);doors(s,[-12.1,6.9],.75,2.75);s.patch(8.9,11.0,x=>.55,1,glass,.016,true);s.side(11.75,12.45,x=>1.42-(x-11.75)*.1,x=>1.8-(x-11.75)*.42,glass,.018);s.side(11.95,12.3,x=>1.44-(x-11.95)*.1,x=>1.58-(x-11.95)*.25,lampLight,.026)
    k.box([12.62,1.02,0],[.05,.02,.7],grille);s.patch(-12.8,7,.88,1,paint('#a9afb1'),.008,true);for(const x of [-8.6,-4.4,-.2,4])k.pad([x,3.9,0],[2.2,.16,1.5],paint('#a9afb1'),[],.06);k.box([-12.84,2.05,0],[.2,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-14.2,14.2,{sleeper:['#9c988d','iron'],gap:.6})
  },
  rhbkroko(k){
    // 13.30 m over the buffers, 10.35 m between the outer axles, 3.28 m within each bogie, metre gauge
    const brown=paint('#5b3a26'),r=.535
    for(const e of flip){
      const X=x=>e*x,at=[1.895,3.535,5.175]
      k.engine({at:at.map(X),r,c:.25,spokes:12,tone:black,main:0,gear:false})
      for(const s of flip){const Z=s*(k.across+.24),c=.25,a=[X(.78),.82],pose=(x,y)=>d=>{const q=-d/r+(s>0?0:-Math.PI/2);return new T.Matrix4().makeTranslation(x+Math.cos(q)*c,y+Math.sin(q)*c,Z)}
        k.moves(pose(...a),()=>{k.bar([0,0,0],[X(at[0])-a[0],r-a[1],0],.045,steel,.045,10);k.spun([[-.05,.01],[-.05,.1],[.05,.1],[.05,.01]],steel,16)})
        k.moves(d=>new T.Matrix4().makeRotationZ(-d/r+(s>0?0:-Math.PI/2)).setPosition(a[0],a[1],s*(k.across+.13)),()=>{k.spun([[-.05,.01],[-.05,.34],[.05,.34],[.05,.01]],black,24)})
        k.box([X(3.6),1.16,s*1.05],[5.2,.12,.08],black);k.box([X(3.75),1.25,s*1.0],[4.9,.04,.6],black)}
      k.box([X(3.7),.92,0],[5.0,.36,.8],black)
      k.pad([X(3.85),1.9,0],[4.1,1.22,1.5],brown,[],.1);k.box([X(3.85),2.54,0],[3.95,.06,1.36],['#4a4c4d','iron']);for(const s of flip)for(let i=0;i<4;i++)k.box([X(2.35+i*.98),1.95,s*.756],[.72,.58,.015],i%2?brown:grille)
      for(const s of flip)k.bar([X(1.9),2.72,s*.6],[X(5.85),2.72,s*.6],.016,steel,.016,6)
      k.box([X(6.1),1.24,0],[.5,.05,2.3],black);k.box([X(6.32),.98,0],[.08,.36,2.2],black);k.turned([[0,.09],[.2*e,.09],[.21*e,.24],[.26*e,.24],[.27*e,.01]].sort((p,q)=>p[0]-q[0]),steel,{n:22,centre:[X(6.38),.95,0]})
      for(const s of flip)k.lamp(X(6.3),1.42,s*.72,.12,black,e);k.lamp(X(5.95),2.72,0,.12,black,e);k.steps(X(5.7),1.0,[.35,.7])
    }
    k.pad([0,2.35,0],[3.5,2.2,2.6],brown,[],.08);k.roof(-1.95,1.95,1.36,3.42,.3,paint('#4c4f50'))
    for(const s of flip){for(const [x,w] of [[-1.32,.5],[-.45,.7],[.45,.7],[1.32,.5]]){k.box([x,2.85,s*1.305],[w,.62,.015],glass);k.box([x,2.5,s*1.31],[w+.1,.04,.03],steel)}k.letters('RHB 407',0,1.9,s*1.31,.22,['#d6b25a','enamel'])}
    for(const e of flip)for(const s of flip)k.box([e*1.755,2.95,s*.85],[.015,.55,.55],glass)
    k.pantograph(.95,3.7,{high:.9});k.pantograph(-.95,3.7,{down:true});k.track(-7.7,7.7,{gap:.65})
  },
  et165(k){
    // A quarter train of the Berlin S-Bahn: motor car and control car, 35.46 m together. Bogies with axles 2.50 m apart, their pivots 11.80 m apart
    const wine=paint('#7a1f22'),ochre=paint('#d9b26a'),roof=paint('#8f9290'),r=.45
    for(const e of flip){
      for(const o of [-5.9,5.9])k.bogie(e*8.87+o,[1.25,-1.25],r,{high:.24});const c=e*8.87
      const form=x=>{const q=Math.sqrt(eased(e*x,17.42,.35,2.6));return {w:1.5*(.93+.07*q),y0:1.0,ys:3.0,y1:3.62-.1*(1-q),p:2.4,tuck:.01}},xs=[.3,...k.span(1.2,16.9,16),17.1,17.25,17.35,17.42].map(x=>e*x),s=k.skin(form,xs.sort((a,b)=>a-b),wine)
      const X=(a,b)=>e>0?[a,b]:[-b,-a];s.side(...X(.32,17.4),1.95,2.98,ochre,.008);s.patch(...X(.32,17.25),.55,1,roof,.012,true);for(const y of [1.92,2.96])s.side(...X(.32,17.4),y,y+.035,black,.012)
      // Four double doors on each side, windows between them
      for(let i=0;i<4;i++){const x=c+(i-1.5)*3.95;doors(s,[x],1.05,2.9,black,1.2);s.side(x-.012,x+.012,1.05,2.9,black,.014);s.windows([x-.3,x+.3],.38,2.05,2.78)}
      for(let i=0;i<3;i++){const x=c+(i-1)*3.95;s.windows([x-.68,x+.68],1.05,2.05,2.78)}s.windows([c+7.55,c-7.55],.75,2.05,2.78)
      // The cab: three windows, sign with the destination above
      for(const z of [-.92,0,.92])k.box([e*17.43,2.42,z],[.02,.72,.62],glass);k.box([e*17.42,2.42,0],[.02,.9,2.72],ochre);k.box([e*17.44,3.0,0],[.02,.22,1.1],white);for(const q of flip)k.lamp(e*17.42,1.45,q*.85,.12,wine,e)
      k.box([e*17.5,.82,0],[.3,.26,.34],black);k.box([e*17.35,.98,0],[.12,.16,2.6],black);k.box([c,.72,0],[5.6,.5,2.2],black);for(const o of [-5.4,-1.8,1.8,5.4])k.box([c+o,3.66,0],[.7,.12,.45],roof)
      // Collectors that touch the third rail from below
      for(const q of flip)k.box([c+e*5.9,.35,q*(k.across+.42)],[.5,.06,.26],iron)
    }
    k.box([0,2.05,0],[.6,1.9,1.1],['#2a2a2c','rubber']);k.track(-18.6,18.6,{gap:.65,third:true,long:2.4})
  },
  e18(k){
    // Measured on the drawing with dimensions of No. 218 019: 16.92 m over the buffers, 12.80 m between the outer axles, body from 1.55 to 3.76 m; paint and front after photographs of E 18 047
    const blue=paint('#26366a'),dark=paint('#26282a'),cream=paint('#d9d6c8'),line=paint('#c9c4ae'),r=.8
    for(const x of [1.5,3.6,-1.5,-3.6])k.wheelset(x,r,{spokes:16,tone:black});for(const e of flip)k.wheelset(e*6.4,.5,{spokes:10,tone:black})
    for(const s of flip){k.box([0,1.3,s*(k.across+.18)],[9.6,.36,.1],dark);for(const x of [1.5,3.6,-1.5,-3.6]){k.box([x,r,s*(k.across+.26)],[.46,.5,.16],dull);for(const o of [-.62,.62])k.pad([x+o,.98,s*(k.across+.24)],[.3,.44,.14],black,[],.03)}for(const e of flip){k.box([e*6.4,.5,s*(k.across+.2)],[1.5,.12,.1],dark);k.box([e*5.3,1.0,s*(k.across+.14)],[1.1,.6,.1],dark)}}
    const s=hull(k,[[1.545,7.72,1.47,1.0],[2.62,7.72,1.47,1.0],[3.5,7.42,1.47,1.0],[3.62,7.3,1.4,1.05],[3.71,7.0,1.2,1.05],[3.76,6.5,.8,.9]],{q:2.6})
    s.band(1.545,2.62,blue);s.band(2.62,3.5,blue);s.band(3.5,3.62,cream);s.band(3.62,3.71,cream);s.band(3.71,3.76,cream);s.lid(3.76,cream);s.band(1.53,1.58,line,.012);s.band(2.6,2.64,paint('#1d2a55'),.018)
    k.box([0,1.44,0],[15.1,.2,2.5],dark)
    for(const e of flip){
      // Three panes and a pane round the corner; big lamps low on the front, one on the roof
      for(const [a,b] of [[-.16,.16],[.23,.66],[-.66,-.23]])s.panel(2.7,3.36,a,b,glass,.014,e,2,6);for(const q of flip){const f=s.point(1.9,q*.72,e);k.turned([[-.06,.03],[-.06,.21],[.03,.21],[.05,.17]],['#4c5163','bright'],{n:24,centre:[f[0],f[1],f[2]],turn:e>0?[0,-q*.42,0]:[0,Math.PI+q*.42,0]});k.ball([f[0]+e*.03,f[1],f[2]+q*.01],[.05,.155,.155],lampLight,{n:18})}
      k.lamp(e*7.15,3.76,0,.13,dark,e);s.panel(1.66,1.84,-.24,.24,black,.014,e,1,4);k.box([e*7.35,1.28,0],[.24,.34,2.6],black);k.buffers(e*7.5,e,{tone:black,wide:2.5,high:.34});k.pantograph(e*5.0,3.78,{high:1.0,down:e<0})
      for(const q of flip){k.box([e*7.0,.72,q*.72],[.06,.8,.5],black);k.box([e*5.97,2.5,q*1.475],[.56,1.86,.02],blue);for(const o of [-.28,.28])k.box([e*5.97+o,2.5,q*1.482],[.025,1.86,.02],black);k.box([e*5.97,3.02,q*1.49],[.36,.82,.015],glass);k.ladder(e*5.97,.45,1.55,1.44,q);for(const o of [-.38,.38])k.bar([e*5.97+o,1.5,q*1.53],[e*5.97+o,2.8,q*1.53],.014,line,.014,6);k.box([e*6.78,3.03,q*1.44],[.56,.66,.03],glass)}
    }
    const slats=(x,y,w,h,q)=>{k.box([x,y,q*1.475],[w,h,.02],paint('#1b2648'));for(let i=0;i<6;i++)k.box([x,y-h/2+(i+.5)*h/6,q*1.492],[w-.06,.05,.03],blue)}
    for(const q of flip){for(const x of [-5.09,-3.22,-2.24,2.33,4.3,5.26])slats(x,3.02,x>5?.66:.88,.74,q);for(const x of [-4.16,-1.19,0,1.19,3.36])k.box([x,3.02,q*1.475],[.72,.72,.02],glass);for(const x of [-3.22,3.32])slats(x,2.13,.9,.74,q);k.box([0,2.26,q*1.475],[.94,.28,.02],dark);k.letters('E 18 047',0,2.26,q*1.49,.17,cream,.14);k.box([0,1.78,q*1.475],[1.3,.44,.03],blue)}
    // The roof line between the two current collectors
    k.box([0,3.84,0],[3.9,.18,1.5],cream);for(const z of [-.55,.55]){k.bar([-3.9,3.9,z],[-1.8,4.3,z],.02,copper);k.bar([3.9,3.9,z],[1.8,4.3,z],.02,copper);k.bar([-1.8,4.3,z],[1.8,4.3,z],.02,copper);for(const x of [-1.6,0,1.6])k.bar([x,3.9,z],[x,4.28,z],.05,['#6b4a34','enamel'],.03,8)}
    k.track(-9.8,9.8)
  },
  ae66(k){
    // 18.40 m over the buffers; bogies of 4.30 m, 13.00 m from the first axle to the last. Front with panes round the corner, chrome line and arms after a photograph of No. 11431; green like the first ones
    const green=paint('#234a35'),chrome=['#cfd3d4','bright'],roof=paint('#54585a'),grey=paint('#4a4d4c'),r=.63
    for(const e of flip)k.bogie(e*4.35,[2.15,0,-2.15],r,{high:.28})
    const s=hull(k,[[1.0,8.5,1.42,.7],[1.5,8.62,1.485,.72],[2.5,8.6,1.485,.72],[3.5,8.34,1.485,.74],[3.68,8.2,1.42,.8],[3.82,7.8,1.15,.85],[3.9,7.0,.7,.85]],{q:2.9})
    s.band(1.0,1.5,grey);s.band(1.5,2.5,green);s.band(2.5,3.5,green);s.band(3.5,3.68,roof);s.band(3.68,3.82,roof);s.band(3.82,3.9,roof);s.lid(3.9,roof);s.band(1.49,1.56,chrome,.014);s.band(2.46,2.51,chrome,.014)
    for(const e of flip){
      // Two wide panes and one round each corner, a lamp above and two below, the arms of the canton
      for(const q of flip){const [a,b]=q>0?[.1,.66]:[-.66,-.1],[c,d]=q>0?[.74,.93]:[-.93,-.74];s.panel(2.62,3.38,a,b,glass,.016,e,2,8);s.panel(2.66,3.36,c,d,glass,.016,e,2,6);k.bar(s.point(3.05,q*.55,e,.04),s.point(2.56,q*.3,e,.04),.014,black,.014,5);const l=s.point(1.74,q*.52,e);k.turned([[-.04,.02],[-.04,.14],[.03,.14],[.04,.11]],chrome,{n:22,centre:l,turn:e>0?[0,-q*.16,0]:[0,Math.PI+q*.16,0]});k.ball([l[0]+e*.03,l[1],l[2]],[.03,.105,.105],lampLight,{n:14})}
      const t=s.point(3.3,0,e);k.ball([t[0],3.36,0],[.05,.11,.11],lampLight,{n:14});k.letters('11402',s.point(2.72,0,e,.02)[0],2.74,0,.09,chrome,.15,e)
      const x=s.point(2.1,0,e,.02)[0];k.box([x,2.16,0],[.03,.3,.38],chrome);k.vase([[1.94,.01],[2.02,.19]],chrome,[x,0,0],4);k.box([x+e*.018,2.16,0],[.02,.25,.32],red);k.box([x+e*.03,2.16,0],[.012,.2,.06],white);k.box([x+e*.03,2.16,0],[.012,.06,.2],white)
      k.buffers(e*8.58,e,{tone:black,y:1.05,wide:2.5,high:.34});k.box([e*8.35,.62,0],[.1,.6,2.3],grey);k.pantograph(e*5.6,3.88,{high:1.05,down:e<0})
      for(const q of flip){k.box([e*7.0,2.98,q*1.49],[.56,.72,.02],glass);for(const o of [-.3,.3])k.box([e*6.15+o,2.25,q*1.488],[.02,1.5+.5,.02],black);k.box([e*6.15,3.0,q*1.49],[.36,.62,.02],glass);k.ladder(e*6.15,.4,1.25,1.42,q);for(const o of [-.38,.38])k.bar([e*6.15+o,1.3,q*1.53],[e*6.15+o,2.5,q*1.53],.015,chrome,.015,6)}
    }
    for(const q of flip){for(const x of [-4.6,-2.3,0,2.3,4.6])k.box([x,3.06,q*1.488],[1.0,.46,.02],glass);for(const x of [-3.45,-1.15,1.15,3.45]){k.box([x,2.98,q*1.486],[1.0,.66,.02],paint('#1b3a2a'));for(let n=0;n<5;n++)k.box([x,2.74+n*.12,q*1.5],[.94,.05,.03],green)}k.letters('SBB CFF',1.9*q,1.98,q*1.5,.24,chrome);k.letters('11402',-1.9*q,1.98,q*1.5,.24,chrome)}
    k.box([0,.68,0],[2.2,.6,2.4],black);for(const x of [-2,0,2])k.box([x,3.95,0],[1.3,.14,1.1],roof);k.track(-10.4,10.4)
  },
  svt(k){
    // The power car, 25.51 m long, pivots 19.69 m apart, bogies of 4.00 m. The driver sits high behind a round bonnet.
    const wine=paint('#7c1d24'),ivory=paint('#e6d9b8'),grey=paint('#8b8e8d'),r=.475,E=12.7
    k.bogie(8.75,[2,0,-2],r,{high:.24});k.bogie(-10.94,[1.25,-1.25],r,{high:.22})
    const top=through([[-12.6,3.72],[7.2,3.72],[8.0,3.98],[8.7,3.94],[9.7,2.95],[10.3,2.72],[11.4,2.52],[12.2,2.05],[12.6,1.5],[E,1.1]]),low=through([[10.6,.5],[12,.56],[12.6,.8],[E,1.0]]),turn=through([[7,2.7],[9.6,2.25],[11.4,1.75],[12.5,1.2],[E,1.05]]),half=through([[8.6,1.48],[10.6,1.4],[11.8,1.16],[12.4,.78],[12.62,.4],[E,.06]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.35,tuck:.1}),[...k.span(-12.6,6.6,18),7.2,7.6,8,8.35,8.7,9,9.35,9.7,10.3,10.9,11.4,11.8,12.1,12.35,12.5,12.62,E],wine)
    s.side(-12.6,8.4,1.78,2.68,ivory,.008);s.side(8.4,11.9,x=>1.78-(x-8.4)*.12,x=>Math.min(2.68-(x-8.4)*.3,top(x)-.02),ivory,.008);s.patch(-12.6,7.2,.76,1,grey,.01,true);s.side(-12.6,11.6,.52,.78,paint('#3a3d3f'),.01)
    s.patch(8.78,9.62,x=>.55,1,glass,.016,true);s.patch(9.0,9.64,x=>.985,1,wine,.028,true);s.side(7.75,8.5,2.85,3.4,glass,.016);doors(s,[6.9,-11.6],.75,2.65);s.windows([-9.9,-8.4,-6.9,-5.4,-3.9,-2.4],1.2,1.86,2.6);for(const x of [.2,2.2,4.2])s.side(x-.75,x+.75,1.9,2.56,grille,.014)
    s.lamps(12.25,1.35,.14,ivory);k.lamp(11.7,2.36,0,.14,ivory);k.box([12.66,1.02,0],[.06,.22,.5],ivory);for(const x of [.6,3.2])k.vase([[3.66,.5],[3.86,.48],[3.86,.1]],grille,[x,0,0],24);k.box([-12.7,2.0,0],[.2,2.7,2.4],['#2a2a2c','rubber']);k.box([-1.6,.62,0],[9,.5,2.2],black)
    k.track(-14.1,14)
  },
  sd40(k){
    // 68 feet 10 inches over the couplers, trucks 40 feet apart with axles of 13 feet 7 inches, hood 15 feet 1 inch high, cab 10 feet wide
    const yellow=paint('#e0a928'),grey=paint('#9a9e9f'),scarlet=paint('#b3261f'),r=.508
    for(const e of flip)k.bogie(e*6.096,[2.07,0,-2.07],r,{high:.3,tone:['#8d9193','iron']})
    // Frame with walkways and steps at the ends
    k.box([0,1.42,0],[19.2,.36,2.0],yellow);k.box([0,1.62,0],[19.6,.06,3.05],grey);for(const s of flip){k.box([0,1.5,s*1.52],[16.2,.2,.03],scarlet);for(const e of flip){k.steps(e*9.35,1.36,[.45,.8,1.15],grey);k.bar([e*9.78,1.62,s*1.5],[e*9.78,2.7,s*1.5],.02,yellow,.02,6)}
      k.bar([-9.7,2.62,s*1.5],[5.2,2.62,s*1.5],.018,yellow,.018,6);for(let i=0;i<10;i++)k.bar([-9.4+i*1.6,1.62,s*1.5],[-9.4+i*1.6,2.62,s*1.5],.016,yellow,.016,6)}
    // Long hood with the engine, flared radiators at its end
    k.pad([-1.75,2.92,0],[13.9,2.6,2.13],yellow,[],.1);k.box([-1.75,4.24,0],[13.8,.06,1.95],grey);for(const s of flip){k.wedge([-8.6,-4.9,.95],3.75,[-8.6,-4.9,1.35],4.42,yellow);k.box([-6.75,4.05,s*1.24],[3.4,.5,.05],grille);for(let i=0;i<13;i++)k.box([-7.6+i*.93,2.6,s*1.075],[.02,1.7,.015],['#b98a1e','enamel'])
      k.box([1.9,3.72,s*1.1],[2.6,.5,.1],grille);k.box([4.35,3.35,s*1.085],[.8,1.1,.03],grille);k.letters('UNION PACIFIC',-1.6,2.75,s*1.09,.52,scarlet)}
    for(const x of [-7.9,-6.75,-5.6])k.vase([[4.42,.52],[4.6,.5],[4.6,.1]],dull,[x,0,0],24);for(const x of [1.2,2.5])k.vase([[4.24,.56],[4.52,.54],[4.52,.1]],dull,[x,0,0],24);k.vase([[4.24,.24],[4.5,.22],[4.52,.12]],black,[-1.6,0,0],18)
    // Cab with the low nose in front
    k.pad([6.0,2.95,0],[1.95,2.65,3.05],yellow,[],.05);k.roof(4.95,7.05,1.56,4.24,.24,grey);k.pad([8.0,2.35,0],[2.1,1.5,2.0],yellow,[],.14);for(const z of [-1.12,-.4,.4,1.12])k.box([6.99,3.72,z],[.02,.6,.56],glass);for(const s of flip){k.box([6.0,3.68,s*1.53],[1.3,.62,.015],glass);k.box([6.0,3.68,s*1.535],[.05,.62,.02],yellow);k.letters('3205',6,2.75,s*1.535,.3,scarlet)}
    for(const z of [.13,-.13]){k.lamp(9.0,2.75,z,.11,yellow);k.lamp(-8.68,3.9,z,.11,yellow,-1)}k.box([7.03,4.12,0],[.04,.22,1.5],lampLight);k.box([6.2,4.56,.3],[.6,.12,.12],brass)
    k.pad([0,.82,0],[5.6,.85,2.7],black,[],.3);for(const e of flip){k.box([e*9.85,1.1,0],[.1,.95,3.0],yellow);k.pilot(e*9.85,{y:.62,long:.3,half:1.4,tone:yellow,dir:e});k.knuckle(e*9.9,e,.95)}
    k.track(-12,12,{gap:.58})
  },
  ic3(k){
    // One of the two end cars; the whole train is 58.82 m long. Its rubber ring closes the gap when two trains are coupled, the driver's seat then folds away. Front, walls and colours follow a photograph of No. 5052 in Vejle.
    const silver=['#b9bdbf','enamel'],line=paint('#8f9497'),blue=paint('#15171a'),scarlet=paint('#c2262c'),grey=paint('#8b9093'),rubber=['#17181a','rubber'],r=.43
    k.bogie(6.9,[1.35,-1.35],r,{high:.2});k.bogie(-10.2,[1.35,-1.35],r,{high:.2})
    const s=k.skin(()=>({w:1.55,y0:.62,ys:2.9,y1:3.85,p:2.7,tuck:.05}),k.span(-9.9,9.2,20),silver)
    s.side(-9.9,9.2,1.72,2.62,['#1b2126','glass'],.01);s.side(-9.9,9.2,.64,1.0,paint('#3a3d3f'),.01);for(const y of [1.14,1.26,1.38,1.5,1.62,2.74,2.86,2.98])s.side(-9.9,9.2,y,y+.018,line,.012);s.windows(Array.from({length:9},(_,i)=>-8.2+i*1.5),1.25,1.78,2.56,['#3a464f','glass'],.016);s.side(8.25,8.95,1.02,2.86,silver,.018);doors(s,[8.6],1.02,2.86,grille,.7);s.panes([8.6],.26,1.7,2.66,.1,glass,.026);s.side(-9.55,-8.75,1.02,2.86,scarlet,.018);doors(s,[-9.15],1.02,2.86);s.panes([-9.15],.36,1.75,2.6,.08,glass,.026)
    s.patch(-9.8,9,.88,1,grey,.008,true);for(const x of [-6,-2,2,6])k.pad([x,3.86,0],[2.4,.14,1.5],grey,[],.05)
    // The ring of rubber
    const ring=(x,w,lo,hi,n=36)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);return [x,(lo+hi)/2+Math.sign(q)*Math.abs(q)**.42*(hi-lo)/2,Math.sign(c)*Math.abs(c)**.42*w]})
    k.loft([ring(9.05,1.56,.66,3.86),ring(9.4,1.64,.58,3.95),ring(9.74,1.62,.6,3.93),ring(9.94,1.5,.72,3.8),ring(9.98,1.36,.88,3.64),ring(9.9,1.16,1.08,3.44),ring(9.5,1.04,1.18,3.34)],rubber,{smooth:true})
    k.box([9.5,2.26,0],[.04,2.2,2.1],blue);k.box([9.54,2.78,0],[.03,.78,1.22],glass);for(const q of flip){for(const y of [2.36,3.2])k.box([9.55,y,0],[.03,.03,1.3],line);k.box([9.55,2.78,q*.64],[.03,.86,.03],line);k.lamp(9.55,1.62,q*.72,.1,blue);k.lamp(9.55,3.28,q*.2,.06,blue)}
    k.turned([[0,.15],[.03,.15],[.03,.01]],scarlet,{n:24,centre:[9.52,2.02,0]});k.letters('DSB',9.56,2.02,0,.09,white,.17,1);k.letters('5052',9.53,1.66,0,.16,white,.16,1)
    // The black foot below the ring, coupling and roof horn
    k.loft([[8.2,1.5],[9.3,1.5],[9.85,1.3],[9.95,1.0]].map(([x,w])=>[[x,.2,-w*.92],[x,.68,-w],[x,.68,w],[x,.2,w*.92]]),rubber,{smooth:true});k.box([9.95,1.0,0],[.5,.26,.42],black)
    k.box([-10.0,2.05,0],[.24,2.7,2.4],['#2a2a2c','rubber']);k.box([-1.4,.5,0],[11.5,.42,2.5],['#4b4f52','iron']);k.track(-11.9,11,{sleeper:['#9c988d','iron'],gap:.6})
  },
  re460(k){
    // 18.50 m over the buffers, 3.00 m wide, 4.31 m high; bogies of 2.80 m, 13.80 m from the first axle to the last. Front and paint after photographs of No. 460 013.
    const scarlet=paint('#cf1f26'),dark=paint('#25282b'),grey=paint('#5d6468'),pale=paint('#9ba1a3'),r=.55
    for(const e of flip)k.bogie(e*5.5,[1.4,-1.4],r,{high:.26})
    const s=hull(k,[[.62,8.5,1.38,.3],[1.2,8.78,1.47,.36],[1.5,8.8,1.5,.38],[2.16,8.66,1.5,.42],[3.16,7.98,1.5,.42],[3.9,7.3,1.02,.32]],{q:3.4})
    s.band(.62,1.2,dark);s.band(1.2,1.5,scarlet);s.band(1.5,2.16,scarlet);s.band(2.16,3.16,scarlet);s.band(3.16,3.9,grey);s.lid(3.9,grey)
    for(const e of flip){
      s.panel(2.2,3.13,-.9,.9,glass,.02,e,2,14);s.panel(2.18,3.15,.9,1,black,.016,e);s.panel(2.18,3.15,-1,-.9,black,.016,e);s.panel(3.4,3.66,-.2,.2,lampLight,.02,e);for(const q of flip){s.panel(1.33,1.5,q*.46,q*.8,black,.016,e);for(const u of [.56,.7])s.panel(1.35,1.48,q*(u-.055),q*(u+.055),lampLight,.026,e,1,3)}
      // The sign of the railway: a cross with two arrows
      k.box([e*8.83,1.62,0],[.03,.045,.46],white);k.box([e*8.83,1.62,0],[.03,.2,.05],white);for(const q of flip)for(const v of flip)k.bar([e*8.83,1.62,q*.24],[e*8.83,1.62+v*.1,q*.13],.02,white,.02,4)
      for(const q of flip){k.box([e*6.95,2.66,q*1.5],[1.2,.98,.03],black);k.box([e*6.72,2.0,q*1.505],[.03,1.9,.02],black);k.box([e*6.1,2.0,q*1.505],[.03,1.9,.02],black);k.box([e*7.05,2.68,q*1.512],[.42,.66,.02],glass);k.box([e*6.42,2.68,q*1.512],[.4,.66,.02],glass);k.bar([e*6.02,1.2,q*1.54],[e*6.02,2.5,q*1.54],.018,steel,.018,6)
        k.bar([e*8.72,2.2,q*.95],[e*8.3,2.85,q*.55],.014,black,.014,5)}
      k.buffers(e*8.66,e,{tone:dark,y:1.04,wide:2.3,high:.3});k.pantograph(e*5.9,3.92,{style:'arm',high:1.05,down:e>0,dir:e,tone:dull})
    }
    // The ribbed walls, and the sign that is made of their white ribs
    for(let i=0;i<11;i++)for(const q of flip){const y=1.44+i*.15;k.box([0,y,q*1.5],[11.6,.07,.045],scarlet);const a=Math.abs(i-5),w=a<1?2.3:a<2?2.1:a<3?1.75:a<4?1.35:1;if(i!==5)for(const o of flip)k.box([-q*-2.9+o*(w*.27),y,q*1.506],[w*.46,.075,.045],white);else k.box([q*2.9,y,q*1.506],[2.3,.075,.045],white)}
    for(const q of flip){k.letters('SBB CFF FFS',-4.1*q,1.62,q*1.53,.2,white,.2);k.box([0,3.36,q*1.33],[10.8,.34,.03],pale,[q*.57,0,0]);k.letters('460 013',-4.9*q,.98,q*1.475,.12,white,.14)}
    for(const x of [-3,-1,1,3])k.pad([x,3.94,0],[1.7,.14,1.7],grey,[],.05);k.box([0,.6,0],[4.4,.5,2.5],black);k.track(-10.4,10.4)
  },
  br101(k){
    // 19.10 m over the buffers, bogies of 2.65 m. The slanted front, its white bar, lamps and the grey foot follow a photograph of No. 101 116 in Nuremberg.
    const scarlet=paint('#cb1f2b'),grey=paint('#62686b'),pale=paint('#c3c8ca'),seam=paint('#96151e'),r=.625
    for(const e of flip)k.bogie(e*5.45,[1.325,-1.325],r,{high:.24})
    const s=hull(k,[[.5,8.62,1.42,.42],[1.2,8.82,1.49,.42],[1.32,8.84,1.5,.42],[2.5,8.43,1.5,.42],[3.4,8.1,1.47,.42],[3.86,7.86,1.14,.36],[3.95,7.5,.95,.34]],{q:4.2})
    for(const [a,b] of [[.5,1.2],[1.2,1.32],[1.32,2.5],[2.5,3.4],[3.4,3.86],[3.86,3.95]])s.band(a,b,scarlet);s.lid(3.95,grey)
    for(const q of flip){k.box([0,.9,q*1.44],[16.0,.8,.1],grey);k.box([0,1.27,q*1.5],[16.0,.1,.02],grey)}
    for(const e of flip){
      s.panel(2.56,3.37,-.84,.84,black,.012,e,2,14);for(const q of flip)s.panel(2.6,3.33,Math.min(q*.02,q*.8),Math.max(q*.02,q*.8),glass,.02,e,2,8)
      // White bar with the sign of the railway, number, three lamps
      for(const q of flip){s.panel(1.98,2.28,Math.min(q*.2,q*.8),Math.max(q*.2,q*.8),white,.014,e,1,6);s.panel(1.46,1.74,Math.min(q*.5,q*.8),Math.max(q*.5,q*.8),seam,.012,e,1,4);for(const u of [.58,.71])s.panel(1.5,1.7,q*u-.055,q*u+.055,lampLight,.022,e,1,3);k.bar(s.point(3.3,q*.78,e,.05),s.point(2.5,q*.5,e,.05),.016,black,.016,5);s.panel(.72,.92,q*.62,q*.86,black,.016,e,1,4)}
      s.panel(1.96,2.3,-.17,.17,white,.014,e,1,3);s.panel(1.99,2.27,-.15,.15,scarlet,.02,e,1,3);s.panel(2.36,2.52,-.06,.06,lampLight,.018,e,1,2)
k.letters('DB',s.point(2.05,0,e,.03)[0],2.13,0,.2,white,.17,e);k.letters('101 116-2',s.point(1.78,0,e,.03)[0],1.86,0,.13,white,.15,e)
      k.buffers(e*8.8,e,{tone:black,y:1.05,wide:2.2,high:.34});k.box([e*8.86,1.05,0],[.1,.36,2.4],black)
      for(const q of flip){k.box([e*7.28,2.86,q*1.5],[.62,.84,.02],black);k.box([e*7.26,2.86,q*1.506],[.5,.74,.02],glass);for(const o of [-.33,.33])k.box([e*6.45+o,2.2,q*1.504],[.02,2.0,.02],seam);for(const o of [-.42,.42])k.bar([e*6.45+o,1.2,q*1.54],[e*6.45+o,2.75,q*1.54],.016,steel,.016,6);k.box([e*6.45,1.12,q*1.5],[.44,.16,.04],black)}
      k.pantograph(e*5.0,3.95,{style:'arm',high:1.05,down:e>0,dir:-e,tone:dull})
    }
    // Light hoods with gratings along both edges of the roof
    for(const q of flip){k.box([0,3.66,q*1.33],[11.6,.5,.05],pale,[q*-.62,0,0]);for(let i=0;i<5;i++)k.box([-4.5+i*2.25,3.67,q*1.36],[1.9,.3,.03],grille,[q*-.62,0,0]);k.box([0,2.3,q*1.502],[.62,.44,.015],white);k.box([0,2.3,q*1.506],[.56,.38,.015],scarlet);k.letters('DB',0,2.3,q*1.518,.26,white,.18);k.letters('101 116-2',4.2*q,1.05,q*1.5,.14,white,.14)}
    k.box([0,.6,0],[5.6,.6,2.6],black);for(const x of [-2,0,2])k.box([x,4.0,0],[1.5,.12,1.2],grey);k.track(-10.7,10.7)
  },
  taurus(k){
    // 19.28 m over the buffers, pivots 9.90 m apart, bogies of 3.00 m, wheels of 1.15 m. Front, round roof, signs and the grey apron follow a photograph of No. 1016 003.
    const scarlet=paint('#d3222a'),grey=paint('#4f5456'),seam=paint('#9c1a20'),r=.575
    for(const e of flip)k.bogie(e*4.95,[1.5,-1.5],r,{high:.24})
    const s=hull(k,[[.3,8.5,1.05,.3],[.85,8.8,1.36,.36],[1.45,8.98,1.49,.38],[2.3,8.9,1.5,.42],[3.3,8.42,1.5,.5],[3.55,8.2,1.47,.55],[3.75,7.9,1.38,.6],[3.9,7.5,1.22,.65],[4.0,7.0,.95,.7],[4.04,6.4,.6,.7]],{q:3})
    for(const [a,b,c] of [[1.45,2.3,scarlet],[2.3,3.3,scarlet],[3.3,3.55,scarlet],[3.55,3.75,scarlet],[3.75,3.9,scarlet],[3.9,4.0,scarlet],[4.0,4.04,grey]])s.band(a,b,c);s.lid(4.04,grey)
    for(const q of flip)k.box([0,1.18,q*1.44],[16.4,.5,.1],grey)
    for(const e of flip){
      // Grey apron, buffers in front of it, lamps in upright black frames, one windscreen in a dark field
      s.panel(.85,1.45,-1,1,grey,.012,e,3,16);s.panel(.32,.85,-1,1,grey,.004,e,3,16);s.panel(2.4,3.27,-.8,.8,glass,.016,e,3,14);s.panel(2.4,3.27,-.012,.012,black,.024,e,2,2)
      for(const q of flip){s.panel(1.62,2.1,q*.68,q*.92,black,.018,e,2,4);for(const y of [1.74,1.97])s.panel(y-.08,y+.08,q*.74,q*.86,lampLight,.026,e,1,3);s.panel(1.16,1.38,q*.5,q*.86,black,.02,e,1,4);k.bar([...s.point(2.4,q*.3,e,.04)],[...s.point(3.1,q*.42,e,.04)],.014,black,.014,5)}
      k.ball(s.point(2.52,.05,e,.02),[.05,.08,.08],lampLight,{n:12});
      k.buffers(e*8.98,e,{tone:grey,y:1.04,wide:2.1,high:.34})
      for(const q of flip){k.box([e*7.5,2.86,q*1.502],[.62,.8,.02],glass);k.box([e*7.5,2.86,q*1.5],[.72,.9,.02],grey);for(const o of [-.34,.34])k.box([e*6.0+o,2.42,q*1.503],[.025,1.9,.02],seam);for(const o of [-.42,.42])k.bar([e*6.0+o,1.0,q*1.54],[e*6.0+o,2.6,q*1.54],.016,steel,.016,6)}
      k.pantograph(e*5.6,4.02,{style:'arm',high:1.05,down:e>0,dir:-e,tone:dull})
    }
    // Long gratings along the edge of the roof
    for(const q of flip){for(const x of [-3.4,0,3.4])k.box([x,3.58,q*1.452],[2.3,.3,.05],grille,[q*-.18,0,0]);const a=-2.2;k.letters('OBB',a,2.45,q*1.51,.62,white,.17);for(const o of [-.1,.1])k.box([a-q*.95+o,2.86,q*1.512],[.09,.09,.02],white);k.letters('1016 003-4',-.2+q*4.4,1.2,q*1.495,.13,white,.14)}
    for(const e of flip){const x=s.point(1.7,0,e)[0]+e*.03;k.letters('OBB',x,1.74,0,.24,white,.18,e);for(const o of [-.045,.045])k.box([x,1.92,e*(.22+o)],[.01,.04,.04],white);k.letters('1016 003-4',s.point(2.15,0,e,.03)[0],2.2,e*-.55,.09,white,.15,e)}
    k.box([0,.62,0],[5.2,.6,2.5],black);for(const x of [-2,0,2])k.box([x,4.06,0],[1.6,.1,1.1],grey);k.track(-10.8,10.8)
  },
  talgo350(k){
    // The power car, measured on a side view of No. 102 002 that a line camera took in Madrid: 20 m long, bogies of 2.65 m. The long flat beak gave it the name of the duck.
    const white=paint('#e9e9e5'),silver=paint('#b9c3cb'),pink=paint('#dd9fb0'),mauve=paint('#8f8796'),grey=paint('#6c7074'),crimson=paint('#a62a48'),blue=paint('#6f93c9'),seam=paint('#3b3f43'),r=.52,E=10
    for(const x of [4.24,-6.6])k.bogie(x,[1.325,-1.325],r,{high:.26})
    const top=through([[3.05,3.95],[3.7,3.91],[4.6,3.79],[5.34,3.53],[6.07,3.1],[6.59,2.66],[6.85,2.38],[7.1,2.19],[7.72,2.05],[8.46,1.89],[9.19,1.66],[9.56,1.48],[9.8,1.36],[9.93,1.24],[E,1.02]]),turn=through([[2,2.95],[5,2.45],[6.6,1.9],[8,1.45],[9.3,1.12],[E,.98]]),half=through([[4,1.48],[6.5,1.42],[8,1.27],[9,1.02],[9.5,.78],[9.8,.5],[9.93,.28],[E,.05]])
    const gap=x=>(x>2.45&&x<6.05)||(x<-4.8&&x>-8.4),low=x=>x>9.35?.34+(x-9.35)**2*1.45:gap(x)?.9:x>6.1?.28:.52
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.45,tuck:.1}),[-9.9,-8.42,-8.39,-7,-5.5,-4.81,-4.78,-3.4,-2,-.6,.8,2,2.44,2.47,3.05,3.5,4,4.6,5,5.34,5.7,6.04,6.07,6.33,6.59,6.85,7.1,7.4,7.72,8.1,8.46,8.8,9.19,9.4,9.56,9.7,9.8,9.88,9.94,9.98,E],white)
    // Silver cap over cab and beak, parted from the white by a dark seam
    const line=through([[3.05,3.14],[3.9,2.72],[4.95,2.24],[5.7,1.9],[7.05,1.7]]);s.patch(3.05,7.05,x=>s.level(x,line(x)),1,silver,.01,true);s.patch(7.05,9.99,x=>s.level(x,Math.min(1.3,top(x)-.12)),1,silver,.01,true);s.side(3.05,7.05,x=>line(x)-.02,x=>line(x)+.02,seam,.02);s.side(7.02,7.06,1.2,2.16,seam,.02)
    const under=y=>x=>Math.min(y,top(x)-.1);s.side(-9.9,9.9,x=>.92,under(1.13),pink,.014);s.side(-9.9,9.5,1.18,under(1.25),mauve,.014);s.side(-9.9,9.4,x=>Math.max(low(x),.5),x=>gap(x)?.91:.68,grey,.012)
    // Windscreen and the slanted window beside it, lamps under long glasses
    s.patch(4.95,6.72,x=>.66+Math.max(0,x-6.1)*.12,1,glass,.024,true);s.side(4.83,6.3,x=>2.98-(x-4.83)*.36,x=>3.28-Math.max(0,x-5.15)*.68,glass,.024);s.side(4.86,5.0,2.9,3.2,silver,.03)
    s.side(7.96,9.23,x=>1.36+(x-7.96)*.02,x=>1.68-(x-7.96)*.16,glass,.022);s.side(8.5,9.1,x=>1.4,x=>1.55-(x-8.5)*.12,lampLight,.03)
    // Doors, the grating of the transformer, letters
    doors(s,[1.84,-9.5],1.25,3.15,seam,.85);s.side(-6.02,-4.48,2.2,3.0,['#a8a9a4','iron'],.014);s.panes([5.9],.5,1.66,2.1,.06,white,.018);for(const q of flip){k.letters('RENFE',-2.1,2.45,q*1.485,.62,crimson,.15);k.letters('AVE',-3.4,1.66,q*1.487,.3,blue,.17)}
    s.patch(-9.9,3.0,.9,1,paint('#a9adae'),.008,true);k.box([-1.0,.7,0],[5.4,.5,2.6],['#4b4f52','iron']);for(const x of [-2.6,-.4,1.6])k.box([x,3.97,0],[1.5,.06,1.2],grey);k.pantograph(-8.1,3.93,{style:'arm',down:true,tone:dull});k.pantograph(-5.9,3.93,{style:'arm',high:1.1,tone:dull});k.box([-9.95,2.1,0],[.1,2.9,2.5],['#2a2a2c','rubber'])
    k.track(-11.4,11.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  n700(k){
    // The end car, 27.35 m long, 3.36 m wide, measured on a side view of set G13 that a line camera took in 2017. The nose of 10.7 m spreads like two wings below the cab.
    const white=paint('#eef0f0'),blue=paint('#27407f'),grey=paint('#8a8f95'),seam=paint('#9aa0a5'),r=.43,E=13.55
    for(const x of [6.95,-10.55])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const top=through([[-13.5,3.5],[1.86,3.48],[4.01,3.42],[4.93,3.33],[5.85,3.23],[7.08,3.15],[7.69,3.07],[8.3,2.92],[8.92,2.66],[9.53,2.38],[10.3,2.19],[11.06,2.03],[11.83,1.88],[12.6,1.7],[13.14,1.52],[13.37,1.38],[13.49,1.2],[E,.95]]),low=through([[12.7,.13],[13.14,.24],[13.37,.38],[13.5,.6],[E,.8]]),turn=through([[3.5,2.3],[6.5,1.85],[9,1.5],[11.5,1.25],[13,1.05],[E,.9]]),half=through([[7.5,1.68],[9.5,1.64],[11,1.52],[12,1.34],[12.8,1.05],[13.2,.78],[13.42,.48],[E,.06]])
    const p=x=>x<3.5?2.5:x<8?2.5-(x-3.5)*.2:1.6+Math.max(0,x-8)*.1,s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:p(x),tuck:.12}),[...k.span(-13.5,2.6,12),3.5,4.4,5.2,6,6.8,7.4,8,8.45,8.9,9.3,9.7,10.3,11,11.6,12.1,12.6,12.9,13.14,13.3,13.42,13.49,13.53,E],white)
    s.side(-13.5,13.3,x=>low(x)+.005,x=>Math.min(.79,low(x)+.66),grey,.01)
    // The blue line thins out towards the nose, a narrow one runs below it
    const thin=x=>Math.min(1,Math.max(.04,(8.1-x)/2.7));s.side(-13.5,8.1,x=>1.9-.17*thin(x),x=>1.9+.1*thin(x),blue,.012);s.side(-13.5,4.6,1.57,x=>1.57+.06*Math.min(1,Math.max(.1,(4.6-x)/.5)),blue,.012)
    s.panes(Array.from({length:13},(_,i)=>2.92-i*1.013),.52,2.06,2.6,.15,glass,.014)
    for(const x of [4.47,-10.55]){doors(s,[x],1.24,3.1,seam,.7);s.panes([x],.32,2.3,2.9,.1,glass,.016)}doors(s,[5.42],1.27,2.95,seam,.45);s.panes([5.42],.24,2.1,2.72,.08,glass,.016)
    // The cab sits like a canopy on the nose
    s.patch(7.6,9.25,x=>.66+Math.max(0,x-8.4)*.14+Math.max(0,7.9-x)*.3,1,glass,.02,true);s.side(11.97,12.8,x=>1.25-(x-11.97)*.03,x=>1.37-Math.abs(x-12.25)*.07,lampLight,.02);s.side(11.9,12.88,x=>1.21-(x-11.97)*.03,x=>1.41-Math.abs(x-12.25)*.07,glass,.012)
    for(const x of [2.3,-9.3])s.side(x-.2,x+.2,2.9,3.02,black,.014);for(const q of flip)k.letters('N700A',-12.0,1.2,q*1.655,.24,blue,.17);for(const x of [-8,-4.5,-1])s.side(x-.7,x+.7,.3,.68,grille,.018)
    k.pad([-11.6,3.55,0],[3,.24,1.3],paint('#cfd3d5'),[],.1);k.box([-13.6,1.95,0],[.2,2.8,2.8],['#2a2a2c','rubber']);k.track(-15,14.7,{sleeper:['#9c988d','iron'],gap:.6})
  },
  rapit(k){
    // Leading car of the airport train, measured on a side view of car 50701 that a line camera took in Osaka
    const blue=paint('#22366f'),deep=paint('#182650'),sky=paint('#6f9ccb'),seam=paint('#111a36'),pale=['#7f8ea3','glass'],r=.43,E=10.8
    for(const x of [6.04,-7.54])k.bogie(x,[1.1,-1.1],r,{high:.3})
    const top=through([[-10.74,3.86],[5.42,3.86],[7.16,3.94],[7.98,3.89],[8.57,3.78],[9.15,3.54],[9.56,3.25],[9.91,2.88],[10.2,2.52],[10.39,2.2],[10.55,1.8],[10.68,1.3],[10.75,.82],[E,.4]]),low=x=>x<7.45?.86:x<7.9?.86-(x-7.45)*1.6:.14+Math.max(0,x-8)*.05,turn=x=>Math.min(2.85,top(x)-.12-Math.min(.9,Math.max(0,10.8-x)*.5)),half=through([[8.32,1.42],[9.29,1.38],[9.97,1.26],[10.41,1.08],[10.67,.9],[E,.72]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:Math.max(low(x)+.05,turn(x)),y1:top(x),p:2.6,tuck:.06}),[...k.span(-10.74,4.85,13),5.42,6.2,6.87,7.43,7.47,7.65,7.89,8.23,8.57,8.91,9.2,9.49,9.73,9.97,10.16,10.36,10.5,10.62,10.71,10.76,E],blue)
    s.end(E,deep)
    // Oval windows, the mark of the train
    s.panes(Array.from({length:11},(_,i)=>3.71-i*1.033),.78,1.99,3.18,.39,pale,.016);doors(s,[5.18],1.07,3.28,seam,.56);s.panes([5.18],.3,2.0,3.1,.15,pale,.018);doors(s,[-9.5],.9,3.4,seam,1.2);s.panes([-9.5],.5,1.98,3.15,.25,pale,.018)
    // Visor and windscreen, the cheeks with three fins
    s.side(8.08,9.9,x=>1.5+Math.max(0,Math.abs(x-8.81)-.3)**2*.75,2.5,deep,.014);s.patch(8.44,9.8,x=>s.level(x,2.52),x=>.96,pale,.022);s.patch(8.44,9.8,x=>s.level(x,2.52),1,pale,.02,true);s.panes([8.09],.3,2.62,3.33,.15,pale,.02)
    for(const q of flip)for(const y of [3.12,2.58,1.98])k.ball([7.5,y,q*1.4],[.42,.045,.09],blue,{n:16})
    s.side(7.95,10.64,x=>.98+(x-7.95)*.03,x=>1.01+(x-7.95)*.03,seam,.014);for(let i=0;i<11;i++)s.side(6.92-i*.12,6.97-i*.12,3.5,3.68,seam,.014);s.side(5.83,5.86,1.2,3.5,seam,.01)
    for(const q of flip){k.lamp(10.64,1.25,q*.62,.13,deep);k.lamp(10.64,1.25,q*.92,.09,deep);k.letters('RAPI:T',-8.13,2.9,q*1.428,.26,white,.14);k.letters('50701',-8.13,1.2,q*1.424,.13,white,.13)}
    // Equipment on the roof and below the floor
    k.pad([-2.57,3.96,0],[16.35,.3,2.1],sky,[],.04);for(const x of [4.07,.97,-.87,-5.7])k.box([x,4.0,0],[1.0,.12,2.12],black);for(const [x,w] of [[3,.6],[2,.5],[.9,.6],[-2.2,1.5],[-3.6,1.1],[-4.6,.6],[-9.7,.8]])k.box([x,.52,0],[w,.62,2.4],['#4f4c48','iron']);k.box([-10.85,2.1,0],[.16,2.6,2.3],['#2a2a2c','rubber'])
    k.track(-12.6,12.5,{gap:.62})
  },
  e5(k){
    // The end car: its nose is 15 m long, so that the air pushed into a tunnel makes no bang at the other end
    const green=paint('#178f7b'),white=paint('#e9ebe8'),pink=paint('#d0337c'),grey=paint('#8b9296'),r=.43,E=13.25
    for(const x of [7.7,-9.8])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#8d9194','iron']})
    const top=through([[-1.75,3.65],[2,3.6],[4.4,3.46],[5.6,3.2],[6.8,2.72],[7.8,2.36],[9.2,2.02],[10.8,1.68],[12.1,1.3],[12.9,.92],[E,.55]]),low=through([[9,.3],[12.4,.3],[E,.42]]),turn=through([[-1.75,2.35],[4.4,2.0],[8,1.45],[11,1.0],[E,.5]]),half=through([[1.5,1.675],[7,1.64],[10,1.46],[11.8,1.18],[12.7,.82],[13.1,.45],[E,.06]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:x<5?2.3:x<8?2.3-(x-5)*.13:1.9,tuck:.16}),[...k.span(-13.1,-1.75,11),-.5,.8,2,3.2,4.4,5,5.6,6.2,6.8,7.3,7.8,8.5,9.2,10,10.8,11.5,12.1,12.5,12.75,12.95,13.08,13.18,E],white)
    // Green above, white below, a line of pink between them that ends beside the cab; the white sinks along the nose, after a photograph taken in Aomori
    const line=through([[-13.1,1.72],[2.4,1.72],[4.6,1.58],[6.6,1.24],[8.2,.94],[10.4,.84],[12.4,.74],[13.1,.6],[13.25,.5]]);s.patch(-13.1,13.24,x=>s.level(x,line(x)),1,green,.02,true);s.side(-13.1,6.2,x=>line(x)-.07*Math.min(1,(6.3-x)/2),x=>line(x)+.07*Math.min(1,(6.3-x)/2),pink,.03);s.side(11.7,11.72,.36,x=>top(x)-.02,grey,.03)
    s.panes(Array.from({length:8},(_,i)=>-10.7+i*1.02),.5,2.0,2.56,.13,glass,.03);for(const x of [-12.2,-1.9]){doors(s,[x],1.25,3.05,grille,.72);s.panes([x],.34,2.2,2.8,.1,glass,.034)}doors(s,[3.3],1.25,2.95,grille,.5);s.panes([3.3],.24,2.1,2.6,.08,glass,.034);s.patch(5.05,6.9,x=>.68+Math.max(0,x-5.9)*.04,1,glass,.032,true);s.side(4.35,4.75,2.3,2.68,glass,.03)
    s.side(10.6,11.5,x=>1.3-(x-10.6)*.16,x=>1.5-(x-10.6)*.22,lampLight,.034);s.side(-13.1,12.4,.84,.86,grey,.012);for(let i=0;i<15;i++)s.side(-12.3+i*1.55,-12.28+i*1.55,.34,.84,grey,.012);for(const x of [-7.5,-5.9,-3.2,-1.6,1.6,3.1])s.side(x-.55,x+.55,.38,.66,grille,.014);k.pad([-8,3.66,0],[4.6,.12,1.5],grey,[],.05);k.box([-13.2,1.95,0],[.2,2.8,2.7],['#2a2a2c','rubber'])
    k.track(-14.6,14.5,{sleeper:['#9c988d','iron'],gap:.6})
  },
  agv(k){
    // The leading car; its rear end rests on a bogie that it shares with the next car. Nose, black hood, lamps, colours and signs follow photographs of set 11 in Naples.
    const wine=paint('#7c1428'),scarlet=paint('#c81f2c'),hood=['#22252a','glass'],gold=paint('#b99a55'),grey=paint('#6d7276'),seam=paint('#4d0c18'),r=.46,E=9.4
    k.bogie(4.3,[1.5,-1.5],r,{high:.2});k.bogie(-9.2,[1.5,-1.5],r,{high:.2})
    const top=through([[-9.1,3.9],[2.4,3.9],[3.4,3.82],[4.4,3.56],[5.4,3.1],[6.4,2.56],[7.4,2.08],[8.3,1.74],[8.75,1.6],[9.1,1.4],[9.3,1.16],[E,.85]]),low=x=>x>6.35?.3+Math.max(0,x-8.8)**2*.5:x>6.3?.55:x>2.35?.3+.62*Math.sqrt(Math.max(0,1-((x-4.33)/2)**2)):x>-7.4?.3:.8,turn=through([[1,2.7],[4.4,2.3],[7,1.5],[8.8,1.0],[E,.75]]),half=through([[3.4,1.5],[6,1.42],[7.6,1.24],[8.5,1.05],[8.95,.86],[9.25,.56],[E,.16]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.3,tuck:.1}),[-9.1,-7.43,-7.38,-6,-4.5,-3,-1.5,0,1.2,2.33,2.4,2.7,3.1,3.6,4.1,4.6,5.1,5.6,6,6.28,6.33,6.38,6.8,7.2,7.6,8,8.3,8.55,8.75,8.95,9.1,9.22,9.32,9.37,E],wine);s.end(E,wine)
    // The black hood from the lamps up over windscreen and side panes
    s.patch(2.9,8.45,x=>s.level(x,Math.min(top(x)-.02,through([[2.9,3.86],[3.6,3.28],[4.6,2.72],[5.8,2.24],[7.2,1.72],[8.45,1.45]])(x))),1,hood,.016,true);s.patch(3.9,6.0,x=>.76,1,['#56646e','glass'],.03,true);s.side(3.5,5.5,x=>3.38-(x-3.5)*.44,x=>top(x)-.34-Math.max(0,4.1-x)*.3,['#434d56','glass'],.03);s.side(5.66,5.7,x=>2.3,x=>top(x)-.05,black,.032)
    s.patch(6.35,6.75,.9,1,grille,.026,true);s.patch(8.46,8.9,.56,1,scarlet,.016,true);for(const x of [8.43,8.92])s.side(x-.012,x+.012,.5,x=>top(x)-.02,seam,.02)
    s.side(7.35,8.3,x=>1.6-(x-7.35)*.14,x=>1.98-(x-7.35)*.3,['#535c62','glass'],.03);for(const q of flip)for(const [x,c] of [[8.05,lampLight],[7.6,red]]){const a=s.point(x,s.level(x,x>8?1.6:1.74),1);k.ball([a[0],a[1]+.02,q*(a[2]+.005)],[.11,.08,.06],c,{n:14})}
    // Grey metal round the bogie, door and the short band of windows, the running hare as a few golden strokes
    s.side(1.9,6.9,x=>low(x)+.01,x=>.3+.9*Math.sqrt(Math.max(.02,1-((x-4.35)/2.56)**2)),grey,.014);s.side(-7.3,1.9,.31,.62,grey,.012);s.side(-9.1,.3,2.05,2.72,hood,.014);s.panes([-7.9,-6.2,-4.5,-2.8,-1.1],1.35,2.1,2.67,.07,['#3a464f','glass'],.02);doors(s,[1.25],.75,2.95,seam,.84);s.panes([1.25],.34,2.0,2.7,.1,glass,.02);s.side(-9.1,.6,1.3,1.33,gold,.014)
    for(const q of flip){k.letters('ITALO',3.55,2.0,q*1.512,.44,gold,.17);k.bar([4.75,1.9,q*1.505],[5.3,2.02,q*1.49],.03,gold,.05,6);k.bar([5.3,2.02,q*1.49],[5.62,2.2,q*1.475],.04,gold,.015,6);k.bar([4.75,1.9,q*1.505],[4.5,1.74,q*1.505],.03,gold,.015,6);k.bar([5.25,2.0,q*1.49],[5.55,1.8,q*1.48],.025,gold,.012,6);k.letters('11',8.1,1.14,q*(s.point(8.1,s.level(8.1,1.14),1)[2]+.02),.2,white,.17)}
    for(const x of [-6,-2.6,.6])k.pad([x,3.9,0],[2.3,.14,1.5],paint('#5e1020'),[],.05);k.box([-9.15,2.1,0],[.16,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-11.6,10.8,{sleeper:['#9c988d','iron'],gap:.6})
  },
  yellow(k){
    // The end car of the measuring train, built like the series 700: nose of 9.2 m, 3.38 m wide. Front, lamps, windows and bands follow photographs of set T4 from January 2025.
    const sun=paint('#f0b90e'),blue=paint('#243f86'),grey=paint('#84898d'),seam=paint('#a87f08'),r=.43,E=13.65
    for(const x of [7.1,-10.4])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const top=through([[-13.5,3.65],[4.4,3.65],[5.3,3.58],[6.2,3.34],[7,2.94],[7.6,2.62],[8.2,2.36],[9,2.14],[10.2,1.94],[11.6,1.74],[12.5,1.52],[13.1,1.26],[13.45,.98],[E,.68]]),low=through([[12.3,.22],[13,.28],[13.45,.42],[E,.55]]),turn=through([[4,2.35],[7,1.8],[9,1.4],[12,1.05],[13.3,.75],[E,.62]]),half=through([[6,1.69],[11,1.67],[12.2,1.52],[12.9,1.26],[13.3,.94],[13.52,.56],[E,.1]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:x<4.5?2.5:x<8.5?2.5-(x-4.5)*.24:1.54+Math.max(0,x-9.5)*.12,tuck:.12}),[...k.span(-13.5,3.4,13),4.4,5,5.5,6,6.4,6.8,7.2,7.6,8,8.5,9,9.6,10.3,11,11.6,12.1,12.5,12.8,13.05,13.25,13.42,13.53,13.61,E],sun)
    s.side(-13.5,13.5,x=>low(x)+.01,x=>Math.min(.8,low(x)+.58),grey,.012);s.side(-13.5,5.1,1.52,1.9,blue,.014);s.side(-13.5,5.1,1.34,1.43,blue,.014)
    s.panes(Array.from({length:11},(_,i)=>2.3-i*1.02),.6,2.06,2.72,.15,glass,.016);for(const x of [5.42,3.6,-11.2]){doors(s,[x],1.2,3.05,seam,x>5?.5:.72);s.panes([x],.3,2.25,2.85,.14,glass,.018)}
    // One wide windscreen that bends round the cab; lamps and a dark sign on the beak below it
    s.patch(6.25,7.75,x=>.63+Math.max(0,x-7.2)*.16+Math.max(0,6.6-x)*.25,1,glass,.02,true);s.patch(8.05,8.42,.66,.9,glass,.018);s.patch(8.1,8.37,.69,.88,lampLight,.028);s.patch(8.75,9.15,.84,1,glass,.02,true)
    s.side(12.35,12.37,.8,x=>top(x)-.03,seam,.014);for(let i=0;i<13;i++)s.side(-12+i*1.5,-11.98+i*1.5,.24,.8,seam,.016);for(const x of [-8,-4.5,-1,3])s.side(x-.7,x+.7,.32,.66,grille,.02)
    for(const q of flip)k.letters('923-1',-9.9,1.12,q*1.7,.14,black,.14);k.pad([-7.5,3.72,0],[4.6,.3,1.5],paint('#b7bbbd'),[],.1);k.pad([-1.6,3.7,0],[1.4,.34,1.1],glass,[],.1);k.box([-13.6,1.95,0],[.2,2.8,2.8],['#2a2a2c','rubber'])
    k.track(-15,14.8,{sleeper:['#9c988d','iron'],gap:.6})
  },
  acela(k){
    // The power car, 21.22 m long, 3.18 m wide, wheels of 1.02 m. Front with four round lamps, blue sweep, dark cap follow a photograph of No. 2037, blue roof, grating, door and signs one of No. 2030 from the side.
    const silver=paint('#c6ccd1'),blue=paint('#1d4a8c'),cap=paint('#3a3b3d'),foot=paint('#232527'),seam=paint('#5f666b'),r=.51,E=10.6
    for(const e of flip)k.bogie(e*5.35,[1.42,-1.42],r,{high:.22})
    const top=through([[-10.5,4.2],[5.6,4.2],[6.5,4.12],[7.2,3.88],[7.9,3.44],[8.5,2.96],[9.05,2.52],[9.55,2.2],[9.95,1.95],[10.25,1.7],[10.44,1.42],[10.56,1.14],[E,.92]]),low=x=>x>7.5?.42+Math.max(0,x-9.6)**2*.3:x>7.4?.42+(7.5-x)*4:x>3.3?.82:x>3.2?.42+(x-3.2)*4:x>-3.2?.42:x>-3.3?.42+(-3.2-x)*4:.82,turn=through([[4,3.0],[7.8,2.4],[9.5,1.55],[10.2,1.1],[E,.85]]),half=through([[6,1.59],[8,1.54],[9.3,1.4],[10,1.18],[10.35,.95],[10.53,.66],[E,.3]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.8,tuck:.1}),[-10.5,-9,-7.4,-5.8,-4.4,-3.32,-3.18,-1.6,0,1.6,3.18,3.32,4.2,4.9,5.5,6,6.5,7,7.38,7.52,7.9,8.3,8.7,9.05,9.4,9.7,10.0,10.25,10.4,10.5,10.56,E],silver);s.end(E,foot)
    s.side(-10.5,10.56,x=>low(x)+.01,x=>low(x)>.8?.94:Math.max(.94-Math.max(0,x-8.5)*.1,low(x)+.06),foot,.012);s.side(-10.5,10.5,x=>.95-Math.max(0,x-8.5)*.1,x=>1.0-Math.max(0,x-8.5)*.1,red,.018)
    // Dark cap with two panes and a three-cornered side window, blue sweep with lamps below it
    s.patch(-10.5,6.3,.8,1,blue,.014,true);s.patch(6.3,8.68,x=>x<7.3?.62-(x-6.3)*.12:.5+Math.max(0,x-8.2)*.1,1,cap,.016,true);s.patch(7.45,8.58,x=>.66,.985,glass,.03);s.side(6.75,7.5,x=>2.95,x=>3.5-Math.max(0,x-7)*.5,glass,.03)
    s.patch(8.68,9.45,x=>.47+(x-8.68)*.66,1,blue,.018,true);s.side(6.5,8.72,x=>2.62-(x-6.5)*.08,x=>2.62+(x-6.5)*.03,blue,.018)
    for(const q of flip)for(const u of [.28,.84]){const x=9.0,v=s.level(x,top(x)-(u>.5?.14:.02)),a=s.point(x,v,1);k.turned([[-.1,.03],[-.1,.15],[.04,.15],[.05,.12]],silver,{n:20,centre:[x,a[1]+.02,q*u]});k.ball([x+.05,a[1]+.02,q*u],[.03,.11,.11],lampLight,{n:14})}
    s.side(9.68,9.71,x=>low(x)+.03,x=>top(x)-.02,seam,.02);s.patch(9.67,9.7,.2,1,seam,.018,true);s.side(8.9,9.4,1.0,1.24,glass,.02);s.side(7.9,7.93,1.0,2.55,seam,.02);doors(s,[5.95,-9.9],1.1,3.3,seam,.72);s.panes([5.95],.3,2.4,2.95,.06,glass,.02);for(const x of [5.5,6.4])s.side(x-.05,x+.05,1.3,2.9,seam,.02)
    k.letters('AMTRAK',10.5,1.5,0,.15,blue,.18,1);s.side(-4.2,5.2,2.0,3.45,paint('#2f3336'),.014)
    for(const q of flip){for(let n=0;n<9;n++)k.box([.5,2.1+n*.155,q*1.612],[9.3,.03,.02],seam);k.letters('ACELA',-7.9,2.0,q*1.61,.5,paint('#25406c'),.13);k.letters('AMTRAK',.9,1.5,q*1.61,.17,red,.2);k.letters('2030',4.3,1.48,q*1.61,.32,black,.13)
      // The sign of the train: three curved leaves
      for(const [a,b,w] of [[0,.0,.2],[.1,-.3,.17],[.2,-.56,.13]])k.tube([[-6.35+a,3.25+b,q*1.6],[-5.75+a,3.05+b,q*1.6],[-5.3+a*.6,2.6+b*.9,q*1.6],[-5.25,2.15+b*.5,q*1.6]],[.02,w*.6,w,.03],paint('#3c9cc6'),{n:8})}
    k.pantograph(-6.6,4.18,{style:'arm',high:1.2,tone:dull});k.pantograph(-1.4,4.18,{style:'arm',down:true,tone:dull});for(const x of [-4,1.4,3.4])k.pad([x,4.22,0],[1.5,.18,1.5],seam,[],.05);k.box([-10.55,2.3,0],[.16,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-12.1,12.1)
  },
  transrapid(k){
    // The end section, 27.0 m long, 3.70 m wide, 4.20 m high. Its sides reach down around the beam. The broad front with its dark field and two panes, window band, stripes and letters follow photographs from Shanghai.
    const pale=paint('#e4e9e4'),teal=paint('#1c7f8c'),orange=paint('#e0662b'),band=['#1a2024','glass'],seam=paint('#9aa39f'),dark=paint('#3c4145'),slate=['#4a4f59','enamel'],E=13.5
    const top=through([[-13.4,4.2],[6.4,4.2],[7.6,4.12],[8.8,3.9],[10,3.5],[11.2,2.92],[12.3,2.3],[13,1.9],[13.3,1.72],[13.44,1.55],[E,1.36]]),low=x=>x<12?.12:.12+(Math.min(x,13.5)-12)**2*.4,turn=through([[5,2.9],[9,2.4],[11.5,1.75],[13,1.35],[E,1.24]]),half=through([[8,1.85],[10.5,1.78],[12.2,1.64],[13,1.48],[13.34,1.34],[13.46,1.2],[E,1.06]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:x<9?2.5:2.5+(x-9)*.3,tuck:.1}),[...k.span(-13.4,4.6,14),5.4,6.4,7.2,8,8.7,9.4,10,10.6,11.2,11.7,12.1,12.5,12.8,13,13.15,13.3,13.4,13.46,E],pale);s.end(E,pale)
    // One dark band of windows, a teal and an orange line below it
    s.side(-13.4,7.6,x=>2.12,x=>3.06-Math.max(0,x-5.4)**2*.1,band,.014);s.panes(Array.from({length:8},(_,i)=>-11.9+i*2.2),1.95,2.18,3.0,.06,['#3a464e','glass'],.02);for(const x of [-10.8,4.9]){doors(s,[x],1.05,3.1,seam,.95);s.panes([x],.5,2.2,2.95,.08,glass,.022)}
    s.side(-13.4,13.0,x=>1.56-Math.max(0,x-7)*.06,x=>1.92-Math.max(0,x-7)*.09,teal,.016);s.side(-13.4,13.0,x=>1.38-Math.max(0,x-7)*.06,x=>1.5-Math.max(0,x-7)*.055,orange,.016);s.side(-2.9,-1.5,1.37,1.95,pale,.024)
    s.patch(9.3,13.02,x=>.6-(x-9.3)*.03,1,slate,.016,true);s.patch(9.55,12.0,x=>.645-(x-9.55)*.025,x=>.84-(x-9.55)*.01,band,.03);s.patch(9.55,12.0,x=>.86,1,['#8d929d','glass'],.026,true);for(const q of flip){const f=s.point(11.75,.68,1);k.ball([f[0],f[1]+.05,q*f[2]],[.1,.06,.13],lampLight,{n:14})}
    s.side(13.02,13.05,x=>low(x)+.03,x=>top(x)-.02,seam,.018);k.letters('SMT',13.52,1.12,-.25,.16,teal,.18,1);k.bar([13.53,1.27,-.35],[13.53,1.22,.1],.02,teal,.03,5)
    s.side(-13.4,12.6,x=>.96,x=>.985,seam,.014);s.side(-13.4,12.6,x=>low(x)+.01,x=>Math.max(.34,low(x)+.1),dark,.014);for(let i=0;i<8;i++)s.side(-12+i*3.1,-11.98+i*3.1,.34,.96,seam,.016)
    for(const q of flip){k.letters('SMT',-2.2,1.68,q*1.9,.3,teal,.18);k.letters('TRANSRAPID',-8.5,1.16,q*1.9,.13,seam,.15)}
    k.box([-13.45,2.5,0],[.2,2.9,3.0],['#2a2a2c','rubber']);k.track(-15,14.8,{beam:true})
  },
  x2000(k){
    // The power car, 3.08 m wide. Front with two separate panes, the band of lamps, the cover of the coupling, the plough and the ribbed walls follow a photograph taken in Stockholm in December 2026.
    const pale=paint('#c4c6c4'),rib=['#a9adae','bright'],grey=paint('#6f7477'),band=paint('#55504c'),seam=paint('#7d8284'),r=.55,E=8.7
    for(const e of flip)k.bogie(e*4.5,[1.45,-1.45],r,{high:.24})
    const top=through([[-8.7,3.8],[3.2,3.8],[4.2,3.72],[5,3.5],[5.8,3.12],[6.6,2.66],[7.4,2.2],[8,1.86],[8.35,1.7],[8.56,1.54],[8.66,1.32],[E,1.12]]),low=x=>x<6.3?1.0:x<6.4?1.0-(x-6.3)*2.4:.76+Math.max(0,x-8.2)**2*.5,turn=through([[2.6,2.85],[5.5,2.3],[7.4,1.6],[8.4,1.2],[E,1.05]]),half=through([[4.6,1.54],[6.6,1.47],[7.8,1.34],[8.3,1.2],[8.55,1.02],[8.66,.84],[E,.6]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:3.1,tuck:.05}),[...k.span(-8.7,2.4,11),3.2,3.8,4.3,4.8,5.2,5.6,6,6.3,6.4,6.8,7.1,7.4,7.7,8,8.2,8.38,8.5,8.58,8.64,8.68,E],pale);s.end(E,pale)
    // Two panes with round corners on a front of steel, a door and a window on each side
    for(const [a,b,l,o] of [[5.1,6.5,black,.014],[5.2,6.4,glass,.026]]){const mid=(a+b)/2,w=(b-a)/2,cut=x=>Math.max(0,Math.abs(x-mid)/w-.72)**2*.6;s.patch(a,b,x=>(l===black?.67:.685)+cut(x),x=>(l===black?.94:.925)-cut(x),l,o)}
    s.patch(6.62,6.95,.7,.84,grille,.02);s.patch(7.62,8.02,.62,1,band,.016,true);s.patch(7.66,7.98,.64,.78,['#8d2338','glass'],.026);s.patch(7.74,7.9,.67,.74,lampLight,.036);s.patch(7.7,7.94,.84,.96,grille,.028);s.side(8.06,8.09,x=>low(x)+.02,x=>top(x)-.02,seam,.016);s.patch(8.05,8.08,.2,1,seam,.014,true)
    s.panes([4.35],.62,2.36,3.02,.1,glass,.018);doors(s,[3.3],1.05,3.1,seam,.66)
    for(const q of flip){for(let i=0;i<9;i++)k.box([-2.9,1.3+i*.13,q*1.53],[10.8,.065,.05],rib);for(const x of [-7.2,-4.2,-1.2,1.2])k.box([x,2.95,q*1.535],[1.7,.42,.03],grille);k.letters('SJ',-5.7,2.6,q*1.56,.3,grey,.16);k.box([0,.86,q*1.3],[5.2,.34,.2],grey)}
    // The plough below the coupling
    k.loft([[7.0,1.2],[7.7,1.12],[8.15,.95],[8.4,.7]].map(([x,w])=>[[x,.2,-w],[x+.05,.72,-w*.9],[x+.05,.72,w*.9],[x,.2,w]]),grey,{smooth:true});k.box([8.38,.46,0],[.05,.52,1.38],grey)
    k.pantograph(-5.6,3.78,{style:'arm',high:1.1,tone:dull});for(const x of [-3,-.8,1.4])k.pad([x,3.82,0],[1.7,.16,1.5],grey,[],.05);k.box([-8.75,2.2,0],[.14,2.5,2.4],['#2a2a2c','rubber']);k.track(-10.2,10)
  },
  e6(k){
    // The end car, 23.08 m long, 2.945 m wide, 3.65 m high, with a nose of 13 m. Line of red and silver, door, window and the red slit follow a photograph of set Z1 in Sendai.
    const scarlet=paint('#b5142c'),silver=paint('#d9dbdd'),grey=paint('#5f6062'),pale=paint('#f2f2f2'),seam=paint('#96999c'),r=.43,E=11.5
    for(const x of [5.9,-8.2])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#8d9194','iron']})
    const top=through([[-3,3.65],[0,3.5],[2,3.36],[3.6,3.17],[4.4,2.92],[5.2,2.52],[6,2.22],[7.5,1.86],[9,1.5],[10.2,1.16],[11,.84],[11.35,.62],[E,.48]]),low=through([[10.4,.24],[11.1,.28],[E,.4]]),turn=through([[-3,2.5],[2,2.15],[6,1.5],[9,1.0],[11,.58],[E,.45]]),half=through([[2,1.47],[6,1.44],[8.4,1.3],[10,1.04],[10.9,.72],[11.35,.38],[E,.06]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:x<2?2.3:x<6?2.3-(x-2)*.11:1.86,tuck:.14}),[...k.span(-11.45,-3,9),-1.8,-.6,.6,1.6,2.6,3.3,3.8,4.3,4.8,5.3,5.8,6.4,7,7.6,8.2,8.8,9.4,10,10.5,10.9,11.15,11.33,11.43,E],scarlet)
    const line=through([[-11.45,3.3],[-2.5,3.3],[0,3.2],[2,2.98],[3.9,2.66],[5.5,2.06],[7.5,1.52],[9.4,1.1],[10.8,.72],[11.45,.5]])
    s.side(-11.45,11.4,x=>low(x)+.01,line,silver,.012);s.side(-11.45,11.3,x=>line(x)-.03,x=>line(x)+.035,pale,.018);s.patch(-11.45,-1.2,.86,1,grey,.014,true);s.side(1.7,10.6,x=>Math.min(1.84,line(x)-.2)-.0,x=>Math.min(1.84,line(x)-.2)+.14*Math.min(1,(x-1.7)/2.2),scarlet,.02)
    s.side(-11.45,10.9,.86,.88,seam,.018);for(let i=0;i<14;i++)s.side(-10.4+i*1.5,-10.38+i*1.5,x=>low(x)+.03,.86,seam,.018);for(const x of [-9.6,-5,-3.4,-1.8,-.2,1.3])s.side(x-.5,x+.5,.36,.62,grille,.018)
    s.panes([-2.45],.66,2.08,2.62,.14,glass,.018);s.panes(Array.from({length:5},(_,i)=>-3.9-i*.98),.58,2.08,2.62,.13,glass,.018);for(const x of [0,-10.0]){doors(s,[x],1.3,3.1,seam,.66);s.panes([x],.38,2.38,2.95,.1,glass,.02)}
    // The cab like a canopy, small lamps in the edge of the red
    s.patch(3.95,5.6,x=>.66+Math.max(0,x-4.9)*.16+Math.max(0,4.2-x)*.4,1,glass,.02,true);s.side(9.0,10.1,x=>line(x)+.05,x=>line(x)+.2-Math.abs(x-9.5)*.07,lampLight,.022);s.side(8.9,10.2,x=>line(x)+.02,x=>line(x)+.235-Math.abs(x-9.5)*.08,glass,.014)
    for(const q of flip)k.letters('E611-1',-2.4,1.33,q*1.475,.12,grey,.14);k.pad([-7,3.66,0],[5.5,.2,1.5],grey,[],.06);k.box([-11.5,2,0],[.2,2.8,2.4],['#2a2a2c','rubber']);k.track(-12.9,12.7,{sleeper:['#9c988d','iron'],gap:.6})
  },
  etr1000(k){
    // The end car: 26.30 m long, 2.924 m wide, 4.08 m high. Nose and paint after photographs of set 15 in Paris.
    const scarlet=paint('#c4161f'),silver=paint('#c3c7c8'),blue=paint('#2a3f86'),dark=['#20272e','glass'],grey=paint('#5d6266'),r=.46,E=13.15
    for(const x of [7.4,-9.7])k.bogie(x,[1.425,-1.425],r,{high:.2})
    const top=through([[5.6,4.0],[6.6,3.95],[7.6,3.78],[8.6,3.42],[9.6,2.96],[10.6,2.48],[11.6,2.08],[12.3,1.82],[12.75,1.58],[13.0,1.3],[13.1,1.08],[E,.86]]),low=through([[12.3,.3],[12.8,.36],[13.05,.5],[E,.72]]),turn=through([[5,2.75],[8,2.3],[10.5,1.6],[12.3,1.1],[13,.86],[E,.78]]),half=through([[7.6,1.462],[10,1.4],[11.4,1.27],[12.3,1.08],[12.8,.84],[13.02,.58],[13.11,.36],[E,.06]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:turn(x),y1:top(x),p:2.35,tuck:.12}),[...k.span(-13,5,16),5.6,6.1,6.6,7.1,7.6,8.1,8.6,9.1,9.6,10.1,10.6,11.1,11.6,12,12.3,12.55,12.75,12.9,13,13.06,13.11,13.14,E],scarlet)
    const line=through([[6.2,2.66],[7.6,2.38],[9,1.98],[10.5,1.62],[12,1.4],[12.75,1.3],[13.02,1.18]]),foot=through([[4.5,1.05],[6,1.5],[7,1.42],[8.4,1.02],[11,.92],[12.6,.84],[13.1,.8]])
    // Silver below, the windows in a silver band that runs out to the nose as a line of silver and blue
    s.side(-13,13.05,x=>low(x)+.01,foot,silver,.01);s.side(-13,6.2,x=>1.72,x=>2.95,silver,.01);s.side(6.2,13.0,x=>line(x)+.02,x=>line(x)+.02+Math.max(.05,.25-(x-6.2)*.034),silver,.014);s.side(6.2,13.0,x=>line(x)-Math.max(.07,.22-(x-6.2)*.026),line,blue,.014)
    s.side(-12.9,4.9,1.9,2.7,dark,.016);s.windows(Array.from({length:10},(_,i)=>-10.3+i*1.55),1.2,1.95,2.64,['#44525c','glass'],.022);for(const x of [-12.2,5.55]){s.side(x-.42,x+.42,.95,2.9,scarlet,.02);s.side(x-.2,x+.2,1.9,2.6,glass,.028);doors(s,[x],.95,2.9,grille,.86)}
    // Windscreen and the windows beside it under one dark band; the cover of the coupling; lamps
    s.patch(7.95,10.75,x=>s.level(x,top(x)-.72+Math.max(0,x-9.9)*.45),1,black,.02,true);s.patch(8.35,10.35,x=>.72+Math.max(0,x-9.6)*.1,1,glass,.032,true);s.panes([7.0],.32,2.55,3.25,.06,glass,.02)
    s.side(10.85,12.1,x=>line(x)+.1+(x-10.85)*.03,x=>line(x)+.42-(x-10.85)*.14,['#3a4046','glass'],.022);s.side(11.0,11.55,x=>line(x)+.16,x=>line(x)+.36-(x-10.85)*.1,lampLight,.032)
    s.patch(12.38,12.41,0,1,grille,.014,true);s.side(12.8,13.08,.92,1.06,grille,.016);s.patch(11.95,12.25,.93,1,white,.02,true)
    for(const q of flip){k.letters('FRECCIAROSSA',-8.9,1.42,q*1.47,.24,white,.17);k.letters('1000',-6.0,1.42,q*1.47,.24,white,.17);k.letters('15',11.9,1.02,q*(s.point(11.9,s.level(11.9,1.02),1)[2]+.02),.2,black,.18)}
    for(const x of [-8,-4,0,4])k.pad([x,4.0,0],[2.4,.14,1.6],grey,[],.05);k.box([-13.05,2.05,0],[.2,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-14.6,14.4,{sleeper:['#9c988d','iron'],gap:.6})
  }
}
