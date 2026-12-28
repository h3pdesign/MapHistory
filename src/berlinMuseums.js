import {LATTICE,box,column,drum,extrude,horse,put,rider,statue} from './cityModel.js'
import {arc,at2,face,flat,mould,move,range} from './stonework.js'
import {CORNICE,PLINTH,STRING,around,block,bulge,compass,cover,east,figure,fronts,gabled,gapped,look,north,porch,post,rails,rib,root,scaled,seen,south,spun,stairs,storey,tamer,trophy,vault} from './berlinFronts.js'

// The museums on the island and the armoury. Outlines and heights follow the survey, the fronts photographs.
const RED=[.60,.29,.21],SHADE=[.17,.15,.14],GRANITE=[.45,.41,.38],GLASS=[.56,.64,.66]
const line=(m,f,p,y,rows,ink,k=1,o=k)=>mould(m,f,p,y,scaled(rows,k,o),ink)

// Schinkel's museum of 1830: eighteen Ionic columns, and the round hall hidden in a block with the tamers of horses.
export function altes(m,f,y,ink,year){
  const wall=year<1850?ink:[.76,.69,.56],A=43.3,back=-26.7,hall=18.6,front=26.6,top=18.4
  fronts(m,f,[[A,hall],[A,back],[-A,back],[-A,hall]],y,wall,[{y0:0,y1:3.2,rough:true,mould:STRING,ink2:ink},{y0:3.2,y1:10.6,w:1.05,foot:4.8,head:9.4,arch:false,mould:STRING,high:.7},{y0:10.6,y1:top,w:1.05,foot:12,head:16.4}],{bay:7.6})
  // The hall: red walls with fields, and the open stairs behind four more columns.
  const g=south(f,hall),paint=year>=1848?RED:'plaster';for(const s of [-1,1]){const l=A-9.4,k=move(g,s*(9.4+l/2),0);face(m,flat(k,0),[[-l/2,y+3.2],[l/2,y+3.2],[l/2,y+top-3],[-l/2,y+top-3]],[],paint)
    for(let i=0;i<5;i++){const a=-l/2+l*(i+.5)/5;box(m.posts||m,k,a-2.7,a+2.7,0,.1,y+4.4,y+7.2,[.70,.44,.33]);box(m.posts||m,k,a-2.7,a+2.7,0,.1,y+8,y+13.6,[.52,.24,.18])}
    box(m,f,s*(A-.95)-.95,s*(A-.95)+.95,hall,front,y-1,y+top-3,ink)}
  box(m,g,-9.4,9.4,-7,-6.6,y+3.2,y+top-3,'plaster');for(const s of [-1,1]){box(m,g,s*9.4-.2,s*9.4+.2,-7,0,y+3.2,y+top-3,'plaster');stairs(m,move(g,s*5.6,-6.6),5,y+3.2,6,5,8,ink)}box(m,g,-9.4,9.4,-7,0,y+9.2,y+9.8,ink);for(const a of [-6,-2,2,6])post(m,g,a,-.9,.68,y+3.2,y+top-3,ink,12)
  box(m,f,-A,A,hall-7,front,y-1,y+3.2,ink);root(m,south(f,front),A*2,y,ink);for(let i=0;i<18;i++){const a=-38.7+i*77.4/17;column(m,...at2(f,a,front-1.2),.74,y+3.2,y+top-3,ink,16);figure(m,south(f,front-.6),a,0,y+top+2.5,1.7,ink)}
  box(m,f,-A,A,hall,front,y+top-3,y+top,ink);line(m,f,block(-A,A,back,front),y+top-.6,CORNICE,ink,1.25,1.1);cover(m,f,block(-A,A,back,front),y+top+1.9)
  for(const s of [-1,1])for(const b of [front-1.6,back+1.6])tamer(m,south(f,b),s*(A-1.6),0,y+top+1.9,2.3,ink)
  const c=block(-16.6,16.6,-9,9);around(f,c,(w,l)=>storey(m,w,l,y+top+1.5,y+27.4,ink));line(m,f,c,y+26.4,CORNICE,ink,.8);cover(m,f,c,y+28)
  for(const s of [-1,1]){tamer(m,south(f,7),s*14.4,0,y+28,3.8);tamer(m,north(f,-7),s*14.4,0,y+28,3.4)}
  // The round hall is lit from above.
  drum(m,f.x,f.z,4.2,2.6,y+28,y+29.3,'glass',18)
  const e=south(f,front);stairs(m,e,29,y,3.2,9.6,10,GRANITE);for(const s of [-1,1]){box(m,e,s*16.4-1.9,s*16.4+1.9,0,9.8,y-1,y+3.2,ink);if(year>=(s<0?1843:1861)){box(m,e,s*16.4-1,s*16.4+1,5.2,9.2,y+3.2,y+4.6,ink);horse(m,move(e,s*16.4,7.2),y+4.6,3.4,'bronze',1.4);statue(m,...at2(e,s*16.4,6.8),y+6.4,2.3,'bronze',{turn:seen(e)})}}
}
const xz=({x,z})=>({x,z})

