import {pave,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 91 m above the sea, the level of the first yard behind the gate. The second terrace lies at 10, the rock of the keep at 27.
const STONE='#d3c8ae',TRIM='#ddd3bc',OLD='#bdb39c',DARK='#a0967f',ROCK='#c3b896',SLATES='#5e646c',LEAD='#87929a',GRASS='#78885a',TIMBERS='#6d4c38'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-66,4],[-36,0],[-22,-12],[14,-18],[32,-20],[60,-34],[98,-38],[96,-26],[60,-4],[47,20],[46,48],[24,46],[2,66],[-14,72],[-40,58],[-58,62],[-68,40]]]
const YARD=[[[34,14],[50,-2],[60,-14],[80,-20],[84,-17],[60,-9],[36,18]]]
const G=turned(28.2,26.4,50)
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]

function more(k,ground,p,data){YARD.forEach(r=>pave(data,r));k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m)}
  keep(kit);shirt(kit);west(kit);lodge(kit);terraces(kit);bastion(kit);gate(kit);yard(kit)
})}

function tools(k,m){
  const {loose,block}=m
  /** Small square holes that the scaffolds of the builders left. */
  const holes=(f,ys,step=2.4,from=.8,skip=()=>false)=>loose('#4a4238',PLAIN,()=>ys.forEach((y,i)=>{for(let u=from+(i%2)*step*.4;u<f.long-.3;u+=step)if(!skip(u,y))block(f,u,u+.18,y,y+.2,.02)}))
  /** Stones in three steps under a walk that stands out: y their upper edge. */
  const corbels=(f,y,{every=.95,from=.2,to=f.long,w=.3,gone=()=>false}={})=>loose(STONE,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every)),e=(to-from)/n;for(let i=0;i<n;i++){const u=from+(i+.5)*e;if(gone(i))continue;for(let j=0;j<3;j++)block(f,u-w/2,u+w/2,y-1.2+j*.4,y-.8+j*.4,.2+j*.19,-.1,.08+j*.19)}})
  /** A cross of stone in a window, or only its bars. */
  const bars=(f,u,y,w,h,{post=true}={})=>loose(TRIM,PLAIN,()=>{block(f,u-w/2,u+w/2,y+h*.55,y+h*.55+.14,-.15,-.35);if(post)block(f,u-.07,u+.07,y,y+h,-.15,-.35)})
  const rimmed=(f,u,y,w,h,t=.2)=>loose(TRIM,PLAIN,()=>{block(f,u-w/2-t,u-w/2,y,y+h,.04);block(f,u+w/2,u+w/2+t,y,y+h,.04);block(f,u-w/2-t,u+w/2+t,y+h,y+h+.26,.05);block(f,u-w/2-t,u+w/2+t,y-.2,y,.1)})
  const flag=(x,z,y,h,ink='#c4473d')=>{loose('#8b8f92',IRON,()=>k.cone(x,z,.05,.03,y,y+h,6));loose(ink,CLOTH,()=>{const q=[[x,y+h-1.3,z],[x-1.5,y+h-1.5,z-.4],[x-1.5,y+h-.4,z-.4],[x,y+h-.1,z]];k.quad(...q);k.quad(...[...q].reverse())})}
  return {holes,corbels,bars,rimmed,flag}
}

