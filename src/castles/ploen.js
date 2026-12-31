import {inValley} from './valley.js'
import text from './towns/ploen.js'
import {townOf} from './town.js'
import {lakes} from './nordic.js'
import {askew,axes,wings} from './wings.js'
import {carpenter,spot} from './timber.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,SLATE,TILES,TURF,WOOD} from './kit.js'

// Drawn by hand after photographs from the ground and the air; plan after OpenStreetMap. Heights come from a camera solved on an aerial photograph
// with that plan. Axes of the palace: u along the main wing to the east, v out of its court to the lake. Heights are metres over the court.
const WALL='#f0f1ef',STONE='#8b8580',ROOF='#525b66',BROWN='#5c493f',TRIM='#dcdcd6',SASH='#f6f6f2',DARK='#48515c',BRICK='#8d5d4e',GREEN='#6b8f44',HEDGE='#48682f',COBBLE='#a08d7d',GRAVEL='#b9a48c',WATERS=-19.4
const C=.907,S=.422,L=askew(C,S),{W,box}=axes(L),own=(x,z)=>[x*C-z*S,z*C+x*S]
/** The rows of windows, and the middles of the five gables on the court and on the back. */
const ROWS=[1.9,5.7,9.6],COURT=[-22.9,-11.8,-.7,10.4,21.5],BACK=[-18.6,-7.9,2.5,12.9,23.3],EAVE=12.9,TOP=22.2

