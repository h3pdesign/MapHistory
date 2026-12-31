import {PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {axes} from './axes.js'
import {arc,ASHLAR,BRICK,COBBLE,DARK,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,TILES,WOOD,within} from './kit.js'

// Drawn by hand: plan and roofs after the survey of Mecklenburg-Vorpommern, storeys and windows measured in photographs whose cameras were
// solved with it. u runs from the town side to the court, v towards the garden in the south; heights are metres over 10. The court lies at 8.
const WALL='#dccba2',STONE='#d3c39b',PALE='#ded0ab',SHADE='#b7a57c',LIME='#e8dbb6',GREY='#bdb3a2',TILE='#a4543c',COPPER='#7fae9d',GREEN='#5f8f80',DARKCAP='#4c5a5a',BRICKS='#b07a64',BOX='#4d6334',HEDGE='#47652f',GOLD='#d9a534',SEA=-3.6
const P=axes(0,0,-35.6),{L,W,at,box,own}=P,line=(...q)=>q.map(o=>L(...o))

// The garden south of the palace: nine beds in a frame of hornbeam, water around them.
const MOAT=[[-84,103],[-77,106],[-77,191],[56,191],[55,150],[51,125],[50,82],[62,85],[81,86],[79,118],[71,140],[64,190],[62,204],[-85,207]]
const COLS=[[-48.6,13.4],[-14.7,14.4],[19.2,13.4]],ROWS=[[82.6,16.2],[120.6,16.2],[157.8,14.8]]
/** What lies at a place of the parterre: 1 gravel, 0 a planted bed. */
function parterre(u,v){
  for(const [i,[a,w]] of COLS.entries())for(const [j,[b,h]] of ROWS.entries()){
    const s=(u-a)/w,t=(v-b)/h,x=Math.abs(s),y=Math.abs(t);if(x>1||y>1)continue
    if(i===1&&j===1)return x*w<6&&t>-.72&&t<.36&&(t<-.1?x*w<(t+.72)*9.6:Math.hypot(x*w,(t+.1)*h)<6.2)?0:1
    const g=1.1;if(x*w<g+.4||y*h<g)return 1
    if(i===1)return Math.abs(y-x)*w<1.6?1:0
    if(Math.abs(x-y)*w<1.5&&j!==1||j===1&&Math.abs(x+y-1.05)*w<1.6)return 1
    return j!==1&&Math.abs(Math.hypot(x,y)-.96)*w<.9?1:0
  }
  return 1
}
const garden=(u,v)=>u>-64&&u<33&&v>60&&v<175
function path(u,v,now){
  if(garden(u,v))return parterre(u,v)
  if(u>-10&&u<41&&v>-15&&v<16)return 1
  if(u>-30&&u<48&&v>14&&v<60||u>-66&&u<=-28&&v>-1&&v<60)return Math.abs(v-57)<1.8||Math.abs(u+15)<1.6&&v>42||u>43&&u<46.5?1:0
  if(u>-66&&u<-28&&v>-40&&v<-9)return Math.abs(v+30-.3*(u+45))<1.5?1:0
  return now
}

function more(k,ground,p,data){
  const paved=data.around?.paved;if(paved)for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const [a,b]=own(((j+.5)/PAVED-.5)*SIDE,((i+.5)/PAVED-.5)*SIDE);if(a>-86&&a<60&&b>-42&&b<180)paved[i*PAVED+j]=path(a,b,paved[i*PAVED+j])}
  const m=carpenter(k,{stone:STONE,trim:STONE,roof:TILE,bar:'#eef0ee'}),{loose,block,arch,pane,figure}=m
  const S=scrollwork(k,m,ground,{wall:WALL,trim:STONE,tile:TILE,slate:DARKCAP}),{u,item,wall,roof,up,tip}=S,bare={under:false,over:false}
  const lit=(f,c,y,w,h,kind='segment',deep=.34)=>pane(f,c,y,w,h,{kind,back:'pane',frame:0,deep,bars:[w>2?4:w>1?2:1,Math.max(2,Math.round(h/.65))]})
  const rim=(f,c,y,w,h,ink=STONE,t=.18)=>loose(ink,PLAIN,()=>{block(f,c-w/2-t,c-w/2,y,y+h-.1,.08);block(f,c+w/2,c+w/2+t,y,y+h-.1,.08);const n=5,q=i=>{const a=-1+2*i/n;return spot(f,c+a*(w/2+t/2),.04,y+h-w*.2*a*a+t/2)};for(let i=0;i<n;i++)k.beam(q(i),q(i+1),.09,t);block(f,c-w/2-t-.08,c+w/2+t+.08,y-.2,y,.16)})
  /** Rough blocks laid around the windows of the first main floor. */
  const rays=(f,c,y,w,h)=>loose(PALE,PLAIN,()=>{for(let i=0,b=y;b<y+h-.45;b+=.42,i++)for(const s of [-1,1]){const l=i%2?.62:.4,e=c+s*(w/2+.02),d=e+s*l;block(f,Math.min(e,d),Math.max(e,d),b,b+.32,.13)}const n=9;for(let i=0;i<n;i++){const a=-1+2*(i+.5)/n,l=i%2?.62:.8;k.beam(spot(f,c+a*w*.5,.06,y+h-w*.2*a*a+.04),spot(f,c+a*(w*.5+.42),.06,y+h-w*.2*a*a+.04+l*(1-.25*Math.abs(a))),.14,w/n*.72)}})
  /** Rough blocks in courses between two heights, but not in the holes [left, right, foot, top]. */
  const rough=(f,y0,y1,holes=[],{s=.74,l=1.7,ink=PALE,o=.12}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.3;y+=s,i++){const t=Math.min(y1,y+s-.1);for(let a=i%2?-l/2:0;a<f.long;a+=l){let parts=[[Math.max(0,a),Math.min(f.long,a+l-.1)]];for(const h of holes)if(h[2]<t&&h[3]>y)parts=parts.flatMap(([c,d])=>d<=h[0]||c>=h[1]?[[c,d]]:[[c,h[0]],[h[1],d]]);for(const [c,d] of parts)if(d-c>.25)block(f,c,d,y,t,o)}}})
  /** The bands that run around the whole palace. */
  const bands=(f,{a=0,b=f.long,top=true,base=true}={})=>{
    const n=Math.max(1,Math.round((b-a)/.62)),e=(b-a)/n
    loose(STONE,PLAIN,()=>{if(base){block(f,a,b,8.25,8.6,.24);block(f,a,b,9.45,9.75,.2)}for(const [y,h,o] of [[13.5,.25,.16],[14.55,.32,.36],[19.25,.25,.14],[20,.3,.32]])block(f,a,b,y,y+h,o);if(top){block(f,a,b,23.35,23.55,.12);block(f,a,b,24.5,24.75,.52);block(f,a,b,24.75,25,.68)}})
    loose('#a2654c',PLAIN,()=>{block(f,a,b,14.87,14.93,.4);block(f,a,b,20.3,20.35,.36)})
    if(base)loose(PALE,PLAIN,()=>{for(let i=0;i<n;i++)k.beam(spot(f,a+(i+.1)*e,.06,8.72),spot(f,a+(i+.9)*e,.06,9.34),.16,.2)})
    if(top)loose(PALE,PLAIN,()=>{const q=Math.max(1,Math.round((b-a)/.6)),d=(b-a)/q;for(let i=0;i<q;i++)block(f,a+(i+.28)*d,a+(i+.72)*d,24.02,24.5,.42,0,.16)})
  }
  const slim=(f,c,y0,y1,w=.34)=>{block(f,c-w/2,c+w/2,y0,y1,.12);block(f,c-w/2-.07,c+w/2+.07,y0,y0+.25,.17);block(f,c-w/2-.07,c+w/2+.07,y1-.3,y1,.18)}
  /** A front of cellar, three storeys and cornice: windows [place, width], places along the wall; cellar: places of its small windows. */
  const outer=(f,list,{cellar=list.map(q=>q[0]),ops=[],a=0,b=f.long,top=true,lean=.1,ink=WALL,floors=[1,2,3],y1=25}={})=>{
    const out=[...ops],holes=[];for(const [c,w] of list){if(floors.includes(1)){out.push(...lit(f,c,10.1,w,2.65));rays(f,c,10.1,w,2.65)}if(floors.includes(2)){out.push(...lit(f,c,15.2,w,2.9));rim(f,c,15.2,w,2.9)}if(floors.includes(3)){out.push(...lit(f,c,20.55,w,2.5));rim(f,c,20.55,w,2.5)}}
    for(const c of cellar){out.push(...pane(f,c,5.9,.95,1.35,{frame:0,deep:.4,back:'dark',bars:null}),...pane(f,c,3.5,.8,1.05,{frame:0,deep:.4,back:'dark',bars:null}));holes.push([c-.62,c+.62,5.7,7.4],[c-.5,c+.5,3.35,4.7]);loose(STONE,PLAIN,()=>block(f,c-.7,c+.7,7.3,7.5,.26))}
    wall(f,y1,out,{ink,kind:ASHLAR});rough(f,Math.max(S.low(f)+1.6,.6),8.2,holes);bands(f,{a,b,top})
    const cs=[a-.2,...list.flatMap(([c,w])=>[c-w/2,c+w/2]),b+.2];loose(PALE,PLAIN,()=>{for(let i=0;i<cs.length;i+=2){const l=cs[i+1]-cs[i];if(l>1.15){slim(f,cs[i]+.42,20.35,23.4,.26);if(l>1.7)slim(f,cs[i+1]-.42,20.35,23.4,.26)}}})
  }
  const lathe=(x,z,list,n=16,ink=COPPER,kind=IRON,soft)=>u({ink,kind,...soft===false?{}:{loose:'roof'}},()=>{for(let i=1;i<list.length;i++){const [a,y]=list[i-1],[b,h]=list[i];if(h>y+.001)k.cone(x,z,a,b,y,h,n,bare)}})
  /** An open lantern: posts around a dark core. */
  const lantern=(x,z,r,y0,y1,n=8,ink=COPPER)=>{u({ink:'#39454a',kind:DARK},()=>k.cone(x,z,r*.8,r*.8,y0,y1,n));loose(ink,PLAIN,()=>{k.cone(x,z,r*1.12,r*1.12,y0,y0+.35,n);k.cone(x,z,r*1.2,r*1.2,y1-.3,y1,n);for(const q of arc(x,z,r*.92,0,360,n))k.cone(q[0],q[1],r*.15,r*.15,y0,y1,6)})}
  /** The walls of a tower over a ring: draw(face, number) for each side. */
  const around=(ring,x,z,draw)=>ring.forEach((q,i)=>{const r=ring[(i+1)%ring.length],f=F(q,r),c=f.at(f.long/2);draw((c[0]-x)*f.n[0]+(c[1]-z)*f.n[1]>0?f:F(r,q),i)})
  /** A slender round turret before a wall with a pointed cap: at(u, v), to: the side it looks to in degrees of its own frame. */
  function turret(a,b,{r=1.3,eaves=25.4,top=29.3,ink=COPPER,face:to=270,y0,panes=true}={}){
    const [x,z]=L(a,b),low=y0??ground(x,z)-1.5,bearing=to-35.6
    around(arc(x,z,r,0,360,12),x,z,(f,i)=>{const c=f.at(f.long/2),d=((Math.atan2(c[0]-x,-(c[1]-z))*57.2958-bearing+540)%360)-180,sees=Math.abs(d)<16
      wall(f,eaves,sees&&panes?[[10.2,2.3],[15.4,2.5],[20.7,2.2]].flatMap(([y,h])=>lit(f,f.long/2,y,.56,h,'round')):sees?[...pane(f,f.long/2,15.8,.4,1.2,{frame:0,back:'dark',bars:null}),...pane(f,f.long/2,10.8,.3,.7,{frame:0,back:'dark',bars:null})]:[],{ink:WALL,y0:low})})
    loose(STONE,PLAIN,()=>{for(const [y,h,o] of [[8.25,.35,.18],[9.45,.3,.14],[13.5,.25,.12],[14.55,.32,.26],[19.25,.25,.12],[20,.3,.24],[23.35,.2,.1],[eaves-.45,.45,.34]])k.cone(x,z,r+o,r+o,y,y+h,14)})
    loose(PALE,PLAIN,()=>{for(let y=Math.max(low+2,1);y<8;y+=.74)k.cone(x,z,r+.1,r+.1,y,y+.6,14)})
    lathe(x,z,[[r+.5,eaves],[r+.28,eaves+.35],[.62,eaves+(top-eaves)*.6],[.05,top]],12,ink);tip(x,top-.15,z,1)
  }
  const chimney=(a,b,y0,y1,w=.6,d=.6,ink=GREY,rich=true)=>{u({ink,kind:PLASTER,loose:'roof'},()=>k.solid(box(a-w,a+w,b-d,b+d),y0,y1));loose(STONE,PLAIN,()=>{k.solid(box(a-w-.15,a+w+.15,b-d-.15,b+d+.15),y1-1.4,y1-1.15);k.solid(box(a-w-.2,a+w+.2,b-d-.2,b+d+.2),y1,y1+.22);if(rich)for(const s of [-1,1])for(const t of [-1,1]){const [x,z]=L(a+s*w,b+t*d);k.cone(x,z,.2,.05,y1+.2,y1+.9,5)}})}
  const rail=(f,a,b,y,o,h=.95,n=6)=>loose(PALE,PLAIN,()=>{block(f,a,b,y,y+.14,o,o-.3);block(f,a,b,y+h-.14,y+h,o+.04,o-.34);for(let c=a+.3;c<b-.1;c+=.36){const [x,z]=f.at(c,o-.15);k.cone(x,z,.11,.07,y+.14,y+h-.14,5,bare)}for(let i=0;i<=n;i++){const c=a+(b-a)*i/n;block(f,Math.max(a,c-.2),Math.min(b,c+.2),y,y+h,o+.02,o-.32)}})
  const column=(f,c,o,r,y0,y1,ink=STONE)=>{const [x,z]=f.at(c,o);loose(ink,PLAIN,()=>{k.solid([f.at(c-r*1.4,o+r*1.4),f.at(c+r*1.4,o+r*1.4),f.at(c+r*1.4,o-r*1.4),f.at(c-r*1.4,o-r*1.4)],y0,y0+r);k.cone(x,z,r,r*.84,y0+r,y1-r*.8,12,bare);k.cone(x,z,r*.9,r*1.3,y1-r*.8,y1-r*.3,10);k.solid([f.at(c-r*1.35,o+r*1.35),f.at(c+r*1.35,o+r*1.35),f.at(c+r*1.35,o-r*1.35),f.at(c-r*1.35,o-r*1.35)],y1-r*.3,y1)})}

  // West wing and gate.
  item(['West front','Westfront'],['The show side towards the town, begun in 1558 by Franz Parr from an Italian family of builders. Everything is plaster on brick: the blocks, the bands and the columns only look like stone.','Die Schauseite zur Stadt, 1558 von Franz Parr aus einer italienischen Baumeisterfamilie begonnen. Alles ist Putz auf Ziegeln: Quader, Bänder und Säulen sehen nur wie Stein aus.'],()=>{
    outer(W('w',1,18.4,-24),[[5.5,2.35],[11.9,2.5]],{cellar:[4.6,10.8,14.6]});outer(W('w',-24.4,-12.3,-24),[[3.6,1.5],[7.4,2.3]])
    for(const b of [-14.1,2.6])turret(-24.5,b);turret(-24.7,17.6)
    roof([[at(-24.9,-29.3,24.7),at(-24.9,20,24.7),at(-17,27,33.8),at(-17,-29.3,33.8)],[at(-9.2,-29.3,24.7),at(-9.2,14,24.7),at(-17,27,33.8),at(-17,-29.3,33.8)]]);loose('#8f4a35',PLAIN,()=>k.beam(at(-17,-29.3,33.85),at(-17,27,33.85),.4,.22))
    chimney(-20.4,8.6,27,35.6,.5,.62);chimney(-19.6,4.4,28,37,.75,.6,'#8c8377');chimney(-13,-9,28,36,.5,.5,'#8c8377');chimney(-13,8,28,35.6,.5,.5,'#8c8377')
    const g=W('n',-24,-10,-29.1);u({ink:WALL,kind:PLASTER},()=>k.polygon([[0,24.8],[g.long,24.8],[7,33.7]].map(([c,y])=>spot(g,c,0,y))));wall(g,25,[...lit(g,5,15.2,1.5,2.9),...lit(g,5,20.55,1.5,2.5),...lit(g,9,15.2,1.5,2.9),...lit(g,9,20.55,1.5,2.5),...lit(g,7,27.4,1,1.5)],{ink:WALL});bands(g)
    for(let i=0;i<16;i++)for(const [s,y] of [[24.6,26.4],[22.6,28.8],[20.4,31.2]])if((i*3+Math.round(y))%2){const o=-28+i*2.7;if(o<18&&!(o>-13&&o<2))loose('#6d8790',PLAIN,()=>{const [x,z]=L(-s,o);k.beam([x,y-.35,z],[...L(-s+.5,o)].reduce((q,v,j)=>j?[...q,v]:[v,y+.24],[]),.5,.12)})}
  })
  item(['Gate','Torrisalit'],['The gate storey stands out from the front. Columns carry small open corners on two floors, above them rises the attic with its clock lantern. The arch leads through a stuccoed vault to the court.','Der Torbau tritt aus der Front hervor. Säulen tragen in zwei Geschossen kleine offene Ecken, darüber steigt der Aufbau mit der Uhrlaterne auf. Der Bogen führt durch ein stuckiertes Gewölbe in den Hof.'],()=>{
    const f=W('w',-12.6,1.3,-26.2),a=f.of(-4.3),d=f.of(-9.1),w3=[-9,-5.5,-2.6].map(f.of),top=30.2
    const ops=[[f.at(a),6.1,'round',3.4,4.4,7,'dark'],[f.at(d),6.1,'round',1.15,3.1,.6,'door'],...w3.flatMap((c,i)=>[...lit(f,c,20.75,i===1?1.65:1.55,2.7),...lit(f,c,15.3,1.55,2.9)]),...[1.45,12.45].flatMap(c=>[[f.at(c),15.2,'rect',1.35,3.9,.9,'wall'],[f.at(c),20.5,'rect',1.35,3.1,.9,'wall']])]
    wall(f,25,ops,{ink:WALL,kind:ASHLAR});rough(f,1.2,5.4);rough(f,6.2,13.2,[[a-2.4,a+2.4,0,11.4],[d-1.1,d+1.1,0,10.5],[a-.9,a+.9,11,13.4]],{l:1.9,s:.7});bands(f,{base:false})
    for(const c of w3){rim(f,c,20.75,1.6,2.7);rim(f,c,15.3,1.55,2.9)}
    loose(PALE,PLAIN,()=>{const n=13;for(let i=0;i<n;i++){const t=(i+.5)/n*Math.PI,q=(r)=>spot(f,a-Math.cos(t)*r,.1,8.8+Math.sin(t)*r);k.beam(q(1.75),q(i%2?2.55:2.8),.24,.42)}for(let i=0;i<9;i++){const t=(i+.5)/9*Math.PI,q=r=>spot(f,d-Math.cos(t)*r,.08,8.62+Math.sin(t)*r);k.beam(q(.6),q(1.1),.18,.26)}arch(f,a,8.8,8.8,1.7,.22,.3,12);for(let y=6.1;y<8.7;y+=.66)for(const s of [-1,1]){block(f,a+s*2.2-.5,a+s*2.2+.5,y,y+.56,.24);block(f,d+s*.85-.25,d+s*.85+.25,y,y+.56,.18)}})
    // Arms over the arch, small round window over the door.
    loose(GREY,PLAIN,()=>{block(f,a-1.05,a+1.05,11.7,13.3,.16);k.polygon(Array.from({length:12},(_,i)=>spot(f,a+Math.cos(i*Math.PI/6)*.72,.24,12.5+Math.sin(i*Math.PI/6)*.72)));block(f,a-.3,a+.3,12.2,12.9,.34)});S.hole(f,d,10.6,.32,STONE)
    for(const c of [1.45,12.45]){for(const s of [-1,1]){column(f,c+s*.95,.5,.26,14.95,19.2,PALE);column(f,c+s*.95,.5,.24,20.4,23.9,PALE)}loose(STONE,PLAIN,()=>{for(const [y,h] of [[13.5,1.4],[19.2,1.15],[23.9,1.1]]){block(f,c-1.4,c+1.4,y,y+h,.85);block(f,c-1.5,c+1.5,y+h-.25,y+h,1.05)}});rail(f,c-.7,c+.7,14.95,.7,.8,1);rail(f,c-.7,c+.7,20.38,.7,.8,1)}
    loose(PALE,PLAIN,()=>{for(const c of [2.75,5.45,8.7,11.2])slim(f,c,20.4,23.4,.34)})
    for(const s of ['n','s']){const g=W(s,-26.2,-23.9,s==='n'?-12.6:1.3);wall(g,25,[],{ink:WALL,kind:ASHLAR});bands(g);rough(g,1.2,8.2)}
    // Attic with scrolls, hipped roof and lantern.
    const g=W('w',-10.6,-.4,-26),q=[-9,-5.5,-2.6].map(g.of);wall(g,top,q.flatMap(c=>lit(g,c,25.8,1.4,2.8,'round')),{ink:WALL,y0:24.9});loose(STONE,PLAIN,()=>{for(const c of q)arch(g,c,25.8,27.9,.7,.18,.12,8);for(const c of [.35,3.35,6.55,9.85]){slim(g,c-.2,25.1,28.9,.26);slim(g,c+.2,25.1,28.9,.26)}block(g,0,g.long,28.9,29.15,.2);block(g,-.3,g.long+.3,29.75,30,.5);block(g,-.45,g.long+.45,30,30.25,.7);for(let c=.2;c<g.long;c+=.6)block(g,c,c+.28,29.4,29.75,.4)})
    for(const s of [-1,1])u({ink:STONE},()=>{const c=s<0?0:g.long,r=[[0,25],[1.7,25],[1.75,25.5],[1.1,25.8],[.7,26.6],[.5,27.8],[0,28.4]].map(([x,y])=>[c+s*x,y]);for(const [o,i] of [[-.05,0],[-.5,1]]){const w=r.map(([x,y])=>spot(g,x,o,y));k.polygon((s>0)===!i?w:w.reverse())}})
    for(const s of ['n','s']){const e=W(s,-26,-17,s==='n'?-10.6:-.4);wall(e,top,[],{ink:WALL,y0:24.9});loose(STONE,PLAIN,()=>block(e,0,e.long,29.75,30.25,.5))}
    const A=[[-26.8,-11.4],[-15.8,-11.4],[-15.8,.4],[-26.8,.4]],B=[[-22.6,-7],[-19.8,-7],[-19.8,-4],[-22.6,-4]];roof(A.map((s,i)=>{const n=(i+1)%4;return [at(...s,30.1),at(...A[n],30.1),at(...B[n],36.4),at(...B[i],36.4)]}))
    const [x,z]=L(-21.2,-5.5);u({ink:'#4f6f68',kind:IRON},()=>k.solid(box(-22.8,-19.6,-7.1,-3.9),36.2,39.2));loose(COPPER,PLAIN,()=>{k.solid(box(-23.1,-19.3,-7.4,-3.6),36.2,36.6);k.solid(box(-23.3,-19.1,-7.6,-3.4),39.2,39.5)})
    for(const s of 'nsew'){const e=s==='n'||s==='s'?W(s,-22.8,-19.6,s==='n'?-7.1:-3.9):W(s,-7.1,-3.9,s==='w'?-22.8:-19.6);loose('#22282a',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>spot(e,1.6+Math.cos(i*Math.PI/8)*1.05,.12,37.8+Math.sin(i*Math.PI/8)*1.05))));loose(GOLD,IRON,()=>{for(let i=0;i<12;i++){const t=i*Math.PI/6,r=n=>spot(e,1.6+Math.cos(t)*n,.16,37.8+Math.sin(t)*n);k.beam(r(.75),r(.95),.05,.1)}k.beam(spot(e,1.6,.18,37.8),spot(e,1.6,.18,38.5),.05,.09);k.beam(spot(e,1.6,.18,37.8),spot(e,2.1,.18,37.5),.05,.09)})}
    lathe(x,z,[[2.6,39.5],[2.3,40],[1.5,40.7],[1.15,41.1]],8);lantern(x,z,1.05,41.1,42.6);lathe(x,z,[[1.3,42.6],[1.15,43],[.45,43.8],[.2,44.3],[.32,44.7],[.05,45.6]],8);tip(x,45.4,z,1.6)
  })

  // Pavilion with its gable, and the south wing.
  item(['Southern gable and corner tower','Südgiebel und Eckturm'],['The corner towards the garden: a gable in steps with columns and scrolls beside an eight-sided tower with an onion spire.','Die Ecke zum Garten: ein gestufter Giebel mit Säulen und Voluten neben einem achteckigen Turm mit Zwiebelhelm.'],()=>{
    const f=W('w',18.4,30.2,-27.6),at4=[[5.2,2.1],[9.8,2]]
    outer(f,at4,{cellar:[4.9,9.6],ops:[...lit(f,2,20.55,.95,2.5),...pane(f,2,15.2,.7,2.6,{frame:0,back:'dark',bars:[1,3]}),...pane(f,2,10.7,.4,1.1,{frame:0,back:'dark',bars:null})]});loose(PALE,PLAIN,()=>{block(f,1.2,2.8,12.2,13.2,.12);block(f,1.1,2.9,10,10.3,.16)})
    const s=W('n',-27.6,-24,18.4);wall(s,25,[],{ink:WALL,kind:ASHLAR});bands(s);rough(s,1.4,8.2)
    // Attic with pairs of small arched windows between columns.
    const e=W('w',20.4,30.2,-27.3),cs=[2.35,3.75,6.75,8.15];wall(e,29.6,cs.flatMap(c=>lit(e,c,25.7,.85,2.1,'round')),{ink:WALL,y0:24.9});for(const c of [.4,1.3,3.05,4.7,5.8,7.45,9.2])column(e,c,.18,.17,25.1,28.3,PALE);loose(STONE,PLAIN,()=>{block(e,0,e.long,28.3,28.6,.4);block(e,-.2,e.long+.2,29.3,29.6,.55);for(let c=.2;c<e.long;c+=.55)block(e,c,c+.25,29,29.3,.4)})
    u({ink:STONE},()=>{const r=[[0,25],[-2,25],[-1.9,25.6],[-1.1,26],[-.7,27],[-.4,28.4],[0,28.8]];for(const [o,i] of [[-.05,0],[-.5,1]]){const w=r.map(([c,y])=>spot(e,c,o,y));k.polygon(i?w:w.reverse())}})
    const n=W('n',-27.3,-22,20.4);wall(n,29.6,[],{ink:WALL,y0:24.9})
    const c=e.of(26);S.tiers(e,c,[[3.7,29.6,32.6],[2.3,32.6,35],[1.2,35,36.7]],{ink:WALL,trim:STONE,peak:1.5});for(const [q,y,h] of [[-2.7,29.8,2.4],[-1.5,29.8,2.4],[1.5,29.8,2.4],[2.7,29.8,2.4],[-1.4,32.8,1.8],[1.4,32.8,1.8]])column(e,c+q,.16,.15,y,y+h,PALE)
    loose('#363e45',DARK,()=>{block(e,c-.42,c+.42,30.2,31.7,.06);block(e,c-.3,c+.3,33.1,34.2,.06)})
    roof([[at(-27,20,29.4),at(-16,20,29.4),at(-16,26,34),at(-27,26,34)],[at(-27,31.6,29.6),at(-16,31.6,29.6),at(-16,26,34),at(-27,26,34)]])
    // The tower.
    const [x,z]=L(-26.1,34),ring=arc(x,z,4.7,22.5-35.6,382.5-35.6,8)
    around(ring,x,z,(g,i)=>{const [a,b]=own(...g.at(g.long/2)),hidden=a>-25&&b<34.5,w=g.long/2;if(hidden){wall(g,29.4,[],{ink:WALL});return}const open=Math.abs(b-34)<1||Math.abs(a+26.1)<1
      outer(g,open?[[w,1.3]]:[],{cellar:open?[w]:[],y1:29.4});if(!open)loose(PALE,PLAIN,()=>{block(g,w-1,w+1,10,13.1,.1);block(g,w-.75,w+.75,5.6,7.1,.2)})
      else{loose('#363e45',DARK,()=>{block(g,w-.6,w+.6,26,28.2,.03)});loose('#eef0ee',PLAIN,()=>{block(g,w-.03,w+.03,26,28.2,.06);block(g,w-.6,w+.6,27.3,27.37,.06)});loose(STONE,PLAIN,()=>arch(g,w,26,27.6,.62,.2,.14,8))}
      for(const c of [.35,g.long-.35])column(g,c,.14,.16,25.2,28.6,PALE);loose(STONE,PLAIN,()=>{block(g,-.1,g.long+.1,28.6,28.8,.3);block(g,-.2,g.long+.2,29.2,29.5,.6);for(let c=.2;c<g.long;c+=.55)block(g,c,c+.25,28.9,29.2,.42)})})
    lathe(x,z,[[5.3,29.5],[5.15,30],[4.6,30.8],[4.2,31.6],[3.4,32.9],[2.2,33.8],[1.6,34.2]],8,'#5b7f7c');loose(COPPER,PLAIN,()=>k.cone(x,z,5.4,5.4,29.45,29.62,8));lantern(x,z,1.35,34.2,36.6,8,'#4f6a66');lathe(x,z,[[1.75,36.6],[1.6,37],[.8,37.6],[1.2,38.2],[1.25,38.7],[.75,39.5],[.3,40.2],[.05,41.6]],8,'#4f6a66');tip(x,41.4,z,1.8)
  })
  item(['South wing','Südflügel'],['The hall wing above the garden. On the second floor lies the great ballroom, whose stucco frieze of 1569 to 1571 shows a deer hunt with real antlers.','Der Saalbau über dem Garten. Im zweiten Obergeschoss liegt der Festsaal, dessen Stuckfries von 1569 bis 1571 eine Hirschjagd mit echten Geweihen zeigt.'],()=>{
    const f=W('s',-22,14.2,35.2),q=[[-21,1.15],[-19.1,1.15],[-12.7,1.75],[-9.5,1.7],[-4.7,2.3],[-.6,2.5],[3.6,2.5],[7.9,2.2]].map(([c,w])=>[f.of(c),w]);outer(f,q,{cellar:[2.9,...q.slice(2).map(o=>o[0])]})
    for(const a of [-17,11.2])turret(a,35.7,{r:1.35,face:180,ink:DARKCAP,panes:false,top:28.8})
    roof([[at(-22.5,36,24.7),at(14.3,36,24.7),at(14.3,27,34.4),at(-22.5,27,34.4)],[at(-9.6,14,24.7),at(14.3,14,24.7),at(14.3,27,34.4),at(-17,27,34.4)]]);loose('#8f4a35',PLAIN,()=>k.beam(at(-22.5,27,34.45),at(14.3,27,34.45),.4,.22))
    loose('#6d8790',PLAIN,()=>{for(const [v,y,n] of [[34.4,26.4,8],[31.7,29.3,8],[29.3,31.9,7]])for(let i=0;i<n;i++){const a=-19+i*4.3+(n&1)*2+y%2;if(a<13)k.beam(at(a-.28,v,y+.16),at(a+.28,v,y+.16),.42,.14)}})
    chimney(-7,24.4,30,38.2,.85,.7,'#8c8377')
    // The bare end where the east wing was torn off.
    const g=W('e',14.8,35.2,14.2),V=g.of;u({ink:GREY,kind:PLASTER},()=>k.polygon([[0,24.8],[g.long,24.8],[V(27),34.3]].map(([c,y])=>spot(g,c,0,y))));wall(g,25,[...pane(g,V(30.5),25.2-.9,1.4,.7,{frame:0,bars:[2,1]})],{ink:GREY,y0:-1})
    loose('#2f3539',DARK,()=>{for(const [v,y] of [[29.5,28],[25.6,29.4],[25.4,31.4]])block(g,V(v)-.45,V(v)+.45,y,y+.8,.05)});loose('#d2cabb',PLASTER,()=>{for(const [v,y,w,h] of [[31,20.4,1.7,2.4],[26.4,20.6,2,2.4],[24.8,25.6,2,2],[27.8,15,2.6,3.4],[33,14.6,1.6,3],[32,9.8,1.8,2.6],[26.6,9.6,2.4,2.8]]){block(g,V(v)-w/2,V(v)+w/2,y,y+h,.05)}})
    loose(BRICKS,BRICK,()=>{for(const [v,w,y0,y1] of [[34.6,1.1,5,24.4],[33.4,2,18.2,19.4],[29.4,8,18,18.5],[30.2,3,12.4,14],[24.4,1.6,16.5,21],[33.8,1,25.1,26.2],[27.6,4,8,9.2]])block(g,V(v)-w/2,V(v)+w/2,y0,y1,.07)});loose(GREY,PLAIN,()=>{k.beam(at(14.3,36,24.7),at(14.3,27,34.5),.5,.3);k.beam(at(14.3,14.5,25.2),at(14.3,27,34.5),.5,.3)})
    u({ink:'#c3bbad',kind:PLASTER},()=>k.solid(box(14,16.3,21.4,24),-1.2,34.4));loose(STONE,PLAIN,()=>{k.solid(box(13.8,16.5,21.2,24.2),34.4,34.8);k.solid(box(14.2,16.1,21.6,23.8),34.8,36.4);k.solid(box(13.9,16.4,21.3,24.1),36.4,36.8)})
    u({ink:'#5b5450',kind:SLATE,loose:true},()=>up([at(14.2,24,6.4),at(22.5,24,3.4),at(22.5,34,3.4),at(14.2,34,6.4)]));u({ink:'#c08a74',kind:BRICK,loose:true},()=>{k.polygon([at(22.4,24,-1),at(22.4,24,3.3),at(22.4,34,3.3),at(22.4,34,-1)].reverse());for(const [v,s] of [[24,1],[34,0]]){const r=[at(14.2,v,-1),at(22.4,v,-1),at(22.4,v,3.3),at(14.2,v,6.3)];k.polygon(s?r.reverse():r)}})
  })

  // Court: open galleries, the round stair tower, the inner side of the west wing.
  const yard=['Galleries in the court','Hoflauben'],told=['Three open floors of sandstone columns lie before the south wing: two with wide arches, the third with slender columns under the eaves. They linked the halls without a corridor inside.','Drei offene Geschosse mit Sandsteinsäulen liegen vor dem Südflügel: zwei mit weiten Bögen, das dritte mit schlanken Säulen unter der Traufe. Sie verbanden die Säle ohne Flur im Haus.']
  item(yard,told,()=>{
    const f=W('n',-10,9.2,14.9),n=4,s=4.4,x0=.9,cs=[0,1,2,3].map(i=>x0+s*(i+.5)),deep=3
    wall(f,19.5,cs.flatMap(c=>[[f.at(c),8.1,'round',3.75,5.4,deep,'wall'],[f.at(c),14.6,'round',3.75,4.2,deep,'wall']]),{ink:WALL,y0:4})
    for(const [i,c] of cs.entries()){loose('#39434a',DARK,()=>{block(f,c-.75,c+.75,i?9.6:8.1,12,.3-deep,.15-deep)});loose(i===0||i===3?'#7a4a38':'#39434a',PLAIN,()=>block(f,c-.7,c+.7,14.7,17.4,.3-deep,.15-deep));loose('#dfe3e2',PLAIN,()=>{for(const [y,h] of [[9.6,2.4],[14.7,2.7]]){block(f,c-.04,c+.04,y,y+h,.36-deep,.3-deep);block(f,c-.75,c+.75,y+h*.6,y+h*.6+.06,.36-deep,.3-deep)}});loose(STONE,PLAIN,()=>{arch(f,c,8.1,11.62,1.87,.24,.14,10);arch(f,c,14.6,16.92,1.87,.24,.14,10)});rail(f,c-1.85,c+1.85,14.6,.12,.95,1);rail(f,c-2,c+2,19.75,.2,.95,2)}
    for(let i=0;i<=n;i++){const c=Math.min(f.long-.5,x0+s*i);column(f,c,.28,.42,8.1,11.8);column(f,c,.26,.32,15.4,17.1);loose(STONE,PLAIN,()=>{block(f,c-.4,c+.4,14.6,15.4,.62);block(f,c-.3,c+.3,11.8,13.6,.4);block(f,c-.25,c+.25,17.1,19.2,.35)})}
    loose(STONE,PLAIN,()=>{block(f,0,f.long,13.55,13.8,.4);block(f,0,f.long,14.35,14.6,.5);block(f,0,f.long,19.2,19.45,.35);block(f,0,f.long,19.5,19.75,.5)});loose(PALE,PLAIN,()=>{for(let c=.4;c<f.long;c+=.7)block(f,c,c+.42,13.9,14.25,.3)})
    k.using({ink:'#a89c82',kind:PAVING},()=>k.lid([f.at(0,.3),f.at(f.long,.3),f.at(f.long,-3.2),f.at(0,-3.2)],19.77));const g=W('n',-10,9.2,18);wall(g,27,[3,7.4,11.8,16.2].flatMap(c=>lit(g,c,20.2,1.3,2.6)),{ink:WALL,y0:19.6})
    for(let i=0;i<=8;i++)column(f,Math.min(f.long-.4,x0+s*i/2),0,.17,20.7,24.1,PALE);loose('#6b5847',WOOD,()=>{block(f,0,f.long,24.1,24.5,.2,-.25);for(let c=.4;c<f.long;c+=.9)block(f,c,c+.18,24.5,24.68,.8,-3)})
  })
  item(['Stair tower','Treppenturm'],['The great spiral stairs of the south wing. Pairs of columns run round the top floor below a copper dome.','Die große Wendeltreppe des Südflügels. Um das oberste Geschoss laufen Säulenpaare unter einer Kupferkuppel.'],()=>{
    const [x,z]=L(13.7,18.2),r=5,n=20;around(arc(x,z,r,0,360,n),x,z,(f,i)=>{const [a,b]=own(...f.at(f.long/2)),c=f.long/2,free=b<18||a>15,go=free&&i%2===0,plain=a>16&&b>17,low=ground(...f.at(c))-1.6
      wall(f,30,go&&!plain?[...pane(f,c,10.2,1,1.5,{frame:0,back:'dark',bars:[2,2]}),...pane(f,c,15.1,.85,.85,{frame:0,bars:[2,2],kind:i%4?'rect':'ring'}),...pane(f,c,17.4,.95,1.05,{frame:0,bars:[2,2]}),...lit(f,c,20.7,1,2),...lit(f,c,25.9,1,2,'round')]:go?lit(f,c,25.9,1,2,'round'):[],{ink:plain?'#cfc3a6':WALL,kind:plain?PLASTER:ASHLAR,y0:low})
      if(!plain)rough(f,Math.max(8.2,low+1.6),13.3,go?[[c-.65,c+.65,10,11.9]]:[],{l:f.long+.01});if(plain&&a>17)loose('#a87864',BRICK,()=>block(f,i%3*.3,f.long,7+(i%3)*1.6,15+i%2*2.4,.06))
      if(!go)for(const s of [-.3,.3])column(f,c+s,.2,.19,25.4,28.6,PALE)})
    loose(STONE,PLAIN,()=>{for(const [y,h,o] of [[13.5,.3,.2],[14.4,.45,.42],[16.6,.22,.14],[19.3,.3,.18],[20,.3,.32],[23.8,.25,.2],[24.5,.6,.55],[25.1,.3,.3],[28.6,.35,.42],[29.5,.5,.75]])k.cone(x,z,r+o,r+o,y,y+h,28)})
    lathe(x,z,[[5.75,30],[5.3,30.35],[5.05,31.6],[4.45,33],[3.5,34.2],[2.4,35],[1.6,35.3]],28,GREEN);loose('#7fae9d',PLAIN,()=>{for(let i=0;i<28;i++){const t=i/28*6.2832,e=[[5.3,30.4],[5.08,31.6],[4.48,33],[3.53,34.2],[2.4,35.03]].map(([q,y])=>[x+Math.sin(t)*q,y,z+Math.cos(t)*q]);for(let j=1;j<e.length;j++)k.beam(e[j-1],e[j],.08,.07)}})
    lantern(x,z,1.5,35.3,38,8,'#4f7068');lathe(x,z,[[1.95,38],[1.7,38.5],[1,39],[.6,39.4],[.75,39.8],[.4,40.3],[.05,41]],12,GREEN);tip(x,40.9,z,1.4)
  })
  item(['Court side of the gate wing','Hofseite des Torflügels'],['The passage from the bridge opens here into the court. Shallow niches and blocks of plaster cover the ground floor.','Hier mündet die Durchfahrt von der Brücke in den Hof. Flache Nischen und Quader aus Putz überziehen das Erdgeschoss.'],()=>{
    const f=W('e',-15,14.9,-10),a=f.of(-5.3),q=[[10.7,2.5],[7.8,.9],[3.4,1.45],[1,1.45],[-3.4,1.45],[-5.9,1.45],[-9.6,1.5],[-12.4,.8],[-13.7,.8]].map(([c,w])=>[f.of(c),w]),low=[2.8,.6].map(f.of)
    wall(f,25,[[f.at(a),7.9,'round',4.6,5.1,7,'dark'],...q.flatMap(([c,w])=>[...lit(f,c,15.3,w,2.8),...lit(f,c,20.4,w,2.4)]),...low.flatMap(c=>lit(f,c,10.1,1.4,2.4)),...lit(f,f.of(-9.9),9.8,1.1,1.3,'rect'),...lit(f,f.of(-9.9),12,1.1,1,'rect'),[f.at(f.of(-13)),7.9,'rect',1.1,2.3,.5,'door']],{ink:WALL,kind:ASHLAR,y0:4});for(const [c,w] of q){rim(f,c,15.3,w,2.8);rim(f,c,20.4,w,2.4)}
    rough(f,8.1,13.2,[[a-3,a+3,0,13.3],[low[0]-1.1,low[0]+1.1,9.7,12.9],[low[1]-1.1,low[1]+1.1,9.7,12.9],[f.of(-9.9)-1,f.of(-9.9)+1,9.5,13.2],[f.of(-13)-.8,f.of(-13)+.8,7,10.6]],{l:3.2,s:.8,o:.09});for(const c of low)rim(f,c,10.1,1.4,2.4)
    loose(STONE,PLAIN,()=>{arch(f,a,7.9,10.7,2.3,.55,.22,14);for(const [y,h,o] of [[13.5,.3,.3],[14.4,.3,.22],[19.3,.25,.14],[20,.25,.24],[23.2,.2,.12],[24.4,.35,.45]])block(f,0,f.long,y,y+h,o);for(const c of [2,7.6,13.2,16.6,23.6,27.4])k.beam(spot(f,c,.1,13.1),spot(f,c,1.1,13.4),.34,.34)});loose(PALE,PLAIN,()=>{for(let c=.7;c<f.long;c+=1.5)slim(f,c,23.4,24.4,.22);for(let i=0;i<34;i++)k.beam(spot(f,.4+i*.88,.05,19.6),spot(f,.85+i*.88,.05,19.95),.08,.14)})
  })
  // North wing with its terrace, stair house in the corner, tower.
  item(['North wing','Nordflügel'],['Built from 1587 by Philipp Brandin after a fire. A terrace on arches runs before it, and the eaves lean far out on wooden brackets.','Ab 1587 von Philipp Brandin nach einem Brand erbaut. Davor läuft eine Terrasse auf Bögen, und die Traufe kragt auf Holzbalken weit vor.'],()=>{
    const f=W('s',-6.5,9.4,-15.3),c4=[2,5.8,9.7,13.6];wall(f,21.4,c4.flatMap(c=>[...lit(f,c,14.3,1.8,2.2),...lit(f,c,17.7,1.8,2.3)]),{ink:LIME,y0:4});for(const c of c4){rim(f,c,14.3,1.8,2.2,PALE);rim(f,c,17.7,1.8,2.3,PALE)}
    const g=W('s',-6.5,9.4,-11.8),s=g.long/5;wall(g,12.6,[0,1,2,3,4].map(i=>[g.at(s*(i+.5)),8,'round',2.5,3.9,3,'wall']),{ink:LIME,y0:4});for(let i=0;i<5;i++){loose('#39434a',DARK,()=>block(g,s*(i+.5)-.6,s*(i+.5)+.6,8.6,11.1,-2.7,-2.9));loose(PALE,PLAIN,()=>arch(g,s*(i+.5),8,10.65,1.25,.2,.1,10))}for(let i=0;i<=5;i++)column(g,Math.max(.3,Math.min(g.long-.3,s*i)),.22,.28,8,11.3,LIME)
    loose(STONE,PLAIN,()=>{block(g,0,g.long,12.1,12.35,.25);block(g,-.1,g.long+.1,12.4,12.65,.4)});k.using({ink:'#a89c82',kind:PAVING},()=>k.lid([g.at(0,.2),g.at(g.long,.2),g.at(g.long,-3.6),g.at(0,-3.6)],12.67));rail(g,.1,g.long-.1,12.66,.2,.95,5);const e=W('w',-15.3,-11.8,-6.5);wall(e,12.6,[],{ink:LIME,y0:4})
    roof([[at(-10,-12.9,20.4),at(9.5,-12.9,20.4),at(9.5,-22.6,28.2),at(-17,-22.6,28.2)],[at(-10,-28.2,21.6),at(21,-28.2,21.6),at(21,-22.6,28.2),at(-10,-22.6,28.2)],[at(9.5,-15.5,22.2),at(20.8,-15.5,22.2),at(20.8,-22.6,28.2),at(9.5,-22.6,28.2)]]);loose('#8f4a35',PLAIN,()=>k.beam(at(-15,-22.6,28.25),at(20.8,-22.6,28.25),.35,.2));loose('#5d4a3b',WOOD,()=>{for(let c=.5;c<f.long;c+=1.45){k.beam(spot(f,c,0,21.6),spot(f,c,2.3,20.1),.2,.22)}block(f,0,f.long,20,20.2,2.4,2.2)})
    // Towards the town.
    const h=W('n',-10,20.6,-28);wall(h,21.8,[3,7,11,15,19,23,27].flatMap(c=>[...lit(h,c,12.2,1.3,2.1),...lit(h,c,17.2,1.3,2.1)]),{ink:LIME});const l=W('n',-9.8,20.6,-30);wall(l,15.6,[5,11,17,23,28].flatMap(c=>lit(l,c,8.4,1.1,1.6)),{ink:LIME});roof([[at(-9.8,-30.3,15.5),at(20.8,-30.3,15.5),at(20.8,-28,16.8),at(-9.8,-28,16.8)]])
    // Stair house in the corner.
    const T=[-10.4,-6.4,-18.8,-14.7];for(const [d,a,b,c] of [['s',T[0],T[1],T[3]],['e',T[2],T[3],T[1]],['n',T[0],T[1],T[2]],['w',T[2],T[3],T[0]]]){const t=W(d,a,b,c);wall(t,27.2,d==='e'||d==='s'?[...lit(t,t.long/2,24.6,.9,1.1,'rect'),...pane(t,t.long/2,17,.8,1.6,{frame:0,bars:[2,3]}),...pane(t,t.long/2,12.4,.8,1.4,{frame:0,bars:[2,3]}),...d==='s'?[[t.at(t.long/2),7.9,'round',1.2,2.6,.4,'door']]:[]]:[],{ink:LIME,y0:4});S.quoins(t,8,27,[0,1],STONE,.5);loose(STONE,PLAIN,()=>{block(t,-.1,t.long+.1,26.8,27.2,.25);block(t,0,t.long,22.6,22.8,.12)})}
    const [x,z]=L(-8.4,-16.75),C=[[-10.8,-19.2],[-6,-19.2],[-6,-14.3],[-10.8,-14.3]];roof(C.map((q,i)=>[at(...q,27.1),at(...C[(i+1)%4],27.1),[x,30.8,z]]));tip(x,30.6,z,.8)
  })
  item(['North-east tower','Nordostturm'],['The tall tower of Brandin’s wing with its oriel over the court. The great cap with its lantern and the smaller one beside it are covered in copper.','Der hohe Turm an Brandins Flügel mit seinem Erker zum Hof. Der Laternenhelm und die kleinere Haube daneben sind mit Kupfer gedeckt.'],()=>{
    const f=W('s',9.4,20.6,-14),m=f.of(16.4),l=f.of(11.2),duo=[[12.4,2.6],[16.8,2.5],[26.3,2.4],[30.2,2.3]],one=[13.9,18.3,22.8,26.8,30.5]
    wall(f,33.4,[...duo.flatMap(([y,h])=>[-.82,.82].flatMap(s=>lit(f,m+s,y,1.25,h))),...one.flatMap(y=>lit(f,l,y,.85,1.25,'rect')),[f.at(l),8,'round',1.25,2.5,.4,'door'],[f.at(m+1.2),8,'round',1.5,2.3,.4,'door']],{ink:LIME,y0:4});for(const [y,h] of duo)for(const s of [-.82,.82])rim(f,m+s,y,1.25,h,PALE,.16);for(const y of one)rim(f,l,y,.85,1.25,PALE,.14)
    // Oriel on brackets with a balcony below its windows.
    loose(PALE,PLAIN,()=>{for(const s of [-1.6,-.55,.55,1.6]){block(f,m+s-.2,m+s+.2,19.7,20.4,.6);block(f,m+s-.2,m+s+.2,20.4,21,1.15)}block(f,m-2.3,m+2.3,21,21.35,1.5);block(f,m-1.9,m+1.9,19.6,19.8,.3);block(f,m-2,m+2,24.6,24.9,1.4)});rail(f,m-2.2,m+2.2,21.35,1.5,.8,3);u({ink:LIME},()=>k.solid([f.at(m-1.8,1.1),f.at(m+1.8,1.1),f.at(m+1.8,-.1),f.at(m-1.8,-.1)],21.3,24.7));loose('#363e45',DARK,()=>{for(const s of [-1.15,0,1.15])block(f,m+s-.46,m+s+.46,22.1,24.3,1.13)});loose(PALE,PLAIN,()=>{for(const s of [-1.15,0,1.15]){block(f,m+s-.03,m+s+.03,22.1,24.3,1.18);block(f,m+s-.46,m+s+.46,23.4,23.47,1.18)}});loose(COPPER,PLAIN,()=>k.solid([f.at(m-2.1,1.5),f.at(m+2.1,1.5),f.at(m+2.1,-.1),f.at(m-2.1,-.1)],24.9,25.05,{under:false}));u({ink:COPPER,kind:IRON,loose:'roof'},()=>{up([spot(f,m-2.1,1.5,25.05),spot(f,m+2.1,1.5,25.05),spot(f,m+1.6,0,26),spot(f,m-1.6,0,26)])})
    const e=W('e',-22,-14,20.6),n=W('n',9.4,20.6,-22),w=W('w',-22,-14,9.4);wall(e,33.4,[...lit(e,2.2,30.4,1,1.9),...lit(e,2.2,26.6,1,1.9),...lit(e,2.2,21.6,1,2.2),...lit(e,6,30.4,1,1.9)],{ink:LIME});wall(n,33.4,[3,8].flatMap(c=>lit(n,c,29.8,1.2,2.2)),{ink:LIME,y0:15});wall(w,33.4,[4].flatMap(c=>[...lit(w,c,30.2,.9,1.4,'rect'),...lit(w,c,23.4,.9,1.4,'rect')]),{ink:LIME,y0:8})
    for(const g of [f,e,n,w])loose(STONE,PLAIN,()=>{block(g,-.1,g.long+.1,29.2,29.4,.14);block(g,-.2,g.long+.2,32.7,33,.3);block(g,-.4,g.long+.4,33,33.4,.65)});S.quoins(f,8,32.6,[0,1],STONE,.62);S.quoins(e,2,32.6,[0],STONE,.62);S.quoins(w,21.5,32.6,[1],STONE,.62)
    const E=W('e',-30,-22,20.6);wall(E,16,[...lit(E,3,10,1.1,1.8)],{ink:LIME});u({ink:LIME},()=>k.polygon([[0,15.8],[7.9,15.8],[7.9,16.6],[6,21.6],[1.6,27.6],[.2,28.6],[0,28.6]].map(([c,y])=>spot(E,c,-.02,y))));loose(STONE,PLAIN,()=>{for(const [a,b,c,d] of [[8,16.6,6,21.6],[6,21.6,1.6,27.6]])k.beam(spot(E,a,-.2,b),spot(E,c,-.2,d),.6,.25)})
    // Two copper caps.
    const O=[[12.4,-22.5],[21.1,-22.5],[21.1,-13.5],[12.4,-13.5]],M=[[14.6,-20.4],[18.8,-20.4],[18.8,-16.1],[14.6,-16.1]];u({ink:'#6f9b8d',kind:IRON,loose:'roof'},()=>{O.forEach((q,i)=>{const j=(i+1)%4;up([at(...q,33.4),at(...O[j],33.4),at(...M[j],35.4),at(...M[i],35.4)])});k.solid(box(14.6,18.8,-20.4,-16.1),35.3,36.6);k.solid(box(9.1,13,-19.4,-13.6),33.4,34.2)})
    const [x,z]=L(16.7,-18.25);lathe(x,z,[[2.9,36.6],[2.7,37.2],[2.1,38.2],[1.4,38.9]],8,'#6f9b8d');lantern(x,z,1.25,38.9,41,8,'#3f4d4a');lathe(x,z,[[1.65,41],[1.4,41.4],[.9,41.8]],8,'#3f4d4a');lantern(x,z,.8,41.8,43.2,8,'#3f4d4a');lathe(x,z,[[1.05,43.2],[.8,43.6],[.3,44.2],[.05,45.2]],8,'#3f4d4a');tip(x,45,z,1.5)
    const [a,b]=L(11.1,-16.4);lathe(a,b,[[2,34.2],[1.9,34.8],[1.3,35.7],[.9,36.1]],8,'#6f9b8d');lantern(a,b,.75,36.1,37.7,8,'#3f4d4a');lathe(a,b,[[1.05,37.7],[.8,38.1],[.35,38.7],[.05,39.7]],8,'#3f4d4a');tip(a,39.5,b,1.2)
  })
  item(['North-west tower','Nordwestturm'],['The corner tower towards the cathedral has a low cone of red tiles and a copper lantern.','Der Eckturm zum Dom trägt einen niedrigen Kegel aus roten Ziegeln und eine Kupferlaterne.'],()=>{
    const [x,z]=L(-24.2,-28.4);around(arc(x,z,4.6,22.5-35.6,382.5-35.6,8),x,z,g=>{const [a,b]=own(...g.at(g.long/2)),w=g.long/2;if(a>-22&&b>-31){wall(g,28.6,[],{ink:WALL});return}outer(g,[[w,1.25]],{cellar:[w],y1:28.6});loose('#363e45',DARK,()=>block(g,w-.5,w+.5,25.8,27.6,.03));loose(STONE,PLAIN,()=>{arch(g,w,25.8,27.1,.52,.18,.12,8);block(g,-.1,g.long+.1,28.2,28.6,.45)})})
    u({ink:TILE,kind:3,loose:'roof'},()=>{for(const [r,y,q,h] of [[5.1,28.5,3.2,31.3],[3.2,31.3,1.7,33]])k.cone(x,z,r,q,y,h,8,bare)});lathe(x,z,[[2.3,32.6],[2.2,33.2],[1.5,34.2],[1.1,34.7]],8);lantern(x,z,1,34.7,36.6);lathe(x,z,[[1.35,36.6],[1.1,37],[.5,37.7],[.3,38.1],[.05,39.1]],8);tip(x,38.9,z,1.5)
  })

  // Bridge and gatehouse.
  const deck=u0=>5.2+Math.max(0,Math.min(1,(u0+70)/44))
  item(['Palace bridge','Schlossbrücke'],['Charles Philippe Dieussart had the stone bridge over the ditch finished in 1671, together with the gatehouse.','Charles Philippe Dieussart ließ die steinerne Brücke über den Graben 1671 zusammen mit dem Torhaus vollenden.'],()=>{
    for(const s of ['n','s']){const v=s==='n'?-9.2:-1.9,f=W(s,-70,-26,v),y=c=>deck(s==='s'?-70+c:-26-c),n=4,cs=[12,18.5,25,31.5].map(c=>s==='s'?c:44-c)
      u({ink:'#b9ac94',kind:ASHLAR},()=>k.solid([f.at(0,0),f.at(44,0),f.at(44,-.55),f.at(0,-.55)],-1,5.3,{openings:cs.map(c=>[f.at(c),.4,'round',4.6,3.6,3.4,'dark'])}));loose(STONE,PLAIN,()=>{for(const c of cs)arch(f,c,.4,1.7,2.3,.3,.1,12);k.beam(spot(f,0,.05,y(0)-.05),spot(f,44,.05,y(44)-.05),.35,.25)})
      u({ink:'#cfc2a6',kind:PLASTER},()=>{const q=[[0,-.02],[44,-.02]];for(const [o,t] of [[0,1],[-.55,0]]){const w=[[0,y(0)-.4],[44,y(44)-.4],[44,y(44)+1],[0,y(0)+1]].map(([c,h])=>spot(f,c,o,h));k.polygon(t?w:w.reverse())}});loose('#7d756a',PLAIN,()=>k.beam(spot(f,0,-.27,y(0)+1.05),spot(f,44,-.27,y(44)+1.05),.8,.2));for(const c of [.5,14,30,43.5])loose(STONE,PLAIN,()=>block(f,c-.45,c+.45,y(c)-.3,y(c)+1.25,.12,-.7))}
    u({ink:'#9b968c',kind:PAVING},()=>{for(let i=0;i<8;i++){const a=-70+i*5.5,b=a+5.5;up([at(a,-9,deck(a)),at(b,-9,deck(b)),at(b,-2,deck(b)),at(a,-2,deck(a))])}})
    loose('#f2f1ec',PLAIN,()=>{for(const a of [-52,-48.6]){k.solid(box(a,a+1.8,-2.9,-2.4),deck(a)+.45,deck(a)+.53);k.solid(box(a,a+1.8,-2.42,-2.36),deck(a)+.5,deck(a)+1);for(const e of [a+.1,a+1.7])k.solid(box(e-.04,e+.04,-2.9,-2.4),deck(a),deck(a)+.7)}})
  })
  item(['Gatehouse','Torhaus'],['Towards the town four banded columns carry a gable with the arms of the dukes of Mecklenburg-Güstrow, whose line died out in 1695.','Zur Stadt hin tragen vier gebänderte Säulen einen Giebel mit dem Wappen der Herzöge von Mecklenburg-Güstrow, deren Linie 1695 ausstarb.'],()=>{
    const y0=4.6,y1=12.6,[a0,a1,b0,b1]=[-76.9,-69.9,-14.6,4.6],mid=-5,LS='#d8cba9'
    for(const d of ['w','e']){const f=W(d,b0,b1,d==='w'?a0:a1),c=f.of(mid),side=[c-7.7,c-5.9,c+5.9,c+7.7]
      wall(f,y1,[[f.at(c),y0,'round',2.9,4.7,3.4,'dark'],...d==='w'?side.flatMap(s=>[...pane(f,s,6.3,1.05,2.2,{frame:0,bars:[2,4]}),...pane(f,s,10,1.05,1.3,{frame:0,bars:[2,2]})]).concat([-1,1].flatMap(s=>pane(f,c+s*1.05,10.1,.9,1.1,{frame:0,bars:[2,2]}))):[-1,1].flatMap(s=>pane(f,c+s*1,10.4,1,1.05,{frame:0,bars:[2,2]}))],{ink:LS,y0:-1});loose(STONE,PLAIN,()=>arch(f,c,y0,7.85,1.45,.5,.16,12))
      if(d==='w')loose(STONE,PLAIN,()=>{for(const s of side){for(const [y,h] of [[6.3,2.2],[10,1.3]]){block(f,s-.75,s-.53,y,y+h,.07);block(f,s+.53,s+.75,y,y+h,.07);block(f,s-.8,s+.8,y+h,y+h+.2,.09)}}})
      const strip=(q,w)=>loose(PALE,PLAIN,()=>{for(let y=y0+.9,i=0;y<11.2;y+=.62,i++)block(f,q-w/2+(i%2)*.04,q+w/2-(i%2)*.04,y,y+.52,.22)});for(const q of [.6,f.long-.6,...d==='e'?[c-3.1,c+3.1,c-5,c+5]:[c-4.6,c+4.6]])strip(q,1)
      if(d==='w'){for(const q of [-3.6,-2.2,2.2,3.6]){const [x,z]=f.at(c+q,1);loose(PALE,PLAIN,()=>{k.solid([f.at(c+q-.65,1.65),f.at(c+q+.65,1.65),f.at(c+q+.65,0),f.at(c+q-.65,0)],3.6,y0+1.4);for(let y=y0+1.4,i=0;y<11;y+=.6,i++)k.cone(x,z,i%2?.46:.53,i%2?.46:.53,y,y+.6,12);k.cone(x,z,.48,.68,11,11.3,12)})}loose(STONE,PLAIN,()=>{block(f,c-4.3,c+4.3,11.3,12,1.6);block(f,c-4.6,c+4.6,12.4,12.7,2.1);for(let q=-4.2;q<4.3;q+=.8)block(f,c+q-.17,c+q+.17,12,12.4,1.9)})}
      const o=d==='w'?1.6:.2,w=d==='w'?4.6:3.7;loose(STONE,PLAIN,()=>{block(f,0,f.long,11.3,11.6,.24);block(f,-.4,f.long+.4,12.4,12.7,.65);for(let q=.3;q<f.long;q+=.8)block(f,q-.17,q+.17,12,12.4,.5);k.beam(spot(f,c-w,o,12.75),spot(f,c,o,15),.9,.3);k.beam(spot(f,c,o,15),spot(f,c+w,o,12.75),.9,.3)});u({ink:LS},()=>k.polygon([[-w,12.6],[w,12.6],[0,14.9]].map(([q,y])=>spot(f,c+q,o-.1,y))))
      roof([[spot(f,c-w-.2,o+.4,12.8),spot(f,c-w-.2,-3.3,12.8),spot(f,c,-3.3,15.15),spot(f,c,o+.4,15.15)],[spot(f,c+w+.2,o+.4,12.8),spot(f,c+w+.2,-3.3,12.8),spot(f,c,-3.3,15.15),spot(f,c,o+.4,15.15)]])
      if(d==='w'){loose(SHADE,PLAIN,()=>{k.polygon(Array.from({length:12},(_,i)=>spot(f,c+Math.cos(i*Math.PI/6)*.55,o+.12,13.6+Math.sin(i*Math.PI/6)*.7)));for(const s of [-1,1])for(let i=0;i<4;i++)k.beam(spot(f,c+s*(.6+i*.6),o+.1,13.4-i*.12),spot(f,c+s*(1.2+i*.6),o+.1,13.2-i*.12),.3,.4-i*.06);block(f,c-.4,c+.4,14.2,14.5,o+.2,o)});for(const s of [-1,1]){const [x,z]=f.at(c+s*1.1,.35);figure(x,8.9,z,1.7,{ink:SHADE,turn:f.turn,n:6})}}else S.hole(f,c,13.5,.5,STONE)}
    for(const d of ['n','s']){const f=W(d,a0,a1,d==='n'?b0:b1);wall(f,y1,[2,5].flatMap(c=>[...pane(f,c,6.3,1,2,{frame:0,bars:[2,4]}),...pane(f,c,10,1,1.2,{frame:0,bars:[2,2]})]),{ink:LS});loose(STONE,PLAIN,()=>{block(f,0,f.long,11.3,11.6,.24);block(f,-.4,f.long+.4,12.4,12.7,.65)})}
    const A=[[a0-.6,b0-.6],[a1+.6,b0-.6],[a1+.6,b1+.6],[a0-.6,b1+.6]];roof([[at(...A[0],12.7),at(...A[3],12.7),at(-73.4,b1-3.5,16.4),at(-73.4,b0+3.5,16.4)],[at(...A[1],12.7),at(...A[2],12.7),at(-73.4,b1-3.5,16.4),at(-73.4,b0+3.5,16.4)],[at(...A[0],12.7),at(...A[1],12.7),at(-73.4,b0+3.5,16.4)],[at(...A[3],12.7),at(...A[2],12.7),at(-73.4,b1-3.5,16.4)]]);chimney(-73.4,2.4,14,17.8,.45,.45,BRICKS,false)
  })
  // Brick walls that hold the court to the east, where the fourth wing stood.
  item(['Court wall','Hofmauer'],['The east wing of about 1594 closed the court here. It was torn down from 1795, and brick walls hold the edge of the court since.','Hier schloss der Ostflügel von etwa 1594 den Hof. Er wurde ab 1795 abgerissen, seitdem halten Ziegelmauern den Rand des Hofes.'],()=>{
    for(const [a,b] of [[[18.7,15.6],[41.4,15.6]],[[41.4,15.6],[41.4,-6]]]){const f=F(L(...a),L(...b));u({ink:BRICKS,kind:BRICK},()=>k.solid([f.at(0,.35),f.at(f.long,.35),f.at(f.long,-.35),f.at(0,-.35)],-2,8.9));loose('#8f6a55',PLAIN,()=>block(f,-.1,f.long+.1,8.9,9.05,.5,-.5));loose('#9c6a55',BRICK,()=>{for(let c=1.6;c<f.long;c+=3.6)block(f,c-.5,c+.5,-1.5,6.8,.62)})}
    k.using({ink:'#b0a593',kind:COBBLE},()=>k.lid(box(18.5,41.2,7.4,15.4),8.06));u({ink:BRICKS,kind:BRICK},()=>k.solid(box(21,25,-14,-13.6),6.5,10))
    for(const [a,b] of [[22,2],[30,12]]){const [x,z]=L(a,b);loose('#e6e4da',IRON,()=>{k.cone(x,z,.22,.1,7.9,8.8,8);k.cone(x,z,.08,.06,8.8,11.6,6)});loose('#2f3436',IRON,()=>{k.cone(x,z,.16,.3,11.6,12.2,4);k.cone(x,z,.36,.03,12.2,12.6,4)})}
  })
  item(['Palace garden','Schlossgarten'],['Nine beds edged with box lie in a square of high hornbeam hedges with a moat around it. The garden was laid out again in the 1970s after old pictures.','Neun Beete mit Buchsbaumkanten liegen in einem Rechteck aus hohen Hainbuchenhecken, ringsum fließt ein Graben. Der Garten wurde in den 1970er Jahren nach alten Bildern neu angelegt.'],()=>{
    const G=(a,b)=>ground(...L(a,b)),hedge=(q,w=.24,h=.5,ink=BOX)=>{for(let i=1;i<q.length;i++){const f=F(L(...q[i-1]),L(...q[i])),y=Math.min(G(...q[i-1]),G(...q[i]));if(f.long>.4)loose(ink,LEAVES,()=>k.solid([f.at(-w,w),f.at(f.long+w,w),f.at(f.long+w,-w),f.at(-w,-w)],y-.4,y+h,{under:false}))}}
    const high=(a,b,c,d)=>{const n=Math.max(1,Math.round(Math.max(b-a,d-c)/14)),wide=b-a>d-c;for(let i=0;i<n;i++){const q=wide?[a+(b-a)*i/n,a+(b-a)*(i+1)/n,c,d]:[a,b,c+(d-c)*i/n,c+(d-c)*(i+1)/n],y=Math.min(G(q[0],q[2]),G(q[1],q[3]),G(q[0],q[3]));u({ink:HEDGE,kind:LEAVES},()=>k.solid(box(...q),y-.6,y+3.6))}}
    high(-69.2,-64.4,64,180);high(33.4,38.2,64,180);high(-64.4,33.4,175.4,180)
    for(const [i,[a,w]] of COLS.entries())for(const [j,[b,h]] of ROWS.entries()){const g=[1.5,1.1];for(const s of [-1,1]){hedge([[a+s*w,b-h],[a+s*w,b-g[1]]]);hedge([[a+s*w,b+g[1]],[a+s*w,b+h]]);hedge([[a-w,b+s*h],[a-g[0],b+s*h]]);hedge([[a+g[0],b+s*h],[a+w,b+s*h]]);if(!(i===1&&j===1))for(const t of [-1,1]){hedge([[a+s*g[0],b+t*(g[1]+1.6)],[a+s*g[0],b+t*(h-1.2)]],.2,.42);hedge([[a+s*(g[0]+2),b+t*g[1]],[a+s*(w-1.2),b+t*g[1]]],.2,.42)}
        else for(const t of [-1,1]){hedge([[a+s*5.5,b+t*8],[a+s*9.8,b+t*12.4]],.35,.55);for(const [c,d] of [[4.8,7.3],[10.5,13]]){const [x,z]=L(a+s*c,b+t*d),y=G(a+s*c,b+t*d);loose(BOX,LEAVES,()=>k.cone(x,z,1,.7,y-.2,y+.8,8))}}}
      if(!(i===1&&j===1)){const [x,z]=L(a,b),y=G(a,b);loose(BOX,LEAVES,()=>{k.cone(x,z,.9,.75,y-.2,y+.9,8);k.cone(x,z,.6,.1,y+.9,y+2.1,8)})}}
    hedge([[-62,61],[-19,61]],.4,.7);hedge([[-11,61],[32,61]],.4,.7)
  })
}

