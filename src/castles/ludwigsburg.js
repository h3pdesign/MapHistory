import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,TILES,within,frame} from './kit.js'

// Two palaces face each other over a long court, with side wings, galleries, two chapels, theatre and festival building between them. Outlines and
// heights of eaves, mansards and ridges come from the survey and the surface model, every front from photographs. The court lies at 0, the garden in
// the south at 4.6 and the one in the north at -4.
const YELLOW='#efdb9f',GREY='#e4dfce',JOINT='#cdc7b4',ROOF='#6b5145',RIM='#4b3d38',FRAME='#94603f',SAND='#a89a84',GOLD='#d9ab3b',COPPER='#7fb3a4',LEAD='#8d979b',IRONS='#4f8f83',GARDEN=4.6
const face=(b,i)=>F(b[i],b[(i+1)%4]),W=0,S=1,E=2,N=3
// Houses by their corners: north-west, south-west, south-east, north-east.
const NEW=[[-50.6,70.1],[-49.6,93.6],[64,90.05],[63.2,66.5]],PW=[[-70.1,64.7],[-68.3,95.8],[-49.8,95.2],[-50.9,64.1]],PE=[[63,60.4],[64,91.4],[82.7,90.8],[81.8,59.8]],
  OLD=[[-25.45,-107.1],[-24.55,-90.2],[24.2,-94.6],[23.3,-111.5]],ATTIC=[[-12.6,-108.27],[-11.6,-91.37],[11,-93.4],[10.35,-110.33]],
  ORDER=[[-43.9,-88.8],[-42.45,-55.3],[-27.85,-55.8],[-29.2,-90.05]],GIANTS=[[28.4,-95.2],[29.9,-59.25],[44.8,-59.7],[43.3,-96.5]],
  KW=[[-46.6,-37],[-45.9,-19.2],[-27.3,-19.8],[-28,-37.6]],KE=[[31.65,-41],[32.45,-22.9],[50.9,-23.4],[50.1,-41.8]],KWN=[[-46.4,-48.6],[-46,-37],[-28.7,-37.6],[-29.2,-49.2]],KEN=[[31.9,-52.2],[32.4,-41],[49.5,-41.7],[49.05,-52.7]],
  KWS=[[-45,-19.3],[-44.4,-4.5],[-32.4,-4.9],[-32,-19.7]],KES=[[37,-22.9],[37.6,-8.1],[50.6,-8.3],[49.95,-23.3]],FEAST=[[-73.8,-28.4],[-72.5,2.7],[-54.15,1.9],[-55.3,-29.15]],STAGE=[[59.4,-41.1],[60.8,-3.1],[79.7,-3.9],[78.1,-41.9]],
  LINKNW=[[-48.5,-92.8],[-48.1,-88.4],[-24.5,-90.5],[-24.9,-94.9]],HUNT=[[-61.4,-95.5],[-60.4,-82.7],[-47.9,-83.8],[-49,-96.5]],LINKNE=[[23.9,-99.7],[24.2,-94.9],[48.5,-97.1],[48,-101.6]],GAMES=[[47.7,-105.2],[48.9,-92.6],[60.6,-93.6],[59.4,-106.3]],
  LINKW=[[-54.5,-9],[-54.3,-4],[-44.3,-4.4],[-44.5,-9.4]],LINKE=[[50.4,-13.4],[50.6,-8.4],[60.5,-8.8],[60.3,-13.8]],GALW=[[-39,-4.7],[-37,69.5],[-28.9,69.3],[-31.4,-4.9]],GALE=[[38.4,-8],[40.2,67.1],[48.5,66.9],[46.7,-8.1]]
const near=(x,z)=>x>-118&&x<119&&z>-120&&z<128

