import {ARCADE,BLOCKS,SHINGLES,back,box,column,extrude,lid,put,side,skirt} from './cityModel.js'
import {arched,at2,balusters,face,flat,four,mould,move,pieces,pull,rail,range,tau,turned,urn} from './stonework.js'
import {entablature,figure,lathe,light,open,rect,ring,walls} from './terraceHouses.js'

// The church of the Holy Cross, rebuilt from 1764 to 1800 after the Prussian fire. Outline, ridge and the stages of the tower
// follow the state survey's 3D model (GeoSN, LoD2), the orders and openings two photographs of about 1960, when the outer walls
// stood as before. The east end and the doors are simplified.
const EAVE=[[0,-3.2],[.15,-3.1],[.15,-2.3],[.05,-2.2],[.05,-1],[.35,-.8],[1.1,-.25],[1.2,.15],[-.4,.2]],GREEN=[.42,.55,.46],GOLD='gilt'
const pilaster=(m,g,a,w,y0,y1,ink,out=.35)=>{box(m,g,a-w,a+w,-.1,out,y0,y1-1,ink);box(m,g,a-w-.15,a+w+.15,-.1,out+.2,y1-1,y1,ink);box(m,g,a-w-.12,a+w+.12,-.1,out+.15,y0,y0+.5,ink)}

