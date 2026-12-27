import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 72 m above the sea, level with the court.
// u runs along the house to the east, v from the garden over the house to the court in the south.
const D=turned(0,0,85.6),{P,box,ring}=D
const PLASTER='#cdbb98',GREY='#bfb097',STONE='#e3d6b4',ROUGH='#a79e8c',CLIFF='#c2b193',SLATES='#666b74',LEAD='#8d959d',PANE='#d9d3c4',BRICKS='#ab8877',TILES='#8c7265',DOOR='#6b5140',DARK='#28241f',IVY='#4d6e35'
const EAVE=9
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[1.5,-19.2],[71.3,-24.5],[72.9,-3.6],[3.1,1.8]],[[51.5,-8.0],[69.5,-9.4],[52.5,30.1],[32.5,31.6],[32.1,25.6]]]
/** Foot of the wall before the caves, [u, v, ground]. */
const FOOT=[[53.4,-2.6,-.25],[53,.4,-.2],[51.6,3.6,-.1],[50.6,6.2,0],[48.6,9.2,.1],[46.6,11.8,.3],[44.7,14,.45],[43.2,16.4,.5],[41.6,18.6,.5],[40.1,20.7,.6],[38.4,23,.75],[36.7,25,.85],[34.6,27.2,.95],[32.9,29.4,1.05],[32.6,32.6,1.1],[33.4,36,1.1],[32.4,40.4,1.1]]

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
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),a={...sides(D),...t.on(D)},all=[k,m,o,t,a]
  pave(data,box(2,-3,51,7));house(...all);tower(...all);gate(...all);barns(...all);k.using({loose:true},()=>{caves(...all,ground);garden(...all,ground)})
})}
const CROSS={cross:[.52],tooth:.5,rows:6,cols:4,lintel:.3,deep:.3}

/** A small dormer of wood under a slate gable. */
function lucarne(k,m,o,t,f,u,y,{w=.75,h=1,deep=1.7,out=-.3}={}){const g=f.part(u-w/2-.12,u+w/2+.12,out),W=w+.24;k.using({ink:SLATES,kind:SLATE},()=>k.solid([g.at(0),g.at(W),g.at(W,-deep),g.at(0,-deep)],y-.5,y+h+.12,{openings:t.win(g,W/2,y,w,h,{tooth:0,lintel:0,sill:false,rows:3,deep:.12,pane:'#b9b2a4'})}));const q=(u,d,Y)=>o.spot(g,u,d,Y),Y=y+h+.1,B=-deep-1.2;k.using({ink:SLATES,kind:SLATE},()=>{for(const [e,c] of [[-.18,W/2],[W+.18,W/2]]){const r=[q(e,.25,Y),q(c,.25,Y+.55),q(c,B,Y+.55),q(e,B,Y)];k.quad(...r);k.quad(...[...r].reverse())}const w=[q(0,.02,Y),q(W,.02,Y),q(W/2,.02,Y+.5)];k.polygon(w);k.polygon([...w].reverse())})}

