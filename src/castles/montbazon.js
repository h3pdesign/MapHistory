import {pave,surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {ruins} from './ruin.js'
import {CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 79 m above the sea, the foot of the keep on its north side. The yard behind the keep lies at 6, the town 20 m below.
const STONE='#c6beac',TRIM='#ddd5c0',OLD='#b6ad98',WARM='#c8beaa',SLATES='#59606a',THATCH='#8d8374',BOARDS='#6b5642',GREEN='#90aa9b',DARK='#3b352c'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-58,-46],[-52,-53],[-46,-55],[-42,-66],[-12,-76],[3,-76],[14,-32],[21,-12],[23,10],[17,26],[-10,30],[-24,28],[-28,4],[-42,-22]]]
const YARD=[[[-44,-62],[-30,-76],[2,-86],[9,-60],[11,-24],[4,-16],[-18,-12],[-34,-20],[-46,-34],[-44,-46]],[[-25,-14],[-18,-13],[-23,-4],[-22,6],[-25,5],[-27,-6]]]
const W=[-.976,.216],S=[.216,.976],P=(a,b)=>[6.35+a*W[0]+b*S[0],-9.3+a*W[1]+b*S[1]],L=20.5,D=15.5
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){YARD.forEach(r=>pave(data,r));k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#87929a'}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m)}
  keep(kit);statue(kit);front(kit);shirt(kit);lilian(kit);walls(kit);camp(kit)
})}

function tools(k,m){
  const {loose,block}=m
  /** Small square holes that the scaffolds of the builders left, in rows. */
  const holes=(f,ys,step=2.2,skip=()=>false)=>loose(DARK,PLAIN,()=>ys.forEach((y,i)=>{for(let u=.9+(i%3)*step*.3;u<f.long-.3;u+=step)if(!skip(u,y))block(f,u,u+.19,y,y+.21,.02)}))
  /** Pale stones on both sides of an opening. */
  const jambs=(f,u,y,w,h,t=.35)=>loose(TRIM,PLAIN,()=>{const n=Math.round(h/.42);for(let i=0;i<n;i++)for(const s of [-1,1]){const l=i%2?t:t*.55;block(f,s<0?u-w/2-l:u+w/2,s<0?u-w/2:u+w/2+l,y+i*h/n,y+(i+1)*h/n-.03,.05)}})
  const flag=(x,z,y,h,ink='#3c4a94')=>{loose('#c9cac6',IRON,()=>k.cone(x,z,.05,.03,y,y+h,6));loose(ink,CLOTH,()=>{const q=[[x,y+h-1.5,z],[x-1.6,y+h-1.8,z-.4],[x-1.6,y+h-.5,z-.4],[x,y+h-.1,z]];k.quad(...q);k.quad(...[...q].reverse())})}
  return {holes,jambs,flag}
}

