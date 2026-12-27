import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,DARK,GLASS,LEAVES,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'
import {manor,story,strip} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser, 78 m above the sea at 0. Every building has its own
// directions: D the keep on its mound, H the house, K the chapel, N the northern range, G the gate, E and L the long eastern range, S the south.
const D=turned(-70,9,65),H=turned(-43,-36,27),K=turned(-36.8,-16,36),N=turned(-12,-69,94),G=turned(24.5,-55.5,52),E=turned(22,-16,96),L=turned(17,24,100.7),S=turned(0,45.5,104.5)
const BARE=[[[-86,4],[-64,-4],[-54,14],[-60,22],[-78,25],[-85,18]],[[-58,-22],[-36,-74],[-31,-84],[-20,-82],[-1,-78],[7,-76],[7,-62],[-20,-60],[-30,-44],[-28,-22],[-40,-8]],[[11,-62],[26,-64],[33,-60],[26,-49],[12,-52]],[[15,-35],[27,-43],[40,-43],[41,-30],[33,-30],[29,2],[34,8],[28,16],[18,50],[19,62],[6,62],[4,54],[-16,46],[-12,37],[4,34],[12,0]]]
const WALL='#a3927a',TRIM='#e4d9bf',GREY='#9c9283',SHEET='#565b64',w={style:'cross',edge:.2,sill:false},small={style:'plain',edge:.16,sill:false},white={style:'low',rows:4,edge:.2,sill:false}

function more(k,ground,p,data){
  const at=Q=>manor(k,Q,{wall:[WALL,RUBBLE],trim:TRIM,slate:SHEET,lead:'#6d737c',brick:'#b58f7c',bars:'#eeeae0'}),raw=ruins(k,ground),stone=f=>(...q)=>k.using({ink:GREY,kind:RUBBLE},()=>f(...q)),r={wall:stone(raw.wall),line:stone(raw.line)}
  pave(data,strip([[-20,-61],[0,-60],[17,-50],[20,-42]],5));pave(data,strip([[0,-59],[-14,-55],[-26,-44],[-29,-24],[-37,-8],[-41,0],[-36,13],[-26,24],[-16,33],[-4,33]],3.4))
  k.using({ink:WALL,kind:PLAIN},()=>{keep(k,at(D),r);house(k,at(H));chapel(k,at(K));north(k,at(N),r,at(H));gate(k,at(G),r,ground);east(k,at(E),at(L),at(S),r);walls(k,at(D),r,ground)})
}
/** A sloping buttress: from a point in the direction d, `wide`; [height, how far out] at its top and foot. */
const slope=(k,t,[u,v],[a,b],wide,[y1,o1],[y0,o0])=>k.using({ink:GREY,kind:RUBBLE},()=>{
  const l=Math.hypot(a,b),x=a/l,y=b/l,q=(s,o,h)=>{const [X,Z]=D.P(u+x*o-y*s*wide/2,v+y*o+x*s*wide/2);return [X,h,Z]},R=[q(1,o1,y1),q(1,o0,y0),q(1,-1,y0),q(1,-1,y1)],B=[q(-1,o1,y1),q(-1,o0,y0),q(-1,-1,y0),q(-1,-1,y1)]
  for(const g of [R,[...R].reverse(),B,[...B].reverse(),[R[0],R[1],B[1],B[0]],[B[0],B[1],R[1],R[0]],[R[3],R[0],B[0],B[3]],[B[3],B[0],R[0],R[3]]])k.polygon(g)
})
/** Crockets up both slopes of a gable, and a cross on top. */
const crockets=(k,t,f,u,half,y0,y1,n=6)=>{t.loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(t.spot(f,u+s*(half+.12),.08,y0),t.spot(f,u,.08,y1+.1),.42,.26);for(let i=0;i<n;i++){const e=(i+.4)/n,[x,y,z]=t.spot(f,u+s*(half+.25)*(1-e),0,y0+(y1-y0)*e+.12);k.cone(x,z,.16,.2,y,y+.3,5);k.cone(x,z,.2,.04,y+.3,y+.48,5)}}
  const [x,y,z]=t.spot(f,u,-.1,y1);k.cone(x,z,.22,.12,y-.1,y+.6,6);t.block(f,u-.09,u+.09,y1+.5,y1+1.8,.02,-.18);t.block(f,u-.42,u+.42,y1+1.08,y1+1.28,.02,-.18)})}