const tools=k=>{
  const m=carpenter(k,{stone:GREY,trim:GREY,roof:ROOF,bar:FRAME}),{loose,block}=m
  /** A mansard: `list` gives steps inwards from the wall and their heights. */
  const mansard=(ring,list,ink=ROOF)=>{const R=list.map(([d])=>grow(ring,-d));for(let i=1;i<R.length;i++){const dark=list[i][0]-list[i-1][0]<.3;k.using({ink:dark?RIM:ink,kind:dark?PLAIN:TILES},()=>ring.forEach((_,j)=>{const n=(j+1)%ring.length,y=list[i-1][1],h=list[i][1];k.quad([R[i-1][j][0],y,R[i-1][j][1]],[R[i-1][n][0],y,R[i-1][n][1]],[R[i][n][0],h,R[i][n][1]],[R[i][j][0],h,R[i][j][1]])}))}
    const y=list.at(-1)[1];k.using({ink:RIM,kind:PLAIN},()=>k.polygon(R.at(-1).map(([x,z])=>[x,y,z])))}
  /** A hipped roof with a ridge over a house of four corners. */
  const hipped=(ring,eave,brk,top,{over=.55}={})=>{const l=i=>Math.hypot(ring[i][0]-ring[(i+1)%4][0],ring[i][1]-ring[(i+1)%4][1]),half=Math.min(l(0),l(1))/2;mansard(ring,[[-over,eave-.1],[.5,eave+.75],[1.9,brk-.75],[1.75,brk-.4],[1.95,brk-.35],[half-.25,top]])}
  /** A window with a moulded frame and many panes. Hoods: 'arch' a round pediment with an ornament, 'ears' a straight cornice, 'plain' only a frame. */
  const window=(g,c,y,w,h,{hood='plain',kind='rect',back='pane',deep=.3,sill=true,rail}={})=>{const t=.2,top=y+h;loose(GREY,PLAIN,()=>{if(kind==='rect'){for(const s of [-1,1])block(g,c+s*(w/2+t/2)-t/2,c+s*(w/2+t/2)+t/2,y,top+t,.12);block(g,c-w/2,c+w/2,top,top+t,.12)}else m.arch(g,c,y,top-w/2,w/2,t,.12,8);if(sill)block(g,c-w/2-.3,c+w/2+.3,y-.2,y,.2)
        if(hood==='ears'){for(const s of [-1,1])block(g,c+s*(w/2+.2)-.16,c+s*(w/2+.2)+.16,top+.15,top+.6,.22);block(g,c-w/2-.5,c+w/2+.5,top+.6,top+.82,.36)}
        if(hood==='arch'){block(g,c-w/2-.35,c+w/2+.35,top+t,top+.55,.14);const P=(q,r,o)=>spot(g,c+Math.sin(q)*r*1.12,o,top+.55+Math.cos(q)*r*.85),r=w/2+.45;for(let i=0;i<6;i++){const a=-1.4+i*.467,b=a+.467;k.beam(P(a,r,.17),P(b,r,.17),.34,.17)}k.polygon(Array.from({length:7},(_,i)=>P(-1.45+i*.483,r-.1,.09)).reverse());k.cone(...g.at(c,.1),.3,.12,top+.7,top+1.25,6);for(const s of [-1,1])k.beam(spot(g,c+s*.2,.16,top+.95),spot(g,c+s*.58,.16,top+.75),.12,.2)}
        if(hood==='key')block(g,c-.16,c+.16,top,top+.5,.24)})
    if(back==='pane')loose(FRAME,PLAIN,()=>{const n=w>1.7?4:3,r=Math.round(h/.62),e=kind==='rect'?0:w*.22;for(let i=0;i<=n;i++){const u=c-w/2+w*i/n;block(g,Math.max(c-w/2,u-.035),Math.min(c+w/2,u+.035),y,top-(i===0||i===n?w*.5*(kind==='round'):e*.4),-deep+.12,-deep+.02)}for(let i=0;i<r;i++)block(g,c-w/2,c+w/2,y+h*i/r-(i?.03:0),y+h*i/r+.05,-deep+.11,-deep+.02)})
    if(rail)loose(IRONS,IRON,()=>{for(let i=0;i<=6;i++)k.beam(spot(g,c-w/2+w*i/6,.1,y),spot(g,c-w/2+w*i/6,.1,y+.85),.04);block(g,c-w/2,c+w/2,y+.82,y+.9,.14,.06)})
    return [g.at(c),y,kind,w,h,deep,back]}
  /** A flat pillar with foot and capital over all storeys. */
  const pilaster=(g,c,y0,y1,w=.9,o=.18,gold)=>{loose(GREY,PLAIN,()=>{block(g,c-w/2-.1,c+w/2+.1,y0,y0+.55,o+.08);block(g,c-w/2,c+w/2,y0+.55,y1-1.1,o);block(g,c-w/2-.06,c+w/2+.06,y1-1.2,y1-1.08,o+.08);block(g,c-w/2-.14,c+w/2+.14,y1-.16,y1,o+.16)});loose(gold?'#b98a3a':GREY,PLAIN,()=>{block(g,c-w/2-.02,c+w/2+.02,y1-1.08,y1-.16,o+.1);for(const s of [-1,1])k.cone(...spot(g,c+s*w*.42,o+.1,0).filter((_,i)=>i!==1),.14,.2,y1-.5,y1-.16,6)})}
  const string=(g,y,h,o,ink=GREY,a=0,b=g.long)=>loose(ink,PLAIN,()=>block(g,a,b,y,y+h,o))
  const cornice=(g,y,a=0,b=g.long)=>loose(GREY,PLAIN,()=>{block(g,a,b,y-1.15,y-.95,.12);block(g,a,b,y-.5,y-.28,.24);block(g,a-.1,b+.1,y-.28,y-.02,.5)})
  /** A white dormer with a curved hood on the lower slope of a mansard. */
  const dormer=(g,c,y,{w=1.5,h=1.25,back=.75,deep=2.2,small}={})=>{const q=g.part(c-w/2,c+w/2,-back),l=q.long,z=y+h+.5;k.using({ink:GREY,kind:PLAIN},()=>k.solid([q.at(0),q.at(l),q.at(l,-deep),q.at(0,-deep)],y-.25,z,{openings:[[q.at(l/2),y+.2,small?'ring':'round',small?.62:.8,small?.8:h,.16,'pane']]}));loose(GREY,PLAIN,()=>{for(let i=0;i<4;i++){const P=j=>{const s=j/2-1;return spot(q,l/2+s*(l/2+.2),.06,z+.34*Math.cos(s*1.5)**2)};k.beam(P(i),P(i+1),.42,.14)}for(const s of [0,l])k.cone(...q.at(s,.02),.16,.07,y-.1,y+.5,5)})
    loose(ROOF,PLAIN,()=>k.polygon([spot(q,-.12,.18,z+.12),spot(q,l+.12,.18,z+.12),spot(q,l,-deep-.3,z+.45),spot(q,0,-deep-.3,z+.45)]));if(!small)loose(FRAME,PLAIN,()=>{block(q,l/2-.03,l/2+.03,y+.2,y+.1+h,-.04,-.12);block(q,l/2-.4,l/2+.4,y+.75,y+.81,-.04,-.12)})}
  const stack=(x,z,turn,y,top,{l=1.6,w=1,rod}={})=>{const g=frame(x,z,turn);loose(GREY,PLASTER,()=>{k.box(g,l,w,y,top-.35);k.box(g,l+.35,w+.35,top-.35,top-.1);k.box(g,l*.8,w*.8,top-.1,top+.1)});if(rod)loose('#5d6a69',PLAIN,()=>{k.cone(x,z,.2,.3,top+.1,top+.45,7);k.cone(x,z,.3,.1,top+.45,top+.8,7);k.cone(x,z,.04,.02,top+.8,top+3.6,4)})}
  /** The wall of a front: grey with joints below the belt, yellow above, with the windows cut out. */
  const wall=(g,{eave,belt=5.6,low=-.4,ink=YELLOW,below=GREY,joints=true,list=[],crown=true,gaps=[]})=>{for(const [c,a,b] of [[below,low,belt],[ink,belt,eave]])if(b>a)k.using({ink:c,kind:PLASTER},()=>front(k,g,[[0,a],[g.long,a],[g.long,b],[0,b]],list.filter(q=>q[1]>=a&&q[1]<b)));string(g,belt-.2,.35,.16);if(low<belt)string(g,low,.75,.1);if(crown)cornice(g,eave)
    if(joints)loose(JOINT,PLAIN,()=>{const cut=list.filter(q=>q[1]<belt).map(q=>{const u=(q[0][0]-g.at(0)[0])*g.d[0]+(q[0][1]-g.at(0)[1])*g.d[1];return [u-q[3]/2-.2,u+q[3]/2+.2,q[1]-.25,q[1]+q[4]+.25]}).sort((a,b)=>a[0]-b[0]);for(let y=Math.max(low+1.05,.65);y<belt-.4;y+=.55){let a=0;for(const [p,q,y0,y1] of cut)if(y>y0&&y<y1){if(p>a)block(g,a,p,y,y+.04,.015);a=q}if(a<g.long)block(g,a,g.long,y,y+.04,.015)}})}
  /** Balustrade with figures and vases by turns. */
  const crownwork=(g,a,b,y,us,{h=1.15,o=-.1,size=2.1}={})=>{m.balustrade(g,a,b,y,{h,every:g.long,step:.5,out:o,ink:GREY,pier:.1});us.forEach((u,i)=>{const [x,z]=g.at(u,o);loose(GREY,PLAIN,()=>k.box(frame(x,z,g.turn),.9,.6,y,y+h+.12));i%2?m.vase(x,y+h+.12,z,size*.62,{ink:SAND}):m.figure(x,y+h+.12,z,size,{ink:SAND,turn:g.turn+90,arm:i%4===0})})}
  const arms=(g,c,y,w,o=.3)=>{loose(GREY,PLAIN,()=>{const P=(i,q)=>spot(g,c+Math.cos(i*.628)*w*.95,q,y+Math.sin(i*.628)*w*1.1);k.polygon(Array.from({length:10},(_,i)=>P(i,o)));for(let i=0;i<10;i++){k.quad(P(i,0),P(i+1,0),P(i+1,o),P(i,o));k.beam(P(i,o),P(i+1,o),.14*w,.2*w)}});loose(GOLD,PLAIN,()=>{const p=[[-1,.6],[-.75,-.4],[0,-.95],[.75,-.4],[1,.6],[0,.8]];k.polygon(p.map(([a,b])=>spot(g,c+a*w*.6,o+.06,y+b*w*.6)));for(let i=-1;i<2;i++)k.cone(...g.at(c+i*w*.4,o),.1*w,.04,y+w*.85,y+w*1.25,5)})}
  return {...m,mansard,hipped,window,pilaster,string,cornice,dormer,stack,wall,crownwork,arms}
}

function openings(k,ground,data){
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!near(x,z)||x>70&&z<0)
  data.forEach((b,i)=>{if(i>14&&i!==20||i===12||i===13)b.skip=true})
  const {window,loose,block}=tools(k),list=[]
  data[8].skip=true;for(const r of [[[-29,-92],[-39,70],[49,68],[30,-95]],[[-113,-2],[-113,65],[-38,68],[-38,-6]],[[47,-12],[48,68],[82,60],[119,58],[119,-6]],[[-50,92],[-50,112],[64,110],[64,88]]])pave(data,r)
  // The orangery on the east side, an arcade with a balustrade.
  const g=F([84.6,-5.6],[118.4,-6.3]);for(let i=0;i<8;i++)list.push([g.at(2.9+i*4.06),.05,'round',2.5,4.1,1,'dark'])
  // The kitchen building at the street.
  for(const [g,n] of [[F([-120.4,-98],[-117.5,-51.5]),10],[F([-100.7,-52.4],[-103,-90.4]),8],[F([-117.4,-51.4],[-102.5,-52.4]),3]])for(let j=0;j<n;j++)for(const y of [-1.6,1.9])list.push(window(g,(j+.5)*g.long/n,y,1.1,1.9,{sill:false}))
  return list
}

function more(k,ground,p,data){
  const t=tools(k),flat=(ring,y0,y1,ink=YELLOW,o)=>k.using({ink,kind:PLASTER},()=>k.solid(ring,y0,y1,o))
  newPalace(k,t);oldPalace(k,t,flat);chapels(k,data)
  sides(k,t,flat);galleries(k,t);court(k,t,p);gardens(k,t,p,ground)
}

