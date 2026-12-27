import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 101 m above the sea, half a metre below the court.
// u runs along the front on the court to the south, v from the court over the house to the moat in the west.
const D=turned(0,0,160.7),{P,box,ring}=D
const PLASTER='#ddd6c6',STONE='#ece5d3',OLD='#d8ccb0',YARD='#d9c9a2',ROUGH='#a79e8c',SLATES='#59606a',LEAD='#8d959d',PANE='#f3f1ea',BRICKS='#b98f7b',DOOR='#5c3a36',YEW='#3a5429'
const EAVE=10.3,COURT=.5,HIGH=13.2,WATER=-3.75
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[2,-44],[14,-14],[14,10],[46,108],[22,120],[-30,2],[-24,-42]],[[4,-58],[22,-58],[22,-38],[4,-38]]]
/** The moats, [x, z]: west of the house, the canal in the south and the half round before the gate. */
const UNDER=[[[-52,-118],[-44,-121],[-12.6,-36.5],...ring([[-33,8],[-16,8],[-16,13],[-8,13],[-8,18],[1,18],[1,11],[114,11]]),[13,118],[-14,32],[-26,35],[-31,18.6],[-35,17],[-38,13.6],[-43.4,1.4],[-41,-3],[-37.4,-6.8],[-45.4,-38.6],[-26.2,-44.6]]]
const MOATS=[[[-52,-118],[-44,-121],[-12.6,-36.5],...ring([[-36,10.4],[-19.4,10.4],[-19.4,16],[-11.2,16],[-11.2,21.4],[3.9,21.4],[3.9,13.4],[115.2,15.2]]),[13,118],[-14,32],[-26,35],[-31,18.6],[-35,17],[-38,13.6],[-43.4,1.4],[-41,-3],[-37.4,-6.8],[-45.4,-38.6],[-26.2,-44.6]],
  [[27,115],[92,95.4],[92,103.4],[28,123.6]],[[97,94],[160,73.6],[160,82],[98,101.8]],
  [[93,-72],[86,-66],[81,-57],[79.6,-46.6],[84.6,-46.6],[86.4,-55],[91,-62.4],[97.6,-67.6]],[[80.6,-42.2],[84,-35],[89.6,-29.8],[98,-27],[117,-29.4],[117,-37.6],[99.6,-34],[93,-35.4],[88,-39],[85.4,-42.2]]]