/** The keep of the counts of Anjou: four high walls round an open space. */
function keep({k,m,r,holes,jambs}){
  const {loose,block}=m
  k.using(story(['Keep','Bergfried'],['This keep is among the oldest great stone towers of Europe. Its first form is credited to Fulk Nerra, count of Anjou, at the beginning of the 11th century; it was raised and altered until about 1110. The walls are up to three metres thick and still 26 metres high. Floors and roof are gone. Lightning split the walls in 1797.','Dieser Bergfried gehört zu den ältesten großen Steintürmen Europas. Seine erste Gestalt wird Fulko Nerra, Graf von Anjou, zu Beginn des 11. Jahrhunderts zugeschrieben; bis etwa 1110 wurde er erhöht und umgebaut. Die Mauern sind bis zu drei Meter dick und noch 26 Meter hoch. Böden und Dach fehlen. 1797 spaltete ein Blitz die Mauern.']),()=>{
    const n=face(P(0,0),P(L,0)),w=face(P(L,0),P(L,D)),s=face(P(L,D),P(0,D)),e=face(P(0,D),P(0,0)),win=[],add=(f,u,y,wd,h,kind='round',back)=>win.push([...f.at(u),y,wd,h,kind,...back?[back,1.2]:[]])
    // The north side: a door high above the ground, two double windows above it.
    add(n,6.9,8.9,1.35,3);for(const u of [5.45,6.75])add(n,u,18.1,.78,2.2);for(const u of [13.75,14.95])add(n,u,18.5,.8,2.1)
    // West side towards the lost forebuilding, east side between the round buttresses.
    add(w,11,6.05,1.7,2.9);add(w,11.8,10.2,1,2.4);add(w,8.7,10.2,.8,1.4,'rect','dark');add(w,9.6,15.4,.8,2.2);add(e,5.2,9.6,1.1,2.6);add(e,10.4,17.6,1.1,2.6);add(s,6,17.8,.8,1.8,'round','dark');add(s,14.6,10.4,.8,1.8,'round','dark')
    const inner=[P(2.9,2.9),P(L-2.6,2.9),P(L-2.6,D-2.9),P(2.9,D-2.9)],a=(x,z)=>(x-6.35)*W[0]+(z+9.3)*W[1],b=(x,z)=>(x-6.35)*S[0]+(z+9.3)*S[1]
    r.wall([P(0,0),P(L,0),P(L,D),P(0,D)],(x,z)=>25.7+(a(x,z)>16?.7:0)-(a(x,z)>8&&a(x,z)<12&&b(x,z)>12?.4:0),{rag:.35,step:.9,foot:-1,seed:3,inner:[inner],windows:win})
    k.solid(inner,-1,5.95,{top:['#c9bfa8',CLOTH]})
    // Steps inside up to the northern door.
    loose(OLD,PLAIN,()=>{for(let i=0;i<9;i++){const q=1.2+i*.22;k.solid([P(6.9-q-.3,2.8),P(6.9+q+.3,2.8),P(6.9+q+.3,3.1+i*.34),P(6.9-q-.3,3.1+i*.34)],5.9,8.9-i*.32)}})
    // Buttresses: flat ones of squared stone in the north, round ones at the eastern corner.
    const flat=(f,u,wd,tops)=>tops.forEach(([y,out,h],i)=>k.solid([f.at(u-wd/2-i*.06,out),f.at(u+wd/2+i*.06,out),f.at(u+wd/2+i*.06,-.2),f.at(u-wd/2-i*.06,-.2)],h??-1,y))
    k.using({ink:'#c9bfa8'},()=>{flat(n,18.15,1.25,[[20.6,.5,16],[16,.75],[6.4,.95]]);flat(n,10.1,1.05,[[20.2,.45,15.6],[15.6,.65],[5,.8]]);flat(w,.55,1.1,[[17,.18]])})
    const drum=(f,u,y,q)=>{const [x,z]=f.at(u,.15);k.cone(x,z,q*1.12,q*1.02,-1,7,22);k.cone(x,z,q*1.0,q*.94,7,y-3.4,22);k.cone(x,z,q*.9,q*.86,y-3.4,y,22);k.cone(x,z,q*.86,.1,y,y+.55,22);loose(OLD,PLAIN,()=>{for(const h of [7,y-3.4])k.cone(x,z,q*1.02,q*1.02,h-.12,h+.05,22)})}
    drum(n,2.1,19.2,1.25);drum(e,D-1.4,18.4,1.4);drum(e,D/2+.4,17.6,1.3);drum(e,1.4,16.6,1.35)
    // Pale frames of the windows, the great one under a round arch with a column.
    loose(TRIM,PLAIN,()=>{m.arch(n,14.35,20.35,20.35,1.32,.34,.09,16);block(n,13,15.7,20.35,21.05,.03);block(n,14.23,14.47,18.5,20.2,-.1,-.32);block(n,14.15,14.55,20.1,20.45,.05,-.4);block(n,12.9,15.8,18.3,18.5,.08);block(n,4.7,7.5,17.95,18.1,.07);for(const u of [5.45,6.75])m.arch(n,u,19.9,19.9,.4,.22,.07,8);m.arch(n,6.9,11.2,11.2,.72,.4,.08,12);m.arch(w,11,8.1,8.1,.88,.4,.08,12);m.arch(w,9.6,17.2,17.2,.42,.22,.06,8)});jambs(n,14.35,18.5,2.6,1.9);jambs(n,6.1,18.1,2.1,1.9);jambs(n,6.9,8.9,1.35,2.3,.3)
    // Squared stones at the corners.
    loose('#cfc6b1',PLAIN,()=>{for(let i=0;i<54;i++){const y=.4+i*.46,l=i%2?.75:.45;for(const [f,g] of [[n,w],[w,s],[s,e],[e,n]]){if((i*7+(f===n?2:f===w?5:1))%6===0)continue;block(f,f.long-l,f.long+.03,y,y+.42,.04);block(g,-.03,1.2-l,y,y+.42,.04)}}})
    // The cracks left by the lightning of 1797.
    loose('#2c2822',PLAIN,()=>{const crack=(f,l,t)=>{for(let i=0;i<l.length-1;i++)for(let j=0;j<4;j++){const q=j/4,u=l[i][0]+(l[i+1][0]-l[i][0])*q,y0=l[i][1]+(l[i+1][1]-l[i][1])*q,y1=l[i][1]+(l[i+1][1]-l[i][1])*(q+.25),g=t*(1-Math.abs(i+q-l.length/2)/l.length);block(f,u-g/2,u+g/2,Math.min(y0,y1),Math.max(y0,y1),.02)}};crack(n,[[7.4,25.4],[7.5,24.4],[7.1,23.4],[6.6,22.6],[6.4,21.6]],.3);crack(n,[[5.8,17.4],[6,16.4],[5.7,15.8],[6.2,15],[6,14]],.22);crack(e,[[7.2,25.2],[7.4,23.6],[6.9,22.6],[7.1,20.6],[6.8,19]],.26);crack(s,[[11,25],[11.2,23.4],[10.8,22]],.2)})
    const near=f=>(u,y)=>win.some(q=>{const g=(q[0]-f.at(0)[0])*f.d[0]+(q[1]-f.at(0)[1])*f.d[1],h=(q[0]-f.at(0)[0])*f.n[0]+(q[1]-f.at(0)[1])*f.n[1];return Math.abs(h)<.4&&Math.abs(g-u)<1.5&&y>q[2]-.6&&y<q[2]+q[4]+.8}),rows=[3.2,5,6.8,8.6,10.4,12.2,14,15.8,17.6,19.4,21.2,23,24.6]
    holes(n,rows,2.1,(u,y)=>near(n)(u,y)||(u<3.6&&y<20));holes(w,rows,2.3,near(w));holes(s,rows.slice(3),2.2,near(s));holes(e,rows,2.4,(u,y)=>near(e)(u,y)||y<19)
    // Inside: ledges where the floors lay, rows of beam holes.
    for(const [c,d] of [[1,0],[2,1],[3,2],[0,3]]){const f=face(inner[c],inner[d]);loose(DARK,PLAIN,()=>{for(const y of [12.6,17.2,22])for(let u=.7;u<f.long-.4;u+=1.25)block(f,u,u+.3,y,y+.34,.03)});loose(OLD,PLAIN,()=>{for(const y of [12.3,16.9])block(f,0,f.long,y,y+.22,.16)})}
    // On the crown: broken pieces of the topmost storey with small arches.
    const up=(u0,u1,y)=>r.wall([n.at(u0,-.25),n.at(u1,-.25),n.at(u1,-1.1),n.at(u0,-1.1)],y,{rag:.15,step:.6,foot:25.2,seed:u0});r.wall([n.at(2.9,-.25),n.at(8,-.25),n.at(8,-1.1),n.at(2.9,-1.1)],(x,z)=>{const u=a(x,z);return u<4.6?27.3:u<7.6?28.6-Math.abs(u-6)*.35:27.6},{rag:.12,step:.5,foot:25.2,seed:5,windows:[[...n.at(6,-.25),26.2,.62,1.7,'round']]});up(8,9.9,27.3);up(10.6,12,26.8);k.solid([n.at(9.9,-.25),n.at(10.6,-.25),n.at(10.6,-1.1),n.at(9.9,-1.1)],25.2,25.9)
    loose('#7f8560',LEAVES,()=>{for(let i=0;i<26;i++){const f=[n,w,s,e][i%4],[x,z]=f.at(1.2+(i*3.7)%(f.long-2),-1.2);k.cone(x,z,.45,.15,25.4,26.3+(i%3)*.2,6)}});loose('#8b8f92',IRON,()=>{const c=[s.at(.4,-.3),s.at(3,-.3),s.at(3,-2.4),s.at(.4,-2.4)];c.forEach((q,i)=>{const t=c[(i+1)%4];k.beam([q[0],26,q[1]],[q[0],27.5,q[1]],.05);for(const y of [26.9,27.5])k.beam([q[0],y,q[1]],[t[0],y,t[1]],.04)})})
    // Scars of the walls of the forebuilding.
    for(const [b0,y] of [[5.6,12.6],[13.4,12]])for(const [t,o,g] of [[y,.45,1],[y-2.6,.8,1.2],[y-6,.6,.9]])r.wall([w.at(b0-g/2,o),w.at(b0+g/2,o),w.at(b0+g/2,-.2),w.at(b0-g/2,-.2)],t,{rag:.6,step:.35,foot:-1,seed:t})
    // Scaffold of poles at the north-western foot.
    loose('#7a6a56',WOOD,()=>{const q=(u,o,y)=>{const [x,z]=n.at(u,o);return [x,y,z]};for(const u of [12.6,15.4,18.4,20.8])for(const o of [1.2,2.3])k.beam(q(u,o,0),q(u,o,6.4),.11);for(const y of [1.8,3.6,5.4]){for(const o of [1.2,2.3])k.beam(q(12.2,o,y),q(21.3,o,y),.1);for(const u of [12.6,15.4,18.4,20.8])k.beam(q(u,.9,y),q(u,2.6,y),.1)}k.beam(q(12.6,2.35,1.8),q(15.4,2.35,5.4),.09);k.beam(q(18.4,2.35,5.4),q(20.8,2.35,1.8),.09)})
  })
}

