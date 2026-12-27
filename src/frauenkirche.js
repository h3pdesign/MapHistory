import {ShapeUtils,Vector2} from 'three'
import {BLOCKS,LATTICE,back,box,disc,drum,loft,put,side,skirt} from './cityModel.js'

// George Bähr's Church of Our Lady in Dresden, 1726 to 1743. The plan follows the measured 3D model of the state survey (GeoSN,
// LoD2); heights and openings were read in photographs of 1880 and 2005 whose cameras were solved with that plan.
// Metres from the middle: a runs east to the choir, b to the right of it, heights count from the square.
const tau=Math.PI*2,SQ=Math.SQRT1_2
const move=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
const turned=(f,t)=>({...f,ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)})
const four=f=>[f,side(f),back(f),side(back(f))]
const range=(n,draw)=>Array.from({length:n},(_,i)=>draw(i))

/* Openings, as outlines in a wall: middle, half its width, foot, top. */
const arched=(a,w,y0,y1,rise=w,n=10)=>[[a-w,y0],[a+w,y0],...range(n+1,i=>{const t=i/n*Math.PI;return [a+w*Math.cos(t),y1-rise+rise*Math.sin(t)]})]
const square=(a,w,y0,y1)=>[[a-w,y0],[a+w,y0],[a+w,y1],[a-w,y1]]
const oval=(a,y,w,h,n=18)=>range(n,i=>[a+w*Math.cos(i/n*tau),y+h*Math.sin(i/n*tau)])
// A flat piece of wall with holes. at(a,y,deep) places a point of it, so that the same wall can also be bent. Blocks are 1.5 metres long.
function face(m,at,outline,holes,ink){
  const v=r=>r.map(([a,y])=>new Vector2(a,y)),all=[outline,...holes].flat()
  for(const tri of ShapeUtils.triangulateShape(v(outline),holes.map(v))){
    let [p,q,r]=tri.map(i=>all[i]);if((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0)[q,r]=[r,q]
    const uv=([a,y])=>[a/1.5+90,y/.62+30]
    m.tri(at(...p,0),at(...q,0),at(...r,0),ink,BLOCKS+.1,uv(p),uv(q),uv(r))
  }
}
// The sides of an opening, running inwards from one depth to another.
const reveal=(m,at,r,from,to,ink)=>r.forEach((p,i)=>{const q=r[(i+1)%r.length];m.quad(at(...p,from),at(...q,from),at(...q,to),at(...p,to),ink)})
const pane=[.66,.68,.66]
// Window panes with their bars. The pattern draws an arch whose edge hides behind the stone.
const glass=(m,at,a,w,y0,y1,deep)=>{const u=w/.31,h=(y1-y0)*1.03/.86;m.quad(at(a-u/2,y0,deep),at(a+u/2,y0,deep),at(a+u/2,y0+h,deep),at(a-u/2,y0+h,deep),pane,LATTICE)}
const flat=(f,b)=>(a,y,deep)=>put(f,a,b-deep,y)
// The long windows: a shallow niche with a round head, in it a lower and an upper window.
function tall(m,at,a,w,y,ink,niche=w+.85){
  const hole=arched(a,niche,y+6.75,y+20.4),low=square(a,w,y+7.85,y+12.65),high=arched(a,w,y+13.55,y+19.35)
  reveal(m,at,hole,0,.38,ink);const inner=(p,q,d)=>at(p,q,d+.38)
  face(m,inner,hole,[low,high],ink)
  for(const r of [low,high])reveal(m,inner,r,0,.45,ink)
  glass(m,inner,a,w,y+7.85,y+12.65+1.1,.4);glass(m,inner,a,w,y+13.55,y+19.35,.4)
  return hole
}
// Lower windows with a flat arch and iron bars, doors, and round windows in the frieze.
const lower=(m,at,a,w,y0,y1,ink)=>{const r=arched(a,w,y0,y1,.42,6);reveal(m,at,r,0,.5,ink);glass(m,at,a,w,y0,y1+w*1.1,.45);return r}
function eye(m,at,a,y,w,h,ink){
  const r=oval(a,y,w,h),wide=oval(a,y,w+.32,h+.32);reveal(m,at,r,0,.4,ink);glass(m,at,a,w*1.05,y-h,y+h+.4,.36)
  const p=m.posts||m;r.forEach((_,i)=>{const j=(i+1)%r.length,out=-.16;p.quad(at(...wide[i],out),at(...wide[j],out),at(...r[j],out),at(...r[i],out),ink);p.quad(at(...wide[i],0),at(...wide[j],0),at(...wide[j],out),at(...wide[i],out),ink)})
  return r
}
function door(m,at,a,w,y0,y1,ink){
  const r=arched(a,w,y0,y1,.4,6);reveal(m,at,r,0,.7,ink)
  const q=(b,y,d=.6)=>at(b,y,d);m.quad(q(a-w,y0),q(a+w,y0),q(a+w,y0+3),q(a-w,y0+3),'wood');m.quad(q(a-w,y0+3),q(a+w,y0+3),q(a+w,y1),q(a-w,y1),'shade');const p=m.posts||m
  p.quad(q(a-w,y0+3,.5),q(a+w,y0+3,.5),q(a+w,y0+3.2,.5),q(a-w,y0+3.2,.5),ink);p.quad(q(a-.04,y0,.58),q(a+.04,y0,.58),q(a+.04,y0+3,.58),q(a-.04,y0+3,.58),'shade')
  return r
}

/* Mouldings: a profile [out, height] pulled along a line [a, lift]; the line may rise and fall as the cornices of this church do. */
function pull(m,at,line,profile,ink,top='slate'){
  for(let i=1;i<line.length;i++)for(let k=1;k<profile.length;k++){
    const [a0,r0]=line[i-1],[a1,r1]=line[i],[o0,h0]=profile[k-1],[o1,h1,own]=profile[k],p=(a,r,o,h)=>at(a,h+r,-o)
    m.quad(p(a0,r0,o0,h0),p(a1,r1,o0,h0),p(a1,r1,o1,h1),p(a0,r0,o1,h1),own?top:ink)
  }
  // Closed ends.
  for(const [i,s] of [[0,1],[line.length-1,-1]]){const [a,r]=line[i],v=profile.map(([o,h])=>at(a,h+r,-o));for(let k=1;k<v.length-1;k++)s>0?m.tri(v[0],v[k],v[k+1],ink):m.tri(v[0],v[k+1],v[k],ink)}
}
const line=(a0,a1)=>[[a0,0],[a1,0]]
const STRING=[[0,5.55],[.14,5.6],[.14,5.78],[.42,5.95],[.42,6.15],[0,6.75,1]]
const ARCHITRAVE=[[0,21.15],[.12,21.2],[.12,21.55],[.3,21.75],[.3,21.9],[0,21.95]]
const CORNICE=[[0,23.75],[.15,23.8],[.3,24.1],[.85,24.3],[.85,24.6],[1.1,24.85],[1.1,24.95],[-.4,25.5,1]]
const CORNICE_HIGH=CORNICE.at(-1)[1]
// A pilaster with pedestal, base and capital. The leaves of the capital stand out in rows, with volutes at the corners.
function pilaster(m,at,a,w,y,ink){
  const p=m.posts||m,slab=(q,a0,a1,out,y0,y1,from=0,rows=0)=>{const c=(u,v,d)=>at(u,v,-d);q.quad(c(a0,y0,out),c(a1,y0,out),c(a1,y1,out),c(a0,y1,out),ink,rows?BLOCKS:0,1,rows||1);q.quad(c(a1,y0,out),c(a1,y0,from),c(a1,y1,from),c(a1,y1,out),ink);q.quad(c(a0,y0,from),c(a0,y0,out),c(a0,y1,out),c(a0,y1,from),ink);q.quad(c(a0,y1,out),c(a1,y1,out),c(a1,y1,from),c(a0,y1,from),ink);q.quad(c(a0,y0,from),c(a1,y0,from),c(a1,y0,out),c(a0,y0,out),ink)}
  slab(m,a-w-.12,a+w+.12,.42,y+6.4,y+8.05);slab(p,a-w-.2,a+w+.2,.5,y+8.05,y+8.3);slab(p,a-w-.1,a+w+.1,.38,y+8.3,y+8.65,.2)
  slab(m,a-w,a+w,.28,y+8.3,y+21.15,0,20);slab(p,a-w-.05,a+w+.05,.36,y+19.35,y+19.5,.2);slab(p,a-w-.22,a+w+.22,.52,y+20.95,y+21.15,.2)
  const leaf=(u,v,half,high,out)=>{const c=(b,h,d)=>at(b,h,-d);p.quad(c(u-half,v,.28),c(u+half,v,.28),c(u+half*.9,v+high*.75,.36),c(u-half*.9,v+high*.75,.36),ink);p.quad(c(u-half*.9,v+high*.75,.36),c(u+half*.9,v+high*.75,.36),c(u+half*.45,v+high,out),c(u-half*.45,v+high,out),ink);p.tri(c(u-half*.45,v+high,out),c(u+half*.45,v+high,out),c(u,v+high*.8,out+.03),ink)}
  for(const s of [-.66,0,.66])leaf(a+s*w,y+19.5,w*.31,.62,.56);for(const s of [-.36,.36])leaf(a+s*w,y+19.95,w*.31,.6,.6)
  for(const s of [-1,1])for(const [r,q] of [[.27,0],[.14,.06]]){const c=range(8,i=>[a+s*(w-.06)+r*Math.cos(i/8*tau),y+20.68+r*Math.sin(i/8*tau)]);c.forEach((_,i)=>{const j=(i+1)%8;p.tri(at(a+s*(w-.06),y+20.68,-.62-q),at(...c[i],-.56-q),at(...c[j],-.56-q),ink);if(!q)p.quad(at(...c[i],-.2),at(...c[j],-.2),at(...c[j],-.56),at(...c[i],-.56),ink)})}
}
// A vase, a ball on its foot, balusters: turned bodies [radius, height].
const turn=(m,x,z,y,rows,ink,n=8,bays=0)=>{for(let i=1;i<rows.length;i++)drum(m,x,z,rows[i-1][0],rows[i][0],y+rows[i-1][1],y+rows[i][1],ink,n,bays?BLOCKS:0,bays||n,rows[i][1]/.75,rows[i-1][1]/.75)}
const urn=(m,f,a,b,y,h,ink)=>{const [x,,z]=put(f,a,b,0);turn(m,x,z,y,[[.2,0],[.2,.1],[.08,.18],[.3,.38],[.33,.5],[.16,.58],[.1,.66],[.2,.76],[.14,.9],[0,1]].map(([r,v])=>[r*h*.75,v*h]),ink,7)}
const ball=(m,f,a,b,y,h,ink)=>{const [x,,z]=put(f,a,b,0);turn(m,x,z,y,[[.26,0],[.2,.2],[.13,.35],[.3,.55],[.27,.8],[0,1]].map(([r,v])=>[r*h,v*h]),ink,7)}
// Balusters between two rails, b to b+deep.
function balusters(m,f,a0,a1,b,y,h,ink,deep=.42,gap=.52){
  const p=m.posts||m,n=Math.max(1,Math.round((a1-a0)/gap));box(m,f,a0,a1,b-deep,b,y,y+h*.18,ink);box(m,f,a0,a1,b-deep-.05,b+.05,y+h*.84,y+h,ink)
  for(let i=0;i<n;i++){const [x,,z]=put(f,a0+(a1-a0)*(i+.5)/n,b-deep/2,0);turn(p,x,z,y,[[.1,.18],[.17,.38],[.08,.68],[.13,.84]].map(([r,v])=>[r,v*h]),ink,5)}
}
// A house on a roof or dome: window in front, hood above it as an arch or a gable, body running back.
function dormer(m,f,b,back_,{w,open,y0,spring,top,out=.35,arch=true,glazed=true},ink,hood=ink){
  const at=flat(f,b),n=8,rise=top-spring,head=arch?range(n+1,i=>{const t=i/n*Math.PI;return [w*Math.cos(t),spring+rise*Math.sin(t)]}):[[w,spring],[0,top],[-w,spring]]
  const hole=arched(0,open,y0+.12,arch?top-(w-open)*.9:spring+.05,open,8)
  face(m,at,[[-w,y0],[w,y0],...head],[hole],ink);reveal(m,at,hole,0,.4,ink)
  if(glazed)glass(m,at,0,open,y0+.12,hole[2+4][1],.34)
  else {const q=[-open,open];m.quad(at(q[0],y0,.3),at(q[1],y0,.3),at(q[1],top,.3),at(q[0],top,.3),'wood');for(let v=y0+.25;v<top-.3;v+=.24)(m.posts||m).quad(at(q[0],v,.26),at(q[1],v,.26),at(q[1],v+.12,.16),at(q[0],v+.12,.16),'timber')}
  const deep=b-back_;m.quad(at(w,y0,0),at(w,y0,deep),at(w,spring,deep),at(w,spring,0),ink);m.quad(at(-w,y0,deep),at(-w,y0,0),at(-w,spring,0),at(-w,spring,deep),ink);m.quad(at(-w,y0,deep),at(w,y0,deep),at(w,y0,0),at(-w,y0,0),ink)
  // The hood stands out over the front and follows its line.
  const wide=(w+out)/w,edge=[[w+out,spring-.08],...head.map(([a,y])=>[a*wide,y+.28]),[-w-out,spring-.08]].filter((p,i,l)=>i===0||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>.02),under=edge.map(([a,y])=>[a,y-.24])
  for(let i=1;i<edge.length;i++){const p=edge[i-1],q=edge[i],u=under[i-1],v=under[i];m.quad(at(...p,-out),at(...p,deep),at(...q,deep),at(...q,-out),hood);m.quad(at(...u,-out),at(...p,-out),at(...q,-out),at(...v,-out),ink);m.quad(at(...u,deep),at(...u,-out),at(...v,-out),at(...v,deep),ink)}
}
// An outline of eight sides, square with cut corners, turned with f.
const eight=(f,half,cut)=>[[half,-cut],[half,cut],[cut,half],[-cut,half],[-half,cut],[-half,-cut],[-cut,-half],[cut,-half]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]}).reverse()
const stack=(m,f,rows,kind)=>{for(let i=1;i<rows.length;i++)loft(m,([h,c])=>eight(f,h,c),[[[rows[i-1][0],rows[i-1][1]],rows[i-1][2]],[[rows[i][0],rows[i][1]],rows[i][2],rows[i][3],kind,1.1,Math.max(1,(rows[i][2]-rows[i-1][2])/.6)]])}

