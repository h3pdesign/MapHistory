import {pave,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {clearOf,round,turned} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the garden to the town, v to the south;
// 0 is the ground of the Royal Court. All places along a front are given as u or v of the whole palace.
const Q=turned(22.7,6.8,112),{P,box}=Q
const STONE='#e2d4b2',PALE='#ece2c8',AGED='#c9bda0',JOINT='#bfae8a',BRICKS='#bd8c75',SLATES='#5b626d',LEAD='#7b8591',GOLD='#d9ab35',WHITE='#f2efe6',BRONZE='#5d7a68',HEDGE='#48652f',FRAME='#d8a640',GRAVEL='#cfc3ad'
const FIRST=6.1,COL=6.95,BEAM=12.75,ATTIC=14.2,TOP=18.9
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[63.3,-205.5],[209.7,-146.2],[48.1,253.3],[-98.4,194.1]],[[161.7,-27.6],[267.4,15.2],[202.2,176.5],[96.5,133.7]]]
const story=(name,text)=>({item:{name,text}})
/** A front between two places, u and v; pos gives metres along it for a u or v of the palace. */
const F=(a,b,c,d)=>{const f=Q.F(a,b,c,d),s=Math.abs(c-a)>Math.abs(d-b);f.pos=w=>Math.abs(w-(s?a:b));f.has=w=>f.pos(w)<=f.long&&(s?(w-a)*(c-a):(w-b)*(d-b))>=0;return f}

/** Gravel in the garden and paving in the courts; lawns stay inside the beds. */
const HALF_SOUTH=[[0,92.5],[2.2,93.3],[3.2,95.6],[5,94],[8.3,92.3],[11.8,93],[14.5,95.6],[15.6,98],[17.7,99.2],[6.2,120.4],[3,119.2]],TRAP=[[-27.3,107],[-23.4,106.6],[-13.5,125],[-18.4,131.4],[-20,140.3],[-18.4,150],[-13.5,155.2],[-23.4,173.4],[-27.3,172.8]]
const FAR=([a,b])=>[a*1.12,160.2+(119.7-b)*1.18],BED=[...HALF_SOUTH,...HALF_SOUTH.slice(1).reverse().map(([a,b])=>[-a,b])],NORTH=[[[605,342],[612,336],[662,336],[668,345],[752,522],[735,532],[720,555],[695,573],[665,577],[640,566],[612,577],[582,572],[552,554],[540,536],[516,528]],[[478,262],[542,262],[545,290],[583,322],[572,350],[487,525],[478,525]],[[795,262],[795,525],[782,525],[700,350],[688,320],[722,290],[725,262]],[[476,157],[497,157],[497,136],[620,136],[620,155],[570,180],[555,205],[541,215],[541,230],[476,230]],[[650,136],[750,136],[752,160],[780,195],[795,195],[795,230],[728,230],[722,205],[695,180],[650,155]]].map(l=>l.map(([x,y])=>[x*.2149-230,y*.215-215]))
function gravel(data){
  const beds=[...[0,89.8].flatMap(d=>NORTH.map(l=>l.map(([u,v])=>[u+d,v]))),...[-94.7,-4.4].flatMap(c=>[BED,BED.map(FAR),TRAP,TRAP.map(([a,b])=>[-a,b])].map(l=>l.map(([a,b])=>[c+a,b])))].map(l=>l.map(q=>P(...q)))
  const lawn=clearOf(beds),keep=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>245||lawn(x,z)
  for(const b of [[-166,-79,50,81],[-150,-79,50,-176],[-126,81,50,212],[-180,-20,-160,27],[40,-60,300,64],[100,-108,130,-58],[104,62,130,100],[-20,-34,42,41],[68,-140,106,-80],[74,90,98,197],[-149,212,-128,284],[27,212,36,284],[-135,190,30,214]])pave(data,box(Math.min(b[0],b[2]),Math.min(b[1],b[3]),Math.max(b[0],b[2]),Math.max(b[1],b[3])),keep)
}
function more(k,ground,_,data){
  gravel(data)
  k.using({ink:STONE,kind:PLASTER},()=>{
    const t=tools(k,ground)
    centre(k,t);wings(k,t);marble(k,t);oldWing(k,t);gabriel(k,t);back(k,t);chapel(k,t);opera(k,t);for(const s of [1,-1])ministers(k,t,s)
    k.using({loose:true},()=>{gates(k,t,ground);water(k,t);north(k,t,ground);south(k,t,ground);orangery(k,t,ground)})
  })
}

function tools(k,ground){
  const m=mason(k,{stone:STONE,trim:PALE,roof:SLATES,metal:'#5c6570'}),{loose,block,arch}=m
  const spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]},bare={under:false,over:false}
  const sheet=(f,a,b,c,d,o)=>k.quad(spot(f,a,o,c),spot(f,b,o,c),spot(f,b,o,d),spot(f,a,o,d))
  /** A window: the opening for the wall, with flat bars before the glass. */
  function win(f,u,y,w,h,{round:r=false,ink=FRAME,deep=.4,back='pane',up=4,mid=2,rim=.1}={}){
    const o=.05-deep,s=r?h-w/2:h
    loose(ink,PLAIN,()=>{
      for(let i=0;i<=mid;i++){const c=u-w/2+w*i/mid,e=i&&i<mid?.05:0;sheet(f,i?c-(i<mid?e:rim):c,i<mid?i?c+e:c+rim:c,y,y+(r&&i&&i<mid?h:s),o)}
      for(let j=0;j<=up;j++)sheet(f,u-w/2,u+w/2,y+(s-.06)*j/up,y+(s-.06)*j/up+.06,o)
      if(r)for(let i=0;i<5;i++){const p=(a,q)=>spot(f,u+Math.cos(a)*q,o,y+s+Math.sin(a)*q),a=i*Math.PI/5,b=a+Math.PI/5;k.quad(p(a,w/2-rim),p(a,w/2),p(b,w/2),p(b,w/2-rim))}
    })
    return [f.at(u),y,r?'round':'rect',w,h,deep,back]
  }
  /** A balustrade with slim balusters of four sides. */
  function rail(f,a,b,y,{h=.95,every=4,step=.42,out=0,ink=AGED,pier=.6,fine=false}={}){
    if(b-a<.5)return
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n
    loose(ink,PLAIN,()=>{
      block(f,a,b,y,y+h*.16,out+.12,out-.12);block(f,a,b,y+h*.84,y+h,out+.15,out-.15)
      if(pier)for(let i=0;i<=n;i++){const u=Math.max(a,Math.min(b-pier,a+i*e-pier/2));block(f,u,u+pier,y,y+h+.03,out+.18,out-.18)}
      for(let i=0;i<n;i++){const l=e-pier,c=Math.max(1,Math.round(l/step));for(let j=0;j<c;j++){const [x,z]=f.at(a+i*e+pier/2+(j+.5)*l/c,out);if(fine){k.cone(x,z,.05,.1,y+h*.16,y+h*.4,5,bare);k.cone(x,z,.1,.045,y+h*.4,y+h*.84,5,bare)}else k.cone(x,z,.1,.05,y+h*.16,y+h*.84,4,bare)}}
    })
  }
  const lines=(f,list,ink=PALE,e=0)=>loose(ink,PLAIN,()=>{for(const [y,h,o,low=o*.6] of list)block(f,-o*e,f.long+o*e,y,y+h,o,-.1,low)})
  const figure=(x,y,z,h,turn,ink=PALE,arm=false)=>m.figure(x,y,z,h,{ink,turn,arm,n:6})
  const vase=([x,y,z],h=1.5,ink=PALE)=>loose(ink,PLAIN,()=>{k.box(frame(x,z,Q.turn),h*.36,h*.36,y,y+h*.18);k.cone(x,z,h*.07,h*.2,y+h*.18,y+h*.52,7,bare);k.cone(x,z,h*.2,h*.1,y+h*.52,y+h*.72,7,bare);k.cone(x,z,h*.13,.02,y+h*.72,y+h,6,bare)})
  /** Arms, helmets and flags in a pile. */
  function trophy([x,y,z],s,turn,ink=PALE){
    const a=turn*Math.PI/180,p=(u,h,o=0)=>[x+Math.cos(a)*u*s+Math.sin(a)*o*s,y+h*s,z+Math.sin(a)*u*s-Math.cos(a)*o*s]
    loose(ink,PLAIN,()=>{k.box(frame(x,z,turn+90),1.9*s,.8*s,y,y+.3*s);k.cone(x,z,.55*s,.42*s,y+.3*s,y+.9*s,7,bare);k.cone(x,z,.48*s,.14*s,y+.9*s,y+1.45*s,7,bare);k.cone(x,z,.27*s,.24*s,y+1.4*s,y+1.72*s,7,bare);k.cone(x,z,.24*s,.03,y+1.72*s,y+2.05*s,7,bare);for(const q of [-1,1]){k.beam(p(q*.35,.3),p(q*.85,1.45),.1*s,.24*s);k.beam(p(q*.85,1.45),p(q*1.12,1.2),.08*s,.34*s);const [i,j,l]=p(q*.85,.55,q*.15);k.cone(i,l,.32*s,.36*s,y+.3*s,j,7,bare);k.cone(i,l,.36*s,.1*s,j,j+.4*s,7,bare)}})
  }
  /** An Ionic column on its base. */
  const ionic=([x,,z],y0,y1,r,turn,ink=PALE)=>loose(ink,PLAIN,()=>{const g=frame(x,z,turn);k.box(g,r*2.7,r*2.7,y0,y0+r*.4);k.cone(x,z,r*1.3,r*1.05,y0+r*.4,y0+r*.9,10,bare);k.cone(x,z,r,r*.86,y0+r*.9,y1-r*1.5,12,bare);k.cone(x,z,r*.9,r*1.15,y1-r*1.5,y1-r*.9,8,bare);k.box(g,r*2.2,r*2.9,y1-r*1.05,y1-r*.4);k.box(g,r*2.7,r*2.7,y1-r*.4,y1)})
  /** A Corinthian column with leaves in two rows. */
  const corinth=([x,,z],y0,y1,r,turn,ink=PALE)=>loose(ink,PLAIN,()=>{const g=frame(x,z,turn),c=y1-r*2.5;k.box(g,r*2.8,r*2.8,y0,y0+r*.4);k.cone(x,z,r*1.35,r*1.08,y0+r*.4,y0+r,12,bare);k.cone(x,z,r,r*.87,y0+r,c,14,bare);k.cone(x,z,r*.88,r*1.3,c,c+r*.95,8,bare);k.cone(x,z,r*.95,r*1.45,c+r*.75,c+r*1.8,8,bare);for(let i=0;i<4;i++){const a=(turn+45+i*90)/57.2958;k.beam([x+Math.sin(a)*r*.7,c+r*1.4,z-Math.cos(a)*r*.7],[x+Math.sin(a)*r*1.75,c+r*2.1,z-Math.cos(a)*r*1.75],r*.4)}k.box(g,r*2.8,r*2.8,y1-r*.35,y1)})
  const chimney=(u,v,l,w,y0,y1,ink=BRICKS)=>{k.using({ink,kind:BRICK},()=>k.solid(box(u-l/2,v-w/2,u+l/2,v+w/2),y0,y1-.4));loose(PALE,PLAIN,()=>k.solid(box(u-l/2-.12,v-w/2-.12,u+l/2+.12,v+w/2+.12),y1-.4,y1-.1));loose('#a55c3f',PLAIN,()=>{const n=Math.max(1,Math.round(Math.max(l,w)/.8));for(let i=0;i<n;i++){const q=(i+.5)/n-.5,[x,z]=l>w?P(u+q*l,v):P(u,v+q*w);k.cone(x,z,.18,.15,y1-.1,y1+.35,6)}})}
  /** A roof over a box of the plan with slopes on all sides; flat: how far in the top begins. */
  const cap=(a,b,c,d,list,ink=LEAD,kind=PLAIN)=>m.hood(box(a,b,c,d),list,{ink,seams:0,kind})
  /** A field of brick, or any other flat colour, just before a wall. */
  const field=(f,a,b,c,d,ink=BRICKS,kind=BRICK,o=.025)=>{if(b-a>.12)loose(ink,kind,()=>sheet(f,a,b,c,d,o))}
  const pediment=(f,a,b,y,h,o,ink=STONE)=>loose(ink,PLAIN,()=>{const c=(a+b)/2,p=(u,v,q=o)=>spot(f,u,q,v);k.tri(p(a,y,o-.5),p(b,y,o-.5),p(c,y+h,o-.5),[[0,0],[b-a,0],[(b-a)/2,h]]);k.beam(p(a-.35,y+.12,o-.2),p(c,y+h+.12,o-.2),1,.42);k.beam(p(c,y+h+.12,o-.2),p(b+.35,y+.12,o-.2),1,.42)})
  /** Rows of a word in capitals, made of strokes, on a face. */
  const GLYPH={A:[[0,0,.5,1],[.5,1,1,0],[.2,.35,.8,.35]],T:[[.5,0,.5,1],[0,1,1,1]],O:[[.25,0,0,.3],[0,.3,0,.7],[0,.7,.25,1],[.25,1,.75,1],[.75,1,1,.7],[1,.7,1,.3],[1,.3,.75,0],[.75,0,.25,0]],U:[[0,1,0,.2],[0,.2,.3,0],[.3,0,.7,0],[.7,0,1,.2],[1,.2,1,1]],E:[[0,0,0,1],[0,0,.8,0],[0,.5,.6,.5],[0,1,.8,1]],S:[[0,.15,.5,0],[.5,0,.9,.25],[.9,.25,.1,.72],[.1,.72,.5,1],[.5,1,.9,.88]],L:[[0,0,0,1],[0,0,.75,0]],G:[[.95,.85,.5,1],[.5,1,.05,.7],[.05,.7,.05,.3],[.05,.3,.5,0],[.5,0,.95,.15],[.95,.15,.95,.45],[.95,.45,.55,.45]],I:[[.5,0,.5,1]],R:[[0,0,0,1],[0,1,.7,.95],[.7,.95,.75,.6],[.75,.6,0,.5],[.35,.5,.85,0]],D:[[0,0,0,1],[0,1,.6,.95],[.6,.95,.9,.5],[.9,.5,.6,.05],[.6,.05,0,0]],F:[[0,0,0,1],[0,.5,.6,.5],[0,1,.8,1]],N:[[0,0,0,1],[0,1,.9,0],[.9,0,.9,1]],C:[[.9,.85,.5,1],[.5,1,.05,.7],[.05,.7,.05,.3],[.05,.3,.5,0],[.5,0,.9,.15]]}
  const words=(f,text,a,b,y,h,o)=>loose('#33312c',PLAIN,()=>{const e=(b-a)/text.length,w=e*.72,q=.055;[...text].forEach((c,i)=>{for(const [x0,y0,x1,y1] of GLYPH[c]||[]){const A=[a+(i+.14)*e+x0*w,y+y0*h],B=[a+(i+.14)*e+x1*w,y+y1*h],l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[-(B[1]-A[1])/l*q,(B[0]-A[0])/l*q],p=(s,t)=>spot(f,s[0]+n[0]*t,o,s[1]+n[1]*t);k.quad(p(A,-1),p(B,-1),p(B,1),p(A,1))}})})
  /** Quads that follow the ground along a line: a clipped hedge or a border. */
  function hedge(path,w,h,{ink=HEDGE,kind=LEAVES,close=false,piece=9,lift=0,at=ground}={}){
    const pts=close?[...path,path[0]]:path
    loose(ink,kind,()=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const n=Math.ceil(l/piece),d=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2]
      for(let j=0;j<n;j++){const q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],s=q(j/n),e=q((j+1)/n),r=(c,g,y)=>{const [x,z]=P(c[0]-d[1]*g,c[1]+d[0]*g);return [x,at(x,z)+y+lift,z]}
        k.quad(r(s,-1,h),r(s,1,h),r(e,1,h),r(e,-1,h));k.quad(r(s,1,-.3),r(e,1,-.3),r(e,1,h),r(s,1,h));k.quad(r(e,-1,-.3),r(s,-1,-.3),r(s,-1,h),r(e,-1,h))
        if(!j&&!i&&!close)k.quad(r(s,-1,-.3),r(s,1,-.3),r(s,1,h),r(s,-1,h));if(!close&&i===pts.length-2&&j===n-1)k.quad(r(e,1,-.3),r(e,-1,-.3),r(e,-1,h),r(e,1,h))}}})
  }
  const yew=(u,v,h=2.2,r=.8,at=ground)=>{const [x,z]=P(u,v),y=at(x,z);loose(HEDGE,LEAVES,()=>{k.cone(x,z,r*.85,r,y-.2,y+h*.25,7,bare);k.cone(x,z,r,.06,y+h*.25,y+h,7,bare)})}
  const slab=(ring,y0,y1,ink=PALE,kind=ASHLAR)=>k.using({ink,kind,loose:true},()=>k.solid(ring,y0,y1,{under:false}))

  /**
   * The garden style: rusticated arches, tall arches between Ionic pilasters, an attic. to: [ground, main, attic] openings of the wall.
   * w: windows, p: pilasters, g: groups of columns, each {c: middle, half, cols, wins, niches}; sill: the lowest windows stand on a sill.
   */
  function grand(f,to,{w=[],p=[],g=[],n=[],sill=false,trophies=[],vases=[],blind=false}){
    const [down,main,high]=to,x=f.pos,turn=f.turn+90,upper=[...w,...g.flatMap(q=>q.wins)]
    for(const c of w){const u=x(c);down.push(sill?win(f,u,1,1.75,3.55,{round:true,deep:.6}):win(f,u,.05,1.75,4.5,{round:true,deep:.6}));if(sill)rail(f,u-.88,u+.88,.35,{h:.62,step:.36,pier:0,out:-.1,ink:PALE});loose(PALE,PLAIN,()=>block(f,u-.2,u+.2,4.5,5.35,.26))}
    // Joints of the rusticated ground floor.
    loose(JOINT,PLAIN,()=>{const at=w.map(x).sort((a,b)=>a-b);for(let y=.4;y<5.7;y+=.6){let a=0;for(const u of at){if(y<4.6){const r=y<3.7?.95:.5;if(u-r>a)sheet(f,a,u-r,y,y+.07,.015);a=u+r}}if(f.long>a)sheet(f,a,f.long,y,y+.07,.015)}})
    for(const c of upper){const u=x(c);main.push(win(f,u,COL,1.8,5.2,{round:true,up:6}));high.push(win(f,u,15.65,1.2,1.75,{up:3}))
      loose(PALE,PLAIN,()=>{arch(f,u,11.25,11.25,.92,.2,.1,6);block(f,u-.2,u+.2,12.05,12.7,.3);for(const s of [-1,1]){k.beam(spot(f,u+s*.2,.12,12.55),spot(f,u+s*.95,.12,12.3),.34,.2);k.beam(spot(f,u+s*.95,.12,12.35),spot(f,u+s*1.12,.1,11.7),.26,.16)}block(f,u-.8,u+.8,17.45,17.62,.1);block(f,u-.8,u+.8,15.4,15.58,.12)})
      rail(f,u-.95,u+.95,FIRST+.14,{h:.76,step:.36,pier:0,out:.06,ink:PALE})}
    for(const c of p){const u=x(c);loose(PALE,PLAIN,()=>{block(f,u-.42,u+.42,FIRST+.12,COL,.2);block(f,u-.4,u+.4,COL,COL+.22,.2);block(f,u-.31,u+.31,COL+.2,BEAM-.55,.13);block(f,u-.45,u+.45,BEAM-.6,BEAM-.2,.24,-.1,.17);block(f,u-.4,u+.4,BEAM-.2,BEAM,.24);block(f,u-.3,u+.3,ATTIC+.55,TOP-.75,.1)})}
    for(const c of n){const u=x(c),q=spot(f,u,.32,7.75);main.push([f.at(u),7.1,'round',1.5,3.6,.6,'stone']);figure(spot(f,u,-.2,0)[0],7.3,spot(f,u,-.2,0)[2],2.5,turn,PALE);loose(PALE,PLAIN,()=>{arch(f,u,8.9,9.95,.78,.18,.09,6);block(f,u-.7,u+.7,11.4,12.3,.12);block(f,u-.85,u+.85,15.1,17.4,.08)});void q}
    for(const q of g){
      const a=x(q.c)-q.half,b=x(q.c)+q.half,O=1.45,h=f.part(a,b,O),v=c=>x(c)-a,open=q.wins.map(c=>win(h,v(c),sill?1:.05,2,sill?3.7:4.7,{round:true,deep:1.1}))
      k.using({kind:ASHLAR},()=>k.solid([h.at(0),h.at(h.long),h.at(h.long,-O-.3),h.at(0,-O-.3)],q.foot??-3,FIRST,{openings:[...open,...(q.low||[])]}))
      if(sill)for(const c of q.wins)rail(h,v(c)-1,v(c)+1,.35,{h:.62,step:.36,pier:0,out:-.2,ink:PALE})
      loose(PALE,PLAIN,()=>{for(const c of q.wins)block(h,v(c)-.24,v(c)+.24,4.65,5.5,.28);for(const [y,e,o] of [[FIRST-.15,.2,.14],[FIRST+.03,.12,.26]])block(h,-o,h.long+o,y,y+e,o,-O)
        for(const [y,e,o] of [[BEAM,.42,.02],[BEAM+.42,.45,-.02],[BEAM+.87,.16,.2],[BEAM+1.03,.2,.5],[BEAM+1.23,.24,.62]])block(h,-o,h.long+o,y,y+e,o,-O)})
      loose(JOINT,PLAIN,()=>{const at=q.wins.map(v).sort((i,j)=>i-j);for(let y=(q.foot??0)+.4;y<5.7;y+=.6){let i=0;for(const u of at)if(y<4.9){if(u-1.1>i)sheet(h,i,u-1.1,y,y+.07,.015);i=u+1.1}sheet(h,i,h.long,y,y+.07,.015)}})
      const cs=q.cols.map(v).sort((i,j)=>i-j)
      for(const u of cs){loose(PALE,PLAIN,()=>block(h,u-.5,u+.5,FIRST+.12,COL,.02,-1));ionic(spot(h,u,-.48,0),COL,BEAM,.4,f.turn)}
      cs.forEach((u,i)=>{const e=cs[i+1];if(e)e-u>2?rail(h,u+.5,e-.5,FIRST+.14,{h:.76,step:.36,pier:0,out:-.3,ink:PALE}):loose(PALE,PLAIN,()=>block(h,u+.4,e-.4,FIRST+.12,COL,-.08,-.9))})
      for(const [i,u] of cs.entries()){const [X,,Z]=spot(h,u,-.42,0);loose(PALE,PLAIN,()=>k.box(frame(X,Z,f.turn),.8,.8,ATTIC,ATTIC+.3));figure(X,ATTIC+.3,Z,2.15,turn+(i%2?14:-14),PALE,i%3===1)}
    }
    // Mouldings, cornices and balustrade. Openings must lie wholly in the wall, so nothing here cuts it.
    lines(f,[[FIRST-.15,.2,.14],[FIRST+.03,.12,.26],[BEAM,.4,.14],[BEAM+.87,.16,.26],[BEAM+1.03,.2,.5],[BEAM+1.23,.24,.62],[ATTIC+.1,.35,.12],[TOP-.55,.14,.12],[TOP-.3,.16,.3],[TOP-.14,.2,.46]],PALE,1)
    loose(PALE,PLAIN,()=>{const c=Math.round(f.long/1.5);for(let i=0;i<c;i++){const u=(i+.5)*f.long/c;block(f,u-.15,u+.15,BEAM+.78,BEAM+1.03,.42,-.05,.2)}})
    rail(f,.1,f.long-.1,TOP+.05,{h:1.05,every:3.7,out:-.15,pier:.7});if(blind)return
    for(const c of trophies)trophy(spot(f,x(c),-.2,TOP+1.1),1.15,f.turn+90)
    for(const c of vases)vase(spot(f,x(c),-.15,TOP+1.1),1.6)
  }
  const storeys=(ring,to,foot,holes=[])=>{const wall=(a,b,o,kind)=>k.using({kind},()=>k.solid(ring,a,b,{openings:o,under:false,holes,top:[LEAD,PLAIN]}));wall(foot,FIRST,to[0],ASHLAR);wall(FIRST-.02,ATTIC,to[1],PLASTER);wall(ATTIC-.02,TOP,to[2],PLASTER)}
  return {...m,spot,sheet,win,rail,lines,figure,vase,trophy,ionic,corinth,chimney,cap,field,pediment,words,hedge,yew,slab,grand,storeys,bare}
}
const span=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n),V0=3.4

