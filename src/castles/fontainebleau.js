import {pave,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Four frames, since the palace grew in four directions:
// W the White Horse and Fountain courts (u to the east, v to the south), N and E the two long sides of the Oval Court, D the
// wing of the Diana Gallery (u to the north). Everything else by points of the map. The White Horse Court lies at 0, the pond at -2.6.
const W=turned(0,0,88.8),N=turned(55,-70,68),E=turned(72,-25,61),D=turned(73,-103,343.8)
const STONE='#ecdcb9',TRIM='#f0e4c8',RENDER='#ead8ab',OCHRE='#e4d0a8',BRICKS='#b88a76',SLATES='#65676a',LEAD='#7f8993',WHITE='#ebe8df',GOLD='#d9ad42',ROUGH='#b9ad95'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-206,-112],[-134,-138],[-108,-152],[-66,-156],[-36,-142],[-36,-106],[-10,-106],[-10,-72],[22,-72],[44,-90],[70,-104],[40,-184],[100,-206],[114,-166],[212,-194],[242,-98],[150,-46],[86,-10],[62,30],[-10,36],[-206,34]]]
const LAWNS=[[-176.6,-85,-135.4,-50.2],[-124,-85,-80.4,-50.2],[-176.6,-37.4,-135.4,-.6],[-124,-37.4,-80.4,-.6]]
const PAVED=[[[-194,-98],[-30,-98],[-30,9],[-194,9]],[[-18,-38],[43,-38],[43,28],[-18,28]],[[54,-60],[70,-30],[128,-62],[118,-94],[60,-70]],[[122,-152],[205,-178],[226,-106],[146,-76]],[[-194,30],[-12,32],[-12,37],[-194,37]]]
const QUAY=Array.from({length:17},(_,i)=>{const a=Math.PI*(1-i/16);return [14+19*Math.cos(a),30.2+12.4*Math.sin(a)]}),NOSE=[[4,41],[4,46.6],[24,46.6],[24,41]]
const POND=[[-4,31],[-5,37],[-14,37],[-25,40],[-36,56],[-62,98],[-118,190],[-134,235],[-134,250],[95,250],[92,230],[61,40],[58.2,24],[40,24],[40,31]]
const story=(name,text)=>({item:{name,text}}),G={cross:[.66],panes:4,rim:0,post:.1,sill:false,ink:WHITE,deep:.3}
const range=(n,a,e)=>Array.from({length:n},(_,i)=>a+i*e),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

function more(k,ground,p,data){
  for(const r of PAVED)pave(data,r,(x,z)=>LAWNS.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))
  k.using({ink:STONE,kind:PLAIN},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#d8cfbc'}),t=tools(k,m,o),plain=o.hip
  // The ridge of hip() must end between corners 3 and 0, and 1 and 2: turn the corners until it does.
  o.hip=(c,r,s,...more)=>{const far=i=>{const q=j=>c[(i+j)%4],d=(p,a,b)=>Math.hypot(p[0]-(a[0]+b[0])/2,p[1]-(a[1]+b[1])/2);return d(r,q(3),q(0))+d(s,q(1),q(2))},i=[0,1,2,3].sort((a,b)=>far(a)-far(b))[0];plain([0,1,2,3].map(j=>c[(i+j)%4]),r,s,...more)}
  for(const part of [louis,gros,queens,horse,horseshoe,gallery,keep,fireplace,golden,oval,ballroom,gate,diane,ministers,offices,grounds])part(k,m,o,t,ground,p)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,cross,lines}=o
  /** A house on a front from a to b, d deep: its ring and its faces front, right, back and left. */
  const body=(a,b,d)=>{const f=face(a,b),q=[f.at(0),f.at(f.long),f.at(f.long,-d),f.at(0,-d)];return {q,d,L:f.long,at:(u,v)=>f.at(u,-v),f:[f,face(q[1],q[2]),face(q[2],q[3]),face(q[3],q[0])]}}
  /** The same in a frame, between two corners. Faces: +v, +u, -v, -u. */
  const B=(Q,u0,v0,u1,v1)=>body(Q.P(u0,v1),Q.P(u1,v1),v1-v0)
  const wall=(b,y0,y1,open=[],ink=STONE,kind=PLAIN,top)=>k.using({ink,kind},()=>k.solid(b.q,y0,y1,{openings:open.flat(9).length?open.filter(x=>x.length):[],top}))
  /** Windows: g small panes and white wood, x a cross of stone, a a round head, d a door. */
  const win=(f,u,y,w,h,s='g')=>s==='x'?cross(f,u,y,w,h,{cross:h>3.6?[.36,.7]:[.6],panes:h>3.6?6:4,rim:.17,post:.15,sill:false}):s==='a'?m.lights(f,u,y,{n:1,w,h,over:false,kind:'round',deep:.3,sill:false,bars:[4,5,WHITE]}):s==='o'?[[f.at(u),y,'round',w,h,1.4,'dark']]:s==='d'?[[f.at(u),y,'rect',w,h,.35,'door']]:s==='s'?[[f.at(u),y,'rect',w,h,.3,'dark']]:cross(f,u,y,w,h,{...G,...h<2.4?{cross:[],panes:3}:{}})
  const row=(f,us,y,w,h,s)=>us.flatMap(u=>win(f,u,y,w,h,s))
  /** Steep hipped roof: a and c how far the ridge ends stand in from the ends. */
  const steep=(b,y,top,a=b.d/2,c=a,own={})=>o.hip(b.q,b.at(a,b.d/2),b.at(b.L-c,b.d/2),y,top,{over:.25,...own})
  const mansard=(q,list)=>m.hood(q,list,{ink:SLATES,kind:SLATE,seams:0})
  /** A chimney of brick, l along the bearing. */
  const chim=([x,z],turn,y0,y1,l=1.8,w=1,{ink=BRICKS,bands=true}={})=>{const g=frame(x,z,turn),q=e=>{const a=l/2+e,b=w/2+e,s=(i,j)=>[g.x+i*g.ux-j*g.uz,g.z+i*g.uz+j*g.ux];return [s(-a,-b),s(a,-b),s(a,b),s(-a,b)]};k.using({ink,kind:BRICK},()=>k.solid(q(0),y0,y1-.35));loose(ink,PLAIN,()=>{k.solid(q(.14),y1-.75,y1-.5);k.solid(q(.2),y1-.35,y1-.1);if(bands)k.solid(q(.08),y0+(y1-y0)*.55,y0+(y1-y0)*.55+.18)});loose('#a87a66',PLAIN,()=>{const n=Math.max(1,Math.round(l/.7));for(let i=0;i<n;i++){const c=(i+.5)/n*l-l/2;k.cone(g.x+c*g.ux,g.z+c*g.uz,.2,.17,y1-.1,y1+.3,6,{under:false})}})}
  /** A dormer: gable 'tri', 'arc' or 'flat'; its front stands on the face f at u. */
  const dormer=(f,u,y,{w=1.9,h=2.4,wide=1.1,high=1.9,top='arc',s='g',ink=TRIM,deep=3.2,kind=PLAIN,rise=top==='tri'?.8:.55,out=0,n=1}={})=>{
    const g=f.part(u-w/2,u+w/2,out),q=g.at,T=y+h,c=w/2,ws=n===2?[w*.27,w*.73]:[c]
    k.using({ink,kind},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.6,T,{under:false,openings:ws.flatMap(v=>win(g,v,y+.2,wide,high,s))}))
    loose(TRIM,PLAIN,()=>{block(g,-.14,w+.14,T,T+.2,.2,-.2);if(top==='tri'){k.polygon([spot(g,-.1,.05,T+.2),spot(g,w+.1,.05,T+.2),spot(g,c,.05,T+rise)]);for(const e of [-.16,w+.16])k.beam(spot(g,e,.05,T+.26),spot(g,c,.05,T+rise+.08),.3,.16)}
      if(top==='arc')for(let i=0;i<4;i++){const e=j=>{const a=Math.PI*(1-j/4);return spot(g,c+Math.cos(a)*(c+.1),.05,T+.18+Math.sin(a)*rise)};k.beam(e(i),e(i+1),.3,.16);k.tri(spot(g,c,.06,T+.1),e(i+1),e(i),[[0,0],[1,0],[0,1]])}})
    loose(SLATES,SLATE,()=>{const R=top==='flat'?.12:rise,a=(e,d,b)=>spot(g,e,-d,b);if(top==='arc'){const pts=[0,1,2,3,4].map(j=>{const r=Math.PI*(1-j/4);return [c+Math.cos(r)*(c+.14),T+.24+Math.sin(r)*R]});for(let i=0;i<4;i++)o.up(a(pts[i][0],0,pts[i][1]),a(pts[i+1][0],0,pts[i+1][1]),a(pts[i+1][0],deep,pts[i+1][1]),a(pts[i][0],deep,pts[i][1]))}else{o.up(a(-.16,0,T+.22),a(c,0,T+R+.1),a(c,deep+1.2,T+R+.1),a(-.16,deep,T+.22));o.up(a(w+.16,0,T+.22),a(c,0,T+R+.1),a(c,deep+1.2,T+R+.1),a(w+.16,deep,T+.22))}})
  }
  /** Panels of brick between the axes us, so that chains of stone remain beside the windows. */
  const panels=(f,edges,y0,y1,e,ink=BRICKS)=>loose(ink,BRICK,()=>{for(let i=0;i<edges.length-1;i++){const a=edges[i]+e,b=edges[i+1]-e;if(b-a>.25)block(f,a,b,y0,y1,.035,-.02)}})
  const cornice=(f,y,h=.5,out=.45)=>lines(f,[[y-h*.9,h*.4,out*.35],[y-h*.45,h*.45,out*.7],[y-.02,.16,out]],{from:-out*.6,to:f.long+out*.6})
  /** Toothed stones beside an opening: s -1 to the left, 1 to the right. */
  const teeth=(f,u,s,y0,y1,ink='#ded0b0')=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=.5,i++){const l=i%2?.3:.52;block(f,s<0?u-l:u,s<0?u:u+l,y,y+.47,.05)}})
  /** A cover of joints, so that dressed stone does not look bare. */
  const courses=(f,y0,y1,e=.62)=>loose('#d2c09a',PLAIN,()=>{for(let y=y0;y<y1;y+=e)block(f,0,f.long,y,y+.05,.018,-.02)})
  /** Rail along the points [x, y, z], leaning where they rise: balusters every `step`. */
  const rail=(pts,{h=.95,step=.42,ink='#cfc3a6',t=.3,n=5,post=true}={})=>loose(ink,PLAIN,()=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],up=(p,d)=>[p[0],p[1]+d,p[2]],l=Math.hypot(b[0]-a[0],b[2]-a[2]),c=Math.max(1,Math.round(l/step));k.beam(up(a,.08),up(b,.08),t,.16);k.beam(up(a,h),up(b,h),t+.06,.18);for(let j=0;j<c;j++){const q=mix(a,b,(j+.5)/c);k.cone(q[0],q[2],.1,.05,q[1]+.14,q[1]+h-.1,n,{under:false,over:false})}}if(post)for(const p of [pts[0],pts.at(-1)])k.box(frame(p[0],p[2],0),.5,.5,p[1]-.1,p[1]+h+.18)})
  /** A covered walk: a slab over the strip between the paths out and back, on columns, with an iron rail. */
  const walk=(out,back,{y=4,every=2.7,cols=true,base=-.6}={})=>{
    k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<out.length-1;i++)k.solid([out[i],out[i+1],back[i+1],back[i]],y,y+.62,{top:['#a9a491',CLOTH]})})
    for(let i=0;i<out.length-1;i++){const a=out[i],b=out[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every));if(cols)loose(TRIM,PLAIN,()=>{for(let j=0;j<=n;j++){const s=Math.min(.94,Math.max(.03,j/n)),t=mix(a,b,s),c=mix(t,mix(back[i],back[i+1],s),.12);k.box(frame(c[0],c[1],0),.62,.62,base,1);k.cone(c[0],c[1],.23,.2,1,y-.5,8);k.cone(c[0],c[1],.2,.38,y-.5,y,8)}})
      loose('#4c5152',IRON,()=>{const c=mix(a,back[i],.06),d=mix(b,back[i+1],.06);for(const h of [.75,1.25,1.6])k.beam([c[0],y+h,c[1]],[d[0],y+h,d[1]],.05);for(let j=0;j<=n;j++){const q=mix(c,d,j/n);k.beam([q[0],y+.6,q[1]],[q[0],y+1.6,q[1]],.05)}})}
  }
  const eye=(f,u,y,r)=>{k.solid([f.at(u-r-.3),f.at(u+r+.3),f.at(u+r+.3,-2),f.at(u-r-.3,-2)],y-r-.4,y+r+.25,{top:[SLATES,SLATE],under:false});loose('#39434b',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,u+Math.cos(i/14*6.2832)*r,.1,y+Math.sin(i/14*6.2832)*r))));loose(TRIM,PLAIN,()=>{const p=i=>spot(f,u+Math.cos(i/14*6.2832)*(r+.14),.12,y+Math.sin(i/14*6.2832)*(r+.14));for(let i=0;i<14;i++)k.beam(p(i),p(i+1),.3,.3);k.beam(spot(f,u-r,.1,y),spot(f,u+r,.1,y),.07);k.beam(spot(f,u,.1,y-r),spot(f,u,.1,y+r),.07)})}
  const point=(x,y,z,h=2,ink=LEAD)=>loose(ink,IRON,()=>{k.cone(x,z,.16,.05,y-.2,y+h*.4,7);k.cone(x,z,.1,.26,y+h*.4,y+h*.55,7);k.cone(x,z,.26,.02,y+h*.55,y+h,7)})
  return {body,B,wall,win,row,steep,mansard,chim,dormer,panels,cornice,courses,rail,walk,eye,point,teeth}
}

