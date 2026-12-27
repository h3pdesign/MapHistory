import {row,mirror} from './tanks.js'

// The tanks of the First World War. Their plates are bent little and held by many rivets, so these have helpers of their own for straps, seams and flaps. Drawn as in tanks.js.
export const khaki='#6d6547',french=['#8a8353','#566444','#7a5638'],up=[0,0,Math.PI/2]

/** The kit of tankKit.js with the parts of early tanks. */
export function early(k){
  const {P,dark,steel,iron,at,box,bar,loft,stud,turned}=k
  /** A soft closed line through some points. */
  const curve=(points,n=4)=>points.flatMap((b,i)=>{const [a,c,d]=[-1,1,2].map(q=>points[(i+q+points.length)%points.length]);return Array.from({length:n},(_,j)=>{const t=j/n;return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t))})})
  const out=side=>[0,-side*Math.PI/2,0]
  /** Rivets along a line of places, evenly far apart, that look out to a direction given by the turn of stud(). */
  function studs(line,turn,{gap=.13,r=.016}={}){
    let past=gap/2
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],l=Math.hypot(...a.map((q,j)=>q-b[j]))
      for(;past<l;past+=gap)stud(a.map((q,j)=>q+(b[j]-q)*past/l),r,P,turn)
      past-=l
    }
  }
  /** A flat side of a track frame: its outline, the place and half the width, with rivets inside the edge of the outer face. */
  function slab(outline,z,wide,{gap=.15,inset=.94,both=true}={}){
    const mid=[0,1].map(i=>outline.reduce((s,p)=>s+p[i],0)/outline.length),low=Math.min(...outline.map(p=>p[1]))
    for(const s of both?mirror:[1]){
      loft([-1,1].map(q=>outline.map(([x,y])=>[x,y,s*z+q*wide])),P)
      const line=outline.concat([outline[0]]).map(([x,y])=>[mid[0]+(x-mid[0])*(1-(1-inset)*.45),mid[1]+(y-mid[1])*(inset-.03),s*(z+wide)])
      studs(line.map(p=>[p[0],Math.max(p[1],low+.08),p[2]]),out(s),{gap})
    }
  }
  /** A strap over the joint of two plates on a side, rivets on both edges. */
  function strap([x0,y0],[x1,y1],z,sides=mirror){
    const l=Math.hypot(x1-x0,y1-y0),t=Math.atan2(y1-y0,x1-x0),d=[-Math.sin(t)*.028,Math.cos(t)*.028]
    for(const s of sides){box([(x0+x1)/2,(y0+y1)/2,s*z],[l,.09,.016],P,[0,0,t]);for(const e of mirror)studs([[x0+d[0]*e,y0+d[1]*e,s*(z+.008)],[x1+d[0]*e,y1+d[1]*e,s*(z+.008)]],out(s),{gap:.12,r:.013})}
  }
  /** A hull from cross sections: [x,[[height, half width], from the floor to the roof]]. Rivets run along every edge. */
  function shell(sections,{gap=.14,rivets=true}={}){
    loft(sections.map(([x,half])=>[...half.map(([y,z])=>[x,y,z]),...half.toReversed().map(([y,z])=>[x,y,-z])]),P)
    if(!rivets)return
    const m=sections[0][1].length
    for(let i=1;i<sections.length;i++)for(let j=0;j<m;j++)for(const s of mirror){
      const [[xa,ha],[xb,hb]]=[sections[i-1],sections[i]],from=j?0:.05,off=j===m-1?-.05:.05
      if(Math.hypot(xb-xa)<.15)continue
      const roof=j===m-1,shift=(h)=>roof?[h[j][0],h[j][1]-.05]:[h[j][0]+Math.abs(off)*(j&&h[j-1][1]===h[j][1]?-1:1),h[j][1]]
      const [a,b]=[shift(ha),shift(hb)]
      if(a[1]>.06&&b[1]>.06)studs([[xa,a[0]+from*0,s*(a[1]+.002)],[xb,b[0],s*(b[1]+.002)]],roof?up:out(s),{gap})
    }
  }
  /** Turns the x axis outwards to a face: 'x' ahead, 'back', or 1 and -1 for the sides. */
  const face=f=>f==='x'?[0,0,0]:f==='back'?[0,Math.PI,0]:f==='top'?up:out(f)
  /** An armoured flap over a slit, on its hinge. */
  function flap(place,[w,h],f='x',tilt=0){at(place,face(f),()=>at([0,0,0],[0,0,tilt],()=>{box([.012,0,0],[.024,h,w],P);box([.026,0,0],[.006,.022,w*.6],dark);bar([.02,h/2,-w*.42],[.02,h/2,w*.42],.016,steel,.016,8);for(const s of mirror)stud([.024,-h*.3,s*w*.38],.014)}))}
  /** A door with its frame, hinges and handle. */
  function door(place,[w,h],f=1,tilt=0){at(place,face(f),()=>at([0,0,0],[0,0,tilt],()=>{box([.008,0,0],[.016,h+.07,w+.07],P);box([.02,0,0],[.022,h,w],P);for(const e of mirror){bar([.034,e*h*.32-.05,-w/2],[.034,e*h*.32+.05,-w/2],.018,steel,.018,8);box([.034,e*h*.32,-w*.3],[.01,.035,w*.36],P);for(const q of [-.36,.36])stud([.03,e*h*.43,w*q],.013)}bar([.05,-.05,w*.36],[.05,.05,w*.36],.011,iron,.011,6);box([.032,h*.2,.02],[.004,.018,w*.35],dark)}))}
  /** Louvres in a frame. */
  function louvre(place,[w,h],f='x',n=6,tilt=0){at(place,face(f),()=>at([0,0,0],[0,0,tilt],()=>{box([.004,0,0],[.008,h,w],dark);for(const s of mirror){box([.014,s*h/2,0],[.03,.03,w+.04],P);box([.014,0,s*w/2],[.03,h,.03],P)}for(let i=0;i<n;i++)box([.018,h*((i+.5)/n-.5),0],[.012,h/n*.75,w],P,[0,0,.7])}))}
  /** A machine gun in its ball. jacket: the thick coat of water or air round the barrel. */
  function ballGun(p,f='x',{r=.12,long=.5,jacket=.035,yaw=0,tilt=0}={}){at(p,face(f),()=>at([0,0,0],[0,yaw,tilt],()=>{k.mount([0,0,0],r);if(jacket){bar([r*.5,0,0],[r*.5+long*.7,0,0],jacket,iron,jacket,14);bar([r*.5+long*.7,0,0],[r*.5+long,0,0],.012,iron)}k.muzzle([r*.5+long,0,0],.008,'mg')}))}
  /** A gun with a stepped barrel out of an upright drum, as in the sponsons. */
  function drumGun([x,y,z],r,high,{long=1.3,bore=.0285,yaw=0,s=1}={}){
    turned([[-high/2,0],[-high/2,r],[high/2,r],[high/2,0]],P,{centre:[x,y,z],turn:up,n:36})
    for(const e of mirror){turned([[0,r],[0,r+.018],[.05,r+.018],[.05,r]],P,{centre:[x,y+e*(high/2-.03)-.025,z],turn:up,n:36});for(let i=0;i<14;i++){const a=-1.5+i/13*3;stud([x+Math.cos(a)*(r+.018),y+e*(high/2-.03),z+Math.sin(a)*(r+.018)],.013,P,[0,-a,0])}}
    at([x,y,z],[0,-s*yaw,0],()=>{box([r-.02,0,0],[.09,high*.78,.26],P);box([r+.028,.0,.0],[.01,high*.6,.13],dark);k.gun([r,0,0],long,bore*1.55,{look:iron,tilt:0,collar:.42,taper:.85});box([r+.03,.17,s*.09],[.012,.05,.03],dark)})
  }
  /** Bent rails to climb out of a trench, or towing hooks. */
  const hook=(x,y,z,turn=0)=>at([x,y,z],[0,turn,0],()=>{box([.03,0,0],[.07,.14,.09],P);k.ring([.1,-.01,0],.06,.018,steel,[0,0,0],16)})
  /** A coil spring that stands. */
  const spring=(x,y0,y1,z,r=.06,n=6)=>k.tube(Array.from({length:n*6+1},(_,i)=>[x+Math.cos(i/3*Math.PI)*r,y0+(y1-y0)*i/(n*6),z+Math.sin(i/3*Math.PI)*r]),Array(n*6+1).fill(r*.22),steel,{n:5,steps:1})
  return {...k,curve,studs,slab,strap,shell,flap,door,louvre,ballGun,drumGun,hook,spring}
}

