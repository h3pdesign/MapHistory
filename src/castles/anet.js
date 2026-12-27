import {pave,surveyed} from './survey.js'
import {face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {parts} from './palace.js'
import {ASHLAR,BRICK,CLOTH,EARTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. 0 is 65 m above the sea, the court lies at about .4,
// the bottom of the moat at -4. Two grids: G for the gate, T for the wing, the chapel and the walls, which stand 4 degrees askew;
// in both u runs to the east and v to the street in the south. F is the grid of the funeral chapel.
const G=turned(15.2,18.09,88),T=turned(16,18,84),F=turned(-76.5,24,86),SIDES=[-1,1]
const STONE='#dccda9',TRIM='#e6dabb',WORN='#bfb396',PALE='#efe8d6',BRICKS='#bd8663',SLATES='#626467',LEAD='#8b949b',WHITE='#f1efe8',GOLD='#d2a23c',MARBLE='#5d5f62',BRONZE='#6b7a71',GREEN='#5b8273',GRAVEL='#d6cbb2',HEDGE='#4b6340',GRASS='#6f8a48',SPIRE='#a49c88'
const MOAT=-4,DEEP=MOAT-.5
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-66,-38],[-26,-46],[94,-42],[100,34],[-62,46]],[[-90,10],[-62,10],[-62,40],[-90,40]]]
const story=(name,text)=>({item:{name,text}})
const at3=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}

function more(k,ground,p,data){
  pave(data,T.box(-22,-60,17,-10));pave(data,G.box(-9.5,-11,9.5,-4.5));pave(data,T.box(17,-54,66,-49));pave(data,T.box(17,-22,72,-17.4));pave(data,T.box(66,-50,74,-18));pave(data,T.box(-46,-62,-33,-14));pave(data,G.box(-9,15.5,9,24));pave(data,T.ring([[-78,15],[-38,15],[-10,17],[-10,19.5],[-78,18.5]]));pave(data,T.ring([[8,17.5],[38,15.6],[84,19.2],[84,21.5],[38,18.5],[8,19.5]]))
  k.using({ink:STONE,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#454b50'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),q=parts(k,m,{stone:TRIM,pale:'#d2c095'}),t=tools(k,m,o,q)
    gate(k,m,o,q,t);wing(k,m,o,q,t);chapel(k,m,o,q,t);tomb(k,m,o,q,t);k.using({loose:true},()=>{moat(k,m,o,q,t);lodges(k,m,o,q,t);garden(k,m,o,q,t,ground)})
  })
}

function tools(k,m,o,q){
  const {loose,block}=m,W={cross:[.6],n:1,panes:4,rim:0,post:.12,sill:false,ink:WHITE,deep:.32}
  const win=(f,u,y,w,h,own={})=>{loose(TRIM,PLAIN,()=>{for(const e of [-1,1])block(f,u+e*(w/2+.13)-.13,u+e*(w/2+.13)+.13,y,y+h,.07);block(f,u-w/2-.3,u+w/2+.3,y+h,y+h+.26,.12);block(f,u-w/2-.3,u+w/2+.3,y-.2,y,.14)});return o.cross(f,u,y,w,h,{...W,...own})}
  const course=(f,y,{a=1,b=1,z=1,ink=TRIM}={})=>loose(ink,PLAIN,()=>{for(const [v,h,x] of [[-.62,.14,.08],[-.48,.24,.03],[-.24,.1,.2],[-.14,.16,.38]])block(f,-x*a*z,f.long+x*b*z,y+v*z,y+(v+h)*z,x*z,-.1,x*z*.8)})
  /** Breastwork of interlaced bands of stone. */
  const strap=(f,a,b,y,{h=.95,every=2.9,ink=TRIM,out=-.18,pier=.5}={})=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;loose(ink,PLAIN,()=>{
    block(f,a,b,y,y+.16,out+.14,out-.14);block(f,a-.04,b+.04,y+h-.17,y+h,out+.18,out-.18);for(let i=0;i<=n;i++){const u=Math.max(a,Math.min(b-pier,a+i*e-pier/2));block(f,u,u+pier,y,y+h+.03,out+.2,out-.2)}
    for(let i=0;i<n;i++){const c=a+i*e+pier/2,w=e-pier,j=Math.max(1,Math.round(w/.72)),d=w/j,p=(u,v)=>at3(f,c+u,out,y+.16+v*(h-.33));for(let g=0;g<j;g++){const l=[[0,.5],[.5,1],[1,.5],[.5,0]];l.forEach(([u,v],i)=>{const [s,t]=l[(i+1)%4];k.beam(p((g+u)*d,v),p((g+s)*d,t),.13,.12)});k.beam(p((g+.25)*d,.5),p((g+.75)*d,.5),.11,.13);k.beam(p(g*d,0),p((g+.3)*d,.5),.1,.1);k.beam(p((g+1)*d,1),p((g+.7)*d,.5),.1,.1)}}})}
  /** A chimney shaped like an antique coffin on a tall foot. */
  const coffin=(V,u,v,y,w=2,l=1.3,top=9.3)=>{const b=(e,g,a,c)=>k.solid(V.box(u-w/2-e,v-l/2-g,u+w/2+e,v+l/2+g),a,c),h=top-1.55;k.using({ink:STONE,kind:PLAIN},()=>{b(0,0,y,h);b(.1,.1,y,y+.5)});loose(TRIM,PLAIN,()=>{b(.22,.22,h-.25,h);b(-.05,-.05,h,h+.25);b(.12,.1,h+.25,h+.45);b(.32,.25,h+.45,h+.75);b(.45,.35,h+.75,h+1.05);b(.6,.5,h+1.05,h+1.22);b(.35,.3,h+1.22,h+1.4);b(0,0,h+1.4,top)})}
  const stackOf=(V,u,v,y,w,l,top,{star=false}={})=>{const b=(e,a,c)=>k.solid(V.box(u-w/2-e,v-l/2-e,u+w/2+e,v+l/2+e),a,c);k.using({ink:STONE,kind:PLAIN},()=>{b(0,y,top-.6);b(.1,y,y+1)});loose(TRIM,PLAIN,()=>{b(.12,top-2.1,top-1.95);b(.12,top-1,top-.85);b(.28,top-.85,top-.55);b(.05,top-.55,top-.2);b(.18,top-.2,top)});if(star){const f=V.F(u-w/2,v+l/2,u+w/2,v+l/2),c=w/2,y1=top-3.6;loose('#b0533a',PLAIN,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/4,r=i%2?.45:.75;k.beam(at3(f,c-Math.cos(a)*r,.04,y1-Math.sin(a)*r),at3(f,c+Math.cos(a)*r,.04,y1+Math.sin(a)*r),.12,.06)}});loose(TRIM,PLAIN,()=>{block(f,c-.8,c+.8,y1-4.6,y1-1.9,.12);block(f,c-1,c+1,y1-1.9,y1-1.65,.25);block(f,c-.5,c+.5,y1-4.2,y1-2.4,.3);for(const e of [-1,1])block(f,c+e*.75-.12,c+e*.75+.12,y1-4.8,y1-1.9,.28)})}}
  /** The crescent of Diana. */
  const moon=(x,y,z,turn,r=.3,ink=TRIM)=>loose(ink,PLAIN,()=>{const d=[Math.cos(turn/57.2958-Math.PI/2),Math.sin(turn/57.2958-Math.PI/2)],p=i=>{const a=(200+i*28)/57.2958;return [x+d[0]*Math.cos(a)*r,y+r+Math.sin(a)*r,z+d[1]*Math.cos(a)*r]};for(let i=0;i<5;i++)k.beam(p(i),p(i+1),r*(i===0||i===4?.18:.4),r*.3)})
  /** Stone and brick in alternation on a face: quoins at both ends and bands of brick between them. */
  const brick=(f,a,b,y0,y1,{edge=.75,out=.025}={})=>k.using({ink:BRICKS,kind:BRICK,loose:true},()=>{const n=Math.max(2,Math.round((y1-y0)/.62)),h=(y1-y0)/n;for(let i=0;i<n;i++){const e=i%2?edge*.6:edge;if(b-a>e*2+.2)block(f,a+e,b-e,y0+i*h,y0+(i+1)*h,out)}})
  const urn=(V,u,v,y,h=.9)=>{const [x,z]=V.P(u,v);m.vase(x,y,z,h,{ink:'#7d7a6c'})}
  /** A round corner turret on a corbel under a ribbed dome with a crescent. */
  const turret=(x,z,r,y0,y1,look=180)=>{const f=side(x,z,r,look,.7),g=side(x,z,r,look+90,.7);k.using({ink:STONE,kind:PLAIN},()=>{k.cone(x,z,.25,r,y0-1.5,y0,18);k.cone(x,z,r,r,y0,y1,18)});loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.12,r+.12,y0,y0+.2,18);k.cone(x,z,r+.1,r+.1,y0+(y1-y0)*.55,y0+(y1-y0)*.55+.18,18);k.cone(x,z,r+.1,r+.3,y1-.3,y1,18)});for(const e of [f,g]){loose('#4b5358',GLASS,()=>k.quad(at3(e,.08,.05,y1-2),at3(e,.62,.05,y1-2),at3(e,.62,.05,y1-.8),at3(e,.08,.05,y1-.8)));loose(TRIM,PLAIN,()=>m.arch(e,.35,y1-2,y1-.9,.28,.12,.1,6))}
    const l=[[r+.1,y1],[r+.12,y1+.5],[r*.85,y1+1.05],[r*.5,y1+1.45],[.14,y1+1.65]];o.bell(x,z,l,{ink:TRIM,kind:PLAIN,n:16});loose(WORN,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let j=0;j<4;j++)k.beam([x+Math.sin(a)*l[j][0],l[j][1]+.02,z-Math.cos(a)*l[j][0]],[x+Math.sin(a)*l[j+1][0],l[j+1][1]+.02,z-Math.cos(a)*l[j+1][0]],.1,.07)}k.cone(x,z,.12,.05,y1+1.6,y1+1.95,7)});moon(x,y1+1.9,z,look+90,.26,GOLD)}
  const slate=draw=>k.using({ink:SLATES,kind:SLATE},draw)
  /** A roof over a box of a grid with its ridge along v (or u). */
  const hip=(V,u0,v0,u1,v1,y,top,{along='v',r0=3,r1=3,...own}={})=>along==='v'?o.hip(V.ring([[u1,v0],[u1,v1],[u0,v1],[u0,v0]]),V.P((u0+u1)/2,v0+r0),V.P((u0+u1)/2,v1-r1),y,top,own):o.hip(V.ring([[u0,v0],[u1,v0],[u1,v1],[u0,v1]]),V.P(u0+r0,(v0+v1)/2),V.P(u1-r1,(v0+v1)/2),y,top,own)
  return {win,course,strap,coffin,stackOf,moon,brick,urn,turret,slate,hip}
}

