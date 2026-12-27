import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 48 m above the sea, two metres below the court.
// u runs along the house to the south, v from the ditch in the east over the house to the court in the west.
const D=turned(0,0,185.1),{P,box,ring}=D
const RED='#b98a76',STONE='#e6dcc4',ROUGH='#b5aa95',SLATES='#5d6670',LEAD='#8d959d',PANE='#5d5a55',BRICKS='#a97f6c',DOOR='#4a3b32',DARK='#26231f',YEW='#3a5429',CARVED='#c9bfa8'
const EAVE=10.2,COURT=2.1
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[5.9,-15.1],[3.2,14.7],[-12.2,13.4],[-9.6,-16.5]]]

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
  k.using({ink:RED,kind:BRICK},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),a={...sides(D),...t.on(D)},all=[k,m,o,t,a]
  pave(data,box(-17,5.2,14,13));lawn(data,box(-13.4,12.2,-1.6,19.4));lawn(data,box(1.4,11.6,12,18));house(...all);tower(...all);k.using({loose:true},()=>garden(...all,ground))
})}

/** A stone dormer with a steep gable, leaves along its edges and a cross of leaves on top. */
function gothic(k,m,o,t,f0,u,w,y,narrow){
  const W=w+1,f=f0.part(u-W/2,u+W/2,.05),c=W/2,T=y+3.35,H=T+(narrow?2:2.5),s=(q,d,Y)=>o.spot(f,q,d,Y)
  k.using({ink:STONE,kind:PLAIN},()=>k.solid([f.at(0),f.at(W),f.at(W,-1),f.at(0,-1)],y-.4,T,{openings:t.win(f,c,y+.85,w,1.95,{cross:[.55],mullion:!narrow,tooth:0,lintel:0,rows:5,cols:narrow?2:4,pane:PANE,deep:.24})}))
  m.loose(STONE,PLAIN,()=>{t.slab(f,[[0,T],[W,T],[c,H]],0,-.5);m.block(f,-.06,W+.06,T-.12,T+.02,.08);for(const e of [.12,W-.12])m.block(f,e-.12,e+.12,y+.1,T-.1,.07);for(const e of [0,W]){k.beam(s(e,0,T),s(c,0,H+.05),.34,.16);k.beam(s(e,.05,T+.02),s(e,.35,T+.12),.22,.2)}k.beam(s(c,-.1,H),s(c,-.1,H+1.3),.13)})
  m.loose(CARVED,PLAIN,()=>{const [x,,z]=s(c,-.1,0);k.cone(x,z,.18,.18,H+.25,H+.4,6);m.block(f,c-.32,c+.32,H+.72,H+.94,-.02,-.2);k.box(frame(x,z,f.turn),.2,.55,H+.72,H+.94);k.cone(x,z,.13,.1,H+1.1,H+1.4,6);const n=narrow?3:4;for(const e of [0,W])for(let i=0;i<n;i++){const r=(i+.6)/n,q=s(e+(c-e)*r+(e?.16:-.16),.0,T+(H-T)*r+.05);k.cone(q[0],q[2],.15,.2,q[1],q[1]+.16,6);k.cone(q[0],q[2],.2,.05,q[1]+.16,q[1]+.34,6)}for(const e of [.02,W-.02]){const q=s(e,.18,T);k.cone(q[0],q[2],.17,.12,T+.1,T+.45,6)}})
  o.hip([f.at(-.05,-.4),f.at(-.05,-4.2),f.at(W+.05,-4.2),f.at(W+.05,-.4)],f.at(c,-.4),f.at(c,-4.2),T-.1,H-.25,{over:.04,gables:[1,1]});k.using({ink:SLATES,kind:SLATE},()=>k.solid([f.at(.05,-.6),f.at(W-.05,-.6),f.at(W-.05,-3.4),f.at(.05,-3.4)],y,T))
}