/** The Virgin of copper on the north-eastern corner. */
function statue({k,m,r}){
  const {loose,block}=m
  k.using(story(['Statue of the Virgin','Marienstatue'],['The Virgin with the Child, nine and a half metres of riveted copper plates, was put on the corner of the keep in 1866 and paid for by Empress Eugénie.','Die Muttergottes mit dem Kind, neuneinhalb Meter aus genieteten Kupferplatten, kam 1866 auf die Ecke des Bergfrieds. Kaiserin Eugénie bezahlte sie.']),()=>{
    const n=face(P(0,0),P(L,0)),base=[P(.5,.3),P(3.3,.3),P(3.3,3.2),P(.5,3.2)];r.wall(base,30.4,{rag:.12,step:.8,foot:25,seed:8});const f=face(P(.5,.3),P(3.3,.3));loose(DARK,PLAIN,()=>{block(f,1.05,1.6,26.3,28.7,.03);m.arch(f,1.32,28.7,28.7,.03,.26,.03,6)});loose(OLD,PLAIN,()=>block(f,-.05,2.85,28.9,29.1,.12))
    const [x,z]=P(1.9,1.75),c=[x,z];k.using({ink:'#9ab0a4',kind:PLAIN},()=>k.solid([P(.75,.6),P(3.05,.6),P(3.05,2.9),P(.75,2.9)],30.2,31))
    // Bodies like flattened cones: w to the side, d to the front, with folds in the robe.
    const at=(s,t,y)=>[x+s*-W[0]*1-t*S[0],y,z-s*W[1]-t*S[1]],ring=(w,d,y,folds=0,s0=0,t0=0,N=26)=>Array.from({length:N},(_,i)=>{const g=i/N*2*Math.PI,q=1+folds*Math.sin(g*9);return at(s0+Math.cos(g)*w*q,t0+Math.sin(g)*d*q,y)}),skin=l=>{for(let j=0;j<l.length-1;j++)for(let i=0;i<l[j].length;i++){const h=(i+1)%l[j].length;k.quad(l[j][h],l[j][i],l[j+1][i],l[j+1][h])}}
    loose(GREEN,CLOTH,()=>{
      skin([ring(1.12,1.0,31,.07),ring(1.05,.95,32.4,.06),ring(1.05,.9,34,.05),ring(1.12,.88,35.4,.03),ring(1.05,.75,36.6,.02),ring(.86,.6,37.4),ring(.5,.42,37.9),ring(.43,.45,38.4),ring(.44,.47,38.9),ring(.36,.4,39.3),ring(.05,.05,39.5)])
      // Mantle over the arm, the Child on the left arm, the right hand with the sceptre.
      skin([ring(.85,.3,33.4,.05,-.2,.75),ring(.9,.4,34.8,.04,-.1,.7),ring(.8,.35,35.8,.02,0,.62),ring(.1,.1,36.3,0,0,.5)]);skin([ring(.34,.3,35.7,0,-.72,.72,14),ring(.38,.32,36.4,0,-.72,.7,14),ring(.3,.26,37.1,0,-.72,.66,14),ring(.14,.14,37.3,0,-.72,.66,14)]);skin([ring(.1,.1,37.2,0,-.72,.68,12),ring(.23,.23,37.45,0,-.72,.68,12),ring(.22,.22,37.75,0,-.72,.68,12),ring(.04,.04,37.95,0,-.72,.68,12)])
      k.beam(at(.95,.2,36.9),at(1.2,.65,35.8),.4);k.beam(at(1.2,.65,35.8),at(1.15,1.15,35.9),.26);k.beam(at(1.15,1.2,35.3),at(1.15,1.2,37),.08);k.beam(at(1.15,1.2,36.8),at(1.15,1.2,37.15),.2)
    })
    loose('#4e6a62',CLOTH,()=>skin([ring(.24,.12,38.3,0,0,.4,12),ring(.27,.14,38.7,0,0,.42,12),ring(.2,.1,39.05,0,0,.38,12)]))
    loose('#6f8f84',IRON,()=>{skin([ring(.42,.42,39.25,0,0,0,16),ring(.52,.52,39.75,0,0,0,16)]);for(let i=0;i<4;i++){const g=i*Math.PI/4,a=[Math.cos(g)*.5,Math.sin(g)*.5];for(const s of [-1,1]){k.beam(at(a[0]*s,a[1]*s,39.7),at(a[0]*s*.8,a[1]*s*.8,40.1),.06);k.beam(at(a[0]*s*.8,a[1]*s*.8,40.1),at(0,0,40.15),.06)}}k.cone(...c,.12,.12,40.1,40.35,8);k.beam(at(0,0,40.3),at(0,0,41.1),.06);k.beam(at(-.25,0,40.85),at(.25,0,40.85),.06)})
  })
}