function keep(k,t,r){
  const {P,ring}=D,{loose,block}=t,out=[[-10.7,-6],[7.2,-6],[7.2,9.7],[-11.2,6.9]],inn=[[-8.9,-4.2],[5.4,-4.2],[5.4,7.7],[-9.3,5.2]],hole=(u,v,y,a,h,kind='rect')=>[...P(u,v),y,a,h,kind]
  k.using(story(['Keep','Wohnturm'],['Louis de Beaumont rebuilt the keep on its old mound around 1450 to 1470. Slots for two drawbridges open above the door. Stones on brackets carry a white parapet, and a tall gable with a cross window stands over it. The keep has been a ruin for centuries.','Louis de Beaumont baute den Wohnturm auf seinem alten Hügel um 1450 bis 1470 neu. Über dem Tor öffnen sich Schlitze für zwei Zugbrücken. Kragsteine tragen eine weiße Brüstung, darüber steht ein hoher Giebel mit Kreuzfenster. Seit Jahrhunderten ist der Turm eine Ruine.']),()=>{
    const e=D.F(8.3,9.9,8.3,-6),C=e.long/2,s=D.F(...out[3],...out[2]),west=D.F(...out[0],...out[3]),nn=D.F(...out[1],...out[0]),on=(f,u)=>f.at(u),W=[]
    // Windows of the ruined walls, see-through, with frames of white stone.
    const open=(f,u,y,a,h,cross)=>{W.push([...on(f,u),y,a,h]);loose(TRIM,PLAIN,()=>{for(const q of [-1,1])block(f,u+q*(a/2+.12)-.12,u+q*(a/2+.12)+.12,y,y+h,.05);block(f,u-a/2-.3,u+a/2+.3,y+h,y+h+.28,.05);block(f,u-a/2-.2,u+a/2+.2,y-.22,y,.08);if(cross){block(f,u-.08,u+.08,y,y+h,-.1,-.3);block(f,u-a/2,u+a/2,y+h*.6,y+h*.6+.14,-.1,-.3)}})}
    for(const [u,y,a,h] of [[4.4,10,1.1,1.9],[4.2,5.6,1.1,1.8],[11.6,10,1,1.8],[11.6,6.2,.8,1.4],[4.6,14.6,.7,.8],[12,14.6,.7,.8],[14.2,14.6,.5,.8]])open(s,u,y,a,h);for(const [u,y] of [[4.6,9.6],[8,9.6]])open(west,u,y,1.2,2.2,true);for(const [u,y] of [[4,9.4],[10,10]])open(nn,u,y,1.1,1.9)
    for(const v of [6.9,-2.8]){W.push(hole(7.2,v,3.4,1.5,2.4),hole(7.2,v,7.7,1.1,1.8),hole(7.2,v,10.7,.8,.8))}W.push(hole(7.2,2,2.2,1.9,4.8,'round'))
    r.wall(ring(out),[[...P(-11,7),15.8],[...P(0,8.5),15.9],[...P(7,9.7),16],[...P(7,-6),16],[...P(-10.7,-6),14.8],[...P(-4,-6),14.2]],{inner:[ring(inn)],rag:.5,step:1.2,windows:W,seed:4})
    r.wall(ring([[7.2,-6],[8.3,-6],[8.3,9.9],[7.2,9.9]]),13.1,{rag:0,step:20,foot:-2.4,windows:[hole(8.3,6.9,.8,3.7,12,'round'),hole(8.3,-2.8,.8,3.7,12,'round'),hole(8.3,2,2.2,1.9,4.8,'round')]})
    for(const c of [C-4.9,C+4.8]){loose(TRIM,PLAIN,()=>{t.m.arch(e,c,10.95,10.95,1.86,.4,.06,12)});loose(TRIM,PLAIN,()=>{for(const y of [7.7,3.4])for(const q of [-1,1])block(e,c+q*.75-.16,c+q*.75+.16,y,y+1.9,-1.05,-1.12)})}
    loose(TRIM,PLAIN,()=>{t.m.arch(e,C,6.05,6.05,.96,.34,.1,10);for(const q of [-1,1])block(e,C+q*1.15-.2,C+q*1.15+.2,2,6.05,.08);block(e,C-1.5,C+1.5,7.3,7.55,.16);block(e,C-.55,C+.55,7.55,12.7,.05)});loose('#2b2826',DARK,()=>{for(const q of [-1,1])block(e,C+q*.78-.17,C+q*.78+.17,7.6,12.6,.04)})
    // White parapet on brackets with little arches between them, round at both corners.
    loose(TRIM,ASHLAR,()=>{for(let i=0;i<18;i++){const u=.5+i*(e.long-1)/17;block(e,u-.2,u+.2,13.7,14.6,.75);block(e,u-.2,u+.2,13.2,13.7,.5);block(e,u-.2,u+.2,12.8,13.2,.25)}block(e,0,e.long,14.5,16.4,.8,-.5);block(e,0,e.long,14.75,14.95,.95);block(e,-.1,e.long+.1,16.3,16.5,.9,-.5);for(const v of [-5.2,9]){const [x,z]=P(7.4,v);k.cone(x,z,.6,1.75,12.8,14.5,16);k.cone(x,z,1.75,1.75,14.5,16.4,16);k.cone(x,z,1.9,1.9,14.75,14.95,16);k.cone(x,z,1.85,1.85,16.3,16.5,16)}});loose('#3a3734',DARK,()=>{for(const u of [3.2,e.long-3.2])block(e,u-.35,u+.35,15.4,15.9,.82)})
    // Stair tower: only its front with the gable stands to full height.
    const g=D.F(7.6,4.4,7.6,-.4),m=g.long/2,q=(u,o,y)=>t.spot(g,u,o,y);r.wall(ring([[2.6,-.4],[7,-.4],[7,4.4],[2.6,4.4]]),[[...P(7,2),20],[...P(4.6,-.2),18.6],[...P(4.6,4.2),18],[...P(2.6,2),16.6]],{inner:[ring([[3.6,.6],[6,.6],[6,3.4],[3.6,3.4]])],foot:2,rag:.6,step:.8,seed:9})
    k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-.7),g.at(0,-.7)],16,21.8,{openings:t.win(g,m,18.6,1.7,1.7,{style:'cross',edge:.16,sill:false}).map(o=>[...o.slice(0,6),'open'])}));t.belt(g,[[17.6,.2,.14],[21.6,.24,.18]]);k.using({ink:TRIM,kind:ASHLAR},()=>k.polygon([q(0,0,21.8),q(g.long,0,21.8),q(m,0,26.6)]));k.using({ink:GREY,kind:RUBBLE},()=>{const a=q(0,0,21.8),b=q(0,-2.4,21.4),c=q(g.long,-2.4,21.4),d=q(g.long,0,21.8),z=q(m,-.1,26.6);for(const f of [[a,z,b],[b,z,c],[c,z,d],[a,b,c,d]]){k.polygon(f);k.polygon([...f].reverse())}r.wall([g.at(0,-.7),g.at(g.long,-.7),g.at(g.long,-2.4),g.at(0,-2.4)],21.5,{foot:15,rag:.1})})
    crockets(k,t,g,m,g.long/2,21.8,26.6,8)
    // Turrets at the corners and in the middle of the southern side, on sloping buttresses.
    const turret=(u,v,q,y0,y1,seed,deep=q)=>{const [x,z]=P(u,v);loose(TRIM,PLAIN,()=>{k.cone(x,z,q+.08,q+.12,y0+1.9,y0+2.1,18);k.cone(x,z,q+.06,q+.1,y1-2.6,y1-2.4,18)});k.using({ink:GREY,kind:RUBBLE},()=>k.cone(x,z,q*.55,q,y0-1.6,y0,18));r.wall(round(x,z,q,18),y1,{inner:[round(x,z,q-.55,14)],foot:y0-.02,rag:.25,step:.8,seed,windows:[200,245,290].map(b=>{const c=D.bear(b)/57.3;return [x+Math.sin(c)*q,z-Math.cos(c)*q,y1-2.1,.6,.9]})})}
    turret(-11,6.7,2,8.4,19.8,1);turret(-10.8,-6.2,1.7,9,17.4,2);turret(-3.4,-6.8,1.9,8.6,15,3);turret(4.6,-5.8,1.7,9,14.6,5)
    slope(k,t,[-11,6.7],[-.25,1],2.2,[7.6,1.7],[-.6,6]);slope(k,t,[-11,6.7],[-1,.15],2.2,[7.6,1.7],[-.6,6]);slope(k,t,[-10.8,-6.2],[-1,-.5],2.2,[7.6,1.4],[0,4.6]);slope(k,t,[-3.4,-6.6],[0,-1],3,[8,1.4],[.4,4.4])
    slope(k,t,[-3.9,8],[.05,1],5,[12.4,1.7],[-.4,6.6]);{const [x,z]=P(-3.9,8.2);k.using({ink:GREY,kind:RUBBLE},()=>{k.cone(x,z,2.4,2.9,11.6,13.6,20)});r.wall(round(x,z,2.95,20),18.3,{inner:[round(x,z,2.3,16)],foot:13.5,rag:.2,windows:[150,180,215].map(b=>{const c=D.bear(b)/57.3;return [x+Math.sin(c)*2.95,z-Math.cos(c)*2.95,16,.7,1]})});loose(TRIM,PLAIN,()=>{k.cone(x,z,3,3.06,15,15.2,20);k.cone(x,z,3,3.06,17.8,18,20)});loose('#4b443c',DARK,()=>{for(let i=-2;i<3;i++){const c=D.bear(180+i*13)/57.3;k.cone(x+Math.sin(c)*2.95,z-Math.cos(c)*2.95,.12,.3,12.2,13.6,5)}})}
    // Inner wall with two tall chimneys.
    r.wall(ring([[-9.4,-.1],[2.8,.6],[2.8,1.8],[-9.4,1.6]]),[[...P(-9,1),14.6],[...P(-5,1),15],[...P(-1,1),12],[...P(2.8,1),8.4]],{rag:.6,seed:6});r.wall(ring([[-1.8,-4.4],[-.8,-4.4],[-.8,.4],[-1.8,.4]]),[[...P(-1,-4),13],[...P(-1,0),11]],{rag:.7,seed:8});k.using({ink:'#a08875',kind:RUBBLE},()=>{for(const [u,h] of [[-7.1,25.4],[-4.9,25]])k.solid(D.box(u-.75,.1,u+.75,1.4),14,h)})
  })
}

