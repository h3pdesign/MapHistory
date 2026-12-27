import * as T from 'three'
import {brass,copper,dark,drum,halo,inductor,oak,upright} from './tools.js'
export const motion=['Switch on','Einschalten'],look=[8,14,1]
const screen=['#4c5a50','shade'],bone=['#28352c','shade'],shell=['#cfe4dc','lens'],X=.3
export function draw(k){
  k.pad([.02,.045,0],[2.2,.09,1.1],oak,[],.03)
  inductor(k,[-.5,.09,-.2],.98)
  // The tube, pear-shaped, held by a stand of wood
  upright(k,[[.09,0],[.09,.13],[.12,.13],[.14,.05],[.17,.026],[.9,.022],[.91,0]],dark,[X+.02,0,-.3],28);k.box([X+.02,.86,-.24],[.04,.05,.16],dark);k.ring([X+.02,.86,-.1],.062,.012,['#8c7a5b','leather'],[0,Math.PI/2,0],28)
  k.at([X,.86,-.1],[],()=>{
    k.turned(Array.from({length:41},(_,i)=>{const u=i/40,x=-.26+.81*(1-Math.cos(u*Math.PI))/2,body=.058+.125*Math.min(1,Math.max(0,(x+.08)/.38))**2*(3-2*Math.min(1,Math.max(0,(x+.08)/.38))),end=x>.3?Math.sqrt(Math.max(0,1-((x-.3)/.25)**2)):x<-.2?Math.sqrt(Math.max(0,1-((-.2-x)/.06)**2)):1;return [x,body*end]}),shell,{n:44})
    k.turned(drum(-.33,-.24,.006),brass,{n:8});k.turned([[-.17,0],[-.165,.04],[-.16,.04],[-.165,0]],['#c9cdd0','bright'],{n:28});k.bar([-.25,0,0],[-.165,0,0],.004,brass,.004,6)
    k.bar([.12,-.1,0],[.12,-.2,0],.02,shell,.014,14);k.bar([.12,-.23,0],[.12,-.08,0],.005,brass,.005,6);k.ball([.12,-.07,0],[.03,.006,.03],['#c9cdd0','bright'],{n:16});k.bar([.24,.15,0],[.24,.25,0],.014,shell,.006,12)
  })
  const wire=p=>k.tube(p,.0065,copper,{n:6,steps:7})
  wire([[-.74,.665,-.2],[-.5,.98,-.2],[-.2,1.0,-.15],[X-.33,.86,-.1]]);wire([[-.26,.665,-.2],[-.1,.52,-.1],[.2,.5,-.05],[X+.12,.63,-.1]])
  // A screen that shines under the rays, with the shadow of a hand on it
  k.at([.86,.09,.14],[0,-.72,0],()=>{
    for(const s of [-1,1]){k.box([s*.3,.42,0],[.04,.84,.04],dark);k.box([s*.3,.02,0],[.05,.04,.3],dark)}for(const y of [.2,.86])k.box([0,y,0],[.64,.04,.04],dark)
    k.box([0,.53,0],[.57,.63,.012],screen)
    const Z=.0085,at=[[-.125,.5,.5],[-.062,.6,.16],[0,.625,.0],[.062,.605,-.13],[.12,.56,-.28]],line=(a,b,r)=>k.tube([[...a,Z],[(a[0]+b[0])/2,(a[1]+b[1])/2,Z],[...b,Z]],[[r,.002],[r*.72,.002],[r,.002]],bone,{n:8,across:[1,0,0]})
    at.forEach(([x,y,lean],i)=>{const d=[-Math.sin(lean),Math.cos(lean)],lengths=i?[.075+(i===2?.012:0)-(i===4?.02:0),.05-(i===4?.012:0),.03]:[.06,.042],base=[x*.55,.42];line(base,[x-d[0]*.012,y-d[1]*.012],.013);let p=[x,y];for(const l of lengths){const q=[p[0]+d[0]*l,p[1]+d[1]*l];line(p,[q[0]-d[0]*.01,q[1]-d[1]*.01],.0105);p=q}})
    // The ring of the hand, darker than the bones
    k.ball([.087,.664,Z],[.021,.0095,.003],['#0d1410','shade'],{turn:[0,0,-.13],n:12});for(let i=0;i<8;i++)k.ball([-.045+(i%4)*.03,.4-Math.floor(i/4)*.024,Z],[.014,.012,.002],bone,{n:10});for(const s of [-.028,.03])line([s,.35],[s*1.1,.235],.017)
  })
}
/** The tube and the screen shine green while the current flows. */
export function finish({group}){
  const part=colour=>group.children.find(m=>m.userData.key.includes(colour)&&!m.userData.key.includes('lens')),sheet=part(screen[0]),shine=halo('#c9ffd8','#7dffa890','#35d76f30','#35d76f00'),light=new T.PointLight('#6dff9d',0,0,1.8)
  sheet.material.emissive.set('#43d873');sheet.material.emissiveIntensity=0
  shine.position.set(X+.3,.86,-.1);shine.scale.setScalar(1.1);light.position.set(X+.4,.86,.1);group.add(shine,light)
  let now=0
  return {glow(power){now+=.21;const p=power*(power>.05?.88+.12*Math.sin(now*9):1);sheet.material.emissiveIntensity=p*.9;light.intensity=p*1.4;shine.material.opacity=p*.8},free(){shine.material.map.dispose();shine.material.dispose()}}
}
