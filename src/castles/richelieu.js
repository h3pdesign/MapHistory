import {pave,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {chance} from './ruin.js'
import {area,ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. u runs along the great axis of the park to the
// east, v to the south. 0 is 53 m above the sea, the level of the water in moats and canal; the lawns lie at about 0.7.
const D=turned(-15,52.8,84.5),{P,F,box,ring,bear}=D
const STONE='#ddd2b8',TRIM='#e8dfc9',OLD='#bdb3a0',SLATES='#66707c',DARK='#4b4e54',LEAD='#7d8a99',RED='#7c2630',HEDGE='#3d5831',YEW='#334a2c',SAND='#cfc0a0',ROUGH='#c3b9a4'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-164,98],[-132,98],[-132,130],[-164,130]],[[290,-78],[314,-78],[314,-44],[290,-44]],[[306,78],[360,78],[360,130],[306,130]],[[-340,60],[-316,60],[-316,106],[-340,106]]]
/** Places measured from another point, 85 m further east. */
const E=list=>list.map(([x,z])=>[x+85,z])
const MOAT=E([[-169,-9],[-181,-250],[-174,-250],[-168,-60],[-160,-13],[-115,-17],[-95,-19],[-38,-21],[72,-27.5],[73,-23],[-37,-16.5],[-26,99],[-28,101.5],[-159.5,113.5],[-162,85],[-166,56],[-167,40]])
const CANAL=E([[58,-250],[62,-150],[68,-75],[71,-25],[76,50],[82,100],[90,150],[93,225],[95,250],[116,250],[111,175],[105,125],[101,90],[97,50],[92,-25],[87,-75],[81,-150],[74,-250]])
const ISLAND=E([[-152.5,9.4],[-151.5,16],[-148.5,31.4],[-143,31.6],[-140.6,50.5],[-147,51.4],[-146,61.6],[-139,61],[-137.4,82.4],[-143,83],[-143.4,101.4],[-123,98.6],[-107,95.6],[-53,92.6],[-43,92.6],[-45.4,84],[-51,50],[-52.4,-2],[-62,-.6],[-137,8.6]])
const POOL=[[-24,-11.5],[24,-11.5],[24,-9],[29,-8.4],[33,-5.4],[35,0],[33,5.4],[29,8.4],[24,9],[24,11.5],[-24,11.5],[-24,9],[-29,8.4],[-33,5.4],[-35,0],[-33,-5.4],[-29,-8.4],[-24,-9]].map(([u,v])=>[u-189.5,v]),BASIN=ring(POOL)
const story=(name,text)=>({item:{name,text}}),same=r=>area(r)>0===area(box(0,0,1,1))>0?r:[...r].reverse()
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
const DU=-138.4,DV=48.2,G=.72

/** Gravel of the great axis; the aerial picture shows part of it in the shade. */
function ways(data){for(const q of [[[-154,-1],[-95,-1],[-95,1],[-154,1]],[[-95,-8],[-85,-16],[-76,-14],[-66,-3],[-66,3],[-76,14],[-85,16],[-95,8]],[[-45,-5],[-22,-4],[-22,4],[-45,5]],[[-22,-1.2],[50,-1.2],[50,1.2],[-22,1.2]],[[DU-10,DV-11],[DU+10,DV-11],[DU+10,DV+11],[DU-10,DV+11]]])pave(data,ring(q))}

function more(k,ground,props,data){ways(data);k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#6b7078'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,ground,props};Object.assign(kit,tools(kit))
  dome(kit);k.using({loose:true},()=>{island(kit);bridge(kit);pool(kit);gate(kit);orangery(kit);cellars(kit);park(kit)})
})}

function tools({k,m,o}){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  const slope=(ink,...q)=>k.using({ink,kind:SLATE},()=>o.up(...q.map(c=>p(...c))))
  const flat=(f,a,b,y0,y1,out=-.24)=>k.quad(o.spot(f,a,out,y0),o.spot(f,b,out,y0),o.spot(f,b,out,y1),o.spot(f,a,out,y1))
  /** A window with a cross of stone and red casements. cross: height of its bar as a part of h, 0 for none. */
  const win=(f,c,y,w,h,{kind='rect',cross=.6,n=2,back='pane',mould=true}={})=>{const u=c,top=kind==='rect'?0:w*.2
    loose(TRIM,PLAIN,()=>{if(mould){for(const s of [-1,1])block(f,u+s*(w/2+.12)-.12,u+s*(w/2+.12)+.12,y-.05,y+h-top,.05);block(f,u-w/2-.24,u+w/2+.24,y-.2,y,.1);if(!top)block(f,u-w/2-.24,u+w/2+.24,y+h,y+h+.2,.05)}if(n>1)block(f,u-.09,u+.09,y,y+h-.03,-.02,-.24);if(cross)block(f,u-w/2,u+w/2,y+h*cross-.08,y+h*cross+.08,-.02,-.24)})
    if(back==='pane')loose(RED,PLAIN,()=>{const l=w/n;for(let i=0;i<n;i++){const a=u-w/2+i*l,b=a+l;flat(f,a+.02,a+.1,y,y+h-top);flat(f,b-.1,b-.02,y,y+h-top);flat(f,a,b,y,y+.09);if(cross)flat(f,a,b,y+h*cross+.08,y+h*cross+.17);if(!top)flat(f,a,b,y+h-.1,y+h);flat(f,(a+b)/2-.02,(a+b)/2+.02,y,y+h-top);const q=Math.round(h/.38);for(let j=1;j<q;j++)flat(f,a,b,y+h*j/q-.015,y+h*j/q+.015)}});return [f.at(u),y,kind,w,h,.34,back]}
  /** A pier built of courses with open joints. */
  const courses=(f,a,b,y0,y1,{step=.42,out=.18,ink=STONE,deep=.2}={})=>loose(ink,PLAIN,()=>{const n=Math.round((y1-y0)/step),e=(y1-y0)/n;for(let i=0;i<n;i++)block(f,a,b,y0+i*e+.03,y0+(i+1)*e-.03,out,-deep)})
  /** A scroll in side view, on a face. */
  const scroll=(f,u,y,r,out=.12)=>loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y,r*.72,r*.28,out,8,0,360);m.arch(f,u,y,y,r*.2,r*.25,out+.05,6,0,360)})
  const rail=(f,y,x={})=>m.balustrade(f,0,f.long,y,{h:.95,every:3.6,step:.4,out:-.1,ink:OLD,pier:.6,...x})
  return {p,slope,flat,win,courses,scroll,rail}
}

