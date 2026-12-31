import {builder,strip} from './upper.js'
import {chance,ruins} from './ruin.js'
import {surveyed} from './survey.js'
import {apartFrom,COBBLE,grow,PAVING,PLAIN,ROCK,RUBBLE,within} from './kit.js'

// Drawn by hand after photographs. Outlines and heights of towers, hall, walls and rock were read in the elevation models and the aerial picture of
// Rhineland-Palatinate. Places are [x, z] in metres to the east and south of the middle, level 0 is the upper court.
const RED=['#b1806c','#ba8b76','#a87865','#c0947f','#a57b69'],OLD=['#a68270','#af8f7d','#99786a','#b69a88','#a18574'],TRIM='#b5846f',MORTAR='#94705f',RUIN='#92705f',ROCKS='#a57662',TILE='#c4714c',FLAG='#b49a8b',BAR='#3b3836'
const TOWER=[[-25.3,-21.1],[-15.9,-20.8],[-16.2,-33.4],[-25.6,-33.7]],PALAS=[[-30.6,-32.3],[-15.9,-32.3],[-12.7,-51.7],[-15.3,-54.6],[-27.7,-53.6],[-31,-50]]
/** The rim of the ridge, from the south end along the east side to the north and back along the west side. */
const EAST=[[-6.4,40.5],[-6.8,30],[-8,18],[-6.6,9],[-6.3,-1.5],[-8.6,-11],[-9,-21]],WEST=[[-25.9,-5.4],[-23.4,-2.6],[-21.8,4],[-20,12],[-17.4,20],[-14.6,27],[-13.6,33],[-9.7,41]]
const COURT=[[-9,-21],[-12.4,-31],[-11,-42],[-9,-55],[-8.2,-60.5],[-14.5,-67],[-31.6,-61.6],[-33.4,-55],[-35.6,-48],[-34.2,-40],[-32.4,-31],[-30,-20.8]]
const RIDGE=[...EAST,...COURT.slice(1),...WEST],NOSE=[[-7.2,56],[-7.4,50],[-8.2,44],[-10.4,44],[-15,46],[-15.2,52],[-11.8,57]]
const SLABW=[[-11.8,57,1],[-10.7,62,0],[-8.3,64.6,-4],[-4.4,68.5,-5.2],[-2,72.8,-5],[1,76,-6]],SLABE=[[-2,55,-1.8],[4.5,60,-6.4],[6.8,64,-7.4],[6,69,-8.6],[4.8,72.5,-7.5],[3,75.8,-6.5]],SLAB=[...SLABE.map(p=>p.slice(0,2)),...SLABW.map(p=>p.slice(0,2)).reverse()]
const LEDGE=[[1,-50],[1,-60.4],[-8.2,-60.4],[-8.9,-54],[-4,-50]],MASS=[[1.2,-60.4],[1.2,-74.6],[-8.5,-75.2],[-14.5,-67],[-8.2,-60.4]],ROAD=[[1.4,-80],[1.4,-61],[1.2,-50],[1.4,-31],[4,-31.5],[7,-39],[10,-52],[11.2,-66],[11,-80],[8,-87],[6,-90],[2,-92]]
const mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
/** Height of the ways on the ridge. */
const Y=z=>z<-21?0:z<-3?2*step(-21,-3,z):2,near=(line,x,z)=>line.reduce((b,p)=>{const d=1/((p[0]-x)**2+(p[1]-z)**2+.2);return [b[0]+d*p[2],b[1]+d]},[0,0]),slab=(x,z)=>{const [a,b]=near([...SLABW,...SLABE],x,z);return a/b}
const grain=(a,b,s)=>{const i=Math.floor(a),j=Math.floor(b),e=v=>v*v*(3-2*v),t=e(a-i),v=e(b-j);return mix(mix(chance(i,j,s),chance(i+1,j,s),t),mix(chance(i,j+1,s),chance(i+1,j+1,s),t),v)}