/** The brick wing of Louis XV between the White Horse Court and the English garden. */
function louis(k,m,o,t){
  const {lines}=o,part=(u0,u1,n,backs)=>{
    const b=t.B(W,u0,8.7,u1,26.2),e=b.L/n,open=[]
    for(const f of [b.f[0],b.f[2]]){
      const us=range(n,e/2,e),edges=range(n+1,-e/2,e).map((v,i,a)=>i?i===a.length-1?f.long+.6:v:-.6),mids=us.slice(0,-1).map(u=>u)
      open.push(...t.row(f,us,.15,1.7,4.1,'a'),...t.row(f,us,6.1,1.45,3.3),...t.row(f,us,10.7,1.4,2.1))
      const gaps=[-.75,...us,f.long+.75];for(const [y0,y1] of [[.6,4.5],[5.9,9.6],[10.5,12.9]])t.panels(f,gaps,y0,y1,1.12)
      void edges,mids
      lines(f,[[-.4,.5,.12],[4.9,.2,.1],[5.35,.3,.2],[9.9,.24,.16]]);t.cornice(f,14.3)
      us.forEach((u,i)=>{t.dormer(f,u,14.6,{w:1.75,h:1.75,wide:1.05,high:1.5,deep:2.4,out:-.35});if(i%2)t.dormer(f,u,17.6,{w:.8,h:.75,wide:.5,high:.5,top:'flat',ink:LEAD,deep:1.3,out:-2.4,s:'s'})})
    }
    t.wall(b,-1.5,14.3,open)
    const r=t.B(W,u0-3,8.7,u1+3,26.2);t.mansard(r.q,[[-.4,14.3],[3.3,19.1],[8.6,20.7]])
    for(const [u,v,h=23.4] of backs)t.chim(W.P(u,v),88.8,18.5,h,2.1,1.25)
  }
  k.using(story(['Wing of Louis XV','Flügel Ludwigs XV.'],['Jacques-Ange Gabriel built this wing of brick and stone from 1738. The Gallery of Ulysses was pulled down for it.','Jacques-Ange Gabriel baute diesen Flügel aus Backstein und Stein ab 1738. Die Galerie des Odysseus wurde dafür abgerissen.']),()=>{
    part(-111,-49.3,17,[-104,-97,-90,-83,-76,-69,-62,-55].flatMap(u=>[[u,14.8],[u,20]]));part(-181,-125.5,15,[[-171.5,15],[-171.5,20.2],[-164.7,15],[-164.7,20.2],[-178.5,19.8]])
    // The middle with its hipped roof, and the two ends in the west.
    const c=t.B(W,-126,8.2,-111,26.7),co=[];for(const f of [c.f[0],c.f[2]]){const us=[3,7.5,12];co.push(...t.row(f,us,.15,1.7,4.1,'a'),...t.row(f,us,6.1,1.45,3.3),...t.row(f,us,10.9,1.4,2.3));lines(f,[[-.4,.5,.12],[4.9,.2,.1],[5.35,.3,.2],[9.9,.24,.16]]);t.cornice(f,15);for(const u of us)t.dormer(f,u,15.3,{w:1.75,h:1.7,wide:1.05,high:1.45,deep:2.6,out:-.4})}
    t.wall(c,-1.5,15,co);t.mansard(c.q,[[-.4,15],[3,20],[6.8,22.2]]);t.chim(W.P(-123.5,14),358,18,24);t.chim(W.P(-123.5,20.5),358,18,24);t.chim(W.P(-113,14),358,18,24);t.chim(W.P(-113,20.5),358,18,24)
    const w=t.B(W,-189.5,8.7,-181,18.4),wo=[...t.row(w.f[2],[2.1,6.2],.6,1.6,3.6,'a'),...t.row(w.f[2],[2.1,6.2],6.1,1.45,3.3),...t.row(w.f[2],[2.1,6.2],10.7,1.4,2.1)];lines(w.f[2],[[5.35,.3,.2],[9.9,.24,.16]]);t.panels(w.f[2],[-.7,2.1,6.2,9.2],5.9,9.6,1.12);t.panels(w.f[2],[-.7,2.1,6.2,9.2],10.5,12.9,1.12);t.cornice(w.f[2],14.3);t.wall(w,-1,14.3,wo);t.steep(w,14.4,18.8,0,0);for(const u of [2.1,6.2])t.dormer(w.f[2],u,14.6,{w:1.75,h:1.75,wide:1.05,high:1.5,deep:2.4,out:-.35})
    const x=t.B(W,-199.5,3.4,-189.2,15),xo=x.f.flatMap((f,i)=>i===1?[]:[...t.row(f,[f.long*.28,f.long*.72],2.2,1.3,2.6),...t.row(f,[f.long*.28,f.long*.72],6.6,1.3,2.4)]);x.f.forEach(f=>{lines(f,[[5.6,.25,.12]]);t.cornice(f,10.8);t.panels(f,[-.5,f.long*.28,f.long*.72,f.long+.5],2,5,1);t.panels(f,[-.5,f.long*.28,f.long*.72,f.long+.5],6.4,9.4,1)});t.wall(x,0,10.8,xo);t.steep(x,10.9,18.8,5,5)
  })
}

/** The Big Pavilion at the pond and its neighbour. */
function gros(k,m,o,t){
  const {lines,spot}=o,{loose,block}=m
  k.using(story(['Big Pavilion','Gros Pavillon'],['The state apartment by the carp pond, built for Louis XV by the Gabriels in smooth stone.','Das Prunkgemach am Karpfenteich, von den Gabriels für Ludwig XV. in glattem Stein gebaut.']),()=>{
    const e=t.B(W,-49.6,8.4,-34.8,26.9),eo=[]
    for(const f of [e.f[0],e.f[2]]){const us=[2.9,7.4,11.9];eo.push(...t.row(f,us,.1,1.55,4.2,'a'),...t.row(f,us,6.9,1.6,4.2),...t.row(f,us,13.6,1.5,2.9));lines(f,[[-.5,.6,.15],[4.9,.25,.12],[5.8,.45,.28],[12.2,.35,.25],[12.8,.16,.12]]);t.cornice(f,18.9,.7,.6);o.strips(f,[.5,5.15,9.65,14.3],6.4,12.2,{w:.7,out:.1});o.strips(f,[.5,5.15,9.65,14.3],13,18.2,{w:.7,out:.08});t.courses(f,.3,4.8,.55);for(const u of us)t.dormer(f,u,19.5,{w:1.7,h:1.5,wide:1,high:1.2,deep:1.8,out:-.05})}
    t.wall(e,-2,18.9,eo);t.mansard(e.q,[[-.45,19],[2.3,25.2],[6.5,26.4]]);for(const [u,v] of [[-46.5,14],[-46.5,21],[-42,11.5],[-38,14.5],[-38,21.5],[-41.5,24]])t.chim(W.P(u,v),358.8,22,30,1.9,1.1)
    const b=t.B(W,-33.4,9.2,-11.7,30),L=b.L,bo=[]
    for(const f of b.f.slice(0,2)){
      const l=f.long,us=[.12,.31,.5,.69,.88].map(s=>s*l)
      bo.push(...t.row(f,[us[0],us[4]],.7,1.6,3),...t.row(f,us.slice(1,4),0,2.1,4.4,'a'),...t.row(f,us,7,1.6,4),...t.row(f,us,14,1.45,2.5))
      lines(f,[[-1,.6,.2],[5.6,.5,.35],[12.5,.45,.3]]);t.cornice(f,18.9,.8,.65);t.courses(f,.2,5.4,.55);o.strips(f,[.45,l*.215,l*.785,l-.45],6.4,12.5,{w:.75,out:.14});o.strips(f,[.45,l*.215,l*.405,l*.595,l*.785,l-.45],13.1,18,{w:.7,out:.08})
      // Four free columns under a balcony with an entablature.
      const c=f.part(l*.215,l*.785,.95);loose(TRIM,PLAIN,()=>{block(f,l*.2,l*.8,5.55,6.25,1.35,-.1);block(f,l*.2,l*.8,12.1,12.95,1.35,-.1)});m.balustrade(f,l*.215,l*.785,6.25,{h:.85,out:1.2,every:l*.19,pier:.5});for(const s of [0,1/3,2/3,1]){const [x,z]=c.at(.35+s*(c.long-.7));loose(TRIM,PLAIN,()=>{k.column(x,z,.36,6.3,12.1,{n:12})})}
      loose(TRIM,PLAIN,()=>{for(const u of us.slice(1,4))m.arch(f,u,.2,3.4,1.12,.24,.12)})
      m.balustrade(f,.2,l-.2,19.1,{h:1.15,out:.15,every:l*.19,step:.36,pier:.6});const r=f.part(0,l,-1.7);for(const s of [.3,.7])t.eye(r,l*s,24.1,.8);for(const s of [.14,.32,.5,.68,.86])t.dormer(f,l*s,19.4,{w:1.6,h:1.5,wide:.95,high:1,deep:1.8,out:-.8})
    }
    const n=b.f[2],w=b.f[3];bo.push(...t.row(n,[3,7,11,15],7,1.5,4),...t.row(n,[3,7,11,15],14,1.4,2.5));for(const f of [n,w]){lines(f,[[5.6,.5,.35],[12.5,.45,.3]]);t.cornice(f,18.9,.8,.65)}
    t.wall(b,-2.8,18.9,bo);t.mansard(b.q,[[.7,19.1],[3.1,27],[9.6,29.6]]);loose(LEAD,PLAIN,()=>{for(const f of facesOf(grow(b.q,-3.1)))block(f,-.2,f.long+.2,26.8,27.15,.2)})
    for(const [u,v,h] of [[-29,20.5,33],[-24,13,32.5],[-18.5,20.5,32.5],[-24,24.5,32.5],[-16.5,14.5,31.5]])t.chim(W.P(u,v),88.8,25,h,2.3,1.2)
    const j=t.B(W,-35,10.4,-33.2,26);t.wall(j,-2,19);t.chim(W.P(-34.2,14),358.8,18,29,2.4,1);t.chim(W.P(-34.2,23),358.8,18,30.5,2.4,1);void L,spot
  })
}

/** The wing between the two courts, as the Court of the Fountain sees it. */
function queens(k,m,o,t){
  const {lines}=o
  k.using(story(['Wing of the Queen Mothers','Flügel der Königinmütter'],['Three storeys with a row of dormers on the west side of the Court of the Fountain. The chapel of the Trinity continues it to the north.','Drei Geschosse mit einer Reihe Gauben an der Westseite des Brunnenhofs. Nach Norden schließt die Dreifaltigkeitskapelle an.']),()=>{
    const b=t.B(W,-30,-43,-17,10),f=b.f[1],us=range(10,4.4,4.75),open=[...t.row(f,us,.1,1.6,3.7,'a'),...t.row(f,us,5.9,1.4,3.2),...t.row(f,us,10.4,1.4,2.2)]
    lines(f,[[-1.1,.7,.15],[4.5,.35,.22],[9.6,.25,.18]]);t.cornice(f,14.2);t.courses(f,.2,4.3,.55);t.wall(b,-2.5,14.2,open);for(const u of us)t.dormer(f,u,14.5,{w:2,h:2.2,wide:1.2,high:1.8,deep:3})
    o.hip([W.P(-30,10),W.P(-17,10),W.P(-17,-43),W.P(-30,-43)],W.P(-23.6,10),W.P(-23.6,-43),14.2,21.9,{gables:[1,1],over:.2});for(const [v,l] of [[-31,3.6],[-23,4],[-11.5,3.4],[-1,4],[6.5,4]])t.chim(W.P(-22,v),88.8,18,25.8,l,1)
  })
}