/** The central body: the front with the Hall of Mirrors and the state apartments to both sides. */
function centre(k,t){
  const to=[[],[],[]],S=52.7,N=-46
  const ring=[[-36,N],[-36,S],[28,S],[28,S-.7],[43.5,S-.7],[43.5,S],[50.6,S],[50.6,40],[-20,40],[-20,-33.5],[50.6,-33.5],[50.6,N],[43.5,N],[43.5,N+.7],[28,N+.7],[28,N]].map(q=>P(...q))
  k.using(story(['Garden front with the Hall of Mirrors','Gartenfront mit dem Spiegelsaal'],['The 17 tall windows in the middle belong to the Hall of Mirrors, which Jules Hardouin-Mansart built from 1678 in place of an open terrace.','Die 17 hohen Fenster in der Mitte gehören zum Spiegelsaal, den Jules Hardouin-Mansart ab 1678 an der Stelle einer offenen Terrasse baute.']),()=>{
    const c=V0,out=[21.6,25,28.4,39.1,42.4,45.7],w=[9.9,13.2,16.5,...out].flatMap(d=>[c-d,c+d]),four=q=>[q-3.7,q-1.85,q+1.85,q+3.7]
    t.grand(F(-36,N,-36,S),to,{w,p:[8.2,11.55,14.85,17.9,19.9,23.3,26.7,30,40.75,44.05,47.3,48.8,37.3].flatMap(d=>[c-d,c+d]),n:[c-6.55,c+6.55],
      g:[{c,half:8.5,cols:[-8.05,-5,-1.67,1.67,5,8.05].map(d=>c+d),wins:[c-3.3,c,c+3.3],foot:-1.2},...[-33.7,33.7].map(d=>({c:c+d,half:4.2,cols:four(c+d),wins:[c+d],foot:-1.2}))],
      trophies:[8,18.6,31.4,36].flatMap(d=>[c-d,c+d]),vases:[-4,-.01,4,11.6,15.1,22.2,25.6,28.9,40,44].flatMap(d=>d>5?[c-d,c+d]:[c+d])})
    // The two sides are alike: three groups of columns, and niches between them.
    for(const s of [1,-1]){
      const v=s>0?S:N,f=(a,b,d=0)=>s>0?F(a,v-d,b,v-d):F(b,v+d,a,v+d),g=[-20.8,-4.2,12.4].map(u=>({c:u,half:4.15,cols:four(u),wins:[u],foot:-1.6}))
      t.grand(f(-36,28),to,{w:[-32.9,-29.4,-26.1,-15.5,-9.5,1.1,7.1,19.4,23.8],n:[-12.5,4.1],p:[-35.4,-34.7,-31.1,-27.7,-24.6,-17.1,-14,-11,-7.9,-.5,2.6,5.6,8.7,16.9,21.6,26,27.4],g,trophies:[-23.3,-18.3,-6.7,-1.7,9.9,14.9],vases:[-31.6,-28,-14.3,-10.6,2.3,5.9,18.6,22.5]})
      t.grand(f(28,43.5,.7),to,{w:[30.6,34.8,39],p:[28.6,32.7,36.9,41.1,42.9],vases:[31,35],trophies:[]})
      t.grand(f(43.5,50.6),to,{w:[47],p:[44.1,49.6],trophies:[45]})
    }
    for(const [u,v] of [[-35.4,-45.4],[-35.4,52.1]]){const [x,z]=P(u,v);t.trophy([x,TOP+1.1,z],1.5,22);t.figure(x,TOP+1.5,z,2.7,292,PALE,true)}
    t.storeys(ring,to,-2.2)
    t.cap(-35.2,-45.2,-20,51.9,[[0,TOP+.05],[6.8,20]]);t.cap(-28,-45.2,50.6,-33.5,[[0,TOP+.05],[5.8,20.2]]);t.cap(-28,40,50.6,51.9,[[0,TOP+.05],[5.8,20.3]],SLATES,SLATE)
    for(const u of [-23,-18,-15.5,-13,-10.5,-7])t.slab(box(u,41,u+1.1,44.6),19,20.3,'#8b9aa3',PLAIN)
    for(const [u,v] of [[-11,-43],[-.5,-43],[17.2,-41.5],[28.8,-41],[-20,-37],[42.8,-41.5]])t.chimney(u,v,1.1,2,19,22)
  })
  // The terrace of the garden front lies five steps above the ground.
  k.using({loose:true},()=>{for(let i=0;i<5;i++)t.slab(box(-58-i*.42,-45.5-i*.3,-35.9,53.5+i*.3),-2,-.15-i*.15,'#d3c8b2',ASHLAR);t.slab(box(-57.7,-45.2,-36.5,53.2),-1,-.11,GRAVEL,EARTH)
    for(let i=0;i<4;i++)for(const [a,b] of [[-34.5,-5.5],[12.3,41.3]])t.slab(box(-37.9-i*.4,V0+(a-V0)*1,-36,V0+(b-V0)*1),-.2,.02-.0-i*.04,'#d3c8b2')})
  for(const v of [-45.5,-15.4,22.2,52.3]){const [x,z]=P(-38.9,v);k.using({ink:PALE,loose:true},()=>k.box(frame(x,z,22),1.5,1.5,-.3,1.7));t.figure(x,1.7,z,2.2,292,'#4f6256',v>0)}
  for(const v of [-45,53]){const [x,z]=P(-59.5,v);t.vase([x,-.9,z],3.6)}
}
const EARTH=PLASTER

/** The two long wings to the north and south. */
function wings(k,t){
  // From the corner with the centre outwards: three or four windows, a group, eleven windows, a group, eleven windows, a group.
  const list=(at,dir,w,first,n)=>{
    const o={w:[],p:[],g:[],trophies:[],vases:[]},put=(a,b)=>at+dir*(a+b*w);let a=first
    for(let i=0;i<n;i++)o.w.push(at+dir*first*(i+.5)/n);for(let i=0;i<=n;i++)o.p.push(at+dir*(i===n?first-.5:i?first*i/n:.6));for(let i=1;i<n;i++)o.vases.push(at+dir*first*i/n)
    for(let j=0;j<3;j++){
      const c=put(a,2.6),cols=[-2.13,-.725,.725,2.13].flatMap(q=>[c+q*w-.72,c+q*w+.72]);o.g.push({c,half:2.58*w,cols,wins:[c-1.45*w,c,c+1.45*w]});for(const q of [-2.13,-.725,.725,2.13])o.trophies.push(c+q*w);a+=5.2*w
      if(j<2){for(let i=0;i<11;i++){o.w.push(put(a,i+.5));o.p.push(put(a,i||.12));if(i)o.vases.push(put(a,i))}o.p.push(put(a,10.88));a+=11*w}
    }
    return o
  }
  k.using(story(['North Wing','Nordflügel'],['Built by Jules Hardouin-Mansart from 1685 to 1689. The ground falls away along it, so that a basement comes to light.','Von Jules Hardouin-Mansart 1685 bis 1689 gebaut. Das Gelände fällt an ihm entlang ab, sodass ein Sockelgeschoss sichtbar wird.']),()=>{
    const to=[[],[],[]],o=list(-46,-1,3.79,12.1,3),W=50.3,E=68.2,f=F(W,-200.5,W,-46),low=[]
    o.g.forEach((g,i)=>{g.foot=[-4,-9,-10][i];if(i===2){const h=f.part(f.pos(g.c)-g.half,f.pos(g.c)+g.half,1.45);g.low=g.wins.map(c=>[h.at(f.pos(c)-f.pos(g.c)+g.half),-5.9,'round',2,3.6,.9,'pane'])}})
    t.grand(f,to,{...o,sill:true});for(const c of o.w)if(c<-72)low.push([f.at(f.pos(c)),-2,'rect',1.2,1.1,.5,'dark'])
    t.grand(F(71,-200.5,W,-200.5),to,{w:[54,58.2,62.4,66.6],p:[51,56.1,60.3,64.5,69.8],trophies:[54,60,66],sill:true});plain(t,F(E,-81,E,-170.5),to,span(-168.5,-83,20))
    const ring=[[W,-200.5],[W,-31],[E,-31],[E,-178],[71,-178],[71,-200.5]].map(q=>P(...q));k.using({kind:ASHLAR},()=>k.solid(ring,-10,-.2,{openings:low,under:false}));t.storeys(ring,to,-.25)
    t.cap(W+.7,-199.8,E-.5,-31.5,[[0,TOP+.05],[2,19.6],[8.4,19.9]]);for(let v=-190;v<-60;v+=11)t.slab(box(W+1.2,v,E-.8,v+.35),19,20.2,'#8d969f',PLAIN)
  })
  k.using(story(['South Wing','Südflügel'],['Built by Jules Hardouin-Mansart from 1678 to 1682, the first of the two long wings.','Von Jules Hardouin-Mansart 1678 bis 1682 gebaut, der erste der beiden langen Flügel.']),()=>{
    const to=[[],[],[]],W=50.5,E=73,o=list(52.7,1,3.94,13.3,3),f=F(W,52.7,W,214.4);for(const g of o.g)g.foot=-2.5
    t.grand(f,to,o);t.grand(F(W,214.4,E,214.4),to,{w:[54,58.2,62.4,66.6,70.8].map(u=>u-.7),p:[51.1,55.4,59.6,63.8,68,72.3],trophies:[53,61,70],vases:[57,65]})
    plain(t,F(62.6,66.5,62.6,47),to,[50,54,58,62]);plain(t,F(E,214.4,E,91),to,span(196,91,25));plain(t,F(E,66.5,62.6,66.5),to,[])
    const ring=[[W,40],[W,214.4],[E,214.4],[E,66.5],[62.6,66.5],[62.6,40]].map(q=>P(...q));t.storeys(ring,to,-9)
    t.cap(W+.7,80,E-.5,213.8,[[0,TOP+.05],[2,19.7],[8,21.1]]);t.cap(W+.7,66.8,E-.4,79.6,[[0,TOP+.05],[2.2,20.4]]);t.cap(W+.5,41,62.2,66.5,[[0,TOP+.05],[2.5,20]])
    for(const [a,b,c,d,y] of [[56,85,62,131,21.1],[56,136,62,144,21.1],[56,149,62,195,21.1],[54.5,69.5,71,77.5,20.5],[54.2,49,59.5,63.5,20.1]])t.slab(box(a,b,c,d),y-1,y+.25,'#a9bcbc',PLAIN)
    for(let i=0;i<18;i++)t.slab(box(67.3,92+i*5.75,71.3,95.4+i*5.75),19,20.6,'#a9bcbc',PLAIN)
  })
}
/** A plain front behind, three rows of windows. */
function plain(t,f,to,w,h=[1,7.2,15.4]){
  for(const c of w){const u=f.pos(c);to[0].push(t.win(f,u,h[0],1.5,3,{ink:WHITE,up:3}));to[1].push(t.win(f,u,h[1],1.5,3.4,{ink:WHITE,up:4}));if(h[2])to[2].push(t.win(f,u,h[2],1.2,1.6,{ink:WHITE,up:2}))}
  t.lines(f,[[FIRST-.1,.25,.14],[ATTIC-.2,.3,.3],[TOP-.25,.3,.35]])
}