function house(k,m,o,t,a){
  const {win,door,belt,corners,dormer}=t,[u0,v0,u1,v1]=[5.6,-11.9,27.3,-3],s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),w=a.west(u0,v0,v1),e=a.east(u1,v0,v1)
  k.using(story(['Main house','Haupthaus'],['The house was begun around 1480 by Olivier de Ronsard. His son Loys, the father of the poet, gave its windows and doors ornaments and Latin inscriptions of the early Renaissance after the Italian wars. The house was heavily restored in the 19th century.','Olivier de Ronsard begann das Haus um 1480. Sein Sohn Loys, der Vater des Dichters, schmückte Fenster und Türen nach den Italienkriegen mit Zierat und lateinischen Inschriften der frühen Renaissance. Im 19. Jahrhundert wurde das Haus stark restauriert.']),()=>{
    const op=[]
    for(const u of [9.2,14,24.2]){const c=s.c(u);op.push(...win(s,c,5.25,1.55,2.45,CROSS));if(u===9.2)op.push(...door(s,c,.15,1.15,3.5,{ink:DOOR,tooth:.5}));else op.push(...win(s,c,1.05,1.6,2.5,CROSS));m.loose(STONE,PLAIN,()=>{for(const x of [-.95,.95])m.block(s,c+x-.13,c+x+.13,5,7.95,.09);m.block(s,c-1.15,c+1.15,7.95,8.15,.16);m.block(s,c-1.15,c+1.15,4.9,5.08,.16);if(u!==9.2)m.block(s,c-1.1,c+1.1,3.9,4.05,.14)})}
    m.loose(STONE,PLAIN,()=>{const c=s.c(24.2);m.block(s,c-.85,c+.85,4.05,4.85,.06);for(let i=0;i<5;i++)m.block(s,c-.7+i*.3,c-.52+i*.3,4.2,4.7,.12)})
    for(const u of [24.6,20.8,16.2,12.2,8.2]){const c=n.c(u);op.push(...win(n,c,5.2,1.55,2.45,CROSS));if(u===16.2){op.push(...door(n,c,.2,1.35,2.9,{ink:DOOR,tooth:.5}));m.loose(STONE,PLAIN,()=>{for(const x of [-.95,.95])m.block(n,c+x-.17,c+x+.17,.1,3.5,.16);m.block(n,c-1.2,c+1.2,3.5,3.9,.2);m.block(n,c-1.1,c+1.1,3.95,4.95,.06);for(let i=0;i<5;i++)for(const y of [4.1,4.5])m.block(n,c-.95+i*.42,c-.7+i*.42,y,y+.3,.12);for(let i=0;i<4;i++)k.solid(box(16.2-1.1-i*.25,v0-1.2-i*.32,16.2+1.1+i*.25,v0),-1.2,.12-i*.22)})}else op.push(...win(n,c,.75,1.6,2.5,CROSS))}
    for(const [v,y,q,h] of [[-9.4,1.7,.6,1.1],[-4.6,1.7,.55,1.1],[-4.8,5,.5,1.1],[-5.6,10.4,.6,1]])op.push(...win(w,w.c(v),y,q,h,{tooth:.35,rows:3,cols:2}))
    k.solid(box(u0,v0,u1,v1),-1.6,EAVE,{openings:op})
    for(const f of [s,n]){corners(f,-.6,EAVE-.6,{w:.75});belt(f,[[EAVE-.62,.4,.05],[EAVE-.22,.24,.24]],STONE);belt(f,[[f===s?-.4:-1,.9,.09]],'#c9bda2');m.loose('#c3b48f',PLAIN,()=>{for(let u=.8;u<f.long-.6;u+=.58)m.block(f,u,u+.26,EAVE-.52,EAVE-.32,.08)})}corners(w,-.6,EAVE,{w:.7});corners(e,EAVE-2,EAVE,{w:.6})
    m.gable(w,EAVE,15.8,{thick:.35,mid:w.c(-7.5),copeWide:.12});m.gable(e,EAVE,15.8,{thick:.35,mid:e.c(-7.5),copeWide:.12});a.along(u0+.2,v0,u1-.2,v1,EAVE,15.7,{mid:-7.5,over:.3});m.loose('#8f6a55',PLAIN,()=>{for(let u=u0+.9;u<u1-.8;u+=.55){const [x,z]=P(u,-7.5);k.box(frame(x,z,85.6-90),.5,.26,15.68,15.86)}})
    for(const u of [9.2,24.2])dormer(s,s.c(u),EAVE+.7,{w:1.05,h:1.3,side:.3,deep:2.4,out:.06,crest:.75,rows:4,kind:'rect'});for(const u of [24.6,16.2,8.2])dormer(n,n.c(u),EAVE+.7,{w:1.05,h:1.3,side:.3,deep:2.4,out:.06,crest:.75,rows:4})
    for(const u of [14,21.4])lucarne(k,m,o,t,s,s.c(u),EAVE+.75);for(const u of [20.8,12.2])lucarne(k,m,o,t,n,n.c(u),EAVE+.75)
    // Stepped buttresses of the west gable.
    m.loose(STONE,ASHLAR,()=>{for(const [v,H] of [[-11.45,7.8],[-6.6,7.6]]){k.solid(box(u0-1.15,v-.45,u0,v+.45),-1.5,4.6);k.solid(box(u0-.75,v-.4,u0,v+.4),4.6,H-.6);const q=(u,x,y)=>{const [X,Z]=P(u,x);return [X,y,Z]};o.up(q(u0-.8,v-.45,H-.65),q(u0-.8,v+.45,H-.65),q(u0,v+.45,H+.4),q(u0,v-.45,H+.4))}})
    a.flue(6,-7.5,.95,1.8,14.4,17.5);a.flue(10.7,-5.9,.8,1.5,12.5,17.3);a.flue(18.7,-9,1.5,.75,12,17.2);a.flue(26.8,-6.6,.9,1.7,13,17.4)
  })
}

