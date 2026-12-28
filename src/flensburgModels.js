import {box,cornice,dome,drum,gable,hip,limb,back,pediment,put,side,skirt,ARCADE,ASHLAR,CASEMENT,FRENCH,GOTHIC,LATTICE,MERLONS,SHINGLES,TILES,WINDOWS} from './cityModel.js'
import {at,cross,facing,four,lathe,move,pane,saxon,storey} from './saxonModels.js'

// The great buildings of Flensburg between 1600 and 1939, for src/flensburg3d.js. Measures are metres from the middle `at` of a building,
// along the direction `turn` (clockwise from north) and to its right. Length and place are those of today's outlines; the forms follow the
// bird's-eye view in Braun and Hogenberg, photographs of about 1895 and later ones. o.year chooses the state of a building.
const BRICK=[.66,.43,.34],PALE=[.72,.47,.36],LIME=[.92,.89,.82],CREAM=[.89,.82,.67],FIELD=[.62,.59,.54],VERD=[.42,.56,.49],BLACK=[.16,.15,.14],TIMBER=[.36,.25,.18],SAIL=[.88,.84,.72],RED=[.62,.32,.22]
const both=draw=>{for(const s of [-1,1])draw(s)}
/** A house of storeys with a roof along its first direction. */
function body(m,f,a0,a1,b0,b1,y,h,ink,{kind=WINDOWS,bay=3.4,rows=Math.max(1,Math.round(h/3.6)),rise=5,roof='tile',end=ink,hips=false,trim,over=.4}={}){
  box(m,f,a0,a1,b0,b1,y-skirt,y+h,ink,null,kind,bay,h/rows,y);if(trim)cornice(m,f,a0,a1,b0,b1,y+h-.6,.35,.6,trim)
  const long=a1-a0>=b1-b0,g=long?f:side(f),r=long?[a0,a1,b0-over,b1+over]:[b0,b1,-a1-over,-a0+over]
  if(!rise)box(m,f,a0,a1,b0,b1,y+h-.1,y+h+.3,roof);else if(hips)hip(m,g,r[0]-over,r[1]+over,r[2],r[3],y+h,rise,roof,SHINGLES);else gable(m,g,...r,y+h,rise,roof,end,TILES)
  return y+h
}
/** A gable in steps or with a plain top on the wall that looks along the first direction, at a. */
function stepped(m,f,a,half,y,rise,ink,{n=5,mid=0,deep=.7,blind=true}={}){
  for(let i=0;i<n;i++){const s=half*(1-i/n),q=y+rise*i/n;box(m,f,a-deep/2,a+deep/2,mid-s,mid+s,q-(i?.1:0),q+rise/n+.5,ink)}
  if(blind)for(const e of [-1,1])for(let i=0;i<n-1;i++){const s=half*(1-(i+1)/n)-.3,q=y+rise*i/n+.5,g=side(e>0?back(f):f),c=move(f,a+e*(deep/2+.03),mid),k={...g,x:c.x,z:c.z};if(s>.5)pane(m,k,-s,s,0,q,q+rise/n*.8,LIME,GOTHIC,Math.max(1,Math.round(s*1.3)),1)}
}
/** A slim spire on eight sides with a ball and a cock, over a square tower. */
const spire=(m,x,z,r,y0,y1,ink)=>{drum(m,x,z,r,r*.42,y0,y0+(y1-y0)*.45,ink,8);drum(m,x,z,r*.42,0,y0+(y1-y0)*.45,y1,ink,8);drum(m,x,z,.3,.3,y1-1.6,y1-1,'gilt',6)}
const chimney=(m,x,z,y,h,r=1.5)=>{drum(m,x,z,r,r*.62,y-2,y+h,BRICK,12);drum(m,x,z,r*.8,r*.8,y+h-1,y+h,BRICK,12)}