/** The old castle around the Marble Court, of brick and stone. */
function marble(k,t){
  const {loose,block,win,spot,sheet,rail,vase,figure,field,lines}=t,Y=.95,EAVE=10.9,m=v=>2*V0-v,open=[]
  const line=[[41.4,-18],[35.5,-18],[35.5,-15.6],[21.5,-15.6],[21.5,-18],[17.2,-18],[17.2,-8.5],[-14.2,-8.5],[-14.2,-1.6],[-12.7,-1.6]],front=[...line,...line.map(([u,v])=>[u,m(v)]).reverse()]
  const raw=[[-20,-33.5],[41.4,-33.5],...front,[41.4,40],[-20,40]],ring=raw.map(q=>P(...q)),holes=[[-18.5,-31,-5.5,-20],[3,-28.5,12,-23.3],[-18.5,28,-6.5,37],[3.5,28,11.5,38.5]].map(b=>box(...b))
  /** A bust on a carved bracket in its niche. */
  const bust=(f,u,y)=>{loose(PALE,PLAIN,()=>{sheet(f,u-.36,u+.36,y-1.3,y+.75,.04)});loose(AGED,PLAIN,()=>{k.beam(spot(f,u,.06,y-1.05),spot(f,u,.2,y-.36),.2,.16);block(f,u-.2,u+.2,y-.36,y-.26,.4)});loose('#f0ebdf',PLAIN,()=>{const [x,z]=f.at(u,.2);k.cone(x,z,.09,.1,y-.26,y-.12,6,t.bare);k.box(frame(x,z,f.turn),.5,.26,y-.12,y+.2);k.cone(x,z,.24,.09,y+.2,y+.32,7,t.bare);k.cone(x,z,.11,.16,y+.3,y+.46,7,t.bare);k.cone(x,z,.16,.13,y+.46,y+.62,7,t.bare);k.cone(x,z,.13,.03,y+.62,y+.72,7,t.bare)})}
  /** An iron guard with a gilded shield before a window. */
  const guard=(f,u,w,y,o=.2)=>{loose('#2f2f2e',IRON,()=>{for(const b of [.06,.82])k.beam(spot(f,u-w/2,o,y+b),spot(f,u+w/2,o,y+b),.05,.05);const n=Math.round(w/.17);for(let i=0;i<=n;i++){const a=u-w/2+w*i/n;sheet(f,a-.02,a+.02,y+.06,y+.82,o)}});loose(GOLD,PLAIN,()=>{sheet(f,u-.2,u+.2,y+.15,y+.7,o+.03);for(const s of [-1,1])sheet(f,u+s*.42-.12,u+s*.42+.12,y+.22,y+.42,o+.03)})}
  /** One front in brick and stone. w: windows, p: pilasters, arched: gates with round tops below. */
  function court(f,{w=[],p=[],gates=[],busts=true,bay=w,first='rect',vases=[]}){
    const L=f.long,x=f.pos,up=[...w,...gates].sort((a,b)=>x(a)-x(b))
    for(const c of w){const u=x(c);open.push(win(f,u,Y+.15,1.45,3.75,{up:5}));loose(PALE,PLAIN,()=>{block(f,u-.24,u+.24,4.85,5.55,.16,-.1,.08);for(const s of [-1,1])block(f,u+s*.86-.13,u+s*.86+.13,Y,5,.05)})}
    for(const c of gates){const u=x(c);open.push([f.at(u),.35,'round',2.5,4.55,.6,'dark']);loose(PALE,PLAIN,()=>{t.arch(f,u,.3,3.65,1.27,.3,.1,8)});loose('#3a342a',IRON,()=>{for(let i=0;i<7;i++){const a=u-1.1+i*.367;sheet(f,a-.03,a+.03,.35,3.6,-.3)}});loose(GOLD,PLAIN,()=>{sheet(f,u-1.25,u+1.25,3.55,3.68,-.28);for(let i=0;i<6;i++){const a=i*Math.PI/6+.26;k.beam(spot(f,u+Math.cos(a)*.4,-.28,3.75+Math.sin(a)*.4),spot(f,u+Math.cos(a)*1.1,-.28,3.75+Math.sin(a)*1.1),.06)}for(const s of [-.6,.6])sheet(f,u+s-.25,u+s+.25,1.3,2.6,-.28)})}
    for(const c of up){const u=x(c),r=first==='round';open.push(win(f,u,6.35,r?1.6:1.45,r?3.7:3.35,{round:r,up:5,ink:r?WHITE:FRAME}));loose(PALE,PLAIN,()=>{if(r)t.arch(f,u,8.5,9.25,.82,.25,.09,7);block(f,u-.22,u+.22,r?10:9.75,10.35,.18,-.1,.08);if(!r)for(const s of [-1,1])block(f,u+s*.86-.13,u+s*.86+.13,6.3,9.8,.05)});if(!r)guard(f,u,1.5,6.3)}
    // Brick between the windows and pilasters, with a bust in the middle of each field.
    const stops=(list,r)=>[[0,-.28],...list.map(c=>[x(c),r]),...p.map(c=>[x(c),.5]),[L,-.28]].sort((a,b)=>a[0]-b[0])
    for(const [list,y0,y1,by,r] of [[gates.length?[]:w,1.75,5.35,3.7,1.02],[up,7.05,9.75,8.8,first==='round'?1.12:1.02]]){if(gates.length&&y0<2){continue}
      const s=stops(list,r);for(let i=0;i<s.length-1;i++){const a=s[i][0]+Math.abs(s[i][1]),b=s[i+1][0]-Math.abs(s[i+1][1]);if(b-a<.3)continue;field(f,a,b,y0,y1);if(b-a>.9&&busts)bust(f,(a+b)/2,by);if(y0>5&&b-a>.6)field(f,a+.12,b-.12,6.42,6.82);if(y0<5&&b-a>.6)field(f,a+.12,b-.12,5.5,5.75)}}
    loose(PALE,PLAIN,()=>{for(const c of p){const u=x(c);block(f,u-.42,u+.42,Y-.6,9.55,.16);block(f,u-.52,u+.52,Y-.6,1.7,.24);block(f,u-.52,u+.52,9.55,9.85,.28,-.1,.16);block(f,u-.42,u+.42,9.85,10.4,.18)}const n=Math.round(L/1.5);for(let i=0;i<n;i++){const u=(i+.5)*L/n;block(f,u-.2,u+.2,9.95,10.35,.12)}})
    lines(f,[[1.2,.2,.1],[5.95,.18,.1],[6.85,.1,.08],[EAVE-.55,.16,.12],[EAVE-.34,.14,.3],[EAVE-.2,.2,.5]],PALE,0);rail(f,0,L,EAVE,{h:.95,every:3.4,out:-.1,ink:PALE,pier:.65,fine:true});for(const c of vases)vase(spot(f,x(c),-.1,EAVE+.97),1.35);void bay
  }
  const slope=[.9,3.6],HIGH=16.4
  /** A gilded dormer before the slate. */
  const dormer=(f,c)=>{const u=f.pos(c),g=f.part(u-.95,u+.95,-1.25),q=g.at,y=11.85;k.using({ink:LEAD,kind:PLAIN},()=>k.solid([q(0,-.02),q(1.9,-.02),q(1.9,-2.4),q(0,-2.4)],y-.8,y+2.35,{under:false}))
    loose('#3a444c',GLASS,()=>sheet(g,.42,1.48,y+.15,y+2,.01));loose(FRAME,PLAIN,()=>{sheet(g,.92,.98,y+.15,y+2,.03);for(const b of [.6,1.1,1.6])sheet(g,.42,1.48,y+b,y+b+.05,.03)})
    loose(GOLD,PLAIN,()=>{block(g,0,.4,y-.1,y+2.1,.12,-.3);block(g,1.5,1.9,y-.1,y+2.1,.12,-.3);block(g,-.15,2.05,y-.25,y,.25,-.3);for(let i=0;i<5;i++){const p=j=>{const a=Math.PI*(1-j/5);return spot(g,.95+Math.cos(a)*1.15,-.1,y+2.1+Math.sin(a)*.55)};k.beam(p(i),p(i+1),.6,.2)}for(const s of [-1,1])k.beam(spot(g,.95+s*1.05,.05,y+.9),spot(g,.95+s*1.35,.05,y-.1),.2,.3);const [X,Z]=q(.95,-.05);k.cone(X,Z,.2,.32,y+2.55,y+2.8,7,t.bare);k.cone(X,Z,.32,.08,y+2.8,y+3.05,7,t.bare)})
    t.cap;k.using({ink:LEAD,kind:PLAIN,loose:true},()=>k.solid([q(.1,-.3),q(1.8,-.3),q(1.8,-2.6),q(.1,-2.6)],y+2.35,y+2.5,{under:false}))}
  /** The round windows above the middle of the court. */
  const eye=(f,c)=>{const u=f.pos(c),g=f.part(u-1,u+1,-1.55),y=13.6,p=(i,r,o,e=1.18)=>spot(g,1+Math.cos(i*Math.PI/6)*r,o,y+Math.sin(i*Math.PI/6)*r*e);k.using({ink:LEAD,kind:PLAIN},()=>k.solid([g.at(.2,-.02),g.at(1.8,-.02),g.at(1.8,-2),g.at(.2,-2)],y-1.1,y+1,{under:false}));loose('#3a444c',GLASS,()=>k.polygon(Array.from({length:12},(_,i)=>p(i,.62,.02))));loose(GOLD,PLAIN,()=>{for(let i=0;i<12;i++){k.quad(p(i,.6,.06),p(i,.85,.2),p(i+1,.85,.2),p(i+1,.6,.06));k.quad(p(i,.85,.2),p(i,1.02,-.1),p(i+1,1.02,-.1),p(i+1,.85,.2))}k.beam(spot(g,.1,.05,y-1.25),spot(g,1.9,.05,y-1.25),.2,.3);const [X,Z]=g.at(1,.1);k.cone(X,Z,.08,.3,y-1.8,y-1.3,6);k.cone(X,Z,.3,.08,y+1.05,y+1.55,6);for(const s of [-1,1])k.beam(spot(g,1+s*.75,.05,y-.7),spot(g,1+s*1,.05,y-1.2),.2,.35)});loose(FRAME,PLAIN,()=>sheet(g,.96,1.04,y-.7,y+.7,.04))}
  k.using(story(['Marble Court','Marmorhof'],['The small palace of Louis XIII in brick, stone and slate, built by Philibert Le Roy from 1631. Louis XIV kept it as the heart of his own, much larger one.','Das kleine Schloss Ludwigs XIII. aus Backstein, Haustein und Schiefer, ab 1631 von Philibert Le Roy gebaut. Ludwig XIV. behielt es als Herz seines eigenen, viel größeren Schlosses.']),()=>{
    for(const s of [1,-1]){
      // One half is drawn, the other mirrored on the axis of the court.
      const v=q=>s>0?q:m(q),f=(a,b,c,d)=>s>0?F(a,v(b),c,v(d)):F(c,v(d),a,v(b))
      const side=f(-14.2,-8.5,17.2,-8.5),five=[-10,-6.55,-3.1,.4,3.85]
      court(side,{w:[...five,12.2],p:[8.1,9.2,16.7],vases:[-8.3,-4.8,-1.3,2.1,14.6,10.4]});for(const c of [...five,12.2])dormer(side,c)
      const end=f(17.2,-8.5,17.2,-18),mid=v(-13.2);court(end,{w:[mid],p:[v(-9)],vases:[v(-11)]});dormer(end,mid)
      const b0=f(17.2,-18,21.5,-18),b2=f(35.5,-18,41.4,-18),b1=f(21.5,-15.6,35.5,-15.6);court(b0,{w:[19.6],vases:[]});court(b2,{w:[38.3],p:[40.9],vases:[36.6]});dormer(b0,19.7);dormer(b2,38.3)
      court(b1,{gates:[24.7,28.5,32.3],p:[22,35],vases:[26.6,30.4]});for(const c of [24.7,28.5,32.3])dormer(b1,c)
      for(const [a,q] of [[21.5,-15.6],[35.5,-15.6]]){const g=a<30?f(a,-18,a,q):f(a,q,a,-18);lines(g,[[5.95,.18,.1],[EAVE-.34,.14,.3],[EAVE-.2,.2,.5]]);rail(g,0,g.long,EAVE,{ink:PALE,every:9})}
      const e2=f(41.4,-18,41.4,-31);court(e2,{w:[v(-22),v(-26)],p:[v(-18.6)],vases:[v(-24)]});dormer(e2,v(-22))
      // The porch with a balcony on red marble before the end of each arm.
      for(const c of [-11,-12.1,-14.3,-15.4]){const q=P(18.9,v(c));loose('#a8685a',PLAIN,()=>{k.cone(q[0],q[1],.24,.2,.75,5.15,10,t.bare)});loose(PALE,PLAIN,()=>{k.box(frame(...q,22),.66,.66,.1,.75);k.cone(q[0],q[1],.22,.34,5.15,5.4,8);k.box(frame(...q,22),.62,.62,5.4,5.5)})}
      k.using({ink:PALE,loose:true},()=>k.solid(box(17.2,v(-10.4),19.4,v(-16)),5.5,6.2));guard(f(19.3,-10.4,19.3,-16),2.8,5.6,6.2,0)
      // Groups and figures on the balustrade.
      const q=(a,b)=>P(a,v(b));for(const [a,b,h,turn] of [[16.8,-8.9,2.2,s*0+90],[8.7,-8.8,2,s>0?200:20],[-13.6,-9,1.9,140],[21.9,-16,2,200],[35.1,-16,2,200],[41,-18.4,2,160],[17,-17.4,2,110]]){const [x,z]=q(a,b);k.using({ink:PALE,loose:true},()=>k.box(frame(x,z,22),1.4,1,EAVE+.9,EAVE+1.35));figure(x,EAVE+1.2,z,h,turn+22,PALE,a>30);if(a<10){const [i,j]=q(a+.7,b);figure(i,EAVE+1.2,j,h*.9,turn,PALE)}}
      const w=f(-14.2,-1.6,-14.2,-8.5),z=[v(-3.2),v(-6)];court(w,{w:z,vases:[v(-4.6)]});for(const c of [-2.7,-5.4])eye(w,v(c));eye(w,v(-7.9))
    }
    /* The middle with the clock. */
    const f=F(-12.7,m(-1.6),-12.7,-1.6),c=5,U=[2,5,8];court(f,{w:U.map(u=>V0+5-u),p:[V0+4.45,V0-4.45],first:'round'})
    const g=f.part(0,f.long,0),at=(u,o,y)=>spot(f,u,o,y),T=14.5
    k.using({ink:STONE,kind:PLASTER},()=>k.solid(box(-19,-1.6,-12.75,m(-1.6)),EAVE-.02,T,{openings:U.map(u=>win(g,u,12.05,1.65,1.85,{up:4}))}))
    for(const u of U)rail(g,u-.82,u+.82,EAVE+.1,{h:.95,pier:0,step:.3,ink:PALE,fine:true})
    for(const u of [.95,3.5,6.5,9.05]){field(g,u-.42,u+.42,11.5,13.4);field(g,u-.42,u+.42,13.6,14);loose(PALE,PLAIN,()=>{block(g,u-.22,u+.22,11.75,13.1,.09);k.polygon(Array.from({length:9},(_,i)=>spot(g,u+Math.cos(i*Math.PI/8)*.22,.09,13.1+Math.sin(i*Math.PI/8)*.22)))})}
    loose(PALE,PLAIN,()=>{for(const u of [.28,9.72])block(g,u-.28,u+.28,EAVE,T-.4,.15)});lines(g,[[EAVE-.05,.2,.55],[T-.45,.15,.15],[T-.3,.14,.32],[T-.16,.2,.5]],PALE,1);for(const e of [F(-12.75,-1.6,-19,-1.6),F(-19,m(-1.6),-12.75,m(-1.6))])lines(e,[[T-.45,.15,.15],[T-.3,.14,.32],[T-.16,.2,.5]])
    const disc=(r,ink,o,kind=PLAIN)=>loose(ink,kind,()=>k.polygon(Array.from({length:22},(_,i)=>at(c+Math.cos(i/22*6.2832)*r,o,T+1.45+Math.sin(i/22*6.2832)*r)))),ring2=(r0,r1,ink,o)=>loose(ink,PLAIN,()=>{for(let i=0;i<20;i++){const p=(j,r)=>at(c+Math.cos(j/20*6.2832)*r,o,T+1.45+Math.sin(j/20*6.2832)*r);k.quad(p(i,r0),p(i,r1),p(i+1,r1),p(i+1,r0))}})
    loose(AGED,PLAIN,()=>{block(g,c-1.15,c+1.15,T,T+2.2,.1,-.9);block(g,c-4.6,c+4.6,T,T+.35,.05,-.8);for(const s of [-1,1]){k.beam(at(c+s*.9,-.2,T+1.6),at(c+s*1.55,-.2,T+2.75),.12,.7);k.beam(at(c+s*.5,-.2,T+2.3),at(c+s*.95,-.2,T+3),.12,.5)}const [x,,z]=at(c,-.2,0);k.cone(x,z,.45,.38,T+2.5,T+2.95,8);k.cone(x,z,.4,.08,T+2.95,T+3.4,8)})
    disc(1.2,GOLD,.14);disc(.98,'#2f5f9e',.17);ring2(1,1.2,'#e4bb4a',.2);loose(GOLD,PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832,p=(r,e)=>at(c+Math.cos(a+e)*r,.21,T+1.45+Math.sin(a+e)*r);k.quad(p(.72,-.04),p(.9,-.04),p(.9,.04),p(.72,.04));k.tri(p(.16,-.6),p(.44,0),p(.16,.6),[[0,0],[1,0],[0,1]])}});disc(.17,GOLD,.22)
    // Hercules to the left and Mars to the right of the clock, seated among arms and beasts.
    for(const s of [-1,1])loose(AGED,PLAIN,()=>{const q=(a,b,o=.1)=>at(c+s*a,o,T+b);k.beam(q(1.55,.45),q(1.95,1.25),.55,.6);const [x,y,z]=q(1.9,1.5);k.cone(x,z,.3,.34,y-.3,y+.3,8);k.cone(x,z,.16,.22,y+.35,y+.55,8);k.cone(x,z,.22,.1,y+.55,y+.8,8);k.beam(q(1.7,.75,.2),q(1.3,.5,.45),.28);k.beam(q(1.3,.5,.45),q(1.35,.05,.45),.22);k.beam(q(1.95,.7,.2),q(2.3,.15,.4),.26);k.beam(q(2.1,1.65),q(2.55,1.15),.18);k.beam(q(1.65,1.6),q(1.4,1.05,.25),.18);k.beam(q(2.2,.4),q(3.3,.55),.6,.55);{const [i,j,l]=q(2.75,.62);k.cone(i,l,.5,.42,T,j,8);k.cone(i,l,.42,.12,j,j+.32,8);const [a,b,d]=q(3.45,.75);k.cone(a,d,.36,.36,T+.2,b,7);k.cone(a,d,.36,.1,b,b+.3,7)}k.beam(q(2.35,1.2),q(2.45,.2),.1);k.beam(q(3.2,.6),q(3.75,.8),.45,.45);k.beam(q(3.7,.4),q(4.2,.3),.4,.35);const [X,Y,Z]=q(4.5,.35);k.box(frame(X,Z,112),.5,.6,T,Y+.2);k.cone(X,Z,.2,.45,Y+.2,Y+.8,8);k.cone(X,Z,.45,.15,Y+.8,Y+1.45,8)})
    // The balcony before the bedroom, on eight columns of marble.
    k.using({ink:PALE,loose:true},()=>k.solid(box(-12.9,V0-4.1,-10.7,V0+4.1),5.5,6.25));for(const d of [-3.7,-3.05,-1.75,-1.2,1.2,1.75,3.05,3.7]){const [x,z]=P(-11.15,V0+d);loose('#a8685a',PLAIN,()=>k.cone(x,z,.21,.18,1.4,5.05,10,t.bare));loose(PALE,PLAIN,()=>{k.box(frame(x,z,22),.5,.5,Y,1.4);k.cone(x,z,.2,.3,5.05,5.35,8);k.box(frame(x,z,22),.55,.55,5.35,5.5)})}
    for(const d of [-2.75,0,2.75])guard(F(-10.8,V0+4.1,-10.8,V0-4.1),4.1+d,2.7,6.25,0)
  })
  /* Walls, the steep slate roofs with their gilded edges, and the blocks behind. */
  k.using({kind:PLASTER},()=>k.solid(ring,-1,EAVE,{openings:open,holes,under:false,top:[LEAD,PLAIN]}))
  const inner=d=>grow(ring,(i)=>i>1&&i<ring.length-2?-d:0),low=inner(slope[0]),high=inner(slope[1])
  k.using({ink:'#d5cdbb',kind:PLASTER},()=>k.solid(high,EAVE-.02,HIGH,{holes,under:false,top:[LEAD,PLAIN]}))
  for(let i=2;i<ring.length-3;i++){
    const j=i+1,a=low[i],b=low[j],c=high[j],d=high[i],p=([x,z],y)=>[x,y,z];if(i===10||i===12)continue
    if(i!==11)k.using({ink:SLATES,kind:SLATE},()=>k.quad(p(b,EAVE),p(a,EAVE),p(d,HIGH),p(c,HIGH)))
    const f=face(c,d);if(f.long<.6)continue
    const g=f.n[0]*(a[0]-d[0])+f.n[1]*(a[1]-d[1])>0?f:face(d,c)
    loose(GOLD,PLAIN,()=>{block(g,-.1,g.long+.1,HIGH-.16,HIGH+.1,.22,-.2);const n=Math.max(1,Math.round(g.long/1.15));for(let q=0;q<n;q++){const u=(q+.5)*g.long/n,h=q%2?.5:.26;k.tri(spot(g,u-.24,.3,HIGH-.25),spot(g,u,.52,HIGH-.25-h),spot(g,u+.24,.3,HIGH-.25),[[0,0],[0,1],[1,0]])}})
  }
  // The crest on the ridge behind the clock.
  loose(GOLD,PLAIN,()=>{const f=F(-19.6,m(-8.5),-19.6,-8.5),y=17.9;k.quad(spot(f,0,0,y),spot(f,f.long,0,y),spot(f,f.long,-.5,y),spot(f,0,-.5,y));block(f,0,f.long,y-.45,y-.05,.3,-.4);const n=20;for(let i=0;i<n;i++){const a=i*f.long/n,b=a+f.long/n,c=(a+b)/2,q=i%4;t.arch(f,c,y+.3,y+.3,.28,.08,.04,6,0,360);k.beam(spot(f,a,0,y+.75),spot(f,c,0,y+.58),.1);k.beam(spot(f,c,0,y+.58),spot(f,b,0,y+.75),.1);if(q===0){block(f,a-.4,a+.4,y,y+.75,.15,-.2);const [x,z]=f.at(a);k.cone(x,z,.3,.38,y+.75,y+1.05,8);k.cone(x,z,.38,.08,y+1.05,y+1.4,8)}else if(q===2){const [x,z]=f.at(a);k.cone(x,z,.13,.17,y,y+.65,6);k.cone(x,z,.33,.2,y+.65,y+1.05,8)}}})
  k.using({ink:SLATES,kind:SLATE},()=>{const f=F(-19.6,m(-8.5),-19.6,-8.5);k.quad(spot(f,0,3,HIGH),spot(f,f.long,3,HIGH),spot(f,f.long,0,17.6),spot(f,0,0,17.6))})
  k.using({ink:'#d5cdbb',kind:PLASTER},()=>{k.solid(box(14,27.6,41.2,40.2),HIGH-2,TOP,{top:[LEAD,PLAIN],under:false})});t.cap(14.4,28,29,40,[[0,TOP+.05],[2.2,19.4]]);t.cap(29.4,28,41,40,[[0,TOP+.05],[2.2,19.8]],SLATES,SLATE);for(const [a,b,c,d] of [[20,31,25,36],[32,28.7,37,32]])t.slab(box(a,b,c,d),19,20.1,'#a9bcbc',PLAIN)
  for(const [u,v] of [[-1.5,-23],[1.8,-19.5],[1,-16],[16,-22.5],[21,-23],[23,-25.5],[32,-23],[7.5,-17.5],[11.5,-17.5],[-14,-17],[-1,20.5],[-1.5,24],[1,33.5],[-14.5,20.5]])t.chimney(u,v,1.9,.95,HIGH-.5,18.6)
  k.using({loose:true},()=>{
    // The floor of marble: diamonds within diamonds, joined by bars, on five steps above the Royal Court.
    for(let i=0;i<5;i++)t.slab(box(-14.4,-8.7,17.1+i*.42,15.5),-1,Y-i*.17,i?'#d9d5ca':'#e9e6dd',i?ASHLAR:PLAIN)
    const up=pts=>k.polygon([...pts].reverse().map(([u,v])=>{const [x,z]=P(u,v);return [x,Y+.03,z]})),T=.322,q=.7071
    loose('#4b4b4f',PLAIN,()=>{
      // A field of tiles turned by 45 degrees: squares of five and of three tiles in turn, and bars of three between them.
      const tile=(a,b,l,w)=>up([[-l,-w],[l,-w],[l,w],[-l,w]].map(([i,j])=>{const x=(a+i/2)*T,y=(b+j/2)*T;return [-.2+(x-y)*q,V0+(x+y)*q]})),ringed=(a,b,n)=>{const m=(n-1)/2;tile(a,b-m,n,1);tile(a,b+m,n,1);tile(a-m,b,1,n-2);tile(a+m,b,1,n-2)}
      for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)for(const [di,dj] of [[0,0],[4,4],[4,0],[0,4]]){const a=i*8+di,b=j*8+dj,u=-.2+(a-b)*T*q,v=(a+b)*T*q,r=di===dj&&!di?1.14:.6;if(u<-13.6+r||u>17-r||Math.abs(v)>11.75-r||u>5.2-r&&u<7.8+r)continue;di===dj?di?ringed(a,b,3):(ringed(a,b,5),tile(a,b,1,1)):di?tile(a,b,1,3):tile(a,b,3,1)}
      for(let j=0;j<27;j++)for(const u of [6,6.9])up([[u-.2,-7.6+j*.83],[u+.2,-7.6+j*.83],[u+.2,-7.2+j*.83],[u-.2,-7.2+j*.83]]);for(const u of [5.2,7.7])up([[u-.07,-7.9],[u+.07,-7.9],[u+.07,14.7],[u-.07,14.7]])
    })
  })
}

