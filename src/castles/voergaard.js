import {BRICK,frame,IRON,LEAVES,PAVING,PLAIN,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'

// Voergaard. Outlines of the house, the island, the moat and the ways from OpenStreetMap in metres around 10.33529 E, 57.2426 N; heights and
// windows by scale from straight photographs of the entrance front, the south gable, the west gable and the court. Level 0 is the island.
const WATER=-1.9,EAVES=10.7,RIDGE=17.4,FLOOR=5.2,NORTH=12,TOP=17.6,GATE=22.4
/* The frame of the house: s along the entrance front from its south corner, w away from it to the east. */
const P=(s,w)=>[10.2+s*.1747+w*.9847,32.5-s*.9847+w*.1747]
const moat=[[74,-63],[-74,-79],[-76,-78],[-108,67],[-106,68],[51,96],[53,95],[63,23],[63,17],[70,-32]]
const isle=[[37,-28],[38,-18],[36,-3],[36,10],[30,30],[26,48],[24,55],[20,60],[16,60],[8,58],[-41,47],[-68,37],[-69,35],[-65,19],[-64,10],[-60,-1],[-56,-34],[-52,-35],[-44,-42],[4,-37],[32,-32],[35,-31]]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  const d=far(moat,x,z)
  if(within(isle,x,z))return WATER-.1+(0-WATER+.1)*soft(far(isle,x,z),-.5,5.5)
  if(within(moat,x,z))return WATER-Math.min(1.6,.25+Math.min(d,far(isle,x,z))*.6)
  const flat=.1+(Math.min(natural,1+d*.012)-.1)*soft(d,70,260);return WATER-.1+(flat-WATER+.1)*soft(d,-.5,4.5)
}
const RED='#ab7d6b',TILE='#b86f51',STONE='#a7a08f',WHITE='#e9e6dc',WINE='#73302b',DARK='#2c2422'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:TILE,metal:'#2f3133'}),{rows,block,arch,loose,quoins,figure}=m,n=nordic(k,m,{brick:'#96543f',pale:RED,tile:TILE,iron:'#2f3133'}),{person,tree,banner,boat}=props(k,ground),r=renaissance(k,m,n,{stone:STONE,brick:RED,roof:TILE,turn:10.06}),{cross,peaked,bands,eight}=r
  const {roll}=k,{patches}=n,wall=n.wall,story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=draw=>k.using({ink:RED,kind:BRICK},draw),mix=(a,b)=>a+(b-a)*roll(),V=([x,z],y)=>[x,y,z]
  const tones={inks:['#a5735f','#b78a77','#9d6b5a','#b18270','#ba9180']}
  /* White casements in the lights of a stone cross window. */
  const panes=(f,u,y,w,h,a,b)=>loose(WHITE,PLAIN,()=>{const put=(p,q,v,t)=>k.quad(n.at(f,p,v,-.2),n.at(f,q,v,-.2),n.at(f,q,t,-.2),n.at(f,p,t,-.2));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const l=u-w/2+w*i/a+.05,o=l+w/a-.1,s=y+h*j/b+.05,t=s+h/b-.1,c=(l+o)/2,e=.055;put(l,l+e,s,t);put(o-e,o,s,t);put(l,o,s,s+e);put(l,o,t-e,t);put(c-.02,c+.02,s,t);put(l,o,(s+t)/2-.02,(s+t)/2+.02)}})
  /* kind: 'crest' a carved field over the window, 'peak' a low pediment, else a plain ledge. */
  const win=(f,y,list,{w=1.3,h=1.95,a=2,b=2,kind}={})=>list.flatMap(u=>{panes(f,u,y,w,h,a,b);const top=y+h+.15;if(kind==='crest')loose(STONE,PLAIN,()=>{block(f,u-w/2-.2,u+w/2+.2,top,top+.3,.05);block(f,u-w/2-.28,u+w/2+.28,top+.3,top+.4,.15);for(const s of [-1,1])arch(f,u+s*(w/2-.1),top+.15,top+.15,.07,.08,.1,6,0,360);block(f,u-.12,u+.12,top+.04,top+.3,.12);block(f,u-w*.4,u+w*.4,y-.4,y-.17,.05)});else if(kind==='peak')peaked(f,u,top,w+.6,.42);else loose(STONE,PLAIN,()=>block(f,u-w/2-.25,u+w/2+.25,top,top+.12,.13));return cross(f,y,[[u,w,h,a,b]],{hat:false,edge:.14})})
  const COURSES=[3.62,4.75,5.95,8.15,9.3,9.95],LOW=2.65,HIGH=7.2
  const strip=(f,u,y0=2.35,y1=10.15)=>loose(STONE,PLAIN,()=>{for(let y=y0,i=0;y<y1-.2;y+=.62,i++){const w=i%2?.17:.24;block(f,u-w,u+w,y,Math.min(y1,y+(i%2?.2:.3)),i%2?.13:.17)}block(f,u-.2,u+.2,y0-.35,y0,.16,-.05,.04);block(f,u-.3,u+.3,y1-.02,y1+.12,.22);loose(RED,PLAIN,()=>block(f,u-.15,u+.15,y0,y1,.1))})
  const brackets=(f,u0,u1,y)=>{const c=Math.round((u1-u0)/.95);loose(WINE,WOOD,()=>{block(f,u0,u1,y-.12,y+.02,.52);for(let i=0;i<=c;i++){const u=u0+.1+(u1-u0-.2)*i/c;block(f,u-.1,u+.1,y-.5,y-.12,.42,-.05,.1)}});loose('#d8cfc0',PLAIN,()=>{for(let i=0;i<=c;i++){const u=u0+.1+(u1-u0-.2)*i/c;block(f,u-.075,u+.075,y-.36,y-.16,.45,.38)}});loose('#7f8486',IRON,()=>block(f,u0,u1,y+.02,y+.14,.66,.5))}
  const E=face(P(0,0),P(46.3,0)),S=face(P(0,-11.9),P(0,0)),CW=face(P(36.1,-11.9),P(0,-11.9)),N=face(P(46.3,0),P(46.3,-55.1)),CS=face(P(36.1,-55.1),P(36.1,-11.9)),G=face(P(46.3,-55.1),P(36.1,-55.1)),cu=36.1-GATE
  const chimney=(s,w,y0,y1,ink='#e4dfd2')=>{const g=frame(...P(s,w),E.turn);k.using({ink,kind:ink===RED?BRICK:PLAIN},()=>{k.box(g,.85,.75,y0,y1);k.box(g,1.02,.92,y1-.28,y1)});loose(DARK,PLAIN,()=>k.box(g,.5,.42,y1,y1+.03))}
  const oval=(f,u,y)=>loose(STONE,PLAIN,()=>arch(f,u,y,y,.16,.09,.05,8,0,360))

  brick(()=>{
    /* ---- The east wing with the entrance ---- */
    story(['East wing','Ostflügel'],['Built from 1586 to 1591 for Ingeborg Skeel. The brick walls carry a net of sandstone: belts, strips of blocks and a carved field over every window.','Von 1586 bis 1591 für Ingeborg Skeel errichtet. Über den Ziegelmauern liegt ein Netz aus Sandstein: Gurte, Streifen aus Quadern und ein geschnitztes Feld über jedem Fenster.'],()=>{
      const axes=[4.3,7.3,10.7,13.9,17.3,27.5,30.4,33.6,36.8,40.6],inner=[5.6,8.6,17,22.9,26,29.1,32.2]
      const low=[...win(E,LOW,axes,{kind:'crest'}),...win(CW,LOW,inner,{kind:'crest'}),...win(S,LOW,[2.2,5.6],{kind:'peak'}),...win(N,LOW,[6.4,9.9],{kind:'peak'}),...rows(CW,[[.7,[7,24.5,30.6],{n:1,w:.7,h:.5,kind:'rect',over:false,sill:false,back:'dark',deep:.35}]]),...rows(S,[[.8,[3.9],{n:1,w:.7,h:.5,kind:'rect',over:false,sill:false,back:'dark',deep:.35}]])]
      const up=[...win(E,HIGH,axes),...win(E,HIGH,[GATE-1.4,GATE+1.4],{w:.72,a:1}),...win(CW,HIGH,inner),...win(CW,HIGH,[cu],{w:1.3}),...win(S,HIGH,[2.2,5.6],{kind:'peak'}),...win(N,HIGH,[6.4,9.9],{kind:'peak'})]
      const g0=GATE-1.45,g1=GATE+1.45
      wall([P(0,-11.9),P(0,0),P(g0,0),P(g0,-11.9)],-1.5,FLOOR,low,{under:false});wall([P(g1,-11.9),P(g1,0),P(46.3,0),P(46.3,-11.9)],-1.5,FLOOR,low,{under:false});wall([P(0,-11.9),P(0,0),P(46.3,0),P(46.3,-11.9)],FLOOR-.02,EAVES,up)
      // The way through under its arches.
      loose('#ddd6c6',PLAIN,()=>{for(let i=0;i<8;i++){const q=t=>[GATE+Math.cos(t)*1.45,2.6+Math.sin(t)*1.45],a=q(i/8*Math.PI),b=q((i+1)/8*Math.PI);k.quad(V(P(a[0],-.3),a[1]),V(P(b[0],-.3),b[1]),V(P(b[0],-11.6),b[1]),V(P(a[0],-11.6),a[1]));k.quad(V(P(a[0],-11.6),a[1]),V(P(b[0],-11.6),b[1]),V(P(b[0],-.3),b[1]),V(P(a[0],-.3),a[1]))}})
      for(const [f,u] of [[E,GATE],[CW,cu]]){const h=[[-1.38,-.4],[1.38,-.4]];for(let i=0;i<=14;i++){const t=i/14*Math.PI;h.push([Math.cos(t)*1.38,2.6+Math.sin(t)*1.38])}k.plate(f.frame(u,-.3),[[-1.6,-.4],[1.6,-.4],[1.6,FLOOR+.02],[-1.6,FLOOR+.02]],[h],.6)}
      k.using({ink:'#8f897b',kind:PAVING,loose:true},()=>k.lid([P(g0,-12),P(g1,-12),P(g1,.3),P(g0,.3)],.04))
      for(const [f,a,b,o] of [[E,2.6,GATE-4,low],[E,GATE+4,43,low],[CW,1.5,cu-2.2,low],[CW,cu+2.2,36.1,low],[S,0,8.5,low],[N,4.2,11.9,low]])bands(f,a,b,[3.62,4.75],o,{h:.15});for(const [f,a,b] of [[E,2.6,43],[CW,1.5,36.1],[S,0,8.5],[N,4.2,11.9]]){bands(f,a,b,[5.95,8.15,9.3,9.95],up,{h:.15});loose(STONE,PLAIN,()=>block(f,a,b,6.86,7.02,.13))}
      loose(STONE,PLAIN,()=>{for(const [f,a,b] of [[E,2.6,GATE-4],[E,GATE+4,43],[CW,1.5,cu-2.2],[CW,cu+2.2,36.1],[S,0,8.5],[N,4.2,11.9]])block(f,a,b,2.3,2.46,.15)})
      for(const u of [5.8,9,12.3,15.6,28.95,32,35.2,38.7])strip(E,u);for(const u of [GATE-2.75,GATE+2.75])strip(E,u,7.35);for(const u of [7.1,10.4,15.2,24.45,27.55,30.65,34.2])strip(CW,u);for(const u of [.35,3.9,7.4])strip(S,u);for(const u of [4.8,8.1,11.6])strip(N,u)
      const gap=[[E.at(GATE),-1,'round',8,6.4],[CW.at(cu),-1,'round',3.6,5.6]];patches(E,2.6,43,.2,10,900,[...low,...up,...gap],tones);patches(CW,1.5,36,.2,10,700,[...low,...up,...gap],tones);patches(S,0,8.5,.2,10,180,[...low,...up],tones);patches(N,4,11.9,.2,10,160,[...low,...up],tones)
      brackets(E,2.9,42.8,EAVES);brackets(CW,1.6,36,EAVES)
      // Roof with smooth gables; the window in each stands under a pediment.
      m.saddle(P(.2,0),P(.2,-11.9),P(46.1,0),P(46.1,-11.9),P(.2,-5.95),P(46.1,-5.95),EAVES+.05,RIDGE,{ink:TILE,kind:TILES,over:.62})
      for(const f of [S,N.part(0,11.9)]){win(f,10.75,[5.95],{h:1.6,kind:'peak'});k.plate(f.frame(5.95,-.28),[[-5.95,EAVES-.02],[-5.95,EAVES+.75],[-5.3,EAVES+.75],[0,RIDGE+.1],[5.3,EAVES+.75],[5.95,EAVES+.75],[5.95,EAVES-.02]].reverse(),[[[-.65,10.76],[.65,10.76],[.65,12.35],[-.65,12.35]]],.56);loose('#33393d',PLAIN,()=>n.sheet(f,[[5.3,10.76],[6.6,10.76],[6.6,12.35],[5.3,12.35]],-.24));bands(f,.2,11.7,[EAVES-.1],[],{h:.2});bands(f,2.1,9.8,[13],[],{h:.15});bands(f,3.8,8.1,[14.7],[],{h:.15})
        k.using({ink:'#9f5741',kind:TILES,loose:true},()=>{const p=(u,y)=>n.at(f,u,y,-.24);k.beam(p(.5,EAVES+.8),p(5.95,RIDGE+.2),.66,.16);k.beam(p(5.95,RIDGE+.2),p(11.4,EAVES+.8),.66,.16);for(const u of [.1,11.2])k.beam(p(u,EAVES+.82),p(u+.6,EAVES+.82),.66,.14)})}
      for(const s of [3.9,8.6,15.4,22.7,37])chimney(s,-5.95,16.4,18.9);loose('#cfd6da',PLAIN,()=>{for(const [s,w] of [[9.6,-3.2],[29,-3.4]]){const y=RIDGE-(w+5.95)*1.126;k.quad(V(P(s,w+.35),y-.3),V(P(s+.45,w+.35),y-.3),V(P(s+.45,w),y+.14),V(P(s,w),y+.14))}})
    })
    portal()
    /* ---- The two great towers ---- */
    story(['Corner towers','Ecktürme'],['Two eight-sided towers hold the ends of the entrance front. Each side repeats the windows and belts of the wing between them.','Zwei achteckige Türme fassen die Eingangsfront ein. Jede Seite wiederholt die Fenster und Gurte des Flügels dazwischen.'],()=>{
      for(const [[x,z],sides] of [[P(-1.9,1.56),[1,2,3,4,5]],[P(47.46,.72),[7,0,1,2,3]]]){
        const R=5.3,y1=11.7,o=sides.flatMap(i=>{const f=eight(x,z,R,i);return [...win(f,LOW,[f.long/2],{kind:'crest'}),...win(f,HIGH,[f.long/2]),...rows(f,[[.8,[f.long/2],{n:1,w:.45,h:.4,kind:'rect',over:false,sill:false,back:'dark',deep:.35}]])]})
        k.solid(r.ring(x,z,R),-1.5,y1,{openings:o,under:false})
        for(let i=0;i<8;i++){const f=eight(x,z,R,i);bands(f,0,f.long,[...COURSES,10.7],o,{h:.15});patches(f,0,f.long,.2,11,150,o,tones);loose(STONE,PLAIN,()=>{for(const [y,h,q] of [[2.3,.16,.14],[6.86,.16,.13]])block(f,-.05,f.long+.05,y,y+h,q)});for(const u of [0,f.long])quoins(f,u,2.5,11,{w:.42,h:.31,out:.035});loose('#96543f',PLAIN,()=>{block(f,-.12,f.long+.12,y1-.42,y1-.2,.16);block(f,-.2,f.long+.2,y1-.2,y1,.3)})}
        r.turned(x,z,[[R+.62,y1-.06],[R+.35,y1+.35],[3.4,14.15],[.12,18.5]],{ink:TILE,kind:TILES});loose('#a35b43',PLAIN,()=>{for(const [a,b] of r.ring(x,z,1))k.beam([x+(a-x)*(R+.6),y1,z+(b-z)*(R+.6)],[x+(a-x)*3.42,14.2,z+(b-z)*3.42],.16);for(const [a,b] of r.ring(x,z,1))k.beam([x+(a-x)*3.42,14.2,z+(b-z)*3.42],[x,18.55,z],.16)});n.vane(x,z,18.4,4.3)
      }
    })
    northWing()
    stairs()
  })

  function portal(){
    story(['Portal of 1588','Portal von 1588'],['The splendid sandstone portal is the showpiece of the house. Columns, lion heads and a frieze of small heads surround the arch, with a carved field of arms above.','Das prächtige Sandsteinportal ist das Schaustück des Hauses. Säulen, Löwenköpfe und ein Fries aus kleinen Köpfen umgeben den Bogen, darüber steht ein Wappenfeld.'],()=>{
      const f=E,c=GATE,at=(u,y,o)=>n.at(f,c+u,y,o),box=(a,b,y0,y1,o,i=-.05)=>block(f,c+a,c+b,y0,y1,o,i);loose(STONE,PLAIN,()=>{
        // The two piers on their plinths, the arch with its stones, the beam with the frieze.
        for(const s of [-1,1]){const p=(a,b,...q)=>box(Math.min(s*a,s*b),Math.max(s*a,s*b),...q);p(1.4,3.95,-.4,5.35,.22);p(1.55,3.95,-.4,1.05,.34);p(1.5,4.02,1.05,1.2,.5);p(1.5,4.02,-.4,.12,.44)
          for(const u of [2,3.5]){p(u-.36,u+.36,-.4,1.1,.62);const [x,,z]=at(s*u,0,.42);k.cone(x,z,.3,.24,1.18,1.32,12);k.column(x,z,.215,1.3,3.95,{n:12});k.cone(x,z,.25,.25,1.35,2.05,12);k.cone(x,z,.29,.25,2.05,2.15,12);k.cone(x,z,.21,.33,3.95,4.2,12);p(u-.34,u+.34,4.18,4.34,.74);for(let i=0;i<7;i++){const a=(E.turn+90+(i-3)*26)/57.2958;k.beam([x+Math.sin(a)*.215,2.2,z-Math.cos(a)*.215],[x+Math.sin(a)*.215,3.9,z-Math.cos(a)*.215],.045)}
            // Lion heads on the plinths.
            {const [a,b,d]=at(s*u,.6,.64);k.cone(a,d,.05,.05,b,b,4);loose('#918a79',PLAIN,()=>{arch(f,c+s*u,.6,.6,.12,.1,.72,8,0,360);box(s*u-.09,s*u+.09,.42,.7,.78,.6)})}}
          // Between them a niche under a field of cut stones.
          p(2.38,3.12,1.2,1.45,.36);loose('#6f6a5e',PLAIN,()=>n.sheet(f,[[c+s*2.75-.27,1.6],[c+s*2.75+.27,1.6],...Array.from({length:9},(_,i)=>[c+s*2.75+Math.cos(i/8*Math.PI)*.27,2.5+Math.sin(i/8*Math.PI)*.27])],.235));arch(f,c+s*2.75,1.6,2.5,.28,.1,.32,8);p(2.35,3.15,3,3.12,.34);p(2.4,3.1,3.2,3.5,.28);for(const u of [2.55,2.95]){const q=[[u-.17,3.62],[u+.17,3.62],[u+.17,3.96],[u-.17,3.96]].map(([a,y])=>at(s*a,y,.23)),t=at(s*u,3.79,.4);for(let i=0;i<4;i++){const v=[q[i],q[(i+1)%4],t];k.polygon(s>0?v:v.reverse())}}
          // Angels in the corners beside the arch.
          arch(f,c+s*1.42,3.95,3.95,.09,.13,.3,7,0,360)
          p(1.4,1.56,-.4,2.6,.3)
        }
        box(-1.5,1.5,4.12,5.35,.22);for(let i=0;i<13;i++){const a=i/13*Math.PI+.02,b=(i+1)/13*Math.PI-.02,R=1.4,T=1.84,o=i%2?.42:.32,q=(t,e)=>at(Math.cos(t)*e,2.6+Math.sin(t)*e,o),w=(t,e)=>at(Math.cos(t)*e,2.6+Math.sin(t)*e,.0);k.quad(q(a,R),q(a,T),q(b,T),q(b,R));k.quad(w(a,R),q(a,R),q(b,R),w(b,R));k.quad(q(a,T),w(a,T),w(b,T),q(b,T));k.quad(q(b,R),q(b,T),w(b,T),w(b,R));k.quad(w(a,R),w(a,T),q(a,T),q(a,R))}
        box(-.17,.17,3.85,4.4,.6);box(-4.02,4.02,4.34,4.5,.72);box(-3.95,3.95,4.5,5.1,.55);box(-4.1,4.1,5.1,5.24,.78);box(-4.25,4.25,5.24,5.42,.98)
        for(let i=0;i<16;i++){const u=-3.68+i*.49;if(i%2){box(u-.06,u+.06,4.56,5.06,.68);box(u-.13,u+.13,4.72,4.9,.64)}else{const [x,y,z]=at(u,4.66,.6);k.cone(x,z,.09,.13,y,y+.14,7);k.cone(x,z,.13,.05,y+.14,y+.32,7)}}
        // The arms over the beam with scrolls, and two niches beside them.
        box(-.72,.72,5.42,7.02,.3);box(-.86,.86,7.02,7.2,.52);box(-.62,.62,7.2,7.36,.36);{const p=[[-.55,7.36],[.55,7.36],[.24,7.6],[0,7.92],[-.24,7.6]];n.sheet(f,p.map(([a,y])=>[c+a,y]),.3);const [x,y,z]=at(0,7.9,.16);k.cone(x,z,.12,.2,y,y+.16,8);k.cone(x,z,.2,.03,y+.16,y+.5,8)}
        for(const s of [-1,1]){const w=[[.72,6.35],[.95,6.25],[1.2,5.9],[1.5,5.7],[1.9,5.72],[2.02,5.5]];for(let i=0;i<w.length-1;i++)k.beam(at(s*w[i][0],w[i][1],.18),at(s*w[i+1][0],w[i+1][1],.18),.26,.18);const q=[[.72,5.42],[2,5.42],[1.85,5.68],[1.2,5.85],[.72,6.3]].map(([a,y])=>[c+s*a,y]);n.sheet(f,s>0?q:q.reverse(),.12);arch(f,c+s*1.78,5.68,5.68,.1,.13,.3,7,0,360);arch(f,c+s*.98,6.18,6.18,.07,.1,.3,7,0,360)
          const u=c+s*2.75;block(f,u-.48,u+.48,5.42,5.6,.24);loose('#6f6a5e',PLAIN,()=>n.sheet(f,[[u-.3,5.6],[u+.3,5.6],...Array.from({length:9},(_,i)=>[u+Math.cos(i/8*Math.PI)*.3,6.4+Math.sin(i/8*Math.PI)*.3])],.03));arch(f,u,5.6,6.4,.31,.12,.16,8);for(const t of [-1,1])block(f,u+t*.45-.07,u+t*.45+.07,5.6,6.75,.14);peaked(f,u,6.82,1.15,.24,.26)}
        const q=[[-.42,6.8],[-.42,6],[0,5.6],[.42,6],[.42,6.8]];loose('#8d8675',PLAIN,()=>{for(let i=0;i<4;i++)k.beam(at(q[i][0],q[i][1],.32),at(q[i+1][0],q[i+1][1],.32),.08);k.beam(at(0,5.65,.32),at(0,6.8,.32),.06);k.beam(at(-.42,6.3,.32),at(.42,6.3,.32),.06);for(const [a,b] of [[-.2,6.55],[.2,6.55],[-.18,6.08],[.18,6.08]])arch(f,c+a,b,b,.04,.06,.36,6,0,360)})
        // The court side of the way.
        for(let i=0;i<11;i++){const a=i/11*Math.PI+.02,b=(i+1)/11*Math.PI-.02,o=i%2?.24:.14,q=(t,e)=>n.at(CW,cu+Math.cos(t)*e,2.6+Math.sin(t)*e,o),w=(t,e)=>n.at(CW,cu+Math.cos(t)*e,2.6+Math.sin(t)*e,0);k.quad(q(a,1.4),q(a,1.9),q(b,1.9),q(b,1.4));k.quad(q(a,1.9),w(a,1.9),w(b,1.9),q(b,1.9));k.quad(q(b,1.4),q(b,1.9),w(b,1.9),w(b,1.4));k.quad(w(a,1.4),w(a,1.9),q(a,1.9),q(a,1.4))}for(const s of [-1,1])for(let y=0,i=0;y<2.5;y+=.42,i++)block(CW,Math.min(cu+s*1.4,cu+s*(i%2?1.8:1.95)),Math.max(cu+s*1.4,cu+s*(i%2?1.8:1.95)),y,y+.38,i%2?.14:.24);block(CW,cu-2.1,cu+2.1,4.62,4.8,.24)
      })
    })
  }
  function northWing(){
    story(['North wing','Nordflügel'],['Older than the rest: Stygge Krumpen, the last Catholic bishop of Børglum, began it about 1520. It burnt in the civil war of 1534 and was later made longer and joined to the new house.','Älter als der Rest: Stygge Krumpen, der letzte katholische Bischof von Børglum, begann ihn um 1520. Er brannte im Bürgerkrieg von 1534 aus, wurde später verlängert und mit dem neuen Haus verbunden.'],()=>{
      const pane={rim:0,frame:[WHITE,.08],bars:[3,4,WHITE],deep:.2,sill:true,ink:RED},cellar={n:1,w:.8,h:.7,kind:'round',over:false,sill:false,deep:.25,bars:[2,2,WHITE]},ax=[4.2,8,11.6,15.6,19.2,23.2,26.8,30.4,34.2,37.8].map(u=>u+12.2),sx=[3.2,8.2,13.4,18.4,23.4,28.6,33.4,38]
      const no=[...n.bowed(N,7.5,ax,{...pane,w:1.15,h:1.9,rise:.24,field:RED}),...n.bowed(N,3.5,ax.filter((_,i)=>i!==3),{...pane,w:1.1,h:1.55,rise:.22,field:RED}),...rows(N,[[.75,ax.filter((_,i)=>i%2===0||i>6),cellar],[.1,[ax[3]],{n:1,w:1.2,h:2.2,kind:'round',over:true,sill:false,back:'door',deep:.35}]])]
      const so=[...n.bowed(CS,7.4,sx,{...pane,w:1.35,h:2.3,rise:.36,bars:[4,6,WHITE],field:RED}),...n.bowed(CS,3.4,sx,{...pane,w:1.15,h:1.7,rise:.22,field:RED}),...rows(CS,[[.4,[8.2,18.4,33.4],{...cellar,w:1.2,h:1.1}],[.1,[23.4],{n:1,w:1.2,h:2.2,kind:'round',over:true,sill:false,back:'door',deep:.35}]])]
      const we=[...n.bowed(G,7.35,[2.35,7.75],{...pane,w:1.25,h:2,rise:.3,field:RED}),...n.bowed(G,3.3,[2.35],{...pane,w:1.25,h:1.75,rise:.22,field:RED}),...rows(G,[[2.45,[7.75],{n:1,w:1.25,h:2.55,kind:'round',over:true,sill:false,back:'door',deep:.3}],[-.2,[2.35,7.75],{n:1,w:1.05,h:1.95,kind:'round',over:true,sill:false,back:'dark',deep:.4}],[.1,[5.7],{n:1,w:1.2,h:1.1,kind:'round',over:true,sill:false,back:'dark',deep:.4}]])]
      wall([P(36.1,-55.1),P(36.1,-11.95),P(46.3,-11.95),P(46.3,-55.1)],-1.5,NORTH,[...no,...so,...we],{under:false});patches(N,12,55,.2,11.6,1100,no,tones);patches(CS,0,43,.2,11.6,900,so,tones);patches(G,0,10.2,.2,11.6,320,we,tones)
      loose('#96543f',PLAIN,()=>{for(const f of [N.part(12.2,55.1),CS]){block(f,0,f.long,NORTH-.55,NORTH-.38,.08);block(f,0,f.long,NORTH-.38,NORTH-.18,.17);block(f,0,f.long,NORTH-.18,NORTH,.28)}for(let u=.1;u<10.1;u+=.34)block(G,u,u+.17,NORTH-.18,NORTH,.12);block(G,0,10.2,NORTH,NORTH+.14,.16);block(G,0,10.2,NORTH-.3,NORTH-.18,.06)})
      m.saddle(P(36.1,-54.9),P(46.3,-54.9),P(36.1,-11.9),P(46.3,-11.9),P(41.2,-54.9),P(41.2,-6),NORTH,TOP,{ink:'#b2654a',kind:TILES,over:.4})
      n.panels(G,NORTH+.12,[[0,1.6,14.1],[1.6,3.05,15.95],[3.05,4.35,17.8],[4.35,5.85,19.6],[5.85,7.15,17.8],[7.15,8.6,15.95],[8.6,10.2,14.1]].map(b=>[...b,0,0]),{thick:.6,hood:false,out:.03,cope:'#96543f',niches:i=>i===3?[[17.3,.46,1.35],[14,.62,1.75]]:i===2||i===4?[[14.4,.55,1.75]]:[]});for(const u of [2.3,7.9])oval(G,u,13.4);n.vane(...P(41.2,-54.9),19.7,1.6);figure(...(([x,z])=>[x,17.4,z])(G.at(5.1,-.1)),1,{ink:STONE,turn:G.turn+90})
      // Steps to the door in the gable.
      loose('#a9785f',BRICK,()=>{for(let i=0;i<11;i++)k.solid([G.at(4.4+i*.25,0),G.at(4.4+i*.25,1.15),G.at(4.65+i*.25,1.15),G.at(4.65+i*.25,0)],i<7?.2+i*.21-.35:-.4,.22+i*.21);k.solid([G.at(7.1,0),G.at(7.1,1.15),G.at(8.5,1.15),G.at(8.5,0)],2.2,2.42)});loose('#2f3133',IRON,()=>{k.beam(n.at(G,4.4,1.15,1.1),n.at(G,7.1,3.4,1.1),.05);k.beam(n.at(G,7.1,3.4,1.1),n.at(G,8.5,3.4,1.1),.05);for(let i=0;i<=8;i++){const u=4.4+i*.5;k.beam(n.at(G,u,Math.min(2.4,.2+i*.42),1.1),n.at(G,u,Math.min(3.4,1.15+i*.42),1.1),.035)}for(const u of [7.15,8.45])k.beam(n.at(G,u,-.3,1.05),n.at(G,u,2.2,1.05),.12)})
      for(const w of [-14,-21,-28.5,-36,-44])chimney(41.2,w,16.7,18.7,RED)
      // Ivy on the court side.
      const own=so.map(([[x,z],y,,w,h])=>[(x-CS.at(0)[0])*CS.d[0]+(z-CS.at(0)[1])*CS.d[1],y,w/2+.12,h+.25]);for(let i=0;i<2600;i++){const u=mix(29,43),y=mix(0,10.4)*(u<32?mix(.4,1):1),s=mix(.16,.34),t=roll();if(own.some(([c,v,w,h])=>u+s>c-w&&u-s<c+w&&y+s>v-.05&&y-s<v+h))continue;loose(['#4d6a34','#5b7a3c','#42592e','#678a45'][i%4],LEAVES,()=>n.sheet(CS,[[u-s,y+s*(t-.5)],[u+s*(t-.5),y-s],[u+s,y+s*(.5-t)],[u+s*(.5-t),y+s]],.05+roll()*.12))}
    })
  }
  function stairs(){
    story(['Stair towers in the court','Treppentürme im Hof'],['Winding stairs link the floors of both wings. In the Danish legend Ingeborg Skeel still walks here as a ghost.','Wendeltreppen verbinden die Geschosse beider Flügel. Der dänischen Sage nach geht Ingeborg Skeel hier noch als Geist um.'],()=>{
      const small=(y,h=.85)=>[y,{w:.6,h}],door=y=>[y,{w:1.05,h:2.15,back:'door',kind:'rect'}]
      const one=(s,w,R,list,sides)=>{const [x,z]=P(s,w),y1=13.2,o=r.oct(x,z,R,-1.5,y1,list);for(const i of sides){const f=eight(x,z,R,i);bands(f,0,f.long,[2.4,3.62,5.95,8.15],o,{h:.13});patches(f,0,f.long,.2,12.5,60,o,tones);loose(STONE,PLAIN,()=>{for(const y of [4.75,6.9,9.9])block(f,-.04,f.long+.04,y,y+.14,.1)});loose('#96543f',PLAIN,()=>{block(f,-.1,f.long+.1,y1-.5,y1-.3,.14)});loose(WINE,WOOD,()=>{block(f,-.2,f.long+.2,y1-.14,y1,.42);for(const u of [.3,f.long/2,f.long-.3])block(f,u-.08,u+.08,y1-.5,y1-.14,.34,-.05,.08)})}r.turned(x,z,[[R+.6,y1-.06],[R+.3,y1+.4],[.1,17]],{ink:TILE,kind:TILES});loose('#a35b43',PLAIN,()=>{for(const [a,b] of r.ring(x,z,1))k.beam([x+(a-x)*(R+.3),y1+.42,z+(b-z)*(R+.3)],[x,17.05,z],.13)});n.vane(x,z,16.9,1.9);return [x,z]}
      // In the corner, with the clock.
      const a=one(34.3,-13.7,2,[[6,[small(.5,.6),small(3.3),small(9.2)]],[5,[small(6),small(10.1,1)]],[4,[door(1.3),small(5.4),small(8.6,1)]]],[4,5,6]),f=eight(...a,2,5),c=f.long/2,g=eight(...a,2,4)
      loose('#ece8dc',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>n.at(f,c+Math.cos(i*.314)*.52,11.75+Math.sin(i*.314)*.52,.06))));loose(DARK,IRON,()=>{arch(f,c,11.75,11.75,.52,.06,.1,16,0,360);k.beam(n.at(f,c,11.75,.09),n.at(f,c+.22,11.95,.09),.05);k.beam(n.at(f,c,11.75,.09),n.at(f,c-.08,12.17,.09),.04)})
      loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(g,g.long/2+s*.68-.1,g.long/2+s*.68+.1,1.3,3.6,.14);block(g,g.long/2-.85,g.long/2+.85,3.6,3.85,.2);peaked(g,g.long/2,3.85,1.8,.4,.24)});k.using({ink:'#8f897b',kind:PLAIN},()=>{for(let i=0;i<7;i++)k.solid([g.at(.05,0),g.at(.05,2.6-i*.3),g.at(g.long-.05,2.6-i*.3),g.at(g.long-.05,0)],-.3,.19*(i+1))});loose('#2f3133',IRON,()=>{for(const u of [.08,g.long-.08]){k.beam(n.at(g,u,1.05,2.6),n.at(g,u,2.3,.5),.05);for(const o of [.5,1.2,1.9,2.6])k.beam(n.at(g,u,1.3-(o-.5)*.6,o),n.at(g,u,2.3-(o-.5)*.6,o),.04)}})
      // Beside the entrance.
      const b=one(16.4,-12.7,2.15,[[6,[door(0),small(5),small(8.6)]],[7,[small(3.2),small(10.6,1)]],[5,[small(6.4),small(10.6,1)]],[4,[small(3.2)]]],[4,5,6,7]),h=eight(...b,2.15,6);loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(h,h.long/2+s*.7-.11,h.long/2+s*.7+.11,0,2.35,.15);block(h,h.long/2-.9,h.long/2+.9,2.35,2.6,.22);peaked(h,h.long/2,2.6,1.8,.35,.24)})
    })
  }

  /* ---- The bridge, the moat and the park ---- */
  const lion=(x,z,y,turn)=>{const a=turn/57.2958,d=[Math.sin(a),-Math.cos(a)],q=[-d[1],d[0]],p=(u,v,o)=>[x+q[0]*u+d[0]*o,y+v,z+q[1]*u+d[1]*o];loose(STONE,PLAIN,()=>{k.cone(...(c=>[c[0],c[2]])(p(0,0,-.12)),.3,.2,y,y+.62,8);k.cone(...(c=>[c[0],c[2]])(p(0,0,-.02)),.2,.25,y+.55,y+.85,8);k.cone(...(c=>[c[0],c[2]])(p(0,0,.02)),.25,.12,y+.85,y+1.12,8);k.beam(p(0,.9,.1),p(0,.86,.34),.17,.15);for(const u of [-.15,.15]){k.beam(p(u,.6,.1),p(u,0,.24),.12);k.beam(p(u*1.4,.1,-.1),p(u*1.4,.06,.28),.15,.13);k.beam(p(u*.7,1.08,-.02),p(u*.8,1.2,-.04),.07)}k.beam(p(0,.55,.33),p(0,.12,.33),.3,.06)})}
  const way=(w,o=0)=>P(GATE+o,w)
  story(['Brick bridge','Backsteinbrücke'],['The bridge with its two arches was rebuilt at the end of the 1950s. Four stone lions hold shields on its ends.','Die Brücke mit ihren zwei Bögen wurde Ende der 1950er Jahre neu gebaut. An ihren Enden halten vier steinerne Löwen Schilde.'],()=>brick(()=>{
    const w0=18,w1=52.5,half=3.1,mid=37.5,holes=[-2.35,2.35];for(const s of [-1,1]){const f=s<0?face(way(w0,-half),way(w1,-half)):face(way(w1,half),way(w0,half)),c=s<0?mid-w0:w1-mid,L=f.long,cut=holes.map(d=>{const h=[[c+d-1.75-L/2,WATER-1.2],[c+d+1.75-L/2,WATER-1.2]];for(let i=0;i<=10;i++){const t=i/10*Math.PI;h.push([c+d-L/2+Math.cos(t)*1.75,WATER+.15+Math.sin(t)*1.45])}return h})
      k.plate(f.frame(L/2,-.25),[[-L/2,WATER-1.5],[L/2,WATER-1.5],[L/2,1.05],[-L/2,1.05]],cut,.5);patches(f,0,L,WATER+.1,.9,260,holes.map(d=>[f.at(c+d),WATER-1,'round',3.4,2.6]),tones)
      loose('#96543f',PLAIN,()=>{for(const d of holes)arch(f,c+d,WATER-.4,WATER+.02,1.72,.24,.04,10)});loose(STONE,PLAIN,()=>block(f,-.05,L+.05,1.05,1.2,.08,-.58));loose('#2f3133',IRON,()=>{for(const u of [c,c-6.4,c+6.4]){block(f,u-.05,u+.05,-1.05,-.35,.07);block(f,u-.22,u+.22,-.75,-.65,.07)}})
      for(const w of [w0-.5,w1+.5]){const g=frame(...way(w,s*(half-.25)),E.turn);k.box(g,1.15,1.15,-2,1.35);loose(STONE,PLAIN,()=>{k.box(g,1.35,1.35,1.35,1.5);k.box(g,.95,.95,1.5,1.72)});const [x,z]=way(w,s*(half-.25));lion(x,z,1.72,w>40?100:100)}}
    for(const d of holes)loose('#8a5a49',BRICK,()=>{for(let i=0;i<8;i++){const q=(j,o)=>{const t=j/8*Math.PI,[x,z]=way(mid+d+Math.cos(t)*1.75,o);return [x,WATER+.15+Math.sin(t)*1.45,z]};k.quad(q(i,-2.7),q(i,2.7),q(i+1,2.7),q(i+1,-2.7));k.quad(q(i+1,-2.7),q(i+1,2.7),q(i,2.7),q(i,-2.7))}})
    k.using({ink:'#a19a8b',kind:PAVING},()=>k.solid([way(w0,-2.6),way(w1,-2.6),way(w1,2.6),way(w0,2.6)].reverse(),-.35,.16))
  }))
  k.water(moat,WATER)
  const path=(p,w,ink='#b3aa98',kind=PAVING,y=.09)=>k.using({ink,kind,loose:true},()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),c=Math.ceil(f.long/3);for(let j=0;j<c;j++)k.polygon([[j,-1],[j+1,-1],[j+1,1],[j,1]].map(([t,o])=>{const q=f.at(t*f.long/c,o*w);return V(q,ground(...q)+y)}).reverse());if(i)k.polygon(Array.from({length:10},(_,j)=>{const a=j*.6283,q=[p[i][0]+Math.sin(a)*w,p[i][1]+Math.cos(a)*w];return V(q,ground(...q)+y)}))}})
  path([way(.4),way(18.2)],2.1,'#9d968a');path([way(52.4),way(60),way(120),way(300)],2.7,'#9d968a');path([way(-12),way(-40),[-59,-1.5]],1.2,'#a79f90');path([way(-14),way(-20,-10),way(-30,-26)],1,'#a79f90')
  path([[81,-66],[70,18],[56,98]],1.5,'#c2baa7',PLAIN,.26);path([[81,-66],[-79,-84],[-111,71],[56,98]],1.3,'#b7ae97',PLAIN,.26);path([Array.from({length:19},(_,i)=>P(33+Math.sin(i/9*Math.PI)*8.5,9.5+Math.cos(i/9*Math.PI)*5))][0],.55,'#cfc8b8',PLAIN,.08);path([Array.from({length:19},(_,i)=>P(11.8+Math.sin(i/9*Math.PI)*8.5,9.5+Math.cos(i/9*Math.PI)*5))][0],.55,'#cfc8b8',PLAIN,.08)
  for(const s of [11.8,33])for(let i=0;i<46;i++){const a=roll()*6.2832,q=roll(),[x,z]=P(s+Math.cos(a)*3*q,9.5+Math.sin(a)*1.5*q),y=ground(x,z);loose(i%3?'#bb3b32':'#5c7a3c',LEAVES,()=>k.cone(x,z,.26,.12,y,y+.45,6))}
  for(const [a,b] of [[4.5,17.5],[27.3,40.8]])for(let u=a;u<b;u+=.55){const [x,z]=P(u,1.05+roll()*.35),h=mix(.6,1.15);loose(['#4f6434','#5a7040','#47582e'][Math.floor(roll()*3)],LEAVES,()=>k.cone(x,z,.62,.3,-.1,h,7))}
  // The wooden bridge in the west.
  loose('#6f6353',WOOD,()=>{const f=face([-57.5,-2.5],[-93,-8.4]),L=f.long;k.solid([f.at(0,-1.3),f.at(L,-1.3),f.at(L,1.3),f.at(0,1.3)].reverse(),.02,.16);for(const o of [-1.25,1.25])for(let u=0;u<=L;u+=2.2){k.beam(n.at(f,u,-3.4,o),n.at(f,u,1.25,o),.18);if(u+2.2<=L){k.beam(n.at(f,u,1.2,o),n.at(f,u+2.2,1.2,o),.14);k.beam(n.at(f,u,.7,o),n.at(f,u+2.2,.7,o),.1);k.beam(n.at(f,u,-1.7,o),n.at(f,u+2.2,.05,o),.1)}}})
  for(const s of [-1,1]){const [x,z]=way(72,s*7.5);loose('#ece9df',PLAIN,()=>k.cone(x,z,.09,.05,ground(x,z),ground(x,z)+12.5,8));banner(x,z,ground(x,z)+3.5,{h:9,wide:2.5,high:1.8,ink:'#b3202c',mark:'cross',turn:70})}
  story(['Tinghus','Tinghus'],['A long house of red timber framing under thatch stands across the moat. The map calls it Tinghus, the court house.','Jenseits des Grabens steht ein langes Haus aus rotem Fachwerk unter Reet. Die Karte nennt es Tinghus, das Gerichtshaus.'],()=>{
    const a=[67.2,78.6],b=[70.8,55.1],f=face(a,b),g=face(f.at(f.long,-6.4),f.at(0,-6.4)),L=f.long,y=.1;k.using({ink:'#9c3f33',kind:PLAIN},()=>wall([f.at(0),f.at(L),f.at(L,-6.4),f.at(0,-6.4)],-1,y+2.5,[f,g].flatMap(e=>rows(e,[[y+1,[2.4,6.2,9.8,17,20.6],{n:1,w:.95,h:.9,kind:'rect',over:false,sill:false,frame:[DARK,.08],bars:[3,2,WHITE],deep:.12}],[y,[13.2],{n:1,w:1.05,h:2,kind:'rect',over:false,sill:false,back:'door',deep:.15}]])),{under:false}))
    loose(DARK,WOOD,()=>{for(const e of [f,g]){for(let u=0;u<=L+.01;u+=L/16)block(e,Math.max(0,u-.09),Math.min(L,u+.09),y,y+2.5,.04);for(const v of [0,.85,2.32])block(e,0,L,y+v,y+v+.17,.04)}});k.using({ink:'#8b7a62',kind:WOOD},()=>k.roof(f.frame(L/2,-3.2),L,6.4,y+2.45,3.9,{over:.5,gable:{ink:'#9c3f33',kind:PLAIN}}))
  })
  {const f=face([126.6,-5.6],[124.1,11.9]),L=f.long,y=ground(130,4);n.house(f.at(0),f.at(L),14.9,y-1,y+3.4,y+10.6,{ink:'#b5806a',roof:'#c86a45',kind:BRICK,front:[[y+.9,[2,4.8,7.4,13.6,15.8],{n:1,w:1.15,h:1.6,kind:'rect',over:false,frame:[WHITE,.1],bars:[3,3,WHITE],deep:.12}],[y,[10.4],{n:1,w:1.1,h:2.2,kind:'rect',over:false,sill:false,back:'door'}]]})
    const w=face([143,-2],[232,13.6]);k.using({ink:'#b5806a',kind:BRICK},()=>{k.solid([w.at(0,0),w.at(w.long,0),w.at(w.long,-.4),w.at(0,-.4)],-1,2.1);for(let u=0;u<w.long;u+=4)block(w,u,u+.45,-.5,2.1,.16)});loose('#c86a45',TILES,()=>block(w,0,w.long,2.1,2.3,.3,-.7))}
  n.hedge([way(74,-13),way(230,-13)],.05,{h:2,w:1.6,ink:'#6b4a38'})
  const dry=(x,z)=>far(moat,x,z)>9&&!within(moat,x,z),lane=(x,z)=>{const dx=x-10.2-GATE*.1747,dz=z-32.5+GATE*.9847,w=dx*.9847+dz*.1747,s=dx*.1747-dz*.9847;return w>30&&Math.abs(s)<30&&w<330||x>58&&x<84&&z>48&&z<86}
  for(let i=0;i<9;i++)tree(...P(-13-(i%2)*2.5,-26-i*4.6),{h:16+roll()*4,ink:'#6f8a45'});for(let i=0;i<8;i++)tree(...P(57-(i%2)*2,-10-i*6.2),{h:15+roll()*4,ink:'#6a8442'});for(let i=0;i<6;i++)tree(...P(mix(4,24),-58+i*1.1),{h:14+roll()*4,ink:'#7a9449'});for(const [s,w,h] of [[53,14,11],[-9,14,6],[30,-46,15],[11,-46,15],[22,-34,8]])tree(...P(s,w),{h})
  for(let i=0;i<560;i++){const a=roll()*6.2832,d=112+roll()**.9*430,x=-15+Math.cos(a)*d,z=8+Math.sin(a)*d;if(dry(x,z)&&!lane(x,z)&&(d<190||Math.sin(x*.013)*Math.cos(z*.011+1)>-.15))tree(x,z,{h:11+roll()*10,kind:d>230?'crown':'round',ink:['#56703a','#668045','#4a6132','#73914b'][i%4]})}
  for(const [w,o,t] of [[7,.6,100],[7.6,-.4,100],[24,.8,280],[25,.2,280],[44,-1,100],[58,.6,280],[-16,3,20],[-17,2,200],[-22,-5,90],[66,-1,100],[9,12,40]])person(...way(w,o),t,{y:w>18&&w<52?.17:undefined,coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66'][Math.floor(roll()*4)]})
  boat(42,-38,WATER,70);n.gun(...way(4.5,8),100,0,{wood:'#5b4a38',barrel:'#34373a'});
}

export const castle={
  id:'voergaard',name:['Voergaard Castle','Schloss Voergaard'],place:['Denmark','Dänemark'],spot:[10.33529,57.2426],zero:9.4,dem:'voergaard',usual:2025,seed:47,reach:150,
  soil:{uGrass:'#6c8f40',uDry:'#7f9450',uSoil:'#7d7657',uRock:'#7b7d58',uTree:'#465f2d'},sun:[128,38],air:['#86acd2','#dbe4e6'],haze:.00016,
  stages:[[2025,['Today','Heute'],['The house of Ingeborg Skeel in its moat, with the brick bridge of the 1950s and the park.','Das Haus der Ingeborg Skeel in seinem Graben, mit der Backsteinbrücke der 1950er Jahre und dem Park.']]],
  home:[[8,6,6],122,12,86],cover:[[9,7,8],122,11,72],mini:{view:[[-2,4,4],128,30,170],foot:-2.5},
  sights:[
    [['Portal of 1588','Portal von 1588'],[14,4,10.6],104,3,17],[['Entrance front','Eingangsfront'],[14,7,11],100,4,62],[['South gable and tower','Südgiebel und Turm'],[7,8,31],170,4,42],[['Bridge with lions','Brücke mit Löwen'],[38,0,15],142,9,42],
    [['Court with stair towers','Hof mit Treppentürmen'],[4,6,6],248,11,42],[['Bishop’s wing','Bischofsflügel'],[-32,7,-14],254,5,50],[['House and moat from above','Haus und Graben von oben'],[-8,0,6],140,44,200]
  ],
  cuts:[],
  story:[
    ['Voergaard belonged to the bishops of Børglum. Stygge Krumpen built the north wing about 1520; fire damaged it in the Count’s Feud of 1534, and in 1536 the crown took the estate. Ingeborg Skeel, a widow, added the east wing with its towers and portal from 1586 to 1591. She died without children in 1604.','Voergaard gehörte den Bischöfen von Børglum. Stygge Krumpen baute den Nordflügel um 1520; in der Grafenfehde von 1534 wurde er durch Feuer beschädigt, und 1536 nahm die Krone das Gut an sich. Die Witwe Ingeborg Skeel fügte von 1586 bis 1591 den Ostflügel mit Türmen und Portal hinzu. Sie starb 1604 kinderlos.'],
    ['Later stories made her a cruel mistress who still haunts the house. In 1955 Count Ejnar Oberbech-Clausen bought it and filled it with French furniture and paintings. It has been open to visitors since 1963.','Spätere Sagen machten aus ihr eine grausame Herrin, die noch immer im Haus umgeht. 1955 kaufte Graf Ejnar Oberbech-Clausen das Schloss und füllte es mit französischen Möbeln und Gemälden. Seit 1963 ist es für Besucher geöffnet.']
  ],
  themes:[],
  sources:[['lex.dk: Voergård','https://lex.dk/Voergård'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines of the house, the island, the moat and the ways follow OpenStreetMap. Heights and windows were read by scale from straight photographs of the entrance front, the gables and the court. Expected error: about half a metre on the east wing, about one metre on the north wing, whose windows are spread evenly after photographs from afar. The carving of the portal is simplified. The inside is not shown.','Die Umrisse des Hauses, der Insel, des Grabens und der Wege folgen OpenStreetMap. Höhen und Fenster wurden nach Maßstab aus geraden Fotografien der Eingangsfront, der Giebel und des Hofes abgelesen. Erwarteter Fehler: etwa ein halber Meter am Ostflügel, etwa ein Meter am Nordflügel, dessen Fenster nach Fotografien aus der Ferne gleichmäßig verteilt sind. Die Bildhauerarbeit des Portals ist vereinfacht. Das Innere ist nicht dargestellt.'],
  land,build
}
