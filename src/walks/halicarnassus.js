// The Mausoleum of Halicarnassus: terrace, colonnade and city from src/castles/mausoleum.js, whose sources hold here too. The burial chamber below has its
// excavated size; the coffin is known from the report of the knights who opened it in 1522, its gifts from the finds.
import {kit,luck} from './kit.js'
import {DEEP,crowd,flame,looks} from './wonders.js'
import {plots} from './wonderPlots.js'

const {sin,cos,PI,abs}=Math
export const about={id:'halicarnassus',eye:1.62,pace:2.3,exposure:1.2,walk:{cell:.28,box:plots.halicarnassus.box,low:DEEP-12,high:60,figure:{tall:1.72,step:.45,body:.24}}}
const FLOOR=-7.6,MARBLE=[.78,.75,.68],GREEN=[.36,.4,.33]
export function build({solid,folk}){
  const k=kit({grid:.5}),next=luck(9),start={at:[49.5,-3,24],to:[0,24,0]}
  k.zone('tomb',{ambient:[.1,.09,.08],sees:[],cube:.08,bounce:.95,shine:.4})
  k.at({x:-7.5,y:DEEP+FLOOR,z:-5},()=>{
    const L=3.55,W=2.8,H=2.15,N=14,arch=(w,h0,h1,u0,u1)=>k.sheet(N,Math.max(2,Math.round(abs(u1-u0)/.5)),(u,v)=>{const a=PI*(1-u);return [u0+(u1-u0)*v,h0+(h1-h0)*sin(a),w*cos(a)]})
    k.use('stone',MARBLE,()=>{for(const s of [-1,1]){const q=[[-L,0,s*W],[L,0,s*W],[L,H,s*W],[-L,H,s*W]];s>0?k.quad(...q.reverse()):k.quad(...q)}arch(W,H,H+1.15,L,-L)
      k.wall([L,W],[L,-W],0,H+.02);for(let i=0;i<N;i++){const a=PI*i/N,b=PI*(i+1)/N,p=[L,H+1.15*sin(a),W*cos(a)],q=[L,H+1.15*sin(b),W*cos(b)];k.tri([L,H,0],p,q);k.tri([L,H,0],q,p);const r=[-L,...p.slice(1)],s=[-L,...q.slice(1)];k.tri([-L,H,0],r,s);k.tri([-L,H,0],s,r)}
      k.wall([-L,W],[-L,-W],0,H+.02,[[W-.75,W+.75,0,2.05]],{deep:.5,back:false})})
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){const q=.85+next()*.2;k.use('marble',(i+j)%2?[.62*q,.6*q,.55*q]:[.26*q,.31*q,.36*q],()=>k.quad([-L+i*.8875+.004,0,-W+(j+1)*.9333-.004],[-L+(i+1)*.8875-.004,0,-W+(j+1)*.9333-.004],[-L+(i+1)*.8875-.004,0,-W+j*.9333+.004],[-L+i*.8875+.004,0,-W+j*.9333+.004]))}
    // The way in, cut in the green rock, and the steps that end at the block which once closed it.
    k.use('basalt',GREEN.map(v=>v*1.5),()=>{for(const s of [-1,1]){const q=[[-L-6.6,0,s*1.3],[-L-.5,0,s*1.3],[-L-.5,2.5,s*1.3],[-L-6.6,2.5,s*1.3]];s>0?k.quad(...q.reverse()):k.quad(...q)}k.quad([-L-6.6,0,1.3],[-L,0,1.3],[-L,0,-1.3],[-L-6.6,0,-1.3]);k.quad([-L-6.6,2.5,-1.3],[-L-.5,2.5,-1.3],[-L-.5,2.5,1.3],[-L-6.6,2.5,1.3]);k.wall([-L-.5,1.3],[-L-.5,-1.3],0,2.5,[[.55,2.05,0,2.05]]);k.quad([-L-6.6,0,1.3],[-L-6.6,0,-1.3],[-L-6.6,2.5,-1.3],[-L-6.6,2.5,1.3]);for(let i=0;i<5;i++)k.box(-L-6.6,-L-5.1-i*.3+.0,i*.2,(i+1)*.2,-1.3,1.3)})
    k.use('marble',MARBLE,()=>{k.at({x:-L-.02,z:-.78,turn:8},()=>k.box(0,.12,.02,2,-1.3,0));k.box(-L-.56,-L-.5,0,2.2,.75,.95);k.box(-L-.56,-L-.5,0,2.2,-.95,-.75);k.box(-L-.58,-L-.5,2.05,2.3,-1,1)})
    // The coffin of white alabaster, a cloth sewn with gold, a small gabled lid.
    k.at({x:1.1},()=>{k.use('marble',[.5,.5,.5],()=>k.box(-.95,.95,0,.3,-1.75,1.75));k.use('skin',[.93,.86,.74],()=>{k.soft(-.65,.65,.3,1.3,-1.35,1.35,.03);k.plate([[-.72,0],[.72,0],[.72,.1],[0,.42],[-.72,.1]].map(([a,b])=>[a,b+1.3]),-1.42,1.42,'z')})
      k.use('gold',()=>{for(const s of [-1,1]){k.box(-.68,.68,.36,.42,s*1.35,s*1.37);k.box(-.68,.68,1.2,1.26,s*1.35,s*1.37);k.box(s*.65,s*.67,.36,.42,-1.36,1.36);k.box(s*.65,s*.67,1.2,1.26,-1.36,1.36);for(let i=0;i<9;i++)k.at({x:s*.655,y:.8,z:-1.12+i*.28,tip:s>0?-90:90},()=>{for(let j=0;j<6;j++)k.at({turn:j*60},()=>k.ball(.055,0,0,.03,6,.012))})}})
      k.use('cloth','#5a1f3a',()=>k.sheet(24,14,(u,v)=>{const z=(u-.5)*1.5,x=(v-.5)*1.9,d=abs(x),y=d<.73?1.75-.44*d+.006*sin(z*30):1.43-(d-.73)*3+.01*sin(z*25);return [d<.73?x:Math.sign(x)*(.745+.02*sin(z*22)),y,-z]},{both:true}));k.use('gold',()=>{for(let i=0;i<5;i++)for(let j=0;j<4;j++)for(const s of [-1,1])k.at({x:s*(.12+j*.17),y:1.768-.44*(.12+j*.17),z:-.6+i*.3,tip:-s*24},()=>k.ball(0,0,0,.035,8,.01))})})
    // Gifts: jars of alabaster, one with the name of Xerxes was found in the ruins, bronze and silver, a chest.
    for(const [x,z,h,s] of [[2.9,2.2,.62,'skin'],[3.1,1.6,.3,'skin'],[2.9,-2.2,.55,'brass'],[2.2,2.35,.4,'silver'],[-2.9,2.2,.7,'terra'],[-2.4,2.4,.5,'terra']])k.at({x,z},()=>k.use(s,s==='skin'?[.9,.82,.68]:s==='terra'?[.75,.4,.24]:[1,1,1],()=>k.lathe(0,0,[[.25*h,0],[.36*h,.08*h],[.5*h*.8,.45*h],[.36*h,.76*h],[.17*h,.86*h],[.25*h,h],[.2*h,h],[.12*h,.86*h]],20)))
    k.at({x:-2.8,z:-2.2},()=>{k.use('pine',[.5,.3,.18],()=>k.soft(-.45,.45,.1,.6,-.3,.3,.02));k.use('gold',()=>{for(const x of [-.4,0,.4])k.box(x-.03,x+.03,.1,.61,-.31,.31)})})
    for(const [x,z] of [[-.9,1.9],[-.9,-1.9],[2.8,0]])k.at({x,z},()=>{k.use('brass',()=>k.lathe(0,0,[[.14,0],[.04,.08],[.025,1],[.05,1.03],[.14,1.1],[.15,1.14],[.04,1.11]],14));flame(k,0,1.12,0,.085);k.lamp(0,1.4,0,[2.1,1.28,.57],{size:.14,reach:8})})
    k.at({x:-L-3.2,y:1.55,z:1.28,turn:90},()=>{k.use('brass',()=>k.lathe(.14,0,[[.02,-.08],[.09,0],[.07,-.01],[0,-.02]],12));flame(k,.14,0,0,.07);k.lamp(.2,.16,0,[2,1.2,.55],{size:.12,reach:7})})
    k.at({x:-1,z:-.6,turn:0},()=>looks.greek(k,next,{dress:'stola',ink:'#3a3346',under:'#4a4256',veil:'#3a3346',beard:false}));k.at({x:-1.1,z:1.35,turn:10},()=>looks.greek(k,next,{dress:'toga',ink:'#d8cbb0',beard:true}))
  })
  // Down to the tomb from the steps in the west, and up to the colonnade: no one knows how people got there.
  k.link([[-22.6,.05,-5],[-16,DEEP+FLOOR,-5]],{inside:true});k.link([[-22.6,.05,7],[-13.2,19.92,7]],{inside:true})
  k.zone('street',{bare:true,sees:[]})
  crowd(k,folk,looks.greek,next,{most:60,near:[20,20]})
  const done=k.done();done.solid=solid;done.start=start;return done
}