const FRONT=20,WALL=18.4,PAVILION=6.9,DIAGONAL=25.5,HALF=4.6,REACH=11.95
export function frauenkirche(m,f,y,h,ink){
  const p=m.posts||m,lift=rows=>rows.map(([o,v,own])=>[o,v+y,own]),string=lift(STRING),architrave=lift(ARCHITRAVE),corn=lift(CORNICE),lead='slate'
  const wall=(at,a0,a1,holes,top=23.8)=>{face(m,at,[[a0,y],[a1,y],[a1,y+top],[a0,y+top]],holes,ink);m.quad(at(a0,y-skirt,0),at(a1,y-skirt,0),at(a1,y,0),at(a0,y,0),ink,BLOCKS,(a1-a0)/1.5,skirt/.62)}
  const socle=(at,holes,a0,a1)=>{
    // The ground floor stands out a little below the first moulding.
    const cuts=holes.sort((q,r)=>q[0]-r[0]);let from=a0;for(const [l,r] of [...cuts,[a1,a1]]){if(l>from)pull(m,at,line(from,l),lift([[0,-.6],[.42,-.6],[.42,.95],[.3,1.05],[0,1.05]]),ink,ink);from=r}
  }
  four(f).forEach((g,i)=>{
    const choir=i===3,at=flat(g,WALL),mid=flat(g,FRONT)
    // The walls beside the middle, a little further back.
    for(const s of [-1,1]){
      const c=s*9.4,a0=s<0?-REACH:choir?6.4:PAVILION,a1=s<0?(choir?-6.4:-PAVILION):REACH
      wall(at,a0,a1,[lower(m,at,c,1.3,y+2.8,y+4.6,ink),tall(m,at,c,1.28,y,ink,2.1),(()=>{const r=square(c,1.3,y+22.15,y+23.6);reveal(m,at,r,0,.4,ink);glass(m,at,c,1.3,y+22.15,y+25,.35);return r})()])
      pull(m,at,line(a0,a1),string,ink,lead);pull(m,at,line(a0,a1),architrave,ink);pull(m,at,line(a0,a1),corn,ink,lead);socle(at,[],a0,a1)
      // The balustrade above and the attic behind it.
      box(m,g,a0,a1,WALL-1.2,WALL+.1,y+25.2,y+26.35,ink);balusters(m,g,a0+.2,a1-.2,WALL,y+26.35,1.25,ink)
    }
    if(choir)return
    // The middle with four pilasters, a door with a curved lintel and a broken gable around an oval window.
    wall(mid,-PAVILION,PAVILION,[door(m,mid,0,1.05,y+.35,y+4.45,ink),tall(m,mid,0,1.28,y,ink,2),eye(m,mid,0,y+23.9,1.35,1.95,ink)],26)
    for(const s of [-1,1]){const e=flat(turned(move(g,s*PAVILION,FRONT),-s*Math.PI/2),0),q=s>0?[0,1.6]:[-1.6,0];face(m,e,[[q[0],y-skirt],[q[1],y-skirt],[q[1],y+25],[q[0],y+25]],[],ink);for(const w of [string,architrave,corn])pull(m,e,line(...q),w,ink,lead)}
    for(const a of [-5.75,-3.65,3.65,5.75])pilaster(m,mid,a,.86,y,ink)
    const bow=[[-2.6,0],...range(9,k=>{const t=k/8;return [-2+4*t,.75*Math.sin(t*Math.PI)**.8]}),[2.6,0]];pull(m,mid,[[-PAVILION,0],...bow,[PAVILION,0]],string,ink,lead)
    socle(mid,[[-1.6,1.6]],-PAVILION,PAVILION);pull(m,mid,line(-PAVILION,PAVILION),architrave,ink)
    for(const s of [-1,1])pull(m,mid,s<0?line(-PAVILION-.2,-2.7):line(2.7,PAVILION+.2),corn,ink,lead)
    const rake=[[-PAVILION-.6,0],[0,3.5],[PAVILION+.6,0]]
    face(m,mid,[[-PAVILION,y+25],[PAVILION,y+25],[0,y+27.8]],[],ink)
    pull(m,mid,rake,lift([[0,24.1],[.55,24.15],[.55,24.45],[1.05,24.65],[1.05,24.95],[-3.2,24.95,1]]),ink,lead)
    // Keystone and the vase on the gable.
    box(m,g,-.5,.5,FRONT,FRONT+.75,y+25.9,y+27.5,ink);urn(m,g,0,FRONT+.35,y+28.35,2.4,ink)
    // Steps to the door.
    for(let k=0;k<4;k++)box(p,g,-2.2-k*.35,2.2+k*.35,FRONT,FRONT+1.3+k*.4,y-skirt,y+.35-k*.13,ink);for(const s of [-1,1]){box(p,g,s*3.2-.45,s*3.2+.45,FRONT,FRONT+2.2,y-skirt,y+.75,ink);ball(p,g,s*3.2,FRONT+1.7,y+.75,1,ink)}
  })
  // The four corners with their stairs, turned by half a right angle, and the towers on them.
  for(let i=0;i<4;i++){
    const g=turned(f,(i+.5)/4*tau),at=flat(g,DIAGONAL)
    wall(at,-HALF,HALF,[door(m,at,0,1,y+.35,y+4.55,ink),tall(m,at,0,1.28,y,ink,2.05),eye(m,at,0,y+23.65,1.45,1.5,ink)],26)
    for(const a of [-3.45,3.45])pilaster(m,at,a,.95,y,ink)
    for(const s of [-1,1]){
      const e=flat(turned(move(g,s*HALF,DIAGONAL),-s*Math.PI/2),0),q=s>0?[0,4.6]:[-4.6,0],c=s*.95
      face(m,e,[[q[0],y-skirt],[q[1],y-skirt],[q[1],y+26],[q[0],y+26]],[],ink);pilaster(m,e,c,.8,y,ink);for(const w of [string,architrave,corn])pull(m,e,line(...q),w,ink,lead)
    }
    socle(at,[[-1.5,1.5]],-HALF,HALF);pull(m,at,line(-HALF,HALF),string,ink,lead);pull(m,at,line(-HALF,HALF),architrave,ink)
    // The great moulding swings up over the round window.
    const bow=[[-HALF-.2,0],[-3.7,0],...range(13,k=>{const t=k/12;return [-3.3+6.6*t,2.15*Math.sin(t*Math.PI)**.72]}),[3.7,0],[HALF+.2,0]]
    face(m,at,[[-HALF,y+25.9],[HALF,y+25.9],[2.4,y+26.4],[0,y+26.7],[-2.4,y+26.4]],[],ink);pull(m,at,bow,corn,ink,lead)
    for(let k=0;k<4;k++)box(p,g,-2-k*.35,2+k*.35,DIAGONAL,DIAGONAL+1.2+k*.4,y-skirt,y+.35-k*.13,ink);for(const s of [-1,1]){box(p,g,s*2.9-.45,s*2.9+.45,DIAGONAL,DIAGONAL+2,y-skirt,y+.75,ink);ball(p,g,s*2.9,DIAGONAL+1.5,y+.75,1,ink)}
    tower(m,move(g,0,20.55),y,ink,lead,i)
  }
  // The choir: half a round house with three windows between pilasters.
  {
    const g=move(f,21.4,0),R=7.7,bent=(a,v,deep)=>{const t=-a/R,r=R-deep,s=Math.sin(t),c=Math.cos(t);return put(g,r*c,r*s,v)},end=R*108*Math.PI/180
    const parts=[[-end,-85],[-85,-55],[-55,-28],[-28,-12],[-12,12],[12,28],[28,55],[55,85],[85,end]]
    const deg=d=>d*Math.PI/180*R,wins=[-80,0,80].map(deg)
    // Bent walls are drawn in narrow strips, the windows in strips of their own.
    const strips=[];let from=-end;for(const c of wins){strips.push([from,c-2.15],[c-2.15,c+2.15,c]);from=c+2.15}strips.push([from,end])
    for(const [a0,a1,c] of strips){
      if(c===undefined){const n=Math.max(1,Math.ceil((a1-a0)/1.4));for(let k=0;k<n;k++){const l=a0+(a1-a0)*k/n,r=a0+(a1-a0)*(k+1)/n;face(m,bent,[[l,y-skirt],[r,y-skirt],[r,y+23.8],[l,y+23.8]],[],ink)}continue}
      const t=c/R,w=move(turned(g,t-Math.PI/2),0,R*Math.cos(2.15/R)),at=flat(w,0);wall(at,-2.15*.99,2.15*.99,[lower(m,at,0,1.3,y+2.2,y+4.5,ink),tall(m,at,0,1.28,y,ink,1.95)])
    }
    for(const d of [-117,-103,-58,-37,-22,22,37,58,103,117].filter(d=>Math.abs(d)<104))pilaster(m,bent,deg(d),.72,y,ink)
    const round=range(41,k=>[-end+2*end*k/40,0]);for(const w of [string,architrave,corn])pull(m,bent,round,w,ink,lead);pull(m,bent,round,lift([[0,-.6],[.42,-.6],[.42,.95],[0,1.05]]),ink,ink)
    const [x,z]=[g.x,g.z],roof=[[7.5,25.3],[7.4,26.3],[6.95,26.6],[6.2,28.2],[4.9,29.6],[3.6,30.7],[2.5,31.9],[1.6,33.4],[1,35.2],[.62,37],[.5,37.6]];turn(m,x,z,y,roof,ink,28,26);turn(p,x,z,y,[[.42,37.6],[.55,37.8],[.22,38],[.45,38.4],[.4,38.7],[.18,38.9],[.38,39.4],[.28,39.8],[0,40.1]],ink,8)
    dormer(m,turned(f,-Math.PI/2),21.4+7.05,24,{w:1.3,open:.88,y0:y+26.6,spring:y+29,top:y+30.3},ink,lead);ball(p,g,7.1,0,y+30.5,1.1,ink)
    // The ridge between choir and dome, with a window on each side.
    const ridge=(q,b,v)=>put(f,q,b,y+v);for(const s of [-1,1]){const v=(...c)=>s>0?m.quad(...c,ink,BLOCKS,8,6):m.quad(...c.reverse(),ink,BLOCKS,8,6);const rows=[[6.6,26.4],[4.6,29],[3.3,32.4],[2.8,35.9],[0,38]];for(let k=1;k<rows.length;k++){const [b0,h0]=rows[k-1],[b1,h1]=rows[k];v(ridge(10,s*b0,h0),ridge(21.4,s*b0*.98,h0),ridge(21.4,s*b1*.9,h1),ridge(10,s*b1,h1))}}
    for(const s of [-1,1]){const w=s>0?f:back(f);dormer(m,move(w,s*18.2,0),5.4,2,{w:1.2,open:.6,y0:y+31,spring:y+32.6,top:y+33,arch:false},ink)}
  }
  // The stone roof swings from the square up to the drum.
  const skin=([t,r])=>range(56,i=>{const a=-i/56*tau,s=Math.min(1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),1.26),k=r*(1+(s-1)*t),[x,,z]=put(f,k*Math.cos(a),k*Math.sin(a),0);return [x,z]})
  const first=m.count
  loft(m,skin,[[[1,18.3],y+26.3],...[[1,17.6,26.9],[.92,16.7,28.4],[.74,15.8,30.2],[.5,14.9,32],[.25,14.25,33.8],[.08,13.85,35.8],[0,13.65,37.6]].map(([t,r,v])=>[[t,r],y+v,ink,BLOCKS,1.7,2.4])])
  // Even light over the curve: the normals of each corner lean with their neighbours.
  smooth(m,first)
  four(f).forEach((g,i)=>{if(i===3)return;dormer(m,g,16.2,12.6,{w:1.75,open:1.22,y0:y+30,spring:y+34.75,top:y+35.75,out:.45,arch:false},ink);urn(p,g,0,16,y+36,2.4,ink)})
  const [X,Z]=[f.x,f.z],at0=m.count
  turn(m,X,Z,y,[[13.65,37.6],[13.8,37.7],[13.8,38.15],[13.95,38.3],[14.35,38.75],[14.35,39.2]],ink,64);turn(m,X,Z,y,[[14.35,39.2],[13.35,39.85]],lead,64);turn(m,X,Z,y,[[13.35,39.85],[13.15,40.2],[13.1,43.4],[13.25,43.5],[13.25,43.8],[13.02,43.95]],ink,64,52)
  for(let k=0;k<96;k++){const g=turned(f,k/96*tau);box(p,g,-.16,.16,13.6,13.79,y+37.2,y+37.75,ink,null)}
  // Long slots in the band below the dome.
  for(let s=0;s<8;s++)for(let k=0;k<8;k++){const g=turned(f,(s+(k-3.5)*.104)/8*tau),at=flat(g,13.17),r=(w,v)=>[[-w,41.4-v],[-w*.45,41.15-v],[w*.45,41.15-v],[w,41.4-v],[w,42.7+v],[w*.45,42.95+v],[-w*.45,42.95+v],[-w,42.7+v]].map(([a,q])=>[a,y+q]),l=r(.21,0),o=r(.33,.1);for(let q=1;q<7;q++)m.tri(at(...l[0],0),at(...l[q],0),at(...l[q+1],0),[.42,.38,.31]);l.forEach((_,q)=>{const j=(q+1)%8;p.quad(at(...o[q],-.1),at(...o[j],-.1),at(...l[j],0),at(...l[q],0),ink)})}
  const bell=[[13.02,43.95],[12.93,45.6],[12.7,47.8],[12.35,49.9],[11.85,52.2],[11.15,54.5],[10.15,56.8],[9.2,58.4],[8.1,59.8],[6.9,61.2],[5.8,62.4],[5.25,62.9]],from=m.count;turn(m,X,Z,y,bell,ink,64,48);smooth(m,from)
  const width=q=>{for(let i=1;i<bell.length;i++)if(q<=bell[i][1]){const [r0,a]=bell[i-1],[r1,b]=bell[i];return r0+(r1-r0)*(q-a)/(b-a)}return 5.2}
  for(let i=0;i<8;i++){
    const g=turned(f,(i+.5)/8*tau),e=turned(f,i/8*tau),P=(b,r,v)=>put(g,b,r,y+v)
    for(let k=1;k<bell.length;k++){const [r0,a]=bell[k-1],[r1,b]=bell[k],w0=.3+r0*.035,w1=.3+r1*.035,o=.16;m.quad(P(-w0,r0+o,a),P(w0,r0+o,a),P(w1,r1+o,b),P(-w1,r1+o,b),ink);for(const s of [-1,1]){const v=[P(s*w0,r0+o,a),P(s*w0,r0-.1,a),P(s*w1,r1-.1,b),P(s*w1,r1+o,b)];m.quad(...(s>0?v:v.reverse()),ink)}}
    box(m,g,-.85,.85,13,13.32,y+39.9,y+43.5,ink)
    dormer(m,e,13.4,11.4,{w:1.25,open:.8,y0:y+44.35,spring:y+48.35,top:y+49.35,out:.35,arch:false},ink);ball(p,e,0,13.3,y+49.5,1.6,ink)
    dormer(m,e,11.3,8,{w:1.05,open:.72,y0:y+54.75,spring:y+56.7,top:y+57.75,out:.28},ink);ball(p,e,0,11.2,y+57.9,1.1,ink)
  }
  lantern(m,f,y,h,ink)
}
// A corner tower, seen from outside: g stands in its middle and looks out along the diagonal.
function tower(m,g,y,ink,lead){
  const p=m.posts||m,body=(rows,cut)=>stack(m,g,rows.map(([r,v])=>[r,r-cut,y+v,ink]),BLOCKS)
  body([[4.6,25],[4.6,25.9],[4.1,26.2],[4.1,28.2],[4.25,28.3],[4.25,28.5],[3.55,28.5],[3.05,29.1],[2.65,30],[2.4,31.2],[2.22,32.6],[2.1,34.2],[2.05,38.2]],.22)
  box(m,g,-3.1,3.1,-4,4.7,y+25,y+28.3,ink,ink,BLOCKS,1.4,.62)
  for(const [k,e] of four(g).entries()){
    // Openings for the sound of the bells, with shutters under a round hood.
    dormer(m,e,3.95,1.8,{w:1.2,open:.86,y0:y+29.2,spring:y+31.55,top:y+32.75,out:.25,glazed:false},ink,lead);ball(p,e,0,3.8,y+33,.9,ink)
    if(k===0){balusters(m,e,-2.1,2.1,4.7,y+28.3,.95,ink,.4,.44);for(const s of [-1,1])box(m,e,s*2.25-.25,s*2.25+.25,4.2,4.8,y+28.3,y+29.35,ink)}
    // Strips at the corners, a clock or a round window between them.
    for(const s of [-1,1]){box(m,e,s*1.72-.3,s*1.72+.3,1.9,2.24,y+32.8,y+36.5,ink);box(p,e,s*1.72-.4,s*1.72+.4,1.9,2.36,y+36.5,y+36.8,ink);urn(p,e,s*2,2,y+38.6,1.5,ink)}
    const at=flat(e,2.12),r=oval(0,y+35.9,.82,1,16),o=oval(0,y+35.9,1.02,1.2,16)
    r.forEach((_,i)=>{const j=(i+1)%16;m.tri(at(0,y+35.9,0),at(...r[i],0),at(...r[j],0),'shade');m.quad(at(...o[i],-.16),at(...o[j],-.16),at(...r[j],-.12),at(...r[i],-.12),ink)})
    for(const [a0,a1,v0,v1] of [[-.05,.05,34.95,36.85],[-.8,.8,35.45,35.53],[-.8,.8,36.25,36.33]])p.quad(at(a0,y+v0,-.05),at(a1,y+v0,-.05),at(a1,y+v1,-.05),at(a0,y+v1,-.05),'limestone')
    // The moulding swings up in the middle and out at the corners.
    const wave=range(13,i=>{const t=i/6-1;return [t*2.35,1.15*Math.cos(t*Math.PI/2)**1.6+.12*Math.abs(t)]}),edge=wave.map(([a,v])=>[a,y+37.9+v])
    face(m,flat(e,2.06),[[-2.05,y+37.7],[2.05,y+37.7],...edge.slice(1,-1).reverse()],[],ink)
    pull(m,flat(e,2.05),wave,[[0,y+37.75],[.18,y+37.85],[.42,y+38.02],[.42,y+38.22],[-1.1,y+38.75,1]],ink,lead)
  }
  body([[1.75,38.4],[1.3,39.6],[1.12,40.6],[1.1,41.4],[1.42,41.55],[1.42,41.95],[1.15,42.05]],.2)
  // The swelling storey with four round eyes.
  body([[1.15,42.05],[1.42,42.5],[1.45,43.1],[1.2,44],[.88,44.9],[.76,45.5],[1.05,45.65],[1.05,45.95],[.72,46],[.5,46.9]],.18)
  for(const e of four(g)){const at=flat(e,1.62),r=oval(0,y+42.95,.52,.52,12),o=oval(0,y+42.95,.8,.8,12);r.forEach((_,i)=>{const j=(i+1)%12;m.tri(at(0,y+42.95,.1),at(...r[i],.1),at(...r[j],.1),'shade');m.quad(at(...o[i],0),at(...o[j],0),at(...r[j],0),at(...r[i],0),ink);m.quad(at(...o[i],.55),at(...o[j],.55),at(...o[j],0),at(...o[i],0),ink)});for(let k=0;k<4;k++){const c=Math.cos(k/4*Math.PI),s=Math.sin(k/4*Math.PI),w=.035,q=(u,v)=>at(u*c-v*s,y+42.95+u*s+v*c,.04);p.quad(q(-.52,-w),q(.52,-w),q(.52,w),q(-.52,w),ink)};ball(p,e,0,1.35,y+43.7,.8,ink)}
  turn(m,g.x,g.z,y,[[.3,46.9],[.62,47.25],[.68,47.55],[.4,47.85],[.22,48],[.3,48.6],[.2,49],[.5,49.15],[.5,49.3],[.18,49.45],[.52,49.8],[.3,50],[0,50.4]],ink,8)
}
// The lantern: a square with cut corners, open on four sides, under a swelling cap with a golden cross.
function lantern(m,f,y,h,ink){
  const p=m.posts||m,[x,z]=[f.x,f.z],diag=range(4,i=>turned(f,(i+.5)/4*tau))
  turn(m,x,z,y,[[5.25,62.9],[5.3,63.15],[4.75,63.3],[4.7,64.35],[5.2,64.55],[5.5,64.8],[5.5,65.15],[5.2,65.25]],ink,40);disc(m,x,z,5.3,y+65.2,ink,40)
  for(let i=0;i<24;i++){const g=turned(f,(i+.5)/24*tau);box(p,g,-.2,.2,4.6,5.2,y+64,y+64.6,ink);box(p,g,-.14,.14,4.6,4.95,y+63.4,y+64,ink)}
  for(let i=0;i<8;i++){const g=turned(f,(i+.5)/8*tau);m.quad(put(g,-.55,4.78,y+63.3),put(g,.55,4.78,y+63.3),put(g,.55,4.78,y+64.35),put(g,-.55,4.78,y+64.35),ink,LATTICE)}
  for(const g of four(f)){
    // The balustrade bulges between the piers.
    const n=6,P=t=>{const a=(t-.5)*1.05,r=4.75;return [r*Math.sin(a),r*Math.cos(a)]};for(let i=0;i<n;i++){const [a0,b0]=P(i/n),[a1,b1]=P((i+1)/n),l=Math.hypot(a1-a0,b1-b0),t=Math.atan2(b1-b0,a1-a0),c=turned(move(g,(a0+a1)/2,(b0+b1)/2),t);balusters(m,c,-l/2,l/2,.18,y+65.2,1.35,ink,.36,.42)}
    const at=flat(g,3.75),hole=arched(0,1.62,y+65.25,y+74.5);face(m,at,[[-2.45,y+65.2],[2.45,y+65.2],[2.45,y+76.2],[-2.45,y+76.2]],[hole],ink);reveal(m,at,hole,0,.8,ink);face(m,(a,v,d)=>put(g,-a,2.95,v),[[-2.2,y+65.2],[2.2,y+65.2],[2.2,y+76.2],[-2.2,y+76.2]],[hole],ink)
    const o=arched(0,1.95,y+72.88-1.62,y+74.85).slice(1),i_=arched(0,1.62,y+71.26,y+74.5).slice(1);for(let k=1;k<o.length;k++)p.quad(at(...o[k-1],-.12),at(...o[k],-.12),at(...i_[k],-.12),at(...i_[k-1],-.12),ink)
    pull(m,at,range(13,k=>{const t=k/6-1;return [t*2.6,1.15*Math.cos(t*Math.PI/2)**1.4]}),[[0,y+75.1],[.2,y+75.2],[.65,y+75.55],[.65,y+75.85],[-.6,y+76.7,1]],ink,'copper')
  }
  for(const g of diag){box(m,g,-1.02,1.02,3.4,4.35,y+65.2,y+76,ink);box(m,g,-.72,.72,4.3,4.6,y+67.4,y+76,ink);box(m,g,-1.1,1.1,3.6,5.05,y+65.2,y+67,ink);box(p,g,-1.2,1.2,3.6,5.15,y+67,y+67.3,ink);box(p,g,-.85,.85,4.3,4.75,y+74.2,y+74.4,ink);box(p,g,-.6,.6,4.55,4.78,y+73.2,y+74.2,ink);box(m,g,-1.05,1.05,3.5,4.85,y+75.6,y+76,ink);box(m,g,-1.3,1.3,3.5,5.15,y+76,y+76.45,ink)}
  disc(m,x,z,3.6,y+76.1,ink,16);m.quad(...[[-3.2,-3.2],[3.2,-3.2],[3.2,3.2],[-3.2,3.2]].map(([a,b])=>put(f,a,b,y+75.2)),ink)
  const c=(half,v,cut=half*.62,own='copper')=>[half,cut,y+v,own]
  stack(m,f,[c(4,76.2),c(3.65,77),c(3.3,77.5),c(3.32,78.3),c(3.5,79.4),c(3.55,80.4),c(3.35,81.3),c(2.8,82),c(2,82.5),c(1.5,82.65),c(1.95,82.8),c(1.95,83.15),c(1.1,83.6),c(.75,83.8),c(.68,85.3),c(.9,85.45),c(.9,85.75),c(.4,86.1),c(.25,86.5)])
  turn(m,x,z,y,[[.25,86.4],[.4,86.5],[.4,86.65],[.3,86.8],[.6,87.3],[.62,87.7],[.4,88.3],[.12,88.6]],'gilt',12)
  const t=.09,g=turned(f,Math.PI/2);box(m,g,-t,t,-t,t,y+88.5,y+h,'gilt');box(m,g,-.75,.75,-t,t,y+89.9,y+90.1,'gilt');for(const [a,v] of [[-.75,90],[.75,90],[0,h-.12]]){const s=.17;box(p,g,a-s,a+s,-t*1.4,t*1.4,y+v-s,y+v+s,'gilt')}
}
// Shares the light between triangles that meet in a corner of a curved roof.
function smooth(m,from){
  const sums=new Map(),key=i=>`${Math.round(m.at[i*3]*50)},${Math.round(m.at[i*3+1]*50)},${Math.round(m.at[i*3+2]*50)}`
  for(let i=from;i<m.count;i++){const k=key(i),s=sums.get(k)||[0,0,0];for(let j=0;j<3;j++)s[j]+=m.normal[i*4+j];sums.set(k,s)}
  for(let i=from;i<m.count;i++){const s=sums.get(key(i)),l=Math.hypot(...s)||1;for(let j=0;j<3;j++)m.normal[i*4+j]=Math.round(s[j]/l*127)}
}
