import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the garden front to the east, v from the
// forecourt over the moat and the court to the garden. The zero lies 79 m above the sea; the court is at .3, the garden side at -1.4.
const Q=turned(0,0,60.5),{P,F,box,ring,bear}=Q
const PLASTER='#d3c4a8',STONE='#e8dfca',GREY='#cfc6b0',SLATES='#5b5f66',LEAD='#8d949b',PANE='#f0eee8',ROUGH='#b5aa94',BRICKS='#b98a72',TILE='#a8735a',GRAVEL='#b8a886',INK='#c08a78'
const EAVE=6,COURT=.3,WATER=-1.2,BED=-2.4,S=23.6,N=13.8
const story=(name,text)=>({item:{name,text}})
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-66,5],[38,-55],[66,-6],[-38,53]]]
const MOATS=[[-22.6,-36.4,-4.1,-24.6],[.2,-36.4,18,-24.6]]
const PONDS=MOATS.map(([a,b,c,d])=>ring([[a-.5,b-.5],[c+.4,b-.5],[c+.4,d+.5],[a-.5,d+.5]]))

function more(k,ground,p,data){
  pave(data,ring([[-28,23],[64,23],[66,43],[-28,43]]));pave(data,ring([[-26,-66],[24,-62],[24,-37],[-26,-37]]));pave(data,ring([[-14,-25],[18,-25],[18,14],[-14,14]]));pave(data,ring([[-46,-17],[-23,-17],[-23,16],[-46,16]]));pave(data,ring([[21,-16],[45,-16],[45,11],[21,11]]))
  k.using({ink:PLASTER,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  house(...all);wing(...all);pavilions(...all);barn(...all);yards(...all);court(...all)
  if(p.tree)for(const [u,v,h,kind,ink] of [[-34,-2,16,'round','#4d6636'],[-37,4,12,'round','#54703a'],[29,-6,19,'round','#47632f'],[33,-1,14,'round','#4d6636'],[-29,55,19,'spruce','#7f9489'],[1,61,20,'spruce','#3c5236']]){const [x,z]=P(u,v);p.tree(x,z,{h,kind,ink})}
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,hip}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const arcs=(u,y,w,r,n=10)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*r]})
  /** White wooden bars; rows of panes, thick ones in the middle and at `rail` (a part of the height). */
  const bars=(f,u,y,w,h,deep,rows,cols=4,rail=.68)=>loose(PANE,PLAIN,()=>{const q=(a,b,c,d)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));for(let i=0;i<=cols;i++){const x=u-w/2+w*i/cols,e=i%(cols/2)?.02:.05;q(Math.max(u-w/2,x-e),Math.min(u+w/2,x+e),y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.02,y+h*i/rows+.02);if(rail)q(u-w/2,u+w/2,y+h*rail-.06,y+h*rail+.06)})
  /** Toothed white stones, dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.6,h=.36,out=.03,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.5:w,a=dir>0?u:u-l,b=dir>0?u+l:u,Y=Math.min(y1,y+h);k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([s,v])=>spot(f,s,out,v)))}})
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  /** A window in white stone; tall: flat pilasters beside it from y0 to y1. */
  function win(f,u,y,w,h,{tall,rows=Math.round(h/.44),cols=4,rail,deep=.26,tooth=.4,cross}={}){
    bars(f,u,y,w,h,deep,rows,cols,rail);if(cross)loose(STONE,PLAIN,()=>{block(f,u-.09,u+.09,y,y+h,-.02,-deep);for(const r of [.38,.7])block(f,u-w/2,u+w/2,y+h*r-.07,y+h*r+.07,-.02,-deep)})
    for(const s of [-1,1])teeth(f,u+s*w/2,s,y-.1,y+h+.3,{w:tall?tooth+.45:tooth})
    loose(STONE,PLAIN,()=>{block(f,u-w/2,u+w/2,y+h,y+h+.3,.03);block(f,u-w/2-.1,u+w/2+.1,y-.14,y,.12);if(tall)for(const s of [-1,1]){const c=u+s*(w/2+.42);block(f,c-.17,c+.17,tall[0],tall[1]-.3,.11);block(f,c-.23,c+.23,tall[1]-.3,tall[1],.18);block(f,c-.21,c+.21,tall[0],tall[0]+.22,.16)}})
    return [[f.at(u),y,'rect',w,h,deep,'pane']]
  }
  /** A window under a round arch in a white frame. */
  function bow(f,u,y,w,h,{ink=STONE,shut}={}){
    m.arch(f,u,y,y+h-w/2,w/2,.24,.05,9);loose(ink,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.12)-.12,u+s*(w/2+.12)+.12,y,y+h-w/2,.05);block(f,u-w/2-.26,u+w/2+.26,y-.16,y,.12)})
    if(shut)loose('#e6e2d8',WOOD,()=>slab(f,[[u-w/2,y],[u+w/2,y],...arcs(u,y+h-w/2,w,w/2,8)],-.08,-.16));else bars(f,u,y,w,h-w/2,.24,3,4,0)
    return [[f.at(u),y,'round',w,h,.24,'pane']]
  }
  /** A dormer of white stone over the eaves: pilasters, cornice, a gable that curves inwards, shell and small urns. */
  function dormer(f,u,y,{w=1.5,h=2.3,deep=3.2,out=.1,crest=1.2,cross}={}){
    const W=w+1.15,g=f.part(u-W/2,u+W/2,out),c=W/2,T=y+h+.55,q=g.at
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid([q(0),q(W),q(W,-deep),q(0,-deep)],y-.9,T,{openings:[[q(c),y,'rect',w,h,.24,'pane']]}))
    bars(g,c,y,w,h,.24,Math.round(h/.44),4,cross?0:.68);if(cross)loose(STONE,PLAIN,()=>{block(g,c-.09,c+.09,y,y+h,-.02,-.24);block(g,c-w/2,c+w/2,y+h*.55-.07,y+h*.55+.07,-.02,-.24)})
    loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const x=c+s*(W/2-.26);block(g,x-.17,x+.17,y-.1,y+h+.05,.09);block(g,x-.24,x+.24,y+h+.05,y+h+.3,.17);block(g,x-.22,x+.22,y-.4,y-.1,.15)}block(g,-.05,W+.05,y-.16,y-.02,.14);block(g,-.1,W+.1,T-.2,T,.22,-.4);block(g,-.2,W+.2,T,T+.16,.32,-.5)
      const b=T+.16,e=W*.44,half=[[e,b],[e*.8,b+crest*.14],[e*.62,b+crest*.42],[e*.5,b+crest*.75],[e*.46,b+crest]];slab(g,[[c-e,b],[c+e,b],...half.slice(1).map(([a,v])=>[c+a,v]),...[...half].slice(1).reverse().map(([a,v])=>[c-a,v])],.02,-.3)
      for(const s of [-1,1]){for(let i=0;i<4;i++)k.beam(spot(g,c+s*half[i][0],0,half[i][1]),spot(g,c+s*half[i+1][0],0,half[i+1][1]),.3,.14);const [x,,z]=spot(g,c+s*(W/2-.1),-.05,0);k.cone(x,z,.09,.17,b,b+.28,6);k.cone(x,z,.17,.02,b+.28,b+.75,6)}
      const y1=b+crest;block(g,c-e*.56,c+e*.56,y1,y1+.12,.14,-.36);slab(g,[[c-.3,y1+.12],[c+.3,y1+.12],[c+.38,y1+.38],[c+.18,y1+.62],[c-.18,y1+.62],[c-.38,y1+.38]],.02,-.24);const [x,,z]=spot(g,c,-.11,0);k.cone(x,z,.09,.02,y1+.6,y1+.95,5)})
    hip([q(0,-.25),q(0,-deep-1.6),q(W,-deep-1.6),q(W,-.25)],q(c,-.25),q(c,-deep-1.6),T+.02,T+1.05,{over:.05,gables:[1,1]})
  }
  /** A small wooden dormer that stands on the slate. */
  const hatch=(f,u,y,inset)=>{const g=f.part(u-.42,u+.42,-inset),q=g.at;loose('#5a5148',WOOD,()=>k.solid([q(0),q(.84),q(.84,-1.3),q(0,-1.3)],y-.5,y+1.05));loose('#2d2a27',PLAIN,()=>block(g,.17,.67,y+.1,y+.9,.03));hip([q(0),q(0,-1.6),q(.84,-1.6),q(.84)],q(.42),q(.42,-1.6),y+1.03,y+1.7,{over:.12,gables:[1,1]})}
  const flue=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK}={})=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>{k.solid(r(0),y0,y1);k.solid(r(.08),y1-.55,y1-.4);k.solid(r(.1),y1-.2,y1+.02)})}
  /** Roofs with the ridge along u or along v; e0 and e1 are the lengths of the hips at the two ends, 0 for a gable. */
  const along=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(v0+v1)/2,...opt}={})=>hip([P(u1,v1),P(u0,v1),P(u0,v0),P(u1,v0)],P(u1-e1,mid),P(u0+e0,mid),y,top,{over:.25,gables:[e1?0:1,e0?0:1],...opt})
  const across=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(u0+u1)/2,...opt}={})=>hip([P(u1,v0),P(u1,v1),P(u0,v1),P(u0,v0)],P(mid,v0+e0),P(mid,v1-e1),y,top,{over:.25,gables:[e0?0:1,e1?0:1],...opt})
  /** The iron flowers on the pointed roofs. */
  const flower=(u,v,y)=>loose('#3f4246',IRON,()=>{const [x,z]=P(u,v);k.cone(x,z,.16,.05,y-.35,y+.2,6);k.beam([x,y,z],[x,y+1.7,z],.05);for(let i=0;i<6;i++){const a=i/6*6.2832,c=Math.cos(a),s=Math.sin(a);k.beam([x,y+1,z],[x+c*.34,y+1.3,z+s*.34],.03);k.beam([x+c*.34,y+1.3,z+s*.34],[x+c*.42,y+1.1,z+s*.42],.03)}})
  /** A slim turret of lead and slate on a pyramid with a hollow slope. */
  const lantern=(u,v,w,y,tip)=>{const r=(e,Y)=>[[-e,-e],[e,-e],[e,e],[-e,e]].map(([a,b])=>{const [x,z]=P(u+a,v+b);return [x,Y,z]}),lv=[r(w,y),r(w*.55,y+.8),r(.5,y+2.1)],[x,z]=P(u,v);k.using({ink:SLATES,kind:SLATE},()=>{for(let j=0;j<2;j++)for(let i=0;i<4;i++)o.up(lv[j][i],lv[j][(i+1)%4],lv[j+1][(i+1)%4],lv[j+1][i])})
    loose('#6d655c',PLAIN,()=>{k.cone(x,z,.62,.62,y+2,y+2.2,8);k.cone(x,z,.26,.26,y+2.2,y+3.4,8);for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,c=x+Math.cos(a)*.44,d=z+Math.sin(a)*.44;k.beam([c,y+2.2,d],[c,y+3.4,d],.09)}k.cone(x,z,.6,.66,y+3.3,y+3.5,8);k.cone(x,z,.66,.16,y+3.5,y+4.2,8);k.cone(x,z,.16,.04,y+4.2,y+4.8,8)});loose('#3f4246',IRON,()=>k.beam([x,y+4.7,z],[x,y+4.8+tip,z],.05))}
  return {slab,arcs,bars,teeth,belt,win,bow,dormer,hatch,flue,along,across,flower,lantern}
}

