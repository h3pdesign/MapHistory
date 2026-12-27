import {start,startFunnel} from './partMarks.js'
// Ships of the American Civil War for src/steelShip.js: Monitor, Virginia, and the wooden steamers around them. Metres; the bow points to +x, starboard is +z, the water lies at y 0.
// Measures from Ericsson, Porter, Brooke and Jones in Battles and Leaders of the Civil War I. The small steamers are typical forms of their size.
// Gun types as in steelClasses.js: length, width, height, barrels, length and thickness of a barrel, room to either side in degrees.
export const ironGuns={m11:[6.56,6.56,2.74,2,.9,.38,180],v9:[1,1,1,1,1.3,.3,42],v7:[1,1,1,1,1.6,.25,62],w32:[2.2,1,1.5,1,1.5,.16,75],w10:[2.6,1.3,1.6,1,1.7,.25,110]}

const TAU=2*Math.PI,mix=(a,b,k)=>a+(b-a)*k
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const iron=[.075,.075,.078],rust=[.064,.056,.049],dark=[.03,.03,.032],wood=[.3,.22,.13],brass=[.42,.31,.12]

/** A curved sheet; at(u,v) gives a place, uv(u,v) what the paint reads there. */
function sheet({vertex,index},nu,nv,at,uv){
  const e=.004,first=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv,p=at(u,v),a=at(Math.min(1,u+e),v),b=at(Math.max(0,u-e),v),c=at(u,Math.min(1,v+e)),d=at(u,Math.max(0,v-e))
    const s=a.map((q,k)=>q-b[k]),t=c.map((q,k)=>q-d[k]),n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...n)||1
    first.push(vertex(p,n.map(q=>q/l),uv?uv(u,v,p):[p[0],p[2]]))
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;index.push(first[a],first[b],first[a+1],first[a+1],first[b],first[b+1])}
}
/** A flag staff or pole with a small truck on top. */
const staff=(kit,x,y,high,r=.06)=>kit.using({kind:0,colour:wood},()=>{kit.spar([x,y,0],[x,y+high,0],r,r*.6);kit.spar([x,y+high,0],[x,y+high+.12,0],r*1.6,r*1.6)})

/** Men on deck as a measure, only on the model of the ships register: [x, height of the deck, z]. */
const crew=(kit,places)=>places.forEach(([x,y,z],i)=>{
  const {using,tube}=kit,coat=i%4===3?[.05,.052,.06]:[.026,.036,.075]
  using({kind:0,colour:coat},()=>{for(const s of [1,-1])tube(x,z+s*.09,.075,.085,y,y+.82,{n:6,lid:false});tube(x,z,.13,.2,y+.78,y+1.45,{n:8,taper:.85});for(const s of [1,-1])kit.spar([x,y+1.38,z+s*.2],[x+.12,y+.85,z+s*.27],.055,.045,5)})
  using({kind:0,colour:[.52,.3,.2]},()=>tube(x,z,.095,.095,y+1.45,y+1.7,{n:8}));using({kind:0,colour:i%4===3?[.03,.034,.05]:[.5,.48,.42]},()=>tube(x,z,.13,.13,y+1.65,y+1.76,{n:8}))
})
/** Posts with two ropes along places [x,y,z]. */
const lifeline=(kit,places,high=1)=>places.forEach((p,i)=>{kit.using({kind:0,colour:[.06,.06,.062]},()=>kit.spar(p,[p[0],p[1]+high,p[2]],.028,.02,5));const q=places[i+1];if(q)for(const k of [.5,1])kit.line([p[0],p[1]+high*k,p[2]],[q[0],q[1]+high*k,q[2]],[.2,.18,.14])})

