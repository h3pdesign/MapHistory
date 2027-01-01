import {close,ARCADE,ASHLAR,FIGURES,FLUTES,FRIEZE,LATTICE,MERLONS,PLAIN,TILES,area,at2,back,box,chariot,cornice,disc,drum,frame,gable,horse,lid,limb,pediment,pierced,pool,put,rider,ringLid,side,skirt,statue} from './cityModel.js'

// The monuments of the Forum Romanum. Outlines come from the plan, measures from Platner and Ashby's dictionary where it
// has them (see docs/history-of-the-world.md); the rest follows what was usual, and inscriptions are the recorded ones. The last argument of a model holds the year
// and what src/rome3d.js says: `front` is the direction of the main side, clockwise from north.
// Small parts go into the list of the columns (m.posts), which a distant view leaves out.
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)
export const stones=Object.fromEntries(Object.entries({
  white:'#eee7d8',luna:'#e6dfcf',travertine:'#dbcfb2',tufa:'#b79a6c',stucco:'#e8dcc2',grey:'#a9a7a2',pink:'#c08a78',cipollino:'#aeb7a2',phrygian:'#d6c4c2',yellow:'#d9b36c',african:'#7d5a55',
  black:'#33312f',gilt:'#d8ab49',bronze:'#8d7340',painted:'#8fa3b2',red:'#a4503c',brick:'#b57a58',earth:'#bfa983',old:'#c5b48e',door:'#6f6a45',dark:'#3f342a',wood:'#7c5a3b',thatch:'#93794c'}).map(([k,v])=>[k,hex(v)]))
const S=stones
export const spot=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
export const thin=m=>m.posts||m
// The frame whose first direction is that of the front.
export function towards(f,deg){
  const x=Math.sin(deg*Math.PI/180),z=-Math.cos(deg*Math.PI/180),along=g=>g.ux*x+g.uz*z
  return [f,side(f),back(f),back(side(f))].reduce((a,b)=>along(b)>along(a)?b:a)
}
// A face on the plane a, looking to growing a: from b0 (its right side) to b1.
export const front=(m,f,a,b0,b1,y0,y1,ink,...pattern)=>m.quad(put(f,a,b1,y0),put(f,a,b0,y0),put(f,a,b0,y1),put(f,a,b1,y1),ink,...pattern)

// A band of figures in relief on such a face, in fields of one height.
export function reliefs(m,f,a,b0,b1,y0,y1){
  const n=Math.max(1,Math.round((b1-b0)/(y1-y0)/.5)),p=[put(f,a,b1,y0),put(f,a,b0,y0),put(f,a,b0,y1),put(f,a,b1,y1)],at=[[-n/2,0],[n/2,0],[n/2,1],[-n/2,1]]
  if(close.take?.('relief',{a:p[0],b:p[1],c:p[2],d:p[3]}))return
  for(const [i,j,k] of [[0,1,2],[0,2,3]])m.tri(p[i],p[j],p[k],S.old,FIGURES+.95,at[i],at[j],at[k])
}

/* Columns */
// Base, swelling shaft and capital. order: 'corinthian', 'ionic' or 'tuscan'.
export function post(m,f,a,b,r,y0,y1,{ink=S.white,cap=S.white,order='corinthian',plain=false,n=10}={}){
  m=thin(m)
  const [x,z]=spot(f,a,b),g={...f,x,z},tall=y1-y0,foot=r*.95,head=order==='corinthian'?r*2.2:r*1.05,top=y1-head
  box(m,g,-r*1.4,r*1.4,-r*1.4,r*1.4,y0,y0+foot*.42,cap);drum(m,x,z,r*1.36,r*1.12,y0+foot*.42,y0+foot,cap,n)
  const mid=y0+foot+(top-y0-foot)*.38,skin=plain?PLAIN:FLUTES
  drum(m,x,z,r,r*.985,y0+foot,mid,ink,n,skin,n);drum(m,x,z,r*.985,r*.84,mid,top,ink,n,skin,n)
  if(order==='corinthian'&&close.take?.('capital',{x,y:top,z,r,h:head,ink:cap,turn:Math.atan2(f.ux,f.uz)}));else if(order==='corinthian'){
    // Two rings of leaves below the slab.
    drum(m,x,z,r*.9,r*1.16,top,top+head*.42,cap,n,FLUTES,n);drum(m,x,z,r*.92,r*1.42,top+head*.36,top+head*.86,cap,n,FLUTES,n)
    box(m,g,-r*1.34,r*1.34,-r*1.34,r*1.34,top+head*.86,y1,cap)
  }else if(order==='ionic'){
    drum(m,x,z,r*.86,r*1.12,top,top+head*.4,cap,n)
    for(const s of [-1,1])box(m,g,-r*1.12,r*1.12,s*r*1.02-r*.34,s*r*1.02+r*.34,top+head*.02,top+head*.72,cap)
    box(m,g,-r*1.16,r*1.16,-r*1.3,r*1.3,top+head*.62,y1,cap)
  }else{drum(m,x,z,r*.86,r*1.25,top,top+head*.55,cap,n);box(m,g,-r*1.3,r*1.3,-r*1.3,r*1.3,top+head*.55,y1,cap)}
  return tall
}

/* Inscriptions */
// Each letter as strokes on a field 1 wide and 1 high.
const strokes={
  A:[[0,0,.42,1],[.42,1,.84,0],[.17,.36,.67,.36]],B:[[0,0,0,1],[0,1,.6,.78],[.6,.78,0,.52],[0,.52,.68,.27],[.68,.27,0,0]],C:[[.76,.92,.12,.7],[.12,.7,.12,.3],[.12,.3,.76,.08]],D:[[0,0,0,1],[0,1,.72,.66],[.72,.66,.72,.34],[.72,.34,0,0]],
  E:[[0,0,0,1],[0,1,.56,1],[0,.52,.48,.52],[0,0,.56,0]],F:[[0,0,0,1],[0,1,.56,1],[0,.52,.48,.52]],G:[[.76,.92,.12,.7],[.12,.7,.12,.3],[.12,.3,.76,.06],[.76,.06,.76,.42]],H:[[0,0,0,1],[.74,0,.74,1],[0,.52,.74,.52]],I:[[.1,0,.1,1]],L:[[0,0,0,1],[0,0,.56,0]],
  M:[[0,0,.12,1],[.12,1,.45,.1],[.45,.1,.78,1],[.78,1,.9,0]],N:[[0,0,0,1],[0,1,.72,0],[.72,0,.72,1]],O:[[.42,1,.02,.5],[.02,.5,.42,0],[.42,0,.82,.5],[.82,.5,.42,1]],P:[[0,0,0,1],[0,1,.62,.76],[.62,.76,0,.48]],Q:[[.42,1,.02,.5],[.02,.5,.42,0],[.42,0,.82,.5],[.82,.5,.42,1],[.46,.12,.95,-.14]],
  R:[[0,0,0,1],[0,1,.6,.76],[.6,.76,0,.5],[.2,.52,.74,0]],S:[[.6,.92,.08,.76],[.08,.76,.58,.28],[.58,.28,.02,.06]],T:[[.36,0,.36,1],[0,1,.72,1]],V:[[0,1,.38,0],[.38,0,.76,1]],X:[[0,1,.72,0],[0,0,.72,1]],'·':[[.1,.42,.1,.6]]
}
const broad=c=>c==='I'||c==='·'?.42:Math.max(...strokes[c].flatMap(s=>[s[0],s[2]]))+.24
// Rows of letters on the plane a of a front, all as wide as the longest one allows.
export function letters(m,f,a,b0,b1,y0,y1,rows,ink=S.gilt){
  m=thin(m)
  const step=(y1-y0)/rows.length,wide=Math.max(...rows.map(r=>[...r].reduce((s,c)=>s+broad(c),0))),h=Math.min(step*.72,(b1-b0)/wide),t=h*.055
  rows.forEach((row,i)=>{
    const long=[...row].reduce((s,c)=>s+broad(c),0)*h,low=y1-(i+.5)*step-h/2
    let at=(b0+b1)/2+long/2
    for(const c of row){
      for(const [u0,v0,u1,v1] of strokes[c]){
        const l=Math.hypot(u1-u0,v1-v0)*h,nx=-(v1-v0)*h/l*t,ny=(u1-u0)*h/l*t,p=(u,v,s)=>put(f,a,at-u*h-s*nx,low+v*h+s*ny)
        m.quad(p(u0,v0,-1),p(u1,v1,-1),p(u1,v1,1),p(u0,v0,1),ink)
      }
      at-=broad(c)*h
    }
  })
}

