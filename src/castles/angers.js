import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,EARTH,grow,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 lies about a metre under the court.
// COURT: u runs along lodge and chapel to the south-east, v to the lower court. GATE: the small gatehouse. HALL: the ruined hall over the river.
const COURT=turned(-16,-34,141.5),GATE=turned(-20,-6,49),HALL=turned(-75,-24,49)
const SCHIST='#98948a',NIGHT='#67686d',DARK='#7a7976',ROUGH='#8b8578',TUFA='#ece3cc',OCHRE='#e2d2ab',TRIM='#efe7d3',SLATES='#59606b',LEAD='#7d8791',BRICKS='#b8755c',HEDGE='#54703a',SAND='#d9c8a6',LAWN='#7f9a55'
// Houses of the map within these rings are left out, see scripts/castle_france.py. No tree of the survey stands in the second.
const BARE=[[[-140,-10],[-128,-22],[-108,-26],[-64,-60],[-46,-54],[-8,-90],[6,-102],[18,-94],[36,-74],[58,-54],[78,-28],[96,-8],[114,14],[108,28],[98,50],[80,82],[50,82],[20,76],[-10,72],[-40,66],[-66,52],[-90,36],[-116,22],[-136,8]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({north:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
// The seventeen towers: place and radius fitted to the laser, rim, floor behind it and foot. In order from the Mill Tower with the clock.
const T=[[6.1,-90.9,5.6,20,19.4,-15],[24,-71.5,6.2,12.5,10.8,-11],[41.6,-51.8,6.6,13.2,11,-11],[51.4,-41.8,6.3,13.2,11,-11],[68.8,-21.8,6.6,12.2,10.7,-11],[86.1,-2.4,6.3,12.4,10.7,-11],[103.5,17,6,12.6,10.8,-11.5],[89.2,42,5.6,12.8,11,-12.5],[68.9,72,6.8,18.8,16.1,-13.4],[53.6,69.6,6.5,18.1,15.7,-14],[21.4,64.8,6.1,11.3,10.4,-15.4],[-5.7,60.3,6.4,10.4,9.5,-16],[-33.6,55.5,6.8,9.6,8.8,-16.2],[-56.7,40.9,6.2,8.5,7.9,-17.4],[-80.4,25.5,5.8,7.8,7,-18.6],[-103,9.7,6,7.2,6.3,-20],[-126.8,-6.5,7,6.8,5.8,-22.8]]

// The ground before the walls, so that the land does not rise through their foot: [tower, height].
const FOOT=[[1,-11],[3,-10.4],[4,-10.4],[5,-10.6],[6,-11.2],[8,-13.4],[9,-14.2],[10,-15.4],[11,-15.2],[12,-15.8],[13,-17.3],[14,-18.7],[15,-20.1]].map(([i,y])=>{const f=face([T[i+1][0],T[i+1][1]],[T[i][0],T[i][1]]),L=f.long;return [[f.at(0,-2.7),f.at(L,-2.7),f.at(L,3.6),f.at(0,3.6)],y]})

function more(k,ground,p){k.using({ink:SCHIST,kind:RUBBLE},()=>{
  const m=mason(k,{stone:SCHIST,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:TUFA,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),t=tools(k,m,o)
  towers(k,m,o,t);curtains(k,m,o,t);gates(k,m,o,t);lodge(k,m,o,t);chapel(k,m,o,t);gatehouse(k,m,o,t);gallery(k,m,o,t);ruins(k,m,o,t);governor(k,m,o,t);court(k,m,o,t,p);ditch(k,m,o,t,p,ground)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Corners of light stone around an opening, alternately long and short. */
  const quoin=(f,u,w,y,h,{ink=TRIM,l=.62,s=.36,step=.42,lintel=true}={})=>loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round(h/step)),e=h/n;for(const q of [-1,1])for(let i=0;i<n;i++){const d=i%2?s:l,a=u+q*w/2,b=a+q*d;block(f,Math.min(a,b),Math.max(a,b),y+i*e+.02,y+(i+1)*e-.02,.06)}if(lintel){block(f,u-w/2-l,u+w/2+l,y+h,y+h+.34,.07);block(f,u-w/2-s,u+w/2+s,y-.26,y,.08)}})
  /** A window with a cross of stone in a rubble wall, with light corners. */
  const win=(f,u,y,w,h,own={})=>{quoin(f,u,w+.3,y-.1,h+.2,{l:.5,s:.28});return o.cross(f,u,y,w,h,{panes:4,rim:.18,cross:[.55],...own})}
  /** Light courses around a round body: loose panes just before the wall. gaps: [bearing, width in degrees, y0, y1]. */
  const course=(x,z,R,y,h,a0,a1,gaps=[],ink=TUFA,kind=ASHLAR)=>k.using({ink,kind,loose:true},()=>{const n=Math.round((a1-a0)/9),s=(a1-a0)/n;for(let i=0;i<n;i++){const a=a0+i*s,b=a+s,mid=(a+b)/2;if(gaps.some(([g,w,y0,y1])=>y+h>y0&&y<y1&&Math.abs(((mid-g)%360+540)%360-180)<w))continue;const q=(t,v)=>{const r=R(v)+.05,c=t/57.2958;return [x+Math.sin(c)*r,v,z-Math.cos(c)*r]},u=t=>-t/57.2958*R(y);k.quad(q(b,y),q(a,y),q(a,y+h),q(b,y+h),[[u(b),y],[u(a),y],[u(a),y+h],[u(b),y+h]])}})
  /** A pointed window with tracery: n lights, a hood, roses in its head. */
  const gothic=(f,u,y,w,h,{n=3,deep=.6,ink=TRIM}={})=>{const s=y+h-w*.86;loose(ink,PLAIN,()=>{const P=(a,b,q=.05)=>{const [x,z]=f.at(u+a,q);return [x,b,z]},e=6,arc_=(r,off,out,t)=>{for(const g of [-1,1]){let last;for(let i=0;i<=e;i++){const a=i/e*Math.PI/3,c=P(g*(-w/2+(w+r*0)*Math.cos(a)+off*Math.cos(a)),s+(w+off)*Math.sin(a),out);if(last)k.beam(last,c,t,t);last=c}}};arc_(0,.12,.05,.26);arc_(0,.42,.14,.2)
      for(const g of [-1,1]){block(f,u+g*(w/2+.12)-.13,u+g*(w/2+.12)+.13,y,s,.1);block(f,u+g*(w/2+.42)-.22,u+g*(w/2+.42)+.22,s-.25,s+.02,.22)}
      block(f,u-w/2-.2,u+w/2+.2,y-.24,y,.16);const l=w/n;for(let i=1;i<n;i++)block(f,u-w/2+i*l-.055,u-w/2+i*l+.055,y,s+.1,-.12,-deep+.05);for(let i=0;i<n;i++)m.arch(Object.assign(f.part(0,f.long,-.18),{}),u-w/2+(i+.5)*l,s-.1,s-.1,l/2-.05,.09,.05,5)
      const g=f.part(0,f.long,-.18),r=w*.17;for(const [a,b] of n>3?[[-w*.26,r*1.7],[0,r*1.7],[w*.26,r*1.7],[-w*.13,r*3.4],[w*.13,r*3.4]]:[[-w*.2,r*1.6],[w*.2,r*1.6],[0,r*3.1]])m.arch(g,u+a,s+b,s+b,r*.86,.08,.05,8,0,360)});return [f.at(u),y,'pointed',w,h,deep,'pane']}
  /** A roof given by its cut: [v, y] from one eave over the ridge to the other, between u0 and u1 of a plan. */
  const cut=({P},u0,u1,list,ink=SLATES)=>k.using({ink,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,z]=list[i+1];o.up(at(P(u0,a),y),at(P(u1,a),y),at(P(u1,b),z),at(P(u0,b),z))}})
  /** The same across: [u, y], between v0 and v1. */
  const over=({P},v0,v1,list,ink=SLATES)=>k.using({ink,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,z]=list[i+1];o.up(at(P(a,v0),y),at(P(b,v0),z),at(P(b,v1),z),at(P(a,v1),y))}})
  /** Leaves of stone up both sides of a gable and a flower on top. */
  const crockets=(f,y,top,{n=6,over=0,out=.1,flower=1.1}={})=>loose(TRIM,PLAIN,()=>{const c=f.long/2;for(const s of [-1,1])for(let i=1;i<=n;i++){const t=i/(n+.6),[x,z]=f.at(c+s*(c+over)*(1-t),out-.2);k.cone(x,z,.07,.2,y+(top-y)*t+.1,y+(top-y)*t+.32,5);k.cone(x,z,.2,.03,y+(top-y)*t+.32,y+(top-y)*t+.52,5)}const [x,z]=f.at(c,out-.2);k.cone(x,z,.13,.09,top,top+flower,6);k.box(f.frame(c,out-.2),flower*.72,.17,top+flower*.5,top+flower*.72);k.cone(x,z,.2,.03,top+flower,top+flower+.35,6)})
  /** A spike of lead on a slate cone. */
  const cross=(x,y,z,h=1.5)=>loose(LEAD,PLAIN,()=>{k.cone(x,z,.16,.07,y-.3,y+h*.5,7);k.beam([x-.32,y+h*.72,z],[x+.32,y+h*.72,z],.13);k.beam([x,y+h*.72,z-.32],[x,y+h*.72,z+.32],.13);k.beam([x,y+h*.4,z],[x,y+h,z],.14)})
  const brick=(p,turn,y0,y1,l=1.5,w=.8)=>{const a=turn/57.2958,q=(e,g)=>[p[0]+Math.sin(a)*e+Math.cos(a)*g,p[1]-Math.cos(a)*e+Math.sin(a)*g],r=e=>[q(-l/2-e,-w/2-e),q(l/2+e,-w/2-e),q(l/2+e,w/2+e),q(-l/2-e,w/2+e)];k.using({ink:BRICKS,kind:7},()=>{k.solid(r(0),y0,y1-.4);k.solid(r(.1),y1-.42,y1-.2);k.solid(r(.02),y1-.21,y1)});loose('#35332f',PLAIN,()=>k.solid(r(-.18),y1-.1,y1+.02))}
  /** A thick wall along a line, its outer side `off` metres inside the line that runs from left to right as seen from outside. */
  const wall=(a,b,y0,y1,thick,{off=0,openings=[],rise=1.15,edge=.65,top=['#a39c8c',PAVING],out=0}={})=>{const f=face(a,b),L=f.long,ring=(p,q)=>[f.at(0,p),f.at(L,p),f.at(L,q),f.at(0,q)];k.solid(ring(-off,-off-thick),y0,y1,{openings:openings(f.part(0,L,-off)),top,out});if(rise)k.solid(ring(-off,-off-edge),y1-.02,y1+rise);return f}
  return {quoin,win,course,gothic,cut,over,crockets,cross,brick,wall}
}