export function kreuzkirche(m,f,y,h,ink){
  const bow=range(9,i=>{const t=(i/8-.5)*Math.PI;return [21+10.9*Math.cos(t),-20*Math.sin(t)]}),wall=22.4
  // Seen from outside: along the south side to the east, round the choir, back along the north side.
  const south=[[-27.2,20],[-9.6,20],[-9.6,22.9],[5.2,22.9],[5.2,20],[21,20]],north=south.map(([a,b])=>[a,-b]).reverse(),points=[...south,...bow.slice(1,-1),...north,[-27.2,20]]
  const rows=[[2.6,6.6,1.1,false,.6],[9.4,17.6,1.45,true]]
  walls(m,f,points,y,wall,ink,rows,{step:5.2,belts:[7.4],skip:k=>k===points.length-2});mould(m,f,points,y+wall+.6,EAVE,ink)
  for(const {g,l} of pieces(f,points)){if(l>6){const n=Math.max(1,Math.floor(l/5.2));for(let i=0;i<=n;i++)pilaster(m,g,Math.min(l/2-.8,Math.max(-l/2+.8,-l/2+l*i/n)),.62,y+1.6,y+19.4,ink);rail(m,g,l,y+wall+.9,ink)}}
  extrude(m,{ring:points.slice(0,-1).map(([a,b])=>at2(f,a,b)),holes:[]},y+wall+.3,y+wall+.8,ink,GREEN)
  // Gables over the middle of both long sides.
  for(const s of [1,-1]){const g=move(s>0?f:back(f),s*-2.2,22.9),e=flat(g,.5),t=y+wall+.7;face(m,e,[[-7.4,t],[7.4,t],[0,t+4.6]],[],ink);pull(m,e,[[-8,0],[0,4.9],[8,0]],[[0,t],[.7,t+.1],[.7,t+.7],[-5,t+.8]],ink,GREEN);for(const a of [-3,-1,1,3])figure(m,g,a,.7,t,3-Math.abs(a)*.5,ink)}
  // The great roof, with small windows in it.
  const a0=-15,a1=30,w=17.6,top=y+37.6,foot=y+wall+1,q=(a,b,v)=>put(f,a,b,v),c=2,d=17
  for(const s of [1,-1])m.quad(q(-s>0?a1:a0,s*w,foot),q(-s>0?a0:a1,s*w,foot),q(-s>0?a0+c:d,0,top),q(-s>0?d:a0+c,0,top),GREEN,SHINGLES,45,22)
  m.tri(q(a1,w,foot),q(a1,-w,foot),q(d,0,top),GREEN,SHINGLES+.1,[0,0],[35,0],[17,20]);m.tri(q(a0,-w,foot),q(a0,w,foot),q(a0+c,0,top),GREEN,SHINGLES+.1,[0,0],[35,0],[17,20])
  for(const g of [f,back(f)])for(const a of [-8,0,8,16]){const b=g===f?a:-a;if(a>14)continue;box(m,move(g,b,0),-.8,.8,8,12.6,y+27.4,y+29.2,GREEN);m.quad(...[[-.6,27.6],[.6,27.6],[.6,28.9],[-.6,28.9]].map(([u,v])=>put(g,b+u,12.65,y+v)),'shade')}
  // The front on the Altmarkt: its middle comes forward with six columns and three doors.
  {const g=move(back(turned(f,-Math.PI/2)),0,27.2),at=flat(g,3.55);box(m,g,-9.6,9.6,-1,3.5,y-skirt,y+wall,ink,ink,BLOCKS,1.5,.62);mould(m,g,rect(-9.6,9.6,-1,3.5),y+wall+.6,EAVE,ink);box(m,g,-10.6,10.6,2,6,y-skirt,y+1.5,ink)
    for(const a of [-9,-6.4,-2.7,2.7,6.4,9])column(m,...at2(g,a,4.6),.75,y+1.5,y+19.4,ink,14,true);box(m,g,-10,10,3,5.5,y+19.4,y+wall+.6,ink);mould(m,g,rect(-10,10,2,5.5),y+wall+.6,EAVE,ink);rail(m,move(g,0,5.4),20,y+wall+.9,ink)
    for(const a of [-4.55,0,4.55]){m.quad(at(a-1.2,y+1.5,0),at(a+1.2,y+1.5,0),at(a+1.2,y+7.2,0),at(a-1.2,y+7.2,0),[.26,.18,.12]);const r=arched(a,1.25,y+9.6,y+17.4);for(let i=1;i<r.length-1;i++)m.tri(at(...r[0],0),at(...r[i],0),at(...r[i+1],0),'shade');box(m,g,a-1.7,a+1.7,3.4,4,y+7.5,y+8.1,ink)}
    for(let i=0;i<5;i++)box(m,g,-10.2-i*.3,10.2+i*.3,5,6.4+i*.45,y-.2-(i===4?1:0),y+1.4-i*.28,ink)
    for(const s of [-1,1])for(const a of [13.2,17.4]){const e=flat(g,0),r=arched(s*a,1.2,y+9.4,y+17.2);for(let i=1;i<r.length-1;i++)m.tri(e(...r[0],-.05),e(...r[i],-.05),e(...r[i+1],-.05),'shade');pilaster(m,g,s*(a+2.1),.6,y+1.6,y+19.4,ink)}
    for(const a of [-9,-2.7,2.7,9])figure(m,g,a,4.6,y+wall+1.9,3.2,ink)}
  // The tower: a base, two open storeys with columns, clocks between them, a dome, a lantern and the gilt point.
  const t=move(f,-21.2,-.4),x=at2(t,0,0);box(m,t,-8.4,8.4,-8.4,8.4,y+wall,y+27.4,ink,ink,BLOCKS,1.5,.62);mould(m,t,rect(-8.4,8.4,-8.4,8.4),y+27.2,[[0,-.6],[.5,-.1],[.6,.3],[-.3,.35]],ink)
  open(m,t,7.2,y+27.6,y+42.4,2.3,ink,{r:.72,sill:1.6,deep:1.6});entablature(m,t,7.4,y+42.4,2.6,ink)
  box(m,t,-6.6,6.6,-6.6,6.6,y+45,y+50.6,ink,ink,BLOCKS,1.5,.62);for(const g of four(t)){const e=flat(g,6.66),k=24,v=y+47.9;for(let i=0;i<k;i++){const p=(r,j)=>e(r*Math.cos(j/k*tau),v+r*Math.sin(j/k*tau),0);m.tri(e(0,v,0),p(1.75,i),p(1.75,i+1),[.86,.83,.74]);const o=(r,j)=>e(r*Math.cos(j/k*tau),v+r*Math.sin(j/k*tau),-.14);m.quad(o(1.75,i),o(2.05,i),o(2.05,i+1),o(1.75,i+1),GOLD)}m.quad(e(-.09,v-.1,-.05),e(.09,v-.1,-.05),e(.05,v+1.5,-.05),e(-.05,v+1.5,-.05),'shade');m.quad(e(-.1,v-.09,-.05),e(1.1,v+.4,-.05),e(1.05,v+.5,-.05),e(-.1,v+.09,-.05),'shade')}
  mould(m,t,rect(-6.6,6.6,-6.6,6.6),y+50.4,[[0,-.6],[.6,-.1],[.7,.3],[-.3,.35]],ink);for(const g of four(t))balusters(m,g,-6.4,6.4,6.5,y+50.7,1.2,ink);for(const u of [-1,1])for(const v of [-1,1])urn(m,t,u*6.2,v*6.2,y+51.9,2.6,ink)
  open(m,t,5.1,y+50.7,y+65.4,1.65,ink,{r:.52,sill:1.2,deep:1.3});entablature(m,t,5.3,y+65.4,2.2,ink);for(const u of [-1,1])for(const v of [-1,1])urn(m,t,u*4.9,v*4.9,y+67.6,2.2,ink)
  lathe(m,...x,[[4.6,y+67.6],[4.6,y+69.6,ink],[5,y+70,ink],[4.5,y+70.3,ink],...range(6,i=>{const v=(i+1)/6*1.1;return [4.4*Math.cos(v),y+70.3+6.6*Math.sin(v),ink]}),[2.3,y+77,ink]],20);for(let i=0;i<4;i++){const g=turned(t,i*Math.PI/2),e=flat(g,4.25);box(m,g,-.8,.8,2.6,4.2,y+71.4,y+73.6,ink);m.quad(e(-.5,y+71.7,0),e(.5,y+71.7,0),e(.5,y+73.2,0),e(-.5,y+73.2,0),'shade')}
  for(let i=0;i<8;i++){const v=(i+.5)/8*tau;column(m.posts||m,x[0]+2*Math.cos(v),x[1]+2*Math.sin(v),.24,y+77,y+81.6,ink,8)}
  lathe(m,...x,[[1.5,y+77],[1.5,y+81.4,'shade']],12);lathe(m,...x,[[2.6,y+81.6],[2.6,y+82.1,ink],[2.1,y+82.6,GREEN],[1.7,y+84,GREEN],[.8,y+85.4,GREEN],[.5,y+86.6,GREEN],[.75,y+87.2,GOLD],[.5,y+88,GOLD],[.28,y+88.4,GOLD],[.06,y+h-1.8,GOLD],[.5,y+h-1.2,GOLD],[.5,y+h-.6,GOLD],[0,y+h,GOLD]],12)
}
