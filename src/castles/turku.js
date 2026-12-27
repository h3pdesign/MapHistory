import {ASHLAR,BRICK,CLOTH,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/turku.js'

// Turku Castle. Outlines of the castle, its courts, the walls of the terraces and the shore from OpenStreetMap in metres around 22.2283 E, 60.4353 N.
// Heights from two photographs from the air and one from the park, fitted to the plan. Level 0 is the foot of the castle in the north-west.
const EDGE=418,LIP=5,SEA=-6,QUAY=-4.4
const RIVER=[[78,418],[71,403],[66,394],[69,383],[74,364],[79,354],[98,343],[101,338],[97,331],[276,233],[263,209],[116,290],[113,284],[120,259],[270,166],[286,147],[282,143],[362,86],[418,60],[418,-78],[390,-59],[100,179],[14,228],[-78,261],[-162,260],[-179,258],[-179,275],[-193,276],[-217,267],[-225,262],[-219,247],[-328,208],[-330,213],[-418,186],[-418,392],[-399,391],[-356,418]]
const CASTLE=[[-46.1,-14],[-41.2,.4],[-45.5,2],[-41.1,13.8],[-36.6,12.2],[-33.6,20],[5.7,15.9],[9.4,15.1],[9.8,19.7],[18.5,18.8],[17.4,13.5],[25.8,12],[26,25.5],[45.4,22.8],[48.4,26.2],[55.2,24.6],[56.2,20.7],[72,16.2],[75.5,22.3],[81.9,25.4],[89,24.2],[94,19.2],[95.3,12.4],[92.8,6.3],[87.3,2.4],[80.7,2.2],[71.3,-29.7],[73.8,-32],[73.7,-39.2],[16.9,-38.4],[18.2,-23],[3.1,-22.3],[-15.7,-21.3],[-26.4,-19.4]]
const FRONT=[[-46.1,-14],[-53,-4],[-56,-3],[-51,8],[-46,21],[-39,19],[-33.6,20],[-36.6,12.2],[-41.1,13.8],[-45.5,2],[-41.2,.4]]
const UPPER=[[-39,19],[-35,34],[-30,34],[28,27.4],[26,25.5],[25.8,12],[5.7,15.9],[-33.6,20]],LOWER=[[-35,34],[-31,45],[-26,60],[22,47],[36,43],[35,35],[28,27.4],[-30,34]]
const COURT=[[25.6,14.7],[69.4,6.2],[60.5,-27.1],[28,-26.3],[28.1,-24.1],[20.3,-23.8]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const far=(r,x,z)=>{let d=1e9;for(let i=0;i<r.length;i++){const [ax,az]=r[i],[bx,bz]=r[(i+1)%r.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
const town=townOf(around),STRIP=grow(RIVER,LIP),TERRACES=[FRONT,UPPER,LOWER]
/** The low hill of the castle in its park. */
function hill(x,z){
  const plain=-1.5-1.5*soft(z,8,42)-1.4*soft(-x,48,85);if(within(CASTLE,x,z))return -1.9
  if(TERRACES.some(t=>within(t,x,z)))return z>30?-3.2:-1.9
  const d=far(CASTLE,x,z),foot=x<18&&z<20?-.5:-1.3,t=Math.min(...TERRACES.map(r=>far(r,x,z)));return t<5&&(z>16||x<-45)?Math.min(mix(foot,plain,soft(d,3,20)),z>30?-2.7:mix(-.8,-1.8,soft(z,10,32))):mix(foot,plain,soft(d,3,20))
}
export function land(x,z,natural){
  const r=Math.hypot(x-15,z-5)
  if(Math.abs(x)<EDGE&&Math.abs(z)<EDGE){
    if(within(RIVER,x,z))return SEA-2.4
    if(within(STRIP,x,z))return QUAY-1.2
    const shore=QUAY+Math.max(0,far(RIVER,x,z)-LIP)*.12,wild=Math.max(QUAY,Math.min(natural*.85,shore));return r<175?mix(Math.min(hill(x,z),Math.max(shore,-3.2)),wild,soft(r,110,175)):wild
  }
  return town.dry(x,z)?Math.max(natural*.85,QUAY):SEA-2.4
}
const STONE='#a5988a',WHITE='#ded5c6',LIME='#eeebe4',COPPER='#a6bcb0',ROOF='#75777b',RED='#8d4a3b',DARK='#8f6152'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:WHITE,roof:ROOF,metal:'#35373a'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:DARK,pale:WHITE,copper:COPPER,tile:ROOF})
  const {up,put,slope,seams,stones,wall}=fieldwork(k,m,n,{stone:STONE,red:DARK,inks:['#a08e7e','#8a7566','#94887b','#b7a390','#a37f6c','#7b7068','#a89a88','#94705f','#bfae9b']}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),none={n:1,kind:'rect',over:false,sill:false,rim:0}
  const red={...none,w:1.2,h:1.15,frame:[RED,.11],bars:[4,4,RED],deep:.22},redArch={...red,h:1.55,kind:'round'},leaded=(w,h,kind='round')=>({...none,w,h,kind,frame:['#b9bfba',.06],bars:[Math.max(2,Math.round(w/.42)),Math.max(2,Math.round(h/.45)),'#b9bfba'],deep:.35}),slit=(w,h,kind='rect')=>({...none,w,h,kind,back:'dark',deep:.6}),door=(w,h,kind='round')=>({...none,w,h,kind,back:'door',deep:.45})
  const span=(l,c,e=2.4)=>Array.from({length:c},(_,i)=>e+(l-2*e)*i/Math.max(1,c-1)),free=list=>list.flatMap(([y,us,o])=>us.map(u=>[u,y,o.w,o.h])),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  const chimney=(x,z,y0,y1,s=1.1,ink='#4a4c50')=>k.using({ink,kind:PLAIN},()=>{const at={x,z,ux:.98,uz:-.2};k.box(at,s,s*.8,y0,y1);k.box(at,s+.3,s*.8+.3,y1-.3,y1)})
  /* A metal roof over one side: foot left and right, ridge right and left. */
  const sheet=(ink,a,b,c,d,every=.9)=>{slope(ink,SLATE,a,b,c,d);seams(ink===COPPER?'#79998b':'#3f4145',a,b,d,c,every)}
  /* A saddle roof over a wing: its outer and inner side, point by point. */
  const saddle=(o,q,eave,ridge,ink,over=.45)=>{
    const s=(p,c)=>{const l=Math.hypot(p[0]-c[0],p[1]-c[1]);return [p[0]+(p[0]-c[0])/l*over,p[1]+(p[1]-c[1])/l*over]},r=o.map((p,i)=>mid(p,q[i]));for(let i=0;i<o.length-1;i++){for(const e of [o,q])sheet(ink,up(s(e[i],r[i]),eave-.25),up(s(e[i+1],r[i+1]),eave-.25),up(r[i+1],ridge),up(r[i],ridge));loose('#3a3c40',PLAIN,()=>{k.beam(up(r[i],ridge+.03),up(r[i+1],ridge+.03),.3,.14);for(const e of [o,q])k.beam(up(s(e[i],r[i]),eave-.34),up(s(e[i+1],r[i+1]),eave-.34),.16,.16)})}
  }
  /* A tent roof over a ring. */
  const tent=(ring,eave,tip,ink,at,over=.7,every=.9)=>{const o=grow(ring,over),c=at||ring.reduce((s,p)=>[s[0]+p[0]/ring.length,s[1]+p[1]/ring.length],[0,0]),t=up(c,tip);for(let i=0;i<o.length;i++){const a=up(o[i],eave-.2),b=up(o[(i+1)%o.length],eave-.2);sheet(ink,a,b,t,t,every);loose('#3a3c40',PLAIN,()=>k.beam([a[0],a[1]-.1,a[2]],[b[0],b[1]-.1,b[2]],.18,.2));loose(ink===COPPER?'#7f9f91':'#45474b',PLAIN,()=>k.beam([a[0],a[1]+.05,a[2]],t,.14,.1))}k.using({ink:'#4a4c50',kind:PLAIN},()=>k.cone(...c,.14,.02,tip-.2,tip+1.1,6));return c}
  /* A gable above a front, with windows painted on it: [middle, foot, wide, high, round]. */
  const gable=(f,y,h,ink,list=[],at=.5,u0=0,u1=f.long,cope='#5b6a63')=>{const c=mix(u0,u1,at);k.using({ink,kind:PLASTER},()=>put([n.at(f,u0,y),n.at(f,u1,y),n.at(f,c,y+h)],[f.n[0],0,f.n[1]]));loose(cope,PLAIN,()=>{for(const u of [u0,u1])k.beam(n.at(f,u,y-.05,.12),n.at(f,c,y+h,.12),.3,.14)});for(const [u,s,w,v,round] of list)pin(f,u,s,w,v,round)}
  const pin=(f,u,s,w,v,round,back='#2f3436')=>{const p=(g,o)=>{const a=w/2+g,b=round?v-w/2:v+g;return [[u-a,s-g],[u+a,s-g],[u+a,s+b],...round?Array.from({length:5},(_,j)=>[u+a*Math.cos((j+1)*.5236),s+b+(a)*Math.sin((j+1)*.5236)]):[],[u-a,s+b]].map(q=>[...q])};loose('#c9c4b6',PLASTER,()=>n.sheet(f,p(.14),.02));loose(back,PLAIN,()=>n.sheet(f,p(0),.04));if(back==='#2f3436')loose('#b9bfba',PLAIN,()=>{const c=Math.max(2,Math.round(w/.42)),r=Math.max(2,Math.round(v/.45));for(let i=1;i<c;i++)k.beam(n.at(f,u-w/2+w*i/c,s,.07),n.at(f,u-w/2+w*i/c,s+v-(round?w*.12:0),.07),.05);for(let i=1;i<r;i++)k.beam(n.at(f,u-w/2,s+v*i/r,.07),n.at(f,u+w/2,s+v*i/r,.07),.05)})}
  /* Iron anchors in the walls. */
  const anchors=(f,ys,every=3.1)=>loose('#2f3032',IRON,()=>{for(const y of ys)for(let u=1.3;u<f.long-.6;u+=every){const v=u+(k.roll()-.5)*.8;k.beam(n.at(f,v,y-.45,.05),n.at(f,v+.08,y+.45,.05),.07)}}),pipe=(f,u,y0,y1,ink='#6f8f84')=>loose(ink,PLAIN,()=>k.beam(n.at(f,u,y0,.14),n.at(f,u,y1,.14),.17))
  /* A white frame of plaster around openings in stone. */
  const framed=(f,list,o=.05)=>loose(WHITE,PLASTER,()=>{for(const [u,y,w,h] of list){const a=w/2+.32;for(const [x0,x1,y0,y1] of [[u-a,u-w/2,y-.25,y+h+.3],[u+w/2,u+a,y-.25,y+h+.3],[u-w/2,u+w/2,y-.25,y],[u-w/2,u+w/2,y+h,y+h+.3]])n.sheet(f,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],o)}})
  const frieze=(f,y,u0=.3,u1=f.long-.3)=>loose('#9c7a69',PLAIN,()=>{for(let u=u0;u<u1;u+=.38)n.sheet(f,[[u,y],[u+.2,y],[u+.2,y+.22],[u,y+.22]],.03)})

  /* ---- The main castle ---- */
  const A=[-46.1,-14],B=[-41.2,.4],C=[-45.5,2],D=[-41.1,13.8],F=[-36.6,12.2],E=[-33.6,20],SE=[25.9,11.9],NE=[20.4,-23.3],EAVES=18.5,RIDGE=24.4,SPLIT=8
  const MAIN=[E,[5.7,15.9],SE,NE,[3.1,-22.3],[-15.7,-21.3],[-26.4,-19.4],A,B,F],HOLE=[[-30.3,6.7],[-10.2,4.2],[-2.8,3.8],[12.1,1.4],[11.1,-5.5],[7.6,-5.1],[7.2,-8.6],[-10.6,-7.6],[-27.7,-6.6],[-34.4,-4.6]]
  const fm=facesOf(MAIN),arched=leaded(1.4,2.2),pair=leaded(1.1,1.4),small=leaded(.9,1.2,'rect')
  const fronts=[
    [0,[[15.2,[9.6,13.4,19.4,25.6,31.4,36.2],arched],[10.6,[10.4,14,17.6],slit(.8,2.5,'round')],[10.8,[26,31.2,34.4],pair],[6.4,[5,22],slit(.5,.9)]]],[1,[[15.2,[1.6,6.8,11.4,16.4],arched],[10.4,[14.4,17.6],pair]]],
    [2,[[14.4,[4.7,8.8],leaded(1.8,2.1)],[10,[5,9.4],leaded(1.3,1.5,'rect')],[6.5,[5.2,10],leaded(1.2,1.3)],[1.9,[7],door(1.4,2.5,'rect')],[15.4,[27.4,32.4],leaded(1.5,2.1)],[11.4,[28.4,32],leaded(.9,2,'rect')],[6.8,[32],slit(.3,1)],[5.4,[32],slit(.3,.9)],[4,[29.3],slit(.6,.9)],[1.5,[29.3],door(1.3,2,'rect')]]],
    [3,[[15,[3,6.2,10,15],arched],[10.6,[4,11],pair],[5.6,[8],slit(.5,.9)]]],[4,[[15,[2,5.2,9.4,12.6,16.4],arched],[10.6,[4,11,15],pair]]],[5,[[15,[1.8,5.6,9],arched],[10.6,[4,8.4],slit(.8,2,'round')]]],[6,[[14.9,[3,6.4,10,13.6,17.6],arched],[11,[4.6,16.8],slit(.9,1.9,'round')],[11,[8.8],small],[10.4,[13],slit(.8,.9)],[1,[8.6],door(1.3,2.4)]]],
    [7,[[14.7,[4.4,9],leaded(1.7,2.3)],[15.2,[13.7],leaded(1,1.1)],[11.4,[13.7],leaded(1.1,1.4)],[10.7,[7.4],leaded(1.2,1.2)],[8,[6.8],leaded(.9,1.5,'rect')],[8.4,[11.5,13.6],slit(.55,.8)],[4.6,[7],slit(.6,.9,'round')],[1.8,[8.2],slit(.3,.6)]]],
    [9,[[15.4,[5.4],slit(.5,1.3)],[11.6,[4.2],slit(.45,1.4)]]]
  ],openings=fronts.flatMap(([i,l])=>rows(fm[i],l)),yard=facesOf([...HOLE].reverse()).flatMap(f=>f.long<6?[]:rows(f,[[15,span(f.long,Math.max(2,Math.round(f.long/3.6)),1.8),leaded(1.3,2)],[11,span(f.long,Math.max(2,Math.round(f.long/4.4)),2),pair],[3.1,[f.long*.4],door(1.4,2.5)]]))
  /* The ragged line between plaster and bare stone. */
  const ragged=(u,i)=>({2:13.4,7:8.6,9:14}[i]??12)+1.2*Math.sin(u*.55+i*1.7)+.7*Math.sin(u*1.7+i)
  story(['Main castle','Hauptburg'],['The castle of field stone was laid out around 1300 as a military fortress with four gates at the entrance to the town. Living quarters were built around the court. The upper storey belongs to the years 1556 to 1562, when Duke John, later King John III, turned it into a Renaissance castle.','Die Burg aus Feldstein wurde um 1300 als Festung mit vier Toren an der Einfahrt zur Stadt angelegt. Rund um den Hof entstanden Wohnflügel. Das obere Geschoss gehört in die Jahre 1556 bis 1562, als Herzog Johann, der spätere König Johann III., sie zum Renaissanceschloss umbauen ließ.'],()=>{
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(MAIN,-1.9,SPLIT,{under:false,holes:[HOLE],openings:openings.filter(o=>o[1]<SPLIT),yard:yard.filter(o=>o[1]<SPLIT)}));k.using({ink:WHITE,kind:PLASTER},()=>k.solid(MAIN,SPLIT,EAVES,{under:false,holes:[HOLE],openings:openings.filter(o=>o[1]>=SPLIT),yard:yard.filter(o=>o[1]>=SPLIT)}))
    for(const [i,l] of fronts){const f=fm[i],c=free(l);stones(f,-.4,SPLIT+.3,{many:2.4,big:1.25,clear:c});stones(f,SPLIT-.1,15.4,{many:5.4,big:1.25,clear:c,on:(u,y)=>y<ragged(u,i)&&!(Math.sin(u*.9+i*3)*Math.sin(y*.8+i)>.72)});framed(f,c.filter(q=>q[1]>4.4&&q[1]<(i===7?9:13)));if(i!==9)n.patches(f,.4,f.long-.4,12.4,EAVES-.3,Math.round(f.long*2.4),[],{inks:['#cfc4b3','#e6ded0','#c4b6a4'],inside:()=>true});anchors(f,[14.2],4.4)}
    loose('#6b7d74',PLAIN,()=>{for(const [i] of fronts)ledge(fm[i],0,fm[i].long,EAVES-.35,.22,.2)});for(const [i,u] of [[0,1],[1,20],[2,12],[2,23.4],[3,.4],[6,.4],[6,12],[7,14.9]])pipe(fm[i],u,.4,EAVES-.2)
    // Boulders at the foot.
    loose('#9b9187',PLAIN,()=>{for(const [i,c] of [[6,16],[3,9],[4,8]])for(let j=0;j<c;j++){const [x,z]=fm[i].at(k.roll()*fm[i].long,.7+k.roll()),r=.3+k.roll()*.5,y=ground(x,z);k.cone(x,z,r,r*.5,y-.3,y+r*.7,6,{under:false})}})
    // The gables.
    gable(fm[7],EAVES-.02,RIDGE-EAVES,WHITE,[[3.5,18.9,.8,1],[6.4,18.9,.8,1],[9.4,18.9,.8,1],[6.4,21.4,.25,.7]],.5,0,12.6);gable(fm[2],EAVES-.02,RIDGE-EAVES,WHITE,[[3,18.6,1.1,1.1],[6,18.7,1.3,1.6,1],[9,18.7,1,1.2,1],[6.1,21.6,.6,.8,1]],.5,0,11.9);gable(fm[2],EAVES-.02,RIDGE-EAVES,WHITE,[[27.2,18.8,.7,.9],[29.8,18.7,1.2,1.7,1],[32.2,18.8,.7,.9]],.5,24.6,35.6)
    loose('#4a3b30',WOOD,()=>k.beam(n.at(fm[2],30,21.6,-.2),n.at(fm[2],30,22,1.7),.35,.35))
    const g=face([-38.5,7.3],E);k.using({ink:WHITE,kind:PLASTER},()=>put([n.at(g,0,EAVES-.02),n.at(g,g.long,EAVES-.02),n.at(g,g.long/2,RIDGE)],[g.n[0],0,g.n[1]]));loose('#5b6a63',PLAIN,()=>k.beam(n.at(g,g.long,EAVES,.12),n.at(g,g.long/2,RIDGE+.05,.12),.3,.14));pin(g,g.long-6.4,20.2,1.4,1.7,0,'#8a6742');pin(g,g.long-6.2,18.6,.6,.7);pin(g,g.long-4,18.6,.6,.7)
  })
  story(['Roofs of the main castle','Dächer der Hauptburg'],['Green copper covers the wings and towers.','Grünes Kupfer deckt Flügel und Türme.'],()=>{
    saddle([A,[-26.4,-19.4],[-15.7,-21.3],[3.1,-22.3],NE],[[-42,-2.1],[-27.7,-6.6],[-12,-7.6],[5,-8.4],[22.2,-12.2]],EAVES,RIDGE-.05,COPPER);saddle([E,[-12,17.8],[5.7,15.9],SE],[[-38.5,7.3],[-10.2,4.2],[7,2],[24.1,0]],EAVES,RIDGE-.05,COPPER)
    // The lower roofs between wings and towers.
    const f=fm[7],q=(u,y,o)=>n.at(f,u,y,o);sheet(COPPER,q(12.2,EAVES,.3),q(15.4,EAVES,.3),q(16,21.8,-5),q(9,21.8,-5));sheet(COPPER,q(9,21.8,-5),q(16,21.8,-5),q(16,EAVES,-10.4),q(12,EAVES,-10.4));const e=fm[2],r=(u,y,o)=>n.at(e,u,y,o);for(const [a,b,c] of [[11.6,12.6,9.6],[24.8,23.8,26.6]])sheet(COPPER,r(a,EAVES,.2),r(b,EAVES,.2),r(b,21,-5),r(c,21,-5))
    chimney(8.6,8,22,27.6,1.7,'#5f8076');chimney(-22,-13.6,22.6,27,1.2,'#5f8076');chimney(12,-17,22.6,26.6,1.1,'#5f8076')
  })
  const tower=(name,text,ring,eave,tip,lists,more)=>story(name,text,()=>{
    const f=facesOf(ring),o=lists.flatMap(([i,l])=>rows(f[i],l)),cut=more.cut;k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,-1.9,cut,{under:false,openings:o.filter(q=>q[1]<cut)}));k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring,cut,eave,{under:false,openings:o.filter(q=>q[1]>=cut)}))
    more.draw(f,i=>free(lists.filter(l=>l[0]===i).flatMap(l=>l[1])));f.forEach(g=>{loose('#5b6a63',PLAIN,()=>ledge(g,0,g.long,eave-.3,.26,.24));n.patches(g,.3,g.long-.3,cut+.6,eave-.5,34,[],{inks:['#cfc4b3','#e6ded0','#c9a593'],inside:()=>true})});tent(ring,eave,tip,COPPER)
  })
  const niche={...none,w:2.1,h:1.5,kind:'round',back:'dark',deep:1.2},WT=[D,[-29.3,9.4],[-33.7,-2.4],C],ET=[[12.3,1.8],[24.2,0],[22.2,-12.2],[10.3,-10.3]]
  tower(['West tower','Westturm'],['The larger tower stands in the middle of the western front, towards the harbour. Wide openings lie under its roof, and a walled-up arch above the gate.','Der größere Turm steht in der Mitte der Westfront zum Hafen. Unter seinem Dach liegen breite Öffnungen, über dem Tor ein vermauerter Bogen.'],WT,30.3,36.6,
    [[3,[[27.1,[2.8,8.9],niche],[27,[5.8],{...door(1.1,1.8),deep:.9}],[29,[5.8],slit(.45,.7,'round')],[20.5,[4.9],leaded(1.3,1.5,'rect')],[21.7,[9.2],leaded(.6,1.2,'rect')],[15.9,[4.8],leaded(1.3,1.8,'rect')],[18.2,[9.1],leaded(.6,1.1,'rect')],[17,[6.9],slit(.15,1.1)],[11.9,[4.9],leaded(1.7,1.9,'rect')],[6.2,[6.2],{...none,w:2.4,h:3.4,kind:'round',back:'wall',deep:.5}],[7.8,[4.2],slit(.4,.6)],[.6,[6.1],door(2,2.6)]]],[2,[[27,[3.6,8],niche]]],[1,[[27,[4,8.6],niche]]],[0,[[27,[4,8],niche],[22,[6],leaded(.8,1.3,'rect')]]]],
    {cut:25.4,draw:(f,c)=>{for(const i of [0,2,3])stones(f[i],-.4,25.3,{many:2.8,big:1.25,clear:c(i),on:(u,y)=>i===3||y>EAVES-1||(i?u>6:u<6)});stones(f[1],EAVES,25.3,{many:2.4,big:1.25});framed(f[3],c(3).filter(q=>q[1]>11&&q[1]<24));const g=f[3];loose('#cdc2b2',PLASTER,()=>{for(const [a,b,y0,y1] of [[4,5.1,.5,6],[7.1,8.2,.5,5.4],[5.1,7.1,3.3,6.1]])n.sheet(g,[[a,y0],[b,y0],[b,y1],[a,y1]],.05);for(const q of [f[3],f[2]])for(let y=.6;y<25;y+=1.5)for(const [a,b] of [[0,.75],[q.long-.75,q.long]])n.sheet(q,[[a,y],[b,y],[b,y+.9],[a,y+.9]],.1)});loose('#a8705c',PLAIN,()=>arch(g,6.2,6.2,8.4,1.22,.3,.07,9));loose(STONE,ASHLAR,()=>{for(let i=0;i<4;i++)block(g,3.4-i*.4,8.8+i*.4,-1.6,.55-i*.27,1.2+i*.45,0)});stones(g,6.3,9.2,{many:4,on:(u,y)=>Math.abs(u-6.2)<1&&y<8.7});anchors(g,[25.9],3);pipe(g,.15,.4,30)}})
  tower(['East tower','Ostturm'],['The second tower rises above the court of the bailey. Friezes of brick mark how it was raised step by step.','Der zweite Turm erhebt sich über dem Hof der Vorburg. Friese aus Backstein zeigen, wie er Stufe um Stufe aufgestockt wurde.'],ET,31.4,37,
    [[1,[[25.2,[3.2,6.3,9.1],{...door(1.15,1.5),back:'dark',deep:.9}],[17.9,[5.6],leaded(1.3,1.7)],[14.4,[6.7],leaded(1.4,1.9)],[14.4,[4.3],slit(.7,1.8)]]],[3,[[25.6,[4,8],{...door(1,1.4),back:'dark'}]]],[2,[[25.4,[3.4,8.6],{...door(1,1.5),back:'dark'}]]],[0,[[25.4,[3.4,8.6],{...door(1,1.5),back:'dark'}]]]],
    {cut:14.2,draw:(f,c)=>{stones(f[1],-.4,14,{many:2.2,big:1.2,clear:c(1),on:u=>u>1&&u<11});stones(f[1],16.8,21.6,{many:3.2,big:1.2,clear:c(1),on:(u,y)=>u>1.7+Math.sin(y*2)*.4&&u<11.3+Math.sin(y*1.7)*.4&&!(Math.abs(u-5.6)<1.3+.5*Math.sin(y*3))});frieze(f[1],22.6);frieze(f[1],14.7);for(const i of [0,2,3])stones(f[i],EAVES,22.4,{many:2,big:1.2});framed(f[1],c(1).filter(q=>q[1]>17&&q[1]<20))}})
  story(['Inner court','Innenhof'],['The small court is divided by a lower wing with a flat roof of copper.','Den kleinen Hof teilt ein niedriger Querbau mit flachem Kupferdach.'],()=>{
    k.using({ink:'#a39a8d',kind:PAVING},()=>k.lid(HOLE,2.95));const R=[[-10.2,4.2],[-3.4,3.9],[-4.4,-7.9],[-10.6,-7.6]],f=facesOf(R);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(R,2,12.6,{under:false,openings:[1,3].flatMap(i=>rows(f[i],[[9,[2.6,6,9.4],pair],[5.4,[3.4,8],pair],[2.95,[6],door(1.5,2.4)]]))}));sheet(COPPER,up([-10.8,4.2],12.5),up([-10.8,-7.6],12.5),up([-7.2,-7.8],14.4),up([-7.2,4],14.4));sheet(COPPER,up([-3,4],12.5),up([-3.8,-7.9],12.5),up([-7.2,-7.8],14.4),up([-7.2,4],14.4))
  })
  story(['Porch in the court of the bailey','Vorbau im Hof der Vorburg'],['A white building with a stepped outline leans against the east tower. Its lower windows are framed in worn brick.','Ein weißer Bau mit abgestuftem Umriss lehnt am Ostturm. Seine unteren Öffnungen sind mit verwittertem Backstein gefasst.'],()=>{
    const R=[[23.9,0],[28.4,-1.1],[26.6,-13],[22,-12.2]],f=facesOf(R),g=f[1],lo=6.8,ink='#ddd3c4';const low=[[1.35,[5.6],door(1.2,2)],[1.7,[2.3,7.9,9.3],{...none,w:1.15,h:1.6,kind:'round',back:'wall',deep:.45}],[5,[5.7],slit(1.4,1.8,'round')]]
    k.using({ink,kind:PLASTER},()=>{k.solid(R,-1.9,lo,{under:false,openings:[...rows(g,low),...rows(f[0],[[1.4,[1.8],door(1.1,2)]])]});const mids=[n.at(g,3.1,0,-5),n.at(g,3.1,0),n.at(g,8.4,0),n.at(g,8.4,0,-5)].map(p=>[p[0],p[2]]);k.solid(mids,lo,12.5,{under:false,openings:rows(facesOf(mids)[1],[[9.6,[2.6],leaded(1,1.4)]])});for(const [a,b] of [[0,3.1],[g.long,8.4]])put([n.at(g,a,lo),n.at(g,b,lo),n.at(g,b,9.9)],[g.n[0],0,g.n[1]]);put([n.at(g,3.1,12.5),n.at(g,8.4,12.5),n.at(g,5.75,15)],[g.n[0],0,g.n[1]])})
    for(const [a,b] of [[-.4,3.1],[g.long+.4,8.4]]){sheet(COPPER,n.at(g,a,lo-.3,.35),n.at(g,a,lo-.3,-5),n.at(g,b,9.95,-5),n.at(g,b,9.95,.35));loose('#3f4543',PLAIN,()=>k.beam(n.at(g,a,lo-.35,.3),n.at(g,b,9.9,.3),.24,.2))}
    for(const u of [2.8,8.7]){sheet(COPPER,n.at(g,u,12.3,.35),n.at(g,u,12.3,-5),n.at(g,5.75,15.05,-5),n.at(g,5.75,15.05,.35));loose('#3f4543',PLAIN,()=>k.beam(n.at(g,u,12.25,.3),n.at(g,5.75,15,.3),.24,.2))}chimney(23,-3.4,12.6,16,.7,'#5f8076')
    n.patches(g,.3,11.6,1.4,3.8,46,rows(g,low),{inks:['#a06b57','#8f5a49','#b98a74'],inside:u=>u>6.6&&u<10.6||u>1.5&&u<3.2});framed(g,[[5.7,5,1.4,1.8]]);anchors(g,[6.2],2.6)
  })
  story(['Annexe towards the river','Anbau zum Fluss'],['A narrow block of stone stands before the southern wing on the terrace.','Ein schmaler Block aus Stein steht vor dem Südflügel auf der Terrasse.'],()=>{
    const R=[[9.8,19.7],[18.5,18.8],[17.4,13.5],[9,15.2]],f=facesOf(R),l=[[7.6,[2.2,6],small]];k.using({ink:WHITE,kind:PLASTER},()=>k.solid(R,-1.9,10.4,{under:false,openings:rows(f[0],l)}));for(const g of [f[0],f[1],f[3]])stones(g,2,6.4,{many:3,big:1.2});const g=f[0];sheet(COPPER,n.at(g,-.4,10.3,.5),n.at(g,g.long+.4,10.3,.5),n.at(g,g.long+.4,13.4,-5.2),n.at(g,-.4,13.4,-5.2));loose(WHITE,PLASTER,()=>{for(const u of [0,g.long])put([n.at(g,u,10.4),n.at(g,u,10.4,-5),n.at(g,u,13.2,-5)],[g.d[0]*(u?1:-1),0,g.d[1]*(u?1:-1)])})
    const p=[[19.6,15.6],[23.4,14.8],[22.8,12.4],[19.2,13.2]];k.using({ink:'#4b3b32',kind:WOOD},()=>k.solid(p,3.4,6,{under:false}));tent(p,6,6.8,COPPER,null,.3)
  })

  /* ---- The bailey ---- */
  const LIMEKIT=(ring,y0,y1,list,{deck=[],rough=4}={})=>{const f=facesOf(ring);k.using({ink:LIME,kind:PLASTER},()=>k.solid(ring,y0,y1,{under:false,openings:list.flatMap(([i,l])=>rows(f[i],l))}));for(const [i,l] of list){if(rough)stones2(f[i],-.9,rough,free(l));anchors(f[i],[y1-.8,(y1+rough)/2],3.4)}return f}
  /* White-washed field stones at the foot of the walls. */
  const stones2=(f,y0,y1,clear)=>{for(let i=0,c=Math.round(f.long*(y1-y0)*.9);i<c;i++){const u=.5+k.roll()*(f.long-1),y=y0+k.roll()**1.4*(y1-y0),a=.2+k.roll()*.4,b=a*.5;if(clear.some(([v,s,w,h])=>Math.abs(u-v)<w/2+a+.4&&y+b>s-.3&&y-b<s+h+.6))continue;loose(['#dcd8cf','#e4e0d8','#d3cec4'][i%3],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>[u+Math.cos(j*1.05)*a,y+Math.sin(j*1.05)*b]),.04))}}
  const dormer=(f,u,y,back)=>{const p=(a,h,o)=>n.at(f,u+a,h,o);loose('#4a4c50',WOOD,()=>{put([p(-.65,y,-back),p(.65,y,-back),p(.65,y+1.3,-back),p(0,y+1.9,-back),p(-.65,y+1.3,-back)],[f.n[0],0,f.n[1]]);for(const s of [-1,1])put([p(s*.65,y,-back),p(s*.65,y+1.3,-back),p(s*.65,y+1.3,-back-1.8)],[f.d[0]*s,0,f.d[1]*s])});loose('#2c2d30',PLAIN,()=>n.sheet(f,[[u-.35,y+.2],[u+.35,y+.2],[u+.35,y+1.1],[u-.35,y+1.1]],-back+.03));for(const s of [-1,1])slope(ROOF,SLATE,p(s*.95,y+1.1,-back+.3),p(0,y+2,-back+.3),p(0,y+2,-back-2.8),p(s*.95,y+1.1,-back-1.6))}
  const TOP=10,CREST=14.2
  story(['North wing of the bailey','Nordflügel der Vorburg'],['In the Middle Ages the castle received baileys in the south and east. The white northern wing runs along the street, almost closed on the outside and full of red windows towards the court.','Im Mittelalter erhielt die Burg Vorburgen im Süden und Osten. Der weiße Nordflügel begleitet die Straße, außen fast geschlossen, zum Hof voller roter Fenster.'],()=>{
    const R=[[18.4,-23.5],[28.1,-24.1],[62,-27.1],[70,-29],[72,-39.2],[16.9,-38.4]],f=LIMEKIT(R,-1.9,TOP,[[1,[[7.7,[1.8,5,8,11,14.4,17.2,22.8,25.2,29,31.4],red],[4.9,[1.8,5,8,11,14.4,29,31.4],red],[2.6,[25],{...red,h:.7}],[1.6,[1.8,8.4,14.6,19.4,29.6],red],[.8,[17.2],door(1.2,2.4,'rect')],[.4,[24,32.4],door(1.7,2.3,'rect')]]],[0,[[7.7,[3,6.6],red],[4.9,[3,6.6],red],[1.6,[3],red],[1.2,[6.8],door(1.3,2.4,'rect')]]],[4,[[7.6,[8.4,28.6,31.6,38,42.4,46,49.4,52.6],{...red,h:1}],[5,[37.6,40.8,45.6,49,52.4],{...red,h:1}],[4.4,[8.4],red],[7.4,[22.6],leaded(1.1,1.2)]]]]);saddle([[16.9,-38.4],[45,-38.8],[64.9,-39.1]],[[18.2,-23.6],[44,-25.6],[64.4,-27.8]],TOP,CREST,ROOF)
    const g=f[5];gable(face([16.9,-38.4],[18.3,-23.5]),TOP-.02,CREST-TOP,LIME,[],.5,0,14.9,'#45474b');for(const u of [12.6,30.4])dormer(f[1],u,10.6,1.1);for(const [x,h] of [[22,17],[31,16.8],[40.6,17],[52,16.8],[60,17]])chimney(x,-31.4,13,h,1.3);for(const u of [2,20,36,50])pipe(f[4],u,-.8,TOP-.2,'#4a4c50');for(const u of [11,27])pipe(f[1],u,.6,TOP-.2,'#4a4c50')
    // The low wall that joins the wing to the main castle.
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([[18.6,-22.8],[20.6,-23],[20.4,-24.4],[18.4,-24.2]],-1.9,7,{under:false}))
  })
  story(['Corner tower','Eckturm'],['The tower at the north-eastern corner is taller than the wings, with small round-headed openings on four levels.','Der Turm an der Nordostecke überragt die Flügel, mit kleinen rundbogigen Öffnungen auf vier Höhen.'],()=>{
    const R=[[63.4,-28.6],[71.3,-29.7],[73.9,-32],[73.8,-39.4],[64.4,-39.3]],o=slit(.8,1,'round'),f=LIMEKIT(R,-1.9,13.4,[[2,[[11.1,[2.4],o],[8.6,[3.6],o],[6.2,[3.2],o],[2.2,[2],o],[-1,[6.2],door(.9,1.9,'rect')]]],[1,[[11.2,[1.7],{...o,h:.9}]]],[3,[[11.4,[3],{...o,w:1.4,h:1.1}],[8.6,[5],{...o,w:1}],[6.4,[5],{...o,w:1}],[2.4,[3.6],{...o,w:1.1}]]]],{rough:2.4});tent(R,13.4,20.2,ROOF,[68.6,-34.4],.55)
  })
  const gate=[[66.4,-7.1],[77.1,-10.3],[74.9,-17.8],[64.2,-14.6]]
  story(['East wing with the gate tower','Ostflügel mit dem Torturm'],['The gate leads through a tower in the middle of the eastern wing. A coat of arms in sandstone hangs over the arch, and the flag flies from the roof.','Das Tor führt durch einen Turm in der Mitte des Ostflügels. Über dem Bogen hängt ein Wappen aus Sandstein, und auf dem Dach weht die Fahne.'],()=>{
    const S=[[69.4,6.2],[80.7,2.2],[77.1,-10.3],[66.4,-7.1]],N=[[64.2,-14.6],[74.9,-17.8],[71.3,-29.7],[60.5,-27.1]],two=[[7.7,[1.9,5.1,7.2,10.6],red],[4.6,[1.7,4.9,7.1,10.5],red]]
    const s=LIMEKIT(S,-1.9,TOP,[[1,two],[3,[[7.7,[2.2,5.4,8.6,12],red],[4.8,[2.2,5.4,8.6,12],red],[1.2,[2.2,5.4],red],[-.6,[10.6],door(1.1,2.1,'rect')]]]]),q=LIMEKIT(N,-1.9,TOP,[[1,[[7.6,[1,4,5.9,10.6],redArch],[4.6,[1.1,4.2,6.1,11],red]]],[3,[[7.7,[4,8,11],red],[4.8,[4,8,11],red],[1.2,[3.8,8,11],red]]]]);saddle([[82,6],[77.1,-10.3]],[[70.8,10],[66.4,-7.1]],TOP,CREST,ROOF);saddle([[74.9,-17.8],[70.4,-33]],[[64.2,-14.6],[59.6,-30]],TOP,CREST,ROOF)
    const f=LIMEKIT(gate,-1.9,14.6,[[1,[[11.8,[2.3,5],red],[8.1,[2.2,4.9],red],[4.8,[2.2,4.9],red],[-.75,[3.7],{...none,w:2.6,h:3.7,kind:'round',back:'dark',deep:1.6}]]],[3,[[11.8,[2.6,5.2],red],[8.2,[2.6,5.2],red],[5.4,[2.6,5.2],red],[-.4,[3.6],{...none,w:2.8,h:2.9,kind:'round',back:'dark',deep:1.6}]]]],{rough:2});const [x,z]=tent(gate,14.6,17.4,ROOF)
    const g=f[1];loose('#5c5048',WOOD,()=>{n.sheet(g,[[2.5,-.75],[4.9,-.75],[4.9,1.2],[4.2,1.95],[3.2,1.95],[2.5,1.2]],-1.5);});loose('#a69c90',ASHLAR,()=>block(g,3.25,3.95,4.4,5.2,.12));loose('#8d8377',PLAIN,()=>block(g,3.4,3.8,4.55,5.05,.2));for(const [t,u] of [[g,.1],[g,7.7]])pipe(t,u,-.8,14.2,'#3f4145')
    loose('#e8e6df',PLAIN,()=>k.cone(x,z,.09,.05,17.3,24,6));for(const [a,b,c,d,ink] of [[0,1,0,1,'#2a4a86'],[.4,.62,.3,.7,'#d8b13c']])k.using({ink,kind:CLOTH,loose:true},()=>{const p=(s,t)=>[x+s*1.6,21.8+t*2+Math.sin(s*3)*.12,z+s*1.9+(ink==='#2a4a86'?0:.02)],v=[p(a,c),p(b,c),p(b,d),p(a,d)];k.polygon(v);k.polygon([...v].map(w=>ink==='#2a4a86'?w:[w[0],w[1],w[2]-.04]).reverse())})
    for(const [x,z] of [[72.6,-3.6],[74.6,1],[68.4,-20.4],[66.6,-26]])chimney(x,z,12.8,17,1.2);dormer(s[3],6.4,10.6,1.1);dormer(q[3],6.6,10.6,1.1)
  })
  story(['South wing of the bailey','Südflügel der Vorburg'],['The southern wing ends in a gable beside the terrace. A tower with five sides steps out of its front.','Der Südflügel endet mit einem Giebel an der Terrasse. Aus seiner Front tritt ein fünfeckiger Turm.'],()=>{
    const R=[[26,25.5],[45.4,22.8],[56.2,20.7],[76,15.2],[73.6,5.2],[69.4,6.2],[25.6,14.7]],f=LIMEKIT(R,-1.9,TOP,[[0,[[7.6,[4,8,13,16.4],{...red,h:1}],[4.8,[5,14],{...red,w:1}]]],[2,[[7.4,[2.4,6.6,10.6],{...red,h:1.3}],[7.4,[16.4],{...red,h:1.3}]]],[5,[[7.7,[1.8,5.2,8.2,11.4,14.2,18.2,21.6,26,29,32,35,38.4,41.8],{...red,w:1.1}],[4.8,[14.2,18.2,21.6,26,29,32,35,38.4,41.8],{...red,w:1.1}],[1.4,[4.6,12,22,27.6,34,40],{...red,w:1.1}],[.6,[18,31],door(1.2,2.4,'rect')],[-.3,[8],door(1.9,2.5,'rect')]]]]);saddle([[26,25.5],[45.4,22.8],[56.2,20.7],[78,14.6]],[[25.6,14.7],[45,11],[56,8.8],[75.6,5]],TOP,CREST,ROOF)
    const w=face([25.6,14.7],[26,25.5]);gable(w,TOP-.02,CREST-TOP,LIME,[],.5,0,w.long,'#45474b');for(const u of [3.4,7.8]){pin(w,u,8.2,.75,1.6);loose(RED,PLAIN,()=>{for(const s of [-.4,.4])k.beam(n.at(w,u+s,8.2,.08),n.at(w,u+s,9.8,.08),.1)})}loose('#c9c5bb',PLAIN,()=>ledge(w,0,w.long,7.4,.14,.1))
    for(const u of [9,29])dormer(f[5],u,10.6,1.1);for(const [x,z] of [[29,19.8],[34.6,18.8],[50,16.6],[61,13.8]])chimney(x,z,13,17,1.3)
    // The five-sided tower.
    const T=[[45,22.9],[48.3,26.4],[55.3,24.7],[56.4,20.6],[54.6,14],[43.6,16.2]],o=slit(.9,1.2,'round'),t=LIMEKIT(T,-2.6,12.4,[[0,[[10,[1.4,3.4],{...o,w:.6}],[7.2,[1.4,3.4],{...o,w:.6}],[3.6,[2.6],{...o,w:.7}]]],[1,[[9.9,[3.6],{...o,w:1.2}],[7,[3.6],{...o,w:1.1}],[3.8,[3],{...o,w:1.2,h:1.1}]]],[2,[[9.9,[2],{...o,w:.7}],[5,[2],{...o,w:.7}]]]],{rough:3.4});tent(T,12.4,17,ROOF,[50.4,20],.5)
    // Small buildings at the end of the terrace.
    const h=[[26,29.4],[31.4,28.6],[30.8,24.2],[25.6,24.9]],p=LIMEKIT(h,-2.6,4.2,[[0,[[-1.2,[3.6],door(1.5,2.4)]]]],{rough:0});sheet(ROOF,n.at(p[0],-.4,4.1,.4),n.at(p[0],5.9,4.1,.4),n.at(p[0],5.9,6.2,-4.4),n.at(p[0],-.4,6.2,-4.4))
  })
  story(['Round tower','Rundturm'],['The low round tower at the south-eastern corner is almost 24 metres wide. Its walls stand under a broad tent roof.','Der niedrige Rundturm an der Südostecke ist fast 24 Meter breit. Seine Mauern stehen unter einem breiten Zeltdach.'],()=>{
    const [x,z,r]=[84,13.5,11.8],ends=[...[20,58,96,134,172,205].map(b=>[b,7.4]),...[36,96,134,172].map(b=>[b,4]),...[96,150,205].map(b=>[b,.6])].map(([b,y])=>[b,y,1.25,1.5]);k.using({ink:LIME,kind:PLASTER},()=>n.round(x,z,r,-2.6,10.2,ends.map(([b,y,w,h])=>[b,[[y,{...red,w,h}]]]),{n:48,ink:LIME}))
    for(let i=0;i<260;i++){const b=k.roll()*250-10,y=-1.6+k.roll()**1.5*4.6,a=.25+k.roll()*.4;if(ends.some(([q,s,w,h])=>Math.abs(((q-b+540)%360)-180)/57.3*r<2&&y>s-.6&&y<s+h+.6))continue;loose(['#dcd8cf','#d3cec4','#c9b3a4'][i%3],PLAIN,()=>n.sheet(side(x,z,r+.05,b,2),Array.from({length:6},(_,j)=>[1+Math.cos(j*1.05)*a,y+Math.sin(j*1.05)*a*.5]),0))}
    n.turned(x,z,[[12.5,10],[12.3,10.3],[.5,18.4],[.1,18.9]],{n:24,ink:ROOF,seams:48});chimney(82,10.4,14.5,19.6,1.4);loose('#4a4c50',PLAIN,()=>{for(const b of [48,112,190]){const p=side(x,z,r+.12,b,.4);k.beam(n.at(p,.2,-1.2),n.at(p,.2,10),.18)}})
    // Cobbles around the foot.
    loose('#a19a8f',PLAIN,()=>{for(let i=0;i<220;i++){const a=(k.roll()*230-10)/57.3,d=r+.3+k.roll()*1.8,px=x+d*Math.sin(a),pz=z-d*Math.cos(a),q=.14+k.roll()*.2,y=ground(px,pz);k.cone(px,pz,q,q*.5,y-.1,y+q*.7,5,{under:false})}})
  })
  /* The paving of the court falls from the main castle to the gate. */
  const slab=(x,z)=>1.35-(x-22)*.0405
  story(['Court of the bailey','Hof der Vorburg'],['Rounded field stones pave the court. A well covered with boards lies in the south-western corner.','Runde Feldsteine pflastern den Hof. In der südwestlichen Ecke liegt ein mit Bohlen gedeckter Brunnen.'],()=>{
    k.using({ink:'#a58c7e',kind:PLAIN},()=>{for(const q of [[[25.6,14.7],[69.4,6.2],[66,-6.6],[24.2,-.4]],[[24.2,-.4],[66,-6.6],[64,-14],[22.2,-12.2]],[[22.2,-12.2],[64,-14],[60.5,-27.1],[28,-24],[20.3,-23.6]]])put(q.map(([x,z])=>[x,slab(x,z),z]),[0,1,0])})
    for(let i=0;i<2600;i++){const x=21+k.roll()*48,z=-26.4+k.roll()*40;if(!within(COURT,x,z))continue;const a=.16+k.roll()*.26,t=k.roll()*6,y=slab(x,z)+.035;loose(['#b9b0a2','#a69d92','#c4b8a8','#8f8a83','#b39a8a'][i%5],PLAIN,()=>put(Array.from({length:6},(_,j)=>[x+Math.cos(t+j*1.047)*a,y,z+Math.sin(t+j*1.047)*a*.68]),[0,1,0]))}
    const [x,z]=[33,8.6],y=slab(x,z);k.using({ink:'#8f8b80',kind:RUBBLE},()=>k.cone(x,z,2.5,2.4,y-.2,y+.6,16));loose('#6a5e4e',WOOD,()=>{k.cone(x,z,1.9,1.9,y+.6,y+.78,16);for(const s of [-.4,.4])k.box({x,z:z+s,ux:1,uz:0},3.2,.22,y+.78,y+.94)});loose('#3c3a37',WOOD,()=>{for(const [a,b] of [[31,-15],[35,-17],[36,2],[40,-20]]){const h=slab(a,b);k.box({x:a,z:b,ux:.9,uz:.43},2.2,.7,h+.7,h+.8);for(const s of [-.7,.7]){const c=[a-s*.43,b+s*.9];k.box({x:c[0],z:c[1],ux:.9,uz:.43},2.2,.3,h+.42,h+.5)}for(const s of [-.8,.8])k.box({x:a+s*.9,z:b+s*.43,ux:.43,uz:-.9},1.7,.12,h,h+.42)}})
    // The ramp and stair to the door of the southern wing.
    const f=fm[2];loose('#3a3634',WOOD,()=>block(f,1.4,9,1.2,1.85,2.6,0));loose('#2f3032',IRON,()=>{for(let u=1.4;u<=9;u+=.95)k.beam(n.at(f,u,1.8,2.5),n.at(f,u,2.8,2.5),.05);k.beam(n.at(f,1.4,2.8,2.5),n.at(f,9,2.8,2.5),.06)})
  })

  /* ---- Terraces and park ---- */
  const grass=(ring,y,ink='#717f4c',kind=EARTH)=>k.using({ink,kind,loose:true},()=>k.lid(ring,y))
  story(['Terraces','Terrassen'],['Walls of field stone and brick hold the ground around the main castle. Thick buttresses of rough stone stand before the southern one.','Mauern aus Feldstein und Backstein halten das Gelände um die Hauptburg. Vor der südlichen stehen dicke Pfeiler aus rohem Stein.'],()=>{
    grass(FRONT,.3,'#a89c8b',PLAIN);grass(UPPER,2);grass(LOWER,-1)
    // A path, worn patches and tufts on the grass.
    loose('#b0a08f',PAVING,()=>{const p=[[-29,41],[-24,50],[-6,45],[18,41],[31,38]];for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]);put([[0,-.9],[f.long,-.9],[f.long,.9],[0,.9]].map(([u,o])=>up(f.at(u,o),-.94)),[0,1,0])}});for(const [ring,y,c] of [[UPPER,2,230],[LOWER,-1,320]])for(let i=0;i<c;i++){const x=-38+k.roll()*74,z=13+k.roll()*46,a=.5+k.roll()*1.3;if(!within(ring,x,z)||far(ring,x,z)<a+.3)continue;loose(['#76844d','#6c7b48','#7a8751','#728049'][i%4],EARTH,()=>put(Array.from({length:7},(_,j)=>[x+Math.cos(j*.9)*a*(.8+k.roll()*.4),y+.025+i%7*.004,z+Math.sin(j*.9)*a*(.6+k.roll()*.4)]),[0,1,0]))}
    loose('#5d7040',LEAVES,()=>{for(const [x,z,q,y] of [[-20,31,1.2,-1],[-6,30.4,1,-1],[8,29.6,1.3,-1],[-31,22,1.1,2],[-14,21,1,2],[2,18.4,1.1,2],[30,33,1.2,-1]]){k.cone(x,z,q,q*.8,y,y+q*.8,8,{under:false});k.cone(x,z,q*.8,.15,y+q*.8,y+q*1.25,8,{under:false})}})
    wall([[-53,-4],[-56,-3],[-51,8],[-46,21],[-39,19]],{top:.45,thick:.9,y0:-4,low:-2,many:3,back:0});wall([[-39,19],[-35,34]],{top:2.4,thick:1.1,y0:-4,low:-2.4,many:3,back:0});wall([[-35,34],[-31,45],[-26,60],[22,47],[36,43],[35,35]],{top:-.6,thick:.8,y0:-5,low:-3.4,many:2.6,back:0})
    const g=wall([[-35,34],[-30,34],[26,27.6]],{top:2.5,thick:.8,y0:-2,ink:'#a5705c',kind:BRICK,many:0,crest:false,back:0});g.forEach(f=>{n.patches(f,.2,f.long-.2,-.9,2.4,Math.round(f.long*2),[],{inks:['#8f5a49','#b98a74','#7d5648'],inside:()=>true});loose('#7c8c4c',LEAVES,()=>{for(let u=.5;u<f.long;u+=.5+k.roll()*1.4)k.cone(...f.at(u,-.3-k.roll()*.5),.5+k.roll()*.6,.3,2.2,2.55+k.roll()*.25,7,{under:false})})})
    // The buttresses.
    for(const u of [4,13,22,31,40,49]){const f=g[1];k.using({ink:STONE,kind:RUBBLE},()=>{const w=1.5,p=(a,y,o)=>n.at(f,u+a,y,o);put([p(-w,2,.1),p(w,2,.1),p(w,-1.1,4),p(-w,-1.1,4)],[f.n[0],.6,f.n[1]]);for(const s of [-1,1])put([p(s*w,2,.1),p(s*w,-1.1,.1),p(s*w,-1.1,4)],[f.d[0]*s,0,f.d[1]*s])});loose('#8d8276',PLAIN,()=>{for(let i=0;i<16;i++){const t=k.roll(),[x,z]=f.at(u+(k.roll()-.5)*2.8,.3+t*3.6),r=.3+k.roll()*.4,y=2-t*3.1;k.cone(x,z,r,r*.5,y-.3,y+r*.6,6,{under:false})}})}
  })
  const inside=(x,z)=>within(UPPER,x,z)?2:within(LOWER,x,z)?-1:within(FRONT,x,z)?.3:ground(x,z)
  const way=(path,wide,ink,o=.07)=>loose(ink,PAVING,()=>{for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[-(b[1]-a[1])/l*wide/2,(b[0]-a[0])/l*wide/2],c=Math.ceil(l/2.5),p=(t,s)=>{const x=mix(a[0],b[0],t)+q[0]*s,z=mix(a[1],b[1],t)+q[1]*s;return [x,ground(x,z)+o,z]};for(let j=0;j<c;j++)for(const s of [-1,0])put([p(j/c,s),p((j+1)/c,s),p((j+1)/c,s+1),p(j/c,s+1)],[0,1,0])}})
  const PATH='#b0a08f';way([[-73,-37],[-72,-11],[-70,3],[-66,15],[-60,29],[-52,39],[-43,50],[-31,64],[-18,67],[0,71],[14,59],[25,52],[41,45],[56,40],[80,40],[98,31],[120,21],[136,10]],3,PATH);way([[-129,62],[-126,72],[-100,67],[-70,66],[-53,59],[-39,48]],2.6,PATH);way([[0,71],[-14,94],[-30,102],[-58,104],[-90,101],[-112,92],[-127,73]],2.6,PATH);way([[-30,72],[-10,86],[15,96],[33,92],[53,77],[68,58],[80,40]],2.6,PATH);way([[101,16],[96,4],[87,-10],[80,-14],[76,-17]],3,PATH);way([[80,-14],[95,-14],[106,-24],[110,-31],[99,-39]],2.8,PATH);way([[101,16],[99,30],[96,53],[80,76]],2.6,PATH);way([[-46,-22],[-60,-25],[-72,-27]],4,PATH);way([[-46,-22],[-20,-28],[4,-29],[14,-32],[16,-40]],3.4,PATH)
  loose('#a89f95',PAVING,()=>{const f=face([77.1,-10.3],[74.9,-17.8]);for(let i=0;i<9;i++){const a=f.at(2.2-i*.2,i*1.2),b=f.at(5.2+i*.2,i*1.2),c=f.at(5.4+i*.2,i*1.2+1.2),d=f.at(2-i*.2,i*1.2+1.2);put([a,b,c,d].map(p=>[p[0],ground(...p)+.1,p[1]]),[0,1,0])}})
  const lamp=(x,z)=>{const y=ground(x,z);loose('#54595c',IRON,()=>k.cone(x,z,.07,.05,y,y+4.4,6));loose('#efece0',PLAIN,()=>k.cone(x,z,.16,.26,y+4.3,y+4.7,8))};for(const [x,z] of [[-68,20],[-48,48],[-10,72],[30,53],[60,43],[92,38],[-75,-20],[90,-12],[98,46]])lamp(x,z)
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<20;i++){const [x,z]=i<9?[31+k.roll()*28,-20+k.roll()*24]:i<14?[82+k.roll()*12,-16+k.roll()*4]:[-70+k.roll()*3,-8+k.roll()*22];person(x,z,k.roll()*360,{coat:coats[i%5],y:i<9?slab(x,z)+.03:ground(x,z)+.06})}
  loose('#6e4038',LEAVES,()=>{for(const [x,z] of [[-61,-9],[-63,-6],[-60,12],[-59,16]]){const y=ground(x,z);k.cone(x,z,1.6,1.1,y-.2,y+1.7,8);k.cone(x,z,1.1,.2,y+1.7,y+2.3,8)}})
  for(const [x,z,h,kind] of [[-58,28,6],[-50,30,6],[-56,-28,12],[-34,-27,11],[-22,-29,10],[-8,-30,12],[6,-31,11],[-78,-30,15,'spruce'],[-84,-24,17,'spruce'],[-82,-34,16,'spruce'],[-90,-28,14,'spruce'],[-40,54,14],[-47,60,13],[-12,64,15],[8,66,13],[30,60,15],[44,54,16],[60,52,14],[70,46,13],[36,70,14],[20,80,15],[-4,82,13],[-22,80,12],[54,66,15],[66,68,13],[88,56,14],[96,62,12],[108,40,15],[116,30,14],[104,2,14],[112,8,13],[108,-10,15],[120,-6,13],[118,-20,14],[128,-14,12],[-110,60,13],[-100,82,14],[-80,92,13],[-116,20,12],[-108,-20,13],[-102,0,14],[-118,-28,12],[-60,84,12],[60,86,14],[84,78,13],[108,64,14],[130,28,13]])tree(x,z,{h,...kind?{kind}:{}})
  // The river between its quays.
  k.using({item:{name:['River Aura','Fluss Aura'],text:['The castle was built where the river Aura meets the sea. Quays and ferry terminals line the mouth today.','Die Burg wurde dort gebaut, wo der Fluss Aura ins Meer mündet. Heute säumen Kais und Fähranleger die Mündung.']}},()=>n.quays([[RIVER,STRIP]],{sea:SEA,top:QUAY+.07,edge:EDGE,ink:'#a29c92',kind:PAVING}))
  const taken=town.houses.map(h=>h.rings[0][0]),wood=(c,box,h0,h1)=>{for(let i=0;i<c;i++){const x=box[0]+k.roll()*(box[2]-box[0]),z=box[1]+k.roll()*(box[3]-box[1]);if(within(STRIP,x,z)||taken.some(([a,b])=>Math.hypot(a-x,b-z)<14))continue;tree(x,z,{h:mix(h0,h1,k.roll()),kind:k.roll()<.3?'spruce':'crown',ink:['#4a6239','#5a7044','#6d7d45','#3f5735'][i%4]})}};wood(150,[250,160,415,415],8,15)
  const PARK=[[-46,-24],[-104,-36],[-134,60],[-120,88],[-60,108],[20,100],[90,74],[140,30],[122,-4],[112,-34],[76,-41],[16,-40],[4,-26]]
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>within(PARK,x,z)||within(CASTLE,x,z)||Math.abs(x)<EDGE&&Math.abs(z)<EDGE&&within(STRIP,x,z)||ground(x,z)<SEA+.5,tree,roofs:[['#4a4a4f',SLATE],['#7c4f42',TILES],['#6d6a66',SLATE],['#5d6064',SLATE]],walls:['#d9cfb8','#a97d65','#e2ddd0','#b0806b','#d8c08e','#cfc6b6']})
}