/** Stag and hounds of bronze: a body on four legs, looking to a bearing. s: height at the shoulder. */
function beast(k,m,x,y,z,turn,s,stag){
  const a=turn/57.2958,f=[Math.sin(a),-Math.cos(a)],r=[-f[1],f[0]],p=(l,h,w=0)=>[x+(f[0]*l+r[0]*w)*s,y+h*s,z+(f[1]*l+r[1]*w)*s],b=(u,v,w,h)=>k.beam(p(...u),p(...v),w*s,(h||w)*s)
  m.loose('#3f6458',PLAIN,()=>{
    if(stag){b([-.62,.8],[0,.78],.34,.4);b([0,.8],[.5,.86],.36,.46);b([-.62,.84],[-.45,.62],.3,.4);b([.42,.92],[.68,1.32],.22,.3);b([.62,1.22],[.72,1.5],.17,.2);b([.68,1.5],[1.02,1.38],.15,.17);for(const w of [-.13,.13]){b([-.52,.72,w],[-.62,.38,w],.13,.17);b([-.62,.38,w],[-.55,0,w],.07);b([.42,.7,w],[.42,.36,w],.11,.14);b([.42,.36,w],[.4,0,w],.065);const e=w*1.2;b([.66,1.56,e*.5],[.5,1.95,e*2.4],.055);b([.5,1.95,e*2.4],[.62,2.4,e*2.9],.05);b([.62,2.4,e*2.9],[.72,2.72,e*1.9],.04);b([.62,1.68,e],[.92,1.95,e*1.5],.04);b([.5,1.95,e*2.4],[.82,2.2,e*2.7],.04);b([.6,2.35,e*2.9],[.42,2.66,e*3.3],.04);b([.62,1.5,e*.8],[.56,1.62,e*2],.07)}b([-.7,.86],[-.78,.7],.09)}
    // The hounds sit half upright and look at the stag.
    else{b([-.55,.42],[.2,.66],.34,.38);b([.1,.68],[.42,.86],.28,.36);b([.4,.86],[.62,1.1],.2,.22);b([.58,1.12],[.95,1.06],.17,.2);for(const w of [-.13,.13]){b([-.45,.4,w],[-.25,.12,w],.17,.24);b([-.25,.1,w],[-.55,.03,w],.1);b([.3,.66,w],[.42,.34,w],.12);b([.42,.34,w],[.55,.02,w],.08);b([.6,1.12,w*.9],[.52,.92,w*1.1],.07,.13)}b([-.6,.42],[-.95,.4],.07);b([-.95,.4],[-1.15,.7],.055)}
  })
}