/** What is left of the forebuilding: its outer wall in the west. */
function front({k,m,r,holes}){
  const {loose,block}=m
  k.using({...story(['Forebuilding','Vorbau'],['A smaller building of the 11th century stood before the west side of the keep and protected its entrance. In 1791 its upper part fell. The outer wall with its buttresses is still there.','Vor der Westseite des Bergfrieds stand ein kleinerer Bau des 11. Jahrhunderts, der den Eingang schützte. 1791 stürzte sein oberer Teil ein. Die Außenmauer mit ihren Strebepfeilern steht noch.']),ink:WARM},()=>{
    const A=[-20.7,1.5],B=[-18.8,10.4],f=face(A,B),g=(u,o)=>f.at(u,o)
    r.wall([A,B,g(f.long,-1.5),g(1.5,-1.5),g(1.5,-3.1),g(0,-3)],(x,z)=>{const u=(x-A[0])*f.d[0]+(z-A[1])*f.d[1],o=(x-A[0])*f.n[0]+(z-A[1])*f.n[1];return o<-2.4?14:u>8.2?15.4:u>7?16.4:17.3},{rag:.5,step:.6,foot:-4,seed:21,windows:[[...g(3.1,0),12.9,.85,2.6,'round'],[...g(5.7,0),13.8,.3,1.4,'rect','dark',.8]]})
    k.using({ink:'#cfc5ac'},()=>{for(const [u,wd,y] of [[.45,1.1,16.8],[4.45,1.15,14.6],[8.2,1.2,15.2]]){k.solid([g(u-wd/2,.45),g(u+wd/2,.45),g(u+wd/2,-.1),g(u-wd/2,-.1)],2.2,y);k.solid([g(u-wd/2-.1,.7),g(u+wd/2+.1,.7),g(u+wd/2+.1,-.1),g(u-wd/2-.1,-.1)],-4,6.2)}})
    loose(TRIM,PLAIN,()=>m.arch(f,3.1,15.05,15.05,.44,.24,.08,8));holes(f,[5,6.6,8.2,9.8,11.4,13,14.6],1.9,(u,y)=>[.45,4.45,8.2].some(c=>Math.abs(c-u)<.9)||y>12.4&&Math.abs(u-3.1)<1)
  })
}