/** The keep: its south, east and west sides stand to the top, the north side is gone. */
function keep({k,m,o,r,holes,corbels,bars,rimmed,flag}){
  const {loose,block}=m,Y=50.6
  k.using(story(['Keep','Bergfried'],['The keep of the 12th century is still 26 metres high. Three strong towers were added around 1200. From about 1400 Louis I of Bourbon-Vendôme turned it into a princely residence, with large windows, fireplaces and vaults. The brackets under the crown carried a walk from which stones could be dropped.','Der Bergfried des 12. Jahrhunderts ist noch 26 Meter hoch. Um 1200 kamen drei starke Türme hinzu. Ab etwa 1400 machte Ludwig I. von Bourbon-Vendôme daraus eine fürstliche Wohnung mit großen Fenstern, Kaminen und Gewölben. Die Kragsteine unter der Krone trugen einen Wehrgang, von dem man Steine werfen konnte.']),()=>{
    const SW=[-49.5,42.2,3.55],SE=[-38.9,38.8,2.1],NE=[-40.2,32.2,1.5],A=[-46.4,44.3],B=[-37.9,40.2],C=[-37.1,37.6],D=[-39.3,31],s=face(A,B),e=face(C,D),w=face([-52.7,27.6],[-53.1,42]),ie=face([-50.1,26.9],[-47.2,40.2]),win=[]
    const add=(f,u,y,wd,h,kind='rect',back)=>{win.push([...f.at(u),y,wd,h,kind,...back?[back,1.1]:[]]);if(kind==='rect')rimmed(f,u,y,wd,h)}
    // Windows read off the photographs from the south-east and east.
    add(e,3.4,46.2,1.05,2.2);bars(e,3.4,46.2,1.05,2.2,{post:false});add(e,3.5,39.9,1.15,2.5);bars(e,3.5,39.9,1.15,2.5);add(s,5.9,40.1,1.15,2.3,'rect','dark');bars(s,5.9,40.1,1.15,2.3);add(s,6.3,34.6,1.6,3,'pointed','dark');add(s,1.1,33.2,.8,1.9,'round','dark');add(w,5,38,1,2,'rect','dark');add(w,9,45,.8,1.7,'rect','dark')
    loose(TRIM,PLAIN,()=>{m.arch(s,6.3,34.6,36.3,.84,.2,.08,10);block(s,6.24,6.36,34.6,36.4,-.2,-.36);for(const d of [-.4,.4])m.arch(s,6.3+d,36.1,36.1,.32,.08,-.22,8,0,360);m.arch(s,6.3,36.75,36.75,.3,.08,-.22,8,0,360)})
    const top=(x,z)=>z<29.5?50.2-(29.5-z)*.9:z>39?Y+.5:Y
    r.wall([[-52.7,27.6],[-53.2,31],[-53.1,41],[-50,44.8],A,B,C,D,[-42,31.4],[-42,34],[-41.1,38.4],[-46.9,40.4],[-47.3,36],[-48.5,31.5],[-50.3,26.9]],top,{rag:.3,step:1.1,foot:24,seed:3,windows:win})
    // The great south-west tower and the slim corner towers.
    const [x,z,q]=SW;k.solid(round(x,z,q,36),24,Y-.1);k.cone(x,z,q+.7,q+.02,24,29.4,36);for(const [a,b,c] of [SE,NE])k.solid(round(a,b,c,22),25,Y-.1);k.cone(SE[0],SE[1],2.7,2.12,24,30,22)
    // Flat buttresses that frame the bays, eaten away at the foot.
    for(const [f,a,b,y] of [[s,3.2,4.1,Y-.4],[s,7.3,8,Y-1.4],[e,1.1,1.7,Y-1],[e,5.7,6.6,Y-1]]){r.wall([f.at(a,.6),f.at(b,.6),f.at(b,-.3),f.at(a,-.3)],y,{rag:.2,step:1,foot:f===s?33:31,seed:a});if(f===s)r.wall([f.at(a-.1,.5),f.at(b+.25,.5),f.at(b+.25,-.3),f.at(a-.1,-.3)],33.8,{rag:.8,step:.4,foot:26,seed:a+4})}
    // The walk on its brackets with what is left of the battlements.
    const crown=(f,y,o)=>corbels(f,y,o);for(let i=0;i<13;i++){const f=side(x,z,q,98+i*16.6,.98);corbels(f,Y,{every:1,from:.1,to:.9})}for(let i=0;i<7;i++){const f=side(SE[0],SE[1],SE[2],58+i*21,.76);corbels(f,Y+.6,{every:.8,from:0,to:.76,w:.26})}crown(s,Y,{from:.4,to:3});crown(s,Y+.6,{from:4.2,to:7});crown(e,Y+.8,{from:1.8,to:5.6});crown(w,Y,{from:2,to:11,gone:i=>i%5===3})
    loose(TRIM,PLAIN,()=>{for(const [a,b,c,y] of [[...SE,Y+.6],[...SW,Y]])k.cone(a,b,c+.1,c+.18,y-1.55,y-1.3,28)})
    const ring=(a,b,c,from,to,n)=>{const l=[];for(let i=0;i<=n;i++){const t=(from+(to-from)*i/n)*Math.PI/180;l.push([a+Math.sin(t)*c,b-Math.cos(t)*c])}return l},battle=(l,y,h,seed)=>{for(let i=0;i<l.length-1;i++)r.line(l[i],l[i+1],.5,y+h+(i%4===1?-.8:i%4===2?-.3:.1),{rag:.5,step:.7,foot:y-.02,seed:seed+i})}
    battle(ring(x,z,q+.4,95,330,11),Y,1.9,11);battle(ring(SE[0],SE[1],SE[2]+.4,60,190,6),Y+.6,2,31);battle([0,1,2,3].map(i=>s.at(3.2+i*1.3,.5)),Y+.6,2.1,40);battle([0,1,2,3].map(i=>s.at(.2+i*.95,.45)),Y,1.7,45);battle([0,1,2,3,4].map(i=>e.at(1.6+i*1.05,.5)),Y+.8,2.4,50);battle([0,1,2,3,4,5].map(i=>w.at(2+i*1.9,.4)),Y,1.6,60)
    // Inner breastwork, higher over the stair in the south.
    r.line([-48.6,40.6],[-40.4,37.8],.6,[[-48,40.6,53.4],[-44,39.6,54],[-40.4,37.8,52.6]],{rag:.3,step:1,foot:Y-.6,seed:71});r.line(NE,[-38.2,38],.5,52.4,{rag:.4,foot:Y-.5,seed:73});k.solid([[-52.8,33],[-47.6,33],[-46.8,40.6],[-52.6,41]],Y-1.6,Y+.15)
    // The south room keeps its vault; its open side shows a pointed arch.
    const room=[[-48.2,33.4],[-41.6,33],[-41,38.7],[-46.8,40.7]];k.solid(room,44.7,46,{top:[GRASS,CLOTH]});k.solid(room,24,30.6);{const f=face([-41.6,33],[-48.2,33.4]),L=f.long,h=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/3;h.push([-L/2+.35+(L-.7)*Math.cos(t),40.4+(L-.7)*Math.sin(t)*.74])}k.plate(f.frame(L/2,-.4),[[-L/2,40.4],[-L/2+.36,40.4],[-L/2+.36,40.5],...h.slice(0).map(([a,b])=>[-a,b]).filter(([a])=>a<-.05),[0,44.55],...h.slice().reverse().filter(([a])=>a>.05),[L/2-.36,40.4],[L/2,40.4],[L/2,46],[-L/2,46]],[],.8)}
    loose(TRIM,PLAIN,()=>{const c=[-44.4,44.5,36.8];for(const [a,b] of [[-47.7,34],[-41.9,33.6],[-41.3,38.2],[-46.7,40]]){k.beam([a,39.8,b],[(a*2+c[0])/3,42.9,(b*2+c[2])/3],.35);k.beam([(a*2+c[0])/3,42.9,(b*2+c[2])/3],[c[0],44.6,c[2]],.35);k.cone(a,b,.12,.4,39,39.9,8)}})
    // Inside of the west wall: two fireplaces, a cornice where the vault stood, holes of the beams.
    loose(TRIM,PLAIN,()=>{for(const [u,y,wd] of [[3.4,46.2,2.3],[4.4,36.4,2.8]]){block(ie,u-wd/2,u+wd/2,y+1.7,y+2.4,.5,-.1,.3);for(const d of [-1,1])block(ie,u+d*(wd/2-.2)-.2,u+d*(wd/2-.2)+.2,y,y+1.7,.32)}block(ie,0,6.4,44.6,44.9,.2);for(const u of [.6,5.8])m.arch(ie,3.2,40.4,40.4,2.9,.3,.2,12)});loose('#2f2a24',PLAIN,()=>{for(const [u,y,wd] of [[3.4,46.2,1.6],[4.4,36.4,2.1]])block(ie,u-wd/2,u+wd/2,y,y+1.7,.03)});holes(ie,[33.8,43.4,48.8],1.1,.5)
    // Holes and scars on the outer faces.
    const near=f=>(u,y)=>win.some(q=>Math.abs((q[0]-f.at(0)[0])*f.d[0]+(q[1]-f.at(0)[1])*f.d[1]-u)<1.1&&y>q[2]-.6&&y<q[2]+q[4]+.5&&Math.abs((q[0]-f.at(0)[0])*f.n[0]+(q[1]-f.at(0)[1])*f.n[1])<.4);holes(s,[31.4,33.4,36,38.6,41.8,44,46.4,48],1.15,4.6,near(s));holes(e,[34,38.2,43.8,45],1.7,2,near(e));holes(w,[32,35,41,44,47],2.3,.8,near(w))
    flag(-40.3,37.8,52,6)
  })
  k.using({...story(['North-west tower of the keep','Nordwestturm des Bergfrieds'],['Only this tall stump is left of the tower at the north-west corner.','Von dem Turm an der Nordwestecke blieb nur dieser hohe Stumpf.']),ink:OLD},()=>{
    r.wall([[-56.4,23],[-54.6,22.3],[-53.1,23],[-52.5,24.8],[-53.4,26.6],[-55.4,27.4],[-56.6,25.4]],[[-54,23,46.6],[-53,25,45.6],[-55.4,27,41],[-56.4,24.6,43]],{rag:.7,step:.8,foot:25,seed:81});r.wall([[-56,27],[-53.4,26.4],[-52.4,28.4],[-55,29.6]],[[-55,28,34],[-52.6,28,41]],{rag:.9,step:.7,foot:25,seed:82})
    r.line([-52.6,24],[-44.4,24.3],1.6,[[-52,24,34],[-48,24,33.4],[-44.6,24.3,31.4]],{rag:.7,foot:25,seed:83});r.wall([[-44.4,23.6],[-40.6,22.6],[-39.4,30.8],[-42.2,31],[-44,30]],[[-44,24,31],[-41,24,32],[-41.6,30.4,34.6],[-43.6,29.6,32.4]],{rag:.7,foot:24,seed:84})
  })
}

