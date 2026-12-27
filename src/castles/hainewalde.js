import {caps} from './caps.js'
import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,EARTH,grow,PAVING,PLAIN,PLASTER,RUBBLE,within} from './kit.js'
import {manor} from './manor.js'
import {surveyed} from './survey.js'
import {wards} from './wards.js'

// Hainewalde in metres around 14.7081 E, 50.9151 N; level 0 is 289 m above the sea. The palace court lies at 10, the garden at -3.
// Walls, roofs and terraces follow the Saxon building and surface models, windows and portals photographs.
const OCHRE='#d6bd90',BARE='#a8896d',WHITE='#ece7db',STONE='#8f877a',WALL='#8d867a',ROOF='#5f524d',LEAD='#9aabb0',TILE='#9a6049'
// The palace has axes of its own: t runs along it to the north-east, s down to the garden.
const G=(t,s)=>[.762*t+.647*s,-.647*t+.762*s],box=(t0,t1,s0,s1)=>[G(t1,s0),G(t0,s0),G(t0,s1),G(t1,s1)],AXIS=-10.65
const MAIN=box(-29,8.2,-23.7,-12),FRONT=box(-16,-5.3,-37.3,-33.3),ROUND=Array.from({length:10},(_,i)=>G(AXIS-4.7*Math.cos(i*Math.PI/9),-12.3+4.7*Math.sin(i*Math.PI/9)))
const BODY=[G(-5.95,-33.6),G(-15.35,-33.6),...ROUND]
const LEFT=[[-22.9,3.9],[-29.2,9.5],[-24.1,14.6],[-29.2,20.1],[-21.2,27.8],[-10.2,16.5]],RIGHT=[[-2.6,-15],[-8.9,-8.6],[1.9,6],[14.5,-3.5],[7.6,-12.7],[2.2,-8.7]]
const FARM=[[-16.5,30.5],[-24.5,37.3],[-12.6,51.3],[-4.5,44.2]]
const GATE=[[77.3,-46.6],[71.8,-41.3],[79,-33.6],[84.6,-39.1]],EAST=[[84.8,-39.3],[80.9,-35.6],[88.4,-27.9],[92.3,-31.7]],WEST=[[71.7,-53],[68.1,-49.3],[74.4,-42.7],[78.2,-46.4]],YARD=[[99.8,-46.5],[89.2,-36.2],[92.6,-32.4],[103.8,-42.1]]
// The terraces: along t, along s, their level.
const STEPS=[[-20,-2.6,-3.4,.3,10.02],[-19.3,-2.7,-1,6.4,7],[-30.4,12.6,4,13.2,4],[-30.2,25,10,21.2,1],[-29.8,24.6,18,29,-1]]
const DRAWN=[[-44,0],[-44,-20],[-30,-36],[-4,-28],[25,-10],[66,-44],[67,-52],[73,-56],[104,-49],[108,-42],[92,-24],[70,-28],[30,8],[0,54],[-14,56],[-28,36],[-22,29],[-34,22]]
const OPEN=[[-44,24],[-46,-6],[-78,-44],[-52,-66],[-28,-34],[-4,-28],[26,-14],[62,-34],[70,-56],[112,-44],[96,-10],[70,36],[30,74],[-8,60],[-28,38]]
const story=(name,text)=>({item:{name,text}})
function land(x,z,natural){
  const t=.762*x-.647*z,s=.647*x+.762*z;for(const [a,b,c,d] of STEPS)if(t>a+.6&&t<b-.6&&s>c+.5&&s<d+.6)return -3.2
  return within(GATE,x,z)||within(EAST,x,z)||within(WEST,x,z)?-4.8:natural
}