/* Parts of temples */
// Beam, frieze and a cornice with teeth. Returns its upper edge.
export function beam(m,f,a0,a1,b0,b1,y,h,ink=S.white){
  box(m,f,a0,a1,b0,b1,y,y+h*.36,ink,null);box(m,f,a0-.05,a1+.05,b0-.05,b1+.05,y+h*.36,y+h*.74,ink,null,FRIEZE,h*.8,h*.42)
  cornice(m,f,a0,a1,b0,b1,y+h*.74,h*.2,h*.26,ink)
  return y+h
}
// Statues in the field of a gable, tallest in the middle, before a painted ground.
function group(m,f,a,half,y,rise,ink=S.white){
  const list=thin(m),turn=Math.atan2(f.ux,f.uz),n=Math.max(2,Math.round(half/2.1))
  for(let i=-n;i<=n;i++){const b=i/(n+.7)*half,tall=(1-Math.abs(b)/half)*rise*.86;if(tall<.7)continue;const [x,z]=spot(f,a-.45,b);statue(list,x,z,y+.12,Math.min(tall,rise*.8),ink,{turn,fine:false})}
}
// A gable roof with its groups and the figures above it.
export function roof(m,f,a0,a1,b0,b1,y,rise,{tile='tile',ink=S.white,field=S.painted,figures=true,top=S.gilt,crown='statue'}={}){
  pediment(m,f,a0,a1,b0,b1,y,rise,tile,ink,field)
  if(figures)group(m,f,a1,(b1-b0)/2-.5,y,rise)
  const list=thin(m),turn=Math.atan2(f.ux,f.uz),mid=(b0+b1)/2
  if(crown==='chariot')chariot(list,{...side(back(f)),...at2(f,a1-1.2,mid)},y+rise-.2,rise*.62)
  for(const [b,q,tall] of [...crown==='statue'?[[mid,y+rise-.1,rise*.5]]:[],[b0+.5,y+.3,rise*.36],[b1-.5,y+.3,rise*.36]]){const [x,z]=spot(f,a1-.5,b);statue(list,x,z,q,tall,top,{turn,fine:tall>1.7})}
  // A row of upright tiles along the eaves.
  for(const [b,s] of [[b1+.02,1],[b0-.02,-1]]){const p=(a,h)=>put(f,a,b,y+h);list.quad(...(s>0?[p(a0,.2),p(a1,.2),p(a1,.75),p(a0,.75)]:[p(a1,.2),p(a0,.2),p(a0,.75),p(a1,.75)]),ink,MERLONS,Math.round((a1-a0)/.8),1)}
}
// A high base with its mouldings and a stair in front, between two low walls. a1 is the front of the platform.
export function podium(m,f,a0,a1,w,y,foot,{ink=S.white,stair=w*.8,run,steps=Math.max(5,Math.round(foot/.42))}){
  box(m,f,a0,a1,-w/2,w/2,y-skirt,y+foot,ink,S.travertine,ASHLAR,2.4,.85,y);cornice(m,f,a0,a1,-w/2,w/2,y+foot-.5,.32,.5,ink);box(m,f,a0-.35,a1+.35,-w/2-.35,w/2+.35,y-2,y+.7,ink)
  for(let i=1;i<steps;i++)box(m,f,a1,a1+run*(1-i/steps)+.02,-stair/2,stair/2,i===1?y-3:y+foot*(i-1)/steps,y+foot*i/steps,ink)
  for(const s of [-1,1]){const b=s*(stair/2+.8);box(m,f,a1,a1+run*.92,b-.8,b+.8,y-3,y+foot*.55,ink,ink,ASHLAR,2,.8);const [x,z]=spot(f,a1+run*.62,b);statue(thin(m),x,z,y+foot*.55,2.6,S.bronze,{turn:Math.atan2(f.ux,f.uz)})}
}
// Walls of a cella with flat pillars, and a bronze door in its frame.
export function cella(m,f,a0,a1,half,y0,y1,{ink=S.luna,pillars=true,order,door=true}={}){
  box(m,f,a0,a1,-half,half,y0,y1,ink,null,ASHLAR,2.2,1);box(m,f,a0-.15,a1+.15,-half-.15,half+.15,y0,y0+1.1,S.white)
  const list=thin(m)
  if(pillars){
    const n=Math.max(2,Math.round((a1-a0)/4)),k=Math.max(2,Math.round(half*2/4)),e=.28
    for(let i=0;i<=n;i++)for(const s of [-1,1]){const a=a0+.45+(a1-a0-.9)*i/n;box(list,f,a-.45,a+.45,s>0?half:-half-e,s>0?half+e:-half,y0,y1,S.white,null)}
    for(let i=1;i<k;i++){const b=-half+2*half*i/k;box(list,f,a0-e,a0,b-.45,b+.45,y0,y1,S.white,null)}
  }
  if(!door)return
  const w=Math.min(2.4,half*.42),h=(y1-y0)*.72
  box(m,f,a1,a1+.4,-w-.7,w+.7,y0,y0+h+.8,S.white);cornice(m,f,a1,a1+.4,-w-.7,w+.7,y0+h+.8,.35,.4,S.white)
  const [x,z]=spot(f,a1+.45,0);if(!close.take?.('door',{x,y:y0,z,w,h,turn:Math.atan2(f.ux,f.uz)}))front(m,f,a1+.45,-w,w,y0,y0+h,S.door,ASHLAR,2,5)
}
// A temple with columns only in its porch. The whole outline is that of the podium with its stair.
export function prostyle(m,f,y,{foot,high,bear,rise,cols=6,flank=2,r,ink,cap,order,plain,run=foot*.9,stair,porch,wall,text,textInk,engaged,stucco,...top}){
  const {l,w}=f,a0=-l/2,a1=l/2-run,floor=y+foot,eave=floor+high,e=r*1.7,gap=(w-2*e)/(cols-1),deep=porch??gap*(flank+.45),half=w/2-e+r*.3
  podium(m,f,a0,a1,w,y,foot,{run,stair,ink:wall||S.white})
  const c1=a1-e-deep
  cella(m,f,a0+e*.5,c1,half,floor,eave,{ink:wall||S.luna,pillars:!stucco})
  const style={ink,cap,order,plain}
  for(let i=0;i<cols;i++)post(m,f,a1-e,-w/2+e+gap*i,r,floor,eave,style)
  for(let i=1;i<flank+(engaged?0:1);i++)for(const s of [-1,1])if(a1-e-gap*i>c1+r)post(m,f,a1-e-gap*i,s*(w/2-e),r,floor,eave,style)
  if(engaged)for(let a=a1-e-gap;a>a0+e;a-=gap)for(const s of [-1,1])post(m,f,a,s*(w/2-e),r,floor,eave,style)
  // The ceiling of the porch.
  m.quad(put(f,c1,-w/2+e,eave),put(f,a1-e,-w/2+e,eave),put(f,a1-e,w/2-e,eave),put(f,c1,w/2-e,eave),S.luna)
  const s=e-r*.9,up=beam(m,f,a0+s,a1-s,-w/2+s,w/2-s,eave,bear,stucco?wall:S.white)
  if(text)letters(m,f,a1-s+.1,-w/2+s+1,w/2-s-1,eave+bear*.08,eave+bear*.72,text,textInk)
  roof(m,f,a0+s-.6,a1-s+.6,-w/2+s-.6,w/2-s+.6,up,rise,top)
}
// Temples of the kings and the early Republic: low, of wood and tufa, with wide eaves and painted clay.
function tuscan(m,f,y,h,cols=4){
  const {l,w}=f,foot=h*.17,high=h*.46,r=w*.026+.15,floor=y+foot,eave=floor+high,a1=l/2-foot,c1=a1-l*.36,e=r*1.8
  podium(m,f,-l/2,a1,w,y,foot,{ink:S.tufa,run:foot,stair:w*.5})
  box(m,f,-l/2+.8,c1,-w/2+e,w/2-e,floor,eave,S.stucco,null);box(m,f,-l/2+.7,c1+.1,-w/2+e-.1,w/2-e+.1,floor,floor+1.3,S.red,null)
  front(m,f,c1+.12,-1.4,1.4,floor,floor+high*.72,S.wood,ASHLAR,2,4)
  for(const a of [a1-e,a1-e-(a1-c1-e)*.55])for(let i=0;i<cols;i++)post(m,f,a,-w/2+e+(w-2*e)*i/(cols-1),r,floor,eave,{ink:S.stucco,cap:S.stucco,order:'tuscan',plain:true,n:9})
  box(m,f,-l/2+.3,a1-.2,-w/2+.5,w/2-.5,eave,eave+h*.06,S.wood,S.wood);box(m,f,-l/2+.1,a1,-w/2+.3,w/2-.3,eave+h*.06,eave+h*.1,S.red,null,FRIEZE,1.2,h*.04)
  roof(m,f,-l/2-.6,a1+1.4,-w/2-1.1,w/2+1.1,eave+h*.1,h*.27,{ink:S.stucco,field:S.painted,figures:false,top:S.red})
}

