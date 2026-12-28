import {ASHLAR,BRICK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf} from './facade.js'
import {caps} from './caps.js'
import {props} from './props.js'
import {carpenter,leaves,spot} from './timber.js'
import {townOf} from './town.js'
import {inValley} from './valley.js'
import {edge} from './wards.js'
import around from './towns/creuzburg.js'

// Creuzburg above the river Werra. Metres around 10.2448 E, 51.0514 N, level 0 is 190 m above the sea.
// Places from the aerial picture of the state survey of Thuringia, whose north is turned by a degree: D turns them back.
// Heights from two photographs solved together with those places. The court before the tower house lies at 32.
const D=(x,z)=>[x-.017*z,z+.017*x],all=(...l)=>l.map(q=>D(...q)),mix=(a,b,t)=>a+(b-a)*t,soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const TOWER=all([6.5,57.1],[18.7,57.9],[19.4,49.2],[7.2,47.4]),DUKE=all([-35.5,36.3],[-9.8,49.7],[-6.5,38.8],[-34.9,25.1]),MIDDLE=all([-10.4,49.5],[7.2,57.4],[8.2,47.8],[-7.4,40.7])
const STAIR=[[-22.4,30.1],[-14.6,35.5],[-12.7,31.2],[-20.8,27.5]],PINK=all([21.8,48.2],[27.2,53.8],[32.6,48.3],[26.7,42.8]),POTTERY=all([41.9,19.1],[50.4,22.8],[52.5,15.5],[44.8,12.1])
const OUTER=all([35.3,47],[43.8,37.1],[50,23.2]),INNER=all([28,42.2],[34.7,32.2],[41.1,20]),CREST=all([31,45.1],[40,34.2],[46.2,21.8])
const YELLOW=[[40.7,-1.2],[55.9,2.3],[58.8,-9.2],[43.1,-12.7]],ANNEX=[[46.2,-18.9],[44.6,-12.3],[57.6,-9.6],[58.6,-18.9]],BAKE=[[-38.4,4.6],[-36.8,22.2],[-30,22.2],[-31.6,4.5]],GATE=[[-37.9,22.1],[-37.4,26.6],[-30.4,29.2],[-29.9,22.1]],WELL=[[17.1,31.2],[14.1,37.4],[18.9,39.7],[21.8,33.4]]
// The ring wall, its middle line against the clock, and the heights of its top.
const WEST=[[-39.5,-14.2,38.9],[-37.3,19.4,39.2],[-36.6,24.6,39.3]],NORTH=[[37.9,-41,37.9],[-7.6,-25.6,38.4],[-39.5,-14.2,38.9]],EAST=[[59.2,-6,37.2],[60.8,-19,37.1],[61,-30,37],[57.6,-36.2,37],[50.7,-40.6,37.2],[37.9,-41,37.9]]
const ZWINGER=all([-45.6,34.7],[-45,35.6],[-39.8,39.7],[-30.2,45.4],[-21.2,49.7],[-6,56.1],[2.6,57.8],[9.8,60.6],[17.9,62.5],[25,57.5],[32.8,49.4])
const COURT=[[-35.4,-11.6],[-34.2,4.5],[-33,20],[-34,22.5],[-34.4,27.2],[-7,40.4],[-7.4,42],[6.2,48.4],[18.6,50.4],[24,46],[28.6,42.6],[35,33],[41.4,21],[46,16.5],[51.4,12.5],[52.6,8],[54.2,1.2],[55.8,-9],[56.4,-21],[56.6,-29.4],[54,-34.4],[48,-37.4],[36.6,-37],[-6.6,-21.6]]
const SHELF=[[-80,2],[-52,20],[-47,22],...ZWINGER,[46,48],[56,34],[60,22],[68,8],[70,-6],[69,-24],[63,-41],[50,-48],[36,-48],[-8,-33],[-44,-20],[-60,-13]]
const FOOT=[[-60,0,31.2],[-45,-15,31.4],[-45,15,31.6],[-42,24,31.9],[-42,33,32.4],[-33,40,32.5],[-20,47,31.2],[0,56,30.1],[12,60.6,29.5],[25,55,29.3],[40,45,29.4],[53,27,29.8],[60,9,32.4],[62,2,33.1],[62,-8,31.6],[65,-25,29.6],[48,-46,29.5],[10,-37,30.3],[-20,-26,30.8]]
const LINE=[[-30,21.9],[-21,20.2],[-12,18.7],[3.5,18],[16,16.4],[27,14],[31.4,10],[40,-3.4]],PARK=[[-46,-17],[-46,18.6],[-55,16.6],[-77,1.6],[-60,-11]],PASS=[[-39,27.4],[-39,21.6],[-30,21.8],[-21,20.2],[-19,28],[-24,30.2]],GARDEN=34.5
const lineZ=x=>{for(let i=1;i<LINE.length;i++)if(x<LINE[i][0]){const [a,b]=[LINE[i-1],LINE[i]];return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]))}return -3.4}
/** The ground within the walls: the court, the garden above it, the lane that climbs from the west gate. */
const court=(x,z)=>32+2.5*soft(-x,-12,20)+1.2*soft(x-z*.6,22,47)
const inner=(x,z)=>{
  if(within(PASS,x,z))return 32+2.4*soft(x,-31,-20)
  if(x>=39.6)return mix(33.3,34.3,soft(-z,9,20))
  return z<lineZ(x)-(x<31?2.7:3.4)?GARDEN:Math.min(GARDEN,court(x,z))
}
const foot=(x,z)=>{let s=0,w=0;for(const [a,b,y] of FOOT){const q=1/((x-a)**2+(z-b)**2+4)**2;s+=q*y;w+=q}return s/w}
/** The hill by hand, as the heights from the satellite carry the walls and the tops of the trees. */
export function land(x,z,natural){
  if(Math.abs(x)>330||Math.abs(z)>330)return natural
  if(within(COURT,x,z))return inner(x,z)
  if(within(PARK,x,z))return 31.4
  const d=within(SHELF,x,z)?0:edge(SHELF,x,z),south=z>24&&x<34?1:0,ridge=31-Math.max(0,-76-x)*.2-Math.max(0,Math.abs(z+2+(x+80)*.09)-5)*.45-Math.max(0,-152-x)*.4
  const low=mix(16.5,5.6,soft(z,-70,105)),plain=mix(Math.min(natural,low),natural,soft(d,80,190))
  const hill=foot(x,z)-2.6*south*soft(d,0,1.4)-mix(.5,.64,soft(z,0,60))*Math.max(0,d-1)
  return Math.max(plain,hill,x<-60?ridge:-99)+(d>4&&d<70?Math.sin(x*.27+z*.19)*Math.sin(z*.23-x*.13)*.5:0)
}

const STONE='#cdb68f',WARM='#d2b98f',GREY='#b3a68f',SAND='#dcc9a2',TILE='#bd5f48',OLD='#ad5b45',PANTILE='#c25f40',WHITE='#eeebe3',PINKISH='#e3b9a3',OCHRE='#efd598',CREAM='#efe6c6',BROWN='#3f332b',WINE='#7c3230',DARKWOOD='#4a3b30',GRAVEL='#a89f90',LAWN='#5d7639',HEDGE='#40592f',ZINC='#8d9294'
const BITS=['#dcc79e','#b89f78','#c2a27a','#a8987c','#e2d2ac','#b48a62','#98907f','#cdbb98']

// The houses of the town close to the hill. The woods on the slope are drawn here tree by tree.
let near
const homes=()=>near||=townOf(around).houses.map(h=>h.rings[0]).filter(r=>Math.hypot(...r[0])<190)

