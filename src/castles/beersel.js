import {BRICK,EARTH,IRON,LEAVES,PAVING,PLAIN,SLATE,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/beersel.js'

// Beersel south of Brussels. Outlines from OpenStreetMap in metres around 4.29994 E, 50.76558 N.
// Heights and openings from four photographs, solved together with the plan. Level 0 is the water of the pond.
const EDGE=434
const POND=[[-20,73],[0,58],[37,30],[42,25],[45,20],[48,12],[49,4],[48,-1],[43,-17],[36,-32],[31,-39],[10,-52],[8,-53],[6,-52],[5,-51],[-4,-51],[-12,-49],[-24,-47],[-57,-38],[-60,-36],[-67,-29],[-70,-23],[-75,-6],[-75,0],[-70,14],[-69,16],[-67,17],[-65,16],[-62,15],[-61,16],[-60,17],[-59,19],[-62,24],[-62,26],[-53,41],[-37,62],[-29,70],[-24,73],[-22,73]]
// Outer line of the curtain walls, against the clock: north to west, west to south, south to north round the east.
const NW=[[-2.2,-24.9],[-6.8,-23.7],[-10.4,-22],[-13.6,-19.6],[-16.2,-16.8]],SW=[[-18.9,-7.7],[-17.7,-3.6],[-16.4,-.2],[-14.5,4.4],[-12,9.7]],EAST=[[-.9,14.5],[20,1.8],[21.6,-.3],[22.5,-2.8],[22.7,-5.6],[22.3,-9],[21.4,-12.4],[20.1,-15.5],[18.2,-18.4],[15.8,-20.8],[12.4,-23.1],[8.2,-24.8]]
const TOWERS={N:{x:3,z:-28.1,r:5.75,out:0,d:5.4},W:{x:-22.5,z:-13.4,r:4.95,out:285.7,d:6.6},S:{x:-6.1,z:15.2,r:5.75,out:180,d:6}}
const CASTLE=[...NW,[-22,-18.4],[-27.4,-14.5],[-24,-8.6],...SW,[-11.9,16],[-6,21],[-.4,16],...EAST,[8.7,-29],[3,-34],[-2.8,-29]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const far=(r,x,z)=>{let d=1e9;for(let i=0;i<r.length;i++){const [ax,az]=r[i],[bx,bz]=r[(i+1)%r.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
const town=townOf(around),YARD=3,BANK=2.1,wet=(x,z)=>Math.abs(x)<80&&Math.abs(z)<80&&within(POND,x,z)
/** The pond in the valley of a small brook; the slopes rise beyond the park. */
export function land(x,z,natural){
  const base=BANK+Math.max(-1,natural-BANK)*soft(Math.hypot(x,z),75,190)
  if(Math.abs(x)>90||Math.abs(z)>90)return base
  if(wet(x,z))return within(CASTLE,x,z)?-1:-2.2
  return .3+Math.min(base-.3,far(POND,x,z)*.6)
}
const RED='#aa7f6a',RUIN='#b7846a',DARK='#8d6352',PALE='#c99e86',ROOF='#62666b',STONE='#cdc4b0',OAK='#6c6357',BLACK='#26282a'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:ROOF,metal:'#35373a'}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:DARK,pale:STONE,copper:ROOF,tile:'#6b665f',gold:'#b99a4a'})
  const {up,put,slope}=fieldwork(k,m,n,{stone:RED,red:DARK}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=(ink,draw)=>k.using({ink,kind:BRICK},draw),beams=(list,w=.14,ink=OAK)=>loose(ink,WOOD,()=>{for(const [a,b] of list)k.beam(a,b,w)})
  const none={n:1,kind:'rect',over:false,sill:false,rim:0,back:'dark',deep:.45},win={...none,w:.95,h:1.15},small={...none,w:.62,h:.8},loop={...none,w:.17,h:1.35,loop:1},cross={...none,w:1.35,h:2.05,cross:1}
  /* Stone around the openings: long and short blocks, a cross of stone in the large windows. */
  const trims=(f,list)=>loose(STONE,PLAIN,()=>{for(const [y,us,o] of list)for(const u of us){const w=o.w/2,h=o.h
    if(o.loop){for(const s of [-1,1])for(let j=0;j<4;j++){const l=j%2?.34:.18;block(f,u+(s<0?-w-l:w),u+(s<0?-w:w+l),y+h*j/4,y+h*(j+1)/4,.02,0)}loose(BLACK,PLAIN,()=>block(f,u-.24,u+.24,y+h*.52,y+h*.64,.03,0));continue}
    block(f,u-w-.2,u+w+.2,y+h,y+h+.2,.03,0);block(f,u-w-.2,u+w+.2,y-.17,y,.04,0);const c=Math.max(2,Math.round(h/.4));for(const s of [-1,1])for(let j=0;j<c;j++){const l=j%2?.13:.26;block(f,u+(s<0?-w-l:w),u+(s<0?-w:w+l),y+h*j/c,y+h*(j+1)/c,.025,0)}
    if(o.cross){block(f,u-.07,u+.07,y,y+h,-.08,-.25);block(f,u-w,u+w,y+h*.5,y+h*.57,-.08,-.25)}}})
  const wide=list=>list.map(([y,us,o])=>[y,us,{...none,w:o.w+.6,h:o.h+.2}])
  const worn=(f,u0,u1,y0,y1,list=[],every=.42,inks=[DARK,PALE,'#a5745d','#815949','#bd9079'])=>{if(u1-u0>.5)n.patches(f,u0,u1,Math.max(y0,.6),y1,Math.round((u1-u0)*(y1-y0)*every),rows(f,wide(list)),{inks})}
  const quoin=(f,u,s,y0,y1)=>loose(STONE,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=.38,i++){const l=i%2?.28:.52;block(f,s>0?u:u-l,s>0?u+l:u,y,Math.min(y1,y+.35),.025,0)}})
  const string=(f,y,h=.16,o=.09)=>loose(STONE,PLAIN,()=>block(f,-.02,f.long+.02,y,y+h,o,0))
  /* Row of small brackets with black holes between them, where timbers of a hoarding once sat. */
  const corbel=(f,y)=>{loose(STONE,PLAIN,()=>{block(f,-.03,f.long+.03,y+.2,y+.32,.17,0);for(let u=.18;u<f.long;u+=.42)block(f,u-.1,u+.1,y,y+.2,.15,0)})}
  const holes=(f,y,us)=>loose(BLACK,PLAIN,()=>{for(const u of us)block(f,u-.13,u+.13,y+.02,y+.3,.19,0)})

  /* A tower: half round to the outside, flat to the court. s: metres to the right, d: metres towards the court. */
  const local=t=>{const a=t.out/57.29578,A=[-Math.sin(a),Math.cos(a)],P=[-A[1],A[0]];return (s,d)=>[t.x+A[0]*d+P[0]*s,t.z+A[1]*d+P[1]*s]}
  const ringOf=(t,grow=0,flats=[])=>{const r=t.r+grow,L=local(t),half=w=>Math.asin(w/2/r)*57.2958,own=flats.map(([b,w])=>[((b-t.out+540)%360)-180,w]),list=[];for(let b=90;b>=-90;b-=9)if(!own.some(([q,w])=>Math.abs(b-q)<half(w)+1.5))list.push(b);for(const [b,w] of own)list.push(b+half(w),b-half(w));list.sort((p,q)=>q-p)
    return [...list.map(b=>{const a=(b+t.out)/57.29578;return [t.x+Math.sin(a)*r,t.z-Math.cos(a)*r]}),L(r,t.d),L(-r,t.d)]}
  const spread=list=>list.map(([b,own])=>[b,Math.max(...own.map(([,o])=>o.w))+.75])
  /* list: openings by bearing on the round side; right, left: on the straight sides; court: towards the court. */
  const shell=(t,y0,y1,list,{grow=0,right=[],left=[],court=[],ink=RED}={})=>{
    const flats=spread(list),ring=ringOf(t,grow,flats),f=facesOf(ring),c=f.length,own=f.map(()=>[]),r=t.r+grow
    for(let i=0;i<list.length;i++){const [b,w]=flats[i],a=b/57.29578,p=[t.x+Math.sin(a)*Math.sqrt(r*r-w*w/4),t.z-Math.cos(a)*Math.sqrt(r*r-w*w/4)],j=f.findIndex(g=>dist(g.at(g.long/2),p)<.08);own[j]=list[i][1].map(([y,o])=>[y,[f[j].long/2],o])}
    own[c-3]=right;own[c-1]=left;own[c-2]=court
    brick(ink,()=>k.solid(ring,y0,y1,{under:false,openings:own.flatMap((l,i)=>rows(f[i],l))}));f.forEach((g,i)=>{trims(g,own[i]);worn(g,.05,g.long-.05,y0,y1,own[i])});return {f,round:f.slice(0,c-3),right:f[c-3],court:f[c-2],left:f[c-1],all:f}
  }
  const top=(t,cor,eave,{court=[],turn=0}={})=>{const list=[];for(let i=-2;i<=2;i++){const b=t.out+i*32+turn;list.push([b,[[cor+1.45,{...none,w:.72,h:.8}]]]);if(i<2)list.push([b+16,[[cor+.7,{...loop,h:1.45}]]])}
    const u=shell(t,cor+.32,eave,list,{grow:.15,court,right:[[cor+1.45,[2.4],{...none,w:.7,h:.8}],[cor+.7,[4.2],{...loop,h:1.4}]].filter(()=>t!==TOWERS.N),left:[]});for(const g of u.all)corbel(face(g.at(0,-.15),g.at(g.long,-.15)),cor);u.round.forEach((g,i)=>{if(i%2)holes(g,cor+.02,[g.long/2])});return u}
  /* The slate roof: a cone over the round side that runs into a gable roof; its foot is flatter. */
  const helmet=(t,eave,ridge,back,front=back)=>{const L=local(t),r=t.r+.15,a=[],R=.35
    for(let b=90;b>=-90;b-=10){const e=(b)/57.29578;a.push([Math.sin(e),-Math.cos(e)])}
    const P=(s,d,y)=>up(L(-s,d),y),lv=[[r+R,eave-.12],[r*.8,eave+1.55],[0,ridge]],cone=(q,i)=>P(q[0]*lv[i][0],q[1]*lv[i][0],lv[i][1])
    for(let i=0;i<a.length-1;i++){slope(ROOF,SLATE,cone(a[i],0),cone(a[i+1],0),cone(a[i+1],1),cone(a[i],1));slope(ROOF,SLATE,cone(a[i],1),cone(a[i+1],1),P(0,0,ridge),P(0,0,ridge))}
    for(const s of [-1,1]){slope(ROOF,SLATE,P(s*lv[0][0],0,lv[0][1]),P(s*lv[0][0],front,lv[0][1]),P(s*lv[1][0],back,lv[1][1]),P(s*lv[1][0],0,lv[1][1]));slope(ROOF,SLATE,P(s*lv[1][0],0,lv[1][1]),P(s*lv[1][0],back,lv[1][1]),P(0,back,ridge),P(0,0,ridge))}
    loose('#8c939b',PLAIN,()=>k.beam(P(0,-.1,ridge),P(0,back,ridge),.16,.12));return y=>{const [p,q]=y<lv[1][1]?[lv[0],lv[1]]:[lv[1],lv[2]];return mix(p[0],q[0],(y-p[1])/(q[1]-p[1]))}}
  /* A little window in the roof under a pointed hat of slates. */
  const lucarne=(t,b,y,radius)=>{const f=side(t.x,t.z,radius(y)+.02,b,1),p=(u,h,o)=>n.at(f,.5+u,y+h,o),w=.33,q=.52;loose('#7d6c5c',WOOD,()=>{put([p(-w,0,0),p(w,0,0),p(w,.85,0),p(-w,.85,0)],[f.n[0],0,f.n[1]]);for(const s of [-1,1])put([p(s*w,0,0),p(s*w,.85,0),p(s*w,.85,-1)],[f.d[0]*s,0,f.d[1]*s])});loose(BLACK,PLAIN,()=>n.sheet(f,[[.5-.23,y+.14],[.5+.23,y+.14],[.5+.23,y+.74],[.5-.23,y+.74]],.02));for(const [a,c] of [[[-q,.72,.22],[q,.72,.22]],[[q,.72,.22],[q,.9,-.9]],[[-q,.72,.22],[-q,.9,-.9]]])loose(ROOF,SLATE,()=>put([p(...a),p(...c),p(0,1.65,-.42)],[f.n[0]*(a[0]===-c[0]?1:0)+f.d[0]*(a[0]===c[0]?a[0]:0),.6,f.n[1]*(a[0]===-c[0]?1:0)+f.d[1]*(a[0]===c[0]?a[0]:0)]));loose(ROOF,PLAIN,()=>k.beam(p(0,1.55,-.42),p(0,1.95,-.42),.07))}
  const stack=([x,z],b,y0,y1,w=1,d=.7)=>{const a=b/57.29578,f={x,z,ux:Math.cos(a),uz:Math.sin(a)};brick(RED,()=>{k.box(f,w,d,y0,y1);k.box(f,w+.16,d+.16,y1-.28,y1)});loose('#6f675d',PLAIN,()=>k.box(f,w-.1,d-.1,y1,y1+.1))}
  /* A stepped gable of c layers; windows: [foot, places, opening] inside one layer. */
  const gable=(a,b,y0,y1,c,list,{thick=.55,head=1.2}={})=>{const f=face(a,b),L=f.long,h=(y1-y0)/c
    for(let i=0;i<c;i++){const e=L/2*i/(c+.6),q=[f.at(e,.04),f.at(L-e,.04),f.at(L-e,-thick),f.at(e,-thick)],y=y0+h*i,own=list.filter(o=>o[0]>=y-.01&&o[0]<y+h-.01);brick(RED,()=>k.solid(q,y,y+h,{under:false,openings:own.flatMap(o=>rows(face(q[0],q[1]),[[o[0],o[1].map(u=>u-e),o[2]]]))}));trims(f,own);loose(STONE,PLAIN,()=>{const s=L/2/(c+.6);for(const [u,v] of [[e-.07,e+s+.06],[L-e-s-.06,L-e+.07]])block(f,u,v,y+h,y+h+.11,.1,-thick-.1);for(const u of [e,L-e])block(f,u<L/2?u:u-.3,u<L/2?u+.3:u,y+.1,y+h*.55,.06,0)});worn(f,e+.1,L-e-.1,y,y+h,own)}
    brick(RED,()=>k.box(f.frame(L/2,-thick/2),.75,thick+.1,y1,y1+head));loose(STONE,PLAIN,()=>k.box(f.frame(L/2,-thick/2),.9,thick+.25,y1+head,y1+head+.13));return f}
  const turret=([x,z],y0,y1,tip,b)=>{const r=1.12;brick(RED,()=>{k.cone(x,z,.45,r,y0-.9,y0+.1,14,{under:true});k.cone(x,z,r,r,y0+.1,y1,16,{under:false})});loose(STONE,PLAIN,()=>{for(const [q,h] of [[.06,y0+.05],[.12,y0+.22],[.1,y1-.18]])k.cone(x,z,r+q,r+q,h,h+.14,16);k.cone(x,z,r*.72,r*.78,y0-.45,y0-.3,14)});for(const [c,y] of [[b-45,y0+1.5],[b+45,y0+1.5],[b,y1-1.2],[b+100,y1-1.2],[b-100,y1-1.2]]){const f=side(x,z,r-.02,c,1);trims(f,[[y,[.5],{...none,w:.42,h:.62}]]);loose(BLACK,PLAIN,()=>block(f,.29,.71,y,y+.62,.035,0))}n.turned(x,z,[[r+.32,y1-.08],[r*.62,y1+.85],[.05,tip]],{n:16,ink:ROOF,kind:SLATE});loose('#7fa08e',PLAIN,()=>{k.cone(x,z,.05,.2,tip-.05,tip+.15,8);k.cone(x,z,.2,.04,tip+.15,tip+.4,8);k.cone(x,z,.03,.02,tip+.4,tip+.9,5)})}
  const plinth=(u,y0,y1,ink=STONE)=>{for(const g of u.all)loose(ink,PLAIN,()=>block(g,-.02,g.long+.02,y0,y1,.06,0))}
  const foot=u=>{for(const g of [...u.round,u.right,u.left])loose('#a79c89',PLAIN,()=>block(g,-.03,g.long+.03,-1.8,.55,.16,0,.3))}

  /* ---- Towers ---- */
  story(['Gate tower','Torturm'],['The way into the castle leads over a wooden bridge and through the northern tower. Slots beside the door show where the beams of the drawbridge lay, and iron figures on the gable towards the court give the year 1617.','Der Weg in die Burg führt über eine Holzbrücke und durch den Nordturm. Schlitze neben der Tür zeigen, wo die Balken der Zugbrücke lagen, und eiserne Ziffern am Giebel zum Hof nennen das Jahr 1617.'],()=>{
    const t=TOWERS.N,L=local(t),cor=20.8,eave=23.9,c=[[4.9,[3.1,8.7],small],[9,[3.1],small],[10.6,[8.2],cross],[12.9,[3.1],small],[16,[8.2],cross],[17.7,[3.1],small]],pass={...none,w:2,h:3.6,kind:'round',back:'dark',deep:2}
    const u=shell(t,-1.8,cor+.32,[[304,[[16.5,win],[4.4,small]]],[275,[[10.1,win],[3.6,loop]]],[52,[[16.5,win],[4,loop]]],[80,[[10.1,win]]]],{left:[],right:[[16.4,[2.2],{...loop,h:.8}],[10.3,[3.1],small],[4,[2.6],loop]],court:[[YARD,[5.9],pass],...c]});foot(u)
    for(const g of [...u.round,u.left,u.right])string(g,9.9,.17);const h=top(t,cor,eave,{court:[[21.7,[2.9],{...small,w:.75,h:.95}],[21.4,[8.2],{...cross,h:1.95}],[21.8,[10.4],{...small,w:.75,h:.95}]],turn:-4}),q=u.court;loose(STONE,PLAIN,()=>block(q,-.05,q.long+.05,YARD-.2,4.4,.05,0));loose(STONE,PLAIN,()=>arch(q,5.9,YARD,5.6,1,.42,.08,12));for(const y of [9.9,15.3])string(q,y);quoin(q,0,1,4.4,cor);quoin(q,q.long,-1,4.4,cor);string(h.court,eave-.16);quoin(h.court,0,1,cor+.3,eave);quoin(h.court,h.court.long,-1,cor+.3,eave)
    const back=t.d-.15,g=gable(L(t.r+.15,t.d+.1),L(-t.r-.15,t.d+.1),eave,35.2,10,[[26.4,[4.1,7.6],{...small,w:.7,h:.85}],[29.75,[4.9,6.9],{...small,w:.7,h:.85}],[32.1,[5.9],{...small,w:.3,h:.3}]].map(([y,p,o])=>[y,p,o]))
    loose('#33302f',IRON,()=>{const d=(u0,list)=>{for(let i=0;i<list.length-1;i++)k.beam(n.at(g,u0+list[i][0],25+list[i][1],.09),n.at(g,u0+list[i+1][0],25+list[i+1][1],.09),.09)};d(2.3,[[0,0],[0,.95]]);d(7.3,[[0,0],[0,.95]]);d(4.3,[[.35,.9],[.05,.6],[0,.25],[.15,0],[.4,.05],[.45,.3],[.25,.45],[.03,.35]]);d(9,[[0,.9],[.5,.9],[.15,0]])});loose('#33302f',IRON,()=>{for(const [y,us] of [[7,[2,4,7.4,9.6]],[13,[1.8,4.6,6.8,10]],[18.6,[1.8,4.6,6.8,10]]])for(const x of us)block(q,x-.03,x+.03,y-.45,y+.45,.05,0)})
    const roof=helmet(t,eave,34.1,back);for(const [b,y] of [[318,26.6],[270,26.6],[282,29.4],[40,26.6],[88,26.8],[75,29.4]])lucarne(t,b,y,roof);stack(L(4.5,-.6),0,24.4,28.2,.95,.8);stack(L(-4.5,.6),0,24.4,28,.95,.8);n.vane(t.x,t.z,33.9,2.3)
    // The flat front with the door, the niche and the small gable above the eaves.
    const F=face(L(-2.05,-t.r-.42),L(2.05,-t.r-.42)),W=F.long,D=1.9,own=[[YARD,[W/2],{...none,w:1.95,h:3.25,kind:'round',back:'door',deep:.36,ink:'#3b3a35'}],[10.9,[W/2-.75,W/2+.75],{...none,w:1.05,h:1.75,deep:.35}],[17.1,[W/2],{...win,deep:.35}],[23.2,[W/2],{...win,h:1.05,deep:.2}]]
    brick(RED,()=>k.solid([F.at(0),F.at(W),F.at(W,-D),F.at(0,-D)],-1.8,24.9,{under:false,openings:rows(F,own)}));trims(F,own.slice(1));worn(F,.6,W-.6,7.8,24.8,own);quoin(F,0,1,.6,24.9);quoin(F,W,-1,.6,24.9);corbel(F,cor)
    quoin(face(F.at(0,-D),F.at(0)),D,-1,.6,24.9);quoin(face(F.at(W),F.at(W,-D)),0,1,.6,24.9)
    loose(STONE,PLAIN,()=>{arch(F,W/2,YARD,5.27,.98,.3,.05,12);for(const x of [.5,W-.5])block(F,x-.16,x+.16,YARD,7.5,.05,0);block(F,.2,W-.2,7.5,7.8,.12,0);block(F,W/2-.8,W/2+.8,8,8.25,.3,0);block(F,W/2-.72,W/2-.5,8.25,9.9,.16,0);block(F,W/2+.5,W/2+.72,8.25,9.9,.16,0);arch(F,W/2,9.8,9.9,.5,.24,.18,8);block(F,W/2-.1,W/2+.1,10.6,10.85,.12,0);block(F,W/2-.06,W/2+.06,10.9,12.65,-.02,-.2);for(const x of [W/2-.75,W/2+.75])block(F,x-.53,x+.53,11.75,11.87,-.05,-.25)});loose('#6a5a4e',PLAIN,()=>{block(F,W/2-.5,W/2+.5,8.25,9.9,.015,0)});loose('#e2dccb',PLAIN,()=>{const [x,z]=F.at(W/2,.13);k.cone(x,z,.27,.2,8.25,9,8);k.cone(x,z,.22,.16,9,9.45,8);k.cone(x,z,.13,.11,9.45,9.75,8)})
    loose('#45443f',WOOD,()=>n.sheet(F,[[W/2-.95,YARD],[W/2+.95,YARD],[W/2+.95,5.27],...Array.from({length:9},(_,j)=>[W/2+Math.cos((j+1)*Math.PI/10)*.95,5.27+Math.sin((j+1)*Math.PI/10)*.95]),[W/2-.95,5.27]],-.33));loose(BLACK,PLAIN,()=>{for(const y of [3.7,4.7,5.6])block(F,W/2-.8,W/2+.8,y,y+.09,-.3,-.34)})
    for(let i=0;i<4;i++){const e=.05+i*.5;brick(RED,()=>k.solid([F.at(e),F.at(W-e),F.at(W-e,-.5),F.at(e,-.5)],24.9+i*.62,25.52+i*.62,{under:false}));loose(STONE,PLAIN,()=>{for(const [a,b] of [[e-.06,e+.56],[W-e-.56,W-e+.06]])block(F,a,b,25.52+i*.62,25.62+i*.62,.08,-.58)})}for(const s of [-1,1])slope(ROOF,SLATE,n.at(F,W/2+s*2.2,24.8,-.3),n.at(F,W/2+s*2.2,24.8,-2.6),n.at(F,W/2,27.1,-3.6),n.at(F,W/2,27.1,-.3))
  })
  /* The western and the southern tower: a walk behind small openings and a turret on each corner of their fronts to the court. */
  const sisters=(t,{cor,eave,ridge,crest,steps,court,list,right,left,lights,rows:o,at})=>{
    const L=local(t),u=shell(t,-1.8,cor+.32,list,{right,left,court});foot(u);for(const g of [...u.round,u.right,u.left])string(g,at,.17);const q=u.court,w=q.long,c=Math.round((w-2.6)/1.32),h=top(t,cor,eave,{court:[[cor+1.45,Array.from({length:c},(_,i)=>1.3+(w-2.3)*(i+.5)/c),{...none,w:.68,h:.8}]]});quoin(q,0,1,YARD+1,cor);quoin(q,w,-1,YARD+1,cor);quoin(u.left,u.left.long,-1,.8,cor);quoin(u.right,0,1,.8,cor);holes(h.court,cor+.02,Array.from({length:c-1},(_,i)=>1.8+(w-3)*i/(c-2)))
    const gd=t.d-2,g=gable(L(t.r-.35,gd),L(-t.r+.35,gd),eave-.2,crest,steps,lights,{head:1.2});slope(ROOF,SLATE,up(L(-t.r-.1,t.d+.5),eave-.12),up(L(t.r+.1,t.d+.5),eave-.12),up(L(t.r-.9,gd),eave+2.3),up(L(-t.r+.9,gd),eave+2.3));for(const s of [-1,1])turret(L(s*(t.r-.12),t.d-.12),cor+.2,eave+2.5,eave+5,t.out+180+s*-45)
    const roof=helmet(t,eave,ridge,gd-.3,t.d-.4);for(const [b,y] of o)lucarne(t,t.out+b,y,roof);return {u,h,g,roof,L}}
  story(['Western tower','Westturm'],['The western tower is the slimmest of the three. Small square openings and arrow slits alternate all round under the eaves, and two turrets stand on the corners towards the court.','Der Westturm ist der schlankste der drei. Unter der Traufe wechseln rundum kleine quadratische Öffnungen mit Schießscharten, und auf den Ecken zum Hof stehen zwei Türmchen.'],()=>{
    const t=TOWERS.W,{L}=sisters(t,{cor:21.2,eave:24.1,ridge:33.4,crest:33.2,steps:8,at:9.8,list:[[337,[[17,loop],[11.1,win],[3.6,loop]]],[280,[[17.6,win],[10.9,loop],[4.4,win]]],[228,[[17.3,loop],[11.6,small],[3.9,loop]]]],right:[[16.6,[3],{...loop,h:.9}],[5.2,[3.4],small]],left:[[17,[3],loop],[5,[3],small]],court:[[YARD,[2.75],{...none,w:1.15,h:2.1,kind:'round',back:'door',deep:.6}],[YARD+.6,[5.4],{...none,w:.75,h:1.7}],[10.7,[.95,3.1],small],[11.1,[5],{...cross,w:1.3,h:2}],[16.7,[3.2],{...win,w:1}]],lights:[[27.3,[4.6],{...none,w:.75,h:.95}],[30.6,[4.6],{...none,w:.5,h:.75}]],rows:[[-52,26.3],[2,26.3],[50,26.3],[-26,28.6],[28,28.6],[2,30.4]]});stack(L(3.9,-1.3),t.out+80,24.6,29.2,.9,.8);stack(L(-3.9,-1.6),t.out-70,24.6,29.4,.95,.8);n.vane(t.x,t.z,33.2,2.4)
  })
  story(['Southern tower','Südturm'],['The southern tower is known by the slim lookout that grows out of its slate roof and stands more than forty metres above the pond.','Den Südturm erkennt man an dem schlanken Ausguck, der aus seinem Schieferdach wächst und mehr als vierzig Meter über dem Teich endet.'],()=>{
    const t=TOWERS.S,{u,L}=sisters(t,{cor:21.4,eave:24.2,ridge:35.4,crest:35.6,steps:9,at:9.4,list:[[117,[[17.7,win],[10.4,{...none,w:1.05,h:2.1}]]],[256,[[17.9,win],[11.5,{...win,h:1.4}],[4.7,win]]],[186,[[17.6,win]]],[146,[[3.9,loop]]],[205,[[4,loop]]]],right:[[16.7,[3.1],win],[11.1,[4.4],small],[4,[1.7],loop]],left:[[11.4,[2.6],small],[4.6,[3.4],small]],court:[[17.6,[3.2],small],[16.3,[6.6],{...win,w:.9}],[11.5,[3.3,7.7],small],[YARD+1,[2.8,5],{...small,h:1.1}],[YARD,[10.1],{...none,w:.9,h:2,back:'door'}]],lights:[[26.9,[3.7,6.6],{...small,w:.55,h:.7}],[29.5,[5.2],{...small,w:.7,h:.8}],[32.3,[5.2],{...small,w:.4,h:.5}]],rows:[[-68,26.5],[-30,26.5],[20,26.5],[66,26.5],[-50,28.8],[0,28.8],[45,28.8]]})
    plinth({all:u.round},2.25,2.5);stack(L(-4,.8),0,24.6,29.2,.9,1.9);stack(L(3,-3.6),0,24.6,28.2,.8,1)
    n.turned(t.x,t.z,[[1.6,33],[.86,34.9],[.68,36.4],[.68,37.7],[.88,37.9],[.88,39.9]],{n:8,ink:ROOF,kind:SLATE,seams:8});for(let i=0;i<8;i++)loose(BLACK,PLAIN,()=>{const f=side(t.x,t.z,.84,i*45+22.5,.6);block(f,.2,.4,39,39.45,.03,0)});n.turned(t.x,t.z,[[1.08,39.8],[.6,41.2],[.03,43]],{n:8,ink:ROOF,kind:SLATE,seams:8});n.vane(t.x,t.z,42.8,1.6)
  })

  /* ---- Walls between the towers ---- */
  const inner=(path,thick)=>{const f=path.slice(1).map((p,i)=>face(path[i],p));return path.map((p,i)=>{const a=f[Math.max(0,i-1)].n,b=f[Math.min(f.length-1,i)].n,s=[a[0]+b[0],a[1]+b[1]],l=(s[0]*s[0]+s[1]*s[1])/2;return [p[0]-s[0]/l*thick,p[1]-s[1]/l*thick]})}
  const lay=(f,list)=>{const own=f.map(()=>[]);for(const [y,us,o] of list)for(const u0 of us){let u=u0,i=0;while(i<f.length-1&&u>f[i].long)u-=f[i++].long;const e=o.w/2+.35;own[i].push([y,[Math.max(e,Math.min(f[i].long-e,u))],o])}return own}
  const bow={...none,kind:'round',back:'stone',deep:1.05}
  const covered=(path,out,niches)=>{const T=2,walk=9.9,par=12.55,I=inner(path,T),B=inner(path,-.12),J=inner(path,.42),f=path.slice(1).map((p,i)=>face(path[i],p)),g=I.slice(1).map((p,i)=>face(p,I[i])),own=lay(f,out),deep=g.map((w,i)=>{const c=Math.max(1,Math.floor(w.long/2.05));return Array.from({length:c},(_,j)=>{const [y,o]=niches(i,j);return [y,[w.long*(j+.5)/c],o]}).filter(([,[u]])=>(i<g.length-1||u>1.3)&&(i||u<w.long-1.3))})
    f.forEach((h,i)=>{const w=g[i];brick(RED,()=>k.solid([path[i],path[i+1],I[i+1],I[i]],-1.8,walk,{under:false,openings:[...rows(h,own[i]),...rows(w,deep[i])]}));trims(h,own[i]);worn(h,.05,h.long-.05,.5,walk-.2,own[i],.6);worn(w,.05,w.long-.05,YARD,walk-.2,deep[i],.4);loose(DARK,BRICK,()=>{for(const [y,[u],o] of deep[i])arch(w,u,y+o.h-o.w/2-.1,y+o.h-o.w/2,o.w/2,.26,.03,10)});loose(BLACK,PLAIN,()=>{for(const [y,[u],o] of deep[i])block(w,u-.28,u+.28,y+.75,y+1.55,-1,-1.1)});loose(STONE,PLAIN,()=>{for(const [y,[u]] of deep[i])block(w,u-.4,u+.4,y+.55,y+.75,-.95,-1.1)});loose('#a79c89',PLAIN,()=>block(h,-.03,h.long+.03,-1.8,.5,.14,0,.26))
      // Parapet with square openings and slits, on a row of brackets.
      const e=face(B[i],B[i+1]),c=Math.max(1,Math.round(e.long/2.35)),cr=[[par-.95,Array.from({length:c},(_,j)=>e.long*(j+.5)/c),{...none,w:.72,h:.85,back:'open'}],[walk+.75,Array.from({length:Math.max(0,c-1)},(_,j)=>e.long*(j+1)/c),{...loop,back:'open'}]];brick(RED,()=>k.solid([B[i],B[i+1],J[i+1],J[i]],walk,par,{under:false,openings:rows(e,cr)}));trims(e,cr);worn(e,.05,e.long-.05,walk+.1,par,cr);corbel(face(path[i],path[i+1]),walk-.35);holes(e,walk-.33,cr[0][1])
      // Timber gallery under slates, open towards the court.
      loose('#8a7c6b',WOOD,()=>{block(w,-.02,w.long+.02,walk-.02,walk+.14,.12,-T+.45);block(w,-.02,w.long+.02,12.05,12.28,.02,-.2)});const P=(u,y,o)=>n.at(w,u,y,o),s=[],n0=Math.max(1,Math.round(w.long/2.6));for(let j=0;j<n0;j++){const u=w.long*(j+.5)/n0;s.push([P(u,walk,-.1),P(u,12.1,-.1)],[P(u-.6,12.1,-.1),P(u,11.45,-.1)],[P(u+.6,12.1,-.1),P(u,11.45,-.1)],[P(u,12.2,-.1),P(u,12.4,-T+.5)])}beams(s,.17);beams([.5,.95].map(y=>[P(0,walk+y,-.1),P(w.long,walk+y,-.1)]),.1)
    })
    const R=inner(path,T*.46),O=inner(path,-.45),C=inner(path,T+.3);for(let i=0;i<f.length;i++){slope(ROOF,SLATE,up(O[i],par-.12),up(O[i+1],par-.12),up(R[i+1],15.1),up(R[i],15.1));slope(ROOF,SLATE,up(C[i+1],12),up(C[i],12),up(R[i],15.1),up(R[i+1],15.1))}loose('#8c939b',PLAIN,()=>{for(let i=0;i<f.length;i++)k.beam(up(R[i],15.1),up(R[i+1],15.1),.16,.1)})
  }
  story(['Covered walk to the west','Westlicher Wehrgang'],['The walls between the gate and the southern tower still carry their timber walk under a slate roof. Below it, tall arches in the wall lead to the arrow slits.','Die Mauern zwischen Tor und Südturm tragen noch ihren hölzernen Wehrgang unter einem Schieferdach. Darunter führen hohe Bögen in der Mauer zu den Schießscharten.'],()=>{
    covered(NW,[[3.9,[2.9,9.6],{...small,w:.7,h:.95}],[3.5,[.8,5.9,13],loop],[7.4,[12.9],{...loop,h:.7}]],i=>[YARD+.2,{...bow,w:1.42,h:i===3?2.7:4.5}])
    covered(SW,[[4.7,[4,9.9,15.7],{...small,w:.75,h:1}],[4.5,[6.8,13.1],{...loop,h:1.1}]],()=>[YARD+.1,{...bow,w:1.42,h:2.9}])
    const f=face([-18.6,-6.8],[-12,9.7]);for(const u of [8.1,12.9,16.4])brick('#a08373',()=>{const h=side(...f.at(u,.6),0.01,0,1);k.solid([f.at(u-.45,-.6),f.at(u-.45,1.1),f.at(u+.45,1.1),f.at(u+.45,-.6)],-1.8,1.3,{under:false});loose(STONE,PLAIN,()=>put([n.at(f,u-.5,1.3,1.15),n.at(f,u+.5,1.3,1.15),n.at(f,u+.5,2.3,-.1),n.at(f,u-.5,2.3,-.1)],[f.n[0],1,f.n[1]]))})
  })
  /* The ruined wall: its top is broken, its foot of white stone. */
  story(['Ruined eastern wall','Verfallene Ostmauer'],['On this side the houses along the wall and their roofs are gone. The openings of two storeys show from the court, and buttresses support the wall against the pond.','Auf dieser Seite sind die Häuser an der Mauer und ihre Dächer verschwunden. Vom Hof aus sieht man die Öffnungen zweier Geschosse, zum Teich hin stützen Pfeiler die Mauer.'],()=>{
    const T=1.5,f=EAST.slice(1).map((p,i)=>face(EAST[i],p)),I=inner(EAST,T),g=I.slice(1).map((p,i)=>face(p,I[i])),out=lay(f,[[5.4,[7.1],{...cross,w:1.15,h:1.6}],[5.2,[11.5,14.2],{...small,w:.75,h:.95}],[6.4,[16.7],{...small,w:.6,h:.9}],[5.5,[20.2],{...cross,w:1.45,h:1.7}],[1.3,[6,7.6,11.3,14.4,16.2,18.6,21],{...loop,h:.75}],[5.3,[28.4],{...small,h:1}],[6.3,[34],{...small,w:.75,h:1.1}],[4.6,[40,47],{...small,h:.9}],[4.2,[44,50.5],loop]])
    const total=g.reduce((s,q)=>s+q.long,0),back=lay([...g].reverse(),[[4.6,[3,7.4,11.8,16.2],{...bow,w:2,h:1.7,deep:.7}],[8.1,[3,7.4,11.8,16.2],{...bow,w:2.6,h:1.3,deep:.45}],[4.6,[21.6,25.6,29.6,33.4,37.2,41,44.6].filter(u=>u<total-2),{...bow,w:1.3,h:1.8,deep:.7}],[7.6,[23.6,28,32,38.6,42.6],{...bow,w:2.3,h:1.35,deep:.45}]]).reverse()
    let run=0;f.forEach((h,i)=>{const cut=Math.max(1,Math.round(h.long/1.1)),base=9.35;brick(RUIN,()=>k.solid([EAST[i],EAST[i+1],I[i+1],I[i]],-1.8,base,{under:false,openings:[...rows(h,out[i]),...rows(g[i],back[i])]}));trims(h,out[i]);loose(DARK,BRICK,()=>{for(const [y,[u],o] of back[i])arch(g[i],u,y+o.h-o.w/2-.05,y+o.h-o.w/2,o.w/2,.24,.04,9)});loose(BLACK,PLAIN,()=>{for(const [y,[u],o] of back[i])if(o.deep>.6)block(g[i],u-.25,u+.25,y+.35,y+1.05,-.63,-.7)})
      for(let j=0;j<cut;j++){const u0=h.long*j/cut,u1=h.long*(j+1)/cut,at=run+(u0+u1)/2,y=(at<1.6?11.6:at<3?10.6:at<20?9.6:at<23?10.4:10.7)+k.roll()*.32,q=(u,o)=>[mix(EAST[i][0],EAST[i+1][0],u/h.long)*(1-o)+mix(I[i][0],I[i+1][0],u/h.long)*o,mix(EAST[i][1],EAST[i+1][1],u/h.long)*(1-o)+mix(I[i][1],I[i+1][1],u/h.long)*o];brick(RUIN,()=>k.solid([q(u0,0),q(u1,0),q(u1,1),q(u0,1)],base,y,{under:false}));if(k.roll()<.35)loose(['#6f8a45','#5f7d3c'][j%2],LEAVES,()=>k.cone(...q((u0+u1)/2,k.roll()),.4+k.roll()*.4,.22,y-.15,y+.12+k.roll()*.25,7))}
      if(run>24)corbel(h,9.75);const inks=[DARK,PALE,'#a97760','#cfa48b','#9c5f49','#d3b199'];worn(h,.05,h.long-.05,2.5,9.3,out[i],1.1,inks);worn(g[i],.05,h.long-.1,YARD,9.3,back[i],.9,inks);loose('#bdb19b',PLAIN,()=>block(h,-.02,h.long+.02,-1.8,2.35,.07,0));n.patches(h,.05,h.long-.05,.2,2.3,Math.round(h.long*3.2),rows(h,wide(out[i])),{inks:['#b5a893','#d9d0bf','#a8876f','#bba88f','#b98a70']});for(const o of out[i])if(o[2].loop)loose(BLACK,PLAIN,()=>block(h,o[1][0]-.07,o[1][0]+.07,o[0],o[0]+o[2].h,.09,0));run+=h.long
    })
    // Buttresses towards the pond.
    let at=0;const pier=[4.9,9.1,13.1,17.3,23.2,25.9,29.4,33.2,37.2,41.4];f.forEach((h,i)=>{for(const p of pier){const u=p-at;if(u<0||u>=h.long)continue;const c=Math.max(.5,Math.min(h.long-.5,u)),q=[h.at(c-.45,-.3),h.at(c-.45,.85),h.at(c+.45,.85),h.at(c+.45,-.3)],y=p===23.2?9.6:8.2;loose('#c4b8a3',PLAIN,()=>k.solid(q,-1.8,3,{under:false}));brick(RUIN,()=>k.solid(q,3,y,{under:false}));loose(STONE,PLAIN,()=>put([n.at(h,c-.48,y,.9),n.at(h,c+.48,y,.9),n.at(h,c+.48,y+.9,-.05),n.at(h,c-.48,y+.9,-.05)],[h.n[0],1,h.n[1]]));quoin(face(q[1],q[2]),0,1,3,y);worn(face(q[1],q[2]),.05,.85,3,y)}at+=h.long})
  })

  /* ---- Court ---- */
  const a=inner(NW,1.95),b=inner(SW,1.95),c=inner(EAST,1.45),W0=local(TOWERS.W),S0=local(TOWERS.S),N0=local(TOWERS.N),cellar=[[.6,7.4],[13.2,-.1],[16,2.4],[c[0][0]+.8,c[0][1]-.4]]
  k.using({ink:'#b5a892',kind:PAVING},()=>k.solid([...a,W0(-4.9,6.5),W0(4.9,6.5),...b,S0(-5.7,5.9),[-.9,9.3],[-.6,7.4],...cellar.slice(0,3),...c.slice(1),N0(-5.7,5.3),N0(5.7,5.3)],-1.7,YARD,{under:false}))
  story(['Cellar of the vanished houses','Keller der verschwundenen Häuser'],['Beside the southern tower the ground lies open down to a cellar that once lay under the houses along the wall. Ivy covers its vault.','Neben dem Südturm ist der Boden bis zu einem Keller offen, der einst unter den Häusern an der Mauer lag. Efeu bedeckt sein Gewölbe.'],()=>{
    k.using({ink:'#6f8347',kind:EARTH},()=>k.solid(cellar,-1.6,.5,{under:false}));const f=face([13.2,-.1],[.6,7.4]);loose('#a5917d',BRICK,()=>block(f,0,f.long,.4,YARD+.5,.1,-.35));loose('#77695c',PLAIN,()=>block(f,0,f.long,YARD+.5,YARD+.62,.15,-.4))
    const v=face([4.2,5.6],[6.8,10]);brick('#a98672',()=>k.solid([v.at(0),v.at(5),v.at(5,-4.4),v.at(0,-4.4)],.4,2.9,{under:false,openings:rows(v,[[.5,[2.4],{...none,w:1.3,h:1.9,kind:'round',deep:1}]])}));loose(STONE,PLAIN,()=>arch(v,2.4,.5,1.75,.65,.24,.05,9));loose('#5f7a3b',LEAVES,()=>{for(let i=0;i<34;i++){const [x,z]=v.at(k.roll()*5,-k.roll()*4.4);k.cone(x,z,.5+k.roll()*.4,.15,2.75,3.1+k.roll()*.7,6)}for(let i=0;i<30;i++){const s=k.roll(),t=.12+k.roll()*.76,x=mix(mix(.6,13.2,s),mix(.2,16,s),t),z=mix(mix(7.4,-.1,s),mix(12.4,2.4,s),t);k.cone(x,z,.4+k.roll()*.5,.1,.4,.8+k.roll()*.8,6)}})
    loose('#a9adb0',IRON,()=>{for(let u=.3;u<f.long-2;u+=2.3){const p=(s,y)=>n.at(f,u+s,YARD+y,-.9);for(const y of [.25,1.05])k.beam(p(0,y),p(2.2,y),.05);for(let s=0;s<=2.2;s+=.275)k.beam(p(s,.25),p(s,1.05),.025);for(const s of [0,2.2])k.beam(p(s,0),p(s,1.05),.05)}})
  })
  // Ivy on the walls to the court.
  const ivy=(f,u,w,y0,y1,many)=>{for(let i=0;i<many;i++){const h=k.roll()**1.3,c=u+(k.roll()-.5)*2*w*(1-h*.75),y=mix(y0,y1,h),a=.16+k.roll()*.26,t=k.roll()*6;loose(['#5b7738','#6a8742','#4d6931'][i%3],LEAVES,()=>n.sheet(f,Array.from({length:6},(_,q)=>[c+Math.cos(t+q*1.047)*a*(q%2?1:.7),y+Math.sin(t+q*1.047)*a*(q%2?1:.7)]),.04+k.roll()*.12))}}
  {const f=face(S0(5.75,6),S0(-5.75,6)),q=face(c[2],c[1]);ivy(f,5.4,.8,YARD,9.2,150);ivy(f,2.6,1.5,YARD,6,130);ivy(q,1.2,.9,3,9.4,120)}
  beams([[[-10.4,YARD+.4,-13.4],[-8.4,YARD+.4,-14.6]]],.32,'#7d7263')

  /* ---- Bridge, park, village ---- */
  story(['Bridge','Brücke'],['A wooden bridge on posts leads over the pond to the only gate.','Eine Holzbrücke auf Pfosten führt über den Teich zum einzigen Tor.'],()=>{
    const f=face([2.6,-52.6],[3,-34.1]),L=f.long,y=u=>mix(2.35,YARD,u/L),q=(u,o,d=0)=>n.at(f,u,y(u)+d,o),h=1.35;loose('#8e8474',WOOD,()=>{for(let u=0;u<L;u+=.3)for(const s of [1])put([q(u+.02,h),q(Math.min(L,u+.28),h),q(Math.min(L,u+.28),-h),q(u+.02,-h)],[0,s,0]);put([q(0,h,-.3),q(L,h,-.3),q(L,-h,-.3),q(0,-h,-.3)],[0,-1,0]);for(const s of [-1,1])put([q(0,h*s,.02),q(L,h*s,.02),q(L,h*s,-.3),q(0,h*s,-.3)],[f.n[0]*s,0,f.n[1]*s])})
    const l=[],r=[];for(let u=.8;u<L;u+=2.35)for(const s of [-1,1]){r.push([q(u,s*h,-.1),q(u,s*h,1.1)]);if(u>2)l.push([n.at(f,u,-2,s*1.05),q(u,s*1.05,-.25)],[n.at(f,u,.6,s*1.05),q(u+1.1,s*1.05,-.3)],[n.at(f,u,.6,s*1.05),q(u-1.1,s*1.05,-.3)]);if(s>0&&u>2)l.push([q(u,-1.3,-.4),q(u,1.3,-.4)],[n.at(f,u,.4,-1.05),q(u,1.05,-.5)])}beams(l,.24,'#75695b');beams(r,.17,'#8a7f6f');beams([-1,1].flatMap(s=>[.5,1.08].map(d=>[q(0,s*h,d),q(L,s*h,d)])),.13,'#8a7f6f')
  })
  const road=(list,w,ink,kind=EARTH)=>loose(ink,kind,()=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),c=Math.max(1,Math.ceil(f.long/3.5));for(let j=0;j<c;j++){const q=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+.14,z]},a=f.long*j/c-(j?0:w/3),b=f.long*(j+1)/c+(j<c-1?0:w/3);k.quad(q(a,w/2),q(b,w/2),q(b,-w/2),q(a,-w/2))}}})
  for(const p of [[[2.7,-52],[2.4,-57.6],[2.6,-78],[7,-85],[34,-110],[45,-116]],[[3,-57],[12,-52.5],[31,-43],[39,-31],[47.5,-7],[51,3],[51,11],[47,20],[42,27],[22,46],[-2,65],[-27,78],[-44,61],[-59,40],[-74,12],[-78.5,7],[-78,-4],[-68,-37],[-12,-53.5],[3,-58]]])road(p,2.4,'#b4a88f');n.hedge([[-66,-34],[-58,-39.4],[-12,-50.6],[.6,-53]],2,{h:.9,w:.8});n.hedge([[5,-53.6],[8,-54]],2,{h:.9,w:.8})
  person(3,-44,2.9,'#8c2f2a');person(1,-18,YARD,'#2f4f78');person(6,-12,YARD,'#d8d2c2');person(-3,-6,YARD,'#6d7a3c');person(-10,-54,ground(-10,-54),'#35608a')
  // Reeds on the shore, water lilies near the wall.
  loose('#7f8f4a',LEAVES,()=>{for(let i=0;i<POND.length;i++){const p=POND[i],q=POND[(i+1)%POND.length],l=dist(p,q);for(let u=k.roll();u<l;u+=.8+k.roll()*1.6){const x=mix(p[0],q[0],u/l)+(k.roll()-.5),z=mix(p[1],q[1],u/l)+(k.roll()-.5);if(Math.abs(x-3)<2.5&&z<-45)continue;k.beam([x,-.2,z],[x+(k.roll()-.5)*.3,.7+k.roll()*.9,z+(k.roll()-.5)*.3],.06)}}})
  const clear=(x,z)=>wet(x,z)||far(POND,x,z)<4&&Math.abs(x)<90||Math.abs(x-3)<4&&z>-90&&z<-45||town.houses.some(q=>dist(q.rings[0][0],[x,z])<11)
  const plant=(x,z,h,kind)=>{if(!clear(x,z))tree(x,z,h,kind)};for(const [x,z,h] of [[-9,-56,17],[-14,-57,15],[-5,-60,16],[14,-60,18],[22,-55,17],[33,-50,16],[-30,-62,12]])tree(x,z,h,'crown')
  // The wood between pond and railway, and the trees of the park.
  for(let i=0;i<150;i++){const t=k.roll(),s=8+k.roll()*34,[x,z]=t<.45?[mix(-25,50,t/.45)+s*.65,mix(82,24,t/.45)+s*.75]:[50+s,mix(24,-40,(t-.45)/.55)];if(x*.77+z*.64<74+k.roll()*3)plant(x,z,11+k.roll()*8,k.roll()<.5?'crown':'round')}
  for(let i=0;i<330;i++){const e=k.roll()*6.283,r=85+Math.sqrt(k.roll())*330;plant(Math.cos(e)*r,Math.sin(e)*r,8+k.roll()*7,k.roll()<.5?'crown':'round')}
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-9,clear:(x,z)=>Math.abs(x)<78&&z>-52&&z<76&&(wet(x,z)||far(POND,x,z)<3),tree,trees:260,street:'#a8a196',ground:'#8d9a62',roofs:[['#a4583f'],['#5b5d61'],['#8a5a4a'],['#6a6460']].map(([i])=>[i,SLATE]),walls:['#b58a72','#a87a62','#dcd6c8','#c3a288','#b39a84']})
}

