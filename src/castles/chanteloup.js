import {pave,surveyed} from './survey.js'
import {mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {arc,ASHLAR,BRICK,CLOTH,DARK,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,WATER,WOOD} from './kit.js'

// Drawn by hand after photographs. Places, the colonnade and the pool are measured by laser and in the aerial picture; the storeys above
// it are read off photographs and scaled to the height of 44 m. The zero lies 118.4 m above the sea, on the gravel around the tower.
const X=2.4,Z=2.7,T=-3,STONE='#d2c7ab',PALE='#e2d9c0',WORN='#b9ad92',DEEP='#c3b797',LEAD='#979fa4',PANE='#8d5a48',RAIL='#55504a',ROUGH='#a49a86',SLATES='#5b5e62',HEDGE='#496432',LEVEL=-1.65
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-12,-12],[17,-12],[17,17],[-12,17]],[[134,-24],[148,-24],[148,-9],[134,-9]]]
const POOL=[[-124.7,81.1],[-121,88.8],[-115.9,97.6],[-106.6,111.6],[-96.6,123.6],[-87.1,131.8],[-74,141.2],[-60.6,149.4],[-46.3,156],[-32.6,160.4],[-32.1,167.4],[48.8,163.4],[48.4,157.2],[70.7,146],[81.6,138.2],[93,128.7],[102.6,119.6],[111.9,109.4],[120.5,97.1],[126.4,85.9],[131.4,73.6],[134.9,63.4],[137,54],[138.6,44.2],[139.3,30.9],[139.5,14.8],[139.1,9.8],[25.6,14],[21.6,19.8],[18,23.2],[13.5,25.8],[9.2,27.3],[3.2,28],[-2.4,27.3],[-7,25.8],[-11.4,23.2],[-15.6,19.6],[-19.3,15.7],[-135.4,20.4],[-134.5,39.1],[-133.8,47.7],[-132.6,56.1],[-131,64.2],[-128.2,72.8]]
const story=(name,text)=>({item:{name,text}})
/** A place at a bearing and a distance from the middle of the tower. */
const p2=(b,r)=>{const a=(b+T)/57.2958;return [X+Math.sin(a)*r,Z-Math.cos(a)*r]},p3=(b,r,y)=>{const [x,z]=p2(b,r);return [x,y,z]}
/** n corners, and the wall between two of them that looks to a bearing. */
const many=(r,n)=>arc(X,Z,r,T+180/n,T+180/n+360,n),wall=(b,r,n)=>side(X,Z,r*Math.cos(Math.PI/n),b+T,2*r*Math.sin(Math.PI/n))

function more(k,ground,p,data){
  pave(data,arc(3.2,2.8,24.8,0,360,40),(x,z)=>z<-7);pave(data,[[138,-13],[200,-12],[205,8],[158,8],[152,58],[146,58],[148,8],[138,7]]);pave(data,[[-135,7.5],[-20,3.6],[-20,6],[-135,10]]);pave(data,[[24,-.4],[138,-4],[138,-1.6],[24,2]])
  const m=mason(k,{stone:STONE,trim:PALE,roof:SLATES,metal:'#5a5e60'}),o=valois(k,m,{stone:STONE,trim:PALE,slate:SLATES,lead:LEAD})
  pagoda(k,m,o);lodge(k,m,o,ground);k.using({loose:true},()=>park(k,m,o,ground))
}

