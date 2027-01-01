// The sanctuary of Olympia and the temple of Zeus from inside. Walls, throne and god come from src/castles/olympiazeus.js, whose sources hold here too;
// columns, floor, ceiling, light, shields and lamps of the hall are drawn finer here.
import {kit,luck,lerp} from './kit.js'
import {bowl} from './decor.js'
import {DEEP,along,barred,crowd,flame,hall,looks} from './wonders.js'
import {plots} from './wonderPlots.js'

const {sin,cos,PI,abs,min,max,round,floor}=Math
export const about={id:'olympia',eye:1.62,pace:2.3,walk:{cell:.25,box:plots.olympia.box,low:DEEP-5,high:60,figure:{tall:1.72,step:.55,body:.24}}}
const F=[0,0,83],FLOOR=2.6,UP=10.93,TOP=16.38,IN=17.2,BACK=-18.2,SIDE=6.75,ROW=4.25,places=Array.from({length:7},(_,i)=>BACK+4.2+i*4.35)
const wall=[.86,.82,.72]

/** A Doric column with sharp flutes: r at the foot, top at the neck. */
export function doric(k,x,z,y0,y1,r,top,ink=wall,n=20){
  const cap=r*.95,y2=y1-cap
  k.use('plaster',ink,()=>{
    k.sheet(n*4,max(3,round((y2-y0)/.8)),(u,v)=>{const a=u*2*PI,q=lerp(r,top,v+.06*sin(v*PI)),c=abs((u*n%1)-.5)*2,w=q*(1-.055*(1-c*c)*(v>.985?0:1));return [x+w*cos(a),lerp(y0,y2,v),z-w*sin(a)]})
    k.lathe(x,z,[[top,y2],[top*1.03,y2+cap*.05],[top*1.01,y2+cap*.08],[top*1.06,y2+cap*.12],[top*1.34,y2+cap*.4],[top*1.5,y2+cap*.52],[top*1.48,y2+cap*.56]],28)
    k.box(x-top*1.56,x+top*1.56,y2+cap*.56,y1,z-top*1.56,z+top*1.56)
  })
}
/** Winding steps around a post, up by `high` from angle `from`. */
export function winding(k,r,high,{from=0,turns=2,surface='pine',ink,rise=.19}={}){
  const n=round(high/rise),step=turns*360/n
  k.use(surface,ink,()=>{k.cyl(0,0,.09,0,high+1,10);for(let i=0;i<n;i++)k.at({turn:from+i*step},()=>{const a=step*.62*PI/180,y=(i+1)*high/n;k.plate([[.06,-.03],[r*cos(a),-r*sin(a)],[r*cos(a),r*sin(a)],[.06,.03]],y-.06,y)})})
  return Array.from({length:n+1},(_,i)=>{const a=(from+i*step)*PI/180;return [r*.62*cos(a),i*high/n,-r*.62*sin(a)]})
}

