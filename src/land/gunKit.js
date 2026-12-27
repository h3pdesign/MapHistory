import * as T from 'three'
import {namedAll} from '../partMarks.js'

// Parts that guns of many times share, for the models of the register that are seen from near. Sizes are in metres; x points to the muzzle, y up, z to the right hand.
export const looks={dark:['#26282a','iron'],steel:['#868b90','metal'],rubber:['#272723','rubber'],black:['#100f0d','iron'],brass:['#b3924a','metal'],copper:['#a8653c','metal'],wood:['#86613b','wood'],leather:['#5a3b24','leather'],rope:['#b9a473','fur'],glass:['#6d8590','metal'],canvas:['#8a8266','cloth']}
const {dark,steel,rubber,black,brass,copper,wood,leather,rope,glass}=looks,turn=Math.PI*2
const lerp=(a,b,f)=>a+(b-a)*f,way=(a,b)=>b.map((q,i)=>q-a[i]),long=d=>Math.hypot(...d)

/** k comes from landKit, P is the paint of the gun. */
export function gunKit(k,P){
  const {at,frame,add,loft,box,bar,tube,ball,turned,ring,pad}=k,rough=k.fine<1
  /** A turned body along x as turned() of the kit, but every sharp corner of its outline stays sharp. */
  function crisp(rows,look,o){
    let part=[rows[0]]
    for(let i=1;i<rows.length;i++){
      part.push(rows[i])
      const [a,b,c]=[rows[i-1],rows[i],rows[i+1]]
      if(!c)break
      const p=[b[0]-a[0],b[1]-a[1]],q=[c[0]-b[0],c[1]-b[1]]
      if((p[0]*q[0]+p[1]*q[1])/(Math.hypot(...p)*Math.hypot(...q)||1)<.82){turned(part,look,o);part=[b]}
    }
    if(part.length>1)turned(part,look,o)
  }
  /** A flat plate of any outline with holes, lists of [x,y]; it lies in x and y and is t thick towards z. */
  function sheet(outline,t,look=P,holes=[],curve=10){
    const path=(s,list)=>list.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)),shape=new T.Shape()
    path(shape,outline)
    for(const h of holes){const q=new T.Path();Array.isArray(h[0])?path(q,h):q.absarc(h[0],h[1],h[2],0,turn,true);shape.holes.push(q)}
    add(new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:curve}),look)
  }
  const circle=(r,n,x=0,y=0,from=0,to=turn)=>Array.from({length:n},(_,i)=>{const a=lerp(from,to,i/(to-from<6?n-1:n));return [x+Math.cos(a)*r,y+Math.sin(a)*r]})
  const rounded=(w,h,r,n=4)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>circle(r,n,a*(w/2-r),b*(h/2-r),i*Math.PI/2,(i+1)*Math.PI/2))
  /** A box without rounded edges, of 12 triangles. */
  const brick=(p,[a,h,c],look,turned=[])=>at(p,turned,()=>loft([-a/2,a/2].map(x=>[[x,-h/2,-c/2],[x,-h/2,c/2],[x,h/2,c/2],[x,h/2,-c/2]]),look))
  /** A bolt head that looks along d. */
  const hex=(p,d,r=.011,look=P,h=r*.8)=>rough&&r<.02||bar(p,p.map((q,i)=>q+d[i]*h),r,look,r*.85,6)
  /** Rivets from one place to another, about step apart, looking along d. */
  function rivets(a,b,d,step=.12,r=.009,look=P){const n=Math.max(1,Math.round(long(way(a,b))/step));for(let i=0;i<=n;i++)hex(a.map((q,j)=>lerp(q,b[j],i/n)),d,r,look)}
  /** Bolts in a circle around the axis x. */
  function crown(x,r,n,size,look=P,s=1,[y=0,z=0]=[]){for(let i=0;i<n;i++){const a=(i+.5)/n*turn;hex([x,y+Math.cos(a)*r,z+Math.sin(a)*r],[s,0,0],size,look)}}
  /** A beam of plates along places [x, top, bottom, z], t thick, with a wider strip above and below. */
  function girder(line,t,look=P,{lip=.6,step=.16,rivet=.008}={}){
    const across=(q,w,top,low)=>[[q[0],top,q[3]-w],[q[0],top,q[3]+w],[q[0],low,q[3]+w],[q[0],low,q[3]-w]]
    loft(line.map(q=>across(q,t/2,q[1],q[2])),look)
    if(!lip)return
    const w=t*(.5+lip*.5),h=Math.min(.014,t*.2)
    loft(line.map(q=>across(q,w,q[1]+h,q[1]-h)),look);loft(line.map(q=>across(q,w,q[2]+h,q[2]-h)),look)
    if(rivet)for(let i=1;i<line.length;i++)for(const s of [-1,1])for(const j of [1,2]){const m=j===1?-h*2.6:h*2.6,p=q=>[q[0],q[j]+m,q[3]+s*t/2];if(Math.abs(line[i][0]-line[i-1][0])>step)rivets(p(line[i-1]),p(line[i]),[0,0,s],step,rivet,look)}
  }
  /** A wheel for the hand on a shaft along axis: x or z. */
  function hand([x,y,z],r,axis='z',{spokes=4,look=dark,s=1,grip=true}={}){
    at([x,y,z],axis==='x'?[0,Math.PI/2,0]:[],()=>{
      ring([0,0,0],r,r*.085,look,[],22);bar([0,0,-r*.18],[0,0,r*.18],r*.2,look,r*.2,10)
      for(let i=0;i<spokes;i++){const a=i/spokes*turn+.4;bar([0,0,0],[Math.cos(a)*r,Math.sin(a)*r,0],r*.07,look,r*.06,6)}
      if(grip)bar([r*.62,r*.76,0],[r*.62,r*.76,s*r*.62],r*.1,wood,r*.13,8)
    })
  }
  const chain=(a,b,look=dark,r=.012,sag=.12)=>{if(rough)return;const n=Math.max(3,Math.round(long(way(a,b))/(r*3.4)));for(let i=0;i<n;i++){const f=(i+.5)/n;ring(a.map((q,j)=>lerp(q,b[j],f)-(j===1?Math.sin(f*Math.PI)*sag:0)),r,r*.28,look,[0,i%2?Math.PI/2:0,0],8)}}
  const seat=([x,y,z],from,look=P)=>{at([x,y,z],[0,0,Math.PI/2],()=>turned([[.0,0],[-.012,.08],[.0,.135],[.035,.165],[.028,.17],[-.012,.14],[-.026,.08],[-.026,0]],look,{n:20}));bar(from,[x,y-.02,z],.016,look,.016,8)}

  /** The wheels. side is -1 or 1. */
  const wheels={
    // Wooden rim in segments under a tyre of iron, spokes with an oval section, a hub of metal with bolted plates
    wood({r,n=12,w=.065,look=P,rim=look,shoe=false,hub=look,tyre=dark}){
      const band=(r0,r1,z,c)=>at([0,0,0],[0,Math.PI/2,0],()=>crisp([[-z,r0],[-z,r1],[z,r1],[z,r0],[-z,r0]],c,{n:56})),R=r-.014,I=r-.085*Math.min(1,r/.6)
      band(I,R,w/2,rim);band(R,r,w/2+.004,tyre)
      for(let i=0;i<n;i++){
        const a=(i+.5)/n*turn,c=Math.cos(a),s=Math.sin(a),oval=(q,a1,b1)=>Array.from({length:8},(_,j)=>{const e=j/8*turn,u=Math.cos(e)*a1,v=Math.sin(e)*b1;return [c*q-s*u,s*q+c*u,v]})
        loft([oval(r*.17,.022,.028),oval(r*.3,.03,.024),oval(r*.62,.02,.019),oval(I+.004,.021,.02)],rim,{smooth:true})
        if(shoe)loft([oval(I-.035,.025,.024),oval(I-.012,.032,.026),oval(I+.002,.058,.028)],look)
        // The joints of the rim with their bolts, one for two spokes
        if(i%2===0){const b=i/n*turn;for(const z of [-1,1])at([Math.cos(b)*(I+R)/2,Math.sin(b)*(I+R)/2,z*(w/2+.001)],[0,0,b],()=>{box([0,0,0],[R-I,.005,.003],dark);for(const q of [-.028,.028])hex([0,q,0],[0,0,z],.007,dark)})}
        const d=i/n*turn;hex([Math.cos(d+.2)*r,Math.sin(d+.2)*r,0],[Math.cos(d+.2),Math.sin(d+.2),0],.01,tyre,.003)
      }
      at([0,0,0],[0,-Math.PI/2,0],()=>{
        crisp([[-.075,0],[-.075,r*.1],[-.034,r*.12],[-.034,r*.235],[-.022,r*.24],[.022,r*.24],[.034,r*.235],[.034,r*.13],[.075,r*.115],[.12,r*.1],[.125,r*.085],[.15,r*.085],[.155,r*.06],[.17,r*.05],[.17,0]],hub,{n:32})
        crown(.034,r*.19,n,r*.02,dark)
      })
    },
    // The wheel of a cart or of a gun before 1870: heavy wooden rim, spokes that lean outwards, a long wooden hub with iron bands. With strakes the tyre is in pieces held by nails
    cart({r,n=12,w=.074,look=P,strakes=false,bands=dark}){
      const q=Math.min(1,r/.62),I=r-.1*q,R=r-.012,W=w/2,ringOf=(r0,r1,z,c)=>at([0,0,0],[0,Math.PI/2,0],()=>crisp([[-z,r0+.007],[-z,r1],[z,r1],[z,r0+.007],[z-.009,r0],[-z+.009,r0],[-z,r0+.007]],c,{n:56}))
      ringOf(I,R,W,look)
      const parts=n/2
      if(strakes&&!rough)for(let i=0;i<parts;i++){const a=(i+.5)/parts*turn,b=a+turn/parts;at([0,0,-W*.96],[],()=>sheet([...circle(r,12,0,0,a+.012,b-.012),...circle(R-.002,12,0,0,a+.012,b-.012).toReversed()],w*.96,bands));for(const f of [.06,.13,.36,.64,.87,.94])for(const z of [-.5,.5]){const e=a+(b-a)*f;hex([Math.cos(e)*r,Math.sin(e)*r,z*W],[Math.cos(e),Math.sin(e),0],.011,bands,.006)}}
      else{ringOf(R,r,W+.002,bands);for(let i=0;i<n;i++){const e=(i+.2)/n*turn;hex([Math.cos(e)*r,Math.sin(e)*r,0],[Math.cos(e),Math.sin(e),0],.012,bands,.003)}}
      for(let i=0;i<n;i++){
        const a=(i+.5)/n*turn,c=Math.cos(a),e=Math.sin(a),m=rough?6:10,oval=(d,a1,b1,z)=>Array.from({length:m},(_,j)=>{const t=j/m*turn,u=Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.8*a1,v=Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.8*b1;return [c*d-e*u,e*d+c*u,v+z]})
        loft([oval(r*.13,.026*q,.036*q,-.022),oval(r*.26,.038*q,.031*q,-.018),oval(r*.42,.029*q,.026*q,-.012),oval(I-.05,.025*q,.022*q,-.002),oval(I+.004,.028*q,.027*q,0)],look,{smooth:true})
        if(i<parts&&!rough){const b=i/parts*turn+(strakes?turn/parts/2:0);for(const z of [-1,1])at([Math.cos(b)*(I+R)/2,Math.sin(b)*(I+R)/2,z*(W+.0006)],[0,0,b],()=>{box([0,0,0],[R-I-.012,.005,.003],black);for(const d of [-.05,.05])hex([0,d,0],[0,0,z],.009*q,bands,.005)})}
      }
      at([0,0,0],[0,-Math.PI/2,0],()=>{
        const h=q
        crisp([[-.175*h,0],[-.175*h,.082*h],[-.09*h,.108*h],[-.055*h,.128*h],[.04*h,.128*h],[.08*h,.106*h],[.19*h,.075*h],[.195*h,.05*h],[.2*h,.05*h],[.2*h,0]],look,{n:30})
        for(const [x,d] of [[-.165,.086],[-.078,.115],[.066,.115],[.178,.081]])crisp([[(x-.013)*h,(d-.01)*h],[(x-.013)*h,(d+.005)*h],[(x+.013)*h,(d+.005)*h],[(x+.013)*h,(d-.01)*h]],bands,{n:30})
        // The end of the axle with its washer and pin
        crisp([[.2*h,.056*h],[.212*h,.056*h],[.212*h,.036*h],[.262*h,.033*h],[.266*h,.026*h],[.266*h,0]],bands,{n:22});bar([.235*h,-.062*h,0],[.235*h,.055*h,0],.009*h,bands,.011*h,8);ball([.235*h,.06*h,0],.015*h,bands,{n:8})
      })
    },
    // Broad flat spokes between two rings, as cast or pressed for the German guns of the 1930s
    spoke({r,n=8,w=.1,rim='solid',look=P}){
      const I=r*(rim==='solid'?.8:.86),W=w/2
      for(let i=0;i<n;i++){const a=i/n*turn,q=(u,h,z)=>[[u,-h,-z],[u,h,-z],[u,h,z],[u,-h,z]].map(([x,y,e])=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y,e]),f=6.6/n;loft([q(r*.3,r*.115*f,W*.62),q(r*.5,r*.085*f,W*.5),q(I+.01,r*.125*f,W*.62)],look)}
      wheels.rim(r,I,w,rim,look)
      wheels.hub(r,.37,W*.72,n,look)
    },
    // A plate with round holes
    holes({r,n=8,w=.1,rim='solid',look=P,size=.105,place=.57}){
      const I=r*(rim==='solid'?.82:rim==='air'?.66:.87),h=Array.from({length:n},(_,i)=>{const a=i/n*turn;return [Math.cos(a)*r*place*I/.82/r,Math.sin(a)*r*place*I/.82/r,r*size*I/.82/r]})
      at([0,0,-.007],[],()=>sheet(circle(I+.006,44),.014,look,h,14))
      for(const [x,y,q] of h)ring([x,y,0],q*1.04,.008,look,[],16)
      wheels.rim(r,I,w,rim,look);wheels.hub(r,I/r*.4,w*.34,8,look)
    },
    // The band outside: solid rubber, a tyre of iron, or air under a tread
    rim(r,I,w,kind,look){
      const W=w/2
      at([0,0,0],[0,Math.PI/2,0],()=>{
        if(kind==='air'){
          const t=(r-I)
          crisp([[-W*.62,I*1.02],[-W*.62,I*.9],[-W*.3,I*.88],[W*.3,I*.88],[W*.62,I*.9],[W*.62,I*1.02]],look,{n:40});for(const s of [-1,1])ring([s*W*.62,0,0],I*1.0,.013,look,[0,Math.PI/2,0],40)
          turned([[-W*.6,I],[-W*.86,I+t*.12],[-W,I+t*.42],[-W*.97,I+t*.66],[-W*.8,r-t*.12],[-W*.4,r-.012],[W*.4,r-.012],[W*.8,r-t*.12],[W*.97,I+t*.66],[W,I+t*.42],[W*.86,I+t*.12],[W*.6,I]],rubber,{n:48});for(const s of [-1,1])ring([s*W*.93,0,0],I+t*.27,.005,rubber,[0,Math.PI/2,0],40)
        }else crisp([[-W,I],[-W,r-.01],[-W*.86,r],[-W*.12,r],[-W*.1,r-.012],[W*.1,r-.012],[W*.12,r],[W*.86,r],[W,r-.01],[W,I],[-W,I]],kind==='solid'?rubber:dark,{n:52})
        if(kind!=='air')crisp([[-W*1.02,I*1.015],[-W*1.02,I*.93],[-W*.8,I*.92],[W*.8,I*.92],[W*1.02,I*.93],[W*1.02,I*1.015],[-W*1.02,I*1.015]],look,{n:48})
      })
    },
    hub(r,part,h,n,look){
      at([0,0,0],[0,-Math.PI/2,0],()=>{crisp([[-h*1.2,0],[-h*1.2,r*part*.9],[-h,r*part],[h*.8,r*part],[h,r*part*.94],[h,r*.2],[h+.03,r*.17],[h+.06,r*.15],[h+.075,r*.1],[h+.075,0]],look,{n:32});crown(h,r*part*.74,Math.max(6,n),r*.022,dark);crown(h+.06,r*.12,6,r*.013,dark)})
    },
    // Lugs across the tread
    air({r,w=.2,look=P,n=8,tread='lug',size=.11}){
      wheels.holes({r,n,w,rim:'air',look,size,place:.6})
      const m=tread==='rib'?0:Math.round(r*62)
      for(let i=0;i<m;i++)for(const s of [-1,1]){const a=(i+(s>0?.5:0))/m*turn;at([Math.cos(a)*(r-.006),Math.sin(a)*(r-.006),s*w*.235],[0,0,a],()=>{brick([0,0,0],[.022,turn*r/m*.5,w*.44],rubber,[s*.32,0,0]);brick([-.02,0,s*w*.225],[.045,turn*r/m*.42,.012],rubber)})}
      if(!m)at([0,0,0],[0,Math.PI/2,0],()=>{for(const z of [-.36,-.12,.12,.36])crisp([[z*w-w*.075,r-.02],[z*w-w*.075,r],[z*w+w*.075,r],[z*w+w*.075,r-.02]],rubber,{n:48})})
    }
  }
  /** Sets a wheel of the kind in its place; it turns when the gun rolls back, unless it is free. */
  const wheel=([x,y,z],s,{kind,twin,free,...o})=>(free?draw=>draw():draw=>k.wheels([x,y,z],o.r,draw))(()=>{for(const e of twin?[0,1]:[0])at([x,y,z+s*e*(o.w||.1)*1.12],[0,s<0?Math.PI:0,0],()=>twin&&!e?wheels.rim(o.r,o.r*(kind==='air'?.66:.8),o.w||.1,kind==='air'?'air':o.rim||'solid',P):wheels[kind](o))})

  /** The mouth of a barrel at x with its rifling, and the dark of the bore. */
  function bore(x,cal,look=P,{grooves=24,deep=3,edge=.12}={}){
    const r=cal/2;crisp([[x-cal*edge,r*(1+edge*1.6)],[x,r*(1+edge)],[x,r],[x-cal*deep,r]],grooves?steel:look,{n:36});turned([[x-cal*deep,0],[x-cal*deep+.001,r]],black)
    if(grooves&&cal>.03)for(let i=0;i<grooves;i++){const a=i/grooves*turn;box([x-cal*deep*.5,Math.cos(a)*r*.985,Math.sin(a)*r*.985],[cal*deep*.98,r*.05,r*.11],dark,[a,0,0])}
  }
  const brakes={
    // Two flared rings with an opening between them
    two(x,r,q,look){const o=[[0,q*1.05],[r*.5,q*1.12],[r*.8,q*1.62],[r*1.75,q*1.62],[r*1.8,q*1.55]];crisp([...o,[r*1.8,r*1.02]],look,{n:36});crisp([[r*2.7,r*1.02],[r*2.7,q*1.6],[r*3.7,q*1.5],[r*3.75,q*1.42],[r*3.75,r*1.02]],look,{n:36});for(const s of [-1,1])box([r*2.25,s*q*1.05,0],[r*1.1,q*.7,q*1.35],look);crisp([[r*1.8,r*1.02],[r*3.75,r*1.02]],dark,{n:28});return r*3.75},
    // A flat block with round openings through both sides
    pair(x,r,q,look,n=2){const l=r*(n===3?6.3:4.6),h=q*1.05;at([0,0,-h*1.12],[],()=>sheet([[0,-h*.9],[r*.4,-h*1.18],[l-r*.3,-h*1.18],[l,-h*.95],[l,h*.95],[l-r*.3,h*1.18],[r*.4,h*1.18],[0,h*.9]],h*2.24,look,Array.from({length:n},(_,i)=>[l*(i+.62)/(n+.12),0,r*.86]),16));crisp([[-r*.7,q*.99],[-r*.5,q*1.14],[.001,q*1.14]],look,{n:32});return l},
    slots(x,r,q,look){const l=r*7.6;crisp([[0,q*1.04],[r*.4,q*1.12],[l,q*1.12],[l,r]],look,{n:36});for(let i=0;i<9;i++)for(const s of [-1,1])box([r*1+i*r*.72,0,s*q*1.09],[r*.34,q*1.35,q*.1],black);return l},
    pepper(x,r,q,look){const l=r*7.4;crisp([[-r*.8,q],[0,q*1.42],[l,q*1.42],[l,r]],look,{n:36});for(let i=0;i<6;i++)for(let j=0;j<10;j++){const a=(j+(i%2)/2)/10*turn;at([r*.9+i*r*1.12,Math.cos(a)*q*1.4,Math.sin(a)*q*1.4],[a,0,0],()=>bar([0,0,0],[0,q*.04,0],r*.27,black,r*.27,10))}return l},
    one(x,r,q,look){crisp([[0,q],[r*.5,q*1.05],[r*1.1,q*1.5],[r*2.6,q*1.5],[r*2.7,q*1.4],[r*2.7,r]],look,{n:36});for(const s of [-1,1])box([r*1.85,0,s*q*1.46],[r*.75,q*1.5,q*.14],black);return r*2.7}
  }
  /** A barrel from rows of [share of its length, radius in calibres]. b is the end at the breech. Gives back the place of the muzzle. */
  function barrel(b,L,cal,rows,{brake,look=P,grooves,n=40,kind}={}){
    const m=b+L,r=cal/2;crisp(rows.map(([f,q])=>[b+L*f,cal*q]),look,{n})
    let x=m
    if(brake)at([m,0,0],[],()=>{x=m+brakes[brake](m,r,cal*rows.at(-1)[1],look)})
    if(brake)turned([[x-.002,0],[x-.001,r*1.02]],black,{n:28});else bore(m,cal,look,{grooves})
    k.muzzle([x,0,0],cal,kind);return x
  }
  /** What closes the barrel behind x: block that slides to the side, block that drops, screw on a hinge. u is the calibre that its size follows. */
  const breeches={
    wedge(x,u,look,drop){
      const l=u*2.5,h=u*(drop?2.7:2.35),w=u*(drop?2.25:2.7)
      const slab=(from,to,holes)=>frame([from,0,0],[0,0,1],[0,1,0],()=>at([0,0,0],[],()=>sheet(rounded(w,h,u*.3,3),from-to,look,holes)))
      // frame() turns z against x here, so the slabs grow towards the back
      slab(x+u*.2,x-l*.45);slab(x-l*.72,x-l,[[0,0,u*.66]])
      const C=drop?[u*1.5,h*.98,u*1.36]:[u*1.5,u*1.4,w*1.04],gap=l*.27,mid=x-l*.585
      if(drop)for(const s of [-1,1])box([mid,0,s*(w/2-u*.2)],[gap*1.02,h*.9,u*.4],look);else for(const s of [-1,1])box([mid,s*(h/2-u*.22),0],[gap*1.02,u*.44,w*.92],look)
      box([mid,drop?u*.06:0,drop?0:u*.09],[gap*.98,C[1],C[2]],steel);turned([[x-l,0],[x-l*.72,u*.655]],black,{n:24})
      for(const s of [-1,1])for(const y of [-1,1])hex([x-l,y*h*.38,s*w*.38],[-1,0,0],u*.09,dark)
      const z=w/2+u*.08;bar([mid,h*.18,w/2],[mid,h*.18,z+u*.22],u*.17,dark,u*.17,12);tube([[mid,h*.18,z+u*.14],[mid-u*.35,h*.42,z+u*.2],[mid-u*.6,h*.62,z+u*.55]],[u*.08,u*.07,u*.06],dark,{n:7});ball([mid-u*.62,h*.65,z+u*.62],u*.12,dark,{n:10})
      return x-l
    },
    drop:(x,u,look)=>breeches.wedge(x,u,look,true),
    screw(x,u,look){
      const l=u*1.7,b=x-l;crisp([[x+u*.3,u*.9],[x+u*.2,u*1.28],[b+u*.1,u*1.28],[b,u*1.2],[b,u*.8]],look,{n:40});crisp([[b+u*.02,u*.8],[b-u*.06,u*.78],[b-u*.06,u*.52],[b+u*.03,u*.48],[b+u*.03,u*.2],[b-u*.14,u*.18],[b-u*.14,0]],steel,{n:32});crown(b-u*.06,u*.65,8,u*.05,dark,-1)
      // The carrier swings out to the right
      box([b-u*.12,0,u*.72],[u*.18,u*.5,u*1.25],look);bar([b-u*.05,-u*.62,u*1.32],[b-u*.05,u*.62,u*1.32],u*.17,look,u*.17,14);for(const y of [-.42,.42])box([b+u*.12,y*u,u*1.2],[u*.5,u*.2,u*.34],look)
      tube([[b-u*.22,u*.1,u*.15],[b-u*.3,u*.7,-u*.1],[b-u*.34,u*1.35,-u*.3]],[u*.1,u*.08,u*.07],dark,{n:8});ball([b-u*.34,u*1.42,-u*.32],u*.13,dark,{n:10});return b
    },
    nord(x,u,look){
      const l=u*2.3,b=x-l;crisp([[x+u*.3,u*.9],[x+u*.2,u*1.5],[b+u*.12,u*1.5],[b,u*1.4],[b,0]],look,{n:40});crisp([[b,u*1.18],[b-u*.08,u*1.12],[b-u*.08,0]],steel,{n:36});for(let i=0;i<3;i++)ring([b-u*.08,-u*.1,u*.1],u*(.3+i*.26),u*.035,dark,[0,Math.PI/2,0],26)
      bar([b-u*.05,u*.3,u*.4],[b-u*.45,u*.55,u*1.7],u*.12,dark,u*.09,10);bar([b-u*.45,u*.3,u*1.7],[b-u*.45,u*.95,u*1.72],u*.11,wood,u*.11,10);for(const s of [-1,1])box([x-l*.5,u*1.42,s*u*.45],[l*.6,u*.2,u*.24],look);return b
    }
  }
  /** Ammunition lying or standing beside a gun: shells, and rounds in their cases. */
  function shell(cal,l,look=['#4c5152','iron'],lift=0){const r=cal/2;crisp([[lift,0],[lift,r*.84],[lift+l*.1,r],[lift+l*.15,r]],look,{n:18});crisp([[lift+l*.13,r*1.05],[lift+l*.19,r*1.05]],copper,{n:18});turned([[lift+l*.18,r],[lift+l*.58,r],[lift+l*.74,r*.84],[lift+l*.87,r*.52]],look,{n:18});crisp([[lift+l*.87,r*.52],[lift+l*.89,r*.46],[lift+l*.97,r*.2],[lift+l,0]],brass,{n:14})}
  function cased(cal,l,part=.6,look){const r=cal/2;crisp([[0,0],[0,r*1.32],[cal*.05,r*1.32],[cal*.06,r*1.2],[l*part*.84,r*1.14],[l*part*.9,r*1.02],[l*part,r*1.02],[l*part,r*.9]],brass,{n:18});at([l*part-l*(1-part)*.2,0,0],[],()=>shell(cal,l*(1-part)*1.2,look))}
  const stand=(p,draw)=>at(p,[0,0,Math.PI/2],draw)
  function crate([x,y,z],[a,h,c],look=wood){box([x,y+h/2,z],[a,h,c],look);for(const s of [-1,1]){box([x+s*a*.36,y+h/2,z],[.035,h+.012,c+.012],look);ring([x+s*(a/2+.012),y+h*.62,z],.035,.007,rope,[0,Math.PI/2,0],12)}for(const s of [-1,1])box([x+s*a*.2,y+h*.86,z+c/2+.004],[.04,.07,.012],dark)}
  /** A sight that looks all round: a tube with a head that turns and an eyepiece. */
  function panorama([x,y,z],s=1){at([x,y,z],[],()=>{box([0,0,0],[.075,.1,.06],dark);hand([-.02,.0,-.05],.035,'z',{spokes:3,grip:false,s:-1});bar([0,.04,0],[0,.2,0],.024,dark,.022,14);crisp([[.2,.03],[.225,.034],[.24,.034],[.25,.03],[.25,0]],steel,{turn:[0,0,Math.PI/2],n:16});pad([.004,.283,0],[.05,.07,.046],dark,[],.01);box([.031,.288,0],[.004,.034,.03],glass);bar([0,.1,0],[-.085,.115,0],.018,dark,.02,12);bar([-.085,.115,0],[-.1,.117,0],.025,rubber,.027,12)},s)}
  /** A telescope along the barrel. */
  const scope=([x,y,z],l=.42)=>{bar([x,y,z],[x+l,y,z],.024,dark,.03,14);bar([x+l,y,z],[x+l+.002,y,z],.025,glass,.025,14);bar([x-.06,y,z],[x,y,z],.032,rubber,.026,12);for(const f of [.25,.7])box([x+l*f,y-.03,z],[.05,.05,.05],dark)}
  namedAll({breech:Object.keys(breeches).join(' ')},breeches)
  return namedAll({wheel:'wheel',barrel:'barrel',ammo:'shell cased crate',scope:'panorama scope',handwheel:'hand',seat:'seat'},{brick,crisp,sheet,circle,rounded,hex,rivets,crown,girder,hand,chain,seat,wheel,bore,barrel,breeches,shell,cased,stand,crate,panorama,scope})
}
