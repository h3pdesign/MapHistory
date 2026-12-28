import {F,front,spot} from './timber.js'
import {mason} from './facade.js'
import {ASHLAR,DARK,GLASS,PAVING,PLAIN,SLATE,WOOD} from './kit.js'

// Notre-Dame de Paris. Drawn along its own axis: u to the choir, v to the south, metres from the crossing; y 0 is the square before the
// west front, 34 m above the sea. Places and heights of walls, piers and towers from the laser survey of the IGN, everything on them by scale from
// photographs. The survey was flown while the roofs were missing, so these follow the known heights. The church stands here by itself, for notredame.js puts the island around it and src/paris3d.js the city.
export const STONE='#cfc4ad',PALE='#dbd1bc',DEEP='#b5a98f',LEAD='#949ba2',SEAM='#abb2b8',IRON='#747b83',GOLD='#d8b04a',BRONZE='#7d7866',FRONT=-69.6
export const turn=25.6,A=Math.cos(turn/57.29578),B=Math.sin(turn/57.29578)
export const D=(u,v)=>[3.31+u*A-v*B,-2.36+u*B+v*A]
const NAVE=[-49,-43.3,-37.6,-31.7,-25.7,-20,-14.3],CHOIR=[15.6,21.4,27.1,32.7,38.6],mids=list=>list.slice(1).map((v,i)=>(v+list[i])/2)
const EAVE=34.4,RIDGE=43.6,BURNT=[2019,2022],COVERED=[[-1e4,2018],[2023,1e4]],SPIRE=[[1859,2018],[2023,1e4]]