/** The entrance with its terraces, seen from the street and from the court. */
function gate(k,m,o,q,t){
  const {loose,block}=m,V=G,P=V.P,stone=draw=>k.using({ink:STONE,kind:PLAIN},draw),roof=['#a39c8b',PAVING]
  k.using(story(['Entrance gate','Eingangstor'],['Philibert de l’Orme built the gate in 1552. The relief above the door shows a nymph lying beside a stag.','Philibert de l’Orme baute das Tor 1552. Das Relief über der Tür zeigt eine liegende Nymphe mit Hirsch.']),()=>{
    const south=V.F(-9.4,5.4,9.4,5.4),mid=V.F(-3.15,5.6,3.15,5.6),north=V.F(3.15,-4.7,-3.15,-4.7),c=3.15
    stone(()=>{
      k.solid(V.box(-3.15,-4.7,3.15,5.6),DEEP,8.4,{top:roof,openings:[[mid.at(c),.3,'rect',2.7,4.05,.7,'stone'],[mid.at(c),5.3,'round',4,2.35,.55,'stone'],[north.at(c),.4,'round',3.9,6.1,4.6,'dark']]})
      for(const s of SIDES){
        const B=(a,b,c,d)=>s>0?V.box(a,b,c,d):V.box(-c,b,-a,d),f=s>0?V.F(3.1,5.4,9.4,5.4):V.F(-9.4,5.4,-3.1,5.4),n=s>0?V.F(9.4,-4.7,3.1,-4.7):V.F(-3.1,-4.7,-9.4,-4.7),u=s>0?1.05:f.long-1.05,w=s>0?n.long-.75:.75,g=s>0?1.4:n.long-1.4
        k.solid(B(3.1,-4.7,9.4,5.4),DEEP,5,{top:roof,openings:[[f.at(u),.5,'round',1,2.75,.5,'dark'],[n.at(w),.4,'round',1.2,2.9,.9,'dark'],...t.win(n,g,1.5,.85,2.35)]})
        // Plinth below the columns, down into the moat.
        k.solid(B(2.15,5.3,6.6,6.75),DEEP,.55)
        // The round drums beside the clock.
        const r=2.1,ring=[[3,-2.7]];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;ring.push([5+Math.cos(a)*r,-.6+Math.sin(a)*r])}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;ring.push([5+Math.cos(a)*r,2.9+Math.sin(a)*r])}ring.push([3,5]);const R=V.ring(s>0?ring:ring.map(([a,b])=>[-a,b]).reverse());k.solid(R,4.9,8.1,{top:roof})
        loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [[5,.3,.12],[6.3,.12,.06],[7.75,.12,.1],[7.87,.2,.24]])k.solid(R.map(([x,z])=>{const [a,b]=P(s*4.6,1.2),l=Math.hypot(x-a,z-b);return [x+(x-a)/l*e,z+(z-b)/l*e]}),y,y+h)})
        for(const e of facesOf(R).filter(e=>e.long>.3)){const [x,z]=e.at(e.long/2),d=Math.hypot(x-P(0,1.2)[0],z-P(0,1.2)[1]);if(d>3.5||e.long<1.2)loose(TRIM,PLAIN,()=>{block(e,0,e.long,8.07,8.2,.02,-.24);block(e,0,e.long,8.86,9.02,.06,-.28);const n=Math.max(1,Math.round(e.long/.6)),w=e.long/n;for(let i=0;i<n;i++)for(const [a,b] of [[[0,.5],[.5,1]],[[.5,1],[1,.5]],[[1,.5],[.5,0]],[[.5,0],[0,.5]]])k.beam(at3(e,(i+a[0])*w,-.11,8.2+a[1]*.66),at3(e,(i+b[0])*w,-.11,8.2+b[1]*.66),.12,.11)})}
        // Upper floor of the drums: tablets of dark marble.
        loose(MARBLE,PLAIN,()=>{const e=s>0?V.F(3.5,5,5,5):V.F(-5,5,-3.5,5);block(e,.1,1.4,6.55,7.55,.06)})
      }
      // Terraces on both sides, stepped towards the court.
      const W=V.ring([[-17.9,-10],[-14.4,-10],[-14.4,-8.5],[-9.3,-8.5],[-9.3,3.2],[-17.9,3.2]]),E=V.ring([[9.3,-9],[11.6,-9],[11.6,-12],[16.6,-12],[16.6,2.5],[9.3,2.5]]),w1=V.F(-17.9,3.2,-9.4,3.2),e1=V.F(9.4,2.5,16.6,2.5),open=(f,us,y=1.35,w=1.3,h=2.5)=>us.flatMap(u=>t.win(f,u,y,w,h,{cross:[.6],panes:6}))
      const wc=V.F(-9.3,-8.5,-14.4,-8.5),wi=V.F(-9.3,-4.7,-9.3,-8.5),ec=V.F(11.6,-9,9.3,-9),ei=V.F(9.3,-9,9.3,-4.7),wn=V.F(-14.4,-10,-17.9,-10),ww=V.F(-17.9,-10,-17.9,3.2),en=V.F(16.6,-12,11.6,-12),ex=V.F(11.6,-12,11.6,-9),ee=V.F(16.6,2.5,16.6,-12)
      k.solid(W,DEEP,5,{top:roof,openings:[...open(w1,[7.1]),...open(wc,[1.6,3.7],1.5,.9,2.3),...open(wi,[1.9],1.5,.9,2.3),...open(ww,[4,8.5],1.5,1,2.2)]});k.solid(E,DEEP,5,{top:roof,openings:[...open(e1,[1.4]),...open(ei,[2.1],1.5,.9,2.3),...open(en,[1.4,3.6],1.5,.9,2.3)]})
      for(const [f,a,b] of [[w1,0,8.5],[e1,0,7.2]]){const c=f===w1?7.1:1.4;t.brick(f,Math.max(a,c-3.1),c-.85,1.1,4.1,{edge:.45});t.brick(f,c+.85,Math.min(b,c+3.1),1.1,4.1,{edge:.45});const d=f===w1?2.2:5.6;for(const e of [-.45,.45])m.oval(f,d+e,2.1,.3,.42)
        // The scroll at the end of the wall.
        const s=f===w1?-1:1,x=f===w1?-.1:f.long+.1,g=(u,y)=>at3(f,x+s*u,-.5,y);loose(TRIM,PLAIN,()=>{const l=[[.1,4.5],[.8,3.6],[.95,2.4],[1.5,1.6],[2.3,1.3],[2.5,.7],[2,.55]];for(let i=0;i<l.length-1;i++)k.beam(g(...l[i]),g(...l[i+1]),1,.45);k.beam(g(.2,3.6),g(.3,.3),1,1);k.beam(g(.8,1.6),g(1,.3),1,1.2);k.beam(g(1.6,1),g(1.7,.3),1,1.2)})}
      for(const f of [w1,e1,wc,wi,ec,ei,wn,ww,en,ex,ee,V.F(-9.4,-4.7,-9.4,-8.5)].slice(0,11)){t.course(f,5,{a:0,b:0});t.strap(f,.05,f.long-.05,5)}
      for(const s of SIDES){const f=s>0?V.F(6.7,5.4,9.4,5.4):V.F(-9.4,5.4,-6.7,5.4),e=s>0?V.F(9.4,5.4,9.4,2.5):V.F(-9.4,3.2,-9.4,5.4),n=s>0?V.F(9.4,-4.7,3.2,-4.7):V.F(-3.2,-4.7,-9.4,-4.7);for(const g of [f,e,n]){t.course(g,5,{a:0,b:0});t.strap(g,.05,g.long-.05,5)}}
      for(const [u,v] of [[-12.9,-.4],[-12.4,-7],[12.9,-.6],[13.6,-8.6]])t.coffin(V,u,v,4.95)
      for(const [u,v] of [[-9.1,5.1],[9.1,5.1],[-17.6,2.9],[16.3,2.2]])t.urn(V,u,v,5.98,.8)
    })
    // Walls towards the moat: mouldings, a sloping foot.
    for(const f of [south,V.F(9.4,5.4,9.4,2.5),V.F(-9.4,3.2,-9.4,5.4)])for(const [a,b] of f===south?[[0,2.8],[16,18.8]]:[[0,f.long]]){loose(TRIM,PLAIN,()=>block(f,a,b,.55,.85,.22));k.using({ink:WORN,kind:ASHLAR},()=>block(f,a,b,DEEP,.55,.05,-.1,.8))}
    for(const s of SIDES){const f=s>0?V.F(2.15,6.75,6.6,6.75):V.F(-6.6,6.75,-2.15,6.75);k.using({ink:WORN,kind:ASHLAR},()=>block(f,0,f.long,DEEP,.3,.02,-.1,.5));loose(TRIM,PLAIN,()=>block(f,-.05,f.long+.05,.35,.55,.1))
      // Doric columns in pairs, their beam and the breastwork with tablets above it.
      for(const u of [2.9,5.8]){const [x,z]=P(s*u,6.15);loose(PALE,PLAIN,()=>{k.box(frame(x,z,88),1.05,1.05,.55,.75);k.cone(x,z,.5,.42,.75,1,14);k.cone(x,z,.38,.32,1,3.85,14,{under:false});k.cone(x,z,.34,.48,3.85,4.05,14);k.box(frame(x,z,88),1.02,1.02,4.05,4.2)});loose(TRIM,PLAIN,()=>{const g=V.F(s*u-.35,5.4,s*u+.35,5.4);block(g,0,.7,.55,4.2,.12)})}
      const g=s>0?V.F(2.3,6.6,6.4,6.6):V.F(-6.4,6.6,-2.3,6.6);stone(()=>{k.solid(V.box(Math.min(s*2.3,s*6.4),5.3,Math.max(s*2.3,s*6.4),6.6),4.2,5.2);k.solid(V.box(Math.min(s*2.5,s*6.3),5.4,Math.max(s*2.5,s*6.3),6.4),5.2,6.15)})
      for(const e of [g,face(P(s*6.4,s>0?6.6:5.4),P(s*6.4,s>0?5.4:6.6)),face(P(s*2.3,s>0?5.4:6.6),P(s*2.3,s>0?6.6:5.4))])loose(TRIM,PLAIN,()=>{block(e,-.05,e.long+.05,4.5,4.6,.07);block(e,-.25,e.long+.25,5,5.12,.3);block(e,-.4,e.long+.4,5.12,5.25,.45);const n=Math.max(1,Math.round(e.long/.7));for(let i=0;i<n;i++){const u=(i+.5)*e.long/n;block(e,u-.14,u+.14,4.6,5,.09)}})
      const h=V.F(Math.min(s*2.5,s*6.3),6.4,Math.max(s*2.5,s*6.3),6.4);loose(MARBLE,PLAIN,()=>block(h,.75,h.long-.75,5.45,5.95,.04));loose(TRIM,PLAIN,()=>{for(const u of [.3,h.long-.3])block(h,u-.3,u+.3,5.25,6.15,.1);block(h,-.1,h.long+.1,6.1,6.25,.16);const f=V.F(s*4.15-.8,5.4,s*4.15+.8,5.4);m.arch(f,.8,.5,2.75,.5,.2,.1,8);block(f,0,1.6,2.35,2.5,.14)});k.using({ink:'#6b3a22',kind:WOOD,loose:true},()=>{const f=V.F(s*4.15-.8,5.4,s*4.15+.8,5.4);block(f,.3,1.3,.5,2.3,-.35,-.48)})}
    // The door with its two leaves, the tablet and the arch above it.
    k.using({ink:'#5e2c1c',kind:WOOD,loose:true},()=>{block(mid,c-1.35,c+1.35,.3,4.35,-.5,-.68);for(const e of [-1,1])for(const [y,h] of [[.5,1.1],[1.8,.55],[2.55,1.6]])block(mid,c+e*.68-.5,c+e*.68+.5,y,y+h,-.42,-.55)});loose('#2f1a12',PLAIN,()=>block(mid,c-.025,c+.025,.3,4.35,-.44,-.55))
    loose(TRIM,PLAIN,()=>{for(const e of [-1,1])block(mid,c+e*1.52-.17,c+e*1.52+.17,.3,4.35,.12);block(mid,c-1.7,c+1.7,4.35,4.55,.14);block(mid,c-1.9,c+1.9,5.1,5.3,.35);block(mid,c-2.15,c+2.15,5.2,5.32,.5)});loose('#cdb489',PLAIN,()=>block(mid,c-1.5,c+1.5,4.58,5.06,.08));loose('#7b725d',PLAIN,()=>{for(const y of [4.7,4.87])block(mid,c-1.3,c+1.3,y,y+.05,.1)})
    loose(TRIM,PLAIN,()=>{m.arch(mid,c,5.3,5.65,2,.4,.2,18);for(let i=1;i<12;i++){const a=Math.PI*i/12;k.beam(at3(mid,c+Math.cos(a)*2.02,.22,5.65+Math.sin(a)*2.02),at3(mid,c+Math.cos(a)*2.45,.22,5.65+Math.sin(a)*2.45),.22,.14)}block(mid,c-.25,c+.25,7.6,8.25,.4,-.1,.2)})
    // Spandrels of dark bronze with flying figures.
    for(const e of [-1,1]){const p=(u,y,d=.06)=>at3(mid,c+e*u,d,y),l=[[2.5,6.2],[2.9,6.2],[2.9,8],[.75,8],[1.3,7.75],[1.95,7.2],[2.35,6.6]].map(([u,y])=>p(u,y));loose(MARBLE,PLAIN,()=>{const [a,...r]=e>0?l:[l[0],...l.slice(1).reverse()];k.polygon([a,...r]);});loose('#4a4f50',PLAIN,()=>{k.beam(p(2.6,6.9,.12),p(2.4,7.6,.12),.24,.12);k.beam(p(2.4,7.6,.12),p(1.7,7.75,.12),.16,.1);k.beam(p(2.75,7.8,.12),p(2.5,7.4,.12),.18,.1)});loose(TRIM,PLAIN,()=>{block(mid,c+Math.min(e*2.86,e*3.2),c+Math.max(e*2.86,e*3.2),6.1,8.05,.16)})}
    // The bronze: a nymph lying before a stag's head.
    const n=(u,y,d)=>at3(mid,c+u,d,y);loose(BRONZE,PLAIN,()=>{const r=[];for(let i=0;i<=14;i++){const a=Math.PI*i/14;r.push(n(Math.cos(a)*1.97,5.66+Math.sin(a)*1.97,-.42))}k.using({ink:'#3a4340'},()=>k.polygon([n(-1.97,5.3,-.42),n(1.97,5.3,-.42),...r]));k.beam(n(-1.7,5.55,-.25),n(.2,5.75,-.2),.3,.34);k.beam(n(.1,5.75,-.2),n(.85,6.15,-.2),.38,.42);k.beam(n(.8,6.15,-.2),n(1.35,5.95,-.2),.16,.2);k.beam(n(.35,6.2,-.15),n(-.15,6.55,-.2),.13,.13);for(const [u,y,w] of [[-1.35,5.95,.35],[-.9,5.9,.25],[1.55,5.75,.3],[-.55,6,.2]])k.beam(n(u-.2,y,-.32),n(u+.15,y+.2,-.3),w,.2);const [x,,z]=n(1,0,-.2);k.cone(x,z,.16,.13,6.3,6.62,8);k.beam(n(0,6.55,-.25),n(0,7.1,-.1),.34,.26);for(const e of [-1,1]){k.beam(n(e*.1,7.05,-.1),n(e*.5,7.3,0),.07);k.beam(n(e*.5,7.3,0),n(e*.55,7.6,.05),.06);k.beam(n(e*.3,7.17,-.05),n(e*.3,7.5,.05),.05)}})
    // Cornice of the middle and the court side.
    for(const [f,a] of [[mid,1],[V.F(3.15,5.6,3.15,-4.7),1],[V.F(-3.15,-4.7,-3.15,5.6),1],[north,1]])t.course(f,8.45,{a,b:a,z:1.15})
    loose(TRIM,PLAIN,()=>{m.arch(north,c,.4,4.55,1.97,.42,.16,16);block(north,c-.25,c+.25,6.4,7.2,.3);block(north,-.05,6.35,4.4,4.6,.0)})
    for(const s of SIDES)for(const u of [2.72,5.25]){const [x,z]=P(s*u,-5);loose(PALE,PLAIN,()=>{k.box(frame(x,z,88),.8,.8,.3,.6);k.cone(x,z,.34,.29,.6,3.85,12);k.cone(x,z,.3,.4,3.85,4.05,12);k.box(frame(x,z,88),.85,.85,4.05,4.2)})}
    for(const s of SIDES){const e=s>0?V.F(5.7,-5.35,2.25,-5.35):V.F(-2.25,-5.35,-5.7,-5.35);stone(()=>k.solid([e.at(0),e.at(e.long),e.at(e.long,-.7),e.at(0,-.7)],4.2,4.75));loose(TRIM,PLAIN,()=>{block(e,-.2,e.long+.2,4.75,4.95,.25,-.7);const f=s>0?V.F(9.4,-4.7,3.1,-4.7):V.F(-3.1,-4.7,-9.4,-4.7);m.arch(f,s>0?f.long-.75:.75,.4,2.7,.6,.18,.1,8)})}
  })
  // Tower with the clock.
  k.using(story(['Clock and stag','Uhr und Hirsch'],['A stag among four hounds stands above the clock. The dial also shows the phases of the moon.','Über der Uhr steht ein Hirsch zwischen vier Hunden. Das Zifferblatt zeigt auch die Mondphasen.']),()=>{
    const a=2.6,v0=0,v1=5.1,f=V.F(-a,v1,a,v1),fs=[f,V.F(a,v1,a,v0),V.F(a,v0,-a,v0),V.F(-a,v0,-a,v1)],Y=8.4;stone(()=>{k.solid(V.box(-a-.3,v0-.3,a+.3,v1+.3),Y,Y+.35);k.solid(V.box(-a,v0,a,v1),Y,11.75,{openings:[1.05,4.15].map(u=>[f.at(u),9.75,'round',.62,1.5,.3,'stone'])})})
    for(const g of fs){const L=g.long;t.course(g,11.95,{z:1.05});loose(TRIM,PLAIN,()=>{block(g,-.12,L+.12,9.35,9.55,.14);for(const u of [.32,L*.345,L*.655,L-.32]){for(const d of [-.13,0,.13])block(g,u+d-.05,u+d+.05,9.6,11.1,.1);block(g,u-.24,u+.24,11.05,11.35,.32,-.1,.12)}});loose('#bcae90',PLAIN,()=>{for(const u of [.95,L/2,L-.95])block(g,u-.45,u+.45,8.85,9.2,.04)})
      if(g!==f)loose('#a8a08d',PLAIN,()=>block(g,L*.42,L*.58,9.9,10.8,.05))
      // Scrolls as a gable on each side.
      loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){const c=L/2,p=(u,y)=>at3(g,c+e*u,-.3,y),l=[[2.45,12],[2,12.12],[1.6,12.45],[1.1,12.62],[.75,12.45],[.85,12.2],[1.1,12.25]];for(let i=0;i<l.length-1;i++)k.beam(p(...l[i]),p(...l[i+1]),.6,.2);k.beam(p(2,11.98),p(1,12.15),.4,.4);k.beam(p(1.4,12.1),p(.6,12.2),.4,.4)}block(g,L/2-.75,L/2+.75,11.9,12.7,-.1,-.6)})}
    stone(()=>k.solid(V.box(-1.7,.9,1.7,4.2),11.7,12.75));loose(TRIM,PLAIN,()=>k.solid(V.box(-1.05,1.3,1.05,3.8),12.7,12.95))
    // The dial.
    const c=a,y=10.62,p=(i,r,d)=>at3(f,c+Math.sin(i/12*6.2832)*r,d,y+Math.cos(i/12*6.2832)*r),disc=(r,d,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:24},(_,i)=>p(-i/2,r,d))));loose(TRIM,PLAIN,()=>{block(f,c-.78,c+.78,y-.78,y+.78,.05);m.arch(f,c,y,y,.64,.1,.14,24,0,360)});disc(.64,.07,WHITE);disc(.34,.08,'#4d63a0');loose('#22262b',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(p(i,.42,.085),p(i,.58,.085),i%3?.045:.075,.02);k.beam(p(4,0,.12),p(4,.46,.12),.05,.02);k.beam(p(8.4,0,.13),p(8.4,.34,.13),.06,.02)});loose(GOLD,PLAIN,()=>{for(let i=0;i<12;i++)k.beam(p(i+.5,.12,.09),p(i+.5,.3,.09),.025,.015)})
    {const [x,z]=P(0,2.55);beast(k,m,x,12.95,z,V.bear(0),.98,true)}for(const s of SIDES)for(const v of [4.35,.75]){const [x,z]=P(s*1.72,v);beast(k,m,x,12.5,z,V.bear(s>0?270:90),.78,false)}
  })
  // Lean-to with a green trellis on the east side.
  k.using(story(['Side of the gate','Seite des Tors'],['A low roof of slate leans against the terrace, green trellis covers the wall.','Ein niedriges Schieferdach lehnt an der Terrasse, grünes Spalier bedeckt die Wand.']),()=>{
    const R=V.box(16.5,-11.5,19.6,1.6),f=V.F(19.6,1.6,19.6,-11.5);k.using({ink:'#c9cbb8',kind:PLAIN},()=>k.solid(R,-.6,3,{openings:[2,5,8,11].flatMap(u=>m.lights(f,u,1,{n:1,w:1,h:1.6,kind:'rect',over:false,sill:false}))}));loose(GREEN,PLAIN,()=>{for(let i=0;i<=26;i++)block(f,i*.5,i*.5+.07,.3,3,.05);for(let i=0;i<5;i++)block(f,0,f.long,.5+i*.55,.57+i*.55,.05);for(const u of [2,5,8,11])for(const e of [-1,1])block(f,u+e*.78-.24,u+e*.78+.24,1,2.6,.1)});t.slate(()=>{const p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};o.up(p(20,2,2.9),p(20,-11.9,2.9),p(16.55,-11.9,4.4),p(16.55,2,4.4));k.polygon([p(19.6,1.6,3),p(16.5,1.6,3),p(16.5,1.6,4.35)].reverse());k.polygon([p(19.6,1.6,3),p(16.5,1.6,3),p(16.5,1.6,4.35)]);k.polygon([p(19.6,-11.5,3),p(16.5,-11.5,3),p(16.5,-11.5,4.35)]);k.polygon([p(19.6,-11.5,3),p(16.5,-11.5,3),p(16.5,-11.5,4.35)].reverse())})
  })
  // The bridge.
  k.using({loose:true,...story(['Bridge','Brücke'],['A stone bridge on two arches crosses the dry moat.','Eine Steinbrücke mit zwei Bögen überquert den trockenen Graben.'])},()=>{
    const R=V.ring([[-3.4,5.2],[3.4,5.2],[2.1,8],[1.9,12],[2.6,14],[5,16],[8.2,17],[8.2,18.6],[-8.2,18.6],[-8.2,17],[-5,16],[-2.6,14],[-1.9,12],[-2.1,8]]);k.using({ink:WORN,kind:ASHLAR},()=>k.solid(R,DEEP,.32,{top:['#aaa496',PAVING]}))
    for(const s of SIDES){const f=s>0?V.F(2,12,2.1,8.1):V.F(-2.1,8.1,-2,12);loose('#3d3a33',PLAIN,()=>{const p=(u,y)=>at3(f,u,.04,y),l=[[.3,DEEP],[3.7,DEEP]];for(let i=0;i<=8;i++){const a=Math.PI*i/8;l.push([2+Math.cos(a)*1.7,-1.9+Math.sin(a)*1.5])}k.polygon(l.map(([u,y])=>p(u,y)))});loose(TRIM,PLAIN,()=>m.arch(f,2,DEEP,-1.9,1.6,.35,.12,10))
      const l=[[6.8,7.1],[3.2,7.3],[2.05,8.4],[1.85,12],[2.55,14],[5,16]].map(([u,v])=>P(s*u,v));loose('#3c3f42',IRON,()=>{for(let i=0;i<l.length-1;i++){const [a,b]=[l[i],l[i+1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.round(d/.32),g=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];for(const y of [.5,1.35])k.beam([a[0],y,a[1]],[b[0],y,b[1]],.06);for(let j=0;j<=n;j++){const [x,z]=g(j);k.beam([x,i?.32:.45,z],[x,1.35,z],j===0?.09:.035)}}})
      const [x,z]=P(s*6.6,16.7);k.using({ink:WORN,kind:ASHLAR},()=>{k.box(frame(x,z,88),2.6,1.7,-1,1.7);k.box(frame(x,z,88),2.9,2,1.7,1.95)})
      // Landing before the side doors.
      k.using({ink:WORN,kind:ASHLAR},()=>k.solid(V.box(Math.min(s*2,s*6.8),6.7,Math.max(s*2,s*6.8),7.3),.05,.4))}
  })
}

