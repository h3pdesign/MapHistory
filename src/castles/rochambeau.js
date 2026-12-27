import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 75 m above the sea, near the level of the garden on the river.
// u runs along the house to the south, v from the river over the house to the cliff in the west.
const D=turned(0,0,160.2),{P,box,ring}=D
const PLASTER='#e6d9bd',STONE='#e4ddca',WALL='#d9d1bd',ROUGH='#a79e8c',SLATES='#59606c',LEAD='#8d959d',PANE='#f3f1ea',WHITE='#f0ede4',ROCK='#ddd3bd',YEW='#4a6a33',DARK='#3b3630'
const BRICKS='#cfc6b4',BRICK=PLAIN
const EAVE=11.5,COURT=3.1,FOOT=-.3
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[0.8,-33.2],[19.8,19.5],[-0.0,26.6],[-19.0,-26.1]],[[-32.1,-18.2],[-19.9,15.7],[-32.1,20.1],[-44.3,-13.8]]]

/** Grass inside a ring, where the aerial picture shows it dry. */
const lawn=(data,ring)=>{const g=data.around?.paved,xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),i=v=>Math.floor((v/SIDE+.5)*PAVED),w=j=>((j+.5)/PAVED-.5)*SIDE;if(g)for(let r=i(Math.min(...zs));r<=i(Math.max(...zs));r++)for(let c=i(Math.min(...xs));c<=i(Math.max(...xs));c++)if(within(ring,w(c),w(r)))g[r*PAVED+c]=0}
// The foot of both banks of the Loir as [u, v], every 6 m from u=-60 on, from the laser heights of the ground. The outline in the map has a point only every 30 m.
const BANKS=[[-17,-17.5,-17.5,-17.2,-17.8,-17.8,-17.8,-17.6,-17.8,-18,-18.2,-18.2,-18.2,-18.6,-20,-20.7,-19,-18,-16.6,-16.5,-16.1,-16,-16,-16,-15.5,-15.2,-15],[-46.8,-46.8,-46.5,-45.8,-45.5,-45.4,-45,-45.7,-45.5,-45.5,-45.8,-46.1,-44.8,-43.1,-43.5,-44.8,-45,-44.2,-43,-42.9,-42,-41.3,-41.4,-41,-40.8,-40.2,-40.8]].map(l=>l.map((v,i)=>[i*6-60,v]))
function river(data){
  const ring=data.around?.areas.filter(a=>a[0]===1).map(a=>a[1][0]).sort((a,b)=>b.length-a.length)[0];if(!ring)return
  const uv=([x,z])=>[.3387*x+.9409*z,-.9409*x+.3387*z],first=ring.reduce((m,q,i)=>uv(q)[0]<uv(ring[m])[0]?i:m,0),all=[...ring.slice(first),...ring.slice(0,first)],from=BANKS[0][0][0]-3,to=BANKS[0].at(-1)[0]+3
  for(const bank of BANKS){const on=q=>{const [u,v]=uv(q);return u>from&&u<to&&v<0&&v>-60&&v>-31===(bank[0][1]>-31)},a=all.findIndex(on),b=all.findLastIndex(on);if(a>=0)all.splice(a,b-a+1,...(uv(all[a])[0]<uv(all[b])[0]?bank:[...bank].reverse()).map(q=>P(...q)))}
  ring.splice(0,ring.length,...all)
}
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
  k.using({ink:WALL,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),a={...sides(D),...t.on(D)},all=[k,m,o,t,a]
  // Under the shadow of the house and the crown of the tree on the bank the aerial picture could not tell gravel from grass.
  for(const r of [box(-22,8,16,29),[[-57,11],[-46,10],[-34.5,9.8],[-29.4,8],[-29.4,4.4],[24,4.4],[26.5,1],[33,1],[33,16],[12,18.5],[12,26],[-29.6,26],[-29.6,14.8],[-56,14]].map(q=>P(...q))])pave(data,r)
  for(const r of [box(18,-12.4,43,-8),box(35,1.5,39,6.5)])lawn(data,r)
  pave(data,[[8,-15.2],[25,-14.8],[43,-14.4],[43,-11.5],[25,-11.6],[8,-10.4]].map(q=>P(...q)));river(data)
  // The great tree on the bank is 23 m high; the survey makes trees taller, to allow for missed tops.
  for(const q of data.around?.trees||[])if(Math.hypot(q[0]-P(29.7,-19.9)[0],q[1]-P(29.7,-19.9)[1])<2)q[2]=23
  middle(...all);wing(...all,-29.3,-5.3,-16,7.3,-1);wing(...all,10.4,-6,23.6,7.3,1);stair(...all);k.using({loose:true},()=>{hemicycle(...all,ground);rock(...all,ground);garden(...all,ground)})
})}

