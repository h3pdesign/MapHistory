import {pave,surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {ASHLAR,LEAVES,PLAIN,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on the measured plan. P(e, s): metres along the axis from the square into the garden, and to
// the south of this axis. The halves mirror each other, so each front is described once, for the southern half.
const STONE='#d6bf92',PALE='#e2cfa6',ROOF='#585c62',COPPER='#7fae9b',IRON_='#34383a',FRAME='#a59f90'
const C=Math.cos(18.6/57.2958),S=Math.sin(18.6/57.2958),P=(e,s)=>[e*C-(s-21)*S,e*S+(s-21)*C]
const BELT=10.4,EAVES=21.2,oval=a=>[-1.5+14.8*Math.sin(a/57.2958),75.3+14.8*Math.cos(a/57.2958)]
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  for(const r of [[[-122,-74],[-46,-74],[-46,74],[-122,74]],[[-47,-35],[12,-35],[12,35],[-47,35]],[[43,-86],[53.5,-86],[53.5,86],[43,86]]])pave(data,r.map(q=>P(...q)))
  k.using({ink:STONE,kind:ASHLAR},()=>{k.using(story(['Würzburg Residence','Würzburger Residenz'],['More than 300 rooms around a court of honour and four inner courts. The staircase lies left of the middle, the emperor’s hall behind the garden front.','Mehr als 300 Räume um einen Ehrenhof und vier Innenhöfe. Das Treppenhaus liegt links der Mitte, der Kaisersaal hinter der Gartenfront.']),()=>palace(k));grounds(k,ground)})
}

function palace(k){
  const m=mason(k,{stone:PALE,trim:PALE,roof:ROOF,metal:COPPER}),{rows,block,arch,loose,figure,vase,balustrade,pillar,dormer,hood,saddle}=m,low=[],high=[],top=[]
  const spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]},bars=[2,4,FRAME],slate=(ring,list)=>hood(ring,list,{ink:ROOF,seams:0,kind:SLATE})
  /** What crowns a window: a bent or a pointed brow with a shell below it, on two scrolls. */
  const brow=(f,u,y,w,kind)=>loose(PALE,PLAIN,()=>{const h=w/2+.42,p=(a,b,o=.16)=>spot(f,u+a,o,y+b),line=kind==='gable'?[[-h,.3],[0,.95],[h,.3]]:[[-h,.25],[-h*.55,.45],[-h*.3,.8],[h*.3,.8],[h*.55,.45],[h,.25]]
    line.slice(1).forEach((q,i)=>k.beam(p(...line[i]),p(...q),.34,.17));block(f,u-w*.3,u+w*.3,y-.05,y+.55,.13);const c=p(0,.3,.14);k.cone(c[0],c[2],.24,.12,c[1]-.25,c[1]+.3,7);for(const e of [-1,1]){block(f,u+e*(h-.1)-.13,u+e*(h-.1)+.13,y-.55,y+.25,.2);block(f,u+e*(h-.12)-.09,u+e*(h-.12)+.09,y-3.9,y-.55,.07)}})
  const rim=[PALE,.2]
  /** The usual bays: a window, a small one, a tall one with its brow, and a small one again. */
  function bays(f,list,{kind='arc',ground='rect',main='rect',eye}={}){
    low.push(...rows(f,ground==='round'?[[1.5,list,{n:1,w:1.9,h:5.3,kind:'round',over:'bare',back:'pane',bars:[2,4,FRAME]}]]:[[1.7,list,{n:1,w:1.45,h:3.3,kind:'rect',over:false,frame:rim,back:'pane',bars}],[7.95,list,{n:1,w:1.4,h:1.15,kind:'rect',over:false,frame:rim,hood:'arc',back:'pane',bars:[2,2,FRAME]}]]))
    if(ground==='rect')loose(PALE,PLAIN,()=>{for(const u of list){block(f,u-1.05,u+1.05,5.55,5.8,.3);block(f,u-.25,u+.25,5.1,5.6,.22)}})
    high.push(...rows(f,[[11.35,list,{n:1,w:1.5,h:main==='round'?4.1:3.45,kind:main,over:main==='round'?'bare':false,frame:main==='rect'?rim:undefined,back:'pane',bars}],[17.6,eye?[]:list,{n:1,w:1.4,h:1.05,kind:'rect',over:false,frame:rim,back:'pane',bars:[3,2,FRAME]}]]))
    for(const u of list){brow(f,u,main==='round'?15.75:15.15,1.6,kind);if(eye)m.oval(f,u,18.25,.75,.52,{ink:PALE});else loose(PALE,PLAIN,()=>{block(f,u-.95,u+.95,17.22,17.38,.16);block(f,u-.35,u+.35,16.95,17.25,.09)})}
  }
  /** Pilasters through both storeys. */
  const pilasters=(f,list,w=1.05)=>{for(const u of list){loose('#dcc79c',PLAIN,()=>{for(let y=1.4;y<9.2;y+=.52)block(f,u-w/2,u+w/2,y+.03,Math.min(9.3,y+.49),.17);block(f,u-w/2-.1,u+w/2+.1,.2,1.4,.26);block(f,u-w*.45,u+w*.45,11.9,19.1,.24);block(f,u-w/2-.05,u+w/2+.05,10.9,11.9,.27)});loose(PALE,PLAIN,()=>{block(f,u-w/2-.06,u+w/2+.06,9.3,9.6,.26);block(f,u-w*.5,u+w*.5,19.1,19.6,.26,-.1,.18);block(f,u-w*.62,u+w*.62,19.6,20.05,.36,-.1,.26);block(f,u-w*.7,u+w*.7,20.05,20.25,.38)})}}
  const railing=(f,u0,u1,y,out)=>loose(IRON_,PLAIN,()=>{const p=(u,h)=>spot(f,u,out,y+h),n=Math.round((u1-u0)/.36);k.beam(p(u0,1.02),p(u1,1.02),.1,.07);k.beam(p(u0,.12),p(u1,.12),.07,.05);for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;k.beam(p(u,.1),p(u,1),.045);if(i<n&&i%2===0)k.beam(p(u,.25),p(u+(u1-u0)/n,.85),.04)}})
  /** Columns that carry a balcony. */
  function porch(f,u0,u1,out,cols,stone){
    for(const u of cols)pillar(f,u,out-.75,.46,1.1,8.85,{step:9})
    loose(PALE,PLAIN,()=>{block(f,u0,u1,.1,1.1,out-.05);block(f,u0,u1,8.85,9.5,out-.15);block(f,u0+.05,u1-.05,9.5,10.3,out-.2);block(f,u0-.25,u1+.25,10.3,10.55,out+.12);block(f,u0-.4,u1+.4,10.55,10.8,out+.3);for(let u=u0+.6;u<u1-.3;u+=1.3)block(f,u-.2,u+.2,9.55,10.25,out-.1);for(let i=0;i<3;i++)block(f,u0-.35*i-.3,u1+.35*i+.3,-1,.9-i*.27,out+.4+i*.35)})
    if(stone)balustrade(f,u0,u1,10.8,{h:1.05,every:2.6,step:.3,out:out-.2});else{railing(f,u0,u1,10.8,out-.05);for(const [a,b] of [[u0,1],[u1,-1]]){const [q,r]=[f.at(a,out-.05),f.at(a,0)];railing(b>0?face(r,q):face(q,r),0,out-.05,10.8,0)}}
  }
  /** A pediment with carved arms. */
  function pediment(f,u0,u1,h=3.3){const w=u1-u0,g=f.part(u0,u1,.5);m.gable(g,EAVES+.15,EAVES+h,{thick:.7,over:.35,cope:PALE,copeWide:.6});loose(PALE,PLAIN,()=>{for(const t of [-.62,-.42,.42,.62]){const [a,b]=g.at(w/2+t*w*.5,.1);k.beam([a,EAVES+.45,b],spot(g,w/2+t*w*.5+(t<0?1.3:-1.3),.1,EAVES+.45+h*.16),.5,.4)}block(g,w/2-.55,w/2+.55,EAVES+.7,EAVES+h*.7,.24);k.beam(spot(g,w/2-2.2,.14,EAVES+.5),spot(g,w/2-.6,.14,EAVES+1.7),.4,.2);k.beam(spot(g,w/2+2.2,.14,EAVES+.5),spot(g,w/2+.6,.14,EAVES+1.7),.4,.2)});for(const [t,q] of [[-.27,.5],[-.17,.62],[.17,.62],[.27,.5],[-.42,.3],[.42,.3]])figure(...spot(g,w/2+t*w,.16,EAVES+.3),h*q,{turn:g.turn+90,arm:q===.62})}
  const trophy=(x,y,z,s=1)=>loose(PALE,PLAIN,()=>{k.cone(x,z,.5*s,.35*s,y,y+.5*s,7);k.cone(x,z,.35*s,.42*s,y+.5*s,y+1.15*s,7);k.cone(x,z,.42*s,.1*s,y+1.15*s,y+1.5*s,7);k.cone(x,z,.22*s,.06*s,y+1.4*s,y+1.95*s,7);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])k.beam([x+a*.2*s,y+.3*s,z+b*.2*s],[x+a*.6*s,y+1.3*s,z+b*.6*s],.12*s,.34*s)})
  const oncePier=(f,u,y,i)=>i%3===0?trophy(...spot(f,u,-.25,y)):vase(...spot(f,u,-.25,y),1.5,{ink:PALE})

  /* The fronts of a half, from the middle of the court around to the garden. Places are metres from the start of each. */
  const Q=[-51,-46.5,-37.5,-26,-17,-4.5,4.5,17,26,37.5,46.5,51].map(oval),line=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)
  const half=[
    [[7.4,9.9],[8.4,9.9]],
    [[8.4,9.9],[8.4,26.8],(f,u)=>{bays(f,u([2.9,7.7,12.3]),{ground:'round',eye:true});pilasters(f,u([.6,5.3,10,14.6]),.95)}],
    [[8.4,26.8],[-5.3,26.8],(f,u)=>{bays(f,u([2.6,6.85,11.1]));pilasters(f,u([.6,4.7,9,13.1]),.9);porch(f,.5,13.2,2.5,[1.4,5,8.7,12.3])}],
    [[-5.3,26.8],[-5.3,31.5],(f,u)=>bays(f,u([2.5]))],
    [[-5.3,31.5],[-16.3,31.5],(f,u)=>{bays(f,u([1.3,5.5,9.7]),{ground:'round',main:'round'});pilasters(f,u([3.45,7.6]),.9)}],
    [[-16.3,31.5],[-16.3,30.7]],
    [[-16.3,30.7],[-22.4,30.7],(f,u)=>{bays(f,u([3.05]),{ground:'round',main:'round'});pilasters(f,u([.6,5.5]),.9);loose(PALE,PLAIN,()=>block(f,.2,5.9,10.3,10.75,1.2));railing(f,.3,5.8,10.75,1.1)}],
    [[-22.4,30.7],[-22.4,31.5]],
    [[-22.4,31.5],[-33.4,31.5],(f,u)=>{bays(f,u([1.3,5.5,9.7]),{ground:'round',main:'round'});pilasters(f,u([3.45,7.6]),.9)}],
    [[-33.4,31.5],[-33.4,26.8],(f,u)=>bays(f,u([2.3]))],
    [[-33.4,26.8],[-48.2,26.8],(f,u)=>{bays(f,u([3.4,7.4,11.4]));pilasters(f,u([.6,1.8,5.4,9.4,13,14.2]),.85);porch(f,1,13.8,2.5,[1.8,5.5,9.3,13])}],
    [[-48.2,26.8],[-48.2,41.3],(f,u)=>{bays(f,u([3.2,7.25,11.3]));pilasters(f,u([.75,5.2,9.3,13.7]));pediment(f,0,f.long)}],
    [[-48.2,41.3],[-48.2,52.4],(f,u)=>bays(f,u([1.9,5.6,9.3]),{kind:'gable'})],
    [[-48.2,52.4],[-48.7,52.4]],
    [[-48.7,52.4],[-48.7,58.6],(f,u)=>{
      low.push(...rows(f,[[.35,[3.1],{n:1,w:2.6,h:6.1,kind:'round',over:'bare',back:'door',sill:false,deep:.9}]]));high.push(...rows(f,[[11.35,[3.1],{n:1,w:1.6,h:5,kind:'round',over:true,back:'pane',bars}],[17.75,[3.1],{n:1,w:1.4,h:1.05,kind:'rect',over:false,frame:rim,back:'pane',bars:[3,2,FRAME]}]]))
      for(const t of [.65,5.55]){pillar(f,t,.75,.45,.9,9,{step:.62});pilasters(f,[t],.9);figure(...spot(f,t+(t<3?.75:-.75),.4,11.2),2.6,{turn:f.turn+90})}loose(PALE,PLAIN,()=>{block(f,0,6.2,9,10.4,1.3);block(f,-.3,6.5,10.4,10.75,1.75);k.beam(spot(f,1.4,.2,7.9),spot(f,3.1,.3,8.7),.6,.3);k.beam(spot(f,4.8,.2,7.9),spot(f,3.1,.3,8.7),.6,.3)});trophy(...spot(f,3.1,.35,7),.95);railing(f,-.2,6.4,10.75,1.65)}],
    [[-48.7,58.6],[-48.2,58.6]],
    [[-48.2,58.6],[-48.2,69.9],(f,u)=>bays(f,u([2,5.7,9.4]),{kind:'gable'})],
    [[-48.2,69.9],[-48.2,84.6],(f,u)=>{bays(f,u([3.35,7.35,11.35]));pilasters(f,u([.95,5.35,9.35,13.8]));pediment(f,0,f.long)}],
    [[-48.2,84.6],[-34,84.6],(f,u)=>{bays(f,u([3.35,7.35,11.35]));pilasters(f,u([1,5.35,9.35,13.4]))}],
    [[-34,84.6],Q[0],(f,u)=>bays(f,u([2.5,6.6,10.7,14.8,18.9]),{kind:'gable'})],
    ...Q.slice(1).map((b,i)=>[Q[i],b,(f,u)=>i%2?bays(f,[f.long/2]):pilasters(f,f.long>2?[f.long/2-.75,f.long/2+.75]:[f.long/2],.85)]),
    [Q[11],[30.4,84.6],(f,u)=>bays(f,u([2.2,6.3,10.4,14.5,18.5]),{kind:'gable'})],
    [[30.4,84.6],[44.3,84.6],(f,u)=>{bays(f,u([3.3,7.3,11.25]));pilasters(f,u([1.2,5.3,9.3,13]))}],
    [[44.3,84.6],[44.3,61.4],(f,u)=>{bays(f,u([3.9,7.8,11.8,15.8,19.7]));pilasters(f,u([1.1,5.85,9.8,13.8,17.75,22.3]));porch(f,...(f.flip?[f.long-18.6,f.long-5]:[5,18.6]),2.5,u([5.8,9.8,13.8,17.8]),true);pediment(f,...(f.flip?[f.long-19.6,f.long-4]:[4,19.6]),3.1)}],
    [[44.3,61.4],[44.3,14.7],(f,u)=>{bays(f,u([...line(1,42,10),45.2]));pilasters(f,u([43.2]))}],
    [[44.3,14.7],[48,10],(f,u)=>{const t=f.long/2;low.push(...rows(f,[[1.6,[t],{n:1,w:2.2,h:6,kind:'round',over:true,back:'pane',bars}]]));high.push(...rows(f,[[11.6,[t],{n:1,w:2,h:5.4,kind:'round',over:true,back:'pane',bars}]]));top.push(...rows(f,[[23.4,[t],{n:1,w:1.9,h:2.7,kind:'round',over:true,back:'pane',bars:[2,2,FRAME]}]]));brow(f,t,17.5,2.2,'arc');brow(f,t,8,2.2,'arc');pilasters(f,[.6,f.long-.6],.8)}]
  ]
  // Both halves together: the ring of the walls, against the clock on the map.
  const south=half.map(([a])=>a).concat([[48,10]]),ring=[...south,...south.map(([e,s])=>[e,-s]).reverse()].map(q=>P(...q)),flip=([e,s])=>P(e,-s)
  for(const [a,b,draw] of half){if(!draw)continue;const f=face(P(...a),P(...b)),g=face(flip(b),flip(a));g.flip=true;draw(f,v=>v);draw(g,v=>v.map(t=>g.long-t))}
  /* The middle of the court of honour, with the great arms of Schönborn. */
  {const f=face(P(7.4,-9.9),P(7.4,9.9)),c=9.9
    low.push(...rows(f,[[.5,[c-4.9,c,c+4.9],{n:1,w:3,h:7,kind:'round',over:'bare',back:'dark',sill:false,deep:.8}]]));high.push(...rows(f,[[11.4,[c-4.9,c,c+4.9],{n:1,w:2.2,h:5.5,kind:'round',over:true,back:'pane',bars}]]))
    for(const u of [-4.9,0,4.9])brow(f,c+u,17.4,2.3,'arc');porch(f,.3,19.5,2.4,[c-8.8,c-7.4,c-2.5,c+2.5,c+7.4,c+8.8]);for(const u of [-8.8,-7.4,-2.5,2.5,7.4,8.8])pillar(f,c+u,.45,.42,11,20.2,{step:9})
    const g=f.frame(c,.3),edge=[[-9.4,EAVES+.2],[9.4,EAVES+.2]];for(let i=0;i<=24;i++){const t=1-i/12;edge.push([t*9.2,EAVES+.45+4.6*Math.pow(Math.cos(t*Math.PI/2),1.7)])}k.plate(g,edge,[],.8)
    loose(PALE,PLAIN,()=>{for(let i=0;i<24;i++){const q=edge[2+i],r=edge[3+i],p=([a,b])=>spot(f,c+a,.5,b);if(Math.abs(q[0])>1.2||Math.abs(r[0])>1.2)k.beam(p(q),p(r),.7,.35)}block(f,c-1.3,c+1.3,EAVES+.9,EAVES+4.2,.95);for(const e of [-1,1]){k.beam(spot(f,c+e*1.4,.8,EAVES+3.6),spot(f,c+e*4.6,.75,EAVES+1.4),1,.35);k.beam(spot(f,c+e*1.2,.8,EAVES+1.6),spot(f,c+e*5.8,.75,EAVES+.8),.7,.3)}const [x,,z]=spot(f,c,.4,0);k.cone(x,z,1.1,1.35,EAVES+4.7,EAVES+5.5,10);k.cone(x,z,1.35,.3,EAVES+5.5,EAVES+6.6,10);k.cone(x,z,.25,.1,EAVES+6.6,EAVES+7.1,7)})
    for(const e of [-1,1]){figure(...spot(f,c+e*2.5,.8,EAVES+1.6),2.6,{turn:f.turn+90,arm:true});trophy(...spot(f,c+e*4.6,.5,EAVES+3),1.4);figure(...spot(f,c+e*8.7,-.2,EAVES+1.3),2.7,{turn:f.turn+90})}}
  /* The middle of the garden front: garden hall below, emperor's hall above. */
  {const f=face(P(48,10),P(48,-10)),c=10,three=[c-5.2,c,c+5.2]
    low.push(...rows(f,[[1.6,three,{n:1,w:3,h:6.1,kind:'round',over:'bare',back:'pane',bars:[4,5,FRAME],deep:.8}]]));high.push(...rows(f,[[11.6,three,{n:1,w:2.2,h:5.5,kind:'round',over:true,back:'pane',bars:[2,5,FRAME]}]]));top.push(...rows(f,[[23.4,three,{n:1,w:2.3,h:2.7,kind:'round',over:true,back:'pane',bars:[2,2,FRAME]}]]))
    for(const u of three){brow(f,u,17.6,2.3,'arc');trophy(...spot(f,u,.2,18.6),.6)}
    porch(f,.4,19.6,2.7,[-9.2,-7.7,-2.6,2.6,7.7,9.2].map(u=>c+u),true);for(const u of [-9.2,-7.7,-2.6,2.6,7.7,9.2]){pillar(f,c+u,.45,.44,11.9,20.2,{step:9});loose(PALE,PLAIN,()=>{block(f,c+u-.42,c+u+.42,22.3,26.5,.18);block(f,c+u-.6,c+u+.6,26.5,27.3,.34,-.1,.2);for(let y=23;y<26;y+=.9)block(f,c+u-.2,c+u+.2,y,y+.6,.27)})}
    const g=f.frame(c,.3),edge=[[-7.6,28.3],[7.6,28.3]];for(const [a,b] of [[7.6,28.7],[6.2,29],[5,29.8],[4.4,30.8],[4.2,31.3],[3,31.6],[2,32.6],[1,33.3],[0,33.5]])edge.push([a,b]);for(const [a,b] of edge.slice(2,-1).reverse())edge.push([-a,b]);k.plate(g,edge,[],.7)
    loose(PALE,PLAIN,()=>{const e=edge.slice(2),p=([a,b])=>spot(f,c+a,.45,b);e.slice(1).forEach((q,i)=>k.beam(p(e[i]),p(q),.6,.4));block(f,c-.9,c+.9,29.3,32.2,.85);const l=spot(f,c,.7,30.8);k.cone(l[0],l[2],1,.7,29.2,32.3,10);for(const e of [-1,1]){k.beam(spot(f,c+e*3.3,.75,29.2),spot(f,c+e*1.5,.75,31.4),.8,.4);k.beam(spot(f,c+e*3.2,.75,30.6),spot(f,c+e*2.1,.75,31.6),.5,.4)}});for(const e of [-1,1])trophy(...spot(f,c+e*4.9,.1,30),.9)}

  /* Walls around the four inner courts, whose plain windows are set by rule. */
  const holes=[1,-1].flatMap(q=>[[-33,44.8,-5,65.9],[9.8,42.1,28.2,69.6]].map(([a,b,c,d])=>[[a,b],[a,d],[c,d],[c,b]].map(([e,s])=>P(e,s*q))))
  const wall=(y0,y1,openings)=>k.solid(ring,y0,y1,{openings,holes,under:false});wall(-3,BELT,low);wall(BELT-.05,EAVES,high)
  for(const h of holes){const c=h.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]);h.forEach((a,i)=>{const b=h[(i+1)%4];let f=face(a,b);const [x,z]=f.at(f.long/2,1);if(Math.hypot(x-c[0],z-c[1])>Math.hypot(f.at(f.long/2)[0]-c[0],f.at(f.long/2)[1]-c[1]))f=face(b,a);const list=line(.6,f.long-.6,Math.round(f.long/4.1)),own={n:1,w:1.4,kind:'rect',over:false};m.dress(f,[[1.8,list,{...own,h:3}],[7.95,list,{...own,h:1.1}],[11.4,list,{...own,h:3.3}],[17.6,list,{...own,h:1}]]);loose(PALE,PLAIN,()=>{block(f,0,f.long,BELT-.1,BELT+.25,.2);block(f,0,f.long,EAVES-.3,EAVES+.1,.4)})})}
  // Mouldings around the whole house, the cornice on its small brackets, and the balustrade with vases, arms and figures.
  const F=ring.map((a,i)=>face(a,ring[(i+1)%ring.length])),out=i=>{const a=F[(i+F.length-1)%F.length],b=F[i%F.length];return a.d[0]*b.d[1]-a.d[1]*b.d[0]<0}
  F.forEach((f,i)=>{
    const e=(y,h,o,lower=o*.6)=>loose(PALE,PLAIN,()=>block(f,out(i)?-o:0,f.long+(out(i+1)?o:0),y,y+h,o,-.1,lower))
    loose(STONE,PLAIN,()=>block(f,-.1,f.long+.1,-2,1.25,.12));e(BELT-.15,.25,.18);e(BELT+.1,.25,.4);e(BELT+.35,.12,.3);e(19.95,.2,.2);e(20.3,.15,.14);e(20.95,.3,.75,.6);e(21.25,.18,.95,.8)
    const middle=Math.abs(f.at(f.long/2)[0]*S*-1+f.at(f.long/2)[1]*C+21)<15,garden=f.at(0)[0]*C+f.at(0)[1]*S>40
    if(f.long>2.2&&!(middle&&garden)&&f.long<47){
      if(!(middle&&f.long>19)){const n=Math.max(1,Math.round(f.long/4.1));balustrade(f,.1,f.long-.1,EAVES+.2,{h:1.25,every:4.1,step:.42,out:-.25,pier:.85});for(let j=0;j<n;j++){const u=(j+.5)*f.long/n;if(f.at(0)[0]*C+f.at(0)[1]*S<9&&f.at(0)[0]*C+f.at(0)[1]*S>7.9&&f.long>16)figure(...spot(f,(j+.5)*f.long/n,-.2,EAVES+1.45),2,{turn:f.turn+90,arm:j%2>0});else oncePier(f,Math.max(.5,j*f.long/n),EAVES+1.45,n>1?j:i%4?1:0)}}
    }
  })
  k.using({ink:PALE,kind:PLAIN,loose:true},()=>k.corbels(ring,20.95,{out:.55,high:.55,wide:.26,every:.95}))

  /* Roofs of slate: over the wings, the pavilions with their two slopes, the ovals, the staircase and the emperor's hall. */
  const box=(a,b,c,d,q)=>[P(a,b*q),P(c,b*q),P(c,d*q),P(a,d*q)],green=(e,s,y,h=2.6)=>{const [x,z]=P(e,s);loose(COPPER,PLAIN,()=>{k.cone(x,z,.45,.25,y-.2,y+h*.2,9);k.cone(x,z,.18,.42,y+h*.2,y+h*.5,9);k.cone(x,z,.42,.2,y+h*.5,y+h*.75,9);k.cone(x,z,.1,.22,y+h*.75,y+h*.88,8);k.cone(x,z,.22,.02,y+h*.88,y+h,8)})}
  const eaves=(a,b,step,y,turn)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step);for(let i=0;i<n;i++){const t=(i+.5)/n,[x,z]=P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);dormer(x,z,turn,y,{w:1,h:.65,deep:1.9,ink:'#8d9694',kind:PLAIN})}}
  const EAST=108.6,WEST=288.6
  for(const q of [1,-1]){
    const N=q>0?18.6:198.6,roof=(a,b,c,d,ra,rb,topY=26.2)=>saddle(...[a,b,c,d,ra,rb].map(([e,s])=>P(e,s*q)),EAVES+.5,topY,{kind:SLATE,over:.1})
    roof([-47.2,40],[-33.6,40],[-47.2,71],[-33.6,71],[-40.6,40],[-40.6,71]);roof([-34.5,32.4],[-34.5,44.4],[-4.5,32.4],[-4.5,44.4],[-34.5,38.4],[-4.5,38.4]);roof([-35,83.6],[-35,70],[32,83.6],[32,70],[-35,76.9],[32,76.9]);roof([-4.6,41],[9.4,41],[-4.6,70],[9.4,70],[2.4,41],[2.4,70]);roof([43.3,14],[29.6,14],[43.3,63],[29.6,63],[36.8,14],[36.8,63])
    for(const [a,b,c,d,y] of [[-47.2,27.8,-34.4,40.9,30.3],[-47.2,70.4,-34.4,83.6,30.3],[-4.3,27.8,8.2,40.9,30.3],[30.6,62.2,43.3,83.6,30.3]]){const r=box(a,b,c,d,q);slate(r,[[0,EAVES+.3],[.5,EAVES+2.6],[1.3,26.1],[.95,26.15],[1,26.4],[3.4,28.3],[(c-a)/2-.05,y]]);const long=d-b-(c-a);for(const e of long>3?[-long/2,long/2]:[0])green((a+c)/2,((b+d)/2+e)*q,y);for(const [e,s,t] of [[a+.9,(b+d)/2,WEST],[c-.9,(b+d)/2,EAST],[(a+c)/2,q>0?b+.9:b+.9,q>0?N:N],[(a+c)/2,d-.9,N+180]]){const [x,z]=P(e,s*q);dormer(x,z,t,23.3,{w:1.1,h:.9,deep:1.6,ink:'#8d9694',kind:PLAIN})}}
    eaves([-46,43*q],[-46,69*q],4.4,22.6,WEST);eaves([-32,33.4*q],[-7,33.4*q],4.2,22.6,N);eaves([-32,82.6*q],[-14,82.6*q],4.1,22.6,N+180);eaves([12,82.6*q],[30,82.6*q],4.1,22.6,N+180);eaves([42.3,18*q],[42.3,60*q],4.7,22.6,EAST)
    // The oval at the side.
    const round=Array.from({length:40},(_,i)=>{const a=-i/40*6.2832;return P(-1.5+13.1*Math.sin(a),(75.6+12.9*Math.cos(a))*q)});if(q<0)round.reverse();slate(round,[[0,EAVES+.3],[.35,EAVES+2.4],[1.1,EAVES+4.6],[2.2,EAVES+6.6],[3.6,EAVES+8.2],[3.1,EAVES+8.3],[3.2,EAVES+8.7],[8,32.6],[12.6,35]]);green(-1.5,75.6*q,34.8,3.2);for(const a of [-50,-25,0,25,50]){const [u,w]=[-1.5+12*Math.sin(a/57.3),75.6+12*Math.cos(a/57.3)],[e,f]=P(u,w*q);dormer(e,f,N+180-a*q,23.6,{w:1.1,h:.9,deep:1.6,ink:'#8d9694',kind:PLAIN})}
    eaves([10.3,12*q],[10.3,40*q],5.6,27.3,WEST)
  }
  // The staircase and its counterpart, with the cross roof of the white hall.
  slate([P(9.3,-41.5),P(9.3,41.5),P(29.6,41.5),P(29.6,-41.5)],[[0,EAVES+.3],[.6,EAVES+2.7],[1.6,26],[1.3,26.05],[1.4,26.4],[10.1,30.3]]);slate([P(9.5,-9.5),P(9.5,9.5),P(29.5,9.5),P(29.5,-9.5)],[[0,EAVES+.3],[.6,EAVES+3],[1.5,26.8],[1.2,26.9],[1.3,27.3],[9.4,32.4]]);green(19.5,0,32.2,3.4);for(const e of [-7,7])green(19.5,e,30.2)
  /* The upper storey of the emperor's hall and its bulging roof. */
  const hall=[[48,10],[48,-10],[44.3,-14.7],[32,-14.7],[28.3,-10],[28.3,10],[32,14.7],[44.3,14.7]].map(q=>P(...q));k.solid(hall,EAVES-.1,28.3,{openings:top});hall.forEach((a,i)=>{const f=face(a,hall[(i+1)%8]);loose(PALE,PLAIN,()=>{block(f,-.1,f.long+.1,EAVES+.2,EAVES+1,.12);block(f,-.15,f.long+.15,27.35,27.6,.25);block(f,-.4,f.long+.4,27.9,28.15,.7,-.1,.4);block(f,-.5,f.long+.5,28.15,28.35,.9)});if(i)balustrade(f,.1,f.long-.1,28.35,{h:1.1,every:3,step:.42,out:-.2,pier:.7})})
  k.using({ink:PALE,kind:PLAIN,loose:true},()=>k.corbels(hall,27.95,{out:.5,high:.5,wide:.24,every:.95}))
  slate(hall.map(([x,z])=>[x,z]),[[.7,28.4],[.75,29.4],[1.2,30.5],[2.2,31.5],[3,32.2],[3.1,33.2],[2.7,33.3],[2.8,33.6],[9.6,37.2]]);for(const e of [-5,5])green(38.2,e,37,3);for(const e of [-4,4]){const [x,z]=P(46,e);dormer(x,z,EAST,30.6,{w:1.2,h:1,deep:1.8,ink:'#8d9694',kind:PLAIN})}
  // The clock tower on the roof of the south wing, and a flag on the north.
  {const [x,z]=P(2.4,55.5);loose('#7f8a84',PLAIN,()=>k.cone(x,z,1.9,1.8,24,28.6,8));loose(COPPER,PLAIN,()=>{k.cone(x,z,2.2,1.9,28.6,29,8);for(let i=0;i<8;i++){const a=i*.7854;k.beam([x+Math.sin(a)*1.5,29,z+Math.cos(a)*1.5],[x+Math.sin(a)*1.5,32,z+Math.cos(a)*1.5],.22)}k.cone(x,z,2,1.9,32,32.3,8);k.cone(x,z,1.95,1.5,32.3,33.1,8);k.cone(x,z,1.5,.35,33.1,34,8);k.cone(x,z,.3,.35,34,34.7,8);k.cone(x,z,.35,.03,34.7,37,8)});const [a,b]=P(-40.6,-55.5);loose('#d8d8d4',PLAIN,()=>k.cone(a,b,.12,.06,26,36,7));loose('#c9a13a',PLAIN,()=>k.quad([a,34,b],[a+2.6,33.6,b+.6],[a+2.6,35.3,b+.6],[a,35.8,b]))}
}