function more(k,ground,p,data){
  const B=builder(k,ground,{stone:TRIM,trim:TRIM,roof:TILE,white:MORTAR,edge:'#8f4f38',bar:BAR}),{m,R,u,item,P,sides,wall,loose,block,F,spot,front}=B,W=ruins(k,ground)
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>Math.hypot(x+6,z)>150)
  /** Rusticated ashlar: every block stands out from the wall with bevelled edges, and leaves the openings free. free: [[u0, u1, y0, y1]]. */
  function boss(f,y0,y1,{ops=[],free=[],inks=RED,high=.47,out=.13,from=0,to=f.long,bed=0,top}={}){
    const o=f.at(0),gaps=[...ops.map(([[x,z],y,,w,h])=>{const c=(x-o[0])*f.d[0]+(z-o[1])*f.d[1];return [c-w/2-.17,c+w/2+.17,y-.12,y+h+.17]}),...free],n=Math.round((y1-y0)/high),h=(y1-y0)/n,list=inks.map(()=>[])
    for(let i=0;i<n;i++){
      const a=y0+i*h,b=a+h,cut=gaps.filter(g=>g[2]<b-.05&&g[3]>a+.05).sort((s,t)=>s[0]-t[0]);let s=from
      for(const [e,next] of [...cut.map(g=>[g[0],g[1]]),[to,to]]){
        for(let q=s,j=0;q<e-.12;j++){let r=q+(.95+.42*chance(i+o[0],j+o[1],3))*(high/.47);if(e-r<.35)r=e;if(!top||b<top((q+r)/2))list[Math.floor((chance(q,a+o[0],1)+1)*2.499)].push([q+.015,r-.015,a+.015,b-.015,bed+out*(1+.45*chance(q,a,7))]);q=r}
        s=Math.max(s,next)
      }
    }
    inks.forEach((ink,i)=>loose(ink,PLAIN,()=>{for(const [a,b,c,d,o] of list[i]){const e=.07,q=[[a,c],[b,c],[b,d],[a,d]].map(([u,y])=>spot(f,u,bed+.004,y)),r=[[a+e,c+e],[b-e,c+e],[b-e,d-e],[a+e,d-e]].map(([u,y])=>spot(f,u,o,y));k.quad(...r);for(let j=0;j<4;j++){const t=(j+1)%4;k.quad(q[j],q[t],r[t],r[j])}}}))
  }
  /** Round-headed lights in a smooth frame, under a common arch where there are two; bare: without that arch. */
  const lit=(f,c,y,w=.55,h=1.5,n=2,o={})=>{loose(TRIM,PLAIN,()=>{if(n===1)m.arch(f,c,y,y+h-w/2,w/2,.16,.07,8)});return m.lights(f,c,y,{n,w,h,gap:.24,over:n>1,back:'pane',ink:TRIM,shaft:'#c99a86',deep:.45,bars:[2,3,BAR],...o})}
  const slit=(f,c,y,h=1.1,w=.32)=>{loose(TRIM,PLAIN,()=>m.arch(f,c,y,y+h-w/2,w/2,.13,.05,5));return [[f.at(c),y,'round',w,h,.6,'dark']]}
  const body=(f,y1,ops,o={})=>wall(f,y1,ops,{ink:MORTAR,kind:PLAIN,...o})
  /** A cliff below a rim [[x, z, top, foot]] with the land on the right: beds of sandstone, some of them hollowed out. */
  function cliff(rim,{every=1.1,rows=.75,lean=.07,seed=0,ink=ROCKS,close}={}){
    const line=close?[...rim,rim[0]]:rim,cols=[];let s=0
    for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every));for(let j=i>1?1:0;j<=n;j++)cols.push([mix(a[0],b[0],j/n),mix(a[1],b[1],j/n),mix(a[2],b[2],j/n),mix(a[3],b[3],j/n),s+l*j/n]);s+=l}
    const peak=Math.max(...cols.map(c=>c[2])),m=Math.ceil((peak-Math.min(...cols.map(c=>c[3])))/rows),all=cols.length,out=cols.map((c,i)=>{
      const a=cols[i?i-1:close?all-2:0],b=cols[i<all-1?i+1:close?1:i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,q=close&&i===all-1?0:c[4]
      return Array.from({length:m+1},(_,j)=>{const y=j===m?c[3]:Math.max(c[3],Math.min(c[2],peak-j*rows)),d=c[2]-y,bed=y/1.55+.35*grain(q/9,0,seed),e=bed-Math.floor(bed),o=d>.01?.25+d*lean+.42*chance(Math.floor(bed),seed,2)*Math.min(1,d/1.5)-(e<.2?.4:0)+.75*grain(q/3.4,y/5,seed+1)+.3*grain(q/1.3,y/1.1,seed+2):.05;return [c[0]+nx*o,y+(d>.01?.09*chance(i,j,seed):0),c[1]+nz*o]})})
    u({ink,kind:ROCK},()=>{for(let i=1;i<all;i++)for(let j=0;j<m;j++){const [a,b,c,d]=[out[i-1][j+1],out[i][j+1],out[i][j],out[i-1][j]];if(a[1]<d[1]-.01){if(b[1]<c[1]-.01)k.quad(a,b,c,d);else k.tri(a,b,d,[a,b,d].map(v=>[v[0]+v[2],v[1]]))}else if(b[1]<c[1]-.01)k.tri(a,b,c,[a,b,c].map(v=>[v[0]+v[2],v[1]]))}})
  }
  const flags=(ring,y,ink=FLAG,kind=PAVING)=>u({ink,kind},()=>k.lid(ring,y))
  /** A wall of old stone with a broken top along [[x, z, top]], from its foot. */
  const old=(line,thick=.8,{foot,rag=.22,windows=[],ink=RUIN}={})=>u({ink,kind:RUBBLE},()=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]];W.line(a,b,thick,[a,b],{rag,step:1,windows:windows.filter(w=>w[7]===i).map(w=>w.slice(0,6)),...foot!==undefined&&{foot}})}})
  /** A smooth breast wall with a coping, its height above the way. */
  const breast=(line,h=1,thick=.55,y=(x,z)=>Y(z),foot=1.2)=>{for(let i=1;i<line.length;i++){const f=F(line[i-1],line[i]),n=Math.max(1,Math.round(f.long/3));for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,A=f.at(a),C=f.at(b),q=(t,o,e)=>{const [x,z]=f.at(t?b:a,o);return [x,(t?y(...C):y(...A))+e,z]};for(const [e0,e1,o0,o1,ink,kind] of [[-foot,h,0,-thick,RUIN,RUBBLE],[h,h+.14,.06,-thick-.06,'#a98c7d',PLAIN]])u({ink,kind},()=>{k.quad(q(0,o0,e0),q(1,o0,e0),q(1,o0,e1),q(0,o0,e1));k.quad(q(1,o1,e0),q(0,o1,e0),q(0,o1,e1),q(1,o1,e1));k.quad(q(0,o0,e1),q(1,o0,e1),q(1,o1,e1),q(0,o1,e1));if(!j)k.quad(q(0,o1,e0),q(0,o0,e0),q(0,o0,e1),q(0,o1,e1));if(j===n-1)k.quad(q(1,o0,e0),q(1,o1,e0),q(1,o1,e1),q(1,o0,e1))})}}}
  /** Steps from a to b, wide metres broad, between two heights. */
  const stairs=(a,b,wide,y0,y1,foot=1)=>{const f=F(a,b),n=Math.max(2,Math.round(Math.abs(y1-y0)/.19));u({ink:'#a88a7b',kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++)block(f,f.long*i/n,f.long*(i+1)/n+.02,Math.min(y0,y1)-foot,mix(y0,y1,(i+1)/n),wide/2,-wide/2)})}

  /** Rows of hollow tiles straight up a slope: eaves from p to q, over them the ridge from s to t. */
  const tiles=(p,q,t,s,every=.6)=>{
    const L=Math.hypot(q[0]-p[0],q[2]-p[2]),d=[(q[0]-p[0])/L,(q[2]-p[2])/L],on=v=>(v[0]-p[0])*d[0]+(v[2]-p[2])*d[1],a=on(s),b=on(t),c=Math.round(L/every),e=[s[0]-p[0]-d[0]*a,s[1]-p[1]-(q[1]-p[1])*a/L,s[2]-p[2]-d[1]*a]
    for(let i=1;i<c;i++){const w=L*i/c,h=Math.min(1,a>.01?w/a:1,b<L-.01?(L-w)/(L-b):1);if(h>.04)k.beam([p[0]+d[0]*w,mix(p[1],q[1],i/c)+.04,p[2]+d[1]*w],[p[0]+d[0]*w+e[0]*h,mix(p[1],q[1],i/c)+e[1]*h+.04,p[2]+d[1]*w+e[2]*h],.13,.09)}
  }

  item(['Main tower with the chapel','Hauptturm mit der Kapelle'],['The tower of about 1190 holds the vaulted chapel, whose round oriel stands out to the east. Its lower part is medieval; the uppermost storey was added between 1964 and 1966, and it is 32 metres high.','Der Turm von etwa 1190 birgt die gewölbte Kapelle, deren runder Erker nach Osten vortritt. Sein unterer Teil ist mittelalterlich, das oberste Geschoss kam 1964 bis 1966 hinzu. Er ist 32 Meter hoch.'],()=>{
    const [s,e,n,w]=sides(TOWER),eo=[...lit(e,2.9,25.7),...lit(e,4.35,25.7),...lit(e,6.7,25.7),...lit(e,8.15,25.7),...lit(e,5.2,19.3,1.15,1.35,1,{bars:[3,2,BAR]}),...slit(e,8.4,12.3,1.4,.42),...slit(e,4.6,5.4),...slit(e,9.2,7.3)]
    const so=[...lit(s,4.1,25.7,.62,1.6),...lit(s,5.75,25.7,.62,1.6),...slit(s,6.3,20.4),...slit(s,5.4,13.2),[s.at(8.05),4.3,'round',1.5,2.9,.6,'door']],wo=[...lit(w,3.2,25.7),...lit(w,4.65,25.7),...lit(w,8.2,25.7),...slit(w,9.6,19.4),...slit(w,3.4,17.2)],no=[...lit(n,4.7,29,.45,1.1)]
    for(const [f,o] of [[s,so],[e,eo],[n,no],[w,wo]]){
      body(f,33,o,{y0:-1.5});const north=f===n,y0=north?28.6:0,free=f===s?[[7,9.4,0,7.7],[0,7.2,0,8]]:f===w?[[8.1,10.7,8.9,12.6]]:[]
      boss(f,y0,23.9,{ops:o,free,inks:OLD});boss(f,Math.max(y0,23.9),30.9,{ops:o,out:.09})
      m.frieze(f,-.12,f.long+.12,31.45,{every:.98,drop:.62,out:.2,top:.26,ink:TRIM});boss(f,31.75,33,{bed:.14,out:.07,high:.42,from:-.14,to:f.long+.14});loose('#9a6552',PLAIN,()=>{block(f,-.14,f.long+.14,31.7,33,.14,-.02);block(f,-.24,f.long+.24,33,33.18,.26,-.6);block(f,.4,f.long-.4,30.9,33,-.45,-.5)})
    }
    loose(TRIM,PLAIN,()=>{m.arch(s,8.05,4.3,6.45,.8,.3,.12,12);m.arch(s,8.05,4.3,6.45,1.12,.16,.18,12)})
    flags(TOWER,31.2,'#8d8a85');loose('#8fa39b',PLAIN,()=>{k.solid([[-25,-22.9],[-23.6,-22.9],[-23.6,-26.8],[-25,-26.8]],31.2,32.4);k.solid([[-24.8,-31.6],[-21.4,-31.6],[-21.4,-32.8],[-24.8,-32.8]],31.2,32.7)});loose('#c9ccca',PLAIN,()=>k.cone(-20.5,-28,.05,.03,31.2,37.2,6))
    // The round oriel of the chapel on three brackets, with a frieze, a stone roof and a knob.
    const [x,z]=e.at(3.9,-.05),r=1.18;u({ink:OLD[1],kind:RUBBLE},()=>{k.cone(x,z,r-.12,r-.06,9.3,14.35,26)});loose('#a87c68',PLAIN,()=>{k.cone(x,z,r-.02,r-.02,9.2,9.5,26);k.cone(x,z,r-.02,r+.2,14.3,14.55,26);k.cone(x,z,r+.24,r+.3,14.55,14.85,26);k.cone(x,z,r+.24,.42,14.85,15.95,26);k.cone(x,z,.2,.3,15.9,16.15,10);k.cone(x,z,.3,.05,16.15,16.55,10)})
    const ring=(a,o,y)=>[x+Math.sin(a)*o,y,z-Math.cos(a)*o];loose('#96685a',PLAIN,()=>{for(const a of [35,90,145]){const t=a/57.3;for(const [o,h,y] of [[.95,.34,8.75],[.72,.3,8.35],[.48,.26,8]]){const [c,,d]=ring(t,o,0);k.cone(c,d,h*.55,h,y,y+.5,9)}k.beam(ring(t,.2,8.3),ring(t,1,9),.34,.3)}for(let i=0;i<9;i++){const t=(10+i*20)/57.3,[c,,d]=ring(t,r+.02,0);k.cone(c,d,.05,.1,13.85,14.32,6)}})
    loose('#3a3d40',PLAIN,()=>{for(const a of [90]){const f=B.side(x,z,r-.03,a,.7);k.polygon([[.6,0],...Array.from({length:7},(_,i)=>[.35+Math.cos(i*.5236)*.25,.95+Math.sin(i*.5236)*.25]),[.1,0]].map(([q,b])=>spot(f,q,.03,11.4+b)))}});{const f=B.side(x,z,r-.05,90,.9);loose('#b98a76',PLAIN,()=>m.arch(f,.45,11.4,12.35,.26,.12,.12,8))}
    // A small bay with a lean-to roof on the west side.
    const b=[[-27.1,-23],[-25.5,-23],[-25.5,-25.6],[-27.1,-25.6]];u({ink:OLD[0],kind:RUBBLE},()=>k.solid(b,8.9,12.6));for(const f of [sides(b)[3]])loose('#3a3d40',PLAIN,()=>block(f,1.1,1.5,10.6,11.7,.02));loose('#96685a',PLAIN,()=>{for(const q of [-23.3,-24.3,-25.3])k.beam([-25.4,7.9,q],[-26.8,8.8,q],.35,.5)});u({ink:'#7e6a5e',kind:PLAIN},()=>{R.up([[-27.3,12.55,-22.8],[-27.3,12.55,-25.8],[-25.4,14.3,-25.8],[-25.4,14.3,-22.8]]);k.polygon([[-27.1,12.6,-23],[-25.5,12.6,-23],[-25.5,14.2,-23]]);k.polygon([[-25.5,12.6,-25.6],[-27.1,12.6,-25.6],[-25.5,14.2,-25.6]])})
  })

  item(['Palas','Palas'],['The hall building was put up from 1938 to 1954 on the walls of a Staufer palas of about 1230. The architect Rudolf Esterer did not copy what had stood here: the National Socialists wanted a shrine, with the great Imperial Hall inside.','Der Palas entstand von 1938 bis 1954 auf den Mauern eines staufischen Baus von etwa 1230. Der Architekt Rudolf Esterer bildete nicht nach, was hier gestanden hatte: Die Nationalsozialisten wollten eine Weihestätte, mit dem großen Kaisersaal im Inneren.'],()=>{
    const fs=sides(PALAS),[s,e,ne,n,nw,w]=fs,ops=new Map([[s,[]],[ne,[...slit(ne,2,21.6,.9),...slit(ne,2.2,12.6)]],[nw,[...slit(nw,2.4,21.6,.9),...slit(nw,2.4,12.6)]]])
    ops.set(e,[...lit(e,2.2,7.6,.55,1.5,2,{over:false}),...lit(e,8,7.6,.55,1.5,2,{over:false}),...lit(e,13.6,7.6,.55,1.5,2,{over:false}),...lit(e,3.4,13.4,1.3,2.7,1),...lit(e,8.6,13.6,.7,2),...lit(e,13.8,13.6,.7,2),...slit(e,2.1,21.3,1,.4),...slit(e,3.5,21.3,1,.4),...[8.3,12.6,16.4].flatMap(c=>slit(e,c,21.6,.9))])
    ops.set(n,[...lit(n,3.2,13.6,.7,2),...lit(n,8.6,13.6,.7,2),...lit(n,6,7.6,.55,1.5),...slit(n,3.2,21.6,.9),...slit(n,9,21.6,.9)]);ops.set(w,[...[3.4,8.6,13.8].flatMap(c=>lit(w,c,13.6,.7,2)),...[4.4,11].flatMap(c=>lit(w,c,7.6,.55,1.5)),...[3,8.6,14].flatMap(c=>slit(w,c,21.6,.9)),[w.at(8.8),.05,'round',1.5,2.7,.5,'door']])
    for(const f of fs){
      const o=ops.get(f),to=f===s?4.9:f.long;body(f,25,o,{y0:-1.5});boss(f,0,24,{ops:o,to});m.frieze(f,0,to,24.45,{every:.92,drop:.6,out:.2,top:.24,ink:TRIM});loose(TRIM,PLAIN,()=>{block(f,-.1,to+.1,24.7,25,.4);for(let q=.15;q<to;q+=.42)block(f,q,q+.2,24.55,24.72,.36)})
    }
    loose(TRIM,PLAIN,()=>m.arch(w,8.8,.05,2,.8,.28,.1,12))
    // The hipped roof runs against the tower.
    const o=B.grow(PALAS,.6).map(q=>P(q,24.95)),a=[-22.3,28.4,-33.4],b=[-22.1,28.4,-47.6],cut=o[1].map((v,i)=>mix(v,o[2][i],.05));u({ink:TILE,kind:4},()=>{for(const w of [[o[0],[-25.7,24.95+3.4*.55,-31.7],[-25.7,24.95+3.4*.58,-33.7],a,b,o[5]],[cut,o[2],b,a],[o[2],o[3],b],[o[3],o[4],b],[o[4],o[5],b]])R.up(w,[-22,-43])});u({ink:'#8f5a43',kind:PLAIN},()=>k.lid(B.grow(PALAS,.6),24.93,[],true))
    loose('#b3623f',PLAIN,()=>{for(const [c,d] of [[a,b],[b,o[2]],[b,o[3]],[b,o[4]],[b,o[5]]])k.beam(c.map((v,i)=>i===1?v+.05:v),d.map((v,i)=>i===1?v+.06:v),.26,.16)})
    // Rows of hollow tiles on the slopes, and their dark ends along the eaves.
    loose('#b8653f',PLAIN,()=>{tiles(cut,o[2],b,a);tiles(o[5],o[0],[-22.3,28.4,-31.7],b);tiles(o[2],o[3],b,b);tiles(o[3],o[4],b,b);tiles(o[4],o[5],b,b)})
    loose('#5d4a40',PLAIN,()=>{const g=F([-22.9,-44.2],[-22.9,-46.8]);block(g,0,2.6,28.05,28.5,.3,-.5)})
    boss(F([-30.6,-32.3],[-25.6,-32.3]),0,.01)
  })

  item(['Well tower','Brunnenturm'],['The tower of the second quarter of the 13th century stands apart from the castle. Its well goes down about 73 metres. The arch that leads to it was built in 1882.','Der Turm aus dem zweiten Viertel des 13. Jahrhunderts steht frei vor der Burg. Sein Brunnen reicht etwa 73 Meter hinab. Der Bogen, der zu ihm führt, wurde 1882 gebaut.'],()=>{
    const c=[[.4,-80.3],[6.6,-80.3],[6.6,-86.5],[.4,-86.5]],up=c.map(([x,z])=>[mix(3.5,x,.965),mix(-83.4,z,.965)])
    for(const f of sides(c)){const o=f===sides(c)[0]?[]:[];const win=f.n[0]>.9||f.n[1]>.9?[[f.at(1.9),-14.6,'rect',.75,1.1,.6,'dark']]:o;body(f,-6.6,win,{y0:-24});boss(f,-19.6,-6.7,{ops:win,inks:OLD,out:.15});loose('#96685a',PLAIN,()=>block(f,-.18,f.long+.18,-6.75,-6.45,.2));if(win.length)loose(TRIM,PLAIN,()=>{block(f,1.35,2.45,-14.85,-14.62,.1);block(f,1.35,2.45,-13.48,-13.2,.08)})}
    for(const f of sides(up)){body(f,-1.6,[],{y0:-6.8});boss(f,-6.4,-1.7,{inks:OLD,out:.13});loose('#8f6858',PLAIN,()=>{block(f,-.1,f.long+.1,-1.75,-1.5,.12);for(let i=0;i<11;i++)block(f,.05+i*.55,.05+i*.55+.32,-1.5,-1,.2,-.45)})}
    flags(up,-1.55);u({ink:RUIN,kind:RUBBLE,loose:true},()=>{k.cone(3.5,-83.4,1.15,1.1,-1.55,-.65,8)});loose('#231f1c',PLAIN,()=>k.lid([[2.8,-82.7],[4.2,-82.7],[4.2,-84.1],[2.8,-84.1]],-.62))
    // The arch of 1882 with its way and two breast walls.
    const E=F([1.14,-74.45],[1.14,-80.4]),V=F([-.86,-80.4],[-.86,-74.45]),L=E.long,arc=Array.from({length:15},(_,i)=>[L/2-Math.cos(i/14*Math.PI)*2.45,-6.2+Math.sin(i/14*Math.PI)*3.1]),edge=g=>front(k,g,[[0,-14],...[[0.5,-14]],...arc,[L-.5,-14],[L,-14],[L,-1],[0,-1]])
    u({ink:OLD[0],kind:RUBBLE},()=>{edge(E);edge(V);for(let i=1;i<arc.length;i++){const [a,b]=[arc[i-1],arc[i]];k.quad(spot(E,...[b[0],0,b[1]]),spot(E,...[a[0],0,a[1]]),spot(E,a[0],-2,a[1]),spot(E,b[0],-2,b[1]))}for(const [q,s] of [[.5,0],[L-.5,1]]){const w=[spot(E,q,0,-14),spot(E,q,0,-6.2),spot(E,q,-2,-6.2),spot(E,q,-2,-14)];k.quad(...s?w.reverse():w)}k.quad(spot(E,0,0,-1),spot(E,L,0,-1),spot(E,L,-2,-1),spot(E,0,-2,-1))})
    loose('#a4745f',PLAIN,()=>{for(const g of [E,V]){m.arch(g,L/2,-6.2,-6.2,2.45,.5,.08,14);block(g,0,L,-1.05,-.05,.02,-.3);block(g,-.05,L+.05,-.05,.08,.08,-.36)}})
  })

  item(['Walls to the well tower','Mauer zum Brunnenturm'],['High walls with buttresses carry the northern court, from which the arch leads to the well tower.','Hohe Mauern mit Strebepfeilern tragen den nördlichen Hof, von dem der Bogen zum Brunnenturm führt.'],()=>{
    const fs=sides(MASS),f=fs[0],T=[-1,-1,-1,-1];fs.slice(0,3).forEach((g,i)=>{body(g,T[i],[],{y0:-22,ink:'#9d7463',kind:RUBBLE})});boss(f,-13.5,-1.1,{inks:OLD,out:.05,high:.4});for(const g of [fs[1],fs[2]])boss(g,-9,-1.1,{inks:OLD,out:.05,high:.55})
    for(const c of [2.2,7.6,13.2]){const h=c>12?-4.2:-2.4;u({ink:OLD[2],kind:RUBBLE},()=>block(f,c-.75,c+.75,-20,h,.75,-.1,1.35));loose('#9a7462',PLAIN,()=>block(f,c-.85,c+.85,h,h+.25,.3,-.05,.85));const n=Math.round((h+16)/.52);for(let i=0;i<n;i++){const y=-16+i*.52,o=mix(1.35,.75,(y+20)/(h+20));loose(OLD[(i*7+Math.round(c))%5],PLAIN,()=>block(f,c-.8-.06*chance(i,c),c+.8+.06*chance(c,i),y+.03,y+.49,o+.1+.08*chance(i,c,5),o-.3))}}
    flags(MASS,-1,'#8f8a68',COBBLE);breast([MASS[1],MASS[2],MASS[3]],.9,.6,()=>-1);breast([[1.2,-60.6],[1.2,-74]],.9,.6,()=>-1);breast([[-8.4,-60.6],[1,-60.6]],.8,.5,()=>-1);cliff([[1.7,-61,-14.6,-20],[2,-68,-14.2,-20],[1.8,-74.5,-15,-20]],{lean:.12,seed:4,rows:.6})
    p.tree(-6.4,-67.4,{y:-1,h:18.5,kind:'round',ink:'#4f6b35'})
    // The ledge below with its broken walls, and the steps up to the court.
    body(F([-8.9,-54],[-8.2,-60.4]),0,[],{y0:-11,ink:'#9d7463',kind:RUBBLE});body(F([-8.2,-60.5],[1.2,-60.5]),-1,[],{y0:-11,ink:'#9d7463',kind:RUBBLE});flags(LEDGE,-8.9,'#a08a72',COBBLE);old([[1,-50.4,-6.6],[.9,-55,-5],[1,-60.4,-4.4]],.8,{foot:-14,windows:[[1,-57.6,-8,.9,1.7,'round',0,2]]});old([[-3.6,-50.2,-7.6],[1,-50.4,-6.4]],.8,{foot:-14})
    stairs([-5.4,-50.6],[-7.2,-42],2,-8.9,-5.6,3);old([[-6.2,-42,-4.4],[-4.3,-50.6,-7.4]],.55,{foot:-13});flags([[-10.8,-36.2],[-5.6,-36.2],[-5.8,-42.4],[-10.6,-42.4]],-5.55)
    old([[-11.9,-35.4,.6],[-5.4,-35.2,1.2]],.9,{foot:-9,windows:[[-8.6,-35.3,-5.4,1.6,2.9,'round',0,1]]});old([[-5.4,-35.2,1.2],[-7.2,-27,-.4],[-8.9,-20.8,1.1]],.8,{foot:-10,windows:[[-6.2,-31.4,-3,.9,1.5,'round',0,1]]});old([[-5.7,-42.2,-4],[-5.5,-35.4,-3]],.6,{foot:-12})
    stairs([-8.6,-34.8],[-10.3,-22.6],2.3,-5.5,-.1,5)
  })

  item(['Ring wall and upper court','Ringmauer und oberer Hof'],['Walls hold the narrow court around tower and Palas. The ring walls were secured between 1972 and 1978.','Mauern halten den schmalen Hof um Turm und Palas. Die Ringmauern wurden von 1972 bis 1978 gesichert.'],()=>{
    const list=[...COURT];for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]);if(i===6||i===7)continue;const y0=Math.min(...[0,.5,1].map(t=>ground(...f.at(f.long*t,2))))-2;if(i!==5)body(f,.02,[],{y0,ink:'#a07260',kind:RUBBLE});if(i!==5)boss(f,Math.max(y0+1,-13),-.05,{inks:RED,out:.05,high:.42})}
    cliff([[-12.3,-31.4,-1.6,-10],[-12,-36,-2.4,-11],[-10.6,-43,-3.6,-11],[-8.6,-54,-4,-12],[-7.8,-60,-4,-12]],{seed:61,every:.9})
    const g=F(COURT[5],COURT[6]),y0=-13;body(g,.02,[],{y0,ink:'#a07260',kind:RUBBLE});boss(g,-10,-.05,{inks:RED,out:.05,high:.45});for(const c of [4,9.4,14.6])u({ink:RUIN,kind:RUBBLE},()=>block(g,c-.7,c+.7,-13,-1.4,.5,-.1,1.4))
    breast(COURT.slice(0,6),1,.6);breast([[-14.5,-67],[-31.6,-61.6]],2,.9);breast(COURT.slice(8),2.4,.7);flags(COURT,.02)
    const w=F([-30,-20.8],[-25.8,-20.9]);body(w,2.4,[[w.at(2.6),.1,'round',1.2,2.1,.6,'dark']],{y0:-6,ink:RUIN,kind:RUBBLE})
    // The gate house in the north-west: a hipped roof and two low wings, high walls to the outside.
    const a=[[-39.2,-50.8],[-33,-54],[-35.9,-60.3],[-42.4,-57.6]],b=[[-36.2,-47.4],[-31.4,-50],[-33.3,-54],[-39.1,-50.9]],c=[[-34.6,-40.6],[-31.5,-40.9],[-31.5,-49.9],[-36,-47.5]],look=(f,l,y0,y1)=>{const o=l.flatMap(([q,y,w=.8,h=1.1])=>B.pane(f,q,y,w,h,{ink:TRIM,bars:[2,2]}));body(f,y1,o,{y0,ink:'#a77360',kind:RUBBLE});boss(f,Math.max(y0,-7),y1-.35,{ops:o,out:.05,high:.4});loose('#8f5a48',PLAIN,()=>block(f,-.1,f.long+.1,y1-.3,y1,.2))}
    look(F(a[0],a[1]),[[5.6,6]],-6,8.9);look(F(a[1],a[2]),[[1.8,6],[4.6,6],[1.8,2.6],[4.6,2.6]],0,8.9);look(F(a[2],a[3]),[[1.8,6],[5,6],[3.4,2.6]],-9,8.9);look(F(a[3],a[0]),[[1.9,6],[5.2,6],[1.9,2.6],[5.2,2.6]],-9,8.9)
    look(F(b[0],b[1]),[],-6,7.4);look(F(b[1],b[2]),[[2.2,4.6],[2.2,1.2]],0,7.4);look(F(b[3],b[0]),[[2,4.4],[2,1.2]],-9,7.4);look(F(c[0],c[1]),[[1.6,1.1]],-4,4.2);look(F(c[3],c[0]),[[2,1.4],[5,1.4]],-7,4.2)
    const m2=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],A=m2(a[0],a[1]),D=m2(a[2],a[3]),lean=(q,y,t)=>[mix(A[0],D[0],t),y,mix(A[1],D[1],t)],o=B.grow(a,.45).map(q=>P(q,8.85)),r0=lean(0,11.2,.38),r1=lean(0,11.2,.62)
    u({ink:TILE,kind:4},()=>{for(const w of [[o[0],o[1],r0],[o[1],o[2],r1,r0],[o[2],o[3],r1],[o[3],o[0],r0,r1]])R.up(w,[-37.6,-55.6]);const q=B.grow(b,.4);R.up([P(q[0],7.2),P(q[1],7.2),P(m2(q[1],q[2]),8.7),P(m2(q[0],q[3]),8.7)]);R.up([P(m2(q[1],q[2]),8.7),P(q[2],7.6),P(q[3],7.6),P(m2(q[0],q[3]),8.7)]);const s=B.grow(c,.35);R.up([P(s[0],4),P(s[1],5.6),P(s[2],5.6),P(s[3],4)])})
    loose('#b3623f',PLAIN,()=>{for(const [s,t] of [[r0,r1],[o[0],r0],[o[1],r0],[o[2],r1],[o[3],r1]])k.beam(s,t,.24,.16)});u({ink:'#a77360',kind:RUBBLE},()=>{k.polygon([P(c[1],4.2),P(c[1],5.45),P(c[0],4.2)].reverse());k.quad(P(c[1],0),P(c[2],0),P(c[2],5.4),P(c[1],5.4));k.quad(P(b[1],7.4),P(b[2],7.4),P(m2(b[1],b[2]),8.55),P(m2(b[1],b[2]),8.55))});loose('#e6e2d8',PLAIN,()=>k.cone(-38.6,-57,.1,.1,10,12.4,8))
  })

  item(['Ruin on the rock','Ruine auf dem Fels'],['South of the tower the walls of an older building stand on a rock with overhanging beds. A pointed door leads into its small room.','Südlich des Turms stehen die Mauern eines älteren Baus auf einem Felsen mit überhängenden Bänken. Eine spitzbogige Tür führt in den kleinen Raum.'],()=>{
    const r=[[-17.5,-4.6],[-17.4,-20.9],[-25.8,-20.9],[-26.3,-5]],q=[[-25.7,-5.4],[-17.5,-5.4],[-17.6,-20.8],[-25.6,-20.8]]
    cliff([[-26.2,-20.9,6.8,-9],[-26.3,-12,6.9,-9],[-26.1,-5.2,7,-8],[-22,-4.7,7.1,.5],[-17.8,-4.9,7.1,.5],[-17.6,-12,7,.2],[-17.5,-20.6,7,0]],{lean:-.06,seed:9,every:.8,rows:.5});u({ink:ROCKS,kind:ROCK},()=>k.lid([...r],7.05));flags([[-25.2,-10.6],[-17.9,-10.6],[-17.9,-20.8],[-25.2,-20.8]],8);flags([[-25,-6],[-18,-6],[-18,-10.4],[-25,-10.4]],8.25,'#9a7a69',COBBLE)
    u({ink:FLAG,kind:RUBBLE},()=>k.solid(q,6.6,7.98))
    old([[-25.7,-5.9,11.8],[-21,-5.9,11.5],[-17.4,-5.9,12]],1.05,{foot:6.7,rag:.4,windows:[[-20.2,-5.9,8.9,.75,1.25,'pointed',0,2]],ink:'#7f6456'});old([[-17.9,-5.9,11.9],[-17.9,-10.8,10.8]],1,{foot:6.7,rag:.5});old([[-25.3,-10.6,11.2],[-25.3,-5.9,11.8]],.95,{foot:6.7,rag:.4});old([[-25.3,-10.5,10.8],[-22.6,-10.5,10.9]],.8,{foot:6.7,windows:[[-24.1,-10.5,8.2,1,2.1,'pointed',0,1]]});old([[-22.6,-10.5,9.2],[-17.9,-10.5,9.1]],.8,{foot:6.7,rag:.15})
    old([[-25.3,-21,9],[-25.3,-10.6,9.1]],.7,{foot:6.7,rag:.1});old([[-17.8,-10.6,10.4],[-17.8,-15,9.2],[-17.8,-20.8,9]],.7,{foot:6.7,rag:.3})
    // The stair between rock and court up to the door of the tower.
    stairs([-16.35,-8],[-16.45,-18.4],1.9,1.5,4.3,3);u({ink:FLAG,kind:RUBBLE},()=>k.solid([[-17.5,-18.4],[-15.4,-18.4],[-15.5,-20.7],[-17.4,-20.7]],0,4.28));for(const [a,b,c,d] of [[-15.2,-8,1.2,-13],[-15.2,-13,2.5,-20.8]]){const y=[Y(b)-.8,0];u({ink:RUIN,kind:RUBBLE},()=>{const f=F([a,b],[a-.05,d]),h0=c+1.4,h1=b===-8?c+2.7:5.4,t=(q,o,v)=>spot(f,q,o,v),L=f.long;k.quad(t(0,.25,-.5),t(L,.25,-.5),t(L,.25,h1),t(0,.25,h0));k.quad(t(L,-.2,-.5),t(0,-.2,-.5),t(0,-.2,h0),t(L,-.2,h1));k.quad(t(0,.25,h0),t(L,.25,h1),t(L,-.2,h1),t(0,-.2,h0));k.quad(t(0,-.2,-.5),t(0,.25,-.5),t(0,.25,h0),t(0,-.2,h0))})}
    const g=F([-17.8,-7.2],[-14.7,-7.2]);body(g,5.2,[[g.at(1.5),1.6,'pointed',1.25,2.4,.6,'dark']],{y0:0,ink:'#a06c59',kind:RUBBLE});boss(g,1.7,5,{ops:[[g.at(1.5),1.6,'pointed',1.25,2.4]],out:.05,high:.4});body(F([-14.7,-7.2],[-14.7,-8.1]),5.2,[],{y0:0,kind:RUBBLE,ink:'#a06c59'});body(F([-14.7,-8.1],[-17.8,-8.1]),5.2,[],{y0:0,kind:RUBBLE,ink:'#a06c59'});flags([[-17.8,-7.2],[-14.7,-7.2],[-14.7,-8.1],[-17.8,-8.1]],5.2,'#a98c7d')
  })

  item(['Castellan’s house','Kastellanshaus'],['The three-storeyed house with its tiled hipped roof was built between 1955 and 1960.','Das dreigeschossige Haus mit seinem ziegelgedeckten Walmdach wurde zwischen 1955 und 1960 gebaut.'],()=>{
    const h=[[-14.6,8.2],[-6.9,8.2],[-6.8,-1.8],[-14.6,-1.8]],[s,e,n,w]=sides(h),put=(f,us,ys)=>ys.flatMap(y=>us.flatMap(c=>B.pane(f,c,y,.8,1.1,{ink:TRIM,bars:[2,2]}))),L=e.long
    const ops=[[s,put(s,[2,5.7],[9.2,6.2,3])],[e,put(e,[1.6,5,8.4],[9.2,6.2,3])],[n,[...put(n,[2,5.4],[9.2,6.2]),[n.at(2.4),2.05,'round',1.4,2.2,.5,'dark']]],[w,[...put(w,[1.6,5,8.4],[9.2,6.2]),...put(w,[5,8.4],[3]),[w.at(1.8),2.05,'round',1.2,2.2,.5,'door']]]]
    for(const [f,o] of ops){const y0=f===e?-8:1;body(f,12,o,{y0,ink:'#a77360',kind:RUBBLE});boss(f,f===e?-6:2,11.6,{ops:o,out:.05,high:.36});loose('#8f5a48',PLAIN,()=>block(f,-.1,L>0?f.long+.1:0,11.65,11.98,.28))}
    loose(TRIM,PLAIN,()=>{m.arch(n,2.4,2.05,3.55,.72,.24,.07,10);m.arch(w,1.8,2.05,3.65,.62,.22,.07,10)})
    const o=B.grow(h,.6).map(q=>P(q,11.9)),a=[-10.7,14.3,4.4],b=[-10.7,14.3,2];u({ink:TILE,kind:4},()=>{R.up([o[0],o[1],a]);R.up([o[1],o[2],b,a]);R.up([o[2],o[3],b]);R.up([o[3],o[0],a,b])});u({ink:'#8f5a43',kind:PLAIN},()=>k.lid(B.grow(h,.6),11.88,[],true))
    loose('#bd6b46',PLAIN,()=>{tiles(o[0],o[1],a,a,.45);tiles(o[1],o[2],b,a,.45);tiles(o[2],o[3],b,b,.45);tiles(o[3],o[0],a,b,.45)});loose('#cf8560',PLAIN,()=>{for(const [s,t] of [[a,b],[o[0],a],[o[1],a],[o[2],b],[o[3],b]])k.beam(s,t.map((v,i)=>i===1?v+.06:v),.24,.18)})
    loose('#8b8782',PLAIN,()=>{k.box({x:-10.7,z:2.6,ux:0,uz:1,turn:0},.9,.7,13.6,15.3);k.box({x:-10.7,z:2.6,ux:0,uz:1,turn:0},1.2,1,15.4,15.5);for(const s of [-.4,.4])k.box({x:-10.7,z:2.6+s,ux:0,uz:1,turn:0},.08,.7,15.2,15.45)})
  })

  item(['Rock terrace','Felsterrasse'],['The southern half of the ridge is a bare terrace between two breast walls. Behind a narrow bridge it ends in cliffs of red sandstone.','Die südliche Hälfte des Rückens ist eine kahle Terrasse zwischen zwei Brüstungen. Hinter einer schmalen Brücke endet sie in Wänden aus rotem Buntsandstein.'],()=>{
    const e=EAST.map(q=>q),low=([x,z],o)=>{let b=0;for(const d of [2,3.5,5])b=Math.min(b,ground(x+o*d,z));return b-1.5},c=(l,o)=>l.map(([x,z])=>[x,z,Y(z)-.1,Math.min(Y(z)-4,low([x,z],o))])
    cliff(c(WEST,-1),{seed:21});cliff(c(EAST,1),{seed:33});flags([[-6.9,-3],[-8.6,-11],[-9,-21],[-15.5,-21],[-15.4,-6],[-25.9,-5.4],[-23.7,-3]],(x,z)=>Y(z));flags([...EAST.slice(0,5),[-6.9,-3],[-23.7,-3],...WEST.slice(1)],2)
    breast([[-7,40.4],[-7.4,30],[-8.6,18],[-7.2,8.4]],.95,.5);breast([[-7.2,-2.4],[-9.2,-11],[-9.5,-20.4]],.95,.6);breast([[-22.9,-2.2],[-21.3,4],[-19.5,12],[-16.9,20],[-13.8,27.4]],.95,.5);breast([[-13.8,30.6],[-12.8,33.4],[-9.4,40.4]],.95,.5);breast([[-25.4,-5],[-22.9,-2.2]],.95,.5);breast([[-15.6,29.6],[-13.4,30.8]],.95,.5)
    for(const x of [9.8,12,14.2])loose('#6e5b4b',PLAIN,()=>{k.box({x:-9.6,z:x,ux:1,uz:0,turn:90},2.1,.6,2.62,2.72);k.box({x:-9.6,z:x+.85,ux:1,uz:0,turn:90},2.1,.3,2.38,2.46);k.box({x:-9.6,z:x-.85,ux:1,uz:0,turn:90},2.1,.3,2.38,2.46);for(const s of [-.8,.8])k.box({x:-9.6+s,z:x,ux:1,uz:0,turn:90},.1,1.9,1.95,2.6)})
    // The narrow bridge, the last rock and its slanting end.
    u({ink:RUIN,kind:RUBBLE},()=>k.solid([[-10.4,46],[-7.6,46],[-6.8,39.6],[-9.8,39.6]],-5,1.55,{top:[FLAG,PAVING]}));breast([[-7.4,44.6],[-6.9,40]],.9,.4,()=>1.55);breast([[-9.9,40.6],[-10.2,44.6]],.9,.4,()=>1.55)
    cliff(NOSE.map(([x,z],i)=>[x,z,1,i<3?-4:i===3?-4:-15]),{seed:41,every:.9});u({ink:ROCKS,kind:ROCK},()=>k.lid(NOSE,1));flags([[-7.9,44],[-10,44],[-10.6,55],[-8,55]],1.06)
    breast([[-7.6,56],[-7.9,45]],.8,.4,()=>1)
    const n=16,w=8,at=(l,t)=>{const s=t*(l.length-1),i=Math.min(l.length-2,Math.floor(s));return l[i].map((v,j)=>mix(v,l[i+1][j],s-i))},grid=Array.from({length:n+1},(_,i)=>Array.from({length:w+1},(_,j)=>{const a=at(SLABW,i/n),b=at(SLABE,i/n),t=j/w,edge=j&&j<w&&i<n;return [mix(a[0],b[0],t),mix(a[2],b[2],t)+(edge?.9*Math.sin(t*3.1)+.35*chance(i,j,5):0),mix(a[1],b[1],t)]}))
    u({ink:'#a98a7a',kind:ROCK},()=>{for(let i=1;i<=n;i++)for(let j=1;j<=w;j++)k.quad(grid[i][j-1],grid[i][j],grid[i-1][j],grid[i-1][j-1])})
    cliff([...SLABW.map(([x,z,y])=>[x,z,y,-41]),...SLABE.slice().reverse().map(([x,z,y])=>[x,z,y,Math.min(y-8,-34+Math.max(0,72-z)*1.3)])],{seed:52,lean:.1,rows:.9})
  })

  item(['Way up and outer walls','Aufgang und äußere Mauern'],['The way up runs between the high walls and the outer wall with its half-round tower, called the shell.','Der Weg hinauf führt zwischen den hohen Mauern und der äußeren Mauer mit ihrem halbrunden Turm, der Schale genannt wird.'],()=>{
    const y=(x,z)=>ground(x,z)+.75,o={rag:.06,step:1.2};u({ink:RUIN,kind:RUBBLE},()=>{const l=[[11.2,-79.6],[11.4,-70],[11.6,-62]],m=[[11.2,-55],[9.8,-46],[7,-36],[3.2,-29.6]];for(const q of [l,m])for(let i=1;i<q.length;i++)W.line(q[i-1],q[i],.6,y,o);const r=B.arc(13.2,-58.5,3.5,-32,212,14);for(let i=1;i<r.length;i++)W.line(r[i-1],r[i],.7,()=>-15.4,{...o,foot:-24});W.line([1.7,-49.6],[2,-34],.5,y,o)})
    flags(B.arc(13.2,-58.5,3.2,0,360,20).reverse(),-16.7,'#a58d78',COBBLE);loose('#55585a',PLAIN,()=>{const r=[[11.2,-79.6],[11.4,-70],[11.6,-62]];for(let i=1;i<r.length;i++)k.beam([r[i-1][0],y(...r[i-1])+.45,r[i-1][1]],[r[i][0],y(...r[i])+.45,r[i][1]],.05)})
    // The stele at the foot of the wall.
    u({ink:'#b9735c',kind:PLAIN,loose:true},()=>{const q=ground(4.4,-66);k.box({x:4.4,z:-66,ux:1,uz:0,turn:90},1.1,1.1,q-.3,q+.25);k.box({x:4.4,z:-66,ux:1,uz:0,turn:90},.7,.7,q+.2,q+2.5)});loose('#d9a93c',PLAIN,()=>k.box({x:4.4,z:-66,ux:1,uz:0,turn:90},.73,.73,ground(4.4,-66)+2.35,ground(4.4,-66)+2.45))
  })
  // The wood comes close to the walls, with bushes at their feet.
  const inks=['#4d6635','#5c7340','#435b2f','#677c46'],near=(x,z)=>[RIDGE,MASS,LEDGE,ROAD,NOSE,SLAB].reduce((d,r)=>within(r,x,z)?0:Math.min(d,apartFrom(r,x,z,true)),99),taken=[]
  for(let i=0;i<2600;i++){const a=k.roll()*6.2832,t=6+k.roll()**.7*150,x=Math.cos(a)*t-6,z=Math.sin(a)*t*1.15,d=near(x,z),bush=d<9;if(d<2.4||Math.hypot(x-13,z+58)<6||taken.some(([c,e])=>Math.hypot(x-c,z-e)<(bush?2.2:6.2)))continue;taken.push([x,z]);p.tree(x,z,{kind:bush?'bush':'round',h:bush?1.6+k.roll()*2:Math.min(9+k.roll()*9,4+d*.6),ink:inks[Math.floor(k.roll()*4)]})}
  for(const [x,z,t,coat,y] of [[-13,12,160,'#5a5f7a',2],[-14.2,12.6,120,'#8a5a4a',2],[-8.8,52,170,'#6d5a4a',1],[-12.4,-14,20,'#4a5f4a',Y(-14)],[7,-70,340,'#7a5f86'],[7.9,-70.6,330,'#a08a5a'],[-10.8,-52,10,'#4f6a86',0],[-20.6,-24,200,'#8a5a4a',31.2]])p.person(x,z,t,{coat,...y!==undefined&&{y}})
}