/** The iron grille before the foot of a tall window. */
function grille(k,m,o,f,u,y,w,h=.75){
  m.loose('#4a4d50',IRON,()=>{const s=(d,q,v)=>o.spot(f,u+d,q,y+v),W=w/2+.12;for(const v of [.06,h])k.beam(s(-W,.17,v),s(W,.17,v),.045);for(let i=0;i<=8;i++)k.beam(s(-W+i*W/4,.17,.06),s(-W+i*W/4,.17,h),.026);for(const e of [-W,W])k.beam(s(e,0,h),s(e,.17,h),.04)})
}
/** A pair of louvred shutters, open beside the window or closed before it. */
function louvres(k,m,o,t,f,u,y,w,h,shut){
  for(const e of shut?[-w/4,w/4]:[-w*.77,w*.77]){m.loose(WHITE,PLAIN,()=>m.block(f,u+e-w/4+.02,u+e+w/4-.02,y,y+h,.07));m.loose('#cfccc2',PLAIN,()=>{for(let i=1;i<14;i++)if(i!==7)m.block(f,u+e-w/4+.09,u+e+w/4-.09,y+h*i/14-.035,y+h*i/14+.035,.1)})}
}
/** Strips of stones with deep joints at a corner. */
function strip(k,m,f,u0,u1,y0,y1){m.loose(STONE,PLAIN,()=>{for(let y=y0;y<y1-.1;y+=.52)m.block(f,u0,u1,y+.05,Math.min(y1,y+.52),.13)})}
const cornice=(t,f)=>{t.belt(f,[[EAVE-.62,.16,.08],[EAVE-.36,.14,.2],[EAVE-.22,.24,.38]],STONE)}