function pagoda(k,m,o){
  const {loose,block}=m,{spot}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  /** A closed ring of stone with n sides, from the radius r0 below to r1 above. */
  const belt=(r0,r1,y0,y1,n,ink=PALE)=>loose(ink,PLAIN,()=>{if(n>16)return k.cone(X,Z,r0,r1,y0,y1,n);const A=many(r0,n),B=many(r1,n);for(let i=0;i<n;i++){const j=(i+1)%n;k.quad([A[j][0],y0,A[j][1]],[A[i][0],y0,A[i][1]],[B[i][0],y1,B[i][1]],[B[j][0],y1,B[j][1]])}k.lid(B,y1);k.lid(A,y0,[],true)})
  /** A window door with its bars; lattice: crossed bars as in the Chinese taste. */
  const leaf=(f,y,w,h,{deep=.24,lattice=false,ink=PANE,rows=6,u=f.long/2}={})=>{loose(ink,PLAIN,()=>{const bar=(a,c,b,d,t=.045)=>k.beam(spot(f,a,.03-deep,c),spot(f,b,.03-deep,d),t,.05),l=u-w/2+.03,r=u+w/2-.03;bar(l,y,l,y+h,.08);bar(r,y,r,y+h,.08);bar(u,y,u,y+h,.09);bar(l,y+h-.04,r,y+h-.04,.08);bar(l,y+.06,r,y+.06,.12);if(lattice){const n=Math.round(h/.42);for(let i=0;i<n;i++)for(const [a,b] of [[l,u],[u,r]]){const c=y+h*i/n,d=y+h*(i+1)/n;bar(a,i%2?c:d,b,i%2?d:c)}}else{for(let i=1;i<rows;i++)bar(l,y+h*i/rows,r,y+h*i/rows);for(const s of [(l+u)/2,(u+r)/2])bar(s,y,s,y+h,.035)}});return [f.at(u),y,'rect',w,h,deep,'pane']}
  /** An iron railing in the Chinese taste: posts, rails and crossed bars. */
  const rail=(r,y,h,n,sides=n)=>loose(RAIL,IRON,()=>{const c=many(r,sides),at=s=>{if(sides===n){const [x,z]=p2(s/n*360,r);return [x,z]}const e=n/sides,i=Math.floor(s/e)%sides,t=s/e-Math.floor(s/e),a=c[i],b=c[(i+1)%sides];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
    for(let i=0;i<n;i++){const a=at(i),b=at((i+1)%n),q=([x,z],v)=>[x,y+v*h,z],mid=v=>[(a[0]+b[0])/2,y+v*h,(a[1]+b[1])/2];k.beam(q(a,0),q(a,1),i%4?.03:.055);k.beam(q(a,1),q(b,1),.055);k.beam(q(a,.08),q(b,.08),.035);const v=i%2;k.beam(q(a,v?.08:.54),mid(v?.54:1),.024);k.beam(mid(v?.54:1),q(b,v?.08:.54),.024);k.beam(q(a,v?.54:.08),mid(v?1:.54),.024);k.beam(mid(v?1:.54),q(b,v?.54:.08),.024)}})
  const pier=(b,r,n,y0,y1,w,ink=STONE)=>{const f=side(X,Z,r*Math.cos(Math.PI/n)-.02,b+T,w+.02);loose(ink,PLAIN,()=>{block(f,0,w,y0,y1,.1);block(f,-.05,w+.05,y1-.2,y1,.16);block(f,-.04,w+.04,y0,y0+.22,.14)});return f}
  const bays=[...Array(16).keys()].map(i=>i*22.5),faces=[...Array(8).keys()].map(i=>i*45)

  k.using({...story(['Colonnade','Säulenhalle'],['Sixteen columns stand in a ring around sixteen piers. The rooms above them grow smaller from storey to storey.','Sechzehn Säulen stehen im Kreis um sechzehn Pfeiler. Darüber werden die Räume von Stockwerk zu Stockwerk kleiner.']),ink:STONE,kind:ASHLAR},()=>{
    // Round foot with two flights of steps, to the south and the north.
    k.using({ink:'#b5a084',kind:ASHLAR},()=>k.solid(many(6.95,48),-1,.92));belt(6.95,7.05,.72,.98,48,'#b8a68a')
    loose('#b9b09c',PLAIN,()=>{for(const b of [0,180])for(let i=0;i<5;i++){const [x,z]=p2(b,6.35);k.cone(x,z,3.1-i*.42,3.1-i*.42,-.5,.18+i*.185,28)}})
    const ring=many(4.25,16),hole=many(3.65,16),open=[],yard=[];for(const b of bays){const f=wall(b,4.25,16),g=wall(b,3.65,16),c=f.long/2;for(const [y,h] of [[1.05,2.55],[4.55,.95]]){open.push([f.at(c),y,'rect',.86,h,.36,'open']);yard.push([g.at(g.long/2),y,'rect',.86,h,.25,'open'])}
      // A plaque and running scrolls over every opening, a grille below.
      loose('#a5a59c',PLAIN,()=>block(f,c-.5,c+.5,3.68,3.98,.03));loose(PALE,PLAIN,()=>{for(let i=0;i<3;i++){const u=c-.33+i*.33;m.arch(f,u,4.24,4.24,.09,.05,.05,7,0,360);k.beam(spot(f,u+.1,.03,4.12),spot(f,u+.24,.03,4.36),.05)}block(f,c-.52,c+.52,4.04,4.09,.05);block(f,c-.52,c+.52,4.4,4.46,.05)})
      loose('#6f706d',IRON,()=>{for(let i=0;i<7;i++)k.beam(spot(f,c-.36+i*.12,-.2,1.06),spot(f,c-.36+i*.12,-.2,2.1),.03);k.beam(spot(f,c-.42,-.2,1.95),spot(f,c+.42,-.2,1.95),.04)})
      pier(b+11.25,4.33,16,.98,5.85,.56)}
    k.solid(ring,.9,6.3,{holes:[hole],openings:open,yard});k.using({ink:'#9c917b'},()=>{k.lid(hole,.99)});k.solid(many(1.25,12),.9,6.3)
    for(const b of bays){const [x,z]=p2(b+11.25,6.2);k.using({ink:STONE,kind:PLAIN},()=>{k.cone(x,z,.46,.46,.95,1.05,18);k.cone(x,z,.4,.3,1.05,5.55,18);k.cone(x,z,.36,.36,5.4,5.5,18);k.cone(x,z,.32,.48,5.55,5.78,18);k.box(frame(x,z,b+T+11.25),1,1,5.78,5.96)
      // Beams of stone from every column to the core.
      const a=p3(b+11.25,4.2,6.05),c=p3(b+11.25,6.2,6.05);k.beam(a,c,.5,.34)})}
    k.solid(many(6.6,48),5.95,6.62,{holes:[many(5.78,48)]});belt(6.62,6.78,6.2,6.3,48);belt(6.72,7.15,6.58,6.86,48);k.solid(many(6.6,48),6.28,6.75);k.using({ink:'#a68f80',kind:PLAIN},()=>k.cone(X,Z,7.2,5.4,6.86,7.4,48));belt(5.75,5.75,7.3,7.46,48,WORN);rail(5.62,7.46,.98,64)
  })
  k.using({...story(['First floor','Erstes Stockwerk'],['A round storey with glazed doors, bands of Greek key and a balcony with railings in the Chinese taste.','Ein rundes Stockwerk mit Glastüren, Mäanderbändern und einem Balkon mit Gittern im chinesischen Geschmack.']),ink:STONE,kind:ASHLAR},()=>{
    const r=3.9,open=[];for(const b of bays){const f=wall(b,r,16),c=f.long/2,real=Math.round(b/22.5)%2===0
      if(real){open.push(leaf(f,7.95,.84,2.35,{rows:7,lattice:b%90===45}),leaf(f,11.2,.84,.92,{rows:2,deep:.3}))}else open.push([f.at(c),7.95,'rect',.84,2.35,.12,'stone'],[f.at(c),11.2,'rect',.84,.92,.42,'stone'])
      // Greek key.
      loose(PALE,PLAIN,()=>{block(f,c-.5,c+.5,10.42,10.47,.06);block(f,c-.5,c+.5,10.98,11.03,.06);for(let i=0;i<3;i++){const u=c-.45+i*.31,y=10.52;block(f,u,u+.05,y,y+.4,.05);block(f,u,u+.26,y+.35,y+.4,.05);block(f,u+.21,u+.26,y+.12,y+.4,.05);block(f,u+.1,u+.26,y+.12,y+.17,.05)}block(f,c-.5,c+.5,10.3,10.36,.08)})
      pier(b+11.25,r+.02,16,7.42,12.2,.42)}
    k.solid(many(r,16),7.3,12.4,{openings:open});belt(3.98,4.08,12.2,12.4,48);belt(4.1,4.32,12.4,12.6,48)
    loose(WORN,PLAIN,()=>{for(let i=0;i<64;i++)k.beam(p3(i*5.625,3.9,12.52),p3(i*5.625,4.34,12.58),.16,.2)});belt(4.36,4.46,12.66,12.86,48,WORN);rail(4.28,12.86,.98,48)
  })
  // Five storeys with eight sides: [name, corner radius, foot, wall top, cornice, windows, all eight real?].
  const crown=(r,y,h,out)=>{belt(r+.04,r+.12,y,y+h*.4,8);belt(r+.12,r+out,y+h*.4,y+h*.8,8,STONE);belt(r+out+.03,r+out+.03,y+h*.8,y+h,8,WORN)}
  const skirt=(r0,r1,y0,y1,steps=6)=>k.using({ink:WORN,kind:ASHLAR},()=>{for(let i=0;i<steps;i++){const t=i/steps;k.solid(many(r0+(r1-r0)*Math.pow(t,.7),8),y0+(y1-y0)*t,y0+(y1-y0)*(i+1)/steps)}})
  k.using({...story(['Upper storeys','Obere Stockwerke'],['Five storeys with eight sides. Balconies and sloping rings of stone take turns, and in the three highest every second window is blind.','Fünf Stockwerke mit acht Seiten. Balkone und schräge Steinringe wechseln sich ab, und in den drei höchsten ist jedes zweite Fenster blind.']),ink:STONE,kind:ASHLAR},()=>{
    let open=[];for(const b of faces){const f=wall(b,3.05,8),c=f.long/2;open.push(leaf(f,13.85,.82,2.75,{lattice:b%90===45,rows:7}));loose(PALE,PLAIN,()=>{m.arch(f,c,17.02,17.02,.2,.11,.1,12,0,360);for(const u of [.42,f.long-.42]){block(f,u-.13,u+.13,16.75,17.3,.16,-.05,.05);block(f,u-.09,u+.09,16.55,16.75,.09)}for(const u of [.14,f.long-.14])block(f,u-.13,u+.13,12.95,17.2,.05);for(const s of [-1,1])block(f,c+s*.5-.07,c+s*.5+.07,12.95,16.75,.05);block(f,c-.57,c+.57,16.6,16.74,.07)})}
    k.solid(many(3.05,8),12.8,17.3,{openings:open});crown(3.05,17.28,.46,.24);skirt(3.2,2.55,17.7,19.2)
    open=[];for(const b of faces){const f=wall(b,2.4,8),c=f.long/2;open.push(leaf(f,19.6,.66,2.65,{rows:3}));loose(PALE,PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*.42-.06,c+s*.42+.06,19.3,22.4,.05);block(f,c+s*.62-.1,c+s*.62+.1,22.35,22.75,.14,-.05,.04)}block(f,c-.5,c+.5,22.28,22.4,.08);block(f,c-.5,c+.5,19.45,19.58,.09)});loose(PANE,PLAIN,()=>{for(const y of [20.4,20.9])for(const s of [-.15,.15])m.arch(f.part(0,f.long,-.24),c+s,y,y,.09,.04,.05,7,0,360)})}
    k.solid(many(2.4,8),19.1,22.8,{openings:open});crown(2.4,22.76,.44,.26);belt(2.72,2.72,23.18,23.28,8,WORN);rail(2.62,23.28,.98,32,8)
    const upper=(r,y0,y1,sill,h,w,round)=>{const list=[];for(const b of faces){const f=wall(b,r,8),c=f.long/2;if(b%90===0)list.push(leaf(f,sill,w,h,{rows:5}));else list.push([f.at(c),sill,'rect',w,h,.14,'stone']);loose(PALE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.07)-.06,c+s*(w/2+.07)+.06,y0+.1,sill+h+.1,.04);block(f,c-w/2-.14,c+w/2+.14,sill+h+.04,sill+h+.17,.06);block(f,c-w/2-.12,c+w/2+.12,sill-.14,sill-.02,.08);if(round)m.arch(f,c,round,round,.2,.08,.06,12,0,360)})}k.solid(many(r,8),y0,y1,{openings:list})}
    upper(1.85,23.1,27.2,24.1,2.4,.6);crown(1.85,27.15,.42,.24);skirt(1.98,1.6,27.55,28.4,4)
    upper(1.5,28.3,31.4,28.85,2.05,.52);crown(1.5,31.38,.42,.24);belt(1.8,1.8,31.78,31.88,8,WORN);rail(1.72,31.88,.98,24,8)
    upper(1.18,31.8,35.2,32.25,1.6,.46,34.5);crown(1.18,35.18,.42,.28)
    // Lead roof with ribs, gilded ball and rod.
    const list=[[1.46,35.6],[1.22,35.75],[.98,36.4],[.72,37.6],[.48,38.9],[.3,40.1],[.24,40.7]];k.using({ink:LEAD,kind:PLAIN,loose:'roof'},()=>{for(let i=1;i<list.length;i++){const A=many(list[i-1][0],8),B=many(list[i][0],8);for(let a=0;a<8;a++){const j=(a+1)%8,[y0,y1]=[list[i-1][1],list[i][1]];k.quad([A[j][0],y0,A[j][1]],[A[a][0],y0,A[a][1]],[B[a][0],y1,B[a][1]],[B[j][0],y1,B[j][1]]);loose('#8b939a',PLAIN,()=>k.beam([A[a][0],y0+.02,A[a][1]],[B[a][0],y1+.02,B[a][1]],.07,.07))}}k.lid(many(1.46,8),35.6,[],true);k.lid(many(.24,8),40.7)})
    loose('#b08a48',PLAIN,()=>{const n=8;for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI;k.cone(X,Z,Math.max(.02,Math.sin(a)*.46),Math.max(.02,Math.sin(b)*.46),41.15-Math.cos(a)*.46,41.15-Math.cos(b)*.46,20,{under:false,over:false})}});loose('#4a4d50',IRON,()=>k.cone(X,Z,.05,.02,41.5,44,6))
  })
  // Stone posts with an iron ball, joined by chains.
  k.using({loose:true},()=>{const post=[30,52,75,98,120,143,213,235,258,281,303,326].map(b=>b-T),pt=b=>{const [x,z]=p2(b,8.7);return [x,z]};for(const b of post){const [x,z]=pt(b);loose('#aba38f',PLAIN,()=>{k.cone(x,z,.42,.42,-.1,.2,12);k.cone(x,z,.3,.27,.2,.85,12);k.cone(x,z,.34,.34,.55,.66,12);k.cone(x,z,.3,.08,.85,1.05,12)});loose('#5a463c',IRON,()=>{k.cone(x,z,.05,.1,1.03,1.12,8);k.cone(x,z,.1,.02,1.12,1.22,8)})}
    loose('#6b4d3c',IRON,()=>{for(let i=0;i<post.length;i++){const a=post[i],b=post[(i+1)%post.length];if(Math.abs(b-a)>24)continue;const [p,q]=[pt(a),pt(b)],s=t=>[p[0]+(q[0]-p[0])*t,.8-Math.sin(t*Math.PI)*.42,p[1]+(q[1]-p[1])*t];for(let j=0;j<8;j++)k.beam(s(j/8),s((j+1)/8),.05)}})})
}