function monitor(kit,c,detail){
  const {using,box,tube,ring,face,spar,line,prism}=kit,{L,B}=c,n=[14,30,60,84][detail]
  const half=x=>{const k=Math.max(0,(Math.abs(2*x/L)-.22)/.78);return B/2*(1-k**2.05)},height=.46
  start('hull')
  // The armoured raft: 5 feet of belt, only 18 inches of it above the water, pointed at both ends.
  using({kind:6,colour:iron},()=>{
    for(const side of [1,-1])sheet(kit,n,2,(u,v)=>{const x=(.5-u)*L;return [x,mix(-1.1,height,v),side*half(x)]},(u,v)=>[u*L/2.6,v*1.55])
    // Deck with a slight camber
    sheet(kit,n,detail?6:2,(u,v)=>{const x=(.5-u)*L,z=v*2-1;return [x,height+.12*(1-z*z)*Math.min(1,half(x)/3),z*half(x)]},(u,v,p)=>[p[0]/2.4,p[2]/.95])
  })
  if(detail)using({kind:0,colour:[.05,.05,.052]},()=>{for(const side of [1,-1])for(let i=0;i<n;i++){const a=(.5-i/n)*L,b=(.5-(i+1)/n)*L;spar([a,height,side*half(a)],[b,height,side*half(b)],.07,.07,4)}})
  start('bridge')
  // Pilot house of iron logs, notched at the corners, with the sight slit below the top log
  const px=18.4
  using({kind:0,colour:[.09,.09,.093]},()=>{
    const log=.29,l=1.95,w=1.65
    for(let k=0;k<4;k++){
      const y=height+.08+k*log+(k===3?.05:0)
      if(!detail){box(px,y,0,l,log,w);continue}
      for(const s of [1,-1]){box(px,y,s*(w/2-.11),l+(k%2?.34:0),log-.02,.22);box(px+s*(l/2-.11),y,0,.22,log-.02,w+(k%2?0:.34))}
    }
    box(px,height+.08+4*log+.05,0,l+.1,.06,w+.1)
    if(detail)using({colour:[.006,.006,.006]},()=>box(px,height+.08,0,l-.3,4*log,w-.3))
  })
  start('turret',{cm:28,barrels:2})
  // The turret stands on a brass ring and turns with its two guns.
  const R=3.28,H=2.74,y0=height+.1
  using({kind:0,colour:brass},()=>tube(0,0,R+.1,R+.1,y0-.06,y0+.04))
  using({mount:[0,0,0,Math.PI]},()=>{
    using({kind:6,colour:[.085,.085,.09]},()=>sheet(kit,[18,36,72,100][detail],2,(u,v)=>[R*Math.cos(u*TAU),y0+v*H,R*Math.sin(u*TAU)],(u,v)=>[u*20,v]))
    using({kind:0,colour:[.07,.07,.073]},()=>{
      face(ring(0,0,R-.18,R-.18,[14,24,48,68][detail]).map(([x,z])=>[x,y0+H-.12,z]),null,[0,1,0])
      if(detail){
        // Grating of iron rails over beams, two sliding hatches
        for(let k=-9;k<=9;k++){const z=k*.33,l=Math.sqrt(Math.max(0,(R-.2)**2-z*z));spar([-l,y0+H-.06,z],[l,y0+H-.06,z],.045,.045,4)}
        for(const z of [1.35,-1.35])box(-.9,y0+H-.05,z,.95,.12,.8)
        const w=[];for(let i=0;i<48;i++){const a=i/48*TAU,b=(i+1)/48*TAU;spar([R*Math.cos(a),y0+H,R*Math.sin(a)],[R*Math.cos(b),y0+H,R*Math.sin(b)],.05,.05,4)}
      }
    })
    for(const z of [-1.02,1.02]){
      const x=Math.sqrt(R*R-z*z),y=y0+1.32
      // Oval ports with the muzzles of the 11-inch Dahlgren guns
      using({kind:5,colour:[.004,.004,.005]},()=>sheet(kit,detail?12:6,1,(u,v)=>{const a=u*TAU,q=z+Math.cos(a)*.4*v;return [Math.sqrt(R*R-q*q)+.025,y+Math.sin(a)*.6*v,q]}))
      using({kind:4,colour:dark},()=>{spar([x-.6,y,z],[x+.55,y+.03,z],.42,.36,detail>1?14:8);spar([x+.55,y+.03,z],[x+.72,y+.035,z],.4,.38,detail>1?14:8);using({colour:[.004,.004,.004]},()=>spar([x+.7,y+.035,z],[x+.735,y+.035,z],.15,.15,10))})
    }
    // Marks of shells that broke on the turret
    if(detail)using({kind:5,colour:[.16,.15,.145]},()=>{for(const [a,y,r] of [[2.2,1.7,.17],[2.75,.9,.2],[3.6,1.9,.16],[4.3,1.2,.2],[1.5,2.1,.15]])sheet(kit,8,1,(u,v)=>{const w=a+Math.cos(u*TAU)*r*v/R;return [(R+.02)*Math.cos(w),y0+y+Math.sin(u*TAU)*r*v,(R+.02)*Math.sin(w)]})})
  })
  if(!detail)return
  start('hatch')
  using({kind:0,colour:[.035,.035,.037]},()=>{
    // Gratings where the smoke-stacks and air pipes were taken off, hatches, the anchor well and flat lights in the deck
    for(const z of [1.1,-1.1]){box(-13.2,height+.1,z,1.9,.14,1.5);box(-19.2,height+.1,z*.8,1.3,.14,1.2)}
    tube(22.4,0,.75,.75,height+.04,height+.16);for(const x of [8.6,-7.6])box(x,height+.1,0,1.1,.1,1)
    using({colour:[.2,.24,.24]},()=>{for(const x of [12.4,14.6,21.2])for(const z of [1.7,-1.7])if(Math.abs(z)<half(x)-.5)tube(x,z,.17,.17,height+.08,height+.14,{n:10})})
    for(const z of [1.1,-1.1])for(let k=-4;k<5;k++)box(-13.2+k*.2,height+.24,z,.08,.05,1.4)
  })
  if(detail>2){
    start('turret')
    // Bolts of the turret plates, the awning over it, life lines, anchor chain, a boat on deck and the men
    using({mount:[0,0,0,Math.PI]},()=>{using({kind:0,colour:[.05,.05,.052]},()=>{for(let i=0;i<40;i++){const a=(i+.5)/40*TAU;for(const y of [.2,.95,1.75,2.5])spar([R*Math.cos(a),y0+y,R*Math.sin(a)],[(R+.045)*Math.cos(a),y0+y,(R+.045)*Math.sin(a)],.05,.035,5)}})
      const edge=Array.from({length:17},(_,i)=>[(R-.1)*Math.cos(i/16*TAU),y0+H,(R-.1)*Math.sin(i/16*TAU)]);lifeline(kit,edge,1.05);crew(kit,[[1.2,y0+H,1.1],[-1.6,y0+H,-1.4]])
      using({kind:4,colour:dark},()=>{for(const s of [1,-1])spar([-R-.03,y0+.2,s*.3],[-R-.03,y0+H,s*.3],.03,.03,5);for(let k=1;k<8;k++)spar([-R-.03,y0+k*.33,-.3],[-R-.03,y0+k*.33,.3],.02,.02,5)})})
    start('rail')
    for(const s of [1,-1])for(const [a,b] of [[-23,-5],[5,16]])lifeline(kit,Array.from({length:Math.round((b-a)/2.2)+1},(_,i)=>{const x=a+i*2.2;return [x,height,s*(half(x)-.35)]}))
    start('anchor')
    using({kind:4,colour:dark},()=>{for(let x=20.2;x<22;x+=.22)spar([x,height+.12,.1],[x+.16,height+.13,-.02],.06,.06,5)})
    start('boat')
    using({kind:5,colour:[.36,.35,.32]},()=>{const bx=-9.4,bz=3.4;sheet(kit,16,8,(u,v)=>{const a=(v-.5)*Math.PI,w=Math.sin(Math.PI*Math.min(1,.05+u*.97))**.6;return [bx+(u-.5)*6.4,height+.95-Math.cos(a)*.72*w,bz+Math.sin(a)*.85*w]})})
    using({kind:0,colour:wood},()=>{for(const d of [1.7,-1.7])box(-9.4+d,height+.08,3.4,.16,.4,1.3);for(const d of [-1.8,-.6,.6,1.8])box(-9.4+d,height+.72,3.4,.22,.05,1.3)})
    start('crew')
    crew(kit,[[8.4,height+.1,2.6],[10.4,height+.1,-2.2],[14.2,height+.1,1.8],[-6.4,height+.1,2],[-11.6,height+.1,-2.8],[-16.2,height+.1,1.9],[21,height+.1,-1]])
  }
  start('mast')
  staff(kit,24.6,height,2.2,.045);staff(kit,-24.9,height,4.3)
}