/** The Old Wing and the pavilion of Dufour on the south side of the Royal Court. */
function oldWing(k,t){
  const {win,lines,rail,loose,block,field,spot,vase}=t,open=[],EAVE=11.6
  k.using(story(['Old Wing and Dufour Pavilion','Alter Flügel und Pavillon Dufour'],['The Old Wing goes back to Louis Le Vau, 1662. Alexandre Dufour built the pavilion with columns between 1814 and 1829, to match the one by Gabriel. The words on both dedicate the palace to all the glories of France.','Der Alte Flügel geht auf Louis Le Vau zurück, 1662. Alexandre Dufour baute zwischen 1814 und 1829 den Pavillon mit Säulen, passend zu dem von Gabriel. Die Inschrift auf beiden widmet das Schloss allem Ruhm Frankreichs.']),()=>{
    const f=F(50,36.8,92,36.8).turn?F(92,36.8,50,36.8):null,b=F(50,47.2,92,47.2),w=span(51,91.4,11)
    for(const g of [f,b]){
      for(const c of w){const u=g.pos(c);open.push(win(g,u,-.6,1.9,4.1,{round:true,ink:WHITE,up:4}),win(g,u,5.3,1.45,3.1,{ink:g===f?FRAME:WHITE,up:4}));loose(PALE,PLAIN,()=>{block(g,u-.2,u+.2,3.45,4.2,.18);block(g,u-.95,u+.95,8.55,8.75,.18)})}
      const at=[0,...w.map(c=>g.pos(c)).sort((p,q)=>p-q),g.long];for(let i=0;i<at.length-1;i++){const a=at[i]+(i?1.05:.3),c=at[i+1]-(i<at.length-2?1.05:.3);field(g,a,c,5.4,8.6);if(c-a>1)loose(PALE,PLAIN,()=>t.sheet(g,(a+c)/2-.32,(a+c)/2+.32,5.8,8.2,.05))}
      lines(g,[[4.45,.22,.14],[4.9,.12,.1],[9.2,.14,.1],[EAVE-.45,.16,.25],[EAVE-.25,.25,.5]]);rail(g,0,g.long,EAVE,{h:.95,every:3.7,ink:PALE,out:-.1})
      for(let i=0;i<w.length;i++){const u=g.pos(w[i]);if(i)vase(spot(g,g.pos((w[i]+w[i-1])/2),-.1,EAVE+.95),1.3);eyeLead(k,t,g,u,13.6)}
    }
    k.using({kind:PLASTER},()=>k.solid(box(41.4,36.8,92,47.2),-2.5,EAVE,{openings:open}));mansard(k,41.4,36.8,92,47.2,EAVE,16.3,17.6,2.4)
    for(const [u,v] of [[53.5,39.5],[62,39.5],[62,45],[70,39.5],[79.5,39],[80,45],[87,39]])t.chimney(u,v,2.2,1,14,19.2)
    // The small pavilion in the corner of the court.
    const g=F(50,34.4,41.4,34.4),o=[43.6,47.6].flatMap(c=>[win(g,g.pos(c),-.2,1.6,3.9,{round:true}),win(g,g.pos(c),6,1.4,3.2)]);k.using({kind:PLASTER},()=>k.solid(box(41.4,34.4,50,41),-2,14.2,{openings:o}));lines(g,[[4.7,.25,.15],[13.6,.2,.25],[13.85,.3,.5]]);for(const e of [F(50,41,50,34.4)])lines(e,[[13.6,.2,.25],[13.85,.3,.5]]);t.cap(41.4,34.4,50,41,[[0,14.2],[2.8,18]],SLATES,SLATE)
  })
  temple(k,t,1)
}
/** Two slopes of slate over a box of the plan, steep below and flat above. */
function mansard(k,a,b,c,d,y0,y1,y2,inn){
  const h=(q,y)=>box(a+q,b+q,c-q,d-q).map(([x,z])=>[x,y,z]),m=Math.min(c-a,d-b)/2-.05,R=[h(.7,y0),h(inn,y1),h(m,y2)]
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<2;i++)for(let j=0;j<4;j++){const n=(j+1)%4;k.quad(R[i][n],R[i][j],R[i+1][j],R[i+1][n])}k.polygon([...R[2]].reverse())})
  k.using({ink:LEAD,kind:PLAIN,loose:true},()=>{for(let j=0;j<4;j++)k.beam(R[1][j],R[1][(j+1)%4],.3,.22)})
}
/** A round window of lead on a steep roof. */
function eyeLead(k,t,g,u,y,ink='#6d7781'){
  const f=g.part(u-.8,u+.8,-1.5),p=(i,r,o)=>t.spot(f,.8+Math.cos(i*Math.PI/5)*r,o,y+Math.sin(i*Math.PI/5)*r*1.15)
  k.using({ink,kind:PLAIN},()=>k.solid([f.at(.1,-.02),f.at(1.5,-.02),f.at(1.5,-1.8),f.at(.1,-1.8)],y-1.2,y+.85,{under:false}))
  t.loose('#39424a',GLASS,()=>k.polygon(Array.from({length:10},(_,i)=>p(i,.5,.02))));t.loose(ink,PLAIN,()=>{for(let i=0;i<10;i++)k.quad(p(i,.48,.03),p(i,.82,.14),p(i+1,.82,.14),p(i+1,.48,.03));t.block(f,-.1,1.7,y-1.25,y-1,.2)})
}
const LOW=5.5,ROW=6.75,CAPS=16.3,PAR=18.75
/** The fronts of Gabriel: arches below, tall windows under small gables above. */
function lofty(k,t,f,open,w,{cols=[],low=true}={}){
  const {win,loose,block,spot,lines,rail}=t;let i=0
  for(const c of w){const u=f.pos(c),A=i++%2;if(low){open.push(win(f,u,-.7,2.1,4.7,{round:true,ink:WHITE,up:4}));loose(PALE,PLAIN,()=>block(f,u-.22,u+.22,4,4.75,.2))}open.push(win(f,u,ROW+.1,1.55,3.7,{ink:WHITE,up:5}),win(f,u,13.1,1.45,2.05,{ink:WHITE,up:3}))
    loose(PALE,PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*.92-.13,u+s*.92+.13,ROW,10.7,.08);block(f,u+s*1.05-.13,u+s*1.05+.13,10.6,11.4,.32,-.1,.1);block(f,u+s*.85-.12,u+s*.85+.12,12.9,15.3,.07)}block(f,u-1.35,u+1.35,11.4,11.6,.45);block(f,u-.97,u+.97,15.2,15.42,.12);block(f,u-1.05,u+1.05,12.8,13,.16);if(A)for(let j=0;j<4;j++){const p=q=>spot(f,u-1.35+q*.675,.25,11.6+.5*Math.sin(q/4*Math.PI));k.beam(p(j),p(j+1),.5,.16)}else for(const s of [-1,1])k.beam(spot(f,u+s*1.4,.25,11.62),spot(f,u,.25,12.2),.5,.16)})}
  loose(JOINT,PLAIN,()=>{const at=low?w.map(f.pos).sort((a,b)=>a-b):[];for(let y=-.4;y<5;y+=.6){let a=0;for(const u of at)if(y<4.1){if(u-1.15>a)t.sheet(f,a,u-1.15,y,y+.07,.015);a=u+1.15}t.sheet(f,a,f.long,y,y+.07,.015)}})
  lines(f,[[LOW-.2,.25,.2],[LOW+.05,.14,.32],[CAPS,.55,.12],[CAPS+.55,.7,.06],[CAPS+1.25,.2,.3],[CAPS+1.65,.16,.7],[CAPS+1.81,.24,.86]],PALE,1);loose(PALE,PLAIN,()=>{const n=Math.round(f.long/.9);for(let j=0;j<n;j++){const u=(j+.5)*f.long/n;block(f,u-.17,u+.17,CAPS+1.42,CAPS+1.66,.62,-.05,.35)}})
  rail(f,.1,f.long-.1,CAPS+2.05,{h:1.1,every:4.2,ink:AGED,out:-.2,pier:.8})
  for(const c of cols){const u=f.pos(c);t.corinth(spot(f,u,.62,0),ROW,CAPS,.5,f.turn);loose(PALE,PLAIN,()=>block(f,u-.72,u+.72,LOW+.1,ROW,1.3))}
}
/** The pavilion with columns towards the town: s 1 Dufour in the south, -1 Gabriel in the north. */
function temple(k,t,s){
  const {loose,block,lines,rail,win,corinth,spot,words,pediment}=t,open=[],c=s>0?43.55:-38.3,N=c-10.2,S=c+10.2,W=92,E=107,O=2.6
  const e=F(E,S,E,N),out=s>0?F(E,N,W,N):F(W,S,E,S),back=s>0?F(W,S,E,S):F(E,N,W,N),bays=[95.2,99.3,103.4],posts=[93.1,97.25,101.35,105.3,106.45]
  lofty(k,t,out,open,bays,{cols:posts});lofty(k,t,back,open,bays,{cols:posts});lofty(k,t,F(W,N,W,S),open,[],{});lofty(k,t,e,open,[c-4.5,c,c+4.5],{cols:[N+.75,S-.75],low:false})
  k.using({kind:PLASTER},()=>k.solid(box(W,N,E,S),-2.5,CAPS+2.05,{openings:open}))
  // The porch: an arcade below, four columns, the words and the gable.
  const f=F(E+O,c+7.6,E+O,c-7.6),arches=[c-4.5,c,c+4.5].map(v=>win(f,f.pos(v),-.75,2.2,4.75,{round:true,ink:WHITE,up:4,deep:.7}));k.using({kind:ASHLAR},()=>k.solid(box(E-.2,c-7.6,E+O,c+7.6),-2.5,LOW,{openings:arches}))
  loose(JOINT,PLAIN,()=>{for(let y=-.4;y<5;y+=.6){let a=0;for(const u of [3.1,7.6,12.1])if(y<4.1){t.sheet(f,a,u-1.2,y,y+.07,.015);a=u+1.2}t.sheet(f,a,f.long,y,y+.07,.015)}});lines(f,[[LOW-.2,.25,.2],[LOW+.05,.14,.32]],PALE,1);for(const g of [F(E,c+7.6,E+O,c+7.6),F(E+O,c-7.6,E,c-7.6)])lines(g,[[LOW-.2,.25,.2],[LOW+.05,.14,.32]])
  const us=[-6.75,-2.25,2.25,6.75].map(d=>7.6+d);for(const u of us){loose(PALE,PLAIN,()=>block(f,u-.75,u+.75,LOW+.05,ROW,-.05,-1.5));corinth(spot(f,u,-.75,0),ROW,CAPS,.52,f.turn)}for(let i=0;i<3;i++)rail(f,us[i]+.75,us[i+1]-.75,LOW+.1,{h:1.1,pier:0,out:-.7,ink:PALE});for(const u of [us[0],us[3]])corinth(spot(f,u,-O+.35,0),ROW,CAPS,.45,f.turn)
  loose(PALE,PLAIN,()=>{for(const [y,h,o] of [[CAPS,.55,-.2],[CAPS+.55,.75,-.25],[CAPS+1.3,.2,.05],[CAPS+1.66,.16,.4],[CAPS+1.82,.22,.55]])block(f,-o,f.long+o,y,y+h,o,-O-.1);for(let j=0;j<17;j++){const u=(j+.5)*f.long/17;block(f,u-.17,u+.17,CAPS+1.44,CAPS+1.68,.35,-.3,.1)}});words(f,'A TOUTES LES GLOIRES DE LA FRANCE',.7,f.long-.7,CAPS+.58,.66,-.17)
  const Y=CAPS+2.04;pediment(f,0,f.long,Y,3.5,.25);k.using({ink:LEAD,kind:PLAIN},()=>{const p=(u,o,y)=>spot(f,u,o,y);k.quad(p(-.4,.3,Y+.1),p(-.4,-7,Y+.1),p(7.6,-7,Y+3.7),p(7.6,.3,Y+3.7));k.quad(p(f.long+.4,-7,Y+.1),p(f.long+.4,.3,Y+.1),p(7.6,.3,Y+3.7),p(7.6,-7,Y+3.7))})
  if(s<0)loose(PALE,PLAIN,()=>{const [x,y,z]=spot(f,7.6,-.15,Y+1.6);void x;t.arch(f.part(0,f.long,-.2),7.6,y,y,.55,.22,.12,10,0,360);void z;for(const q of [-1,1]){k.beam(spot(f,7.6+q*.9,-.15,Y+1.5),spot(f,7.6+q*2.2,-.15,Y+.8),.35,.8);k.beam(spot(f,7.6+q*2.2,-.15,Y+.7),spot(f,7.6+q*4.4,-.15,Y+.35),.3,.45)}})
  t.cap(W+1.4,N+1.4,E-.6,S-1.4,[[0,CAPS+2.1],[1.2,CAPS+3.1],[4.4,21.8]],s>0?LEAD:SLATES,s>0?PLAIN:SLATE)
}
function gabriel(k,t){
  const {loose,win,lines,pediment,spot}=t,W=56.5,E=92,N=-47,S=-29.4
  k.using(story(['Gabriel Wing','Gabrielflügel'],['In 1771 the old wing on this side was pulled down and rebuilt in the classical taste by Ange-Jacques Gabriel, architect of Louis XV.','1771 wurde der alte Flügel auf dieser Seite abgerissen und von Ange-Jacques Gabriel, dem Architekten Ludwigs XV., im klassischen Geschmack neu gebaut.']),()=>{
    const open=[];lofty(k,t,F(70.5,S,E,S),open,span(71,91.6,5));lofty(k,t,F(E,N,68.2,N),open,span(70,91,5))
    const far=F(W,S+.9,70.5,S+.9),o=[];lofty(k,t,far,o,[59,63.5,68],{cols:[57.1,61.25,65.75,69.9]});pediment(far,.2,far.long-.2,CAPS+2.04,2.9,1.2)
    loose(PALE,PLAIN,()=>{for(const [y,h,q] of [[CAPS,.55,1.1],[CAPS+.55,.75,1.05],[CAPS+1.3,.2,1.3],[CAPS+1.66,.16,1.6],[CAPS+1.82,.22,1.75]])t.block(far,0,far.long,y,y+h,q)})
    k.using({kind:PLASTER},()=>{k.solid(box(W,-46,70.5,S+.9),-2,CAPS+2.05,{openings:o});k.solid(box(68,N,E,S),-2,CAPS+2.05,{openings:open})})
    k.using({ink:LEAD,kind:PLAIN},()=>{const p=(u,q,y)=>spot(far,u,q,y),Y=CAPS+2.04,L=far.long;k.quad(p(-.2,1.2,Y),p(-.2,-7,Y),p(L/2,-7,Y+3.1),p(L/2,1.2,Y+3.1));k.quad(p(L+.2,-7,Y),p(L+.2,1.2,Y),p(L/2,1.2,Y+3.1),p(L/2,-7,Y+3.1))})
    t.cap(W+1,N+1,E,S-1,[[0,CAPS+2.1],[2.4,20],[7.6,20.8]]);for(const u of [73,78,83,88])for(const v of [-43.5,-33])t.slab(box(u-1,v-2,u+1,v+2),19.4,20.7,'#8b9aa3',PLAIN)
    for(const [u,v] of [[68.5,-37],[94.5,-32.5],[104,-41.5],[104.5,-36],[89,-37.5]])t.chimney(u,v,1.1,2.2,19.5,22.6)
    // The corner towards the Marble Court stands lower.
    const g=F(43,-30,W,-30),q=[45.5,49.5,53.5].flatMap(c=>[win(g,g.pos(c),-.2,1.6,4,{round:true}),win(g,g.pos(c),6.4,1.45,3.4),win(g,g.pos(c),12,1.3,1.6)]);k.using({kind:PLASTER},()=>k.solid(box(41,-34,W+.2,-30),-2,15.4,{openings:q}));lines(g,[[5.6,.3,.2],[11,.2,.15],[14.8,.2,.25],[15.05,.35,.55]]);t.cap(41,-34,W,-30,[[0,15.4],[2,18.6]],SLATES,SLATE)
  })
  temple(k,t,-1)
}

