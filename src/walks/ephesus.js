// The Artemision of Ephesus from outside and inside: columns, gable and the image of the goddess from src/castles/artemision.js, whose sources hold here too.
// Walls, curtain, lamps and gifts of the hall are drawn here; nothing of them is known but that there was a curtain, which Pausanias mentions.
import {kit,luck} from './kit.js'
import {carved} from './romans.js'
import {DEEP,along,barred,crowd,flame,hall,looks} from './wonders.js'
import {plots} from './wonderPlots.js'

const {sin,cos,PI,abs}=Math
export const about={id:'ephesus',eye:1.62,pace:2.3,walk:{cell:.28,box:plots.ephesus.box,low:DEEP-5,high:40,figure:{tall:1.72,step:.5,body:.24}}}
const F=[0,0,284],FLOOR=2.72,TOP=20,IN=21.4,BACK=-38.9,SIDE=8.7,WALL=[.86,.8,.69]
export function build({solid,folk,halls}){
  const k=kit({grid:.8}),next=luck(3),start={at:[-76,0,8],to:[-20,13,-3]}
  k.zone('cella',{ambient:[.17,.165,.16],sees:[],cube:.19,bounce:.95,shine:.45})
  hall(k,halls.cella,(kind,c)=>kind===29?['gold',[1,1,1]]:kind===0&&c[0]>.5?['marble',c]:undefined)
  along(k,F,()=>{
    for(let a=BACK;a<IN+1.8;a+=1.5)for(let b=-SIDE;b<SIDE-.1;b+=1.45){const q=.9+next()*.14,d=abs(abs(b+.72)-5)<.8;k.use('marble',d?[.26*q,.33*q,.38*q]:[.68*q,.66*q,.6*q],()=>k.quad([a+.006,FLOOR,b+1.444],[a+1.494,FLOOR,b+1.444],[a+1.494,FLOOR,b+.006],[a+.006,FLOOR,b+.006]))}
    k.use('dark',[.08,.08,.08],()=>k.box(BACK,IN+1.9,FLOOR-.1,FLOOR-.01,-SIDE,SIDE))
    k.use('stone',WALL,()=>{
      for(const s of [-1,1])for(let a=BACK;a<IN-.1;a+=6.03){const q=[[a,FLOOR,s*SIDE],[a+6.03,FLOOR,s*SIDE],[a+6.03,TOP,s*SIDE],[a,TOP,s*SIDE]];s>0?k.quad(...[...q].reverse()):k.quad(...q)}
      k.quad([BACK,FLOOR,SIDE],[BACK,FLOOR,-SIDE],[BACK,TOP,-SIDE],[BACK,TOP,SIDE]);k.wall([IN,SIDE],[IN,-SIDE],FLOOR,TOP,[[SIDE-2.9,SIDE+2.9,FLOOR,16.5]],{deep:1.9,back:false})})
    // Pilasters with painted capitals, a frieze between them, and statues of those who gave gifts.
    for(let i=0;i<10;i++)for(const s of [-1,1]){const a=BACK+3+i*6.03;k.use('marble',[.82,.8,.74],()=>{k.box(a-.55,a+.55,FLOOR,FLOOR+.4,s*SIDE,s*(SIDE-.42));k.box(a-.45,a+.45,FLOOR+.4,15.4,s*SIDE,s*(SIDE-.3));k.box(a-.6,a+.6,15.9,16.15,s*SIDE,s*(SIDE-.5))});k.use('gold',()=>k.box(a-.5,a+.5,15.4,15.55,s*SIDE,s*(SIDE-.36)));k.use('plaster','#3f6596',()=>k.box(a-.5,a+.5,15.55,15.9,s*SIDE,s*(SIDE-.38)))
      if(i<9&&!(i===2)){k.at({x:a+3.01,y:FLOOR,z:s*(SIDE-.8)},()=>{k.use('marble',[.42,.44,.46],()=>{k.soft(-.55,.55,0,1.15,-.5,.5,.03);k.box(-.62,.62,1.15,1.27,-.57,.57)});k.at({y:1.27,turn:s>0?90:-90,size:1.35},()=>carved(k,i%3===1?'#ffffff':'#e6dfcf',i%3===1?'gold':'marble',{dress:i%2?'stola':'toga',seed:i*3+s,arm:i%4===2?'speak':undefined,beard:!(i%2),hair:'#ffffff'}))})}}
    for(const s of [-1,1]){k.use('plaster','#3f6596',()=>k.box(BACK,IN,16.15,17.5,s*SIDE,s*(SIDE-.06),{cut:1.6}));k.use('gold',()=>{for(const y of [16.15,17.5])k.box(BACK,IN,y-.07,y+.07,s*SIDE,s*(SIDE-.14),{cut:1.6});for(let i=0;i<50;i++)k.at({x:BACK+.6+i*1.2,y:16.83,z:s*(SIDE-.06),roll:s>0?-90:90},()=>{for(let j=0;j<6;j++)k.at({turn:j*60},()=>k.ball(.22,0,0,.11,6,.03))})});k.use('plaster','#8c2f2a',()=>k.box(BACK,IN,FLOOR,FLOOR+1.5,s*SIDE,s*(SIDE-.05),{cut:1.6}));k.use('gold',()=>k.box(BACK,IN,FLOOR+1.5,FLOOR+1.58,s*SIDE,s*(SIDE-.1),{cut:1.6}))}
    // The ceiling was of cedar, Pliny says.
    k.use('pine',[.6,.36,.22],()=>{for(let b=-SIDE;b<SIDE-.1;b+=1.243)k.box(BACK,IN,TOP,TOP+.05,b+.01,b+1.233,{skip:'Yxzz',cut:2})});k.use('pine',[.42,.24,.14],()=>{for(let a=BACK+1;a<IN;a+=3.01)k.box(a-.26,a+.26,TOP-.75,TOP,-SIDE,SIDE,{skip:'Y',cut:1.4})})
    k.use('gold',()=>{for(let a=BACK+2.5;a<IN-1;a+=3.01)for(let b=-7.4;b<8;b+=2.47)k.at({x:a,y:TOP-.03,z:b,roll:180},()=>k.lathe(0,0,[[.3,0],[.26,.05],[.1,.03],[.08,.09],[0,.1]],12))})
    // The curtain before the goddess, drawn up towards the roof.
    k.use('cloth','#5a1f3a',()=>{k.sheet(90,10,(u,v)=>{const z=(u-.5)*13.6,f=sin(u*130)*.13;return [-15.9+f*(1-.4*v)+.5*sin(v*PI),14.3+4.9*v-1.1*(1-v)*abs(sin(u*PI*5)),z]},{both:true})});k.use('brass',()=>k.pipe([[-15.9,19.25,-7.4],[-15.9,19.25,7.4]],.09,8))
    k.use('rope',()=>{for(let i=0;i<6;i++){const z=-6.8+i*2.72;k.pipe([[-15.6,14.2,z],[-15.6,19.3,z]],.03,5)}})
    // Bronze leaves of the gate, and the day outside.
    for(const s of [-1,1])k.at({x:IN-.1,z:s*2.95,turn:180+s*8},()=>{k.use('pine',[.5,.28,.17],()=>k.box(0,2.8,FLOOR+.05,16.4,-.07,.07,{cut:1.4}));k.use('brass',()=>{for(let i=0;i<7;i++)for(const q of [-1,1])k.box(.1,2.7,FLOOR+.4+i*2.1,FLOOR+.6+i*2.1,q*.07,q*.1)})})
    k.ghost(()=>k.use('glow',()=>k.sheet(8,20,(u,v)=>[IN+9,FLOOR-2+v*22,(u-.5)*24],{tint:(u,v)=>{const y=v*22-2;return y<.2?[.95,.85,.62]:y<3+.8*sin(u*17)?[.2,.3,.14]:[.6+.03*y,.85+.03*y,1.35]}})))
    k.ghost(()=>k.use('marble',[.6,.58,.54],()=>{for(const s of [-1,1])k.cyl(IN+4,s*4.3,.92,FLOOR,18,20,.8)}))
    k.lamp(IN+.9,FLOOR+7,0,[46,48,54],{size:2.6,reach:60})
    for(const [a,b] of [[-15.6,3.9],[-15.6,-3.9],[-28.4,3.9],[-28.4,-3.9],[0,3.6],[0,-3.6]])k.at({x:a,y:FLOOR,z:b},()=>{k.use('brass',()=>{for(let i=0;i<3;i++){const q=(i+.25)*2*PI/3;k.pipe([[.34*cos(q),0,.34*sin(q)],[.08*cos(q),.9,.08*sin(q)],[.05*cos(q),1.7,.05*sin(q)]],.026,6)}k.lathe(0,0,[[.05,1.65],[.28,1.8],[.31,1.88],[.25,1.86],[0,1.8]],18)});flame(k,0,1.84,0,.24);k.lamp(0,2.3,0,[8,4.8,2.1],{size:.24,reach:14})})
    // Before the image: a table, garlands, jars, and the deer of the goddess in bronze.
    k.at({x:-15.8,y:FLOOR},()=>{k.use('marble',[.8,.77,.7],()=>{k.box(-.5,.5,.85,.97,-1.5,1.5);for(const s of [-1,1])k.box(-.35,.35,0,.85,s*1.15-.12,s*1.15+.12)});for(const [z,r] of [[-1,.1],[-.3,.14],[.5,.1],[1.1,.12]])k.use(r>.11?'gold':'silver',()=>k.lathe(0,z,[[r*.7,.97],[r*.2,1.03],[r,1.12],[r*1.1,1.2],[r*.9,1.19],[0,1.08]],14))})
    const person=(x,z,turn,more)=>k.at({x,y:FLOOR,z,turn},()=>looks.greek(k,next,more))
    person(-14.2,-.6,180,{dress:'toga',ink:'#5a1f4a',edge:'#d9aa4a',beard:false,hair:'#3b2618',arm:'speak'});person(-13.2,1.6,175,{dress:'stola',ink:'#ece2cb',under:'#ece2cb',veil:undefined});person(-12.6,2.6,190,{dress:'stola',ink:'#ddd2b8',veil:'#d8cdb8'});person(-5,-2.4,170);person(-4,-3.2,200);person(6,3,178);person(12,-4.4,20);person(-27,6.2,100);person(2,6,250)
    k.link([[IN+2.4,FLOOR-DEEP,0],[IN-3.4,FLOOR,0]],{inside:true})
  },DEEP)
  k.zone('street',{bare:true,sees:[]})
  crowd(k,folk,looks.greek,next,{most:66,near:[-60,-15],spare:f=>abs(f.x)<20&&abs(f.z)<8})
  const done=k.done();done.solid=[...solid,barred(F,[IN-2.1,IN+.2,FLOOR,FLOOR+6,-3,3])];done.start=start;return done
}