function towers(k,m,o,{quoin,course}){
  const {loose}=m
  // Bearings of the inner side, where a tower meets the walk. [first, last] of its free outer side.
  const FREE=[[150,480],[-38,140],[-52,122],[-30,125],[-35,130],[-35,128],[-22,190],[35,215],[70,270],[95,285],[100,268],[98,262],[110,280],[120,290],[125,292],[125,290],[95,390]]
  const EAST=[[2,.5],[4.8,.5],[7.3,.45],[9.6,.45],[12.3,.45]],WEST=[[2.4,.5],[4.4,.45],[7,.5],[8.1,.42],[9.2,.42],[10.3,.42],[11.4,.42],[12.4,.42],[13.4,.42],[14.6,.42],[16,.42],[17.7,.42],[19.8,.5]]
  const TEXT=[['Mill Tower','Mühlenturm'],['The only tower that keeps most of its height. A windmill once turned on it.','Der einzige Turm, der den größten Teil seiner Höhe behielt. Früher drehte sich auf ihm eine Windmühle.']]
  T.forEach(([x,z,r,top,floor,foot],i)=>{
    const [a0,a1]=FREE[i],mid=(a0+a1)/2,field=i===8||i===9,west=i>9,yb=field?foot+6.4:i===0?-6:west?Math.max(foot+4.6,top-24):-4,R=y=>r+.9*Math.max(0,Math.min(1,(floor-y)/(floor-yb))),wins=[],gaps=[]
    const slit=(b,y,h)=>wins.push([b,y,.16,h,'slit']),gap=(b,y,w=1.1,h=1.7,kind='round')=>wins.push([b,y,w,h,kind])
    if(i===0){slit(330,14.8,1.8);slit(30,14.4,1.8);slit(285,14.8,1.8);gap(255,4,1.3,1.2);gap(65,8.8,.8,.9,'rect');gap(320,10.6,.8,.9,'rect');slit(300,3,1.8);slit(0,2.6,1.8)}
    else if(field){const q=i===8?1:-1,c=182-q*8;gap(c-q*48,top-8.6,1.3,1.8);gap(c-q*10,top-3.4,1.1,1.5);gap(c+q*42,top-4.6,1.1,1.6);slit(c-q*20,top-12,2.1);slit(c+q*22,top-14,2.1);gap(c+q*(i===8?46:2),-1.2,1,1.2);slit(c-q*30,1,1.9);gap(c-q*62,.2,.9,1.3)}
    else if(west){const s=mid;slit(s-22,top-7,2);slit(s+30,top-7,2);slit(s-52,top-7,2);slit(s-34,top-13.6,2.4);slit(s+14,top-13.6,2.4);gap(s-68,top-14.6,1,1.8);slit(s+2,top-2.6,1.3);if(i===10||i===11){gap(s+38,top-3.6,1.2,1.5)}if(i===16){gap(262,top-6.6,1,1.4);slit(236,top-13.4,2.2)}}
    else{gap(mid-(i%2?18:-14),top-4,1.35,2);slit(mid+30,top-4.4,1.5);slit(mid-46,top-4.4,1.5);slit(mid+4,top-11.7,1.9);slit(mid+52,top-11.7,1.9);slit(mid-46,top-11.7,1.9);if(i<4)gap(mid+(i===2?56:-56),top-11.4,1,1.5)}
    const flats=[];for(const [b,,w] of wins)if(!flats.some(([q])=>q===b))flats.push([b,Math.max(...wins.filter(q=>q[0]===b).map(q=>q[2]))+1.1])
    const near=flats.filter(([b],j)=>!flats.slice(0,j).some(([q,w])=>Math.abs(((b-q)%360+540)%360-180)<(w+1.2)/r*30)),body=drum(x,z,r,near,40)
    k.using(i===0?story(...TEXT):field?story(['Gate of the Fields','Feldtor'],['Two towers of light stone guard the gate to the south. The wooden portcullis under it dates from the late 14th century and is the oldest dated one in France.','Zwei Türme aus hellem Stein bewachen das Tor nach Süden. Das hölzerne Fallgatter darunter stammt aus dem späten 14. Jahrhundert und ist das älteste datierte Frankreichs.']):story(['Towers','Türme'],['Seventeen round towers of dark slate with bands of light stone, built from 1230 under Louis IX. Under Henry III, in 1585, they lost their roofs and about ten metres of height, and became platforms for guns.','Siebzehn Rundtürme aus dunklem Schiefer mit Bändern aus hellem Stein, ab 1230 unter Ludwig IX. gebaut. 1585, unter Heinrich III., verloren sie ihre Dächer und etwa zehn Meter Höhe und wurden zu Plattformen für Geschütze.']),()=>{
      const open=wins.filter(([b])=>near.some(([q])=>q===b)).map(([b,y,w,h,kind])=>{const s=near.find(([q])=>q===b)[1],f=side(x,z,r,b,s),g=side(x,z,R(y+h/2),b,s);if(kind==='slit')quoin(g,s/2,w,y,h,{ink:TUFA,l:.62,s:.3,step:.48,lintel:false});gaps.push([b,(w/2+(kind==='slit'?.75:.25))/r*57.3,y-.1,y+h+.1]);return [f.at(s/2),y,kind==='slit'?'rect':kind,w,h,kind==='slit'?.5:1.3,'dark']})
      const pale=field?[yb,8.6]:null
      const shell=(lo,hi,ink,kind)=>{const n=body.map(([p,q])=>{const d=Math.hypot(p-x,q-z);return [x+(p-x)/d*(d+R(hi)-r),z+(q-z)/d*(d+R(hi)-r)]});k.using({ink,kind},()=>k.solid(n,lo,hi,{out:R(lo)-R(hi),openings:open.filter(q=>q[1]>lo&&q[1]+q[4]<hi),top:['#a59f90',PAVING]}))}
      if(pale){shell(yb-.05,pale[1],'#ecdfbe',ASHLAR);shell(pale[1],floor,DARK,RUBBLE)}else shell(yb-.05,floor,i===1?ROUGH:west?NIGHT:SCHIST,RUBBLE)
      // The foot of rough stone, where the rock begins.
      k.using({ink:west?'#5f6066':field?DARK:ROUGH,kind:RUBBLE},()=>k.solid(round(x,z,R(yb)+.12,28),foot-3,yb,{out:west||field?2.2:2.9}));k.using({ink:'#7f7a69',kind:RUBBLE,loose:true},()=>{if(!west&&!field&&i)k.cone(x,z,R(yb)+4,R(yb)+1.2,foot-.4,yb-3.2,28,{under:false,over:false})})
      const list=i===0?[[1.6,.45],[3.9,.5],[7.4,.5],[9.9,.5],[13.2,.5],[17.2,.55]]:field?[0,1.55,3,4.4,5.8,7.2,8.5].map(d=>[d+1.4,.72]):west?WEST:i===1?[[3,.4],[7.4,.35]]:EAST
      for(const [d,h] of list){const y=top-d-h;if(y>yb&&y<floor-h)course(x,z,R,y,h,field?a0-10:a0,field?a1+10:a1,gaps,i%4===1&&!west?OCHRE:TUFA)}
      if(i===16)course(x,z,R,top-15.2,7.4,225,315,gaps,'#d8d0bd')
      // Rim: a breastwork open to the walk.
      const n=Math.round((a1-a0)/9),ring=(q)=>Array.from({length:n+1},(_,j)=>{const a=(a0+(a1-a0)*j/n)/57.2958;return [x+Math.sin(a)*q,z-Math.cos(a)*q]}),inner=ring(r-(i&&!west?1.5:.7)).reverse()
      if(i)k.using({ink:field?DARK:i===1?ROUGH:west?NIGHT:SCHIST,kind:RUBBLE},()=>k.solid([...ring(r),...inner],floor-.05,top));else k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid(round(x,z,r,40),floor-.05,top,{holes:[round(x,z,r-.8,30)],top:['#a59f90',PAVING]}))
      if(field||!west&&i)for(const [d,h] of field?[[1.4,.72]]:[[.25,.35]])if(top-d-h>floor)course(x,z,()=>r,top-d-h,h,a0,a1,[],TUFA)
      if(i&&!west)loose('#a59f90',PLAIN,()=>k.lid([...ring(r+.08),...ring(r-1.55).reverse()],top+.02))
    })
  })
  // Boxes and turrets that hang on the towers.
  const hang=(i,b,y0,y1,s,roof)=>{const [x,z,r]=T[i],a=b/57.2958,p=[x+Math.sin(a)*(r+s*.35),z-Math.cos(a)*(r+s*.35)];k.using({ink:TUFA,kind:ASHLAR},()=>{for(let j=0;j<4;j++)k.cone(...p,s*(.3+j*.19),s*(.42+j*.19),y0-1.9+j*.48,y0-1.42+j*.48,16);if(roof)k.using({ink:DARK,kind:RUBBLE},()=>k.cone(...p,s*1.02,s*1.06,y0-.75,y0-.1,16));k.solid(round(...p,s,18),y0,y1,{openings:[-60,0,60].map(d=>[b+d,y0+(y1-y0)*.5,'rect',.28,.45,.3,'dark'])})});if(roof)o.bell(...p,[[s+.25,y1-.05],[s*.95,y1+.6],[s*.55,y1+1],[.05,y1+1.4]],{n:16})}
  hang(2,58,11.4,14.2,1.25,true);hang(9,190,8.4,10.3,1.1,false);hang(6,128,10.6,13,1.05,false)
}

