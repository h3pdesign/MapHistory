import * as T from 'three'
import {num,say} from '../labs/bench.js'
import {steady} from './sound.js'
import {turning} from './use.js'
import {copper,drum,gone,place,upright} from './tools.js'
export const motion=['Heat the water','Wasser erhitzen'],look=[26,12,1]
const bronze=['#a8743a','bright'],flame=['#ffb04a','gem'],Y=1.52
export function draw(k,o){
  // The sphere takes a while to come up to speed.
  const turn=t=>{const s=Math.max(0,t-.6);return s<4?s*s*.9:14.4+(s-4)*7.2}
  k.pad([0,.04,0],[1.5,.08,1.2],['#8f8676','paint'],[],.03)
  // Cauldron on three legs with a closed lid
  upright(k,[[.42,0],[.44,.16],[.52,.33],[.64,.43],[.78,.45],[.88,.42],[.9,.45],[.93,.45],[.94,.4],[.98,.3],[1.01,.12],[1.015,0]],bronze,[0,0,0],56)
  for(const y of [.79,.905])k.ring([0,y,0],y>.8?.452:.45,.01,copper,[Math.PI/2,0,0],56)
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.52,c=Math.cos(a),s=Math.sin(a);k.tube([[c*.36,.6,s*.36],[c*.47,.42,s*.47],[c*.43,.24,s*.43],[c*.5,.1,s*.5]],[.05,.042,.03,.04],bronze,{n:12});k.ball([c*.51,.1,s*.51],[.06,.03,.06],bronze,{n:14})}
  for(const s of [-1,1]){k.ring([0,.86,s*.47],.075,.014,bronze,[0,Math.PI/2,0],24);k.ball([0,.86,s*.45],.03,bronze,{n:12})}
  // Two pipes carry the steam up and turn inwards, where they hold the sphere.
  for(const s of [-1,1]){k.tube([[s*.24,.96,0],[s*.4,1.1,0],[s*.44,1.3,0],[s*.42,1.48,0],[s*.33,Y,0],[s*.24,Y,0]],.028,bronze,{n:14,steps:8});upright(k,drum(.955,.99,.05),bronze,[s*.245,0,0],20);k.turned(drum(-.022,.022,.045),copper,{centre:[s*.265,Y,0],n:20})}
  k.moves(t=>place(0,Y,0,[-turn(t),0,0]),()=>{
    k.ball([0,0,0],.25,bronze,{n:44});k.ring([0,0,0],.251,.006,copper,[0,Math.PI/2,0],56);for(const s of [-1,1])k.turned(drum(-.012,.012,.07),copper,{centre:[s*.236,0,0],n:24})
    for(const s of [-1,1])k.tube([[0,s*.23,0],[0,s*.33,0],[0,s*.365,s*.015],[0,s*.375,s*.06],[0,s*.375,s*.12]],[.026,.022,.021,.02,.015],bronze,{n:12,steps:6})
  })
  // Small clouds that stream off backwards from both nozzles
  for(let i=0;i<14;i++){
    const life=.55,side=i%2?1:-1
    k.moves(t=>{
      const age=((t+i*life/14)%life),born=t-age
      if(born<1.1)return gone()
      const a=turn(born),y=side*.375,z=side*.13,c=Math.cos(-a),s=Math.sin(-a),out=1+age*1.5,far=age*.55*side
      return place(Math.sin(i*5)*.03*age*8,Y+(y*c-(z+far)*s)*1+age*.12,(y*s+(z+far)*c),[],.35+age/life*1.5*out*.6)
    },()=>k.ball([0,0,0],.042,['#ffffff','pane'],{n:10}))
  }
  // Fire of logs below
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.2;k.bar([Math.cos(a)*.3,.11,Math.sin(a)*.3],[Math.cos(a+2.8)*.06,.19,Math.sin(a+2.8)*.06],.032,['#4a3222','wood'],.026,9)}
  for(let i=0;i<5;i++)k.moves(t=>{if(o.using&&o.fire<.08)return gone();const a=i*1.257,f=(o.using?.35+o.fire*.55:1)*(t?.85+.3*Math.sin(t*(8+i)+i*2):.8);return place(Math.cos(a)*.09*(i?1:0),.17,Math.sin(a)*.09*(i?1:0)).scale(new T.Vector3(1,f,1))},()=>upright(k,[[0,0],[.03,.05],[.1,.042],[.19,.014],[.24,0]],i%2?['#ff7f2e','gem']:flame,[0,0,0],12))
}
export function use(b,m){
  const {s}=m,hiss=steady({f:5200,q:.5}),turns=b.reading(say('Turns a minute','Umdrehungen je Minute'))
  Object.assign(s,{using:true,fire:0});m.at()
  const tell=v=>b.tell(v<.1?say('Light the fire below the cauldron.','Mache Feuer unter dem Kessel.'):v<1?say('Steam rises through the two pipes into the ball and leaves it by two bent nozzles.','Dampf steigt durch die zwei Rohre in die Kugel und verlässt sie durch zwei gebogene Düsen.'):say('The steam that rushes out pushes the ball the other way, as in a rocket. Hero built a marvel, not a machine for work.','Der ausströmende Dampf stößt die Kugel in die andere Richtung, wie bei einer Rakete. Heron baute ein Wunderding, keine Arbeitsmaschine.'))
  const step=turning(b,m,say('Fire','Feuer'),{max:2,where:[0,.24,.12],reach:0.2,show:v=>v?num(v*50)+' %':say('out','aus'),slow:1.8},(past,now,slider)=>{s.fire=slider.value;hiss.set(Math.min(.05,now*.03),.7+now*.2);turns(num(m.clock>4.6?now*68.8:Math.min(now*68.8,Math.max(0,m.clock-.6)*17)));tell(slider.value)})
  b.onEnd(()=>hiss.stop())
  return past=>{const c=m.clock;step(past);if(s.fire>=.08&&m.clock-c<past*.02)m.at(c+past*.02)}
}