function build(k,ground){
  const C=carpenter(k,{stone:STONE,trim:SAND,roof:TILE,beam:BROWN,dark:'#54433a',bar:'#6d4c38'}),{block,loose,lights,quoins,truss,sheds,dormer,figure,arch,flag}=C,{cap}=caps(k,C),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),paint=(ink,kind,draw)=>k.using({ink,kind},draw),sheet=(f,pts,o=.03)=>k.polygon(pts.map(([u,y])=>spot(f,u,o,y)))
  const P=(q,y)=>[q[0],q[1],y],lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),row=(a,b,n)=>Array.from({length:n},(_,i)=>mix(a,b,n>1?i/(n-1):0)),middle=r=>[0,1].map(i=>r.reduce((s,q)=>s+q[i]/r.length,0)),turned=f=>Math.atan2(f.n[0],-f.n[1])*57.2958,post=(x,z,t=0)=>({x,z,turn:t,ux:Math.sin(t/57.2958),uz:-Math.cos(t/57.2958)})
  /* Stones of other colours in the masonry; free: [u, y, width, height] of openings. */
  const stones=(f,u0,u1,y0,y1,free=[],every=.9,o=.025)=>{for(let i=0,c=Math.round((u1-u0)*(y1-y0)*every);i<c;i++){const w=.25+k.roll()*.55,h=.14+k.roll()*.2,u=u0+k.roll()*Math.max(.01,u1-u0-w),y=y0+k.roll()*Math.max(.01,y1-y0-h);if(free.some(([a,b,p,q])=>u<a+p/2+.3&&u+w>a-p/2-.3&&y+h>b-.35&&y<b+q+.35))continue;const e=.05;loose(BITS[i%8],PLAIN,()=>sheet(f,[[u+e,y],[u+w-e,y+.01],[u+w,y+h*.5],[u+w-e,y+h],[u+e,y+h-.01],[u,y+h*.5]],o))}}
  const ivy=(f,u0,u1,y0,y1,every=3)=>{for(let i=0,c=Math.round((u1-u0)*(y1-y0)*every);i<c;i++){const u=mix(u0,u1,k.roll()),y=mix(y0,y1,k.roll()**1.25);loose(['#4b6a31','#5a7a38','#3f5b2b','#66853f'][i%4],LEAVES,()=>leaves(k,f,u,y,i))}}
  /* Windows of one row. o: w, h, n lights, frame ink, rim, bar ink. */
  const win=(f,y,us,{w=1,h=1.6,n=1,ink=SAND,rim=.17,bar='#6d4c38',bars=[2,3],kind='rect',sill=true,deep=.28,back='pane',gap=.16}={})=>us.flatMap(u=>lights(f,u,y,{n,w,h,gap,kind,deep,back,over:false,sill,ink,frame:rim?[ink,rim]:undefined,bars:bars&&back==='pane'?[...bars,bar]:undefined}))
  const free=(f,list)=>list.map(([[x,z],y,,w,h])=>[(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],y,w,h])
  /* A house of masonry with openings by faces: {0: [...]}, stones on the faces of `bits`. */
  const house=(ring,y0,y1,own={},{ink=STONE,kind=RUBBLE,bits=[],low=y0,every}={})=>{const f=facesOf(ring);paint(ink,kind,()=>k.solid(ring,y0,y1,{under:false,openings:Object.values(own).flat()}));for(const i of bits)stones(f[i],.05,f[i].long-.05,low,y1-.1,free(f[i],own[i]||[]),every);return f}
  const roof=(faces,base,ink=TILE,over=.4,bare)=>cap(faces,base,{ink,over,bare,skirt:{ink:STONE,kind:RUBBLE}}),bar=(f,u0,u1,y0,y1,o1,o0)=>k.solid([f.at(u0,o1),f.at(u1,o1),f.at(u1,o0),f.at(u0,o0)],y0,y1)
  const pipe=(f,u,y0,y1)=>loose(ZINC,IRON,()=>{const [x,z]=f.at(u,.12);k.cone(x,z,.06,.06,y0,y1,6);k.cone(x,z,.09,.16,y1-.05,y1+.25,6)}),gutter=(f,a,b,y,o=.45)=>loose(ZINC,IRON,()=>k.beam(spot(f,a,o,y),spot(f,b,o,y),.13,.1))
  const lamp=(f,u,y)=>loose('#33363a',IRON,()=>{k.beam(spot(f,u,.0,y+.5),spot(f,u,.45,y+.5),.05);const [x,z]=f.at(u,.42);k.cone(x,z,.06,.16,y,y+.36,6);k.cone(x,z,.19,.03,y+.36,y+.52,6)})
  const ridge=(a,b,y,ink=OLD)=>loose(ink,PLAIN,()=>k.beam([a[0],y+.03,a[1]],[b[0],y+.03,b[1]],.26,.16))
  const flue=(q,y0,y1,w=.8,ink='#a8604a')=>{const g=post(q[0],q[1],26);paint(ink,BRICK,()=>k.box(g,w*1.4,w,y0,y1));loose('#8f8a82',PLAIN,()=>k.box(g,w*1.4+.16,w+.16,y1,y1+.1))}
  /* A wall along its middle line [x, z, top]. ragged: how much its broken top goes up and down; merlons: with battlements. */
  function wall(path,{t=1.6,ink=GREY,ragged=0,merlons=false,deep=2,base,bits=.35,cope=true}={}){
    path.slice(1).forEach((b,i)=>{
      const a=path[i],f=face([a[0],a[1]],[b[0],b[1]]),l=f.long,n=Math.max(1,Math.round(l/(ragged?2.6:5))),h=t/2,ends=Array.from({length:n+1},(_,j)=>mix(a[2],b[2],j/n)-(ragged&&j&&j<n?k.roll()*ragged:0)),low=u=>base??Math.min(ground(...f.at(u,h+1)),ground(...f.at(u,-h-1)),ground(...f.at(u,h)))-deep
      paint(ink,RUBBLE,()=>{for(let j=0;j<n;j++){const u=j*l/n-(j?0:h*.5),v=(j+1)*l/n+(j===n-1?h*.5:0),lu=low(u),lv=low(v),A=o=>[spot(f,u,o,lu),spot(f,v,o,lv),spot(f,v,o,ends[j+1]),spot(f,u,o,ends[j])],O=A(h),I=A(-h);k.quad(...O);k.quad(I[1],I[0],I[3],I[2]);k.quad(O[3],O[2],I[2],I[3]);if(!j)k.quad(I[0],O[0],O[3],I[3]);if(j===n-1)k.quad(O[1],I[1],I[2],O[2])}})
      if(bits){const top=Math.min(...ends);for(const g of [f,face([b[0],b[1]],[a[0],a[1]])])stones(g,.2,l-.2,Math.max(ground(...g.at(l/2,h+1)),top-9),top-.15,[],bits,h+.02)}
      if(merlons){const c=Math.max(1,Math.round(l/2.6)),e=l/c,top=u=>mix(a[2],b[2],u/l);paint(ink,RUBBLE,()=>{for(let j=0;j<c;j++){const u=(j+.5)*e,y=top(u);bar(f,j*e,j*e+e,y-.2,y+.3,h,h-.6);bar(f,u-.82,u+.82,y+.25,y+1.35,h,h-.6)}});loose('#c0b7a4',PLAIN,()=>{for(let j=0;j<c;j++){const u=(j+.5)*e,y=top(u)+1.35;bar(f,u-.86,u+.86,y,y+.14,h+.04,h-.64);bar(f,u-.7,u+.7,y+.14,y+.26,h-.08,h-.52)}})}
      else if(cope)loose('#bdb29d',PLAIN,()=>{for(let u=0;u<l;){const w=.5+k.roll()*.7,s=u/l*n,j=Math.min(n-1,Math.floor(s)),y=mix(ends[j],ends[j+1],s-j);if(k.roll()>.12)bar(f,u,Math.min(l,u+w-.04),y-.08,y+.06+k.roll()*(ragged?.32:.12),h+.05,-h-.05);u+=w}})
    })
  }
  const lay=(path,wide,ink=GRAVEL,kind=EARTH,lift=.07)=>loose(ink,kind,()=>path.slice(1).forEach((p,i)=>{const f=face(path[i],p),c=Math.max(1,Math.round(f.long/2.4)),q=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+lift,z]};for(let j=0;j<c;j++){const a=f.long*j/c-(j?0:.3),b=f.long*(j+1)/c+.3;for(const [s,t] of [[wide/2,0],[0,-wide/2]])k.quad(q(a,s),q(b,s),q(b,t),q(a,t))}}))
  const slab=(ring,y,ink,kind=EARTH)=>paint(ink,kind,()=>k.lid(ring,y)),hedge=(path,w=.9,h=1,y)=>loose(HEDGE,LEAVES,()=>path.slice(1).forEach((p,i)=>{const f=face(path[i],p),c=Math.max(1,Math.round(f.long/2));for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c+.05,g=y??ground(...f.at((a+b)/2));bar(f,a,b,g-.2,g+h+k.roll()*.08,w/2,-w/2)}}))

  story(['Tower house','Turmhaus'],['The oldest house of the castle, begun about 1170 under Landgrave Ludwig II. The twin windows under round arches belong to that time. Today it houses the museum.','Das älteste Haus der Burg, um 1170 unter Landgraf Ludwig II. begonnen. Aus dieser Zeit stammen die Doppelfenster unter Rundbögen. Heute gehört es zum Museum.'],()=>{
    const f=facesOf(TOWER),[S,E,N]=f,wood={bar:'#efece2',w:.92,h:1.15,bars:[2,2]},own={
      0:[...win(S,42.2,[2,4.05,6.1,8.15,10.2],wood),...win(S,37.1,[3.5],{...wood,h:1.45,n:2}),...win(S,37.1,[8.2],{...wood,h:1.45,n:3,w:.8})],
      1:win(E,41,[5.2],{w:1,h:2.1,kind:'round',rim:0,back:'dark',sill:false}),
      2:[...win(N,42.3,[2.1,4.2,8.5,10.4],wood),...win(N,42.1,[6.4],{...wood,h:1.6}),...win(N,37.2,[4.6,9.1],{...wood,w:1.05,h:1.55,bars:[3,3]}),...win(N,33.5,[4.9,9.5],{w:.52,h:1.45,n:2,gap:.26,kind:'round',rim:0,back:'dark',deep:.5})]}
    house(TOWER,27,44.5,own,{ink:WARM,bits:[0,1,2],low:30,every:1.5})
    loose(SAND,PLAIN,()=>{arch(E,5.2,41,42.6,.5,.22,.06);for(const u of [4.9,9.5]){arch(N,u,33.5,34.55,.88,.3,.07,12);block(N,u-1.2,u+1.2,33.22,33.5,.16)}for(const u of [3.2,6.6,10.4])block(N,u-.2,u+.2,32.3,32.9,.1)})
    for(const g of [S,N,E])for(const u of [0,g.long])quoins(g,u,30,44.3,{ink:'#d6bf95',w:.85,h:.46,out:.045})
    // Steep roof with half-hips whose lower part is hung with tiles, almost upright.
    const y0=44.5,y1=46.8,y2=51,[sw,se,ne,nw]=TOWER,R=[D(9,52.5),D(17.9,53.3)],t=(y1-y0)/(y2-y0),out=(p,e,q)=>[p[0]+f[q].n[0]*e,p[1]+f[q].n[1]*e]
    const A=out(lerp(sw,R[0],t),.75,3),B=out(lerp(se,R[1],t),.3,1),Q=out(lerp(ne,R[1],t),.3,1),V=out(lerp(nw,R[0],t),.75,3)
    roof([[P(sw,y0),P(se,y0),P(B,y1),P(R[1],y2),P(R[0],y2),P(A,y1)],[P(ne,y0),P(nw,y0),P(V,y1),P(R[0],y2),P(R[1],y2),P(Q,y1)],[P(se,y0),P(ne,y0),P(Q,y1),P(B,y1)],[P(B,y1),P(Q,y1),P(R[1],y2)],[P(nw,y0),P(sw,y0),P(A,y1),P(V,y1)],[P(V,y1),P(A,y1),P(R[0],y2)]],y0-.05,TILE,.22,(x,z)=>[E,f[3]].some(g=>{const [a,b]=g.at(g.long/2);return Math.hypot(x-a,z-b)<.1}))
    loose(OLD,PLAIN,()=>{for(const g of [E,f[3]])block(g,-.15,g.long+.15,y0-.12,y0+.1,.14,-.1)})
    loose(OLD,SLATE,()=>{for(const [p,q] of [[B,Q],[V,A]]){const g=face(p,q);k.quad(spot(g,-.3,.22,y1-.16),spot(g,g.long+.3,.22,y1-.16),spot(g,g.long+.1,-.12,y1+.22),spot(g,-.1,-.12,y1+.22))}});ridge(...R,y2)
    for(const g of [S,N])gutter(g,-.2,g.long+.2,44.12,.28);pipe(S,S.long-.2,30,44.2);pipe(N,.3,32,44.2)
    const mid=lerp(...R,.5);flue([mid[0]+.4,mid[1]+.5],50.2,51.5,.55);flag(mid[0],50.8,mid[1],8.6,['#3f74b8','#f0f0ec'],100)
    const slope=(v,y)=>{const p=lerp(S.at(v,.05),lerp(...R,v/S.long),(y-y0)/(y2-y0));return [p[0],y+.12,p[1]]};for(const u of [4,10.4])loose('#4b5054',GLASS,()=>k.quad(slope(u-.35,48.4),slope(u+.35,48.4),slope(u+.35,49.2),slope(u-.35,49.2)))
    ivy(S,.2,1.6,30,37,5);ivy(S,10.6,12.1,29.5,37,5)
  })

  story(['Duke\'s House','Herzogshaus'],['The great house on the site of the medieval hall. Duke Wilhelm Heinrich of Saxe-Eisenach had it rebuilt as his residence between 1729 and 1741, with a mansard roof. Today it is a hotel.','Das große Haus steht an der Stelle des mittelalterlichen Palas. Herzog Wilhelm Heinrich von Sachsen-Eisenach ließ es zwischen 1729 und 1741 mit einem Mansarddach zur Residenz umbauen. Heute ist es ein Hotel.'],()=>{
    const f=facesOf(DUKE),[S,,N,W]=f,up=40.05,down=36.35,big={w:1,h:1.7,bars:[2,3]},side=18.2,us=row(1.25,S.long-1.3,11),hatch={w:1.05,h:1.15,ink:OLD,wall:'#6a3f33'}
    const own={0:[...win(S,up,us,big),...win(S,down,us,big),...win(S,33.2,[us[2],us[5],us[8]],{w:.7,h:.7,bars:[3,1],bar:'#43474a'})],2:[...win(N,up,[2,5.2,side+1.7,side+4.6,side+7.5],big),...win(N,down,[5.2,side+1.7,side+4.6,side+7.5],big),...win(N,33.3,[side+9.6],{w:.95,h:1.2,bars:[4,3],bar:'#33363a'})],3:[...win(W,up,[3,8.2],big),...win(W,down,[6.6,9],{...big,h:1.4})]}
    house(DUKE,28,43,own,{bits:[0,2,3],low:32,every:1.4})
    const [,T,O,K]=facesOf(STAIR);house(STAIR,31,43,{1:[...win(T,up,[2.6],big),...win(T,down,[2.6],big)],2:[...win(O,up,[1.6,4.4,7.2],big),...win(O,down,[1.6,4],big),[O.at(6.7),34.55,'rect',1.35,2.35,.5,'door']],3:[...win(K,up,[1.5],{...big,w:.9}),...win(K,down,[1.5],{...big,w:.9})]},{bits:[1,2],low:34.5,every:1.4})
    // The portal with its coat of arms.
    loose(SAND,PLAIN,()=>{for(const s of [-1,1])block(O,6.7+s*.98-.26,6.7+s*.98+.26,34.4,37,.2);block(O,5.3,8.1,37,37.3,.34);block(O,5.45,7.95,37.3,37.75,.2);block(O,5.2,8.2,37.75,37.95,.42);block(O,6.05,7.35,37.95,39,.16);sheet(O,[[6.7,38],[7.15,38.35],[7.15,38.9],[6.25,38.9],[6.25,38.35]],.24);block(O,5.5,7.9,34.2,34.55,1.1)})
    for(const [q,u] of [[S,0],[S,S.long],[W,0],[W,W.long],[O,0],[O,O.long],[T,T.long],[K,0]])quoins(q,u,33,42.8,{ink:'#d6c199',w:.8,h:.5,out:.045})
    // Mansard: steep below, flat above, over the house and over the stair house.
    const inset=(ring,d)=>ring.map((p,i)=>{const n=ring.length,a=face(ring[(i+n-1)%n],p).n,b=face(p,ring[(i+1)%n]).n,q=1+a[0]*b[0]+a[1]*b[1];return [p[0]-(a[0]+b[0])/q*d,p[1]-(a[1]+b[1])/q*d]}),steep=(ring,y0,y1,d)=>{const r=inset(ring,d);roof(ring.map((p,i)=>{const j=(i+1)%ring.length;return [P(p,y0),P(ring[j],y0),P(r[j],y1),P(r[i],y1)]}),y0-.05,TILE,.16);return r}
    const M=steep(DUKE,43,46.3,1.3),R=[D(-30.4,32.9),D(-13.2,41.3)],V=steep(STAIR,43,46.3,1.25)
    roof([[P(M[0],46.3),P(M[1],46.3),P(R[1],48.8),P(R[0],48.8)],[P(M[1],46.3),P(M[2],46.3),P(R[1],48.8)],[P(M[2],46.3),P(M[3],46.3),P(R[0],48.8),P(R[1],48.8)],[P(M[3],46.3),P(M[0],46.3),P(R[0],48.8)]],46.2,OLD,.28);ridge(...R,48.8)
    const far=[-19.6,37.2],q=lerp(lerp(V[2],V[3],.5),far,.42),e0=lerp(V[1],[-15.9,38.2],.8),e1=lerp(V[0],[-24.6,35],.8)
    roof([[P(V[2],46.3),P(V[3],46.3),P(q,48.3)],[P(V[3],46.3),P(e1,46.3),P(far,48.3),P(q,48.3)],[P(e0,46.3),P(V[2],46.3),P(q,48.3),P(far,48.3)]],46.2,OLD,.28)
    for(const [g,l,d] of [[S,row(2.55,S.long-2.6,10),1.3],[N,[side+1.7,side+4.6,side+7.5,2,5.2],1.3],[W,[3.4,7.9],1.3],[T,[2.4],1.25]])sheds(g,43,46.3,d,l.map(u=>[u,44]),hatch)
    flue(D(-18,38.9),47.5,49.7,.95);flue(D(-29.6,33),47.8,49.5,.7);flue(D(-14.6,41),47.6,49.3,.7);loose('#d8d8d4',PLAIN,()=>{const [x,z]=D(-16.4,42.3);k.cone(x,z,.05,.5,48,48.5,10)})
    gutter(S,-.1,S.long+.1,42.6,.22);gutter(N,side,N.long,42.6,.22);gutter(O,-.1,O.long+.1,42.6,.22);pipe(S,S.long-.35,31,42.8);pipe(S,S.long*.63,31,42.8);pipe(K,.2,34.5,42.8)
    ivy(N,.3,4.2,33.5,42.5,6);ivy(S,17,20,31,36,5);ivy(S,24.6,27.4,31,38,5)
    // The blind arcade of the twelfth century: four trefoil arches on three columns.
    const a=6.1,y=34.2;loose('#d9b797',PLASTER,()=>sheet(N,[[a,y],[a+2.6,y],[a+2.6,y+1.75],[a,y+1.75]],.03));loose(SAND,PLAIN,()=>{block(N,a-.25,a+2.85,y-.22,y,.16);block(N,a-.2,a,y,y+1.9,.12);block(N,a+2.6,a+2.8,y,y+1.9,.12);block(N,a-.25,a+2.85,y+1.8,y+2,.18);for(let i=0;i<4;i++){const c=a+.325+i*.65;arch(N,c,y+1.28,y+1.3,.13,.16,.12,6);for(const s of [-1,1])arch(N,c+s*.17,y+1.12,y+1.14,.11,.05,.1,5);if(i){const [x,z]=N.at(a+i*.65,.08);k.column(x,z,.055,y,y+1.16,{n:8})}}})
  })

  story(['Hall wing','Zwischenbau mit Festsaal'],['The wing between the tower house and the Duke\'s House. The great hall of the castle lies on its upper floor. Its wall to the valley is bare stone, its front to the court is plastered white.','Der Trakt zwischen Turmhaus und Herzogshaus. Im Obergeschoss liegt der Festsaal der Burg. Zum Tal zeigt er nackten Stein, zum Hof eine weiß verputzte Wand.'],()=>{
    const f=facesOf(MIDDLE),[S,,N]=f,n=N.part(0,N.long,.12),red={ink:WINE,rim:.13,bar:'#5f2a28',w:.85,h:1.65,bars:[2,4]},door=2.2
    const s=[...win(S,38,[2.6],{h:1.55}),...win(S,33.9,[2,3.4],{w:.8,h:1.4}),...win(S,37.6,[9.3],{n:2,w:.95,h:1.7}),...win(S,34,[9.4],{n:2,w:.62,h:1.3}),...win(S,38.1,[17.2],{w:.95,h:1.5,bar:'#efece2'}),...win(S,34.6,[14.6],{w:.7,h:.85})]
    const white=[...win(n,38.4,row(2.7,N.long-2,8),red),...win(n,34,[7.4,10.2],{...red,h:1.35}),[n.at(door),32.35,'rect',1.15,2.3,.35,'door']]
    house(MIDDLE,27.5,40.9,{0:s,2:white},{bits:[0],low:30.4,every:1.5});paint(WHITE,PLASTER,()=>k.solid([N.at(.8,.12),N.at(N.long-.5,.12),N.at(N.long-.5,-.4),N.at(.8,-.4)],31,40.85,{under:false,openings:white}))
    loose(WINE,PLAIN,()=>{for(const q of [-1,1])block(n,door+q*.72-.14,door+q*.72+.14,32.2,34.65,.08);block(n,door-.86,door+.86,34.65,34.95,.1);block(n,door-.75,door+.75,32.1,32.34,.4)});lamp(n,door+1.3,35.2)
    loose('#b06a4c',PLAIN,()=>{for(let i=0;i<13;i++){const p=Math.PI*(i+.12)/13,q=Math.PI*(i+.88)/13,v=(a,r)=>[9.3+Math.cos(a)*r*1.12,39.35+Math.sin(a)*r*.62];sheet(S,[v(p,1.12),v(p,1.5),v(q,1.5),v(q,1.12)],.04)}})
    const [sw,se,ne,nw]=MIDDLE,R=[D(-9.6,44.6),D(7.4,52.2)];roof([[P(sw,40.9),P(se,40.9),P(R[1],44.9),P(R[0],44.9)],[P(ne,40.9),P(nw,40.9),P(R[0],44.9),P(R[1],44.9)]],40.8,TILE,.45);ridge(...R,44.9)
    const [x,z]=N.at(N.long*.47,-1.1);dormer(x,z,turned(N),41.9,{w:1.7,h:1.35,deep:3.4,ink:'#8d4a3a',kind:WOOD});loose('#4c2c25',PLAIN,()=>block(N.part(0,N.long,-1.1),N.long*.47-.62,N.long*.47+.62,41.95,43.2,.06))
    gutter(S,.5,S.long-1,40.72);gutter(N,.8,N.long-.6,40.72,.55);pipe(N,1.1,32.2,40.6);pipe(S,7.2,30.5,40.6);pipe(S,S.long-1.3,30.5,40.6)
    ivy(n,N.long-1.8,N.long-.4,33,40,6);ivy(S,.4,1.4,30.5,37,6);ivy(S,12.6,13.6,30.3,34.5,5)
  })

  const pane={ink:'#3b4240',rim:.1,bar:'#3b4240',w:.92,h:1.55,bars:[2,3]}
  story(['Lift and timber gallery','Aufzug und Holzgalerie'],['A lift of glass and steel stands beside the tower house since the restoration. An open gallery of timber runs along the ring wall from the tower house to the museum.','Neben dem Turmhaus steht seit der Sanierung ein Aufzug aus Glas und Stahl. Eine offene Holzgalerie läuft auf der Ringmauer vom Turmhaus zum Museum.'],()=>{
    const G=all([19.45,56],[22,55.6],[22,50.6],[19.6,50.5]);loose('#6f8a90',GLASS,()=>k.solid(G,31,44.3,{under:false}));loose('#dfe3e2',PLAIN,()=>{for(const g of facesOf(G)){for(let y=31.8;y<44.4;y+=2.08)block(g,-.06,g.long+.06,y,y+.12,.07,0);for(const u of row(0,g.long,g.long>3?4:3))block(g,u-.05,u+.05,31,44.4,.06,0)}k.solid(G,44.3,44.45)})
    const a=D(18.9,57.7),b=D(27.2,54),g=face(a,b),l=g.long;wall([[...a,36.4],[...b,36.4]],{t:1.4,ink:STONE,cope:false,base:26});loose(DARKWOOD,WOOD,()=>{bar(g,0,l,36.4,36.6,.75,-2);for(const o of [.55,-1.8]){bar(g,0,l,38.85,39.05,o+.09,o-.09);for(const u of row(.2,l-.3,5)){k.beam(spot(g,u,o,36.5),spot(g,u,o,38.95),.18);for(const s of [-1,1])if(u+s*.7>0&&u+s*.7<l)k.beam(spot(g,u,o,38.2),spot(g,u+s*.65,o,38.9),.11)}}bar(g,.1,l-.2,37.45,37.58,.62,.48);for(const u of row(.4,l-.5,22))k.beam(spot(g,u,.55,36.6),spot(g,u,.55,37.5),.06)})
    paint(TILE,TILES,()=>k.quad(spot(g,-.1,1,38.95),spot(g,l,1,38.95),spot(g,l,-2.2,39.7),spot(g,-.1,-2.2,39.7)));paint(DARKWOOD,WOOD,()=>k.quad(spot(g,l,1,38.85),spot(g,-.1,1,38.85),spot(g,-.1,-2.2,39.6),spot(g,l,-2.2,39.6)))
    for(const o of [.72,.95])ivy(g.part(0,l,o),.2,l-.4,30,36.4+o*.2,o>.8?5:7)
  })
  story(['Museum pavilion and coach houses','Museumspavillon und Remisen'],['The coach houses and stables of 1744 and 1745 lean against the ring wall between two pavilions. Lightning burnt them in 1752, and they were built again. Today they hold the museum, the tourist office and a pottery.','Die Remisen und Ställe von 1744 und 1745 lehnen sich zwischen zwei Pavillons an die Ringmauer. 1752 brannten sie nach einem Blitzschlag ab und wurden wieder aufgebaut. Heute sind hier das Museum, die Touristinformation und eine Töpferei.'],()=>{
    const pavilion=(ring,eave,tip,own,stone,ink)=>{const f=facesOf(ring),low=stone.map(i=>f[i]),c=middle(ring);paint(ink,PLASTER,()=>k.solid(ring,31,eave,{under:false,openings:Object.values(own).flat()}));paint(STONE,RUBBLE,()=>{for(const g of low)block(g,-.35,g.long+.35,25,36.45,.28,-.3)});loose(SAND,PLAIN,()=>{for(const g of low)block(g,-.4,g.long+.4,36.4,36.6,.36,-.1);for(const g of f)block(g,0,g.long,eave-.5,eave-.16,.12,0)});for(const g of low)stones(g,0,g.long,29,36.3,[],1.2,.31)
      roof(ring.map((p,i)=>[P(p,eave),P(ring[(i+1)%4],eave),P(c,tip)]),eave-.05,TILE,.5);loose('#8f6b52',PLAIN,()=>{k.cone(...c,.2,.06,tip-.1,tip+.35,7);k.cone(...c,.06,.14,tip+.35,tip+.5,7);k.cone(...c,.14,.02,tip+.5,tip+.75,7)});for(const g of f)gutter(g,-.4,g.long+.4,eave-.42,.55);return f}
    const a=facesOf(PINK),b=facesOf(POTTERY),w=b[3].long;pavilion(PINK,39.4,42.2,{0:win(a[0],37.3,[a[0].long-1.6],{...pane,h:1.3}),1:win(a[1],37.2,row(1.5,a[1].long-1.5,3),{...pane,h:1.35}),3:[...win(a[3],36.8,[1.8,3.9,6],{...pane,h:1.7}),...win(a[3],33.2,[1.8,3.9],{...pane,h:1.7}),[a[3].at(6.1),32.1,'rect',1.1,2.2,.3,'door']]},[0,1],PINKISH)
    pavilion(POTTERY,39.3,42,{1:win(b[1],37.2,row(1.5,b[1].long-1.5,3),{...pane,h:1.35}),2:win(b[2],37.1,[2.3,5.6],{...pane,h:1.4}),3:[...win(b[3],36.9,row(1.6,w-1.6,3),{...pane,h:1.5}),...win(b[3],33.8,[1.6,w-1.6],{...pane,h:1.5}),[b[3].at(w/2),32.7,'rect',1.2,2.2,.3,'door']]},[0,1,2],'#ecd9cb')
    loose('#8c5f4a',PLAIN,()=>{block(a[3],5.3,6.9,34.3,34.45,.35);block(b[3],w/2-.8,w/2+.8,34.9,35.05,.35);for(const g of [a[2],a[3]])block(g,0,g.long,31.4,32.08,.06)})
    // The coach houses in two stretches.
    const out=OUTER.map((p,i)=>lerp(p,CREST[i],.08)),inn=INNER.map((p,i)=>lerp(p,CREST[i],.1)),glass={w:2.5,h:2.75,kind:'segment',rim:0,bar:'#3a3029',bars:[4,3],sill:false,deep:.35}
    for(const [i,count] of [[0,3],[1,4]]){const r=[out[i],out[i+1],inn[i+1],inn[i]],g=facesOf(r),l=g[2].long,us=row(1.9,l-1.9,count),y=i?32.3:32.15;paint(PINKISH,PLASTER,()=>k.solid(r,31,36,{under:false,openings:win(g[2],y,us,glass)}));loose('#c9907a',PLAIN,()=>{for(const u of us)for(const s of [-1,1])block(g[2],u+s*1.36-.12,u+s*1.36+.12,y,y+2.75,.05);for(const u of us)block(g[2],u-1.48,u+1.48,y+2.75,y+2.95,.05);block(g[2],0,l,31.6,y-.02,.06)});lamp(g[2],l/2+(count%2?1.9:0),34.6)
      paint(STONE,RUBBLE,()=>block(g[0],-.3,g[0].long+.3,25,36.3,.3,-.6));stones(g[0],0,g[0].long,29.4,36.2,[],1.1,.33);roof([[P(OUTER[i],36.45),P(OUTER[i+1],36.45),P(CREST[i+1],39.4),P(CREST[i],39.4)],[P(INNER[i+1],35.95),P(INNER[i],35.95),P(CREST[i],39.4),P(CREST[i+1],39.4)]],35.9,TILE,.3);ridge(CREST[i],CREST[i+1],39.4);gutter(g[2],0,l,35.85);ivy(g[0].part(0,g[0].long,.35),i?.5:0,g[0].long*(i?.45:.8),30,36.2,4)
      if(!i){const [x,z]=D(33.4,36.1);dormer(x,z,turned(g[2]),36.3,{w:2,h:1,deep:3.2,ink:'#8d4a3a'})}}
  })

  story(['Yellow House','Gelbes Haus'],['Half-timbered house of 1606 on walls of stone, beside the east gate. The local history society and a gallery use it today.','Fachwerkhaus von 1606 über gemauertem Erdgeschoss neben dem Osttor. Heute nutzen es der Burg- und Heimatverein und eine Galerie.'],()=>{
    const f=facesOf(YELLOW),[S,E,N,W]=f,L=S.long,u0=3.1,m=37.4,e=41.3,green={ink:'#2f4a4e',rim:.12,bar:'#dfe5e0',w:.72,h:1.45,bars:[2,3]},stone={ink:'#b9a47e',rim:.2,bar:'#dfe5e0',w:.62,h:1.6,n:2,gap:.2},one={...stone,n:1},door=6.6,s=S.part(0,L,.06),w=W.part(0,W.long,.06),q=W.long-7.6
    // The same openings are cut in the wall and in the coat before it.
    const front=[...win(s,34.4,[9.9,13.1],stone),[s.at(door),33.4,'rect',1.1,2.2,.3,'door']],corner=[...win(s,38.8,[1.5],{...one,w:.72,h:1.35}),...win(s,34.6,[1.5],{...one,w:.6,h:1.1})],west=[...win(w,38.3,[7.4],{...one,w:.72,h:1.2}),...win(w,35.2,[8.6],{...one,w:.7,h:1.2})]
    house(YELLOW,28,m,{0:[...front,corner[1]],3:[west[1]],1:[...win(E,34.7,[2.6,6.2,9.6],{...one,w:.8,h:1.35}),...win(E,31.9,[6.6],{w:.5,h:.6,rim:.1,back:'dark'})],2:win(N,35.6,[2],{...one,w:.7,h:1})},{bits:[1,3],low:30.5,every:1.3})
    paint(OCHRE,PLASTER,()=>k.solid([s.at(u0),s.at(L-.02),s.at(L-.02,-.4),s.at(u0,-.4)],32.6,m-.05,{under:false,openings:front}))
    paint(CREAM,PLASTER,()=>k.solid(YELLOW,m,e,{under:false,openings:[...win(S,38.55,[5.2,12.8],{...green,n:2}),...win(S,38.55,[8.6,10.6],green),...win(E,38.55,[1.7,4.6,7.3,10.2],green),...win(N,38.55,[3,6.4,9.8,13],green),...win(W,38.55,[3.2],green),corner[0],west[0]]}))
    // The south-western corner is stone up to the roof.
    paint(WARM,ASHLAR,()=>{k.solid([s.at(0),s.at(u0),s.at(u0,-.4),s.at(0,-.4)],32.6,e-.05,{under:false,openings:corner});k.solid([w.at(q),w.at(W.long+.06),w.at(W.long+.06,-.4),w.at(q,-.4)],32.6,e-.05,{under:false,openings:west})})
    stones(s,.1,u0-.1,33.4,e-.3,[[1.5,38.8,1,1.5],[1.5,34.6,1,1.2]],2);stones(w,q+.1,W.long-.1,33.6,e-.3,[[7.4,38.3,1,1.4],[8.6,35.2,1,1.4]],2)
    // Timbers: posts by the windows, a rail under and over them, struts at the corners.
    const frame=(g,a,b,posts,struts,open)=>{C.beams(g,a,b,m,e-.14,posts,{rails:[],ink:BROWN,w:.19});loose(BROWN,PLAIN,()=>{for(const y of [38.32,40.22]){let from=a;for(const [p,q] of [...open,[b,b]]){if(p-from>.1)block(g,from,p,y-.09,y+.09,.05,-.03);from=q}}for(const [p,q,y1,y2] of struts)k.beam(spot(g,p,.035,y1),spot(g,q,.035,y2),.16,.08);for(let u=a+.5;u<b;u+=.95)block(g,u-.1,u+.1,m-.22,m,.2,-.05);block(g,a,b,m-.3,m-.18,.1)})}
    frame(S,u0,L,[u0+.1,4.25,6.15,7.2,8,9.15,10.05,11.15,11.8,13.8,14.7,L-.1],[[3.4,4.1,40.9,m+.2],[6.35,7,m+.2,41.1],[9.3,9.9,m+.2,41.1],[14.9,15.4,41,m+.2]],[[4.3,6.1],[8.1,9.1],[10.1,11.1],[11.9,13.7]])
    frame(E,0,E.long,[.1,1.15,2.25,3.4,4.05,5.15,6,6.75,7.85,8.8,9.65,10.75,E.long-.1],[[.3,1,m+.2,41],[2.5,3.3,41,m+.2],[5.4,5.9,m+.2,41],[8,8.7,41,m+.2],[10.9,11.6,41,m+.2]],[[1.2,2.2],[4.1,5.1],[6.8,7.8],[9.7,10.7]])
    frame(N,0,N.long,[.1,1.4,2.45,3.55,4.7,5.85,6.95,8.1,9.25,10.35,11.4,12.45,13.55,14.8,N.long-.1],[[.3,1.3,m+.2,41],[14.9,15.9,41,m+.2]],[[2.5,3.5],[5.9,6.9],[9.3,10.3],[12.5,13.5]]);frame(W,0,q,[.1,1.4,2.7,3.7],[[.3,1.2,m+.2,41]],[[2.75,3.65]])
    // The roof: hipped in the west, in the east a gable that ends in a half-hip.
    const y2=47.9,h=45.2,[sw,se,ne,nw]=YELLOW,R=[D(47.3,-6.8),D(56.2,-5)],t=(h-e)/(y2-e),mid=lerp(se,ne,.5),b=lerp(se,mid,t),c=lerp(ne,mid,t)
    roof([[P(sw,e),P(se,e),P(b,h),P(R[1],y2),P(R[0],y2)],[P(ne,e),P(nw,e),P(R[0],y2),P(R[1],y2),P(c,h)],[P(b,h),P(c,h),P(R[1],y2)],[P(nw,e),P(sw,e),P(R[0],y2)]],e-.05,PANTILE,.55);ridge(...R,y2)
    paint(CREAM,PLASTER,()=>sheet(E,[[0,e-.05],[E.long,e-.05],[E.long*(1-t/2),h],[E.long*t/2,h]],.04));truss(E,e,[[0,e],[E.long*t/2,h],[E.long*(1-t/2),h],[E.long,e]],[e,43.35],{step:1.5,ink:BROWN,o:.09,w:.18,free:[[4.7,6.9,41.9,43.2]]});for(const u of [5.2,6.4]){loose('#2f4a4e',PLAIN,()=>block(E,u-.48,u+.48,41.95,43.2,.1));loose('#39434a',GLASS,()=>sheet(E,[[u-.36,42.05],[u+.36,42.05],[u+.36,43.1],[u-.36,43.1]],.13));loose('#dfe5e0',PLAIN,()=>{block(E,u-.03,u+.03,42.05,43.1,.15,.1);block(E,u-.36,u+.36,42.55,42.6,.15,.1)})}
    for(const [g,l] of [[S,[4.6,8,11.2,14]],[N,[4,8,12]]])sheds(g,e,y2,5.9,l.map(u=>[u,42.9]),{w:1.25,h:.72,ink:PANTILE,wall:BROWN});flue([51,-7],46.6,49,.7)
    gutter(S,-.2,L+.2,e-.62,.62);pipe(s,.25,33.3,41);pipe(E,E.long-.2,30.6,41);for(const u of [0,E.long])quoins(E,u,30.5,m-.4,{w:.7,h:.45})
    // Door with a hood and the carved crest above it.
    loose('#b9a47e',PLAIN,()=>{for(const i of [-1,1])block(s,door+i*.72-.16,door+i*.72+.16,33.3,35.7,.1);block(s,door-.95,door+.95,35.7,35.95,.24);block(s,door-1.05,door+1.05,35.95,36.08,.34);for(const [a,v,r] of [[-.42,36.4,.24],[.42,36.4,.24],[0,36.78,.3]])for(let i=0;i<10;i++){const at=j=>spot(s,door+a+Math.cos(j*.6283)*r,.08,v+Math.sin(j*.6283)*r);k.beam(at(i),at(i+1),.09)}block(s,door-.12,door+.12,36.1,37,.08);block(s,door-1.1,door+1.1,33,33.38,1)})
    loose('#e8ece6',PLAIN,()=>{for(const u of [-.27,.27])block(s,door+u-.16,door+u+.16,34.1,35.35,-.2,-.28)});lamp(w,W.long-1,37.6)
    // The low building behind it, with its round-headed door.
    const g=facesOf(ANNEX);house(ANNEX,29,36.2,{0:[[g[0].at(4),33.85,'round',1.15,2.1,.4,'door']],2:win(g[2],34.2,[2.2],{w:.6,h:.8,back:'dark'})},{ink:GREY,bits:[0,3],low:33,every:1.4});loose(SAND,PLAIN,()=>arch(g[0],4,33.85,35.37,.58,.24,.07,9))
    const [n1,s1,s2,n2]=ANNEX;roof([[P(n2,36.2),P(n1,36.2),P(s1,38.6),P(s2,38.6)]],36.1,PANTILE,.4)
    const shed=[[54.4,-24],[54,-19],[59,-18.9],[59.6,-24.4]];paint('#8b6b4e',WOOD,()=>k.solid(shed,33.6,36,{under:false}));roof([[P(shed[0],36),P(shed[1],36),P(shed[2],36.9),P(shed[3],36.9)]],35.95,'#6b5a50',.25)
  })

  story(['Ring wall','Ringmauer'],['The ring wall is about 340 metres long and up to nine metres high outside. Much of it goes back to the castle begun about 1170. In the west and north it carries battlements.','Die Ringmauer ist rund 340 Meter lang und außen bis zu neun Meter hoch. Vieles davon geht auf die um 1170 begonnene Burg zurück. Im Westen und Norden trägt sie Zinnen.'],()=>{
    wall(WEST,{merlons:true,bits:1});wall(NORTH,{merlons:true,bits:.9});wall(EAST,{ragged:.35,bits:.9})
    const n=NORTH.map(q=>[q[0],q[1]]),w=WEST.map(q=>[q[0],q[1]])
    // Stones that once carried the wall walk, on the inner side.
    loose('#b5aa94',PLAIN,()=>{for(const g of [face(n[1],n[0]),face(n[2],n[1])])for(let u=2;u<g.long-1;u+=2.1)block(g,u-.16,u+.16,36.9,37.2,1.35,.7)})
    for(const [g,us] of [[face(w[0],w[1]),[9,20]],[face(n[0],n[1]),[12,30]],[face(n[1],n[2]),[9,24]]])for(const u of us)loose('#2a2420',PLAIN,()=>block(g,u-.09,u+.09,36,37.1,.83,.7))
    ivy(face(n[1],n[0]).part(0,47,.86),6,40,34.7,38.2,2.4);for(let i=1;i<EAST.length;i++){const g=face(EAST[i-1].slice(0,2),EAST[i].slice(0,2));ivy(g.part(0,g.long,.86),0,g.long,35.6,37.4,3)}ivy(face(w[0],w[1]).part(0,33,.86),0,6,31.5,39,4)
    // From the Yellow House past the east gate to the pottery.
    const a=[56.4,1.4],b=[54.2,10.8],c=[52.6,15.2],g=face(b,a),L=g.long,gate=6.6,out=g.part(0,L,.7),back=face(g.at(L,-.7),g.at(0,-.7));paint(STONE,RUBBLE,()=>k.solid([out.at(0),out.at(L),g.at(L,-.7),g.at(0,-.7)],29,37.1,{under:false,openings:[[out.at(gate),33.1,'round',2.7,3.1,.7,'open'],[g.at(gate,-.7),33.1,'round',2.7,3.1,.7,'open']]}));wall([[...c,37],[...b,37]],{t:1.4,ink:STONE})
    loose('#6a5138',WOOD,()=>{for(const s of [0,1]){const h=g.part(gate-1.35+s*1.36,gate-.02+s*1.36,0);bar(h,0,h.long,33.15,35.9,.05,-.05);for(const y of [33.5,35.3])block(h,0,h.long,y,y+.2,.1,.05);k.beam(spot(h,.1,.08,33.6),spot(h,h.long-.1,.08,35.3),.16,.08)}});loose(SAND,PLAIN,()=>{arch(out,gate,33.1,34.85,1.35,.3,.08,10);arch(back,L-gate,33.1,34.85,1.35,.3,.08,10)});ivy(back.part(0,L,.05),4.4,L,33.2,37.2,5);ivy(out.part(0,L,.05),0,4.4,32,37.2,4)
  })

  story(['Bakehouse and west gate','Backhaus und Westtor'],['The main way into the castle runs through the passage of the west gate. Beside it the old bakehouse leans against the ring wall.','Der Hauptweg in die Burg führt durch den Gang des Westtors. Daneben lehnt sich das alte Backhaus an die Ringmauer.'],()=>{
    const f=facesOf(BAKE),E=f[2],small={w:.85,h:1.3,bars:[2,3]};house(BAKE,31,37.2,{2:[...win(E,35.35,[3.2,5.6,11.4,14.6],small),[E.at(8.4),34.6,'rect',1,2.1,.3,'door'],[E.at(1.4),34.6,'rect',1,2.1,.3,'door']],3:win(f[3],35.4,[3.4],small)},{bits:[2,3],low:34.5,every:1.5})
    const g=facesOf(GATE),W=g[0],O=g[2],u=W.long/2+.15,v=O.long-1.95;paint(STONE,RUBBLE,()=>k.solid(GATE,29.5,38.6,{under:false,openings:[[W.at(u),31.9,'round',2.5,3.5,3.8,'open'],[O.at(v),32,'round',2.6,3.3,3.8,'open'],...win(O,36.6,[v],{w:.55,h:.85,back:'dark'}),...win(W,37,[u],{w:.4,h:.9,back:'dark',rim:.1})]}))
    loose(SAND,PLAIN,()=>{arch(W,u,31.9,34.15,1.25,.34,.08,10);arch(O,v,32,34,1.3,.34,.08,10)});stones(O,0,O.long,32,38.4,[[v,32,3.2,3.6],[v,36.6,.8,1]],1.4);loose('#5d4632',WOOD,()=>{for(const s of [-1,1]){const [x,z]=O.at(v+s*1.22,-.5),[p,q]=O.at(v+s*1.18,-1.8);k.quad([x,32,z],[p,32,q],[p,34.4,q],[x,34.4,z]);k.quad([p,32,q],[x,32,z],[x,34.4,z],[p,34.4,q])}})
    // One roof over both, rising to the ring wall.
    const a=BAKE[3],b=BAKE[2],c=GATE[2],A=[-38.3,4.5],B=[-37,22.1],Q=[-36.6,26.8];roof([[P(b,37.2),P(a,37.2),P(A,39),P(B,39)],[P(c,37.2),P(b,37.2),P(B,39),P(Q,39)]],37.1,'#a35c48',.55);gutter(E,-.2,E.long+.2,37,.6);lamp(E,9.6,36.6)
    for(const [z,l] of [[-3.8,2.8],[-.6,2.6]]){paint('#a3473a',WOOD,()=>k.solid([[-38,z],[-37.9,z+l],[-33.4,z+l],[-33.5,z]],34.4,36.7,{under:false}));loose('#8c3d33',PLAIN,()=>k.solid([[-38.1,z-.1],[-38,z+l+.1],[-33.2,z+l+.1],[-33.3,z-.1]],36.7,36.82))}
  })

  story(['Outer walls','Zwingermauern'],['A lower outer wall guards the side to the valley. From the south-eastern corner the town wall of Creuzburg runs down the slope.','Zum Tal hin schützt eine niedrigere Zwingermauer die Burg. Von der Südostecke läuft die Stadtmauer von Creuzburg den Hang hinab.'],()=>{
    const top=[33.4,33.2,33.2,32.6,31.9,31,30.7,30.4,30.3,30.2,30.4];wall(ZWINGER.map((q,i)=>[...q,top[i]]),{t:.9,deep:4,ragged:.25,bits:.8});wall([[...D(-45.6,34.7),33.6],[...D(-36.2,35.1),34]],{t:.8,bits:.6});wall([[...D(-45.1,24.1),33.2],[...D(-45.5,32.1),33.4]],{t:.8,bits:.6})
    const [x,z]=D(-47,33.8);paint(GREY,RUBBLE,()=>k.cone(x,z,2.2,1.9,24,33.2,16));for(const p of [[[-35,49],[-28,49.4]],[[-25,51.7],[-15.5,56.5]]]){const [a,b]=all(...p);wall([[...a,ground(...a)+1.1],[...b,ground(...b)+1.1]],{t:.7,ragged:.4,bits:.4})}
    const line=[D(33.3,49.7),D(40,55.5),D(46,61),[56,69],[64,75],[75,80.5],[92,86.5],[106,90]],h=[32.6,29,25.4,20.8,17.6,14.6,12.4,11.6];wall(line.map((q,i)=>[...q,Math.max(h[i],ground(...q)+(i?2.4:3))]),{t:1.1,ragged:.5,bits:.7,deep:3})
    const n=[[34.5,-46.5],[30.8,-72],[30.5,-82]];wall(n.map(q=>[...q,ground(...q)+2.6]),{t:1,ragged:.6,bits:.6})
  })

  story(['Well','Burgbrunnen'],['The well is 37.5 metres deep. About 1295 King Adolf of Nassau besieged the castle, which gave up when water ran out.','Der Brunnen ist 37,5 Meter tief. Um 1295 belagerte König Adolf von Nassau die Burg, die sich ergab, als das Wasser ausging.'],()=>{
    const y=32.1,E=35.1,c=middle(WELL),O=WELL.map(q=>lerp(c,q,1.12))
    facesOf(WELL).forEach((g,i)=>{const l=g.long,runs=i===1?[[0,l*.3],[l*.7,l]]:[[-.18,l+.18]];for(const [a,b] of runs){paint('#cdb497',RUBBLE,()=>bar(g,a,b,31,y+.9,.18,-.18));loose(SAND,PLAIN,()=>bar(g,a-.04,b+.04,y+.9,y+1.02,.24,-.24))}loose(DARKWOOD,WOOD,()=>{for(const u of i%2?[.1,l-.1]:[.1,l/2,l-.1])k.beam(spot(g,u,0,y+.9),spot(g,u,0,E+.1),.26);bar(g,-.3,l+.3,E-.2,E+.06,.14,-.14);for(const [u,s] of [[.1,1],[l-.1,-1]])k.beam(spot(g,u,0,E-1),spot(g,u+s*.95,0,E-.12),.17)})})
    const R=[lerp(lerp(O[0],O[3],.5),c,.62),lerp(lerp(O[1],O[2],.5),c,.62)];roof([[P(O[0],E),P(O[1],E),P(R[1],37.2),P(R[0],37.2)],[P(O[1],E),P(O[2],E),P(R[1],37.2)],[P(O[2],E),P(O[3],E),P(R[0],37.2),P(R[1],37.2)],[P(O[3],E),P(O[0],E),P(R[0],37.2)]],E-.02,OLD,.2);ridge(...R,37.2)
    paint('#bba98a',ASHLAR,()=>k.cone(...c,1.35,1.3,31.8,y+.95,16));loose('#23211f',PLAIN,()=>k.cone(...c,1.05,1.05,y+.94,y+.97,16));loose(DARKWOOD,WOOD,()=>k.beam([c[0]-1.7,34.2,c[1]],[c[0]+1.7,34.2,c[1]],.24))
  })

  // The ground within the walls: level strips where it falls behind a wall.
  const strip=(path,off,y,ink,kind=EARTH)=>path.slice(1).forEach((p,i)=>slab([path[i],p,off[i+1],off[i]],y,ink,kind)),flat=q=>[q[0],q[1]]
  strip([...EAST.slice(1),...NORTH.slice(1)].map(flat),[[56.2,-19],[55.8,-28.6],[53.4,-33.6],[48.4,-36.6],[36.8,-36.4],[-6.4,-20.8],[-34.8,-10.8]],GARDEN+.04,'#9d9684');strip([[-39.5,-14.2],[-38.4,4.6]],[[-34.8,-10.8],[-31.8,4.6]],GARDEN+.03,GRAVEL)
  slab([[-30.4,6],[-21,2],[-23,-14.6],[-35,-10.8],[-33,3]],GARDEN+.05,GRAVEL)
  strip(LINE.slice(1),LINE.map(([x,z],i)=>i<6?[x+.6,z-3.6]:[x-3.4,z-2.6]).slice(1),GARDEN+.05,LAWN);slab([[-30,21.9],[-21,20.2],[-20.4,16.4],[-31.2,12]],GARDEN+.06,LAWN)
  LINE.slice(1).forEach((b,i)=>{const f=face(LINE[i],b),y=GARDEN+(i?.18:.75),[u,v]=i===2?[0,f.long-1.5]:i===3?[1.5,f.long]:[0,f.long];paint('#b8a888',RUBBLE,()=>bar(f,u,v,30.6,y,.28,-.22));loose(SAND,PLAIN,()=>bar(f,u,v,y,y+.11,.34,-.28))})
  hedge(LINE.slice(4).map(([x,z])=>[x-.7,z-.9]),1.3,1.15,GARDEN)
  slab([[-23.4,30.4],[-18,33],[-12.4,31.6],[-20.4,27.6],[-22,27]],34.62,'#a39b8d',PAVING)
  lay([[-37,24.2],[-30,24.4],[-22,24.6],[-12,25],[4,25.4],[14,27.4],[22.8,28.2],[33.6,22],[41,14],[46,8.6],[54,6]],3.6);lay([[24,28],[25,41]],8,'#a39b8d',EARTH,.05);lay([[22,42],[8,46.4],[-4,41.6]],1.5);lay([[36,26],[30,37]],7,'#a39b8d',EARTH,.06);lay([[29.6,34],[36,24.6],[42.6,16]],8.4,'#a39b8d',EARTH,.055);lay([[49,4],[52.6,4.6]],1.6);lay([[62,3.4],[72,6],[82,20],[90,40]],2.4)
  lay([[-38,24.6],[-46,23.6],[-56,19],[-84,8],[-110,2],[-150,-4]],4,'#9c9a96',PAVING,.16);slab(PARK,31.52,'#a9a69f',PAVING)
  // Garden: the round bed, its hedges and paths, the steps to the court.
  const G=[.2,-8.4],round=(r,a)=>[G[0]+Math.cos(a)*r,G[1]+Math.sin(a)*r],circle=r=>row(0,5.9341,18).map(a=>round(r,a));slab(circle(5),GARDEN+.05,GRAVEL);slab(circle(2.6),GARDEN+.16,'#6d5a40');for(let i=0;i<24;i++){const a=i*.2618;if(i%6)hedge([round(4.9,a),round(4.9,a+.25)],.6,.55,GARDEN);hedge([round(2.6,a),round(2.6,a+.25)],.4,.4,GARDEN)}
  for(let i=0;i<70;i++){const [x,z]=round(Math.sqrt(k.roll())*2.2,k.roll()*6.28);loose(['#c43d4c','#e2b13a','#d877a0','#efe9dc','#5c7a38'][i%5],LEAVES,()=>k.cone(x,z,.2,.1,GARDEN+.15,GARDEN+.5,5))}
  lay([[.4,-13.4],[-2,-22.6]],1.6);lay([[1.6,-3.6],[3.4,17]],1.8);for(const s of [-1,1])hedge([[.4+s*1.5,-13.6],[-1.8+s*1.5,-21.6]],.7,.8,GARDEN);hedge([[-5.6,-7.6],[-17,-6.2]],1.1,1,GARDEN);hedge([[-5.4,-9.4],[-17,-8.2]],.8,.9,GARDEN)
  loose('#bdb19b',PLAIN,()=>k.stairs([3.6,20.6,court(3.6,21)],[3.5,17.2,GARDEN+.05],2.4,{solidTo:31.5}));for(const s of [-1,1]){const x=3.6+s*1.75;paint('#c4b392',ASHLAR,()=>k.box(post(x,19),1.2,1,31.5,34.9));loose('#a99c86',PLAIN,()=>{k.box(post(x,19),1.1,.42,34.9,35.35);k.cone(x,19.35,.24,.2,35.3,35.75,8);k.cone(x,19.55,.27,.18,35.65,36.1,8);for(const e of [-.14,.14])k.beam([x+e,34.95,19.5],[x+e,35.4,19.45],.14)})}
  // A tall dark cross on steps, figures of children, benches, two small guns.
  {const x=10.8,z=20.8,y=court(x,z);paint('#b8a98d',ASHLAR,()=>{k.box(post(x,z),2,2,y-.5,y+.25);k.box(post(x,z),1.2,1.2,y+.25,y+.6)});loose('#3b342e',WOOD,()=>{k.beam([x,y+.5,z],[x,y+5.2,z],.26);k.beam([x-1.1,y+4,z],[x+1.1,y+4,z],.24)})}
  for(const [x,z,t] of [[6.8,22.6,200],[-4.2,-3.2,150],[4.6,-3.4,210],[-9.2,33.4,30]]){const y=Math.max(ground(x,z),z<18?GARDEN:0);paint('#8f8878',ASHLAR,()=>k.box(post(x,z,t),.6,.6,y-.3,y+.9));figure(x,y+.9,z,1.25,{ink:'#7d776b',turn:t})}
  for(const [x,z,t] of [[8,-26.6,161],[16,-29.4,161],[26,-32.8,161],[-14,-18.6,160],[22,44.6,315],[41,-4.6,250]]){const y=ground(x,z),a=t/57.3,f=face([x-Math.cos(a)*-.8,z-Math.sin(a)*-.8],[x+Math.cos(a)*-.8,z+Math.sin(a)*-.8]);loose('#eeeeea',PLAIN,()=>{for(const o of [-.2,0,.2])bar(f,0,f.long,y+.42,y+.47,o+.08,o-.08);for(const h of [.6,.75,.9])bar(f,0,f.long,y+h,y+h+.09,-.28,-.33);for(const u of [.1,f.long-.1])for(const o of [-.25,.2])k.beam(spot(f,u,o,y),spot(f,u,o,y+.45+(o<0?.5:0)),.05)})}
  for(const [x,z] of [[-17.6,31.8],[-24.6,8]]){const y=Math.max(GARDEN,ground(x,z))+.1;loose('#3b3d3e',IRON,()=>k.beam([x-.8,y+.6,z],[x+.8,y+.85,z+.3],.24));loose('#6a4a34',WOOD,()=>{for(const s of [-.4,.4])k.box(post(x-.3,z+s,90),.8,.1,y,y+.8);k.beam([x-1.4,y+.1,z-.3],[x,y+.55,z],.16)})}
  // The white frame of the open-air stage.
  {const Q=[[55.8,-35.6],[51,-34],[53.6,-26.1],[58.4,-27.6]],a=face(Q[0],Q[3]),b=face(Q[1],Q[2]);loose('#e6e8e7',IRON,()=>{for(const t of row(0,1,5))k.beam(spot(a,a.long*t,0,GARDEN+3.4),spot(b,b.long*t,0,GARDEN+3),.14);for(const [g,h] of [[a,3.4],[b,3]]){k.beam(spot(g,0,0,GARDEN+h),spot(g,g.long,0,GARDEN+h),.16);for(const t of [0,.5,1])k.beam(spot(g,g.long*t,0,GARDEN-.4),spot(g,g.long*t,0,GARDEN+h),.14)}});slab(Q,GARDEN+.4,'#8a7a64',WOOD)}

  // Trees of the garden and the court, and the wooded slopes.
  const GREEN=['#5b7a35','#668440','#4f6d31','#71893f'];for(const [x,z,h,kind='round',ink] of [[22.4,15.6,17,'round','#5f7c33'],[-22,5.4,11],[-21.4,-9.6,10],[-31.4,-9,8],[-11.9,14.2,10],[-7.3,11.2,8],[23.3,-8.9,13],[32.2,-18,11],[50,-22,8,'fir'],[-8,2,5],[1,33.6,14.5,'fir','#35522f'],[37.4,16.6,6,'fir','#3f5c34'],[45,-26,7],[4.8,37.2,2.6,'bush','#8b3b45'],[-4.6,37.4,2.6,'bush'],[-9.6,35.4,2.4,'bush'],[-26.4,12,2.2,'bush'],[12,-22,4],[20,-25.4,4],[2,-20,3.4],[29,-28.6,4],[-30.4,42.6,8.5,'fir','#2f4a2c'],[42.6,9.4,2,'bush'],[47,3.6,1.6,'bush'],[53.4,4,1.8,'bush']])tree(x,z,{h,kind,ink:ink||GREEN[Math.floor(k.roll()*4)]})
  let many=0
  for(let i=0;i<9000&&many<520;i++){
    const x=-160+k.roll()*290,z=-85+k.roll()*190;if(within(SHELF,x,z))continue
    const d=edge(SHELF,x,z);if(d<2.2||d>60||homes().some(r=>within(r,x,z)||edge(r,x,z)<4)||x>66&&x<84&&z>-14&&z<8||x<-44&&x>-64&&z>18&&z<36||Math.abs(z-(x<-84?8-(x+84)*-.15:14))<4&&x<-50)continue
    const y=ground(x,z);if(y<8.5||z<-20&&y<18.5||x>75&&y<14||x>30&&z>40&&k.roll()<.6)continue
    many++;const h=Math.min((z>30&&x<36?33.5-(x>-8?2.2:0):40)-y,6+k.roll()*8);if(h<2.6||d<4){tree(x,z,{h:1.6+k.roll()*1.6,kind:'bush'});continue}tree(x,z,{h,kind:k.roll()<.6?'round':'crown',ink:[...GREEN,'#7d8a42'][i%5]})
  }
  for(const [x,z,t] of [[12,29,120],[13.2,29.6,300],[27,31,200],[3,24.4,90],[-2.4,-3,40],[-14,24.6,260],[-42,24,80],[33,24,30],[48,5.6,310],[9,-20,160]])person(x,z,t,{y:ground(x,z)+.05,coat:['#3f5a78','#a84a3c','#c2b28a','#4a4650','#5f7a4a'][Math.floor(k.roll()*5)]})
}