/** A hatch of wood in the slates of the court side. */
function hatch(k,m,o,t,f,u,y,shut){const w=1,g=f.part(u-w/2,u+w/2,-.75),q=(a,d,Y)=>o.spot(g,a,d,Y),Y=y+1.15;k.using({ink:'#6b6f73',kind:PLAIN},()=>k.solid([g.at(0),g.at(w),g.at(w,-1.6),g.at(0,-1.6)],y-.5,Y,{openings:t.win(g,w/2,y,.68,1,{tooth:0,lintel:0,sill:false,rows:2,cols:2,deep:.1,pane:'#b9b4a6',shut:shut?'#b9b4a6':undefined})}));k.using({ink:SLATES,kind:SLATE},()=>{for(const e of [-.12,w+.12]){const r=[q(e,.2,Y-.02),q(w/2,.2,Y+.36),q(w/2,-2,Y+.36),q(e,-2,Y-.02)];k.quad(...r);k.quad(...[...r].reverse())}const r=[q(0,.02,Y),q(w,.02,Y),q(w/2,.02,Y+.32)];k.polygon(r);k.polygon([...r].reverse())})}
/** A small porch of wood before a door. */
function porch(k,m,o,f,u,w,ink,roof){const s=(q,d,y)=>o.spot(f,u+q,d,y),B=COURT;m.loose(ink,WOOD,()=>{for(const e of [-w/2,w/2]){k.beam(s(e,1.3,B),s(e,1.3,B+2.6),.13);k.beam(s(e,.05,B+2.95),s(e,1.45,B+2.6),.1,.14);k.beam(s(e,1.3,B+1.9),s(e,.7,B+2.7),.08);k.beam(s(e,1.3,B+.9),s(e,.05,B+.9),.07)}k.beam(s(-w/2,1.3,B+2.6),s(w/2,1.3,B+2.6),.12,.14)});m.loose(roof,PLAIN,()=>{const q=[s(-w/2-.2,0,B+3.05),s(-w/2-.2,1.7,B+2.66),s(w/2+.2,1.7,B+2.66),s(w/2+.2,0,B+3.05)];k.quad(...q);k.quad(...[...q].reverse())})}

