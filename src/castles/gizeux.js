import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 70 m above the sea, near the level of the court.
// A: axes of the wings and stables, u to the back (east), v to the south; C: axes of the main block, turned by 2.5 degrees.
const A=turned(0,0,100),C=turned(0,0,97.5),{P,box}=A
const PLASTER='#d6cbb4',STONE='#ebe2cc',YARD='#ddd0b0',ROUGH='#b9ae97',SLATES='#565c65',LEAD='#8d949b',PANE='#f4f2ec',BRICKS='#b88c78',RED='#6f3439',BLIND='#d9b795',GRAVEL='#cbbf9f',YEW='#3a5429'
const WALL=9.7
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-50,-99],[18,-87],[16,-78],[10,-16],[26,-14],[26,20],[58,26],[42,88],[22,86],[30,42],[-30,34],[-26,-16],[-12,-22],[-2,-76],[-54,-86]],[[-72,-37],[-60,-37],[-60,-24],[-72,-24]]]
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
  function win(f,u,y,w,h,{kind='rect',rows=Math.max(2,Math.round(h/.5)),cols=4,deep=.26,tooth=.5,cross,mullion=true,shut,sill=true,lintel=.3,ink=STONE,pane=PANE}={}){
    if(shut)flat(f,u-w/2,u+w/2,y,y+h-(kind==='round'?w*.25:0),.07-deep,shut);else bars(f,u,y,w,h-(kind==='round'?w/2:kind==='segment'?w*.2:0),deep,rows,cols,pane)
    if(cross)loose(ink,PLAIN,()=>{if(mullion)block(f,u-.09,u+.09,y,y+h,-.02,-deep);for(const r of cross)block(f,u-w/2,u+w/2,y+h*r-.08,y+h*r+.08,-.02,-deep)})
    if(tooth)for(const s of [-1,1])teeth(f,u+s*w/2,s,y-.1,y+h+(kind==='rect'?lintel:0),{w:tooth,ink})
    loose(ink,PLAIN,()=>{if(kind==='rect'){if(lintel)block(f,u-w/2,u+w/2,y+h,y+h+lintel,.03)}else if(kind==='round')m.arch(f,u,y+h-w/2,y+h-w/2,w/2,.24,.05,8);else{const p=(a,b)=>spot(f,u+a,.0,y+h+b);k.beam(p(-w/2-.15,-.05),p(0,.18),.12,.3);k.beam(p(0,.18),p(w/2+.15,-.05),.12,.3)}if(sill)block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.12)})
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
  for(const r of [C.ring([[-20,3],[-1,3],[-1,22],[-20,22]]),[[-8,-84],[-8,-24],[-1,-24],[4,-84]],[[-48,-86],[2,-78],[2,-72],[-48,-80]],[[12,-76],[32,-74],[20,-14],[6,-16]]])pave(data,r)
  for(const r of [[[-48,-78],[-18,-73],[-9,-62],[-12,-34],[-22,-22],[-58,-26]],[[-52,30],[-30,31],[-30,60],[-50,55]],[[2,44],[30,42],[28,70],[-4,66]],[[-26,36],[-17,38],[-13,62],[-28,58]],[[-150,-52],[-74,-46],[-72,-30],[-148,-24]]])lawn(data,r)
  k.using({ink:PLASTER,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),a={...sides(A),...t.on(A)},c={...sides(C),...t.on(C)},all=[k,m,o,t,a,c]
  wings(...all);middle(...all);chapel(...all);farm(...all);stables(...all);k.using({loose:true},()=>yard(...all,ground))
})}

