import {ASHLAR,BRICK,frame,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'

// Rosenholm. Outlines of the house, the island, the moat, the ways and the farm from OpenStreetMap in metres around 10.33088 E, 56.33326 N, the
// walls of the four wings from an old ground plan laid over them; heights and windows by scale from photographs of all four sides and from
// the air. Level 0 is the lawn on the island.
const WATER=-1.5,EAVES=12,RIDGE=20.2,LOW=8.3,TOP=15.5,SILL=4.1,HIGH=9.25,GATE=25.45
/* The frame of the house: s along the entrance front from its north corner, w away from it to the east. */
const P=(s,w)=>[-4.2-.5187*s+.855*w,-34.2+.855*s+.5187*w]
const moat=[[84.7,103.2],[91.3,76],[96.7,36.6],[107.4,-.1],[25.3,-44.6],[11.9,-50.8],[-.5,-54.4],[-10.5,-54.8],[-18.5,-51.9],[-23.8,-46.1],[-53.3,4.5],[-54.2,10.7],[-52.9,18.2],[-1.5,60],[.2,74.9],[-4.4,89.1],[-6.7,110.5],[-36.7,187.1],[7.7,212.6],[65.7,122.2]]
const isle=[[-4.8,-36.6],[-1.9,-36.6],[40.4,-1.8],[40.7,.7],[16.7,35.6],[14.2,36.2],[-31.2,12.2],[-32.2,10.4]]
const pond=[[-97,-30.3],[-104.6,-31.6],[-111.7,-30.9],[-124.2,-27],[-135.5,-20.6],[-140.1,-15.5],[-150,.6],[-141.4,.3],[-119.5,6.6],[-112.7,7.1],[-107.7,6.2],[-104.4,3.2],[-100.9,1.9],[-90.9,1.5],[-88.4,2.1],[-70.8,10.1],[-59,-9.2],[-65.9,-15.1],[-73.3,-19.8]]
const lake=[[-30.3,-72.3],[-14.3,-71.1],[-3.9,-71.7],[-2.6,-96.7],[-1.9,-110.3],[1.5,-130.4],[-2.5,-135.5],[-38.8,-149.7],[-98.9,-166.4],[-105.9,-165.1],[-110.1,-159.9],[-116.5,-133.9],[-112.2,-117],[-100.9,-104.4],[-93.3,-102.6],[-89.7,-115.9],[-85.6,-121.3],[-44.8,-111.7],[-40.9,-107.2],[-45.4,-81.8],[-42.3,-74.2]]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  if(within(isle,x,z))return WATER-.3+(0-WATER+.3)*soft(far(isle,x,z),-.8,.7)
  const d=far(moat,x,z);if(within(moat,x,z))return WATER-Math.min(1.6,.3+Math.min(d,far(isle,x,z))*.6)
  let y=WATER-.1+(.1+(Math.min(natural,1+d*.02)-.1)*soft(d,60,240)-WATER+.1)*soft(d,-.4,3.4)
  for(const r of [pond,lake]){const e=far(r,x,z);y=within(r,x,z)?WATER-Math.min(1,.2+e*.4):Math.min(y,WATER-.1+(y-WATER+.1)*soft(e,-.4,4))}
  return y
}
const RED='#b98975',TILE='#c37d5b',STONE='#a3a096',GRANITE='#9a958b',BAR='#7b8482',DARK='#2c2422',COPE='#9b6d57',LEAD='#a4adb2',GREEN='#86b3a0'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:TILE,metal:'#33383a'}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:'#9a5b45',pale:RED,tile:TILE,copper:GREEN,iron:'#33383a'}),{person,tree}=props(k,ground)
  const {roll}=k,wall=n.wall,story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=draw=>k.using({ink:RED,kind:BRICK},draw),mix=(a,b)=>a+(b-a)*roll(),V=([x,z],y)=>[x,y,z]
  const tones={inks:['#ae7d69','#c29583','#a67562','#bd8e7b','#c89f8d']},patches=(f,u0,u1,y0,y1,many,open)=>n.patches(f,u0,u1,y0,y1,many,open,tones)
  /* Windows under flat brick arches with grey casements: a stronger post and rail divide the small panes. */
  const post=(f,u,y,w,h)=>loose(BAR,PLAIN,()=>{block(f,u-.05,u+.05,y,y+h,-.13,-.24);block(f,u-w/2,u+w/2,y+h*.62,y+h*.62+.09,-.13,-.24)})
  const win=(f,y,list,{w=1.25,h=2.1,bars=[4,5,BAR],rise=.2}={})=>{for(const u of list)post(f,u,y,w,h);return n.bowed(f,y,list,{rim:0,frame:[BAR,.07],bars,deep:.24,sill:true,ink:STONE,w,h,rise,field:RED})}
  const small=(f,y,list,{w=.6,h=.9,bars=[2,3,BAR]}={})=>rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:true,ink:STONE,deep:.24,frame:[BAR,.05],bars}]])
  const vent=(f,y,list)=>{loose(GRANITE,ASHLAR,()=>{for(const u of list)for(const s of [-1,1]){block(f,Math.min(u+s*.27,u+s*.66),Math.max(u+s*.27,u+s*.66),y-.1,y+.62,.05);block(f,Math.min(u,u+s*.5),Math.max(u,u+s*.5),y+.84,y+1.12,.05)}});return rows(f,[[y,list,{n:1,w:.5,h:.8,kind:'round',over:true,ink:GRANITE,sill:false,back:'dark',deep:.5}]])}
  const belt=(f,ys,u0=0,u1=f.long,ink=STONE)=>loose(ink,PLAIN,()=>{for(const y of ys){block(f,u0-.06,u1+.06,y,y+.17,.12);block(f,u0-.02,u1+.02,y-.08,y,.05)}})
  /* The iron ties of the beams. */
  const ties=(f,y,list)=>loose('#4a3a34',IRON,()=>{for(const u of list)block(f,u-.03,u+.03,y,y+.5,.05)})
  const foot=(f,u0=0,u1=f.long,y=.55)=>loose('#c0bbae',PLAIN,()=>block(f,u0,u1,-.8,y,.05))
  const eave=(f,y,u0=0,u1=f.long)=>{loose('#9a5b45',PLAIN,()=>{block(f,u0,u1,y-.34,y-.2,.08);block(f,u0,u1,y-.1,y+.04,.26);for(let u=u0+.1;u<u1-.15;u+=.36)block(f,u,u+.18,y-.2,y-.1,.2)})}
  const pipe=(f,u,y1)=>loose('#4d5557',IRON,()=>{const [x,z]=f.at(u,.14);k.cone(x,z,.06,.06,-.2,y1,6);block(f,u-.12,u+.12,y1-.25,y1,.24)})
  const chimney=(s,w,y0,y1,l=1,b=.85)=>{const g=frame(...P(s,w),301.2);brick(()=>k.box(g,l,b,y0,y1));loose(COPE,BRICK,()=>{k.box(g,l+.14,b+.14,y1-.62,y1-.5);k.box(g,l+.26,b+.26,y1-.24,y1);k.box(g,l-.05,b-.05,y1,y1+.22)});loose(DARK,PLAIN,()=>k.box(g,l-.45,b-.45,y1+.2,y1+.26))}
  const hatch=(f,o,u,y,slope)=>{const p=(a,q)=>n.at(f,a,y+q*slope+.08,o-q);loose('#3b4245',PLAIN,()=>k.quad(p(u-.22,0),p(u+.22,0),p(u+.22,.32),p(u-.22,.32)))}
  /* A gable in two storeys: shoulders, a hollow curve, a tall field with a ring under a low pediment. */
  const gable=(f,{glass=false,windows=[-1.65,1.65],half=f.long/2}={})=>{
    const c=f.long/2,H=half,B=H*.53,side=[[H,EAVES-.03],[H,13.05],[H-.8,13.05],[H-.94,13.5],[H-1.14,14.2],[H-1.32,15],[H-1.44,15.9],[H-1.46,16.75],[H-1.32,16.75],[H-1.32,17.5],[B,17.5],[B,20.35]],t=.55
    const hole=windows.map(u=>[[u-.5,14.15],[u+.5,14.15],[u+.5,15.55],[u-.5,15.55]]);if(glass)hole.push(Array.from({length:14},(_,i)=>[Math.cos(i/14*6.2832)*.55,18.75+Math.sin(i/14*6.2832)*.55]))
    brick(()=>k.plate(f.frame(c,-t/2+.02),[[-H,EAVES-.03],...side.slice(0,-1),[B,20.35],[0,21.75],...side.slice(1).reverse().map(([a,y])=>[-a,y])],hole,t));n.bowed(f,14.15,windows.map(u=>c+u),{rim:0,frame:[BAR,.07],bars:[3,4,BAR],deep:.24,sill:true,ink:STONE,w:1,h:1.4,rise:.16,field:RED})
    loose('#33393d',PLAIN,()=>{for(const u of windows)n.sheet(f,[[c+u-.5,14.15],[c+u+.5,14.15],[c+u+.5,15.55],[c+u-.5,15.55]],-.26);if(glass)n.sheet(f,Array.from({length:14},(_,i)=>[c+Math.cos(i/14*6.2832)*.56,18.75+Math.sin(i/14*6.2832)*.56]),-.26)})
    loose(glass?STONE:'#8d5342',PLAIN,()=>arch(f,c,18.75,18.75,glass?.55:.72,.16,.08,16,0,360));if(!glass)loose('#b0664f',PLAIN,()=>n.sheet(f,Array.from({length:14},(_,i)=>[c+Math.cos(i/14*6.2832)*.72,18.75+Math.sin(i/14*6.2832)*.72]),.03));else loose(BAR,PLAIN,()=>{for(const a of [-.18,.18]){block(f,c+a-.02,c+a+.02,18.25,19.25,-.1,-.2);block(f,c-.5,c+.5,18.73+a,18.77+a,-.1,-.2)}})
    loose(COPE,BRICK,()=>{const low=o=>o-t-.06;block(f,c-H-.1,c+H+.1,12.98,13.16,.14,low(0));block(f,c-H+.75,c+H-.75,14-.1,14,.08);block(f,c-H+1.25,c+H-1.25,16.7,16.9,.14,low(0));block(f,c-H+1.2,c+H-1.2,17.42,17.62,.16,low(0));block(f,c-B-.16,c+B+.16,20.3,20.48,.18,low(0));for(const s of [-1,1]){k.beam(n.at(f,c+s*(B+.22),20.5,-t/2+.04),n.at(f,c,21.88,-t/2+.04),t+.26,.17);for(let i=2;i<6;i++)k.beam(n.at(f,c+s*side[i][0],side[i][1],-t/2),n.at(f,c+s*side[i+1][0],side[i+1][1],-t/2),t+.12,.12)}})
    loose('#4a3a34',IRON,()=>{for(const u of [-1.5,1.5])block(f,c+u-.03,c+u+.03,18.5,19,.05)})
    belt(f,[EAVES-.1],c-H,c+H);belt(f,[12.45],c-H,c+H)
  }
  /* The sides of the pavilions and of the lake wing share their levels. */
  const levels=[SILL-.2,7.2,HIGH-.2]
  const NW=face(P(0,0),P(8.7,0)),NS=face(P(8.7,0),P(8.7,2.5)),NE=face(P(8.7,11.4),P(0,11.4)),NN=face(P(0,11.4),P(0,0)),SW=face(P(42.9,0),P(52,0)),SS=face(P(52,0),P(52,11.4)),SE=face(P(52,11.4),P(42.9,11.4)),SN=face(P(42.9,2.5),P(42.9,0))
  const W1=face(P(8.7,2.5),P(22.8,2.5)),W2=face(P(28.1,2.5),P(42.9,2.5)),CW=face(P(42.9,10.7),P(8.7,10.7)),N=face(P(8.5,35.9),P(2.5,11.3)),S=face(P(49.2,11.3),P(44.3,35.9)),CN=face(P(11.9,10.6),P(17.9,35.9)),CS=face(P(34.2,35.9),P(39.9,10.6))
  const E=face(P(44.5,45.3),P(8.7,45.3)),EN=face(P(8.7,45.3),P(8.7,35.8)),ES=face(P(44.5,35.8),P(44.5,45.3)),CE=face(P(8.7,35.8),P(44.5,35.8))

  brick(()=>{
    story(['Lake wing','Seeflügel'],['The oldest part, begun soon after 1559 for Jørgen Ottesen Rosenkrantz: one tall house with round corner towers towards the lake.','Der älteste Teil, bald nach 1559 für Jørgen Ottesen Rosenkrantz begonnen: ein hohes Haus mit runden Ecktürmen zum See.'],()=>{
      const ax=[3.5,7.5,13.5,20.6,24.3,29.2,31.9],main=ax.filter(u=>u!==13.5),e=[...win(E,SILL,main,{w:1.45,h:2.6,rise:.12}),...win(E,HIGH,ax,{rise:.24}),...n.bowed(E,.65,[3.1,7.9],{rim:0,frame:[BAR,.08],bars:[4,4,BAR],deep:.24,sill:false,w:1.25,h:1.5,rise:.26,field:RED}),...vent(E,1.4,[20.8,27.6]),
        ...rows(E,[[3.1,[13.5],{n:1,w:1.4,h:3.6,kind:'rect',over:false,sill:false,deep:.24,frame:[BAR,.08],bars:[4,7,BAR]}],[0,[13.3],{n:1,w:1,h:2.05,kind:'round',over:true,ink:'#9a5b45',sill:false,back:'door',deep:.25}]])]
      loose('#56605f',WOOD,()=>block(E,12.8,14.2,3.1,4.1,-.12,-.2))
      const g=f=>[...win(f,SILL,[3.7,7.1].map(u=>f===ES?9.5-u:u),{w:1.45,h:2.6}),...win(f,HIGH,[3.7,7.1].map(u=>f===ES?9.5-u:u)),...vent(f,1.2,[3.9,7].map(u=>f===ES?9.5-u:u))],no=g(EN),so=g(ES),court=[...win(CE,SILL,[11.4,14.4,17.4,20.4,23.2],{w:1.35,h:2.4}),...win(CE,HIGH,[11.4,14.4,17.4,20.4]),...rows(CE,[[.1,[16],{n:1,w:1.3,h:2.3,kind:'round',over:true,ink:GRANITE,back:'door',deep:.35,sill:false}]])]
      wall([P(8.7,35.8),P(44.5,35.8),P(44.5,45.3),P(8.7,45.3)],-1.5,EAVES,[...e,...no,...so,...court],{under:false})
      patches(E,1.5,34.4,.6,11.6,1500,e);for(let i=0;i<150;i++){const u=mix(14.7,21),y=mix(4,6.9)*(1-(u-14.7)*.01);if(u>19.7||Math.abs(y-5.8)>mix(0,1.2))continue;loose(['#c9b9a8','#c2a896','#d3c6b6'][i%3],PLAIN,()=>n.sheet(E,[[u,y],[u+.4,y],[u+.4,y+.09],[u,y+.09]],.013))}
      patches(EN,1.7,9.3,.6,11.6,380,no);patches(ES,.2,7.8,.6,11.6,380,so);patches(CE,9.3,25.4,.6,11.6,500,court)
      for(const [f,a,b] of [[E,1.4,34.5],[EN,1.6,9.5],[ES,0,7.9],[CE,9.3,25.4]]){belt(f,[7.2,HIGH-.2],a,b);belt(f,[SILL-.12],a,b,'#9a7466');foot(f,a,b)}
      ties(E,8,[2.2,5.2,9.6,16.8,22.4,26.8,30.6]);ties(EN,8,[2.4,5.4,8.6]);eave(E,EAVES,.8,35);eave(CE,EAVES,9.3,25.4);for(const u of [1.45,10.6,21.9,34.3])pipe(E,u,11.8)
      m.saddle(P(9,45.3),P(9,35.8),P(44.2,45.3),P(44.2,35.8),P(9,40.55),P(44.2,40.55),EAVES+.03,RIDGE,{ink:TILE,kind:TILES,over:.42});gable(EN);gable(ES)
      for(const s of [9.9,26.4,43.3])chimney(s,40.55,19.4,23.5);for(const u of [8.2,15.6,24,28.5])hatch(E,.1,u,13.4,1.72)
      for(let i=0;i<130;i++){const u=mix(27,33.5),q=mix(.4,3.9),y=EAVES+.1+q*1.72;if(roll()<.5)loose('#cf9478',PLAIN,()=>k.quad(...[[u,0],[u+.24,0],[u+.24,.3],[u,.3]].map(([a,d])=>n.at(E,a,y+d*1.72+.05,.02-q-d))))}
      court2()
    })
    story(['Round towers','Rundtürme'],['Two round towers with bell roofs mark the corners towards the lake. Lead covers their ribs.','Zwei Rundtürme mit Glockendächern markieren die Ecken zum See. Ihre Grate sind mit Blei gedeckt.'],()=>{
      for(const [[x,z],list] of [[P(8,46),[12,84,158]],[P(45.4,45.8),[84,156,228]]]){
        const own=[[1.35,{n:1,w:.42,h:.6,kind:'rect',over:false,sill:false,back:'dark',deep:.5}],[SILL+.15,{rim:0,frame:[BAR,.07],bars:[3,6,BAR],deep:.24,sill:true,ink:STONE,w:1.1,h:2.35,rise:.2,field:RED},true],[HIGH,{rim:0,frame:[BAR,.07],bars:[3,5,BAR],deep:.24,sill:true,ink:STONE,w:1.05,h:2.05,rise:.2,field:RED},true]]
        n.round(x,z,2.4,-1.5,EAVES,list.map(b=>[b,own]),{n:28});loose(STONE,PLAIN,()=>{for(const y of [SILL-.1,7.2,HIGH-.2])k.cone(x,z,2.5,2.5,y,y+.17,28)});loose('#c0bbae',PLAIN,()=>k.cone(x,z,2.48,2.46,-1,.6,28));loose('#9a5b45',PLAIN,()=>{k.cone(x,z,2.44,2.55,11.5,11.7,28);k.cone(x,z,2.55,2.75,11.8,12.02,28)})
        const bell=[[2.86,11.98],[2.74,12.25],[2.5,13],[2.08,14],[1.5,14.85],[.75,15.55],[.06,16.15]];n.turned(x,z,bell,{ink:'#a87360',kind:TILES,n:24});loose(LEAD,PLAIN,()=>{for(let i=0;i<8;i++){const a=(i*45+31+22)/57.2958,p=([r,y])=>[x+Math.sin(a)*(r+.03),y+.03,z-Math.cos(a)*(r+.03)];for(let j=0;j<6;j++)k.beam(p(bell[j]),p(bell[j+1]),.17,.09)}k.cone(x,z,.4,.05,15.75,16.4,8)});n.vane(x,z,16.1,2.6)
        for(let i=0;i<150;i++){const a=mix(-20,260),w=mix(.2,.5),f={at:(u,o)=>{const q=(a+u*24)/57.2958;return [x+Math.sin(q)*(2.4+o),z-Math.cos(q)*(2.4+o)]}},y=mix(.8,11.2);if(list.some(b=>Math.abs(b-a)<22)&&y>3.8)continue;loose(tones.inks[i%5],PLAIN,()=>n.sheet(f,[[w,y],[0,y],[0,y+.12],[w,y+.12]],.02))}
      }
    })
    story(['South pavilion','Südpavillon'],['The entrance front has a gabled pavilion at each end. This one has an extra gable towards the south, with a chimney on its top.','Die Eingangsfront hat an jedem Ende einen Giebelpavillon. Dieser trägt nach Süden einen weiteren Giebel, auf dem ein Schornstein steht.'],()=>{
      const o=[...win(SW,SILL-.1,[2.75,6.35],{w:1.3,h:2.65}),...win(SW,HIGH,[2.75,6.35]),...vent(SW,1.2,[2.75,6.35]),...win(SS,SILL-.1,[3.5,8.4],{w:1.3,h:2.65}),...win(SS,HIGH,[3.5,8.4]),...vent(SS,1.2,[3.5,8.4]),...win(SE,HIGH,[1.4],{w:.9})]
      wall([P(42.9,0),P(52,0),P(52,11.4),P(42.9,11.4)],-2.6,EAVES,o,{under:false});plinth([P(42.9,0),P(52,0),P(52,11.4),P(42.9,11.4)])
      patches(SW,0,9.1,1.2,11.6,520,o);patches(SS,0,11.4,1.2,11.6,620,o);patches(SE,0,2.7,1.2,11.6,100,o)
      for(const [f,a,b] of [[SW,0,9.1],[SS,0,11.4],[SE,0,9.1],[SN,0,2.5]]){belt(f,levels,a,b)}belt(SW,[7.5]);belt(SS,[7.5]);eave(SS,EAVES);eave(SN,EAVES);ties(SS,8.2,[1.2,5.8,10.4]);ties(SW,8.2,[1,4.5,8]);pipe(SS,.25,11.7);pipe(SS,11.2,11.7)
      loose('#c0917d',PLAIN,()=>{for(let i=0;i<9;i++)for(const s of [-1,1])n.sheet(SS,[[4.1+s*i*.17-.08,8.9-i*.15],[4.1+s*i*.17+.08,8.9-i*.15],[4.1+s*i*.17+.08,9-i*.15],[4.1+s*i*.17-.08,9-i*.15]],.016)})
      roof(42.9,52);gable(SW);gable(SE);chimney(47.45,.75,20.6,23.9);chimney(47.45,10.2,20,23.6)
      upright(SS,5.9,5,EAVES,1.8,{chim:true})
    })
    story(['North pavilion','Nordpavillon'],['The counterpart in the north has only small windows. Its ground floor stands on granite blocks; some stones of the house came from Romanesque churches.','Das Gegenstück im Norden hat nur kleine Fenster. Es steht auf Granitquadern; einige Steine des Hauses stammen aus romanischen Kirchen.'],()=>{
      const o=[...small(NW,9.4,[2.6,6.1],{w:.75,h:1}),...small(NW,5.7,[2.6,6.1]),...small(NW,3.1,[2.6,6.1]),...vent(NW,1.2,[2.6,6.1]),...small(NN,9.4,[3.7,8.1]),...small(NN,5.6,[3.7,8.1]),...small(NN,3,[3.7,8.1]),...vent(NN,1.2,[3.7,8.1]),...small(NE,4.9,[7.1],{w:.9,h:.75}),...vent(NE,1.1,[7.4]),...small(NS,9.4,[1.3])]
      wall([P(0,0),P(8.7,0),P(8.7,11.4),P(0,11.4)],-2.6,EAVES,o,{under:false});plinth([P(0,0),P(8.7,0),P(8.7,11.4),P(0,11.4)])
      patches(NW,0,8.7,1.2,11.6,500,o);patches(NN,0,11.4,1.2,11.6,620,o);patches(NE,6.2,8.7,1.2,11.6,90,o)
      for(const [f,a,b] of [[NW,0,8.7],[NN,0,11.4],[NE,0,8.7],[NS,0,2.5]])belt(f,[7.2],a,b);belt(NN,[7.45]);belt(NW,[7.45]);eave(NN,EAVES);eave(NS,EAVES);ties(NN,8.3,[1.5,5.9,10]);ties(NN,4.6,[1.5,5.9,10]);ties(NW,8.3,[1,4.3,7.7]);pipe(NN,.25,11.7)
      roof(0,8.7);gable(NW,{windows:[-1.5,1.5]});gable(NE,{glass:true,windows:[1.6]});chimney(4.35,.75,20.6,23.7);chimney(4.35,10.2,20,22.6)
    })
    lowWings()
    tower()
  })
  function plinth(ring){k.using({ink:GRANITE,kind:ASHLAR},()=>{const f=ring.map((p,i)=>face(p,ring[(i+1)%4]));for(const g of f){block(g,-.07,g.long+.07,-2.6,1.02,.07);block(g,-.1,g.long+.1,1.02,1.12,.02)}});loose('#7f7a71',PLAIN,()=>{for(let i=0;i<4;i++){const g=face(ring[i],ring[(i+1)%4]);for(let y=-1.4,j=0;y<1;y+=.6,j++){block(g,0,g.long,y,y+.025,.075);for(let u=.4+(j%2)*.7;u<g.long;u+=1.4)block(g,u,u+.025,y,y+.6,.075)}}})}
  function roof(a,b){const c=(a+b)/2;m.saddle(P(a,.3),P(b,.3),P(a,11.1),P(b,11.1),P(c,.3),P(c,11.1),EAVES+.03,RIDGE,{ink:TILE,kind:TILES,over:.36})}
  /* A gable of its own over the eaves with a roof that runs back into the main one. */
  function upright(f,u,w,y,slope,{chim=false,h=3.6,one=false}={}){
    const g=f.part(u-w/2,u+w/2,.05),c=w/2,a=y+h,o=one?[c]:[c-w*.21,c+w*.21],tall=h*.42,sill=y+h*.36,open=n.bowed(g,sill,o,{rim:0,frame:[BAR,.07],bars:[4,4,BAR],deep:.22,sill:true,ink:STONE,w:.95,h:tall,rise:.18,field:RED}),half=[[c,a],[c-.12,a+.5],[c*.72,a+1.3],[c*.62,a+2.1],[c*.6,a+2.4],[c*.54,a+2.4],[c*.54,a+4.1]],d=h/slope+.4,t=.45
    brick(()=>{k.solid([g.at(0),g.at(w),g.at(w,-d),g.at(0,-d)],y-.4,a,{openings:open,under:false});k.plate(g.frame(c,-t/2),[...half,[0,a+4.95],...[...half].reverse().map(([p,q])=>[-p,q])],[],t);patches(g,0,w,y,a,50,open)})
    loose(COPE,BRICK,()=>{const low=-t-.05;for(const [q,v] of [[c+.08,y+h*.25],[c+.08,a-.08],[c*.62+.14,a+2.3]])block(g,c-q,c+q,v,v+.17,.13,low);block(g,c-c*.54-.12,c+c*.54+.12,a+4.02,a+4.18,.14,low);for(const s of [-1,1]){k.beam(n.at(g,c+s*(c*.54+.16),a+4.2,-t/2+.02),n.at(g,c,a+5.05,-t/2+.02),t+.22,.15);for(let i=0;i<4;i++)k.beam(n.at(g,c+s*half[i][0],half[i][1],-t/2),n.at(g,c+s*half[i+1][0],half[i+1][1],-t/2),t+.1,.1)}})
    loose('#8d5342',PLAIN,()=>{arch(g,c,a+3.25,a+3.25,.42,.13,.07,14,0,360);arch(g,c,a+1,a+1.5,.24,.12,.05,8)});loose('#7d4a3a',PLAIN,()=>block(g,c-.23,c+.23,a+1,a+1.6,.02))
    const top=a+3,back=(top-y)/slope;k.using({ink:TILE,kind:TILES},()=>{for(const s of [-1,1]){const p=(q,v,z)=>n.at(g,c+s*q,v,z),r=[p(c+.16,a-.28,-t),p(c+.16,a-.28,-(a-y)/slope-.35),p(0,top,-back-.3),p(0,top,-t)];n.slope(TILE,...r)}})
    if(chim){const b=g.frame(c,-t/2-.12);brick(()=>k.box(b,.95,.85,a+4.5,a+7));loose(COPE,BRICK,()=>{k.box(b,1.1,1,a+6.3,a+6.42);k.box(b,1.2,1.1,a+6.78,a+7)});const [x,z]=g.at(c,-t/2-.12);loose(DARK,PLAIN,()=>{k.cone(x,z,.36,.36,a+7,a+7.5,8);k.cone(x,z,.36,.06,a+7.5,a+7.95,8)})}
  }
  function lowWings(){
    story(['Entrance wing','Eingangsflügel'],['The second building stage closed the island towards the west, with the gate in the middle and pavilions at the ends.','Die zweite Bauphase schloss die Insel nach Westen, mit dem Tor in der Mitte und Pavillons an den Enden.'],()=>{
      const a=[2.5,5.8,9.3,12.7],b=[1.9,5.4,9,12.8],o=[...win(W1,SILL,a,{w:1.3,h:2.5}),...win(W2,SILL,b,{w:1.3,h:2.5}),...vent(W1,.7,[2.5,9.3]),...vent(W2,.7,[1.9,9])],cu=u=>CW.long-u,c=[...win(CW,SILL,[5.2,8,11,14.2,21,24,27],{w:1.3,h:2.5}),...rows(CW,[[1.4,[8,11,21,24],{n:1,w:.7,h:.8,kind:'rect',over:false,sill:true,deep:.24,frame:[BAR,.05],bars:[2,2,BAR]}]])]
      wall([P(8.7,2.5),P(GATE-1.35,2.5),P(GATE-1.35,10.7),P(8.7,10.7)],-1.6,LOW,[...o,...c],{under:false});wall([P(GATE+1.35,2.5),P(42.9,2.5),P(42.9,10.7),P(GATE+1.35,10.7)],-1.6,LOW,[...o,...c],{under:false})
      wall([P(GATE-1.4,3),P(GATE+1.4,3),P(GATE+1.4,10.7),P(GATE-1.4,10.7)],3.9,LOW,win(CW,SILL+.2,[CW.long-GATE+8.7],{w:1.2,h:2.2}));{const r=1.32,h=[[-r,-.4],[r,-.4]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([Math.cos(t)*r,2.3+Math.sin(t)*r])}k.plate(CW.frame(CW.long-GATE+8.7,-.3),[[-1.4,-.4],[1.4,-.4],[1.4,3.95],[-1.4,3.95]],[h],.6);loose(GRANITE,ASHLAR,()=>arch(CW,CW.long-GATE+8.7,0,2.3,1.32,.36,.06,12))}
      patches(W1,0,14.1,.4,8,560,o);patches(W2,0,14.8,.4,8,590,o);patches(CW,3,31,.4,8,900,[...c,[CW.at(cu(GATE-8.7)),-1,'round',3.6,4.6]])
      belt(W1,[SILL-.2]);belt(W2,[SILL-.2]);for(const f of [W1,W2,CW])eave(f,LOW);foot(W1,0,14.1,.4);foot(W2,0,14.8,.4);belt(CW,[SILL-.2],3,15.9);belt(CW,[SILL-.2],19,31);pipe(W2,.2,8.2);pipe(W1,13.9,8.2)
      m.saddle(P(8.7,2.5),P(8.7,10.7),P(42.9,2.5),P(42.9,10.7),P(8.7,6.6),P(42.9,6.6),LOW+.03,TOP,{ink:'#b07057',kind:TILES,over:.4});for(const s of [17.6,36.5])chimney(s,6.9,14.6,18.2);hatch(W2,.1,6,10,1.75);hatch(W1,.1,6.5,10,1.75)
      upright(CW,CW.long-GATE+8.7,3.8,LOW,1.75,{one:true,h:2.7})
    })
    story(['North wing','Nordflügel'],['The founder also joined the two houses with this wing. Its large windows stand over a low cellar floor.','Noch der Gründer verband die beiden Häuser mit diesem Flügel. Seine großen Fenster stehen über einem niedrigen Kellergeschoss.'],()=>{
      const o=[...win(N,SILL+.05,[1.15,4.4,7.6,10.9,14.3,17.4,20.7,23.8],{w:1.4,h:2.45}),...small(N,1.55,[1.3,4.4,8,11.1,16.4,19.4,22.4],{w:1,h:1.2,bars:[3,3,BAR]})],c=[...win(CN,SILL,[4.6,8,11.6,15.2,18.8,22.2],{w:1.3,h:2.45}),...small(CN,1.5,[8,11.6,15.2,18.8],{w:.8,h:.9})]
      wall([P(2.5,11.3),P(11.9,10.6),P(17.9,35.9),P(8.5,35.9)],-1.5,LOW,[...o,...c],{under:false});patches(N,0,25.3,.5,8,950,o);patches(CN,0,26,.5,8,800,c);for(const f of [N,CN]){eave(f,LOW);belt(f,[SILL-.12],0,f.long,'#9a7466');foot(f)}belt(N,[1.75].map(()=>1.42),0,25.3,'#9a5b45');for(const u of [.12,12.6,25.1])pipe(N,u,8.2)
      loose('#9a5b45',PLAIN,()=>{for(const u of [14.3,20])arch(N,u,.2,.2,1.1,.24,.02,8)})
      m.saddle(P(2.5,11.3),P(11.9,10.6),P(8.5,35.9),P(17.9,35.9),P(6.2,6.8),P(13.7,37.9),LOW+.03,TOP,{ink:'#b3765e',kind:TILES,over:.4});chimney(9.3,19.6,14.6,18.1);chimney(12.2,31.5,14.6,18.3);for(const [u,y] of [[2.7,10.2],[12.8,10.2],[22.6,10.2]])hatch(N,.1,u,y,1.5)
    })
    story(['South wing and chapel','Südflügel mit Kapelle'],['Holger Rosenkrantz, the son of the founder, closed the square with this wing. The palace chapel is marked at its lake end.','Holger Rosenkrantz, der Sohn des Gründers, schloss das Viereck mit diesem Flügel. An seinem Ende zum See ist die Schlosskapelle verzeichnet.'],()=>{
      const o=[...win(S,SILL,Array.from({length:7},(_,i)=>1.9+3.5*i),{w:1.3,h:2.5,rise:.12}),...win(S,1.1,[1.9,3.9,6.6,8.6,11.2,13.4,15.9,18.2,20.6,22.9],{w:.8,h:1.15,bars:[2,3,BAR],rise:.14})],c=[...win(CS,SILL,[2.8,6.4,10,13.6,17.2,20.4],{w:1.3,h:2.45}),...rows(CS,[[1.9,[23.4],{n:1,w:1.2,h:2.4,kind:'rect',over:false,sill:false,back:'door',deep:.3}]]),...small(CS,1.5,[6.4,10,13.6,17.2],{w:.8,h:.9})]
      wall([P(39.9,10.6),P(49.2,11.3),P(44.3,35.9),P(34.2,35.9)],-1.5,LOW,[...o,...c],{under:false});patches(S,0,25,.5,8,950,o);patches(CS,0,26,.5,8,800,c);for(const f of [S,CS]){eave(f,LOW);belt(f,[SILL-.2]);foot(f)}for(const u of [.12,8,25])pipe(S,Math.min(u,24.9),8.2)
      m.saddle(P(39.9,10.6),P(49.2,11.3),P(34.2,35.9),P(44.3,35.9),P(45,6.8),P(38.7,37.9),LOW+.03,TOP,{ink:'#b07057',kind:TILES,over:.4});chimney(43,16.8,14.6,18.3);chimney(39.7,32,14.6,18.2);for(const u of [5,14,21])hatch(S,.1,u,10.2,1.5)
    })
    k.using({ink:'#9b9486',kind:PAVING},()=>k.solid([P(11.9,10.6),P(39.9,10.6),P(34.2,35.9),P(17.9,35.9)],-.6,.03))
    // The two open stairs in the corners of the court.
    for(const [a,b] of [[P(14.2,12.1),P(16.7,15.1)],[P(37.4,12.1),P(34.8,15.1)]]){const f=face(a,b),L=f.long,W=1;loose('#a8a194',ASHLAR,()=>{for(let i=0;i<11;i++){const u=L*i/11;k.solid([f.at(u,-W),f.at(u,W),f.at(u+L/11,W),f.at(u+L/11,-W)],-.2,1.95-i*.175)}const p=f.at(-.9);k.box(frame(...p,f.turn),2,2.4,-.2,1.95)});loose('#5b5f5c',IRON,()=>{for(const o of [-W,W]){k.beam(n.at(f,-1.7,2.9,o),n.at(f,0,2.9,o),.06);k.beam(n.at(f,0,2.9,o),n.at(f,L,1.1,o),.06);for(let i=0;i<=14;i++){const u=-1.7+(L+1.7)*i/14,y=u<0?1.95:1.95-u/L*1.85;k.beam(n.at(f,u,y,o),n.at(f,u,y+.97,o),.03)}}})}
  }
  function court2(){upright(CE,21.6,4.2,EAVES,1.72,{h:2.6})}
  function tower(){
    story(['Gate tower','Torturm'],['The only way in leads over the bridge and through this tower. Four small gables carry a copper roof with an open lantern and a slender spire.','Der einzige Zugang führt über die Brücke und durch diesen Turm. Vier kleine Giebel tragen ein Kupferdach mit offener Laterne und schlanker Spitze.'],()=>{
      const a=GATE-2.65,b=GATE+2.65,D=5.3,Y=18.3,T=face(P(a,0),P(b,0)),R=face(P(b,0),P(b,D)),L=face(P(a,D),P(a,0)),B=face(P(b,D),P(a,D)),c=2.65
      const pair={w:.75,h:1.9,bars:[3,4,BAR],rise:.14},o=[...win(T,6.5,[1.85,3.45],pair),...win(T,11.6,[1.85,3.45],pair),...win(R,6.5,[1.5],{...pair,w:.95}),...win(L,6.5,[3.8],{...pair,w:.95}),...win(R,11.6,[1.75],{...pair,w:1}),...win(L,11.6,[3.55],{...pair,w:1}),...[R,L].flatMap(f=>{const s=f===R?1:-1;return [...n.bowed(f,15.4,[c-s*1.05],{w:.85,h:1.4,rise:.2,back:'dark',deep:.6,sill:true,ink:STONE,field:RED}),...win(f,15.4,[c+s*1.05],{...pair,w:.85,h:1.4})]})]
      for(const [p,q] of [[a,GATE-1.35],[GATE+1.35,b]])wall([P(p,0),P(q,0),P(q,D),P(p,D)],-2.6,4.35,[],{under:false});wall([P(a,0),P(b,0),P(b,D),P(a,D)],4.3,Y,o)
      const r=1.32,h=[[-r,-.4],[r,-.4]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([Math.cos(t)*r,2.15+Math.sin(t)*r])}k.plate(T.frame(c,-.4),[[-1.4,-.4],[1.4,-.4],[1.4,4.4],[-1.4,4.4]],[h],.8)
      loose('#b3ab9b',ASHLAR,()=>{for(let i=0;i<13;i++){const e=i/13*Math.PI+.015,g=(i+1)/13*Math.PI-.015,q=(t,s,v=.09)=>n.at(T,c+Math.cos(t)*s,2.15+Math.sin(t)*s,v);k.quad(q(e,1.32),q(e,1.8),q(g,1.8),q(g,1.32));k.quad(q(e,1.8),q(e,1.8,0),q(g,1.8,0),q(g,1.8));k.quad(q(g,1.32),q(g,1.32,0),q(e,1.32,0),q(e,1.32))}for(const s of [-1,1])for(let y=-.2,i=0;y<2.1;y+=.47,i++)block(T,Math.min(c+s*1.32,c+s*(i%2?2.45:1.95)),Math.max(c+s*1.32,c+s*(i%2?2.45:1.95)),y,y+.44,.08)})
      k.using({ink:GRANITE,kind:ASHLAR},()=>{for(const f of [R,L])block(f,-.08,D+.08,-2.6,1,.08)})
      // The stone with the arms.
      loose('#c4bba8',PLAIN,()=>{block(T,1.7,3.6,4.65,6,.08);block(T,1.6,3.7,6,6.12,.16);block(T,1.6,3.7,4.53,4.65,.14)});loose('#8f8877',PLAIN,()=>{for(const u of [2.15,3.15]){n.sheet(T,[[u,4.8],[u+.28,5.1],[u+.28,5.55],[u-.28,5.55],[u-.28,5.1]],.1);arch(T,u,5.66,5.66,.05,.08,.13,8,0,360)}block(T,2.62,2.68,4.75,5.9,.11)})
      for(const f of [T,R,L,B]){belt(f,[4.35,6.25,9.1,10.5,14.2],0,D,COPE);belt(f,[Y-1.05+.7],0,D,COPE);patches(f,0,D,.4,Y,260,[...o,...(f===T?[[T.at(c),-1,'round',3.4,6.9]]:[])]);ties(f,9.6,[.5,2.65,4.8]);ties(f,13.4,[.5,4.8])
        brick(()=>k.plate(f.frame(c,-.2),[[-c-.05,Y-.02],[c+.05,Y-.02],[0,Y+1.75]],[],.45));loose(COPE,BRICK,()=>{for(const s of [-1,1])k.beam(n.at(f,c+s*(c+.35),Y-.05,-.1),n.at(f,c,Y+1.9,-.1),.75,.16)});loose('#8d5342',PLAIN,()=>arch(f,c,Y+.75,Y+.75,.3,.1,.05,10,0,360))}
      // The clock.
      loose('#d8d9d2',PLAIN,()=>block(T,c-1,c+1,15.25,17.25,.07));loose('#8fa8b4',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>n.at(T,c+Math.cos(i*.314)*.86,16.25+Math.sin(i*.314)*.86,.09))));loose('#e9e8e0',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>n.at(T,c+Math.cos(i*.314)*.5,16.25+Math.sin(i*.314)*.5,.1))));loose('#c9a23c',IRON,()=>{for(let i=0;i<12;i++){const q=i*.5236;k.beam(n.at(T,c+Math.cos(q)*.56,16.25+Math.sin(q)*.56,.11),n.at(T,c+Math.cos(q)*.8,16.25+Math.sin(q)*.8,.11),.05)}k.beam(n.at(T,c,16.25,.12),n.at(T,c+.5,16.0,.12),.06);k.beam(n.at(T,c,16.25,.12),n.at(T,c-.15,16.95,.12),.05)})
      loose('#6b7a6d',IRON,()=>{for(const f of [R,L]){const [x,z]=f.at(c-(f===R?1:-1)*1.05,-.25);k.cone(x,z,.3,.2,15.6,15.95,10);k.cone(x,z,.2,.05,15.95,16.2,10)}})
      // Copper: the square changes into a round bell, then the lantern, the bulb and the spire. Water spouts stand at the corners.
      const [x,z]=P(GATE,c),turn=31.2+22.5;const eight=(list,o={})=>n.turned(x,z,list,{n:8,turn,ink:GREEN,...o})
      loose(GREEN,PLAIN,()=>{for(const s of [-1,1])for(const t of [-1,1]){const g=(p,q)=>P(GATE+s*p,c+t*q),[A,B1,C]=[V(g(3.05,3.05),Y-.05),V(g(0,2.75),Y+1.85),V(g(2.75,0),Y+1.85)],E1=V(g(1.35,1.35),Y+3.6);const put=(...v)=>{const [p,q,r]=v,ny=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);k.polygon(ny>0?v:v.reverse())};put(A,B1,E1);put(A,C,E1);put(B1,E1,[x,Y+4,z]);put(C,E1,[x,Y+4,z])}})
      eight([[2.95,Y+1.55],[2.9,Y+2.2],[2.7,Y+3.05],[2.3,Y+3.9],[1.75,Y+4.6],[1.72,Y+4.85]],{seams:16});loose('#4d5a53',IRON,()=>{for(const s of [-1,1])for(const t of [-1,1]){const [p,q]=[P(GATE+s*2.7,c+t*2.7),P(GATE+s*3.45,c+t*3.45)];k.beam(V(p,Y+.1),V(q,Y+.35),.14)}})
      eight([[1.9,Y+4.85],[1.9,Y+5],[1.45,Y+5]],{ink:'#4d5a53'});loose('#4d5a53',PLAIN,()=>{for(let i=0;i<16;i++){const q=(i*22.5+turn)/57.2958;k.beam([x+Math.sin(q)*1.42,Y+5,z-Math.cos(q)*1.42],[x+Math.sin(q)*1.42,Y+6.75,z-Math.cos(q)*1.42],i%2?.12:.2)}});eight([[.35,Y+5],[.35,Y+6.8]],{ink:DARK})
      eight([[1.3,Y+6.55],[1.55,Y+6.6],[1.95,Y+6.85],[1.95,Y+7.05],[1.5,Y+7.3],[1.45,Y+7.7],[1.62,Y+8.3],[1.55,Y+8.9],[1.2,Y+9.4],[1.02,Y+10],[.92,Y+10.8]],{seams:8});eight([[.92,Y+10.8],[.62,Y+13.4]],{ink:'#7a9a8c',seams:8});eight([[.62,Y+13.4],[.07,Y+19.2]],{ink:'#5d6663',seams:8});n.vane(x,z,Y+19,3)
    })
  }

  /* ---- The bridge, the moat, the garden house and the farm ---- */
  const way=(l,o=0)=>P(GATE+o,-l)
  story(['Bridge','Brücke'],['A brick bridge on arches leads to the gate. A short span of timber stands before the last pier.','Eine Backsteinbrücke auf Bögen führt zum Tor. Vor dem letzten Pfeiler liegt ein kurzes Stück aus Holz.'],()=>brick(()=>{
    const holes=[13.6,18.2,22.8],half=2.4
    for(const [l0,l1,cut] of [[.02,5.6,[]],[9.2,27.5,holes]])for(const s of [-1,1]){const f=s<0?face(way(l1,-half),way(l0,-half)):face(way(l0,half),way(l1,half)),L=f.long,q=l=>s<0?l1-l:l-l0,h=cut.map(d=>{const c=q(d)-L/2,g=[[c-1.55,WATER-1.2],[c+1.55,WATER-1.2]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;g.push([c+Math.cos(t)*1.55,WATER-.2+Math.sin(t)*1.35])}return g})
      k.plate(f.frame(L/2,-.2),[[-L/2,WATER-1.6],[L/2,WATER-1.6],[L/2,.85],[-L/2,.85]],h,.4);patches(f,0,L,WATER+.1,.75,l1>9?170:60,cut.map(d=>[f.at(q(d)),WATER-1,'round',3,2.5]));loose('#9a5b45',PLAIN,()=>{for(const d of cut)arch(f,q(d),WATER-.5,WATER-.2,1.52,.25,.04,10)});loose('#bcb4a3',PLAIN,()=>block(f,-.05,L+.05,.85,1.0,.08,-.48))}
    for(const d of holes)loose('#8a5a49',BRICK,()=>{for(let i=0;i<8;i++){const q=(j,o)=>{const t=j/8*Math.PI;return V(way(d+Math.cos(t)*1.55,o),WATER-.2+Math.sin(t)*1.35)};k.quad(q(i,-2.1),q(i,2.1),q(i+1,2.1),q(i+1,-2.1));k.quad(q(i+1,-2.1),q(i+1,2.1),q(i,2.1),q(i,-2.1))}})
    for(const [a,b] of [[5.5,5.62],[9.2,9.32]])k.solid([way(a,-2.1),way(a,2.1),way(b,2.1),way(b,-2.1)],WATER-1.5,.02)
    k.using({ink:'#a49c8c',kind:PAVING},()=>{for(const [a,b] of [[-10.9,5.6],[9.2,27.5]])k.solid([way(b,a<0?-1.35:-2.1),way(b,a<0?1.35:2.1),way(a,a<0?1.35:2.1),way(a,a<0?-1.35:-2.1)],-.35,.07);k.solid([way(5.6,-2.1),way(5.6,2.1),way(.02,2.1),way(.02,-2.1)].reverse(),-.35,.065)})
    loose('#6d6457',WOOD,()=>{k.solid([way(9.3,-2),way(9.3,2),way(5.5,2),way(5.5,-2)],-.2,.08);for(const o of [-1.95,1.95]){k.beam(V(way(5.5,o),1.02),V(way(9.3,o),1.02),.1);k.beam(V(way(5.5,o),.55),V(way(9.3,o),.55),.07);for(const l of [5.6,6.8,8,9.2])k.beam(V(way(l,o),-.1),V(way(l,o),1.05),.09)}for(const o of [-1.4,0,1.4])k.beam(V(way(5.4,o),-.35),V(way(9.4,o),-.35),.22,.3)})
    for(const s of [-1,1]){const g=frame(...way(28,s*2.6),31),[x,z]=way(28,s*2.6);loose('#c9c3b6',ASHLAR,()=>{k.box(g,.95,.95,-.5,1.3);k.box(g,1.15,1.15,1.3,1.46)});m.figure(x,1.46,z,.95,{ink:'#b8b2a5',turn:301})}
  }))
  for(const r of [moat,pond,lake])k.water(r,WATER)
  // Field stones hold the shore of the island.
  {const p=isle.slice(1,7);loose('#8f8a7e',RUBBLE,()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),L=f.long;for(let u=0;u<L;u+=.72)for(let r=0;r<3;r++){const s=mix(.42,.6),[x,z]=f.at(u+roll()*.4,-(1.15-r*.5));k.using({ink:['#8f8a7e','#a09a8c','#7f7a70','#968c7d'][Math.floor(roll()*4)]},()=>n.boulder(x,z,s,WATER-.3+r*.5))}}})}
  const path=(p,w,ink='#c2b9a5',kind=PLAIN,y=.09)=>k.using({ink,kind,loose:true},()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),c=Math.ceil(f.long/3);for(let j=0;j<c;j++)k.polygon([[j,-1],[j+1,-1],[j+1,1],[j,1]].map(([t,o])=>{const q=f.at(t*f.long/c,o*w);return V(q,ground(...q)+y)}).reverse());if(i)k.polygon(Array.from({length:10},(_,j)=>{const a=j*.6283,q=[p[i][0]+Math.sin(a)*w,p[i][1]+Math.cos(a)*w];return V(q,ground(...q)+y)}))}})
  path([[-75,27.5],[-55,-3],[-40.5,-27],[-27,-54],[-20,-58.5],[-12,-60.5],[0,-60.5],[15,-57.5],[30,-51],[40,-44.5],[114,-6],[143,9]],1.9,'#b5aa94',PLAIN,.2);path([way(28),way(33.5)],2.2);path([way(33),[-53.5,-34],[-90,-41.5],[-143,-52]],1.2,'#d0c9ba',PLAIN,.14);path([[-53.5,-34],[-76.5,-62.5],[-90,-41.5]],1,'#d0c9ba',PLAIN,.14);path([[-27,-54],[-69,-77],[-87,-90],[-103,-95],[-120,-82],[-123,-71],[-115,-46.5]],1.3,'#c2b9a5',PLAIN,.2);path([[114,-6],[112,11],[107,27],[101,34],[98,48],[96,75],[94,90],[75,122],[50,158],[35,175]],1.1,'#b5aa94',PLAIN,.2)
  n.hedge([[-25.4,-47.8],[-36.4,-27.9]],.05,{h:1.1,w:.9,ink:'#5b4a35'});n.hedge([[-39.7,-22.4],[-62.3,13.7]],.05,{h:1.1,w:.9,ink:'#5b4a35'});n.hedge([[-32.5,-52],[-44.5,-32.5]],.05,{h:1,w:.9});n.hedge([[-50,-24],[-69,7]],.05,{h:1,w:.9})
  story(['Pirkentavl','Pirkentavl'],['This Renaissance summer house stands in the baroque garden that Iver Rosenkrantz laid out in the 18th century.','Dieses Lusthaus der Renaissance steht im Barockgarten, den Iver Rosenkrantz im 18. Jahrhundert anlegte.'],()=>{
    const q=[[-94.9,-39.5],[-98.3,-34.6],[-93.2,-31.1],[-89.8,-35.9]],y=ground(-94,-35.3)-.1,f=q.map((p,i)=>face(p,q[(i+1)%4])),low=f.flatMap((e,i)=>i===3?[]:rows(e,[[y+1.6,[e.long/2],{n:1,w:.65,h:.95,kind:'rect',over:false,sill:false,frame:[BAR,.05],bars:[2,2,BAR],deep:.15}]])),up=f.flatMap((e,i)=>{const L=e.long;return rows(e,[[y+4.35,i===3?[L*.19,L*.81]:[L*.19,L*.5,L*.81],{n:1,w:.85,h:2,kind:'rect',over:false,sill:true,ink:'#dcd8cd',frame:['#dcd8cd',.12],bars:[3,5,'#dcd8cd'],deep:.12}],...i===3?[[y+3.35,[L/2],{n:1,w:.95,h:2.6,kind:'rect',over:false,sill:false,back:'door',deep:.15}]]:[]])})
    k.using({ink:'#d9d4c8',kind:BRICK},()=>wall(q,y-.8,y+3.3,low,{under:false}));k.using({ink:'#b27461',kind:BRICK},()=>wall(q,y+3.28,y+8.6,up));for(const e of f){const L=e.long;loose(GRANITE,ASHLAR,()=>block(e,-.05,L+.05,y-.8,y+.7,.06));loose('#cdc6b8',PLAIN,()=>{block(e,-.08,L+.08,y+3.2,y+3.36,.1);for(const u of [.12,L*.345,L*.655,L-.12])block(e,u-.13,u+.13,y+3.36,y+6.3,.1);for(const u of [.19,.5,.81])arch(e,L*u,y+6.3,y+6.3,L*.13,.17,.1,10);block(e,-.05,L+.05,y+7.45,y+7.6,.1);block(e,-.1,L+.1,y+8.35,y+8.6,.22)});patches(e,0,L,y+3.5,y+8.3,80,up)}
    const [x,z]=[-94.05,-35.3],ring=(r,h)=>f.map(e=>{const c=e.at(0);return [x+(c[0]-x)*r,h,z+(c[1]-z)*r]}),steps=[[1.13,y+8.55],[.86,y+9.4],[.6,y+10.5],[.36,y+11.7],[.17,y+12.9],[.02,y+14]];for(let i=0;i<5;i++){const a=ring(...steps[i]),b=ring(...steps[i+1]);for(let j=0;j<4;j++){const t=(j+1)%4;n.slope('#8f5a48',a[j],a[t],b[t],b[j]);loose(LEAD,PLAIN,()=>k.beam(a[j],b[j],.16,.1))}}n.vane(x,z,y+13.9,1.7)
    const e=f[3],L=e.long/2;loose('#a8a194',ASHLAR,()=>{for(let i=0;i<9;i++)k.solid([e.at(L-.8,.02),e.at(L-.8,.9+(9-i)*.3),e.at(L+.8,.9+(9-i)*.3),e.at(L+.8,.02)].reverse(),y-.3,y+.36*(i+1))});for(const u of [L-1,L+1])k.using({ink:'#b27461',kind:BRICK},()=>k.solid([e.at(u-.17,.02),e.at(u+.17,.02),e.at(u+.17,3.6),e.at(u-.17,3.6)],y-.5,y+1.2))
  })
  const pane={n:1,w:1,h:1.6,kind:'rect',over:false,frame:['#e6e2d8',.09],bars:[2,3,'#e6e2d8'],deep:.12}
  const farm=(a,b,d,e,r,o={})=>{const f=face(a,b),c=f.at(f.long/2,-d/2),y=ground(...c),L=f.long,s=o.every||3.4,at=Array.from({length:Math.floor((L-2)/s)},(_,i)=>1.6+i*s);n.house(a,b,d,y-1.2,y+e,y+r,{ink:'#b87a62',roof:TILE,kind:BRICK,front:(o.sills||[1]).map(v=>[y+v,at,pane]),back:(o.sills||[1]).map(v=>[y+v,at,pane]),...o});return f}
  story(['Home farm','Gutshof'],['Farm buildings of the estate stand on the land side of the moats.','Auf der Landseite der Gräben stehen Wirtschaftsgebäude des Gutes.'],()=>{
    farm([-87,39.2],[-102.9,63.2],12.4,6.4,11.4,{roof:'#565f68',sills:[1,4]});farm([-109.9,71.6],[-145,123.5],14.6,4.2,10.4);farm([-134.2,67.9],[-164.5,112.8],9.8,3.8,8.8,{every:5});farm([-36.6,111],[-57.3,143.2],8.8,3.6,8.2);farm([-41.5,167.8],[-36.4,159.9],18.3,3.6,8.4);farm([-52.9,-89.7],[-50.5,-98],31.8,3.4,8,{every:3});farm([144.7,3.2],[147,-3],11.6,3.4,7.6,{every:2.4});farm([46.4,-70.2],[50,-77.8],8.6,3,6.6,{every:3})
  })
  const dry=(x,z)=>[moat,pond,lake].every(r=>!within(r,x,z)&&far(r,x,z)>4),clear=(x,z)=>Math.hypot(x+94,z+35)>13&&!(x<-30&&x>-110&&z>-60&&z<-24)&&!(x>-175&&x<-78&&z>28&&z<130)&&!(x>-68&&x<-28&&z>100&&z<175)&&!(x>-96&&x<-40&&z>-114&&z<-78)&&!(x>58&&x<172&&z>-112&&z<25)&&!(x>26&&x<66&&z>-100&&z<-66)&&far([[-75,27.5],[-55,-3],[-40.5,-27],[-27,-54],[-12,-60.5],[15,-57.5],[40,-44.5],[143,9],[40,-44.5],[15,-57.5],[-12,-60.5],[-27,-54],[-40.5,-27],[-55,-3]],x,z)>5
  // The avenue and the woods.
  for(const [x,z] of [[-62,28],[-55,36],[-47,41],[-39,47],[-31,52],[-66,38],[-58,46],[-49,53],[-40,60],[-72,48],[-64,57],[-54,63]])tree(x,z,{h:mix(11,16),kind:roll()<.4?'fir':'round',ink:['#3f5530','#4c6234','#56693a'][Math.floor(roll()*3)]});tree(-62,-20,{h:14,ink:'#5b733c'})
  for(let i=0;i<34;i++){const t=i/33,x=110+t*0+Math.sin(i)*3+(i%2)*7,z=30+t*75;if(dry(x-12*t,z))tree(x-12*t,z,{h:mix(13,18),ink:['#56693a','#667a42','#4c6234'][i%3]})}
  for(let i=0;i<760;i++){const a=roll()*6.2832,d=70+roll()**.75*500,x=Math.cos(a)*d,z=Math.sin(a)*d,wood=x<20&&z<20||z>120||Math.sin(x*.013+1)*Math.cos(z*.012+.5)>.2;if(wood&&dry(x,z)&&clear(x,z))tree(x,z,{h:9+roll()*8,kind:d>190?'crown':'round',ink:['#56693a','#667a42','#4c6234'][i%3]})}
  for(const [r,a,b] of [[moat,0,20],[pond,0,19]])for(let i=a;i<b;i++){const p=r[i],q=r[(i+1)%r.length];for(let j=0;j<7;j++){const t=roll();if(r===moat&&i>7&&i<11)continue;const x=p[0]+(q[0]-p[0])*t+mix(-1,1),z=p[1]+(q[1]-p[1])*t+mix(-1,1);loose(['#7d8a48','#95975a','#6b7d3e'][j%3],LEAVES,()=>{for(let h=0;h<4;h++)k.cone(x+mix(-.7,.7),z+mix(-.7,.7),.16,.02,WATER-.2,WATER+mix(.7,1.5),4)})}}
  for(const [x,z,t] of [[...way(12,.5),110],[...way(12.6,-.5),130],[...way(31,-1),110],[...P(24,20),40],[...P(25,20.6),210],[...P(30,28),120],[...P(18,49),300],[...P(30,50),90],[-84,-44,250],[-60,-36,280]])person(x,z,t,{y:Math.max(ground(x,z),x>-45&&z>-34?.07:-9),coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66'][Math.floor(roll()*4)]})
}

export const castle={
  id:'rosenholm',name:['Rosenholm Castle','Schloss Rosenholm'],place:['Denmark','Dänemark'],spot:[10.33088,56.33326],zero:14,dem:'rosenholm',usual:2025,seed:43,reach:130,
  soil:{uGrass:'#728a45',uDry:'#8b9155',uSoil:'#827a5c',uRock:'#7c7c58',uTree:'#4a6030'},sun:[215,38],air:['#86acd2','#dbe4e6'],haze:.00016,
  stages:[[2025,['Today','Heute'],['Four Renaissance wings on an island in the moat, with the garden house Pirkentavl across the water.','Vier Renaissanceflügel auf einer Insel im Burggraben, jenseits des Wassers das Lusthaus Pirkentavl.']]],
  home:[[0,8,0],68,24,100],cover:[[0,8,-2],72,24,84],mini:{view:[[0,0,0],70,34,150],foot:-3},
  sights:[
    [['Entrance front','Eingangsfront'],[-14,9,-8],285,8,62],[['Lake front','Seefront'],[18,8,13],118,5,58],[['South pavilion','Südpavillon'],[-22,9,8],240,6,46],[['Gate tower','Torturm'],[-16,14,-10],300,8,40],
    [['North side','Nordseite'],[12,8,-16],22,5,54],[['Court','Hof'],[-3,3,-2],98,44,72],[['Pirkentavl','Pirkentavl'],[-94,7,-35],60,8,26],[['Island from above','Insel von oben'],[0,0,0],80,52,150]
  ],
  cuts:[],
  story:[
    ['The estate was called Holm when it was first named in 1363. In 1559 the crown exchanged it with Jørgen Ottesen Rosenkrantz, who named it Rosenholm. He built the tall house with two round towers on the lake first, then the entrance wing with its gate tower and pavilions, and a north wing to join them. His son Holger closed the square in the south.','Bei der ersten Erwähnung 1363 hieß das Gut Holm. 1559 kam es durch Tausch mit der Krone an Jørgen Ottesen Rosenkrantz, der es Rosenholm nannte. Er baute zuerst das hohe Haus mit zwei Rundtürmen am See, dann den Eingangsflügel mit Torturm und Pavillons und als Verbindung einen Nordflügel. Sein Sohn Holger schloss das Viereck im Süden.'],
    ['Iver Rosenkrantz modernised the rooms in the 1730s and 1740s and laid out a baroque garden. The house stayed with the Rosenkrantz family until 1996 and now belongs to a foundation. It is open to visitors.','Iver Rosenkrantz erneuerte die Räume in den 1730er und 1740er Jahren und legte einen Barockgarten an. Das Haus blieb bis 1996 bei der Familie Rosenkrantz und gehört heute einer Stiftung. Es ist für Besucher geöffnet.']
  ],
  themes:[],
  sources:[['lex.dk: Rosenholm','https://lex.dk/Rosenholm'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines of the house, the island, the moat and the farm follow OpenStreetMap; the depth of the wings and pavilions comes from an old ground plan laid over them. Heights and windows were read by scale from photographs of all four sides and from the air. Expected error: about half a metre. The walls of the court are known only from the air, so their windows are partly estimated. The inside is not shown.','Die Umrisse von Haus, Insel, Graben und Gutshof folgen OpenStreetMap; die Tiefe der Flügel und Pavillons stammt aus einem alten Grundriss, der darübergelegt wurde. Höhen und Fenster wurden nach Maßstab aus Fotografien aller vier Seiten und aus der Luft abgelesen. Erwarteter Fehler: etwa ein halber Meter. Die Hofwände sind nur aus der Luft bekannt, ihre Fenster daher teilweise geschätzt. Das Innere ist nicht dargestellt.'],
  land,build
}