function house(k,m,o,t,a){
  const {win,door,belt,corners}=t,[u0,v0,u1,v1]=[-14.9,-3.3,13.3,5.3],e=a.north(v0,u0,u1),w=a.south(v1,u0,u1),n=a.west(u0,v0,v1),s=a.east(u1,v0,v1),oe=[],ow=[]
  k.using(story(['Brick wing','Ziegelflügel'],['King Louis XI bought the manor of Montils around 1463 and made it his favourite house. Masons came from Béthune in the north, and the walls mix brick with white tuff. This wing is what is left of a house around two courts; much of it was renewed at the end of the 19th century.','König Ludwig XI. kaufte um 1463 das Gut Montils und machte es zu seinem liebsten Haus. Maurer kamen aus Béthune im Norden, die Mauern mischen Ziegel mit weißem Tuff. Dieser Flügel ist der Rest eines Hauses um zwei Höfe; vieles daran wurde am Ende des 19. Jahrhunderts erneuert.']),()=>{
    for(const u of [9.6,5.6,1.5,-3.8,-6.9,-12.3]){const c=e.c(u),small=u===-3.8,W=small?.8:1.55,own={cross:[.68],mullion:!small,tooth:.62,cols:small?2:4,lintel:.28,deep:.28,pane:PANE}
      oe.push(...win(e,c,2.7,W,3.25,{...own,rows:8}),...win(e,c,7,W,2.4,{...own,cross:[.6],rows:6}));m.loose(STONE,PLAIN,()=>{m.block(e,c-W/2-.12,c+W/2+.12,6.3,6.85,.02);m.block(e,c-W/2-.12,c+W/2+.12,1.8,2.55,.03);m.block(e,c-W/2-.3,c+W/2+.3,6.12,6.3,.16);for(const q of [-1,1])m.block(e,c+q*(W/2+.22)-.08,c+q*(W/2+.22)+.08,5.6,6.12,.13)});m.loose(CARVED,PLAIN,()=>{for(const q of [-1,1]){const [x,,z]=o.spot(e,c+q*(W/2+.22),.14,0);k.cone(x,z,.08,.17,5.36,5.62,6)}})
      gothic(k,m,o,t,e,c,small?.7:1.25,EAVE+.02,small)}
    // Hatches and doors of the cellars.
    for(const [u,y,q,h,ink] of [[5.6,-1.5,1.4,1,'#6d6c78'],[1.4,-1.5,1.4,.9,'#6d6c78'],[-5.2,-1.5,1,1.7,'#5d6b74']]){oe.push([e.at(e.c(u)),y,'rect',q,h,.25,'dark']);m.loose(ink,WOOD,()=>m.block(e,e.c(u)-q/2,e.c(u)+q/2,y,y+h,-.12))}for(const [u,y,q,h] of [[10.4,.3,.55,.9],[2.5,.4,.5,.85],[-7.9,.6,.35,.8]])oe.push([e.at(e.c(u)),y,'segment',q,h,.4,'dark'])
    const court={tooth:.66,rows:6,cols:4,lintel:.45,deep:.3,pane:'#4a3f38'};for(const u of [-12,-6.6,-1.7,2.7]){const c=w.c(u),q=u===-1.7?1.35:u===2.7?1.2:1.5;if(u===-1.7){t.flat(w,c-q/2,c+q/2,6.75,9.1,.01,'#cdbfa3');for(const g of [-1,1])t.teeth(w,c+g*q/2,g,6.65,9.55,{w:.66});m.loose(STONE,PLAIN,()=>{m.block(w,c-q/2,c+q/2,9.1,9.55,.03);m.block(w,c-q/2-.12,c+q/2+.12,6.58,6.75,.12)})}else ow.push(...win(w,c,6.75,q,2.35,court));m.loose(STONE,PLAIN,()=>m.block(w,c-q/2-.4,c+q/2+.4,5.75,6.6,.025))}
    for(const u of [-5.4,2.7])ow.push(...door(w,w.c(u),COURT,1.2,2.2,{ink:DOOR,tooth:.4}));ow.push([w.at(w.c(12)),7,'rect',1.15,1.5,.5,'stone'],[w.at(w.c(11.35)),5.75,'round',1.1,1.15,.7,'dark']);m.loose(STONE,PLAIN,()=>{m.arch(w,w.c(11.35),6.35,6.35,.55,.24,.05,9);m.block(w,w.c(12)-.7,w.c(12)+.7,8.5,8.72,.05)})
    k.solid(box(u0,v0,u1,v1),-3,EAVE,{openings:[...oe,...ow]})
    // Foot of grey stone on the side of the ditch.
    m.loose(ROUGH,ASHLAR,()=>{const cut=[[10.4,.55,.3,1.2],[5.6,1.4,-1.5,-.5],[2.5,.5,.4,1.25],[1.4,1.4,-1.5,-.6],[-5.2,1,-1.5,.2],[-7.9,.35,.6,1.4]].map(([u,q,y0,y1])=>[e.c(u)-q/2,e.c(u)+q/2,y0,y1]);let x=0;for(const [p,q,y0,y1] of cut){m.block(e,x,p,-2.6,1.75,.07);if(y0>-1.5)m.block(e,p,q,-2.6,y0,.07);m.block(e,p,q,y1,1.75,.07);x=q}m.block(e,x,e.long,-2.6,1.75,.07);for(const g of [n,s])m.block(g,-.07,g.long+.07,-2.6,g===s?1.2:2.4,.07);m.block(w,-.02,w.long+.02,1,2.45,.05)})
    for(const f of [e,w]){corners(f,1.8,EAVE-.5,{w:.75});belt(f,[[EAVE-.45,.2,.08],[EAVE-.25,.27,.26]],STONE)}belt(w,[[5.5,.22,.13]],CARVED);for(const f of [n,s])corners(f,1.8,EAVE,{w:.7})
    for(const f of [n,s])k.using({ink:RED,kind:BRICK},()=>m.gable(f,EAVE,17.5,{thick:.4,mid:f.c(1.2),copeWide:.16,cope:STONE}));a.along(u0+.25,v0,u1-.25,v1,EAVE,17.2,{mid:1.2,over:.3});m.loose('#9a8f63',PLAIN,()=>{for(let u=u0+.8;u<u1-.6;u+=.5){const [x,z]=P(u,1.2);k.box(frame(x,z,95.1),.24,.42,17.12,17.33)}})
    m.loose(CARVED,PLAIN,()=>{for(const [f,q] of [[n,.1],[n,n.long-.1],[s,.1],[s,s.long-.1]]){const [x,,z]=o.spot(f,q,0,0);k.cone(x,z,.22,.26,EAVE+.1,EAVE+.5,7);k.cone(x,z,.26,.08,EAVE+.5,EAVE+.85,7)}})
    for(const [u,l] of [[12.4,1.1],[-.8,1.15],[-8.6,1.1],[-14.1,1]])a.flue(u,1.2,l,1.7,15.8,19.4);for(const [u,z] of [[-12,0],[-5.6,0],[1.8,0],[11.9,1]])hatch(k,m,o,t,w,w.c(u),11.6,z)
    porch(k,m,o,w,w.c(-5.4),2.1,'#9a7a52','#cfb98f');porch(k,m,o,w,w.c(2.7),1.8,'#8a7050','#d9d9d4')
  })
}