function curtains(k,m,o,{wall,course}){
  const P=i=>[T[i][0],T[i][1]],{block,loose}=m,none=()=>[]
  k.using(story(['Ramparts','Mauern'],['The walls run around the castle on three sides. On the fourth the rock falls to the river Maine and needed no towers.','Die Mauern laufen auf drei Seiten um die Burg. Auf der vierten fällt der Fels zur Maine ab und brauchte keine Türme.']),()=>{
    // Seen from outside a wall runs from left to right: on the map against the clock.
    const go=(i,y,thick,own={})=>wall(P(i+1),P(i),T[i][5]-3,y,thick,{off:.9,out:.9,openings:none,...own})
    go(0,10.8,3);go(1,11,3.4);go(3,10.8,3.4);go(4,10.7,3.4);go(5,10.7,3.4);go(6,10.8,3)
    go(7,11,2.4,{rise:0,openings:f=>[[f.at(f.long*.6),2.6,'round',1.3,2.6,.7,'pane'],[f.at(f.long*.42),8,'rect',.7,.9,.7,'dark'],[f.at(f.long*.5),8,'rect',.7,.9,.7,'dark'],[f.at(f.long*.58),8.2,'rect',.7,.9,.7,'dark']]})
    k.using({ink:'#727276',kind:RUBBLE},()=>{go(9,10.8,2.2,{rise:.9});go(10,9.8,2.2,{rise:.9});go(11,9,2.2,{rise:.9});go(12,8,2.2,{rise:.9});go(13,7.2,2,{rise:.8});go(14,6.4,2,{rise:.8});go(15,5.9,2,{rise:.8})})
    // The wall climbs in steps to the Mill Tower.
    const f=face(P(1),P(0));k.solid([f.at(16,-.9),f.at(25,-.9),f.at(25,-3.4),f.at(16,-3.4)],10,14.2)
    // Coping of slate on edge.
    loose('#6f6e6c',PLAIN,()=>{for(const [i,y] of [[1,12.15],[3,11.95],[4,11.85],[5,11.85],[6,11.95],[9,11.7],[10,10.7],[11,9.9],[12,8.9],[13,8],[14,7.2],[15,6.7]]){const f=face(P(i+1),P(i));block(f,T[i+1][2]*.8,f.long-T[i][2]*.8,y,y+.14,-.84,-1.62)}})
    // Gable wall between the lodgings of the governor and the ditch.
    const g=face(P(8),P(7)),L=g.long,q=(u,y,s)=>at(g.at(u,s),y),A=[[L*.36,10.9],[L*.76,10.9],[L*.76,12.6],[L*.56,15.6],[L*.36,13.4]];k.polygon(A.map(([u,y])=>q(u,y,-.9)));k.polygon([...A].reverse().map(([u,y])=>q(u,y,-1.7)));A.forEach(([u,y],i)=>{const [v,z]=A[(i+1)%5];if(i)k.quad(q(u,y,-.9),q(u,y,-1.7),q(v,z,-1.7),q(v,z,-.9))})
    // Terraces behind the walls, once for guns, today with vines and herbs.
    const green=['#8f9a62',EARTH],stone={top:green,under:true}
    k.solid([[-5,-83.5],[14.5,-62],[28.5,-45],[36,-51],[27,-64.5],[19,-76],[6,-87]].reverse(),-6,6.9,stone)
    k.solid([[42.5,-31],[55,-17.5],[72.5,.8],[74,8.5],[72,20],[76,34.5],[88,37],[98,19],[82,-1.5],[65,-20],[50,-38]].reverse(),-6,10.2,stone)
    loose(TUFA,PLAIN,()=>{for(const [a,b,y] of [[[-5,-83.5],[14.5,-62],7.35],[[14.5,-62],[28.5,-45],7.35],[[42.5,-31],[55,-17.5],10.65],[[55,-17.5],[72.5,.8],10.65]])k.beam(at(a,y),at(b,y),.5,.9)})
    k.using({ink:'#5f7a3c',kind:LEAVES,loose:true},()=>{for(let r=0;r<4;r++)for(let i=0;i<11;i++){const t=(i+.5)/11,x=45+t*27+r*2.1,z=-30.5+t*29-r*2.1;k.box({x,z,ux:.68,uz:.73,turn:137},3,.7,10.4,11.6)}})
  })
  // The river side: walls on the rock, without towers.
  k.using(story(['River side','Flussseite'],['Here the counts of Anjou had their hall long before the great walls. The rock stands about 25 metres above the river.','Hier hatten die Grafen von Anjou ihren Saal, lange vor den großen Mauern. Der Fels ragt etwa 25 Meter über dem Fluss auf.']),()=>{
    const L=[[2,-88,-13,1.9],[-10,-83.5,-14,1.7],[-31,-65,-15,.6],[-49.5,-48.5,-15,.2],[-61.8,-31.5,-9,.2]];for(let i=0;i<L.length-1;i++){const [a,b,y0,y]=L[i],[c,d]=L[i+1];wall([a,b],[c,d],y0,y,1.1,{openings:none,rise:0,out:.7})}
    const D=[[-49.5,-48.5],[-63,-57],[-89,-36.5],[-99,-28.5],[-107.5,-21.8]];for(let i=0;i<4;i++)wall(D[i],D[i+1],i>1?-23:-21,i>2?-2:-6.2,1.2,{openings:none,rise:0,out:1.1})
    for(const [a,b,u] of [[D[1],D[2],.42],[D[1],D[2],.97],[L[1],L[2],.12]]){const f=face(a,b);m.buttress(f,f.long*u,2.2,-20,-7,{out:.9,low:1.8,cap:.8})}
    // The platform for guns at the west corner.
    const N=face([-107.5,-21.8],[-121.5,-9.5]),O=[],holes=[[4.6,-5.2],[8.4,-5],[4.6,-9.6],[8.4,-9.6]];for(const [u,y] of holes){O.push([N.at(u),y,'round',1.5,1.5,1.4,'dark']);loose(TUFA,PLAIN,()=>m.arch(N,u,y,y+.75,.78,.3,.08,8))}O.push([N.at(8.6),1.6,'slit',.16,1.6,.5]);
    k.solid([[-107.5,-21.8],[-121.5,-9.5],[-122,-3],[-104,7],[-97,5.5],[-91,-2]],-23,5.9,{openings:O,top:['#a39c8c',PAVING]});loose(TUFA,PLAIN,()=>{for(const [y,w] of [[1.1,.9],[1.6,.5],[2.1,.8],[2.7,.5],[3.2,1]])block(N,8.6-w/2,8.6-.09,y,y+.45,.06),block(N,8.6+.09,8.6+w/2,y,y+.45,.06)})
    k.solid([N.at(0),N.at(N.long),N.at(N.long,-.7),N.at(0,-.7)],5.8,6.9);k.solid([[-99.5,-6.6],[-97,-8.6],[-94.6,-5.8],[-97,-3.8]],5.8,8);course(-97,-6,()=>.1,0,.01,0,9)
  })
}

function gates(k,m,o,{quoin}){
  const {block,loose}=m
  k.using(story(['Town Gate','Stadttor'],['Two towers, two portcullises and openings in the vault to throw things through guard this gate. A bridge leads over the ditch, its last part once a drawbridge.','Zwei Türme, zwei Fallgatter und Wurflöcher im Gewölbe schützen dieses Tor. Eine Brücke führt über den Graben, ihr letztes Stück war einst eine Zugbrücke.']),()=>{
    const g=turned(46.6,-46.8,45),{P,F,box}=g,f=F(4.2,2.5,4.2,-2.5)
    // Seen from the bridge: the front lies back between the towers.
    const w=turned(46.6,-46.8,46),front=w.F(4.4,4.4,4.4,-4.4),old=w.F(3,4.4,3,-4.4),c=4.4,O=[[front.at(c),1,'round',3,4.2,.35,'dark']]
    k.solid(w.box(-9,-4.4,4.4,4.4),-14,11,{openings:O});k.using({ink:TUFA,kind:ASHLAR},()=>{const y=5.4;for(let i=0;i<9;i++){const a=i/9*Math.PI,b=(i+1)/9*Math.PI,q=(t,r,s)=>at(front.at(c+Math.cos(t)*r,s),y+Math.sin(t)*r);loose(OCHRE,PLAIN,()=>{k.quad(q(a,2.5,1.05),q(a,3,1.05),q(b,3,1.05),q(b,2.5,1.05));k.quad(q(a,2.5,1.05),q(b,2.5,1.05),q(b,2.5,0),q(a,2.5,0))})}})
    // The wall above the great arch stands before the gate itself.
    const s=(u0,u1,y0,y1)=>k.solid([front.at(u0,1),front.at(u1,1),front.at(u1,-.1),front.at(u0,-.1)],y0,y1);s(0,1.9,-14,5.4);s(6.9,8.8,-14,5.4);for(let i=0;i<10;i++){const u=1.9+i*.5,d=Math.max(Math.abs(u-c),Math.abs(u+.5-c)),y=5.4+Math.sqrt(Math.max(0,6.25-d*d));s(u,u+.5,y,12.6)}s(0,1.95,5.3,12.6);s(6.85,8.8,5.3,12.6)
    loose('#241f1b',PLAIN,()=>{block(front,3.85,4.95,9.2,10.7,1.04,.9);m.arch(front.part(0,8.8,1.02),c,10.7,10.7,0,.55,.03,6)});loose(OCHRE,PLAIN,()=>m.arch(front.part(0,8.8,1),c,9.2,10.7,.57,.3,.07,8))
    // Posts and beams of the drawbridge.
    for(const u of [c-2.6,c+2.6]){const p=front.part(u-.65,u+.65,1);k.using({ink:TUFA,kind:ASHLAR},()=>k.solid([p.at(0,1.6),p.at(1.3,1.6),p.at(1.3,-.1),p.at(0,-.1)],-13,5))}
    loose('#5d5145',WOOD,()=>{for(const u of [c-1.5,c+1.5]){k.beam(at(old.at(u,.3),4.4),at(old.at(u,6),4.9),.24,.3);k.beam(at(old.at(u,5.9),4.8),at(old.at(u,5.7),1.2),.05);k.beam(at(old.at(u,3.6),1),at(old.at(u,3.6),4.6),.22)}k.beam(at(old.at(c-1.6,3.6),4.6),at(old.at(c+1.6,3.6),4.6),.24);k.beam(at(old.at(c-1.5,3.2),.85),at(old.at(c+1.5,3.2),.85),5,.24)
      for(const s of [c-1.55,c+1.55])k.beam(at(old.at(s,.9),2),at(old.at(s,5.6),2),.08,.08)})
    // Bridge, with an arch at its far end.
    const B=w,L=[7.3,28],deck={ink:'#bdb29a',kind:PAVING};k.using({ink:SCHIST,kind:RUBBLE},()=>{k.solid(B.box(7.3,-2.6,19.6,2.6),-14,.95,{top:[deck.ink,PAVING]});k.solid(B.box(24.4,-2.6,29,2.6),-14,.95,{top:[deck.ink,PAVING]});for(let i=0;i<8;i++){const u=19.6+i*.6,d=Math.max(Math.abs(u-22),Math.abs(u+.6-22)),y=-4.2+Math.sqrt(Math.max(0,5.9-d*d))*1.4;k.solid(B.box(u,-2.6,u+.6,2.6),y,.95,{top:[deck.ink,PAVING]})}for(const v of [-2.6,2.1])k.solid(B.box(7.3,v,29,v+.5),.9,1.95)})
    loose(TUFA,PLAIN,()=>{for(const v of [-2.65,2.65]){const h=v<0?B.F(29,v,7.3,v):B.F(7.3,v,29,v);m.arch(h,v<0?7:14.7,-4.2,-4.2,2.4,.35,.06,10,20,160)}})
    k.using({ink:TUFA,kind:ASHLAR},()=>k.solid(B.box(15.6,2.2,17.4,4),-13,3.3,{openings:[[B.F(17.4,4,15.6,4).at(.9),1,'rect',.8,1.9,.2,'door']]}));k.using({ink:SLATES,kind:SLATE},()=>{const q=B.box(15.4,2,17.6,4.2);q.forEach((p,i)=>o.up(at(p,3.3),at(q[(i+1)%4],3.3),at(B.P(16.5,3.1),4.1)))})
    // The lower wall beside the bridge, with steps down to the ditch.
    k.solid(B.box(8,2.6,18.6,4.6),-14,-2.4);k.stairs([...B.P(9,5.4),-4],[...B.P(17,5.4),-11],1.4)
    for(const [i,b,ink] of [[2,200,'#2f4b8f'],[3,250,'#e8e4da']]){const [x,z,r]=T[i],q=[x+Math.sin(b/57.3)*2,z-Math.cos(b/57.3)*2];loose('#d8d6d0',PLAIN,()=>k.cone(...q,.07,.05,11,18.5,6));loose(ink,CLOTH,()=>k.box({x:q[0]+.9,z:q[1]+.5,ux:.87,uz:.5,turn:120},1.8,.05,17,18.3));void r}
    const q=w.P(-1,0);loose('#d8d6d0',PLAIN,()=>k.cone(...q,.07,.05,11,18.8,6));for(const [d,ink] of [[0,'#34508f'],[.7,'#efece4'],[1.4,'#c04a42']])loose(ink,CLOTH,()=>k.box({x:q[0]+.35+d*.87,z:q[1]+.2+d*.5,ux:.87,uz:.5,turn:120},.7,.05,17.3,18.6))
    // The house behind the gate and its front to the court.
    const H=[[28.5,-45],[36.5,-52],[50,-38],[42.5,-31]],h=face([28.5,-45],[42.5,-31]),C=h.long;k.using({ink:'#c9b893',kind:RUBBLE},()=>k.solid([...H].reverse(),0,11.4,{top:['#8b8577',PAVING],openings:[[h.at(C*.44),.9,'round',3,4,3,'dark'],[h.at(C*.8),.9,'round',1.4,2.4,.6,'door'],[h.at(C*.16),.9,'round',1.4,2.4,.6,'door'],...o.cross(h,C*.44,6.3,1.5,2.4,{n:2,cross:[.6]}),...o.cross(h,C*.72,6.3,1.3,2.2,{n:2,cross:[.6]}),...o.cross(h,C*.16,6.3,1.3,2.2,{n:2,cross:[.6]})]}));quoin(h,C*.44,3,1,2.6,{lintel:false});loose(TUFA,PLAIN,()=>m.arch(h,C*.44,3.4,3.4,1.5,.4,.08,10));o.lines(h,[[5.5,.2,.14],[11,.4,.3]])
    void P;void F;void box;void f;void L
  })
  k.using(story(['Gate of the Fields','Feldtor'],['The gate between the towers lies high above the ditch, for a bridge that is gone.','Das Tor zwischen den Türmen liegt hoch über dem Graben, für eine Brücke, die es nicht mehr gibt.']),()=>{
    const f=face([T[9][0],T[9][1]],[T[8][0],T[8][1]]),L=f.long,c=L/2-.2,q=(a,b)=>[f.at(a,b),f.at(L-a,b)],O=[[f.at(c,.9),.6,'pointed',2,3.6,1,'dark'],[f.at(c,.9),5.6,'round',.8,1.2,.7,'dark'],[f.at(c,.9),9.4,'rect',.9,1.4,.7,'dark']]
    k.using({ink:TUFA,kind:ASHLAR},()=>k.solid([...q(3,.9),...q(3,-3).reverse()],-8,11.6,{openings:O}));k.using({ink:DARK,kind:RUBBLE},()=>{k.solid([...q(3,3.4),...q(3,-3).reverse()],-17,-7.8,{out:1});k.solid([...q(3,2.4),...q(3,-3).reverse()],14.6,18.2)})
    k.using({ink:TUFA,kind:ASHLAR},()=>{for(let i=0;i<8;i++){const w=(L-9)/8,u=4.5+i*w,d=Math.max(Math.abs(u-L/2),Math.abs(u+w-L/2)),y=11.6+Math.sqrt(Math.max(0,((L-9)/2)**2-d*d));k.solid([f.at(u,2.4),f.at(u+w,2.4),f.at(u+w,-.5),f.at(u,-.5)],y,14.8)}});loose('#5a4c3e',WOOD,()=>{for(let i=-3;i<4;i++)block(f,c+i*.27-.04,c+i*.27+.04,.6,3.9,.5,.42);for(const y of [1.2,1.9,2.6,3.3])block(f,c-1,c+1,y,y+.08,.52,.42)})
    // The platform behind it.
    const R=[[57,57],[75,59.5],[73,67],[68.9,72],[53.6,69.6],[55.8,63]];k.solid([...R].reverse(),-2,16,{top:['#a59f90',PAVING]});for(const [a,b] of [[[57,57],[75,59.5]],[[55.8,63],[57,57]]]){const h=face(b,a),g=h.long;k.solid([h.at(0),h.at(g),h.at(g,-1),h.at(0,-1)],15.9,17.8)}
    const h=face([74.5,59.5],[73.5,66]);void h
  })
}