export function build({solid,folk,halls}){
  const k=kit({grid:.55}),next=luck(7),start={at:[74.5,0,1],to:[0,11,0]}
  k.zone('naos',{ambient:[.17,.16,.15],sees:[],cube:.16,bounce:.95,shine:.5,sun:{to:[.944,.31,-.11],power:[3.4,2.9,2.1]}})
  const old=(u,v,r)=>abs(abs(v)-ROW)<r&&places.some(a=>abs(a-u)<r)
  hall(k,halls.naos,(kind,c,[u,y,v])=>{
    if(old(u,v,y<9.9?1.15:.78)&&(y<9.95||y>10.92))return null
    if(kind===5&&y>10.6&&y<10.9)return null
    if(kind===16)return ['marble',[.035,.03,.016]]
    if(kind===5)return c[0]<.1?['oak',[.16,.1,.07]]:['pine',c.map(q=>min(1,q*1.9))]
    if(kind===0&&c[0]>.8&&c[2]<.65&&u<-2)return ['skin',[.88,.71,.49]]
    if(kind===0&&c[2]<.08)return ['marble',[.05,.05,.056]]
  })
  along(k,F,()=>{
    // Slabs of the floor, blue-black before the god, where the oil lay.
    for(let a=BACK;a<IN+1.3;a+=1.24)for(let b=-SIDE;b<SIDE-.01;b+=1.35){const q=.9+next()*.12,dark=abs(b+.67)<3.5&&a<2.9&&a>-4.6;k.use('marble',dark?[.075*q,.078*q,.09*q]:[.62*q,.58*q,.5*q],()=>k.quad([a+.006,FLOOR,b+1.344],[a+1.234,FLOOR,b+1.344],[a+1.234,FLOOR,b+.006],[a+.006,FLOOR,b+.006]))}
    k.use('dark',[.09,.08,.07],()=>k.box(BACK-.2,IN+1.4,FLOOR-.1,FLOOR-.008,-SIDE,SIDE))
    for(const a of places)for(const s of [-1,1]){doric(k,a,s*ROW,FLOOR,FLOOR+7.4,.72,.56);doric(k,a,s*ROW,UP-.03,TOP-.1,.5,.4)}
    // Galleries of wood between columns and walls, with a rail, and the winding stair.
    k.use('pine',[.75,.55,.36],()=>{for(const s of [-1,1]){const end=s>0?14.1:16.4;for(let b=0;b<6;b++)k.box(-17.3,end,UP-.26,UP,s*(4.87+b*.315),s*(4.87+b*.315+.307),{cut:1.6});k.box(-17.3,16.4,UP+.86,UP+.96,s*ROW-.06,s*ROW+.06,{cut:1.6});k.box(-17.3,16.4,UP+.4,UP+.46,s*ROW-.03,s*ROW+.03,{cut:1.6});for(let a=-17;a<16.4;a+=.72)k.box(a,a+.05,UP,UP+.88,s*ROW-.025,s*ROW+.025)}k.box(14.05,14.1,UP,UP+.95,4.9,5.15)})
    k.at({x:15.25,y:FLOOR,z:5.72},()=>{const way=winding(k,.95,UP-FLOOR,{from:180,turns:-3,surface:'pine',ink:[.6,.42,.27]});k.link([[-1.35,0,0],...way.slice(2),[-1.5,UP-FLOOR,.1]])})
    // The ceiling: boards over the beams of the model.
    k.use('pine',[.5,.34,.2],()=>{for(let b=-7;b<6.9;b+=.5)k.box(-18.3,17.3,TOP+.56,TOP+.62,b,b+.485,{skip:'Yxzz',cut:1.4})})
    k.use('plaster',wall,()=>{for(const s of [-1,1])k.box(-17.3,17,TOP-.1,TOP+.15,s*ROW-.5,s*ROW+.5)})
    // Bronze leaves of the door, open, and the morning outside.
    for(const s of [-1,1])k.at({x:IN-.72,z:s*2.5,turn:180+s*12},()=>{k.use('brass',[.62,.46,.3],()=>k.box(0,2.3,FLOOR+.04,FLOOR+8.9,-.05,.05));k.use('gold',()=>{for(let i=0;i<5;i++)for(const q of [-1,1]){k.box(.12,2.18,FLOOR+.3+i*1.75,FLOOR+.42+i*1.75,q*.05,q*.075);for(let j=0;j<6;j++)k.at({x:.28+j*.35,y:FLOOR+.36+i*1.75,z:q*.075,roll:q*90},()=>k.ball(0,0,0,.05,8,.03))}})})
    k.ghost(()=>{k.use('glow',()=>k.sheet(8,24,(u,v)=>[23.5,FLOOR-1.2+v*13,4.6-u*9.2].map((c,i)=>i===2?-c:c),{tint:(u,v)=>{const y=v*13-1.2;return y<.5?[1.05,.92,.68]:y<2.6+.6*sin(u*19)?[.2,.29,.13]:[.62+.03*y,.86+.03*y,1.3]}}))
      k.use('plaster',[.5,.48,.44],()=>{for(const s of [-1,1])k.cyl(22.6,s*2.6,1,FLOOR,FLOOR+10,18,.8)})})
    k.lamp(IN+1,FLOOR+5,0,[26,27,30],{size:2,reach:40})
    for(const [a,s] of [[-5,1],[-5,-1],[7.9,1],[7.9,-1]])k.at({x:a,y:TOP+.3,z:s*2.7},()=>{k.use('brass',()=>{for(let i=0;i<3;i++){const q=i*2*PI/3;k.pipe([[0,0,0],[0,-5.6,0],[.3*cos(q),-6.1,.3*sin(q)]],.012,4,{caps:false})}});k.at({y:-6},()=>bowl(k,.34,{drop:.1,power:5,reach:13}))})
    // Lights before the base.
    for(const s of [-1,1])k.at({x:-3.7,y:FLOOR,z:s*3.35},()=>{k.use('brass',()=>{for(let i=0;i<3;i++){const q=(i+.25)*2*PI/3;k.pipe([[.3*cos(q),0,.3*sin(q)],[.07*cos(q),.8,.07*sin(q)],[.05*cos(q),1.45,.05*sin(q)]],.022,6)}k.lathe(0,0,[[.05,1.4],[.24,1.55],[.27,1.62],[.22,1.6],[0,1.56]],18)});flame(k,0,1.58,0,.2);k.lamp(0,2,0,[5,2.9,1.2],{size:.2,reach:10})})
    // The shields for the race in armour were kept in this temple; Pausanias counted twenty-five.
    for(let i=0;i<25;i++){const s=i%2?1:-1,a=-15+(i>>1)*2.42;if(i===24)continue;k.at({x:a,y:FLOOR+3.3,z:s*(SIDE-.05),turn:s>0?180:0,roll:90},()=>{k.use('brass',[.95,.8,.6],()=>k.lathe(0,0,[[.46,0],[.47,.025],[.4,.035],[.36,.09],[.2,.14],[0,.16]],26));k.use('paint',['#8c2f2a','#23406e','#1f1c1a'][i%3],()=>k.lathe(0,0,[[.2,.143],[.13,.162],[.12,.163]],20))})}
    // A table with wreaths, and gifts along the walls.
    k.at({x:9,y:FLOOR,z:-3.1},()=>{k.use('skin',[.9,.8,.62],()=>{k.box(-.8,.8,.8,.86,-.4,.4);for(const x of [-.7,.7])for(const z of [-.32,.32])k.cyl(x,z,.035,0,.8,10,.05)});k.use('gold',()=>k.box(-.82,.82,.86,.875,-.42,.42));k.use('leaves',[.8,1,.7],()=>{for(const [x,z] of [[-.5,0],[0,.05],[.5,-.04]])for(let i=0;i<22;i++){const a=i/22*2*PI;k.ball(x+.17*cos(a),.9+.015*(i%3),z+.17*sin(a),.035,5,.018)}})})
    for(const [a,s,h] of [[3.6,1,1.25],[-1,-1,1.1],[11.9,-1,1.3]])k.at({x:a,y:FLOOR,z:s*(SIDE-.5)},()=>k.use('terra',[.82,.5,.3],()=>{k.lathe(0,0,[[.1,0],[.16,.04],[.1,.12],[.3,h*.5],[.33,h*.68],[.14,h*.86],[.13,h*.93],[.2,h],[.17,h],[.1,h*.94]],20);k.use('paint','#1b1715',()=>k.lathe(0,0,[[.312,h*.51],[.345,h*.69]],20))}))
    const person=(x,z,turn,more,look=looks.greek)=>k.at({x,y:FLOOR,z,turn},()=>look(k,next,more))
    person(-3.9,-.3,180,{dress:'toga',ink:'#efe8d6',edge:'#8a3f30',beard:true,hair:'#8d867c',arm:'speak'});person(3.3,1.4,172,{dress:'tunic',ink:'#d9cba9',beard:false});person(4,2.1,190,{dress:'toga',ink:'#a8633f',beard:true});person(9.4,-1.2,186,{dress:'toga',ink:'#5d7a8c'});person(10.1,-2,150,{dress:'tunic',ink:'#a4603c',child:true,tall:.68,beard:false});person(-9.5,5.9,150,{dress:'tunic',ink:'#b9a063'})
    k.at({y:UP-FLOOR},()=>person(-.2,5.8,165,{dress:'toga',ink:'#d8cbb0',beard:true}))
    // Through the door; outside, one walks no further into the model.
    k.link([[IN+2.6,FLOOR-DEEP,0],[IN-1.9,FLOOR,0]],{inside:true})
  },DEEP)
  k.zone('street',{bare:true,sees:[]})
  crowd(k,folk,looks.greek,next,{most:64,near:[45,0],spare:f=>abs(f.x)<20&&abs(f.z)<8})
  const done=k.done();done.solid=[...solid,barred(F,[IN-.6,IN+1.3,FLOOR,FLOOR+6,-2.5,2.5])];done.start=start;return done
}