/** The wing that is left of the house. */
function wing(k,m,o,q,t){
  const {loose,block}=m,V=T,P=V.P,Y=12.8,stone=draw=>k.using({ink:STONE,kind:PLAIN},draw)
  k.using(story(['Left wing','Linker Flügel'],['Of the three wings around the court only this one still stands. The house in the middle was pulled down in 1804.','Von den drei Flügeln um den Hof steht nur noch dieser. Das Haupthaus in der Mitte wurde 1804 abgerissen.']),()=>{
    const f=V.F(-22,-16.5,-22,-57.5),L=f.long,us=[.077,.173,.269,.405,.593,.727,.823,.918].map(t=>t*L),b=V.F(-33,-57.5,-33,-16.5),bs=[3.4,8.4,13.4,18.4,23.4,28.4,33.4,37.8],n=V.F(-22,-57.5,-33,-57.5),s=V.F(-33,-16.5,-22,-16.5)
    const four=(g,list)=>list.flatMap(u=>[...t.win(g,u,.55,1.65,3.45,{cross:[.7],panes:5}),...t.win(g,u,6.05,1.65,4.3,{cross:[.66],panes:6})])
    stone(()=>k.solid(V.box(-33,-57.5,-22,-16.5),-.8,Y,{openings:[...four(f,us),...four(b,bs),...four(n,[2.6,8.4]),...four(s,[8.6])]}))
    for(const g of [f,b,n,s]){t.course(g,Y,{z:1.25});o.lines(g,[[.2,.25,.14],[5,.3,.14],[5.55,.2,.12],[11,.16,.1]])}
    o.strips(f,[.5,...[.123,.221,.337,.453,.545,.66,.775,.87].map(t=>t*L),L-.5],5.75,11,{w:.55,out:.1});loose('#cfbf99',PLAIN,()=>{for(const [y,h] of Array.from({length:7},(_,i)=>[.5+i*.62,.05]))for(const [a,c] of [[-1.15,-.1],...us.map((u,i)=>[u,us[i+1]??L+1])])block(f,Math.max(0,a+1.15),Math.min(L,c-1.15),y,y+h,.03)})
    // Trophy between the fourth and fifth window.
    loose('#cdbb92',PLAIN,()=>{const u=.499*L;block(f,u-.12,u+.12,6.4,10.4,.16);for(const [y,w] of [[6.6,.35],[7.4,.55],[8.3,.42],[9.1,.6],[9.9,.38]]){k.beam(at3(f,u-w,.12,y),at3(f,u+w,.12,y+.3),.32,.2);k.beam(at3(f,u+w,.12,y-.1),at3(f,u-w,.12,y+.35),.2,.2)}block(f,u-.45,u+.45,10.45,10.65,.25)})
    t.hip(V,-33,-57.5,-22,-16.5,Y+.05,21,{r0:4.2,r1:4.6,over:.45})
    const small=(g,u)=>{const d=g.part(u-.95,u+.95,.02),h=2.35,open=o.cross(d,.95,Y+.5,1.05,1.45,{cross:[],n:1,panes:3,rim:0,sill:false,ink:WHITE,deep:.25});stone(()=>k.solid([d.at(0),d.at(1.9),d.at(1.9,-2.4),d.at(0,-2.4)],Y-.4,Y+h,{openings:open}));loose(TRIM,PLAIN,()=>{for(const e of [.18,1.72])block(d,e-.14,e+.14,Y,Y+h-.3,.12);block(d,-.2,2.1,Y+h-.3,Y+h-.08,.2);k.solid([d.at(-.3,.3),d.at(2.2,.3),d.at(2.2,-2.5),d.at(-.3,-2.5)],Y+h-.08,Y+h+.12);const [x,z]=d.at(.95,.1);k.cone(x,z,.1,.22,Y+h+.1,Y+h+.4,7)})}
    // The large dormers with a round top, the crescent and the initials.
    const large=(g,u)=>{const w=3,d=g.part(u-w/2,u+w/2,.05),c=w/2,h=3.1,open=m.lights(d,c,Y-.25,{n:1,w:1.55,h:3.05,kind:'round',over:false,sill:false,back:'pane',deep:.3,bars:[3,6,WHITE]});stone(()=>k.solid([d.at(0),d.at(w),d.at(w,-3),d.at(0,-3)],Y-.6,Y+h,{openings:open}));loose(WHITE,PLAIN,()=>block(d,c-.78,c+.78,Y+1.85,Y+1.98,-.1,-.26));loose(TRIM,PLAIN,()=>{m.arch(d,c,Y-.2,Y+2.02,.8,.2,.12,10);for(const e of [.28,w-.28]){block(d,e-.22,e+.22,Y-.3,Y+h-.4,.2);block(d,e-.3,e+.3,Y+h-.62,Y+h-.4,.3)}block(d,-.15,w+.15,Y+h-.4,Y+h-.15,.26);block(d,-.3,w+.3,Y+h-.15,Y+h+.05,.45)
        const n=8,e=i=>[c-1.65+i*3.3/n,Y+h+.1+Math.sin(i/n*Math.PI)*.75];k.polygon([at3(d,-.1,.1,Y+h),at3(d,w+.1,.1,Y+h),...Array.from({length:n+1},(_,i)=>at3(d,e(n-i)[0],.1,e(n-i)[1]))]);for(let i=0;i<n;i++)k.beam(at3(d,e(i)[0],.05,e(i)[1]),at3(d,e(i+1)[0],.05,e(i+1)[1]),.7,.2)
        for(const s of [-1,1]){const y=Y+h+.35;k.beam(at3(d,c+s*.95-.22,0,y),at3(d,c+s*.95-.22,0,y+.75),.09);k.beam(at3(d,c+s*.95+.22,0,y),at3(d,c+s*.95+.22,0,y+.75),.09);k.beam(at3(d,c+s*.95-.22,0,y+.38),at3(d,c+s*.95+.22,0,y+.38),.08);k.beam(at3(d,c+s*.95-.22,0,y+.72),at3(d,c+s*.95+.22,0,y+.72),.08)}const [x,z]=d.at(c,0);k.cone(x,z,.16,.08,Y+h+.8,Y+h+1.15,8);t.moon(x,Y+h+1.05,z,d.turn,.32)})
      k.using({ink:LEAD,kind:PLAIN,loose:true},()=>{const e=i=>[c-1.65+i*3.3/8,Y+h+.16+Math.sin(i/8*Math.PI)*.75];for(let i=0;i<8;i++){const [a,y]=e(i),[g,z]=e(i+1);o.up(at3(d,a,-.2,y),at3(d,g,-.2,z),at3(d,g,-4.2,z),at3(d,a,-4.2,y))}})}
    us.forEach((u,i)=>[0,2,5,7].includes(i)?small(f,u):large(f,u));bs.forEach((u,i)=>[1,3,4,6].includes(i)?large(b,u):small(b,u))
    t.stackOf(V,-27.2,-17,12,2.3,1.5,24,{star:true});t.stackOf(V,-27.6,-55.5,12,2.6,1.5,23);for(const v of [-48.3,-34.6,-22.6])t.stackOf(V,-27.4,v,19.5,1.6,1.1,23.2)
    // Coat of arms on the lower part of the great chimney, against the wall.
    stone(()=>k.solid(V.box(-28.6,-16.6,-25.8,-15.9),5,13));loose(TRIM,PLAIN,()=>k.solid(V.box(-28.8,-16.7,-25.6,-15.7),12.7,13.1))
    for(const [u,v,b] of [[-21.9,-16.6,150],[-21.9,-57.4,30],[-33.1,-57.4,330]]){const [x,z]=P(u,v);t.turret(x,z,1.15,4.5,13.9,b)}
  })
  k.using(story(['Corner building','Eckbau'],['A smaller building with a tall chimney and a little round turret stands at the south end of the wing.','Ein kleinerer Bau mit hohem Kamin und einem runden Türmchen steht am Südende des Flügels.']),()=>{
    const B=[-38.6,-18.2,-32,-12.6],f=V.F(-38.6,-12.6,-32,-12.6),w=V.F(-38.6,-18.2,-38.6,-12.6),e=V.F(-32,-12.6,-32,-16.4);stone(()=>k.solid(V.box(...B),-.8,11.6,{openings:[...t.win(f,3.6,6,1.2,2.6),...t.win(f,3.6,1,1.2,2.4),...t.win(w,2.8,6,1.2,2.6),...t.win(w,2.8,1,1.2,2.4)]}));for(const g of [f,w,e,V.F(-32,-18.2,-38.6,-18.2)]){t.course(g,11.6);o.lines(g,[[4.8,.25,.13]])}t.hip(V,-38.6,-18.2,-32,-12.6,11.65,14.3,{along:'u',r0:2.3,r1:2.3});t.stackOf(V,-37.4,-13.4,11,1.5,1.2,18.2);const [x,z]=P(-32.2,-12.7);t.turret(x,z,1.05,5.5,13.4,170)
  })
  // Terrace on brackets and the wall with an arch over to the gate, and its counterpart in the east.
  k.using(story(['Terrace walls','Terrassenmauern'],['Walls with arches and balustrades of interlaced bands join the gate to the wings.','Mauern mit Bögen und Brüstungen aus verschlungenen Bändern verbinden das Tor mit den Flügeln.']),()=>{
    const f=V.F(-13.9,-9.6,-13.9,-16),g=V.F(-15.3,-16,-15.3,-9.6);stone(()=>k.solid(V.box(-15.3,-16,-13.9,-9.6),-.8,5,{openings:[[f.at(3.2),.4,'round',2.9,3.6,.65,'open'],[g.at(3.2),.4,'round',2.9,3.6,.65,'open']]}));for(const h of [f,g]){t.course(h,5);t.strap(h,0,h.long,5,{out:-.1})}
    const h=V.F(-30,-14.6,-15.4,-14.6);stone(()=>k.solid(V.box(-30,-16.6,-15.4,-14.6),4.5,5.1));loose(TRIM,PLAIN,()=>{for(let i=0;i<9;i++){const u=.6+i*1.65;block(h,u-.2,u+.2,3.4,4.5,-.1,-2,-1.5)}});t.strap(h,.05,h.long-.05,5.1);t.course(h,5.1)
    const e=V.F(18.6,-16.2,12.8,-16.2),j=V.F(12.4,-16.2,12.4,-11.2),i=V.F(12.8,-15,18.6,-15);stone(()=>{k.solid(V.box(12.4,-16.2,18.6,-15),-.8,5,{openings:[[e.at(2.9),.4,'round',2.3,3.3,.6,'open'],[i.at(2.9),.4,'round',2.3,3.3,.6,'open']]});k.solid(V.box(12.4,-15,13.6,-11.2),-.8,5)});for(const h of [e,j,i]){t.course(h,5,{a:0,b:0});t.strap(h,.1,h.long-.1,5,{out:-.15})}
  })
}

