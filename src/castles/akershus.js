import {ASHLAR,BRICK,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,within,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/akershus.js'

// Akershus. Outlines of castle, fortress walls and shore from OpenStreetMap in metres around 10.7362 E, 59.9066 N. Heights by the scale of photographs
// taken from the harbour in the west, with the widths of the plan. Level 0 is the court, about 24 m above the fjord.
const SEA=-24,QUAY=-21.8,YARD=-15,EDGE=399,LIP=4
const RIVER=[[[164,400],[117,330],[53,170],[18,155],[22,150],[10,143],[-23,156],[-102,-66],[-95,-68],[-107,-136],[-180,-105],[-184,-107],[-189,-146],[-99,-187],[-102,-386],[-125,-397],[-126,-400],[-400,-400],[-400,400]]]
const BANKS=RIVER.map(r=>[r,grow(r,LIP)]),POND=[[50,-86],[44,-83],[45,-70],[50,-52],[58,-43],[58,-64],[60,-79],[58,-83]].map(([x,z])=>[x,z])
/* The rock with the castle, its western terrace and the high ground in the north, held by walls all around. */
const WEST=[[17,83],[-13,68],[-16,60],[-21,35],[-30,-4],[-36,-31],[-44,-31],[-50,-48],[-38,-51]],NORTH=[[-40,-60],[-42,-78],[-44,-93],[-43,-109],[-48,-113],[-49,-133],[-60,-134],[-47,-187],[-60,-208],[-44,-223],[-58,-284],[-48,-287],[-28,-264],[0,-275]]
const EAST=[[24,-255],[29,-200],[25,-122],[40,-117],[46,-109],[49,-102],[46,-83],[43,-58],[42,-55],[22,-53],[15,-52],[18,-30],[30,-14],[29,0],[21,5],[19,9],[19,36],[25,35],[27,44],[20,46],[24,67],[26,73],[28,79],[28,84],[25,88],[22,89]]
const HILL=[...WEST,...NORTH,...EAST],LAWN=[[22,89],[22,101],[17,115],[105,154],[105,87],[70,77],[95,-2],[121,-79],[139,-73],[187,-166],[151,-185],[111,-208],[101,-194],[59,-227],[24,-255]],INNER=grow(HILL,-3.4),GROUNDS=[...LAWN].reverse().concat([...EAST].slice(1,-1)).reverse(),GREEN=grow(GROUNDS,GROUNDS.reduce((s,p,i)=>{const q=GROUNDS[(i+1)%GROUNDS.length];return s+p[0]*q[1]-q[0]*p[1]},0)*HILL.reduce((s,p,i)=>{const q=HILL[(i+1)%HILL.length];return s+p[0]*q[1]-q[0]*p[1]},0)>0?-3.4:-3.4)
const BODY=[[-19,-40.3],[-16,-50.2],[14.6,-50.2],[13.8,-39.2],[11.3,-17.3],[14.6,-16.5],[12,1],[19.2,3],[19.2,26.6],[-12.9,26.9],[-12.9,-10.2],[-19,-10.2]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,line=(l,v)=>{if(v<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(v<=l[i][0])return mix(l[i-1][1],l[i][1],(v-l[i-1][0])/(l[i][0]-l[i-1][0]));return l.at(-1)[1]}
const far=(r,x,z)=>{let d=1e9;for(let i=0;i<r.length;i++){const [ax,az]=r[i],[bx,bz]=r[(i+1)%r.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
const wet=(x,z)=>RIVER.some(r=>within(r,x,z)),town=townOf(around)
/* The way along the west side of the castle and the top of the wall below it, by z. */
const ROAD=[[-62,0],[-50,-1.6],[-38,-2.2],[-10,-4.6],[27,-6.6],[50,-8],[70,-8.4]],RIM=[[-31,-6.2],[-4,-8.4],[35,-9.4],[68,-9.7]],LINE=[[-31,-36],[-4,-30],[35,-21],[60,-16],[68,-13]]
/** Ground on the rock. */
export function level(x,z){
  if(z<-50){const shelf=soft(-z,133,136)*soft(-x,20,23);return mix(mix(z>-64&&x<-14?line(ROAD,z):0,-3,soft(-z,170,270)),-5.4,shelf)}
  if(x>-12&&z<27||x>12&&z<34)return 0
  if(x<-37)return -5
  const road=line(ROAD,z);if(z>=27&&x>-6)return road
  const a=line(LINE,z)+3.2;return mix(road,line(RIM,z)+.1,soft(-x,Math.min(-a-4,20),-a))
}
const city=(x,z)=>QUAY+Math.max(8*soft(x,-60,140)*soft(-z,70,240),4.6*soft(x,125,215)*(1-soft(x,395,470))*(1-soft(z,150,300)))
/** Ground below the rock. */
function below(x,z,inside){
  const base=inside?YARD+3*soft(-z,130,240):city(x,z);if(x<-95&&z<150||x<-140||x>120||z>140||z<-310)return base
  const d=far(HILL,x,z);if(d>26)return base
  const e=x>10&&z>-260?(z<20?-8.6:-13.4):z>-50?(x<-36?-13:-14.6):z>-132?-7:-9;return Math.max(base,e-Math.max(0,d-.8)*(x<10?z<-31?2.3:1.05:.95))
}
export function land(x,z,natural){
  if(Math.abs(x)<EDGE&&Math.abs(z)<EDGE){
    if(wet(x,z))return SEA-2.5
    if(BANKS.some(([,w])=>within(w,x,z)))return QUAY-1
    if(within(HILL,x,z))return within(BODY,x,z)?-1.4:within(INNER,x,z)?level(x,z):Math.min(below(x,z,false),level(x,z)-2)
    if(within(GROUNDS,x,z)){if(within(POND,x,z))return YARD-2;return below(x,z,within(GREEN,x,z)||far(HILL,x,z)<9&&x>16&&z<86)}
    return below(x,z,false)
  }
  if(!town.dry(x,z))return SEA-2.5
  // The measured heights carry the roofs of the town.
  return mix(city(x,z),Math.max(natural-3,QUAY),soft(Math.hypot(x,z),450,900))
}
const STONE='#a2917a',GREY='#98907f',PALEBRICK='#bda488',REDBRICK='#a5806a',GABLE='#8c6c60',LIGHT='#cdbf9f',GLAZED='#35383f',LEAD='#a9b0b3',GREENS='#86a695',TILE='#87604f',COPE='#83574a',FRAME='#5f6d72'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:LIGHT,roof:GREENS,metal:'#3a4340'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:REDBRICK,pale:LIGHT,copper:GREENS,tile:TILE,gold:'#c9a44a'}),{person,tree,banner}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),none={n:1,kind:'rect',over:false,sill:false,rim:0},pane={...none,w:1.25,h:1.9,frame:[FRAME,.09],bars:[2,4,'#7d8a8e'],deep:.22},slit={...none,w:.3,h:1,back:'dark',deep:.7},door={...none,w:1.8,h:3,kind:'round',back:'door',deep:.7}
  const up=(p,y)=>[p[0],y,p[1]]
  /* A polygon turned so that it looks in the direction d. */
  const put=(pts,d)=>{const [a,b,c]=pts,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];k.polygon(q[0]*d[0]+q[1]*d[1]+q[2]*d[2]>0?pts:[...pts].reverse())}
  const inks=['#b7a68b','#8f836f','#8b8880','#c0ae90','#a68f73','#7d776c','#aba493','#a5806a']
  const own=(f,open)=>open.map(([[x,z],y,,w,h])=>[(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],y,w,h])
  /* Field stones of the walls, no two alike, clear of the windows. */
  const stones=(f,c,y0,y1,clear=[],a0=0,a1=f.long,out=.03,on=()=>true)=>{for(let i=0;i<c;i++){const a=.18+k.roll()*.34,b=a*(.4+k.roll()*.3),u=a0+a+k.roll()*(a1-a0-2*a),y=y0+k.roll()*(y1-y0),t=k.roll()*6;if(!on(u,y)||clear.some(([v,s,w,h])=>Math.abs(u-v)<w/2+a+.2&&y+b>s-.2&&y-b<s+h+.25))continue;loose(inks[Math.floor(k.roll()*8)],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>{const e=t+j*1.0472+k.roll()*.35,r=.8+k.roll()*.25;return [u+Math.cos(e)*a*r,y+Math.sin(e)*b*r]}),out))}}
  /* Upper part of a wall in brick, with a ragged lower edge: a thin sheet with holes at the windows, in upright strips. */
  const brick=(f,y0,y1,open,ink,{a=0,b=f.long,ragged=.5,o=.02}={})=>loose(ink,BRICK,()=>{
    const cuts=own(f,open),xs=[...new Set([a,b,...cuts.flatMap(([u,,w])=>[u-w/2-.05,u+w/2+.05]),...Array.from({length:Math.floor((b-a)/1.3)},(_,i)=>a+(i+1)*1.3)])].filter(u=>u>=a&&u<=b).sort((p,q)=>p-q);let e=y0
    for(let i=0;i<xs.length-1;i++){const [u,v]=[xs[i],xs[i+1]];if(v-u<.01)continue;const next=y0+(k.roll()-.5)*2*ragged,mid=(u+v)/2,hit=cuts.filter(([c,,w])=>Math.abs(mid-c)<w/2+.05).sort((p,q)=>p[1]-q[1]);let s=null
      for(const [,y,,h] of hit){if(y+h<y0){continue}const low=s===null?[e,next]:[s,s];if(y>Math.max(...low))n.sheet(f,[[u,low[0]],[v,low[1]],[v,y-.05],[u,y-.05]],o);s=y+h+.05}
      const low=s===null?[e,next]:[s,s];n.sheet(f,[[u,low[0]],[v,low[1]],[v,y1],[u,y1]],o);e=next}
  })
  const pipe=(f,u,y0,y1,ink='#5a4a44')=>loose(ink,PLAIN,()=>{const [x,z]=f.at(u,.16);k.cone(x,z,.08,.08,y0,y1,6);k.cone(x,z,.08,.22,y1-.4,y1,6)})
  const anchors=(f,us,y)=>loose('#3a3b3a',IRON,()=>{for(const u of us)k.beam(n.at(f,u,y,.05),n.at(f,u,y+.8,.05),.07)})
  /* A stepped gable: middle c, half width h, from y0 with its shoulders at y1 to its top. */
  const stepped=(f,c,h,y0,y1,top,count,{thick=.8,ink=GABLE,kind=BRICK,cuts=[],out=.12}={})=>{
    const rise=(top-y1)/(count-1),half=[[h,y0]],w=h/(count-.45);for(let i=0;i<count;i++){half.push([h-i*w,y1+i*rise]);if(i<count-1)half.push([h-(i+1)*w,y1+i*rise])}
    k.using({ink,kind},()=>k.plate(f.frame(c,out-thick/2),[...half,...half.map(([a,v])=>[-a,v]).reverse()],cuts,thick))
    loose(COPE,PLAIN,()=>{for(let i=0;i<count;i++)for(const s of i<count-1?[-1,1]:[0]){const a=h-i*w+.1,b=i<count-1?h-(i+1)*w-.05:-a;block(f,c+Math.min((s||1)*a,(s||1)*b),c+Math.max((s||1)*a,(s||1)*b),y1+i*rise,y1+i*rise+.16,out+.09,out-thick-.09)}})
  }
  const round=(u,y,r,c=14)=>Array.from({length:c},(_,i)=>[u-Math.cos(i/c*6.2832)*r,y+Math.sin(i/c*6.2832)*r]),bow=(u,y,w,h)=>[[u-w/2,y],[u-w/2,y+h-w/2],...Array.from({length:5},(_,i)=>{const t=Math.PI*(1-(i+1)/6);return [u+Math.cos(t)*w/2,y+h-w/2+Math.sin(t)*w/2]}),[u+w/2,y+h-w/2],[u+w/2,y]]
  /* A tower helmet: a square skirt over the walls, a lantern of eight sides with arched lights, a bell and a needle. */
  const helmet=(x,z,s,y,ink,trim,{clock=false,tip=12.2,vane=3.6}={})=>{
    const c=Math.PI/8,r=s/2,ring=(q,h)=>Array.from({length:8},(_,i)=>{const a=(i*45+22.5)/57.2958;return [x+q*Math.sin(a),h,z-q*Math.cos(a)]}),sq=(q,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+a*q,h,z+b*q])
    k.using({ink:trim,kind:PLAIN},()=>{k.box({x,z,ux:1,uz:0},s+.5,s+.5,y-.35,y-.1);k.box({x,z,ux:1,uz:0},s+.9,s+.9,y-.1,y+.12)})
    k.using({ink:clock?trim:ink,kind:PLAIN},()=>{const a=sq(r+.6,y+.1),b=sq(r-.25,y+1.5),o=ring(r-.05,y+2.4);for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(a[i],a[j],b[j],b[i])}k.box({x,z,ux:1,uz:0},s-.6,s-.6,y+1.3,y+1.6);k.cone(x,z,(r-.2)/Math.cos(c),(r-.1)/Math.cos(c),y+1.5,y+2.35,4)})
    n.turned(x,z,[[r+.05,y+2.2],[r+.05,y+2.55]],{n:8,ink:trim,turn:22.5})
    k.using({ink:trim,kind:PLAIN},()=>{for(let i=0;i<8;i++){const p=ring(r-.15,0),a=p[(i+7)%8],b=p[i],f=face([b[0],b[2]],[a[0],a[2]]),w=f.long/2;k.plate(f.frame(w,-.1),[[-w,y+2.5],[w,y+2.5],[w,y+4.3],[-w,y+4.3]],[bow(-w*.46,y+2.8,w*.52,1.2),bow(w*.46,y+2.8,w*.52,1.2)],.2)}})
    n.turned(x,z,[[r-.7,y+2.5],[r-.7,y+4.3]],{n:8,ink:'#2b3134',turn:22.5});n.turned(x,z,[[r+.05,y+4.2],[r+.4,y+4.35],[r+.4,y+4.5]],{n:8,ink:trim,turn:22.5})
    n.turned(x,z,[[r+.4,y+4.45],[r+.2,y+4.9],[r-.35,y+5.5],[r-1.15,y+6.1],[r-1.6,y+7],[.75,y+9],[.28,y+tip-1],[.08,y+tip]],{n:8,ink,turn:22.5,seams:8});n.vane(x,z,y+tip-.2,vane)
    if(clock)for(const t of [0,90,180,270]){const h=side(x,z,r-.05,t,2.2),c=1.1
      loose(trim,PLAIN,()=>{block(h,c-1.05,c+1.05,y+.5,y+2.5,.35,-1.2);k.beam(n.at(h,c-1.2,y+2.55,.4),n.at(h,c+1.2,y+2.55,.4),.3,.16)});loose('#2b3f58',PLAIN,()=>n.sheet(h,round(c,y+1.55,.82,18).reverse(),.38));loose('#d2ab4e',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236,q=v=>n.at(h,c+Math.sin(a)*v,y+1.55+Math.cos(a)*v,.41);k.beam(q(.6),q(.75),.09,.04)}k.beam(n.at(h,c,y+1.55,.43),n.at(h,c-.32,y+1.85,.43),.09,.04);k.beam(n.at(h,c,y+1.55,.44),n.at(h,c+.55,y+1.7,.44),.07,.04)})}
  }
  /* A roof with a separate colour on each side: corners of the eaves left and right as seen from the front, their ridge. */
  const slope=(ink,kind,...q)=>k.using({ink,kind},()=>put(q,[0,1,0]))

  /* ---- North wing ---- */
  const N=face([14.4,-50.2],[-16,-50.2]),NS=face([-16,-39.3],[14.2,-39.3]),NW=face([-16,-50.2],[-16,-39.3]),NE=face([14.2,-39.3],[14.4,-50.2])
  story(['North wing','Nordflügel'],['The great hall wing between two stepped gables. Behind its bare wall towards the town lies the entrance to the court.','Der Saalflügel zwischen zwei Treppengiebeln. Hinter seiner kahlen Wand zur Stadt liegt der Eingang zum Hof.'],()=>{
    const north=[...rows(N,[[-.1,[16.5],{...door,w:2.4,h:2.7,back:'dark',deep:1.4}]])],south=[...rows(NS,[[4.6,[16.6,21.6],{...pane,w:1.2,h:1.7}],[.05,[13.6],{...none,w:3.2,h:3.3,kind:'round',back:'dark',deep:2.2}],[.05,[18.2],{...none,w:1.9,h:2.2,back:'door',deep:.5}]])],west=rows(NW,[[2.4,[3,7],slit]])
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[-16,-39.3],[14.2,-39.3],[14.4,-50.2],[-16,-50.2]],-9,13.5,{under:false,openings:[...north,...south,...west]}))
    brick(NS,.9,13.4,south,PALEBRICK,{a:6.4,b:20.4});stones(N,620,-.6,13.2,own(N,north));stones(NW,120,-2,13,own(NW,west));stones(NE,160,-6,12.8)
    loose(LIGHT,PLAIN,()=>{arch(N,16.5,-.1,1.4,1.2,.35,.08,9);ledge(NS,11.4,NS.long,13.1,.3,.2);ledge(N,0,N.long,13.2,.3,.15)})
    // The porch over the cellar door and the drawbridge rails in red.
    loose('#8a3730',WOOD,()=>{for(const s of [-1,1])k.beam(n.at(NS,18.2+s*1.45,2.35,.5),n.at(NS,18.2,3.4,.5),1,.12);for(const s of [-1.6,1.6])for(const h of [.5,1])k.beam(n.at(N,16.5+s,h,.1),n.at(N,16.5+s,h,4.6),.1);for(const s of [-1.6,1.6])for(let i=0;i<4;i++)k.beam(n.at(N,16.5+s,-.2,.2+i*1.45),n.at(N,16.5+s,1.1,.2+i*1.45),.12)})
    const eye=round(0,13.4,1.25,16),two=[bow(-.42,18.6,.5,1.3),bow(.42,18.6,.5,1.3)];stepped(NW,NW.long/2,5.6,12.6,15.4,24,8,{cuts:[eye,...two]});stepped(NE,NE.long/2,5.6,12.2,15.4,24,8,{cuts:[bow(0,14.4,.9,1.9),...two]})
    loose('#2a3035',PLAIN,()=>{n.sheet(NW,round(NW.long/2,13.4,1.3,16).reverse(),-.35);for(const f of [NW,NE])n.sheet(f,[[f.long/2-1,18.4],[f.long/2+1,18.4],[f.long/2+1,20],[f.long/2-1,20]],-.35)});loose(GABLE,PLAIN,()=>{for(let i=0;i<4;i++){const a=i*.7854;k.beam(n.at(NW,NW.long/2+Math.cos(a)*1.25,13.4+Math.sin(a)*1.25,-.15),n.at(NW,NW.long/2-Math.cos(a)*1.25,13.4-Math.sin(a)*1.25,-.15),.12,.1)}arch(NW,NW.long/2,13.4,13.4,1.25,.35,.16,16,0,360)})
    k.using({ink:'#7f837f',kind:SLATE},()=>k.roof(N.frame(N.long/2,-5.45),N.long-1.2,10.9,13.5,8.8,{over:.25}))
  })
  /* ---- Tower of the north-west corner ---- */
  story(['Tower with the green spire','Turm mit grünem Helm'],['The stair tower in the corner of the court carries a copper helmet with an open lantern.','Der Treppenturm in der Hofecke trägt einen Kupferhelm mit offener Laterne.'],()=>{
    const s=5.3,x=-7.35,z=-37.25,a=[x-s/2,z+s/2],b=[x+s/2,z+s/2],c=[x+s/2,z-s/2],d=[x-s/2,z-s/2],S=face(a,b),E=face(b,c),open=[...rows(S,[[17,[s/2],{...pane,w:.95,h:1.4}],[14.2,[s/2],{...pane,w:.95,h:1.3}],[10.8,[1.6],pane],[7.9,[1.6],pane],[5.2,[1.6],pane],[2.4,[1.6],pane],[.05,[3.5],{...door,w:1.3,h:2.3}]]),...rows(E,[[17,[s/2],{...pane,w:.95,h:1.4}],[12.5,[2.6],{...pane,w:.8,h:1.1}],[8.6,[2.6],{...pane,w:.8,h:1.1}]]),...rows(face(d,a),[[17,[s/2],{...pane,w:.95,h:1.4}]]),...rows(face(c,d),[[17,[s/2],{...pane,w:.95,h:1.4}]])]
    k.using({ink:PALEBRICK,kind:BRICK},()=>k.solid([a,b,c,d],-1,19.8,{under:false,openings:open}));loose('#a69a80',PLAIN,()=>{block(S,2.8,4.2,3.1,4.2,.1);n.sheet(S,[[3.05,3.3],[3.95,3.3],[3.95,4],[3.05,4]],.13)});helmet(x,z,s,19.9,GREENS,'#6f9384',{tip:11.6})
  })

  /* ---- West side ---- */
  const A=face([-19,-40.3],[-19,-10.2]),AC=face([-9.4,-10.2],[-9.4,-34.6]),B=face([-12.9,-10.2],[-12.9,13.6]),BC=face([-6.6,13.6],[-6.6,-10.2]),BN=face([-6.6,-10.2],[-12.9,-10.2])
  story(['West wings','Westflügel'],['Two wings above the harbour: field stone below, brick above.','Zwei Flügel über dem Hafen: unten Feldstein, oben Backstein.'],()=>{
    const west=rows(A,[[7.4,[4.6,7.9,13,16.4,21.6,25.4],{...pane,w:1.35,h:1.7,bars:[2,3,'#c9cdc9']}],[4.6,[13],{...pane,w:.8,h:.6}],[-.6,[4,10.6,17.4,24.6],slit]]),yard=rows(AC,[[6.4,[2,6.3,10.6,15,19.6,22.6],{...pane,w:1.3,h:1.9}],[1.7,[3.2,8.4,19.6,22.6],{...pane,w:1.2,h:1.7}],[.05,[13.4],{...door,w:1.5,h:2.7}]])
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[-19,-10.2],[-9.4,-10.2],[-9.4,-40.3],[-19,-40.3]],-7,10.4,{under:false,openings:[...west,...yard]}));brick(A,3.6,10.3,west,PALEBRICK);brick(AC,0,10.3,yard,PALEBRICK,{ragged:0});stones(A,560,-5.4,3.4,own(A,west))
    loose(LIGHT,PLAIN,()=>{ledge(A,0,A.long,10,.32,.2);ledge(AC,0,AC.long,10,.32,.2)});for(const u of [2,11,19.4,28.4])pipe(A,u,-4.6,10);for(const u of [4.2,17])pipe(AC,u,.1,10,'#6d9484');anchors(AC,[1,3.4,7.6,9.4,12,13.8,16.6,18.3,21,23.6],4.7)
    const S=face([-19,-10.2],[-9.4,-10.2]);stepped(S,4.8,5,-7,11.4,18.2,7,{ink:PALEBRICK,cuts:[bow(-1.2,12.6,1,1.2)],thick:.7});loose('#2a3035',PLAIN,()=>n.sheet(S,[[2.9,12.4],[4.3,12.4],[4.3,14],[2.9,14]],-.3));loose(LIGHT,PLAIN,()=>ledge(S,-.1,9.7,10.9,.2,.18));stones(S,130,-6,6.4,[],.2,6,.15)
    const e=.35,[x0,x1,xm]=[-19-e,-9.4+e,-14.2],y=10.4-e*1.2;slope(GLAZED,TILES,[x0,y,-40],[x0,y,-10.6],[xm,16.2,-10.6],[xm,16.2,-40]);slope('#8f6650',TILES,[x1,y,-40],[x1,y,-10.6],[xm,16.2,-10.6],[xm,16.2,-40]);loose('#8f4a3b',PLAIN,()=>k.beam([xm,16.25,-40],[xm,16.25,-10.6],.34,.2))
    // The lower wing: its brick gable stands out into the court.
    const sea=rows(B,[[8.4,[2.4,8.6,11.8,16.6,21.6],{...pane,w:1.35,h:1.6,bars:[2,3,'#c9cdc9']}],[5,[2.4,5.6,16.6],{...pane,w:1.2,h:1.4,bars:[3,3,'#e4e2da']}],[6.2,[11.2],{...pane,w:.9,h:.6,bars:null}],[-.4,[9,14],slit]]),court=rows(BC,[[6,[3,7.4,12,19],pane],[1.7,[5.6,10,16.5],{...pane,w:1.1,h:1.6}],[.05,[13.6],{...door,w:1.4,h:2.6}]]),gable=[...rows(BN,[[6.4,[1.7],{...pane,w:1.7,h:1.8,bars:[4,4,'#7d8a8e']}],[.05,[1.8],{...none,w:2.6,h:2.8,kind:'round',back:'dark',deep:1.6}]])]
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[-12.9,13.6],[-6.6,13.6],[-6.6,-10.2],[-12.9,-10.2]],-8,11.3,{under:false,openings:[...sea,...court,...gable]}))
    brick(B,2.5,7.1,sea,REDBRICK);brick(B,7.05,11.2,sea,PALEBRICK,{ragged:.05,o:.03});brick(BC,.1,11.2,court,REDBRICK,{ragged:0});brick(BN,.1,11.2,gable,REDBRICK,{ragged:0,b:3.5});stones(B,420,-7,2.4,own(B,sea))
    loose('#8b6550',PLAIN,()=>arch(BN,1.8,.05,1.55,1.3,.4,.06,10));loose(LIGHT,PLAIN,()=>{ledge(B,0,B.long,10.95,.32,.2);ledge(BC,0,BC.long,10.95,.32,.2)});for(const u of [.4,10,18.6])pipe(B,u,-6.5,10.9,u<1?'#5a4a44':'#6d9484');for(const u of [9,21])pipe(BC,u,.1,10.9,'#6d9484');anchors(B,[1,4.2,7,9.6,12.6,15,17.8,20.4],7);anchors(BC,[1.6,4.6,8.8,10.8,15,17.4],4.7)
    k.using({ink:GLAZED,kind:TILES},()=>k.roof(B.frame(B.long/2+.3,-3.15),B.long+1,6.3,11.3,3.9,{over:.3,gable:{ink:PALEBRICK,kind:BRICK}}));n.stack(-9.75,-1.5,0,14.4,16.6,{l:1.1,w:.9,ink:REDBRICK});loose(GREENS,PLAIN,()=>k.cone(-9.75,-1.5,.75,.75,16.6,17,8))
    // The privy tower against the south block.
    const [p,q]=[B.at(20.5,1.5),B.at(23.8,1.5)],T=face(p,q),t=rows(T,[[7.4,[1.7],slit],[2.8,[1.7],slit],[-6.4,[1.6],{...slit,h:1.1}]]);k.using({ink:PALEBRICK,kind:BRICK},()=>k.solid([p,q,B.at(23.8),B.at(20.5)],-8,9.6,{under:false,openings:t}));loose('#7d5548',PLAIN,()=>block(T,-.2,3.5,9.6,9.8,.25,-1.6));slope('#6b5a55',TILES,[p[0]-.3,9.8,p[1]-.3],[q[0]-.3,9.8,q[1]+.3],[-12.9,10.7,q[1]+.3],[-12.9,10.7,p[1]-.3])
  })

  /* ---- South block with the church ---- */
  const W=face([-12.9,13.6],[-12.9,26.8]),S=face([-12.9,26.8],[19.2,26.6]),E=face([19.2,26.6],[19.2,13.6]),C=face([19.2,13.6],[-12.9,13.6])
  story(['South wing with the castle church','Südflügel mit der Schlosskirche'],['The tall windows light the castle church. The castle also holds the royal mausoleum, where Haakon VII, Maud, Olav V, Märtha and, since September 2026, Harald V rest.','Die hohen Fenster gehören zur Schlosskirche. Zum Schloss gehört auch das königliche Mausoleum mit Haakon VII., Maud, Olav V., Märtha und seit September 2026 Harald V.'],()=>{
    const high={...pane,w:1.25,h:2.2,bars:[2,4,'#7d8a8e']},tall={...none,w:1.9,h:3.9,kind:'round',frame:['#4e4a44',.1],bars:[4,7,'#8a8f8a'],deep:.3},five=[3.8,9.8,15.8,21.8,27.8]
    const open=[[W,[...rows(W,[[8.8,[2.7,5.7,8.7],high],[2.3,[2.7,8.7],tall],[-1.6,[6.5],slit],[-3.4,[3.8],slit]])]],[S,[...rows(S,[[8.8,five,high],[2.3,five,tall],[-1.8,[2.4,8,13],{...slit,w:.45}],[-5.6,[2.2],{...door,w:1.1,h:2}]])]],[E,[...rows(E,[[8.8,[2.9,6.4,9.9],high],[2.3,[3.4,9.6],tall],[-1.4,[4.6,8.4],slit]])]],[C,rows(C,[[4.2,[13,17.6],{...pane,w:1.1,h:1.6}],[8.6,[13],{...pane,w:1.1,h:1.6}]])]]
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[-12.9,26.8],[19.2,26.6],[19.2,13.6],[-12.9,13.6]],-10,12.6,{under:false,openings:open.flatMap(o=>o[1])}))
    brick(W,4.4,12.5,open[0][1],PALEBRICK);brick(W,2.2,7.9,open[0][1],REDBRICK,{b:8.2,o:.03});brick(S,7,12.5,open[1][1],PALEBRICK);brick(E,8.2,12.5,open[2][1],PALEBRICK);brick(C,0,12.5,open[3][1],REDBRICK,{ragged:0})
    // Mended stretches of light mortar and red brick.
    loose('#b08c74',BRICK,()=>n.sheet(S,[[18.6,8.9],[26.6,8.7],[26.8,11.2],[18.9,11.4]],.035));stones(W,360,-7,6,own(W,open[0][1]));stones(S,760,-8,7,own(S,open[1][1]));stones(E,340,-9,7.6,own(E,open[2][1]))
    const chalk='#c6bfae';for(const [f,a,b,y0,y1,c] of [[W,7.4,13,-6,1.9,230],[S,.2,24,-7,1.7,620],[E,.4,12.6,-8.6,1.7,330]])loose(chalk,PLAIN,()=>{for(let i=0;i<c;i++){const u=mix(a,b,k.roll()),y=mix(y0,y1,k.roll()),w=.2+k.roll()*.4;if(u+w<f.long)n.sheet(f,[[u,y],[u+w,y+.03],[u+w,y+.1],[u,y+.07]],.045)}})
    loose('#c2ab87',PLAIN,()=>{for(const [f,l] of [[W,[2.7,8.7]],[S,five],[E,[3.4,9.6]]])for(const u of l)arch(f,u,2.3,5.25,.95,.28,.05,9);for(const [f] of open)ledge(f,0,f.long,12.2,.34,.24)})
    // Blocks of the corners.
    loose('#b7a58a',PLAIN,()=>{for(const [f,g] of [[S,W],[E,S]])for(let i=0;i<22;i++){const y=-7+i*.86,a=i%2?.75:.42,b=i%2?.42:.75;block(f,0,a,y,y+.7,.06);block(g,g.long-b,g.long,y,y+.7,.06)}})
    for(const f of [W,S,E])anchors(f,Array.from({length:Math.floor(f.long/2.4)},(_,i)=>1.4+i*2.4),7.4);pipe(S,.8,-7,12.1);pipe(S,31.2,-8,12.1);pipe(W,.25,-6.6,12.1);pipe(E,12.6,-8,12.1)
    k.using({ink:GLAZED,kind:TILES},()=>k.roof(S.frame(S.long/2,-6.6),S.long,13.2,12.6,7.4,{over:.55,hip:8}));loose('#5b3a34',PLAIN,()=>{for(const f of [W,S,E])k.beam(n.at(f,-.5,12.5,.55),n.at(f,f.long+.5,12.5,.55),.2,.16)})
    // Skylights.
    loose('#c7d0d3',PLAIN,()=>{const p=(f,u,t,w=.55)=>{const q=(a,b)=>n.at(f,u+a,12.6-.6+(7.9)*b+.06,.55-7.15*b);k.quad(q(-w/2,t),q(w/2,t),q(w/2,t+.09),q(-w/2,t+.09))};for(const u of [9,13,17.4,21.6])p(S,u,.62);for(const u of [7,11.5,16,20.5,24.6])p(S,u,.3);for(const u of [4.4,8.8])p(W,u,.3)})
  })
  story(['Clock tower','Uhrturm'],['The Blue Tower rises over the court and carries the castle clock.','Der Blaue Turm überragt den Hof und trägt die Schlossuhr.'],()=>{
    const [x,z,s]=[1.1,11.8,5.9],r=s/2,ring=[[x-r,z+r],[x+r,z+r],[x+r,z-r],[x-r,z-r]],f=ring.map((p,i)=>face(p,ring[(i+1)%4])),bell={...none,w:1.15,h:2,kind:'round',back:'dark',deep:.4},sm={...none,w:.8,h:.95,back:'dark',deep:.35}
    const open=[...f.flatMap(g=>rows(g,[[17.4,[r],bell],[13.9,[r],sm]])),...rows(f[2],[[10.6,[r],{...pane,w:.85,h:.95}],[7.4,[r],{...pane,w:.85,h:.95}],[4,[2],{...pane,w:.8,h:.9}],[.05,[3.9],{...door,w:1.3,h:2.5}]])];k.using({ink:'#ad8a70',kind:BRICK},()=>k.solid(ring,-1,20.4,{under:false,openings:open}));for(const g of f)anchors(g,[1,2.4,3.6,4.9],15.6)
    loose(LIGHT,PLAIN,()=>f.forEach(g=>ledge(g,0,s,19.9,.2,.14)));helmet(x,z,s,20.5,LEAD,'#c9ccc6',{clock:true,tip:12.4})
    // Lean-to between tower and west wing.
    const L=face([-1.9,9.8],[-6.6,9.8]);k.using({ink:REDBRICK,kind:BRICK},()=>k.solid([L.at(4.7,-4),L.at(0,-4),L.at(0),L.at(4.7)],-1,5.2,{under:false,openings:rows(L,[[.05,[2.4],{...none,w:2.2,h:2.9,kind:'round',back:'dark',deep:1.5}],[3.4,[2.4],{...pane,w:1.6,h:1.1}]])}));slope(GLAZED,TILES,n.at(L,0,5,.4),n.at(L,4.7,5,.4),n.at(L,4.7,6.8,-4),n.at(L,0,6.8,-4))
  })

  /* ---- East side: the stump of the great tower between two houses ---- */
  const rock=(path,c,r)=>loose('#7f7a72',PLAIN,()=>{for(let i=0;i<c;i++){const t=k.roll()*(path.length-1),j=Math.floor(t),a=path[j],b=path[j+1],s=r*(.6+k.roll()*.8),x=mix(a[0],b[0],t-j)+k.roll()*.8,z=mix(a[1],b[1],t-j);k.cone(x,z,s,s*.45,-.3,.5+k.roll()*.9,6,{under:false})}})
  story(['Vågehals Tower','Turm Vågehals'],['Stump of a great tower on the east side of the court, its broken top covered with brick.','Stumpf eines großen Turms an der Ostseite des Hofes, seine Bruchkante mit Ziegeln abgedeckt.'],()=>{
    const ring=[[4.2,-4],[12.2,-3.4],[14.6,-16.5],[12,-18.8],[4.7,-18.8]],T=ring.map((p,i)=>face(p,ring[(i+1)%5])),court=T[4],open=rows(court,[[2.2,[5,10],{...none,w:.55,h:2.5,back:'dark',deep:.6}]]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,-10,8,{under:false,openings:open}));brick(court,1.3,8,open,'#86604f');brick(T[1],5.4,8,[],'#86604f');brick(T[3],3,8,[],'#86604f');brick(T[0],4,8,[],'#86604f');stones(T[1],260,-9,5.2)
    loose('#86604f',BRICK,()=>{for(const f of T){let y=1.2;const c=Math.ceil(f.long/1.6);for(let i=0;i<c;i++){y=Math.max(.3,Math.min(2.2,y+(k.roll()-.5)*1.1));block(f,f.long*i/c,f.long*(i+1)/c,7.95,8+y,.02,-1.1)}}});rock([[3.4,-4.5],[4,-18]],16,1)
  })
  story(['East side','Ostseite'],['Low houses with tiled roofs stand on a wall of field stone, and a gallery with a stone stair leads along the court.','Niedrige Häuser mit Ziegeldächern stehen auf einer Mauer aus Feldstein, und ein Gang mit Steintreppe führt am Hof entlang.'],()=>{
    // North part: a gallery on posts over a stone wall.
    const g=face([4.8,-18.8],[4.9,-39.3]),o=face([13.8,-39.2],[11.4,-18.8]),open=rows(g,[[1.5,[2.4],{...door,w:1.4,h:2.4}]]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid([g.at(g.long,-1.8),g.at(0,-1.8),[11.4,-18.8],[13.8,-39.2]],-9,4.6,{under:false,openings:rows(o,[[1.6,[5,12],slit]])}));k.using({ink:STONE,kind:RUBBLE},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-1.8),g.at(0,-1.8)].reverse(),-1,1.45,{under:false}));stones(o,300,-7,4.2)
    loose('#5b4636',WOOD,()=>{for(let i=0;i<9;i++){const u=.4+i*2.45;k.beam(n.at(g,u,1.45,-.2),n.at(g,u,3.9,-.2),.24);if(i<8)k.beam(n.at(g,u,2.4,-.2),n.at(g,u+2.45,2.4,-.2),.12)}k.beam(n.at(g,0,3.95,-.2),n.at(g,g.long,3.95,-.2),.26)})
    const y0=3.9;slope(TILE,TILES,n.at(g,0,y0,.5),n.at(g,g.long,y0,.5),[10.4,8.3,-39.3],[8.8,8.3,-18.8]);slope(TILE,TILES,[10.4,8.3,-39.3],[8.8,8.3,-18.8],[11.8,4.5,-18.8],[14.2,4.5,-39.2])
    // Stair with the royal arms.
    loose('#b9ad94',ASHLAR,()=>{block(g,3.4,5.4,-.2,2.6,2,-.1);for(let i=0;i<8;i++){block(g,5.4+i*.42,5.82+i*.42,-.2,1.5-i*.19,1.7,-.1);block(g,1+i*.3,1.3+i*.3,-.2,.2+i*.17,1.7,-.1)}k.beam(n.at(g,5.4,2.5,1.9),n.at(g,8.8,.7,1.9),.3,.7)});loose('#6d675c',PLAIN,()=>{block(g,3.8,5,.9,2.1,2.08,1.9);k.cone(...g.at(4.4,2.05),.32,.18,1,2,8)})
    // South part up to the clock tower, with the tall outer wall.
    const h=face([2.9,8.8],[4,-4]),e=face([19.2,13.6],[19.2,3]),f=face([19.2,3],[12.2,-3.4]),own1=rows(h,[[.05,[9],{...door,w:1.7,h:2.6}],[3,[2.4,5.8,9.4],{...pane,w:.6,h:.9}]]),own2=rows(e,[[2,[3,7],slit],[-1,[5],slit]]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[4,13.6],[19.2,13.6],[19.2,3],[12.2,-3.4],[4,-4],[2.9,8.8]],-11,3.9,{under:false,openings:[...own1,...own2]}));brick(h,2.4,3.8,own1,'#86604f');stones(h,70,.3,2.2,own(h,own1));stones(e,170,-9,3.6,own(e,own2));stones(f,140,-9,3.6);rock([[2.2,-3],[2.4,3]],7,.8)
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[17.6,13.6],[19.2,13.6],[19.2,3],[17.6,3]],3.8,6,{under:false}));loose('#4c3b33',WOOD,()=>block(e,0,e.long,5.6,6.5,.5,-.4));slope(TILE,TILES,[2.6,3.7,9],[3.6,3.7,-4],[11.6,8.4,-4],[11.6,8.4,13.6],[3.6,3.9,13.6]);slope(TILE,TILES,[11.6,8.4,-4],[11.6,8.4,13.6],[19.8,6.4,13.6],[19.8,6.4,3],[12.4,6.6,-3.6]);k.using({ink:'#86604f',kind:BRICK},()=>{put([[12.2,3.8,-3.4],[19.2,3.8,3],[19.2,6.5,3],[12.3,8,-3.4]],[1,0,-1])})
    // A small turret on the outer wall.
    const [tx,tz]=[19.6,6.4];k.using({ink:STONE,kind:RUBBLE},()=>k.cone(tx,tz,2.3,2.2,-11,2.2,12));loose('#2b2a29',PLAIN,()=>n.sheet(face([22,7],[22,5.8]),bow(.6,.2,.6,1.2),.05));k.using({ink:TILE,kind:TILES},()=>k.cone(tx,tz,2.6,.2,2.2,3.9,12))
  })
  // The court itself.
  k.using({ink:'#a39b8e',kind:PAVING,loose:true,item:{name:['Court','Hof'],text:['The long narrow court of the castle on the bare rock.','Der lange schmale Hof der Burg auf dem nackten Fels.']}},()=>k.lid([[-9.4,-34.6],[4.9,-39.3],[4.9,-18.8],[4.2,-4],[3,9],[-6.6,13.6],[-6.6,-10.2],[-9.4,-10.2]],.03));k.using({ink:'#a39b8e',kind:PAVING,loose:true},()=>k.lid([[-9.4,-34.6],[-4.7,-34.6],[-4.7,-39.3],[4.9,-39.3]],.028))
  loose('#8d877b',ASHLAR,()=>{k.box({x:-6.6,z:-24,ux:1,uz:0},1.8,1.8,0,.25);k.cone(-6.6,-24,.75,.75,.25,1.05,12);k.cone(-6.6,-24,.6,.6,.9,1.07,12)});loose('#3a3b3a',IRON,()=>{for(const s of [-.8,.8])k.beam([-6.6+s,.9,-24],[-6.6+s*.7,2.5,-24],.06);k.beam([-7.2,2.5,-24],[-6,2.5,-24],.06)})

  /* ---- Tower in the south-east and the chapel wall ---- */
  const cap=(ring,c,y,tip,ink,kind,over=.6)=>k.using({ink,kind},()=>{const o=grow(ring,over);for(let i=0;i<o.length;i++)put([up(o[i],y),up(o[(i+1)%o.length],y),[c[0],tip,c[1]]],[0,1,0])})
  story(['Gate tower in the south-east','Torturm im Südosten'],['A square tower under a red pyramid roof guards the way from the shore. A chapel-like building with a copper roof joins it to the south wing.','Ein quadratischer Turm unter rotem Zeltdach bewacht den Weg vom Ufer. Ein kapellenartiger Bau mit Kupferdach verbindet ihn mit dem Südflügel.'],()=>{
    const ring=[[17.5,46.2],[26.6,44.3],[24.8,35.5],[15.9,38.3]],f=ring.map((p,i)=>face(p,ring[(i+1)%4])),open=[...rows(f[0],[[2,[2.6,6.6],{...slit,h:1.7}],[-3.4,[4.6],{...pane,w:.95,h:1.3}],[-8,[4.6],{...pane,w:1,h:1.4}]]),...rows(f[1],[[2,[3,6.2],{...slit,h:1.7}],[-3.4,[2.4,5.8],{...pane,w:.9,h:1.3}],[-9.4,[4.8],{...none,w:1.6,h:3.6,back:'dark',deep:1}]]),...rows(f[3],[[2,[2.4],{...slit,h:1.7}],[-2.6,[5.6],{...pane,w:1,h:1.3}],[-8.4,[2,6],{...none,w:1.5,h:3.2,back:'dark',deep:1.1}]])]
    k.using({ink:'#a59a86',kind:RUBBLE},()=>k.solid(ring,-16,4.6,{under:false,openings:open}));f.forEach((g,i)=>stones(g,250,-13,4.2,own(g,open.filter(o=>Math.abs((o[0][0]-g.at(0)[0])*g.n[0]+(o[0][1]-g.at(0)[1])*g.n[1])<.5))));cap(ring,[21.2,41],4.4,8.8,TILE,TILES);loose(COPE,PLAIN,()=>f.forEach(g=>k.beam(n.at(g,-.5,4.4,.5),n.at(g,g.long+.5,4.4,.5),.24,.2)));n.vane(21.2,41,8.6,3,false)
    const p=[[8,36.1],[15.9,38.3],[19,36],[19.2,26.6],[8.1,26.6]],g=face(p[0],p[1]),w=face(p[4],p[0]);k.using({ink:'#a59a86',kind:RUBBLE},()=>k.solid(p,-16,1.6,{under:false,openings:rows(w,[[-3,[6],{...none,w:.6,h:2.2,kind:'pointed',back:'pane',deep:.5}]])}));stones(g,150,-9,1.4,[[4.1,-1.2,3,3]]);stones(w,140,-8,1.4,[[6,-3,.8,2.4]])
    k.using({ink:'#a59a86',kind:RUBBLE},()=>k.plate(g.frame(4.1,-.4),[[-4.1,1.5],[4.1,1.5],[4.1,2],[0,3.2],[-4.1,2]],[],.8));loose('#8d877b',PLAIN,()=>arch(g,4.1,.3,.3,.85,.28,.08,14,0,360));loose('#5d6870',PLAIN,()=>{for(let i=0;i<5;i++){const a=i*1.2566+1.57;n.sheet(g,round(4.1+Math.cos(a)*.45,.3+Math.sin(a)*.45,.34,9).reverse(),.06)}n.sheet(g,round(4.1,.3,.3,8).reverse(),.065)})
    const ridge=[n.at(g,4.1,3.35,.3),[13.8,3.35,26.6]];slope(GREENS,PLAIN,n.at(g,-.3,1.9,.3),ridge[0],ridge[1],[7.8,1.9,26.6]);slope(GREENS,PLAIN,n.at(g,8.3,1.9,.3),ridge[0],ridge[1],[19.4,1.9,26.6],[19.3,1.9,36])
  })
  story(['Round tower at the shore gate','Runder Turm am Seetor'],['The low round tower with its copper roof closes the terrace in the south.','Der niedrige runde Turm mit Kupferdach schließt die Terrasse im Süden ab.'],()=>{
    const ring=[[19.4,86.6],[21.4,88.4],[24.2,88.2],[26.6,86.5],[28,83.8],[27.9,81],[26.3,78.6],[24.8,77.8],[20.6,76.9],[17.5,83.8]],f=ring.map((p,i)=>face(p,ring[(i+1)%ring.length])),red={...none,w:.8,h:1,frame:['#8f3b31',.1],deep:.4},open=[...rows(f[2],[[-6.8,[1.4],red]]),...rows(f[4],[[-6.8,[1.4],red],[-11.6,[1.4],{...red,w:.6}]]),...rows(f[6],[[-6.8,[.85],{...red,w:.6}]]),...rows(f[8],[[-8.4,[2.4],{...door,w:1.3,h:2.3}],[-5.7,[5.2],red]])]
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,-23,-4,{under:false,openings:open}));f.forEach(g=>stones(g,Math.round(g.long*22),-20,-4.3,[]));cap(ring,[22.8,82.6],-4.1,2.2,GREENS,PLAIN,.55);loose(GREENS,PLAIN,()=>{for(const p of grow(ring,.55))k.beam([p[0],-4.06,p[1]],[22.8,2.24,82.6],.08,.08);k.cone(22.8,82.6,.14,.1,2,3.6,6)})
  })

  /* ---- Walls of the fortress ---- */
  /* A wall along a path, outside to its left: heights as functions of a place; cope: a tiled ridge; ports: arched openings; merlons. */
  const wall=(path,{top,foot,thick=1.3,ink=GREY,cope,merlon,ports,step=5,many=1})=>{
    const pts=[];path.forEach((p,i)=>{const q=path[i+1];if(!q){pts.push(p);return}const c=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/step));for(let j=0;j<c;j++)pts.push([mix(p[0],q[0],j/c),mix(p[1],q[1],j/c)])})
    const nor=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}),inn=pts.map((p,i)=>[p[0]-nor[i][0]*thick,p[1]-nor[i][1]*thick]),T=pts.map(p=>top(...p)),F=pts.map(p=>foot(...p))
    for(let i=0;i<pts.length-1;i++){
      const [a,b,c,d]=[pts[i],pts[i+1],inn[i+1],inn[i]],o=[nor[i][0],0,nor[i][1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue
      loose(ink,RUBBLE,()=>{put([up(a,F[i]),up(b,F[i+1]),up(b,T[i+1]),up(a,T[i])],o);put([up(d,F[i]),up(c,F[i+1]),up(c,T[i+1]),up(d,T[i])],o.map(v=>-v))});loose(cope||'#b0a794',cope?TILES:PLAIN,()=>{if(cope){const m=[(a[0]+d[0])/2,T[i]+.55,(a[1]+d[1])/2],q=[(b[0]+c[0])/2,T[i+1]+.55,(b[1]+c[1])/2];put([up(a,T[i]),up(b,T[i+1]),q,m],[o[0],1,o[2]]);put([up(d,T[i]),up(c,T[i+1]),q,m],[-o[0],1,-o[2]])}else put([up(a,T[i]),up(b,T[i+1]),up(c,T[i+1]),up(d,T[i])],[0,1,0])})
      const f=(()=>{const g=face(a,b);return g.n[0]*o[0]+g.n[1]*o[2]>0?g:face(b,a)})(),low=Math.max(F[i],F[i+1],T[i]-8),H=Math.min(T[i],T[i+1]);if(Math.hypot(a[0],a[1])<150)stones(f,Math.round(L*(H-low)*.55*many),low,H-.25)
      if(merlon)loose(ink,RUBBLE,()=>{const c=Math.max(1,Math.round(L/2.6)),y=Math.min(T[i],T[i+1]);for(let j=0;j<c;j++)block(f,(j+.18)*L/c,(j+.8)*L/c,y-.4,y+.75,.02,-.7)})
      if(ports&&L>3)loose('#2b2a28',PLAIN,()=>{const g=face(f.at(f.long,-thick),f.at(0,-thick));for(const h of [f,g])n.sheet(h,bow(L/2,Math.min(T[i],T[i+1])-1.55,.95,1).reverse(),.05)})
    }
  }
  /* The turf that lies on the wall and hides the step of the ground behind it. */
  const turf=(path,wide,y,ink='#84934f')=>{const m=path.length;for(let i=0;i<m-1;i++){const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=Math.max(1,Math.ceil(l/4)),nr=j=>{const p=path[Math.max(0,j-1)],q=path[Math.min(m-1,j+1)],a=path[j],s=[[a[0]-p[0],a[1]-p[1]],[q[0]-a[0],q[1]-a[1]]].map(v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l]}),d=[s[0][0]+s[1][0],s[0][1]+s[1][1]],e=Math.hypot(...d)||1;return [-d[1]/e,d[0]/e]},A=nr(i),B=nr(i+1);loose(ink,EARTH,()=>{for(let j=0;j<c;j++){const at=(t,o)=>{const x=mix(a[0],b[0],t)+mix(A[0],B[0],t)*o,z=mix(a[1],b[1],t)+mix(A[1],B[1],t)*o;return [x,y(x,z)+(o>wide-1?-.06:.05),z]};for(const [o,q] of [[.5,wide/2],[wide/2,wide]])put([at(j/c,o),at((j+1)/c,o),at((j+1)/c,q),at(j/c,q)],[0,1,0])}})}}
  const out=(x,z)=>below(x,z,false)-3,rim=(x,z)=>level(x,z)+.12
  const west=[...WEST],high=[WEST.at(-1),...NORTH],eastern=EAST.slice(EAST.findIndex(p=>p[0]===25),EAST.findIndex(p=>p[0]===22)+2)
  story(['Terrace above the harbour','Terrasse über dem Hafen'],['Walls of the fortress hold the terrace on the cliff. The way up from the shore runs over it to the gates below the castle.','Festungsmauern stützen die Terrasse über der Klippe. Der Weg vom Ufer führt über sie zu den Toren unter dem Schloss.'],()=>{
    wall(west,{top:rim,foot:out});turf(west,4.6,level)
    // The way: paving on the slope.
    const way=[[22,69],[10,65],[0,58],[-7,48],[-12.5,36],[-17,24],[-20,8],[-22,-10],[-24,-28],[-26,-48],[-27,-62]];loose('#9b9387',PAVING,()=>{for(let i=0;i<way.length-1;i++){const [a,b]=[way[i],way[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=[-(b[1]-a[1])/l*1.9,(b[0]-a[0])/l*1.9],c=Math.ceil(l/3),p=(t,s)=>{const x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);return [x+o[0]*s,Math.max(ground(x+o[0]*s,z+o[1]*s),ground(x,z))+.12,z+o[1]*s]};for(let j=0;j<c;j++)put([p(j/c,-1),p((j+1)/c,-1),p((j+1)/c,1),p(j/c,1)],[0,1,0])}})
    // Garden wall with a tiled ridge and a gate below the church.
    const low=[[-12.9,27],[-9,35],[-6,35]],y=x=>line([[-13,-4.9],[-6,-4.7],[-3,-4.2],[8,-.6]],x);wall(low,{top:x=>y(x),foot:()=>-10,thick:.8,cope:COPE,step:9});wall([[-1.6,34],[8,33]],{top:x=>y(x),foot:()=>-10,thick:.8,cope:COPE});const G=face([-6,35],[-1.6,34]);loose(REDBRICK,BRICK,()=>{k.plate(G.frame(G.long/2,-.4),[[-G.long/2,-9],[G.long/2,-9],[G.long/2,-4.1],[-G.long/2,-4.7]],[[[-.8,-8.9],[-.8,-6.2],...Array.from({length:5},(_,i)=>{const t=Math.PI*(1-(i+1)/6);return [Math.cos(t)*.8,-6.2+Math.sin(t)*.8]}),[.8,-6.2],[.8,-8.9]]],.9);const f=face([-12.9,27],[-9,35]);for(let i=0;i<6;i++)block(f,.8+i*1.35,1.25+i*1.35,-6,-5.3,.06)})
    for(const [x,z] of [[-10,30.5],[-5,30],[2,29.5],[6,31]])tree(x,z,{h:2.6,kind:'bush',y:level(x,z)-.2})
  })
  story(['Gates below the castle','Tore unter dem Schloss'],['Two arched gates close the way along the west side of the castle. The square tower stands on the corner of the old outer wall.','Zwei Torbögen sperren den Weg an der Westseite des Schlosses. Der eckige Turm steht an der Ecke der alten Außenmauer.'],()=>{
    const gate=(f,c,w,h,g,top,th=1)=>{const l=f.long;loose(GREY,RUBBLE,()=>k.plate(f.frame(l/2,-th/2),[[-l/2,g-4],[l/2,g-4],[l/2,top[1]],[-l/2,top[0]]],[bow(c-l/2,g-1.5,w,h+1.5)],th));const b=face(f.at(l,-th),f.at(0,-th));loose('#a86f58',PLAIN,()=>{arch(f,c,g-.2,g+h-w/2,w/2,.4,.06,10);arch(b,l-c,g-.2,g+h-w/2,w/2,.4,.06,10)});stones(f,Math.round(l*14),g,Math.min(...top)-.2,[[c,g,w+.8,h+.5]])}
    gate(face([-29.3,-49],[-16,-49]),2.7,3.2,4,-1.7,[3.2,3.2],1.6);gate(face([-25.6,-10],[-18.9,-10]),3.5,3.4,3.8,-4.7,[.4,1.6]);wall([[-30,-4],[-25.6,-4],[-25.6,-10]],{top:()=>-2.6,foot:()=>-11,cope:'#6b4a44',thick:.8})
    // The slanting wall below the gable of the north wing.
    loose(GREY,RUBBLE,()=>k.plate(face([-27,-49],[-16,-49]).frame(5.5,-.8),[[-.6,3],[5.5,3],[5.5,12.8],[4.6,12.2]],[],1.2))
    const ring=[[-37.6,-48.3],[-29.4,-48.3],[-29.4,-59.2],[-39.4,-57.8]],f=ring.map((p,i)=>face(p,ring[(i+1)%4])),open=[...rows(f[3],[[2.6,[3,6.6],{...slit,h:1.2}]]),...rows(f[0],[[2.6,[4],{...slit,h:1.2}],[-2.4,[6],{...door,w:1.1,h:2}]])];k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,-18,6,{under:false,openings:open}));f.forEach(g=>stones(g,230,-7,5.7));loose('#b0a794',PLAIN,()=>f.forEach(g=>ledge(g,0,g.long,5.9,.25,.1)));cap(ring,[-34,-53.4],6.1,7.3,'#6b5a55',TILES,-.4)
  })
  story(['High ground in the north','Hochfläche im Norden'],['The walls of the fortress enclose the high ground between castle and town. Akershus was besieged nine times and never taken.','Die Festungsmauern umschließen die Hochfläche zwischen Schloss und Stadt. Akershus wurde neunmal belagert und nie erobert.'],()=>{
    const f0=high.findIndex(p=>p[1]===-113);wall([[-38.6,-57.6],...high.slice(1,f0+1)],{top:(x,z)=>level(x,z)+1.1,foot:(x,z)=>out(x,z)-3,merlon:true});wall(high.slice(f0),{top:rim,foot:out});turf(high,4.6,level)
    wall(eastern,{top:rim,foot:out,many:.6});turf(eastern,4.6,level);const bast=EAST.slice(EAST.findIndex(p=>p[0]===15),EAST.findIndex(p=>p[0]===21)+1);wall(bast,{top:()=>1,foot:()=>-13});turf(bast,4.6,level)
    const long=[[-22,-143],[-21,-165],[-21,-262]];wall([...long].reverse(),{top:(x,z)=>level(x+6,z)+.2,foot:()=>-9,step:8});turf([...long].reverse().map(([x,z])=>[x,z]),4,(x,z)=>level(Math.max(x,-15),z))
    for(const [x,z,t] of [[25,-22,70],[26.4,-6,95],[-39,-92,270],[-39.6,-101,270],[-38.6,-82,270]])n.gun(x,z,t,level(x,z)+.05,{wood:'#54483c',barrel:'#40453f'});banner(-33.5,-66,level(-33.5,-66),{h:15,wide:4.6,high:3,ink:'#ba0c2f',turn:80})

  })
  story(['Walls towards the shore','Mauern zum Ufer'],['The outer wall runs from the tower to the round tower, with arched openings for guns, and around the lawn in the south.','Die Außenmauer führt vom Turm zum runden Turm, mit Bogenöffnungen für Geschütze, und um die Wiese im Süden.'],()=>{
    wall([[25,78],[26,73],[24.4,69]],{top:()=>-3.4,foot:()=>-19,cope:COPE,ports:true,many:.8});wall([[23.4,64],[20.2,46]],{top:()=>-3.4,foot:()=>-19,cope:COPE,ports:true,many:.8});const g=face([23.4,64],[24.4,69]);loose(GREY,RUBBLE,()=>k.plate(g.frame(g.long/2,-.6),[[-g.long/2,-19],[g.long/2,-19],[g.long/2,-3.4],[-g.long/2,-3.4]],[bow(0,-9.6,2.8,4.4)],1.3));turf([[25,78],[26,73],[24,67],[20.2,46]],4.4,level)
    const yard=[...LAWN];wall([...yard].reverse(),{top:(x,z)=>below(x,z,true)>YARD+.1?below(x,z,true)+.9:YARD+1.1,foot:(x,z)=>city(x,z)-3,step:7,many:.35});turf([...yard].reverse(),4.6,(x,z)=>YARD+3*soft(-z,130,240))
  })

  /* ---- Houses of the fortress ---- */
  const small={...none,w:1,h:1.45,frame:['#efe9da',.1],bars:[2,3,'#efe9da'],deep:.15},span=(l,c,e=1.8)=>Array.from({length:c},(_,i)=>e+(l-2*e)*i/(c-1))
  story(['Houses of the garrison','Häuser der Garnison'],['Quarters and stores of the fortress below the castle rock, in ochre and white plaster.','Unterkünfte und Magazine der Festung unter dem Schlossfelsen, ocker und weiß verputzt.'],()=>{
    const y=YARD-.1,O={ink:'#c39a5c',roof:'#70503f',kind:PLASTER,hip:4.5},h=(a,b,d,c,o,e=3.9,r=3.9)=>n.house(a,b,d,y,y+e,y+e+r,{...o,front:[[y+1.3,span(Math.hypot(b[0]-a[0],b[1]-a[1]),c),small]],back:[[y+1.3,span(Math.hypot(b[0]-a[0],b[1]-a[1]),c),small]]})
    h([39.4,-5.8],[33.6,27.7],10.3,9,O);h([44,30],[67.9,33.7],10,6,O);h([72,10.6],[49,6.4],10.2,6,O);const V={ink:'#e4e0d4',roof:'#7d5647',kind:PLASTER,hip:4};h([43.8,-14],[59.4,-8.4],18.2,6,V,4.6,5.4);h([43,-40.4],[53.2,-36.8],15.2,4,{...V,ink:'#d8d1bf'},6.4,4.4)
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[29.3,-7.8],[38,-7.8],[38.2,-15.5],[29.3,-15.7]],-18,-7.4,{under:false}))
    // Half-timbered house on the north-western battery.
    const T={ink:'#b98877',roof:'#855a48',kind:PLASTER,hip:4},f=n.house([-49,-134.2],[-48.4,-113],8.4,-.2,4.6,8.6,{...T,front:[[1.2,span(21,7),small]],back:[[1.2,span(21,7),small]]}),q=n.house([-14.8,-140.6],[-49.2,-134.7],11,-.2,4.8,9.6,{...T,front:[[1.2,span(34,11),small]],back:[[1.2,span(34,11),small]]});loose('#7d3f36',WOOD,()=>{for(const g of [f,q]){const c=Math.round(g.long/1.7);for(let i=0;i<=c;i++)k.beam(n.at(g,g.long*i/c,-.1,.03),n.at(g,g.long*i/c,4.5,.03),.2,.12);for(const v of [.9,2.9,4.4])k.beam(n.at(g,0,v,.03),n.at(g,g.long,v,.03),.2,.12)}});k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[-49.2,-112.6],[-40,-112.6],[-40,-135],[-49.5,-135]],-12,-.1,{under:false}))
    n.house([-13,-67.8],[-3.9,-66.7],10,-.2,4.2,8,{ink:'#cfc2a4',roof:'#70503f',kind:PLASTER,hip:3.5,front:[[1,[2.4,6.6],small]],back:[[1,[2.4,6.6],small]]})
    loose('#a39b8e',RUBBLE,()=>k.band(POND,0,1e4,-.5,.3,YARD-1.6,YARD+.15));k.using({ink:'#4a5a50',kind:WATER,loose:true},()=>k.lid(POND,YARD-.35))
  })
  k.using({item:{name:['Quays of the harbour','Kaianlagen'],text:['The quays of the harbour were built out into the fjord. Old photographs show the rock reaching down to the water.','Die Kais wurden in den Fjord hinaus gebaut. Alte Fotografien zeigen den Fels bis hinab zum Wasser.']}},()=>{n.quays(BANKS,{sea:SEA,top:QUAY+.07,edge:EDGE,ink:'#a29c92',kind:PAVING})
    k.using({ink:'#a29c92',kind:PAVING,loose:true},()=>k.lid([[-95,-386],[-95,-190],[-92,-140],[-98,-133],[-91,-72],[-97,-64],[-20,150],[10,139],[24,147],[24,120],[4,100],[-24,78],[-36,45],[-50,0],[-56,-30],[-62,-60],[-58,-120],[-72,-134],[-62,-190],[-74,-210],[-62,-290],[-70,-386]].reverse(),QUAY+.06))
    // Sheds of the harbour.
    for(const [a,b,w] of [[[-98,-117],[-87,-63],10.6],[[-81,-30],[-65,15.5],11.8]]){const f=face(a,b),r=rows(f,[[QUAY+3.6,span(f.long,14),{...none,w:2.2,h:1,deep:.15}]]);k.using({ink:'#85888a',kind:PLASTER},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],QUAY-1,QUAY+5.4,{under:false,openings:r}));loose('#6d7073',PLAIN,()=>block(f,-.3,f.long+.3,QUAY+5.4,QUAY+5.7,.3,-w-.3))}
  })

  /* ---- Life, trees and town ---- */
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<14;i++){const [x,z]=i<8?[-3+k.roll()*5.5,-30+k.roll()*34]:[-20.5-k.roll()*3,-6-k.roll()*30];person(x,z,k.roll()*360,{coat:coats[i%5],y:i<8?.05:ground(x,z)+.13})}
  for(const [x,z,h] of [[-27,-33,13],[-24.6,-17,12],[-8,46,9],[14,54,10],[10,74,9],[-2,64,8]])tree(x,z,{h,y:ground(x,z)-.2})
  for(let i=0;i<46;i++){const x=-34+k.roll()*74,z=-66-k.roll()*58;if(!within(INNER,x,z)||x<-12&&z>-82||x>-16&&x<0&&z>-80||x<-36&&z<-108)continue;tree(x,z,{h:9+k.roll()*5,y:level(x,z)-.2})}
  for(let i=0;i<34;i++){const x=-12+k.roll()*34,z=-128-k.roll()*120;if(within(INNER,x,z))tree(x,z,{h:9+k.roll()*5,y:level(x,z)-.2})}
  for(const [x,z] of [[34,50],[40,62],[52,52],[34,76],[46,92],[92,140],[60,124],[32,-28],[37,-34],[66,-64],[38,-66],[62,-92],[88,20]])tree(x,z,{h:8+k.roll()*5})
  const keep=grow(HILL,1.5),houses=[[33,-6,74,34],[43,-55,67,-8],[29,-16,39,-7],[-101,-122,-76,-48],[-82,-35,-53,16]]
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>within(keep,x,z)||x>10&&x<60&&z>-70&&z<60&&far(HILL,x,z)<9||x<-40&&x>-90&&z>-140&&z<60&&far(HILL,x,z)<13||within(BODY,x,z)||Math.abs(x)<EDGE&&Math.abs(z)<EDGE&&wet(x,z)||ground(x,z)<SEA+.6||houses.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d),tree})
}