/** Grass inside a ring, where the aerial picture shows it dry. */
const lawn=(data,ring)=>{const g=data.around?.paved,xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),i=v=>Math.floor((v/SIDE+.5)*PAVED),w=j=>((j+.5)/PAVED-.5)*SIDE;if(g)for(let r=i(Math.min(...zs));r<=i(Math.max(...zs));r++)for(let c=i(Math.min(...xs));c<=i(Math.max(...xs));c++)if(within(ring,w(c),w(r)))g[r*PAVED+c]=0}
/** Faces of a plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({north:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const story=(name,text)=>({item:{name,text}})

function tools(k,m,o,ground){
  const {loose,block}=m,{spot,hip}=o
  /** A flat shape [[u, y]] before a face, from o0 to o1. */
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const bow=(u,y,w,r,n=8)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*r]})
  const flat=(f,a,b,c,d,out,ink)=>loose(ink,PLAIN,()=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([u,y])=>spot(f,u,out,y))))
  /** Toothed stones beside an opening or up a corner: dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.6,h=.5,out=.03,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.5:w,a=dir>0?u:u-l,b=dir>0?u+l:u,Y=Math.min(y1,y+h);k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([s,v])=>spot(f,s,out,v)))}})
  const corners=(f,y0,y1,own)=>{teeth(f,0,1,y0,y1,own);teeth(f,f.long,-1,y0,y1,own)}
  /** Bars of a wooden window, deep in the wall. */
  const bars=(f,u,y,w,h,deep,rows,cols,ink=PANE)=>loose(ink,PLAIN,()=>{const q=(a,b,c,d)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));for(let i=0;i<=cols;i++){const x=u-w/2+w*i/cols,e=i%(cols/2)?.02:.05;q(Math.max(u-w/2,x-e),Math.min(u+w/2,x+e),y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.02,y+h*i/rows+.02)})
  /** A window in a frame of light stone; u is a place along the face. cross: bars of stone at these parts of its height; shut: ink of closed shutters; kind: 'rect', 'segment' or 'round'. */
  function win(f,u,y,w,h,{kind='rect',rows=Math.max(2,Math.round(h/.5)),cols=4,deep=.26,tooth=.5,cross,mullion=true,shut,sill=true,lintel=.3,rim=0,ink=STONE,pane=PANE}={}){
    if(shut)flat(f,u-w/2,u+w/2,y,y+h-(kind==='round'?w*.25:0),.07-deep,shut);else bars(f,u,y,w,h-(kind==='round'?w/2:kind==='segment'?w*.2:0),deep,rows,cols,pane)
    if(cross)loose(ink,PLAIN,()=>{if(mullion)block(f,u-.09,u+.09,y,y+h,-.02,-deep);for(const r of cross)block(f,u-w/2,u+w/2,y+h*r-.08,y+h*r+.08,-.02,-deep)})
    if(tooth)for(const s of [-1,1])teeth(f,u+s*w/2,s,y-.1,y+h+(kind==='rect'?lintel:0),{w:tooth,ink})
    if(rim)loose(ink,PLAIN,()=>{const top=y+h-(kind==='round'?w/2:kind==='segment'?w*.2:0);for(const s of [-1,1])block(f,u+s*(w/2+rim/2)-rim/2,u+s*(w/2+rim/2)+rim/2,y-.1,top,.05)})
    loose(ink,PLAIN,()=>{if(kind==='rect'){if(lintel)block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+lintel,rim?.06:.03)}else if(kind==='round')m.arch(f,u,y+h-w/2,y+h-w/2,w/2,.24,.05,8);else{const p=(a,b)=>spot(f,u+a,.0,y+h+b);k.beam(p(-w/2-.15,-.05),p(0,.18),.12,.3);k.beam(p(0,.18),p(w/2+.15,-.05),.12,.3)}if(sill)block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.12)})
    return [[f.at(u),y,kind,w,h,deep,'pane']]
  }
  const door=(f,u,y,w,h,{kind='rect',ink='#efece4',deep=.3,tooth=.4,stone=STONE,leaf=true}={})=>{if(leaf)loose(ink,WOOD,()=>k.polygon([[u-w/2,y],[u+w/2,y],...kind==='round'?bow(u,y+h-w/2,w,w/2,8):kind==='segment'?bow(u,y+h-w*.2,w,w*.2,6):[[u+w/2,y+h],[u-w/2,y+h]]].map(([p,q])=>spot(f,p,.06-deep,q))));if(tooth)for(const s of [-1,1])teeth(f,u+s*w/2,s,y,y+h-(kind==='round'?w/2:0),{w:tooth,ink:stone});loose(stone,PLAIN,()=>{if(kind==='rect')block(f,u-w/2-.15,u+w/2+.15,y+h,y+h+.3,.04);else if(kind==='round')m.arch(f,u,y+h-w/2,y+h-w/2,w/2,.26,.05,9)});return [[f.at(u),y,kind,w,h,deep,'dark']]}
  /** A dormer of stone on the eaves; head: 'tri', 'arc' or 'flat'. */
  function dormer(f,u,y,{w=1.1,h=1.8,deep=3,out=.04,head='tri',side=.45,crest=.75,ink=STONE,rows,cols=4,shut,kind='rect'}={}){
    const W=w+2*side,g=f.part(u-W/2,u+W/2,out),c=W/2,T=y+h+.45,q=g.at,op=win(g,c,y,w,h,{deep:.2,tooth:0,lintel:0,rows,cols,shut,kind,ink})
    k.using({ink,kind:PLAIN},()=>k.solid([q(0),q(W),q(W,-deep),q(0,-deep)],y-.7,T,{openings:op}))
    loose(ink,PLAIN,()=>{block(g,-.1,W+.1,T,T+.16,.2,-.3);const a=[-.12,W+.12];if(head==='tri'){slab(g,[[a[0],T+.16],[a[1],T+.16],[c,T+.16+crest]],.04,-.3);for(const s of [0,1])k.beam(spot(g,a[s],-.02,T+.2),spot(g,c,-.02,T+.24+crest),.42,.14)}else if(head==='arc'){const r=bow(c,T+.16,W+.1,crest,7);slab(g,r,.04,-.3);for(let i=0;i<7;i++)k.beam(spot(g,...[r[i][0],-.02,r[i][1]+.03]),spot(g,...[r[i+1][0],-.02,r[i+1][1]+.03]),.42,.14)}for(const s of [side/2,W-side/2])block(g,s-.12,s+.12,y-.1,T-.1,.07)})
    hip([q(0,-.2),q(0,-deep-1.4),q(W,-deep-1.4),q(W,-.2)],q(c,-.2),q(c,-deep-1.4),T+.02,T+.1+crest,{over:.05,gables:[1,1],ridge:SLATES})
  }
  return Object.assign({slab,bow,flat,teeth,corners,bars,win,door,dormer},{
    belt:(f,list,ink=STONE,a=0,b=f.long)=>o.lines(f,list,{from:a,to:b,ink}),
    /** What stands on a plan of its own: roofs, chimneys. e0, e1: lengths of the hips at the two ends, 0 for a gable. */
    on({P,box}){
      const along=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(v0+v1)/2,...opt}={})=>hip([P(u1,v1),P(u0,v1),P(u0,v0),P(u1,v0)],P(u1-e1,mid),P(u0+e0,mid),y,top,{over:.25,gables:[e1?0:1,e0?0:1],...opt})
      const across=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(u0+u1)/2,...opt}={})=>hip([P(u1,v0),P(u1,v1),P(u0,v1),P(u0,v0)],P(mid,v0+e0),P(mid,v1-e1),y,top,{over:.25,gables:[e0?0:1,e1?0:1],...opt})
      const flue=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK,cap=.1}={})=>k.using({ink,kind},()=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.solid(r(0),y0,y1);k.solid(r(cap*.8),y1-.6,y1-.45);k.solid(r(cap),y1-.22,y1+.02)})
      /** A ring of roof between two rectangles [u0, v0, u1, v1]. */
      const skirt=(a,ya,b,yb,ink=SLATES,kind=SLATE)=>k.using({ink,kind},()=>{const A=box(...a),B=box(...b);for(let i=0;i<4;i++){const j=(i+1)%4;o.up([A[i][0],ya,A[i][1]],[A[j][0],ya,A[j][1]],[B[j][0],yb,B[j][1]],[B[i][0],yb,B[i][1]])}k.lid(A,ya,[],true)})
      return {along,across,flue,skirt}
    },
    /** A wall on the ground along places [x, z]. */
    wall(list,{h=1,w=.5,ink=ROUGH,kind=RUBBLE,cope=STONE,deep=1.4,step=5}={}){for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;for(let j=0;j<n;j++){const s=(j+.5)/n,x=a[0]+(b[0]-a[0])*s,z=a[1]+(b[1]-a[1])*s,e=(j)/n,d=(j+1)/n,y=Math.max(ground(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e),ground(a[0]+(b[0]-a[0])*d,a[1]+(b[1]-a[1])*d),ground(x,z)),g=frame(x,z,turn);k.using({ink,kind},()=>k.box(g,l/n+.02,w,y-deep,y+h));if(cope)loose(cope,PLAIN,()=>k.box(g,l/n+.02,w+.16,y+h,y+h+.12))}}},
    /** A clipped bush: 'cone', 'ball' or 'low'. */
    bush(x,z,r,h,ink='#3f5a2b'){const y=ground(x,z);loose(ink,LEAVES,()=>{k.cone(x,z,r*.75,r,y-.1,y+h*.3,9);k.cone(x,z,r,r*.72,y+h*.3,y+h*.65,9);k.cone(x,z,r*.72,.08,y+h*.65,y+h,9)})}
  })
}

