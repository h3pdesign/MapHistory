import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 50 m above the sea, near the foot of the Guise tower.
// Main block: u runs along it to the south, v from the court in the east to the meadow in the west. House of the governors: u to the east, v from the river to the south.
const D=turned(0,0,173.4),G=turned(0,0,84.8),{P,box,ring}=D
const PLASTER='#cfb89a',STONE='#e3d9c2',OLD='#cfc4ab',NEW='#ded4be',ROUGH='#a79e8c',SLATES='#53585f',LEAD='#8d959d',PANE='#f3f1ea',BRICKS='#a57a68',DOOR='#5d4a3c',DARK='#26231f',YEW='#3a5429'
const EAVE=16.4
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[5.8,-27.9],[12.8,32.7],[-11.0,35.5],[-18.0,-25.1]],[[43.7,-27.1],[97.5,-32.0],[98.9,-17.0],[45.1,-12.1]]]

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
  k.using({ink:PLASTER,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),a={...sides(D),...t.on(D)},b={...sides(G),...t.on(G)},all=[k,m,o,t]
  guise(...all);second(...all);block(...all,a);governors(...all,b);k.using({loose:true},()=>grounds(...all,a,ground))
})}

/** Places on a round tower: at(angle in degrees from south to east, r) and a slit in its wall. */
const round=(k,m,o,t,u,v)=>{const [x,z]=P(u,v),at=(q,r)=>[x+Math.sin(q/57.2958)*r,z+Math.cos(q/57.2958)*r]
  const face=(q,r,w)=>{const s=q/57.2958,c=at(q,r),d=[Math.cos(s)*w/2,-Math.sin(s)*w/2],p=[c[0]-d[0],c[1]-d[1]],e=[c[0]+d[0],c[1]+d[1]];return D.F(...back(...p),...back(...e))}
  /** A dark opening w wide from y0 to y1; r gives the radius at a height. */
  const hole=(q,r,y0,y1,w,ink=DARK,rim=0)=>{const f=face(q,r(y0)+.03,w),g=[[0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]].map(([u,y])=>{const [X,Z]=f.at(u,r(y)-r(y0)+.03);return [X,y,Z]});m.loose(ink,PLAIN,()=>k.quad(...g));if(rim)m.loose(NEW,PLAIN,()=>{for(const e of [-rim,w])m.block(f,e,e+rim,y0-.1,y1+.1,.04);m.block(f,-rim,w+rim,y1,y1+rim,.05);m.block(f,-rim,w+rim,y0-rim*.8,y0,.08)})}
  return {x,z,at,face,hole}}
const back=(x,z)=>{const a=D.turn/57.2958,ux=Math.sin(a),uz=-Math.cos(a);return [x*ux+z*uz,-x*uz+z*ux]}