// The track of the British heavy tanks: flat below, high in front, falling to the driving wheel behind.
export const lozenge=(more=0)=>[[-3.05-more/2,.1],[-1.3-more/2,.06],[1.0+more/2,.06],[2.15+more/2,.2],[3.05+more/2,.74],[3.72+more/2,1.42],[3.98+more/2,1.9],[3.8+more/2,2.24],[3.35+more/2,2.37],[1.9+more/2,2.34],[0,2.16],[-2.0-more/2,1.82],[-3.3-more/2,1.5],[-3.86-more/2,1.12],[-3.95-more/2,.74],[-3.66-more/2,.34]]
/** The heads of the bolts that hold the rollers, along the lower edge of a track frame, and the cover of the driving wheel. */
export function frameBolts(k,line,x0,x1,n,face,drive){
  const {stud,steel,P}=k,below=x=>{const i=Math.max(1,line.findIndex((p,j)=>j&&p[0]>=x)),[a,b]=[line[i-1],line[i]];return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1)}
  for(const s of mirror){
    for(const x of row(x0,x1,n))stud([x,below(x)+.17,s*face],.032,steel,[0,-s*Math.PI/2,0])
    if(!drive)continue
    const [dx,dy,r]=drive;k.turned([[0,r],[.035,r],[.05,r-.03],[.05,r*.36],[.1,r*.33],[.1,0]],P,{centre:[dx,dy,s*face],turn:[0,-s*Math.PI/2,0],n:28});for(let i=0;i<12;i++){const a=i/6*Math.PI;stud([dx+Math.cos(a)*r*.8,dy+Math.sin(a)*r*.8,s*(face+.045)],.018,steel,[0,-s*Math.PI/2,0])}
  }
}
/** The heavy tanks from Mother to the Mark V**. mark: 1, 4 or 5. more: metres added to the length. */
export function rhomboid(base,{mark,female,more=0}){
  const k=early(base),{box,bar,P,iron,dark,steel,tower,at,studs,strap,flap,door,louvre,ballGun,drumGun,stud}=k,line=k.curve(lozenge(more)),h=more/2,wide=mark===5?.6:.52,z=1.3+(wide-.52)/2,face=z+.235
  k.track(line,z,wide,{link:.2,thick:.03,spud:.04})
  k.slab(line.map(([x,y])=>[x*.988,1.2+(y-1.2)*.962]),z,.235,{gap:.17})
  // Bolts of the rollers, the straps of the plates, the slot that tightens the track and the case of the driving wheel
  frameBolts(k,line,-2.9-h,2.6+h,Math.round(22+more*4),face,[-3.3-h,.95,.36])
  for(const s of mirror){
    at([3.42+h,1.8,s*face],[0,0,.18],()=>{box([0,0,0],[.62,.13,.02],P);box([0,0,s*.008],[.52,.06,.02],dark);k.turned([[0,.11],[.05,.1],[.06,.05],[.1,.05],[.1,0]],steel,{centre:[.1,0,0],turn:[0,-s*Math.PI/2,0],n:6})})
  }
  strap([-2.45-h,.3],[-2.45-h,1.66],face+.004);strap([1.62+h,.28],[1.62+h,2.2],face+.004);strap([2.75+h,.75],[2.75+h,2.25],face+.004);if(more)strap([-1.55-h,.25],[-1.55-h,1.8],face+.004)
  // The hull between the tracks
  const w=z-.27,rear=-3.25-h,nose=2.75+h
  k.body([[rear,.72],[rear+.35,.45],[nose-.75,.45],[nose+.1,1.02],[nose+.08,1.5],[nose-.38,1.98],[.9,2.04],[-1.6-h,1.82],[rear,1.5]],w)
  studs([[nose+.1,1.48,-w+.06],[nose+.1,1.48,w-.06]],[0,0,0],{gap:.13});studs([[nose+.1,1.08,-w+.06],[nose+.1,1.08,w-.06]],[0,0,0],{gap:.13})
  // The raised cab with its shutters
  const c=mark===1?.68:.6,x1=nose-.28,x0=x1-1.12
  k.body([[x0,1.9],[x1,1.86],[x1-.03,2.4],[x1-.14,2.49],[x0+.08,2.49],[x0,2.4]],c);for(const s of mirror){flap([x1-.015,2.2,s*c*.52],[c*.72,.27],'x');flap([x1-.45,2.24,s*c],[.3,.2],s)}
  studs([[x1-.01,1.98,-c+.05],[x1-.01,1.98,c-.05]],[0,0,0]);for(const s of mirror)studs([[x0+.08,1.99,s*c],[x1-.08,1.96,s*c]],[0,-s*Math.PI/2,0]);ballGun([x1-.01,2.02,0],'x',{r:.075,long:.42,jacket:mark===1?0:.032})
  k.hatch(x0+.5,2.49,0,.2,.04)
  // The sponsons
  for(const s of mirror){
    if(!female){
      const zs=face+.62;tower([[.92+h,.02],[.8+h,.52],[-.62,.6],[-1.28,.05]],.72,1.66,P,{top:1,z:s*face});drumGun([.66+h,1.19,s*(face+.24)],.4,.86,{long:mark===1?1.95:1.05,yaw:.1,s})
      strap([-.1,.74],[-.1,1.64],face+.575,[s]);flap([-.38,1.36,s*(face+.578)],[.26,.17],s);at([-.98,1.24,s*(face+.33)],[0,s*.72,0],()=>ballGun([0,0,0],s,{r:.09,long:.42,jacket:.04}));box([-.35,1.68,s*(face+.3)],[.5,.03,.4],P);studs([[-.6,1.67,s*(zs-.08)],[.5+h,1.67,s*(zs-.1)]],up)
    }else{
      const low=mark===1?.75:1.02,o=mark===1?.5:.33;tower([[.98,.02],[.72,o],[-.72,o],[-1.02,.02]],low,1.7,P,{top:1,z:s*face})
      strap([0,low+.03],[0,1.68],face+o+.004,[s]);for(const e of mirror){at([e*.86,1.38,s*(face+o*.52)],[0,e*s*(e<0?-1:-1)*.0,0],()=>ballGun([0,0,0],e>0?'x':'back',{r:.1,long:.5,jacket:mark===1?.06:.045,yaw:s*(e>0?-.5:.5)}));flap([e*.38,1.42,s*(face+o)],[.24,.16],s)}
      if(low>1)for(const e of mirror)door([e*.33,.76,s*face],[.56,.42],s)
    }
  }
  k.hook(nose+.12,.86,.62);k.hook(nose+.12,.86,-.62)
  if(mark===1){
    // Boxes over the exhausts, and the wheels behind that helped to steer
    for(const x of [-.9,-.35,.2]){box([x,2.02+x*.06,0],[.18,.1,.42],P);box([x,2.09+x*.06,0],[.26,.02,.5],P)}
    louvre([rear-.005,1.1,0],[1.1,.5],'back',7);louvre([-2.4,1.68,0],[1.2,.6],'top',7)
    for(const s of mirror){k.wheel(-5.2,.68,s*.62,.68,.1,'bare');bar([-5.2,.68,s*.5],[-3.2,.82,s*.42],.05,P);bar([-4.3,1.12,s*.34],[-3.25,1.25,s*.34],.03,iron);k.spring(-4.1,.82,1.2,s*.34,.05,5);box([-5.2,.68,s*.62],[.16,.16,.24],steel)}
    bar([-5.2,.68,-.72],[-5.2,.68,.72],.045,steel);box([-4.25,.78,0],[.12,.14,1.0],P)
  }else{
    // Exhaust with its silencer, fuel tank between the horns, and rails for the beam that freed the tank from mud
    k.turned([[-.45,0],[-.45,.1],[-.42,.13],[.42,.13],[.45,.1],[.45,0]],k.rust,{centre:[-.35,2.2,mark===5?.45:0],n:20});bar([-.8,2.17,mark===5?.45:0],[rear+.15,1.72,mark===5?.45:.0],.045,k.rust);if(mark!==5)bar([.1,2.2,0],[.35,2.02,0],.045,k.rust)
    k.body([[rear-.42,.72],[rear,.72],[rear,1.4],[rear-.36,1.4],[rear-.42,1.32]],.78);studs([[rear-.424,1.24,-.72],[rear-.424,1.24,.72]],[0,Math.PI,0]);studs([[rear-.424,.8,-.72],[rear-.424,.8,.72]],[0,Math.PI,0]);k.turned([[0,.07],[.04,.07],[.05,0]],steel,{centre:[rear-.2,1.4,.4],turn:up,n:12})
    for(const s of mirror){
      const rail=[[nose+.95,2.46],[nose+.2,2.78],[x0-.1,2.78],[x0-.75,2.42],[-1.9-h,2.08],[rear-.4,1.66]].map(([x,y])=>[x,y,s*(w-.02)])
      for(let i=1;i<rail.length;i++)box(rail[i].map((q,j)=>(q+rail[i-1][j])/2),[Math.hypot(rail[i][0]-rail[i-1][0],rail[i][1]-rail[i-1][1])+.02,.07,.045],P,[0,0,Math.atan2(rail[i][1]-rail[i-1][1],rail[i][0]-rail[i-1][0])])
      for(const p of rail.slice(1,-1))bar([p[0],p[1]-.5,p[2]],[p[0],p[1],p[2]],.022,P,.022,8)
    }
    const bx=-1.55-h,by=2.29;at([bx,by,0],[0,0,.16],()=>{box([0,0,0],[.34,.24,2*z+.5],k.wood);for(const s of mirror){for(const e of [.98,z+.12])box([0,0,s*e],[.37,.27,.07],iron);box([0,-.125,s*.5],[.36,.02,.8],steel);k.tube([[.19,0,s*(z+.12)],[.3,-.16,s*(z+.08)],[.42,-.24,s*z]],[.022,.022,.022],steel,{n:6})}})
    if(mark===5){
      k.body([[-1.75-h,1.75],[-.95-h,1.85],[-.98-h,2.32],[-1.06-h,2.38],[-1.64-h,2.36],[-1.75-h,2.28]],.52);for(const s of mirror)flap([-1.35-h,2.2,s*.52],[.34,.18],s);flap([-1.755-h,2.12,0],[.5,.2],'back');ballGun([rear-.0,1.52,0],'back',{r:.07,long:.4})
      for(const s of mirror)louvre([-1.7-h,1.22,s*(face+.004)],[.72,.62],s,8)
    }else louvre([-2.45,1.73,0],[1.1,.5],'top',6)
  }
}
/** Bogies with many small rollers under a girder, for the tanks on Holt tracks. */
export function holt(k,{z,wide,front,rear,rollers,r,y,girder,link=.17}){
  const {box,P,wheel,bar,steel}=k,circle=([x,cy,q])=>Array.from({length:30},(_,i)=>[x+Math.cos(i/15*Math.PI)*(q+.03),cy+Math.sin(i/15*Math.PI)*(q+.03)])
  k.track(k.hull([...circle(front),...circle(rear),...rollers.flatMap(x=>circle([x,y,r]))]),z,wide,{link,thick:.032,spud:.035})
  for(const s of mirror){
    wheel(front[0],front[1],s*z,front[2],wide*.5,'bare');wheel(rear[0],rear[1],s*z,rear[2],wide*.5,'sprocket')
    for(const x of rollers){k.turned([[-wide*.42,0],[-wide*.42,r*1.18],[-wide*.32,r*1.18],[-wide*.3,r],[wide*.3,r],[wide*.32,r*1.18],[wide*.42,r*1.18],[wide*.42,0]],steel,{centre:[x,y,s*z],turn:[0,-s*Math.PI/2,0],n:18});bar([x,y,s*(z+wide*.42)],[x,y,s*(z+wide*.5)],.035,steel,.035,8)}
    for(const [a,b] of girder){box([(a+b)/2,y+r*.95,s*(z+wide*.45)],[b-a,r*1.35,.03],P);for(const e of [a+.06,(a+b)/2,b-.06])k.stud([e,y+r*1.25,s*(z+wide*.45+.015)],.018,steel,[0,-s*Math.PI/2,0]);for(const q of [.28,.72])k.spring(a+(b-a)*q,y+r*1.5,y+r*1.5+.24,s*(z+wide*.2),.05,4)}
  }
}

