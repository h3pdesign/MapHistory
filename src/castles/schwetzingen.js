import {pave,surveyed} from './survey.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,GLASS,IRON,LEAVES,PLAIN,PLASTER,SLATE,WATER} from './kit.js'
import {garden} from './schwetzingenGarden.js'

// Drawn by hand after photographs; outlines, eaves, ridges and towers after the 3D survey and the surface model of Baden-Württemberg.
// One frame for palace, garden and mosque: u along the garden axis towards the town, v to the right of it. Heights are metres over 100 m above the sea.
const ORANGE='#ecb789',STONE='#dccdb0',WHITE='#ebe6da',SLATES='#666c74',GOLD='#d3a63c',IRONS='#33383a',GREEN='#7fa79c',PAVE='#cdbcae'
const C=.98061,S=-.19595,L=(u,v)=>[u*C-v*S,u*S+v*C],own=(x,z)=>[x*C+z*S,-x*S+z*C],AXIS=-72.6
/** A ground plan of its own: M gives the place on the map for (u, v). W: a face that looks n, s, e or w, from a to b, at c on the other axis; of: its metres for a place. */
const plan=M=>{
  const at=(u,v,y)=>{const [x,z]=M(u,v);return [x,y,z]},box=(a,b,c,d)=>[M(a,c),M(b,c),M(b,d),M(a,d)]
  const W=(d,a,b,c)=>{const f=d==='n'?F(M(b,c),M(a,c)):d==='s'?F(M(a,c),M(b,c)):d==='e'?F(M(c,b),M(c,a)):F(M(c,a),M(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
  return {M,at,box,W}
}
const {at,box,W}=plan(L),span=(a,b)=>[Math.min(a,b),Math.max(a,b)]
const even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n),MAN=[[-.4,8.2],[.05,8.7],[1.75,11.7]]
// Everything drawn by hand, so that the survey leaves it out: the palace, the quarter circles, the mosque.
const HOUSES=[[186,226,-98,-52],[205,263,-122,-90],[211,289,-57,14],[174,214,-8,1],[279,297,-92,-54],[-330,-240,100,245]]
const drawn=(u,v)=>HOUSES.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d)||(u>45&&Math.abs(Math.hypot(u-8.3,v+72.5)-166)<17)

function more(k,ground,p,data){
  pave(data,Array.from({length:48},(_,i)=>L(8.3+Math.cos(i*.1309)*161,-72.5+Math.sin(i*.1309)*161)))
  const near=data.around,inGarden=(u,v)=>Math.hypot(u-8.3,v+72.5)<176||(u<-130&&u>-222&&Math.abs(v+72.5)<41)||(u>160&&u<312&&v>-122&&v<-20)||(u<-238&&u>-316&&v>106&&v<244)||(u>-46&&u<64&&Math.abs(v+72.5)<184)
  near.trees=near.trees.filter(([x,z])=>!inGarden(...own(x,z)))
  near.areas=near.areas.filter(([n,[r]])=>n>9||!r.some(q=>inGarden(...own(...q)))&&(n!==1||n===1&&!r.some(q=>{const [u,v]=own(...q);return u>210&&v>-130&&v<30})))
  const m=carpenter(k,{stone:WHITE,trim:STONE,roof:SLATES}),{loose,block,arch,figure,vase}=m
  const scroll=scrollwork(k,m,ground,{wall:ORANGE,trim:STONE,slate:SLATES,pale:[STONE,WHITE]}),{u,item,wall,roof:cover,some,gothic}=scroll
  const roof=(list,ink=SLATES)=>cover(list,ink),both=draw=>{draw(1);draw(-1)},plain=(ink,draw)=>loose(ink,PLAIN,draw)
  const bands=(f,list,a=0,b=f.long)=>{for(const [y0,y1,o,ink] of list)plain(ink,()=>block(f,a-o,b+o,y0,y1,o))}
  /** Windows [place, sill, width, height] in a frame of stone with white bars; shut: white shutters beside them. */
  const win=(f,list,{ink=STONE,shut=false,sill=true}={})=>{
    plain(WHITE,()=>{for(const [c,y,w,h] of list){block(f,c-.05,c+.05,y,y+h,-.17,-.26);if(h>1.4)block(f,c-w/2,c+w/2,y+h*.6,y+h*.6+.09,-.17,-.26);if(shut)for(const s of [-1,1]){const a=c+s*(w/2+.17),b=c+s*(w+.12),[q,e]=span(a,b);block(f,q,e,y,y+h,.08);for(let i=1;i<4;i++)block(f,q+.05,e-.05,y+h*i/4-.03,y+h*i/4+.03,.11)}}})
    if(sill)plain(ink,()=>{for(const [c,y,w] of list)block(f,c-w/2-.2,c+w/2+.2,y-.2,y-.06,.15)})
    return some(f,list,{bars:[2,4],ink,frame:.17,deep:.28})}
  /** Slates over the ring [a, b, c, d] of a plan: rows [metres inwards, height], then a hipped top to the ridge. along: the ridge runs along v. */
  const mansard=([a,b,c,d],rows,top,hip,along,{ink=SLATES,edge='#8c9399',P=at}={})=>{
    const r=([i,y])=>[P(a+i,c+i,y),P(b-i,c+i,y),P(b-i,d-i,y),P(a+i,d-i,y)],R=rows.map(r);for(let i=1;i<R.length;i++)for(let j=0;j<4;j++)roof([[R[i-1][j],R[i-1][(j+1)%4],R[i][(j+1)%4],R[i][j]]],ink)
    const [i,y]=rows.at(-1),[q0,q1,q2,q3]=r([i-.1,y+.06]),mu=(a+b)/2,mv=(c+d)/2,s=along?P(mu,c+i+hip,top):P(a+i+hip,mv,top),t=along?P(mu,d-i-hip,top):P(b-i-hip,mv,top)
    roof(along?[[q0,q1,s],[q1,q2,t,s],[q2,q3,t],[q3,q0,s,t]]:[[q3,q0,s],[q0,q1,t,s],[q1,q2,t],[q2,q3,s,t]],ink)
    plain(edge,()=>{k.beam(s,t,.2,.16);const e=r([i-.05,y]);for(let j=0;j<4;j++)k.beam(e[j],e[(j+1)%4],.14,.14)});return [s,t]}
  /** A small white dormer; back: how far its front stands behind the wall. */
  const dormer=(f,c,y,back,w=1,h=1.15,deep=1.3)=>{const g=f.part(0,f.long,-back),t=y+h
    plain('#e6e1d6',()=>{block(g,c-w/2,c+w/2,y,t,0,-deep);block(g,c-w/2-.12,c+w/2+.12,t,t+.1,.12,-.3);block(g,c-w/2-.1,c+w/2+.1,y-.1,y,.1)})
    loose('#3b444c',GLASS,()=>k.quad(spot(g,c-w*.3,.02,y+.14),spot(g,c+w*.3,.02,y+.14),spot(g,c+w*.3,.02,t-.13),spot(g,c-w*.3,.02,t-.13)));plain(WHITE,()=>{block(g,c-.03,c+.03,y+.14,t-.13,.05);block(g,c-w*.3,c+w*.3,y+h*.55,y+h*.55+.05,.05)})
    roof([1,-1].map(s=>[spot(g,c+s*(w/2+.18),.16,t+.1),spot(g,c,.16,t+.42),spot(g,c,-deep-.7,t+.5),spot(g,c+s*(w/2+.18),-deep,t+.12)]))
    plain('#e6e1d6',()=>k.polygon([spot(g,c-w/2-.08,.1,t+.1),spot(g,c+w/2+.08,.1,t+.1),spot(g,c,.1,t+.38)]))}
  /** Rough blocks of plaster like cut stone from a to b, y0 to y1, that leave the windows [place, sill, width, height] free. */
  const boss=(f,a,b,y0,y1,free=[],ink='#e8b182')=>u({ink,kind:PLASTER,loose:true},()=>{const h=.62,n=Math.round((y1-y0)/h),e=(y1-y0)/n
    for(let i=0;i<n;i++)for(let q=a-(i%2)*.55,j=0;q<b;j++){const l=.95+((i*5+j*3)%4)*.17,x0=Math.max(a,q)+.03,x1=Math.min(b,q+l)-.03,v=y0+i*e+.03;q+=l;if(x1-x0<.15||free.some(([c,y,w,g])=>x1>c-w/2-.25&&x0<c+w/2+.25&&v+e>y-.25&&v<y+g+.25))continue;block(f,x0,x1,v,v+e-.06,.07+((i+j)%3)*.02)}})
  const quoins=(f,c,y0,y1,w=.8)=>plain(STONE,()=>{const n=Math.round((y1-y0)/.6),e=(y1-y0)/n;for(let i=0;i<n;i++){const q=w*(i%2?.72:1),x=c<f.long/2?[c,c+q]:[c-q,c];block(f,...x,y0+i*e+.02,y0+(i+1)*e-.02,.07)}})
  /** A clock: gold numerals on a green ring. */
  const clock=(f,c,y,r)=>{const q=(a,s,o)=>spot(f,c+Math.sin(a)*s,o,y+Math.cos(a)*s),disc=(s,o,ink)=>plain(ink,()=>k.polygon(Array.from({length:20},(_,i)=>q(-i*.31416,s,o))));disc(r,.12,'#3f5a42');disc(r*.62,.14,ORANGE);plain(GOLD,()=>{arch(f,c,y,y,r,.1,.16,20,0,360);arch(f,c,y,y,r*.6,.07,.16,16,0,360);for(let i=0;i<12;i++){const a=i*.5236;k.beam(q(a,r*.68,.17),q(a,r*.94,.17),r*.12,.05)}k.beam(q(.7,-r*.2,.2),q(.7,r*.55,.2),r*.11,.05);k.beam(q(3.5,-r*.2,.22),q(3.5,r*.85,.22),r*.08,.05);k.polygon(Array.from({length:8},(_,i)=>q(-i*.7854,r*.2,.2)))})}
  const pots=(list,h=2.6)=>{for(const [a,b] of list){const [x,z]=L(a,b),y=ground(x,z);plain('#e4e1d6',()=>k.cone(x,z,.42,.56,y-.1,y+.85,8));loose('#35502c',LEAVES,()=>{k.cone(x,z,.5,.72,y+.85,y+1.2,7,{under:false});k.cone(x,z,.72,.05,y+1.2,y+.85+h,7,{under:false})})}}
  const G={L,own,at,box,W,plan,span,both,plain,bands,win,mansard,dormer,roof,clock,pots,inGarden,m,scroll,SLATES,STONE,WHITE}

  item(['Main house','Mittelbau'],['The heart of the palace is still the moated castle first named in 1350; part of its southern tower stands inside. Elector Johann Wilhelm had it rebuilt from 1698 and widened towards the garden from 1715. The way from the court to the garden leads through its gate.','Im Kern steckt noch die 1350 erstmals genannte Wasserburg, von der ein Teil des südlichen Turms erhalten ist. Kurfürst Johann Wilhelm ließ sie ab 1698 wieder aufbauen und ab 1715 zum Garten hin erweitern. Durch das Tor führt der Weg vom Hof in den Garten.'],house)
  item(['Court wings','Ehrenhofflügel'],['Added around 1710 by the master builder Johann Adam Breunig, when the hunting seat became a summer residence. Ladies-in-waiting lived in the southern wing, gentlemen of the court in the northern one.','Um 1710 von Baumeister Johann Adam Breunig angefügt, als aus dem Jagdschloss eine Sommerresidenz wurde. Im südlichen Flügel wohnten die Hofdamen, im nördlichen die Hofkavaliere.'],wings)
  item(['Gatehouses and moat','Wachhäuser und Graben'],['Two guard houses with rounded corners frame the way in. A bridge crosses the moat in front of them.','Zwei Wachhäuser mit gerundeten Ecken rahmen die Zufahrt. Davor führt eine Brücke über den Graben.'],gates)
  item(['Court of honour','Ehrenhof'],['Two oval lawns with roses lie beside the drive that leads straight on to the garden.','Zwei ovale Rasenflächen mit Rosen liegen neben der Auffahrt, die geradewegs in den Garten weiterführt.'],court)
  garden(k,ground,p,data,G)

  function house(){
    const E=16.1,B=17.3,rows=[[1.35,.95,1.6],[5.55,1.15,2.1],[9.6,1.15,2],[13.2,1.15,1.75]],grid=(f,us,list=rows,o)=>win(f,us.flatMap(c=>list.map(([y,w,h])=>[c,y,w,h])),o),eave=(f,y,a,b)=>bands(f,[[y-.55,y-.3,.1,STONE],[y-.3,y-.1,.25,STONE],[y-.1,y+.04,.4,STONE]],a,b)
    // Garden front between its two corner towers.
    const g=W('w',-87.1,-62.6,193),mid=g.long/2;wall(g,E,[...grid(g,[-10.5,-7,-3.5,3.5,7,10.5].map(q=>mid+q)),...grid(g,[mid],rows.slice(1)),...gothic(g,mid,.6,2.3,3.3,{kind:'round',ink:STONE,back:'dark',deep:1,rim:.3})],{ink:'#e6ac8c'});eave(g,E);bands(g,[[-.6,1,.1,STONE]])
    plain(STONE,()=>{for(const s of [-1,1])block(g,mid+s*1.75-.25,mid+s*1.75+.25,.6,4.3,.25);block(g,mid-2.3,mid+2.3,4.3,4.75,.42)})
    const aedicule=(f,c,y)=>{const q=f.part(0,f.long,-.5);u({ink:'#e6ac8c',kind:PLASTER},()=>k.solid([q.at(c-1.35,0),q.at(c+1.35,0),q.at(c+1.35,-1.4),q.at(c-1.35,-1.4)],y-.4,y+2.9));clock(q,c,y+1.45,1.12);plain(STONE,()=>{block(q,c-1.6,c+1.6,y+2.9,y+3.15,.2,-1.5);arch(q,c,y+2.75,y+2.75,1.35,.32,.2,8,20,160)});roof([[spot(q,c-1.6,.2,y+3.1),spot(q,c-1.6,-1.6,y+3.1),spot(q,c,-1.6,y+4.05),spot(q,c,.2,y+4.05)],[spot(q,c+1.6,.2,y+3.1),spot(q,c+1.6,-1.6,y+3.1),spot(q,c,-1.6,y+4.05),spot(q,c,.2,y+4.05)]])}
    aedicule(g,mid,E+.1)
    // Corner towers towards the garden, with bell-shaped hoods.
    for(const [a,b,c,d,n] of [[188,197.4,-96.1,-87.1,1],[188,197,-62.6,-53.6,0]]){
      for(const [s,p0,p1,q] of [['w',c,d,a],['e',c,d,b],['n',a,b,c],['s',a,b,d]]){const hid=(s==='s'&&n)||(s==='n'&&!n),f=W(s,p0,p1,q),big=s==='w'||!hid&&s!=='e',h=f.long/2;wall(f,16.4,[...(hid?grid(f,[f.of(190.4)]):grid(f,[h],s==='n'&&n?rows.slice(2):rows))],{ink:'#e6ac8c'});eave(f,16.4);bands(f,[[-.6,1,.1,STONE]]);if(big||s==='e'){quoins(f,0,1,15.8,1);quoins(f,f.long,1,15.8,1)}}
      mansard([a,b,c,d],[[-.45,16.42],[.1,17],[.55,18],[1.15,19.1],[2.1,20],[3,20.4]],20.75,1,false);const [x,z]=L((a+b)/2,(c+d)/2);plain('#c4bca9',()=>{k.solid(arc(x,z,.62,34,394,4),20.4,22.3);k.solid(arc(x,z,.85,34,394,4),22.3,22.6)});plain('#6b6f74',()=>k.cone(x,z,.5,.2,22.6,23.1,8))}
    // A green room of wood and glass beside the northern tower.
    {const [a,b,c,d]=[191.8,197.4,-102.3,-96.2];for(const [s,p0,p1,q] of [['w',c,d,a],['e',c,d,b],['n',a,b,c]]){const f=W(s,p0,p1,q);wall(f,5.9,[],{ink:'#4d7a5c'});loose('#3d5a55',GLASS,()=>block(f,.45,f.long-.45,1.5,5.2,.05));plain('#5d8c6c',()=>{for(let i=0;i<=4;i++)block(f,i*(f.long-.3)/4,i*(f.long-.3)/4+.3,.7,5.7,.1);for(const y of [1.3,3.4,5.2])block(f,0,f.long,y,y+.2,.1)})}mansard([a,b,c,d],[[-.4,5.9],[.5,7],[1.6,8.4],[2.3,9.6]],10.5,.4,true)}
    // The sides behind the towers.
    for(const [s,q] of [['n',-91.1],['s',-58.6]]){const [a,b]=s==='n'?[197.4,223.4]:[197,213],f=W(s,a,b,q),us=(s==='n'?[200,203.6,207.2,210.8]:[199.4,202.6]).map(f.of);wall(f,E,grid(f,us),{ink:ORANGE});eave(f,E);bands(f,[[-.6,1,.1,STONE]])}
    {const f=W('s',206.9,219,-53.6);wall(f,12.2,win(f,[[2,5.6,1.05,1.8],[5,5.6,1.05,1.8],[2,9.2,1.05,1.6],[5,9.2,1.05,1.6]]));wall(W('w',-58.6,-53.6,206.9),12.2);eave(f,12.2);mansard([206.9,219,-58.6,-53.6],[[-.35,12.2],[.3,13.2],[1.5,16]],17.2,.8,false)}
    // Court: the wall over the gate, the two arms and the blocks in front of them.
    const c=W('e',-79.6,-64.6,210.4),mc=c.of(AXIS),step=[-6,-4.3,-2.6,-.9,.9,2.6,4.3,6].map(q=>mc+q);wall(c,E,[...win(c,step.map(q=>[q,13.35,.95,1.55]),{shut:true}),...win(c,step.map(q=>[q,9.6,1,1.85]),{sill:false}),...win(c,step.map(q=>[q,5.6,1,1.95]),{sill:false}),...win(c,[-6,-4.3,4.6].map(q=>[mc+q,1.4,.8,1.35])),...gothic(c,mc,.05,2.5,3.5,{kind:'round',ink:STONE,back:'dark',deep:1,rim:.38})])
    // The two lower rows of shutters stay closed.
    plain('#e2dccd',()=>{for(const q of step)for(const y of [5.6,9.6])for(const s of [-1,1])block(c,q+s*.26-.23,q+s*.26+.23,y+.05,y+1.85,.05)});bands(c,[[12.6,12.85,.1,STONE]]);eave(c,E)
    aedicule(c,mc,E+.2)
    for(const [s,q] of [['s',-79.6],['n',-64.6]]){const f=W(s,210.4,217.4,q);wall(f,E,grid(f,[2.2,4.9]),{ink:ORANGE});eave(f,E)}
    mansard([193,210.4,-91.1,-58.6],[[-.4,E],[.15,16.7],[2.6,19.6],[4,20.3]],20.9,1.2,true)
    mansard([199,218,-91.1,-79.6],[[-.4,E],[.15,16.7],[2.3,19.2]],20.5,1.6,false);mansard([199,218,-64.6,-58.4],[[-.35,E],[.15,16.7],[1.7,19.2]],20.4,.8,false)
    for(const q of [-9,-3.2,3.2,9])dormer(g,mid+q,17.05,.6,.8,.8,.9)
    for(const [x0,v] of [[199,-68],[199,-78],[204,-84.4],[204,-62.4]])u({ink:'#b9ab98',kind:PLASTER,loose:'roof'},()=>k.solid(box(x0-.5,x0+.5,v-.8,v+.8),18.5,22.2))
    plain('#e9e9e4',()=>k.beam(at(203,-71,20.5),at(203,-71,29),.11));u({ink:'#e8c63f',kind:PLAIN,loose:true},()=>{k.quad(at(203,-71,27.7),at(203,-68.6,27.2),at(203,-68.6,28.1),at(203,-71,28.6));k.quad(at(203,-71,28.6),at(203,-68.6,28.1),at(203,-68.6,27.2),at(203,-71,27.7))});plain('#2b2a28',()=>{k.quad(at(203,-71,26.8),at(203,-68.6,26.3),at(203,-68.6,27.2),at(203,-71,27.7));k.quad(at(203,-71,27.7),at(203,-68.6,27.2),at(203,-68.6,26.3),at(203,-71,26.8))})
    // Blocks: [north or south edge, towards the way, towards the tower], the tower beside them.
    for(const [s,in_,out,t0,t1,x1] of [[-1,-77.6,-84.4,-88.3,-84.4,225.4],[1,-67.6,-60.5,-60.5,-55.6,225.4]]){
      const X=224,[v0,v1]=span(in_,out),e=W('e',v0,v1,X),o=e.of,ce=(v0+v1)/2,two=s>0?[ce-1.3,ce+1.3]:[ce+.6],list=[...two.flatMap(v=>[[o(v),5.8,1.15,2],[o(v),10.3,1.15,1.9],[o(v),14.2,1.1,1.6]]),[o(ce),1.4,.95,.95],...(s<0?[5.9,10.4,14.3].map(y=>[o(-83.2),y,.5,1.5]):[])]
      wall(e,B,win(e,list));plain(WHITE,()=>{for(const v of two)for(const g_ of s>0?[v<ce?-1:1]:[-1,1]){const a=o(v+g_*.95);block(e,a-.32,a+.32,5.8,7.8,.08)}});boss(e,0,e.long,.1,5.4,list);bands(e,[[5.4,5.6,.12,ORANGE]]);eave(e,B)
      const i=W(s<0?'s':'n',217.4,X,in_);const li=[[2,5.8,1.1,2],[4.6,5.8,1.1,2],[2,10.3,1.1,1.9],[4.6,10.3,1.1,1.9],[2,14.2,1.05,1.6],[4.6,14.2,1.05,1.6]];wall(i,B,win(i,li));boss(i,0,i.long,.1,5.4,li);eave(i,B);wall(W('w',...v0===in_?[v0,v0+2]:[v1-2,v1],217.4),B)
      const [q0,q1]=s<0?[-91.1,-77.6]:[-67.6,-58.4];mansard([217.4,X,q0,q1],[[-.4,B],[.1,17.75],[1.3,20.1]],20.9,1,true);if(s<0){const f=W('e',-91.1,t0,223.4);wall(f,B,win(f,[[1.4,10.3,1,1.8]]));eave(f,B);const n=W('n',217.4,223.4,-91.1);wall(n,B,[],{y0:15});eave(n,B)}
      dormer(e,o(ce),18.5,.75,.75,.95,.8);dormer(i,3.3,18.5,.75,.75,.95,.8)
      // Tower of rough stone: a clock or a window on top, a slate hood, an open lantern.
      const T=19.6,te=W('e',t0,t1,x1),tm=te.long/2,tl=[[tm,5.8,1.15,2],[tm,10.3,1.1,1.9],[tm,14.2,1.05,1.6],...(s<0?[[tm,17.6,1,1.4]]:[]),[tm-.6,1.2,.45,1.1]];wall(te,T,win(te,tl,{}));if(s>0)clock(te,tm,17.9,1.5);boss(te,0,te.long,.1,T-.7,s>0?[...tl,[tm,16.4,3,3]]:tl)
      for(const [d,q] of [['n',t0],['s',t1]]){const f=W(d,219,x1,q);wall(f,T,[],{y0:0});boss(f,f.of(d==='n'?X+.1:X+.1)<2?0:f.long-1.4,f.of(X+.1)<2?1.4:f.long,.1,T-.7);bands(f,[[T-.6,T-.3,.12,STONE],[T-.3,T,.3,STONE]])}wall(W('w',t0,t1,219),T,[],{y0:14});bands(te,[[T-.6,T-.3,.12,STONE],[T-.3,T,.3,STONE]])
      const cu=(219.6+x1)/2,cv=(t0+t1)/2,hw=(t1-t0)/2;mansard([219.4,x1,t0,t1],[[-.4,T],[0,20],[.35,20.8],[.8,21.3]],21.5,hw-1,false)
      const P=(r,y,n=4,g=11.3)=>{const [x,z]=L(cu,cv);return arc(x,z,r,g+45,g+405,n).map(([a,b])=>[a,y,b])};plain('#4a4e52',()=>{for(const q of P(1.35,0)){k.beam([q[0],21.3,q[2]],[q[0],23.5,q[2]],.36,.36)}const f4=P(1.35,0);for(let j=0;j<4;j++)for(const y of [21.75,23.25])k.beam([f4[j][0],y,f4[j][2]],[f4[(j+1)%4][0],y,f4[(j+1)%4][2]],.24,.24)});plain('#6d5a35',()=>{const [x,z]=L(cu,cv);k.cone(x,z,.62,.3,21.9,22.8,9)})
      u({ink:'#484d54',kind:SLATE,loose:'roof'},()=>k.sweep([[1.95,23.45],[1.75,23.65],[1.2,23.95],[1.3,24.5],[1.15,25.1],[.6,25.55],[.15,26.1]].map(([r,y])=>P(r,y,8,0))));plain(GOLD,()=>{const [x,z]=L(cu,cv);k.cone(x,z,.08,.07,26,27.2,6);k.cone(x,z,.1,.36,27.1,27.45,8);k.cone(x,z,.36,.08,27.45,27.8,8)});loose(IRONS,IRON,()=>{const [x,z]=L(cu,cv);k.beam([x,27.7,z],[x,30.2,z],.07);k.beam([x-.8,29.2,z],[x+.8,29.2,z],.05);k.beam([x,28.6,z-.7],[x,28.6,z+.7],.05)})
    }
    // Two old boundary posts of stone at the corners towards the way.
    for(const v of [-77.2,-68]){const [x,z]=L(224.6,v);plain('#e3dccd',()=>{k.solid(arc(x,z,.55,57,417,4),-.2,1.1);k.solid(arc(x,z,.7,57,417,4),1.1,1.3);k.solid(arc(x,z,.4,57,417,4),1.3,3.5);k.solid(arc(x,z,.5,57,417,4),3.5,3.7);k.cone(x,z,.16,.33,3.7,4.05,8);k.cone(x,z,.33,.08,4.05,4.5,8)})}
  }
  /** Ground floor and upper floor of a court wing: us places of windows, shut upper ones. */
  function storeys(f,us,{door,E=8.2,skip=()=>false,shut=true}={}){
    const l=us.filter(c=>!skip(c));wall(f,E,[...win(f,l.filter(c=>c!==door).map(c=>[c,1.35,1.05,1.95])),...win(f,l.map(c=>[c,5.2,1.05,1.75]),{shut,sill:false}),...(door===undefined?[]:gothic(f,door,.3,1.3,2.9,{kind:'round',ink:WHITE,back:'door',rim:.2}))])
    bands(f,[[-.6,.95,.09,WHITE],[E-.4,E-.15,.12,WHITE],[E-.15,E+.04,.32,WHITE]]);plain(WHITE,()=>{for(const c of [.32,f.long-.32])block(f,c-.32,c+.32,.95,E-.4,.08)})
    if(door!==undefined)plain('#e6dfcf',()=>{for(const s of [-1,1])block(f,door+s*1.15-.2,door+s*1.15+.2,.2,3.5,.28);block(f,door-1.55,door+1.55,3.5,3.8,.4);for(const s of [-1,1])k.beam(spot(f,door+s*1.6,.25,3.85),spot(f,door,.25,4.6),.5,.18);block(f,door-1.3,door+1.3,-.1,.28,1.1)})}
  function wings(){
    // Long wing to the south, court wings, and the low wing along the moat behind.
    for(const [s,c] of [['e',223.9],['w',213.4]]){const parts=s==='e'?[[-55.6,-36.6],[-23.6,-.6]]:[[-55.6,-7.1],[.4,13]];for(const [a,b] of parts){const f=W(s,a,b,c),n=Math.round((b-a)/2.7),us=even(0,f.long,n);storeys(f,us,{door:s==='e'?us[a<-50?3:4]:undefined});us.forEach((q,i)=>i%2&&dormer(f,q,9.15,.35))}}
    storeys(W('s',213.4,223.9,13),even(0,10.5,4));mansard([213.4,223.9,-55.6,13],MAN,14.9,3.6,true)
    for(const s of [1,-1]){
      const [near,far,a0]=s>0?[-36.6,-23.6,223.9]:[-106.8,-120.6,215.4],[v0,v1]=span(near,far),A=223.9,B_=262.4,M=[240.2,248.6],in_=s>0?'n':'s',cm=(M[0]+M[1])/2
      for(const [d,v,x0] of [[in_,near,A],[in_==='n'?'s':'n',far,a0]]){
        const own_=d===in_,f=W(d,x0,B_,v),us=(own_?[-16.6,-13.9,-11.2,-8.5,-5.8,5.8,8.5,11.2,13.9,16.6].map(q=>f.of(cm+q)):even(0,f.long,Math.round(f.long/2.8))).filter(q=>q>.9&&q<f.long-.9);storeys(f,us);us.forEach((q,i)=>i%2===(own_&&i>4?1:0)&&dormer(f,q,9.15,.35))
        if(own_){
          // The middle with its pediment.
          const out=near-s*.45,g=W(d,...M,out),q=g.long/2;wall(g,11.4,[...win(g,[-2.6,2.6].map(c=>[q+c,1.35,1.05,1.95])),...win(g,[-2.6,0,2.6].map(c=>[q+c,5.2,1.05,1.75]),{shut:true,sill:false}),...win(g,[-2.6,0,2.6].map(c=>[q+c,9.05,1.05,1.3]),{shut:true,sill:false}),...gothic(g,q,.3,1.35,2.9,{kind:'round',ink:WHITE,back:'door',rim:.2})]);bands(g,[[-.6,.95,.1,WHITE],[7.9,8.2,.18,WHITE],[8.2,8.36,.34,WHITE],[11.1,11.35,.2,WHITE],[11.35,11.5,.42,WHITE]])
          plain(WHITE,()=>{for(const c of [.4,g.long-.4]){block(g,c-.4,c+.4,.95,7.9,.14);block(g,c-.4,c+.4,8.36,11.1,.14)}for(const e of [-1,1]){block(g,q+e*1.2-.2,q+e*1.2+.2,.2,3.55,.34);k.beam(spot(g,q+e*1.7,.3,3.95),spot(g,q,.3,4.75),.6,.2)}block(g,q-1.6,q+1.6,3.55,3.9,.46);block(g,q-1.4,q+1.4,-.1,.28,1.2)})
          u({ink:ORANGE,kind:PLASTER},()=>k.polygon([spot(g,0,0,11.4),spot(g,g.long,0,11.4),spot(g,q,0,13.9)]));plain(WHITE,()=>{for(const e of [-1,1])k.beam(spot(g,q+e*(q+.5),.15,11.55),spot(g,q,.15,14.1),.7,.24)});m.oval(g,q,12.3,.55,.6,{ink:WHITE})
          roof([1,-1].map(e=>[spot(g,q+e*(q+.55),.45,11.6),spot(g,q,.45,14.2),spot(g,q,-6,14.2),spot(g,q+e*(q+.55),-3,11.6)]));for(const e of ['e','w'])wall(W(e,...span(out,near+s*3),e==='e'?M[1]:M[0]),11.4,[],{y0:7.8})
        }}
      storeys(W('e',v0,v1,B_),even(0,v1-v0,4));{const f=W('e',v0,v1,B_);for(const q of [3.2,9.6])dormer(f,q,9.15,.35)}
      mansard([s>0?218.5:a0,B_,v0,v1],MAN,14.9,3.8,false)
    }
    // Between the northern block and the northern wing.
    for(const [s,c] of [['e',223.9],['w',214.2]]){const f=W(s,-106.8,-91.1,c),us=even(0,f.long,6);storeys(f,us,{door:s==='e'?us[3]:undefined});us.forEach((q,i)=>i%2&&dormer(f,q,9.15,.35))}storeys(W('w',-120.6,-106.8,215.4),even(0,13.8,5));mansard([214.2,223.9,-112,-88],MAN,14.9,3,true)
    // Low wing along the moat with a tall roof.
    const lo=(f,us)=>{wall(f,5.1,win(f,us.map(c=>[c,1.5,1.05,2])));bands(f,[[-.6,.9,.08,WHITE],[4.7,4.95,.12,WHITE],[4.95,5.12,.3,WHITE]]);us.forEach(q=>dormer(f,q,5.85,.55,1.05,1.35))}
    lo(W('n',223.9,287.2,-.2),even(0,63.3,22));lo(W('s',223.9,287.2,12.4),even(0,63.3,22));lo(W('e',-.2,12.4,287.2),even(0,12.6,4));mansard([218.5,287.2,-.2,12.4],[[-.4,5.1],[.1,5.7],[1.9,9.1]],12.6,4,false)
    // Passage to the southern quarter circle.
    for(const [s,c] of [['n',-6.6],['s',0]]){const f=W(s,174,213.4,c);wall(f,3.5,win(f,even(0,f.long,12).map(q=>[q,1.35,.95,1.4])),{ink:'#e6ac8c'});bands(f,[[3.2,3.52,.2,STONE]])}roof([[at(172,-7,3.45),at(213.6,-7,3.45),at(213.6,-3.3,7.3),at(172,-3.3,7.3)],[at(172,.4,3.45),at(213.6,.4,3.45),at(213.6,-3.3,7.3),at(172,-3.3,7.3)]])
  }
  function gates(){
    for(const s of [1,-1]){
      const V=q=>AXIS+s*q,R=[[280.5,V(3.5)],[295,V(3.5)],...[0,1,2,3,4,5].map(i=>{const t=(i*15+10)/57.3;return [290.6+4.4*Math.cos(t),V(3.5+7*Math.sin(t))]}),[290.6,V(17.5)],[280.5,V(17.5)]],ring=s>0?R:[...R].reverse()
      ring.forEach((q,i)=>{const n=ring[(i+1)%ring.length],f=F(L(...n),L(...q));if(f.long<.3)return;const big=f.long>5,us=big?even(0,f.long,Math.round(f.long/2.5)):f.long>1.5?[f.long/2]:[];wall(f,3.2,us.flatMap(a=>gothic(f,a,.35,Math.min(1.5,f.long*.6),2.35,{kind:'round',ink:WHITE,rim:.14})),{ink:'#e6a96f'});bands(f,[[-.6,.35,.06,WHITE],[2.95,3.22,.18,WHITE]])})
      const [v0,v1]=span(V(3.5),V(17.5)),t=mansard([280.5,291.4,v0,v1],[[-.5,3.2],[.2,4],[1.6,5.8]],8,2.6,true);roof([[at(290,V(3.1),3.3),at(295.5,V(3.1),3.3),at(289,V(7.5),6.9)],[at(295.5,V(3.1),3.3),at(294.8,V(7.4),3.3),at(289,V(7.5),6.9)],[at(294.8,V(7.4),3.3),at(291.2,V(11.6),3.3),at(289,V(7.5),6.9)]]);for(const q of t)vase(q[0],q[1]-.1,q[2],.9,{ink:'#6b6f74'})
      const w=W('w',v0,v1,280.5);for(const q of [3.5,7,10.5])dormer(w,q,4.35,.6,.8,.8,1);{const f=W(s>0?'n':'s',280.5,295,V(3.5));for(const q of [4,8])dormer(f,q,4.35,.6,.8,.8,1)}
      // Fence of green iron between posts of stone, gate pillars at the bridge.
      const fence=(p,q)=>{const f=F(L(...p),L(...q)),n=Math.max(1,Math.round(f.long/4.2));plain('#cfa58c',()=>{block(f,0,f.long,-.4,.6,.14,-.14);for(let i=0;i<=n;i++){const a=f.long*i/n;block(f,a-.24,a+.24,-.4,1.75,.24,-.24);block(f,a-.32,a+.32,1.75,1.9,.32,-.32)}});loose(GREEN,IRON,()=>{for(const y of [.75,1.5])block(f,0,f.long,y,y+.06,.03,-.03);const g=Math.round(f.long/.42);for(let i=0;i<g;i++){const a=f.long*(i+.5)/g;block(f,a-.025,a+.025,.6,1.62,.025,-.025)}})}
      fence([285,V(17.6)],[285,V(s>0?37:46)]);if(s>0){fence([285,V(37)],[274,V(37.5)]);fence([274,V(37.5)],[270.5,V(43)]);fence([270.5,V(43)],[264.6,V(46.4)])}else{fence([263,V(46)],[267.5,V(43)]);fence([267.5,V(43)],[273,V(37.4)]);fence([273,V(37.4)],[285,V(37)])}
      const [x,z]=L(303.4,V(3.9));plain('#c79780',()=>{k.solid(arc(x,z,.85,34,394,4),-.8,2.9);k.solid(arc(x,z,1.05,34,394,4),2.9,3.2)});vase(x,3.2,z,1.2,{ink:STONE});fence([295,V(3.4)],[302.6,V(3.4)])
      // The moat between low walls.
      const [b0,b1]=s>0?[-68.4,-44.5]:[-120,-77],q=s>0?[[299,b0],[303.2,b0],[307.4,b1],[303.2,b1]]:[[295.6,b0],[299.4,b0],[303.2,b1],[298.6,b1]];
      u({ink:'#59634d',kind:WATER,loose:true},()=>k.polygon(q.map(([a,b])=>at(a,b,.16)).reverse()));plain('#b98f7c',()=>{for(let i=0;i<4;i++){const f=F(L(...q[(i+1)%4]),L(...q[i]));block(f,-.2,f.long+.2,-.5,.42,.45,-.02)}})
    }
    const q=[[214,13.6],[287.4,13.2],[287.4,15.8],[250,16.3],[214,18.4]];u({ink:'#59634d',kind:WATER,loose:true},()=>k.polygon(q.map(([a,b])=>at(a,b,.14)).reverse()));plain('#b98f7c',()=>{const f=F(L(214,18.6),L(250,16.5)),g=F(L(250,16.5),L(289.5,16));for(const h of [f,g])block(h,0,h.long,-.5,.4,.35,-.05)})
  }
  function court(){
    const lid=(ring,y,ink,kind=PLASTER)=>u({ink,kind,loose:true},()=>k.lid(ring.map(q=>L(...q)),y)),oval=(a,b,r,t,n=36)=>Array.from({length:n},(_,i)=>[a+Math.cos(i/n*6.2832)*r,b+Math.sin(i/n*6.2832)*t])
    lid([[213,-107],[285,-107],[285,-38],[224,-38],[224,-54],[224,-67],[213,-67]],.2,PAVE);lid([[284,AXIS-3.4],[305,AXIS-3.4],[305,AXIS+3.4],[284,AXIS+3.4]],.21,'#b99b8d');lid([[210.6,AXIS-4.6],[285,AXIS-4.6],[285,AXIS+4.6],[210.6,AXIS+4.6]],.23,'#b99b8d')
    lid([[285,-120],[295.5,-120],[298.5,-77],[285,-77]],.17,'#7e8a4c',LEAVES);lid([[285,-68],[299,-68],[303,-44],[300,-30],[285,-30]],.17,'#7e8a4c',LEAVES);lid([[305,-140],[312,-140],[330,30],[318,30],[309,-45],[304,-76]],.12,'#a9a5a0')
    for(const [a,v] of [[251.8,-90.7],[251.4,-53.6]]){lid(oval(a,v,18.6,14.6),.25,'#d9d2c4');lid(oval(a,v,14,9.3),.28,'#6b8444',LEAVES);u({ink:'#4c6a35',kind:LEAVES,loose:true},()=>k.solid(oval(a,v,6,4,20).map(q=>L(...q)),.2,.85,{under:false}));for(let i=0;i<44;i++){const t=i*2.4,r=Math.sqrt((i+.5)/44),[x,z]=L(a+Math.cos(t)*5.6*r,v+Math.sin(t)*3.6*r);loose(['#c0504f','#d98a94','#efe6dc','#b83f5e'][i%4],LEAVES,()=>k.cone(x,z,.36,.12,.8,1.2,5,{under:false}))}
      for(let i=0;i<12;i++){const [x,z]=L(a+Math.cos(i*.5236+.26)*12.4,v+Math.sin(i*.5236+.26)*8);loose('#6b5236',PLAIN,()=>k.cone(x,z,.05,.05,.2,1.5,4));loose('#456230',LEAVES,()=>{k.cone(x,z,.3,.62,1.3,1.8,7);k.cone(x,z,.62,.12,1.8,2.5,7)})}}
  }
}

export const castle=surveyed({
  id:'schwetzingen',name:['Schwetzingen Palace','Schloss Schwetzingen'],place:['Germany','Deutschland'],spot:[8.568053,49.383066],zero:100,survey:325,reach:340,park:180,office:'bw',more,woods:[120,.1],
  sun:[215,38],soil:{uGrass:'#647a43',uDry:'#7d8a50',uSoil:'#86765c',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#c9bba6'},
  level:[[Array.from({length:40},(_,i)=>L(8.3+Math.cos(i*.15708)*163,-72.5+Math.sin(i*.15708)*163)),.6],[box(-226,-150,-120,-25),.35],[box(160,212,-130,-18),.62],[box(212,340,-140,30),.05],[box(-311,-236,106,246),-.8],[box(-430,-311,100,250),.1],[Array.from({length:24},(_,i)=>[Math.cos(i*.2618)*1500,Math.sin(i*.2618)*1500]),(x,z,y)=>Math.min(y,.4+Math.max(0,Math.hypot(x,z)-600)/75)]],
  look:{loose:true,windows:{wide:1.1,high:1.6,every:5,story:3.6},wall:['#e6dcc9',PLASTER],eaves:.3,chimneys:false,openings:(k,ground,data)=>{for(const b of data){const q=(b.foot[0]||b.points.map(o=>[o[0],o[2]])).map(o=>own(...o)),n=q.length,a=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(drawn(a,v))b.skip=true}return []}},
  home:[at(120,-72,2),285,24,210],mini:{view:[at(150,-72,2),270,30,330],foot:-2},table:[...L(110,-72),190,66],
  stages:[[2026,['Today','Heute'],['Palace and garden as they are kept today: the garden of the electors of about 1780.','Schloss und Garten im heutigen Zustand, dem Garten der Kurfürsten um 1780.']]],
  sights:[
    [['Palace from the garden','Schloss von der Gartenseite'],[174,8,-107],287,13,66],
    [['Court of honour','Ehrenhof'],[203,8,-113],101,16,88],
    [['Circular garden from above','Kreisparterre von oben'],[-6,1,-73],285,58,400],
    [['Broderie and Arion fountain','Broderie und Arionbrunnen'],[6,1,-64],250,30,62],
    [['Flower beds before the palace','Blumenbeete vor dem Schloss'],[78,1,-72],300,42,95],
    [['Southern quarter-circle house','Südlicher Zirkelbau'],[104,5,48],320,12,80],
    [['Stag basin','Hirschbassin'],[-172,1,-40],103,12,48],
    [['Mosque across the lake','Moschee über den See'],[-276,10,233.5],262,13,66],
    [['Cloister of the mosque','Wandelgang der Moschee'],[-236,3,226],40,26,82],
    [['Garden court and domes','Gartenhof und Kuppeln'],[-240,3,250],95,9,34]],
  story:[
    ['Schwetzingen is first named in 1350 as a moated castle of the knights of Schomberg. The electors of the Palatinate later used it for hunting. Soldiers of Louis XIV burned it out in 1689. From 1698 Elector Johann Wilhelm had it rebuilt by Johann Adam Breunig.','1350 wird Schwetzingen erstmals als Wasserburg der Ritter von Schomberg genannt. Später nutzten sie die Kurfürsten von der Pfalz als Jagdschloss. 1689 brannten Soldaten Ludwigs XIV. sie aus. Ab 1698 ließ Kurfürst Johann Wilhelm sie durch Johann Adam Breunig wieder aufbauen.'],
    ['Carl Theodor made it the summer residence of one of the richest courts of the Empire. From 1748 the two quarter-circle houses rose, and in 1753 the court gardener Johann Ludwig Petri drew the great circle, 322 metres across. In the same year the theatre opened behind the northern house. It is the oldest theatre with galleries that is preserved in Europe.','Carl Theodor machte es zur Sommerresidenz eines der reichsten Höfe des Reiches. Ab 1748 entstanden die beiden Zirkelbauten, und 1753 entwarf der Hofgärtner Johann Ludwig Petri den großen Kreis von 322 Metern Durchmesser. Im selben Jahr öffnete hinter dem nördlichen Bau das Theater, das älteste erhaltene Rangtheater Europas.'],
    ['On 18 July 1763 Leopold Mozart played here with his children Nannerl and Wolfgang, seven years old. Voltaire had been a guest ten years earlier.','Am 18. Juli 1763 spielte hier Leopold Mozart mit seinen Kindern Nannerl und Wolfgang, der sieben Jahre alt war. Zehn Jahre zuvor war Voltaire zu Gast.'],
    ['Nicolas de Pigage built the mosque from 1779 to 1795, and Friedrich Ludwig von Sckell laid out a landscape garden around the older parts. By then the elector had inherited Bavaria and moved to Munich in 1778, so the garden was hardly changed afterwards.','Nicolas de Pigage baute von 1779 bis 1795 die Moschee, und Friedrich Ludwig von Sckell legte um die älteren Teile einen Landschaftsgarten an. Der Kurfürst hatte da schon Bayern geerbt und war 1778 nach München gezogen, sodass der Garten danach kaum verändert wurde.']],
  about:['Palace, quarter-circle houses, mosque and the beds of the garden are drawn by hand after photographs from the air and from the ground. Outlines, eaves and ridges come from the 3D survey, the surface model and the aerial picture of the state survey; the scrolls of the flower beds follow that picture. Estimated: windows on sides that no photograph shows closely, the figures of the fountains, the sayings on the mosque, which are left out, and the trees around the mosque and at the western edge. The orangery and its canal garden, the temples and the bath house lie outside this section or are left out. The theatre is only a plain body.','Schloss, Zirkelbauten, Moschee und die Beete des Gartens sind von Hand nach Fotografien aus der Luft und vom Boden gezeichnet. Umrisse, Traufen und Firste stammen aus den 3D-Daten, dem Oberflächenmodell und dem Luftbild der Landesvermessung; die Ranken der Beete folgen diesem Bild. Geschätzt sind Fenster an Seiten, die keine Fotografie nah zeigt, die Brunnenfiguren sowie die Bäume um die Moschee und am westlichen Rand. Die Sprüche an der Moschee fehlen. Orangerie und Kanalgarten, Tempel und Badhaus liegen außerhalb des Ausschnitts oder sind weggelassen. Das Theater ist nur ein schlichter Baukörper.'],
  sources:[['State Palaces and Gardens of Baden-Württemberg: Schwetzingen Palace','https://www.schloss-schwetzingen.de/en/palace'],['State Palaces and Gardens: the mosque','https://www.schloss-schwetzingen.de/en/erlebnis-schloss-garten/garten/anlage/the-mosque'],['State Palaces and Gardens: the northern circle building','https://www.schloss-schwetzingen.de/en/erlebnis-schloss-garten/schloss/gebaeude/the-northern-circle-building'],['ZUM: building history of the palace','https://www.zum.de/Faecher/G/BW/Landeskunde/rhein/swetz/schloss/baugeschichte/detail.htm'],['Süddeutscher Barock: garden of Schwetzingen (PDF)','https://www.sueddeutscher-barock.ch/PDF_Bau/Schwetzingen_Garten.pdf'],['Mozart Ways: Schwetzingen','https://www.mozartways.org/schwetzingen']]
})
