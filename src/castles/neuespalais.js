import {pave,surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {ASHLAR,BRICK,frame,GLASS,IRON,PLAIN,SLATE,TILES} from './kit.js'

// Drawn by hand after photographs, on the measured plan. P(e, s): metres to the east and to the south from the middle of the
// dome, along the palace. North and south halves mirror each other. The floor of the palace lies at 0.
const RED='#c0675a',PALE='#c9b797',STONE='#cdbf9f',GREY='#a39b88',DARK='#544d42',MARBLE='#ded8c9',COPPER='#79ad97',DRUM='#434d49',WHITE='#f0eee6',GOLD='#d9a93a',LEAD='#5d5b5e'
const C=.99817,S=.0604,P=(e,s)=>[13.5+e*C+s*S,-12.5-e*S+s*C]
const CAP=16.6,BEAM=18.4,TOP=21.4,RAIL=22.55,LOW=6,EAVE=7.1
const story=(name,text)=>({item:{name,text}}),mirror=list=>list.map(([e,s])=>[e,-s]).reverse()
const HALF=[[-17.3,10.8],[-16.6,10.8],[-16.6,17.1],[-11,17.1],[-11,58],[-36.3,58],[-36.3,51.4],[-46.4,51.4],[-46.4,80.3],[-36.3,80.3],[-36.3,74.1],[11.6,74.1],[11.6,17.1],[16.5,17.1],[16.5,10.8],[17.2,10.8]]
const round=(x,z,rx,rz,from,to,n=5)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)/57.2958;return [x+rx*Math.sin(a),z-rz*Math.cos(a)]})
const LOWER=[[-4.3,73.5],[-4.3,94.9],[-29.8,94.9],[-29.8,105],[-5,105],...round(-2.7,105,1.6,1.1,270,180),[7.4,106.1],...round(7.4,104.5,1.6,1.6,180,90),[9,94.4],...round(7.9,94.4,1.1,1.6,90,0),[7.9,73.5]]
const GARDEN=[[17,-120],[31.5,-120],[31.5,-33],[36.6,-33],[36.6,33],[31.5,33],[31.5,120],[17,120]].map(q=>P(...q)),COURT=[[-10,-57],[-47,-57],[-61,-40],[-66,-20],[-66,20],[-61,40],[-47,57],[-10,57]].map(q=>P(...q))

function more(k,ground,p,data){
  pave(data,GARDEN);pave(data,COURT)
  k.using({ink:RED,kind:BRICK},()=>{palace(k);k.using({loose:true},()=>terrace(k,ground))});communs(k)
}

/** The parts that the palace and the buildings opposite share. */
function parts(k,m){
  const {block,loose,rows,figure,arch}=m,spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A figure, dark or of marble; a group has a second, lower one and a shield. */
  const people=([x,y,z],h,turn,{ink=DARK,group=false,arm=false}={})=>{
    const a=turn/57.2958,r=[Math.cos(a),Math.sin(a)];figure(x+(group?r[0]*h*.14:0),y,z+(group?r[1]*h*.14:0),h,{ink,turn,arm,n:6})
    if(group){figure(x-r[0]*h*.24,y,z-r[1]*h*.24,h*.74,{ink,turn:turn-30,arm:!arm,n:6});loose(ink,PLAIN,()=>k.beam([x-r[0]*h*.45,y+h*.12,z-r[1]*h*.45],[x+r[0]*h*.4,y+h*.1,z+r[1]*h*.4],h*.3,h*.24))}
  }
  /** Warriors, a horse and trophies on the attic. */
  const battle=([x,y,z],h,turn)=>{
    const a=turn/57.2958,r=[Math.cos(a),Math.sin(a)],n=[Math.sin(a),-Math.cos(a)],q=(u,v,o=0)=>[x+r[0]*u*h+n[0]*o*h,y+v*h,z+r[1]*u*h+n[1]*o*h]
    loose(DARK,PLAIN,()=>{k.beam(q(-1,.12),q(1,.1),h*.7,h*.24);k.beam(q(-.35,.45),q(.4,.62),h*.32,h*.34);k.beam(q(.35,.62),q(.55,1.02),h*.18,h*.2);k.beam(q(.5,1),q(.74,.9),h*.13,h*.14);k.beam(q(.35,.5),q(.6,.3),h*.09);k.beam(q(-.3,.45),q(-.4,.1),h*.12);k.beam(q(.2,.45),q(.25,.1),h*.1);k.beam(q(-.85,.2,.2),q(-.55,.95,.2),h*.05);const [a0,b0,c0]=q(-.7,.25,.35);k.cone(a0,c0,h*.24,h*.2,b0,b0+h*.4,8)})
    for(const [u,o,s,b] of [[-.62,0,.95,true],[.02,.05,.7,false],[.85,.1,.6,true],[0,-.1,1.28,true]])figure(...q(u,s>1?.42:.16,o),h*s*.8,{ink:DARK,turn:turn+u*40,arm:b,n:6})
  }
  /** A fluted pilaster with a Corinthian capital. */
  function pilaster(f,u,y0,y1,{w=1.2,out=.2,ink=STONE,cap=w*1.45,flutes=5}={}){
    loose(ink,PLAIN,()=>{
      const c=y1-cap,e=w/(flutes+(flutes-1)*.45)
      block(f,u-w*.62,u+w*.62,y0,y0+w*.22,out+.14);block(f,u-w*.56,u+w*.56,y0+w*.22,y0+w*.4,out+.08);block(f,u-w*.48,u+w*.48,y0+w*.4,c,out*.55)
      for(let i=0;i<flutes;i++){const a=u-w/2+i*e*1.45;block(f,a,a+e,y0+w*.4,c,out)}
      block(f,u-w*.48,u+w*.48,c,y1-cap*.14,out);block(f,u-w*.52,u+w*.52,c,c+cap*.07,out+.06)
      for(const [n,low,high,o] of [[3,.08,.42,.16],[2,.36,.68,.24]])for(let i=0;i<n;i++){const a=u-w/2+(i+.5)*w/n;block(f,a-w*.15,a+w*.15,c+cap*low,c+cap*high,out+o,-.1,out)}
      for(const s of [-1,1])block(f,u+s*w*.44-w*.17,u+s*w*.44+w*.17,c+cap*.62,c+cap*.86,out+.28,-.1,out+.12)
      block(f,u-w*.68,u+w*.68,y1-cap*.14,y1,out+.24)
    })
  }
  /** A cartouche or mask with leaves to both sides, r its reach. */
  const mask=(f,u,y,r,ink=PALE)=>loose(ink,PLAIN,()=>{const q=(a,b,o=.14)=>spot(f,u+a*r,o,y+b*r),[x,b,z]=q(0,-.1,.2);k.cone(x,z,r*.2,r*.34,b-r*.35,b,7);k.cone(x,z,r*.34,r*.16,b,b+r*.45,7);for(const s of [-1,1]){k.beam(q(s*.2,.2),q(s*.75,.28),r*.34,.2);k.beam(q(s*.75,.28),q(s*1,-.25),r*.26,.18);k.beam(q(s*.95,-.2),q(s*1.02,-.8),r*.18,.14)}})
  /** A round window with a carved ring, wings above and a drop below. b: half its height if it is oval. */
  function eye(f,u,y,a=.85,b=a){
    const p=(t,q,o)=>spot(f,u+Math.cos(t)*a*q,o,y+Math.sin(t)*b*q),n=16,at=i=>i/n*6.2832
    loose('#4b5358',GLASS,()=>k.polygon(Array.from({length:n},(_,i)=>p(at(i),1,.03))))
    // A flat strip between two radii and angles.
    const strip=(s,t,q0,q1,o0,o1=o0)=>k.quad(p(s,q1,o1),p(t,q1,o1),p(t,q0,o0),p(s,q0,o0))
    loose(WHITE,PLAIN,()=>{for(let i=0;i<8;i++){strip(at(i*2)-.04,at(i*2)+.04,.3,1,.05);strip(at(i*2),at(i*2+2),.56,.64,.055);strip(at(i*2),at(i*2+2),.24,.32,.055)}})
    loose(STONE,PLAIN,()=>{
      for(let i=0;i<n;i++){strip(at(i),at(i+1),1,1.04,.03,.2);strip(at(i),at(i+1),1.04,1.2,.2);strip(at(i),at(i+1),1.2,1.45,.2,.02)}
      const q=(c,d,o=.16)=>spot(f,u+c,o,y+d),[x,h,z]=q(0,b*1.55,.22);k.cone(x,z,.16,.2,h-.12,h+.12,7);k.cone(x,z,.2,.08,h+.12,h+.34,7)
      for(const s of [-1,1]){k.beam(q(s*.15,b*1.5),q(s*.75,b*1.62),.22,.12);k.beam(q(s*.7,b*1.62),q(s*1.12,b*1.86),.14,.1)}
      block(f,u-.3,u+.3,y-b*1.75,y-b*1.35,.22,-.1,.12);block(f,u-.15,u+.15,y-b*2.05,y-b*1.75,.16,-.1,.04)
    })
  }
  /** An iron railing before a window. */
  const iron=(f,u,w,y,h=.95,out=.42)=>loose('#3c3b38',IRON,()=>{const q=(a,b,o)=>spot(f,u+a,o,y+b),e=w/2;for(const b of [.08,h*.8,h])k.beam(q(-e,b,out),q(e,b,out),.05,.05);for(const s of [-e,e])k.beam(q(s,h,0),q(s,h,out),.05,.05);const n=Math.round(w/.2);for(let i=0;i<=n;i++){const c=-e+w*i/n;k.quad(q(c-.03,.08,out),q(c+.03,.08,out),q(c+.03,h,out),q(c-.03,h,out))}})
  /** A curved hood on two brackets with a filled field below it. */
  const hood=(f,u,y,w,rise,{ink=STONE,out=.42,n=6}={})=>loose(ink,PLAIN,()=>{
    const q=(a,b,o)=>spot(f,u+a,o,b),c=i=>[-w/2+w*i/n,y+.3+rise*Math.sin(i/n*Math.PI)]
    block(f,u-w/2,u+w/2,y,y+.22,out);k.polygon([q(-w/2,y+.2,.12),q(w/2,y+.2,.12),...Array.from({length:n+1},(_,i)=>q(c(n-i)[0],c(n-i)[1],.12))])
    for(let i=0;i<n;i++)k.beam(q(...c(i),out*.5),q(...c(i+1),out*.5),out,.2)
    for(const s of [-1,1])block(f,u+s*w*.42-.13,u+s*w*.42+.13,y-.65,y,out*.8,-.1,.1)
  })
  /** A tall opening with a round top, its moulded frame and white bars. */
  const door=(f,u,w,h,{y=.04,ink=STONE,bars=[4,8,WHITE],foot=0}={})=>{const o=rows(f,[[y,[u],{n:1,w,h,kind:'round',over:false,sill:false,ink,back:'glass',deep:.4,bars}]]);loose(ink,PLAIN,()=>{arch(f,u,foot,y+h-w/2,w/2+.02,.3,.12,8);arch(f,u,foot,y+h-w/2,w/2+.3,.12,.2,8)});return o}
  /** Architrave, frieze and cornice, scale 1 for the high fronts. a, b: 1 where the corner at that end stands out. */
  const beam=(f,a,b,y,z=1,{ink=STONE,blocks=true}={})=>loose(ink,PLAIN,()=>{
    const e=(v,h,o,l=o)=>block(f,-o*z*a,f.long+o*z*b,y+v*z,y+(v+h)*z,o*z,-.1,l*z)
    e(0,.35,.16);e(.35,.4,.22);e(.75,.14,.34,.24);e(.89,.95,.14);e(1.84,.18,.3,.16);e(2.02,.3,.34);e(2.55,.2,1.02);e(2.75,.25,1.3,1.05)
    if(blocks){const n=Math.max(1,Math.round(f.long/(.86*z)));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-.17*z,u+.17*z,y+2.28*z,y+2.56*z,.92*z,-.05,.5*z)}}
  })
  return {spot,people,battle,pilaster,mask,eye,iron,hood,door,beam}
}