function virginia(kit,c,detail){
  const {using,box,tube,ring,face,spar,line,prism}=kit,{L,B}=c,n=[14,30,60,84][detail]
  start('hull')
  // The old frigate, cut down to the water: her ends lie just awash.
  const half=x=>{const s=x/L;return B/2*(s>.2?Math.sqrt(Math.max(0,1-((s-.2)/.3)**2.2)):s<-.24?1-.72*((-.24-s)/.26)**1.9:1)}
  using({kind:6,colour:[.06,.055,.05]},()=>sheet(kit,n,4,(u,v)=>{const x=(.5-u)*L,z=v*2-1;return [x,.1+.1*(1-z*z),z*half(x)]},(u,v,p)=>[p[0]/2.4,p[2]/.6]))
  using({kind:0,colour:[.05,.045,.04]},()=>{
    for(const side of [1,-1])sheet(kit,n,1,(u,v)=>{const x=(.5-u)*L;return [x,mix(-1.4,.1,v),side*half(x)]})
    start('ram')
    // Iron beak under water, and the low bulwark that turned the bow wave
    prism([[L/2-1,-.5],[L/2+1.2,-.15],[L/2+1.2,.15],[L/2-1,.5]],[[L/2-1,-.35],[L/2+1.1,-.1],[L/2+1.1,.1],[L/2-1,.35]],-1.6,-.7)
    if(detail)for(const side of [1,-1])sheet(kit,8,1,(u,v)=>[L/2-.6-u*8.6,mix(.1,.95-.3*u,v),side*mix(.12,half(L/2-9.2)*.86,u**.8)])
  })
  start('casemate')
  // The shield: 24 inches of wood under 4 inches of iron, 36 degrees from level, round at both ends, down below the water
  const cx=-1.2,reach=18.4,low=7.95,high=2.2,y0=-.5,y1=3.65,around=2*reach*2+TAU*5
  const spot=(a,v)=>{
    // a runs round the shield: the right side, the stern, the left side and the bow.
    const r=mix(low,high,v),y=mix(y0,y1,v),k=(a%1+1)%1*4,f=k%1
    if(k<1)return [cx+reach-2*reach*f,y,r]
    if(k<2){const w=Math.PI/2+f*Math.PI;return [cx-reach+r*Math.cos(w),y,r*Math.sin(w)]}
    if(k<3)return [cx-reach+2*reach*f,y,-r]
    const w=-Math.PI/2+f*Math.PI;return [cx+reach+r*Math.cos(w),y,r*Math.sin(w)]
  }
  using({kind:6,colour:rust},()=>{for(let q=0;q<4;q++)sheet(kit,q%2?[8,16,28,40][detail]:[2,8,24,34][detail],detail?6:2,(u,v)=>spot((q+Math.min(.99999,u))/4,v),(u,v)=>[(q%2?u*TAU*2.6:u*2*reach)/.24,v*2])})
  if(detail)using({kind:0,colour:[.055,.05,.045]},()=>{const m=detail>1?72:32;for(let i=0;i<m;i++)spar(spot(i/m,1),spot((i+1)/m,1),.1,.1,4)})
  // Roof of iron grating with three hatches, the conical pilot house and the smoke-stack
  using({kind:0,colour:[.045,.042,.04]},()=>face(Array.from({length:40},(_,i)=>spot(i/40,1)).map(([x,,z])=>[x,y1-.02,z]),null,[0,1,0]))
  using({kind:0,colour:[.09,.08,.07]},()=>{
    if(detail)for(let k=-6;k<=6;k++)spar([cx-reach-1.6,y1+.03,k*.33],[cx+reach+1.6,y1+.03,k*.33],.035,.035,4)
    if(detail>1)for(let x=-reach-1.5;x<=reach+1.5;x+=.62)spar([cx+x,y1+.02,-2.1],[cx+x,y1+.02,2.1],.03,.03,3)
    if(detail)for(const x of [-14,-6.5,8.5])box(cx+x,y1,0,1.6,.28,1.6)
  })
  start('bridge')
  const pilot=cx+reach-1.2
  using({kind:4,colour:[.06,.057,.055]},()=>{tube(pilot,0,1.25,1.25,y1-.1,y1+1.05,{taper:.42});if(detail)using({kind:5,colour:[.003,.003,.003]},()=>{for(let k=0;k<4;k++){const w=k*TAU/4+.4;spar([pilot+.8*Math.cos(w),y1+.55,.8*Math.sin(w)],[pilot+1.02*Math.cos(w),y1+.55,1.02*Math.sin(w)],.09,.09,6)}})})
  const [[fx,fh]]=c.points.funnels,shot=[[.4,6.1],[2.6,7.4],[3.9,5.3],[5.4,8.2],[1.4,8.7],[4.7,6.7]]
  startFunnel(fx,fh,0,1.2)
  using({kind:0,colour:[.075,.068,.062]},()=>{
    tube(fx,0,1.2,1.2,y1-.1,fh,{lid:false,n:[10,18,28,40][detail]});tube(fx,0,1.32,1.32,fh-.5,fh,{lid:false,n:[10,18,28,40][detail]})
    if(detail){tube(fx,0,1.5,1.5,y1-.1,y1+.5,{lid:false});for(const y of [5.4,7.2])tube(fx,0,1.25,1.25,y,y+.16,{lid:false})}
    if(detail)using({kind:5,colour:[.003,.003,.003]},()=>{face(ring(fx,0,1.15,1.15,16).map(([x,z])=>[x,fh-.4,z]),null,[0,1,0]);for(const [w,y] of shot)sheet(kit,7,1,(u,v)=>{const a=w+Math.cos(u*TAU)*.2*v;return [fx+1.225*Math.cos(a),y+Math.sin(u*TAU)*.24*v,1.225*Math.sin(a)]})})
    if(detail)using({colour:[.1,.1,.1]},()=>spar([fx+1.5,y1,0],[fx+1.5,fh-.9,0],.11,.11,6))
  })
  if(detail)for(const s of [1,-1])for(const z of [1,-1])line([fx,fh-1.6,0],[fx+s*6.5,y1,z*2],[.05,.05,.05])
  start('gun')
  // Ports: four on each side, not opposite one another, and three at each end. Every gun but those under the shutters points outwards.
  const ports=[...c.mounts.map(m=>[m.x,m.z,m.dir,true]),...[[1,38],[1,-38],[-1,38],[-1,-38]].map(([end,a])=>{const w=(end>0?a:180-a)*Math.PI/180,r=mix(low,high,.56);return [cx+end*reach+r*Math.cos(w),r*Math.sin(w),w*180/Math.PI,false]})]
  for(const [x,z,dir,armed] of ports){
    const a=dir*Math.PI/180,[o,s]=[Math.cos(a),Math.sin(a)],y=1.82,t=(low-high)/(y1-y0)
    // An oval hole lying on the slope
    using({kind:5,colour:[.003,.003,.003]},()=>sheet(kit,detail?12:6,1,(u,v)=>{const w=u*TAU,p=Math.cos(w)*.42*v,q=Math.sin(w)*.55*v,out=.07-q*t;return [x+o*out-s*p,y+q,z+s*out+o*p]}))
    if(detail)using({kind:4,colour:[.05,.045,.04]},()=>{for(let i=0;i<10;i++){const g=k=>{const w=k/10*TAU,p=Math.cos(w)*.46,q=Math.sin(w)*.6,out=.08-q*t;return [x+o*out-s*p,y+q,z+s*out+o*p]};spar(g(i),g(i+1),.05,.05,4)}})
    if(armed)using({mount:[x-o*1.2,z-s*1.2,a,ironGuns[Math.abs(dir%180)<1?'v7':'v9'][6]*Math.PI/180],kind:4,colour:dark,kick:80},()=>{
      const gx=x-o*1.2,gz=z-s*1.2,r=Math.abs(dir%180)<1?.27:.33
      spar([gx-.6,y,gz],[gx+2.45,y+.05,gz],r*1.25,r*.85,detail>1?12:6);spar([gx+2.45,y+.05,gz],[gx+2.65,y+.05,gz],r,r*.95,detail>1?12:6)
      using({kind:5,colour:[.003,.003,.003]},()=>spar([gx+2.63,y+.05,gz],[gx+2.67,y+.05,gz],r*.42,r*.42,8))
    })
  }
  if(!detail)return
  start('rail')
  // Stanchions and chain round the roof, boats on the slope, anchors, and staffs for the colours
  for(const z of [1,-1]){
    for(let x=-reach;x<reach;x+=3.05){spar([cx+x,y1,z*2.12],[cx+x,y1+.95,z*2.12],.035,.035,4);line([cx+x,y1+.95,z*2.12],[cx+Math.min(reach,x+3.05),y1+.95,z*2.12],[.06,.06,.06])}
    start('boat')
    const bx=cx-9,bz=z*6.3,by=2.35
    using({kind:5,colour:[.36,.34,.3]},()=>sheet(kit,12,6,(u,v)=>{const a=(v-.5)*Math.PI,w=Math.sin(Math.PI*Math.min(1,.06+u*.98))**.6;return [bx+(u-.5)*8.4,by+.9-Math.cos(a)*.85*w,bz+Math.sin(a)*1.05*w]}))
    for(const dx of [3,-3]){spar([bx+dx,2.1,z*4.6],[bx+dx,4.3,z*5.1],.09,.08,5);spar([bx+dx,4.3,z*5.1],[bx+dx,4.5,z*6.3],.08,.06,5);line([bx+dx,4.5,z*6.3],[bx+dx,by+.7,z*6.3],[.1,.09,.07])}
    start('anchor')
    using({kind:4,colour:dark},()=>{spar([31.5,.35,z*3.3],[28.7,.35,z*3.7],.13,.13,5);spar([31.6,.35,z*2.5],[31.3,.35,z*4.2],.12,.12,5)})
  }
  if(detail>2){
    start('casemate')
    using({kind:0,colour:[.045,.04,.036]},()=>{for(let q=0;q<4;q++)for(let i=0,m=q%2?16:44;i<m;i++)for(const v of [.3,.52,.74,.94]){const p=spot((q+(i+.5)/m)/4,v),o=spot((q+(i+.5)/m)/4,v-.05);spar(p,[p[0]+(o[0]-p[0])*.25,p[1]+.05,p[2]+(o[2]-p[2])*.25],.05,.04,4)}})
    start('cowl')
    using({kind:4,colour:[.09,.08,.07]},()=>{for(const x of [fx-3.4,fx+4,2.6])for(const z of [1.5]){tube(x,z,.2,.2,y1,y1+1.9,{lid:false});tube(x+.12,z,.34,.34,y1+1.9,y1+2.15)}})
    start('crew')
    crew(kit,[[8,y1+.05,.9],[3.6,y1+.05,-1.1],[-3.5,y1+.05,1.2],[-9.5,y1+.05,-.8],[-15,y1+.05,1],[13,y1+.05,-.9]])
  }
  start('mast')
  staff(kit,c.points.staff[0],y1,c.points.staff[1]-y1,.09);staff(kit,cx+reach-3.4,y1,4.6,.06)
}