function more(k,ground,p,data){
  pave(data,ring([[-34,-32],[-22,-32],[-21,-26],[-8,-26],[-7,-32],[5,-32],[8,-24],[8,-4],[-34.5,-4]]));pave(data,ring([[9,-9],[20,-12],[60,-6],[115,-5],[115,4],[9,4]]))
  k.using({ink:PLASTER,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),a={...sides(D),...t.on(D)},all=[k,m,o,t,a]
  house(...all);pavilion(...all);kennels(...all);chapel(...all);k.using({loose:true},()=>yard(...all,ground))
})}

/** A dormer with a carved crown of scrolls. */
function crowned(k,m,o,t,f,u,y,{w=1.15,h=1.9,side:s=.5,crest=1.1,deep=3.4,...own}={}){
  t.dormer(f,u,y,{w,h,side:s,deep,head:'flat',...own});const W=w+2*s,T=y+h+.6,g=[[-.48,0],[.48,0],[.44,.2],[.3,.3],[.27,.62],[.36,.75],[.2,.92],[0,1.12],[-.2,.92],[-.36,.75],[-.27,.62],[-.3,.3],[-.44,.2]].map(([a,b])=>[u+a*W*.8,T+b*crest])
  m.loose(STONE,PLAIN,()=>{t.slab(f,g,-.02,-.3);m.block(f,u-W*.16,u+W*.16,T+crest*.35,T+crest*.8,.1,-.1);for(const q of [-.47,.47]){const [x,,z]=o.spot(f,u+q*W,-.16,0);k.cone(x,z,.16,.04,T,T+.55,6)}})
}