function guise(k,m,o,t){
  const T=round(k,m,o,t,-19,-.7),{x,z,at,hole,face}=T,r=y=>y<4?7-(y+1)*.09:6.55-(y-4)*.032,N=44
  k.using({...story(['Guise tower','Turm Guise'],['The north-east tower of the royal castle of about 1270 to 1280. The young duke of Guise was held here and escaped on 15 August 1591. The pointed slate roof is of the late 18th century, the battlements were restored in the 19th.','Der Nordostturm der königlichen Burg aus der Zeit um 1270 bis 1280. Hier war der junge Herzog von Guise gefangen, der am 15. August 1591 entkam. Das spitze Schieferdach stammt aus dem späten 18. Jahrhundert, der Wehrgang wurde im 19. erneuert.']),ink:OLD,kind:ASHLAR},()=>{
    k.cone(x,z,7.3,6.55,-3,4,N);k.cone(x,z,6.55,6,4,21.2,N);k.using({ink:NEW},()=>k.cone(x,z,6,5.95,21.2,24.8,N))
    // Corbels, small arches and the closed gallery.
    m.loose(STONE,PLAIN,()=>{for(let i=0;i<46;i++){const q=i*360/46;for(const [R,y0,y1] of [[6.2,23.6,24],[6.42,24,24.4],[6.62,24.4,24.8]]){const f=face(q,R,.36);m.block(f,0,.36,y0,y1,0,-.7)}m.block(face(q,6.66,.4),0,.4,24.8,25.35,0,-.3);const g=face(q+180/46,6.66,.56);for(const [p,q_,y,Y] of [[0,.14,24.8,25.02],[.14,.28,25.02,25.1],[.28,.42,25.1,25.02],[.42,.56,25.02,24.8]])t.slab(g,[[p,y],[q_,Y],[q_,25.35],[p,25.35]],0,-.3)}})
    k.using({ink:NEW},()=>k.cone(x,z,6.7,6.62,25.3,27.6,N));m.loose(STONE,PLAIN,()=>k.cone(x,z,6.78,6.78,25.25,25.5,N));m.loose('#3b3a38',PLAIN,()=>k.cone(x,z,6.95,6.95,27.5,27.68,N))
    k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,7.1,.12,27.6,33.4,N));m.loose(STONE,PLAIN,()=>k.cone(x,z,.22,.14,33.2,34.3,8));m.finial(x,34.2,z,1.5)
    k.using({ink:'#c9c0ad',kind:PLAIN},()=>{const [X,Z]=at(75,3.6);k.box(frame(X,Z,84),1.8,1.1,28.5,33.1);k.box(frame(X,Z,84),2,1.3,33.1,33.3)})
    for(const q of [25,62,100,138,176,214,252,290,328])hole(q,()=>6.66,26.3,27.1,.7);for(const q of [40,118,196,232,310])hole(q,()=>5.98,22.3,23.3,.6,DARK,.18)
    for(const [q,y,h] of [[70,17.4,2.4],[105,14.6,1.6],[150,11,2.6],[188,16,2.6],[205,8.6,2.8],[222,17.4,2.2],[248,9.2,3],[272,15.4,2.6],[40,18,1.8],[130,7.6,2.4],[172,5.4,2],[236,4,1.9]])hole(q,r,y,y+h,.16);for(const [q,y] of [[70,17.2],[130,7.4],[222,17.2],[105,14.4]])hole(q,r,y-.25,y+.12,.42)
  })
}

function second(k,m,o,t){
  const T=round(k,m,o,t,26.8,-.9),{x,z,at,hole}=T,r=y=>6.25-(y-2)*.035,N=40
  k.using({...story(['South-east tower','Südostturm'],['The second tower that is left of the four round towers of the royal castle. The kings gave the castle up at the end of the 15th century.','Der zweite erhaltene der vier Rundtürme der königlichen Burg. Die Könige gaben die Burg am Ende des 15. Jahrhunderts auf.']),ink:'#d3c8b0',kind:ASHLAR},()=>{
    k.cone(x,z,6.4,6.25,-1,2,N);k.cone(x,z,6.25,5.7,2,18,N);m.loose('#3b3a38',PLAIN,()=>k.cone(x,z,6.05,6.05,17.95,18.12,N));k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,6.25,.12,18.05,24.2,N));m.loose(STONE,PLAIN,()=>k.cone(x,z,.2,.12,24,25,8));m.finial(x,24.9,z,1.1)
    // Slits widened for guns, and the slate dormer.
    for(const [q,y,h] of [[8,10.4,2.4],[70,10.6,2.4],[-52,10.2,2.4],[40,4,2.8],[-20,3.8,2.6],[100,4,2.6]])hole(q,r,y,y+h,.18);for(const [q,y] of [[8,10],[70,10.2]])hole(q,r,y,y+.6,1.1);
    const [X,Z]=at(15,4.5),f=D.F(...back(...at(6,5.3)),...back(...at(24,5.3))),w=f.long;k.using({ink:SLATES,kind:SLATE},()=>k.solid([f.at(0),f.at(w),f.at(w,-2.6),f.at(0,-2.6)],18.3,20.6,{openings:t.win(f,w/2,18.9,.9,1.4,{tooth:0,lintel:0,sill:false,rows:3,cols:2,deep:.15})}));const s=(u,q,y)=>o.spot(f,u,q,y);k.using({ink:SLATES,kind:SLATE},()=>{for(const e of [-.15,w+.15]){const g=[s(e,.2,20.55),s(w/2,.2,21.3),s(w/2,-3.4,21.3),s(e,-3.4,20.55)];k.quad(...g);k.quad(...[...g].reverse())}const g=[s(0,.03,20.6),s(w,.03,20.6),s(w/2,.03,21.25)];k.polygon(g);k.polygon([...g].reverse())})
  })
}