/** Wooden steamers and tugs. All measures come from the class. */
function steamer(kit,c,detail){
  const {using,box,tube,ring,face,spar,line,prism}=kit,{L,B,side:h,sheer=[1.1,.5],guard=0}=c,n=[12,26,48,68][detail]
  const lift=s=>s>0?sheer[0]*(2*s)**2.2:sheer[1]*(-2*s)**2.2
  const half=(s,y)=>{const bow=s>.12?Math.sqrt(Math.max(0,1-((s-.12)/.38)**mix(1.7,2.3,smooth(0,h,y)))):1,stern=s<-.28?Math.sqrt(Math.max(0,1-((-.28-s)/.22)**mix(2,3.2,smooth(0,h,y))*.94)):1;return Math.max(.06,B/2*bow*stern*(.9+.1*smooth(-.4,h*.6,y)))}
  const at=(s,y,side)=>[s*L+(s>.3?(s-.3)/.2*y*(c.rake??.3):0)-(s<-.4?(-.4-s)/.1*Math.max(0,y)*.18:0),y+lift(s)*Math.max(0,Math.min(1,y/h)),side*half(s,y)]
  const along=u=>{const k=u*2-1;return (Math.sign(k)*(1-(1-Math.abs(k))**1.35))/2},deck=c.deckLow??h-.95,deckAt=s=>deck+lift(s)*deck/h
  start('hull')
  for(const s of [1,-1])using({kind:0,colour:c.paint||[.035,.034,.034]},()=>{
    sheet(kit,n,detail?6:2,(u,v)=>at(along(u),mix(-1,h,v),s))
    using({colour:[.17,.14,.11]},()=>sheet(kit,n,1,(u,v)=>{const p=at(along(u),mix(deck,h,v),s);p[2]-=s*.16;return p})) // inside of the bulwark
    if(detail){using({colour:c.rail||[.36,.33,.27]},()=>{for(let i=0;i<n;i++)spar(at(along(i/n),h,s),at(along((i+1)/n),h,s),.13,.13,4)});using({colour:[.3,.27,.22]},()=>{for(let i=0;i<n;i++){const a=at(along(i/n),h*.62,s),b=at(along((i+1)/n),h*.62,s);a[2]+=s*.04;b[2]+=s*.04;spar(a,b,.07,.07,4)}})}
  })
  start('deck')
  using({kind:2,colour:[.25,.185,.115]},()=>sheet(kit,n,2,(u,v)=>{const s=along(u),p=at(s,deck,1);return [p[0],p[1],p[2]*(v*2-1)]}))
  start('house')
  // Deck houses: place, length, width, height, height of the floor above the deck, windows
  for(const [s,l,w,high,up=0,panes=true] of c.houses||[]){
    const x=s*L,y=deckAt(s)+up
    using({kind:0,colour:c.house||[.42,.39,.32]},()=>box(x,y,0,l,high,w,Math.min(.5,w*.2)))
    using({kind:0,colour:[.16,.13,.1]},()=>box(x,y+high,0,l+.5,.12,w+.5,Math.min(.5,w*.2)))
    if(detail&&panes)using({kind:5,colour:[.02,.026,.03]},()=>{for(const z of [1,-1])for(let k=-l/2+.9;k<l/2-.5;k+=1.6)box(x+k,y+high*.45,z*(w/2+.01),.7,high*.32,.04);for(const e of [1,-1])for(const z of [-w*.25,w*.25])box(x+e*(l/2+.01),y+high*.45,z,.04,high*.32,w*.24)})
  }
  start('funnel')
  for(const [x,high,r] of c.points.funnels){
    startFunnel(x,high,0,r/2)
    const y=deckAt(x/L)
    using({kind:0,colour:[.045,.043,.042]},()=>{tube(x,0,r/2,r/2,y,high,{lid:false});tube(x,0,r/2+.08,r/2+.08,high-.5,high,{lid:false});if(detail){tube(x,0,r/2+.3,r/2+.3,y,y+1.1);using({colour:[.004,.004,.004]},()=>face(ring(x,0,r/2-.05,r/2-.05,14).map(([u,v])=>[u,high-.4,v]),null,[0,1,0]));spar([x-r/2-.2,y,0],[x-r/2-.2,high-.6,0],.09,.09,5);for(const s of [1,-1])for(const z of [1,-1])line([x,high-1.2,0],[x+s*r*2.4,y+1,z*B*.4],[.04,.04,.04])}})
  }
  if(guard){
    start('paddle')
    // Paddle boxes with slats like a fan, the wheel inside, and the beam of the engine rocking on its frame
    const [x0,r]=c.wheel,y=1.5
    for(const s of [1,-1]){
      const z0=s*(B/2-.1),z1=s*(B/2+guard),arc=(a,q,z)=>[x0+Math.cos(a)*q,Math.max(-.2,y+Math.sin(a)*q),z],m=detail>1?26:14
      using({kind:0,colour:c.box||[.4,.37,.3]},()=>{
        for(let i=0;i<m;i++){const a=i/m*Math.PI,b=(i+1)/m*Math.PI;face([arc(a,r,z0),arc(b,r,z0),arc(b,r,z1),arc(a,r,z1)],null,[Math.cos(a),Math.sin(a),0]);face([[x0,y,z1],arc(a,r,z1),arc(b,r,z1)],null,[0,0,s])}
        for(const e of [1,-1])face([[x0+e*r,y,z0],[x0+e*r,y,z1],[x0+e*r,.75,z1],[x0+e*r,.75,z0]],null,[e,0,0])
        for(const e of [1,-1])face([[x0+e*r,h*.62,z0],[x0+e*(r+4.5),h*.62,z0],[x0+e*r,h*.62,z1]],null,[0,1,0])
      })
      using({kind:0,colour:[.07,.06,.05]},()=>{
        if(detail){for(let i=0;i<=m;i+=2){const a=i/m*Math.PI,p=arc(a,r*.3,z1+s*.04),q=arc(a,r*.93,z1+s*.04);spar(p,q,.05,.05,4)}for(let i=0;i<m;i++)spar(arc(i/m*Math.PI,r+.05,z1),arc((i+1)/m*Math.PI,r+.05,z1),.1,.1,4)}
        for(let i=0;i<(detail?16:8);i++){const a=i/(detail?16:8)*TAU;face([[x0+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,z0],[x0+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,z0],[x0+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,z1-s*.2],[x0+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,z1-s*.2]],null,[0,1,0])}
      })
    }
    const top=c.beam,bx=x0-1.2
    using({kind:0,colour:[.16,.13,.09]},()=>{for(const z of [.9,-.9]){spar([bx+3,deckAt(0),z],[bx,top,z*.5],.2,.16,6);spar([bx-3,deckAt(0),z],[bx,top,z*.5],.2,.16,6);if(detail)spar([bx+1.5,(deckAt(0)+top)/2,z*.75],[bx-1.5,(deckAt(0)+top)/2,z*.75],.12,.12,4)}})
    using({kind:4,colour:[.07,.07,.072]},()=>{const tip=[[5.2,.55],[-5.2,-.55]].map(([x,y])=>[bx+x,top+y,0]);for(const v of [.95,-.95]){spar(tip[0],[bx,top+v,0],.16,.2,5);spar([bx,top+v,0],tip[1],.2,.16,5)}spar(...tip,.12,.12,5);spar([bx,top-.95,0],[bx,top+.95,0],.14,.14,5);spar(tip[0],[tip[0][0]+.2,deckAt(0),0],.1,.1,5);spar(tip[1],[tip[1][0]-.1,deckAt(0),0],.1,.1,5)})
  }
  start('mast')
  // Masts with their gaffs, booms and the furled sails on them
  c.points.masts.slice(0,c.sticks).forEach(([x,high],i)=>{
    const s=x/L,y=deckAt(s),r=B*.022+.05,yards=c.yards&&!i
    using({kind:0,colour:[.36,.25,.12]},()=>{
      spar([x,y,0],[x-.02*high,high*.66,0],r,r*.8);spar([x-.02*high+r,high*.6,0],[x-.03*high+r,high,0],r*.6,r*.25)
      if(c.gaffs){const reach=Math.min(9,high*.34);spar([x-.2,y+2.4,0],[x-reach,y+3.1,0],r*.5,r*.4,5);spar([x-.3,high*.54,0],[x-reach*.8,high*.64,0],r*.45,r*.3,5);if(detail)using({kind:5,colour:[.44,.4,.31]},()=>spar([x-.4,y+2.75,0],[x-reach*.92,y+3.4,0],.3,.18,6))}
      if(yards)for(const [k,w] of [[.6,.78],[.8,.56]])for(const z of [1,-1]){spar([x+.3,high*k,0],[x+.3,high*k,z*B*w],.13,.06,5);if(detail)using({kind:5,colour:[.46,.42,.33]},()=>spar([x+.3,high*k+.2,0],[x+.3,high*k+.16,z*B*w*.92],.22,.13,5))}
    })
    if(detail)for(const z of [1,-1]){for(const dx of [-2.2,-1.1,0,.9].slice(0,detail>1?4:2)){const p=at((x+dx)/L,h,z);line(p,[x-.015*high,high*.64,z*.15],[.05,.045,.04])}line([x-.03*high,high*.97,0],[x-4,y+1,z*B*.36],[.05,.045,.04])}
    if(detail){const next=i?[c.points.masts[i-1][0],c.points.masts[i-1][1]*.66,0]:at(.5,h+.4,1).map((v,k)=>k===2?0:v);line([x-.03*high,high*.95,0],next,[.05,.045,.04])}
  })
  if(c.sprit)using({kind:0,colour:[.36,.25,.12]},()=>{const p=at(.49,h,1);spar([p[0]-1,p[1],0],[p[0]+c.sprit,p[1]+c.sprit*.38,0],.2,.09,6)})
  start('gun')
  // Guns on their carriages; they turn with the target.
  for(const m of c.mounts){
    const [l,w,,,out,r,room]=ironGuns[m.type]
    using({mount:[m.x,m.z,m.dir*Math.PI/180,room*Math.PI/180]},()=>{
      using({kind:0,colour:[.2,.14,.08]},()=>{box(m.x-.1,m.y,m.z,l,.55,w*.8);if(detail)for(const s of [1,-1])box(m.x,m.y+.5,m.z+s*w*.3,l*.55,.4,.16)})
      using({kind:4,colour:dark,kick:Math.round(r*260)},()=>{spar([m.x-l*.45,m.y+1.05,m.z],[m.x+l*.1,m.y+1.07,m.z],r*1.5,r*1.45,detail>1?10:6);spar([m.x+l*.1,m.y+1.07,m.z],[m.x+l*.42+out,m.y+1.12,m.z],r*1.3,r*.8,detail>1?10:6)})
    })
  }
  start('mast')
  staff(kit,c.points.staff[0],deckAt(-.48),c.points.staff[1]-deckAt(-.48))
  if(!detail)return
  start('crew')
  if(detail>2)crew(kit,[.4,.33,.21,.14,-.17,-.24,-.31,-.38].map((s,i)=>[s*L,deckAt(s),(i%2?1:-1)*(half(s,h)-1.1-(i%3)*.4)]))
  start('boat')
  // Boats on davits
  for(const [s,z] of c.boats||[]){
    const x=s*L,w=z*(B/2+.9),y=h+1.2+lift(s)
    using({kind:5,colour:[.5,.47,.4]},()=>sheet(kit,10,5,(u,v)=>{const a=(v-.5)*Math.PI,q=Math.sin(Math.PI*Math.min(1,.06+u*.98))**.6;return [x+(u-.5)*6.4,y+.7-Math.cos(a)*.72*q,w+Math.sin(a)*.85*q]}))
    for(const dx of [2.3,-2.3]){spar([x+dx,h-.4,z*(B/2-.2)],[x+dx,y+1.9,z*(B/2+.1)],.08,.07,4);spar([x+dx,y+1.9,z*(B/2+.1)],[x+dx,y+2,w],.07,.05,4);line([x+dx,y+2,w],[x+dx,y+.6,w],[.2,.18,.14])}
  }
  if(detail>1){
    let seed=31;const random=()=>(seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<L*.45;i++){
      const s=random()*.8-.4,x=s*L,z=(random()*1.7-.85)*(half(s,deck)-.6),y=deckAt(s)
      if((c.houses||[]).some(([q,l,w])=>Math.abs(x-q*L)<l/2+.4&&Math.abs(z)<w/2+.4))continue
      using({kind:5,colour:c.south?[.25,.25,.24]:[.05,.065,.12]},()=>box(x,y,z,.32,1.45,.44));using({kind:5,colour:[.5,.35,.26]},()=>box(x,y+1.45,z,.21,.24,.21))
    }
  }
}