// Stüler's museum of 1855, joined to the old one by an arch: three storeys, a high middle with two gables, domes over the south front.
export function neues(m,f,y,ink){
  const A=52,B=20,H=24.6,rows=[{y0:0,y1:7.6,w:.95,foot:2,head:6,arch:false,mould:STRING,rough:true},{y0:7.6,y1:16.4,w:1,foot:9.2,head:14.2,hoods:'flat',mould:STRING},{y0:16.4,y1:H,w:.9,foot:17.8,head:21.8,mould:CORNICE}]
  for(const p of gapped(-A,A,-B,B,9.2,[0,2]))fronts(m,f,p,y,ink,rows,{bay:4.3})
  cover(m,f,block(-A,A,-B,B),y+H+1);for(const s of [-1,1])for(const q of [-1,1]){const w=block(...[q<0?-A-.5:A-11.5,q<0?-A+11.5:A+.5],...[s<0?-B-.5:B-11.5,s<0?-B+11.5:B+.5]);around(f,w,(g,l)=>{storey(m,g,l,y+H,y+H+3,ink)});line(m,f,w,y+H+2.2,CORNICE,ink,.8);cover(m,f,w,y+H+3.8);if(q>0){const c=move(f,A-5.5,s*(B-5.5));drum(m,c.x,c.z,4.8,4.8,y+H+3.6,y+H+4.8,ink,20);vault(m,c.x,c.z,y+H+4.8,bulge(4.8,2.6,5),'copper',20)}}
  for(const g of [south(f,B+1.4),north(f,-B-1.4)]){root(m,g,18.4,y,ink);storey(m,g,18.4,y,y+7.6,ink,{at:[-5.4,0,5.4],w:1.4,foot:y+.4,head:y+5.8,arch:true,key:true,deep:.9,sill:false,pane:SHADE});storey(m,g,18.4,y+7.6,y+27,ink,{at:range(5,i=>(i-2)*3.3),w:1.05,foot:y+9.6,head:y+20.6,arch:true});for(let i=0;i<6;i++)box(m,g,(i-2.5)*3.3-.35,(i-2.5)*3.3+.35,0,.5,y+8.6,y+22,ink);line(m,g,[[-9.2,0],[9.2,0]],y+7.4,STRING,ink);line(m,g,[[-9.2,-3],[-9.2,0],[9.2,0],[9.2,-3]],y+25.4,CORNICE,ink)
    for(const s of [-1,1]){const w=look({...g,ux:g.ux*s,uz:g.uz*s},9.2);storey(m,{...w,...xz(move(g,s*9.2,-6))},12,y,y+27,ink)}gabled(m,g,18.4,y+27.4,4.4,0,B+1.4,ink,{roof:'lead'});figure(m,g,0,-.6,y+32.4,2.4,ink)}
}