function tower(k,m,o,t,a){
  const {win}=t,cu=17.3,cv=-1.9,R=2.55,T=14.9,corner=i=>{const q=(i+.5)/8*2*Math.PI;return [cu+Math.sin(q)*R,cv+Math.cos(q)*R]}
  k.using(story(['Stair tower','Treppenturm'],['The eight-sided tower holds the stair of the house. A dormer crowned with small pinnacles sits on its pointed roof.','Der achteckige Turm birgt die Treppe des Hauses. Auf seinem spitzen Dach sitzt eine Gaube mit kleinen Fialen.']),()=>{
    const pts=Array.from({length:8},(_,i)=>corner(i)),op=[];for(let i=0;i<8;i++){const p=pts[(i+7)%8],q=pts[i],f=D.F(...p,...q),c=f.long/2;if((p[1]+q[1])/2>-3.4){t.corners(f,-.3,T-.5,{w:.55});t.belt(f,[[-.4,.9,.1],[T-.45,.4,.2]],STONE);if(i===0){op.push(...win(f,c,12.4,.7,1,{tooth:.35,rows:3,cols:2}),...win(f,c,4.6,.65,1,{tooth:.35,rows:3,cols:2}));}if(i===1)op.push(...win(f,c,8.6,.45,1.1,{tooth:.35,rows:3,cols:2}),...win(f,c,1.4,.45,.9,{tooth:.35,rows:2,cols:2}));if(i===7)op.push(...win(f,c,2.6,.18,.6,{tooth:.25,rows:1,cols:2}))}}
    k.solid(pts.map(p=>P(...p)).reverse(),-1.5,T,{openings:op})
    const [x,z]=P(cu,cv);k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,3.05,.06,T-.1,20,8));m.finial(x,19.8,z,2.4)
    // The dormer on the tower.
    const f=D.F(cu-.95,cv+2.7,cu+.95,cv+2.7),c=.95;k.solid([f.at(0),f.at(1.9),f.at(1.9,-2.4),f.at(0,-2.4)],T-.1,17.4,{openings:win(f,c,15.3,1.15,1.65,{cross:[.55],tooth:0,lintel:0,rows:4,cols:4,deep:.2})})
    m.loose(STONE,PLAIN,()=>{for(const u of [.14,1.76])m.block(f,u-.14,u+.14,T,17.4,.12);m.block(f,-.15,2.05,17.4,17.62,.2,-.3);t.slab(f,[[.05,17.6],[1.85,17.6],[c,19.1]],.05,-.35);for(const [u,h] of [[.1,1.2],[1.8,1.2],[c,2.3]]){const [X,,Z]=o.spot(f,u,.02,0);k.cone(X,Z,.16,.14,17.5,17.6+h*.55,6);k.cone(X,Z,.2,.03,17.6+h*.55,17.8+h,6)}for(const [a_,b_] of [[.05,c],[1.85,c]])k.beam(o.spot(f,a_,.05,17.65),o.spot(f,b_,.05,19.2),.3,.13)})
    o.hip([f.at(0,-.2),f.at(0,-2.2),f.at(1.9,-2.2),f.at(1.9,-.2)],f.at(c,-.2),f.at(c,-2.2),17.4,18.7,{over:.05,gables:[0,1]})
  })
}

function gate(k,m,o,t,a){
  const {win,belt,corners}=t
  k.using(story(['Gate wing','Torflügel'],['A pointed arch leads through this lower wing from the court to the garden.','Ein Spitzbogen führt durch diesen niedrigeren Flügel vom Hof in den Garten.']),()=>{
    {const [u0,v0,u1,v1]=[27.2,-12,33,-4.8],s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),op=[];op.push(...win(s,s.c(30.2),4.5,.75,1.4,{tooth:.35,cross:[.5],mullion:false,cols:2}),...win(s,s.c(30.2),1,1.2,2.1,{tooth:.45,cols:8,rows:2,pane:'#4a4d50'}),...t.door(s,s.c(28),.1,.7,1.9,{ink:DOOR}),...win(n,n.c(30.5),4.4,1,1.7,{tooth:.4}),...win(n,n.c(30.5),.2,1.3,2.5,{tooth:.5,cols:8,rows:2,pane:'#4a4d50'}),...win(n,n.c(31.9),1,.45,.9,{kind:'round',tooth:.3,rows:2,cols:2}))
      k.solid(box(u0,v0,u1,v1),-1.6,6.7,{openings:op});for(const f of [s,n])belt(f,[[6.45,.25,.18]],STONE);a.along(u0,v0,u1+2,v1,6.7,13.2,{mid:-8.2,over:.25});a.flue(33,-7.6,1.5,.85,11,14.7);for(const [f,u] of [[s,30],[n,30.4]])lucarne(k,m,o,t,f,f.c(u),8.1,{w:.35,h:.3,deep:1.2,out:-1})}
    const [u0,v0,u1,v1]=[32.8,-12.3,39.8,-4.3],s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),arch=[],B=-1.6
    // Two walls with pointed arches and a dark passage between them.
    const wall=(f,c,y0,own)=>{const w=2.7,hs=1.6,top=3.7,q=[];for(let i=0;i<=6;i++){const r=i/6;q.push([c+w/2-w/2*(1-Math.cos(r*Math.PI/2)),y0+hs+(top-hs)*Math.sin(r*Math.PI/2)])}const left=q.slice(0,-1).reverse().map(([u,y])=>[2*c-u,y]),line=[...q,...left],_=0;t.slab(f,[[0,B],[c-w/2,B],[c-w/2,7.4],[0,7.4]],0,-.7);t.slab(f,[[c+w/2,B],[f.long,B],[f.long,7.4],[c+w/2,7.4]],0,-.7);for(let i=1;i<line.length;i++){const [r,s_]=[line[i-1],line[i]];t.slab(f,[[s_[0],s_[1]],[r[0],r[1]],[r[0],7.4],[s_[0],7.4]],0,-.7)}
      m.loose(STONE,PLAIN,()=>{const out=line.map(([u,y])=>[c+(u-c)*1.28,y0+hs+(y-y0-hs)*1.24]);for(let i=1;i<line.length;i++)t.slab(f,[line[i-1],out[i-1],out[i],line[i]],.05,-.05);for(const e of [-1,1])m.block(f,c+e*(w/2+.19)-.19,c+e*(w/2+.19)+.19,y0-.6,y0+hs,.05)});return own}
    for(const [f,c,y0] of [[s,s.c(36.8),0],[n,n.c(37),-.75]])wall(f,c,y0);for(const e of [a.east(u1,v0,v1),a.west(u0,v0,v1)])t.slab(e,[[0,B],[e.long,B],[e.long,7.4],[0,7.4]],0,-.6);k.using({ink:'#a59880'},()=>{k.solid(box(u0+.5,v0+.5,35.3,v1-.5),B,3.9);k.solid(box(38.4,v0+.5,u1-.5,v1-.5),B,3.9);k.solid(box(u0+.4,v0+.6,u1-.4,v1-.6),3.9,4.1)})
    // Its windows stand as painted stone frames before dark panes.
    for(const [f,u] of [[s,36.6],[n,36.2]]){const c=f.c(u),y=4.75;t.flat(f,c-.6,c+.6,y,y+2,.02,'#2b2f33');t.teeth(f,c-.6,-1,y-.1,y+2.3,{w:.45});t.teeth(f,c+.6,1,y-.1,y+2.3,{w:.45});m.loose(STONE,PLAIN,()=>{m.block(f,c-.07,c+.07,y,y+2,.07);m.block(f,c-.6,c+.6,y+.98,y+1.12,.07);m.block(f,c-.75,c+.75,y-.16,y,.12);m.block(f,c-.75,c+.75,y+2,y+2.25,.05)});const d=f.c(34.5);t.flat(f,d-.09,d+.09,1,2.1,.03,DARK);t.teeth(f,d-.09,-1,.9,2.3,{w:.3});t.teeth(f,d+.09,1,.9,2.3,{w:.3});corners(f,-.5,7,{w:.6});belt(f,[[7.15,.25,.2]],STONE)}
    a.along(u0,v0,u1,v1,7.4,13.6,{e0:1.6,e1:3.7,mid:-8.3,over:.3});for(const u of [u0+1.6,u1-3.7]){const [x,z]=P(u,-8.3);m.finial(x,13.5,z,.9)}lucarne(k,m,o,t,s,s.c(36.8),8.2,{w:1,h:1.5,deep:2,out:-.45})
  })
}