const A=-22.6,B=-13.4,C=9.5,D=18.8,MID=-2.05
function house(k,m,o,t){
  const {loose,block}=m,s=south(S,A,D),n=north(N,A,D),w=west(A,N,S),e=east(D,N,S),G=-1.4
  k.using(story(['Main house','Haupthaus'],['Jean Le Breton, lord of Villandry and secretary to King Francis I, had the house built around 1537. It is low and wide: one main floor between two pavilions under pointed roofs.','Jean Le Breton, Herr von Villandry und Sekretär von König Franz I., ließ das Haus um 1537 bauen. Es ist niedrig und breit: ein Hauptgeschoss zwischen zwei Pavillons unter spitzen Dächern.']),()=>{
    const open=[],SU=[-19.7,-10.6,-4.75,.65,6.45,14.6],NU=[13.6,7.1,1.05,-5.15,-10.6]
    for(const u of [...SU,-16.6]){const c=s.c(u);open.push(...t.win(s,c,1.65,1.55,2.75,{tall:[1.45,5.1]}));if(u!==-16.6)t.dormer(s,c,5.95)}
    for(const u of NU){const c=n.c(u);open.push(...t.win(n,c,.75,1.5,3.4,{tall:[.4,5.1]}));t.dormer(n,c,5.95,{h:2.15})}
    for(const u of [-8,-14.9+5.9,16.6])open.push([s.at(s.c(u)),-.7,'rect',.32,.36,.2,'dark']);open.push([s.at(s.c(MID)),1.6,'rect',1.7,2.4,.3,'door'])
    k.solid(box(A,N,D,S),-3,EAVE,{openings:open})
    for(const f of [s,n]){for(const u of [A+.02,B,C,D-.02]){const c=f.c(u);for(const q of u<A+1?[f===s?1:-1]:u>D-1?[f===s?-1:1]:[-1,1])t.teeth(f,c,q,f===s?G+.2:.5,5,{w:.62})}t.belt(f,[[5.1,.16,.12],[5.72,.12,.1],[EAVE-.14,.18,.26]]);if(f===s)t.belt(f,[[1.3,.16,.1]])}
    loose('#dccbb0',PLAIN,()=>{for(const [a,b] of [[-18.2,-14],[-9,-6.4],[2.3,5],[8.2,13]])block(s,s.c(a),s.c(b),5.28,5.7,.02)});loose(INK,PLAIN,()=>{for(const [a,b] of [[-18,-14.2],[-8.9,-6.5],[2.4,4.9],[8.4,12.8]])for(let u=a;u<b;u+=.34)block(s,s.c(u),s.c(u)+.2,5.4,5.58,.03)})
    // Roofs: a low ridge from end to end, the high middle and the two points.
    t.along(A+1,N,D+.4,S,EAVE,10.9,{e0:3});t.along(-13.1,N-.05,9.2,S+.05,EAVE,14.8,{e0:3.4,e1:3.9})
    for(const [a,b,c] of [[A,B,-18.1],[C,D,13.9]]){t.across(a,N-.08,b,S+.08,EAVE,16.2,{e0:4.6,e1:4,mid:c});t.flower(c,N+4.7,16.1);t.flower(c,S-4.1,16.1)}
    for(const u of [-9.7,5.3]){const [x,z]=P(u,18.7);m.finial(x,14.8,z,1.7)}
    t.flue(-21.7,18.6,1.25,1.9,8,17);t.flue(-13.8,19.7,.95,1.5,9,15.5);t.flue(-1.2,18.4,.5,.9,14,16);t.flue(3.3,20.6,.7,1.5,11,16.3);t.flue(17.5,18.6,1.15,1.6,9,15.2);t.flue(-4.8,18.3,.5,.8,14,15.7)
    for(const u of [-7.2,4.9]){t.hatch(s,s.c(u),9.6,2);t.hatch(n,n.c(u),9.6,2)}t.hatch(s,s.c(-18.1),10,1.9);t.hatch(s,s.c(13.9),10,1.9)
    // Middle of the court front: a niche below, another with a figure above, and the turret.
    const c=n.c(MID),g=n.part(c-1.35,c+1.35,.12);k.using({ink:STONE,kind:ASHLAR},()=>k.solid([g.at(0),g.at(2.7),g.at(2.7,-3.4),g.at(0,-3.4)],COURT-.6,9,{openings:[[g.at(1.35),.9,'round',1.6,3.4,.7,'niche'],[g.at(1.35),6.15,'rect',1.35,2.35,.6,'niche']]}))
    loose(STONE,PLAIN,()=>{for(const q of [.24,2.46])for(const [a,b] of [[.4,4.8],[6.1,8.4]]){block(g,q-.17,q+.17,a,b,.1);block(g,q-.23,q+.23,b,b+.28,.18)}for(const [y,h,u] of [[5.1,.16,.2],[5.86,.16,.26],[8.8,.24,.34]])block(g,-.1,2.8,y,y+h,u);for(let i=0;i<8;i++)block(g,.55+i*.21,.65+i*.21,5.3,5.82,.08)})
    {const [x,z]=g.at(1.35,-.32);loose('#b9ae98',PLAIN,()=>block(g,.7,2,6.15,8.5,-.52,-.58));m.figure(x,6.2,z,1.75,{ink:'#d9d2c2',turn:bear(0)});loose('#d9d2c2',PLAIN,()=>{k.cone(x,z,.22,.17,.9,2.1,10);k.cone(x,z,.27,.27,2.1,2.2,10);k.cone(x,z,.12,.2,2.2,2.5,8);k.cone(x,z,.13,.15,2.5,2.65,8);k.cone(x,z,.15,.02,2.65,2.9,8)});t.lantern(MID,N+1.35,1.5,9.05,1.5)}
    loose(GREY,PLAIN,()=>{for(let i=0;i<2;i++)k.solid(box(-6.6-i*.35,N-1-i*.4,2.5+i*.35,N+.1),-.1,.62-i*.16)})
  })
  k.using(story(['Porch on the garden side','Portikus auf der Gartenseite'],['Two flights of steps lead up to an open arch. A verse painted in red below the upper room tells how Villesavin grew out of a great forest, and names 1537 and Jean Le Breton.','Zwei Treppenläufe führen zu einem offenen Bogen. Ein rot gemalter Vers unter dem oberen Zimmer erzählt, wie Villesavin aus einem großen Wald entstand, und nennt 1537 und Jean Le Breton.']),()=>{
    const a=MID-1.85,b=MID+1.85,V=S+2.9,f=south(V,a,b),l=west(a,S-.1,V),r=east(b,S-.1,V),d=.55,L=f.long,arch=(w,y,h)=>t.arcs(0,y+h-w/2,w,w/2,10).reverse()
    k.using({ink:STONE,kind:ASHLAR},()=>{
      k.solid(box(a,S-.1,b,V),-2.4,1.6,{openings:[[f.at(L/2),-1.4,'round',2.1,1.45,.8,'dark']],top:[GREY,PAVING]})
      for(const [g,w] of [[f,2.3],[l,1.75],[r,1.75]]){const W=g.long,mid=W/2;k.plate(g.frame(mid,-d/2),[[-W/2,1.6],[-w/2,1.6],...arch(w,1.6,3),[w/2,1.6],[W/2,1.6],[W/2,5.4],[-W/2,5.4]],[],d);m.arch(g,mid,1.6,4.6-w/2,w/2,.22,.05,10)}
      const up=[];for(const u of [L/2-.68,L/2+.68])up.push(...t.bow(f,u,6.6,.85,1.6));for(const g of [l,r])up.push(...t.bow(g,g.long/2,6.6,.85,1.6));k.solid(box(a,S-.1,b,V),5.4,9.1,{openings:up})})
    for(const g of [f,l,r]){t.belt(g,[[5.05,.16,.14],[5.95,.14,.12],[6.15,.16,.26],[8.75,.14,.12],[8.95,.2,.3]]);loose(STONE,PLAIN,()=>{for(const u of [.24,g.long-.24])for(const [p,q] of [[1.6,4.75],[6.3,8.45]]){block(g,u-.18,u+.18,p,q,.08);block(g,u-.23,u+.23,q,q+.26,.16)}})}
    loose(INK,PLAIN,()=>{for(let j=0;j<3;j++)for(let i=0;i<15;i++)if((i*7+j*3)%6)block(f,.62+i*.17,.74+i*.17,5.3+j*.2,5.4+j*.2,.03)})
    t.lantern(MID,V-1.75,1.95,9.15,2.6)
    // Steps to both sides, along the wall.
    for(const q of [-1,1]){const e=q<0?a:b,H=3,go=3.9,n=17;loose(GREY,PLAIN,()=>{for(let i=0;i<n;i++){const u0=e+q*(i*go/n),u1=e+q*((i+1)*go/n);k.solid(box(Math.min(u0,u1),S,Math.max(u0,u1),V-.45),-2.4,1.6-(i+1)*H/n)}})
      const g=south(V,Math.min(e,e+q*4.3),Math.max(e,e+q*4.3)),lo=q<0?0:g.long,hi=q<0?g.long:0;k.using({ink:STONE,kind:ASHLAR},()=>{const p=[[lo,-2.4],[hi,-2.4],[hi,2.1],[lo,-1.05]];t.slab(g,q<0?p:p.reverse(),-.02,-.45)});loose(GREY,PLAIN,()=>{k.beam(o.spot(g,lo,-.23,-1),o.spot(g,hi,-.23,2.16),.6,.14);k.beam(o.spot(g,q<0?.9:g.long-.9,.01,-.8),o.spot(g,hi,.01,1.55),.08,.12)})}
  })
}

