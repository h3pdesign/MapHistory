import {EARTH,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WATER,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {fieldwork,lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/graasten.js'

// Gråsten Palace on Flensburg Fjord. Outlines from OpenStreetMap in metres around 9.59528 E, 54.92563 N. Heights and windows read from
// straight views of the garden front, the lake front and the court, scaled by the widths in the plan. Level 0 is the court.
const LAKE=-4.6,MERE=-3.2,TOP=-2.4,LOW=-3.5
const SEA=[[-266,75],[-269,96],[-280,98],[-289,102],[-292,110],[-295,111],[-291,156],[-275,174],[-275,217],[-294,244],[-389,235],[-409,238],[-425,242],[-452,249],[-460,253],[-460,460],[-270,460],[-168,406],[-129,391],[-116,388],[-84,343],[-69,330],[-54,326],[9,272],[13,257],[13,232],[20,220],[39,205],[40,195],[39,189],[43,182],[48,181],[44,170],[40,167],[40,158],[60,153],[60,148],[19,136],[7,113],[-31,78],[-37,59],[-44,51],[-45,46],[-50,45],[-80,19],[-104,11],[-124,10],[-139,13],[-152,13],[-181,4],[-192,9],[-213,31],[-217,31],[-221,26],[-226,3],[-234,-4],[-228,25],[-225,33],[-220,43],[-260,60]]
const NORTH=[[[2,-91],[12,-79],[20,-76],[46,-95],[51,-106],[77,-141],[91,-155],[126,-196],[134,-212],[131,-217],[109,-231],[103,-232],[94,-224],[35,-162],[4,-135],[1,-129],[-4,-111]],[[-53,-184],[-50,-189],[-41,-196],[-32,-197],[-31,-210],[-36,-222],[-34,-230],[-38,-241],[-35,-248],[-41,-264],[-39,-276],[-49,-290],[-51,-280],[-64,-262],[-69,-258],[-79,-256],[-92,-261],[-107,-254],[-155,-259],[-163,-253],[-176,-222],[-189,-211],[-195,-189],[-193,-173],[-188,-158],[-193,-146],[-202,-143],[-206,-130],[-200,-125],[-190,-122],[-165,-123],[-144,-121],[-139,-129],[-110,-160],[-86,-172],[-71,-171]],[[-60,-169],[-64,-161],[-43,-158],[-23,-159],[7,-191],[-30,-192],[-37,-190]]]
const WOODS=[
  [[-295,-364],[-152,-366],[-80,-349],[-15,-324],[-9,-330],[-13,-355],[-30,-346],[-66,-367],[-56,-403],[-66,-418],[-152,-427],[-125,-583],[-222,-640],[-640,-640],[-633,-594],[-640,-482],[-458,-388],[-405,-373]],
  [[-334,-341],[-401,-349],[-409,-361],[-487,-377],[-418,-318],[-370,-296],[-352,-274],[-393,-226],[-435,-155],[-349,-265],[-336,-302]],[[81,164],[88,137],[37,84],[22,82],[20,108],[24,134],[60,148]],
  [[-545,398],[-562,374],[-560,355],[-537,274],[-519,256],[-479,236],[-442,179],[-434,151],[-435,77],[-437,-1],[-511,-89],[-548,-41],[-640,-85],[-640,-3],[-573,40],[-583,62],[-635,239],[-640,414],[-557,472]],
  [[-206,-113],[-143,-105],[-189,-15],[-181,4],[-263,20],[-300,40],[-330,20]],[[-138,-114],[-108,-139],[-110,-92],[-129,-75],[-106,-12],[-100,4],[-181,2],[-189,-15],[-143,-105]],
  [[500,-442],[484,-367],[596,-481],[524,-508]],[[171,-305],[156,-264],[136,-252],[113,-262],[106,-293],[128,-357],[158,-356],[200,-435],[172,-447],[124,-391],[88,-270],[193,-213],[257,-277],[255,-289]],[[375,-237],[589,-89],[640,-85],[640,-475],[618,-481]],
  [[239,285],[278,287],[314,275],[348,314],[384,344],[429,348],[453,327],[491,272],[492,264],[272,32],[256,5],[190,44],[165,60],[200,110],[213,152],[206,171],[213,222]],
  [[442,370],[450,384],[444,409],[468,476],[468,519],[496,516],[525,479],[550,469],[579,438],[575,473],[589,507],[609,532],[629,580],[593,606],[608,640],[640,640],[634,461],[612,456],[557,373],[522,380]]
]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
/* The frame of the palace: u metres to the south-east along the garden front, v to the lake in the south-west; the court has negative v. */
const L=(u,v)=>[-21.4+u*.7228-v*.6911,21.65+u*.6911+v*.7228],back=(x,z)=>[(x+21.4)*.7228+(z-21.65)*.6911,-(x+21.4)*.6911+(z-21.65)*.7228]
/* Rounds the corners of a line, twice over; `ring` closes it. */
const curve=(pts,ring)=>{for(let t=0;t<2;t++){const out=ring?[]:[pts[0]];for(let i=0;i<pts.length-(ring?0:1);i++){const a=pts[i],b=pts[(i+1)%pts.length];if(ring||i)out.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(ring||i<pts.length-2)out.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}if(!ring)out.push(pts.at(-1));pts=out}return pts}
const town=townOf(around),sea=lakes([SEA],{water:LAKE,deep:1.6,bank:3}),meres=lakes(NORTH,{water:MERE,deep:1.4,bank:4})
/* The sunken garden by the north wing and the bathing pool below the terraces, in the frame of the palace. */
const SUNK=[-58,-48.8,-54.5,-37.2],BATH=[-32,-24.7,12.6,24]
export function land(x,z,natural){
  const r=Math.hypot(x+15,z),far=Math.max(LAKE+.7,natural)
  if(r>360)return town.dry(x,z)?far:LAKE-1.5
  const [u,v]=back(x,z),a=Math.abs(u);let y=mix(0,TOP-.1,soft(v,-32,-6));y=mix(y,LOW+.1,soft(v,3,15));y=mix(y,LAKE+.7,soft(v,18,34))
  if(a<21&&v<-3.3)y=0;else if(a<21.5&&v>=-3.3&&v<13.2)y=a<14&&v<6.4?-1.55:TOP-.05
  if(u>SUNK[0]-.6&&u<SUNK[1]+.6&&v>SUNK[2]-.6&&v<SUNK[3]+.6)y=-1.15
  y=mix(y,far,soft(r,170,330))
  if(z<-60){const w=mix(8,42,soft(Math.hypot(x-25,z+58),25,85));y=mix(Math.min(y,MERE+.7),y,soft(meres.near(x,z),0,w))}
  return meres(x,z,sea(x,z,y))
}
const WHITE='#eceae6',CREAM='#e2dfd8',SASH='#c4c5c0',ROOF='#484b50',BROWN='#77675d',RED='#a8604a',COPPER='#6f8f84',DOME='#5a4d46',FOOT='#2a2a2b',LEAD='#8a9092',STONE='#978769',GRAVEL='#b8a99b',PATH='#b5a798',TIMBER='#8c3b34'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:WHITE,roof:ROOF,metal:'#2e3133'}),{rows,block,arch,loose}=m,n=nordic(k,m,{copper:COPPER,tile:ROOF}),{put,slope}=fieldwork(k,m,n),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),P=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(u0,u1,v0,v1)=>[L(u0,v0),L(u0,v1),L(u1,v1),L(u1,v0)],even=(a,b,c)=>Array.from({length:c},(_,i)=>mix(a,b,(i+.5)/c)),flat=(ring,ink,kind,y)=>loose(ink,kind,()=>k.lid(ring,typeof y==='number'?y:(x,z)=>ground(x,z)+.06))
  /* Cross windows with white frames, flush with the wall. */
  const win=(f,y,list,{h=2.3,w=1.3,bars=[4,6,SASH],cross=.6}={})=>{
    loose(SASH,PLAIN,()=>{for(const u of list){block(f,u-.06,u+.06,y,y+h,-.02,-.12);if(cross)block(f,u-w/2,u+w/2,y+h*cross-.05,y+h*cross+.05,-.02,-.12)}});loose('#b4b2ac',PLAIN,()=>{for(const u of list)block(f,u-w/2-.1,u+w/2+.1,y-.1,y,.09)})
    return rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.07],bars,deep:.14}]])
  }
  const small=(f,y,list)=>win(f,y,list,{h:1.45,w:1.3,bars:[4,3,SASH],cross:0}),base=(f,y,list)=>rows(f,[[y,list,{n:1,w:1.3,h:.85,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.06],bars:[4,2,SASH],deep:.2}]])
  const pipe=(f,u,y0,y1)=>loose(LEAD,PLAIN,()=>{const [x,z]=f.at(u,.13);k.cone(x,z,.065,.065,y0,y1-.4,6);k.beam(n.at(f,u,y1-.4,.13),n.at(f,u,y1-.08,.4),.12)})
  const cornice=(f,y,u0=0,u1=f.long)=>loose(WHITE,PLAIN,()=>{block(f,u0-.1,u1+.1,y-.55,y-.42,.1);block(f,u0-.2,u1+.2,y-.42,y-.2,.2);block(f,u0-.34,u1+.34,y-.2,y,.36)}),string=(f,y,u0=0,u1=f.long)=>loose(CREAM,PLAIN,()=>{block(f,u0-.05,u1+.05,y-.14,y,.06);block(f,u0-.12,u1+.12,y,y+.16,.14)})
  /* Flat strips between the windows with a band above, as on the pavilions. */
  const strips=(f,list,y0,y1,half=1.05)=>loose('#e3e0da',PLAIN,()=>{const c=[0,...list,f.long];for(let i=0;i<c.length-1;i++){const a=i?c[i]+half:.02,b=i<c.length-2?c[i+1]-half:f.long-.02;if(b-a>.12)block(f,a,b,y0,y1,.045)}block(f,0,f.long,y1-.02,y1+.3,.045)})
  const dark=(f,h=.42,gaps=[],y=0)=>loose(FOOT,PLAIN,()=>{let a=0;for(const [u,w] of [...gaps,[f.long+1,2]]){if(u-w/2>a)block(f,a,Math.min(f.long,u-w/2),y-.4,y+h,.03);a=u+w/2}})
  const ridge=(p,q)=>loose('#474a50',PLAIN,()=>k.beam(p,q,.3,.2))
  /** A roof with hips over a box, its ridge along v: a and b, how far the ridge starts behind its ends (0: open end). */
  const hipped=(u0,u1,v0,v1,y,top,a,b,o=.45)=>{
    const c=(u0+u1)/2,w=(u1-u0)/2,s=(top-y)/w,Y=y-o*s*.35,A=[u0-o,v0-(a?o:0)],B=[u0-o,v1+(b?o:0)],C=[u1+o,v1+(b?o:0)],D=[u1+o,v0-(a?o:0)],E=P(c,v0+a,top),F=P(c,v1-b,top),q=([u,v])=>P(u,v,Y)
    slope(ROOF,TILES,q(A),q(B),F,E);slope(ROOF,TILES,q(C),q(D),E,F);if(a)slope(ROOF,TILES,q(A),q(D),E);if(b)slope(ROOF,TILES,q(B),q(C),F)
    ridge(E,F);if(a)for(const e of [A,D])ridge(q(e),E);if(b)for(const e of [B,C])ridge(q(e),F)
    loose('#3f4246',PLAIN,()=>{const p=[A,B,C,D].map(q);for(const [i,j,on] of [[0,1,1],[1,2,b],[2,3,1],[3,0,a]])if(on)k.beam(p[i],p[j],.16,.14)})
  }
  const chimney=(u,v,y0,y1,l=1.15,w=1.15)=>{const [x,z]=L(u,v),g={x,z,ux:.7228,uz:.6911,turn:0};k.using({ink:WHITE,kind:PLASTER},()=>k.box(g,l,w,y0,y1));loose(CREAM,PLAIN,()=>{k.box(g,l+.16,w+.16,y1-.32,y1-.16);k.box(g,l+.08,w+.08,y1,y1+.06)});loose('#2b2a2a',PLAIN,()=>k.box(g,l-.36,w-.36,y1+.05,y1+.08))}
  const lamp=(f,u,y)=>loose('#26282a',IRON,()=>{const [x,z]=f.at(u,.62);k.beam(n.at(f,u,y-.4,.02),n.at(f,u,y-.3,.62),.05);k.beam(n.at(f,u,y-1,.02),n.at(f,u,y-.35,.45),.04);k.cone(x,z,.1,.2,y-.3,y+.3,6);k.cone(x,z,.25,.06,y+.3,y+.5,6);k.cone(x,z,.03,.05,y+.5,y+.7,6)})
  const leafs=['#55713a','#65813f','#4a6433','#6f8a49'],climb=(f,u,y0,h,w=.5)=>{for(let i=0;i<34;i++){const a=u+(k.roll()-.5)*w*2,y=y0+k.roll()**.8*h,q=.12+k.roll()*.16;loose(leafs[i%4],LEAVES,()=>n.sheet(f,[[a-q,y],[a,y-q],[a+q,y],[a,y+q]],.06+k.roll()*.12))}}
  const gate=(f,u,y,w,h,o={})=>[f.at(u),y,'segment',w,h,.22,'door'],leaf=(f,u,y,w,h,ink='#dcdcd6')=>loose(ink,WOOD,()=>{block(f,u-w/2,u+w/2,y,y+h*.94,-.08,-.18);for(const s of [-1,1])for(const [a,b] of [[.08,.4],[.48,.9]])block(f,u+s*w*.25-w*.18,u+s*w*.25+w*.18,y+h*a,y+h*b,-.05,-.12)})

  /* ---- The middle building of 1842 ---- */
  const H=12.9,A=16.15,cen=facesOf(box(-6.6,6.6,-13.5,0)),bays=[2.6,6.6,10.6]
  const groove=(f,y0,y1,gaps)=>loose('#c9c6bf',PLAIN,()=>{for(let y=y0;y<y1;y+=.68){let a=0;for(const [u,w,b,t] of [...gaps.filter(g=>y>g[2]-.1&&y<g[3]+.1),[f.long+1,2]]){if(u-w/2>a)block(f,a,Math.min(f.long,u-w/2),y,y+.05,.012);a=u+w/2}}})
  story(['Middle building','Mittelbau'],['A low passage first linked the two old wings. In 1842 it was given this pavilion with a clock and a bell tower.','Zuerst verband nur ein niedriger Gang die beiden alten Flügel. 1842 erhielt er diesen Pavillon mit Uhr und Glockenturm.'],()=>{
    const [W,S,E,N]=cen,open=[...win(S,5.4,bays,{h:2.65,w:1.4}),...small(S,10.1,bays),...win(N,5.5,bays,{h:2.5,w:1.4}),...small(N,10.2,bays),...win(N,.9,[bays[0],bays[2]]),...small(W,10.1,[6.8]),...small(E,10.1,[6.8]),...win(S,.12,bays,{h:3.05,w:1.6,bars:[4,7,SASH],cross:.7}),gate(N,6.6,.1,1.9,3)]
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(box(-6.6,6.6,-13.5,0),-3,H+.05,{under:false,openings:open}));leaf(N,6.6,.12,1.9,2.95);loose(CREAM,PLAIN,()=>{block(N,5.45,7.75,3.2,3.4,.22);for(const s of [-1,1])block(N,6.6+s*1.1-.12,6.6+s*1.1+.12,.1,3.2,.1)});for(const s of [-1.9,1.9])lamp(N,6.6+s,2.9)
    for(const f of cen){string(f,4.72);cornice(f,H);if(f===S||f===N)strips(f,bays,5.02,12.2,1.12)}
    groove(S,.5,4.5,bays.map(u=>[u,1.9,0,3.2]));groove(N,.6,4.5,[[2.6,1.6,.8,3.2],[6.6,2.5,0,3.4],[10.6,1.6,.8,3.2]]);dark(N,.35,[[6.6,2]]);for(const f of [W,E])groove(f,.5,4.5,[])
    // Gables to the garden and to the court with a clock in each.
    for(const f of [S,N]){k.using({ink:WHITE,kind:PLASTER},()=>n.sheet(f,[[-.1,H],[f.long+.1,H],[f.long+.1,H+.15],[6.6,A+.02],[-.1,H+.15]],.02));loose(WHITE,PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(f,6.6+s*6.95,H+.08,.16),n.at(f,6.6,A,.16),.4,.26)});loose('#5d5f5e',PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(f,6.6+s*7.05,H+.24,.2),n.at(f,6.6,A+.17,.2),.5,.07)})
      loose('#dddad3',PLAIN,()=>{for(const s of [-1,1]){const p=[[.85,13.55],[1.4,13.3],[2,13.5],[2.3,13.95],[2,14.35],[1.55,14.2],[1.6,13.85]],q=[[2.1,13.55],[2.8,13.25],[3.5,13.35],[3.7,13.75],[3.35,13.95],[3.1,13.7]],o=[[3.5,13.35],[4.2,13.15],[4.8,13.25]],u=[[.5,14.85],[.8,15.05],[.6,15.3],[.2,15.25]];for(const l of [p,q,o,u])for(let i=0;i<l.length-1;i++)k.beam(n.at(f,6.6+s*l[i][0],l[i][1],.04),n.at(f,6.6+s*l[i+1][0],l[i+1][1],.04),.13);for(const [a,b] of [[1.5,13.75],[2.6,13.65],[3.1,13.05],[4,13.5],[1.1,13.95]])n.sheet(f,[[6.6+s*a-.16,b],[6.6+s*a,b-.12],[6.6+s*a+.16,b],[6.6+s*a,b+.16]],.05)}});const c=14.15,on=(r,a,o)=>n.at(f,6.6+Math.sin(a)*r,c+Math.cos(a)*r,o),disc=(r,o,ink)=>loose(ink,PLAIN,()=>n.sheet(f,Array.from({length:24},(_,i)=>[6.6+Math.cos(i*.2618)*r,c+Math.sin(i*.2618)*r]),o));disc(.62,.05,'#d8d4ca');disc(.55,.07,'#23211f');loose('#cfae5a',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(on(.34,i*.5236,.09),on(.48,i*.5236,.09),.07,.02);k.beam(on(0,2.6,.1),on(.3,2.6,.1),.07,.02);k.beam(on(0,5.2,.1),on(.44,5.2,.1),.05,.02)})}
    for(const s of [-1,1]){const e=P(s*7.05,.35,H+.12),g=P(s*7.05,-13.85,H+.12);put([e,g,P(0,-13.85,A+.05),P(0,.35,A+.05)],[0,1,0]);k.using({ink:'#7fa294',kind:PLAIN},()=>put([e,g,P(0,-13.85,A+.05),P(0,.35,A+.05)],[0,1,0]));loose('#6b8d80',PLAIN,()=>{for(let i=0;i<=18;i++){const v=mix(.3,-13.8,i/18);k.beam(P(s*7.05,v,H+.16),P(0,v,A+.09),.05,.07)}})}
    chimney(-4.6,-11.6,13.4,15.6,1.1,.9)
  })
  story(['Bell tower','Glockenturm'],['Eight white posts carry a copper dome over the open bell stage.','Acht weiße Pfosten tragen eine Kupferkuppel über dem offenen Glockenstuhl.'],()=>{
    const [x,z]=L(0,-6.75),oct=(r,h)=>Array.from({length:8},(_,i)=>{const a=(i*45+22.5+43.7)/57.2958;return [x+Math.sin(a)*r,h,z-Math.cos(a)*r]}),ring=(r,y0,y1,ink,s=r)=>k.using({ink,kind:PLAIN},()=>{const a=oct(r,y0),b=oct(s,y1);for(let i=0;i<8;i++){const j=(i+1)%8;k.quad(a[j],a[i],b[i],b[j])}})
    k.using({ink:'#3f5a50',kind:PLAIN},()=>k.solid(oct(2.5,0).map(p=>[p[0],p[2]]).reverse(),14.2,17.05,{under:false}));ring(2.55,16.9,17.15,'#557167',2.75);loose(CREAM,PLAIN,()=>k.lid(oct(2.7,0).map(p=>[p[0],p[2]]).reverse(),17.15))
    k.using({ink:'#efeeea',kind:PLAIN},()=>{const p=oct(2.3,17.1),t=oct(2.3,20.6);for(let i=0;i<8;i++){const j=(i+1)%8;k.cone(p[i][0],p[i][2],.2,.17,17.1,20.55,10);k.cone(p[i][0],p[i][2],.27,.27,17.1,17.35,10);k.cone(p[i][0],p[i][2],.19,.27,20.4,20.6,10);k.beam([p[i][0],18.05,p[i][2]],[p[j][0],18.05,p[j][2]],.12,.1);k.beam([p[i][0],17.35,p[i][2]],[p[j][0],17.35,p[j][2]],.1,.08);for(let e=1;e<7;e++){const X=mix(p[i][0],p[j][0],e/7),Z=mix(p[i][2],p[j][2],e/7);k.beam([X,17.35,Z],[X,18.05,Z],.06)}k.beam([t[i][0],20.75,t[i][2]],[t[j][0],20.75,t[j][2]],.4,.35)}})
    ring(2.5,20.9,21.05,'#efeeea',2.95);ring(2.95,21.05,21.2,'#efeeea');loose('#e4e2dc',PLAIN,()=>k.lid(oct(2.4,0).map(p=>[p[0],p[2]]).reverse(),20.85));{const D=[[3,21.2],[2.7,21.32],[2.62,21.7],[2.38,22.25],[1.95,22.8],[1.35,23.25],[.7,23.55],[.12,23.75]];for(let i=0;i<D.length-1;i++)ring(D[i][0],D[i][1],D[i+1][1],DOME,D[i+1][0]);loose('#463b35',PLAIN,()=>{for(let i=0;i<D.length-1;i++){const p=oct(D[i][0]+.03,D[i][1]+.02),q=oct(D[i+1][0]+.03,D[i+1][1]+.02);for(let e=0;e<8;e++){k.beam(p[e],q[e],.09);if(i&&i<6)for(const t of [.33,.67]){const h=(e+1)%8,on=l=>[mix(l[e][0],l[h][0],t),l[e][1],mix(l[e][2],l[h][2],t)];k.beam(on(p),on(q),.05)}}}})};loose('#77706a',IRON,()=>{k.cone(x,z,.1,.26,23.7,23.9,10);k.cone(x,z,.26,.08,23.9,24.15,10);k.cone(x,z,.04,.02,24.1,25.6,6)})
    loose('#3d403c',IRON,()=>{for(const [d,s] of [[.75,1],[-.75,.75]]){const X=x+d*.7228,Z=z+d*.6911,h=18.9;k.cone(X,Z,.62*s,.4*s,h,h+.3*s,12,{under:false});k.cone(X,Z,.4*s,.28*s,h+.3*s,h+.85*s,12);k.cone(X,Z,.28*s,.06,h+.85*s,h+1.05*s,12)}});loose('#8b7660',WOOD,()=>{const q=(d,h)=>[x+d*.7228,h,z+d*.6911];k.beam(q(-2,20.05),q(2,20.05),.22);for(const s of [-1,1])k.beam(q(s*1.6,17.2),q(s*.3,20),.14)})
  })

  /* ---- Low wings left and right ---- */
  story(['Low wings','Niedrige Verbindungsflügel'],['The low passages of the eighteenth century keep one storey. Tall glazed doors open from them to the terrace.','Die niedrigen Gänge des 18. Jahrhunderts haben nur ein Geschoss. Hohe Glastüren öffnen sich von ihnen zur Terrasse.'],()=>{for(const s of [-1,1]){
    const [a,b]=s<0?[-20.9,-6.6]:[6.6,20.6],[,S,,N]=facesOf(box(a,b,-13.4,-3.2)),us=(s<0?[1.5,5.1,8.9,12.8]:[2.6,6.6,10.6,14]).map(u=>Math.min(u,S.long-1)),ns=even(.3,N.long-.3,4),open=[...win(S,.1,us,{h:2.55,w:1.35,bars:[4,7,SASH],cross:.68}),...win(N,.85,ns,{h:2.2})]
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(box(a,b,-13.4,-3.2),-3,4.3,{under:false,openings:open}));dark(N,.35);cornice(N,4.15);loose(CREAM,PLAIN,()=>block(S,0,S.long,3.05,3.2,.16));cornice(S,4.1);pipe(S,s<0?.25:S.long-.25,0,4.1);pipe(N,s<0?N.long-.2:.2,0,4.1)
    const p=(u,v,y)=>P(u,v,y);slope(ROOF,TILES,p(a,-2.7,3.95),p(b,-2.7,3.95),p(b,-8.3,8.4),p(a,-8.3,8.4));slope(ROOF,TILES,p(a,-13.9,3.95),p(b,-13.9,3.95),p(b,-8.3,8.4),p(a,-8.3,8.4));ridge(p(a,-8.3,8.43),p(b,-8.3,8.43))
    const on=(u,v,l=.4)=>{const g=.795,y=v>-8.3?3.95+(-2.7-v)*g:3.95+(v+13.9)*g,t=v>-8.3?-1:1;return [[u-l,v-l*.7],[u+l,v-l*.7],[u+l,v+l*.7],[u-l,v+l*.7]].map(([c,d])=>P(c,d,y+.12+(d-v)*t*g))}
    for(const u of s<0?[-8]:[8.6,12,15.4,18.4]){loose('#3b3e42',PLAIN,()=>put(on(u,-5.3,.46),[0,1,0]));loose('#a9b6bd',GLASS,()=>put(on(u,-5.3,.34).map(q=>[q[0],q[1]+.04,q[2]]),[0,1,0]))}for(const u of even(a,b,4)){const [x,z]=L(u,-11.6);loose('#6b6f73',PLAIN,()=>k.cone(x,z,.42,.34,5.75,6.05,10));loose('#97a3a9',GLASS,()=>k.cone(x,z,.3,.28,6.03,6.1,10))}
  }})

  /* ---- The two long wings, each with a tall pavilion at the lake and a lower one at the gate ---- */
  const tall=(s,u0,u1,v0,v1)=>{
    const E=12.6,ring=box(u0,u1,v0,v1),[W,S,Q,N]=facesOf(ring),out=s<0?W:Q,inn=s<0?Q:W,four=even(.4,S.long-.4,4),five=even(.5,out.long-.5,5),I=v=>s<0?v1-v:v-v0,near=[-15.6,-19.4].map(I),above=[-6.2,-10.6].map(I)
    const open=[...[[S,four],[out,five]].flatMap(([f,l])=>[...win(f,.7,l,{h:2.4}),...win(f,5.35,l,{h:2.4}),...small(f,9.9,l)]),...win(inn,5.35,near,{h:2.4}),...small(inn,9.9,[...near,...above]),...win(inn,.9,[near[1]],{h:2.2}),gate(inn,near[0],.1,1.35,2.7)],low=[...base(S,-1.75,four),...base(out,-1.75,(s<0?five.slice(2):five.slice(0,3)))]
    k.using({ink:WHITE,kind:PLASTER},()=>{k.solid(ring,-.35,E+.05,{under:false,openings:open});k.solid(grow(ring,.1),-3.4,-.3,{under:false,openings:low})});leaf(inn,near[0],.1,1.35,2.65)
    for(const [f,l] of [[S,four],[out,five],[inn,[...above,...near].sort((a,b)=>a-b)]]){if(f!==inn){strips(f,l,.15,3.9);loose(CREAM,PLAIN,()=>block(f,-.1,f.long+.1,-.42,-.28,.14))}strips(f,l,f===inn?8.7:4.75,11.9)}
    for(const f of [S,out])string(f,4.35);string(inn,4.35,s<0?I(-13.4):0,s<0?inn.long:I(-13.4));for(const f of [W,S,Q,N])cornice(f,E);dark(inn,.4,[],0);hipped(u0,u1,v0,v1,E,18.7,4.2,7.2);chimney((u0+u1)/2,v0+4.6,18,20,1.2,1.6);pipe(S,.25,-2.2,E);pipe(S,S.long-.25,-2.2,E);lamp(inn,near[0]+(s<0?1.6:-1.6),3)
    if(s<0)for(const u of [1.9,5.2,8.6,12])climb(S,u,-2.6,2.2)
  }
  const arm=(s,u0,u1,v0,v1,c)=>{
    const E=9.45,ring=box(u0,u1,v0,v1),[W,,Q]=facesOf(ring),out=s<0?W:Q,inn=s<0?Q:W,l=even(.5,out.long-.5,c),q=even(.5,inn.long-.5,10),doors=s<0?[]:[4,7,10],in_=[2,6],o=[...win(out,5.6,l,{h:2.45,w:1.4}),...win(out,1.05,l.filter((_,i)=>!doors.includes(i)),{h:2.15,w:1.4}),...win(out,.25,l.filter((_,i)=>doors.includes(i)),{h:2.95,w:1.4,bars:[4,7,SASH],cross:.72}),...win(inn,5.6,q,{h:2.4}),...win(inn,1.05,q.filter((_,i)=>!in_.includes(i)),{h:2.1}),...in_.map(i=>gate(inn,q[i],.12,i===2?1.4:2,i===2?2.7:3.1))]
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring,-1.2,E+.05,{under:false,openings:o}));for(const i of in_)leaf(inn,q[i],.12,i===2?1.4:2,i===2?2.6:3);for(const f of [out,inn]){cornice(f,E);dark(f,.45,f===inn?in_.map(i=>[q[i],2.1]):doors.map(i=>[l[i],1.5]));pipe(f,.3,.1,E);pipe(f,f.long*.5+.1,.1,E);pipe(f,f.long-.3,.1,E)}lamp(inn,q[2]+1.5,3.1)
    if(s<0){for(let i=0;i<c;i++)climb(out,Math.min(out.long-.4,l[i]+1.45),.1,2.2+k.roll()*1.2,.6)}else for(const i of [3,4,7,8])climb(out,l[i]+1.45,.1,3+k.roll(),.65)
    hipped(u0,u1,v0,v1+.6,E,14.7,6.2,0);chimney((u0+u1)/2-.5,mix(v0,v1,.3),14,15.8,1.05,1.05);chimney((u0+u1)/2-.5,mix(v0,v1,.68),14,15.8,1.05,1.05)
    const f=out,y=u=>E-.15+u*(14.7-E)/((u1-u0)/2),g=(u,o)=>n.at(f,u,y(o)+.1,-o);for(const u of [f.long*.32,f.long*.66])loose('#a9b6bd',GLASS,()=>put([g(u-.4,1.9),g(u+.4,1.9),g(u+.4,2.6),g(u-.4,2.6)],[0,1,0]))
  }
  const end=(s,u0,u1,v0,v1)=>{
    const E=9.75,ring=box(u0,u1,v0,v1),[W,S,Q,N]=facesOf(ring),out=s<0?W:Q,inn=s<0?Q:W,five=even(.4,out.long-.4,5),four=even(.5,N.long-.5,4),d=s<0?4:0,o=[out,inn].flatMap(f=>[...win(f,5.6,five,{h:2.4,w:1.4}),...win(f,1.05,five.filter((_,i)=>f===out||i!==d),{h:2.15,w:1.4})]).concat(win(N,5.6,four,{h:2.4,w:1.4}),win(N,1.05,four,{h:2.15,w:1.4}),[gate(inn,five[d],.12,1.4,2.7)])
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring,-1.2,E+.05,{under:false,openings:o}));leaf(inn,five[d],.12,1.4,2.6);for(const f of [W,S,Q,N]){cornice(f,E);if(f!==S)dark(f,.45,f===inn?[[five[d],1.5]]:[])}pipe(out,.3,.1,E);pipe(inn,inn.long-.3,.1,E);lamp(inn,five[d]+(s<0?-1.5:1.5),3.1);hipped(u0,u1,v0,v1,E,15.2,5.8,5.8);chimney((u0+u1)/2,(v0+v1)/2+.8,14.4,16.6,1.2,1.7);slope(ROOF,TILES,P(u0+3,v1-2,11.6),P(u0+3,v1+5,11.6),P((u0+u1)/2,v1+5,12.6),P((u0+u1)/2,v1-2,12.6));slope(ROOF,TILES,P(u1-3,v1-2,11.6),P(u1-3,v1+5,11.6),P((u0+u1)/2,v1+5,12.6),P((u0+u1)/2,v1-2,12.6))
    if(s<0)for(const u of [3,6,9,12])climb(out,u,.1,2.5,.6)
  }
  story(['North wing with the palace church','Nordflügel mit der Schlosskirche'],['The church in this wing is the one room that survives from the baroque palace, which burned down in 1757. It has also served the parish since 1851.','Die Kirche in diesem Flügel ist der einzige erhaltene Raum des Barockschlosses, das 1757 abbrannte. Seit 1851 dient sie auch der Gemeinde.'],()=>{arm(-1,-33.6,-22.7,-55.7,-21.5,11);end(-1,-33.6,-20.8,-71,-55.7)})
  story(['North-west pavilion','Nordwestlicher Pavillon'],['Each long wing ends towards the lake in a pavilion of three storeys above a cellar with windows.','Jeder lange Flügel endet zum See hin in einem Pavillon mit drei Geschossen über einem Keller mit Fenstern.'],()=>tall(-1,-34.6,-20.8,-21.5,-3.5))
  story(['South wing','Südflügel'],['Johann Gottfried Rosenberg led the rebuilding after the fire. This wing was finished in 1759.','Johann Gottfried Rosenberg leitete den Wiederaufbau nach dem Brand. Dieser Flügel wurde 1759 vollendet.'],()=>{arm(1,21.2,33.4,-55.9,-21.2,12);end(1,20.4,33.4,-70.7,-55.9)
    const [x,z]=L(26.6,-42);loose('#eceae5',PLAIN,()=>k.cone(x,z,.09,.04,14.4,24,7))})
  story(['South-east pavilion','Südöstlicher Pavillon'],['The pavilion looks over the lawns of the park and the palace lake.','Der Pavillon blickt über die Rasenflächen des Parks und den Schlosssee.'],()=>tall(1,20.5,33.4,-21.3,-3.2))

  /* ---- Terrace, stairs and stone walls on the lake side ---- */
  const path=(pts,w,ink=PATH,dy=.08,kind=EARTH)=>loose(ink,kind,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.ceil(f.long/2.5)),p=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+dy,z]};for(let j=0;j<c;j++)put([p(j*f.long/c-(j?0:w*.4),-w),p((j+1)*f.long/c+(j<c-1?0:w*.4),-w),p((j+1)*f.long/c+(j<c-1?0:w*.4),w),p(j*f.long/c-(j?0:w*.4),w)],[0,1,0])}})
  const rail=(pts,h=.95)=>loose('#4a4d50',IRON,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[2]-a[2]),c=Math.max(1,Math.round(l/.42)),p=(t,e)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)+e,mix(a[2],b[2],t)];k.beam(p(0,h),p(1,h),.06);k.beam(p(0,.12),p(1,.12),.04);for(let j=0;j<=c;j++)k.beam(p(j/c,.02),p(j/c,h),j%4?.025:.045)}})
  /* A wall of flat field stones without mortar. */
  const dry=(a,b,y0,y1,t=.6)=>{const f=face(a,b);k.using({ink:STONE,kind:RUBBLE},()=>k.solid([a,b,f.at(f.long,-t),f.at(0,-t)],y0-.6,y1,{under:false}));for(let y=y0;y<y1-.05;y+=.24)for(let u=0;u<f.long-.2;){const w=.3+k.roll()*.7;loose(['#a5956f','#8b7c62','#b3a384','#7d7159','#9b8b66'][Math.floor(k.roll()*5)],PLAIN,()=>block(f,u+.02,Math.min(f.long,u+w),y+.02,Math.min(y1,y+.22),.03+k.roll()*.05));u+=w+.02}}
  story(['Terrace','Terrasse'],['Broad steps lead from the middle building to the garden. Stone walls hold the lawns above the lake.','Breite Stufen führen vom Mittelbau in den Garten. Steinmauern halten die Rasenflächen über dem See.'],()=>{
    for(const s of [-1,1]){const [a,b]=s<0?[-20.7,-12]:[12,20.4],r=box(a,b,-3.25,1.6),[W,S,E]=facesOf(r);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(r,-3,.02,{under:false,openings:[...[2.2,6].map(u=>[S.at(u),-1.7,'rect',.7,.7,.2,'dark'])]}));loose(CREAM,PLAIN,()=>{for(const f of [W,S,E])block(f,-.08,f.long+.08,-.12,.06,.1)});flat(r,'#b8b2a7',PAVING,.04);rail([P(a+.1,1.5,.05),P(b-.1,1.5,.05)]);rail(s<0?[P(b-.1,1.5,.05),P(b-.1,-.4,.05)]:[P(a+.1,1.5,.05),P(a+.1,-.4,.05)]);for(const u of [1,3.4,5.2,7.6])climb(S,u,-2.4,1.5,.7);loose(SASH,PLAIN,()=>{for(const u of [2.2,6])for(const d of [-.12,.12]){block(S,u+d-.03,u+d+.03,-1.7,-1,-.02,-.1);block(S,u-.35,u+.35,-1.35+d-.03,-1.35+d+.03,-.02,-.1)}})}
    flat([L(-12,-3.2),L(-12,1.2),L(12,1.2),L(12,-3.2)],'#b3ada2',PAVING,.03);k.using({ink:'#8a857b',kind:PAVING},()=>{for(let i=0;i<9;i++)k.solid(box(-12,12,-3.3,1.2+(9-i)*.36),i?-1.55+i*.172-.02:-2.2,-1.55+(i+1)*.172,{under:false})})
    for(const [a,b] of [[-14,-10],[-7.6,7.6],[10,14]])dry(L(a,6.6),L(b,6.6),TOP,-1.45);for(const s of [-1,1]){k.using({ink:'#94714f',kind:PAVING},()=>{for(let i=0;i<5;i++)k.solid(box(s*8.8-1.2,s*8.8+1.2,6,6.7+(4-i)*.34),TOP-.5,TOP+(i+1)*.18,{under:false})});dry(...(s<0?[L(-14,2),L(-14,6.6)]:[L(14,6.6),L(14,2)]),TOP,-1.45)}
    dry(L(-21.5,13.3),L(21.5,13.3),LOW,TOP+.02);dry(L(-21.5,7),L(-21.5,13.3),LOW,TOP+.02);dry(L(21.5,13.3),L(21.5,7),LOW,TOP+.02)
    const pot=(u,v,r,y)=>{const [x,z]=L(u,v);loose('#a8684c',PLAIN,()=>{k.cone(x,z,r*.6,r*.95,y,y+r*1.1,12);k.cone(x,z,r*1.05,r*1.05,y+r*1.1,y+r*1.3,12)});tree(x,z,{h:r*1.5,kind:'bush',y:y+r*1.1,ink:'#5c7a3e'})};for(const s of [-1,1]){pot(s*13.2,4.6,.5,-1.5);pot(s*16.5,5.4,.8,TOP);pot(s*18.6,11.6,.7,TOP);pot(s*6.6,12,.6,TOP)}
    for(const [u,v,c] of [[-3,-1.4,'#4a5a72'],[3.4,3.6,'#7a4a42'],[4.2,3.9,'#3f4a3a']])person(...L(u,v),k.roll()*360,{y:v<0?.05:mix(-.0,-1.5,(v-1.2)/3.2),coat:c})
  })
  const rim=(u0,u1,v0,v1,y,w,water,ink='#a79c8d')=>{for(const [a,b,c,d] of [[u0-w,u0,v0-w,v1+w],[u1,u1+w,v0-w,v1+w],[u0,u1,v0-w,v0],[u0,u1,v1,v1+w]])k.using({ink,kind:PAVING},()=>k.solid(box(a,b,c,d),y-1,y+.06,{under:false}));loose(water,WATER,()=>k.lid(box(u0,u1,v0,v1),y-.12))}
  story(['Pools and flower garden','Becken und Blumengarten'],['Queen Ingrid laid out the flower garden with her mother\'s garden at Sofiero in Scania in mind. Beside the north wing lies a pond in a sunken court.','Königin Ingrid legte den Blumengarten an und nahm sich dabei den Garten ihrer Mutter in Sofiero in Schonen zum Vorbild. Neben dem Nordflügel liegt ein Becken in einem vertieften Hof.'],()=>{
    rim(BATH[0],BATH[1],BATH[2],BATH[3],ground(...L(-28,11))-.02,1.3,'#4fa3bd');const y=ground(...L(-53,-46));flat(box(SUNK[0],SUNK[1],SUNK[2],SUNK[3]),'#a5988a',PAVING,y+.06);rim(-55.2,-51.6,-51.9,-39.8,y+.3,.5,'#4c5f50')
    const c=box(SUNK[0],SUNK[1],SUNK[2],SUNK[3]);for(let i=0;i<4;i++)dry(c[(i+1)%4],c[i],y,-.1,.5);const [fx,fz]=L(-53.4,-44);loose('#d9e4e8',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.785;k.beam([fx,y+1.2,fz],[fx+Math.cos(a)*.5,y+.1,fz+Math.sin(a)*.5],.05)}})
    const inks=['#d9b832','#c9584a','#8a6bb0','#d98a3a','#e4dfd2','#c77fa0','#b23a3a'],bed=(ring,many)=>{const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);flat(ring,'#6b5a45',EARTH);for(let i=0;i<many;i++){const x=mix(Math.min(...xs),Math.max(...xs),k.roll()),z=mix(Math.min(...zs),Math.max(...zs),k.roll());if(!within(ring,x,z))continue;const g=ground(x,z),q=.3+k.roll()*.42,t=k.roll();loose(t<.55?leafs[i%4]:inks[Math.floor(k.roll()*7)],LEAVES,()=>{k.cone(x,z,q*.7,q,g,g+q*.8,5,{under:false});k.cone(x,z,q,0,g+q*.8,g+q*1.4,5,{under:false})})}}
    bed(box(-44,-37.8,-68,-20),620);bed(box(-47.6,-45.4,-56,-36),90);bed(box(-62.5,-59.6,-56,-36),110);bed([[63,-11],[71,-5],[90,3],[98,11],[108,21],[105,37],[106,41],[87,93],[81,97],[79,105],[91,100],[109,55],[118,26],[114,11],[102,8],[83,-5]].reverse(),900)
  })

  /* ---- Court of honour, gate and guard houses ---- */
  const OVAL=curve([[6,7],[22,-10],[20.6,-12.5],[21.6,-16],[21,-20],[17,-23],[9,-22],[7,-24],[-9,-7],[-7.6,-5],[-9,0],[-6,5],[-1,7],[4,5]],true)
  story(['Court','Hof'],['The court opens towards the town. White posts with chains line the drive to the gate.','Der Hof öffnet sich zur Stadt hin. Weiße Pfosten mit Ketten säumen die Zufahrt zum Tor.'],()=>{
    flat([L(-22.7,-55.8),L(-22.7,-13.4),L(21.3,-13.4),L(21.3,-55.8)],GRAVEL,EARTH,.05);flat(box(-34,33,-91,-55.7),GRAVEL,EARTH,.04);for(const s of [-1,1])for(const [a,b,v0,v1] of [[19.2,21.2,-56,-13.5]])flat(s<0?box(-b-1.4,-a,v0,v1):box(a,b,v0,v1),'#a59c90',PAVING,.08);flat(OVAL,'#6f8a4a',EARTH,.12)
    loose('#8f877b',PAVING,()=>{for(let i=0;i<OVAL.length;i++){const a=OVAL[i],b=OVAL[(i+1)%OVAL.length];k.beam([a[0],.08,a[1]],[b[0],.08,b[1]],.25,.14)}})
    const post=(u,v)=>{const [x,z]=L(u,v),g={x,z,ux:.7228,uz:.6911,turn:0};loose(FOOT,PLAIN,()=>k.box(g,.84,.84,0,.28));loose('#ebe9e4',PLAIN,()=>{k.box(g,.78,.78,.28,.8);k.box(g,.92,.92,.8,.92);k.cone(x,z,.37,.36,.92,1.02,14);k.cone(x,z,.36,.27,1.02,1.22,14);k.cone(x,z,.27,0,1.22,1.36,14)});return [x,z]},chain=(l)=>loose('#33353a',IRON,()=>{for(let i=0;i<l.length-1;i++)for(let j=0;j<6;j++){const p=t=>[mix(l[i][0],l[i+1][0],t),.78-1.6*t*(1-t),mix(l[i][1],l[i+1][1],t)];k.beam(p(j/6),p((j+1)/6),.05)}})
    for(const s of [-1,1])for(const v of [-73.5,-80])chain([6.2,10.4,14.6,18.8].map(u=>post(s*u-1.7,v)));for(const s of [-1,1]){flat(box(s*12.5-1.7-7,s*12.5-1.7+7,-79.4,-74.1),'#a39a8e',PAVING,.1)}
    for(const [u,v] of [[-3,-20],[9,-19],[-12,-33],[3,-60],[-1,-84]])person(...L(u,v),k.roll()*360,{coat:['#4a4a52','#6a4a42','#5a6a52','#7a7264'][Math.floor(k.roll()*4)]})
  })
  /** The low houses beside the gate: a body with a hipped roof and a short wing with a gable to the drive. */
  const lodge=s=>{
    const M=s<0?[-17.8,-8.9]:[5.6,14.1],Q=s<0?[-8.9,-6]:[2.6,5.6],y=ground(...L((M[0]+M[1])/2,-97)),a=box(M[0],M[1],-103.4,-91),b=box(Q[0],Q[1],-103.3,-98);k.using({ink:WHITE,kind:PLASTER},()=>{const f=facesOf(a);k.solid(a,y-1,y+2.9,{under:false,openings:[...win(f[3],y+1,[2.2,6.2],{h:1.3,w:1.1,bars:[3,3,SASH],cross:0}),gate(f[1],4.4,y+.05,2.4,2.3)]});k.solid(b,y-1,y+2.9,{under:false})});leaf(facesOf(a)[1],4.4,y+.05,2.4,2.25,'#4f5a50');for(const f of facesOf(a))dark(f,.3,[],y)
    hipped(M[0],M[1],-103.4,-91,y+2.85,y+7.1,4.6,4.6,.3);const e=(u,v,h)=>P(u,v,y+h),u0=s<0?Q[0]-3:Q[0]-.05,u1=s<0?Q[1]+.05:Q[1]+3;for(const [v,t] of [[-103.6,-100.65],[-97.7,-100.65]])slope(ROOF,TILES,e(u0,v,2.75),e(u1,v,2.75),e(u1,t,5.9),e(u0,t,5.9));ridge(e(u0,-100.65,5.93),e(u1,-100.65,5.93));const g=s<0?face(L(-6,-98),L(-6,-103.3)):face(L(2.6,-103.3),L(2.6,-98));k.using({ink:WHITE,kind:PLASTER},()=>n.sheet(g,[[0,y+2.85],[g.long,y+2.85],[g.long/2,y+5.75]],.01));lamp(face(L(Q[1],-103.35),L(Q[0],-103.35)),s<0?.6:2.4,y+3.1)
  }
  story(['Gate','Tor'],['Two low houses flank the iron gate on the side of the town. Red sentry boxes stand beside it.','Zwei niedrige Häuser flankieren das Eisentor auf der Stadtseite. Daneben stehen rote Schilderhäuser.'],()=>{
    lodge(-1);lodge(1);const y=ground(...L(-1.7,-102)),q=(u,h,v=-103)=>P(u,v,y+h);for(const u of [-4.3,.9]){const [x,z]=L(u,-103),g={x,z,ux:.7228,uz:.6911,turn:0};k.using({ink:WHITE,kind:PLASTER},()=>k.box(g,.75,.75,y-.5,y+2.1));loose('#4a4a48',PLAIN,()=>{k.box(g,.95,.95,y+2.1,y+2.22);k.box(g,.7,.7,y+2.22,y+2.34)})}
    loose('#2c2e30',IRON,()=>{const fence=(a,b,A=-103,B=-103)=>{const c=Math.max(2,Math.round(Math.hypot(b-a,B-A)/.16)),p=(t,h)=>q(mix(a,b,t),h,mix(A,B,t));for(const h of [.2,1.5])k.beam(p(0,h),p(1,h),.05);for(let i=0;i<=c;i++)k.beam(p(i/c,.1),p(i/c,1.7),.03)};fence(-6,-4.7);fence(1.3,2.6);fence(-3.9,-3.6,-103,-100.9);fence(.5,.2,-103,-100.9)})
    for(const u of [-7.6,4.1]){const [x,z]=L(u,-104.7),f={x,z,ux:.7228,uz:.6911,turn:0};loose('#a63a30',WOOD,()=>{k.box(f,.95,.95,y,y+2.25);k.cone(x,z,.78,.06,y+2.25,y+3.05,4)});loose('#ece9e2',PLAIN,()=>{k.box(f,1,1,y+2.05,y+2.13);k.cone(x,z,.05,.09,y+3,y+3.2,6)});loose('#4a2a26',PLAIN,()=>{const g=face(L(u+.48,-105.18),L(u-.48,-105.18));block(g,.2,.76,y+.1,y+1.95,.02)})}
  })
  story(['Guard house','Wachgebäude'],['A half-timbered house with red beams stands by the drive.','An der Zufahrt steht ein Fachwerkhaus mit roten Balken.'],()=>{
    const a=[77.8,-57.8],b=[93.4,-42],f=face(a,b),l=f.long,d=7.5,y=ground(...f.at(l/2,-3)),r=[a,b,f.at(l,-d),f.at(0,-d)],us=even(4.4,l-.6,7),g=face(f.at(0,-d),a);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(r,y-1.5,y+3,{under:false,openings:[...win(f,y+1,us.filter((_,i)=>i!==3),{h:1.35,w:1.25,bars:[4,3,SASH],cross:0}),[f.at(us[3]),y+.1,'rect',1.1,2.3,.15,'door'],...win(g,y+1,[2,5.4],{h:1.3,w:1.1,bars:[3,3,SASH],cross:0})]}))
    loose(FOOT,PLAIN,()=>{block(f,0,l,y-1,y+.35,.05);block(g,0,d,y-1,y+.35,.05)});loose(TIMBER,WOOD,()=>{for(const h of [.4,2.75])block(f,3.6,l,y+h,y+h+.2,.04);for(const u of [3.7,...us.flatMap(u=>[u-.8,u+.8]),l-.1])block(f,u-.09,u+.09,y+.4,y+2.9,.045);for(const u of us.filter((_,i)=>i!==3))block(f,u-.75,u+.75,y+.82,y+1,.04)})
    const e=(u,o,h)=>n.at(f,u,y+h,o),t=[e(3.9,-d/2,6.6),e(l-3.9,-d/2,6.6)],c=[e(-.4,.4,2.85),e(l+.4,.4,2.85),e(l+.4,-d-.4,2.85),e(-.4,-d-.4,2.85)];slope(RED,TILES,c[0],c[1],t[1],t[0]);slope(RED,TILES,c[2],c[3],t[0],t[1]);slope(RED,TILES,c[1],c[2],t[1]);slope(RED,TILES,c[3],c[0],t[0]);for(const [p,q] of [[c[0],t[0]],[c[3],t[0]],[c[1],t[1]],[c[2],t[1]],t])loose('#8f4c3a',PLAIN,()=>k.beam(p,q,.26,.18));const s=f.frame(5.4,-d/2);k.using({ink:WHITE,kind:PLASTER},()=>k.box(s,1,1,y+5.8,y+7.9))
  })

  /* ---- Park ---- */
  const WAYS=[[[-139,-112],[-118,-108],[-79,-122],[-60,-124],[-50,-120],[-37,-111],[-23,-100],[12,-63],[25,-51]],[[-118,-108],[-101,-92],[-31,-19]],[[12,-63],[-31,-19],[-52,2],[-41,12]],[[-183,-9],[-161,7],[-148,10],[-114,7],[-99,-3],[-63,-20]],[[61,-12],[8,46],[6,54],[22,71],[41,81],[70,113],[80,126],[97,134]],[[47,-28],[61,-12],[70,-4],[103,9],[112,20],[108,40],[87,92],[81,105],[70,113]],[[12,-63],[51,-94],[59,-109],[75,-130],[104,-159],[136,-206]],[[-5,-80],[-9,-94],[-10,-106],[-3,-145],[8,-162],[36,-177],[42,-193],[41,-205]],[[41,-205],[15,-194],[-19,-157],[-52,-155],[-87,-164],[-103,-155],[-139,-112]]]
  for(const w of WAYS)path(curve(w),1.1);path([[25,-51],[46,-29]],1.6);path([[19.5,-23.5],[61,-67]],2.3,GRAVEL,.14);path([L(20,11),L(-20,11)],.8,'#a8a08f',.07);path([L(-22.5,6),L(-34,2),L(-36,-7)],.9,'#a8a08f')
  loose('#4c5c4c',WATER,()=>NORTH.forEach(r=>k.lid(r,MERE)))
  const heap=['#5c7a36','#668640','#52702f','#5f7f38','#728a44'],oak=(x,z,h,ink)=>{if(!sea.wet(x,z)&&!meres.wet(x,z))tree(x,z,{h,kind:'round',ink:ink||heap[Math.floor(k.roll()*5)]})}
  /* A large old tree: many heaps of leaves over a thick trunk. */
  const great=(x,z,h,ink)=>{const y=ground(x,z)-.2;loose('#5b4a39',WOOD,()=>{k.cone(x,z,h*.035,h*.024,y,y+h*.42,7);for(let i=0;i<4;i++){const a=i*1.57+k.roll();k.beam([x,y+h*.24,z],[x+Math.cos(a)*h*.16,y+h*.46,z+Math.sin(a)*h*.16],h*.022)}})
    for(let i=0;i<26;i++){const t=i/25,a=i*2.4+k.roll()*.6,d=h*(i<10?.27:i<20?.21:.07)*(.8+k.roll()*.35),v=y+h*(i<10?.33+k.roll()*.12:i<20?.5+k.roll()*.14:.7+k.roll()*.12),r=h*(.12+k.roll()*.04),c=[x+Math.cos(a)*d,z+Math.sin(a)*d];loose(ink[i%3],LEAVES,()=>{k.cone(...c,r*.5,r,v-r*.75,v-r*.05,7,{under:false});k.cone(...c,r,r*.72,v-r*.05,v+r*.55,7,{under:false});k.cone(...c,r*.72,0,v+r*.55,v+r,7,{under:false})})}}
  great(48,30,17,['#5a3338','#6a3b3f','#4c2c33']);great(-66,-24,19,['#557233','#5f7d3a','#4c682f']);great(94,24,15,['#557233','#5f7d3a','#4c682f']);great(-84,-52,20,['#557233','#5f7d3a','#4c682f']);great(-48,-66,17,['#5f7d3a','#6b8a42','#557233']);great(20,62,16,['#5f7d3a','#6b8a42','#557233'])
  for(let i=0;i<150;i++){const a=k.roll()*6.283,r=62+k.roll()*150,x=Math.cos(a)*r+5,z=Math.sin(a)*r-20,[u,v]=back(x,z);if(sea.near(x,z)<9||meres.near(x,z)<8||Math.abs(u)<44&&v<45||u>30&&u<110&&v>-70&&v<8||WOODS.some(w=>within(w,x,z))||x>115&&z>-150)continue;if(WAYS.some(w=>w.some((p,j)=>j&&(()=>{const f=face(w[j-1],p),t=(x-w[j-1][0])*f.d[0]+(z-w[j-1][1])*f.d[1],o=Math.abs((x-w[j-1][0])*f.n[0]+(z-w[j-1][1])*f.n[1]);return t>-2&&t<f.long+2&&o<3})())))continue;oak(x,z,9+k.roll()*8)}
  // Bushes and reeds along the lake, open before the terrace.
  for(let i=0;i<SEA.length;i++){const f=face(SEA[i],SEA[(i+1)%SEA.length]);if(Math.hypot(...f.at(f.long/2))>210)continue;for(let u=1;u<f.long;u+=2.3){const [x,z]=f.at(u,(within(SEA,...f.at(f.long/2,1))?1:-1)*(k.roll()*2.4-.6)),[a,b]=back(x,z),mid=Math.abs(a)<15;if(!mid&&k.roll()<.2)oak(x-(x+20)*.0,z,3+k.roll()*4);loose(k.roll()<.5?'#8a8f56':'#6f8247',LEAVES,()=>{for(let j=0;j<(mid?2:5);j++){const p=x+(k.roll()-.5)*2.4,q=z+(k.roll()-.5)*2.4;k.cone(p,q,.22,.04,LAKE-.1,LAKE+.9+k.roll()*.7,4,{under:false})}})}}
  // Clipped hedges beside the gate pavilions.
  for(const s of [-1,1])n.hedge([L(s*35.5,-70),L(s*52,-70)],0,{h:3.2,w:1.6,ink:'#4a6130'});n.hedge([L(-20,-91),L(-34,-91)],0,{h:3,w:1.6,ink:'#4a6130'});n.hedge([L(16,-91),L(33,-91)],0,{h:3,w:1.6,ink:'#4a6130'})

  /* ---- Woods as a roof of leaves over their real outlines, with whole trees along the edge ---- */
  const rough=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},S=12,cells=new Set();for(let i=-54;i<54;i++)for(let j=-54;j<54;j++)if(WOODS.some(r=>within(r,(i+.5)*S,(j+.5)*S))&&!sea.wet((i+.5)*S,(j+.5)*S)&&!meres.wet((i+.5)*S,(j+.5)*S))cells.add(i+','+j)
  const inside=(i,j)=>[[0,0],[-1,0],[0,-1],[-1,-1]].every(([a,b])=>cells.has((i+a)+','+(j+b))),crown=(i,j)=>{const x=(i+(rough(i,j)-.5)*.7)*S,z=(j+(rough(j,i)-.5)*.7)*S;return [x,ground(x,z)+(inside(i,j)?9+rough(i+9,j)*7:1.5),z]}
  for(const [q,ink] of ['#5a7538','#66803d','#4f6a34','#728a44'].entries())loose(ink,LEAVES,()=>{for(const c of cells){const [i,j]=c.split(',').map(Number);if(Math.floor(rough(i*3,j*7)*4)!==q)continue;const [a,b,d,e]=[crown(i,j),crown(i,j+1),crown(i+1,j+1),crown(i+1,j)];put([a,b,d],[0,1,0]);put([a,d,e],[0,1,0])}})
  WOODS.forEach(r=>r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]);for(let u=5;u<f.long;u+=12+k.roll()*9){const [x,z]=f.at(u,(k.roll()-.5)*8);if(Math.hypot(x,z)<620&&!sea.wet(x,z)&&!meres.wet(x,z))tree(x,z,{h:13+k.roll()*6,kind:k.roll()<.7?'crown':'round',ink:['#5a7538','#66803d','#4f6a34'][i%3]})}}))
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:LAKE,clear:(x,z)=>Math.hypot(x+5,z+5)<118||meres.near(x,z)<3||x>-140&&x<100&&z>-215&&z<0,tree,trees:260,street:'#8f8c88',ground:'#9a9c78',roofs:[[RED,TILES],['#8a5a4a',TILES],['#5b5d61',TILES],['#94604c',TILES]],walls:['#e4e0d8','#dcd6c8','#a86f5b','#d8c9a8','#b27a64']})
}

