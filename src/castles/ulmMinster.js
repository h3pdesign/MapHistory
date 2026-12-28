import {F,spot} from './timber.js'
import {mason} from './facade.js'
import {abbey} from './abbey.js'
import {ASHLAR,BRICK,PAVING,PLAIN,TILES,WOOD} from './kit.js'

// Ulm Minster, drawn along its own axis: u to the choir, v to the south, metres from the middle of the great tower. Outlines, eaves, ridges, piers and
// the two smaller towers from the survey of Baden-Württemberg; the great tower storey by storey from an old measured elevation of its west front, by scale.
const STONE='#b7ab94',PALE='#c3b7a0',DEEP='#9d917c',BRICKS='#b08a72',COPPER='#83968a',TILE='#775246',A=.99978,B=-.0211
export const D=(u,v)=>[24.6+u*A-v*B,-168.75+u*B+v*A]
const PIERS=[-9.3,-.6,7.8,17.4,26.9,34.2,41.6,48.8,55.9,63.2,70.4,77.6,85.1],NAVE=PIERS.slice(3),OLD=[-1e4,1849],LATE=[1870,1e4],STUBS=[-1e4,1876],SMALL=[1880,1e4],LOW=[-1e4,1884],GREAT=[1890,1e4]
const bare={under:false,over:false},rad=57.29578