function tower(k,m,o,t,a){
  const {win,door,belt,corners}=t,cu=7.7,cv=6.9,R=3.15,T=17.2,pts=Array.from({length:8},(_,i)=>{const q=(i+.5)/8*2*Math.PI;return [cu+Math.sin(q)*R,cv+Math.cos(q)*R]})
  k.using(story(['Stair tower','Treppenturm'],['The eight-sided stair tower is the one old part that is still as it was. A round turret on stone rings hangs beside it. Tradition says that cardinal La Balue was locked up in a vaulted cell of the castle.','Der achteckige Treppenturm ist der einzige alte Teil im ursprünglichen Zustand. Daneben hängt ein rundes Türmchen auf Steinringen. Der Überlieferung nach saß Kardinal La Balue in einer gewölbten Zelle des Schlosses gefangen.']),()=>{
    const op=[];for(let i=0;i<8;i++){const p=pts[(i+7)%8],q=pts[i],f=D.F(...p,...q),c=f.long/2;if((p[1]+q[1])/2<4.6)continue;corners(f,COURT+.1,T-.3,{w:.62,h:.46});belt(f,[[5.5,.22,.14]],CARVED);belt(f,[[COURT-.5,.75,.08],[9.4,.4,.012],[13.1,.4,.012],[T-.4,.4,.04]],STONE)
      const own={tooth:.45,rows:4,cols:4,lintel:.3,deep:.24,pane:'#4a3f38'};if(i===7){m.loose(STONE,PLAIN,()=>m.block(f,.35,f.long-.35,4.3,5.5,.03));op.push(...door(f,c,COURT,1.35,2.2,{ink:DARK,tooth:.5}),...win(f,c,5.75,.85,1.05,{...own,rows:3}),...win(f,c,8.4,.85,1.5,own),...win(f,c,15.1,.85,1.5,own));const s=(q,d,y)=>o.spot(f,c+q,d,y);m.loose('#d9d9d4',PLAIN,()=>{const q=[s(-1,0,4.7),s(-1,1.2,4.4),s(1,1.2,4.4),s(1,0,4.7)];k.quad(...q);k.quad(...[...q].reverse())});m.loose('#8a7050',WOOD,()=>{for(const g of [-.9,.9]){k.beam(s(g,1.05,COURT),s(g,1.05,4.4),.12);k.beam(s(g,.03,4.62),s(g,1.1,4.36),.09)}})}
      if(i===1)op.push(...win(f,c,9.2,.85,1.5,own));if(i===0)op.push([f.at(c),14.8,'round',.35,.35,.3,'dark']);if(i===6)op.push(...win(f,c,11.6,.6,1.1,{...own,cols:2}))}
    k.solid(pts.map(p=>P(...p)).reverse(),-1.5,T,{openings:op});const [x,z]=P(cu,cv);m.loose('#4c4a48',PLAIN,()=>k.cone(x,z,R+.45,R+.45,T-.05,T+.08,8));k.using({ink:'#7c8580',kind:SLATE},()=>k.cone(x,z,R+.5,.06,T+.05,19.1,8));m.finial(x,18.95,z,.6)
    // The round turret on rings of stone.
    const [X,Z]=P(11,5.5);k.cone(X,Z,.98,.95,11.2,15.6,16);m.loose(STONE,PLAIN,()=>{for(const [r0,r1,y0,y1] of [[.1,.5,9.2,9.7],[.5,.75,9.75,10.1],[.68,.95,10.12,10.5],[.88,1.1,10.52,10.88],[1.05,1.12,10.9,11.2]])k.cone(X,Z,r0,r1,y0,y1,16);k.cone(X,Z,1.06,1.06,15.6,15.75,16);for(let i=0;i<6;i++)k.cone(X,Z,1.04-i*.16,.92-i*.16,15.75+i*.24,15.98+i*.24,14);k.cone(X,Z,.12,.02,17.18,17.45,8)})
    const f=D.F(10.65,5.5+.97,11.35,5.5+.97),c=f.long/2;m.loose(STONE,PLAIN,()=>{for(const g of [-.33,.33])m.block(f,c+g-.12,c+g+.12,13.4,14.5,.06,-.4);m.block(f,c-.45,c+.45,14.3,14.5,.06,-.4);m.block(f,c-.45,c+.45,13.4,13.6,.08,-.4)});t.flat(f,c-.21,c+.21,13.6,14.3,.03,DARK)
  })
}