function wing(k,m,o,t){
  const {loose,block}=m,a=-22.4,b=-14,V0=-17.6,V1=14,E=5.7,e=east(b,V0,N),w=west(a,V0,16)
  k.using(story(['West wing','Westflügel'],['The wing along the court has tall windows and two kinds of dormers: large ones of stone with shells on top and small ones of wood.','Der Flügel am Hof hat hohe Fenster und zweierlei Gauben: große aus Stein mit Muscheln an der Spitze und kleine aus Holz.']),()=>{
    const op=[],q=v=>e.c(v);for(const v of [-13.6,-10])op.push(...t.win(e,q(v),.95,.95,2.7,{cols:2,rail:0,tooth:.36}));for(const v of [-4.6,-.6])op.push(...t.win(e,q(v),1.1,1.4,2.3,{tall:[.9,3.9]}));for(const v of [4.6,7.4])op.push(...t.win(e,q(v),1.1,.8,2.1,{cols:2,rail:0,tooth:.36}));op.push([e.at(q(10.6)),.4,'rect',1,2.5,.3,'door']);t.teeth(e,q(10.6)-.5,-1,.4,3.2,{w:.35});t.teeth(e,q(10.6)+.5,1,.4,3.2,{w:.35})
    for(const v of [-5.4,2.4,9.8])t.dormer(e,q(v),5.7,{w:1.2,h:1.75,crest:1.05})
    for(const v of [-9.4,-2.4]){const g=e.part(q(v)-.55,q(v)+.55,-.3),p=g.at;loose('#e9e5da',PLAIN,()=>k.solid([p(0),p(1.1),p(1.1,-2.4),p(0,-2.4)],5.5,7.4,{openings:[[p(.55),5.95,'rect',.7,1.2,.15,'pane']]}));t.bars(g,.55,5.95,.7,1.2,.15,3,2,0);o.hip([p(0),p(0,-3.4),p(1.1,-3.4),p(1.1)],p(.55),p(.55,-3.4),7.38,7.9,{over:.14,gables:[1,1]})}
    {const u=q(-16.2);loose('#37404a',PLAIN,()=>t.slab(e,Array.from({length:12},(_,i)=>[u+Math.cos(i/12*6.2832)*.42,3.6+Math.sin(i/12*6.2832)*.42]),.03,-.05));loose(STONE,PLAIN,()=>{for(let i=0;i<12;i++){const s=j=>o.spot(e,u+Math.cos(j/12*6.2832)*.52,.05,3.6+Math.sin(j/12*6.2832)*.52);k.beam(s(i),s(i+1),.2,.12)}});loose(PANE,PLAIN,()=>{block(e,u-.03,u+.03,3.2,4,.05);block(e,u-.4,u+.4,3.57,3.63,.05)})}
    for(const v of [-14,-10,-5,0,5,10])op.push(...t.win(w,w.c(v),.8,1.1,2.2));for(const v of [-12,-2.5,7.5])t.dormer(w,w.c(v),5.7,{w:1,h:1.5,crest:.9})
    k.solid(box(a,V0,b,V1),-1.5,E,{openings:op});for(const f of [e,w])t.belt(f,[[E-.34,.2,.1],[E-.14,.16,.22]]);t.belt(e,[[.35,.14,.08]])
    t.across(a,V0,b,19,E,10.6,{mid:-18.2});t.flue(-18.2,-3.6,1.1,1.9,9.5,13.4);t.flue(-18.3,1.6,1,1.5,9.5,12.6);t.flue(-18.4,8,1,1.2,9.5,12.3)
    loose(ROUGH,PLAIN,()=>block(e,0,e.long,-.4,.36,.06))
  })
}