const place=(x,y,z,dir,type)=>({x,y,z,dir,type})
const both=(xs,y,z,type)=>xs.flatMap(x=>[1,-1].map(s=>place(x,y,s*z,s*90,type)))
/** What the 3D view needs to know: height of the label, deck, and places for flags and smoke. */
const points=(height,deck,masts,ensign,staff,funnels)=>({height,deck,small:true,german:false,low:true,masts,ensign,staff,jack:[[masts[0][0],masts[0][1]*.8],[masts[1][0],masts[1][1]*.8]],funnels})
const paddler={draw:steamer,L:76.2,B:10.4,side:3.5,deck:[[0,3.5]],sheer:[1.9,.9],rake:.55,guard:3.7,wheel:[2,4.9],beam:11.4,sprit:5,yards:true,gaffs:true,sticks:2,south:true,
  houses:[[-.2,13,5,2.3],[.13,4.2,3.6,2.3],[.13,3,2.7,2.2,2.4]],boats:[[-.27,1],[-.27,-1]],
  points:points(20,3.5,[[21,24],[-19,22],[-19,22]],[-23.6,12.4],[-37.6,8],[[12.6,14.5,2]])}
const tug={draw:steamer,L:27,B:5.6,side:1.9,deckLow:1.1,deck:[[0,1.9]],sheer:[1.1,.35],sticks:1,house:[.33,.25,.16],houses:[[-.07,9.4,3,2.1],[.17,2.5,2.4,2.1,.9]],
  points:points(9,1.9,[[9.4,10],[9.4,10],[9.4,10]],[-13,4],[-13.2,5.2],[[1.6,8.2,1]]),mounts:[place(10.4,1.35,0,0,'w32')]}
