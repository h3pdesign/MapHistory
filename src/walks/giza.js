// The plateau of Giza around 2470 BCE: pyramids, temples and Sphinx from src/castles/giza.js, whose sources hold here too. The Grand Gallery and the King's
// Chamber have the measures of Flinders Petrie (1883); lamps and people are invented.
import {kit,luck} from './kit.js'
import {DEEP,crowd,flame,looks,torch,towards} from './wonders.js'
import {plots} from './wonderPlots.js'

const {PI,cos,sin}=Math
export const about={id:'giza',eye:1.62,pace:2.3,exposure:1.25,walk:{cell:.35,box:plots.giza.box,low:DEEP-5,high:60,figure:{tall:1.72,step:.45,body:.24}}}
const X=75.8,LOW=-391.6,STEP=-347.7,END=-346.15,UP=42.95,SLOPE=.4938,LIME=[.66,.58,.44],RED=[.36,.2,.155]
const way=z=>z<STEP?UP-.9+(z-STEP)*SLOPE:UP

export function build({solid,folk}){
  const k=kit({grid:.55}),next=luck(11),start={at:[438,-40,58],to:[408,-29,78]}
  k.zone('gallery',{ambient:[.085,.075,.062],sees:[],cube:.11,bounce:.95,shine:.25})
  // Half the section: floor, ramp at the side, wall and seven corbels, each a hand's breadth further in.
  const half=[[0,0],[.525,0],[.525,.61],[1.03,.61],[1.03,2.29]];for(let i=0;i<7;i++){const a=1.03-.0725*(i+1),b=2.29+i*.86;half.push([a,b],[a,i<6?b+.86:8.6])}half.push([0,8.6])
  const P=(a,h,z)=>[X+a,way(z)+h+DEEP,z]
  for(let n=0;n<22;n++){
    const z0=LOW+(STEP-LOW)*n/22,z1=LOW+(STEP-LOW)*(n+1)/22-1e-6,c=P(0,1.4,(z0+z1)/2)
    for(const s of [-1,1])for(let i=0;i<half.length-1;i++){const [a,b]=half[i],[d,e]=half[i+1],q=.93+.14*((n*7+i*5+s+1)%5)/4;k.use(i?'limestone':'pine',i?LIME.map(v=>v*q):[.46,.38,.28],()=>towards(k,c,P(s*a,b,z0),P(s*a,b,z1),P(s*d,e,z1),P(s*d,e,z0)))}
    // Slots cut in the ramps, perhaps for beams that held the stones which were to close the way; bars across the wooden floor.
    for(const s of [-1,1])k.use('dark',[.05,.045,.04],()=>towards(k,P(s*.8,3,z0),P(s*.72,.612,z0+.8),P(s*1.02,.612,z0+.8),P(s*1.02,.612,z0+1.3),P(s*.72,.612,z0+1.3)))
    k.use('pine',[.4,.3,.2],()=>{for(let j=0;j<4;j++){const z=z0+j*.5;k.at({x:X,y:way(z)+DEEP,z},()=>k.box(-.5,.5,-.02,.045,-.03,.03))}})
  }
  // The great step at the top, the end walls and the low passage.
  k.use('limestone',LIME,()=>{const c=P(0,1.4,STEP+.4);towards(k,P(0,1,STEP-1),[X-1.03,UP-.9+DEEP,STEP],[X+1.03,UP-.9+DEEP,STEP],[X+1.03,UP+DEEP,STEP],[X-1.03,UP+DEEP,STEP]);towards(k,c,P(-1.03,0,STEP),P(1.03,0,STEP),P(1.03,0,END),P(-1.03,0,END))
    const wide=h=>h<2.29?1.03:1.03-.0725*Math.min(7,Math.floor((h-2.29)/.86)+1)
    for(const s of [-1,1])for(let i=4;i<half.length-1;i++){const [a,b]=half[i],[d,e]=half[i+1],lift=i===4?0:b;towards(k,c,P(s*a,lift,STEP),P(s*a,lift,END),P(s*d,e,END),P(s*d,e,STEP))}
    for(const s of [-1,1])towards(k,c,P(s*1.03,0,STEP),P(s*1.03,0,END),P(s*1.03,2.29,END),P(s*1.03,2.29,STEP))
    for(const [z,y] of [[END,0],[LOW,0]])for(let h=0;h<8.6;h+=.43){const w=wide(h+.01);for(const s of h<1.1?[-1,1]:[0])towards(k,P(0,2,(LOW+END)/2),[X+(s?s*.525:-w),way(z)+y+h+DEEP,z],[X+(s?s*1.03:w),way(z)+y+h+DEEP,z],[X+(s?s*1.03:w),way(z)+y+Math.min(8.6,h+.43)+DEEP,z],[X+(s?s*.525:-w),way(z)+y+Math.min(8.6,h+.43)+DEEP,z])}
    for(const [z,d] of [[END,2.2],[LOW,-3]]){const y=way(z)+DEEP,q=[X,y+.6,z+d/2],drop=d<0?d*SLOPE:0;for(const [a,b,e,f] of [[-.525,0,.525,0],[-.525,1.2,.525,1.2],[-.525,0,-.525,1.2],[.525,0,.525,1.2]])towards(k,q,[X+a,y+b,z],[X+e,y+f,z],[X+e,y+f+drop,z+d],[X+a,y+b+drop,z+d])}})
  const light=(a,h,z,power=2.4)=>{const p=P(a,h,z);k.at({x:p[0],y:p[1],z:p[2]},()=>{k.use('terra',()=>k.lathe(0,0,[[.05,0],[.11,.03],[.12,.05],[.02,.035]],12));flame(k,.02,.05,0,.05);k.lamp(0,.22,0,[power,power*.6,power*.27],{size:.1,reach:9})})}
  for(let i=0;i<8;i++)light(i%2?.85:-.85,.61,LOW+2.5+i*5.6)
  light(.8,.0,END-.35,2)
  const person=(a,z,turn,more)=>{const p=P(a,0,z);k.at({x:p[0],y:p[1],z:p[2],turn},()=>looks.egyptian(k,next,more))}
  for(const [a,z,t] of [[-.79,-383,0],[.79,-369,180],[-.79,-355.5,-60]]){const p=P(a,.61,z);k.at({x:p[0],y:p[1],z:p[2],turn:t},()=>looks.egyptian(k,next,{woman:false}))}
  
  // ------------------------------------------------------------------ The King's Chamber: 10.47 by 5.23 metres, 5.84 high, all of red granite from Aswan
  const A=X-9.94,B=X+.53,C=-339.9,D=C+5.235,H=5.84
  k.zone('chamber',{ambient:[.1,.085,.075],sees:[],cube:.09,bounce:.95,shine:.35})
  k.at({y:UP+DEEP},()=>{
    const c=[(A+B)/2,2,(C+D)/2],tone=()=>{const q=.82+next()*.36;return RED.map(v=>v*q)},rows=5,h=H/rows
    // Five courses of blocks; the door is under the second in the north, at the eastern end.
    const course=(a,b,side)=>{for(let r=0;r<rows;r++){let u=a-next()*1.2;while(u<b){const w=1.5+next()*1.9,p=Math.max(a,u)+.004,q=Math.min(b,u+w)-.004;u+=w;if(q-p<.03)continue;const parts=side==='n'&&r===0&&q>B-1.05?[[p,Math.min(q,B-1.05),0,h],[Math.max(p,B-1.05),q,1.11,h]]:[[p,q,0,h]];const ink=tone();for(const [e,f,y0,y1] of parts)if(f-e>.01)k.use('terra',ink,()=>{const Q=(t,y)=>side==='n'?[t,y,C]:side==='s'?[t,y,D]:side==='w'?[A,y,t]:[B,y,t];towards(k,c,Q(e,r*h+y0+.003),Q(f,r*h+y0+.003),Q(f,r*h+y1-.003),Q(e,r*h+y1-.003))})}}}
    course(A,B,'n');course(A,B,'s');course(C,D,'w');course(C,D,'e')
    k.use('dark',[.03,.025,.022],()=>{k.box(A-.02,B+.02,-.02,H+.02,C-.02,C-.008,{skip:''});k.box(A-.02,B+.02,-.02,H+.02,D+.008,D+.02)})
    // Nine beams of up to forty tonnes lie across.
    for(let i=0;i<9;i++)k.use('terra',tone(),()=>towards(k,c,[A+i*1.1634+.005,H,C],[A+(i+1)*1.1634-.005,H,C],[A+(i+1)*1.1634-.005,H,D],[A+i*1.1634+.005,H,D]))
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)k.use('terra',tone(),()=>towards(k,c,[A+i*1.309+.004,0,C+j*1.745+.004],[A+(i+1)*1.309-.004,0,C+j*1.745+.004],[A+(i+1)*1.309-.004,0,C+(j+1)*1.745-.004],[A+i*1.309+.004,0,C+(j+1)*1.745-.004]))
    k.use('terra',RED,()=>{const q=[B-.525,.5,C-1];for(const [a,b,e,f] of [[-1.05,0,0,0],[-1.05,1.11,0,1.11],[-1.05,0,-1.05,1.11],[0,0,0,1.11]])towards(k,q,[B+a,b,C],[B+e,f,C],[B+e,f,C-2],[B+a,b,C-2])})
    // The two narrow shafts.
    k.use('dark',[.01,.01,.01],()=>{for(const [z,s] of [[C+.004,1],[D-.004,-1]])towards(k,c,[B-2.9,.95,z],[B-2.69,.95,z],[B-2.69,1.1,z],[B-2.9,1.1,z])})
    // The coffer, of one block, without lid and inscription; its corner was broken later.
    k.use('terra',RED.map(v=>v*.62),()=>k.at({x:A+2.1,z:(C+D)/2},()=>{k.box(-.494,.494,0,.17,-1.138,1.138);for(const s of [-1,1]){k.box(s*.494,s*.34,.17,1.05,-1.138,1.138);k.box(-.34,.34,.17,1.05,s*1.138,s*.99)}}))
    for(const [x,z] of [[A+.6,C+.6],[A+.6,D-.6],[A+6.2,D-.35],[A+6.4,C+.35]])k.at({x,z},()=>{k.use('terra',[.7,.45,.28],()=>k.lathe(0,0,[[.1,0],[.05,.1],[.04,.7],[.13,.82],[.14,.86],[.03,.84]],14));flame(k,0,.85,0,.07);k.lamp(0,1.1,0,[3.4,2,.9],{size:.13,reach:9})})
    for(const [x,z,t,m] of [[A+3.6,C+1.7,0,{arm:'speak'}],[A+4.5,D-1.1,160,{}],[A+5.2,C+1,200,{woman:true}]])k.at({x,z,turn:t+(x>A+4?0:180)},()=>looks.egyptian(k,next,m))
  })
  k.link([[X,UP+DEEP,END-.45],[B-.6,UP+DEEP,C+.9]],{inside:true})
  // ------------------------------------------------------------------ Outside. A short way from the Sphinx to the north side of the Great Pyramid.
  const level=(x,z)=>{let y=-1e9;const {position:p}=solid.at(-1);let d=1e9;for(let i=0;i<p.length;i+=3){const e=(p[i]-x)**2+(p[i+2]-z)**2;if(e<d){d=e;y=p[i+1]}}return y}
  k.link([[433,-40,46],[216,level(216,-488),-488]],{inside:true})
  // Into the pyramid one goes over the wall around it, to the entrance 17 metres up.
  k.link([[X,level(X,-483),-483],[X,way(LOW+1.6)+DEEP,LOW+1.6]],{inside:true})
  k.zone('street',{bare:true,sees:[]})
  // Before the two doors of the valley temple lay pairs of sphinxes, some eight metres long; only their places are known. Doors of cedar, slabs of the quay.
  const sphinx=(x,z)=>k.at({x,y:level(x,z)-.06,z},()=>{
    k.use('limestone',LIME.map(v=>v*1.06),()=>{k.box(-4,4,0,.95,-1.15,1.15);k.box(-4.12,4.12,0,.3,-1.27,1.27)})
    k.use('limestone',LIME.map(v=>v*1.2),()=>{
      k.pipe([[-3.3,1.62,0],[-2.2,1.85,0],[-.6,1.75,0],[.7,1.95,0],[1.35,2.35,0]],t=>.62+.16*sin(t*PI*2+4.9)**2,18,{round:.3})
      for(const q of [-1,1]){k.soft(1,3.75,.95,1.5,q*.68-.27,q*.68+.27,.16);k.ball(1.15,1.75,q*.55,.55,14,.72);k.ball(-2.35,1.55,q*.62,.78,16,.68);k.soft(-3,-1.2,.95,1.35,q*.95-.22,q*.95+.22,.14)}
      k.pipe([[-3.75,1.5,.2],[-3.6,1.1,.75],[-2.6,1.05,1.02],[-1.4,1.08,1.05]],t=>.1,8,{round:.25})
      k.pipe([[1.3,2.1,0],[1.42,2.9,0]],.42,14);k.ball(1.62,3.15,0,.42,20,.52);k.ball(1.98,3.08,0,.08,8,.13);for(const q of [-1,1]){k.ball(1.9,3.24,q*.15,.065,8,.035);k.soft(1.5,1.62,3,3.22,q*.44-.05,q*.44+.05,.03)}k.soft(1.94,2.02,2.84,2.89,-.13,.13,.02)
    })
    // The royal headcloth in folds, and the cobra on the brow
    k.use('limestone',LIME.map(v=>v*1.1),()=>{k.sheet(44,12,(u,v)=>{const a=(-.5+u)*2*PI*.76,w=v*v*.34,r=.5+w+.014*sin(v*70);return [1.5-r*cos(a)*.92,3.62-1.35*v-.0*u,r*sin(a)*.96]},{both:true});k.ball(1.5,3.42,0,.49,18,.28);for(const q of [-1,1])k.soft(1.72,1.95,2.05,2.85,q*.5-.15,q*.5+.15,.14);k.pipe([[1.94,3.5,0],[2.05,3.6,0],[2.0,3.78,0]],.045,7,{round:.05});k.soft(1.9,2.04,2.5,2.8,-.09,.09,.04)})
  })
  for(const z of [128,153.5])for(const q of [-1,1])sphinx(487.6,z+q*3.1)
  for(const [x,z,y,w,h] of [[481.3,128,-39.9,3.3,6.1],[481.3,153.5,-39.9,3.3,6.1],[483.35,71.5,-39.7,2.9,4.5],[483.35,103.7,-39.7,2.9,4.5]])k.at({x:x+.1,y,z,turn:90},()=>{
    for(const q of [-1,1]){const a=q<0?-w/2:.02,b=q<0?-.02:w/2;k.use('pine',[.62,.36,.2],()=>{k.box(a,b,0,h,-.12,0);for(let i=0;i<5;i++){const u=.35+i*(h-.7)/4;k.box(a+.03,b-.03,u-.09,u+.09,0,.05)}});k.use('brass',[.8,.62,.5],()=>{for(const u of [.35,h/2,h-.35])for(let i=0;i<4;i++)k.ball(a+.16+i*(b-a-.32)/3,u,.055,.035,7)})}
    k.use('pine',[.5,.3,.18],()=>k.box(-.5,.5,h*.42,h*.42+.1,.05,.13))
  })
  const quay=level(486,140);k.use('limestone',()=>{for(let i=0;i<9;i++)for(let j=0;j<32;j++){const q=.9+next()*.25,x=482.4+i*1.25,z=118.4+j*1.4+(i%2)*.7;k.use('limestone',LIME.map(v=>v*q),()=>k.box(x+.02,x+1.23,quay-.5,quay+.03+next()*.012,z+.02,z+1.38,{cut:3}))}})
  // Jars and baskets brought by boat for the king
  for(const [x,z,r] of [[489.5,137,.24],[490.1,137.3,.22],[489.8,137.9,.25],[490.6,136.8,.2],[489.2,138.4,.21]])k.use('terra',[.62,.36,.22],()=>k.lathe(x,z,[[r*.6,quay],[r*.6,quay+.08],[r*.4,quay+.1],[r,quay+r*1.5],[r*.95,quay+r*2.1],[r*.5,quay+r*2.9],[r*.58,quay+r*3.2],[0,quay+r*3.1]],18))
  const folk_=[...folk];for(const [x,z] of [[495,104],[491,121],[498,92],[488,128],[486,140],[431,57],[428.5,60],[458,50],[424,76],[421,83],[405,62],[396,60],[433,95],[500,78],[497,70],[186,-512],[192,-520],[178,-498],[150,-486],[120,-484],[88,-488],[71,-490],[66,-487],[150,-496],[207,-470],[203,-489],[210,-478]])folk_.push({x:x+next()*2,y:x>390&&x<460&&z<100?-40:level(x,z),z:z+next()*2,turn:next()*360})
  crowd(k,folk_,looks.egyptian,next,{most:60,near:[440,80]})
  const done=k.done();done.solid=solid;done.start=start;return done
}