/** The two wings beside the court, with high hipped roofs. */
function wings(k,m,o,t,a){
  const {win,dormer,corners,belt}=t,S=[-20.5,-6.3,9.6,3.5],T=[-21.4,23.5,14.7,33.4],UP=6.5,LOW=1.5,H=2.7,W=1.55
  const finish=(f,own={})=>{corners(f,.3,WALL-.4,{w:.8,h:.5});belt(f,[[.2,.35,.08],[5.2,.24,.1],[WALL-.45,.2,.12],[WALL-.22,.24,.26]]);if(own.pipe)for(const u of own.pipe)t.flat(f,u-.06,u+.06,-.2,WALL-.5,.12,'#7b8084')}
  k.using(story(['North wing','Nordflügel'],['The du Bellay family, lords of Gizeux from 1330 to 1661, built the house around its court. It is known for its galleries with painted walls.','Die Familie du Bellay, Herren von Gizeux von 1330 bis 1661, baute das Haus um seinen Hof. Es ist für seine Galerien mit bemalten Wänden bekannt.']),()=>{
    const [u0,v0,u1,v1]=S,w=a.west(u0,v0,v1),s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),e=a.east(u1,v0,v1),op=[...win(w,w.long/2,UP,W,H),...win(w,w.long/2,LOW,W,H)]
    for(const u of [-16.7,-10.3,-5.6])op.push(...win(s,s.c(u),UP,u<-6?W:1.1,H),...win(s,s.c(u),LOW,u<-6?W:1.1,H))
    op.push(...win(n,n.c(-11),UP,W,2.2,{lintel:.2}),...win(n,n.c(1),6.4,1.2,1.8),...win(n,n.c(3.2),3.4,.9,1.4),...win(e,e.c(1.6),5.8,1.5,2.4),...win(e,e.c(1.6),1.8,1.3,2.2))
    k.solid(box(...S),-3,WALL,{openings:op});for(const f of [w,s,n])finish(f);corners(e,1,9,{w:.7})
    for(const u of [-16.7,-10.3])dormer(s,s.c(u),WALL+.2,{head:'tri',w:1.2,h:1.7});dormer(s,s.c(-5.6),WALL+.2,{w:.7,h:1.5,head:'flat',cols:2});for(const u of [-17,-11])dormer(n,n.c(u),WALL+.2,{w:1.2,h:1.7});dormer(w,w.long/2,WALL+.2,{w:1.3,h:1.9})
    a.along(u0,v0,u1,v1,WALL,17.1,{e0:3.6,mid:-1.4});m.gable(e,WALL,17.3,{thick:.5,mid:e.c(-1.4)});m.finial(...P(u0+3.6,-1.4).flatMap((q,i)=>i?[17,q]:[q]),2.4)
    a.flue(-7.4,-.2,1,1.8,13,19.6);a.flue(2.2,-3.2,1.7,1.1,12,19.4);a.flue(-14.4,-3.9,1,1.3,12,18.8);a.flue(9.2,-1.6,.8,1.6,14,18.6);for(const u of [-3,1])t.dormer(n,n.c(u),12.1,{w:.5,h:.6,side:.15,crest:.3,out:-2,deep:1.2,cols:2})
  })
  k.using(story(['South wing','Südflügel'],['The long front looks over the garden terrace. A blind window stands beside real ones to keep the order of the wall.','Die lange Front blickt über die Gartenterrasse. Ein blindes Fenster steht neben den echten, damit die Ordnung der Wand stimmt.']),()=>{
    const [u0,v0,u1,v1]=T,w=a.west(u0,v0,v1),s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),e=a.east(u1,v0,v1),op=[...win(w,w.long/2,UP,W,H),...win(w,w.long/2,LOW-.2,W,H+.1,{shut:'#e6e6e2'})]
    for(const [u,w1] of [[-12.6,1.7],[-3.6,1.5],[1.4,1.5],[4.6,1.5],[10.1,1.4]])op.push(...win(s,s.c(u),UP-.1,w1,2.8))
    op.push([s.at(s.c(-18.2)),UP-.1,'rect',1.1,2.8,.12,'stone'],...win(s,s.c(-18.4),1.4,1.1,2.4,{shut:'#ebe4d2'}),...win(s,s.c(-12.6),1.1,1.7,2.8,{shut:'#ece9e2'}),...win(s,s.c(-9.7),1.3,.55,2.5,{cols:2,tooth:.2}),...win(s,s.c(-3.6),1.3,1.4,2.4),...win(s,s.c(4.8),1.3,1.4,2.4),...win(s,s.c(10.2),1.2,1.4,2.4),...t.door(s,s.c(1.7),.5,1.8,3.2,{ink:'#eceae4'}));t.teeth(s,s.c(-18.75),-1,UP-.2,9.2);t.teeth(s,s.c(-17.65),1,UP-.2,9.2)
    for(const u of [-17.7,-11.5,-6.5])op.push(...win(n,n.c(u),UP,W,H),...win(n,n.c(u),LOW,W,H));op.push(...win(n,n.c(11.2),6.2,1.2,2),...win(n,n.c(11.2),2,1.2,2))
    k.solid(box(...T),-3,WALL,{openings:op});for(const f of [w,n])finish(f);finish(s,{pipe:[2.2,18.9,28.9]})
    ;[-12.6,-3.6,3,9.6].forEach((u,i)=>dormer(s,s.c(u),WALL+.2,{w:1.25,h:1.8,head:i%2?'arc':'tri'}));[-17.7,-11.5,-6.5].forEach((u,i)=>dormer(n,n.c(u),WALL+.2,{w:1.2,h:1.7,head:i%2?'arc':'tri'}));dormer(w,w.long/2,WALL+.2,{w:1.3,h:1.9})
    a.along(u0,v0,u1,v1,WALL,17.3,{e0:3.6,mid:28.6});m.gable(e,WALL,17.5,{thick:.5,mid:e.c(28.6)});const [x,z]=P(u0+3.6,28.6);m.finial(x,17.2,z,2.6)
    a.flue(-15.3,30,1.1,1.7,13,20.2);a.flue(-6.3,27.2,1.7,1,14,19.2);a.flue(-1,30.4,1,1.7,13,19.4);a.flue(6.6,30.6,1.1,1.9,13,19.2);a.flue(13.9,28.8,.9,1.6,14,18.8)
    k.using({ink:'#a89f8c',kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.cone(...P(1.8,33.4),3.4-i*.55,3.4-i*.55,-.8,-.4+i*.24,28)})
  })
}