// Stüler and Strack's temple of 1876 on its high base, the king on horseback on the stairs.
export function temple(m,f0,y,ink,year){
  const f=move(f0,0,.75),B=11.4,a0=-36.7,a1=21,s=16.2,top=22,nave=[[-36.7,12.6],[a1,12.6],[a1,-12.6],[-36.7,-12.6]]
  // Base with round end, a rough front and rows of windows.
  const apse=r=>arc(a0,0,r,-90,-270,10).map(([a,b])=>[a,b]),ring=[[27,s],[27,-s],...apse(s-1.6).slice(0),[a0,s]],low=[[a0,s],...ring.slice(0,2),[a0,-s]]
  const base=[{y0:0,y1:2,mould:PLINTH,rough:true},{y0:2,y1:B-1,w:.95,foot:4,head:8.4,arch:false,rough:true},{y0:B-1,y1:B,mould:STRING,high:1.1}]
  fronts(m,f,low,y,ink,base,{bay:4.6});fronts(m,f,apse(s-1.6),y,ink,base,{bay:4.6,least:3});cover(m,f,[...ring,ring[0]],y+B+.4,ink)
  // The hall between its half columns, windows in the upper part.
  const rows=[{y0:B,y1:B+1.2,mould:STRING,high:.6},{y0:B+1.2,y1:top,w:.8,foot:B+5.6,head:top-1.4,frame:.2},{y0:top,y1:24.6,mould:CORNICE,sink:1.7}],r=11.4
  for(const p of [[[-36.7,12.6],[a1,12.6]],[[a1,-12.6],[-36.7,-12.6]]]){fronts(m,f,p,y,ink,rows,{bay:4.5,foot:false});around(f,p,(g,l)=>{for(let i=0;i<=13;i++)post(m,g,-l/2+.7+i*(l-1.4)/13,.25,.56,y+B+1.2,y+top,ink,10)})}
  fronts(m,f,apse(r),y,ink,rows,{bay:3.4,least:3,foot:false});vault(m,...at2(f,a0,0),y+25.2,bulge(r+.4,2.6,4),'copper',24)
  const front=east(f,a1);storey(m,front,25.2,y+B,y+top,RED,{at:[-7.6,0,7.6],w:1.5,foot:y+B+.3,head:y+B+7,pane:SHADE,sill:false,hoods:['','gable',''],deep:.6})
  porch(m,front,26.4,y+B+.4,y+top,8,ink,{r:.74,deep:6,beam:2.6,rise:0,back:0});for(let i=1;i<7;i++)if(i<3||i>4)post(m,front,(i-3.5)*3.5,1.4,.6,y+B+.4,y+top,ink,10)
  gabled(m,front,26.4,y+24.6,5,6,a1-a0,ink,{roof:'copper'});const g=east(f,27);trophy(m,g,0,-.6,y+30.2,3,ink);for(const q of [-1,1])horse(m,move(g,q*12.6,-.8),y+25.4,1.8,ink,.6)
  // Two flights of stairs climb along the front and meet under the horseman.
  const h=B-2.6;storey(m,east(f,38.6),13,y,y+h,ink,{at:[0],w:1.9,foot:y+.1,head:y+6,arch:true,deep:2,pane:SHADE,rough:true,sill:false});box(m,f,27,36.6,-6.5,6.5,y-1,y+h,ink);line(m,f,[[27,6.5],[38.6,6.5],[38.6,-6.5],[27,-6.5]],y+h-.5,STRING,ink)
  for(const q of [-1,1]){const n=16;for(let i=0;i<n;i++){const b=q*(6.5+(i+.5)*.8);box(m,f,31.6,38,b-.4,b+.4,y-1,y+h*(1-(i+1)/(n+1)),ink)}for(const a of [31.2,38.2]){const p=(b,v)=>put(f,a,q*b,y+v);for(const o of [-.2,.2]){const k=(b,v)=>put(f,a+o,q*b,y+v);m.quad(...(o*q>0?[k(6.5,h+1),k(19.5,1.4),k(19.5,-1),k(6.5,-1)]:[k(6.5,-1),k(19.5,-1),k(19.5,1.4),k(6.5,h+1)]),ink)}m.quad(put(f,a-.3,q*6.5,y+h+1),put(f,a+.3,q*6.5,y+h+1),put(f,a+.3,q*19.5,y+1.4),put(f,a-.3,q*19.5,y+1.4),ink)}box(m,f,30.8,38.6,q*20-.6,q*20+.6,y-1,y+2,ink);trophy(m,g,q*20,8,y+2,2.4,ink)}
  if(year>=1886){rider(m,move(g,0,8.4),y+h+2.6,8.6,y+h);for(const q of [-1,1])figure(m,g,q*2.5,8.8,y+h,1.9,'bronze')}
}