function grounds(k,ground){
  const m=mason(k,{stone:PALE,trim:PALE,roof:ROOF}),{loose,figure}=m,GREEN='#6b8f7c'
  k.using(story(['Franconia Fountain','Frankoniabrunnen'],['Franconia stands on top since 1894; below her sit the poet Walther von der Vogelweide and the artists Riemenschneider and Grünewald.','Oben steht seit 1894 die Frankonia, unter ihr sitzen der Dichter Walther von der Vogelweide und die Künstler Riemenschneider und Grünewald.']),()=>{
    const [x,z]=P(-65.2,0),y=ground(x,z),stone=(ink,...a)=>k.using({ink,kind:PLAIN},()=>k.cone(x,z,...a));for(const [r,a,b] of [[9.6,-1,.2],[8.9,-1,.4],[8.2,-1,.6]])stone('#b9ae9c',r,r,y+a,y+b,36);const basin=Array.from({length:32},(_,i)=>[x+Math.sin(-i/32*6.2832)*6.3,z+Math.cos(i/32*6.2832)*6.3]);k.using({ink:'#c2b6a2',kind:ASHLAR},()=>k.band(basin,0,k.lengthOf(basin),-.45,.1,y+.5,y+1.5));loose('#7fa0a0',WATER,()=>k.polygon(basin.map(([a,b])=>[a,y+1.2,b]).reverse()))
    stone('#c2b6a2',2.6,2.4,y+.5,y+2.6,12);for(let i=0;i<3;i++){const a=i*2.0944+.5,p=[x+Math.sin(a)*3.4,z+Math.cos(a)*3.4];loose('#b8892f',PLAIN,()=>{k.cone(...p,.4,.5,y+.6,y+1.9,8);k.cone(...p,.5,1.2,y+1.9,y+2.4,12)});const q=[x+Math.sin(a+1.05)*2.4,z+Math.cos(a+1.05)*2.4];loose('#cfc8b8',PLAIN,()=>{k.cone(...q,1,.8,y+1.4,y+2.7,8);k.cone(...q,.75,.5,y+2.7,y+3.4,8)});figure(q[0],y+2.9,q[1],2.3,{ink:'#ddd8cb',turn:180-(a+1.05)*57.3})}
    stone('#c9bda8',1.7,1.5,y+2.6,y+6.4,12);stone('#d6cbb6',2,2,y+6.4,y+6.8,12);loose(GREEN,PLAIN,()=>{k.cone(x,z,1.5,1.1,y+6.8,y+8,10);for(let i=0;i<4;i++){const a=i*1.57;k.cone(x+Math.sin(a)*1.1,z+Math.cos(a)*1.1,.45,.3,y+6.8,y+8.1,7)}});figure(x,y+8,z,4,{ink:GREEN,turn:WESTWARD,arm:true});loose(GREEN,PLAIN,()=>{const [a,b]=P(-65.4,-1.3);k.beam([a,y+9,b],[a,y+14.2,b],.12);k.quad([a,y+12.4,b],[a+.4,y+12.2,b-1.5],[a+.4,y+13.8,b-1.5],[a,y+14,b])})
  })
  k.using(story(['Court garden','Hofgarten'],['Johann Prokop Mayer laid out the terraces on the old bastion from 1770. The basin lies in the axis of the emperor’s hall.','Johann Prokop Mayer legte ab 1770 die Terrassen auf der alten Bastion an. Das Becken liegt in der Achse des Kaisersaals.']),()=>{
    const x=89.7,z=8.2,y=ground(x,z);k.using({ink:'#a9a08e',kind:ASHLAR},()=>{const r=Array.from({length:28},(_,i)=>[x+Math.sin(-i/28*6.2832)*5.9,z+Math.cos(i/28*6.2832)*5.9]);k.band(r,0,k.lengthOf(r),-.4,.1,y-.5,y+.3);loose('#6f8a72',WATER,()=>k.polygon(r.map(([a,b])=>[a,y+.12,b]).reverse()))})
    loose('#6a5c4c',PLAIN,()=>{for(let i=0;i<7;i++){const a=i*2.4;k.cone(x+Math.sin(a)*(i?1.1:0),z+Math.cos(a)*(i?1.1:0),1.3-i*.07,.7,y-.4,y+1.9-i*.12,6)}});loose('#eef3f4',WATER,()=>{k.cone(x,z,.12,.3,y+1.4,y+4,8);k.cone(x,z,.3,.05,y+4,y+4.7,8)})
    const pot=(a,b)=>{const h=ground(a,b);loose('#e7e5df',PLAIN,()=>k.cone(a,b,.32,.42,h-.1,h+.65,9));loose('#7a6248',PLAIN,()=>k.cone(a,b,.06,.05,h+.6,h+1.6,5));loose('#3f5c2f',LEAVES,()=>{k.cone(a,b,.35,.65,h+1.4,h+1.95,8);k.cone(a,b,.65,.2,h+1.95,h+2.6,8)})}
    for(let i=0;i<20;i++){const a=(i+.5)/20*6.2832;pot(x+Math.sin(a)*14.8,z+Math.cos(a)*14.8)};for(const q of [-1,1])for(let i=0;i<10;i++)pot(...P(50.5,(20+i*4.4)*q))
  })
}
const WESTWARD=288.6