function house(k,t){
  const {loose}=t
  k.using(story(['House of the lords','Wohnhaus der Herren'],['The long house along the western moat was built in the second half of the 15th century. Brown slate stone fills the walls, white tufa frames the windows. Tall stone gables rise straight out of the front.','Das lange Wohnhaus am westlichen Graben entstand in der zweiten Hälfte des 15. Jahrhunderts. Brauner Schiefer füllt die Mauern, weißer Tuff rahmt die Fenster. Hohe Steingiebel steigen gerade aus der Front auf.']),()=>{
    const f=t.house(-18.8,-4.4,-.8,5.2,-6,6.6,{eaves:false,win:{w:[[3.6,[-2.4],.9,1.7,w],[3.4,[2.4],1.1,1.9,w],[-.9,[2.4],1.1,2.1,white],[-.9,[-2],.8,1.4,small]],n:[[-1.6,[-16],1.4,2.2,w],[-1.6,[-10.5],2,2.3,w],[-1.6,[-5.4,-2.8],1.2,2.1,w],[3.8,[-15,-9,-4],.8,.9,small]]}});t.teeth(f.w,-1.6,6.4);t.roof(-18.8,-4.4,-.8,5.2,6.6,12.8,{ends:[0,0],over:.3})
    const g=t.house(-.8,-4.8,36.2,5.4,-6,4.8,{eaves:false,faces:['s'],win:{s:[[-1.8,[3.6,11.4],1.6,2.8,{...white,rows:5}],[2.1,[3.6,11.4],1.6,2.2,w],[2.4,[16.4],.8,1.3,{style:'arch',edge:.2,sill:false}],[2.4,[19.6],.9,1.5,w],[2.3,[24.4],1.4,1.7,w],[-1,[17.6],.7,1.1,small],[-1.1,[20],1.4,2,w],[-.6,[23,25.4],.7,.9,small]],n:[[-1.6,[4,9.6,15,21,27],1.3,2.1,w],[2.8,[7,13,18,24,30],.6,.8,small]]}});t.teeth(g.s,-1.8,4.6,{at:[2,5.3,10,13],w:.4});t.roof(-.8,-4.8,36.2,5.4,4.8,11.4,{ends:[.01,2],over:.35})
    // Two stone gables in the plane of the wall, three tall dormers over the moat and one of slate towards the court.
    for(const u of [3.6,11.4]){t.dormer(g.s,u,4.8,{w:2.3,h:1.6,rise:4,out:.02,glass:.6,light:'plain',deep:3});crockets(k,t,g.s,g.s.c(u),1.15,6.4,10.4,5)}
    t.dormer(g.s,24.4,5.6,{w:1.7,h:1.7,rise:2.4,out:-.9,stone:false,ink:'#767c86',light:'mullion',glass:1.1});for(const u of [.6,9.8])t.dormer(g.n,u,5.4,{w:2.1,h:2.2,rise:2.8,out:-.6,stone:false,ink:'#767c86',light:'mullion',glass:1.3});t.dormer(f.n,-6.4,7,{w:2.1,h:2.2,rise:2.8,out:-.6,stone:false,ink:'#767c86',light:'mullion',glass:1.3})
    for(const [u,v,l,c,y] of [[-14.9,1.6,1.8,1,15.2],[-10.2,1.9,1.2,1,14.4],[7.2,1.6,1.9,1.1,14.4],[23.3,2,1.5,1,13.6],[30.6,1.4,1.3,1,13.8]])t.flue(u,v,l,c,9.6,y)
  })
  k.using(story(['Stair tower','Treppenturm'],['The tall stair tower has a gable like the front of a small chapel, with crockets and a cross.','Der hohe Treppenturm trägt einen Giebel wie die Front einer kleinen Kapelle, mit Krabben und einem Kreuz.']),()=>{
    const f=t.house(-6.4,4.6,-.9,12.6,-3,10.6,{eaves:false,win:{s:[[-.9,[-3.6],.8,1.2,small],[1.6,[-3.6],.8,1.2,small],[4.4,[-3.6],.8,1.2,small],[7.6,[-3.6],1.5,1.7,w]],e:[[2,[10],.7,1,small],[8,[8],.8,1.2,small],[-1.6,[7],1.1,2.2,{style:'door'}]],w:[[8,[8],.8,1.2,small]]}});for(const n of ['s','e','w'])t.teeth(f[n],-1.6,10.4,{w:.55});t.roof(-6.4,4.6,-.9,12.6,10.6,15,{along:'v',ends:[.01,0],over:.25});k.using({ink:'#dfd4ba',kind:ASHLAR},()=>k.polygon([t.spot(f.s,0,.03,10.6),t.spot(f.s,5.5,.03,10.6),t.spot(f.s,2.75,.03,15)]));crockets(k,t,f.s,2.75,2.75,10.6,15,7);loose('#39424a',GLASS,()=>t.block(f.s,2.45,3.05,11.6,12.6,.05));t.belt(f.s,[[10.5,.2,.12]]);t.flue(-6.9,10,1,1.5,9,16.6)
  })
}

