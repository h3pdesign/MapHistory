import {inValley} from './valley.js'
import town from './towns/falkenstein.js'
import {carpenter,F,front,spot} from './timber.js'
import {drum} from './facade.js'
import {turned} from './roofs.js'
import {scrollwork} from './scrollwork.js'
import {arc,BRICK,DARK,IRON,PAVING,PLAIN,PLASTER,ROCK,RUBBLE,SLATE,TILES,TURF,within,WOOD} from './kit.js'

// Falkenstein Castle in metres, x to the east, z to the south. The plan is that of the map of today. Heights and windows are read from
// aerial photographs whose cameras were solved together with that plan. The inner court lies at 1.2.
const RED='#b8573b',STONE='#b7a07c',PALE='#c9b48f',GREY='#a4937a',TRIM='#cdbb99',SLATEBLUE='#4c5564',GRASS='#7d8a4c',PAVE='#b3aa9c',TIMBER='#3a2d26',WHITE='#ece7da',OCHRE='#d2b78d',PINK='#b9826c',ROOFBRICK='#9d5a45',COURT_Y=1.2
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t),even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))

// Lines of the walls: [x, z, height of the top], left to right as seen from outside.
const WEST=[[-87.5,-50.9,-.5],[-85.2,-48.8,-.6],[-71.1,-26.4,-1.2],[-60.7,-5.8,-2],[-49.5,19.7,-3.2]],BACK=[[-6.2,-25,2.6],[-9.6,-29.2,2.5],[-16.3,-35.6,1],[-20.8,-36.9,.8]],BACK2=[[-63.9,-51.5,.6],[-67.4,-52.3,.5],[-82.6,-58.5,.2]]
const RING=[[-42.7,30.4,-4.2],[-40.8,30.5,-4.4],[-34.1,33.7,-4.2],[-22.8,34.7,-3],[-7,32.4,-3.6],[4.3,28.7,-3.6],[9,27,-3.6]],UPPER=[[-32,-23.4,.6],[-32.5,-19,.4],[-35,-2.7,.4],[-37.2,8.7,.7],[-33.4,17.5,1]],TERRACE=[[-31.6,25.3,3],[-27.8,26.4,3.1],[-15.4,22.3,3.8]]
const PARKING=[[39.9,-9.4,-6.6],[37.8,-17.9,-6.4],[35.3,-20.2,-6.6],[30.2,-24.6,-6.7],[22.9,-26.4,-6.7],[12.4,-31.6,-6.4],[1.9,-40.2,-6.2],[-4.6,-32.4,-5.8]],BARBICAN=[[43.8,27.2,-4.6],[55.2,23.8,-4.5],[57.3,22.1,-4.4],[58.2,19.2,-4.3],[57.2,15.4,-4.3],[54.5,12.9,-4.4],[50,10.3,-4.6],[44.5,8,-5],[41.6,3,-5.4]]
const flat=l=>l.map(([x,z])=>[x,z]),BASTION=[[-82.6,-58.5],[-84.6,-59],[-86.6,-58.5],[-88,-57.4],[-88.8,-56],[-89,-54.2],[-88.6,-52.5],[-87.5,-50.9]]
// Zones of the ground: the yard, the terrace before the castle, the road inside the ring wall, the lawn of the outer work.
const YARD=[...BASTION,...flat(WEST).slice(1),[-42.7,30.4],[-31.6,25.3],...flat(UPPER).reverse(),[-20.8,-36.9],...flat(BACK2).slice(0,-1)]
const HIGH=[...flat(UPPER),[-31.6,25.3],[-27.8,26.4],[-15,22.1],[-19,1.1],[-14.3,-16.1],[-6.2,-25],[-9.6,-29.2],[-16.3,-35.6],[-20.8,-36.9]]
const ROAD=[...flat(RING),[9.2,13.7],[-15,22.1],[-27.8,26.4],[-31.6,25.3]],LAWN=[...flat(BARBICAN),[36.4,25.8]]
const COURT=[[-10,5.7],[-10.7,1.4],[-9.2,-2.6],[-7.6,-6.5],[-6,-12.9],[4.4,-6],[8,-4],[16,4],[8.3,7],[6,5.8],[-3.8,8.7]],PARK=[...flat(PARKING),[18,-8]]
// Heights of the ground by single points in each zone and outside.
const YARDS=[[-84,-54,-.9],[-78,-48,-2.3],[-70,-40,-2.6],[-60,-34,-2.6],[-40,-29,-2.4],[-30,-28,-2],[-60,-14,-2.7],[-46,-12,-2.9],[-55,2,-3.4],[-41,4,-3.4],[-50,14,-3.8],[-42,12,-3.8],[-41,18,-4.6],[-39,24,-5.8],[-38,29,-6.4]]
const HIGHS=[[-29,-20,-.6],[-24,-10,-.6],[-19,-6,-.8],[-24,-30,-.6],[-14,-26,.2],[-28,-2,.2],[-21,3,1.2],[-34,6,.2],[-28,10,1.4],[-30,20,2],[-20,14,2.4],[-20,22,2.7]]
const ROADS=[[-38,28.6,-6.5],[-33,31,-6.4],[-27,31.4,-6.1],[-11,29.5,-5.9],[-1.5,25,-6.1],[7,23,-6.6],[-31,27,-5.2],[-28,27.6,-3.4],[-22,25.6,-3],[-14,23.6,-2.4],[-4,19.4,-2.8],[4,16.6,-3.6],[8.6,15.2,-4.6]],LAWNS=[[45,20,-5.4],[52,17,-5.3],[42,9,-5.8],[38,24,-6.2]]
const OUTSIDE=[[-93,-55,-9.4],[-90,-47,-9.6],[-84,-62.5,-8.8],[-76,-29,-12],[-65,-6.5,-13],[-53.5,20,-12.2],[-83,-29,-13.4],[-75,-14,-14.2],[-67.6,2.7,-14],[-67,-56,-7.6],[-45,-49,-7.2],[-21,-41,-6.8],[-9,-35,-6.8],[-3,-43,-9.6],[5,-44,-10.4],[14,-36,-10],[26,-31,-9.8],[36,-25.5,-9.6],
  [0,-29,-7.3],[12,-22,-7.5],[25,-14,-7.7],[31,-10,-7.9],[40,-3,-8],[59,-.8,-8.6],[30,3,-7.9],[29,14,-8],[23.6,20,-8],[12,23,-7.2],[14,29,-8.8],[34,20,-7.4],[33,28,-8.4],
  [19.5,12.5,-5.8],[14,15,-5.2],[24,6,-6.2],[22.6,-3,-6.8],[19.6,-9,-7.2],[11.5,-13,-7],[2,-18.6,-6.6],[-4,-26,-6.2],[2,-28,-7.3],
  [-44.5,34,-11],[-34,36.5,-11],[-22,38,-11],[-6,36,-10.8],[5,32,-9.8],[-59,21,-13.2],[-54,31,-13.4],[-44,40,-13.8],[-10,40,-13],[4,35,-10.6],[36,36,-10],[44,36,-10.2],[50,28.5,-9.2],[59.6,24,-8.7],[61,18,-8.5],[57,11,-8.4],[48,6.6,-8.2],[44.5,30,-9.6],
  [-104,-58,-20],[-90,-10,-23],[-78,20,-22],[-60,44,-21],[-20,54,-20],[10,50,-15],[40,50,-14],[70,34,-10],[80,10,-8.4],[70,-14,-10],[44,-34,-14],[14,-50,-16],[-20,-58,-17],[-60,-72,-18],[-92,-74,-19]]
const by=(list,x,z)=>{let s=0,w=0;for(const [a,b,y] of list){const q=1/((x-a)**2+(z-b)**2+.3)**2;s+=y*q;w+=q}return s/w}
const gap=(l,x,z)=>{let m=1e9;for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));m=Math.min(m,Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t))}return m}
/** Height of the ground as people walk on it, and the lines of retaining walls behind which the land itself drops. */
const ZONES=[[HIGH,HIGHS,[UPPER,TERRACE,BACK]],[YARD,YARDS,[WEST,BACK2,[...BASTION]]],[ROAD,ROADS,[RING]],[LAWN,LAWNS,[BARBICAN]]]
const zone=(x,z)=>ZONES.find(q=>within(q[0],x,z)),up_=(x,z)=>{const q=zone(x,z);return q?by(q[1],x,z):by(OUTSIDE,x,z)}
const EDGE=[...BASTION,...flat(WEST).slice(1),[-49.5,19.7],...flat(RING),[23.6,24],[36.4,32.8],[43,33.6],...flat(BARBICAN).slice(1),...flat(PARKING),[-6.2,-25],...flat(BACK).slice(1),...flat(BACK2)].filter((q,i,l)=>!i||Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>.05)
function land(x,z,n){
  if(within(COURT,x,z))return COURT_Y
  const q=zone(x,z);if(q)return Math.min(...q[2].map(l=>gap(l,x,z)))<3.5?Math.min(by(q[1],x,z)-4.6,q[0]===HIGH?-1.5:by(OUTSIDE,x,z)-1):by(q[1],x,z)
  const t=clamp((gap(EDGE,x,z)-16)/40);return by(OUTSIDE,x,z)*(1-t)+(n-1.5)*t
}
const GLADE=[[-150,-66],[-126,-110],[-66,-116],[-10,-100],[36,-86],[74,-56],[104,-28],[116,6],[110,54],[72,86],[20,88],[-34,98],[-90,80],[-130,20]]