/** The two square pavilions with their feet in the moat. */
function pavilions(k,m,o,t){
  const {loose,block}=m,V0=-26.8,V1=-17.4,E=6.2
  const one=(a,b,out)=>{
    const n=north(V0,a,b),s=south(V1,a,b),inn=out<0?east(b,V0,V1):west(a,V0,V1),off=out<0?west(a,V0,V1):east(b,V0,V1),op=[],c=n.long/2,x=v=>inn.c(v),mid=(a+b)/2
    if(out<0){op.push(...t.win(n,c,1.5,1.6,2.9,{tall:[1,5.2],cross:true}));op.push(...t.win(inn,x(-20.6),.95,1.7,3.4,{tall:[.6,5.2],cross:true}))}
    else{for(const d of [-1.9,1.9])op.push(...t.bow(n,c+d,1.45,1.35,2.15));loose('#a49a86',PLAIN,()=>{for(const d of [-1.9,1.9]){block(n,c+d-.05,c+d+.05,1.45,3.3,-.06,-.2);for(const q of [-1,1])for(let i=0;i<4;i++){const g=j=>o.spot(n,c+d+q*.33+Math.cos(j/4*Math.PI)*.31,-.12,2.7+Math.sin(j/4*Math.PI)*.34);k.beam(g(i),g(i+1),.07,.1)}}})
      op.push(...t.win(inn,x(-20.2),.95,1.6,3.4,{tall:[.6,5.2],cross:true}),[inn.at(x(-23.2)),.35,'round',1,2.3,.4,'door']);m.arch(inn,x(-23.2),.35,2.15,.5,.26,.06,9);loose(STONE,PLAIN,()=>{for(const q of [-1,1])block(inn,x(-23.2)+q*.64-.13,x(-23.2)+q*.64+.13,.35,2.15,.06);block(inn,x(-23.2)-.85,x(-23.2)+.85,2.95,3.1,.12)})}
    t.dormer(n,c,6.35,{w:1.6,h:2.7,crest:1.65,deep:3.4,cross:out>0});t.dormer(inn,x(out<0?-20.6:-20.2),6.35,{w:1.6,h:2.7,crest:1.65,deep:3.4,cross:out>0})
    k.solid(box(a,V0,b,V1),-1,E,{openings:op});k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(a-.06,V0-.06,b+.06,V1+.02),BED-.6,.85,{out:.35}))
    for(const f of [n,s,inn,off]){t.belt(f,[[.8,.16,.12],[5.2,.14,.1],[E-.16,.2,.26]]);for(const u of [0,f.long])t.teeth(f,u,u?-1:1,1,5.1,{w:.75,h:.42})}
    t.across(a,V0,b,V1,E,15.6,{e0:3.6,e1:3.4});for(const v of [V0+3.6,V1-3.4]){const [X,Z]=P(mid,v);loose(LEAD,PLAIN,()=>k.cone(X,Z,.2,.05,15.4,16.1,6))}t.hatch(inn,x(-22),11.6,2.8)
    t.flue(out<0?a+1.2:b-1.2,-21.6,1.1,1.9,8,13.8)
  }
  k.using(story(['North-west pavilion','Nordwestpavillon'],['Two pavilions with steep roofs frame the court towards the moat. Large windows and stone dormers stand one above the other.','Zwei Pavillons mit steilen Dächern rahmen den Hof zum Graben hin. Große Fenster und steinerne Gauben stehen übereinander.']),()=>one(-23.6,-14.3,-1))
  k.using(story(['Chapel pavilion','Kapellenpavillon'],['Two round-arched windows with tracery show where the chapel lies. The small arched door opens to the court.','Zwei Rundbogenfenster mit Maßwerk zeigen, wo die Kapelle liegt. Die kleine Bogentür öffnet sich zum Hof.']),()=>one(9.7,18.8,1))
}