/** A ship at the quay, bow ahead: `masts` with their heights, `funnel` for a steamer. */
function ship(m,f,y,l,w,{masts=[],high=2.4,funnel=0,hull=TIMBER,house=0,square=false,stern=1.2}={}){
  const n=9,half=t=>w/2*Math.min(1,Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,t*.86+.14))),.55)),top=t=>y+high+stern*Math.pow(Math.max(0,.35-t)/.35,1.5)+high*.45*Math.pow(Math.max(0,t-.7)/.3,2)
  const p=(t,s,q)=>put(f,(t-.5)*l,s*(t>=1?0:half(t)),q)
  for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n
    m.quad(p(t,1,y-1.5),p(u,1,y-1.5),p(u,1,top(u)),p(t,1,top(t)),hull);m.quad(p(u,-1,y-1.5),p(t,-1,y-1.5),p(t,-1,top(t)),p(u,-1,top(u)),hull)
    m.quad(p(t,1,top(t)-.5),p(u,1,top(u)-.5),p(u,-1,top(u)-.5),p(t,-1,top(t)-.5),'wood')}
  m.quad(p(0,-1,y-1.5),p(0,1,y-1.5),p(0,1,top(0)),p(0,-1,top(0)),hull)
  if(house){box(m,f,-l*.3,l*.12,-w*.3,w*.3,y+high-.6,y+high+house,LIME,'wood',CASEMENT,1.6,house,y+high)}
  if(funnel){const [x,z]=at(f,-l*.05,0);drum(m,x,z,l*.022,l*.02,y+high,y+high+funnel,BLACK,10);drum(m,x,z,l*.024,l*.023,y+high+funnel*.62,y+high+funnel*.8,RED,10)}
  for(const [a,h] of masts){const base=y+high-.5,foot=put(f,a*l,0,base),tip=put(f,a*l,0,base+h);limb(m,foot,tip,.2,.08,TIMBER,5)
    for(const [q,s] of square?[[.42,.95],[.64,.75],[.82,.5]]:[[.62,.0]]){if(!s)continue;limb(m,put(f,a*l+.2,-w*s,base+h*q),put(f,a*l+.2,w*s,base+h*q),.1,.1,TIMBER,4);limb(m,put(f,a*l+.25,-w*s*.94,base+h*q+.25),put(f,a*l+.25,w*s*.94,base+h*q+.25),.22,.22,SAIL,5)}
    // Boom and gaff with the furled sail, and the shrouds.
    if(!square||a<0){limb(m,put(f,a*l-.2,0,base+2),put(f,a*l-l*.24,0,base+2.4),.12,.1,TIMBER,4);limb(m,put(f,a*l-.3,0,base+2.35),put(f,a*l-l*.22,0,base+2.7),.26,.2,SAIL,5)}
    both(s=>{for(const d of [-.6,.5])limb(m,put(f,a*l+d,s*w*.46,y+high-.2),put(f,a*l,0,base+h*.78),.035,.035,BLACK,3)})}
  if(masts.length){const [a,h]=masts[0];limb(m,put(f,l*.46,0,top(1)-.6),put(f,l*.66,0,top(1)+1.4),.16,.07,TIMBER,5);limb(m,put(f,l*.65,0,top(1)+1.3),put(f,a*l,0,y+high+h*.8),.035,.035,BLACK,3)}
}
// The rectangles of a list of ships, with the direction in which each was typed.
const berths=parts=>parts.map((ring,i)=>{const [a,b,c]=ring,l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),[u,v]=l1>l2?[b[0]-a[0],b[1]-a[1]]:[c[0]-b[0],c[1]-b[1]],l=Math.max(l1,l2),k=i%2?-1:1;return {x:(a[0]+c[0])/2,z:(a[1]+c[1])/2,ux:k*u/l,uz:k*v/l,l,w:Math.min(l1,l2),i}})