/* Arcades */
const evenly=(l,n,half,top)=>Array.from({length:n},(_,i)=>[(i+.5)*l/n-l/2,half,top])
// One storey of open arches around a rectangle, half columns between them. Returns nothing; the beam is drawn by the caller.
function gallery(m,f,l,w,y0,y1,n,k,{deep=1.3,ink=S.white,r=.42,order='tuscan',sides=[1,1,1,1],open=.62}={}){
  const wall=(g,long,wide,count)=>{
    const half=long/count/2*open,top=y0+(y1-y0)*.8
    pierced(m,g,-long/2,long/2,wide/2-deep,wide/2,y0,y1,evenly(long,count,half,top),ink)
    for(let i=0;i<=count;i++){const a=Math.max(-long/2+r,Math.min(long/2-r,i*long/count-long/2));post(m,g,a,wide/2+r*.25,r,y0,y1,{order,ink,cap:ink,plain:true,n:8})}
  }
  if(sides[0])wall(f,l,w,n)
  if(sides[1])wall(back(f),l,w,n)
  if(sides[2])wall(back(side(f)),w,l,k)
  if(sides[3])wall(side(f),w,l,k)
}
// Statues in a row along b, or a, looking to `turn`.
export function row(m,f,n,at,y,tall,ink,turn){for(let i=0;i<n;i++){const [x,z]=spot(f,...at(i));statue(thin(m),x,z,y,tall,Array.isArray(ink[0])?ink[i%ink.length]:ink,{turn,fine:tall>2})}}
export const turned=(f,a,b)=>Math.atan2(a*f.ux-b*f.uz,a*f.uz+b*f.ux)
// The high middle hall that stands above the roofs of the aisles.
export function nave(m,f,al,aw,y0,y1,rise,tile){
  box(m,f,-al,al,-aw,aw,y0,y1,S.stucco,null,LATTICE,4.6,(y1-y0)*.95,y0);cornice(m,f,-al,al,-aw,aw,y1-.5,.5,.6,S.white)
  pediment(m,f,-al-.7,al+.7,-aw-.7,aw+.7,y1+.1,rise,tile,S.white,S.stucco,.4)
}
export const aisles=(m,f,l,w,al,aw,y0,y1)=>{
  const p=(a,b,q)=>put(f,a,b,q),o=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]],n=[[-al,-aw],[al,-aw],[al,aw],[-al,aw]]
  for(let i=0;i<4;i++){const j=(i+1)%4,long=i%2?w:l,deep=i%2?l/2-al:w/2-aw;m.quad(p(...o[j],y0),p(...o[i],y0),p(...n[i],y1),p(...n[j],y1),'tile',TILES,long,Math.hypot(deep,y1-y0))}
}

const wider=({ring},d)=>{
  const s=Math.sign(area(ring)),n=ring.length,way=i=>{const a=ring[i%n],b=ring[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l*s,(a[0]-b[0])/l*s]}
  return {ring:ring.map(([x,z],i)=>{const [a,b]=way(i+n-1),[c,e]=way(i),k=d/Math.max(.6,1+a*c+b*e);return [x+(a+c)*k,z+(b+e)*k]})}
}