/** The wall round the yard behind the keep with its two towers. */
function shirt({k,m,r,holes,ground,flag}){
  const {loose,block}=m
  k.using({...story(['Shirt wall and yard','Mantelmauer und Hof'],['South of the keep a wall encloses a small raised yard. It has narrow slits for archers.','Südlich des Bergfrieds umschließt eine Mauer einen kleinen erhöhten Hof. Sie hat schmale Schlitze für Bogenschützen.']),ink:OLD},()=>{
    k.solid([[-18.4,4],[-10.6,8.6],[9.4,4.6],[10.4,20],[-16,22.4]],-3,6,{top:['#b9b28c',CLOTH]})
    // West side with battlements, south side, east side.
    r.wall([[-19,10.4],[-17.9,19.6],[-15.6,19.4],[-16.6,10.2]],8.9,{rag:.12,step:.9,foot:-6,seed:31});const w=face([-19,10.4],[-17.9,19.6]);for(let i=0;i<4;i++){const u=.4+i*2.2;r.wall([w.at(u,.02),w.at(u+1.5,.02),w.at(u+1.5,-.6),w.at(u,-.6)],10.3,{rag:.12,step:.7,foot:8.7,seed:32+i})}loose(DARK,PLAIN,()=>{for(const u of [1.4,5.6])block(w,u,u+.14,6.6,8,.02)});holes(w,[1.6,3.6,5.4],2.2)
    r.line([-14,22.4],[10.4,20.2],1.6,[[-14,22,7],[-6,21.6,6.7],[4,20.8,7.6],[10,20,7.9]],{rag:.3,step:1.1,foot:-3,seed:36});const s=face([-14,23.2],[10.4,21]);loose(DARK,PLAIN,()=>{for(const u of [4,9,14,19])block(s,u,u+.16,4.4,6,.03)});holes(s,[2.8],2.4)
    r.wall([[9.2,5],[11,5.2],[13,17.6],[11,18]],(x,z)=>z<8?9.6:z<11.4?7:8.6,{rag:.4,step:.8,foot:-3,seed:37});const e=face([13,17.6],[11,5.2]);holes(e,[3,4.8,6.4],2.1);loose(DARK,PLAIN,()=>{for(const u of [2.4,5])block(e,u,u+.16,4.6,6,.02)})
    // Low thatched house in the yard and an awning by the wall.
    shed(k,m,-2.2,16,7.6,4.6,6,8,102,{wall:'#a89a82',y:6});loose('#cfc6b2',CLOTH,()=>{const q=[[-15.4,8.4,12],[-15.2,8.4,18],[-12.8,7.7,18],[-13,7.7,12]];k.quad(...q);k.quad(...[...q].reverse())});loose(BOARDS,WOOD,()=>{for(const [x,z] of [[-13,12],[-12.9,15],[-12.8,18]])k.beam([x,5.9,z],[x,7.7,z],.12);k.solid([[-10.6,12.6],[-9.8,12.6],[-9.8,15],[-10.6,15]],6.5,6.6);k.solid([[-9.2,13.4],[-8.4,13.4],[-8.4,16],[-9.2,16]],6.5,6.6)})
  })
  k.using({...story(['South-east tower','Südostturm'],['A stump of the round tower on the south-eastern corner of the shirt wall.','Ein Stumpf des Rundturms an der Südostecke der Mantelmauer.']),ink:OLD},()=>{const l=round(12.4,19.4,2.6,24),i=round(12.4,19.4,1.2,14);r.wall(l,(x,z)=>x<11?9:10.4,{rag:.5,step:.6,foot:-3,inner:[i],seed:41});k.solid(i,0,7.2)})
  k.using({...story(['Tower of Philip Augustus','Turm Philipp Augusts'],['After King Philip II Augustus took Montbazon in the early 13th century, this round tower with three storeys was added at the south-western corner. Its battlements date from the 20th century.','Nachdem König Philipp II. August Montbazon im frühen 13. Jahrhundert erobert hatte, entstand an der Südwestecke dieser runde Turm mit drei Geschossen. Seine Zinnen stammen aus dem 20. Jahrhundert.']),ink:STONE},()=>{
    const [x,z,q]=[-17.4,22.7,3.7],c=round(x,z,q,40),i=round(x,z,q-1.3,24),Y=11.6;k.solid(c,-1,Y,{holes:[i]});k.solid(i,2,10.9,{top:['#9b9b86',CLOTH]});k.cone(x,z,q+.7,q+.02,-10,0,40)
    for(let j=0;j<9;j++){const g=[0,1,2].map(t=>(j*40+t*11)*Math.PI/180),out=g.map(t=>[x+Math.sin(t)*(q+.02),z-Math.cos(t)*(q+.02)]),inn=g.map(t=>[x+Math.sin(t)*(q-.6),z-Math.cos(t)*(q-.6)]).reverse();r.wall([...out,...inn],Y+1.35,{rag:.12,step:.6,foot:Y-.05,seed:50+j})}
    loose(DARK,PLAIN,()=>{for(const [b,y] of [[205,7],[250,6],[285,8.4],[230,1.4],[180,2]]){const g=b*Math.PI/180,f=face([x+Math.sin(g+.12)*(q+.02),z-Math.cos(g+.12)*(q+.02)],[x+Math.sin(g-.12)*(q+.02),z-Math.cos(g-.12)*(q+.02)]);const h=f.n[0]*Math.sin(g)-f.n[1]*Math.cos(g)>0?f:face(f.at(f.long),f.at(0));block(h,h.long/2-.09,h.long/2+.09,y,y+1.4,.03)}})
    // The square piece that joins it to the wall.
    const t=[[-20.4,16.6],[-14.8,16],[-14.4,19.4],[-20,20.6]];r.wall(t,Y,{rag:.08,step:1,foot:-8,seed:61,windows:[[-20.2,18.4,-3.6,1.5,2.6,'round','dark',1],[-20.2,18.6,7.4,.3,1.5,'rect','dark',.6]]});const w=face(t[0],t[3]),n=face(t[1],t[0]);for(const [f,u] of [[w,0],[w,2.4],[n,.4],[n,2.6],[n,4.4]])r.wall([f.at(u,.02),f.at(Math.min(u+1.3,f.long),.02),f.at(Math.min(u+1.3,f.long),-.6),f.at(u,-.6)],Y+1.35,{rag:.12,step:.6,foot:Y-.05,seed:62+u});loose(TRIM,PLAIN,()=>m.arch(w,1.9,-1.75,-1.75,.78,.28,.06,10));flag(x+1.4,z-1.4,11,6)
  })
}