/** The outer shell in the east, high over the second terrace. */
function shirt({k,m,r,holes,rimmed}){
  const {loose,block}=m
  k.using(story(['Shirt wall','Mantelmauer'],['A wall close around the keep, begun about 1200 and changed until the 15th century, enclosed the top of the rock. This eastern part with its buttresses rises straight from the slope.','Eine Mauer dicht um den Bergfried, um 1200 begonnen und bis ins 15. Jahrhundert verändert, umschloss den Gipfel des Felsens. Dieser östliche Teil mit seinen Strebepfeilern wächst direkt aus dem Hang.']),()=>{
    const e=face([-29.4,39.6],[-28.5,30]),se=face([-37.6,45],[-32.2,43.2]),t=(x,z)=>z>43?30-(-x-34)*.5:z>41?33.2:x<-32.6?32.6:34.4
    r.wall([[-34,28.8],[-28.7,29.6],[-28.3,35.2],[-28.7,38.8],[-30.4,41.6],[-33.6,43.6],[-37.8,45],[-38,43.6],[-34,41.8],[-32,40],[-30.6,37.6],[-30.4,35],[-30.8,31.6],[-34,31]],t,{rag:.45,step:1,foot:13,seed:5,windows:[[-28.4,32.2,28.3,.9,1.1,'rect','dark',.8],[-32.6,43.2,27,.7,1.6,'rect','dark',.7],[-34.6,44,31.2,.6,1.2,'rect','dark',.6]]});rimmed(e,7.3,28.3,.9,1.1)
    // The round belly with its sloping cap, and the buttress with steps of stone.
    const [x,z]=[-31,38.7];k.solid(round(x,z,2.9,28),12,29.4);k.cone(x,z,2.92,1.7,29.4,32,28);k.cone(x,z,3.7,2.92,12,24.6,28);loose('#b9a888',PLAIN,()=>k.cone(x,z,2.95,2.95,24.5,25.8,28));loose(DARK,PLAIN,()=>{for(let i=0;i<5;i++)k.cone(x,z,3-i*.26,2.94-i*.26,29.4+i*.52,29.52+i*.52,28)})
    const b=face([-27.9,38],[-27.6,35.8]);k.solid([b.at(0,.9),b.at(b.long,.9),b.at(b.long,-1),b.at(0,-1)],12,29.4,{out:.5});loose(DARK,PLAIN,()=>{for(let i=0;i<6;i++)block(b,0,b.long,29.4+i*.5,29.9+i*.5,.9-i*.15,-.5)})
    r.wall([[-27.4,37.8],[-27.2,35.6],[-24.8,35.4],[-24.9,37.9]],[[-27,36,23.6],[-25,37,20.6]],{rag:.8,step:.7,foot:11,seed:6});loose('#4a5b36',LEAVES,()=>{k.cone(-26.8,33.4,.9,1.4,15,18.4,9);k.cone(-26.8,33.4,1.4,.4,18.4,22,9)})
    r.line([-24.8,36.2],[-21,33],1.2,[[-24.6,36,19.8],[-21.2,33,19.6]],{rag:.9,foot:12,seed:7});holes(e,[18.6,20.8,23,25.2,31],1.5,.6);holes(se,[20,22.6,25,29.6],1.6,.5);loose('#554b3e',PLAIN,()=>{let u=4.2,y=34;for(let i=0;i<9;i++){block(e,u,u+.09,y-1,y,.015);u+=(i%2?.12:-.16);y-=.95}})
  })
}