export const castle={
  id:'turku',name:['Turku Castle','Burg Turku'],place:['Finland','Finnland'],spot:[22.2283,60.4353],zero:6,dem:'turku',usual:2025,seed:97,reach:210,sea:{y:SEA,ink:'#4a4f49'},
  soil:{uGrass:'#728a45',uDry:'#8b9254',uSoil:'#827a5c',uRock:'#7f7a70',uTree:'#4a6030'},sun:[215,40],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The medieval castle of stone with its white bailey, a historical museum since 1881.','Die mittelalterliche Burg aus Stein mit ihrer weißen Vorburg, seit 1881 historisches Museum.']]],
  home:[[8,11,-2],244,16,140],cover:[[-2,13,0],246,13,120],mini:{view:[[20,8,-4],240,32,200],foot:-2},
  sights:[
    [['Western front','Westfront'],[-40,14,2],252,5,80],[['Court of the bailey','Hof der Vorburg'],[26,12,-6],100,12,48],[['Gate tower','Torturm'],[76,6,-14],72,7,42],[['From the street','Von der Straße'],[40,8,-30],28,12,110],
    [['Bailey and round tower','Vorburg und Rundturm'],[70,6,8],128,16,95],[['Terrace','Terrasse'],[0,8,20],190,10,85],[['Two courts','Zwei Höfe'],[6,8,-4],150,58,120],[['Castle and river','Burg und Fluss'],[20,2,30],325,30,330]
  ],
  cuts:[],
  story:[
    ['The castle was laid out around 1300 as a military fortress with four gates at the entrance to the town. Wings for living and two towers were built around its court, and in the Middle Ages baileys followed in the south and east.','Die Burg wurde um 1300 als Festung mit vier Toren an der Einfahrt zur Stadt angelegt. Um ihren Hof entstanden Wohnflügel und zwei Türme, im Mittelalter folgten Vorburgen im Süden und Osten.'],
    ['Between 1556 and 1562 Duke John, later King John III of Sweden, had it rebuilt as a Renaissance castle. It remained a residence until the 17th century.','Zwischen 1556 und 1562 ließ Herzog Johann, der spätere König Johann III. von Schweden, sie zum Renaissanceschloss umbauen. Bis ins 17. Jahrhundert blieb sie Residenz.'],
    ['Later it served as a store and a prison. Since 1881 it has been a historical museum. Turku, Åbo in Swedish, is the oldest town in Finland.','Später diente sie als Lager und Gefängnis. Seit 1881 ist sie historisches Museum. Turku, schwedisch Åbo, ist die älteste Stadt Finnlands.']
  ],
  themes:[],
  sources:[['lex.dk: Turun Linna','https://lex.dk/Turun_Linna'],['lex.dk: Turku','https://lex.dk/Turku'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, courts, terraces and river follow the outlines in OpenStreetMap. Heights were read from photographs from the air and from the park, fitted to the plan. Expected error of the heights: about one to two metres. The fronts towards the inner court are simplified, rooms inside are not shown. The town follows the map, its fronts are simplified.','Burg, Höfe, Terrassen und Fluss folgen den Umrissen in OpenStreetMap. Höhen wurden aus Fotografien aus der Luft und aus dem Park abgelesen, die an den Plan angepasst wurden. Erwarteter Fehler der Höhen: etwa ein bis zwei Meter. Die Fronten zum inneren Hof sind vereinfacht, Innenräume sind nicht gezeigt. Die Stadt folgt der Karte, ihre Fassaden sind vereinfacht.'],
  land,build
}
