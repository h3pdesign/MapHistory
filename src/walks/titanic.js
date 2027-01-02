// Aboard the Titanic in the night of 14 April 1912. Every room lies where the deck plans of The Shipbuilder, June 1911, show it (src/shipyard/titanic/rooms.js):
// x in metres from the stern, heights from the keel, z to starboard. Woodwork, furniture and lamps follow the photographs of her sister Olympic.
import {evening,gown,navy,people,steward,stoker} from './people.js'
import {along,kit,luck} from './kit.js'
import {cage,facing,gauge,ladder,rivets,sign,wheel} from './fittings.js'
import {putto} from './romans.js'
import {bed,bowl,chair,crown,curtains,door,easy,fireplace,frame,on,palm,panels,rug,table,wicker} from './decor.js'

const {sin,cos,PI,max,min,abs,sqrt}=Math
export const about={id:'titanic',eye:1.66,pace:2,walk:{cell:.14,figure:{tall:1.72,step:.34,body:.22}}}
const BOAT=x=>along([[145,28.95],[185,29.4],[200,29.7],[212,30]],x),A=25.9,B=23.1,C=20.5,D=17.25,SEA=10.52
const IVORY='#efe8d8',WHITE='#eceae2',BUFF='#c08a4c',NIGHT=[1,.76,.48],OAK=[1.5,1.36,1.12]
const clad=(k,x0,x1,z0,z1,y,ink,cut)=>k.use('paint',ink,()=>k.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],{cut}))