function barns(k,m,o,t,a){
  const {win,door}=t,red={ink:TILES,kind:SLATE}
  k.using(story(['Barns','Scheunen'],['Two barns with tiled roofs close the court on the east.','Zwei Scheunen mit Ziegeldächern schließen den Hof im Osten.']),()=>{
    {const [u0,v0,u1,v1]=[39.7,-12.7,53.6,-2.6],s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),op=[];op.push(...win(s,s.c(42.4),.9,.7,1.1,{tooth:.35,rows:3,cols:2}),...door(s,s.c(43.7),-.2,.8,2.1,{ink:DOOR}),...door(s,s.c(47.6),-.25,1.9,3,{ink:DOOR,tooth:0}),...door(s,s.c(50.6),-.25,.85,2,{kind:'segment',ink:DARK,tooth:.35}));for(const u of [44.4,46.8,50.5])op.push(...win(s,s.c(u),2.95,.6,.95,{tooth:.3,rows:2,cols:2}));for(const [u,y,w,h] of [[42,.6,.6,.8],[41.4,3.3,.45,.6],[46,2.4,.95,1.4],[49.6,2.6,.8,.9]])op.push(...win(n,n.c(u),y,w,h,{tooth:.35,rows:2,cols:2}));op.push(...door(n,n.c(47.5),-.7,1.2,2,{ink:DOOR}))
      k.using({ink:GREY},()=>k.solid(box(u0,v0,u1,v1),-1.6,4.4,{openings:op}));m.loose(STONE,ASHLAR,()=>{k.solid(box(39.9,-2.7,40.8,-1.6),-1,3.2)});a.along(u0,v0,u1,v1,4.4,10.3,{mid:-7.5,...red});for(const f of [a.west(u0,v0,v1),a.east(u1,v0,v1)])m.gable(f,4.4,10.2,{thick:.5,mid:f.c(-7.5),copeWide:.2});a.flue(41,-4.4,.6,.6,5,8.6);for(const u of [44,48.6])lucarne(k,m,o,t,n,n.c(u),6,{w:.35,h:.3,deep:1.2,out:-1})}
    {const [u0,v0,u1,v1]=[53.2,-17.6,70.6,-6.4],n=a.north(v0,u0,u1),w=a.west(u0,v0,v1),op=[...door(n,n.c(60),-.8,2.6,3.2,{ink:DOOR}),...win(n,n.c(66),1.6,.8,1,{tooth:.35})],ow=[...win(w,w.c(-13.6),5.4,.7,1.1,{tooth:.35}).slice(0,0)];k.using({ink:GREY,kind:RUBBLE},()=>k.solid(box(u0,v0,u1,v1),-1.8,4.4,{openings:op.concat(ow)}));a.along(u0,v0,u1,v1,4.4,11.3,{mid:-11.9,...red});for(const f of [w,a.east(u1,v0,v1)])k.using({ink:GREY,kind:RUBBLE},()=>m.gable(f,4.4,11.4,{thick:.6,mid:f.c(-11.9),copeWide:.3}))}
  })
}