export const flensburg={
  ...saxon,
  // Two storeys of brick over a round arch, a stepped gable to each side of the wall: built in 1595, the mark of the town.
  nordertor:(m,_,h,y,o)=>{
    const f=facing(o,[]),d=4.2,w=9.2,e=y+h*.56,ink=BRICK
    both(s=>box(m,f,-d,d,s>0?2.3:-w,s>0?w:-2.3,y-skirt,y+4.2,ink,null,ASHLAR,3,1.4,y));box(m,f,-d,d,-w,w,y+4.8,e,ink,null,WINDOWS,2.9,e-y-4.9,y+4.8)
    for(let i=0;i<8;i++){const t=i/8*Math.PI,u=(i+1)/8*Math.PI,p=(v,a)=>put(f,a,-2.3*Math.cos(v),y+2.5+2.3*Math.sin(v)),q=(v,a)=>put(f,a,-2.3*Math.cos(v),y+4.9);for(const a of [d,-d]){const r=[p(t,a),p(u,a),q(u,a),q(t,a)];m.quad(...r,ink);m.quad(...r.reverse(),ink)}m.quad(p(t,d),p(u,d),p(u,-d),p(t,-d),PALE);m.quad(p(u,d),p(t,d),p(t,-d),p(u,-d),PALE)}
    cornice(m,f,-d,d,-w,w,y+4.9,.18,.35,LIME);gable(m,f,-d,d,-w,w,e,h*.42,'tile',ink,TILES);both(s=>stepped(m,f,s*(d-.2),w,e,h*.42,ink,{n:6}))
    // The arms of King Christian IV and of the town above the arch.
    both(s=>{for(const b of [-1.3,1.3]){const g=side(s>0?back(f):f),c=move(f,s*(d+.05),b);pane(m,{...g,x:c.x,z:c.z},-.7,.7,0,y+5.6,y+7.2,'gilt',CASEMENT)}})
  },
  // The gate at the quay, 1602 to 1604, house of the skippers' company: a wide passage under two storeys.
  kompagnietor:(m,_,h,y,o)=>{
    const f=facing(o,[]),l=11.5,w=4.9,e=y+h*.58,ink=BRICK
    both(s=>box(m,f,s>0?2.4:-l,s>0?l:-2.4,-w,w,y-skirt,y+4.4,ink,null,LATTICE,4,4,y));box(m,f,-l,l,-w,w,y+4.4,e,ink,null,WINDOWS,3.1,(e-y-4.4)/Math.max(1,Math.round((e-y-4.4)/3.2)),y+4.4)
    cornice(m,f,-l,l,-w,w,y+4.4,.15,.3,LIME);gable(m,f,-l,l,-w-.3,w+.3,e,h*.36,'tile',ink,TILES);both(s=>stepped(m,f,s*(l-.3),w,e,h*.38,ink,{n:5}))
    both(s=>{const g=s>0?f:back(f);box(m,g,-3.4,3.4,w-1,w+.12,y+4.6,e+.6,ink,null,WINDOWS,2.4,3.2,y+4.6);const k=side(g);gable(m,k,-1,w+.2,-3.7,3.7,e+.6,h*.26,'tile',ink,TILES);pane(m,g,-1,1,w+.16,y+5,y+6.4,'gilt',CASEMENT)})
  },
  // A hall of brick with three naves of one height under one roof. Until 1878 its west tower carried a tall slender spire; lightning burnt it.
  nikolai:(m,_,h,y,o)=>{
    const f=facing(o,[]),ink=BRICK,burnt=o.year>=1878&&o.year<1880,e=y+15
    box(m,f,-15,23,-15.5,15.5,y-skirt,e,ink,null,GOTHIC,6,13.6,y+1);gable(m,f,-15,23,-16,16,e,15.5,'tile',ink,TILES);stepped(m,f,22.8,15.6,e,15.6,ink,{n:7})
    for(let i=0;i<7;i++)both(s=>box(m,f,-13+i*6-.6,-13+i*6+.6,s>0?15.5:-17,s>0?17:-15.5,y-skirt,y+11,ink))
    box(m,f,23,31,-5,5,y-skirt,y+13,ink,null,GOTHIC,5,11,y+1);gable(m,f,23,31,-5.4,5.4,y+13,6,'tile',ink,TILES)
    const t=move(f,-22.5,0),s=6.7,top=y+38,late=o.year>=1880;for(let i=0;i<4;i++)storey(m,t,s-i*.12,i?y+9.5*i:y-skirt,y+9.5*(i+1),ink,{glass:GOTHIC,open:i>1?.62:.24})
    if(burnt){hip(m,t,-s-.3,s+.3,-s-.3,s+.3,top,3,'lead',SHINGLES);return}
    if(late){for(const g of four(t)){m.tri(put(g,-s,s+.05,top),put(g,s,s+.05,top),put(g,0,s*.4,top+11),ink);pane(m,g,-2.2,2.2,s-.6,top+.6,top+5,LIME,GOTHIC,2,1)}both(i=>both(j=>{const [x,z]=at(t,i*s*.9,j*s*.9);drum(m,x,z,1.1,1,top-2,top+4,ink,8);drum(m,x,z,1.2,0,top+4,top+11,VERD,8)}));spire(m,t.x,t.z,s*.92,top+2,y+h-2,VERD)}
    else{lathe(m,t.x,t.z,[[s*1.3,top],[s*.9,top+4,VERD],[s*.62,top+9,VERD]],8);spire(m,t.x,t.z,s*.62,top+9,y+h-6,VERD)}
    cross(m,t.x,t.z,y+h-3.2,3.2,f)
  },
  // Begun in 1284, two naves lower than the middle one, a choir with straight end. The west tower came only in 1878 to 1880.
  marien:(m,_,h,y,o)=>{
    const f=facing(o,[]),ink=BRICK,e=y+12,tower=o.year>=1880
    box(m,f,-14,20,-5.5,5.5,y-skirt,e+3,ink,null,GOTHIC,5.6,13,y+1);gable(m,f,-14,20,-6,6,e+3,8.5,'tile',ink,TILES)
    both(s=>{const b0=s>0?5.5:-13,b1=s>0?13:-5.5;box(m,f,-14,20,b0,b1,y-skirt,y+9,ink,null,GOTHIC,5.6,7.6,y+1)
      // Each bay of the aisles has a roof and a gable of its own.
      for(let i=0;i<5;i++){const c=move(f,-10.6+i*6.8,0),g=s>0?side(c):side(back(c));gable(m,g,4,13.2,-3.4,3.4,y+9,6,'tile',ink,TILES)}})
    stepped(m,f,19.9,5.8,e+3,8.5,ink,{n:5});for(let i=0;i<=5;i++)both(s=>box(m,f,-14+i*6.8-.55,-14+i*6.8+.55,s>0?13:-14.2,s>0?14.2:-13,y-skirt,y+8,ink))
    if(!tower){stepped(m,f,-13.9,5.8,e+3,8.5,ink,{n:5});const [x,z]=at(f,10,0);lathe(m,x,z,[[1.5,e+9],[1.5,e+14,VERD,ARCADE,6],[1.8,e+14.3,VERD],[0,e+22,VERD]],8);return}
    const t=move(f,-18.4,0),s=4.7,top=y+34;for(let i=0;i<4;i++)storey(m,t,s-i*.1,i?y+8.5*i:y-skirt,y+8.5*(i+1),ink,{glass:GOTHIC,open:i>1?.62:.26})
    for(const g of four(t)){m.tri(put(g,-s,s+.06,top),put(g,s,s+.06,top),put(g,0,s*.35,top+10),ink);pane(m,g,-1.5,1.5,s-.5,top+.5,top+4,LIME,GOTHIC,2,1)}
    both(i=>both(j=>{const [x,z]=at(t,i*s*.92,j*s*.92);drum(m,x,z,.7,.7,top-3,top+3,ink,6);drum(m,x,z,.8,0,top+3,top+7.5,VERD,6)}));spire(m,t.x,t.z,s*.95,top+2.4,y+h-2,VERD);cross(m,t.x,t.z,y+h-3,3,f)
  },
  // The oldest church, about 1128: a hall and a choir of field stone, transepts, a low tower under a pointed cap.
  johannis:(m,_,h,y,o)=>{
    const f=facing(o,[]),w=(a0,a1,b0,b1,q,r)=>body(m,f,a0,a1,b0,b1,y,q,FIELD,{kind:GOTHIC,bay:5.4,rows:1,rise:r,end:BRICK})
    w(-9,8,-5,5,8,6.4);w(-1,8,-10,10,7.4,5.6);w(8,17,-4,4,6.6,5);const t=move(f,-13,0),s=3.9
    box(m,t,-s,s,-s,s,y-skirt,y+13,FIELD,null,ASHLAR,3,2,y);box(m,t,-s,s,-s,s,y+13,y+17,'wood',null,SHINGLES,6,4);cornice(m,t,-s,s,-s,s,y+16.8,.3,.4,TIMBER);drum(m,t.x,t.z,s*1.35,0,y+17.2,y+h,'slate',8);cross(m,t.x,t.z,y+h-2,2,f)
  },
  // The chapel of the hospital, 1386: one plain hall, blind arches in its gables, a ridge turret.
  heiliggeist:(m,_,h,y,o)=>{
    const f=facing(o,[]),e=y+8;box(m,f,-13.5,13.5,-6.6,6.6,y-skirt,e,BRICK,null,GOTHIC,5,6.6,y+1);gable(m,f,-13.5,13.5,-7,7,e,8.4,'tile',BRICK,TILES);both(s=>stepped(m,f,s*13.3,6.8,e,8.6,BRICK,{n:6}))
    const [x,z]=at(f,-6,0);lathe(m,x,z,[[1.3,e+6.5],[1.3,e+11,VERD,ARCADE,6],[1.6,e+11.3,VERD],[0,y+h,VERD]],8)
  },
  // The castle of Queen Margaret on the hill, from 1411: three wings and a curtain wall, stair towers, rampart and ditch. After small old views.
  duburg:(m,_,h,y,o)=>{
    const f=facing(o,[]),W=(a0,a1,b0,b1,q,r)=>{body(m,f,a0,a1,b0,b1,y,q,BRICK,{bay:3.6,rise:r});const long=a1-a0>b1-b0;if(long)both(s=>stepped(m,f,s>0?a1-.2:a0+.2,(b1-b0)/2,y+q,r,BRICK,{n:5,mid:(b0+b1)/2,blind:false}));else both(s=>{const g=side(f);stepped(m,g,s>0?b1-.2:b0+.2,(a1-a0)/2,y+q,r,BRICK,{n:5,mid:-(a0+a1)/2,blind:false})})}
    W(-30,30,14,26,13,9);W(-30,-18,-24,14,11,8.5);W(18,30,-24,14,10,8);box(m,f,-18,18,-25,-23,y-skirt,y+7,BRICK,BRICK,ASHLAR,3,1.6,y);box(m,f,-18,18,-25.2,-24.4,y+7,y+8,BRICK,null,MERLONS,2,1)
    body(m,f,-4.5,4.5,-29,-20,y,11,BRICK,{rise:7,bay:3})
    for(const [a,b,r,q] of [[-17,13,2.6,h],[17,13,2.4,h*.78],[30,26,3.6,h*.7],[-30,-24,3.2,h*.62]]){const [x,z]=at(f,a,b);lathe(m,x,z,[[r,y-skirt],[r,y+q*.6,BRICK,WINDOWS,6],[r*1.15,y+q*.61,BRICK],[r*.5,y+q*.74,'copper'],[0,y+q,'copper']],10)}
    // The rampart around it.
    for(const [g,s,d,mid] of [[f,46,42,0],[back(f),46,40,0],[side(f),41,46,1],[side(back(f)),41,46,-1]]){const p=(a,b,v)=>put(g,a+mid,b,v);if(g.ux===back(f).ux&&g.uz===back(f).uz){for(const e of [-1,1]){const u=e<0?[-s,-6]:[6,s];m.quad(p(u[0],d+7,y-6),p(u[1],d+7,y-6),p(u[1],d,y+2.6),p(u[0],d,y+2.6),'earth');m.quad(p(u[0],d,y+2.6),p(u[1],d,y+2.6),p(u[1],d-6,y),p(u[0],d-6,y),'earth')}continue}m.quad(p(-s-7,d+7,y-6),p(s+7,d+7,y-6),p(s,d,y+2.6),p(-s,d,y+2.6),'earth');m.quad(p(-s,d,y+2.6),p(s,d,y+2.6),p(s-6,d-6,y),p(-s+6,d-6,y),'earth')}
  },
  // The orphanage of 1725, built of the castle's stones: a long house of brick with three storeys, a gable in the middle.
  flensborghus:(m,_,h,y,o)=>{const f=facing(o,[]),q=body(m,f,-11.6,11.6,-7.4,7.4,y,h*.6,BRICK,{bay:2.6,rise:h*.4,hips:true,trim:LIME});both(s=>{const g=s>0?f:back(f);box(m,g,-3.6,3.6,6.4,7.7,y-skirt,q+.6,BRICK,null,WINDOWS,2.4,3.2,y);pediment(m,side(g),2,8,-4,4,q+.6,2.6,'tile',BRICK,LIME)})},
  // A court house over an open arcade beside the North Market.
  schrangen:(m,_,h,y,o)=>{const f=facing(o,[]),l=12.4,w=4.4;box(m,f,-l,l,-w,w,y-skirt,y+3.6,BRICK,null,ARCADE,3.2,3.5,y);box(m,f,-l,l,-w,w,y+3.6,y+h*.56,BRICK,null,WINDOWS,2.8,3,y+3.6);gable(m,f,-l,l,-w-.3,w+.3,y+h*.56,h*.42,'tile',BRICK,TILES);both(s=>stepped(m,f,s*(l-.2),w,y+h*.56,h*.42,BRICK,{n:4}))},
  // A storehouse of the merchants: hatches one above the other under a beam for the rope. o.l and o.w are half lengths.
  store:(m,_,h,y,o)=>{
    const f=facing(o,[]),{l,w}=o,ink=o.ink||BRICK,e=y+h*.6,n=Math.max(2,Math.round(h*.6/2.8)),st=(e-y)/n;box(m,f,-l,l,-w,w,y-skirt,e,ink,null,CASEMENT,3.4,st,y);gable(m,f,-l,l,-w-.3,w+.3,e,h*.4,'tile',ink,TILES)
    both(s=>{const g=s>0?f:back(f);for(let k=0;k<n;k++)for(const a of l>14?[-l*.5,l*.5]:[0]){pane(m,g,a-.9,a+.9,w+.06,y+st*k+.2,y+st*k+2.3,TIMBER)}for(const a of l>14?[-l*.5,l*.5]:[0]){box(m,g,a-1.4,a+1.4,w-2.4,w+.1,e-.2,e+2.6,ink,null);gable(m,side(g),w-4.4,w+.5,-1.7,1.7,e+2.6,1.4,'tile',ink,TILES);limb(m,put(g,a,w-.4,e+3),put(g,a,w+1.7,e+3),.14,.12,TIMBER,4)}})
  },
  // The Shipping Museum was the customs warehouse of 1843: a tall block under a hipped roof.
  customs:(m,_,h,y,o)=>{const f=facing(o,[]);body(m,f,-16.5,16.5,-7,7,y,h*.66,CREAM,{kind:CASEMENT,bay:3.3,rise:h*.34,hips:true,trim:LIME});both(s=>{const g=s>0?f:back(f);for(let k=0;k<3;k++)pane(m,g,-1,1,7.06,y+k*3.5+.2,y+k*3.5+2.6,TIMBER)})},
  // The crane of the harbour, 1726: a turning house of boards with a long beak.
  crane:(m,_,h,y,o)=>{const f=facing(o,[]);lathe(m,f.x,f.z,[[2.7,y-2],[2.7,y+1.4,FIELD],[1.2,y+1.6,TIMBER],[1.2,y+4,TIMBER]],10);box(m,f,-3,2.6,-2,2,y+3.4,y+8,TIMBER,null,SHINGLES,5,5);gable(m,f,-3.2,2.8,-2.4,2.4,y+8,2.4,'tile',TIMBER,TILES);limb(m,put(f,-1,0,y+7),put(f,h*.62,0,y+h),.42,.24,TIMBER,6);limb(m,put(f,2,0,y+4.4),put(f,h*.42,0,y+h*.76),.22,.18,TIMBER,5);limb(m,put(f,h*.61,0,y+h),put(f,h*.61,0,y+2.4),.05,.05,BLACK,3)},
  // Stations: 1854 low and plain; the town station by Otzen of brick; the station of 1927 of clinker with an even row of tall windows.
  station:(m,_,h,y,o)=>{
    const f=facing(o,[])
    if(o.kind==='first'){body(m,f,-30,30,-5.6,5.6,y,5.4,CREAM,{rise:3.4,roof:'slate',trim:LIME});body(m,f,-7,7,-7.4,7.4,y,8,CREAM,{rise:3.6,roof:'slate',trim:LIME,hips:true});return}
    if(o.kind==='new'){const c='brickwork';body(m,f,-50,50,-7,7,y,8.4,c,{bay:4,rise:5.4,hips:true});body(m,f,-17,17,-9.5,8,y,14,c,{kind:FRENCH,bay:3.4,rows:1,rise:7,hips:true});both(s=>body(m,f,s*36-6,s*36+6,-9,8.4,y,11,c,{bay:4,rise:5,hips:true}));box(m,f,-6,6,-12,-9,y-2,y+4.4,c,'lead',ARCADE,4,4.2,y);return}
    body(m,f,-40,40,-6.4,6.4,y,8,BRICK,{kind:ARCADE,bay:4,rows:2,rise:5,roof:'slate'});both(s=>{const c=move(f,s*30,0);body(m,c,-7,7,-8.4,8.4,y,11.4,BRICK,{kind:ARCADE,bay:3.6,rows:2,rise:0});both(e=>stepped(m,side(c),e*8.3,7,y+11.4,6,BRICK,{n:5}));gable(m,side(c),-8.4,8.4,-7.2,7.2,y+11.4,6,'slate',BRICK,SHINGLES)})
    body(m,f,-9,9,-8.8,8.8,y,13,BRICK,{kind:ARCADE,bay:3.6,rows:2,rise:7,roof:'slate'});const [x,z]=at(f,0,0);lathe(m,x,z,[[1.6,y+16],[1.6,y+21,BRICK,ARCADE,6],[1.9,y+21.4,VERD],[0,y+h,VERD]],8)
    // The roof over the platforms.
    box(m,f,-42,42,6.4,20,y+5,y+5.4,'lead');for(let i=0;i<9;i++)box(m,f,-40+i*10-.15,-40+i*10+.15,19-.15,19+.15,y,y+5,BLACK)
  },
  // The long jetty of timber on which the trains of the first railway reached the English steamers.
  pier:(m,_,h,y,o)=>{const f=facing(o,[]),l=o.l/2;box(m,f,-l,l,-5.4,5.4,y+1.4,y+2,'wood','paving');for(let i=0;i<=Math.round(l/4);i++)both(s=>{const [x,z]=at(f,-l+i*8,s*4.8);drum(m,x,z,.32,.32,y-3,y+2.6,TIMBER,5)});both(s=>box(m,f,-l,l,s*1.5-.08,s*1.5+.08,y+2,y+2.14,BLACK));body(m,f,-l+20,-l+44,-3.6,3.6,y+2,4,TIMBER,{rise:2.2,roof:'slate'})},
  // The hotel of 1890: four storeys of plaster, towers with curved roofs at its corners.
  hotel:(m,_,h,y,o)=>{const f=facing(o,[]),e=y+h*.66;box(m,f,-16,16,-11,11,y-skirt,e,CREAM,null,FRENCH,3.2,4,y);cornice(m,f,-16,16,-11,11,e-.8,.6,.8,LIME);cornice(m,f,-16,16,-11,11,y+4,.2,.4,LIME);for(const [r0,r1,v0,v1] of [[1,.84,0,4]])for(const g of four(f)){const L=Math.abs(g.ux*f.ux+g.uz*f.uz)>.5,A=L?16:11,B=L?11:16;m.quad(put(g,-A*r0,B*r0,e+v0),put(g,A*r0,B*r0,e+v0),put(g,A*r1,B*r1,e+v1),put(g,-A*r1,B*r1,e+v1),'slate',CASEMENT,Math.round(A*.6),1)}box(m,f,-13.4,13.4,-9.2,9.2,e+3.8,e+4.2,'lead');for(const [a,b] of [[-13,8],[13,8],[-13,-8],[13,-8]]){const c=move(f,a,b);box(m,c,-3.4,3.4,-3.4,3.4,e-1,e+2.4,CREAM,null,FRENCH,3,3.4,e-1);for(const [r0,r1,v0,v1] of [[3.7,3,0,3.4],[3,1.2,3.4,5]])for(const g of four(c))m.quad(put(g,-r0,r0,e+2.4+v0),put(g,r0,r0,e+2.4+v0),put(g,r1,r1,e+2.4+v1),put(g,-r1,r1,e+2.4+v1),'slate',SHINGLES,4,2);box(m,c,-1.2,1.2,-1.2,1.2,e+7.2,y+h,'slate')}},
  // Large public houses of the time after 1880, of red brick: o.l, o.w half lengths, o.wings, o.tower {a, b, r, h}, o.gables
  public:(m,_,h,y,o)=>{
    const f=facing(o,[]),{l,w}=o,ink=o.ink||BRICK,rise=o.rise??5,e=h-rise,look={kind:o.glass||LATTICE,bay:o.bay||4,rows:o.rows||Math.max(1,Math.round(e/4.4)),rise,roof:o.roof||'slate',hips:!o.gables,trim:o.trim}
    body(m,f,-l,l,-w,w,y,e,ink,look);for(const [a0,a1,b0,b1,k=1] of o.wings||[])body(m,f,a0,a1,b0,b1,y,e*k,ink,look)
    for(const a of o.gables||[])both(s=>{const g=s>0?f:back(f),c=move(g,(s>0?1:-1)*a,0);box(m,c,-4.6,4.6,w-3,w+.5,y-skirt,y+e+.4,ink,null,look.kind,3.6,e/look.rows,y);stepped(m,side(c),w,4.6,y+e+.4,rise+.8,ink,{n:4});gable(m,side(c),0,w+.3,-4.5,4.5,y+e+.4,rise*.95,look.roof,ink,SHINGLES)})
    if(o.tower){const {a,b,r,high,flat}=o.tower,c=move(f,a,b),n=Math.round(high*.72/8),t=y+high*.72;for(let i=0;i<n;i++)storey(m,c,r,i?y+(t-y)*i/n:y-skirt,y+(t-y)*(i+1)/n,ink,{open:.4});if(flat)box(m,c,-r-.3,r+.3,-r-.3,r+.3,t,y+high,ink,'lead',MERLONS,1.6,high*.28);else{for(const g of four(c))m.tri(put(g,-r-.2,r+.2,t),put(g,r+.2,r+.2,t),[c.x,y+high,c.z],o.tower.ink||'copper')}}
  },
  // The Town Theatre by Fielitz, 1894, in the forms of the Renaissance: a house of plaster and brick, a gabled front, the high stage behind.
  theatre:(m,_,h,y,o)=>{const f=facing(o,[]),ink=[.8,.7,.54];body(m,f,-12,24,-13,13,y,12.5,ink,{kind:ARCADE,bay:4.2,rows:2,rise:5,roof:'slate',hips:true,trim:LIME});body(m,f,-31,-12,-11,11,y,h-5,ink,{kind:LATTICE,bay:4.4,rise:5,roof:'slate',trim:LIME});box(m,f,22,27,-8,8,y-skirt,y+13.4,ink,null,ARCADE,4,6.5,y);cornice(m,f,22,27,-8,8,y+12.8,.4,.6,LIME);pediment(m,f,20,27.6,-8.6,8.6,y+13.4,4.4,'slate',LIME,'relief');both(s=>{const c=move(f,20,s*11.4);box(m,c,-3.4,3.4,-3.4,3.4,y-skirt,y+15,ink,null,ARCADE,3.4,7,y);dome(m,c.x,c.z,3.4,y+15,3.4,'copper',12);drum(m,c.x,c.z,.4,0,y+18.2,y+21,'gilt',6)})},
  // The naval school of 1910 by Adalbert Kelm, after the Marienburg of the Teutonic Knights: wings of brick around a yard open to the fjord, and a tower.
  naval:(m,_,h,y,o)=>{
    const f=facing(o,[]),W=(a0,a1,b0,b1,q,r)=>{body(m,f,a0,a1,b0,b1,y,q,BRICK,{kind:GOTHIC,bay:4,rows:Math.round(q/4.6),rise:r});if(a1-a0>b1-b0)both(s=>stepped(m,f,s>0?a1-.3:a0+.3,(b1-b0)/2,y+q,r,BRICK,{n:6,mid:(b0+b1)/2}));else both(s=>stepped(m,side(f),s>0?b1-.3:b0+.3,(a1-a0)/2,y+q,r,BRICK,{n:6,mid:-(a0+a1)/2}))}
    W(-72,72,-8,8,17,10);W(-15,15,-14,16,20,12);both(s=>W(s>0?56:-72,s>0?72:-56,-14,44,17,10));both(s=>W(s>0?66:-116,s>0?116:-66,-7,7,12,8))
    const t=move(f,20,-10),r=6;for(let i=0;i<5;i++)storey(m,t,r-i*.1,i?y+8*i:y-skirt,y+8*(i+1),BRICK,{glass:GOTHIC,open:i>2?.6:.3});box(m,t,-r-.5,r+.5,-r-.5,r+.5,y+40,y+42,BRICK,'lead',MERLONS,1.8,2);drum(m,t.x,t.z,5,0,y+42,y+h,'copper',8);both(i=>both(j=>{const [x,z]=at(t,i*r,j*r);drum(m,x,z,.9,0,y+42,y+46,'copper',6)}))
  },
  // The old water tower on the western hill, 1902: a round shaft of brick, wider at the tank, under a pointed helmet.
  watertower:(m,_,h,y,o)=>{const {x,z}=facing(o,[]);lathe(m,x,z,[[5.4,y-3],[4.7,y+h*.5,BRICK,LATTICE,8],[6,y+h*.56,LIME],[6,y+h*.74,BRICK,ARCADE,12],[6.5,y+h*.76,LIME],[2.2,y+h*.92,'slate'],[1.6,y+h*.93,VERD],[0,y+h,VERD]],16)},
  // A windmill with a turning cap and four sails, on a stone foot.
  mill:(m,_,h,y,o)=>{const f=facing(o,[]),{x,z}=f,g=h*.62;lathe(m,x,z,[[5.6,y-3],[5.4,y+4.6,LIME,CASEMENT,6],[6.8,y+4.7,TIMBER],[6.8,y+5,TIMBER],[4.4,y+5.1,'wood']],8);drum(m,x,z,4.4,2.6,y+5,y+g,'wood',8,SHINGLES,16,8);dome(m,x,z,2.9,y+g,2.8,TIMBER,8);const c=[...at(f,3.4,0)],q=y+g+1.2,r=h*.42;limb(m,[x,q,z],[c[0],q,c[1]],.4,.3,TIMBER,6)
    for(let i=0;i<4;i++){const t=.6+i*Math.PI/2,p=(d,e)=>put(f,3.4,d*Math.cos(t)-e*Math.sin(t),q+d*Math.sin(t)+e*Math.cos(t));limb(m,p(0,0),p(r,0),.2,.1,TIMBER,4);const v=[p(r*.2,.1),p(r,.1),p(r,1.7),p(r*.2,1.7)];m.quad(...v,SAIL,LATTICE,7,1);m.quad(...v.reverse(),SAIL,LATTICE,7,1)}},
  // The landing of the steamers: a house of timber frame with a lookout, half over the water.
  landing:(m,_,h,y,o)=>{const f=facing(o,[]);box(m,f,-10,10,-5.4,5.4,y-3,y+1,TIMBER,'wood');body(m,f,-7,9,-4.4,4.4,y+1,7,CREAM,{kind:LATTICE,bay:2.6,rows:2,rise:2.6,roof:'lead',hips:true,trim:TIMBER,over:1});box(m,f,-1.6,1.6,-1.6,1.6,y+9,y+h-1.4,CREAM,null,ARCADE,1.6,2.6);hip(m,f,-2.2,2.2,-2.2,2.2,y+h-1.4,1.4,'lead',SHINGLES);both(s=>box(m,f,-9.4,9.4,s*5.2-.06,s*5.2+.06,y+4.6,y+5.4,TIMBER))},
  // The yard of the Flensburger Schiffbau-Gesellschaft: halls, a chimney, and slips with a ship on the stocks.
  yard:(m,_,h,y,o)=>{const f=facing(o,[]);for(let i=0;i<7;i++)body(m,f,-134+i*24,-112+i*24,-72+i%3*6,-14,y,9,'brickwork',{kind:LATTICE,bay:5,rows:1,rise:4,roof:'slate'});chimney(m,...at(f,-120,-6),y,h,2);for(let k=0;k<3;k++){const c=move(f,20,14+k*26);box(m,c,-60,64,-9,9,y-1,y+.6,'paving');if(k===1){const s={...c};ship(m,s,y+2.6,92,13,{high:8,hull:RED,stern:1})}for(let i=0;i<6;i++)both(s=>box(m,c,-54+i*21-.35,-54+i*21+.35,s*10.4-.35,s*10.4+.35,y,y+20,BLACK));both(s=>box(m,c,-55,52,s*10.4-.3,s*10.4+.3,y+19.6,y+20.4,BLACK))}},
  // Merchant ships of the 17th century, then brigs and West Indiamen, then steamers and schooners.
  ships:(m,parts,h,y,o)=>{for(const f of berths(parts.map(p=>p.ring))){const {l,w,i}=f,age=o.age
    if(age===0)ship(m,f,y,l,w,{masts:[[.26,l*.62],[-.02,l*.78],[-.32,l*.5]].slice(0,l>24?3:2),square:true,high:2.8,stern:2.4})
    else if(age===1)ship(m,f,y,l,w,{masts:l>32?[[.24,l*.78],[-.04,l*.86],[-.32,l*.66]]:[[.18,l*.86],[-.22,l*.8]],square:l>26,high:2.8,stern:.8,hull:i%2?BLACK:TIMBER})
    else if(i%2===0||l>40)ship(m,f,y,l,w,{masts:[[.34,l*.36],[-.36,l*.34]],funnel:l*.17,house:2.4,hull:BLACK,high:3,stern:.6})
    else ship(m,f,y,l,w,{masts:[[.16,l*.86],[-.22,l*.82]],high:2.4,stern:.7,hull:i%4===1?BLACK:TIMBER})}}
}