function more(k,ground,p){
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:ROOF,bar:SASH}),{loose,block,arch}=m
  const {item,solid,wall,plane,tube,ridge,bell,vane,band,win}=wings(k,m,L,{wall:WALL,trim:'#e4e5e1',tile:ROOF,slate:ROOF,copper:DARK,casement:SASH,door:'#5f6266',chimney:WALL,kind:PLASTER})
  const slate=(list,P=L)=>plane(list,ROOF,SLATE,P),light=(f,c,y,h=1.95,o)=>win(f,c,y,h,{n:1,w:1.22,cross:true,lead:false,deep:.2,...o}),row=(f,list,y,h,o)=>list.flatMap(c=>light(f,c,y,h,o))
  /** The edge of the roof with its cornice, left out where gables [middle, half its width] rise from the wall. */
  const eaves=(f,gables=[])=>{let a=-.45;for(const [c,h] of [...gables].sort((p,q)=>p[0]-q[0]).concat([[f.long+9.45,9]])){const b=c-h;if(b>a+.1){loose(TRIM,PLAIN,()=>{block(f,a+.35,b-(h===9?.35:0),EAVE-.62,EAVE-.42,.12);block(f,a,b,EAVE-.44,EAVE-.24,.4)});slate([[a,.62,EAVE-.3],[b,.62,EAVE-.3],[b,-.1,EAVE+.12],[a,-.1,EAVE+.12]],(u,d)=>f.at(u,d))}a=c+h}},pipe=(f,c,y0,y1)=>loose('#d3d5d3',PLAIN,()=>block(f,c-.06,c+.06,y0,y1,.18,.05))
  /** White wall over a foot of granite blocks. */
  const front=(f,ops,{y0=-1,foot=1.1,top=EAVE,low=[],gables=[]}={})=>{wall(f,foot,top,ops);wall(f,y0,foot,low,STONE,ASHLAR);band(f,foot-.1,{h:.16,o:.1,ink:STONE});eaves(f,gables)}
  /** A gable over a front: middle c on the face, half its width, foot and tip; the roof runs back over the slope behind it. rise: metres the big roof gains for each metre. */
  function gable(f,c,half,foot,tip,rise,{ops=[],three=false,out=.02}={}){
    const g=f.part(c-half,c+half,out);wall(g,EAVE-.6,[[0,EAVE-.6],[2*half,EAVE-.6],[2*half,foot],[half,tip],[0,foot]],[...(three?[-.86,0,.86].flatMap(q=>win(g,half+q,13.1,1.6,{n:1,w:.66,lead:false,deep:.2})):light(g,half,13.35,1.75,{w:1.1})),...ops])
    const back=y=>-(y-EAVE)/rise-.5,q=(a,d,y)=>spot(g,half+a,d,y);k.using({ink:ROOF,kind:SLATE,loose:'roof'},()=>{for(const e of [-1,1]){const list=[q(e*(half+.3),.35,foot-.25),q(0,.35,tip+.1),q(0,back(tip+.1),tip+.1),q(e*(half+.3),back(foot),foot-.25)];k.polygon(e<0?list:[...list].reverse())}})
    loose(TRIM,PLAIN,()=>{for(const e of [-1,1])k.beam(q(e*(half+.2),.2,foot-.32),q(0,.2,tip-.02),.32,.24)});loose(DARK,PLAIN,()=>k.beam(q(0,.4,tip+.1),q(0,.4,tip+.8),.09))}
  /** A small dormer of slate with a white window. */
  const lucarne=(f,c,y,o,rise,w=1.5,h=1.35)=>{const g=f.part(c-w/2,c+w/2,-o),q=(a,d,t)=>spot(g,w/2+a,d,y+t),far=t=>-t/rise-.2;loose(ROOF,WOOD,()=>block(g,0,w,y-.6,y+h,0,-h/rise));loose('#3a434b',GLASS,()=>k.quad(q(-w*.3,.03,.2),q(w*.3,.03,.2),q(w*.3,.03,h-.15),q(-w*.3,.03,h-.15)));loose(SASH,PLAIN,()=>{for(const a of [-.33,0,.33])block(g,w/2+w*a-.05,w/2+w*a+.05,y+.15,y+h-.1,.07);for(const t of [.14,h*.6,h-.2])block(g,w*.17,w*.83,y+t,y+t+.08,.07)})
    loose(ROOF,PLAIN,()=>{const t=h+w*.42,e=w/2+.2;k.quad(q(-e,.25,h-.05),q(0,.25,t),q(0,far(t),t),q(-e,far(h),h-.05));k.quad(q(e,.25,h-.05),q(e,far(h),h-.05),q(0,far(t),t),q(0,.25,t));k.polygon([q(-e,.23,h-.05),q(e,.23,h-.05),q(0,.23,t)])})}
  const stack=(u,v,y=TOP-1.4,h=2.7,a=.62,b=.5)=>{solid(WALL,PLASTER,box(u-a,u+a,v-b,v+b),y,y+h);loose(TRIM,PLAIN,()=>k.solid(box(u-a-.1,u+a+.1,v-b-.1,v+b+.1),y+h-.35,y+h-.15));loose('#3f4145',PLAIN,()=>k.solid(box(u-a+.15,u+a-.15,v-b+.12,v+b-.12),y+h,y+h+.12))}

  const lid=(q,y,ink,kind,low=.5)=>k.using({ink,kind,loose:true},()=>k.solid(q,y-low,y,{under:false})),at=(...list)=>list.map(q=>L(...q))
  const oval=(a,b,o)=>Array.from({length:40},(_,i)=>L(.7+Math.cos(i*.15708)*(a+o),6.9+Math.sin(i*.15708)*(b+o)))

  item(['Main wing','Hauptflügel'],['The palace was built from 1633 to 1636, during the Thirty Years’ War. Five gables line the court. The walls are of brick under white paint.','Das Schloss entstand von 1633 bis 1636, mitten im Dreißigjährigen Krieg. Fünf Giebel säumen den Hof. Die Mauern sind aus Backstein unter weißer Farbe.'],main)
  item(['Lanterns','Dachreiter'],['Two open turrets ride on the ridge of the main wing.','Zwei offene Türmchen sitzen auf dem First des Hauptflügels.'],()=>{for(const u of [-28.8,27.5])lantern(u)})
  item(['West wing','Westflügel'],['The wing towards the park, with a round stair turret under a curved hood.','Der Flügel zum Park, mit einem runden Treppentürmchen unter geschweifter Haube.'],()=>{side(-1);const q=L(-43.7,14.1);turret(q,1.85,2.15,10.9,14.4,0);loose(DARK,PLAIN,()=>{});bell(q,[[2.6,14.35],[2.15,14.9],[2.25,15.7],[1.75,16.7],[.95,17.3],[.85,17.6]],DARK,16);k.using({ink:'#c9ccca',kind:PLAIN,loose:true},()=>k.solid(arc(...q,.72,22.5,382.5,8),17.5,18.7));bell(q,[[1.05,18.6],[1.15,19.2],[.75,20],[.2,20.7],[.1,21.6]],DARK,12);vane(q,21.6,2.8)})
  item(['East wing','Ostflügel'],['The wing towards the town. A slender turret with a spire stands at its outer side.','Der Flügel zur Stadt. An seiner Außenseite steht ein schlankes Türmchen mit Spitze.'],()=>{side(1);const q=L(45.4,16.8);turret(q,1.6,1.9,9.8,12.9,-5.5);loose(WALL,PLAIN,()=>{for(const [x,z] of arc(...q,1.75,22.5,382.5,8))k.solid(arc(x,z,.24,0,360,4),12.9,13.9)});bell(q,[[1.7,13.1],[1.25,14],[.8,15.6],[.12,19.2]],'#4a5f73',8);vane(q,19,1.4)})
  item(['Court and ramp','Hof und Rampe'],['A ramp climbs the granite wall of the terrace to the court, which opens to the lake.','Eine Rampe führt an der Granitmauer der Terrasse hinauf zum Hof, der sich zum See öffnet.'],court)
  item(['Gatekeeper’s house','Pförtnerhaus'],['The small house at the foot of the ramp was built in 1895.','Das kleine Haus am Fuß der Rampe wurde 1895 gebaut.'],gatehouse)
  item(['Terrace','Terrasse'],['Clipped lime trees and a wide walk above the Great Plön Lake.','Geschnittene Linden und ein breiter Weg über dem Großen Plöner See.'],terrace)

  function main(){
    // The court side: fifteen axes, two portals, five gables side by side.
    const f=W('s',-27.4,29.5,-6.9),q=Array.from({length:15},(_,i)=>f.of(-26.6+i*3.7)),doors=[7,14]
    front(f,[...ROWS.flatMap((y,j)=>q.flatMap((c,i)=>!j&&(doors.includes(i)||!i)?[]:light(f,c,y))),...doors.map(i=>[f.at(q[i]),1.1,'round',1.9,2.7,.55,'door']),[f.at(q[0]),1.1,'round',1.7,2.4,1,'dark']],{gables:COURT.map(u=>[f.of(u),5.5]),low:[...doors.map(i=>[f.at(q[i]),.25,'rect',1.9,.84,.55,'door']),[f.at(q[0]),.02,'rect',1.7,1.05,1,'dark']]})
    for(const i of doors)loose(TRIM,PLAIN,()=>{const c=q[i];for(const e of [-1,1]){block(f,c+e*1.25-.22,c+e*1.25+.22,.2,3.9,.22);block(f,c+e*1.25-.28,c+e*1.25+.28,3.9,4.15,.3)}block(f,c-1.6,c+1.6,4.15,4.45,.28);block(f,c-1.75,c+1.75,4.45,4.65,.42);arch(f,c,1.1,2.7,.98,.26,.14,10);for(let j=0;j<2;j++)k.solid(box(-27.4+c-2+j*.35,-27.4+c+2-j*.35,-6.9,-5.5-j*.4),-.2,.13+j*.13)})
    for(const u of COURT){gable(f,f.of(u),5.5,14.1,20.1,1.19);pipe(f,f.of(u)-5.55,.1,13.8)}pipe(f,f.of(27.05),.1,13.4)
    loose(TRIM,PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>spot(f,f.of(-.7)+Math.cos(i*.349)*.62,.09,17.4+Math.sin(i*.349)*.62))));loose('#41464a',PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>spot(f,f.of(-.7)+Math.cos(i*.349)*.5,.11,17.4+Math.sin(i*.349)*.5))))
    for(const u of [-17.3,15.9])lucarne(f,f.of(u),14.7,1.4,1.19)
    // The back to the town, with two bays of three sides.
    const n=W('n',-42,44.6,-21.5),axis=[...BACK.flatMap(u=>[u-3.6,u,u+3.6]),29.9,38.2,41.9,-24.9,-33.7,-37.6].map(n.of)
    front(n,[...ROWS.slice(1).flatMap(y=>row(n,axis,y)),...row(n,axis,1,2.9)],{y0:-3,foot:.4,gables:BACK.map(u=>[n.of(u),5.35]).concat([34,-29.3].map(u=>[n.of(u),4.6]))})
    for(const u of BACK)gable(n,n.of(u),5.35,14,20,1.19)
    for(const u of [34,-29.3]){const c=n.of(u),A=(a,d)=>{const [x,,z]=spot(n,c+a,d,0);return [x,z]},r=[[-2,0],[-1.15,1.5],[1.15,1.5],[2,0]].map(q=>A(...q));for(let i=0;i<3;i++){const a=r[i],b=r[i+1],g=axisFace(a,b,A(0,0));wall(g,-3,14.6,[...ROWS,13].flatMap((y,j)=>light(g,g.long/2,j?y-(j===3?.4:0):1,j===3?1.3:j?1.95:2.9,{w:i===1?1.35:.8})));band(g,14.4,{h:.3,o:.25})}
      k.using({ink:ROOF,kind:SLATE,loose:'roof'},()=>{const e=[[-2.3,-.2],[-1.3,1.8],[1.3,1.8],[2.3,-.2]].map(q=>A(...q)),t=[...A(0,-.6)];for(let i=0;i<3;i++){const [a,b]=[e[i],e[i+1]],list=[[a[0],14.65,a[1]],[b[0],14.65,b[1]],[t[0],18.6,t[1]]],up=(list[1][2]-list[0][2])*(t[0]-list[0][0])-(list[1][0]-list[0][0])*(t[1]-list[0][2]);k.polygon(up>0?list:list.reverse())}})
      gable(n,c,4.6,14,19,1.19)}
    for(const u of [40.2,17.8,-13.3,-35.4])lucarne(n,n.of(u),14.3,1.1,1.19,1.7,1.5);for(const u of [44.4,28.7,7.7,-2.7,-13.3,-23.9,-41.8])pipe(n,n.of(u),-.8,12.4)
    // Roofs of the main wing.
    slate([[-42,-21.5,EAVE],[44.6,-21.5,EAVE],[37.1,-14.2,TOP],[-34.7,-14.2,TOP]]);slate([[-27.4,-6.9,EAVE],[29.5,-6.9,EAVE],[37.1,-14.2,TOP],[-34.7,-14.2,TOP]]);ridge([-34.7,-14.2],[37.1,-14.2],TOP,L,'#42484f')
    for(const u of [-19.4,-15.4,14.5,18.4])stack(u,-14.2)
  }
  function axisFace(a,b,mid){const g=axes((x,z)=>[x,z],a,[b[1]-a[1],-(b[0]-a[0])]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=g.W('s',0,l,0),t=g.W('n',0,l,0),o=[(a[0]+b[0])/2-mid[0],(a[1]+b[1])/2-mid[1]],on=h=>{const [x,z]=h.at(0),[x1,z1]=h.at(h.long);return Math.min(Math.hypot(x-a[0],z-a[1])+Math.hypot(x1-b[0],z1-b[1]),Math.hypot(x-b[0],z-b[1])+Math.hypot(x1-a[0],z1-a[1]))<.01},all=[f,t,g.W('s',-l,0,0),g.W('n',-l,0,0)].filter(on);return all.find(h=>h.n[0]*o[0]+h.n[1]*o[1]>0)}

  function lantern(u){
    const q=L(u,-14.2),r=(s,o=22.5)=>arc(...q,s,o,360+o,8),lad=(ink,draw)=>k.using({ink,kind:PLAIN,loose:true},draw)
    k.using({ink:BROWN,kind:WOOD,loose:true},()=>{k.solid(r(1.95),19.4,23.6);k.solid(r(2.2),23.5,23.8);k.solid(r(2.2),27.1,27.5)})
    lad('#6d584a',()=>{const o=r(1.8);for(let i=0;i<8;i++){const [A,B]=[o[i],o[(i+1)%8]];k.beam([A[0],23.7,A[1]],[B[0]*0+A[0],27.2,A[1]],.26,.26);k.beam([A[0],24.6,A[1]],[B[0],24.6,B[1]],.08,.1);for(let j=0;j<6;j++){const g=t=>[A[0]+(B[0]-A[0])*t/6,26.4+Math.sin(t/6*Math.PI)*.6,A[1]+(B[1]-A[1])*t/6];k.beam(g(j),g(j+1),.14,.16)}for(const t of [.33,.66])k.cone(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,.05,.05,23.8,24.6,5)}});lad('#4a4a44',()=>{k.cone(...q,.6,.75,25,25.7,10);k.cone(...q,.2,.6,25.7,26.2,10)})
    bell(q,[[2.65,27.45],[2.3,27.9],[2.2,28.6],[1.85,29.3],[1.2,29.9],[.8,30.1]],BROWN,16)
    k.using({ink:'#6d584a',kind:PLAIN,loose:true},()=>{k.solid(r(.85),30,30.4);for(const [x,z] of r(.62))k.beam([x,30.3,z],[x,31.9,z],.13,.13);k.solid(r(.85),31.8,32.1)});bell(q,[[.95,32],[.9,32.5],[.6,33.1],[.18,33.5],[.12,34.3]],BROWN,12);vane(q,34.2,3)}

  function turret(q,r,R,y1,y2,y0){k.using({ink:WALL,kind:PLASTER},()=>{tube(q,r,16,y0-1,y1+.1,{openings:[60,150,240,330].flatMap(a=>[y0+2.4,y0+5.6,y0+8.8].filter(y=>y<y1-1.6).map(y=>[a,y,'rect',.42,1.2,.3,'pane']))});k.cone(...q,r,R,y1-.7,y1,16);k.solid(arc(...q,R,22.5,382.5,8),y1,y2,{openings:Array.from({length:8},(_,i)=>[i*45+45,y1+.9,'rect',.7,1.5,.25,'pane'])})});loose(TRIM,PLAIN,()=>{k.solid(arc(...q,R+.16,22.5,382.5,8),y1-.05,y1+.2);k.solid(arc(...q,R+.25,22.5,382.5,8),y2-.2,y2+.05)});loose(STONE,PLAIN,()=>k.cone(...q,r+.14,r+.06,y0-1,y0+.5,16))}

  /** The two side wings; s: -1 west, 1 east. */
  function side(s){
    const [uo,ui,ur,eo,ei]=s<0?[-42,-27.4,-34.7,-42,-27.4]:[44.6,29.5,37.1,44.6,29.5]
    const g=W('s',Math.min(uo,ui),Math.max(uo,ui),21.9),mid=g.of(ur),q=[mid-3.75,mid,mid+3.75]
    if(s<0){wall(g,1.1,EAVE,ROWS.flatMap(y=>row(g,q,y-.2,2.05)));wall(g,-6,1.1,[...row(g,[q[0],q[2]],-2.6,2.3),[g.at(q[1]),-4.95,'rect',1.7,3,.4,'door'],...[]],STONE,ASHLAR)}
    // In the east tall windows reach through the foot of stone.
    else{wall(g,4.2,EAVE,ROWS.slice(1).flatMap(y=>row(g,q,y,2.05)));wall(g,-6,4.2,row(g,q,-.6,4.4,{w:1.35}));loose(STONE,ASHLAR,()=>{for(const [a,b] of [[0,q[0]-.95],[q[0]+.95,q[1]-.95],[q[1]+.95,q[2]-.95],[q[2]+.95,g.long]])block(g,a,b,-6,1.1,.09);block(g,0,g.long,-6,-.9,.09)})}
    band(g,1.05,{h:.16,o:.1,ink:STONE});eaves(g,[[mid,5.6]]);gable(g,mid,5.6,13.3,18.8,1.02,{three:true})
    const c=W(s<0?'e':'w',-6.9,21.9,ui),list=[-4.8,-.8,3.3,7.4,11.5,15.6,19.6].map(c.of);front(c,ROWS.flatMap(y=>row(c,list,y)),{gables:[-.8,11.5].map(v=>[c.of(v),4.4])});for(const v of [-.8,11.5])gable(c,c.of(v),4.4,13.4,18,1.27,{three:true});lucarne(c,c.of(5.4),14.2,1,1.27,1.3,1.2);pipe(c,c.of(5.4),.1,12.4);pipe(c,c.of(17.6),.1,12.4)
    const o=W(s<0?'w':'e',-21.5,21.9,uo),lo=[-18.5,-14.4,-10.3,-6.2,-2.1,2,6,10,...(s<0?[18.4]:[19.6])].map(o.of);front(o,ROWS.flatMap((y,j)=>row(o,lo,j||s<0?y:.6,j||s<0?1.95:3.2)),{y0:s<0?-6:-8,foot:s<0?1.1:.3,gables:[-10.3,2,s<0?9.6:11.6].map(v=>[o.of(v),4.1])});for(const v of [-10.3,2,s<0?9.6:11.6])gable(o,o.of(v),4.1,13.3,17.8,1.27,{three:true});for(const v of [-4.2,-16.6])pipe(o,o.of(v),-1,12.4)
    // Corners of granite are left out; the roof is hipped at both ends.
    slate([[eo,21.9,EAVE],[eo,-21.5,EAVE],[ur,-14.2,TOP],[ur,13.2,TOP]]);slate([[ei,21.9,EAVE],[ei,-6.9,EAVE],[ur,-14.2,TOP],[ur,13.2,TOP]]);slate([[eo,21.9,EAVE],[ei,21.9,EAVE],[ur,13.2,TOP]]);ridge([ur,-14.2],[ur,13.2],TOP,L,'#42484f')
    for(const v of s<0?[-12.4,-8.4,-4,1.5,11.2]:[-15.6,-11,-6,-1.4,10.8])stack(ur+(v>8?s*.9:0),v,TOP-1.6,2.6,.5,.62)
  }

  function court(){
    lid(box(-27.4,29.5,-6.9,22.7),.02,COBBLE,PAVING,6);const f=W('s',-27.4,29.5,22.75),mid=.8
    wall(f,-6,.02,[],STONE,ASHLAR);loose(BRICK,PLAIN,()=>{for(const [a,b] of [[-27.3,-8.2],[9.6,29.4]])k.solid(box(a,b,22.2,22.85),0,1)});loose(STONE,PLAIN,()=>{for(const [a,b] of [[-27.3,-8.2],[9.6,29.4]])k.solid(box(a,b,22.1,22.95),1,1.12)})
    // The ramp: up from both ends, with niches in its outer wall.
    const g=W('s',-28.5,34,28.2),q=u=>g.of(u),top=[[-28.5,-5],[-8,-.1],[9.4,-.1],[34,-5]],deep=-6
    wall(g,deep,[[0,deep],[g.long,deep],[g.long,-4.9],[q(9.4),.1],[q(-8),.1],[0,-4.9]],[-5.6,-.9,4.2,9].map(u=>[g.at(q(u)),-4.95,'round',1,1.8,.7,'dark']),STONE,ASHLAR);loose('#a5603f',PLAIN,()=>{for(const u of [-5.6,-.9,4.2,9])arch(g,q(u),-4.95,-3.65,.5,.22,.05,8)})
    k.using({ink:COBBLE,kind:PAVING,loose:true},()=>{for(let i=0;i<3;i++){const [[a,y],[b,t]]=[top[i],top[i+1]],P=(u,v,h)=>{const [x,z]=L(u,v);return [x,h,z]};k.quad(P(a,28.2,y),P(b,28.2,t),P(b,22.7,t),P(a,22.7,y))}})
    const h=u=>{for(let i=0;i<3;i++){const [[a,y],[b,t]]=[top[i],top[i+1]];if(u<=b)return y+(t-y)*(u-a)/(b-a)}return -5};loose('#33363a',PLAIN,()=>{const P=(u,y)=>{const [x,z]=L(u,28);return [x,h(u)+y,z]};for(let u=-28;u<33.5;u+=1.75){k.beam(P(u,0),P(u,1.15),.09);for(const y of [.3,.7,1.12])k.beam(P(u,y),P(Math.min(33.8,u+1.75),y),.06,.07)}})
    // The oval bed inside its hedge, and two flagpoles.
    loose(HEDGE,TURF,()=>{const a=oval(8.2,4.8,0),b=oval(8.2,4.8,-1.25);for(let i=0;i<40;i++){const j=(i+1)%40;k.solid([a[i],a[j],b[j],b[i]],-.1,1.05,{under:false})}});lid(oval(8.2,4.8,-1.2),.25,'#5d6b3a',TURF);for(let i=0;i<46;i++){const a=k.roll()*6.28,d=Math.sqrt(k.roll()),[x,z]=L(.7+Math.cos(a)*d*5.8,6.9+Math.sin(a)*d*2.9);p.tree(x,z,{y:.2,h:.7+k.roll()*.4,kind:'bush',ink:['#b0525c','#6f8a45','#d2b25a','#7d9a50'][i%4]})}
    loose('#e8e9e6',PLAIN,()=>{for(const u of [-9.4,10.3]){const [x,z]=L(u,20.6);k.cone(x,z,.09,.05,0,9,7);k.cone(x,z,.12,.03,9,9.2,7)}})
    for(const [u,v,t,c] of [[-3,-3,190,'#46607a'],[2,-4,120,'#8a3d34'],[15,12,20,'#5a5f70'],[16,12.6,200,'#b08a3a'],[-16,4,300,'#6a7a42'],[2,25,180,'#5a5f70']]){const [x,z]=L(u,v);p.person(x,z,t,{coat:c,y:.02})}
  }

  function gatehouse(){
    const A=axes(L,[36.8,35.6]),w=(s,a,b,c,y,ops,top)=>{const f=A.W(s,a,b,c);wall(f,-7,top?[[0,-7],[f.long,-7],[f.long,y],[f.long/2,top],[0,y]]:y,ops(f));return f},Y=-5
    for(const s of ['s','n']){const f=w(s,-4.6,4.6,s==='s'?3.4:-3.4,Y+3.3,f=>[...row(f,[2,7.2],Y+1,1.5),[f.at(4.6),Y,'rect',1.1,2.2,.3,'door']]);band(f,Y+3.1,{h:.22,o:.3})}
    for(const s of ['e','w'])w(s,-3.4,3.4,s==='e'?4.6:-4.6,Y+3.3,f=>[...row(f,[2,4.8],Y+1,1.5),...row(f,[3.4],Y+4,1.2,{w:.9})],Y+6.9)
    slate([[-5,3.9,Y+3.1],[5,3.9,Y+3.1],[5,0,Y+7],[-5,0,Y+7]],A.P);slate([[-5,-3.9,Y+3.1],[5,-3.9,Y+3.1],[5,0,Y+7],[-5,0,Y+7]],A.P)
    // A cross gable to the lake, a chimney and the little turret.
    const g=A.W('s',-1.2,3.8,4.2);wall(g,-7,[[0,-7],[5,-7],[5,Y+3.4],[2.5,Y+6.6],[0,Y+3.4]],row(g,[2.5],Y+3.6,1.3,{w:1}));for(const e of [-1,1])slate([[1.3+e*2.9,4.6,Y+3],[1.3,4.6,Y+6.8],[1.3,-.2,Y+6.8],[1.3+e*2.9,.4,Y+3]],A.P)
    const q=A.P(-4.6,3.4);k.using({ink:WALL,kind:PLASTER},()=>k.solid(arc(...q,1.15,22.5,382.5,8),-7,Y+5,{openings:[[180,Y+2.6,'rect',.5,1,.2,'pane'],[225,Y+2.6,'rect',.5,1,.2,'pane'],[270,Y+2.6,'rect',.5,1,.2,'pane']]}));bell(q,[[1.45,Y+4.9],[1.05,Y+5.6],[.08,Y+9.4]],ROOF,8);const [cx,cz]=A.P(2.6,-.9);k.using({ink:WALL,kind:PLASTER},()=>k.solid(arc(cx,cz,.6,20,380,4),Y+5,Y+8.6))
  }

  function terrace(){
    const Y=-5;lid(at([-80,28.2],[60,28.2],[60,34.5],[-80,34.5]),Y+.06,GRAVEL,PAVING);lid(at([-80,22.6],[-28.5,22.6],[-28.5,28.2],[-80,28.2]),Y+.05,COBBLE,PAVING);lid(at([-66,46.8],[60,46.8],[60,53.6],[-66,53.6]),Y+.06,GRAVEL,PAVING);lid(at([-8.6,34.5],[9.8,34.5],[9.8,46.8],[-8.6,46.8]),Y+.09,GREEN,TURF)
    // Lime trees clipped to tall hedges.
    for(const [a,b] of [[-66,-9.6],[10.6,29.5],[44,58]]){k.using({ink:HEDGE,kind:TURF,loose:true},()=>k.solid(box(a,b,38.6,44.8),Y+1.7,Y+7.4));for(let u=a+1.4;u<b;u+=3.6)for(const v of [40.2,43.2]){const [x,z]=L(u,v);loose('#5d4a35',WOOD,()=>k.cone(x,z,.17,.14,Y-.2,Y+1.9,6))}}
    // The wall above the slope, with a platform in the axis of the court.
    for(const [a,b,v] of [[-66,-9.3,54.2],[-9.3,3.9,57],[3.9,60,54.2]]){loose(STONE,ASHLAR,()=>k.solid(box(a,b,v-.45,v),Y-6,Y+.9))}for(const u of [-9.3,3.9])loose(STONE,ASHLAR,()=>k.solid(box(u-.25,u+.25,54,57),Y-6,Y+.9));lid(at([-9.3,53.6],[3.9,53.6],[3.9,56.6],[-9.3,56.6]),Y+.06,GRAVEL,PAVING,5)
    // The garden in the west stands on a wall of its own.
    loose(STONE,ASHLAR,()=>k.solid(box(-80,-43.6,17.4,17.9),-7,.7));lid(at([-80,-20],[-46.5,-20],[-46.5,17.4],[-80,17.4]),.04,GREEN,TURF);lid(at([-46.5,-20],[-42,-20],[-42,17.4],[-46.5,17.4]),.05,COBBLE,PAVING);loose(HEDGE,TURF,()=>{k.solid(box(-79,-49,15.6,16.6),0,1.3);k.solid(box(-79,-78,-19,15.6),0,1.6)})
    // The walk behind the palace with clipped trees.
    lid(at([-46,-30],[50,-30],[50,-21.5],[-46,-21.5]),-.86,COBBLE,PAVING);for(let u=-42;u<48;u+=8.6){const [x,z]=L(u,-28.6);loose('#5d4a35',WOOD,()=>k.cone(x,z,.14,.11,-1,2,6));k.using({ink:HEDGE,kind:TURF,loose:true},()=>k.solid(box(u-1.7,u+1.7,-30.2,-27),1.2,4.8))}
    // Trees on the slopes of the hill.
    const r=k.roll,wood=['#4d6635','#5c7340','#435b2f','#677c46'];for(let i=0;i<520;i++){const u=-150+r()*300,v=-90+r()*240,[x,z]=L(u,v),y=ground(x,z);if(u>-83&&u<62&&v>-41&&v<56||y<WATERS+1)continue;if(v>54&&v<120&&u>-32&&u<26||v>54&&v<96&&u>-70&&u<70&&r()<.62||v<-62&&r()<.7||houses(x,z))continue;p.tree(x,z,{h:8+r()*8,ink:wood[Math.floor(r()*4)]})}
  }
}

