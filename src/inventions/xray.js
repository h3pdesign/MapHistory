import * as T from 'three'
import {num,say} from '../labs/bench.js'
import {steady,wake} from './sound.js'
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
/** What lies before the screen: shapes with their thickness for the rays. A bone holds back more than flesh, metal nearly everything. */
const things={
  hand(c,put){
    const palm=()=>{c.beginPath();c.moveTo(-34,150);c.bezierCurveTo(-40,95,-62,70,-58,20);c.lineTo(52,12);c.bezierCurveTo(60,60,38,100,34,150);c.fill()},ways=[[[-56,62],[-92,20],[-112,-22]],[[-44,24],[-56,-40],[-62,-98]],[[-14,14],[-16,-60],[-16,-120]],[[18,14],[24,-52],[28,-104]],[[44,22],[60,-24],[70,-62]]]
    c.lineCap='round';c.lineJoin='round'
    const path=(w,p)=>{c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
    put(.42,()=>{palm();for(const p of ways)path(27,p)})
    // Each finger: the long bone in the palm, then two or three short ones with a gap at the joints
    put(1.7,()=>{ways.forEach((p,i)=>{const [k,j,e]=p,root=[k[0]*.42,96],mix=(a,q,f)=>[a[0]+(q[0]-a[0])*f,a[1]+(q[1]-a[1])*f],bones=i?[[root,k],[mix(k,j,.1),mix(k,j,.92)],[mix(j,e,.02),mix(j,e,.5)],[mix(j,e,.6),mix(j,e,.98)]]:[[root,k],[mix(k,j,.12),j],[mix(j,e,.14),e]];for(const [a,q] of bones){path(8,[a,q]);for(const z of [a,q]){c.beginPath();c.arc(...z,5.6,0,7);c.fill()}}});for(let i=0;i<8;i++){c.beginPath();c.ellipse(-24+(i%4)*15,110+Math.floor(i/4)*13,7.5,6.5,0,0,7);c.fill()}path(15,[[-18,138],[-20,160]]);path(11,[[14,138],[16,160]])})
    put(9,()=>{c.beginPath();c.ellipse(21,-20,14,7,.1,0,7);c.fill()})
  },
  purse(c,put){
    put(.3,()=>{c.beginPath();c.roundRect(-105,-70,210,165,40);c.fill()});put(.28,()=>{c.beginPath();c.roundRect(-105,-70,210,70,[40,40,10,10]);c.fill()})
    put(9,()=>{c.lineWidth=11;c.beginPath();c.moveTo(-88,-66);c.quadraticCurveTo(0,-92,88,-66);c.stroke();for(const x of [-9,9]){c.beginPath();c.arc(x,-88,9,0,7);c.fill()}for(const [x,y,r] of [[-48,45,27],[-6,58,22],[34,40,31],[62,68,17]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}})
    put(9,()=>{c.lineWidth=9;c.beginPath();c.arc(-46,-22,14,0,7);c.stroke();c.beginPath();c.moveTo(-32,-22);c.lineTo(38,-22);c.moveTo(26,-22);c.lineTo(26,-6);c.moveTo(36,-22);c.lineTo(36,-8);c.stroke()})
  },
  weights(c,put){
    put(.3,()=>{c.beginPath();c.roundRect(-120,-55,240,120,6);c.fill()});put(.35,()=>{c.lineWidth=9;c.strokeRect(-116,-51,232,112)})
    put(9,()=>{[24,21,18,15,12,10].reduce((x,r)=>{c.beginPath();c.arc(x+r,8,r,0,7);c.fill();return x+r*2+6},-104);for(const y of [-52,58])c.fillRect(-60,y,24,6)})
  }
}
export function use(b,m){
  let on=false,now=0,volts=40,thing='hand',time=0
  for(const o of m.group.children)if(o.userData.key?.includes(bone[0])||o.userData.key?.includes('#0d1410'))o.visible=false
  const face=m.sheet(.57,.63,700,{emissive:'#ffffff'}),{c,w,h}=face,hum=steady({f:2200,q:.7}),part=m.group.children.find(o=>o.userData.key?.includes(screen[0]))
  face.mesh.material.emissiveMap=face.map;face.mesh.material.emissiveIntensity=0
  face.mesh.rotation.y=-.72;face.mesh.position.set(.86-Math.sin(.72)*.0075,.62,.14+Math.cos(.72)*.0075)
  const spare=Object.assign(document.createElement('canvas'),{width:w,height:h})
  const paint=()=>{
    // A higher tension makes rays that pass more easily.
    const hold=2.6-volts/100*2.1;c.fillStyle='#5fe08c';c.fillRect(0,0,w,h)
    const u=w/330
    const s=spare.getContext('2d')
    things[thing](s,(thick,draw)=>{
      // Each part counts once, also where its lines cross.
      s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,w,h);s.setTransform(u,0,0,u,w/2,h*.5);s.fillStyle=s.strokeStyle='#06160e';draw()
      c.globalAlpha=1-Math.exp(-thick*hold);c.drawImage(spare,0,0)
    })
    c.globalAlpha=1
    face.changed()
  }
  const words={hand:say('The bones hold the rays back, the flesh lets most of them through, and the gold ring stops them all. On 22 December 1895 Röntgen took the hand of his wife Anna Bertha.','Die Knochen halten die Strahlen auf, das Fleisch lässt die meisten durch, und der goldene Ring stoppt sie alle. Am 22. Dezember 1895 nahm Röntgen die Hand seiner Frau Anna Bertha auf.'),purse:say('Leather is no obstacle. Coins and key show as if the purse were open.','Leder ist kein Hindernis. Münzen und Schlüssel sind zu sehen, als wäre die Börse offen.'),weights:say('Röntgen also showed a closed wooden box with a set of weights inside.','Röntgen zeigte auch eine geschlossene Holzkiste, in der ein Satz Gewichte lag.')}
  const told=()=>b.tell(on?words[thing]:say('Switch on the current. Nobody knew yet that these rays harm the body, and many who worked with them fell ill.','Schalte den Strom ein. Noch wusste niemand, dass diese Strahlen dem Körper schaden, und viele, die mit ihnen arbeiteten, wurden krank.'))
  const go=()=>{wake();on=!on;key.textContent=on?say('Switch off','Ausschalten'):say('Switch on','Einschalten');told()}
  b.choice(say('Before the screen','Vor dem Schirm'),[['hand',say('Hand','Hand')],['purse',say('Purse','Geldbörse')],['weights',say('Wooden box','Holzkiste')]],thing,id=>{thing=id;paint();told()})
  b.slider(say('Tension','Spannung'),{min:0,max:100,step:5,value:volts,show:v=>v<34?say('low','niedrig'):v<67?say('medium','mittel'):say('high','hoch')},v=>{volts=v;paint()})
  const key=b.button(say('Switch on','Einschalten'),go);key.classList.add('main')
  m.spot([-.5,.36,-.05],.24,go,{active:()=>!on})
  b.onEnd(()=>hum.stop());paint();told()
  return past=>{
    time+=past;now+=((on?1:0)-now)*Math.min(1,past*5);if(!on&&now<.01)now=0
    m.glow(now);part.material.emissiveIntensity=0
    face.mesh.material.color.setScalar(.35);face.mesh.material.emissiveIntensity=now*(.72+.06*Math.sin(time*31))
    hum.set(now*.03,1)
  }
}