/** A big pointed window with tracery, drawn on the face of a gable: posts, two rings and a round eye. */
function gothic(k,t,f,u,y,wide,high){
  const {loose,block,spot}=t,a=wide/2,spring=y+high-wide*.9,arc=(R,n=7)=>{const l=[];for(let i=0;i<=n;i++){const e=i/n*Math.PI/2.9;l.push([R-wide+wide*Math.cos(e)-(R-a)*0,spring+wide*Math.sin(e)])}return l},L=arc(a).map(([x,h])=>[Math.max(0,x),h]),edge=[[a,y],...L,...[...L].reverse().map(([x,h])=>[-x,h]),[-a,y]]
  loose('#38424c',GLASS,()=>k.polygon(edge.map(([x,h])=>spot(f,u+x,.05,h))))
  loose(TRIM,PLAIN,()=>{for(const [m,g,o] of [[1,.26,.2],[1.1,.16,.3]])for(let i=0;i<edge.length-1;i++)if(edge[i].join()!==edge[i+1].join())k.beam(spot(f,u+edge[i][0]*m,o/2,edge[i][1]+(m-1)*2.2),spot(f,u+edge[i+1][0]*m,o/2,edge[i+1][1]+(m-1)*2.2),o,g);block(f,u-a-.5,u+a+.5,y-.3,y,.34)
    for(const x of [-.5,0,.5])block(f,u+x*a-.06,u+x*a+.06,y,spring+.2,.14);for(let i=0;i<4;i++)t.m.arch(f,u+(-.75+i*.5)*a,spring+.1,spring+.1,a*.25-.05,.09,.1,6);t.m.arch(f,u,spring+wide*.46,spring+wide*.46,a*.42,.1,.12,14,0,360);for(const s of [-1,1])t.m.arch(f,u+s*a*.58,spring+wide*.2,spring+wide*.2,a*.2,.08,.1,10,0,360)})
}