/** The domed pavilion of the stables. */
function dome({k,m,o,p,slope,flat,win,courses,scroll}){
  const {loose,block}=m,a=6.8,b=7.65,q=2.55,W=DU-a,E_=DU+a,N=DV-a,S=DV+a,C=8.5+G,Y=11.3+G,T=13+G
  k.using(story(['Domed pavilion','Kuppelpavillon'],['The central pavilion of the stables, called the Dome. It is the only part of the palace that still stands at full height. Inside it has three storeys and a stone vault.','Der Mittelpavillon der Stallungen, genannt „le Dôme“. Als einziger Teil des Palastes steht er noch in voller Höhe. Innen hat er drei Geschosse und ein Steingewölbe.']),()=>{
    const s=south(S,W,E_),n=north(N,W,E_),e=east(E_,N,S),w=west(W,N,S),L=a,us=[L-3.77,L,L+3.77],cut=[]
    // Two fronts with a gate and three windows that break the cornice.
    for(const f of [s,n]){for(const u of [us[0],us[2]])cut.push(win(f,u,1.5+G,1.65,2.8,{cross:.66}));cut.push([f.at(L),G,'round',2.5,3.95,.4,'dark']);for(const u of us)cut.push(win(f,u,5.8+G,1.65,2.05,{kind:'segment',cross:.6}))
      loose(RED,WOOD,()=>{block(f,L-1.25,L-.015,G,G+2.7,-.2,-.34);block(f,L+.015,L+1.25,G,G+2.7,-.2,-.34);const g=[];for(let i=0;i<=10;i++){const t=Math.PI*(1-i/10);g.push([Math.cos(t)*1.25,G+2.7+Math.sin(t)*1.25])}k.plate(f.frame(L,-.27),[...g].reverse(),[],.14)})
      loose(TRIM,PLAIN,()=>{m.arch(f,L,G,G+2.7,1.27,.22,.1,14);block(f,L-1.85,L+1.85,4.85+G,5.05+G,.2);block(f,L-1.7,L+1.7,4.65+G,4.85+G,.1);const [x,z]=f.at(L,.12);k.cone(x,z,.12,.42,3.95+G,4.45+G,9);block(f,L-.4,L+.4,4.35+G,4.55+G,.24)});for(const t of [-1,1]){scroll(f,L+t*.3,4.5+G,.2,.26);scroll(f,L+t*1.42,3+G,.2,.16);scroll(f,L+t*1.3,5.35+G,.28,.08)}
      for(const u of [us[0],us[2]])o.lines(f,[[4.88+G,.18,.16]],{from:u-1.25,to:u+1.25})
      for(const u of us){const g=f.part(u-1.02,u+1.02,.38),mid=u===L&&f===s;k.solid([g.at(0),g.at(2.04),g.at(2.04,-1.76),g.at(0,-1.76)],9.3+G,12.5+G,{openings:[win(g,1.02,9.8+G,1.3,2.35,{cross:.6,n:mid?1:2})]});if(mid)loose(RED,PLAIN,()=>{block(g,.92,1.12,9.8+G,12.15+G,-.1,-.24);block(g,.37,1.67,11.15+G,11.35+G,-.1,-.24)})
        loose(TRIM,PLAIN,()=>{block(g,-.18,2.22,12.4+G,12.58+G,.24,-1.5);k.plate(g.frame(1.02,-.6),[[-1.24,12.58+G],[1.24,12.58+G],[0,13.2+G]],[],1.7);for(const t of [-1,1])k.beam(o.spot(g,1.02+t*1.3,-.5,12.6+G),o.spot(g,1.02,-.5,13.26+G),1.95,.13)});for(const t of [-1,1]){scroll(f,u+t*1.24,11.7+G,.24,.3);loose(TRIM,PLAIN,()=>block(f,u+t*1.2-.13,u+t*1.2+.13,11.45+G,12.3+G,.14))}}}
    // Two fronts with a blind arch below a round niche with garlands.
    for(const f of [e,w]){const l=us[0]+.05,r=us[2]-.05;cut.push(f===e?[f.at(l),G,'rect',1.7,4.3,.34,'pane']:win(f,l,1.5+G,1.45,2.8,{cross:.66}),win(f,r,1.5+G,1.45,2.8,{cross:.66}));if(f===e)loose(RED,PLAIN,()=>{block(f,l-.85,l+.85,G,G+1.4,-.18,-.3);flat(f,l-.07,l+.07,G,G+2.9);for(const u of [l-.78,l+.78])flat(f,u-.07,u+.07,G,G+4.3);for(let i=0;i<5;i++)flat(f,l-.85,l+.85,G+1.8+i*.42,G+1.84+i*.42)});if(f===e)loose(TRIM,PLAIN,()=>{block(f,l-.85,l+.85,2.95+G,3.12+G,-.04,-.24);block(f,l-.09,l+.09,3.1+G,4.3+G,-.04,-.24);block(f,l-1.1,l+1.1,4.3+G,4.5+G,.06)})
      for(const u of [l,r]){cut.push(win(f,u,5.75+G,1.4,2.15,{kind:'segment',cross:.6}),win(f,u,9.6+G,1.35,.85,{cross:0}));o.lines(f,[[4.88+G,.18,.16]],{from:u-1.25,to:u+1.25})}
      cut.push([f.at(L),5.2+G,'round',1.6,2.75,.16,'stone'],[f.at(L),G,'round',2.7,4.1,.07,'stone'])
      loose(TRIM,PLAIN,()=>{m.arch(f,L,G,G+2.75,1.37,.16,.09,12);for(const t of [-1,1])k.beam(o.spot(f,L+t*1.7,.06,4.85+G),o.spot(f,L,.06,5.25+G),.3,.16);block(f,L-1.75,L+1.75,4.75+G,4.9+G,.2);block(f,L-1,L+1,5.45+G,5.6+G,.2);m.arch(f,L,G+7.15,G+7.15,.86,.2,.1,14);m.arch(f,L,G+7.35,G+7.35,1.7,.3,.22,16,32,148);
        // The round niche and its rich frame.
        m.arch(f,L,G+10.35,G+10.35,1.02,.2,.12,20,0,360);m.arch(f,L,G+10.55,G+10.55,1.72,.24,.3,16,18,162);block(f,L-.3,L+.3,8.85+G,9.35+G,.24);for(const t of [-1,1]){block(f,L+t*1.85-.2,L+t*1.85+.2,9.9+G,11.1+G,.26);block(f,L+t*1.9-.42,L+t*1.9+.42,11.1+G,11.35+G,.42);block(f,L+t*1.95-.07,L+t*1.95+.07,8.7+G,9.9+G,.08);for(let i=0;i<11;i++){const c=(-24+i*9.4)/57.3,[x,z]=f.at(L+t*Math.cos(c)*1.42,.14),y=G+10.45+Math.sin(c)*1.42,h=.17+.05*chance(i,t);k.cone(x,z,h*.5,h,y-h,y,6);k.cone(x,z,h,h*.4,y,y+h,6)}}const [x,z]=f.at(L,.25);k.cone(x,z,.2,.42,11.9+G,12.2+G,9);k.cone(x,z,.42,.1,12.2+G,12.5+G,9)});for(const t of [-1,1]){scroll(f,L+t*1.95,9.7+G,.24,.12);scroll(f,L+t*1.95,8.8+G,.2,.1);scroll(f,L+t*.24,12.35+G,.22,.34)}
      loose('#c9bfa6',PLAIN,()=>k.plate(f.frame(L,.03),Array.from({length:20},(_,i)=>{const c=i/20*6.2832;return [Math.cos(c)*1.02,G+10.35+Math.sin(c)*1.02]}),[],.04))
      // A small roof of slate over the curved top.
      loose(SLATES,SLATE,()=>{for(let i=0;i<8;i++){const g=t=>{const c=(18+t*18)/57.3;return [L+Math.cos(c)*2,G+10.58+Math.sin(c)*2]},[u,y]=g(i),[u2,y2]=g(i+1);o.up(o.spot(f,u,.3,y),o.spot(f,u2,.3,y2),o.spot(f,u2,-1.2,y2),o.spot(f,u,-1.2,y))}})}
    k.using({kind:PLASTER},()=>k.solid(box(W,N,E_,S),-1.5,Y,{openings:cut}))
    for(const f of [s,n,e,w]){const gap=f===s||f===n;o.lines(f,[[8.28+G,.12,.12],[8.4+G,.14,.24],[.4+G,.14,.12]].slice(0,2));o.lines(f,[[7.95+G,.08,.06]]);let at=-.2;for(const [c,h] of [...(gap?us.map(u=>[u,2.5]):[[L,4.4]]),[2*a+20.2,40]]){if(c-h/2>at)o.lines(f,[[10.9+G,.14,.14],[11.04+G,.26,.4]],{from:at,to:Math.min(c-h/2,f.long+.2)});at=c+h/2}loose('#8d6a5c',PLAIN,()=>{for(const u of gap?[L-1.9,L+1.9]:[2.35,f.long-2.35]){const [x,z]=f.at(u,.16);k.cone(x,z,.07,.07,.1+G,10.9+G,6)}});loose(ROUGH,PLAIN,()=>{for(const [i,j] of gap?[[0,L-1.5],[L+1.5,f.long]]:[[f===e?us[0]+1.1:0,L-1.6],[L+1.6,f.long]])block(f,i,j,-1,.55+G,.08)});o.lines(f,[[1.12+G,.12,.07]],{from:gap?0:us[0]+1.2,to:L-1.5});o.lines(f,[[1.12+G,.12,.07]],{from:L+1.6,to:f.long})}
    // The corners: blocks of cut courses, each with a scroll on top.
    for(const i of [-1,1])for(const j of [-1,1]){const x0=DU+(i<0?-b:b-q),z0=DV+(j<0?-b:b-q),c=[x0+q/2,z0+q/2],g=frame(...P(...c),D.turn-90);k.box(g,q-.1,q-.1,-1.2,C-.3);k.box(g,q+.14,q+.14,-1.2,.55+G);const h=20;for(let t=0;t<h;t++){const y=.6+G+t*(7.45/h);if(t===10)k.box(g,q+.12,q+.12,y-.02,y+.32);else k.box(g,q,q,y+.03,y+7.45/h-.03)}loose(TRIM,PLAIN,()=>{k.box(g,q+.16,q+.16,C-.42,C-.28);k.box(g,q+.44,q+.44,C-.28,C-.04)});loose(ROUGH,PLAIN,()=>{k.box(g,q+.1,q+.1,C-.04,C+.1);for(let t=0;t<5;t++)k.box(frame(...P(c[0]-i*t*.1,c[1]-j*t*.1),D.turn-90),q-.25-t*.3,q-.25-t*.3,C+.1+t*.14,C+.24+t*.14)})
      loose(TRIM,PLAIN,()=>{const u=c[0]-i*.35,v=c[1]-j*.35,g2=frame(...P(u,v),D.turn-90);k.box(g2,1.05,1.05,C+.7,C+1.55);const A=p(u+i*.75,v-.62,C+1.5),B=p(u+i*.75,v+.62,C+1.5);k.beam(A,B,.62,.62);k.beam(p(u-.62,v+j*.75,C+1.5),p(u+.62,v+j*.75,C+1.5),.62,.62);k.box(g2,1.35,1.35,C+1.5,C+1.72)})}
    // The attic behind the cornice and the roof like a cushion.
    const at=6.2;loose(SLATES,SLATE,()=>{const r=ring([[W-.35,N-.35],[E_+.35,N-.35],[E_+.35,S+.35],[W-.35,S+.35]]),i=ring([[DU-at,DV-at],[DU+at,DV-at],[DU+at,DV+at],[DU-at,DV+at]]);for(let j=0;j<4;j++){const l=(j+1)%4,h=(q_,y)=>[q_[0],y,q_[1]];o.up(h(r[j],Y+.02),h(r[l],Y+.02),h(i[l],Y+.35),h(i[j],Y+.35))}});k.using({kind:PLASTER},()=>k.solid(box(DU-at,DV-at,DU+at,DV+at),Y-.5,T));for(const f of [south(DV+at,DU-at,DU+at),north(DV-at,DU-at,DU+at),east(DU+at,DV-at,DV+at),west(DU-at,DV-at,DV+at)])o.lines(f,[[T-.22,.2,.2]])
    const prof=[[6.5,13],[6.25,13.25],[6.05,13.75],[5.85,14.5],[5.55,15.3],[5.1,16.1],[4.5,16.8],[3.7,17.45],[2.8,17.95],[1.6,18.3]];const at_=(r,y)=>[[DU-r,DV-r],[DU+r,DV-r],[DU+r,DV+r],[DU-r,DV+r]].map(c=>[...c,y+G]);k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<prof.length-1;i++){const x=at_(...prof[i]),y=at_(...prof[i+1]);for(let j=0;j<4;j++){const l=(j+1)%4;o.up(p(...x[j]),p(...x[l]),p(...y[l]),p(...y[j]))}}});loose(LEAD,PLAIN,()=>{for(let i=0;i<prof.length-1;i++){const x=at_(...prof[i]),y=at_(...prof[i+1]);for(let j=0;j<4;j++)k.beam(p(...x[j]),p(...y[j]),.24,.16)}});loose('#565e68',PLAIN,()=>{for(const [r,y] of [[5.8,14.8],[4.9,16.45]])for(const d of [-3,0,3])for(const [u,v] of [[d,r],[d,-r],[r,d],[-r,d]])k.box(frame(...P(DU+u*.98,DV+v*.98),D.turn),.16,.16,y+G-.1,y+G+.16)})
    // The lantern clad in lead.
    const c=P(DU,DV),g=frame(...c,D.turn-90),h=1.35;k.using({ink:LEAD,kind:PLAIN},()=>{k.box(g,3.5,3.5,18+G,18.42+G);k.box(g,3.1,3.1,18.42+G,18.7+G)});const lf=[south(DV+h,DU-h,DU+h),north(DV-h,DU-h,DU+h),east(DU+h,DV-h,DV+h),west(DU-h,DV-h,DV+h)];k.using({ink:LEAD,kind:PLAIN},()=>k.solid(box(DU-h,DV-h,DU+h,DV+h),18.6+G,21.4+G,{openings:lf.flatMap(f=>[.83,1.87].map(u=>[f.at(u),18.95+G,'rect',.52,1.75,.16,'pane']))}));for(const f of lf){loose(LEAD,PLAIN,()=>{for(const u of [.16,1.35,2.54])block(f,u-.14,u+.14,18.7+G,21+G,.08);block(f,0,2.7,20.95+G,21.1+G,.12)});loose(RED,PLAIN,()=>{for(const u of [.83,1.87]){for(const t of [-.23,.23])flat(f,u+t-.03,u+t+.03,18.95+G,20.7+G,-.08);flat(f,u-.015,u+.015,18.95+G,20.7+G,-.08);for(let i=0;i<5;i++)flat(f,u-.26,u+.26,18.97+G+i*.42,19.02+G+i*.42,-.08)}})}
    loose(LEAD,PLAIN,()=>{k.box(g,3.1,3.1,21.3+G,21.45+G);k.box(g,3.5,3.5,21.45+G,21.62+G)});const pr=[[1.8,21.62],[1.45,21.95],[1.15,22.5],[.95,23],[.72,23.35],[.3,23.55]];k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<pr.length-1;i++){const x=at_(...pr[i]),y=at_(...pr[i+1]);for(let j=0;j<4;j++){const l=(j+1)%4;o.up(p(...x[j]),p(...x[l]),p(...y[l]),p(...y[j]))}}});loose('#55606b',PLAIN,()=>{for(const [r,t,y,z] of [[.3,.16,23.5,23.7],[.14,.36,23.7,23.95],[.36,.14,23.95,24.2],[.24,.1,24.2,24.5],[.1,.03,24.5,25.3]])k.cone(...c,r,t,y+G,z+G,9)})
  })
}