function more(k,ground,p){
  const m=carpenter(k,{stone:TRIM,trim:TRIM,roof:SLATEBLUE,bar:'#3d3731',beam:TIMBER}),{loose,block,arch,pane}=m,S=scrollwork(k,m,ground,{wall:STONE,trim:TRIM,tile:RED,slate:SLATEBLUE}),{u:use,item,wall,roof,tip,up}=S
  const P=([x,z],y)=>[x,y,z],stone=(ink=STONE,kind=RUBBLE,o)=>({ink,kind,...o}),low=f=>Math.min(...[0,.5,1].map(t=>ground(...f.at(f.long*t,.6))))-1.5
  const win=(f,c,y,w,h,n=1,o={})=>pane(f,c,y,w,h,{n,gap:.14,frame:.17,deep:.4,bars:[1,2],ink:TRIM,...o}),dark=(f,c,y,w=.5,h=.6,kind='rect')=>[[f.at(c),y,kind,w,h,.6,'dark']]
  const gate=(f,c,y,w,h,kind='round',ink=TRIM)=>{loose(ink,PLAIN,()=>arch(f,c,y,y+h-w/2,w/2,.28,.08,10));return [[f.at(c),y,kind,w,h,.5,'door']]}
  const pass=(...a)=>gate(...a).map(q=>[...q.slice(0,-1),'dark'])
  const ridge=(a,b,y,ink=RED)=>loose(ink,PLAIN,()=>k.beam(P(a,y+.04),P(b,y+.04),.34,.2)),eave=(f,y,ink='#4a4d52')=>loose(ink,PLAIN,()=>block(f,-.3,f.long+.3,y-.22,y+.02,.34))
  /** Roof over four corners [a, b, c, d], a to b one long side: cut = metres the ridge ends stand back, 0 for a gable. */
  const saddle=(q,y,top,[ca,cb]=[0,0],{ink=RED,over=.45,y2=y}={})=>{
    const [a,b,c,d]=q,A=mid(a,d),B=mid(b,c),l=Math.hypot(A[0]-B[0],A[1]-B[1]),e=[(B[0]-A[0])/l,(B[1]-A[1])/l],s=[-e[1],e[0]],g=Math.sign((a[0]-A[0])*s[0]+(a[1]-A[1])*s[1])
    const o=(v,i,j)=>[v[0]+e[0]*i*over+s[0]*g*j*over,v[1]+e[1]*i*over+s[1]*g*j*over],r=[[A[0]+e[0]*(ca||-.15),A[1]+e[1]*(ca||-.15)],[B[0]-e[0]*(cb||-.15),B[1]-e[1]*(cb||-.15)]]
    const [oa,ob,oc,od]=[o(a,ca?-1:-.35,1),o(b,cb?1:.35,1),o(c,cb?1:.35,-1),o(d,ca?-1:-.35,-1)],dy=v=>v-.12
    roof([[P(oa,dy(y)),P(ob,dy(y)),P(r[1],top),P(r[0],top)],[P(oc,dy(y2)),P(od,dy(y2)),P(r[0],top),P(r[1],top)],...(ca?[[P(od,dy(y2)),P(oa,dy(y)),P(r[0],top)]]:[]),...(cb?[[P(ob,dy(y)),P(oc,dy(y2)),P(r[1],top)]]:[])],ink)
    ridge(r[0],r[1],top,ink);for(const [v,i,t] of [...(ca?[[oa,0,y],[od,0,y2]]:[]),...(cb?[[ob,1,y],[oc,1,y2]]:[])])loose(ink,PLAIN,()=>k.beam(P(v,t-.1),P(r[i],top),.24,.16));return r
  }
  /** A gable of rubble stone with a coping, f its face, E and T eaves and ridge. */
  const gab=(f,E,T,ops=[],{ink=STONE,base=-6}={})=>{const c=f.long/2;use(stone(ink),()=>front(k,f,[[0,base],[f.long,base],[f.long,E],[c,T],[0,E]],ops));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*(c+.05),-.15,E),spot(f,c,-.15,T+.06),.55,.2)})}
  const chimney=(x,z,y0,y1,turn=0,s=.6,ink='#a5593f')=>S.stack(x,z,y0,y1,s,turn,ink)
  const grass=(l,ink=GRASS)=>loose(ink,TURF,()=>l.forEach(q=>up(q)))
  /** A wall along [x, z, top] points, left to right as seen from outside; foot from the land before it, broken = how ragged its top is. band: width of the grass behind it. */
  const rampart=(line,{thick=1.3,ink=STONE,broken=.5,band=10.5,foot,holes=5,cover=GRASS}={})=>{
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],f=F(a,b),L=f.long,n=Math.max(1,Math.round(L/2.2)),top=j=>{const t=j/n;return a[2]+(b[2]-a[2])*t+Math.sin(j*2.7+a[0]*.7+i)*broken*.5+Math.sin(j*1.3+a[1])*broken*.5},y0=foot??Math.min(low(f),...[1,3,5].flatMap(o=>[0,.3,.6,1].map(t=>ground(...f.at(L*t,o))-1.2)))
      use(stone(ink),()=>{const e=j=>[j*L/n-(j?0:.05),top(j)];for(let j=0;j<n;j++){const [u0,h0]=e(j),[u1,h1]=e(j+1);k.quad(spot(f,u0,.12,y0),spot(f,u1,.12,y0),spot(f,u1,0,h1),spot(f,u0,0,h0));k.quad(spot(f,u1,-thick,y0+2),spot(f,u0,-thick,y0+2),spot(f,u0,-thick,h0),spot(f,u1,-thick,h1));k.quad(spot(f,u0,0,h0),spot(f,u1,0,h1),spot(f,u1,-thick,h1),spot(f,u0,-thick,h0))}
        for(const [u0,h,s] of [[0,top(0),1],[L,top(n),0]]){const q=[spot(f,u0,.1,y0),spot(f,u0,0,h),spot(f,u0,-thick,h),spot(f,u0,-thick,y0)];k.polygon(s?q:q.reverse())}})
      if(holes)loose('#2f2a25',DARK,()=>{for(let u=holes*.6;u<L-1;u+=holes)block(f,u-.16,u+.16,top(u/L*n)-2.3,top(u/L*n)-1.8,.1)})
      if(band)grass(Array.from({length:Math.ceil(L/4)},(_,j,q=Math.ceil(L/4))=>{const u0=j*L/q-(j?0:1.2),u1=(j+1)*L/q+(j===q-1?1.2:0),y=(u,o)=>[f.at(u,-o)[0],up_(...f.at(u,-o))+(o<band?.2:.02),f.at(u,-o)[1]];return [[thick-.1,3.4],...Array.from({length:Math.ceil((band-3.4)/2)},(_,i,q=Math.ceil((band-3.4)/2))=>[0,1].map(j=>3.4+(band-3.4)*(i+j)/q))].map(([a,b])=>[y(u0,a),y(u1,a),y(u1,b),y(u0,b)])}).flat(),cover)
    }
  }
  const corners=(f,y0,y1,ink=TRIM)=>S.quoins(f,y0,y1,[0,1],ink,.55)

  /** Points along a face as corners of a roof: u along the eaves, o out from the wall. */
  const at=(f,u,y,o=.4)=>spot(f,u,o,y-.1),hips=(list,ink=RED,w=.26)=>loose(ink,PLAIN,()=>list.forEach(([a,b])=>k.beam(a,b,w,.18)))
  const pipe=(f,u,y0,y1)=>loose('#8d8a80',PLAIN,()=>k.beam(spot(f,u,.14,y0),spot(f,u,.14,y1),.13,.13)),face_=stone(STONE)
  /** Merlons along the outer edge of a wall drawn by rampart(). */
  const crown=(line,{ink=STONE,step=2.1,w=1.15,h=.8,thick=.55}={})=>use(stone(ink),()=>{for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],f=F(a,b),n=Math.max(1,Math.round(f.long/step));for(let j=0;j<n;j++){const c=(j+.5)*f.long/n,y=a[2]+(b[2]-a[2])*c/f.long;block(f,c-w/2,c+w/2,y-.5,y+h+Math.sin(j*2.3+i)*.12,.02,-thick)}}})
  /** A storey of half-timbering on wall f from y0 to y1. lights: [[middle, width, casements]]; apron: 'x' crosses, 'v' dark triangles, below the windows; ends: beam ends that carry it. */
  const storey=(f,y0,y1,{ink=WHITE,kind=PLASTER,lights=[],sill=.9,h=1.35,apron,ends=true,out=0,step=1.15,beam=TIMBER,struts=true,ops=[]}={})=>{
    const g=out?f.part(0,f.long,out):f,n=Math.max(1,Math.round(g.long/step)),W=[...lights].sort((a,b)=>a[0]-b[0]),ys=y0+sill,yh=Math.min(ys+h+.05,y1-.2)
    wall(g,y1,[...W.flatMap(([c,w,q=2])=>win(g,c,ys,(w-.1*(q-1))/q-.04,h,q,{ink:beam,gap:.12,frame:.12,deep:.22,bars:[2,4]})),...ops],{ink,kind,y0})
    const free=u=>!W.some(([c,w])=>Math.abs(u-c)<w/2+.12)&&!ops.some(q=>Math.hypot(g.at(u)[0]-q[0][0],g.at(u)[1]-q[0][1])<q[3]/2+.15),posts=[...even(.1,g.long-.1,n+1).filter(free),...W.flatMap(([c,w])=>[c-w/2-.12,c+w/2+.12])].filter(u=>u>0&&u<g.long).sort((a,b)=>a-b)
    loose(beam,PLAIN,()=>{
      for(const [a,b] of [[y0,y0+.24],[y1-.22,y1]])block(g,0,g.long,a,b,.07,-.03);for(const y of [ys-.14,yh])if(!ops.length||y>ops[0][1]+ops[0][4])block(g,0,g.long,y,y+.13,.05,-.03)
      for(const u of posts)block(g,Math.max(0,u-.1),Math.min(g.long,u+.1),y0,y1,.05,-.03)
      const m_=Math.max(2,Math.round(g.long/.95)),r=(i)=>i*g.long/m_;if(apron)for(let i=0;i<m_;i++){const a=r(i)+.08,b=r(i+1)-.08,c=y0+.24,d=ys-.12;if(apron==='x'){k.beam(spot(g,a,.03,c),spot(g,b,.03,d),.14,.06);k.beam(spot(g,a,.03,d),spot(g,b,.03,c),.14,.06)}else for(const s of [0,1]){const o=s?b:a,e=s?a+(b-a)*.54:a+(b-a)*.46,t=[spot(g,o,.05,c),spot(g,e,.05,c),spot(g,o,.05,d)];k.polygon(s?t.reverse():t)}}
      if(struts)posts.forEach((u,i)=>{const v=posts[i+1];if(v&&v-u>.7&&v-u<1.7&&free((u+v)/2)&&i%4===1)k.beam(spot(g,i%8<4?u:v,.03,ys),spot(g,i%8<4?v:u,.03,y1-.2),.15,.06)})
      if(ends)for(let u=.3;u<g.long;u+=.95)block(g,u-.11,u+.11,y0-.32,y0,.04,-.4)
    });return g
  }
  /** A gabled house front that rises over the eaves E of wall f: middle c, width w, walls up to y1, point at T, its roof running back `back` metres. */
  const crossgable=(f,c,w,E,y1,T,back,{ink=WHITE,lights=[],top,out=.15,lattice}={})=>{
    const g=f.part(c-w/2,c+w/2,out),q=(u,o,y)=>spot(g,u,o,y);storey(g,E,y1,{ink,lights,sill:.85,h:Math.min(1.3,y1-E-1.15),apron:lattice?'v':'x',ends:!!lattice,struts:false})
    use({ink:lattice?WHITE:ink,kind:PLASTER},()=>front(k,g,[[0,y1],[w,y1],[w/2,T]],top?win(g,w/2,y1+.35,.42,.85,2,{ink:TIMBER,frame:.1,gap:.1,deep:.2}):[]))
    loose(TIMBER,PLAIN,()=>{for(const s of [-1,1])k.beam(q(w/2+s*(w/2+.15),.12,y1-.1),q(w/2,.12,T+.05),.26,.14);const H=T-y1;for(let i=1;i<(lattice?7:5);i++){const u=w*i/(lattice?7:5),t=y1+H*(1-Math.abs(u/w*2-1));if(lattice){const l=w*.5;for(const s of [-1,1]){const e=Math.max(0,Math.min(1,.62))*Math.min(l,(s>0?w-u:u));k.beam(q(u,.03,y1),q(u+s*e/2,.03,y1+e*H/w),.07,.04)}}else if(!top||Math.abs(u-w/2)>.6)block(g,u-.09,u+.09,y1,t-.1,.05,-.03)}if(!lattice)block(g,w*.2,w*.8,y1+H*.38,y1+H*.38+.14,.05,-.03)})
    for(const [a,b] of [[g.at(0,-back),g.at(0)],[g.at(w),g.at(w,-back)]])wall(F(a,b),y1,[],{ink:SLATEBLUE,kind:SLATE,y0:E-.2})
    roof([[q(-.3,.3,y1-.25),q(w/2,.3,T+.1),q(w/2,-back,T+.1),q(-.3,-back,y1-.25)],[q(w+.3,.3,y1-.25),q(w/2,.3,T+.1),q(w/2,-back,T+.1),q(w+.3,-back,y1-.25)]],SLATEBLUE)
  }
  const A_=y=>([x,z])=>[x,y,z],lattice2=(f,c,y,w,h)=>win(f,c,y,w,h,2,{ink:'#b0705a',gap:.18,bars:[3,5],frame:.2})

  /** The wing to the west: white outside, half-timbered towards the court, with the way in below it, and the northern arm with its white gable. */
  function west(){
    const w1=F([-6.2,-25],[-14.3,-16.1]),w2=F([-14.3,-16.1],[-19,1.1]),w3=F([-19,1.1],[-18.3,12.6]),E=8.6,T=13.4,white={ink:'#ddd5c4',kind:PLASTER}
    wall(w1,E,win(w1,9.7,6.5,.9,.9),{...white,y0:-8});wall(w2,E,[...win(w2,4.1,6.4,.6,.7),...win(w2,7.7,6.4,.75,.8),...win(w2,11,6.3,.8,1),...win(w2,16.3,5.9,.55,.6),...dark(w2,4.3,1.9,.45,.8),...dark(w2,5.1,1.3,.35,.5),...pass(w2,11.5,-1,1.7,2.6)],{...white,y0:-3});wall(w3,E,[...win(w3,2.6,4,.8,1),...win(w3,8,3.4,.8,1)],{...white,y0:-2})
    for(const f of [w1,w2,w3])eave(f,E);pipe(w2,6.9,-1,E)
    // Court side.
    const a=F([-9.9,5.7],[-10.6,1.4]),b=F([-10.6,1.4],[-5.9,-12.8]),Y=6
    wall(a,Y,[...lattice2(a,1.8,4,.75,1.35),...gate(a,1.5,1.2,1.1,2.2,'round','#a86a58')],{...stone(GREY),y0:-1});wall(b,Y,[...win(b,1.3,4,.75,1.35,2,{gap:.2,frame:.24}),...lattice2(b,3.9,4.1,.75,1.3),...win(b,6.9,4.3,.8,.9,1,{ink:TIMBER}),...pass(b,4.1,1.1,1.9,2.7,'round','#a86a58'),...dark(b,7.3,2.4,.25,.7),...S.gothic(b,11.8,2,1.15,2.9,{kind:'pointed',ink:TRIM,rim:.2})],{...stone(GREY),y0:-1})
    storey(a,Y,E,{ink:OCHRE,apron:'v',sill:.95,h:1.3,out:.35,lights:[[.9,1.3],[2.6,1.3]]});storey(b,Y,E,{ink:OCHRE,apron:'v',sill:.95,h:1.3,out:.35,lights:[[1.5,1.4],[6,1.4],[9.4,.7,1],[11.3,.7,1]]});eave(a,E,'#3b3a3a');eave(b,E,'#3b3a3a')
    crossgable(b,4.2,3.3,E,E+2.1,E+4.3,4.3,{ink:OCHRE,lattice:true,out:.5,lights:[[1.65,.8,1]]});crossgable(b,10.2,2.8,E,E+2.1,E+4.1,4.2,{ink:OCHRE,lattice:true,out:.5,lights:[[1.4,.7,1]]});m.sheds(b,E,T,4.4,[[1.2,10],[13,10]],{w:.95,h:.8,ink:'#59616e'});m.sheds(a,E,T,4.4,[[2.2,10.2]],{w:.85,h:.8,ink:'#59616e'})
    // Northern gable, its raking pier and the stone below.
    const g=F([-.5,-19.9],[-6.2,-25]),c=g.long/2,big=(f,u,y,w=1.9,h=2.3)=>win(f,u,y,w/3-.12,h,3,{ink:'#8a6a52',gap:.12,frame:.2,bars:[2,5]});wall(g,5.3,[...big(g,2.2,1.4),...win(g,2.5,-.9,.6,.6)],{...face_,y0:-9});use({ink:WHITE,kind:PLASTER},()=>front(k,g,[[0,5.3],[g.long,5.3],[g.long,E],[c,T],[0,E]],[...[2.1,4.9].flatMap(u=>win(g,u,6.4,.5,1.5,3,{ink:'#4a3a30',gap:.1,frame:.12,bars:[2,3]})),...win(g,c,9.6,.5,.9,2,{ink:'#4a3a30',frame:.1})]));loose('#8a7257',PLAIN,()=>{block(g,0,g.long,5.2,5.4,.12);block(g,.2,6.8,1,1.2,.08);for(const s of [-1,1])k.beam(spot(g,c+s*(c+.2),.1,E-.15),spot(g,c,.1,T+.05),.3,.14)});use(face_,()=>m.buttress(g,g.long-.5,1.2,-9,3.6,{out:2.4,low:5,cap:6}))
    const r=[[-3.3,-22.5],[-10,-14.6],[-14.7,1.2],[-13.1,9.6]].map(A_(T)),V=[-3.4,11.9,-15.4],s=SLATEBLUE;roof([[at(w1,-.35,E),at(w1,w1.long+.09,E),r[1],r[0]],[at(w2,-.09,E),at(w2,w2.long+.09,E),r[2],r[1]],[at(w3,-.09,E),at(w3,w3.long,E),r[3],r[2]],[at(b,0,E,.7),at(b,b.long,E,.7),r[1],r[2]],[at(a,0,E,.7),at(a,a.long,E,.7),r[2],r[3]],[spot(g,-.3,.3,E-.2),r[0],r[1],V],[at(b,b.long,E,.7),V,r[1]]],s);hips([[r[0],r[1]],[r[1],r[2]],[r[2],r[3]]],'#5d6675',.2);S.stack(-11.4,-9.2,12,14.9,.5,10);S.stack(-17,-1.4,10,13,.45,8,WHITE);S.stack(-5.6,-20.2,12,14.7,.5,40,WHITE);S.stack(-12.8,7,12.4,15.2,.5,10,'#a5593f')
    for(const [f,u,y] of [[w1,8.4,11],[w2,4,11.2],[w2,14.4,10.2],[w3,5,10.6]])S.box(f,u,y,[E,T,4.4],.6,.35,'#8a93a0')
  }

  /** The northern houses: stone below, brick between timbers above, the little oriel at the corner, and the timbered front towards the court. */
  function north(){
    const n1=F([18.2,-7.2],[11.7,-11.7]),n2=F([11.7,-11.7],[2.4,-16.7]),n3=F([2.4,-16.7],[-.5,-19.9]),Y=4.4,E=7.6,E2=7.3,big=(f,u,y,w=1.9,h=2.3)=>win(f,u,y,w/3-.12,h,3,{ink:'#8a6a52',gap:.12,frame:.2,bars:[2,5]})
    wall(n1,Y,[...win(n1,1.1,1,.9,1.2,1,{ink:'#7d6a55'}),...win(n1,6.2,2.3,.5,1.1,3,{ink:'#7d6a55',gap:.08})],{...face_,y0:-9});wall(n2,Y,[...win(n2,1.6,2.6,1,1),...dark(n2,4,2.8,.25,.6),...big(n2,6.9,1.4)],{...face_,y0:-9});wall(n3,Y,[...big(n3,2.2,1.4)],{...face_,y0:-9})
    storey(n1,Y,E,{ink:PINK,kind:BRICK,sill:.8,h:1.6,lights:[[2.6,1.1],[5.4,1.1]],beam:'#5b4438',step:1.7});storey(n2,Y,E2,{ink:PINK,kind:BRICK,sill:1.1,h:1.4,lights:[[2.6,.9,2],[7.1,1.9,3]],beam:'#5b4438',step:.95});storey(n3,Y,E2,{ink:PINK,kind:BRICK,sill:1.1,h:1.4,lights:[[1.7,.9,2]],beam:'#5b4438',step:.85});eave(n1,E);eave(n2,E2);eave(n3,E2);loose('#8a7257',PLAIN,()=>{block(n2,5.4,n2.long,.9,1.1,.08);block(n3,0,n3.long,.9,1.1,.08)});pipe(n1,7.7,-6,E);pipe(n2,10.3,-6,E2);pipe(n3,4.2,-6,E2);pipe(n1,.6,-6,E)
    // Court front on its stone foot, stairs and door.
    const c=F([-5.9,-12.8],[4.4,-5.9]),G=8.7;wall(c,2.5,[],{...stone(GREY),y0:-1});storey(c,2.5,5.6,{ink:WHITE,sill:1.7,h:.9,ends:false,step:.9,ops:[[c.at(6.9),2.5,'round',1.5,2.3,.4,'door']]});storey(c,5.6,G,{ink:OCHRE,sill:1.1,h:1.4,lights:[[2.4,.8,1],[8.6,.9,1]],out:.25,step:1.3});eave(c,G,'#3b3a3a');use({ink:TRIM,kind:PLAIN},()=>{for(let i=0;i<5;i++)k.solid(turned([c.at(5.4-i*.12,0),c.at(8.4+i*.12,0),c.at(8.4+i*.12,.9+i*.34),c.at(5.4-i*.12,.9+i*.34)]),0,2.5-i*.26)})
    const M=[8,12,-9],V=[-3.4,11.9,-15.4],K=[11,12.6,-2],X=[18.3,12.4,-1.6],s=SLATEBLUE;roof([[at(n2,-.1,E2),at(n2,n2.long,E2),V,M],[at(n3,0,E2),at(n3,n3.long+.1,E2),V],[at(c,0,G,.6),at(c,c.long,G,.6),M,V],[at(n1,0,E),at(n1,n1.long,E),M,K],[at(n1,0,E),K,X],[at(c,c.long,G,.6),K,M]],s);hips([[M,V]],'#5d6675',.2);m.sheds(n2,E2,12,4.2,[[3,8.8]],{w:.95,h:.8,ink:'#59616e'});S.box(n2,8,8.7,[E2,12,4.2],.5,.35,'#8a93a0');m.sheds(c,G,12,3.8,[[2.6,9.7],[8.2,9.7]],{w:.95,h:.65,ink:'#59616e'});S.stack(2.8,-12.4,11.4,13.4,.42,30)
    // Oriel turret on its corbel.
    const x=19.9,z=-6.6,r=1.25;use({ink:'#9a7f66',kind:PLASTER},()=>k.cone(x,z,.25,r,2.5,4,14));use({ink:PINK,kind:BRICK},()=>k.solid(arc(x,z,r,0,360,12).reverse(),4,7.4));loose('#5b4438',PLAIN,()=>{for(const [y,h] of [[4,.2],[5.2,.14],[6.9,.14],[7.25,.2]])k.cone(x,z,r+.07,r+.07,y,y+h,12);for(const [a,b] of arc(x,z,r+.03,0,360,12).slice(0,12))k.beam([a,4,b],[a,7.4,b],.14,.12)});loose('#3a4048',DARK,()=>{for(const b of [15,45,105,75]){const [a,c_]=arc(x,z,r+.05,b-9,b+9,1),q=[[a[0],5.4,a[1]],[c_[0],5.4,c_[1]],[c_[0],6.8,c_[1]],[a[0],6.8,a[1]]];k.quad(...q);k.quad(...q.reverse())}});onion(x,z,[[1.55,7.4],[1.35,7.9],[1.45,8.5],[1.2,9.2],[.55,9.8],[.2,10.3],[.05,11.4]],12)
  }
  const onion=(x,z,D,n=16,ink=SLATEBLUE)=>use({ink,kind:SLATE,loose:'roof'},()=>{for(let i=1;i<D.length;i++)k.cone(x,z,D[i-1][0],D[i][0],D[i-1][1],D[i][1],n)})

  /** The southern wing: high stone wall, half-timbering with crosses and two gables above it. */
  function south(){
    const f=F([-15,22.1],[9.2,13.7]),L=f.long,Y=8.1,E=12,T=17.7,T2=16.2,B=11.6
    wall(f,Y,[...win(f,3.9,5.4,.95,1.6,2,{gap:.2,frame:.22}),...win(f,8.5,5.4,.95,1.6,2,{gap:.2,frame:.22}),...win(f,5.4,2,.55,1.2,1,{ink:'#b0705a',frame:.2}),...win(f,9.1,1.9,.45,.9,1,{ink:'#b0705a',frame:.2}),...win(f,13.5,6.3,.5,1,1,{ink:'#b0705a',frame:.18}),...win(f,15.7,6.3,.5,1,1,{ink:'#b0705a',frame:.18}),...win(f,21.4,5.9,.8,1),...S.gothic(f,16.9,2.3,.9,1.6,{kind:'round',ink:TRIM,rim:.24})],{...face_,y0:-7});for(const u of [.15,6.3,B-.2])pipe(f,u,-2,Y)
    const fa=f.part(0,B),fb=f.part(B,L);storey(fa,Y,E,{apron:'x',sill:1.35,h:1.85,out:.3,lights:[[1.4,1],[3.9,2.4,3],[9.2,2.4,3]]});storey(fb,Y,E-.1,{apron:'x',sill:1.25,h:1.7,out:.3,lights:[[2.3,1.2],[5.3,.8,1],[7.3,.8,1],[9.6,1.1],[11.8,.7,1]]})
    crossgable(fa,3.1,5.3,E,14.3,17.6,5,{out:.35,top:true,lights:[[2.65,2.2,3]]});crossgable(fa,8.7,5.3,E,14.3,17.6,5,{out:.35,top:true,lights:[[2.65,2.2,3]]});eave(fb,E-.1)
    // White gable to the west.
    const w=F([-18.3,12.6],[-15,22.1]),l=w.long;use({ink:'#e6dfd0',kind:PLASTER},()=>front(k,w,[[0,-4],[l,-4],[l,E],[l/2,T],[0,10.6]],[...win(w,5,13.4,.7,.9),...win(w,3.4,10.4,.7,.8),...win(w,6.9,10.2,.7,.9),...win(w,4.4,6.6,.7,1)]));loose(TRIM,PLAIN,()=>{k.beam(spot(w,-.1,-.1,10.6),spot(w,l/2,-.1,T+.1),.5,.2);k.beam(spot(w,l+.1,-.1,E),spot(w,l/2,-.1,T+.1),.5,.2)})
    // Court front in three storeys, the uppermost with a green breastwork.
    const c=F([6,5.7],[-4.4,8.9]),D=1.2;storey(c,D,4.3,{ink:OCHRE,ends:false,sill:1.3,h:1.2,lights:[[1.6,1.1],[8.4,.9]],step:1.1,ops:[[c.at(4.6),D+.1,'rect',1,2.1,.4,'door']]});storey(c,4.3,7.2,{apron:'x',lights:[[1.3,.7,1],[3.3,.7,1],[7,.9],[9.4,.9]],sill:1.05,h:1.4,out:.3});storey(c,7.2,10.2,{apron:'x',lights:[[.8,.7,1],[2.1,.7,1],[3.6,.7,1],[6.7,.9],[9.2,.9]],sill:1.1,h:1.4,out:.55});loose('#3f5d4a',PLAIN,()=>{for(const y of [7.25,8.2])block(c,0,c.long,y,y+.14,.66)});eave(c,10.2,'#3b3a3a')
    for(const [a,b] of [[[8.3,7.2],[6,5.7]],[[10.1,8.9],[8.3,7.2]]])wall(F(a,b),10.4,[],{...stone(GREY),y0:0})
    const d=(u,o,y)=>{const [x,z]=f.at(u,-o);return [x,y,z]},s=SLATEBLUE;roof([[at(fa,-.3,E),at(fa,B,E),d(B,5,T),d(-.3,5,T)],[at(fb,0,E),at(fb,fb.long+.3,E),d(L+.3,5,T2),d(B,5,T2)],[d(L+.3,10.5,10.1),d(B,10.5,10.1),d(B,5,T2),d(L+.3,5,T2)],[d(B,10.5,10.1),d(-.3,10.5,10.3),d(-.3,5,T),d(B,5,T)]],s);use({ink:WHITE,kind:PLASTER},()=>{const q=F(d(B,0,0).filter((_,i)=>i!==1),d(B,10,0).filter((_,i)=>i!==1));front(k,q,[[.1,E],[10,10.4],[5,T]],[])});hips([[d(-.3,5,T),d(B,5,T)],[d(B,5,T2),d(L+.3,5,T2)]],'#5d6675',.2)
    const e=F(f.at(L),f.at(L,-9.6));use({ink:WHITE,kind:PLASTER},()=>front(k,e,[[0,8],[9.6,8],[9.6,10.4],[5,T2],[0,E]],[]))
    S.stack(...f.at(1,-5.6),16.8,19.2,.45,20,WHITE);S.stack(...f.at(L-1.6,-4.4),14.8,18.3,.55,20,WHITE);S.stack(...f.at(9.4,-6.4),15.6,18.7,.42,20);for(const [u,y] of [[14.6,14],[18.4,14],[22.6,14]])S.box(f,u,y,[E,T2,5],.6,.35,'#8a93a0')
  }

  /** The shield wall to the east, four metres thick, with small windows and a frieze of round arches, and the house beside it. */
  function shield(){
    const s2=F([10.1,15.3],[19.1,11.3]),q=F([19.1,11.3],[22.8,6.3]),e=F([22.8,6.3],[21.4,-2.9]),n=F([21.4,-2.9],[18.2,-7.2]),E=8.8,j=F([9.2,13.7],[10.1,15.3]);wall(j,10.6,[],{...face_,y0:-8});wall(s2,7.6,[],{...face_,y0:-9});storey(s2,7.6,10.5,{ink:'#d99a5c',sill:1,h:1.3,lights:[[4.6,.9,2],[7,.8,2]],out:.25,step:.95,beam:'#4b3a30'})
    wall(q,E,[...win(q,1.6,7.6,.5,.65),...win(q,4.2,7.6,.5,.65)],{...face_,y0:-9});wall(e,E,[1.9,3.9,6,7.9].flatMap(u=>win(e,u,7.6,.55,.65,1,{frame:.12})),{...face_,y0:-9});wall(n,E,[],{...face_,y0:-9});for(const f of [q,e,n]){eave(f,E);loose('#8a7860',PLAIN,()=>{for(let u=.35;u<f.long-.2;u+=.62)arch(f,u,6.7,6.9,.22,.1,.16,6);block(f,0,f.long,7.05,7.2,.18)});loose('#2f2a25',DARK,()=>{for(let u=.35;u<f.long-.2;u+=.62)block(f,u-.13,u+.13,6.35,6.85,.02)})}pipe(s2,8.8,-6,7.6)
    crossgable(s2,1.5,2.7,10.4,11.3,12.9,2.6,{ink:'#d9c29a',out:.3,lights:[]});const T=12.8,X=[18.3,12.4,-1.6],Y_=[17.2,T,5.4],Z=[9,14.6,9.6],K=[11,12.6,-2],Kb=[11,13.4,7.6],s=SLATEBLUE;roof([[at(e,-.13,E),at(e,e.long+.1,E),X,Y_],[at(n,-.1,E),at(n,n.long+.1,E),X],[at(q,0,E),at(q,q.long+.13,E),Y_],[at(s2,-.2,10.5),at(s2,s2.long+.2,10.5),Y_,Z],[X,K,Y_],[Y_,Kb,Z],[Y_,K,Kb]],s);hips([[X,Y_],[Y_,Z]],'#5d6675',.2);for(const [f,u,y,l] of [[e,4.6,10.4,E],[s2,5.4,12,10.5]])S.box(f,u,y,[l,T,4.6],.6,.35,'#8a93a0')
  }

  /** The round keep with its balustrade, white drum, slate dome and lantern. */
  function keep(){
    const x=10.7,z=2.6,r=5,ops=[[300,13.2,.7,.6],[285,16.9,.6,.5],[310,20,.45,.35],[262,10,.6,.5],[60,18.2,.4,.9],[200,14.6,.5,.4],[150,18.6,.45,.4]];use(stone('#a59681'),()=>k.solid(drum(x,z,r,ops.filter(q=>q[1]<14.2).map(q=>[q[0],q[2]+.4]),40).reverse(),0,14.2,{openings:ops.filter(q=>q[1]<14.2-.7).map(([b,y,w,h])=>[b,y,'rect',w,h,.6,'dark']),centre:[x,z],under:false}))
    use({ink:'#d8ceba',kind:PLASTER},()=>k.solid(drum(x,z,r+.02,ops.filter(q=>q[1]>14.2).map(q=>[q[0],q[2]+.4]),40).reverse(),14.2,21.6,{openings:ops.filter(q=>q[1]>14.2).map(([b,y,w,h])=>[b,y,'rect',w,h,.6,'dark']),centre:[x,z],under:false}))
    loose('#57483c',PLAIN,()=>{for(const y of [5.6,9,12.2,16.6])k.cone(x,z,r+.1,r+.1,y,y+.16,40);k.cone(x,z,r+.05,r+.3,21.4,21.65,40);k.cone(x,z,r+.3,r+.3,21.65,21.8,40)});loose('#6d5d4b',PLAIN,()=>{for(let i=0;i<24;i++){if(i%8>5)continue;const [a,b]=arc(x,z,r+.25,i*15,i*15+1,1)[0],[c,d]=arc(x,z,r-.2,i*15,i*15+1,1)[0];k.beam([c,20.5,d],[a,20.5,b],.3,.36)}})
    loose('#b9ae98',WOOD,()=>{for(const y of [22.2,22.85]){const l=arc(x,z,r+.12,0,360,28);l.forEach((q,i)=>{const o=l[(i+1)%l.length];if(Math.hypot(q[0]-o[0],q[1]-o[1])>.01)k.beam([q[0],y,q[1]],[o[0],y,o[1]],.12,.1)})}for(const [a,b] of arc(x,z,r+.12,0,360,14).slice(0,14))k.beam([a,21.7,b],[a,22.95,b],.14,.14)})
    use({ink:'#d8ceba',kind:PLASTER},()=>k.solid(drum(x,z,3,[[20,1.1],[110,.9],[200,1.1],[290,.9]],28).reverse(),21.6,24.8,{openings:[[20,21.8,'rect',.8,1.9,.3,'dark'],[110,22.6,'rect',.6,.9,.3,'dark'],[200,21.8,'rect',.8,1.9,.3,'dark'],[290,22.6,'rect',.6,.9,.3,'dark']],centre:[x,z],under:false}))
    onion(x,z,[[3.45,24.7],[3.2,25.1],[3.15,26],[2.95,26.9],[2.55,27.7],[2,28.3],[1.55,28.7]],24);use({ink:'#596271',kind:SLATE},()=>k.solid(arc(x,z,1.42,22.5,382.5,8).reverse(),28.6,32));loose('#c9c6bb',PLAIN,()=>k.cone(x,z,1.6,1.55,28.6,28.85,16));loose('#2c3036',DARK,()=>{for(let i=0;i<8;i+=2){const [a,b]=arc(x,z,1.36,i*45-13,i*45+13,1),q=[[a[0],29.8,a[1]],[b[0],29.8,b[1]],[b[0],31.2,b[1]],[a[0],31.2,a[1]]];k.quad(...q);k.quad(...q.reverse())}});onion(x,z,[[1.8,31.9],[1.62,32.4],[1.5,33],[1.15,33.7],[.55,34.2],[.18,34.6],[.1,35.6]],16)
    loose('#8f8a7a',IRON,()=>{k.cone(x,z,.1,.34,35.5,35.8,10);k.cone(x,z,.34,.1,35.8,36.1,10);k.beam([x,36,z],[x,38,z],.08,.08);k.beam([x-.7,37.4,z],[x+.8,37.4,z],.1,.34)})
  }

  /** The two stair towers of the court, the well house. */
  function stairs(){
    const V=[[-5.8,6.9],[-7.7,5.4],[-9.9,5.7],[-11,7.8],[-10.6,9.8],[-8.7,11.1],[-6.5,10.6],[-5.4,9]],fs=S.sides([...V].reverse()),E=14.6,brick={ink:'#ab8873',kind:RUBBLE}
    fs.forEach((f,i)=>{const open=f.n[1]<.2;wall(f,E,open?[...win(f,f.long/2,12.4,.75,1.1,1,{frame:.2}),...(f.n[0]>.1&&f.n[1]<-.4?[...gate(f,f.long/2,1.5,1.2,2.6),...win(f,f.long/2,6.6,.8,1.2,1,{frame:.2})]:f.n[1]<0?win(f,f.long/2,8.4,.7,1,1,{frame:.2}):[])]:[],{...brick,y0:0});if(f.n[0]>.1&&f.n[1]<-.4)loose(TRIM,PLAIN,()=>{const c=f.long/2;for(const s of [-1,1]){block(f,c+s*.95-.16,c+s*.95+.16,1.3,3.9,.24);block(f,c+s*.95-.22,c+s*.95+.22,3.9,4.15,.3)}block(f,c-1.2,c+1.2,4.3,4.65,.34);arch(f,c,4.65,4.75,.62,.22,.2,10);k.polygon(Array.from({length:12},(_,j)=>spot(f,c+Math.cos(j*Math.PI/11)*.62,.12,4.75+Math.sin(j*Math.PI/11)*.62)));S.ball(f,c,5.55,.05,TRIM);block(f,c-1.1,c+1.1,1.1,1.45,.9)});eave(f,E)})
    const O=[-8.1,8.3],R=(s,y)=>V.map(v=>P(mid(O,v,s),y)),a=R(1.22,E-.35),b=R(.62,E+1.7),tip_=[-8.1,18.4,8.3];roof(a.flatMap((q,i)=>{const j=(i+1)%8;return [[q,a[j],b[j],b[i]],[b[i],b[j],tip_]]}),SLATEBLUE);loose('#8f8a7a',IRON,()=>k.beam(tip_,[-8.1,20,8.3],.07,.07));S.stack(-9.4,11,13,17.2,.42,20)
    // Slender tower of brick and timber by the northern house, with a bridge to the keep.
    const x=5.7,z=-4.5,r=1.95,H=10.6,ring=arc(x,z,r,22.5,382.5,8).reverse();S.sides(ring.slice(0,8)).forEach((f,i)=>{wall(f,H,i%2?[...win(f,f.long/2,9,.6,.9,1,{ink:'#c9973c',frame:.1}),...(i===5?win(f,f.long/2,5.6,.6,.9,1,{ink:'#c9973c',frame:.1}):[])]:[],{ink:ROOFBRICK,kind:BRICK,y0:0});loose(TIMBER,PLAIN,()=>{for(const u of [0,f.long])block(f,u-.1,u+.1,.6,H,.06);for(const y of [2.4,4.6,6.8,8.7,10.4])block(f,0,f.long,y,y+.16,.06);if(!(i%2))for(const y of [2.6,6.9]){k.beam(spot(f,.1,.03,y),spot(f,f.long-.1,.03,y+1.8),.14,.06);k.beam(spot(f,.1,.03,y+1.8),spot(f,f.long-.1,.03,y),.14,.06)}})})
    onion(x,z,[[2.4,H-.15],[2,H+.7],[1.25,H+1.7],[.95,H+2.1]],8);loose('#59616e',PLAIN,()=>{for(const [a,b] of arc(x,z,.82,22.5,382.5,8).slice(0,8))k.beam([a,H+2,b],[a,H+3.3,b],.16,.16)});loose('#7f97a6',DARK,()=>k.solid(arc(x,z,.74,22.5,382.5,8).reverse(),H+2,H+3.3));onion(x,z,[[1.15,H+3.2],[1.05,H+3.7],[.7,H+4.3],[.12,H+4.7],[.05,H+5.4]],8);loose('#6f6a5c',IRON,()=>{k.beam([x,H+5.3,z],[x,H+6.6,z],.07,.07);k.cone(x,z,.16,.16,H+5.7,H+5.95,8)})
    const g=F([6.4,-2.9],[7.9,-1.2]);storey(g,6.4,9.2,{ink:ROOFBRICK,kind:BRICK,ends:false,sill:1.2,h:1,lights:[[1.1,.9,2]],step:.8});roof([[at(g,-.4,9.2,.5),at(g,g.long+.4,9.2,.5),[10,10.6,-2],[8,10.6,-3.6]]],SLATEBLUE)
    // Well house: four posts, arches and a bent slate roof.
    const wx=1.6,wz=1.4,d=1.35,y=COURT_Y,q=(s,v)=>arc(wx,wz,s,35,395,4).slice(0,4).map(o=>P(o,v));loose('#8b7a66',WOOD,()=>k.solid(arc(wx,wz,2.4,12.5,372.5,8).reverse(),y,y+.35));loose('#3b332d',PLAIN,()=>{const lo=q(d*1.3,y+.3),hi=q(d*1.3,y+2.7);lo.forEach((o,i)=>{const n=hi[(i+1)%4];k.beam(o,hi[i],.24,.24);k.beam(hi[i],n,.28,.24);const h=mid(hi[i],n);for(const e of [hi[i],n])k.beam([e[0],y+1.6,e[2]],mid(h,e,.35).map((v,j)=>j===1?y+2.6:v),.16,.16);k.beam(mid(o,lo[(i+1)%4],0).map((v,j)=>j===1?y+1:v),lo[(i+1)%4].map((v,j)=>j===1?y+1:v),.14,.14)})});const A=q(2.3,y+2.7),B=q(1.1,y+3.6),t=[wx,y+5,wz];roof(A.flatMap((o,i)=>{const j=(i+1)%4;return [[o,A[j],B[j],B[i]],[B[i],B[j],t]]}),'#6d7580');loose(GREY,RUBBLE,()=>k.solid(arc(wx,wz,.9,0,360,12).reverse(),y+.3,y+1.15))
  }

  /** The gate tower called the crooked gate, with the brick hall of 1856 above the passage, and the long shed beside it. */
  function crooked(){
    const A=[-48.7,20.4],B=[-47.4,24],C=[-42.3,30],D=[-32.7,25.5],G=[-30.8,23.2],H=[-33.1,17.9],I=[-40.6,21.1],J=[-42.4,17.1],E=5.1,Y=.5,br={ink:'#a9553f',kind:BRICK,y0:Y},W=(f,c)=>win(f,c,1.7,.62,2.1,3,{ink:'#3d332c',gap:.1,frame:.12,deep:.25,bars:[2,3]})
    const bc=F(B,C),cd=F(C,D),dg=F(D,G),gh=F(G,H),hi=F(H,I),ij=F(I,J),ja=F(J,A),ab=F(A,B)
    wall(bc,Y,[...win(bc,3.6,-1.4,.7,1.1,1,{ink:'#a9553f'})],{...face_,y0:-15});wall(cd,Y,[...S.gothic(cd,5.2,-2.6,.8,1.5,{kind:'round',ink:'#a9553f',rim:.2}),...pass(cd,5.2,-6.7,2,2.9)],{...face_,y0:-12});wall(dg,Y,[],{...face_,y0:-8});wall(gh,Y,[],{...face_,y0:-5})
    wall(bc,E,W(bc,3.8),br);wall(cd,E,W(cd,5.4),br);wall(dg,E,[],br);wall(gh,E,win(gh,3,1.9,.8,1.4,2),br);loose('#8f4634',PLAIN,()=>{for(const f of [bc,cd,dg])for(let u=.25;u<f.long;u+=.46)block(f,u-.12,u+.12,Y-.28,Y+.12,.14)});for(const f of [bc,cd,dg,gh])loose('#8f4634',PLAIN,()=>block(f,0,f.long,Y+.05,Y+.25,.16))
    for(const [f,l,y0] of [[hi,[[2,1],[5.4,1]],-6],[ij,[[2.2,.9]],-6],[ja,[[3.4,1]],-6],[ab,[[1.9,1]],-14]]){wall(f,-3,f===hi?pass(f,5.6,-5.4,2,2.3):[],{...face_,y0});storey(f,-3,1.1,{ink:'#b5614a',kind:BRICK,lights:l,sill:1.4,h:1.4,ends:false,step:1});storey(f,1.1,E,{ink:'#b5614a',kind:BRICK,lights:l,sill:1.4,h:1.4,ends:false,step:1})}for(const f of [bc,cd,dg,gh,hi,ij,ja,ab])eave(f,E)
    const e=(f,u)=>at(f,u,E,.5),T=[-41.2,9,24.6],T2=[-36.6,9,22.6],U=[-45,7.6,20.8],s=SLATEBLUE;roof([[e(bc,-.25),e(bc,bc.long+.3),T],[e(cd,-.3),e(cd,cd.long+.25),T2,T],[e(dg,-.25),e(dg,dg.long+.25),T2],[e(gh,0),e(gh,gh.long),T2],[e(hi,0),e(hi,hi.long),T,T2],[e(ab,0),e(ab,ab.long),U],[e(bc,0),T,U],[e(ja,0),e(ja,ja.long),U],[e(ij,0),e(ij,ij.long),U,T]],s);hips([[T,T2],[T,U],[T,e(cd,-.28)],[T2,e(cd,cd.long+.25)],[U,e(ab,0)]],'#5d6675',.2);S.stack(-45.6,22.6,6.8,9.6,.5,20)
    // Shed with a sheet-metal roof on the outer wall.
    const q=[[-55.6,4.9],[-49.2,19.6],[-46.7,17.2],[-50.6,3.4]],h=S.sides(q),o=(i,y)=>P(mid([-50.6,11.4],q[i],1.07),y);h.forEach((f,i)=>wall(f,i===0?-2.4:-1.6,i===0?[3,6.5,8,11,12.6,14.4].flatMap(c=>win(f,c,-3.7,.8,.9,1,{ink:'#5a6a78',frame:.1})):i===2?[...win(f,4,-2.8,1.2,1),...gate(f,8,-3.8,1.1,2,'rect')]:[],{ink:'#7a6a58',kind:WOOD,y0:-6}));use({ink:'#8393a6',kind:PLAIN,loose:'roof'},()=>{const r=[o(0,-2.2),o(1,-2.4),o(2,-1.3),o(3,-1.1)];up([r[0],r[1],r[2]]);up([r[0],r[2],r[3]])});loose('#6f7f92',PLAIN,()=>{for(let i=0;i<=16;i++)k.beam(mid(o(0,-2.17),o(1,-2.37),i/16),mid(o(3,-1.07),o(2,-1.27),i/16),.07,.06)})
  }

  /** The two houses with red roofs in the outer yard, joined by a low building. */
  function yard(){
    const w=[[-66.3,-44.3],[-50.5,-38.7],[-47.8,-45.3],[-63.9,-51.5]],e=[[-44.5,-35.6],[-25.3,-29],[-20,-36.7],[-41.7,-43.1]],pl={ink:'#e2d6b8',kind:PLASTER,y0:-8},brown=(f,c,w_,h=2.2)=>[[f.at(c),-2.75,'rect',w_,h,.2,'door']],lit=(f,l,y,w_=.6,h=.8)=>l.flatMap(c=>win(f,c,y,w_,h,1,{frame:.12}))
    const ws=S.sides(w),es=S.sides(e),E1=-.1,E2=.7
    wall(ws[0],E1,[...brown(ws[0],1.6,2.4),...lit(ws[0],[5.4,6.4],-1.7),...brown(ws[0],8.3,1.5),...lit(ws[0],[10.8,11.6,13,13.8],-1.6,.5,.7),...lit(ws[0],[15.6],-1.7)],pl);wall(es[0],E2,[...lit(es[0],[2.1,5,6.4,8.2,8.9,13,14.6,15.8],-1,.6,.8),...brown(es[0],3.6,1.1,2.2),...brown(es[0],11.5,1.1,2.4),...brown(es[0],18,1.1,2.5)],pl);wall(ws[2],E1,[],pl);wall(es[2],E2,lit(es[2],[4,9,15],-1.4,.6,.6),pl)
    for(const [f,E,T] of [[ws[1],E1,4.4],[ws[3],E1,4.4],[es[1],E2,5],[es[3],E2,5]])use({ink:pl.ink,kind:PLASTER},()=>front(k,f,[[0,-8],[f.long,-8],[f.long,E],[f.long/2,T],[0,E]],win(f,f.long/2,E+1.1,.8,1)))
    saddle(w,E1,4.4,[0,0],{ink:RED});saddle(e,E2,5,[0,0],{ink:RED});for(const f of [ws[0],es[0]])eave(f,f===ws[0]?E1:E2,'#8a5a45');m.sheds(ws[0],E1,4.4,3.6,[[4.6,1.4]],{w:5.6,h:1.1,ink:RED});m.sheds(ws[0],E1,4.4,3.6,[[12.4,1.4]],{w:3.4,h:1.1,ink:RED});m.sheds(es[0],E2,5,4,[[10,2.1]],{w:15,h:1.1,ink:RED})
    const l=F([-50.5,-38.7],[-44.5,-35.6]);wall(l,.1,[...lit(l,[1.5],-1.8,1,1),...brown(l,4.2,2.4,2)],pl);wall(F([-41.7,-43.1],[-47.8,-45.3]),.1,[],pl);loose('#8a8d92',PLAIN,()=>up([[-50.5,.12,-38.7],[-44.5,.12,-35.6],[-41.7,.12,-43.1],[-47.8,.12,-45.3]]));loose('#4a4f57',IRON,()=>{for(const y of [.6,1.1])k.beam(spot(l,0,-.1,y),spot(l,l.long,-.1,y),.06,.06);for(let u=0;u<=l.long;u+=.45)k.beam(spot(l,u,-.1,.1),spot(l,u,-.1,1.1),.05,.05)})
    // The round bastion at the tip with its open canopy of beams.
    const f0=[...BASTION];for(let i=1;i<f0.length;i++){const f=F(f0[i-1],f0[i]);wall(f,1.1,i%2?dark(f,f.long/2,-3.4,.3,.6):[],{...stone(PALE),y0:-16});loose('#a8936e',PLAIN,()=>{block(f,0,f.long,-.2,0,.22);for(let u=.3;u<f.long;u+=.62)block(f,u-.13,u+.13,-.6,-.2,.2)})}const mouth=F([-85.4,-49.4],[-80.4,-57.6]);crown(f0.map(([x,z])=>[x,z,1]),{ink:PALE,step:1.6,w:.95,h:.6});loose(PAVE,PAVING,()=>k.lid(turned([...f0,[-80,-57.4],[-85,-48.9]]),-.3));wall(mouth,-.3,[],{...face_,y0:-5});use({ink:GREY,kind:PLAIN},()=>k.stairs([-78.8,-51,-2.6],[-82.4,-53.6,-.3],2.2,{solidTo:-4}))
    loose('#8e8374',WOOD,()=>{const c=[-84,-54.4],o=(a,r)=>[c[0]+Math.sin(a/57.3)*r,c[1]-Math.cos(a/57.3)*r];for(let a=0;a<360;a+=30)k.beam(P(o(a,3.9),-.3),P(o(a,3.9),2.6),.18,.18);for(let a=0;a<360;a+=15)k.beam(P(o(a,.4),4.2),P(o(a,4.8),2.7),.13,.16);for(const [r,y] of [[1.3,3.9],[2.2,3.6],[3.1,3.3],[3.9,3.05],[4.7,2.8]])for(let a=0;a<360;a+=30)k.beam(P(o(a,r),y),P(o(a+30,r),y),.11,.12);k.beam(P(c,-.3),P(c,4.3),.26,.26)})
  }

  /** Walls of the three yards, the ruins of the oldest houses, the small gate and the work before the castle. */
  function walls(){
    rampart(WEST,{band:5,thick:1.2,broken:.25,cover:PAVE});crown(WEST);const o=F([-71.1,-26.4],[-49.5,19.7]);use(stone(PALE),()=>{for(const [u,w,y] of [[16,2.6,-4.2],[21.6,1.4,-4.6],[30.4,3.4,-4.4],[2,1.2,-4]])m.buttress(o,u,w,-18,y,{out:2.2,low:5,cap:2.4})})
    rampart(BACK.slice(0,3),{band:4.5,thick:1.2,broken:.6});rampart(BACK.slice(2),{band:4.5,broken:.2});crown(BACK.slice(2));crown(BACK.slice(1,3));rampart(BACK2,{band:5,cover:PAVE});rampart(RING,{band:4.4,thick:1,broken:.3,cover:'#a39a80'});crown(RING,{step:1.9,w:1.1,h:.7});rampart(UPPER,{band:4.8,thick:1,broken:.5});rampart(TERRACE,{band:4.6,thick:1,broken:.5,cover:PAVE,holes:0});rampart(PARKING,{band:0,thick:.8,broken:.3,holes:0});rampart(BARBICAN,{band:4.4,thick:.9,broken:.3,holes:0});rampart([[-49.5,19.7,-2.8],[-48.7,20.6,-2.6]],{band:0,holes:0})
    // Rock under the terrace and at the eastern corner.
    const crag=(x,z,r,h,i)=>{const y=ground(x,z),n=6,at_=(q,t,v)=>[x+Math.sin(q*1.047+i)*r*t*(1+.3*Math.sin(q*2.3+i)),v,z-Math.cos(q*1.047+i)*r*t*.8*(1+.25*Math.cos(q*1.7+i))],top=q=>y+h*(.75+.3*Math.sin(q*1.9+i*1.3));for(let q=0;q<n;q++){up([at_(q,1.15,y-.6),at_((q+1)%n,1.15,y-.6),at_((q+1)%n,.7,top((q+1)%n))]);up([at_(q,1.15,y-.6),at_((q+1)%n,.7,top((q+1)%n)),at_(q,.7,top(q))]);up([at_(q,.7,top(q)),at_((q+1)%n,.7,top((q+1)%n)),[x,y+h*1.05,z]])}}
    use({ink:'#9a8b72',kind:ROCK,loose:true},()=>{for(let i=0;i<64;i++){const t=(i*.618)%1,l=[[-31,27.4],[-24,26.8],[-15,24.2],[-6,21.2],[3,18.2],[9,16.6]],s=t*5,j=Math.floor(s),[x,z]=mid(l[j],l[j+1],s-j),d=(i*7%6)*.5;crag(x+d*.3,z+d,.8+(i%4)*.4,1.1-d*.28+(i%3)*.25,i)}for(let i=0;i<22;i++){const [x,z]=mid(i%2?[19.8,12.6]:[24,6],i%2?[24,6]:[22,-4],(i*.37)%1);crag(x,z,.9+(i%3)*.4,.7+(i%4)*.3,i)}})
    // Round stump by the houses, broken walls of the old palace, the wall with its archway across the terrace.
    const rt=arc(-33.4,-22.4,2.1,0,360,18);use(stone(PALE),()=>k.solid(rt.reverse(),-5,1.3,{under:false}));loose('#a5967a',RUBBLE,()=>k.lid(arc(-33.4,-22.4,2.1,0,360,18).reverse(),1.32));const ruin=(a,b,h0,h1,t=1.1,ops)=>{const f=F(a,b),g=F(f.at(f.long,-t),f.at(0,-t)),n=Math.max(2,Math.round(f.long/1.1)),y0=Math.min(...[0,.5,1].map(s=>ground(...f.at(f.long*s))))-1.5,top=Array.from({length:n+1},(_,i)=>[f.long*i/n,h0+(h1-h0)*i/n+Math.sin(i*2.1+a[0])*.3+Math.sin(i*4.3)*.18]);use(stone(PALE),()=>{front(k,f,[[0,y0],[f.long,y0],...[...top].reverse()],ops?ops(f):[]);front(k,g,[[0,y0],[f.long,y0],...top.map(([u,y])=>[f.long-u,y])],ops?ops(g):[]);for(let i=1;i<=n;i++)up([spot(f,...[top[i-1][0],0,top[i-1][1]]),spot(f,top[i][0],0,top[i][1]),spot(f,top[i][0],-t,top[i][1]),spot(f,top[i-1][0],-t,top[i-1][1])]);for(const [u,h] of [top[0],top[n]]){const q=[spot(f,u,0,y0),spot(f,u,0,h),spot(f,u,-t,h),spot(f,u,-t,y0)];k.polygon(q);k.polygon([...q].reverse())}})}
    ruin([-7,-24.4],[-10.6,-20.6],3.4,5.6,1.2);ruin([-12.6,-18],[-21.4,-15.4],4.6,1.6,1.3);ruin([-10.8,-30],[-21.6,-16.8],2.2,2.8,1);ruin([-13.4,-32.4],[-24,-19.4],1.6,1.2,1);ruin([-19.4,-35.8],[-27.4,-23.6],1.4,1,1);ruin([-17,-6.6],[-23.6,-5.4],4.2,1.4,1);ruin([-23.6,-5.4],[-34.6,-2.9],1.2,1,.9,f=>[[f.at(f.long*.2),-.9,'round',1.4,1.9,.4,'dark']])
    loose('#5e6b76',IRON,()=>{for(let i=0;i<=5;i++){const a=mid([-15,-33.2],[-25.4,-20.6],i/5),b=mid([-18.6,-34.6],[-27.4,-24],i/5);k.beam(P(a,1.3),P(b,1.3),.14,.14)}});loose('#4a4236',WOOD,()=>up([[-20.6,.9,-16.8],[-24.6,.9,-14.6],[-26,1.4,-17.8],[-22,1.4,-20]]))
    // Small gate on the road: two piers and a timbered room under red tiles; steps of an older bridge beside it.
    const r=[[7.2,18.6],[7.2,26],[10.5,26],[10.7,18.6]],g=S.sides(r);g.forEach((f,i)=>{wall(f,-2.6,i%2?[]:[[f.at(f.long/2),-8.4,'round',3.1,4.2,.5,'dark']],{...face_,y0:-10});storey(f,-2.6,-.5,{ink:'#b88a62',sill:.9,h:.7,ends:false,step:.9,lights:i%2?[]:[[2,.7,1],[5.4,.7,1]],struts:true})});saddle([r[1],r[0],r[3],r[2]],-.5,1.5,[1,1],{ink:RED,over:.4});ruin([4.2,18.2],[4.4,23.4],-3.4,-5,1.6);ruin([7,17.8],[7,14.6],-1.4,1,2.2);use({ink:GREY,kind:PLAIN},()=>k.stairs([3.4,23,-6.2],[3.6,18.6,-3.6],1.4,{solidTo:-7}))
    // Work before the castle: square tower with a deck, wooden stairs, gate piers on the road.
    const t=[[37.1,25.8],[36.2,32.9],[42.9,33.7],[43.8,26.8]],ts=S.sides(t);ts.forEach((f,i)=>{wall(f,-2.9,i===1?[...win(f,1.4,-4.9,.5,1.1),...win(f,4.8,-4.9,.5,1.1),...win(f,1.3,-8,.5,1)]:i===0?[...win(f,2.6,-4.9,.45,1),...win(f,3.8,-4.9,.45,1),...gate(f,3.2,-8,.9,1.7,'rect')]:[],{...stone(PALE),y0:-13});const a=f.part(0,f.long);use(stone(PALE),()=>{block(a,0,a.long,-2.9,-2.1,0,-.6)})});loose('#a9a197',WOOD,()=>k.lid(turned(t),-2.85));loose('#7b6650',WOOD,()=>{const a=[43.2,25.6],b=[39.6,24.4];k.stairs([46.6,23.8,-5.3],[43.4,26.6,-2.8],1.3);for(const s of [-.7,.7])k.beam([46.6+s*.6,-4.3,23.8+s*.7],[43.4+s*.6,-1.8,26.6+s*.7],.1,.1)})
    ruin([38.4,-17.2],[40.2,-9.6],-5.4,-6.2,1.2);ruin([40.3,-6.6],[41.8,-1.2],-5.8,-6.4,1.4);ruin([41.6,3],[41,-1],-5.4,-6.2,1.2)
  }

  /** Paving, roads, trees and people. */
  function ground_(){
    const way=(l,w,ink=PAVE)=>loose(ink,PAVING,()=>{for(let i=1;i<l.length;i++){const f=F(l[i-1],l[i]),c=Math.ceil(f.long/1.6);const q_=Math.ceil(w/3);for(let j=0;j<c;j++)for(let e=0;e<q_;e++)up([[j-.06,w-2*w*e/q_],[j+1.06,w-2*w*e/q_],[j+1.06,w-2*w*(e+1)/q_],[j-.06,w-2*w*(e+1)/q_]].map(([q,o])=>{const [x,z]=f.at(q*f.long/c,o/2);return [x,Math.max(ground(x,z),up_(x,z))+.12,z]}))}})
    loose('#a69c8b',PAVING,()=>k.lid(turned(COURT),COURT_Y+.05));way([[-76,-50],[-60,-38],[-47,-32],[-37,-28.4],[-34,-25.6],[-31,-22],[-26,-14],[-22,-6.4],[-18,-4.6]],2.6);way([[-78,-46],[-66,-38],[-50,-30],[-38,-26]],9,'#a5a19a');way([[-74,-38],[-62,-28],[-48,-24]],10,'#a5a19a');way([[-38,-26],[-41.6,-8],[-44.6,7.3],[-42,14],[-40,20.4]],3.4,'#a5a19a')
    way([[-38,28.2],[-33.3,30.4],[-26,30.8],[-11.3,29],[-1.5,24.6],[7,22.4]],3.6,'#a79c88');way([[10,22.2],[17,21],[23.6,19],[27.4,15],[30,6.3],[31,.9],[32.6,-4.4]],4.4,'#b5aca0');way([[59,-.8],[48,-4.5],[40.3,-7],[34,-8]],5,'#b5aca0');way([[-4,-30],[6,-26],[16,-21],[25.5,-14],[33,-8]],11,'#a9a298');way([[33,-13],[33,-3]],13,'#a9a298');way([[59,-.8],[74,4],[92,10],[108,15]],4.6,'#b5aca0');way([[-29,1],[-28,12],[-27,20]],11,'#a99f8c')
    for(const [x,z,h,kind,ink] of [[-57.5,-12,8.4,,'#3d5233'],[-50.6,1.6,7.6,,'#3d5233'],[-31.8,9.4,11,,'#5f7d3c'],[-23.6,18,10.5,,'#6a8842'],[17,25,10,,'#64803f'],[21,24.4,8,,'#5b7739'],[41,17,5],[34,34,6],[47,33,7],[31,30,6],[11,29.6,5],[56,28,7],[64,20,8],[-13,24.6,1.6,'bush'],[1,19.6,2,'bush'],[12,17,3.4,'bush'],[16,15,3.6,'bush']])p.tree(x,z,{h,kind,ink})
    const belt=(l,n,out,h,inks)=>{for(let i=0;i<n*1.7;i++){const t=(i*.618034)%1,s=t*(l.length-1),j=Math.min(l.length-2,Math.floor(s)),[x,z]=mid(l[j],l[j+1],s-j),d=Math.abs(Math.sin(i*12.9898+h)*43758.5453%1)*17*out*1.7,r=Math.hypot(x,z);p.tree(x+x/r*d,z+z/r*d,{h:h+i*5%7,ink:inks[i%inks.length]})}},INKS=['#55703a','#647d41','#4b6535','#6e8446']
    belt([[-98,-16],[-86,16],[-66,42],[-36,54],[-6,52],[22,46]],120,1.5,6,INKS);belt([[26,42],[50,44],[68,32],[78,20]],46,1.6,6,INKS);belt([[84,-2],[72,-18],[52,-32],[30,-42],[10,-54],[-14,-54]],90,1.5,8,INKS);belt([[-14,-54],[-44,-62],[-72,-72],[-94,-76],[-108,-62],[-106,-40],[-98,-16]],90,1.4,8,INKS)
    loose('#7a5f47',WOOD,()=>{for(const [x,z,t] of [[-26,16,20],[-28.6,13.4,20],[-25,22,80],[-21,8,75],[-46,-8,170],[-52,-29,105],[51,20,30],[54,16.6,60],[-9.4,-5,16],[-7.6,-10,16]]){const c=Math.cos(t/57.3),s=Math.sin(t/57.3),y=Math.max(ground(x,z),up_(x,z));const h_=within(COURT,x,z)?COURT_Y:y;for(const [o,w,h] of [[0,.4,.75],[-.7,.15,.45],[.7,.15,.45]])k.solid(turned([[-1,-w],[1,-w],[1,w],[-1,w]].map(([a,b])=>[x+a*c-(b+o)*s,z+a*s+(b+o)*c])),h_+h-.08,h_+h)}})
    for(const [x,z,t,coat] of [[-2,-3,60,'#46607a'],[-1,-2.2,240,'#8a3d34'],[-6,2,190,'#5a5f70'],[2,-4.6,20,'#6a7a42'],[-52,-27,85,'#b08a3a'],[-50,-26,265,'#7a4a5a'],[-42,-4,100,'#4f6a58'],[-6,27,30,'#46607a'],[-24,-9,70,'#8a3d34'],[47,17,200,'#5a5f70'],[34,-4,120,'#46607a'],[35,-3.4,300,'#b08a3a']])p.person(x,z,t,{coat})
  }

  item(['Keep','Bergfried'],['The round keep stands right behind the shield wall; its ground plan is drawn out to a point towards the side of attack. Dome and lantern are later.','Der runde Bergfried steht direkt hinter der Schildmauer; sein Grundriss läuft zur Angriffsseite hin spitz aus. Haube und Laterne sind jünger.'],keep)
  item(['Shield wall','Schildmauer'],['A wall 17 metres high and 4 metres thick closes the castle off on the only side from which it could be attacked.','Eine 17 Meter hohe und 4 Meter dicke Mauer riegelt die Burg auf der einzigen Seite ab, von der sie angreifbar war.'],shield)
  item(['Southern wing','Südflügel'],['Half-timbering with crosses and two gables sits high up on the medieval ring wall.','Fachwerk mit Andreaskreuzen und zwei Giebeln sitzt hoch oben auf der mittelalterlichen Ringmauer.'],south)
  item(['Western wing','Westflügel'],['The way into the inner court leads through this wing. Its front to the court has a carved timber storey over red and grey stone.','Durch diesen Flügel führt der Weg in den inneren Hof. Seine Hoffront trägt ein geschnitztes Fachwerkgeschoss über rotem und grauem Stein.'],west)
  item(['Northern houses','Nordhäuser'],['Large windows of the 19th century light the rooms above the Selke valley. A small round oriel hangs at the corner of the shield wall.','Große Fenster des 19. Jahrhunderts erhellen die Räume über dem Selketal. Ein kleiner runder Erker hängt an der Ecke der Schildmauer.'],north)
  item(['Stair towers and well house','Treppentürme und Brunnenhaus'],['An eight-sided stair tower with a Renaissance portal and a slender one of brick and timber stand in the narrow court.','Ein achteckiger Treppenturm mit Renaissanceportal und ein schlanker aus Backstein und Fachwerk stehen im engen Hof.'],stairs)
  item(['Crooked gate','Krummes Tor'],['The fifth of seven gates. The brick hall above the bent passage was added in 1856.','Das fünfte von sieben Toren. Der Backsteinsaal über der gebogenen Durchfahrt kam 1856 hinzu.'],crooked)
  item(['Outer yard','Vorburg'],['Two long houses with red roofs line the northern edge. A round bastion closes the tip of the hill.','Zwei lange Häuser mit roten Dächern säumen den Nordrand. Eine runde Bastion schließt die Spitze des Berges ab.'],yard)
  walls();ground_()
}