function palace(k){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:DARK}),{block,loose,rows,balustrade,saddle,figure}=m,{spot,people,battle,pilaster,mask,eye,iron,hood,door,beam}=parts(k,m)
  const front=(a,b)=>face(P(...a),P(...b)),both=(a,b,draw)=>{const f=front(a,b),g=front([b[0],-b[1]],[a[0],-a[1]]);draw(f,u=>u);draw(g,u=>g.long-u)}
  const open=[],lower=[]
  /** One storey bay of the long fronts: French window, tall window with railing, round window. */
  function bay(f,u,ground=true){
    if(ground){open.push(...door(f,u,1.85,5.4));loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*1.42-.2,u+s*1.42+.2,0,6.2,.1)});hood(f,u,6.45,3.3,.55);mask(f,u,5.75,.62)}
    open.push(...rows(f,[[7.75,[u],{n:1,w:1.75,h:4.7,kind:'rect',over:false,sill:false,back:'glass',deep:.4,bars:[4,6,WHITE]}]]))
    loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*1.07-.17,u+s*1.07+.17,7.55,12.75,.14);block(f,u-1.24,u+1.24,12.45,12.8,.14);block(f,u-1.4,u+1.4,7.45,7.72,.5)})
    iron(f,u,2.3,7.72);hood(f,u,13.1,2.9,.62);eye(f,u,15.85,.84)
  }
  /** Pedestal before a pilaster with a figure or a pair. */
  const guard=(f,u,i,{pair=false,h=2.35,low=1.5}={})=>{const w=pair?2.2:1.25;loose(GREY,PLAIN,()=>{block(f,u-w/2,u+w/2,0,low-.16,1.5,.1);block(f,u-w/2-.08,u+w/2+.08,low-.16,low,1.58,.1);block(f,u-w/2-.08,u+w/2+.08,0,.22,1.6,.1)});people(spot(f,u,.95,low),h,f.turn+90,{group:pair,arm:i%3===0,ink:i%4===1?DARK:MARBLE})}
  const plinth=(f,a=0,b=0)=>loose(STONE,PLAIN,()=>{block(f,-.12*a,f.long+.12*b,0,.32,.12);block(f,-.07*a,f.long+.07*b,.32,1.5,.07);block(f,-.14*a,f.long+.14*b,1.5,1.68,.14)})
  /** Balusters between piers at the places given, with a statue on each. */
  const parade=(f,places,{y=TOP,h=1.15,pier=1.15,tall=2.55,groups=[],ink=GREY,skip=[]}={})=>{places.forEach((u,i)=>{loose(ink,PLAIN,()=>block(f,u-pier/2,u+pier/2,y,y+h+.05,.42,-.42));if(!skip.includes(i))people(spot(f,u,0,y+h+.05),tall,f.turn+90,{arm:i%4===2,group:groups.includes(i)});if(i)balustrade(f,Math.min(places[i-1],u)+pier/2-.05,Math.max(places[i-1],u)-pier/2+.05,y,{h,every:9,step:.5,out:0,ink,pier:.2})})}

  const ring=[...HALF,...mirror(HALF)],F=ring.map((a,i)=>front(a,ring[(i+1)%ring.length])),out=i=>{const n=F.length,a=F[(i+n-1)%n],b=F[(i+n)%n];return a.d[0]*b.d[1]-a.d[1]*b.d[0]<-.5?1:0}

  k.using(story(['Garden front','Gartenfront'],['The front is about 220 metres long with its low wings. More than 400 figures of sandstone stand on the roofs and before the walls. Most of the brick is only painted: laying real bare brick took too long for the king.','Mit den niedrigen Flügeln ist die Front rund 220 Meter lang. Über 400 Figuren aus Sandstein stehen auf den Dächern und vor den Wänden. Die Ziegel sind größtenteils nur aufgemalt, denn echtes Sichtmauerwerk dauerte dem König zu lange.']),()=>{
    both([11.6,74.1],[11.6,17.1],(f,w)=>{
      for(let i=0;i<10;i++)bay(f,w(3.2+i*5.65))
      const pil=Array.from({length:11},(_,i)=>.62+(i?i*5.65-.25:0)).map(u=>Math.min(u,56.3));for(const [i,u] of pil.entries()){pilaster(f,w(u),1.68,BEAM);if(i<10)guard(f,w(u),i)}
      parade(f,pil.map(w),{groups:[0]});plinth(f,1,0)
    })
    both([-36.3,74.1],[11.6,74.1],(f,w)=>{
      for(let i=0;i<8;i++)bay(f,w(44.2-i*5.65),i>2)
      const pil=[47.2,...Array.from({length:8},(_,i)=>41.35-i*5.65+(i===7?0:0))];pil.push(.7);for(const [i,u] of pil.entries()){pilaster(f,w(u),i>0&&i<4?EAVE:1.68,BEAM);if(i>3&&i<8)guard(f,w(u),i+1)}
      pilaster(f,w(45.9),1.68,BEAM);parade(f,pil.slice(0,9).map(w),{skip:[0]});plinth(f,0,1)
    })
  })
  k.using(story(['Court of honour','Ehrenhof'],['Guests drove in here from the west. The two wings end in pavilions with the Prussian arms and crown on the roof. In the south wing lies a complete theatre from 1768.','Von Westen fuhren hier die Gäste vor. Die beiden Flügel enden in Pavillons mit preußischem Wappen und Krone auf dem Dach. Im Südflügel liegt ein vollständig erhaltenes Theater von 1768.']),()=>{
    both([-11,17.1],[-11,58],(f,w)=>{
      for(let i=0;i<7;i++)bay(f,w(3.4+i*5.65));const pil=Array.from({length:7},(_,i)=>.6+i*5.65).concat(40.2);for(const [i,u] of pil.entries()){pilaster(f,w(u),1.68,BEAM);if(i&&i<7)guard(f,w(u),i+2)}
      parade(f,pil.slice(1).map(w));plinth(f)
    })
    both([-11,58],[-36.3,58],(f,w)=>{
      for(let i=0;i<4;i++)bay(f,w(4.2+i*5.65));const pil=[1.3,7,12.7,18.3,24.5];for(const [i,u] of pil.entries()){pilaster(f,w(u),1.68,BEAM);if(i&&i<4)guard(f,w(u),i+1)}
      parade(f,pil.map(w),{skip:[0]});plinth(f)
    })
    // The pavilions at the ends of the wings.
    both([-46.4,51.4],[-46.4,80.3],(f,w)=>{
      const M=14.45,pil=[-13.8,-12,-6,0,6,12,13.8];for(const u of [-9,-3,3,9])bay(f,w(M+u));for(const [i,u] of pil.entries())pilaster(f,w(M+u),1.68,BEAM)
      for(const [i,u] of [-12.9,-6,0,6,12.9].entries())guard(f,w(M+u),i,{pair:i%4===0})
      const a=w(M-6),b=w(M+6),[lo,hi]=[Math.min(a,b),Math.max(a,b)];loose(GREY,PLAIN,()=>{block(f,lo-.7,hi+.7,TOP,RAIL,.35,-.35);block(f,lo-.8,hi+.8,RAIL,RAIL+.16,.48,-.48)})
      for(const s of [-1,1]){parade(f,[w(M+s*6.2),w(M+s*13.6)],{groups:[0,1]})}
      arms(f,w(M),RAIL+.1);plinth(f,1,1)
    })
    both([-46.4,80.3],[-36.3,80.3],(f,w)=>{for(const u of [1,9.1])pilaster(f,w(u),1.68,BEAM,{w:1.5});bay(f,w(5.05));parade(f,[w(.6),w(5.05),w(9.5)],{groups:[2]});for(const u of [1,9.1])guard(f,w(u),u,{pair:u>5});plinth(f,1,1)})
    both([-36.3,51.4],[-46.4,51.4],(f,w)=>{for(const u of [1,9.1])pilaster(f,w(u),1.68,BEAM,{w:1.5});bay(f,w(5.05));parade(f,[w(.6),w(5.05),w(9.5)],{skip:[2]});plinth(f,1,1)})
    both([-36.3,80.3],[-36.3,74.1],(f,w)=>{for(const u of [.9,5.4])pilaster(f,w(u),1.68,BEAM);parade(f,[w(.6),w(5.6)],{skip:[0]});plinth(f,1,0)})
    both([-36.3,58],[-36.3,51.4],(f,w)=>{for(const u of [1.1,5.7])pilaster(f,w(u),1.68,BEAM);parade(f,[w(1),w(6)],{skip:[1]});plinth(f,0,1)})
  })
  /** The arms of Prussia with a crown, two eagles beside them. */
  function arms(f,u,y){
    const q=(a,b,o=0)=>spot(f,u+a,o,y+b);loose(DARK,PLAIN,()=>{for(const s of [-1,1]){k.beam(q(s*1.3,.4),q(s*1.55,2),.5,.45);k.beam(q(s*1.55,2),q(s*.95,3),.45,.45);k.beam(q(s*2,.25),q(s*3.8,.3),.7,.5);k.beam(q(s*2.4,.5),q(s*3,1),.4,.4)}})
    loose(PALE,PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>q(Math.cos(i/14*6.2832)*1.15,1.65+Math.sin(i/14*6.2832)*1.45,.28))));loose(DARK,PLAIN,()=>{k.polygon(Array.from({length:14},(_,i)=>q(-Math.cos(i/14*6.2832)*1.25,1.65+Math.sin(i/14*6.2832)*1.5,-.2)));k.beam(q(-1,.1),q(1,.1),.6,.5)});royal(q(0,3.05),.62,DARK)
  }
  function royal([x,y,z],r,ink=GOLD){loose(ink,PLAIN,()=>{k.cone(x,z,r,r*1.05,y,y+r*.42,12);for(let i=0;i<8;i++){const a=i*.7854,p=(d,h)=>[x+Math.sin(a)*r*d,y+r*h,z-Math.cos(a)*r*d];k.beam(p(1,.4),p(1.25,1),r*.16);k.beam(p(1.25,1),p(.85,1.6),r*.15);k.beam(p(.85,1.6),p(.05,1.45),r*.14)}k.cone(x,z,r*.12,r*.24,y+r*1.45,y+r*1.7,7);k.cone(x,z,r*.24,r*.05,y+r*1.7,y+r*1.95,7);k.beam([x,y+r*1.9,z],[x,y+r*2.5,z],r*.12);k.beam([x-r*.25,y+r*2.25,z],[x+r*.25,y+r*2.25,z],r*.12)})}

  k.using(story(['Middle of the palace','Mittelbau'],['Behind these five windows lie the Grotto Hall on the ground floor, its walls set with shells, minerals and fossils, and above it the Marble Hall, two storeys high.','Hinter diesen fünf Fenstern liegen unten der Grottensaal, dessen Wände mit Muscheln, Mineralien und Versteinerungen besetzt sind, und darüber der zwei Geschosse hohe Marmorsaal.']),()=>{
    for(const g of [1,-1]){
      // g 1: towards the garden, -1: towards the court.
      const e=g>0?17.2:17.3,o=g>0?16.5:16.6,f=front([g*e,g*10.8],[g*e,-g*10.8]),M=10.8
      const sides=[front([g*o,g*17.1],[g*o,g*10.8]),front([g*o,-g*10.8],[g*o,-g*17.1])]
      const window=(f,u,mid)=>{
        open.push(...door(f,u,1.9,5.6,{bars:[4,9,WHITE]}),...door(f,u,1.75,5,{y:8.15,foot:8.1,bars:[4,8,WHITE]}))
        loose(STONE,PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*1.55-.32,u+s*1.55+.32,0,7.6,.1);block(f,u+s*1.62-.18,u+s*1.62+.18,7,7.7,.55,-.1,.15)}block(f,u-1.86,u+1.86,6.1,7.7,.1);block(f,u-1.95,u+1.95,7.7,8.02,.7)})
        mask(f,u,6.1,.72);mask(f,u,13.55,1.05);if(!mid)iron(f,u,2.4,8.02,.95,.55);eye(f,u,16,1.08,.78)
      }
      window(f,M,true);for(const s of [-1,1])window(f,M+s*6.35)
      sides.forEach((w,i)=>{window(w,i?2.9:3.4);pilaster(w,i?5.55:.75,1.68,BEAM,{w:1.4,out:.3});pilaster(w,i?.15:6.15,1.68,BEAM,{w:.7,out:.24});plinth(w,i?0:1,i?1:0);guard(w,i?5.4:.9,i,{pair:true,h:2.7})})
      for(const [i,u] of [-9.9,-3.35,3.35,9.9].entries()){pilaster(f,M+u,1.68,BEAM,{w:1.45,out:.32});guard(f,M+u*(i%3?1.13:.98),i,{pair:true,h:2.7})}
      plinth(f,1,1)
      // Door with a bowed balcony on piers.
      loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const c=M+s*1.95;block(f,c-.45,c+.45,0,7.1,1.05);block(f,c-.55,c+.55,0,1.1,1.2);block(f,c-.55,c+.55,6.7,7.1,1.2)}})
      const bow=Array.from({length:9},(_,i)=>{const t=i/8;return [M-2.75+5.5*t,1.25+.75*Math.sin(t*Math.PI)]}),slab=[[M-2.75,0],...bow,[M+2.75,0]].map(([u,v])=>f.at(u,v));loose(STONE,PLAIN,()=>k.solid(slab,7.1,7.75));for(let i=0;i<8;i++){const c=face(f.at(...bow[i]),f.at(...bow[i+1]));balustrade(c,0,c.long,7.75,{h:.95,every:9,step:.3,out:-.12,pier:.1,ink:STONE})}for(const s of [-1,1]){const c=face(f.at(M+s*2.6,s<0?0:1.3),f.at(M+s*2.6,s<0?1.3:0));balustrade(c,0,c.long,7.75,{h:.95,every:9,step:.3,pier:.2,ink:STONE});m.vase(...spot(f,M+s*2.5,1.1,8.72),1.15,{ink:STONE})}
      // Pediment with the figures of its field, and the arms before the frieze.
      const y=TOP,peak=25.7,H=11.9,w=(u,h,o)=>spot(f,M+u,o,h);k.using({ink:STONE,kind:PLAIN},()=>{k.polygon([w(-H,y,.15),w(H,y,.15),w(0,peak,.15)]);k.polygon([w(H,y,-.5),w(-H,y,-.5),w(0,peak,-.5)])})
      loose(STONE,PLAIN,()=>{for(const s of [-1,1]){k.beam(w(s*(H+.5),y+.1,.55),w(0,peak+.35,.55),1.5,.4);k.beam(w(s*(H-.6),y+.15,.3),w(0,peak-.15,.3),.6,.3);for(let i=1;i<13;i++){const t=i/13;k.beam(w(s*H*(1-t),y+(peak-y)*t-.2,.15),w(s*H*(1-t),y+(peak-y)*t-.2,1),.3,.25)}}})
      for(const [u,h,t] of [[0,2.7,0],[-1.3,2.3,1],[1.4,2.4,0],[-2.7,2,0],[2.9,1.9,1],[-4.1,1.6,1],[4.3,1.55,0],[-5.6,1.2,0],[5.8,1.15,1],[-7.2,.8,1],[7.4,.8,0]])figure(...w(u,y+.12,.22),h,{ink:PALE,turn:f.turn+90+(u>0?-20:20),arm:t>0,n:6})
      loose(PALE,PLAIN,()=>{for(const s of [-1,1]){k.beam(w(s*3,y+.35,.25),w(s*5.6,y+.3,.25),.6,.4);k.beam(w(s*6.2,y+.3,.25),w(s*9,y+.2,.25),.5,.3)}
        k.polygon(Array.from({length:14},(_,i)=>w(Math.cos(i/14*6.2832)*1.05,20+Math.sin(i/14*6.2832)*1.2,1.35)));for(let i=0;i<14;i++)k.beam(w(Math.cos(i/14*6.2832)*1.2,20+Math.sin(i/14*6.2832)*1.4,1.1),w(Math.cos((i+1)/14*6.2832)*1.2,20+Math.sin((i+1)/14*6.2832)*1.4,1.1),.6,.4)
        for(const s of [-1,1]){k.beam(w(s*1.6,18.9,1),w(s*2.2,20.7,1.1),.6,.5);k.beam(w(s*2.1,20.6,1.1),w(s*3.6,21.3,1),.5,.2);k.beam(w(s*2,20.4,1.1),w(s*3.9,20.3,1),.6,.16);k.beam(w(s*1.5,18.8,1),w(s*3.2,18.5,.7),.4,.3);const [a,b,c]=w(s*2.1,20.75,1.2);k.cone(a,c,.22,.1,b,b+.45,7)}})
      royal(w(0,21.45,1.2),.55,DARK)
      loose(PALE,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<5;i++){const a=5.2+i*.62;k.beam(w(s*a,19.9-Math.sin(i/5*3.14)*.12,.24),w(s*(a+.62),19.9-Math.sin((i+1)/5*3.14)*.12,.24),.34,.3)}})
      // The roof behind the pediment, the attic beside it and its groups.
      k.using({ink:COPPER,kind:PLAIN},()=>{for(const s of [-1,1]){const q=[w(s*(H+.7),y+.35,.9),w(0,peak+.6,.9),w(0,peak+.6,-9),w(s*(H+.7),y+.35,-3)];s<0?k.quad(q[0],q[1],q[2],q[3]):k.quad(q[3],q[2],q[1],q[0])}})
      loose(GREY,PLAIN,()=>k.box(f.frame(M,.2),1.3,1.3,peak-.2,peak+1.5));people(w(0,peak+1.5,.2),2.9,f.turn+90)
      for(const s of [-1,1]){battle(w(s*10.9,23.45,-.3),2.6,f.turn+90);battle(w(s*16,23.45,-.7),1.9,f.turn+90)}
    }
    // The attic around the middle.
    const attic=[[-16.4,17],[16.3,17],[16.3,-17],[-16.4,-17]].map(q=>P(...q));loose(STONE,PLAIN,()=>{k.solid(attic,TOP-.2,23.2);k.solid([[-16.7,17.3],[16.6,17.3],[16.6,-17.3],[-16.7,-17.3]].map(q=>P(...q)),23.2,23.42,{top:[COPPER,PLAIN]})})
    both([-16.4,17],[16.3,17],(f,w)=>{loose(GREY,PLAIN,()=>{for(const u of [1,11,21.7,31.7])block(f,w(u)-.7,w(u)+.7,TOP,23.25,.15)});for(const u of [11,21.7])people(spot(f,w(u),-.5,23.42),2.5,f.turn+90,{group:true})})
  })
  F.forEach((f,i)=>beam(f,out(i),out(i+1),BEAM))
  F.forEach((f,i)=>loose(COPPER,PLAIN,()=>block(f,-1.25*out(i),f.long+1.25*out(i+1),TOP-.02,TOP+.05,1.25)))
  k.solid(ring.map(q=>P(...q)),-1.5,TOP-.05,{openings:open,top:[COPPER,PLAIN]})
  // Low roofs behind the balustrade: copper, and dark sheet metal over the south wing.
  for(const s of [1,-1]){
    const q=(e,v)=>P(e,s*v),ink=s>0?LEAD:COPPER;saddle(q(-10.3,17.4),q(10.9,17.4),q(-10.3,73.4),q(10.9,73.4),q(.3,17.4),q(.3,66),21.5,22.9,{ink:COPPER,over:0,seams:2.2})
    saddle(q(-10.3,58.7),q(-10.3,73.4),q(-37,58.7),q(-37,73.4),q(0,66),q(-37,66),21.5,22.6,{ink,over:0,seams:2.2});saddle(q(-45.7,52.1),q(-37,52.1),q(-45.7,79.6),q(-37,79.6),q(-41.3,56),q(-41.3,75.6),21.5,22.6,{ink,over:0,seams:2.2})
  }
  dome()
  function dome(){k.using(story(['Dome','Kuppel'],['The dome is only a show piece without a room below it. Three graces of gilded copper carry the Prussian crown, about 55 metres above the ground. Berliners said that they were the three women whom Frederick had fought: Maria Theresa, Empress Elizabeth and Madame de Pompadour.','Die Kuppel ist reiner Schmuck, unter ihr liegt kein Raum. Drei Grazien aus vergoldetem Kupfer tragen in etwa 55 Metern Höhe die preußische Krone. Die Berliner erzählten, es seien die drei Frauen, gegen die Friedrich kämpfte: Maria Theresia, Kaiserin Elisabeth und Madame de Pompadour.']),()=>{
    const [x,z]=P(0,0),turn=-3.46,cone=(list,n=48)=>list.slice(1).forEach(([r,y],i)=>k.cone(x,z,list[i][0],r,list[i][1],y,n,{under:!i}))
    k.using({ink:COPPER,kind:PLAIN},()=>{cone([[16.2,23.3],[15.6,24],[14.7,25],[12.4,27.4],[11.2,28.4],[11.1,29.1]]);k.cone(x,z,11.1,10.4,29.1,29.4,48)})
    loose('#6a9c88',PLAIN,()=>{for(const [r,y] of [[14.9,24.95],[13.8,26.05],[12.7,27.2],[11.6,28.3]])k.cone(x,z,r+.08,r-.1,y-.02,y+.2,48);for(let i=0;i<40;i++){const a=i*.15708,p=(r,y)=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];k.beam(p(14.7,25.1),p(11.25,28.5),.09,.1)}})
    // Eight broad sides with garlands, eight narrow ones as piers.
    const at8=(r,wide=14.5)=>Array.from({length:8},(_,i)=>[i*45-wide,i*45+wide]).flat().map(t=>{const a=(t+turn)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]}),body=at8(10.35)
    k.using({ink:DRUM,kind:PLAIN},()=>{k.solid(body,29,37.4);loose(DRUM,PLAIN,()=>{k.solid(at8(10.75),29.1,29.7);k.solid(at8(10.6),30.7,30.95);k.solid(at8(10.7),36.3,36.6);k.solid(at8(11.2),37,37.35);k.solid(at8(11.5),37.35,37.6,{top:[COPPER,PLAIN]})})})
    for(let i=0;i<8;i++){
      const [a,b,c]=[body[i*2+1],body[i*2],body[(i*2+2)%16]],f=face(a,b),g=face(c,a),L=f.long
      loose(DRUM,PLAIN,()=>{for(const u of [.45,L-.45])block(f,u-.4,u+.4,29.7,36.4,.22);block(f,1.2,L-1.2,31.3,31.5,.1);block(f,1.2,L-1.2,35.6,35.8,.1);for(const u of [1.2,L-1.2])block(f,u-.08,u+.08,31.3,35.8,.1);block(g,.1,g.long-.1,29.7,36.4,.2);for(let j=0;j<12;j++)block(f,(j+.3)*L/12,(j+.7)*L/12,30,30.6,.45)})
      loose('#86b8a4',PLAIN,()=>{const p=t=>spot(f,L/2+(t-.5)*3,.22,35.1-Math.sin(t*Math.PI)*1.05);for(let j=0;j<8;j++)k.beam(p(j/8),p((j+1)/8),.24,.3);for(const s of [-1,1]){k.beam(spot(f,L/2+s*1.5,.22,35.3),spot(f,L/2+s*1.6,.22,33.5),.26,.24);k.beam(spot(f,L/2+s*1.5,.24,35.2),spot(f,L/2+s*1.15,.24,35.6),.2,.2)}})
    }
    k.using({ink:COPPER,kind:PLAIN},()=>cone([[10.7,37.55],[10.1,38],[9.6,38.05],[9.5,38.7],[9,39.4],[8,40.7],[7,41.75],[6,42.6],[5,43.35],[4,43.95],[3,44.5],[2.1,44.95],[2,45.3]]))
    loose('#6a9c88',PLAIN,()=>{const q=[[9.5,38.7],[8.95,39.45],[7.95,40.75],[6.5,42.25],[4.5,43.7],[2.2,44.95]];for(let i=0;i<32;i++){const a=(i*11.25+turn)/57.2958,p=([r,y])=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];for(let j=0;j<5;j++)k.beam(p(q[j]),p(q[j+1]),.12,.1)}
      cone([[2.25,45.1],[2.25,45.5],[1.6,46],[1.15,46.7],[1,47.4],[1,49.2],[1.35,49.5],[1.35,49.9]],20)})
    loose(GOLD,PLAIN,()=>{for(let i=0;i<6;i++){const p=j=>{const a=(i+j)*1.0472;return [x+Math.sin(a)*1.1,48.3-Math.sin(j*Math.PI)*.5,z-Math.cos(a)*1.1]};for(let j=0;j<4;j++)k.beam(p(j/4),p(j/4+.25),.13)}k.cone(x,z,.5,.42,49.9,50.2,12);k.cone(x,z,.62,.72,52.95,53.2,12)})
    for(let i=0;i<3;i++){const a=i*2.0944;figure(x+Math.sin(a)*.62,49.95,z-Math.cos(a)*.62,2.85,{ink:GOLD,turn:i*120,arm:true,n:8})}
    royal([x,53.15,z],.78)
  })}

  // The low wings with their domed pavilions.
  k.using(story(['Low wing and round pavilion','Niedriger Flügel mit Kuppelpavillon'],['One of the low wings bears the name of Friedrich, the other that of Heinrich. On each pavilion a gilded eagle rises over a small open lantern.','Die beiden niedrigen Flügel heißen Friedrich- und Heinrichflügel. Auf jedem Pavillon steigt ein vergoldeter Adler über einer kleinen offenen Laterne auf.']),()=>{for(const g of [1,-1]){
    const outline=g>0?LOWER:mirror(LOWER),open=[],R=outline.map(q=>P(...q))
    const go=(a,b)=>g>0?[front(a,b),u=>u]:(f=>[f,u=>f.long-u])(front([b[0],-b[1]],[a[0],-a[1]]))
    const bays=(a,b,places,pil,{guards=true,groups=[]}={})=>{
      const [f,w]=go(a,b);for(const u of places){open.push(...door(f,w(u),1.65,4.75,{bars:[4,8,WHITE]}));mask(f,w(u),5.05,.55)}
      for(const [i,u] of pil.entries()){pilaster(f,w(u),.5,LOW,{w:.62,out:.13,flutes:3});if(guards){loose(GREY,PLAIN,()=>{block(f,w(u)-.55,w(u)+.55,0,1.05,1.35,.1);block(f,w(u)-.62,w(u)+.62,1.05,1.2,1.42,.1)});people(spot(f,w(u),.8,1.2),2.05,f.turn+90,{ink:i%3?MARBLE:DARK,arm:i%4===1})}}
      loose(STONE,PLAIN,()=>{block(f,0,f.long,0,.5,.12)})
      return [f,w]
    }
    const row=(n,from,step)=>Array.from({length:n},(_,i)=>from+i*step),tops=(f,list)=>parade(f,list,{y:EAVE,h:1,pier:.95,tall:1.45})
    {const [f,w]=bays([-29.8,105],[-5,105],row(7,2.75,3.24),[.4,...row(8,1.13,3.24).slice(1,-1),23.8]);pilaster(f,w(1.1),.5,LOW,{w:.62,out:.13,flutes:3});pilaster(f,w(24.45),.5,LOW,{w:.62,out:.13,flutes:3});tops(f,[.5,...row(8,1.13,3.24).slice(1,-1),23.8].map(w))}
    {const [f,w]=bays([-2.7,106.1],[7.4,106.1],row(3,1.75,3.3),[.1,3.4,6.7,10]);tops(f,[.1,3.4,6.7,10].map(w))}
    {const [f,w]=bays([9,104.5],[9,94.4],row(3,1.75,3.3),[.1,3.4,6.7,10]);tops(f,[.1,3.4,6.7,10].map(w))}
    {const [f,w]=bays([7.9,92.8],[7.9,74.1],row(5,2.2,3.5),[.45,...row(4,3.95,3.5),17.95]);tops(f,[.45,...row(4,3.95,3.5),17.9].map(w))}
    {const [f,w]=bays([-4.3,74.1],[-4.3,94.9],row(5,2.6,3.6),row(6,.8,3.6),{guards:false});tops(f,row(6,.8,3.6).map(w))}
    {const [f,w]=bays([-4.3,94.9],[-29.8,94.9],row(7,2,3.5),row(8,.3,3.5).slice(1),{guards:false});tops(f,row(8,.5,3.5).map(w))}
    {const [f,w]=bays([-29.8,94.9],[-29.8,105],row(3,1.8,3.25),[.4,3.4,6.7,9.7],{guards:false});tops(f,[.5,3.4,6.7,9.6].map(w))}
    k.solid(R,-1.5,EAVE-.05,{openings:open,top:[g>0?COPPER:COPPER,PLAIN]})
    const L=outline.map((a,i)=>front(a,outline[(i+1)%outline.length])),t=i=>{const n=L.length,a=L[(i+n-1)%n],b=L[(i+n)%n],c=a.d[0]*b.d[1]-a.d[1]*b.d[0],e=a.d[0]*b.d[0]+a.d[1]*b.d[1];return Math.max(0,Math.tan(Math.atan2(-c,e)/2))}
    L.forEach((f,i)=>{if(i!==L.length-1){beam(f,t(i),t(i+1),LOW,.37,{blocks:false});loose(COPPER,PLAIN,()=>block(f,-.46*t(i),f.long+.46*t(i+1),EAVE-.03,EAVE+.03,.46));if(f.long<1.2)loose(GREY,PLAIN,()=>block(f,0,f.long,EAVE,EAVE+1.05,.15,-.15))}})
    const [x,z]=P(2.9,g*100),cone=(list,n=32)=>list.slice(1).forEach(([r,y],i)=>k.cone(x,z,list[i][0],r,list[i][1],y,n,{under:!i}))
    k.using({ink:COPPER,kind:PLAIN},()=>cone([[5.95,EAVE],[5.95,7.7],[5.75,7.75],[5.7,8.6],[5.4,9.6],[4.85,10.6],[4,11.5],[2.9,12.2],[1.95,12.6]]))
    loose('#6a9c88',PLAIN,()=>{const q=[[5.72,8.6],[5.42,9.6],[4.87,10.6],[4.02,11.5],[2.2,12.55]];for(let i=0;i<24;i++){const a=i*.2618,p=([r,y])=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];for(let j=0;j<4;j++)k.beam(p(q[j]),p(q[j+1]),.08,.08)}})
    loose(DRUM,PLAIN,()=>{cone([[2.05,12.5],[2.05,12.8],[1.7,12.95],[1.7,13.25]],20);for(let i=0;i<8;i++){const a=(i+.5)*.7854,c=[x+Math.sin(a)*1.25,z-Math.cos(a)*1.25];k.cone(...c,.17,.13,13.25,15.2,7);k.cone(...c,.13,.24,15.2,15.5,7)}})
    loose(PALE,PLAIN,()=>cone([[1.5,15.45],[1.5,15.75],[1.65,15.95],[1.95,16.05],[1.95,16.2]],20));k.using({ink:COPPER,kind:PLAIN},()=>cone([[1.5,16.15],[1.45,16.5],[1.2,17],[.75,17.4],[.2,17.6]],16))
    loose(GOLD,PLAIN,()=>{k.cone(x,z,.08,.08,17.6,18,6);k.cone(x,z,.12,.34,18,18.25,10);k.cone(x,z,.34,.1,18.25,18.6,10);k.cone(x,z,.1,.2,18.6,18.9,7);k.cone(x,z,.2,.06,18.9,19.4,7);for(const s of [-1,1]){k.beam([x,19,z],[x+s*.75,19.55,z+.1],.35,.1);k.beam([x+s*.7,19.5,z+.1],[x+s*1.25,19.35,z+.25],.28,.08)}k.beam([x,19.3,z],[x+.1,19.6,z-.25],.14)})
  }})
}