/** A shed with a gabled roof: t is the bearing of its ridge. */
function shed(k,m,x,z,l,w,h,top,t,{wall=BOARDS,roof=THATCH,y=0,kind=TILES,sink=1.4}={}){
  const f={x,z,ux:Math.sin(t/57.2958),uz:-Math.cos(t/57.2958),turn:t};m.loose(wall,wall===BOARDS?WOOD:RUBBLE,()=>k.box(f,l-.4,w-.5,y-sink,y===6?8:h));m.loose(roof,kind,()=>k.roof(f,l,w,y===6?8:h,Math.max(.4,top+(y===6?1:0)-(y===6?8:h)),{over:.25,gable:{ink:wall,kind:PLAIN}}))
}

/** The Lilian Tower, rebuilt after 1922, at the western edge. */
function lilian({k,m,o,r,flag,jambs}){
  const {loose,block}=m
  k.using(story(['Lilian Tower','Lilian-Turm'],['William Perry Dudley bought the ruins in 1922. A tower on the western edge, once part of the castle of the 15th century, was rebuilt as a house and named Lilian Tower. The keep and the walls were secured as well.','William Perry Dudley kaufte die Ruine 1922. Ein Turm am westlichen Rand, einst Teil des Schlosses aus dem 15. Jahrhundert, wurde als Wohnhaus wieder aufgebaut und Lilian-Turm genannt. Auch Bergfried und Mauern wurden gesichert.']),()=>{
    const Y=7.6,[x,z,q]=[-53.2,-39.6,3.7],c=round(x,z,q,36);k.solid(c,-14,Y);k.cone(x,z,q+.5,q+.02,-16,-7,36)
    const B=[[-52.4,-45.4],[-48.3,-46],[-47,-38.6],[-48.2,-35.2],[-51.4,-35]],e=face([-47,-38.6],[-48.3,-46]);k.solid(B,-8,Y,{openings:[[e.at(3.6),.1,'rect',2,2.2,.3,'glass'],[e.at(3.6),4,'rect',2,2.2,.3,'glass']]});for(const y of [.1,4]){jambs(e,3.6,y,2,2.2,.45);loose(TRIM,PLAIN,()=>{block(e,3.46,3.74,y,y+2.2,.02,-.3);block(e,2.2,5,y+2.2,y+2.55,.04);block(e,2.2,5,y-.25,y,.08)})}
    const teeth=(f,l,s)=>l.forEach(([u,v],i)=>r.wall([f.at(u,.03),f.at(v,.03),f.at(v,-.45),f.at(u,-.45)],Y+1.2,{rag:.08,step:.7,foot:Y-.05,seed:s+i}));teeth(e,[[0,1.5],[2.2,5.4],[6.2,7.3]],71);teeth(face([-48.2,-35.2],[-47,-38.6]),[[0,1.4],[2.2,3.6]],75);teeth(face([-51.4,-35],[-48.2,-35.2]),[[0,1.3],[2,3.2]],78);for(let j=0;j<6;j++){const g=[0,1,2].map(t=>(190+j*32+t*10)*Math.PI/180),a=g.map(t=>[x+Math.sin(t)*(q+.02),z-Math.cos(t)*(q+.02)]),b=g.map(t=>[x+Math.sin(t)*(q-.5),z-Math.cos(t)*(q-.5)]).reverse();r.wall([...a,...b],Y+1.2,{rag:.08,step:.6,foot:Y-.05,seed:80+j})}
    for(const [b,y] of [[200,3.4],[240,1],[280,4]]){const g=b*Math.PI/180,f=face([x+Math.sin(g-.2)*(q-.04),z-Math.cos(g-.2)*(q-.04)],[x+Math.sin(g+.2)*(q-.04),z-Math.cos(g+.2)*(q-.04)]),h=f.n[0]*Math.sin(g)-f.n[1]*Math.cos(g)>0?f:face(f.at(f.long),f.at(0));loose(TRIM,PLAIN,()=>block(h,h.long/2-.35,h.long/2+.35,y,y+1.4,.09));loose('#39424a',PLAIN,()=>block(h,h.long/2-.2,h.long/2+.2,y+.12,y+1.28,.12))}
    // The stair tower with eight sides and a pointed roof.
    const [a,b,g]=[-50.2,-46.4,2.1],oct=round(a,b,g,8);k.solid(oct,-7,9.4);loose('#6a7078',SLATE,()=>k.cone(a,b,g+.35,.08,9.3,13.6,8));loose('#59616b',IRON,()=>{k.cone(a,b,.14,.14,13.5,13.9,8);k.cone(a,b,.05,.02,13.8,15,6)});const s=face(oct[2],oct[1]);loose(DARK,PLAIN,()=>block(s,s.long/2-.22,s.long/2+.22,4,5.7,.02));loose(OLD,PLAIN,()=>k.solid([[-52.2,-44.6],[-51.4,-44.7],[-51.3,-43.9],[-52.1,-43.8]],Y-.1,9.2))
    // The small house beside it.
    shed(k,m,-46.6,-50.4,8.4,5.8,1,4.8,78,{wall:STONE,roof:'#6a7078',kind:SLATE,y:-1.4});shed(k,m,-43.6,-48.6,4.6,3.4,.8,3.8,168,{wall:STONE,roof:'#6a7078',kind:SLATE,y:-1.4});{const f=face([-41.8,-49.5],[-42.9,-54.2]);loose(TRIM,PLAIN,()=>block(f,1.5,3.1,-.6,1.2,.1,-1.4));loose('#39424a',PLAIN,()=>block(f,1.7,2.9,-.4,1,.14,-1.4))}
    flag(-51,-38,Y,6.6)
  })
}