export const ironclads={
  monitor:{draw:monitor,L:52.4,B:12.6,deck:[[0,.46]],mounts:[place(0,.56,0,0,'m11')],points:points(4.4,.5,[[24.6,2.7],[-24.9,4.7],[-24.9,4.7]],[-24.9,4],[-24.9,4],[[-13.2,1.1,1.6]])},
  virginia:{draw:virginia,L:83.8,B:15.6,deck:[[0,.2]],
    // Seven-inch rifles at bow and stern, on each side a six-inch rifle and three nine-inch guns
    mounts:[place(22.1,1.27,0,0,'v7'),place(-24.5,1.27,0,180,'v7'),...[13.6,4.4,-5.6,-14.6].map(x=>place(x,1.27,4.7,90,'v9')),...[10.4,1.2,-8.8,-17.8].map(x=>place(x,1.27,-4.7,-90,'v9'))],
    points:points(9.5,3.7,[[13.8,8.2],[-16.6,10.4],[-16.6,10.4]],[-16.6,9.2],[-16.6,10.4],[[3.4,9.6,2.4]])},
  patrickhenry:{...paddler,mounts:[...both([26,22.4,-24,-28,-31.5],2.55,3.4,'w32'),place(30.5,3.1,0,0,'w10'),place(-34.4,2.7,0,180,'w10')]},
  jamestown:{...paddler,mounts:[place(30.5,3.1,0,0,'w32'),place(-34.4,2.7,0,180,'w32')]},
  // A bought merchant steamer with a screw
  cambridge:{draw:steamer,L:61,B:9.8,side:3.4,deck:[[0,3.4]],sheer:[1.7,.8],rake:.6,sprit:6,yards:true,gaffs:true,sticks:2,houses:[[-.12,12,4.4,2.2],[.09,3.4,3.2,2.2],[.09,2.6,2.6,2,2.3]],boats:[[-.2,1],[-.2,-1],[.02,1],[.02,-1]],
    mounts:[...both([13.5,-17.5],2.5,3.2,'w32'),place(23.4,3,0,0,'w10')],points:points(21,3.4,[[17,26],[-15,24],[-15,24]],[-20,13],[-30,8],[[1.6,12.4,1.9]])},
  gunboat1861:{...tug,south:true},
  tugboat:tug
}