/** The place where the palace stood, with walls along the water. */
function island({k,m,o,p,ground,rail}){
  const {loose,block}=m,edge=(list,top,{w=.7,ink=OLD}={})=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]);if(f.long<.5)continue;k.using({ink,kind:ASHLAR},()=>k.solid([f.at(0,.05),f.at(f.long,.05),f.at(f.long,-w),f.at(0,-w)],-2.2,top));loose(OLD,PLAIN,()=>block(f,-.05,f.long+.05,top,top+.16,.14,-w-.05))}}
  k.using(story(['Island of the palace','Insel des Palastes'],['The palace stood here, surrounded by water. It was pulled down in pieces between 1805 and 1843. Lawns and flower beds cover its ground today.','Hier stand der Palast, umgeben von Wasser. Zwischen 1805 und 1843 riss man ihn Stück für Stück ab. Heute bedecken Rasen und Blumenbeete den Grund.']),()=>{
    const c=[...same(ISLAND),same(ISLAND)[0]],f=face(c[0],c[1]),mid=f.at(f.long/2,1);edge(within(ISLAND,...mid)?[...c].reverse():c,.75)
    // Beds in front of the island, low hedges beside them.
    for(const [a,b] of [[[-133,18],[-130.6,46]],[[-132,81],[-129.6,97]],[[-147,17],[-145,28]],[[-139.6,84],[-138,95]]]){const [A,B]=E([a,b]),f_=face(A,B),y=ground(...A);loose('#a56a4a',LEAVES,()=>{for(let u=.5;u<f_.long;u+=.8){const [x,z]=f_.at(u,.3*chance(u,2));k.cone(x,z,.45,.15,y-.1,y+.5+.15*chance(u,3),6)}});loose(HEDGE,LEAVES,()=>{for(const s of [-1.3,1.1])k.solid([f_.at(0,s+.3),f_.at(f_.long,s+.3),f_.at(f_.long,s),f_.at(0,s)],y-.5,y+.35)})}
    for(const [x,z] of E([[-108.6,44.4],[-87,41.8],[-106.6,61.8]])){const y=ground(x,z);loose('#5e4c3b',PLAIN,()=>k.cone(x,z,2.4,2.2,y-.2,y+.18,20));loose('#c06a4c',LEAVES,()=>{for(let i=0;i<16;i++){const a=i*2.4,d=.45*Math.sqrt(i);k.cone(x+Math.sin(a)*d,z+Math.cos(a)*d,.32,.1,y+.1,y+.55,5)}})}
    const [x,z]=E([[-133.4,55.8]])[0],y=ground(x,z);loose(HEDGE,LEAVES,()=>k.solid(round(x,z,3,24),y-.3,y+.42,{holes:[round(x,z,2.5,24)]}));loose('#5e4c3b',PLAIN,()=>k.lid(round(x,z,2.55,24),()=>y+.16))
    // Pyramids of yew by the path.
    loose(YEW,LEAVES,()=>{for(const [a,b] of E([[-102.6,47.2],[-94,46.4],[-102,56.4],[-93,55.6]])){const h=ground(a,b);k.cone(a,b,1,.08,h-.1,h+3,8)}})
  })
  k.using(story(['Moat','Wassergraben'],['Straight arms of water with walls of stone surround the island and join it to the great canal.','Gerade Wasserarme mit Steinmauern umgeben die Insel und verbinden sie mit dem großen Kanal.']),()=>{
    k.using({ink:'#5b6156',kind:WATER},()=>{k.lid(same(MOAT),()=>.02);k.lid(same(CANAL),()=>0)})
    edge(E([[-169,-9],[-167,40],[-166.2,54]]),.65);edge(E([[-165.6,62]]).concat(E([[-162,85],[-159.5,113.5]])),.65);edge(E([[-26,99],[-31,46],[-37,-16.5]]),.7);edge(E([[-37,-16.5],[72,-23]]),.7,{w:.45});edge(E([[72,-27.5],[-28,-22]]),.7,{w:.45});edge(E([[-34,-21.4],[-95,-19],[-115,-17],[-150,-14]]),.6,{w:.5});for(const l of [[[95,250],[93,225],[90,150],[82,100],[76,50],[72.8,-22.4]],[[71,-28],[68,-75],[62,-150],[58,-250]]])edge(E([...l].reverse()),.8,{w:.5});edge(E([[116,250],[111,175],[105,125],[101,90],[97,50],[92,-25],[87,-75],[81,-150],[74,-250]]),.8,{w:.5})
    loose('#66804a',LEAVES,()=>{for(let i=0;i<150;i++){const t=(chance(i,9)+1)/2,x=74+t*18+85,z=-110+i*1.35,[a,b]=[x+chance(i,4)*3,z];if(within(CANAL,a,b))k.cone(a,b,.7+.3*chance(i,5),.5,-.02,.05,7)}for(let i=0;i<110;i++){const [a,b]=E([[-160+128*Math.abs(chance(i,1)),-12+118*Math.abs(chance(1,i))]])[0];if(within(MOAT,a,b)&&!within(ISLAND,a,b))k.cone(a,b,.6+.3*chance(i,5),.4,0,.07,7)}})
    // A footbridge of brick with wooden rails.
    {const f=face(...E([[-32,-14.6],[-32,-23.4]]));k.using({ink:'#a07a66',kind:BRICK},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-3.4),f.at(0,-3.4)],.35,1));loose('#4f4334',WOOD,()=>{for(const q of [0,-3.4]){for(let i=0;i<=4;i++)block(f,i*f.long/4-.09,i*f.long/4+.09,.9,2.1,q+.09,q-.09);k.beam(o.spot(f,0,q,2.1),o.spot(f,f.long,q,2.1),.16,.12);for(let i=0;i<4;i++)k.beam(o.spot(f,i*f.long/4,q,i%2?2:1.05),o.spot(f,(i+1)*f.long/4,q,i%2?1.05:2),.1,.1)}})}
  })
}