export const castle=surveyed({
  id:'guestrow',name:['Güstrow Palace','Schloss Güstrow'],place:['Germany','Deutschland'],spot:[12.17727,53.79092],zero:10,survey:250,reach:250,park:200,office:'mv',more,sea:{y:SEA,ink:'#43565a'},
  level:[[line(...MOAT),SEA-1.6],[box(16,46,14.6,23),.2],[box(-10,40,-15,12),8],[box(-66,36,60,178),(x,z,y)=>Math.max(-2.6,Math.min(-1.3,y))],[box(-340,340,-340,340),(x,z,y)=>Math.max(SEA+.3,y)]],
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-34&&u<44&&v>-34&&v<42||u>-72&&u<42&&v>56&&v<183||u>-80&&u<-24&&v>-16&&v<6||within(MOAT,u,v)},sun:[214,40],soil:{uGrass:'#66803f',uDry:'#7f8d4e',uSoil:'#8d8570',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#b9aa98'},
  look:{loose:true,wall:['#dcd2be',PLASTER],roof:['#a85c42',TILES],without:box(-33,24.4,-33,40),parts:[[...L(37,-22),{wall:['#a24a34',BRICK],roof:['#4b4f57',SLATE]}],[...L(-73,-5),{skip:true}]],windows:{wide:1.1,high:1.6,every:3.4,story:3.2}},
  home:[at(-8,4,14),222,17,150],mini:{view:[at(-4,2,4),215,26,190],foot:-4},table:[0,0,120,214],
  about:['Plan, eaves, roofs and ground come from the official 3D survey of Mecklenburg-Vorpommern, the garden from its aerial picture. All fronts are drawn by hand after 35 photographs. The cameras of five of them were solved with the survey, so that the west and south fronts could be turned upright and measured. The survey shows the gate roof and some towers too coarsely; their heights come from the photographs. Estimated are the fronts towards the houses in the north and the inner side of the gate tower. The plaster figures, friezes and capitals are simplified. The scaffolds of the present repair and the building site around are left out: lawns lie there, as in the photographs of 2017. The rooms are not drawn.','Grundriss, Traufen, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung Mecklenburg-Vorpommerns, der Garten aus deren Luftbild. Alle Fronten sind von Hand nach 35 Fotografien gezeichnet. Die Kameras von fünf davon wurden mit der Vermessung berechnet, sodass sich West- und Südfront aufrichten und messen ließen. Das Dach des Torbaus und manche Türme zeigt die Vermessung zu grob, ihre Höhen kommen aus den Fotografien. Geschätzt sind die Fronten zu den Häusern im Norden und die Innenseite des Torbaus. Figuren, Friese und Kapitelle aus Stuck sind vereinfacht. Die Gerüste der jetzigen Sanierung und die Baustelle ringsum fehlen: Dort liegt Rasen wie auf den Fotografien von 2017. Die Räume sind nicht gezeichnet.'],
  stages:[[2025,['Today','Heute'],['The palace of Duke Ulrich with three of its four wings, the bridge, the gatehouse and the garden.','Das Schloss Herzog Ulrichs mit drei seiner vier Flügel, Brücke, Torhaus und Garten.']]],
  sights:[
    [['South-west corner','Südwestecke'],at(-24,26,18),222,8,75],
    [['Gate and clock lantern','Tor und Uhrlaterne'],at(-24,-5,20),236,6,62],
    [['South front','Südfront'],at(-5,35,14),160,10,85],
    [['Court','Schlosshof'],at(0,2,14),100,30,62,undefined,[150,48]],
    [['Galleries and stair tower','Lauben und Treppenturm'],at(3,15,18),338,3,27,undefined,[352,44]],
    [['North-east tower','Nordostturm'],at(13,-14,21),152,-8,27],
    [['Garden','Garten'],at(-15,110,0),200,30,170],
    [['Gatehouse','Torhaus'],at(-75,-5,9.5),235,1,14.5],
    [['Bridge','Brücke'],at(-48,-5,6),200,18,60]
  ],story:[
    ['The old castle of the dukes burned in 1557. From the next year Franz Parr, whose family of builders came from Italy, put up the west and the south wing for Duke Ulrich. The shell stood in 1565. His brother Christoph went on with the rooms and their stucco.','Die alte Burg der Herzöge brannte 1557. Ab dem nächsten Jahr errichtete Franz Parr, dessen Baumeisterfamilie aus Italien stammte, für Herzog Ulrich den West- und den Südflügel. Der Rohbau stand 1565. Sein Bruder Christoph führte die Räume und ihren Stuck weiter.'],
    ['Philipp Brandin from the Netherlands added the north wing from 1587 to 1591, Claus Midow the east wing around 1594. So the court was closed on four sides.','Philipp Brandin aus den Niederlanden fügte von 1587 bis 1591 den Nordflügel an, Claus Midow um 1594 den Ostflügel. Damit war der Hof auf vier Seiten geschlossen.'],
    ['In the Thirty Years’ War the emperor gave Mecklenburg to his general Wallenstein, who chose Güstrow as his seat in 1628 and began to build at once. After his fall the dukes returned. Their line died out in 1695, and the empty palace decayed.','Im Dreißigjährigen Krieg gab der Kaiser Mecklenburg seinem Feldherrn Wallenstein, der 1628 Güstrow als Sitz wählte und sofort zu bauen begann. Nach seinem Sturz kehrten die Herzöge zurück. 1695 starb ihre Linie aus, und das leere Schloss verfiel.'],
    ['The east wing was torn down from 1795. The rest served as a military hospital, a workhouse and, after 1945, a home for the old. It was restored from 1963 to 1978 as a house of culture with a museum, and its garden was laid out again. It is now being repaired from the ground up.','Der Ostflügel wurde ab 1795 abgerissen. Der Rest diente als Lazarett, Arbeitshaus und nach 1945 als Altersheim. Von 1963 bis 1978 wurde das Schloss restauriert und zum Kulturhaus mit Museum, der Garten neu angelegt. Zurzeit wird es von Grund auf saniert.']
  ],
  sources:[['Staatliches Bau- und Liegenschaftsamt Schwerin: Sanierung Schloss Güstrow','https://schwerin.sbl-mv.de/sanierung-schloss-g%C3%BCstrow+2400+1054776?r=Schwerin'],['Burgenarchiv: Schloss Güstrow','https://burgenarchiv.de/burg_schloss-guestrow_in_mecklenburg-vorpommern']]
})
