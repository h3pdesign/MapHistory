// The Pharos of Alexandria: the island and the tower from src/castles/pharos.js, whose sources hold here too. The ramp within the walls, wide enough for two
// horsemen, and the stair of the octagon were described by Arab visitors; vaults, windows, lamps and people inside are drawn here.
import {kit,luck} from './kit.js'
import {DEEP,barred,crowd,looks,torch,towards} from './wonders.js'
import {plots} from './wonderPlots.js'

const {sin,cos,PI,abs,max,min,floor}=Math
export const about={id:'pharos',eye:1.62,pace:2.3,exposure:1.25,walk:{cell:.25,box:plots.pharos.box,low:DEEP-5,high:130,figure:{tall:1.72,step:.5,body:.24}}}
const DOOR=11,ONE=67,LAMP=99.4,HALF=10.1,WIDE=1.25,RISE=1.75,STONE=[.74,.67,.54],SKY=[1.5,1.02,.72]
// The gallery: side q of the tower, t from 0 to 1 along it, a outwards from its middle, b above its floor.
const level=s=>DOOR+max(0,min(32,s))*RISE
const ramp=(q,t,a,b)=>{const e=(t-.5)*2*(HALF+a),d=HALF+a,[x,z]=[[-e,d],[-d,-e],[e,-d],[d,e]][q%4];return [x,level(q-.5+t)+b,z]}
const arch=(w,h)=>[[w,0],[w,h*.66],...Array.from({length:7},(_,i)=>{const a=(i+1)/8*PI;return [w*cos(a),h*.66+h*.34*sin(a)]}),[-w,h*.66],[-w,0]]

/** An ass with fire wood, looking along x. */
export function donkey(k,next,{load=true,ink=[.36,.32,.28]}={}){
  const pale=ink.map(v=>min(1,v*1.9)),grey=ink.map(v=>v*(.85+next()*.3))
  k.use('skin',grey,()=>{
    k.pipe([[-.52,.86,0],[-.3,.9,0],[.05,.86,0],[.36,.9,0],[.5,.96,0]],t=>.13+.14*sin(PI*(.12+.76*t)),14,{round:.1})
    k.pipe([[.42,.95,0],[.62,1.16,0],[.72,1.3,0]],t=>.15-.05*t,10);k.pipe([[.66,1.33,0],[.8,1.24,0],[1,1.06,0]],t=>.105-.04*t,10)
    k.ball(-.47,.87,0,.2,12,.19);k.ball(.4,.92,0,.19,12,.2)
    for(const s of [-1,1]){k.pipe([[.66,1.38,s*.05],[.62,1.5,s*.09],[.62,1.64,s*.1]],t=>.03+.018*sin(PI*t)-.012*t,6);for(const [x,o] of [[.38,.05],[-.42,-.06]])k.pipe([[x,.82,s*.13],[x+o*s,.45,s*.13],[x+o*s*.6,.04,s*.13]],t=>.085-.045*min(1,t*1.5),8)}
    k.pipe([[-.58,.92,0],[-.66,.7,0],[-.64,.5,0]],.018,5)})
  k.use('skin',pale,()=>{k.ball(1.01,1.05,0,.068,10,.06);k.pipe([[-.3,.68,0],[.2,.66,0]],.16,10)})
  k.use('dark',()=>{for(const s of [-1,1]){k.ball(.79,1.3,s*.088,.016,6);for(const [x,o] of [[.38,.05],[-.42,-.06]])k.cyl(x+o*s*.6,s*.13,.05,0,.05,8,.042)}k.pipe([[-.64,.52,0],[-.64,.4,0]],.03,6)})
  if(load){k.use('cloth',[.5,.3,.18],()=>k.sheet(10,6,(u,v)=>{const a=(u-.5)*3.4;return [-.3+.55*v,.86+.315*cos(a),-.315*sin(a)]},{both:true}));for(const s of [-1,1])k.use('pine',[.62,.5,.38],()=>{for(let i=0;i<11;i++){const a=i*2.4,r=i?.13:0;k.pipe([[-.5-next()*.1,.84+r*sin(a),s*.43+r*cos(a)*.8],[.44+next()*.1,.85+r*sin(a+.2),s*.43+r*cos(a+.2)*.8]],.045,6)}});k.use('rope',()=>{for(const x of [-.25,.2])for(const s of [-1,1])k.pipe(Array.from({length:13},(_,i)=>{const a=i/12*2*PI;return [x,.84+.2*sin(a),s*.43+.17*cos(a)]}),.012,4,{caps:false})})}
}