/** The two chapels: a hall under a hipped roof with round apses, tall windows, round ones above them, and flat pillars between. */
function chapels(k,data){
  const {loose,block,oval,arch}=tools(k),boxes=[KW,KE,KWN,KEN,ORDER,GIANTS],foot=i=>data[i].foot[0],WEST=[[-60.3,-58.4],[-60,-43.1],[-46.1,-43.4],[-46.7,-58.9]],EAST=[[48.7,-64],[49.2,-48.8],[67,-48.9],[66.6,-64.2]]
  // Each part: its outline, its eaves and the ridge of its roof, from the outer end to the hall.
  const parts=[[WEST,17.2,[-55.5,-50.7],[-52.5,-50.9],23.5],[EAST,17.2,[56.7,-56],[60.8,-56.2],23.6],[[...foot(17).slice(1,-1)].reverse(),17.2,[-54.8,-43],[-54.6,-49],21.4],[[...foot(18).slice(0,-1)].reverse(),17.2,[-55.4,-58.4],[-55,-52],21.4],
    [[...foot(19).slice(0,29)].reverse(),17.2,[61,-49.6],[60.6,-55],21.6],[[...foot(19).slice(36,64)].reverse(),17.2,[60.6,-63.4],[60.4,-57],21.6],[[[70.5,-49],[72.6,-49.3],[74.6,-50.4],[76,-52.2],[76.7,-54.4],[76.7,-56.8],[76,-59],...foot(19).slice(64,85).reverse()],17.2,[70.6,-56.4],[63,-56.2],21.5],
    [[...foot(15).slice(9+3),...foot(15).slice(0,9)].reverse(),16.2,[-69.9,-50.2],[-56,-50.7],21]]
  // An apse ends in the middle of the hall.
  const apse=i=>i>1&&i<7;parts.forEach((p,i)=>{if(apse(i))p[0]=[...p[0],p[3]]})
  const rings=[...parts.map(p=>p[0]),foot(20)],up=(...q)=>{const [a,b,c]=q,n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(n>0?q:q.reverse())}
  parts.forEach(([r,y,a,b,h],j)=>{
    k.using({ink:YELLOW,kind:PLASTER},()=>k.solid(r,-4.6,y));for(const [d,y0,y1] of [[.14,y-1.5,y-1.25],[.2,y-.75,y-.4],[.45,y-.4,y+.02]])loose(GREY,PLAIN,()=>k.solid(grow(r,d),y0,y1))
    // Every edge of the eaves rises to the nearer end of the ridge.
    const e=grow(r,.55).slice(0,apse(j)?-1:undefined),near=p=>!(apse(j)&&(p===e[0]||p===e.at(-1)))&&Math.hypot(p[0]-a[0],p[1]-a[1])<Math.hypot(p[0]-b[0],p[1]-b[1])?a:b,P=q=>[q[0],h,q[1]]
    k.using({ink:ROOF,kind:TILES},()=>e.forEach((p,i)=>{const q=e[(i+1)%e.length],m=near(p),n=near(q),A=[p[0],y,p[1]],B=[q[0],y,q[1]];m===n?up(A,B,P(m)):up(A,B,P(n),P(m))}))})
  for(const r of rings.slice(0,-1)){const len=r.map((p,j)=>Math.hypot(r[(j+1)%r.length][0]-p[0],r[(j+1)%r.length][1]-p[1])),all=len.reduce((a,b)=>a+b),on=s=>{s=(s+all)%all;let j=0;while(s>len[j]){s-=len[j];j=(j+1)%r.length}const a=r[j],b=r[(j+1)%r.length],q=s/len[j];return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]}
    const n=Math.round(all/4.1);for(let i=0;i<n;i++)for(const [d,w] of [[0,.85],[.5,.3]]){const s=(i+d)*all/n,a=on(s-w),b=on(s+w);if(Math.hypot(a[0]-b[0],a[1]-b[1])<w*1.9)continue;let g=F(a,b);if(within(r,...g.at(w,.5)))g=F(b,a);const m=on(s),out=Math.max(0,(m[0]-g.at(g.long/2)[0])*g.n[0]+(m[1]-g.at(g.long/2)[1])*g.n[1]);if(out>.13)continue;if(out>.02)g=F(g.at(0,out),g.at(g.long,out));if([-.4,g.long/2,g.long+.4].some(u=>[...rings,...boxes].some(q=>q!==r&&within(q,...g.at(u,.3)))||within(r,...g.at(u,.9))))continue
      const c=g.long/2;if(d){loose(GREY,PLAIN,()=>{block(g,c-.35,c+.35,-3,15.7,.16);block(g,c-.45,c+.45,14.8,15.7,.28)});continue}
      for(const [y,h,e] of [[1.2,2,.55],[6.4,4.2,.7]]){loose('#39424a',GLASS,()=>k.polygon([[-e,y],[e,y],[e,y+h],[e*.6,y+h+e*.35],[0,y+h+e*.48],[-e*.6,y+h+e*.35],[-e,y+h]].map(([u,v])=>spot(g,c+u,.1,v))));loose(GREY,PLAIN,()=>{for(const q of [-1,1])block(g,c+q*(e+.1)-.1,c+q*(e+.1)+.1,y,y+h,.2);arch(g,c,y+h-e*.45,y+h-e*.45,e,.2,.2,6,28,152);block(g,c-e-.3,c+e+.3,y-.22,y,.26)});loose(FRAME,PLAIN,()=>{for(const q of [-.33,.33])block(g,c+e*q-.03,c+e*q+.03,y,y+h+.2,.15);for(let v=y+.7;v<y+h;v+=.7)block(g,c-e,c+e,v,v+.05,.15)})}
      oval(F(g.at(0,.09),g.at(g.long,.09)),c,13.6,.75,.75,{ink:GREY})}}
}

/** Even places for n windows on a front, m metres free at both ends. */
const even=(g,n,m=0)=>Array.from({length:n},(_,i)=>m+(i+.5)*(g.long-2*m)/n)