export const earlyTanks={
  mark1:{joint:'rivet',tread:'plate',paint:['#7f7a58','#55603f','#6b5238','#8f8a6c'],draw:k=>rhomboid(k,{mark:1})},
  mark4:{joint:'rivet',tread:'plate',paint:khaki,draw:k=>rhomboid(k,{mark:4})},
  'mark4-female':{joint:'rivet',tread:'plate',paint:khaki,draw:k=>rhomboid(k,{mark:4,female:true})},
  mark5:{joint:'rivet',tread:'plate',paint:khaki,draw:k=>rhomboid(k,{mark:5})},
  whippet:{joint:'rivet',tread:'plate',paint:khaki,draw(base){
    const k=early(base),{box,bar,P,dark,iron,steel,tower,studs,strap,flap,door,louvre,ballGun}=k,line=k.curve([[-2.72,.14],[-1.5,.06],[1.2,.06],[2.25,.2],[2.86,.6],[3.03,.95],[2.86,1.22],[2.35,1.33],[.8,1.36],[-1.0,1.24],[-2.3,1.06],[-2.9,.82],[-3.0,.48]])
    k.track(line,1.04,.52,{link:.18,thick:.03,spud:.035});k.slab(line.map(([x,y])=>[x*.985,.72+(y-.72)*.93]),1.04,.215,{gap:.15})
    // Four chutes in each side let the mud fall from the upper run of the track
    for(const s of mirror){
      for(const x of [-1.72,-.72,.28,1.28]){const n=(q)=>[[x-.34,.98+q*.0],[x+.36,1.04],[x+.24,.62],[x-.2,.56]];k.loft([1.2,1.262].map(z=>n(0).map(([a,b])=>[a,b,s*z])),dark);for(const [a,b] of [[[x-.36,.99],[x+.38,1.05]],[[x+.38,1.05],[x+.25,.6]],[[x+.25,.6],[x-.21,.54]],[[x-.21,.54],[x-.36,.99]]])bar([...a,s*1.262],[...b,s*1.262],.018,P,.018,6);box([x+.02,.72,s*1.25],[.52,.03,.12],P,[s*.9,0,.08])}
      for(const x of row(-2.5,2.3,20))k.stud([x,.27+(x>1.6?(x-1.6)*.22:0),s*1.256],.026,steel,[0,-s*Math.PI/2,0])
      k.turned([[0,.2],[.03,.2],[.04,.17],[.04,.07],[.09,.07],[.09,0]],P,{centre:[-2.55,.6,s*1.255],turn:[0,-s*Math.PI/2,0],n:22})
    }
    // The long bonnet over the two engines, the tank for fuel right in front
    k.shell([[2.62,[[.62,.72],[1.3,.72],[1.52,.56]]],[1.6,[[.5,.78],[1.42,.78],[1.66,.58]]],[-.35,[[.5,.78],[1.5,.78],[1.76,.6]]],[-2.35,[[.5,.78],[1.2,.78],[1.3,.7]]],[-2.75,[[.75,.7],[1.05,.7],[1.12,.6]]]])
    box([2.78,.95,0],[.34,.52,1.42],P);box([2.96,.95,0],[.02,.5,1.38],P);studs([[2.97,1.14,-.62],[2.97,1.14,.62]],[0,0,0]);studs([[2.97,.76,-.62],[2.97,.76,.62]],[0,0,0])
    louvre([2.14,1.6,0],[1.0,.5],'top',6,-.137);for(const s of mirror){louvre([.5,1.62,s*.685],[.9,.17],s,4);k.exhaust(.65,1.56,s*.92,1.5,.075);bar([-.1,1.56,s*.92],[-2.5,1.42,s*.98],.035,k.rust);box([1.35,1.68,s*.3],[.7,.025,.46],P,[0,0,-.07])}
    // The fixed cab at the back
    const cab=[[-.18,.38],[-.42,.86],[-1.95,.86],[-2.3,.5]];tower(cab,1.22,2.46,P,{top:.99});tower(cab.map(([x,z])=>[x,z*.99]),2.46,2.72,P,{top:.86})
    flap([-.19,2.18,.24],[.34,.22]);ballGun([-.2,1.95,-.2],'x',{r:.14,long:.55});for(const s of mirror){ballGun([-1.2,1.98,s*.855],s,{r:.14,long:.55});flap([-1.72,2.2,s*.857],[.26,.15],s);strap([-.72,1.3],[-.72,2.42],.86,[s])}ballGun([-2.29,2.02,-.27],'back',{r:.14,long:.5});k.hatch(-1.25,2.72,0,.28);door([-2.31,1.75,.2],[.4,.8],'back')
    for(const s of mirror)k.hook(2.98,.78,s*.5);k.equip({tow:[[-2.75,.85,.45]],bins:[[-2.55,1.36,0,.38,.3,1.1]]})
  }},
  schneider:{joint:'rivet',tread:'plate',paint:french,draw(base){
    const k=early(base),{box,bar,P,dark,iron,steel,strap,flap,door,louvre,ballGun,studs}=k
    holt(k,{z:.8,wide:.36,front:[1.78,.6,.32],rear:[-1.9,.62,.32],rollers:row(-1.4,1.28,7),r:.11,y:.19,girder:[[-1.55,-.15],[.05,1.45]]})
    k.shell([[3.02,[[1.02,.07],[1.32,.07],[1.42,.05]]],[2.15,[[.72,.98],[1.62,1.0],[1.88,.72]]],[1.7,[[.62,1.02],[1.68,1.02],[1.94,.74]]],[-2.2,[[.72,1.02],[1.68,1.02],[1.94,.74]]],[-2.72,[[1.0,.96],[1.58,.96],[1.76,.7]]]])
    k.body([[-1.75,.5],[1.75,.5],[1.75,.9],[-1.75,.9]],.56)
    // Air and light come in under a raised roof
    k.body([[-1.9,1.92],[1.35,1.92],[1.35,2.2],[1.25,2.28],[-1.8,2.28],[-1.9,2.2]],.36);for(const s of mirror){for(const x of [-1.25,-.28,.7])louvre([x,2.08,s*.36],[.8,.17],s,3);studs([[-1.8,1.945,s*.44],[1.3,1.945,s*.44]],up)}
    // The beam that pressed down the wire, held by plates on the prow
    box([3.2,1.2,0],[.72,.07,.22],P,[0,0,.1]);box([3.2,1.2,0],[.72,.26,.03],P,[0,0,.1]);box([3.18,1.33,0],[.68,.03,.2],P,[0,0,.1]);for(const s of mirror){box([2.85,1.18,s*.14],[.46,.34,.02],P,[0,-s*.5,0]);strap([.55,.78],[.55,1.66],1.022,[s]);strap([-1.1,.78],[-1.1,1.66],1.022,[s])}
    // The short 75 mm gun in its drum at the right front corner
    k.turned([[0,0],[0,.36],[.78,.36],[.84,.3],[.84,0]],P,{centre:[1.72,.86,.92],turn:up,n:30});k.at([1.72,1.3,.92],[0,-.16,0],()=>{k.shield([.34,0,0],[.16,.36,.36]);k.gun([.4,0,0],.72,.06,{look:iron,tilt:0,collar:.5});box([.36,.24,.0],[.05,.05,.2],dark)});box([1.35,1.3,1.03],[.5,.72,.05],P)
    for(const s of mirror){k.ball([-.42,1.32,s*1.0],[.27,.27,.2],P,{n:22});for(let i=0;i<12;i++){const a=i/6*Math.PI;k.stud([-.42+Math.cos(a)*.31,1.32+Math.sin(a)*.31,s*1.022],.015,P,[0,-s*Math.PI/2,0])}k.at([-.42,1.32,s*1.18],[0,-s*Math.PI/2,0],()=>{bar([-.02,0,0],[.16,0,0],.05,iron);for(let i=0;i<5;i++)k.turned([[0,.018],[0,.036],[.014,.036],[.014,.018]],iron,{centre:[.18+i*.03,0,0],n:12});bar([.16,0,0],[.62,0,0],.018,iron);k.muzzle([.62,0,0],.008,'mg')})}
    flap([2.35,1.64,-.42],[.4,.2],'x',.58);flap([1.35,1.45,-1.02],[.3,.18],-1);door([-2.68,1.28,.0],[.95,.55],'back')
    for(const s of mirror){k.tube([[-2.55,.85,s*.62],[-2.95,.8,s*.62],[-3.18,.55,s*.62],[-3.28,.38,s*.62]],[.045,.045,.045,.04],P,{n:8});box([-2.86,1.24,s*.76],[.3,.5,.36],P);k.hook(2.34,.95,s*.75)}
    k.equip({tools:[[-1.75,1.4,1.05],[.25,1.35,-1.05]],cable:[[[-2.1,.98,-1.04],[-1.2,.9,-1.06],[.2,.9,-1.06],[1.4,1.02,-1.04]]],hatches:[[-.9,2.29,0,.55,.5]]})
  }},
  stchamond:{joint:'rivet',tread:'plate',paint:french,draw(base){
    const k=early(base),{box,bar,P,iron,dark,strap,flap,door,louvre,ballGun}=k
    holt(k,{z:.9,wide:.5,front:[1.95,.58,.34],rear:[-2.0,.62,.34],rollers:row(-1.5,1.42,8),r:.12,y:.2,link:.18,girder:[[-1.68,-.72],[-.52,.44],[.64,1.62]]})
    k.body([[-2.1,.55],[2.0,.55],[2.0,1.0],[-2.1,1.0]],.6);for(const s of mirror)box([0,.86,s*.62],[3.9,.16,.1],P)
    // The long body hangs over the tracks at both ends; its corners are cut
    k.shell([[4.12,[[1.3,.5],[1.72,.5],[1.8,.42]]],[3.25,[[1.02,1.2],[1.72,1.2],[2.02,.72]]],[2.5,[[.92,1.28],[1.72,1.28],[2.12,.74]]],[-2.75,[[.92,1.28],[1.72,1.28],[2.12,.74]]],[-3.55,[[1.12,.72],[1.68,.72],[1.92,.52]]]])
    for(const s of mirror){for(const x of [-1.95,-.55,.85,2.1])strap([x,.95],[x,1.7],1.282,[s]);k.studs([[-2.7,1.98,s*.94],[2.45,1.98,s*.94]],[0,0,Math.PI/2-s*0],{gap:.2})}
    // The field gun of 75 mm in the bow, with its cradle
    k.shield([4.12,1.52,0],[.24,.42,.52]);box([4.35,1.42,0],[.5,.13,.2],P);k.gun([4.18,1.55,0],1.12,.062,{look:iron,tilt:0,collar:.35,taper:.9})
    ballGun([3.66,1.45,.78],'x',{r:.1,long:.5,yaw:-.62});for(const s of mirror)ballGun([.15,1.42,s*1.28],s,{r:.12,long:.5});ballGun([-3.55,1.42,0],'back',{r:.11,long:.45})
    // Lookouts of the driver and the commander
    box([2.35,2.22,-.42],[.55,.34,.5],P);flap([2.63,2.26,-.42],[.36,.16]);flap([2.35,2.26,-.67],[.34,.16],-1);k.cupola(2.2,2.1,.42,.25,.24);k.hatch(-.6,2.12,.0,.3);k.hatch(-1.8,2.12,.0,.3);louvre([.65,2.13,0],[.9,.8],'top',7)
    for(const s of mirror){door([-2.25,1.32,s*1.282],[.6,.72],s);flap([1.45,1.5,s*1.282],[.3,.16],s);k.hook(3.9,1.18,s*.3);k.hook(-3.45,1.2,s*.4,Math.PI)}flap([3.72,1.72,-.72],[.32,.17],'x',.3);k.exhaust(-1.0,2.2,.52,1.3,.07)
    k.equip({cable:[[[-2.6,1.6,1.3],[-1.2,1.08,1.31],[.6,1.08,1.31],[2.2,1.55,1.3]]]})
  }},
  ft:{joint:'rivet',tread:'plate',paint:french,draw(base){
    const k=early(base),{body,box,bar,wheel,P,iron,dark,steel,tower,gun,wood,flap,door,louvre,studs,hull}=k
    const circle=(x,y,r)=>Array.from({length:40},(_,i)=>[x+Math.cos(i/20*Math.PI)*r,y+Math.sin(i/20*Math.PI)*r]),line=hull([...circle(1.4,.9,.57),...circle(-1.66,.66,.37),[-1.25,.045],[.7,.045],[.55,1.43],[-.4,1.34]])
    k.track(line,.72,.34,{link:.17,thick:.032,spud:.034})
    for(const s of mirror){
      // The big front wheel of wood with an iron rim, the toothed wheel behind
      k.at([1.4,.9,s*.72],[0,s>0?-Math.PI/2:Math.PI/2,0],()=>{k.turned([[-.1,.44],[-.1,.54],[-.05,.55],[-.04,.5],[.04,.5],[.05,.55],[.1,.54],[.1,.44]],steel,{n:40});k.turned([[-.055,.12],[-.055,.45],[.055,.45],[.055,.12]],wood,{n:40});k.turned([[-.1,0],[-.1,.15],[.09,.15],[.12,.1],[.13,0]],P,{n:20});for(let i=0;i<10;i++){const a=i/5*Math.PI;k.at([.058,Math.sin(a)*.3,Math.cos(a)*.3],[Math.PI/2-a,0,0],()=>box([0,0,0],[.012,.32,.05],P));k.stud([.056,Math.sin(a+.3)*.4,Math.cos(a+.3)*.4],.014)}})
      wheel(-1.66,.66,s*.72,.35,.17,'sprocket')
      // The girder with nine rollers in four carts, and the sprung rail that bears the upper run
      for(const x of row(-1.2,.74,9))k.turned([[-.13,0],[-.13,.115],[-.09,.115],[-.08,.09],[.08,.09],[.09,.115],[.13,.115],[.13,0]],steel,{centre:[x,.16,s*.72],turn:[0,-s*Math.PI/2,0],n:18})
      k.loft([.86,.9].map(z=>[[1.52,1.0],[1.52,.8],[.98,.36],[-1.28,.3],[-1.72,.56],[-1.72,.78],[-1.2,.62],[.7,.62]].map(([x,y])=>[x,y,s*z])),P);studs([[-1.55,.6,s*.902],[-1.2,.42,s*.902],[.9,.48,s*.902],[1.4,.86,s*.902]],[0,-s*Math.PI/2,0],{gap:.1});for(const [a,b] of [[-1.3,-.62],[-.5,.02],[.12,.86]]){box([(a+b)/2,.24,s*.88],[b-a,.14,.03],P);bar([(a+b)/2,.24,s*.88],[(a+b)/2,.24,s*.92],.05,steel,.05,10)}
      box([-.42,1.17,s*.72],[1.75,.07,.1],wood,[0,0,.05]);for(const x of row(-1.2,.35,6))bar([x,1.25+x*.05,s*.6],[x,1.25+x*.05,s*.84],.062,steel,.062,14);k.spring(.32,.68,1.12,s*.72,.075,6);bar([-1.28,.72,s*.72],[-1.28,1.1,s*.72],.03,steel)
    }
    // Narrow hull, the nose with the doors of the driver, the engine under the sloping back
    k.shell([[1.62,[[.62,.3],[.86,.3],[.92,.26]]],[1.0,[[.4,.42],[1.0,.42],[1.1,.4]]],[.96,[[.36,.42],[1.44,.42],[1.5,.4]]],[-.42,[[.36,.5],[1.42,.5],[1.5,.48]]],[-1.35,[[.45,.48],[1.18,.48],[1.28,.44]]],[-1.98,[[.72,.42],[.98,.42],[1.06,.38]]]])
    for(const s of mirror){door([1.32,1.0,s*.17],[.31,.5],'x',1.15);flap([.985,1.34,s*.2],[.34,.18]);flap([.62,1.28,s*.46],[.24,.12],s);louvre([-.95,1.1,s*.495],[.5,.24],s,5)}
    tower([[.6,.28],[.28,.55],[-.32,.55],[-.6,.28]],1.5,2.0,P,{top:.93});tower([[.56,.26],[.26,.51],[-.3,.51],[-.56,.26]],2.0,2.05,P,{top:.7});k.turned([[0,.2],[.06,.21],[.11,.2],[.16,.11],[.17,0]],P,{centre:[0,2.04,0],turn:up,n:26});k.turned([[0,.15],[.03,.15]],dark,{centre:[0,2.045,0],turn:up})
    k.turned([[-.06,.2],[.06,.2],[.12,.15],[.13,0]],P,{centre:[.56,1.76,0],n:26});gun([.62,1.76,0],.56,.034,{look:iron,tilt:0,collar:.5});for(const s of mirror){door([-.56,1.76,s*.14],[.24,.36],'back');flap([0,1.84,s*.535],[.2,.07],s)}
    // The tail that kept the tank from tipping over in a trench
    for(const s of mirror){bar([-1.75,.86,s*.3],[-2.8,.42,s*.3],.03,P);bar([-1.8,.5,s*.3],[-2.72,.36,s*.3],.03,P)}k.loft([[-2.35,.42],[-2.62,.33],[-2.85,.36],[-2.98,.5]].map(([x,y])=>[[x,y,-.42],[x,y+.025,-.42],[x,y+.025,.42],[x,y,.42]]),P);k.exhaust(-1.05,1.36,-.62,.75,.085)
    k.equip({tow:[[1.58,.62,.2],[-1.95,.78,.24]],cable:[[[-1.7,1.12,.5],[-1.2,1.3,.5],[-.6,1.38,.52]]]})
  }},
  a7v:{joint:'rivet',tread:'plate',paint:['#8a8a68','#5c5f45','#7b5a42'],draw(base){
    const k=early(base),{box,bar,P,dark,iron,strap,flap,door,louvre,ballGun,studs,tower}=k
    holt(k,{z:.98,wide:.5,front:[2.25,.5,.3],rear:[-2.3,.5,.3],rollers:row(-1.75,1.7,10),r:.115,y:.2,link:.2,girder:[[-1.95,-.75],[-.6,.55],[.7,1.9]]});k.body([[-2.4,.42],[2.4,.42],[2.4,.8],[-2.4,.8]],.62)
    // Flat sides that lean in above, bow and stern of two plates each
    k.shell([[3.67,[[1.34,1.42],[1.38,1.42],[1.42,1.4]]],[3.32,[[.44,1.46],[1.38,1.53],[2.35,1.36]]],[-3.32,[[.44,1.46],[1.38,1.53],[2.35,1.36]]],[-3.67,[[1.34,1.42],[1.38,1.42],[1.42,1.4]]]])
    for(const s of mirror){
      const side=(x,y)=>y<1.38?1.46+(y-.44)*.0745:1.53-(y-1.38)*.175
      for(const x of [-2.2,-1.1,0,1.1,2.2])for(const [a,b] of [[.5,1.36],[1.42,2.32]]){const m=(a+b)/2;k.at([x,m,s*(side(x,m)+.004)],[s*(a<1?-.0745:.174)*(a<1?-1:-1)*1,0,0],()=>{box([0,0,0],[.09,b-a,.016],P);for(const e of mirror)studs([[e*.028,-(b-a)/2+.04,s*.008],[e*.028,(b-a)/2-.04,s*.008]],[0,-s*Math.PI/2,0],{gap:.13,r:.013})})}
      for(const x of [-1.65,1.65]){k.turned([[0,.27],[.04,.27],[.07,.22],[.07,0]],P,{centre:[x,1.5,s*1.5],turn:[0,-s*Math.PI/2,0],n:26});ballGun([x,1.5,s*1.57],s,{r:.1,long:.55,jacket:.05})}
      for(const x of [-2.75,.55])flap([x,1.82,s*side(x,1.82)],[.26,.13],s);k.cross([-.55,1.2,s*1.53],.36)
      for(const x of [3.52,-3.52]){k.at([x+Math.sign(x)*.03,1.0,s*1.02],[0,0,-Math.sign(x)*.36],()=>k.cross([0,0,0],.26,[0,Math.PI/2,0]));k.hook(x*1.0,.92,s*.62,x<0?Math.PI:0)}
      box([0,.4,s*1.47],[6.4,.1,.02],P)
    }
    door([2.75,1.42,1.53],[.62,1.2],1);door([-2.75,1.42,-1.53],[.62,1.2],-1)
    // The gun in the bow behind its shield
    k.shield([3.62,1.62,0],[.26,.66,.62]);box([3.74,1.62,0],[.05,.5,.2],dark);k.gun([3.7,1.62,0],.92,.052,{look:iron,tilt:0,collar:.45});for(const s of mirror)ballGun([-3.6,1.6,s*.72],'back',{r:.11,long:.5,jacket:.05})
    // Lookout for the commander and the driver, gratings over the engines
    tower([[.92,.72],[.9,.76],[-.9,.76],[-.92,.72]],2.34,3.22,P,{top:.93});for(const s of mirror){flap([.89,2.98,s*.36],[.5,.2]);flap([-.89,2.98,s*.36],[.5,.2],'back');for(const x of [-.45,.45])flap([x,2.98,s*.735],[.5,.2],s)}k.hatch(0,3.22,0,.32)
    louvre([1.65,2.36,0],[1.7,.95],'top',9);louvre([-1.65,2.36,0],[1.7,.95],'top',9);k.hatch(2.75,2.36,-.6,.24);k.hatch(-2.75,2.36,.6,.24);for(const s of mirror)k.exhaust(-1.6,.55,s*1.53,1.5,.07)
    k.equip({cable:[[[-2.2,.78,1.52],[-1.2,.66,1.53],[.6,.66,1.53],[1.8,.78,1.52]]],vents:[[-2.5,2.36,-.5,.15],[2.45,2.36,.5,.15]]})
  }}
}