export const castle=surveyed({
  id:'wuerzburgresidenz',name:['Würzburg Residence','Würzburger Residenz'],place:['Germany','Deutschland'],spot:[9.9387,49.79262],zero:181,survey:190,reach:170,
  look:{wall:['#dccba4',ASHLAR],trim:PALE,windows:{wide:1.2,high:2.2,every:3.9,story:5},chimneys:false,parts:[
    ...[[-45,50],[-8,33.5],[0,40],[-50,19.5],[30,-90],[0,-70],[20,-60],[20,-30]].map(q=>[...q,{skip:true}]),
    [-100,60,{dormers:{every:6},name:['Side building on the square','Seitenbau am Platz'],text:['Today an inn.','Heute Gaststätte.']}]
  ]},
  more,clear:(x,z)=>{const e=x*C+z*S,s=-x*S+z*C+21;return Math.abs(s)<93&&e>-53&&e<56||Math.hypot(x-89.7,z-8.2)<34||e<-50&&Math.abs(s)<78},
  about:['Plan, heights and ground come from the official 3D survey of today. The fronts are drawn by hand after photographs, axis by axis, to about half a metre. The northern half is drawn as the mirror of the southern one, which it nearly is. The walls of the inner courts are set by rule, figures and carvings are simplified. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Die Fronten sind von Hand nach Fotografien gezeichnet, Achse für Achse, auf etwa einen halben Meter genau. Die Nordhälfte ist als Spiegelbild der Südhälfte gezeichnet, was fast stimmt. Die Wände der Innenhöfe folgen einer Regel, Figuren und Schmuck sind vereinfacht. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The palace as it was rebuilt after the fire of 1945.','Der Palast, wie er nach dem Brand von 1945 wieder aufgebaut wurde.']]],
  home:[[5,8,-15],240,24,260],
  sights:[[['Court of honour','Ehrenhof'],[10,8,-20],285,14,170],[['Garden front','Gartenfront'],[30,8,-20],105,14,200],[['Court garden','Hofgarten'],[10,2,60],190,30,220],[['From above','Von oben'],[0,0,0],180,60,360]],
  story:[['Lothar Franz’s nephew Johann Philipp Franz of Schönborn gave the order in 1720, and the young Balthasar Neumann, once a gunfounder, led the works until 1744. Architects from Vienna, Mainz and Paris sent advice; Neumann made one building of it.','Johann Philipp Franz von Schönborn gab 1720 den Auftrag, und der junge Balthasar Neumann, einst Geschützgießer, leitete den Bau bis 1744. Baumeister aus Wien, Mainz und Paris schickten Ratschläge, Neumann machte daraus ein Ganzes.'],
    ['Neumann roofed the staircase with a single vault without a pillar, and Tiepolo painted the four continents on it in 1752. On 16 March 1945 almost the whole palace burned out. The vault held, and the restoration lasted until 1987.','Neumann überspannte das Treppenhaus mit einem einzigen Gewölbe ohne Pfeiler, und Tiepolo malte 1752 die vier Erdteile darauf. Am 16. März 1945 brannte fast der ganze Palast aus. Das Gewölbe hielt, die Wiederherstellung dauerte bis 1987.']],
  sources:[['Atlas of Reconstruction: Residence','https://hdbg.eu/wiederaufbau/gebaeude/detail/residenz/607']]
})