function newPalace(k,t){
  const {window,wall,pilaster,mansard,dormer,crownwork,arms,string,loose,block,stack,figure,vase,balustrade}=t,roof=[[-.55,17.3],[.5,18.1],[2,20.1],[1.85,20.5],[2.05,20.55],[7,24]]
  mansard(NEW,[...roof,[11.3,19.6]]);mansard(PW,[...roof.slice(0,5),[6.4,23.2],[8.9,18.8]]);mansard(PE,[...roof.slice(0,5),[6.4,23.2],[8.9,18.8]])
  const strip=(g,us,y0,y1,w=1.1)=>loose(GREY,PLAIN,()=>{for(const u of us)block(g,Math.max(0,u-w/2),Math.min(g.long,u+w/2),y0,y1,.05)})
  // Court side: an arcade, the state rooms with round hoods, and a lower storey above.
  const c=face(NEW,N),X=x=>(63.2-x)*c.long/113.8,at=[58.8,54,49.1,44.3,39.4,34.55,29.7,24.85,20,-8.2,-13.05,-17.9,-22.75,-27.6,-32.5,-37.3,-42.2,-47].map(X),list=[]
  for(const u of at){list.push(window(c,u,.05,2.6,4.35,{kind:'round',back:'dark',deep:1.6,sill:false}),window(c,u,6.95,1.5,2.75,{hood:'arch'}),window(c,u,13,1.5,2.2,{hood:'ears'}));dormer(c,u,18.35)}
  for(const [a,b] of [[0,X(18.3)],[X(-6.4),c.long]]){const g=c.part(a,b),own=list.filter(q=>{const u=(q[0][0]-c.at(0)[0])*c.d[0]+(q[0][1]-c.at(0)[1])*c.d[1];return u>a&&u<b});wall(g,{eave:17.35,list:own});string(g,11.75,.25,.12);strip(g,[0,...at.filter(u=>u>a&&u<b).flatMap(u=>[u-a+2.42])],5.9,16.3)}
  // The bow in the middle with its porch, and the attic with figures.
  const bow=[[18.35,68.6],[18.2,66],[13,66.2],[8.8,64.6],[2.9,64.8],[-1.1,66.7],[-6.3,66.9],[-6.4,69.5]],top=18.55
  k.using({ink:GREY,kind:PLAIN},()=>k.solid([...bow,[-6.3,72],[18.3,71.2]],17.2,top,{top:[LEAD,PLAIN]}))
  for(let i=0;i<7;i++){const g=F(bow[i],bow[i+1]),mid=i===3,l=[],u=g.long/2;if(i>0&&i<6){l.push(mid?window(g,u,.05,2.6,4.6,{kind:'round',back:'dark',deep:1.6,sill:false}):window(g,u,.05,2.4,4.3,{kind:'round',back:'dark',deep:1.6,sill:false}),mid?window(g,u,6.5,2,4,{kind:'round',hood:'none'}):window(g,u,6.95,1.4,2.75,{hood:'arch'}),window(g,u,13.2,1.45,2.2,{hood:'ears'}))}wall(g,{eave:17.35,list:l})
    if(i>0&&i<6){for(const s of [.42,g.long-.42])pilaster(g,s,5.95,16.4,.8);crownwork(g,0,g.long,top,mid?[.3,g.long-.3]:[i===1?.3:g.long-.3],{o:.15,h:1.2})}if(mid)arms(g,u,12.1,.95)}
  {const P=[[2.75,64.8],[2.75,59.7],[4.2,59.05],[7.2,58.95],[8.7,59.6],[8.75,64.6]],o=[];for(let i=0;i<5;i++){const g=F(P[i+1],P[i]);if(i===2||g.long>4)o.push([g.at(g.long/2),.35,'round',i===2?2.1:2.8,4.2,.6,'open'])}k.using({ink:GREY,kind:PLASTER},()=>k.solid(P,-.3,5.5,{openings:o,top:[LEAD,PAVING]}))
    loose(GREY,PLAIN,()=>{for(const [x,z] of [[3.1,59.1],[4.2,58.7],[7.3,58.6],[8.4,59.1]])k.column(x,z,.24,.05,4.9)});for(let i=0;i<5;i++){const g=F(P[i+1],P[i]);string(g,5.15,.4,.3);balustrade(g,0,g.long,5.5,{h:1,every:9,step:.35,out:.05,ink:GREY})}
    for(const x of [3.1,8.4]){loose(GREY,PLAIN,()=>k.box(frame(x,59.5,0),1,1,5.5,6.8));figure(x,6.8,59.5,2.9,{ink:'#efece2',turn:0,arm:true})}
    // Curved balustrades with vases on both sides of the porch.
    for(const s of [-1,1]){const q=[[s*3.1+5.7,59.3],[s*5+5.7,57.6],[s*7.4+5.7,56.2],[s*10+5.7,55.4]];for(let i=1;i<4;i++)balustrade(s>0?F(q[i-1],q[i]):F(q[i],q[i-1]),0,Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]),0,{h:1,every:9,step:.4,ink:GREY});for(const [i,h] of [[0,2],[3,1.5]]){const [x,z]=q[i];loose(GREY,PLAIN,()=>k.box(frame(x,z,0),.8,.8,0,1.3));i?vase(x,1.3,z,h,{ink:GREY}):figure(x,1.3,z,h,{ink:'#efece2',turn:0})}}}
  // Pavilions: great pilasters at the corners and in the middle, windows in pairs.
  for(const B of [PW,PE])for(const i of [N,S,W,E]){const g=face(B,i),end=i===N||i===S,n=end?2:4,l=[],south=i===S,low=south?GARDEN-.4:i===N?-.4:-.4,w=g.long/n;for(let a=0;a<n;a++)for(const s of [-1,1]){const u=(a+.5)*w+s*w*.19;if(i===(B===PW?E:W)&&u>(B===PW?1.5:20)&&(B===PW?g.long-u>5.5&&u>2:0))continue;if(i===N)l.push(window(g,u,1.2,1.4,2.45));l.push(window(g,u,6.8,1.45,2.8,{hood:south?'arch':'plain'}),window(g,u,12.9,1.4,2.15,{hood:south?'ears':'plain'}));dormer(g,u,18.35)}
    wall(g,{eave:17.35,list:l,low,joints:i===N});string(g,11.4,.22,.1);for(let a=0;a<=n;a++)pilaster(g,Math.min(g.long-.85,Math.max(.85,a*w)),south?GARDEN:5.95,16.4,a%n?1.2:1.6,.22);if(!south)for(let a=0;a<=n;a++)loose(GREY,PLAIN,()=>block(g,Math.max(0,a*w-.95),Math.min(g.long,a*w+.95),-.4,5.6,.25))}
  for(const [x,z] of [[-60,80],[73,75.7]])stack(x-7,z-9,-2,21,24.6,{l:1.4});for(const [x,z] of [[-63.5,69.5],[-55.5,91],[68,65.6],[77.6,85.4]])loose('#5d6a69',PLAIN,()=>{k.cone(x,z,.25,.3,22.8,23.6,7);k.cone(x,z,.05,.02,23.6,27,4)})
  // Garden side: two storeys over the terrace, the hall in the middle bowed out.
  const d=face(NEW,S),wing=(a,b)=>{const g=d.part(a,b),us=even(g,7),l=[];for(const u of us){l.push(window(g,u,6.4,1.5,3.1,{hood:'arch'}),window(g,u,13,1.45,2.15,{hood:'ears'}));dormer(g,u,18.35)}wall(g,{eave:17.35,belt:GARDEN+1,low:GARDEN-.5,list:l,joints:false});string(g,11.9,.25,.12);strip(g,[0,...us.slice(1).map(u=>u-g.long/14),g.long],5.8,16.3,.7)};wing(0,30.9);wing(82,113.6)
  const Q=[[-18.7,93.2],[-18.65,94],[-2.6,93.6],[.9,96],[4.5,97.05],[9.2,96.9],[12.9,95.7],[16.4,93],[32.45,92.4],[32.4,91.6]];k.using({ink:GREY,kind:PLAIN},()=>k.solid([[-18.6,89.5],...Q.slice(1,9),[32.3,88]],17.2,top,{top:[LEAD,PLAIN]}))
  for(let i=0;i<9;i++){const g=F(Q[i],Q[i+1]),side=g.long>10,l=[],mid=i===4;if(i&&i<8){for(const u of side?even(g,3,.6):[g.long/2])l.push(window(g,u,mid?5.7:6.2,mid?1.9:1.6,mid?4.2:3.5,{kind:'round',hood:'none'}),window(g,u,12.8,1.45,2.5,{kind:side?'segment':'round',hood:'none'}));if(!mid)loose(GREY,PLAIN,()=>{for(const u of side?even(g,3,.6):[g.long/2])t.arch(g,u,10.3,10.3,1.05,.3,.3,8,20,160)})}
    wall(g,{eave:17.35,belt:GARDEN+1,low:GARDEN-.5,list:l,joints:false});if(i&&i<8){const w=side?(g.long-1.2)/3:g.long;for(const u of side?[.6,.6+w,.6+2*w,g.long-.6]:[.42,g.long-.42])pilaster(g,u,GARDEN+1.1,16.4,side?.95:.75);crownwork(g,0,g.long,top,side?[.5,.6+w,.6+2*w,g.long-.6]:[g.long/2],{o:.15,h:1.2})}}
  {const g=F(Q[4],Q[5]);arms(g,g.long/2,11.3,.8);loose(GREY,PAVING,()=>{for(let i=0;i<6;i++)block(g,-.4-i*.05,g.long+.4+i*.05,GARDEN-.3,GARDEN+1-i*.17,1.9+i*.36,-.1)})}
  // The bell roof over the hall and the flag of the state.
  mansard(arc(6.8,87.6,9.2,-2,358,20).map(([x,z])=>[x,(z-87.6)*.72+87.6]).reverse(),[[0,19.5],[1.2,21.3],[3,22.9],[5.4,24.6]]);loose('#e8e6df',PLAIN,()=>k.cone(6.4,86,.09,.05,24,30.5,6));loose('#f2c81e',PLAIN,()=>k.quad([6.4,29.4,86],[8.6,29.2,86.3],[8.6,28.6,86.3],[6.4,28.8,86]));loose('#23211f',PLAIN,()=>k.quad([6.4,30,86],[8.6,29.8,86.3],[8.6,29.2,86.3],[6.4,29.4,86]))
}