/** The church by itself. fine: false leaves out tracery, crockets and small figures, for a whole city around it. */
export function cathedral(k,{fine=true}={}){
  const m=mason(k,{stone:STONE,trim:PALE}),{block}=m,P=(f,u,y,o=0)=>spot(f,u,o,y),paint=(ink,kind,draw)=>k.using({ink,kind},draw),loose=(ink,draw,kind=PLAIN)=>k.using({ink,kind,loose:true},draw),small=(ink,draw)=>fine&&loose(ink,draw)
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),bare={under:false,over:false}
  /** A wall [u, y] on a face at the distance o before it. */
  const wall=(f,y0,y1,ops=[],{ink=STONE,ring,o=0}={})=>paint(ink,ASHLAR,()=>front(k,f,ring||[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops,o))
  /** A face along the church, seen from outside: s 1 south, -1 north. on(u): its place on that face. */
  const along=(u0,u1,v,s)=>{const f=s>0?F(D(u0,v),D(u1,v)):F(D(u1,-v),D(u0,-v));f.on=u=>s>0?u-u0:u1-u;return f}
  const flat=(ring,y,ink,kind=PAVING)=>loose(ink,()=>k.lid(ring,y),kind)
  const strip=(f,list,w,o)=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];k.quad(P(f,a[0]-n[0],a[1]-n[1],o),P(f,b[0]-n[0],b[1]-n[1],o),P(f,b[0]+n[0],b[1]+n[1],o),P(f,a[0]+n[0],a[1]+n[1],o))}}
  const bow=(c,y,r,from=0,to=360,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)/57.29578;return [c+r*Math.cos(t),y+r*Math.sin(t)]})
  /** The outline of a pointed arch, w wide, straight up to `spring`, h high; that of a circle that stands on 0. */
  const ogive=(w,spring,h,n=fine?6:4)=>{const right=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/3;return [-w/2+w*Math.cos(t),spring+(h-spring)*Math.sin(t)/.8660254]});return [[-w/2,0],[w/2,0],...right,...right.slice(0,-1).reverse().map(([x,y])=>[-x,y])]}
  const wheel=(r,lift=0,n=fine?36:20)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28319-1.5708;return [r*Math.cos(t),r+lift+r*Math.sin(t)]})
  const hole=(f,u,y,ring,deep=.02,back='open')=>[f.at(u),y,ring,2*Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1])),deep,back]
  /** An opening that narrows inwards in steps: rings of outlines, each `step` deeper. Gives the hole for the wall. */
  function orders(f,u,y,rings,step,{ink=PALE,o=0}={}){
    const p=([a,b],d)=>P(f,u+a,y+b,o-d)
    loose(ink,()=>rings.forEach((r,i)=>{const next=rings[i+1];r.forEach((a,j)=>{const e=(j+1)%r.length,b=r[e];if(!next)return;k.quad(p(a,i*step),p(b,i*step),p(b,(i+1)*step),p(a,(i+1)*step));k.quad(p(a,(i+1)*step),p(b,(i+1)*step),p(next[e],(i+1)*step),p(next[j],(i+1)*step))})}))
    return hole(f,u,y,rings[0])
  }
  const fill=(f,u,y,ring,o,ink,kind=PLAIN)=>loose(ink,()=>k.polygon(ring.map(([a,b])=>P(f,u+a,y+b,o))),kind)
  /** A window with n lights and a rose above them. */
  function light(f,u,y,w,h,n=2,{deep=.7,rose=true,rim=true,ink=PALE,o=0}={}){
    const spring=h-w*.86,e=w/n,q=o+.16-deep,at=y+spring
    loose(ink,()=>{
      for(let i=1;i<n;i++)strip(f,[[u-w/2+i*e,y],[u-w/2+i*e,at-.1]],.16,q)
      if(!fine)return strip(f,bow(u,at+w*.36,w*.24,0,360,6),.16,q)
      for(let i=0;i<n;i++){const c=u-w/2+(i+.5)*e;strip(f,[[c-e/2,at-.15],[c-e*.3,at+e*.42],[c,at+e*.66],[c+e*.3,at+e*.42],[c+e/2,at-.15]],.13,q)}
      if(rose){const r=w*.23;strip(f,bow(u,at+w*(n>2?.44:.5),r,0,360,10),.15,q);if(n>3)for(const s of [-1,1])strip(f,bow(u+s*w*.25,at+w*.17,r*.55,0,360,7),.12,q)}
      if(rim){const edge=ogive(w+.4,spring,h+.3).slice(2).map(([a,b])=>[a+u,b+y]);strip(f,[[u+w/2+.2,y],...edge,[u-w/2-.2,y]],.3,o+.08);block(f,u-w/2-.3,u+w/2+.3,y-.25,y,o+.2,o)}
    })
    return hole(f,u,y,ogive(w,spring,h),deep,'pane')
  }
  /** A body with n flat sides through [[half its width, height]…], one side towards the choir. */
  function prism(x,z,list,n=4,{cap=false,hollow=false}={}){
    const at=(i,[r,y])=>{const a=(90+turn+(i+.5)*360/n)/57.29578,q=r/Math.cos(Math.PI/n);return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]}
    for(let l=1;l<list.length;l++)for(let i=0;i<n;i++){const p=list[l-1],q=list[l];if(Math.abs(p[1]-q[1])+Math.abs(p[0]-q[0])<.001)continue;q[0]<.03?k.polygon([at(i+1,p),at(i,p),at(i,[0,q[1]])]):p[0]<.03?k.polygon([at(i,p),at(i,q),at(i+1,q)]):k.quad(at(i+1,p),at(i,p),at(i,q),at(i+1,q))}
    if(cap&&!hollow)k.polygon(Array.from({length:n},(_,i)=>at(n-1-i,list.at(-1))))
    return (i,r,y)=>at(i,[r,y])
  }
  const bud=(x,y,z,s=.16)=>k.cone(x,z,s,.02,y,y+s*2,3,bare)
  /** Buds of stone along an edge in space. */
  const buds=(a,b,n,s=.18)=>{if(fine)for(let i=0;i<n;i++){const t=(i+.5)/n;bud(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,s)}}
  /** A pinnacle: half its width, foot, top of the shaft, tip. */
  function pinnacle(x,z,s,y0,y1,tip,{ink=PALE,n=4}={}){loose(ink,()=>{
    const p=prism(x,z,[[s,y0],[s,y1],[s*1.3,y1+.1],[s*1.3,y1+.32],[s*.92,y1+.34],[.04,tip]],n),h=tip-y1
    if(h>2)for(let i=0;i<n;i+=n>4?2:1)buds(p(i,s*.95,y1+.5),p(i,.1,tip-.4),Math.round(h/.75),.09+s*.12)
    if(fine){k.cone(x,z,.03,s*.42,tip-.4,tip-.18,5,bare);k.cone(x,z,s*.42,.03,tip-.18,tip+.12,5,bare)}
  })}
  const spike=(u,v,...more)=>pinnacle(...D(u,v),...more)
  /** A figure that looks to a bearing. */
  const figure=(x,y,z,h,{ink=PALE,turn:to=270+turn,arm=false}={})=>fine?m.figure(x,y,z,h,{ink,turn:to,arm,n:6}):loose(ink,()=>{k.cone(x,z,h*.15,h*.13,y,y+h*.8,4,bare);k.cone(x,z,h*.08,h*.05,y+h*.8,y+h,4,bare)})
  /** A pierced parapet. */
  function rail(f,y,h=1.2,{a=0,b=f.long,o=.3,every=.95,ink=PALE}={}){loose(ink,()=>{
    if(!fine){block(f,a,b,y,y+h,o,o-.25);return}
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;block(f,a,b,y-.05,y+.16,o+.06,o-.3);block(f,a,b,y+h-.18,y+h,o+.06,o-.3)
    for(let i=0;i<=n;i++){const c=Math.min(b-.07,Math.max(a+.07,a+i*e));block(f,c-.07,c+.07,y+.1,y+h-.1,o-.02,o-.2)}
    for(let i=0;i<n;i++){const c=a+(i+.5)*e,r=h-.35;strip(f,[[c-e/2,y+r*.62],[c-e*.25,y+r*.95],[c,y+r*1.05],[c+e*.25,y+r*.95],[c+e/2,y+r*.62]],.13,o-.06)}
  })}
  const ledge=(f,y,{h=.35,out=.3,a=0,b=f.long,ink=PALE}={})=>loose(ink,()=>block(f,a,b,y,y+h,out,-.08,out*.4))
  /** Small arches on brackets below an edge. */
  const brackets=(f,y,{every=.8,h=.8,out=.5,a=0,b=f.long}={})=>small(PALE,()=>{const n=Math.round((b-a)/every);for(let i=0;i<n;i++){const c=a+(i+.5)*(b-a)/n;block(f,c-.16,c+.16,y-h,y,out,-.05,.06)}})
  /** An open gable above a window: half its width, foot, tip. */
  const gable=(f,u,r,y0,y1,{o=.35,w=.3}={})=>loose(PALE,()=>{
    for(const s of [-1,1]){k.beam(P(f,u+s*r,y0,o),P(f,u,y1,o),.25,w);buds(P(f,u+s*r,y0+.2,o),P(f,u,y1+.2,o),Math.round((y1-y0)/.8),.17)}
    if(!fine)return
    strip(f,bow(u,y0+(y1-y0)*.42,Math.min(r*.32,(y1-y0)*.17),0,360,8),.12,o);k.cone(...f.at(u,o),.06,.26,y1,y1+.3,5,bare);k.cone(...f.at(u,o),.26,.04,y1+.3,y1+.65,5,bare)
  })
  const shaft=(x,z,r,y0,y1)=>{k.cone(x,z,r,r,y0,y1,fine?7:4,bare);if(fine){k.cone(x,z,r*1.6,r,y0,y0+.3,6,bare);k.cone(x,z,r,r*1.9,y1-.4,y1,6,bare)}}
  /** Columns with pointed arches between a and b. */
  const arcade=(f,a,b,n,y0,spring,y1,{o=.9,r=.16,rose=true}={})=>loose(PALE,()=>{const e=(b-a)/n
    for(let i=0;i<=n;i++)shaft(...f.at(a+i*e,o),r,y0,spring)
    for(let i=0;i<n;i++){const c=a+(i+.5)*e;for(const q of fine?[o+.1,o-.14]:[o])strip(f,[[c-e/2,spring],[c-e*.32,spring+e*.55],[c,spring+e*.85],[c+e*.32,spring+e*.55],[c+e/2,spring]],.17,q);if(rose&&fine){strip(f,bow(c+e/2,y1-e*.36,e*.3,0,360,8),.15,o+.05);strip(f,bow(c+e/2,y1-e*.36,e*.3,0,360,8),.15,o-.12)}}
  })
  /** A roof of lead between two points of the eaves a, b (seen from outside, left to right) and two of the ridge above them, c over b. */
  const lead=(a,b,c,d,every=.95)=>{
    k.using({ink:LEAD,kind:PLAIN,loose:'roof'},()=>{k.polygon(c===d?[a,b,c]:[a,b,c,d]);k.polygon(c===d?[a,c,b]:[a,d,c,b])})
    const n=Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/every),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);if(fine)loose(SEAM,()=>{for(let i=0;i<=n;i++){const p=mix(a,b,i/n),q=mix(d,c,i/n);p[1]+=.05;q[1]+=.05;k.beam(p,q,.07,.12)}})
  }
  /** Lilies of lead along a ridge. */
  const comb=(a,b,y=RIDGE)=>loose(LEAD,()=>{k.beam([a[0],y+.1,a[1]],[b[0],y+.1,b[1]],.35,.3);if(fine){const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.62);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;k.cone(x,z,.05,.2,y+.2,y+.62,3,bare);k.cone(x,z,.2,.02,y+.62,y+.95,3,bare)}}})
  /** A pier with its half arch: from the point a on the wall to b far out. ring: [metres from the wall, height]. */
  const flyer=(a,b,[top0,top1],[under0,under1],[p0,p1],foot,thick)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=fine?9:4,arch=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/2;return [-.05+p0*Math.sin(t),under1+(under0-under1)*Math.cos(t)]})
    paint(STONE,ASHLAR,()=>k.plate({x:a[0],z:a[1],ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l},[...arch,[p0,foot],[p1,foot],[p1,top1],[-.05,top0]],[],thick))
    small(PALE,()=>k.beam([a[0],top0+.12,a[1]],[a[0]+(b[0]-a[0])*p1/l,top1+.12,a[1]+(b[1]-a[1])*p1/l],thick+.2,.24))}

  /* ---- Nave ---- */
  item(['Nave','Langhaus'],['Built from about 1182 to the first years of the 13th century. Under the vault it is 33 metres high. Broad half arches carry the thrust over the aisles to the piers outside, each with a small gabled shrine on top.','Gebaut von etwa 1182 bis in die ersten Jahre des 13. Jahrhunderts. Bis zum Gewölbe misst es 33 Meter. Breite halbe Bögen tragen den Schub über die Seitenschiffe zu den Pfeilern außen, auf denen je ein kleines Giebelhaus steht.'],()=>{for(const s of [1,-1]){
    const E=[...NAVE,-8.8],M=mids(E),hi=along(-53.4,-8.8,7.9,s),mid=along(-53.4,-8.8,13.2,s),low=along(-53.4,-8.8,25,s)
    // The bay next to the crossing shows how the wall looked at first, as Viollet-le-Duc built it again.
    wall(hi,22,EAVE,M.flatMap((u,i)=>i<M.length-1?[light(hi,hi.on(u),23.9,3.5,8.9,2)]:[light(hi,hi.on(u),27.4,2.5,5.2,1,{rose:false}),orders(hi,hi.on(u),24,[wheel(1.15),wheel(.9,.25)],.5)]));fill(hi,hi.on(M.at(-1)),24,wheel(.95,.2),-.45,'#363e45',GLASS)
    wall(mid,13,22.4,M.map(u=>light(mid,mid.on(u),17,2.6,4.2,2,{rose:false})));wall(low,-1,13.4,M.map(u=>light(low,low.on(u),3.2,4,9,4)))
    ledge(hi,EAVE-.6,{h:.7,out:.5});rail(hi,EAVE+.1,1.25,{o:.45});ledge(mid,22.1);ledge(low,13);rail(low,13.4,1.15);ledge(low,2.4,{h:.25})
    lead([...D(-53.4,s*13.6)].toSpliced(1,0,22.5),[...D(-8.8,s*13.6)].toSpliced(1,0,22.5),[...D(-8.8,s*7.9)].toSpliced(1,0,23.8),[...D(-53.4,s*7.9)].toSpliced(1,0,23.8),1.9)
    loose(DEEP,()=>{const q=(u,v,y)=>{const [x,z]=D(u,s*v);return [x,y,z]},r=[q(-53.4,25.2,13.5),q(-8.8,25.2,13.5),q(-8.8,13.2,16),q(-53.4,13.2,16)];k.quad(...(s>0?r:r.reverse()))},PAVING)
    for(const u of NAVE){
      flyer(D(u,s*7.9),D(u,s*25.7),[31.9,25.6],[29.7,19],[12.6,17.8],-1,1.25)
      const a=low.on(u),x=D(u,s*24.3);loose(STONE,()=>{block(low,a-.75,a+.75,-1,12.6,.95,-.1,1.2);for(const e of [-.6,.6])for(const o of [-.1,-1.5])shaft(...low.at(a+e,o),.13,25.6,28.4)});figure(...x.toSpliced(1,0,25.7),2.4,{turn:s>0?180+turn:turn})
      loose(PALE,()=>{block(low,a-.8,a+.8,25.4,25.8,.75,-2.2);const p=(e,o,y)=>P(low,a+e,y,o),r=[p(-.95,.15,28.4),p(.95,.15,28.4),p(0,.15,30.3)],q=[p(-.95,-1.9,28.4),p(.95,-1.9,28.4),p(0,-1.9,30.3)];k.polygon(r);k.polygon([...q].reverse());k.quad(r[1],q[1],q[2],r[2]);k.quad(q[0],r[0],r[2],q[2]);k.quad(q[0],q[1],r[1],r[0]);k.beam(p(0,.6,25.3),p(0,2.3,25.7),.28);k.beam(p(0,.8,12.7),p(0,2.3,13.1),.26)});spike(u,s*24.9,.14,30.1,30.3,31.4)
    }
  }})

  /* ---- Choir with the ring of chapels ---- */
  const polar=(r,a)=>D(40+r*Math.cos(a/57.29578),r*Math.sin(a/57.29578)),rim=(r,list)=>list.slice(1).map((a,i)=>F(polar(r,list[i]),polar(r,a)))
  const BOW=[90,54,18,-18,-54,-90],TRIBUNE=[90,74,58,38.7,19.3,0,-19.3,-38.7,-58,-74,-90],CHAPELS=[90,81,72,58,48.5,39,29.5,20,10,0,-10,-20,-29.5,-39,-48.5,-58,-72,-81,-90].flatMap((a,i,l)=>i&&l[i-1]-a>12?[(a+l[i-1])/2,a]:[a])
  item(['Choir','Chor'],['The oldest part, begun in 1163 under Bishop Maurice de Sully and finished about 1182. The thin arches that span the galleries in one sweep, and the chapels around the apse, date from the 13th and 14th centuries.','Der älteste Teil, 1163 unter Bischof Maurice de Sully begonnen und um 1182 vollendet. Die schlanken Bögen, die in einem einzigen Schwung über die Emporen greifen, und die Kapellen rings um die Apsis stammen aus dem 13. und 14. Jahrhundert.'],()=>{
    const E=[8.8,...CHOIR],M=mids(E)
    for(const s of [1,-1]){
      const hi=along(8.8,40,7.9,s),mid=along(8.8,40,13.2,s),low=along(8.8,40,25,s),M2=M.filter(u=>s>0||u<27||u>32)
      wall(hi,22,EAVE,M.map(u=>light(hi,hi.on(u),23.6,3.1,9,2)));wall(mid,12,22.4,M.map(u=>light(mid,mid.on(u),14.2,2.6,6,2)));wall(low,-1,12.4,[...M2.map(u=>light(low,low.on(u),2.8,3.4,8,3)),...s<0?[orders(low,low.on(29.9),-.2,[ogive(3.4,3,5.4),ogive(2.8,3,5),ogive(2.2,3,4.6)],.4)]:[]])
      ledge(hi,EAVE-.6,{h:.7,out:.5});rail(hi,EAVE+.1,1.25,{o:.45});ledge(mid,22);rail(mid,22.4,1,{o:.2});ledge(low,12);rail(low,12.4,1);ledge(low,2,{h:.25});for(const u of M)gable(mid,mid.on(u),1.9,18.4,24.4);for(const u of M2)gable(low,low.on(u),2.3,9.4,14.9)
      if(s<0){const c=low.on(29.9);fill(low,c,-.2,ogive(2.3,3,4.7),-.75,'#8e2f28',WOOD);gable(low,c,2.2,3.2,7.6,{o:.5});for(const e of [-2.4,2.4])pinnacle(...low.at(c+e,.45),.25,-.5,4,7);fill(low,c,2.8,ogive(2,0,1.6),-.7,PALE)}
      for(const u of CHOIR){flyer(D(u,s*7.9),D(u,s*25.4),[31.2,20],[29.4,12.6],[9.2,17],-1,.95);const a=low.on(u);loose(STONE,()=>block(low,a-.6,a+.6,-1,12.4,.75,-.1,1));spike(u,s*24.9,.62,12.2,22.6,28.6);for(const e of [-.75,.75])spike(u+e,s*25.2,.2,15.6,18.4,21);loose(PALE,()=>k.beam(P(low,a,12,.6),P(low,a,12.4,2.1),.26));spike(u,s*8.2,.2,31,35.6,37)}
    }
    const hi=rim(7.9,BOW),mid=rim(13.2,TRIBUNE),low=rim(25,CHAPELS)
    for(const f of hi){wall(f,22,EAVE,[light(f,f.long/2,23.6,2.9,9,2)]);ledge(f,EAVE-.6,{h:.7,out:.5});rail(f,EAVE+.1,1.25,{o:.45})}
    for(const f of mid){const c=f.long/2;wall(f,12,22.4,[light(f,c,14.2,2.2,6,2)]);ledge(f,22);rail(f,22.4,1,{o:.2});gable(f,c,1.6,18.4,24.4)}
    for(const f of low){const c=f.long/2;wall(f,-1,12.4,[light(f,c,2.8,2.4,8,2)]);ledge(f,12);rail(f,12.4,1);ledge(f,2,{h:.25});gable(f,c,1.75,9.6,14.9)}
    flat([D(8.8,13.2),...TRIBUNE.map(a=>polar(13.2,a)),D(8.8,-13.2)],22.5,LEAD,PLAIN);flat([D(8.8,25),...CHAPELS.map(a=>polar(25,a)),D(8.8,-25)],12.5,DEEP)
    for(const [i,a] of CHAPELS.entries())if(i%2||[58,20,-20,-58].includes(a)){const [x,z]=polar(25.3,a),big=[58,20,-20,-58].includes(a);loose(STONE,()=>prism(x,z,[[.6,-1],[.5,12.6]]));pinnacle(x,z,big?.6:.32,12.2,big?22.6:15.2,big?28.6:18.4)}
    for(const [a,b] of [[58,54],[20,18],[-20,-18],[-58,-54]]){flyer(polar(7.9,b),polar(25.2,a),[31.2,20],[29.4,12.6],[9.4,17],-1,.95);for(const e of [-2,2])pinnacle(...polar(24.6,a+e),.2,15.6,18.4,21)}
    for(const a of [74,38.7,0,-38.7,-74]){flyer(polar(13.2,a),polar(20.6,a),[21.2,16.6],[20,13.4],[5.2,6.9],12,.6);pinnacle(...polar(20,a),.42,12.4,19,23);const [x,z]=polar(25.3,a);pinnacle(x,z,.4,12.2,17.6,21.6)}
    // Half arches of the bay beside: two to each smaller pier.
    for(const a of [57,-57])pinnacle(...polar(8.2,a*.947),.2,31,35.6,37);for(const a of [18,-18])pinnacle(...polar(8.2,a),.2,31,35.6,37)
  })

  /* ---- Transept ---- */
  function arm(s){
    const f=s>0?F(D(-8.8,25.8),D(8.8,25.8)):F(D(8.8,-25.8),D(-8.8,-25.8)),c=8.8
    for(const e of [-1,1]){
      const w=e>0===s>0?F(D(e*8.8,s*25.8),D(e*8.8,s*7.9)):F(D(e*8.8,s*7.9),D(e*8.8,s*25.8)),on=v=>e>0===s>0?25.8-v:v-7.9
      wall(w,-1,EAVE,[10.8,16.4].map(v=>light(w,on(v),23.9,3.3,8.9,2)));ledge(w,EAVE-.6,{h:.7,out:.5});rail(w,EAVE+.1,1.25,{o:.45})
      // Stairs in the corner under a small roof of lead.
      const [a,b]=D(e*10,s*21.6);paint(STONE,ASHLAR,()=>prism(a,b,[[1.7,-1],[1.7,36]],4,{cap:true}));k.using({ink:LEAD,kind:PLAIN,loose:'roof'},()=>prism(a,b,[[1.8,36],[.05,39.6]]));spike(e*10.6,s*17.6,.45,12,27,31.5)
    }
    const R=6.45,open=[orders(f,c,-.2,[ogive(6.6,3.9,9.6),ogive(5.9,3.9,9),ogive(5.2,3.9,8.4),ogive(4.5,3.9,7.8)],.45),orders(f,c,27.4-R-.35,[wheel(R+.35),wheel(R,.35)],.5)]
    for(let i=0;i<8;i++)open.push(light(f,c+(i-3.5)*1.66,15.6,1.4,4.4,2,{rim:false,deep:.6,rose:false}))
    wall(f,-1,EAVE,open);rose(f,c,27.4,R,-.65,true)
    // Doors and relief.
    fill(f,c,-.2,ogive(4.6,3.9,7.9),-1.33,PALE);for(const e of [-1,1])loose('#6a4b35',()=>block(f,c+e*1.15-.95,c+e*1.15+.95,-.2,3.4,-1.2,-1.3),WOOD);figure(...f.at(c,-1).toSpliced(1,0,1.1),2.1,{turn:s>0?180+turn:turn});small(DEEP,()=>{for(const [y,r] of [[4.1,1.9],[5.2,1.45],[6.2,.8]])for(let q=-r;q<=r;q+=.42)k.cone(...f.at(c+q,-1.2),.14,.07,y,y+.8,4,bare)})
    gable(f,c,4.4,8.6,15,{o:.7,w:.4});for(const e of [-1,1]){for(const [q,h] of [[5.6,12.6]])gable(f,c+e*q,1.7,8.4,h,{o:.5});small(PALE,()=>{for(const q of [4.2,5.1,6,6.9])strip(f,[[c+e*q-.4,1],[c+e*q-.4,7],[c+e*q,7.8],[c+e*q+.4,7],[c+e*q+.4,1]],.12,.1)});for(const q of [3.9,7.3])pinnacle(...f.at(c+e*q,.5),.3,-1,9.4,12.8)}
    ledge(f,14.8);ledge(f,20.4,{h:.3});small(PALE,()=>{for(const [x,y] of [[-1,1],[1,1],[-1,-1],[1,-1]]){strip(f,bow(c+x*5.4,27.4+y*5.3,.95,0,360,9),.16,.06);strip(f,bow(c+x*6.2,27.4+y*3.7,.45,0,360,6),.12,.06)}});block&&loose(PALE,()=>{for(const e of [-7.05,7.05])block(f,c+e-.16,c+e+.16,15,34.2,.22)})
    for(const e of [.9,16.7]){paint(STONE,ASHLAR,()=>block(f,e-1.15,e+1.15,-1,33.6,1.1,-.1,1.4));gable(f,e,1.1,26,29.4,{o:1.2,w:.2});gable(f,e,1.1,12.4,15.6,{o:1.35,w:.2})}
    ledge(f,EAVE-.7,{h:.8,out:1.3,a:-.4,b:18});brackets(f,EAVE-.6,{out:1.1});rail(f,EAVE+.1,1.25,{o:1.1})
    // The gable with its small rose, between two open turrets.
    const g=s>0?F(D(-8.8,24.6),D(8.8,24.6)):F(D(8.8,-24.6),D(-8.8,-24.6)),y0=EAVE,top=47.2
    wall(g,0,0,[orders(g,c,37.9,[wheel(2.7),wheel(2.35,.35)],.4)],{ring:[[1.6,y0],[16,y0],[c,top]]});rose(g,c,40.6,2.35,-.5,false)
    paint(STONE,ASHLAR,()=>k.polygon([P(g,16,y0,-.8),P(g,1.6,y0,-.8),P(g,c,top,-.8)]));loose(PALE,()=>{for(const e of [-1,1]){k.beam(P(g,c+e*7.4,y0,-.35),P(g,c,top+.25,-.35),1.1,.4);buds(P(g,c+e*7.2,y0+.4,-.1),P(g,c,top+.4,-.1),11,.26)}prism(...g.at(c,-.35),[[.45,46.6],[.4,48.6],[.62,48.7],[.62,49]],8,{cap:true})});figure(...g.at(c,-.35).toSpliced(1,0,49),2.6,{turn:s>0?180+turn:turn})
    for(const e of [-7.6,7.6]){const [x,z]=g.at(c+e,.2);loose(PALE,()=>{const p=prism(x,z,[[1.15,34],[1.15,35.6]],8,{cap:true});for(let i=0;i<8;i++){const [a,,b]=p(i,1,0);shaft(a,b,.16,35.6,40)}prism(x,z,[[.42,35.6],[.42,40.4]],4);const q=prism(x,z,[[.9,40],[1.3,40.1],[1.3,40.5],[1,40.6],[.06,51.6]],8);for(let i=0;i<8;i++){buds(q(i,1,41),q(i,.1,51.2),13,.2);if(fine){const [a,b]=[q(i,1.25,40.4),q(i+1,1.25,40.4)],t=[(a[0]+b[0])/2,42.4,(a[2]+b[2])/2];k.beam(a,t,.14);k.beam(b,t,.14)}}k.cone(x,z,.05,.3,51.4,51.8,5,bare);k.cone(x,z,.3,.03,51.8,52.3,5,bare)})}
  }
  /** A great rose: 12 or 16 spokes, twice as many outside, with round heads. */
  function rose(f,c,y,R,o,double){
    fill(f,c,y-R,wheel(R),o-.18,'#38404a',GLASS);const n=double?16:12,at=(r,t)=>[c+r*Math.cos(t),y+r*Math.sin(t)],e=6.28319/n
    loose(PALE,()=>{const ring=(r,w,q=fine?32:16)=>strip(f,bow(c,y,r,0,360,q),w,o);ring(R*.13,R*.035,10);if(!fine){ring(R*.55,.2);for(let i=0;i<n;i++)strip(f,[at(R*.13,i*e),at(R,i*e)],.16,o);return}
      ring(R*.985,R*.05)
      for(let i=0;i<n;i++){const t=(i+.5)*e;strip(f,[at(R*.13,t),at(R*.46,t)],R*.028,o);const a=i*e+e;strip(f,[at(R*.44,t),at(R*.53,t+e*.16),at(R*.57,a),at(R*.53,a+e*.34),at(R*.44,a+e*.5)],R*.03,o);strip(f,[at(R*.57,a),at(R*.86,a)],R*.026,o);strip(f,[at(R*.52,t),at(R*.86,t)],R*.026,o)}
      for(let i=0;i<2*n;i++){const t=(i+.5)*e/2,q=e/4;strip(f,[at(R*.85,t-q),at(R*.92,t-q*.55),at(R*.95,t),at(R*.92,t+q*.55),at(R*.85,t+q)],R*.026,o)}
      if(double)for(let i=0;i<n;i++){const [a,b]=at(R*.72,(i+.5)*e+e/4);strip(f,bow(a,b,R*.055,0,360,6),R*.018,o)}})
  }
  item(['South transept','Südliches Querhaus'],['Built in the second half of the 13th century, after the north arm, and finished by Pierre de Montreuil. Its rose measures 13.10 metres and stands on a row of glass, so that almost the whole wall is a window.','In der zweiten Hälfte des 13. Jahrhunderts nach dem nördlichen Arm gebaut und von Pierre de Montreuil vollendet. Die Rose misst 13,10 Meter und steht auf einem Band aus Glas, sodass fast die ganze Wand ein Fenster ist.'],()=>arm(1))
  item(['North transept','Nördliches Querhaus'],['Built by Jean de Chelles from about 1250. The rose, 13.10 metres wide, still holds most of its glass of the 13th century. The portal led to the cloister of the canons.','Ab etwa 1250 von Jean de Chelles gebaut. Die 13,10 Meter weite Rose hat noch den größten Teil ihrer Scheiben aus dem 13. Jahrhundert. Das Portal führte zum Kreuzgang der Domherren.'],()=>arm(-1))

  /* ---- Roofs ---- */
  const q=(u,v,y)=>{const [x,z]=D(u,v);return [x,y,z]}
  for(const span of COVERED)k.using({span},()=>item(['Roof of oak and lead','Dach aus Eiche und Blei'],['The oak frame of the 13th century, called the forest, burnt on 15 April 2019. Carpenters built it again of oak, hewn by hand, and covered it with lead as before.','Der Dachstuhl aus Eiche aus dem 13. Jahrhundert, „der Wald“ genannt, verbrannte am 15. April 2019. Zimmerleute bauten ihn aus von Hand behauener Eiche nach und deckten ihn wieder mit Blei.'],()=>{
    const y=EAVE,h=7.9,w=8.8;lead(q(-53.4,h,y),q(-4.6,h,y),q(-4.6,0,RIDGE),q(-53.4,0,RIDGE));lead(q(-4.6,-h,y),q(-53.4,-h,y),q(-53.4,0,RIDGE),q(-4.6,0,RIDGE));lead(q(4.6,h,y),q(40,h,y),q(40,0,RIDGE),q(4.6,0,RIDGE));lead(q(40,-h,y),q(4.6,-h,y),q(4.6,0,RIDGE),q(40,0,RIDGE))
    for(const s of [1,-1]){const a=q(-w,s*24.6,y),b=q(-w,0,y),c=q(0,0,RIDGE),d=q(0,s*24.6,RIDGE),a1=q(w,s*24.6,y),b1=q(w,0,y);s>0?(lead(b,a,d,c),lead(a1,b1,c,d)):(lead(a,b,c,d),lead(b1,a1,d,c));comb(D(0,s*24),D(0,s*3.2))}
    const tip=q(40,0,RIDGE),edge=Array.from({length:11},(_,i)=>polar(8.1,90-i*18)).map(([x,z])=>[x,y,z]);for(let i=0;i<10;i++)lead(edge[i],edge[i+1],tip,tip,1.3)
    comb(D(-53.4,0),D(-3.2,0));comb(D(3.2,0),D(40,0));loose(IRON,()=>{const [x,z]=D(40,0);k.beam([x,RIDGE,z],[x,48.4,z],.16);k.beam([x-A*1.1,47,z-B*1.1],[x+A*1.1,47,z+B*1.1],.14);k.cone(x,z,.4,.1,RIDGE,RIDGE+.9,8)})
    // Dormers, and the clocks on both sides of the transept.
    const hat=(u,v,du,dv,size,y0)=>{const [x,z]=D(u,v),t=[du*A-dv*B,du*B+dv*A],e=[-t[1],t[0]],p=(a,b,c)=>[x+e[0]*a+t[0]*b,y0+c,z+e[1]*a+t[1]*b],r=size;loose(IRON,()=>{k.polygon([p(r,0,0),p(-r,0,0),p(-r,0,r*1.2),p(0,0,r*2.6),p(r,0,r*1.2)].reverse());for(const s of [-1,1]){const w=[p(s*r,0,0),p(s*r,-r*1.6,r*1.2),p(s*r,0,r*1.2)];k.polygon(w);k.polygon([...w].reverse())}});loose(LEAD,()=>{for(const s of [-1,1]){const w=[p(s*r*1.15,.15,r*1.1),p(s*r*1.15,-r*1.7,r*1.1),p(0,-r*3,r*2.7),p(0,.15,r*2.7)];k.quad(...w);k.quad(...[...w].reverse())}});return p}
    if(fine)for(const s of [1,-1]){for(const u of [-46.4,-40.5,-34.6,-28.7,-22.8,-17,12.5,18.5,24.2,30,35.6])hat(u,s*5.2,0,s,.42,37.6);const p=hat(9,s*16.4,1,0,1.15,35.4);loose('#e9e4d4',()=>k.polygon(Array.from({length:12},(_,i)=>p(Math.cos(-i/12*6.28319)*.75,.04,1.3+Math.sin(-i/12*6.28319)*.75)).reverse()));hat(-9,s*16.4,-1,0,1.15,35.4)}
  }))
  k.using({span:BURNT},()=>item(['Vaults after the fire','Gewölbe nach dem Brand'],['When the roof had burnt, the backs of the stone vaults lay open. Most of them held; at the crossing the falling spire broke through.','Nach dem Brand des Dachs lagen die Rücken der Steingewölbe frei. Die meisten hielten; in der Vierung schlug der stürzende Dachreiter durch.'],()=>{
    const hump=(u0,u1,v)=>{const r=[q(u0,v,33.6),q(u1,v,33.6),q(u1,-v,33.6),q(u0,-v,33.6)],c=q((u0+u1)/2,0,35.6);loose('#b9a98a',()=>r.forEach((a,i)=>k.polygon([a,r[(i+1)%4],c])),PAVING)},E=[-53.4,...NAVE,-6];for(let i=0;i<E.length-1;i++)hump(E[i],E[i+1],7.8);const C=[6,...CHOIR,40];for(let i=0;i<C.length-1;i++)hump(C[i],C[i+1],7.8)
    flat([D(40,7.8),...BOW.map(a=>polar(7.8,a)),D(40,-7.8)],34,'#b9a98a');for(const s of [1,-1])flat(s>0?[D(-8.7,25),D(8.7,25),D(8.7,5.5),D(-8.7,5.5)]:[D(-8.7,-5.5),D(8.7,-5.5),D(8.7,-25),D(-8.7,-25)],33.9,'#b9a98a')
    flat([D(-6,7.8),D(6,7.8),D(6,-7.8),D(-6,-7.8)],33.2,'#1d1a17',DARK)
  }))

  /* ---- Spires ---- */
  const octagon=(r,y0,y1,draw)=>{const [x,z]=D(0,0),p=prism(x,z,[[r,y0]],8);for(let i=0;i<8;i++)draw(p(i,r,y0),p(i+1,r,y0),i,p)}
  for(const span of SPIRE)k.using({span},()=>item(['Spire by Viollet-le-Duc','Dachreiter von Viollet-le-Duc'],['Inaugurated on 15 August 1859, of oak under lead, 96 metres high with its rooster. It fell in the fire of 2019 and was built again in the same form; cross and rooster went up on 16 December 2023. Sixteen statues, clad in copper and 3.40 metres tall, climb to it in four rows: the apostles and the symbols of the evangelists. Taken down for repair four days before the fire, they survived.','Am 15. August 1859 eingeweiht, aus Eiche unter Blei, mit dem Hahn 96 Meter hoch. Er stürzte beim Brand 2019 ein und wurde in derselben Form neu gebaut; Kreuz und Hahn kamen am 16. Dezember 2023 hinauf. Sechzehn 3,40 Meter hohe Statuen mit einer Haut aus Kupfer steigen in vier Reihen zu ihm empor: die Apostel und die Symbole der Evangelisten. Sie waren vier Tage vor dem Brand zur Reparatur abgenommen worden und blieben so erhalten.'],()=>{
    const [x,z]=D(0,0);paint(IRON,PLAIN,()=>{prism(x,z,[[3.7,36],[3.45,46.6],[4,46.7],[4,47.3],[3.3,47.35]],8,{cap:true});prism(x,z,[[1.5,47.3],[1.5,60]],8);prism(x,z,[[3.3,53.9],[3.75,54],[3.75,54.6],[2.8,54.7]],8,{cap:true});prism(x,z,[[2.7,59.2],[2.95,59.3],[2.95,59.7],[2,59.8],[1.75,62],[.28,89]],8)})
    loose('#454b52',()=>{octagon(3.62,0,0,(a,b,i,p)=>{if(fine)for(let j=0;j<5;j++)for(let h=0;h<2;h++){const g=(s,y)=>{const u=p(i,3.72-(y-36)*.024,y),v=p(i+1,3.72-(y-36)*.024,y);return u.map((w,e)=>w+(v[e]-w)*s)};k.beam(g(h?1:0,37+j*1.9),g(h?0:1,38.9+j*1.9),.07,.05)}})})
    loose(IRON,()=>{
      const story=(r,y0,y1,rise,gap)=>octagon(r,y0,0,(a,b,i,p)=>{
        const f=F([b[0],b[2]],[a[0],a[2]]),L=f.long,s=y1-rise;k.beam([a[0],y0,a[2]],[a[0],y1,a[2]],.42);if(!fine){strip(f,[[0,s],[L/2,y1],[L,s]],.3,0);return}
        for(const e of [.3,L-.3])k.beam(P(f,e,y0),P(f,e,s),.16);k.beam(P(f,L/2,y0),P(f,L/2,s-.2),.16);for(const o of [.05,-.2]){strip(f,[[.2,s],[L*.22,s+rise*.6],[L/2,y1-.1],[L*.78,s+rise*.6],[L-.2,s]],.2,o);for(const c of [L*.29,L*.71])strip(f,[[c-L*.19,s-.7],[c-L*.1,s-.2],[c,s],[c+L*.1,s-.2],[c+L*.19,s-.7]],.13,o);strip(f,bow(L/2,s+rise*.35,L*.15,0,360,8),.12,o)}
        rail(f,y0+.05,1,{o:.2,every:.5,ink:IRON});const [c,,d]=p(i,r+gap,0);pinnacle(c,d,.2,y0-1,y1+.4,y1+3,{ink:IRON});k.beam([a[0],y1-.2,a[2]],[c,y1-1,d],.14);k.beam([c,y0-.1,d],[c+(c-x)*.22,y0+.15,d+(d-z)*.22],.2)
      });story(3.2,47.3,53.9,1.9,.75);story(2.6,54.7,59.2,1.5,.7)
      const n=prism(x,z,[],8),R=y=>2-(y-59.8)*.0592;for(let i=0;i<8;i++){k.beam(n(i,2,59.8),n(i,.3,89),.17);if(fine){for(let j=0;j<20;j++){const y=61+j*1.4,a=n(i,R(y),y),b=n(i,R(y)+.42,y+.12),c=n(i,R(y)+.4,y+.42);k.beam(a,b,.11);k.beam(b,c,.13)}const a=n(i,2.75,59.6),b=n(i+1,2.75,59.6),t=[(a[0]+b[0])/2,64,(a[2]+b[2])/2];k.beam(a,t,.16);k.beam(b,t,.16);buds(a,t,5,.16);buds(b,t,5,.16);pinnacle(a[0],a[2],.2,59.6,63,67.4,{ink:IRON});const e=n(i,2,0);pinnacle(e[0],e[2],.14,62,66,69,{ink:IRON})}}
    })
    loose(GOLD,()=>{k.cone(x,z,.3,.8,88.7,89.3,10);k.cone(x,z,.8,.5,89.3,89.8,10)});loose(IRON,()=>{k.cone(x,z,.16,.09,89.6,95,6);k.beam([x-A*1.2,93.2,z-B*1.2],[x+A*1.2,93.2,z+B*1.2],.16);if(fine)for(const e of [-1,1]){k.beam([x+A*e*.8,92.7,z+B*e*.8],[x,91.8,z],.09);k.beam([x+A*e*.8,93.7,z+B*e*.8],[x,94.4,z],.09)}})
    loose(GOLD,()=>{k.cone(x,z,.05,.17,94.9,95.2,6);const p=(a,y)=>[x+A*a,y,z+B*a];k.beam(p(-.3,95.4),p(.25,95.5),.26,.32);k.beam(p(-.3,95.5),p(-.42,95.95),.16);k.beam(p(.2,95.5),p(.62,95.95),.14,.3)})
    for(const a of [-1,1])for(const b of [-1,1])for(let i=0;i<4;i++){const d=3.3+i*1.32,[x1,z1]=D(a*d,b*d),y=RIDGE-d*1.1;loose(IRON,()=>prism(x1,z1,[[.62,y-1.4],[.62,y+.9]],4,{cap:true}));figure(x1,y+.9,z1,3.4,{ink:BRONZE,turn:turn+90+Math.atan2(b,a)*57.29578,arm:i===3})}
  }))
  k.using({span:[-1e4,1790]},()=>item(['First spire','Erster Dachreiter'],['A bell tower of wood under lead rose over the crossing in the 13th century. Worn by wind, it was taken down at the end of the 18th century, and for more than sixty years the cathedral had none.','Über der Vierung stand seit dem 13. Jahrhundert ein Glockenturm aus Holz unter Blei. Vom Wind zermürbt, wurde er Ende des 18. Jahrhunderts abgetragen, und die Kathedrale blieb mehr als sechzig Jahre ohne.'],()=>{
    const [x,z]=D(0,0);paint('#777f86',PLAIN,()=>{prism(x,z,[[3.2,36],[2.9,47],[3.2,47.1],[3.2,47.5],[2.4,47.5]],8,{cap:true});prism(x,z,[[.7,47.5],[.7,54]],8);prism(x,z,[[2.6,53.6],[3,53.7],[3,54.1],[2.1,55.2],[1.5,59],[.1,79.6]],8)});loose('#6b7279',()=>octagon(2.6,47.5,0,(a,b,i,p)=>{k.beam(a,[a[0],53.7,a[2]],.34);const f=F([b[0],b[2]],[a[0],a[2]]),L=f.long;strip(f,[[0,51.8],[L*.25,53],[L/2,53.6],[L*.75,53],[L,51.8]],.24,0);k.beam([a[0],48.5,a[2]],[b[0],48.5,b[2]],.14)}))
    loose(GOLD,()=>k.cone(x,z,.35,.1,79.3,80,8));loose(IRON,()=>{k.beam([x,79.6,z],[x,83,z],.14);k.beam([x-A*.9,81.8,z-B*.9],[x+A*.9,81.8,z+B*.9],.12)})
  }))

  /* ---- West front ---- */
  const W=F(D(FRONT,-22),D(FRONT,22)),on=v=>v+22,ops=[]
  /** A portal: steps of its arch with statues on both sides, relief, two doors and a figure between them. */
  function portal(v,w,h,n,dw,spring,dh){
    const c=on(v),step=.42,rings=Array.from({length:n+1},(_,i)=>ogive(w-2*dw*i,spring,h-dh*i)),o=-n*step,iw=w-2*dw*n,last=rings.at(-1);ops.push(orders(W,c,0,rings,step))
    fill(W,c,0,last,o+.01,PALE);loose('#5f3d2a',()=>{for(const s of [-1,1])block(W,c+s*(iw/4+.12)-iw/4+.3,c+s*(iw/4+.12)+iw/4-.3,0,4.7,o+.12,o)},WOOD);small('#2f2a26',()=>{for(const s of [-1,1])for(const e of [-.7,.1,.9])strip(W,[[c+s*(iw/4+.12)-iw/4+.4,2.4+e*1.8],[c+s*(iw/4+.12)+iw/4-.4,2.4+e*1.8]],.12,o+.14)})
    loose(PALE,()=>{block(W,c-.3,c+.3,0,4.8,o+.5,o);block(W,c-iw/2,c+iw/2,4.75,5.05,o+.35,o)});figure(...W.at(c,o+.62).toSpliced(1,0,1.7),2.7)
    if(fine){loose(DEEP,()=>{for(const [y,r,g] of [[5.15,iw*.42,1],[6.4,iw*.36,1.1],[7.8,iw*.2,1.7]])for(let q=-r;q<=r+.01;q+=.46)k.cone(...W.at(c+q,o+.14),.17,.07,y,y+g,5,bare)
      // Small figures along the arches.
      for(let i=0;i<n;i++)for(let j=1;j<13;j++)for(const s of [-1,1]){const a=w/2-dw*(i+.5),t=j/13*Math.PI/3,x=s*(-a+2*a*Math.cos(t)),y=spring+(h-dh*(i+.5)-spring)*Math.sin(t)/.866;if(j<12||s>0)k.cone(...W.at(c+x,-(i+.75)*step),.15,.06,y-.25,y+.3,4,bare)}})
      loose(DEEP,()=>{for(const s of [-1,1])block(W,c+s*(w/2-dw*n/2)-dw*n/2,c+s*(w/2-dw*n/2)+dw*n/2,1.25,1.5,-.1,o)})}
    for(let i=0;i<n-(n>5?0:1);i++)for(const s of [-1,1])figure(...W.at(c+s*(w/2-dw*(i+.62)),-(i+.55)*step).toSpliced(1,0,1.55),2.75)
  }
  item(['Three portals','Drei Portale'],['Mary on the left, the Last Judgement in the middle, Saint Anne on the right, built from 1208 to 1225. Medieval believers read the Bible in these figures. Many statues of the jambs are of the 19th century, for the Revolution had destroyed the old ones.','Links Maria, in der Mitte das Jüngste Gericht, rechts die heilige Anna, gebaut 1208 bis 1225. An diesen Figuren lasen die Gläubigen des Mittelalters die Bibel. Viele Gewändestatuen stammen aus dem 19. Jahrhundert, denn die Revolution hatte die alten zerstört.'],()=>{
    portal(0,12.6,15,6,.6,5,.7);portal(-14.7,10.3,13,5,.56,4.9,.62);portal(14.7,10.3,13.6,5,.56,4.9,.68)
    const c=on(-14.7);loose(PALE,()=>{for(const s of [-1,1])k.beam(P(W,c+s*5.5,8.6,.1),P(W,c,14.9,.1),.3,.4)})
  })
  const sides=[-1,1]
  item(['West front','Westfassade'],['Built between about 1190 and 1250, 43.50 metres wide and 45 metres high without the towers. Four buttresses divide it upright, two galleries across, so that it falls into nearly equal squares.','Gebaut zwischen etwa 1190 und 1250, 43,50 Meter breit und ohne die Türme 45 Meter hoch. Vier Strebepfeiler teilen sie senkrecht, zwei Galerien quer, sodass fast gleiche Quadrate entstehen.'],()=>{
    for(const s of sides){const c=on(s*14.7),back=ogive(9.6,4.4,10);ops.push(orders(W,c,22.9,[ogive(10.4,4.4,10.5),ogive(10,4.4,10.25),back],.3))
      wall(W,0,0,[...sides.map(e=>orders(W,c+e*2.35,23,[ogive(4.1,3,5.9),ogive(3.3,3,5.4),ogive(2.5,3,4.9)],.35,{o:-.6})),orders(W,c,28.5,[wheel(1.75),wheel(1.45,.3)],.3,{o:-.6})],{ring:back.map(([a,b])=>[c+a,22.9+b]),o:-.6});for(const e of sides){const r=ogive(2.5,3,4.9);fill(W,c+e*2.35,23,r,-1.3,'#38404a',GLASS);small('#55585a',()=>{for(let y=23.6;y<27;y+=.62)strip(W,[[c+e*2.35-1.2,y],[c+e*2.35+1.2,y]],.05,-1.27);for(const q of [-.6,0,.6])strip(W,[[c+e*2.35+q,23],[c+e*2.35+q,27.2]],.05,-1.27)})}
      fill(W,c,28.5,wheel(1.5,.2),-.92,'#8f8674');loose(DEEP,()=>strip(W,bow(c,30.25,.45,0,360,8),.14,-.86));small(DEEP,()=>{for(let i=0;i<6;i++){const t=i*1.0472;strip(W,[[c+Math.cos(t)*.45,30.25+Math.sin(t)*.45],[c+Math.cos(t)*1.4,30.25+Math.sin(t)*1.4]],.12,-.86)}})
      small(PALE,()=>{for(const e of [-4.7,4.7])for(const t of [90,210,330])strip(W,bow(c+e+Math.cos(t/57.3)*.5,32.8+Math.sin(t/57.3)*.5,.45,0,360,7),.14,.05)});figure(...W.at(c,.9).toSpliced(1,0,22.7),2.6)}
    // Buttresses, each with a niche and its figure.
    for(const v of [-21.55,-7.85,7.85,21.55]){const c=on(v);paint(STONE,ASHLAR,()=>{for(const [y0,y1,o,w] of [[-1,16.4,2.2,1.25],[22,27.2,1.9,1.25],[27,31.8,1.5,1.2],[31.6,44.3,1.15,1.15]])block(W,c-w,c+w,y0,y1,o,-.1,o+(y0<0?.2:0))})
      fill(W,c,5.2,ogive(1.5,2.6,3.6),2.22,DEEP);figure(...W.at(c,2.35).toSpliced(1,0,5.4),2.7);loose(PALE,()=>{for(const [y,o] of [[8.7,2.6],[4.9,2.6]])block(W,c-1.2,c+1.2,y,y+.4,o,1);for(const e of [-1,1])k.beam(P(W,c+e*1.35,27.1,1.9),P(W,c,29.4,1.9),.3,.35);block(W,c-1.3,c+1.3,31.6,31.9,1.6,0)});small(PALE,()=>{for(const e of [-.75,0,.75])shaft(...W.at(c+e,1.2),.1,35.4,41);for(const e of [-.37,.37])strip(W,[[c+e-.37,41],[c+e,41.7],[c+e+.37,41]],.12,1.25);strip(W,bow(c,42.6,.5,0,360,8),.13,1.22)})}
    ops.push(orders(W,on(0),20.9,[wheel(6.3),wheel(5.8,.5),wheel(5.3,1),wheel(4.8,1.5)],.4));for(const e of [-5.3,5.3])small(PALE,()=>{for(const t of [90,210,330])strip(W,bow(on(e)+Math.cos(t/57.3)*.5,33.2+Math.sin(t/57.3)*.5,.45,0,360,7),.14,.05)})
    wall(W,0,0,ops,{ring:[[0,-1],[44,-1],[44,44.2],[27.8,44.2],[27.8,35.2],[16.2,35.2],[16.2,44.2],[0,44.2]]});ledge(W,34.7,{h:.6,out:1.6});brackets(W,34.7,{out:1.2,h:.5})
  })
  item(['West rose','Westrose'],['Window of the 13th century, 9.70 metres wide. Before it stand Mary with the Child and two angels; from below, the rose looks like their halo.','Fenster des 13. Jahrhunderts, 9,70 Meter weit. Davor stehen Maria mit dem Kind und zwei Engel; von unten wirkt die Rose wie ihr Heiligenschein.'],()=>{rose(W,on(0),27.2,4.8,-1.3,false);for(const [v,h] of [[0,3.2],[-1.6,2.6],[1.6,2.6]])figure(...W.at(on(v),1.5).toSpliced(1,0,22.6),h)})
  for(const span of [[-1e4,1792],[1793,1859],[1860,1e4]])k.using({span},()=>item(['Gallery of Kings','Königsgalerie'],['Twenty-eight kings of Judah, ancestors of Mary. In the Revolution people took them for kings of France, and their heads were struck off. The figures of today were carved in the workshop of Viollet-le-Duc in the 19th century.','Achtundzwanzig Könige von Juda, Vorfahren Marias. In der Revolution hielt man sie für Könige von Frankreich und schlug ihnen die Köpfe ab. Die heutigen Figuren entstanden im 19. Jahrhundert in der Werkstatt von Viollet-le-Duc.'],()=>{
    loose(PALE,()=>{block(W,-1,45,15.9,16.6,2.9,-.1,2.2);block(W,-1,45,20.8,21.4,3,-.1,2.6);for(let i=0;i<=28;i++)shaft(...W.at(-.7+i*45.4/28,2.6),.1,16.6,20.2);for(let i=0;i<28;i++){const c=-.7+(i+.5)*45.4/28;strip(W,[[c-.8,20.2],[c-.45,20.6],[c,20.75],[c+.45,20.6],[c+.8,20.2]],.14,2.65)}});rail(W,21.4,1.25,{a:-1,b:45,o:2.7,every:.8})
    paint(DEEP,ASHLAR,()=>k.quad(P(W,-.8,16.5,1),P(W,44.8,16.5,1),P(W,44.8,20.9,1),P(W,-.8,20.9,1)));loose(DEEP,()=>{for(const [a,b] of [[-1,.02],[43.98,45]])block(W,a,b,15.9,21.4,2.6,-1)})
    if(span[0]!==1793)for(let i=0;i<28;i++)figure(...W.at(-.7+(i+.5)*45.4/28,2.25).toSpliced(1,0,16.6),3.4,{ink:'#e6dcc6'})
  }))
  item(['Great gallery','Große Galerie'],['Slender double columns stand free before the towers and carry a walk. Between the towers one sees the sky through them.','Schlanke Doppelsäulen stehen frei vor den Türmen und tragen einen Umgang. Zwischen den Türmen sieht man durch sie den Himmel.'],()=>{
    for(const [a,b,n] of [[on(-20.4),on(-9),6],[on(-6.7),on(6.7),8],[on(9),on(20.4),6]])arcade(W,a,b,n,35.3,40.9,43.7);loose(PALE,()=>{block(W,-.9,44.9,43.7,44.6,1.7,-1.6,1.2)});brackets(W,43.8,{out:1.5,h:.45});rail(W,44.6,1.35,{a:-.9,b:44.9,o:1.5})
    for(const s of sides){const c=on(s*14.4);loose('#2a2320',()=>{for(const e of [-3.6,-2.2,2.2,3.6])block(W,c+e-.22,c+e+.22,36,39,.03);for(const e of [-2.9,2.9])k.polygon(bow(c+e,41,.7,0,330,11).map(([a,b])=>P(W,a,b,.03)))},DARK)}
  })

  /* ---- Towers ---- */
  const tower=s=>{
    const lower=along(FRONT,-53.4,22,s),rear=s>0?F(D(-53.4,22),D(-53.4,5.8)):F(D(-53.4,-5.8),D(-53.4,-22)),inner=s>0?F(D(-53.4,5.8),D(FRONT,5.8)):F(D(FRONT,-5.8),D(-53.4,-5.8)),L=lower.long
    const dark=f=>c=>orders(f,c,35.6,[ogive(1.5,4,5.6),ogive(1.2,4,5.3)],.4)
    wall(lower,-1,44.2,[3.7,12.4].flatMap(u=>[light(lower,u,23.4,1.9,5.6,1,{rose:false})]).concat([4.6,6.6,9.4,11.4].map(dark(lower))));wall(rear,13,44.2,[light(rear,rear.long/2,24.6,2.4,6.4,1,{rose:false})]);wall(inner,34,44.2,[3.6,8.1,12.6].map(dark(inner)));loose('#1f1b18',()=>{for(const u of [4.6,6.6,9.4,11.4])k.polygon(ogive(1.3,4,5.4).map(([a,b])=>P(lower,u+a,35.6+b,-.38)));for(const u of [3.6,8.1,12.6])k.polygon(ogive(1.3,4,5.4).map(([a,b])=>P(inner,u+a,35.6+b,-.38)))},DARK)
    for(const u of [1.35,L-1.35]){paint(STONE,ASHLAR,()=>{for(const [y0,y1,o] of [[-1,26.6,2.6],[26.4,33.6,1.7],[33.4,44.3,1]])block(lower,u-1.35,u+1.35,y0,y1,o,-.1,o+(y0<0?.3:0))});loose(PALE,()=>{for(const [y,o,h] of [[26.6,2.6,2.4],[33.6,1.7,1.4]]){const p=(a,q,b)=>P(lower,u+a,b,q);for(const e of [-1,1]){const r=[p(e*1.5,o+.1,y),p(e*1.5,.2,y),p(0,.2,y+h),p(0,o+.1,y+h)];k.quad(...(e>0?r:r.reverse()))}k.polygon([p(-1.5,o+.1,y),p(1.5,o+.1,y),p(0,o+.1,y+h)])}})}
    // The stairs, eight-sided under a pyramid of stone.
    const [x,z]=D(-61.6,s*22.4);paint(STONE,ASHLAR,()=>{prism(x,z,[[2.3,-1],[2.1,31.6]],8);prism(x,z,[[2.4,31.6],[2.4,32.1],[2.1,32.2],[.05,37.4]],8)});small('#2a2320',()=>{const [a,b]=lower.at(8,2.48);for(const y of [7,13,19,25])k.beam([a,y,b],[a,y+1.1,b],.2,.1)})
    for(const f of [lower,rear,inner]){ledge(f,34.7,{h:.6,out:.7,a:f===lower?-1:0});ledge(f,43.7,{h:.9,out:1.1});rail(f,44.6,1.35,{o:.9})}ledge(lower,21.2,{h:.4,out:.4});ledge(lower,15.9,{h:.4,out:.4})
    arcade(lower,2.9,L-2.9,6,35.3,40.9,43.7,{o:.6})
    flat([D(FRONT,s*5.8),D(FRONT,s*22),D(-53.4,s*22),D(-53.4,s*5.8)].sort(()=>0).slice()[s>0?'slice':'reverse'](),44.3,DEEP)
    // The storey of the bells: two tall openings to each side.
    const V=s*14.4,U=-62,r=7.1,box=(e,c=r)=>[[U-c-e,V+c+e],[U+c+e,V+c+e],[U+c+e,V-c-e],[U-c-e,V-c-e]].map(q=>D(...q)),ring=box(0),fs=ring.map((a,i)=>F(a,ring[(i+1)%4]))
    for(const f of fs){const c=f.long/2,rings=[[4.3,15.9],[3.7,15.2],[3.1,14.5],[2.45,13.8]].map(([w,h])=>ogive(w,11.6,h))
      wall(f,44,65,[-2.35,2.35].map(e=>orders(f,c+e,46.4,rings,.42)));for(const e of [-2.35,2.35]){fill(f,c+e,46.4,rings.at(-1),-1.75,'#17130f',DARK);loose('#3d3833',()=>{for(let y=47.2;y<58.6;y+=fine?1.25:2.5)k.quad(P(f,c+e-1.25,y,-1.25),P(f,c+e+1.25,y,-1.25),P(f,c+e+1.25,y+.75,-1.7),P(f,c+e-1.25,y+.75,-1.7))},WOOD)}
      loose(PALE,()=>{shaft(...f.at(c,.12),.2,46.4,58);if(fine)for(const e of [-4.55,4.55])shaft(...f.at(c+e,.12),.2,46.4,58);for(const e of [-2.35,2.35])strip(f,ogive(4.7,11.6,16.3).slice(2).map(([a,b])=>[c+e+a,46.4+b]),.34,.12);block(f,-.2,f.long+.2,45.9,46.4,.35)})
      // Buttresses at the corners with buds on their edges.
      for(const e of [1.05,f.long-1.05]){paint(STONE,ASHLAR,()=>block(f,e-1.05,e+1.05,44,61.6,1.05,-.1));gable(f,e,1.15,61.4,64.2,{o:1.05,w:.3});loose(PALE,()=>{for(const q of [-.95,.95])buds(P(f,e+q,46.5,1.1),P(f,e+q,61.4,1.1),12,.24);if(fine)for(const q of [-.45,.1])shaft(...f.at(e+q+.17,1.08),.12,46,60.4)})}
      brackets(f,65.2,{out:.8,h:.9,every:.75});ledge(f,64.9,{h:.5,out:.8,a:-.7,b:f.long+.7});ledge(f,66.2,{h:.6,out:1.15,a:-1,b:f.long+1});paint(PALE,ASHLAR,()=>block(f,-.6,f.long+.6,65.4,66.3,.6,-.2));rail(f,66.8,1.35,{o:1,a:-.9,b:f.long+.9,every:.85});loose(PALE,()=>{for(const e of [3.2,f.long-3.2])k.beam(P(f,e,66.4,1),P(f,e,66.9,2.6),.26)})}
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){const [x1,z1]=D(U+a*7.2,V+b*7.2);paint(STONE,ASHLAR,()=>prism(x1,z1,[[1.05,44],[1.05,64.8]],8));loose(PALE,()=>{prism(x1,z1,[[1.05,64.6],[1.75,65.3],[1.75,66.2],[2.1,66.3],[2.1,66.9]],8,{cap:true});prism(x1,z1,[[1.9,66.9],[1.9,68.1],[1.6,68.1],[1.6,67]],8)})}
    flat(box(.8),66.75,DEEP);k.using({ink:LEAD,kind:PLAIN,loose:'roof'},()=>prism(...D(U,V),[[6.4,67],[.05,69.8]]));const [x2,z2]=D(U+5.6,V+s*5.6);paint(STONE,ASHLAR,()=>prism(x2,z2,[[1.25,66],[1.25,69],[1.45,69.1],[1.45,69.4],[.05,72.2]],8));loose(PALE,()=>k.cone(x2,z2,.08,.22,72,72.5,5))
  }
  item(['North tower','Nordturm'],['Built between 1225 and 1250, 69 metres high and a little wider than its twin.','Zwischen 1225 und 1250 gebaut, 69 Meter hoch und ein wenig breiter als sein Zwilling.'],()=>tower(-1))
  item(['South tower','Südturm'],['Built between 1225 and 1250, 69 metres high. The great bell Emmanuel hangs here, over 13 tonnes in weight and in its place since 1686.','Zwischen 1225 und 1250 gebaut, 69 Meter hoch. Hier hängt seit 1686 die große Glocke Emmanuel, über 13 Tonnen schwer.'],()=>tower(1))
  // Between the towers: the floor behind the gallery and the gable of the nave.
  flat([D(FRONT,5.8),D(-53.4,5.8),D(-53.4,-5.8),D(FRONT,-5.8)],35.1,DEEP);{const g=F(D(-53.4,-7.9),D(-53.4,7.9)),t=[[0,34],[15.8,34],[7.9,44.2]];paint(STONE,ASHLAR,()=>{k.polygon(t.map(([a,b])=>P(g,a,b)));k.polygon([...t].reverse().map(([a,b])=>P(g,a,b,-.5)))});loose(PALE,()=>{for(const e of [-1,1])k.beam(P(g,7.9+e*8,34,-.25),P(g,7.9,44.4,-.25),.7,.35)})}
  k.using({span:[1850,1e4]},()=>item(['Chimeras','Chimären'],['Viollet-le-Duc and his sculptors invented these beasts and birds for the walk around the towers in the 19th century. They are not medieval, unlike some of the gargoyles that throw the rain off the walls.','Diese Tiere und Vögel am Umgang der Türme erfanden Viollet-le-Duc und seine Bildhauer im 19. Jahrhundert. Sie sind nicht mittelalterlich, anders als manche Wasserspeier, die den Regen von den Mauern halten.'],()=>small('#a89a80',()=>{
    const beast=(f,u,o,y)=>{const p=(a,h,b)=>P(f,u+a,y+h,o+b);k.beam(p(0,0,-.3),p(0,.95,.15),.5,.45);k.beam(p(0,.95,.1),p(0,1.25,.6),.34,.32);for(const s of [-1,1]){k.beam(p(s*.2,.75,.05),p(s*.24,.05,.45),.15);k.beam(p(s*.12,1.3,.2),p(s*.2,1.62,.1),.1);k.beam(p(s*.2,.9,-.2),p(s*.5,1.3,-.5),.09,.4)}}
    for(const v of [-22.6,-20.4,-9,-6.7,6.7,9,20.4,22.6])beast(W,on(v),1.45,45.95)
    for(const s of sides){const f=along(FRONT,-53.4,22,s);for(const u of [2.6,8.1,13.6])beast(f,u,.85,45.95)}
  })))
}