/** The keeper's lodge: a square house under a round dome. */
function lodge(k,m,o,ground){
  const {loose,block}=m,D=turned(141,-16.2,87),{box,F,P}=D,W=2.75,y=ground(141,-16)
  k.using({...story(['Keeper’s lodge','Pavillon des Wärters'],['The small pavilion of the keeper is another part of the old estate that survives.','Der kleine Pavillon des Wärters ist ein weiterer erhaltener Teil des alten Besitzes.']),ink:'#d8d1ba',kind:ASHLAR},()=>{
    const s=F(-W,W,W,W),e=F(W,W,W,-W),n=F(W,-W,-W,-W),w=F(-W,-W,-W,W),c=W
    k.solid(box(-W,-W,W,W),y-1,y+4.6,{openings:[[s.at(c),y+.3,'rect',1.2,3.7,.24,'pane'],[w.at(c),y+.3,'rect',1.2,3.7,.24,'pane']]})
    for(const f of [s,w])loose('#e6e0d0',WOOD,()=>{const b=(u0,u1,a,z)=>block(f,u0,u1,a,z,-.12,-.2);b(c-.6,c+.6,y+.3,y+1);b(c-.6,c+.6,y+2.65,y+2.8);for(const u of [-.57,0,.57])b(c+u-.05,c+u+.05,y+.3,y+4);for(const u of [-.3,.3])b(c+u-.02,c+u+.02,y+1,y+4);for(let i=1;i<9;i++)b(c-.6,c+.6,y+1+i*.36-.02,y+1+i*.36+.02)})
    for(const f of [s,e,n,w]){loose('#c4bca6',PLAIN,()=>{block(f,-.06,c-.62,y-.8,y+1.05,.1);block(f,c+.62,f.long+.06,y-.8,y+1.05,.1);for(const [a,b] of [[-.03,1.1],[f.long-1.1,f.long+.03]])block(f,a,b,y+1.05,y+4.4,.07)});loose(PALE,PLAIN,()=>{for(const q of [c-1.05,c+1.05]){block(f,q-.2,q+.2,y+3.1,y+4.4,.1);block(f,q-.26,q+.26,y+3,y+3.14,.2);m.arch(f,q,y+4.18,y+4.18,.1,.05,.14,10,0,360);for(const i of [-.12,0,.12])block(f,q+i-.03,q+i+.03,y+3.2,y+3.9,.14)}block(f,-.1,f.long+.1,y+4.4,y+4.7,.2,-.1,.1);block(f,-.2,f.long+.2,y+4.7,y+4.95,.36,-.1,.22)})}
    k.solid(box(-W,-W,W,W),y+4.5,y+4.95);const [x,z]=P(0,0)
    k.using({ink:'#6a5a50',kind:SLATE},()=>{const a=box(-W-.55,-W-.55,W+.55,W+.55),b=box(-2.2,-2.2,2.2,2.2);for(let i=0;i<4;i++){const j=(i+1)%4;o.up([a[i][0],y+4.92,a[i][1]],[a[j][0],y+4.92,a[j][1]],[b[j][0],y+5.95,b[j][1]],[b[i][0],y+5.95,b[i][1]])}k.lid(b,y+5.95);k.lid(a,y+4.92,[],true)})
    o.bell(x,z,[0,1,2,3,4,5,6].map(i=>[Math.max(.3,2.6*Math.cos(i/6.4*1.5708)),y+5.3+2.7*Math.sin(i/6.4*1.5708)]),{n:32});loose(LEAD,PLAIN,()=>{k.cone(x,z,.6,.15,y+7.9,y+8.15,14);k.cone(x,z,.12,.12,y+8.1,y+8.5,8);k.cone(x,z,.12,.34,y+8.5,y+8.75,12);k.cone(x,z,.34,.05,y+8.75,y+9.1,12);k.cone(x,z,.05,.01,y+9.1,y+9.6,6)})
    const d=P(0,2);m.dormer(...d,177,y+6.6,{w:.6,h:.55,deep:1.3,ink:'#8d8272'});k.using({ink:'#a8644c',kind:BRICK},()=>k.solid(box(2,-.5,2.6,.6),y+4.8,y+8));loose('#6e675c',PLAIN,()=>k.solid(box(1.88,-.62,2.72,.72),y+7.75,y+8.05));loose('#b0603f',PLAIN,()=>{const [a,b]=P(2.3,.05);k.cone(a,b,.17,.14,y+8.05,y+8.45,10)})
    loose('#aaa28f',PLAIN,()=>{for(let i=0;i<2;i++)k.solid(box(-1-i*.25,W,1+i*.25,W+.4+i*.35),y-.4,y+.28-i*.14)})
  })
}