/** The bridge on the axis with its balustrades. */
function bridge({k,m,o,rail,courses}){
  const {loose,block}=m,A=-66.6,B=-47.6,C=-40.4,w=3,W=5.6,y=.9
  k.using(story(['Bridge','Brücke'],['The bridge leads along the axis of the park to the island. Its balustrades widen before the island and end in strong piers.','Die Brücke führt auf der Achse des Parks zur Insel. Ihre Balustraden weiten sich vor der Insel und enden in kräftigen Pfeilern.']),()=>{
    const s=south(w,A,B),n=north(-w,A,B),arches=[4.2,9.5,14.8];k.using({ink:OLD},()=>{k.solid(box(A,-w,B,w),-2,y,{openings:[s,n].flatMap(f=>arches.map(u=>[f.at(u),-1,'segment',3.6,1.5,1.4,'dark'])),top:[SAND,CLOTH]});k.solid(box(B-.1,-W,C,W),-2,y,{top:[SAND,CLOTH]})})
    for(const f of [s,n,south(W,B,C),north(-W,B,C),west(B,w,W),west(B,-W,-w)]){loose(OLD,PLAIN,()=>{block(f,0,f.long,y-.2,y+.02,.16);block(f,0,f.long,y,y+.2,.06,-.4)});rail(f,y+.18,{every:f.long>10?6.4:9,step:.36})}
    for(const [u,v,q] of [[C-.6,W-.2,1.5],[C-.6,.2-W,1.5],[A+.5,w-.2,1],[A+.5,.2-w,1]]){const g=frame(...P(u,v),D.turn-90);k.using({ink:STONE,kind:PLAIN},()=>{k.box(g,q+.2,q+.2,-1,y+.25);for(let i=0;i<4;i++)k.box(g,q,q,y+.28+i*.3,y+.55+i*.3)});loose(OLD,PLAIN,()=>k.box(g,q+.28,q+.28,y+1.46,y+1.66))}
  })
}

/** The long pool between gate and bridge. */
function pool({k,m,o}){
  const {loose}=m
  k.using(story(['Pool','Wasserbecken'],['A long pool with a small fountain lies on the axis between the gate and the bridge.','Ein langes Becken mit einem kleinen Springbrunnen liegt auf der Achse zwischen Tor und Brücke.']),()=>{
    const r=POOL.map(([u,v])=>P(u,v)),big=ring(POOL.map(([u,v])=>[u+189.5,v]).map(([u,v])=>[u*(1+.7/35)-189.5,v*(1+.7/11.5)]));k.using({ink:OLD,kind:PLAIN},()=>k.solid(same(big),-1.5,1.12,{holes:[same(r)]}));k.using({ink:'#5b6156',kind:WATER},()=>k.lid(same(r),()=>.72))
    loose(SAND,PLAIN,()=>k.lid(same(ring(POOL.map(([u,v])=>[(u+189.5)*1.07-189.5,v*1.2]))),()=>1.16,[same(big)]));const [x,z]=P(-189.5,0);loose('#6f6a5f',PLAIN,()=>{k.cone(x,z,1.1,1,.4,1,12);k.cone(x,z,.25,.16,1,1.9,8);k.cone(x,z,.2,.7,1.9,2.15,12);k.cone(x,z,.08,.04,2.1,2.7,6)})
  })
}