function chapel(k,t){
  const {loose,block}=t
  k.using(story(['Chapel','Kapelle'],['The chapel turns its big Flamboyant window to the court. Inside, carved wooden galleries of the 15th century have survived.','Die Kapelle wendet ihr großes Flamboyantfenster dem Hof zu. Innen haben sich geschnitzte Holzemporen des 15. Jahrhunderts erhalten.']),()=>{
    const f=t.house(-4.75,-12.6,4.75,0,-3,7.4,{eaves:false,win:{w:[[2.4,[-5],1.1,3.6,{style:'pointed',edge:.2}]],e:[[2.4,[-6],1.1,3.6,{style:'pointed',edge:.2}]]}}),s=f.s;t.roof(-4.75,-12.6,4.75,0,7.4,13.6,{along:'v',ends:[.01,0],over:.2});k.using({ink:'#ddd2b8',kind:ASHLAR},()=>{k.polygon([[0,3.4],[9.5,3.4],[9.5,7.4],[4.75,13.6],[0,7.4]].map(([u,y])=>t.spot(s,u,.03,y)));for(const u of [.3,1.7,7.8,9.2])k.solid([s.at(u-.3,-.1),s.at(u+.3,-.1),s.at(u+.3,u<1||u>9?.3:.5),s.at(u-.3,u<1||u>9?.3:.5)],-3,u<1||u>9?7.4:3.6);for(const u of [1.7,7.8])k.solid([s.at(u-.18,-.1),s.at(u+.18,-.1),s.at(u+.18,.4),s.at(u-.18,.4)],3.6,7.6)})
    for(const n of ['e','w'])t.teeth(f[n],-1.4,7.2,{at:[n==='e'?0:f[n].long]});crockets(k,t,s,4.75,4.75,7.5,13.6,9);gothic(k,t,s,4.75,3.7,3.7,6.3);loose(TRIM,PLAIN,()=>{for(const q of [-1,1])k.beam(t.spot(s,4.75+q*1.9,.28,8.6),t.spot(s,4.75,.28,11.1),.24,.2);const [x,,z]=t.spot(s,4.75,.25,0);k.cone(x,z,.18,.03,11,12.3,6);for(const u of [1.7,7.8]){const [a,,b]=t.spot(s,u,.2,0);k.cone(a,b,.22,.03,7.6,9.4,5)}});t.flue(4.9,-8.6,1,1.4,5,14.2)
  })
}

function north(k,t,r,h){
  const {loose,block}=t
  k.using(story(['Northern range','Nordflügel'],['A hanging gallery fills the corner between the northern range and the house. Its white parapet rests on rows of brackets above a round arch.','In der Ecke zwischen Nordflügel und Wohnhaus hängt eine Galerie. Ihre weiße Brüstung ruht auf Reihen von Kragsteinen über einem Rundbogen.']),()=>{
    const f=t.house(-13,-6,9.8,6.3,-6,4.8,{eaves:false,faces:['s'],win:{s:[[-1.8,[-6],1.5,2.5,white],[2.2,[-6],1.4,1.7,w],[2.6,[-2.2],.7,1,small],[2.1,[-.3,1.6],.9,1.7,white],[2.4,[5.8],1.4,1.8,w],[-1,[-1.6],.8,1.8,w],[-1.8,[3],1.6,2.3,white],[-.4,[6.8],.8,1.1,w]],n:[[-1.6,[-6.4,-3,2,6],1.3,2.1,w],[2.8,[-5,0,4,8],.6,.8,small]]}});t.teeth(f.s,-1.8,4.6,{at:[22.8]});t.roof(-13,-6,9.8,6.3,4.8,12.4,{along:'u',ends:[.01,0],over:.35});for(const u of [-5,2.6])t.dormer(f.s,u,5.8,{w:1.9,h:1.8,rise:2.6,out:-1,stone:false,ink:'#8a9099',light:'mullion',glass:1.2});for(const u of [-1,5])t.dormer(f.n,u,5.6,{w:1.9,h:1.9,rise:2.4,out:-.9,stone:false,ink:'#767c86',light:'mullion',glass:1.2})
    for(const [u,y] of [[-9,14.6],[1.7,14.8],[9.2,15.4]])t.flue(u,-.6,.9,1.3,10.6,y);t.house(9.8,-5.6,14.2,5.2,-6,3.6,{eaves:false,win:{s:[[-1,[12],.7,1.5,w],[1.2,[12],.7,1.2,w]]}});t.roof(9.8,-5.6,14.2,5.2,3.6,9.4,{along:'u',ends:[.01,4.3],over:.3})
    const a=H.P(28.6,5.3),b=N.P(-7.2,6.2),c=H.P(33,2),g=t.face(a,b);k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([a,b,c],2.3,4.9,{top:[SHEET,SLATE]}));loose(TRIM,PLAIN,()=>{const n=Math.round(g.long/.62);for(let i=0;i<n;i++){const u=(i+.5)*g.long/n;block(g,u-.13,u+.13,1.9,2.35,.34);block(g,u-.13,u+.13,1.55,1.9,.17)}block(g,0,g.long,2.3,2.55,.42);block(g,0,g.long,4.7,4.95,.3);block(g,0,g.long,1.4,1.6,.06,-.5);t.m.arch(g,g.long/2,.1,.1,1.55,.34,.06,12);for(const q of [-1,1])block(g,g.long/2+q*1.72-.17,g.long/2+q*1.72+.17,-2.2,.1,.06,-.4)})
  })
}

