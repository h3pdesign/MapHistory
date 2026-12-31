import {inValley} from './valley.js'
import town from './towns/querfurt.js'
import {carpenter,F,front,spot} from './timber.js'
import {drum} from './facade.js'
import {turned} from './roofs.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,DARK,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,TURF,WATER,within,WOOD} from './kit.js'

// Querfurt Castle in metres, x to the east, z to the south. The plan is that of the map of today. Heights and windows are read from
// aerial photographs whose cameras were solved together with that plan. Level 0 lies three metres above the court.
const RED='#ab6350',DULL='#8a5548',STONE='#b3a284',PALE='#c0ac88',GREY='#9d9482',TRIM='#c9bba0',WHITE='#ece7dc',CREAM='#e6d5a6',BLACK='#4a5160',BOARDS='#4b4440',GRASS='#7c8f4d',PAVE='#b4aca0',FRAMES='#e9e5da'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t),even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))

// Lines of the walls: [x, z, height of the top].
const WEST=[[-65.1,-45.1,-.2],[-73.3,-46,0],[-77,-44.7,0],[-87.3,-37.9,0],[-92.6,-28.2,0],[-93.4,-24.2,0],[-93.2,-17.9,.8]]
const SLOPE=[[-93.2,-17.9,.8],[-93,-10.7,-.6],[-61.6,18.8,-.2],[-30.3,48.3,.3],[-4.7,62.5,-.3]]
const SOUTH=[[9.3,65.7,-1],[20.1,66.8,-1.6],[25,65.6,-1.6]],GATE=[[39.5,62.9,-3],[68.2,54.2,-5.4],[89.9,41.7,-6],[104.9,22.5,-6.6],[107,18.9,-6.8]]
const EAST=[[106.4,7.9,-7.6],[102.3,-14.4,-10],[96.4,-37.4,-10.6],[90.6,-60.4,-9.2],[89.8,-63.5,-8.6]],NORTH=[[77.4,-66.3,-11],[53.6,-64,-9],[29.9,-61.6,-7],[29.2,-64.7,-7],[22,-64.9,-6.6],[-4.2,-62,-6],[-30.4,-59.2,-5.5]]
const YARD=[[82.9,-25.5,-1.2],[81.3,-33.6,-1.2],[78.8,-35.7,-1.2],[76.8,-47.2,-1.2],[68,-46.7,-1.2],[57.7,-44.8,-1.2],[38.5,-43.6,-1],[39.2,-27.9,-1]]
const INNER=[[-20.9,36.1,5],[-7.3,42.3,4],[-7.7,43.6,4],[1.5,47.7,3.6],[9.3,50.7,3.4],[9.8,49.3,3.6],[16.9,49.6,3.8]],HIGH=[[23.6,50,3.6],[26.7,50.2,3.5],[26.3,44.2,3.4],[23.4,36,3],[20.5,36,2.8]]
const flat=l=>l.map(([x,z])=>[x,z]),RING=[...flat(WEST),...flat(SLOPE).slice(1),...flat(SOUTH),[31,64.4],...flat(GATE),...flat(EAST),[84,-66],...flat(NORTH),[-41,-55],[-63.8,-54]]
const COURT=[...flat(YARD),[34,-32],[70,-24]],LAWN=[...flat(INNER),[23.6,50],[26.7,50.2],[23.4,36],[19.6,35.1],[1.1,34.1],[-6.5,31.7],[-14.1,28.6]],PIT=[[-1.5,20.5],[.4,16.6],[8,16],[23,25.4],[24.4,31],[21.3,35.6],[1.1,33.7],[-5.4,31]]
const PAVED=[[-18.6,-42],[-17.6,-26],[-8,-25.6],[-8,-20],[-11,-13],[-15.4,-6.4],[-31.8,-2.4],[-34,-10],[-33,-22],[-29,-32],[-26,-41]]
const BARBICAN=[[-93.2,-17.9],[-106.5,-17.2],[-111,-18.5],[-113.5,-21.7],[-114.4,-26.4],[-112.7,-47.6],[-112.4,-53.2],[-110.1,-65.4],[-79.7,-64]]
// Heights of the ground by single points, one list for each side of the great walls.
const LEVELS=[[-45,-46,-3.5],[-30,-40,-3],[-24,-28,-2.8],[-10,-22,-2.9],[5,-22,-2.7],[20,-22,-2.3],[38,-24,-2],[55,-22,-2.5],[66,-20,-3.2],[66,0,-3.3],[66,18,-3.3],[45,10,-2.6],[30,20,-2.4],[25,25,-2],[-12,-10,-2.8],[-12,2,-2.2],[-8,10,-1.9],[0,13,-2.2],[12,20,-2.2],[14,10,-2.8],[25,-10,-2.6],[40,-10,-2.6],[50,0,-2.7],
  [29,36,-2.7],[30,47,-3],[31,56,-3.6],[31,64,-4.4],[50,25,-3],[60,20,-3.2],[45,53,-1.5],[60,44,-1.5],[74,34,-1.8],[40,56,-2],[84,20,-2.5],[88,10,-3],[86,-10,-3],[85,-24,-2.6],
  [100,10,-6],[100,20,-7],[85,38,-5.6],[68,50,-5],[45,58,-3.4],[92,0,-5.5],[90,-20,-6],[84,-36,-6.2],[80,-50,-7.4],[60,-49,-6],[40,-47,-5.5],[96,-15,-9],[88,-50,-9.2],[84,-61,-10],[60,-60,-9],[30,-50,-5.3],[30,-59,-7],[10,-48,-4.9],[10,-58,-6.4],[-10,-46,-4.8],[-10,-56,-6],[-24,-55,-5.4],[-22,-43,-4],
  [-56,-28,-1.2],[-45,-20,-1],[-48,-34,-2.6],[-60,-38,-2],[-66,-36,-1.4],[-75,-40,-1],[-86,-30,-1],[-88,-15,-1],[-70,-8,-.3],[-63,-9,-.2],[-54,-17,-.4],[-73,-18,-.4],[-63,-28,-.6],[-50,0,.2],[-40,-8,0],[-34,-12,-1.6],[-30,-18,-2.5],[-36,5,1.2],[-36,18,2.2],[-45,14,1.5],[-35,28,4],[-22,39,4.6],[-14,43,2.6],[-85,-6,-1.4],[-60,16,-.8],[-32,44,-.4],[-20,50,0],[-6,58,-.9],[0,53,-1],[12,57,-2],[20,62,-2.4],[22,54,-1.6],[-28,20,2.4]]
const OUTSIDE=[[-100,-8,-11],[-60,28,-11],[-25,58,-11],[-11,72,-10],[-10,90,-10],[0,92,-9.6],[12,84,-9],[20,74,-7.4],[29,71,-5],[35,84,-5],[37,99,-5],[59,82,-4.6],[82,74,-6],[110,57,-8],[124,42,-10],[50,64,-9],[75,58,-13],[92,50,-15],[108,30,-17],[118,22,-18.5],[118,5,-19],[110,-10,-18.5],[103,-35,-18.5],[100,-60,-19],[100,-78,-19.5],[92,-92,-20],[84,-84,-19.5],[70,-78,-19.3],
  [50,-72,-18.5],[10,-68,-15],[-31,-62,-11.5],[-60,-63.5,-7.6],[50,-80,-22],[0,-76,-20],[-31,-70,-16.5],[-70,-80,-14],[-95,-70,-14],[-118,-60,-15],[-120,-45,-15],[-120,-25,-14],[-110,-12,-13],[-20,88,-6.5],[-24,68,-5.8],[-68,32,-5.6],[-108,-4,-5.5],[-128,-18,-5.5],[-133,-42,-6],[-140,-55,-6],[130,0,-12],[118,-50,-12],[118,-78,-12.5],[116,-95,-13]]
const WARD=[[-60,-47,-3.6],[-66,-49,-4.6],[-72,-55,-5],[-84,-57,-5.4],[-97,-50,-6.6],[-90,-45,-6.3],[-94,-30,-9],[-80,-50,-5.6],[-70,-62,-6],[-60,-63.5,-7.6],[-88,-41,-7],[-96,-26,-9.4]]
const by=(list,x,z)=>{let s=0,w=0;for(const [a,b,y] of list){const q=1/((x-a)**2+(z-b)**2+.3)**2;s+=y*q;w+=q}return s/w}
const gap=(l,x,z)=>{let m=1e9;for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));m=Math.min(m,Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t))}return m}
/** The ground behind a wall starts a little below its top and rises from there. */
const below=(x,z)=>{let m=1e9;for(const l of [WEST,SLOPE,SOUTH,GATE,EAST,NORTH])for(let i=1;i<l.length;i++){const [a,b,p]=l[i-1],[c,d,q]=l[i],t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)),g=Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t);if(g<16)m=Math.min(m,p+(q-p)*t-.7+Math.max(0,g-1.3)*.42)}return m}
const up_=(x,z)=>within(COURT,x,z)?by(LEVELS.slice(0,14),x,z):within(LAWN,x,z)?3+(x<-5?.8:0):Math.min(by(LEVELS,x,z),below(x,z))
// Behind each retaining wall the land drops before the wall; lids of grass cover the step.
function land(x,z,n){
  if(within(RING,x,z)){
    if(within(PIT,x,z)||gap([...PIT,PIT[0]],x,z)<3.2)return -5.9
    if(Math.min(...[WEST,SLOPE,SOUTH,GATE,EAST,NORTH].map(l=>gap(l,x,z)))<3.5)return by(OUTSIDE,x,z)-1
    if(within(COURT,x,z)&&gap(YARD,x,z)<3.5)return -7.6
    if(within(LAWN,x,z)&&Math.min(gap(INNER,x,z),gap(HIGH,x,z))<3.4)return -4
    return within(PAVED,x,z)?-3.05:up_(x,z)
  }
  if(x>-112&&x<-60&&z>-64&&z<-18&&within([...BARBICAN,[-62.6,-64],[-63,-46],...flat(WEST)],x,z))return by(WARD,x,z)
  const t=clamp((gap([...RING,RING[0]],x,z)-34)/46);return by(OUTSIDE,x,z)*(1-t)+n*t
}
const GLADE=[[-150,-60],[-150,-130],[-120,-215],[90,-215],[120,-130],[126,-100],[118,-60],[127,0],[128,24],[122,44],[84,72],[44,80],[42,96],[20,100],[-6,100],[-26,90],[-72,36],[-108,0],[-134,-20]]