function house(k,m,o,t,a){
  const {win,belt,corners}=t,u0=-34.6,u1=8.8,v0=-3.8,v1=6.4,f=a.north(v0,u0,u1),s=a.east(u1,v0,v1),n=a.west(u0,v0,v1),w=a.south(v1,u0,u1),op=[],own={kind:'segment',tooth:0,rim:.2,rows:5}
  k.using(story(['Main house','Haupthaus'],['The front towards the court was changed in the 18th century, when a tower in its middle was pulled down and small panes replaced crosses of stone. Early in the 20th century it got back its dormers and cornice. Louis XIII stayed at Champchevrier in 1619.','Die Front zum Hof wurde im 18. Jahrhundert verändert: Ein Turm in ihrer Mitte verschwand, kleine Scheiben ersetzten die Steinkreuze. Anfang des 20. Jahrhunderts erhielt sie Gauben und Gesims zurück. 1619 war Ludwig XIII. in Champchevrier zu Gast.']),()=>{
    const U=[6.1,1.6,-4.3,-8,-13.2,-18.3,-22.9,-28]
    for(const u of U){const mid=u===-13.2,W=mid?1.5:1.6;op.push(...win(f,f.c(u),mid?5.75:6.3,W,mid?3.3:2.7,own),...win(f,f.c(u),COURT+.12,W,3.45,{...own,sill:false,rows:6}))}
    for(const y of [6.3,.7])op.push([f.at(f.c(-31.7)),y,'rect',1.5,y>1?2.6:3.4,.1,'stone']);m.loose(STONE,PLAIN,()=>{for(const [y,h] of [[6.3,2.6],[.7,3.4]]){const u=f.c(-31.7);for(const e of [-.86,.86])m.block(f,u+e-.1,u+e+.1,y,y+h,.05);m.block(f,u-.96,u+.96,y+h,y+h+.2,.06)}})
    k.solid(box(u0,v0,u1,v1),-6,EAVE,{openings:[...op,...[[4.7,1.7],[1.4,1]].flatMap(([v,W],i)=>[...win(s,s.c(v-4.2),6.3,W+.1,2.7,own),...(i?[]:win(s,s.c(v-4.2),1,W,3,own))]),...win(s,s.c(4.2),6.3,.9,2.7,{...own,cols:2}),...[-.6,3.4].flatMap(v=>win(n,n.c(v),6.3,1.5,2.7,own)),...[-32,-28.4,-24,-21].flatMap(u=>win(w,w.c(u),.9+8,1,1,{tooth:0,rim:.2}).slice(0,0))]})
    corners(f,COURT,EAVE-.6,{w:.7});corners(s,-1.6,EAVE-.6,{w:.7});for(const g of [f,s,n]){belt(g,[[EAVE-.5,.14,.1],[EAVE-.36,.12,.2],[EAVE-.24,.24,.36]],'#d5ccb8');belt(g,[[COURT-.6,.7,.08]],'#cfc7b5')}m.loose('#d5ccb8',PLAIN,()=>{for(const g of [f,s])for(let u=.3;u<g.long-.2;u+=.62)m.block(g,u,u+.26,EAVE-.42,EAVE-.24,.3)})
    // Middle bay in white stone with balcony.
    {const c=f.c(-13.2);m.loose(STONE,PLAIN,()=>{for(const e of [-1.75,1.75]){m.block(f,c+e-.45,c+e+.45,COURT,4.9,.14);m.block(f,c+e-.45,c+e+.45,5.6,EAVE-.5,.08)}m.block(f,c-2.4,c+2.4,4.9,5.35,.3);m.block(f,c-2.35,c+2.35,5.35,5.5,.95);for(const e of [-1.9,-.7,.7,1.9])m.block(f,c+e-.12,c+e+.12,4.9,5.35,.8,-.1,.3)});m.loose('#33373b',IRON,()=>{const r=(u,q,y)=>o.spot(f,c+u,q,y);for(const y of [5.65,6.4])for(const [p,q] of [[r(-2.25,.88,y),r(2.25,.88,y)],[r(-2.25,.05,y),r(-2.25,.88,y)],[r(2.25,.05,y),r(2.25,.88,y)]])k.beam(p,q,.05);for(let i=0;i<=20;i++)k.beam(r(-2.25+i*.225,.88,5.5),r(-2.25+i*.225,.88,6.4),.03);for(let i=0;i<10;i++){k.beam(r(-2.1+i*.45,.88,5.7),r(-1.88+i*.45,.88,6.3),.03);k.beam(r(-1.88+i*.45,.88,6.3),r(-1.65+i*.45,.88,5.7),.03)}})}
    a.along(u0,v0,u1,v1,EAVE,17.2,{e0:5.6,e1:4.9,mid:1.4,over:.4});for(const u of [u0+5.6,u1-4.9]){const [x,z]=P(u,1.4);m.finial(x,17.1,z,1.8)}
    for(const u of [1.6,-4.3,-22.9,-28])crowned(k,m,o,t,f,f.c(u),EAVE+.1);crowned(k,m,o,t,f,f.c(-13.2),EAVE+.1,{w:1.6,h:2.7,side:1.35,crest:1.9,deep:4});crowned(k,m,o,t,s,s.c(.5),EAVE+.1,{w:1.2,h:1.9});crowned(k,m,o,t,n,n.c(1.4),EAVE+.1)
    for(const u of [-8.3,-18.4]){const q=(i,j)=>{const [x,z]=P(u+i*.45,-1.9+j*.42);return [x,EAVE+2.75+j*.56,z]};m.loose('#a9b4bb',PLAIN,()=>{const e=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)].map(([x,y,z])=>[x,y+.12,z]);o.up(...e)})}
    a.flue(-2,1.6,1.7,1.5,15,20.6);a.flue(-25.2,1.6,1.7,1.3,15,20.4);m.loose(STONE,PLAIN,()=>{for(const u of [-2,-25.2])for(let y=17.6;y<20;y+=.62)k.solid(box(u-.87,.97-.15,u+.87,2.42),y,y+.2)})
  })
  // The low part towards the moat with its flat roof, and the terrace beside the pavilion.
  k.using(story(['West side','Westseite'],['Two low wings with flat terraces were added towards the moat in the 18th century.','Im 18. Jahrhundert kamen zum Graben hin zwei niedrige Flügel mit flachen Terrassen hinzu.']),()=>{
    const g=a.south(10.4,-34.6,-19.3),e=a.east(8.6,6.2,12.6),h=a.south(12.6,3.8,8.6),r=[];for(const u of [-31.8,-27,-22.4])r.push(...win(g,g.c(u),4.6,1.4,2.3,own),...win(g,g.c(u),.6,1.4,2.7,own))
    k.solid(box(-34.6,6.2,-19.3,10.4),-6,8.4,{openings:r,top:['#a8b5b0',CLOTH]});belt(g,[[8.1,.35,.25],[3.9,.2,.1]]);k.solid(box(3.7,6.2,8.6,12.6),-6,5.5,{openings:[...win(e,3.2,1.6,1.3,2.2,own),...win(h,2.4,1.6,1.3,2.2,own)],top:['#cfc7b5',CLOTH]});m.balustrade(e,0,e.long,5.5,{h:.95});m.balustrade(h,0,h.long,5.5,{h:.95});for(const u of [-31,-24.2])crowned(k,m,o,t,w,w.c(u),EAVE-.6,{w:.9,h:1.4})
  })
}