function garden(k,m,o,t,a,ground){
  const at=(u,v)=>{const [x,z]=P(u,v);return [x,ground(x,z),z]},rnd=i=>{const q=Math.sin(i*91.7+1)*43758.5;return q-Math.floor(q)}
  k.using(story(['Fountain in the court','Brunnen im Hof'],['A stone fountain stands among flower beds before the wing. Today the house serves an association for art and culture.','Vor dem Flügel steht zwischen Blumenbeeten ein Steinbrunnen. Heute dient das Haus einem Verein für Kunst und Kultur.']),()=>{
    const [x,y,z]=at(.2,14.4),S='#9b9584';k.using({ink:S,kind:PLAIN},()=>{k.cone(x,z,2,2,y-.3,y+.15,8);for(let i=0;i<8;i++){const q=(i+.5)/8*2*Math.PI,r=(i+1.5)/8*2*Math.PI,e=(g,R)=>[x+Math.sin(g)*R,z+Math.cos(g)*R];k.solid([e(q,1.8),e(r,1.8),e(r,1.5),e(q,1.5)],y,y+.95);k.solid([e(q,1.92),e(r,1.92),e(r,1.42),e(q,1.42)],y+.95,y+1.08)}k.cone(x,z,1.5,1.5,y+.1,y+.62,8);k.cone(x,z,.42,.36,y+.6,y+1.7,8);k.cone(x,z,.5,.5,y+1.7,y+1.85,8);k.cone(x,z,.3,.42,y+1.85,y+2.2,8);k.cone(x,z,.42,.2,y+2.2,y+2.5,8);k.cone(x,z,.2,.3,y+2.5,y+2.8,8);k.cone(x,z,.3,.1,y+2.8,y+3.3,8);k.cone(x,z,.2,.2,y+3.3,y+3.6,7)})
    for(const [u0,v0,u1,v1] of [[-13,12.6,-2.6,18.8],[2.8,12,11.6,17.6]]){const list=[];for(let u=u0;u<=u1;u+=.55)list.push([u,v0],[u,v1]);for(let v=v0;v<=v1;v+=.55)list.push([u0,v],[u1,v]);list.forEach(([u,v],i)=>{const [x,y,z]=at(u+(rnd(i)-.5)*.2,v+(rnd(i+9)-.5)*.2);m.loose('#54703c',LEAVES,()=>k.cone(x,z,.33,.22,y-.05,y+.2,6));m.loose(i%3?'#a94f50':'#d9c2bd',PLAIN,()=>{for(let j=0;j<4;j++){const q=j*1.6+i;k.cone(x+Math.cos(q)*.17,z+Math.sin(q)*.17,.08,.04,y+.16,y+.3,4)}})})}
    for(const [u,v] of [[-12.4,13.2],[-3.4,18],[3.6,12.8],[10.8,16.8]])t.bush(...P(u,v),.42,1.3,'#3f5f2d')
    // Bench before the wall.
    {const f=a.south(5.3,-14.9,13.3),c=f.c(-2),s=(q,d,y)=>o.spot(f,c+q,d,COURT+y);m.loose('#6b4b38',WOOD,()=>{for(const d of [.35,.5,.65])k.beam(s(-.9,d,.45),s(.9,d,.45),.12,.04);for(const y of [.65,.8,.95])k.beam(s(-.9,.25,y),s(.9,.25,y),.03,.09);for(const e of [-.85,0,.85]){k.beam(s(e,.7,0),s(e,.7,.62),.07);k.beam(s(e,.25,0),s(e,.25,1),.07)}})}
  })
  k.using({ink:YEW,kind:CLOTH},()=>{for(const [u0,v0,u1,v1] of [[18.4,-6.4,20,8.4],[12.6,8.6,19.4,10.2]])for(let i=0;i<3;i++){const p=u0+(u1-u0)*(u1-u0>v1-v0?i/3:0),q=u1-u0>v1-v0?p+(u1-u0)/3:u1,r=v0+(v1-v0)*(u1-u0>v1-v0?0:i/3),s=u1-u0>v1-v0?v1:r+(v1-v0)/3,y=ground(...P((p+q)/2,(r+s)/2));k.solid(box(p,r,q,s),y-1.2,Math.max(y,1.2)+2)}})
}