/** The chapel on the plan of a Greek cross with a dome in the middle. */
function chapel(k,m,o,q,t){
  const {loose,block}=m,V=T,P=V.P,stone=draw=>k.using({ink:STONE,kind:PLAIN},draw),A=-35.7,X=33.3
  k.using(story(['Chapel','Schlosskapelle'],['Round inside, on the plan of a Greek cross. Two pyramids of stone flank its front to the court.','Innen rund, auf dem Grundriss eines griechischen Kreuzes. Zwei Pyramiden aus Stein rahmen die Front zum Hof.']),()=>{
    // Front with two towers.
    const f=V.F(26.3,A-6.3,26.3,A+6.3),c=6.3;stone(()=>k.solid(V.box(26.3,A-6.3,31,A+6.3),-.8,10.8,{openings:[[f.at(c),.7,'rect',1.6,2.8,.5,'dark'],...[-1,1].map(e=>[f.at(c+e*3.5),.7,'rect',1.05,2,.35,'door']),[f.at(c),5.05,'round',1.9,1.95,.35,'door'],...[-1,1].flatMap(e=>t.win(f,c+e*4.2,5.3,.95,1.2,{cross:[],panes:0,back:'door'}))]}))
    const fs=[f,V.F(26.3,A+6.3,31,A+6.3),V.F(31,A-6.3,26.3,A-6.3)];for(const g of fs){t.course(g,10.85,{z:1.2,b:g===fs[1]?0:1,a:g===fs[2]?0:1});o.lines(g,[[.5,.35,.12]])}
    loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){for(const d of [1.45,2.1])block(f,c+e*d-.2,c+e*d+.2,5.3,9.5,.16);block(f,c+e*1.78-.62,c+e*1.78+.62,9.4,9.7,.26);block(f,c+e*4.2-.75,c+e*4.2+.75,7.2,8.1,.1);block(f,c+e*4.2-.95,c+e*4.2+.95,8.1,8.3,.25);k.beam(at3(f,c+e*4.2-.8,.1,8.35),at3(f,c+e*4.2,.1,8.75),.25,.14);k.beam(at3(f,c+e*4.2+.8,.1,8.35),at3(f,c+e*4.2,.1,8.75),.25,.14)}m.arch(f,c,5.05,6.05,.97,.25,.16,12);m.arch(f,c,8.1,8.1,.62,.16,.2,16,0,360)});loose(WHITE,PLAIN,()=>{k.polygon(Array.from({length:16},(_,i)=>at3(f,c+Math.cos(i/16*6.2832)*.62,.05,8.1+Math.sin(i/16*6.2832)*.62)));for(const e of [-1,1]){k.beam(at3(f,c+e*.7,.12,8.4),at3(f,c+e*1.05,.12,7.3),.32,.16);k.beam(at3(f,c+e*1,.12,8.5),at3(f,c+e*.8,.12,8.85),.2,.14)}k.beam(at3(f,c,.14,7.8),at3(f,c,.14,8.4),.4,.14)});loose('#7b725d',PLAIN,()=>block(f,c-1.8,c+1.8,9.85,10.1,.08))
    // Segment gable above the cornice.
    loose(TRIM,PLAIN,()=>{const n=12,e=i=>[c-2.9+i*5.8/n,10.95+Math.sin(i/n*Math.PI)*1.15];k.polygon([at3(f,c-2.9,.05,10.9),at3(f,c+2.9,.05,10.9),...Array.from({length:n-1},(_,i)=>at3(f,e(n-1-i)[0],.05,e(n-1-i)[1]))]);for(let i=0;i<n;i++)k.beam(at3(f,e(i)[0],.12,e(i)[1]),at3(f,e(i+1)[0],.12,e(i+1)[1]),.6,.22);block(f,c-.35,c+.35,12.05,12.4,.2);block(f,c-.07,c+.07,12.4,13.3,.12,-.02);block(f,c-.3,c+.3,12.85,12.98,.12,-.02);k.beam(at3(f,c-1,.12,11.3),at3(f,c+1,.12,11.3),.4,.12)})
    stone(()=>k.solid(V.box(26.6,A-2.4,31,A+2.4),10.8,13));t.strap(V.F(26.45,A-2.3,26.45,A+2.3),0,4.6,12.95,{every:1.5});loose(TRIM,PLAIN,()=>block(V.F(26.6,A-2.3,26.6,A+2.3),0,4.6,12.75,12.95,.2))
    for(const s of SIDES){const v=A+s*4.3,R=V.box(26.4,v-2.05,30.5,v+2.05),g=facesOf([...R].reverse());stone(()=>k.solid(R,10.7,13.9,{openings:g.flatMap(e=>t.win(e,e.long/2,11.65,.62,1.2,{cross:[],panes:2}))}));for(const e of g)loose(TRIM,PLAIN,()=>{block(e,-.1,e.long+.1,13.65,13.78,.1);block(e,-.22,e.long+.22,13.78,13.95,.22)})
      // The pyramid.
      const [x,z]=P(28.45,v),top=22.4,B=V.box(26.25,v-2.2,30.65,v+2.2);k.using({ink:SPIRE,kind:ASHLAR},()=>{const T1=V.box(28.2,v-.25,28.7,v+.25);for(let i=0;i<4;i++){const j=(i+1)%4,p=([a,b],y)=>[a,y,b];o.up(p(B[i],13.95),p(B[j],13.95),p(T1[j],top),p(T1[i],top))}k.lid(T1,top)});loose(GOLD,PLAIN,()=>{k.cone(x,z,.16,.12,top,top+.7,8);for(let i=0;i<6;i++){const a=i/6*Math.PI;let l;for(let j=0;j<=12;j++){const b=j/12*6.2832,p=[x+Math.cos(b)*.5*Math.cos(a),top+1.15+Math.sin(b)*.5,z+Math.cos(b)*.5*Math.sin(a)];if(l)k.beam(l,p,.06);l=p}}k.cone(x,z,.05,.03,top+1.6,top+2.1,6);t.moon(x,top+1.75,z,V.turn+90,.24,GOLD)})}
    // Dome and lantern.
    const [x,z]=P(X,A);stone(()=>k.cone(x,z,4.9,4.9,9,13.5,40));loose(TRIM,PLAIN,()=>{k.cone(x,z,5,5.2,13.2,13.55,40)});o.bell(x,z,[[5.1,13.55],[4.75,14.3],[3.9,15.35],[2.8,16.05],[1.9,16.4]],{ink:'#8f8c84',kind:ASHLAR});loose(TRIM,PLAIN,()=>{k.cone(x,z,2,2,16.2,16.5,24);k.cone(x,z,1.75,1.75,16.5,17,24);for(let i=0;i<8;i++)for(const d of [-7,7]){const a=(i*45+d)/57.2958;k.cone(x+Math.sin(a)*1.5,z-Math.cos(a)*1.5,.14,.12,17,19.35,7);}k.cone(x,z,1.7,1.7,19.3,19.6,24);k.cone(x,z,1.72,1.95,19.6,19.85,24);k.cone(x,z,1.6,1.6,19.85,20.2,24)});loose('#3f5a4b',GLASS,()=>k.cone(x,z,1.12,1.12,17,19.35,16));o.bell(x,z,[[1.65,20.2],[1.45,20.6],[.9,20.95],[.2,21.1]],{ink:LEAD,kind:PLAIN,n:20})
    loose('#2f3336',IRON,()=>{const [a0,b0]=P(X,A+1),w=[a0-x,b0-z];const p=(a,y)=>[x+w[0]*a,y,z+w[1]*a];k.cone(x,z,.09,.05,21,24.2,6);k.beam(p(-.85,22.95),p(.85,22.95),.1);for(const s of SIDES){k.beam(p(s*.6,21.1),p(s*.12,22),.07);k.beam(p(s*.2,22.6),p(s*.45,22.95),.05);k.beam(p(s*.2,23.3),p(s*.45,22.95),.05);k.beam(p(s*.85,22.8),p(s*.85,23.1),.09)}k.beam(p(-.15,24.05),p(.15,24.05),.09)})
    // Three arms with curved ends and curved gables: bearing in the grid, reach, half width.
    for(const [turn,reach,half] of [[90,7.3,3.9],[0,7.9,3.9],[180,7.7,3.9]]){
      const a=turn/57.2958,d=[Math.sin(a),-Math.cos(a)],r=[-d[1],d[0]],Q=(w,l)=>P(X+r[0]*w+d[0]*l,A+r[1]*w+d[1]*l),sag=1.5,ws=[-half,-2.55,-1.15,1.15,2.55,half],end=ws.map(w=>Q(w,reach-sag*(w/half)**2)),ring=[...end,Q(half,0),Q(-half,0)],mid=face(end[3],end[2]),ok=mid.at(0,1),near=Math.hypot(ok[0]-x,ok[1]-z)>Math.hypot(mid.at(0,-1)[0]-x,mid.at(0,-1)[1]-z),fm=near?mid:face(end[2],end[3]),facets=ws.slice(1).map((_,i)=>near?face(end[i+1],end[i]):face(end[i],end[i+1]))
      stone(()=>k.solid(ring,-.8,10.4,{openings:m.lights(fm,1.15,3.7,{n:1,w:1.65,h:5,kind:'round',over:false,sill:true,back:'pane',deep:.45,bars:[4,11,'#5b6165']})}));loose(TRIM,PLAIN,()=>{m.arch(fm,1.15,3.7,7.88,.85,.22,.1,10);for(const e of facets){block(e,-.03,e.long+.03,.6,.95,.12);block(e,-.02,e.long+.02,2.9,3.1,.1)}})
      for(const e of [near?face(ring[0],Q(-half,4.2)):face(Q(-half,4.2),ring[0]),near?face(Q(half,4.2),ring[5]):face(ring[5],Q(half,4.2))]){t.course(e,10.4,{a:0,b:0});t.course(e,8.2,{a:0,b:0,z:.6})}for(const e of facets)t.course(e,10.4,{a:.3,b:.3})
      // The gable follows the round wall.
      const n=16,g=i=>{const w=-half+2*half*i/n;return {o:Q(w*1.02,reach-sag*(w/half)**2+.02),i:Q(w,3.5),y:10.4+Math.sin(i/n*Math.PI)*1.55}},pt=(p,y)=>[p[0],y,p[1]];stone(()=>{for(let i=0;i<n;i++){const u=g(i),v=g(i+1),l=[pt(u.o,10.35),pt(v.o,10.35),pt(v.o,v.y),pt(u.o,u.y)];near?k.quad(l[1],l[0],l[3],l[2]):k.quad(...l)}});k.using({ink:'#8f8c84',kind:ASHLAR},()=>{for(let i=0;i<n;i++){const u=g(i),v=g(i+1);o.up(pt(u.o,u.y),pt(v.o,v.y),pt(v.i,v.y+.7),pt(u.i,u.y+.7))}});loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++){const u=g(i),v=g(i+1);k.beam(pt(u.o,u.y+.02),pt(v.o,v.y+.02),.75,.26)}})}
    for(const [u,v] of [[37.3,A-4.6],[37.3,A+4.6]]){const R=V.box(u-1.8,v-1.6,u+1.3,v+1.6);stone(()=>k.solid(R,-.8,9.8));for(const e of facesOf([...R].reverse()))t.course(e,9.8);k.using({ink:'#e8e6df',kind:CLOTH},()=>k.lid(V.box(u-1.8,v-1.6,u+1.3,v+1.6),9.86))}
  })
  // The portico before the front.
  k.using(story(['Portico','Vorhalle'],['Slender columns, in pairs beside the door, carry a balcony.','Schlanke Säulen, neben der Tür in Paaren, tragen einen Balkon.']),()=>{
    const f=V.F(23.4,A-6.2,23.4,A+6.2),c=6.2,ends=[V.F(23.4,A+6.2,26.4,A+6.2),V.F(26.4,A-6.2,23.4,A-6.2)];k.using({ink:STONE,kind:PLAIN},()=>{k.solid(V.box(22.9,A-6.4,26.5,A+6.4),-.4,.7);k.solid(V.box(22.5,A-6.7,26.5,A+6.7),-.4,.52);k.solid(V.box(23.4,A-6.2,26.5,A+6.2),4,4.9)});loose(MARBLE,PLAIN,()=>{for(let i=0;i<6;i++)block(f,1.1+i*2.04-.5,1.1+i*2.04+.5,4.25,4.5,.04)})
    for(const g of [f,...ends]){t.course(g,4.95,{b:g===ends[0]?0:1,a:g===ends[1]?0:1});t.strap(g,.05,g.long-.05,4.9,{every:2,out:-.25})}
    for(const e of [-1,1]){for(const d of [1.55,2.3,4.95]){const [x,z]=f.at(c+e*d,-.45);loose(PALE,PLAIN,()=>{k.box(frame(x,z,84),.66,.66,.7,.95);k.cone(x,z,.27,.22,.95,3.7,12);k.cone(x,z,.23,.33,3.7,3.88,10);k.box(frame(x,z,84),.64,.64,3.88,4.02)})}k.using({ink:TRIM,kind:PLAIN},()=>{const u=c+e*5.75;k.solid([f.at(u-.4),f.at(u+.4),f.at(u+.4,-.85),f.at(u-.4,-.85)],.6,4.02);})}
  })
}