/** Main block with its two stair towers in the corners of the court. */
function middle(k,m,o,t,a,c){
  const {win,dormer,belt,corners}=t,[u0,v0,u1,v1]=[-1,3,9.5,24.4],w=c.west(u0,v0,v1),e=c.east(u1,v0,v1),op=[],V=[7.9,13.3,18.2]
  k.using(story(['Main block','Hauptbau'],['It joins the two wings in the shape of a U, as was common for houses of the Loire in the Renaissance. The first floor held the large reception rooms, the ground floor kitchen, pantry and linen room.','Er verbindet die zwei Flügel zu einem U, wie bei Häusern der Loire in der Renaissance üblich. Im ersten Stock lagen die großen Empfangsräume, im Erdgeschoss Küche, Anrichte und Wäschekammer.']),()=>{
    for(const v of V)op.push(...win(w,w.c(v),6.3,1.5,2.6),...(v>12&&v<14?t.door(w,w.c(v),0,1.5,3.6,{ink:'#f1efe9'}):win(w,w.c(v),1.2,1.5,2.6)));t.bars(w,w.c(13.3),1.2,1.4,2.3,.2,4,4);loose_glass(k,m,w,13.3)
    for(const v of [6.2,11.6,17,22])op.push(...win(e,e.c(v),6.3,1.7,3),...win(e,e.c(v),1.6,1.6,3.1));k.solid(C.box(u0,v0,u1,v1),-2,WALL,{openings:op})
    belt(w,[[5.2,.24,.1],[WALL-.4,.2,.12],[WALL-.2,.22,.26]]);belt(e,[[WALL-.3,.3,.22]]);c.across(u0,v0-2,u1,v1+2,WALL,17,{mid:4.3});V.forEach((v,i)=>dormer(w,w.c(v),WALL+.2,{w:1.25,h:1.7,head:i%2?'arc':'tri'}));c.flue(5.4,10.6,1.2,1.6,14,19.2)
  })
  k.using(story(['Stair towers','Treppentürme'],['Two towers of unequal size stand in the inner corners of the court, with several sides and spiral stairs. A coat of arms crowns one of the doors.','Zwei ungleich große Türme mit mehreren Seiten und Wendeltreppen stehen in den inneren Ecken des Hofs. Über einer der Türen sitzt ein Wappen.']),()=>{
    for(const [u,v,r,b,lo,far] of [[-1.7,4,2.35,225,[1.3],180],[-1.3,22.3,2.75,315,[1.3],270]]){
      const [x,z]=C.P(u,v),ring=drum(x,z,r,[],8).map((_,i)=>{const q=(i*45+C.turn-90+22.5)/57.2958;return [x+Math.sin(q)*r,z-Math.cos(q)*r]}).reverse(),f=side(x,z,r*.924,C.bear(b),r*.76),g=side(x,z,r*.924,C.bear(far),r*.76),cc=f.long/2,E=11
      const holes=[...win(g,cc,6.2,.75,2.6,{cols:2,tooth:.3}),...win(f,cc,5.9,.75,2.8,{cols:2,tooth:.3}),...win(g,cc,9.4,.5,.7,{kind:'rect',cols:2,rows:2,tooth:0,sill:false}),...win(g,cc,2.6,.6,1.6,{cols:2,tooth:.25}),...t.door(f,cc,-.15,1.05,2.3,{ink:'#dcdad2',tooth:0})]
      k.using({ink:STONE,kind:ASHLAR},()=>k.solid(ring,-1.5,E,{openings:holes}));const bs=side(x,z,r*.924,C.bear(b),1.75);m.loose(STONE,PLAIN,()=>{for(const s of [.13,1.62])m.block(bs,s-.13,s+.13,-.2,2.75,.14);m.block(bs,-.05,1.8,2.7,3,.26);t.slab(bs,t.bow(.875,3,1.7,.95,8),.16,-.05);m.arch(bs,.875,3,3,.8,.18,.3,8);m.block(bs,.5,1.25,3.05,3.7,.24)})
      m.loose(STONE,PLAIN,()=>{for(const [y,h,q] of [[E-.3,.3,.14],[5.2,.22,.08]])k.cone(x,z,r*.96+q*.4,r+q,y,y+h,8)});k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,r+.3,r*.72,E-.02,E+1.5,8);k.cone(x,z,r*.72,.05,E+1.5,17.6,8,{under:false})});m.finial(x,17.4,z,3)
      const d=side(x,z,r*.8,C.bear(b),1.4);dormer(d,.7,E+.3,{w:.6,h:1,side:.28,deep:1.4,head:'arc',crest:.4,cols:2,rows:2})
    }
  })
}
/** Panes instead of wood in the door of the court. */
const loose_glass=(k,m,f,v)=>m.loose('#39424a',PLAIN,()=>{const u=f.c(v);for(const s of [-1,1])m.block(f,u+s*.36-.27,u+s*.36+.27,1.2,3.5,-.21,-.23)})

function chapel(k,m,o,t,a,c){
  const {win,belt,corners}=t
  k.using(story(['Chapel','Kapelle'],['Its shape points to the late 16th or early 17th century. The papers that named its date were lost in the French Revolution. A gallery leads into it straight from the house.','Ihre Form weist auf das späte 16. oder frühe 17. Jahrhundert. Die Papiere mit ihrem Datum gingen in der Französischen Revolution verloren. Eine Empore führt direkt vom Haus hinein.']),()=>{
    const [u0,v0,u1,v1]=[8.6,-13,21.4,-4.4],s=a.south(v1,u0,u1),e=a.east(u1,v0,v1),n=a.north(v0,u0,u1);k.solid(box(u0,v0,u1,v1),-.6,7.6,{openings:[...win(s,s.c(17.6),4.6,1.5,2.2,{kind:'segment',cols:4}),...t.door(s,s.c(14.4),1.5,.9,2,{ink:'#5a5148'}),[e.at(4.3),5.4,'pointed',1.5,2,.4,'pane'],[n.at(4),4.9,'rect',1,1.8,.3,'pane']]})
    m.gable(e,7.6,12.9,{thick:.6,copeWide:.3});m.gable(a.west(u0,v0,v1),7.6,12.9,{thick:.5});a.along(u0,v0,u1,v1,7.6,12.5);belt(s,[[7.3,.26,.2]]);corners(s,1.5,7,{w:.6});corners(e,3.6,7.2,{w:.6})
    m.loose(STONE,PLAIN,()=>{m.arch(e,4.3,6.6,6.6,.8,.2,.08,8);k.beam(o.spot(e,4.3,-.3,13),o.spot(e,4.3,-.3,14.2),.12)});const [x,z]=P(11.4,-8.7);m.loose(LEAD,PLAIN,()=>{k.cone(x,z,.7,.7,11.8,13.3,8);k.cone(x,z,.8,.1,13.3,14.1,8);k.beam([x,14,z],[x,15.4,z],.07);k.beam([x-.3,15,z],[x+.3,15,z],.07)})
    k.using({ink:STONE,kind:ASHLAR},()=>{const f=a.south(-.4,9.4,14),g=a.east(14,-5,-.4);k.solid(box(9.4,-5,14,-.4),0,7.4,{openings:[...win(f,2.2,5.1,.6,1.5,{cols:2,tooth:0}),...win(g,2.8,5.1,.6,1.5,{cols:2,tooth:0}),...win(f,1.6,2,.9,1.7,{tooth:0})]});belt(f,[[4.4,.2,.1],[7.1,.3,.2]]);belt(g,[[4.4,.2,.1],[7.1,.3,.2]])});a.along(9.4,-5,14,-.4,7.4,10.9,{e0:1.6,e1:2.2})
    k.solid(box(4.4,-12.6,8.8,-6),-1.5,6.4,{openings:win(a.north(-12.6,4.4,8.8),2.2,2.8,1,1.6)});a.along(4.4,-12.6,8.8,-6,6.4,12,{e0:2.1,e1:2.1})
  })
}