/** The royal lodge of King René. */
function lodge(k,m,o,{win,quoin,cut,over,crockets,cross,brick}){
  const {P,F,box,bear}=COURT,{north,south,west,east}=sides(COURT),{block,loose}=m,A=-20.4,B=-1,V=-8.6,W=5.2
  k.using(story(['Royal lodge','Königliches Logis'],['King René, Duke of Anjou, had this wing finished about 1450, with a gallery of large windows to the garden. A fire destroyed its roof in January 2009; it has been restored.','König René, Herzog von Anjou, ließ diesen Flügel um 1450 vollenden, mit einer Galerie großer Fenster zum Garten. Im Januar 2009 zerstörte ein Brand sein Dach; es ist wiederhergestellt.']),()=>{
    // Front of light stone to the garden: four bays between slim supports.
    const f=north(V,A,B),O=[],bays=[-18.65,-15.35,-12.05,-8.75]
    k.using({ink:TUFA,kind:ASHLAR},()=>{
      for(const u of bays){const c=f.c(u);O.push(...o.cross(f,c,4.9,2.3,2.6,{n:3,cross:[.5],panes:4,rim:.14}),...o.cross(f,c,9.6,2.3,2.2,{n:3,cross:[.5],panes:4,rim:.14}),[f.at(c),-.7,'rect',2.2,2.8,.7,'door'])}
      const s=f.c(-4);O.push(...o.cross(f,s,.6,1.3,1.4,{n:2,cross:[],panes:3,rim:.14}),...[[3.9,1.1],[6.5,1.2],[9.1,1.2],[11.8,1.9],[15.2,.9]].filter(q=>q[0]<11).flatMap(([y,h])=>o.cross(f,s,y,.95,h,{n:1,cross:[],panes:3,rim:.14})))
      k.solid(box(A,V,B,-1),-3,12.6,{openings:O});o.lines(f,[[12.3,.24,.2],[3.75,.2,.14]],{from:f.c(-7)});for(const u of [-20.2,-17,-13.7,-10.4,-7.1]){const c=f.c(u);block(f,c-.36,c+.36,-3,11.4,1,-.1,1.25);loose(SLATES,PLAIN,()=>{const q=(a,y,b)=>at(f.at(c+a,b),y);k.quad(q(-.42,11.35,1.08),q(.42,11.35,1.08),q(.42,12.4,0),q(-.42,12.4,0))})}
      loose(ROUGH,RUBBLE,()=>{for(const u of [-20.2,-17,-13.7,-10.4,-7.1])block(f,f.c(u)-.4,f.c(u)+.4,-3,.4,1.3)})
      // Four gables with leaves of stone and a cross.
      for(const u of bays){const g=north(V-.02,u-1.6,u+1.6);m.gable(g,12.6,15.4,{thick:.5,copeWide:.2,cope:TRIM});crockets(g,12.6,15.4,{n:5});loose(TRIM,PLAIN,()=>block(g,1.4,1.8,13.4,13.9,.06))}
      // The taller gable of the stair.
      const g=north(V-.02,-6.7,-1.2);k.solid(box(-6.7,V,-1.2,-4.6),12.5,14.4,{openings:o.cross(g,2.7,12.6,.95,1.5,{n:1,cross:[],panes:3,rim:.14})});m.gable(g,14.4,19,{thick:.5,openings:[[2.75,15.2,'round',.8,1.2]],copeWide:.24});crockets(g,14.4,19,{n:9,flower:1.3})
    })
    for(const u of bays){over(COURT,V+.2,-2.5,[[u-1.75,12.4],[u,15.2],[u+1.75,12.4]]);loose(LEAD,PLAIN,()=>k.beam(at(P(u,V+.2),15.2),at(P(u,-2),15.2),.2,.16))}
    over(COURT,V+.2,1,[[-7,14.2],[-3.95,18.7],[-.9,14.2]]);loose(LEAD,PLAIN,()=>k.beam(at(P(-3.95,V+.2),18.75),at(P(-3.95,1),18.75),.22,.18))
    // Sloping roofs of slate before the doors.
    loose(SLATES,SLATE,()=>{for(const u of bays){const c=f.c(u),q=(a,y,b)=>at(f.at(c+a,b),y),z=[q(-1.35,2.2,1.6),q(1.35,2.2,1.6),q(1.2,4,.05),q(-1.2,4,.05)];k.quad(...z);k.quad(...[...z].reverse())}})
    // Dark stone to the court.
    const s=south(W,A,-1.6),Q=[...win(s,s.c(-12.9),3.1,1.35,2.3,{n:2}),...win(s,s.c(-8.6),3.1,1.35,2.3,{n:2}),[s.at(s.c(-17.6)),-1,'round',1.3,2.7,.8,'stone'],[s.at(s.c(-13.6)),-1,'round',1.3,2.8,.5,'door'],[s.at(s.c(-10)),-1,'round',1.3,2.8,.5,'door']]
    for(const u of [-17.6,-13.6,-10]){quoin(s,s.c(u),1.3,-.9,2,{lintel:false});loose(TUFA,PLAIN,()=>m.arch(s,s.c(u),1.15,1.15,.66,.32,.07,8))}
    const n=west(A,V+2,W),N=[...o.cross(n,7.2,1.6,1.5,3.8,{n:2,cross:[.62],panes:7}),...o.cross(n,7.3,8,.9,1.7,{n:2,cross:[.5],panes:3})]
    k.solid(box(A,-6.6,B,W),-3,6.2,{openings:[...Q,...N.slice(0,2)]})
    // Gable to the river, striped with light courses.
    k.using({ink:SCHIST,kind:RUBBLE},()=>{const g=west(A,-6.6,W),mid=5.6;m.gable(g,6.15,16.2,{thick:.7,cope:null,mid,openings:[[mid,8,'round',.95,1.9],[mid,12.6,'round',.5,.8]]})
      loose(TUFA,ASHLAR,()=>{for(let i=0;i<9;i++){const y=8.2+i*.85,h=(16.2-y)/10,a=mid*(1-h)+.3,b=mid+(g.long-mid)*h-.3;if(y>7.4&&y<10.4){if(mid-.8-a>.4)block(g,a,mid-.8,y,y+.26,.03);if(b-mid>1.2)block(g,mid+.8,b-(i%3),y,y+.26,.03)}else if(b-a>.8)block(g,a+(i%2)*.5,b-(i%3)*.4,y,y+.26,.03)}block(g,.4,g.long-.5,.4,1.5,.03);block(g,.4,5.9,1.5,5.4,.03);block(g,8.7,g.long-.5,1.5,5,.03);block(g,1,3.6,5.4,5.9,.03)})})
    cut(COURT,A+.05,B,[[-7.2,5.9],[-6.6,6.6],[-1,16.2],[4.6,6.9],[6,5.7]]);loose(LEAD,PLAIN,()=>k.beam(at(P(A,-1),16.25),at(P(B,-1),16.25),.26,.2));k.lid(box(A,-6.9,B,5.7),5.75,[],true)
    // Low roof over the doors.
    loose(SLATES,SLATE,()=>{const q=[at(P(A-.2,7),2.1),at(P(-6.6,7),2.1),at(P(-6.6,W),3.1),at(P(A-.2,W),3.1)];o.up(...q);k.quad(...q)})
    // Two dormers of light stone.
    for(const u of [-12.9,-8.6]){k.using({ink:TUFA,kind:ASHLAR},()=>{const g=south(W+.05,u-1.25,u+1.25);k.solid(box(u-1.25,1.2,u+1.25,W+.05),5.6,9.9,{openings:o.cross(g,1.25,7.2,1.1,1.9,{n:2,cross:[.5],panes:4,rim:.12})});o.lines(g,[[9.6,.26,.16]]);m.gable(g,9.9,12.9,{thick:.4,copeWide:.2});crockets(g,9.9,12.9,{n:6});loose(TRIM,PLAIN,()=>block(g,1.05,1.45,10.4,11,.06))});over(COURT,-1.5,W,[[u-1.45,9.7],[u,12.7],[u+1.45,9.7]])}
    // Square stair tower.
    const t=box(-6.6,4,-1.6,8.6),g=south(8.6,-6.6,-1.6),h=west(-6.6,W,8.6),e=east(-1.6,4,8.6),Z=[[g.at(2.5),-1,'rect',1,2.2,.4,'door'],...win(g,2.5,3,.75,.75,{n:1,cross:[],panes:2}),...win(g,2.5,5.2,.55,1.2,{n:1,cross:[],panes:2}),...win(g,2.5,7.6,.55,1.2,{n:1,cross:[],panes:2}),...win(g,2.5,9.8,1.35,1.8,{n:2,cross:[.5]})];quoin(g,2.5,1,-1,2.3)
    k.solid(t,-3,12.1,{openings:Z});for(const [q,L] of [[g,5],[h,3.4],[e,4.6]]){m.quoins(q,0,-1,12,{ink:TUFA,w:.75});m.quoins(q,L,-1,12,{ink:TUFA,w:.75})}
    o.hip(box(-6.9,3.6,-1.3,8.9),P(-4.1,6.1),P(-4.1,6.5),12.1,17.3,{over:.25});for(const v of [5.9,6.7])m.finial(...at(P(-4.1,v),17.4),1.5)
    k.using({ink:TUFA,kind:ASHLAR},()=>{const q=south(8.6,-5,-3.2);k.solid(box(-5,6,-3.2,8.6),12,14,{openings:o.cross(q,.9,12.5,.6,1,{n:1,cross:[],panes:2,rim:.1})});m.gable(q,14,16.4,{thick:.35,copeWide:.18});crockets(q,14,16.4,{n:5,flower:.9})});over(COURT,6.4,8.6,[[-5.15,13.9],[-4.1,16.2],[-3.05,13.9]])
    brick(P(-1,6.9),bear(90),3,15.6,1.1,1.5);brick(P(-9.9,-1.1),bear(90),13,19,1.7,1.4)
    // Leaning support and low rooms at the corner to the river.
    k.using({ink:SCHIST,kind:RUBBLE},()=>{k.solid(box(-23.6,-7.6,A,-3.4),-3,9);k.solid(box(-22,-9.6,A,-7.2),-3,10.2);k.solid(box(-25,-6.6,-23.6,-3.8),-3,3.4)});loose(SLATES,SLATE,()=>{for(const [a,b,c,y,z] of [[-23.9,-7.8,-3.2,9,10.6],[-22.2,-9.8,-7,10.2,11.6],[-25.2,-6.8,-3.6,3.4,4.8]]){const e=a<-24?-23.6:A,q=[at(P(a,b),y),at(P(a,c),y),at(P(e,c),z),at(P(e,b),z)];o.up(...q);for(const v of [b+.2,c-.2]){const t=[at(P(a+.3,v),y),at(P(e,v),y),at(P(e,v),z)];k.polygon(t);k.polygon([...t].reverse())}}});k.using({ink:TUFA,kind:ASHLAR},()=>k.solid(box(-22.05,-9.65,-21.4,-9),0,10))
    void F;void cross;void bear
  })
}