/** The high pavilion in the south-west and the staircase block beside it, both with their feet in the moat. */
function pavilion(k,m,o,t,a){
  const {win,belt,corners}=t,cross={cross:[.5],tooth:.42,rows:4,cols:4,lintel:.25}
  k.using({...story(['West pavilion','Westpavillon'],['The pavilion keeps its windows with crosses of stone. A room on its second floor has painted panels with flowers and views of the castle.','Der Pavillon hat seine Fenster mit Steinkreuzen behalten. Ein Raum im zweiten Stock besitzt bemalte Täfelungen mit Blumen und Ansichten des Schlosses.']),ink:OLD},()=>{
    const [u0,v0,u1,v1]=[-11.2,11.6,3.9,21.4],s=a.east(u1,v0,v1),w=a.south(v1,u0,u1),n=a.west(u0,v0,v1),op=[];for(const y of [10.4,6.6,2.2]){op.push(...win(s,s.c(16.8),y,1.7,2.3,cross),...win(s,s.c(19.7),y,.85,2.1,{...cross,mullion:false,cols:2}));for(const u of [-6.9,-1.6])op.push(...win(w,w.c(u),y,1.6,2.3,cross));op.push(...win(n,n.c(18.6),y,1.4,2.2,cross))}
    k.solid(box(u0,v0,u1,v1),-6.5,HIGH,{openings:op});for(const f of [s,w,n]){corners(f,-2,HIGH-.6,{w:.8});belt(f,[[HIGH-.5,.2,.14],[HIGH-.26,.28,.32],[5.6,.24,.12],[9.6,.24,.12],[-.4,.4,.15]])}
    a.along(u0,v0,u1,v1,HIGH,20.6,{e0:4.9,e1:4.6,over:.4,mid:16.5});for(const u of [u0+4.9,u1-4.6]){const [x,z]=P(u,16.5);m.finial(x,20.5,z,2)}crowned(k,m,o,t,s,s.c(16.8),HIGH+.1,{w:1.5,h:2,side:.45});crowned(k,m,o,t,s,s.c(19.9),HIGH+.1,{w:.7,h:1.7,side:.35,crest:.7,deep:1});for(const u of [-6.6,-2])crowned(k,m,o,t,w,w.c(u),HIGH+.1,{w:1.2,h:1.9});crowned(k,m,o,t,n,n.c(18),HIGH+.1)
    a.flue(-3,17,1.6,1.2,18,23.8);a.flue(-1.8,11.9,1.1,1.6,9,22.6);m.loose(STONE,PLAIN,()=>{for(let y=15.4;y<22;y+=.62)k.solid(box(-2.42,11.03,-1.18,12.77),y,y+.2)})
  })
  k.using({...story(['Staircase block','Treppenhaus'],['Inside is the great staircase with woodwork that came from the castle of Richelieu.','Innen liegt das große Treppenhaus mit Holzwerk, das aus dem Schloss Richelieu stammt.']),ink:OLD},()=>{
    const [u0,v0,u1,v1]=[-19.4,4,-4,16],w=a.south(v1,u0,-11.2),n=a.west(u0,v0,v1),op=[];for(const y of [10.4,6.4,2])op.push(...win(w,w.c(-15.6),y,1.6,2.3,cross),...win(n,n.c(13.4),y,1.4,2.2,cross));k.solid(box(u0,v0,u1,v1),-6.5,HIGH,{openings:op});for(const f of [w,n]){corners(f,-2,HIGH-.6,{w:.8});belt(f,[[HIGH-.26,.28,.3],[5.6,.24,.12]])}
    a.across(u0,v0,u1,v1,HIGH,20.2,{e0:3,e1:4.6,mid:-14.4,over:.35});const [x,z]=P(-14.4,11.4);m.finial(x,20,z,1.8);crowned(k,m,o,t,w,w.c(-15.4),HIGH+.1)
  })
}

/** The long row of outbuildings with the kennels. */
function kennels(k,m,o,t,a){
  const {win,door,belt,corners,dormer}=t,G=-2.4,own={tooth:.5,rim:0,cols:6,rows:5,pane:'#59594f',ink:OLD}
  k.using({...story(['Kennels and outbuildings','Zwinger und Nebengebäude'],['The hunt of Champchevrier was founded in 1804. Its kennels hold about 70 tricoloured hounds of French and English stock.','Die Jagdgesellschaft von Champchevrier wurde 1804 gegründet. In ihren Zwingern leben rund 70 dreifarbige Hunde französisch-englischer Zucht.']),ink:YARD},()=>{
    const low=(u0,u1,parts,[dorm]=[])=>{const f=a.north(4.2,u0,u1),op=parts.flatMap(([u,d])=>d?door(f,f.c(u),G+.6,1.15,2.5,{ink:DOOR}):win(f,f.c(u),G+1.2,1.7,1.8,own));k.solid(box(u0,4.2,u1,13.8),-6,2.2,{openings:op});belt(f,[[1.9,.3,.24]]);a.along(u0,4.2,u1,13.8,2.2,5.2);if(dorm!==undefined)dormer(f,f.c(dorm),2.3,{w:.7,h:1,side:.3,deep:1.8,crest:.45,cols:2,rows:2})}
    low(8.8,16.4,[[10.8],[13,1],[15]]);low(26.4,35.8,[[28.2],[31.1,1],[34]],[31.1]);low(45.6,56,[[47.6],[50.8,1],[54]])
    for(const c of [21.4,40.7]){const [u0,v0,u1,v1]=[c-5.1,3.4,c+5.1,14.1],f=a.north(v0,u0,u1),s=a.east(u1,v0,v1),n=a.west(u0,v0,v1);k.solid(box(u0,v0,u1,v1),-6,3,{openings:[...door(f,5.1,G+.6,1.2,3.1,{ink:DOOR}),...win(f,1.95,G+1.2,1.8,2.1,own),...win(f,8.25,G+1.2,1.8,2.1,own)]});for(const g of [f,s,n]){corners(g,G,2.6,{w:.7,ink:STONE});belt(g,[[2.7,.32,.26]])}a.skirt([u0-.3,v0-.3,u1+.3,v1+.3],2.95,[u0+1.6,v0+1.6,u1-1.6,v1-1.6],5.8);a.along(u0+1.6,v0+1.6,u1-1.6,v1-1.6,5.8,7.7,{e0:2.6,e1:2.6,over:.1});dormer(f,5.1,3.1,{w:.85,h:1.1,side:.45,deep:2,crest:.5});m.loose('#33373b',IRON,()=>k.beam(o.spot(f,5.1,.35,1.9),o.spot(f,5.1,.35,2.4),.24))}
    for(const u of [15.6,26.6,45.3])a.flue(u,8.4,1.5,.9,3,8.6);a.flue(36,8.6,1.4,.9,3,8.8)
    const [u0,v0,u1,v1]=[56,5,114.6,14.9],f=a.north(v0,u0,u1),s=a.east(u1,v0,v1),op=[];for(let i=0;i<13;i++){const u=59.4+i*4.4;op.push(...(i%3===1?door(f,f.c(u),G-.2,2.4,3.9,{kind:'round',ink:DOOR}):door(f,f.c(u),G-.1,1.5,3.1,{kind:'round',ink:DOOR})))}k.solid(box(u0,v0,u1,v1),-6.5,3.4,{openings:op});belt(f,[[3.05,.35,.26]]);belt(s,[[3.05,.35,.26]]);corners(f,-2.6,2.9,{w:.7,ink:STONE});corners(s,-2.6,2.9,{w:.7,ink:STONE});a.along(u0,v0,u1,v1,3.4,8.1,{e0:3,e1:2,over:.35});for(const u of [81,99.6])a.flue(u,10.6,.9,.9,7,9.6);for(const u of [62.6,75.8,93.4,106.6])dormer(f,f.c(u),3.4,{w:.8,h:.9,side:.3,deep:1.8,crest:.45,cols:2,rows:2})
  })
}