function gate(k,t,r,ground){
  k.using(story(['Gatehouse','Torhaus'],['A bridge over the water leads to the gatehouse in the north-east.','Eine Brücke über das Wasser führt zum Torhaus im Nordosten.']),()=>{
    const f=t.house(-4.6,-2.9,4.6,2.9,-6,6.4,{eaves:false,win:{e:[[-1.8,[0],2.6,3.6,{style:'gate',edge:.3,sill:false}],[3.2,[0],1,1.7,w]],w:[[-1.8,[0],2.6,3.6,{style:'gate',edge:.3,sill:false}],[3.2,[0],1,1.7,w]],s:[[2.8,[-1.5,2],.8,1.3,w]],n:[[2.8,[1],.8,1.3,w]]}});for(const n of ['e','w'])t.teeth(f[n],-1.6,6.2);t.roof(-4.6,-2.9,4.6,2.9,6.4,11,{along:'u',ends:[2.6,2.6],over:.3});t.flue(-1.4,-3.2,1.5,.9,-1,13.4)
    t.house(-9.4,-6.6,-4.4,-1.6,-6,4,{eaves:false,win:{w:[[-.6,[-4],.9,1.4,w]]}});t.roof(-9.4,-6.6,-4.4,-1.6,4,9.6,{along:'v',ends:[0,0],over:.2})
    k.using({ink:'#8b7c69',kind:WOOD},()=>{const q=(u,v)=>G.P(u,v);k.solid([q(4.5,-1.5),q(17.5,-1.5),q(17.5,1.5),q(4.5,1.5)],-2.1,-1.8);for(const v of [-1.45,1.45]){const A=(u,y)=>{const [x,z]=q(u,v);return [x,y,z]};k.beam(A(4.6,-.8),A(17.5,-.8),.09,.09);k.beam(A(4.6,-1.25),A(17.5,-1.25),.07,.07);for(let u=4.8;u<17.6;u+=2.1)k.beam(A(u,-6),A(u,-.75),.14,.14)}})
    r.wall(strip([[2.4,-73.4],[7,-73],[13,-66.4],[18.4,-61]],1),[[3,-73,4.6],[7,-73,4.2],[11,-68,.8],[14,-65,.4],[18.4,-61,5]],{rag:.5,seed:21});r.line([25,-51],[30,-41],1,1.2,{rag:.8,seed:22});const [x,z]=[4,-73.2],b=[[x-1.1,z-1.1],[x+1.1,z-1.1],[x+1.1,z+1.1],[x-1.1,z+1.1]];k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([...b].reverse(),4,6.4,{openings:[]}));k.using({ink:SHEET,kind:SLATE},()=>k.cone(x,z,1.9,.05,6.4,8.6,4))
  })
}

/** Round tower with an open, broken rim. */
const drum=(k,r,x,z,q,y1,seed,windows=[])=>{k.using({ink:GREY,kind:RUBBLE},()=>{k.cone(x,z,q+.9,q+.05,-7.5,-3.6,28);k.cone(x,z,q-1,q-1,y1-2.4,y1-1.6,24)});r.wall(round(x,z,q,28),y1,{inner:[round(x,z,q-1.1,22)],foot:-6,rag:.35,step:1.1,seed,windows:[...windows,...[20,75,130,185,240,300].map(b=>[x+Math.sin(b/57.3)*q,z-Math.cos(b/57.3)*q,y1-1.3,.6,.7])]})}