export const castle=inValley(around,{river:.4,ink:'#5b6e62',vines:0,walls:['#ece8dd','#e4d8c0','#efe6cf','#dcc9a8','#e8dfd2','#d8b9a0'],roofs:[['#b5654a',TILES],['#a85c46',TILES],['#bd6f52',TILES],['#96574a',TILES],['#5d5f64',SLATE]],flat:[['#8b8c8c',SLATE]]},{
  id:'creuzburg',name:['Creuzburg Castle','Burg Creuzburg'],place:['Creuzburg on the Werra, Thuringia','Creuzburg an der Werra, Thüringen'],spot:[10.2448,51.0514],zero:190,dem:'creuzburg',usual:2025,seed:71,reach:110,near:0,
  clear:(x,z)=>within(SHELF,x,z)||Math.abs(x)<150&&Math.abs(z)<130&&(d=>d<6||d<60&&!homes().some(r=>within(r,x,z)||edge(r,x,z)<2))(edge(SHELF,x,z)),
  soil:{uGrass:'#64803f',uDry:'#7f8a50',uSoil:'#83775d',uRock:'#8a8170',uTree:'#46602f'},sun:[205,40],air:['#7fa8d2','#dbe4e8'],haze:.00013,farthest:900,
  stages:[[2025,['Today','Heute'],['The castle of the landgraves with the houses of the dukes and the Yellow House of 1606, restored since 1981.','Die Burg der Landgrafen mit den Häusern der Herzöge und dem Gelben Haus von 1606, seit 1981 saniert.']]],
  home:[[4,34,14],196,20,165],cover:[[2,35,20],200,16,140],mini:{view:[[6,30,4],200,34,205],foot:14},table:[6,2,78,200],
  sights:[
    [['Front to the valley','Talfront'],[-6,38,44],198,7,82],[['Tower house from the court','Turmhaus vom Hof'],[12,37.5,48],347,8,29],[['Duke\'s House and hall wing','Herzogshaus und Festsaal'],[-8,38,38],38,10,46],[['Yellow House and east gate','Gelbes Haus und Osttor'],[49,38,-3],221,8,28],
    [['Timbered gable above the path','Fachwerkgiebel über dem Weg'],[57,37.5,-4],98,3,24],[['Coach houses and pavilions','Remisen und Pavillons'],[35,35.5,31],283,8,20],[['West gate','Westtor'],[-36,35,20],285,8,38],[['Garden and ring wall','Garten und Ringmauer'],[2,35,-14],190,20,52],[['From the south-east with the town wall','Von Südosten mit der Stadtmauer'],[22,34,42],132,6,95],[['The hill from the air','Der Burgberg aus der Luft'],[4,30,4],30,48,190]
  ],
  cuts:[],story:[
    ['There was probably a royal estate of the Franks on this hill above a crossing of the Werra. About 1165 to 1170 Landgrave Ludwig II of Thuringia began the castle with its ring wall. It became one of the main castles of his family.','Auf diesem Hügel über einem Werraübergang lag wohl schon ein fränkischer Königshof. Um 1165 bis 1170 begann Landgraf Ludwig II. von Thüringen die Burg mit ihrer Ringmauer. Sie wurde eine der wichtigsten Burgen seiner Familie.'],
    ['Landgravine Elizabeth, later Saint Elizabeth, bore her son Hermann here in 1222. In 1227 her husband Ludwig IV set out from here on the crusade from which he did not return.','Landgräfin Elisabeth, die spätere Heilige, brachte hier 1222 ihren Sohn Hermann zur Welt. 1227 brach ihr Mann Ludwig IV. von hier zum Kreuzzug auf, von dem er nicht zurückkehrte.'],
    ['Around 1295 King Adolf of Nassau took the castle after a siege, when its water had run out. In 1529 Martin Luther and Philipp Melanchthon spent a night here on their way to the talks in Marburg.','Um 1295 nahm König Adolf von Nassau die Burg nach einer Belagerung ein, als ihr das Wasser ausgegangen war. 1529 übernachteten Martin Luther und Philipp Melanchthon hier auf dem Weg zum Marburger Religionsgespräch.'],
    ['The castle burnt in the Thirty Years\' War. Duke Johann Georg had it repaired by 1680, and from 1729 Duke Wilhelm Heinrich of Saxe-Eisenach turned it into a residence with new roofs, coach houses and stables.','Im Dreißigjährigen Krieg brannte die Burg. Herzog Johann Georg ließ sie bis 1680 instand setzen, und ab 1729 baute Herzog Wilhelm Heinrich von Sachsen-Eisenach sie mit neuen Dächern, Remisen und Ställen zur Residenz um.'],
    ['After 1945 it held flats, a school and a holiday camp, and in 1975 it was closed. Citizens of Creuzburg began to save it in 1981. Today it has a hotel, a museum and workshops.','Nach 1945 dienten die Gebäude als Wohnungen, Schule und Ferienlager, 1975 wurde die Burg gesperrt. 1981 begannen Bürger der Stadt, sie zu retten. Heute gibt es hier ein Hotel, ein Museum und Werkstätten.']
  ],
  themes:[['A',['Germany','Deutschland']]],
  sources:[['Burg Creuzburg','https://creuzburg-online.de/portfolio/burg/'],['Deutsche Stiftung Denkmalschutz: Burg Creuzburg','https://www.denkmalschutz.de/denkmal/burg-creuzburg.html'],['Burgenwelt: Creuzburg','https://www.burgenwelt.org/deutschland/creuzburg/object.php'],['Lars Gebauer: Creuzburg','https://lars-gebauer.de/creuzburg-burg-creuzburg-saline-wilhelmsgluecksbrunn.html'],['Aerial picture and relief © GDI-Th, CC BY 4.0','https://www.geoportal-th.de/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM','https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model']],
  about:['The plan follows the aerial picture of the state survey of Thuringia. Heights and windows were worked out from about fifteen photographs, with an expected error of up to one metre on the valley front and more elsewhere. The slopes, the northern side of the Yellow House and the inside of the gate are estimated. So is the place of the blind arcade of the 12th century, drawn on the court side of the Duke\'s House. Trees on the slope are drawn lower than they are, so that the walls stay visible.','Der Grundriss folgt dem Luftbild der Landesvermessung Thüringen. Höhen und Fenster wurden aus rund fünfzehn Fotografien bestimmt, mit einem erwarteten Fehler von bis zu einem Meter an der Talfront und mehr an anderen Stellen. Die Hänge, die Nordseite des Gelben Hauses und das Innere des Tors sind geschätzt. Geschätzt ist auch der Platz der Blendarkade aus dem 12. Jahrhundert, hier an der Hofseite des Herzogshauses gezeichnet. Die Bäume am Hang sind niedriger gezeichnet, damit die Mauern sichtbar bleiben.'],
  land,build
})