function chapel(k,m,o,{gothic,win,quoin,cut,cross}){
  const {P,F,box,bear}=COURT,{north,south,east,west}=sides(COURT),{block,loose}=m,A=-1,B=24,V=-8.4,W=4.6,E=12.3,M=-1.9,TOP=22.6
  k.using(story(['Chapel of Saint John the Baptist','Kapelle Johannes des Täufers'],['Louis II of Anjou and his wife Yolande of Aragon had it built early in the 15th century: one nave of three bays with high vaults, and a small oratory for the dukes at its side.','Ludwig II. von Anjou und seine Frau Yolande von Aragón ließen sie zu Beginn des 15. Jahrhunderts bauen: ein Schiff mit drei hohen Gewölbejochen und seitlich ein kleines Oratorium für die Herzöge.']),()=>k.using({ink:TUFA,kind:ASHLAR},()=>{
    const n=north(V,A,B),s=south(W,A,B),e=east(B,V,W),O=[gothic(n,n.c(3.7),5.9,1.9,4,{}),gothic(n,n.c(11.7),4.9,2.1,5.2,{}),gothic(n,n.c(19.8),4.9,2.1,5.2,{}),gothic(s,s.c(3),5.3,2.2,5.5,{}),gothic(s,s.c(11.2),7.3,2.4,3.5,{}),gothic(s,s.c(19.2),7.3,2.4,3.5,{}),gothic(e,e.c(M),3.4,4.2,8.4,{n:5})]
    O.push([n.at(n.c(3.7)),.6,'round',1.5,2.6,.8,'door']);k.solid(box(A,V,B,W),-3,E,{openings:O})
    // Portal with an arch, small niches and a rubble plinth between the supports.
    loose(TRIM,PLAIN,()=>{const c=n.c(3.7);for(const [r,q] of [[.85,.2],[1.15,.34],[1.45,.46]])m.arch(n,c,.6,2.5,r,.2,q,10);block(n,c-1.8,c+1.8,4.6,4.85,.3);for(const a of [-1.75,1.75]){block(n,c+a-.18,c+a+.18,.6,4.6,.25);k.cone(...n.at(c+a,.2),.2,.03,4.6,5.5,6)}for(const a of [-1.05,1.05]){m.figure(...at(n.at(c+a,.25),4.85),.8,{ink:TRIM,turn:n.turn+90})}})
    loose(ROUGH,RUBBLE,()=>{for(const [a,b] of [[8.2,15.4],[16.4,22.9]])block(n,n.c(b),n.c(a),-1,3.6,.05)});o.lines(n,[[3.7,.26,.2],[E-.35,.35,.3]]);o.lines(s,[[E-.35,.35,.3]]);o.lines(e,[[2.6,.26,.2]])
    // Supports with small gables of stone.
    const stay=(f,c,{w=1.05,out=1.7,y1=12.6}={})=>{const q=(a,b)=>[f.at(c-w/2-a,b),f.at(c+w/2+a,b)];k.solid([...q(0,out),...q(0,-.2).reverse()],-3,y1);loose(ROUGH,PLAIN,()=>{const p=(a,y,b)=>at(f.at(c+a,b),y),h=w/2+.1;for(const g of [-1,1]){const z=[p(g*h,y1,out+.1),p(g*h,y1,-.2),p(0,y1+1.1,-.2),p(0,y1+1.1,out+.1)];k.quad(...z);k.quad(...[...z].reverse())}});loose(TUFA,PLAIN,()=>{const p=(a,y)=>at(f.at(c+a,out),y);k.polygon([p(-w/2,y1),p(w/2,y1),p(0,y1+1)])});loose(TRIM,PLAIN,()=>block(f,c-w/2-.04,c+w/2+.04,3.6,3.85,out+.1))}
    for(const u of [8,15.9])stay(n,n.c(u));for(const u of [7.3,15.2])stay(s,s.c(u));stay(n,n.c(B-.7),{w:1.4,out:1.8});stay(s,s.c(B-.7),{w:1.4,out:1.8});stay(e,.7,{w:1.4,out:1.2});stay(e,e.long-.7,{w:1.4,out:1.2});stay(n,n.c(-.6),{w:.9,out:1.9,y1:10.6})
    for(const [f,q] of [[e,B],[west(A,V,W),A]]){m.gable(f,E,TOP+.3,{thick:.7,openings:[[f.long/2,17.2,'round',.35,1.2]],copeWide:.3,cope:TUFA});cross(...at(P(q===B?B-.3:A+.3,M),TOP+.7),1.6)}
    cut(COURT,A+.6,B-.6,[[V-.4,E-.4],[M,TOP],[W+.4,E-.4]]);loose(LEAD,PLAIN,()=>k.beam(at(P(A+.6,M),TOP+.05),at(P(B-.6,M),TOP+.05),.28,.22));k.lid(box(A,V,B,W),E-.3,[],true)
    // Low roof on posts, the oratory of the dukes and its small aisle.
    loose(SLATES,SLATE,()=>{const q=[at(P(-1.6,9.7),2.9),at(P(5.4,9.7),2.9),at(P(5.4,W),5.2),at(P(-1.6,W),5.2)];o.up(...q);k.quad(...q)});loose('#6b5844',WOOD,()=>{for(const u of [-1.4,1.9,5.1])k.beam(at(P(u,9.4),-1),at(P(u,9.4),2.9),.22);k.beam(at(P(-1.6,9.4),2.8),at(P(5.4,9.4),2.8),.22)});k.using({ink:SCHIST,kind:RUBBLE},()=>{k.solid(box(-1.6,9.1,3,9.6),-2,0)
      const a=south(9.6,5.4,19),b=south(12,8.6,14),low=(f,c,y,w,h)=>{quoin(f,c,w+.1,y,h-.4,{ink:TUFA,lintel:false,l:.45,s:.3});loose(TUFA,PLAIN,()=>m.arch(f,c,y+h-w/2,y+h-w/2,w/2+.02,.3,.07,8));return [f.at(c),y,'round',w,h,.5,'pane']}
      k.solid(box(5.4,W-.1,19,9.6),-3,4.7,{openings:[low(a,1.8,1.9,.7,1.5),low(a,11,1.9,.8,1.7)]});k.solid(box(8.6,9.4,14,12),-3,4.9,{openings:[low(b,2.7,1.7,1.1,2)]});m.gable(b,4.9,8,{thick:.6,cope:'#8f8778',copeWide:.2})
      k.solid(box(19,W-.1,24,7.6),-3,3.2);k.stairs([...P(6.4,11.6),-1],[...P(8.2,10.4),1],1.6,{solidTo:-2})
      loose(SLATES,SLATE,()=>{for(const [u0,u1,v,y,z] of [[5.2,19.2,9.9,4.6,6.9],[19.2,24,7.9,3.1,4.8]]){const q=[at(P(u0,v),y),at(P(u1,v),y),at(P(u1,W),z),at(P(u0,W),z)];o.up(...q)}const q=(u,v,y)=>at(P(u,v),y);o.up(q(8.4,12,4.7),q(8.4,8.6,5),q(11.3,6.2,7.9),q(11.3,11.8,7.9));o.up(q(14.2,12,4.7),q(14.2,8.6,5),q(11.3,6.2,7.9),q(11.3,11.8,7.9))})
      for(const [v,y,z,u] of [[5.4,4.7,6.9,1],[19,4.7,6.9,0]]){const q=[at(P(v,9.6),y),at(P(v,W),y),at(P(v,W),z)];k.polygon(q);k.polygon([...q].reverse());void u}
    })
    void F;void bear;void win
  }))
}