/** The entrance with its arch and two lodges. */
function gate({k,m,o,p,slope,courses,win,scroll}){
  const {loose,block}=m,U=-311.4,g0=1.95,Y=g0
  k.using(story(['Gate','Tor'],['The main entrance on the axis. Under the gable is a coat of arms below a cardinal’s hat.','Der Haupteingang auf der Achse. Unter dem Giebel sitzt ein Wappen unter einem Kardinalshut.']),()=>{
    const w=west(U-1.2,-3.5,3.5),e=east(U+1.2,-3.5,3.5),mk=(f)=>{for(const s of [-1,1]){const u=3.5+s*2.48;courses(f,u-1.02,u-.66,Y+.7,Y+7,{out:.07,deep:.1});courses(f,u+.66,u+1.02,Y+.7,Y+7,{out:.07,deep:.1});loose(TRIM,PLAIN,()=>{block(f,u-.5,u+.5,Y+1.8,Y+5.2,.1);m.arch(f,u,Y+1.8,Y+1.8,.3,.14,.14,8,180,360);block(f,u-.55,u+.55,Y+5.6,Y+6.9,.3);for(let i=0;i<4;i++)block(f,u-.48+i*.26,u-.3+i*.26,Y+5.7,Y+6.75,.4);block(f,u-.65,u+.65,Y+6.9,Y+7.1,.42)})}
      loose(TRIM,PLAIN,()=>{m.arch(f,3.5,Y,Y+4.95,1.62,.5,.09,16);block(f,-.15,1.5,Y+7.15,Y+7.4,.34);block(f,5.5,7.15,Y+7.15,Y+7.4,.34);const [x,z]=f.at(3.5,.1);k.plate(f.frame(3.5,.16),Array.from({length:16},(_,i)=>{const c=i/16*6.2832;return [Math.cos(c)*.62,Y+8+Math.sin(c)*.78]}),[],.24);for(const t of [-1,1]){m.arch(f,3.5+t*.85,Y+8,Y+8,.3,.18,.18,8,0,360);for(let i=0;i<5;i++){const [a,b]=f.at(3.5+t*(.75+.16*Math.sin(i)),.24);k.cone(a,b,.09,.09,Y+7.3+i*.18,Y+7.44+i*.18,5)}k.beam(o.spot(f,3.5+t*1.1,.12,Y+8.5),o.spot(f,3.5+t*2,.12,Y+8.25),.18,.16)}k.cone(x,z,.7,.3,Y+8.75,Y+9,10);block(f,3.1,3.9,Y+6.55,Y+7.15,.26)})}
    k.solid(box(U-1.2,-3.5,U+1.2,3.5),-.5,Y+7.3,{openings:[w,e].map(f=>[f.at(3.5),Y-.3,'round',3.2,6.85,1.2,'open'])});for(const f of [w,e])mk(f);k.using({ink:ROUGH},()=>{for(const v of [-2.55,2.55])k.solid(box(U-1.35,v-1.08,U+1.35,v+1.08),0,Y+.6)});k.plate(w.frame(3.5,-1.2),[[-3.6,Y+7.2],[3.6,Y+7.2],[0,Y+9.45]],[],2.4);for(const s of [-1,1]){slope(SLATES,[U-1.75,s*4,Y+7.55],[U+1.75,s*4,Y+7.55],[U+1.75,0,Y+9.85],[U-1.75,0,Y+9.85]);loose(TRIM,PLAIN,()=>k.beam(p(U,s*3.95,Y+7.4),p(U,0,Y+9.68),3.3,.24))}
    // The iron gate and the railings on low walls.
    const iron=(f,a,b,y0,h,step=.17)=>loose('#33302e',IRON,()=>{for(let u=a+step/2;u<b;u+=step)block(f,u-.017,u+.017,y0,y0+h,.02,-.02);for(const y of [y0+.12,y0+h-.35])block(f,a,b,y,y+.05,.03,-.03)}),mid=west(U,-1.6,1.6);iron(mid,0,3.2,Y+.95,2.8);loose('#6e4032',IRON,()=>block(mid,.04,3.16,Y+.05,Y+1,.03,-.03));loose('#33302e',IRON,()=>block(mid,1.56,1.64,Y,Y+4.1,.05,-.05))
    for(const s of [-1,1]){const a=s<0?-11:3.5,b=s<0?-3.5:11,f=west(U-.3,a,b);k.using({ink:ROUGH,kind:PLASTER},()=>k.solid([f.at(0),f.at(7.5),f.at(7.5,-.6),f.at(0,-.6)],0,Y+.95));loose(OLD,PLAIN,()=>block(f,0,7.5,Y+.95,Y+1.1,.1,-.7));iron(west(U,a,b),0,7.5,Y+1.1,2.2,.2)
      const v0=s<0?-15.8:11,v1=v0+4.8,u0=U-3.1,u1=U+2.1,fs=[west(u0,v0,v1),east(u1,v0,v1),south(v1,u0,u1),north(v0,u0,u1)],y=Y+4.2,mu=(u0+u1)/2,mv=(v0+v1)/2;k.using({ink:'#cfc5ae',kind:PLASTER},()=>k.solid(box(u0,v0,u1,v1),0,y,{openings:fs.slice(0,2).map(q=>[q.at(q.long/2),Y+1.3,'rect',.9,1.6,.12,'pane'])}))
      for(const q of fs){m.quoins(q,0,Y,y-.2,{w:.55});m.quoins(q,q.long,Y,y-.2,{w:.55});o.lines(q,[[y-.6,.12,.08],[y-.2,.22,.26]]);if(q!==fs[2]&&q!==fs[3])loose(RED,WOOD,()=>block(q,q.long/2-.44,q.long/2+.44,Y+1.32,Y+2.88,.02,-.06))}
      const c=[[u0-.4,v0-.4],[u1+.4,v0-.4],[u1+.4,v1+.4],[u0-.4,v1+.4]],i1=c.map(([a_,b_])=>[mu+(a_-mu)*.62,mv+(b_-mv)*.62,y+1.1]);for(let j=0;j<4;j++){const l=(j+1)%4;slope(DARK,[...c[j],y],[...c[l],y],i1[l],i1[j]);slope(DARK,i1[j],i1[l],[mu,mv,y+3.4])}const [x,z]=P(mu,mv);loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.12,y+3.2,y+3.6,8);k.cone(x,z,.12,.02,y+3.6,y+4.3,6)})
      for(const q of fs){const L=q.long/2;loose(TRIM,PLAIN,()=>{const f2=q.part(0,q.long,-.55);block(f2,L-.42,L+.42,y+.1,y+1.05,.3,-.6);m.arch(f2,L,y+.75,y+.75,.32,.2,.34,10,0,360);k.beam(o.spot(f2,L-.62,-.1,y+1.05),o.spot(f2,L,-.1,y+1.35),.9,.12);k.beam(o.spot(f2,L+.62,-.1,y+1.05),o.spot(f2,L,-.1,y+1.35),.9,.12)});loose(RED,PLAIN,()=>k.plate(q.frame(L,-.24),Array.from({length:12},(_,i)=>{const t=i/12*6.2832;return [Math.cos(t)*.3,y+.75+Math.sin(t)*.3]}),[],.04))}
      k.using({ink:'#b9a48e',kind:BRICK},()=>k.box(frame(...P(u1-.8,s<0?v0+.7:v1-.7),D.turn),.6,.8,y,y+3))
      // Long wall with piers towards the road.
      const g=s<0?west(U-.4,-46,-15.8):west(U-.4,15.8,46);k.using({ink:'#b7ab96',kind:RUBBLE},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-.6),g.at(0,-.6)],0,Y+3.2));loose(OLD,PLAIN,()=>{block(g,0,g.long,Y+3.2,Y+3.4,.1,-.7);for(let u=1.6;u<g.long;u+=3.2)for(let i=0;i<7;i++)block(g,u-(i%2?.42:.28),u+(i%2?.42:.28),Y+i*.45,Y+i*.45+.42,.07)})}
  })
  // Drive with its two low hedges.
  const lie=(q,h=.07)=>loose(SAND,PLAIN,()=>{const f=q;k.lid(same(ring(f)),()=>Y+h)});lie([[-352,-2.4],[-312,-2.4],[-312,2.4],[-352,2.4]]);lie([[-309.8,-13],[-297,-16],[-292,-9],[-291,0],[-292,9],[-297,16],[-309.8,13]]);lie([[-291.4,-1],[-233,-1],[-233,1],[-291.4,1]],-.62);loose('#77727c',LEAVES,()=>{for(const s of [-1,1])for(let i=0;i<10;i++){const f=F(-350+i*3.1,s*3.4,-346.9+i*3.1,s*3.4);k.solid([f.at(0,.35),f.at(f.long,.35),f.at(f.long,-.35),f.at(0,-.35)],Y-.4,Y+.55)}})
}