function oldPalace(k,t,flat){
  const {window,wall,pilaster,mansard,crownwork,arms,string,loose,block,stack,cupola,arch,oval,balustrade,cornice,vase,figure}=t,H=18.6,A=24
  k.using({ink:LEAD,kind:PLAIN},()=>k.solid(grow(OLD,-.35),17.5,H-.1))
  for(const i of [S,N,W,E]){const g=face(OLD,i),main=i===S||i===N,c=g.long/2,us=main?[-21.4,-17.1,-12.85,-8.55,-4.3,4.3,8.55,12.85,17.1,21.4].map(v=>v+c):[c-5.2,c,c+5.2],l=[]
    for(const u of us)l.push(window(g,u,1.1,1.45,2.35,{hood:'ears'}),window(g,u,6.75,1.5,2.75,{hood:'arch'}),window(g,u,12.7,1.4,2.2,{hood:'ears'}))
    if(main)l.push(window(g,c,i===N?-.5:.1,1.8,3.8,{sill:false}),window(g,c,6.3,2,3.4,{hood:'arch',sill:false}),[g.at(c),12.4,'ring',1.15,1.75,.35,'pane'])
    wall(g,{eave:H,belt:5.9,low:i===S?-.3:-4.6,list:l});loose(GREY,PLAIN,()=>{for(const s of [0,1])for(let y=6.2;y<17.2;y+=.56)block(g,s?g.long-1.7:0,s?g.long:1.7,y,y+.5,.1)})
    if(main){for(const s of [-1,1])pilaster(g,c+s*2.15,6.2,17,1.5,.25,true);loose(GREY,PLAIN,()=>{const P=q=>{const e=q/8*Math.PI*.72-Math.PI*.36;return spot(g,c+Math.sin(e)*4.2,.35,16.1+Math.cos(e)*4.3)};for(let q=0;q<8;q++)k.beam(P(q),P(q+1),.8,.4)});loose(YELLOW,PLAIN,()=>k.polygon(Array.from({length:9},(_,q)=>{const e=q/8*Math.PI*.72-Math.PI*.36;return spot(g,c+Math.sin(e)*4.1,.2,16.1+Math.cos(e)*4.2)}).reverse()));arms(g,c,17,1.25,.4)}
    const e=main?12.4:g.long;if(main){crownwork(g,.3,e,H,[.6,6.4,e-.8]);crownwork(g,g.long-e,g.long-.3,H,[g.long-e+.8,g.long-6.4,g.long-.6])}else crownwork(g,.3,g.long-.3,H,[c-4.5,c,c+4.5])}
  // Attic storey, its mansard, the clocks and the bell turret.
  for(const i of [S,N,W,E]){const g=face(ATTIC,i),c=g.long/2,l=[];for(const v of i===S||i===N?[-8.2,-4.1,0,4.1,8.2]:[-4,4])l.push(window(g,c+v,20.4,1.25,1.3));wall(g,{eave:A,belt:H,low:H,list:l,joints:false});for(const s of [.5,g.long-.5])loose(GREY,PLAIN,()=>block(g,s-.5,s+.5,H,23,.12))
    if(i===S||i===N){const q=g.part(c-2,c+2,.35);loose(YELLOW,PLASTER,()=>k.solid([q.at(0),q.at(4),q.at(4,-3.4),q.at(0,-3.4)],A-.2,27.3));loose(GREY,PLAIN,()=>{for(const s of [-1,1]){block(q,2+s*1.7-.32,2+s*1.7+.32,A-.2,27.3,.15);k.beam(spot(q,2+s*2.9,-.1,A+.1),spot(q,2+s*1.9,-.1,26.2),.4,.5);const P=j=>spot(q,2+s*(2.3-j*.575),.05,27.3+Math.sin(j/4*1.57)*1.15);for(let j=0;j<4;j++)k.beam(P(j),P(j+1),.7,.26)}k.polygon(Array.from({length:9},(_,j)=>spot(q,2-2.2+j*.55,.02,27.3+Math.sin(j/8*Math.PI)*1.05)).reverse())
        k.solid([q.at(.6),q.at(3.4),q.at(3.4,-3.2),q.at(.6,-3.2)],27.2,28.1)});const disc=(r,o,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:18},(_,j)=>spot(q,2+Math.cos(j*.349)*r,o,25.85+Math.sin(j*.349)*r))));disc(1.25,.1,GREY);disc(1.08,.13,i===S?'#f4f1e8':'#2f2f31');disc(.62,.16,i===S?'#e4dfce':'#efe7cd')
      loose(i===S?'#26231f':GOLD,PLAIN,()=>{k.beam(spot(q,2,.19,25.85),spot(q,2.35,.19,26.55),.08,.04);k.beam(spot(q,2,.19,25.85),spot(q,1.6,.19,25.7),.1,.04)});if(i===S)for(const s of [-1,1])vase(...spot(q,2+s*1.9,0,27.5),1.2,{ink:SAND})}}
  mansard(ATTIC,[[-.6,A-.1],[.6,A+.8],[2.1,27.5],[1.95,27.9],[2.2,28],[7.4,31.6]])
  {const [x,z]=[-.85,-100.6],o=[],r=arc(x,z,1.9,0,360,8);for(let i=0;i<8;i++){const g=F(r[(i+1)%8],r[i]);o.push([g.at(g.long/2),32.3,'round',.75,2,.15,'dark'])}loose(GREY,PLASTER,()=>{k.cone(x,z,2.4,2.1,29.5,31.8,16);k.solid(r,31.6,35,{openings:o});k.cone(x,z,1.8,2.2,34.9,35.25,16)});cupola(x,z,[[2.2,35.25],[1.95,35.9],[1.3,36.4],[.75,36.6],[.7,37],[.25,37.7],[.12,38.6]],{n:16,turn:0,ink:COPPER,kind:PLAIN});loose(GOLD,PLAIN,()=>{k.cone(x,z,.1,.34,38.5,38.85,8);k.cone(x,z,.34,.08,38.85,39.2,8);k.cone(x,z,.05,.02,39.2,43,4)})}
  for(const [x,z] of [[-5.2,-100],[4.6,-101.4]])stack(x,z,-5,30,33,{l:1.5});loose('#8b6657',PLASTER,()=>k.box(frame(-17.5,-96.8,-5),2.3,2.3,H-.1,H+1.6))
  // Porch to the court, with its terrace and two curved ramps.
  {const P=[[-2.7,-92],[-2.45,-87.7],[-1.3,-86.4],[1.5,-86.6],[2.8,-88.1],[2.95,-92.5]],o=[];for(let i=0;i<5;i++){const g=F(P[i],P[i+1]);if(g.long>2.5)o.push([g.at(g.long/2),.4,'round',i===2?2.1:2.4,3.9,.5,'open'])}loose(GREY,PLASTER,()=>k.solid(P,-.3,5.6,{openings:o,top:[LEAD,PAVING]}));for(let i=0;i<5;i++){const g=F(P[i],P[i+1]);string(g,5,.6,.3);loose(IRONS,IRON,()=>{const n=Math.round(g.long/.3);for(let j=0;j<=n;j++)k.beam(spot(g,g.long*j/n,.05,5.6),spot(g,g.long*j/n,.05,6.6),.04);k.beam(spot(g,0,.05,6.62),spot(g,g.long,.05,6.62),.1)})}
    for(const [x,z] of [[-2.2,-87.2],[-1.2,-86.2],[1.5,-86.3],[2.6,-87.6]]){loose(GREY,PLAIN,()=>{k.column(x,z,.24,0,4.9);k.box(frame(x,z,-5),.7,.7,5.6,6.8)});vase(x,6.8,z,1.5,{ink:SAND})}
    for(const q of [[[-3.3,-87.4],[-5.7,-86.7],[-8,-85],[-10,-82.7]],[[3.1,-87.9],[5.6,-87.5],[8.2,-86],[10.3,-83.4]]])for(let i=1;i<4;i++){const g=q[0][0]<0?F(q[i],q[i-1]):F(q[i-1],q[i]);balustrade(g,0,g.long,0,{h:1,every:9,step:.4,ink:GREY});if(i===3){const [x,z]=q[3];loose(GREY,PLAIN,()=>k.box(frame(x,z,0),.8,.8,0,1.25));vase(x,1.25,z,1.1,{ink:SAND})}}}
  // Balcony to the garden.
  {const g=face(OLD,N),c=g.long/2;loose(GREY,PLAIN,()=>{block(g,c-2.6,c+2.6,5.9,6.2,1.5);for(const s of [-1.9,1.9])block(g,c+s-.3,c+s+.3,4.9,5.9,1.1)});loose(IRONS,IRON,()=>{for(let i=0;i<=16;i++)k.beam(spot(g,c-2.5+i*.3125,1.4,6.2),spot(g,c-2.5+i*.3125,1.4,7.2),.05);block(g,c-2.55,c+2.55,7.15,7.25,1.46,1.34)})}
}

