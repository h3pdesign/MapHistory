import {abbey} from './abbey.js'
import {F,spot} from './timber.js'
import {mason} from './facade.js'
import {arc,PLAIN,rect,frame,TILES,WOOD} from './kit.js'

// The cathedral of St Peter in Regensburg, which lies almost exactly along the map: x to the choir, z to the south, y 0 is 337 m above the sea.
// Walls, piers, eaves, ridges and the storeys of the towers follow the survey of Bavaria, everything on them photographs.
const STONE='#cdc6b3',GREEN='#beb58f',PALE='#dad5c6',DEEP='#a39c88',TILE='#7d4a3d',COPPER='#6f9a86',MID=25.5,WEST=141.8,EAVE=38.4,RIDGE=47.6
const BAYS=[155,163,171,179,187],CHOIR=[202,209.5,217]
export function cathedral(k,ground){
  const a=abbey(k,ground,{stone:STONE,trim:PALE,tile:TILE,slate:COPPER}),m=mason(k,{stone:STONE,trim:PALE}),{block,ledge,pier,pin,slab,item,loose,flyer,needle}=a,bare={under:false,over:false}
  const wall=(f,y0,y1,ops=[],o)=>{f.ops=[...f.ops||[],...ops];a.wall(f,y0,y1,ops,o)}
  const mids=l=>l.slice(1).map((v,i)=>(v+l[i])/2),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
  const bud=([x,y,z],s)=>k.cone(x,z,s,.03,y,y+s*2.1,3,bare),buds=(p,q,n,s=.2)=>{for(let i=0;i<n;i++)bud(mix(p,q,(i+.5)/n),s)}
  /** Flat bars [[along, up]…] at the distance o before a face, seen from outside. */
  const strip=(f,list,w,o)=>{for(let i=0;i<list.length-1;i++){const [p,q]=[list[i],list[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/l*w/2,(q[0]-p[0])/l*w/2],c=[[p[0]-n[0],p[1]-n[1]],[q[0]-n[0],q[1]-n[1]],[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]].map(([u,y])=>spot(f,u,o,y));k.quad(...c)}}
  const bow=(c,y,r,n=9)=>Array.from({length:n+1},(_,i)=>[c+r*Math.cos(i/n*6.28319),y+r*Math.sin(i/n*6.28319)])
  /** A window with bars and circles of stone, as flat strips before the glass. */
  const light=(f,c,y,w,h,o={})=>{
    const {n=1,deep=.5,kind='pointed',back}=o;if(n<2||kind!=='pointed'||back==='open')return a.light(f,c,y,w,h,o)
    const e=w/n,q=.14-deep,at=y+h-w*.86
    loose(PALE,PLAIN,()=>{
      for(let i=1;i<n;i++)strip(f,[[c-w/2+i*e,y],[c-w/2+i*e,at]],.17,q)
      for(let i=0;i<n;i++){const x=c-w/2+(i+.5)*e;strip(f,[[x-e/2,at-.1],[x-e*.3,at+e*.42],[x,at+e*.68],[x+e*.3,at+e*.42],[x+e/2,at-.1]],.13,q)}
      strip(f,bow(c,at+w*(n>2?.47:.5),w*.2),.14,q);if(n>3)for(const s of [-1,1])strip(f,bow(c+s*w*.24,at+w*.22,w*.12,7),.12,q)
    })
    return a.light(f,c,y,w,h,{...o,n:1})
  }
  /** A pierced parapet of pointed loops. */
  const rail=(f,y,{o=.35,h=1.15,every=1.3,u0=0,u1=f.long}={})=>loose(PALE,PLAIN,()=>{
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;block(f,u0,u1,y,y+.18,o,o-.28);block(f,u0,u1,y+h-.2,y+h,o,o-.28)
    for(let i=0;i<=n;i++){const c=Math.min(u1-.08,Math.max(u0+.08,u0+i*e));block(f,c-.08,c+.08,y+.15,y+h-.15,o-.05,o-.22)}
    for(let i=0;i<n;i++)strip(f,[[u0+i*e,y+h*.4],[u0+(i+.5)*e,y+h-.2],[u0+(i+1)*e,y+h*.4]],.13,o-.1)
  })
  /** A steep open gable with buds above a window. */
  const wimperg=(f,c,r,y0,y1,{o=.35,w=.26,n=7}={})=>loose(PALE,PLAIN,()=>{for(const s of [-1,1]){const p=spot(f,c+s*r,o,y0),q=spot(f,c,o,y1);k.beam(p,q,.25,w);buds(p,q,n,.19)}const [x,z]=f.at(c,o);k.cone(x,z,.07,.3,y1,y1+.35,5,bare);k.cone(x,z,.3,.04,y1+.35,y1+.75,5,bare);strip(f,bow(c,y0+(y1-y0)*.3,r*.3,8),.13,o)})
  /** White and green blocks among each other, as the quarries gave them. */
  let seed=11;const roll=()=>(seed=(seed*16807)%2147483647)/2147483647
  const mottle=(f,y0,y1,n,inks=['#b3a878','#e4e0d4','#a99d70'],u0=0,u1=f.long)=>{for(let i=0;i<n;i++){const u=u0+roll()*(u1-u0-1.6),y=y0+Math.floor(roll()*(y1-y0)/.45)*.45,w=.6+roll()*.9;if(f.ops?.some(([[x,z],v,,b,h])=>{const c=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];return Math.abs(c-u-w/2)<(b+w)/2+.3&&y+.45>v-.3&&y<v+h+.4}))continue;loose(inks[i%inks.length],PLAIN,()=>k.quad(spot(f,u,.025,y),spot(f,u+w,.025,y),spot(f,u+w,.025,y+.43),spot(f,u,.025,y+.43)))}}
  const saint=(f,c,y,o=.5,h=2.1)=>{loose(PALE,PLAIN,()=>{const [x,z]=f.at(c,o-.15);k.cone(x,z,.1,.42,y-.7,y,6);k.cone(x,z,.45,.05,y+h+.25,y+h+1.7,4)});m.figure(...spot(f,c,o-.1,y),h,{ink:DEEP,turn:Math.atan2(f.n[0],-f.n[1])*57.3,n:5})}
  const blind={back:'stone',deep:.3}

  /* ---- Towers ---- */
  const spire=(x,z)=>{
    const at=(i,r,y)=>{const t=(i*45+22.5)/57.29578;return [x+Math.sin(t)*r,y,z-Math.cos(t)*r]},R=4.75,ring=arc(x,z,R/Math.cos(Math.PI/8),22.5,382.5,8).reverse(),f=ring.map((p,i)=>F(p,ring[(i+1)%8]))
    // The octagon, open on all sides so that the sky shows through.
    for(const g of f){const c=g.long/2;wall(g,61,79.6,light(g,c,63,2.3,13.4,{n:2,deep:.55,back:'open',rim:.22}));wimperg(g,c,1.75,75,82.4,{o:.4,n:6});ledge(g,79.2)}
    for(let i=0;i<8;i++){const [px,,pz]=at(i,R+.75,0);pin(px,pz,61,.42,18.5,5.4)}
    loose('#6f6a5e',PLAIN,()=>{k.lid(ring,61.15)})
    // The openwork helmet of 1869: ribs, rings and a net of bars.
    const LV=[80,84.2,88.2,92,95.5,98.7,101.6,104.2],r=y=>4.35*(1-(y-80)/28.2)+.14
    loose(PALE,PLAIN,()=>{
      for(let i=0;i<8;i++){const p=at(i,r(80),80),q=at(i,r(105.4),105.4);k.beam(p,q,.42,.4);buds(p,q,17,.3)}
      LV.forEach((y,l)=>{const n=LV[l+1]??105.4;for(let i=0;i<8;i++){const p=at(i,r(y),y),q=at(i+1,r(y),y);k.beam(p,q,.24,.3);const P=at(i,r(n),n),Q=at(i+1,r(n),n);if(l<6){const c=mix(mix(p,q,.5),mix(P,Q,.5),.62);k.beam(p,c,.16,.17);k.beam(q,c,.16,.17);k.beam(c,mix(P,Q,.5),.16,.17)}}})
      k.cone(x,z,.62,.3,105,106.4,8);k.cone(x,z,.3,.95,106.4,106.9,8);k.cone(x,z,.95,.3,106.9,107.4,8);k.cone(x,z,.2,.12,107.4,109,6);k.beam([x,108.4,z-.75],[x,108.4,z+.75],.2);k.beam([x,107.6,z],[x,109.4,z],.2)
    })
  }
  const tower=(cz,s)=>{
    const x0=WEST,x1=155,z0=cz-6.4,z1=cz+6.4,w=F([x0,z0],[x0,z1]),n=F([x1,z0],[x0,z0]),e=F([x1,z1],[x1,z0]),so=F([x0,z1],[x1,z1]),out=s<0?n:so,inn=s<0?so:n,c=6.4,o=6.6
    // Ground storey, the green one above it, the white one of the 19th century.
    const door=light(w,c,2.4,2.4,4.6,{back:'door',deep:.9,rim:.4}),low=s<0?[...light(w,c,11.6,5.4,12.4,{n:4,rim:.4}),...door]:[...light(w,c-1.75,11.6,2,9.4,{n:2}),...light(w,c+1.75,11.6,2,9.4,{n:2}),...light(w,c,21.4,2.2,2.2,{kind:'ring',tracery:false,rays:6}),...door]
    wall(w,0,27,low);wall(out,0,27,[...light(out,o,8,3.2,15,{n:2})]);wall(e,20,45);wall(inn,0,61,light(inn,o,47.4,2.6,11.4,{n:2,rows:9}))
    wall(w,27,45,s<0?light(w,c,29.2,4.4,9.6,blind):light(w,c,29.4,7,13.6,{...blind,n:4}),{ink:s<0?GREEN:STONE});wall(out,27,45,light(out,o,29.4,3.4,12,{n:2}),{ink:s<0?GREEN:STONE})
    for(const [f,q] of [[w,c],[out,o],[e,c]])wall(f,45,61,[...light(f,q,47.4,2.6,11.4,{n:2,rows:9}),...light(f,q-2.9,48,1.2,10,blind),...light(f,q+2.9,48,1.2,10,blind)])
    if(s<0){for(const q of [2.7,10.1]){saint(w,q,31,.5);saint(w,q,38,.5)}wimperg(w,c,3,22.6,26.6,{n:5})}else for(const q of [-1,1]){loose('#2c2824',PLAIN,()=>{block(w,c+q*1.1-.55,c+q*1.1+.55,33.7,34,-.18,-.4);block(w,c+q*1.1-.15,c+q*1.1+.15,32.9,34.8,-.18,-.4)})}
    wimperg(w,c,2.1,5.4,10,{n:5,o:.5});mottle(w,1.5,44,90);mottle(out,1.5,44,90)
    for(const f of [w,out])for(const y of [6.6,26.6,44.6])ledge(f,y,0,f.long,{h:.45,out:.4})
    for(const f of [w,n,e,so]){ledge(f,60.5,0,f.long,{h:.5,out:.45});rail(f,61,{o:.42})}
    rail(w,27);rail(out,27);rail(w,45);rail(out,45)
    // Piers in steps at the corners, each step with shrines and pinnacles.
    const post=(f,q,steps=[[13,2.4],[27,1.9],[45,1.35],[59,.8]])=>{pier(f,q,1.7,steps,{y0:0});steps.forEach(([y,r],i)=>{const [x,z]=f.at(q,r-.25);pin(x,z,y,i?.42:.5,[3.4,3.4,4.6,8][i],[3,3,4.2,6][i]);if(i<3){wimperg(f,q,.8,y-3.4,y-.8,{o:r+.1,w:.16,n:3})}});loose(PALE,PLAIN,()=>{for(const y of [18,34,50])for(const v of [-.5,.5])block(f,q+v-.09,q+v+.09,y,y+7,(y<27?1.9:y<45?1.35:.8)+.14,0)})}
    post(w,.95);post(w,w.long-.95);post(out,.95);post(out,out.long-.95);post(e,.95,[[45,1],[59,.7]]);post(e,e.long-.95,[[45,1],[59,.7]])
    spire((x0+x1)/2,cz)
  }
  item(['North tower','Nordturm'],['Both towers stood unfinished under emergency roofs from the 16th century on. Franz Joseph Denzinger completed them from 1860 to 1869. They are about 105 metres high.','Beide Türme blieben seit dem 16. Jahrhundert unvollendet und trugen Notdächer. Franz Joseph Denzinger vollendete sie von 1860 bis 1869. Sie sind etwa 105 Meter hoch.'],()=>tower(13,-1))
  item(['South tower','Südturm'],['The openwork helmets of stone let light and wind through. The crosses were set on 29 June 1869.','Durch die durchbrochenen Helme aus Stein gehen Licht und Wind. Am 29. Juni 1869 setzte man die Kreuze auf.'],()=>tower(38,1))

  /* ---- West front between the towers ---- */
  item(['West front with triangular porch','Westfassade mit dreieckiger Vorhalle'],['A three-cornered porch with a free pillar stands before the main door. The gable between the towers bears a small turret, called the Eichel, the acorn.','Vor dem Hauptportal steht eine dreieckige Vorhalle mit freiem Pfeiler. Der Giebel zwischen den Türmen trägt ein Türmchen, die „Eichel“.'],()=>{
    const f=F([WEST+.5,19.4],[WEST+.5,31.6]),c=f.long/2
    wall(f,0,27,light(f,c,2.6,5.2,9.6,{back:'door',deep:1.4,rim:.6}));wall(f,27,45.4,[...light(f,c-2.55,30.4,3.6,9,{n:3}),...light(f,c+2.55,30.4,3.6,9,{n:3}),...light(f,c,40.2,2.5,2.5,{kind:'ring',tracery:false,rays:4,rim:.4})],{ink:GREEN});mottle(f,14,45,60)
    for(const q of [-2.55,2.55])wimperg(f,c+q,2.1,38,43.6,{n:6});saint(f,c,33);saint(f,.9,36);saint(f,f.long-.9,36)
    for(const y of [16.4,27,44.8])ledge(f,y,0,f.long,{h:.5,out:.5});rail(f,45.2,{o:.45})
    const g=F([WEST+1.6,19.4],[WEST+1.6,31.6]);wall(g,0,0,[],{ring:[[0,45],[g.long,45],[c,58]]});loose(PALE,PLAIN,()=>{for(const s of [-1,1]){const p=spot(g,c+s*c,.1,45.2),q=spot(g,c,.1,58.2);k.beam(p,q,.7,.4);buds(p,q,12,.26)}for(let i=1;i<8;i++){const d=(i-4)*1.45,h=12*(1-Math.abs(d)/c);block(g,c+d-.09,c+d+.09,45.4,45.4+h,.14)}})
    const [x,z]=g.at(c,.2);k.using({ink:STONE},()=>k.solid(arc(x,z,1.25,22.5,382.5,8),45,58.6));loose(PALE,PLAIN,()=>{for(const y of [49,53.4,58.2])k.cone(x,z,1.6,1.6,y,y+.35,8);k.cone(x,z,1.35,1.2,58.5,59.8,8);k.cone(x,z,1.2,.5,59.8,60.7,8);k.cone(x,z,.5,.05,60.7,61.6,8)});loose('#2f2b27',PLAIN,()=>{for(let i=0;i<4;i++){const [p,q]=[x-1.22,z+(i%2?.35:-.35)];k.box(frame(p,q,0),.3,.12,55.2+(i>1?-4.4:0),57+(i>1?-4.4:0))}})
    // Porch: two arches that meet at the free pillar.
    const A=[WEST+.4,20.9],B=[WEST-4,MID],C=[WEST+.4,30.1];for(const h of [F(A,B),F(B,C)]){const q=h.long/2;wall(h,0,12.6,light(h,q,1.6,3.4,8.8,{back:'open',deep:.7,rim:.4}));wimperg(h,q,2.5,9.6,14.4,{n:7,o:.3});ledge(h,12.4);rail(h,12.7,{o:.2})}
    loose(DEEP,PLAIN,()=>k.lid([A,B,C],12.5));loose(PALE,PLAIN,()=>k.cone(B[0],B[1],.95,.85,0,12.6,8));pin(B[0],B[1],12.6,.62,3.4,5.6);pin(...A,12.6,.4,2.4,3);pin(...C,12.6,.4,2.4,3)
  })

  /* ---- Nave, choir ---- */
  const side=(list,s,part)=>{
    const [x0,x1]=[list[0],list.at(-1)],z=v=>MID+s*v,line=v=>s>0?F([x0,z(v)],[x1,z(v)]):F([x1,z(v)],[x0,z(v)]),hi=line(7.5),low=line(18.7),on=x=>s>0?x-x0:x1-x,e=(x1-x0)/(list.length-1)
    wall(hi,22,EAVE,mids(list).flatMap(x=>light(hi,on(x),25.4,e*.6,11.2,{n:4,rim:.35})));wall(low,0,22,mids(list).flatMap(x=>part==='nave'?[-1.45,1.45].flatMap(d=>light(low,on(x)+d,6.4,1.9,12.6,{n:2})):light(low,on(x),6.4,3.4,13.4,{n:3})))
    ledge(hi,EAVE-.5,0,hi.long,{h:.5,out:.45});rail(hi,EAVE,{o:.4});ledge(low,21.5,0,low.long,{h:.5,out:.4});rail(low,22);ledge(low,5.4);mottle(low,1.4,21,130)
    slab([[x0,22,z(18.7)],[x1,22,z(18.7)],[x1,24.4,z(7.5)],[x0,24.4,z(7.5)]].slice(),{ink:TILE,kind:TILES,thick:.12})
    for(const x of mids(list))wimperg(hi,on(x),e*.36,33.6,40.6,{n:7})
    for(const x of list.slice(1,-1)){
      pier(low,on(x),1.5,[[9,2.3],[19,1.7],[25,1.2]],{y0:0});const [a0,b0]=low.at(on(x),.2);k.using({ink:STONE},()=>k.solid(rect(frame(a0,b0,0),3.2,1.4),21,27.4));pin(a0,b0+s*.9,27.2,.6,3.4,5);loose(PALE,PLAIN,()=>k.beam(spot(low,on(x),1.6,24.6),spot(low,on(x),2.9,24.9),.32))
      flyer(hi,on(x),[10.4,27],[0,34.6],{w:.8,thick:.7,bow:2.2,ink:STONE});pin(...hi.at(on(x),.35),EAVE-3,.36,4.6,3.6)
    }
  }
  item(['Nave','Langhaus'],['The new Gothic cathedral began about 1275 at the choir, after a fire in 1273. The nave reached the west front in the 14th and 15th centuries.','Der gotische Neubau begann um 1275 am Chor, nach einem Brand 1273. Das Langhaus wuchs im 14. und 15. Jahrhundert bis zur Westfassade.'],()=>{side(BAYS,1,'nave');side(BAYS,-1,'nave')})
  const APSE=[[217,33],[225.1,33],[229.5,28.6],[229.5,22.4],[225.1,18],[217,18]]
  item(['Choir','Chor'],['The oldest part, begun about 1275. Tall windows in three rows fill the apse, and much of their glass is medieval.','Der älteste Teil, um 1275 begonnen. Hohe Fenster in drei Reihen füllen die Apsis; viele Scheiben stammen noch aus dem Mittelalter.'],()=>{
    side(CHOIR,1);side(CHOIR,-1)
    APSE.slice(1).forEach((q,i)=>{const f=F(APSE[i],q),c=f.long/2,end=i===0||i===4;wall(f,0,EAVE,[...light(f,c,24.6,3.2,11.6,{n:3}),...end?[]:light(f,c,5.4,3.2,11.8,{n:3}),...end?[]:[-1.5,-.5,.5,1.5].flatMap(d=>light(f,c+d*.95,19,.7,2.8,{deep:.4,rim:.1,back:'dark'}))]);ledge(f,18,0,f.long);ledge(f,22.8);ledge(f,EAVE-.5,0,f.long,{h:.5,out:.45});rail(f,EAVE,{o:.4});wimperg(f,c,2.1,34,41.4,{n:7});if(!end)mottle(f,1.4,23,30)})
    for(const [i,q] of APSE.entries())if(i&&i<5){const v=[q[0]-222,q[1]-MID],l=Math.hypot(...v),d=v.map(t=>t/l),p=[q[0]+d[0]*.1,q[1]+d[1]*.1],f=F([p[0]+d[1]*1,p[1]-d[0]*1],[p[0]-d[1]*1,p[1]+d[0]*1]);const g=f.n[0]*d[0]+f.n[1]*d[1]>0?f:F(f.at(f.long),f.at(0));pier(g,1,1.4,[[9,2.7],[18,2.2],[28,1.7],[35,.9]],{y0:0});pin(...g.at(1,1.2),28.4,.5,3.6,5);pin(...g.at(1,.5),35.4,.42,5,4.4)}
    // Slanting ends of the aisles, with a chapel on both sides.
    for(const s of [1,-1]){const z=v=>MID+s*v,ring=[[217,z(18.7)],[221.6,z(15.6)],[225.2,z(12)],[225.2,z(7.5)]],r=s>0?ring:[...ring].reverse();for(let i=0;i<3;i++){const f=F(r[i],r[i+1]);wall(f,0,22,light(f,f.long/2,6,Math.min(2.6,f.long*.5),12.4,{n:2}));ledge(f,21.5,0,f.long,{h:.5,out:.4});rail(f,22);mottle(f,1.4,21,26)}
      slab([[217,22,z(18.7)],[221.6,22,z(15.6)],[225.2,22,z(12)],[225.2,24,z(7.5)],[217,24.4,z(7.5)]],{thick:.12});for(const p of ring.slice(0,3)){const d=[p[0]-214,p[1]-MID],l=Math.hypot(...d),x=p[0]+d[0]/l*.9,y=p[1]+d[1]/l*.9;k.using({ink:STONE},()=>k.solid(arc(x,y,1.15,45,405,4),0,23,{out:.4}));pin(x,y,23,.55,3,4.6)}}
  })

  /* ---- Transept ---- */
  const X0=187,X1=202,Z=19.2,C=(X0+X1)/2
  const arm=s=>{
    const z=v=>MID+s*v,f=s>0?F([X0,z(Z)],[X1,z(Z)]):F([X1,z(Z)],[X0,z(Z)]),c=f.long/2
    for(const x of [X0,X1]){const g=(x===X0)===s>0?F([x,z(s>0?7.5:7.5)],[x,z(Z)]):F([x,z(Z)],[x,z(7.5)]);const face=g.n[0]*(x-C)>0?g:F(g.at(g.long),g.at(0));wall(face,0,EAVE,light(face,face.long/2,25.4,5,11.2,{n:4}));ledge(face,EAVE-.5,0,face.long,{h:.5,out:.45});rail(face,EAVE,{o:.4})}
    wall(f,0,0,[...light(f,c,14.6,8.4,19.6,{n:6,rim:.6,rows:5}),...s>0?light(f,c,2,2.8,5.6,{back:'door',deep:1,rim:.5}):[]],{ring:[[0,0],[f.long,0],[f.long,EAVE],[c,RIDGE+1.4],[0,EAVE]]})
    loose(PALE,PLAIN,()=>{for(const q of [-1,1]){const p=spot(f,c+q*c,.05,EAVE+.3),t=spot(f,c,.05,RIDGE+1.7);k.beam(p,t,.7,.45);buds(p,t,12,.28)}for(let i=1;i<10;i++){const d=(i-5)*1.45;block(f,c+d-.09,c+d+.09,EAVE+.4,EAVE+.4+9*(1-Math.abs(d)/c),.15)}block(f,0,f.long,EAVE,EAVE+.4,.4)})
    a.cross(...spot(f,c,0,RIDGE+1.7),1.2);ledge(f,13.2);if(s>0)wimperg(f,c,2.4,7,12.6,{n:7,o:.5});mottle(f,1.4,36,150)
    for(const q of [1.1,f.long-1.1]){pier(f,q,2,[[12,2.8],[24,2.2],[34,1.6]],{y0:0});rail(F(f.at(q-1,1.4),f.at(q+1,1.4)),34.4,{every:.6});pin(...f.at(q,.8),34.4,.8,4.4,7);pin(...f.at(q,1.9),24.4,.42,3,4)}
    const y=EAVE+.3,p=(x,v,h)=>[x,h,z(v)];for(const x of [X0-.3,X1+.3])slab([p(x,Z-.4,y),p(x,7.5,y),p(C,0,RIDGE),p(C,Z-.4,RIDGE)],{thick:.2});a.ridge([C,RIDGE,z(Z-.6)],[C,RIDGE,MID])
  }
  item(['South transept with a side door','Südliches Querhaus mit Portal'],['The south arm faces the Domplatz. Its large window has six lights below its tracery.','Der Südarm schaut auf den Domplatz. Sein großes Fenster hat sechs Bahnen unter dem Maßwerk.'],()=>arm(1))
  item(['North transept','Nördliches Querhaus'],['The north arm looks to the cloister and the Donkey Tower.','Der Nordarm liegt am Kreuzgang und am Eselsturm.'],()=>arm(-1))
  item(['Roofs and ridge turret','Dächer und Dachreiter'],['Tiled roofs 11 metres high. The small turret over the crossing is covered with copper.','Ziegeldächer über Langhaus und Chor. Der kleine Dachreiter über der Vierung ist mit Kupfer gedeckt.'],()=>{
    const y=EAVE+.3
    for(const s of [1,-1]){const z=MID+s*7.8;for(const [p,q] of [[154.6,C],[C,221]])slab([[p,y,z],[q,y,z],[q,RIDGE,MID],[p,RIDGE,MID]],{thick:.2});for(const x of [160,167,174,181,207,213]){loose('#6a4638',WOOD,()=>k.box(frame(x,MID+s*4.6,0),1.6,.8,41,43));loose(TILE,TILES,()=>k.roof(frame(x,MID+s*4.2,0),3,1.1,43,.7,{over:.12}))}}
    const g=[[221,MID+7.8],...APSE.slice(1,5).map(([x,z])=>[x+(x-222)*.05,z+(z-MID)*.05]),[221,MID-7.8]];g.slice(1).forEach((q,i)=>slab([[g[i][0],y,g[i][1]],[q[0],y,q[1]],[221,RIDGE,MID]],{thick:.2}))
    a.ridge([155,RIDGE,MID],[221,RIDGE,MID]);loose(COPPER,PLAIN,()=>{k.cone(C,MID,1.7,1.5,RIDGE-1.6,RIDGE+1.4,8);for(const p of arc(C,MID,1.25,22.5,382.5,8))k.beam([p[0],RIDGE+1.2,p[1]],[p[0],RIDGE+4.4,p[1]],.22);k.cone(C,MID,.5,.5,RIDGE+1,RIDGE+4.4,6)});needle(C,MID,[[1.95,RIDGE+4.2],[1.2,RIDGE+5.4],[.02,RIDGE+15.6]],{turn:22.5});a.tip(C,RIDGE+15.5,MID,.9)
  })
  item(['Donkey Tower','Eselsturm'],['The last tower of the Romanesque cathedral, which stood here before. A ramp inside winds upwards; donkeys are said to have carried stone on it.','Der letzte Turm des romanischen Vorgängerdoms. Innen führt eine Rampe hinauf, auf der Esel Steine getragen haben sollen.'],()=>{
    const r=[[192.8,6.6],[199.4,6.6],[199.4,.3],[192.8,.3]];r.forEach((p,i)=>{const f=F(p,r[(i+1)%4]),c=f.long/2;wall(f,0,41.4,i?[8,16,24].flatMap(y=>light(f,c,y,.4,1.5,{kind:'round',rim:.12,back:'dark'})).concat(light(f,c,34,1.7,3.2,{kind:'round',n:2,back:'dark'})):[],{ink:'#b9ae95'});for(const y of [12,20,28,33,41])ledge(f,y);mottle(f,1.4,40,34)})
    needle(196.1,3.45,[[5.1,41.4],[.02,45.4]],{n:4,turn:45,ink:TILE,kind:TILES})
  })
  // The terrace before the west front, with steps all along.
  loose('#aaa496',PLAIN,()=>{for(let i=0;i<4;i++){const d=(3-i)*.45,y=1.9+i*.17;k.solid([[134.6-d,3-d],[134.6-d,50+d],[166+d,50+d],[166+d,43],[156,43],[142,43],[142,3-d]],0,y,{under:false})}})
}
