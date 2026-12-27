import {arc,ASHLAR,BRICK,frame,grow,IRON,PAVING,PLAIN,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'

// Koldinghus. Outline, court, lake and houses of the town from OpenStreetMap in metres around 9.4743 E, 55.4915 N; heights and windows by scale
// from straight views of the entrance front and of the long front over the lake, checked with photographs of the court. Level 0 is the court.
const LAKE=-18,WALL=15.2,EAVES=15.9,RIDGE=24,STRING=12.4,TOP=33.4
const shoreline=[[-143,-140],[-139,-128],[-144,-115],[-143,-105],[-135,-98],[-124,-91],[-109,-87],[-87,-83],[-72,-74],[-64,-71.5],[-52,-71],[0,-74],[17,-74],[36,-72.4],[52,-69],[77,-62.5],[150,-34],[187,-10],[205,-2],[241,9],[268,12]]
const lake=[...shoreline,[266,-91],[250,-150],[160,-280],[100,-331],[20,-336],[-38,-363],[-120,-342],[-150,-270]]
/* Corners of the walls. */
const w0=[-35.9,-8.9],s1=[-13.2,40.4],s2=[-9.4,38.7],e1=[3.9,32.9],e2=[33.9,13.5],p1=[34.6,14.7],p2=[37,13.1],e3=[36.5,11.7],n1=[37.5,-24.2],n2=[20.9,-25.8],n3=[-27.7,-22.2]
const tNW=[-42.9,-21.8],tSW=[-36.8,-8.5],tSE=[-24,-14.3],tNE=[-30.1,-27.6]
const cNW=[-23.2,-10.5],cS=[-6.95,24.9],cE=[25.2,4.1],cNE=[25.4,-13.3]
const outline=[tNW,tSW,w0,s1,s2,e1,e2,e3,n1,n2,n3,tNE]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const water=lakes([lake],{water:LAKE,deep:2,bank:5})
export function land(x,z,natural){
  if(within([cNW,cS,cE,cNE],x,z))return -.06
  // The hill: level in front of the entrance, steep towards the lake and the town; the ground falls along the walls towards the great tower.
  const d=far(outline,x,z),c=Math.hypot(x,z)||1,t=Math.hypot(x+36,z+18),east=soft(x/c,-.1,.7)*soft(z,-34,-8),foot=-.1-2.2*soft(-z,14,26)*(1-soft(x,20,40)*.7)-5.2*soft(-t,-24,-7)
  if(within(outline,x,z))return foot-.4
  const flat=3+20*east,y=Math.min(natural,z<-30?-8:-2.5),h=foot+(y-foot)*soft(d,flat,flat+(z<-15?46:52))
  return water(x,z,Math.max(h,LAKE+.5))
}
const BRICKS='#a97f69',NEW='#a8705a',PALE='#cfc1ad',FADED='#bb9a84',TILE='#b37054',STONE='#b3a78f',GRANITE='#8f8880',SHINGLE='#594942',DARK='#2c2422',LEAD='#8d9396',SASH=['#463830',.12]
/* Houses of the town: ends of the front, seen from outside from left to right, and depth. */
const town=[[-49,68,-38,65,10],[-38,65,-37,76,10],[-68,-32,-80,-32,7],[-81,-42,-66,-38,7],[-22,70,-27,96,10],[-80,-32,-81,-42,7],[-69,55,-64,63,10],[-17,88,-3,89,10],[-66,74,-58,57,10],[-82,46,-74,51,10],[-14,100,28,84,10],[-2,92,-14,92,10],[28,84,31,94,10],[-64,63,-69,73,10],[-19,98,-17,88,10],[-91,-18,-99,10,10],[-76,71,-69,55,10],[-74,51,-81,65,10],[-101,-20,-91,-18,10],[31,94,-12,108,10],[-83,42,-93,62,10],[-112,20,-83,42,10],[-91,63,-82,46,10],[-107,0,-101,-20,10],[-30,107,-103,65,10],[-99,10,-118,4,10],[-96,-56,-105,-30,8],[-12,108,-30,107,10],[-90,-69,-90,-59,8],[-116,-3,-107,0,10],[-105,-30,-114,-33,8],[-26,119,6,111,10],[27,112,47,108,10],[6,111,5,121,10],[-99,-72,-90,-69,8],[-92,81,-63,97,10],[-114,-33,-109,-47,8],[-120,31,-112,20,10],[-115,11,-124,17,10],[-107,-54,-99,-72,8],[-129,5,-115,11,10],[-63,97,-63,114,10],[-1,123,-11,124,10],[34,128,34,115,10],[-70,102,-92,93,10],[-97,89,-92,81,10],[-124,17,-127,26,10],[-14,129,7,127,10],[64,106,75,109,10],[-124,-37,-129,-12,10],[-80,104,-70,106,10],[-103,65,-139,32,10],[-23,138,-26,119,10],[31,123,31,132,10],[6,131,19,131,10],[63,125,64,106,10],[-63,114,-81,110,10],[-92,93,-91,104,10],[47,108,50,145,10],[-139,32,-129,5,10],[-84,114,-63,116,10],[-99,106,-97,89,10],[75,109,74,124,10],[91,114,96,98,9],[50,145,-23,138,10],[-129,-12,-155,-16,10],[-129,53,-134,60,10],[-63,116,-65,140,10],[-147,-31,-132,-38,10],[96,115,100,103,10],[-122,78,-123,87,10],[60,146,59,125,10],[-131,77,-122,78,10],[-123,87,-113,93,10],[-110,112,-88,114,10],[-134,60,-146,52,10],[-20,148,47,154,10],[-167,22,-129,53,10],[-80,124,-104,122,10],[79,124,78,140,10],[-83,138,-80,124,10],[-132,86,-131,77,10],[103,123,96,115,10],[100,103,134,104,10],[-65,140,-83,138,10],[78,140,87,137,10],[-164,-50,-148,-38,10],[-104,122,-104,131,10],[-46,167,-46,147,11],[-154,-20,-168,-38,10],[-112,130,-110,112,10],[-163,2,-165,18,10],[-166,-19,-163,2,10],[-48,148,-46,169,20],[-57,164,-57,147,13],[-156,84,-132,86,10],[-157,43,-171,31,10],[-173,57,-140,71,10],[-156,-60,-164,-50,10],[94,136,106,140,10],[-80,146,-81,157,4],[-165,-64,-156,-60,10],[-80,155,-69,155,9],[106,140,107,130,10],[-180,-39,-166,-19,10],[-110,147,-86,146,10],[-155,-96,-144,-92,7],[-88,163,-86,146,4],[-134,106,-151,104,10],[134,104,130,135,10],[-174,-51,-165,-64,10],[-167,-76,-157,-81,9]]

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:TILE,metal:'#333'}),{rows,ledge,block,arch,loose,balustrade,figure,quoins}=m,n=nordic(k,m,{brick:'#93604c',pale:BRICKS,tile:TILE}),{person,tree,banner,boat}=props(k,ground),r=renaissance(k,m,n,{stone:STONE,brick:BRICKS,roof:LEAD,turn:24.4+90})
  const {eight,oct}=r,{roll}=k,story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=draw=>k.using({ink:BRICKS,kind:BRICK},draw)
  const mix=(a,b)=>a+(b-a)*roll()
  /* Patches of old whitewash and of new bricks on a wall, between its openings. */
  const worn=(f,u0,u1,y0,y1,open,much=.5,only)=>{const own=open.map(([[x,z],y,,w,h])=>[(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],y,w,h]),spots=[...Array(Math.ceil((u1-u0)*much/4))].map(()=>[mix(u0,u1),mix(y0,y1),mix(2,4.5),mix(1.2,3)])
    for(let i=0,c=(u1-u0)*(y1-y0)*much*2.6;i<c;i++){
      // Most patches gather in clouds, the others lie alone.
      const [g,v,s,t]=spots[i%spots.length],lone=i%7===0,a=mix(.18,.95),b=mix(.1,.38),u=lone?mix(u0+a,u1-a):g+(roll()+roll()-1)*s,y=lone?mix(y0+b,y1-b):v+(roll()+roll()-1)*t
      if(u-a<u0||u+a>u1||y-b<y0||y+b>y1||own.some(([q,s,w,h])=>Math.abs(q-u)<a+w/2+.12&&y+b>s-.12&&y-b<s+h+.5))continue
      loose(only||(i%3?PALE:FADED),PLAIN,()=>n.sheet(f,Array.from({length:7},(_,j)=>{const t=j/7*6.2832,e=mix(.5,1);return [u+Math.cos(t)*a*e,y+Math.sin(t)*b*e]}),.01+roll()*.016))
    }}
  /* Iron anchors in the shape of an X or an upright bar. */
  const anchors=(f,list,y)=>loose('#38302c',IRON,()=>{for(const u of list){k.beam(n.at(f,u-.24,y-.3,.06),n.at(f,u+.24,y+.3,.06),.06);k.beam(n.at(f,u-.24,y+.3,.06),n.at(f,u+.24,y-.3,.06),.06)}})
  const pipe=(f,u,y0,y1=WALL)=>loose('#3a302b',PLAIN,()=>{const [x,z]=f.at(u,.12);k.cone(x,z,.07,.07,y0,y1,6)})
  /* Sash windows under flat arches of bricks, and later ones without. */
  const bow=(f,y,list,w,h,o={})=>n.bowed(f,y,list,{w,h,rise:.28,frame:SASH,bars:[2,h>2.4?5:3,'#6b5a4e'],sill:false,...o}),flat=(f,y,list,w,h,o={})=>rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,frame:SASH,bars:[2,h>2.4?5:3,'#5b4b40'],...o}]]),hole=(f,y,list,w=.5,h=.75)=>rows(f,[[y,list,{n:1,w,h,kind:'round',over:false,sill:false,rim:0,back:'dark'}]])
  const beamed=f=>{loose(DARK,WOOD,()=>{ledge(f,-.1,f.long+.1,WALL,.3,.16);ledge(f,-.25,f.long+.25,WALL+.3,.42,.38)})}
  const granite=(f,u0,u1,y0,y1)=>k.using({ink:GRANITE,kind:ASHLAR},()=>block(f,u0,u1,y0,y1,.07))
  /* Oak shingles before the lost parts of a wall: foot gives the lower edge along the wall. */
  const shingled=(f,u0,u1,foot,open)=>{
    const own=open.map(([[x,z],y,,w,h])=>[(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],y,w,h]).filter(([u])=>u>u0&&u<u1),low=(u,s)=>{for(let i=0;i<foot.length-1;i++){const [a,p]=foot[i],[b,q]=foot[i+1];if(b>a&&(s>0?u>=a&&u<b:u>a&&u<=b))return p+(q-p)*(u-a)/(b-a)}return foot[s>0?0:foot.length-1][1]}
    const cut=[...new Set([u0,u1,...foot.map(p=>p[0]),...own.flatMap(([u,,w])=>[u-w/2,u+w/2])].map(v=>+v.toFixed(3)))].filter(v=>v>=u0&&v<=u1).sort((a,b)=>a-b)
    k.using({ink:SHINGLE,kind:TILES,loose:true},()=>{for(let i=0;i<cut.length-1;i++){const [a,b]=[cut[i],cut[i+1]],l=low(a,1),h=low(b,-1);let y=[l,h];for(const [,s,,t] of own.filter(([u,s,w,t])=>u-w/2<b-.01&&u+w/2>a+.01&&s+t>Math.max(l,h)).sort((p,q)=>p[1]-q[1])){n.sheet(f,[[a,y[0]],[b,y[1]],[b,s],[a,s]],.17);y=[s+t,s+t]}n.sheet(f,[[a,y[0]],[b,y[1]],[b,WALL],[a,WALL]],.17)}})
    loose(DARK,WOOD,()=>{for(let i=0;i<foot.length-1;i++)k.beam(n.at(f,...foot[i],.1),n.at(f,...foot[i+1],.1),.24);for(const u of [u0,u1])k.beam(n.at(f,u,low(u,u===u0?1:-1),.1),n.at(f,u,WALL,.1),.2);for(const [u,s,w,h] of own){block(f,u-w/2-.07,u-w/2,s-.07,s+h+.07,.21);block(f,u+w/2,u+w/2+.07,s-.07,s+h+.07,.21);block(f,u-w/2,u+w/2,s+h,s+h+.07,.21);block(f,u-w/2,u+w/2,s-.07,s,.21)}})
  }

  /* ---- Walls of the four wings ---- */
  const W=face(w0,s1),S=face(s1,s2),F=face(s2,e1),G=face(e1,e2),E=face(e3,n1),N=face(n1,n2),M=face(n2,n3),Wc=face(cS,cNW),Gc=face(cE,cS),Ec=face(cNE,cE),Nc=face(cNW,cNE)
  const q=13.4,wide=[2.9,7.7,13.2,16.8,20.2,24.6,28.7].map(u=>u+q),late=[33.3,37.9].map(u=>u+q),chapel=[2.1,5.7,9.4]
  const o={
    W:[...bow(W,1.1,wide,1.65,3.2),...bow(W,6.4,wide,1.65,3.2),...bow(W,12,wide,1.65,2),...flat(W,3.1,late,1.3,2.6),...flat(W,7.5,late,1.3,3),...flat(W,12.4,late,1.3,1.8),...rows(W,[[8,chapel,{n:1,w:1.7,h:3.3,kind:'round',over:false,sill:false,frame:SASH,bars:[2,5,'#5b4b40'],deep:1}],[3.4,[6.6],{n:1,w:2.2,h:3.4,kind:'round',over:false,sill:false,frame:SASH,bars:[3,5,'#5b4b40'],deep:1}]]),...hole(W,.6,[7.4],.9,1.2),...bow(W,13,[1.5,4.8,8],1.2,1.75,{arch:NEW})],
    F:[...flat(F,3.6,[4,8.5,12.5],1.3,2.5),...flat(F,7.6,[4,8.5,12.5],1.3,3),...bow(F,12.4,[4,8.5,12.5],1.25,1.8),...hole(F,1.35,[2.6,6.2,10.5])],
    G:[...flat(G,3.7,[3.8,7.5,11,16.8,20.9,24.5,28,33.3],1.35,2.5),...flat(G,7.7,[3.8,7.5,11,16.8,20.9,24.5,28,33.3],1.35,3.05),...flat(G,12.4,[3.8,7.5,11,16.8,20.9,24.5,28,33.3],1.35,1.8),...hole(G,1.35,[1.6,5.6,9,14,18.6,22.7,26.2,30.4])],
    E:[...flat(E,3.7,[5.8,10.2,14.2,25.8,31.6],1.35,2.5),...flat(E,7.7,[5.8,10,14,17.5,21.2,25.6,31.5],1.35,3.05),...flat(E,12.5,[5.8],1.35,1.8),...bow(E,12.5,[10,14,17.5,21.2,25.6,31.5],1.35,1.75),...hole(E,1.3,[3.6,9.4,13.2]),...rows(E,[[.02,[19.9],{n:1,w:3.6,h:4.1,kind:'round',over:false,sill:false,rim:0,back:'dark',deep:5}]])],
    N:[...bow(N,2.6,[3,7.9,12.3,15.4],1.45,2.9),...bow(N,7.4,[3,7.9,12.3,15.4],1.45,3),...bow(N,12.1,[3,7.9,12.3,15.4],1.45,2.1),...hole(N,-.4,[5,10,14])],
    M:[...bow(M,2.5,[7.9,13.7,18.8,25,29.9,36.1,40,44.1],1.6,3.1),...bow(M,7.3,[7.9,13.7,18.8,25,29.9,36.1,40,44.1],1.6,3.1),...bow(M,12.1,[7.9,13.7,18.8,25,29.9,36.1,40,44.1],1.6,2.1),...hole(M,-.1,[7.5,13.4,18.8,24.7,29.8,36,40,44.1])]
  }
  const c={
    W:[...bow(Wc,1,[7.3,11.1,14.7,21.7,24.9,27.7,32.1],1.6,3.2),...bow(Wc,6.2,[7.3,11.1,14.7,18.2,21.7,24.9,27.7,32.1],1.6,3.2),...bow(Wc,11.8,[7.3,11.1,14.7,18.2,21.7,24.9,27.7,32.1],1.6,2.1),...rows(Wc,[[.02,[18.2],{n:1,w:1.7,h:3.1,kind:'round',over:false,sill:false,back:'door'}]])],
    G:[...flat(Gc,1.7,[2.5,6,10,14.5,25,30],1.3,2.4),...flat(Gc,6.5,[2.5,6,10,14.5,25,30],1.35,3),...flat(Gc,11.9,[2.5,6,10,14.5,25,30],1.3,2)],
    E:[...flat(Ec,3,[9.6],1.3,2.5),...flat(Ec,7.2,[6.3,9.6,14.1],1.3,2.9),...bow(Ec,11.8,[6.3,9.6,14.1],1.3,1.9),...rows(Ec,[[.02,[5.3],{n:1,w:3.3,h:4,kind:'round',over:false,sill:false,rim:0,back:'dark',deep:5}],[1.7,[13.6],{n:1,w:1.2,h:2.3,kind:'rect',over:false,sill:false,back:'door'}]])],
    N:[...bow(Nc,1.8,[6.7,9.4,12.1,18.9,22.9,27.2,31.7,36.2,40.2],1.6,3.1),...bow(Nc,6.9,[6.7,9.4,12.1,18.9,22.9,27.2,31.7,36.2,40.2],1.6,3.2),...bow(Nc,11.7,[6.7,9.4,12.1,18.9,22.9,27.2,31.7,36.2,40.2],1.6,2.4)]
  }
  brick(()=>k.solid([w0,s1,s2,e1,e2,e3,n1,n2,n3],-9,WALL+.3,{holes:[[cNW,cS,cE,cNE]],openings:Object.values(o).flat(),yard:Object.values(c).flat(),under:false}))
  for(const f of [W,S,F,G,E,N,M,Wc,Gc,Ec,Nc])beamed(f)

  /* ---- Roofs of tiles ---- */
  const roof=(p,cover=TILE)=>k.using({ink:cover,kind:TILES},()=>{const [a,b]=[p[1],p[2]],u=[a[0]-p[0][0],a[1]-p[0][1],a[2]-p[0][2]],v=[b[0]-p[0][0],b[1]-p[0][1],b[2]-p[0][2]];k.polygon(u[2]*v[0]-u[0]*v[2]>0?p:[...p].reverse())})
  const rw=[-30.4,-11.45],rc=[-11.2,30],re=[.6,27.9],rb=[30.7,8.3],ra=[31.4,-18.7],r2=[21.5,-19.6],rn=[-27,-16.4],hi=p=>[p[0],RIDGE,p[1]],lo=(p,t)=>{const l=Math.hypot(p[0]-t[0],p[1]-t[1]),e=.55/l;return [p[0]+(p[0]-t[0])*e,EAVES-.45,p[1]+(p[1]-t[1])*e]}
  story(['Roof','Dach'],['After the fire of 1808 the castle stood without a roof for a long time. The last wings were covered again in the restoration that ended in 1994; slender columns of laminated wood carry the new roof inside.','Nach dem Brand von 1808 stand das Schloss lange ohne Dach. Die letzten Flügel wurden bei der Restaurierung gedeckt, die 1994 endete; innen tragen schlanke Säulen aus verleimtem Holz das neue Dach.'],()=>{
    const i1=[-3,22.3],i2=[20,-13.1]
    roof([lo(w0,rw),lo(s1,rc),hi(rc),hi(rw)]);roof([lo(s1,rc),lo(s2,rc),hi(rc)]);roof([lo(s2,rc),lo(e1,re),hi(re),hi(rc)]);roof([lo(e1,re),lo(e2,rb),hi(rb),hi(re)]);roof([lo(e2,rb),lo(p1,rb),hi(rb)]);roof([lo(p1,rb),lo(p2,rb),hi(rb)]);roof([lo(p2,rb),lo(e3,rb),hi(rb)]);roof([lo(e3,rb),lo(n1,ra),hi(ra),hi(rb)]);roof([lo(n1,ra),lo(n2,r2),hi(r2),hi(ra)]);roof([lo(n2,r2),lo(n3,rn),hi(rn),hi(r2)])
    roof([lo(cS,rc),lo(cNW,rw),hi(rw),hi(rc)]);roof([lo(cNW,rn),hi(rn),hi(rw)]);roof([lo(i1,re),lo(cS,rc),hi(rc),hi(re)]);roof([lo(cE,rb),lo(i1,re),hi(re),hi(rb)]);roof([lo(cNE,ra),lo(cE,rb),hi(rb),hi(ra)]);roof([lo(i2,r2),lo(cNE,ra),hi(ra),hi(r2)]);roof([lo(cNW,rn),lo(i2,r2),hi(r2),hi(rn)])
    loose('#a5573a',TILES,()=>{for(const [a,b] of [[rw,rc],[rc,re],[re,rb],[rb,ra],[ra,r2],[r2,rn]])k.beam(hi(a),hi(b),.32,.28);for(const [a,b] of [[s1,rc],[s2,rc],[e1,re],[p1,rb],[p2,rb],[n1,ra]])k.beam(lo(a,b),hi(b),.26,.22)})
    for(const [x,z] of [[-25.2,-.2],[-13.9,24.4],[31.1,-7],[15.6,-19.2],[-13.8,-17.4],[13,20]])r.stack(x,z,RIDGE-1.2,RIDGE+1.5,{l:1.15,w:.8,along:x>30?90:0,ink:'#8d5946'})
    for(const [a,b,t,u] of [[w0,s1,rw,rc],[n2,n3,r2,rn],[cS,cNW,rc,rw]])for(const s of [.25,.5,.75]){const p=[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],g=[t[0]+(u[0]-t[0])*s,t[1]+(u[1]-t[1])*s],h=.45;loose(LEAD,PLAIN,()=>k.cone(p[0]+(g[0]-p[0])*h,p[1]+(g[1]-p[1])*h,.32,.28,EAVES+(RIDGE-EAVES)*h-.3,EAVES+(RIDGE-EAVES)*h+.42,9))}
  })

  /* ---- The outer fronts ---- */
  story(['North wing','Nordflügel'],['The long front over the lake, where the museum opened in 1890. Remains of whitewash cling to its bricks. Christian IV had a hall about 57 metres long fitted out in the castle.','Die lange Front über dem See, hier wurde 1890 das Museum eingerichtet. An den Ziegeln haften Reste von Tünche. Christian IV. ließ im Schloss einen rund 57 Meter langen Saal einrichten.'],()=>{
    worn(N,0,N.long,-1.5,15,o.N,.55);worn(M,0,M.long,-1.8,15,o.M,1.05);worn(M,0,M.long,-1.8,15,o.M,.2,NEW);anchors(M,[20.8,27.4,33,38,42],6.5);pipe(M,3.6,-2.5);pipe(M,33,-2.5);k.using({ink:GRANITE,kind:RUBBLE},()=>block(M,33.5,48,-6,-2,.35))
  })
  story(['West side and chapel','Westseite und Kapelle'],['Beside the tower stood the chapel of Christian IV. On the second day of the fire of 1808 part of the tower fell on it and crushed it.','Neben dem Turm lag die Schlosskirche Christians IV. Am zweiten Tag des Brandes von 1808 stürzte ein Teil des Turms auf sie und zerschlug sie.'],()=>{
    worn(W,0,q,-3,STRING-.4,o.W,.8);worn(W,q,W.long,.4,15,o.W,.18);worn(W,43,W.long,.4,15,o.W,.7);anchors(W,[17,22,24.5,29.5,38,43].map(u=>u+1.5),5.4);anchors(W,[24.6,35.6,42.2],10.8);pipe(W,q+.4,0);pipe(W,36,0);loose(GRANITE,PLAIN,()=>ledge(W,0,q,STRING-.3,.32,.16));quoins(W,q,0,STRING-.4,{ink:STONE,w:.6,h:.5})
    // Sloping buttress of ashlar beside the tower.
    k.using({ink:'#a69d90',kind:ASHLAR,loose:true},()=>{const a=(u,y,d)=>n.at(W,u,y,d);k.quad(a(2.6,-7,4),a(5,-7,4),a(5,1.2,.02),a(2.6,1.2,.02));k.polygon([a(5,-7,4),a(5,-7,0),a(5,1.2,.02)]);k.polygon([a(2.6,-7,0),a(2.6,-7,4),a(2.6,1.2,.02)])})
  })
  story(['South-east side','Südostseite'],['The whole middle of this side was lost. Inger and Johannes Exner led the restoration from 1972 to 1994; they kept the ruin as it was and closed the gaps with a light wooden wall clad in dark oak shingles.','Die ganze Mitte dieser Seite war verloren. Inger und Johannes Exner leiteten von 1972 bis 1994 die Restaurierung; sie ließen die Ruine, wie sie war, und schlossen die Lücken mit einer leichten Holzwand aus dunklen Eichenschindeln.'],()=>{
    worn(F,1,F.long,1.4,15,o.F,.75);worn(G,0,9,1.4,15,o.G,.8);worn(G,9.5,30,1.4,6.8,o.G,.6);anchors(F,[6.2,10.5],7);anchors(G,[1.6,5.6],7)
    shingled(G,9.1,35.7,[[9.1,7.6],[9.8,7],[30,7],[31.1,5.4],[31.1,3.1],[31.7,2.6],[35.7,2.6]],o.G);pipe(G,8.7,0);for(const [f,a,b] of [[F,1.6,F.long],[G,0,G.long]])granite(f,a,b,-1,1.1)
    brick(()=>k.solid([e2,p1,p2,e3,[33.5,11.5]],-3,4.4,{under:false}));k.using({ink:SHINGLE,kind:TILES},()=>k.solid(grow([e2,p1,p2,e3,[33.5,11.5]].reverse(),.12),4.2,WALL+.05));for(const f of [face(e2,p1),face(p1,p2),face(p2,e3)])beamed(f);loose(DARK,WOOD,()=>ledge(face(p1,p2),-.15,3,4.1,.24,.2))
  })
  story(['Entrance front','Eingangsfront'],['The gate leads through the east wing into the court; a relief of stone sits over its arch. Bricks of every age show in the wall, from granite blocks at the foot to the shingles at the corner.','Das Tor führt durch den Ostflügel in den Hof, über dem Bogen sitzt ein Relief aus Stein. In der Mauer zeigen sich Steine aller Zeiten, von den Granitquadern am Fuß bis zu den Schindeln an der Ecke.'],()=>{
    worn(E,7.8,E.long,1.4,15,o.E,.8);worn(E,7.8,E.long,1.4,15,o.E,.15,NEW);shingled(E,0,7.7,[[0,2.7],[.9,2.7],[3,5.9],[3.7,6],[3.7,2.6],[7,2.6],[7.7,3.4]],o.E);pipe(E,8,0);pipe(E,35,0);anchors(E,[12,18.6,22.6,28.5],11.7);anchors(E,[12.2,19,23.5],6.9)
    for(const [a,b] of [[0,17.8],[22,24.5]])granite(E,a,b,-1,1.1);granite(E,9,16,1.1,1.75);loose('#9c5944',BRICK,()=>arch(E,19.9,2.3,2.3,1.82,.42,.05,14));loose(STONE,PLAIN,()=>{block(E,18.9,20.9,5,5.65,.12);arch(E,19.9,5.3,5.3,.16,.12,.17,10,0,360)})
    for(const u of [14.9,22.6]){const [x,z]=E.at(u,2.6);loose('#e8e4da',PLAIN,()=>k.cone(x,z,.05,.03,0,5.4,6));const y=3.6;loose('#b3202c',PLAIN,()=>{const p=[[x,y,z],[x+.12,y,z+.5],[x+.12,y+1.5,z+.42],[x,y+1.6,z]];k.quad(...p);k.quad(...[...p].reverse())})}
  })
  story(['South turret','Südtürmchen'],['A round stair turret stands at the southern tip; its upper half is new and clad in shingles.','An der Südspitze steht ein rundes Treppentürmchen, seine obere Hälfte ist neu und mit Schindeln verkleidet.'],()=>{
    const [x,z]=[-11.3,39.9];brick(()=>k.cone(x,z,1.75,1.7,-2.5,7.8,20));k.using({ink:SHINGLE,kind:TILES},()=>k.cone(x,z,1.86,1.86,7.8,14.2,20));loose(LEAD,PLAIN,()=>{k.cone(x,z,2.1,2.05,14.2,14.35,20);k.cone(x,z,2.05,.05,14.35,15.8,20)});const f=face([x-1,z+1.72],[x+1,z+1.72]);loose('#4a3226',WOOD,()=>n.sheet(f,[[.5,-.2],[1.5,-.2],[1.5,1.7],[1,1.95],[.5,1.7]],.05))
  })

  /* ---- The great tower ---- */
  story(['Giants’ Tower','Kæmpetårnet (Riesenturm)'],['Christian IV had the tower Kæmpetårnet built at the beginning of his reign. A statue still stands at one corner of its balustrade; the platform looks over the town and the lake.','Christian IV. ließ den Turm Kæmpetårnet zu Beginn seiner Regierungszeit bauen. An einer Ecke der Balustrade steht noch eine Statue, die Plattform bietet einen Blick über Stadt und See.'],()=>{
    const a=face(tNW,tSW),b=face(tSW,tSE),e=face(tSE,tNE),d=face(tNE,tNW),Y=[13.6,17.9,22,26.1,30.1],w=(f,l,y=Y)=>y.flatMap(v=>bow(f,v,l,1.3,1.75,{arch:NEW,rise:.22}))
    const od=[...w(d,[4.3,10.4]),...hole(d,1.8,[4.7,9.9],.8,.85),...hole(d,-2.5,[5.5,8.6],.7,.85)],oa=[...w(a,[7.6],Y.slice(3)),...w(a,[5.6],Y.slice(1,3)),...w(a,[11],Y.slice(0,3)),...rows(a,[[8,[3.2,10,13],{n:1,w:1.6,h:3.2,kind:'round',over:false,sill:false,frame:SASH,bars:[2,5,'#5b4b40'],deep:1}]]),...hole(a,-2.4,[4.6,10.6],.8,1)],ob=w(b,[4.6,9.6],Y.slice(3)),oe=w(e,[4],Y.slice(3))
    brick(()=>k.solid([tNW,tSW,tSE,tNE],-3,TOP-.5,{openings:[...oa,...ob,...oe,...od],under:false}));k.using({ink:GRANITE,kind:ASHLAR},()=>k.solid([tNW,tSW,tSE,tNE],-12,-3,{out:1.3,under:false}))
    for(const [f,open] of [[a,oa],[d,od]]){worn(f,0,f.long,-2.8,STRING-.5,open,1.5);loose(GRANITE,PLAIN,()=>ledge(f,-.1,f.long+.1,STRING-.3,.32,.18))}worn(d,0,d.long,STRING,TOP-1,od,.2,NEW);worn(a,0,a.long,STRING,TOP-1,oa,.2,NEW)
    loose('#38302c',IRON,()=>{for(const f of [a,d])for(let i=1;i<9;i++)block(f,f.long*i/9-.04,f.long*i/9+.04,24.4,25.2,.07)})
    // The tall blind arch towards the lake.
    loose('#b08a72',PLAIN,()=>n.sheet(d,[[6.15,4.1],[8.25,4.1],[8.25,9],...Array.from({length:7},(_,i)=>[7.2+Math.cos(i/6*Math.PI)*1.05,9+Math.sin(i/6*Math.PI)*1.05]),[6.15,9]],.03));loose('#7e5140',PLAIN,()=>{arch(d,7.2,9,9,1.05,.24,.1,10);block(d,5.91,6.15,4.1,9,.1);block(d,8.25,8.49,4.1,9,.1);block(d,5.9,8.5,3.85,4.1,.2)})
    loose(GRANITE,PLAIN,()=>{for(const f of [a,b,e,d]){ledge(f,-.3,f.long+.3,TOP-.5,.5,.42);for(let i=0;i<=16;i++)block(f,f.long*i/16-.14,f.long*i/16+.14,TOP-.85,TOP-.5,.38)}});for(const f of [a,b,e,d])balustrade(f,0,f.long,TOP,{h:1.35,every:3.4,step:.36,ink:'#8b8880',pier:.5,out:.12})
    k.using({ink:LEAD,kind:PAVING,loose:true},()=>k.lid([tNW,tSW,tSE,tNE],TOP+.03))
    const [x,z]=[tNW[0]+.1,tNW[1]+.1];figure(x,TOP+1.4,z,2.9,{ink:'#77736b',turn:320,arm:true,n:9})
    // Octagonal stair turret on the side of the north wing.
    const [s,t]=e.at(8.2,.75);brick(()=>oct(s,t,1.95,11,TOP+1.3,[0,1,2].map(i=>[i+6&7,[[17,{w:.55,h:.9}],[21,{w:.55,h:.9}],[25,{w:.55,h:.9}],[29,{w:.55,h:.9}],[32.6,{w:.55,h:.9}]]])));k.using({ink:LEAD,kind:PLAIN},()=>k.solid(r.ring(s,t,2.15),TOP+1.3,TOP+1.55,{under:true}))
    r.stack(-33,-18.5,TOP,TOP+2.9,{l:.9,w:.9,ink:'#8d5946'});banner(-34.8,-17,TOP,{h:9,wide:3.8,high:2.7,ink:'#c4202f',mark:'cross',turn:70})
  })

  /* ---- The court ---- */
  const turret=(x,z,R,top,list,sides)=>{brick(()=>{const open=oct(x,z,R,-.5,top,list);for(const i of sides)worn(eight(x,z,R,i),.1,2*R*.38,.5,top-3.5,open,.9);loose(NEW,BRICK,()=>{for(const i of sides){const f=eight(x,z,R,i);n.sheet(f,[[.02,top-3],[f.long-.02,top-3],[f.long-.02,top],[.02,top]],.015)}})})}
  story(['Court','Hof'],['Stair towers of the kings stand in the corners of the court, and among them a lift of glass and wooden slats of our own time. The portal of the west wing dates from the baroque castle of Frederik IV.','In den Ecken des Hofes stehen die Treppentürme der Könige, dazwischen ein Aufzug aus Glas und Holzlatten unserer Zeit. Das Portal des Westflügels gehört zum barocken Schloss Friedrichs IV.'],()=>{
    k.using({ink:'#9a9388',kind:PAVING,loose:true},()=>k.lid([cNW,cS,cE,cNE],.02))
    for(const [f,open,a] of [[Wc,c.W,.3],[Gc,c.G,.5],[Ec,c.E,.7],[Nc,c.N,1.1]]){worn(f,0,f.long,.5,14.8,open,a);worn(f,0,f.long,.5,14.8,open,.12,NEW)}anchors(Nc,[20.8,25,29.4,34],5.8);anchors(Ec,[8,11.6],10.7);anchors(Ec,[8,11.6,15],6.2)
    loose('#94614b',BRICK,()=>{for(const u of [5.2,9.2,12.9,16.4,20,23.3,26.3,30])block(Wc,u-.28,u+.28,.1,WALL,.1)})
    // Baroque portal.
    loose('#a0907a',PLAIN,()=>{const u=18.2;for(const s of [-1,1]){block(Wc,u+s*1.35-.27,u+s*1.35+.27,0,3.4,.34);block(Wc,u+s*1.35-.36,u+s*1.35+.36,3.4,3.75,.46)}block(Wc,u-1.95,u+1.95,3.75,4.15,.42);block(Wc,u-2.15,u+2.15,4.15,4.35,.62);arch(Wc,u,3.9,3.9,1.75,.3,.55,12,25,155);block(Wc,u-.55,u+.55,4.35,5.5,.35);arch(Wc,u,4.9,4.9,.42,.2,.5,10,0,360);arch(Wc,u,1.55,1.55,.86,.24,.2,10);block(Wc,u-1.5,u+1.5,-.05,.16,1)})
    turret(-20.1,-8.7,2.7,17.7,[[1,[[.05,{w:1.3,h:2.3,kind:'round',back:'door'}],[6,{w:.8,h:1.3}],[9.2,{w:.8,h:1.3}],[12.2,{w:.8,h:1.3}]]],[2,[[2.6,{w:.7,h:1.1}],[7.4,{w:.7,h:1.2}],[10.6,{w:.7,h:1.2}],[13.6,{w:.7,h:1.2}]]],[0,[[4.4,{w:.7,h:1.2}],[8,{w:.7,h:1.2}],[11.4,{w:.7,h:1.2}]]]],[0,1,2]);loose(STONE,PLAIN,()=>{const f=eight(-20.1,-8.7,2.7,1);for(const s of [-1,1])block(f,f.long/2+s*.82-.12,f.long/2+s*.82+.12,0,2.6,.16);n.sheet(f,[[.1,2.9],[1.96,2.9],[1.03,4.7]],.09)})
    // Its parapet of pierced bricks.
    loose(NEW,BRICK,()=>{for(let i=0;i<8;i++){const f=eight(-20.1,-8.7,2.85,i);ledge(f,0,f.long,17.7,.18,.06);ledge(f,0,f.long,18.25,.1,.03);ledge(f,0,f.long,18.85,.16,.08);block(f,0,.24,17.8,18.9,.05);block(f,f.long-.24,f.long,17.8,18.9,.05);for(let j=1;j<9;j++)block(f,.2+j*.2,.3+j*.2,17.85,18.85,.01,-.1)}})
    turret(-6.6,22.2,2.5,17.4,[[6,[[.05,{w:1,h:2.2,back:'door'}],[4.2,{w:.7,h:1.2}],[8.8,{w:.7,h:1.2}],[15,{w:.6,h:.7}]]],[5,[[6.6,{w:.7,h:1.2}],[11.4,{w:.7,h:1.2}]]],[7,[[3,{w:.7,h:1.2}],[10,{w:.7,h:1.2}]]]],[5,6,7]);loose(LEAD,PLAIN,()=>k.cone(-6.6,22.2,2.75,.9,17.4,18.3,8))
    turret(8,15.2,2.75,19.6,[[5,[[3.4,{w:.95,h:1.5,kind:'round',back:'dark'}],[7.4,{w:.95,h:1.5,kind:'round'}],[12.2,{w:.95,h:1.6,kind:'round'}]]],[6,[[4.6,{w:.7,h:1.2}],[8.2,{w:.8,h:1.5}],[13,{w:.8,h:1.4}]]],[4,[[.05,{w:1.1,h:2.3,back:'dark'}],[4.4,{w:.7,h:1.2}],[8,{w:.8,h:1.5}],[12.6,{w:.8,h:1.4}]]]],[4,5,6]);loose(DARK,PLAIN,()=>k.solid(r.ring(8,15.2,3.1),19.6,19.95,{under:true}));loose(LEAD,PLAIN,()=>{k.cone(8,15.2,3,1,19.95,20.5,8);k.cone(8,15.2,.95,.95,20.5,21.1,8);k.cone(8,15.2,1.15,.2,21.1,21.5,8)})
    // Clock tower before the north wing.
    const t=[[-9.35,-14],[-9.3,-9.2],[-6.9,-9.4],[-7.05,-14]],f=face(t[1],t[2]),g=face(t[0],t[1]),h=face(t[2],t[3]),of=rows(f,[[.05,[1.2],{n:1,w:1.05,h:2.2,kind:'rect',over:false,sill:false,back:'door'}],...[4.4,7.4,10.3,13].map(y=>[y,[1.2],{n:1,w:.65,h:1.15,kind:'round',over:false,sill:false}])]),oh=rows(h,[...[3.2,5.8,8.6,11.2,14].map(y=>[y,[1.4],{n:1,w:.45,h:.6,kind:'round',over:false,sill:false,rim:0,back:'dark'}])])
    brick(()=>k.solid(t,-.5,18.9,{openings:[...of,...oh],under:false}));worn(f,0,2.4,.4,14.5,of,1.2);worn(h,0,4.6,.4,14.5,oh,1.2);worn(g,0,4.8,.4,14.5,[],1);loose(DARK,PLAIN,()=>k.solid(grow([...t].reverse(),.25),18.9,19.15));loose(LEAD,PLAIN,()=>k.roof(f.frame(1.2,-2.4),2.7,5,19.15,.7,{over:.05,hip:1.2}));loose('#4a4a4c',WOOD,()=>{for(let i=0;i<5;i++)k.box(f.frame(1.2,-1.6),1.7,1.7,19.7+i*.28,19.86+i*.28);k.box(f.frame(1.2,-1.6),1.2,1.2,19.5,21.1)});loose(LEAD,PLAIN,()=>k.roof(f.frame(1.2,-1.6),2,2,21.1,.6,{over:.05,hip:1}))
    loose('#ece8dc',PLAIN,()=>n.sheet(f,[[.55,16.2],[1.85,16.2],[1.85,17.6],[.55,17.6]],.05));loose('#23211f',IRON,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832;block(f,1.2+Math.sin(a)*.5-.04,1.2+Math.sin(a)*.5+.04,16.9+Math.cos(a)*.5-.05,16.9+Math.cos(a)*.5+.05,.07)}k.beam(n.at(f,1.2,16.9,.08),n.at(f,1.2,17.3,.08),.05);k.beam(n.at(f,1.2,16.9,.08),n.at(f,1.48,16.78,.08),.05)});loose(STONE,PLAIN,()=>{block(f,.4,2,2.35,2.6,.2);block(f,.6,1.8,2.6,3.6,.1)})
    // Lift and stair of glass and slats.
    const X=22.7,Z=-11.6;loose('#5d6a70',PLAIN,()=>{k.cone(X,Z,.95,.95,0,17,10);k.cone(X,Z,1.1,.2,17,17.6,10)});loose('#5b3f33',WOOD,()=>{for(let y=1.1;y<12;y+=.46)k.band(r.ring(X,Z,2.25),0,1e3,-.13,.06,y,y+.2)});loose('#4b4f52',IRON,()=>{const c=r.ring(X,Z,2.1);c.forEach(([x,z],i)=>{const [a,b]=c[(i+1)%8];k.beam([x,0,z],[x,16,z],.1);for(const y of [12.1,14,16])k.beam([x,y,z],[a,y,b],.1)});k.cone(X,Z,2.35,1.1,16,16.5,8)})
    // Steps to the door of the east wing and shed over the stair to the cellar.
    loose('#8b857b',PLAIN,()=>{for(let i=0;i<9;i++)block(Ec,8.7+i*.42,9.12+i*.42,0,.18+i*.18,1.6);block(Ec,12.5,15,0,1.68,1.6);});loose(DARK,WOOD,()=>{const a=(u,y,o)=>n.at(Ec,u,y,o);k.quad(a(12.4,4.5,1.8),a(15,4.5,1.8),a(15,4.9,0),a(12.4,4.9,0));k.quad(a(12.4,4.9,0),a(15,4.9,0),a(15,4.5,1.8),a(12.4,4.5,1.8));for(const [u,v] of [[8.7,.9],[12.5,2.6]])k.beam(a(u,v-.9,1.5),a(u,v,1.5),.06);k.beam(a(8.7,.9,1.5),a(12.5,2.6,1.5),.06);k.beam(a(12.5,2.6,1.5),a(15,2.6,1.5),.06)})
    loose('#4c3b33',WOOD,()=>{const f=face([0,-8.6],[2.3,-8.6]),p=(u,y,o)=>n.at(f,u,y,o);for(let i=0;i<7;i++){const o=-i*.62,h=2.6-i*.3;for(const u of [0,2.3])k.beam(p(u,0,o),p(u,h,o),.09)}k.quad(p(-.1,2.75,.2),p(2.4,2.75,.2),p(2.4,.75,-4),p(-.1,.75,-4));for(const u of [0,2.3])for(let j=0;j<7;j++)k.beam(p(u,.25+j*.33,0),p(u,.25+j*.33,-Math.max(.4,4-j*.62)),.05)})
    // Fountain with the figure of a woman.
    const q=[-1.5,3.5];loose('#7c4a38',PLAIN,()=>k.band(arc(q[0],q[1],3,22.5,382.5,8),0,1e3,-.3,.05,0,.75));k.using({loose:true},()=>k.water(arc(q[0],q[1],2.75,22.5,382.5,8),.55));loose('#4a4c48',PLAIN,()=>{k.cone(...q,.55,.4,.3,1.4,8);k.cone(...q,.3,1.45,1.35,1.75,14);k.cone(...q,1.45,1.4,1.75,1.82,14)});figure(q[0],1.8,q[1],2.6,{ink:'#4d564f',turn:120,arm:true,n:9})
    for(const [x,z] of [[-14,3],[13,-8],[16,4]])loose('#2e2e2e',IRON,()=>{k.cone(x,z,.1,.06,0,3.2,7);for(const s of [-.55,0,.55]){const y=s?2.9:3.4;k.beam([x,2.6,z],[x+s,y,z],.05);k.cone(x+s,z,.3,.26,y,y+.12,9);k.cone(x+s,z,.26,.05,y+.12,y+.34,9)}})
  })

  /* ---- Hill, lake and town ---- */
  k.water([...lake].reverse(),LAKE)
  k.using({loose:true},()=>{
    const path=(pts,w,ink='#b3a88f')=>loose(ink,PAVING,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.round(f.long/5));for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c,g=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+.1,z]};k.quad(g(a,w/2),g(b,w/2),g(b,-w/2),g(a,-w/2))}}})
    path([[36.8,-8.3],[41.5,-5],[56,4],[74,15.5],[101,32],[96,47],[85,66]],5.5,'#a39c90');path([[37,-24],[41.5,-24],[60,-15],[72,-3],[75.5,12]],2.2);path([[41.5,-24],[16,-34],[-8,-37.5],[-18,-37.5],[-40,-32],[-55,-15],[-57,6],[-46,29],[-25,49],[-5,47],[30,51.5],[46,52.5],[58,42],[63,28],[74,15]],2)
    path([[-52,-64],[-39,-66.5],[2,-70],[37,-67.5],[72,-59],[106,-46],[140,-33]],2.6);path([[-52,-64],[-58,-52],[-74,-20],[-81,15],[-88,30],[-82,41]],2.4);path([[31,52],[31,73],[56,104]],2.6);path([[-140,40],[-100,70],[-54,97],[-28,112],[10,107],[56,104],[74,84],[92,68]],7,'#8f8b86');path([[56,104],[55,190]],6,'#8f8b86')
    story(['Kolding','Kolding'],['Kolding grew up as a trading town at the border between the kingdom of Denmark and the duchy of Schleswig. The castle was founded about 1268 to guard it.','Kolding entstand als Handelsstadt an der Grenze zwischen dem Königreich Dänemark und dem Herzogtum Schleswig. Um 1268 wurde die Burg zu ihrem Schutz gegründet.'],()=>town.forEach(([a,b,x,z,d],i)=>{const g=Math.min(ground(a,b),ground(x,z)),h=5.5+(i*7)%4,L=Math.hypot(x-a,z-b);n.house([a,b],[x,z],d,g-3,g+h,g+h+Math.min(5,d*.5),{ink:['#c9a184','#a8654f','#d9d0be','#b9785f','#cdb793'][(i*3)%5],roof:i%4?'#a4573d':'#5b5554',kind:PLAIN,...Math.hypot(a,b)<150&&L>5?{front:(h>7?[1.2,4.3]:[1.4]).map(y=>[g+y,r.span(1.4,L-1.4,2.7),{n:1,w:1.05,h:1.5,kind:'rect',over:false,sill:false,rim:0,frame:['#e8e2d4',.1]}])}:{}})}))
    story(['Staldgården','Staldgården'],['The mews in front of the castle got their final shape under Christian IV and Frederik III, with room for the saddle and carriage horses of the king and the court.','Der Marstall vor dem Schloss erhielt unter Christian IV. und Friedrich III. seine endgültige Gestalt, mit Platz für die Reit- und Kutschpferde des Königs und des Hofes.'],()=>{for(const [a,b,d] of [[[85.4,64.6],[190.8,103.5],13.8],[[190.8,103.5],[215.9,35.3],16],[[215.9,35.3],[109.2,-2.6],12]]){const g=Math.min(ground(...a),ground(...b)),L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=[[g+1.6,r.span(2,L-2,3.6),{n:1,w:1.1,h:1.5,kind:'rect',over:false,sill:false,rim:0,frame:['#e8e2d4',.1]}]];n.house(a,b,d,g-3,g+4.4,g+11,{ink:'#d8b46a',roof:'#a4573d',kind:PLAIN,front:w,back:w})}})
    n.shore(shoreline.slice(9,18),LAKE-.8,LAKE+.4,{out:-1,wide:.8,every:3})
    // Memorial stones on the lawn before the gate.
    for(const [x,z,h] of [[44,9,3.1],[47,-14,1],[50,-17,.8],[45,-20,.7],[52,-10,.8],[42,30,2.6],[49,6,.9]])loose('#8d897f',PLAIN,()=>{const y=ground(x,z);k.cone(x,z,h*.36,h*.3,y-.3,y+h*.6,7);k.cone(x,z,h*.3,h*.08,y+h*.6,y+h,7)})
    for(const [x,z,h,kind] of [[66,24,16],[74,-10,15],[78,30,15],[-60,20,16],[-50,42,15],[-62,-8,14],[-58,-36,13],[-66,-52,12],[54,-34,13],[88,2,14],[96,-20,15],[80,-38,12],[-22,-62,8],[30,-61,9],[92,-48,10],[120,-36,11],[6,64,13],[-20,60,12],[58,62,14],[70,58,13],[-46,6,5,'bush'],[-50,-4,4,'bush'],[-44,18,4,'bush'],[-52,12,4,'bush']])tree(x,z,{h,kind:kind||'round'})
    for(let i=0;i<150;i++){const t=roll()*6.2832,R=230+roll()*230,x=Math.cos(t)*R,z=Math.sin(t)*R;if(!within(lake,x,z)&&far(lake,x,z)>4)tree(x,z,{h:9+roll()*7,kind:'crown'})}
    for(let i=0;i<20;i++){const [x,z]=i<9?[-8+roll()*24,-5+roll()*11]:[40+roll()*28,-6+roll()*18];person(x,z,roll()*360,{coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'][i%5]})}
    for(const [x,z,t] of [[18,-96,80],[-30,-112,120],[70,-100,60]])boat(x,z,LAKE,t)
  })
}