/** Remains of the round tower in the west. */
function west({k,r}){
  k.using({...story(['Western tower','Westturm'],['A great half-round tower was added on the most exposed side of the keep in the early 13th century. Its base is still there.','Auf der am meisten gefährdeten Seite des Bergfrieds entstand im frühen 13. Jahrhundert ein großer Halbrundturm. Sein Sockel steht noch.']),ink:OLD},()=>{
    const l=[];for(let i=0;i<=8;i++){const t=(200+i*17)*Math.PI/180;l.push([-54+Math.sin(t)*7.4,36-Math.cos(t)*7])}for(let i=0;i<8;i++)r.line(l[i],l[i+1],2.4,(x,z)=>z>41?33.6:x<-60?34.6:36.4,{rag:.5,foot:24,step:1,seed:90+i});k.using({ink:DARK,kind:RUBBLE},()=>k.solid([[-60,33],[-56,30],[-53,30],[-53,42],[-57,41.6],[-60,38]],24,32.6,{top:[GRASS,CLOTH]}))
  })
  // Loose walls on the northern edge of the rock.
  k.using({...story(['Walls towards the river','Mauern zum Fluss'],['Broken walls line the edge of the rock above the wooded slope to the Loir.','Zerbrochene Mauern säumen die Felskante über dem bewaldeten Hang zum Loir.']),ink:OLD},()=>{
    r.wall([[-33.6,6.4],[-31.2,6.2],[-29.6,10.8],[-29.8,16.8],[-32.6,17.4],[-33.6,16.4],[-31.4,15.4],[-31.4,11.6],[-32.6,10]],[[-32,7,26.4],[-31,11,30.4],[-30.4,14,30],[-32,17,29.6]],{rag:.8,step:.9,foot:15,seed:101,windows:[[-29.7,13.6,24.6,.8,1.3,'rect','dark',.7]]});r.line([-29.6,16],[-26.4,19.4],1.3,[[-29.6,16,23],[-26.4,19.4,19]],{rag:.8,foot:14,seed:102});r.line([-31,6.4],[-27.8,6],1.2,[[-31,6.4,20],[-28,6,18]],{rag:.8,foot:11,seed:103})
  })
}