/** The long block between the two towers. */
function block(k,m,o,t,a){
  const {win,belt,corners}=t,[u0,v0,u1,v1]=[-18.3,-.8,24,12.9],w=a.south(v1,u0,u1),e=a.north(v0,u0,u1),n=a.west(u0,v0,v1),s=a.east(u1,v0,v1),op=[],own={tooth:.5,rows:6,cols:4,lintel:.3,deep:.28},U=[-12.5,-6,1,7.3,14.2,20.4]
  k.using(story(['Lodge of Mars','Logis de Mars'],['Built for the army in the early 19th century between two medieval towers, over the old outer wall. It housed guards of honour of Napoleon. Since the town restored it, it has shown exhibitions.','Zu Beginn des 19. Jahrhunderts für die Armee zwischen zwei mittelalterlichen Türmen über der alten Außenmauer errichtet. Hier lag ein Regiment der Ehrengarde Napoleons. Seit die Stadt das Haus restauriert hat, dient es Ausstellungen.']),()=>{
    for(const u of U){for(const y of [5,8.7,12.5])op.push(...win(w,w.c(u),y,1.35,2.25,own));if(u<-8)continue;for(const y of [8.7,12.5])op.push(...win(e,e.c(u),y,1.35,2.25,own));op.push(...win(e,e.c(u),4.3,1.35,3,{...own,rows:7,sill:false}))}
    for(const y of [5,8.7,12.5])op.push(...win(e,e.c(-10.9),y,.8,2.25,{...own,cols:2}));for(const y of [8.7,12.5]){op.push(...win(n,n.c(8),y,1.2,2.2,own));op.push(...win(s,s.c(6),y,1,2.2,own))}
    k.solid(box(u0,v0,u1,v1),-2.5,EAVE,{openings:op})
    m.loose(OLD,ASHLAR,()=>{m.block(w,-.02,w.long+.02,-1.5,4.1,.05);m.block(n,-.02,n.long,-2.4,4.1,.05);m.block(s,-.02,s.long,-.5,4.1,.05)})
    m.loose('#d8ceb8',ASHLAR,()=>{const c=n.c(8);for(const [p,q,y0,y1] of [[5.5,c-.6,4.1,EAVE-.9],[c+.6,n.long,4.1,EAVE-.9],[c-.6,c+.6,4.1,8.7],[c-.6,c+.6,10.95,12.5],[c-.6,c+.6,14.7,EAVE-.9]])m.block(n,p,q,y0,y1,.02)})
    for(const f of [w,e,n,s]){belt(f,[[4.1,.2,.09],[8.05,.2,.08],[11.95,.2,.08]],STONE);belt(f,[[EAVE-.95,.45,.06],[EAVE-.5,.2,.2],[EAVE-.3,.32,.42]],STONE)}
    for(const f of [w,s,n])corners(f,4.3,EAVE-1,{w:.75});for(const d of [-1,1])t.teeth(w,w.c(10.6)+d*.2,d,4.3,EAVE-1,{w:.6});for(const f of [w,e])m.loose('#6f6a62',IRON,()=>{for(const u of [-1.4,10.6])m.block(f,f.c(u)-.06,f.c(u)+.06,3.4,EAVE-.3,.16,.04)});m.loose('#6f6a62',IRON,()=>m.block(w,.12,.24,-.2,EAVE-.3,.2,.08))
    // Wall anchors of iron.
    m.loose('#4b423a',IRON,()=>{for(const u of [-2.4,4.2,10,17.4])for(const y of [8.1,12]){const c=w.c(u);m.block(w,c-.04,c+.04,y-.35,y+.55,.16,.08);for(const s_ of [-.35,.55])m.block(w,c-.2,c+.2,y+s_-.04,y+s_+.04,.16,.08)}})
    a.skirt([u0-.42,v0-.42,u1+.42,v1+.42],EAVE,[u0+1.1,v0+1.1,u1-1.1,v1-1.1],19.4);a.along(u0+1,v0+1,u1-1,v1-1,19.4,23.1,{e0:4.6,e1:4.6,mid:6.2,over:.12});for(const u of [u0+5.6,u1-5.6]){const [x,z]=P(u,6.2);m.finial(x,23,z,.8)}
    const dorm=(f,c)=>t.dormer(f,c,EAVE+.65,{w:1.1,h:1.75,side:.16,deep:1.9,out:-.1,crest:.2,head:'arc',ink:'#5f646b',rows:5});for(const u of U){dorm(w,w.c(u));if(u>-8)dorm(e,e.c(u))}dorm(n,n.c(8));dorm(s,s.c(6))
    for(const u of [-4,7.8]){a.flue(u,9.6,1.15,2.6,19,26.6);m.loose('#b58a72',PLAIN,()=>{for(let i=0;i<5;i++){const [x,z]=P(u,8.7+i*.45);k.cone(x,z,.15,.12,26.6,27.3,8)}})}
  })
}