const town=townOf(text),built=town.houses.map(h=>{const r=h.rings[0];return [Math.min(...r.map(p=>p[0]))-3,Math.max(...r.map(p=>p[0]))+3,Math.min(...r.map(p=>p[1]))-3,Math.max(...r.map(p=>p[1]))+3]}),houses=(x,z)=>built.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
const shore=lakes(town.rivers.map(a=>a[0]),{water:WATERS,deep:2.4,bank:10}),between=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
/** The hill: the court at 0, the terrace five metres lower, slopes that meet the heights of the satellite, which still hold trees and houses. */
function land(x,z,n){
  const [u,v]=own(x,z),flat=v<13?0:v>20?-5.2:-5.2*(v-13)/7,back=v<-24?-1:v<-20?between(0,-1,(-20-v)/4):flat,du=Math.max(-81-u,u-(v>20?60:47),0),dv=Math.max(-31-v,v-54.8,0),d=Math.hypot(du,dv)
  const far=Math.max(WATERS+1.2,Math.min(n-3,-6-d*.1)),t=Math.min(1,d/46);return shore(x,z,d?between(back,far,t*t*(3-2*t)*.6+t*.4):back)
}
const at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
export const castle=inValley(text,{river:WATERS,ink:'#3d5a72',ground:'#6f8a4c',near:95,roofs:[['#a4583f',TILES],['#94523d',TILES],['#8a4b3a',TILES],['#b0634a',TILES],['#55585f',SLATE]]},{
  id:'ploen',name:['Plön Castle','Plöner Schloss'],place:['Plön, Schleswig-Holstein','Plön, Schleswig-Holstein'],spot:[10.4139,54.1568],near:95,zero:41,office:'ie',park:160,reach:210,
  look:{wall:[WALL,PLASTER],trim:TRIM,roof:[ROOF,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[205,38],level:[[[[-900,-900],[900,-900],[900,900],[-900,900]],land]],clear:(x,z)=>{const [u,v]=own(x,z);return u>-84&&u<64&&v>-34&&v<58},mini:{view:[at(1,5,8),155,28,190],foot:-12},table:[...L(1,8),66,155],more,
  about:['The ground plan follows OpenStreetMap. Heights come from an aerial photograph whose camera was solved with that plan, to about half a metre; windows were read from photographs. No open survey of the hill was at hand, so its slopes are estimated, as are the outer side of the west wing and the lower storey towards the town.','Der Grundriss folgt OpenStreetMap. Die Höhen stammen aus einem Luftbild, dessen Kamera mit diesem Grundriss berechnet wurde, auf etwa einen halben Meter genau; die Fenster sind aus Fotos abgelesen. Eine offene Vermessung des Hügels lag nicht vor, daher sind seine Hänge geschätzt, ebenso die Außenseite des Westflügels und das untere Geschoss zur Stadt.'],
  stages:[[2025,['Today','Heute'],['The white palace of the dukes of Plön above the lake, restored after 2002.','Das weiße Schloss der Herzöge von Plön über dem See, nach 2002 restauriert.']]],
  home:[at(1,2,6),168,22,125],
  sights:[[['Court','Innenhof'],at(1,-6,9),155,14,52],[['Gables','Giebel'],at(-6,-7,11),140,6,30],[['Ramp and terrace','Rampe und Terrasse'],at(2,28,-1),170,10,58],[['West turret','Westtürmchen'],at(-42,12,11),215,8,34],[['Lantern','Dachreiter'],at(27.5,-14,26),160,4,24],[['Town side','Stadtseite'],at(2,-21,9),335,30,90],[['Lake and town','See und Stadt'],at(0,10,0),200,26,330]],
  story:[
    ['A castle stood on this hill above the lake from the 12th century. The counts of Schauenburg held it, and in 1534 troops from Lübeck burnt it down.','Seit dem 12. Jahrhundert stand auf dem Hügel über dem See eine Burg. Sie gehörte den Grafen von Schauenburg, 1534 brannten Lübecker Truppen sie nieder.'],
    ['Duke Joachim Ernst had the old castle cleared away and built the palace with its three wings from 1633 to 1636, in the middle of the Thirty Years’ War. His small duchy lasted until 1761.','Herzog Joachim Ernst ließ die alte Burg abbrechen und baute von 1633 bis 1636 das Schloss mit drei Flügeln, mitten im Dreißigjährigen Krieg. Sein kleines Herzogtum bestand bis 1761.'],
    ['Then it fell to the king of Denmark. Christian VIII spent summers here from 1840. After the war of 1864 the palace became a Prussian school for cadets.','Danach fiel es an den König von Dänemark. Christian VIII. verbrachte hier ab 1840 die Sommer. Nach dem Krieg von 1864 wurde das Schloss preußische Kadettenanstalt.'],
    ['From 1946 to 2001 it was a boarding school. In 2002 the optician company Fielmann bought it, restored it and opened its academy here.','Von 1946 bis 2001 war es ein Internat. 2002 kaufte es das Optikunternehmen Fielmann, restaurierte es und eröffnete hier seine Akademie.']],
  sources:[['Ancient History Sites: Plön Castle','https://www.ancient-history-sites.com/sites/plon-castle/'],['Holsteinische Schweiz: Schloss Plön','https://www.holsteinischeschweiz.de/poi/schloss-ploen'],['Alle Burgen: Plön','https://www.alleburgen.de/bd.php?id=27743']]
})