function chapel(k,m,o,t,a){
  const {win,door,belt,corners}=t
  k.using({...story(['Chapel','Kapelle'],['The chapel at the corner of the terrace is older than the remodelled house.','Die Kapelle an der Ecke der Terrasse ist älter als das umgebaute Haus.']),ink:OLD},()=>{
    const [u0,v0,u1,v1]=[-42.6,-31.6,-34,-23.6],f=a.north(v0,u0,u1),s=a.east(u1,v0,v1),n=a.west(u0,v0,v1),w=a.south(v1,u0,u1);k.solid(box(u0,v0,u1,v1),-3,4.5,{openings:[...win(f,f.c(-37.8),.9,1.5,2.5,{kind:'round',tooth:0}),...door(s,s.c(-27),-1.1,1.1,2.4,{kind:'round',ink:'#4a3a34'}),...win(s,s.c(-29.9),.9,1,2.2,{kind:'round',tooth:0,cols:2}).slice(0,0)]})
    m.loose(STONE,PLAIN,()=>{const u=s.c(-27);m.block(s,u-.55,u+.55,1.8,2.4,.1);t.slab(s,t.bow(u,2.4,1,.5,6),.1,-.05)});for(const g of [f,s,n,w]){corners(g,-1.4,4,{w:.7});belt(g,[[4.2,.3,.26]])}const c=P(-38.3,-27.6);o.hip(box(u0,v0,u1,v1),c,c,4.5,8.9,{over:.4})
    const [x,z]=c;m.loose(SLATES,PLAIN,()=>k.cone(x,z,1.35,1.05,8,9.2,8));m.loose('#a9a497',PLAIN,()=>{k.cone(x,z,1.15,1.15,9.2,9.4,8);for(let i=0;i<8;i++){const q=(i+.5)/8*6.2832;k.cone(x+Math.sin(q)*.85,z-Math.cos(q)*.85,.13,.12,9.4,11,6)}k.cone(x,z,1.05,1.2,10.9,11.2,16)});o.bell(x,z,[[1.2,11.2],[1.05,11.9],[.6,12.5],[.08,12.8]],{ink:'#8b8a80',kind:PLAIN,n:16});m.finial(x,12.7,z,1.8)
    k.solid(box(-46.4,-30.4,-42.5,-25),-3,2.6,{openings:win(a.north(-30.4,-46.4,-42.5),1.9,.4,.8,1.1,{tooth:0})});a.along(-46.4,-30.4,-40.5,-25,2.6,4.8,{e0:1.6})
    k.using({ink:STONE,kind:ASHLAR},()=>{const [p,q]=P(-34.2,-22.9);k.cone(p,q,.3,1.1,-.6,.6,12);k.cone(p,q,1.1,1.1,.6,.75,12)})
  })
}