/** The house of the governors along the river. */
function governors(k,m,o,t,b){
  const {win,door,belt,corners}=t,[u0,v0,u1,v1]=[47.6,-20.4,98.4,-10],n=b.north(v0,u0,u1),s=b.south(v1,u0,u1),w=b.west(u0,v0,v1),op=[],own={tooth:0,rim:0,lintel:.2,rows:5,cols:4,deep:.3,pane:'#6d6a63'},E=10.8,X=62.6,c4=[68,76,84,94]
  k.using({...story(['House of the governors','Haus der Gouverneure'],['Built in the late 15th or early 16th century on the wall of the Roman town. Four of its six tall windows with dormers are left; the two in the east were lost around 1800. The plain western part was added in 1826.','Im späten 15. oder frühen 16. Jahrhundert auf der Mauer der römischen Stadt errichtet. Von sechs hohen Fenstern mit Gauben sind vier erhalten, die beiden östlichen verschwanden um 1800. Der schlichte Westteil kam 1826 hinzu.']),ink:NEW,kind:ASHLAR},()=>{
    for(const u of [51.6,58.2]){op.push(...win(n,n.c(u),7.1,1.2,2.1,own),...win(n,n.c(u),3.9,1.2,1.9,own))}
    for(const u of c4)op.push(...win(n,n.c(u),7,1.3,2.2,{...own,cross:[.55]}));for(let i=0;i<7;i++)op.push(...win(n,n.c(65+i*4.7),4.2,1,1.3,{...own,rows:3}));for(const u of [67,80,92])op.push(...win(n,n.c(u),1.3,.9,1,{...own,rows:2}));for(const u of [72,80,89])op.push(...win(n,n.c(u),7.4,.9,1.8,own))
    for(let i=0;i<9;i++){const u=51+i*5.4,c=s.c(u);op.push(...win(s,c,7.7,1.1,2.1,own));if(i===0||i===3||i===6)op.push(...door(s,c,3.55,1.15,2.8,{ink:DOOR,tooth:0}));else op.push(...win(s,c,4.6,1.1,1.9,own))}
    k.solid(G.box(u0,v0,u1,v1),-2,E,{openings:op,joints:0});belt(s,[[E-.35,.3,.3]],STONE);belt(n,[[E-.3,.25,.22]],STONE)
    k.using({ink:'#a99f8b',kind:RUBBLE},()=>k.solid(G.box(X,v0-.7,u1+.1,v0+.1),-2,3.4));m.loose('#a56f58',PLAIN,()=>{for(const y of [.6,1.7,2.8])m.block(n,-.05,n.c(X),y,y+.14,.73)})
    for(const f of [w,b.east(u1,v0,v1)])m.gable(f,E,18.9,{thick:.5,mid:f.c(-15.1),copeWide:.12});b.along(u0+.15,v0,u1-.15,v1,E,18.8,{mid:-15.1,over:.35})
    // Late Gothic dormers of stone.
    for(const u of c4){const c=n.c(u),f=n.part(c-1.05,c+1.05,.05);k.using({ink:STONE},()=>k.solid([f.at(0),f.at(2.1),f.at(2.1,-1),f.at(0,-1)],E-.4,14.4,{openings:win(f,1.05,11.5,1.15,2.1,{cross:[.55],tooth:0,lintel:0,rows:5,pane:'#6d6a63'})}))
      m.loose(STONE,PLAIN,()=>{t.slab(f,[[0,14.4],[2.1,14.4],[1.05,17.1]],0,-.5);for(const e of [0,2.1]){k.beam(o.spot(f,e,0,14.4),o.spot(f,1.05,0,17.2),.3,.16);const [x,,z]=o.spot(f,e,.1,0);k.cone(x,z,.16,.14,E-.2,14.6,6);k.cone(x,z,.19,.03,14.6,15.7,6);for(let i=1;i<4;i++){const q=o.spot(f,e+(1.05-e)*i/4,.05,14.5+2.75*i/4);k.cone(q[0],q[2],.13,.05,q[1],q[1]+.3,5)}}const [x,,z]=o.spot(f,1.05,-.1,0);k.beam([x,17,z],[x,18.2,z],.12);k.beam(o.spot(f,.75,-.1,17.8),o.spot(f,1.35,-.1,17.8),.12)});o.hip([f.at(-.1,-.4),f.at(-.1,-4.6),f.at(2.2,-4.6),f.at(2.2,-.4)],f.at(1.05,-.4),f.at(1.05,-4.6),14.2,16.6,{over:.05,gables:[1,1]});k.using({ink:SLATES,kind:SLATE},()=>k.solid([f.at(.05,-.6),f.at(2.05,-.6),f.at(2.05,-4),f.at(.05,-4)],E,14.3))}
    const slate=(f,c)=>t.dormer(f,c,E+1,{w:1,h:1.6,side:.18,deep:2.2,out:-.45,crest:.4,ink:'#6b7077',rows:4,pane:'#d8d4c8'});for(const u of [51.8,58.4])slate(n,n.c(u));for(const u of [52,57.4,63,71.4,77,84,91,95.6])slate(s,s.c(u))
    for(const [u,v] of [[59,-15.1],[79.4,-13],[88.4,-15.4],[70,-15.4]])b.flue(u,v,1.6,.9,15,20.6,{ink:'#cfc5b0',kind:PLAIN});
  })
  // The Roman wall goes on to the west.
  k.using({...story(['Roman town wall','Römische Stadtmauer'],['The wall of the Roman town was built in the 4th century on foundations up to five metres deep. Baths of the 1st to 4th century lay under the castle.','Die Mauer der römischen Stadt entstand im 4. Jahrhundert auf bis zu fünf Meter tiefen Fundamenten. Unter dem Schloss lagen Bäder des 1. bis 4. Jahrhunderts.']),ink:'#a99f8b',kind:RUBBLE},()=>{
    k.solid(G.box(29,-20.8,47.7,-18.6),-2,3.3);const f=b.north(-20.8,29,47.7);m.loose('#a56f58',PLAIN,()=>{for(const y of [.7,1.8,2.8])m.block(f,0,f.long,y,y+.14,.03)});m.loose('#4d6e35',LEAVES,()=>{for(let i=0;i<9;i++){const [x,z]=G.P(30+i*1.25,-20.4),r=.9+(i*7%5)*.16;k.cone(x,z,r*.6,r,1.4+(i%3)*.5,3.3,7);k.cone(x,z,r,.15,3.3,4.1,7)}})
  })
}