/** The funeral chapel of Diane de Poitiers. */
function tomb(k,m,o,q,t){
  const {loose,block}=m,V=F,P=V.P,stone=draw=>k.using({ink:STONE,kind:PLAIN},draw),w=6.3,Y=11.2
  k.using(story(['Funeral chapel','Grabkapelle'],['Built for the tomb of Diane de Poitiers. She has rested here again since 29 May 2010.','Gebaut für das Grab der Diane de Poitiers. Seit dem 29. Mai 2010 ruht sie wieder hier.']),()=>{
    const f=V.F(-w,9,w,9),e=V.F(w,8,w,-9),g=V.F(-w,-9,-w,8),n=V.F(w,-9,-w,-9),c=w
    k.using({ink:BRICKS,kind:BRICK},()=>k.solid(V.box(-w,-9,w,8),-.6,Y,{openings:[e,g].flatMap(h=>[[h.at(h===e?8.2:h.long-8.2),1.3,'round',1.6,4,.5,'dark']])}));stone(()=>k.solid(V.box(-w-.1,7.4,w+.1,9),-.6,Y,{openings:[[f.at(c),.6,'rect',1.9,3.3,.6,'door'],...[-1,1].map(s=>[f.at(c+s*4.1),2.5,'round',1.35,3.1,.45,'stone']),[f.at(c),7.2,'round',1.4,1.4,.4,'pane']]}))
    for(const h of [e,g,n]){t.course(h,Y,{z:1.5});o.lines(h,[[.2,.5,.1],[4.9,.3,.08],[5.9,.22,.08],[9.9,.3,.1]]);loose(TRIM,PLAIN,()=>{for(const u of [.3,h===n?h.long-.3:h===e?h.long-.3:h.long*.5,h.long/2,h.long-.3])block(h,Math.max(0,u-.32),Math.min(h.long,u+.32),0,10,.07)});if(h!==n)loose(TRIM,PLAIN,()=>m.arch(h,h===e?8.2:h.long-8.2,.3,4.5,.8,.4,.12,10))}
    t.course(f,Y,{z:1.8});o.lines(f,[[.2,.4,.2]]);for(const s of SIDES)for(const u of [2.6,5.6]){loose(TRIM,PLAIN,()=>block(f,c+s*u-.65,c+s*u+.65,.1,1.2,.3));q.pilaster(f,c+s*u,1.2,10.1,{w:.95,out:.2,ink:TRIM,flutes:1})}
    loose(TRIM,PLAIN,()=>{for(const s of SIDES){const u=c+s*4.1;m.arch(f,u,2.5,4.92,.7,.14,.1,8);block(f,u-.9,u+.9,2.2,2.45,.28);block(f,u-.75,u+.75,6.9,8.4,.08);block(f,u-.9,u+.9,8.4,8.6,.2);block(f,c+s*1.15-.16,c+s*1.15+.16,.6,4,.14);block(f,c+s*1.55-.16,c+s*1.55+.16,3.8,4.7,.35,-.1,.12)}block(f,c-1.35,c+1.35,3.95,4.25,.16);block(f,c-1.9,c+1.9,4.7,4.95,.5);block(f,c-1.05,c+1.05,5.2,6.3,.06);m.arch(f,c,7.9,7.9,.72,.4,.18,20,0,360)});loose('#b8835f',PLAIN,()=>block(f,c-.8,c+.8,5.4,6.1,.09));loose(MARBLE,PLAIN,()=>{for(const s of SIDES)block(f,c+s*4.1-.4,c+s*4.1+.4,7.25,8.05,.1)})
    for(const s of SIDES){{const [x,z]=f.at(c+s*4.1,-.12);m.figure(x,2.5,z,2.35,{ink:'#eae4d5',turn:V.bear(180),n:8})}{const [x,z]=f.at(c+s*1.6,.4);m.figure(x,4.95,z,2.3,{ink:'#eae4d5',turn:V.bear(180-s*15),n:8,arm:s>0})}}
    // Attic with panels, flat gable and the group on top.
    const a=V.F(-5.2,8.9,5.2,8.9),b=V.F(-2.7,8.9,2.7,8.9);stone(()=>{k.solid(V.box(-5.2,7.8,5.2,8.9),Y,13.9);k.solid(V.box(-2.7,7.8,2.7,8.9),13.8,15.6)});t.course(a,13.95);t.course(b,15.65);loose(TRIM,PLAIN,()=>{for(const u of [1.6,5.2,8.8]){const h=u===5.2?1.5:.95;block(a,u-h,u+h,11.8,13.2,.08)}k.beam(at3(a,2.5,.1,14),at3(a,5.2,.1,14.75),.4,.22);k.beam(at3(a,7.9,.1,14),at3(a,5.2,.1,14.75),.4,.22);for(const s of SIDES){const p=(u,y)=>at3(a,5.2+s*u,-.5,y);k.beam(p(4.6,14.1),p(3.6,14.6),.6,.4);k.beam(p(3.6,14.6),p(3,15.5),.6,.4);block(a,5.2+s*4.7-.35,5.2+s*4.7+.35,13.95,14.7,-.1,-.8)}});loose('#b8835f',PLAIN,()=>block(a,4.5,5.9,12.1,12.9,.11));loose('#b7ab8d',PLAIN,()=>{const [x,z]=P(0,8.35);k.box(frame(x,z,86),2.2,.8,15.65,16.6);k.box(frame(x,z,86),2.5,1,16.6,16.8)});for(const s of SIDES){const [x,z]=P(s*1.75,8.35);m.figure(x,15.65,z,1.9,{ink:'#b7ab8d',turn:V.bear(180+s*30),n:7});}{const [x,z]=P(0,8.35);m.figure(x,16.8,z,1.6,{ink:'#b7ab8d',turn:V.bear(180),n:7,arm:true})}
    // Steep roof between the front and the gable at the back.
    t.hip(V,-w,-8.7,w,7.9,Y+.05,18.9,{r0:0,r1:0,gables:[1,1],over:.35});stone(()=>m.gable(n,Y,19,{thick:.6,cope:TRIM,copeWide:.55}));{const [x,z]=P(0,-8.7);k.using({ink:TRIM,kind:PLAIN},()=>{k.box(frame(x,z,86),.7,.7,18.7,19.9);k.box(frame(x,z,86),.95,.95,19.9,20.1);for(const s of SIDES){const [a,b]=P(s*(w+.1),-8.7);k.box(frame(a,b,86),.8,.8,Y,12.6);k.box(frame(a,b,86),1.05,1.05,12.6,12.8)}})}
    // Low chapel on the east side.
    const l=V.F(w+2.7,-1.4,w+2.7,-8.6),s0=V.F(w,-1.4,w+2.7,-1.4),s1=V.F(w+2.7,-8.6,w,-8.6);k.using({ink:BRICKS,kind:BRICK},()=>k.solid(V.box(w-.1,-8.6,w+2.7,-1.4),-.6,7.2,{openings:[...m.lights(l,1.6,3.4,{n:1,w:.45,h:.8,kind:'rect',over:false}),...m.lights(l,5.6,3.4,{n:1,w:.45,h:.8,kind:'rect',over:false})]}));for(const h of [l,s0,s1]){o.lines(h,[[4.7,.35,.14],[6.95,.3,.2]]);loose(TRIM,PLAIN,()=>{for(const u of [.25,h.long-.25])block(h,u-.25,u+.25,0,7,.06)})}k.using({ink:LEAD,kind:CLOTH},()=>{const p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};o.up(p(w+3,-1.1,7.2),p(w+3,-8.9,7.2),p(w,-8.9,8.3),p(w,-1.1,8.3))})
  })
  k.using({loose:true},()=>{const y=.1;k.using({ink:BRICKS,kind:BRICK},()=>{for(const [a,b] of [[-10,-1.6],[1.6,20.5]]){k.solid(V.box(a,12.2,b,12.65),-1.2,y+.95)}});k.using({ink:WORN,kind:ASHLAR},()=>{for(const [a,b] of [[-10,-1.6],[1.6,20.5]]){k.solid(V.box(a-.05,12.1,b+.05,12.75),y+.9,y+1.15)}});loose('#33373b',IRON,()=>{const p=(u,h)=>{const [x,z]=P(u,10.6);return [x,h,z]};for(const h of [.4,2.2])k.beam(p(-10,h),p(6.4,h),.06);for(let i=0;i<=54;i++)k.beam(p(-10+i*.303,0),p(-10+i*.303,2.5),i%9?.035:.09)});k.using({ink:HEDGE,kind:LEAVES},()=>k.solid(V.box(6.6,9.6,20.5,11.2),-.5,2.5))})
}