// Ihne's museum at the tip of the island, 1904: a round front with great half columns under a dark dome.
export function bode(m,f,y,ink){
  const c=[-42.5,18.5],R=23.4,nose=arc(...c,R,230,102,8),rest=[[-43,41.8],[42,41.8],[45.6,-10],[43.8,-64],[35,-69],[-46.5,-9]],roof=[.35,.37,.33]
  const rows=arch=>[{y0:0,y1:1.8,mould:PLINTH,rough:true,out:.6},{y0:1.8,y1:10.4,w:arch?1.75:.95,foot:arch?2:3.4,head:arch?8.6:8.2,arch:true,key:true,rough:true,...(arch?{pane:SHADE,deep:1.6,sill:false}:{})},{y0:10.4,y1:18.4,w:arch?1.1:.95,foot:12.2,head:16.2,hoods:'flat'},{y0:18.4,y1:21.6,mould:CORNICE,high:1.45,sink:.2}]
  fronts(m,f,rest,y,ink,rows(false),{bay:5.4,least:3,order:[2,18.4,.5,.35]});fronts(m,f,nose,y,ink,rows(true),{bay:6.6,least:3});line(m,f,nose,y+10.2,STRING,ink)
  // The beam over the half columns.
  const beam=arc(...c,R+1.35,230,102,24);fronts(m,f,beam,y,ink,[{y0:18.4,y1:21.4,mould:CORNICE,high:1,sink:.2}],{foot:false});line(m,f,beam,y+18.6,STRING,ink,.6);extrude(m,{ring:[...beam,...arc(...c,R-.5,102,230,24)].map(([a,b])=>at2(f,a,b)),holes:[]},y+18.4,y+23.2,ink,'lead')
  for(const [a,b] of nose){const t=Math.atan2(b-c[1],a-c[0]),g={...move(f,a,b),ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)};box(m,g,-.3,1.5,-1,1,y-1,y+2.4,ink);column(m,...at2(g,.45,0),.86,y+2.4,y+18.4,ink,14);figure(m,look(g,0),0,.8,y+24.4,3.1,ink)}
  rails(m,f,arc(...c,R+1.3,230,102,8),y+23.2,ink,{gap:3.4,high:1.3});rails(m,f,rest,y+23.2,ink,{gap:5.4,high:1.1});const ring=[...rest,...nose];extrude(m,{ring:ring.map(([a,b])=>at2(f,a,b)),holes:[[[-6,-8],[8,-19],[8,12],[-6,12]],[[16,8],[30,8],[30,32],[16,32]],[[-6,20],[8,20],[8,32],[-6,32]]].map(p=>p.map(([a,b])=>at2(f,a,b)))},y+22.6,y+23.2,ink,'lead')
  for(const [a0,a1,b0,b1] of [[-6,8,-8,12],[16,30,8,32],[-6,8,20,32]])around(f,[...block(a0,a1,b0,b1)].reverse(),(g,l)=>m.quad(put(g,-l/2,0,y),put(g,l/2,0,y),put(g,l/2,0,y+22.8),put(g,-l/2,0,y+22.8),ink,LATTICE,Math.max(1,Math.round(l/5)),2))
  // Gables beside the round front.
  for(const [g,l] of [[south(f,42.4,-34),13]]){storey(m,g,l,y+18,y+23.4,ink);gabled(m,g,l,y+23.4,4,.2,9,ink,{roof:'copper'});trophy(m,g,-l/2-1,-.6,y+23.6,3.6,ink);trophy(m,g,l/2+1,-.6,y+23.6,3.6,ink)}
  // The front dome with eight dormers, and a ring with vases on top.
  const d=move(f,...c),{x,z}=d;spun(m,x,z,y,[[16.9,22.6],[16.9,24],[16.2,24.2],[16.2,27.2],[16.9,27.6],[16.9,28.2],[15.4,28.4]],ink,40);const rows1=bulge(15.4,16.4,10,3.6);vault(m,x,z,y+28.4,rows1,roof,40);compass(d,20,g=>rib(m,g,y+28.4,rows1,.2,roof,.22))
  compass(d,8,g=>{const e=look(g,14.8);box(m,e,-1.1,1.1,-2.2,.3,y+31.4,y+34.4,roof);box(m.posts||m,e,-.6,.6,.3,.36,y+31.9,y+33.7,SHADE);gabled(m,e,2.2,y+34.4,.8,.3,2.6,roof,{roof,relief:false,over:.2});box(m.posts||m,e,-.2,.2,0,.3,y+35.2,y+36.2,'gilt')},.2)
  spun(m,x,z,y,[[4.2,44.4],[4.2,45.6],[3.6,45.7],[3.6,46.6],[4,46.8],[4,47],[0,47.2]],roof,20);compass(d,8,g=>{const [u,v]=at2(g,3.7,0);spun(m.posts||m,u,v,y,[[.2,47],[.55,48],[.3,48.5],[0,48.8]],'copper',8)})
  const e=move(f,35.3,-8.9);spun(m,e.x,e.z,y,[[10,22.6],[10,27.4],[10.6,27.8],[10.6,28.4],[9.8,28.6]],ink,28);compass(e,10,g=>box(m.posts||m,look(g,9.8),-.8,.8,0,.25,y+23.8,y+26.6,SHADE));const rows2=bulge(9.8,8,7,1.6);vault(m,e.x,e.z,y+28.6,rows2,roof,28);compass(e,10,g=>rib(m,g,y+28.6,rows2,.16,roof,.18));spun(m,e.x,e.z,y,[[1.6,36.4],[1.6,38],[1.9,38.2],[.4,39.6],[0,40.4]],roof,12)
}