function yard(k,m,o,t,a,ground){
  const {loose}=m,rail=(p,q,y,h=.95)=>{const f=D.F(...p,...q);m.balustrade(f,0,f.long,y,{h,step:.42,every:4,ink:'#bfb7a5'})}
  k.using(story(['Terrace and moat','Terrasse und Graben'],['Soldiers of the duke of Roquelaure’s regiment dug the moats in the 17th century. The terrace with its balustrade was laid out in the 18th.','Soldaten aus dem Regiment des Herzogs von Roquelaure hoben im 17. Jahrhundert die Gräben aus. Die Terrasse mit ihrer Balustrade entstand im 18. Jahrhundert.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE,loose:false},()=>{for(const q of [[-35.2,-24.2,-22.4,-23.6],[-5.6,-24.2,8.9,-23.6],[8.3,-24,8.9,-6],[-35.2,-24,-34.6,-4]])k.solid(box(...q),-3,COURT)})
    rail([-22.4,-23.9],[-35,-23.9],COURT);rail([8.7,-23.9],[-5.6,-23.9],COURT);rail([8.6,-7.2],[8.6,-23.8],COURT);rail([-34.9,-23.8],[-34.9,-9],COURT)
    // Steps down to the kennels.
    k.using({ink:'#b8b09e',kind:PLAIN},()=>{for(let i=0;i<12;i++)k.solid(box(8.7+i*.36,-6.6,9.1+i*.36,-3.9),-2.6,COURT-.1-i*.17)});for(const v of [-6.8,-3.8]){const p=(u,y)=>{const [x,z]=P(u,v);return [x,y,z]};loose('#bfb7a5',PLAIN,()=>{k.beam(p(8.7,1.3),p(13.2,-.7),.3,.16);for(let i=0;i<11;i++)k.beam(p(8.9+i*.4,.5-i*.18),p(8.9+i*.4,1.2-i*.18),.13);k.beam(p(8.6,.4),p(13.2,-1.7),.3,.5)})}
    // Low round wall towards the oval lawn.
    t.wall(Array.from({length:9},(_,i)=>{const q=-1.25+i*.3125;return P(-13.8+Math.sin(q)*8.4,-38.6+Math.cos(q)*8.4)}),{h:.6,w:.5,step:3});for(const [u,v] of [[-22,-41.4],[-5.6,-41.4],[-24,-71],[-4,-71]])t.bush(...P(u,v),1.35,2.3,YEW)
    // Banks and water.
    const bank=MOATS[0];for(const r of MOATS)k.water(r,WATER);const list=[...MOATS.map((r,i)=>i?[...r,r[0]]:[[-12.6,-36.5],[-44,-121]]),bank.slice(11),[bank.at(-1),[-52,-118]]];for(const l of list)for(let i=1;i<l.length;i++){const [p,q]=[l[i-1],l[i]],L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/12));for(let j=0;j<n;j++){const s=(j+.5)/n,x=p[0]+(q[0]-p[0])*s,z=p[1]+(q[1]-p[1])*s,nx=-(q[1]-p[1])/L*2.2,nz=(q[0]-p[0])/L*2.2,y=Math.max(ground(x+nx,z+nz),ground(x-nx,z-nz),-3.2);k.using({ink:ROUGH,kind:RUBBLE},()=>k.box(frame(x,z,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958),L/n+.3,.6,-5.6,y+.12))}}
    // The half round moat before the gate with its balustrade.
    const curve=[[79.4,-46.8],[80.8,-57],[86,-66],[93,-72]],low=[[80.4,-42],[83.8,-34.8],[89.4,-29.6],[98,-26.8]];for(const l of [curve,low])for(let i=1;i<l.length;i++){const [p,q]=[l[i-1],l[i]];m.balustrade(t.flat&&faceOf(p,q),0,Math.hypot(q[0]-p[0],q[1]-p[1]),-1.55,{h:.9,step:.5,every:5,ink:'#aea593',out:.1})}
    t.wall([[85,-46.8],[87,-55],[91.4,-62.2],[98,-67.4]],{h:.8});t.wall([[85.6,-42],[88.2,-38.8],[93.2,-35.2],[100,-33.8],[117,-37.4]],{h:.8})
    k.using({ink:'#c6bda9',kind:ASHLAR},()=>{k.solid([[76.4,-46.6],[88,-46.7],[88,-42.3],[76.4,-42]],-5.6,-1.33);for(const [x,z] of [[80,-47.2],[85.6,-47.4],[80.2,-41.6],[85.8,-41.8]]){k.box(frame(x,z,0),.9,.9,-5.6,-.1);k.box(frame(x,z,0),1.15,1.15,-.1,.15)}})
  })
  k.using(story(['Gate of honour','Ehrengitter'],['Two gilded lions hold the arms above the iron gate.','Zwei vergoldete Löwen halten das Wappen über dem eisernen Tor.']),()=>{
    const f=faceOf([85.4,-46.9],[85.4,-42.1]),L=f.long,s=(u,y,q=0)=>o.spot(f,u,q,y),B=-1.35,iron='#2c2f32',c=L/2;loose(iron,IRON,()=>{for(let i=0;i<=16;i++){const u=.9+i*(L-1.8)/16;k.beam(s(u,B+.1),s(u,B+3.1+Math.sin(i/16*Math.PI)*.7),i===8?.09:.04)}for(const y of [.3,1.2])k.beam(s(.9,B+y),s(L-.9,B+y),.06);for(let i=0;i<10;i++){const p=j=>s(.9+j/10*(L-1.8),B+3.15+Math.sin(j/10*Math.PI)*.75);k.beam(p(i),p(i+1),.13,.13)}
      for(const u of [.3,.9,L-.9,L-.3])k.beam(s(u,B),s(u,B+3.3),.09);for(const e of [.6,L-.6]){for(const y of [1,2,3])for(let i=0;i<8;i++){const p=j=>s(e+Math.cos(j/8*6.2832)*.25,B+y-.35+Math.sin(j/8*6.2832)*.3);k.beam(p(i),p(i+1),.04)}}
      for(const q of [-1,1])for(let i=0;i<9;i++){const p=j=>s(c+q*(.5+j*.2),B+3.9-j*.09+Math.sin(j*1.4)*.12);k.beam(p(i),p(i+1),.05)}for(const q of [0,L])for(let i=0;i<10;i++){const p=j=>{const a_=j/10*4.6;return s(q+(q?1:-1)*(.35+Math.cos(a_)*(.45-j*.03)),B+.9+j*.1+Math.sin(a_)*.45)};k.beam(p(i),p(i+1),.06)}})
    loose('#b39a5e',PLAIN,()=>{for(const q of [-1,1]){const e=c+q*.62;t.slab(f,[[-.24,0],[-.06,0],[0,.3],[.1,0],[.22,0],[.16,.5],[.12,.95],[-.08,.95],[-.14,.5]].map(([a_,y])=>[e+a_,B+3.85+y]),.08,-.08);k.beam(s(e,B+4.55),s(c+q*.25,B+4.75),.07);const [x,,z]=s(e-q*.05,0);k.cone(x,z,.15,.1,B+4.78,B+5.08,7);t.slab(f,Array.from({length:10},(_,i)=>[c+q*.2+Math.cos(i/10*6.2832)*.22,B+4.55+Math.sin(i/10*6.2832)*.3]),.1,-.1)}const [x,,z]=s(c,0);k.cone(x,z,.15,.24,B+4.95,B+5.2,8);k.cone(x,z,.22,.03,B+5.2,B+5.45,8)})
  })
  // Stone piers with vases, walls beside the forecourt and the dovecote by the farm.
  for(const [x,z] of [[52,-14.6],[56.8,-13.4],[38.4,-52],[42.4,-53.4]]){const y=ground(x,z);k.using({ink:'#c6bda9',kind:ASHLAR},()=>k.box(frame(x,z,70),.8,.8,y-.6,y+2.3));loose('#c6bda9',PLAIN,()=>{k.box(frame(x,z,70),1.1,1.1,y+2.3,y+2.55);k.cone(x,z,.16,.4,y+2.55,y+3.1,8);k.cone(x,z,.4,.14,y+3.1,y+3.5,8)})}
  t.wall([[23,-45.6],[37.6,-51.6]],{h:.5});t.wall([[43.4,-53.6],[79,-66]],{h:.5});t.wall([[28,-6],[51,-14.2]],{h:.5});t.wall([[57.8,-13],[86,-22.6]],{h:.5})
  for(let i=0;i<5;i++)t.bush(...P(24+i*7,-6.4),.8,1.1,'#54703a');t.bush(...P(11.5,-1.2),1.9,3.8,'#4d6e35')
}
const faceOf=([a,b],[c,d])=>D.F(...back(a,b),...back(c,d)),back=(x,z)=>{const a=(D.turn)/57.2958,ux=Math.sin(a),uz=-Math.cos(a);return [x*ux+z*uz,-x*uz+z*ux]}

