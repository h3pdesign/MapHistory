import {box,column,extrude,lid,statue} from './cityModel.js'
import {arc,arched,at2,face,flat,mould,move,niche,pieces,range,reveal,tau} from './stonework.js'
import {CORNICE,PLINTH,STRING,around,bulge,compass,figure,gabled,hood,look,mirrored,pilaster,post,railing,rib,root,scaled,seen,spun,storey,vault} from './berlinFronts.js'

// Julius Raschdorff's cathedral of 1894 to 1905, as it stood until 1944: with its lantern of 114 metres, caps on four towers and the
// memorial church in the north, blown up in 1975. The outline follows the plan of about 1910 and today's survey, the front photographs
// of today and of the time before the repair. The memorial church and the turrets in the east are drawn more freely.
const COPPER='copper',PATINA=[.42,.55,.48],MOSAIC=[.72,.58,.3],DARK=[.2,.17,.15]
const LOW=5.2,HALF=15,UP=16,BEAM=24.6,ROOF=29,DOME=-1.5
const cross=(m,f,y,h)=>{const t=h*.045;box(m,f,-t,t,-t,t,y,y+h,'gilt');box(m,f,-t,t,-h*.27,h*.27,y+h*.62,y+h*.71,'gilt')}
// A round or square body behind columns, open on its sides, under a cap of copper.
function cap(m,f,y,r,h,ink,{n=8,tall=h*.42}={}){
  const {x,z}=f,p=m.posts||m;spun(m,x,z,y,[[r*1.25,0],[r*1.25,h*.04],[r*.62,h*.05],[r*.62,tall,DARK]],ink,n)
  for(let i=0;i<n;i++)column(p,x+r*Math.cos(i/n*tau),z+r*Math.sin(i/n*tau),r*.16,y+h*.05,y+tall,ink,6,false)
  spun(m,x,z,y,[[r*1.05,tall],[r*1.3,tall+h*.03],[r*1.3,tall+h*.06]],ink,n);vault(m,x,z,y+tall+h*.06,[[r*1.25,0],[r*1.15,h*.09],[r*.8,h*.17],[r*.42,h*.22],[r*.3,h*.3],[r*.12,h*.36]],PATINA,n);spun(m,x,z,y,[[r*.34,h*.86],[r*.4,h*.9,'gilt'],[r*.1,h*.94,'gilt'],[0,h,'gilt']],'gilt',8)
}
function tower(m,f,y,ink,today){
  const p=m.posts||m,S=6.4,{x,z}=f
  box(m,f,-8.3,8.3,-8.3,8.3,y+ROOF,y+31,ink);box(m,f,-7.4,7.4,-7.4,7.4,y+31,y+33.4,ink)
  compass(f,4,q=>{
    const g=look(q,S),at=flat(g,0),hole=arched(0,2.1,y+34.6,y+42.4)
    face(m,at,[[-S,y+33.4],[S,y+33.4],[S,y+45],[-S,y+45]],[hole],ink);reveal(m,at,hole,0,1.1,ink);m.quad(at(-2.1,y+34.6,1.1),at(2.1,y+34.6,1.1),at(2.1,y+42.4,1.1),at(-2.1,y+42.4,1.1),DARK)
    for(let k=0;k<9;k++)p.quad(at(-2.1,y+34.8+k*.7,1),at(2.1,y+34.8+k*.7,1),at(2.1,y+35.3+k*.7,.6),at(-2.1,y+35.3+k*.7,.6),[.36,.33,.28])
    box(p,g,-2.3,2.3,0,.5,y+34,y+34.6,ink);box(p,g,-.35,.35,0,.45,y+42,y+43.4,ink)
    for(const s of [-1,1]){post(m,g,s*3.5,.55,.46,y+33.6,y+44.8,ink,10);post(m,g,s*5.7,.55,.46,y+33.6,y+44.8,ink,10)}
    gabled(m,{...g},8.4,y+47,2,1.5,1.5,ink,{relief:false});const c=look(q,7.6);for(const s of [-1,1])figure(m,c,s*7,-.6,y+47.2,3.3,ink)
  })
  const ring=[[-S,S],[S,S],[S,-S],[-S,-S],[-S,S]];mould(m,f,ring,y+44.8,scaled(CORNICE,1.05,1.25),ink);box(m,f,-S-.6,S+.6,-S-.6,S+.6,y+46.7,y+47.1,ink)
  spun(m,x,z,y,[[5.9,47],[5.9,50],[6.3,50.2],[6.3,50.7]],ink,20);const rows=bulge(6.1,6.8,7,1);vault(m,x,z,y+50.7,rows,COPPER,20);compass(f,10,q=>rib(m,q,y+50.7,rows,.16,PATINA,.16));today?knob(m,f,y+57.2,3.6):cap(m,f,y+57.2,1.45,10.4,PATINA)
}
/** A short gilded point on a small dome. */
const knob=(m,{x,z},y,h)=>spun(m,x,z,y,[[h*.34,-.2],[h*.3,h*.12],[h*.12,h*.2,'gilt'],[h*.1,h*.5,'gilt'],[h*.2,h*.6,'gilt'],[h*.2,h*.74,'gilt'],[.03,h*.84,'gilt'],[.03,h,'gilt']],PATINA,10)
// Slender turrets over the corners by the river.
function turret(m,f,y,ink,today){
  if(today){const {x,z}=f;box(m,f,-4.6,4.6,-4.6,4.6,y+ROOF,y+31,ink);spun(m,x,z,y,[[4.2,31],[4.2,32.4],[4.5,32.6],[4.5,33]],ink,16);vault(m,x,z,y+33,bulge(4.3,3.6,6,.4),COPPER,16);return knob(m,f,y+36.4,2.2)}
  const {x,z}=f;box(m,f,-4.6,4.6,-4.6,4.6,y+ROOF,y+33,ink);compass(f,4,q=>{const g=look(q,3.9);storey(m,g,7.8,y+33,y+42,ink,{w:1.2,foot:y+34.6,head:y+40,arch:true,key:true});for(const s of [-1,1])pilaster(m,g,s*3.3,.45,y+33,y+42,ink)})
  mould(m,f,[[-3.9,3.9],[3.9,3.9],[3.9,-3.9],[-3.9,-3.9],[-3.9,3.9]],y+42,scaled(CORNICE,.8),ink);box(m,f,-3.9,3.9,-3.9,3.9,y+43.4,y+43.8,ink)
  vault(m,x,z,y+43.8,[[4.2,0],[4.3,1],[3.9,2.4],[2.9,3.9],[1.9,4.9],[1.6,5.6]],COPPER,12);cap(m,f,y+49.2,1.3,11,PATINA)
}
// Lower walls: a rough foot, a main floor and an upper floor between giant pilasters.
function side_(m,g,l,y,ink,{plain=false}={}){
  root(m,g,l,y,ink);const n=l<4?0:Math.max(1,Math.round(l/6.2)),o=n&&!plain
  storey(m,g,l,y,y+LOW,ink,o?{n,w:.95,foot:y+2,head:y+4,rough:true,sill:false}:{rough:true})
  storey(m,g,l,y+LOW,y+HALF,ink,o?{n,w:1.25,foot:y+6.6,head:y+12,hoods:['gable','bow']}:{})
  storey(m,g,l,y+HALF,y+BEAM,ink,o?{n,w:1.15,foot:y+17.4,head:y+22,arch:true,key:true}:{})
  if(l>2.4)for(const s of [-1,1])pilaster(m,g,s*(l/2-.85),.68,y+LOW,y+BEAM,ink,.38)
  if(n>1)for(let i=1;i<n;i++)pilaster(m,g,-l/2+l*i/n,.68,y+LOW,y+BEAM,ink,.38)
}
/** today: the church as it was repaired by 1993, with a lower dome, a short lantern, plain caps and no memorial church. */
export function cathedral(m,f0,y,h,ink,{today=false}={}){
  const f=move(f0,.6,0),p=m.posts||m,at=(a,b)=>at2(f,a,b)
  const half=[[9,34.6],[9,36],[17,36],[17,31.4],[24.6,31.4],[24.6,34.8],[41.9,34.8],[41.9,17.4],[38.4,17.4],[38.4,4],[44,4],[44,-14],[38.8,-14],[38.8,-24],[33.8,-24],[33.8,-33],[24,-33],[24,-35.6],[18,-35.6],[18,-32.4],[11.6,-32.4]]
  const apse=arc(0,-26.4,13,-27.5,-152.5,5),ring=[...mirrored(half),...apse.slice(1,-1)],shut=[...ring,ring[0]]
  // Which pieces belong to the towers of the front, which are too short for windows.
  around(f,shut,(g,l)=>{
    const [a,b]=[(g.x-f.x)*f.ux+(g.z-f.z)*f.uz,(g.z-f.z)*f.ux-(g.x-f.x)*f.uz],front=b>31&&l>4
    if(Math.abs(a)<9&&b>30)return
    if(front&&Math.abs(a)<17)return pier(m,g,l,y,ink)
    if(front){
      const big=l>10;root(m,g,l,y,ink);storey(m,g,l,y,y+HALF,ink,{w:big?1.9:1.5,foot:y+1.8,head:y+(big?11.4:11),arch:!big,deep:1.4,pane:DARK,sill:false,key:true,kind:0})
      storey(m,g,l,y+HALF,y+BEAM,ink,{w:1.25,foot:y+17.8,head:y+22.2,hoods:'bow'});for(const s of [-1,1])for(const e of big?[.95,2.9]:[.9])pilaster(m,g,s*(l/2-e),.72,y+LOW,y+BEAM,ink,.45)
      // The doors: small columns with a beam, on the towers with a gable.
      const w=big?3.7:2.8;for(const s of [-1,1]){post(m,g,s*(w-.6),1.1,.42,y+LOW-1.4,y+12.2,ink,10);if(big)post(m,g,s*(w-1.6),1.1,.42,y+LOW-1.4,y+12.2,ink,10);box(m,g,s*w-(s>0?big?2.2:1.2:0),s*w+(s>0?0:big?2.2:1.2),0,1.8,y,y+LOW-1.4,ink)}
      box(m,g,-w,w,0,1.6,y+12.2,y+13.8,ink);if(big)gabled(m,g,w*2,y+13.8,1.9,1.5,0,ink,{relief:false});else for(const s of [-1,0,1])figure(m,g,s*2,.9,y+13.8,2.4,ink)
      for(let k=0;k<6;k++)box(m,g,-w-.4,w+.4,0,2.2+(5-k)*.42,y-1,y+.3*(k+1),ink);return
    }
    side_(m,g,l,y,ink,{plain:l<5})
  })
  mould(m,f,shut,y+HALF-.1,scaled(STRING,1.2),ink);mould(m,f,shut,y+BEAM,scaled(CORNICE,2,1.75),ink)
  lid(m,{ring:ring.map(q=>at(...q))},y+ROOF-.1,'lead')
  // The great arch of the entrance with its mosaic, and four columns below.
  const g=look({...f,ux:-f.uz,uz:f.ux},34.6),w=flat(g,0),hole=arched(0,6.7,y+1.8,y+22.6,6.7,18),inner=arched(0,5.5,y+14.8,y+21.4,5.5,18)
  root(m,g,18,y,ink);face(m,w,[[-9,y],[9,y],[9,y+BEAM],[-9,y+BEAM]],[hole],ink);reveal(m,w,hole,0,3.6,ink);const back=flat(g,-3.6)
  m.quad(back(-6.7,y,0),back(6.7,y,0),back(6.7,y+23,0),back(-6.7,y+23,0),ink);inner.forEach((q,i)=>i>1&&m.tri(back(0,y+15.6,-.1),back(...inner[i-1],-.1),back(...q,-.1),MOSAIC));m.tri(back(0,y+15.6,-.1),back(...inner[0],-.1),back(...inner[1],-.1),MOSAIC)
  for(let i=0;i<7;i++)statue(p,...at2(g,(i-3)*1.35,-3.3),y+14.9,3.9-Math.abs(i-3)*.55,i===3?'marble':i%2?[.55,.35,.3]:[.36,.42,.5],{fine:true,turn:seen(g)})
  for(const [r0,r1,o] of [[6.7,7.5,.35],[7.5,8.3,.6]]){const a=arched(0,r0,y+15.9,y+15.9+r0,r0,18).slice(2),b=arched(0,r1,y+15.9,y+15.9+r1,r1,18).slice(2);for(let i=1;i<a.length;i++){m.quad(w(...a[i-1],-o),w(...b[i-1],-o),w(...b[i],-o),w(...a[i],-o),ink);m.quad(w(...b[i-1],-o),w(...b[i-1],0),w(...b[i],0),w(...b[i],-o),ink)}}
  box(m,g,-6.7,6.7,-3.6,-1.2,y+13.2,y+14.8,ink);for(const a of [-5.6,-2.2,2.2,5.6])post(m,g,a,-1.9,.5,y+3.4,y+13.2,ink,12);for(const a of [-3.9,0,3.9]){const k=a?1.1:1.5;m.quad(back(a-k,y+1.8,-.05),back(a+k,y+1.8,-.05),back(a+k,y+(a?8.6:10.4),-.05),back(a-k,y+(a?8.6:10.4),-.05),DARK)}
  for(const s of [-1,1])figure(m,g,s*2.6,.9,y+23.6,3.4,'bronze');box(m,g,-1.2,1.2,0,1.1,y+22,y+25.4,ink)
  for(let k=0;k<6;k++)box(m,g,-9-k*.6,9+k*.6,-3.6,3+k*.55,y-1,y+1.8-k*.3,ink)
  // The attic with Christ blessing, and the railing round the roofs.
  mould(m,g,[[-9,0],[9,0]],y+BEAM,scaled(CORNICE,2,1.75),ink);box(m,g,-9,9,-6,.2,y+BEAM,y+ROOF,ink);box(m,g,-9.6,9.6,-6,-.6,y+ROOF,y+32.6,ink);box(m,g,-10,10,-6.2,-.2,y+32.6,y+33.2,ink);box(m,g,-2,2,-4.4,-.6,y+33.2,y+35.4,ink);figure(m,g,0,-2.4,y+35.4,5.4,'bronze');for(const s of [-1,1]){figure(m,g,s*3.4,-1.6,y+33.2,3.4,'bronze');figure(m,g,s*8.6,-1.8,y+33.2,3.6,ink)}
  around(f,shut,(q,l,i)=>{if(l>3)railing(m,q,l,y+ROOF,ink,{gap:l>10?5.6:l})})
  for(const s of [-1,1]){const t=move(f,s*20.6,28);box(m,t,-1.7,1.7,-1.7,1.7,y+ROOF,y+33.6,ink);cap(m,t,y+33.6,1.35,6.6,PATINA,{n:8});tower(m,move(f,s*33.25,26.1),y,ink,today);turret(m,move(f,s*28.4,-27.6),y,ink,today)}
  // The arms of the church under copper, running to the dome.
  const d=move(f,0,DOME),{x,z}=d;compass(d,4,(q,i)=>gabled(m,look(q,i===1?26:30),21,y+ROOF,5.4,0,i===1?8:12,ink,{roof:COPPER,relief:false,over:.3}))
  // The drum: windows between columns, and houses with gables over the four piers.
  extrude(m,{ring:[[-21,-13],[-13,-21],[13,-21],[21,-13],[21,13],[13,21],[-13,21],[-21,13]].map(([a,b])=>at2(d,a,b)),holes:[]},y+ROOF-1,y+37,ink,'lead',31.1,1.5,.62);spun(m,x,z,y,[[19.6,37],[19.6,38.6],[18.2,38.8]],ink,48)
  const N=24,R=17.9,wide=2*R*Math.tan(Math.PI/N)
  compass(d,N,(q,i)=>{const e=look(q,R),pierAt=i%6===3;if(!pierAt)storey(m,e,wide,y+38.6,y+51.4,ink,{w:1.05,foot:y+41,head:y+48.6,arch:true,key:true,deep:.7});else storey(m,e,wide,y+38.6,y+51.4,ink);if(i%6!==3)for(const s of i%6===2?[-1]:i%6===4?[1]:[-1,1])post(m,e,s*(wide/2-.45),.55,.4,y+39,y+51.4,ink,8)
    if(!today)storey(m,look(q,R-.3),wide,y+54.4,y+58.4,ink,{w:.8,foot:y+55.4,head:y+57.3,sill:false})})
  spun(m,x,z,y,[[18.2,51.4],[18.7,51.6],[18.7,52.6],[19.1,53],[19.7,53.6],[19.7,54.1],[17.6,54.4]],ink,48);if(!today)spun(m,x,z,y,[[17.8,58.3],[18.5,58.6],[18.7,59],[18.7,59.4],[17.4,59.5]],ink,48)
  compass(d,4,q=>{
    const g=look(q,22.4),S=4.7,at=flat(g,0),o=arched(0,1.8,y+41,y+48.4);box(m,g,-S-.8,S+.8,-5,1.2,y+36.6,y+39,ink)
    face(m,at,[[-S,y+39],[S,y+39],[S,y+51.4],[-S,y+51.4]],[o],ink);reveal(m,at,o,0,1.2,ink);m.quad(at(-1.8,y+41,1.2),at(1.8,y+41,1.2),at(1.8,y+48.4,1.2),at(-1.8,y+48.4,1.2),DARK)
    for(const s of [-1,1]){const w=look({...g,ux:g.ux*s,uz:g.uz*s},S);storey(m,{...w,x:put2(g,s*S,-2.5)[0],z:put2(g,s*S,-2.5)[1]},5,y+39,y+51.4,ink);post(m,g,s*2.7,.7,.5,y+39.2,y+51.4,ink,10);post(m,g,s*4.2,.7,.5,y+39.2,y+51.4,ink,10)}
    box(m,g,-S-.2,S+.2,-5,1.3,y+51.4,y+53,ink);mould(m,g,[[-S-.2,-4],[-S-.2,1.3],[S+.2,1.3],[S+.2,-4]],y+52,scaled(CORNICE,.8,.7),ink);gabled(m,g,S*2+.4,y+53.7,2.9,1.4,5,ink,{roof:COPPER});for(const s of [-1,1])figure(m,g,s*4.4,.6,y+54.4,3.6,'bronze');figure(m,g,0,.4,y+57.2,3.8,'bronze')
  },Math.PI/4)
  // The dome under copper, eight broad ribs between eight thin ones, round windows, and the great lantern.
  const rows=bulge(17.6,19.6,11,4.2,.92),base=y+(today?54.5:59.4);vault(m,x,z,base,rows,COPPER,48);compass(d,16,(q,i)=>rib(m,q,base,rows,i%2?.34:.62,PATINA,i%2?.24:.4),Math.PI/16)
  compass(d,8,(q,i)=>{for(const [k,r] of [[2,1.15],[6,.75]]){const [a,v]=rows[k],e=look(q,a+.35);spunFace(m,e,base+v,r,ink)}},Math.PI/8*0)
  if(today){
    // The lantern of today: eight posts around a dark core, a tent of gilded ribs and the cross.
    const T=base+19.4;spun(m,x,z,T,[[4.4,-.4],[5.2,0],[5.2,.8],[4.4,.9]],PATINA,24);compass(d,16,q=>box(p,look(q,5),-.09,.09,-.1,.1,T+.8,T+2,PATINA));spun(m,x,z,T,[[2.1,.8],[2.1,7.2,DARK]],DARK,12)
    compass(d,8,q=>{const g=look(q,3);post(m,g,0,0,.34,T+.9,T+7,PATINA,8);box(m,g,-.3,.3,-1,.1,T+.9,T+1.8,PATINA)});spun(m,x,z,T,[[3.3,7],[3.7,7.4],[3.7,8],[3.1,8.2]],'gilt',16)
    const tent=[[3.1,0],[2.5,1.2],[1.6,3],[1,5],[.6,7.4]];vault(m,x,z,T+8.2,tent,COPPER,16);compass(d,8,q=>rib(m,q,T+8.2,tent,.14,'gilt',.14));spun(m,x,z,T,[[.6,15.5],[.9,15.8],[.9,16.6],[.1,17]],'gilt',12);cross(m,{...f,x,z},T+16.8,y+h-T-16.8);return
  }
  const T=base+19.4;spun(m,x,z,T,[[4.4,-.4],[5.4,0],[5.4,.8],[4.6,.9]],PATINA,24);compass(d,16,q=>box(p,look(q,5.2),-.09,.09,-.1,.1,T+.8,T+2,PATINA));spun(m,x,z,T,[[2.7,.8],[2.7,9.4,DARK]],DARK,12)
  compass(d,8,q=>{const g=look(q,3.9);post(m,g,0,0,.42,T+.9,T+9.2,PATINA,8);box(m,g,-.35,.35,-1.4,.1,T+.9,T+2,PATINA);figure(m,g,0,.3,T+10.8,2,'gilt')})
  spun(m,x,z,T,[[4.2,9.2],[4.7,9.6],[4.7,10.6],[4,10.8]],PATINA,16);const crown=[[3.9,0],[4,1],[3.4,2.6],[2.4,4],[1.6,5]];vault(m,x,z,T+10.8,crown,COPPER,16);compass(d,8,q=>rib(m,q,T+10.8,crown,.16,'gilt',.16))
  spun(m,x,z,T,[[1.9,15.6],[1.9,16.2,'gilt'],[1.2,16.4,'gilt'],[1.2,20,DARK],[1.8,20.3,'gilt'],[1.8,20.8,'gilt'],[1.2,22,'gilt'],[.55,24.4,'gilt'],[.4,27,'gilt'],[1,27.6,'gilt'],[1,28.6,'gilt'],[0,29.3,'gilt']],'gilt',12);compass(d,6,q=>post(m,look(q,1.55),0,0,.16,T+16.4,T+20,'gilt',5));cross(m,{...f,x,z},T+29,y+h-T-29)
  memorial(m,f,y,ink)
}
const put2=(g,a,b)=>at2(g,a,b)
// A round window with a thick frame that stands on the copper.
const spunFace=(m,g,y,r,ink)=>{const at=flat(g,0),n=12,q=(i,k,o)=>at(k*Math.cos(i/n*tau),y+k*Math.sin(i/n*tau),o);for(let i=0;i<n;i++){m.quad(q(i,r*.68,-.5),q(i,r,-.5),q(i+1,r,-.5),q(i+1,r*.68,-.5),PATINA);m.quad(q(i,r,-.5),q(i,r,2.6),q(i+1,r,2.6),q(i+1,r,-.5),PATINA);m.tri(at(0,y,-.3),q(i,r*.7,-.3),q(i+1,r*.7,-.3),DARK)}}
// Piers beside the great arch: two giant columns before each, with a figure in a niche and one on the beam.
function pier(m,g,l,y,ink){
  root(m,g,l,y,ink);const n=niche(m,g,0,y+7,y+12.4,1.15,ink);storey(m,g,l,y,y+LOW,ink,{rough:true});face(m,flat(g,0),[[-l/2,y+LOW],[l/2,y+LOW],[l/2,y+BEAM],[-l/2,y+BEAM]],[n],ink);hood(m,g,0,1.9,y+13,'gable',ink)
  for(const s of [-1,1]){box(m,g,s*2.75-1.2,s*2.75+1.2,0,2.4,y-1,y+LOW,ink);post(m,g,s*2.75,1.25,.92,y+LOW,y+BEAM,ink,14)}
  box(m,g,-l/2,l/2,0,2.3,y+BEAM,y+ROOF,ink);mould(m,g,[[-l/2,0],[-l/2,2.3],[l/2,2.3],[l/2,0]],y+BEAM,scaled(CORNICE,2,1.6),ink);box(m,g,-l/2+.4,l/2-.4,-.4,2,y+ROOF,y+31.4,ink);for(const s of [-1,1])figure(m,g,s*2.6,.9,y+31.4,3.8,ink)
}
// The memorial church of the Hohenzollern: an eight-sided hall with chapels around it.
function memorial(m,f,y,ink){
  const c=move(f,-50.5,-3),half=11.2,eight=Array.from({length:9},(_,i)=>{const t=(-i*45+22.5)*Math.PI/180;return [half/Math.cos(Math.PI/8)*Math.cos(t),half/Math.cos(Math.PI/8)*Math.sin(t)]})
  box(m,c,0,12,-20,20,y-3,y+20,ink,'lead')
  around(c,[[12,20.2],[0,20.2]].reverse(),(g,l)=>side2(m,g,l,y,ink));around(c,[[12,-20.2],[0,-20.2]],(g,l)=>side2(m,g,l,y,ink))
  around(c,eight,(g,l,i)=>{storey(m,g,l,y+18,y+31,ink,{n:1,w:1.6,foot:y+21.6,head:y+28.4,arch:true,key:true});for(const s of [-1,1])pilaster(m,g,s*(l/2-.6),.45,y+19,y+31,ink)})
  mould(m,c,eight,y+31,scaled(CORNICE,1,1),ink);lid(m,{ring:eight.slice(0,-1).map(([a,b])=>at2(c,a,b))},y+33,'lead');const rows=bulge(10.8,8.4,7,1.6);vault(m,c.x,c.z,y+33,rows,COPPER,24);compass(c,8,q=>rib(m,q,y+33,rows,.3,PATINA,.25),Math.PI/8);cap(m,c,y+41,2.1,11.5,PATINA)
  // Five round chapels.
  compass(c,8,(q,i)=>{if(i<2||i>6)return;const k=move(q,i===4?12:11,0),r=5.6,ring=[...arc(0,0,r,90,-90,8)];root8(m,k,ring,y,ink);around(k,ring,(g,l,j)=>{storey(m,g,l,y,y+4,ink,{rough:true});storey(m,g,l,y+4,y+17.6,ink,j%2?{w:.7,foot:y+7,head:y+13.6,arch:true}:{});if(!(j%2))pilaster(m,g,0,.42,y+4,y+17.6,ink)});mould(m,k,ring,y+17.6,scaled(CORNICE,.9),ink);const s=bulge(5.8,4.6,5,0);vault(m,k.x,k.z,y+19.5,s,COPPER,16)
    const g=look(q,11.4);box(m,{...q},0,11,-5.4,5.4,y+16,y+19.6,ink,'lead')})
}
const side2=(m,g,l,y,ink)=>{root(m,g,l,y,ink);storey(m,g,l,y,y+4,ink,{rough:true});storey(m,g,l,y+4,y+18,ink,{n:2,w:1.2,foot:y+7,head:y+13.6,arch:true,key:true});for(const a of [-l/2+.6,0,l/2-.6])pilaster(m,g,a,.5,y+4,y+18,ink);mould(m,g,[[-l/2,0],[l/2,0]],y+18,scaled(CORNICE,.9),ink);railing(m,g,l,y+20,ink)}
const root8=(m,k,ring,y,ink)=>pieces(k,ring).forEach(({g,l})=>root(m,g,l,y,ink))