/** The house on the second terrace. */
function lodge({k,m,r,holes,rimmed}){
  const {loose,block}=m
  k.using(story(['House of the counts','Wohnbau der Grafen'],['On the second terrace stood a house for ceremonies of the late 15th century, with a chapel and a wide winding stair. A tall piece of wall and a stump beside it are left.','Auf der zweiten Terrasse stand ein repräsentativer Wohnbau des späten 15. Jahrhunderts mit Kapelle und breiter Wendeltreppe. Ein hohes Mauerstück und ein Stumpf daneben sind übrig.']),()=>{
    r.line([-11.4,8.9],[-2.4,8.6],1.7,[[-11,9,19.8],[-8.6,8.8,21],[-6.6,8.8,21.4],[-5.6,8.7,25],[-4.9,8.7,23.4],[-3.8,8.6,18.6],[-2.6,8.6,17.4]],{rag:.5,step:.7,foot:8,seed:111,windows:[[-9.4,8,13.4,1.1,2,'rect','dark',.9],[-4,7.8,12.2,.9,1.6,'rect','dark',.9]]});r.line([-3.2,8.8],[-3.3,12.6],1.4,[[-3.2,9,17.6],[-3.3,12.4,16]],{rag:.7,step:.7,foot:8,seed:113});r.line([-10.8,9.2],[-10.8,11.6],1.4,[[-10.8,9,19.6],[-10.8,11.6,15.6]],{rag:.7,step:.7,foot:8,seed:114});r.wall([[-7.6,11],[-5.6,12.4],[-8.6,15],[-10,17.4],[-11,16.6],[-9,13.6]],[[-7,12,17.4],[-8.6,14.6,16.4],[-10.2,17,17.6]],{rag:.8,step:.8,foot:9,seed:112})
    const n=face([-2.2,7.6],[-11.6,7.9]);holes(n,[12,14.8,17.6,20],2.1,.6)
  })
  k.using({...story(['Rooms of the house','Räume des Hauses'],['Low walls show the rooms and the cellar cut into the rock.','Niedrige Mauern zeigen die Räume und den in den Fels gehauenen Keller.']),ink:OLD},()=>{
    const wl=(a,b,y,t=1,s=0)=>r.line(a,b,t,y,{rag:.3,foot:6,step:1,seed:120+s});wl([-20,-.6],[2.6,-1.8],[[-20,0,12.2],[-10,-1,11.4],[2,-1.8,10.6]],1.3,1);wl([.4,-.6],[.8,7],11.3,.9,2);wl([-12.2,.4],[-12,7],12,1,3);wl([-19.4,1],[-19,7.2],12.4,.9,4);wl([-19,7.4],[-12.4,6.6],11.6,.8,5);wl([-9.8,17.6],[-6.8,20.2],14,.9,6);wl([-6.8,20.2],[-2.2,16.8],13.4,.9,7);wl([-2.2,16.8],[-3,12.6],13.4,.9,8);wl([-17.6,20],[-10.4,17.8],[[-17,20,18.2],[-11,18,18]],1.1,9);wl([-17.6,20.4],[-15.4,25.2],18.6,1,10);wl([-10.8,20],[-10.8,24.8],14.8,.9,11)
  })
}

/** The rock and walls that hold the second terrace. */
function terraces({k,m,r,holes}){
  const {loose,block}=m
  k.using({...story(['Second terrace','Zweite Terrasse'],['The castle stands on three platforms of rock: the yard with its service buildings, the house of the counts, the keep. Walls strengthen the edge of the rock, cellars were cut into it.','Die Burg steht auf drei Felsstufen: dem Hof mit den Wirtschaftsbauten, dem Wohnbau der Grafen und dem Bergfried. Mauern verstärken die Felskante, in den Fels wurden Keller gehauen.']),ink:OLD},()=>{
    r.wall([[10.6,13.8],[12.2,15.6],[9.6,18.4],[3.6,25],[1.6,24],[5.4,19.4],[8.2,15.8]],[[10.6,14.6,13.4],[9.6,16,16],[8,18.4,12.6],[5,21.6,11.4],[2.6,24.6,9.4]],{rag:.7,step:.9,foot:-1,seed:131,windows:[[8.4,19.6,2,1.4,2,'round','dark',1],[5,23.4,1.8,1.2,1.8,'round','dark',1]]})
    k.using({ink:ROCK,kind:RUBBLE},()=>r.wall([[11.2,14],[9,14.6],[8,12],[12,5.4],[18,1],[24.6,-1.6],[26.4,-.6],[20.4,2.4],[15.6,6],[12.6,9.6]],[[10,13,11],[12.4,8,9.6],[17,3,8.8],[25,-1,7.2]],{rag:.8,step:1.2,foot:-1,seed:132,windows:[[12.2,10,1.2,1.4,1.9,'round','dark',1],[17.4,4.4,1.4,1.3,1.6,'round','dark',1]]}))
    r.line([3.2,25],[12.2,35],.9,[[3.4,25.4,6.4],[8,30.4,5.2],[12,34.8,4.2]],{rag:.4,foot:0,seed:133});r.line([12.4,16.4],[18.2,9.4],1.1,[[12.6,16,4.4],[18,9.6,4.8]],{rag:.7,foot:-1,seed:134});r.line([12.6,17.6],[15.6,20.6],1,3.4,{rag:.7,foot:-1,seed:135})
    const w=(a,b,t,s,f=0)=>r.line(a,b,1.2,t,{rag:.35,foot:f,step:1.2,seed:140+s});w([-22,-2.4],[-9.4,-4.2],[[-22,-2.4,12],[-10,-4,10.6]],1,4);w([-9.6,-4.2],[4,-6],[[-9,-4,9.8],[4,-6,9]],2,1);w([4,-6],[16.6,-9.4],[[4,-6,9],[16,-9,9.4]],3,1)
  })
}