export const castle=surveyed({
  id:'plessistours',name:['Château de Plessis-lès-Tours','Schloss Plessis-lès-Tours'],place:['La Riche, France','La Riche, Frankreich'],spot:[0.6606,47.3825],zero:48,survey:200,office:'fr',park:130,reach:230,woods:[50,.12],themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:(x,z)=>clearOf(BARE)(x,z)||Math.hypot(x+15,z-1)<17||Math.hypot(x+30,z+5)<9||x>3&&x<13&&z>-18&&z<17,
  look:{loose:true,wall:['#ddd2ba',6],trim:'#e8dfcb',windows:{wide:.95,high:1.4,every:60,story:14},parts:[]},
  more,
  about:['The ground, the trees and the houses around come from the laser survey of the French mapping agency, and so do the outlines and heights of the wing and its tower. The fronts to the ditch and to the court are drawn by hand after photographs, to about half a metre. Estimated are the heights of the chimneys, the north gable, the backs of the tower and the flower beds, which change with the year. Carving on the dormers is simplified, town houses have only a few windows, and the inside is not shown.','Gelände, Bäume und die Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Flügel und Turm. Die Fronten zum Graben und zum Hof sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Höhen der Schornsteine, der Nordgiebel, die Rückseiten des Turms und die Blumenbeete, die sich mit den Jahren ändern. Der Schmuck der Gauben ist vereinfacht, die Häuser der Stadt haben nur wenige Fenster, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The brick wing with its stair tower between ditch and court.','Der Ziegelflügel mit seinem Treppenturm zwischen Graben und Hof.']]],
  mini:{view:[[0,5,0],290,24,95],foot:-4},home:[[-4,9,-1],277,5,33],cover:[[-4,8.5,0],278,5,30],
  sights:[[['Court front','Hoffront'],[-5,8.5,0],276,5,30],[['Side of the ditch','Grabenseite'],[3,8,3],100,2,20],[['Dormers','Gauben'],[4,12,3],110,4,16],[['Stair tower','Treppenturm'],[-7,11,8],255,4,24],[['Fountain','Brunnen'],[-13,3,-1],285,12,16],[['From the south','Von Süden'],[-1,8,5],212,12,38],[['From above','Von oben'],[-4,2,0],300,42,130]],
  story:[['Louis XI had the place enlarged and fortified, above all from 1478 to 1480. Walls with grilles and iron spikes guarded it, and exotic animals lived in the park.','Ludwig XI. ließ den Ort vergrößern und befestigen, vor allem von 1478 bis 1480. Mauern mit Gittern und Eisenspitzen schützten ihn, und im Park lebten fremdländische Tiere.'],
    ['The king died here on 30 August 1483. Shortly before he had called the hermit Francis of Paola to his side.','Hier starb der König am 30. August 1483. Kurz zuvor hatte er den Einsiedler Franz von Paola zu sich gerufen.'],
    ['Louis XII gathered the estates of the kingdom here in 1506. On 30 April 1589 king Henry III met Henry of Navarre at Plessis, who became king after him.','Ludwig XII. versammelte hier 1506 die Stände des Königreichs. Am 30. April 1589 traf König Heinrich III. in Plessis Heinrich von Navarra, der ihm als König folgte.'],
    ['During the Revolution the castle was sold and partly pulled down.','In der Revolution wurde das Schloss verkauft und teilweise abgerissen.']],
  sources:[['French ministry of culture: Château du Plessis-lès-Tours (POP, PA00097942)','https://pop.culture.gouv.fr/notice/merimee/PA00097942'],['City of Tours: in the steps of Louis XI (guide, PDF)','https://www.tours.fr/app/uploads/2023/05/Parcours_LouisXI.pdf'],['Elfinspell: Romantic Castles, Plessis-les-Tours','https://elfinspell.com/RomanticCastles/Plessis-Les-Tours.html'],['ACCR: the Château du Plessis-lès-Tours','https://www.accr-europe.org/en/network/Members/the-chateau-de-plessis-les-tours']]
})