export const forumModels={
  // The square itself: beaten earth and tufa slabs first, travertine from the time of Caesar on.
  // It runs on below the steps of the buildings around it.
  square(m,parts,h,y,{year}){for(const part of parts)lid(m,wider(part,6),y+.4,year<-174?S.earth:year<-46?S.old:S.travertine,year<-174?0:year<-46?1.7:2.6)},
  comitium(m,parts,h,y,{year}){
    const f=frame(parts[0].ring)
    lid(m,parts[0],y+.42,year<-80?S.old:S.white,1.8)
    box(m,f,-f.l/2,f.l/2,-f.w/2,-f.w/2+.5,y-1,y+.62,S.travertine)
    // Fountains stood before the senate house.
    if(year>330){const [x,z]=spot(f,5,2);drum(m,x,z,1.9,1.9,y,y+1,S.white,16);disc(m,x,z,1.7,y+.95,'water',16);drum(m,x,z,.22,.7,y+.6,y+1.9,S.white,10)}
  },
  // Black marble inside a white kerb, over a much older shrine.
  black(m,parts,h,y,{year}){
    const f=frame(parts[0].ring),dark=year>-80
    box(m,f,-f.l/2-.4,f.l/2+.4,-f.w/2-.4,f.w/2+.4,y-1,y+.62,S.white);lid(m,parts[0],y+.68,dark?S.black:S.tufa,1.2)
    if(!dark){box(m,f,-1.6,-.4,-1,1,y,y+1.1,S.tufa);const [x,z]=spot(f,1.2,0);drum(m,x,z,.3,.22,y,y+1.6,S.tufa,8)}
  },
  // A dry pool with twelve sides, a well-head and a relief beside it.
  curtius(m,parts,h,y){
    const f=frame(parts[0].ring),[x,z]=spot(f,1,0)
    box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-1,y+.55,S.travertine);drum(m,x,z,2.6,2.6,y,y+.8,S.white,12);disc(m,x,z,2.3,y+.72,S.dark,12);ringLid(m,x,z,2.6,2.2,y+.8,S.white,12)
    for(let i=0;i<8;i++){const t=i/8*Math.PI*2;box(thin(m),{x:x+3.4*Math.cos(t),z:z+3.4*Math.sin(t),ux:1,uz:0},-.13,.13,-.13,.13,y+.5,y+1.5,S.white)}
    box(m,f,-f.l/2+.5,-f.l/2+.9,-1.6,1.6,y,y+2,S.white)
  },
  // The platform of the speakers with the rams of captured ships.
  rostra(m,parts,h,y,{front:deg=115,year}){
    const f=towards(frame(parts[0].ring),deg),{l,w}=f,a=l/2,old=year<-44,ink=old?S.tufa:S.white,list=thin(m)
    box(m,f,-l/2,a,-w/2,w/2,y-skirt,y+h,ink,S.travertine,ASHLAR,2.4,.75,y);cornice(m,f,-l/2,a,-w/2,w/2,y+h-.4,.25,.4,ink);box(m,f,-l/2-.2,a+.25,-w/2-.25,w/2+.25,y-1,y+.5,ink)
    const n=Math.max(5,Math.round(w/1.25))
    for(let j=0;j<2;j++)for(let i=0;i<n-j;i++){
      const b=(i+.5+j/2)*w/n-w/2,q=y+h*(j?.62:.3),at=(d,s,u)=>put(f,a+d,b+s,q+u)
      limb(list,at(-.1,0,0),at(1.05,0,-.06),.2,.09,S.bronze,5);for(const u of [-.2,.02,.24])box(list,{...f,...at2(f,a+.62,b)},-.42,.42,-.2,.2,q+u-.05,q+u+.03,S.bronze)
    }
    // Marble panels, open in the middle where the speaker stood.
    const top=y+h,rail=(g,a0,a1,b)=>{box(m,g,a0,a1,b-.09,b+.09,top,top+1.05,S.white,S.white,LATTICE,1.1,1.05);for(let i=0;i<=Math.round((a1-a0)/2.2);i++){const p=a0+(a1-a0)*i/Math.round((a1-a0)/2.2);box(list,g,p-.14,p+.14,b-.14,b+.14,top,top+1.2,S.white)}}
    const g=side(f);rail(g,-w/2+.2,-1.4,-a+.25);rail(g,1.4,w/2-.2,-a+.25)
    if(l>8)for(const s of [-1,1])rail(f,-l/2+1,a-.3,s*(w/2-.25))
    // Stairs on the side of the Capitol.
    const steps=Math.round(h/.3);for(let i=1;i<steps;i++)box(m,f,-l/2-(1-i/steps)*h*1.1,-l/2,-w*.36,w*.36,y-1,y+h*i/steps,S.travertine)
    if(!old&&year<303)row(m,f,4,i=>[-a+2,(i-1.5)*w*.24],top,2.7,S.bronze,turned(f,1,0))
  },
  // Five columns for the four emperors and Jupiter, behind the rostra.
  five(m,parts,h,y,{front:deg=115}){
    const f=towards(frame(parts[0].ring),deg),turn=turned(f,1,0)
    for(let i=-2;i<=2;i++){
      const b=i*f.w*.235,tall=i?h*.9:h,[x,z]=spot(f,0,b),g={...f,x,z},foot=y+3.1+2.7,top=y+tall-3
      box(m,g,-1.15,1.15,-1.15,1.15,y,foot,S.white);cornice(m,g,-1.05,1.05,-1.05,1.05,foot-.3,.2,.3,S.white);reliefs(m,g,1.18,-.9,.9,y+3.6,foot-.5)
      post(m,g,0,0,i?.56:.64,foot,top,{ink:S.pink,plain:true,n:12});statue(thin(m),x,z,top,3,S.gilt,{turn})
    }
  },
  // Seven columns on high bases of brick between the square and the basilica.
  seven(m,parts,h,y,{front:deg=25}){
    const shafts=[S.grey,S.pink,S.phrygian,S.grey,S.pink,S.white,S.grey]
    parts.forEach((part,i)=>{
      const f=towards(frame(part.ring),deg),r=f.w/2*.8,foot=y+4.4,top=y+h-3
      box(m,f,-r-.35,r+.35,-r-.35,r+.35,y-1,y+.6,S.travertine);box(m,f,-r,r,-r,r,y,foot,S.white,S.white,ASHLAR,1.7,.9);cornice(m,f,-r,r,-r,r,foot-.4,.3,.4,S.white)
      post(m,f,0,0,.72,foot,top,{ink:shafts[i%7],plain:i%3!==2,n:12});statue(thin(m),f.x,f.z,top,3,S.gilt,{turn:turned(f,1,0)})
    })
  },
  phocas(m,parts,h,y){
    const f=frame(parts[0].ring),g={...f,ux:.906,uz:.423}
    for(let i=0;i<9;i++)box(m,g,-4.2+i*.27,4.2-i*.27,-4.2+i*.27,4.2-i*.27,i?y+i*.3:y-2,y+(i+1)*.3,S.travertine)
    const foot=y+5.2;box(m,g,-1.5,1.5,-1.5,1.5,y+2.6,foot,S.white);cornice(m,g,-1.5,1.5,-1.5,1.5,foot-.3,.25,.35,S.white)
    post(m,g,0,0,.695,foot,foot+13.6,{n:14});statue(thin(m),f.x,f.z,foot+13.6,y+h-foot-13.6,S.gilt,{turn:Math.atan2(.4,-.9)})
  },
  milestone:(m,parts,h,y)=>{const {x,z,w}=frame(parts[0].ring);drum(m,x,z,w*.62,w*.55,y-1,y+.7,S.white,18);disc(m,x,z,w*.55,y+.7,S.white,18);drum(m,x,z,w*.36,w*.34,y+.7,y+h,S.gilt,16);disc(m,x,z,w*.34,y+h,S.gilt,16)},
  umbilicus:(m,parts,h,y)=>{const {x,z}=frame(parts[0].ring);drum(m,x,z,2.3,2.3,y-1,y+1.4,S.white,18);ringLid(m,x,z,2.3,1.8,y+1.4,S.white,18);drum(m,x,z,1.95,1.85,y+1.4,y+3.1,S.white,18);ringLid(m,x,z,1.95,1.4,y+3.1,S.white,18);drum(m,x,z,1.5,1.5,y+3.1,y+h-.3,S.brick,18);disc(m,x,z,1.5,y+h-.3,S.white,18);drum(m,x,z,.4,.1,y+h-.3,y+h,S.gilt,8)},
  // A ruler on horseback, looking along the square.
  riding(m,parts,h,y,{front:deg=115}){const f=towards(frame(parts[0].ring),deg);rider(m,{...back(side(f)),x:f.x,z:f.z},y,h)},
  cloacina(m,parts,h,y){
    const {x,z,w}=frame(parts[0].ring),r=w/2;drum(m,x,z,r,r,y-1,y+.9,S.white,18);disc(m,x,z,r,y+.9,S.white,18)
    for(let i=0;i<12;i++){const t=i/12*Math.PI*2;box(thin(m),{x:x+r*.88*Math.cos(t),z:z+r*.88*Math.sin(t),ux:-Math.sin(t),uz:Math.cos(t)},-.09,.09,-.09,.09,y+.9,y+1.8,S.white)}
    drum(m,x,z,r*.95,r*.95,y+1.78,y+1.92,S.white,18);for(const s of [-1,1])statue(thin(m),x+s*.38,z,y+.9,h-.9,S.bronze)
  },
  // The spring where Castor and Pollux watered their horses.
  spring(m,parts,h,y){
    const f=frame(parts[0].ring),r=f.w/2,g=(a,b)=>spot(f,a,b),hole=[g(-2.6,-2.6),g(2.6,-2.6),g(2.6,2.6),g(-2.6,2.6)]
    box(m,f,-r,r,-r,-2.6,y-1,y+.7,S.white);box(m,f,-r,r,2.6,r,y-1,y+.7,S.white);box(m,f,-r,-2.6,-2.6,2.6,y-1,y+.7,S.white);box(m,f,2.6,r,-2.6,2.6,y-1,y+.7,S.white)
    pool(m,{ring:hole},y+.5);box(m,f,-1.5,1.5,-1,1,y-.5,y+1.5,S.white)
    for(const s of [-1,1]){horse(thin(m),{...f,...at2(f,s*.8,0)},y+1.5,h-1.9,S.white);const [x,z]=g(s*1.35,.5);statue(thin(m),x,z,y+1.5,h-1.5,S.white)}
    box(m,f,-1.2,1.2,-r,-r+1.3,y+.7,y+h,S.white);gable(m,{...side(f),...at2(f,0,-r+.65)},-.8,.8,-1.4,1.4,y+h,.8,'tile',S.white)
  },
  consentes(m,parts,h,y){
    // The columns stand on the inner line, small rooms behind them.
    const r=parts[0].ring,line=[r[0],r[1],r[2]],outer=[r[5],r[4],r[3]]
    for(let i=0;i<2;i++){
      const a=line[i],b=line[i+1],c=outer[i],d=outer[i+1],long=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/long,uz:(b[1]-a[1])/long},n=Math.round(long/2.6)
      const s=(c[0]-f.x)*-f.uz+(c[1]-f.z)*f.ux>0?1:-1,wide=4.6*s
      box(m,f,-long/2,long/2,Math.min(0,wide)-.4,Math.max(0,wide)+.4,y-skirt,y+1.2,S.travertine);box(m,f,-long/2,long/2,wide*.7-.3,wide*.7+.3,y+1.2,y+h-.9,S.brick,null,ARCADE,3.6,h-2.4,y+1.2)
      for(let k=0;k<=n;k++)post(m,f,-long/2+long*k/n,0,.3,y+1.2,y+h*.78,{ink:S.cipollino,plain:true,n:8})
      box(m,f,-long/2-.3,long/2+.3,-.4,.4,y+h*.78,y+h*.88,S.white,null,FRIEZE,.8,.5)
      const p=(e,t,q)=>put(f,e*long/2,t,q),q=[p(-1,-.5*s,y+h*.88),p(1,-.5*s,y+h*.88),p(1,wide,y+h),p(-1,wide,y+h)];m.quad(...(s>0?q.toReversed():q),'tile',TILES,long,4.6)
      row(m,f,3,k=>[(k-1)*long*.3,wide*.45],y+1.2,1.9,S.gilt,turned(f,0,-s))
    }
  },

  /* Temples */
  saturn(m,parts,h,y,{front:deg,year}){
    const f=towards(frame(parts[0].ring),deg)
    if(year<-42)return tuscan(m,f,y,h)
    const late=year>=360
    // After the fire the columns were put together from grey and red granite. The names of the senate and people stand on the beam.
    prostyle(m,f,y,{foot:h*.27,high:11,bear:2.3,rise:h-h*.27-13.3,r:.715,order:'ionic',plain:late,ink:late?S.grey:S.white,flank:2,stair:f.w*.34,run:4.6,crown:'statue',top:S.bronze,
      text:late?['SENATVS·POPVLVSQVE·ROMANVS','INCENDIO·CONSVMPTVM·RESTITVIT']:['L·PLANCVS·L·F·COS·IMP·ITER·DE·MANIB'],textInk:S.bronze})
  },
  vespasian(m,parts,h,y,{front:deg}){
    const f=towards(frame(parts[0].ring),deg)
    prostyle(m,f,y,{foot:4.2,high:15.2,bear:3.6,rise:h-23,r:.785,flank:2,run:3.6,tile:S.luna,text:['DIVO·VESPASIANO·AVGVSTO·S·P·Q·R'],textInk:S.gilt})
  },
  faustina(m,parts,h,y,{front:deg}){
    const f=towards(frame(parts[0].ring),deg)
    prostyle(m,f,y,{foot:5,high:16.5,bear:2.6,rise:h-24.1,r:.73,flank:3,run:7,plain:true,ink:S.cipollino,text:['DIVO·ANTONINO·ET','DIVAE·FAVSTINAE·EX·S·C'],textInk:S.gilt})
    const [x,z]=spot(f,f.l/2-3,0),g={...f,x,z};box(m,g,-1.3,1.3,-2,2,y,y+2.6,S.white);cornice(m,g,-1.3,1.3,-2,2,y+2.6,.2,.25,S.white)
  },
  caesar(m,parts,h,y,{front:deg}){
    // The second platform for speakers lies before the temple, with an altar in its niche.
    const f=towards(frame(parts[0].ring),deg),{l,w}=f,a=l/2,list=thin(m),t={...f,...at2(f,-3.4,0),l:l-6.8,w:w-5}
    box(m,f,-l/2,a,-w/2,w/2,y-skirt,y+3.5,S.white,S.travertine,ASHLAR,2.4,.85,y);cornice(m,f,-l/2,a,-w/2,w/2,y+3.1,.3,.4,S.white)
    const [nx,nz]=spot(f,a+.1,0);front(m,f,a+.06,-3.6,3.6,y,y+2.9,S.dark);drum(m,nx,nz,1.1,1,y,y+1.4,S.white,12);disc(m,nx,nz,1,y+1.4,S.white,12)
    for(const s of [-1,1])for(let i=0;i<4;i++){const b=s*(4.8+i*1.9),q=y+1.8,p=(d,u)=>put(f,a+d,b,q+u);limb(list,p(-.1,0),p(1.1,-.06),.22,.1,S.bronze,5);for(const u of [-.2,.04,.28])box(list,{...f,...at2(f,a+.62,b)},-.42,.42,-.22,.22,q+u-.05,q+u+.03,S.bronze)}
    for(const s of [-1,1])box(m,side(f),s>0?1.5:-w/2+.2,s>0?w/2-.2:-1.5,-a+.1,-a+.3,y+3.5,y+4.5,S.white,S.white,LATTICE,1.1,1)
    prostyle(m,t,y+3.4,{foot:2.4,high:10.4,bear:2.1,rise:h-18.3,r:.59,flank:1,run:2.2,text:['DIVO·IVLIO'],crown:'statue'})
    // The star of the comet.
    const c=put(t,t.l/2-1.7,0,y+3.4+14.9+(h-18.3)*.42);for(let i=0;i<8;i++){const q=i/8*Math.PI*2,p=(r,u)=>[c[0]-r*Math.cos(q+u)*f.uz,c[1]+r*Math.sin(q+u),c[2]+r*Math.cos(q+u)*f.ux];list.tri(p(.25,.5),p(1,0),p(.25,-.5),S.gilt)}
  },
  castor(m,parts,h,y,{front:deg,year}){
    const f=towards(frame(parts[0].ring),deg),{l,w}=f
    if(year<6)return tuscan(m,{...f,l:l*.82,w:w*.9},y,h,year<-117?4:6)
    // Eight by eleven columns on a high base, with a platform for speakers before it.
    const foot=6.6,run=3.2,a1=l/2-7,a0=-l/2,floor=y+foot,eave=floor+12.5,r=.725,e=1.5,gap=(w-2*e)/7,along=(a1-a0-2*e)/10
    box(m,f,a1,l/2,-w/2+2,w/2-2,y-skirt,y+3.66,S.white,S.travertine,ASHLAR,2.4,.85,y);cornice(m,f,a1,l/2,-w/2+2,w/2-2,y+3.3,.25,.36,S.white)
    for(const s of [-1,1])for(let i=1;i<9;i++)box(m,f,a1,l/2-.8-i*.55,s>0?w/2-2:-w/2-1,s>0?w/2+1:-w/2+2,y-1,y+3.66*i/9,S.white)
    podium(m,f,a0,a1,w,y,foot,{run,stair:w*.72,steps:9})
    for(let i=0;i<8;i++)for(let j=0;j<11;j++)if(i===0||i===7||j===0||j===10||j===9&&i>0&&i<7)post(m,f,a1-e-along*j,-w/2+e+gap*i,r,floor,eave,{n:12})
    cella(m,f,a0+e+along*1.4,a1-e-along*2.6,w/2-e-gap*1.35,floor,eave);m.quad(put(f,a0+1,-w/2+1,eave),put(f,a1-1,-w/2+1,eave),put(f,a1-1,w/2-1,eave),put(f,a0+1,w/2-1,eave),S.luna)
    const up=beam(m,f,a0+.7,a1-.7,-w/2+.7,w/2-.7,eave,3.75)
    roof(m,f,a0,a1,-w/2,w/2,up,y+h-up,{tile:S.luna})
    for(const s of [-1,1]){const [x,z]=spot(f,l/2-1.4,s*w*.33),g={...back(side(f)),x,z};box(m,g,-.8,.8,-1.5,1.5,y+3.6,y+5,S.white);horse(thin(m),g,y+5,2.6,S.white,1)}
  },
  concord(m,parts,h,y,{front:deg,year}){
    const f=towards(frame(parts[0].ring),deg)
    if(year<10)return tuscan(m,{...f,l:34,w:24},y,h,6)
    // The hall lies across, wider than its porch.
    const q=towards(frame(parts[1].ring),deg),{l,w}=f,foot=4.4,floor=y+foot,eave=floor+13.4,ow=q.w,out=q.l,run=4.2,a=l/2,a1=a+out-run,r=.76,e=1.3,gap=(ow-2*e)/5
    box(m,f,-a,a,-w/2,w/2,y-skirt,floor,S.white,S.travertine,ASHLAR,2.4,.85,y);cornice(m,f,-a,a,-w/2,w/2,floor-.5,.3,.5,S.white)
    podium(m,f,a-1,a1,ow,y,foot,{run,stair:ow*.8})
    cella(m,f,-a+1,a-.6,w/2-1,floor,eave)
    for(const s of [-1,1]){const b=s*(ow/2+(w-ow)/4),t=1.1,c=[floor+3.4,floor+9];front(m,f,a-.5,b-t-.4,b+t+.4,c[0]-.4,c[1]+.5,S.white);front(m,f,a-.42,b-t,b+t,...c,S.dark,LATTICE,1,1)}
    for(let i=0;i<6;i++)for(const j of i===0||i===5?[0,1]:[0])post(m,f,a1-e-gap*j,-ow/2+e+gap*i,r,floor,eave,{n:12})
    m.quad(put(f,a-1,-ow/2+1,eave),put(f,a1-1,-ow/2+1,eave),put(f,a1-1,ow/2-1,eave),put(f,a-1,ow/2-1,eave),S.luna)
    const up=beam(m,f,-a+.6,a-.2,-w/2+.6,w/2-.6,eave,2.9);beam(m,f,a-.3,a1-.6,-ow/2+.6,ow/2-.6,eave,2.9)
    const rise=y+h-up;roof(m,side(f),-w/2,w/2,-a,a+.4,up,rise*.82,{tile:S.luna,crown:'none',figures:false});roof(m,f,0,a1,-ow/2,ow/2,up,rise*.8,{tile:S.luna,crown:'statue'})
  },
  vesta(m,parts,h,y,{year}){
    const {x,z,w}=frame(parts[0].ring),r=w/2,f={x,z,ux:.914,uz:.407}
    if(year<-240){
      // The first shrine: walls of wattle under a roof of straw.
      drum(m,x,z,r*.62,r*.6,y-1,y+h*.4,S.earth,18);for(let i=0;i<10;i++){const t=i/10*Math.PI*2;drum(thin(m),x+r*.78*Math.cos(t),z+r*.78*Math.sin(t),.14,.12,y,y+h*.4,S.wood,5)}
      drum(m,x,z,r*.95,.5,y+h*.36,y+h*.96,S.thatch,20);drum(m,x,z,.6,.6,y+h*.93,y+h,S.wood,8);return
    }
    const foot=2.7,floor=y+foot,eave=floor+h*.52,late=year>=64,ink=late?S.white:S.stucco,cap=late?S.gilt:S.stucco
    drum(m,x,z,r,r,y-skirt,y+.6,ink,40);drum(m,x,z,r*.94,r*.94,y,floor-.4,ink,40,ASHLAR,26,3);drum(m,x,z,r,r,floor-.4,floor,ink,40);disc(m,x,z,r,floor,S.white,40)
    for(let i=1;i<9;i++)box(m,f,r*.8,r+(1-i/9)*2.9,-1.9,1.9,y-1,y+foot*i/9,ink)
    drum(m,x,z,r*.58,r*.58,floor,eave,ink,30,ASHLAR,18,7);front(m,f,r*.6,-1,1,floor,floor+4.2,S.door,ASHLAR,2,4)
    const n=late?20:14
    for(let i=0;i<n;i++){const t=(i+.5)/n*Math.PI*2,g={x,z,ux:Math.cos(t),uz:Math.sin(t)};post(m,g,r*.86,0,.33,floor,eave,{ink,cap,order:late?'corinthian':'tuscan',plain:!late,n:9})
      // Grilles between the columns, but for the entrance.
      const u=(i+1)/n*Math.PI*2,c={x,z,ux:Math.cos(u),uz:Math.sin(u)};if(late&&c.ux*f.ux+c.uz*f.uz<.95)box(thin(m),{...side(c),...at2(c,r*.86,0)},-.85,.85,-.05,.05,floor,floor+1.9,S.bronze,S.bronze,LATTICE,.6,1.9)}
    drum(m,x,z,r*.95,r*.95,eave,eave+.9,ink,40,FRIEZE,44,1);drum(m,x,z,r*1.02,r*1.04,eave+.9,eave+1.25,ink,40)
    drum(m,x,z,r*1.04,r*.17,eave+1.25,y+h*.93,late?S.bronze:'tile',40,TILES,46,7);drum(m,x,z,r*.17,r*.2,y+h*.9,y+h*.97,S.bronze,12);drum(m,x,z,r*.24,.05,y+h*.97,y+h,S.bronze,12)
  },

  /* Halls */
  iulia(m,parts,h,y,{front:deg}){
    // Two storeys of open arches around three aisles: 18 pillars on the long sides, 8 on the short ones.
    const f=back(side(towards(frame(parts[0].ring),deg))),{l,w}=f,floor=y+1.1,mid=floor+h*.32,top=mid+h*.29,n=17,k=7,list=thin(m)
    box(m,f,-l/2-.6,l/2+.6,-w/2-.6,w/2+.6,y-skirt,floor,S.white,S.white);lid(m,{ring:[[-41,-8],[41,-8],[41,8],[-41,8]].map(([a,b])=>spot(f,a,b))},floor+.06,S.phrygian,2)
    for(let i=1;i<4;i++)box(m,f,-l/2-.6,l/2+.6,w/2+.6,w/2+.6+(4-i)*.5,y-2,y+1.1*i/4,S.white)
    const el=l-1.6,ew=w-1.6
    gallery(m,f,el,ew,floor,mid-1.3,n,k,{r:.5});beam(m,f,-el/2-.3,el/2+.3,-ew/2-.3,ew/2+.3,mid-1.3,1.3);box(m,f,-el/2+1,el/2-1,-ew/2+1,ew/2-1,mid-.8,mid-.1,S.stucco,S.travertine)
    gallery(m,f,el-.4,ew-.4,mid,top-1.2,n,k,{r:.42,order:'ionic',open:.6});beam(m,f,-el/2,el/2,-ew/2,ew/2,top-1.2,1.2)
    // Pillars of the inner rows, brick below marble.
    for(const [a,b,c,d] of [[el/2-7.6,ew/2-7.6,14,4]])for(const [y0,y1] of [[floor,mid-.8],[mid-.1,top-1.2]]){
      for(let i=0;i<=c;i++)for(const s of [-1,1]){const p=-a+2*a*i/c;box(m,f,p-.75,p+.75,s*b-.75,s*b+.75,y0,y1,S.luna,null)}
      for(let i=1;i<d;i++)for(const s of [-1,1]){const p=-b+2*b*i/d;box(m,f,s*a-.75,s*a+.75,p-.75,p+.75,y0,y1,S.luna,null)}
    }
    box(m,f,-41,41,-8.4,8.4,mid,top+h*.05,S.stucco,null,ARCADE,5.8,top-mid,mid)
    aisles(m,f,el+.8,ew+.8,41.5,9.4,top+.02,top+h*.09);nave(m,f,41.5,9.4,top+h*.04,y+h*.86,h*.14-.1,'tile')
    // Statues on the steps, looking onto the square.
    row(m,f,9,i=>[(i-4)*el/n*2,w/2+.1],floor,2.5,[S.bronze,S.white,S.gilt],turned(f,0,1));row(m,f,16,i=>[(i-7.5)*el/n,ew/2-.3],top,2,S.white,turned(f,0,1))
  },
  aemilia(m,parts,h,y,{front:deg,year}){
    // A porch of two storeys towards the square, a row of shops behind it, and the hall with its windows high above both.
    const f=back(side(towards(frame(parts[0].ring),deg))),{l,w}=f,floor=y+1.2,open=8,shops=11,p0=w/2-open,s0=p0-shops,low=floor+h*.3,top=low+h*.25,n=16,rich=year>=-14
    box(m,f,-l/2-.4,l/2+.4,-w/2-.4,w/2+.4,y-skirt,floor,S.white,S.travertine);for(let i=1;i<4;i++)box(m,f,-l/2-.4,l/2+.4,w/2+.4,w/2+.4+(4-i)*.5,y-2,y+1.2*i/4,S.travertine)
    const g={...f,...at2(f,0,w/2-open/2-.4)},ink=rich?S.white:S.stucco
    gallery(m,g,l-.8,open-.8,floor,low-1.2,n,1,{r:.48,ink,sides:[1,0,1,1],deep:1.1});beam(m,g,-l/2+.1,l/2-.1,-open/2+.1,open/2-.1,low-1.2,1.2,ink)
    gallery(m,g,l-1.2,open-1.2,low,top-1.1,n,1,{r:.4,order:'ionic',ink,sides:[1,0,1,1],deep:1.1});beam(m,g,-l/2+.3,l/2-.3,-open/2+.3,open/2-.3,top-1.1,1.1,ink);box(m,g,-l/2+.8,l/2-.8,-open/2,open/2-1,low-.6,low,S.stucco,S.travertine)
    box(m,f,-l/2+.5,l/2-.5,s0,p0,floor,top,S.tufa,null);lid(m,{ring:[[-l/2+.4,s0],[l/2-.4,s0],[l/2-.4,w/2-.4],[-l/2+.4,w/2-.4]].map(([a,b])=>spot(f,a,b))},top+.1,S.travertine,2.2)
    // Doors of the shops under the porch.
    const q=back(side(f));for(let i=0;i<n;i++){const b=(i+.5)*(l-1)/n-l/2+.5;front(m,q,p0+.05,b-1.7,b+1.7,floor,floor+5,S.dark);front(m,q,p0+.06,b-1.7,b+1.7,floor+3.7,floor+3.9,S.wood)}
    const hall={...f,...at2(f,0,(s0-w/2)/2)},hw=(s0+w/2)/2
    box(m,hall,-l/2+.5,l/2-.5,-hw,hw,y-skirt,top-1,S.tufa,null,LATTICE,6.2,(top-1-floor)/2,floor);cornice(m,hall,-l/2+.5,l/2-.5,-hw,hw,top-1.6,.4,.6,S.white)
    aisles(m,hall,l-.6,hw*2+.4,l/2-7,hw*.5,top-1,top+h*.08);nave(m,hall,l/2-7,hw*.5,top+h*.02,y+h*.85,h*.15-.1,rich?S.bronze:'tile')
    if(!rich)for(let i=0;i<n;i++){const a=(i+.5)*(l-1)/n-l/2+.5,[x,z]=spot(g,a,open/2-.1);drum(thin(m),x,z,.75,.75,low-1.05,low-.95,S.gilt,12);front(thin(m),{...q,...at2(f,a,0)},w/2-.2,-.6,.6,low-1.1,low-.1,S.gilt)}
    else row(m,g,n+1,i=>[(i-n/2)*(l-1.4)/n,open/2-.9],top+.1,2.4,[S.phrygian,S.yellow],turned(f,0,1))
    row(m,f,6,i=>[(i-2.5)*l/n*3,w/2+.1],floor,2.4,[S.bronze,S.white],turned(f,0,1))
  },
  regia(m,parts,h,y,{year}){
    // A narrow house beside a court with walls and two laurels.
    const f=frame(parts[0].ring),{l,w}=f,ink=year<-36?S.stucco:S.white
    box(m,f,-l/2,l/2,w/2-8,w/2,y-skirt,y+h*.7,ink,null,ASHLAR,2,.9);cornice(m,f,-l/2,l/2,w/2-8,w/2,y+h*.7,.4,.5,ink);pediment(m,f,-l/2-.5,l/2+.5,w/2-8.5,w/2+.5,y+h*.7+.5,h*.3-.5,'tile',ink,S.painted,.4)
    for(const [a0,a1,b0,b1] of [[-l/2,l/2,-w/2,-w/2+.6],[-l/2,-l/2+.6,-w/2,w/2-8],[l/2-.6,l/2,-w/2,w/2-8]])box(m,f,a0,a1,b0,b1,y-skirt,y+3.6,ink,S.travertine)
    for(const s of [-1,1])for(let i=0;i<5;i++)post(m,f,(i-2)*l*.19,s>0?w/2-10.4:-w/2+2.6,.24,y,y+3,{ink:S.stucco,cap:S.stucco,order:'tuscan',plain:true,n:7})
    for(const b of [w/2-10.4,-w/2+2.6])box(m,f,-l*.42,l*.42,b-.3,b+.3,y+3,y+3.4,S.wood)
    const [x,z]=spot(f,l*.1,-w*.14);drum(m,x,z,1.27,1.27,y,y+.5,S.tufa,14);disc(m,x,z,1.27,y+.5,S.tufa,14)
  },

  /* Arches */
  severus(m,parts,h,y){
    const f=frame(parts[0].ring),{l,w}=f,deep=w/2-.8,foot=4.1,capital=foot+8.78,mid=capital+2.1,attic=h-5.6,k=l/25
    pierced(m,f,-l/2,l/2,-deep,deep,y-1,y+mid-1.6,[[0,3.5*k,y+12],[-8*k,1.5*k,y+7.8],[8*k,1.5*k,y+7.8]],S.white);beam(m,f,-l/2,l/2,-deep,deep,y+mid-1.6,1.6);box(m,f,-l/2,l/2,-deep,deep,y+mid,y+attic,S.white)
    box(m,f,-l/2+.5,l/2-.5,-deep+.2,deep-.2,y+attic,y+h-.7,S.white,null,ASHLAR,2.4,1.1);cornice(m,f,-l/2+.5,l/2-.5,-deep+.2,deep-.2,y+h-.7,.45,.7,S.white)
    const text=['IMP·CAES·LVCIO·SEPTIMIO·M·FIL·SEVERO·PIO·PERTINACI·AVG·PATRI·PATRIAE·PARTHICO·ARABICO·ET','PARTHICO·ADIABENICO·PONTIFIC·MAXIMO·TRIBVNIC·POTEST·XI·IMP·XI·COS·III·PROCOS·ET','IMP·CAES·M·AVRELIO·L·FIL·ANTONINO·AVG·PIO·FELICI·TRIBVNIC·POTEST·VI·COS·PROCOS·P·P','OPTIMIS·FORTISSIMISQVE·PRINCIPIBVS','OB·REM·PVBLICAM·RESTITVTAM·IMPERIVMQVE·POPVLI·ROMANI·PROPAGATVM','INSIGNIBVS·VIRTVTIBVS·EORVM·DOMI·FORISQVE·S·P·Q·R']
    for(const g of [f,back(f)]){
      const face=back(side(g)),r=(b0,b1,y0,y1,d)=>reliefs(m,face,deep+d,b0,b1,y+y0,y+y1)
      for(const a of [-11.6,-4.9,4.9,11.6]){
        const s=a*k;box(m,g,s-1.1,s+1.1,deep,deep+1.7,y-1,y+foot,S.white);cornice(m,g,s-1.05,s+1.05,deep,deep+1.6,y+foot-.35,.15,.35,S.white);reliefs(m,face,deep+1.73,-s-.85,-s+.85,y+.7,y+foot-.6)
        post(m,g,s,deep+.95,.45,y+foot,y+capital,{n:12});box(m,g,s-.75,s+.75,deep,deep+1.5,y+capital,y+mid+.45,S.white);box(m,g,s-.6,s+.6,deep-.1,deep+.35,y+foot,y+capital,S.white,null)
        const [x,z]=spot(g,s,deep+.8);statue(thin(m),x,z,y+mid+.45,2.5,S.white,{turn:turned(g,0,1)})
      }
      // The four large pictures of the wars in the East, bands of triumph below them, Victories beside the great arch.
      for(const s of [-1,1]){const c=s*8.2*k,t=2.25*k;for(let i=0;i<3;i++)r(c-t,c+t,9.7+i*1.3,11+i*1.3,.04);r(c-t,c+t,8.5,9.4,.05);r(s*2.6*k-1,s*2.6*k+1,9.4,12.4,.03)}
      letters(m,face,deep-.1,-l/2+1.4,l/2-1.4,y+attic+.35,y+h-.95,text)
    }
    chariot(m,f,y+h,h*.15);for(const s of [-1,1]){const [x,z]=spot(f,s*l*.4,0);horse(thin(m),{...f,x,z},y+h,h*.13,S.bronze,1)}
  }
}
