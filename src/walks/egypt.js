// A house in Deir el-Medina around 1200 BCE, from the lane through its rooms to the kitchen yard and up on the roof. The rooms come from
// src/everyday/models/egypt.js; fronts, ceilings, roof and the village are added here.
import {aboutHome,blaze,block,clay,furnish,hex,kit,luck,plain,pole,ridge,slab} from './homes.js'
import {ladder} from './catalhoyuk.js'
import {looks} from './wonders.js'

const {sin,cos,PI,abs,hypot}=Math
export const about=aboutHome('egypt',[-7.9,6,-6.5,6.5],8,{exposure:1.15})
const X=5.2,D=1.9,T=.4,LOW=2.95,HIGH=3.73,sun=[-.42,.74,.52]
const mud=clay('#b58d62'),white=clay('#ece3d0'),red=clay('#a33a28')

export function build(model){
  const k=kit({grid:.35}),next=luck(9)
  k.zone('in',{ambient:[.13,.12,.1],sky:[1,1.05,1.15],sun:{to:sun,power:[3.3,2.9,2.2]},sees:['out'],near:['out'],cube:.08,bounce:1})
  k.zone('out',{ambient:[.24,.21,.18],sky:[.62,.66,.74],sun:{to:sun,power:[1.45,1.24,.95]},sees:['in'],near:['in'],open:true,cube:.15,bounce:.6})
  furnish(k,model,{
    // The door stands open, the ceiling of the main room is made whole. The stairs of the model would stand in the way to the kitchen; they get a new place.
    drop:(x,y,z,finish,colour)=>x<-5.1&&x>-5.2&&z>.4&&z<1.3&&y<2.02||y>3.38||x>2.11&&x<2.79&&z>-1.14&&z<1.63&&colour==='#b0885c'||x>4&&z>.95&&finish!=='skin'&&y>.02&&y<1,
    outer:(x,y,z)=>x<-X-.2||x>X+.2||z<-D-.2||y<-.05,
    look:colour=>colour==='#b0885c'?['plaster',mud]:undefined
  })
  // Fronts, cross walls with their doors, and the wall around the yard
  const wall=(a,b,h)=>{k.zone('in');k.use('plaster',white,()=>block(k,'x',[a,b],[D,D+.2],0,h));k.zone('out');k.use('plaster',mud,()=>block(k,'x',[a,b],[D+.2,D+T],0,h));k.zone('in')}
  wall(-X,-2.2,2.72);wall(-2.2,2.1,3.5);wall(2.1,X,2.5)
  k.use('plaster',white,()=>{
    for(const [x,h0] of [[-2.2,2.7],[2.1,2.6]]){block(k,'z',[-.1,D],[x-.12,x+.12],.35,3.5,[[.2,1.05,.35,1.95]]);block(k,'z',[-D,-.1],[x-.12,x+.12],h0,3.5)}
    block(k,'x',[-2.08,1.98],[-D,-D+.02],2.75,3.42,[[-.5,.3,2.75,3.1]]);k.box(-X-.001,-X,2.02,2.7,0,.9)
  })
  k.use('plaster',mud,()=>{k.box(X,X+.2,.7,2.5,-D,D);k.box(2.22,X,2.1,2.5,-D-.2,-D)})
  k.use('plaster',red,()=>{for(const [x,s] of [[-2.2,-1],[-2.2,1],[2.1,-1]])for(const [a,b,c,d] of [[.1,.2,0,2.05],[1.05,1.15,0,2.05],[.2,1.05,1.95,2.05]])k.box(x+s*.12,x+s*.135,c,d,a,b)})
  k.zone('out');k.use('plaster',mud,()=>{k.box(X+.2,X+T,.7,2.5,-D-T,D+T);k.box(2.1,X+T,2.1,2.5,-D-T,-D-.2);k.box(-X-T,X+T,-.3,0,D+T,D+T+.02)})
  // The leaf of the front door, opened into the room
  k.zone('in');k.use('pine',[.62,.16,.1],()=>k.box(-X+.03,-X+.86,.03,1.98,.9,.94));k.use('brass',[.6,.5,.4],()=>k.box(-X+.7,-X+.8,1,1.04,.87,.97))
  // Ceilings: palm beams, mats of reed, earth
  const palm=[.55,.44,.32]
  for(let x=-5;x<-2.3;x+=.5)pole(k,[x,2.66,-D-.1],[x,2.66,D+.1],.055,palm)
  for(let x=-2;x<2.1;x+=.5)pole(k,[x,3.44,-D-.1],[x,3.44,D+.1],.055,palm)
  const mat=(a,b,y)=>k.use('carpet',clay('#b09d62'),()=>{k.box(a,b,y+.05,y+.08,-D-.1,D+.1);for(let z=-D;z<D;z+=.1)k.pipe([[a,y+.045,z],[b,y+.045,z]],.03,5,{caps:false})})
  mat(-X,-2.3,2.69);mat(-2.1,2,3.47)
  k.zone('out');k.use('plaster',mud,()=>{k.box(-X-T,-2.32,2.77,LOW,-D-T,D+T);k.box(-2.32,2.22,3.55,HIGH,-D-T,D+T);k.box(-2.33,-2.32,LOW,3.55,-D-T,D+T);for(const s of [-1,1]){k.box(-2.32,2.22,HIGH,HIGH+.22,s*(D+T)-(s>0?.18:0),s*(D+T)+(s>0?0:.18))}k.box(-2.32,-2.14,HIGH,HIGH+.22,-D-T,D+T)})
  // Stairs along the front wall, and a ladder from there to the roof
  k.zone('in');k.use('plaster',mud,()=>{for(let i=0;i<8;i++)k.box(4.95-i*.28,4.67-i*.28,0,.26+i*.27,1.22,D);k.box(2.71,2.22,0,2.3,1.22,D)})
  ladder(k,[2.7,2.3,1.56],[1.98,4.5,1.56],.4);k.link([[2.55,2.3,1.5],[2.55,2.5,1.55],[2.2,3.6,1.55],[1.5,HIGH,1.3]])
  // A roof of mats shades half of the yard.
  for(const z of [-1.75,.1])pole(k,[3.3,2.42,z],[5.35,2.42,z],.05,palm);for(const x of [3.4,4,4.6,5.2])pole(k,[x,2.5,-1.9],[x,2.5,.3],.035,palm);k.use('carpet',clay('#b8a468'),()=>k.box(3.3,5.3,2.53,2.57,-1.9,.3))
  // Light: the small windows below the ceiling, the lamp of the shrine, the oven
  k.lamp(-.1,2.92,-1.7,[2.6,2.6,2.5],{size:.7,reach:7});k.lamp(-4.8,1.5,.45,[2.4,2.3,2.1],{size:.9,reach:6});k.lamp(1.6,1.5,.62,[1.6,1.55,1.4],{size:.8,reach:5});blaze(k,4.05,.35,-.95,.7,[1,.42,.14],{reach:3})
  k.at({x:-3.85,y:.76,z:-1.05},()=>{k.use('terra',clay('#a5623f'),()=>k.lathe(0,0,[[.03,0],[.06,.02],[.07,.04],[0,.035]],14));k.flame(.05,.045,0,.09);blaze(k,.05,.14,0,.7)})
  // On the roof: mats, jars, a bed for hot nights
  k.zone('out');k.use('carpet',clay('#b9a468'),()=>k.box(-1.6,.2,HIGH,HIGH+.02,.2,1.5));k.use('linen',clay('#e9e2d0'),()=>k.soft(-1.5,.1,HIGH+.02,HIGH+.1,.45,1.25,.03));k.use('pine',[1,.9,.75],()=>k.soft(-1.4,-1.3,HIGH+.1,HIGH+.25,.7,1,.03))
  for(const [x,z,r] of [[-1.7,-1.5,.2],[-1.25,-1.7,.16]])k.use('terra',clay('#b5744d'),()=>k.lathe(x,z,[[.06,HIGH],[r,HIGH+.2],[r*.95,HIGH+.35],[r*.45,HIGH+.5],[r*.55,HIGH+.55],[r*.4,HIGH+.55],[0,HIGH+.4]],20))
  // The village: two rows of houses along the lane, a wall around them, and the cliffs of the desert
  const house=(x0,x1,z,flip)=>{
    const tone=mud.map(v=>v*(.9+next()*.2)),dir=flip?-1:1,mid=(x0+x1)/2,L=(x1-x0)/2,at=u=>mid+dir*u*L/5.6,h=2.95+(next()-.5)*.3,h2=h+.75,far=abs(z)>12
    const box=(a,b,y0,y1,c,d)=>k.box(Math.min(at(a),at(b)),Math.max(at(a),at(b)),y0,y1,c,d,{cut:far?2.5:.8})
    k.use('plaster',tone,()=>{box(-5.6,-2.3,0,h,z-2.25,z+2.25);box(-2.3,2.2,0,h2,z-2.25,z+2.25);for(const s of [-1,1])box(2.2,5.6,0,2.4,z+s*2.25,z+s*1.95);box(5.3,5.6,0,2.4,z-2.25,z+2.25);for(const s of [-1,1])box(-2.3,2.2,h2,h2+.2,z+s*2.25,z+s*2.07)})
    k.use('pine',[.5,.13,.08],()=>box(-5.64,-5.58,.02,1.95,z-.5,z+.35));k.use('plaster',red,()=>box(-5.66,-5.58,1.95,2.08,z-.62,z+.47))
    if(!far){
      k.use('dark',[.03,.025,.02],()=>box(-5.62,-5.58,2.2,2.5,z+1.1,z+1.5))
      // White at the foot of the wall, a bench of clay or jars beside the door, here and there a mat against the sun
      k.use('plaster',clay('#ddcfb2'),()=>{box(-5.612,-5.6,0,.62,z-2.25,z-.62);box(-5.612,-5.6,0,.62,z+.47,z+2.25)});const what=next()
      if(what<.55)k.use('plaster',tone.map(v=>v*.94),()=>{box(-5.98,-5.61,0,.4,z+.75,z+2.05);box(-6,-5.61,.4,.44,z+.72,z+2.08)});else for(const d of [.85,1.35])k.use('terra',clay('#a86a45'),()=>k.lathe(at(-5.88),z+d,[[.15,0],[.15,.07],[.1,.09],[.2,.26],[.22,.42],[.11,.62],[.13,.68],[.09,.66],[0,.47]],18))
      if(next()<.6){k.use('pine',[.55,.44,.32],()=>{for(const d of [-.85,.7])k.pipe([[at(-5.55),2.3,z+d],[at(-6.5),2.18,z+d]],.025,6);k.pipe([[at(-6.45),2.215,z-.95],[at(-6.45),2.215,z+.8]],.02,6)});k.use('carpet',clay('#b8a468'),()=>k.sheet(5,8,(u,v)=>[at(-6.55+.95*u),2.215+.125*u-.02*sin(u*PI),z-1+1.85*v],{both:true}))}
    }
    if(next()<.5)k.use('carpet',clay('#b8a468'),()=>box(-1.5,.5,h2,h2+.03,z-1,z+.6))
  }
  for(let j=-5;j<=5;j++){if(j)house(-5.6,5.6,j*4.6);house(-18.9,-7.7,j*4.6+.6,true)}
  k.use('limestone',clay('#cbb083'),()=>{k.box(-7.7,-5.6,-.2,0,-26,26);k.box(-22,9,-.25,-.02,-29,29,{cut:3})})
  k.use('limestone',clay('#b99b70'),()=>{for(const s of [-1,1]){k.box(-22,9,0,2.9,s*26.5,s*27.3,{cut:3});}k.box(8.2,9,0,2.9,-27,27,{cut:3});k.box(-22,-21.2,0,2.9,-27,27,{cut:3})})
  for(const [x,z,turn] of [[-6.9,-3.6,90],[-6.3,-7.5,250],[-7,6.4,280]])k.at({x,z,turn},()=>looks.egyptian(k,next,{}))
  k.use('plaster',clay('#ddcfb2'),()=>{k.box(-X-T-.012,-X-T,0,.62,-D-T,.38);k.box(-X-T-.012,-X-T,0,.62,1.32,D+T)})
  for(const [x,z] of [[-5.95,2.5],[-5.95,2.95]])k.use('terra',clay('#a86a45'),()=>k.lathe(x,z,[[.16,0],[.16,.07],[.1,.09],[.22,.25],[.24,.45],[.12,.68],[.14,.74],[.1,.72],[0,.5]],18))
  plain(k,-.3,(u,v)=>sin(u*70+v*20)*sin(v*40)>.1?'#d9bd8c':'#cdb07f',{from:24})
  const cliff=(r,y,f,c)=>k.use('limestone',()=>k.sheet(90,14,(u,v)=>{const a=u*2*PI,h=f(a),step=(Math.floor(v*5)+Math.min(1,(v*5%1)*2.2))/5,q=r*(1-.25*(1-step)+.06*sin(a*23+v*3)+.03*sin(a*61));return [q*cos(a),y+h*v,q*sin(a)]},{tint:(u,v)=>hex(c).map(q=>q*(.92+.07*sin(u*420)*sin(v*19)+.08*v))}))
  cliff(210,-3,a=>24+20*sin(a*2+2.2)+9*sin(a*7),'#cfae7c');cliff(420,-3,a=>75+45*sin(a*2+2.6)+16*sin(a*9),'#d6b88a')
  ridge(k,1200,a=>150+60*sin(a*2+2.4)+30*sin(a*6),-10,[.78,.66,.5],[.72,.62,.5])
  const done=k.done();done.sky={sun,zenith:'#2a66b8',horizon:'#d6dfe2',glow:'#ffe7bd',cloud:.08};done.start={at:[-6.7,0,-1.2],to:[-5.2,1.3,.7]};return done
}