function sides(k,t,flat){
  const {window,wall,pilaster,hipped,mansard,dormer,crownwork,arms,string,loose,block,stack,vase,figure,oval}=t
  const wing=(B,i,us,rows,o)=>{const g=face(B,i),l=[];for(const u of us(g))for(const [y,w,h,q] of rows)l.push(window(g,u,y,w,h,q));wall(g,{...o,list:l});return g}
  // Order Building and Giants' Building: eleven windows, three of them behind a portal with pillars.
  const rows=[[1.1,1.35,2.5],[6.4,1.45,3.7,{rail:true}],[12.6,1.3,1.5]]
  for(const [B,c] of [[ORDER,E],[GIANTS,W]]){for(const i of [W,E,S,N]){const g=wing(B,i,g=>even(g,i===W||i===E?11:i===S?3:3,1.4),rows,{eave:17.35,belt:5.2});string(g,11.2,.2,.1);for(const u of i===W||i===E?even(g,4,1.2):[g.long/2])dormer(g,u,18.4,{small:true});for(const s of [.6,g.long-.6])loose(GREY,PLAIN,()=>block(g,s-.6,s+.6,5.5,16.3,.14))
      if(i===c){const n=(g.long-2.8)/11,m=g.long/2;for(const s of [-1.5,-.5,.5,1.5])pilaster(g,m+s*n,5.5,16.6,.75,.35);crownwork(g,m-2*n,m+2*n,17.4,[-1.5,-.5,.5,1.5].map(s=>m+s*n),{h:1.2,o:.3,size:0.01});for(const s of [-1.5,-.5,.5,1.5])vase(...spot(g,m+s*n,.3,18.7),1.5,{ink:SAND})
        loose(GREY,PLAIN,()=>{for(const s of [-1,1]){block(g,m+s*1.15-.22,m+s*1.15+.22,0,4,.5);k.beam(spot(g,m+s*1.7,.35,4.2),spot(g,m,.35,5.6),.7,.3);for(const v of [m+s*n,m])k.beam(spot(g,v+s*1.1,.25,10.6),spot(g,v,.25,11.4),.5,.24)}block(g,m-1.6,m+1.6,4,4.3,.6)});arms(g,m,5.1,.5,.45)}}
    hipped(B,17.35,21.5,24.8);const m=B.map(p=>p).reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);stack(m[0]-.4,m[1]-10,-2,23,26,{rod:c===W});stack(m[0]+.4,m[1]+10.5,-2,23,26.2)}
  // Cavaliers' Buildings: a pavilion of three storeys between two lower wings.
  const tall=[[1.1,1.5,2.7],[6.6,1.5,2.9,{hood:'arch'}],[13.1,1.3,1.5]],low=[[1.1,1.5,2.7,{hood:'key'}],[6.7,1.5,2.9]]
  for(const [B,NN,SS,c] of [[KW,KWN,KWS,E],[KE,KEN,KES,W]]){const o=c===E?W:E
    for(const i of [c,o]){const g=wing(B,i,g=>even(g,5,1.2),tall,{eave:17.3,belt:5.2});loose(GREY,PLAIN,()=>{for(const s of [0,1])for(let y=5.5;y<16.2;y+=.56)block(g,s?g.long-1.5:0,s?g.long:1.5,y,y+.5,.12)});for(const v of [.3,.7])dormer(g,g.long*v,18.3,{small:true})
      for(const [Q,n] of [[NN,3],[SS,3]]){const q=wing(Q,i,g=>even(g,n,.9),low,{eave:12.9,belt:5.2});if(i===c){crownwork(q,0,q.long,12.9,[Q===NN===(c===E)?q.long-.6:.6],{h:1.15,size:.01});vase(...spot(q,Q===NN===(c===E)?q.long-.6:.6,-.1,14.2),1.3,{ink:SAND})}dormer(q,q.long/2,14.4,{small:true})}}
    for(const i of [N,S]){const g=face(B,i);wall(g,{eave:17.3,belt:12.9,low:12.5,joints:false});for(const [Q,j] of [[NN,N],[SS,S]])if(i===j){const q=face(Q,i);wall(q,{eave:12.9,belt:5.2})}}
    hipped(B,17.3,21.2,24.4);const roof=Q=>mansard(Q,[[-.5,12.85],[.4,13.6],[1.9,16.2],[1.8,16.5],[2,16.6],[5.6,19.6]]);roof(NN);roof(SS)
    const m=B.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);stack(m[0],m[1],-2,23.6,26,{l:1.9,w:1.9,rod:true});for(const Q of [NN,SS]){const n=Q.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);stack(n[0],n[1],-2,18.6,21.2,{l:1.7})}}
  // Festival Building and theatre: great flat pillars, windows in pairs.
  for(const B of [FEAST,STAGE]){for(const i of [S,W,E,N]){const g=face(B,i),n=i===S||i===N?2:4,w=(g.long-1.6)/n,l=[];for(let a=0;a<n;a++)for(const s of [-1,1]){const u=.8+(a+.5)*w+s*w*.205;l.push(window(g,u,1.2,1.4,2.45),window(g,u,6.6,1.4,2.75),window(g,u,12.3,1.4,2.2));if(s>0||i===S)dormer(g,i===S?.8+(a+.5)*w*.55+w*.45+(s-1)*0:u-w*.2,18.3)}
      wall(g,{eave:17.35,belt:5.3,below:YELLOW,joints:false,list:l});string(g,11.2,.2,.1);for(let a=0;a<=n;a++){const u=Math.min(g.long-.95,Math.max(.95,.8+a*w)),q=a%n?.8:.95;pilaster(g,u,5.6,16.4,q*2-.2,.24);loose(GREY,PLAIN,()=>block(g,u-q,u+q,-.4,5.1,.28))}}
    const half=9;mansard(B,[[-.55,17.25],[.5,18.1],[1.9,20.5],[1.75,20.9],[1.95,20.95],[6.6,23.4],[half-.4,21.7]]);const m=B.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);loose('#5d6a69',PLAIN,()=>{k.cone(m[0],B[1][1]-7,.22,.3,23,24.2,7);k.cone(m[0],B[1][1]-7,.05,.02,24.2,28,4)})}
  // Links with open arches below, and the hunting and games pavilions beside the old palace.
  for(const [B,n] of [[LINKW,2],[LINKE,2],[LINKNW,5],[LINKNE,5]])for(const i of [S,N]){const g=face(B,i),l=[],arched=n===5;for(const u of even(g,n,.6)){l.push([g.at(u),.05-(arched&&i===N?1:0),'round',2.3,4.2+(arched&&i===N?1:0),.7,arched&&Math.abs(Math.abs(g.at(u)[0])-36.2)<8.2?'dark':'open'],window(g,u,6.8,1.4,arched?3.2:2.6,{kind:arched?'segment':'rect',rail:arched}));if(n===2)dormer(g,u,13.2,{small:true})}
      wall(g,{eave:12.5,belt:5.3,low:arched&&i===N?-4.4:-.3,list:l});for(let a=0;a<=n;a++)loose(GREY,PLAIN,()=>{const u=Math.min(g.long-.4,Math.max(.4,.6+a*(g.long-1.2)/n));block(g,u-.4,u+.4,-.3,11.6,.12)})}
  for(const B of [LINKW,LINKE,LINKNW,LINKNE]){loose(GREY,PLASTER,()=>k.solid(grow(B,-.72),5,5.3,{top:[LEAD,PLAIN]}));mansard(B,[[-.5,12.4],[.4,13.1],[1.6,14.7],[2.35,15.8]])}
  for(const B of [HUNT,GAMES]){for(const i of [N,S,W,E]){const g=wing(B,i,g=>even(g,3,.8),[[1,1.5,2.3,{kind:'segment',hood:'key'}],[6.6,1.55,3.7,{kind:'segment',hood:'key',rail:true}]],{eave:12.7,belt:5.2,ink:GREY,low:-4.6});for(const s of [.55,g.long-.55])pilaster(g,s,5.5,11.8,.9)}hipped(B,12.7,15.4,17.3);const m=B.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);stack(...m,-5,16.8,18.5,{l:1.7,w:1.7,rod:true})}
}

function galleries(k,t){
  const {window,wall,pilaster,mansard,dormer,crownwork,arms,string,loose,block,figure,vase,arch}=t
  // Two galleries, five windows on each side of a gateway of three arches. The court side has a balcony, the outer side a gable.
  for(const [B,court] of [[GALW,E],[GALE,W]])for(const i of [E,W]){const g=face(B,i),inner=i===court,z=v=>{const [x,y]=g.at(0),q=(v-y)/g.d[1];return q},a=[-3.8,4.5,8.8,13.1,17.3,21.7].map(v=>v+(B===GALE?-2.3:0)),b=[42.7,47.1,51.6,55.8,60.3].map(v=>v+(B===GALE?-2.4:0)),mid=B===GALW?32.2:29.8,l=[]
      for(const v of [...a,...b]){const u=z(v);if(u<.8||u>g.long-.8)continue;l.push(window(g,u,1.2,1.4,2.5,{sill:false}),window(g,u,7,1.4,2.7));loose(GREY,PLAIN,()=>arch(g,u,3.1,3.1,1.5,.28,.12,8));if([4.5,17.3,47.1,55.8].some(q=>Math.abs(q-v-(B===GALE?2.35:0))<.3))dormer(g,u,13.6,{small:true})}
      for(const s of [-4.5,0,4.5])l.push([g.at(z(mid+s)),.05,'round',3,4.6,1.2,'open'],s?window(g,z(mid+s),7,1.5,2.7,{hood:'ears'}):window(g,z(mid),6.3,1.8,4.2,{kind:'round',hood:'none',sill:false}))
      wall(g,{eave:12.6,belt:5.3,list:l});for(const v of [...a,...b].flatMap(v=>[v-2.15,v+2.15])){const u=z(v);if(u>.5&&u<g.long-.5&&Math.abs(v-mid)>7.4)loose(GREY,PLAIN,()=>{block(g,u-.42,u+.42,-.3,5.1,.13);block(g,u-.42,u+.42,5.5,11.6,.1)})}
      const c=z(mid);loose(GREY,PLAIN,()=>{for(const s of [-6.8,-2.25,2.25,6.8]){for(const e of [-.33,.33]){const [x,y]=g.at(c+s+e,.55);k.column(x,y,.24,.1,4.9)}block(g,c+s-.75,c+s+.75,4.9,5.5,.9);block(g,c+s-.75,c+s+.75,-.3,.2,.95)}block(g,c-7.6,c+7.6,5.2,5.5,.5);block(g,c-2.7,c+2.7,5.5,5.7,1.1)});for(const s of [-6.8,-2.25,2.25,6.8]){pilaster(g,c+s,5.7,11.8,.8,.22);const q=spot(g,c+s,.6,5.5);s<0===s<-3?vase(...q,1.7,{ink:SAND}):vase(...q,1.7,{ink:SAND})}
      loose(IRONS,IRON,()=>{for(let j=0;j<=14;j++)k.beam(spot(g,c-2+j*.286,1,5.7),spot(g,c-2+j*.286,1,6.6),.045);block(g,c-2.05,c+2.05,6.55,6.65,1.05,.95)})
      if(inner)crownwork(g,c-7.4,c+7.4,12.6,[c-6.8,c-2.25,c+2.25,c+6.8],{h:1.3,o:.2,size:1.7})
      else{loose(YELLOW,PLASTER,()=>k.polygon([spot(g,c-7,.12,12.5),spot(g,c+7,.12,12.5),spot(g,c,.12,16)]));loose(GREY,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(g,c+s*7.7,.3,12.75),spot(g,c,.3,16.5),.7,.4)});arms(g,c,14,.85);loose(ROOF,TILES,()=>{for(const s of [-1,1]){const q=[spot(g,c+s*7.7,.6,12.9),spot(g,c,.6,16.75),spot(g,c,-4,16.75),spot(g,c+s*4.2,-3.2,15.1),spot(g,c+s*7.7,-.2,12.9)];k.polygon(s>0?q:q.reverse())}})}}
  for(const B of [GALW,GALE])mansard(B,[[-.5,12.5],[.4,13.3],[1.5,15],[1.35,15.3],[1.55,15.35],[3.7,17.1]])
  // The low arcade beside the festival building, with its balustrade; the one in the east stands in the survey.
  {const R=[[-114.2,-7.5],[-114,2.2],[-77.4,.9],[-77.7,-8.8]],g=F(R[1],R[2]),o=[];for(let i=0;i<8;i++)o.push([g.at((i+.5)*g.long/8),.05,'round',2.7,4,1.6,'dark']);loose(YELLOW,PLASTER,()=>k.solid(R,-1,5.4,{openings:o,top:[LEAD,PLAIN]}));arcade(k,t,g,8,5.4)}
  arcade(k,t,F([84.6,-5.55],[118.4,-6.25]),8,6.2,.3)
}
function arcade(k,t,g,n,y,o=.05){const {loose,block,arch,balustrade}=t;loose(GREY,PLAIN,()=>{block(g,0,g.long,y-.3,y,.35+o);block(g,0,g.long,y-.9,y-.75,.12+o);for(let i=0;i<=n;i++){const u=i*g.long/n;block(g,Math.max(0,u-.4),Math.min(g.long,u+.4),-.4,y-.3,.2+o)}for(let i=0;i<n;i++)arch(g,(i+.5)*g.long/n,.1,2.8,1.35,.25,.14+o,9)});for(let i=0;i<n;i++)balustrade(g,(i+.2)*g.long/n,(i+.8)*g.long/n,y,{h:.95,every:9,step:.4,out:-.1,ink:GREY});loose(GREY,PLAIN,()=>{for(let i=0;i<=n;i++)block(g,Math.max(0,(i-.2)*g.long/n),Math.min(g.long,(i+.2)*g.long/n),y,y+1,.05,-.3)})}