/** The front to the Court of the White Horse, from the clock tower to the wing of Louis XV. */
function horse(k,m,o,t){
  const {lines,strips,spot}=o,{loose,block}=m
  // A pavilion with crossed windows between chains of stone and two dormers on a steep roof.
  const pavilion=(b,{y=6.4,c=18.7,top=24.4,ground=true}={})=>{
    const f=b.f[3],l=f.long,us=[l*.27,l*.73],open=[...t.row(f,us,7,1.7,4.8,'x'),...t.row(f,us,13.6,1.7,4.2,'x'),...ground?t.row(f,us,.3,1.5,3.6,'s'):[]]
    for(const i of [0,2]){const g=b.f[i];open.push(...t.row(g,[i?g.long-2.2:2.2],7,1.5,4.6,'x'),...t.row(g,[i?g.long-2.2:2.2],13.6,1.5,4,'x'))}
    for(const g of [b.f[3],b.f[0],b.f[2]]){lines(g,[[-.2,.6,.14],[5.4,.3,.2],[6.1,.3,.24],[12.2,.3,.2],[12.9,.3,.28]]);t.cornice(g,c,.6,.5);for(const e of [0,g.long])for(const [p,q] of [[.4,5.2],[6.6,12],[13.4,c-.7]])m.quoins(g,e,p,q,{ink:'#ddceb0',w:.95,h:.52})}
    strips(f,[l/2-.35,l/2+.35],6.6,12.1,{w:.42});strips(f,[l/2-.35,l/2+.35],13.3,c-.6,{w:.42});t.wall(b,-1.5,c,open);t.mansard(b.q,[[-.4,c],[2.1,top-2.2],[3.5,top]]);for(const u of us)t.dormer(f,u,c+.4,{w:2.3,h:3.3,wide:1.4,high:2.8,top:'tri',s:'x',deep:4.4,ink:'#ded0b0',rise:.9});for(const s of [.4,.6]){const [x,z]=f.at(l*s,-4);t.point(x,top,z,2.2,GOLD)}
  }
  k.using(story(['Court of the White Horse','Hof des Weißen Pferdes'],['The great front of the palace, one pavilion after the other, is named after the statue of a horse that once stood here. Napoleon took leave of his guard here on 20 April 1814, so it is also called the Court of Farewells.','Die große Front des Schlosses, ein Pavillon nach dem anderen. Der Hof heißt nach dem Standbild eines Pferdes, das hier einmal stand. Napoleon nahm hier am 20. April 1814 Abschied von seiner Garde, daher heißt er auch Hof des Abschieds.']),()=>{
    // Organ pavilion with arched windows, clock tower.
    {const b=t.B(W,-38,-103.6,-16.5,-91.8),f=b.f[3],n=b.f[2],e=b.f[1],us=[2.2,5.9,9.6],open=[...t.row(f,us,7,1.7,4.4,'x'),...t.row(f,us,13.4,1.7,4.2,'a'),...t.row(f,us,.6,1.4,2.8),...t.row(n,range(5,2.6,4.1),7,1.6,4.2,'x'),...t.row(n,range(5,2.6,4.1),13.4,1.6,4),...t.row(e,[3,8.8],7,1.6,4.2),...t.row(e,[3,8.8],13.4,1.6,4)]
      for(const g of [f,n,e]){lines(g,[[-.2,.6,.14],[5.4,.3,.2],[6.1,.3,.24],[12.2,.3,.2],[12.9,.3,.28]]);t.cornice(g,18.7,.6,.5);for(const u of [0,g.long])m.quoins(g,u,.4,18,{ink:'#ddceb0',w:.95,h:.56})}strips(f,[4.05,7.75],6.6,12.1,{w:.5});strips(f,[4.05,7.75],13.3,18.1,{w:.5});t.wall(b,-1.5,18.7,open);t.steep(b,18.8,27.8,5.5,4.5);t.dormer(f,5.9,19.2,{w:2.3,h:3.3,wide:1.4,high:2.8,top:'tri',s:'x',deep:4.4});for(const u of [6,12.5])t.dormer(n,u,19.2,{w:2.3,h:3.3,wide:1.4,high:2.8,top:'tri',s:'x',deep:4.4});t.chim(W.P(-33,-98),358.8,24,31,2,1.1);t.chim(W.P(-26.5,-97.5),358.8,24,31,2,1.1);const a=t.B(W,-24,-92.5,-17.3,-88);t.wall(a,-1,19);t.steep(a,19,25,2.2,2.2);t.chim(W.P(-24.5,-94.5),88.8,20,30.5,2.2,1.2)}
    {const b=t.B(W,-38.2,-92.2,-32.2,-86.6),f=b.f[3],l=f.long,open=[...t.row(f,[l/2],1,1.2,3,'d'),...t.row(f,[l/2],7.4,1.1,1.7),...t.row(f,[l/2],13.4,1.1,1.7),...t.row(f,[l/2],17.2,.6,.7,'s'),...t.row(f,[l/2],20,.8,1.1,'s')]
      b.f.forEach(g=>{lines(g,[[5.4,.3,.2],[12.2,.3,.2],[18.6,.3,.2],[22.2,.3,.28]]);t.cornice(g,28.2,.7,.5);for(const u of [0,g.long])m.quoins(g,u,.4,18,{ink:'#ddceb0',w:.8,h:.56})});t.wall(b,-1.5,28.2,open,RENDER)
      const clock=g=>{const c=g.long/2;loose('#f4f1e6',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>spot(g,c+Math.cos(i/20*6.2832)*1.35,.06,25+Math.sin(i/20*6.2832)*1.35))));loose(GOLD,PLAIN,()=>{const p=i=>spot(g,c+Math.cos(i/20*6.2832)*1.45,.07,25+Math.sin(i/20*6.2832)*1.45);for(let i=0;i<20;i++)k.beam(p(i),p(i+1),.16,.16)});loose('#2f3438',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832,q=r=>spot(g,c+Math.cos(a)*r,.09,25+Math.sin(a)*r);k.beam(q(1.05),q(1.28),.08)}k.beam(spot(g,c,.1,25),spot(g,c-.35,.1,25.6),.1);k.beam(spot(g,c,.1,25),spot(g,c+.8,.1,25.5),.08)})};clock(f);clock(b.f[0])
      const [x,z]=W.P(-35.2,-89.4);m.hood(b.q,[[-.3,28.4],[1,29.3],[1.25,30]],{ink:LEAD,kind:PLAIN,seams:0});loose('#3c464b',PLAIN,()=>{for(let i=0;i<8;i++){const a=i/8*6.2832;k.cone(x+Math.sin(a)*1.5,z+Math.cos(a)*1.5,.14,.14,30,33.6,6);const p=j=>[x+Math.sin(a+j*.785)*1.5,33.5,z+Math.cos(a+j*.785)*1.5];k.beam(p(0),p(1),.24,.5)}k.cone(x,z,.5,.75,31.6,32.8,10)});k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,2.1,1.1,33.8,35.3,16);k.cone(x,z,1.1,.35,35.3,37.4,16);k.cone(x,z,.35,.08,37.4,39.4,10)});loose(GOLD,IRON,()=>{k.beam([x,39.3,z],[x,42.4,z],.09);k.beam([x-.5,40.8,z],[x+.5,40.8,z],.07);k.beam([x-.1,42.5,z-.4],[x+.1,42.6,z+.35],.12,.35)})}
    // Low rooms before the chapel, with half-round windows.
    {const b=t.B(W,-38.6,-86.8,-30,-76.8),f=b.f[3],us=[1.9,5,8.1];lines(f,[[-.2,.6,.14],[5.4,.3,.2],[6.1,.3,.24]]);for(const u of us)for(const s of [-1,1])t.teeth(f,u+s*.78,s,.4,4.5);t.wall(b,-1.5,8.3,[...t.row(f,us.slice(0,2),.8,1.5,3.4,'s'),...t.row(f,us.slice(2),.1,1.5,4.1,'d'),...t.row(f,us,6.7,.9,.9,'s')]);m.hood(b.q,[[-.4,8.3],[1.6,9.3]],{ink:LEAD,kind:PLAIN,seams:0})
      const c=t.B(W,-37,-86.8,-28,-76.8),g=c.f[3];t.wall(c,8,12.8,us.flatMap(u=>[[g.at(u),9.9,'round',2.5,1.5,.35,'pane']]));loose(TRIM,PLAIN,()=>{for(const u of us)m.arch(g,u,10,10.1,1.3,.26,.1)});t.cornice(g,12.8);k.using({ink:LEAD,kind:PLAIN},()=>k.solid(c.q,12.8,13))}
    pavilion(t.B(W,-38.7,-77,-29.2,-66.8))
    // The chapel of the Trinity.
    {const b=t.B(W,-31.6,-92,-17.2,-54),f=b.f[3],e=b.f[1],at=v=>v+92,us=[-63.9,-60.5,-57].map(at),ex=range(6,3.5,5.9);t.wall(b,-1.5,13,[...t.row(f,us,7,2.1,4.6),...t.row(e,ex,6.5,2,4.6,'a'),...t.row(e,ex,.6,1.4,2.8)]);lines(f,[[6.1,.2,.14],[12.1,.24,.18]]);strips(f,[-65.6,-62.2,-58.8,-55.4].map(at),6.3,12,{w:.6});t.cornice(f,13);t.cornice(e,13);lines(e,[[5.4,.3,.2]]);o.hip([W.P(-31.6,-54),W.P(-17.2,-54),W.P(-17.2,-92),W.P(-31.6,-92)],W.P(-25.2,-46),W.P(-25.2,-94),13,21.6,{gables:[1,1],over:.25})
      // The gilded crown on the ridge.
      loose(GOLD,PLAIN,()=>{for(let i=0;i<7;i++){const [x,z]=W.P(-25.2,-70.4+i*.6);k.beam([x,21.6,z],[x,22.6+(i%2?.2:.7),z],.12);if(i){const [a,b]=W.P(-25.2,-71+i*.6);k.beam([a,22.3,b],[x,22.3,z],.1)}}})}
    // Middle pavilion with the door above the stairs.
    {const b=t.B(W,-32.3,-54.6,-20,-43.6),f=b.f[3],l=f.long,c=l/2,us=[c-3.3,c,c+3.3],open=[...t.win(f,us[0],6.9,1.5,4.3),...t.win(f,us[2],6.9,1.5,4.3),...t.win(f,c,6.4,1.6,3,'d'),...t.row(f,us,14,1.3,2.9,'x')]
      lines(f,[[12.1,.24,.18],[13,.3,.3]]);t.cornice(f,18.7,.6,.6);for(const i of [0,2])t.cornice(b.f[i],18.7,.6,.6);strips(f,[c-4.8,c-1.65,c+1.65,c+4.8],6.4,12,{w:.55});t.wall(b,-1.5,18.7,open);o.hip(b.q,W.P(-26.2,-47.5),W.P(-26.2,-50.7),18.8,28,{over:.4});for(const u of [us[0],us[2]])t.dormer(f,u,19.2,{w:2.3,h:3.2,wide:1.4,high:2.7,s:'x',deep:4.4,rise:.7});for(const v of [-54,-44.2])t.chim(W.P(-28,v),88.8,19,31,2.3,1)
      loose(TRIM,PLAIN,()=>{block(f,c-1.35,c-.9,6.4,9.6,.22);block(f,c+.9,c+1.35,6.4,9.6,.22);block(f,c-1.6,c+1.6,9.6,9.95,.4);for(let i=0;i<8;i++){const p=j=>{const a=Math.PI*(1-j/8);return spot(f,c+Math.cos(a)*1.5,.25,10+Math.sin(a)*1.4)};k.beam(p(i),p(i+1),.35,.3)}block(f,c-1,c+1,9.95,11,.2);const [x,z]=f.at(c,.25);k.cone(x,z,.45,.3,10.1,11.2,9);block(f,c-1.5,c+1.5,19,20.3,.1,-.5);block(f,c-.9,c+.9,20.3,21,.1,-.4)});for(const v of [-47.5,-50.7]){const [x,z]=W.P(-26.2,v);t.point(x,28,z,3.4)}{const [x,z]=W.P(-26.2,-49.1);loose('#d8d8d4',IRON,()=>k.cone(x,z,.07,.04,28,33.5,6));for(const [i,ink] of ['#3f5b9a','#e9e7e0','#b5413a'].entries())k.using({ink,kind:CLOTH,loose:true},()=>{const a=[x+i*.5,32,z+i*.5],b=[x+i*.5+.5,32,z+i*.5+.5],u=q=>[q[0],q[1]+1.1,q[2]];k.quad(a,b,u(b),u(a));k.quad(b,a,u(a),u(b))})}}
    {const b=t.B(W,-31.4,-44,-24,-32.4),f=b.f[3],us=[4.1,9];t.wall(b,-1.5,13,t.row(f,us,6.9,1.5,4.3));lines(f,[[12.1,.24,.18]]);strips(f,[1.9,6.5,11],6.4,12,{w:.55});t.cornice(f,13);for(const u of us)t.dormer(f,u,13.4,{w:2.2,h:2.7,wide:1.4,high:2.2,s:'x',deep:4,rise:.65,out:-.6})}
    // The slate over the ranges towards the court.
    o.hip([W.P(-31.4,-5),W.P(-20,-5),W.P(-20,-44),W.P(-31.4,-44)],W.P(-24.2,-4),W.P(-24.2,-45),13,21.6,{gables:[1,1],over:.05})
    pavilion(t.B(W,-37.2,-32.6,-28.4,-21.5));t.chim(W.P(-31.5,-33),88.8,16,26.6,2.2,1);t.chim(W.P(-30.8,-13),88.8,15,25.6,2.4,1)
    {const b=t.B(W,-35.6,-21.6,-30,-5.4),f=b.f[3],us=[2.2,6.2,10.2,14.1];t.wall(b,-1.5,13,[...t.row(f,us.slice(0,3),0,2.4,4.3,'o'),...t.row(f,[14.1],.6,1.3,2.4),...t.row(f,us,6.9,1.45,4)],STONE,PLAIN,['#a9a491',CLOTH]);lines(f,[[5.3,.3,.2],[6,.35,.45],[12.1,.24,.18]]);strips(f,[4.2,8.2,12.2],6.4,12,{w:.5});t.cornice(f,13);loose(TRIM,PLAIN,()=>{for(const u of us.slice(0,3))m.arch(f,u,0,3.1,1.25,.25,.12)});for(const u of [2.6,7.2,12])t.dormer(f,u,13.4,{w:2.1,h:2.5,wide:1.3,high:2,s:'x',deep:3,rise:.6,out:-4.4})}
    // Square stair turret and the pavilion with a pyramid.
    {const b=t.B(W,-35.9,-5.5,-29.5,-.4),f=b.f[3];t.wall(b,-1.5,22.4,[...t.row(f,[2.6],.6,1.2,2.6),...t.row(f,[2.6],7,1.2,3.9),...t.row(f,[2.6],14.2,.9,1.9),...t.row(f,[2.6],19.7,1,1.6)]);for(const g of b.f){lines(g,[[5.3,.3,.2],[12.1,.24,.18],[13,.3,.3],[18.6,.4,.35]]);t.cornice(g,22.4,.6,.5)}t.mansard(b.q,[[-.4,22.5],[1,24.6],[2.4,26]]);t.dormer(f,2.6,22.7,{w:1.4,h:1.5,wide:.7,high:1.2,deep:1.8,out:-.3})
      const c=t.B(W,-35.2,-.5,-24,9.6),g=c.f[3],us=[2,5,8];t.wall(c,-1.5,18.7,[...t.row(g,us,.6,1.4,2.8),...t.row(g,us,7,1.3,3.9),...t.win(g,2,14,1.2,3),...t.win(g,5,13.8,1.6,3.6),...t.win(g,8,14,1.2,3)]);lines(g,[[5.3,.3,.2],[6,.35,.3],[12.1,.24,.18],[13,.3,.3]]);strips(g,[.6,3.5,6.5,9.4],6.4,12,{w:.5});strips(g,[.6,3.5,6.5,9.4],13.4,18.1,{w:.5});for(const q of c.f)t.cornice(q,18.7,.6,.5);o.hip(c.q,W.P(-29.6,4.5),W.P(-29.6,4.5),18.8,27.6,{over:.3});t.dormer(g,5,19.2,{w:2.2,h:2.9,wide:1.35,high:2.4,top:'tri',s:'x',deep:4});t.chim(W.P(-25.5,-1),88.8,18,27,2.6,1);t.chim(W.P(-25,8.8),88.8,19,29,3,1)}
  })
}

/** The horseshoe stair: two arms that swing out and in and meet before the door. */
function horseshoe(k,m,o,t){
  const C=-49.1,{loose}=m,OLD='#bcb199'
  // Outer and inner edge of the southern arm: [u, distance from the middle line]; the northern one is its mirror image.
  const outer=[[-55.6,2.6],[-55.4,5.4],[-54.2,7.4],[-52,8.5],[-49.5,8.4],[-47.5,8.2],[-45.5,9.1],[-43,9.4],[-41,9.7],[-39.3,10.7],[-37.3,10.9],[-35.6,10]],inner=[[-51,2.6],[-50.7,3.4],[-50.1,3.8],[-49.4,3.4],[-48.4,3.2],[-46.6,3.6],[-44.6,3.7],[-42.6,3.9],[-40.6,4.9],[-38.6,5.2],[-36.6,4.5],[-35.2,3]]
  const along=(list,s)=>{const x=Math.min(list.length-1.0001,s*(list.length-1)),i=Math.floor(x);return mix(list[i],list[i+1],x-i)},TOP=6.1,n=44
  k.using(story(['Horseshoe Stair','Hufeisentreppe'],['Jean Androuet du Cerceau built it in 1632 for Louis XIII. It replaced a stair of 1559 by Philibert Delorme.','Jean Androuet du Cerceau baute sie 1632 für Ludwig XIII. Sie ersetzte eine Treppe Philibert Delormes von 1559.']),()=>{
    for(const s of [-1,1]){
      const P=([u,d])=>W.P(u,C+s*d);k.using({ink:OLD,kind:ASHLAR},()=>{for(let i=0;i<n;i++){const a=along(outer,i/n),b=along(outer,(i+1)/n),c=along(inner,(i+1)/n),d=along(inner,i/n);k.solid([a,b,c,d].map(P),-.8,.1+TOP*(i+1)/n)}})
      for(const list of [outer,inner]){const pts=Array.from({length:23},(_,i)=>{const [x,z]=P(along(list,i/22));return [x,.15+TOP*i/22,z]});t.rail(pts,{ink:OLD,step:.4,h:.9,t:.34});loose(OLD,PLAIN,()=>{for(const i of [0,6,11,16,22]){const [x,y,z]=pts[i];k.box(frame(x,z,20),.55,.55,y-.2,y+1.2);k.cone(x,z,.12,.3,y+1.2,y+1.4,8);k.cone(x,z,.3,.05,y+1.4,y+1.85,8)}})}
    }
    // The terrace along the front, with a glazed arch under the landing.
    const b=t.B(W,-35.9,-66.9,-31,-32.4),f=b.f[3],c=66.9+C,us=[2.4,5.2,8,27.6,30.4];t.wall(b,-1.5,6.1,[...t.win(f,c,.05,3.4,4.3,'a'),...t.row(f,us.slice(3),.6,2.2,3.6,'a'),...t.row(f,us.slice(0,3),.6,1.7,3.6,'o')],OLD,ASHLAR,['#b5ab96',PAVING]);loose(OLD,PLAIN,()=>{m.arch(f,c,.1,2.7,1.75,.45,.2,14);for(const u of us)m.arch(f,u,.7,3,.95,.2,.1);m.block(f,0,f.long,5.6,6.1,.22)})
    const at=(v,u=-35.6)=>{const [x,z]=W.P(u,v);return [x,6.1,z]};t.rail([at(-66.8),at(C-10)],{ink:OLD});t.rail([at(C+10),at(-32.6)],{ink:OLD});t.rail([at(C-3),at(C+3)],{ink:OLD})
  })
}