/** The dry moat: its outer wall along the street, the wall of the castle with spouts, the terrace in the east. */
const EDGE=[[-79,13],[-60,13.3],[-50,13.3],[-38,13],[-25,14.4],[-14,15.3],[-8.3,15.4]],EDGE2=[[8.3,15.5],[14,14.7],[25,14.4],[38,13.7],[50,15],[62,15.9],[75,17],[84,17.6],[91,18]]
function moat(k,m,o,q,t){
  const {loose,block}=m,V=T,P=V.P,brick=draw=>k.using({ink:BRICKS,kind:BRICK},draw)
  k.using(story(['Dry moat','Trockener Graben'],['Walls of brick and stone line the dry moat. Spouts of stone like cannon barrels lead the rain into it.','Mauern aus Ziegel und Stein säumen den trockenen Graben. Speier aus Stein leiten wie Kanonenrohre den Regen hinein.']),()=>{
    for(const line of [EDGE,EDGE2])for(let i=0;i<line.length-1;i++){const [a,b]=[line[i],line[i+1]],f=face(P(...b),P(...a)),L=f.long,R=(o0,o1)=>[f.at(0,o0),f.at(L,o0),f.at(L,o1),f.at(0,o1)];k.using({ink:'#b3866a',kind:BRICK},()=>k.solid(R(0,-2.6),DEEP,.3,{top:['#a99c80',EARTH]}));brick(()=>k.solid(R(.02,-.5),.1,1.15));loose(WORN,PLAIN,()=>{block(f,0,L,1.15,1.42,.12,-.62);block(f,0,L,-.1,.14,.12);const n=Math.round(L/3.8),h=face(f.at(L,-.5),f.at(0,-.5));for(let j=0;j<=n;j++){const u=Math.min(L-.25,Math.max(.25,j*L/n));block(f,u-.25,u+.25,DEEP,1.15,.05);block(h,L-u-.25,L-u+.25,.2,1.15,.05)}})}
    // Wall of the castle: [from, to, height of its top].
    const walls=[[[-61,3],[-50,3],.9],[[-50,3],[-38,4.3],1.4],[[-38,4.3],[-17.3,4.2],2.2],[[17,4.4],[36,4.4],1.1],[[36,4.4],[73,4.6],1.15]];walls.forEach(([a,b,y],i)=>{const f=face(P(...a),P(...b)),L=f.long,east=i===4;brick(()=>{k.solid([f.at(0),f.at(L),f.at(L,-2.8),f.at(0,-2.8)],DEEP,i>2?y-.25:.55,{top:[GRASS,EARTH]});k.solid([f.at(0,-.02),f.at(L,-.02),f.at(L,-.5),f.at(0,-.5)],.3,y)});k.using({ink:'#cfc8b6',kind:ASHLAR},()=>block(f,0,L,DEEP,-2.6,.06,-.1,.35));loose(TRIM,PLAIN,()=>{block(f,0,L,y-.2,y+.08,.18,-.62);block(f,0,L,-.35,-.1,.1);const n=Math.max(1,Math.round(L/3.4));for(let j=0;j<=n;j++){const u=Math.min(L-.3,Math.max(.3,j*L/n));block(f,u-.3,u+.3,-2.6,y-.3,.04)}for(let j=0;j<n;j++){const u=(j+.5)*L/n;k.beam(at3(f,u,0,y-.75),at3(f,u,.95,y-.85),.26);block(f,u-.2,u+.2,y-1.35,y-.9,.4,-.1,.05)}})
      if(east)t.strap(f,0,L-3,y,{out:-1.6,h:.95,every:3.2})})
    // The terrace garden, 1.5 m above the lawn, with two small domes at its west end.
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(V.box(36.6,-9.6,63.4,2.5),-.6,1.95,{top:[GRASS,EARTH]}));for(const f of [V.F(63.4,-9.3,37,-9.3)]){loose(TRIM,PLAIN,()=>block(f,0,f.long,1.75,2,.12));t.strap(f,0,f.long,1.95,{h:1.1,every:3.4,out:-.2})}
    for(const v of [-7.6,.2]){const [x,z]=P(38.2,v),r=1.75;k.using({ink:STONE,kind:PLAIN},()=>k.cone(x,z,r,r,1.5,3.1,20));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.12,r+.2,3,3.2,20));o.bell(x,z,[[r+.05,3.2],[r*.85,3.75],[r*.5,4.15],[.1,4.35]],{ink:'#9a9484',kind:ASHLAR,n:20})}
    // Outer wall of the moat in the north-east and the wall of the court there.
    const e=V.F(77,3,77,-36),h=V.F(77,-47,77,-60);for(const f of [e,h]){brick(()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-2.6),f.at(0,-2.6)],DEEP,.5,{top:[GRAVEL,EARTH]}));loose(TRIM,PLAIN,()=>block(f,0,f.long,.3,.55,.15,-.5))}{const f=V.F(90,-60,90,18);k.using({ink:'#b3866a',kind:BRICK},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-2.6),f.at(0,-2.6)],DEEP,.45,{top:[GRASS,EARTH]}));loose(WORN,PLAIN,()=>block(f,0,f.long,.4,.65,.1,-.5))}
    {const f=V.F(77,-60,90,-60);k.using({ink:'#b3866a',kind:BRICK},()=>k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-2),f.at(0,-2)],DEEP,.4,{top:[GRASS,EARTH]}))}{k.using({ink:'#b3866a',kind:BRICK},()=>{k.solid(V.box(-79,-8,-70,-6),DEEP,.4,{top:[GRASS,EARTH]});k.solid(V.box(-81,-8,-79,15),DEEP,.4,{top:[GRASS,EARTH]})})}
  })
}

/** Smaller buildings on the edge: pavilions of brick and stone, the south-west house and the east gate. */
function lodges(k,m,o,q,t){
  const {loose,block}=m,V=T,P=V.P,stone=draw=>k.using({ink:STONE,kind:PLAIN},draw)
  /** A pavilion of brick and stone with a steep roof, a sloping foot and dormers. */
  const pavilion=(u0,v0,u1,v1,Y,top,{wins,dorm,along='v',r=2.6})=>{
    const fs=[V.F(u0,v1,u1,v1),V.F(u1,v1,u1,v0),V.F(u1,v0,u0,v0),V.F(u0,v0,u0,v1)],open=fs.map((f,i)=>wins[i].flatMap(u=>o.cross(f,u,1.75,1.35,2.4,{n:2,cross:[.62],rim:.28,post:.14,panes:3,ink:TRIM})));k.using({ink:BRICKS,kind:BRICK},()=>k.solid(V.box(u0,v0,u1,v1),DEEP,Y,{openings:open.flat()}))
    fs.forEach((f,i)=>{const L=f.long;loose(TRIM,PLAIN,()=>{block(f,-.05,L+.05,1.05,1.35,.18);block(f,-.05,L+.05,Y-.75,Y-.5,.1);block(f,-.3,L+.3,Y-.2,Y,.35);block(f,-.15,L+.15,Y-.4,Y-.2,.2);const n=Math.round((Y-2)/.42);for(let j=0;j<n;j++){const w=j%2?.42:.75,y=1.4+j*(Y-2.15)/n;block(f,-.03,w,y,y+(Y-2.15)/n-.02,.035);block(f,L-w,L+.03,y,y+(Y-2.15)/n-.02,.035);for(const u of wins[i])for(const e of [-1,1]){const a=u+e*.95,b=a+e*(j%2?.18:.45);block(f,Math.min(a,b),Math.max(a,b),y,y+(Y-2.15)/n-.02,.035)}}for(let j=0;j<Math.round(L/1.2);j++)block(f,.5+j*1.2,.7+j*1.2,Y-.5,Y-.2,.28,-.1,.12)});k.using({ink:'#a08d79',kind:BRICK},()=>block(f,-.02,L+.02,DEEP,1.05,.04,-.1,.55))})
    t.hip(V,u0,v0,u1,v1,Y,top,{along,r0:r,r1:r,over:.35});for(const [i,u] of dorm){const f=fs[i],d=f.part(u-.85,u+.85,-.1),op=o.cross(d,.85,Y+.35,1.05,1.7,{n:2,cross:[],panes:3,rim:0,post:.1,sill:false,ink:TRIM,deep:.22});stone(()=>k.solid([d.at(0),d.at(1.7),d.at(1.7,-2),d.at(0,-2)],Y-.3,Y+2.2,{openings:op}));loose(TRIM,PLAIN,()=>block(d,-.15,1.85,Y+2.2,Y+2.42,.22));m.gable(d,Y+2.4,Y+3.1,{thick:.35});t.slate(()=>{o.up(at3(d,-.1,.1,Y+2.4),at3(d,.85,.1,Y+3.1),at3(d,.85,-2.6,Y+3.1),at3(d,-.1,-2.6,Y+2.4));o.up(at3(d,1.8,.1,Y+2.4),at3(d,.85,.1,Y+3.1),at3(d,.85,-2.6,Y+3.1),at3(d,1.8,-2.6,Y+2.4))})}
    return fs}
  const red=(u,v,y0,y1,w=.8,l=1.5)=>{k.using({ink:'#b57a5c',kind:BRICK},()=>k.solid(V.box(u-w/2,v-l/2,u+w/2,v+l/2),y0,y1));loose(WORN,PLAIN,()=>{k.solid(V.box(u-w/2-.1,v-l/2-.1,u+w/2+.1,v+l/2+.1),y1-.6,y1-.45);k.solid(V.box(u-w/2-.12,v-l/2-.12,u+w/2+.12,v+l/2+.12),y1-.1,y1+.12)})}
  k.using(story(['Corner pavilion','Eckpavillon'],['Brick with corners of pale stone under a steep slate roof. Its foot slopes down into the moat.','Ziegel mit Ecken aus hellem Stein unter einem steilen Schieferdach. Der Fuß läuft schräg in den Graben hinab.']),()=>{
    pavilion(72.6,-3.6,79.6,6.6,5.6,12,{wins:[[3.5],[2.6,7.4],[],[]],dorm:[[0,3.5],[1,2.9],[1,7.2],[3,6.6]],r:3});red(73,1.8,6,13.4);red(79.2,-2.4,5,12.4);red(76,-3.2,6,12.8,1.5,.8)
    const f=V.F(72.7,-10,63,-10),w=V.F(63,-10,63,-.2),e=V.F(63,-.2,72.7,-.2);stone(()=>k.solid(V.box(63,-10,72.7,-.2),-.8,5,{top:['#a39c8b',PAVING],openings:[...t.win(f,2.4,1,1.2,2.6),...t.win(f,7.2,1,1.2,2.6),...t.win(w,3,1.9+.3,1,1.9),...t.win(w,6.8,2.2,1,1.9)]}));for(const g of [f,w,e]){t.course(g,5);t.strap(g,.05,g.long-.05,5)}t.coffin(V,68,-5,4.9,2.2,1.3,8.4)
  })
  k.using(story(['South-west buildings','Bauten im Südwesten'],['A small pavilion of brick and stone guards the corner of the moat, taller houses of stone stand behind it.','Ein kleiner Pavillon aus Ziegel und Stein steht an der Ecke des Grabens, dahinter höhere Häuser aus Stein.']),()=>{
    pavilion(-70.2,-5.6,-62.4,3,5,12,{wins:[[2.2,5.6],[2.4],[],[2.6,6]],dorm:[[0,3.9],[3,4.3]],r:3});red(-63.4,-1,6,13.2)
    const B=[-67.4,-17,-61,-5.6],f=V.F(-61,-5.6,-61,-17),w=V.F(-67.4,-17,-67.4,-5.6),n=V.F(-61,-17,-67.4,-17),op=(g,us)=>us.flatMap(u=>[...t.win(g,u,1,1.1,2.3),...t.win(g,u,5.4,1.1,2.3)]);stone(()=>{k.solid(V.box(...B),-.8,10.4,{openings:[...op(f,[8.4]),...op(w,[2.4,5.7,9]),...op(n,[1.8,4.6])]})});for(const g of [f,w,n,V.F(-67.4,-5.6,-61,-5.6)]){t.course(g,10.4);o.lines(g,[[4.5,.25,.12]])}t.slate(()=>{const p=([x,z],y)=>[x,y,z],a=V.box(-67.8,-17.4,-60.6,-5.2),b=V.box(-66.2,-15.8,-62.2,-6.8);for(let i=0;i<4;i++){const j=(i+1)%4;o.up(p(a[i],10.4),p(a[j],10.4),p(b[j],14),p(b[i],14))}});k.using({ink:LEAD,kind:CLOTH},()=>k.lid(V.box(-66.2,-15.8,-62.2,-6.8),14));t.stackOf(V,-64.2,-14.8,13,1.4,1,16.8);t.stackOf(V,-64.2,-7.8,13,1.4,1,16.8)
    const e=V.F(-55.6,-4,-55.6,-12),s=V.F(-61.4,-4,-55.6,-4);stone(()=>k.solid(V.box(-61.4,-12,-55.6,-4),-.8,9.8,{top:['#b9b6ac',CLOTH],openings:[...op(e,[2.2,5.8]),...op(s,[3])]}));for(const g of [e,s,V.F(-55.6,-12,-61.4,-12)]){t.course(g,9.8,{a:0});o.lines(g,[[4.5,.25,.12]])}
    // Curved wall between the houses.
    k.using({ink:STONE,kind:ASHLAR},()=>{const n=14,p=(i,r)=>{const b=(180-i*180/n)/57.2958;return P(-49.5+Math.cos(b)*r,-9.5+Math.sin(b)*r)};for(let i=0;i<n;i++)k.solid([p(i,5.6),p(i+1,5.6),p(i+1,6.1),p(i,6.1)],-.6,1.7)})
  })
  k.using(story(['East gate','Osttor'],['An arch between two blocks of stone opens on a small bridge towards the park.','Ein Bogen zwischen zwei Blöcken aus Stein führt über eine kleine Brücke zum Park.']),()=>{
    const f=V.F(75,-47.6,75,-34.6),g=V.F(79.6,-34.6,79.6,-47.6),c=6.5;stone(()=>{k.solid(V.box(75,-47.6,79.6,-34.6),DEEP,4.4,{top:['#a39c8b',PAVING],openings:[[f.at(c),.4,'round',2.9,3.5,2.25,'open'],[g.at(c),.4,'round',2.9,3.5,2.25,'open'],...[2.2,10.8].flatMap(u=>[...t.win(f,u,1.2,1,1.9),...t.win(g,u,1.2,1,1.9)])]});k.solid(V.box(75.4,-43.4,79.2,-38.8),4.3,6.2);k.solid(V.box(79.5,-43,90.5,-39.2),-.5,.42,{top:['#aaa496',PAVING]});k.solid(V.box(84,-42.8,85.2,-39.4),DEEP,-.3)});for(const h of [f,g]){t.course(h,4.45);loose(TRIM,PLAIN,()=>{m.arch(h,c,.4,2.45,1.47,.3,.14,12);block(h,c-2.4,c+2.4,5.95,6.25,.0,-.6);for(const e of [-1,1])block(h,c+e*2-.25,c+e*2+.25,.4,4,.16)});t.strap(h,.05,4,4.4);t.strap(h,9,12.95,4.4)}t.coffin(V,77.3,-46,4.4,1.8,1.2,7.4);t.coffin(V,77.3,-36.2,4.4,1.8,1.2,7.4);loose(TRIM,PLAIN,()=>{for(const a of [-43,-39.3])k.solid(V.box(79.6,a,90,a+.25),.4,1.3)})
  })
}

