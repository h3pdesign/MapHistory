import * as T from 'three'
import {black,brass,copper,cream,dull,glass,iron,lampLight,red,steel,white,wood} from './parts.js'

// Electric and diesel locomotives, railcars and high-speed trains. Of long trains the model shows the leading car.
const flip=[1,-1],paint=c=>[c,'enamel'],grille=['#2b2d30','iron']
/** The edges of doors. */
const doors=(s,list,ya,yb,edge=grille,wide=.62)=>{for(const x of list){for(const e of flip)s.side(x+e*wide/2-.014,x+e*wide/2+.014,ya,yb,edge,.012)}}
/** A nose that thins out over long metres before end. ends: what is left of it at the tip. */
const eased=(x,end,long,power=2)=>Math.max(0,1-Math.max(0,(x-(end-long))/long)**power)

export const motors={
  siemens(k){
    // The little engine of 1879 with one of its three carriages. Its driver sat astride.
    const green=paint('#34503c'),r=.14
    for(const x of [.36,-.36])k.wheelset(x,r,{tone:iron,spokes:0,wide:.05,hub:.04})
    for(const s of flip){k.box([0,.24,s*.36],[1.4,.12,.05],iron);k.box([0,.42,s*.3],[1.2,.2,.03],green)}
    k.pad([0,.5,0],[1.15,.36,.56],green,[],.05);k.pad([-.05,.75,0],[.8,.14,.34],['#4a2c1c','leather'],[],.06);k.box([.5,.75,0],[.12,.28,.3],iron)
    k.turned([[-.3,.01],[-.3,.17],[.3,.17],[.3,.01]],copper,{n:24,centre:[0,.3,0]});k.bar([.52,.8,0],[.52,1.0,0],.015,steel);k.bar([.52,1,-.14],[.52,1,.14],.014,brass);k.vase([[.88,.05],[.9,.05]],brass,[.36,0,.05],16)
    for(const e of flip)k.box([e*.72,.27,0],[.05,.14,.5],iron);k.bar([.05,.03,0],[.05,.24,0],.02,copper)
    const m=-2.05;for(const x of [.6,-.6])k.wheelset(m+x,.14,{tone:iron,spokes:0,wide:.05,hub:.04})
    k.box([m,.27,0],[2.2,.08,.62],wood);for(const e of flip)k.box([m+e*1.05,.62,0],[.05,.68,.62],wood);k.box([m,.52,0],[2.05,.05,.7],wood);k.box([m,.78,0],[2.05,.42,.035],wood)
    for(const s of flip){k.box([m,.2,s*.52],[2,.03,.18],wood);for(const x of [-.9,.9])k.bar([m+x,.27,s*.33],[m+x,.21,s*.55],.012,iron)}k.bar([-.72,.27,0],[m+1.1,.27,0],.02,iron)
    k.track(-3.7,1.4,{gap:.42,third:true,long:.95})
  },
  crocodile(k){
    const green=paint('#2f4a36'),r=.675
    for(const e of flip){
      const X=x=>e*x,at=[3.05,4.75,6.45]
      k.engine({at:at.map(X),r,c:.3,spokes:14,tone:red,main:0,gear:false});k.wheelset(X(8.25),.475,{spokes:10})
      // The jackshaft turns with the wheels and moves them by slanting and level rods.
      for(const s of flip){const Z=s*(k.across+.24),c=.3,a=[X(1.72),1.02],pose=(x,y)=>d=>{const q=-d/r+(s>0?0:-Math.PI/2);return new T.Matrix4().makeTranslation(x+Math.cos(q)*c,y+Math.sin(q)*c,Z)}
        k.moves(pose(...a),()=>{k.bar([0,0,0],[X(3.05)-a[0],r-a[1],0],.055,steel,.055,10);k.bar([0,0,0],[X(4.75)-a[0],r-a[1],0],.045,steel,.045,10);k.spun([[-.05,.01],[-.05,.12],[.05,.12],[.05,.01]],steel,18)})
        k.moves(d=>new T.Matrix4().makeRotationZ(-d/r+(s>0?0:-Math.PI/2)).setPosition(a[0],a[1],s*(k.across+.13)),()=>{k.spun([[-.05,.01],[-.05,.42],[.05,.42],[.05,.01]],red,28);k.box([-.24,0,s*.04],[.3,.5,.05],red)})
        k.box([X(5),1.32,s*1.2],[8.2,.14,.08],black);k.box([X(5.2),1.42,s*1.15],[7.9,.04,.55],black)}
      k.box([X(5.3),1.05,0],[7.6,.45,1.1],black)
      // The long low snout with its gratings
      k.pad([X(5.35),2.08,0],[6.7,1.3,1.75],green,[],.1);k.box([X(5.35),2.76,0],[6.5,.06,1.6],green);for(const s of flip)for(let i=0;i<5;i++){k.box([X(2.85+i*1.2),2.15,s*.88],[.85,.62,.015],i%2?green:grille);k.box([X(2.85+i*1.2),2.15,s*.885],[.9,.02,.02],green)}
      for(const s of flip)k.bar([X(2.1),2.95,s*.72],[X(8.5),2.95,s*.72],.018,steel,.018,6)
      k.buffers(X(9.1),e);k.box([X(8.85),1.42,0],[.6,.05,2.7],black);for(const s of flip)k.lamp(X(9.05),1.62,s*.85,.13,black,e);k.lamp(X(8.72),2.95,0,.13,black,e);k.steps(X(8.6),1.25,[.4,.75])
    }
    k.pad([0,2.62,0],[4.4,2.5,2.92],green,[],.08);k.roof(-2.45,2.45,1.52,3.84,.32,paint('#4c4f50'))
    for(const s of flip)for(const [x,w] of [[-1.72,.55],[-.62,.8],[.62,.8],[1.72,.55]]){k.box([x,3.2,s*1.465],[w,.7,.015],glass);k.box([x,2.8,s*1.47],[w+.1,.04,.03],steel)}
    for(const e of flip)for(const s of flip)k.box([e*2.205,3.3,s*.98],[.015,.62,.66],glass)
    for(const s of flip)k.box([0,1.72,s*1.47],[4.2,.03,.01],cream),k.sign(0,2.25,s*1.47,.9,.2)
    k.pantograph(1.35,4.12,{high:1});k.pantograph(-1.35,4.12,{down:true});k.track(-10.4,10.4)
  },
  zeppelin(k){
    const silver=['#c3c6c6','bright'],r=.5
    for(const x of [9.8,-9.8]){k.wheelset(x,r,{tone:dull,spokes:0});for(const s of flip)k.box([x,.62,s*(k.across+.14)],[.9,.2,.1],black)}
    const form=x=>{const a=Math.max(0,(x-9.6)/3.1),q=Math.sqrt(Math.max(.004,1-a*a)),b=Math.max(0,(-8.2-x)/4.4),t=1-.86*b**1.6;return {w:1.42*(.12+.88*q)*t,y0:x>0?1.75-1.35*Math.sqrt(q)+.0:.42+b*1.55,ys:1.75+.55*q*t,y1:1.85+1.0*q*(t*.92+.08)+b*.35,p:2.05,tuck:.3+.15*(1-q)}}
    const s=k.skin(form,[...k.tip(-12.6,-4.4,10).toReversed().map(x=>x).sort((a,b)=>a-b),...k.span(-7.6,9.4,14),...k.tip(12.7,3.1,14)],silver)
    s.windows(Array.from({length:12},(_,i)=>-6.7+i*1.22),.92,1.72,2.32);s.patch(10.9,12.3,x=>.42,1,glass,.014,true);for(const x of [11.35,11.85])s.patch(x-.03,x+.03,.4,1,silver,.022,true)
    doors(s,[8.6,-7.9],.75,2.35);s.side(-9,10.6,1.5,1.53,paint('#6d7072'),.006)
    // The screw of ash wood pushes from behind, its shaft slants upwards.
    k.vase([[2.75,.35],[2.95,.3],[3.0,.02]],silver,[-8.4,0,0]);for(const q of flip)for(let i=0;i<6;i++)k.tube([[-9.3-i*.28,2.55-i*.02,q*.42],[-9.38-i*.28,2.68-i*.02,q*.62]],[.045,.045],iron,{n:8})
    k.at([-12.62,2.18,0],[0,0,-.12],()=>k.moves(d=>new T.Matrix4().makeRotationX(d*1.6),()=>{k.turned([[-.42,.01],[-.34,.12],[-.1,.2],[.12,.2],[.12,.01]],silver,{n:22});for(let i=0;i<4;i++)k.at([-.05,0,0],[i*Math.PI/2,0,0],()=>k.loft([[.1,.05,.1],[.5,.13,.075],[.95,.15,.045],[1.3,.1,.025],[1.4,.02,.015]].map(([y,w,h])=>{const a=.75-y*.32;return Array.from({length:10},(_,j)=>{const q=j/10*Math.PI*2,u=Math.cos(q)*w,v=Math.sin(q)*h;return [u*Math.sin(a)*-1+v*Math.cos(a),y,u*Math.cos(a)+v*Math.sin(a)]})}),['#8a5a32','wood'],{smooth:true}))}))
    s.lamps(12.25,1.0,.12,silver);k.buffers(-11.4,-1,{tone:black,wide:1.6,apart:.62,r:.15,y:1.0});k.track(-14,14,{gap:.7})
  },
  hamburger(k){
    const violet=paint('#5b3d6b'),pale=paint('#e2d6b5'),r=.5
    k.bogie(0,[1.75,-1.75],r,{});for(const e of flip)k.bogie(e*17.3,[1.75,-1.75],r,{})
    const form=x=>{const q=eased(Math.abs(x),21,2.3,2.4);return {w:1.42*(.42+.58*Math.sqrt(q)),y0:.6,ys:2.55+.35*q,y1:2.75+1.05*Math.sqrt(q),p:2.5,tuck:.1}}
    for(const e of flip){
      const s=k.skin(form,e>0?[.28,...k.span(1,18.4,14),...k.tip(20.96,2.4,12)]:[...k.tip(-20.96,-2.4,12).toReversed(),...k.span(-18.4,-1,14),-.28].sort((a,b)=>a-b),violet)
      const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.side(...X(.28,20.9),2.02,3.02,pale,.008);s.windows(Array.from({length:9},(_,i)=>e*(2.2+i*1.55)),1.05,2.1,2.9)
      // Windscreen, coupling cover, the engine room with its louvres
      s.patch(...X(19.6,20.5),x=>s.level(x,2.32),x=>s.level(x,2.98),glass);for(const q of flip){k.box([e*20.72,2.62,q*.27],[.05,.6,.48],glass);k.lamp(e*20.62,1.25,q*.6,.13,violet,e)}
      s.windows([16.6,17.3,18].map(x=>e*x),.45,1.2,1.75,grille);doors(s,[e*1.15,e*18.9],.8,2.95);k.pad([e*21,.98,0],[.5,.46,.6],violet,[],.12);s.patch(...X(.6,18.8),.93,1,paint('#8b8d90'),.01,true)
      for(let i=0;i<4;i++)k.box([e*(4+i*3.4),3.84,0],[.6,.12,.34],paint('#8b8d90'))
    }
    k.box([0,2.05,0],[.6,2.7,2.45],['#2a2a2c','rubber']);k.track(-22.4,22.4,{gap:.7})
  },
  zephyr(k){
    const bright=['#cfd3d6','bright'],r=.46
    k.bogie(6.6,[1.25,-1.25],r,{high:.24});k.bogie(-7.3,[1.2,-1.2],r,{high:.24})
    // The shovel nose leans back, the body is made of fluted stainless steel.
    const lean=h=>8.95-Math.max(0,h-1.2)**1.35*.62,form=x=>({w:x>6.9?1.38*(1-.42*((x-6.9)/2.2)**2.4):1.38,y0:.42,ys:x>7.1?Math.max(1.0,2.85-(x-7.1)**1.5*.68):2.85,y1:x>6.6?Math.max(1.25,3.62-(x-6.6)**1.7*.6):3.62,p:2.5,tuck:.14})
    const s=k.skin(form,[...k.span(-8.95,6.5,16),6.7,7,7.3,7.6,7.9,8.15,8.4,8.6,8.75,8.88,8.97],bright)
    for(let i=0;i<7;i++){s.side(-8.95,6.9,1.02+i*.1,1.05+i*.1,dull,.012);s.side(-8.95,6.9,1.055+i*.1,1.09+i*.1,bright,.03)}
    for(let i=0;i<5;i++)s.side(-8.95,6.6,2.86+i*.09,2.885+i*.09,dull,.012)
    s.side(-8.95,-1.6,1.95,2.6,black,.008);s.windows(Array.from({length:5},(_,i)=>-7.9+i*1.3),.95,2.0,2.55);s.side(5.3,6.6,2.05,2.62,glass)
    s.patch(7.12,7.92,x=>.3+.05,1,glass,.014,true);s.patch(7.4,7.46,.3,1,bright,.022,true);s.patch(7.0,7.94,.985,1,bright,.024,true)
    for(let i=0;i<9;i++)s.patch(8.18+i*.07,8.2+i*.07,.62,1,dull,.014,true)
    k.lamp(8.02,3.0,0,.19,bright);k.lamp(8.72,1.72,0,.12,bright);doors(s,[4.6,-8.4],.6,2.7);for(let i=0;i<3;i++)s.side(1+i*1.1,1.8+i*1.1,1.95,2.55,grille)
    k.knuckle(8.85,1,.75);k.box([-9.1,2,0],[.3,2.8,2.4],['#2a2a2c','rubber']);k.vase([[3.55,.2],[3.8,.18],[3.8,.1]],black,[2.6,0,.3],16);k.vase([[3.55,.2],[3.8,.18],[3.8,.1]],black,[2.6,0,-.3],16)
    k.track(-10.4,10.4,{gap:.6})
  },
  gg1(k){
    const green=paint('#1f3a2c'),gold=paint('#d9b04a'),r=.724
    for(const e of flip){k.engine({at:[2.1,4.2,6.3].map(x=>e*x),r,spokes:14,tone:black,coupled:false,c:0,gear:false,box:false});k.bogie(e*9.35,[.95,-.95],.457,{});for(const s of flip){k.box([e*4.2,1.16,s*(k.across+.2)],[6.3,.26,.14],black);for(const x of [2.1,4.2,6.3])k.box([e*x,r,s*(k.across+.22)],[.36,.42,.16],dull)}}
    // One welded skin: low at both ends, high in the middle, by Raymond Loewy
    const form=x=>{const a=Math.abs(x),m=a<2.2?1:a>4.1?0:.5+.5*Math.cos((a-2.2)/1.9*Math.PI),q=eased(a,12.05,1.5,2.6),n=Math.sqrt(q);return {w:(1.02+.45*m-.1*Math.max(0,a-4.1)/8)*(.3+.7*n),y0:1.3,ys:2.35+.95*m-.3*(1-n),y1:2.95+1.35*m-.75*(1-n)-.12*Math.max(0,a-4.1)/8,p:2.3,tuck:0}}
    const s=k.skin(form,[...k.tip(-12,-1.7,9).sort((a,b)=>a-b),...k.span(-10,-4.4,6),...k.span(-4.1,4.1,18),...k.span(4.4,10,6),...k.tip(12,1.7,9)].sort((a,b)=>a-b),green)
    for(let i=0;i<5;i++)s.side(-11.9,11.9,x=>1.62+i*.085+.0,x=>1.645+i*.085,gold,.01)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.windows([e*1.65],.55,3.0,3.5);s.patch(...X(2.75,3.12),x=>.62,x=>.8,glass,.016);s.side(...X(4.8,9.4),2.15,2.55,grille);k.lamp(e*12.0,2.05,0,.16,green,e);k.pad([e*11.4,1.0,0],[1.1,.75,2.3],green,[],.25);k.knuckle(e*11.8,e);k.pantograph(e*2.6,4.05,{high:.75,down:e<0,tone:dull});for(const q of flip)k.bar([e*4.3,3.05,q*.7],[e*10.8,2.85,q*.6],.016,steel,.016,6)
      for(const q of flip)k.ladder(e*10.9,.35,1.3,1.18,q)}
    doors(s,[0],1.55,3.3);k.track(-13.6,13.6,{gap:.6})
  },
  e94(k){
    const green=paint('#3b4d3a'),grey=paint('#7d8183'),r=.625
    for(const e of flip){
      const X=x=>e*x;for(const x of [2.25,4.55,6.85])k.wheelset(X(x),r,{spokes:14,tone:black})
      for(const s of flip){k.box([X(4.55),1.0,s*(k.across+.2)],[5.9,.42,.1],black);for(const x of [2.25,4.55,6.85]){k.box([X(x),r,s*(k.across+.26)],[.32,.36,.14],dull);for(const o of [-.34,.34])k.bar([X(x+o),.5,s*(k.across+.26)],[X(x+o),.8,s*(k.across+.26)],.06,dull,.06,8)}}
      // Long hoods to both sides, each on a frame of its own
      k.pad([X(6.2),2.12,0],[4.75,1.62,1.95],green,[],.1);for(const s of flip)for(let i=0;i<3;i++)for(let j=0;j<6;j++)k.box([X(4.85+i*1.35),1.72+j*.16,s*.985],[1.05,.05,.03],grey)
      k.box([X(6.3),1.28,0],[5,.12,2.9],black);k.buffers(X(8.65),e);for(const s of flip){k.lamp(X(8.62),1.62,s*.85,.13,black,e);k.bar([X(4.2),1.95,s*1.4],[X(8.4),1.95,s*1.4],.018,steel,.018,6);for(let i=0;i<5;i++)k.bar([X(4.2+i*1.05),1.3,s*1.4],[X(4.2+i*1.05),1.95,s*1.4],.016,steel,.016,6)}k.lamp(X(8.62),3.0,0,.13,black,e);k.steps(X(8.2),1.3,[.4,.75])
      for(const s of flip)k.box([X(3.82),3.12,s*.95],[.02,.62,.62],glass)
    }
    k.pad([0,2.55,0],[7.6,2.45,2.95],green,[],.08);k.roof(-3.95,3.95,1.52,3.76,.3,grey)
    for(const s of flip){for(const x of [-3.25,3.25]){k.box([x,3.12,s*1.48],[.7,.62,.015],glass);k.box([x,2.76,s*1.49],[.8,.04,.03],steel)}for(const x of [-1.6,0,1.6]){k.box([x,3.2,s*1.48],[1.1,.4,.015],glass);for(let j=0;j<5;j++)k.box([x,2.05+j*.15,s*1.485],[1.15,.05,.03],grey)}for(const x of [-2.45,2.45])k.box([x,2.5,s*1.48],[.6,1.9,.01],['#33432f','enamel']);k.sign(0,1.65,s*1.485,.9,.18)}
    k.pantograph(2.5,4.03,{high:1.05});k.pantograph(-2.5,4.03,{down:true});for(let i=0;i<5;i++)k.bar([-1.2+i*.6,4.1,0],[-1.2+i*.6,4.32,0],.05,['#6b4a34','enamel'],.03,8);k.bar([-1.2,4.34,0],[1.2,4.34,0],.02,copper)
    k.track(-10.4,10.4)
  },
  f7(k){
    // The red and silver of the Santa Fe is the best known of its many liveries.
    const silver=['#c9cdd0','bright'],redPaint=paint('#a8201d'),yellow=paint('#e0b53c'),r=.508
    for(const x of [4.7,-4.7])k.bogie(x-.1,[1.37,-1.37],r,{high:.24,tone:['#8f9396','iron']})
    // The bulldog nose
    const form=x=>{const a=Math.max(0,(x-6.05)/1.55),q=Math.sqrt(Math.max(.02,1-a**2.3)),c=x>5.5?Math.min(1,(x-5.5)/.75):0,z=c*c*(3-2*c);return {w:1.53*(.32+.68*q),y0:.95-.5*z,ys:3.35-z*.72-.55*(1-q),y1:4.15-z*1.05-.72*(1-q),p:2.4,tuck:x>5.8?.08:0}}
    const s=k.skin(form,[...k.span(-7.55,5.4,14),5.5,5.6,5.7,5.8,5.9,6,6.1,6.25,...k.tip(7.6,1.2,9)],silver)
    s.patch(4.25,7.58,x=>.02,1,redPaint,.008,true);s.side(-7.55,4.25,x=>3.02,x=>3.4,redPaint,.008);s.side(-7.55,4.3,2.96,3.02,yellow,.012);for(const e of [4.25])s.patch(e-.05,e+.03,.02,1,yellow,.013,true)
    s.side(4.2,7.56,x=>1.0,x=>1.06,yellow,.014);s.side(6.4,7.58,1.62,1.72,yellow,.014)
    s.patch(5.62,6.0,x=>.56,x=>.94,glass,.02);s.side(4.72,5.28,2.72,3.25,glass,.016)
    s.end(7.6,redPaint);k.lamp(7.62,2.2,0,.2,redPaint);k.box([7.63,1.65,0],[.02,.28,.62],yellow);k.box([7.64,1.65,0],[.02,.2,.5],redPaint)
    s.side(-6.6,3.7,2.62,2.94,grille,.012);for(let i=0;i<14;i++)s.side(-6.5+i*.75,-6.46+i*.75,2.62,2.94,silver,.02);for(const x of [-3.6,.4])s.windows([x],.4,2.05,2.5);for(let i=0;i<9;i++)s.side(-7.5,3.9,1.08+i*.1,1.11+i*.1,dull,.01)
    doors(s,[4.05,-6.9],1.05,2.95);for(const x of [-5.4,-4.2,-3,-1.8])k.vase([[4.05,.42],[4.2,.4],[4.2,.1]],dull,[x,0,0],20);for(const x of [.2,1.5])k.vase([[4.05,.17],[4.3,.15],[4.3,.08]],black,[x,0,0],16);k.box([2.9,4.25,.25],[.7,.12,.12],brass)
    k.pad([7.25,.55,0],[.8,.42,2],redPaint,[],.18);k.knuckle(7.5,1,.85);k.box([0,.72,0],[3.6,.55,2.3],black);k.box([-7.65,2.2,0],[.2,2.3,1],['#2a2a2c','rubber']);k.track(-9,9.2,{gap:.58})
  },
  v200(k){
    const wine=paint('#8d1a22'),slate=paint('#3a3f44'),pale=paint('#d9dbd8'),r=.475
    for(const x of [5.75,-5.75])k.bogie(x,[1.6,-1.6],r,{high:.22})
    const form=x=>{const a=Math.abs(x),q=eased(a,8.75,1.35,2.5),n=Math.sqrt(q),t=Math.max(0,(a-6.7)/1.6),z=Math.min(1,t);return {w:1.5*(.5+.5*n),y0:.72,ys:3.1-.75*z*z,y1:4.1-.98*z*z*(3-2*z)-.25*(1-n),p:2.5,tuck:.06}}
    const s=k.skin(form,[...k.tip(-8.7,-1.4,9),...k.span(-7.1,-6.6,3),...k.span(-6,6,14),...k.span(6.6,7.1,3),...k.tip(8.7,1.4,9)].sort((a,b)=>a-b),wine)
    s.side(-8.66,8.66,.78,1.42,slate,.008);s.patch(-6.6,6.6,.84,1,slate,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      // The bright V on the front and the band along the side
      s.side(...X(0,8.69),x=>1.5+Math.max(0,Math.abs(x)-6.9)*-.05,x=>1.6,pale,.013);k.tube([[e*8.6,2.05,.72],[e*8.79,1.72,.36],[e*8.8,1.45,0],[e*8.79,1.72,-.36],[e*8.6,2.05,-.72]],Array(5).fill(.035),pale,{n:8})
      s.patch(...X(7.18,7.86),.56,1,glass,.016,true);s.patch(...X(7.15,7.9),.985,1,wine,.03,true);s.side(...X(6.25,6.95),2.5,3.08,glass,.014)
      s.lamps(e*8.58,1.86,.13,pale,e);k.lamp(e*8.66,2.55,0,.12,pale,e);k.buffers(e*8.55,e,{tone:slate,wide:2.3,high:.3});for(const q of flip)k.ladder(e*6.6,.45,1.2,1.42,q)}
    s.windows([-2.9,-1.5,0,1.5,2.9],.7,2.5,3.0);for(const x of [-4.45,4.45])s.side(x-.75,x+.75,2.0,3.05,grille,.012);for(const e of flip)doors(s,[e*5.85],1.05,3.05);for(const x of [-3.2,3.2]){k.vase([[4.02,.5],[4.2,.48],[4.2,.1]],slate,[x,0,0],24);k.box([x-1.1,4.15,0],[.35,.16,.7],black)}
    k.box([0,.62,0],[4.6,.55,2.4],black);k.track(-10.2,10.2)
  },
  tee(k){
    const wine=paint('#8a1420'),pale=paint('#e8dcb8'),r=.45
    k.bogie(6.35,[1.7,-1.7],r,{high:.22});k.bogie(-6.6,[1.7,-1.7],r,{high:.22})
    // Behind the bulging nose the driver looks out from a dome on the roof.
    const form=x=>{const a=Math.max(0,(x-6.6)/2.9),q=Math.sqrt(Math.max(.004,1-a**2.1)),h=x>5.4?Math.min(1,(x-5.4)/2.4):0,z=h*h*(3-2*h);return {w:1.45*(.14+.86*q),y0:.55+.35*(1-q),ys:2.72-.75*z-.25*(1-q),y1:3.6-.75*z-.75*(1-q),p:2.35,tuck:.12}}
    const s=k.skin(form,[...k.span(-9.4,5.2,16),5.4,5.8,6.2,6.6,7,...k.tip(9.5,2.4,12)],wine)
    s.side(-9.4,8.7,x=>x>5.4?2.3-.52*Math.min(1,(x-5.4)/3):2.3,x=>x>5.4?2.42-.52*Math.min(1,(x-5.4)/3):2.42,pale,.012);s.side(-9.4,9.3,.62,.95,['#33363a','enamel'],.008);s.patch(-9.4,5,.88,1,paint('#9a9da0'),.008,true)
    const c=k.skin(x=>{const a=Math.max(0,(x-5.6)/.95),b=Math.max(0,(4.1-x)/1.1),q=Math.sqrt(Math.max(.01,1-a*a))*Math.sqrt(Math.max(.01,1-b*b));return {w:1.18*(.3+.7*q),y0:2.9,ys:3.3+.32*q,y1:3.4+.72*q,p:2.6,tuck:0}},[3,3.05,3.15,3.35,3.7,4.1,4.6,5.1,5.6,5.9,6.15,6.35,6.48,6.54],wine)
    c.patch(5.55,6.42,.12,.64,glass,.014);k.box([6.48,3.42,0],[.12,.36,1.1],glass);c.side(4.4,5.35,3.3,3.72,glass,.014)
    s.lamps(8.95,1.4,.14,pale);for(const q of flip){s.side(2.2,3.9,1.2,2.1,grille,.012);s.side(-1.4,.6,1.2,2.1,grille,.012)}k.lamp(9.46,1.95,0,.13,pale);k.box([9.52,1.5,0],[.06,.2,.62],pale)
    s.windows([-8.2,-6.9,-5.6,-4.3],.95,1.75,2.23);doors(s,[4.75,-3.1],.75,2.65);k.vase([[3.5,.55],[3.72,.52],[3.72,.1]],grille,[1.4,0,0],24);k.box([-.4,3.66,0],[.8,.16,.6],black);k.box([-9.55,2,0],[.3,2.7,2.5],['#2a2a2c','rubber']);k.pad([9.15,.72,0],[.7,.4,.9],wine,[],.14)
    k.track(-10.9,10.9)
  },
  deltic(k){
    const green=paint('#24472f'),lime=paint('#8fae3f'),r=.546
    for(const x of [6.9,-6.9])k.bogie(x,[2.06,0,-2.06],r,{high:.24})
    // Two short noses with a windscreen above them
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-8.45)/.62)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,10.5,.9,2.6));return {w:1.34*(.62+.38*q),y0:.82,ys:2.95-.62*z-.2*(1-q),y1:3.92-1.08*z-.25*(1-q),p:2.6,tuck:.04}}
    const s=k.skin(form,[...k.tip(-10.42,-1,8),...k.span(-9.3,-8.3,7),...k.span(-7.6,7.6,12),...k.span(8.3,9.3,7),...k.tip(10.42,1,8)].sort((a,b)=>a-b),green)
    s.side(-10.4,10.4,.86,1.16,lime,.008);s.side(-8.4,8.4,1.95,1.98,white,.012)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(8.52,8.95),.6,1,glass,.016,true);s.patch(...X(8.5,8.98),.98,1,green,.03,true);s.side(...X(7.75,8.3),2.35,2.92,glass,.014);k.box([e*10.43,1.95,0],[.04,.95,1.4],paint('#e4b61e'));k.box([e*10.46,2.2,0],[.03,.26,.85],lampLight);for(const q of flip)k.lamp(e*10.38,1.32,q*.75,.08,green,e);k.buffers(e*10.42,e,{y:1.02,wide:2.4,high:.32,tone:red});doors(s,[e*7.2],1.0,2.92)
      for(const x of [2.1,5.0]){k.vase([[3.85,.55],[4.0,.52],[4.0,.1]],grille,[e*x,0,0],24);k.box([e*(x-1.35),3.92,0],[.5,.14,.42],black)}}
    for(const x of [-5.4,-2.7,2.7,5.4])s.side(x-.75,x+.75,2.4,2.88,grille,.012);s.windows([-4,0,4],.6,2.45,2.8);k.box([0,.62,0],[4.4,.6,2.35],black);for(const q of flip)k.sign(-.6,1.55,q*1.36,1.5,.16,red);k.track(-12,12)
  },
  shinkansen(k){
    const ivory=paint('#eeeadd'),blue=paint('#1d4b91'),r=.455,E=12.4
    for(const x of [8.4,-8.75])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const form=x=>{const a=Math.max(0,(x-7.9)/(E+.1-7.9)),q=Math.sqrt(Math.max(.002,1-a**2.15)),h=Math.max(0,(x-6.9)/3.9),z=Math.min(1,h)**2*(3-2*Math.min(1,h));return {w:1.69*(.1+.9*q),y0:.42+.35*(1-q),ys:2.95-1.05*z-.35*(1-q),y1:3.85-1.05*z-.95*(1-q),p:2.35,tuck:.13}}
    const s=k.skin(form,[...k.span(-12.1,6.6,18),6.9,7.3,7.7,8.1,...k.tip(E,4,15)],ivory)
    const drop=x=>.55*Math.min(1,Math.max(0,(x-8)/3.2))**1.4;s.side(-12.1,11.75,x=>1.95-drop(x),x=>2.72-drop(x)*1.45,blue,.01);s.side(-12.1,11.6,.45,.86,blue,.01)
    s.windows(Array.from({length:15},(_,i)=>-10+i*1.02),.62,2.02,2.6);doors(s,[-11.1,6.35],.95,2.85);s.side(7.15,7.75,2.1,2.62,glass,.02)
    // Windscreen of two panes with corner windows
    s.patch(8.15,9.35,x=>.47,1,glass,.016,true);s.patch(8.1,9.4,.982,1,ivory,.026,true);for(const x of [8.62])s.patch(x-.03,x+.03,.47,.72,ivory,.026)
    // The round cap over the coupling was lit from inside
    k.ball([E-.22,1.42,0],[.52,.52,.62],paint('#d9dfe0'),{n:28});for(const q of flip)for(const o of [0,.3])k.lamp(E-1.05-o*.35,1.62,q*(.95+o),.13,ivory)
    k.loft([[10.2,1.45],[11.4,1.2],[12.1,.75]].map(([x,w])=>[[x,.16,-w],[x,.62,-w],[x,.62,w],[x,.16,w]]),['#3a3d40','enamel']);for(const x of [-6.3,-2.6,1.2,4.9])k.box([x,3.88,0],[1.7,.22,1.5],paint('#d8d8d2'));k.box([-12.25,2.1,0],[.3,2.9,2.7],['#2a2a2c','rubber']);k.pantograph(-9.4,3.86,{high:.85,tone:dull});k.track(-13.7,13.8,{sleeper:['#9c988d','iron'],gap:.6})
  },
  hst(k){
    const blue=paint('#1c3f73'),yellow=paint('#f0c21f'),grey=paint('#b9bdbd'),r=.51
    for(const x of [5.15,-5.15])k.bogie(x,[1.295,-1.295],r,{high:.24})
    // A wedge with a single large pane
    const form=x=>{const t=Math.max(0,x-6.2),z=Math.min(1,t/1.6);return {w:1.36*(1-.18*Math.max(0,(x-7.4)/1.5)**2),y0:.62,ys:Math.max(1.55,2.95-1.18*z**1.25),y1:x>6.2?Math.max(1.62,3.85-t*1.02-Math.max(0,x-7.9)*.55):3.85,p:x>6.2?2.6+z*2.4:2.6,tuck:.08}}
    const s=k.skin(form,[...k.span(-8.7,6.1,14),6.3,6.5,6.8,7.1,7.4,7.6,7.8,8,8.25,8.5,8.7,8.82,8.88],blue)
    s.patch(7.72,8.88,x=>.02,1,yellow,.022,true);s.side(4.2,8.86,x=>x<7.72?1.05:1.0,x=>1.62,yellow,.012);s.side(-8.7,4.2,x=>1.05,x=>1.62,yellow,.012);s.side(-8.7,3.9,2.0,2.95,grey,.01)
    s.patch(6.42,7.6,x=>.55,1,glass,.016,true);s.side(5.35,5.95,2.05,2.6,glass,.016);doors(s,[4.9],1.0,2.85);doors(s,[-7.7],1.0,2.85)
    for(const x of [-6.1,-4.6,2.6])s.side(x-.62,x+.62,2.1,2.88,grille,.014);for(const x of [-2.6,-1.2,.2])s.side(x-.5,x+.5,2.45,2.88,grille,.014)
    k.box([8.89,1.14,0],[.02,.98,2.28],yellow);k.box([8.92,1.32,0],[.04,.3,2.0],glass);for(const q of flip)for(const o of [.6,.85])k.lamp(8.9,1.32,q*o,.09,yellow);k.pad([8.55,.72,0],[.95,.5,2.35],['#2d3033','enamel'],[],.16);for(const x of [-6,-4.4])k.vase([[3.8,.6],[3.95,.58],[3.95,.1]],grille,[x,0,0],24);k.box([-.8,3.9,0],[.9,.14,.6],black);k.box([0,.66,0],[4.4,.62,2.3],black);k.box([-8.85,2.1,0],[.3,2.8,2.4],['#2a2a2c','rubber'])
    k.track(-10.3,10.3)
  },
  tgv(k){
    const orange=paint('#e2601f'),grey=paint('#54585c'),pale=paint('#e9e7df'),r=.46,E=11.05
    for(const x of [6.95,-7.05])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-5.9)/(E-5.9)),q=Math.sqrt(Math.max(.01,1-t**4.6));return {w:1.41*(1-.3*t*t)*(.25+.75*q),y0:.42+.2*(1-q),ys:2.85-1.6*t**1.1-.12*(1-q),y1:3.8-2.35*t**1.12-.1*(1-q),p:2.5+t,tuck:.12}}
    const s=k.skin(form,[...k.span(-11,5.6,16),5.9,6.4,7,7.6,8.2,8.8,9.3,9.7,10,10.3,10.55,10.75,10.9,11,11.04],orange)
    s.patch(-11,8.2,.8,1,grey,.008,true);s.side(-11,10.4,x=>x>5.9?Math.max(.95,2.0-(x-5.9)*.22):2.0,x=>x>5.9?Math.max(1.1,2.62-(x-5.9)*.3):2.62,grey,.012);s.side(-11,10.2,x=>x>5.9?Math.max(.9,1.86-(x-5.9)*.21):1.86,x=>x>5.9?Math.max(.94,1.93-(x-5.9)*.21):1.93,pale,.014);s.side(-11,10.8,.44,.78,grey,.012)
    s.patch(7.15,8.5,x=>.58,1,glass,.018,true);s.side(5.5,6.1,2.05,2.58,glass,.02);doors(s,[4.7,-10.1],.8,2.75);for(const x of [-7.6,-5.6,-3.6,-1.6,.6,2.6])s.side(x-.75,x+.75,2.1,2.55,grille,.02)
    s.side(9.55,10.35,x=>1.34-(x-9.55)*.16,x=>1.56-(x-9.55)*.2,lampLight,.02);k.box([8.9,1.98,0],[.3,.06,.7],grille);k.pantograph(-4.2,3.72,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.2,3.72,{style:'arm',down:true,tone:dull});for(let i=0;i<4;i++)k.box([.4+i*1.1,3.84,0],[.8,.14,1.1],grey);k.box([-11.15,2.1,0],[.3,2.7,2.4],['#2a2a2c','rubber'])
    k.track(-12.6,12.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  ice1(k){
    const pale=paint('#e9e9e4'),stripe=paint('#c21f2b'),rose=paint('#d98f97'),r=.52,E=10.25
    for(const x of [5.75,-5.75])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-5.5)/(E-5.5)),q=Math.sqrt(Math.max(.004,1-t**3.4));return {w:1.53*(.18+.82*q),y0:.35+.2*(1-q),ys:2.75-1.25*t**1.35-.25*(1-q),y1:3.84-2.0*t**1.5-.35*(1-q),p:2.4,tuck:.12}}
    const s=k.skin(form,[...k.span(-10.2,5.2,15),5.5,6,6.5,7,7.5,8,...k.tip(E-.02,1.9,10)],pale)
    const fall=x=>x>5.5?(x-5.5)**1.4*.105:0;s.side(-10.2,9.9,x=>1.32-fall(x)*.45,x=>1.62-fall(x)*.62,stripe,.012);s.side(-10.2,9.8,x=>1.12-fall(x)*.35,x=>1.27-fall(x)*.42,rose,.012);s.side(-10.2,10,.38,.72,paint('#6d7276'),.01)
    s.patch(6.95,8.75,x=>.52,1,glass,.016,true);s.side(5.75,6.45,2.0,2.55,glass,.014);doors(s,[4.9],.75,2.65);for(const x of [-8.4,-6.6,-4.8,-1.2,.6,2.4])s.side(x-.7,x+.7,2.1,2.7,paint('#9da3a6'),.012);s.patch(-10.2,5,.86,1,paint('#8d9396'),.008,true)
    s.side(9.35,9.85,1.2,1.38,lampLight,.018);k.box([9.62,1.72,0],[.04,.02,.5],stripe);k.pantograph(-2.9,3.78,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.2,3.78,{style:'arm',down:true,tone:dull});for(let i=0;i<3;i++)k.box([.4+i*1.4,3.88,0],[1.0,.14,1.2],paint('#8d9396'));k.box([-10.35,2.1,0],[.3,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-11.8,11.7,{sleeper:['#9c988d','iron'],gap:.6})
  },
  fuxing(k){
    const silver=paint('#cfd4d6'),gold=paint('#c79a45'),redPaint=paint('#b5272d'),r=.46,E=13.6
    for(const x of [8.0,-8.9])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const form=x=>{const t=Math.max(0,(x-5)/(E-5)),q=Math.sqrt(Math.max(.002,1-t**3.2));return {w:1.68*(.1+.9*q),y0:.3+.2*(1-q),ys:2.7-1.55*t**1.2-.1*(1-q),y1:4.05-2.75*t**1.28-.2*(1-q),p:2.25,tuck:.14}}
    const s=k.skin(form,[...k.span(-12.6,4.7,17),5,5.6,6.3,7,7.8,8.6,9.4,10.2,...k.tip(E-.02,2.9,13)],silver)
    s.side(-12.6,6.6,x=>1.86,x=>2.66,['#1d2126','glass'],.01);const at=x=>1.62-Math.max(0,x-5.6)*.09;s.side(-12.6,12.7,x=>at(x)-.14,x=>at(x),gold,.013);s.side(-12.6,12.2,x=>at(x)-.24,x=>at(x)-.18,redPaint,.013);s.side(-12.6,12.9,.34,.7,paint('#70767a'),.01)
    s.windows(Array.from({length:13},(_,i)=>-10.6+i*1.2),.85,1.96,2.56,['#39444e','glass'],.016);doors(s,[-11.9,5.2],.8,2.75);s.side(6.75,7.35,1.92,2.4,glass,.016)
    // A dark mask runs from the windscreen down between the lights.
    s.patch(7.7,10.0,x=>.6,1,glass,.016,true);s.patch(10.0,11.6,x=>.74,1,['#23282d','enamel'],.013,true);s.side(11.0,12.35,x=>1.12+(12.35-x)*.22,x=>1.3+(12.35-x)*.24,lampLight,.018);s.side(10.9,12.4,x=>1.06+(12.4-x)*.22,x=>1.12+(12.4-x)*.22,redPaint,.016)
    k.pad([-6,4.03,0],[4.2,.3,1.9],paint('#aab0b3'),[],.12);k.pantograph(-9.6,3.98,{style:'arm',high:1.1,tone:dull});k.pad([1.5,4.05,0],[2.8,.24,1.7],paint('#aab0b3'),[],.1);k.box([-12.75,2.1,0],[.3,2.9,2.7],['#2a2a2c','rubber'])
    k.track(-14.2,14.8,{sleeper:['#9c988d','iron'],gap:.6})
  }
}