/** The gallery of Francis I with the terrace in the Court of the Fountain. */
function gallery(k,m,o,t){
  const {lines,strips}=o,{loose}=m,x=u=>u+18
  k.using(story(['Gallery of Francis I','Galerie Franz’ I.'],['It joined the old castle to the church in the west. The arcade carries a terrace before it.','Sie verband die alte Burg mit der Kirche im Westen. Die Bogenreihe davor trägt eine Terrasse.']),()=>{
    const b=t.B(W,-18,-57.5,43,-44.2),s=b.f[0],n=b.f[2],big=range(7,-11.6,8),small=range(6,-7.6,8),dorm=range(13,-12.6,4.1)
    t.wall(b,-2,11.7,[...t.row(s,small.map(x),5.7,1.4,3.7),...t.row(n,range(13,3.4,4.4),.6,1.5,3.4),...t.row(n,range(13,3.4,4.4),6,1.5,3.6)]);lines(s,[[5.5,.2,.12],[10,.2,.14]]);lines(n,[[4.8,.3,.2]]);t.cornice(s,11.7);t.cornice(n,11.7);t.mansard(b.q,[[-.4,11.7],[3.3,17.6],[6.6,20.8]])
    for(const u of dorm)t.dormer(s,x(u),12,{w:2.2,h:3.2,wide:1.3,high:2.6,deep:2.6,rise:.6});for(const u of range(12,5,4.4))t.dormer(n,u,12,{w:1.9,h:2.4,wide:1.1,high:1.9,deep:2.4});for(const u of [-13,-5,3,11,19,27,35])t.chim(W.P(u,-53.8),88.8,17,22.2,1.5,.9);for(const u of range(12,-13,4.2))t.chim(W.P(u,-49.2),88.8,20,21.8,.8,.8,{bands:false})
    const a=t.B(W,-17.4,-44.3,39,-37.4),f=a.f[0],q=u=>u+17.4;k.using({ink:'#dccba6',kind:ASHLAR},()=>k.solid(a.q,-2,5.4,{top:['#b5ab96',PAVING],openings:[...big.flatMap(u=>[[f.at(q(u)),-1,'round',3,4.7,3.6,'dark']]),...small.flatMap(u=>[[f.at(q(u)),-.2,'round',1.1,2.7,1.2,'dark']])]}))
    loose(TRIM,PLAIN,()=>{for(const u of big)m.arch(f,q(u),-1,2.2,1.55,.3,.14,12);for(const u of small)m.arch(f,q(u),-.2,1.95,.6,.2,.1)});lines(f,[[1.9,.2,.1],[4.7,.7,.25]]);strips(f,small.flatMap(u=>[q(u)-1.35,q(u)+1.35]),-1,4.7,{w:.55,out:.2});m.balustrade(f,0,f.long,5.4,{h:.95,out:-.2,every:4,step:.5})
  })
}

/** The old keep over the Oval Court. */
function keep(k,m,o,t){
  const {lines,strips}=o,{loose}=m
  k.using(story(['Keep','Wohnturm'],['The oldest part. A charter of 1137 names a castle here; its tower kept the outline when Francis I had the palace built anew from 1528. In its oval room Louis XIII was born in 1601.','Der älteste Teil. Eine Urkunde von 1137 nennt hier eine Burg; ihr Turm behielt den Umriss, als Franz I. ab 1528 neu bauen ließ. In seinem ovalen Zimmer wurde 1601 Ludwig XIII. geboren.']),()=>{
    const b=t.B(W,41.5,-59.6,54.4,-46.2),f=b.f[1],c=f.long/2;t.wall(b,-2,19.8,[...t.win(f,c,.1,1.5,3,'d'),...t.win(f,c,7.2,1.6,4.3,'x'),...t.win(f,c,14.6,1.6,3.5,'x'),...t.row(f,[2.8],14.8,.8,1.6,'a'),...t.row(f,[f.long-1.8],14.6,.7,1,'s')],RENDER)
    b.f.forEach(g=>{lines(g,[[6.2,.35,.3],[12.4,.3,.2],[13.4,.3,.25]]);t.cornice(g,19.8,.5,.45);for(const u of [0,g.long])m.quoins(g,u,.4,19,{ink:'#ded0b0',w:1,h:.6})})
    o.hip(b.q,W.P(47.8,-51.4),W.P(47.8,-54.4),19.9,32,{over:.4});t.dormer(f,c,20.2,{w:2.7,h:4.2,wide:1.6,high:3.5,top:'tri',s:'x',deep:4,rise:1});for(const v of [-58.6,-47.2])t.chim(W.P(50,v),358.8,18,32.6,1.3,2.4)
    loose(GOLD,PLAIN,()=>{for(let i=0;i<6;i++){const [x,z]=W.P(47.8,-51.4-i*.6);k.beam([x,32,z],[x,32.9+(i===0||i===5?1.3:i%2?.5:.2),z],.13);if(i){const [p,q]=W.P(47.8,-50.8-i*.6);k.beam([p,32.6,q],[x,32.6,z],.12)}}})
    const [x,z]=W.P(54.2,-46);k.using({ink:STONE,kind:ASHLAR},()=>k.cone(x,z,1.35,1.35,-1,22.4,14));loose(TRIM,PLAIN,()=>{for(const y of [6.2,13.4,22.2])k.cone(x,z,1.5,1.5,y,y+.3,14)});k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,1.7,.05,22.5,27.6,14));t.point(x,27.5,z,1.5)
    void strips
  })
  // The rooms around the west end of the Oval Court.
  k.using(story(['West end of the Oval Court','Westende des Ovalen Hofs'],['The buildings bend, because they stand on the walls of the medieval castle.','Die Bauten knicken ab, weil sie auf den Mauern der mittelalterlichen Burg stehen.']),()=>{
    const ring=[N.P(-5,0),N.P(-5,-18),[40,-81.5],[31,-70.6],[25.6,-64],[26,-58.5],W.P(54,-58)],fs=facesOf(ring),open=[]
    // Ring against the clock: faces that look out to the garden of Diana.
    for(const f of fs)if(f.long>8&&f.n[1]<.2){const n=Math.round(f.long/3.9),us=range(n,f.long/n/2,f.long/n);open.push(...t.row(f,us,.7,1.5,3.3),...t.row(f,us,7,1.5,3.8));lines(f,[[5.4,.3,.2],[12.2,.2,.15]]);t.cornice(f,13.4);for(const u of us)t.dormer(f,u,13.7,{w:2,h:2.6,wide:1.2,high:2.1,top:'tri',deep:3})}
    k.solid(ring,-1,13.4,{openings:open});t.mansard(ring,[[-.3,13.4],[4.3,19.8],[7,20.6]]);const [x,z]=[31.2,-64.8];const tower=round(x,z,5.5,12,15);k.using({ink:STONE,kind:PLAIN},()=>k.solid(tower,-1,14.4,{openings:facesOf(tower).filter(f=>f.n[0]<.3&&f.n[1]<.6).flatMap(f=>[...t.win(f,f.long/2,.7,1.3,3.3),...t.win(f,f.long/2,7,1.3,3.8)])}));loose(TRIM,PLAIN,()=>{for(const y of [5.4,12.2,14.2])k.cone(x,z,5.6,5.6,y,y+.3,28)});k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,5.8,3.6,14.5,18.5,28);k.cone(x,z,3.6,.2,18.5,20.2,28)})
    for(const q of [[47,-70],[49.5,-80],[60,-80]])t.chim(q,68,18.5,24.5,2.4,1.1)
  })
}

/** The wing of the Belle Cheminée with its double ramp, and the pavilion that stands in the pond. */
function fireplace(k,m,o,t){
  const {lines,strips}=o,{loose,block}=m
  k.using(story(['Wing of the Beautiful Fireplace','Flügel des Schönen Kamins'],['Two stairs climb against each other along the front. Primaticcio designed the wing; it is named after a great fireplace of 1599.','Zwei Treppen steigen an der Front gegeneinander an. Primaticcio entwarf den Flügel; er heißt nach einem großen Kamin von 1599.']),()=>{
    const b=t.B(W,43.2,-22,57.4,14),f=b.f[3],e=b.f[1],us=[3.2,8.6,18,27.4,32.8];t.wall(b,-2.5,14.4,[...t.win(f,18,-.9,2.4,4.2,'o'),...t.row(f,us,6.7,1.7,4.6),...t.row(e,range(8,3,4.3),.2,1.5,3.6),...t.row(e,range(8,3,4.3),6.7,1.5,4.2)]);lines(f,[[5.4,.4,.25],[12.2,.25,.2]]);strips(f,[.7,5.9,11.2,13.6,15.6,20.4,22.4,24.7,30.1,35.3],5.8,12.2,{w:.7,out:.16});lines(e,[[5.4,.4,.25],[12.2,.25,.2]]);t.cornice(f,14.4,.7,.6);t.cornice(e,14.4,.7,.6)
    // Niches with figures between the windows, a pediment over the middle.
    for(const u of [13.6,22.4,11.2,24.7].slice(0,2)){const [x,z]=f.at(u,.45);m.figure(x,7.2,z,2.4,{ink:'#d9cdb2',turn:270});loose(TRIM,PLAIN,()=>block(f,u-.7,u+.7,6.7,7.2,.8))}
    loose(TRIM,PLAIN,()=>{const p=(u,y)=>o.spot(f,u,.15,y);block(f,13,23,14.5,16.3,.1,-1);k.polygon([p(12.8,16.3),p(23.2,16.3),p(18,18.6)]);k.beam(p(12.6,16.4),p(18,18.8),.5,.3);k.beam(p(23.4,16.4),p(18,18.8),.5,.3)})
    o.hip([W.P(43.2,14),W.P(57.4,14),W.P(57.4,-22),W.P(43.2,-22)],W.P(50.3,18),W.P(50.3,-24),14.4,22.4,{gables:[1,1],over:.3});for(const u of [4.5,9,27,31.5])t.dormer(f,u,14.8,{w:2.1,h:2.4,wide:1.3,high:1.9,deep:3});for(const u of range(8,3,4.3))t.dormer(e,u,14.8,{w:2.1,h:2.4,wide:1.3,high:1.9,deep:3});t.chim(W.P(53,-17),88.8,18,26,4,1)
    // The ramps: from the middle up to both ends.
    for(const s of [-1,1]){const n=26,v=i=>-4+s*(3.2+i*.5);k.using({ink:'#d6c7a4',kind:ASHLAR},()=>{for(let i=0;i<n;i++)k.solid(W.box(39.4,v(i),43.3,v(i+1)),-2,-.9+6.3*(i+1)/n);k.solid(W.box(39.4,v(n),43.3,v(n)+s*1.4),-2,5.45)});const a=W.P(39.6,v(0)),c=W.P(39.6,v(n)),d=W.P(39.6,v(n)+s*1.3);t.rail([[a[0],-.8,a[1]],[c[0],5.4,c[1]],[d[0],5.45,d[1]]],{step:.5});for(const [q,y] of [[a,-1],[c,4.4]])loose('#8b8f86',PLAIN,()=>{k.box(frame(q[0],q[1],88),1,1,y,y+2.2);k.beam([q[0],y+2.7,q[1]-.6],[q[0],y+2.7,q[1]+.6],.5,.7)})}
  })
  k.using(story(['Pavilion in the pond','Pavillon am Teich'],['The south end of the wing rises straight out of the water of the carp pond.','Das Südende des Flügels steigt gerade aus dem Wasser des Karpfenteichs auf.']),()=>{
    const b=t.B(W,38.4,13,58.6,24.7),open=[];b.f.forEach((f,i)=>{const l=f.long,us=i===2?[]:i?[l*.3,l*.7]:[l*.19,l*.5,l*.81];open.push(...t.row(f,us,.2,1.9,4.7),...t.row(f,us,7,2,4.6));lines(f,[[-1,.4,.25],[5.7,.5,.35],[12.4,.3,.2]]);t.cornice(f,14.5,.8,.7);t.courses(f,-.5,5.5,.6);strips(f,i?[.5,l/2,l-.5]:[.5,l*.345,l*.655,l-.5],6.2,12.4,{w:.8,out:.14});loose(TRIM,PLAIN,()=>{for(let u=.6;u<l;u+=1.5)block(f,u-.2,u+.2,5.2,5.7,.3)});if(i!==2)for(const u of i?[l*.5]:[l*.36,l*.66])t.dormer(f,u,15,{w:1.9,h:2,wide:1.2,high:1.7,deep:2.8,out:-.8})})
    t.wall(b,-5,14.5,open);t.mansard(b.q,[[-.3,14.6],[4.4,21.6],[5.7,22.9]]);t.chim(W.P(43.6,18.6),88.8,18,26.4,1.6,1);t.chim(W.P(45.5,14.5),88.8,18,27.6,3,1.2);t.chim(W.P(53,16),88.8,18,26,2,1)
  })
  // North of it, up to the keep.
  {const a=t.B(W,38.6,-36.4,50.5,-21.2),f=a.f[3],us=[3,7.6,12.2];t.wall(a,-2,14.4,[...t.row(f,us,.2,1.6,3.8,'a'),...t.row(f,us,6.7,1.7,4.6)]);lines(f,[[5.4,.4,.25],[12.2,.25,.2]]);strips(f,[.6,5.3,9.9,14.6],5.8,12.2,{w:.7,out:.16});for(const g of a.f)t.cornice(g,14.4,.7,.6);o.hip([W.P(38.6,-21.2),W.P(50.5,-21.2),W.P(50.5,-36.4),W.P(38.6,-36.4)],W.P(45,-26.5),W.P(45,-31),14.5,23.4,{over:.3});for(const u of us)t.dormer(f,u,14.8,{w:2,h:2.4,wide:1.2,high:1.9,deep:3});t.chim(W.P(48.8,-23.6),358.8,18,26.6,2.4,1);t.chim(W.P(49,-30),358.8,18,26.6,2.4,1)
    const b=t.B(W,40,-46.5,51,-36);t.wall(b,-2,14.4);o.hip([W.P(40,-36),W.P(51,-36),W.P(51,-47),W.P(40,-47)],W.P(45.6,-34),W.P(45.6,-48),14.4,22,{gables:[1,1],over:.2})}
}