/** The walls before the rock with the doors of kitchens and cellars. */
function caves(k,m,o,t,a,ground){
  const rnd=i=>{const q=Math.sin(i*127.1+3)*43758.5;return q-Math.floor(q)},L=FOOT.slice(0,13),at=[0];for(let i=1;i<L.length;i++)at.push(at[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]))
  const frames=[]
  for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i];frames.push(D.F(p[0],p[1],q[0],q[1]))}
  k.using({...story(['Rooms in the rock','Räume im Fels'],['Kitchens and cellars were cut into the soft white tuff of the hill. Their doors have carved frames of the Renaissance and short Latin inscriptions such as CVI DES VIDETO: mind to whom you give.','Küchen und Keller wurden in den weichen weißen Tuff des Hangs gehauen. Ihre Türen haben Rahmen der Renaissance und kurze lateinische Inschriften wie CVI DES VIDETO: Sieh zu, wem du gibst.']),ink:CLIFF,kind:PLAIN},()=>{
    // door: [segment, width, height, 'round' or 'segment', leaf, small windows above, carved frame]
    const doors={1:[1,.95,1.8,'segment',DOOR,1],3:[1,1,1.9,'segment','#8a5a3c',2],4:[1,.85,2.1,'segment',0,2],5:[1,1.35,2.2,'segment','#95532f',2],7:[1,1.9,2.6,'segment',0,2,1],9:[1,1.05,2.2,'segment',0,2,1],10:[1,.9,2,'round',DOOR,2],11:[1,1.05,2.3,'segment',0,2,1]}
    frames.forEach((f,j)=>{const i=j+1,y=Math.min(L[i-1][2],L[i][2]),c=f.long/2,d=doors[i],op=[],H=5.65;if(d){const [,w,h,kind,leaf,n,rich]=d;op.push([f.at(c),y-.05,kind,w,h,.5,'dark']);if(leaf)m.loose(leaf,WOOD,()=>m.block(f,c-w/2,c+w/2,y-.05,y+h-w*.12,-.35))
        const Y=y+h+(rich?.75:.5);for(const e of n>1?[-.3,.3]:[0])op.push([f.at(c+e),Y,'rect',.4,.55,.35,'dark']);m.loose(STONE,PLAIN,()=>{const W=n>1?.72:.42;m.block(f,c-W,c+W,Y+.55,Y+.8,.05);m.block(f,c-W,c+W,Y-.2,Y,.06);for(const e of n>1?[-.61,0,.61]:[-.31,.31])m.block(f,c+e-.1,c+e+.1,Y,Y+.55,.05);for(const e of [-1,1])m.block(f,c+e*(w/2+.13)-.13,c+e*(w/2+.13)+.13,y,y+h-.1,.06);const b=t.bow(c,y+h-w*.2,w,w*.2,6),B=t.bow(c,y+h-w*.2,w+.5,w*.2+.25,6);for(let q=1;q<b.length;q++)t.slab(f,[b[q-1],B[q-1],B[q],b[q]],.06,-.1)
          if(rich){const x=w/2+.38;for(const e of [-1,1]){m.block(f,c+e*x-.14,c+e*x+.14,y,Y+1.05,.13);m.block(f,c+e*x-.2,c+e*x+.2,Y+.8,Y+1.05,.2)}m.block(f,c-x-.2,c+x+.2,Y+1.05,Y+1.3,.18);m.block(f,c-x,c+x,Y-.45,Y-.2,.1);m.block(f,c-x-.3,c+x+.3,Y+1.3,Y+1.42,.26)}})}
      const p=L[i-1],q=L[i],[nx,nz]=[(q[1]-p[1])/f.long,-(q[0]-p[0])/f.long],back=4.4;k.solid([[q[0],q[1]],[p[0],p[1]],[p[0]+nx*back,p[1]+nz*back],[q[0]+nx*back,q[1]+nz*back]].map(r=>P(...r)),y-1.2,H,{openings:op,top:['#9d9a72',CLOTH]});m.loose('#8f8672',PLAIN,()=>m.block(f,-.05,f.long+.05,H-.15,H+.12,.28))
      // The high wall behind, broken at the top, with ivy hanging over.
      const [a0,b0]=[[q[0]+nx*4,q[1]+nz*4],[p[0]+nx*4,p[1]+nz*4]],h=10+rnd(i)*1.1;k.using({ink:'#bfae91',kind:RUBBLE},()=>k.solid([a0,b0,[b0[0]+nx*1.2,b0[1]+nz*1.2],[a0[0]+nx*1.2,a0[1]+nz*1.2]].map(r=>P(...r)),y+2,h));const g=D.F(...b0,...a0);if(i===6)t.flat(g,g.long*.5-.25,g.long*.5+.25,6.6,7.7,.03,DARK)
      m.loose(IVY,LEAVES,()=>{for(let s=0;s<4;s++){const [x,,z]=o.spot(g,g.long*(s+.5)/4,-.3,0),r=.7+rnd(i*9+s)*.5;k.cone(x,z,r*.55,r,h-1.1*rnd(i+s*7)-.4,h+.1,7);k.cone(x,z,r,.15,h+.1,h+.75,7)}})})
    m.loose(STONE,ASHLAR,()=>{const f=frames[1];for(const [g,u] of [[frames[1],.3],[frames[5],.5]]){const [x,,z]=o.spot(g,u,.15,0);k.cone(x,z,.42,.36,-.5,3.6,10);k.cone(x,z,.5,.5,3.6,3.85,10)}})
    {const g=frames[8],[x,,z]=o.spot(g,-.5,.25,0);m.loose(STONE,PLAIN,()=>{k.cone(x,z,.34,.3,0,.8,10);k.cone(x,z,.26,.26,.8,3,10);k.cone(x,z,.28,.42,3,3.4,10);k.cone(x,z,.4,.05,3.4,3.8,10)})}
  })
  // The remains of the stair that led to the upper floor of the lost wing, with a carved gable over its door.
  k.using({...story(['Stair of the lost wing','Treppe des verschwundenen Flügels'],['A chapel and a wing against the hill have gone. Cellars and a part of the stair are what is left of the building on the slope.','Eine Kapelle und ein Flügel am Hang sind verschwunden. Vom Bau am Hang blieben Keller und ein Teil der Treppe.']),ink:'#d9cdb0',kind:ASHLAR},()=>{
    const [p,q]=[[36.3,25],[34.1,27.7]],f=D.F(p[0]-.6,p[1]-.4,q[0]-.6,q[1]-.4),l=f.long,c=l/2,y=.9;k.solid([f.at(0),f.at(l),f.at(l,-4.5),f.at(0,-4.5)],-.6,8,{openings:[[f.at(c),y,'segment',1.05,2.2,.5,'dark'],[f.at(c),6.7,'rect',.55,.75,.4,'dark']]});m.loose(DOOR,IRON,()=>{for(let i=0;i<=6;i++)k.beam(o.spot(f,c-.5+i/6,-.2,y),o.spot(f,c-.5+i/6,-.2,y+2.1),.04)})
    m.loose(STONE,PLAIN,()=>{for(const e of [-1,1]){m.block(f,c+e*.8-.14,c+e*.8+.14,y,y+3,.14);const [x,,z]=o.spot(f,c+e*.8,.1,0);k.cone(x,z,.14,.03,y+3,y+4,6)}m.block(f,c-1,c+1,y+2.35,y+2.6,.12);t.slab(f,[[c-.8,y+3],[c+.8,y+3],[c,y+4.9]],.08,-.05);for(const e of [-1,1])k.beam(o.spot(f,c+e*.9,.12,y+2.95),o.spot(f,c,.12,y+5.1),.2,.14);const [x,,z]=o.spot(f,c,.12,0);k.cone(x,z,.12,.03,y+5,y+5.6,6)})
    const r=(u,q,Y)=>o.spot(f,u,q,Y);k.using({ink:TILES,kind:SLATE},()=>{k.quad(r(-.3,.4,7.8),r(l+.3,.4,7.8),r(l+.3,-4.6,11.6),r(-.3,-4.6,11.6));k.quad(r(l+.3,.4,7.65),r(-.3,.4,7.65),r(-.3,-4.6,11.45),r(l+.3,-4.6,11.45))});for(const e of [0,l]){const w=[r(e,0,7.9),r(e,-4.5,7.9),r(e,-4.5,11.4)];k.polygon(w);k.polygon([...w].reverse())}
  })
  // Bare rock with holes for pigeons under ivy.
  k.using({...story(['Bare rock','Freier Fels'],['Here the rock shows without a wall before it, with small niches cut into the stone.','Hier liegt der Fels ohne Mauer frei, mit kleinen in den Stein gehauenen Nischen.']),ink:'#b5aa92',kind:PLAIN},()=>{
    const R=FOOT.slice(12),cols=[];for(let i=1;i<R.length;i++)for(let s=0;s<3;s++){const q=s/3;cols.push([R[i-1][0]+(R[i][0]-R[i-1][0])*q,R[i-1][1]+(R[i][1]-R[i-1][1])*q])}cols.push(R.at(-1));const pt=(i,j)=>{const [u,v]=cols[i],[x,z]=P(u+j*.35+(rnd(i*5+j)-.5)*.6,v+(rnd(i+j*9)-.5)*.3);return [x,[-.3,1.4,2.9,4.4,6][j]+(j?(rnd(i*3+j)-.5)*.5:0)+.6,z]}
    for(let i=1;i<cols.length;i++)for(let j=0;j<4;j++){const A=pt(i-1,j),B=pt(i,j),C=pt(i,j+1),E=pt(i-1,j+1);m.loose(['#b9ae96','#a89f89','#c4b99f','#9f9784'][Math.floor(rnd(i*7+j*3)*4)],PLAIN,()=>{for(const w of [[A,B,C],[A,C,E]]){k.polygon(w);k.polygon([...w].reverse())}})}
    const f=D.F(32.4,31.6,33.1,34.8);m.loose(DARK,PLAIN,()=>{for(let i=0;i<9;i++)for(let j=0;j<4;j++)if(rnd(i*4+j)>.3)m.block(f,.3+i*.3+(j%2)*.12,.47+i*.3+(j%2)*.12,1.9+j*.34,2.08+j*.34,.09,.05)})
    m.loose(IVY,LEAVES,()=>{for(let i=0;i<cols.length;i++)for(const d of [.8,2.2,3.8]){const [x,z]=P(cols[i][0]+d+rnd(i+d),cols[i][1]),r=1.3+rnd(i*2+d)*.6,y=5.6+d*.9;k.cone(x,z,r*.7,r,y-1.4,y,7);k.cone(x,z,r,.2,y,y+.8,7)}})
  })
}