/** Low walls along the edges of the headland. */
function walls({k,m,r,ground}){
  const {loose}=m,line=(l,h,t,seed,sink=3)=>{for(let i=0;i<l.length-1;i++)r.line(l[i],l[i+1],t,(x,z)=>ground(x,z)+h,{rag:.14,step:1.5,sink,seed:seed+i})}
  k.using({...story(['Outer walls','Äußere Mauern'],['Under King Henry II of England a ditch and a wall around the headland were added in the 12th century. Today low walls run along the edges above the steep slopes.','Unter König Heinrich II. von England kamen im 12. Jahrhundert ein Graben und eine Mauer um den Bergsporn hinzu. Heute ziehen sich niedrige Mauern an den Kanten über den steilen Hängen entlang.']),ink:OLD},()=>{
    line([[-26.4,6],[-28.4,-6],[-33,-16],[-39.6,-25],[-46.6,-32.6]],1,.6,90);line([[-21.6,1.6],[-23.6,-4.6],[-24.6,-10],[-17,-12.4]],2.3,.7,100);line([[-17,-12.4],[2,-17]],1,.6,105)
    line([[14.4,-18],[13,-28],[11,-42],[8.6,-53]],1.6,.9,110,4.5);line([[13.4,-57],[8.4,-72],[2,-92]],1,.6,115);line([[-17,34.6],[-10,38],[-3,39.6],[4,39.4]],1.3,.7,120);line([[14.4,-18],[17,-8]],1.2,.7,125)
  })
}

/** The yard with its workshops: here people show crafts of the Middle Ages. */
function camp({k,m,p,ground}){
  const {loose}=m,g=(x,z)=>ground(x,z),put=(x,z,l,w,top,t,o={})=>{const y=g(x,z);shed(k,m,x,z,l,w,Math.min(top-1,y+2.3),top,t,{y:Math.min(y,5),...o})}
  k.using(story(['Craft yard','Hof der Handwerker'],['The lower yard holds wooden workshops with thatched roofs, a big tent and a model of a stone-throwing machine. They were set up for visitors.','Im unteren Hof stehen hölzerne Werkstätten mit Strohdächern, ein großes Zelt und der Nachbau einer Steinschleuder. Sie wurden für Besucher aufgebaut.']),()=>{
    put(-7.6,-70.5,6.4,5.4,1,175,{roof:'#6d675f'});put(-7,-59,8.6,5.6,1.2,80);put(-22,-65.6,5,4.6,1.2,80);put(-38,-61.4,10,3.8,.6,78,{roof:'#8a7168'});put(-36.8,-49.4,6.4,5.8,2.4,78,{roof:'#8a7168'});put(-36.6,-39.6,5.4,4,2.2,172);put(-29.5,-28.4,8.6,6,4.6,80);put(-14.6,-47,8,3.2,3.2,80,{roof:'#6d675f'});put(5,-37.6,12,5.4,3.6,172,{roof:'#7a7268'});put(2.4,-66,6.4,2.4,-.4,172,{roof:'#6d675f',wall:'#a89a82'})
    // Tents.
    put(-11,-38.4,15.6,9.6,4,80,{roof:'#efece2',wall:'#e6e2d6',kind:CLOTH});put(14.6,-.6,9,4.4,4.4,81,{roof:'#efece2',wall:'#d9d3c4',kind:CLOTH});put(15.4,4.4,9,5,4.8,81,{roof:'#5a5e60'});
    // The machine for throwing stones.
    loose(BOARDS,WOOD,()=>{const [x,z]=[-26,-57.4],y=g(x,z),q=(a,b,c)=>[x+a*.96+b*.28,y+c,z-a*.28+b*.96];for(const s of [-1,1]){k.beam(q(-4,s*1.4,.3),q(4,s*1.4,.3),.4);k.beam(q(-2.6,s*1.4,.3),q(0,s*1.1,6),.3);k.beam(q(2.6,s*1.4,.3),q(0,s*1.1,6),.3);k.beam(q(0,s*1.4,.3),q(0,s*1.1,6),.25)}for(const a of [-3.6,0,3.6])k.beam(q(a,-1.7,.35),q(a,1.7,.35),.3);k.beam(q(0,-1.4,6),q(0,1.4,6),.3);k.beam(q(1.8,0,3.8),q(-5,0,12.4),.34);k.box({x:q(2.1,0,0)[0],z:q(2.1,0,0)[2],ux:1,uz:0,turn:90},1.6,1.4,y+1.4,y+3.4)})
    // Fences of boards and benches of the open-air stage.
    loose(BOARDS,WOOD,()=>{const fence=(a,b,h)=>{const f=face(a,b);for(let u=0;u<f.long;u+=.42){const [x,z]=f.at(u),y=g(x,z);k.box({x,z,ux:f.d[0],uz:f.d[1],turn:0},.36,.07,y-.3,y+h+(Math.round(u/.42)%2)*.08)}};fence([-28,-17.6],[-18,-15],1.9);fence([-37.6,-46],[-37.8,-42.6],2.1);for(let i=0;i<5;i++)for(const o of [0,6]){const [x,z]=[-13.2+o+i*.35,-29.4+i*1.6-o*.22],y=g(x,z);k.box({x,z,ux:.976,uz:-.216,turn:77},4.6,.4,y+.4,y+.5);for(const s of [-1.8,1.8])k.box({x:x+s*.976,z:z-s*.216,ux:.976,uz:-.216,turn:77},.15,.35,y-.2,y+.42)}})
  })
  p.tree(-41,-38.6,{kind:'round',h:5.6,ink:'#5f7a42'});p.tree(-54.6,-52.6,{kind:'round',h:4.4,ink:'#54713a'});for(const [x,z,h] of [[-24,12,3],[-26,18,3.6],[-28,24,4],[-23,27,4.4],[-30,8,3.2],[-31,-2,3],[-36,-10,3.4],[-42,-18,3.8],[16,-26,4],[17,-38,4.4],[14,-48,4],[18,18,3.4],[14,27,4],[4,29,3.6],[-6,30,3.2],[-24,2,1.8]])p.tree(x,z,{kind:'round',h,ink:['#54713a','#5f7a42','#68824a'][Math.round(h*10)%3]})
}