function grounds(k,m,o,t,a,ground){
  // Edge of the terrace before the north-west corner, where the ditch of the castle lay.
  t.wall([[-46,-15],[-30,-15.6],[-17.5,-16]],{h:.15,w:.6,deep:2.6,cope:null});
  for(const [x,z,r,h] of [[-32,-34,1.6,2.2],[-27,-35,1.7,2.4],[-15,-35,1.8,2],[-4,-35.4,1.6,1.8],[4,-34,1.6,2.2],[-40,-33,1.8,3.2]])t.bush(x,z,r,h,'#4d6e35')
  const hedge=(l,h=1)=>{for(let i=1;i<l.length;i++)k.using({ink:YEW,kind:CLOTH},()=>{const [p,q]=[l[i-1],l[i]],y=ground((p[0]+q[0])/2,(p[1]+q[1])/2);k.box(frame((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958),Math.hypot(q[0]-p[0],q[1]-p[1]),1,y-.8,y+h)})}
  hedge([[-44,-38.6],[-34,-38.4],[-24,-38.2],[-14,-38],[-4,-37.8],[6,-37.6]],1);hedge([[4,-14],[12,-14.6]],1.1)
  // Railing beside the meadow.
  m.loose('#565b5e',IRON,()=>{const l=[];for(let i=0;i<=16;i++)l.push([-22+i*.35,-9+i*2.1]);for(let i=0;i<l.length;i++){const [x,z]=l[i],y=ground(x,z);k.beam([x,y-.2,z],[x,y+1.1,z],.07);if(i){const [X,Z]=l[i-1];k.beam([X,ground(X,Z)+1.05,Z],[x,y+1.05,z],.05)}}})
}

export const castle=surveyed({
  id:'tourscastle',name:['Château de Tours','Schloss Tours'],place:['Tours, France','Tours, Frankreich'],spot:[0.6937,47.3971],zero:50,survey:200,office:'fr',park:130,reach:230,woods:[40,.12],themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:(x,z)=>clearOf(BARE)(x,z),
  look:{loose:true,wall:['#ddd2ba',6],trim:'#e8dfcb',windows:{wide:.95,high:1.4,every:60,story:14},parts:[]},
  more,
  about:['The ground, the trees and the town around come from the laser survey of the French mapping agency, and so do the outlines and heights of both towers, the block between them and the house of the governors. The fronts are drawn by hand after photographs, to about half a metre. Estimated are the south front of the house of the governors, the places of the single arrow slits and the lower windows on the river. The chimneys of brick are drawn after photographs, as the laser shows none. The remains found by digging, most town windows and the inside are not shown.','Gelände, Bäume und die Stadt ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen beider Türme, des Baus dazwischen und des Hauses der Gouverneure. Die Fronten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Südfront des Hauses der Gouverneure, die Lage der einzelnen Schießscharten und die unteren Fenster am Fluss. Die Schornsteine aus Ziegel folgen Fotografien, denn der Laser zeigt keine. Ausgegrabene Reste, die meisten Fenster der Stadt und das Innere fehlen.'],
  stages:[[2026,['Today','Heute'],['Two towers of the royal castle, the block between them and the house of the governors beside the Loire.','Zwei Türme der königlichen Burg, der Bau dazwischen und das Haus der Gouverneure an der Loire.']]],
  mini:{view:[[10,6,0],310,30,170],foot:-6},home:[[-6,13,0],298,8,76],cover:[[-7,14,-2],300,7,62],
  sights:[[['Meadow front','Wiesenfront'],[-9,10,4],286,9,46],[['Guise tower','Turm Guise'],[-2,17,-16],325,4,42],[['Machicolations','Wehrgang'],[-2,25.5,-18],320,2,16],[['South-east tower','Südostturm'],[2,11,22],190,6,38],[['Court front','Hoffront'],[-2,10,4],95,8,46],[['House of the governors','Haus der Gouverneure'],[70,8,-24],297,12,43],[['From above','Von oben'],[20,2,0],325,40,210]],
  story:[['Around 1044 to 1060 count Geoffroy II of Anjou built a residence here beside the bridge over the Loire. Under king Philip III it became a royal castle with four round towers, of which two are left.','Um 1044 bis 1060 baute Graf Geoffroy II. von Anjou hier eine Residenz neben der Brücke über die Loire. Unter König Philipp III. wurde daraus eine königliche Burg mit vier Rundtürmen, von denen zwei erhalten sind.'],
    ['In 1436 the later king Louis XI married Margaret of Scotland in the castle.','1436 heiratete der spätere König Ludwig XI. im Schloss Margarete von Schottland.'],
    ['The army used the place until 1960. The town bought it in 1968 and shows exhibitions of art and photography here.','Bis 1960 nutzte die Armee den Ort. 1968 kaufte ihn die Stadt, die hier Kunst und Fotografie ausstellt.']],
  sources:[['City of Tours: in the steps of Louis XI (guide, PDF)','https://www.tours.fr/app/uploads/2023/05/Parcours_LouisXI.pdf'],['City of Tours: Focus, the castle of Tours (guide, PDF)','https://www.tours.fr/app/uploads/2023/05/Focus-chateau-version-anglaise.pdf']]
})