/** The round bastion at the north-east end of the second terrace. */
function bastion({k,m,r}){
  k.using({...story(['North-east bastion','Nordostbastion'],['The terrace ends in a rounded bastion. Two pieces of its walls still stand high above the first yard.','Die Terrasse endet in einer gerundeten Bastion. Zwei Stücke ihrer Mauern ragen noch hoch über den ersten Hof.']),ink:STONE},()=>{
    r.wall([[17,-9.6],[16.8,-12.8],[24,-14],[30.6,-15.6],[32.8,-13],[33.8,-9],[33.2,-4.4],[30,-3.2],[25.4,-1.8],[24.4,-4],[24,-9]],8.2,{rag:.25,step:1.3,foot:-1,seed:151})
    r.wall([[31.2,-11.6],[33.4,-11.4],[33.8,-8],[33,-4],[30.4,-3],[26.2,-3.4],[26.2,-5],[29.8,-5.4],[31.4,-7.4]],[[32.6,-11,10],[32.6,-8.4,14.2],[32,-5,14.8],[29.4,-4,14.2],[26.4,-4.2,10]],{rag:.6,step:.9,foot:7,seed:152});r.wall([[17.2,-13],[20,-13.4],[20,-12],[18.8,-11.6],[18.9,-9],[17.3,-9]],[[17.6,-12.4,11.6],[19.8,-12.8,9.6],[18,-9.4,10]],{rag:.7,step:.7,foot:5,seed:153});r.wall([[21.2,-13.6],[23,-13.8],[23.2,-10.6],[21.6,-10.4]],[[22,-13,14.4],[22.4,-11,13.4]],{rag:.7,step:.6,foot:6,seed:154});r.line([23,-10.6],[24.8,-10.8],1.2,10.4,{rag:.6,foot:6,seed:155})
  })
}