/** A front of cut courses with a wide gable, as both garden houses have it. u: its place, v0: its middle, g: the ground. */
function facade({k,m,o,p,flat,courses,win},u,v0,g,{door=RED}={}){
  const {loose,block}=m,H=10.7,f=west(u,v0-H,v0+H),L=H,Y=g+5.55,T=g+8.7,back=west(u+.55,v0-H,v0+H),arcs=(r,rise,n=12)=>Array.from({length:n+1},(_,i)=>{const t=-1+2*i/n;return [t*r,rise*Math.sqrt(1-t*t*.999)]})
  k.solid([back.at(0),back.at(2*H),back.at(2*H,-.6),back.at(0,-.6)],g-1.5,Y+.02,{openings:[[back.at(L),g,'segment',2,4.35,.5,'dark'],...[-6.35,6.35].map(d=>[back.at(L+d),g+1.35,'segment',2.05,3.3,.3,'pane'])]})
  k.plate(back.frame(L,-.3),[[-H,Y-.05],[H,Y-.05],[H,Y+.1],[0,T-.05],[-H,Y+.1]],[Array.from({length:18},(_,i)=>{const c=-i/18*6.2832;return [Math.cos(c)*.95,g+5.85+Math.sin(c)*.58]}).reverse()],.6);loose('#2b2c2e',PLAIN,()=>k.plate(back.frame(L,-.62),[[-1.1,g+5.2],[1.1,g+5.2],[1.1,g+6.5],[-1.1,g+6.5]],[],.03))
  loose('#3a3634',IRON,()=>{for(let i=0;i<9;i++){const c=i/9*3.1416,x=Math.cos(c),y=Math.sin(c);k.beam(o.spot(back,L-x*.9,-.35,g+5.85-y*.54),o.spot(back,L+x*.9,-.35,g+5.85+y*.54),.05,.05)}})
  // Piers of courses, and the gable above them with its wide arch.
  for(const [a,b] of [[-10.7,-8],[-4.75,-2.4],[2.4,4.75],[8,10.7]]){k.solid([f.at(L+a+.02,-.12),f.at(L+b-.02,-.12),f.at(L+b-.02,-.56),f.at(L+a+.02,-.56)],g-1.2,Y);courses(f,L+a,L+b,g+.95,g+5.1,{step:.42,out:.02,deep:.5});k.using({ink:ROUGH},()=>k.solid([f.at(L+a-.05,.1),f.at(L+b+.05,.1),f.at(L+b+.05,-.55),f.at(L+a-.05,-.55)],g-1.2,g+.95))}
  for(const s of [-1,1]){const c=L+s*6.375;loose(STONE,PLAIN,()=>{block(f,c-1.66,c+1.66,g+4.72,Y,-.02,-.56);for(const t of [-1,1])for(let i=0;i<2;i++){const x=c+t*(.55+i*.6);block(f,x-.26,x+.26,g+4.78,g+5.32,.04)}});loose(TRIM,PLAIN,()=>{block(f,c-.22,c+.22,g+4.55,g+5.45,.2);block(f,L+s*2.35-(s>0?0:8.5),L+s*2.35+(s>0?8.5:0),g+5.35,g+5.6,.26,-.5);block(back,c-1.3,c+1.3,g+1.12,g+1.34,.18);m.arch(back,c,g+4.02,g+4.02,1.05,.16,.06,8,20,160)})}
  k.plate(f.frame(L,-.28),[[-H,Y],...arcs(2.45,1.75).map(([a,b])=>[a,Y+b]),[H,Y],[H,Y+.12],[0,T],[-H,Y+.12]],[],.56);loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(o.spot(f,L+s*(H+.25),-.1,Y+.1),o.spot(f,L,-.1,T+.14),.95,.24)}
    for(let i=0;i<9;i++){const c=(18+i*18)/57.3,q=o.spot(f,L+Math.cos(c)*2.5,.02,Y+Math.sin(c)*1.78),r=o.spot(f,L+Math.cos(c)*3.5,.02,Y+Math.sin(c)*2.5);k.beam(q,r,.55,.14)}
    for(let i=0;i<4;i++)for(const s of [-1,1]){const y=Y+.25+i*.42,e=H*(1-(y+.36-Y)/(T-Y))-.35;if(e>3.7)block(f,L+(s<0?-e:3.6),L+(s<0?-3.6:e),y,y+.35,.04)}
    const [x,z]=f.at(L,.14);k.cone(x,z,.12,.3,Y+1.15,Y+1.9,8);k.cone(x,z,.3,.5,Y+1.9,Y+2.3,9);k.cone(x,z,.5,.42,Y+2.3,Y+2.75,9);for(let i=0;i<9;i++){const a=i*2.4;k.cone(x+Math.sin(a)*.36,z-Math.cos(a)*.36,.16,.1,Y+1.95+.08*i,Y+2.2+.08*i,5)}block(f,L-.42,L+.42,Y+2.7,Y+2.95,.45)
    m.arch(back,L,g,g+3.95,1.02,.18,.07,10,22,158);for(const s of [-1,1])block(back,L+s*1.12-.1,L+s*1.12+.1,g,g+3.95,.07);const [a,b]=back.at(L,.1);k.cone(a,b,.22,.4,g+4.45,g+4.85,8);k.cone(a,b,.4,.24,g+4.85,g+5.2,8)})
  loose(RED,PLAIN,()=>{for(const d of [-6.35,6.35]){const u_=L+d,y=g+1.35,b=back;for(const t of [-.95,0,.95])block(b,u_+t-.07,u_+t+.07,y,y+2.95,-.14,-.28);for(const h of [0,1.75])block(b,u_-1,u_+1,y+h,y+h+.12,-.14,-.28);for(const t of [-.63,-.32,.32,.63])flat(b,u_+t-.02,u_+t+.02,y,y+2.95,-.2);for(let i=1;i<8;i++)flat(b,u_-1,u_+1,y+i*.4,y+i*.4+.04,-.2)}});loose(door,WOOD,()=>k.box(back.frame(L+1.35,-.9),.12,1.4,g,g+3.9))
  // Yews and benches in front.
  loose('#48766a',WOOD,()=>{for(const s of [-1,1]){const q=west(u-1,v0+s*6.4-1.4,v0+s*6.4+1.4);for(let i=0;i<4;i++){block(q,0,2.8,g+.45,g+.5,.35-i*.13,.26-i*.13);block(q,0,2.8,g+.6+i*.11,g+.68+i*.11,-.18,-.22)}for(const e of [.2,2.6])block(q,e-.04,e+.04,g-.1,g+1,-.16,-.24)}})
  return {f,back,H,Y,T}
}