/** The stone platform around the palace, the balustrades of the garden terrace with their lamps, and the railing of the court. */
function terrace(k,ground){
  const m=mason(k,{stone:GREY,trim:GREY}),{block,loose,balustrade,figure}=m,{spot,people}=parts(k,m),front=(a,b)=>face(P(...a),P(...b)),stone=(ring,y0,y1)=>k.using({ink:'#a59d8c',kind:ASHLAR},()=>k.solid(ring.map(q=>P(...q)),y0,y1))
  /** A platform with steps on all its sides. */
  const steps=(e0,s0,e1,s1,y=-.02,n=6)=>{for(let i=0;i<n;i++)stone([[e0-i*.4,s1+i*.4],[e1+i*.4,s1+i*.4],[e1+i*.4,s0-i*.4],[e0-i*.4,s0-i*.4]],y-(i+1)*.2-(i===n-1?1.5:.1),y-i*.2)}
  steps(10,-20.8,21,20.8);steps(-21,-19.5,-10,19.5)
  for(const g of [1,-1]){
    const M=list=>g>0?list:mirror(list),box=(e0,s0,e1,s1)=>stone(M([[e0,s1],[e1,s1],[e1,s0],[e0,s0]]),-3,-.03),st=(e0,s0,e1,s1)=>g>0?steps(e0,s0,e1,s1):steps(e0,-s1,e1,-s0)
    box(8,20,17.6,79);box(4,78,16,96);st(-6.5,95,12.6,109.4);box(-33,104,-5,108.6);box(-37,73,-4,78);box(-14.5,19,-10,56);box(-38,54.6,-10,59);st(-50.2,50.4,-45,81.3);box(-48,50,-35,81.7)
    // Cellar openings in the wall of the platform.
    loose('#25231f',PLAIN,()=>{const f=g>0?front([-33,108.6],[-5,108.6]):front([-5,-108.6],[-33,-108.6]);for(let i=0;i<7;i++){const u=g>0?2.4+i*3.4:f.long-2.4-i*3.4;block(f,u-.9,u+.9,-1,-.35,.03)}})
    const wall=(a,b,i)=>{const f=g>0?front(a,b):front([b[0],-b[1]],[a[0],-a[1]]),n=Math.max(1,Math.round(f.long/5.4)),y=-1.05;k.using({ink:'#a59d8c',kind:ASHLAR},()=>k.solid([f.at(0,.3),f.at(f.long,.3),f.at(f.long,-.3),f.at(0,-.3)],-4,y));balustrade(f,0,f.long,y,{h:1.05,every:5.4,step:.42,pier:.8});for(let j=0;j<=n;j++){const u=Math.max(.4,Math.min(f.long-.4,j*f.long/n)),q=spot(f,u,0,y+1.09);(j+i)%3?people(q,1.25,f.turn+90,{group:(j+i)%3>1}):m.vase(...q,1.15,{ink:DARK})}return f}
    const A=wall([30.9,92],[30.8,33],0),B=wall([38,38],[36.9,9],1);wall([31.2,114],[31.2,99],2);wall([20,115],[30,115],1);for(const [f,u] of [[A,g>0?f0(A):.5],[B,g>0?.5:f0(B)],[A,g>0?.5:f0(A)]])lamp(spot(f,u,.9,-2.4),f.turn+90)
    stairs(g)
  }
  function f0(f){return f.long-.5}
  function stairs(g){if(g>0)for(let i=0;i<6;i++)stone([[34,9-.3],[37.2+i*.42,9-.3],[37.2+i*.42,-8.7],[34,-8.7]],-4,-1.2-i*.19)}
  /** Three lamps on an iron tree, carried by a stone figure. */
  function lamp([x,y,z],turn){
    loose(GREY,PLAIN,()=>{k.box(frame(x,z,turn),1.7,1.7,y-1,y+.4);k.box(frame(x,z,turn),1.4,1.4,y+.4,y+1.9);k.box(frame(x,z,turn),1.6,1.6,y+1.9,y+2.1)});figure(x,y+2.1,z,2.5,{ink:MARBLE,turn,arm:true})
    loose('#2f322f',IRON,()=>{k.cone(x,z,.2,.12,y+2.1,y+5.4,8);for(let i=0;i<4;i++){const a=i*1.5708+turn/57.2958,p=(r,h)=>[x+Math.sin(a)*r,y+h,z-Math.cos(a)*r];k.beam(p(0,4.7),p(.7,4.9),.1);k.beam(p(.7,4.9),p(.95,5.5),.09);k.beam(p(.1,5.3),p(.6,5.5),.06);const [c,h,d]=p(.95,5.5);k.cone(c,d,.12,.36,h,h+.6,6);k.cone(c,d,.4,.08,h+.95,h+1.3,6)}k.cone(x,z,.12,.38,y+5.9,y+6.5,6);k.cone(x,z,.42,.08,y+6.9,y+7.3,6);k.cone(x,z,.1,.1,y+5.3,y+6,6)})
    loose('#d8d3c2',GLASS,()=>{for(let i=0;i<4;i++){const a=i*1.5708+turn/57.2958;k.cone(x+Math.sin(a)*.95,z-Math.cos(a)*.95,.34,.4,y+6.1,y+6.46,6)}k.cone(x,z,.36,.42,y+6.5,y+6.9,6)})
  }
  // The railing of the court, a curve between the pavilions, with stone posts and a gate in the middle.
  const half=[[-68,3.2],[-67.8,11],[-67,19.5],[-65.3,28],[-62.4,36],[-58,42.6],[-52.6,47.4],[-47,50.6]]
  for(const line of [half,half.map(([e,s])=>[e,-s])])for(let i=0;i<line.length;i++){
    const [x,z]=P(...line[i]),y=ground(x,z);loose(STONE,PLAIN,()=>{k.box(frame(x,z,-3.5),.9,.9,y-1,y+2.7);k.box(frame(x,z,-3.5),1.15,1.15,y+2.7,y+2.95)});if(i)lantern(x,y+2.95,z);else{figure(x,y+2.95,z,2.2,{ink:DARK,turn:266});}
    if(i){const [a,b]=P(...line[i-1]),h=ground(a,b),l=Math.hypot(x-a,z-b),n=Math.round(l/.3),q=(t,v)=>[a+(x-a)*t,h+(y-h)*t+v,b+(z-b)*t];loose('#33342f',IRON,()=>{for(const v of [.35,2.1])k.beam(q(0,v),q(1,v),.07,.06);for(let j=1;j<n;j++)k.beam(q(j/n,.1),q(j/n,2.45),.04)})}
  }
  function lantern(x,y,z){loose('#2f322f',IRON,()=>{k.cone(x,z,.12,.05,y,y+.45,6);k.cone(x,z,.1,.24,y+.45,y+1,6);k.cone(x,z,.28,.05,y+1,y+1.35,6)})}
}