function barn(k,m,o,t){
  const {loose,block}=m,a=D,b=45.6,V0=12.6,V1=23.9,E=8.6,s=south(V1,a,b),n=north(V0,a+2.4,b),e=east(b,V0,V1),G=-1.2
  k.using(story(['Long outbuilding','Langes Nebengebäude'],['A long plain house continues the garden front. Its upper windows are only outlined in white stone.','Ein langes, schlichtes Haus setzt die Gartenfront fort. Seine oberen Fenster sind nur in weißem Stein umrissen.']),()=>{
    const op=[],L=[20.6,23.2,26,33.8,36.8,41.5],U=[21,23.6,27.4,32.2,35.2,41.5];for(const u of L)op.push(...t.win(s,s.c(u),.75,1.15,2.7,{cols:4,rail:0}));op.push([s.at(s.c(29.8)),G,'rect',2.2,4.3,.5,'dark']);for(const u of [30.4,33.7,38.4])op.push([s.at(s.c(u)),7.4,'rect',.32,.5,.3,'dark'])
    for(const u of U){const c=s.c(u);loose('#d9cbb0',PLAIN,()=>block(s,c-.6,c+.6,5,7.6,.015));for(const q of [-1,1])t.teeth(s,c+q*.6,q,4.95,7.7,{w:.5});loose(GREY,PLAIN,()=>block(s,c-.7,c+.7,4.8,4.95,.08))}
    for(const u of [25,30,35,40])op.push(...t.win(n,n.c(u),4.8,1.1,1.8))
    loose('#8a7d6b',WOOD,()=>block(s,s.c(29.8)-1.5,s.c(29.8)+1.5,3.1,3.45,.06))
    k.solid([[a,N],[a+2.4,N],[a+2.4,V0],[b,V0],[b,V1],[a,V1]].map(([u,v])=>P(u,v)),-3,E,{openings:op});for(const f of [s,n,e]){t.belt(f,[[E-.3,.24,.14]]);t.teeth(f,f.long,-1,G+.2,E-.4,{w:.8,h:.44})}t.belt(s,[[4.5,.12,.06]]);t.teeth(s,0,1,G+.2,E-.4,{w:.8,h:.44});t.teeth(e,0,1,G+.2,E-.4,{w:.8,h:.44})
    t.along(a,V0,b,V1,E,13.7,{e0:3.4,e1:3.2,mid:18.4});t.flue(22.6,18.4,.9,1.2,12,15)
  })
  k.using(story(['Dovecote','Taubenhaus'],['The round tower from the 16th century still has its ladder that turns on a post, to reach 1,500 nesting holes in the wall.','Der runde Turm aus dem 16. Jahrhundert besitzt noch seine drehbare Leiter an einem Pfosten, mit der man 1500 Nistlöcher in der Wand erreichte.']),()=>{
    const [x,z]=P(50.5,20),r=3.9,E=7.7;k.using({ink:'#cfbf9f',kind:PLAIN},()=>k.solid(drum(x,z,r,[[bear(5),1.4]],40),-2.4,E,{openings:[[side(x,z,r,bear(5),1.4).at(.7),-.9,'rect',1,1.9,.4,'door']]}))
    loose(STONE,PLAIN,()=>{for(const [a,b,y0,y1] of [[r+.02,r+.2,6,6.14],[r+.2,r+.02,6.14,6.3],[r+.02,r+.26,E-.3,E+.02]])k.cone(x,z,a,b,y0,y1,40)})
    k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,r+.4,r*.86,E-.05,E+.6,40);k.cone(x,z,r*.86,.12,E+.6,12.1,40,{under:false})});loose('#6d6357',PLAIN,()=>{k.cone(x,z,.3,.1,11.7,12.4,8);k.cone(x,z,.1,.2,12.4,12.7,8);k.cone(x,z,.2,.04,12.7,13.3,8)});loose('#3f4246',IRON,()=>k.beam([x,13.2,z],[x,14.6,z],.05))
    for(const g of [200,20,110]){const f=side(x,z,r-.5,bear(g),1.5),p=f.at;loose(STONE,PLAIN,()=>k.solid([p(0),p(1.5),p(1.5,-1.9),p(0,-1.9)],E,9.5,{openings:[[p(.75),E+.35,'rect',.85,1.2,.5,'dark']]}));o.hip([p(0),p(0,-2.4),p(1.5,-2.4),p(1.5)],p(.75),p(.75,-2.4),9.5,10.2,{over:.18,gables:[1,1]})}
    const f=side(x,z,r-.03,bear(196),1.4);loose(STONE,PLAIN,()=>{block(f,.2,1.2,3,4.7,.14);block(f,.1,1.3,4.7,4.9,.24);block(f,.1,1.3,2.8,3,.22);t.slab(f,[[.35,2.35],[1.05,2.35],[1.2,2.8],[.2,2.8]],.14,-.05)});loose('#c9bea6',PLAIN,()=>block(f,.36,1.04,3.15,4.55,.17))
  })
}