export const castle=surveyed({
  id:'montbazon',name:['Fortress of Montbazon','Festung Montbazon'],place:['Montbazon, France','Montbazon, Frankreich'],spot:[.71393,47.28518],zero:79,survey:200,office:'fr',park:110,reach:150,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),land:(x,z,y)=>{const a=(x-6.35)*W[0]+(z+9.3)*W[1],b=(x-6.35)*S[0]+(z+9.3)*S[1];return a>.5&&a<25&&b>.5&&b<28.5&&(a<20||b>13)?Math.min(y,5.4):y},
  woods:[250,.03],look:{loose:true,wall:['#e2dac8',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:14,story:3.6},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the heights of the keep, the yard and the towers; the plan of the keep follows a published site plan. Windows, buttresses, cracks and the statue are drawn by hand after photographs, mostly from the north and west. Estimated are the south and east sides of the keep, its inside, the south-east tower and the outer walls. The workshops are simplified.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso die Höhen von Bergfried, Hof und Türmen; der Grundriss des Bergfrieds folgt einem veröffentlichten Lageplan. Fenster, Strebepfeiler, Risse und die Statue sind von Hand nach Fotografien gezeichnet, meist aus Norden und Westen. Geschätzt sind die Süd- und Ostseite des Bergfrieds, sein Inneres, der Südostturm und die äußeren Mauern. Die Werkstätten sind vereinfacht.'],
  stages:[[2026,['Today','Heute'],['The keep on its headland above the Indre.','Der Bergfried auf seinem Bergsporn über der Indre.']]],
  mini:{view:[[-4,14,6],318,14,96],foot:-3},home:[[-6,15.5,2],316,7,92],
  sights:[[['Keep from the north','Bergfried von Norden'],[-3,19,-4],338,2,68],[['Keep, forebuilding and round tower','Bergfried, Vorbau und Rundturm'],[-12,14,7],292,2,72],[['Yard behind the keep','Hof hinter dem Bergfried'],[-3,10,10],190,26,58],[['Statue of the Virgin','Marienstatue'],[4.5,34,-7],340,2,20],[['Lilian Tower','Lilian-Turm'],[-50,4,-41],96,8,38],[['Craft yard','Hof der Handwerker'],[-15,4,-45],20,24,84],[['From above','Von oben'],[-14,0,-28],200,50,170]],
  story:[['The castle guarded the road from Tours to Poitiers. Its foundation around the year 1000 is credited to Fulk Nerra, count of Anjou. The keep was raised and repaired between about 1020 and 1110. Under Henry II of England a ditch and a wall followed between about 1160 and 1180. King Philip II Augustus took the castle in the early 13th century and had the round tower in the south-west built.','Die Burg bewachte die Straße von Tours nach Poitiers. Ihre Gründung um das Jahr 1000 wird Fulko Nerra, Graf von Anjou, zugeschrieben. Der Bergfried wurde zwischen etwa 1020 und 1110 erhöht und ausgebessert. Unter Heinrich II. von England folgten zwischen etwa 1160 und 1180 Graben und Mauer. König Philipp II. August nahm die Burg im frühen 13. Jahrhundert ein und ließ den runden Turm im Südwesten bauen.'],
    ['Around 1425 a new castle rose opposite the keep; it was pulled down in 1746. Cardinal Balue was held at Montbazon in 1469 and 1470. A relay of the optical telegraph stood on the keep from 1823 to 1853. The ruin was bought by William Perry Dudley in 1922, protected as a monument in 1926 and has been restored since 1999.','Um 1425 entstand gegenüber dem Bergfried ein neues Schloss, das 1746 abgerissen wurde. Kardinal Balue war 1469 und 1470 in Montbazon gefangen. Von 1823 bis 1853 stand auf dem Bergfried eine Station des optischen Telegrafen. William Perry Dudley kaufte die Ruine 1922, seit 1926 steht sie unter Denkmalschutz, seit 1999 wird sie wieder instand gesetzt.']],
  sources:[['Ancient History Sites: Castle site of Montbazon','https://www.ancient-history-sites.com/sites/castle-site-of-montbazon/'],['Touraine Val de Loire: The Fortress of Montbazon','https://www.tourainevaldeloire.com/en/activities/all-visits/a-day-at-the-castle/the-fortress-of-montbazon/']]
})
