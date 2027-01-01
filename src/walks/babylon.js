// The Hanging Gardens of Babylon as Diodorus describes them, from src/castles/babylongardens.js. No trace of them has been found, so all of this is a picture of
// the ancient text. The gallery below the trees follows his words: walls of brick, a ceiling of stone beams, reed with bitumen, brick and lead above.
import {kit,luck} from './kit.js'
import {DEEP,crowd,looks,torch} from './wonders.js'
import {plots} from './wonderPlots.js'

const {sin,cos,PI,abs}=Math
export const about={id:'babylon',eye:1.62,pace:2.3,walk:{cell:.28,box:plots.babylon.box,low:DEEP-5,high:60,figure:{tall:1.72,step:.62,body:.24}}}
const X=-47.7,Z=-22.9,FLOOR=.6,MUD=[1,.97,.9]
export function build({solid,folk}){
  const k=kit({grid:.6}),next=luck(6),start={at:[-88,0,-5],to:[20,14,-5]}
  k.zone('gallery',{ambient:[.15,.14,.12],sees:[],cube:.1,bounce:.95,shine:.25})
  // Along x, 31 metres; its arches open to the court in the south.
  k.at({x:X,y:DEEP+FLOOR,z:Z},()=>{
    const A=-15.4,B=15.4,W=2.15,H=3.35,bays=[-13.2,-8.8,-4.4,0,4.4,8.8,13.2]
    k.use('mudbrick',MUD,()=>{
      k.wall([B,-W],[A,-W],0,H);k.wall([A,-W],[A,W],0,H);k.wall([B,W],[B,-W],0,H)
      k.wall([A,W],[B,W],0,H,bays.map(c=>[c-A-.95,c-A+.95,0,2.5]),{deep:1.7,back:false})
      // Round heads within the openings.
      for(const c of bays)for(const s of [-1,1])k.plate([[s*.95,2.5],...Array.from({length:7},(_,i)=>{const a=PI/2*i/6;return [s*.95*cos(a),1.55+.95*sin(a)]}).reverse()].map(([a,b])=>[c+a,b]).sort(()=>0)[s>0?'slice':'reverse'](),W,W+1.7,'z')})
    k.use('mudbrick',[.72,.68,.62],()=>k.quad([A,0,W+1.7],[B,0,W+1.7],[B,0,-W],[A,0,-W],{cut:.7}))
    // Stone beams, sixteen feet long and four wide, and the dark seam of reed and bitumen between them.
    for(let i=0;i<25;i++){const q=.85+next()*.25;k.use('limestone',[.66*q,.6*q,.48*q],()=>k.box(A+i*1.232+.012,A+(i+1)*1.232-.012,H-.02,H+.3,-W,W,{skip:'Yxzz'}))}k.use('dark',[.02,.018,.015],()=>k.quad([A,H+.05,-W],[B,H+.05,-W],[B,H+.05,W],[A,H+.05,W]))
    k.use('leaves',[.5,.5,.2],()=>{for(let i=0;i<14;i++){const c=bays[i%7]+(next()-.5)*1.5;k.pipe([[c,2.45,W+1.6],[c+.1,2.1,W+1.66],[c-.05,1.7+next()*.5,W+1.62]],t=>.05*(1-t)+.01,5)}})
    for(const c of bays){k.ghost(()=>k.use('glow',()=>k.sheet(4,10,(u,v)=>[c-2.1+4.2*u,2.6*v,W+2.1].map((q,i)=>i===0?2*c-q:q),{tint:(u,v)=>v<.16?[1.1,.95,.65]:v<.6+.12*sin(u*9+c)?[.25,.42,.13]:[.75,1,1.4]})));k.lamp(c,1.5,W+1.2,[10,9.6,8.6],{size:.9,reach:12})}
    for(const x of [-11,-2.2,6.6])k.at({x,y:1.9,z:-W,turn:-90},()=>torch(k,{power:2.2,reach:7}))
    // Jars, baskets of earth, young palms waiting to be planted.
    for(const [x,h] of [[-14.6,1],[-13.9,.8],[-13.2,1.1],[-6.4,.9],[-5.7,1.05],[3.2,.95],[3.9,.75]])k.at({x,z:-W+.45},()=>k.use('terra',[.82,.6,.42],()=>k.lathe(0,0,[[.1*h,0],[.3*h,.35*h],[.33*h,.6*h],[.2*h,.85*h],[.22*h,.95*h],[.18*h,.95*h],[.14*h,.8*h]],18)))
    for(const x of [-9.6,-8.9])k.at({x,z:-W+.5},()=>{k.use('rope',()=>k.lathe(0,0,[[.24,0],[.33,.4],[.3,.4],[.26,.32]],14));k.use('leather','#4a3626',()=>k.ball(0,.33,0,.27,10,.1));k.use('pine',[.5,.38,.28],()=>k.cyl(0,0,.05,.35,.8,8,.035));k.use('leaves',[.9,1.1,.5],()=>{for(let i=0;i<9;i++){const a=i/9*2*PI;k.pipe([[0,.78,0],[.25*cos(a),1.25,.25*sin(a)],[.62*cos(a),1.25-.1*(i%3),.62*sin(a)]],t=>.028*(1-t)+.006,4,{round:.2})}})})
    // A water screw lifts from a basin to a channel; Strabo writes of them, whether Babylon had them is disputed.
    k.at({x:11.4,z:-.75},()=>{
      k.use('limestone',[.6,.55,.45],()=>{for(const [a,b,c,d] of [[-5.3,-3.1,-.75,-.6],[-5.3,-3.1,.6,.75],[-5.3,-5.15,-.6,.6],[-3.25,-3.1,-.6,.6]])k.box(a,b,0,.55,c,d);k.box(.9,3.9,2.05,2.15,-.35,.35);for(const s of [-1,1])k.box(.9,3.9,2.15,2.35,s*.35-.05,s*.35+.05);for(const x of [1.3,3.3])k.box(x-.15,x+.15,0,2.05,-.25,.25)})
      k.use('marble',[.1,.2,.22],()=>{k.quad([-5.15,.42,.6],[-3.25,.42,.6],[-3.25,.42,-.6],[-5.15,.42,-.6]);k.quad([.9,2.28,.3],[3.9,2.28,.3],[3.9,2.28,-.3],[.9,2.28,-.3])})
      k.at({x:-4.1,y:.3,tip:24},()=>{k.use('pine',[.66,.48,.32],()=>{for(let i=0;i<10;i++){const a=i/10*2*PI;if(sin(a)>.55)continue;k.at({roll:-a/PI*180+90},()=>k.box(0,5.6,.37,.41,-.115,.115))}k.at({},()=>k.pipe([[-.2,0,0],[6.3,0,0]],.07,8))});k.use('pine',[.82,.62,.4],()=>k.sheet(110,2,(u,v)=>{const a=u*9*2*PI,r=.07+.29*v;return [.1+5.4*u,r*cos(a),r*sin(a)]},{both:true}));k.use('brass',()=>{for(const x of [.05,1.9,3.7,5.5])k.pipe(Array.from({length:17},(_,i)=>{const a=-.3+i/16*(PI+.6);return [x,-.42*sin(a),.42*cos(a)]}),.02,5,{caps:false})});k.use('pine',()=>{for(let i=0;i<4;i++){const a=i*PI/2;k.pipe([[6,0,0],[6,.5*cos(a),.5*sin(a)]],.03,6)}})})
      k.at({x:1.9,z:1.3,turn:80},()=>looks.babylonian(k,next,{dress:'tunic',arm:'speak',ink:'#c9ae80'}))})
    for(const [x,z,t,m] of [[-9.2,-.4,70,{dress:'tunic'}],[-3.4,.6,180,{dress:'stola',beard:true,ink:'#2f4f80'}],[-4.6,.9,10,{}],[5.6,-.9,20,{dress:'tunic'}]])k.at({x,z,turn:t},()=>looks.babylonian(k,next,m))
    k.link([[0,-DEEP,4.9],[0,0,.9]],{inside:true})
  })
  k.zone('street',{bare:true,sees:[]})
  const more=[...folk];for(let i=0;i<14;i++)more.push({x:-82+next()*60,y:FLOOR,z:-5+(next()<.5?-1:1)*(6.3+next()*1.3),turn:next()*360})
  crowd(k,more,looks.babylonian,next,{most:60,near:[-60,-5]})
  const done=k.done();done.solid=solid;done.start=start;return done
}