/** The small gatehouse to the seigniorial court. */
function gatehouse(k,m,o,{win,quoin,crockets,cross,brick,over}){
  const {P,bear}=GATE,{block,loose}=m,a=P(-4.6,-2.2),b=P(1.9,-4.4),c=P(5.2,4.6),d=P(-1.2,4.4)
  k.using(story(['Gatehouse','Torhaus'],['King René had the small gatehouse built about 1450 between the gardens and the court of his lodge. Its towers have slate roofs with crosses of lead.','König René ließ das kleine Torhaus um 1450 zwischen den Gärten und dem Hof seines Logis bauen. Seine Türme tragen Schieferdächer mit Kreuzen aus Blei.']),()=>{
    const g=face(d,c),h=face(b,a),ne=face(c,b),sw=face(a,d),O=[]
    // Garden side: an arch under a pointed moulding, two windows with crosses.
    O.push([g.at(g.long/2),-.6,'round',2.5,4,5,'dark'],...win(g,g.long/2,5.4,1.55,2.1,{n:2}),...win(g,g.long/2,8.9,1.5,1.5,{n:2}),[h.at(h.long/2),-.8,'round',2.9,4.2,2,'dark'],...win(h,h.long/2-.4,5.4,1.6,2.1,{n:2}),...win(h,h.long/2-.4,9,1.4,1.5,{n:2}))
    k.using({ink:'#c7b48e',kind:RUBBLE},()=>k.solid([d,c,b,a],-3,11.2,{openings:O}));loose(TRIM,PLAIN,()=>{for(const [f,r] of [[g,1.25],[h,1.45]]){m.arch(f,f.long/2,-.6,2.15,r,.32,.16,10);m.arch(f,f.long/2,1.6,2.25,r+.42,.16,.24,10)}const [x,z]=g.at(g.long/2,.25);k.cone(x,z,.16,.3,4,4.5,6);k.cone(x,z,.3,.05,4.5,5,6)});quoin(h,h.long/2,2.9,-.6,2.8,{lintel:false})
    for(const f of [g,h]){k.using({ink:'#c7b48e',kind:RUBBLE},()=>m.gable(f,11.2,15.8,{thick:.6,cope:TRIM,copeWide:.24}));crockets(f,11.2,15.8,{n:7,flower:1.3});loose('#d8c9a4',PLAIN,()=>block(f,f.long/2-.35,f.long/2+.35,13,13.8,.06))}
    const r=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=[(c[0]+d[0])/2,(c[1]+d[1])/2],q=t=>[r[0]+(s[0]-r[0])*t,r[1]+(s[1]-r[1])*t];k.using({ink:SLATES,kind:SLATE},()=>{o.up(at(b,11),at(c,11),at(q(.95),15.5),at(q(.05),15.5));o.up(at(a,11),at(d,11),at(q(.95),15.5),at(q(.05),15.5))});loose(LEAD,PLAIN,()=>k.beam(at(q(.05),15.55),at(q(.95),15.55),.24,.2))
    // Two towers to the garden and one hanging on the corner to the court.
    const turret=([x,z],R,y0,y1,top,wins,low)=>{const flats=[...new Set(wins.map(w=>w[0]))].map(b=>[b,1.15]);k.using({ink:TUFA,kind:ASHLAR},()=>{k.solid(drum(x,z,R,flats,26),y0,y1,{openings:wins.flatMap(([b,y,h])=>{const f=side(x,z,R,b,1.15);return o.cross(f,f.long/2,y,.62,h,{n:1,cross:h>1.5?[.6]:[],panes:3,rim:.12})})});for(let i=0;i<4;i++)k.cone(x,z,R*(.72+i*.08),R*(.8+i*.08)+.02,y0-1+i*.26,y0-.74+i*.26,22);if(low)k.solid(round(x,z,R*.82,8,low),-3,y0-.9);else for(let i=0;i<3;i++)k.cone(x,z,R*(.15+i*.2),R*(.35+i*.2),y0-2.2+i*.42,y0-1.78+i*.42,18)})
      loose(TRIM,PLAIN,()=>{for(const [y,e] of [[y0,.1],[8.3,.12],[y1-.35,.2]])k.cone(x,z,R+.02,R+e,y,y+.24,26)});o.bell(x,z,[[R+.42,y1-.1],[R*.92,y1+.8],[.08,top]],{n:28});cross(x,top-.1,z,1.5)}
    const out=bear(180);turret(P(-1.3,4.7),1.95,4.4,11.4,15.6,[[out-52,5.4,2],[out+4,5.4,2],[out+58,5.4,2],[out-52,9.2,1.3],[out+4,9.2,1.3],[out+58,9.2,1.3]],10);turret(P(5.1,4.9),1.95,4.4,11.4,15.6,[[out-58,5.4,2],[out-4,5.4,2],[out+52,5.4,2],[out-58,9.2,1.3],[out-4,9.2,1.3],[out+52,9.2,1.3]],10);turret(P(1.9,-4.4),1.55,7.4,11.6,15.4,[[bear(0),9,1.1],[bear(-60),9,1.1]],0)
    // The stair with six sides beside the arch.
    const [x,z]=P(-5.4,-1.7),e=round(x,z,2.1,8,20),es=facesOf(e);k.using({ink:'#a79a80',kind:RUBBLE},()=>k.solid(e,-3,12.2,{openings:es.flatMap((f,i)=>{const n=((f.turn+90-bear(310))%360+540)%360-180;return Math.abs(n)<70?[1.4,4.6,7.6,10.2].slice(i%2).flatMap(y=>win(f,f.long/2,y,.55,1.1,{n:1,cross:[],panes:2})):[]})}));for(const f of es){m.quoins(f,0,-1,12,{ink:TUFA,w:.4});o.lines(f,[[11.9,.3,.2]])}o.bell(x,z,[[2.6,12],[2,13],[.08,18]],{n:8});cross(x,17.9,z,1.5)
    // A square tower with a flat roof of slate to the south.
    const S=GATE.box(-9.6,3.6,-5.6,7.6);k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid(S,-3,8.6));o.hip(S,GATE.P(-7.6,5.4),GATE.P(-7.6,5.8),8.6,13,{over:.4});cross(...at(GATE.P(-7.6,5.6),12.9),1.3)
    brick(P(4.6,.3),bear(180),6,17.2,1.8,.9);void ne;void sw;void over;void quoin
    k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid([P(6,3),P(9,4.2),P(9,3.5),P(6,2.3)].reverse(),-2,2.4))
  })
}

/** The modern building of the tapestry and the lower court with roses. */
function gallery(k,m,o){
  const {block,loose}=m,A=[-97,5.6],B=[-91.5,-1.6],C=[-52.4,24.9],D=[-48.2,35.8],E=[-58,31.6],G=[-32.4,.2],H=[-24.8,6.4]
  k.using(story(['Gallery of the Apocalypse','Galerie der Apokalypse'],['The building of 1954 by Bernard Vitry shelters the tapestry of the Apocalypse, which Louis I of Anjou ordered about 1375. Of more than 140 metres 103 are left. The hall is kept dim to protect the colours.','Der Bau von 1954 nach Plänen von Bernard Vitry birgt den Wandteppich der Apokalypse, den Ludwig I. von Anjou um 1375 bestellte. Von über 140 Metern sind 103 erhalten. Der Saal bleibt dunkel, um die Farben zu schützen.']),()=>{
    const bay=(f,n,from,to)=>{const e=(to-from)/n;return Array.from({length:n},(_,i)=>{const u=from+(i+.5)*e,w=1.9;loose('#a3a49c',PLAIN,()=>{for(const a of [-.62,-.2,.2,.62])block(f,u+a*w*.8-.07,u+a*w*.8+.07,-3.1,2.3,.02,-.3);for(let j=1;j<9;j++)block(f,u-w/2,u+w/2,-3.1+j*.6,-3.06+j*.6,-.1,-.2)});loose('#6b6864',PLAIN,()=>{for(let j=0;j<9;j++){const a=(j-4)*.27;k.beam(at(f.at(u+a,.05),2.3),at(f.at(u+a*1.25,.05),3),.17,.12)}});return [f.at(u),-3.2,'rect',w,5.5,.5,'pane']})}
    const w=face(C,B),e=face(G,C),L=w.long,Q=e.long
    k.using({ink:'#7e7a73',kind:RUBBLE},()=>{k.solid([A,E,D,C,B],-8,5.6,{openings:bay(w,12,1,L-2)});k.solid([C,D,H,G],-8,5.6,{openings:bay(e,9,1.6,Q-1)});k.solid([G,H,[-18.6,1],[-22.4,-3.6]],-5,5)})
    const slab=(...q)=>{const ink='#6d747c';k.using({ink,kind:SLATE},()=>o.up(...q))},R=[-89,5.6],S=[-52,30.3],U=[-29.4,3.4]
    slab(at(A,5.6),at(E,5.6),at(S,7),at(R,7));slab(at(B,5.6),at(C,5.6),at(S,7),at(R,7));slab(at(A,5.6),at(B,5.6),at(R,7));slab(at(E,5.6),at(D,5.6),at(S,7));slab(at(D,5.6),at(H,5.6),at(U,7),at(S,7));slab(at(C,5.6),at(G,5.6),at(U,7),at(S,7));slab(at(H,5.6),at(G,5.6),at(U,7))
    loose('#8fa89a',PLAIN,()=>{for(const [f,l] of [[w,L],[e,Q]])block(f,-.1,l+.1,5.4,5.75,.4)});loose('#5f7f98',PLAIN,()=>o.up(at([-45.6,33.4],3.6),at([-26,9.4],3.6),at([-22.8,12.6],2.6),at([-42,36.6],2.6)))
  })
}

/** What is left of the hall of the counts, the building at its end and the terrace wall with its ramp. */
function ruins(k,m,o,{win,quoin}){
  const {P,F,box}=HALL,{south,west,east}=sides(HALL),{block,loose}=m
  k.using(story(['Hall of the counts','Saal der Grafen'],['The wall with the large windows belonged to the hall of the palace of the counts of Anjou. It is older than the towers.','Die Mauer mit den großen Fenstern gehörte zum Saal des Palasts der Grafen von Anjou. Sie ist älter als die Türme.']),()=>{
    // Wall one can look through: piers and lintels between the openings.
    const put=(u0,u1,y0,y1)=>k.solid(box(u0,2,u1,3),y0,y1),OPEN=[[-2.8,-1.2,-1.4,1.9],[4.6,6.2,-1.4,1.9],[11.2,13,-4,-1]];let u=-7.6;k.using({ink:'#cfc2a4',kind:RUBBLE},()=>{for(const [a,b,y0,y1] of OPEN){put(u,a,-8,3);if(y0>-4)put(a,b,-8,y0);put(a,b,y1,3);u=b}put(u,15,-8,3)})
    for(const f of [south(3,-7.6,15),Object.assign(F(15,2,-7.6,2),{c:u=>15-u})]){for(const [a,b,y0,y1] of OPEN.slice(0,2)){const c=f.c((a+b)/2);quoin(f,c,1.6,y0,y1-y0);loose(TRIM,PLAIN,()=>{block(f,c-.08,c+.08,y0,y1,-.2,-.5);block(f,c-.8,c+.8,y0+1.9,y0+2.05,-.2,-.5)})}loose(TUFA,PLAIN,()=>m.arch(f,f.c(12.1),-4,-1.9,.92,.3,.07,8));for(const u of [1,8.6])loose(TUFA,PLAIN,()=>{block(f,f.c(u)-.45,f.c(u)+.45,1.1,1.9,.05)});for(const u of [1,8.6])loose('#38332c',PLAIN,()=>block(f,f.c(u)-.25,f.c(u)+.25,1.25,1.75,.07))}
    const b=box(-20.4,-11,-7.6,3),s=south(3,-20.4,-7.6),e=east(-7.6,-11,3);k.using({ink:'#cfc2a4',kind:RUBBLE},()=>k.solid(b,-10,3.6,{openings:[...win(s,3,-1.4,1.7,3,{n:2,cross:[.6]}),...win(s,9.6,-1.4,1.7,3,{n:2,cross:[.6]}),[e.at(4),-5.8,'rect',1.4,2.4,.5,'door']]}))
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(P(-20.8,3.4),5.2),at(P(-7.2,3.4),5.2),at(P(-7.2,-11.4),3.7),at(P(-20.8,-11.4),3.7)));for(const [u,q] of [[-20.4,0],[-7.6,1]]){const t=[at(P(u,3),3.5),at(P(u,3),5.1),at(P(u,-11),3.7),at(P(u,-11),3.5)];k.polygon(t);k.polygon([...t].reverse());void q}k.solid(box(-20.4,2.5,-7.6,3),3.5,5.1)
  })
  // Terrace wall and ramp between the lower and the upper court.
  k.solid(box(14.7,2,15.5,37.4),-9,-.1);const n=14,l=30;for(let i=0;i<n;i++)k.using({ink:SAND,kind:PAVING},()=>k.solid(box(12.3,6+i*l/n,14.8,6+(i+1)*l/n+.02),-8,-3.9+(i+1)*2.9/n));for(let i=0;i<n;i++)k.solid(box(11.7,6+i*l/n,12.3,6+(i+1)*l/n+.02),-8,-3+(i+1)*2.9/n)
  loose('#6f6e6c',PLAIN,()=>{k.beam(at(P(15.1,2),-.02),at(P(15.1,37.4),-.02),1,.16);k.beam(at(P(12,6),-2.8),at(P(12,36),.05),.8,.16)});const h=west(11.7,6,36);loose('#2f2b26',PLAIN,()=>{for(const u of [14,17,21,24])block(h,u-.3,u+.3,-2.9,-2.1,.04);block(h,18.4,20,-4,-1.9,.05)});void west
}