/** The Communs, two buildings for kitchens and household opposite the palace, and the colonnade between them. */
function communs(k){
  const m=mason(k,{stone:PALE,trim:PALE,roof:LEAD,metal:DARK}),{block,loose,rows,balustrade,figure}=m,{spot,people,battle,mask,eye,door,beam}=parts(k,m)
  const BROWN='#a4937c',ASH='#b9a88e',base=-2.6,FLAT=5,CAPS=15.1,MID=.85
  /** A round column with a leafy capital. */
  const column=(x,z,r,y0,y1,ink=BROWN)=>loose(ink,PLAIN,()=>{const c=y1-r*2.3;k.box(frame(x,z,-3.46),r*2.9,r*2.9,y0,y0+r*.5);k.cone(x,z,r*1.35,r*1.1,y0+r*.5,y0+r*1.1,10,{under:false});k.cone(x,z,r,r*.86,y0+r*1.1,c,10,{under:false});k.cone(x,z,r*.9,r*1.25,c,c+r*1.1,8,{under:false});k.cone(x,z,r*1.05,r*1.5,c+r*.95,c+r*1.95,8);k.box(frame(x,z,-3.46),r*2.9,r*2.9,y1-r*.35,y1)})
  const parade=(f,places,y,h=1.15,tall=2.4,groups=[])=>places.forEach((u,i)=>{loose(GREY,PLAIN,()=>block(f,u-.45,u+.45,y,y+h+.05,.38,-.38));people(spot(f,u,0,y+h+.05),tall,f.turn+90,{arm:i%3===1,group:groups.includes(i),ink:i%4===1?GREY:DARK});if(i)balustrade(f,Math.min(places[i-1],u)+.42,Math.max(places[i-1],u)-.42,y,{h,every:9,step:.55,ink:GREY,pier:.2})})
  k.using({kind:ASHLAR,ink:ASH,...story(['Communs','Communs'],['The kitchens and the rooms of the household stood here, so that no smell and noise reached the guests. Carl von Gontard built them from 1766 to 1769, after a design by Jean-Laurent Legeay. Today the University of Potsdam uses them.','Hier lagen Küchen und Wohnungen des Hofstaats, damit weder Geruch noch Lärm zu den Gästen drang. Carl von Gontard baute sie 1766 bis 1769 nach einem Entwurf von Jean-Laurent Legeay. Heute nutzt sie die Universität Potsdam.'])},()=>{for(const g of [1,-1]){
    const m0=66.3,Q=(e,v)=>P(e,MID+g*(m0+v)),front=(a,b)=>g>0?face(Q(...a),Q(...b)):face(Q(b[0],b[1]),Q(a[0],a[1])),solid=(list,y0,y1,more)=>k.solid(list.map(q=>Q(...q)),y0,y1,more),box=(e0,v0,e1,v1)=>[[e0,v1],[e1,v1],[e1,v0],[e0,v0]]
    const low=[],high=[],roof=g>0?[LEAD,PLAIN]:['#b3624c',PLAIN],mirror2=(f,u)=>[u,f.long-u]
    // The base of dressed stone, with plain windows, and the porch in front.
    const E=front([-161.1,17],[-161.1,-17]),N=front([-161.1,-17],[-178.4,-17]),T=front([-178.4,17],[-161.1,17]),F=front([-156.5,6.5],[-156.5,-6.5]),panes={n:1,w:1.5,h:3.1,kind:'rect',over:false,back:'glass',deep:.35,bars:[4,5,WHITE],frame:[PALE,.22]}
    low.push(...rows(E,[[-.6,[1.9,5.6,28.4,32.1],panes]]),...rows(F,[[-.9,[2.3,10.7],panes]]),...rows(N,[[-.6,[2.5,6.6,10.7,14.8],panes]]),...rows(T,[[-.6,[2.5,6.6,10.7,14.8],panes]]))
    low.push(...rows(F,[[base+.3,[6.5],{...panes,h:4,w:1.7}]]))
    solid(box(-178.4,-17,-161.1,17),base-1,FLAT,{openings:low});solid(box(-161.2,-6.5,-156.5,6.5),base-1,FLAT,{openings:low})
    loose(PALE,PLAIN,()=>{for(const f of [E,N,T,F]){block(f,-.25,f.long+.25,FLAT-.45,FLAT+.05,.25);block(f,0,f.long,base,base+.7,.15)}})
    // The storey behind the columns.
    const W=front([-163.9,15.9],[-163.9,-15.9]),Wn=front([-163.9,-15.9],[-178.2,-15.9]),Wt=front([-178.2,15.9],[-163.9,15.9])
    const C=W.long/2;for(const u of [3.55,7.35,11.15])for(const s of [-1,1]){high.push(...door(W,C+s*(u+1.2),1.6,4.6,{y:FLAT+.5,foot:FLAT+.2,bars:[4,6,WHITE]}));eye(W,C+s*(u+1.2),12.6,.72,.95)}
    high.push(...door(W,C,2.1,7.6,{y:FLAT+.1,foot:FLAT,bars:[4,9,WHITE]}));for(const f of [Wn,Wt])for(const u of [2.6,6.5,10.4]){high.push(...door(f,f===Wn?u:f.long-u,1.6,4.6,{y:FLAT+.5,foot:FLAT+.2,bars:[4,6,WHITE]}));eye(f,f===Wn?u:f.long-u,12.6,.72,.95)}
    k.using({ink:RED,kind:BRICK},()=>solid(box(-178.2,-15.9,-163.9,15.9),FLAT-.1,CAPS+.05,{openings:high}))
    for(const v of [-16.1,-12.4,-8.6,8.6,12.4,16.1])column(...Q(-162,v),.52,FLAT+.05,CAPS);for(const v of [-5.6,-1.95,1.95,5.6])column(...Q(-157.6,v),.56,FLAT+.05,CAPS);for(const v of [-5.6,5.6])column(...Q(-160,v),.52,FLAT+.05,CAPS)
    for(const e of [-166,-170,-174,-177.7])for(const v of [-16.1,16.1])column(...Q(e,v),.52,FLAT+.05,CAPS)
    for(const s of [-1,1])for(const [a,b] of [[8.6,12.4],[12.4,16.1]]){const f=front([-162,s>0?b:-a],[-162,s>0?a:-b]);balustrade(f,.4,f.long-.4,FLAT+.05,{h:.95,every:9,step:.5,ink:GREY,pier:.2})}
    // Beam, balustrade with figures and the flat roof.
    const top=[[-178.4,16.7],[-161.4,16.7],[-161.4,6.2],[-157,6.2],[-157,-6.2],[-161.4,-6.2],[-161.4,-16.7],[-178.4,-16.7]],L=top.map((a,i)=>[a,top[(i+1)%8]]).map(([a,b])=>front(a,b)),corner=[1,1,0,1,1,0,1,1]
    L.forEach((f,i)=>{if(i<7){const a=corner[i],b=corner[(i+1)%8];beam(f,g>0?a:b,g>0?b:a,CAPS,.8,{ink:PALE})}});solid(top,CAPS+.02,17.45,{top:roof});loose(PALE,PLAIN,()=>solid(top.map(([e,v])=>[e+(e<-170?-.4:.2),v*1.01]),CAPS-.02,CAPS+.03))
    for(const [i,list] of [[1,[.6,4,7.6,10]],[5,[.5,2.9,6.5,9.9]],[0,[.7,5.6,11,16.3]],[6,[.7,6,11.4,16.3]]]){const f=L[i];parade(f,list.map(u=>g>0?u:f.long-u),17.5,1.15,2.5,i===1?[0]:i===5?[3]:[])}
    // Gable of the porch, its arms and figures.
    {const f=L[3],M=f.long/2,w=(u,h,o)=>spot(f,M+u,o,h),y=17.5,peak=20.9,H=7;k.using({ink:PALE,kind:PLAIN},()=>{k.polygon([w(-H,y,.05),w(H,y,.05),w(0,peak,.05)])});loose(PALE,PLAIN,()=>{for(const s of [-1,1]){k.beam(w(s*(H+.3),y+.1,.35),w(0,peak+.3,.35),1.1,.35);k.beam(w(s*2.2,18.1,.2),w(s*3.4,18.1,.2),.6,.3)}});mask(f,M,18.7,1.2)
      k.using({ink:roof[0],kind:PLAIN},()=>{for(const s of [-1,1]){const q=[w(s*(H+.5),y+.3,.6),w(0,peak+.5,.6),w(0,peak+.5,-9),w(s*(H+.5),y+.3,-9)];s<0?k.quad(q[0],q[1],q[2],q[3]):k.quad(q[3],q[2],q[1],q[0])}});for(const u of [-6.6,0,6.6])people(w(u,u?17.9:peak+.4,0),2.5,f.turn+90,{group:u!==0})}
    // The clock tower with its dome and a gilded figure.
    const cut=(r,c)=>[[r,c],[r,-c],[c,-r],[-c,-r],[-r,-c],[-r,c],[-c,r],[c,r]].map(([a,b])=>[-170-a*g*1,g*b*1]).map(([a,b])=>[a,b]),ringed=(r,c)=>cut(r,c).map(q=>Q(...q)),tower=ringed(5.4,3.4);k.using({ink:RED,kind:BRICK},()=>k.solid(tower,17.3,26.4))
    loose(PALE,PLAIN,()=>{k.solid(ringed(5.7,3.6),17.4,19.2);k.solid(ringed(5.65,3.55),26,27.2);k.solid(ringed(6,3.8),27.2,27.6);k.solid(ringed(6.3,4),27.6,27.95,{top:[LEAD,PLAIN]})})
    for(const b of [90,180,270,0]){const [x,z]=Q(-170,0),f=(a=>face([x+a.n[0]*5.4-a.d[0]*3.4,z+a.n[1]*5.4-a.d[1]*3.4],[x+a.n[0]*5.4+a.d[0]*3.4,z+a.n[1]*5.4+a.d[1]*3.4]))(((r)=>({n:[Math.sin(r),-Math.cos(r)],d:[-Math.cos(r),-Math.sin(r)]}))((b-3.46)/57.2958)),M=3.4;m.dress(f,[[20.6,[M],{n:1,w:1.7,h:3.6,kind:'rect',over:false,ink:PALE,frame:[PALE,.35]}]]);loose(PALE,PLAIN,()=>{for(const s of [-1,1])for(const a of [2.2,3.05])block(f,M+s*a-.27,M+s*a+.27,19.2,26,.18);const w=(u,h,o)=>spot(f,M+u,o,h);k.polygon([w(-3.6,27.9,.5),w(3.6,27.9,.5),w(0,29.5,.5)]);for(const s of [-1,1])k.beam(w(s*3.9,27.95,.45),w(0,29.7,.45),.7,.25)});loose(GOLD,PLAIN,()=>{const [a,y,c]=spot(f,M,.6,28.55);k.cone(a,c,.1,.45,y-.45,y,10);k.cone(a,c,.45,.1,y,y+.45,10)});k.using({ink:LEAD,kind:PLAIN},()=>{for(const s of [-1,1]){const w=(u,h,o)=>spot(f,M+u,o,h),q=[w(s*4,28,.8),w(0,29.8,.8),w(0,29.8,-3),w(s*4,28,-3)];s<0?k.quad(...q):k.quad(...q.reverse())}});people(spot(f,.2,.1,27.95),1.7,f.turn+90)}
    {const [x,z]=Q(-170,0),cone=(list,ink,n=32)=>k.using({ink,kind:PLAIN},()=>list.slice(1).forEach(([r,y],i)=>k.cone(x,z,list[i][0],r,list[i][1],y,n,{under:false}))),dome=g>0?'#4a4c50':COPPER;cone([[5.6,27.95],[5.4,29.2],[4.9,29.4],[4.8,30.3],[4.4,31.6],[3.5,32.9],[2.2,33.8],[.75,34.3],[.75,34.6]],dome);loose(dome,PLAIN,()=>{const q=[[4.85,30.3],[4.45,31.6],[3.55,32.9],[2.25,33.8],[.8,34.35]];for(let i=0;i<12;i++){const a=i*.5236,p=([r,y])=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];for(let j=0;j<4;j++)k.beam(p(q[j]),p(q[j+1]),.16,.12)}});cone([[.55,34.6],[.5,35.5],[.85,35.7],[.85,35.85]],DARK,12);figure(x,35.85,z,2.7,{ink:GOLD,turn:86,arm:true})}
    // The long wing behind; its windows are estimated.
    const wing=box(-224.8,-12.4,-178.3,12.4),back=[],sides=[front([-178.3,-12.4],[-224.8,-12.4]),front([-224.8,12.4],[-178.3,12.4])],end=front([-224.8,-12.4],[-224.8,12.4]);for(const [f,n] of [[sides[0],11],[sides[1],11],[end,6]]){const u=Array.from({length:n},(_,i)=>(i+.5)*f.long/n);back.push(...rows(f,[[-.6,u,panes],[6.3,u,{...panes,h:3.4}],[11.8,u,{...panes,h:2.2}]]));loose(PALE,PLAIN,()=>{block(f,0,f.long,FLAT-.2,FLAT+.2,.15);block(f,-.4,f.long+.4,15.2,15.8,.4)})}
    k.using({ink:'#c0977f',kind:PLAIN},()=>solid(wing,base-1,15.7,{openings:back}));{const [x,z]=Q(-201.5,0);k.using({ink:roof[0],kind:g>0?SLATE:TILES},()=>k.roof(frame(x,z,86.54),46.5,24.8,15.8,4.6,{hip:9,over:.4}))}
    // Two curved stairs around a small yard.
    const p=(t,r)=>[-153+(8.2+r)*Math.cos(t),(13+r)*Math.sin(t)],n=30,A=.3,B=2.5;for(const s of [-1,1]){
      const q=(t,r)=>{const [e,v]=p(t,r);return Q(e,v*s)},rise=i=>base+.5+(FLAT-base-.5)*i/n
      k.using({ink:'#9f937f'},()=>{for(let i=0;i<n;i++){const a=A+(B-A)*i/n,b=A+(B-A)*(i+1)/n;k.solid([q(a,-1.9),q(a,1.9),q(b,1.9),q(b,-1.9)],base-1,rise(i+1),{under:false})}})
      loose(DARK,PLAIN,()=>{for(const r of [-1.8,1.8])for(let i=0;i<n;i+=2){const a=A+(B-A)*i/n,b=A+(B-A)*(i+2)/n,[c,d]=[q(a,r),q(b,r)],y=rise(i),w=rise(i+2);k.beam([c[0],y+1.12,c[1]],[d[0],w+1.12,d[1]],.4,.2);k.beam([c[0],y+.3,c[1]],[d[0],w+.3,d[1]],.36,.24);for(const t of [.15,.4,.65,.9])k.box(frame(c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t),.2,.2,y+(w-y)*t+.3,y+(w-y)*t+1.05)}
        for(const r of [-1.8,1.8]){const [x,z]=q(A-.03,r);k.box(frame(x,z,-3.46),1,1,base-.5,base+1.9);figure(x,base+1.9,z,2.2,{ink:GREY,turn:86,arm:r>0,n:6})}})
    }
    for(let i=0;i<4;i++){const e=-142.6-i*.42;solid([[-147,6],[e,6],[e,-6],[-147,-6]],base-1,base-.0+i*.17)}
  }})
  k.using({kind:ASHLAR,ink:ASH,...story(['Colonnade','Kolonnade'],['It hid the marshy ground behind and gave the court a stage set. The gate in the middle celebrates the end of the war like a triumphal arch. After heavy damage in 1945 and decades of decay it has been restored in long stages.','Sie verdeckte das sumpfige Gelände dahinter und gab dem Hof eine Kulisse. Das Tor in der Mitte feiert das Ende des Krieges wie ein Triumphbogen. Nach schweren Schäden 1945 und langem Verfall wurde sie in vielen Abschnitten wiederhergestellt.'])},()=>{
    const y0=-2,CAPC=7.9,ROOF=11
    for(const g of [1,-1]){
      const Q=(e,v)=>P(e,MID+g*v),at=(t,r)=>Q(-175.5-r*Math.sin(t),6.2+r*Math.cos(t)),n=14,A=0,B=Math.PI/2,line=r=>Array.from({length:n+1},(_,i)=>at(A+(B-A)*i/n,r)).concat([Q(-175.5-r,5)]),inner=line(26.8),outer=line(39.1),strip=(y,h,a,b,top)=>k.solid([...line(a),...line(b).reverse()],y,y+h,top?{top}:{})
      k.using({ink:'#a59d8c'},()=>{for(let i=0;i<3;i++)strip(y0-1.6,1-(i-1)*.0+i*.2,26.3+i*.4-.6,39.6-i*.4+.6)})
      loose(PALE,PLAIN,()=>{strip(CAPC,1.1,27.2,38.7);strip(CAPC+1.1,1.2,27.3,38.6);strip(ROOF-.8,.3,26.9,39);strip(ROOF-.5,.5,26.2,39.7,[GREY,PLAIN])})
      for(const r of [27.9,30.6,35.3,38])for(let i=0;i<n;i++)if(r===27.9||r===38||i%2)column(...at((i+.6)*B/n,r),.42,y0-.2,CAPC)
      const w=[...inner.keys()].slice(1).map(i=>g>0?face(inner[i],inner[i-1]):face(inner[i-1],inner[i]));w.forEach((f,i)=>{balustrade(f,0,f.long,ROOF,{h:1.1,every:9,step:.5,ink:GREY,pier:.5,out:-.3});if(i<n)people(spot(f,.25,-.3,ROOF+1.12),1.9,f.turn+90,{arm:i%3===0,ink:i%3===1?GREY:DARK})})
      for(const i of outer.keys())if(i){const f=g>0?face(outer[i-1],outer[i]):face(outer[i],outer[i-1]);balustrade(f,0,f.long,ROOF,{h:1.1,every:9,step:.6,ink:GREY,pier:.4,out:-.3})}
      // The gate tower with its obelisk.
      const [x,z]=Q(-170.2,37.85),box=(r,y,h,top)=>k.solid([[r,r],[r,-r],[-r,-r],[-r,r]].map(([a,b])=>[x+a*C-b*S,z+a*-S*-1+b*C]),y,y+h,top?{top}:{})
      for(const a of [-1,1])for(const b of [-1,1]){const c=Q(-170.2+a*3.9,37.85+b*3.9);k.box(frame(...c,-3.46),2.2,2.2,y0-1.5,9.2);for(const [p,q] of [[1.75,.4],[.4,1.75]])column(...Q(-170.2+a*(3.9+p-.2),37.85+b*(3.9+q-.2)),.46,y0+.2,9.2);people([...(c=>[c[0],14.1,c[1]])(Q(-170.2+a*4.6,37.85+b*4.6))],2.1,a>0?86:266,{ink:a*b>0?GREY:DARK})}
      for(const [a,b,turn] of [[4.6,0,-3.46],[-4.6,0,-3.46],[0,4.6,86.54],[0,-4.6,86.54]]){const f=frame(...Q(-170.2+a,37.85+b),turn),hole=[[-1.75,5.6],[-1.75,y0],[1.75,y0],[1.75,5.6],...Array.from({length:9},(_,i)=>{const t=(i+.5)*Math.PI/9.5;return [1.75*Math.cos(t),5.7+1.75*Math.sin(t)]})];k.plate(f,[[-3.4,y0-.5],[-1.75,y0-.5],...hole.slice(1,2),hole[0],...hole.slice(4).reverse(),hole[3],hole[2],[1.75,y0-.5],[3.4,y0-.5],[3.4,9.2],[-3.4,9.2]],[],.7)}
      loose(PALE,PLAIN,()=>{box(5.3,9.2,1);box(5.2,10.2,.9);box(5.8,11.1,.3);box(6.1,11.4,.35);box(4.9,11.7,1.9);box(5.1,13.6,.3,[GREY,PLAIN])});loose(DARK,PLAIN,()=>{for(let i=0;i<4;i++)box(3.5-i*.55,13.9+i*.7,.75);box(1.1,16.6,1.2)})
      battle([x,17.2,z],1.3,86);battle([x,17.2,z],1.3,176);k.using({ink:COPPER,kind:PLAIN},()=>{const r=1.15,s=.35,c=(d,y)=>[[d,d],[d,-d],[-d,-d],[-d,d]].map(([a,b])=>[x+a,y,z+b]),a=c(r*.75,17.6),b=c(s,26.6);for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(a[i],a[j],b[j],b[i])}for(let i=0;i<4;i++)k.polygon([b[i],b[(i+1)%4],[x,27.1,z]])})
      // The link to the building beside it.
      for(const e of [-172.6,-168])for(const v of [44.6,47.4])column(...Q(e,v),.34,base,4.2);loose(PALE,PLAIN,()=>k.solid([Q(-173.4,43),Q(-167.2,43),Q(-167.2,49.6),Q(-173.4,49.6)],4.2,5.4))
    }
    // The gate in the middle.
    const Q=(e,v)=>P(e,MID+v),box=(e0,v0,e1,v1,y,h,top)=>k.solid([[e0,v1],[e1,v1],[e1,v0],[e0,v0]].map(q=>Q(...q)),y,y+h,top?{top}:{}),R=3.7,SP=11.6
    for(const s of [-1,1]){box(-213.4,s>0?R:-7,-201.4,s>0?7:-R,y0-1.5,SP+3.5);for(const e of [-213.9,-200.9])for(const v of [4.6,6.4,8.3])column(...Q(e,s*v),.46,y0-.2,CAPC);loose(PALE,PLAIN,()=>{for(const e of [-213.4,-201.4])box(e-1.2,s>0?3.7:-9.2,e+1.2,s>0?9.2:-3.7,CAPC,2.6);for(const e of [-213.4,-201.4])box(e-1.5,s>0?3.5:-9.5,e+1.5,s>0?9.5:-3.5,CAPC+2.6,.5);for(const e of [-213,-201.8])box(e-1.2,s>0?5.9:-9,e+1.2,s>0?9:-5.9,ROOF,1.7)});for(const e of [-213,-201.8]){const [x,z]=Q(e,s*7.7);battle([x,ROOF+1.7,z],1.25,e>-205?86:266)}}
    const curve=Array.from({length:13},(_,i)=>{const t=Math.PI*(1-i/12);return [R*Math.cos(t),SP+R*Math.sin(t)]});for(const e of [-201.9,-212.9])k.plate(frame(...Q(e,0),-3.46),[[-6.6,ROOF],[-R,ROOF],...curve,[R,ROOF],[6.6,ROOF],[6.6,17.4],[-6.6,17.4]],[],1)
    for(let i=0;i<12;i++){const [a,b]=[curve[i],curve[i+1]],q=(c,e)=>{const [x,z]=Q(e,-c[0]);return [x,c[1],z]};k.quad(q(a,-201.5),q(a,-213.3),q(b,-213.3),q(b,-201.5));k.quad(q(b,-201.5),q(b,-213.3),q(a,-213.3),q(a,-201.5))}
    loose(PALE,PLAIN,()=>{const f=face(Q(-201.4,6.6),Q(-201.4,-6.6)),h=face(Q(-213.4,-6.6),Q(-213.4,6.6));for(const w of [f,h]){m.arch(w,6.6,ROOF,SP,R,.7,.25,14);mask(w,6.6,15.9,1.1);for(const u of [1.4,11.8])block(w,u-.5,u+.5,12.6,16.6,.2)}box(-213.8,-6.9,-201,6.9,17.4,.5);box(-214.2,-7.3,-200.6,7.3,17.9,.5,[GREY,PLAIN])})
    const [x,z]=Q(-207.4,0);k.using({ink:LEAD,kind:PLAIN},()=>[[5.6,18.4],[5.5,19],[5,20],[4,21],[2.6,21.7],[1,22.1]].forEach(([r,y],i,l)=>i&&k.cone(x,z,l[i-1][0],r,l[i-1][1],y,28,{under:false})));for(const [e,t] of [[-201.8,86],[-213,266]]){const [a,b]=Q(e,0);battle([a,18.4,b],1.9,t)}for(const e of [-201.6,-213.2])for(const v of [-6,6]){const [a,b]=Q(e,v);people([a,18.4,b],1.9,e>-205?86:266,{group:true})}
  })
}

