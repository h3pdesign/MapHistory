import {arc,at,CLOTH,EARTH,frame,PLAIN,PLASTER,rect,WATER,WOOD} from './kit.js'
import {props} from './props.js'
import {between,chance} from './ruin.js'
import {LOOKS,maya,outside,soft} from './maya.js'

// Copán, in metres around 89.1415 W, 14.838 N, 597 m above the sea: the level of the Great Plaza. The river lies some ten metres lower.
const KNOWN=[[-60,-210,0],[-60,-120,0],[-60,-40,0],[-20,-20,0],[40,-120,0],[80,-90,0],[-100,-100,0],[-160,-60,2.4],[-150,60,1.6],[-170,-200,1],[-60,-300,1],[30,-280,.6],[120,-190,-1.4],[130,-90,-2.4],[130,0,-5],[126,70,-7],[120,150,-7.6],[-110,120,1],[-60,215,1],[0,215,1],[50,215,1],[40,280,-.6],[-30,290,.6],[-120,230,1],[-240,-120,2],[-240,60,2],[-42,44,0],[-70,80,0],[20,50,0],[20,107,0],[-40,110,0],[60,90,-1],[50,165,0],[-40,165,0],[33,-26,0],[70,20,-1]]
const known=between(KNOWN),BOX=[-560,-560,560,560],beyond=(x,z)=>Math.max(BOX[0]-x,x-BOX[2],BOX[1]-z,z-BOX[3])
// The river, [x, z, level of the water]. Until about 1935 it ran along the foot of the Acropolis and carried off its eastern side; then it was led away.
const TODAY=[[892,-487,-5],[877,-248,-6],[800,-90,-7],[691,-10,-8],[540,10,-8.6],[405,64,-9.4],[285,130,-10.4],[130,215,-11.6],[76,300,-12.4],[45,430,-13.4],[30,600,-14.6],[12,745,-15.6],[-160,752,-16.4],[-420,650,-17]],OLD=[[892,-487,-5],[877,-248,-6],[740,-130,-7],[560,-90,-7.8],[400,-84,-8.4],[250,-84,-9],[158,-60,-9.5],[118,-8,-10],[106,60,-10.4],[102,140,-11],[98,220,-11.6],[76,300,-12.4],[45,430,-13.4],[30,600,-14.6],[12,745,-15.6],[-160,752,-16.4],[-420,650,-17]]
const course=year=>year>1000&&year<=1930?OLD:TODAY
const near=(l,x,z)=>{let d=1e9,h=0;for(let i=1;i<l.length;i++){const [ax,az,ay]=l[i-1],ex=l[i][0]-ax,ez=l[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez))),q=Math.hypot(ax+ex*t-x,az+ez*t-z);if(q<d){d=q;h=ay+(l[i][2]-ay)*t}}return [d,h]}
const bare=(x,z,natural,year)=>{let d=1e9;for(const [a,b] of KNOWN)d=Math.min(d,Math.hypot(a-x,b-z));const own=natural-soft(-8,10,natural)*7-2,w=soft(130,45,d),y=w?own+(known(x,z)-own)*w:own,[e,h]=near(course(year),x,z),bed=h-1.4;return e<80?bed+(Math.max(y,h+1)-bed)*soft(15,year>1000&&year<=1930?24:46,e):y}
export function land(x,z,natural,year=780){const y=bare(x,z,natural,year);if(year<=1000)return y;const wood=soft(40,70,near(course(year),x,z)[0]);return y+(natural-1-y)*soft(-6,40,beyond(x,z))*wood}
const W90=270,E90=90,S180=180
const F={
  stairs:frame(33,-26,W90),eleven:frame(-42,44,0),sixteen:frame(20,107,W90),two:frame(80,-194,W90),four:frame(-62,-164,0),east:frame(1,-62,W90),west:frame(-38,-60,E90),mouth:frame(49,14,S180),mat:frame(26,16,S180),eighteen:frame(65,136,0),thirteen:frame(-61,101,E90)
}
const ACRO=[[-93,29],[-84,30],[8,28],[16,1],[88,0],[100,20],[98,80],[94,150],[76,187],[-84,181],[-86,166],[-92,61]],CUT=[[-93,29],[-84,30],[8,28],[16,1],[84,0],[80,30],[70,66],[73,110],[76,187],[-84,181],[-86,166],[-92,61]]
const EAST=[[10,2],[90,2],[98,24],[97,80],[92,148],[46,148],[46,84],[10,78]],EASTCUT=[[10,2],[82,2],[78,32],[69,66],[71,112],[73,148],[46,148],[46,84],[10,78]]
const NORTH=[[-129,-252],[-67,-268],[-9,-264],[-5,-262],[-4,-178],[-10,-177],[-17,-254],[-51,-256],[-64,-254],[-115,-242],[-112,-165],[-136,-163],[-142,-184],[-144,-216]],EASTBLOCK=[[-4,-262],[20,-262],[74,-240],[90,-208],[97,-177],[30,-169],[-8,-165]]
const CLEAR=[[[-150,-270],[80,-268],[104,-180],[104,-60],[120,-40],[92,10],[92,190],[84,270],[-30,290],[-96,240],[-124,180],[-120,40],[-180,-20],[-270,-110],[-270,-130],[-150,-140]]]
const clearing=(x,z)=>Math.min(...CLEAR.map(r=>outside(r,x,z)))
// What Stephens and Catherwood had cut free in 1839: the statues and a way to them.
const HACKED=[[[-116,-240],[-14,-252],[-6,-170],[-2,-10],[-90,-6],[-108,-150]],[[-10,64],[-64,66],[-60,140],[-14,140]]],hacked=(x,z)=>Math.min(...HACKED.map(r=>outside(r,x,z)))
const ccw=r=>r.reduce((s,[a,b],i)=>{const [c,d]=r[(i+1)%r.length];return s+a*d-c*b},0)>0?r.slice().reverse():r