/** The low range behind, the barn beside the wood and its tall pavilion. */
function farm(k,m,o,t,a){
  const {win,belt,corners,door,dormer}=t
  k.using(story(['Garden range and farm','Gartentrakt und Meierhof'],['The range towards the garden was added in the 18th century. A long building beside the wood ends in a tall pavilion where the farmers lived.','Der Trakt am Garten kam im 18. Jahrhundert hinzu. Ein langes Gebäude am Wald endet in einem hohen Pavillon, in dem die Pächter wohnten.']),()=>{
    const [u0,v0,u1,v1]=[14.6,21.8,41.6,30],s=a.south(v1,u0,u1),n=a.north(v0,u0,u1),op=[],arcs=[];for(const u of [18,23.2,30.5])op.push(...win(s,s.c(u),5.6,1.4,2.6));for(const u of [18.4,21.6,27,33])op.push(...win(s,s.c(u),1.4,1.1,1.8));op.push(...door(s,s.c(24.6),.3,1.1,2.4));for(const u of [18,24,30,37])op.push(...win(n,n.c(u),5.6,1.4,2.4),...win(n,n.c(u),2.2,1.3,2.1))
    k.solid(box(u0,v0,u1,v1),-2,8.9,{openings:op});for(const f of [s,n])belt(f,[[4.7,.2,.08],[8.6,.3,.22]]);a.along(u0,v0,u1+4,v1,8.9,13.4);for(const u of [18,23.2,30.5])dormer(s,s.c(u),8.8,{w:.9,h:.5,side:.4,deep:1.2,head:'arc',crest:.6,cols:2,rows:2});for(const u of [18,24,29.6,37])dormer(n,n.c(u),8.8,{w:.9,h:.5,side:.4,deep:1.2,head:'arc',crest:.6,cols:2,rows:2})
    const B=[41.2,21.4,51.2,61.5],w=a.west(B[0],B[1],B[3]),q=[];for(const v of [33.4,39,45,51,57])q.push(...win(w,w.c(v),6,1.3,1.9,{shut:v>42&&v<54?'#cfc4ab':undefined}));for(const v of [33,41,54])q.push(...win(w,w.c(v),1.6,1.1,1.2,{cross:[.5],cols:2,rows:2}));q.push(...door(w,w.c(37),.2,1.6,2.6,{ink:'#7b6a58'}),...door(w,w.c(48),.2,2.6,3,{ink:'#7b6a58'}));k.solid(box(...B),-2,10,{openings:q});belt(w,[[5.2,.2,.08],[9.7,.3,.2]]);a.across(...B,10,14.4,{mid:46.2});m.gable(a.north(B[1],B[0],B[2]),10,14.5,{thick:.5})
    const p=[41.2,60.6,51.2,75.8],W=a.west(p[0],p[1],p[3]),S=a.south(p[3],p[0],p[2]),N=a.north(p[1],p[0],p[2]),r=[];for(const v of [64,70])for(const y of [5.2,9.6])r.push(...win(W,W.c(v),y,1.5,2.4));for(const u of [44,48.4])for(const y of [5.2,9.6])r.push(...win(S,S.c(u),y,1.4,2.3));r.push([W.at(W.c(73.4)),4.4,'round',.8,2.2,.15,'stone']);k.solid(box(...p),-2.5,14.4,{openings:r})
    for(const f of [W,S,N]){corners(f,0,14,{w:.8,h:.5});belt(f,[[8.6,.22,.1],[14.1,.3,.24]])}k.using({ink:'#4d5560',kind:PLAIN},()=>a.across(...p,14.4,22.3,{e0:4.6,e1:4.6,mid:46.2,ink:'#535b66',kind:PLAIN}));dormer(W,W.c(70),14.6,{w:1.4,h:2,crest:.9});a.flue(46.8,69.6,.9,1.6,20,23.6,{ink:'#a59b8b'});const [x,z]=P(46.2,65.2);m.finial(x,22.2,z,1.3)
  })
}