function yards(k,m,o,t){
  const {loose,block}=m,T={ink:TILE,kind:TILES,ridge:TILE}
  const text=story(['Yards','Wirtschaftshöfe'],['Low ranges close a yard on either side of the house. The one in the west has a gate of brick and stone with pinnacles, in the style of the 19th century.','Niedrige Gebäude umschließen auf beiden Seiten des Hauses einen Hof. Der westliche hat ein Tor aus Ziegeln und Stein mit Fialen, im Stil des 19. Jahrhunderts.'])
  k.using(text,()=>{
    // West: north range with the gate, west range under tiles, south range.
    const n=north(-24.9,-56,-23.6),s=south(-17.6,-46,-22.4),op=[];for(const u of [-52.5,-49,-39.6,-36.4,-33,-29.6,-26.4])op.push(...t.bow(n,n.c(u),1.2,1.15,2.1,{shut:1}));for(const u of [-41,-35,-29])op.push(...t.win(s,s.c(u),.9,1.1,1.9))
    k.solid(box(-56,-24.9,-23.4,-17.6),-1.6,4.3,{openings:op});t.belt(n,[[4,.26,.16]]);t.belt(s,[[4,.26,.16]]);t.along(-56,-24.9,-20,-17.6,4.3,8.1,{e0:3});t.flue(-47.6,-21.2,.9,.9,7.4,9.4);t.flue(-38.8,-21.2,.9,.9,7.4,9.3)
    {const c=n.c(-44),g=n.part(c-1.9,c+1.9,.5),q=g.at;k.using({ink:BRICKS,kind:BRICK},()=>{k.plate(g.frame(1.9,-.45),[[-1.9,-.6],[-1.05,-.6],[-1.05,2.5],[-.8,3.1],[0,3.75],[.8,3.1],[1.05,2.5],[1.05,-.6],[1.9,-.6],[1.9,4.9],[0,7.9],[-1.9,4.9]],[],.9)});loose('#6b5a48',WOOD,()=>block(g,.8,3,.2,3.2,-.6,-.7))
      loose(STONE,PLAIN,()=>{for(const e of [-1,1]){k.beam(o.spot(g,1.9+e*2.1,-.4,4.7),o.spot(g,1.9,-.4,8.05),1.1,.22);const pts=[[1.05,2.5],[.8,3.1],[0,3.75]];for(let i=0;i<2;i++)k.beam(o.spot(g,1.9+e*pts[i][0],.02,pts[i][1]),o.spot(g,1.9+e*pts[i+1][0],.02,pts[i+1][1]),.2,.22);block(g,1.9+e*1.12-.12,1.9+e*1.12+.12,-.2,2.5,.08);const [x,z]=q(1.9+e*2.15,-.4);k.solid([q(1.9+e*2.15-.3,.05),q(1.9+e*2.15+.3,.05),q(1.9+e*2.15+.3,-.7),q(1.9+e*2.15-.3,-.7)],-.6,5.2);k.cone(x,z,.36,.03,5.2,6.9,4)}const [x,z]=q(1.9,-.4);k.cone(x,z,.14,.04,8,8.9,5)})
      loose('#7f8f86',PLAIN,()=>t.slab(g,Array.from({length:12},(_,i)=>[1.9+Math.cos(i/12*6.2832)*.42,5.1+Math.sin(i/12*6.2832)*.42]),.05,-.1));o.hip([q(0,-.5),q(0,-5),q(3.8,-5),q(3.8,-.5)],q(1.9,-.5),q(1.9,-5),4.9,7.6,{over:.05,gables:[1,1]})}
    const w=west(-55.4,-17.6,24),e=east(-46.4,-17,16.6),ow=[],oe=[];for(const v of [-12,-3,7,17])ow.push([w.at(w.c(v)),.6,'rect',.9,1.3,.25,'pane']);for(const v of [-13,-4,5])oe.push([e.at(e.c(v)),-.7,'round',2.2,2.9,.4,'door']);for(const v of [-8.6,.4,10])oe.push(...t.win(e,e.c(v),.6,.9,1.3,{cols:2,rail:0}))
    k.solid(box(-55.4,-18,-46.4,24),-3,3.6,{openings:[...ow,...oe]});t.across(-55.4,-23,-46.4,24,3.6,7.6,{e1:3.6,...T})
    const S1=24,r=south(S1,-50,A),h=north(16.6,-46.4,A),os=[],oh=[];for(const u of [-46,-41.6,-37.2,-32.8,-28.4])os.push(...t.win(r,r.c(u),.3,1.15,1.7,{cols:4,rail:0}));for(const u of [-46,-41.6,-37.2,-32.8,-28.4])loose('#c4c8c8',WOOD,()=>{for(const q of [-1,1])block(r,r.c(u)+q*.92-.3,r.c(u)+q*.92+.3,.25,2.05,.1)})
    os.push([r.at(r.c(-24.6)),-1.5,'rect',.95,1.9,.3,'door']);for(const u of [-41,-34,-28])oh.push(...t.win(h,h.c(u),.2,1,1.8))
    k.solid(box(-46.6,16.6,A+.1,S1),-3,3.5,{openings:[...os.filter(([q])=>Math.hypot(q[0]-r.at(r.c(-46))[0],q[1]-r.at(r.c(-46))[1])>.1),...oh]});t.belt(r,[[3.2,.24,.12]]);t.along(-50.5,16.6,A+.2,S1,3.5,7.6,{e0:3.6});t.flue(-31,20.3,.8,.9,7,9)
  })
  k.using(text,()=>{
    // East: north range with a gate, the long range under tiles, a shed.
    const n=north(-24.9,18.6,47),s=south(-17.6,18.6,46),op=[];for(const u of [21.4,24.8,28.2,31.6,35])op.push(...t.bow(n,n.c(u),1.2,1.15,2.1,{shut:1}));for(const u of [24,30,36])op.push(...t.win(s,s.c(u),.9,1.1,1.8))
    k.solid(box(18.6,-24.9,47,-17.6),-1.6,4.3,{openings:op});t.belt(n,[[4,.26,.16]]);t.along(16,-24.9,38,-17.6,4.3,7.6);t.along(37.8,-24.9,50,-17.6,4.3,7.7,T)
    {const g=n.part(n.c(40.6)-1.9,n.c(40.6)+1.9,.4),q=g.at;k.solid([q(0),q(3.8),q(3.8,-4),q(0,-4)],-1,4.9,{openings:[[q(1.9),.2,'round',2.2,3.6,.6,'door']]});m.gable(g,4.9,7.7,{thick:.5,mid:1.9});o.hip([q(0,-.4),q(0,-5),q(3.8,-5),q(3.8,-.4)],q(1.9,-.4),q(1.9,-5),4.9,7.6,{over:.2,gables:[1,1]});for(const u of [0,3.8])t.teeth(g,u,u?-1:1,.2,4.8)}
    t.flue(29.8,-21.2,.9,.9,7,9)
    const w=west(45.6,-17.6,V),e=east(55.6,-25,15.4),ow=[],oe=[];for(const v of [-12,-3,6])ow.push([w.at(w.c(v)),.3,'round',2.4,3.2,.4,'door']);for(const v of [-18,-8,2,11])oe.push([e.at(e.c(v)),1.2,'rect',.9,1.2,.25,'pane'])
    k.solid(box(45.6,-25,55.6,15.4),-2,4.7,{openings:[...ow,...oe]});for(const g of [north(-25,45.6,55.6),south(15.4,45.6,55.6)])m.gable(g,4.7,9.1,{thick:.4,cope:null});t.across(45.6,-25,55.6,15.4,4.7,9.1,T)
    k.solid(box(27.4,6,39,12.8),-1,4.2);k.using({ink:SLATES,kind:SLATE},()=>{const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};o.up(q(39.3,12.7,7.4),q(27.1,12.7,7.4),q(27.1,5.7,4.1),q(39.3,5.7,4.1))})
  })
}
const V=12.6

