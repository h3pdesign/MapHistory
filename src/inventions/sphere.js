import * as T from 'three'
import {copper,drum,gone,place,upright} from './tools.js'
export const motion=['Heat the water','Wasser erhitzen'],look=[26,12,1]
const bronze=['#a8743a','bright'],flame=['#ffb04a','gem'],Y=1.52
export function draw(k){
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
  for(let i=0;i<5;i++)k.moves(t=>{const a=i*1.257,f=t?.85+.3*Math.sin(t*(8+i)+i*2):.8;return place(Math.cos(a)*.09*(i?1:0),.17,Math.sin(a)*.09*(i?1:0)).scale(new T.Vector3(1,f,1))},()=>upright(k,[[0,0],[.03,.05],[.1,.042],[.19,.014],[.24,0]],i%2?['#ff7f2e','gem']:flame,[0,0,0],12))
}