function east(k,e,l,s,r){
  const roof={ink:'#6b7079',over:.35}
  k.using(story(['Eastern range','Ostflügel'],['Stables, barns and the guards lay under one roof of slate, more than eighty metres long. A wide arch with a carved band above it opens to the court.','Ställe, Scheunen und die Wache lagen unter einem einzigen, über achtzig Meter langen Schieferdach. Ein breiter Bogen mit geschnitztem Band darüber öffnet sich zum Hof.']),()=>{
    const f=e.house(-6,-17.6,6,23.6,-6,4.9,{eaves:false,win:{w:[[2.6,[-14,-8,-1.6,3],.7,.8,small],[-.2,[-11,-4,1],.7,.9,small],[-1.4,[-13.6,-6.6,4.4],1.1,2.4,{style:'arch',back:'door',edge:.26,sill:false}],[1,[15],.8,1,small],[-1.2,[17.4],1,2,{style:'arch',back:'door',edge:.24,sill:false}]],e:[[1.4,[-12,-4,6,14],.7,1.3,small]],n:[[1.6,[0],1.2,1.7,w],[-1,[-2],1,1.8,w]]}});e.roof(-6,-17.6,6,23.6,4.9,14.2,{...roof,along:'v',ends:[0,.01]})
    const g=l.house(-5.6,-17,5.6,24.6,-6,6.4,{eaves:false,win:{w:[[.5,[-10.6],5.6,3.7,{style:'gate',edge:.4,sill:false}],[4.9,[-15,-6.6],1,1,w],[3.4,[-3,5],1.9,2,w],[1.6,[2,8],.6,.7,small],[1,[11],2.5,3.8,{style:'gate',back:'door',edge:.3,sill:false}],[1.8,[14.4],.6,.7,small],[2,[16],1.1,1.7,w]],e:[[.4,[13.6],.7,1.9,w],[-2.2,[13.6],.7,1.6,w],[.8,[15.6],.7,1.6,w],[1.6,[-10,0],.6,1.2,small]]}});l.roof(-5.6,-17,5.6,24.6,6.4,14.6,{...roof,along:'v',ends:[.01,.01]})
    const c=g.w.c(-10.6);l.loose(TRIM,PLAIN,()=>{l.block(g.w,c-3.4,c+3.4,4.45,5.35,.1);for(let i=0;i<13;i++){const [x,y,z]=l.spot(g.w,c-3+i*.5,.12,4.9);k.cone(x,z,.16,.2,y-.24,y+.2,6)}l.m.arch(g.w,c,3.5,3.5,2.9,.3,.12,10,40,140)});for(const [m,u,v,y] of [[l,0,-9.5,17.4],[l,0,13.6,16],[e,0,-7,15.6],[e,1.6,8.4,15.8]])m.flue(u,v,.9,1.1,13,y)
    // Stair turret with a pointed roof and the ibis on its weather vane.
    const [x,z]=L.P(-6.3,17.8);k.using({ink:WALL,kind:RUBBLE},()=>k.cone(x,z,1.7,1.7,-.5,9.4,8));l.loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,q=1.72;for(let y=.9;y<9;y+=.9)k.cone(x+Math.sin(a)*q*.97,z-Math.cos(a)*q*.97,.2,.2,y,y+.44,4)}k.cone(x,z,1.75,1.95,9,9.4,8)});for(const y of [2.2,4.4,6.8]){const a=l.face(...[-.7,.7].map(d=>[x-1.62+d*.2,z+d*.9]));l.loose('#39424a',GLASS,()=>l.block(l.face([x-1.62,z-.3],[x-1.62,z+.3]),.05,.55,y,y+1,.03,-.2))}k.using({ink:SHEET,kind:SLATE},()=>{k.cone(x,z,2.3,1.25,9.3,11.2,8);k.cone(x,z,1.25,.06,11.2,16,8)});l.m.finial(x,15.8,z,2)
  })
  k.using(story(['Southern wing','Südflügel'],['The southern wing stands beside the old entrance from the village.','Der Südflügel steht neben dem alten Eingang vom Dorf her.']),()=>{
    const f=s.house(-10,-6.2,11,6,-6,6.8,{eaves:false,win:{n:[[1.6,[-8],1.6,2.8,{style:'gate',back:'door',edge:.28,sill:false}],[1.6,[-3.4],1.1,2.3,{style:'arch',back:'door',edge:.24,sill:false}],[1.6,[1.6],2.3,3.2,{style:'gate',back:'door',edge:.28,sill:false}],[4.6,[-6,-1],.7,1.3,small]],s:[[1.6,[-6,0,6],.6,1.2,small]],w:[[4,[1],.9,1.5,w]]}});s.teeth(f.w,1,6.6);s.roof(-10,-6.2,11,6,6.8,14.4,{over:.3,along:'u',ends:[0,.01]})
  })
  k.using(story(['Towers on the moat','Türme am Graben'],['Round towers of slate stone guard the enclosure on all sides. Their rims are broken, their roofs are gone.','Rundtürme aus Schiefer schützen die Umfassung auf allen Seiten. Ihre Mauerkronen sind zerbrochen, ihre Dächer verschwunden.']),()=>{
    drum(k,r,12,54.6,5.7,11.4,31);drum(k,r,27.4,8.2,5,11,32);drum(k,r,33.2,-36.2,5.4,10.4,33);drum(k,r,-28.2,-75.6,5,8.6,34);s.flue(8.6,4.6,1,1.3,9,16.6);k.using({ink:GREY,kind:RUBBLE},()=>k.solid(E.box(4,18,8.4,22.4),-6,6.5,{}))
  })
}