function garden(k,m,o,t,a,ground){
  const rnd=i=>{const q=Math.sin(i*91.7+1)*43758.5;return q-Math.floor(q)}
  k.using(story(['Garden','Garten'],['The garden was laid out in 2020, loosely after the Renaissance. It has a rose garden, a maze, a pergola and the plants that Ronsard names in his poems.','Der Garten wurde 2020 frei nach Vorbildern der Renaissance angelegt. Er hat einen Rosengarten, ein Labyrinth, eine Pergola und die Pflanzen, die Ronsard in seinen Gedichten nennt.']),()=>{
    const hedge=(x0,z0,x1,z1,h=1.3,w=.9)=>{const y=ground((x0+x1)/2,(z0+z1)/2);k.using({ink:'#456a34',kind:CLOTH},()=>k.solid([[Math.min(x0,x1)-w/2,Math.min(z0,z1)-w/2],[Math.max(x0,x1)+w/2,Math.min(z0,z1)-w/2],[Math.max(x0,x1)+w/2,Math.max(z0,z1)+w/2],[Math.min(x0,x1)-w/2,Math.max(z0,z1)+w/2]],y-.5,y+h))}
    // The maze: rings of hedge with changing gaps.
    for(let i=0;i<4;i++){const d=i*2.3,[x0,z0,x1,z1]=[-2+d,-102.5+d,26-d,-84.5-d],g=[.2,.75,.35,.6][i],G=1.1;const X=x0+(x1-x0)*g;if(i%2){hedge(x0,z0,x1,z0);hedge(x0,z1,X-G,z1);hedge(X+G,z1,x1,z1)}else{hedge(x0,z0,X-G,z0);hedge(X+G,z0,x1,z0);hedge(x0,z1,x1,z1)}hedge(x0,z0,x0,z1);hedge(x1,z0,x1,z1)}for(const x of [5,19])hedge(x,-100,x,-97.8);hedge(12,-95,17,-95)
    // Rose bushes in rows, and clipped cones.
    for(let i=0;i<8;i++)for(let j=0;j<9;j++){const x=4+i*3.7+rnd(i+j*8)*.8,z=-57+j*3.9+rnd(i*8+j)*.8;if(rnd(i*3+j*5)>.18){t.bush(x,z,.65+rnd(j+i)*.35,1+rnd(i*j)*.4,['#5b7d42','#6b8a4c','#507540'][(i+j)%3]);m.loose(['#c78f98','#d8c3bd','#b9707c'][(i*2+j)%3],PLAIN,()=>{for(let q=0;q<3;q++){const s=q*2.1+i;k.cone(x+Math.cos(s)*.5,z+Math.sin(s)*.5,.14,.05,ground(x,z)+.75,ground(x,z)+1.05,5)}})}}
    for(let i=0;i<6;i++)t.bush(5+i*4.6,-23.4,.6,2.1,'#3f6231')
    // Pergola.
    m.loose('#8a7a62',WOOD,()=>{for(let i=0;i<9;i++){const z=-58+i*4.2,y=ground(38,z);for(const x of [36.6,39.4])k.beam([x,y-.2,z],[x,y+2.4,z],.13);k.beam([36.3,y+2.45,z],[39.7,y+2.45,z],.1,.14);if(i)for(const x of [36.6,39.4])k.beam([x,y+2.4,z-4.2],[x,y+2.4,z],.1,.12)}})
  })
  k.using(story(['Wall along the lane','Mauer am Weg'],['A low wall of rubble stone parts the garden and the court from the lane.','Eine niedrige Mauer aus Bruchstein trennt Garten und Hof vom Weg.']),()=>{
    t.wall([[-3.6,-74],[-4,-52],[-4.4,-26],[-4.8,-1.6]],{h:1,w:.55});t.wall([[-4.9,1],[-5.4,21],[-8,42]],{h:1.4,w:.55});for(const z of [-1.8,1.2]){const y=ground(-4.8,z);k.using({ink:STONE,kind:ASHLAR},()=>k.box(frame(-4.8,z,0),.7,.7,y-1,y+2.2))}const y=ground(-4.8,0);m.loose(DOOR,WOOD,()=>k.box(frame(-4.8,-.3,0),.12,2.4,y-.2,y+1.9));k.using({ink:STONE,kind:PLAIN},()=>k.box(frame(-4.8,-.3,0),.8,3.8,y+2.2,y+2.4));o.hip([[-5.3,-2.3],[-5.3,1.7],[-4.3,1.7],[-4.3,-2.3]],[-4.8,-2.2],[-4.8,1.6],y+2.4,y+3.1,{over:.1,gables:[1,1]})})
}