function orangery(kit){
  const {k,m,o,slope,p}=kit,{loose,block}=m,U=321.4,V=-81.8,g=3
  k.using(story(['Orangery','Orangerie'],['A garden house with a front of cut stone courses under a wide gable. It is one of the few buildings left of the cardinal’s estate.','Ein Gartenhaus mit einer Front aus Quaderlagen unter breitem Giebel. Es ist eines der wenigen erhaltenen Gebäude des Besitzes des Kardinals.']),()=>{
    const {H,Y,T}=facade(kit,U,V,g),B=U+12.2;k.using({ink:'#cbbfa8',kind:PLASTER},()=>k.solid(box(U+1.1,V-H,B,V+H),g-1.5,Y));const e=east(B,V-H,V+H);k.plate(e.frame(H,-.3),[[-H,Y-.1],[H,Y-.1],[H,Y+.1],[0,T],[-H,Y+.1]],[],.6);for(const s of [-1,1]){slope(DARK,[U-.35,V+s*(H+.55),Y-.02],[B+.3,V+s*(H+.55),Y-.02],[B+.3,V,T+.32],[U-.35,V,T+.32]);const f=s<0?north(V-H,U+.5,B):south(V+H,U+.5,B);o.lines(f,[[Y-.28,.24,.3]]);m.quoins(f,s<0?f.long:0,g,Y-.3,{w:.6});k.using({ink:ROUGH},()=>k.solid([f.at(0,.08),f.at(f.long,.08),f.at(f.long,-.1),f.at(0,-.1)],g-1.5,g+.9))}
    loose(YEW,LEAVES,()=>{for(const v of [-3,3]){const [x,z]=P(U-3.2,V+v);k.cone(x,z,1.45,.12,g-.2,g+2.8,4)}})
    // Wall behind the house, with its hedge.
    const f=south(V+22,U+19,U+48);k.using({ink:HEDGE,kind:LEAVES},()=>{k.solid([f.at(0),f.at(f.long),f.at(f.long,-1.6),f.at(0,-1.6)],g-1,g+3.2);const h=west(U+18,V+8,V+22);k.solid([h.at(0),h.at(h.long),h.at(h.long,-1.6),h.at(0,-1.6)],g-1,g+3.2)})
  })
}

function cellars(kit){
  const {k,m,o,slope,p,win}=kit,{loose,block}=m,U=323.4,V=78.6,g=3.35
  k.using(story(['Wine cellar','Weinkeller'],['The twin of the orangery. Behind its front, vaulted rooms run into the slope; they held the wine of the estate.','Das Gegenstück zur Orangerie. Hinter der Front führen gewölbte Räume in den Hang; sie dienten als Weinkeller des Guts.']),()=>{
    const {H,Y,T}=facade(kit,U,V,g),B=U+18.4;k.using({ink:'#cbbfa8',kind:PLASTER},()=>k.solid(box(U+1.1,V-H,B,V+H),g-1.5,Y));for(const s of [-1,1])slope(DARK,[U-.35,V+s*(H+.5),Y],[B+.3,V+s*(H+.5),Y],[B-6,V,T+.32],[U-.35,V,T+.32]);slope(DARK,[B+.3,V-H-.5,Y],[B+.3,V+H+.5,Y],[B-6,V,T+.32]);loose('#c9cccb',PLAIN,()=>{for(const s of [-1,1])k.beam(p(B+.3,V+s*(H+.5),Y+.05),p(B-6,V,T+.37),.25,.12)})
    // Small house against the north side.
    const w=west(U+.5,V-H-6.6,V-H),n=north(V-H-6.6,U+.5,B-.4),y=g+3.6;k.using({ink:'#c3b69c',kind:PLASTER},()=>k.solid(box(U+.5,V-H-6.6,B-.4,V-H+.1),g-1.5,y,{openings:[win(w,2.4,g+.95,1,2.05,{n:2,cross:0}),[w.at(4.7),g+.3,'rect',1.05,2.7,.2,'door'],win(n,5,g+1.2,1,1.6,{cross:0}),win(n,11,g+1.2,1,1.6,{cross:0})]}));loose(RED,WOOD,()=>block(w,4.2,5.2,g+.3,g+2.98,-.05,-.18));loose(TRIM,PLAIN,()=>{for(const c of [2.4,4.7])for(let i=0;i<5;i++)for(const s of [-1,1])block(w,c+s*(i%2?.8:.72)-(i%2?.28:.2),c+s*(i%2?.8:.72)+(i%2?.28:.2),g+.5+i*.52,g+.98+i*.52,.03);block(w,1.6,5.6,g+3,g+3.34,.04)});o.lines(w,[[y-.18,.18,.22]]);slope('#6b5a50',[U+.1,V-H-7,y],[U+.1,V-H,y],[U+4.6,V-H,y+2.1]);slope('#6b5a50',[U+.1,V-H-7,y],[B,V-H-7,y],[B,V-H,y+2.1],[U+4.6,V-H,y+2.1]);k.plate(east(B-.4,V-H-6.6,V-H).frame(3.3,-.2),[[-3.3,y-.2],[3.3,y-.2],[-3.3,y+2]],[],.4);loose('#c9cccb',PLAIN,()=>k.beam(p(U+.1,V-H-7,y+.04),p(U+4.6,V-H,y+2.14),.2,.1))
    // The wall at the slope with its barred openings.
    const f=west(U+3,V+H,V+H+3.4),q=north(V+H+3.4,U-11,U+3.1);k.using({ink:'#a89d88',kind:RUBBLE},()=>{k.solid([f.at(0),f.at(f.long),f.at(f.long,-1),f.at(0,-1)],g-1.5,g+3.6,{openings:[[f.at(1.6),g+.1,'segment',1.3,1.7,.4,'dark']]});k.plate(q.frame(q.long/2,-.4),[[-7.05,g-1.5],[7.05,g-1.5],[7.05,g+2.4],[-7.05,g+5.4]],[[[-4.6,g+1.9],[-2.2,g+1.9],[-2.2,g+2.9],[-4.6,g+2.9]],[[-4.6,g+.2],[-2.2,g+.2],[-2.2,g+1.4],[-4.6,g+1.4]]],.8);loose('#2f2a26',PLAIN,()=>k.box(q.frame(q.long/2-3.4,-.6),2.7,.1,g+.1,g+3))});loose('#4b2f30',IRON,()=>{for(let i=0;i<9;i++)for(const [a,b] of [[.2,1.4],[1.9,2.9]])block(q,q.long/2-4.5+i*.28,q.long/2-4.46+i*.28,g+a,g+b,-.1,-.14)})
    loose('#31492c',LEAVES,()=>{for(const [u,v,h] of [[8,17,9],[11,18,7.6],[14.4,17.4,9.4],[18,18.4,8.4],[22,19,9]]){const [x,z]=P(U+u,V+v);k.cone(x,z,.45,.8,g+3.4,g+5,8);k.cone(x,z,.8,.05,g+5,g+5+h,8)}})
  })
}