/** The Golden Gate: three open halls above each other between two towers. */
function golden(k,m,o,t){
  const {lines,spot}=o,{loose,block}=m
  k.using(story(['Golden Gate','Goldene Pforte'],['Gilles Le Breton built it in 1528 on the site of the medieval gatehouse, for Francis I. It was the main way in until the later 16th century.','Gilles Le Breton baute sie 1528 an der Stelle des mittelalterlichen Torhauses, für Franz I. Bis ins späte 16. Jahrhundert war sie der Haupteingang.']),()=>{
    const b=t.B(W,57.6,-27.5,74.4,-14.4),f=b.f[0],l=f.long,c=l/2,side=[2.7,l-2.7],open=[[f.at(c),-1,'round',4.4,5.6,3.4,'dark'],...t.win(f,c,6.6,4.6,5.2,'a'),[f.at(c),13.9,'round',4.2,5.2,3.4,'stone'],...side.flatMap(u=>[...t.win(f,u,.4,1.3,1.8),...t.win(f,u,4.2,1.4,1.9),...t.win(f,u,7.7,1.5,3),...t.win(f,u,12.9,1.5,2.2),...t.win(f,u,16.6,1.5,2.2)])]
    for(const g of [b.f[1],b.f[3]])open.push(...t.row(g,[4],7.7,1.4,3),...t.row(g,[4],14,1.4,2.6))
    b.f.forEach(g=>{lines(g,[[3,.25,.18],[6.1,.3,.24],[12,.3,.24],[15.4,.2,.14]]);t.cornice(g,20.6,.6,.5);for(const u of [0,g.long])m.quoins(g,u,-.6,19.8,{ink:'#e0cfa8',w:1,h:.6})})
    loose(TRIM,PLAIN,()=>{for(const [y,s,r] of [[-1,2.4,2.2],[6.6,9.5,2.3],[13.9,17,2.1]]){m.arch(f,c,y,s,r,.32,.18,14)}for(const e of [-1,1]){block(f,c+e*3.2-.35,c+e*3.2+.35,-1,20,.16);for(const u of [side[e<0?0:1]])for(const y of [6.3,11,15.1,18.95]){const p=(a,h)=>spot(f,u+a,.14,y+h);k.beam(p(-1.1,0),p(0,.6),.26,.14);k.beam(p(1.1,0),p(0,.6),.26,.14);k.beam(p(-1.1,0),p(1.1,0),.26,.14)}}})
    for(const u of side)for(const y of [.4,4.2,7.7,12.9])for(const s of [-1,1])t.teeth(f,u+s*.95,s,y-.2,y+2.4)
    t.wall(b,-2.5,20.6,open,RENDER)
    // The high middle roof between two lower ones, brick chimneys at the seams.
    const at=(u0,v0,u1,v1)=>t.B(W,u0,v0,u1,v1);t.mansard(at(57.6,-24,62.2,-14.4).q,[[-.3,20.7],[1.3,27.4],[1.9,27.8]]);t.mansard(at(69.8,-24,74.4,-14.4).q,[[-.3,20.7],[1.3,27.4],[1.9,27.8]]);o.hip([W.P(60.4,-14.7),W.P(71.6,-14.7),W.P(71.6,-27.8),W.P(60.4,-27.8)],W.P(66,-20.5),W.P(66,-20.6),20.7,20.8,{ridge:SLATES})
    const h=at(59.6,-28,72.4,-14.6);o.hip(h.q,W.P(63.6,-21.8),W.P(68.6,-21.8),20.8,33.6,{over:.2});t.dormer(f,c,21,{w:3,h:4.2,wide:1.8,high:3.4,top:'tri',s:'x',deep:4,rise:1});for(const u of side)t.dormer(f,u,21,{w:2,h:3,wide:1.2,high:2.3,top:'tri',s:'x',deep:2.4,rise:.7})
    for(const [u,v,y] of [[58,-19,31],[61.4,-22,34.6],[73.4,-18,31],[71.4,-22,31]])t.chim(W.P(u,v),358.8,19,y,2.2,1.2);for(const u of [63.6,68.6]){const [x,z]=W.P(u,-21.8);t.point(x,33.6,z,1.8)}
  })
  // The wing that joins it to the Belle Cheminée.
  const r=[[49,-37],[55.6,-32],[66,-27],[66,-18],[57,-15.6],[49,-15.6]].map(q=>W.P(...q)),f=face(r[5],r[4]),g=face(r[2],r[1]);k.solid(r,-2,14.6,{openings:[...t.row(f,[4],.4,1.5,3.6),...t.row(f,[4],6.8,1.5,4),...t.row(g,[3,7.6],6.8,1.5,4.2,'x')]});for(const q of [f,g]){lines(q,[[5.4,.4,.25]]);t.cornice(q,14.6)}o.hip([r[5],r[3],r[2],r[1]],W.P(49,-26),W.P(64,-22.5),14.6,20.6,{gables:[0,1],over:.2});for(const u of [3,7.6])t.dormer(g,u,15,{w:2.2,h:3.2,wide:1.4,high:2.7,top:'tri',s:'x',deep:3.4,rise:.8});t.chim(W.P(57,-21),70,18,25.5,2.6,1.1)
}

/** The north side of the Oval Court, with the covered walk and Serlio's porch. */
function oval(k,m,o,t){
  const {lines,strips,spot}=o,{loose,block}=m
  k.using(story(['Oval Court','Ovaler Hof'],['The heart of the palace since the Middle Ages, built anew for Francis I from 1528. Columns carry a walk around it, a porch once opened the great stair. Henry IV opened the court to the east.','Seit dem Mittelalter das Herz des Schlosses, ab 1528 für Franz I. neu gebaut. Säulen tragen ringsum einen Gang, ein Vorbau öffnete einst die große Treppe. Heinrich IV. öffnete den Hof nach Osten.']),()=>{
    const b=t.B(N,-5,-17.6,64,0),f=b.f[0],n=b.f[2],q=u=>u+5,D1=[5.8,10.6,16,21.5,38.4,47,51,55,58.6],first=[1,5.6,10.4,14.6,19.6,37,41.4,45.6,49.6,53.6,57.4,61],open=[...t.row(f,first.map(q),7.2,1.6,4.4),...t.row(f,first.filter(u=>u<20||u>36).map(q),.4,1.5,3,'g'),...t.row(f,first.slice(0,5).map(q),5.4,1.4,.75,'s')]
    for(const u of [26,28.2,30.4])open.push(...t.win(f,q(u),7.1,1.4,3.7));const nu=range(10,3,3.7).map(u=>69-u),ne=range(4,50,3.8).map(u=>69-u-0);open.push(...t.row(n,nu,.6,1.5,3.4),...t.row(n,nu,7.2,1.5,4))
    lines(f,[[6.3,.35,.3],[12.2,.25,.18]]);strips(f,first.slice(0,-1).map((u,i)=>q((u+first[i+1])/2)).filter(u=>u<q(23)||u>q(35)),6.7,12.2,{w:.55,out:.16});lines(n,[[5.6,.3,.2]]);t.cornice(f,13.4);t.cornice(n,13.4);t.wall(b,-1,13.4,open,RENDER);t.mansard(t.B(N,-8,-17.6,66,0).q,[[-.3,13.4],[4.6,20],[8.4,20.7]])
    for(const u of D1)t.dormer(f,q(u),13.8,{w:2.6,h:3.5,wide:1.7,high:3,top:'tri',s:'x',deep:3.6,rise:1,ink:'#e2d1a8'});t.dormer(f,q(28.2),13.8,{w:4.8,h:4,wide:1.8,high:3.4,top:'tri',s:'x',deep:3.8,rise:1.5,ink:'#e2d1a8',n:2});for(const u of nu)t.dormer(n,u,13.8,{w:2,h:2.6,wide:1.2,high:2.1,top:'tri',deep:3});void ne;
    // Chimneys, some with bundled shafts and panels of stone.
    [[2.5,-3],[16.5,-3],[26.5,-2.8,1],[34.6,-3,1],[45,-3.2],[53,-3.4,1],[1,-14],[13,-14],[24.6,-14]].forEach(([u,v,fine])=>{const [x,z]=N.P(u,v);t.chim([x,z],v<-9?68:338,16.5,25,fine?1.5:2.2,fine?1.5:1.1);if(fine)loose('#e6d8b8',PLAIN,()=>{const g=t.B(N,u-.75,v-.75,u+.75,v+.75);for(const h of g.f){block(h,.45,1.05,18.4,20.4,.05);block(h,.45,1.05,21.4,23.8,.05)}loose(BRICKS,PLAIN,()=>{for(const [a,c] of [[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]]){const [x,z]=N.P(u+a,v+c);k.cone(x,z,.16,.16,18,24.2,6)}})})})
    // Porch of two storeys, each with three arches.
    const p=t.B(N,23.6,-.1,33,4.4),g=p.f[0],l=g.long,c=l/2,po=[...[1.9,l-1.9].flatMap(u=>[[g.at(u),0,'round',1.5,3.6,2.6,'dark'],[g.at(u),6.7,'round',1.5,3.4,2.2,'dark']]),[g.at(c),0,'round',2.3,4.1,2.6,'dark'],[g.at(c),6.7,'round',2.2,3.8,2.2,'dark']];for(const h of [p.f[1],p.f[3]])po.push([h.at(2.4),0,'round',1.5,3.6,2.6,'dark'],[h.at(2.4),6.7,'round',1.5,3.4,2.2,'dark']);k.using({ink:'#dfd2b3',kind:PLAIN},()=>k.solid(p.q,-1,11.4,{openings:po,top:['#8f979d',CLOTH]}));for(const h of [g,p.f[1],p.f[3]]){lines(h,[[4.9,.4,.3],[6,.3,.24],[10.9,.5,.4]]);const us=h===g?[.45,3.05,l-3.05,l-.45]:[.45,h.long-.45];strips(h,us,0,4.9,{w:.55,out:.3});strips(h,us,6.4,10.9,{w:.5,out:.28})}
    t.walk([N.P(-1,3.2),N.P(23.6,3.1)],[N.P(-1,0),N.P(23.6,0)]);t.walk([N.P(33,3.1),N.P(66,3)],[N.P(33,0),N.P(66,0)])
    t.walk([W.P(66,-29.4),W.P(58.4,-32.6),W.P(55.4,-37),W.P(53.6,-43.6),W.P(56,-47),W.P(56,-60),N.P(-1,3.2)],[W.P(66,-26.8),W.P(56.4,-31),W.P(52.8,-36),W.P(51,-43.4),W.P(54,-47),W.P(54,-59),N.P(-1,0)]);const s=[W.P(50,-48),W.P(53.2,-37),W.P(56,-32)];k.solid([W.P(47,-48),...s,W.P(50,-26),W.P(46,-34)],-1,14.4,{openings:t.row(face(s[1],s[0]),[3,8],7.2,1.5,4.2,'x')});t.cornice(face(s[1],s[0]),14.4);for(const u of [3,8])t.dormer(face(s[1],s[0]),u,14.7,{w:2.2,h:3.2,wide:1.4,high:2.7,top:'tri',s:'x',deep:3,rise:.8})
    // Pavilion at the east end.
    const e=t.B(N,62.4,-14.8,73.6,.4),eo=[];e.f.forEach((h,i)=>{const l=h.long,us=i%2?[l*.2,l*.5,l*.8]:[l*.27,l*.73];eo.push(...t.row(h,us,.5,1.4,3,i===0?'s':'g'),...t.row(h,us,7.2,1.35,3.9),...t.row(h,us,13.8,1.35,3.9));lines(h,[[6,.4,.32],[12.4,.4,.32]]);t.cornice(h,19.5,.7,.6);strips(h,[.45,...i%2?[l*.35,l*.65]:[l/2],l-.45],6.6,12.2,{w:.6,out:.13});strips(h,[.45,...i%2?[l*.35,l*.65]:[l/2],l-.45],13,18.7,{w:.6,out:.13});if(i<3)for(const u of us.slice(0,2))t.dormer(h,u,19.9,{w:1.7,h:2.6,wide:.9,high:1.9,top:'tri',s:'a',deep:2.6,rise:.6})});t.wall(e,-1,19.5,eo,RENDER);o.hip([N.P(62.4,.4),N.P(73.6,.4),N.P(73.6,-14.8),N.P(62.4,-14.8)],N.P(68,-5.5),N.P(68,-9.5),19.6,28.6,{over:.4});for(const [u,v] of [[64,-2],[65,-10],[70.5,-12.5]])t.chim(N.P(u,v),338,19,30.5,2.3,1.1);void spot
  })
}