/** Stables in the shape of an L, under broken roofs. */
function stables(k,m,o,t,a){
  const {win,belt,corners,door,dormer,slab,bow}=t,E=4.9,X=-9.6,V0=-86.7,V1=-77.6,lower=(f,u,w,h,style)=>style==='red'?door(f,u,-.1,w,h,{kind:'segment',ink:RED,stone:YARD}):style==='blind'?win(f,u,.7,w,h-.7,{kind:'segment',shut:BLIND,sill:false,ink:YARD}):style==='half'?(m.loose(BLIND,PLAIN,()=>m.block(f,u-w/2,u+w/2,.7,h*.62,-.08,-.2)),win(f,u,.7,w,h-.7,{kind:'segment',sill:false,ink:YARD,pane:RED,rows:5})):win(f,u,.7,w,h-.7,{kind:'segment',sill:false,ink:YARD,pane:RED})
  const attic=(f,u,ink=RED)=>dormer(f,u,E+.05,{w:.85,h:1.35,side:.4,deep:1.7,head:'arc',crest:.4,shut:ink,kind:'rect',out:-.12})
  const piers=(f,us)=>m.loose(YARD,PLAIN,()=>{for(const u of us)m.block(f,u-.42,u+.42,-.6,E-.3,.05)})
  const broken=([u0,v0,u1,v1],top,ax)=>{const i=1.35,B=[u0+i,v0+i,u1-i,v1-i];a.skirt([u0-.25,v0-.25,u1+.25,v1+.25],E-.1,B,7.7);ax==='v'?a.across(...B,7.7,top,{e0:0,e1:0,over:.05}):a.along(...B,7.7,top,{e0:3.2,e1:0,over:.05})}
  k.using({...story(['Stables','Stallungen'],['Two long buildings in the shape of an L close a yard of their own in the north. A vaulted passage under a clock and an open lantern leads through to a second yard.','Zwei lange Gebäude in Form eines L schließen im Norden einen eigenen Hof. Ein gewölbter Durchgang unter einer Uhr und einer offenen Laterne führt in einen zweiten Hof.']),ink:YARD},()=>{
    const w=a.west(X,V1,-6.5),e=a.east(0,V0,-6.5),op=[],kinds=[[-75.2,'half'],[-72,'blind'],[-68.9,'red'],[-65.9,'blind'],[-63.2,'half'],[-61.1,'blind'],[-58.7,'dark'],[-56.3,'blind'],[-54,'half'],[-51.2,'blind'],[-48,'red'],[-35.2,'red'],[-32.6,'half'],[-29.3,'blind'],[-27,'win'],[-24.1,'blind'],[-21,'win'],[-18.4,'win'],[-14.9,'win']];op.push([w.at(w.c(-41.4)),-.2,'round',2.6,3.9,2.2,'dark'],...[-2.9,2.9].map(u=>[w.at(w.c(-41.4)+u),.8,'rect',.62,2.6,.3,'dark']))
    for(const [v,s] of kinds){op.push(...lower(w,w.c(v),s==='red'||s==='dark'?1.5:1.15,3.5,s==='dark'?'red':s));attic(w,w.c(v),v>-36?null:RED)}
    for(const v of [-74,-66,-58,-50,-32,-24,-16])op.push(...win(e,e.c(v),2,1.1,1.5,{kind:'segment',ink:YARD}))
    // Passage in the middle of the long building.
    k.solid(box(X,V1-.5,0,-6),-3,E,{openings:op});belt(w,[[-.5,.7,.08],[E-.5,.16,.08],[E-.2,.24,.2]],YARD);belt(e,[[E-.24,.24,.2]],YARD);broken([X,V1-.5,0,-6],9.4,'v');piers(w,[2,7.4,12.6,17.8,23,28.4,42,47,52,57,62])
    const c=-41.4,g=a.west(X-.45,c-4.7,c+4.7),L=g.long,hall=2.6;k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(X-.45,c-4.7,.35,c+4.7),-2,E+.4,{openings:[[g.at(L/2),-.2,'round',hall,3.9,2.2,'dark'],...[-2.9,2.9].flatMap(u=>win(g,L/2+u,.8,.62,2.6,{tooth:0,cols:2,rows:6,pane:RED})),[a.east(.35,c-4.7,c+4.7).at(4.7),-.1,'round',hall,3.9,.8,'dark']]})
      const arch=bow(L/2,E+.4,L-.2,2.7,18);slab(g,arch,.02,-1.6);m.loose(STONE,PLAIN,()=>{for(let i=0;i<18;i++)k.beam(o.spot(g,arch[i][0],.02,arch[i][1]),o.spot(g,arch[i+1][0],.02,arch[i+1][1]),.5,.3)})})
    m.arch(g,L/2,-.2,2.4,hall/2,.35,.12,12);belt(g,[[E,.4,.26],[-.4,.6,.1]]);m.loose('#3a4146',PLAIN,()=>slab(g,Array.from({length:18},(_,i)=>[L/2+Math.cos(i/18*6.2832)*.95,6.55+Math.sin(i/18*6.2832)*.75]),.06,0));m.loose(RED,PLAIN,()=>{for(const q of [-.45,0,.45])m.block(g,L/2+q-.03,L/2+q+.03,5.95,7.15,.09);for(const y of [6.25,6.85])m.block(g,L/2-.85,L/2+.85,y-.03,y+.03,.09);for(let i=0;i<18;i++){const p=j=>o.spot(g,L/2+Math.cos(j/18*6.2832)*1,.06,6.55+Math.sin(j/18*6.2832)*.8);k.beam(p(i),p(i+1),.14,.12)}})
    a.skirt([X-.4,c-4.9,.5,c+4.9],E+.3,[X+1.7,c-3.1,-1.7,c+3.1],9.9);a.along(X+1.7,c-3.1,-1.7,c+3.1,9.9,11.2,{e0:2.4,e1:2.4,over:.12})
    // Clock and lantern over it.
    {const f=a.west(X+.75,c-1.1,c+1.1),q=f.at;k.using({ink:SLATES,kind:SLATE},()=>k.solid([q(0),q(2.2),q(2.2,-2),q(0,-2)],7.6,9.6));o.bell(...q(1.1,-.9),[[1.35,9.55],[1,10.2],[.1,10.6]],{n:12});m.loose('#e9e4d4',PLAIN,()=>slab(f,Array.from({length:16},(_,i)=>[1.1+Math.cos(i/16*6.2832)*.68,8.75+Math.sin(i/16*6.2832)*.68]),.1,0));m.loose('#33383d',IRON,()=>{for(let i=0;i<16;i++){const p=j=>o.spot(f,1.1+Math.cos(j/16*6.2832)*.76,.08,8.75+Math.sin(j/16*6.2832)*.76);k.beam(p(i),p(i+1),.14,.1)}k.beam(o.spot(f,1.1,.13,8.75),o.spot(f,1.1,.13,9.25),.07,.04);k.beam(o.spot(f,1.1,.13,8.75),o.spot(f,1.45,.13,8.9),.07,.04)})}
    {const [x,z]=P(-4.8,c);m.loose(SLATES,PLAIN,()=>k.cone(x,z,1.05,.95,10.6,11.9,8));m.loose('#cfc7b4',PLAIN,()=>{k.cone(x,z,1.05,1.05,11.9,12.1,8);for(let i=0;i<8;i++){const q=(i+.5)/8*6.2832;k.cone(x+Math.sin(q)*.82,z-Math.cos(q)*.82,.13,.12,12.1,14.2,6)}k.cone(x,z,.95,1.12,14.1,14.4,16)});o.bell(x,z,[[1.12,14.4],[1,15],[.6,15.5],[.08,15.75]],{ink:LEAD,kind:PLAIN,n:16});m.finial(x,15.7,z,2)}
    for(const [v,h] of [[-34.4,11.6],[-28.6,11.4],[-13,11.2]])a.flue(-4.8,v,.8,1.5,8.6,h,{ink:'#d5cab4',kind:PLAIN})
    // North building with three gates under a wide arch.
    const s=a.south(V1,-64.6,X+.3),n=a.north(V0,-64.6,0),q=[];for(const u of [-61.5,-57.4])q.push(...door(s,s.c(u),-.1,1.5,3.2,{kind:'round',ink:'#8a5444',stone:YARD}));for(const u of [-51.5,-44.8,-26.9,-20.7])q.push(...lower(s,s.c(u),1.4,3.1,'half'));for(const u of [-48.3,-23.8])q.push(...lower(s,s.c(u),1.7,3.4,'red'));for(const u of [-16.6,-12.6])q.push(...door(s,s.c(u),-.1,2.9,3.9,{kind:'round',ink:RED,stone:YARD}))
    const nn=[];for(const u of [-58,-50,-42,-34,-26,-18])nn.push(...win(n,n.c(u),1.6,1.1,1.6,{kind:'segment',ink:YARD}));k.solid(box(-64.6,V0,X-1.2,V1),-8,E,{openings:[...q,...nn]});k.solid(box(X-1.3,V0,0,V1-.4),-4,5.2);m.loose('#7d8387',CLOTH,()=>k.lid(box(X-1.4,V0-.2,.2,V1-1),5.32));belt(s,[[-.4,.6,.08],[E-.24,.26,.2]],YARD);belt(n,[[E-.24,.26,.2]],YARD);broken([-64.6,V0,X-1.2,V1],9.5,'u');for(const u of [-51.5,-44.8,-26.9,-20.7])attic(s,s.c(u));piers(s,[.5,5.2,10,38,45.6,50.8])
    const G=a.south(V1+.6,-42.6,-29.2),M=G.long/2;k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(-42.6,V1-3,-29.2,V1+.6),-3,E+.2,{openings:[-4,0,4].flatMap((u,i)=>door(G,M+u,-.1,2.9,3.9,{kind:'round',ink:i?RED:'#8a5444',stone:STONE}))});const arch=bow(M,E+.2,13.2,3.1,20);slab(G,arch,.02,-2);m.loose(STONE,PLAIN,()=>{for(let i=0;i<20;i++)k.beam(o.spot(G,arch[i][0],.02,arch[i][1]),o.spot(G,arch[i+1][0],.02,arch[i+1][1]),.5,.32)})});belt(G,[[E-.1,.34,.24]])
    m.loose(RED,WOOD,()=>slab(G,Array.from({length:18},(_,i)=>[M+Math.cos(i/18*6.2832)*1.5,6.7+Math.sin(i/18*6.2832)*1]),.06,0));m.loose(YARD,PLAIN,()=>{for(let i=0;i<18;i++){const p=j=>o.spot(G,M+Math.cos(j/18*6.2832)*1.62,.08,6.7+Math.sin(j/18*6.2832)*1.12);k.beam(p(i),p(i+1),.22,.16)}})
    k.using({ink:SLATES,kind:SLATE},()=>{const arc=bow(M,E+.3,13,3,10);for(let i=0;i<10;i++){const p=(j,out)=>o.spot(G,arc[j][0],out,arc[j][1]+(out<-1?.05:0));o.up(p(i,-.4),p(i+1,-.4),p(i+1,-4),p(i,-4))}})
  })
  // The low house with cut corners beside the north wing.
  k.using({...story(['Corner pavilion','Eckpavillon'],['A low house with a broken roof joins the stables to the north wing.','Ein niedriges Haus mit gebrochenem Dach verbindet die Stallungen mit dem Nordflügel.']),ink:STONE,kind:ASHLAR},()=>{
    const [u0,v0,u1,v1]=[-19.8,-11.8,-9,-6.2],n=a.north(v0,u0+1.8,u1),w=a.west(u0,v0+1.8,v1),d=A.F(u0+1.8,v0,u0,v0+1.8),ring=A.ring([[u0+1.8,v0],[u1,v0],[u1,v1],[u0,v1],[u0,v0+1.8]]),y=.6;k.solid(ring,-4,5,{openings:[...win(n,n.c(-15.6),y,1.1,2.4,{kind:'segment',tooth:.3}),...win(n,n.c(-11.4),y,1.1,2.4,{kind:'segment',tooth:.3}),...win(w,1.9,y,1,2.4,{kind:'segment',tooth:.3}),[n.at(n.c(-15.4)),-1.7,'segment',.8,1.2,.2,'door']]})
    for(const f of [n,w,d])belt(f,[[4.75,.26,.22],[-.4,.2,.1]]);const i=1.2,lo=ring,hi=A.ring([[u0+2.3,v0+i],[u1,v0+i],[u1,v1],[u0+i,v1],[u0+i,v0+2.3]]);k.using({ink:SLATES,kind:SLATE},()=>{for(let j=0;j<5;j++){const e=(j+1)%5;if(j===2)continue;o.up([lo[j][0],4.95,lo[j][1]],[lo[e][0],4.95,lo[e][1]],[hi[e][0],7.4,hi[e][1]],[hi[j][0],7.4,hi[j][1]])}const [x,z]=P(-14.6,-6.4);hi.forEach((p,j)=>{const q=hi[(j+1)%5];if(j!==2)o.up([p[0],7.38,p[1]],[q[0],7.38,q[1]],[x,9.4,z])})})
    for(const u of [-15.8,-11.4])dormer(n,n.c(u),5,{w:.8,h:1.3,side:.3,deep:1.5,head:'arc',crest:.35,out:-.12,cols:2});dormer(w,1.9,5,{w:.8,h:1.3,side:.3,deep:1.5,head:'arc',crest:.35,out:-.12,cols:2})
  })
}

