import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand: every front was turned upright from photographs whose cameras were solved with the survey of Saxony, and its windows were
// read in metres. x runs east, z south; heights are metres over 335.3. The court lies at 10, the ground before the southern front at 5.
const WHITE='#f0eee8',STONE='#aca893',WARM='#cdc3a5',SLATES='#4a505a',DEEP='#363b43',BOARDS='#3a2823',RUBBLES='#8d8273',EAVE=21.2
const KEEP=[9.1,-49.5],STAIR=[3.1,-12.4]
// Corners of the walls: the outer side from the south-west round to the north-east, then the court side.
const S0=[-12.9,-4.9],S1=[2.9,-2.6],P0=[3.6,-1.15],P1=[7.2,-1.55],E0=[7,-2.2],E1=[22.1,-14.1],E2=[24.5,-16.9],E3=[30.3,-29.6],A1=[34.2,-40.6],A2=[26.4,-43.3],A3=[22.6,-32.5],C1=[19.3,-22.8],C2=[7.6,-13.7],C3=[1.2,-13.1],C4=[-6.6,-14.8]
const W0=[-15.4,-7.6],W1=[-15.5,-12.6],W2=[-16.2,-49],W3=[-13.3,-56.6],D1=[-7.4,-47.9],D2=[-4.2,-58.6],N1=[-14.5,-66.6],N2=[-5.9,-68.7]
const LAND=[[-20,-2],[-18,3],[9,4],[26,-9],[37,-28],[35,-42],[27,-70],[-4,-70],[-6,-80],[-20,-80]]
// The path before the southern front with its outer edge, and the two terraces of the garden.
const EDGE=[[-17.6,-1.4],[-10,1.5],[1,2],[8.8,1.3],[14,-3.1],[25.6,-12.3],[28.4,-16.4]],PATH=[...EDGE,[26,-18],E2,E1,E0,S1,S0,[-15.5,-7]],HIGH=[[27,-45.4],[33.4,-65],[39.6,-62.5],[34.4,-41.5]],LOW=[[34.8,-42.5],[39.9,-62.6],[45.9,-63.2],[42.3,-42]]
const inside=(ring,x,z)=>{let t=false;ring.forEach(([a,b],i)=>{const [c,d]=ring.at(i-1);if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)t=!t});return t}

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>!inside(LAND,x,z)&&!(x>20&&x<48&&z>-84&&z<-40)&&!(x>-4&&x<40&&z>-12&&z<12))
  for(const [x,z,h] of [[38.5,-69,17],[26.5,-77.5,14],[-9,-88,16]])p.tree(x,z,{h,ink:'#55703a'})
  pave(data,[C4,D1,D2,N2,[-3,-69.6],[17.5,-69.8],[27.5,-68],[33,-65],[26.8,-46],A2,A3,C1,C2,C3]);pave(data,HIGH);pave(data,LOW);pave(data,PATH);pave(data,[[17.5,-72],[21.5,-72],[21.5,-66],[17.5,-66]])
  const m=carpenter(k,{stone:RUBBLES,trim:STONE,roof:SLATES,bar:'#4f3f3a'}),{loose,block,arch,pane}=m
  const S=scrollwork(k,m,ground,{wall:WHITE,trim:STONE,slate:SLATES}),{u,item,wall,roof,eaves,band,hole,low}=S
  const P=([x,z],y)=>[x,y,z],slate=list=>roof(list,SLATES),mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]

  // Parts of the fronts.
  /** Windows in stone frames: [metres from the left end, sill, width, height, lights, kind]. */
  const win=(f,list,ink=STONE)=>list.flatMap(([c,y,w=.82,h=1.4,n=1,kind='rect'])=>{const g=.26,all=n*w+(n-1)*g,e=w<.65?.16:.24
    loose(ink,PLAIN,()=>{block(f,c-all/2-e,c-all/2,y-.02,y+h,.035);block(f,c+all/2,c+all/2+e,y-.02,y+h,.035);block(f,c-all/2-e,c+all/2+e,y+h,y+h+e,.035);block(f,c-all/2-e,c+all/2+e,y-.2,y,.06);for(let i=1;i<n;i++){const q=c-all/2+i*(w+g)-g/2;block(f,q-g/2,q+g/2,y,y+h,.03,-.2)}})
    loose('#54504a',PLAIN,()=>block(f,c-all/2-.06,c+all/2+.06,y-.04,y+.025,.13,-.22))
    return pane(f,c,y,w,h,{n,gap:g,kind,frame:0,deep:.24,bars:w>.65?[2,h>1.7?4:3]:[2,2]})})
  const two=(q,y,h=1.4,w=.85)=>q.map(c=>[c,y,w,h,2]),one=(q,y,h=1.4,w=.82)=>q.map(c=>[c,y,w,h])
  /** Corner stones in turns long and short. */
  const quoins=(f,y0,y1,ends=[0,1],a=.42,b=.72,ink=STONE,s=.44)=>loose(ink,PLAIN,()=>{for(const e of ends)for(let y=y0,i=0;y<y1-.1;y+=s,i++){const w=i%2?b:a,t=Math.min(y1,y+s);e?block(f,f.long-w,f.long+.02,y,t,.03):block(f,-.02,w,y,t,.03)}})
  const pipe=(f,c,y1,y0)=>loose('#dcdad4',IRON,()=>{const [x,z]=f.at(c,.14);k.cone(x,z,.065,.065,y0??ground(x,z)-.2,y1,6)})
  const grey=(f,y,o)=>eaves(f,y,{ink:'#8b887d',h:.3,...o})
  const lamp=(f,c,y)=>loose('#26282b',IRON,()=>{const [x,z]=f.at(c,.75);k.beam(spot(f,c,0,y),spot(f,c,.8,y),.06,.06);k.beam(spot(f,c,0,y-.45),spot(f,c,.6,y),.05,.05);k.cone(x,z,.1,.2,y+.05,y+.5,6);k.cone(x,z,.24,.03,y+.5,y+.75,6)})
  /** A round or flat arched door with its stone arch. */
  const door=(f,c,y,w,h,{kind='round',back='door',ink=STONE,t=.24}={})=>{loose(ink,PLAIN,()=>{if(kind==='round')arch(f,c,y,y+h-w/2,w/2,t,.06,10);else{block(f,c-w/2-t,c-w/2,y,y+h,.05);block(f,c+w/2,c+w/2+t,y,y+h,.05);block(f,c-w/2-t,c+w/2+t,y+h,y+h+t,.06)}});loose('#8a8577',PLAIN,()=>block(f,c-w/2-.05,c+w/2+.05,y-.3,y+.06,.12,-.4));return [[f.at(c),y+.02,kind,w,h,.35,back]]}
  /** A small house with a lean roof that stands on a steep slope of slate; gabled: with a small roof of its own. */
  const dormer=(f,c,y,w,h,{ink='#e9e7e0',out=-.05,back=-1.3,n=1,cap=0}={})=>{const e=.16,a=n*w+(n-1)*.1,g=f.part(0,f.long,out)
    u({ink:DEEP,kind:SLATE,loose:'roof'},()=>block(f,c-a/2-e,c+a/2+e,y-.1,y+h+e,out-.06,back));loose(ink,PLAIN,()=>{block(g,c-a/2-e,c-a/2,y-.05,y+h+e,.03);block(g,c+a/2,c+a/2+e,y-.05,y+h+e,.03);block(g,c-a/2,c+a/2,y+h,y+h+e,.03);block(g,c-a/2-e,c+a/2+e,y-.14,y,.06)})
    loose('#343b43',GLASS,()=>{for(let i=0;i<n;i++){const q=c-a/2+i*(w+.1);k.quad(spot(g,q,.0,y),spot(g,q+w,.0,y),spot(g,q+w,.0,y+h),spot(g,q,.0,y+h))}});loose('#6b4a40',PLAIN,()=>{for(let i=0;i<n;i++){const q=c-a/2+i*(w+.1)+w/2;block(g,q-.03,q+.03,y,y+h,.02,0);for(const t of [.36,.68])block(g,q-w/2,q+w/2,y+h*t-.02,y+h*t+.02,.02,0)}if(n>1)block(g,c-.05,c+.05,y,y+h,.03,0)})
    const A=c-a/2-e-.1,B=c+a/2+e+.1,t=y+h+e;if(cap){const r=spot(f,c,out+.15,t+cap),R=spot(f,c,back,t+cap);slate([[spot(f,A,out+.15,t),r,R,spot(f,A,back,t)],[r,spot(f,B,out+.15,t),spot(f,B,back,t),R]]);loose(ink,PLAIN,()=>k.tri(spot(f,A,out+.02,t),spot(f,B,out+.02,t),spot(f,c,out+.02,t+cap-.03),[[0,0],[1,0],[0,1]]))}else slate([[spot(f,A,out+.15,t),spot(f,B,out+.15,t),spot(f,B,back,t+.3),spot(f,A,back,t+.3)]])}
  const chimney=([x,z],y0,y1,w=.45,d=.45,ink='#4b4f56')=>{const q=[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]];u({ink,kind:SLATE,loose:'roof'},()=>k.solid(q,y0,y1));loose('#5f5f5e',PLAIN,()=>k.solid(q.map(([a,b])=>[x+(a-x)*1.25,z+(b-z)*1.25]),y1,y1+.14))}
  /** One of the white gables over the eaves: from a to b along the front, its point at c; r: how far the ridge and the shoulders run back. */
  const house=(f,a,b,c,sh,top,ops,{run=[2.1,4.4],round=[],r=.17}={})=>{
    const bow=(e,s)=>[[e,sh],[e+(c-e)*.24,sh+(top-sh)*.2],[e+(c-e)*.45,sh+(top-sh)*.46]].map(([q,y])=>[q,y]),left=bow(a),right=bow(b).reverse(),ring=[[a,EAVE-.05],[b,EAVE-.05],...right.reverse(),[c,top],...left.reverse()]
    u({ink:WHITE,kind:PLASTER},()=>{front(k,f,ring,ops);for(const e of [a,b]){const q=[spot(f,e,0,EAVE-.05),spot(f,e,0,sh),spot(f,e,-run[0],sh)];k.polygon(e===a?q.reverse():q)}})
    const L=[...left].reverse(),R=[[b,sh],[b+(c-b)*.24,sh+(top-sh)*.2],[b+(c-b)*.45,sh+(top-sh)*.46]];for(const q of [L,R]){const e=q===L?-.12:.12,l=[[q[0][0]+e*1.5,q[0][1]-.12],[q[1][0]+e*.5,q[1][1]+.03],[q[2][0],q[2][1]+.05],[c,top+.08]],back=y=>-(run[0]+(run[1]-run[0])*(y-sh)/(top-sh));for(let i=1;i<l.length;i++)slate([[spot(f,l[i-1][0],.14,l[i-1][1]),spot(f,l[i][0],.14,l[i][1]),spot(f,l[i][0],back(l[i][1]),l[i][1]),spot(f,l[i-1][0],back(l[i-1][1]),l[i-1][1])]]);loose('#3b3f46',PLAIN,()=>{for(let i=1;i<l.length;i++)k.beam(spot(f,l[i-1][0],.08,l[i-1][1]),spot(f,l[i][0],.08,l[i][1]),.16,.07)})}
    for(const [q,y] of round)hole(f,q,y,r,'#d9d6cc');for(const e of [a+.1,b-.1])pipe(f,e,sh-.1,EAVE)
  }

  // Main wings in the south.
  item(['South-east front','Südostseite'],['The show side above the Zschopau. Three of the five white gables with their small round holes stand here; the hunting lodge got them in 1545 to 1547.','Die Schauseite über der Zschopau. Drei der fünf weißen Giebel mit ihren kleinen runden Löchern stehen hier; das Jagdschloss erhielt sie 1545 bis 1547.'],()=>{
    const f=F(E0,E1),g=F(E1,E2)
    wall(f,EAVE,win(f,[[2,18.3],...two([5,8.2,11.5,14.75,17.85],18.3),[2.05,14.45],...two([5,8.2,11.5,14.8],14.4),[17.85,14.4],[1.95,10.4,.9,1.6],...one([6.1,10.2,14.8,17.85],10.3,1.3)]))
    wall(g,EAVE,win(g,[...one([1.85],18.4),...one([1.85],14.3,1.3),...one([1.9],10,1.3)]))
    grey(f,EAVE);grey(g,EAVE);quoins(g,5.6,EAVE-.4,[1]);pipe(f,.5,EAVE-.3);pipe(g,.1,EAVE-.3)
    loose('#2f3135',IRON,()=>{block(f,1.85,5.6,13.3,13.4,.1);block(f,5.7,15.9,12.8,12.9,.1)})
    loose(WHITE,PLASTER,()=>block(f,3.4,4.7,low(f),9.4,.12,-.1,.5))
    house(f,2.65,8.1,5.4,24.2,27.55,win(f,[[4.3,22.25,.6,.75],[6.5,22.25,.6,.75]]),{round:[[4.75,25.9],[6.05,25.9]]})
    house(f,11.4,16.45,14,24.2,27.6,win(f,[[12.85,22.25,.6,.75],[15,22.25,.6,.75]]),{round:[[13.45,25.9],[14.55,25.9]]})
    house(g,.35,3.6,2.05,24.5,27.05,win(g,[[2.1,22.4,.7,.8]]),{run:[2.2,3.9],round:[[2.05,26]]})
    m.sheds(f,EAVE,27.5,4.3,[[10,22],[18.3,22]],{w:1,h:.95,ink:SLATES,wall:'#73777b'})
  })
  item(['South front','Südseite'],['The wall towards the town on the river. Two sloping supports and a pier with a gable of its own hold it on the edge of the rock.','Die Wand zur Stadt am Fluss. Zwei schräge Stützen und ein Pfeiler mit eigenem Giebel halten sie am Rand des Felsens.'],()=>{
    const f=F(S0,S1)
    wall(f,EAVE,[...win(f,[...two([1.85,5.3],18.2),...one([9,12.1,15.1],18.2),...two([1.85,5.7],14.25),...one([9.3,12.3,15.1],14.25),[1.15,10.35,.8,1.25],[4.3,10.35,.8,1.25],...two([10.2,14.5],10.1,1.65,.8)]),...door(f,4.15,ground(...f.at(4.15,.5))-.1,1.05,3.1)])
    grey(f,EAVE);pipe(f,.1,EAVE-.3)
    for(const [a,b] of [[8.8,10.4],[12.9,14.4]])u({ink:WHITE,kind:PLASTER},()=>block(f,a,b,low(f),9.6,.75,-.1,2.1))
    loose('#6a655c',SLATE,()=>{for(const [a,b] of [[8.8,10.4],[12.9,14.4]]){const q=[spot(f,a-.1,.85,9.55),spot(f,b+.1,.85,9.55),spot(f,b+.1,0,9.95),spot(f,a-.1,0,9.95)];k.quad(...q)}})
    house(f,7,12.2,9.6,24.2,27.55,win(f,[[8.5,22.25,.6,.75],[10.7,22.25,.6,.75]]),{round:[[9.1,25.9],[10.05,25.9]]})
    m.sheds(f,EAVE,27.3,4.6,[[4.6,22.1],[14,22.1]],{w:.9,h:.8,ink:SLATES,wall:'#73777b'})
    // The pier.
    const q=F(P0,P1),l=F([3.35,-3.2],P0),r=F(P1,[7,-3.4]);for(const s of [q,l,r])wall(s,EAVE,s===q?win(q,[[1.6,14.4,.45,1.55]]):[],{y0:5.6})
    for(const s of [q,l,r]){loose(WHITE,PLASTER,()=>block(s,0,s.long,low(s),7.3,.02,-.1,.6));band(s,20.95,STONE,.18,.1);band(s,21.13,'#8b887d',.1,.22)};quoins(q,7.9,20.8,[0,1],.38,.62);quoins(r,7.9,20.8,[0],.38,.62);quoins(l,7.9,20.8,[1],.38,.62)
    const t=27.1,sh=24.4,c=1.75,ring=[[-.05,21.2],[q.long+.05,21.2],[q.long+.05,sh],[2.85,25.1],[2.4,26],[c,t],[1.1,26],[.65,25.1],[-.05,sh]];u({ink:WHITE,kind:PLASTER},()=>front(k,q,ring,[]))
    wall(F([3.3,-5.2],P0),sh,[],{y0:21.2});wall(F(P1,[7.6,-5]),sh,[],{y0:21.2})
    const back=(w,y)=>{const d=(y-sh)/(t-sh)*3.2+3.6;return spot(q,w,-d,y)};for(const e of [ring.slice(5,9),ring.slice(2,6)]){const x=e===ring?0:0,l=e.map(([a,b],i)=>[a+(b===sh?(a<1?-.15:.15):0),b+.06+x]);for(let i=1;i<l.length;i++)slate([[spot(q,l[i-1][0],.15,l[i-1][1]),spot(q,l[i][0],.15,l[i][1]),back(...l[i]),back(...l[i-1])]]);loose('#3b3f46',PLAIN,()=>{for(let i=1;i<l.length;i++)k.beam(spot(q,l[i-1][0],.1,l[i-1][1]),spot(q,l[i][0],.1,l[i][1]),.16,.07)})}
    for(const [a,y,w] of [[1.1,22.8,.3],[2.45,22.8,.3],[1.55,25.85,.13],[2.05,25.85,.13]])hole(q,a,y,w,'#d9d6cc')
  })
  item(['South-west corner','Südwestecke'],['A rounded corner with a broad support of squared stone at its foot.','Eine abgerundete Ecke mit einer breiten Stütze aus Eckquadern am Fuß.'],()=>{
    const pts=Array.from({length:6},(_,i)=>{const a=(180+i*18)/57.29578,c=[-12.8,-7.5],r=2.6;return [c[0]+Math.sin(a)*r,c[1]-Math.cos(a)*r]}).reverse();pts[0]=W0;pts[5]=S0
    for(let i=1;i<6;i++){const f=F(pts[i-1],pts[i]);wall(f,EAVE,i===1||i===4?win(f,[[f.long/2,18.35,.55,1.35],[f.long/2,14.2,.55,1.3]]):[]);grey(f,EAVE)}
    const w=F(W1,W0);wall(w,EAVE,win(w,[[2.6,18.35],[2.6,14.2]]));grey(w,EAVE)
    const q=[[-15.3,-7.3],[-17.7,-5],[-15.9,-2.8],[-12.9,-4.9]];for(let i=0;i<3;i++){const f=F(q[i],q[i+1]),y=i===1?16.2:18.2,ys=[i===0?18.2:16.2,i===2?18.2:16.2];u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[0,low(f)],[f.long,low(f)],[f.long,ys[1]],[0,ys[0]]],[]));if(i===1)quoins(f,6,y-.1,[0,1],.45,.75);else quoins(f,6,16,[i?0:1],.45,.75)}
    slate([[P(q[1],16.25),P(q[2],16.25),P(q[3],18.3),P(q[0],18.3)]])
    // Roof over the corner and its white gable towards the court.
    const A=[-10.5,-12.6],B=[-10.5,-8.6],rim=pts.map(([x,z])=>{const d=Math.hypot(x+12.8,z+7.5);return [-12.8+(x+12.8)*(d+.35)/d,-7.5+(z+7.5)*(d+.35)/d]});rim[0]=[W0[0]-.35,W0[1]];rim[5]=F(S0,S1).at(0,.35);for(let i=1;i<6;i++)slate([[P(rim[i-1],EAVE-.1),P(rim[i],EAVE-.1),P(B,27.3)]])
    slate([[P([W1[0]-.35,W1[1]],EAVE-.1),P([W0[0]-.35,W0[1]],EAVE-.1),P(B,27.3),P(A,27.4)],[P([-6.7,-15.1],20.3),P(A,27.4),P(B,27.3)]])
    const e=F(A,W1),c=F([-6.6,-14.8],A);u({ink:WHITE,kind:PLASTER},()=>{front(k,e,[[0,19],[e.long,19],[e.long,EAVE],[0,27.35]],[]);front(k,c,[[0,17],[c.long,19],[c.long,27.35],[0,20.3]],[])})
    loose('#3b3f46',PLAIN,()=>{k.beam(P(A,27.45),P([W1[0]-.3,W1[1]],EAVE-.05),.3,.1);k.beam(P(A,27.45),P([-6.6,-15],20.4),.3,.1)})
  })
  // The great roof of slate in the south, one plane after the other.
  {
    const R=[21.9,-19.4],q=[10.24,-10.3],v=[4.6,-7.2],s=[-3,-8],B=[-10.5,-8.6],T=27.5,y=EAVE-.1,out=(a,b,d=.35)=>{const f=F(a,b);return [f.at(0,d),f.at(f.long,d)]}
    const [s0,s1]=out(S0,S1),[e0,e1]=out(E0,E1),[g0,g1]=out(E1,E2),[c1,c2]=out(C1,C2),[c3,c4]=out(C3,C4,.75)
    slate([[P(s0,y),P(s1,y),P(s,T-.1)],[P(s1,y),P(v,T-.05),P(s,T-.1)],[P(s0,y),P(s,T-.1),P(B,27.3)],[P(s1,y),P(e0,y),P(v,T-.05)],[P(e0,y),P(e1,y),P(R,T),P(q,T)],[P(e0,y),P(q,T),P(v,T-.05)],[P(e1,y),P(g0,y),P(R,T)],[P(g0,y),P(g1,y),P(R,T)],[P(c1,y),P(c2,y),P(q,T),P(R,T)],[P(c2,y),P(v,T-.05),P(q,T)],[P(c2,y),P(c3,20.15),P(v,T-.05)],[P(c3,20.15),P(s,T-.1),P(v,T-.05)],[P(c3,20.15),P(c4,20.15),P(B,27.3),P(s,T-.1)]])
    const H=new Map([[B,27.3],[s,T-.1],[v,T-.05],[q,T],[R,T]]);loose(DEEP,PLAIN,()=>[[B,s],[s,v],[v,q],[q,R]].forEach(([a,b])=>k.beam(P(a,H.get(a)),P(b,H.get(b)),.3,.1)))
    const f=F(C1,C2);m.sheds(f,EAVE,T,4.3,[[3.3,22],[10.3,22]],{w:1.1,h:1.05,ink:SLATES,wall:'#73777b'});chimney([-3.6,-9.6],24.5,27.5,.5,.5)
  }
  item(['East wing','Ostflügel'],['Younger than the show front beside it: its frames are of yellowish stone and its roof lies lower.','Jünger als die Schauseite daneben: Seine Gewände sind aus gelblichem Stein, und sein Dach liegt tiefer.'],()=>{
    const f=F(E2,E3),n=F(E3,A3),c=F(A3,C1),g=F(E2,C1),T=25.1,r0=n.at(4.2),r1=g.at(3.9,-.1)
    wall(f,EAVE,win(f,[[1.5,18.7,.45,.75],[4,18.35],[11.3,16.55,.75,1.2],[1.55,14.3,.82,1.25],[4.1,14.3],[11.4,12.55,.75,1.2],[2.35,10.55,.9,1.25],[4.1,10.55,.9,1.25]],WARM));grey(f,EAVE);pipe(f,12.7,EAVE-.3)
    wall(c,EAVE,[...win(c,[...one([2.6,5.9,9],18.85,1.25,.75),...one([2.6,5.9,9],14.55,1.25,.75),[2.6,10.9,.75,1],[8.9,10.9,.6,.95]],WARM),...door(c,5.95,10,1,2.3,{kind:'rect',ink:WARM})]);eaves(c,EAVE,{ink:WARM,h:.5})
    u({ink:WHITE,kind:PLASTER},()=>{front(k,n,[[0,17.4],[n.long,17.4],[n.long,EAVE],[4.2,T],[0,EAVE]],win(n,[[2.9,21.5,.55,.7],[5.5,21.5,.55,.7]],WARM));front(k,g,[[0,EAVE-.1],[g.long,EAVE-.1],[3.93,27.5]],win(g,[[3.93,25.6,.45,.55]]))});hole(n,4.2,24,.2,WARM);loose(WARM,PLAIN,()=>{for(const [a,b,y,t] of [[5.7,6.9,18.5,18.66],[5.7,6.9,19.74,19.9],[5.7,5.86,18.5,19.9],[6.74,6.9,18.5,19.9]])block(n,a,b,y,t,.04)})
    const o=f.part(0,f.long,.35),i=c.part(0,c.long,.35),y=EAVE-.1;slate([[P(o.at(0),y),P(o.at(o.long),y),P(r0,T),P(r1,T-.1)],[P(i.at(0),y),P(i.at(i.long),y),P(r1,T-.1),P(r0,T)]]);loose(DEEP,PLAIN,()=>{k.beam(P(r0,T+.03),P(r1,T-.05),.3,.14);for(const e of [0,n.long])k.beam(spot(n,e,.05,EAVE-.02),spot(n,4.2,.05,T+.04),.3,.1);for(const e of [0,g.long])k.beam(spot(g,e,.05,EAVE),spot(g,3.93,.05,27.55),.3,.1)})
  })
  item(['Annex','Anbau'],['A later house with a flat roof and a moulded cornice at the northern end of the east wing.','Ein späteres Haus mit flachem Dach und profiliertem Gesims am Nordende des Ostflügels.'],()=>{
    const e=F(E3,A1),n=F(A1,A2),w=F(A2,A3),y=17.35
    wall(e,y,win(e,[...[14.1,10.5].flatMap(s=>[[1.05,s,.82,1.8,2],...one([4.1,6.9,9.8],s,1.8,.88)]),[1,8.4,.7,.45]],WARM));wall(n,y,win(n,[[4,14.35,.75,1.8,2],[4,10.85,.75,1.7,2]],WARM));wall(w,y,[...win(w,[...one([1.25,3.8,6.2,9.5],14.3,1.85,.85),...one([1.25,3.8,6.2],10.8,1.75,.85)],WARM),...door(w,9.5,10,1,2.5,{kind:'rect',ink:WARM})])
    for(const f of [e,n,w]){eaves(f,y+.1,{ink:WARM,h:.5});band(f,y-.62,WARM,.1,.06)}
    const q=[E3,A1,A2,A3],c=[mid(E3,A3),mid(A1,A2)],r=c.map((a,i)=>mid(a,c[1-i],.25));slate([[P(q[0],y+.12),P(q[1],y+.12),P(r[1],18.1),P(r[0],18.1)],[P(q[1],y+.12),P(q[2],y+.12),P(r[1],18.1)],[P(q[2],y+.12),P(q[3],y+.12),P(r[0],18.1),P(r[1],18.1)],[P(q[3],y+.12),P(q[0],y+.12),P(r[0],18.1)]])
  })

  // Court fronts.
  item(['Court front of the main wing','Hofseite des Hauptflügels'],['Double windows in sandstone frames, and stones in turns long and short at the corner.','Doppelfenster in Sandsteingewänden und an der Ecke lange und kurze Quader im Wechsel.'],()=>{
    const f=F(C1,C2);wall(f,EAVE,win(f,[[1.2,18.35,.85,1.4],...two([4,7.1,10.1,13.1],18.35,1.4,.8),...two([2.45,6.85,10.1,13.1],14.45,1.4,.85),...one([1.75,4.3,6.95,11.6],10.45,1.45)]))
    grey(f,EAVE);quoins(f,10,EAVE-.35,[0],.36,.62);pipe(f,8.6,EAVE-.3);lamp(f,.9,12.9)
  })
  item(['Boarded passage','Verbretterter Gang'],['The passage behind dark boards was once an open arbour. The half column below it stood free.','Der Gang hinter dunklen Brettern war einst eine offene Laube. Die Halbsäule darunter stand frei.'],()=>{
    const f=F(C3,C4),h=F(C2,C3),y=10;u({ink:WHITE,kind:PLASTER},()=>front(k,h,[[0,9],[h.long,9],[h.long,20.3],[0,EAVE]],[]));wall(f,17.3,[...win(f,[[3.45,14.5,.75,1.4],[6.3,14.5,.75,1.4]]),...door(f,2.6,y-.1,.95,2.25)])
    u({ink:BOARDS,kind:WOOD},()=>{const g=f.part(-.4,f.long-.05,.4);front(k,g,[[0,17.1],[g.long,17.1],[g.long,20.3],[0,20.3]],[3.1,6.05].map(c=>[g.at(c+.4),18.65,'rect',.65,1.05,.12,'pane']));for(const e of [0,g.long])k.quad(...[[e,0,17.1],[e,-.5,17.1],[e,-.5,20.3],[e,0,20.3]].map(([a,o,b])=>spot(g,a,o,b)));k.quad(spot(g,0,-.5,17.1),spot(g,g.long,-.5,17.1),spot(g,g.long,0,17.1),spot(g,0,0,17.1))})
    loose('#2b1d1a',PLAIN,()=>{for(let c=-.3;c<f.long-.1;c+=.28)if(![3.1,6.05].some(q=>Math.abs(q-c)<.4))block(f,c-.015,c+.015,17.1,20.1,.42,.38)})
    loose(STONE,PLAIN,()=>{const [x,z]=f.at(4.75,.12);block(f,4.35,5.15,y-.3,y+.35,.5);block(f,4.42,5.08,y+.35,13.1,.42);block(f,4.33,5.17,13.1,13.35,.52);k.column(x,z,.27,13.35,16.9,{n:12});block(f,4.4,5.1,16.85,17.1,.45)})
    pipe(f,f.long-.15,20);lamp(f,3.7,12.9)
  })
  item(['Stair tower “Slender Margaret”','Treppenturm „Schlanke Margarethe“'],['Eight sides, a stair inside and a curved hood of slate. The stairs were first of wood and turned to the right; after 1833 stone ones that turn left took their place.','Acht Seiten, innen eine Treppe und darüber eine geschweifte Haube aus Schiefer. Die Stufen waren erst aus Holz und drehten sich nach rechts; nach 1833 kamen steinerne, die sich nach links drehen.'],()=>{
    const [X,Z]=STAIR,pt=(b,r)=>[X+Math.sin(b/57.29578)*r,Z-Math.cos(b/57.29578)*r],face=(i,r)=>F(pt(30+45*i,r),pt(-15+45*i,r))
    for(let i=0;i<8;i++){
      const a=face(i,2.84),b=face(i,2.7),lit=i===0,c=a.long/2
      wall(a,22,lit?win(a,[[c,20.1,.85,1.25],[c,16.95,.85,1.25],[c,13.75,.85,1.2]]):[],{y0:9});wall(b,30,lit?win(b,[[c,25.25,.5,.65],[c,22.75,.5,.65]]):[],{y0:21.9})
      quoins(a,9.9,22,[0,1],.22,.42);quoins(b,22.4,28.5,[0,1],.22,.42);quoins(b,28.85,29.6,[0,1],.22,.42);band(a,21.95,STONE,.24,.12,-.04,a.long+.04);band(b,28.5,STONE,.28,.12,-.04,b.long+.04);band(b,29.55,'#a39e8a',.2,.14,-.06,b.long+.06);band(b,29.75,'#a39e8a',.2,.3,-.12,b.long+.12)
    }
    // Porch with the door, and the lean-to between tower and wing.
    const q=face(0,2.84),l=q.at(-.1,1.3),r=q.at(2.25,1.3),c=F(C1,C2),b=c.at(12.9,0),n=F(l,r),e=F(b,l),y=12.3;wall(n,y,door(n,1.3,ground(...n.at(1.3,.3))-.02,1.25,2.05,{kind:'rect',t:.2}));wall(e,y,win(e,[[e.long*.55,10.85,.7,.85]]));wall(F(r,q.at(2.25,0)),y)
    const w=F(l,r).part(-.2,n.long+.2,.25),v=e.part(-.1,e.long,.25),h=q.at(-.25,0);slate([[P(v.at(0),y-.05),P(w.at(0),y-.05),P(h,14.6)],[P(w.at(0),y-.05),P(w.at(w.long),y-.05),P(q.at(2.1,0),13.5),P(h,13.5)],[P(w.at(w.long),y-.05),P(q.at(2.45,0),y-.05),P(q.at(2.1,0),13.5)],[P(v.at(0),y-.05),P(h,14.6),P(c.at(14.5,0),14.6)]])
    const hood=[[3.25,29.9],[2.98,30.4],[2.84,31.1],[2.8,32.1],[2.6,33.2],[2.2,34.2],[1.62,35.1],[1,35.95],[.58,36.8],[.3,37.7],[.12,38.6]]
    slate(hood.slice(1).flatMap(([r,y],j)=>Array.from({length:8},(_,i)=>[P(pt(30+45*i,hood[j][0]),hood[j][1]),P(pt(-15+45*i,hood[j][0]),hood[j][1]),P(pt(-15+45*i,r),y),P(pt(30+45*i,r),y)])))
    loose(DEEP,PLAIN,()=>{for(let i=0;i<8;i++)for(let j=1;j<hood.length;j++)k.beam(P(pt(30+45*i,hood[j-1][0]),hood[j-1][1]+.02),P(pt(30+45*i,hood[j][0]),hood[j][1]+.02),.14,.07)})
    u({ink:'#d2a53a',kind:IRON},()=>{k.cone(X,Z,.08,.3,38.6,38.9,12);k.cone(X,Z,.3,.3,38.9,39.1,12);k.cone(X,Z,.3,.05,39.1,39.4,12);k.cone(X,Z,.05,.03,39.4,41.8,6);k.plate(frame(X,Z,70),[[-.9,40.5],[.15,40.35],[.85,40.6],[.95,41],[.3,41],[.1,41.35],[-.2,41],[-.95,41.1]],[],.05)})
  })
  item(['West wing, court side','Westflügel, Hofseite'],['Today the museum with motorcycles of DKW and MZ from Zschopau. The wing was rebuilt in 1725, burned in 1754 and got its broken roof afterwards.','Heute das Museum mit Motorrädern von DKW und MZ aus Zschopau. Der Flügel wurde 1725 umgebaut, brannte 1754 und erhielt danach sein geknicktes Dach.'],()=>{
    const f=F(C4,D1),g=F(D1,D2),y=17.25,foot=c=>ground(...f.at(c,.4))-.02,leaf=(c,w,h,s)=>loose('#211f1e',WOOD,()=>{const b=foot(c),q=c+s*(w/2+.05);k.solid([f.at(q-.05,.02),f.at(q+.05,.02),f.at(q+.05+s*.35,w/2),f.at(q-.05+s*.35,w/2)],b+.06,b+h-.25)})
    const gate=(c,w,h)=>{const b=foot(c);loose(STONE,PLAIN,()=>{const r=w/2,d=w*.2,R=(r*r+d*d)/2/d,a=Math.asin(r/R)*57.29578;arch(f,c,b+h-R,b+h-R,R,.16,.05,10,90-a,90+a);block(f,c-r-.16,c-r,b,b+h-d,.05);block(f,c+r,c+r+.16,b,b+h-d,.05)});loose('#3b4046',PLAIN,()=>{for(const q of [-w/4,0,w/4])block(f,c+q-.04,c+q+.04,b,b+h-.1,-.2,-.24);block(f,c-w/2,c+w/2,b+2,b+2.08,-.2,-.24)});loose('#8a8577',PLAIN,()=>block(f,c-w/2-.05,c+w/2+.05,b-.3,b+.06,.12,-.4));return [f.at(c),b+.02,'segment',w,h,.3,'pane']}
    wall(f,y,[...win(f,[...one([5.35,8.4,11.3,14.4],14.75,1.35),...two([17.43,21.05,24.2,27.55],14.75,1.35,.8),[30.7,14.75],[8.35,11.7,.65,.85],[27.65,11.8,.7,1.1]]),...door(f,3.45,foot(3.45),.95,2.15,{t:.28}),...door(f,5.6,foot(5.6),1.25,2.9,{t:.28}),...door(f,11.8,foot(11.8),1.15,2.5,{t:.25}),gate(14.15,2.3,2.7),gate(17.05,2.3,2.7),...door(f,21.5,foot(21.5),1,2.4,{kind:'rect'}),gate(24.1,1.9,2.55),[f.at(30.7),12,'round',1.15,1,.3,'pane']])
    loose(STONE,PLAIN,()=>{arch(f,30.7,12,12.42,.575,.24,.06,10);block(f,29.8,31.6,11.84,12,.1)});for(const [c,w,h,q] of [[11.8,1.15,2.5,1],[14.15,2.3,2.7,1],[17.05,2.3,2.7,1],[24.1,1.9,2.55,1],[24.1,1.9,2.55,-1]])leaf(c,w,h,q)
    wall(g,y,[...win(g,[[1.5,14.6,.95,1.5],[5.1,15.2,.85,.75],[5.1,11.6,.7,.9],[7.1,12.2,.95,.85]]),...door(g,1.55,10.6,1.1,2.3,{t:.42})])
    loose('#25272a',IRON,()=>{for(let c=1.1;c<2;c+=.19)block(g,c-.02,c+.02,14.6,16.1,.05,.01);for(let b=14.8;b<16.1;b+=.24)block(g,1.02,1.98,b-.02,b+.02,.05,.01)})
    for(const e of [f,g])grey(e,y,{h:.35});for(const c of [1.4,14.95,30])pipe(f,c,y-.3);pipe(g,6.1,y-.3);lamp(f,9.5,12.7);lamp(f,26.1,13.1);lamp(g,9.6,13.1)
    for(const c of [6.4,10.3,13.3,24,27.2,30.3])dormer(f,c,18.95,.7,.95,{ink:'#585c62',out:-.35});dormer(f,17.5,18.95,.75,.35,{ink:'#585c62',out:-.3});dormer(f,20.5,18.95,.7,1,{ink:'#4a4f57',out:.05,cap:.5});for(const c of [1,4.6])dormer(g,c,18.95,.8,.7,{ink:'#585c62',out:-.35})
  })
  item(['West front','Westseite'],['The side above the herb garden, with leaning supports and small windows. A prison was in this wing from 1855.','Die Seite über dem Kräutergarten, mit schrägen Stützen und kleinen Fenstern. In diesem Flügel lag ab 1855 ein Gefängnis.'],()=>{
    const f=F(W2,W1),g=F(W3,W2),y=17.25
    wall(f,y,[...win(f,[...one([2.3,6.5,11.2,14,16.6,20.4],15.05,1.2,.72),...two([24.2,28.5,33.7],15.05,1.2,.78),[2.5,12.8,.5,1],[16.1,13.05,.7,.85],[33,12.2,.7,.85]]),[f.at(9),13,'rect',.16,.55,.3,'dark']])
    wall(g,y,win(g,[[2.6,15.15,.8,.6],[6,15.05,.9,1.25],[2.6,12.75,.8,1.15]]));for(const e of [f,g])grey(e,y,{h:.35});for(const c of [.3,9.2,21.9])pipe(f,c,y-.3)
    // Supports that lean on the wall.
    u({ink:WHITE,kind:PLASTER},()=>{block(f,4.3,5.7,low(f),13.6,.05,-.1,2);block(f,30.9,32.1,low(f),12,.35,-.1,1.3);block(f,17.6,21.4,low(f),13,1.35)});slate([[spot(f,17.4,1.5,12.95),spot(f,21.6,1.5,12.95),spot(f,21.6,0,13.5),spot(f,17.4,0,13.5)]])
    for(const c of [1.7,7.7,13.3])dormer(f,c,19,.78,.9,{out:-.4});for(const c of [17,20.6,23.9])dormer(f,c,18.55,.55,1.35,{out:-.2,cap:.5});for(const c of [28.2,32.7])dormer(f,c,18.55,.66,1.35,{out:-.2,cap:.5,n:2});for(const c of [1.5,5.8])dormer(g,c,19,.78,.9,{out:-.4})
    const q=F(D2,W3),r=4.7;u({ink:WHITE,kind:PLASTER},()=>front(k,q,[[0,low(q)],[q.long,low(q)],[q.long,y],[q.long-1.05,20.7],[r,23.9],[1.05,20.7],[0,y]],[]))
  })
  {
    // The broken roof of the west wing in two slopes.
    const y=17.15,b=20.75,O=[[-15.85,-12.6],[-16.55,-49.1],[-13.65,-56.75]],Q=[[-14.55,-12.6],[-15.2,-49.3],[-12.35,-57]],R=[[-11.1,-12.7],[-11.3,-50.6],[-8.85,-57.75]],c=[[-7.75,-14.6],[-8.4,-48.2],[-5.25,-58.5]],o=[[-6.3,-15],[-7.05,-48],[-3.85,-58.7]],t=[24.15,24.15,23.9]
    for(const i of [0,1]){const j=i+1;slate([[P(O[i],y),P(O[j],y),P(Q[j],b),P(Q[i],b)],[P(Q[i],b),P(Q[j],b),P(R[j],t[j]),P(R[i],t[i])],[P(o[i],y),P(o[j],y),P(c[j],b),P(c[i],b)],[P(c[i],b),P(c[j],b),P(R[j],t[j]),P(R[i],t[i])]])
      loose('#5d5148',PLAIN,()=>{k.beam(P(Q[i],b),P(Q[j],b),.26,.12);k.beam(P(c[i],b),P(c[j],b),.26,.12)});loose(DEEP,PLAIN,()=>k.beam(P(R[i],t[i]+.02),P(R[j],t[j]+.02),.3,.12))}
    chimney([-10.3,-43.4],23,25.1,.35,.7);chimney([-10.4,-50],22.8,24.7,.4,.5)
    const f=F(C4,D1);for(const a of [26.4,33]){const d=-2.4,e=[21.9,24.15,2.3];S.brow(f.part(0,f.long,-1.1),a,21.75,[20.75,24.15,3.5],1.3,.55,SLATES)}
  }
  item(['Northern house','Nordhaus'],['A lower house at the end of the west wing, next to the walled yard of the former prison.','Ein niedrigeres Haus am Ende des Westflügels, neben dem ummauerten Hof des früheren Gefängnisses.'],()=>{
    const w=F(N1,[-12.9,-57]),n=F(N2,N1),e=F([-4.3,-58.6],N2),y=17.7
    wall(w,y,win(w,[...one([3.2,6.4],16.3,1.15,.7),...one([3.2,6.4],13.4,1.15,.7)]));wall(e,y,win(e,[[2.5,15.9,.7,.95],[2.5,12.1,.7,.9],[6.4,15.9,.7,.95]]));u({ink:WHITE,kind:PLASTER},()=>front(k,n,[[0,low(n)],[n.long,low(n)],[n.long,y],[n.long/2,21.4],[0,y]],win(n,[[5.9,18.3,.45,.5]])));grey(w,y);grey(e,y)
    const a=n.at(n.long/2,.15),b=[-8.5,-57.5],W=w.part(0,w.long,.3),E=e.part(0,e.long,.3);slate([[P(W.at(0),y-.1),P(W.at(W.long),y-.1),P(b,21.45),P(a,21.45)],[P(E.at(0),y-.1),P(E.at(E.long),y-.1),P(a,21.45),P(b,21.45)]]);loose(DEEP,PLAIN,()=>k.beam(P(a,21.47),P(b,21.47),.3,.12));chimney([-11.3,-62.5],18,21.3,.16,.16,'#c9ccce')
    u({ink:WHITE,kind:PLASTER},()=>{for(const [A,B] of [[[-14.6,-67],[-15.4,-73]],[[-15.4,-73],[-16.3,-78]],[[-16.3,-78],[-18,-84]],[[-5.2,-69.3],[-8.6,-80.5]]]){const f=F(A,B);k.solid([f.at(0,.22),f.at(f.long,.22),f.at(f.long,-.22),f.at(0,-.22)],Math.min(ground(...A),ground(...B),6.5)-.5,14.8)}});loose(SLATES,SLATE,()=>{for(const [A,B] of [[[-14.6,-67],[-15.4,-73]],[[-15.4,-73],[-16.3,-78]],[[-16.3,-78],[-18,-84]],[[-5.2,-69.3],[-8.6,-80.5]]])k.beam(P(A,14.85),P(B,14.85),.65,.12)})
  })

  item(['Keep “Fat Henry”','Bergfried „Dicker Heinrich“'],['The oldest part, a round tower more than 30 metres high. The battlements and the pointed cone were added in 1975 and 1976 and are largely free invention.','Der älteste Teil, ein Rundturm von mehr als 30 Metern Höhe. Zinnen und Spitzkegel kamen 1975 und 1976 dazu und sind weitgehend frei erfunden.'],()=>{
    const [X,Z]=KEEP,n=40,CLAY='#a59b86',pt=(b,r)=>[X+Math.sin(b/57.29578)*r,Z-Math.cos(b/57.29578)*r],R=5.5,at=b=>F(pt(b+4.5,R),pt(b-4.5,R))
    for(let i=0;i<n;i++){const b=i*9,f=at(b),c=f.long/2,ops=[];if(i%5===2)ops.push([f.at(c),39,'rect',.5,.8,.5,'dark']);if([4,17,29].includes(i))ops.push([f.at(c),[24,30,19][[4,17,29].indexOf(i)],'rect',.16,.6,.5,'dark']);if(i===1)ops.push(...door(f,c,10.7,.72,2,{kind:'round',ink:'#a38f70',t:.06}));wall(f,41.1,ops,{ink:CLAY,kind:PLAIN,y0:9.5})}
    // Lifts of the rendering, and rubble that shows where it has gone.
    loose('#908571',PLAIN,()=>{for(let y=13.2,i=0;y<38.5;y+=1.9+(i*7%5)*.17,i++)for(let j=0;j<n;j++)k.quad(...[[j*9+4.5,y],[j*9-4.5,y],[j*9-4.5,y+.07],[j*9+4.5,y+.07]].map(([b,h])=>P(pt(b,R+.012),h)))})
    for(let y=17,i=0;y<36.5;i++){const t=.16+(i*7%5)*.035;for(let b=262+(i*13%9)*.5,j=0;b<322;j++){const w=2.2+(i*5+j*7+i*j*3)%8*.42,e=(b+w/2-292)/30,v=(y-27)/10,wave=Math.sin(y*1.1)*.25+Math.sin(b*.21+y*.5)*.3+Math.sin(b*.9+i*2.1)*.07;if(e*e*.9+v*v*.55+wave<.62&&!(y>23&&y<26&&b<290)){const d=.02*((i+j)%3),h=(i*3+j*5)%4*.018;loose(['#8c8270','#9c927f','#807767','#a89e8b'][(i*3+j*5+i*j)%4],PLAIN,()=>S.up([P(pt(b+w-.25,R+.03+d),y),P(pt(b+.1,R+.03+d),y+h),P(pt(b+.2,R+.03+d),y+t-h),P(pt(b+w-.2,R+.03+d),y+t-.02)]))}b+=w}y+=t+.03}
    u({ink:CLAY,kind:PLAIN},()=>{for(let i=0;i<8;i++){const a=i*45+12,ring=[...[0,1,2,3].map(j=>pt(a+24-j*8,R)),...[3,2,1,0].map(j=>pt(a+24-j*8,R-.75))];k.solid(ring,41,43)}});loose('#8d8471',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*45+12;for(let j=0;j<3;j++)k.quad(...[[a+24-j*8,R+.08],[a+16-j*8,R+.08],[a+16-j*8,R-.83],[a+24-j*8,R-.83]].map(([b,r])=>P(pt(b,r),43.05)))}})
    u({ink:'#8b8577',kind:PLAIN},()=>{k.lid(Array.from({length:n},(_,i)=>pt(-i*9,R-.1)),40.9)})
    const C=4,T=53.3;slate([]);u({ink:'#a4abae',kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<20;i++)S.up([P(pt(i*18,C),41),P(pt(i*18+18,C),41),P([X,Z],T)])});loose('#7d8588',PLAIN,()=>{for(let i=0;i<20;i++)k.beam(P(pt(i*18,C),41.02),P([X,Z],T),.07,.06);for(let y=42.3;y<52;y+=1.3)for(let i=0;i<20;i++){const r=C*(T-y)/(T-41)+.012;k.beam(P(pt(i*18,r),y),P(pt(i*18+18,r),y),.05,.03)}})
    loose('#3f4143',IRON,()=>{k.cone(X,Z,.09,.09,T-.2,T+.45,7);k.cone(X,Z,.1,.48,T+.4,T+.6,12);k.cone(X,Z,.48,.05,T+.6,T+.78,12)})
    loose('#b7a688',PAVING,()=>{for(let i=0;i<30;i++)for(let j=0;j<4;j++){const q=[[i*12,5.4+j*1.25],[i*12,6.65+j*1.25],[i*12+12,6.65+j*1.25],[i*12+12,5.4+j*1.25]].map(([b,r])=>{const c=pt(b,r);return [c[0],ground(...c)+.06,c[1]]});S.up([q[0],q[1],q[2]]);S.up([q[0],q[2],q[3]])}})
  })

  // Walls, gates and the garden.
  const along=(pts,h,w,ink,kind,cope,base)=>{for(let i=1;i<pts.length;i++){const f=F(pts[i-1],pts[i]),n=Math.max(1,Math.ceil(f.long/3));for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,q=[f.at(a,w/2),f.at(b,w/2),f.at(b,-w/2),f.at(a,-w/2)],g=q.map(c=>ground(...c)),t=typeof h==='function'?h(f.at((a+b)/2)):base===undefined?Math.max(...g)+h:base+h;u({ink,kind},()=>k.solid(q,Math.min(...g)-.8,t));if(cope)loose(cope,PLAIN,()=>k.beam(P(f.at(a-.05),t+.05),P(f.at(b+.05),t+.05),w+.16,.12))}}}
  item(['Gate','Tor'],['The old way in from the town: a wall with one large and one small arch and a niche.','Der alte Zugang von der Stadt: eine Mauer mit einem großen und einem kleinen Bogen und einer Nische.'],()=>{
    const f=F([42.3,-75.6],[32.6,-79.4]),y=ground(...f.at(5,.3)),holes=[[f.at(1.7),y+.03,'round',1.4,2.6,.5,'open'],[f.at(5.5),y+.03,'round',3.4,4,.5,'open'],[f.at(8.9),y+.5,'round',1,1.3,.3,'dark']],g=F(f.at(f.long,-.55),f.at(0,-.55))
    const ring=[[0,y-1],[f.long,y-1],[f.long,y+4.6],[0,y+4.6]];u({ink:'#d6cfbf',kind:PLASTER},()=>{front(k,f,ring,holes);front(k,g,ring,holes.slice(0,2));for(const [a,b] of [[1,2.4],[3.8,7.2]])k.solid([f.at(a,.1),f.at(b,.1),f.at(b,-.65),f.at(a,-.65)],y-.6,y+.06);for(const e of [0,f.long])k.solid([f.at(e-.05,0),f.at(e+.05,0),f.at(e+.05,-.55),f.at(e-.05,-.55)],y-1,y+4.6)})
    u({ink:'#b5573c',kind:3},()=>{for(const s of [1,-1])S.up([spot(f,-.2,s>0?.25:-.8,y+4.6),spot(f,f.long+.2,s>0?.25:-.8,y+4.6),spot(f,f.long+.2,-.275,y+5.1),spot(f,-.2,-.275,y+5.1)])})
  })
  along([[-3.2,-69.8],[17.4,-70]],1.9,.35,'#d9d2c4',PLASTER,'#a8553d');along([[21.6,-69.1],[27.6,-68.1]],1.9,.35,'#d9d2c4',PLASTER,'#a8553d')
  loose('#2c2624',WOOD,()=>{for(const [a,b] of [[[17.5,-70],[16.3,-68.1]],[[21.5,-69.1],[22.6,-67.1]],[[-4.9,-69.5],[-3.3,-69.8]]]){const f=F(a,b),y=ground(...f.at(f.long/2));k.solid([f.at(0,.05),f.at(f.long,.05),f.at(f.long,-.05),f.at(0,-.05)],y+.05,y+2)}})
  item(['Baroque garden','Barockgarten'],['A small garden on two terraces below the court, laid out again with the restoration finished in 2009: beds edged with box around three circles, benches and a basin.','Ein kleiner Garten auf zwei Terrassen unter dem Hof, mit der 2009 beendeten Sanierung neu angelegt: Beete mit Buchseinfassung um drei Kreise, Bänke und ein Becken.'],()=>{
    along([[33.3,-65],[26.9,-45.2]],.55,.45,RUBBLES,RUBBLE,'#a7a195');along([[45.8,-63],[42.3,-42.2]],()=>9.1,.45,RUBBLES,RUBBLE,'#a7a195')
    const fence=F([34.6,-42.4],[39.7,-62.5]);along([[34.6,-42.4],[39.7,-62.5]],()=>10.08,.3,RUBBLES,RUBBLE);loose('#37302b',WOOD,()=>{for(let c=0;c<fence.long;c+=.34){const [x,z]=fence.at(c),y=10;k.solid([[x-.03,z+.03],[x+.03,z+.03],[x+.03,z-.03],[x-.03,z-.03]],y,y+1)}for(let c=0;c<fence.long-1;c+=1.5)for(const h of [.3,.85])k.beam(P(fence.at(c),10+h),P(fence.at(c+1.5),10+h),.05,.07)})
    const B=F([41.4,-50.6],[44.1,-61.2]),y=Math.max(ground(...B.at(1)),ground(...B.at(9)),ground(...B.at(5,-2)))+.03,at=(c,o)=>B.at(c,o)
    for(let i=0;i<3;i++){const c=1.9+i*3.6;loose('#4c6b34',LEAVES,()=>{for(const [a,b] of [[-.82,-.82],[.82,-.82],[.82,.82],[-.82,.82]]){const r=.68,q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([p,o])=>[c+a+p,b+o]).filter(([p,o])=>Math.hypot(p-c,o)>.55),z=Math.atan2(b,a),arcs=[-.5,0,.5].map(t=>[c+Math.cos(z+t)*.72,Math.sin(z+t)*.72]);for(const [p0,p1] of [[[-r,-r],[r,-r]],[[r,-r],[r,r]],[[r,r],[-r,r]],[[-r,r],[-r,-r]]]){const s=[c+a+p0[0],b+p0[1]],e=[c+a+p1[0],b+p1[1]],cut=w=>Math.hypot(w[0]-c,w[1])<.6;if(cut(s)||cut(e))continue;k.beam(P(at(...s),y+.2),P(at(...e),y+.2),.24,.42)}k.beam(P(at(...arcs[0]),y+.2),P(at(...arcs[2]),y+.2),.24,.42)}
        for(let j=0;j<10;j++){const a=j*.628,b=a+.628;k.beam(P(at(c+Math.cos(a)*.46,Math.sin(a)*.46),y+.2),P(at(c+Math.cos(b)*.46,Math.sin(b)*.46),y+.2),.18,.42)}})
      for(let j=0;j<44;j++){const a=-1.35+(j*37%100)/100*2.7,b=-1.35+(j*61%100)/100*2.7;if(Math.hypot(a,b)<.85||Math.abs(a)<.25||Math.abs(b)<.25)continue;const [x,z]=at(c+a,b);loose(j%3?'#d9713c':'#e39a4a',LEAVES,()=>k.cone(x,z,.16,.05,y+.05,y+.3,5))}}
    const [x,z]=[33.6,-53.6],h=ground(x,z);loose('#a69f93',PLAIN,()=>{k.cone(x,z,1.05,1.2,h-.2,h+.5,14);k.cone(x,z,1.2,1,h+.5,h+.55,14)});loose('#39494c',16,()=>k.lid(arc(x,z,1,0,360,14),h+.56))
  })
  const bench=(x,z,turn,l=2.2,table)=>{const a=turn/57.29578,f=F([x-Math.cos(a)*l/2,z-Math.sin(a)*l/2],[x+Math.cos(a)*l/2,z+Math.sin(a)*l/2]),y=ground(x,z);loose('#4a3129',WOOD,()=>{const slab=(o,w,h)=>k.beam(P(f.at(0,o),y+h),P(f.at(l,o),y+h),w,.07);if(table)slab(0,.7,.74);for(const o of table?[-.75,.75]:[0])slab(o,.3,.45);for(const c of [.25,l-.25])for(const [o,h] of table?[[0,.7],[-.75,.42],[.75,.42]]:[[0,.42]]){const q=f.at(c,o);k.cone(...q,.05,.05,y,y+h,5)}})}
  for(const q of [[14.8,-20.8],[11.9,-18.6],[9.1,-16.4]])bench(...q,-38,2.2,true);for(const q of [[30.6,-47.4],[32,-51.1],[35.2,-58.4]])bench(...q,20,2.4,true);bench(-6.3,-41.5,91,1.8)
  for(const [x,z] of [[6.3,-16.4],[1.1,-15.2],[-.2,-14.9],[21.2,-31.6]]){const y=ground(x,z);loose('#8c6a45',WOOD,()=>k.cone(x,z,.32,.38,y,y+.55,10));loose('#3f5a2e',LEAVES,()=>k.cone(x,z,.36,.03,y+.5,y+1.5,8))}
  // The path along the southern front with its railing above the rock, and the bushes under it.
  for(const [x,z,h] of [[-14,4,2.4],[-7,5.5,1.8],[-2,6,2.6],[5,6.5,2],[12,3,2.8],[17,-1,4.5],[22,-5,5.5],[28,-9,4],[33,-13,2.2],[-21,-4,3],[-22,-14,2.2],[-21,-26,2]])p.tree(x,z,{kind:h<3?'bush':undefined,h,ink:'#5f7a42'})
  along(EDGE,()=>5.05,.5,RUBBLES,RUBBLE,'#8f887a');loose('#3a3d40',IRON,()=>{for(let i=1;i<EDGE.length;i++){const f=F(EDGE[i-1],EDGE[i]),n=Math.ceil(f.long/1.6);for(let j=0;j<n;j++){const a=f.at(f.long*j/n),b=f.at(f.long*(j+1)/n),Y=()=>5.15;k.cone(...a,.035,.035,Y(a)-.2,Y(a)+1,5);for(const h of [.35,.65,1])k.beam(P(a,Y(a)+h),P(b,Y(b)+h),.05,.05)}}})
}
const HOUSE=['#e9e4d8',PLASTER]
export const castle=surveyed({
  id:'wildeck',name:['Wildeck Castle','Schloss Wildeck'],place:['Germany','Deutschland'],spot:[13.0686,50.7456],zero:335.3,survey:255,office:'sn',more,
  level:[[PATH,4.85],[HIGH,10.05],[LOW,8.3]],
  look:{loose:true,wall:HOUSE,roof:['#4e535b',SLATE],windows:{wide:1,high:1.5,every:3.4,story:3},trim:STONE,
    openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0],n=q.length,x=q.reduce((s,o)=>s+o[0]/n,0),z=q.reduce((s,o)=>s+o[1]/n,0);if(x>-19&&x<36&&z>-69&&z<1)b.skip=true}return []}},
  woods:[250,.12],
  home:[[6,17,-26],150,17,118],mini:{view:[[6,17,-28],152,24,118],foot:-3},table:[6,-30,62,152],
  about:['Outline, roofs and ground come from the official 3D survey of Saxony. Every front is drawn by hand after photographs: their cameras were solved with the survey, so that each wall could be turned upright and its windows read in metres, most of them to about 20 centimetres. Some windows low in the court, hidden by people or open gates, the small houses on the slates and the rubble that shows on the keep are placed by eye. The sundial on the keep, the signs of the museum and the flowers of each season are left out. Houses of the town are measured, but their windows are added by rule. The rooms are not shown.','Umriss, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von Sachsen. Jede Front ist von Hand nach Fotos gezeichnet: Ihre Kameras wurden mit der Vermessung berechnet, sodass sich jede Wand aufrichten und ihre Fenster in Metern ablesen ließen, die meisten auf etwa 20 Zentimeter. Einige Fenster unten im Hof, die Menschen oder offene Tore verdecken, die Gauben auf dem Schiefer und das sichtbare Bruchsteinwerk am Bergfried sind nach Augenmaß gesetzt. Die Sonnenuhr am Bergfried, die Schilder des Museums und die wechselnde Bepflanzung fehlen. Die Häuser der Stadt sind vermessen, ihre Fenster aber nach Regel ergänzt. Die Räume sind nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The castle with its two towers, the court and the small garden.','Das Schloss mit seinen beiden Türmen, dem Hof und dem kleinen Garten.']]],
  sights:[[['White gables above the river','Weiße Giebel über dem Fluss'],[9,13,-12],146,8,66],[['“Fat Henry” and the court','„Dicker Heinrich“ und der Hof'],[6,20,-42],35,24,86],[['“Slender Margaret”','„Schlanke Margarethe“'],[2,20,-15],8,6,36],[['Former arbour and museum','Einstige Laube und Museum'],[-5,14,-20],38,8,30],[['West front','Westseite'],[-12,13,-34],282,14,74],[['Rounded corner','Abgerundete Ecke'],[-8,14,-7],214,10,46],[['Baroque garden','Barockgarten'],[38,9,-54],122,32,32],[['Old gate','Altes Tor'],[37,12,-77],24,10,26],[['From above','Von oben'],[6,10,-34],176,58,150]],
  story:[['A castle was built here between about 1125 and 1180, above a crossing of the river Zschopau. It is first named in a document in 1299. Of the oldest part the round keep still stands, more than 30 metres high.','Zwischen etwa 1125 und 1180 entstand hier eine Burg über einem Übergang der Zschopau. 1299 wird sie erstmals in einer Urkunde genannt. Vom ältesten Teil steht noch der runde Bergfried, mehr als 30 Meter hoch.'],['Duke Moritz of Saxony had the castle turned into a hunting lodge between 1545 and 1547. In 1549 King Ferdinand I was his guest for great hunts, with more than 500 horses in the train, and 23 bears were killed near Zschopau. Bears were kept in a garden of the castle until 1757.','Herzog Moritz von Sachsen ließ die Burg von 1545 bis 1547 zum Jagdschloss umbauen. 1549 war König Ferdinand I. sein Gast bei großen Jagden, mit mehr als 500 Pferden im Gefolge, und bei Zschopau wurden 23 Bären erlegt. Noch bis 1757 hielt man im Bärengarten des Schlosses Bären.'],['The west wing was rebuilt in 1725, burned in 1754 and got the broken roof it has now. Offices for the forests and the hunt worked in the castle until 1911, and a prison was set up in the west wing in 1855.','Der Westflügel wurde 1725 umgebaut, brannte 1754 und erhielt danach sein heutiges geknicktes Dach. Forst- und Jagdbehörden arbeiteten bis 1911 im Schloss, und 1855 wurde im Westflügel ein Gefängnis eingerichtet.'],['In the 1990s the town took the castle over and restored it until 2009. A museum shows motorcycles of DKW and MZ, which were built in Zschopau.','In den 1990er Jahren übernahm die Stadt das Schloss und sanierte es bis 2009. Ein Museum zeigt Motorräder von DKW und MZ, die in Zschopau gebaut wurden.']],
  sources:[['Schloss Wildeck: history of construction','https://www.schloss-wildeck.de/en/node/116'],['Schloss Wildeck: hunting lodge and hunts','https://www.schloss-wildeck.de/en/node/114'],['Town of Zschopau: timetable','https://www.zschopau.de/en/stadtgeschichte/timetable'],['GeoSN: 3D city model, terrain and surface model of Saxony','https://www.landesvermessung.sachsen.de/']]
})