export function minster(k){
  const m=mason(k,{stone:STONE,trim:PALE}),ab=abbey(k,()=>0,{stone:STONE,trim:PALE,tile:TILE,bar:'#57534d'}),{block,wall,light,slab}=ab,P=(f,u,y,o=0)=>spot(f,u,o,y),at=(u,v,y)=>{const [x,z]=D(u,v);return [x,y,z]}
  // Openwork of the spires counts as part of the church, so that it stands in the small picture on the map.
  let free=true
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),loose=(ink,draw,kind=PLAIN)=>k.using({ink,kind,loose:free},draw),item=(name,text,draw)=>k.using({item:{name,text}},draw)
  /** A face along the church seen from outside, s 1 south, -1 north; on(u) its place there. */
  const along=(u0,u1,v,s)=>{const f=s>0?F(D(u0,v),D(u1,v)):F(D(u1,-v),D(u0,-v));f.on=u=>s>0?u-u0:u1-u;return f}
  const box=(u0,u1,v0,v1)=>[D(u0,v1),D(u1,v1),D(u1,v0),D(u0,v0)]
  /** A bar without ends: three sides when thin, else four. */
  function rod(a,b,w=.2,h=w){
    const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d)||1,u=d.map(v=>v/l),g=Math.hypot(u[0],u[2]),s=g>.05?[-u[2]/g,0,u[0]/g]:[1,0,0],t=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]],c=Math.max(w,h)<.36?[[-1.1,-.7],[1.1,-.7],[0,1.2]]:[[-1,-1],[1,-1],[1,1],[-1,1]],p=(q,[i,j])=>q.map((v,k)=>v+s[k]*w/2*i+t[k]*h/2*j)
    c.forEach((e,i)=>{const q=c[(i+1)%c.length];k.quad(p(a,q),p(a,e),p(b,e),p(b,q),[[0,0],[0,w],[l,w],[l,0]])})
  }
  const strip=(f,list,w,o)=>{for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];k.quad(P(f,a[0]-n[0],a[1]-n[1],o),P(f,b[0]-n[0],b[1]-n[1],o),P(f,b[0]+n[0],b[1]+n[1],o),P(f,a[0]+n[0],a[1]+n[1],o))}}
  const bars=(f,list,w,o)=>{for(let i=1;i<list.length;i++)rod(P(f,...list[i-1],o),P(f,...list[i],o),w,w)}
  /** The two arcs of a pointed arch, w wide, from its foot up. */
  const ogive=(c,y,w,n=3,h=.866)=>[...Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/3;return [c+w/2-w*Math.cos(t),y+w*h*Math.sin(t)/.866]}),...Array.from({length:n},(_,i)=>{const t=(n-1-i)/n*Math.PI/3;return [c-w/2+w*Math.cos(t),y+w*h*Math.sin(t)/.866]})]
  const circle=(c,y,r,n=8)=>Array.from({length:n+1},(_,i)=>[c+r*Math.cos(i/n*6.28319),y+r*Math.sin(i/n*6.28319)])
  /** Blind tracery: n fields between thin shafts, each under a pointed arch. */
  const fields=(f,a,b,y0,y1,n,{o=.12,w=.17}={})=>loose(PALE,()=>{const e=(b-a)/n;for(let i=0;i<=n;i++)block(f,a+i*e-w/2,a+i*e+w/2,y0,y1,o+.05,-.02);for(let i=0;i<n;i++)strip(f,ogive(a+(i+.5)*e,y1-e,e*.94,2),w*.8,o)})
  const ledge=(f,y,{a=0,b=f.long,h=.35,out=.3,ink=PALE}={})=>loose(ink,()=>block(f,a,b,y,y+h,out,-.08,out*.4))
  /** Buds along an edge in space. */
  const buds=(a,b,n,s)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,[x,y,z]=a.map((v,j)=>v+(b[j]-v)*t);k.cone(x,z,s,.03,y,y+s*2,3,bare)}}
  const flower=(x,y,z,s)=>{k.cone(x,z,s*.25,s*.25,y,y+s*2.2,3,bare);k.cone(x,z,s*.3,s*1.1,y+s*.7,y+s*1.1,4,bare);k.cone(x,z,s*1.1,s*.2,y+s*1.1,y+s*1.5,4,bare);k.cone(x,z,s*.6,.03,y+s*2.1,y+s*2.9,4,bare)}
  /** A pinnacle: half its width, foot, top of the shaft, tip. */
  const spike=(u,v,s,y0,y1,tip,{turn=0,ink=PALE,n=5}={})=>{
    const c=Math.cos(turn/rad),q=Math.sin(turn/rad),ring=(r,y)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>at(u+(a*c-b*q)*r,v+(a*q+b*c)*r,y)),levels=[[s,y0],[s,y1],[s*1.3,y1+.15],[s*1.3,y1+.4],[s*.9,y1+.42]].map(l=>ring(...l)),top=at(u,v,tip)
    loose(ink,()=>{for(let l=1;l<levels.length;l++)for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(levels[l-1][i],levels[l-1][j],levels[l][j],levels[l][i])}const r=levels.at(-1);for(let i=0;i<4;i++){k.polygon([r[i],r[(i+1)%4],top]);if(n)buds(r[i],top,Math.ceil(n*.7),.13+s*.17)}flower(top[0],tip-.5,top[2],Math.min(.45,.18+s*.3))})
  }
  /** An ogee gable: half its width, foot, tip. */
  const gable=(f,c,r,y0,y1,{o=.3,w=.26,n=5}={})=>loose(PALE,()=>{for(const s of [-1,1]){const l=[[c+s*r,y0],[c+s*r*.55,y0+(y1-y0)*.42],[c+s*r*.16,y0+(y1-y0)*.74],[c,y1]];bars(f,l,w,o);for(let i=1;i<4;i++)buds(P(f,...l[i-1],o),P(f,...l[i],o),Math.ceil(n/3),.2)}flower(...(([x,z])=>[x,y1-.2,z])(f.at(c,o)),.34)})
  /** A pierced parapet between a and b. */
  const rail=(f,y,h=1.2,{a=0,b=f.long,o=.3,every=1.5}={})=>loose(PALE,()=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;block(f,a,b,y,y+.2,o+.06,o-.28);block(f,a,b,y+h-.2,y+h,o+.06,o-.28);for(let i=0;i<=n;i++){const c=Math.max(a+.1,Math.min(b-.1,a+i*e));block(f,c-.1,c+.1,y+.15,y+h-.15,o,o-.2)}for(let i=0;i<n;i++)bars(f,circle(a+(i+.5)*e,y+h/2,h*.29,6),.1,o-.1)})
  const roof=(list,ink,kind=TILES)=>slab(list,{ink,kind,thick:.2})

  /* ---- Aisles ---- */
  item(['Aisles','Seitenschiffe'],['Brick walls between piers of sandstone. Burkhard Engelberg set a row of slim columns into each of the two wide aisles from 1502 to 1507. Since then the Minster has had five naves, and its vaults have been safe.','Wände aus Backstein zwischen Pfeilern aus Sandstein. Burkhard Engelberg stellte von 1502 bis 1507 in jedes der beiden breiten Seitenschiffe eine Reihe schlanker Säulen. Seitdem hat das Münster fünf Schiffe, und seine Gewölbe stehen sicher.'],()=>{for(const s of [1,-1]){
    const f=along(-11,85,26,s),mids=PIERS.slice(1).map((u,i)=>[(u+PIERS[i])/2,u-PIERS[i]]),door=[3,11]
    wall(f,-1,22,mids.flatMap(([u,w],i)=>light(f,f.on(u),door.includes(i)?12.2:7.4,Math.min(3.6,w-3),door.includes(i)?7.4:12.2,{n:3,rows:4,deep:.7})),{ink:BRICKS,kind:BRICK})
    ledge(f,21.6,{h:.6,out:.5});ledge(f,6.2,{h:.3,out:.25});loose(PALE,()=>block(f,0,f.long,-1,1.4,.3))
    loose(DEEP,()=>{for(const [u,w] of mids){strip(f,ogive(f.on(u),16.2,Math.min(4.6,w-2.2),4,.95),.3,.1);const e=(w-1.8)/5;for(let j=0;j<5;j++)strip(f,ogive(f.on(u)+(j-2)*e,20.6,e*.92,2),.12,.12)}})
    roof([at(-11,s*26.2,22.4),at(85,s*26.2,22.4),at(85,s*9.6,31.7),at(-11,s*9.6,31.7)],COPPER,PLAIN)
    loose('#74877b',()=>{for(let u=-10;u<85;u+=2.4)rod(at(u,s*26,22.75),at(u,s*9.8,31.9),.09,.1)})
    for(const [i,u] of PIERS.entries()){
      const c=f.on(u);ab.pier(f,c,1.75,[[6.4,3.7],[14.4,3.3],[20.6,2.9]],{y0:-1})
      loose(PALE,()=>{for(const [y0,y1,o] of [[7,14,3.32],[15.4,20.4,2.92]]){for(const e of [-.62,0,.62])block(f,c+e-.06,c+e+.06,y0,y1,o+.1,o-.05)}})
      spike(u,s*28.1,.55,18,23,28,{n:4});k.using({span:LATE},()=>{spike(u,s*25.4,.8,21,33.2,41.5,{n:7});fields(along(u-.8,u+.8,26.2,s),0,1.6,24,32,2,{w:.12})})
      if(i<PIERS.length-1&&door.includes(i)){const [q]=mids[i],e=f.on(q),g=F(f.at(e-3,3.2),f.at(e+3,3.2))
        // The portals stand between two piers under a small roof.
        wall(g,-1,10.2,[[g.at(3),0,'pointed',3.8,7.4,2.6,'dark']]);for(const y of [9.8])ledge(g,y);loose(PALE,()=>{for(const r of [4.2,4.8,5.4])strip(g,ogive(3,3.9,r,5),.2,.1)});gable(g,3,2.6,6.4,11.4,{n:9})
        roof([P(g,-.2,10.1,.3),P(g,6.2,10.1,.3),P(g,6.2,12,-3.2),P(g,-.2,12,-3.2)],TILE);loose('#6b4c36',()=>block(g,1.4,4.6,0,4.8,-2.2,-2.4),WOOD)}
    }
    // The west end beside the great tower: its wall rises with the roof.
    const w=s>0?F(D(-11,13),D(-11,26)):F(D(-11,-26),D(-11,-13)),h=u=>s>0?u:13-u,o=w,ring=s>0?[[0,-1],[13,-1],[13,22.4],[0,29.7]]:[[0,-1],[13,-1],[13,29.7],[0,22.4]]
    wall(w,0,0,[...light(w,h(4.8),8,3.2,12,{n:3,rows:4,deep:.7}),[w.at(h(4.8)),0,'pointed',2.2,5.4,.9,'door']],{ink:BRICKS,kind:BRICK,ring});loose(PALE,()=>{for(const r of [2.7,3.3])strip(o,ogive(h(4.8),3.4,r,5),.22,.1);rod(P(w,h(13),22.7,.1),P(w,h(0),30,.1),.7,.4);buds(P(w,h(12.6),23,.2),P(w,h(1),29.6,.2),10,.3)})
    const e=s>0?F(D(85,26),D(85,13)):F(D(85,-13),D(85,-26)),low=[[0,-1],[13,-1]];wall(e,0,0,[],{ink:BRICKS,kind:BRICK,ring:[...low,...s>0?[[13,29.7],[0,22.4]]:[[13,22.4],[0,29.7]]]})
    const g=along(-15,-11,26,s);paint(STONE,ASHLAR,()=>{k.solid(box(-15,-10.9,...s>0?[24.4,26.2]:[-26.2,-24.4]),-1,20.6)});fields(g,.4,3.6,7,20,2);spike(-13.6,s*25.3,.6,20.6,24,29.5)
  }})

  /* ---- Nave ---- */
  item(['Nave','Mittelschiff'],['Vaulted in 1471, about 41 metres above the floor. The half arches that prop it were not built until 1856 to 1870, under Ferdinand Thrän.','1471 eingewölbt, rund 41 Meter über dem Boden. Die halben Bögen, die es stützen, kamen erst von 1856 bis 1870 unter Ferdinand Thrän dazu.'],()=>{
    for(const s of [1,-1]){
      const f=along(12,85,9.6,s);wall(f,30,43,NAVE.slice(1).map((u,i)=>light(f,f.on((u+NAVE[i])/2),32.8,3.9,7.4,{n:3,deep:.7,rows:3})).flat(),{ink:BRICKS,kind:BRICK})
      ledge(f,41.2,{h:.4,out:.4});rail(f,41.6,1.4,{o:.45,every:1.6});loose(PALE,()=>{for(const [i,u] of NAVE.slice(1).entries())strip(f,ogive(f.on((u+NAVE[i])/2),36.9,5,4,.8),.35,.1)})
      for(const u of NAVE.slice(0,-1))k.using({span:LATE},()=>{
        const [x,z]=D(u,s*9.6),[a,b]=D(u,s*10.6),d=[a-x,b-z],arc=Array.from({length:8},(_,i)=>{const t=i/7;return [15.6*t,38.2-14.2*t*t*.72-1.6*t]}),g={x,z,ux:d[0],uz:d[1]}
        paint(STONE,ASHLAR,()=>k.plate(g,[...arc,...[...arc].reverse().map(([p,y])=>[p,y+.75])],[],.75));loose(PALE,()=>{const on=(p,y)=>[x+d[0]*p,y,z+d[1]*p],top=p=>41-p*.72;rod(on(0,top(0)),on(15.6,top(15.6)),.8,.5);for(let i=1;i<7;i++){const [p,y]=arc[i];rod(on(p,y+.6),on(p-.5,top(p-.5)),.3,.3)}buds(on(.6,top(0)),on(15,top(15)),15,.24)})
        spike(u,s*10.1,.42,38,43.6,49.2,{n:4})
      })
    }
    roof([at(12,10,42.9),at(85,10,42.9),at(85,0,55.4),at(12,0,55.4)],TILE);roof([at(85,-10,42.9),at(12,-10,42.9),at(12,0,55.4),at(85,0,55.4)],TILE);loose('#6f4337',()=>rod(at(12,0,55.7),at(85,0,55.7),.45,.35))
    // The gable above the choir, and the sparrow of copper on the ridge.
    const e=F(D(85.2,10),D(85.2,-10));wall(e,0,0,[],{ink:BRICKS,kind:BRICK,ring:[[0,30],[20,30],[20,43],[10,56.4],[0,43]]});loose(PALE,()=>{for(const q of [0,20]){rod(P(e,q,43.2),P(e,10,56.7),.7,.45);buds(P(e,q,43.4),P(e,10,57),9,.3)}})
    k.using({span:[1858,1e4],ink:'#c9a24a',kind:PLAIN,loose:true},()=>{const q=(a,y)=>at(48+a,0,56.2+y);rod(q(0,-.4),q(0,.3),.12);rod(q(-.5,.5),q(.4,.7),.5,.5);rod(q(.35,.95),q(.75,1.05),.36,.36);rod(q(-.5,.6),q(-1.1,.9),.3,.12);rod(q(.8,1.05),q(1.7,1.1),.06)})
  })

  /* ---- Choir ---- */
  const polar=(r,a)=>[107.6+r*Math.cos(a/rad),r*Math.sin(a/rad)],BOW=[90,54,18,-18,-54,-90]
  item(['Choir','Chor'],['Begun in 1377 under Heinrich Parler the Elder and vaulted in 1449. Jörg Syrlin the Elder carved its stalls from 1469 to 1474.','1377 unter Heinrich Parler dem Älteren begonnen und 1449 eingewölbt. Jörg Syrlin der Ältere schnitzte von 1469 bis 1474 das Gestühl.'],()=>{
    const faces=[...BOW.slice(1).map((a,i)=>F(D(...polar(9.2,BOW[i])),D(...polar(9.2,a)))),along(97,107.6,9.2,1),along(97,107.6,9.2,-1)]
    faces.forEach((f,i)=>{const c=i>4?[f.long*.27,f.long*.73]:[f.long/2];wall(f,-1,32.4,c.flatMap(u=>light(f,u,6.4,3,19.8,{n:3,rows:7,deep:.8})));ledge(f,5.6);ledge(f,27);ledge(f,31.6,{h:.7,out:.45});fields(f,.2,f.long-.2,27.4,31.4,Math.round(f.long/1.1));loose(PALE,()=>block(f,0,f.long,-1,1.6,.3))})
    for(const a of BOW.slice(1,-1)){const [u,v]=polar(10.4,a),t=a;for(const [r,h,s] of [[10.9,8,1.35],[10.6,20,1.15],[10.2,29.8,.9]]){const [p,q]=polar(r,a);paint(STONE,ASHLAR,()=>k.solid([[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>D(p+(i*Math.cos(t/rad)*1.3-j*Math.sin(t/rad)*.6)*s,q+(i*Math.sin(t/rad)*1.3+j*Math.cos(t/rad)*.6)*s)),h>8?h-12:-1,h))}spike(u,v,.55,29.4,34,40,{turn:a})}
    for(const s of [1,-1])for(const u of [102.2,107.3]){const f=along(u-1,u+1,9.2,s);ab.pier(f,1,1.35,[[8,2.6],[20,2.1],[29.8,1.5]],{y0:-1});spike(u,s*10.2,.55,29.4,34,40)}
    const e=[at(85,9.6,32.4),at(107.6,9.6,32.4),...BOW.slice(1,-1).map(a=>at(...polar(9.7,a),32.4)),at(107.6,-9.6,32.4),at(85,-9.6,32.4)],r0=at(85,0,48),r1=at(107.6,0,48)
    roof([e[0],e[1],r1,r0],TILE);for(let i=1;i<6;i++)roof([e[i],e[i+1],r1],TILE);roof([e[6],e[7],r0,r1],TILE);loose('#6d675c',()=>{const [x,,z]=r1;rod([x,47.8,z],[x,52,z],.12);rod([x-.7,51,z],[x+.7,51,z],.1)})
  })
  item(['Chapels and sacristy','Kapellen und Sakristei'],['The small chapel of the Besserer family stands south of the choir, the sacristy north of it.','Südlich des Chors steht die kleine Kapelle der Familie Besserer, nördlich die Sakristei.'],()=>{
    for(const [u0,u1,v0,v1,y,h] of [[97.4,103.6,9.2,17,9.8,13],[97.8,106.8,-19.2,-9.2,12,15]]){const c=box(u0,u1,v0,v1),fs=ab.sides(c);for(const f of fs){wall(f,-1,y,light(f,f.long/2,2.6,1.6,5.4,{n:2}));ledge(f,y-.4)}const a=c.map(q=>[q[0],y,q[1]]),[x,z]=D(u0,(v0+v1)/2),t=[x,h,z];roof([a[0],a[1],t],TILE);roof([a[1],a[2],t],TILE);roof([a[2],a[3],t],TILE)}
  })

  item(['Chapel by the south tower','Anbau am Südturm'],['A tall annex under a lean-to roof between aisle and choir tower.','Ein hoher Anbau unter einem Pultdach zwischen Seitenschiff und Chorturm.'],()=>{
    const [f,e]=[F(D(85,25.8),D(97.4,25.8)),F(D(97.4,25.8),D(97.4,19))];wall(f,-1,24.6,[...light(f,4.4,7,2.6,12,{n:2,rows:4}),...light(f,9,7,2.6,12,{n:2,rows:4})]);wall(e,0,0,[],{ring:[[0,-1],[6.8,-1],[6.8,29.3],[0,24.6]]});ledge(f,24.2,{h:.5});ab.pier(f,6.7,1,[[11,1.6],[20,1.1]],{y0:-1})
    roof([at(85,26.2,24.5),at(97.8,26.2,24.5),at(97.8,19,29.5),at(85,19,29.5)],TILE);const c=[98,26.4];paint(STONE,ASHLAR,()=>k.solid([[-1.6,.8],[.8,-1.6],[2.4,0],[0,2.4]].map(([a,b])=>D(c[0]+a,c[1]+b)).reverse(),-1,11.5))
  })

  /* ---- Bodies with eight sides ---- */
  const oct=(cu,cv)=>(i,r,y,n=8)=>{const t=(i+.5)*2*Math.PI/n,q=r/Math.cos(Math.PI/n);return at(cu+Math.cos(t)*q,cv+Math.sin(t)*q,y)}
  const sideOf=(o,i,r)=>{const a=o(i,r,0),b=o(i-1,r,0);return F([a[0],a[2]],[b[0],b[2]])}
  const prism=(o,list,n=8)=>{for(let l=1;l<list.length;l++)for(let i=0;i<n;i++){const [a,b]=[list[l-1],list[l]];b[0]<.03?k.polygon([o(i+1,...a,n),o(i,...a,n),o(i,0,b[1],n)]):k.quad(o(i+1,...a,n),o(i,...a,n),o(i,...b,n),o(i+1,...b,n))}}
  /** Pierced spire: ribs, rings and between them round tracery. levels: [[apothem, height]…]; crowns: rings that stand out with small gables. */
  function lace(o,levels,{rib=.45,crowns=[],heart=0}={}){
    const R=y=>{let i=1;while(i<levels.length-1&&y>levels[i][1])i++;const [a,b]=[levels[i-1],levels[i]];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])},[y0,y1]=[levels[0][1],levels.at(-1)[1]],on=(i,t,y,out=0)=>{const a=o(i,R(y)+out,y),b=o(i+1,R(y)+out,y);return a.map((v,j)=>v+(b[j]-v)*t)}
    loose(STONE,()=>{
      for(let i=0;i<8;i++)for(let l=1;l<levels.length;l++){const a=o(i,...levels[l-1]),b=o(i,...levels[l]),w=q=>Math.max(.16,rib*(.35+.65*(y1-q)/(y1-y0)));rod(a,b,w((levels[l][1]+levels[l-1][1])/2)*1.25,w(levels[l][1])*1.25);buds(a.map((v,j)=>v+(j===1?0:(v-o(i,0,0)[j])*.05)),b.map((v,j)=>v+(j===1?0:(v-o(i,0,0)[j])*.08)),Math.max(2,Math.round((levels[l][1]-levels[l-1][1])/1.15)),.13+rib*.42)}
      for(let l=0;l<levels.length-1;l++){const [,a]=levels[l],[,b]=levels[l+1],h=b-a
        for(let i=0;i<8;i++){const w=2*R(a)*Math.tan(Math.PI/8);rod(on(i,0,b-.12),on(i,1,b-.12),.2,.32);if(w<.9)continue
          // One field: two lights below, a ring with four leaves above.
          const t=Math.max(.13,rib*.36),head=a+h*.5,g=(p,y)=>on(i,p,y),wide=2*R(head)*Math.tan(Math.PI/8),r=Math.min(h*.2,wide*.3),c=a+h*.74
          rod(g(.5,a),g(.5,head),t,t);for(const q of [.25,.75]){rod(g(q-.25,head-h*.12),g(q,head+h*.03),t,t);rod(g(q+.25,head-h*.12),g(q,head+h*.03),t,t)}
          const W=y=>2*R(y)*Math.tan(Math.PI/8),ring=(p,q,s,n)=>{for(let j=0;j<n;j++){const v=z=>{const e=(z/n)*6.28319+.4,y=q+Math.sin(e)*s;return g(.5+(p+Math.cos(e)*s)/W(y),y)};rod(v(j),v(j+1),t*.9,t*.9)}};ring(0,c,r,8);if(r>.55)for(const [p,q] of [[-1,0],[1,0],[0,1],[0,-1]])ring(p*r*.5,c+q*r*.5,r*.42,5)
        }
      }
      for(const [y,out,h] of crowns)for(let i=0;i<8;i++){const a=o(i,R(y)+out,y),b=o(i+1,R(y)+out,y),c=o(i,R(y),y-.5);rod(a,b,.3,.3);rod(c,a,.25,.25);if(!h)continue
        // Curved gables that lean outwards between the ribs, each with a flower.
        const p=[on(i,.02,y-h*.55),on(i,.2,y-h*.1,out*.7),on(i,.5,y+h*.35,out*1.05),on(i,.8,y-h*.1,out*.7),on(i,.98,y-h*.55)];for(let j=1;j<5;j++)rod(p[j-1],p[j],.2,.2);const [x,q,z]=on(i,.5,y+h*.35,out*1.05);flower(x,q,z,.34);const s=o(i,R(y)+out,y);k.cone(s[0],s[2],.2,.03,y,y+h*.75,4,bare)}
      if(heart)prism(o,[[heart,y0],[heart*.8,levels.at(-2)[1]]])
    })
  }

  /* ---- The two towers beside the choir ---- */
  free=false
  for(const [s,name,text] of [[1,['South choir tower','Südlicher Chorturm'],['Finished in 1877 under Ludwig Scheu. Its foundations are among the oldest parts of the church, begun in 1377. With its spire it is 86 metres high.','1877 unter Ludwig Scheu vollendet. Sein Fuß gehört zu den ältesten Teilen der Kirche, begonnen 1377. Mit dem Helm ist er 86 Meter hoch.']],[-1,['North choir tower','Nördlicher Chorturm'],['Finished in 1880, 503 years after the first stone was laid. It is 86 metres high.','1880 vollendet, 503 Jahre nach der Grundsteinlegung. Er ist 86 Meter hoch.']]])item(name,text,()=>{
    const cu=91.4,cv=s*13.4,h=6.2,fs=ab.sides(box(cu-h,cu+h,cv-h,cv+h)),o=oct(cu,cv)
    const body=(y0,y1,ops=()=>[])=>{for(const f of fs)wall(f,y0,y1,ops(f))}
    body(-1,33,f=>[...light(f,h,22.4,2,6.6,{n:2}),...light(f,h,8,1.5,5,{n:2})]);for(const f of fs){ledge(f,7);ledge(f,20.4);ledge(f,32.4,{h:.6,out:.4});fields(f,.3,12.1,29.6,32.2,10,{w:.12})}
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])if(b*s>0||a>0){if(s>0&&b>0)continue;const c=[cu+a*(h+.7),cv+b*(h+.7)];paint(STONE,ASHLAR,()=>{const q=(r,t)=>D(c[0]+(a*r-b*t)*.7071,c[1]+(b*r+a*t)*.7071),e=a*b>0?1:-1,ring=(r)=>[q(-1.6,-.8*e),q(r,-.8*e),q(r,.8*e),q(-1.6,.8*e)];k.solid(ring(2.2),-1,12);k.solid(ring(1.4),11.9,24);k.solid(ring(.7),23.9,33)});spike(c[0]+a*.5,c[1]+b*.5,.5,24,30,36.5,{turn:45})}
    k.using({span:STUBS},()=>{const a=fs.map(f=>P(f,-.2,33,.3)),t=at(cu,cv,39.5);for(let i=0;i<4;i++)roof([a[i],a[(i+1)%4],t],TILE)})
    k.using({span:SMALL},()=>{
      body(32.9,44,f=>light(f,h,34.4,1.9,6.6,{n:2}));for(const f of fs){fields(f,.4,4.7,33.4,42.6,4);fields(f,7.7,12,33.4,42.6,4);ledge(f,43.2,{h:.6,out:.5});rail(f,43.8,1.3,{o:.45});gable(f,h,1.7,39.8,44.6)}
      loose(DEEP,()=>k.lid(box(cu-h,cu+h,cv-h,cv+h),43.9),PAVING);for(const a of [-1,1])for(const b of [-1,1])spike(cu+a*5.5,cv+b*5.5,.6,43.8,49.5,56,{n:6})
      const R=4.9;loose(STONE,()=>{for(let i=0;i<8;i++){const a=o(i,R,44),b=o(i,R,61.6);rod(a,b,1.15,1.15);const f=sideOf(o,i,R),c=f.long/2,w=f.long-1.1;bars(f,ogive(c,56.4,w,3),.42,0);bars(f,[[c,45],[c,57.6]],.22,-.1);for(const q of [-.25,.25])bars(f,ogive(c+w*q,55,w*.5,2),.2,-.1);bars(f,circle(c,58,w*.2,7),.18,-.1);bars(f,[[c-w/2,50.4],[c+w/2,50.4]],.3,-.05)}})
      for(let i=0;i<8;i++){const f=sideOf(o,i,R);loose(STONE,()=>{block(f,-.2,f.long+.2,60.2,61.8,.4,-.5);block(f,-.2,f.long+.2,44,45.6,.2,-.5)});rail(f,61.8,1.2,{o:.5});gable(f,f.long/2,1.5,58.6,64.4,{o:.6});const t=45*i+22.5,du=Math.cos((i+.5)*Math.PI/4)*(R+.7)/.924,dv=Math.sin((i+.5)*Math.PI/4)*(R+.7)/.924;spike(cu+du,cv+dv,.36,46,61.8,67.6,{turn:t,n:5})}
      loose(DEEP,()=>k.lid(Array.from({length:8},(_,i)=>{const p=o(7-i,R+.3,0);return [p[0],p[2]]}),61.9),PAVING)
      lace(o,[[4.4,62],[3.55,67],[2.7,72],[1.9,76.6],[1.1,80.6],[.45,83.2]],{rib:.5,crowns:[[72,.45,0]]});loose(PALE,()=>{const [x,,z]=at(cu,cv,0);k.cone(x,z,.45,.25,83,84.4,6);flower(x,83.9,z,.75)})
    })
  })

  /* ---- The great tower ---- */
  const OUT=[[-1,0],[0,1],[1,0],[0,-1]],RUN=[[0,1],[1,0],[0,-1],[-1,0]],q4=(i,s,d)=>D(OUT[i][0]*d+RUN[i][0]*s,OUT[i][1]*d+RUN[i][1]*s),faceOf=(i,a,b,d)=>F(q4(i,a,d),q4(i,b,d))
  // Reach of the corner masses, storey by storey, and the plane of the wall between them.
  const STEPS=[[-1,15.4,14.6],[15.4,29.6,14.6],[29.6,43.6,13.8],[43.6,54.4,12.9],[54.4,70.4,12.3]],IN=6.7,NOTCH=10.6,WALL=9.3
  free=true
  item(['Great tower','Hauptturm'],['Ulrich von Ensingen planned it from 1392 as the highest of all. Matthäus Böblinger took it to 70 metres by 1492, until stones fell from its vault. Then it stood unfinished for almost 400 years.','Ulrich von Ensingen plante ihn ab 1392 als höchsten von allen. Matthäus Böblinger brachte ihn bis 1492 auf 70 Meter, dann fielen Steine aus dem Gewölbe. Fast 400 Jahre lang blieb er unvollendet.'],()=>{
    for(const [n,[y0,y1,R]] of STEPS.entries())for(let i=0;i<4;i++){
      const ring=[[IN,NOTCH-3],[IN,R],[NOTCH,R],[NOTCH,NOTCH],[R,NOTCH],[R,IN],[IN-.2,IN-.2]].map(([a,b])=>q4(i,-a,b));paint(n%2?PALE:STONE,ASHLAR,()=>k.solid(ring,y0,y1))
      if(n<1&&i===2)continue
      for(const s of [-1,1]){const f=s>0?faceOf(i,IN,NOTCH,R):faceOf(i,-NOTCH,-IN,R);fields(f,.25,f.long-.25,y0+(n?.8:2),y1-1.4,3);ledge(f,y1-.6,{h:.6,out:.4,a:-.2,b:f.long+.2});if(n===2||n===4)for(const e of [.33,.67])gable(f,f.long*e,.62,y1-3.4,y1-.4,{o:.4,w:.16,n:3})
        const g=s>0?faceOf(i,NOTCH,R,NOTCH):faceOf(i,-R,-NOTCH,NOTCH);fields(g,.2,g.long-.2,y0+1,y1-1.4,2)}
      if(n>0){for(const [a,b] of [[-(R-.7),IN+1],[-(IN+1),R-.7]]){const [x,y]=[OUT[i][0]*b+RUN[i][0]*a,OUT[i][1]*b+RUN[i][1]*a];if(n<4)spike(x,y,.42,y1-.5,y1+3.2,y1+7.5,{n:4})}}
    }
    for(let i=0;i<4;i++){
      const f=faceOf(i,-IN,IN,WALL),c=IN,east=i===2,west=!i
      // Window of Saint Martin, then two bell windows in each side.
      if(!east){
        wall(f,west?22:-1,46,light(f,c,26.8,west?6.4:5,west?13:11.6,{n:west?4:3,rows:6,deep:1.4,rim:.5}));if(!west)loose(PALE,()=>{for(const y of [22,24.4])block(f,0,f.long,y,y+.35,.3)})
        loose(PALE,()=>{for(const [r,o] of [[8.2,.25],[9.4,.6],[10.6,1]])bars(f,ogive(c,34,r,5),.42,o);for(const r of [4.1,4.7,5.3])for(const s of [-1,1])block(f,c+s*r-.2,c+s*r+.2,24,34.2,(r-3.8)*.75,-.05)
          // Free bars of stone stand before the window like the strings of a harp.
          for(const s of west?[-1.7,1.7]:[]){rod(P(f,c+s,24,3),P(f,c+s,41,3),.32,.32);bars(f,ogive(c+s*1.95,39.4,3,3),.24,3)}if(west)bars(f,ogive(c,39.4,3.4,3),.24,3)});rail(f,24,1.6,{o:west?3:.9,every:1.7})
        for(const e of [-1,0,1])gable(f,c+e*3.6,1.7,40.2,46.4,{o:west?3:1.2,w:.24,n:6})
      }
      const low=east?56.6:47.6;wall(f,east?43:45.9,70.4,[-3,3].flatMap(s=>light(f,c+s,low,3.7,66.4-low,{n:3,deep:1.5,rim:.45,rows:east?4:8,back:'dark'})));rail(f,45.6,1.7,{o:west?2.4:1,every:1.6})
      loose(PALE,()=>{if(!east)for(const s of [-3,3])block(f,c+s-1.8,c+s+1.8,57.2,58.3,-.7,-1.2);for(const s of [-6.1,-5.2,-.55,.55,5.2,6.1])block(f,c+s-.16,c+s+.16,east?57:47.4,68,.7,-.05);for(const o of [.5,1.3])for(const s of [-3,3])bars(f,ogive(c+s,63.4,4.4,4),.3,o)})
      fields(f,.3,f.long-.3,67.2,70.2,11,{o:1.2});for(const s of [-3,3])gable(f,c+s,2,64.4,70,{o:1.5,n:6});ledge(f,69.8,{h:.8,out:2.4});figureAt(f,c,59.6)
      // Winding stairs in the corners of each bay, open between thin posts.
      if(!east)loose(PALE,()=>{for(const s of [-1,1]){const [x,z]=f.at(c+s*(IN-.75),2.1);for(let j=0;j<4;j++){const t=j*Math.PI/2+.6;rod([x+Math.cos(t)*.85,24,z+Math.sin(t)*.85],[x+Math.cos(t)*.85,69.5,z+Math.sin(t)*.85],.15,.15)}for(let y=25;y<69;y+=1.5){const t=y*1.05;rod([x-Math.cos(t)*.85,y,z-Math.sin(t)*.85],[x+Math.cos(t)*.85,y+.55,z+Math.sin(t)*.85],.4,.16)}}})
    }
    const deck=[0,1,2,3].flatMap(i=>[[-NOTCH,NOTCH],[-NOTCH,12.7],[NOTCH,12.7]].map(([a,b])=>q4(i,a,b)))
    paint(DEEP,PAVING,()=>k.solid(deck,70.3,70.9));for(let i=0;i<4;i++){rail(faceOf(i,-NOTCH,NOTCH,12.7),70.9,1.5,{o:0,every:1.5});for(const s of [-1,1])rail(s>0?faceOf(i,NOTCH,12.7,NOTCH):faceOf(i,-12.7,-NOTCH,NOTCH),70.9,1.5,{o:0})}
    k.using({span:LATE},()=>{for(const s of [1,-1]){
      // Two great half arches from the first pier but one to the tower.
      const [x,z]=D(-.6,s*14),[a,b]=D(-.6,s*15),d=[a-x,b-z],arc=Array.from({length:9},(_,i)=>{const t=i/8*Math.PI/2;return [11.2*Math.sin(t),23+11*Math.cos(t)]}),on=(p,y)=>[x+d[0]*p,y,z+d[1]*p],up=p=>39.4-p*1.05
      paint(STONE,ASHLAR,()=>k.plate({x,z,ux:d[0],uz:d[1]},[...arc,[11.9,23],[11.9,26],...[...arc].reverse().map(([p,y])=>[p*.98,y+1.3])],[],1));loose(PALE,()=>{rod(on(0,up(0)),on(11.4,up(11.4)),1,.6);buds(on(.4,up(0)),on(11,up(11)),13,.3);for(const p of [1.2,3,4.8,6.6,8.4])rod(on(p,arc.find(q=>q[0]>=p)[1]+1),on(p,up(p)),.35,.35)})
    }})
  })
  function figureAt(f,c,y){const [x,z]=f.at(c,.8);m.figure(x,y,z,2.4,{ink:PALE,turn:f.turn+90,n:6})}

  /* ---- Porch ---- */
  item(['Main portal','Hauptportal'],['Three tall arches open on to the square. Behind them stand carved figures around two doors; above, reliefs tell of the Creation. The Man of Sorrows by Hans Multscher of 1429 stands here as a copy, the original inside.','Drei hohe Bögen öffnen sich zum Platz. Dahinter stehen Figuren um zwei Türen, darüber erzählen Reliefs von der Schöpfung. Der Schmerzensmann Hans Multschers von 1429 steht hier als Kopie, das Original im Innern.'],()=>{
    const f=faceOf(0,-6.9,6.9,18.6),c=6.9
    wall(f,-1,18.4,[[f.at(c),-.2,'pointed',5,15,.02,'open'],...[-4.7,4.7].map(s=>[f.at(c+s),-.2,'pointed',3.1,13.6,.02,'open'])],{ink:PALE});loose(PALE,()=>{for(const [s,w,y] of [[0,5.2,10.6],[-4.7,3.3,10.7],[4.7,3.3,10.7]])for(const o of [.12,-.5]){bars(f,ogive(c+s,y,w,5),.4,o);bars(f,ogive(c+s,y-.1,w*.8,4),.16,o-.2)}for(const s of [-6.6,-2.8,2.8,6.6])for(const e of [-.25,.25])rod(P(f,c+s+e,0,.1),P(f,c+s+e,11,.1),.3,.3)})
    fields(f,.1,13.7,15.4,18,16);ledge(f,18,{h:.6,out:.5});for(const s of [-2.75,2.75])figureAt(F(q4(0,-6.9,18.2),q4(0,6.9,18.2)),c+s,8.6)
    // The hall behind the arches: walls, vault and the doors.
    const g=faceOf(0,-6.9,6.9,11.6),inner=[[q4(0,-6.9,11.6),q4(0,-6.9,18.6)],[q4(0,6.9,18.6),q4(0,6.9,11.6)]];paint(DEEP,ASHLAR,()=>{for(const [a,b] of inner)k.quad([b[0],-1,b[1]],[a[0],-1,a[1]],[a[0],18,a[1]],[b[0],18,b[1]]);k.lid([q4(0,-6.9,11.6),q4(0,6.9,11.6),q4(0,6.9,18.6),q4(0,-6.9,18.6)],17,[],true);k.lid([q4(0,-6.9,11.6),q4(0,6.9,11.6),q4(0,6.9,18.6),q4(0,-6.9,18.6)],.5)})
    wall(g,-1,18,[[g.at(c),.2,'pointed',6.2,13,1.1,'dark']],{ink:DEEP});loose(PALE,()=>{for(const [r,o] of [[6.4,.1],[7.2,.4],[8,.7]])bars(g,ogive(c,7.8,r,5),.35,o);block(g,c-.35,c+.35,.2,7,-.3,-1);for(const y of [7,9,10.8])block(g,c-3,c+3,y,y+.3,-.5,-1.05);for(const [y,r] of [[7.4,2.4],[9.4,1.6]])for(let q=-r;q<=r+.01;q+=.6)k.cone(...g.at(c+q,-.7),.2,.1,y,y+1.3,5,bare)});loose('#5b3a2b',()=>{for(const s of [-1.6,1.6])block(g,c+s-1.15,c+s+1.15,.2,5.4,-.85,-1.05)},WOOD)
    for(const s of [-1,1])for(const [a,o] of [[3.7,.9],[5.3,1.2]])figureAt(F(q4(0,-6.9,11.6+o-.8),q4(0,6.9,11.6+o-.8)),c+s*a,3.4)
    for(const s of [-1,1]){
      const w=[6.9,10.4].map(a=>s*a),[a,b]=s>0?w:[...w].reverse(),r=faceOf(s>0?1:3,s>0?-19.6:14.4,s>0?-14.4:19.6,10.4),l=(a+b)/2;paint(PALE,ASHLAR,()=>k.solid([q4(0,a,14),q4(0,a,19.6),q4(0,l,20.9),q4(0,b,19.6),q4(0,b,14)],-1,18.4));fields(r,.3,r.long-.3,2,17.4,4)
      for(const t of [-1,1]){const p=t<0?F(q4(0,a,19.6),q4(0,l,20.9)):F(q4(0,l,20.9),q4(0,b,19.6));fields(p,.15,p.long-.15,1.6,12,2);gable(p,p.long/2,.85,12.4,17,{n:4});ledge(p,17.8,{h:.6,out:.35})}
      for(const [d,y] of [[18.9,29],[16,34]])spike(-d,l,.7,18,y-6,y,{n:6})
    }
    roof([P(f,-.2,18.6,.4),P(f,14,18.6,.4),P(faceOf(0,-6.9,6.9,9.4),14,23.4),P(faceOf(0,-6.9,6.9,9.4),-.2,23.4)],COPPER,PLAIN)
  })
  free=false
  const O=oct(0,0)
  k.using({span:LOW},()=>item(['Emergency roof','Notdach'],['Five metres of the octagon were built when work stopped. A pointed roof with small turrets closed the stump until 1883.','Fünf Meter des Achtecks standen, als der Bau ruhte. Ein spitzes Dach mit kleinen Türmchen deckte den Stumpf bis 1883.'],()=>{
    paint(STONE,ASHLAR,()=>prism(O,[[7,70.8],[7,76]]));for(let i=0;i<8;i++)fields(sideOf(O,i,7),.2,5.6,71.4,75.6,4)
    k.using({ink:'#7d6a5c',kind:TILES,loose:'roof'},()=>{prism(O,[[7.3,76],[4,81],[2.6,85],[0,92]]);for(let i=0;i<4;i++){const t=(i+.5)*Math.PI/2,[x,,z]=at(Math.cos(t)*6.4,Math.sin(t)*6.4,0);k.cone(x,z,1,1,75.8,79.2,6);k.cone(x,z,1.25,.02,79.2,84,6)}});ab.tip(...at(0,0,92),1.4,'#6d675c')
  }))
  k.using({span:GREAT},()=>{
    item(['Octagon','Achteck'],['August Beyer raised it from 1885 on after Böblinger’s plan. Eight tall windows stand open to the wind, and four winding stairs climb the corners.','August Beyer führte es ab 1885 nach Böblingers Plan auf. Acht hohe Fenster stehen offen im Wind, vier Wendeltreppen steigen an den Ecken empor.'],()=>{
      const R=6.5
      for(let i=0;i<8;i++){
        const f=sideOf(O,i,R),c=f.long/2,w=f.long-1.5,a=O(i,R,70.8),b=O(i,R,104);loose(STONE,()=>{rod(a,b,1.6,1.6);block(f,0,f.long,70.8,76,.2,-.9);block(f,0,f.long,101.6,104,.4,-.8);for(const o of [0,-.8])for(const s of [-w/2+.1,-w/6,w/6,w/2-.1])bars(f,[[c+s,76],[c+s,98.6]],o?.16:.24,o)
          for(const y of [82,88.2,93.8]){bars(f,[[c-w/2,y],[c+w/2,y]],.42,0);for(const s of [-w/3,0,w/3]){bars(f,ogive(c+s,y-1.3,w/3,2),.15,0);bars(f,circle(c+s,y+.75,.42,6),.12,0)}}
          bars(f,ogive(c,97.4,w,4),.45,0);for(const s of [-w/3,0,w/3])bars(f,ogive(c+s,97.2,w/3,2),.18,0);bars(f,circle(c,99.3,w*.2,8),.18,0)})
        fields(f,.2,f.long-.2,71.6,75.6,5);gable(f,c,w*.62,98.4,105.2,{o:.7,n:7});rail(f,87.6,1.1,{a:.6,b:f.long-.6,o:.3,every:1});rail(f,104,1.7,{o:.9,every:1.3})
        const t=(i+.5)*Math.PI/4,r=(R+1)/Math.cos(Math.PI/8);spike(Math.cos(t)*r,Math.sin(t)*r,.4,76,88,94.5,{turn:t*rad});spike(Math.cos(t)*r,Math.sin(t)*r,.34,93,104,110.5,{turn:t*rad})
      }
      loose(DEEP,()=>k.lid(Array.from({length:8},(_,i)=>{const p=O(7-i,R+1,0);return [p[0],p[2]]}),104),PAVING);loose(DEEP,()=>k.lid(Array.from({length:8},(_,i)=>{const p=O(7-i,R+.6,0);return [p[0],p[2]]}),101.7,[],true),PAVING)
      for(let i=0;i<4;i++){
        const t=(i+.5)*Math.PI/2,cu=Math.cos(t)*9.9,cv=Math.sin(t)*9.9,o=oct(cu,cv),[x,,z]=at(cu,cv,0)
        loose(PALE,()=>{for(let j=0;j<6;j++){const g=y=>o(j,1.35,y,6);rod(g(70.8),g(104),.34,.34);for(const y of [76,82,88.2,93.8,99,103.6])rod(o(j,1.4,y,6),o(j+1,1.4,y,6),.3,.4)}k.cone(x,z,.3,.3,70.8,104,6,bare);for(let y=71.5;y<103;y+=.95){const e=y*1.15;rod([x,y,z],[x+Math.cos(e)*1.3,y+.1,z+Math.sin(e)*1.3],.75,.14)}
          for(const y of [82,93.8,103.6])rod([x,y,z],at(cu*.72,cv*.72,y),.9,.3)})
        loose(PALE,()=>{prism(o,[[1.55,104],[1.55,105.4],[1.1,105.5],[.03,114]],6);for(let j=0;j<6;j++){const a=o(j,1.6,104,6);k.cone(a[0],a[2],.17,.03,104,108,4,bare);buds(o(j,1.05,106,6),at(cu,cv,113),6,.17)}flower(x,113.4,z,.5)})
      }
    })
    item(['Spire','Turmhelm'],['Pure openwork of stone, finished on 31 May 1890. With 161.53 metres it was the highest church tower on Earth until the Sagrada Família in Barcelona passed it in October 2025. In its middle a narrow stair winds up to 143 metres.','Reines Maßwerk aus Stein, am 31. Mai 1890 vollendet. Mit 161,53 Metern war er der höchste Kirchturm der Erde, bis ihn im Oktober 2025 die Sagrada Família in Barcelona überholte. In seiner Mitte windet sich eine enge Treppe bis auf 143 Meter.'],()=>{
      lace(O,[[6.3,104],[5.75,109],[4.95,116.4],[4.05,124.2],[3.15,131.8],[2.35,139.3],[1.95,143]],{rib:.85,heart:.75,crowns:[[109,.5,0],[110.6,.95,4.4],[116.4,.8,0],[118.6,.9,4.6],[124.2,.75,0],[126.4,.85,4.2],[131.8,.7,0],[134.4,.75,3.6],[139.3,.65,0]]})
      const [x,,z]=at(0,0,0);loose(STONE,()=>{prism(O,[[1.95,142.6],[2.9,143],[2.9,143.5],[1.55,143.6],[.85,152]]);for(let i=0;i<8;i++){const f=sideOf(O,i,2.8);rail(f,143.4,1.2,{o:0,every:.8});const a=O(i,2.9,0);k.cone(a[0],a[2],.2,.03,144.4,146.8,4,bare);buds(O(i,1.5,144.5),O(i,.9,151.6),6,.2)}
        prism(O,[[.85,152],[1.4,152.3],[1.4,152.7],[.75,153.4],[.55,156],[.4,161]]);k.cone(x,z,1.95,1.95,148.9,149.3,8);for(const [y,r,h] of [[155.5,2.1,.9],[158.6,1.1,.6]]){for(let i=0;i<8;i++){const t=i*Math.PI/4+B,[a,b]=[x+Math.cos(t)*r,z+Math.sin(t)*r];rod([x,y,z],[a,y+h*.35,b],.42,.34);k.cone(a,b,.36,.1,y,y+h,5,bare);k.cone(a,b,.1,.3,y-.35,y,5,bare)}}k.cone(x,z,.4,.62,160.5,160.9,8);k.cone(x,z,.62,.05,160.9,161.53,8)})
    })
  })
}