/** Court with its wall, hedges and basin, the moat and the bridge. */
function court(k,m,o,t){
  const {loose,block}=m,flat=(u0,v0,u1,v1,y,ink,kind=CLOTH)=>loose(ink,kind,()=>k.lid(box(u0,v0,u1,v1),y))
  k.using(story(['Court wall','Hofmauer'],['In the east only a wall closes the court. Round medallions sit in a row below its top, and roses grow before it.','Im Osten schließt nur eine Mauer den Hof. Unter ihrer Krone sitzt eine Reihe runder Medaillons, davor wachsen Rosen.']),()=>{
    k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(17.8,-17.6,18.5,N+.1),-1,5.3));const f=west(17.8,-17.6,N);t.belt(f,[[4.2,.14,.1],[5.2,.2,.24]])
    for(let i=0;i<6;i++){const u=3+i*5.1,c=(r,y=4.75)=>j=>o.spot(f,u+Math.cos(j/12*6.2832)*r,.06,y+Math.sin(j/12*6.2832)*r);loose('#b07f68',PLAIN,()=>t.slab(f,Array.from({length:12},(_,j)=>[u+Math.cos(j/12*6.2832)*.3,4.72+Math.sin(j/12*6.2832)*.3]),.05,-.05));loose(STONE,PLAIN,()=>{for(let j=0;j<12;j++)k.beam(c(.36,4.72)(j),c(.36,4.72)(j+1),.1,.12)})}
    for(const [v,p] of [[-3.6,1],[6.6,0]]){const u=f.c(v);loose('#c9bfa8',PLAIN,()=>block(f,u-.45,u+.45,.3,2.3,.03));loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.62-.16,u+s*.62+.16,.3,2.4,.14);block(f,u-.95,u+.95,2.4,2.65,.24);if(p){t.slab(f,[[u-.85,2.65],[u+.85,2.65],[u,4]],.14,-.02)}else for(let i=0;i<6;i++){const q=j=>o.spot(f,u+Math.cos(j/6*Math.PI)*.75,.1,2.65+Math.sin(j/6*Math.PI)*.6);k.beam(q(i),q(i+1),.2,.16)}})}
    loose('#64793f',LEAVES,()=>{for(let i=0;i<13;i++){const u=1.4+i*2.3;if(Math.abs(u-f.c(-3.6))>1.3&&Math.abs(u-f.c(6.6))>1.3)block(f,u-.9,u+.8,.3,1+(i*7%5)*.16,.45,0)}})
    flat(14.2,-17.4,17.2,N-.2,COURT+.06,'#7f9155');loose('#4f6a38',LEAVES,()=>{for(const [a,b] of [[7.2,14],[-13.2,-9.8]]){k.solid(box(a,-17.6,b,-16.8),.2,.85);k.solid(box(a,8.4,b,9.2),.2,.85);k.solid(box(a,-17,a+.8,9),.2,.85);k.solid(box(b-.8,-17,b,9),.2,.85)}});for(const [a,b] of [[8,13.2],[-12.4,-10.6]])flat(a,-16.8,b,8.4,COURT+.06,a>0?'#7f9155':'#8c7a5c')
    loose('#b8505a',LEAVES,()=>{for(let i=0;i<22;i++){const [x,z]=P(-11.5+(i*37%10-5)*.08,-15.8+i*1.12);k.cone(x,z,.3,.05,.35,.95,5)}})
  })
  k.using(story(['Marble basin','Marmorbecken'],['The basin of white Carrara marble in the middle of the court is a work of the Italian Renaissance.','Das Becken aus weißem Carrara-Marmor in der Mitte des Hofs ist ein Werk der italienischen Renaissance.']),()=>loose('#f1eee6',PLAIN,()=>{
    const [x,z]=P(-2.1,-7);k.solid(box(-2.8,-7.7,-1.4,-6.3),.1,.55);k.solid(box(-2.62,-7.52,-1.58,-6.48),.55,1.15);for(const [a,b,y0,y1] of [[.4,.3,1.15,1.3],[.3,.56,1.3,1.75],[.56,.46,1.75,2.1],[.46,.2,2.1,2.35],[.2,.3,2.35,2.5],[.3,.44,2.5,2.8],[.44,.2,2.8,3],[.22,.95,3,3.25],[.95,1.32,3.25,3.42],[1.32,1.38,3.42,3.6],[1.38,1.24,3.6,3.62]])k.cone(x,z,a,b,y0,y1,28);loose('#8fa3a0',PLAIN,()=>k.cone(x,z,1.24,1.22,3.55,3.56,28))
  }))
  k.using(story(['Moat and bridge','Graben und Brücke'],['Two basins of green water are left of the moat. A stone bridge with a wooden end leads between them into the court.','Vom Graben sind zwei Becken mit grünem Wasser geblieben. Eine Steinbrücke mit hölzernem Ende führt zwischen ihnen in den Hof.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [a,b,c,d] of MOATS){const e=1.5,g=[GRAVEL,CLOTH],lawn=['#8a9a5e',CLOTH];k.solid(box(a-(a<-5?e:0),b-e,c+(c>5?e:0),b),BED-.5,.5,{top:lawn});k.solid(box(a,d,c,d+e),BED-.5,COURT+.04,{top:g});if(a<-5)k.solid(box(a-e,b,a,d+.2),BED-.5,.45,{top:lawn});else k.solid(box(c,b,c+e,d+.2),BED-.5,.45,{top:lawn})}
      const f=west(-4.1,-36.6,-24.4),L=f.long,pts=[[-L/2,BED-.4]];for(const [c,w] of [[L/2-7.6,4.6]])pts.push([c-w/2,BED-.4],[c-w/2,WATER+.1],...t.arcs(c,WATER+.1,w,.85,8).reverse().slice(1),[c+w/2,BED-.4]);pts.push([L/2-2.6,BED-.4],[L/2-2.6,.36],[-L/2,.56]);k.plate(f.frame(L/2,-2.15),pts,[],4.3)})
    for(const [a,b,c,d] of MOATS)k.water(box(a-.1,b-.1,c+.1,d+.1),WATER)
    loose('#8d8375',WOOD,()=>{for(let i=0;i<13;i++)k.solid(box(-4,-27.2+i*.24,.1,-27.0+i*.24),.2,.42);for(const u of [-3.8,-2,-.2])k.solid(box(u-.12,-27.3,u+.12,-24.3),-.1,.2)});loose('#c9c1af',PAVING,()=>{const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};o.up(q(-4,-27.2,.4),q(.1,-27.2,.4),q(.1,-36.8,.6),q(-4,-36.8,.6))})
    // Thin railings of iron.
    const rail=(pts)=>loose('#454a4c',IRON,()=>{for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.round(l/2.4)),q=(j,y)=>{const [x,z]=P(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n);return [x,y,z]};for(const y of [.85,1.35])k.beam(q(0,y),q(n,y),.04);for(let j=0;j<=n;j++)k.beam(q(j,.3),q(j,1.35),.045)}})
    rail([[-4,-36],[-4,-24.4],[-14.2,-24.4]]);rail([[.1,-36],[.1,-24.4],[9.6,-24.4]])
  })
}