/** The ballroom of Henry II, the chapel of Saint Saturnin and the pavilion of the Dauphin. */
function ballroom(k,m,o,t){
  const {lines,strips}=o,{loose,block}=m
  k.using(story(['Ballroom','Ballsaal'],['Begun under Francis I and finished for Henry II by Philibert Delorme. Its ten great windows look to the Oval Court and to the parterre.','Unter Franz I. begonnen und für Heinrich II. von Philibert Delorme vollendet. Seine zehn großen Fenster blicken in den Ovalen Hof und auf das Parterre.']),()=>{
    const b=t.B(E,3,-6.6,61,9.5),s=b.f[0],n=b.f[2],q=u=>u-3,r=u=>61-u,bays=range(5,10.9,5.75),east=[51.6,56.6],open=[]
    for(const [f,x] of [[s,q],[n,r]]){
      const all=f===s?[...bays,...east]:[...bays,39.7,45.4,...east];open.push(...bays.flatMap(u=>[...t.win(f,x(u),-.4,3.1,4.9,'a'),...t.win(f,x(u),6.7,3.3,6.1,'a')]),...all.filter(u=>!bays.includes(u)).flatMap(u=>[...t.win(f,x(u),.4,1.8,3.6,'a'),...t.win(f,x(u),6.9,2.4,5.3,'a')]))
      lines(f,[[-1.1,.5,.2],[5.3,.35,.3],[6.1,.25,.2],[14,.25,.2]]);t.cornice(f,15.2,.8,.6);m.balustrade(f,0,f.long,15.3,{h:.7,every:5.75,step:.55,out:.1,ink:'#d9ccac'})
      loose(TRIM,PLAIN,()=>{for(const u of bays){m.arch(f,x(u),-.4,2.95,1.6,.28,.14);m.arch(f,x(u),6.7,11.15,1.7,.34,.16,12)}});const piers=[...bays.map(u=>u-2.9),bays[4]+2.9];strips(f,piers.map(x),5.7,14,{w:.8,out:.3});loose('#cdbf9d',PLAIN,()=>{for(const u of piers)block(f,x(u)-.55,x(u)+.55,-1.5,5.3,.5,-.1,.75)})
    }
    k.using({ink:'#e3d3ad',kind:PLAIN},()=>k.solid(b.q,-2.6,15.2,{openings:open}));o.hip(t.B(E,3,-6.6,38,9.5).q,E.P(3,1.5),E.P(38,1.5),15.4,20.4,{gables:[1,1],over:-.3});o.hip(t.B(E,48,-6.6,61,9.5).q,E.P(48,1.5),E.P(61,1.5),15.4,20.4,{gables:[1,1],over:-.3});for(const [u,v] of [[38.5,2.5],[49.5,-1],[55,6.5]])t.chim(E.P(u,v),v===6.5?61:331,15.5,25,2.6,1.2)
  })
  k.using(story(['Chapel of Saint Saturnin','Kapelle Saint-Saturnin'],['Two chapels above each other: the lower one for the household, the upper one for the king. A white lantern stands on the dome.','Zwei Kapellen übereinander: unten für das Gefolge, oben für den König. Auf der Kuppel steht eine weiße Laterne.']),()=>{
    const ring=[[37.4,-6.4],[37.4,11.2],[40.6,14.9],[46.2,14.9],[49.2,11.2],[49.2,-6.4]].map(q=>E.P(...q)),fs=[face(ring[1],ring[2]),face(ring[2],ring[3]),face(ring[3],ring[4])];k.using({ink:'#ddcfad',kind:PLAIN},()=>k.solid(ring,-2.6,16.6,{openings:fs.flatMap(f=>[...t.win(f,f.long/2,.2,1.5,3.8,'a'),...t.win(f,f.long/2,7,1.7,5.2,'a')])}))
    for(const f of [...fs,face(ring[0],ring[1]),face(ring[4],ring[5])]){lines(f,[[5.3,.35,.3],[14,.25,.2]]);t.cornice(f,16.6,.7,.5);strips(f,[.4,f.long-.4],5.7,14,{w:.6,out:.25})}m.hood(ring,[[-.4,16.6],[2.4,18.6],[5,19.7]],{ink:'#8d9298',kind:PLAIN,seams:0})
    const [x,z]=E.P(47.2,-1.6),[a,c]=E.P(40.9,-1.6);k.using({ink:'#efeadb',kind:PLAIN},()=>{k.cone(x,z,2.5,2.4,16,20.4,8);k.cone(x,z,1.9,1.9,20.4,22.8,8);k.cone(x,z,1.15,1.1,23.6,26,8);k.cone(a,c,1.8,1.8,16,19.4,16)});loose('#f4f0e4',PLAIN,()=>{k.cone(x,z,2.8,2.8,20.1,20.5,8);for(let i=0;i<8;i++){const e=(i+.5)/8*6.2832;k.cone(x+Math.sin(e)*2.1,z+Math.cos(e)*2.1,.16,.14,20.5,22.7,6);k.cone(x+Math.sin(e)*1.25,z+Math.cos(e)*1.25,.12,.1,23.6,25.8,6)}k.cone(x,z,2.35,2.35,22.7,23.1,8);k.cone(x,z,2.2,1.3,23.1,23.7,8);k.cone(x,z,1.5,1.5,25.9,26.2,8);k.cone(x,z,1.4,.9,26.2,27,8);k.cone(x,z,.9,.2,27,27.6,8)});loose('#3b454d',GLASS,()=>{for(let i=0;i<8;i++){const e=i/8*6.2832+.3927,f=(r,y0,y1,w)=>{const p=(s,y)=>[x+Math.sin(e)*r+Math.cos(e)*s*w,y,z+Math.cos(e)*r-Math.sin(e)*s*w];k.quad(p(-1,y0),p(1,y0),p(1,y1),p(-1,y1))};f(1.8,20.8,22.4,.42);f(1.1,23.9,25.6,.24)}});loose(GOLD,IRON,()=>{k.beam([x,27.5,z],[x,29.6,z],.09);k.beam([x-.4,28.9,z],[x+.4,28.9,z],.08)});loose('#8d9298',PLAIN,()=>{for(let i=0;i<4;i++){const s=j=>j/4*Math.PI/2;k.cone(a,c,1.95*Math.cos(s(i)),1.95*Math.cos(s(i+1))+.02,19.4+1.7*Math.sin(s(i)),19.4+1.7*Math.sin(s(i+1)),16)}})
  })
  k.using(story(['East pavilion','Ostpavillon'],['The end of the ballroom side, opposite its twin across the gate.','Das Ende der Ballsaalseite, gegenüber seinem Zwilling jenseits des Tors.']),()=>{
    const e=t.B(E,59.6,-7.6,70.4,8.8),eo=[];e.f.forEach((h,i)=>{const l=h.long,us=i%2?[l*.2,l*.5,l*.8]:[l*.27,l*.73];eo.push(...t.row(h,us,.5,1.4,3),...t.row(h,us,7.2,1.35,3.9),...t.row(h,us,13.8,1.35,3.9));lines(h,[[-1.4,.5,.2],[6,.4,.32],[12.4,.4,.32]]);t.cornice(h,19.5,.7,.6);const at=[.45,...i%2?[l*.35,l*.65]:[l/2],l-.45];strips(h,at,6.6,12.2,{w:.6,out:.13});strips(h,at,13,18.7,{w:.6,out:.13});if(i!==3)t.dormer(h,l/2,19.9,{w:2.2,h:3.6,wide:1.2,high:2.8,top:'arc',s:'a',deep:3,rise:.7})});t.wall(e,-3,19.5,eo);o.hip([E.P(59.6,8.8),E.P(70.4,8.8),E.P(70.4,-7.6),E.P(59.6,-7.6)],E.P(65,3),E.P(65,-2),19.6,28.4,{over:.4});for(const [u,v] of [[60.4,5.5],[62,-5],[63.4,1.5]])t.chim(E.P(u,v),331,17,31,2.4,1.2);const w=t.B(E,59.4,8.7,67.4,18);t.wall(w,-3,3.9,[],'#cfc2a2',ASHLAR,['#a9a491',CLOTH])
  })
}

/** The gate of the Baptistery with its dome, between two walls with walks. */
function gate(k,m,o,t){
  const {lines,strips,spot}=o,{loose,block}=m,a=N.P(68,1.2),z=E.P(65.6,-7.4),all=face(a,z),L=all.long,c=all.part(14.4-6.3,14.4+6.3),f=c
  k.using(story(['Gate of the Baptistery','Tor der Taufe'],['Henry IV had this gate built when he opened the Oval Court to the east. It is named after the christening of his son, the later Louis XIII, on 14 September 1606.','Heinrich IV. ließ dieses Tor bauen, als er den Ovalen Hof nach Osten öffnete. Es heißt nach der Taufe seines Sohnes, des späteren Ludwig XIII., am 14. September 1606.']),()=>{
    const b=t.body(f.at(0),f.at(12.6),6),C=6.3,S='#dfd2b0';const through=g=>[[g.at(C),-.3,'round',2.9,4.4,2.9,'dark'],...[-1,1].map(s=>[g.at(C+s*3.9),-.3,'rect',1.25,2.7,1.2,'dark'])]
    // Two halves with an open way between them, a vault above.
    k.using({ink:S,kind:ASHLAR},()=>{for(const s of [0,1]){const q=s?[[C+1.45,0],[12.6,0],[12.6,6],[C+1.45,6]]:[[0,0],[C-1.45,0],[C-1.45,6],[0,6]],g=s?face(f.at(C+1.45),f.at(12.6)):face(f.at(0),f.at(C-1.45)),h=b.f[2],u=s?2.45:2.4;k.solid(q.map(([x,y])=>f.at(x,-y)),-1,6,{openings:[[g.at(u),-.3,'rect',1.25,2.7,1.4,'dark'],[h.at(s?2.4:12.6-2.4),-.3,'rect',1.25,2.7,1.4,'dark']]})}})
    k.using({ink:S,kind:PLAIN},()=>{const y=2.9,n=12;for(const [q,e] of [[f,0],[b.f[2],0]]){const g=q.frame(C,-.4),h=[[-1.46,y],...Array.from({length:n+1},(_,i)=>[-1.45*Math.cos(i/n*Math.PI),y+1.45*Math.sin(i/n*Math.PI)]),[1.46,y],[1.46,6],[-1.46,6]];void e;k.plate(g,h.slice(1,-3).reverse().concat([[-1.46,6],[1.46,6]]).reverse(),[],.8)}k.solid([f.at(C-1.5),f.at(C+1.5),f.at(C+1.5,-6),f.at(C-1.5,-6)],4.5,6)})
    for(const g of [f,b.f[2]]){lines(g,[[-.4,.6,.2],[4.8,.25,.16],[5.4,.3,.3],[5.7,.3,.5]]);strips(g,[.55,3.75,8.85,12.05],-.2,4.8,{w:.62,out:.2});loose(TRIM,PLAIN,()=>{m.arch(g,C,-.3,2.9,1.5,.34,.24,12);for(const s of [-1,1]){const u=C+s*3.9;m.arch(g,u,3.65,3.65,.52,.22,.14,14,0,360);const [x,y]=g.at(u,.18);k.cone(x,y,.3,.16,3.25,3.6,8);k.cone(x,y,.17,.2,3.6,3.95,8);block(g,u-.8,u+.8,2.45,2.7,.14)}})}
    // Outside, four round columns of rough drums carry the cornice.
    {const g=b.f[2];k.using({ink:'#d3c6a3',kind:PLAIN},()=>{for(const s of [-1,1]){for(const d of [2.55,5.75]){const [x,z]=g.at(C+s*d,.75);for(let i=0;i<5;i++)k.cone(x,z,i%2?.4:.5,i%2?.4:.5,-.4+i*1.02,.62+i*1.02,12)}m.block(g,C+s*4.15-2.2,C+s*4.15+2.2,4.7,5.9,1.3)}})}
    // The open arch above, with a gable and scrolls.
    const up=t.body(f.at(C-3.2,-.3),f.at(C+3.2,-.3),5.4),R=2.15,g0=up.f[0],n=14;for(const [q,s] of [[up.f[0],0],[up.f[2],1]]){const e=q.frame(3.2,-.35),arch=Array.from({length:n+1},(_,i)=>[R*Math.cos(i/n*Math.PI),8.1+R*Math.sin(i/n*Math.PI)]);k.using({ink:S,kind:PLAIN},()=>k.plate(e,[[-3.2,6],[-R,6],...[...arch].reverse(),[R,6],[3.2,6],[3.2,11],[-3.2,11]],[],.7));void s
      loose(TRIM,PLAIN,()=>{m.arch(q,3.2,6,8.1,R,.32,.16,14);const p=(u,y)=>spot(q,3.2+u,.2,y);block(q,-.3,6.7,10.7,11,.45);k.polygon([p(-3.4,11),p(3.4,11),p(0,12.7)]);k.beam(p(-3.7,11.05),p(0,12.85),.7,.24);k.beam(p(3.7,11.05),p(0,12.85),.7,.24);k.cone(...q.at(3.2,.25),.55,.4,10.6,12.1,9);for(const s of [-1,1]){m.block(q,3.2+s*2.72-.36,3.2+s*2.72+.36,6,10.7,.14);k.beam(p(s*.7,11),p(s*2,10.2),.4,.45);k.beam(p(s*1.1,11.4),p(s*2.2,10.7),.3,.3)}})}
    k.using({ink:S,kind:PLAIN},()=>{for(const u of [0,5.7])k.solid([g0.at(u),g0.at(u+.7),g0.at(u+.7,-5.4),g0.at(u,-5.4)],6,11)});k.using({ink:'#cf9a78',kind:BRICK},()=>{for(let i=0;i<n;i++){const p=(j,d)=>{const a=j/n*Math.PI,[x,z]=g0.at(3.2+Math.cos(a)*(R+.02),-d);return [x,8.1+Math.sin(a)*(R+.02),z]};k.quad(p(i,.6),p(i+1,.6),p(i+1,4.8),p(i,4.8));k.quad(p(i+1,.6),p(i,.6),p(i,4.8),p(i+1,4.8))}})
    loose(S,PLAIN,()=>{for(const g of [f,b.f[2]])for(const s of [-1,1]){const p=(u,y,d)=>spot(g,C+s*u,-d,y);for(let i=0;i<6;i++){const c=j=>[5.2-2*Math.sin(j/6*1.5708),6.7+1.9*(1-Math.cos(j/6*1.5708))],[a,b]=c(i),[e,h]=c(i+1),q=[p(a,6,.5),p(e,6,.5),p(e,h,.5),p(a,b,.5)];k.quad(...s>0?q.reverse():q);const w=[p(a,b,.2),p(e,h,.2)];k.beam(...w,.5,.2)}block(g,C+s*5.55-.4,C+s*5.55+.4,6,7.3,-.1,-.9)}})
    k.using({ink:'#cfc2a0',kind:PLAIN},()=>k.solid(up.q,11,11.25));m.hood(up.q,[[-.1,11.25],[.25,12.3],[.9,13.2],[1.8,13.8],[2.4,14]],{ink:SLATES,kind:SLATE,seams:0});const [x,y]=f.at(C,-3);loose(GOLD,PLAIN,()=>{for(let i=0;i<6;i++){const e=i/6*6.2832;k.cone(x+Math.sin(e)*.6,y+Math.cos(e)*.6,.09,.08,14,15,6)}k.cone(x,y,.85,.8,13.9,14.1,12);k.cone(x,y,.78,.85,15,15.15,12)});loose(SLATES,PLAIN,()=>{k.cone(x,y,.85,.4,15.15,15.6,12);k.cone(x,y,.4,.1,15.6,15.8,12)});t.point(x,15.8,y,1.2)
    // Walls beside it, open balustrades on their walks.
    for(const [u0,u1] of [[0,8.1],[20.7,L]]){const g=all.part(u0,u1);k.using({ink:'#d8cba9',kind:ASHLAR},()=>k.solid([g.at(0,-2.6),g.at(g.long,-2.6),g.at(g.long,-3.2),g.at(0,-3.2)],-1,4));t.walk([g.at(0),g.at(g.long)],[g.at(0,-3.2),g.at(g.long,-3.2)],{y:4});loose(TRIM,PLAIN,()=>{block(g,0,g.long,5.7,5.9,-2.6,-3.1);for(let u=.5;u<g.long;u+=1.1){block(g,u-.12,u+.12,4.6,5.7,-2.7,-3);block(g,u-.4,u+.4,5.1,5.3,-2.7,-3)}})}
    void through,L
  })
}