export const castle={
  id:'graasten',name:['Gråsten Palace','Schloss Gravenstein'],place:['Denmark','Dänemark'],spot:[9.59528,54.92563],zero:6,dem:'graasten',usual:2025,seed:1759,reach:230,sea:{y:LAKE,ink:'#4b6068'},
  soil:{uGrass:'#6f9043',uDry:'#879650',uSoil:'#82765a',uRock:'#7f7768',uTree:'#4a6030'},sun:[212,38],air:['#8bb3d2','#dfe6e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The palace as it has stood since the middle building of 1842, with its gate, terraces, lake and park.','Das Schloss, wie es seit dem Mittelbau von 1842 steht, mit Tor, Terrassen, See und Park.']]],
  home:[[-9,5,6],228,16,172],cover:[[-18,5,18],236,9,104],mini:{view:[[2,5,2],226,32,142],foot:-3},
  sights:[
    [['Garden front','Gartenfront'],[-19,7,19],224,5,50],[['Across the lake','Über den See'],[-18,5,16],224,4,150],[['Court','Hof'],[-6,6,6],44,9,78],[['Bell tower','Glockenturm'],[-17,19,17],196,8,30],
    [['Gate','Tor'],[33,2,-34],50,9,62],[['North wing and flower garden','Nordflügel und Blumengarten'],[-20,4,-26],300,12,72],[['South wing','Südflügel'],[26,5,14],136,8,84],[['Palace, lake and park from the air','Schloss, See und Park aus der Luft'],[0,0,-6],205,36,290]
  ],
  cuts:[],
  story:[
    ['A small hunting seat stood here in the middle of the sixteenth century. It burned down in 1603 and was rebuilt. The Ahlefeldt family owned the estate until 1725.','Mitte des 16. Jahrhunderts stand hier ein kleines Jagdschloss. Es brannte 1603 ab und wurde neu gebaut. Bis 1725 gehörte das Gut der Familie Ahlefeldt.'],
    ['Shortly before 1700 Frederik Ahlefeldt replaced it with a grand baroque palace of three wings round a court. In 1757 fire destroyed all of it but the church.','Kurz vor 1700 ersetzte Frederik Ahlefeldt es durch ein prächtiges Barockschloss mit drei Flügeln um einen Hof. 1757 zerstörte ein Brand alles bis auf die Kirche.'],
    ['Johann Gottfried Rosenberg led a plainer rebuilding. The south wing was finished in 1759, the middle building followed in 1842.','Johann Gottfried Rosenberg leitete einen schlichteren Wiederaufbau. Der Südflügel war 1759 fertig, der Mittelbau folgte 1842.'],
    ['The Danish state bought the palace after North Schleswig joined Denmark in 1920. Restored in 1935 and 1936, it became the summer home of Crown Prince Frederik and Crown Princess Ingrid.','Nach dem Anschluss Nordschleswigs an Dänemark 1920 kaufte der dänische Staat das Schloss. 1935 und 1936 restauriert, wurde es Sommersitz von Kronprinz Frederik und Kronprinzessin Ingrid.'],
    ['The Danish royal family still spends part of the summer here. The kitchen garden has been open to visitors since 2020.','Die dänische Königsfamilie verbringt hier bis heute einen Teil des Sommers. Der Küchengarten ist seit 2020 für Besucher geöffnet.']
  ],
  themes:[],
  sources:[['Lex, the Danish national encyclopedia: Gråsten Slot (Danish)','https://lex.dk/Gr%C3%A5sten_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Wings, gate houses, waters and paths follow the outlines in OpenStreetMap. Heights and windows of the lake side and the court were read from straight photographs with the widths in that plan as a scale. The outer sides of the long wings were drawn after slanting photographs. Levels of the terraces and pools, the flower beds and most single trees of the park are estimates. The church and the other rooms inside are not shown.','Flügel, Torhäuser, Gewässer und Wege folgen den Umrissen in OpenStreetMap. Höhen und Fenster der Seeseite und des Hofes wurden aus frontalen Fotografien abgelesen, mit den Breiten in diesem Grundriss als Maßstab. Die Außenseiten der langen Flügel sind nach schrägen Fotografien gezeichnet. Die Höhen der Terrassen und Becken, die Blumenbeete und die meisten einzelnen Bäume des Parks sind geschätzt. Die Kirche und die übrigen Innenräume sind nicht gezeigt.'],
  land,build
}
