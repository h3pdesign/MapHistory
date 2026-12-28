import {ASHLAR,BRICK,GLASS,PLAIN,PLASTER,SLATE,arc,within} from './kit.js'
import {face,mason} from './facade.js'
import {parts} from './palace.js'

// The great buildings of Potsdam's old town. Outlines and heights are measured (survey and surface model), the fronts drawn by hand.
const COPPER='#8fb5a3',GOLD='#d9a93c',SAND='#d8ccb0'
/** A place of its own: the middle and the bearing its front looks to. L(u, v): u to the right as seen from the front, v forwards. */
function place(cx,cz,turn){
  const a=turn*Math.PI/180,d=[Math.sin(a),-Math.cos(a)],L=(u,v)=>[cx+d[1]*u+d[0]*v,cz-d[0]*u+d[1]*v]
  return {L,ring:(w,v0,v1)=>[L(-w,v1),L(w,v1),L(w,v0),L(-w,v0)],sides:(w,v0,v1)=>[face(L(-w,v1),L(w,v1)),face(L(w,v1),L(w,v0)),face(L(w,v0),L(-w,v0)),face(L(-w,v0),L(-w,v1))]}
}
/**
 * A front with an order of pilasters for `front` of oldTown(). every: metres of a bay; rows: [[height above the ground, high, wide, kind, crown]],
 * order: [from, to] of the pilasters, plinth: height of the ground floor in ashlar, rail: a balustrade on the wall, figures: on every so many bays.
 */
export function classic(k,{ink,trim=SAND,every=4,rows,order,plinth=.8,rail,figures,only}){
  const m=mason(k,{stone:trim,trim}),{block,ledge,loose}=m
  return ({P,a,e,topAt,base,eaves,n:[nx,nz],fill,uv,beside})=>{
    if(only&&!only(nx,nz))return false
    const long=e-a,ends=Math.min(topAt(a+.02),topAt(e-.02)),top=ends>base+3?ends:eaves
    loose(ink,PLASTER,()=>fill(uv,q=>q))
    if(long<1.6||top<base+3)return true
    const at=u=>{const [x,,z]=P(u,0);return [x,z]},f=face(at(a),at(e)),bays=Math.max(1,Math.round(long/every)),b=long/bays,free=u=>beside(a+u),open=[...Array(bays).keys()].map(i=>[(i+.5)*b,free((i+.5)*b)])
    if(open.every(([,y])=>y>top-1))return true
    const clear=y=>open.filter(([,c])=>c<base+y-.3).map(([u])=>u)
    for(const [y,h,w,kind='rect',crown] of rows){
      if(base+y+h>top-.3||b<w+.5)continue
      const us=clear(y);m.dress(f,[[base+y,us,{n:1,w,h,kind,over:kind==='round',ink:trim,rim:kind==='rect'?[trim,.2]:undefined,hood:crown&&'flat'}]])
      loose('#e9e5da',PLAIN,()=>{for(const u of us){const bar=(u0,u1,v0,v1)=>k.quad(...[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([p,q])=>{const [x,z]=f.at(p,.05);return [x,q,z]}));bar(u-.04,u+.04,base+y,base+y+h*(kind==='rect'?1:.98));for(const t of [.33,.66])bar(u-w/2,u+w/2,base+y+h*t-.03,base+y+h*t+.03)}})
    }
    const u0=open.findIndex(([,y])=>y<top-1)*b,u1=(bays-[...open].reverse().findIndex(([,y])=>y<top-1))*b
    loose(trim,ASHLAR,()=>block(f,u0,u1,base-.3,base+Math.min(plinth,.8),.12))
    loose(trim,PLAIN,()=>{if(plinth>1)ledge(f,u0,u1,base+plinth-.3,.3,.14);ledge(f,u0,u1,top-1.15,.2,.1);ledge(f,u0,u1,top-.45,.45,.42)})
    if(order)loose(trim,PLAIN,()=>{const [y0,y1]=order.map(y=>y<=0?top+y:base+y);for(let i=0;i<=bays;i++){const u=Math.max(.42,Math.min(long-.42,i*b));if(free(Math.min(long-.1,Math.max(.1,u)))>y0)continue;block(f,u-.4,u+.4,y0,y0+.4,.26);block(f,u-.32,u+.32,y0+.4,y1-.9,.17);block(f,u-.36,u+.36,y1-.9,y1-.45,.26,-.1,.18);block(f,u-.46,u+.46,y1-.45,y1,.36,-.1,.24)}})
    if(rail){m.balustrade(f,u0,u1,top,{h:.95,every:b,step:.75,out:-.12});if(figures)for(let i=0;i<=bays;i+=figures){const u=Math.max(.4,Math.min(long-.4,i*b));if(free(Math.max(.1,Math.min(long-.1,u)))>top-1)continue;const [x,z]=f.at(u,-.12);m.figure(x,top+.95,z,2.1,{ink:trim,turn:f.turn+90,arm:i%2>0,n:6})}}
    return true
  }
}
/** A low triangular gable of stone in front of a wall. */
function pediment(k,f,u0,u1,y,rise,deep,ink,field=ink){
  const p=(u,v,o)=>{const [x,z]=f.at(u,o);return [x,v,z]},c=(u0+u1)/2
  k.using({ink:field,kind:PLAIN},()=>k.tri(p(u0,y,-.35),p(u1,y,-.35),p(c,y+rise,-.35),[[u0,0],[u1,0],[c,rise]]))
  k.using({ink,kind:PLAIN,loose:true},()=>{for(const [q,r] of [[u0-.4,c],[u1+.4,c]]){k.beam(p(q,y+.1,-.1),p(r,y+rise+.25,-.1),.9,.5)}})
  k.using({ink:'#4d5559',kind:SLATE},()=>{k.quad(p(u0-.4,y+.35,.2),p(c,y+rise+.5,.2),p(c,y+rise+.5,-deep),p(u0-.4,y+.35,-deep));k.quad(p(c,y+rise+.5,.2),p(u1+.4,y+.35,.2),p(u1+.4,y+.35,-deep),p(c,y+rise+.5,-deep))})
}
/** Columns around a circle, with their beam. */
function ringOf(k,x,z,r,n,y0,y1,w,ink){for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832,cx=x+Math.sin(a)*r,cz=z-Math.cos(a)*r;k.using({ink,kind:PLAIN},()=>{k.cone(cx,cz,w*1.3,w*1.1,y0,y0+w,8,{under:false});k.cone(cx,cz,w,w*.86,y0+w,y1-w*2,8,{under:false});k.cone(cx,cz,w*.9,w*1.5,y1-w*2,y1,8)})}}
/** Fills the corners between a round arch and the wall above it, on a front and `deep` metres through the wall. */
function spandrel(k,f,c,r,spring,top,deep,ink){
  const p=(u,v,o=.01)=>{const [x,z]=f.at(u,o);return [x,v,z]},q=[...Array(13).keys()].map(i=>[c-Math.cos(i/12*Math.PI)*r,spring+Math.sin(i/12*Math.PI)*r])
  k.using({ink,kind:PLASTER,loose:true},()=>{for(let i=0;i<12;i++){const [a,b]=[q[i],q[i+1]];k.quad(p(...a),p(...b),p(b[0],top),p(a[0],top));k.quad(p(...b),p(...a),p(...a,-deep),p(...b,-deep))}})
}
/** Tall panes around a round wall. */
function panes(k,x,z,r,n,y,h,w,ink){for(let i=0;i<n;i++){const a=i/n*6.2832,s=[-Math.cos(a),-Math.sin(a)],o=w*w/r/3+.07,c=[x+Math.sin(a)*(r+o),z-Math.cos(a)*(r+o)],p=(u,v,o=0)=>[c[0]+s[0]*u+Math.sin(a)*o,v,c[1]+s[1]*u-Math.cos(a)*o];k.using({ink,kind:PLAIN,loose:true},()=>k.quad(p(-w/2-.18,y-.2),p(w/2+.18,y-.2),p(w/2+.18,y+h+.2),p(-w/2-.18,y+h+.2)));k.using({ink:'#39444b',kind:GLASS,loose:true},()=>k.quad(p(-w/2,y,.05),p(w/2,y,.05),p(w/2,y+h,.05),p(-w/2,y+h,.05)))}}

