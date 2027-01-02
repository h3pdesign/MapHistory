// Two rooms of a row house in a back lane of Edo around 1840. Rooms, furniture and people come from src/everyday/models/edo.js; the fronts with their sliding
// doors, the roof, the lane and the other rows are added here.
import {aboutHome,blaze,block,boards,clay,furnish,kit,luck,pole} from './homes.js'
import {roman} from './romans.js'

const {sin,cos,PI,abs}=Math
export const about=aboutHome('edo',[-7,7.6,-1.9,4.5],5,{exposure:1.45,walk:{figure:{tall:1.62,step:.46,body:.17}}})
const X=2.75,Z=1.82,H=2.35,F=.42,sun=[.5,.66,.56]
const mud=clay('#b9a57c'),post=[.72,.6,.47],grey=[.5,.46,.42]

/** A sliding door: lattice above with paper behind it, boards below. */
function door(k,x0,x1,z,paper=[1.15,1.05,.86]){
  k.use('pine',post,()=>{for(const x of [x0,x1-.04])k.box(x,x+.04,.02,1.84,z-.015,z+.015);for(const y of [.02,.62,1.8])k.box(x0,x1,y,y+.04,z-.015,z+.015);for(let i=1;i<9;i++){const x=x0+(x1-x0)*i/9;k.box(x-.006,x+.006,.66,1.8,z-.01,z+.01)}for(let i=1;i<5;i++)k.box(x0,x1,.66+i*.23,.667+i*.23,z-.01,z+.01)})
  k.use('pine',[.66,.55,.43],()=>k.box(x0+.04,x1-.04,.06,.62,z-.006,z+.006));k.use('glow',paper,()=>k.box(x0+.03,x1-.03,.65,1.81,z-.003,z+.003))
}
export function build(model){
  const k=kit({grid:.3}),next=luck(8)
  k.zone('in',{ambient:[.2,.175,.135],sky:[1,1,1],sun:{to:sun,power:[2.6,2.2,1.6]},sees:['out'],near:['out'],cube:.07,bounce:.95})
  k.zone('out',{ambient:[.17,.165,.16],sky:[.5,.54,.6],sun:{to:sun,power:[1.35,1.14,.85]},sees:['in'],near:['in'],open:true,cube:.13,bounce:.5})
  furnish(k,model,{
    drop:(x,y,z,finish,colour)=>y>2.45&&(colour==='#8b6a45'||finish==='wood')||z>1.8&&z<1.92&&y<.63&&x<-.02&&finish!=='skin'||z>2&&y<.03&&finish==='wood',
    outer:(x,y,z)=>z<-Z-.03||abs(x)>X+.03||z>Z+.1||y<-.02,
    look:(colour,finish)=>finish==='shade'&&colour==='#f4ecd8'?['glow',[1,.87,.62]]:finish==='shade'&&colour==='#fff0c4'?['glow',[1.5,1.15,.66]]:colour==='#b9a57c'?['plaster',mud]:undefined
  })
  // Walls up to the roof, between the two rooms and at the ends
  k.use('plaster',mud,()=>{k.box(-.03,.03,.75,2.3,-.35,Z);k.box(X,X+.035,.55,2.3,-Z,Z)})
  const high=z=>3.12-abs(z)*.37
  const gable=(x,out)=>{for(let i=0;i<14;i++){const a=-Z+i*Z/7,b=a+Z/7;k.use('plaster',mud,()=>out>0?k.quad([x,2.3,b],[x,2.3,a],[x,high(a),a],[x,high(b),b]):k.quad([x,2.3,a],[x,2.3,b],[x,high(b),b],[x,high(a),a]))}}
  gable(.03,1);gable(-.03,-1);gable(-X,1);gable(X,-1)
  for(const x of [-X,0,X])for(const z of [0,Z])k.use('pine',post,()=>k.box(x-.05,x+.05,0,2.42,z-.05,z+.05))
  // Fronts: lattice windows over the stoves, one door pushed aside in each room
  for(const [a,from,to] of [[-X,-1.25,-.35],[0,1.5,2.4]]){
    const b=a+X
    k.use('pine',post,()=>{k.box(a,b,1.86,1.95,Z-.05,Z+.05);k.box(a,b,2.28,2.38,Z-.05,Z+.05);k.box(a,b,0,.03,Z-.06,Z+.06)})
    for(const s of [-1,1]){k.zone(s<0?'in':'out');k.use('plaster',mud,()=>k.box(a,b,1.95,2.28,s<0?Z-.03:Z,s<0?Z:Z+.03));k.use('pine',[.66,.55,.43],()=>k.box(a+.04,from-.05,.03,.95,s<0?Z-.02:Z,s<0?Z:Z+.02))}
    k.zone('in');k.use('pine',post,()=>{k.box(a,from,.95,1.01,Z-.04,Z+.04);k.box(from-.05,from,.03,1.86,Z-.04,Z+.04);for(let x=a+.1;x<from-.06;x+=.085)k.box(x,x+.03,1.01,1.86,Z-.02,Z+.01)})
    door(k,to-.52<from+.3?to:to-.06,b-.05,Z-.05)
    // A step of stone between earth and mats
    k.use('ashlar',[.62,.6,.57],()=>k.soft(to-.72,to-.12,0,.21,.95,1.24,.03))
  }
  // The roof: purlins, boards, shingles held down by stones
  for(const z of [-Z,-.9,0,.9,Z])pole(k,[-X-.05,high(z)-.06,z],[X+.05,high(z)-.06,z],z?.05:.07,post,8)
  for(const s of [-1,1]){
    const P=(x,t,d)=>[x,3.14-t*.86+d,s*t*2.34]
    for(let i=0;i<9;i++){const a=i/9,b=(i+.97)/9,q=[P(-X-.1,a,0),P(X+.1,a,0),P(X+.1,b,0),P(-X-.1,b,0)],t=.85+next()*.3;k.zone('in');k.use('pine',post.map(v=>v*t),()=>s>0?k.quad(...q):k.quad(...q.reverse()))}
  }
  const roof=(x0,x1,z0,dz=1,far=false)=>{k.zone('out');for(const s of [-1,1])for(let i=0;i<(far?4:8);i++)for(let x=x0-.15;x<x1+.1;x+=far?1.4:.46){
    const n=far?4:8,t0=i/n,t1=(i+1.12)/n,c=grey.map(v=>v*(.75+next()*.5)),w=far?1.38:.45,P=(x,t,d)=>[x,3.17-t*.88+d,z0+s*t*2.42],q=[P(x,t1,.035),P(x+w,t1,.035),P(x+w,t0,.01),P(x,t0,.01)]
    k.use('pine',c,()=>{s>0?k.quad(...q):k.quad(...[...q].reverse())});if(!far&&i>5)k.use('pine',c.map(v=>v*1.1),()=>{const u=q.map(([x,y,z])=>[x,y-.03,z]);s>0?k.quad(...u.reverse()):k.quad(...u)});if(!far&&next()<.07)k.use('ashlar',[.5,.5,.5],()=>k.at({x:x+.2,y:3.24-t0*.88,z:z0+s*t0*2.42},()=>k.ball(0,0,0,.09,7,.06)))}
    k.use('pine',grey,()=>k.box(x0-.18,x1+.18,3.16,3.23,z0-.13,z0+.13))}
  roof(-X,X,0)
  // Light: paper windows at the back, doors, the stoves, lamp of paper, charcoal
  for(const x of [-1.38,1.38])k.lamp(x,1.35,-1.62,[3.6,3.3,2.7],{size:.9,reach:6});k.lamp(-.8,1.3,1.6,[2.7,2.55,2.2],{size:.9,reach:5});k.lamp(1.95,1.3,1.6,[2.7,2.55,2.2],{size:.9,reach:5})
  blaze(k,.5,.98,-.9,1.1,[1,.68,.34],{size:.2,reach:5});blaze(k,2.25,.78,.1,.5,[1,.4,.15],{reach:2.5});for(const x of [-2.3,.45])blaze(k,x,.16,1.72,.35,[1,.42,.14],{reach:2})

  // The lane between the rows: earth, a covered gutter, neighbours with the same fronts
  k.zone('out');k.use('plaster',clay('#9a8563'),()=>k.box(-22,22,-.2,0,-14,18,{cut:1}));boards(k,[-20,20,3.02,3.42],0,.035,.2,'x',next,[.56,.5,.44])
  const front=(x0,z,s)=>{const P=(a,b,c,d,y0,y1)=>k.box(a,b,y0,y1,...[z+s*c,z+s*d].sort((p,q)=>p-q)),b=x0+X,l=x0+1.35+next()*.4
    k.use('plaster',mud.map(v=>v*(.85+next()*.3)),()=>P(x0,b,0,.06,1.92,2.36));k.use('pine',post.map(v=>v*(.8+next()*.3)),()=>{P(x0,x0+.1,-.05,.05,0,2.4);P(x0,b,-.04,.05,1.86,1.94);P(x0+.1,l,0,.03,0,.95);for(let x=x0+.14;x<l;x+=.11)P(x,x+.035,0,.02,.95,1.86)});k.use('dark',[.05,.04,.033],()=>P(x0+.1,l,.016,.022,.95,1.86));door(k,l,b-.02,z+s*.02,[.55,.52,.44])
  }
  for(let i=-3;i<3;i++)front(i*X,5.05,1);for(const i of [-3,-2,1,2])front(i*X+(i>0?.05:-.05),Z,-1)
  for(const [a,b,z,f] of [[-X*3,X*3,6.9,false],[-X*3-.05,-X-.06,0,false],[X+.06,X*3+.05,0,false],[-X*3,X*3,-5.6,true],[-X*3,X*3,12.4,true]]){if(!f)k.use('plaster',mud,()=>{for(const x of [a,b])k.box(x-.03,x+.03,0,2.45,z-Z,z+Z);k.box(a,b,0,2.4,z-Z,z-Z+.04)});else k.use('pine',post,()=>k.box(a,b,0,2.4,z-Z,z+Z,{cut:2}));roof(a,b,z,1,f)}
  // Storehouses of the street close the lane on both ends; a gate leads out between them.
  for(const x of [-10.4,10.4]){k.use('plaster',clay('#e6e1d3'),()=>{k.box(x-1.9,x+1.9,0,4.4,-6,1.9,{cut:1});k.box(x-1.9,x+1.9,0,4.1,4.4,12,{cut:1})});k.use('dark',[.09,.09,.095],()=>{k.box(x-2.05,x+2.05,4.4,4.7,-6.1,2.1,{cut:1});k.box(x-2.05,x+2.05,4.1,4.4,4.2,12.1,{cut:1});k.box(x-2,x+2,0,1.1,-6.05,1.95,{cut:1});k.box(x-2,x+2,0,1.1,4.35,12.05,{cut:1})});k.use('pine',grey,()=>{k.box(x-.12,x+.12,2.5,2.75,1.8,4.5);for(let z=1.95;z<4.4;z+=.27)k.box(x-.03,x+.03,0,2.5,z,z+.25)})}
  // The well at the end of the lane, with a bucket, and laundry on poles
  k.at({x:6.55,z:3.1},()=>{k.use('pine',[.62,.55,.47],()=>{for(const s of [-1,1]){k.box(-.45,.45,0,.72,s*.42-.03,s*.42+.03);k.box(s*.42-.03,s*.42+.03,0,.72,-.45,.45)}});k.use('dark',[.02,.03,.04],()=>k.box(-.4,.4,.38,.4,-.4,.4));k.use('pine',()=>k.lathe(.62,-.42,[[.14,0],[.16,.3],[.14,.3],[.13,.05],[0,.05]],16));for(const s of [-1,1])pole(k,[s*.55,0,0],[s*.55,2.34,0],.045,post);pole(k,[-.7,2.1,0],[.7,2.1,0],.045,post);pole(k,[-.85,2.33,0],[.85,2.33,0],.04,post);k.use('pine',[.5,.42,.35],()=>{for(const s of [-1,1])k.at({y:2.35,z:0,roll:s*28},()=>k.box(-.85,.85,-.02,.02,Math.min(0,s*.75),Math.max(0,s*.75)))})})
  for(const x of [-5.9,-3.3])pole(k,[x,0,4.35],[x,2.25,4.35],.035,post);pole(k,[-6.1,2.2,4.35],[-3.1,2.2,4.35],.025,[.9,.85,.6]);for(const [x,c] of [[-5.1,'#2f4666'],[-4,'#8a7a5a']])k.use('cloth',clay(c),()=>{k.sheet(10,8,(u,v)=>[x-.28+u*.56,1.05+v*1.1,4.35+.03*sin(u*9)*(1-v)],{both:true});for(const s of [-1,1])k.sheet(6,4,(u,v)=>[x+s*(.28+u*.36),1.6+v*.55,4.35+.02*sin(u*7)],{both:true})})
  for(const [x,z,h] of [[-2.55,2.15,.5],[.35,2.15,.42]])k.use('pine',[.8,.7,.55],()=>k.lathe(x,z,[[h*.3,0],[h*.36,h],[h*.31,h],[h*.3,.05],[0,.05]],18))
  for(const [x,z,c] of [[-.25,2.1,0],[2.62,2.1,1]]){k.use('terra',clay('#8a5a40'),()=>k.lathe(x,z,[[.07,0],[.11,.16],[.1,.16],[.08,.13],[0,.13]],14));k.use('leaves',()=>{for(let i=0;i<16;i++){const a=i*2.4,r=.04+i*.008;k.at({x:x+r*cos(a),y:.2+i*.016,z:z+r*sin(a),turn:a*57,tip:35},()=>k.sheet(2,2,(u,v)=>[(u)*.14,.02*sin(u*3),(v-.5)*.05*sin(u*PI)],{both:true}))}})}
  const look=(x,z,turn,more)=>k.at({x,z,turn},()=>roman(k,{dress:'stola',hair:'#14110f',skin:'#cfa27c',seed:next()*9,fine:.7,beard:false,...more}))
  look(5.5,3.05,10,{ink:'#4f5f7a',under:'#4f5f7a',tall:.9});look(-5.2,2.75,80,{dress:'tunic',ink:'#39465a',edge:'#c9b98f',tall:.93})
  const done=k.done();done.sky={sun,zenith:'#3f7cba',horizon:'#d3dfe3',glow:'#ffe3b4',cloud:.45};done.start={at:[-3.2,0,2.6],to:[-.8,1.2,1.9]};return done
}