function court(k,t,p){
  const {loose,block,figure,vase,cupola,balustrade}=t
  // The fountain: an eight-sided basin of marble, lions, and an eagle on a tall stand.
  {const x=2.95,z=-11.6,ring=(r,n=8)=>arc(x,z,r,22.5,382.5,n);loose('#8f9a94',ASHLAR,()=>k.solid(ring(5),-.2,.25,{top:['#9b9a90',PAVING]}));loose('#7fa093',ASHLAR,()=>k.solid(ring(4.2),.2,1.45));loose('#4e5a5a',PLAIN,()=>{k.solid(ring(4.4),1.4,1.6);k.solid(ring(4.4),.2,.45)});loose('#56777c',GLASS,()=>k.polygon(ring(3.8).map(([a,b])=>[a,1.63,b])));loose('#86877d',PLAIN,()=>{k.cone(x,z,2.4,2.1,1.5,2.5,12);k.cone(x,z,2.1,2.5,2.5,2.8,12)})
    loose('#93a89b',PLAIN,()=>{k.box(frame(x,z,0),1.9,1.9,2.7,4.4);k.box(frame(x,z,0),2.3,2.3,4.4,4.65);k.box(frame(x,z,0),1.5,1.5,4.6,8.1);k.box(frame(x,z,0),1.95,1.95,8.1,8.45)});loose(GOLD,PLAIN,()=>{k.box(frame(x,z,0),1.62,1.62,4.9,5.35);k.box(frame(x,z,0),1.6,.7,6.2,7.4);k.box(frame(x,z,0),.7,1.6,6.2,7.4)})
    loose('#6b5532',PLAIN,()=>{k.cone(x,z,.55,.3,8.45,8.9,8);k.beam([x,8.8,z-.3],[x,9.9,z+.25],.55,.6);k.cone(x,z+.45,.22,.05,9.85,10.3,6);for(const s of [-1,1])k.polygon([[x+s*.2,9.7,z],[x+s*1.5,10.6,z-.4],[x+s*1.35,9.6,z-.45],[x+s*.3,8.95,z-.2]]);for(const s of [-1,1])k.polygon([[x+s*.3,8.95,z-.22],[x+s*1.35,9.6,z-.47],[x+s*1.5,10.6,z-.42],[x+s*.2,9.7,z-.02]])})
    loose('#3f4345',PLAIN,()=>{for(let i=0;i<4;i++){const a=.785+i*1.571,q=[x+Math.sin(a)*2.9,z+Math.cos(a)*2.9],d=[Math.sin(a),Math.cos(a)];k.beam([q[0]-d[0]*.6,2.2,q[1]-d[1]*.6],[q[0]+d[0]*.5,2.5,q[1]+d[1]*.5],.5,.6);k.cone(q[0]+d[0]*.7,q[1]+d[1]*.7,.36,.2,2.4,3.1,7);k.cone(q[0]+d[0]*.3,q[1]+d[1]*.3,.14,.12,1.6,2.3,5)}})}
  // Orange trees and laurels in tubs.
  const tub=(x,z,h=2)=>{loose('#b0683f',PLAIN,()=>k.cone(x,z,.42,.55,.1,.95,9,{over:true}));p.tree(x,z,{y:.5,h,kind:'round',ink:'#3f5f31'})};for(const [x,z] of [[-19.7,-2],[-8.2,-1.6],[4,-.2],[17.8,-1.5],[23.9,-1.8],[31,-1.6],[-23,-22],[31.2,-86],[13,-89.5],[-11.5,-86.8],[34.8,6.8],[34.8,14],[34.8,25],[34.8,44],[4.4,25.8],[22,25.2],[66.2,32],[74,32],[81.4,32.1],[91,31.4],[98.8,31.2],[-79.4,6],[-79.4,12.5],[-79.4,19],[-72.3,6],[-72.3,12.5],[-72.3,19],[-106.5,17],[-98,16.6],[-88,16.8]])tub(x,z,x*z%2>0?2.4:2.1)
  // Railings to the streets, with stone pillars, vases and the trophies on the gates.
  for(const [x,z0,z1,gate,s] of [[-113.6,4,66,34.6,-1],[119.6,-4,59,27.4,1]]){const span=[[z0,gate-9],[gate+9,z1]];for(const [a,b] of span){const n=Math.max(1,Math.round((b-a)/5.6));loose(GREY,ASHLAR,()=>{k.solid([[x-.25,a],[x+.25,a],[x+.25,b],[x-.25,b]].reverse(),-.6,.75)});for(let i=0;i<=n;i++){const z=a+(b-a)*i/n;loose(GREY,PLAIN,()=>{k.box(frame(x,z,0),.85,.85,-.6,3);k.box(frame(x,z,0),1.1,1.1,3,3.25)});vase(x,3.25,z,1,{ink:SAND})}loose(IRONS,IRON,()=>{for(let z=a;z<b;z+=.28)k.beam([x,.75,z],[x,2.75,z],.045);k.beam([x,2.5,a],[x,2.5,b],.07);k.beam([x,.95,a],[x,.95,b],.07)})}
    for(const v of [-9,-3.6,3.6,9]){const z=gate+v,big=Math.abs(v)<5,h=big?5.6:4.2,w=big?1.7:1.2;loose(big?'#d0c7b2':GREY,ASHLAR,()=>{k.box(frame(x,z,0),w,w,-.6,h);k.box(frame(x,z,0),w+.3,w+.3,-.6,.6);k.box(frame(x,z,0),w+.55,w+.55,h,h+.45)});if(big){for(const e of [-.35,.35])figure(x+e*.3,h+.45,z+e*1.3,1.9,{ink:SAND,turn:s>0?90:270,arm:e>0});figure(x,h+.45,z,2.9,{ink:SAND,turn:s>0?90:270})}else vase(x,h+.45,z,1.7,{ink:SAND})}
    loose(IRONS,IRON,()=>{for(const [a,b] of [[-8.3,-4.5],[4.5,8.3]]){for(let v=a;v<=b;v+=.25)k.beam([x,.05,gate+v],[x,3,gate+v],.045);k.beam([x,3,gate+a],[x,3,gate+b],.08);k.beam([x,.3,gate+a],[x,.3,gate+b],.08)}k.beam([x,4.7,gate-2.7],[x,4.7,gate+2.7],.12);for(let i=0;i<8;i++){const P=j=>{const e=Math.PI*j/8;return [x,4.8+Math.sin(e)*1.1,gate+Math.cos(e)*1.9]};k.beam(P(i),P(i+1),.08)}});loose(GOLD,PLAIN,()=>{k.cone(x,gate,.3,.42,5.95,6.35,8);k.cone(x,gate,.1,.02,6.35,6.8,5)})}
}