function walls(k,t,r,ground){
  k.using(story(['Curtain walls','Ringmauern'],['High walls tie the keep on its mound to the house and to the southern wing.','Hohe Mauern verbinden den Wohnturm auf seinem Hügel mit dem Wohnhaus und dem Südflügel.']),()=>{
    r.wall(strip([[-64,-.5],[-59,-11],[-54.6,-21]],1.6),[[-64,-1,12],[-61.5,-6,8.6],[-58,-13,7],[-55,-20,7.4]],{rag:.5,seed:41});r.wall(strip([[-58,14.6],[-46,22],[-36,28.6],[-19.4,39.8]],1.5),[[-58,15,11],[-52,18,8.8],[-40,26,7],[-30,33,7.6],[-20,40,8.4]],{rag:.5,seed:42});r.line([-14,42.4],[-9.6,43.4],1.2,6,{rag:.3,seed:43})
  })
  // Flower beds of the court.
  for(const [a,b,seed] of [[[-28,8],[-3,2],1],[[-19,24],[0,16],2],[[-29,-4],[-9,-11],3]])for(let i=0;i<70;i++){const q=i/69,x=a[0]+(b[0]-a[0])*q+Math.sin(i*7.1+seed)*.7,z=a[1]+(b[1]-a[1])*q+Math.cos(i*4.3)*.7,y=ground(x,z);t.loose(['#5f7f45','#c09a55','#a58aa5','#6f8d50','#66864a'][(i*3+seed)%5],LEAVES,()=>k.cone(x,z,.42,.24,y-.1,y+.4+.12*Math.sin(i),5))}
}

export const castle=surveyed({
  id:'plessismace',name:['Château du Plessis-Macé','Schloss Le Plessis-Macé'],place:['Longuenée-en-Anjou, France','Longuenée-en-Anjou, Frankreich'],spot:[-.6756,47.5446],zero:78,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(BARE),level:[[[[-68,-5],[-54,-4],[-50,14],[-61,17]],(x,z,y)=>Math.min(y,.8)],[[[-88,2],[-66,-6],[-60,12],[-58,19],[-66,28],[-82,28]],(x,z,y)=>Math.min(y,3.9)]],
  look:{loose:true,wall:['#d8ccb4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, trees and houses come from the laser survey of the French mapping agency, and so do the outlines and heights of all buildings. The keep, the court with house and chapel, the eastern range and the towers are drawn by hand after photographs. The northern outer sides, the gatehouse and the inside of the keep are partly estimated.','Boden, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen aller Gebäude. Der Wohnturm, der Hof mit Wohnhaus und Kapelle, der Ostflügel und die Türme sind von Hand nach Fotografien gezeichnet. Die nördlichen Außenseiten, das Torhaus und das Innere des Wohnturms sind teils geschätzt.'],
  stages:[[2026,['Today','Heute'],['The ruined keep on its mound, and the inhabited buildings around the court.','Der verfallene Wohnturm auf seinem Hügel und die erhaltenen Gebäude um den Hof.']]],
  mini:{view:[[-22,-4,-4],140,34,262],foot:-6},table:[-24,-10,78,140],home:[[-44,5,-12],134,15,84],cover:[[-47,7,-12],136,11,72],
  sights:[[['Keep from the court','Wohnturm vom Hof'],[-61,10,6],D.bear(90),6,40],[['Keep from the south','Wohnturm von Süden'],[-70,9,12],D.bear(192),1,56],[['House and chapel','Wohnhaus und Kapelle'],[-32,4,-32],158,6,52],[['Eastern range','Ostflügel'],[10,5,26],264,7,50],[['Towers on the moat','Türme am Graben'],[18,3,34],118,13,62],[['From above','Von oben'],[-24,0,-10],150,52,170]],
  story:[['A first castle of earth and wood was built here in the 11th century, probably by a lord named Macé. A keep of stone followed on the same mound.','Eine erste Burg aus Erde und Holz entstand hier im 11. Jahrhundert, wohl durch einen Herrn namens Macé. Auf demselben Hügel folgte ein Wohnturm aus Stein.'],
    ['After the Hundred Years’ War the castle lay in ruins. Louis de Beaumont rebuilt it in late Gothic style. King Louis XI was his guest in 1472, and later Charles VIII and Francis I came too.','Nach dem Hundertjährigen Krieg lag die Burg in Trümmern. Louis de Beaumont baute sie im Stil der Spätgotik neu auf. König Ludwig XI. war 1472 sein Gast, später kamen auch Karl VIII. und Franz I.'],
    ['The du Bellay family followed in 1510. By 1908 the castle was dilapidated, and Charles-Victor Langlois began to restore it. The department has owned it since 1967, and plays are performed in the court in summer.','1510 folgte die Familie du Bellay. Bis 1908 war das Schloss verfallen, dann begann Charles-Victor Langlois, es wiederherzustellen. Seit 1967 gehört es dem Département, und im Sommer wird im Hof Theater gespielt.']],
  sources:[['castles.nl: Plessis-Macé Castle','https://castles.nl/plessis-mace-castle'],['French Ministry of Culture, Mérimée PA00109231','https://pop.culture.gouv.fr/notice/merimee/PA00109231'],['Destination Angers: Plessis-Macé castle','https://www.destination-angers.com/en/offers/plessis-mace-castle-longuenee-en-anjou-en-1617174/']]
})