function yard(k,m,o,t,a,c,ground){
  const {loose,block}=m
  k.using(story(['Old tower','Alter Turm'],['The round tower of the 14th century, with a walk on brackets, is what remains of the earlier fortress.','Der Rundturm des 14. Jahrhunderts mit einem Umgang auf Kragsteinen ist von der älteren Festung geblieben.']),()=>{
    const [x,z]=P(-69.4,-19),r=3.7;k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(drum(x,z,r,[[100,1],[280,1]],30),-7,2.9,{openings:[[side(x,z,r,100,1).at(.5),-3.6,'round',.8,1.9,.3,'door'],[side(x,z,r,280,1).at(.5),.2,'rect',.5,.8,.4,'dark']]});k.solid(drum(x,z,r+.5,[],30),4,5.6);k.cone(x,z,r,r+.12,2.6,2.9,30)})
    loose(STONE,PLAIN,()=>{for(let i=0;i<30;i++){const f=side(x,z,r-.02,i*12,.5);block(f,.06,.44,2.9,4.02,.52,-.1,.12)}});loose('#3a352d',PLAIN,()=>k.cone(x,z,r+.03,r+.03,3.1,4,30));k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,r+.85,r*.8,5.5,7.4,30);k.cone(x,z,r*.8,.05,7.4,13.2,30,{under:false})});m.finial(x,13,z,1.4)
    const g=side(x,z,r-.2,300,1.3);t.dormer(g,.65,5.7,{w:.6,h:.9,side:.25,deep:1.4,head:'arc',crest:.35,cols:2,rows:2})
  })
  k.using(story(['Forecourt','Vorhof'],['Wide steps lead from the round lawn up to the court. White railings and vases stand on the terrace.','Breite Stufen führen vom runden Rasen hinauf zum Hof. Auf der Terrasse stehen weiße Gitter und Vasen.']),()=>{
    // Steps in the shape of a fan, terrace wall, white railing and vases.
    loose('#aaa190',PLAIN,()=>{for(let i=0;i<11;i++){const d=i*.42,e=3.1+i*.3;k.solid(C.ring([[-20.4,12-e],[-20.4,12+e],[-21.2-d,12+e-.9],[-21.8-d,12+e-2],[-21.8-d,12-e+2],[-21.2-d,12-e+.9]]),-2.6,-.3-i*.165)}});k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [p,q] of [[3.4,8.6],[15.4,22.8]])k.solid(C.box(-20.7,p,-20.1,q),-2.6,-.2)})
    loose('#5a6e3e',LEAVES,()=>{for(const [p,q] of [[-6,7.4],[16.8,31]])k.solid(C.box(-23.4,p,-21,q),-2.6,-.3+(p>0?.1:0))})
    loose('#f0eee8',IRON,()=>{for(const [p,q] of [[3.6,8.7],[15.3,22.6]]){const s=(v,y)=>{const [x,z]=C.P(-20.3,v);return [x,y,z]};for(const y of [0,.85])k.beam(s(p,y),s(q,y),.06);for(let v=p;v<=q;v+=.32)k.beam(s(v,-.2),s(v,.85),.04)}});loose('#e9e6dd',PLAIN,()=>{for(const v of [3.4,8.9,15.1,22.8]){const [x,z]=C.P(-20.3,v);k.cone(x,z,.22,.12,-.1,.35,8);k.cone(x,z,.14,.46,.35,.8,10);k.cone(x,z,.46,.54,.8,.95,10)}})
    // Gate piers with scrolls on both sides of the wings and at the avenue.
    const pier=(x,z,h,ball=1,turn=97.5)=>{const y=ground(x,z),g=frame(x,z,turn);k.using({ink:'#d3cab6',kind:ASHLAR},()=>k.box(g,.75,.75,y-.6,y+h));loose('#d3cab6',PLAIN,()=>{k.box(g,1.05,1.05,y+h,y+h+.25);k.box(g,1,1,y-.4,y+.5);if(ball){k.cone(x,z,.2,.42,y+h+.25,y+h+.7,8);k.cone(x,z,.42,.06,y+h+.7,y+h+1.25,8)}})},bars=(a_,b,h)=>loose('#e4e2da',IRON,()=>{const n=Math.round(Math.hypot(b[0]-a_[0],b[1]-a_[1])/.2);for(let i=0;i<=n;i++){const x=a_[0]+(b[0]-a_[0])*i/n,z=a_[1]+(b[1]-a_[1])*i/n,y=ground(x,z);k.beam([x,y+.1,z],[x,y+h,z],.035)}for(const y of [.3,h-.25])k.beam([a_[0],ground(...a_)+y,a_[1]],[b[0],ground(...b)+y,b[1]],.05)})
    for(const v of [[-22.4,-6.2],[-22.4,-8.6],[-24.2,31],[-24.2,33.2]].map(q=>C.P(...q)))pier(...v,2.4);const G=[[-77,-3.4],[-77,1.2]];for(const q of G)pier(...q,3.4,0);bars(...G,2.9);bars(C.P(-22.4,-6.5),C.P(-22.4,-8.3),2)
    t.wall([[-71,-20.5],[-72.5,-20],[-76.6,-4.4]],{h:.7});t.wall([[-77.4,2],[-79,18.6],[-59,22]],{h:.7});t.wall([[-59,22],[-28,27.6]],{h:1.1});t.wall([[-57.5,23],[-53.4,60]],{h:.9});t.wall([[-40,66],[-14,70.8]],{h:1.5});t.wall([[-8,72],[28,77]],{h:1.5});t.wall([[-48.6,-84],[-59.8,-38.5]],{h:1.1});t.wall([[20.5,-3.6],[44,-.4]],{h:2.2});for(const q of [[-13.6,70.9],[-8.4,71.9]])pier(...q,2.4)
    loose('#41582c',LEAVES,()=>{for(const [p,q] of [[[-76.2,-5],[-73.4,-17]],[[-77,3],[-78,17]]]){const n=5;for(let i=0;i<n;i++){const s=(i+.5)/n,x=p[0]+(q[0]-p[0])*s+1.4,z=p[1]+(q[1]-p[1])*s,y=ground(x,z);k.box(frame(x,z,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958),Math.hypot(q[0]-p[0],q[1]-p[1])/n+.1,1,y-.4,y+1.1)}}})
    for(let i=0;i<9;i++){const s=i/8;t.bush(-14.4+3*s,38+22*s,i%2?.75:1.05,i%2?1:2.5,i%2?'#5b7045':YEW);t.bush(3-6.6*s,43+18*s,i%2?.7:1,i%2?1:2.3,i%2?'#5b7045':YEW)}
    for(let i=0;i<7;i++)t.bush(-24-i*7.4,-15.4-(i>3?(i-3)*.8:0),.6,1,'#8f9148')
    // Kitchen garden behind the house.
    for(const [u,v,l,w,ink] of [[33,4.2,11.6,8,'#8a7154'],[33,16,11.6,9,'#8a7154']]){const y=Math.max(ground(...C.P(u-5,v-4)),ground(...C.P(u+5,v+4)))+.05;loose(ink,CLOTH,()=>k.lid(C.box(u-l/2,v-w/2,u+l/2,v+w/2),y));loose('#6e8a4a',LEAVES,()=>{for(let i=0;i<7;i++){k.solid(C.box(u-l/2+.6+i*1.6,v-w/2+.6,u-l/2+1.1+i*1.6,v+w/2-.6),y-.3,y+.35+(i%3)*.2)}})}
    {const [x,z]=C.P(32,5.4),y=ground(x,z);loose('#cfc6b2',PLAIN,()=>k.cone(x,z,1.3,1.3,y-.3,y+.55,16))}
  })
}