/** What stands behind the wings: courts, offices and the hall of the Congress. */
function back(k,t){
  const {win,lines,field}=t
  /** A block with rows of cheap windows on the given sides, roof in two slopes. */
  const block=(a,b,c,d,eave,ridge,{rows=[[-4.5,2.4],[1,2.6],[6.5,2.2]],sides='E',every=4,brick=false,foot=-10,steep=0}={})=>{
    const open=[],face_={E:[c,d,c,b],W:[a,b,a,d],S:[a,d,c,d],N:[c,b,a,b]}
    for(const s of sides){const f=F(...face_[s]),n=Math.floor(f.long/every),h=s==='E'||s==='W'?[b,d]:[a,c],w=span(h[0],h[1],n);for(const u of w)for(const [y,e] of rows)if(y+e<eave-.3)open.push(win(f,f.pos(u),y,1.25,e,{ink:WHITE,up:3}));if(brick)for(let i=0;i<=n;i++){const p=i*f.long/n;field(f,Math.max(.4,p-every/2+1.05),Math.min(f.long-.4,p+every/2-1.05),rows[0][0],eave-.8)}lines(f,[[rows[1][0]-.7,.22,.12],[eave-.35,.35,.35]])}
    k.using({kind:PLASTER},()=>k.solid(box(a,b,c,d),foot,eave,{openings:open,under:false}))
    steep?mansard(k,a,b,c,d,eave,steep,ridge,2):t.cap(a-.3,b-.3,c+.3,d+.3,[[0,eave+.02],[Math.min(c-a,d-b)/2-.05,ridge]],SLATES,SLATE)
  }
  k.using(story(['South Wing, side of the town','Südflügel, Stadtseite'],['Behind the galleries lies the chamber of 1875, built for parliament by Edmond de Joly.','Hinter den Galerien liegt der Saal von 1875, von Edmond de Joly für das Parlament gebaut.']),()=>{
    const low=[[-.5,3.4],[5.3,2.7]]
    block(92.5,66.5,107,81.5,11.5,19.6,{sides:'NES',rows:[...low],every:3.6,brick:true,steep:16});block(73,68,92.6,81.5,11.4,16.9,{sides:'N',rows:low,every:3.6,brick:true});block(73,81.5,106,91,10.8,15.2,{sides:'S'})
    block(97.5,91,106.4,129.5,11.6,15.3,{sides:'EW',steep:13.5});block(97.5,150,106.4,198,11.6,15.3,{sides:'EW',steep:13.5});block(97.5,129.5,107.4,150,14.6,18.4,{sides:'E',steep:17});block(93.8,91,97.6,113.5,10.6,12,{sides:'W'});block(93.8,166.5,97.6,197,10.6,12.2,{sides:'W'})
    block(73,113.5,98,119.5,14.7,15.2,{sides:''});block(73,160.8,98,166.5,14.7,15.2,{sides:''});k.using({ink:'#c9c6bd',kind:PLASTER},()=>k.solid(box(74,119.5,98.5,160.8),-9,18.8));t.cap(73.8,119.3,98.7,161,[[0,18.8],[8.5,21.6],[12,22.6]],'#c3c9cb');t.slab(box(82,131,89.5,149),21,23.3,'#9fb0b4',PLAIN)
    block(73,196.5,92.5,214.2,13.5,17,{sides:'NS',steep:15.5});block(92.3,198.5,107.4,214.4,14,18.6,{sides:'ES',steep:17})
  })
  k.using(story(['North Wing, side of the town','Nordflügel, Stadtseite'],['Courts and rooms between the galleries, the chapel and the opera.','Höfe und Räume zwischen den Galerien, der Kapelle und der Oper.']),()=>{
    block(68,-143.5,92.5,-118.3,14.6,15.4,{sides:'NS'});for(const u of [75.5,85])for(const v of [-141,-127])t.slab(box(u,v,u+6,v+6.3),15,16.2,'#dcdcd4',PLAIN);t.slab(box(75.5,-133,91,-129),15,17,'#8fa3a6',PLAIN)
    for(const [a,b] of [[-171,-144],[-144,-118.5],[-118.5,-84]]){block(92.3,a,106.3,b,13.6,17.2,{sides:'EW',brick:b<-140});t.slab(box(94.6,a+5,103.8,b-5),15,17.35,'#8fa3a6',PLAIN)}
  })
}

function chapel(k,t){
  const {win,lines,loose,block,rail,figure,vase,spot,arch}=t,C=-70,a=66.5,X=97.2,r=10.3,R=6.6
  const half=(rad,u=X)=>Array.from({length:13},(_,i)=>{const q=(i*15-90)/57.2958;return [u+Math.cos(q)*rad,C+Math.sin(q)*rad]})
  k.using(story(['Royal Chapel','Schlosskapelle'],['Begun in 1699 by Jules Hardouin-Mansart and finished in 1710 by Robert de Cotte. In the restoration that ended in 2021, the lead ornaments of the roof were covered again with about 116,000 leaves of gold.','1699 von Jules Hardouin-Mansart begonnen und 1710 von Robert de Cotte vollendet. Bei der Restaurierung, die 2021 endete, wurden die Bleiornamente des Dachs wieder mit etwa 116.000 Blättern Gold belegt.']),()=>{
    const low=[],tall=[],up=[],bays=[70.8,75.9,81,86.1,91.2,96.3]
    const lower=[[a,C-r],...half(r),[a,C+r]].map(q=>P(...q)),upper=[[a,C-R],...half(R),[a,C+R]].map(q=>P(...q))
    const both=[[F(a,C+r,X,C+r),F(a,C+R,X,C+R)],[F(X,C-r,a,C-r),F(X,C-R,a,C-R)]]
    /** One bay of the aisle and the window of the nave over it. */
    const bay=(f,u,g,w)=>{low.push(win(f,u,1.6,1.7,2.9,{round:true,ink:GOLD}));tall.push(win(f,u,6.6,2.05,6.6,{round:true,ink:GOLD,up:7,mid:4}));up.push(win(g,w,20.2,1.6,3.3,{round:true,ink:GOLD,up:4,mid:3}));loose(PALE,PLAIN,()=>{arch(f,u,12.2,12.2,1.05,.25,.12,7);block(f,u-.3,u+.3,13.2,14,.3);block(f,u-1.1,u+1.1,5.75,6.5,.12);arch(g,w,22.7,22.7,.82,.2,.1,6);block(g,w-.25,w+.25,23.4,24.1,.25)});rail(f,u-1.05,u+1.05,5.75,{h:.75,pier:0,step:.3,ink:PALE,out:.15})}
    const post=(f,u,w=.8)=>loose(PALE,PLAIN,()=>{block(f,u-w/2,u+w/2,5.6,14.6,.5);block(f,u-w*.65,u+w*.65,14.6,15.5,.68,-.1,.5);block(f,u-w*.6,u+w*.6,-2,5.2,.55)})
    const top=(f,e=0)=>lines(f,[[5.2,.35,.25],[15.5,.4,.3],[15.9,.6,.2],[16.5,.2,.5],[16.7,.3,.85]],PALE,e),crown=f=>lines(f,[[19.3,.2,.2],[24.2,.3,.25],[24.5,.3,.6]],PALE,0)
    for(const [f,g] of both){
      for(const c of bays)bay(f,f.pos(c),g,g.pos(c));top(f);crown(g);rail(f,.3,f.long-.2,17,{h:1,every:5.1,ink:PALE,out:.1})
      for(let i=0;i<=5;i++){const c=68.3+i*5.1,u=f.pos(c),w=g.pos(c);if(i)post(f,u);loose(PALE,PLAIN,()=>{block(g,w-.4,w+.4,18,24.2,.3);const p=(o,y)=>spot(f,u,o,y);k.beam(p(-.4,18.3),p(-3.5,21.3),.6,.7)});vase(spot(g,w,-.1,24.8),2);if(i){const [x,y,z]=spot(f,u,.05,18);loose(PALE,PLAIN,()=>k.box(frame(x,z,22),.95,.95,17,18.05));figure(x,y,z,2.5,f.turn+90,PALE,i%2>0)}}
    }
    // The round end towards the town: five sides with windows between piers.
    const h=half(r),g=half(R);for(let i=0;i<12;i++){const f=F(...h[12-i],...h[11-i]),q=F(...g[12-i],...g[11-i]);top(f);crown(q);rail(f,0,f.long,17,{h:1,every:9,ink:PALE,out:.1})}
    for(let i=0;i<5;i++){const j=i*2+(i>0)+(i>2)+(i===4?0:0),f=Q.F(...h[11-Math.min(10,j)],...h[10-Math.min(10,j)]);void f}
    const flat=(rad,d,w)=>{const q=d/57.2958,n=[Math.cos(q),Math.sin(q)],c=[X+n[0]*rad,C+n[1]*rad];return face(P(c[0]-n[1]*w/2,c[1]+n[0]*w/2),P(c[0]+n[1]*w/2,c[1]-n[0]*w/2))}
    const panes=[]
    for(const d of [-60,-20,20,60]){const f=flat(r-.12,d,3.4),q=flat(R-.05,d,2.2);panes.push([f,q]);for(const [z,y,w,e,up_] of [[f,1.6,1.7,2.9,3],[f,6.6,2.05,6.6,7],[q,20.2,1.6,3.3,4]]){loose('#39444c',GLASS,()=>k.polygon(ringOf(w,e).map(([b,c])=>spot(z,z.long/2+b,.1,y+c))));loose(GOLD,PLAIN,()=>{for(let j=1;j<up_;j++)t.sheet(z,z.long/2-w/2,z.long/2+w/2,y+(e-w/2)*j/up_,y+(e-w/2)*j/up_+.07,.13);for(const b of [-w/4,0,w/4])t.sheet(z,z.long/2+b-.035,z.long/2+b+.035,y,y+e-.3,.13)});loose(PALE,PLAIN,()=>{arch(z,z.long/2,y,y+e-w/2,w/2,.24,.2,7);block(z,z.long/2-.25,z.long/2+.25,y+e,y+e+.7,.35)})}rail(f,.6,2.8,5.75,{h:.75,pier:0,step:.3,ink:PALE,out:.25})}
    for(const d of [-80,-40,0,40,80]){const f=flat(r-.05,d,2.4);post(f,.45,.6);post(f,1.95,.6);loose(PALE,PLAIN,()=>block(f,0,2.4,16.7,17,.95,-.1,.6));for(const u of [.45,1.95]){const [x,,z]=spot(f,u,.1,0);loose(PALE,PLAIN,()=>k.box(frame(x,z,f.turn),.85,.85,17,18));figure(x,18,z,2.6,f.turn+90,PALE,u>1)}const q=flat(R,d,1);loose(PALE,PLAIN,()=>{block(q,.1,.9,18,24.2,.3);k.beam(spot(f,1.2,-.6,18.2),spot(q,.5,.2,21.6),.6,.7)});vase(spot(q,.5,-.05,24.8),2.1)}
    // The front towards the garden, over the roof of the wing.
    const w=F(a,C-R,a,C+R),eye=[win(w,R,20.6,3.2,4.4,{round:true,ink:GOLD,up:4,mid:4})];lines(w,[[24.2,.3,.25],[24.5,.3,.6]],PALE,1);loose(PALE,PLAIN,()=>{arch(w,R,20.5,23.4,1.65,.35,.2,8);for(const u of [.6,1.6,11.6,12.6])block(w,u-.35,u+.35,19,24.2,.3)});t.pediment(w,1.5,2*R-1.5,24.8,2.4,.4,PALE);loose(PALE,PLAIN,()=>{const [x,z]=w.at(R,-.4);k.cone(x,z,.9,1.1,27.2,28.1,9);k.cone(x,z,1.1,.2,28.1,29.4,9)})
    for(const [u,q] of [[.5,1],[2.2,.8],[11,.8],[12.7,1]])vase(spot(w,u,-.1,24.8),2.6*q)
    k.using({kind:ASHLAR},()=>k.solid(lower,-4,5.6,{openings:low,under:false}));k.using({ink:PALE,kind:PLASTER},()=>{k.solid(lower,5.55,17,{openings:tall,top:[LEAD,PLAIN],under:false});k.solid(upper,16.9,24.8,{openings:[...up,...eye],under:false})})
    // The oval sacristy on the north side.
    const o=round(0,0,1,16).map(([x,z])=>P(85.2+x*3.4,-81.5+z*5.2));k.using({ink:PALE,kind:PLASTER},()=>k.solid(o,-6,16.6,{top:[LEAD,PLAIN]}))
    /* The high roof, its ribs, ridge and ornaments in gold. */
    const Y=24.85,Z=35.4,e=(d,y,q)=>{const [x,z]=P(q,C+d);return [x,y,z]},A=a+.2,ra=72,rb=X-.4
    k.using({ink:'#3f4a5a',kind:SLATE},()=>{k.quad(e(R,Y,A),e(R,Y,X),e(.25,Z,rb),e(.25,Z,ra));k.quad(e(-R,Y,X),e(-R,Y,A),e(-.25,Z,ra),e(-.25,Z,rb));k.polygon([e(-R,Y,A),e(R,Y,A),e(.25,Z,ra),e(-.25,Z,ra)]);const c=half(R);for(let i=0;i<12;i++){const [p,q]=[c[i+1],c[i]].map(([u,v])=>{const [x,z]=P(u,v);return [x,Y,z]});k.polygon([p,q,e(0,Z,rb)])}})
    loose(GOLD,PLAIN,()=>{
      k.beam(e(0,Z+.25,ra-.4),e(0,Z+.25,rb+.4),.6,.6);const n=26;for(let i=0;i<=n;i++){const u=ra+(rb-ra)*i/n,[x,z]=P(u,C);k.cone(x,z,.17,.03,Z+.6,Z+(i%2?1.5:1.15),5,t.bare);for(const s of [-1,1])k.tri(e(s*.62,Z-.35,u-s*.42),e(s*.62,Z-.35,u+s*.42),e(s*1.25,Z-(i%2?1.7:1.35),u),[[0,0],[1,0],[0,1]])}
      const rib=(u0,u1,v0,q=.5)=>k.beam(e(v0*1.02,Y+.05,u0),e(v0*.05,Z+.05,u1),q,.22);for(const s of [-1,1]){rib(A,ra,s*R);rib(X,rb,s*R,.4);rib(76.8,76.8,s*R);rib(75.4,75.4,s*R,.4);rib(92,92,s*R);rib(93.4,93.4,s*R,.4);k.beam(e(s*(R+.05),Y+.1,A),e(s*(R+.05),Y+.1,X),.3,.3)}
      const c=half(R+.05);for(let i=0;i<12;i++){const [p,q]=[c[i],c[i+1]].map(([u,v])=>{const [x,z]=P(u,v);return [x,Y+.1,z]});k.beam(p,q,.3,.3)}
      for(const [u,h] of [[ra,2.6],[rb,2.9]]){const [x,z]=P(u,C);k.cone(x,z,.9,.55,Z+.2,Z+1,8);k.cone(x,z,.55,.85,Z+1,Z+1.9,8);k.cone(x,z,.85,.2,Z+1.9,Z+h,8);k.cone(x,z,.3,.3,Z+h,Z+h+.35,8)}const [x,z]=P(rb,C);k.beam([x,Z+3,z],[x,Z+5.6,z],.1);k.beam(e(-.55,Z+4.7,rb),e(.55,Z+4.7,rb),.1)
      // Round dormers on the slate.
      for(const s of [-1,1])for(const u of [81,89.8]){const y=28.6,o=R*(1-(y-Y)/(Z-Y))+.6,p=(i,q,d=0)=>e(s*(o+d),y+Math.sin(i*Math.PI/5)*q*1.15,u+s*Math.cos(i*Math.PI/5)*q);for(let i=0;i<10;i++){k.quad(p(i,.45,.45),p(i,.8,.55),p(i+1,.8,.55),p(i+1,.45,.45));k.quad(p(i,.8,.55),p(i,.95,-.9),p(i+1,.95,-.9),p(i+1,.8,.55))}const [X1,,Z1]=e(s*(o+.2),0,u);k.cone(X1,Z1,.35,.45,y+1.05,y+1.4,7);k.cone(X1,Z1,.45,.05,y+1.4,y+2.1,7);k.using({ink:'#39424a',kind:GLASS},()=>k.polygon(Array.from({length:10},(_,i)=>p(i,.46,.42))))}
    })
  })
}
const ringOf=(w,h)=>[[-w/2,0],[w/2,0],...Array.from({length:7},(_,i)=>[Math.cos(i*Math.PI/6)*w/2,h-w/2+Math.sin(i*Math.PI/6)*w/2])]