function more(k,ground,p,data){
  const m=mason(k,{stone:OCHRE,trim:STONE,roof:TILE,metal:'#3a4043'}),{block,loose}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:'#c4a57c',flue:'#a97f68',roof:ROOF}),{flue,glass,plate}=F
  const H=manor(k,m,cap,F,{roof:ROOF,stone:STONE,copper:LEAD}),{ranks,house,lay,slopes,helmet,strings,brows,on}=H,{roll}=k,paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  const {climb}=wards(k,ground,m,{wall:WALL,tile:TILE,roof:TILE,metal:'#3a4043',body:OCHRE}),V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  const tall=[1.35,2.5,{kind:'segment',bars:[2,4],e:.2}],high=[1.2,2.1,{kind:'segment',bars:[2,4],e:.2}],small=[1.2,1.1,{kind:'segment',bars:[2,2],e:.17}],eye=[.72,.95,{bars:[2,2],e:.08}]
  /** Bare corners where the plaster has fallen off. */
  const corners=(ring,at,y0,y1,w=.85)=>loose(BARE,PLAIN,()=>{const f=facesOf(ring);for(const [i,end] of at)block(f[i],end?f[i].long-w:-.03,end?f[i].long+.03:w,y0,y1,.05)})

  /* ---- The palace on the hill ---- */
  k.using(story(['New Palace','Neues Schloss'],['Samuel Friedrich von Kanitz had the palace built from 1749 to 1755. Ernst August Rudolph von Kyaw finished it after 1778. In the spring and summer of 1933 it was one of the early concentration camps of Saxony; later refugees and tenants lived here. It stood empty from the 1970s; since 2001 an association has been saving it.','Samuel Friedrich von Kanitz ließ das Schloss 1749 bis 1755 bauen, Ernst August Rudolph von Kyaw vollendete es nach 1778. Im Frühjahr und Sommer 1933 war es eines der frühen Konzentrationslager Sachsens; später wohnten hier Flüchtlinge und Mieter. Seit den 1970er Jahren stand es leer, seit 2001 rettet es ein Verein.']),()=>{
    const f=facesOf(MAIN),back=[2,5.2,8.4,11.4,25.8,29,32.2,35.2],front=[7.4,10.6,24.2,27.4],open=[...ranks(f[0],[[16,back,...high],[12,back,...high]]),...ranks(f[1],[[16.2,[1.7,4.5,7.3,10],...high],[12,[1.7,4.5,7.3,10],...high]]),...ranks(f[2],[[16.4,front,...high],[12.2,front,...high]]),...ranks(f[3],[[16.2,[2,5,8.6],...high],[12,[2,5,8.6],...high],[7.4,[2,5,8.6],...small]])]
    paint(OCHRE,PLASTER,()=>k.solid(MAIN,1,18.3,{openings:open}));strings(MAIN,[17.75],{ink:BARE,out:.18,h:.4});corners(MAIN,[[0,0],[0,1],[1,0],[3,1]],9,17.7)
    const q=(t,s,y)=>[...G(t,s),y],a=-29,b=8.2,lower=23.6,top=26.5
    lay([[q(b,-23.7,18.3),q(a,-23.7,18.3),q(a,-21.6,lower),q(b,-21.6,lower)],[q(b,-21.6,lower),q(a,-21.6,lower),q(a,-17.85,top),q(b,-17.85,top)],[q(a,-12,18.3),q(b,-12,18.3),q(b,-14.1,lower),q(a,-14.1,lower)],[q(a,-14.1,lower),q(b,-14.1,lower),q(b,-17.85,top),q(a,-17.85,top)]],18.3,{over:.4,skirt:{ink:OCHRE,kind:PLASTER}})
    for(const g of [f[1],f[3]]){for(const u of [3.2,8.5])glass(g,u,20.6,1.1,1.9,{blind:true,bars:[2,3]});glass(g,5.85,20.6,1,1.8,{blind:true,bars:null,back:'stone'});for(const u of [4.6,7.1])glass(g,u,23.7,.6,.8,{blind:true,bars:null})}
    // Dormers with a small gable in the steep part of the roof.
    const dorm=(g,us)=>{for(const u of us){const h=g.part(u-.9,u+.9,-.55);paint('#b7ab98',PLASTER,()=>k.solid([h.at(0),h.at(1.8),h.at(1.8,-2),h.at(0,-2)],19,21.4,{under:false}));glass(h,.9,20.4,1.2,1.4,{blind:true,bars:[4,2],rim:'#d8cfbe',e:.1});loose(ROOF,PLAIN,()=>{k.polygon([V(h,-.12,21.4,.06),V(h,1.92,21.4,.06),V(h,.9,21.95,.06)]);k.quad(V(h,-.2,21.36,.15),V(h,.9,22.05,.15),V(h,.9,22.05,-2),V(h,-.2,21.36,-2));k.quad(V(h,.9,22.05,.15),V(h,2,21.36,.15),V(h,2,21.36,-2),V(h,.9,22.05,-2));k.quad(V(h,-.2,21.36,-2),V(h,.9,22.05,-2),V(h,.9,22.05,.15),V(h,-.2,21.36,.15));k.quad(V(h,.9,22.05,-2),V(h,2,21.36,-2),V(h,2,21.36,.15),V(h,.9,22.05,.15))})}}
    dorm(f[0],[4.6,9.6,28,33]);dorm(f[2],[9,25.6])
    for(const [t,s] of [[-22,-19],[-2,-16.8]])flue(...G(t,s),24,28,1,49)
  })

  /* ---- The wings to the garden ---- */
  k.using(story(['Garden wings','Gartenflügel'],['Two wings of one main floor over a cellar floor reach out to the garden. They do not run parallel: each turns a little outwards.','Zwei Flügel mit einem Hauptgeschoss über einem Kellergeschoss greifen zum Garten aus. Sie laufen nicht parallel, sondern drehen sich leicht nach außen.']),()=>{
    const garden=l=>{const us=[.1,.3,.5,.7,.9].map(v=>v*l);return [[12.4,us,...tall],[8,us,...small],[5,[us[0],us[4]],1.2,1,{kind:'round',bars:null,back:'dark'}]]},blind={kind:'segment',bars:null,back:'stone',deep:.12,e:.16}
    const a=house(LEFT,1,14.7,{1:[[11.5,[2],1.4,2.7,{kind:'segment',back:'door',bars:null}],[12.2,[5.4],...high]],2:[[12.2,[2,5.4],...high]],3:[[12.4,[2.2,5.6,9],...tall],[8,[2.2,5.6,9],...small]],4:garden(15.8),5:[[12.2,[2.4,15.6],...high],[12.2,[5.2,12.6],1.3,2.3,blind],[11.6,[8.8],1.8,3,{kind:'round',back:'door',bars:null}]]},{ink:OCHRE})
    lay(slopes(LEFT,14.7,[[-26.2,6.5,18.7],[-17.2,15.1,18.7],[-22.2,20.3,18.7]]).slice(1),14.7,{over:.5,skirt:{ink:OCHRE,kind:PLASTER}})
    const b=house(RIGHT,0,14.7,{1:[[12.2,[2.4,15.6],...high],[12.2,[5.2,12.6],1.3,2.3,blind],[11.6,[8.8],1.8,3,{kind:'round',back:'door',bars:null}]],2:garden(15.8),3:[[12.4,[2,5.7,9.4],...tall],[8,[2,5.7,9.4],...small]],4:[[12.4,[3.4],...tall],[8,[3.4],...small]],5:[[12.4,[2.2,5.6],...tall],[8,[2.2,5.6],...small]]},{ink:OCHRE})
    lay(slopes(RIGHT,14.7,[[-5.8,-11.9,18.6],[1.4,-2.1,18.6],[6.5,-5.9,18.6]]).slice(1),14.7,{over:.5,skirt:{ink:OCHRE,kind:PLASTER}})
    for(const [r,skip] of [[LEFT,[0]],[RIGHT,[0]]]){strings(r,[14],{ink:'#c9ad7f',out:.12,h:.5,skip});strings(r,[10],{ink:'#c0a47a',out:.05,h:.18,skip})}
    corners(LEFT,[[3,1],[4,0],[4,1],[5,0]],4,14);corners(RIGHT,[[1,1],[2,0],[2,1],[3,0]],3,14);brows(a[4],[7.9],14.7,.72,{h:.95});brows(b[2],[7.9],14.7,.72,{h:.95});brows(a[5],[6,12],14.7,.72,{h:.95});brows(b[1],[6,12],14.7,.72,{h:.95})
    // The pier that holds the eastern corner.
    paint(WALL,RUBBLE,()=>k.solid([b[2].at(13.6,-.1),b[2].at(13.6,1.9),b[2].at(16.2,1.9),b[2].at(16.2,-.1)].reverse(),0,7.6))
  })

  /* ---- The tower ---- */
  k.using(story(['Tower','Turm'],['Towards the garden the tower ends in a half circle, towards the drive it is square. Its open lantern with the pointed roof was taken down for repair; since then it has been put back on top.','Zum Garten endet der Turm in einem Halbrund, zur Auffahrt ist er viereckig. Seine offene Laterne mit dem spitzen Dach wurde zur Sanierung abgenommen und später wieder aufgesetzt.']),()=>{
    const f=facesOf(BODY),open=[...ranks(f[0],[[27.9,[1.8,4.7,7.6],...high],[24.5,[1.8,4.7,7.6],...high]]),...ranks(f[1],[[27.8,[2.4,6.4],...high],[24.4,[2.4,5],...high],[29,[11,13,15,17,19],...eye],[21,[20],...eye]]),...ranks(f[11],[[27.8,[14.9,18.9],...high],[24.4,[16.3,18.9],...high],[29,[2.3,4.3,6.3,8.3,10.3],...eye]])]
    for(let i=0;i<9;i++){const g=f[2+i],u=g.long/2,main=[2,4,6].includes(i);if(i!==4)open.push(...ranks(g,[[29.1,[u],...eye]]));else open.push(...ranks(g,[[29.1,[u],...eye]]));if(main)open.push(...ranks(g,[[26,[u],1.08,1.9,{kind:'segment',bars:[2,3],e:.15}],[16.5,[u],1.08,1.9,{kind:'segment',bars:[2,3],e:.15}],i===4?[11.6,[u],1.2,2.9,{kind:'round',back:'door',bars:null}]:[21.1,[u],1.08,1.9,{kind:'segment',bars:[2,3],e:.15}]]))}
    paint(OCHRE,PLASTER,()=>k.solid(BODY,8,30.5,{openings:open}))
    strings(BODY,[28.15,29.9],{ink:'#a8957c',out:.14,h:.26});strings(BODY,[18.6],{ink:'#c9ad7f',out:.1,h:.3,skip:[0,1,11]});loose(BARE,PLAIN,()=>{block(f[0],-.03,.75,23,28.1,.05);block(f[0],f[0].long-.75,f[0].long+.03,23,28.1,.05);block(f[1],-.03,.75,18,28.1,.05);block(f[11],f[11].long-.75,f[11].long+.03,18,28.1,.05);for(let i=0;i<9;i++)for(const u of [.04,f[2+i].long-.24])block(f[2+i],u,u+.2,28.4,29.9,.07)})
    // The stucco field and the portal to the garden, with the arms of Kanitz and Kyaw.
    const g=f[6],c=g.long/2;loose('#c5a67b',PLAIN,()=>{block(g,c-.62,c+.62,20,22.2,.06);block(g,c-.72,c+.72,22.2,22.45,.14)})
    const w=face(g.at(c-2.2,.1),g.at(c+2.2,.1));loose('#8c7f72',PLAIN,()=>{for(const s of [-1,1]){const [x,z]=w.at(2.2+s*1.2,.2);block(w,2.2+s*1.2-.34,2.2+s*1.2+.34,10,10.6,.5,-.6);k.cone(x,z,.2,.17,10.6,12.7,10);block(w,2.2+s*1.2-.3,2.2+s*1.2+.3,12.7,13,.45,-.6)}m.arch(w,2.2,11.9,11.9,.62,.24,.14,12);for(let i=0;i<9;i++){const h=v=>13+Math.sin(v/9*Math.PI)*1.15;k.beam(V(w,.5+i*.378,h(i),.2),V(w,.5+(i+1)*.378,h(i+1),.2),.5,.2)}})
    loose('#a0604f',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>V(w,2.2+Math.cos(i/11*Math.PI)*1.5,13+Math.sin(i/11*Math.PI)*1,.06))));loose('#8d3f3c',PLAIN,()=>block(w,1.45,2.1,13,13.7,.2));loose('#5f7780',PLAIN,()=>block(w,2.3,2.95,13,13.7,.2))
    // Roofs: a low one over the round part, a steep one over the square part, the louvred storey and the lantern.
    const rest=[G(-5.95,-25),G(-15.35,-25),...ROUND];lay(slopes(rest,30.5,[[...G(AXIS,-25),33],[...G(AXIS,-13.4),33]]).slice(1),30.5,{over:.55})
    const sq=box(-15.35,-5.95,-33.6,-24.2),in1=grow(sq,-1.45),[x,z]=G(AXIS,-28.9);lay(sq.map((q,i)=>{const j=(i+1)%4;return [on(q,30.5),on(sq[j],30.5),on(in1[j],33.9),on(in1[i],33.9)]}),30.5,{over:.55})
    const bell=facesOf(in1);paint('#8d857b',PLASTER,()=>k.solid(in1,33.6,36.2,{openings:bell.flatMap(h=>ranks(h,[[35.1,[1.5,h.long-1.5],1.2,1.3,{kind:'segment',back:'dark',bars:[2,2],e:.1}]]))}));loose('#6f6a63',PLAIN,()=>bell.forEach(h=>[0,h.long/2,h.long].forEach(u=>block(h,u-.16,u+.16,33.8,36.1,.08))))
    lay(slopes(in1,36.2,[[x,z,38.8]]),36.2,{ink:LEAD,over:.45,skirt:{ink:LEAD,kind:PLAIN}})
    helmet(x,z,[[[2,37.6],[1.95,38.2]],{posts:8,r:1.75,y0:38.2,y1:39.2},{posts:8,r:1.5,y0:39.2,y1:42},[[2.15,42],[1.5,42.9],[.85,44.3],[.14,46]]],{ink:LEAD,dark:'#59646a',tip:2.8})
    loose(LEAD,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854,P=(r,b,y)=>[x+Math.sin(a+b)*r,y,z-Math.cos(a+b)*r];k.polygon([P(2.12,.34,42),P(2.12,-.34,42),P(1.95,0,43.1)].reverse());k.polygon([P(2.12,.34,42),P(2.12,-.34,42),P(1.95,0,43.1)])}})
  })
  k.using(story(['Entrance','Eingang'],['Red sandstone columns carry the balcony over the entrance. The low windows above belonged to a half storey.','Säulen aus rotem Sandstein tragen den Balkon über dem Eingang. Die niedrigen Fenster darüber gehörten zu einem Halbgeschoss.']),()=>{
    const f=facesOf(FRONT),g=f[0],l=g.long,c=l/2,sides=[[16,[1.9],...high],[12,[1.9],...high],[20,[1.2,2.8],...eye]];paint(OCHRE,PLASTER,()=>k.solid(FRONT,8,21.8,{openings:[...ranks(g,[[20,[1.5,3.4,c,l-3.4,l-1.5],.95,1.1,{bars:[2,2],e:.08}],[16.1,[1.9,l-1.9],1.5,2.3,{kind:'segment',bars:[3,4],e:.25}],[12,[1.9,l-1.9],1.5,2.2,{kind:'segment',bars:[3,4],e:.25}],[16.2,[c],1.8,1.7,{kind:'round',bars:[2,2],e:.2}],[11.5,[c],1.9,2.9,{kind:'round',back:'door',bars:null}]]),...ranks(f[1],sides),...ranks(f[3],sides)]}))
    strings(FRONT,[18.3,18.75,21.2],{ink:'#a8957c',out:.16,h:.26,skip:[2]});loose(BARE,PLAIN,()=>{for(const u of [-.03,l-.87])for(let i=0;i<13;i++)block(g,u,u+.9,9.9+i*.64,10.38+i*.64,.1)})
    loose('#a37268',PLAIN,()=>{for(const s of [-1,1]){const [x,z]=g.at(c+s*1.55,.38);k.cone(x,z,.27,.23,10.5,13,12)}});loose('#94897a',PLAIN,()=>{for(const s of [-1,1]){block(g,c+s*1.55-.4,c+s*1.55+.4,9.8,10.5,.8);block(g,c+s*1.55-.36,c+s*1.55+.36,13,13.3,.75)}block(g,c-2.1,c+2.1,13.3,13.75,.8);block(g,c-1.95,c+1.95,13.75,14.75,.72);block(g,c-2.15,c+2.15,14.75,14.92,.9);m.arch(g,c,11.95,11.95,.98,.25,.14,12);block(g,c-.22,c+.22,12.8,13.4,.35)})
    const top=[[...G(-13.3,-33.6),23.5],[...G(-8,-33.6),23.5]];lay(slopes(FRONT,21.8,top).filter((_,i)=>i!==2),21.8,{over:.5});brows(g,[c],21.8,.45,{back:1.4,w:1.1,h:.45});loose(STONE,PLAIN,()=>{block(g,c-1.7,c+1.7,9.7,9.95,1.6);block(g,c-1.4,c+1.4,9.95,10.08,1.2)})
  })

  /* ---- Terraces and stairs ---- */
  k.using(story(['Terraces and garden stairs','Terrassen und Gartentreppe'],['Five walls of field stone hold the terraces between the palace and the garden. A straight stair of about seventy steps climbs through them.','Fünf Mauern aus Bruchstein halten die Terrassen zwischen Schloss und Garten. Eine gerade Treppe mit rund siebzig Stufen steigt durch sie hinauf.']),()=>{
    STEPS.forEach(([a,b,c,d,y],i)=>{const r=box(a,b,c,d),f=facesOf(r)[2];paint(WALL,RUBBLE,()=>k.solid(r,-6,y,{top:i?['#7d8f4c',EARTH]:['#a59c86',PAVING],out:.12}));const u=AXIS-a;loose('#a39c8e',PLAIN,()=>{block(f,-.1,u-1.7,y-.02,y+.24,.22,-.4);block(f,u+1.7,f.long+.1,y-.02,y+.24,.22,-.4)});loose(STONE,ASHLAR,()=>{for(const s of [-1,1])block(f,u+s*1.75-.35,u+s*1.75+.35,y-1.5,y+.75,.45,-.5)})})
    const n=72,s0=1.6,s1=33.6;loose('#8a8478',PLAIN,()=>{for(let i=0;i<n;i++){const s=s0+(s1-s0)*i/n,y=10-13*(i+1)/n;k.solid(box(AXIS-1.3,AXIS+1.3,s,s+(s1-s0)/n),y-.9,y+.18,{under:false})}})
    // The small gate in the upper wall, ivy, roses.
    const e=face(G(-7.2,6.4),G(-3,6.4));loose('#2c2a28',PLAIN,()=>{plate(e,1.2,2.6,4.1,5.4,.16);k.polygon(Array.from({length:9},(_,i)=>V(e,1.9+Math.cos(i/8*Math.PI)*.7,5.4+Math.sin(i/8*Math.PI)*.45,.16)))})
    for(const [t0,t1,s,y] of [[-19,-13,.5,10],[-18.5,-13,6.6,7],[-24,-13,13.4,4],[-7,-3,.5,10]])for(let t=t0;t<t1;t+=1.1){const [x,z]=G(t,s+roll()*.5);p.tree(x,z,{kind:'bush',h:1.3+roll(),y:y-1.4+roll()*.6,ink:roll()<.5?'#4f7038':'#5f7d3c'})}
    for(const [t,s,y] of [[-4,14.2,1],[4,13.8,1],[9,22,-1],[16,13,1],[-20,22,-1],[2,7,4],[8,7.2,4]])p.tree(...G(t,s),{kind:'bush',h:1.1+roll(),y,ink:'#64813f'})
  })
  k.lid(Array.from({length:14},(_,i)=>[35+Math.cos(i*.4488)*2.8,32+Math.sin(i*.4488)*2.8]).reverse(),ground(35,32)+.4)
  for(let i=0;i<60;i++){const a=roll()*6.283,r=Math.sqrt(roll())*2.6;p.tree(35+Math.cos(a)*r,32+Math.sin(a)*r,{kind:'bush',h:.45,y:ground(35,32)+.35,ink:r<1?'#c9c04a':r<2?'#9c2f3c':'#d9a3ac'})}

  /* ---- The farm building and the wall of the garden ---- */
  {const f=house(FARM,-5,5.4,{0:[[3.9,[2.4,5.2,8],.9,1.3],[.6,[2.4,8],1,1.6]],1:[[3,[2,5,8,11,14,16.6],1.1,1.7]],2:[[3.7,[2.4,5.4,8.4],1,1.5],[0,[2,4.6,8.6],1.1,1.6],[-1.7,[6.6],1.4,2.4,{back:'door',bars:null}]],3:[[3,[2.2,5.4,8.6,11.8,15],1.1,1.7],[0,[3.8,10,15],1.1,1.4]]},{ink:'#cfa566'});F.hip(FARM,5.4,[-19.2,35.5,10.7],[-11.4,44.3,10.7],{ink:'#6b4b40',over:.45});flue(-15,39.6,9.6,12.2,.9,40);void f}
  climb([[57.5,32.5],[48,45],[37.8,59.6],[25,76.5]].map(q=>[...q,ground(...q)+1.7]),{thick:.6,merlons:false});climb([[71,14],[77.5,11.4],[88,2]].map(q=>[...q,ground(...q)+1.3]),{thick:.6,merlons:false})
  // The bridge over the Mandau.
  k.using(story(['Bridge over the Mandau','Mandaubrücke'],['Two arches of sandstone lead from the village street to the palace.','Zwei Bögen aus Sandstein führen von der Dorfstraße zum Schloss.']),()=>{
    const r=[[72.2,43],[68.9,46],[85.4,64.6],[88.5,61.8]],y=Math.max(ground(71,45),ground(87,63))+.35,f=facesOf(r);paint('#b9a27c',ASHLAR,()=>k.solid(r,y-6,y,{top:['#8f8a80',PAVING],openings:[1,3].flatMap(i=>[7.4,17.4].map(u=>[f[i].at(u),y-5.6,'round',7.6,4.7,1.5,'dark']))}));loose('#a8977a',ASHLAR,()=>[1,3].forEach(i=>block(f[i],0,f[i].long,y-.05,y+.95,.06,-.35)))
  })

  /* ---- The gate house of the old castle in its pond ---- */
  k.using(story(['Old Castle: the gate house','Altes Schloss: das Torhaus'],['Only the gate house is left of the moated castle that Ulrich von Nostitz built from 1546. The rest was pulled down in 1780. The arms above the gate belong to its Renaissance portal.','Vom Wasserschloss, das Ulrich von Nostitz ab 1546 baute, steht nur noch das Torhaus. Das Übrige wurde 1780 abgebrochen. Das Wappen über dem Tor gehört zum Renaissanceportal.']),()=>{
    const B=-4.6,dark='#77736c',W=[1,1.45,{bars:[2,3],rim:dark,e:.2}],f=facesOf(GATE),g=f[1],c=g.long/2,gate={kind:'round',back:'door',bars:null,rim:null,deep:.7}
    paint(WHITE,PLASTER,()=>k.solid(GATE,B-1.5,9.4,{openings:[...ranks(g,[[7,[1.6,4.05,6.5,8.95],...W],[2.3,[2.8,7.8],...W],[-2.8,[c],2.9,3.6,gate],[-1.4,[2.2],.5,.9,{bars:null,rim:null,back:'dark'}]]),...ranks(f[3],[[7,[2.3,5.25,8.2],...W],[2.3,[2.6,5.25,7.9],...W],[-2.7,[c],3,3.7,gate],[-1.4,[8.4],.5,.9,{bars:null,rim:null,back:'dark'}]]),...ranks(f[0],[[7,[2.5,5.4],...W]]),...ranks(f[2],[[7,[2.5,5.4],...W]])]}))
    loose(dark,PLAIN,()=>{for(const [h,us] of [[g,[.2,2.8,5.25,7.7,10.3]],[f[3],[.2,1.2,3.75,6.75,9.4,10.35]],[f[0],[.2,3.95,7.5]],[f[2],[.2,3.95,7.4]]]){block(h,-.12,h.long+.12,4.75,5.3,.2);block(h,-.12,h.long+.12,8.85,9.35,.22);for(const u of us)block(h,u-.24,u+.24,5.3,8.85,.09)}for(const u of [-.03,f[3].long-.87])for(let i=0;i<14;i++)block(f[3],u+(i%2&&u>0?.3:0),u+(i%2&&u<0?.6:.9),B+i*.67,B+.6+i*.67,.08)})
    // The splayed foot with its grooves and the small tiled ledges.
    const foot=[[0,c-2.35],[c+2.35,g.long]];paint(WHITE,PLASTER,()=>{for(const [a,b] of foot){const r=[g.at(a?a:-.5,-.2),g.at(a?a:-.5,.45),g.at(a?b+.5:b,.45),g.at(a?b+.5:b,-.2)];k.solid(r[0][0]*r[1][1]-r[1][0]*r[0][1]+r[1][0]*r[2][1]-r[2][0]*r[1][1]+r[2][0]*r[3][1]-r[3][0]*r[2][1]+r[3][0]*r[0][1]-r[0][0]*r[3][1]>0?r.reverse():r,B-1.4,.1)}});loose('#a9a498',PLAIN,()=>{for(const [a,b] of foot)for(let i=0;i<6;i++)block(g,a?a:-.5,a?b+.5:b,B+.5+i*.72,B+.56+i*.72,.47,.4)});loose(TILE,PLAIN,()=>{for(const [a,b] of foot)k.quad(V(g,a?a:-.55,.08,.52),V(g,a?b+.55:b,.08,.52),V(g,a?b:b,.36,.02),V(g,a?a:0,.36,.02))})
    // The portal: columns, frieze, scrolls, arms and a shell with a ball.
    loose('#8d7f6c',PLAIN,()=>{for(const s of [-1,1]){const [x,z]=g.at(c+s*2,.62);block(g,c+s*2-.36,c+s*2+.36,B,B+.75,1);block(g,c+s*2-.36,c+s*2+.36,B+.75,B+4.1,.35);k.cone(x,z,.25,.2,B+.75,B+3.85,12);block(g,c+s*2-.34,c+s*2+.34,B+3.85,B+4.1,.95);const [i,j]=g.at(c+s*2.1,.6);k.cone(i,j,.05,.24,B+5.1,B+5.3,8);k.cone(i,j,.24,.05,B+5.3,B+5.5,8)}block(g,c-2.5,c+2.5,B+4.1,B+4.85,.8);block(g,c-2.65,c+2.65,B+4.85,B+5.1,1);m.arch(g,c,B+2.15,B+2.15,1.45,.42,.3,14);for(const s of [-1,1])block(g,c+s*1.66-.22,c+s*1.66+.22,B,B+2.15,.3)
      k.plate(g.frame(c,.55),[[-2.1,B+5.1],[2.1,B+5.1],[1.95,B+5.6],[1.35,B+5.85],[1.05,B+6.4],[.95,B+6.95],[1.1,B+7],[1.1,B+7.25],[.7,B+7.45],[.3,B+7.95],[-.3,B+7.95],[-.7,B+7.45],[-1.1,B+7.25],[-1.1,B+7],[-.95,B+6.95],[-1.05,B+6.4],[-1.35,B+5.85],[-1.95,B+5.6]],[],.5);const [x,z]=g.at(c,.35);k.cone(x,z,.05,.24,B+7.95,B+8.2,8);k.cone(x,z,.24,.05,B+8.2,B+8.45,8)});loose('#aba08e',PLAIN,()=>{block(g,c-.5,c+.5,B+5.35,B+6.7,.9);block(g,c-.28,c+.28,B+5.6,B+6.2,.98);block(g,c-1.9,c+1.9,B+4.3,B+4.65,.86)})
    loose('#c9b98f',PLAIN,()=>block(f[3],c-.8,c+.8,.3,1,.16));loose('#9c3c36',PLAIN,()=>block(f[3],c-.55,c-.1,.4,.9,.2));loose('#3f5f8c',PLAIN,()=>block(f[3],c+.1,c+.55,.4,.9,.2));loose(dark,PLAIN,()=>m.arch(f[3],c,B+2.2,B+2.2,1.5,.35,.1,14))
    // The bell-shaped tiled roof.
    const i1=grow(GATE,-1.15);lay(GATE.map((q,i)=>{const j=(i+1)%4;return [on(q,9.4),on(GATE[j],9.4),on(i1[j],10.4),on(i1[i],10.4)]}),9.4,{ink:TILE,over:.6});const i2=grow(GATE,-2.2);lay(i1.map((q,i)=>{const j=(i+1)%4;return [on(q,10.4),on(i1[j],10.4),on(i2[j],12),on(i2[i],12)]}),10.4,{ink:TILE,over:.02});lay(slopes(i2,12,[[76,-42.7,13.9],[80.5,-38,13.9]]),12,{ink:TILE,over:.02});for(const [x,z] of [[76.2,-42.5],[80.3,-38.2]])flue(x,z,13.2,14.6,.55,46,'#e6e0d2')
    // The two wings and the one along the yard.
    const e=house(EAST,B-1.5,4.9,{1:[[2.6,[3.6,8.4],...W],[-2,[9],...W],[-.6,[5.4],.5,.7,{bars:null}],[-3.5,[2.8],1.1,2.2,{back:'door',bars:null}]],2:[[2,[2.7],...W],[-2.6,[2.7],...W]],3:[[2.6,[3,7],...W]]},{ink:WHITE}),w=house(WEST,B-1.5,4.9,{1:[[2.6,[2,4.6],...W],[-2,[3.2],...W]],0:[[2.4,[2.6],...W]],3:[[2.6,[3.4,6.6],...W],[-3.5,[2],1.1,2.2,{back:'door',bars:null}]]},{ink:WHITE})
    const gab=(r,end)=>{const h=facesOf(r)[end],[a,b,o]=[r[(end+2)%4],r[(end+3)%4],h.long/2],mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],r0=mid(r[end],r[(end+1)%4]),r1=mid(a,b),y=4.9,t=7.9,i=(end+1)%4,j=(end+3)%4
      lay([[on(r[i],y),on(r[(i+1)%4],y),[...r1,t],[...r0,t]],[on(r[j],y),on(r[end],y),[...r0,t],[...r1,t]]],y,{ink:TILE,over:.3,skirt:{ink:WHITE,kind:PLASTER}})
      paint(WHITE,PLASTER,()=>k.plate(h.frame(o,.18),[[-o,y-.2],[o,y-.2],[o,y+.5],[o*.76,y+.75],[o*.76,y+1.3],[o*.5,y+1.6],[o*.5,y+2.2],[o*.24,y+2.5],[o*.24,y+3.3],[0,y+3.7],[-o*.24,y+3.3],[-o*.24,y+2.5],[-o*.5,y+2.2],[-o*.5,y+1.6],[-o*.76,y+1.3],[-o*.76,y+.75],[-o,y+.5]],[],.4));loose(dark,PLAIN,()=>{for(const [u,q] of [[0,.5],[.24,1.3],[.5,2.2],[1.5,2.2],[1.76,1.3],[2,.5],[1,3.7]].map(([v,q])=>[v*o,q])){const [x,z]=h.at(u,-.02);k.cone(x,z,.06,.18,y+q,y+q+.2,7);k.cone(x,z,.18,.03,y+q+.2,y+q+.5,7)}})}
    gab(EAST,2);gab(WEST,0);loose(dark,PLAIN,()=>{block(e[1],0,e[1].long,4.4,4.85,.16);block(w[1],0,w[1].long,4.4,4.85,.16)})
    house(YARD,B-1,1.6,{1:[[.4,[3,7,11],...W],[-2.6,[3,11],...W]],2:[[.4,[4,8,12],...W],[-2.6,[4,8,12],...W]],3:[[.2,[2.6],...W]]},{ink:WHITE});F.hip(YARD,1.6,[91.7,-34.8,4.4],[100.4,-43,4.4],{ink:'#7d4a3b',over:.35})
  })
  k.using(story(['Bridge to the Old Castle','Brücke zum Alten Schloss'],['The bridge with its low arches crosses the pond to the gate. A stone figure stands at its end.','Die Brücke mit ihren flachen Bögen führt über den Teich zum Tor. An ihrem Ende steht eine steinerne Figur.']),()=>{
    const r=[[74.3,-39.6],[51.8,-20],[54,-17.4],[76.6,-37.1]],f=facesOf(r),y=-4.35;paint('#a08c70',ASHLAR,()=>k.solid(r,y-3,y,{top:['#8b8a5c',EARTH],openings:[0,2].flatMap(i=>[5,10,15,20,25].map(u=>[f[i].at(u),y-2.4,'round',3.8,2.05,1.6,'dark']))}));loose('#98866c',ASHLAR,()=>[0,2].forEach(i=>block(f[i],i?1.2:.2,f[i].long-(i?.2:1.2),y-.05,y+.28,.08,-.35)));loose('#b7b0a0',PLAIN,()=>k.solid([[75,-38.8],[52.6,-19.1],[53.1,-18.5],[75.5,-38.2]],y,y+.05))
    for(const [x,z] of [[69.6,-35.2]]){loose('#7d7466',PLAIN,()=>{k.cone(x,z,.34,.3,y,y+.6,8);k.cone(x,z,.3,.2,y+.6,y+1.4,8);k.cone(x,z,.2,.27,y+1.4,y+1.95,8);k.cone(x,z,.27,.08,y+1.95,y+2.1,8);k.cone(x,z,.1,.14,y+2.1,y+2.28,8);k.cone(x,z,.16,.05,y+2.28,y+2.5,8)})}
  })

  /* ---- Trees and people ---- */
  for(let i=0;i<7;i++)for(const o of [-3.4,3.4]){const s=-48-i*5.6;const [x,z]=G(AXIS+o*1.5,s);p.tree(x,z,{kind:'round',h:7+roll(),ink:'#5f7d3c'})}
  for(const [x,z,h,ink,kind] of [[-1,34,9,'#36532f','cypress'],[14,48,17,'#6b3f45'],[24,52,15,'#53703a'],[-34,46,19,'#6b3f45'],[-40,30,17,'#4d6a36'],[30,-3,11,'#5d7a3e'],[24,-10,10,'#53703a'],[60,-6,12,'#5d7a3e'],[62,-14,9,'#6d8446'],[96,-22,18,'#53703a'],[104,-30,17,'#5d7a3e'],[62,-44,20,'#36532f','fir'],[78,6,8,'#5d7a3e'],[90,-4,9,'#5d7a3e']])p.tree(x,z,{kind:kind??'round',h,ink})
  for(const [x,z] of [[69,-46],[82,-30],[86,-27.5],[72,-39.4],[40,52],[55,28],[60,24],[45,40]])p.tree(x,z,{kind:'bush',h:1+roll()*.8,ink:'#64813f'})
  for(const [t,s,y] of [[-12,-40,0],[-9,-43,0],[-15,-1.5,10.05],[-6,-1,10.05],[AXIS,20,null],[-8,34,0],[4,36,0],[0,10,4.02]]){const [x,z]=G(t,s);if(y!==null)p.person(x,z,roll()*360,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)],...y?{y}:{}})}
}