export const castle=inValley(town,{river:-108,ground:'#66794a',roofs:[['#b45b3e',TILES],['#a3513a',TILES],['#94503c',TILES]]},{
  id:'falkenstein',name:['Falkenstein Castle','Burg Falkenstein'],place:['Selke valley, Harz, Saxony-Anhalt','Selketal, Harz, Sachsen-Anhalt'],spot:[11.26533,51.68174],near:30,zero:322,office:'ie',park:140,reach:200,
  look:{wall:[STONE,RUBBLE],trim:TRIM,roof:[SLATEBLUE,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[200,38],level:[[[[-200,-200],[-200,200],[200,200],[200,-200]],land]],clear:(x,z)=>within(GLADE,x,z),mini:{view:[[-14,2,-6],205,30,190],foot:-15},table:[-16,-8,112,120],more,
  about:['The ground plan follows the map of today. Heights and windows were measured in six aerial photographs whose cameras were solved together with that plan, to about half a metre in the castle and one to two metres in the outer yard. No usable open survey of the hill was at hand, so slopes and wall tops are read from the same photographs. The court fronts follow photographs taken in the court. Estimated are the court side behind the keep, the backs of the houses in the outer yard and the low ruins beside the western wing.','Der Grundriss folgt der heutigen Karte. Höhen und Fenster wurden in sechs Luftbildern gemessen, deren Kameras zusammen mit diesem Plan berechnet wurden, in der Kernburg auf etwa einen halben Meter, in der Vorburg auf ein bis zwei Meter genau. Eine nutzbare offene Vermessung des Berges lag nicht vor, Hänge und Mauerkronen sind daher aus denselben Fotos gelesen. Die Hoffronten folgen Fotos aus dem Hof. Geschätzt sind die Hofseite hinter dem Bergfried, die Rückseiten der Häuser in der Vorburg und die niedrigen Mauerreste neben dem Westflügel.'],
  stages:[[2025,['Today','Heute'],['Three wings around a narrow court behind the shield wall, high above the Selke.','Drei Flügel um einen engen Hof hinter der Schildmauer, hoch über der Selke.']]],
  home:[[-10,2,0],168,22,125],
  sights:[[['Southern front','Südfront'],[-2,6,17],162,8,62],[['Inner court','Innerer Hof'],[-5,4,1],22,40,33,undefined,[30,46]],[['Northern houses','Nordhäuser'],[3,4,-14],42,10,62,undefined,[60,34]],[['Shield wall and keep','Schildmauer und Bergfried'],[16,10,2],95,12,70,undefined,[110,36]],[['Crooked gate','Krummes Tor'],[-38,0,26],190,18,52],[['Outer yard','Vorburg'],[-58,0,-28],160,30,82],[['Terrace and ruins','Terrasse und Mauerreste'],[-22,1,-12],270,24,62,undefined,[250,38]],[['Work before the castle','Vorwerk'],[43,-4,20],140,22,64]],
  story:[
    ['Burchard the Younger of the Konradsburg built the castle in the second third of the 12th century, and his family took its name from it: in 1155 the counts of Falkenstein are mentioned. It fills a rocky spur above the Selke. On the only side from which it could be attacked stands a wall 17 metres high and 4 metres thick, and behind it the keep.','Burchard der Jüngere von der Konradsburg baute die Burg im zweiten Drittel des 12. Jahrhunderts, und seine Familie nannte sich nach ihr: 1155 sind die Grafen von Falkenstein erwähnt. Sie füllt einen Felssporn über der Selke. Auf der einzigen angreifbaren Seite steht eine 17 Meter hohe und 4 Meter dicke Mauer, dahinter der Bergfried.'],
    ['Count Hoyer of Falkenstein asked Eike of Repgow to put his law book, the Sachsenspiegel, into German. That Eike wrote it in this castle is told, but not proven.','Graf Hoyer von Falkenstein bat Eike von Repgow, sein Rechtsbuch, den Sachsenspiegel, ins Deutsche zu übertragen. Dass Eike es auf dieser Burg schrieb, wird erzählt, ist aber nicht belegt.'],
    ['In 1332 the last count, Burchard V, gave the castle to the bishopric of Halberstadt. From 1437 the lords of Asseburg held it, for five hundred years. They set timbered storeys on the old walls between about 1460 and 1491, turned the castle into a house to live in around 1600, with the great stair tower, and raised the keep in 1592.','1332 gab der letzte Graf, Burchard V., die Burg an das Hochstift Halberstadt. Ab 1437 hatten die Herren von der Asseburg sie inne, fünfhundert Jahre lang. Sie setzten zwischen etwa 1460 und 1491 Fachwerkgeschosse auf die alten Mauern, bauten die Burg um 1600 zum Wohnschloss mit dem großen Treppenturm um und erhöhten 1592 den Bergfried.'],
    ['When the family moved down into the valley the castle was opened to visitors, as early as 1800. Rooms were fitted out anew in the 1830s, and in 1856 a hunting hall of brick was set on the crooked gate. The family lost the castle in the land reform of 1945; since 1946 it has been a museum.','Als die Familie ins Tal zog, wurde die Burg schon 1800 für Besucher geöffnet. In den 1830er Jahren wurden Räume neu eingerichtet, und 1856 kam ein Jagdsaal aus Backstein auf das Krumme Tor. In der Bodenreform von 1945 verlor die Familie die Burg; seit 1946 ist sie Museum.']],
  sources:[['Alle Burgen: Falkenstein (German)','https://www.alleburgen.de/bd.php?id=26263'],['Burgenwelt: Falkenstein (German)','https://www.burgenwelt.org/deutschland/falken1/burgenwelt-falken1-objektseite.pdf'],['Harz tourist board: Falkenstein Castle','https://en.harzinfo.de/poi/falkenstein-castle']]
})