/** The Diana Gallery and the Court of the Princes. */
function diane(k,m,o,t){
  const {lines,strips}=o
  k.using(story(['Diana Gallery','Dianagalerie'],['Built for Henry IV around 1600 along the garden of Diana. At about 80 metres it is the longest room of the palace.','Für Heinrich IV. um 1600 am Garten der Diana gebaut. Mit rund 80 Metern ist sie der längste Raum des Schlosses.']),()=>{
    const b=t.B(D,-4,0,72,17.5),w=b.f[2],e=b.f[0],us=range(18,3.2,4.1),open=[...us.flatMap((u,i)=>t.win(w,u,i%2?.6:.2,i%2?1.5:2.3,i%2?3.2:4.1,'a')),...t.row(w,us,6.4,1.5,3.9),...t.row(e,range(13,10,4.6),.6,1.5,3.4),...t.row(e,range(13,10,4.6),6.4,1.5,3.9)]
    for(const f of [w,e]){lines(f,[[-.3,.5,.15],[5.2,.35,.25],[11,.2,.15]]);t.cornice(f,12.5,.7,.5)}const gaps=[-.8,...us,w.long+.8];t.panels(w,gaps,.8,4.8,1.35);t.panels(w,gaps,6.2,10.6,1.15);strips(w,us.slice(0,-1).map(u=>u+2.05),5.7,11,{w:.5,out:.12});t.wall(b,-1,12.5,open);t.mansard(t.B(D,-8,0,76,17.5).q,[[-.35,12.5],[3.6,17.4],[8.5,19.1]]);us.forEach((u,i)=>{t.dormer(w,u,12.8,{w:2,h:2.5,wide:1.2,high:2,top:i%2?'arc':'tri',deep:3,ink:'#e6d6b2'})})
    for(const [u,v] of [[10,4],[31,4],[38,13],[52,4],[62,6.5]])t.chim(D.P(u,v),343.8,16.5,21.4,1.8,1)
    // The range on the east and the one that closes the court in the north.
    const r=t.B(D,0,36,74,46.6);for(const f of [r.f[0],r.f[2]]){lines(f,[[5,.25,.16]]);t.cornice(f,10.4)}t.wall(r,-1.5,10.4,[r.f[0],r.f[2]].flatMap(f=>[...t.row(f,range(17,3.4,4.2),.7,1.35,2.8),...t.row(f,range(17,3.4,4.2),6,1.35,2.8)]));t.steep(r,10.5,15.6,0,0,{gables:[1,1]});for(const f of [r.f[0],r.f[2]])for(const u of range(9,3.4,8.4))t.dormer(f,u,10.7,{w:1.7,h:1.9,wide:1,high:1.5,top:'tri',deep:2.6});for(const u of [28,36,44,50])t.chim(D.P(u,41.3),343.8,14,18.6,2.4,1)
    const n=t.B(D,70,-5.5,82,48),nu=range(12,3.2,4.3);for(const f of n.f){lines(f,[[5.4,.25,.16]]);t.cornice(f,11.4)}t.wall(n,-1.5,11.4,[...t.row(n.f[1],nu,.7,1.4,3),...t.row(n.f[1],nu,6.4,1.4,3),...t.row(n.f[2],[3.5,8.5],.7,1.4,3),...t.row(n.f[2],[3.5,8.5],6.4,1.4,3)]);const at=(u,v)=>D.P(u,v);o.hip([at(82,48),at(82,-5.5),at(70,-5.5),at(70,48)],at(76,42),at(76,0),11.5,17.3,{over:.3});for(const u of range(6,5.3,8.6))t.dormer(n.f[1],u,11.7,{w:1.8,h:2.1,wide:1.1,high:1.7,top:'tri',deep:2.6})
  })
}

/** The low brick wing on the north side of the White Horse Court, with the tennis court. */
function ministers(k,m,o,t){
  const {lines}=o,{loose,block}=m
  k.using(story(['Wing of the Ministers','Flügel der Minister'],['The low side of the court: brick, plaster and dormers under round gables.','Die niedrige Seite des Hofs: Backstein, Putz und Gauben unter runden Giebeln.']),()=>{
    const house=(a,b,d,n,{y=8.1,top=14,back=true}={})=>{const h=t.body(a,b,d),f=h.f[0],e=h.L/n,us=range(n,e/2,e),open=t.row(f,us,2.3,1.35,2.9);if(back)open.push(...t.row(h.f[2],us,2.4,1.3,2.7));t.panels(f,[-.6,...us,h.L+.6],1.6,5.6,1.05);loose(BRICKS,BRICK,()=>{for(const g of [f,h.f[2]]){block(g,0,g.long,6,6.3,.05);block(g,0,g.long,y-.9,y-.6,.06)}for(const u of us)for(const s of [-1,1])block(f,u+s*.86-.1,u+s*.86+.1,2,5.4,.06)});t.cornice(f,y,.45,.35);t.cornice(h.f[2],y,.45,.35);t.wall(h,-.5,y,open,RENDER);o.hip(h.q,h.at(0,d/2),h.at(h.L,d/2),y,top,{gables:[1,1],over:.2});for(const u of us)t.dormer(f,u,y-1,{w:2,h:3.1,wide:1.15,high:2.3,ink:'#c79480',kind:BRICK,deep:3,rise:.65});return h}
    house([-190,-98.7],[-136.5,-98.9],8.8,14);house([-124.5,-99],[-71,-99.6],9.6,13);
    const west=t.body([-201,-93.6],[-191,-93.6],13),mid=t.body([-137.4,-98.2],[-123.6,-98.4],10.2)
    for(const [b,c,top,n] of [[west,10.4,18.6,2],[mid,11.6,23.6,3]]){const open=[];b.f.forEach((f,i)=>{const l=f.long,us=range(i%2?2:n,l/(i%2?2:n)/2,l/(i%2?2:n));if(b===west||!(i%2))open.push(...t.row(f,us,2.2,1.4,2.9),...t.row(f,us,7,1.4,2.6));lines(f,[[6,.25,.12]]);t.cornice(f,c,.5,.4);t.panels(f,[-.6,...us,l+.6],1.8,5.6,1.05);t.panels(f,[-.6,...us,l+.6],6.6,c-.9,1.05)});t.wall(b,-.5,c,open,RENDER);t.steep(b,c+.1,top,b===mid?4.6:4,b===mid?4.6:4);t.dormer(b.f[0],b.L/2,c+.3,{w:b===mid?3:2.2,h:b===mid?4:3,wide:1.5,high:b===mid?3.2:2.4,ink:'#c79480',kind:BRICK,deep:4,rise:.8});if(b===mid){for(const u of [5,8.8]){const [x,z]=b.at(u,5);t.point(x,top,z,2.4)}t.chim([-138,-103.5],0,9,21.4,3,1.3);t.chim([-123,-103.5],0,9,21.4,3,1.3)}else t.chim([-191.5,-100],0,9,19.5,3,1.1)}
    for(const x of [-181,-172,-163,-154,-146,-117,-108,-99,-90,-81,-73])t.chim([x,-103.7],90,12,17.2,2,1)
    // Courts behind.
    house([-137.5,-107],[-137.5,-134.5],9.5,7,{back:true});house([-71.4,-108.5],[-71.4,-151],8.4,10);house([-88.6,-148.6],[-88.6,-110],-8.4+17,9,{top:14.4});house([-107,-121],[-91,-121],7,4,{y:7.4,top:12});house([-107.6,-140],[-107.6,-122],9.6,4,{top:13});house([-82,-150.4],[-105,-140.4],8.4,6,{top:13.6})
  })
  k.using(story(['Tennis court','Ballhaus'],['A hall for real tennis, the forerunner of lawn tennis. Built under Henry IV and rebuilt almost unchanged in the 18th century.','Eine Halle für Jeu de paume, den Vorläufer des Tennis. Unter Heinrich IV. gebaut und im 18. Jahrhundert fast unverändert erneuert.']),()=>{const b=t.body([-56.8,-99.4],[-38.8,-99.4],38),f=b.f[0];b.f.forEach(g=>{lines(g,[[4.6,.25,.14]]);t.cornice(g,11,.5,.35);for(const u of [0,g.long])m.quoins(g,u,.4,10.4,{ink:'#d9a98f',w:.9,h:.5})});t.wall(b,-.5,11,[...t.win(f,9,.2,2.2,3.2,'d'),...t.row(f,[4,14],1.4,1.4,2.4),...t.row(b.f[1],range(8,3,4.6),6,1.8,3.4),...t.row(b.f[3],range(8,3,4.6),6,1.8,3.4)],RENDER);o.hip(b.q,[-47.8,-102],[-47.8,-134.5],11.1,17.4,{over:.3})})
}

/** The Court of Offices, also called Quartier Henri IV: ochre plaster and brick. */
function offices(k,m,o,t){
  const {lines,spot}=o,{loose,block}=m
  k.using(story(['Court of Offices','Hof der Wirtschaftsgebäude'],['Kitchens and stores that Henry IV had built before the Oval Court, plaster with brick around a wide yard. Its gate to the town stands in a giant niche.','Küchen und Vorratshäuser, die Heinrich IV. vor dem Ovalen Hof bauen ließ, Putz und Backstein um einen weiten Platz. Sein Tor zur Stadt steht in einer riesigen Nische.']),()=>{
    // front: from a to b as seen from outside, d deep. Windows on both long sides.
    const brick=(f,u,y,w,h)=>loose(BRICKS,BRICK,()=>{block(f,u-w/2-.3,u-w/2,y-.2,y+h+.3,.05);block(f,u+w/2,u+w/2+.3,y-.2,y+h+.3,.05);block(f,u-w/2-.3,u+w/2+.3,y+h,y+h+.34,.07)})
    const house=(a,b,d,n,{y=8.4,top=14.6,tall=false,hips=0,dorm=true}={})=>{const h=t.body(a,b,d),open=[];h.f.forEach((f,i)=>{const l=f.long,c=i%2?Math.max(1,Math.round(l/5)):n,us=range(c,l/c/2,l/c);if(!(i%2)||hips)for(const u of us)for(const [q,e] of tall?[[.9,2.4],[5.2,2.4],[y-3.2,2.1]]:[[.9,2.4],[4.9,2.2]])if(q+e<y-.5){open.push(...t.win(f,u,q,1.25,e));brick(f,u,q,1.25,e)}loose(BRICKS,BRICK,()=>{block(f,0,l,4,4.3,.06);block(f,-.2,l+.2,y-.55,y-.05,.24);block(f,-.05,.55,-.5,y-.5,.05);block(f,l-.55,l+.05,-.5,y-.5,.05)});if(dorm&&(!(i%2)||hips>1))for(const u of i%2?[l/2]:tall?[l*.3,l*.7]:us.filter((_,j)=>j%2===0))t.dormer(f,u,y+.2,{w:1.8,h:2.2,wide:1.05,high:1.8,ink:'#c08a74',kind:BRICK,top:'tri',deep:2.8,rise:.6})});t.wall(h,-1.5,y,open,OCHRE);o.hip(h.q,h.at(hips?Math.min(h.L,d)*.4:0,d/2),h.at(h.L-(hips?Math.min(h.L,d)*.4:0),d/2),y,top,{gables:hips?[0,0]:[1,1],over:.25});return h}
    const A=[120.4,-163],Bn=[212.6,-189],Bs=[238.4,-98.6],C=[149.4,-62.6],nn=t=>mix(Bn,A,t),ee=t=>mix(Bs,Bn,t),ss=t=>mix(C,Bs,t)
    // North side, seen from the town: from east to west.
    house(nn(0),nn(.12),10.6,3,{y:9,top:17,hips:2,tall:true});house(nn(.12),nn(.35),9,6);house(nn(.6),nn(.87),9,7);house(nn(.87),nn(1),10.6,3,{y:9,top:17,hips:2,tall:true});const big=house(nn(.36),nn(.59),11.5,5,{y:12.6,top:22.6,hips:2,tall:true})
    house(ee(.1),ee(.9),8.8,20,{y:7.4,top:13});house(ee(.42),ee(.53),10,3,{y:8.6,top:15.5,hips:2});house(ee(-.005),ee(.12),12,3,{y:9.4,top:18,hips:2,tall:true})
    house(ss(0),ss(.12),12,3,{y:9.4,top:18,hips:2,tall:true});house(ss(.12),ss(.34),8.6,6);house(ss(.33),ss(.425),10.5,2,{y:9.4,top:16.6,hips:2,tall:true});house(ss(.6),ss(.72),12,3,{y:12.6,top:22,hips:2,tall:true});house(ss(.44),ss(.6),12,4,{y:12.6,top:21.4,hips:2,tall:true});house(ss(.72),ss(.9),8.6,5)
    for(const [q,h] of [[nn(.12),20],[nn(.35),24.6],[nn(.59),24.6],[nn(.87),20],[ee(.24),16],[ee(.42),18.5],[ee(.53),18.5],[ee(.7),16],[ee(.12),20],[ss(.12),20],[ss(.33),19],[ss(.44),24.4],[ss(.6),24.4],[ss(.72),24.4],[ss(.88),20]]){const f=[185,-128],d=Math.hypot(f[0]-q[0],f[1]-q[1]);t.chim(mix(q,f,4.6/d),q[0]>205&&q[1]>-184&&q[1]<-104?75:345,8,h,2.6,1.2)}
    // The great niche towards the Place d'Armes.
    {const f=big.f[0],c=f.long/2,g=f.part(c-6.2,c+6.2,.9),q=[g.at(0),g.at(12.4),g.at(12.4,-1.2),g.at(0,-1.2)];k.using({ink:'#dfcfa6',kind:ASHLAR},()=>k.solid(q,-1.5,11.6,{openings:[[g.at(6.2),0,'round',7.4,9.6,1.1,'stone']]}));lines(g,[[5.4,.3,.25],[10.9,.7,.5]]);o.strips(g,[.8,11.6],0,10.9,{w:1.1,out:.35});loose(TRIM,PLAIN,()=>{m.arch(g,6.2,0,5.9,3.75,.5,.3,18);const p=(u,y)=>spot(g,u,.2,y);k.polygon([p(-.4,11.6),p(12.8,11.6),p(6.2,14.6)]);k.beam(p(-.6,11.7),p(6.2,14.8),.8,.35);k.beam(p(13,11.7),p(6.2,14.8),.8,.35);const e=g.part(4.4,8,-.8);block(e,0,.6,0,5,.5);block(e,3,3.6,0,5,.5);block(e,-.3,3.9,5,5.6,.6)});k.using({ink:'#6b4a32',kind:1,loose:true},()=>{const e=g.part(5,7.4,-.7);block(e,0,2.4,0,4.6,.2)})}
    // Low wall towards the palace with two heads of Hermes at the way in.
    const w=face([124.6,-152.4],[146.4,-74]);for(const [a,b] of [[0,w.long*.76],[w.long*.86,w.long]]){k.using({ink:'#d9c79f',kind:ASHLAR},()=>k.solid([w.at(a),w.at(b),w.at(b,-.7),w.at(a,-.7)],-1.5,1.5));loose('#3f4a42',IRON,()=>{for(let u=a+.4;u<b;u+=.9)k.beam([...w.at(u,-.35).slice(0,1),1.5,w.at(u,-.35)[1]],[w.at(u,-.35)[0],3.1,w.at(u,-.35)[1]],.05);for(const y of [1.8,2.9])k.beam([w.at(a,-.35)[0],y,w.at(a,-.35)[1]],[w.at(b,-.35)[0],y,w.at(b,-.35)[1]],.06)})}
    for(const s of [.76,.86]){const [x,z]=w.at(w.long*s,-.35);k.using({ink:'#cfc2a2',kind:ASHLAR},()=>k.box(frame(x,z,75),1.7,1.7,-1.5,3.9));loose('#d6cab0',PLAIN,()=>{k.box(frame(x,z,75),2.1,2.1,3.9,4.2);k.cone(x,z,.8,.62,4.2,5.4,9);k.cone(x,z,.5,.55,5.4,6.2,9);k.cone(x,z,.55,.3,6.2,6.9,9)})}
  })
}