function opera(k,t){
  const {win,lines,loose,block,spot}=t,to=[[],[],[]]
  k.using(story(['Royal Opera','Königliche Oper'],['Ange-Jacques Gabriel built it from 1768. It opened on 16 May 1770 with the wedding feast of the Dauphin and Marie-Antoinette.','Ange-Jacques Gabriel baute sie ab 1768. Eröffnet wurde sie am 16. Mai 1770 mit dem Hochzeitsfest des Dauphins und Marie-Antoinettes.']),()=>{
    const n=F(105.5,-206.3,71,-206.3),e=F(112.5,-177.5,112.5,-200),wn=span(72.5,104,7);for(const c of wn){const u=n.pos(c);to[0].push(win(n,u,.2,1.9,4.4,{round:true,ink:WHITE}),win(n,u,-7,1.7,3.2,{ink:WHITE}));to[1].push(win(n,u,7,1.7,4.6,{round:true,ink:WHITE,up:5}));to[2].push(win(n,u,15.3,1.3,1.7,{ink:WHITE}))}
    loose(PALE,PLAIN,()=>{for(const c of [71.6,...wn.slice(1).map((q,i)=>(q+wn[i])/2),104.9]){const u=n.pos(c);block(n,u-.4,u+.4,FIRST+.2,BEAM,.3);block(n,u-.55,u+.55,BEAM-.7,BEAM,.45)}});lines(n,[[FIRST-.15,.3,.2],[BEAM,.5,.25],[BEAM+1.1,.35,.6],[TOP-.2,.35,.5]]);t.rail(n,0,n.long,TOP+.1,{h:1})
    k.using({kind:PLASTER},()=>{k.solid(box(71,-206.3,105.5,-199),-10,TOP,{openings:to.flat(),top:[LEAD,PLAIN],under:false})
      const o=[];for(const c of span(-199,-178.5,5)){const u=e.pos(c);for(const [y,h] of [[-6.5,2.6],[.5,3],[6.8,3.2],[12.4,1.6]])o.push(win(e,u,y,1.4,h,{ink:WHITE}))}lines(e,[[-.9,.25,.15],[5.6,.25,.15],[16.6,.4,.5]]);k.solid(box(68.3,-200,112.5,-177.5),-10,17,{openings:o,under:false})
      const s=F(68.3,-170.6,106,-170.6),q=[];for(const c of span(70,92,6)){const u=s.pos(c);for(const [y,h] of [[-6,2.6],[.6,3.2],[7,3.4]])q.push(win(s,u,y,1.5,h,{ink:WHITE}))}lines(s,[[5.8,.25,.15],[15.6,.4,.4]]);k.solid(box(68.3,-178,106,-170.6),-10,16,{openings:q,under:false})})
    t.cap(68.3,-178,106,-170.3,[[0,16],[4,18]]);const Y=18.6,Z=27.9,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},a=58.6,b=113,N=-200.3,S=-177.2,M=-188.7;k.using({kind:PLASTER},()=>k.solid(box(59.4,N+.6,b-.7,S-.6),16.5,Y+.05,{under:false}))
    k.using({ink:'#4d5663',kind:SLATE},()=>{k.quad(p(a,S,Y),p(b,S,Y-1.5),p(b-6,M,Z),p(a+7,M,Z));k.quad(p(b,N,Y-1.5),p(a,N,Y),p(a+7,M,Z),p(b-6,M,Z));k.polygon([p(a,N,Y),p(a,S,Y),p(a+7,M,Z)]);k.polygon([p(b,S,Y-1.5),p(b,N,Y-1.5),p(b-6,M,Z)])})
    for(const s of [1,-1])for(let i=0;i<12;i++)for(const [y,w,h] of i<11?[[20.2,1.7,2.2],[24.2,1.4,1.5]]:[[20.2,1.7,2.2]]){const u=(y<23?64:68)+i*3.9-(y<23?0:0),v=s>0?S-(y-Y)*1.24:N+(y-Y)*1.24,f=s>0?F(u-w/2,v,u+w/2,v):F(u+w/2,v,u-w/2,v);if(u>108)continue;k.using({ink:LEAD,kind:PLAIN,loose:true},()=>k.solid([f.at(0),f.at(w),f.at(w,-h*1.3),f.at(0,-h*1.3)],y-.4,y+h,{under:false}));loose('#39424a',GLASS,()=>t.sheet(f,.25,w-.25,y,y+h-.3,.02));void spot}
  })
}

/** The wings of the ministers along the court of honour: s 1 south, -1 north. */
function ministers(k,t,s){
  const {win,loose,block,field,lines,spot}=t,v=q=>s>0?q:5.4-q,A=66.9,B=84,EAVE=8,open=[]
  k.using(story(['Ministers’ Wings','Ministerflügel'],['Two long houses of brick and stone by Jules Hardouin-Mansart, 1679 to 1682.','Zwei lange Häuser aus Backstein und Haustein von Jules Hardouin-Mansart, 1679 bis 1682.']),()=>{
    const f=(a,b,c,d)=>s>0?F(a,v(b),c,v(d)):F(c,v(d),a,v(b)),bays=[...span(127,145,5),...span(145,204.6,16),...span(204.6,221,5)]
    /** The same rows of windows and brick on every side. */
    const side=(g,w,base,dorm=true)=>{const x=w.map(g.pos).sort((a,b)=>a-b)
      for(const u of x){open.push(win(g,u,base,1.35,2.8,{ink:WHITE,up:4}),win(g,u,4.1,1.35,2.6,{ink:WHITE,up:4}));if(dorm){const q=g.part(u-.8,u+.8,-.6);k.using({ink:PALE,kind:PLAIN,loose:true},()=>k.solid([q.at(0),q.at(1.6),q.at(1.6,-2),q.at(0,-2)],EAVE,EAVE+2.3,{under:false}));loose('#39424a',GLASS,()=>t.sheet(q,.35,1.25,EAVE+.5,EAVE+2,.02));loose(WHITE,PLAIN,()=>{t.sheet(q,.77,.83,EAVE+.5,EAVE+2,.04);t.sheet(q,.35,1.25,EAVE+1.2,EAVE+1.27,.04)});loose(PALE,PLAIN,()=>{for(const e of [-1,1])k.beam(spot(q,.8+e*1.05,.1,EAVE+2.35),spot(q,.8,.1,EAVE+2.85),.35,.16);k.quad(spot(q,-.1,.1,EAVE+2.3),spot(q,1.7,.1,EAVE+2.3),spot(q,.85,.1,EAVE+2.8),spot(q,.75,.1,EAVE+2.8))})}}
      const at=[0,...x,g.long];for(let i=0;i<at.length-1;i++){const a=at[i]+(i?1:.45),b=at[i+1]-(i<at.length-2?1:.45);for(const [y,h] of [[base,2.7],[4.1,2.5]]){field(g,a,b,y,y+h);if(b-a>1.2)loose(PALE,PLAIN,()=>k.polygon(Array.from({length:8},(_,j)=>spot(g,(a+b)/2+Math.cos((j+.5)*Math.PI/4)*.36,.05,y+h/2+Math.sin((j+.5)*Math.PI/4)*h*.4))))}}
      lines(g,[[3.35,.3,.14],[EAVE-.75,.2,.14],[EAVE-.3,.32,.45]])}
    side(f(127,B,221,B),bays,.3,true);side(f(221,A,127,A),bays,.3,true)
    side(f(127,A,127,B),[70,73.7,77.4,81].map(v),.3);side(f(221,B,221,A),[70,73.7,77.4,81].map(v),.3)
    const R=(a,b)=>[a,Math.min(v(A),v(B)),b,Math.max(v(A),v(B))],[a0,b0,c0,d0]=R(127,221);k.using({kind:PLASTER},()=>k.solid(box(a0,b0,c0,d0),-11,EAVE,{openings:open,under:false}))
    mansard(k,...R(144,206),EAVE,12.2,15.3,2);for(const [a,b] of [[127,145],[204.6,221]])mansard(k,...R(a,b),EAVE,15.6,18,3.2)
    for(let i=0;i<9;i++){const u=150+i*6.1;t.chimney(u,v(i%2?72:78.5),1.1,2.6,12,18)}
    // The low wall of balusters before them.
    const y0=u=>-1.2-(u-143)*.036;for(const [a,b] of [[143.5,168],[178.5,203],[203,229.5]])for(let i=0;i<5;i++){const p=a+(b-a)*i/5,q=a+(b-a)*(i+1)/5,g=s>0?F(q,51.3,p,51.3):F(p,-46.9,q,-46.9);t.rail(g,0,g.long,y0((p+q)/2)-.05,{h:1.05,every:9,ink:AGED,step:.5})}
  })
}

/** Gates, fences and the statue of the king on his horse. */
function gates(k,t,ground){
  const {loose,block,sheet,spot,arch,figure}=t,at=(u,v)=>{const [x,z]=P(u,v);return [x,ground(x,z),z]}
  /** A fence between two places: bars with points, rails, and trophies on carved posts. y: its foot. */
  function fence(a,b,{h=2.3,wall=1.35,ink=GOLD,every=.27,posts=0,tip=ink,base=true,dip}={}){
    const f=Q.F(...a,...b),y=dip??ground(...f.at(f.long/2)),y0=y+wall;if(base)k.using({ink:PALE,kind:ASHLAR,loose:true},()=>k.solid([f.at(0,.28),f.at(f.long,.28),f.at(f.long,-.28),f.at(0,-.28)],y-1,y0,{under:false}))
    loose(ink,PLAIN,()=>{const r=n=>k.beam(spot(f,0,0,y0+n),spot(f,f.long,0,y0+n),.07,.07);r(.12);r(h-.45);r(h-.15);const n=Math.round(f.long/every);for(let i=0;i<=n;i++){const u=i*f.long/n;sheet(f,u-.025,u+.025,y0,y0+h,0);k.quad(spot(f,u+.025,0,y0),spot(f,u-.025,0,y0),spot(f,u-.025,0,y0+h),spot(f,u+.025,0,y0+h))}})
    loose(tip,PLAIN,()=>{const n=Math.round(f.long/every);for(let i=0;i<=n;i++){const u=i*f.long/n,p=(c,q)=>spot(f,u+c,0,y0+h+q);k.quad(p(-.07,0),p(.07,0),p(0,.3),p(0,.3));k.quad(p(.07,0),p(-.07,0),p(0,.3),p(0,.3));if(i<n&&i%2)for(const e of [h-.6,.3]){const c=u+every/2,z=y0+e,q=(b,d,o)=>spot(f,c+b,o,z+d);k.quad(q(-.1,0,.02),q(0,-.12,.02),q(.1,0,.02),q(0,.16,.02));k.quad(q(.1,0,-.02),q(0,-.12,-.02),q(-.1,0,-.02),q(0,.16,-.02))}}})
    for(let i=0;i<posts;i++)post(f,(i+(posts>1?0:.5))*f.long/Math.max(1,posts-1||1),y0,h,tip)
    return f
  }
  const post=(f,u,y,h,ink)=>loose(ink,PLAIN,()=>{const [x,z]=f.at(u),g=frame(x,z,f.turn);k.box(g,.55,.4,y,y+.25);for(const s of [-1,1])k.beam(spot(f,u+s*.13,0,y+.2),spot(f,u+s*.24,0,y+h),.08,.2);k.cone(x,z,.12,.2,y+.5,y+.85,7);k.cone(x,z,.25,.05,y+h*.62,y+h*.62+.35,8);k.box(g,.62,.42,y+h-.1,y+h+.15);k.cone(x,z,.16,.24,y+h+.35,y+h+.6,8);k.cone(x,z,.24,.04,y+h+.6,y+h+.9,8);for(const s of [-1,1])k.beam(spot(f,u+s*.1,0,y+h+.15),spot(f,u+s*.5,0,y+h+.65),.08,.18)})
  /** The arms, scrolls and crown over a gate of the half width w. */
  const crest=(f,c,y,w,s,ink)=>loose(ink,PLAIN,()=>{const [x,z]=f.at(c),A=(u,b,r,q,from=0,to=360)=>{for(const o of [0,-.12])arch(f.part(0,f.long,o),u,y+b*s,y+b*s,r*s,q*s,.05,12,from,to)};A(c,1.1,.62,.13);k.cone(x,z,.05,.4*s,y+.7*s,y+1.1*s,10);k.cone(x,z,.4*s,.05,y+1.1*s,y+1.5*s,10)
    for(const e of [-1,1]){A(c+e*w*.52,.95,.42,.12);A(c+e*w*.85,.35,.28,.1);const p=(a,b)=>spot(f,c+e*a,-.05,y+b*s);[[w*1.02,.05],[w*.95,.6],[w*.82,1.35],[w*.62,1.8],[w*.42,1.65],[.72*s,1.05],[.78*s,.3],[.35*s,0]].reduce((q,r)=>{k.beam(p(...q),p(...r),.12,.17*s);return r})}
    k.cone(x,z,.52*s,.62*s,y+2*s,y+2.25*s,10);for(let i=0;i<8;i++){const a=i/8*6.2832,p=(r,h)=>[x+Math.sin(a)*r*s,y+h*s,z+Math.cos(a)*r*s];k.beam(p(.6,2.2),p(.74,2.65),.1*s,.16*s);k.beam(p(.74,2.65),p(.12,3.05),.1*s,.14*s)}k.cone(x,z,.16*s,.16*s,2.95*s+y,y+3.1*s,7);k.cone(x,z,.13*s,.02,y+3.1*s,y+3.5*s,6)})
  /** Two leaves between frames of rings. */
  const leaf=(f,a,b,y,h,ink,gold,open=false)=>{loose(ink,PLAIN,()=>{for(const [u,e] of [[a,.5],[b-.5,.5]]){block(f,u,u+.06,y,y+h,.08,-.08);block(f,u+e-.06,u+e,y,y+h,.08,-.08)}for(const e of [0,.42])block(f,a,b,y+h+e,y+h+e+.08,.1,-.1);block(f,a-.25,b+.25,y+h+.5,y+h+.8,.3,-.3);if(!open){for(const e of [.1,1.3,h-.25])block(f,a+.5,b-.5,y+e,y+e+.08,.05,-.05);const n=Math.round((b-a-1)/.24);for(let i=0;i<=n;i++){const u=a+.5+(b-a-1)*i/n;for(const [p,q] of [[-.025,.025],[.025,-.025]])k.quad(spot(f,u+p,0,y+.1),spot(f,u+q,0,y+.1),spot(f,u+q,0,y+h-.2),spot(f,u+p,0,y+h-.2))}}})
    loose(gold,PLAIN,()=>{for(const u of [a+.25,b-.25])for(let i=0;i<Math.floor(h/.52);i++)for(const o of [.02])arch(f.part(0,f.long,o),u,y+.3+i*.52,y+.3+i*.52,.13,.06,.03,8,0,360);const n=Math.round((b-a-1)/.5);for(let i=0;i<n;i++)arch(f,a+.5+(i+.5)*(b-a-1)/n,y+h+.25,y+h+.25,.1,.06,.05,6,0,360)})}
  k.using(story(['Royal Gate','Königliches Gitter'],['Jules Hardouin-Mansart designed it in 1680. It was taken away in 1789, in the Revolution. The gate of today is a reconstruction of 2008, with figures of Peace and Abundance on both sides.','Jules Hardouin-Mansart entwarf es 1680. In der Revolution, 1789, wurde es entfernt. Das heutige Gitter ist eine Nachbildung von 2008, mit Figuren des Friedens und des Überflusses zu beiden Seiten.']),()=>{
    const U=124.8,c=2.7,y=ground(...P(U,c)),f=F(U,c+15,U,c-15)
    for(const s of [-1,1]){
      const g=s>0?[[U,c+13.6],[U,c+3.4]]:[[U,c-3.4],[U,c-13.6]],h=fence(...g,{dip:y});for(const u of [.35,h.long/2,h.long-.35])post(h,u,y+1.35,2.3,GOLD)
      const q=P(U,c+s*2.95);k.using({ink:PALE,kind:ASHLAR,loose:true},()=>{k.box(frame(...q,22),.75,.9,y-1,y+3);k.box(frame(...q,22),.95,1.05,y+3,y+3.25);k.box(frame(...q,22),.95,1.05,y,y+1.35)})
      // Peace and Plenty on their high bases.
      const b=P(U+.6,c+s*15.2);k.using({ink:PALE,kind:ASHLAR,loose:true},()=>{k.box(frame(...b,22),2.9,3.4,y-1,y+3);k.box(frame(...b,22),3.2,3.7,y+3,y+3.3);k.box(frame(...b,22),2.3,2.8,y+3.3,y+4.1)});loose(PALE,PLAIN,()=>{const [x,z]=b,p=(i,j,h2)=>{const [a,b2]=P(U+.6+i,c+s*15.2+j);return [a,y+4.1+h2,b2]};k.cone(x,z,1,.75,y+4.1,y+5,9);k.beam(p(.2,0,.7),p(1,.1,.75),.6,.5);k.beam(p(1,.1,.8),p(1.1,.1,0),.5);k.cone(x,z,.55,.6,y+5,y+5.8,9);k.cone(x,z,.6,.2,y+5.8,y+6.15,9);k.cone(x,z,.2,.27,y+6.2,y+6.5,8);k.cone(x,z,.27,.1,y+6.5,y+6.85,8);k.beam(p(.1,.55,1.7),p(.8,.95,1.3),.22);k.beam(p(.1,-.55,1.7),p(.7,-1,1.9),.22);const e=p(.5,1.15,0),d=p(.4,-1.2,0);figure(...e,1.5,130,PALE,true);figure(...d,1.4,90,PALE)})
      // The curved ends that meet the pavilions.
      const pts=Array.from({length:8},(_,i)=>{const a=i/7*Math.PI/2;return [109+Math.cos(a)*16-.6*(i<1),c+s*(17+Math.sin(a)*14.6)]});for(let i=0;i<7;i++){const h2=s>0?fence(pts[i+1],pts[i]):fence(pts[i],pts[i+1]);if(i%2)post(h2,.2,ground(...h2.at(h2.long/2))+1.35,2.3,GOLD)}
    }
    leaf(f,15-2.35,15+2.35,y+.1,4.6,GOLD,GOLD);crest(f,15,y+5.5,2.3,.95,GOLD)
    for(let i=0;i<14;i++){const [x,,z]=at(U+2.1,c-14+i*2.1+(i>6?.7:0));loose(PALE,PLAIN,()=>k.cone(x,z,.24,.17,y-.2,y+1,8))}
  })
  k.using(story(['Gate of Honour','Ehrengitter'],['The outer gate, between the town and the court of the ministers.','Das äußere Gitter zwischen der Stadt und dem Hof der Minister.']),()=>{
    const U=287.6,c=2.2,y=ground(...P(U,c)),INK='#2d2f2f',f=F(U,c+27,U,c-27),o={h:3,wall:.95,ink:INK,tip:GOLD,every:.3,dip:y};for(const s of [-1,1]){const g=s>0?[[U,c+26],[U,c+2.9]]:[[U,c-2.9],[U,c-26]],h=fence(...g,o);for(let i=0;i<6;i++)post(h,.3+i*(h.long-.6)/5,y+.95,3,GOLD)
      const b=P(U-1.6,c+s*28.4);k.using({ink:PALE,kind:ASHLAR,loose:true},()=>{k.box(frame(...b,22),5.4,4.6,y-1.5,y+4.6);k.box(frame(...b,22),5.9,5.1,y+4.6,y+5);k.box(frame(...b,22),3.4,2.9,y+5,y+5.9)});t.trophy([b[0],y+5.9,b[1]],1.3,112);figure(b[0],y+6.2,b[1],3.3,112,PALE,true);for(const e of [-1.2,1.2])figure(...(([a,b2])=>[a,y+5.9,b2])(P(U-1.6,c+s*28.4+e)),1.8,112+e*40,PALE)}
    leaf(f,27-2.6,27+2.6,y,4.6,INK,GOLD,true);crest(f,27,y+5.4,2.4,.8,GOLD)
  })
  k.using(story(['Louis XIV on horseback','Ludwig XIV. zu Pferd'],['A bronze by Cartellier and Petitot. It was taken down for restoration in 2006 and put up here, on the Place d’Armes, in 2009.','Eine Bronze von Cartellier und Petitot. Sie wurde 2006 zur Restaurierung abgebaut und 2009 hier auf der Place d’Armes aufgestellt.']),()=>{
    const u=422,v=3.8,[x,g,z]=at(u,v),y=g+.1,T=y+4.7,p=(a,b,h)=>{const [i,j]=P(u+a,v+b);return [i,T+h,j]}
    k.using({ink:PALE,kind:ASHLAR,loose:true},()=>{const f=frame(x,z,Q.turn);k.box(f,8.6,6.4,y-1.5,y+.3);k.box(f,7.8,5.6,y+.3,y+.6);k.box(f,5.4,3,y+.6,y+1.7);k.box(f,4.9,2.4,y+1.7,y+4.2);k.box(f,5.6,3,y+4.2,y+4.7)})
    loose(BRONZE,PLAIN,()=>{
      const oval=(a,h,r)=>Array.from({length:10},(_,i)=>{const e=i/10*6.2832;return p(a,Math.cos(e)*r,h+Math.sin(e)*r*1.15)}),loft=l=>{for(let i=0;i<l.length-1;i++)for(let j=0;j<10;j++){const n=(j+1)%10;k.quad(l[i][n],l[i][j],l[i+1][j],l[i+1][n])}k.polygon(l[0]);k.polygon([...l.at(-1)].reverse())};loft([oval(-1.55,2.2,.35),oval(-1.2,2.25,.68),oval(-.4,2.1,.66),oval(.5,2.15,.66),oval(1.05,2.35,.5),oval(1.3,2.5,.3)])
      k.beam(p(.9,0,2.5),p(1.5,0,3.5),.5,.75);k.beam(p(1.4,0,3.3),p(1.75,0,3.95),.38,.55);k.beam(p(1.6,0,3.95),p(2.2,0,3.35),.3,.36);for(const s of [-.1,.1])k.beam(p(1.6,s,4.05),p(1.65,s,4.35),.08)
      for(const s of [-1,1]){k.beam(p(-1.3,s*.35,1.95),p(-1.1,s*.35,1.15),.42,.5);k.beam(p(-1.1,s*.35,1.15),p(-1.4+(s>0?.35:0),s*.35,.1),.24);k.beam(p(-1.35+(s>0?.35:0),s*.35,0),p(-1.2+(s>0?.35:0),s*.35,.15),.3)}
      k.beam(p(.85,.3,1.95),p(.9,.3,1),.3,.36);k.beam(p(.9,.3,1),p(.85,.3,.05),.2);k.beam(p(.95,-.3,2),p(1.6,-.3,1.65),.3,.36);k.beam(p(1.6,-.3,1.65),p(1.45,-.3,.95),.2);[[-1.5,2.6],[-1.95,2.4],[-2.1,1.4],[-1.95,.5]].reduce((a,b)=>{k.beam(p(a[0],0,a[1]),p(b[0],0,b[1]),.28,.36);return b})
      const [i,j,l]=p(-.15,0,2.75);k.cone(i,l,.5,.36,j,j+.45,9);k.cone(i,l,.34,.42,j+.45,j+1.15,9);k.cone(i,l,.42,.15,j+1.15,j+1.35,9);k.cone(i,l,.24,.27,j+1.35,j+1.7,8);k.box(frame(i,l,Q.turn),.85,.6,j+1.68,j+1.78);k.cone(i,l,.25,.18,j+1.75,j+2,8);for(const s of [-1,1]){k.beam(p(-.1,s*.45,2.9),p(.35,s*.72,2.1),.32);k.beam(p(.35,s*.72,2.1),p(.15,s*.72,1.25),.24);k.beam(p(.15,s*.72,1.2),p(.5,s*.72,1.15),.22)}k.beam(p(-.15,-.42,3.75),p(.4,-.6,3.45),.22);k.beam(p(.4,-.6,3.45),p(1.2,-.55,3.6),.18);k.beam(p(-.15,.42,3.75),p(.3,.5,3.2),.22)
    })
  })
  // Cobbles in the courts and on the square, and the Green Carpet with its groves beyond the measured land.
  const sheets=(u0,v0,u1,v1,ink,kind,{e=8,up=.14,far=false}={})=>k.using({ink,kind,loose:true},()=>{const n=Math.ceil((u1-u0)/e),m=Math.ceil((v1-v0)/e),c=(i,j)=>{const [x,z]=P(u0+(u1-u0)*i/n,v0+(v1-v0)*j/m);return [x,ground(x,z)+up,z]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[c(i,j),c(i,j+1),c(i+1,j+1),c(i+1,j)];if(!far||q.some(a=>Math.max(Math.abs(a[0]),Math.abs(a[2]))>243))k.quad(...q)}})
  const COBBLE='#a8a39a';sheets(19.4,-19,41,26,COBBLE,PAVING,{e:7});sheets(41,-30,126,37,COBBLE,PAVING,{e:7});sheets(126,-60,232,66,COBBLE,PAVING);sheets(232,-32,288,38,COBBLE,PAVING);sheets(288,-34,436,42,COBBLE,PAVING,{e:12,up:.2})
  sheets(-640,-24,-262,30,'#cbbb9a',PLASTER,{e:18,up:.7});sheets(-640,-10,-330,16,'#6f8b45',LEAVES,{e:18,up:.95})
  k.using({...story(['Groves','Bosketts'],['The groves of the garden are drawn as simple blocks of trees here.','Die Bosketts des Gartens sind hier als einfache Baumblöcke gezeichnet.']),ink:'#46602f',kind:LEAVES,loose:true},()=>{for(const s of [-1,1])for(const [a,b,c,d] of [[-335,78,-264,300],[-478,34,-347,160],[-478,172,-347,300],[-632,34,-490,160],[-632,172,-490,300]]){
    const n=Math.round((c-a)/11),m=Math.round((d-b)/11),h=Array.from({length:(n+1)*(m+1)},()=>11+k.roll()*5),at=(i,j,y)=>{const [x,z]=P(a+(c-a)*i/n,3+s*(b+(d-b)*j/m));return [x,ground(x,z)+(y??h[i*(m+1)+j]),z]},quad=(...q)=>k.quad(...(s>0?q:[...q].reverse()))
    for(let i=0;i<n;i++){for(let j=0;j<m;j++)quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j));quad(at(i,0,-2),at(i,0),at(i+1,0),at(i+1,0,-2));quad(at(i+1,m,-2),at(i+1,m),at(i,m),at(i,m,-2))}
    for(let j=0;j<m;j++){quad(at(0,j+1,-2),at(0,j+1),at(0,j),at(0,j,-2));quad(at(n,j,-2),at(n,j),at(n,j+1),at(n,j+1,-2))}}})
}