/** The gatehouse with two round towers and its wooden bridge. */
function gate({k,m,o,r,holes,corbels,flag}){
  const {loose,block}=m,c=4.6,q=3.1,V=.7,BACK=-4.6,Y=10.4
  k.using(story(['Gatehouse','Torbau'],['The main entrance of the 14th century lies between two round towers. Openings for cannon were added about 1400. Two long slots above the gate took the beams of the drawbridge; today a wooden bridge crosses the ditch.','Der Haupteingang des 14. Jahrhunderts liegt zwischen zwei Rundtürmen. Um 1400 kamen Schießscharten für Kanonen hinzu. Zwei lange Schlitze über dem Tor nahmen die Balken der Zugbrücke auf; heute führt eine Holzbrücke über den Graben.']),()=>{
    for(const s of [-1,1]){
      const arc=(r0,n)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*i/n;return [s*c+Math.cos(a)*r0,V+Math.sin(a)*r0]}),out=G.ring([...arc(q,18),[s*c-q,BACK],[s*c+q,BACK]]),inn=G.ring([...arc(q-1.3,12),[s*c-q+1.3,BACK+1.1],[s*c+q-1.3,BACK+1.1]]),slit=side(...G.P(s*c,V),q,G.bear(180-s*8),.5)
      r.wall(out,(x,z)=>{const v=(x-28.2)*.643+(z-26.4)*.766;return v<-2.4?6.8:v<-.6?9:Y},{rag:.2,step:.9,foot:-9,inner:[inn],seed:s+5,windows:s>0?[[...slit.at(.25),.8,.42,1.3,'rect','dark',.7]]:[[...slit.at(.25),.9,.7,.6,'rect','dark',.7]]});k.solid(inn,2,5.8,{top:[GRASS,CLOTH]})
      if(s>0)loose('#2f2a24',PLAIN,()=>{const f=side(...G.P(c,V),q+.02,G.bear(172),.9);block(f,.1,.8,.7,1.05,.02);block(f,.3,.6,1,2.2,.02)})
      // The lower part spreads towards the ditch.
      const low=G.ring([...arc(q+.02,18),[s*c-q,-1],[s*c+q,-1]]);k.using({ink:DARK},()=>k.solid(low,-13,-.9,{out:.75}))
      const n=12;for(let i=0;i<n;i++){const b=G.bear(180+(s>0?-1:1)*(-50+i*14)),f=side(...G.P(s*c,V),q,b,.8);corbels(f,Y,{every:.8,from:0,to:.8,w:.34});if(i<n&&(i*7+s)%5!==1){const [a,d]=[f.at(-.02,.35),f.at(.82,.35)];r.line(a,d,.6,Y+.75,{rag:.45,step:.5,foot:Y-.02,seed:i+s*20})}}
      k.solid(G.ring(arc(q+.35,18).concat([[s*c-q-.2,V-2],[s*c+q+.2,V-2]])),Y-.15,Y+.15,{holes:[G.ring([...arc(q-1.2,12),[s*c-q+1.2,V-1.9],[s*c+q-1.2,V-1.9]])]})
      flag(...G.P(s*c,V-1.4),Y-1,s>0?6.4:7.4)
    }
    const f=G.F(-1.7,2.1,1.7,2.1),u=f.long/2,front=G.box(-1.7,.7,1.7,2.1);k.solid(front,-9,Y,{openings:[[f.at(u),0,'pointed',2.5,3.9,.7,'door'],[f.at(u-1.48),4.4,'rect',.26,4.4,.8,'dark'],[f.at(u+1.48),4.4,'rect',.26,4.4,.8,'dark']]});k.solid(G.box(-1.7,-4.4,1.7,.7),4.6,6);for(const s of [-1,1])k.solid(s<0?G.box(-1.7,-4.4,-1.4,.7):G.box(1.4,-4.4,1.7,.7),-3,4.7);k.solid(G.box(-1.7,-4.4,1.7,.7),-3,-.05,{top:['#b3a684',CLOTH]})
    corbels(f,Y,{every:.85,from:.1,to:f.long-.1});r.line(G.P(-1.7,2.4),G.P(1.7,2.4),.6,Y+.6,{rag:.4,step:.6,foot:Y-.02,seed:9})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++)for(const s of [-1,1]){const g=t=>[u+s*(1.25+.02)-s*2.5+s*2.52*Math.cos(t),1.8+2.52*Math.sin(t)*.83],[a,b]=[g(i/8*1.047),g((i+1)/8*1.047)];k.beam(o.spot(f,a[0],.02,a[1]),o.spot(f,b[0],.02,b[1]),.24,.18)}block(f,.3,f.long-.3,4.35,4.55,.08);m.arch(f,u,8,8,.42,.14,.14,8);block(f,u-.3,u+.3,6.3,6.5,.25);block(f,u-.13,u+.13,6.5,7.6,.12)})
    loose('#8f8570',PLAIN,()=>block(f,u-.35,u+.35,6.6,8.1,.02))
    // Torn ends of the walls towards the yard.
    r.wall(G.ring([[7.2,-4.4],[8.6,-4],[8.8,-1.4],[7.4,-1]]),[[...G.P(8,-2),6.8],[...G.P(8,-4),3]],{rag:1,step:.6,foot:-6,seed:161});r.wall(G.ring([[-7.4,-4.6],[-9,-4],[-8.8,-2],[-7.5,-1.4]]),4.4,{rag:1,step:.6,foot:-4,seed:162})
  })
  k.using(story(['Wooden bridge','Holzbrücke'],['The bridge crosses the deep ditch on the south side, beside the road.','Die Brücke überquert den tiefen Graben an der Südseite neben der Straße.']),()=>{
    const a=3.2,b=27,y=-.12;k.using({ink:'#a58f72',kind:WOOD},()=>k.solid(G.box(-1.35,2,1.35,b),y-.2,y));loose(TIMBERS,WOOD,()=>{for(const s of [-1,1]){const f=G.F(s*1.35,s<0?a:b,s*1.35,s<0?b:a),L=f.long,n=13,e=L/n;block(f,0,L,-1,-.35,.14,-.16);block(f,0,L,.92,1.06,.12,-.12);block(f,0,L,.08,.2,.05,-.05);for(let i=0;i<=n;i++){block(f,Math.min(L-.14,i*e),Math.min(L,i*e+.14),-.8,1.16,.1,-.1);if(i<n){k.beam(o.spot(f,i*e,0,.15),o.spot(f,(i+1)*e,0,.95),.09);k.beam(o.spot(f,i*e,0,.95),o.spot(f,(i+1)*e,0,.15),.09)}}}
      for(const v of [7.6,14.6,21]){const p=(u,v,y)=>{const [x,z]=G.P(u,v);return [x,y,z]};for(const u of [-1.2,1.2]){k.beam(p(u,v,-13),p(u,v,-1),.34);k.beam(p(u,v,-3.4),p(u,v+2.2,-1),.22);k.beam(p(u,v,-3.4),p(u,v-2.2,-1),.22)}k.beam(p(-1.6,v,-1.1),p(1.6,v,-1.1),.34);k.beam(p(-1.2,v,-7),p(1.2,v,-2),.2);k.beam(p(1.2,v,-7),p(-1.2,v,-2),.2)}})
    k.using({ink:DARK,kind:RUBBLE},()=>k.solid(G.box(-2.4,25.6,2.4,28),-9,-.35))
  })
}

function yard({k,m,r,p,ground}){
  const {loose,block}=m
  k.using({...story(['Outer walls','Äußere Mauern'],['Walls with towers ran along the edge of the first yard, above ditch and road. They are kept at the height of the yard.','Mauern mit Türmen zogen sich am Rand des ersten Hofs über Graben und Straße hin. Sie sind bis zur Höhe des Hofs erhalten.']),ink:DARK,kind:RUBBLE},()=>{
    const w=(a,b,t,s,foot)=>r.line(a,b,1.1,t,{rag:.22,step:1.4,seed:170+s,sink:2.6,...foot===undefined?{}:{foot}});w([33.6,18.4],[46,5],[[33,18,1.3],[46,5,.7]],1,-6);w([46,5],[57,-7.4],[[46,5,.7],[57,-7.4,.3]],2,-7);w([57,-7.4],[59.4,-10],.6,3,-7);w([59.4,-10],[76,-15.4],[[59,-10,0],[76,-15,-2.2]],4);w([76,-15.4],[90,-24],[[76,-15,-2.2],[90,-24,-5]],5);w([20.6,42.4],[10.4,51.6],[[20.6,42,2],[10.4,51.6,3]],6,-9);w([10.4,51.6],[.6,61.6],[[10.4,51.6,3],[.6,61.6,4.4]],7,-8);w([.6,61.6],[-8.6,69],[[.6,61.6,4.4],[-8.6,69,5]],8,-6);w([21.4,33],[20.6,42.4],2.2,9,-7);w([25,34.8],[21.4,39],[[25,35,1.4],[21.4,39,1.8]],10,-9)
  })
  // Wooden fence along the path to the keep.
  loose('#8d7b62',WOOD,()=>{const l=[[-36.6,20],[-34,27.4],[-26,27],[-19,27],[-16,30]];for(let i=0;i<l.length-1;i++){const f=face(l[i],l[i+1]);for(let u=0;u<f.long;u+=.34){const [x,z]=f.at(u),y=ground(x,z);k.beam([x,y-.1,z],[x,y+1.05,z],.07)}}})
  // Scrub on the slopes; the sides of the rock are kept open.
  for(const [x,z,h] of [[-22,21,3.6],[37,12,2.4],[42,8,2.2],[48,4,2.6],[54,1,2.8],[44,12,3],[38,20,2.6],[52,8,3.4],[60,2,3.6],[36,42,3],[30,44,3.4],[18,50,4],[10,58,4],[2,66,4.4],[-6,72,5],[26,42,2.8],[62,-6,3],[70,-10,3.2],[40,34,3],[-4,50,1.6],[-14,58,1.8],[4,42,1.5],[-20,44,1.4],[-28,52,1.8]])p.tree(x,z,{kind:'round',h,ink:['#54713a','#5f7a42','#68824a'][Math.round(h*10)%3]})
}