function nikolai(k,ground){
  const cream='#e8dec4',m=mason(k,{stone:cream,trim:'#efe7d2',roof:COPPER}),{L,ring,sides}=place(313.5,336.6,161.8),{block,ledge,loose}=m,[x,z]=L(0,0),low=ground(x,z)-1.5,G=1.3,W=16.5,B=-19,F=19.4,big=36
  k.using({ink:cream,kind:PLASTER},()=>{
    k.solid(ring(W,B,F),low,28.7)
    k.solid(arc(...L(0,-15.2),11.2,0,360,24),low,25)
    k.cone(x,z,15.7,15.7,28.6,30.4,big);k.cone(x,z,12.7,12.7,30,43.4,big);k.cone(x,z,15.8,15.8,40.9,43.4,big);k.cone(x,z,12.9,12.9,43.4,50.6,big)
    for(const s of [-1,1])for(const v of [-18.6,18.8]){const c=L(s*18.5,v),q=[[-2.45,-2.45],[2.45,-2.45],[2.45,2.45],[-2.45,2.45]].map(([a,b])=>L(s*18.5+a,v+b));k.solid(q,low,34.9);ringOf(k,...c,1.35,8,34.9,40.4,.2,cream);k.solid(arc(...c,1.75,0,360,12),40.4,41.1);m.cupola(...c,[[1.7,41.1],[1.5,42.4],[.9,43.5],[.25,44.1],[.1,45.8]],{n:12,ink:COPPER,kind:PLAIN})
      loose('#efe7d2',PLAIN,()=>{const f=[face(q[0],q[1]),face(q[1],q[2]),face(q[2],q[3]),face(q[3],q[0])].map(g=>g.n[0]*(c[0]-g.at(g.long/2)[0])+g.n[1]*(c[1]-g.at(g.long/2)[1])>0?face(g.at(g.long),g.at(0)):g);for(const g of f)for(const [y,h,o] of [[15.4,.6,.2],[28,.7,.3],[34.3,.7,.4]])ledge(g,0,g.long,y,h,o)})}
  })
  const wall=sides(W,B,F),near=[[15.4,.7,.25],[27.7,1,.5]]
  loose('#efe7d2',PLAIN,()=>{wall.forEach((f,i)=>{for(const [y,h,o] of near)ledge(f,0,f.long,y,h,o);block(f,0,f.long,G-1,G+1.6,.3)});for(const [r,y,h] of [[15.7,30,.5],[15.95,40.6,.5],[16.3,42.9,.6],[13.2,50.2,.6]])k.cone(x,z,r+.12,r+.35,y,y+h,big)})
  // The great half-round windows of the cube, and those below them.
  wall.forEach((f,i)=>{if(i===2)return;const c=f.long/2;loose('#39444b',GLASS,()=>{const p=(u,v)=>{const [a,b]=f.at(u,.06);return [a,v,b]};k.polygon([...Array(17).keys()].map(j=>p(c+Math.cos(j/16*Math.PI)*6.4,18.4+Math.sin(j/16*Math.PI)*6.4)))})
    loose('#efe7d2',PLAIN,()=>{m.arch(f,c,18.4,18.4,6.4,.7,.25,14);block(f,c-7.1,c+7.1,17.8,18.4,.3);for(const u of [-2.3,2.3])block(f,c+u-.28,c+u+.28,18.4,24.3,.2)})
    if(i)m.dress(f,[[4.4,[c-9,c-4.5,c,c+4.5,c+9],{n:1,w:1.5,h:5.4,over:true,bars:[2,5]}]])})
  const back=[...Array(7).keys()].map(i=>i*30-90);for(const a of back){const t=(161.8+180+a)*Math.PI/180,c=L(0,-15.2),o=[c[0]+Math.sin(t)*11.2,c[1]-Math.cos(t)*11.2],s=[-Math.cos(t),-Math.sin(t)],f=face([o[0]-s[0],o[1]-s[1]],[o[0]+s[0],o[1]+s[1]]);if(Math.abs(a)<70)m.dress(f,[[13,[f.long/2],{n:1,w:1.5,h:6,over:true}]])}
  // Portico of six columns under a gable, on steps.
  k.using({ink:'#cfc6ae',kind:ASHLAR},()=>{for(let i=0;i<5;i++)k.solid(ring(11.6+i*.38,F-.5,F+7.4+i*.42),low,G+1.5-i*.36)})
  const P0=G+1.4,door=face(L(-10.6,F),L(10.6,F)),front=face(L(-10.9,F+7),L(10.9,F+7)),col=(x,z,r,y0,y1)=>k.using({ink:'#efe7d2',kind:PLAIN},()=>{k.cone(x,z,r*1.35,r*1.1,y0,y0+r,12,{under:false});k.cone(x,z,r,r*.86,y0+r,y1-r*2.3,12,{under:false});k.cone(x,z,r*.9,r*1.35,y1-r*2.3,y1-r*1.1,10,{under:false});k.cone(x,z,r*1.15,r*1.55,y1-r*1.2,y1,8)})
  for(let i=0;i<6;i++)col(...L(-9.7+i*3.88,F+6),.72,P0,14);for(const s of [-1,1])col(...L(s*9.7,F+2.4),.72,P0,14)
  k.using({ink:'#efe7d2',kind:PLASTER},()=>k.solid(ring(10.9,F-.2,F+7),14,16.6));loose('#efe7d2',PLAIN,()=>{ledge(front,0,front.long,14.7,.25,.12);ledge(front,0,front.long,16.1,.5,.5)});pediment(k,front,0,front.long,16.6,3.4,7.2,'#efe7d2',cream)
  loose('#5f4632',PLAIN,()=>block(door,9.2,12,P0,P0+6.4,.1));loose('#efe7d2',PLAIN,()=>{block(door,8.7,9.2,P0,P0+6.9,.2);block(door,12,12.5,P0,P0+6.9,.2);block(door,8.6,12.6,P0+6.4,P0+7,.3)});m.dress(door,[[P0+.8,[4.2,17],{n:1,w:1.7,h:5.6,over:true,bars:[2,5]}]])
  // The drum in its ring of columns, the dome and the lantern.
  ringOf(k,x,z,14.9,28,31.2,40.7,.5,'#efe7d2');panes(k,x,z,12.7,28,31.6,6.6,1.2,'#efe7d2');panes(k,x,z,12.9,28,45.3,3.2,1.15,'#efe7d2')
  loose('#efe7d2',PLAIN,()=>{for(let i=0;i<56;i++){const a=i/56*6.2832;k.cone(x+Math.sin(a)*15.9,z-Math.cos(a)*15.9,.1,.13,43.4,44.4,5,{under:false})}for(let i=0;i<big;i++){const p=j=>[x+Math.sin(j/big*6.2832)*15.9,44.45,z-Math.cos(j/big*6.2832)*15.9];k.beam(p(i),p(i+1),.3,.16)}})
  const dome=[...Array(9).keys()].map(i=>{const t=i/8*1.4;return [12.6*Math.cos(t),50.8+13.4*Math.sin(t)]});m.cupola(x,z,dome,{n:28,turn:0,ink:COPPER,kind:PLAIN,ribs:'#a9c8b8'})
  k.using({ink:cream,kind:PLASTER},()=>{k.cone(x,z,2.7,2.5,63.7,65,16);k.cone(x,z,1.3,1.3,65,68.9,12)});ringOf(k,x,z,1.95,8,65,69,.18,'#efe7d2');k.using({ink:'#efe7d2',kind:PLAIN},()=>k.cone(x,z,2.3,2.4,69,69.6,16));m.cupola(x,z,[[2.3,69.6],[1.9,70.9],[.9,71.9],[.25,72.5]],{n:16,ink:COPPER,kind:PLAIN})
  loose(GOLD,PLAIN,()=>{k.cone(x,z,.12,.5,72.4,73,8);k.cone(x,z,.5,.1,73,73.6,8);k.beam([x,73.4,z],[x,76.6,z],.16,.16);const [p,q]=[L(-.8,0),L(.8,0)];k.beam([p[0],75.6,p[1]],[q[0],75.6,q[1]],.16,.16)})
}
function rathaus(k){
  // The stepped tower of the Old Town Hall with the gilded Atlas.
  const x=379.95,z=372.9,m=mason(k,{trim:'#efe6cf',roof:COPPER});k.using({ink:'#ead9a8',kind:PLASTER},()=>k.cone(x,z,5,5,16,27.4,28));panes(k,x,z,5,10,22,3,1.15,'#efe6cf')
  k.using({ink:'#efe6cf',kind:PLAIN},()=>{k.cone(x,z,5.1,5.4,20.4,20.9,28);k.cone(x,z,5.1,5.6,27,27.6,28)})
  k.using({ink:COPPER,kind:PLAIN},()=>{[[5.2,27.6],[4.55,28.3],[3.9,29],[3.3,29.7],[2.7,30.4],[2.1,31.1],[1.5,31.8]].forEach(([r,y])=>k.cone(x,z,r,r,y,y+.72,24));k.cone(x,z,1,.9,32.4,33,12)})
  m.figure(x,33,z,2.6,{ink:GOLD,turn:293,arm:true});k.using({ink:GOLD,kind:PLAIN,loose:true},()=>{const R=1.05,y=36.1;for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/6,b=a+Math.PI/6;k.cone(x,z,Math.max(.01,Math.cos(a)*R),Math.max(.01,Math.cos(b)*R),y+Math.sin(a)*R,y+Math.sin(b)*R,12,{under:false,over:false})}})
}
function obelisk(k,ground){
  const x=327.6,z=382.2,y=ground(x,z),{L,ring}=place(x,z,161.8),pale='#e6e0d2',m=mason(k,{stone:pale,trim:pale}),q=(r,h)=>ring(r,-r,r)
  k.using({ink:pale,kind:PLAIN},()=>{k.solid(q(4.2),y-.6,y+.3);k.solid(q(3.6),y+.3,y+.6);k.solid(q(1.9),y+.6,y+4.2);k.solid(q(2.2),y+4.2,y+4.6);k.solid(q(1.3),y+4.6,y+5.3)})
  k.using({ink:'#9a7263',kind:PLAIN},()=>{for(const s of [0,1,2,3]){const c=(r,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>{const [p,o]=L(a*r,b*r);return [p,h,o]}),lo=c(1.05,y+5.3),hi=c(.62,y+16);k.quad(lo[s],lo[(s+1)%4],hi[(s+1)%4],hi[s]);k.tri(hi[s],hi[(s+1)%4],[x,y+17.2,z],[[0,0],[1,0],[.5,1]])}})
  for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]])m.figure(...((c)=>[c[0],y+.6,c[1]])(L(a*2.5,b*2.5)),2.9,{ink:pale,turn:161.8+Math.atan2(-a,b)*57.3})
}
function fortuna(k,ground){
  const x=295.6,z=416.8,y=ground(x,z)-.4,{L,ring,sides}=place(x,z,10.8),ink='#dba987',trim='#e0d4b8',m=mason(k,{stone:trim,trim,roof:COPPER}),{block,ledge,loose}=m,W=4.1,V=3.6
  k.using({ink,kind:PLASTER},()=>{for(const s of [-1,1])k.solid([L(s*2,V),L(s*W,V),L(s*W,-V),L(s*2,-V)],y-1,7.4);k.solid(ring(W,-V,V),7.4,15.4)})
  for(const f of [sides(W,-V,V)[0],sides(W,-V,V)[2]]){const c=f.long/2
    spandrel(k,f,c,2,5.4,7.42,V,ink);loose(trim,PLAIN,()=>{m.arch(f,c,y,5.4,2,.4,.22,10);ledge(f,0,f.long,8.6,.4,.3);ledge(f,0,f.long,14.8,.7,.6)});for(const u of [.55,1.45,f.long-1.45,f.long-.55]){m.pillar(f,u,.55,.3,y+.4,8.5);m.pillar(f,u,.45,.26,9.1,14.7)}
    m.dress(f,[[9.6,[c],{n:1,w:1.9,h:3.9,over:true,bars:[2,4]}]])
    for(const u of [.9,f.long-.9]){const [a,b]=f.at(u,-.3);m.figure(a,15.6,b,2,{ink:trim,turn:f.turn+90,n:6})}}
  k.using({ink:trim,kind:PLAIN},()=>k.solid(ring(W-.4,-V+.3,V-.3),15.4,16.2));m.cupola(x,z,[[3.3,16.2],[3.2,17.4],[2.6,18.8],[1.5,19.8],[1,20.1]],{n:8,turn:33,ink:'#6d8f80',kind:PLAIN,ribs:GOLD});k.using({ink:trim,kind:PLAIN},()=>{k.cone(x,z,.9,.8,20,21.3,8);k.cone(x,z,.9,.2,21.3,21.9,8)});m.figure(x,21.9,z,2.3,{ink:GOLD,turn:10.8,arm:true})
}
function french(k,ground){
  const cx=431.9,cz=-139.2,y=ground(cx,cz)-.5,ink='#e3cda0',trim='#efe4c8',{L,ring}=place(cx,cz,171),m=mason(k,{stone:trim,trim,roof:COPPER}),oval=(a,b,n=32)=>Array.from({length:n},(_,i)=>L(Math.cos(i/n*6.2832)*a,Math.sin(i/n*6.2832)*b)),wall=oval(11.7,9.5)
  k.using({ink,kind:PLASTER},()=>k.solid(wall,y-1,12.6));m.loose(trim,PLAIN,()=>{k.solid(oval(12.1,9.9),12,12.8);k.solid(oval(11.9,9.7),y-1,y+.9)})
  const steps=[[12,9.8,12.8],[11.2,9.1,14.2],[9.3,7.4,16.8],[6.6,5.1,18.9],[3.2,2.4,20.1],[.6,.5,20.5]];k.using({ink:COPPER,kind:PLAIN},()=>{for(let i=1;i<steps.length;i++){const [p,q]=[steps[i-1],steps[i]].map(([a,b,h])=>oval(a,b).map(([x,z])=>[x,h,z]));for(let j=0;j<32;j++){const n=(j+1)%32;k.quad(p[n],p[j],q[j],q[n])}}k.cone(cx,cz,.6,.5,20.4,21.2,10);k.cone(cx,cz,.7,.05,21.2,22.6,10)})
  const V=12.6,f=face(L(-6.6,V),L(6.6,V)),col=parts(k,m,{stone:trim}).column
  m.loose(trim,ASHLAR,()=>{for(let i=0;i<3;i++)k.solid(ring(6.8+i*.35,6,V+.3+i*.35),y-1,y+.9-i*.28)});for(let i=0;i<4;i++)col(...L(-5.6+i*3.73,V-.7),.6,y+.9,10.6,{ink:trim,turn:171})
  k.using({ink,kind:PLASTER},()=>{k.solid(ring(6.6,6.8,V),10.6,12.6);for(const s of [-1,1])k.solid([L(s*4.9,8),L(s*6.4,8),L(s*6.4,V-2.6),L(s*4.9,V-2.6)],y,10.6)});m.loose(trim,PLAIN,()=>m.ledge(f,0,f.long,12.1,.5,.4));pediment(k,f,0,f.long,12.6,2.9,5,trim,ink)
  const door=face(L(-3,9.1),L(3,9.1));m.dress(door,[[y+.95,[3],{n:1,w:2.2,h:5.6,over:true}]]);for(const s of [-1,1]){const g=s<0?face(L(-11.65,-2),L(-11.65,2)):face(L(11.65,2),L(11.65,-2));m.dress(g,[[4.5,[2],{n:1,w:1.8,h:4.6,over:true}]])}
}
function nauen(k,ground){
  const ink='#e3d5b2',trim='#efe5cb',m=mason(k,{stone:ink,trim}),{block,loose,ledge}=m,y=ground(107,-450)-.6,hatch=[[84.4,-460.2],[104,-460],[104,-470.9],[84.4,-471.4]],east=[[111,-460],[130.9,-459.2],[130.6,-470],[111,-470.4]]
  k.using({ink,kind:PLASTER},()=>{for(const r of [hatch,east]){k.solid(r,y-1,9);k.parapet(r,8.95,{thick:.4,breast:.35,high:.75,merlon:1,gap:.7,loops:false,out:.1})}for(const x of [100.9,113.65]){k.cone(x,-461.1,3.2,3.2,y-1,18.4,24)}})
  for(const r of [hatch,east])for(const [i,p] of r.entries()){const f=face(p,r[(i+1)%4]),n=Math.round(f.long/3.6);if(n<3)continue
    m.dress(f,[[y+1.6,[...Array(n).keys()].map(j=>(j+.5)*f.long/n),{n:1,w:1.25,h:4.6,kind:'pointed',over:false,bars:[2,4]}]]);loose(trim,PLAIN,()=>{ledge(f,0,f.long,7.9,.35,.2);for(let j=0;j<=n;j++){const u=Math.max(.3,Math.min(f.long-.3,j*f.long/n));block(f,u-.25,u+.25,y,8,.22)}})}
  for(const x of [100.9,113.65]){panes(k,x,-461.1,3.2,8,13.6,2.3,.6,trim);loose(trim,PLAIN,()=>{for(const [h,o] of [[8.4,.25],[12.2,.2],[17.4,.25]])k.cone(x,-461.1,3.25+o*.4,3.25+o,h,h+.4,24)})
    k.using({ink,kind:PLASTER},()=>k.parapet(arc(x,-461.1,3.45,0,360,24),18.35,{thick:.35,breast:.4,high:.8,merlon:.75,gap:.55,loops:false}));m.cupola(x,-461.1,[[2.8,18.4],[1.5,20.6],[.06,22.9]],{n:16,ink:'#6b7176',kind:SLATE})}
  // The pointed arch between the towers, under a gable with pinnacles.
  for(const [z,s] of [[-462.2,1],[-464.6,-1]]){const f=s>0?face([103.8,z],[110.8,z]):face([110.8,z],[103.8,z]),p=(u,v,o=0)=>{const [a,b]=f.at(u,o);return [a,v,b]},c=f.long/2,half=2.3,spring=y+3.6,n=8,side=t=>{const a=t*Math.PI/3;return [half*(2*Math.cos(a)-1),spring+half*2*Math.sin(a)*.95]}
    loose(ink,PLASTER,()=>{for(const q of [-1,1]){const edge=[[half,y-1],...[...Array(n+1).keys()].map(i=>side(i/n))];for(let i=1;i<edge.length;i++){const [a,b]=[edge[i-1],edge[i]],T=u=>13.4-Math.abs(u)*.9,A=p(c+q*a[0],a[1]),B=p(c+q*b[0],b[1]),C=p(c+q*c,b[1]),D=p(c+q*c,a[1]);q>0?k.quad(A,D,C,B):k.quad(D,A,B,C);if(i===edge.length-1){const E=p(c,b[1]),F=p(c+q*c,b[1]),G=p(c+q*c,T(c)),H=p(c,T(0));q>0?k.quad(E,F,G,H):k.quad(F,E,H,G)}}}})
    loose(trim,PLAIN,()=>{for(const q of [-1,1])for(let i=0;i<n;i++){const [a,b]=[side(i/n),side((i+1)/n)];k.beam(p(c+q*a[0],a[1],.1),p(c+q*b[0],b[1],.1),.35,.3)}for(const q of [-1,1])k.beam(p(c+q*c,10.4,.05),p(c,13.6,.05),.4,.35);block(f,c-1.1,c+1.1,10,11.6,.15);const [a,b]=f.at(c,0);k.cone(a,b,.3,.04,13.5,15.6,6)})}
  k.using({ink,kind:PLASTER},()=>k.solid([[103.8,-462.25],[103.8,-464.55],[110.8,-464.55],[110.8,-462.25]],y+7.7,10.2))
}
function jaeger(k,ground){
  const {L,ring,sides}=place(-249.2,-360.75,169),y=ground(-249.2,-352),ink='#e0b983',trim='#e6dcc2',m=mason(k,{stone:trim,trim}),{block,ledge,loose}=m,W=3.95,V=.95
  k.using({ink,kind:PLASTER},()=>{for(const s of [-1,1])k.solid([L(s*1.75,V),L(s*W,V),L(s*W,-V),L(s*1.75,-V)],y-.6,4);k.solid(ring(W,-V,V),4,5.2)})
  for(const f of [sides(W,-V,V)[0],sides(W,-V,V)[2]]){loose(trim,PLAIN,()=>{ledge(f,0,f.long,4.85,.4,.35);ledge(f,0,f.long,4,.18,.1)});for(const u of [.4,1.7,f.long-1.7,f.long-.4])m.pilaster(f,u,y+.2,4,{w:.45,out:.2,ink:trim})}
  // A stag with hounds between trophies.
  const at=(u,h)=>{const [x,z]=L(u,0);return [x,h,z]};loose('#cfc4a8',PLAIN,()=>{k.beam(at(-1.5,5.5),at(1.5,5.5),1.2,.5);k.beam(at(-.8,6.5),at(.6,6.7),.55,.6);k.beam(at(.5,6.8),at(1,7.6),.3,.32);k.beam(at(1,7.6),at(1.4,7.5),.22,.24);for(const u of [-.7,-.45,.35,.55])k.beam(at(u,5.6),at(u,6.5),.14,.14);for(const q of [-.25,.3])k.beam(at(.95,7.7),at(.95+q,8.4),.07,.07);for(const [a,b] of [[-1.7,-1.1],[1.1,1.7]])k.beam(at(a,5.9),at(b,6.2),.3,.34)});for(const s of [-1,1])m.vase(...at(s*3.3,5.25),1.5,{ink:'#cfc4a8'})
}
function brandenburger(k,ground){
  const {L,ring,sides}=place(-562.2,-26,102.4),y=ground(-550,-24),ink='#e4bd7f',trim='#ece3cb',m=mason(k,{stone:trim,trim}),{block,ledge,loose}=m,W=7.95,V=3.55
  const wide=1.95
  k.using({ink,kind:PLASTER},()=>{for(const [a,b] of [[-W,-5.9],[-3.9,-wide],[wide,3.9],[5.9,W]])k.solid([L(a,V),L(b,V),L(b,-V),L(a,-V)],y-.6,b-a>2?6.9:3.6);k.solid(ring(W,-V,V),7.2,11.5);for(const s of [-1,1])k.solid([L(s*3.85,V),L(s*W,V),L(s*W,-V),L(s*3.85,-V)],3.6,7.25)})
  const [town,,field]=sides(W,-V,V),P=parts(k,m,{stone:trim})
  for(const [f,out] of [[town,.18],[field,.9]]){const c=f.long/2
    spandrel(k,f,c,wide,5.2,7.22,V,ink);loose(trim,PLAIN,()=>{m.arch(f,c,y,5.2,wide-.05,.4,.14,10);for(const s of [-1,1])block(f,c+s*4.9-1.2,c+s*4.9+1.2,3.6,3.95,.14);ledge(f,0,f.long,9.2,.35,.25);ledge(f,0,f.long,10.9,.6,.6)})
    for(const s of [-1,1])for(const u of [2.75,3.55,6.4,7.4])out>.5?P.column(...f.at(c+s*u,.75),.36,y+.1,9.2,{ink:trim,turn:f.turn}):m.pilaster(f,c+s*u,y+.4,9.2,{w:.6,out,ink:trim})
    loose(trim,PLASTER,()=>block(f,c-3.6,c+3.6,11.5,14.4,out>.5?.7:.1,-.6));loose(trim,PLAIN,()=>ledge(f,c-3.6,c+3.6,14,.4,out>.5?1:.4));loose(GOLD,PLAIN,()=>block(f,c-2.6,c+2.6,12.3,13.5,(out>.5?.7:.1)+.04))
    for(const u of [-7,-5,5,7]){const [a,b]=f.at(c+u,-.6);P.people([a,11.5,b],2.3,f.turn+90,{ink:trim,group:Math.abs(u)<6})}}
  loose('#d8ccb0',PLAIN,()=>k.lid(ring(W-.4,-V+.4,V-.4),11.55))
  for(const s of [-1,1])m.vase(L(s*2.6,0)[0],14.4,L(s*2.6,0)[1],1.9,{ink:trim});m.figure(L(0,0)[0],14.4,L(0,0)[1],2.2,{ink:trim,turn:102.4,arm:true})
}
function garnison(k,ground){
  // The tower that was built again, still without its hood.
  const {L,ring,sides}=place(-171.2,425.55,190.9),y=ground(-171,440),ink='#c0a288',trim='#ded3b9',m=mason(k,{stone:trim,trim}),{block,ledge,loose}=m,W=6.2,V=6.6
  k.using({ink,kind:BRICK},()=>{k.solid(ring(9.7,-8.3,8.4),y-1,26.6);k.solid(ring(W,-V,V),26,57)})
  const low=sides(9.7,-8.3,8.4),high=sides(W,-V,V)
  low.forEach((f,i)=>{const c=f.long/2;loose(trim,PLAIN,()=>{block(f,0,f.long,y-.5,y+1.6,.3);ledge(f,0,f.long,13.8,.6,.4);ledge(f,0,f.long,25.6,1,.7)});for(const u of [1,3.6,f.long-3.6,f.long-1])for(const [a,b] of [[y+1.6,13.7],[14.6,25.5]])m.pilaster(f,u,a,b,{w:1,out:.32,ink:trim,step:1.1})
    m.dress(f,[[16.2,[c],{n:1,w:2.4,h:6.4,over:true,bars:[3,6]}],[y+3.2,i?[c]:[],{n:1,w:2.2,h:6.6,over:true,bars:[3,6]}]]);if(!i){loose('#5b4331',PLAIN,()=>block(f,c-1.5,c+1.5,y,y+5.6,.1));loose(trim,PLAIN,()=>{m.arch(f,c,y,y+5.6,1.5,.5,.3,10);block(f,c-2.6,c+2.6,y+7.7,y+8.3,.6)})}m.balustrade(f,0,f.long,26.6,{step:.7,out:-.2})})
  high.forEach(f=>{const c=f.long/2;loose(trim,PLAIN,()=>{for(const [a,h,o] of [[27.6,.5,.25],[41.2,.8,.5],[42.4,.4,.2],[55.6,1.1,.8]])ledge(f,0,f.long,a,h,o)});for(const u of [.8,2.6,f.long-2.6,f.long-.8])for(const [a,b] of [[28.2,41.1],[42.8,55.5]])m.pilaster(f,u,a,b,{w:.95,out:.3,ink:trim,step:1.1})
    m.dress(f,[[30.6,[c],{n:1,w:2.3,h:7.6,over:true}],[45,[c],{n:1,w:2.3,h:7.6,over:true}]]);loose('#6f6a60',PLAIN,()=>{for(const a of [30.6,45])for(let i=1;i<10;i++)block(f,c-1.1,c+1.1,a+i*.68,a+i*.68+.14,.12)});m.balustrade(f,0,f.long,57,{step:.7,out:-.2})})
  k.using({ink:'#c9c3b4',kind:PLASTER},()=>k.solid(ring(3,-3.3,3.3),56.9,60.6))
}
function waisen(k){
  // The open round temple on the stair hall of the orphanage, with gilded Caritas.
  const x=-367.9,z=305.6,trim='#e6dcc2',m=mason(k,{stone:trim,trim,roof:'#5d6a68'});k.using({ink:trim,kind:PLASTER},()=>{k.cone(x,z,5.4,5.4,19.5,23.8,24);k.cone(x,z,5.6,5.8,23.5,24.1,24);k.cone(x,z,4.7,4.8,29.6,30.8,24)});ringOf(k,x,z,4.2,8,24.1,29.7,.36,trim)
  m.cupola(x,z,[[4.6,30.8],[4.3,32.4],[3.3,34],[1.9,35.1],[.8,35.6]],{n:16,ink:'#5d6a68',kind:PLAIN});k.using({ink:trim,kind:PLAIN},()=>k.cone(x,z,.8,.7,35.5,36.4,10));m.figure(x,36.4,z,2.6,{ink:GOLD,turn:281})
}
function paul(k){
  // Upper part of the bell tower of St Peter and Paul, an open storey under a pointed roof.
  const {L,ring,sides}=place(213.5,-187,281.5),ink='#cda97a',trim='#d9bd92',m=mason(k,{stone:trim,trim,roof:'#6e7a78'}),W=3.75
  k.using({ink,kind:BRICK},()=>k.solid(ring(W,-W,W),-1.5,45));for(const f of sides(W,-W,W)){m.dress(f,[[8,[f.long/2],{n:1,w:1.2,h:3.4}],[18,[f.long/2],{n:2,w:.9,h:2.8,gap:.4}],[27,[f.long/2],{n:2,w:1,h:3.2,gap:.4}],[36.4,[f.long/2],{n:3,w:1.25,h:5,gap:.45}]]);for(const y of [15.6,25,34.6,44.2])m.frieze(f,0,f.long,y)}
  k.using({ink:'#6e7a78',kind:SLATE},()=>{const c=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>L(a*(W+.4),b*(W+.4)));for(let i=0;i<4;i++){const [p,q]=[c[i],c[(i+1)%4]];k.tri([p[0],44.6,p[1]],[q[0],44.6,q[1]],[213.5,57.6,-187],[[0,0],[8,0],[4,14]])}});m.finial(213.5,57.4,-187,3)
}
const named=[[nikolai,'St Nicholas','St. Nikolai','Built from 1830 to 1837 to a design by Karl Friedrich Schinkel; the dome followed by 1850. Burnt out in 1945 and consecrated again in 1981.','Nach Entwurf von Karl Friedrich Schinkel 1830 bis 1837 errichtet, die Kuppel folgte bis 1850. 1945 ausgebrannt, 1981 wieder geweiht.'],
  [rathaus,'Old Town Hall','Altes Rathaus','Built from 1753 to 1755. On its tower a gilded Atlas carries the globe.','1753 bis 1755 gebaut. Auf dem Turm trägt ein vergoldeter Atlas die Weltkugel.'],
  [obelisk,'Obelisk','Obelisk','Set up from 1753 to 1755 after a design by Georg Wenzeslaus von Knobelsdorff, and built again in 1978 and 1979.','1753 bis 1755 nach Entwurf von Georg Wenzeslaus von Knobelsdorff aufgestellt, 1978 und 1979 erneuert.'],
  [fortuna,'Fortuna Gate','Fortunaportal','The gate of the City Palace of 1701, pulled down with it and the first part to be built again, from 2000 to 2002.','Das Tor des Stadtschlosses von 1701, mit ihm abgerissen und als erster Teil von 2000 bis 2002 wieder aufgebaut.'],
  [french,'French Church','Französische Kirche','Built from 1751 to 1753 for the Huguenots of the town, an oval hall under a dome.','1751 bis 1753 für die Hugenotten der Stadt gebaut, ein ovaler Saal unter einer Kuppel.'],
  [nauen,'Nauen Gate','Nauener Tor','Built in 1754 and 1755 after an idea of Frederick the Great, one of the first buildings on the continent in Gothic style again. Its present form dates from 1867 to 1869.','1754 und 1755 nach einer Idee Friedrichs des Großen gebaut, eines der ersten Bauwerke der Neugotik auf dem Kontinent. Die heutige Form stammt von 1867 bis 1869.'],
  [jaeger,"Hunter's Gate",'Jägertor','The oldest gate of the town that still stands, from 1733, with a stag and hounds.','Das älteste erhaltene Stadttor, von 1733, mit einem Hirsch und Hunden.'],
  [brandenburger,'Brandenburg Gate','Brandenburger Tor','A triumphal arch of 1770 after the Seven Years’ War, older than its namesake in Berlin. The two fronts are by two architects: Carl von Gontard towards the town, Georg Christian Unger towards the country.','Ein Triumphbogen von 1770 nach dem Siebenjährigen Krieg, älter als sein Berliner Namensvetter. Die beiden Fronten stammen von zwei Architekten: Carl von Gontard zur Stadt, Georg Christian Unger zum Land.'],
  [garnison,'Garrison Church, tower','Garnisonkirche, Turm','The church of 1731 to 1735 burnt out in 1945 and was removed in 1968. Its tower was built again from 2017 to 2024 up to the platform at 57 metres; the hood is still missing here.','Die Kirche von 1731 bis 1735 brannte 1945 aus und wurde 1968 beseitigt. Der Turm entstand von 2017 bis 2024 neu, bis zur Plattform in 57 Metern Höhe; die Haube fehlt hier noch.'],
  [waisen,'Military Orphanage','Militärwaisenhaus','Founded in 1722, in its present form from 1771 to 1777. The round temple on top was built again by 2004.','1722 gegründet, in heutiger Form von 1771 bis 1777. Der Rundtempel auf dem Dach wurde bis 2004 wieder errichtet.'],
  [paul,'St Peter and Paul','St. Peter und Paul','Catholic church, built from 1867 to 1870 at the end of Brandenburger Straße.','Katholische Kirche, 1867 bis 1870 am Ende der Brandenburger Straße gebaut.']]
/** Measured bodies that are drawn by hand here: a place inside each, and how high it is at least where others lie in the same place. */
const HAND=[[313.5,336.6],[306.4,310.6],[330.3,331.1],[296.6,342.2],[320.6,360],[337.4,348.7],[301.4,360.5],[325.5,312.8],[289.6,324.6],[380,372.9],[295.8,416.7],[431.9,-139.2],[433.8,-128.6],[93.5,-464.9],[121.7,-464.1],[100.9,-461.2],[113.65,-461],[-249.2,-360.7],[-558.1,-27],[-562.2,-26],[-565,-26],[-561,-20],[-563,-32],[-171.2,425.6],[-367.8,305.8,30],[213.5,-187,40]]
export const byHand=b=>HAND.some(([x,z,high=0])=>b.top>high&&b.foot.some(r=>within(r,x,z)))
export function landmarks(k,ground){for(const [draw,en,de,a,b] of named)k.using({item:{name:[en,de],text:[a,b]}},()=>draw(k,ground))}
