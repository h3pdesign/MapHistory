// A new flat in West Germany around 1960. Living room and kitchen with their furniture and people come from src/everyday/models/flat1960.js; the other walls,
// the hall, the bathroom and the view are added here.
import {facing,sign} from './fittings.js'
import {aboutHome,blaze,block,clay,furnish,hung,kit,luck,plain} from './homes.js'

const {sin,cos,PI,abs}=Math
export const about=aboutHome('flat1960',[-4,4,-2.1,4.3],4,{exposure:1.05})
const X=3.9,Z=2,K=1.5,H=2.5,sun=[-.5,.62,-.6]
const paper=clay('#d9d3bd'),green=clay('#cfdcd6'),white=[.84,.84,.8],door=[.15,1]

export function build(model){
  const k=kit({grid:.3}),next=luck(12)
  k.zone('in',{ambient:[.15,.145,.13],sky:[.9,1,1.15],sun:{to:sun,power:[2.3,2,1.55]},sees:['hall','bath','view'],near:['hall','out'],cube:.07,bounce:.95})
  k.zone('hall',{ambient:[.13,.125,.11],sees:['in','bath','view'],near:['in','bath'],cube:.08,bounce:.9})
  k.zone('bath',{ambient:[.15,.155,.155],sees:['hall','in'],near:['hall'],cube:.07,bounce:.95})
  k.zone('view',{ambient:[.15,.155,.16],sky:[.5,.56,.66],sun:{to:sun,power:[1.3,1.14,.88]},sees:['in'],open:true,cube:.3,bounce:.5});k.zone('out',{ambient:[.14,.14,.15],sky:[.5,.56,.66],sun:{to:sun,power:[1.3,1.14,.88]},sees:['in'],near:['in'],open:true,cube:.14});k.zone('in')
  furnish(k,model,{
    // The boy steps out of the way to the kitchen and watches television.
    move:(x,y,z)=>x>.62&&x<1.42&&z>.33&&z<1.2&&y>.02&&y<1.4?[-.1,-.95]:null,
    outer:(x,y,z)=>z<-Z-.16||x<-X-.05||x>X+.05||y<-.03||z>Z+.02,
    look:(colour,finish)=>colour==='#d9d3bd'?['paint',paper]:colour==='#cfdcd6'?['paint',green]:colour==='#8fa39a'?['paint',clay('#8fa39a')]:finish==='enamel'&&['#e4e2d8','#7d9aa0'].includes(colour)?['lino',clay(colour)]:colour==='#9fb7bb'&&finish==='shade'?['glow',[.62,.8,.92]]:undefined
  })
  k.use('paint',paper,()=>{block(k,'x',[-X,K-.06],[Z,Z+.05],0,H,[[...door,0,2.03]])});k.use('paint',green,()=>{k.box(K-.06,X,0,H,Z,Z+.05);k.box(X,X+.13,.5,H,-Z,Z);block(k,'z',[-.15,Z],[K-.06,K+.06],.28,H,[[.15,1.05,.28,2.03]])})
  k.use('paint',paper,()=>{k.box(K-.066,K-.06,0,H,-Z,-.15);block(k,'z',[-.15,Z],[K-.066,K-.06],.28,H,[[.15,1.05,.28,2.03]])})
  k.use('plaster',[.86,.85,.81],()=>k.box(-X,X,H,H+.1,-Z,Z+.05));k.use('lino',white,()=>{for(const [a,b,c,d] of [[-X,door[0]-.07,Z-.02,Z],[door[1]+.07,K-.07,Z-.02,Z]])k.box(a,b,.015,.08,c,d);k.box(-X,-X+.02,.015,.08,-Z,Z)})
  const frame=(axis,a,b,at,deep)=>k.use('lino',white,()=>{for(const [p,q,l,h] of [[a-.07,a+.008,0,2.1],[b-.008,b+.07,0,2.1],[a,b,2.022,2.1]])axis==='x'?k.box(p,q,l,h,at-deep,at+deep):k.box(at-deep,at+deep,l,h,p,q)})
  const leaf=(x,z,turn,wide,glass)=>k.at({x,z,turn},()=>{k.use('lino',white,()=>{if(!glass)return k.box(0,wide,.02,2.01,-.02,.02);k.box(0,.11,.02,2.01,-.02,.02);k.box(wide-.11,wide,.02,2.01,-.02,.02);k.box(.11,wide-.11,.02,.5,-.02,.02);k.box(.11,wide-.11,1.9,2.01,-.02,.02)});if(glass)k.ghost(()=>k.use('glass',[.8,.86,.84],()=>k.box(.11,wide-.11,.5,1.9,-.004,.004)));k.use('silver',()=>{for(const s of [-1,1])k.pipe([[wide-.06,1.03,s*.02],[wide-.06,1.03,s*.06],[wide-.17,1.03,s*.06]],.009,6)})})
  frame('z',.15,1.05,K,.08);frame('x',...door,Z+.06,.08);leaf(K-.1,.13,93,.86,true);leaf(door[0]-.01,Z-.03,178,.83,true)
  // Ceiling lamp of the kitchen, radiators below the windows
  k.use('lino',white,()=>{k.lathe(2.7,0,[[.03,H-.12],[.19,H-.1],[.2,H-.04],[.06,H-.02],[.05,H]],26)});k.lamp(2.7,H-.25,0,[1.6,1.5,1.3],{size:.2,reach:6})
  k.use('lino',white,()=>{for(let i=0;i<22;i++)k.soft(-2.35+i*.06,-2.305+i*.06,.14,.68,-Z+.03,-Z+.1,.018)})
  k.lamp(-1.35,1.55,-1.8,[3.4,3.6,3.8],{size:1,reach:8});k.lamp(2.75,1.65,-1.82,[1.8,1.95,2.1],{size:.7,reach:5});for(const [i,c] of [[0,[1,.85,.45]],[1,[1,.5,.3]],[2,[.6,1,.85]]]){const a=i*2.1;k.lamp(-3.55+.24*cos(a),1.62-i*.16,-1.15+.24*sin(a),c.map(v=>v*.35),{size:.08,reach:3})}

  // On the wall of the kitchen: a clock, spices on a shelf, tea towels, the calendar
  k.at({x:X,z:.35,turn:-90},()=>{
    k.at({y:2},()=>{k.use('lino',clay('#c9513a'),()=>facing(k,0,0,0,'Z',()=>k.lathe(0,0,[[.14,0],[.145,.03],[.125,.04],[.12,.03]],28)));k.use('lino',white,()=>facing(k,0,0,0,'Z',()=>k.cyl(0,0,.125,0,.03,28)));k.at({z:.03},()=>sign(k,'',.24,.24,{kind:'clock',time:[4,20],clear:true}))})
    k.use('pine',[1,.85,.62],()=>{k.box(-.4,.4,1.5,1.52,0,.11);for(const s of [-1,1])k.box(s*.4-.01,s*.4+.01,1.44,1.7,0,.11);k.box(-.39,.39,1.6,1.612,.095,.107)})
    for(let i=0;i<7;i++){const x=-.33+i*.11;k.use('paint',clay(i%2?'#e9e2cf':'#dbe2df'),()=>k.cyl(x,.055,.036,1.52,1.62,16));k.use('pine',[1,.85,.62],()=>k.cyl(x,.055,.038,1.62,1.64,16));k.at({x,y:1.57,z:.0915},()=>sign(k,['SALZ','ZIMT','ANIS','KÜMMEL','NELKEN','CURRY','PFEFFER'][i],.05,.02,{border:false}))}
    k.use('silver',()=>{for(const x of [-.25,0,.25])k.pipe([[x,1.44,0],[x,1.42,.03],[x,1.435,.045]],.004,5)});k.use('pine',[1,.85,.62],()=>k.box(-.35,.35,1.425,1.455,0,.014))
    for(const [x,c,d] of [[-.25,'#e7e2d2','#b9403a'],[0,'#dfe5e2','#4a7c95'],[.25,'#e9dca6','#7d8f4a']])k.use('linen',clay(c),()=>k.sheet(10,8,(u,v)=>{const t=1-v,w=.035+.075*t**.6;return [x+(u-.5)*2*w,1.43-.52*t,.03+.012*t*Math.sin(u*14)]},{both:true,tint:(u,v)=>Math.abs(v-.16)<.05||Math.abs(v-.3)<.03?clay(d):clay(c)}))
  })
  k.at({x:X,y:1.55,z:-.62,turn:-90},()=>{k.use('paint',[.9,.88,.8],()=>k.box(-.15,.15,-.24,.2,0,.008));k.at({y:.09,z:.008},()=>sign(k,'',.27,.19,{kind:'lake',border:false}));k.at({y:-.07,z:.008},()=>sign(k,'JUNI 1960',.24,.05,{border:false,ink:'#a3322a'}));k.at({y:-.165,z:.008},()=>sign(k,'12',.16,.12,{border:false}))})

  // The hall with coats, mirror and telephone
  k.zone('hall');const A=-.55,B=3.4,C=Z+.1,D=3.45
  k.use('lino',clay('#a7674a'),()=>k.box(A-.1,B+.1,-.06,.01,C-.06,D+.1));k.use('paint',clay('#e2d9bb'),()=>{block(k,'x',[A,B],[C-.03,C+.005],0,H,[[door[0]-.07,door[1]+.07,0,2.1]]);block(k,'x',[A,B],[D,D+.1],0,H,[[2.35,3.2,0,2.03]]);k.box(B,B+.1,0,H,C,D);block(k,'z',[C,D],[A-.1,A],0,H,[[2.35,3.13,0,2.03]])});k.use('plaster',[.86,.85,.81],()=>k.box(A-.1,B+.1,H,H+.1,C-.05,D+.1))
  frame('z',2.35,3.13,A-.05,.06);frame('x',2.35,3.2,D+.02,.05);k.at({x:2.35,z:D+.05},()=>{k.use('pine',[.7,.45,.28],()=>k.box(0,.85,0,2.03,0,.04));k.use('silver',()=>{k.ball(.43,1.5,0,.014,8);k.pipe([[.07,1.03,0],[.07,1.03,-.06],[.2,1.03,-.06]],.01,6)})})
  k.use('pine',[.7,.45,.28],()=>{k.box(1.25,2.15,1.62,1.74,D-.03,D);k.box(1.25,2.15,1.86,1.88,D-.27,D)});for(const [x,c,l] of [[1.38,'#6b6f5c',1],[1.68,'#8a3b3a',.9],[1.98,'#3f5f7a',.62]]){k.use('silver',()=>k.pipe([[x,1.68,D-.03],[x,1.66,D-.09],[x,1.7,D-.1]],.007,5));k.use('cloth',clay(c),()=>k.sheet(20,10,(u,v)=>{const a=u*2*PI,t=1-v,w=.05+.1*t**.6;return [x+w*cos(a),1.64-l*t,D-.1+(.05+.03*t+.008*sin(a*5))*sin(a)*-1]}))}
  k.use('leather',clay('#4a3a2c'),()=>k.lathe(1.55,D-.14,[[.15,1.885],[.15,1.895],[.085,1.9],[.085,1.98],[.06,2],[0,1.99]],22))
  k.use('silver',[.9,.93,.95],()=>k.box(2.35,2.8,1.05,1.85,C+.005,C+.012));k.use('brass',()=>{for(const [a,b,c,d] of [[2.33,2.82,1.85,1.87],[2.33,2.82,1.03,1.05],[2.33,2.35,1.03,1.87],[2.8,2.82,1.03,1.87]])k.box(a,b,c,d,C,C+.02)})
  k.use('pine',[.7,.45,.28],()=>{k.box(2.2,2.95,.7,.73,C,C+.28);for(const x of [2.25,2.9])k.pipe([[x,0,C+.25],[x-.02,.7,C+.2]],.013,6)})
  k.use('dark',[.02,.02,.022],()=>{k.soft(2.44,2.66,.73,.81,C+.06,C+.24,.03);k.pipe([[2.42,.87,C+.13],[2.46,.885,C+.13],[2.55,.89,C+.13],[2.64,.885,C+.13],[2.68,.87,C+.13]],t=>.014+.016*(abs(t-.5)*2)**4,9);k.cyl(2.55,C+.19,.045,.8,.82,18)});k.use('silver',()=>k.cyl(2.55,C+.19,.02,.82,.826,14))
  k.use('lino',white,()=>k.ball(1.1,H-.12,(C+D)/2,.14,18,.11));k.lamp(1.1,H-.3,(C+D)/2,[1.9,1.65,1.25],{size:.2,reach:5});k.use('carpet',clay('#7c8a5a'),()=>k.soft(2.4,3.15,.01,.03,2.75,3.35,.008))

  // Prints beside the kitchen door, a barometer, the box with the meter and the fuses, umbrellas in their stand
  hung(k,1.38,1.62,C+.005,0,.34,.26,'hills');hung(k,1.38,1.27,C+.005,0,.34,.26,'lake');hung(k,1.86,1.45,C+.005,0,.42,.54,'coast',{ink:[.3,.22,.16]})
  k.at({x:2.17,y:1.5,z:C+.005},()=>{k.use('pine',[.5,.33,.22],()=>{k.soft(-.05,.05,-.22,.22,0,.025,.01);facing(k,0,-.1,.0,'Z',()=>k.lathe(0,0,[[.085,0],[.085,.03],[.07,.04]],24))});k.use('brass',()=>facing(k,0,-.1,.03,'Z',()=>k.lathe(0,0,[[.074,0],[.074,.016],[.062,.018]],24)));k.use('paint',[.9,.88,.8],()=>{facing(k,0,-.1,.03,'Z',()=>k.cyl(0,0,.064,0,.008,24));k.box(-.018,.018,.02,.19,.025,.029)});k.use('dark',()=>k.box(-.002,.002,-.1,-.05,.038,.041));k.use('cloth',[.6,.06,.04],()=>k.box(-.003,.003,.03,.12,.029,.032))})
  k.at({x:B,y:1.72,z:2.75,turn:-90},()=>{k.use('lino',[.66,.68,.64],()=>{k.soft(-.3,.3,-.26,.26,0,.1,.012)});k.use('glass',()=>k.box(-.22,.22,.02,.2,.1,.104));k.at({x:-.08,y:.11,z:.105},()=>sign(k,'0 4 1 7 3 kWh',.2,.05,{border:false}));k.use('dark',()=>k.box(-.23,.23,.01,.012,.1,.106));for(let i=0;i<4;i++)k.use('paint',[.85,.83,.76],()=>facing(k,-.17+i*.115,-.12,.1,'Z',()=>k.lathe(0,0,[[.034,0],[.034,.03],[.024,.04],[0,.042]],16)))})
  k.at({x:3.24,y:.01,z:2.28},()=>{k.use('brass',()=>{k.lathe(0,0,[[.1,0],[.105,.02],[.09,.03]],20);for(const y of [.28,.52])k.pipe(Array.from({length:21},(_,i)=>[.1*cos(i/20*2*PI),y,.1*sin(i/20*2*PI)]),.006,5,{caps:false});for(let i=0;i<8;i++)k.cyl(.1*cos(i*PI/4),.1*sin(i*PI/4),.004,.02,.52,5)})
    for(const [a,c] of [[.4,'#2a2c33'],[2.6,'#7d2c34']]){const q=[.05*cos(a),.03,.05*sin(a)],r=[-.075*cos(a),.82,-.075*sin(a)],mid=t=>q.map((v,i)=>v+(r[i]-v)*t);k.use('cloth',clay(c),()=>k.pipe([mid(.05),mid(.4),mid(.8)],t=>.014+.022*t,9));k.use('pine',[.4,.25,.16],()=>k.pipe([mid(.78),mid(1),[r[0]+.02*cos(a),.87,r[2]],[r[0]+.07*cos(a),.87,r[2]],[r[0]+.085*cos(a),.82,r[2]]],.011,7,{round:.02}))}})

  // The bathroom: a tub, a basin, a toilet and a water heater
  k.zone('bath');const E=-2.75,F=A-.1
  k.use('tiles',[.62,.74,.76],()=>k.box(E,F,-.05,.01,C,D));k.use('tiles',[.9,.92,.9],()=>{k.box(E-.05,E,0,1.5,C,D);k.box(E,F,0,1.5,C-.05,C);k.box(E,F,0,1.5,D,D+.05);block(k,'z',[C,D],[F,F+.03],0,1.5,[[2.35,3.13,0,1.5]])});k.use('plaster',[.8,.84,.82],()=>{k.box(E-.05,E,1.5,H,C,D);k.box(E,F,1.5,H,C-.05,C);k.box(E,F,1.5,H,D,D+.05);block(k,'z',[C,D],[F,F+.03],1.5,H,[[2.35,3.13,1.5,2.03]]);k.box(E,F,H,H+.06,C,D)})
  const tub=(r,x0,x1,z0,z1,y)=>[x0+r,x1-r,z0+r,z1-r,y];k.use('lino',[.9,.9,.87],()=>{const x0=E+.02,x1=E+.72,z0=C+.01,z1=D-.01,ring=(w,y,n=40)=>u=>{const a=u*2*PI,cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2-w,hz=(z1-z0)/2-w,q=(c,e)=>Math.sign(c)*abs(c)**e;return [cx+hx*q(cos(a),.35),y,cz-hz*q(sin(a),.35)]}
    const rows=[ring(0,0),ring(0,.56),ring(.05,.57),ring(.09,.5),ring(.14,.22),ring(.3,.16)];k.sheet(44,rows.length-1,(u,v)=>{const t=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(t)),a=rows[i](u),b=rows[i+1](u);return a.map((p,c)=>p+(b[c]-p)*(t-i))});k.box(E+.25,E+.5,.155,.165,C+.3,D-.3)})
  k.use('silver',()=>{k.pipe([[E+.02,.78,2.75],[E+.16,.78,2.75],[E+.18,.72,2.75]],.014,7);for(const z of [2.66,2.84])k.ball(E+.04,.78,z,.026,8);k.pipe([[E+.05,.8,2.75],[E+.05,1.25,2.75],[E+.12,1.3,2.75]],.01,6)})
  k.use('lino',[.9,.9,.87],()=>{k.soft(-1.62,-1.08,.72,.86,D-.4,D,.05);k.cyl(-1.35,D-.12,.06,.1,.72,14);k.soft(-1.55,-1.15,1.9,1.94,D-.14,D,.01);k.lathe(-1.0,C+.3,[[.11,0],[.1,.2],[.19,.38],[.2,.42],[.12,.42],[.1,.3]],26);k.soft(-1.2,-.8,.78,1.1,C,C+.17,.03)});k.use('dark',[.04,.04,.045],()=>k.lathe(-1.0,C+.31,[[.12,.42],[.205,.42],[.205,.445],[.12,.445]],26));k.use('silver',[.9,.93,.95],()=>k.box(-1.62,-1.08,1.15,1.75,D-.015,D-.005));k.use('silver',()=>{k.pipe([[-1.35,.86,D-.05],[-1.35,.95,D-.07],[-1.35,.94,D-.2]],.012,7)})
  for(const [x,c,w] of [[-1.9,'#4d8f86',.34],[-2.0,'#e0b94a',.001]])if(w>.1)k.use('cloth',clay(c),()=>k.box(x-.17,x+.17,.8,1.35,D-.05,D-.025));k.use('silver',()=>k.pipe([[-2.12,1.35,D-.05],[-1.68,1.35,D-.05]],.009,6))
  k.use('lino',white,()=>{k.cyl(E+.4,2.98,.2,1.45,2.15,24);for(const y of [1.58,1.96])k.box(E,E+.24,y,y+.05,2.9,3.06);k.ball(-1.5,H-.1,2.75,.12,16,.09)});k.lamp(-1.5,H-.28,2.75,[1.9,1.9,1.8],{size:.18,reach:5});k.use('cloth',clay('#c9513a'),()=>k.soft(-1.95,-1.3,.01,.03,2.55,3,.008))

  // The view: lawn, young trees and the same new blocks three floors high. The flat lies on the first floor.
  k.zone('view');plain(k,-3.1,(u,v)=>sin(u*80+v*23)*sin(v*47)>0?'#7f9a55':'#8aa35c',{from:3})
  const blockOf=(x0,x1,z,c,deep=9)=>{k.use('plaster',clay(c),()=>k.box(x0,x1,-3.1,7,z-deep,z,{cut:4}));k.use('terra',clay('#8c5440'),()=>{k.quad([x0-.4,6.95,z+.5],[x1+.4,6.95,z+.5],[x1+.4,8.9,z-deep/2],[x0-.4,8.9,z-deep/2],{cut:5})});for(let f=0;f<3;f++)for(let x=x0+1.2;x<x1-1.5;x+=3.2){const y=-2.1+f*3.05,b=Math.round((x-x0)/3.2)%3===1;k.use('lino',white,()=>k.box(x-.06,x+1.86,y-.06,y+1.46,z,z+.04));k.use('dark',[.09,.12,.15],()=>{k.box(x,x+.9,y,y+1.4,z+.04,z+.06);k.box(x+.96,x+1.8,y,y+1.4,z+.04,z+.06)});if(next()<.6)k.use('linen',clay(['#e8dfc6','#d8b25c','#c97f5a','#9fbabb'][next()*4|0]),()=>k.box(x+.03,x+.35,y,y+1.4,z+.055,z+.065))
    if(b&&f){k.use('plaster',white,()=>k.box(x-.5,x+2.3,y-1.05,y-.92,z,z+1.3));k.use('lino',clay(['#d8b25c','#7fa6ad','#c9786a'][f]),()=>k.box(x-.5,x+2.3,y-.92,y,z+1.26,z+1.3))}}}
  blockOf(-24,-1,-31,'#e6dcc0');blockOf(5,30,-37,'#d5dfd8');blockOf(-58,-32,-44,'#e3cfc0')
  k.use('ashlar',[.55,.55,.54],()=>k.box(-60,60,-3.1,-3.05,-20.5,-16,{cut:4}))
  const tree=(x,z,h)=>{k.use('pine',[.4,.33,.27],()=>k.cyl(x,z,.09,-3.3,-3.1+h*.5,7,.05));k.ghost(()=>k.use('leaves',[1.5,1.5,1.3],()=>{for(let i=0;i<9;i++){const a=i*2.4,r=h*.16*(i?1:0);k.ball(x+r*cos(a),-3.1+h*(.55+.05*(i%4)),z+r*sin(a),h*(.17+.02*(i%3)),9)}}))}
  for(const [x,z,h] of [[-8,-13,4.2],[-3.4,-14.6,4.8],[2.2,-12.5,3.9],[7.5,-14,4.6],[-15,-13.5,4.4],[13,-13,4]])tree(x,z,h)
  // A small car by the kerb
  const car=(x,z,c)=>k.at({x,y:-3.05,z},()=>{k.use('lino',clay(c),()=>{k.sheet(24,12,(u,v)=>{const t=u*2-1,a=v*PI,w=.72*(1-.25*abs(t)**4),h=.72+.06*cos(t*3)-.32*abs(t)**5;return [t*2,.28+h*sin(a)**.7*.62,-w*cos(a)]});k.sheet(20,10,(u,v)=>{const t=u*2-1,a=v*PI,w=.6*(1-.2*t*t);return [-.15+t*1.05,.75+.62*(1-abs(t)**3.2)*sin(a)**.6,-w*cos(a)]})});k.use('dark',[.07,.09,.1],()=>{for(const s of [-1,1])k.box(-.85,.5,.95,1.2,s*.55,s*.6)});k.use('dark',[.03,.03,.03],()=>{for(const q of [-1.2,1.2])for(const s of [-1,1])k.at({x:q,y:.3,z:s*.62,roll:90},()=>k.cyl(0,0,.3,-.08,.08,16))})})
  car(-5.2,-17.2,'#7fa6ad');car(1.5,-17.1,'#b9403a')
  const done=k.done();done.sky={sun,zenith:'#3a78c0',horizon:'#cfdde4',glow:'#ffe8c0',cloud:.5};done.start={at:[2.6,.01,2.85],to:[.4,1.2,2.7]};return done
}