/** Hedges, the box parterre, the fountain. */
function garden(k,m,o,q,t,ground){
  const V=T,P=V.P,hedge=(u0,v0,u1,v1,h,y0)=>{const g=y0??Math.min(ground(...P(u0,v0)),ground(...P(u1,v1)));k.using({ink:HEDGE,kind:LEAVES},()=>k.solid(V.box(u0,v0,u1,v1),g-.3,g+h))}
  k.using(story(['Garden','Garten'],['Clipped hedges and a small parterre of box lie on both sides of the court.','Geschnittene Hecken und ein kleines Parterre aus Buchs liegen zu beiden Seiten des Hofs.']),()=>{
    for(const b of [[-39,-4.6,-22.5,.9,3.4],[-27,-8,-21.5,-4.7,3.4],[37.5,-16.8,71,-14,4.2],[70.5,-34,72.6,-14,2.4],[68,-54,70,-47,2.4]])hedge(...b)
    // Hedges on bare trunks beside the chapel.
    for(const [a,b,c,d] of [[17.6,-60.5,20.6,-54],[17.6,-50.6,20.4,-41.8],[20.4,-45,24.6,-41.8],[17.8,-29,20.8,-21],[20.8,-29,24.4,-25.6]]){const g=ground(...P((a+c)/2,(b+d)/2));k.using({ink:HEDGE,kind:LEAVES},()=>k.solid(V.box(a,b,c,d),g+1.7,g+3.7));k.using({ink:'#6d5c48',kind:WOOD},()=>{for(let u=a+.7;u<c;u+=1.7)for(let v=b+.7;v<d;v+=1.7){const [x,z]=P(u,v);k.cone(x,z,.09,.08,g-.1,g+1.8,6)}})}
    // Box parterre.
    const [cu,cv]=[25,-6.4],g=ground(...P(cu,cv)),bar=(a,b,c,d,h=.75)=>k.solid(V.box(cu+a,cv+b,cu+c,cv+d),g-.2,g+h);k.using({ink:'#46632f',kind:LEAVES},()=>{for(const [r,w] of [[6.2,.55],[4.7,.45]]){bar(-r,-r,r,-r+w);bar(-r,r-w,r,r);bar(-r,-r+w,-r+w,r-w);bar(r-w,-r+w,r,r-w)}for(const s of SIDES)for(const e of SIDES){const q=(a,b,c,d)=>bar(Math.min(s*a,s*c),Math.min(e*b,e*d),Math.max(s*a,s*c),Math.max(e*b,e*d));q(.8,3.2,3.6,3.6);q(3.2,.8,3.6,3.2);q(.8,1.9,2.3,2.3);q(1.9,.8,2.3,1.9);q(.8,2.3,1.2,3.2);q(2.3,.8,3.2,1.2)}const [x,z]=P(cu,cv);k.cone(x,z,.9,.8,g-.1,g+.8,8);k.cone(x,z,.5,.05,g+.8,g+1.9,8)})
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(V.box(19.2,-15.4,30,-14.9),g-.4,g+2.2);for(const u of [19.2,30])k.solid(V.box(u-.5,-15.7,u+.5,-14.7),g-.4,g+2.5)});for(const u of [19.2,30]){const [x,z]=P(u,-14.4);k.using({ink:TRIM,kind:PLAIN,loose:true},()=>{k.cone(x,z,.3,1,g+2.4,g+3.2,14);k.cone(x,z,1.05,1.1,g+3.2,g+3.4,14)})}
    // Copy of the fountain of Diana.
    const [x,z]=P(51,-36.5),h=ground(x,z);k.using({ink:'#d9d4c5',kind:PLAIN},()=>{k.cone(x,z,1.7,1.7,h-.2,h+.45,16);k.box(frame(x,z,84),2.2,1.1,h+.4,h+1.3);k.box(frame(x,z,84),2.7,1.4,h+1.3,h+1.6)});k.using({ink:'#e9e5da',kind:PLAIN,loose:true},()=>{const p=(a,y,o=0)=>{const [c,d]=P(51+a,-36.5+o);return [c,h+y,d]};k.beam(p(-1.1,1.75),p(.1,1.85),.35,.34);k.beam(p(0,1.8),p(.5,2.5),.42,.4);k.beam(p(.5,2.5),p(.9,2.2,.2),.16);const [c,d]=P(51.6,-36.5);k.cone(c,d,.16,.13,h+2.6,h+2.95,8);k.beam(p(-1.2,1.8,-.4),p(.1,2.1,-.4),.35,.45);k.beam(p(.1,2.1,-.4),p(.35,2.9,-.4),.2)});k.using({ink:HEDGE,kind:LEAVES},()=>{k.solid(V.box(52.8,-38.6,54,-34.4),h-.2,h+3);k.solid(V.box(50,-38.9,54,-37.9),h-.2,h+3)})
  })
}

const y=(p,h)=>[p[0],h,p[1]]
export const castle=surveyed({
  id:'anet',name:['Château d’Anet','Schloss Anet'],place:['Anet, Eure-et-Loir, France','Anet, Eure-et-Loir, Frankreich'],spot:[1.43844,48.85853],zero:65,survey:230,office:'fr',park:85,reach:210,woods:[170,.05],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([T.ring([[-81,-19],[-47,-20],[-47,-62],[70,-62],[92,-62],[92,20],[84,24],[-81,20]]),F.box(-9,-11,21,14)]),
  level:[[T.ring([[-79,-6],[-70,-6],[-70,1.6],[-50,1.6],[-38,2.6],[-17,2.6],[-9,4],[9,4],[17,2.8],[36,2.8],[73,3],[77,3],[77,-60],[90,-60],[90,18],[84,17.6],[75,17],[62,15.9],[50,15],[38,13.7],[25,14.4],[14,14.7],[8.3,15.5],[-8.3,15.4],[-14,15.3],[-25,14.4],[-38,13],[-50,13.3],[-60,13.3],[-79,13]]),MOAT]],
  look:{loose:true,wall:['#e2d8c4',6],trim:'#e6dfcf',windows:{wide:1.2,high:1.6,every:7,story:3.3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines and heights of the gate, the wing, both chapels and the smaller buildings. The fronts, the stag with the hounds and the walls of the moat are drawn by hand after photographs, to about half a metre. Estimated are the side of the wing that looks to the garden, the backs of the buildings in the south-west, the inner side of the east gate and the garden walls. Reliefs, figures and capitals are simplified. The inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse und Höhen von Tor, Flügel, beiden Kapellen und kleineren Bauten. Die Fronten, der Hirsch mit den Hunden und die Mauern des Grabens sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Gartenseite des Flügels, die Rückseiten der Bauten im Südwesten, die Innenseite des Osttors und die Gartenmauern. Reliefs, Figuren und Kapitelle sind vereinfacht. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The gate, the left wing and the chapel are left of the castle of Diane de Poitiers. The house is private and open to visitors.','Vom Schloss der Diane de Poitiers stehen das Tor, der linke Flügel und die Kapelle. Das Haus ist privat und kann besichtigt werden.']]],
  home:[y(T.P(-2,-16),6),208,20,112],cover:[y(T.P(-3,-18),7),208,19,104],mini:{view:[y(T.P(2,-20),6),221,17,118],foot:-1},table:[4,-12,86,208],
  sights:[[['Entrance gate','Eingangstor'],y(G.P(0,5),6.2),178,3,31],[['Stag and hounds','Hirsch und Hunde'],y(G.P(0,4),12.2),205,5,13],[['Court side of the gate','Hofseite des Tors'],y(G.P(0,-5),5.5),2,4,36],[['Left wing','Linker Flügel'],y(T.P(-22,-37),9.5),66,5,42],[['Chapel','Schlosskapelle'],y(T.P(28,-35.7),10.5),264,4,40],[['Dome and arms','Kuppel und Kreuzarme'],y(T.P(33,-35.7),10),140,14,40],[['Funeral chapel','Grabkapelle'],y(F.P(1,3),8),158,4,36],[['Dry moat','Trockener Graben'],y(T.P(44,3),1),118,11,56],[['From above','Von oben'],y(T.P(0,-22),2),190,52,170]],
  story:[['Diane de Poitiers, the favourite of King Henri II, had the castle built from 1547 to 1552 by Philibert de l’Orme. The gate dates from 1552.','Diane de Poitiers, die Favoritin König Heinrichs II., ließ das Schloss von 1547 bis 1552 durch Philibert de l’Orme bauen. Das Tor stammt von 1552.'],
    ['From 1678 on the house was altered, and a new staircase followed from 1680 to 1712. André Le Nôtre laid out the gardens. In the 19th century the landscape gardener Bühler redesigned the park.','Ab 1678 wurde das Haus umgebaut, von 1680 bis 1712 kam eine neue Treppe hinzu. André Le Nôtre legte die Gärten an. Im 19. Jahrhundert gestaltete der Gartenkünstler Bühler den Park neu.'],
    ['From 1794 the castle was taken apart, and in 1804 the main building was pulled down. The centre of its front stands today in the School of Fine Arts in Paris. Diane’s tomb was plundered during the Revolution. Her remains were identified in 2008 and buried again in the funeral chapel in 2010.','Ab 1794 wurde das Schloss abgetragen, 1804 das Haupthaus abgerissen. Die Mitte seiner Fassade steht heute in der Kunsthochschule in Paris. Dianes Grab wurde in der Revolution geplündert. Ihre Gebeine wurden 2008 bestimmt und 2010 wieder in der Grabkapelle beigesetzt.']],
  sources:[['POP, Ministère de la culture: Domaine du château d’Anet','https://pop.culture.gouv.fr/notice/merimee/PA00096955'],['Loire Valley: Château d’Anet','https://loirevalley-france.co.uk/cultural-sites/chateau-danet'],['The Good Life France: The Château d’Anet','https://www.thegoodlifefrance.com/the-chateau-danet-loire-valley/']]
})