export const castle={
  id:'koldinghus',name:['Koldinghus Castle','Schloss Koldinghus'],place:['Denmark','Dänemark'],spot:[9.4743,55.49151],zero:19.5,dem:'koldinghus',usual:2025,seed:37,reach:230,
  soil:{uGrass:'#6b8a40',uDry:'#7f8f4a',uSoil:'#837a62',uRock:'#7f7a62',uTree:'#435a2c'},sun:[215,40],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[[2025,['Today','Heute'],['The castle over the lake, closed again with wood and bricks after nearly two centuries as a ruin.','Das Schloss über dem See, nach fast zwei Jahrhunderten als Ruine mit Holz und Ziegeln wieder geschlossen.']]],
  home:[[0,7,4],128,17,118],cover:[[-2,8,2],128,16,104],mini:{view:[[0,4,0],128,26,150],foot:-19},
  sights:[
    [['Front over the lake','Front über dem See'],[-4,9,-24],344,2,112],[['Entrance front','Eingangsfront'],[34,8,-4],100,3,52],[['Oak shingles','Eichenschindeln'],[24,8,20],142,3,44],[['Giants’ Tower','Kæmpetårnet (Riesenturm)'],[-34,16,-16],292,2,70],
    [['Court to the west','Hof nach Westen'],[-14,8,4],96,6,34],[['Court to the east','Hof nach Osten'],[22,8,-2],262,7,34],[['Castle and town from above','Schloss und Stadt von oben'],[0,0,10],200,42,230]
  ],
  cuts:[],
  story:[
    ['Around 1268 Erik V Klipping founded the castle to guard the border of the kingdom against the dukes of Schleswig. Christian III and Queen Dorothea turned it into a residence, Christian IV added the great tower and a new chapel, and Frederik IV had it modernised from 1716 to 1723. During a masquerade here he met Anna Sophie Reventlow, who later became queen.','Um 1268 gründete Erik V. Klipping die Burg zum Schutz der Grenze gegen die Herzöge von Schleswig. Christian III. und Königin Dorothea machten daraus eine Residenz, Christian IV. fügte den großen Turm und eine neue Kirche hinzu, Friedrich IV. ließ das Schloss von 1716 bis 1723 modernisieren. Bei einer Maskerade lernte er hier Anna Sophie Reventlow kennen, die später Königin wurde.'],
    ['In the night of 29 to 30 March 1808, while soldiers of the Napoleonic Wars were quartered here, a fire broke out and left the castle a ruin. A museum opened in the north wing in 1890. Inger and Johannes Exner led the restoration of 1972 to 1994, which protects the ruin instead of rebuilding it; it won the Europa Nostra prize in 1993.','In der Nacht vom 29. auf den 30. März 1808, als Soldaten der Napoleonischen Kriege hier einquartiert waren, brach ein Brand aus und ließ das Schloss als Ruine zurück. 1890 zog ein Museum in den Nordflügel ein. Inger und Johannes Exner leiteten von 1972 bis 1994 die Restaurierung, die die Ruine schützt, statt sie zu ersetzen; 1993 erhielt sie den Preis von Europa Nostra.']
  ],
  themes:[],
  sources:[['lex.dk: Koldinghus','https://lex.dk/Koldinghus'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines of castle, court, lake and town follow OpenStreetMap. Heights and windows were read by scale from straight views of the entrance front and of the front over the lake and compared with photographs of the other sides and of the court. Expected error of the heights: about one and a half metres. The patches of whitewash are spread by chance, the shape of the hill and the height of the houses in the town are estimated.','Die Umrisse von Schloss, Hof, See und Stadt folgen OpenStreetMap. Höhen und Fenster wurden nach Maßstab aus geraden Ansichten der Eingangsfront und der Front über dem See abgelesen und mit Fotografien der anderen Seiten und des Hofes verglichen. Erwarteter Fehler der Höhen: etwa anderthalb Meter. Die Flecken der Tünche sind zufällig verteilt, die Form des Hügels und die Höhe der Häuser in der Stadt sind geschätzt.'],
  land,build
}
