import {landKit} from './kit.js'
import {gunKit,looks} from './gunKit.js'
import {gunFit} from './gunFit.js'
import {guns} from './guns.js'
import {start} from '../partMarks.js'

// The steel guns of guns.js as they are seen from near in the register. The measures come from there, what only one gun has from gunFit.js, and the parts from gunKit.js.
const {dark,steel,wood,canvas}=looks
const shieldEdge=.034

export function fineGun(id,fine=1){
  const g=guns[id],f=gunFit[id]||{},k=landKit(fine),P=[g.paint,'paint'],kit=gunKit(k,P),{at,frame,loft,box,bar,tube,ball,turned,ring,pad}=k,{crisp,sheet,hex,rivets,crown,girder,hand,chain,seat,wheel,barrel,breeches,panorama,scope}=kit
  const R=(g.wheel||0)/2,half=(g.track||1.5)/2,H=g.high,cal=g.cal,L=g.barrel,T=g.trail,b=-L*g.back,m=b+L,u=cal*(f.u||1),old=g.tyre==='wood',side=f.side||cal*1.5+.06,axle=f.axle||0,sizes=Math.min(1,Math.max(.62,H))
  const ctx={k,kit,P,g,f,R,half,H,cal,L,T,b,m,u,side,sizes}

  start('barrel')
  // Barrel, breech, cradle and the cylinders that take the recoil
  const low={kind:'box',r:.78,w:1.15,front:.62,y:1,...f.low},lr=low.r*cal,top=-low.y*cal,front=b+L*low.front,highs=f.highs||(['above','both'].includes(g.recoil)?[{r:.62,front:.55}]:[])
  function gun(){
    const l=u*{wedge:2.5,drop:2.5,screw:1.7,nord:2.3}[f.breech||'wedge'],x0=b+l
    k.slides(Math.min(cal*8,L*.17),()=>{
      breeches[f.breech||'wedge'](x0,u,P)
      barrel(x0-u*.2,m-x0+u*.2,cal,f.rows||(g.brake?[[0,1.06],[.34,1.02],[.345,.92],[1,.7]]:[[0,1.06],[.36,1.02],[.365,.92],[.94,.74],[.945,.82],[1,.8]]),{brake:f.brake||(g.brake&&'two')})
      f.slide?.(ctx)
    })
    if(low.kind!=='none'){
      const x1=low.back!==undefined?b+L*low.back:b+u*2.7,w=low.w*cal
      if(low.kind==='box'){
        const ringAt=(x,e=1)=>[[x,top,-w],[x,top,w],[x,top-lr*1.25*e,w],[x,top-lr*2*e,w*.6],[x,top-lr*2*e,-w*.6],[x,top-lr*1.25*e,-w]]
        loft([ringAt(x1),ringAt(front)],P)
        for(const s of [-1,1]){box([(x1+front)/2,top+.004,s*(w+cal*.06)],[front-x1,cal*.13,cal*.26],P);rivets([x1+.05,top-lr*.45,s*w],[front-.04,top-lr*.45,s*w],[0,0,s],Math.max(.07,cal*.9),Math.max(.006,cal*.06))}
        // The front plate with the nut of the piston and the filling holes
        loft([ringAt(front,1.04),ringAt(front+cal*.14,1.04)],P);for(const [y,z] of [[.3,.75],[.3,-.75],[1.6,.42],[1.6,-.42]])hex([front+cal*.14,top-lr*y,z*w],[1,0,0],cal*.08,dark)
      }else crisp([[x1,0],[x1,lr*.86],[x1+cal*.1,lr],[front-cal*.5,lr],[front-cal*.5,lr*1.09],[front,lr*1.09],[front+cal*.12,lr*.9],[front+cal*.12,0]],P,{centre:[0,top-lr,0],n:28}),box([(x1+front)/2-cal*.2,top-cal*.1,0],[front-x1-cal*.8,cal*.5,w*1.7],P)
      crisp([[front+cal*.12,lr*.5],[front+cal*.45,lr*.48],[front+cal*.5,lr*.3],[front+cal*.72,lr*.26],[front+cal*.72,0]],dark,{centre:[0,top-lr,0],n:20});hex([front+cal*.12,top-lr*1.62,0],[1,0,0],cal*.12,dark)
    }
    for(const h of highs){
      const r=h.r*cal,x1=b+L*(h.back??.06)+(h.back===undefined?u*1.6:0),x2=b+L*h.front,y=(h.y??1.06)*cal+r,z=(h.z||0)*cal
      crisp([[x1-cal*.12,0],[x1-cal*.12,r*.6],[x1,r*.94],[x1+cal*.1,r],[x2-cal*.4,r],[x2-cal*.4,r*1.1],[x2,r*1.1],[x2+cal*.08,r*.85],[x2+cal*.08,0]],P,{centre:[0,y,z],n:26});crisp([[x2+cal*.08,r*.42],[x2+cal*.34,r*.38],[x2+cal*.34,0]],dark,{centre:[0,y,z],n:14});crown(x2+cal*.08,r*.68,6,cal*.05,dark,1,[y,z])
      for(const q of h.bands||[.22,.8]){const x=x1+(x2-x1)*q;crisp([[x-cal*.22,r*1.02],[x-cal*.22,r*1.12],[x+cal*.22,r*1.12],[x+cal*.22,r*1.02]],P,{centre:[0,y,z],n:26});if(!h.free){crisp([[x-cal*.22,cal*.9],[x-cal*.22,cal*1.14],[x+cal*.22,cal*1.14],[x+cal*.22,cal*.9]],P,{n:30});box([x,(h.y??1.06)*cal*.96,z*.7],[cal*.44,cal*.42,r*1.5],P);for(const s of [-1,1])hex([x,cal*.98,z*.7+s*r*.85],[0,1,0],cal*.09,dark,cal*.16)}}
    }
    start('carriage')
    // Trunnions, and the toothed arc by which the barrel is raised
    const ty=top*.55;bar([0,ty,-side-.055],[0,ty,side+.055],cal*.4+.012,steel,cal*.4+.012,20)
    if(f.arc!==false){const r=Math.min(H-R*.55,H*.46),n=16,a0=f.arc?.[0]??-2.25,a1=f.arc?.[1]??-1.25,teeth=Array.from({length:n*2+1},(_,i)=>{const a=a0+(a1-a0)*i/(n*2),q=r+(i%2?0:.014);return [Math.cos(a)*q,Math.sin(a)*q]});at([0,ty,-side*.45],[],()=>sheet([...teeth,...kit.circle(r-.055,10,0,0,a0,a1).toReversed()],.022,dark));for(const a of [a0,a1])bar([Math.cos(a)*(r-.05),ty+Math.sin(a)*(r-.05),-side*.4],[Math.cos(a)*r*.35,top-lr,-side*.35],.013,P,.013,8)}
    f.cradle?.(ctx)
  }
  at([0,H,0],[0,0,g.tilt],gun)

  if(f.build){f.build(ctx);return k.made(f.scale||1.4)}
  start('wheel')
  // Axle and wheels
  const w={kind:old?'wood':g.tyre==='steel'?'holes':'air',w:old?.066:g.tyre==='steel'?.1:.19*Math.min(1,R/.5),r:R,...g.tyre==='twin'?{twin:true}:{},...f.wheel}
  for(const x of g.axles?[-g.axles,g.axles]:[axle]){
    if(!f.arms)bar([x,R,-half-.04],[x,R,half+.04],.036,steel,.036,16)
    for(const s of [-1,1])wheel([x,R,s*half],s,w)
    if(old){loft([[-half+.13,.045],[-side-.05,.075],[side+.05,.075],[half-.13,.045]].map(([z,q])=>[[x-q,R-q,z],[x+q,R-q,z],[x+q,R+q,z],[x-q,R+q,z]]),P)}
    else if(!f.arms){box([x,R,0],[.16,.17,half*1.05],P);for(const s of [-1,1]){crisp([[-.05,0],[-.05,R*.36],[.03,R*.36],[.03,0]],P,{centre:[x,R,s*(half-w.w*.5-.05)],turn:[0,-s*Math.PI/2,0],n:26});box([x,R,s*half*.62],[.1,.1,.16],P);rivets([x+.08,R+.05,s*half*.45],[x+.08,R+.05,s*.1],[1,0,0],.1,.009)}}
  }
  if(g.axles)for(const s of [-1,1])girder([[g.axles+.22,R+.15,R-.03,s*half*.55],[-g.axles-.22,R+.15,R-.03,s*half*.55]],.09,P)

  start('carriage')
  // Cheeks that hold the trunnions, with ribs and caps
  const ty=top*.55,foot=R+(old?.02:.06),cheek=f.cheek||[[.26,foot],[.13,H+ty-.05],[.09,H+ty+cal*.4+.05],[-.09,H+ty+cal*.4+.05],[-.15,H+ty-.05],[-.4,foot],[-.4,foot-.13],[.26,foot-.13]]
  for(const s of [-1,1]){
    at([0,0,s*side-.015],[],()=>sheet(cheek,.03,P,f.cheek||H-foot<.34?[]:[[[-.18,foot+.05],[.12,foot+.05],[.05,H+ty-.1],[-.09,H+ty-.1]]]))
    const z=s*(side+.015);bar([0,H+ty,z],[0,H+ty,z+s*.035],cal*.4+.045,P,cal*.4+.04,24);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;hex([Math.cos(a)*(cal*.4+.028),H+ty+Math.sin(a)*(cal*.4+.028),z+s*.035],[0,0,s],.007,dark)}
    if(!f.cheek)rivets([-.36,foot-.07,z],[.22,foot-.07,z],[0,0,s],.09,.01)
  }
  box([-.07,foot-.06,0],[.56,.13,side*2],P)
  if(!old)crisp([[0,side*.95],[.05,side*.95],[.05,side*.7],[.1,side*.7]],P,{centre:[-.07,foot-.2,0],turn:[0,0,Math.PI/2],n:28})

  start('trail')
  // Trail
  const t={kind:g.mount==='split'?'split':g.mount==='pole'?'pole':'box',h:.2,t:.05,spread:.32,...f.trail}
  function spade(x,z,wide,{deep=.2,s=0}={}){
    loft([0,.018].map(d=>[[x+.08-d,.2,z-wide*.8],[x+.08-d,.2,z+wide*.8],[x-.1-d,-deep*.22,z+wide],[x-.1-d,-deep*.22,z-wide]]),P);for(const q of [-.6,0,.6])loft([-.008,.008].map(d=>[[x+.1,.19,z+q*wide+d],[x+.3,.19,z+q*wide+d],[x-.06,.0,z+q*wide+d]]),P)
    box([x+.02,.215,z],[.2,.014,wide*1.9],P);rivets([x-.01,.12,z-wide*.7],[x-.01,.12,z+wide*.7],[-1,0,0],wide*.35,.01)
  }
  const lunette=(x,y,z)=>{ring([x-.075,y,z],.05,.017,steel,[Math.PI/2,0,0],22);box([x+.02,y,z],[.12,.05,.06],dark)}
  if(t.kind==='pole'){
    const y1=.17;bar([.0,R-.03,0],[-T,y1,0],.07,P,.058,22);for(const q of [.18,.5,.8]){const x=-T*q,y=R-.03+(y1-R+.03)*q;ring([x,y,0],.069,.01,P,[0,Math.PI/2,0],22)}
    pad([-.22,R-.02,0],[.5,.2,side*2],P,[0,0,.12],.03);spade(-T,0,.2);lunette(-T-.12,.22,0);bar([-T+.32,.26,0],[-T-.42,.66,0],.021,wood,.017,10);for(const s of [-1,1]){tube([[-T*.55,.42,s*.06],[-T*.55,.46,s*.2],[-T*.68,.38,s*.2],[-T*.68,.34,s*.06]],[.01,.01,.01,.01],dark,{n:6});tube([[-T+.22,.2,s*.05],[-T+.2,.3,s*.17],[-T+.02,.3,s*.17],[-T,.2,s*.05]],[.011,.011,.011,.011],dark,{n:6})}
  }else if(t.kind==='box'){
    const z1=t.z||side-.02,z2=t.z2||Math.max(.09,z1*.72),line=t.line||[[.24,R+.1,R-.1],[-.45,R+.12,R+.12-t.h*1.35],[-T*.82,.3+t.h*.35,.3-t.h*.55],[-T,.25,.09]],zAt=x=>z1+(z2-z1)*Math.max(0,(-x-.3)/(T-.3))
    for(const s of [-1,1])girder(line.map(([x,y,q])=>[x,y,q,s*zAt(x)]),t.t*.6,P,{lip:.9,step:T/15})
    const y=x=>{let i=1;while(i<line.length-1&&x<line[i][0])i++;const [a,c]=[line[i-1],line[i]];return a[1]+(c[1]-a[1])*(x-a[0])/(c[0]-a[0])}
    for(const q of [.32,.52,.72,.9])box([-T*q,y(-T*q)-t.h*.32,0],[.05,t.h*.6,zAt(-T*q)*2],P)
    loft([-T*.62,-T*.97].map(x=>[[x,y(x)-.012,-zAt(x)],[x,y(x)-.012,zAt(x)],[x,y(x)-.03,zAt(x)],[x,y(x)-.03,-zAt(x)]]),P)
    loft([-T*.4,-T*.56].map(x=>[[x,y(x)+.03,-zAt(x)*.86],[x,y(x)+.03,zAt(x)*.86],[x,y(x)-.12,zAt(x)*.86],[x,y(x)-.12,-zAt(x)*.86]]),P)
    spade(-T,0,z2*1.5);lunette(-T-.13,.24,0)
    if(old||t.lever){bar([-T+.26,.29,z2*.3],[-T-.34,.74,z2*.3],.021,wood,.017,10);for(const s of [-1,1])tube([[-T+.42,.3,s*z2*1.05],[-T+.4,.34,s*(z2+.11)],[-T+.16,.3,s*(z2+.11)],[-T+.14,.25,s*z2*1.05]],[.011,.011,.011,.011],dark,{n:6})}
    // Rammer in its clips along the trail
    const c=z1+.05;bar([-.5,y(-.5)-.1,c],[-T*.86,y(-T*.86)-.06,c*.9],.014,wood,.014,8);bar([-.42,y(-.42)-.1,c],[-.52,y(-.52)-.1,c],cal*.36,looks.rope,cal*.36,12)
  }else if(t.kind==='split'){
    for(const s of [-1,1]){
      const z=t.z||side*.75+.04,e=z+T*t.spread,p=q=>[-.14-(T-.14)*q,s*(z+(e-z)*q)],y0=t.y??R+.1,y1=t.y1||.25
      if(t.tube){const a=p(0),c=p(.97);bar([a[0],y0-.05,a[1]],[c[0],y1-.04,c[1]],t.tube,P,t.tube*.9,20);for(const q of [.12,.5,.86]){const [x,v]=p(q);ball([x,y0-.05+(y1-y0)*q,v],t.tube*1.22,P,{n:14})}}
      else girder([0,.1,.85,1].map((q,i)=>[p(q)[0],y0+(y1-y0)*q,y0+(y1-y0)*q-t.h*[.9,1,.85,.7][i],p(q)[1]]),t.t*1.7,P,{lip:.5,step:T/13})
      bar([-.14,y0+.05,s*z],[-.14,y0-t.h-.04,s*z],.03,steel,.03,14);pad([-.13,y0-t.h*.5,s*z],[.17,t.h*1.25,.15],P,[],.03)
      const [x,v]=p(1);at([x,0,v],[0,-s*Math.atan2(e-z,T),0],()=>{spade(0,0,t.spade||.17)
        tube([[.42,y1+.0,.05],[.4,y1+.12,.05],[.18,y1+.11,.05],[.16,y1-.01,.05]],[.012,.012,.012,.012],dark,{n:6});tube([[.5,y1-.05,s*.06],[.48,y1-.02,s*.17],[.26,y1-.03,s*.17],[.24,y1-.07,s*.06]],[.011,.011,.011,.011],dark,{n:6})})
      if(s>0)lunette(x-.1,.23,v)
      if(s<0)bar([p(.2)[0],y0+(y1-y0)*.2+.03,p(.2)[1]],[p(.8)[0],y0+(y1-y0)*.8+.03,p(.8)[1]],.013,wood,.013,8)
      else for(const o of [-.02,.02])bar([p(.25)[0],y0+(y1-y0)*.25+.03,p(.25)[1]+o],[p(.72)[0],y0+(y1-y0)*.72+.03,p(.72)[1]+o],.009,dark,.009,6)
      for(const q of [.3,.68]){const [a,c]=p(q);box([a,y0+(y1-y0)*q+.025,c],[.03,.035,.085],dark)}
    }
  }

  start('gunshield')
  // Shield: rows [height, x, half width, half width of the opening], each a bend or a corner. The part between two rows is flat.
  function plates(rows,windows=[],{thick=.008,off=0}={}){
    for(let i=1;i<rows.length;i++){
      const [y,x,w,h=0]=rows[i-1],[Y,X,W,G=0]=rows[i],l=Math.hypot(Y-y,X-x),holes=windows.filter(q=>q[1]>y&&q[1]<Y).map(([z,v,a,c])=>{const e=(v-y)/(Y-y)*l;return [[z-a/2,e-c/2],[z+a/2,e-c/2],[z+a/2,e+c/2],[z-a/2,e+c/2]]})
      frame([x-off,y,0],[0,0,1],[X-x,Y-y,0],()=>{
        const panel=(a,here)=>sheet(a,thick,P,here)
        if(!h&&!G)panel([[-w,0],[w,0],[W,l],[-W,l]],holes)
        else for(const s of [-1,1]){const a=[[s*h,0],[s*w,0],[s*W,l],[s*G,l]];panel(s>0?a:a.toReversed(),holes.filter(q=>q[0][0]*s>0))}
        if(off)return
        for(const s of [-1,1]){const n=Math.max(1,Math.round(l/.13));for(let j=0;j<=n;j++){const q=(j+.3)/(n+.6),e=w+(W-w)*q-shieldEdge,o=h+(G-h)*q+shieldEdge;hex([s*e,q*l,0],[0,0,-1],.0085);if((h||G)&&o<e-.1)hex([s*o,q*l,0],[0,0,-1],.0085)}}
        // A strip of rivets where two plates meet
        if(i>1){const o=Math.max(h,.02);for(const s of [-1,1])for(let z=o+.04;z<w-.03;z+=.11)hex([s*z,.018,0],[0,0,-1],.0085)}
      })
    }
    for(const [z,v,a,c] of off?[]:windows){
      let i=1;while(i<rows.length-1&&v>rows[i][0])i++
      const [A,B]=[rows[i-1],rows[i]],q=(v-A[0])/(B[0]-A[0]),x=A[1]+(B[1]-A[1])*q,tilt=Math.atan2(-(B[1]-A[1]),B[0]-A[0])
      // The shutter stands open above the window
      at([x+.012,v,z],[0,0,tilt],()=>{for(const s of [-1,1])box([0,0,s*(a/2+.012)],[.014,c+.05,.022],P);box([0,-c/2-.012,0],[.014,.022,a+.04],P);at([0,c/2+.005,0],[0,0,1.05],()=>box([.0,c/2,0],[.008,c,a+.03],P));bar([.006,c/2+.004,-a/2-.02],[.006,c/2+.004,a/2+.02],.008,dark,.008,8)})
    }
  }
  if(g.shield||f.shield){
    const [w=1.4,h=.9,y=.5,s=.1]=g.shield||[],o=cal*1.35+.05,x=f.shieldAt??.27,rows=f.shield||[[y,x,w/2,side*.8],[H-o*.4,x-s*.45,w/2,side*.8],[H+o*1.1,x-s*.7,w/2,o],[H+o*1.7,x-s*.8,w/2,0],[y+h-.05,x-s,w/2,0],[y+h,x-s-.02,w/2-.05,0]].filter((r,i,a)=>!i||r[0]>a[i-1][0]+.015)
    plates(rows,f.windows||[[-w*.3,Math.min(H+.2*sizes,y+h-.14),.11,.1]]);if(f.double)plates(rows.map(r=>[r[0],r[1],r[2]-.02,r[3]]),f.windows,{off:f.double})
    if(f.apron)plates(f.apron.map(([a,...r])=>[a,...r]));if(f.apron)for(const s of [-.7,-.25,.25,.7]){const [a,q,z]=f.apron.at(-1);bar([q+.012,a,s*z-.05],[q+.012,a,s*z+.05],.013,dark,.013,8);box([q+.01,a-.04,s*z],[.01,.07,.06],P)}
    const mid=rows[Math.min(2,rows.length-1)],up=rows.at(-2);for(const s of [-1,1]){bar([up[1]-.012,up[0]-.06,s*up[2]*.62],[-.3,foot+.02,s*(side+.02)],.013,P,.013,8);bar([mid[1]-.012,mid[0],s*mid[2]*.75],[-.05,foot+.02,s*(side+.02)],.012,P,.012,8);for(const q of [.45,.88])for(let i=1;i<rows.length;i++){const [A,B]=[rows[i-1],rows[i]],z=s*mid[2]*q;if(Math.abs(z)<A[2]-.02&&Math.abs(z)<B[2]-.02&&Math.abs(z)>Math.max(A[3]||0,B[3]||0)+.02)frame([A[1]-.018,A[0],z],[B[1]-A[1],B[0]-A[0],0],[-1,0,0],()=>box([Math.hypot(B[1]-A[1],B[0]-A[0])/2,.008,0],[Math.hypot(B[1]-A[1],B[0]-A[0]),.022,.03],P))}}
  }

  start('scope')
  // The wheels for laying, the sight, seats
  if(f.laying!==false){
    const z=-side-.13,q=sizes;hand([-.34*q,H-.16*q,z],.095*q+.02,'z',{s:-1,spokes:old?5:4});bar([-.34*q,H-.16*q,z],[-.34*q,H-.16*q,-side*.4],.014,dark,.014,8);pad([-.33*q,H-.16*q,-side-.035],[.13*q,.15*q,.07],P,[],.015)
    hand([-.5*q,H-.34*q,z+.03],.085*q+.015,'x',{spokes:4});bar([-.5*q,H-.34*q,z+.03],[-.16*q,H-.36*q,z+.05],.013,dark,.013,8);pad([-.16*q,H-.36*q,z+.07],[.12*q,.12*q,.1],P,[],.015)
    if(f.right!==false){hand([-.36*q,H-.2*q,side+.13],.09*q+.015,'z',{spokes:4});bar([-.36*q,H-.2*q,side+.13],[-.36*q,H-.2*q,side*.5],.013,dark,.013,8)}
  }
  const sy=H+(f.sightY??.02);if(f.sight==='scope'){bar([-.2,sy-.05,-side-.03],[-.2,H-.12,-side-.03],.016,dark);scope([-.3,sy+.06,-side-.05],.4*sizes+.06)}else if(f.sight!==false){bar([-.14,H-.12,-side-.045],[-.14,sy+.1,-side-.045],.018,dark,.018,10);box([-.12,sy+.02,-side-.03],[.1,.14,.035],P);panorama([-.14,sy+.12,-side-.05],sizes)}
  if(f.seats)for(const s of [].concat(f.seats)){const [x,y,z]=Array.isArray(s)?s:[-.85,R+.2,s*(side+.24)];seat([x,y,z],[x+.16,y-.16,Math.sign(z)*side])}
  start('carriage')
  // Struts that carry the weight of a long barrel, [x, y, X, Y, z, radius]: a housing and a rod
  for(const [x,y,X,Y,z,r] of f.struts||[])for(const s of [-1,1]){const [a,c]=y>Y?[[x,y],[X,Y]]:[[X,Y],[x,y]],p=q=>[a[0]+(c[0]-a[0])*q,a[1]+(c[1]-a[1])*q,s*z];if(s>0)bar([c[0],c[1],-z],[c[0],c[1],z],r*.5,P,r*.5,14);bar(p(0),p(.74),r,P,r,20);for(const q of [.02,.7])bar(p(q),p(q+.05),r*1.12,P,r*1.12,20);bar(p(.74),p(1),r*.6,steel,r*.6,14);for(const q of [0,1])bar([...p(q).slice(0,2),s*z-r],[...p(q).slice(0,2),s*z+r],r*.6,dark,r*.6,12)}

  f.extra?.(ctx)
  start('ammo')
  // Ammunition on the ground behind the right wheel
  if(f.ammo!==false){
    const a={n:4,long:cal*(f.ammo?.cased===false?4.2:7),part:.6,...f.ammo},z=a.z??half+.34+cal,x0=a.x??-T*.3-.2
    if(fine===1)k.stays(()=>{
      if(a.cased===false){for(let i=0;i<a.n;i++)kit.stand([x0-i*cal*1.7,0,z],()=>kit.shell(cal,a.long,a.look));for(let i=0;i<Math.min(3,a.n);i++)kit.stand([x0-i*cal*1.8-cal*.4,0,z+cal*2],()=>a.bags?turned([[0,0],[0,cal*.42],[cal*.12,cal*.46],[cal*1.7,cal*.46],[cal*1.8,cal*.4],[cal*1.8,0]],canvas,{n:16}):crisp([[0,0],[0,cal*.66],[cal*.08,cal*.66],[cal*.1,cal*.58],[cal*1.6,cal*.55],[cal*1.6,cal*.5],[cal*.3,cal*.5],[cal*.3,0]],looks.brass,{n:20}))}
      else{const w=Math.max(.2,cal*1.6*a.n),h=cal*1.5;kit.crate([x0,0,z],[a.long*1.12,h,w]);for(let i=0;i<a.n;i++)at([x0-a.long/2,h+cal*.62,z+(i-(a.n-1)/2)*cal*1.42],[],()=>kit.cased(cal,a.long,a.part,a.look))}
    })
  }
  return k.made(1.4)
}