export function build(){
  const k=kit({grid:.6}),next=luck(1912)

  // ---- The Grand Staircase: from the boat deck down to deck D, each flight the same
  const well=[169.3,173.3,3],[wa,wb,wz]=well,hall=[164.6,174.6,8.5],[ha,hb,hz]=hall,levels=[D,C,B,A,29.18],iz=1.45,turnX=172.1
  k.zone('stairs',{ambient:[.06,.05,.04],sees:['reception','suite','deck'],near:['reception'],cube:.12})
  /** An iron balustrade with gilt leaves between two places, under an oak rail. */
  const rail=(p,q,{posts=[1,1]}={})=>{
    const l=Math.hypot(q[0]-p[0],q[2]-p[2]),at=(s,h)=>[p[0]+(q[0]-p[0])*s/l,p[1]+(q[1]-p[1])*s/l+h,p[2]+(q[2]-p[2])*s/l]
    k.use('oak',OAK,()=>{k.pipe([at(0,.93),at(l,.93)],.05,8);k.pipe([at(0,.985),at(l,.985)],.035,6);k.pipe([at(0,.1),at(l,.1)],.045,4)})
    const n=max(1,Math.round(l/.62)),w=l/n
    for(let i=0;i<n;i++){const c=(i+.5)*w
      k.use('iron',[.16,.16,.17],()=>{for(const s of [-1,1]){k.pipe(Array.from({length:12},(_,j)=>{const t=j/11*PI*2.1,r=.05+.115*(j/11);return at(c+s*(w*.25+r*cos(t)*.95),.34+r*sin(t))}),.011,4,{caps:false});k.pipe(Array.from({length:12},(_,j)=>{const t=-j/11*PI*2.1,r=.04+.1*(j/11);return at(c+s*(w*.25+r*cos(t)*1.12),.68+r*sin(t))}),.011,4,{caps:false})}k.pipe([at(c-w/2,.14),at(c-w/2,.9)],.012,4,{caps:false});k.pipe([at(c,.14),at(c,.9)],.01,4,{caps:false})})
      k.use('gold',()=>{for(const [s,h,r] of [[0,.52,.05],[-w*.25,.34,.024],[w*.25,.34,.024],[-w*.24,.68,.022],[w*.24,.68,.022]])k.ball(...at(c+s,h),r,6);for(const s of [-1,1])k.pipe([at(c+s*.03,.52),at(c+s*w*.2,.5),at(c+s*w*.38,.54)],t=>.018*(1-t*.8),4)})
    }
    posts.forEach((on,i)=>{if(!on)return;const [x,y,z]=i?q:p;newel(x,y,z)})
  }
  const newel=(x,y,z)=>{k.use('oak',OAK,()=>{k.box(x-.1,x+.1,y-.25,y+1.12,z-.1,z+.1);k.soft(x-.13,x+.13,y+1.12,y+1.18,z-.13,z+.13,.02);k.lathe(x,z,[[.05,y+1.18],[.1,y+1.25],[.11,y+1.33],[.06,y+1.43],[.03,y+1.47],[.045,y+1.52],[0,y+1.57]],10);for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])k.at({x:x+a*.1,y:y+.05,z:z+c*.1,turn:a?(a>0?90:-90):c>0?0:180},()=>frame(k,-.07,.07,.1,.95,.025,.012))})}
  const flight=(x0,y0,x1,y1,z0,z1)=>{
    const n=Math.round(abs(y1-y0)/.163),dx=(x1-x0)/n,dy=(y1-y0)/n,s=Math.sign(dx)
    k.use('oakfloor',[1.05,1,.95],()=>{for(let i=0;i<n;i++){const a=x0+dx*i,y=y0+dy*(i+1);k.box(a-s*.03,a+dx,y-.035,y,z0,z1);k.quad(...(s>0?[[a,y-dy,z0],[a,y-dy,z1],[a,y-.035,z1],[a,y-.035,z0]]:[[a,y-dy,z1],[a,y-dy,z0],[a,y-.035,z0],[a,y-.035,z1]]))}})
    k.use('brass',()=>{for(let i=0;i<n;i++){const a=x0+dx*i-s*.032,y=y0+dy*(i+1);k.box(a-.004,a+.004,y-.03,y+.002,z0+.05,z1-.05)}})
    k.use('oak',OAK,()=>{for(const z of [z0,z1]){const o=z===z0?-1:1;k.sheet(8,1,(u,v)=>{const w=o>0?u:1-u;return [x0+(x1-x0)*(s>0?w:1-w),y0+(y1-y0)*(s>0?w:1-w)+(v-.55)*.42,z+o*.02]},{both:true})}})
    k.use('paint',IVORY,()=>k.sheet(8,2,(u,v)=>[x0+(x1-x0)*u,y0+(y1-y0)*u-.2,z0+(z1-z0)*v],{both:true}))
  }
  const floorOf=(y,ring)=>{k.use('lino','#e6ddc6',()=>{for(const [a,b,c,d] of ring)k.quad([a,y,d],[b,y,d],[b,y,c],[a,y,c])});k.ghost(()=>k.use('lino','#3b2f2c',()=>{for(const [a,b,c,d] of ring)for(let x=Math.ceil(a/.75)*.75;x<b-.1;x+=.75)for(let z=Math.ceil(c/.75)*.75;z<d-.1;z+=.75)k.quad([x-.09,y+.003,z],[x,y+.003,z+.09],[x+.09,y+.003,z],[x,y+.003,z-.09],{cut:9})}))}
  const plasterCeiling=(y,ring,step=1.6)=>{for(const [a,b,c,d] of ring){clad(k,a,b,c,d,y,IVORY);k.use('paint','#f7f1e4',()=>{const nx=max(1,Math.round((b-a)/step)),nz=max(1,Math.round((d-c)/step));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)k.at({x:a+(b-a)*(i+.5)/nx,y,z:c+(d-c)*(j+.5)/nz,roll:90},()=>frame(k,-(b-a)/nx/2+.09,(b-a)/nx/2-.09,-(d-c)/nz/2+.09,(d-c)/nz/2-.09,.1,.05))})}}
  const round=[[ha,wa,-hz,hz],[wa,hb,-hz,-wz],[wa,hb,wz,hz]]
  levels.forEach((y,i)=>{
    const up=levels[i+1],top=i===4,ceiling=top?31.75:up-.22
    if(i){
      floorOf(y,round);k.use('oak',OAK,()=>{k.box(wa-.02,wa+.03,y-.22,y+.003,-wz,wz);for(const s of [-1,1])k.box(wa,wb,y-.22,y+.003,s*wz-.03,s*wz+.03)})
      const gate=top?[[1.1,2.5,0,2.2]]:[],aft=i===2?[[hz+3.4,hz+4.6,0,2.1]]:[]
      const opt={surface:'oak',ink:OAK,pilaster:2,field:.78,gilt:true,frieze:.26}
      panels(k,[ha,hz],[hb,hz],y,ceiling,{...opt,openings:gate});panels(k,[hb,-hz],[ha,-hz],y,ceiling,{...opt,openings:top?[[hb-ha-2.5,hb-ha-1.1,0,2.2]]:[]});panels(k,[hb,hz],[hb,wz],y,ceiling,opt);panels(k,[hb,-wz],[hb,-hz],y,ceiling,opt)
      // The wall towards the stern. Its doors lead on into the ship.
      panels(k,[ha,-hz],[ha,hz],y,ceiling,{...opt,openings:aft.map(([a,b,c,d])=>[2*hz-b,2*hz-a,c,d])})
      on(k,[ha,-hz],[ha,hz],y,l=>{for(const c of i===2?[l/2-3.95]:[l/2-3.95,l/2+3.95])k.at({x:c,z:.03},()=>door(k,1.5,2.15,{surface:'oak',ink:OAK,leaves:2,glass:i>2}))
        k.at({x:l/2,y:0,z:.02},()=>{for(const s of [-1,1])k.at({x:s*1.3,z:.42},()=>easy(k,.72,{cover:'#55684e'}));k.at({z:.35},()=>table(k,.7,.7,{round:true,flowers:true,next}))
          k.at({z:.03},()=>k.use('gold',()=>frame(k,-.95,.95,1.15,2.1,.09,.05)));k.at({y:1.625,z:.065},()=>sign(k,'',1.76,.8,{kind:['','harbour','hills','coast','lake'][i],border:false}))})})
      for(const s of [-1,1])for(const x of [165.8,168.2,172]){const on=!(s>0&&x<166&&top);if(!on)continue;k.at({x,y:ceiling,z:s*(x>wa?5.8:5.2)},()=>bowl(k,.24,{power:1.5,reach:8}))}
      if(!top)k.at({x:167,y:ceiling},()=>bowl(k,.3,{power:1.5,reach:8}))
      for(const s of [-1,1])k.at({x:hb-.5,y,z:s*(hz-.55)},()=>palm(k,1.8,next))
      if(!top)plasterCeiling(ceiling,round,1.5)
      for(const s of [-1,1])rail([wa,y,s*wz],[wb-.05,y,s*wz],{posts:[1,0]})
    }
    if(up===undefined)return
    // Up from this deck: the middle flight to the landing, and from there one on each side, back towards the stern
    const mid=y+(up-y)/2
    flight(wa,y,turnX,mid,-iz+.08,iz-.08);for(const s of [-1,1])flight(turnX,mid,wa,up,min(s*(iz+.08),s*(wz-.06)),max(s*(iz+.08),s*(wz-.06)))
    floorOf(mid,[[turnX,wb,-wz,wz]]);clad(k,turnX,wb,-wz,wz,mid-.22,IVORY);k.use('oak',OAK,()=>k.quad([turnX,mid-.25,-wz],[turnX,mid-.25,wz],[turnX,mid-.002,wz],[turnX,mid-.002,-wz]))
    for(const s of [-1,1]){rail([wa,y,s*iz],[turnX,mid,s*iz],{posts:[1,1]});rail([turnX,mid,s*iz],[wa,up,s*iz],{posts:[0,0]});newel(wa,up,s*iz)}
    for(const s of [-1,1])k.at({x:turnX+.5,y:mid+(up-y)*.9,z:s*(wz-.08)},()=>{k.use('gold',()=>k.pipe([[0,-.3,s*.1],[0,-.28,0],[0,-.15,-s*.12],[0,0,-s*.12]],.014,6));k.ghost(()=>k.use('glow',[2.4,1.7,1.05],()=>k.ball(0,.06,-s*.12,.07,10)));k.lamp(0,.06,-s*.24,NIGHT.map(v=>v*.55),{size:.1,reach:5})})
    // The cherub with the torch at the foot of the stairs on deck A
    if(y===A){k.at({x:wa-.25,y:A},()=>{k.use('oak',OAK,()=>{k.box(-.17,.17,0,.95,-.17,.17);k.soft(-.21,.21,.95,1.02,-.21,.21,.02)});k.at({y:1.02,turn:180,size:.9},()=>{const [x,y,z]=putto(k,'#8d7350');k.ghost(()=>k.use('glow',[3,2.1,1.2],()=>k.lathe(x,z,[[.03,y-.05],[.05,y-.02],[.046,y+.03],[.022,y+.08],[0,y+.115]],12)));k.lamp(x,y,z,NIGHT.map(v=>v*1.1),{size:.1,reach:6})})})}
  })
  // Walls of the well, from landing to landing
  {const mids=levels.slice(0,-1).map((y,i)=>(y+levels[i+1])/2)
  panels(k,[wb,wz],[wb,-wz],D,mids[0]-.24,{surface:'oak',ink:OAK,field:1,frieze:0,dado:0,cornice:0,skirt:.1})
  mids.forEach((y,i)=>panels(k,[wb,wz],[wb,-wz],y,i<3?mids[i+1]-.24:31.75,{surface:'oak',ink:OAK,field:1,pilaster:1,gilt:true,openings:[[iz+.1,2*wz-iz-.1,.95,2.35]]}))
  mids.forEach((y,i)=>on(k,[wb,wz],[wb,-wz],y,l=>k.at({x:l/2,z:-.03},()=>{
    k.use('oak',OAK,()=>k.quad([-1.5,.9,0],[1.5,.9,0],[1.5,2.4,0],[-1.5,2.4,0]))
    if(i<3){k.use('gold',()=>frame(k,-1.2,1.2,1,2.3,.1,.05));return sign(k,'',2.2,1.1,{kind:['coast','lake','hills'][i],border:false})}
    // Honour and Glory crowning Time
    k.use('oak',[1.25,1.1,.92],()=>{k.soft(-1.15,1.15,.92,1.04,0,.2,.03);k.lathe(0,.03,[[.36,1.04],[.34,1.12]],20,{from:180,part:180});for(const s of [-1,1]){k.box(s*1.2,s*1.34,.95,2.3,0,.1);k.lathe(s*1.27,.05,[[.09,2.3],[.11,2.36],[.04,2.44],[.07,2.52],[0,2.6]],9)
      k.pipe([[s*.62,1.04,.12],[s*.6,1.3,.13],[s*.55,1.56,.12]],t=>.12-.04*t,9);k.ball(s*.53,1.76,.13,.075,10);k.lathe(s*.55,.12,[[.08,1.52],[.1,1.6],[.05,1.69]],9);k.pipe([[s*.5,1.62,.14],[s*.3,1.86,.15],[s*.14,2.04,.13]],.026,6);k.pipe([[s*.62,1.6,.12],[s*.75,1.42,.14],[s*.7,1.26,.15]],.026,6)
      k.sheet(6,8,(u,v)=>[s*(.64+.42*u*sin(.5+v*2)),1.3+.85*v-.25*u*(1-v),.05+.05*sin(u*9)*.4+.02],{both:true})}
      for(let i=0;i<16;i++){const a=PI*i/15;k.ball(.98*cos(a),1.5+.74*sin(a),.04,.045,6)}})
    k.at({y:1.55,z:.1},()=>facing(k,0,0,0,'Z',()=>{k.use('gold',()=>k.lathe(0,0,[[.27,-.1],[.29,.02],[.24,.045],[.235,.03]],26));k.use('paint','#f4eedd',()=>k.lathe(0,0,[[.24,.03],[0,.03]],26))}));k.ghost(()=>k.at({y:1.55,z:.132},()=>{sign(k,'',.44,.44,{kind:'clock',time:[11,10],clear:true})}))
    k.use('gold',()=>{k.ball(0,2.08,.12,.05,8);k.pipe([[0,2.08,0],[0,2.08,.12]],.02,6);for(let i=0;i<5;i++){const a=i/5*2*PI;k.pipe([[0,2.08,.12],[.085*cos(a),2.1+.04*sin(a),.13]],.009,4)}for(let i=0;i<10;i++){const a=i/10*2*PI;k.ball(.085*cos(a),2.1+.04*sin(a),.13,.018,5)}})
    k.lamp(0,2.1,1,NIGHT.map(v=>v*.5),{size:.3,reach:3.5})
  })))
  for(const s of [-1,1])for(const [y,c] of levels.slice(1).map((y,i)=>[y,i===3?31.75:levels[i+2]-.22]))panels(k,...(s>0?[[hb,wz],[wb,wz]].map(p=>p):[[wb,-wz],[hb,-wz]]),y,c,{surface:'oak',ink:OAK,field:.7,gilt:true})}
  // The glass dome above the boat deck
  {const cx=(ha+hb)/2+.35,cy=31.75,rx=3.9,rz=3.5,edge=a=>{const c=cos(a),s=sin(a),q=(abs(c)**2.6+abs(s)**2.6)**(1/2.6);return [cx+rx*c/q,rz*s/q]},out=a=>{const c=cos(a),s=sin(a),t=min(((c>0?hb:2*cx-ha)-cx)/max(1e-6,abs(c)),hz/max(1e-6,abs(s)));return [cx+t*c,t*s]}
  const corners=[[hb,hz],[ha,hz],[ha,-hz],[hb,-hz]].map(([x,z])=>Math.atan2(z,x-cx)),turns=[...new Set([...Array.from({length:49},(_,i)=>-PI+2*PI*i/48),...corners])].sort((a,b)=>a-b)
  k.use('paint',IVORY,()=>{for(let i=0;i<turns.length-1;i++){const [a,b]=[turns[i],turns[i+1]],[p,q,r,s]=[edge(a),edge(b),out(a),out(b)].map(([x,z])=>[min(hb,max(ha,x)),cy,z]);k.quad(q,p,r,s)}k.sheet(60,2,(u,v)=>{const [x,z]=edge(u*2*PI);return [x,cy+.35*v,z]},{both:true})})
  const dome=(u,v)=>{const [x,z]=edge(u*2*PI),f=cos(v*PI/2);return [cx+(x-cx)*f,cy+.35+1.35*sin(v*PI/2),z*f]}
  k.ghost(()=>k.use('glow',[.36,.3,.21],()=>k.sheet(48,9,dome,{both:true})))
  k.use('iron',[.5,.42,.3],()=>{for(let i=0;i<24;i++)k.pipe(Array.from({length:9},(_,j)=>{const p=dome(i/24,j/8*.96);return [p[0],p[1]-.03,p[2]]}),.022,4,{caps:false});for(const v of [.02,.3,.55,.78])k.pipe(Array.from({length:49},(_,j)=>{const p=dome(j/48,v);return [p[0],p[1]-.03,p[2]]}),.02,4,{caps:false});for(let i=0;i<24;i++)k.pipe(Array.from({length:12},(_,j)=>{const t=j/11*PI*2,p=dome((i+.5+.3*cos(t))/24,.3+.14*sin(t));return [p[0],p[1]-.03,p[2]]}),.009,3,{caps:false})})
  k.use('gold',()=>k.pipe(Array.from({length:49},(_,j)=>{const [x,z]=edge(j/48*2*PI);return [cx+(x-cx)*.99,cy+.02,z*.99]}),.05,6,{caps:false}))
  for(const [x,z] of [[cx,0]])k.at({x,y:cy+1.66,z},()=>{k.use('gold',()=>{k.pipe([[0,0,0],[0,.1,0]],.012,6);k.lathe(0,0,[[0,-.06],[.12,-.04],[.5,.0],[.5,.03]],24)});crown(k,.62,{arms:12,tiers:2,drop:1.7,power:3.4,reach:13,candle:false})})}

  // ---- Deck D: reception room, and the dining saloon beside it
  const dining=[123,157.8,13.8],ceilingD=C-.25
  k.zone('reception',{ambient:[.07,.062,.05],sees:['stairs','dining'],near:['stairs'],cube:.12})
  const ring=[[158,wa,3,13.8],[158,wa,-13.8,-3],[165.9,wa,-3,3],[wa,173.7,wz,13.8],[wa,173.7,-13.8,-wz]],white={surface:'paint',ink:IVORY,field:.9,pilaster:2,gilt:true}
  k.use('carpet','#3c4f48',()=>{for(const [a,b,c,d] of ring)k.quad([a,D,d],[b,D,d],[b,D,c],[a,D,c])});floorOf(D+.004,[[wa-2.4,wa,-wz,wz]]);k.use('oakfloor',()=>k.quad([wa,D,wz],[wb,D,wz],[wb,D,-wz],[wa,D,-wz]))
  plasterCeiling(ceilingD,ring)
  const gatesD=[[9.2,11],[3.9,5.3]]
  panels(k,[158,13.8],[173.7,13.8],D,ceilingD,white);panels(k,[173.7,-13.8],[158,-13.8],D,ceilingD,white);for(const s of [-1,1]){const p=[[173.7,s*13.8],[173.7,s*wz]],q=[[165.9,s*3],[158,s*3]];if(s<0){p.reverse();q.reverse()}panels(k,...p,D,ceilingD,white);panels(k,...q,D,ceilingD,white)
    const t=[[158,s*3],[158,s*13.8]];if(s<0)t.reverse();panels(k,...t,D,ceilingD,{...white,openings:[s>0?[5.2,7.2,0,2.35]:[3.6,5.6,0,2.35]]})
    panels(k,...(s>0?[[wa,wz],[wb,wz]]:[[wb,-wz],[wa,-wz]]).reverse(),D,ceilingD,{surface:'oak',ink:OAK,field:1,gilt:true})}
  void gatesD
  panels(k,[165.9,-3],[165.9,3],D,ceilingD,white)
  // The tapestry faces the stairs.
  on(k,[165.9,-3],[165.9,3],D,l=>k.at({x:l/2,z:.08},()=>{k.use('gold',()=>frame(k,-1.6,1.6,.75,2.55,.1,.05));k.at({y:1.65},()=>sign(k,'',3.02,1.62,{kind:'tapestry',border:false}))}))
  const porthole=(w=1.15)=>{k.use('paint',IVORY,()=>{for(const s of [-1,1])frame(k,s*w/4-w/4+.02,s*w/4+w/4-.02,.95,2.35,.06,.03)});k.ghost(()=>k.use('glow',[.5,.43,.3],()=>{for(const s of [-1,1]){const c=s*w/4,r=w/4-.085;k.plate([[c-r,1.04],[c+r,1.04],...Array.from({length:9},(_,i)=>[c+r*cos(i/8*PI),2.02+r*sin(i/8*PI)])],0,.012,'z')}}));k.use('iron',[.3,.28,.24],()=>{for(const s of [-1,1]){const c=s*w/4,r=w/4-.085;for(let i=0;i<4;i++)k.pipe([[c-r,1.2+i*.24,.018],[c+r,1.2+i*.24,.018]],.005,3,{caps:false});for(const o of [-.5,0,.5])k.pipe([[c+o*r,1.04,.018],[c+o*r,2.1,.018]],.005,3,{caps:false})}})}
  for(const s of [-1,1]){
    on(k,...(s>0?[[158,13.8],[173.7,13.8]]:[[173.7,-13.8],[158,-13.8]]),D,l=>{for(let x=1.9;x<l-1;x+=2.95)k.at({x,z:.035},()=>porthole())})
    for(const [x,z] of [[160.2,11.2],[163.3,12],[166.6,11],[169.8,12],[172,9],[160.3,7.6],[164.2,7.9],[167.4,6.6]]){k.at({x,y:D,z:s*z,turn:next()*90},()=>{table(k,.75,.75,{round:true,lamp:next()<.5,next});for(let i=0;i<3;i++)k.at({turn:i*120+40,x:.72*sin((i*120+40)*PI/180),z:.72*cos((i*120+40)*PI/180)},()=>k.at({turn:180},()=>wicker(k,{cover:i%2?'#46684f':'#7a4b3c'})))})}
    for(const [x,z] of [[158.7,13.1],[173,13.1],[158.7,3.7],[168.6,4.1],[165.2,13.1]])k.at({x,y:D,z:s*z},()=>palm(k,1.9+next()*.4,next))
    for(const x of [160.5,164.5,168.5,172])for(const z of [6.5,11])k.at({x,y:ceilingD,z:s*z},()=>bowl(k,.24,{power:1.45,reach:8}))
  }
  k.at({x:167.6,y:ceilingD},()=>bowl(k,.3,{power:1.3,reach:7}))
  // The piano of the ship's band
  k.at({x:171.6,y:D,z:5.3},()=>{k.use('mahogany',()=>{const edge=[[-.75,-.75],[.75,-.75],[.75,.1],[.55,.5],[.15,.75],[-.2,1.15],[-.55,1.2],[-.75,.9]].map(([a,b])=>[a,b]);k.plate(edge,.62,.95);k.at({y:.98,tip:0},()=>k.plate(edge.map(([a,b])=>[a*1.01,b*1.01]),0,.02));for(const [x,z] of [[-.6,.6],[.6,.6],[-.4,-1]])k.lathe(x,z,[[.03,0],[.06,.1],[.045,.62]],8);k.box(-.7,.7,.6,.72,.75,1)});k.use('paint','#f3efe2',()=>k.box(-.6,.6,.72,.74,.78,.98));k.use('dark',()=>{for(let i=0;i<30;i++)if([0,1,3,4,5].includes(i%7))k.box(-.57+i*.039,-.55+i*.039,.74,.752,.78,.89)});k.at({z:1.45},()=>{k.use('leather','#3b2a22',()=>k.soft(-.35,.35,.45,.53,-.17,.17,.03));k.use('mahogany',()=>{for(const x of [-.3,.3])for(const z of [-.13,.13])k.box(x-.02,x+.02,0,.46,z-.02,z+.02)})})})

  k.zone('dining',{ambient:[.085,.075,.06],sees:['reception'],cube:.14})
  {const [da,db,dz]=dining,rects=[[da,db,3,dz],[da,db,-dz,-3],[131.6,151,-3,3]],oak={surface:'paint',ink:'#f0ebde',field:.92,pilaster:2,gilt:true}
  k.use('lino','#a4503c',()=>{for(const [a,b,c,d] of rects)k.quad([a,D,d],[b,D,d],[b,D,c],[a,D,c])});k.ghost(()=>k.use('lino','#d9c48e',()=>{for(const [a,b,c,d] of rects)for(let x=Math.ceil(a/.92)*.92;x<b-.2;x+=.92)for(let z=Math.ceil(c/.92)*.92;z<d-.2;z+=.92){k.quad([x-.2,D+.003,z],[x,D+.003,z+.2],[x+.2,D+.003,z],[x,D+.003,z-.2],{cut:9})}}))
  plasterCeiling(ceilingD,rects,1.75)
  panels(k,[da,dz],[db,dz],D,ceilingD,oak);panels(k,[db,-dz],[da,-dz],D,ceilingD,oak)
  for(const s of [-1,1]){const face=(a,b,more)=>panels(k,...(s>0?[a,b]:[[b[0],-b[1]],[a[0],-a[1]]]),D,ceilingD,{...oak,...more})
    face([131.6,3],[da,3]);face([db,3],[151,3]);face([da,3],[da,dz]);face([db,dz],[db,3],{openings:[s>0?[dz-3-7.2,dz-3-5.2,0,2.35]:[5.2,7.2,0,2.35]]})
    on(k,...(s>0?[[da,dz],[db,dz]]:[[db,-dz],[da,-dz]]),D,l=>{for(let x=2;x<l-1;x+=3.07)k.at({x,z:.035},()=>porthole(1.5))})
    for(let x=125;x<157;x+=4.4)for(const z of [6.1,10.2])k.at({x,y:D,z:s*z},()=>{k.use('paint','#f3eee2',()=>{k.box(-.2,.2,0,.1,-.2,.2);k.lathe(0,0,[[.2,.1],[.2,.14],[.165,.17],[.18,.22],[.145,.27],[.14,.33],[.14,1],[.145,1.02],[.145,1.06],[.135,1.08],[.122,2.45],[.14,2.47],[.14,2.5],[.125,2.52],[.13,2.62],[.185,2.76],[.2,2.78]],18);k.box(-.21,.21,2.78,2.86,-.21,.21);k.box(-.24,.24,2.86,3.02,-.24,.24);for(let i=0;i<8;i++)k.at({turn:i*45},()=>k.sheet(2,4,(u,v)=>{const w=(u-.5)*.085*(1-.6*v*v);return [.128+.06*v*v+.01*sin(u*PI),2.53+.2*v-(v>.9?.015:0),-w]}))});k.use('gold',()=>k.lathe(0,0,[[.141,2.465],[.15,2.485],[.141,2.505]],18))})
    for(let x=127;x<157;x+=4.4)for(const z of [4.5,8.2,12])k.at({x,y:ceilingD,z:s*z},()=>bowl(k,.25,{power:1.75,reach:8.5}))
  }
  panels(k,[131.6,-3],[131.6,3],D,ceilingD,oak);panels(k,[151,3],[151,-3],D,ceilingD,oak)
  for(let x=133.6;x<150;x+=4.4)k.at({x,y:ceilingD},()=>bowl(k,.3,{power:1.9,reach:9}))
  const set=(x,z,w,d,n,lamp=true)=>k.at({x,y:D,z},()=>{table(k,w,d,{cloth:true,laid:n,lamp,flowers:w>1.4,next});for(let i=0;i<n;i++){const a=i/n*2*PI,s=sin(a),c=cos(a),r=min(w/max(.01,abs(s)),d/max(.01,abs(c)))/2+.3;k.at({x:s*r,z:c*r,turn:a*180/PI+180},()=>chair(k,{arms:true,cover:'#38563f'}))}})
  for(const s of [-1,1])for(let x=127.2;x<156.5;x+=4.4)for(const [z,w] of [[4.55,1.15],[8.15,1.3],[12.15,1.05]])if(!(x>154.5&&z>4.6&&z<9))set(x+(z>12?0:0),s*z,w,w,4)
  for(const x of [134.6,139,143.4,147.8])set(x,0,1.15,2.5,8)
  on(k,[131.6,-3],[131.6,3],D,l=>k.at({x:l/2,z:.02},()=>{k.use('oak',OAK,()=>{k.soft(-1.5,1.5,0,.98,.02,.5,.02);for(let i=0;i<4;i++)frame(k,-1.4+i*.7,-.75+i*.7,.1,.85,.05,.018,.5)});k.use('silver',()=>{for(const x of [-1,-.3,.4,1.05])k.lathe(x,.27,[[.1,.98],[.14,1.02],[.1,1.16],[.03,1.2],[0,1.25]],12)});k.use('gold',()=>frame(k,-1.3,1.3,1.35,2.5,.08,.04));k.at({y:1.92},()=>sign(k,'',2.42,1.0,{kind:'harbour',border:false}))}))}

  // ---- Deck B: a parlour suite with its own promenade, on the port side
  k.zone('suite',{ambient:[.07,.06,.05],sees:['stairs'],near:['stairs'],open:true})
  {const top=A-.24,w0=-4.8,w1=-10,x0=156.3,x1=163.5,mid=159.75,wal={surface:'walnut',ink:[1.25,1.12,1],field:.85,pilaster:2,gilt:true},pale={surface:'paint',ink:'#e3e6dc',field:.85,pilaster:2,gilt:true}
  // Corridor
  k.use('lino','#d9d0bb',()=>k.quad([146,B,-3.2],[164.6,B,-3.2],[164.6,B,w0],[146,B,w0]));k.use('carpet','#6b2f2f',()=>k.box(146,164.6,B,B+.008,-4.45,-3.45,{skip:'y'}));clad(k,146,164.6,w0+.12,-3.2,top,WHITE)
  panels(k,[146,-3.2],[164.6,-3.2],B,top,{surface:'paint',ink:WHITE,field:.9,frieze:.1});panels(k,[164.6,w0+.12],[146,w0+.12],B,top,{surface:'paint',ink:WHITE,field:.9,frieze:.1,openings:[[2.1,3.15,0,2.05]],deep:.12});panels(k,[146,w0+.12],[146,-3.2],B,top,{surface:'paint',ink:WHITE,field:.9})
  for(let x=147.6;x<164;x+=3.4){k.at({x,y:top,z:-3.95},()=>bowl(k,.15,{power:.8,reach:5}));if(x<160)for(const s of [-1,1])k.at({x:x+1.4,y:B,z:s>0?-3.23:w0+.15,turn:s>0?180:0},()=>door(k,.8,2,{surface:'paint',ink:WHITE}))}
  // Sitting room
  k.use('carpet','#6d5a3b',()=>k.quad([mid+.06,B,w0],[x1,B,w0],[x1,B,w1],[mid+.06,B,w1]));rug(k,160.4,162.9,-8.9,-6,B,['#55242a','#c3a468','#2f4052']);plasterCeiling(top,[[mid+.06,x1,w1,w0]],1.3)
  panels(k,[mid+.06,w0],[x1,w0],B,top,{...wal,openings:[[164.6-3.15-mid-.06,164.6-2.1-mid-.06,0,2.05]]});panels(k,[x1,w0],[x1,w1],B,top,wal);panels(k,[x1,w1],[mid+.06,w1],B,top,{...wal,openings:[[.5,1.5,0,2.05],[1.95,3.15,.85,2.1]]});panels(k,[mid+.06,w1],[mid+.06,w0],B,top,{...wal,openings:[[.5,1.45,0,2.05]]})
  k.at({x:x1-.02,y:B,z:-7.4,turn:-90},()=>{fireplace(k,1.35);k.use('gold',()=>frame(k,-.6,.6,1.2,2.2,.09,.05));k.use('silver',[.5,.52,.54],()=>k.quad([-.52,1.28,.012],[.52,1.28,.012],[.52,2.12,.012],[-.52,2.12,.012]));k.at({y:1.12,z:.12},()=>{k.use('gold',()=>{k.soft(-.13,.13,0,.06,-.06,.06,.02);k.lathe(0,0,[[.09,.06],[.1,.2],[.05,.28],[.02,.34],[0,.38]],12)});k.at({y:.17,z:.105},()=>sign(k,'',.13,.13,{kind:'clock',time:[11,10],clear:true}))})})
  k.at({x:160.9,y:B,z:-5.9,turn:200},()=>easy(k,.75,{cover:'#8a9a6e',gilt:true}));k.at({x:161,y:B,z:-9.45,turn:20},()=>easy(k,.75,{cover:'#8a9a6e',gilt:true}));k.at({x:161.5,y:B,z:-7.5},()=>table(k,.95,.95,{round:true,wood:'walnut',flowers:true,next}))
  for(const [x,z,t] of [[160.7,-7.4,90],[161.4,-6.5,180]])k.at({x,y:B,z,turn:t},()=>chair(k,{wood:'gold',cover:'#8a9a6e',seat:'cloth'}))
  k.at({x:160.1,y:B,z:-7.6,turn:90},()=>{k.use('walnut',[1.2,1.1,1],()=>{k.soft(-.5,.5,.7,.76,0,.55,.02);for(const x of [-.45,.45])for(const z of [.05,.5])k.lathe(x,z,[[.014,0],[.03,.68]],7);k.box(-.48,.48,.76,1,0,.16)});k.use('linen',()=>k.box(-.16,.16,.762,.766,.22,.45));k.use('brass',()=>k.lathe(.36,.32,[[.06,.76],[.012,.8],[.012,.98]],9));k.ghost(()=>k.use('glow',[2,1.5,.9],()=>k.lathe(.36,.32,[[.12,.97],[.06,1.1]],12)));k.lamp(.36,.94,.32,NIGHT.map(v=>v*.35),{size:.1,reach:3})})
  k.at({x:161.6,y:top,z:-7.4},()=>crown(k,.34,{arms:6,drop:.42,power:1.8,reach:6.5,candle:false}));for(const [x,z,t] of [[163.05,-4.81,180],[160.9,-4.81,180]])k.at({x,y:B+1.55,z,turn:t},()=>{k.use('gold',()=>{k.ball(0,0,.03,.04,7,.09);for(const s of [-1,1])k.pipe([[0,-.03,.03],[s*.09,-.05,.1],[s*.1,.05,.1]],.008,5)});k.ghost(()=>k.use('glow',[3,2.1,1.2],()=>{for(const s of [-1,1])k.ball(s*.1,.085,.1,.025,6,.04)}))})
  on(k,[x1,w1],[mid+.06,w1],B,l=>k.at({x:l-2.55,y:.8},()=>curtains(k,1.3,1.35,'#7d8c5c')))
  // Bedroom
  k.use('carpet','#4d5f6b',()=>k.quad([x0,B,w0],[mid+.06,B,w0],[mid+.06,B,w1],[x0,B,w1]));plasterCeiling(top,[[x0,mid-.06,w1,w0]],1.3)
  panels(k,[x0,w0],[mid-.06,w0],B,top,pale);panels(k,[mid-.06,w0],[mid-.06,w1],B,top,{...pale,openings:[[5.2-1.45,5.2-.5,0,2.05]],deep:.12});panels(k,[mid-.06,w1],[x0,w1],B,top,{...pale,openings:[[1.15,2.35,.85,2.1]]});panels(k,[x0,w1],[x0,w0],B,top,pale)
  k.use('paint','#dfe0d6',()=>{for(const z of [w1+.5,w1+1.45])k.box(mid-.062,mid+.062,B,B+2.05,z-.01,z+.01);k.box(mid-.062,mid+.062,B+2.04,B+2.06,w1+.5,w1+1.45)})
  k.at({x:156.4,y:B,z:-6.7},()=>bed(k,2.05,1.35,{brass:true,cover:'#8fa5b4'}));k.at({x:156.65,y:B,z:-8,turn:90},()=>table(k,.45,.4,{wood:'mahogany',lamp:true,high:.68,next}));k.lamp(156.75,B+1.3,-7.9,NIGHT.map(v=>v*.35),{size:.1,reach:3})
  k.at({x:159.66,y:B,z:-6.3,turn:-90},()=>{k.use('mahogany',()=>{k.soft(-.65,.65,.08,2.05,0,.5,.03);for(const s of [-1,1])frame(k,s*.32-.27,s*.32+.27,.25,1.9,.06,.02,.5)});k.use('silver',[.5,.52,.54],()=>k.quad([.1,.35,.503],[.54,.35,.503],[.54,1.8,.503],[.1,1.8,.503]))})
  k.at({x:156.33,y:B,z:-9.1,turn:90},()=>{k.use('mahogany',()=>{k.soft(-.5,.5,0,.8,0,.5,.03);for(const s of [-1,1])frame(k,s*.24-.2,s*.24+.2,.1,.7,.05,.016,.5)});k.use('marble',()=>k.soft(-.53,.53,.8,.84,0,.53,.015));k.use('paint','#fbfaf4',()=>k.lathe(0,.27,[[.1,.84],[.2,.95],[.21,.96],[.18,.95],[.08,.86],[0,.86]],16));k.use('gold',()=>frame(k,-.4,.4,1.15,2,.06,.03));k.use('silver',[.5,.52,.54],()=>k.quad([-.35,1.2,.01],[.35,1.2,.01],[.35,1.95,.01],[-.35,1.95,.01]))})
  k.at({x:157.6,y:B,z:-9.35,turn:30},()=>easy(k,.7,{cover:'#8fa5b4'}));k.at({x:158,y:top,z:-7.4},()=>bowl(k,.24,{power:1.5,reach:6}));on(k,[mid-.06,w1],[x0,w1],B,l=>k.at({x:l-1.75,y:.8},()=>curtains(k,1.3,1.35,'#7f97a8')))
  // Private promenade: half-timbered, with large windows to the sea
  const p0=147,p1=163.5,sea=-13.8,beam=[.5,.42,.36];k.use('deck',[.95,.9,.82],()=>k.quad([p0,B,w1],[p1,B,w1],[p1,B,sea],[p0,B,sea]));clad(k,p0,p1,sea,w1-.12,top,'#f1eee4')
  const inner=[[mid+.06+.0,1]].length&&[[x1-1.5-p0,x1-.5-p0,0,2.05],[x1-3.15-p0,x1-1.95-p0,.85,2.1],[mid-.06-2.35-p0,mid-.06-1.15-p0,.85,2.1]]
  k.use('plaster','#eee9da',()=>{k.wall([p0,w1-.12],[p1,w1-.12],B,top,inner.map(([a,b,c,d])=>[a,b,B+c,B+d]),{deep:.12,back:false});k.wall([p0,sea],[p0,w1-.12],B,top);k.wall([p1,w1-.12],[p1,sea],B,top)})
  const holes=[];for(let x=.9;x<p1-p0-1.6;x+=2.55)holes.push([x,x+1.75,B+.95,B+2.15]);k.use('plaster','#eee9da',()=>k.wall([p1,sea],[p0,sea],B,top,holes,{deep:.14}))
  k.use('oak',beam,()=>{for(const [a,b] of [[[p0,w1-.12],[p1,w1-.12]],[[p1,sea],[p0,sea]]])on(k,a,b,B,l=>{const mine=(b[1]===sea?holes:inner).map(o=>[l-o[1],l-o[0],o[2]>9?o[2]-B:o[2],o[3]>9?o[3]-B:o[3]]),clear=(x,y0)=>!mine.some(o=>x>o[0]-.02&&x<o[1]+.02&&y0<o[3]&&y0+.5>o[2]);for(let x=.07;x<l;x+=.637){if(clear(x,.1))k.box(x-.05,x+.05,0,.9,0,.03,{skip:'z'});if(clear(x,1.2))k.box(x-.05,x+.05,.9,2.2,0,.03,{skip:'z'})}for(const y of [.86,2.16])for(let x=0;x<l-.1;x+=.5)if(clear(x+.25,y<1?.5:2.2))k.box(x,min(l,x+.5),y,y+.09,0,.034,{skip:'z'});k.box(0,l,top-B-.12,top-B,0,.05,{skip:'z'})});for(let x=p0+1;x<p1;x+=2.5)k.box(x-.06,x+.06,top-.14,top,sea,w1-.12,{skip:'Y'})})
  k.use('paint',WHITE,()=>on(k,[p1,sea],[p0,sea],B,l=>{for(const [a,b] of holes){k.at({x:l-(a+b)/2,y:1.55,z:-.07},()=>{for(const s of [-1,0,1])k.box(s*.875-.02,s*.875+.02,-.6,.6,-.02,.02);k.box(-.875,.875,.18,.22,-.02,.02);for(const y of [-.6,.6])k.box(-.875,.875,y-.02,y+.02,-.02,.02)})}}))
  k.use('clear',()=>on(k,[p1,sea],[p0,sea],B,l=>{for(const [a,b] of holes)k.quad([l-b,.95,-.07],[l-a,.95,-.07],[l-a,2.15,-.07],[l-b,2.15,-.07])}))
  for(let x=148.5;x<163;x+=3.6){k.at({x,y:top,z:-11.9},()=>bowl(k,.16,{power:.95,reach:6}))}
  for(const [x,z,t] of [[150,-11,0],[152.2,-11,10],[155,-11.1,-10],[157,-10.9,0]])k.at({x,y:B,z,turn:t+180},()=>{wicker(k,{cover:'#b9553f'})});k.at({x:151.1,y:B,z:-11},()=>table(k,.6,.6,{round:true,flowers:true,next}));for(const x of [147.5,161.2,154])k.at({x,y:B,z:-10.6},()=>palm(k,1.8,next))}

  // ---- Boat deck under the stars
  k.zone('deck',{ambient:[.012,.014,.02],sky:[.05,.068,.11],sees:['stairs','gym','ship','bridge'],open:true,cube:.14})
  const X0=150.4,house=x=>x<175?8.7:7,rim=x=>along([[150,14.15],[206.9,14.1],[208.4,13.6],[210,10],[211.4,4]],x)
  k.use('deck',[.95,.9,.84],()=>{for(const s of [-1,1])for(let x=X0;x<211.3;x+=.9){const b=min(211.4,x+.9);for(const [p,q] of x<201.1?[[house(x+.1),rim]]:[[0,rim]]){const w0=p,w1=q(x),v1=q(b);const c=[[x,BOAT(x),s*w1],[b,BOAT(b),s*v1],[b,BOAT(b),s*w0],[x,BOAT(x),s*w0]];k.quad(...(s>0?c:c.reverse()))}}})
  // Side of the hull below the edge of the deck, rails, and the houses
  k.use('paint',WHITE,()=>{for(const s of [-1,1]){const P=(x,y)=>[x,y,s*(rim(x)+.02)];for(let x=X0;x<206;x+=3){const b=min(207,x+3),c=[P(x,BOAT(x)-.35),P(b,BOAT(b)-.35),P(b,BOAT(b)+.06),P(x,BOAT(x)+.06)];k.quad(...(s>0?c:c.reverse()))}}})
  const boats=[[168,9.1],[178.1,9.1],[188.3,9.1],[198.3,7.7]]
  const fence=(a,b,s)=>{k.use('paint',WHITE,()=>{const n=max(1,Math.round((b-a)/1.35));for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;k.pipe([[x,BOAT(x),s*14.02],[x,BOAT(x)+1.06,s*14.02]],.02,6)}for(const h of [.3,.56,.82])k.pipe([[a,BOAT(a)+h,s*14.02],[b,BOAT(b)+h,s*14.02]],.012,5)});k.use('oak',OAK,()=>k.pipe([[a,BOAT(a)+1.08,s*14.02],[b,BOAT(b)+1.08,s*14.02]],.038,7))}
  const open=[X0,...boats.flatMap(([x,l])=>[x-l/2-.5,x+l/2+.5]),206.9]
  for(const s of [-1,1])for(let i=0;i<open.length;i+=2)fence(open[i],open[i+1],s)
  /** A lifeboat under its cover, on the chocks below the davits. */
  const lifeboat=(x,l,s,name)=>k.at({x,y:BOAT(x),z:s*13.15},()=>{
    const wide=u=>1.36*sin(PI*min(1,max(0,.5+(u-.5)*.985)))**.42,keel=u=>.34+.5*abs(2*u-1)**4,gun=u=>1.52+.32*abs(2*u-1)**2.2
    k.use('paint','#f1efe8',()=>{for(const q of [-1,1])for(let j=0;j<9;j++){const h=(u,t)=>{const a=t*PI/2;return [(u-.5)*l,keel(u)+(gun(u)-keel(u))*(1-cos(a))**.9,q*wide(u)*sin(a)**.75]};k.sheet(18,1,(u,v)=>{const p=h(q>0?u:1-u,(j+v)/9);return [p[0],p[1],p[2]+q*.018*(1-v)*(j>0?1:0)]})}})
    k.use('oak',OAK,()=>{for(const q of [-1,1])k.pipe(Array.from({length:19},(_,i)=>{const u=i/18;return [(u-.5)*l,gun(u),q*wide(u)]}),.035,5)})
    k.use('cloth','#cfc6ae',()=>k.sheet(16,10,(u,v)=>{const q=1-2*v;return [(u-.5)*l*.99,gun(u)+.05+.36*(1-q*q)*sin(PI*u)**.5+.025*sin(u*40)*(1-q*q),q*(wide(u)+.03)]}))
    k.use('rope',()=>{for(const q of [-1,1]){for(let i=0;i<7;i++){const a=(i+1)/9,b=(i+2)/9;k.pipe(Array.from({length:6},(_,j)=>{const u=a+(b-a)*j/5;return [(u-.5)*l,gun(u)-.18-.16*sin(j/5*PI),q*(wide(u)+.03)]}),.011,4,{caps:false})}}})
    k.use('oak',[.6,.5,.42],()=>{for(const a of [-l*.27,l*.27]){k.box(a-.1,a+.1,0,.44,-.8,.8);for(const q of [-1,1])k.box(a-.08,a+.08,.1,.72,q*.62,q*.86)}})
    k.at({x:l*.36,y:1.18,z:-s*1.03,turn:s>0?180:0},()=>sign(k,name,.5,.24,{ground:'#f1efe8',ink:'#1c1d20',border:false}))
    for(const a of [-l/2+.55,l/2-.55]){const d=Math.sign(a)
      k.use('paint',WHITE,()=>{k.box(a-.1,a+.1,0,.16,-1.1,1);k.pipe([[a+d*.2,.1,-s*.1],[a+d*.2,1.1,-s*.35],[a+d*.2,2.35,-s*.2],[a+d*.12,3,s*.25],[a,3.15,s*.6]],t=>.1-.045*t,8,{round:.5});k.at({x:a+d*.2,z:-s*.4},()=>{k.box(-.07,.07,0,.95,-.3,.3);facing(k,0,.75,-s*.3,s>0?'z':'Z',()=>wheel(k,.19,{spokes:4,ink:'#55585b',stem:.05}))})})
      k.use('rope',()=>{for(const q of [-.05,0,.05])k.pipe([[a+q,3.02,s*.5],[a*.96+q,1.95,0]],.011,4,{caps:false})});k.use('oak',()=>{k.soft(a-.08,a+.08,2.85,3.08,s*.44,s*.6,.04);k.soft(a*.96-.08,a*.96+.08,1.86,2.08,-.07,.07,.04)})}
  })
  boats.forEach(([x,l],i)=>{for(const s of [-1,1])lifeboat(x,l,s,'S.S. TITANIC\n'+(7-2*i+(s<0?1:0)))})
  // Houses: gymnasium and stairs, then the officers' quarters
  const roof=31.95,win=(w=.55,h=.62)=>{k.use('brass',()=>frame(k,-w/2-.05,w/2+.05,-h/2-.05,h/2+.05,.05,.03));k.ghost(()=>k.use('glow',next()<.55?[1,.72,.4]:[.03,.035,.045],()=>k.quad([-w/2,-h/2,.008],[w/2,-h/2,.008],[w/2,h/2,.008],[-w/2,h/2,.008])))}
  for(const s of [-1,1]){
    const wall=(a,b,holes=[])=>k.use('paint',WHITE,()=>k.wall(...(s>0?[b,a]:[[a[0],-a[1]],[b[0],-b[1]]]),28.9,roof,holes.map(([p,q,c,d])=>s>0?[abs(b[0]-a[0])-q,abs(b[0]-a[0])-p,c,d]:[p,q,c,d]),{deep:.18}))
    const gate=[165.7-X0,167.1-X0,28.9,31.4];wall([X0,8.7],[175,8.7],[gate,...s>0?[[162.6-X0,163.5-X0,28.9,31.25],...[0,1,2,3,4].map(i=>[151.6-X0+i*2.1,153-X0+i*2.1,30.05,31.35])]:[]])
    k.use('paint',WHITE,()=>k.wall(...(s>0?[[175,7],[175,8.7]]:[[175,-8.7],[175,-7]]).reverse(),28.9,roof));wall([175,7],[201.2,7])
    k.use('paint',WHITE,()=>k.wall(...(s>0?[[201.2,0],[201.2,7]]:[[201.2,-7],[201.2,0]]).reverse(),29,roof))
    k.use('oak',OAK,()=>{for(const [a,b,z] of [[X0,175,8.7],[175,201.2,7]])k.pipe([[a,roof-1,s*(z+.1)],[b,roof-1,s*(z+.1)]],.028,6)})
    k.use('paint','#8b6a45',()=>{for(const [a,b,z] of [[X0,165.6,8.7],[167.2,175,8.7],[175,201.2,7]])k.box(a,b,BOAT(a)-.1,BOAT(a)+.16,s*z,s*(z+.03))})
    for(let x=178;x<200;x+=2.3)k.at({x,y:30.75,z:s*7.01,turn:s>0?0:180},()=>win());if(s<0)for(let x=152;x<164;x+=2.1)k.at({x,y:30.75,z:-8.71,turn:180},()=>win(.8,.8));for(const x of [169.3,171.2,173.1])k.at({x,y:30.75,z:s*8.71,turn:s>0?0:180},()=>win(.8,.9))
    for(const x of [182.5,192.6])k.at({x,y:BOAT(x),z:s*7.01,turn:s>0?0:180},()=>door(k,.8,1.9,{surface:'mahogany'}))
    for(const x of [156,164.4,168.4,177.4,186,194.5,200.4]){k.at({x,y:roof-.5,z:s*(house(x)+.02)},()=>facing(k,0,0,0,s>0?'Z':'z',()=>cage(k,{power:2.3,reach:10,ink:[1,.74,.45],body:'#e8e4d8'})))}
      // Straps over the joints of the plates with their rivets, a moulding under the roof, pipes of the electric light
    const clear=x=>![165.7,167.1,182.5,192.6,163].some(q=>abs(x-q)<.75)
    for(const [x0,x1,step,w] of [[X0+.6,174.5,2.1,8.7],[176.85,201,2.3,7]])for(let x=x0;x<x1;x+=step)if(clear(x)){k.use('paint',WHITE,()=>k.box(x-.05,x+.05,BOAT(x)+.16,roof-.12,s*w,s*(w+.012)));for(const d of [-.03,.03])rivets(k,[x+d,BOAT(x)+.25,s*(w+.012)],[x+d,roof-.2,s*(w+.012)],12,s>0?'Z':'z',.009)}
    k.use('paint',WHITE,()=>{for(const [a,b,w] of [[X0,175,8.7],[175,201.2,7]]){k.box(a,b,roof-.1,roof+.02,s*w,s*(w+.07));k.box(a,b,roof-.16,roof-.1,s*w,s*(w+.035))}})
    k.use('iron',[.8,.78,.72],()=>{for(const [a,b,w] of [[X0+.2,174.8,8.7],[175.2,201,7]])k.pipe([[a,roof-.27,s*(w+.03)],[b,roof-.27,s*(w+.03)]],.014,6)})
    for(const x of [161.3,179.15,189.5])k.at({x,y:BOAT(x)+1.05,z:s*(house(x)+.05),turn:s>0?0:180},()=>{const ring=(r,a=0,b=1,n=24)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*2*PI;return [r*cos(t),r*sin(t),0]})
      k.use('paint','#f2efe6',()=>k.pipe(ring(.29),.06,9,{caps:false}));k.use('paint','#9a2b22',()=>{for(let i=0;i<4;i++)k.pipe(ring(.29,i/4-.03,i/4+.03,4),.064,9)});k.use('rope',()=>{for(let i=0;i<4;i++)k.pipe(ring(.38,i/4,i/4+.25,8).map(([x,y],j)=>{const f=1-.1*sin(j/8*PI);return [x*f,y*f,.03]}),.01,5)})})
    // Benches and ventilators
    for(const x of [160,172.5,185.3])k.at({x:x+(x<165?-2:0),y:BOAT(x),z:s*(house(x)+.36),turn:s>0?0:180},()=>{k.use('oak',OAK,()=>{for(let i=0;i<5;i++)k.box(-.9,.9,.42,.45,-.2+i*.095,-.13+i*.095);for(let i=0;i<3;i++)k.box(-.9,.9,.55+i*.13,.64+i*.13,-.27,-.24)});k.use('iron',()=>{for(const x of [-.75,0,.75]){k.pipe([[x,0,.24],[x,.41,.22],[x,.42,-.22],[x,.95,-.29]],.016,5,{round:.05});k.pipe([[x,0,-.26],[x,.42,-.2]],.016,5)}})})
    for(const [x,z] of [[176.2,8.2],[201.8,8.9]])k.at({x,y:BOAT(x),z:s*z},()=>{k.use('paint',WHITE,()=>{k.lathe(0,0,[[.3,0],[.27,.05],[.27,1.5]],14);k.pipe([[0,1.45,0],[0,1.9,0],[.3,2.15,0]],t=>.27+.16*t,14,{round:.25,caps:false})});k.use('paint','#8f2f22',()=>k.ball(.27,2.13,0,.33,12))})
  }
  k.use('paint','#d9d6cb',()=>{k.ghost(()=>{k.quad([X0,roof,8.7],[175,roof,8.7],[175,roof,-8.7],[X0,roof,-8.7],{cut:2});k.quad([175,roof,7.1],[201.2,roof,7.1],[201.2,roof,-7.1],[175,roof,-7.1],{cut:2})})})
  k.use('paint',WHITE,()=>k.wall([X0,8.7],[X0,-8.7],28.9,roof));k.use('iron',()=>{for(const s of [-1,1])for(const h of [.5,1])k.pipe([[X0,BOAT(X0)+h,s*8.7],[X0,BOAT(X0)+h,s*14.1]],.025,6)})
  // Doorways of the stairs: a brass sill between deck and hall
  k.use('brass',()=>{for(const s of [-1,1])k.box(165.7,167.1,29.1,29.19,s*8.48,s*8.9)});k.use('paint',WHITE,()=>{for(const s of [-1,1])for(const x of [165.7,167.1])k.box(x-.01,x+.01,29.1,31.4,s*8.5,s*8.7)})
  // Funnels: the first two near, the others behind them
  k.zone('ship',{ambient:[.012,.014,.02],sky:[.05,.068,.11],sees:['deck'],open:true,cube:.5})
  k.ghost(()=>{
    for(const fx of [193.5,157.3,121.3,86]){const ell=(u,v)=>{const a=u*2*PI,y=roof-.2+(52.6-roof)*v,b=fx-(y-31)*.1;return [b+3.73*cos(a),y,-2.9*sin(a)]};k.use('steel',BUFF,()=>k.sheet(44,16,(u,v)=>ell(u,v*.79)));k.use('steel','#17171a',()=>{k.sheet(44,5,(u,v)=>ell(u,.79+v*.21),{both:true})});k.use('steel',BUFF,()=>{for(const v of [.25,.5,.72])k.sheet(44,1,(u,w)=>{const p=ell(u,v+w*.008),c=fx-(p[1]-31)*.1;return [c+(p[0]-c)*1.012,p[1],p[2]*1.012]},{})});k.use('iron',()=>{for(const a of [-1,1])for(const s of [-1,1])k.pipe([[fx-1.4+a*2.6,48,s*2],[fx-1+a*9,roof,s*7]],.03,4,{caps:false})});k.use('steel','#c9c6ba',()=>k.pipe([[fx+4,roof,1],[fx+2.1,51.5,1]],.16,8))}
    const half=x=>along([[.4,.3],[5,8.1],[20,11.8],[50,13.5],[75,14.1],[180,14.1],[200,13.6],[220,12.7],[230,12.1],[240,11],[250,8.9],[260,5.1],[265,2.6],[269,.1]],x),top=x=>along([[0,24.4],[32,23.9],[33,21.8],[52,21.5],[213,22],[229,22.6],[229.4,25.5],[269,26.9]],x)
    for(const s of [-1,1]){k.use('steel','#1b1c20',()=>k.sheet(70,4,(u,v)=>{const x=269*(s>0?u:1-u),y=9+(top(x)-9)*v;return [x,y,s*(half(x)-(1-v)*max(0,(x-200)/69)*2)]}));k.use('paint',WHITE,()=>{k.sheet(50,3,(u,v)=>{const x=s>0?60+151*u:211-151*u;return [x,21.4+(BOAT(x)-.3-21.4)*v,s*min(14.15,half(x)+.3)]})})
      for(const [y,a,b] of [[24.2,62,208],[27,62,206]])for(let x=a;x<b;x+=2.4){const on=next()<.6;k.use('glow',on?[.9,.62,.34]:[.02,.022,.03],()=>k.at({x,y,z:s*(min(14.15,half(x)+.3)+.02),turn:s>0?0:180},()=>k.quad([-.55,-.5,0],[.55,-.5,0],[.55,.5,0],[-.55,.5,0],{cut:9})))}
      for(const y of [18.9,16,13.4])for(let x=40;x<232;x+=2.7)if(next()<.55)k.use('glow',[.9,.62,.34],()=>k.at({x,y,z:s*(half(x)+.03),turn:s>0?0:180},()=>k.quad([-.16,-.16,0],[.16,-.16,0],[.16,.16,0],[-.16,.16,0],{cut:9})))}
    const deck=(a,b,y)=>k.sheet(Math.ceil((b-a)/3),4,(u,v)=>{const x=a+(b-a)*u,z=half(x)*.985;return [x,y,z-2*z*v]},{lie:true})
    k.use('deck',[.8,.76,.7],()=>{deck(211,229.4,21.4);deck(229.4,268.6,25.6);deck(0,32,24.2);deck(33,60,21.3);k.quad([60,28.8,14],[X0,28.8,14],[X0,28.8,-14],[60,28.8,-14],{cut:3})})
    k.use('paint',WHITE,()=>{for(const [a,b,w,h] of [[65,73,3,2.3],[80,95,8.6,1],[103,112,7,2.9],[115,129.5,3.2,2.5],[124.6,150.2,8.8,1]])k.box(a,b,28.8,28.8+h,-w,w,{skip:'y'});k.quad([211.2,21.4,-13],[211.2,21.4,13],[211.2,30,13],[211.2,30,-13]);k.quad([229.4,21.4,12],[229.4,21.4,-12],[229.4,25.6,-12],[229.4,25.6,12])})
    k.use('dark',()=>{for(const [x,y,w] of [[220.7,21.4,3],[228,21.4,2.4],[245,25.6,2.2]]){k.box(x-2,x+2,y,y+1,-w,w)}});k.use('iron',()=>{for(const z of [-1.4,1.4]){k.pipe([[249,25.9,z],[258,26,z*.5]],.11,6);k.lathe(250.5,z,[[.5,25.6],[.35,26],[.5,26.5],[0,26.6]],12)}k.pipe([[262,25.6,0],[262,29,0],[264,30,0],[266,29.5,0]],.14,7)})
    // Foremast with the crow's nest
    const mast=y=>[233-7.3*(y-25)/47.5,y,0];k.use('steel',BUFF,()=>{k.pipe([mast(25),mast(50),mast(72)],t=>.36-.22*t,12)});k.at({x:mast(42)[0]+.75,y:42},()=>k.use('steel',BUFF,()=>k.lathe(0,0,[[.3,-.1],[.85,0],[.9,1.15],[.85,1.15],[.8,.05],[0,.05]],18)));k.use('glow',[4,3.3,2.3],()=>k.ball(mast(47)[0]+.45,47,0,.16,8))
    k.use('iron',()=>{for(const s of [-1,1])for(const a of [-5,-2.5,0])k.pipe([mast(58),[231+a,25.6,s*11.3]],.03,4,{caps:false});k.pipe([mast(70),[262,26.5,0]],.025,4,{caps:false});for(const z of [-.6,0,.6])k.pipe([[mast(69)[0],69,z],[140,61,z*1.4],[48,70,z]],.02,4,{caps:false})})
  })

  // ---- Bridge and wheelhouse
  k.zone('bridge',{ambient:[.05,.05,.056],sky:[.035,.045,.07],sees:['deck','ship'],near:['deck'],open:true})
  const by=29.72;k.use('paint',WHITE,()=>{
    const ringW=[[201.3,4.2],[205,4.2],[206.4,2.5],[206.4,-2.5],[205,-4.2],[201.3,-4.2]],high=32.2
    for(let i=0;i<5;i++){const a=ringW[i],b=ringW[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=max(1,Math.round(l/.95)),gate=i===0||i===4;const holes=[];for(let j=0;j<n;j++){const p=l*j/n+.1,q=l*(j+1)/n-.1;holes.push(gate&&j===(i?n-2:1)?[p-.06,q+.06,by-.1,by+2.05]:[p,q,by+1.1,by+1.98])}k.wall(a,b,by-.15,high,holes,{deep:.09})}
    k.quad([201.28,by-.1,4.2],[201.28,by-.1,-4.2],[201.28,high,-4.2],[201.28,high,4.2]);k.ghost(()=>{k.box(201,210.2,high,high+.1,-8.6,8.6)})
  })
  k.use('clear',()=>{k.quad([206.35,by+1.1,2.4],[206.35,by+1.1,-2.4],[206.35,by+1.98,-2.4],[206.35,by+1.98,2.4])});k.use('mahogany',()=>{on(k,[201.29,-4.1],[201.29,4.1],by,l=>{for(let i=0;i<9;i++)frame(k,l*i/9+.05,l*(i+1)/9-.05,.15,1.95,.05,.015,.012);k.box(0,l,0,.12,0,.03);k.at({x:1.2,y:1,z:.01},()=>{k.soft(-.5,.5,-.1,0,0,.4,.02)})})})
  k.use('tread',[.5,.46,.42],()=>k.box(202.2,205.6,by-.02,by+.02,-1.6,1.6));k.use('tiles',()=>k.quad([201.3,by-.005,4.1],[206.3,by+.01,2.5],[206.3,by+.01,-2.5],[201.3,by-.005,-4.1]))
  // Woodwork of the wheelhouse: frames and panes of the windows, panels below, a rail for the hand, battens and beams of the ceiling
  {const ringW=[[201.3,4.2],[205,4.2],[206.4,2.5],[206.4,-2.5],[205,-4.2],[201.3,-4.2]],white=WHITE
  for(let i=0;i<5;i++){const a=ringW[i],b=ringW[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=max(1,Math.round(l/.95)),gate=i===0||i===4
    for(const face of [0,1])on(k,...face?[b,a]:[a,b],by,()=>{const z=face?.09:0
      for(let j=0;j<n;j++){const open=gate&&j===(i?n-2:1),m=l*(j+.5)/n,c=face?m:l-m,w=l/n-.2;if(open){k.use('mahogany',()=>{for(const s of [-1,1])k.box(c+s*(w/2+.06),c+s*(w/2+.13),0,2.05,z,z+.03);k.box(c-w/2-.13,c+w/2+.13,2.05,2.13,z,z+.03)});continue}
        k.use('mahogany',()=>{frame(k,c-w/2-.05,c+w/2+.05,1.05,2.03,.055,.03,z);if(!face)k.box(c-w/2-.07,c+w/2+.07,1.01,1.05,z,z+.07)});k.use('paint',white,()=>{frame(k,c-w/2-.03,c+w/2+.03,.2,.92,.05,.018,z);k.box(c-w/2+.1,c+w/2-.1,.33,.79,z,z+.01)})
        if(!face)k.use('clear',()=>k.quad([c-w/2,1.1,-.05],[c+w/2,1.1,-.05],[c+w/2,1.98,-.05],[c-w/2,1.98,-.05]))
      }
      k.use('mahogany',()=>{for(const [p,q] of gate?(()=>{const m=l*((i?n-2:1)+.5)/n,c=face?m:l-m,w=l/n/2;return [[0,c-w],[c+w,l]]})():[[0,l]])if(q-p>.05)k.box(p,q,0,.13,z,z+.025)});k.use('paint',white,()=>{k.box(0,l,2.2,2.26,z,z+.03);k.box(0,l,2.36,2.48,z,z+.06)})
    })}
  const wide=x=>x<205?4.15:4.2-(x-205)*1.214
  k.use('paint',white,()=>{for(let z=-4;z<4.1;z+=.2){const end=abs(z)<2.5?206.35:205+(4.2-abs(z))/1.214;k.box(201.3,end-.03,32.188,32.2,z-.006,z+.006)}for(const x of [202.2,203.1,204.3,205.3])k.box(x-.05,x+.05,32.06,32.2,-wide(x),wide(x))})
  // Speaking tubes with their whistles at the front, a barometer, and the four telephones on the after wall
  on(k,ringW[2],ringW[3],by,l=>{for(const c of [l/2-.95,l/2-.75,l/2+.75,l/2+.95])k.use('brass',()=>{k.pipe([[c,.0,.06],[c,.88,.06],[c,.97,.13]],.022,8,{round:.05});k.at({x:c,y:.97,z:.13,roll:50},()=>k.lathe(0,0,[[.022,0],[.05,.05],[.046,.055],[.02,.01]],14))})
    k.use('oak',OAK,()=>k.soft(l/2-.14,l/2+.14,2.02,2.18,0,.04,.01))})
  on(k,[201.29,-4.1],[201.29,4.1],by,()=>{for(let i=0;i<4;i++)k.at({x:2.05+i*.3,y:1.5,z:.02},()=>{k.use('mahogany',()=>k.soft(-.12,.12,-.2,.2,0,.09,.015));k.use('brass',()=>{facing(k,0,.08,.09,'Z',()=>k.lathe(0,0,[[.055,0],[.05,.03],[.03,.04],[.03,.06],[.055,.1],[.05,.1]],14));k.pipe([[.08,-.14,.12],[.08,.12,.12]],.016,7);facing(k,-.05,-.11,.09,'Z',()=>k.cyl(0,0,.018,0,.03,8))});k.use('dark',()=>k.pipe([[.08,-.14,.12],[.02,-.3,.1],[-.08,-.24,.06],[-.1,-.2,.04]],.006,5,{round:.05}))})
    k.at({x:7.35,y:1.6,z:.02},()=>{facing(k,0,0,0,'Z',()=>gauge(k,.13,{needle:70,ticks:20}))})})}
  // The wheel, the compass and the clocks
  k.at({x:204.3,y:by},()=>{k.use('brass',()=>{k.lathe(0,0,[[.3,0],[.26,.08],[.2,.2],[.17,.9],[.24,1],[.24,1.15],[0,1.18]],18)});k.at({y:1.02,x:-.24,tip:90},()=>{k.use('mahogany',()=>{k.pipe(Array.from({length:33},(_,i)=>[.5*cos(i/32*2*PI),.1,.5*sin(i/32*2*PI)]),.032,8,{caps:false});for(let i=0;i<8;i++){const a=i/8*2*PI+.2;k.pipe([[.1*cos(a),.1,.1*sin(a)],[.5*cos(a),.1,.5*sin(a)],[.7*cos(a),.1,.7*sin(a)]],t=>.018+.012*sin(t*PI*2)**2,7)}});k.use('brass',()=>{k.lathe(0,0,[[.13,.03],[.13,.14],[.05,.17],[0,.17]],14);k.cyl(0,0,.05,-.14,.1,10)})})})
  const binnacle=()=>{k.use('mahogany',()=>k.lathe(0,0,[[.28,0],[.24,.1],[.2,.2],[.19,1.02],[.24,1.08]],12));k.use('brass',()=>{k.lathe(0,0,[[.24,1.08],[.25,1.16],[.2,1.32],[.1,1.42],[0,1.44]],18);k.ball(0,1.47,0,.04,8)});k.use('iron',[.35,.1,.08],()=>{for(const s of [-1,1]){k.ball(0,1.13,s*.38,.11,12);k.pipe([[0,1.13,s*.2],[0,1.13,s*.38]],.03,8)}})}
  k.at({x:205.3,y:by},binnacle);k.at({x:208.2,y:by+.05},binnacle)
  on(k,[201.29,-4.1],[201.29,4.1],by,l=>{for(const [x,t] of [[l/2-.35,[11,10]],[l/2+.35,[11,10]]])k.at({x,y:1.72,z:.02},()=>{k.use('brass',()=>facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.17,0],[.18,.05],[.15,.06],[.145,.045]],20)));k.use('paint','#f2eede',()=>facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.15,.045],[0,.045]],20)));k.at({z:.046},()=>sign(k,'',.28,.28,{kind:'clock',time:t,clear:true}))});k.at({x:l/2+1.9,y:1.45,z:.02},()=>sign(k,'',.95,.68,{kind:'chart',border:false}));k.at({x:1.2,y:1.55,z:.02},()=>sign(k,'ICE REPORTED\n41° 50′ N   49° 52′ W',.55,.3,{ink:'#2a2622',ground:'#efe7cd'}))})
  k.at({x:203.4,y:32.18},()=>{k.use('brass',()=>k.lathe(0,0,[[.1,-.06],[.12,0]],12));k.ghost(()=>k.use('glow',[1.5,.9,.45],()=>k.lathe(0,0,[[0,-.12],[.08,-.06]],12)));k.lamp(0,-.22,0,[1.7,1.15,.68],{size:.15,reach:8})})
  k.at({x:202,y:32,z:3.2},()=>k.lamp(0,0,0,[.3,.2,.12],{size:.15,reach:4}));k.lamp(205.1,by+1.3,0,[.14,.1,.05],{size:.1,reach:2.5})
  // Telegraphs to the engine rooms, and the front of the bridge
  const telegraph=()=>{k.use('brass',()=>{k.lathe(0,0,[[.2,0],[.17,.06],[.075,.14],[.065,.9],[.1,.98]],14)});for(const s of [-1,1])facing(k,0,1.18,s*.02,s>0?'Z':'z',()=>{k.use('brass',()=>k.lathe(0,0,[[.25,0],[.25,.1],[.2,.115],[.19,.1]],22));k.use('paint','#f1ecd9',()=>k.lathe(0,0,[[.2,.1],[0,.1]],22));k.ghost(()=>k.at({y:.104,roll:-90},()=>sign(k,'',.38,.38,{kind:'telegraph',clear:true})))});k.use('brass',()=>{k.pipe([[0,1.18,.15],[.2,1.5,.15]],.014,6);k.ball(.2,1.5,.15,.035,8)})}
  for(const z of [-5.6,-3.4,3.4,5.6,0])k.at({x:z?207.9:209.2,y:BOAT(208),z,turn:-90},telegraph)
  {const front=[[207,14.15],[208.9,13.5],[210,10.2],[210.6,8],[211.4,3.2]],all=[...front,...front.map(([x,z])=>[x,-z]).reverse()],y=BOAT(208)-.3
  k.use('paint',WHITE,()=>{for(let i=0;i<all.length-1;i++){const a=all[i],b=all[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=max(1,Math.round(l/1.15));k.wall(a,b,y-2.5,y+2.85,Array.from({length:n},(_,j)=>[l*j/n+.12,l*(j+1)/n-.12,y+1.45,y+2.5]),{deep:.1})}
    for(const s of [-1,1]){k.box(206.6,206.7,y,y+2.86,s*12.9,s*14.1);k.ghost(()=>k.box(206.6,209.3,y+2.85,y+2.93,s*8.4,s*14.2));for(const x of [206.9,209.4])k.pipe([[x,y,s*8.2],[x,y+2.9,s*8.2]],.05,7)}});k.use('mahogany',()=>k.mould([[.02,1.35],[.12,1.37],[.12,1.42],[0,1.44]],all,y))}
  // The open bridge: panels below the windows, frames, posts with knees, beams under the roof, gratings to stand on
  {const front=[[207,14.15],[208.9,13.5],[210,10.2],[210.6,8],[211.4,3.2]],all=[...front,...front.map(([x,z])=>[x,-z]).reverse()],y=BOAT(208)-.3
  for(let i=0;i<all.length-1;i++)on(k,all[i],all[i+1],y,l=>{const n=max(1,Math.round(l/1.15));for(let j=0;j<n;j++){const a=l*j/n+.12,b=l*(j+1)/n-.12
    k.use('mahogany',()=>frame(k,a-.05,b+.05,1.45,2.55,.05,.03));k.use('paint',WHITE,()=>{frame(k,a-.04,b+.04,.48,1.27,.06,.02);k.box(l*j/n-.04,l*j/n+.04,.3,2.85,0,.05);k.plate([[l*j/n-.03,2.85],[l*j/n-.03,2.6],[l*j/n+.03,2.6],[l*j/n+.03,2.85]],0,.16,'z')})}
    k.use('paint',WHITE,()=>k.box(0,l,2.72,2.85,0,.07))})
  k.use('paint',WHITE,()=>{for(let z=-8.4;z<8.5;z+=.8)k.box(abs(z)<2.5?206.5:abs(z)<4.3?206.4:201.3,210.2,32.09,32.2,z-.035,z+.035);k.box(208.3,208.42,32.02,32.2,-8.6,8.6)})
  k.use('oak',[.9,.8,.68],()=>{for(const z of [-5.6,-3.4,3.4,5.6])k.at({x:208.75,y:BOAT(208)+.015,z},()=>{for(let i=0;i<8;i++)k.box(-.42+i*.12,-.36+i*.12,0,.035,-.5,.5);for(const q of [-.45,0,.45])k.box(-.42,.48,0,.025,q-.025,q+.025)})})}
  k.lamp(208.6,32,6,[.55,.4,.26],{size:.2,reach:7});k.lamp(208.6,32,-6,[.55,.4,.26],{size:.2,reach:7})

  // ---- Gymnasium
  k.zone('gym',{ambient:[.07,.066,.058],sees:['deck'],near:['deck']})
  {const y=29.15,top=31.8,x0=150.6,x1=164.5,z0=3.4,z1=8.5,wood={surface:'oak',ink:OAK,field:.8,dado:1.15,frieze:0,cornice:.08,wall:'paint',wallInk:'#eceadf'}
  k.use('lino','#8a8f7c',()=>k.quad([x0,y,z1+.2],[x1,y,z1+.2],[x1,y,z0],[x0,y,z0]));clad(k,x0,x1,z0,z1,top,'#f0eee6')
  const low=(a,b,openings=[])=>{k.use('paint','#eceadf',()=>k.wall(a,b,y,top,openings.map(o=>[o[0],o[1],y+o[2],y+o[3]])));const l=Math.hypot(a[0]-b[0],a[1]-b[1]);on(k,a,b,y,()=>k.use('oak',OAK,()=>{const holes=openings.filter(o=>o[2]<.5).map(o=>[l-o[1],l-o[0]]);let p=0;for(const [a,b] of [...holes,[l,l]].sort((u,v)=>u[0]-v[0])){if(a-p>.1){k.box(p,a,0,.95,0,.02,{skip:'z'});k.box(p,a,.93,1,0,.05,{skip:'z'});const n=max(1,Math.round((a-p)/.7));for(let i=0;i<n;i++)frame(k,p+(a-p)*i/n+.05,p+(a-p)*(i+1)/n-.05,.14,.86,.045,.016,.02)}p=b}}))};void wood
  low([x0,z1],[x1,z1],[[162.6-x0,163.5-x0,-.2,2.1],...[0,1,2,3,4].map(i=>[151.6-x0+i*2.1,153-x0+i*2.1,.9,2.2])]);low([x1,z1],[x1,z0]);low([x1,z0],[x0,z0]);low([x0,z0],[x0,z1])
  k.use('paint',WHITE,()=>{for(let i=0;i<5;i++)k.at({x:152.3+i*2.1,y:30.7,z:8.58},()=>{for(const s of [-1,0,1])k.box(s*.7-.02,s*.7+.02,-.65,.65,-.03,.03);for(const h of [-.65,.25,.65])k.box(-.7,.7,h-.02,h+.02,-.03,.03)})});k.use('clear',()=>{for(let i=0;i<5;i++)k.quad([151.6+i*2.1,30.05,8.58],[153+i*2.1,30.05,8.58],[153+i*2.1,31.35,8.58],[151.6+i*2.1,31.35,8.58])})
  for(const x of [152.5,156.2,160,163.2])k.at({x,y:top,z:5.9},()=>bowl(k,.2,{power:1.5,reach:7,metal:'brass'}))
  // Boarded walls above the oak, mouldings, beams and battens of the ceiling, bars to climb, weights on ropes
  const boards=(a,b,taken=[])=>on(k,a,b,y,l=>k.use('paint','#eceadf',()=>{for(let x=.18;x<l;x+=.18)if(!taken.some(([p,q])=>x>p&&x<q))k.box(x-.004,x+.004,1.02,2.5,0,.006);for(let x=0;x<l-.1;x+=l/Math.round(l/1.9))if(!taken.some(([p,q])=>x>p-.05&&x<q+.05))k.box(x,x+.09,1,2.5,0,.02);k.box(0,l,2.5,2.65,0,.05);k.box(0,l,2.44,2.5,0,.025)}))
  boards([x0,z1],[x1,z1],[...[162.6,...Array.from({length:5},(_,i)=>151.6+i*2.1)].map((p,i)=>[x1-p-(i?1.45:.95),x1-p+.05])]);boards([x1,z1],[x1,z0]);boards([x1,z0],[x0,z0],[[4,6.6],[11.6,12.5]]);boards([x0,z0],[x0,z1])
  k.use('paint','#f0eee6',()=>{for(const x of [152.9,155.2,157.5,159.8,162.1])k.box(x-.07,x+.07,top-.16,top,z0,z1);for(let z=z0+.2;z<z1;z+=.2)k.box(x0,x1,top-.008,top,z-.004,z+.004)})
  on(k,[x0,z0],[x0,z1],y,()=>{for(const c of [2.75,3.7]){k.use('oak',OAK,()=>{for(const s of [-1,1])k.box(c+s*.42-.03,c+s*.42+.03,0,2.42,.05,.17)});k.use('oak',[1.3,1.15,.95],()=>{for(let i=0;i<13;i++)k.pipe([[c-.42,.2+i*.175,.13],[c+.42,.2+i*.175,.13]],.018,7,{caps:false})})}})
  on(k,[x1,z1],[x1,z0],y,()=>{for(const c of [2.7,3.7])k.at({x:c},()=>{k.use('oak',OAK,()=>{k.box(-.2,.2,.1,2.3,.05,.08);k.box(-.24,.24,2.3,2.38,.03,.16)});k.use('iron',()=>{for(const s of [-1,1]){k.pipe([[s*.13,.1,.12],[s*.13,2.3,.12]],.01,6);k.at({x:s*.13,y:2.2,z:.16},()=>facing(k,-.012,0,0,'X',()=>k.lathe(0,0,[[.05,0],[.04,.012],[.05,.024]],14)));for(let i=0;i<6;i++)k.soft(s*.13-.055,s*.13+.055,.45+i*.062,.505+i*.062,.09,.16,.008)}});k.use('rope',()=>{for(const s of [-1,1])k.pipe([[s*.13,.82,.13],[s*.13,2.2,.13],[s*.13,2.2,.2],[s*.13,1.3,.2]],.007,5)});k.use('oak',[1.3,1.1,.9],()=>{for(const s of [-1,1])k.pipe([[s*.13-.06,1.28,.2],[s*.13+.06,1.28,.2]],.014,7)})})})
  const post=(x,z,h,r=.03)=>k.use('iron',()=>k.pipe([[x,0,z],[x,h,z]],r,8))
  // The electric camel and two horses
  const saddle=(camel)=>{k.use('paint','#2b2d30',()=>{k.soft(-.5,.5,0,.14,-.3,.3,.03);k.lathe(0,0,[[.16,.14],[.12,.3],[.1,.7]],12);k.soft(-.24,.24,.3,.62,-.16,.16,.03)});k.use('brass',()=>{wheelRim(.22);k.pipe([[.42,.1,0],[.42,1.15,0]],.02,7);k.pipe([[.42,1.12,-.25],[.42,1.12,.25]],.018,7)});k.use('leather','#7a4a28',()=>{if(camel){k.soft(-.38,.3,.72,.95,-.2,.2,.1,4);k.soft(-.42,-.3,.85,1.14,-.17,.17,.05,4);k.soft(.16,.28,.85,1.1,-.14,.14,.05,4)}else{k.sheet(10,8,(u,v)=>{const a=(v-.5)*PI*1.15;return [-.36+.68*(1-u),.68+.2*cos(a)+.1*(2*u-1)**2,.2*sin(a)*(1-.35*(1-u))]},{both:true})}for(const s of [-1,1])k.pipe([[0,.84,s*.17],[0,.78,s*.215],[.05,.42,s*.24]],.012,5)})},wheelRim=r=>k.at({z:.22,y:.46,roll:90},()=>{k.cyl(0,0,.022,-.08,.02,8);for(let i=0;i<4;i++){const a=i/4*2*PI;k.pipe([[0,0,0],[r*cos(a),0,r*sin(a)]],.009,5)}k.pipe(Array.from({length:21},(_,i)=>[r*cos(i/20*2*PI),0,r*sin(i/20*2*PI)]),.018,6,{caps:false})})
  k.at({x:153.3,y,z:5.2,turn:-90},()=>saddle(true));for(const x of [155.2,156.9])k.at({x,y,z:5.1,turn:-90},()=>saddle(false))
  // Two cycles before their dial
  for(const x of [161.9,163.4])k.at({x,y,z:4.7,turn:90},()=>{k.use('paint','#22262a',()=>{k.soft(-.55,.55,0,.06,-.18,.18,.02);k.pipe([[.35,.06,0],[.3,.8,0],[.34,1.05,0]],.024,7);k.pipe([[-.28,.06,0],[-.2,.95,0]],.024,7);k.pipe([[-.24,.5,0],[.32,.72,0]],.02,7);k.at({y:.42,x:.02,roll:90},()=>{k.pipe(Array.from({length:25},(_,i)=>[.3*cos(i/24*2*PI),0,.3*sin(i/24*2*PI)]),.026,7,{caps:false});for(let i=0;i<5;i++){const a=i/5*2*PI;k.pipe([[0,0,0],[.3*cos(a),0,.3*sin(a)]],.012,5)}})});k.use('iron',()=>{k.pipe([[.34,1.05,-.24],[.34,1.05,.24]],.015,6);k.pipe([[.02,.42,-.17],[.02,.42,.17]],.016,7);k.pipe([[.02,.42,-.16],[.14,.3,-.16],[.14,.3,-.27]],.014,6);k.pipe([[.02,.42,.16],[-.1,.54,.16],[-.1,.54,.27]],.014,6)});k.use('leather','#4a2e1e',()=>k.soft(-.34,-.06,.95,1.03,-.09,.09,.035))})
  k.at({x:162.6,y:y+1.85,z:3.42},()=>{facing(k,0,0,0,'Z',()=>gauge(k,.34,{rim:'oak',needle:10,ticks:20,red:180}));});
  // The rowing machine, clubs, weights and a punch ball
  k.at({x:158.9,y,z:6.9},()=>{k.use('oak',OAK,()=>{k.box(-1.1,1.1,.1,.16,-.14,.14);for(const x of [-1,1])k.box(x-.05,x+.05,0,.1,-.28,.28);k.soft(-.3,.02,.155,.25,-.16,.16,.02);k.box(-.95,-.89,.16,.5,-.16,.16)});k.use('iron',()=>{for(const s of [-1,1]){k.pipe([[.35,.16,s*.14],[.35,.42,s*.5]],.018,6);k.pipe([[.35,.42,s*.5],[-.5,.62,s*.16]],.018,7)}k.cyl(.9,0,.12,.16,.5,12)})})
  k.at({x:151.3,y,z:7.2},()=>{post(0,0,1.5,.025);k.use('iron',()=>k.lathe(0,0,[[.3,0],[.28,.05],[0,.07]],16));k.use('leather','#6b3a20',()=>k.ball(0,1.65,0,.15,14,.18))});k.at({x:157.9,y,z:3.5},()=>{k.use('oak',OAK,()=>{k.box(-.9,.9,.35,.4,0,.3);k.box(-.9,.9,.8,.85,0,.25);for(const x of [-.88,.88])k.box(x-.03,x+.03,0,.9,0,.3)});k.use('iron',()=>{for(let i=0;i<5;i++)k.at({x:-.7+i*.35,y:.47,z:.15},()=>{k.pipe([[0,0,-.1],[0,0,.1]],.015,6);for(const s of [-1,1])k.ball(0,0,s*.1,.065,10)})});k.use('oak',[1.3,1.1,.9],()=>{for(let i=0;i<7;i++)k.lathe(-.75+i*.25,.13,[[.05,.85],[.07,1],[.025,1.25],[.03,1.32],[0,1.34]],9)})})
  k.at({x:155.9,y:y+1.75,z:3.42},()=>{sign(k,'',2.2,1.15,{kind:'world',border:false});k.use('oak',OAK,()=>frame(k,-1.16,1.16,-.64,.64,.06,.03))})}

  // ---- Marconi room
  k.zone('marconi',{ambient:[.07,.06,.05],sees:[]})
  {const y=29.3,top=31.7,x0=177.1,x1=181.9,z0=-6.8,z1=-3.2
  k.use('lino','#7c6a52',()=>k.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]));clad(k,x0,x1,z0,z1,top,WHITE);const o={surface:'paint',ink:'#e9e4d6',field:.8,frieze:.1}
  panels(k,[x0,z1],[x1,z1],y,top,o);panels(k,[x1,z1],[x1,z0],y,top,o);panels(k,[x1,z0],[x0,z0],y,top,o);panels(k,[x0,z0],[x0,z1],y,top,o);k.at({x:177.6,y,z:z0+.02},()=>door(k,.78,2,{surface:'mahogany'}))
  // The bench of the operators
  k.use('mahogany',()=>{k.soft(178.6,181.9,y+.74,y+.79,z0,z0+.85,.02);for(const x of [178.7,180.2,181.75])k.box(x-.04,x+.04,y,y+.74,z0+.06,z0+.8);k.box(178.6,181.9,y+.55,y+.74,z0+.78,z0+.82)})
  k.at({y:y+.79,z:z0},()=>{
    k.at({x:179.4,z:.45},()=>{k.use('mahogany',()=>{k.soft(-.36,.36,0,.42,-.2,.2,.02)});k.use('dark',()=>k.box(-.33,.33,.03,.39,.2,.212));for(const s of [-1,1])facing(k,s*.17,.26,.212,'Z',()=>{k.use('brass',()=>k.lathe(0,0,[[.095,0],[.095,.012],[.07,.02],[.03,.03],[.03,.055],[0,.06]],16))});k.use('brass',()=>{for(let i=0;i<6;i++)facing(k,-.26+i*.104,.09,.212,'Z',()=>k.cyl(0,0,.014,0,.025,8));for(const s of [-1,1]){k.cyl(s*.1,.0,.045,.42,.5,12);k.at({x:s*.24,y:.42},()=>k.lathe(0,0,[[.055,0],[.055,.1],[0,.105]],12))}})})
    k.at({x:180.15,z:.58},()=>{k.use('mahogany',()=>k.soft(-.1,.1,0,.03,-.07,.07,.01));k.use('brass',()=>{k.pipe([[-.07,.05,0],[.08,.055,0]],.008,6);k.cyl(0,0,.018,.03,.07,8)});k.use('dark',()=>k.lathe(-.07,0,[[.025,.055],[.03,.07],[.012,.085],[0,.09]],10))})
    k.at({x:180.7,z:.5},()=>{k.use('dark',()=>{for(const s of [-1,1])k.at({x:s*.1,y:.03,tip:s*80},()=>k.lathe(0,0,[[.035,-.02],[.035,.015],[.02,.022],[0,.022]],12))});k.use('iron',()=>k.pipe([[-.1,.03,0],[-.09,.03,-.13],[.09,.03,-.13],[.1,.03,0]],.006,5,{round:.07}))});k.use('linen',()=>{for(const [x,z,t] of [[180.05,.35,8],[181.2,.55,-12],[181.45,.5,20]])k.at({x,z,turn:t,y:.002},()=>k.box(-.1,.1,0,.006,-.14,.14))})
    k.at({x:181.45,z:.3},()=>{k.use('brass',()=>{k.lathe(0,0,[[.08,0],[.07,.02],[.014,.05],[.014,.46]],12)});k.use('paint','#2f5a41',()=>k.lathe(0,0,[[.17,.33],[.06,.45],[0,.46]],16));k.ghost(()=>k.use('glow',[3,2.2,1.2],()=>k.ball(0,.34,0,.045,8)));k.lamp(0,.27,0,NIGHT.map(v=>v*.5),{size:.1,reach:3})})
  })
  on(k,[x1,z0],[x0,z0],y,()=>0);k.at({x:180.2,y:y+1.72,z:z0+.02},()=>{k.use('marble',[.55,.56,.58],()=>k.box(-.55,.55,-.42,.42,0,.05,{skip:'z'}));for(const [a,b] of [[-.3,.2],[.05,.2],[.37,.2]])k.at({x:a,y:b,z:.05},()=>facing(k,0,0,0,'Z',()=>gauge(k,.11,{needle:50+a*40})));k.use('copper',()=>{for(let i=0;i<5;i++){k.box(-.45+i*.2,-.42+i*.2,-.3,-.04,.05,.075);k.box(-.47+i*.2,-.4+i*.2,-.2,-.18,.07,.12)}})})
  // Clocks: ship's time and Greenwich
  for(const [x,t,n] of [[178.8,[11,10],'SHIP'],[179.3,[2,12],'NEW YORK +']]){if(n==='NEW YORK +')continue;k.at({x,y:y+1.85,z:z0+.03},()=>{k.use('oak',OAK,()=>facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.19,0],[.2,.05],[.16,.07],[.155,.05]],22)));k.use('paint','#f4f0e2',()=>facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.16,.05],[0,.05]],22)));k.at({z:.052},()=>sign(k,'',.3,.3,{kind:'clock',time:t,clear:true}))})}
  k.at({x:179.7,y,z:-5.45,turn:180},()=>chair(k,{arms:true,cover:'#3a2b22'}));k.at({x:181,y,z:-5.35,turn:200},()=>chair(k,{cover:'#3a2b22'}))
  // Pneumatic tube from the enquiry office
  k.use('brass',()=>{k.pipe([[181.6,y+.9,-3.5],[181.6,top,-3.5]],.05,10);k.lathe(181.6,-3.5,[[.08,y+.85],[.09,y+.95],[.05,y+1]],12)});k.use('rope',()=>k.sheet(14,4,(u,v)=>[181.3+.22*cos(u*2*PI)*(.8+.2*v),y+.3*v,-4+.22*sin(-u*2*PI)*(.8+.2*v)],{both:true}))
  k.at({x:178.2,y:y+.55,z:-3.2},()=>{k.use('mahogany',()=>{k.soft(-.9,.9,-.12,0,-.75,0,.02);k.box(-.95,-.9,-.5,.55,-.75,0);k.box(.9,.95,-.5,.55,-.75,0)});k.use('linen',()=>{k.soft(-.86,.86,0,.14,-.7,-.04,.05);k.soft(-.82,-.42,.12,.24,-.62,-.12,.05,4)});k.use('cloth','#7d2f2c',()=>k.soft(-.3,.87,.06,.165,-.72,-.03,.05,3))})
  k.at({x:179.5,y:top,z:-5},()=>bowl(k,.2,{power:1.6,reach:6}));k.at({x:181.86,y:y+1.5,z:-5,turn:-90},()=>{sign(k,'MARCONI\nINTERNATIONAL MARINE\nCOMMUNICATION CO. LTD.',.7,.34,{ground:'#22324a',ink:'#f0e6c8'})})}

  // ---- A cabin of the third class on deck E
  k.zone('steerage',{ambient:[.2,.18,.15],sees:[]})
  {const y=14.85,top=17.1,x0=30.2,x1=32.5,z0=7.1,z1=10.25
  k.use('lino','#8c6a4f',()=>k.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]));clad(k,x0,x1,z0,z1,top,WHITE,.5);k.use('pine',[1.15,1.15,1.15],()=>{for(const [a,b] of [[[x0,z1],[x1,z1]],[[x1,z1],[x1,z0]],[[x1,z0],[x0,z0]],[[x0,z0],[x0,z1]]])k.wall(a,b,y,top)});k.use('paint','#e8e6dc',()=>{for(const [a,b] of [[[x1,z1],[x1,z0]],[[x0,z0],[x0,z1]],[[x1,z0],[x0,z0]]])on(k,a,b,y,l=>{for(let x=.02;x<l;x+=.115)k.box(x,x+.108,0,top-y,0,.008,{skip:'z'})})})
  k.use('steel',WHITE,()=>{for(const x of [x0+.5,x1-.5])k.box(x-.04,x+.04,y,top,z1-.12,z1);for(const z of [7.6,8.6,9.6])k.box(x0,x1,top-.14,top,z-.03,z+.03)});k.at({x:31.35,y:y+1.55,z:z1},()=>{facing(k,0,0,0,'z',()=>{k.use('brass',()=>{k.lathe(0,0,[[.22,0],[.22,.04],[.17,.05],[.16,.03]],20);for(let i=0;i<4;i++)k.cyl(.2*cos(i*1.57+.8),.2*sin(i*1.57+.8),.018,.04,.07,7)});k.use('paint','#0b1018',()=>k.lathe(0,0,[[.165,.022],[0,.022]],18))})})
  // Two berths above each other on both sides
  for(const s of [-1,1])for(const h of [.5,1.42]){const x=s<0?x0+.03:x1-.73;k.use('iron',[1.4,1.4,1.4],()=>{for(const a of [x+.02,x+.68])for(const z of [7.95,9.95])k.pipe([[a,y,z],[a,y+1.75,z]],.018,6);for(const a of [x+.02,x+.68])k.pipe([[a,y+h-.06,7.95],[a,y+h-.06,9.95]],.016,6);const e=s<0?x+.68:x+.02;k.pipe([[e,y+h,8.3],[e,y+h+.2,8.35],[e,y+h+.2,9.5],[e,y+h,9.55]],.011,5,{round:.05})});k.use('cloth','#a9a394',()=>k.soft(x+.02,x+.68,y+h-.05,y+h+.07,7.95,9.95,.04));k.use('linen',()=>k.soft(x+.1,x+.6,y+h+.05,y+h+.15,9.5,9.85,.05,4));k.use('cloth','#8f2b27',()=>k.sheet(8,12,(u,v)=>[x+.01+.68*u,y+h+.085+.01*sin(u*8+v*9)-(u<.06||u>.94?.08:0),9.4-1.43*v]));k.at({x:x+.35,y:y+h+.1,z:8.7,roll:-90,turn:180},()=>sign(k,'WHITE STAR LINE',.44,.1,{ground:'#8f2b27',ink:'#e9dcc4',border:false}))}
  k.at({x:31.35,y,z:z1-.13,turn:180},()=>{k.use('mahogany',()=>{k.soft(-.3,.3,.0,.78,0,.34,.02);frame(k,-.25,.25,.08,.7,.05,.016,.34)});k.use('marble',()=>k.soft(-.32,.32,.78,.81,0,.38,.01));k.use('paint','#faf8f0',()=>k.lathe(0,.2,[[.06,.81],[.13,.84],[.17,.9],[.18,.91],[.165,.91],[.125,.855],[.05,.83],[0,.828]],16))});k.at({x:31.35,y,z:z0+.02},()=>door(k,.72,1.95,{surface:'paint',ink:WHITE}))
  k.at({x:31.35,y:top,z:8.5},()=>cage(k,{r:.08,power:3.6,reach:6,ink:[1,.82,.6]}));k.at({x:30.6,y,z:7.5},()=>{k.use('leather','#5b3a22',()=>k.soft(-.32,.32,0,.36,-.2,.2,.03));k.use('brass',()=>{for(const x of [-.2,.2])k.box(x-.02,x+.02,.01,.37,-.205,.205);k.box(-.04,.04,.24,.32,.2,.21)})});}

  // ---- Boiler room 6, where the side was opened first
  k.zone('boilers',{ambient:[.075,.062,.05],sees:[]})
  {const y=2,x0=194.6,x1=206.4,z=11.6,top=10.5,cy=4.6,r=2.32,cs=[-7.65,-2.55,2.55,7.65]
  k.use('tread',[.36,.34,.32],()=>k.quad([x0,y,z],[x1,y,z],[x1,y,-z],[x0,y,-z]));k.use('steel','#55524c',()=>{k.wall([x0,-z],[x0,z],y,top,cs.slice(0,3).map(c=>[z+c+2.55-.45,z+c+2.55+.45,y,y+1.2]));k.use('dark',()=>k.box(x0-1,x0-.9,y-.1,y+1.5,-z,z));k.use('coal',()=>{for(const c of cs.slice(0,3))k.quad([x0+.25,y,c+3.05],[x0+.25,y,c+2.05],[x0-.9,y+1,c+2.05],[x0-.9,y+1,c+3.05])});k.wall([x0,z],[x1,z],y,top);k.wall([x1,z],[x1,-z],y,top);k.wall([x1,-z],[x0,-z],y,top);for(let a=-z+1;a<z;a+=1.5){k.box(x0,x0+.14,y,top,a-.05,a+.05);k.box(x1-.14,x1,y,top,a-.05,a+.05)}for(let a=x0+.9;a<x1;a+=.9)for(const s of [-1,1])k.box(a-.05,a+.05,y,top,s*z,s*(z-.24))});clad(k,x0,x1,-z,z,top,'#2c2a28',1.5)
  k.use('steel','#4a4742',()=>{for(let a=x0+1;a<x1;a+=1.8)k.box(a-.06,a+.06,top-.35,top,-z,z)})
  for(const c of cs){
    k.use('steel','#6a665f',()=>{k.at({x:197.6,y:cy,z:c,tip:-90},()=>{k.lathe(0,0,[[0,0],[r-.12,0],[r,.14],[r,6],[r-.12,6.1],[0,6.1]],40)})})
    k.use('iron',[.55,.53,.5],()=>{for(let i=0;i<36;i++){const a=i/36*2*PI;facing(k,197.6,cy+(r-.2)*sin(a),c+(r-.2)*cos(a),'x',()=>k.lathe(0,0,[[.035,0],[.028,.02],[0,.028]],6))}})
    k.use('dark',()=>k.box(197.9,203.6,y,y+.5,c-1.3,c+1.3))
    // Three furnaces with their doors, the smoke box above
    for(const [dz,dy,i] of [[-1.28,-.75,0],[0,-1.2,1],[1.28,-.75,2]]){const on=(cs.indexOf(c)*2+i)%3;k.at({x:197.6,y:cy+dy,z:c+dz,turn:180},()=>k.at({turn:90},()=>{
      k.use('iron',[.6,.56,.52],()=>{facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.58,0],[.58,.08],[.5,.1]],22));if(on){k.soft(-.4,.4,-.3,.36,.06,.14,.03);for(const s of [-1,1])k.box(-.38,.38,s*.17-.02,s*.17+.02,.14,.17);k.pipe([[.3,-.08,.15],[.36,-.08,.22],[.36,.1,.22]],.014,5)}else{k.at({x:-.42,turn:-105},()=>k.soft(-.02,.78,-.3,.36,0,.08,.03))}k.soft(-.42,.42,-.56,-.36,.05,.2,.02)})
      if(!on){k.ghost(()=>{k.use('glow',[6,2.1,.35],()=>{k.quad([-.4,-.28,.101],[.4,-.28,.101],[.4,.33,.101],[-.4,.33,.101])});k.use('glow',[9,4.5,1],()=>{for(let j=0;j<9;j++)k.ball(-.32+j*.08,-.2+.06*((j*5)%3),.11,.07,6)})});for(let j=0;j<7;j++)k.flame(-.3+j*.1,-.24,.19,.34+.1*((j*3)%4),{wide:.26,ink:[7,3.2,.9]});k.lamp(0,0,.75,[5,1.55,.3],{size:.35,reach:11})}
      else k.ghost(()=>k.use('glow',[3.5,1,.15],()=>{for(const s of [-1,1])k.box(-.2,.2,s*.24-.008,s*.24+.008,.14,.1405)}))}))}
    k.use('steel','#3c3934',()=>{k.sheet(8,3,(u,v)=>{const w=1.75-.4*v;return [197.15+.2*v,cy+.45+3*v,c-w/1+2*w*u]},{both:true});for(const s of [-1,1])k.quad([197.15,cy+.45,c+s*1.75],[197.6,cy+.45,c+s*1.75],[197.6,cy+3.45,c+s*1.35],[197.35,cy+3.45,c+s*1.35]);k.pipe([[198.1,cy+3.3,c],[200.6,top+1,c*.55]],.9,18,{caps:false})})
    k.use('iron',()=>{for(const s of [-1,1]){k.box(197.08,197.19,cy+.6,cy+1.5,c+s*.75-.5,c+s*.75+.5);for(const q of [-.38,.38])for(const h of [.7,1.4])facing(k,197.08,cy+h,c+s*.75+q,'x',()=>k.lathe(0,0,[[.03,0],[.024,.025],[0,.03]],6));k.pipe([[197.05,cy+1.0,c+s*.75-.16],[197,cy+1.0,c+s*.75-.16],[197,cy+1.0,c+s*.75+.16],[197.05,cy+1.0,c+s*.75+.16]],.014,5)}});k.at({x:197.14,y:cy+1.95,z:c},()=>facing(k,0,0,0,'x',()=>gauge(k,.16,{needle:82,red:40})));k.use('clear',()=>k.cyl(197.05,c+.35,.018,cy+1.7,cy+2.2,8));k.use('brass',()=>{for(const h of [1.68,2.2]){k.cyl(197.05,c+.35,.03,cy+h,cy+h+.05,8);k.pipe([[197.05,cy+h+.025,c+.35],[197.24,cy+h+.025,c+.35]],.014,6)}})
    k.use('coal',()=>{for(const [x,q,h] of [[195.2,0,.75],[195.5,.9,.35]])k.lathe(x+next()*.2,c+q+2.4,[[.95*h/.6,y],[.6*h/.6,y+h*.5],[.18,y+h],[0,y+h*1.04]],11);for(let i=0;i<40;i++){const a=next()*6.28,q=.5+next()*1.5;k.ball(195.6+q*cos(a)*.5,y+.03,c+1.9+q*sin(a),.03+next()*.04,5)}})
  }
  // Shovels, slice bars, a barrow and the steam pipes
  for(const c of [-5.1,0,5.1]){k.use('iron',()=>{k.pipe([[196.9,y+.03,c-.3],[197.35,y+2,c-.25]],.016,6);k.pipe([[197,y+.03,c],[197.35,y+2.3,c]],.014,6)});k.at({x:196.2,y:y+.02,z:c+.5,turn:30},()=>{k.use('iron',()=>k.sheet(4,4,(u,v)=>[-.18+.36*u,.02+.06*(2*v-1)**2,-.14+.28*v],{both:true}));k.use('oak',()=>{k.pipe([[.18,.03,0],[1,.12,0]],.017,6);k.pipe([[1,.12,-.08],[1,.12,.08]],.016,6)})})}
  k.at({x:195.6,y,z:-9.8,turn:80},()=>{k.use('steel','#4d4a45',()=>k.sheet(12,3,(u,v)=>{const a=u*2*PI,q=.28+.14*v;return [q*1.3*Math.sign(cos(a))*abs(cos(a))**.5,.3+.4*v,-q*Math.sign(sin(a))*abs(sin(a))**.5]},{both:true}));k.use('coal',()=>k.lathe(0,0,[[.45,.55],[.3,.72],[0,.8]],10));k.use('iron',()=>{for(const s of [-1,1]){k.pipe([[-.3,.35,s*.2],[-1,.7,s*.28]],.018,6);k.pipe([[-.4,.3,s*.2],[-.45,0,s*.2]],.018,6)}k.at({x:.45,y:.16,roll:90},()=>k.lathe(0,0,[[.16,-.03],[.16,.03]],14))})})
  k.use('steel','#bdb8aa',()=>{for(const q of [-1,1])k.pipe([[196,top-.9,q*z],[196,top-.9,q*2]],.19,12);k.pipe([[196,top-.9,-z],[196,top-.9,z]],.16,12);for(const c of cs)k.pipe([[196,top-.9,c],[198.8,top-.9,c],[199.2,cy+r-.1,c]],.13,10,{round:.4})});for(const c of [-7.65,0,7.65])facing(k,196,top-.72,c,'Y',()=>wheel(k,.22))
  ladder(k,[195.1,y,10.6],[195.1,top,10.6],.4);for(const c of [-10,-5.1,0,5.1,10])k.at({x:195,y:6.6,z:c},()=>facing(k,0,0,0,'X',()=>cage(k,{power:1.7,reach:10,ink:[1,.72,.4],back:.42})));rivets(k,[x0+.01,y+2,-11],[x0+.01,y+2,11],60,'X')
  k.at({x:x0+.02,y:y+2.35,z:-3.85,turn:90},()=>k.at({z:.14},()=>sign(k,'BOILER ROOM No. 6',1.6,.28)));k.at({x:x0+.14,y:y+3,z:2.15,turn:90},()=>{k.use('iron',()=>{k.soft(-.35,.35,-.22,.22,0,.12,.02);for(const x of [-.25,.25])k.box(x-.025,x+.025,-.03,.03,-.15,.01)});k.ghost(()=>k.use('glow',[2.2,.3,.12],()=>k.quad([-.28,-.14,.122],[.28,-.14,.122],[.28,.14,.122],[-.28,.14,.122])));k.at({z:.124},()=>sign(k,'FULL',.5,.2,{clear:true,ink:'#1a0e0a'}))})}

  // ---- Ten past eleven: few are still about. The figures are invented.
  const folk=(zone,...list)=>{k.zone(zone);people(k,list)}
  folk('stairs',[[165.6,A,3.9],-60,{...evening,hold:'back',moustache:true},3],[[166.1,A,4.8],120,{...evening,hold:'rest',hair:'#8d8a84'},5])
  folk('reception',[[163.2,D,9.75],90,{...evening,hold:'rest',hair:'#6b4a30'},7],[[163.85,D,9.1],150,gown('#7d2f45',{hair:'#5b3a22'}),8])
  folk('dining',[[150.75,D,6.9],150,{...steward,hold:'give'},11],[[142.6,D,9.9],80,{...steward,hold:'work',hair:'#8a6a3c'},12])
  folk('bridge',[[203.47,by,0],0,{...navy,hold:'work',head:'fieldcap'},14],[[205.1,by,-2.55],15,{...navy,skirt:.56,hold:'back',moustache:true},15])
  folk('marconi',[[179.72,29.3,-5.5],90,{coat:['#1f2532','cloth'],collar:'#1f2532',modern:true,skirt:.84,legs:'#1f2532',wide:true,pose:'sit',hold:'work',hair:'#3a2618'},17])
  folk('boilers',[[196.55,2,-2.0],-15,{...stoker,hold:'work'},21],[[195.9,2,2.3],30,{...stoker,hold:'rest',coat:['#4d5560','cloth']},22])

  // ---- Doors between parts that one cannot walk between on foot
  k.link([[182.5,29.37,-7.75],[177.7,29.3,-6.1]],{inside:true})
  const done=k.done();done.sky={sun:[.3,-.4,-.7],zenith:'#04060d',horizon:'#0d1524',glow:'#000000',cloud:0,stars:1.5,sea:{level:SEA,deep:'#02060b',wave:.05}};done.start={at:[166.4,A,0],to:[172,28.1,0]};return done
}