export function build({solid,folk}){
  const k=kit({grid:.75}),next=luck(5),start={at:[-4,3,104],to:[0,52,0]}
  // ------------------------------------------------------------------ The gallery within the walls of the square part
  k.zone('gallery',{ambient:[.15,.135,.12],sees:[],cube:.16,bounce:.9,shine:.3})
  const outline=arch(WIDE,4.3),mid=(q,t)=>ramp(q,t,0,1.8),OUT=3.3,G=(q,t,a,b)=>{const p=ramp(q,t,a,b);p[1]+=DEEP;return p}
  const look=(q,t)=>{const p=mid(q,t);p[1]+=DEEP;return p}
  for(let q=0;q<=32;q++){
    const from=q?0:.5-3.2/20.2,to=q<32?1:.5+3.2/20.2,holes=[]
    // Windows, as far apart as in the model. The south side has none above the door.
    for(let s=.18;s<32;s+=.32){const side=floor(s+.5),t=s+.5-side;if(side!==q||abs(t-.5)>.37||q%4===0&&DOOR+s*RISE<24)continue;holes.push([t-.019,t+.019,1.25,2.95])}
    if(!q)holes.push([from+.035,from+.135,0,3]);if(q===32)holes.push([to-.125,to-.045,0,2.6])
    const cuts=[...new Set([from,to,...holes.flatMap(h=>[h[0],h[1]]),...Array.from({length:9},(_,i)=>i/8).filter(t=>t>from&&t<to&&!holes.some(h=>t>h[0]-.02&&t<h[1]+.02))])].sort((a,b)=>a-b)
    for(let i=0;i<cuts.length-1;i++){
      const t0=cuts[i],t1=cuts[i+1],m=(t0+t1)/2,c=look(q,m),hole=holes.find(h=>h[0]<m&&h[1]>m),strip=(a0,b0,a1,b1,tint=STONE,surface='stone')=>k.use(surface,tint,()=>towards(k,c,G(q,t0,a0,b0),G(q,t1,a0,b0),G(q,t1,a1,b1),G(q,t0,a1,b1)))
      strip(-WIDE,0,WIDE,0,[.5,.45,.36],'limestone')
      outline.forEach(([a,b],j)=>{const n=outline[j+1];if(!n)return;if(!j&&hole){if(hole[2])strip(a,0,a,hole[2]);if(hole[3]<n[1])strip(a,hole[3],a,n[1])}else strip(a,b,n[0],n[1])})
      if(hole){
        const [l,r,low,high]=hole,deep=low?OUT:1.9,at=(t,a,b)=>G(q,t,a,b),inner=G(q,m,WIDE+deep/2,(low+high)/2)
        k.use('stone',STONE,()=>{for(const [A,B] of [[[l,low],[r,low]],[[l,high],[r,high]],[[l,low],[l,high]],[[r,low],[r,high]]])towards(k,inner,at(A[0],WIDE,A[1]),at(B[0],WIDE,B[1]),at(B[0],WIDE+deep,B[1]),at(A[0],WIDE+deep,A[1]))})
        k.ghost(()=>k.use('glow',SKY,()=>towards(k,inner,at(l,WIDE+deep,low),at(r,WIDE+deep,low),at(r,WIDE+deep,high),at(l,WIDE+deep,high))))
        const w=G(q,m,WIDE-.1,(low+high)/2);k.lamp(...w,low?[2.3,1.6,1.1]:[6,4.2,2.9],{size:.75,reach:low?8:12})
        if(!low){k.use('oak',[.6,.45,.32],()=>{const [x,y,z]=at(q?r:l,WIDE-.05,0);k.at({x,y:y+.02,z,turn:q?215:-35},()=>{k.box(0,1.95,0,high-.1,-.05,.05);k.use('brass',[.9,.75,.5],()=>{for(let i=0;i<4;i++)k.box(.02,1.93,.3+i*.72,.4+i*.72,-.065,.065)})})})}
      }
    }
    // A band of darker stone for the hand, and lamps between the windows.
    for(const t of q%2?[.12,.62]:[.28,.9])if(t>from+.04&&t<to-.04&&!holes.some(h=>t>h[0]-.03&&t<h[1]+.03)){const [x,y,z]=G(q,t,WIDE-.01,2.15);k.at({x,y,z,turn:[90,0,-90,180][q%4]},()=>torch(k,{power:1.7,reach:9}))}
  }
  for(const [q,t] of [[0,.5-3.2/20.2],[32,.5+3.2/20.2]])k.use('stone',STONE,()=>{const c=look(q,.5),p=outline.map(([a,b])=>G(q,t,a,b));for(let i=1;i<p.length-1;i++){const o=c[0]>p[0][0];o===(q===0)?k.tri(p[0],p[i],p[i+1]):k.tri(p[0],p[i+1],p[i]);k.tri(p[0],p[i+1],p[i])}})
  // The shaft in the middle, in which fuel was hoisted, has a door on the first turn and one near the top: the short way.
  for(const q of [4,28]){const [x,y,z]=G(q,.62,-WIDE+.02,0);k.at({x,y,z,turn:-90},()=>{k.use('oak',[.5,.36,.24],()=>{for(let i=0;i<5;i++)k.box(.0,.05,.06,2.05,-.55+i*.22,-.55+i*.22+.212)});k.use('limestone',[.56,.5,.4],()=>{for(const s of [-1,1])k.box(0,.09,0,2.25,s*.56,s*.78);k.box(0,.12,2.06,2.34,-.8,.8)});k.use('iron',[.3,.3,.3],()=>{for(const h of [.4,1.6])k.box(.05,.065,h,h+.07,-.5,.45);k.ball(.09,1.05,.4,.035,8)})})}
  {const p=ramp(4,.62,-.75,0),q=ramp(28,.62,-.75,0),step=(p,t)=>[p[0],p[1]+DEEP,p[2]-t];k.link([step(p,0),step(p,.4),step(q,.4),step(q,0)].map(v=>v),{inside:true})}
  // Who brings up the wood.
  const ahead=q=>[180,90,0,-90][q%4]
  const on=(q,t,a,draw,back)=>{const [x,y,z]=G(q,t,a,0);k.at({x,y,z,turn:ahead(q)+(back?180:0),tip:back?-4.9:4.9},draw)}
  for(const [q,t,a,load] of [[1,.34,-.6,1],[1,.5,-.6,1],[3,.3,.66,0],[6,.6,-.6,1],[11,.4,-.6,1],[17,.55,-.6,1],[18,.3,.66,0],[24,.7,-.6,1],[30,.35,-.6,1]])on(q,t,a,()=>donkey(k,next,{load:!!load}),!load)
  for(const [q,t,a,back] of [[1,.42,-.6],[3,.23,.5,1],[6,.52,-.5],[11,.48,-.4],[17,.62,-.4],[24,.63,-.4],[28,.8,.5,1],[30,.42,-.4],[32,.44,-.6]])on(q,t,a,()=>looks.greek(k,next,{dress:'tunic',beard:undefined}),back)
  // ------------------------------------------------------------------ The stair of the octagon
  k.zone('stair',{ambient:[.14,.125,.11],sees:[],cube:.14,bounce:.9,shine:.3})
  const N=192,TURNS=7,R=3.6,W=.78,H=(LAMP-ONE)/N,S=(i,r,b,f=0)=>{const a=(i+f)/N*TURNS*2*PI;return [r*cos(a),DEEP+ONE+b,-r*sin(a)]},LAND=8
  for(let i=-LAND;i<N+LAND;i++){
    const y=min(N,max(0,i))*H,c=S(i,R,y+1.5,.5),line=arch(W,2.95),open=i===-LAND+3||i===N+LAND-4||i>0&&i<N&&i%7===3,win=i>0&&i<N
    k.use('limestone',[.52,.47,.38],()=>{towards(k,c,S(i,R-W,y),S(i,R+W,y),S(i,R+W,y,1),S(i,R-W,y,1));if(i>0&&i<=N)towards(k,S(i-3,R,y+.1),S(i,R-W,y-H),S(i,R+W,y-H),S(i,R+W,y),S(i,R-W,y))})
    const y0=y-H*.5,tip=v=>y0+(win?H*v:H*.5),part=(a0,b0,a1,b1)=>k.use('stone',STONE,()=>towards(k,c,S(i,R+a0,b0+tip(0)-(b0?0:.1)),S(i,R+a0,b0+tip(1)-(b0?0:.1),1),S(i,R+a1,b1+tip(1),1),S(i,R+a1,b1+tip(0))))
    line.forEach(([a,b],j)=>{const n=line[j+1];if(!n)return;if(!j&&open){if(win){part(a,0,a,1.1);part(a,1.9,a,n[1])}}else part(a,b,n[0],n[1])})
    if(open){const low=win?1.1:0,high=win?1.9:1.95,q=S(i,R+W+.7,y+(low+high)/2,.5),e=(f,r,b)=>S(i,r,y+b,f),far=R+W+1.3;k.use('stone',STONE,()=>{for(const [A,B] of [[[0,low],[1,low]],[[0,high],[1,high]],[[0,low],[0,high]],[[1,low],[1,high]]])towards(k,q,e(A[0],R+W,A[1]),e(B[0],R+W,B[1]),e(B[0],far,B[1]),e(A[0],far,A[1]))});k.ghost(()=>k.use('glow',SKY,()=>towards(k,q,e(0,far,low),e(1,far,low),e(1,far,high),e(0,far,high))));k.lamp(...S(i,R+W-.1,y+(low+high)/2,.5),[2.3,1.6,1.1],{size:.7,reach:7})}
    else if(i%14===10){const [x,yy,z]=S(i,R+W,y+1.95,.5);k.at({x,y:yy,z,turn:180+(i+.5)/N*TURNS*360},()=>torch(k,{power:1.3,reach:6}))}
  }
  for(const i of [-LAND,N+LAND]){const y=i<0?0:N*H,c=S(i+(i<0?2:-2),R,y+1);k.use('stone',STONE,()=>towards(k,c,S(i,R-W,y-.2),S(i,R+W,y-.2),S(i,R+W,y+3),S(i,R-W,y+3)))}
  for(const [i,a,back] of [[30,.42],[84,-.42,1],[88,-.42,1],[140,.42]]){const [x,y,z]=S(i,R+a,i*H,.5);k.at({x,y,z,turn:(i+.5)/N*TURNS*360+(back?-90:90)},()=>looks.greek(k,next,{dress:'tunic'}))}
  // ------------------------------------------------------------------ Ways from outside to inside and up
  const flat=p=>[p[0],p[1]+DEEP,p[2]],gate=ramp(0,.5-3.2/20.2+.085,0,0),top=ramp(32,.5+3.2/20.2-.085,0,0),foot=S(-LAND+3,R,0,.5),head=S(N+LAND-4,R,N*H,.5),angle=Math.atan2(head[2],head[0])
  k.link([[gate[0],DOOR,16.4],flat(gate)],{inside:true});k.link([flat(top),[top[0],ONE,10.9]],{inside:true})
  k.link([[10.6*cos(.5),ONE,10.6*sin(.5)],foot],{inside:true});k.link([head,[2.55*cos(angle),LAMP,2.55*sin(angle)]],{inside:true});k.link([[0,LAMP,2.6],[0,97,5.7]],{inside:true})
  // ------------------------------------------------------------------ Outside
  k.zone('street',{bare:true,sees:[]})
  for(const [x,z,t,l] of [[1.4,70,90,1],[1.4,66.6,90,1],[-1.5,50,-90,0]]){const y=3+8*(83.2-z)/67.8;k.at({x,y,z,turn:t,tip:l?6.7:-6.7},()=>donkey(k,next,{load:!!l}))}
  for(const [a,t,more] of [[2.5,200,{arm:'speak'}],[4,60,{}]])k.at({x:2.75*cos(a),y:LAMP,z:2.75*sin(a),turn:t},()=>looks.greek(k,next,{dress:'tunic',ink:'#a4603c',...more}))
  // The fire from near by: tongues around the flame of the model.
  k.ghost(()=>{for(let i=0;i<52;i++){const a=i*2.4,r=.35+1.02*((i*7)%11)/10,h=(3.6-r*1.35)*(.6+.5*next()),w=.5*next()-.25,s=.15+.12*next();k.use('glow',i%3===0?[.42,.045,.002]:i%3===1?[.6,.12,.006]:[.85,.3,.03],()=>k.pipe(Array.from({length:7},(_,j)=>{const t=j/6,q=r*(1-.5*t)+.07*sin(t*7+i);return [q*cos(a+w*t),100.72+h*t,-q*sin(a+w*t)]}),t=>s*(.45+1.2*t)*(1-t)**.8+.004,7,{caps:false}))}})
  k.use('pine',[.3,.2,.13],()=>{for(let i=0;i<16;i++){const a=i*1.27;k.pipe([[1.5*cos(a),100.86,1.5*sin(a)],[-.5*cos(a+.5),101.15,-.5*sin(a+.5)]],.07,6)}})
  crowd(k,folk,looks.greek,next,{most:60,near:[0,70]})
  const done=k.done();done.solid=[...solid,barred([0,0,90],[-2.5,2.5,DOOR,DOOR+5,13.2,14.9])];done.start=start;return done
}