/** Lodgings of the governor beside the Gate of the Fields. */
function governor(k,m,o,{win,quoin,brick}){
  const {loose,block}=m,CREAM='#d9bf90',ring=q=>[...q].reverse()
  k.using(story(['Governor’s lodgings','Haus des Gouverneurs'],['Two wings with dormers in the shelter of the south-east corner; an older stair turret stands between them.','Zwei Flügel mit Gauben im Schutz der Südostecke; dazwischen steht ein älteres Treppentürmchen.']),()=>{
    // Wing with plastered front, and the wing of light stone over the arch to the gate.
    const a=[75.4,35.6],b=[85.4,38.4],c=[75.6,57],d=[69.4,47.4],f=face(a,d),L=f.long,O=[]
    for(const u of [2.3,6,9.8]){O.push(...o.cross(f,u,5,1.2,2.3,{n:2,cross:[.6],panes:3}),[f.at(u),.7,'rect',1.2,2.5,.5,u===6?'door':'pane']);quoin(f,u,1.2,5,2.3);quoin(f,u,1.2,.8,2.3)}
    k.using({ink:CREAM,kind:6},()=>k.solid(ring([a,b,c,d]),-6,8.6,{openings:O}));o.lines(f,[[4.2,.2,.1],[8.3,.35,.3]])
    const roof=(q,r,s,y,top)=>o.hip(q,r,s,y,top,{over:.3});roof([a,b,c,d],[79.6,40.4],[74.4,50.4],8.6,13.2)
    const dorm=(f,us,y)=>{for(const u of us){k.using({ink:TUFA,kind:ASHLAR},()=>{const g=f.part(u-.95,u+.95,-.1);k.solid([g.at(0),g.at(1.9),g.at(1.9,-2.4),g.at(0,-2.4)],y-.4,y+2,{openings:o.cross(g,.95,y,1.05,1.6,{n:2,cross:[.5],panes:3,rim:.1})});m.gable(g,y+2,y+2.7,{thick:.4,cope:TRIM,copeWide:.2});const p=(a,h,v)=>at(g.at(a,v),h);k.using({ink:SLATES,kind:SLATE},()=>{for(const s of [-1,1]){const z=[p(.95+s*1.1,y+1.9,.1),p(.95+s*1.1,y+1.9,-2.8),p(.95,y+2.7,-2.8),p(.95,y+2.7,.1)];o.up(...z)}})})}}
    dorm(f,[2.3,6,9.8],8.8)
    const e=[54,47.4],g=[69.6,49.6],h=[74.6,57.2],i=[57,56.6],j=[54,52.6],s=face(g,e),S=s.long,Q=[[s.at(3.6),.6,'round',3.4,4,3,'dark'],...[3,6.4,9.6,12.8].flatMap(u=>o.cross(s,u,5.2,1.2,2.2,{n:2,cross:[.6],panes:3})),[s.at(9.6),.7,'rect',1.1,2.3,.5,'pane'],[s.at(12.8),.7,'rect',1.1,2.3,.5,'pane']]
    k.using({ink:TUFA,kind:ASHLAR},()=>k.solid(ring([e,g,h,i,j]),-4,8.6,{openings:Q}));loose(TRIM,PLAIN,()=>m.arch(s,3.6,.6,2.9,1.7,.35,.1,10));o.lines(s,[[4.3,.2,.12],[8.3,.35,.3]]);roof([e,g,[74,56.6],i],[58,51.6],[69,53],8.6,12.4);dorm(s,[3,6.4,9.6,12.8],8.8)
    // Stair turret with a gable.
    const [x,z]=[68.6,46.6],t=round(x,z,2.1,8,20);k.solid(t,-2,9.6,{openings:facesOf(t).flatMap(q=>{const n=((q.turn+90-300)%360+540)%360-180;return Math.abs(n)<30?[3,5.8].flatMap(y=>win(q,q.long/2,y,.5,.7,{n:1,cross:[],panes:2})):[]})});for(const q of facesOf(t)){m.quoins(q,0,0,9.5,{ink:TUFA,w:.5});m.quoins(q,q.long,0,9.5,{ink:TUFA,w:.5})}
    const y=face([70.8,43.9],[66.2,47.2]),v=y.long;k.solid([y.at(0),y.at(v),y.at(v,-3.4),y.at(0,-3.4)],9.4,10.6);m.gable(y,10.6,15,{thick:.6,cope:TUFA,copeWide:.24,openings:[[v/2,11.2,'round',.7,1.3]]});k.using({ink:SLATES,kind:SLATE},()=>{const p=(a,h,b)=>at(y.at(a,b),h);o.up(p(-.1,10.5,-.4),p(-.1,10.5,-5),p(v/2,14.8,-5),p(v/2,14.8,-.4));o.up(p(v+.1,10.5,-.4),p(v+.1,10.5,-5),p(v/2,14.8,-5),p(v/2,14.8,-.4))})
    for(const [q,r,y1] of [[[72.4,47],25,14.6],[[81.4,38.6],25,14.8],[[63,52.2],98,13.8],[[76,51.4],25,14.6]])brick(q,r,9,y1,1.6,.8)
    // Outer stair at the terrace.
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.stairs([72,33.6,1],[74.6,35.6,4.6],1.3,{solidTo:0}));void block
  })
}

/** Gardens of the court. */
function court(k,m,o,t,p){
  const {loose}=m,hedge=(a,b,y=.75,w=.9,h=.7,ink=HEDGE)=>loose(ink,LEAVES,()=>k.beam([a[0],y+h/2,a[1]],[b[0],y+h/2,b[1]],w,h))
  const G=turned(43.5,-10,137),lawn=(ring,y,ink=LAWN)=>loose(ink,CLOTH,()=>k.lid(ring,y))
  k.using(story(['Gardens','Gärten'],['Six squares of lawn with clipped yews, laid out by Bernard Vitry in 1949.','Sechs Rasenquadrate mit geschnittenen Eiben, 1949 von Bernard Vitry angelegt.']),()=>{
    lawn(G.box(-9.5,-12.5,30.5,33),.9,SAND)
    for(const u of [0,20])for(const v of [-.5,20,40.4]){
      const s=8,[c,d]=[u,v];lawn(G.box(c-s,d-s,c+s,d+s),.95);const q=(a,b)=>G.P(c+a,d+b)
      loose(SAND,CLOTH,()=>{k.lid(G.box(c-s,d-.6,c+s,d+.6),.98);k.lid(G.box(c-.6,d-s,c+.6,d+s),.98)})
      for(const [a,b,e,f] of [[-s,-s,-1,-s],[1,-s,s,-s],[-s,s,-1,s],[1,s,s,s],[-s,-s,-s,-1],[-s,1,-s,s],[s,-s,s,-1],[s,1,s,s]])hedge(q(a,b),q(e,f),.9,1,.75)
      for(const [a,b] of [[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]]){const [x,z]=q(a,b);loose('#40582f',LEAVES,()=>{k.cone(x,z,.72,.78,.9,3,9);k.cone(x,z,.78,.5,3,3.7,9);k.cone(x,z,.5,.05,3.7,4.1,9)})}
    }
    lawn(G.box(-9.5,33,30.5,51),.89,SAND)
    // Sand in the courts.
    lawn([[-24,6],[15.5,6],[15.5,14],[12.5,17],[12.5,34.5],[-21,34.5]].map(q=>COURT.P(...q)),-.58,'#d8cbb0');lawn(COURT.box(8,-33,38,-9),.87,'#d8cbb0');lawn(COURT.box(1.2,-33,8.1,-9.4),.32,'#d8cbb0')
    // Garden before the lodge.
    const {P,box}=COURT;lawn(box(-20,-30,6,-10.4),.0-.35,SAND);lawn(box(-17.5,-27,-3,-12.6),-.3);loose(SAND,CLOTH,()=>{k.lid(box(-11,-27,-10,-12.6),-.26);k.lid(box(-17.5,-20.4,-3,-19.4),-.26)});for(const [a,b,c,d] of [[-18.2,-28,-2.2,-28],[-2.2,-28,-2.2,-12]])hedge(P(a,b),P(c,d),-.3,1.2,.9)
    for(let i=0;i<7;i++){const [x,z]=P(.2,-12.2-i*2.1);k.using({ink:'#b9bdb8',kind:WOOD,loose:true},()=>k.box({x,z,ux:0,uz:-1,turn:0},.9,.9,1,1.9));p.tree(x,z,{y:1.7,h:2.4,kind:'round',ink:'#4f6a34'})}
    // Roses in the lower court.
    const H=HALL;lawn(H.box(-6,7,11,37),-3.92,SAND);for(const u of [-1.6,5.4])for(const v of [12,20,28]){for(const [a,b,c,d] of [[-2.8,-3.2,2.8,-3.2],[2.8,-3.2,2.8,3.2],[2.8,3.2,-2.8,3.2],[-2.8,3.2,-2.8,-3.2]])hedge(H.P(u+a,v+b),H.P(u+c,v+d),-3.95,.6,.6);for(let i=0;i<9;i++){const [x,z]=H.P(u-1.7+(i%3)*1.7,v-2+Math.floor(i/3)*2);loose(['#c98a94','#d8c1b0','#b8545c'][i%3],LEAVES,()=>k.cone(x,z,.7,.25,-3.9,-3,6))}}
    // Trees in rows, lindens and the large ones on the south side.
    const row=(a,b,n,h=4.8)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):0;p.tree(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,{y:.7,h,kind:'round',ink:['#587238','#63803f','#4f6833'][i%3]})}}
    row([15,-28],[29,-41],5);row([18,-25],[31,-37],5);row([-3,7],[38,-29],12);row([-1,10],[40,-26],12);for(let r=0;r<5;r++)row([-14+r*4.4,14+r*4.4],[-4+r*4.4,8+r*4.4],3,4.6);row([6,24],[26,46],6);row([0,28],[20,50],6)
    for(const [x,z,h,y=.6] of [[50,37,12.5],[71,14,14],[-33,46,14,4],[-22,48,14,4],[-9,50,13,4],[4,50,12,4],[15,52,12,3],[28,57,15,5],[44,60,12,3],[84,32,8,10],[78,30,7,10],[-24,33,9],[-12,38,9],[-38,38,10,2],[-29,12,8],[-96,-30,9,-7],[60,31,6]])p.tree(x,z,{y,h,kind:'round',ink:['#4a6431','#55703a','#435b2f'][Math.round(x+99)%3]})
  })
}