function middle(k,m,o,t,a){
  const {win,door,dormer}=t,[u0,v0,u1,v1]=[-16.4,-5,10.9,4.6],f=a.north(v0,u0,u1),s=a.south(v1,u0,u1)
  k.using({...story(['Middle of the house','Mittelbau'],['The middle part is the manor of the 16th century. In the 18th century it got new windows and its high roof.','Der mittlere Teil ist das Herrenhaus des 16. Jahrhunderts. Im 18. Jahrhundert bekam er neue Fenster und sein hohes Dach.']),ink:PLASTER},()=>{
    const op=[],oc=[],own={tooth:0,rim:.12,deep:.24,cols:4}
    for(const u of [7.95,5.4,.8,-2.25,-6.05,-8.6,-11.95,-14.4]){const c=f.c(u);op.push(...win(f,c,7.5,1.35,2.65,{...own,rows:6}),...win(f,c,3.35,1.35,3.2,{...own,rows:7}));grille(k,m,o,f,c,7.45,1.35);if(u!==-2.25)grille(k,m,o,f,c,3.3,1.35);if(Math.abs(u+2.25)>4.8)op.push(...win(f,c,.55,1.25,1.6,{...own,pane:'#c9c6bb',cols:8,rows:1}))}
    for(const [u,l,h] of [[-12.6,0,0],[-9.3,1,1],[-6.3,0,2],[-2,1,0],[-.1,0,0],[4.9,0,0],[7.1,1,0]]){const c=s.c(u);
      if(l)oc.push([s.at(c),7.5,'rect',1.25,2.6,.12,'stone']);else oc.push(...win(s,c,7.5,1.25,2.6,{...own,rows:6}));louvres(k,m,o,t,s,c,7.5,1.25,2.6,l)
      if(h===2)oc.push(...door(s,c,COURT+.1,1.25,3.2,{tooth:0,ink:WHITE}));else if(l&&h)oc.push([s.at(c),COURT+.5,'rect',1.25,2.8,.12,'stone']);else oc.push(...win(s,c,COURT+.5,1.25,2.8,{...own,rows:6}));louvres(k,m,o,t,s,c,h===2?COURT+.1:COURT+.5,1.25,h===2?3.2:2.8,l&&h)}
    k.solid(box(u0,v0,u1,v1),-1.6,EAVE,{openings:[...op,...oc]});cornice(t,f);cornice(t,s);t.belt(s,[[COURT-.3,.45,.1]],'#cfc7b5')
    a.along(u0,v0,u1,v1,EAVE,17,{e0:3.2,e1:3.2,mid:-.3,over:.4});for(const u of [u0+3.2,u1-3.2]){const [x,z]=P(u,-.3);m.finial(x,16.9,z,.9)}
    for(const u of [5.4,.8,-6.05,-11.95])dormer(f,f.c(u),EAVE+.25,{w:.8,h:1.15,side:.16,deep:1.6,out:-.25,crest:.18,head:'arc',ink:WHITE,rows:4});for(const u of [-12.4,-6.3,.7,5.4])dormer(s,s.c(u),EAVE+.25,{w:.85,h:1.35,side:.16,deep:1.7,out:-.25,crest:.22,head:'arc',ink:WHITE,rows:4})
    // Skylights, then the round clock over the court.
    for(const [u,v,y] of [[8.3,-3.75,12.9],[-2.2,-3.75,12.9],[-13.7,-3.75,12.9],[5.2,-2.1,14.9],[-2.2,-2.1,14.9],[-11.4,-2.1,14.9]]){const n=[.45,.36],q=(i,j)=>{const [x,z]=P(u+i*.32,v+j*.26);return [x,y+j*.3+.12,z]};m.loose('#b5bfc6',PLAIN,()=>o.up(q(-1,-1),q(1,-1),q(1,1),q(-1,1)))}
    const g=s.part(s.c(-2.7),s.c(-1.3),-1.2);m.loose(SLATES,PLAIN,()=>t.slab(g,t.bow(.7,13.3,1.25,.75,10).concat([[.07,12.6],[1.33,12.6]]),.1,-1.6));m.loose(WHITE,PLAIN,()=>t.slab(g,Array.from({length:18},(_,i)=>[.7+Math.cos(i/9*Math.PI)*.5,13.35+Math.sin(i/9*Math.PI)*.5]),.16,.05));m.loose(DARK,PLAIN,()=>{k.beam(o.spot(g,.7,.19,13.35),o.spot(g,.7,.19,13.72),.05);k.beam(o.spot(g,.7,.19,13.35),o.spot(g,.95,.19,13.22),.05)})
    a.flue(-4.6,-.6,1.3,.95,15.5,19.2);a.flue(-15.6,-.9,1,1.6,12,18.6);a.flue(10.6,-.2,1,1.6,12,18.6)
    // The open bell turret on the ridge.
    {const [x,z]=P(-2.5,-.3);m.loose('#6b6f72',WOOD,()=>{for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.beam([x+i*.36,16.6,z+j*.36],[x+i*.36,18.1,z+j*.36],.1);k.box(frame(x,z,0),.95,.95,16.7,16.95)});m.loose('#5f6e66',PLAIN,()=>{k.cone(x,z,.17,.3,17.3,17.75,10)});m.loose(SLATES,PLAIN,()=>k.cone(x,z,.72,.06,18.1,18.95,8));m.finial(x,18.9,z,.8)}
  })
}