export const castle=surveyed({
  id:'lavardin',name:['Castle of Lavardin','Burg Lavardin'],place:['Lavardin, France','Lavardin, Frankreich'],spot:[.8837,47.741],zero:91,survey:200,office:'fr',park:110,reach:150,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),land:(x,z,y)=>y,
  woods:[300,.05],look:{loose:true,wall:['#ddd4c0',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:8,story:3.2},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the places and heights of the keep, the gatehouse and the broken walls. Windows, brackets, buttresses and broken edges are drawn by hand after photographs from the south and east. Estimated are the west and north sides of the keep, the inside of the ruins and the low walls of the rooms. The rock is smoother than in reality.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe des Bergfrieds, des Torbaus und der zerbrochenen Mauern. Fenster, Kragsteine, Strebepfeiler und Bruchkanten sind von Hand nach Fotografien aus Süden und Osten gezeichnet. Geschätzt sind die West- und Nordseite des Bergfrieds, das Innere der Ruinen und die niedrigen Mauern der Räume. Der Fels ist glatter als in Wirklichkeit.'],
  stages:[[2026,['Today','Heute'],['The ruin on its three steps of rock.','Die Ruine auf ihren drei Felsstufen.']]],
  mini:{view:[[-12,16,18],118,20,150],foot:-10},home:[[-8,17,20],122,13,128],
  sights:[[['Keep from the south-east','Bergfried von Südosten'],[-40,36,36],140,-2,62],[['Gatehouse and bridge','Torbau und Brücke'],[28,3,27],128,6,44],[['Shirt wall and keep','Mantelmauer und Bergfried'],[-34,32,34],84,4,60],[['Remains of the lodge','Reste des Wohnbaus'],[-6,12,8],60,14,52],[['Bastion in the north-east','Bastion im Nordosten'],[26,5,-8],80,10,48],[['Open side of the keep','Offene Seite des Bergfrieds'],[-44,38,34],20,12,50],[['From above','Von oben'],[-10,8,18],140,52,150]],
  story:[['A castle was probably founded here around 1030 for Geoffrey Martel, count of Anjou. A house of stone followed around 1070. In the second half of the 12th century the lords of Lavardin rebuilt the keep. Richard the Lionheart attacked the castle in 1188 and failed. From about 1380 the counts of Vendôme of the house of Bourbon had it renewed.','Wahrscheinlich wurde hier um 1030 für Gottfried Martel, Graf von Anjou, eine Burg gegründet. Um 1070 folgte ein Wohnbau aus Stein. In der zweiten Hälfte des 12. Jahrhunderts bauten die Herren von Lavardin den Bergfried um. Richard Löwenherz griff die Burg 1188 vergeblich an. Ab etwa 1380 ließen die Grafen von Vendôme aus dem Haus Bourbon sie erneuern.'],
    ['In March 1448 King Charles VII and Agnès Sorel stayed here, and a truce was agreed. During the Wars of Religion the League held the castle; it surrendered to the prince of Conti on 23 November 1590. On the orders of Henry IV it was dismantled in 1591, and people of the place took its stones. Today it belongs to the village and is a protected monument.','Im März 1448 weilten König Karl VII. und Agnès Sorel hier, und ein Waffenstillstand wurde vereinbart. In den Religionskriegen hielt die Liga die Burg; am 23. November 1590 ergab sie sich dem Prinzen von Conti. Auf Befehl Heinrichs IV. wurde sie 1591 geschleift, und die Leute des Ortes holten sich die Steine. Heute gehört sie der Gemeinde und steht unter Denkmalschutz.']],
  sources:[['Ministry of Culture, Mérimée: Vestiges du château, Lavardin (French)','https://pop.culture.gouv.fr/notice/merimee/PA00098461'],['Ancient History Sites: Château de Lavardin','https://www.ancient-history-sites.com/sites/chateau-de-lavardin']]
})