// The baroque armoury, 1695 to 1706: nineteen bays on every side around a square court, trophies and gods on its railing.
export function armoury(m,f,y,ink,year){
  const S=45,C=19.5,H=17.6,top=H+1.5,rows=[{y0:0,y1:1.2,rough:true,mould:STRING,high:.4},{y0:1.2,y1:8.4,w:.98,foot:1.7,head:6.2,arch:true,key:true,rough:true,pane:SHADE},{y0:8.4,y1:9.4,mould:STRING,high:1.1},{y0:9.4,y1:H,w:.98,foot:10.4,head:14.2,hoods:['gable','bow'],mould:CORNICE,sink:.4}]
  compass(f,4,q=>{
    for(const p of [[[-S,S],[-9.4,S]],[[9.4,S],[S,S]]]){fronts(m,q,p,y,ink,rows,{bay:4.45});rails(m,q,p,y+top,ink,{gap:4.45,tall:2.5,every:2})}
    // The middle of each side: a doorway between two windows, four columns, a gable full of figures.
    const g=south(q,S+1.7),L=18.8;root(m,g,L,y,ink);storey(m,g,L,y,y+8.8,ink,{at:[-7.1,-3.9,3.9,7.1],w:.98,foot:y+1.7,head:y+6.2,rough:true,arch:true,pane:SHADE});storey(m,move(g,0,.12),5.2,y,y+8.8,ink,{at:[0],w:1.7,foot:y+.1,head:y+6.8,arch:true,key:true,rough:true,pane:[.25,.17,.13],sill:false,deep:.9})
    storey(m,g,L,y+8.8,y+H,ink,{at:[-7.1,-3.4,3.4,7.1],w:.98,foot:y+10.4,head:y+14.2,hoods:'flat'});const p=m.posts||m,h=flat(g,-.3);for(let i=0;i<12;i++){const c=k=>[1*Math.cos(k/6*Math.PI),y+11+1.2*Math.sin(k/6*Math.PI)];p.tri(h(0,y+11,0),h(...c(i),0),h(...c(i+1),0),'gilt')}
    for(const s of [-1,1]){const w=look({...g,ux:g.ux*s,uz:g.uz*s},L/2);storey(m,{...w,...xz(move(g,s*L/2,-.85))},1.7,y,y+H,ink);for(const a of [5.2,8.6]){post(m,g,s*a,.75,.56,y+9.6,y+H-.8,ink,12);box(p,g,s*a-.8,s*a+.8,0,1.5,y,y+2.2,ink);figure(m,g,s*a,.8,y+2.2,2.8,ink)}figure(m,g,s*1.5,.1,y+12.4,1.9,ink);trophy(m,g,s*6.6,-3,y+top+1.6,4.4,ink)}
    line(m,g,[[-L/2,-1.7],[-L/2,0],[L/2,0],[L/2,-1.7]],y+8.4,STRING,ink,1.1);box(m,g,-L/2,L/2,-1.7,1.5,y+H-.8,y+H+.4,ink);line(m,g,[[-L/2,-1.7],[-L/2,1.5],[L/2,1.5],[L/2,-1.7]],y+H-.8,CORNICE,ink);gabled(m,g,L,y+H+1.4,4,1.5,6,ink,{roof:'copper'});box(m,g,-L/2,L/2,-4.4,-2,y+top,y+top+1.6,ink)
    // Walls of the court, with the heads of dying warriors over the arches.
    const c=north(q,C);m.quad(put(c,-C,0,y),put(c,C,0,y),put(c,C,0,y+top),put(c,-C,0,y+top),ink);const k=[{y0:0,y1:8.4,w:1,foot:1.2,head:6.2,arch:true,key:true},{y0:8.4,y1:H,w:1,foot:10.4,head:14.2,hoods:'gable'}];for(const {y0,y1,foot,head,...r} of k)storey(m,move(c,0,.5),C*2-1,y+y0,y+y1,ink,{...r,n:8,foot:y+foot,head:y+head});line(m,c,[[-C+.5,.5],[C-.5,.5]],y+H-1,CORNICE,ink)
  })
  for(const s of [-1,1])for(const t of [-1,1])trophy(m,south(f,t*(S-1.4)),s*(S-1.4),0,y+top+1.2,3.4,ink)
  const sq=r=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(p=>at2(f,...p));extrude(m,{ring:sq(S),holes:[sq(C)]},y+top-.4,y+top,ink,'copper')
  // The hall of fame of 1880 under its dome.
  if(year>=1880){const c=move(f,0,-32);spun(m,c.x,c.z,y,[[11.4,top-.2],[11.4,top+2],[11.8,top+2.2]],ink,28);vault(m,c.x,c.z,y+top+2.2,bulge(11.4,5,6),GLASS,28);compass(c,14,g=>rib(m,g,y+top+2.2,bulge(11.4,5,6),.12,'copper',.1))}
}