/** The two mirrors of water before the garden front, with rivers and nymphs in bronze. */
function water(k,t){
  const {loose,figure}=t
  k.using(story(['Water Parterre','Wasserparterre'],['Two pools that throw light onto the front, in this form since 1685. Bronze figures of rivers and nymphs and groups of children surround them.','Zwei Becken, die Licht auf die Fassade werfen, in dieser Form seit 1685. Flüsse und Nymphen aus Bronze und Kindergruppen umgeben sie.']),()=>{
    for(const c of [-27.4,34.6]){
      const M=-119.2,A=31.2,B=20.2,arc=(x,y,r,q,from)=>Array.from({length:6},(_,i)=>{const a=(from+i*18)/57.2958;return [x+Math.cos(a)*r,y+Math.sin(a)*q]}),qx=11.2,qy=6.8,one=[[A,-B],[A,-B+1.6],...arc(A,-B+1.6+qy,qx,qy,-90).slice(0),[43.8,-B+1.6+qy],[43.8,-11.6]]
      const r=[...one.map(([a,b])=>[a,b]),...one.map(([a,b])=>[a,-b]).reverse(),...one.map(([a,b])=>[-a,-b]),...one.map(([a,b])=>[-a,b]).reverse()].filter((p,i,l)=>Math.hypot(p[0]-l.at(i-1)[0],p[1]-l.at(i-1)[1])>.1),ring=r.map(([a,b])=>P(M+a,c+b)),y=-1.05
      k.using({ink:'#dcd6c8',kind:ASHLAR},()=>k.band(ring,0,k.lengthOf(ring),-.75,.35,y-1.2,y+.45));k.using({ink:'#4a5b4a',kind:WATER},()=>k.lid(grow(ring,-.5),y+.12));loose('#6c8248',LEAVES,()=>k.band(ring,0,k.lengthOf(ring),.35,1.6,y-.6,y+.12))
      loose('#46574e',PLAIN,()=>{const lie=(u,v,turn)=>{const [x,z]=P(u,v),a=turn/57.2958,d=[Math.cos(a),Math.sin(a)],p=(l,h,o=0)=>[x+d[0]*l-d[1]*o,y+1.25+h,z+d[1]*l+d[0]*o];k.using({ink:'#7a8c7c'},()=>k.box(frame(x,z,turn+90),3.4,1.4,y,y+1.25));k.beam(p(1.5,.15),p(.1,.35),.45,.35);k.beam(p(.1,.35),p(-.75,.75),.6,.5);k.beam(p(-.7,.7),p(-.95,1.25),.4,.36);const [i,j,l]=p(-1,1.45);k.cone(i,l,.13,.2,j-.12,j+.05,7);k.cone(i,l,.2,.08,j+.05,j+.28,7);k.beam(p(-.8,1.1,.2),p(-1.3,.3,.3),.16);k.cone(...[p(-1.45,0)].map(q=>[q[0],q[2]])[0],.3,.2,y+1.25,y+1.85,7)}
        for(const s of [-1,1]){for(const e of [-1,1]){lie(M+e*22,c+s*(B+.1),22+(e>0?180:0));lie(M+e*43.7,c+s*7.5,112+(s>0?180:0))}for(const e of [-1,1]){const [x,z]=P(M+e*33.5,c+s*17.6);k.box(frame(x,z,22),1.6,1.6,y,y+1.25);for(let i=0;i<3;i++)figure(x+Math.sin(i*2.1)*.42,y+1.25,z+Math.cos(i*2.1)*.42,1.35,i*120,'#46574e',i>0)}}})
    }
  })
}
const smooth=(p,n=4)=>p.flatMap((b,i)=>{if(i===p.length-1)return [b];const a=p[i-1]||b,c=p[i+1],d=p[i+2]||c;return Array.from({length:n},(_,j)=>{const t=j/n;return [0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t))})})
/** A scroll that winds inwards: from the angle a0, turn times around. */
const scroll=(u,v,r,a0,turns,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=a0+turns*6.2832*t,q=r*(1-t*.8);return [u+Math.cos(a)*q,v+Math.sin(a)*q]})
const circle=(u,v,r,n=26)=>Array.from({length:n},(_,i)=>[u+Math.cos(i/n*6.2832)*r,v+Math.sin(i/n*6.2832)*r])
function basin(k,t,ground,u,v,r,{deep=.1,rim=1,lawn=1.3}={}){
  const [x,z]=P(u,v),y=Math.max(...circle(u,v,r,8).map(q=>ground(...P(...q)))),ring=round(x,z,r,36);k.using({ink:'#e2ddd0',kind:ASHLAR,loose:true},()=>k.band(ring,0,k.lengthOf(ring),0,rim,y-3,y+.42));k.using({ink:'#4a5b4a',kind:WATER,loose:true},()=>k.lid(ring,y+deep));if(lawn)t.loose('#6c8248',LEAVES,()=>k.band(ring,0,k.lengthOf(ring),rim,rim+lawn,y-3,y+.14));return y
}

function north(k,t,ground){
  const {hedge,yew,loose,figure}=t,g=(x,y)=>[x*.2149-230,y*.215-215],D=89.8
  k.using(story(['North Parterre','Nordparterre'],['Lawns and flower beds within clipped box slope down to the Pyramid Fountain by François Girardon.','Rasen und Blumenbeete zwischen geschnittenem Buchs fallen zum Pyramidenbrunnen von François Girardon ab.']),()=>{
    const beds=NORTH
    for(const d of [0,D])beds.forEach((b,i)=>{
      const out=b.map(([u,v])=>[u+d,v]),inn=grow(out,-3.1);hedge(out,.9,.85,{close:true});hedge(inn,.6,.55,{close:true,ink:'#526f38'});hedge(grow(out,-1.55),1.7,.32,{close:true,ink:'#8a8a4c',piece:9});hedge(grow(out,-1.2),.35,.55,{close:true,ink:'#d9c46a',piece:12});hedge(grow(out,-2),.35,.5,{close:true,ink:'#b98aa8',piece:12})
      if(!i)for(const s of [-1,1]){const [u,v]=g(635+s*26,543);hedge(scroll(u+d,v,3.9,s>0?-1.2:Math.PI+1.2,s*1.1),1.1,.7)}
    })
    for(const u of [-55.2,-41.7]){for(const [a,b] of [[-158.7,-102],[-173,-165.5]]){hedge([[u,a],[u,b]],2.4,.3,{ink:'#5e7a3e'});for(let v=a+1.5;v<b;v+=4.6)yew(u,v,2.6,.85)}}
    for(let i=0;i<20;i++)for(const u of [-152.6,-148.2])yew(u,-174+i*4.9,2.3,.75)
    hedge([[-134,-166],[-134,-81.2],[-69,-81.2],[-66.5,-86]],1.6,1.1);hedge([[-28.5,-86],[-26,-81.2],[34,-81.2]],1.6,1.1)
    k.using({ink:'#dcd6c8',kind:ASHLAR},()=>{for(const [a,b] of [[-134,-69],[-27,34]])t.slab(box(a,-79.9,b,-79.1),-3,-.85);for(let i=0;i<9;i++)t.slab(box(-65.5,-92.3+i*.8,-31.5,-84.8),-6,-3.55+i*.29)})
    for(const [u,v] of [[-130,-79.5],[-115,-79.5],[-100,-79.5],[-85,-79.5],[-70,-79.5],[-26,-79.5],[-10,-79.5],[5,-79.5],[20,-79.5],[33,-79.5]]){const [x,z]=P(u,v);t.vase([x,-.85,z],1.5,'#5d7a68')}
    for(const u of [-67.2,-29.8]){const [x,z]=P(u,-83.6);k.using({ink:PALE},()=>k.box(frame(x,z,22),1.6,1.6,-3,.1));figure(x,.1,z,1.5,20,'#4f6256')}
    for(const u of [-93.5,-3.7]){const y=basin(k,t,ground,u,-161.7,9),[x,z]=P(u,-161.7);for(let i=0;i<4;i++)figure(x+Math.sin(i*1.57)*1.1,y+.1,z+Math.cos(i*1.57)*1.1,1.7,i*90,'#6f7f70',true)}
    const y=basin(k,t,ground,-48.5,-190.2,11.4),[x,z]=P(-48.5,-190.2);loose('#6d7a70',PLAIN,()=>{let h=y;for(const [r,e] of [[2.6,1.5],[1.9,1.4],[1.3,1.2],[.8,1]]){k.cone(x,z,r*.45,r*.5,h,h+e-.35,10);k.cone(x,z,r*.6,r,h+e-.35,h+e,14);for(let i=0;i<6;i++){const a=i*1.047;k.beam([x+Math.sin(a)*r*.7,h,z+Math.cos(a)*r*.7],[x+Math.sin(a)*r*.6,h+e-.3,z+Math.cos(a)*r*.6],.35*r/2)}h+=e}k.cone(x,z,.3,.45,h,h+.6,8);k.cone(x,z,.45,.05,h+.6,h+1.1,8)})
  })
  k.using(story(['Fountain of Latona','Latonabrunnen'],['Broad steps lead down to the garden of Latona, laid out by André Le Nôtre in the 1660s and restored in 2015.','Breite Stufen führen hinab zum Garten der Latona, den André Le Nôtre in den 1660er Jahren anlegte und der 2015 wiederhergestellt wurde.']),()=>{
    const top=ground(...P(-179.5,3)),foot=ground(...P(-195.5,3)),n=16;for(let i=0;i<n;i++)t.slab(box(-181.5-i*.85,-17.5,-180,23.5),foot-2,top+.05-(top-foot)*(i+1)/n-0,'#dcd6c8')
    for(const s of [-1,1]){const v=q=>3+s*q;hedge([[-180,v(21.5)],[-193,v(21.5)],[-193,v(30)],[-211,v(47)],[-226,v(47)]],1.7,1.5);for(let i=0;i<5;i++)yew(-183+i*-2.3,v(24),2,.6);const [x,z]=P(-180.5,v(21.5));t.vase([x,top,z],2.6)}
    const U=-238,V=4,y=basin(k,t,ground,U,V,17,{lawn:1}),[x,z]=P(U,V);k.using({ink:'#d8d0c4'},()=>{for(const [r,h] of [[8.3,1],[6.4,2],[4.6,3],[2.9,4]])k.cone(x,z,r,r-.2,y-1,y+h,30)});for(const [r,h,c] of [[7.3,1,18],[5.4,2,14],[3.7,3,10]])for(let i=0;i<c;i++){const a=i/c*6.2832+h;loose(GOLD,PLAIN,()=>{const e=x+Math.sin(a)*r,d=z+Math.cos(a)*r;k.cone(e,d,.36,.3,y+h,y+h+.3,6);k.cone(e,d,.3,.08,y+h+.3,y+h+.6,6)})}
    figure(x,y+4,z,2.4,292,WHITE,true);for(const s of [-1,1])figure(x+s*.7,y+4,z+s*.4,1.3,292,WHITE)
  })
}