export function build(k,ground){
  const G=(x,z)=>ground(x,z,780),W=(x,z)=>ground(x,z,2025),m=maya(k,G),own=props(k,G),{person,tree}=own,{pyramid,stair,shrine,comb,mask,ruler,rainmask,palace,court,stela,hut,palm,mound,way,tiles,loose,paint,spot,strip}=m
  const during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw),pale=(o,by)=>({...o,...by})
  const EARLY=[0,700],HIGH=[700,1000],BOTH=[0,1000],WILD=[1000,1930],NOW=[1930,1e4],RUIN=[1000,1e4],red=pale(LOOKS.red,{body:'#a83a2b',stair:'#d8c8ac'}),today=pale(LOOKS.today,{body:'#a6a28a',trim:'#aaa58e',comb:'#9d9a83',stair:'#b0a992',skin:'#b3a58d',high:'#b5ab93',floor:'#8d9668'})
  const box=(look,f,...q)=>paint(look.body,look.kind,()=>m.box(f,...q)),trim=(look,f,...q)=>paint(look.trim,look.kind,()=>m.box(f,...q)),flat=look=>[look.floor,look.kind],slab=(look,ring,y0,y1,out=.8)=>paint(look.body,look.kind,()=>k.solid(ccw(ring),y0,y1,{out,top:flat(look)}))
  /** What is left of a temple: low broken walls. */
  const stump=(f,l,w,y,look,n=1.6)=>{for(const [a,b,c,d] of [[-l/2+.6,0,1.2,w],[0,-w/2+.6,l-2.4,1.2],[0,w/2-.6,l-2.4,1.2],[l/2-.6,-w*.33,1.2,w*.3],[l/2-.6,w*.33,1.2,w*.3],[0,0,1,w*.5]])box(look,f,a,b,c,d,y-.1,y+.5+Math.abs(chance(a+f.x,b+f.z))*n)}

  /* ---- The Great Plaza ---- */
  // Broad steps on three sides, where thousands could watch the ceremonies.
  function seats(look,r){
    const c=[-62,-205],inner=[4,5,6,7,8,9,10];for(let i=0;i<5;i++){const ring=NORTH.map(([x,z],j)=>{if(j<5||j>10&&j!==10)return [x,z];const e=[[1,0],[1,.0],[1,-1],[0,-1],[0,-1],[-1,-1],[-1,0]][j-4]||[0,0];return [x+e[0]*i*.95,z+e[1]*i*.95]});slab(look,ring,i?i*.62-.05:-1.6,(i+1)*.62,.06)}
    slab(look,EASTBLOCK,-2,3.1,1.4);stair(frame(44,-172,S180-4),5,0,-.4,3.1,96,{look,rise:.6,sink:1.5});slab(look,[[-196,-233],[-150,-240],[-147,-168],[-152,-160],[-196,-162]],-1,4.4,2)
    const t=F.two,worn=r?.3:0;pyramid(t,{base:[-13,13,13],top:[-6,6,7],y0:3,y1:13,n:5,c:.8,corner:'plain',look,worn});stair(t,16.6,3.1,6,13,7,{look:r?today:look,rise:.34,ramps:.6,worn:r?.1:0});if(r)stump(t,9,11,13,look);else shrine(t,-4.6,4.4,11,13,{look,doors:1,rooms:0,panels:3})
    const f=F.four;pyramid(f,{base:[-10.4,10.4,10.4],top:[-4.4,4.4,4.4],y0:-.4,y1:6.2,n:4,c:.8,corner:'plain',look,worn});for(let i=0;i<4;i++)stair(frame(f.x,f.z,i*90),12.4,0,4.4,6.2,4.6,{look:r?today:look,rise:.31,worn:r?.08:0})
    if(!r){palace(frame(32,-237,199),7,60,3.1,{look,doors:12,steps:false,plinth:.6});palace(frame(-135,-207,90),7,16,3.1,{look,doors:3,plinth:.6});palace(frame(-173,-242,180),8,20,4.4,{look,doors:4});palace(frame(-173,-171,0),8,20,4.4,{look,doors:4})}else for(const [x,z,l,w] of [[32,-237,58,6],[-135,-207,15,8],[-173,-242,16,14],[-173,-171,16,14]]){const g=frame(x,z,x===32?289:0);box(look,g,0,0,l,w,3,5+Math.abs(chance(x,z))*1.4,{out:1.2,top:flat(look)})}
    const l=frame(-117,-88,E90);box(look,l,0,0,12,62,-.6,2.2,{out:.6,top:flat(look)});stair(l,8.4,0,5.8,2.2,52,{look,rise:.36,sink:.4});if(!r)palace(l,7,54,2.2,{look,doors:14,steps:false,plinth:.3})
  }
  // Statues of King Waxaklajuun Ub'aah K'awiil and others: [x, z, where they look, height, with an altar].
  const KINGS=[['A',-62,-187,90,3.6,1],['B',-70,-207,90,3.7,1],['C',-65,-226,90,3.6,1],['D',-66,-246,180,3.6,1],['E',-112,-186,90,3.4,0],['F',-37,-219,270,3.3,1],['H',-36,-194,270,3.4,1],['I',-12,-186,270,2.6,1],['4',-60,-146,180,3.3,1],['J',90,-160,90,2.7,0]]
  const statue=(x,z,turn,h,y,r,altar)=>{
    const f=frame(x,z,turn),look=r?pale(today,{body:'#a59e85',skin:'#b7a88d',feather:'#a89d84',high:'#b9ad92',deep:'#847c66'}):red;box(look,frame(x,z,turn),0,0,1.7,1.7,y-.3,y+.3);box(look,f,0,0,h*.2,h*.27,y+.28,y+h,{out:.06});ruler(f,h*.12,0,y+.4,h*.88,look)
    // Glyphs on the back, and an altar shaped like a turtle or a monster in front.
    loose(look.high,PLAIN,()=>{for(let i=0;i<7;i++)for(const b of [-1,1])m.box(f,-h*.105,b*h*.058,.1,h*.09,y+h*(.16+i*.11),y+h*(.245+i*.11))});if(altar)loose(r?'#a0987f':'#b4513a',PLAIN,()=>{m.box(f,2.7,0,1.2,1.5,y-.2,y+.8,{out:.12});for(const b of [-.45,.45])m.box(f,3.36,b,.24,.4,y+.25,y+.6)})
  }
  const stelae=(r)=>{for(const [n,x,z,t,h,a] of KINGS)story([`Stela ${n}`,`Stele ${n}`],n==='J'||n==='E'||n==='I'?['One of the older statues of kings. Stela J is covered with signs woven like a mat, the sign of royal power.','Eine der älteren Königsstatuen. Stele J ist mit Zeichen bedeckt, die wie eine Matte geflochten sind, das Zeichen königlicher Macht.']:['King Waxaklajuun Ub’aah K’awiil in the costume of a god, cut almost in the round, as nowhere else among the Maya. He set up a group of such statues here between 711 and 736.','König Waxaklajuun Ub’aah K’awiil im Gewand eines Gottes, fast vollplastisch gehauen wie nirgends sonst bei den Maya. Zwischen 711 und 736 stellte er hier eine Gruppe solcher Statuen auf.'],()=>statue(x,z,t,h,n==='E'||n==='I'?.6:0,r,a))}

  /* ---- The ball court ---- */
  function ball(look,r){
    slab(look,[[-33,-110],[9,-110],[9,-88],[-32,-88]],-.6,1.6,.8);stair(frame(-12,-98,S180),13,0,10,1.6,38,{look,rise:.4,sink:.4})
    for(const [f,d,l] of [[F.west,22,30],[F.east,12,28]]){
      box(look,f,-1,0,d-2,l,-.6,3.8,{out:.3,top:flat(look)});const g=frame(...at(f,d/2+1,0),f.turn),p=spot(g);court(g,8.6,l,3.8,0,{look});if(r)stump(frame(...at(f,-1,0),f.turn),d*.5,l*.8,3.8,look,2);else palace(frame(...at(f,-1,0),f.turn),Math.min(9,d-3),l-4,3.8,{look,doors:3,backs:true,steps:false,plinth:.2,wall:3,upper:2.6})
      // Three heads of macaws on each side stood for the goals.
      for(const b of [-l*.4,0,l*.4])loose(r?look.high:'#3f8f5c',PLAIN,()=>{m.box(g,.2,b,.9,.7,3.3,4.1);m.box(g,.9,b,.6,.34,3.3,3.8);loose(r?look.high:'#d8a53a',PLAIN,()=>m.box(g,1.2,b,.3,.24,3,3.5))})
    }
    loose(r?'#b5ab93':'#d8b88a',PLAIN,()=>{for(const z of [-74,-61,-48])k.cone(-16.6,z,.5,.5,.02,.14,16)})
  }

  /* ---- Temple 26 with the Hieroglyphic Stairway ---- */
  function glyphs(look,r){
    const f=F.stairs,worn=r?.4:0;pyramid(f,{base:[-22,23,24],top:[-10,8.6,11],y0:-.6,y1:21,n:7,c:1.4,corner:'step',look:r?today:look,worn});stair(f,31,0,9,21,10,{look:r?today:pale(look,{stair:'#c9a184'}),rise:21/63,ramps:1.6,b:.4})
    // 63 steps, on their fronts some 2,200 signs: the longest text of the Maya. Five kings sit on the stair.
    const p=spot(f),run=22/63,up=21/63;for(let q=0;q<2;q++)loose(q?look.high:look.skin,PLAIN,()=>{for(let i=0;i<63;i++)for(let j=0;j<12;j++)if((i+j)%2===q)strip(f,p(31-i*run+.03,.4-4.6+j*.836,i*up+up/2),p(31-i*run+.03,.4-4.6+j*.836+.58,i*up+up/2),up*.72,.07)})
    for(let i=0;i<5;i++){const y=2.8+i*3.9,a=31-y*22/21;ruler(f,a+.5,.4,y,2.7,look)}for(const s of [-1,1])loose(look.high,PLAIN,()=>{for(let i=0;i<14;i++){const y=1+i*1.45;m.box(f,31.4-y*22/21,.4+s*5.8,.7,1,y+.4,y+1.2)}})
    // The altar at its foot is a feathered serpent with an open mouth; the statue in front shows the king who had it built.
    m.serpent(f,30.8,.4,.1,1.5,look);statue(...at(f,37.6,.4),W90,3.5,0,r,0);if(r){stump(frame(...at(f,-1,0),f.turn),13,17,21,look);return}
    shrine(f,-8.6,5.4,17,21,{look,doors:1,door:2.6,rooms:0,panels:5,wall:3.6,upper:3.4});comb(f,-4,-1.4,28,[[13,3.2],[10,2.2]],look,{art:'bands',holes:true})
  }
  const TEXT=[['Hieroglyphic Stairway','Hieroglyphentreppe'],['63 steps with about 2,200 signs, the longest text in the writing of the Maya. It tells the history of the kings and was completed about 755, after the city had lost its great king to little Quiriguá. In the 1930s fallen steps were put back in an order that is only partly right.','63 Stufen mit rund 2200 Zeichen, der längste Text in der Schrift der Maya. Er erzählt die Geschichte der Könige und wurde um 755 vollendet, nachdem die Stadt ihren großen König an das kleine Quiriguá verloren hatte. In den 1930er Jahren wurden gefallene Stufen wieder eingesetzt, nur zum Teil in der richtigen Reihenfolge.']]

  /* ---- The Acropolis ---- */
  function eleven(look,r){
    const f=F.eleven;pyramid(f,{base:[-20,16,50],top:[-15,14.6,31],y0:5.6,y1:15,n:3,c:1,corner:'plain',look,worn:r?.35:0});for(let i=0;i<5;i++)box(look,frame(-42.5,28.6-i*4.6,0),0,0,9.2,101-i*.6,-.6,10.2-i*2.3,{out:.25,top:flat(look)});stair(f,43,0,14,15,17,{look:r?today:look,rise:.42,ramps:1,worn:r?.1:0});stair(frame(...at(f,0,0),S180),26,6,14.6,15,20,{look:r?today:look,rise:.36,ramps:.7})
    if(r){box(look,f,0,0,13,29,14.9,18.2+.2,{out:.2,top:flat(look)});stump(f,12,27,18.3,look,2.4);return}
    palace(f,12.5,29,15,{look,doors:5,backs:true,levels:2,wall:3.6,upper:2.8,steps:false,plinth:.6});for(const s of [-1,1]){const g=frame(...at(f,6.6,s*13),0);rainmask(g,0,0,18.6,3.6,3,look)}
  }
  const ELEVEN=[['Temple 11','Tempel 11'],['King Yax Pasaj dedicated it in 773 in honour of his predecessor. It had two storeys, and huge crocodiles at its corners carried the sky.','König Yax Pasaj weihte ihn 773 zu Ehren seines Vorgängers. Er hatte zwei Stockwerke, und riesige Krokodile an den Ecken trugen den Himmel.']]
  // The terraces of Temple 16 as one body without floors between them, because a whole temple stands inside.
  function terraces(f,look){
    const n=7,rings=[],at_=(i,o)=>m.plan(f,-25+i*2.35-o,27-i*2.6+o,24-i*2.15+o,1.3,'step');for(let i=0;i<n;i++){const y=5.6+i*17.4/n;rings.push(at_(i,.25).map(([x,z])=>[x,y,z]),at_(i,0).map(([x,z])=>[x,y+17.4/n,z]))}
    paint(look.body,look.kind,()=>k.sweep(rings));loose(look.trim,look.kind,()=>{for(let i=0;i<n;i++){const y=5.6+(i+1)*17.4/n,q=at_(i,.12);q.forEach((a,j)=>{const b=q[(j+1)%q.length],v=[[a[0],y-.7,a[1]],[a[0],y+.03,a[1]],[b[0],y+.03,b[1]],[b[0],y-.7,b[1]]];k.quad(...v);k.quad(...v.reverse())})}})
  }
  function sixteen(look,r){
    const f=F.sixteen,o=r?today:look;terraces(f,o);stair(f,33,6,8.6,23,12,{look:o,rise:.36,ramps:1,worn:r?.08:0});if(r)stump(f,12,14,23,look);else{shrine(f,-6.4,6,14.6,23,{look,doors:1,door:2.4,rooms:0,panels:3,wall:3.4,upper:3.2});comb(f,-4,-1.6,30,[[11,3],[8,2]],look,{art:'bands',holes:true})}
    for(const [b,y] of [[0,9.4],[0,14.6]])mask(f,33-(y-6)*1.43+.2,b,y,3.2,2.6,look)
    // Altar Q: sixteen kings around a square stone, each seated on the sign of his name.
    const g=frame(...at(f,36.6,0),f.turn),p=spot(g);loose(r?'#a89f86':'#c08a5a',PLAIN,()=>{for(const a of [-.6,.6])for(const b of [-.6,.6])m.box(g,a,b,.35,.35,6,6.5);m.box(g,0,0,1.85,1.85,6.45,7.2)});loose(r?'#beb297':'#e0b873',PLAIN,()=>{for(let i=0;i<4;i++){const h=frame(g.x,g.z,g.turn+i*90);for(let j=0;j<4;j++){m.box(h,.94,-.68+j*.45,.12,.3,6.52,6.92);m.box(h,.96,-.68+j*.45,.12,.18,6.92,7.1)}}})
  }
  const SIXTEEN=[['Temple 16 and Altar Q','Tempel 16 und Altar Q'],['The highest building stands over the grave of the founder, K’inich Yax K’uk’ Mo’, who came in 426. The altar before it was made in 776 and shows all sixteen kings; the first hands the sceptre to the last.','Das höchste Bauwerk steht über dem Grab des Gründers K’inich Yax K’uk’ Mo’, der 426 kam. Der Altar davor stammt von 776 und zeigt alle sechzehn Könige; der erste reicht dem letzten das Zepter.']]
  /** Rosalila: three storeys, each smaller, red with great birds of the sun in stucco. inner: as it stands in the pyramid. */
  function rosalila(y,room){
    const f=F.sixteen,draw=()=>{const look=pale(red,{body:'#b5382a'});let v=y;for(const [l,w,h,n] of [[12.5,18.5,5.6,3],[8.4,13,4.2,2],[4,8.4,3.1,1]]){m.box(f,0,0,l,w,v,v+h-.3);const p=spot(f);m.box(f,0,0,l+.7,w+.7,v+h-.32,v+h);
      loose('#d9b04a',PLAIN,()=>{for(let i=0;i<n;i++){const b=(i-(n-1)/2)*w/n;for(const s of [-1,1])for(let q=0;q<5;q++)strip(f,p(l/2+.06,b+s*.5,v+h*.72-q*.24),p(l/2+.06,b+s*(w/n*.42),v+h*.86-q*h*.12),.22,.16)}});mask(f,l/2+.1,0,v+h*.3+(n===3?1:0),Math.min(3.4,h*.8),h*.5,pale(look,{skin:'#3f8f5c'}));v+=h}
      loose('#241a14',PLAIN,()=>{for(const b of [-5.6,5.6,0])m.box(f,6.2,b,.16,1.6,y+.1,y+2.3)})}
    k.using(room?{part:'room',ink:'#b5382a',kind:PLASTER}:{ink:'#b5382a',kind:PLASTER},draw)
  }
  const ROSA=[['Rosalila','Rosalila'],['A temple of about 571 to the founder, who had become the sun god. When it was buried, nothing was broken off: it was wrapped in white plaster and built over. In 1989 Ricardo Agurcia found it in a tunnel, with its red paint. A copy of full size stands in the museum.','Ein Tempel von etwa 571 für den Gründer, der zum Sonnengott geworden war. Als man ihn begrub, wurde nichts abgeschlagen: Er wurde in weißen Putz gehüllt und überbaut. 1989 fand Ricardo Agurcia ihn in einem Tunnel, mit seiner roten Farbe. Im Museum steht eine Kopie in voller Größe.']]
  function courts(look,r){
    slab(look,r?CUT:ACRO,-4,6,1.2);slab(look,[[-86,146],[54,146],[76,148],[76,187],[-84,181]],5,8,.8)
    // The East Court lies between broad steps with dancing jaguars.
    const ring=r?EASTCUT:EAST;slab(look,ring,-.6,9,.3);slab(look,[[10,2.4],[r?81:89,2.4],[r?77:92,28],[62,40],[28,40],[28,78],[10,78]],8.9,13,.5)
    stair(frame(28,60,E90),4,9,-1,13,34,{look:r?today:look,rise:.5,sink:.2});stair(frame(45,40,S180),4,9,-1,13,30,{look:r?today:look,rise:.5,sink:.2});for(const s of [-1,1]){const g=frame(...at(frame(30.6,60,E90),0,s*8),E90);loose(look.skin,PLAIN,()=>{m.box(g,.7,0,.3,.9,9.8,11.2);m.box(g,.8,0,.3,.7,11.1,11.8);for(const e of [-1,1]){m.box(g,.75,e*.62,.25,.26,10.3,11);m.box(g,.75,e*.34,.25,.3,9.2,9.9)}});loose(look.high,PLAIN,()=>{for(let i=0;i<4;i++)m.box(g,.9,-.3+i*.2,.2,.08,10,11.1)})}
    story(['Temple 22','Tempel 22'],['Built in 715 by Waxaklajuun Ub’aah K’awiil as a mountain of maize and creation. One enters through the mouth of a monster with teeth of stone, and masks of the mountain god look from the corners.','715 von Waxaklajuun Ub’aah K’awiil als Berg des Maises und der Schöpfung erbaut. Man betritt ihn durch das Maul eines Ungeheuers mit Zähnen aus Stein, und von den Ecken blicken Masken des Berggottes.'],()=>{
      const f=F.mouth;if(r){box(look,f,0,0,12,28,12.8,14,{out:.2,top:flat(look)});for(const [a,b,l,w,h] of [[-5,0,1.4,27,3.4],[0,-13,9,1.4,2.8],[0,13,9,1.4,3.2],[4.6,-8,1.4,11,2.8],[4.6,8,1.4,11,2.6]])box(look,f,a,b,l,w,14,14+h)}else shrine(f,-6,5.4,27,13,{look,doors:1,door:3,rooms:0,panels:0,plinth:1,wall:3.4,upper:3})
      loose(look.high,PLAIN,()=>{for(const s of [-1,1])m.box(f,6.4,s*2.2,1.4,.9,13.6,14.6);for(let i=0;i<7;i++)m.box(f,5.6,-1.35+i*.45,.4,.28,r?16.1:16.2,16.8)});for(const s of [-1,1])for(let i=0;i<2;i++)rainmask(f,r?5.2:5.5,s*11.8,14.1+i*1.5,2.6,1.5,look)})
    if(r){stump(F.mat,8,11,13,look,2.6);stump(F.eighteen,9,9,9,look,2.6)}else{shrine(F.mat,-4,4,11,13,{look,doors:3,door:1.6,rooms:0,panels:3});shrine(F.eighteen,-4.6,4.6,11,9,{look,doors:1,rooms:0,panels:1});palace(frame(90,44,W90),7,26,9,{look,doors:5});palace(frame(88,86,W90),7,22,9,{look,doors:4});palace(frame(14,52,E90),6,30,13,{look,doors:6,steps:false})}
    const t=F.thirteen;box(look,t,0,0,30,22,5.8,10.4,{out:1.2,top:flat(look)});stair(t,21,6,15.4,10.4,10,{look:r?today:look,rise:.34});if(!r){palace(frame(...at(t,-3,0),t.turn),9,18,10.4,{look,doors:3,steps:false});palace(frame(-30,166,0),8,44,8,{look,doors:9});palace(frame(38,166,0),8,40,8,{look,doors:8})}else{box(look,frame(-54,164,0),0,0,14,12,7.9,10.4,{out:.8,top:flat(look)});box(look,frame(26,169,0),0,0,14,18,7.9,11,{out:1,top:flat(look)})}
  }
  const HOMES=[[-9,250,10,44,90],[20,257,10,42,270],[46,253,8,18,0],[65,200,14,24,270],[42,221,12,22,0],[-53,201,13,17,20],[-68,220,10,26,80],[-40,238,12,22,20],[-26,199,7,24,90],[19,203,10,14,90],[-130,62,17,26,90],[-151,-20,12,10,90],[-112,-18,8,18,90],[-152,-74,8,20,14],[-151,-100,6,16,180],[-134,-89,8,14,270],[-168,-86,8,18,106],[-54,-393,16,40,0]]
  const homes=(look,r)=>{for(const [x,z,d,l,t] of HOMES){const f=frame(x,z,t),y=G(x,z);box(r?today:look,f,0,0,d,l,y-2.4,y+1.2,{out:.4,top:flat(r?today:look)});if(r)stump(f,d*.7,l*.8,y+1.2,today,1.2);else palace(f,d*.6,l*.86,y+1.2,{look:LOOKS.cream,doors:Math.max(2,Math.round(l/5)),steps:false,plinth:.3,panels:false,wall:2.5,upper:1.7})}}
  const ACROS=[['Acropolis','Akropolis'],['For four hundred years each king built over the works of those before him. Archaeologists have dug more than four kilometres of tunnels into it.','Vierhundert Jahre lang baute jeder König über die Werke seiner Vorgänger. Archäologen haben mehr als vier Kilometer Tunnel hineingegraben.']]
  const BALL=[['Ball court','Ballspielplatz'],['Finished in January 738, with heads of macaws as goals. Four months later its builder, King Waxaklajuun Ub’aah K’awiil, was taken prisoner by Quiriguá and beheaded.','Im Januar 738 vollendet, mit Köpfen von Aras als Zielen. Vier Monate später wurde sein Erbauer, König Waxaklajuun Ub’aah K’awiil, von Quiriguá gefangen genommen und enthauptet.']]
  const PLAZA=[['Great Plaza','Großer Platz'],['A forest of stone kings. Broad steps on three sides gave room for the spectators.','Ein Wald aus steinernen Königen. Breite Stufen auf drei Seiten boten den Zuschauern Platz.']]
  during(EARLY,()=>{
    slab(red,ACRO,-4,4,1.2);story(...ROSA,()=>{const f=F.sixteen;box(red,f,0,0,24,28,3.9,6,{out:.6,top:flat(red)});stair(f,15.6,4,12.4,6,9,{look:red,rise:.3});rosalila(6,false)})
    for(const [x,z,t,l,h] of [[-40,50,0,40,6],[50,20,180,34,5],[70,90,270,30,4],[-60,110,90,30,4],[34,-28,270,24,7],[0,160,0,60,3]]){const f=frame(x,z,t),y=z<0?-.4:4;box(red,f,0,0,15,l+4,y-.2,y+h,{out:h*.35,top:flat(red)});stair(f,7.6+h*1.2,y+.1,7.4,y+h,9,{look:red,rise:.32});palace(frame(...at(f,-1,0),t),8,l*.8,y+h,{look:red,steps:false,plinth:.4})}
    for(const [f,d] of [[F.west,14],[F.east,12]])court(frame(...at(f,d/2-1,0),f.turn),9,26,3,0,{look:red});for(let i=0;i<4;i++)stela(-66+i*22,-190,180,2.4,{look:red})
  })
  during(HIGH,()=>{story(...PLAZA,()=>seats(red,false));stelae(false);story(...BALL,()=>ball(red,false));story(...TEXT,()=>glyphs(red,false));story(...ACROS,()=>courts(red,false));story(...ELEVEN,()=>eleven(red,false));story(...SIXTEEN,()=>sixteen(red,false))})
  during(BOTH,()=>homes(red,false))
  during(RUIN,()=>{story(...PLAZA,()=>seats(today,true));stelae(true);story(...BALL,()=>ball(today,true));story(...ACROS,()=>courts(today,true));story(...ELEVEN,()=>eleven(today,true));story(...SIXTEEN,()=>sixteen(today,true))})
  during(NOW,()=>{story(...TEXT,()=>glyphs(today,true));homes(today,true)})
  // Rosalila inside Temple 16, seen where the pyramid is cut open.
  during([700,1e4],()=>{const f=F.sixteen;k.using({ink:'#d8ccb2',kind:PLASTER},()=>k.vault(frame(...at(f,.4,0),f.turn),16.4,24,6.2,19.2,21.8,{floor:['#b5a888',PLASTER]}));story(...ROSA,()=>rosalila(6.25,true))})

  /* ---- Rivers, squares, people ---- */
  const stream=(l,span)=>during(span,()=>story(['Copán River','Río Copán'],['It made the valley fertile, and it was a danger as well: later it cut away the eastern side of the Acropolis. About 1935 archaeologists led it away.','Er machte das Tal fruchtbar und war zugleich eine Gefahr: Später riss er die Ostseite der Akropolis fort. Um 1935 leiteten ihn Archäologen um.'],()=>way(l.map(([x,z])=>[x,z]),27,{lift:0,ink:'#6f7f66',kind:WATER,edge:0,every:12,y:(x,z)=>near(l,x,z)[1]})))
  stream(TODAY,BOTH);stream(OLD,WILD);stream(TODAY,NOW)
  during(BOTH,()=>{tiles([[-112,-164],[-115,-242],[-64,-254],[-17,-254],[-8,-164],[98,-174],[98,-60],[60,-50],[60,4],[12,4],[12,32],[-94,32],[-94,2],[-112,-30]],'#e0d4bb',.12,14,PLASTER,G,'floor');tiles([[-60,190],[56,190],[60,235],[-50,240]],'#d8cbb0',.12,12);story(['Road to Las Sepulturas','Straße nach Las Sepulturas'],['A white road led to the quarter of the nobles, more than a kilometre to the north-east.','Eine weiße Straße führte ins Viertel der Adligen, über einen Kilometer im Nordosten.'],()=>way([[96,-130],[200,-190],[380,-330],[560,-430]],8,{lift:.5,every:14,edge:.25}))})
  const folk=(...q)=>m.folk(person,...q),built=(x,z,d)=>clearing(x,z)<d||HOMES.some(([a,b])=>Math.hypot(a-x,b-z)<d+16)||near(TODAY,x,z)[0]<34||outside([[-200,-245],[-144,-245],[-144,-155],[-200,-155]],x,z)<d||line(x,z)<16,line=(x,z)=>near([[96,-130,0],[200,-190,0],[380,-330,0],[560,-430,0]],x,z)[0]
  during(HIGH,()=>{
    for(let i=0;i<18;i++)folk(...at(F.stairs,40+i*2,i%2?1.4:-1),90,i,i%5===0);folk(...at(F.stairs,8,.4),W90,1,true,21.1)
    for(let i=0;i<60;i++){const x=-62+chance(i,5)*46,z=-206+chance(i,6)*32;if(KINGS.some(([,a,b])=>Math.hypot(a-x,b-z)<4)||z>-177&&Math.abs(x+62)<13)continue;folk(x,z,chance(i,7)*180,i,i%9===0)}for(let i=0;i<26;i++)folk(-114.6-(i%4)*.95,-236+i*2.6,90,i,i%7===0,.62+(i%4)*.62);for(let i=0;i<30;i++){const x=-40+chance(i,8)*44,z=-22+chance(i,9)*14;folk(x,z,chance(i,7)*180,i)}
    for(let i=0;i<8;i++)folk(-16.6+chance(i,3)*4,-61+chance(i,4)*13,chance(i,2)*180,i%2?2:4);for(let i=0;i<14;i++)folk(-42+chance(i,1)*18,98+chance(i,2)*24,chance(i,3)*180,i,i%5===0,6.05);for(let i=0;i<12;i++)folk(46+chance(i,1)*13,66+chance(i,2)*16,chance(i,3)*180,i,i%4===0,9.05)
  })
  during(BOTH,()=>{
    let n=0;for(let i=0;i<900&&n<84;i++){const x=chance(i,21)*530,z=chance(i,22)*530;if(built(x,z,22))continue;n++;const t=chance(i,23)*18,f=frame(x,z,t);k.using({span:n<44?BOTH:HIGH},()=>{[[8.5,0,180],[-8.5,0,0],[0,-9.5,90]].forEach(([u,v,s],j)=>{if(j&&chance(i+j,24)<-.2)return;const [hx,hz]=at(f,u,v);hut(hx,hz,t+s+90,7.4+chance(i,j)*1.4,4.4,{platform:.7})});for(let j=0;j<2;j++){const e=chance(i,j+31)*3.14,r=17+j*3;palm(x+Math.cos(e)*r,z+Math.sin(e)*r,7+chance(i,j)*2)}})}
    for(let i=0;i<150;i++){const x=chance(i,41)*560,z=chance(i,42)*560;if(built(x,z,20))continue;tiles(rect(frame(x,z,chance(i,43)*30),30+chance(i,44)*8,20),['#7f8c42','#98934f','#6d7f3c','#a08d5c'][i%4],.14,10,EARTH)}
    for(let i=0,c=0;i<14000&&c<(k.trees?4600:1000);i++){const x=chance(i,51)*720,z=chance(i,52)*720;if(built(x,z,8))continue;c++;m.jungle(x,z,G(x,z)-.3,8+Math.abs(chance(i,53))*9,['#5b7737','#6a8440','#4e6b30','#6f8844'][i%4])}
  })

  /* ---- 1839 and today ---- */
  const GREEN=['#4a672f','#567335','#3f5a2a','#66833f','#527038'],forest={h:15,step:13,size:12,rim:60,inks:GREEN},wet=l=>(x,z)=>Math.min(clearing(x,z),near(l,x,z)[0]-24)
  during(NOW,()=>m.woods(BOX,wet(TODAY),W,forest))
  during(WILD,()=>{
    const Q=(x,z)=>ground(x,z,1839);m.woods(BOX,wet(OLD),Q,forest);m.woods([-280,-300,130,300],(x,z)=>Math.min(hacked(x,z),12-clearing(x,z),near(OLD,x,z)[0]-24,outside(rect(F.stairs,50,50),x,z)-3,outside([[-96,8],[90,0],[80,60],[76,150],[-92,150]],x,z)-2),Q,{...forest,rim:0,count:260})
    story(TEXT[0],['The stair lay buried under earth and trees; Stephens did not know of it. Maudslay found its carved steps in 1885.','Die Treppe lag unter Erde und Bäumen begraben; Stephens kannte sie nicht. Maudslay fand ihre gemeißelten Stufen 1885.'],()=>mound(F.stairs,30,25,-1,21,{seed:3,tip:.3,bushes:30}))
    for(let i=0;i<70;i++){const x=chance(i,61)*84,z=80+chance(i,62)*66;if(outside(CUT,x,z)>-3||hacked(x,z)<2)continue;const y=z>146?8:x>10&&z<80?(x<28||z<40?13:9):Math.hypot(x-20,z-107)<25?20:6;tree(x,z,{y:y-.4,h:9+Math.abs(chance(i,63))*8,kind:'round',ink:GREEN[i%5]})}for(let i=0;i<34;i++){const x=-62+chance(i,64)*48,z=-130+chance(i,65)*112;if(hacked(x,z)>-3||KINGS.some(([,a,b])=>Math.hypot(a-x,b-z)<5)||outside(rect(F.four,24,24),x,z)<0||x>-34&&z>-112&&z<-40||x<-20&&x>-52&&z>-78&&z<-42)continue;tree(x,z,{h:i%3?1.8:12+Math.abs(chance(i,66))*7,kind:i%3?'bush':'round',ink:GREEN[i%5]})}
    story(['Stephens buys Copán','Stephens kauft Copán'],['In November 1839 John Lloyd Stephens bought the ruins from their owner for 50 dollars. Meanwhile Frederick Catherwood stood in the mud before the statues and tried to draw what he had never seen before. The scene is invented.','Im November 1839 kaufte John Lloyd Stephens die Ruinen ihrem Besitzer für 50 Dollar ab. Unterdessen stand Frederick Catherwood im Schlamm vor den Statuen und versuchte zu zeichnen, was er nie zuvor gesehen hatte. Die Szene ist erfunden.'],()=>{
      for(const [x,z,t,c] of [[-56,-206,268,'#d8d2c0'],[-54,-203,250,'#3b3a40'],[-58,-212,300,'#e2dcc8'],[-74,-200,120,'#cfc4a8']])person(x,z,t,{coat:c});own.horse(-48,-214,40,{ink:'#5b4634',saddle:'#7a3a2a'});const x=-57.6,z=-206.4;loose('#6b5135',WOOD,()=>{for(const e of [0,2.1,4.2])k.beam([x,1.4,z],[x+Math.cos(e)*.6,0,z+Math.sin(e)*.6],.05);for(let i=0;i<6;i++)k.beam([-80+i*9,.3,-222+i%3*11],[-75+i*9,.3,-218+i%3*11],.36)});loose('#efe8d8',PLAIN,()=>m.box(frame(x,z,268),0,0,.06,.8,1.2,1.75))})
  })
  during(NOW,()=>{
    // A tarpaulin keeps the rain off the stair, since 1985.
    const p=spot(F.stairs);loose('#9aa38c',CLOTH,()=>{const row=[0,1,2,3,4].map(i=>{const a=34-i*6.4,y=6.4+i*5.2;return [-8.4,-2.6,3.4,9.2].map((b,j)=>p(a,b,y+(j%3?1.1:0)-(i===2?.5:0)))});for(let i=0;i<4;i++)for(let j=0;j<3;j++){const q=[row[i][j],row[i][j+1],row[i+1][j+1],row[i+1][j]];k.quad(...q);k.quad(...q.reverse())}});loose('#7d7f78',WOOD,()=>{for(const b of [-8.4,9.2])for(const i of [0,2])k.beam(p(34-i*6.4,b,-.2),p(34-i*6.4,b,6.4+i*5.2),.16)})
    for(let i=0;i<50;i++){const x=-60+chance(i,91)*46,z=-120+chance(i,92)*112;if(clearing(x,z)>-5||KINGS.some(([,a,b])=>Math.hypot(a-x,b-z)<3)||outside(rect(F.four,26,26),x,z)<0||x>-52&&x<12&&z>-114&&z<-40)continue;person(x,z,chance(i,93)*180,{coat:['#4d7fa8','#c94f3f','#e4e0d6','#5c8a57','#d9a53f','#3b3f49'][i%6]})}
    way([[-262,-122],[-200,-126],[-110,-146],[-88,-150],[-84,-60],[-62,-10],[-20,-10]],2.6,{lift:.1,ink:'#cfc0a2',edge:0,every:8});for(const [x,z,h,y] of [[-80,-120,20,0],[-96,-60,22,0],[20,-140,21,0],[70,-120,20,0],[60,-80,19,0],[-30,-130,18,0],[-20,200,20,1],[30,240,19,0],[-60,250,20,0],[-50,130,19,6],[-22,90,18,6],[56,60,17,9],[4,44,18,6],[-80,70,17,6],[-104,-14,18,0]])tree(x,z,{y,h,kind:'round',ink:GREEN[h%5]})
  })
}