function gardens(k,t,p,ground){
  const {loose,block,balustrade,vase,figure}=t
  // The terrace of the old palace on the garden side, with sentry boxes at its corners.
  {const T=[[-30.4,-91],[-30.4,-112.5],[-7.6,-114.4],[-7.4,-116.4],[5.8,-117.6],[6,-115.6],[28.4,-117.6],[29.6,-100.2],[24,-99.6],[23.3,-111.5],[-25.45,-107.1],[-24.6,-91]];loose('#a79c88',ASHLAR,()=>k.solid(T,-5.2,-.55,{top:['#b9b09c',PAVING]}));for(let i=0;i<7;i++){const g=F(T[i+1],T[i]);loose(SAND,PLAIN,()=>block(g,-.1,g.long+.1,-.85,-.55,.2));balustrade(g,0,g.long,-.55,{h:1.05,every:4.4,step:.42,ink:SAND,out:-.25})}
    for(const [x,z] of [[-30,-112],[28,-117]]){loose(SAND,PLAIN,()=>{const f=frame(x,z,-5);k.box(f,1.9,1.9,-.6,1.7);k.box(f,2.4,2.4,1.7,2);k.cone(x,z,1.3,.7,2,2.8,8)});figure(x,2.7,z,1.6,{ink:SAND,turn:0})}}
  // Walls that hold up the two private gardens beside the new palace.
  for(const [a,b,h] of [[[-111.4,67],[-70.4,65.8],5.6],[[82,60],[119.4,59],6.6]]){const g=F(b,a);loose(GREY,ASHLAR,()=>k.solid([a,b,[b[0],b[1]+.8],[a[0],a[1]+.8]].reverse(),-.6,h));loose(GREY,PLAIN,()=>{for(let i=0;i<=8;i++){const u=g.long*i/8;block(g,Math.max(0,u-.45),Math.min(g.long,u+.45),-.5,h,.18)}block(g,0,g.long,h-.35,h,.25)});for(let i=0;i<=8;i+=2){const [x,z]=g.at(Math.min(g.long-.5,Math.max(.5,g.long*i/8)),-.4);vase(x,h,z,1.3,{ink:SAND})}}
  // Beds with box hedges in front of the garden side.
  const hedge=(r,ink='#46652f')=>r.forEach((a,i)=>{const b=r[(i+1)%r.length];loose(ink,LEAVES,()=>k.beam([a[0],GARDEN+.22,a[1]],[b[0],GARDEN+.22,b[1]],.4,.5))}),px=([x,y])=>[x*.17333-130,y*.17333-130]
  const bed=(q,inner)=>{const r=q.map(px);hedge(r);loose('#c9bca0',PLAIN,()=>k.polygon(r.map(([x,z])=>[x,GARDEN+.06,z])));const c=r.reduce((a,p)=>[a[0]+p[0]/r.length,a[1]+p[1]/r.length],[0,0]),s=r.map(p=>[c[0]+(p[0]-c[0])*.86,c[1]+(p[1]-c[1])*.68]);hedge(s,inner)}
  const rect=(a,b,c,d)=>[[a,b+4],[a+4,b],[c-4,b],[c,b+4],[c,d-4],[c-4,d],[a+4,d],[a,d-4]]
  for(const q of [rect(366,1335,484,1374),rect(498,1332,616,1370),[[631,1329],[722,1327],[727,1336],[655,1367],[631,1367]],rect(368,1386,488,1424),[[501,1385],[621,1383],[621,1391],[582,1422],[501,1422]],[[947,1318],[857,1320],[852,1328],[925,1357],[947,1356]],rect(964,1315,1083,1352),rect(1097,1311,1216,1349),[[967,1368],[1084,1365],[1084,1403],[1003,1405],[967,1378]],rect(1099,1361,1218,1398)])bed(q,['#9b3f4c','#c98a2c','#8f6a8c'][Math.round(q[0][0])%3])
  for(const [x,z] of [[490,1382],[628,1376],[958,1356],[1091,1354]]){const [a,b]=px([x,z]);p.tree(a,b,{y:GARDEN-.1,h:3.2,kind:'cypress',ink:'#3c5a2e'})}
  for(const [a,b,c,d] of [[150,1180,220,1222],[150,1232,220,1262],[234,1177,306,1262],[1290,1160,1330,1255],[1345,1140,1392,1205],[1242,1290,1330,1338],[1350,1286,1400,1336],[275,95,392,130],[275,150,392,176],[418,95,530,125],[418,140,530,168]].map(q=>[...px([q[0],q[1]]),...px([q[2],q[3]])])){const y=ground((a+c)/2,(b+d)/2);for(const [e,f] of [[[a,b],[c,b]],[[c,b],[c,d]],[[c,d],[a,d]],[[a,d],[a,b]]])loose('#4c6d33',LEAVES,()=>k.beam([e[0],y+.3,e[1]],[f[0],y+.3,f[1]],.6,.7))}
}

export const castle=surveyed({
  id:'ludwigsburg',name:['Ludwigsburg Palace','Residenzschloss Ludwigsburg'],place:['Germany','Deutschland'],spot:[9.19591,48.90006],zero:272,survey:175,reach:175,office:'bw',
  look:{wall:[YELLOW,PLASTER],roof:[ROOF,TILES],trim:GREY,windows:null,eaves:.5,finial:0,chimneys:false,openings},
  more,woods:[260,.2],home:[[4,2,0],155,33,265],
  mini:{view:[[4,2,-4],150,38,300],foot:-3},
  about:['The two main buildings, the four long wings, the galleries, the chapels, the theatre and festival buildings, every front with its windows, dormers and balustrades, the terrace, the fountain, the gates and the beds are drawn by hand after photographs and the aerial picture. Outlines, eaves, roofs and all other heights follow the official 3D survey and the surface model of today. Statues, vases, coats of arms and the painted ornament on the walls are simplified. Some fronts towards the inner yards are hidden in all photographs we found and are estimated, and so are the colours of the flowers. The inside is not shown.','Die beiden Hauptbauten, die vier langen Flügel, die Galerien, die Kapellen, der Theater- und der Festinbau, alle Fronten mit Fenstern, Gauben und Balustraden, die Terrasse, der Brunnen, die Tore und die Beete sind von Hand nach Fotografien und dem Luftbild gezeichnet. Umrisse, Traufen, Dächer und alle übrigen Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell von heute. Statuen, Vasen, Wappen und der gemalte Schmuck der Wände sind vereinfacht. Einige Fronten zu den inneren Höfen zeigt keine der gefundenen Fotografien; sie sind geschätzt, ebenso die Farben der Blumen. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The residence of the dukes of Württemberg with 18 parts and more than 450 rooms, today a museum in its gardens.','Die Residenz der Herzöge von Württemberg mit 18 Gebäudeteilen und mehr als 450 Räumen, heute Museum in seinen Gärten.']]],
  sights:[[['Old central building','Altes Corps de Logis'],[0,12,-93],176,9,62],[['New central building','Neues Corps de Logis'],[5,10,68],356,12,82],[['Garden front','Gartenfront'],[6,11,92],180,12,95],[['Fountain in the court','Brunnen im Hof'],[2.95,4,-11.6],200,10,28],[['Palace chapel','Schlosskapelle'],[60,9,-57],25,16,72],[['Order chapel','Ordenskapelle'],[-54,9,-52],320,16,72],[['North front and terrace','Nordfront und Terrasse'],[0,8,-108],12,10,98],[['Street gate','Tor zur Straße'],[-113,4,34],285,7,46]],
  story:[['Work began in 1704 with a hunting lodge for Duke Eberhard Ludwig of Württemberg. It is the old central building in the north. Johann Friedrich Nette added two pavilions and the two long wings beside it. After his sudden death Donato Giuseppe Frisoni, who had come as a stucco worker in 1709, led the work. He built the two chapels and houses for the court. In 1718 the duke moved his residence here, to a new town laid out beside the palace.','1704 begannen die Arbeiten mit einem Jagdschloss für Herzog Eberhard Ludwig von Württemberg. Es ist das Alte Corps de Logis im Norden. Johann Friedrich Nette fügte zwei Pavillons und die beiden langen Flügel daneben hinzu. Nach seinem plötzlichen Tod leitete Donato Giuseppe Frisoni den Bau, der 1709 als Stuckateur gekommen war. Er baute die beiden Kapellen und Häuser für den Hofstaat. 1718 verlegte der Herzog seine Residenz hierher, in eine neue Stadt neben dem Schloss.'],
    ['The old building was too small for a court, so Frisoni closed the yard in the south with a new central building and two long galleries, finished in 1733. In the theatre the curtain rose for the first time on 23 May 1758, under Duke Carl Eugen; much of its stage machinery is preserved. Frederick, from 1806 the first king of Württemberg, used the palace as his summer residence from 1797. The gardens were laid out anew for the 250th anniversary in 1954.','Das alte Hauptgebäude war für einen Hof zu klein. Darum schloss Frisoni den Hof im Süden mit einem Neuen Corps de Logis und zwei langen Galerien, die 1733 fertig waren. Im Theater hob sich der Vorhang zum ersten Mal am 23. Mai 1758 unter Herzog Carl Eugen; ein großer Teil der Bühnenmaschinerie ist erhalten. Friedrich, ab 1806 der erste König von Württemberg, nutzte das Schloss seit 1797 als Sommerresidenz. Die Gärten wurden zum 250. Jubiläum 1954 neu angelegt.']],
  sources:[['Staatliche Schlösser und Gärten Baden-Württemberg: Ludwigsburg, buildings','https://www.schloss-ludwigsburg.de/en/visitor-experience/palace-garden/buildings'],['Donato Giuseppe Frisoni','https://www.schloss-ludwigsburg.de/en/interesting-amusing/figures/donato-giuseppe-frisoni'],['Palace theater','https://www.schloss-ludwigsburg.de/en/visitor-experience/palace-garden/buildings/palace-theater'],['Milestones','https://www.schloss-ludwigsburg.de/en/interesting-amusing/milestones']]
})