const low=(ring,out,y)=>strip([...ring],.2,out,y)
export const castle=surveyed({
  id:'trifels',office:'rp',name:['Trifels Castle','Burg Trifels'],place:['above Annweiler, Palatinate','über Annweiler, Pfalz'],spot:[7.97865,49.19620],zero:480,survey:250,reach:250,park:110,sun:[140,42],
  stages:[[2024,['Today','Heute'],['The castle after the rebuilding of 1938 to 1966.','Die Burg nach dem Ausbau von 1938 bis 1966.']]],
  home:[[-14,4,-14],118,14,150],mini:{view:[[-14,2,-14],128,12,200],foot:-40},
  sights:[
    [['Tower and Palas from the east','Turm und Palas von Osten'],[-19,14,-38],82,-2,62],
    [['Oriel of the chapel','Kapellenerker'],[-16,13,-25],98,4,26],
    [['Well tower and arch','Brunnenturm und Bogen'],[2,-9,-77],128,0,34],
    [['Ruin on the rock and main tower','Ruine auf dem Fels und Hauptturm'],[-19.5,13,-12],172,-6,44],
    [['View down from the tower','Blick vom Turm hinab'],[-14,2,10],348,47,48],
    [['Court between Palas and wall','Hof zwischen Palas und Mauer'],[-14,6,-40],165,8,24],
    [['Cliffs at the south end','Felswände am Südende'],[-2,-10,62],150,6,75],
    [['West side and gate house','Westseite und Torhaus'],[-29,10,-40],272,16,75]],
  story:[
    ['The castle on the Sonnenberg is first named in 1081. From 1113 Emperor Henry V held Archbishop Adalbert of Mainz prisoner here.','Die Burg auf dem Sonnenberg wird 1081 zum ersten Mal genannt. Ab 1113 hielt Kaiser Heinrich V. hier den Mainzer Erzbischof Adalbert gefangen.'],
    ['Between 1125 and 1298 the crown, the lance and the other treasures of the Empire were kept on the Trifels time and again. In 1193 King Richard the Lionheart of England was held here as the prisoner of Emperor Henry VI.','Zwischen 1125 und 1298 lagen Krone, Lanze und die anderen Reichskleinodien immer wieder auf dem Trifels. 1193 wurde hier der englische König Richard Löwenherz als Gefangener Kaiser Heinrichs VI. festgehalten.'],
    ['The peasants damaged the castle in 1525. On 28 March 1602 lightning struck it, and it burnt out. From about 1635 it fell into ruin.','1525 beschädigten Bauern die Burg. Am 28. März 1602 schlug der Blitz ein, sie brannte aus. Seit etwa 1635 verfiel sie.'],
    ['From 1938 the National Socialists had it rebuilt as a place of national worship, to plans by Rudolf Esterer. Hall and tower were finished after the war, and the tower was given one more storey between 1964 and 1966.','Ab 1938 ließen die Nationalsozialisten sie nach Plänen von Rudolf Esterer als nationale Weihestätte ausbauen. Palas und Turm wurden nach dem Krieg vollendet, 1964 bis 1966 erhielt der Turm ein weiteres Geschoss.']],
  about:['Tower, hall, houses, walls and rock are drawn by hand after photographs; their outlines and heights come from the elevation models and the aerial picture of the state survey. The blocks of the walls are drawn one by one, but not each at its real size. The west and north fronts are estimated, for they could not be seen in the photographs, and so are the steps between the lower ward and the court.','Turm, Palas, Häuser, Mauern und Fels sind nach Fotografien von Hand gezeichnet, Umrisse und Höhen stammen aus den Höhenmodellen und dem Luftbild der Landesvermessung. Die Buckelquader sind einzeln gezeichnet, aber nicht jeder in seiner wirklichen Größe. Die West- und die Nordseite sind geschätzt, weil sie auf den Fotografien nicht zu sehen waren, ebenso die Treppen zwischen der Unterburg und dem Hof.'],
  sources:[['Burgenlandschaft Pfalz: Reichsburg Trifels','https://burgenlandschaft-pfalz.de/fileadmin/Region_Pfalz/Flyer_zum_Download/Trifels_02_2025_WEB.pdf'],['alleburgen.de: Trifels','https://www.alleburgen.de/bd.php?id=25824'],['Burgenwelt: Burg Trifels','https://www.burgenwelt.org/deutschland/trifels/burgenwelt-trifels-deutschland.pdf']],
  fields:0,soil:{uGrass:'#546b3a',uDry:'#667645',uSoil:'#8a6a58',uRock:'#a07563',uTree:'#3f5a33'},
  level:[[grow(RIDGE,-1.7),(x,z)=>Y(z)-.4],[NOSE,.5],[SLAB,(x,z)=>slab(x,z)-1.6],[MASS,-1.6],[LEDGE,-9.4],[[[-10.8,-36],[-5.4,-36],[-4,-50],[-9.6,-50]],(x,z)=>Math.min(-6,mix(-6,-9.3,step(-42,-50,z)))],low([[1.2,-60.6],[1.2,-75]],2.6,-16.5),low([...EAST],4,-3),low([...WEST],4,-4),low(COURT.slice(1,5),4,-8),low(COURT.slice(4),3,-3.2)],
  clear:(x,z)=>[RIDGE,MASS,LEDGE,ROAD,NOSE,SLAB].some(r=>within(r,x,z))||Math.hypot(x-13,z+58)<5,
  look:{loose:true,wall:['#e6e0d4',6],roof:['#8d5a46',4],openings:(k,ground,data)=>{for(const b of data){const [x,z]=b.foot[0]?.[0]||[b.points[0][0],b.points[0][2]];if(Math.hypot(x,z)<130)b.skip=true}return []}},more
})