export const castle={
  id:'copan',name:['Copán','Copán'],place:['Copán, Honduras','Copán, Honduras'],spot:[-89.1415,14.838],zero:597,dem:'copan',usual:780,seed:426,reach:170,wide:13,grid:{step:2.6,till:640},fields:.3,field:[0,0,440,440],shade:[-20,-30,250],farthest:1700,
  soil:{uGrass:'#64803c',uDry:'#8c8f4e',uSoil:'#a08a62',uRock:'#a7a088',uTree:'#40602c',uPath:'#d8cdb0'},sun:[250,46],air:['#6ea4d8','#e2e9e6'],haze:.00015,lands:[700,1000,1930],
  stages:[
    [600,['Rosalila','Rosalila'],['The red temple of the founder rises in the middle of a lower Acropolis. The great statues and the Hieroglyphic Stairway do not exist yet. Buildings around it are assumed.','Der rote Tempel des Gründers ragt aus einer noch niedrigen Akropolis. Die großen Statuen und die Hieroglyphentreppe gibt es noch nicht. Die Bauten ringsum sind angenommen.']],
    [780,['Sixteen kings','Sechzehn Könige'],['Under the sixteenth king the Acropolis reaches its last shape. In the south-east of the Maya world Copán leads in sculpture, writing and the study of the sky.','Unter dem sechzehnten König erhält die Akropolis ihre letzte Gestalt. Im Südosten der Maya-Welt führt Copán in Bildhauerei, Schrift und Himmelskunde.']],
    [1839,['Fifty dollars','Fünfzig Dollar'],['Forest covers everything. The river gnaws at the eastern wall. Catherwood draws the statues, which Stephens has just bought.','Wald bedeckt alles. Der Fluss nagt an der östlichen Wand. Catherwood zeichnet die Statuen, die Stephens soeben gekauft hat.']],
    [2025,['Today','Heute'],['World Heritage since 1980. The river has been led away, a tarpaulin protects the stairway, and scarlet macaws fly again over the ruins.','Seit 1980 Welterbe. Der Fluss ist umgeleitet, eine Plane schützt die Treppe, und über den Ruinen fliegen wieder Hellrote Aras.']]
  ],
  home:[[-10,6,-14],318,21,180],cover:[[2,10,-16],304,18,124,780],mini:{view:[[0,8,0],320,30,190],foot:-1},table:[0,20,100,318],
  sights:[
    [['Hieroglyphic Stairway','Hieroglyphentreppe'],[14,9,-26],272,11,62,780],[['Kings of stone','Könige aus Stein'],[-60,2,-206],140,14,66,780],[['Stela B','Stele B'],[-69.4,2.1,-207],62,6,10,780],[['Ball court','Ballspielplatz'],[-16,3,-62],352,22,74,780],[['Altar Q and Temple 16','Altar Q und Tempel 16'],[-6,12,107],272,14,76,780],[['East Court and Temple 22','Osthof und Tempel 22'],[46,12,40],172,26,70,780],
    [['Rosalila','Rosalila'],[20,10,107],280,14,64,600],[['Catherwood draws','Catherwood zeichnet'],[-62,2,-207],70,14,34,1839],[['River at the Acropolis','Fluss an der Akropolis'],[78,-2,70],70,16,150,1839],[['Copán today','Copán heute'],[-10,6,-14],318,20,170,2025],[['From above','Von oben'],[-20,0,-20],330,38,420,2025]
  ],
  cuts:[[['Rosalila in the pyramid','Rosalila in der Pyramide'],[-1,0],-12.2,[[20,11,107],272,7,58]]],
  story:[
    ['In 426 a stranger with goggles before his eyes came into the valley, K’inich Yax K’uk’ Mo’, sent or supported by Teotihuacan. He founded a line of sixteen kings.','426 kam ein Fremder mit runden Ringen vor den Augen ins Tal, K’inich Yax K’uk’ Mo’, gesandt oder unterstützt von Teotihuacan. Er begründete eine Reihe von sechzehn Königen.'],
    ['Copán lay at the edge of the Maya world, near the jade of the Motagua valley. Its soft green volcanic stone could be carved deeper than limestone, so its kings seem to step out of their slabs.','Copán lag am Rand der Maya-Welt, nahe der Jade des Motagua-Tals. Sein weicher grüner Vulkanstein ließ sich tiefer schneiden als Kalk, darum scheinen seine Könige aus den Steinen zu treten.'],
    ['After 822 no more monuments were made: the last altar was left unfinished. The valley had more people than its fields could feed.','Nach 822 entstanden keine Denkmäler mehr: Der letzte Altar blieb unvollendet. Im Tal lebten mehr Menschen, als seine Felder ernähren konnten.']
  ],
  themes:[['Y',['The Maya','Die Maya']]],
  about:['Outlines and places follow OpenStreetMap, the statues a plan by Alfred Maudslay. Published are the 63 steps and the height of the Hieroglyphic Stairway, the year of the buildings and the size of Rosalila. Heights of the courts and of the other temples, their lost upper parts, reliefs, the signs on the stair and the buildings of 600 are simplified and estimated. How deep Rosalila stands in the pyramid is approximate. Paint is assumed after Rosalila and other traces. Where the river ran in Maya times is not known for certain; its course of 1839 is approximate. The ground comes from satellite heights and may be wrong by several metres. Houses, fields, people and the scene of 1839 are invented.','Umrisse und Lage folgen OpenStreetMap, die Statuen einem Plan von Alfred Maudslay. Veröffentlicht sind die 63 Stufen und die Höhe der Hieroglyphentreppe, die Jahre der Bauten und die Größe von Rosalila. Die Höhen der Höfe und der übrigen Tempel, ihre verlorenen oberen Teile, Reliefs, die Zeichen auf der Treppe und die Bauten von 600 sind vereinfacht und geschätzt. Wie tief Rosalila in der Pyramide steht, ist ungefähr. Die Bemalung ist nach Rosalila und anderen Resten angenommen. Wo der Fluss zur Zeit der Maya lief, ist nicht sicher bekannt; sein Lauf von 1839 ist ungefähr. Der Boden folgt Satellitenhöhen und kann um mehrere Meter falsch sein. Häuser, Felder, Menschen und die Szene von 1839 sind erfunden.'],
  sources:[['World Archaeology: Copán','https://www.world-archaeology.com/features/copan/'],['Mayan.org: Copán','https://mayan.org/ruins/copan/'],['A. P. Maudslay: A Glimpse at Guatemala, plan of Copán (1899)','https://commons.wikimedia.org/wiki/Category:Maps_of_Cop%C3%A1n'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