export const castle=surveyed({
  id:'gizeux',name:['Château de Gizeux','Schloss Gizeux'],place:['Gizeux, France','Gizeux, Frankreich'],spot:[0.2062,47.3908],zero:70,survey:200,office:'fr',park:150,reach:230,woods:[60,.15],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-26,-20],[8,-20],[8,6],[-26,24]]]),
  look:{loose:true,wall:['#ddd2ba',6],trim:'#e8dfcb',windows:{wide:.95,high:1.4,every:5,story:2.9},parts:[]},
  more,
  about:['The ground, trees and walls come from the laser survey of the French mapping agency, and so do the outlines and heights of the house, the chapel, the stables, the farm range and the old tower. Fronts, dormers, chimneys, stair towers and the gates of the stables are drawn by hand after photographs, to about half a metre. Estimated are the fronts towards the garden in the east, the backs of the stables and the farm, and the size of the two stair towers. The painted galleries and all other rooms are not shown.','Gelände, Bäume und Mauern stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Haus, Kapelle, Stallungen, Meierhof und altem Turm. Fronten, Gauben, Kamine, Treppentürme und die Tore der Stallungen sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Fronten zum Garten im Osten, die Rückseiten von Stallungen und Meierhof und die Größe der zwei Treppentürme. Die bemalten Galerien und alle anderen Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The house around its court with the stables, the chapel and the old tower.','Das Haus um seinen Hof mit Stallungen, Kapelle und altem Turm.']]],
  mini:{view:[[-8,4,-8],285,36,190],foot:-6},home:[[-14,4,4],284,16,112],cover:[[-10,6,8],282,11,74],
  sights:[[['Court','Hof'],[-6,7,13],278,8,46],[['South front','Südfront'],[-6,6,28],205,7,52],[['Stables','Stallungen'],[-12,4,-48],250,9,56],[['Three gates','Drei Tore'],[-30,3,-86],190,7,40],[['Old tower','Alter Turm'],[-65,2,-31],255,8,34],[['Chapel','Kapelle'],[14,6,-2],135,10,36],[['From above','Von oben'],[-8,0,-4],265,48,210]],
  story:[['A fortress stood here before the present house, and a round tower with a walk on brackets is left of it. The estate came to the du Bellay family in 1330. They built the house around three sides of its court and kept it until 1661.','Vor dem heutigen Haus stand hier eine Festung, von der ein Rundturm mit einem Umgang auf Kragsteinen geblieben ist. 1330 kam der Besitz an die Familie du Bellay. Sie baute das Haus um drei Seiten des Hofs und behielt es bis 1661.'],
    ['Around 1610 Italian artists painted the Gallery of Francis I with scenes from Ovid and bunches of flowers. In the Revolution villagers hid the pictures under clay; they were found again by chance late in the 19th century.','Um 1610 malten italienische Künstler die Galerie Franz I. mit Szenen nach Ovid und Blumensträußen aus. In der Revolution verbargen Dorfbewohner die Bilder unter Lehm, erst Ende des 19. Jahrhunderts fand man sie zufällig wieder.'],
    ['From 1680 to 1685 travelling painters covered the walls of a second gallery, about 400 square metres, with views of royal castles such as Chambord and Versailles. It was restored between 2013 and 2019.','Von 1680 bis 1685 bemalten wandernde Künstler die Wände einer zweiten Galerie, rund 400 Quadratmeter, mit Ansichten königlicher Schlösser wie Chambord und Versailles. Zwischen 2013 und 2019 wurde sie restauriert.']],
  sources:[['Château de Gizeux: Renaissance château','https://chateaudegizeux.com/en/?p=1616'],['Château de Gizeux: the du Bellay family','https://chateaudegizeux.com/en/?p=1582'],['French ministry of culture: Château de Gizeux (POP, PA00097766)','https://pop.culture.gouv.fr/notice/merimee/PA00097766']]
})