function more(k,ground,p){
  const m=carpenter(k,{stone:TRIM,trim:TRIM,roof:RED,bar:'#4c4640'}),{loose,block,arch,pane}=m,S=scrollwork(k,m,ground,{wall:STONE,trim:TRIM,tile:RED,slate:BLACK}),{u:use,item,wall,roof,tip,up}=S
  const P=([x,z],y)=>[x,y,z],stone=(ink=STONE,kind=RUBBLE,o)=>({ink,kind,...o}),low=f=>Math.min(...[0,.5,1].map(t=>ground(...f.at(f.long*t,.6))))-1.5
  const win=(f,c,y,w,h,n=1,o={})=>pane(f,c,y,w,h,{n,gap:.14,frame:.17,deep:.4,bars:[1,2],ink:TRIM,...o}),dark=(f,c,y,w=.5,h=.6,kind='rect')=>[[f.at(c),y,kind,w,h,.6,'dark']]
  /** The white windows of the plastered houses: n casements with a rail. */
  const white=(f,c,y,h=1.75,n=2,w=.5)=>win(f,c,y,w,h,n,{ink:FRAMES,gap:.09,frame:.1,deep:.2,bars:[1,3,'#f4f1e9']})
  const gate=(f,c,y,w,h,kind='round',ink=TRIM)=>{loose(ink,PLAIN,()=>arch(f,c,y,y+h-w/2,w/2,.28,.08,10));return [[f.at(c),y,kind,w,h,.5,'door']]}
  const ridge=(a,b,y,ink=RED)=>loose(ink,PLAIN,()=>k.beam(P(a,y+.04),P(b,y+.04),.34,.2)),eave=(f,y,ink='#7d5a4a')=>loose(ink,PLAIN,()=>block(f,-.3,f.long+.3,y-.22,y+.02,.34))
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
  /** Quoins of big blocks on both ends of a face. */
  const corners=(f,y0,y1,ink=TRIM)=>S.quoins(f,y0,y1,[0,1],ink,.55)

  /** Thick Henry: a round keep, hollow and open at the top. */
  function henry(){
    const [x,z]=[-63.7,-18.3],r=7.2,ops=[[62,13.2,.9,1.7],[20,6,.8,1.2],[318,2.6,.8,1.1],[150,9,.35,.9],[240,12,.35,.9],[330,17,.35,.9],[95,19,.35,.9]]
    use(stone(PALE),()=>k.solid(drum(x,z,r,ops.map(q=>[q[0],q[2]+.5]),40).reverse(),-3,26.6,{openings:ops.map(([b,y,w,h])=>[b,y,w>.7?'round':'rect',w,h,.8,'dark']),centre:[x,z],under:false,over:false}));loose('#a08d6e',PLAIN,()=>{for(const y of [8.2,17.4])k.cone(x,z,r+.03,r+.03,y,y+.12,40,{under:false})})
    const n=60,ring=o=>arc(x,z,o,0,360,n),A=ring(r),B=ring(r-1.5),h=i=>{const g=i%n;return 27.1+(g%5<3?1.55:0)+Math.sin(g*1.9)*.32-(g>18&&g<27?.9:0)-(g>47&&g<52?.7:0)}
    use(stone('#b8a481'),()=>{for(let i=0;i<n;i++){const j=(i+1)%n,y=h(i),q=h(i+1);k.quad(P(A[j],26.6),P(A[i],26.6),P(A[i],y),P(A[j],y));k.quad(P(B[i],25.4),P(B[j],25.4),P(B[j],y),P(B[i],y));k.quad(P(A[j],y),P(A[i],y),P(B[i],y),P(B[j],y));const s=[P(A[j],Math.min(y,q)),P(A[j],Math.max(y,q)),P(B[j],Math.max(y,q)),P(B[j],Math.min(y,q))];k.polygon(s);k.polygon(s.reverse())}})
    grass([ring(r-1.4).map(q=>P(q,25.6))],'#8a8f58');for(const [a,b,g] of [[-2,1,.9],[1.5,2.4,.7],[2.6,-1.6,.8],[-1.2,-3,.6],[.4,-.8,1]])p.tree(x+a,z+b,{y:25.4,h:g*2.6,kind:'bush'})
    // Ruins of older houses at its foot and the wall towards the yard of the Marterturm.
    rampart([[-56.4,-10.4,2.4],[-52.3,-2.9,3.4]],{band:0,holes:0,thick:1});rampart([[-59.6,5.1,3.6],[-52.3,-2.9,3.4]].reverse(),{band:0,holes:0,thick:1});rampart([[-59.6,5.1,3.8],[-45,17,4.8],[-30.8,28.8,6]],{band:0,holes:0,thick:1.2,broken:.7})
    rampart([[-65.8,-40.8,.6],[-53.8,-39.9,-1.2]],{band:0,holes:0,thick:1.4,broken:.6});rampart([[-52,-33,.4],[-47.6,-27.4,1.6],[-48.6,-22,2.6]],{band:0,holes:0,thick:2,broken:1.3})
  }

  /** The Marterturm: the square residential tower under a red tent roof. */
  function marter(){
    const Q=[[-31.5,30.7],[-21,36.6],[-15.5,27.3],[-25.4,21]],[w,e,n,t]=S.sides(Q),E=28.6,face_=stone(GREY),sq=(f,c,y,a=1.05,h=1.05)=>win(f,c,y,a,h,1,{bars:[1,1]})
    wall(e,E,[...[27.2,25,22.6,15.8].flatMap(y=>sq(e,3.1,y)),...sq(e,3.8,8)],{...face_,y0:2});wall(w,E,[...sq(w,5.9,18.8),...sq(w,5,13.1),...sq(w,5.2,5.6,.9,.9)],{...face_,y0:0});wall(n,E,[...sq(n,5.9,18.7),...sq(n,9.2,16)],{...face_,y0:2});wall(t,E,[...[27.2,25,22.4,15.8].flatMap(y=>sq(t,3.3,y)),...sq(t,2.8,11.4,1.1,1.6),...sq(t,5.2,18.8)],{...face_,y0:0})
    for(const f of [w,e,n,t]){corners(f,6,E-.4,'#b7a98d');eave(f,E,'#6d5a4a');loose('#2f2a25',DARK,()=>{for(let u=1;u<f.long-.6;u+=.95)block(f,u-.09,u+.09,12.4,12.6,.04)})}
    loose('#8b5a44',PLAIN,()=>{block(e,4.4,5.6,18,19.9,.75)});roof([[spot(e,4.2,.95,19.85),spot(e,5.8,.95,19.85),spot(e,5.8,0,20.9),spot(e,4.2,0,20.9)]]);loose('#7a6a56',PLAIN,()=>{for(const u of [4.55,5.3])block(e,u,u+.2,17.4,18,.5)})
    const c=mid(Q[0],Q[2]),o=Q.map(q=>mid(c,q,1.07)),r=[mid(c,mid(Q[0],Q[3]),.2),mid(c,mid(Q[1],Q[2]),.2)];roof([[P(o[0],E-.1),P(o[1],E-.1),P(r[1],36.6),P(r[0],36.6)],[P(o[1],E-.1),P(o[2],E-.1),P(r[1],36.6)],[P(o[2],E-.1),P(o[3],E-.1),P(r[0],36.6),P(r[1],36.6)],[P(o[3],E-.1),P(o[0],E-.1),P(r[0],36.6)]]);ridge(...r,36.6);o.forEach((q,i)=>loose(RED,PLAIN,()=>k.beam(P(q,E),P(r[i===1||i===2?1:0],36.6),.26,.18)))
    for(const [f,run] of [[w,5.3],[e,4.3],[n,5.3],[t,4.3]])m.sheds(f,E,36.6,run,[[f.long/2,29.7]],{w:2,h:.7,ink:RED,wall:'#6b4a3c'})
  }

  /** The Pariser Turm with its baroque dome, 57 metres high. */
  function paris(){
    const Q=[[26.5,-27.9],[35.5,-27.8],[35.6,-36.9],[26.6,-37]],E=26.5,fs=S.sides(Q),C=[31.05,-32.4]
    fs.forEach((f,i)=>{wall(f,E,[...[1.75,f.long-2].flatMap(c=>win(f,c,24.9,1.1,1.3,1,{bars:[1,2],frame:.3})),...dark(f,4.4,20.2,.45,.9,'round'),...dark(f,4.3,15.4,.3,.6),...win(f,4.4,9.7,1.05,1.7,1,{frame:.4,bars:[1,2]}),...(i===0?dark(f,.7,1.6,.6,1):[])],{...stone(i%2?GREY:'#bbab8d'),y0:-7});corners(f,-2,E-.6,'#c4b698');loose('#9d9076',PLAIN,()=>{block(f,-.12,f.long+.12,E-.5,E-.22,.12);block(f,-.25,f.long+.25,E-.22,E+.05,.3)});loose('#8d8069',PLAIN,()=>{for(const y of [5.4,14.2,19.4])for(let u=.9;u<f.long-.5;u+=1.2)block(f,u-.1,u+.1,y,y+.16,.05)})})
    // Dome: from the square into eight sides, bulb, open lantern, a second bulb and the spire.
    const oct=(r,y,a=22.5)=>arc(...C,r,a,a+360,8).map(q=>P(q,y)),box=(h,y)=>[22.5,67.5,112.5,157.5,202.5,247.5,292.5,337.5].map(g=>{const a=g/57.2958,x=Math.sin(a),z=-Math.cos(a),s=Math.max(Math.abs(x),Math.abs(z)),t=.42;return [C[0]+(Math.abs(x)===s?Math.sign(x)*h:Math.sign(x)*h*(t+.52)),y,C[1]+(Math.abs(z)===s?Math.sign(z)*h:Math.sign(z)*h*(t+.52))]})
    const skin=(L,ink=BLACK)=>{use({ink,kind:SLATE},()=>{for(let i=1;i<L.length;i++)for(let j=0;j<8;j++){const n=(j+1)%8;k.quad(L[i-1][n],L[i-1][j],L[i][j],L[i][n])}});loose('#39404c',PLAIN,()=>{for(let i=1;i<L.length;i++)for(let j=0;j<8;j++)k.beam(L[i-1][j],L[i][j],.12,.1)})}
    skin([box(4.95,E-.02),box(4.4,E+.75),oct(3.95,E+1.7),oct(3.25,E+2.5),oct(3.1,E+2.9)]);loose('#39404c',PLAIN,()=>k.cone(...C,3.35,3.35,E+2.85,E+3.1,8))
    skin([[3.15,29.6],[3.7,30.3],[3.98,31.1],[3.95,31.8],[3.6,32.6],[2.9,33.3],[2.1,33.9],[1.7,34.5]].map(q=>oct(...q)));loose('#39404c',PLAIN,()=>{k.cone(...C,1.95,1.95,34.4,34.7,8);k.cone(...C,1.6,1.6,34.7,35.3,8)})
    for(let i=0;i<8;i++){const f=F(...[i+1,i].map(j=>arc(...C,1.55,22.5,382.5,8)[j%8])),n=f.long;loose('#4a5160',WOOD,()=>{k.beam(P(f.at(0,-.05),35.2),P(f.at(0,-.05),38.3),.2,.2);arch(f,n/2,35.4,37.4,n/2-.16,.2,.03,8);block(f,0,n,38,38.4,.02,-.14)})}
    loose('#39404c',PLAIN,()=>{k.cone(...C,1.95,1.95,38.4,38.65,8);k.cone(...C,.22,.18,35.2,38.4,8)});skin([[1.8,38.6],[1.5,38.95],[1.75,39.5],[2,40.1],[1.95,40.6],[1.5,41.2],[.95,41.7],[.5,42.3],[.42,42.8]].map(q=>oct(...q)));use({ink:BLACK,kind:SLATE},()=>{for(const [a,b,c,d] of [[.42,.62,42.8,43.2],[.62,.36,43.2,43.7],[.36,.2,43.7,45.2],[.2,.05,45.2,47.6]])k.cone(...C,a,b,c,d,8)})
    loose('#d9a93f',IRON,()=>{k.cone(...C,.1,.36,47.3,47.6,10);k.cone(...C,.36,.36,47.6,47.75,10);k.cone(...C,.36,.08,47.75,48.05,10);k.beam([C[0]-.6,48.7,C[1]],[C[0]+.6,48.7,C[1]],.06,.3)});loose('#3a3d44',IRON,()=>k.cone(...C,.05,.03,48,49.4,6))
    // The wooden lean-to at its foot.
    const f=F([24.9,-26.3],[36.7,-26.2]);roof([[spot(f,-.3,.4,.3),spot(f,f.long+.3,.4,.3),spot(f,f.long+.3,-1.7,1.5),spot(f,-.3,-1.7,1.5)]],BLACK);loose('#5a4a3c',WOOD,()=>{for(const u of even(.2,f.long-.2,5))k.beam(spot(f,u,-.1,-2.6),spot(f,u,-.1,.3),.2,.2);k.beam(spot(f,0,-.1,.2),spot(f,f.long,-.1,.2),.2,.2);block(f,0,f.long,-1.5,-1.4,-.05,-.15);block(f,0,f.long,-2,-1.9,-.05,-.15)});loose('#6e5b48',WOOD,()=>block(f,.2,f.long,-2.2,-2.05,0,-1.6))
    const g=F([25.7,-37],[25.7,-26.5]);roof([[P([24.2,-37],3.2),P([24.8,-26.8],3.2),P([26.5,-26.8],4.6),P([26.5,-37],4.6)]])
  }

  /** Granary and armoury: the long house with its rows of eyebrow dormers. */
  function granary(){
    const Q=[[-17.4,-26.5],[24.9,-26.3],[23.3,-47.1],[-18.5,-43.2]],[s,e,n,w]=S.sides(Q),E=5,T=16,b=(f,c,y,o)=>win(f,c,y,.62,1.25,2,{frame:.2,...o}),face_=stone('#bba784')
    wall(s,E,[...[2.4,5.8,9].flatMap(c=>b(s,c,2.7)),...[11.7,13.8,18.7,20.2,28,30.5].flatMap(c=>win(s,c,2.7,.85,1.2,1,{frame:.24})),...win(s,4.1,-2.2,.9,1.3),...win(s,11.2,-2.2,.7,.8),...win(s,13.4,-1.7,.7,1),...gate(s,17.8,-2.6,1,2.1,'rect'),...gate(s,29.8,-2.5,1.4,2.8,'segment'),...[31.8,33.6,35.6,37.4].flatMap(c=>win(s,c,-1.2,.55,.6)),...[34.8,37.5].flatMap(c=>win(s,c,1.4,.75,.9))],{...face_,y0:-5})
    wall(n,E,[...[3.6,6.9].flatMap(c=>[3.3,.9,-1.6].flatMap(y=>win(n,c,y,.65,.95))),...[12.2,17.6,23,28,34.2,39.2].flatMap(c=>win(n,c,2.2,1,1.4)),...[15.6,21,30].flatMap(c=>dark(n,c,-.8,.4,.9))],{...face_,y0:-8});eave(s,E);eave(n,E)
    // The eastern third stands a little higher.
    loose('#8c7f68',PLAIN,()=>{for(const c of [.4,16.2,33])k.beam(spot(s,c,.12,-2.6),spot(s,c,.12,E),.14,.14)})
    const gw=w.long/2,gable=(f,list)=>gab(f,E,T+.35,list,{ink:'#bba784',base:-7}),small=(f,l,y,a=.6,h=.9)=>l.flatMap(c=>win(f,c,y,a,h))
    gable(w,[...small(w,[2.9,6.1,9.2,12.4],3.3,1,1.25),...small(w,[2.5,5.3,9.4,12.6],.5,.55,.7),...gate(w,3.9,-3,1.2,2.2,'segment'),...gate(w,10.8,-3,1.3,2.4,'segment'),...small(w,[4.4,8,11.7],7.2),...small(w,[6,8,10],10.4),...small(w,[8.2],13.5,.55,.7)]);gable(e,[...small(e,[3.5,8,12.6,17],3,.8,1.1),...small(e,[5,10,15.6],.4,.7,.9),...small(e,[6,10.4,14.6],7.2),...small(e,[8.4,12.4],10.4),...small(e,[10.4],13.4,.5,.7)])
    use(face_,()=>{m.buttress(n,n.long-.8,1.9,-8,3.4,{out:.9,low:2.2,cap:1.6});m.buttress(w,.8,1.7,-7,3,{out:.8,low:1.8,cap:1.4})})
    saddle(Q,E,T,[0,0],{over:.4});const run=[E,T,10.2];for(const [y,l] of [[6.7,even(3.4,38.5,8)],[9.5,even(6,36,7)],[12.4,even(9.4,33.4,5)]])for(const c of l)S.brow(s,c,y,run,1.05,.5);for(const [y,l] of [[7,even(4,37,6)],[10.2,even(7.4,34,5)]])for(const c of l)S.brow(n,c,y,run,1.05,.5)
    chimney(3.6,-38.6,14,17.4,0,.5)
  }

  /** The house of the princes with its two rows of cross windows and the mansard roof. */
  function princes(){
    const Q=[[-25.6,21.1],[-9.9,17.8],[-15,-5.9],[-31.9,-1.8]],[s,e,n,w]=S.sides(Q),E=11.7,face_={ink:WHITE,kind:PLASTER},pair=(f,c,y,h=2)=>[...white(f,c-.72,y,h),...white(f,c+.72,y,h)],one=(f,c,y,h=2)=>white(f,c,y,h)
    const both=(f,g,l)=>l.flatMap(([c,two])=>[8.6,3.6].flatMap(y=>g?.(c,y)?[]:(two?pair:one)(f,c,y)))
    wall(e,E,[...both(e,(c,y)=>c<5&&y<5||c>14&&c<20&&y<5,[[3.6],[7.2],[12.4,1],[16.4,1],[19.4],[21.4]]),...gate(e,7.7,-2,1.7,3.2),...win(e,13,-1.2,1,.9,2,{ink:FRAMES}),...dark(e,9.4,.1,.35,.5)],{...face_,y0:2.4});wall(e,2.4,[...gate(e,7.7,-2,1.7,3.2),...win(e,13,-1.2,1,.9,2,{ink:FRAMES})],{ink:'#d8d0c0',kind:PLASTER,y0:-5})
    wall(n,E,both(n,null,[[4.4,1],[8.8,1],[13.1,1]]),{...face_,y0:2.3});wall(n,2.3,[...gate(n,4.3,-2.8,2.4,2.1,'segment'),...win(n,12.5,-.5,.7,1.4)],{ink:'#cfc7b8',kind:PLASTER,y0:-5})
    wall(w,E,both(w,null,[[4.4,1],[9.6],[11.7],[15.8],[17.3],[20.6]]),{...face_,y0:-3});wall(s,E,[...one(s,9.4,8.3),...one(s,13.6,8.3)],{...face_,y0:-2});for(const f of [s,e,n,w]){eave(f,E,'#8a5745');loose('#d9d2c2',PLAIN,()=>block(f,0,f.long,E-.55,E-.22,.16))}
    loose('#8f887c',PLAIN,()=>{for(const [f,u] of [[e,11.2],[n,10.7],[w,13.4]])k.beam(spot(f,u,.1,-2),spot(f,u,.1,E-.4),.13,.13)});use(stone(GREY),()=>{m.buttress(n,.9,2,-6,6,{out:1,low:2,cap:1.5});m.buttress(n,n.long-.8,1.8,-6,6.6,{out:.9,low:1.9,cap:1.6});m.buttress(w,.9,1.8,-6,6,{out:.8,low:1.8,cap:1.4})})
    // Mansard: a steep lower slope, a hipped roof above.
    const c=mid(Q[0],Q[2]),out=Q.map(q=>mid(c,q,1.045)),top=15.7,inn=Q.map(q=>mid(c,q,.83)),H=22.6,ra=mid(mid(inn[0],inn[1]),c,.62),rb=mid(mid(inn[2],inn[3]),c,.62);for(let i=0;i<4;i++){const j=(i+1)%4;roof([[P(out[i],E-.1),P(out[j],E-.1),P(inn[j],top),P(inn[i],top)]]);loose('#8f4b38',PLAIN,()=>k.beam(P(inn[i],top),P(inn[j],top),.2,.16));loose(RED,PLAIN,()=>{k.beam(P(out[i],E),P(inn[i],top),.24,.18);k.beam(P(inn[i],top),P(i<2?ra:rb,H),.24,.18)})}
    roof([[P(inn[0],top),P(inn[1],top),P(ra,H)],[P(inn[1],top),P(inn[2],top),P(rb,H),P(ra,H)],[P(inn[2],top),P(inn[3],top),P(rb,H)],[P(inn[3],top),P(inn[0],top),P(ra,H),P(rb,H)]]);ridge(ra,rb,H);chimney(...ra,20.8,24.4,10,.75);chimney(...rb,20.8,24.4,10,.75)
    const d=(f,l)=>l.forEach(c=>{S.box(f,c,12.9,[E,top,1.9],1.35,1.25);const g=f.part(0,f.long,.2-(12.9-E)/(top-E)*1.9);loose('#8f4b38',PLAIN,()=>{for(const q of [-.68,.68])k.beam(spot(g,c+q,.16,12.85),spot(g,c+q,.16,14.2),.1,.12);block(g,c-.75,c+.75,12.75,12.9,.2)});loose(FRAMES,PLAIN,()=>{for(const q of [-.56,0,.56])block(g,c+q-.04,c+q+.04,12.95,14.1,.16);for(const y of [12.95,13.7,14.05])block(g,c-.58,c+.58,y,y+.07,.16)})});d(e,[3,7.6,12.4,14.6,20.6]);d(n,[3.6,5.8,11.4,13.6]);d(w,[3,8,10.2,15,20.4]);d(s,[4.2,11.2]);const E2=[top,H,6.4],q=F(inn[1],inn[2]);S.brow(q,9,17.4,E2,1.1,.6);S.brow(F(inn[3],inn[0]),9,17.4,E2,1.1,.6)
    // Link to the church and wooden shed before the north front.
    const g=F([-9.8,-.1],[-13.6,.8]),h=F([-13,3.5],[-9.1,2.6]);for(const f of [g,h])wall(f,3.4,win(f,2,.8,.6,1.1),stone(STONE));saddle([[-13,3.5],[-9.1,2.6],[-9.8,-.1],[-13.6,.8]],3.4,6.6);const [x,z]=n.at(12.6,3.4);loose('#b8642e',WOOD,()=>k.solid(arc(x,z,1.5,58,418,4).reverse(),-3,-1));roof([arc(x,z,1.8,58,418,4).map(v=>P(v,-.95))],'#a4552e')
  }

  /** The castle church, a cross with apses under a lantern of eight sides. */
  function church(){
    const O=[7.6,-3.7],E=5.05,face_=stone('#b8a682'),tall=(f,c,y,w,h)=>[...S.gothic(f,c,y,w,h,{kind:'pointed',ink:TRIM,rim:.2,deep:.5})]
    const f1=F([-7.2,5.6],[5.9,2.5]),f2=F([5.9,2.5],[7.3,8]),f3=F([7.3,8],[14.8,5.9]),f4=F([14.8,5.9],[13.3,-.6]),f5=F([13.3,-.6],[21,-2.5]),f6=F([21,-2.5],[19.2,-10.4]),f7=F([19.2,-10.4],[11.3,-8.3]),f8=F([11.3,-8.3],[9.5,-15.3]),f9=F([9.5,-15.3],[-4.3,-12]),f10=F([-4.3,-12],[-2.9,-6.2]),f11=F([-2.9,-6.2],[-10.7,-4.2]),f12=F([-10.7,-4.2],[-8.3,5.9])
    const twin=(f,c)=>win(f,c,2.3,.55,2.4,2,{frame:.14,bars:[1,5],ink:'#d8d0bf'})
    wall(f1,E,[...twin(f1,1.9),...twin(f1,5.6),...win(f1,1.7,-.6,.8,.9),...gate(f1,5.9,-2.5,1.2,2.6)],face_);wall(f2,E,[],face_);wall(f3,E,tall(f3,3.6,-.6,1.5,4.6),face_);wall(f4,E,[],face_);wall(f5,E,[...tall(f5,1.9,.3,.85,3.9),...tall(f5,4.9,.3,.85,3.9)],face_);wall(f6,E,[],face_);wall(f7,E,[...tall(f7,4,.4,.8,3.6)],face_);wall(f8,E,[],face_);wall(f9,E,[...tall(f9,4.2,-1,1.2,5),...win(f9,9.9,-.9,.8,2.1,1,{kind:'round'}),...win(f9,12.5,.2,.8,2.2,1,{kind:'round'})],face_);wall(f10,E,win(f10,2.9,0,.7,1.7,1,{kind:'round'}),face_);wall(f11,E,[...twin(f11,1.3),...twin(f11,5.3),...gate(f11,1.5,-2.8,1.2,2.6),...win(f11,5.1,-1.2,.8,1.1)],face_);wall(f12,E,[...twin(f12,7.6),...win(f12,8,-.8,.8,1.2)],face_)
    for(const f of [f1,f2,f3,f4,f5,f6,f7,f8,f9,f10,f11,f12]){eave(f,E,'#8b6f58');loose('#a29475',PLAIN,()=>block(f,-.05,f.long+.05,-3.2,-2.5,.16))}
    // Roofs of the arms: hipped towards the outside, running into the lantern.
    const g=(l,y)=>l.map(q=>P(q,y)),e=E-.1,T=10.7,far=([x,z],o)=>{const l=Math.hypot(x-O[0],z-O[1]);return [x+(x-O[0])/l*o,z+(z-O[1])/l*o]},a=l=>l.map(q=>P(far(q,.45),e)),c=P(O,T),W=P([-4.9,.4],T),N=P([5,-10.2],T-.4),N2=P([.6,-9.2],T-.4),s_=P([9,1.6],T),v=P([15.6,-5.7],T)
    const [A1,A2,A3,A4,A5,A6,A7,A8,A9,A10,A11,A12]=a([[-7.2,5.6],[5.9,2.5],[7.3,8],[14.8,5.9],[13.3,-.6],[21,-2.5],[19.2,-10.4],[11.3,-8.3],[9.5,-15.3],[-4.3,-12],[-2.9,-6.2],[-10.7,-4.2]])
    roof([[A12,A1,W],[A1,A2,c,W],[A2,A3,s_],[A2,s_,c],[A3,A4,s_],[A4,A5,c,s_],[A5,A6,v,c],[A6,A7,v],[A7,A8,c,v],[A8,A9,N,c],[A9,A10,N2,N],[A10,A11,N2],[A11,A12,W,c],[A11,c,N,N2]]);loose(RED,PLAIN,()=>{for(const [p0,p1] of [[W,c],[N2,N],[N,c],[s_,c],[v,c],[A12,W],[A1,W],[A3,s_],[A4,s_],[A6,v],[A7,v],[A9,N],[A10,N2]])k.beam(p0,p1,.3,.2)})
    // Apses.
    const apse=(x,z,r,mid_,ops)=>{const H=2.1,q=drum(x,z,r,ops.map(([b])=>[b,1]),22);use(face_,()=>k.solid([...q].reverse(),-4.5,H,{openings:ops.map(([b,y,w,h])=>[b,y,'round',w,h,.5,'pane']),centre:[x,z],under:false}));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.16,r+.16,H-.3,H,22));loose('#a29475',PLAIN,()=>k.cone(x,z,r+.14,r+.14,-3.4,-2.6,22));const t=arc(x,z,r+.4,mid_-90,mid_+90,8),o=[x,H+(r>3?2.9:2.3),z];roof(t.slice(1).map((b,i)=>[P(t[i],H-.05),P(b,H-.05),o]))}
    apse(20.1,-6.4,3.5,102,[[60,-1.2,.8,1.5],[105,-1.1,.85,1.6],[150,-1.2,.8,1.5]]);apse(14,2.4,2.55,103,[[70,-1.1,.65,1.3],[125,-1.1,.65,1.3]]);apse(10.7,-11.3,2.55,80,[[45,-1.1,.65,1.3],[100,-1.1,.65,1.3]])
    // Lantern.
    const L=arc(...O,2.95,8,368,8),y0=8,y1=12.7;L.forEach((q,i)=>{const f=F(L[(i+1)%8],q),n=f.long/2;wall(f,y1,[[f.at(n),10,'round',.85,1.75,.3,'pane']],{ink:'#cdbf9f',kind:ASHLAR,y0});loose(TRIM,PLAIN,()=>{arch(f,n,10,11.32,.43,.2,.08,8);block(f,-.05,f.long+.05,9.5,9.72,.12);block(f,-.1,f.long+.1,y1-.3,y1,.2);block(f,-.12,.14,9.7,y1-.3,.1);block(f,f.long-.14,f.long+.12,9.7,y1-.3,.1)})});S.cap(...O,3,12.7,15.7,{turn:8,lip:.4,knob:1.1,foot:.1})
  }

  /** The brewery beside the tower. */
  function brewery(){
    const Q=[[-14.1,28.6],[-6.5,31.7],[-1.6,16.3],[-10.5,14.6]],[s,e,n,w]=S.sides(Q),E=6,face_=stone('#b09c7a')
    wall(e,E,[...gate(e,3,-1.1,2.6,2.5,'round'),...gate(e,6,1.5,1,2.3,'rect'),...win(e,9.3,3.6,.75,1),...win(e,14.6,.4,.5,.6),...win(e,12.2,3.6,.75,1)],{...face_,y0:-3});for(const [f,l] of [[s,[...win(s,3.8,7.6,.7,.8),...dark(s,5.4,1.2)]],[n,[...win(n,4.6,7.6,.7,.8),...win(n,3,2.4,.8,1),...win(n,6.4,2.4,.8,1)]]])gab(f,E,11.7,l,{ink:'#bfb08e',base:-3});wall(w,E,[...win(w,4,3.6,.7,.9),...win(w,10,3.6,.7,.9)],{...face_,y0:-1})
    eave(e,E);const r=saddle([Q[1],Q[2],Q[3],Q[0]],E,11.4);S.brow(e,7.2,8,[E,11.4,4.4],1.2,.55);use({ink:TRIM,kind:PLAIN},()=>k.stairs([...e.at(11,.8),-1.2],[...e.at(6.6,.8),1.45],1.3,{solidTo:-2.5}));loose('#4c4640',IRON,()=>{k.beam(spot(e,11,1.45,-.2),spot(e,6,1.45,2.5),.06);for(let i=0;i<8;i++)k.beam(spot(e,11-i*.6,1.45,-1.2+i*.36),spot(e,11-i*.6,1.45,-.2+i*.36),.04)})
  }

  /** Office house on the north side with the old gate tower. */
  function office(){
    const Q=[[-56.3,-50],[-26.1,-51.5],[-26.3,-58.6],[-56.5,-58.4]],[s,e,n,w]=S.sides(Q),y=[2.9,1.1,-2.2],pl={ink:CREAM,kind:PLASTER},E=3.6,T=9.9
    wall(s,E,[...[2,5.2,8.2,11,14,17.7,21.4,25,28.2].flatMap(c=>[...white(s,c,1.4,1.4),...([2,17.7].includes(c)?gate(s,c,-3,1.2,2.4,'segment'):white(s,c,-2,1.5))])],{...pl,y0:-5});wall(n,3,[...[3.8,7.6,11.7,14.7,17.8,21,24.2,27].flatMap(c=>[...white(n,c,.4,1.5),...white(n,c,-3.4,1.5)])],{...pl,y0:-4.4});wall(n,-4.4,[],stone('#a89a80'));loose('#cdb98a',PLAIN,()=>{block(n,0,n.long,-4.5,-4.2,.1);block(n,0,n.long,2.7,3,.2)})
    S.gable(e,[0,E],[3.5,T+.2],[e.long,3],[...white(e,1.5,6.6,1.4),...white(e,1.5,3.6,1.3),...white(e,4.6,3.6,1.3)],{ink:CREAM,trim:'#d8caa6',base:-9});eave(s,E);eave(n,3);saddle(Q,E,T,[0,0],{y2:3})
    for(const [f,l] of [[s,[[5,even(3.5,27,7)],[7.5,even(6,25,6)]]],[n,[[4.6,even(4,26,6)],[7.3,even(7,23,5)]]]])for(const [h,c] of l)c.forEach(q=>S.brow(f,q,h,[f===s?E:3,T,3.6],.95,.4));for(const [x,z] of [[-36,-55.6],[-46,-54.8]])chimney(x,z,8.6,11,0,.4)
    // Lower house at its end and the tall one beside the gate, boarded on its narrow side.
    const L=[[-26.1,-51.6],[-20.6,-51.2],[-20.8,-57.6],[-26.3,-58.4]];S.sides(L).forEach((f,i)=>i<3&&wall(f,-.4,i%2?[]:white(f,2.6,-2.8,1.3),pl));saddle(L,-.4,3,[0,2.6])
    const G=[[-64.7,-50.5],[-56.3,-50],[-56.5,-58.4],[-63.8,-58.1]],[a,b,c,d]=S.sides(G),H=5.4,U=12.6,grey={ink:'#d5cbb8',kind:PLASTER};wall(a,1.4,[...win(a,5.6,-2.4,.8,1.2)],stone('#ab9c80'));wall(a,H,[...win(a,2.8,2.6,.8,1.2),...win(a,5.8,2.6,.8,1.2)],{ink:BOARDS,kind:WOOD,y0:1.4});wall(c,H,[],grey);loose('#8d8068',PLAIN,()=>block(c,.4,c.long-.4,-1.6,-.6,.05))
    S.gable(d,[0,H],[3.9,U],[d.long,H],[...win(d,3.9,7.4,.8,1.2)],{ink:BOARDS,trim:'#5d5048',base:1.4});wall(d,1.4,[],stone('#ab9c80'));loose('#3c3632',WOOD,()=>{for(let u=.4;u<d.long;u+=.5)block(d,u-.03,u+.03,1.4,H+Math.min(u,d.long-u)*1.7,.06)});S.gable(b,[0,H],[b.long/2,U],[b.long,H],[],{ink:'#cfc5b2',trim:TRIM,base:-3});saddle(G,H,U)
    use(stone('#ab9c80'),()=>{m.buttress(a,.8,1.6,-6,3,{out:1,low:2,cap:1.6});m.buttress(d,d.long-.8,1.6,-7,2.4,{out:.9,low:1.9,cap:1.5})})
    // Inner gate between this house and the western wall.
    const g=F([-64.9,-45],[-64.9,-50.6]),h=F([-63.6,-50.6],[-63.6,-45]);for(const f of [g,h])wall(f,1.3,[[f.at(2.8),-5,'pointed',3.2,4.6,.6,'open']],{...stone(STONE),y0:-7});use(stone(STONE),()=>k.lid(turned([[-64.9,-45],[-64.9,-50.6],[-63.6,-50.6],[-63.6,-45]]),1.3));loose(TRIM,PLAIN,()=>arch(g,2.8,-5,-2,1.6,.35,.08,10));loose('#3a3029',WOOD,()=>block(h,1.2,1.4,-4.6,-1,-.7,-2))
  }

  /** The western gatehouse: a horseshoe of thick walls around the ward, once full of guns. */
  function barbican(){
    const foot=-16,parts=[[[-93.2,-17.9],[-106.5,-17.2],[-111,-18.5],[-113.5,-21.7],[-114.4,-26.4],[-112.7,-48.2],[-98,-48.2],[-103.6,-23.2],[-93.4,-24.2]],[[-112.5,-52],[-110.1,-65.4],[-79.7,-64],[-79.8,-62.1],[-93,-57.5],[-99,-57.8],[-98.3,-52]]]
    for(const [i,q] of parts.entries()){use(stone('#a99a7c'),()=>k.solid(turned(q),foot,-2.6,{under:false}));grass([[]].concat(i?[[q[0],q[1],q[5],q[6]],[q[1],q[2],q[3],q[4],q[5]]]:[[q[5],q[6],q[7],q[4]],[q[4],q[7],q[3]],[q[3],q[7],q[2]],[q[2],q[7],q[1]],[q[1],q[7],q[8],q[0]]]).filter(l=>l.length).map(l=>l.map(v=>P(v,-2.55))),'#87904f')}
    const f=F([-112.7,-52.2],[-112.7,-48]),g=F([-98.1,-48],[-98.1,-52.2]);for(const [w,y] of [[f,-9.4],[g,-7]]){wall(w,-2.2,[[w.at(2.1),y,'round',2.7,3.4,.8,'open']],{...stone('#b3a284'),y0:foot});loose(TRIM,PLAIN,()=>arch(w,2.1,y,y+2.05,1.35,.4,.1,10))}
    use(stone('#8f8268'),()=>{for(const z of [-52,-48.2]){const w=z<-50?F([-98.2,z+.8],[-112.6,z+.8]):F([-112.6,z-.8],[-98.2,z-.8]);wall(w,-3,[],{...stone('#8f8268'),y0:-11})}});use({ink:'#6f6552',kind:RUBBLE},()=>up([[-112.6,-51.2],[-98.2,-51.2],[-98.2,-49],[-112.6,-49]].map(q=>P(q,-3.6))));loose(PAVE,PAVING,()=>up([[-113,-9.35,-51.4],[-113,-9.35,-48.8],[-98,-6.95,-48.8],[-98,-6.95,-51.4]]));use(stone('#a99a7c'),()=>up([[-112.7,-52.2],[-98.1,-52.2],[-98.1,-48],[-112.7,-48]].map(q=>P(q,-2.2))))
    const o={band:0,holes:3.4,thick:1.4,broken:1};rampart([[-111.9,-55,-.8],[-110.1,-65.4,-1.6],[-96,-64.8,-1],[-79.7,-64,-2]].reverse().map(q=>q),{...o,foot,holes:0});rampart([[-93.2,-17.9,.8],[-99,-17.6,1.6],[-106.5,-17.2,3],[-111,-18.5,3.6],[-113.5,-21.7,3],[-114.4,-26.4,.6],[-113.4,-40,-.6],[-112.7,-47.6,-.4]].reverse(),{...o,foot});rampart([[-93.4,-24.2,.4],[-103.6,-23.2,.2]],{...o,foot:-11,holes:0,thick:1})
    // Gate bay before the bridge, with its niches, and the vaults that open to the ward.
    const b=F([-113.1,-53.2],[-113.1,-47]);loose('#beb092',PLAIN,()=>{block(b,-.1,.7,foot,-1.2,.3);block(b,5.5,6.3,foot,-1.2,.3);block(b,-.1,6.3,-4.4,-4.1,.4);block(b,-.1,6.3,-1.4,-1,.4)});loose('#2f2a25',DARK,()=>{for(const u of [1.6,4.6])block(b,u-.3,u+.3,-3.6,-2.4,.42,.38);const v=F([-103.6,-23.2],[-97.9,-47.9]),q=F([-98,-47.9],[-103.4,-24]);for(const u of [4,9,14,19])k.polygon(Array.from({length:12},(_,i)=>i<2?spot(q,u+(i?1:-1),.05,-9.4):spot(q,u+Math.cos((i-1)/11*3.14)*1,.05,-7.4+Math.sin((i-1)/11*3.14)*.9)))})
    // Bridge over the ditch.
    use(stone('#a99a7c'),()=>{k.solid(turned([[-131,-52.4],[-112.6,-52.4],[-112.6,-48.6],[-131,-48.6]]),-9.9,-9.3);for(const x of [-128,-122,-116.4])k.solid(turned([[x-.9,-52.2],[x+.9,-52.2],[x+.9,-48.8],[x-.9,-48.8]]),-17,-9.9);for(const z of [-52.4,-48.9])k.solid(turned([[-131,z],[-113,z],[-113,z+.35],[-131,z+.35]]),-9.3,-8.4)})
    // The small house on the northern tower.
    const Q=[[-77.5,-68.2],[-63,-66.4],[-62.6,-73.8],[-76.7,-75.5]];S.sides(Q).forEach((f,i)=>{wall(f,2.6,i%2?white(f,3.6,.2,1.2):[3.4,7.2,11].flatMap(c=>white(f,c,-.2,1.3)),{ink:CREAM,kind:PLASTER,y0:-3.4});wall(f,-3.4,[],{...stone('#a99a7c'),y0:-19})});for(const f of S.sides(Q).filter((_,i)=>i%2))S.gable(f,[0,2.6],[f.long/2,6.6],[f.long,2.6],white(f,f.long/2,3.4,1.1),{ink:CREAM,trim:TRIM});saddle(Q,2.6,6.6,[0,0],{ink:DULL});chimney(-70,-70.6,5.8,7.8)
  }

  /** Three rondels and the great walls between them. */
  function defences(){
    /** A gun tower: rows of [sill, width, height, step] ports, frieze at y. */
    const rondel=(ring,foot,rim,{frieze,rows,thick=2.6,floor=rim-1.3,face_=stone(PALE)})=>{const n=ring.length;use(face_,()=>k.solid(turned(ring),foot,floor,{under:false}));const c=ring.reduce((a,q)=>[a[0]+q[0]/n,a[1]+q[1]/n],[0,0]),sides=ring.map((q,i)=>F(q,ring[(i+1)%n]))
      const inner=ring.map(q=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1]);return [q[0]+(c[0]-q[0])/l*thick,q[1]+(c[1]-q[1])/l*thick]}),h=i=>rim+Math.sin(i*2.1)*.3;use(face_,()=>ring.forEach((q,i)=>{const j=(i+1)%n,a=h(i),b=h(j);k.quad(P(q,floor),P(ring[j],floor),P(ring[j],b),P(q,a));k.quad(P(inner[j],floor),P(inner[i],floor),P(inner[i],a),P(inner[j],b));up([P(q,a),P(ring[j],b),P(inner[j],b),P(inner[i],a)])}))
      loose('#a59c8e',PAVING,()=>up(inner.map(q=>P(q,floor+.04))));sides.forEach((f,i)=>{if(frieze)loose(TRIM,PLAIN,()=>{const s=f.long/Math.max(1,Math.round(f.long/.85));for(let u=0;u<f.long-.01;u+=s){block(f,u+s*.2,u+s*.8,frieze-.55,frieze-.1,.24)}block(f,-.05,f.long+.05,frieze-.1,frieze+.25,.34)})})
      let run=0;sides.forEach(f=>{for(const [y,w,t,step] of rows){for(let u=(step-run%step)%step;u<f.long;u+=step)if(u>w/2+.1&&u<f.long-w/2-.1){loose('#2b2622',DARK,()=>block(f,u-w/2,u+w/2,y,y+t,.05));loose('#d3c6a8',PLAIN,()=>{block(f,u-w/2-.2,u+w/2+.2,y+t,y+t+.22,.1);block(f,u-w/2-.2,u+w/2+.2,y-.2,y,.1)})}}run+=f.long});return inner}
    rondel([[-4.7,62.5],[-7,72],[-7.2,80.2],[-5.2,83.6],[-2.1,86],[.5,86.2],[3,85.1],[5.4,83],[6.8,79.9],[8.4,72.6],[9.3,65.7]],-13,1.8,{frieze:-4.3,rows:[[-1.4,1,.7,4.4],[-7.4,.8,.6,5.2],[-10.4,.7,.6,4.8]]})
    const se=[[106.4,7.9],[105.8,9.5],[103.4,15.6],[102.7,17.4],[107,18.9],[110.1,19.9],[113.3,19.9],[115.4,18.1],[116.3,15.3],[115.8,12.3],[112.9,9.8]];rondel(se,-22,-7.2,{frieze:-12.4,rows:[[-10.2,.9,.7,4],[-14.6,.8,.6,4.6],[-17.4,.7,.6,4.4]],thick:1.8});rampart(se.slice(3).map((q,i)=>[...q,-5.9+Math.sin(i*2)*.3]),{band:0,holes:0,foot:-7.3,thick:.8,broken:.9})
    rondel(arc(85.8,-72.5,9.9,0,360,28).reverse(),-23,-7.6,{frieze:-12.2,rows:[[-10,1,.7,4.8],[-14.6,.8,.6,5],[-17.6,.8,.7,5.6]],thick:3})
    rampart(WEST.slice(0,-1),{holes:5.4});rampart(SLOPE,{holes:6.2,broken:.6});rampart(SOUTH,{holes:3});rampart(GATE,{holes:4.6});rampart(EAST,{holes:4.8});rampart(NORTH,{holes:0,broken:.25,ink:'#968a75'});rampart(YARD,{holes:0,broken:.2,band:9,cover:'#84934f'});rampart(INNER.slice(0,2),{holes:0,band:8.4});rampart(INNER.slice(2,5),{holes:0,band:8.4});rampart(INNER.slice(5),{holes:0,band:8});rampart(HIGH,{holes:0,band:4,thick:1})
    // Gate piers and the walls beside the road.
    rampart([[25,65.6,-1.2],[24.4,61.2,-.6],[28.8,57.7,-.4],[28.4,54.5,1]].reverse(),{band:0,holes:0,thick:1});rampart([[39.4,60.7,-2],[37.6,53.7,.4],[36.3,50.3,1]],{band:0,holes:0,thick:1});for(const [x,z] of [[27.4,65],[35.2,63.8]])use(stone(PALE,ASHLAR),()=>{k.solid(arc(x,z,1.2,55,415,4).reverse(),-7,-1.6);k.solid(arc(x,z,1.45,55,415,4).reverse(),-1.6,-1.3)});rampart([[35.2,63.8,-3],[39.5,62.9,-3]],{band:0,holes:0});rampart([[25,65.6,-2.4],[27.4,65,-2.4]],{band:0,holes:0})
    // Counterscarps beyond the ditch.
    rampart([[126.8,19],[128.2,9],[125.6,1],[122.2,-1.6],[118,-24],[113.6,-50.4],[113.8,-64],[112.9,-86.8]].map(q=>[...q,-11.6]).reverse(),{band:0,holes:0,foot:-21,ink:'#a99a7c',thick:1.4});rampart([[106,18],[103,24]].map(q=>[...q,-7]),{band:0,holes:0});rampart([[-62.8,-70],[-31.9,-64.2],[8,-70.4],[49.3,-76.9],[74,-84.4],[93.9,-89.3]].map(([x,z],i)=>[x,z,[-7,-10.6,-14.6,-18.2,-18.8,-17.4][i]]).reverse(),{band:0,holes:0,thick:.8,broken:.2})
    use(stone('#a99a7c'),()=>{k.solid(turned([[96,-90.6],[112.8,-93.6],[112.8,-88.6],[96.4,-85.6]]),-12.9,-12.3);k.solid(turned([[103,-91.8],[105,-92.2],[105.6,-87.2],[103.6,-86.9]]),-22,-12.9);k.solid(turned([[93,-92],[96.4,-91],[96.6,-84.6],[94,-85]]),-22,-12.2)})
  }

  /** The house of the tenant, a school for many years, and the sheds of the estate. */
  function school(){
    const W=[[31.8,40],[38.6,52.4],[51.2,46.7],[43.7,33.9]],M=[[49.9,43.8],[60.3,38.9],[54.3,27.6],[44.2,33.6]],pl={ink:'#e8dfcb',kind:PLASTER}
    // Long western part with its mansard roof, wider part to the east.
    const A=[[38.6,52.4],[51.2,46.7],[51,29.8],[31.8,40]],s=F([38.6,52.4],[51.2,46.7]),s2=F([49.9,43.8],[60.3,38.9]),s3=F([60.3,38.9],[72.3,31.3]),e=F([72.3,31.3],[64.3,27.6]),n=F([64.3,27.6],[60.1,24.1]),n2=F([60.1,24.1],[51.4,28.6]),n3=F([51.4,30.2],[31.8,40]),w=F([31.8,40],[38.6,52.4]),lo=-1.4,hi=3.9
    wall(s,6,[1.9,5,8.2,11.6].flatMap(c=>[...white(s,c,4,1.5),...white(s,c,.4,1.6)]),{...pl,y0:-4});wall(s2,6.4,[2.2,5.6,9].flatMap(c=>[...white(s2,c,3.4,1.5),...white(s2,c,.2,1.3)]),{...pl,y0:-4});wall(s3,5,[2.4,5.6,9,12].flatMap(c=>[...white(s3,c,2.8,1.4),...white(s3,c,-.6,1.4)]),{...pl,y0:-5});wall(e,5,[2.6,6.2].flatMap(c=>white(e,c,2.4,1.4)),{...pl,y0:-5})
    wall(n,3.4,[],{...pl,y0:-5});wall(n2,3.5,even(1.4,8.4,4).flatMap(c=>[...white(n2,c,1,1.7),...white(n2,c,-2.6,1.5)]),{...pl,y0:-5});wall(n3,4,even(1.6,20.4,7).flatMap((c,i)=>[...white(n3,c,2.2,1.4),...(i?white(n3,c,-1.6,1.7):gate(n3,c,-3,1.3,2.8,'rect'))]),{...pl,y0:-5});wall(w,6,[1.6,5,8.6,12].flatMap(c=>[...white(w,c,2,1.5),...white(w,c,-1.2,1.5)]),{...pl,y0:-4});for(const [f,y] of [[s,6],[s2,6.4],[s3,5],[e,5],[n2,3.5],[n3,4],[w,6]])eave(f,y,'#c9bfa9')
    const R0=[37.4,43.6],R1=[56.2,33.2],T=10.4,a=(f,u,y,o=.4)=>spot(f,u,o,y-.1);roof([[a(s,-.4,6),a(s,s.long,6),P(mid(R0,R1,.75),T),P(R0,T)],[a(n3,0,4),a(n3,n3.long+.4,4),P(R0,T),P(R1,T)],[a(w,-.4,4),a(w,w.long+.4,6),P(R0,T)]]);ridge(R0,R1,T)
    const H=12.8,ca=[55,37.2],cb=[55.7,31];roof([[a(s2,-.4,6.4),a(s2,s2.long+.4,6.4),P(ca,H)],[a(n2,-.4,3.5),a(n2,n2.long+.4,3.5),P(cb,H)],[a(n2,n2.long+.4,3.5),a(s2,-.4,6.4),P(ca,H),P(cb,H)],[a(s2,s2.long+.4,6.4),a(n2,-.4,3.5),P(cb,H),P(ca,H)]]);ridge(ca,cb,H);const r3=P([65.8,30],9.6);roof([[a(s3,0,5),a(s3,s3.long+.4,5),r3,P([56,34],9.8)],[a(e,-.4,5),a(e,e.long+.4,5),r3],[a(e,e.long+.4,5),a(n,n.long,3.4),P([56,34],9.8),r3]]);chimney(50.6,35.6,9.6,13.2,30,.5);chimney(41.6,41,9.6,12,30,.5)
    // Wide dormers of the middle part, box dormers and long eyebrows of the other.
    for(const [f,y,o] of [[s2,7.6,-1.1],[n2,4.9,-1.2]]){const c=f.long/2,g=f.part(c-3,c+3,o),q=(u,v,h)=>spot(g,u,v,h);wall(g,y+2,[...white(g,1.6,y+.5,1.2),...white(g,4.4,y+.5,1.2)],{...pl,y0:y-.8});for(const [p0,p1] of [[g.at(0,-3),g.at(0)],[g.at(6),g.at(6,-3)]])wall(F(p0,p1),y+2,[],{...pl,y0:y-.8});roof([[q(-.35,.35,y+1.95),q(6.35,.35,y+1.95),q(4.6,-1.8,y+3.7),q(1.4,-1.8,y+3.7)],[q(-.35,.35,y+1.95),q(1.4,-1.8,y+3.7),q(1.4,-4.4,y+3.9),q(-.35,-3.4,y+1.95)],[q(6.35,.35,y+1.95),q(4.6,-1.8,y+3.7),q(4.6,-4.4,y+3.9),q(6.35,-3.4,y+1.95)],[q(1.4,-1.8,y+3.7),q(4.6,-1.8,y+3.7),q(4.6,-4.4,y+3.9),q(1.4,-4.4,y+3.9)]])}
    m.sheds(s,6,T,8,[[2,7.3],[5.2,7.3],[8.4,7.3],[11.4,7.3]],{w:1.2,h:.9,ink:RED,wall:'#e8dfcb'});S.brow(s,4,9.1,[6,T,8],2.4,.4);S.brow(n3,6,6,[4,T,7.4],2.8,.5);S.brow(n3,14,6,[4,T,7.4],2.8,.5);S.brow(n3,10,8.4,[4,T,7.4],3,.4)
    // Veranda on the garden side.
    const g=s.part(3.4,8.8,2.2);wall(g,2.2,[1.2,2.8,4.4].flatMap(c=>white(g,c,-.8,1.8)),{...pl,y0:-4});for(const u of [3.4,8.8]){const f=u<4?F(s.at(u,0),s.at(u,2.2)):F(s.at(u,2.2),s.at(u,0));wall(f,2.2,white(f,1.1,-.8,1.8),{...pl,y0:-4})}roof([[spot(s,3.1,2.6,2.1),spot(s,9.1,2.6,2.1),spot(s,9.1,0,3.2),spot(s,3.1,0,3.2)]],BLACK)
  }
  function farm(){
    // The barn, its hipped end house, the donkey stable and the cheese house.
    const Q=[[74.5,14.4],[86.7,13.7],[82.9,-25.5],[71.1,-24.5]],[s,e,n,w]=S.sides(Q),E=2.4,T=10.4,face_=stone('#b9a987');wall(w,E,[...even(2.4,20.8,8).flatMap(c=>win(w,c,.9,.7,.7)),...[27,29.4,32,34.4].flatMap(c=>[...win(w,c,1,.7,.6),...win(w,c,-2.4,.9,1.1)]),...[9,18.9].flatMap(c=>gate(w,c,-3.7,3.5,3.4,'segment')),...gate(w,31.8,-3.7,1,2.2,'rect')],{...face_,y0:-6});wall(e,E,[...even(1.6,4.6,2).flatMap(c=>dark(e,c,.7,.5,.5)),...[5.8,10.7,20.6,30.6].flatMap(c=>dark(e,c,-1.9,.5,.7))],{...face_,y0:-6});eave(w,E);eave(e,E)
    gab(n,E,T+.4,[...gate(n,n.long/2-.2,-1.4,.9,2,'rect'),...dark(n,6.2,6.6,.4,.6),...dark(n,3.6,4,.4,.6)],{ink:'#b9a987'});gab(s,E,T+.4,dark(s,6.4,7.6,.5,.7),{ink:'#b9a987'});saddle([Q[1],Q[2],Q[3],Q[0]],E,T,[0,0],{over:.3});loose('#c94f3f',PLAIN,()=>{for(const c of [18.4])block(w,c-1.7,c+1.7,2.7,2.9,.1)})
    const A=[[75.4,23.8],[84.7,23.4],[86.7,13.7],[74.5,14.4]],[a,b]=S.sides(A),h=1;wall(b,h,[],{...face_,y0:-6});const f3=F(A[3],A[0]);wall(f3,h,win(f3,4,-1.6,.8,1.1),{...face_,y0:-6});gab(a,h,8.7,[...win(a,2,2.2,.8,.9),...win(a,6,2.2,.8,.9)],{ink:'#bfb08e'});saddle([A[1],A[2],A[3],A[0]],h,8.4,[0,0],{over:.3})
    const D=[[58.5,-33.1],[68.8,-33.8],[68,-46.7],[57.7,-46]],[ds,de,dn,dw]=S.sides(D);wall(dn,-.6,[],{...stone('#a79b86'),y0:-9});wall(ds,-.6,[...gate(ds,3,-3.2,1.2,2.2,'rect'),...win(ds,7,-2.2,.8,.9)],face_);for(const [f,l] of [[dw,[...dark(dw,5.4,2.4,.6,.8),...dark(dw,8,2.4,.6,.8),...gate(dw,6.4,-3.2,1.4,2.4,'segment')]],[de,dark(de,6,2.4,.6,.8)]])gab(f,-.6,6.3,l,{ink:'#ada088'});saddle(D,-.6,6,[0,0],{over:.3})
    const K=[[16.7,49.7],[23.6,50],[24,43],[17.1,42.7]],[ks,ke,kn,kw]=S.sides(K),pl={ink:'#e3d8c0',kind:PLASTER};wall(ks,8.6,[...white(ks,2.3,7.4,.7),...white(ks,3.3,7.4,.7)],{...pl,y0:3});wall(ke,8.8,[...white(ke,1.3,7.2,1.1),...white(ke,3.4,3.8,1.7),...white(ke,1.2,5,.5,1),...white(ke,5.4,5,.7)],{...pl,y0:-1});wall(kn,8.2,[...white(kn,3.6,6.2,1.1),...gate(kn,2,2.8,1,2,'rect')],{...pl,y0:1});wall(kw,8.2,white(kw,3.5,6.2,1.1),{...pl,y0:1});for(const f of [ks,ke])wall(f,3,[],{...stone(STONE),y0:-5});const o=K.map(q=>mid([20.35,46.35],q,1.1));roof(o.map((q,i)=>[P(q,8.3),P(o[(i+1)%4],8.3),[20.35,12.3,46.35]]));chimney(21.8,45,9.6,12.2,0,.4)
    // Well house wall and the foundations found in the green court.
    const lay=(x0,z0,x1,z1,h=.9)=>use(stone('#c9bda4'),()=>k.solid([[x0,z0],[x0,z1],[x1,z1],[x1,z0]].reverse().reverse(),-3.4,-2.6+h));for(const q of [[26,1.4,27.2,7.6],[36.6,3,37.8,13.2],[27,6.2,37,7.4],[27,11.8,31.4,13.2],[33,11.8,37.6,13.2],[27,7.4,28,12]])lay(...q);loose('#cfc6b2',PAVING,()=>up([[28,-2.45,7.4],[36.6,-2.45,7.4],[36.6,-2.45,11.8],[28,-2.45,11.8]]))
  }
  /** Roads of pale paving, the pit with its basin, lawns and people. */
  function court(){
    const way=(l,w,ink=PAVE)=>loose(ink,PAVING,()=>{for(let i=1;i<l.length;i++){const f=F(l[i-1],l[i]),c=Math.ceil(f.long/1.6);for(let j=0;j<c;j++)up([[j-.06,w],[j+1.06,w],[j+1.06,-w],[j-.06,-w]].map(([q,o])=>{const [x,z]=f.at(q*f.long/c,o/2);return [x,Math.max(...[0,.6,1].map(t=>ground(...f.at(q*f.long/c,o/2*t))))+.1,z]}))}})
    way([[31,64.5],[31.6,56],[30.2,47],[28.6,35.5],[29.4,29.9],[33.9,27.5],[58.3,15.6],[62.6,11.1],[65,6],[64.4,-19.2],[61,-23],[25.7,-22.8],[-9.8,-22.6],[-18,-24.6],[-24,-30],[-30,-38],[-42,-43.6],[-52,-46.4],[-66,-48.4],[-80,-53],[-90,-54],[-98,-50.4]],6);way([[29.4,30],[24.3,25.6],[-3,10],[-8.6,8],[-11.4,3],[-15,-9],[-18,-20]],4.4);loose(PAVE,PAVING,()=>k.lid(turned(PAVED),-2.78));way([[66,20],[68.6,0],[67,-22]],5);way([[24,24],[26,8],[26.6,-6],[22,-20]],1.8,'#c4b89f');way([[44,-24],[50,-42]],3);way([[37,99],[34,81],[31.4,64]],6,'#9c9890');way([[-129,-51],[-150,-52]],4,'#9c9890')
    // Pit south of the road.
    const y=-4.7,pit=turned(PIT);loose('#c3b9a6',PAVING,()=>up(PIT.map(q=>P(q,y))));[[-1.2,-2],[-2,-2.2],[-2.2,-2.1],[-2.1,-2.3],[-2.3,2.8],[2.8,2.8],[2.8,2.8],[-1.1,-1.2]].forEach(([ya,yb],i)=>{
      const a=PIT[i],b=PIT[(i+1)%8],f=F(a,b),L=f.long,road=i>0&&i<4,o=(u,v)=>{const y=ya+(yb-ya)*clamp(u/L),g=f.at(clamp(u,0,L),-v);return spot(f,u,-v,(v?Math.max(up_(...g),-3.2):y)+(v>4?.05:.2))};use(stone('#a99a80'),()=>k.quad(spot(f,0,0,y-1),spot(f,L,0,y-1),spot(f,L,0,yb+.35),spot(f,0,0,ya+.35)))
      if(i!==7)loose(road?PAVE:GRASS,road?PAVING:TURF,()=>{for(const [v,w] of [[0,3.2],[3.2,5.2],[5.2,7.4]])for(const t of [0,L/2])up([o(t,v),o(t+L/2,v),o(t+L/2,w),o(t,w)])})
      if(i>0&&i<4)loose('#7d99b5',IRON,()=>{for(let u=0;u<=L;u+=1.2){const h=ya+(yb-ya)*u/L;k.beam(spot(f,u,-.2,h+.3),spot(f,u,-.2,h+1.4),.05)}k.beam(spot(f,0,-.2,ya+1.35),spot(f,L,-.2,yb+1.35),.06)})
    })
    loose('#b7ab95',PLAIN,()=>k.parapet(arc(15,29,2.1,0,360,10).reverse(),y,{thick:.4,breast:.7,high:0,merlon:9,gap:.01,loops:false}));loose('#6d8a86',WATER,()=>k.lid(arc(15,29,1.8,0,360,10).reverse(),y+.5))
    // Lawn inside the wall by the brewery, tennis of light stone paths.
    loose('#c9c0ae',PAVING,()=>up([[-12.6,3.92,31],[-11.4,3.92,31],[-4,3.2,40],[-5.4,3.2,40]]))
    for(const [x,z,h,kind,ink] of [[42,-13,12.5,'fir','#3f5638'],[51,-3,10],[54,-13,6.5],[-1,-51,13],[-6,-50,10],[37,-52,10,'fir','#40553a'],[58,51,9,'fir','#40553a'],[66,48,11],[72,46,8,'round','#a5a04a'],[50,57,7],[43,60,6],[86,34,5],[80,42,8],[33,74,9],[42,76,10],[24,78,8],[-26,41,3,'bush'],[-16,46,2.6,'bush'],[-44,24,3,'bush'],[-82,2,5],[8,60,4],[-104,-20,4,'bush'],[96,-20,3,'bush'],[-22,-48,6]])p.tree(x,z,{h,kind,ink})
    for(let i=0;i<34;i++){const t=i/33,[x,z]=t<.5?mid([-108,-8],[-24,68],t*2):mid([-24,64],[-14,94],t*2-1);p.tree(x+Math.sin(i*3.1)*4,z+Math.cos(i*2.3)*4,{h:6+i*7%5,ink:['#55703a','#647d41','#4b6535'][i%3]})}
    for(let i=0;i<46;i++)p.tree(-116+i*47%196,-132-i*29%80,{h:9+i*5%7,ink:['#4b6535','#55703a'][i%2]})
    for(let i=0;i<84;i++){const x=-136+i*37%240,z=-74-Math.max(0,x)*.12-(i*17%50)*.9;p.tree(x,z,{h:9+i*5%6,ink:['#55703a','#647d41','#4b6535'][i%3]})}
    for(const [x,z,t,coat] of [[2,-23,60,'#46607a'],[3.2,-22.4,240,'#8a3d34'],[20,-21,190,'#5a5f70'],[30,22,250,'#6a7a42'],[-24,-32,85,'#b08a3a'],[31,42,10,'#7a4a5a'],[-84,-53.6,100,'#4f6a58']])p.person(x,z,t,{coat})
  }

  item(['Thick Henry','Dicker Heinrich'],['The round keep is the oldest of the three towers: more than 14 metres wide and still 27.5 metres high. Its battlements are broken, grass grows on its top.','Der runde Bergfried ist der älteste der drei Türme: mehr als 14 Meter dick und noch 27,5 Meter hoch. Seine Zinnen sind zerbrochen, obenauf wächst Gras.'],henry)
  item(['Marterturm','Marterturm'],['A residential tower of the high Middle Ages, raised by further storeys later. Its square walls are two metres thick. After the Thirty Years’ War grain was stored in it.','Ein Wohnturm des Hochmittelalters, später aufgestockt. Seine viereckigen Mauern sind zwei Meter dick. Nach dem Dreißigjährigen Krieg lagerte hier Korn.'],marter)
  item(['Pariser Turm','Pariser Turm'],['The third tower was given its baroque dome in the 17th century: two bulbs with an open lantern between them. With 57 metres it is the highest of the castle.','Der dritte Turm erhielt im 17. Jahrhundert seine barocke Haube: zwei Zwiebeln mit einer offenen Laterne dazwischen. Mit 57 Metern ist er der höchste der Burg.'],paris)
  item(['Castle church','Burgkirche'],['A Romanesque church of the 12th century in the shape of a cross with three apses, below a lantern of eight sides. From 1323 on the lords of Querfurt were buried here.','Eine romanische Kirche des 12. Jahrhunderts in Form eines Kreuzes mit drei Apsiden unter einem achteckigen Vierungsturm. Ab 1323 wurden die Herren von Querfurt hier begraben.'],church)
  item(['House of the princes','Fürstenhaus'],['The white house with two rows of cross windows and a red mansard roof was the residence of the later lords.','Das weiße Haus mit zwei Reihen von Kreuzfenstern und rotem Mansarddach war der Wohnsitz der späteren Herren.'],princes)
  item(['Granary and armoury','Korn- und Rüsthaus'],['Cardinal Albrecht of Brandenburg had this great store for grain and weapons built from 1531 to 1534. Three rows of small eyebrow dormers air the roof.','Kardinal Albrecht von Brandenburg ließ diesen großen Speicher für Korn und Waffen von 1531 bis 1534 bauen. Drei Reihen kleiner Fledermausgauben lüften das Dach.'],granary)
  item(['Brewery','Brauhaus'],['A plain house of rubble stone with a wide cellar door.','Ein schlichtes Haus aus Bruchstein mit breitem Kellertor.'],brewery)
  item(['Office house','Amtshaus'],['The cream-coloured house of 1797 stands on the wall above the northern slope. Beside it a taller house with boarded walls guards the inner gate.','Das cremefarbene Haus von 1797 steht auf der Mauer über dem Nordhang. Daneben sichert ein höheres Haus mit verbretterten Wänden das innere Tor.'],office)
  item(['Western gate','Westtoranlage'],['Since 1479 thick walls in the shape of a horseshoe have shielded the way in. Whoever passed the outer gate stood in a ward under fire from all sides.','Seit 1479 schirmen dicke Mauern in Form eines Hufeisens den Zugang ab. Wer das äußere Tor durchschritt, stand in einem Hof, der von allen Seiten beschossen werden konnte.'],barbican)
  item(['Gun towers and ring walls','Bastionen und Ringmauern'],['Two ring walls and a ditch cut into the rock surround the castle. Three round gun towers of the late Middle Ages sweep the ditch.','Zwei Ringmauern und ein in den Fels gehauener Graben umgeben die Burg. Drei runde Geschütztürme des späten Mittelalters bestreichen den Graben.'],defences)
  item(['Tenant’s house','Altes Pächterwohnhaus'],['The leaseholder of the estate lived in this wide house with a gable in the middle.','In diesem breiten Haus mit Giebel in der Mitte wohnte der Pächter des Gutes.'],school)
  item(['Farm buildings','Wirtschaftsgebäude'],['The long barn, the donkey stable and the little cheese house recall that the castle was a large farm for centuries.','Die lange Scheune, der Eselstall und das Käsehäuschen erinnern daran, dass die Burg jahrhundertelang auch ein großer Gutshof war.'],farm)
  court()
}