export const castle={
  id:'beersel',name:['Beersel Castle','Kasteel van Beersel'],place:['Belgium','Belgien'],spot:[4.29994,50.76558],zero:38,dem:'beersel',usual:2025,seed:1300,reach:170,sea:{y:0,ink:'#4a5440'},
  soil:{uGrass:'#6f8d40',uDry:'#87944c',uSoil:'#82765a',uRock:'#7f7768',uTree:'#4a6030'},sun:[215,42],air:['#8bb3d2','#dfe6e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The castle after its restoration in the twentieth century, with the ruined wall on the eastern side.','Die Burg nach ihrer Wiederherstellung im 20. Jahrhundert, mit der verfallenen Mauer auf der Ostseite.']]],
  home:[[-5,17,-5],280,6,82],cover:[[-5,18.5,-5],280,9,84],mini:{view:[[-2,12,-6],235,24,125],foot:-1.4},
  sights:[
    [['Across the pond from the south-east','Über den Teich von Südosten'],[0,16,-4],128,3,62],[['Bridge and gate','Brücke und Tor'],[2,13,-32],352,3,34],[['Court from the southern tower','Hof vom Südturm'],[-6,9,-16],176,25,21],[['Southern tower and ruined wall','Südturm und verfallene Mauer'],[-1,8,4],20,16,30],
    [['Covered walk','Wehrgang'],[-13,9,1],70,10,24],[['Roofs and turrets','Dächer und Türmchen'],[-20,26,-12],100,14,26],[['Castle from the air','Burg aus der Luft'],[-2,8,-4],215,38,130]
  ],
  cuts:[],story:[
    ['Godfrey of Hellebeek built the castle between 1300 and 1310, with leave of the duke of Brabant, to guard the way to Brussels. In 1356 and 1357 it was damaged in the war over the succession in Brabant and soon repaired.','Gottfried von Hellebeek baute die Burg zwischen 1300 und 1310 mit Erlaubnis des Herzogs von Brabant, um den Weg nach Brüssel zu schützen. 1356 und 1357 wurde sie im Krieg um die Erbfolge in Brabant beschädigt und bald ausgebessert.'],
    ['In 1363 Jan van Witthem married the heiress Maria van Stalle. His family held Beersel for seven generations, until 1591.','1363 heiratete Jan van Witthem die Erbin Maria van Stalle. Seine Familie besaß Beersel sieben Generationen lang, bis 1591.'],
    ['Beersel stood by Maximilian of Austria when Brussels rose against him. In 1489 troops from the city took and burnt the castle. After the war Brussels had to rebuild it.','Beersel hielt zu Maximilian von Österreich, als Brüssel sich gegen ihn erhob. 1489 nahmen Truppen aus der Stadt die Burg ein und brannten sie nieder. Nach dem Krieg musste Brüssel sie wieder aufbauen.'],
    ['From the eighteenth century nobody lived here, and from 1818 the castle served as a cotton factory. In 1928 it was given to a league of friends of the castle, which had it restored.','Seit dem 18. Jahrhundert wohnte hier niemand mehr, ab 1818 diente die Burg als Baumwollfabrik. 1928 ging sie als Geschenk an einen Verein von Freunden der Burg, der sie wiederherstellen ließ.']
  ],
  themes:[],
  sources:[['Historiek: the castle of Beersel (Dutch)','https://historiek.net/het-kasteel-van-beersel/11769/'],['Eupedia: Beersel Castle','https://www.eupedia.com/belgium/beersel.shtml'],['CastlesWorld: Beersel Castle','https://www.castlesworld.com/castles/beersel-castle.php'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, pond, paths and houses follow the outlines in OpenStreetMap. Heights, windows and arrow slits were worked out from four photographs solved together with that plan. They agree within about one metre. The insides of the towers, the cellar in the court and the planting are simplified.','Burg, Teich, Wege und Häuser folgen den Umrissen in OpenStreetMap. Höhen, Fenster und Schießscharten wurden aus vier Fotografien bestimmt, die gemeinsam mit diesem Plan ausgewertet wurden. Sie stimmen auf etwa einen Meter überein. Das Innere der Türme, der Keller im Hof und die Bepflanzung sind vereinfacht.'],
  land,build
}