export const castle=surveyed({
  id:'champchevrier',name:['Château de Champchevrier','Schloss Champchevrier'],place:['Cléré-les-Pins, France','Cléré-les-Pins, Frankreich'],spot:[0.39,47.444],zero:101,survey:200,office:'fr',park:160,reach:230,woods:[40,.1],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>clearOf([...BARE,...MOATS])(x,z)||Math.hypot(x-10,z)<20,
  level:[...UNDER,...MOATS.slice(1)].map(r=>[r,-5.4]),
  look:{loose:true,wall:['#ddd2ba',6],trim:'#e8dfcb',windows:{wide:.95,high:1.4,every:6,story:2.9},parts:[]},
  more,
  about:['The ground, trees and the farm come from the laser survey of the French mapping agency, and so do the outlines and heights of the house, the kennels and the chapel. The fronts towards the court and the south, the pavilion, the kennels, the gate and the chapel are drawn by hand after photographs, to about half a metre. The laser does not see water, so the level of the moats is estimated and their banks follow the aerial picture. Estimated are all walls on the west and north side, whose windows were not to be seen in photographs, and the doors at the far end of the kennels. Carved arms are simplified, and the inside is not shown.','Gelände, Bäume und der Bauernhof stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Haus, Zwingern und Kapelle. Die Fronten zum Hof und nach Süden, der Pavillon, die Zwinger, das Tor und die Kapelle sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Der Laser erfasst kein Wasser, darum ist der Spiegel der Gräben geschätzt, ihre Ufer folgen dem Luftbild. Geschätzt sind alle Wände im Westen und Norden, deren Fenster auf Fotografien nicht zu sehen waren, und die Tore am hinteren Ende der Zwinger. Gemeißelte Wappen sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house in its moats with chapel, kennels and iron gate.','Das Haus in seinen Gräben mit Kapelle, Zwingern und eisernem Tor.']]],
  mini:{view:[[0,3,8],125,32,170],foot:-5},home:[[2,4,2],110,15,118],cover:[[-2,6,0],100,10,78],
  sights:[[['Court front','Hoffront'],[4,6,-10],78,6,56],[['From the south-east','Von Südosten'],[0,5,10],125,8,62],[['Moat side','Grabenseite'],[-14,3,2],232,12,62],[['Kennels','Zwinger'],[10,1,44],82,10,58],[['Chapel','Kapelle'],[12,4,-46],120,9,36],[['Gate of honour','Ehrengitter'],[82,1,-44],80,5,20],[['From above','Von oben'],[10,0,10],130,46,215]],
  story:[['A fortified place is known here from 1109. In the 16th century a house of the Renaissance took the place of the medieval fortress; its forecourt, wings and outbuildings grew until the 18th century.','Ein befestigter Ort ist hier ab 1109 bekannt. Im 16. Jahrhundert trat ein Haus der Renaissance an die Stelle der mittelalterlichen Burg; Vorhof, Flügel und Nebengebäude wuchsen bis ins 18. Jahrhundert.'],
    ['The same family has lived here since 1728. In June 1940 the house was a refuge of the British embassy for a short time.','Seit 1728 lebt dieselbe Familie hier. Im Juni 1940 diente das Haus für kurze Zeit der britischen Botschaft als Zuflucht.'],
    ['Inside hang tapestries with scenes from myths, woven after drawings by Simon Vouet. House, outbuildings, gardens and canal have been listed since 1945.','Innen hängen Bildteppiche mit Szenen aus Sagen, gewebt nach Vorlagen von Simon Vouet. Haus, Nebengebäude, Gärten und Kanal stehen seit 1945 unter Denkmalschutz.']],
  sources:[['French ministry of culture: Château de Champchevrier (POP, PA00097708)','https://pop.culture.gouv.fr/notice/merimee/PA00097708'],['Touraine Loire Valley tourism: the Château de Champchevrier','https://www.tourainevaldeloire.com/en/activities/all-visits/a-day-at-the-castle/chic-the-chateau-de-champchevrier/'],['Touraine Loire Valley tourism: visiting Champchevrier','https://www.tourainevaldeloire.com/en/offers/chateau-de-champchevrier-clere-les-pins-en-5153636/']]
})