function south(k,t,ground){
  const {hedge,yew,vase}=t,B='#5c6f41',PINK='#a98693'
  k.using(story(['South Parterre','Südparterre'],['Also called the Flower Garden. It ends at a balustrade above the Orangery. Two bronze sphinxes guard its steps.','Auch Blumengarten genannt. Er endet an einer Balustrade über der Orangerie. Zwei Sphingen aus Bronze bewachen seine Stufen.']),()=>{
    for(const C of [-94.7,-4.4]){
      const outline=BED
      const curl=[scroll(8.3,98.2,3.1,2.4,1.5),smooth([[6,100.3],[5.3,102.4],[6.9,104]],3),smooth([[12.4,107.6],[10.5,105],[7.5,103.3],[4.5,103.6],[2,105.5],[.9,108.3],[0,108.4]]),scroll(4.9,108.4,2.5,-1.2,1.4),smooth([[.9,108.3],[1.9,110.6],[4.6,111.2],[5.2,113.4],[8.8,114.4]],3)]
      for(const far of [false,true]){const q=e=>{const [a,b]=far?FAR(e):e;return [C+a,b]};hedge(outline.map(q),.75,.5,{close:true,ink:B});hedge(grow(outline.map(q),-.75),.5,.35,{close:true,ink:PINK,piece:15});for(const c of curl)for(const s of [1,-1])hedge(c.map(([a,b])=>q([a*s,b])),.7,.45,{ink:B});for(const [a,b] of [[18,96.8],[4,92],[-4,92],[-18,96.8]])yew(...q([a,b]),1.7,.75)}
      const trap=TRAP,bend=[smooth([[-18.7,118.2],[-21.2,121],[-22.9,123.7],[-25,126.4],[-25,129.2],[-22,130.9]],3),scroll(-22.1,127.5,2,-2,1.4,10)]
      for(const s of [1,-1]){const q=([a,b])=>[C+a*s,b];hedge(trap.map(q),.75,.5,{close:true,ink:B});hedge(grow(trap.map(q),-.75),.5,.35,{close:true,ink:PINK,piece:15});hedge(circle(C-23.7*s,140.1,2.5,12),.6,.45,{close:true,ink:B});for(const c of bend)for(const e of [0,1])hedge(c.map(([a,b])=>q([a,e?280.4-b:b])),.6,.45,{ink:B});for(const v of [103.3,176.8])yew(C-26.6*s,v,1.7,.75)}
      basin(k,t,ground,C,140.3,11.4,{rim:1.1,lawn:1.2})
    }
    for(const u of [-61.2,-38.1]){hedge([[u,103],[u,177]],2.2,.3,{ink:'#5e7a3e'});for(let i=0;i<15;i++)yew(u,105+i*5,1.9,.7)}
    for(const u of [-128,28.4]){hedge([[u,98],[u,192]],1.4,.9);t.slab(box(u-1.6,97,u-1,193),-4,ground(...P(u,140))+.6,'#dcd6c8')}
    const y=ground(...P(-90,82))+.1;for(const [a,b,c] of [[-116.5,-71.5,1],[-27.2,16,-1]]){hedge([[a,86.8],[b,86.8]],1.3,.9);t.slab(box(a,84.9,b,85.7),-4,y+.25,'#dcd6c8');for(let i=0;i<4;i++){const [x,z]=P(a+(b-a)*(i+.5)/4,85.3);vase([x,y+.25,z],1.4,'#5d7a68')}const e=c>0?b:a;hedge([[e,86.8],[e+c*2,88],[e+c*3.5,91],[e+c*8.5,92.2]],1.3,.9)}
    for(let i=0;i<5;i++)t.slab(box(-62,86.8,-36.8,90.6-i*.5),-4,y-1.05+i*.22,'#dcd6c8');for(const u of [-63,-35.8]){const [x,z]=P(u,92);k.using({ink:PALE},()=>k.box(frame(x,z,22),2.6,1.3,-3,-.6));k.using({ink:PALE},()=>{const p=(a,h)=>{const [i,j]=P(u,92+a);return [i,-.6+h,j]};k.beam(p(-.9,.4),p(.7,.45),.6,.6);k.beam(p(.6,.5),p(.8,1.1),.4,.4)})}
  })
}

/** The Orangery under the south parterre, as far as the square reaches. */
function orangery(k,t,ground){
  const {win,lines,loose,rail,block,hedge,yew}=t,Y=-16.5,TOPS=-2
  k.using(story(['Orangery','Orangerie'],['Built by Hardouin-Mansart from 1683 to 1686 under the terrace. The middle gallery is more than 150 m long. In summer 1,055 tubs with orange trees, palms and oleanders stand outside. The Hundred Steps lead down on both sides.','Von Hardouin-Mansart 1683 bis 1686 unter der Terrasse gebaut. Die mittlere Galerie ist über 150 m lang. Im Sommer stehen 1055 Kübel mit Orangenbäumen, Palmen und Oleander im Freien. Zu beiden Seiten führen die Hundert Stufen hinab.']),()=>{
    const L=-113,R=11.5,V=213.8,back=196,face_=(f,n,{cols=false,at=span(0,f.long,n)}={})=>{const o=at.map(u=>win(f,u,Y+1.2,4,9.4,{round:true,ink:'#e8e4d8',deep:1.1,up:6,mid:4}));loose(PALE,PLAIN,()=>{for(const u of at)block(f,u-.4,u+.4,Y+10.4,Y+11.6,.35);if(cols)for(let i=0;i<at.length-1;i++)for(const d of [-.9,.9]){const u=(at[i]+at[i+1])/2+d;void u}});loose(JOINT,PLAIN,()=>{for(let y=Y+.8;y<Y+11.8;y+=.9){let a=0;for(const u of at)if(y<Y+10.4){const r=y<Y+8.6?2.15:1.5;if(u-r>a)t.sheet(f,a,u-r,y,y+.1,.02);a=u+r}t.sheet(f,a,f.long,y,y+.1,.02)}});lines(f,[[Y+11.9,.5,.2],[Y+12.4,.8,.12],[Y+13.2,.4,.55],[Y+13.6,.35,.8]]);rail(f,0,f.long,TOPS-.1,{h:1.1,every:5,ink:PALE,step:.5,out:.1});return o}
    const f=F(L,V,R,V),mid=F(-68,V+1.2,-34,V+1.2),o=face_(f,17);k.using({ink:'#dccfae',kind:ASHLAR},()=>k.solid(box(L,back,R,V),Y-3,TOPS-.6,{openings:o,under:false}))
    // Pairs of Tuscan columns stand out in the middle and at the ends.
    void mid;for(const [a,b,n] of [[-69,-33,3],[-104,-90,1],[-11,3,1]]){const g=f.part(f.pos(a),f.pos(b));loose(PALE,PLAIN,()=>block(g,0,g.long,Y+12,TOPS-.55,1.9));for(let i=0;i<=n;i++)for(const d of [-.95,.95]){const u=Math.max(.8,Math.min(g.long-.8,i*g.long/n+(i?i===n?-1.4:0:1.4)+d)),[x,z]=g.at(u,1.1);loose(PALE,PLAIN,()=>{k.box(frame(x,z,22),1.7,1.7,Y,Y+.9);k.cone(x,z,.72,.6,Y+.9,Y+11.1,12,t.bare);k.cone(x,z,.62,.85,Y+11.1,Y+11.6,10);k.box(frame(x,z,22),1.7,1.7,Y+11.6,Y+12)})}}
    // Quarter rounds lead to the galleries at the sides.
    for(const s of [-1,1]){const cu=s<0?L:R,far=s<0?-128:26.5,n=5,pts=Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI/2;return [far+(cu-far)*Math.cos(a)*1,V+(1-0)*15*(Math.sin(a))]});const p2=pts.map(([u,v],i)=>{const a=i/n*Math.PI/2;return [cu+(far-cu)*(1-Math.cos(a)),V+15*Math.sin(a)]});for(let i=0;i<n;i++){const [a,b]=s<0?[p2[i+1],p2[i]]:[p2[i],p2[i+1]],g=F(...a,...b);k.using({ink:'#dccfae',kind:ASHLAR},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-8),g.at(0,-8)],Y-3,TOPS-.6,{under:false}));lines(g,[[Y+11.9,.5,.2],[Y+12.4,.8,.12],[Y+13.2,.4,.55],[Y+13.6,.35,.8]]);rail(g,0,g.long,TOPS-.1,{h:1.1,every:5,ink:PALE,step:.5,out:.1})}
      const g=s<0?F(far,283,far,V+15):F(far,V+15,far,283),q=face_(g,7);k.using({ink:'#dccfae',kind:ASHLAR},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-9),g.at(0,-9)],Y-3,TOPS-.6,{openings:q,under:false}));void 0}
    // The garden below: a round pool and four lawns cut into scrolls.
    const low=()=>Y,o2={at:low};k.using({ink:GRAVEL,kind:PLASTER},()=>k.solid([[-127,V+15],[L,V],[R,V],[25.5,V+15],[25.5,292],[-127,292]].map(q=>P(...q)),Y-3,Y,{under:false}));basin(k,t,()=>Y,-50.5,276,15.4,{rim:1.2,lawn:1.4})
    for(const s of [-1,1]){const q=(a,b)=>[-50.5+s*a,b],bed=[[16.5,238.5],[48.5,238.5],[53.5,243.5],[53.5,262],[48.5,262],[48.5,267],[27,267],[24,257.5],[16,252.5]].map(e=>q(...e));t.loose('#6f8b45',LEAVES,()=>k.solid(bed.map(e=>P(...e)),Y-.5,Y+.12,{under:false}));hedge(bed,.7,.5,{...o2,close:true});for(const [a,b,r] of [[31.5,244,3.6],[45.5,251,3.8],[37,260,3.8],[21,249.5,3.2]])hedge(scroll(...q(a,b),r,s*a,s*1.3),.9,.03,{...o2,ink:GRAVEL,kind:PLAIN,lift:.14});hedge(circle(...q(34.5,253),4.6,16),.9,.03,{...o2,close:true,ink:GRAVEL,kind:PLAIN,lift:.14})
      for(let i=0;i<15;i++)for(const v of [220.5,232.5]){const u=8+i*3.7;tub(...q(u,v))}for(let i=0;i<8;i++)for(const a of [59.5,65])tub(...q(a,236+i*5.4));for(let i=0;i<7;i++)tub(...q(24+i*4,271.5))}
    function tub(u,v){const [x,z]=P(u,v);loose('#5e7d62',PLAIN,()=>k.box(frame(x,z,22),1,1,Y,Y+.9));loose('#4c6a38',LEAVES,()=>{k.cone(x,z,.1,.12,Y+.9,Y+1.7,5,t.bare);k.cone(x,z,.75,.95,Y+1.6,Y+2.3,7,{over:false});k.cone(x,z,.95,.3,Y+2.3,Y+3.1,7,{under:false})})}
    // The Hundred Steps in the west.
    const n=26;for(let i=0;i<n;i++)t.slab(box(-148.6,285+i*.0+i*1.1,-128.5,286.2+i*1.1),Y-2,TOPS-.3-(i+1)*(TOPS-Y-.3)/n,'#dcd6c8');void yew
  })
}

export const castle=surveyed({
  id:'versailles',name:['Palace of Versailles','Schloss Versailles'],place:['France','Frankreich'],spot:[2.1204,48.8048],zero:142,survey:240,office:'fr',park:250,reach:260,farthest:1500,woods:[85,.05],themes:[['6',['Baroque','Barock']]],
  clear:clearOf([...BARE,Q.box(-168,-182,130,300),Q.box(100,-60,300,64),Q.box(-256,-46,-160,53),Q.box(285,-75,470,82)]),
  level:[[box(-18,-12,16.5,19),.6],[Q.ring([[-131,227.8],[-116,210.8],[14.5,210.8],[29.5,227.8],[29.5,300],[-131,300]]),-17.4]],
  look:{loose:true,wall:['#dcd2bf',6],trim:'#e6dfcf',eaves:0,windows:{wide:1,high:1.6,every:7,story:3.9,sill:false},parts:[]},
  more,
  about:['The ground, the trees, the houses around, the outline of the palace and the heights of its roofs come from the laser survey and the aerial pictures of the French mapping agency. All fronts, courts, gates and the garden beds are drawn by hand after photographs, to about half a metre. Drawn as mirror images are the garden sides to the north and south, the two halves of the Marble Court and the wings of the ministers. Estimated are the walls in the inner courts and towards the town, the lower part of the Orangery and the roofs of the Gabriel Wing, which stood under scaffolding during the survey. Statues, busts, trophies, box scrolls and gilded ornaments are simplified. The far groves are plain blocks of trees, the town and the inside are not shown.','Gelände, Bäume, Nachbarhäuser, der Umriss des Schlosses und die Höhen seiner Dächer stammen aus der Laservermessung und den Luftbildern des französischen Kartenamts. Alle Fronten, Höfe, Gitter und Gartenbeete sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Als Spiegelbilder gezeichnet sind die Gartenseiten nach Norden und Süden, die beiden Hälften des Marmorhofs und die Ministerflügel. Geschätzt sind die Wände in den Innenhöfen und zur Stadt, der untere Teil der Orangerie und die Dächer des Gabrielflügels, der bei der Vermessung eingerüstet war. Statuen, Büsten, Trophäen, Buchsornamente und Vergoldungen sind vereinfacht. Die fernen Bosketts sind einfache Baumblöcke, die Stadt und das Innere fehlen.'],
  stages:[[2026,['Today','Heute'],['The palace has been a museum since 1837.','Seit 1837 ist das Schloss ein Museum.']]],
  mini:{view:[[34,4,4],270,34,680],foot:-9},home:[[4,4,8],258,23,300],cover:[[0,6,4],262,19,235],
  sights:[[['Garden front','Gartenfront'],[-14,8,-4],292,4,88],[['Marble Court','Marmorhof'],[6,7.5,3],112,9,48],[['Clock with Hercules and Mars','Uhr mit Herkules und Mars'],[10,14,2],112,3,19],[['Royal Court','Königshof'],[70,6,26],112,20,150],[['Royal Gate','Königliches Gitter'],[137,4,54],112,3,27],[['Royal Chapel','Schlosskapelle'],[132,16,-14],128,12,88],[['Louis XIV on horseback','Ludwig XIV. zu Pferd'],[411,-6,168],178,6,24],[['South Parterre and Orangery','Südparterre und Orangerie'],[-60,-6,190],200,24,180],[['North Parterre','Nordparterre'],[30,0,-110],322,20,170],[['From above','Von oben'],[10,0,10],112,60,420]],
  story:[['In 1623 Louis XIII had a hunting lodge built on the hill above the village of Versailles. From 1631 a small palace of brick and stone by Philibert Le Roy took its place. It still stands around the Marble Court.','1623 ließ Ludwig XIII. auf dem Hügel über dem Dorf Versailles ein Jagdhaus bauen. Ab 1631 trat ein kleines Schloss aus Backstein und Haustein von Philibert Le Roy an seine Stelle. Es steht noch heute um den Marmorhof.'],
    ['Louis XIV had Louis Le Vau wrap it in stone towards the garden from 1669. In 1682 he moved the court and the government here. Jules Hardouin-Mansart added the Hall of Mirrors, 73 m long with 17 windows and 357 mirrors, the two long wings, the ministers’ wings, the Orangery and the chapel.','Ludwig XIV. ließ es ab 1669 von Louis Le Vau zum Garten hin mit Stein ummanteln. 1682 verlegte er Hof und Regierung hierher. Jules Hardouin-Mansart fügte den Spiegelsaal hinzu, 73 m lang mit 17 Fenstern und 357 Spiegeln, dazu die beiden langen Flügel, die Ministerflügel, die Orangerie und die Kapelle.'],
    ['The opera opened in 1770, and from 1771 Gabriel began to rebuild the side towards the town. King Louis-Philippe made the palace a museum of the history of France in 1837. Since 1979 it has been World Heritage. Today it counts 2,300 rooms.','1770 wurde die Oper eröffnet, und ab 1771 begann Gabriel, die Stadtseite umzubauen. König Louis-Philippe machte das Schloss 1837 zum Museum der Geschichte Frankreichs. Seit 1979 ist es Welterbe. Heute zählt es 2300 Räume.']],
  sources:[['Palace of Versailles: the palace','https://en.chateauversailles.fr/discover/estate/palace'],['Palace of Versailles: Hall of Mirrors','https://en.chateauversailles.fr/discover/estate/palace/hall-mirrors'],['Palace of Versailles: Louis XIII','https://en.chateauversailles.fr/discover/history/great-characters/louis-xiii'],['Château de Versailles: les grandes étapes de construction','https://www.chateauversailles.fr/sites/default/files/presse/documents/ressource-pedagogique_chrono-grandes_etapes_de_construction.pdf'],['Château de Versailles: la chapelle royale restaurée','https://www.chateauversailles.fr/sites/default/files/presse/documents/dp_restauration_chapelle_2021_vdef_compressed.pdf'],['Château de Versailles: pavillon Dufour','https://www.chateauversailles.fr/resources/pdf/fr/presse/dp_dufour.pdf'],['Palace of Versailles: Royal Opera','https://en.chateauversailles.fr/discover/estate/palace/royal-opera'],['Palace of Versailles: parterres and paths','https://en.chateauversailles.fr/discover/estate/gardens/parterres-and-paths'],['Palace of Versailles: Orangery','https://en.chateauversailles.fr/discover/estate/gardens/orangery'],['HERES: the Royal Railings of Versailles','https://heres.paris/en/projects/chateau-de-versailles-grilles-royales'],['Google Arts & Culture: equestrian statue of Louis XIV','https://artsandculture.google.com/asset/equestrian-statue-of-louis-xiv-by-cartellier-and-petitot/-QG1uGfpMfMyLw']]
})