/** One of the two square pavilions; e says to which end of the house it stands. */
function wing(k,m,o,t,a,u0,v0,u1,v1,e){
  const {win,door,dormer,belt}=t,um=(u0+u1)/2,f=a.north(v0,u0,u1),s=a.south(v1,u0,u1),end=e>0?a.east(u1,v0,v1):a.west(u0,v0,v1),inner=e>0?a.west(u0,v0,v1):a.east(u1,v0,v1),op=[],own={tooth:0,rim:0,lintel:.2,deep:.26}
  k.using(story(e>0?['South pavilion','Südpavillon']:['North pavilion','Nordpavillon'],['Marshal Rochambeau, who led the French troops in the American War of Independence, enlarged his house with two square pavilions and gave them broken roofs.','Marschall Rochambeau, der die französischen Truppen im Amerikanischen Unabhängigkeitskrieg führte, erweiterte sein Haus um zwei quadratische Pavillons mit gebrochenen Dächern.']),()=>{
    for(const d of [-3.95,0,3.95]){const c=f.c(um+d);op.push(...win(f,c,7.5,1.3,2.65,{...own,rows:6}),...win(f,c,3.35,1.3,3.2,{...own,rows:7}),...win(f,c,.55,1.25,1.6,{...own,pane:'#c9c6bb',cols:8,rows:1}));for(const y of [7.45,3.3])grille(k,m,o,f,c,y,1.3);dormer(f,c,EAVE+.35,{w:1.15,h:1.75,side:.17,deep:1.9,out:.02,crest:.3,head:'arc',ink:WHITE,rows:5})
      const q=s.c(um+d);op.push(...win(s,q,7.5,1.3,2.65,{...own,rows:6}),...door(s,q,COURT+.1,1.3,3.3,{tooth:0,leaf:false}));m.loose(PANE,PLAIN,()=>0);t.bars(s,q,COURT+.1,1.3,3.3,.26,6,4);dormer(s,q,EAVE+.35,{w:1.15,h:1.75,side:.17,deep:1.9,out:.02,crest:.3,head:'arc',ink:WHITE,rows:5})}
    for(const v of [-3.4,-.7,2.2,5]){const c=end.c(v);op.push(...win(end,c,7.5,1.3,2.65,{...own,rows:6}),...win(end,c,3.35,1.3,3.2,{...own,rows:7}));grille(k,m,o,end,c,7.45,1.3);dormer(end,c,EAVE+.35,{w:1.15,h:1.75,side:.17,deep:1.9,out:.02,crest:.3,head:'arc',ink:WHITE,rows:5})}
    {const c=inner.c(5.7);op.push(...win(inner,c,7.5,1.2,2.6,{...own,rows:6}),...door(inner,c,COURT+.1,1.2,3.2,{tooth:0,ink:WHITE}));dormer(inner,c,EAVE+.35,{w:1.15,h:1.75,side:.17,deep:1.9,out:.02,crest:.3,head:'arc',ink:WHITE,rows:5})}
    k.solid(box(u0,v0,u1,v1),-1.6,EAVE,{openings:op})
    for(const g of [f,s,end]){for(const [p,q] of [[-.13,1],[g.long-1,g.long+.13]])strip(k,m,g,p,q,g===f?FOOT:g===end?1:COURT,EAVE-.65);cornice(t,g);belt(g,[[6.95,.2,.09]],STONE);if(g!==s)belt(g,[[2.65,.22,.12]],STONE)}cornice(t,inner)
    a.skirt([u0-.35,v0-.35,u1+.35,v1+.35],EAVE,[u0+.95,v0+.95,u1-.95,v1-.95],14.7);belt(f,[],STONE)
    const c=P(um,(v0+v1)/2);o.hip(box(u0+.8,v0+.8,u1-.8,v1-.8),c,c,14.7,17.3,{over:.1});m.loose('#98a0a8',PLAIN,()=>{for(const g of [f,s,end,inner])m.block(g,.85,g.long-.85,14.62,14.8,-.8,-1.05)});m.finial(...[c[0],17.2,c[1]],1.3)
    for(const [u,v] of e>0?[[18.6,-1.6],[14.6,-1.2],[18.6,4.4]]:[[-23.6,-1.6],[-20.4,-1.8],[-23.6,4.4]])a.flue(u,v,.85,1.5,14.7,18.7)
  })
}