/** The dry ditch: its outer wall and the clipped patterns in the south-east. */
function ditch(k,m,o,t,p,ground){
  const {loose}=m
  // Outer wall of the ditch at the square and the street, [x, z, top].
  const W=[[116,20,1.2],[114.5,44,-1.6],[96,81.5,-4.6],[73.5,122.5,-6.6],[52,111,-8.2],[20,93,-9.8]]
  k.using({ink:ROUGH,kind:RUBBLE},()=>{for(let i=0;i<W.length-1;i++){const [a,b,y]=W[i],[c,d,z]=W[i+1],f=face([a,b],[c,d]),n=Math.ceil(f.long/7);for(let j=0;j<n;j++){const u=j*f.long/n,v=u+f.long/n+.05,q=y+(z-y)*(j+.5)/n;k.solid([f.at(u,.5),f.at(v,.5),f.at(v,-.5),f.at(u,-.5)],q-12,q+.6)}}})
  k.using(story(['Gardens in the ditch','Gärten im Graben'],['The ditch never held water. Since the last century hedges, lawns and flowers make patterns in it.','Der Graben führte nie Wasser. Seit dem letzten Jahrhundert bilden Hecken, Rasen und Blumen Muster darin.']),()=>{
    const y=-12.35,flat=(ring,e,ink)=>loose(ink,CLOTH,()=>k.lid(ring,y+e)),line=(q,w=.45,h=.45,ink=HEDGE,closed=false)=>loose(ink,LEAVES,()=>{for(let i=0;i<q.length-(closed?0:1);i++){const a=q[i],b=q[(i+1)%q.length];k.beam([a[0],y+h/2,a[1]],[b[0],y+h/2,b[1]],w,h)}}),disc=(x,z,r,e,ink,n=26)=>flat(round(x,z,r,n),e,ink),arc=(x,z,r,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)/57.2958;return [x+Math.sin(t)*r,z-Math.cos(t)*r]})
    const bush=(x,z,r)=>loose('#4c6632',LEAVES,()=>{k.cone(x,z,r*.7,r,y,y+r*.8,9);k.cone(x,z,r,r*.6,y+r*.8,y+r*1.5,9);k.cone(x,z,r*.6,.1,y+r*1.5,y+r*1.85,9)}),yew=(x,z)=>loose('#3d5a30',LEAVES,()=>k.cone(x,z,.95,.06,y,y+3.8,9))
    // Lawn, way and the round bed.
    flat([[106,34],[113,40],[72,117],[46,103],[20,86],[26,79],[52,82],[70,83],[86,73]].reverse(),.02,'#7d9a52');flat([[108.5,33],[104,33],[92,54],[78,78],[68,81.5],[40,77],[24,77],[24,80],[40,80.5],[68,85.5],[81,80.5],[95,55.5]],.06,'#a9a79c')
    const [x,z]=[57,94];disc(x,z,9.6,.08,'#7a9950');disc(x,z,6.6,.1,'#c9794f');disc(x,z,6.2,.12,'#7a9950');for(let i=0;i<8;i++)loose(['#d8b83c','#b8413c','#d98a35'][i%3],LEAVES,()=>{const a=arc(x,z,5.4,i*45+4,i*45+41,4),b=arc(x,z,3.6,i*45+4,i*45+41,4);for(let j=0;j<4;j++)k.beam([(a[j][0]+b[j][0])/2,y+.2,(a[j][1]+b[j][1])/2],[(a[j+1][0]+b[j+1][0])/2,y+.2,(a[j+1][1]+b[j+1][1])/2],1.7,.3)});line(round(x,z,3,18),.5,.55,HEDGE,true);disc(x,z,2.7,.3,'#aeb3a8');for(let i=0;i<8;i++){const [c,d]=arc(x,z,2.4,i*45,i*45+1,1)[0];loose('#b8413c',LEAVES,()=>k.beam([x,y+.35,z],[c,y+.35,d],.4,.2))}for(const b of [45,135,225,315]){const [c,d]=arc(x,z,4.6,b,b+1,1)[0];bush(c,d,.85)}
    // The fan of flowers with its purple hedge.
    const [u,v]=[71,100.5];disc(u,v,8.6,.1,'#efe9da');for(let i=0;i<15;i++){const b=-32+i*14.6,q=arc(u,v,8,b,b+1,1)[0],s=arc(u,v,2.6,b,b+1,1)[0];line([s,q],.35,.45);if(i<14){const f=arc(u,v,7.4,b+7.3,b+8,1)[0],g=arc(u,v,3.2,b+7.3,b+8,1)[0];loose(['#d8b83c','#d98a35','#b8413c','#e8e2d2'][i%4],LEAVES,()=>k.beam([f[0],y+.18,f[1]],[g[0],y+.18,g[1]],i%4===3?.5:1.05,.3))}}line(arc(u,v,8.8,-40,190,24),1,1,'#6b4148');line(round(u,v,2.2,14),.7,.8,HEDGE,true);bush(u,v,1.6)
    // Long panels before the outer wall: scrolls, a round bed, lilies.
    const S=turned(98,60,206),bed=(a,b)=>{line(S.ring([[a,-4.6],[b,-4.6],[b,4.6],[a,4.6]]),.55,.5,HEDGE,true);line(S.ring([[a+.9,-3.7],[b-.9,-3.7],[b-.9,3.7],[a+.9,3.7]]),.35,.4,HEDGE,true);flat(S.box(a+.5,-4.2,b-.5,4.2),.09,'#e9e2d0');flat(S.box(a+1.2,-3.4,b-1.2,3.4),.12,'#86a35b')}
    const flower=(a,s=1)=>{for(let i=0;i<8;i++){const b=i*45/57.3,q=[];for(let j=0;j<=8;j++){const t=j/8*Math.PI,r=3.1*s*Math.sin(t*.5+.02*0)*(j<8?1:1),w=.42*Math.sin(t);q.push(S.P(a+Math.cos(b+w*.9)*r,Math.sin(b+w*.9)*r))}line(q,.32,.42);loose(i%2?'#c9604a':'#f1ece0',LEAVES,()=>{const c=S.P(a+Math.cos(b+.3)*2*s,Math.sin(b+.3)*2*s),d=S.P(a+Math.cos(b+.3)*2.9*s,Math.sin(b+.3)*2.9*s);k.beam([c[0],y+.15,c[1]],[d[0],y+.15,d[1]],.6,.2)})}bush(...S.P(a,0),.8)}
    const scroll=a=>{for(const s of [-1,1]){const q=[];for(let j=0;j<=16;j++){const t=j/16*5.2,r=2.2-t*.33;q.push(S.P(a+Math.cos(t+1.6)*r,s*(2+Math.sin(t+1.6)*r*.62)))}line(q,.35,.42)}const c=S.P(a,0);loose('#d98a35',LEAVES,()=>k.cone(...c,.9,.6,y,y+.4,8))}
    bed(-24,-11);flower(-14.6,.95);scroll(-20.4);bed(-3.4,16);flower(3,1.05);flower(11.6,1);const [c,d]=S.P(-7.2,0);disc(c,d,3.6,.1,'#c9794f');disc(c,d,3.3,.13,'#efe9da');disc(c,d,2.5,.16,'#aeb3a8');line(round(c,d,2.6,16),.5,.55,HEDGE,true);line(round(c,d,3.7,18),.4,.45,HEDGE,true)
    for(const a of [-24,-11,-3.4,16.6])for(const b of [-6,6])yew(...S.P(a,b*.95));for(const a of [18.5,23.5]){scroll(a);const q=S.P(a,3.6);void q}yew(46.5,83.5);yew(44,100)
    // The wall on the far side of the ditch.
    k.using({ink:SCHIST,kind:RUBBLE},()=>{const E=[[31,-91],[59,-60],[74,-43.3],[89,-28.3],[104,-15.4],[114,-6]];for(let i=0;i<5;i++){const f=face(E[i],E[i+1]),L=f.long,y=Math.max(...[.2,.5,.8].map(t=>ground(...f.at(L*t,-3))))+.9;k.solid([f.at(0),f.at(L),f.at(L,-1),f.at(0,-1)],-12,y,{top:['#8d8a80',PAVING]})}})
    // Trees in the ditch.
    for(const [a,b,h,kind='round'] of [[101,29.5,8],[87,53,9],[29.5,73,9],[121,20,20,'fir'],[113,14,17,'fir'],[8,73,7]])p.tree(a,b,{y:ground(a,b)-.3,h,kind,ink:kind==='fir'?'#34502f':'#48622f'})
  })
}

export const castle=surveyed({
  id:'angers',name:['Château d’Angers','Schloss Angers'],place:['France','Frankreich'],spot:[-0.5598,47.46999],zero:46,survey:170,office:'fr',park:150,reach:170,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:(x,z)=>clearOf([...BARE,[[108,30],[118,40],[72,120],[20,92],[24,72],[80,80]]])(x,z),
  level:[...FOOT,[COURT.box(-24,8,14,35),-.75],[COURT.box(1,-34,8,-8.5),.15],[HALL.box(-7.4,3,14.5,38),-4],[[[-4,-84],[28,-66],[48,-46],[84,-3],[98,18],[86,40],[72,54],[60,58],[56,47],[28,46],[14,34],[-2,10],[12,-10],[-6,-24],[8,-48]],.8],[[[16,-92],[32,-92],[60,-60],[75,-43],[90,-28],[105,-15],[116,-5],[114,10],[104,8],[70,-32],[52,-48],[30,-64],[14,-86]],-11],[[[112,24],[112,42],[94,80],[73,119],[48,106],[26,92],[24,74],[48,78],[72,80],[80,72],[90,52],[100,40]],-12.4]],
  soil:{uGrass:'#586f3b',uDry:'#78854c',uSoil:'#776c55',uRock:'#7f7c76',uTree:'#3a5230',uPath:'#8d8b86'},
  look:{loose:true,wall:['#e8dfcb',6],trim:'#ebe3d2',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, the houses around, the place, width and height of every tower and wall come from the laser survey of the French mapping agency. The bands of light stone, windows, gables and roofs are drawn by hand after photographs, to about half a metre; their number on each tower is right only where a photograph shows it. The laser hardly sees dark slate, so the heights of the roofs of lodge, chapel and gatehouse are read from photographs. Estimated are the front of the town gate to the court, parts of the governor’s lodgings and the patterns in the ditch, which are simplified. The scaffold on the Mill Tower is left out, and the inside is not shown.','Gelände, Häuser ringsum sowie Ort, Breite und Höhe aller Türme und Mauern stammen aus der Laservermessung des französischen Kartenamts. Die hellen Steinbänder, Fenster, Giebel und Dächer sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; ihre Zahl stimmt an jedem Turm nur so weit, wie eine Fotografie ihn zeigt. Dunklen Schiefer erfasst der Laser kaum, darum sind die Dachhöhen von Logis, Kapelle und Torhaus aus Fotografien abgelesen. Geschätzt sind die Hofseite des Stadttors, Teile des Gouverneurshauses und die vereinfachten Muster im Graben. Das Gerüst am Mühlenturm fehlt hier, ebenso das Innere.'],
  stages:[[2026,['Today','Heute'],['The fortress with its gardens, the lodge, the chapel and the building of the tapestry.','Die Festung mit Gärten, Logis, Kapelle und dem Bau für den Wandteppich.']]],
  mini:{view:[[-10,0,-5],160,34,330],foot:-22},home:[[-5,-4,5],158,24,215],
  sights:[[['Gate of the Fields','Feldtor'],[60,3,66],165,10,62],[['Town Gate','Stadttor'],[45,4,-46],62,12,58],[['Towers on the street','Türme an der Straße'],[-88,-6,14],222,8,85],[['Lodge and chapel','Logis und Kapelle'],[-20,7,-36],52,14,58],[['Upper court','Oberer Hof'],[-22,5,-26],244,14,62],[['From the Maine','Von der Maine'],[-50,-4,-30],318,9,170],[['From above','Von oben'],[-5,0,-5],160,56,260]],
  story:[['The counts of Anjou lived on this rock above the river Maine from the 9th century. After King Philip II had taken Anjou, Louis IX had the great fortress built between 1230 and about 1240: seventeen round towers of dark slate with bands of light stone.','Auf diesem Felsen über der Maine wohnten seit dem 9. Jahrhundert die Grafen von Anjou. Nachdem König Philipp II. das Anjou erobert hatte, ließ Ludwig IX. von 1230 bis etwa 1240 die große Festung bauen: siebzehn Rundtürme aus dunklem Schiefer mit Bändern aus hellem Stein.'],
    ['The dukes of Anjou made it a palace. Louis I ordered the tapestry of the Apocalypse about 1375, Louis II and Yolande of Aragon built the chapel, King René the lodge and the gatehouse. In 1480 Anjou fell to the crown. In 1585 the towers were lowered by about ten metres for guns. The castle was a prison until 1856. The tapestry came back from the cathedral in 1954.','Die Herzöge von Anjou machten daraus einen Palast. Ludwig I. bestellte um 1375 den Wandteppich der Apokalypse, Ludwig II. und Yolande von Aragón bauten die Kapelle, König René das Logis und das Torhaus. 1480 fiel das Anjou an die Krone. 1585 wurden die Türme für Geschütze um etwa zehn Meter gekürzt. Bis 1856 war die Burg Gefängnis. Der Wandteppich kam 1954 aus der Kathedrale zurück.']],
  sources:[['Centre des monuments nationaux: Château d’Angers (French, PDF)','https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/1dbf1443c9d6d6c6f19585e2cdaadb47.pdf']]
})