export const castle={
  id:'akershus',name:['Akershus Castle','Schloss Akershus'],place:['Norway','Norwegen'],spot:[10.7362,59.9066],zero:24,dem:'akershus',usual:2025,seed:71,reach:210,sea:{y:SEA,ink:'#3d5563'},
  soil:{uGrass:'#728a45',uDry:'#8b9254',uSoil:'#827a5c',uRock:'#7a736a',uTree:'#4a6030'},sun:[222,34],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The Renaissance castle on its rock above the harbour of Oslo, after the restorations of 1905 to 1963.','Das Renaissanceschloss auf seinem Felsen über dem Hafen von Oslo, nach den Restaurierungen von 1905 bis 1963.']]],
  home:[[0,-1,2],252,9,185],cover:[[0,6,2],250,8,130],mini:{view:[[0,0,0],240,28,190],foot:-24},
  sights:[
    [['South wing','Südflügel'],[2,3,24],222,8,72],[['Court','Hof'],[0,6,4],4,16,44],[['Tower with the green spire','Turm mit grünem Helm'],[-7,10,-36],150,14,40],[['Clock tower','Uhrturm'],[1,20,11],300,12,46],
    [['Entrance from the north','Eingang im Norden'],[-4,5,-48],20,8,60],[['From the east','Von Osten'],[14,0,8],100,10,86],[['Round tower and shore','Runder Turm und Ufer'],[20,-6,70],170,14,80],[['Fortress and town','Festung und Stadt'],[0,-6,-50],225,32,380]
  ],
  cuts:[],
  story:[
    ['Akershus stands on a rock beside the harbour of Oslo. Its history can be traced back to about 1300, when Haakon V had it built, and the medieval castle already had much the same ground plan as today. In the 17th century it was rebuilt as a Renaissance castle and protected towards the land by a fortress with bastions, which was extended until 1750.','Akershus steht auf einem Felsen am Hafen von Oslo. Seine Geschichte lässt sich bis etwa 1300 zurückverfolgen, als Haakon V. es bauen ließ, und schon die mittelalterliche Burg hatte im Wesentlichen den heutigen Grundriss. Im 17. Jahrhundert wurde es zum Renaissanceschloss umgebaut und zur Landseite durch eine Festung mit Bastionen geschützt, die bis 1750 erweitert wurde.'],
    ['Kings and governors lived here, and the castle was besieged nine times without being taken. It was given up as a fortress in 1815 and served as a prison until 1950. During the Second World War the German occupiers imprisoned and executed Norwegian patriots here. The castle was restored between 1905 and 1963.','Könige und Statthalter wohnten hier, und neunmal wurde das Schloss belagert, ohne erobert zu werden. 1815 wurde es als Festung aufgegeben und diente bis 1950 als Gefängnis. Im Zweiten Weltkrieg hielten die deutschen Besatzer hier norwegische Patrioten gefangen und richteten sie hin. Zwischen 1905 und 1963 wurde das Schloss restauriert.']
  ],
  themes:[],
  sources:[['lex.dk: Akershus','https://lex.dk/Akershus'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, towers, fortress walls and shore follow the outlines in OpenStreetMap. Heights were read from photographs taken from the harbour with the widths of the plan, and windows, gables, helmets and roofs drawn after them. Expected error of the heights: about one to two metres. The ground of the rock is drawn by hand after photographs. The east side is known only from a few photographs, and the inner side of some houses is filled in. The houses of the town stand on their real outlines, their heights are partly recorded and partly estimated, and their windows and colours are only a likeness.','Schloss, Türme, Festungsmauern und Ufer folgen den Umrissen in OpenStreetMap. Die Höhen sind mit den Breiten des Grundrisses aus Fotografien vom Hafen abgelesen, Fenster, Giebel, Turmhelme und Dächer danach gezeichnet. Erwarteter Fehler der Höhen: etwa ein bis zwei Meter. Das Gelände des Felsens ist nach Fotografien von Hand gezeichnet. Die Ostseite ist nur von wenigen Fotografien bekannt, die Innenseite einiger Häuser ist ergänzt. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind teils verzeichnet, teils geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