function park(k,m,o,ground){
  const {loose,block}=m
  k.using(story(['Half-moon pool','Halbmondbecken'],['The pool in the shape of a half moon lies at the highest point of the estate. A canal fed it from ponds more than 12 km away.','Das Becken in Form eines Halbmonds liegt am höchsten Punkt des Besitzes. Ein Kanal speiste es aus Teichen, die über 12 km entfernt sind.']),()=>{
    loose('#849a84',WATER,()=>k.lid(POOL,LEVEL))
    const bank=(a,b,ink,kind,y1,w=.7)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/12)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;for(let i=0;i<n;i++){const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;k.using({ink,kind},()=>k.box(frame(x,z,turn),l/n+.25,w,-3.2,y1))}}
    const i0=POOL.findIndex(p=>p[0]===139.1),n=POOL.length;for(let i=0;i<n;i++){const a=POOL[i],b=POOL[(i+1)%n],front=i>=i0&&i<i0+11;bank(a,b,ROUGH,RUBBLE,front?.06:-.35,front?.8:.7);if(front)bank(a,b,'#b8ae98',PLAIN,.16,1);bank(a,b,'#b9a888',PLAIN,LEVEL+.12,2)}
    // White fence along the round bank: posts of concrete with two rails.
    loose('#e4e2da',PLAIN,()=>{const line=[...POOL.slice(i0+12),...POOL.slice(0,10)],east=POOL.slice(12,27);for(const list of [line,east]){let rest=0,last=null;for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=[d[1]*1.9,-d[0]*1.9];for(let t=rest;t<l;t+=3){const x=a[0]+d[0]*t+s[0],z=a[1]+d[1]*t+s[1],y=ground(x,z);k.beam([x,y-.3,z],[x,y+1,z],.2);if(last)for(const h of [.42,.82])k.beam([last[0],last[1]+h,last[2]],[x,y+h,z],.07,.12);last=[x,y,z];rest=t+3-l}if(rest<0)rest=0}}})
  })
  k.using(story(['Terrace','Terrasse'],['The tower stands on a round terrace that juts out into the pool. Only it and the pool are left of the gardens of the palace.','Der Turm steht auf einer runden Terrasse, die in das Becken vorspringt.']),()=>{
    const hedge=(a,b,w,h)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/8),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;loose(HEDGE,LEAVES,()=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=ground(x,z);k.box(frame(x,z,turn),l/n+.05,w,y-.4,y+h)}})}
    hedge([-58,-5.6],[-10.6,-7.8],1.8,1.7);hedge([11,-9.8],[137,-18.4],1.8,1.7);hedge([-10.6,-8.4],[11,-9.4],1,.5)
    for(const [x,z] of [[28.8,-2],[29.1,5.3]])loose('#e8e5dc',PLAIN,()=>{const y=ground(x,z);k.box(frame(x,z,87),.9,.9,y-.2,y+.25);k.box(frame(x,z,87),.6,.6,y+.25,y+1.1);k.box(frame(x,z,87),.8,.8,y+1.1,y+1.25);k.cone(x,z,.24,.12,y+1.25,y+1.5,12);k.cone(x,z,.12,.44,y+1.5,y+1.95,14);k.cone(x,z,.44,.34,y+1.95,y+2.2,14);k.cone(x,z,.34,.52,y+2.2,y+2.4,14)})
    loose('#a23a2c',WOOD,()=>{for(const [x,z] of [[27,-9.6],[-34,-3.6],[70,-12.4]]){const y=ground(x,z),f=frame(x,z,87);k.box(f,1.6,.45,y+.4,y+.46);k.box(frame(x,z-.22,87),1.6,.05,y+.55,y+.9);for(const s of [-.7,.7])k.box(frame(x+s,z,87),.06,.4,y,y+.42)}})
    // Iron fence with its gate at the entrance.
    loose('#6d7371',IRON,()=>{const a=[138.2,-13.4],b=[139.2,8.6],n=88;for(let i=0;i<=n;i++){const t=i/n;if(t>.42&&t<.6)continue;const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=ground(x,z);k.beam([x,y,z],[x,y+2.5,z],i%11?.035:.09)}const q=(t,h)=>{const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return [x,ground(x,z)+h,z]};for(const h of [.35,2.2])for(const [s,e] of [[0,.42],[.6,1]])k.beam(q(s,h),q(e,h),.05);for(const t of [.42,.6])k.beam(q(t,0),q(t,3.1),.16);k.beam(q(.42,3.05),q(.6,3.05),.08)})
  })
}