export const castle=surveyed({
  id:'possonniere',name:['Manoir de la Possonnière','Herrenhaus La Possonnière'],place:['Couture-sur-Loir, France','Couture-sur-Loir, Frankreich'],spot:[0.692,47.7465],zero:72,survey:200,office:'fr',park:150,reach:230,woods:[50,.12],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>{const [u,v]=[.99705*x-.0767*z,.0767*x+.99705*z];return clearOf([...BARE,[[-6,-104],[42,-104],[42,-20],[-6,-20]]])(x,z)||within([[54,-5],[50,3],[44,11],[31,28],[29,42],[40,42],[47,26],[60,9],[60,-5]],u,v)},
  level:FOOT.slice(1).map((q,i)=>{const p=FOOT[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/l,nz=-(q[0]-p[0])/l,e=(r,d,s)=>P(r[0]+nx*d+(s*(q[0]-p[0]))/l,r[1]+nz*d+(s*(q[1]-p[1]))/l);return [[e(p,1.8,-.4),e(q,1.8,.4),e(q,-6.8,.6),e(p,-6.8,-.6)],p[2]]}),
  look:{loose:true,wall:['#ddd2ba',6],trim:'#e8dfcb',windows:{wide:.95,high:1.4,every:6,story:2.9},parts:[]},
  more,
  about:['The ground and the trees come from the laser survey of the French mapping agency, and so do the outlines and heights of the house, the barns and the walls before the rock. The fronts, the stair tower and the doors of the cave rooms are drawn by hand after photographs, to about half a metre. Carvings and inscriptions are simplified to plain shapes. Estimated are the north side of the large barn, the exact places of the single cave doors and the pattern of the maze and the rose beds. The inside is not shown.','Gelände und Bäume stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Haus, Scheunen und Mauern vor dem Fels. Die Fronten, der Treppenturm und die Türen der Felsräume sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Schnitzwerk und Inschriften sind zu einfachen Formen gekürzt. Geschätzt sind die Nordseite der großen Scheune, die genaue Lage der einzelnen Felstüren sowie das Muster von Labyrinth und Rosenbeeten. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The manor between its garden and the rooms in the rock.','Das Herrenhaus zwischen seinem Garten und den Räumen im Fels.']]],
  mini:{view:[[24,4,-2],200,28,115],foot:-3},home:[[24,8,-5],188,7,46],cover:[[19,6,-7],210,8,46],
  sights:[[['Court front','Hoffront'],[18,8.5,-6],188,5,40],[['Garden front','Gartenfront'],[20,5,-12],338,6,40],[['Stair tower','Treppenturm'],[17,12.5,-2],200,2,24],[['Rooms in the rock','Räume im Fels'],[43,4,10],268,10,32],[['Stair of the lost wing','Treppe des verschwundenen Flügels'],[35,4,24],278,8,18],[['Garden','Garten'],[17,0,-52],20,24,70],[['From above','Von oben'],[24,0,-16],215,42,150]],
  story:[['The poet Pierre de Ronsard was born in this house in September 1524.','Der Dichter Pierre de Ronsard kam im September 1524 in diesem Haus zur Welt.'],
    ['In the great hall stands a tall carved fireplace of the Renaissance. The upper floor tells of the life and work of the poet.','Im großen Saal steht ein hoher, reich gemeißelter Kamin der Renaissance. Das Obergeschoss erzählt von Leben und Werk des Dichters.'],
    ['The manor has been a listed monument since 1862.','Das Herrenhaus steht seit 1862 unter Denkmalschutz.']],
  sources:[['French ministry of culture: Château de la Possonnière (POP, PA00098428)','https://www.pop.culture.gouv.fr/notice/merimee/PA00098428'],['Routard: La Possonnière','https://www.routard.com/fr/guide/france/chateaux-de-la-loire/loir-et-cher/couture-sur-loir/la-possoniere'],['Loire Valley tourism: the birthplace of Ronsard','https://loirevalley-france.co.uk/cultural-sites/the-birthplace-of-ronsard']]
})