/** The stair of two curved flights before the door on the river. */
function stair(k,m,o,t,a){
  k.using({...story(['Horseshoe stair','Hufeisentreppe'],['Two curved flights lead from the garden on the Loir up to the main floor. On the court the same floor lies level with the ground.','Zwei geschwungene Läufe führen vom Garten am Loir zum Hauptgeschoss hinauf. Zum Hof hin liegt dasselbe Geschoss ebenerdig.']),ink:'#cbc4b4',kind:ASHLAR},()=>{
    const c=-2.25,line=[[1.5,-6.1],[2.7,-6.3],[3.6,-7],[4,-8.1],[3.9,-9.3],[3.4,-10.4],[2.7,-11.2]],L=[0];for(let i=1;i<line.length;i++)L.push(L[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
    const at=(s,d,e)=>{let i=1;while(i<line.length-1&&L[i]<s)i++;const p=line[i-1],q=line[i],l=L[i]-L[i-1],r=(s-L[i-1])/l,nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;return P(c+e*(p[0]+(q[0]-p[0])*r+nx*d),p[1]+(q[1]-p[1])*r+nz*d)},N=20,T=L.at(-1),rise=(3.25-FOOT)/N
    const f=a.north(-7,c-1.7,c+1.7);k.solid(box(c-1.7,-7,c+1.7,-4.9),-1.6,3.25,{openings:[[f.at(1.7),FOOT,'round',2,2.7,.9,'dark']]});m.loose('#a7a296',WOOD,()=>m.block(f,1.2,2.2,FOOT,1.6,-.7));m.loose(STONE,PLAIN,()=>{m.arch(f,1.7,FOOT,1.4,1,.32,.1,9);m.block(f,0,3.4,3,3.3,.18)})
    for(const e of [-1,1]){for(let i=0;i<N;i++){const p=[at(i/N*T,-.95,e),at((i+1)/N*T+.02,-.95,e),at((i+1)/N*T+.02,.95,e),at(i/N*T,.95,e)];k.solid(e>0?p:p.reverse(),-1.2,3.25-(i+1)*rise+rise*.5)}
      for(const d of [-1.02,1.02]){const q=(s,y)=>{const [x,z]=at(s,d,e);return [x,3.25-s/T*(3.25-FOOT)+y,z]};m.loose('#dcd6c7',PLAIN,()=>{for(let i=0;i<14;i++)k.beam(q(i/14*T,0),q((i+1)/14*T,0),.24,.34)});m.loose('#4a4d50',IRON,()=>{for(let i=0;i<14;i++){k.beam(q(i/14*T,1),q((i+1)/14*T,1),.05);for(const j of [0,.5])k.beam(q((i+j)/14*T,.1),q((i+j)/14*T,1),.03)}})}}
    m.loose('#4a4d50',IRON,()=>{k.beam(o.spot(f,0,-.05,4.25),o.spot(f,3.4,-.05,4.25),.05);for(let i=0;i<=11;i++)k.beam(o.spot(f,i*3.4/11,-.05,3.25),o.spot(f,i*3.4/11,-.05,4.25),.03)})
  })
}

/** The curved wall before the cliff, between two towers with battlements. */
function hemicycle(k,m,o,t,a,ground){
  const {win,door,belt}=t,B=COURT+.2
  k.using({...story(['Curved wall and chapel','Halbrund und Kapelle'],['After part of the cliff had come down, this curved wall was built in 1841 between two towers. The outbuildings lie behind it, and in the middle a natural cave holds the chapel that abbé Brisacier made in 1873.','Nachdem ein Teil der Felswand abgestürzt war, entstand 1841 diese geschwungene Mauer zwischen zwei Türmen. Dahinter liegen Wirtschaftsräume, und in der Mitte birgt eine natürliche Höhle die Kapelle, die Abbé Brisacier 1873 schuf.']),ink:WALL,kind:PLAIN},()=>{
    const N=9,pts=Array.from({length:N+1},(_,i)=>{const s=-1+2*i/N;return [-9.6+s*10.2,28.6+Math.cos(s*1.35)*3.4]}),H=14.8
    for(let i=0;i<N;i++){const [p,q]=[pts[i],pts[i+1]],f=D.F(...q,...p),l=f.long,mid=i===4,op=mid?door(f,l/2,B,1.5,3.2,{kind:'round',ink:'#5b4636',tooth:0}):i%2?win(f,l/2,B+.2,1.3,2.9,{kind:'round',tooth:0,rows:5,shut:'#6e6a5e',sill:false}):win(f,l/2,B+4.9,1,1.8,{kind:'round',tooth:0,cols:2,rows:3})
      k.solid([p,q,[q[0],34.6],[p[0],34.6]].map(([u,v])=>P(u,v)),1,H,{openings:op});belt(f,[[B+3.9,.26,.14],[H-3.4,.22,.1],[H-.5,.2,.14],[H-.3,.3,.34]],STONE);m.loose(STONE,PLAIN,()=>{for(const u of [0,l])m.block(f,u-.22,u+.22,B,H-.5,.12);if(mid){t.slab(f,[[l/2-1.6,B+3.95],[l/2+1.6,B+3.95],[l/2,B+5.1]],.3,-.02);const [x,,z]=o.spot(f,l/2,.1,0);k.beam([x,B+5,z],[x,B+6.2,z],.12);const h=(d,y)=>o.spot(f,l/2+d,.1,y);k.beam(h(-.3,B+5.8),h(.3,B+5.8),.12)}else for(const y of [B+4.4])if(i%2)m.block(f,l/2-.8,l/2+.8,y+.3,y+2.7,.05)})}
    for(const [u0,v0,u1,v1,top] of [[-26,26.4,-19.6,31.8,14],[.4,25.4,6.6,30.6,14]]){const f=a.north(v0,u0,u1),e=a.east(u1,v0,v1),w=a.west(u0,v0,v1),op=[]
      const L=f.long,c=L/2;op.push(...door(f,c,B,1.4,2.9,{kind:'round',ink:'#5b4636',tooth:0}));for(const g of [f,e,w])op.push(...win(g,g.long/2,B+4.6,1.5,.8,{kind:'round',tooth:0,rows:1,cols:4}));for(const g of [e,w])op.push(...win(g,g.long/2,B+7.4,.9,1.5,{tooth:0,cols:2,rows:3}))
      k.solid(box(u0,v0,u1,v1),1,top-.9,{openings:op,top:['#a9adab',CLOTH]});for(const g of [f,e,w]){strip(k,m,g,0,g.long,B-.2,B+.8);for(let y=B+1.3;y<B+3.6;y+=.52)m.loose(STONE,PLAIN,()=>{for(const [p,q] of [[-.05,g.long/2-1.1],[g.long/2+1.1,g.long+.05]])m.block(g,p,q,y+.05,y+.5,.07)});belt(g,[[B+3.8,.3,.16],[B+6.4,.22,.1],[top-1.1,.25,.45]],STONE)
        m.loose(STONE,PLAIN,()=>{for(let i=0;i*.62<g.long+.3;i++)m.block(g,-.1+i*.62,.16+i*.62,top-1.55,top-1.1,.38);const n=5,s=(g.long+.9)/(n*2-1);m.block(g,-.45,g.long+.45,top-.85,top-.35,.45,.1);for(let i=0;i<n;i++)m.block(g,-.45+i*2*s,-.45+(i*2+1)*s,top-.35,top+.45,.45,.1)})}
      // The round clock.
      const r=(q,R)=>Array.from({length:20},(_,i)=>[c+Math.cos(i/10*Math.PI)*R,B+8.1+Math.sin(i/10*Math.PI)*R]);m.loose(STONE,PLAIN,()=>t.slab(f,r(0,1.05),.12,-.05));m.loose('#d9d9d2',PLAIN,()=>t.slab(f,r(0,.8),.17,.05));m.loose(DARK,PLAIN,()=>{for(let i=0;i<12;i++){const q=i/6*Math.PI;k.beam(o.spot(f,c+Math.cos(q)*.55,.19,B+8.1+Math.sin(q)*.55),o.spot(f,c+Math.cos(q)*.72,.19,B+8.1+Math.sin(q)*.72),.06)}})}
  })
}

/** The white rock with its caves, set along the foot of the cliff. */
function rock(k,m,o,t,a,ground){
  const g=(u,v)=>ground(...P(u,v)),foot=u=>{let v=13;while(v<46&&g(u,v+1.6)-g(u,v)<1.5)v+=.5;return v},rnd=i=>{const q=Math.sin(i*127.1)*43758.5;return q-Math.floor(q)}
  k.using({...story(['Cliff with caves','Felswand mit Höhlen'],['The house stands before a wall of white rock. Some of its caves may have been lived in already in prehistoric times.','Das Haus steht vor einer Wand aus weißem Fels. Einige ihrer Höhlen waren vielleicht schon in der Vorzeit bewohnt.']),ink:ROCK,kind:RUBBLE},()=>{
    for(const [from,to,S] of [[-78,-26,2.6],[6.6,76,2.6]]){const cols=[];for(let u=from,i=0;u<=to+.1;u+=S,i++){const v=foot(u),b=g(u,v-.6),h=Math.max(...[2,3,4,5].map(d=>g(u,v+d)))-b;cols.push(v<45&&h>3?{u,v,b,h:Math.min(h,12)*(.86+rnd(i+from)*.2)}:null)}
      for(let i=1;i<cols.length-1;i++)if(cols[i]&&cols[i+1]&&cols[i-1])cols[i].w=(cols[i-1].v+cols[i].v+cols[i+1].v)/3;
      for(let i=0;i<cols.length-1;i++){const p=cols[i],q=cols[i+1];if(!p||!q||Math.abs(p.v-q.v)>4)continue;const R=6,at=(c,j,n)=>{const s=j/R,[x,z]=P(c.u,(c.w??c.v)-.9+s*1.6-(rnd(n*7+j*3)-.5)*.9*(j&&j<R?1:0));return [x,c.b-.6+(c.h+.8)*s,z]}
        for(let j=0;j<R;j++){const A=at(p,j,i),B_=at(q,j,i+1),C=at(q,j+1,i+1),E=at(p,j+1,i);const tone=['#d8ccb3','#ded4be','#d1c6ae','#dbd0b8','#ccc1a9'][Math.floor(rnd(i*5+j*11)*5)];m.loose(tone,PLAIN,()=>{const M=A.map((_,n)=>(A[n]+B_[n]+C[n]+E[n])/4);M[0]+=.45*rnd(i+j*17);for(const [a_,b_] of [[A,B_],[B_,C],[C,E],[E,A]]){k.polygon([a_,b_,M]);k.polygon([b_,a_,M])}})}
        // Mouths of caves, some closed with a wall and a door.
        if(i%3===1&&p.h>5){const n=rnd(i*3+from),f=D.F(q.u,Math.min(p.w??p.v,q.w??q.v)-1.55,p.u,Math.min(p.w??p.v,q.w??q.v)-1.55),L=f.long,y=Math.min(p.b,q.b),w=1.2+n*.9,h=1.9+n*1.2;m.loose(n>.45?'#c9bda4':ROCK,n>.45?RUBBLE:PLAIN,()=>t.slab(f,[[-.2,y-.5],[L+.2,y-.5],[L,y+h+1.1],[L*.6,y+h+1.7],[.1,y+h+1]],0,-1.7));m.loose('#28241f',PLAIN,()=>t.slab(f,[[L/2-w/2,y-.3],[L/2+w/2,y-.3],[L/2+w/2,y+h*.7],...t.bow(L/2,y+h*.7,w,h*.3,6).slice(1,-1),[L/2-w/2,y+h*.7]],.05,-.2));if(n>.45)m.loose('#7a6a55',WOOD,()=>m.block(f,L/2-w*.4,L/2+w*.4,y-.2,y+h*.66,.1))}
      }
      m.loose(ROCK,RUBBLE,()=>0)}
  })
}

function garden(k,m,o,t,a,ground){
  const line=(u0,v0,u1,v1,h,w)=>{const n=Math.max(1,Math.round(Math.hypot(u1-u0,v1-v0)/3)),A=Math.atan2(v1-v0,u1-u0),c=Math.cos(A),s=Math.sin(A);for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,e=(r,d)=>P(u0+(u1-u0)*r-s*d,v0+(v1-v0)*r+c*d),[x,z]=e((p+q)/2,0),y=ground(x,z);k.solid([e(p,-w/2),e(q,-w/2),e(q,w/2),e(p,w/2)],y-.8,y+h)}}
  k.using({ink:YEW,kind:CLOTH},()=>{line(-55,16,-30.6,16.4,2.2,1.4);line(-55,18.2,-30.6,19.4,2.2,1.4);line(-31.2,16.4,-31.2,19.4,2.2,1.2);line(26,16.4,52,18.4,1.6,1.6);for(const [p,q] of [[21,15],[12,-14.8]])0;for(const [p,q] of [[21.4,14.6],[5.4,8.6],[-6.6,-10.4],[-16.6,-19.6],[-23.6,-26.8]])line(p,-7.6,q,-7.6,.9,.9)})
  // Clipped bushes along the bank, where the aerial picture shows them.
  for(const [u,v,r,h] of [[-68.5,-17.6,2,2.5],[-55.3,-17,2,2.5],[-44.2,-16.9,2,2.5],[-33,-17.4,2.1,2.6],[-22.3,-17.2,2.1,2.6],[-15,-17.3,1.9,2.5],[-4.7,-17.6,1.3,1.8],[6.4,-17.8,1.4,1.9],[44.3,-16.7,2.2,2.6],[54.6,-16,1.8,2.3],[66.6,-16,2.2,2.6],[74.6,-15.8,1.9,2.4],[85.2,-15.2,1.6,2.1],[-49.8,9,2.2,2.9]])t.bush(...P(u,v),r,h,'#486a35')
}

export const castle=surveyed({
  id:'rochambeau',name:['Château de Rochambeau','Schloss Rochambeau'],place:['Thoré-la-Rochette, France','Thoré-la-Rochette, Frankreich'],spot:[0.982,47.7964],zero:75,survey:200,office:'fr',park:150,reach:230,woods:[60,0],themes:[['6',['Baroque','Barock']]],
  clear:(x,z)=>{const v=-.9409*x+.3387*z,u=.3387*x+.9409*z;return clearOf(BARE)(x,z)||v>24&&v<45&&u>-82&&u<95},
  level:[[box(-26.5,10,7,33.4),3.15]],
  look:{loose:true,wall:['#ddd2ba',6],trim:'#e8dfcb',windows:{wide:.95,high:1.4,every:6,story:2.9},parts:[]},
  more,
  about:['The ground, the cliff and the trees come from the laser survey of the French mapping agency, and so do the outlines and heights of the house and the two towers. The fronts are drawn by hand after photographs, to about half a metre; the front on the court follows a picture from the time before 1950, with its shutters. Estimated are the north end of the house, the shape of the curved wall with its doors, windows and the entrance of the chapel, and the place of the single caves in the rock. The round pit behind the wall and the long avenue of limes are not drawn separately, and the inside is not shown.','Gelände, Felswand und Bäume stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen des Hauses und der beiden Türme. Die Fronten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; die Hoffront mit ihren Läden folgt einem Bild aus der Zeit vor 1950. Geschätzt sind das nördliche Ende des Hauses, die Gliederung der geschwungenen Mauer mit Türen, Fenstern und dem Eingang der Kapelle sowie die Lage der einzelnen Höhlen im Fels. Die runde Grube hinter der Mauer und die lange Lindenallee sind nicht eigens gezeichnet, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house between the river Loir and the cliff.','Das Haus zwischen dem Fluss Loir und der Felswand.']]],
  mini:{view:[[0,4,0],70,28,150],foot:-3},home:[[0,5,0],62,9,92],cover:[[0,6,0],55,8,74],
  sights:[[['River front','Flussfront'],[2,5,-2],70,4,58],[['Court front','Hoffront'],[0,6.5,4],285,5,25],[['Horseshoe stair','Hufeisentreppe'],[4,2.5,-4],60,8,22],[['Curved wall and chapel','Halbrund und Kapelle'],[-28,7,0],112,30,40],[['South pavilion','Südpavillon'],[4,6,16],130,8,46],[['Cliff with caves','Felswand mit Höhlen'],[-8,6,52],80,9,62],[['From above','Von oben'],[-6,2,4],60,42,190]],
  story:[['The Vimeur de Rochambeau family has owned the place since the 16th century, when the middle part of the house was built.','Die Familie Vimeur de Rochambeau besitzt den Ort seit dem 16. Jahrhundert, aus dem der mittlere Teil des Hauses stammt.'],
    ['Jean-Baptiste de Rochambeau (1725 to 1807) led the French force that Louis XVI sent to help George Washington, and became marshal of France in 1791. The bedroom of the marshal has been kept as it was in 1807.','Jean-Baptiste de Rochambeau (1725 bis 1807) führte die Truppen, die Ludwig XVI. George Washington zu Hilfe schickte, und wurde 1791 Marschall von Frankreich. Das Schlafzimmer des Marschalls ist seit 1807 unverändert.'],
    ['The marshal also laid out the avenue of limes along the Loir, about 2.8 km long. Honoré de Balzac walked there as a pupil of the school in Vendôme.','Der Marschall ließ auch die rund 2,8 km lange Lindenallee am Loir anlegen. Honoré de Balzac ging dort als Schüler des Kollegs von Vendôme spazieren.']],
  sources:[['French ministry of culture: Château de Rochambeau (POP, PA00098620)','https://pop.culture.gouv.fr/notice/merimee/PA00098620'],['Unidivers: guided visits of the Château de Rochambeau','https://unidivers.fr/event/visites-commentees-du-chateau-de-rochambeau-chateau-de-rochambeau-thore-la-rochette-2026-09-19t1500000200/']]
})