export const castle=surveyed({
  id:'chanteloup',name:['Pagoda of Chanteloup','Pagode von Chanteloup'],place:['Amboise, France','Amboise, Frankreich'],spot:[0.97013,47.3911],zero:118.4,survey:200,office:'fr',park:150,reach:230,woods:[140,0.15],themes:[['5',['18th century','18. Jahrhundert']]],
  clear:clearOf([...BARE,[[-20,-12],[30,-14],[30,20],[-20,20]],[[-56,-14],[136,-22],[138,8],[-134,14]]]),
  level:[[arc(3.2,2.9,24.4,0,360,40),0],[POOL,()=>-3]],
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:5,story:2.9},parts:[]},
  more,
  about:['The palace of Chanteloup was pulled down after 1823; shown is what stands today. The ground, the pool, the trees and the width of the colonnade come from the laser survey and the aerial picture of the French mapping agency. The laser did not catch the slender top, so the upper storeys are read off photographs and scaled to the height of 44 m that the owners give, here up to the tip of the rod. Doors, railings and ornament are drawn after photographs, the pattern of the railings in simpler form. The lodge is estimated to about half a metre. The stairs inside are not shown.','Das Schloss Chanteloup wurde nach 1823 abgerissen, gezeigt ist, was heute steht. Gelände, Becken, Bäume und die Breite der Säulenhalle stammen aus der Laservermessung und dem Luftbild des französischen Kartenamts. Die schlanke Spitze hat der Laser nicht erfasst, daher sind die oberen Stockwerke aus Fotografien abgelesen und auf die Höhe von 44 m gebracht, die die Eigentümer nennen, hier bis zur Spitze der Stange. Türen, Gitter und Schmuck sind nach Fotografien gezeichnet, das Muster der Gitter vereinfacht. Der Pavillon des Wärters ist auf etwa einen halben Meter geschätzt. Die Treppen im Inneren fehlen.'],
  stages:[[2026,['Today','Heute'],['The pagoda of 1775 beside the half-moon pool. The palace is gone.','Die Pagode von 1775 am Halbmondbecken. Das Schloss ist verschwunden.']]],
  mini:{view:[[X,20.5,Z],160,12,175],foot:-3},table:[2.4,4,34,175],home:[[X,18,Z],163,5,86],cover:[[X,19,Z],166,3,70],
  sights:[[['Across the pool','Über das Becken'],[X,15,Z],188,3,140],[['Colonnade','Säulenhalle'],[X,5,Z],140,4,27],[['Greek key and balconies','Mäander und Balkone'],[X,13,Z],200,8,24],[['Top with gilded ball','Spitze mit goldener Kugel'],[X,35,Z],215,6,26],[['Keeper’s lodge','Pavillon des Wärters'],[141,4,-16],205,10,24],[['From above','Von oben'],[2,0,50],170,42,240]],
  story:[['The Duke of Choiseul, a minister of Louis XV, bought Chanteloup in 1761 and enlarged the palace from 1765. In December 1770 the king sent him away from Paris, and he settled here.','Der Herzog von Choiseul, Minister Ludwigs XV., kaufte Chanteloup 1761 und ließ das Schloss ab 1765 vergrößern. Im Dezember 1770 verbannte ihn der König aus Paris, und er lebte fortan hier.'],
    ['In 1775 he had the tower built as a monument to friendship, for those who had stayed loyal to him in exile. The architect Louis-Denis Le Camus took the pagoda in Kew Gardens near London as his example. Inside, 149 steps lead to the top.','1775 ließ er den Turm als Denkmal der Freundschaft errichten, für alle, die ihm in der Verbannung treu geblieben waren. Der Architekt Louis-Denis Le Camus nahm sich die Pagode in Kew Gardens bei London zum Vorbild. Innen führen 149 Stufen nach oben.'],
    ['From 1802 the palace belonged to the chemist Chaptal, who grew beet for sugar here. He sold it in 1823. The Duke of Orléans, later King Louis-Philippe, bought the pagoda; dealers pulled down the palace and divided the park.','Ab 1802 gehörte das Schloss dem Chemiker Chaptal, der hier Rüben für Zucker anbaute. 1823 verkaufte er es. Der Herzog von Orléans, der spätere König Louis-Philippe, kaufte die Pagode, Händler rissen das Schloss ab und teilten den Park auf.']],
  sources:[['Pagode de Chanteloup: history','https://www.pagode-chanteloup.com/histoire/'],['Pagode de Chanteloup','https://www.pagode-chanteloup.com/']]
})