export const castle=surveyed({
  id:'villesavin',name:['Château de Villesavin','Schloss Villesavin'],place:['Tour-en-Sologne, France','Tour-en-Sologne, Frankreich'],spot:[1.5144,47.5465],zero:79,survey:200,office:'fr',park:150,reach:230,woods:[60,.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>170||clearOf(BARE)(x,z),
  level:PONDS.map(r=>[r,BED-.4]),
  look:{loose:true,wall:['#d9ccb0',6],trim:'#e2d9c4',windows:{wide:.95,high:1.4,every:4,story:2.9},parts:[]},
  more,
  about:['The ground and trees come from the laser survey of the French mapping agency, and so do the outlines and heights of the main house, the west wing, the long outbuilding, the dovecote and the ranges around the two yards. The laser hardly caught the two pavilions by the moat; they stand after the aerial picture, their height is taken from photographs. Fronts, dormers, chimneys, porch and basin are drawn by hand after photographs, to about half a metre. Estimated are all walls that face the two yards, the outer side of the ranges in the west and east and the gate in the east. Carvings and the painted verses are simplified, and the inside is not shown.','Gelände und Bäume stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Haupthaus, Westflügel, langem Nebengebäude, Taubenhaus und den Bauten um die beiden Wirtschaftshöfe. Die zwei Pavillons am Graben hat der Laser kaum erfasst; sie stehen nach dem Luftbild, ihre Höhe ist aus Fotografien genommen. Fronten, Gauben, Kamine, Portikus und Becken sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind alle Wände zu den beiden Wirtschaftshöfen, die Außenseiten der Bauten im Westen und Osten und das Tor im Osten. Bauschmuck und gemalte Verse sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The Renaissance house with its court, moat, yards and dovecote.','Das Renaissancehaus mit Hof, Graben, Wirtschaftshöfen und Taubenhaus.']]],
  mini:{view:[[0,3,0],330,34,170],foot:-3},home:[[0,3,2],322,19,125],cover:[[-1,3.5,-2],322,13,84],
  sights:[[['Court','Hof'],[0,4,4],330,6,62],[['Garden front','Gartenfront'],[10,4,20],160,4,50],[['Porch','Portikus'],[11,4.5,23],150,4,22],[['West wing','Westflügel'],[-15,4,8],55,7,34],[['Dovecote','Taubenhaus'],[52,5,-6],140,7,42],[['Marble basin','Marmorbecken'],[-4,2.4,-6],325,8,16],[['From above','Von oben'],[0,0,0],150,45,170]],
  story:[['Jean Le Breton was captured with King Francis I at Pavia in 1525 and later oversaw the works at Chambord. Around 1537 he had Villesavin built for himself nearby, with a large central block and two wings.','Jean Le Breton geriet 1525 mit König Franz I. bei Pavia in Gefangenschaft und leitete später die Arbeiten in Chambord. Um 1537 ließ er in der Nähe für sich selbst Villesavin bauen, mit einem großen Mittelbau und zwei Flügeln.'],
    ['The roofs were once covered with lead. It was taken away under Napoleon’s Empire and replaced by slate.','Die Dächer waren einst mit Blei gedeckt. Unter dem Kaiserreich Napoleons nahm man es ab und ersetzte es durch Schiefer.'],
    ['The house is protected as a historic monument, in steps from 1928 on. It can be visited, together with the court and the dovecote.','Das Haus steht seit 1928 schrittweise unter Denkmalschutz. Es kann zusammen mit Hof und Taubenhaus besichtigt werden.']],
  sources:[['French ministry of culture: Château de Villesavin (POP, PA00098621)','https://pop.culture.gouv.fr/notice/merimee/PA00098621'],['Blois Chambord tourism: Villesavin castle','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/villesavin-castle/'],['Blois Chambord tourism: visiting Villesavin','https://www.bloischambord.com/en/offers/chateau-de-villesavin-tour-en-sologne-en-245942/']]
})