/** Yews, avenues beyond the edge of the survey, the drive to the garden houses. */
function park({k,m,props,ground}){
  const {loose}=m,put=(u,v,h,kind='round',ink='#4d6936')=>props.tree(...P(u,v),{kind,h,ink})
  loose(YEW,LEAVES,()=>{for(const a of [-286,-240.2,-150.4,-104.6])for(let i=0;i<5;i++)for(const s of [-1,1]){const d=a<-200&&a<-250||a===-150.4?i*11.4:null;if(d===null)continue;const [x,z]=P(a+d,s*3.7),y=ground(x,z);k.cone(x,z,1.15,.1,y-.2,y+2.9,8)}})
  // Chestnuts beside the axis, west of the survey.
  for(let i=0;i<6;i++)for(const s of [-1,1])for(let j=0;j<3;j++)put(-296+i*9.4+2*chance(i,j),s*(19+j*9)+1.5*chance(j,i),21+3*chance(i,j,2),'round',['#4f6f34','#5a7a3b','#486630'][(i+j)%3])
  for(let i=0;i<4;i++)for(const s of [-1,1])put(-301+4*chance(i,2),s*(24+i*8.6),24,'round','#4f6f34')
  // Wood behind the garden houses.
  for(let i=0;i<34;i++){const v=-150+i*9;if(Math.abs(v-79)<24)continue;const bow=Math.max(0,60*(1-((v+2)/72)**2));put(350+bow+8*chance(i,1),v,20+5*chance(i,3),'round',['#48652f','#55733a','#3f5a2c'][i%3])}
  for(let i=0;i<9;i++)put(U_(i),104+9*chance(i,4),19+4*chance(i,5),'round','#4b6832')
  // Ring of dark plum trees on the lawn between the two houses.
  for(let i=0;i<18;i++){const a=i*20/57.3;put(357+Math.sin(a)*21,-1+Math.cos(a)*21,4.6+chance(i,2),'round','#5b3f4a')}put(357,-1,3.6,'round','#5b3f4a')
  loose(SAND,PLAIN,()=>{const way=E([[172,-250],[186,-80],[193,0],[204,90],[210,130],[220,250]]);for(let i=0;i<way.length-1;i++){const f=face(way[i],way[i+1]),n=Math.ceil(f.long/14);for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n;k.lid(same([f.at(a,1.6),f.at(b,1.6),f.at(b,-1.6),f.at(a,-1.6)]),(x,z)=>ground(x,z)+.12)}}
    const f=F(307,78.6,322.6,78.6);k.lid(same([f.at(0,.9),f.at(f.long,.9),f.at(f.long,-.9),f.at(0,-.9)]),(x,z)=>ground(x,z)+.13)})
  // Poplars in two lines along the drive to the north.
  for(let i=0;i<20;i++){const z=-84-i*8.4,x=E([[186+(z+80)*.082,z]])[0][0];for(const s of [-3.6,3.6])props.tree(x+s,z,{kind:'round',h:9.5+chance(i,s),ink:'#4b6b33'})}
}
/** The laser grid ends 250 m from the middle. Beyond it the lawns by the gate and by the garden houses take these measured levels. */
const step=(t)=>Math.max(0,Math.min(1,t)),table=(list,u)=>{let i=1;while(i<list.length-1&&list[i][0]<u)i++;const [[a,b],[c,d]]=[list[i-1],list[i]];return b+(d-b)*step((u-a)/(c-a))}
function lawn(x,z,y){
  const [ox,oz]=P(0,0),[ax,az]=P(1,0),dx=x-ox,dz=z-oz,ex=ax-ox,ez=az-oz,u=dx*ex+dz*ez,v=-dx*ez+dz*ex
  const w=u<0?step((-165-u)/20)*step((420+u)/50)*step((130-Math.abs(v))/60):step((u-245)/15)*step((440-u)/60)*step((190-Math.abs(v+10))/60)
  return w?y*(1-w)+w*(u<0?table([[-300,1.95],[-225,1.05],[-165,.95]],u):table([[247,1.6],[287,2.5],[309,3],[337,3.6],[367,4.2],[430,8]],u)):y
}
const U_=i=>335+i*8
const at=(u,v,y)=>{const [x,z]=P(u,v);return [+x.toFixed(1),y,+z.toFixed(1)]}
const CLEAR=[...BARE,BASIN,MOAT,CANAL,ring([[-360,-15],[-60,-15],[-60,15],[-360,15]]),ring([[-315,-60],[-245,-60],[-245,60],[-315,60]]),ring([[285,-110],[420,-60],[420,60],[342,70],[342,106],[285,112]]),ring([[-152,55],[-120,40],[-84,52],[-84,114],[-168,114]]),ring([[-131,38],[-118,30],[-108,40],[-120,62]]),E([[165,-250],[180,-250],[222,130],[196,130]])]

export const castle=surveyed({
  id:'richelieu',name:['Château de Richelieu','Schloss Richelieu'],place:['Richelieu, France','Richelieu, Frankreich'],spot:[.326069,47.00755],zero:53,survey:250,office:'fr',park:160,reach:300,themes:[['5',['Baroque','Barock']]],
  clear:clearOf(CLEAR),
  // The beds of moat and canal, sharper than the grid of the ground; levels under gate, pool and garden houses.
  land:(x,z,y)=>within(ISLAND,x,z)?Math.max(y,.6):within(MOAT,x,z)||within(CANAL,x,z)?-1.8:within(BASIN,x,z)?-.3:lawn(x,z,y),
  woods:[170,.08],look:{loose:true,wall:['#d8ccb6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.5,every:6,story:3.2},parts:[]},
  more,
  about:['Ground, trees and neighbouring houses come from the laser survey of the French mapping agency, and so do the places and heights of the domed pavilion, the orangery and the wine cellar. Their fronts, the gate and the bridge are drawn after photographs. The palace itself is gone and is not shown. Estimated are the north and west fronts of the pavilion, the backs of the two garden houses, the depth of the water and the trees beyond the edge of the survey. The arch of the gate is missing in the laser data; its height follows a photograph. The two grottoes in the park and some trees around the pavilion are left out.','Gelände, Bäume und Nachbarhäuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe des Kuppelpavillons, der Orangerie und des Weinkellers. Ihre Fronten, das Tor und die Brücke sind nach Fotografien gezeichnet. Der Palast selbst ist verschwunden und wird nicht gezeigt. Geschätzt sind die Nord- und die Westfront des Pavillons, die Rückseiten der beiden Gartenhäuser, die Tiefe des Wassers und die Bäume jenseits der Vermessung. Der Torbogen fehlt in den Laserdaten; seine Höhe folgt einer Fotografie. Die beiden Grotten im Park und einige Bäume um den Pavillon fehlen hier.'],
  stages:[[2026,['Today','Heute'],['The domed pavilion, the garden houses and the waters of the park.','Der Kuppelpavillon, die Gartenhäuser und die Wasserläufe des Parks.']]],
  mini:{view:[at(DU,DV,11),150,14,62],foot:-1},home:[at(DU,DV,11),148,6,46],table:[-148,114,60,150],
  sights:[[['Dome from the south','Dôme von Süden'],at(DU,DV,11.5),176,2,36],[['East side with round niche','Ostseite mit runder Nische'],at(DU,DV,11),92,3,34],[['Bridge and island','Brücke und Insel'],at(-62,0,1.5),86,8,42],[['Pool and gate','Becken und Tor'],at(-235,0,2),86,9,110],[['Gate','Tor'],at(-311,0,5),265,3,34],[['Orangery','Orangerie'],at(321,-81.8,6),262,4,38],[['Wine cellar','Weinkeller'],at(323,78,6),262,5,42],[['Park from above','Park von oben'],at(-30,10,0),185,42,520]],
  story:[['Around 1630 Cardinal Richelieu, chief minister of France, had a new palace and a new town built on the land of his family. Jacques Lemercier designed both. The palace was all but complete when the cardinal died in 1642. It had large forecourts, wings around a court and pavilions with square domes.','Um 1630 ließ Kardinal Richelieu, der leitende Minister Frankreichs, auf dem Land seiner Familie einen neuen Palast und eine neue Stadt bauen. Jacques Lemercier entwarf beide. Der Palast war fast vollendet, als der Kardinal 1642 starb. Er hatte große Vorhöfe, Flügel um einen Hof und Pavillons mit eckigen Kuppeln.'],
    ['The estate was seized in the Revolution. In 1805 it was sold to a buyer named Boutron, who had the palace pulled down; the work went on until 1843. The banker Heine bought the grounds in 1877 and restored the park and the pavilion. The remains have been a protected monument since 1930.','In der Revolution wurde der Besitz eingezogen. 1805 kaufte ihn ein Mann namens Boutron, der den Palast abreißen ließ; das dauerte bis 1843. Der Bankier Heine erwarb das Gelände 1877 und stellte Park und Pavillon wieder her. Seit 1930 stehen die Reste unter Denkmalschutz.']],
  sources:[['Inventaire général: Château de Richelieu (IA00127137)','https://pop.culture.gouv.fr/notice/merimee/IA00127137'],['Encyclopædia Universalis: Richelieu, Indre-et-Loire','https://www.universalis.fr/encyclopedie/richelieu-indre-et-loire/'],['Touraine Val de Loire: Parc de Richelieu','https://www.tourainevaldeloire.com/en/offers/parc-de-richelieu-richelieu-en-5153145/']]
})