export const castle=surveyed({
  id:'neuespalais',name:['New Palace','Neues Palais'],place:['Germany','Deutschland'],spot:[13.0157,52.4012],zero:33.8,survey:210,park:90,office:'bb',
  look:{wall:['#c4b79c',ASHLAR],trim:STONE,chimneys:false,roof:[LEAD,SLATE],without:[[-235,-86],[-55,-86],[-55,-116],[30,-116],[30,116],[-55,116],[-55,84.3],[-235,84.3]].map(q=>P(...q))},
  more,level:[[GARDEN,-1.22],[COURT,-1.22]],
  clear:(x,z)=>{const e=(x-13.5)*C-(z+12.5)*S,s=(x-13.5)*S+(z+12.5)*C;return e>-72&&e<44&&Math.abs(s)<118||e>-226&&e<-138&&Math.abs(s-.8)<(e>-181?88:46)},
  about:['Plan, heights and ground come from the official 3D survey of today. Palace, Communs and colonnade are drawn by hand after photographs and the aerial picture, to about half a metre. Figures and ornament are simplified, and the walls of the low wings towards their yards and the long rear wings of the Communs are estimated. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Schloss, Communs und Kolonnade sind von Hand nach Fotografien und dem Luftbild gezeichnet, auf etwa einen halben Meter genau. Figuren und Schmuck sind vereinfacht, die Hofseiten der niedrigen Flügel und die langen hinteren Flügel der Communs sind geschätzt. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The palace of 1763 to 1769 with its court and the two buildings for the household opposite.','Das Schloss von 1763 bis 1769 mit dem Ehrenhof und den beiden Wirtschaftsgebäuden gegenüber.']]],
  home:[[10,8,-5],122,17,170],
  sights:[[['Garden front','Gartenfront'],[30,10,-14],93,6,95],[['Middle of the palace','Mittelbau'],[30,12,-13.5],93,4,42],[['Colonnade and Communs','Kolonnade und Communs'],[-168,5,0],93,14,135],[['Court of honour','Ehrenhof'],[-10,9,-10],272,14,95],[['Round pavilion','Kuppelpavillon'],[21,8,87],150,8,40],[['Dome','Kuppel'],[13.5,42,-12.5],110,8,45],[['From above','Von oben'],[-60,0,-5],140,42,330]],
  story:[['Frederick II began the palace in 1763, right after the Seven Years\' War, to show that Prussia was not exhausted. Johann Gottfried Büring, Heinrich Ludwig Manger and Carl von Gontard had it finished by 1769. The king called it a "fanfaronnade", a boast, and used it for guests.','Friedrich II. begann das Schloss 1763, gleich nach dem Siebenjährigen Krieg, um zu zeigen, dass Preußen nicht erschöpft war. Johann Gottfried Büring, Heinrich Ludwig Manger und Carl von Gontard vollendeten es bis 1769. Der König nannte es eine „Fanfaronnade“, eine Prahlerei, und nutzte es für Gäste.'],
    ['Emperor Wilhelm II lived here for much of the year until 1918. His furniture followed him to the Netherlands in dozens of railway wagons.','Kaiser Wilhelm II. wohnte hier bis 1918 einen großen Teil des Jahres. Seine Möbel folgten ihm in Dutzenden Eisenbahnwagen in die Niederlande.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/neues-palais/']]
})