function grounds(k,m,o,t,ground,p){
  const {loose,block}=m,{spot}=o
  // The White Horse Court: four lawns with clipped yews, tubs of orange trees, the gilded grille.
  k.using(story(['Gate of Honour','Ehrengitter'],['The court was once closed on this side too. The fourth wing was pulled down, and in 1809 and 1810 a gate took its place, with the N of Napoleon in gilded wreaths.','Der Hof war einst auch auf dieser Seite geschlossen. Der vierte Flügel wurde abgerissen, 1809 und 1810 kam ein Gitter an seine Stelle, mit dem N Napoleons in vergoldeten Kränzen.']),()=>{
    const f=face([-194.6,-93],[-194.2,8]),L=f.long,y=ground(-194,-44)-.1,gate=[44.4,49.4];k.using({ink:'#d2c5a6',kind:ASHLAR},()=>{for(const [a,b] of [[0,gate[0]-.6],[gate[1]+.6,L]])k.solid([f.at(a),f.at(b),f.at(b,-.6),f.at(a,-.6)],y-1,y+.7)})
    loose('#39464a',IRON,()=>{for(let u=.3;u<L;u+=.55)if(Math.abs(u-gate[0])>.7&&Math.abs(u-gate[1])>.7){const [x,z]=f.at(u,-.3);k.beam([x,y+.6,z],[x,y+4.6,z],.055)}for(const h of [1,3.9,4.3])for(const [a,b] of [[0,gate[0]-.5],[gate[0]+.5,gate[1]-.5],[gate[1]+.5,L]])k.beam(spot(f,a,-.3,y+h),spot(f,b,-.3,y+h),.08)})
    loose(GOLD,PLAIN,()=>{for(let u=.3;u<L;u+=.55)if(Math.abs(u-gate[0])>.7&&Math.abs(u-gate[1])>.7){const [x,z]=f.at(u,-.3);k.cone(x,z,.1,.01,y+4.6,y+5.1,4,{under:false})}})
    for(const u of [0,14.8,29.6,...gate,64,79,L]){const big=gate.includes(u),[x,z]=f.at(u,-.3);loose('#46545a',PLAIN,()=>k.box(frame(x,z,0),.9,.9,y-.5,y+(big?5.8:5)));if(big)loose(GOLD,PLAIN,()=>{const g=face([x-.47,z-.45],[x-.47,z+.45]);block(g,.1,.8,y+.6,y+1.6,.04);for(const h of [2.1,3.2,4.3])m.arch(g,.45,y+h+.4,y+h+.4,.26,.12,.05,10,0,360);k.cone(x,z,.5,.6,y+5.8,y+6,8);k.cone(x,z,.4,.1,y+6,y+6.7,8)})}
  })
  loose('#33502c',LEAVES,()=>{for(const [x0,x1] of [[-176,-136],[-123.4,-81]])for(const [z0,z1] of [[-84.6,-50.6],[-37,-1]])for(const x of [x0+4.4,x1-4.4])for(const z of [z0+4.4,z1-4.4]){const y=ground(x,z);k.cone(x,z,1.9,1.5,y,y+2.4,12);k.cone(x,z,1.5,.7,y+2.4,y+4.6,12);k.cone(x,z,.7,.1,y+4.6,y+5,12)}})
  loose('#b98f73',PLAIN,()=>{for(const [x0,x1] of [[-174,-138],[-121.4,-83]])for(const [z0,z1] of [[-82.6,-52.6],[-35,-3]]){const y=(x,z)=>ground(x,z)+.06,q=(a,b)=>k.beam([a[0],y(...a),a[1]],[b[0],y(...b),b[1]],.7,.08);q([x0+4,z0],[x1-4,z0]);q([x0+4,z1],[x1-4,z1]);q([x0,z0+4],[x0,z1-4]);q([x1,z0+4],[x1,z1-4])}})
  const tub=(x,z)=>{const y=ground(x,z);loose('#2f5140',PLAIN,()=>k.box(frame(x,z,0),1.1,1.1,y+.1,y+1.2));loose('#6b5a42',PLAIN,()=>k.cone(x,z,.07,.06,y+1.1,y+2.2,5));loose('#5c7a3a',LEAVES,()=>{k.cone(x,z,.45,1,y+2,y+2.7,9);k.cone(x,z,1,.35,y+2.7,y+3.5,9)})};for(const x of range(12,-174,8.2))for(const z of [-48.8,-38.8])tub(x,z)
  // The court at the pond: quay with balustrade, round platform, Ulysses.
  k.using(story(['Court of the Fountain','Brunnenhof'],['It opens to the carp pond. A fountain with a statue stands on the round terrace.','Er öffnet sich zum Karpfenteich. Auf der runden Terrasse steht ein Brunnen mit einer Statue.']),()=>{
    const arc=QUAY,ring=[[-4.8,28.5],...arc,[33,28.5]],nose=NOSE,wall={ink:'#c4b797',kind:RUBBLE},top=['#c9bda3',PAVING];k.using(wall,()=>{k.solid(ring,-5,-1.05,{top,out:.3});k.solid(nose,-5,-1.06,{top,out:.3});k.solid([[-12,29],[-4.8,29],[-4.8,30.8],[-12,30.8]],-4,-1.05,{top});k.solid([[33,29],[40.6,29],[40.6,30.8],[33,30.8]],-5,-1.05,{top})})
    const line=[[-11.5,30.4],[-4.8,30.4],...arc.slice(1,6),[4.2,46.2],[23.8,46.2],...arc.slice(11,16),[33,30.4],[40.2,30.4]];t.rail(line.map(([x,z])=>[x,-1.05,z]),{step:.5});loose('#cfc3a6',PLAIN,()=>{for(const [x,z] of line)k.box(frame(x,z,0),.6,.6,-1.05,.25)})
    loose('#e3dccb',PLAIN,()=>{k.box(frame(14,39,0),4.6,3.4,-1,-.2);k.box(frame(14,39,0),1.6,1.6,-.2,1.9)});m.figure(14,1.9,39,2.7,{ink:'#f2eee4',turn:180,arm:true,n:10})
  })
  k.using(story(['Pavilion on the pond','Teichpavillon'],['A small eight-sided house on an islet, built in 1662 by Louis Le Vau.','Ein kleines achteckiges Haus auf einer Insel, 1662 von Louis Le Vau gebaut.']),()=>{
    const X=-37.4,Z=202.5,ring=round(X,Z,6.4,8,22.5),wall=round(X,Z,4.3,8,22.5),W0=-3;k.using({ink:'#cfc4a8',kind:ASHLAR},()=>{k.solid(ring,W0-3,W0+1,{top:['#c9bda3',PAVING]});k.solid(round(X+.6,Z-10,2.9,12),W0-3,W0+1,{top:['#c9bda3',PAVING]});k.solid([[X-1.1,Z-9],[X+1.5,Z-9],[X+1.5,Z-5],[X-1.1,Z-5]],W0-3,W0+1,{top:['#c9bda3',PAVING]})});const fs=facesOf(wall),y=W0+1;k.using({ink:'#efe7d3',kind:PLAIN},()=>k.solid(wall,y,y+5.2,{openings:fs.flatMap(f=>t.win(f,f.long/2,y+.2,1.5,3.6,'a'))}));for(const f of fs){o.lines(f,[[y+4.2,.2,.14]]);t.cornice(f,y+5.2,.5,.4);o.strips(f,[.25,f.long-.25],y,y+4.2,{w:.34,out:.1})}m.hood(wall,[[-.4,y+5.2],[1.2,y+6.8],[2.9,y+7.6]],{ink:LEAD,kind:PLAIN,seams:0});t.point(X,y+7.6,Z,1.6)
  })
  // The Grand Parterre: lawns edged with yews and flowers; the box went under Louis XV.
  k.using(story(['Grand Parterre','Großes Parterre'],['André Le Nôtre and Louis Le Vau laid it out for Louis XIV from 1660 to 1664. It covers 14 hectares; only its north-western corner lies on this model.','André Le Nôtre und Louis Le Vau legten es von 1660 bis 1664 für Ludwig XIV. an. Es ist 14 Hektar groß; dieses Modell zeigt nur seine nordwestliche Ecke.']),()=>{
    const beds=[[[199,-27],[134,4],[123,9],[118,20],[140,79],[153,85],[197,62],[186,31],[219,14]].map(q=>q),[[241.5,99],[222,107],[208,79],[163,100],[157,119],[177,171],[192,180],[241.5,157.5]]].map(r=>grow([...r].reverse(),-1.6))
    for(const r of beds){
      loose('#3d5c34',LEAVES,()=>{for(const f of facesOf([...grow(r,-1.8)].reverse()))for(let u=2;u<f.long;u+=9){const [x,z]=f.at(u);if(x>243)continue;const y=ground(x,z);k.cone(x,z,.9,.05,y,y+2.4,8)}});loose('#c98aa0',LEAVES,()=>{for(const f of facesOf([...grow(r,-1.8)].reverse()))for(let u=5;u<f.long-3;u+=9){const [x,z]=f.at(u);if(x>243)continue;const y=ground(x,z);k.cone(x,z,1,.5,y,y+.5,7)}})}
  })
  void p
}

export const castle=surveyed({
  id:'fontainebleau',name:['Palace of Fontainebleau','Schloss Fontainebleau'],place:['France','Frankreich'],spot:[2.699821,48.40166],zero:73,survey:250,office:'fr',park:170,reach:250,woods:[260,.12],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-20,-70],[122,-70],[122,30],[-20,40]]]),
  level:[[[[-62,-64],[-34,-64],[-34,-34],[-62,-34]],0],[[[-16,-37],[45,-37],[45,27],[-16,27]],-.95],[QUAY,-1.3],[NOSE,-1.3],[POND,-3.1]],
  look:{loose:true,wall:['#e3d8c0',6],trim:'#e6dfcf',windows:{wide:1,high:1.5,every:3.6,story:3.1},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the palace and the heights of its roofs. The fronts to the White Horse Court, the pond, the Court of the Fountain and the Oval Court are drawn by hand after photographs, to about half a metre in place and a metre in height. Estimated are the Court of the Princes, the yards behind the Wing of the Ministers, the Court of Offices window by window, and all backs. Figures and reliefs are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen seiner Dächer. Die Fronten zum Hof des Weißen Pferdes, zum Teich, zum Brunnenhof und zum Ovalen Hof sind von Hand nach Fotografien gezeichnet, in der Lage auf etwa einen halben, in der Höhe auf etwa einen Meter genau. Geschätzt sind der Prinzenhof, die Höfe hinter dem Flügel der Minister, die einzelnen Fenster im Hof der Wirtschaftsgebäude und alle Rückseiten. Figuren und Reliefs sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['A national museum since 1927, and on the World Heritage List of UNESCO since 1981.','Seit 1927 Nationalmuseum, seit 1981 Welterbe der UNESCO.']]],
  home:[[4,6,-28],196,24,330],cover:[[0,8,-20],192,20,250],mini:{view:[[10,0,-50],200,34,470],foot:-8},
  sights:[[['Court of the White Horse','Hof des Weißen Pferdes'],[-34,9,-46],270,7,95],[['Horseshoe Stair','Hufeisentreppe'],[-40,6,-48],262,13,42],[['From the carp pond','Vom Karpfenteich'],[10,8,0],180,4,150],[['Golden Gate','Goldene Pforte'],[66,12,-15],170,6,52],[['Oval Court','Ovaler Hof'],[62,8,-52],68,16,62],[['Gate of the Baptistery','Tor der Taufe'],[123,6,-79],250,8,30],[['Court of Offices','Hof der Wirtschaftsgebäude'],[180,4,-125],240,30,140],[['From above','Von oben'],[10,0,-50],182,52,420]],
  story:[['A charter of Louis VII names a castle here in 1137. From 1528 Francis I had it built anew around the old Oval Court and joined it to the west by his gallery. Henry II finished the ballroom, Henry IV opened the Oval Court and added the Court of Offices, the Diana Gallery and a canal of almost 1,200 metres.','Eine Urkunde Ludwigs VII. nennt hier 1137 eine Burg. Ab 1528 ließ Franz I. sie um den alten Ovalen Hof neu bauen und verband sie durch seine Galerie mit dem Westen. Heinrich II. vollendete den Ballsaal, Heinrich IV. öffnete den Ovalen Hof und fügte den Hof der Wirtschaftsgebäude, die Dianagalerie und einen fast 1.200 Meter langen Kanal hinzu.'],
    ['Louis XIII was born in the palace in 1601 and christened in the Oval Court in 1606. He gave it the Horseshoe Stair in 1632. Louis XV had the long brick wing built from 1738.','Ludwig XIII. kam 1601 im Schloss zur Welt und wurde 1606 im Ovalen Hof getauft. Er gab ihm 1632 die Hufeisentreppe. Ludwig XV. ließ ab 1738 den langen Backsteinflügel bauen.'],
    ['On 20 April 1814 Napoleon said farewell to his guard at the foot of the Horseshoe Stair.','Am 20. April 1814 nahm Napoleon am Fuß der Hufeisentreppe Abschied von seiner Garde.']],
  sources:[['Château de Fontainebleau: park and gardens','https://www.chateaudefontainebleau.fr/en/?p=16244'],['Château de Fontainebleau: the Golden Gate','https://www.chateaudefontainebleau.fr/en/?p=33192'],['Château de Fontainebleau: map of the palace','https://www.chateaudefontainebleau.fr/en/?p=16445'],['Encyclopædia Universalis: Fontainebleau','https://www.universalis.fr/encyclopedie/chateau-de-fontainebleau/'],['Château de Fontainebleau: the garden of pleasure','https://www.chateaudefontainebleau.fr/en/?p=16249'],['Fontainebleau Tourisme: the palace','https://www.fontainebleau-tourisme.com/wp-content/uploads/2017/02/chteau_fontainebleau.pdf'],['Beaux-Arts de Paris: the horseshoe stair','https://beauxartsparis.fr/sites/default/files/inline-files/Escalier-en-fer-a-cheval-historique-et-symbolique.pdf']]
})