export const castle=inValley(town,{river:-27.5,ground:'#7a8456',roofs:[['#b45b3e',TILES],['#a3513a',TILES],['#bd6646',TILES],['#94503c',TILES],['#6b5550',TILES]]},{
  id:'querfurt',name:['Querfurt Castle','Burg Querfurt'],place:['Querfurt, Saxony-Anhalt','Querfurt, Sachsen-Anhalt'],spot:[11.5936,51.37695],near:30,zero:201.5,office:'ie',park:170,reach:240,
  look:{wall:[STONE,RUBBLE],trim:TRIM,roof:[RED,TILES],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[205,38],level:[[[[-260,-240],[-260,240],[260,240],[260,-240]],land]],clear:(x,z)=>within(GLADE,x,z),mini:{view:[[0,4,-4],205,28,290],foot:-14},table:[2,-4,122,205],more,
  about:['The ground plan follows the map of today. Heights and most windows were measured in five aerial photographs whose cameras were solved together with that plan, to about a third of a metre in the core of the castle and one to two metres at the outer walls. No usable open survey of the hill was at hand: ditch, slopes and wall tops are read from the same photographs. Estimated are sides that no photograph shows well, such as the west front of the church and the vaults of the western gate.','Der Grundriss folgt der heutigen Karte. Höhen und die meisten Fenster wurden in fünf Luftbildern gemessen, deren Kameras zusammen mit diesem Plan berechnet wurden, im Kern der Burg auf etwa einen Drittelmeter, an den Außenmauern auf ein bis zwei Meter genau. Eine nutzbare offene Vermessung des Berges lag nicht vor: Graben, Hänge und Mauerkronen sind aus denselben Fotos gelesen. Geschätzt sind Seiten, die kein Foto gut zeigt, etwa die Westseite der Kirche und die Gewölbe der Westtoranlage.'],
  stages:[[2025,['Today','Heute'],['The castle with its three towers, two ring walls and the buildings of the later estate.','Die Burg mit ihren drei Türmen, zwei Ringmauern und den Gebäuden des späteren Gutes.']]],
  home:[[0,4,-4],205,26,250],
  sights:[[['Church and court','Kirche und Hof'],[6,3,0],152,30,62],[['Pariser Turm','Pariser Turm'],[30,26,-32],165,12,58],[['Marterturm','Marterturm'],[-22,17,28],196,14,70],[['Thick Henry','Dicker Heinrich'],[-63,14,-18],100,24,60],[['House of the princes','Fürstenhaus'],[-22,8,4],30,24,48,undefined,[60,38]],[['Western gate','Westtoranlage'],[-94,-6,-42],292,30,78,undefined,[270,36]],[['South bastion','Südbastion'],[2,-3,72],190,16,52],[['East side','Ostseite'],[84,-6,-10],62,24,120,undefined,[110,36]]],
  story:[
    ['A list of tithes of the monastery of Hersfeld from the late 9th century names Querfurt among the fortified places. Around the year 1000 a stone house of two storeys stood here. Brun, a son of the family, went out as a missionary and was killed in 1009.','Ein Zehntverzeichnis des Klosters Hersfeld aus dem späten 9. Jahrhundert nennt Querfurt unter den befestigten Orten. Um das Jahr 1000 stand hier ein steinernes Haus mit zwei Geschossen. Brun, ein Sohn der Familie, zog als Missionar aus und wurde 1009 getötet.'],
    ['In the 12th and 13th centuries the lords of Querfurt built the church, the keep, two houses and a ring wall. A second ring wall with a ditch cut into the rock followed, and in the 15th century three round gun towers and the western gate. The castle covers about 3.5 hectares, among the largest in Germany.','Im 12. und 13. Jahrhundert bauten die Herren von Querfurt Kirche, Bergfried, zwei Wohnhäuser und eine Ringmauer. Eine zweite Ringmauer mit einem Graben im Fels folgte, im 15. Jahrhundert kamen drei runde Geschütztürme und die Westtoranlage hinzu. Die Burg misst etwa 3,5 Hektar und gehört zu den größten in Deutschland.'],
    ['The family died out in 1496 and the archbishops of Magdeburg took over. The castle was fought over in the Thirty Years’ War and fell to Electoral Saxony in 1635. From 1657 to 1746 it belonged to the dukes of Saxe-Weissenfels, who turned the old house into a baroque residence.','1496 starb die Familie aus, die Erzbischöfe von Magdeburg übernahmen die Burg. Im Dreißigjährigen Krieg wurde um sie gekämpft, 1635 fiel sie an Kursachsen. Von 1657 bis 1746 gehörte sie den Herzögen von Sachsen-Weißenfels, die aus dem alten Haus einen barocken Wohnsitz machten.'],
    ['Under Prussia it was a state farm from 1815 to 1936. A museum opened in one of the gun towers in 1931. Films such as “Black Death” and “The Physician” were shot here.','Unter Preußen war sie von 1815 bis 1936 ein Staatsgut. 1931 öffnete in einem der Geschütztürme ein Museum. Filme wie „Black Death“ und „Der Medicus“ wurden hier gedreht.']],
  sources:[['Alle Burgen: Burg Querfurt (German)','https://www.alleburgen.de/bd.php?id=26724'],['Burgenwelt: Burg Querfurt (German)','https://www.burgenwelt.org/deutschland/querfurt/burgenwelt-querfurt-deutschland.pdf']]
})