export const castle=surveyed({
  id:'hainewalde',office:'sn',survey:220,name:['Hainewalde Palace','Schloss Hainewalde'],place:['Hainewalde near Zittau, Saxony','Hainewalde bei Zittau, Sachsen'],spot:[14.7081,50.9151],zero:289,seed:43,reach:120,farthest:1100,
  field:[10,5,260,260],shade:[20,0,125],fields:0,soil:{uGrass:'#6f8a45',uDry:'#8c9753',uSoil:'#85785f',uRock:'#918b80',uTree:'#3f5a31'},sun:[165,42],air:['#7ea9d3','#dde6ea'],
  stages:[[2025,['Today','Heute'],['Two houses of one family: the baroque palace on the hill, saved from decay since 2001, and the gate house of the older castle in the pond, where people live.','Zwei Häuser einer Familie: das Barockschloss am Hang, das seit 2001 vor dem Verfall gerettet wird, und das bewohnte Torhaus der älteren Burg im Teich.']]],
  home:[[4,9,0],138,17,120],mini:{view:[[0,12,0],116,24,170],foot:-10},
  sights:[
    [['Garden front','Gartenseite'],[-6,13,-2],140,6,62],[['Round tower and portal','Runder Turm und Portal'],[-13,19,0],140,8,34],[['Tower and drive','Turm und Auffahrt'],[-29,24,-18],312,16,60],[['Entrance','Eingang'],[-32,14.5,-22],318,3,17],
    [['Old Castle in the pond','Altes Schloss im Teich'],[77,1,-38],236,9,44],[['Renaissance portal','Renaissanceportal'],[75.5,-1,-37.4],228,8,17],[['Terraces from the side','Terrassen von der Seite'],[2,5,10],85,20,56],[['Both houses from above','Beide Häuser von oben'],[28,3,-14],165,42,150]],
  story:[
    ['Ulrich von Nostitz began a moated castle with four wings at Hainewalde in 1546. In the 18th century it had become too narrow for its owners.','Ulrich von Nostitz begann 1546 in Hainewalde ein Wasserschloss mit vier Flügeln. Im 18. Jahrhundert war es seinen Besitzern zu eng geworden.'],
    ['From 1749 to 1755 Samuel Friedrich von Kanitz had a new palace built above a terraced garden. After 1778 Ernst August Rudolph von Kyaw completed it and laid out an English park; the old castle was pulled down in 1780, except for its gate house.','Von 1749 bis 1755 ließ Samuel Friedrich von Kanitz ein neues Schloss über einem Terrassengarten bauen. Nach 1778 vollendete es Ernst August Rudolph von Kyaw und legte einen englischen Park an; die alte Burg wurde 1780 bis auf das Torhaus abgebrochen.'],
    ['The village of Großschönau bought the palace in 1927. From spring to late summer 1933 the National Socialists held opponents prisoner here. After 1945 refugees found shelter, then the rooms were flats until the 1970s. An association has been repairing the empty house since 2001.','1927 kaufte die Gemeinde Großschönau das Schloss. Vom Frühjahr bis zum Spätsommer 1933 hielten die Nationalsozialisten hier Gegner gefangen. Nach 1945 fanden Flüchtlinge Unterkunft, danach gab es Wohnungen bis in die 1970er Jahre. Seit 2001 saniert ein Verein das leere Haus.']],
  about:['Walls, roofs, terraces and the ground follow the official building, surface and terrain models of Saxony. Windows, portals and the lantern were placed after photographs; their sizes are estimated. The damaged plaster of the palace is shown only by its bare corners. The model does not show the rooms.','Mauern, Dächer, Terrassen und Gelände folgen den amtlichen Gebäude-, Oberflächen- und Geländemodellen Sachsens. Fenster, Portale und Laterne wurden nach Fotos gesetzt, ihre Maße sind geschätzt. Den schadhaften Putz des Schlosses deuten nur die kahlen Ecken an. Räume zeigt das Modell nicht.'],
  sources:[['Schloss Hainewalde: history of the palace (in German)','https://www.schloss-hainewalde.de/schlossgeschichten/geschichte-11/']],
  look:{wall:['#e0cfa8',PLASTER],roof:['#7a4a3c'],without:DRAWN},woods:[2200,.6],clear:(x,z)=>within(OPEN,x,z),land,more
})
