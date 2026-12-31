import * as T from 'three'
import {black,brass,copper,cream,dull,glass,iron,lampLight,red,steel,white,wood} from './parts.js'

// Electric and diesel locomotives, railcars and high-speed trains. Of long trains the model shows the leading car.
const flip=[1,-1],paint=c=>[c,'enamel'],grille=['#2b2d30','iron']
/** The edges of doors. */
const doors=(s,list,ya,yb,edge=grille,wide=.62)=>{for(const x of list){for(const e of flip)s.side(x+e*wide/2-.014,x+e*wide/2+.014,ya,yb,edge,.012)}}
/** A nose that thins out over long metres before end. ends: what is left of it at the tip. */
const eased=(x,end,long,power=2)=>Math.max(0,1-Math.max(0,(x-(end-long))/long)**power)
/** A smooth line through measured points [x, value], for noses read off a photograph. It never swings beyond them. */
const through=points=>{
  const n=points.length,d=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0])),m=points.map((_,i)=>!i?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]))
  return x=>{if(x<=points[0][0])return points[0][1];let i=0;while(i<n-2&&x>points[i+1][0])i++;const [a,p]=points[i],[b,q]=points[i+1],h=b-a,t=Math.min(1,(x-a)/h),u=1-t;return p*(1+2*t)*u*u+m[i]*h*t*u*u+q*t*t*(3-2*t)-m[i+1]*h*t*t*u}
}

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
    const form=x=>{const a=Math.max(0,(x-9.6)/3.1),q=Math.sqrt(Math.max(.004,1-a*a)),b=Math.max(0,(-8.2-x)/4.4),t=1-.86*b**1.6;return {w:1.33*(.12+.88*q)*t,y0:x>0?1.75-1.35*Math.sqrt(q)+.0:.42+b*1.55,ys:1.75+.55*q*t,y1:1.8+1.0*q*(t*.92+.08)+b*.35,p:2.05,tuck:.3+.15*(1-q)}}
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
    k.bogie(0,[1.75,-1.75],r,{});for(const e of flip)k.bogie(e*16.9,[1.75,-1.75],r,{})
    const form=x=>{const q=eased(Math.abs(x),20.74,2.3,2.4);return {w:1.42*(.42+.58*Math.sqrt(q)),y0:.6,ys:2.55+.35*q,y1:2.75+1.05*Math.sqrt(q),p:2.5,tuck:.1}}
    for(const e of flip){
      const s=k.skin(form,e>0?[.28,...k.span(1,18.4,14),...k.tip(20.7,2.4,12)]:[...k.tip(-20.7,-2.4,12).toReversed(),...k.span(-18.4,-1,14),-.28].sort((a,b)=>a-b),violet)
      const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.side(...X(.28,20.64),2.02,3.02,pale,.008);s.windows(Array.from({length:9},(_,i)=>e*(2.2+i*1.55)),1.05,2.1,2.9)
      // Windscreen, coupling cover, the engine room with its louvres
      s.patch(...X(19.34,20.24),x=>s.level(x,2.32),x=>s.level(x,2.98),glass);for(const q of flip){k.box([e*20.46,2.62,q*.27],[.05,.6,.48],glass);k.lamp(e*20.36,1.25,q*.6,.13,violet,e)}
      s.windows([16.6,17.3,18].map(x=>e*x),.45,1.2,1.75,grille);doors(s,[e*1.15,e*18.9],.8,2.95);k.pad([e*20.71,.98,0],[.5,.46,.6],violet,[],.12);s.patch(...X(.6,18.8),.93,1,paint('#8b8d90'),.01,true)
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
    for(const e of flip){k.engine({at:[2.11,4.2,6.28].map(x=>e*x),r,spokes:14,tone:black,coupled:false,c:0,gear:false,box:false});k.bogie(e*9.55,[.965,-.965],.457,{});for(const s of flip){k.box([e*4.2,1.16,s*(k.across+.2)],[6.3,.26,.14],black);for(const x of [2.11,4.2,6.28])k.box([e*x,r,s*(k.across+.22)],[.36,.42,.16],dull)}}
    // One welded skin: low at both ends, high in the middle, by Raymond Loewy
    const form=x=>{const a=Math.abs(x),m=a<2.2?1:a>4.1?0:.5+.5*Math.cos((a-2.2)/1.9*Math.PI),q=eased(a,11.95,1.5,2.6),n=Math.sqrt(q);return {w:(1.12+.45*m-.1*Math.max(0,a-4.1)/8)*(.3+.7*n),y0:1.3,ys:2.35+.95*m-.3*(1-n),y1:2.95+1.35*m-.75*(1-n)-.12*Math.max(0,a-4.1)/8,p:2.3,tuck:0}}
    const s=k.skin(form,[...k.tip(-11.9,-1.7,9).sort((a,b)=>a-b),...k.span(-10,-4.4,6),...k.span(-4.1,4.1,18),...k.span(4.4,10,6),...k.tip(11.9,1.7,9)].sort((a,b)=>a-b),green)
    for(let i=0;i<5;i++)s.side(-11.8,11.8,x=>1.62+i*.085+.0,x=>1.645+i*.085,gold,.01)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.windows([e*1.65],.55,3.0,3.5);s.patch(...X(2.75,3.12),x=>.62,x=>.8,glass,.016);s.side(...X(4.8,9.4),2.15,2.55,grille);k.lamp(e*11.9,2.05,0,.16,green,e);k.pad([e*11.4,1.0,0],[1.1,.75,2.3],green,[],.25);k.knuckle(e*11.58,e);k.pantograph(e*2.6,4.05,{high:.75,down:e<0,tone:dull});for(const q of flip)k.bar([e*4.3,3.05,q*.7],[e*10.8,2.85,q*.6],.016,steel,.016,6)
      for(const q of flip)k.ladder(e*10.9,.35,1.3,1.24,q)}
    doors(s,[0],1.55,3.3);k.track(-13.6,13.6,{gap:.6})
  },
  e94(k){
    const green=paint('#3b4d3a'),grey=paint('#7d8183'),r=.625
    for(const e of flip){
      const X=x=>e*x;for(const x of [2.25,4.55,6.85])k.wheelset(X(x),r,{spokes:14,tone:black})
      for(const s of flip){k.box([X(4.55),1.0,s*(k.across+.2)],[5.9,.42,.1],black);for(const x of [2.25,4.55,6.85]){k.box([X(x),r,s*(k.across+.26)],[.32,.36,.14],dull);for(const o of [-.34,.34])k.bar([X(x+o),.5,s*(k.across+.26)],[X(x+o),.8,s*(k.across+.26)],.06,dull,.06,8)}}
      // Long hoods to both sides, each on a frame of its own
      k.pad([X(6.2),2.12,0],[4.75,1.62,1.95],green,[],.1);for(const s of flip)for(let i=0;i<3;i++)for(let j=0;j<6;j++)k.box([X(4.85+i*1.35),1.72+j*.16,s*.985],[1.05,.05,.03],grey)
      k.box([X(6.3),1.28,0],[5,.12,2.9],black);k.buffers(X(8.7),e);for(const s of flip){k.lamp(X(8.62),1.62,s*.85,.13,black,e);k.bar([X(4.2),1.95,s*1.4],[X(8.4),1.95,s*1.4],.018,steel,.018,6);for(let i=0;i<5;i++)k.bar([X(4.2+i*1.05),1.3,s*1.4],[X(4.2+i*1.05),1.95,s*1.4],.016,steel,.016,6)}k.lamp(X(8.62),3.0,0,.13,black,e);k.steps(X(8.2),1.3,[.4,.75])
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
    for(const x of [4.572,-4.572])k.bogie(x,[1.37,-1.37],r,{high:.24,tone:['#8f9396','iron']})
    // The bulldog nose
    const form=x=>{const a=Math.max(0,(x-6.05)/1.55),q=Math.sqrt(Math.max(.02,1-a**2.3)),c=x>5.5?Math.min(1,(x-5.5)/.75):0,z=c*c*(3-2*c);return {w:1.56*(.32+.68*q),y0:.95-.5*z,ys:3.35-z*.72-.55*(1-q),y1:4.15-z*1.05-.72*(1-q),p:2.4,tuck:x>5.8?.08:0}}
    const s=k.skin(form,[...k.span(-7.55,5.4,14),5.5,5.6,5.7,5.8,5.9,6,6.1,6.25,...k.tip(7.6,1.2,9)],silver)
    s.patch(4.25,7.58,x=>.02,1,redPaint,.008,true);s.side(-7.55,4.25,x=>3.02,x=>3.4,redPaint,.008);s.side(-7.55,4.3,2.96,3.02,yellow,.012);for(const e of [4.25])s.patch(e-.05,e+.03,.02,1,yellow,.013,true)
    s.side(4.2,7.56,x=>1.0,x=>1.06,yellow,.014);s.side(6.4,7.58,1.62,1.72,yellow,.014)
    s.patch(5.62,6.0,x=>.56,x=>.94,glass,.02);s.side(4.72,5.28,2.72,3.25,glass,.016)
    s.end(7.6,redPaint);k.lamp(7.62,2.2,0,.2,redPaint);k.box([7.63,1.65,0],[.02,.28,.62],yellow);k.box([7.64,1.65,0],[.02,.2,.5],redPaint)
    s.side(-6.6,3.7,2.62,2.94,grille,.012);for(let i=0;i<14;i++)s.side(-6.5+i*.75,-6.46+i*.75,2.62,2.94,silver,.02);for(const x of [-3.6,.4])s.windows([x],.4,2.05,2.5);for(let i=0;i<9;i++)s.side(-7.5,3.9,1.08+i*.1,1.11+i*.1,dull,.01)
    doors(s,[4.05,-6.9],1.05,2.95);for(const x of [-5.4,-4.2,-3,-1.8])k.vase([[4.05,.42],[4.2,.4],[4.2,.1]],dull,[x,0,0],20);for(const x of [.2,1.5])k.vase([[4.05,.17],[4.3,.15],[4.3,.08]],black,[x,0,0],16);k.box([2.9,4.25,.25],[.7,.12,.12],brass)
    k.pad([7.25,.55,0],[.8,.42,2],redPaint,[],.18);k.knuckle(7.18,1,.85);k.box([0,.72,0],[3.6,.55,2.3],black);k.box([-7.65,2.2,0],[.2,2.3,1],['#2a2a2c','rubber']);k.track(-9,9.2,{gap:.58})
  },
  v200(k){
    const wine=paint('#8d1a22'),slate=paint('#3a3f44'),pale=paint('#d9dbd8'),r=.475
    for(const x of [5.75,-5.75])k.bogie(x,[1.6,-1.6],r,{high:.22})
    const form=x=>{const a=Math.abs(x),q=eased(a,8.75,1.35,2.5),n=Math.sqrt(q),t=Math.max(0,(a-6.7)/1.6),z=Math.min(1,t);return {w:1.541*(.5+.5*n),y0:.72,ys:3.1-.75*z*z,y1:4.1-.98*z*z*(3-2*z)-.25*(1-n),p:2.5,tuck:.06}}
    const s=k.skin(form,[...k.tip(-8.7,-1.4,9),...k.span(-7.1,-6.6,3),...k.span(-6,6,14),...k.span(6.6,7.1,3),...k.tip(8.7,1.4,9)].sort((a,b)=>a-b),wine)
    s.side(-8.66,8.66,.78,1.42,slate,.008);s.patch(-6.6,6.6,.84,1,slate,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      // The bright V on the front and the band along the side
      s.side(...X(0,8.69),x=>1.5+Math.max(0,Math.abs(x)-6.9)*-.05,x=>1.6,pale,.013);k.tube([[e*8.6,2.05,.72],[e*8.79,1.72,.36],[e*8.8,1.45,0],[e*8.79,1.72,-.36],[e*8.6,2.05,-.72]],Array(5).fill(.035),pale,{n:8})
      s.patch(...X(7.18,7.86),.56,1,glass,.016,true);s.patch(...X(7.15,7.9),.985,1,wine,.03,true);s.side(...X(6.25,6.95),2.5,3.08,glass,.014)
      s.lamps(e*8.58,1.86,.13,pale,e);k.lamp(e*8.66,2.55,0,.12,pale,e);k.buffers(e*8.64,e,{tone:slate,wide:2.3,high:.3});for(const q of flip)k.ladder(e*6.6,.45,1.2,1.42,q)}
    s.windows([-2.9,-1.5,0,1.5,2.9],.7,2.5,3.0);for(const x of [-4.45,4.45])s.side(x-.75,x+.75,2.0,3.05,grille,.012);for(const e of flip)doors(s,[e*5.85],1.05,3.05);for(const x of [-3.2,3.2]){k.vase([[4.0,.5],[4.15,.48],[4.15,.1]],slate,[x,0,0],24);k.box([x-1.1,4.08,0],[.35,.16,.7],black)}
    k.box([0,.62,0],[4.6,.55,2.4],black);k.track(-10.2,10.2)
  },
  tee(k){
    const wine=paint('#8a1420'),pale=paint('#e8dcb8'),r=.45
    k.bogie(6.35,[1.7,-1.7],r,{high:.22});k.bogie(-6.6,[1.7,-1.7],r,{high:.22})
    // Behind the bulging nose the driver looks out from a dome on the roof.
    const form=x=>{const a=Math.max(0,(x-6.6)/2.9),q=Math.sqrt(Math.max(.004,1-a**2.1)),h=x>5.4?Math.min(1,(x-5.4)/2.4):0,z=h*h*(3-2*h);return {w:1.506*(.14+.86*q),y0:.55+.35*(1-q),ys:2.72-.75*z-.25*(1-q),y1:3.6-.75*z-.75*(1-q),p:2.35,tuck:.12}}
    const s=k.skin(form,[...k.span(-9.4,5.2,16),5.4,5.8,6.2,6.6,7,...k.tip(9.5,2.4,12)],wine)
    s.side(-9.4,8.7,x=>x>5.4?2.3-.52*Math.min(1,(x-5.4)/3):2.3,x=>x>5.4?2.42-.52*Math.min(1,(x-5.4)/3):2.42,pale,.012);s.side(-9.4,9.3,.62,.95,['#33363a','enamel'],.008);s.patch(-9.4,5,.88,1,paint('#9a9da0'),.008,true)
    const c=k.skin(x=>{const a=Math.max(0,(x-5.6)/.95),b=Math.max(0,(4.1-x)/1.1),q=Math.sqrt(Math.max(.01,1-a*a))*Math.sqrt(Math.max(.01,1-b*b));return {w:1.18*(.3+.7*q),y0:2.9,ys:3.3+.32*q,y1:3.4+.72*q,p:2.6,tuck:0}},[3,3.05,3.15,3.35,3.7,4.1,4.6,5.1,5.6,5.9,6.15,6.35,6.48,6.54],wine)
    c.patch(5.55,6.42,.12,.64,glass,.014);k.box([6.48,3.42,0],[.12,.36,1.1],glass);c.side(4.4,5.35,3.3,3.72,glass,.014)
    s.lamps(8.95,1.4,.14,pale);for(const q of flip){s.side(2.2,3.9,1.2,2.1,grille,.012);s.side(-1.4,.6,1.2,2.1,grille,.012)}k.lamp(9.46,1.95,0,.13,pale);k.box([9.52,1.5,0],[.06,.2,.62],pale)
    s.windows([-8.2,-6.9,-5.6,-4.3],.95,1.75,2.23);doors(s,[4.75,-3.1],.75,2.65);k.vase([[3.5,.55],[3.72,.52],[3.72,.1]],grille,[1.4,0,0],24);k.box([-.4,3.66,0],[.8,.16,.6],black);k.box([-9.55,2,0],[.3,2.7,2.5],['#2a2a2c','rubber']);k.pad([9.15,.72,0],[.7,.4,.9],wine,[],.14)
    k.track(-10.9,10.9)
  },
  deltic(k){
    const green=paint('#24472f'),lime=paint('#8fae3f'),r=.5715
    for(const x of [6.86,-6.86])k.bogie(x,[2.06,0,-2.06],r,{high:.24})
    // Two short noses with a windscreen above them
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-8.05)/.62)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,10.08,.9,2.6));return {w:1.34*(.62+.38*q),y0:.82,ys:2.95-.62*z-.2*(1-q),y1:3.82-1.08*z-.25*(1-q),p:2.6,tuck:.04}}
    const s=k.skin(form,[...k.tip(-10.0,-1,8),...k.span(-8.9,-7.9,7),...k.span(-7.3,7.3,12),...k.span(7.9,8.9,7),...k.tip(10.0,1,8)].sort((a,b)=>a-b),green)
    s.side(-9.98,9.98,.86,1.16,lime,.008);s.side(-8,8,1.95,1.98,white,.012)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(8.12,8.55),.6,1,glass,.016,true);s.patch(...X(8.1,8.58),.98,1,green,.03,true);s.side(...X(7.35,7.9),2.35,2.92,glass,.014);k.box([e*10.01,1.95,0],[.04,.95,1.4],paint('#e4b61e'));k.box([e*10.04,2.2,0],[.03,.26,.85],lampLight);for(const q of flip)k.lamp(e*9.96,1.32,q*.75,.08,green,e);k.buffers(e*10.0,e,{y:1.02,wide:2.4,high:.32,tone:red});doors(s,[e*6.8],1.0,2.92)
      for(const x of [2.1,5.0]){k.vase([[3.72,.55],[3.88,.52],[3.88,.1]],grille,[e*x,0,0],24);k.box([e*(x-1.35),3.84,0],[.5,.14,.42],black)}}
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
    // 17.81 m long, 2.72 m wide, 3.91 m high. Front, colours and signs after a photograph of 43002 in York, painted as in 1976.
    const blue=paint('#1c4356'),yellow=paint('#eeb02f'),pale=paint('#c3c8c8'),roof=paint('#2b2e30'),r=.508
    for(const x of [5.15,-5.15])k.bogie(x,[1.3,-1.3],r,{high:.24})
    const top=through([[4.6,3.83],[5.7,3.8],[6.35,3.56],[7.4,2.42],[8.35,1.98],[8.7,1.76],[8.86,1.52],[8.91,1.32]]),low=through([[6.1,.92],[6.75,.36],[7.6,.33],[8.3,.46],[8.7,.8],[8.86,1.08],[8.91,1.24]]),side=through([[5.2,3.0],[6.3,2.85],[7.4,2.12],[8.4,1.66],[8.91,1.28]]),half=through([[5.8,1.36],[7.4,1.29],[8.2,1.14],[8.6,.95],[8.8,.7],[8.91,.3]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:side(x),y1:top(x),p:2.8,tuck:.07}),[...k.span(-8.7,5.2,14),5.6,5.9,6.1,6.25,6.4,6.55,6.75,7,7.25,7.42,7.7,8,8.15,8.3,8.4,8.5,8.62,8.72,8.8,8.86,8.89,8.91],blue)
    s.patch(-8.7,5.25,.76,1,roof,.012,true);s.patch(5.25,6.42,x=>.7,1,yellow,.012,true);s.patch(8.3,8.91,.01,1,yellow,.017,true);k.loft([6.4,6.75,7.2,7.7,8.2,8.5,8.7,8.86].map(x=>{const y=low(x),w=half(x)*.93;return [[x,y-.012,-w],[x,y+.03,-w],[x,y+.03,w],[x,y-.012,w]]}),yellow)
    s.side(.25,6.4,x=>low(x)+.02,x=>1.96,yellow,.006);s.side(6.4,8.3,x=>low(x)+.02,1.4,yellow,.016);s.side(6.4,8.3,1.4,1.7,yellow,.016);s.side(6.4,8.3,1.65,1.96,yellow,.026);s.side(-.15,.25,x=>1.96-(x+.15)*2.5,x=>1.96,yellow,.006)
    s.patch(6.5,7.4,x=>.68,1,glass,.018,true);s.side(5.85,6.42,x=>2.25,x=>3.0-Math.max(0,x-6.1)*.8,glass,.016);doors(s,[5.2],.75,3.0,glass,.4);for(const x of [4.72,5.68])s.side(x-.02,x+.02,1.5,2.8,steel,.05)
    // Lamps under glass, the grating between them, the coupling behind a cover
    s.side(8.02,8.66,x=>1.5,x=>1.74-Math.max(0,x-8.35)*.25,glass,.026);for(const q of flip)for(const [x,z] of [[8.38,1.03],[8.66,.86]])k.lamp(x,1.63,q*z,.1,yellow);s.patch(8.42,8.74,x=>.74,1,grille,.03,true);k.box([8.9,1.12,0],[.05,.03,.9],roof)
    // The room of the guard is pale, the coolers and the engine room stand before it
    s.side(-8.7,-6.95,1.5,3.0,pale,.01);doors(s,[-7.6],.75,2.85,glass,.4);s.side(-6.75,-4.9,1.05,2.95,grille,.014);for(const x of [-5.83])s.side(x-.03,x+.03,1.05,2.95,blue,.022)
    for(let i=0;i<9;i++)k.box([-6.2+i*1.1,3.79,0],[.9,.1,1.5],roof);for(const x of [-6.1,-4.6])k.vase([[3.76,.6],[3.9,.58],[3.9,.1]],grille,[x,0,0],24);k.box([-.8,3.84,0],[.9,.14,.6],black)
    for(const q of flip){k.letters('INTERCITY 125',1.55,2.5,q*1.372,.28,pale,.09);k.sign(1.3,2.18,q*1.375,1,.2,paint('#b3262a'))
      const z=q*1.375,X=x=>3.75+q*x;for(const y of [2.42,2.62])k.box([3.75,y,z],[.72,.055,.014],white);for(const [a,b] of [[[.1,2.82],[-.22,2.62]],[[-.22,2.62],[.22,2.42]],[[.22,2.42],[-.1,2.22]]])k.bar([X(a[0]),a[1],z],[X(b[0]),b[1],z],.03,white,.03,6)}
    k.box([0,.66,0],[4.4,.56,2.3],black);k.box([-8.8,2.1,0],[.2,2.8,2.4],['#2a2a2c','rubber'])
    k.track(-10.3,10.3)
  },
  tgv(k){
    const orange=paint('#e2601f'),grey=paint('#54585c'),pale=paint('#e9e7df'),r=.46,E=11.05
    for(const x of [6.95,-7.05])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-5.9)/(E-5.9)),q=Math.sqrt(Math.max(.01,1-t**4.6));return {w:1.41*(1-.3*t*t)*(.25+.75*q),y0:.42+.2*(1-q),ys:2.85-1.6*t**1.1-.12*(1-q),y1:3.8-2.35*t**1.12-.1*(1-q),p:2.5+t,tuck:.12}}
    const s=k.skin(form,[...k.span(-11,5.6,16),5.9,6.4,7,7.6,8.2,8.8,9.3,9.7,10,10.3,10.55,10.75,10.9,11,11.04],orange)
    s.patch(-11,8.2,.8,1,grey,.008,true);s.side(-11,10.4,x=>x>5.9?Math.max(.95,2.0-(x-5.9)*.22):2.0,x=>x>5.9?Math.max(1.1,2.62-(x-5.9)*.3):2.62,grey,.012);s.side(-11,10.2,x=>x>5.9?Math.max(.9,1.86-(x-5.9)*.21):1.86,x=>x>5.9?Math.max(.94,1.93-(x-5.9)*.21):1.93,pale,.014);s.side(-11,10.8,.44,.78,grey,.012)
    s.patch(7.15,8.5,x=>.58,1,glass,.018,true);s.side(5.5,6.1,2.05,2.58,glass,.02);doors(s,[4.7,-10.1],.8,2.75);for(const x of [-7.6,-5.6,-3.6,-1.6,.6,2.6])s.side(x-.75,x+.75,2.1,2.55,grille,.02)
    s.side(9.55,10.35,x=>1.34-(x-9.55)*.16,x=>1.56-(x-9.55)*.2,lampLight,.02);k.box([8.9,1.98,0],[.3,.06,.7],grille);k.pantograph(-4.2,3.72,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.2,3.72,{style:'arm',down:true,tone:dull});for(let i=0;i<4;i++)k.box([.4+i*1.1,3.84,0],[.8,.14,1.1],grey);k.box([-11,2.1,0],[.2,2.7,2.4],['#2a2a2c','rubber'])
    k.track(-12.6,12.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  ice1(k){
    const pale=paint('#e9e9e4'),stripe=paint('#c21f2b'),rose=paint('#d98f97'),r=.515,E=10.25
    for(const x of [5.73,-5.73])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-5.5)/(E-5.5)),q=Math.sqrt(Math.max(.004,1-t**3.4));return {w:1.53*(.18+.82*q),y0:.35+.2*(1-q),ys:2.75-1.25*t**1.35-.25*(1-q),y1:3.84-2.0*t**1.5-.35*(1-q),p:2.4,tuck:.12}}
    const s=k.skin(form,[...k.span(-10.2,5.2,15),5.5,6,6.5,7,7.5,8,...k.tip(E-.02,1.9,10)],pale)
    const fall=x=>x>5.5?(x-5.5)**1.4*.105:0;s.side(-10.2,9.9,x=>1.32-fall(x)*.45,x=>1.62-fall(x)*.62,stripe,.012);s.side(-10.2,9.8,x=>1.12-fall(x)*.35,x=>1.27-fall(x)*.42,rose,.012);s.side(-10.2,10,.38,.72,paint('#6d7276'),.01)
    s.patch(6.95,8.75,x=>.52,1,glass,.016,true);s.side(5.75,6.45,2.0,2.55,glass,.014);doors(s,[4.9],.75,2.65);for(const x of [-8.4,-6.6,-4.8,-1.2,.6,2.4])s.side(x-.7,x+.7,2.1,2.7,paint('#9da3a6'),.012);s.patch(-10.2,5,.86,1,paint('#8d9396'),.008,true)
    s.side(9.35,9.85,1.2,1.38,lampLight,.018);k.box([9.62,1.72,0],[.04,.02,.5],stripe);k.pantograph(-2.9,3.78,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.2,3.78,{style:'arm',down:true,tone:dull});for(let i=0;i<3;i++)k.box([.4+i*1.4,3.82,0],[1.0,.1,1.2],paint('#8d9396'));k.box([-10.23,2.1,0],[.2,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-11.8,11.7,{sleeper:['#9c988d','iron'],gap:.6})
  },
  fuxing(k){
    const silver=paint('#cfd4d6'),gold=paint('#c79a45'),redPaint=paint('#b5272d'),r=.46,E=13.6
    for(const x of [7.65,-10.15])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#7c7f82','iron']})
    const form=x=>{const t=Math.max(0,(x-5)/(E-5)),q=Math.sqrt(Math.max(.002,1-t**3.2));return {w:1.68*(.1+.9*q),y0:.3+.2*(1-q),ys:2.7-1.55*t**1.2-.1*(1-q),y1:4.05-2.75*t**1.28-.2*(1-q),p:2.25,tuck:.14}}
    const s=k.skin(form,[...k.span(-13.7,4.7,18),5,5.6,6.3,7,7.8,8.6,9.4,10.2,...k.tip(E-.02,2.9,13)],silver)
    s.side(-13.7,6.6,x=>1.86,x=>2.66,['#1d2126','glass'],.01);const at=x=>1.62-Math.max(0,x-5.6)*.09;s.side(-13.7,12.7,x=>at(x)-.14,x=>at(x),gold,.013);s.side(-13.7,12.2,x=>at(x)-.24,x=>at(x)-.18,redPaint,.013);s.side(-13.7,12.9,.34,.7,paint('#70767a'),.01)
    s.windows(Array.from({length:14},(_,i)=>-11.7+i*1.2),.85,1.96,2.56,['#39444e','glass'],.016);doors(s,[-13,5.2],.8,2.75);s.side(6.75,7.35,1.92,2.4,glass,.016)
    // A dark mask runs from the windscreen down between the lights.
    s.patch(7.7,10.0,x=>.6,1,glass,.016,true);s.patch(10.0,11.6,x=>.74,1,['#23282d','enamel'],.013,true);s.side(11.0,12.35,x=>1.12+(12.35-x)*.22,x=>1.3+(12.35-x)*.24,lampLight,.018);s.side(10.9,12.4,x=>1.06+(12.4-x)*.22,x=>1.12+(12.4-x)*.22,redPaint,.016)
    k.pad([-7,3.95,0],[4.2,.3,1.9],paint('#aab0b3'),[],.12);k.pantograph(-10.6,3.98,{style:'arm',high:1.1,tone:dull});k.pad([1.5,3.97,0],[2.8,.24,1.7],paint('#aab0b3'),[],.1);k.box([-13.75,2.1,0],[.2,2.9,2.7],['#2a2a2c','rubber'])
    k.track(-15.2,14.8,{sleeper:['#9c988d','iron'],gap:.6})
  },
  taiga(k){
    // Soviet M62 for the Reichsbahn: 17.55 m over the buffers, 2.95 m wide, 4.49 m high, wheels of 1.05 m
    const wine=paint('#8c1f22'),pale=paint('#e6dcc0'),grey=paint('#5b5f61'),r=.525
    for(const x of [4.3,-4.3])k.bogie(x,[2.1,0,-2.1],r,{high:.24})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-6.95)/.75)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,8.2,.8,2.6));return {w:1.475*(.7+.3*q),y0:1.12,ys:3.45-1.05*z-.12*(1-q),y1:4.3-1.55*z-.12*(1-q),p:2.5+z,tuck:0}}
    const s=k.skin(form,[...k.tip(-8.15,-.9,7),...k.span(-7.7,-6.9,7),...k.span(-6.2,6.2,12),...k.span(6.9,7.7,7),...k.tip(8.15,.9,7)].sort((a,b)=>a-b),wine)
    s.side(-8.13,8.13,x=>1.95-Math.max(0,Math.abs(x)-7)*.25,x=>2.12-Math.max(0,Math.abs(x)-7)*.25,pale,.012);s.patch(-6.9,6.9,.86,1,grey,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.patch(...X(7.05,7.5),.56,1,glass,.016,true);s.patch(...X(7.02,7.54),.975,1,wine,.028,true);s.side(...X(6.1,6.7),2.75,3.35,glass,.014);doors(s,[e*5.35],1.2,3.3)
      s.lamps(e*8.02,1.72,.13,black,e);k.lamp(e*7.62,3.3,0,.19,wine,e);k.buffers(e*8.19,e,{wide:2.75,high:.36});for(const q of flip)k.ladder(e*5.35,.4,1.25,1.42,q)}
    // Round portholes and gratings of the engine room, the large fans on the roof
    for(const x of [-3.9,-2.6,-1.3,0,1.3])for(const q of flip){k.turned([[-.02,.01],[-.02,.27],[.02,.27],[.03,.22],[.03,.01]],steel,{n:22,centre:[x,2.95,q*1.475],turn:[0,Math.PI/2,0]});k.turned([[-.035,.01],[-.035,.21],[.035,.21],[.035,.01]],glass,{n:22,centre:[x,2.95,q*1.475],turn:[0,Math.PI/2,0]})}
    s.side(2.4,4.6,2.5,3.3,grille,.012);for(let i=0;i<5;i++)s.side(2.45,4.55,2.6+i*.15,2.63+i*.15,wine,.022);for(const x of [3.1,4.4])k.vase([[4.2,.56],[4.36,.54],[4.36,.1]],grille,[x,0,0],24)
    k.box([-1.6,4.32,0],[1.6,.14,.7],black);k.vase([[4.2,.2],[4.49,.18],[4.49,.1]],black,[-2.9,0,0],18);k.box([0,.72,0],[3.4,.62,2.4],black);k.track(-10,10)
  },
  schienenbus(k){
    // Uerdingen railcar: 13.95 m over the buffers, two axles 6 m apart, wheels of 90 cm
    const tone=paint('#8f1f24'),grey=paint('#8a8d8f'),r=.45
    for(const x of [3,-3]){k.wheelset(x,r,{tone:iron,spokes:0});for(const s of flip){k.box([x,r,s*(k.across+.16)],[.3,.3,.16],black);k.box([x,.72,s*(k.across+.16)],[1.5,.09,.1],black)}}
    const form=x=>{const q=Math.sqrt(eased(Math.abs(x),6.42,.6,2.8));return {w:1.5*(.74+.26*q),y0:.68,ys:2.72-.06*(1-q),y1:3.2-.18*(1-q),p:2.5,tuck:.04}}
    const s=k.skin(form,[...k.tip(-6.4,-.62,8),...k.span(-5.6,5.6,16),...k.tip(6.4,.62,8)].sort((a,b)=>a-b),tone)
    s.patch(-6.1,6.1,.68,1,grey,.008,true);s.windows([-3.72,-2.48,-1.24,0,1.24,2.48,3.72],1.12,1.72,2.55)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.side(...X(5.98,6.33),1.75,2.56,glass,.014);for(const z of [-.62,0,.62])k.box([e*6.41,2.16,z],[.03,.8,.52],glass);k.box([e*6.4,1.2,0],[.03,.05,1.9],paint('#e6dcc0'))
      doors(s,[e*5.1],.72,2.62,grille,.92);s.windows([e*4.88,e*5.32],.36,1.72,2.5);for(const q of flip){k.lamp(e*6.4,1.28,q*.72,.11,tone,e);k.box([e*5.1,.5,q*1.42],[.85,.04,.22],black)}k.lamp(e*6.3,2.9,0,.1,tone,e)
      k.buffers(e*6.42,e,{tone:black,y:.98,wide:2.1,high:.2,r:.17,apart:.82});for(const x of [2.2,4.2])k.box([e*x,3.23,0],[.45,.12,.4],grey)}
    k.box([0,.62,0],[4.2,.34,1.5],black);for(const q of flip)k.box([1.1*q,.5,q*.75],[1.1,.4,.5],black);k.track(-8,8)
  },
  my(k){
    // The noses of the F types of General Motors at both ends: 18.90 m long, 4.27 m high, wheels of 1.016 m
    const wine=paint('#6d1a24'),pale=paint('#dfcfa2'),r=.508
    for(const e of flip)k.bogie(e*5.15,[1.7,0,-1.7],r,{high:.24})
    const form=x=>{const a=Math.abs(x),b=Math.max(0,(a-7.35)/1.55),q=Math.sqrt(Math.max(.02,1-b**2.3)),c=Math.min(1,Math.max(0,(a-6.75)/.75)),z=c*c*(3-2*c);return {w:1.46*(.36+.64*q),y0:1.02-.32*z,ys:3.42-.66*z-.5*(1-q),y1:4.12-.98*z-.7*(1-q),p:2.4,tuck:0}}
    const s=k.skin(form,[...k.tip(-8.88,-1.3,9),...k.span(-7.6,-6.7,8),...k.span(-6,6,12),...k.span(6.7,7.6,8),...k.tip(8.88,1.3,9)].sort((a,b)=>a-b),wine)
    s.side(-6.6,6.6,3.28,3.42,pale,.01);s.side(-8.86,8.86,x=>1.62-Math.max(0,Math.abs(x)-6.9)*.05,x=>1.76-Math.max(0,Math.abs(x)-6.9)*.05,pale,.012)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.patch(...X(6.86,7.26),.57,.94,glass,.02);s.side(...X(5.95,6.5),2.72,3.24,glass,.016);k.lamp(e*8.86,2.3,0,.19,wine,e);for(const q of flip){k.lamp(e*8.72,1.42,q*.72,.12,wine,e);k.ladder(e*5.3,.4,1.15,1.42,q)}
      // The winged wheel of the State Railways, only hinted at
      k.turned([[0,.2],[.03,.19],[.04,.01]].map(([a,b])=>[a*e,b]),pale,{n:20,centre:[e*8.88,1.86,0]});k.box([e*8.86,1.88,0],[.03,.07,1.1],pale);k.buffers(e*8.86,e,{tone:black,wide:2.4,high:.3});doors(s,[e*5.3],1.1,3.2)}
    s.side(-4.4,4.4,2.86,3.2,grille,.012);for(let i=0;i<11;i++)s.side(-4.4+i*.86,-4.36+i*.86,2.86,3.2,wine,.02);for(const x of [-3,-1,1,3])k.turned([[-.03,.01],[-.03,.2],[.03,.2],[.03,.01]],glass,{n:20,centre:[x,2.35,1.455],turn:[0,Math.PI/2,0]}),k.turned([[-.03,.01],[-.03,.2],[.03,.2],[.03,.01]],glass,{n:20,centre:[x,2.35,-1.455],turn:[0,Math.PI/2,0]})
    for(const x of [-3.6,-2.4,-1.2,0])k.vase([[4.05,.42],[4.2,.4],[4.2,.1]],dull,[x,0,0],20);for(const x of [1.6,3.0])k.vase([[4.05,.17],[4.27,.15],[4.27,.08]],black,[x,0,0],16);k.box([0,.72,0],[3.4,.62,2.4],black);k.track(-10.6,10.6)
  },
  citysouth(k){
    // 14 feet long, 6 feet 8½ inches wide, 8 feet 6 inches high, on wheels of 27 inches 6 feet apart
    const tone=paint('#8a4a24'),dark=paint('#3a2418'),r=.343,L=1.92
    for(const x of [.915,-.915]){k.wheelset(x,r,{tone:iron,spokes:0,wide:.12,hub:.12});k.spun([[-.42,.01],[-.42,.3],[.42,.3],[.42,.01]],copper,28,[x,r,0]);for(const s of flip)k.box([x,r+.02,s*.87],[.3,.3,.14],black)}
    k.box([0,.62,0],[L*2,.2,1.9],black);for(const s of flip)k.box([0,.5,s*.9],[3.1,.3,.08],black)
    // Upright sides that lean in above, so that the engine fits the round tunnel
    const cut=x=>[[.72,-1.02],[1.72,-1.02],[2.25,-.84],[2.48,-.52],[2.59,0],[2.48,.52],[2.25,.84],[1.72,1.02],[.72,1.02]].map(([y,z])=>[x,y,z])
    k.loft([cut(-L),cut(L)],tone);for(const s of flip){for(const x of [-1.35,1.35])k.at([x,1.99,s*.945],[-s*.33,0,0],()=>k.box([0,0,0],[.62,.4,.02],glass));for(const x of [-.55,.55])k.box([x,1.2,s*1.03],[1.0,.82,.012],dark);k.box([0,1.74,s*1.025],[3.7,.05,.02],brass);k.box([0,.78,s*1.03],[3.7,.05,.02],brass);k.letters('10',0,1.24,s*1.045,.26,['#e0b95a','enamel'])}
    for(const e of flip){k.box([e*(L+.01),1.45,0],[.02,1.35,.56],dark);k.box([e*(L+.02),1.85,0],[.02,.45,.42],glass);for(const s of flip){k.box([e*(L+.015),1.9,s*.6],[.02,.42,.38],glass);k.box([e*(L+.06),.68,s*.62],[.16,.28,.3],wood)}k.lamp(e*L,1.38,.62,.09,black,e);k.knuckle(e*(L-.1),e,.62);k.bar([e*(L+.05),1.0,-.38],[e*(L+.05),1.6,-.38],.014,brass,.014,6)}
    for(const x of [-.915,.915])k.box([x,.05,.25],[.35,.04,.1],copper);k.track(-3.4,3.4,{gap:.55});k.box([0,-.02,.25],[6.8,.06,.05],steel)
  },
  rotepfeil(k){
    // 21.50 m over the buffers, bogies 16.30 m apart, wheels of 90 cm; low noses with the engine before and behind
    const scarlet=paint('#b21e24'),silver=paint('#c5c9ca'),cream=paint('#e4dfd0'),slate=paint('#5d5f60'),r=.45
    for(const x of [8.15,-8.15])k.bogie(x,[1.25,-1.25],r,{high:.2})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-8.55)/.6)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,10.42,1.1,2.5));return {w:1.42*(.45+.55*q),y0:.55,ys:2.75-1.12*z-.12*(1-q),y1:3.42-1.4*z-.22*(1-q),p:2.4,tuck:.1}}
    const s=k.skin(form,[...k.tip(-10.38,-1.1,8),...k.span(-9.25,-8.5,7),...k.span(-8,8,16),...k.span(8.5,9.25,7),...k.tip(10.38,1.1,8)].sort((a,b)=>a-b),scarlet)
    s.patch(-9.0,9.0,.74,1,cream,.012,true);s.side(-10.36,10.36,.55,.86,slate,.01)
    s.windows([-5.2,-3.75,-2.3,-.85,.85,2.3,3.75,5.2],1.2,1.72,2.55);for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a]
      s.patch(...X(8.62,9.02),.56,1,glass,.016,true);s.patch(...X(8.6,9.04),.985,1,scarlet,.028,true);s.side(...X(7.7,8.35),1.95,2.62,glass,.014);doors(s,[e*6.75],.62,2.65,grille,.85);s.windows([e*6.75],.5,1.75,2.5)
      for(const q of flip){k.lamp(e*10.2,1.52,q*.78,.13,scarlet,e);k.turned([[9.6,.01],[9.7,.17],[10.5,.13],[10.68,.12],[10.68,.25],[10.72,.25],[10.75,.2],[10.75,.01]].map(([x,r])=>[e*x,r]).sort((a,b)=>a[0]-b[0]),scarlet,{n:22,centre:[0,1.06,q*.88]});k.turned([[-.02,.01],[-.02,.255],[.02,.25],[.03,.01]].map(([x,r])=>[e*x,r]).sort((a,b)=>a[0]-b[0]),black,{n:26,centre:[e*10.72,1.06,q*.88]})}k.lamp(e*8.72,3.4,0,.11,cream,e);k.lamp(e*8.72,3.18,0,.09,cream,e);k.box([e*10.4,1.12,0],[.16,.14,.2],black);s.side(...X(9.05,9.75),1.28,1.62,grille,.012)}
    k.box([0,.62,0],[8,.5,2],black);k.pantograph(-6.9,3.42,{high:.95,tone:dull});k.box([-4.8,3.5,0],[1.4,.16,.9],silver);k.track(-11.6,11.6)
  },
  settebello(k){
    // The leading car, 24.50 m long, 2.80 m wide, 4.25 m high: travellers sit in the round front, the driver above them
    const green=paint('#1f7650'),mist=paint('#b9bab4'),white=paint('#deded8'),r=.5,E=12.25
    for(const x of [7.6,-9.2])k.bogie(x,[1.5,-1.5],r,{high:.22})
    const form=x=>{const a=Math.max(0,(x-9.2)/(E-9.2)),q=Math.sqrt(Math.max(.004,1-a**2.3));return {w:1.4*(.16+.84*q),y0:.5+.3*(1-q),ys:2.72-.35*(1-q)-.15*a,y1:3.55-.9*(1-q)-.25*a,p:2.35,tuck:.14}}
    const s=k.skin(form,[...k.span(-12.2,8.9,20),...k.tip(E-.02,3,14)],mist)
    // Green below and around the windows, grey between
    s.side(-12.2,12.1,.55,1.28,green,.008);s.side(-12.2,9.2,1.78,2.6,green,.008);s.patch(-12.2,9.2,.7,1,white,.008,true);for(const x of [-7,-5.6,-3.4,-2,.2,1.6])s.side(x-.45,x+.45,.68,1.16,grille,.014)
    s.side(9.0,12.16,x=>1.62,x=>2.42-Math.max(0,x-11)*.12,glass,.014);for(const x of [9.75,10.5,11.2,11.75])s.side(x-.035,x+.035,1.6,2.44,green,.024);k.box([12.15,2.0,0],[.12,.7,.05],green)
    for(const x of [-9.6,-7.9,-6.2,-4.5,-2.8,-1.1,.6,2.3])s.side(x-.7,x+.7,1.77,2.57,white,.011);for(const q of flip){k.letters('IL SETTEBELLO',-3.9,1.45,q*1.42,.17,green);k.sign(-5.6,1.52,q*1.405,.36,.36,green)}s.windows([-9.6,-7.9,-6.2,-4.5,-2.8,-1.1,.6,2.3],1.3,1.82,2.52);doors(s,[-11.3,4.4],.7,2.7);s.windows([5.8,7.2],.9,1.82,2.52)
    // The cabin of the driver
    const c=k.skin(x=>{const a=Math.max(0,(x-6.7)/1.5),b=Math.max(0,(4.6-x)/1.7),q=Math.sqrt(Math.max(.01,1-a*a))*Math.sqrt(Math.max(.01,1-b*b));return {w:1.08*(.3+.7*q),y0:3.0,ys:3.42+.3*q,y1:3.5+.72*q,p:2.6,tuck:0}},[2.95,3,3.1,3.35,3.75,4.2,4.6,5.2,5.9,6.7,7.1,7.5,7.8,8.0,8.12,8.18],green)
    c.patch(6.75,8.0,.14,.66,glass,.014);k.box([8.1,3.48,0],[.14,.34,1.0],glass);c.side(5.4,6.5,3.42,3.86,glass,.014)
    s.lamps(11.85,1.02,.15,mist);k.lamp(12.22,1.35,0,.12,mist);k.pantograph(-10.2,3.52,{high:1.0,tone:dull});for(const x of [-6.6,-3.4,-.2])k.box([x,3.6,0],[1.6,.16,1.1],white);k.box([-12.35,2.05,0],[.3,2.7,2.4],['#2a2a2c','rubber']);k.box([-1,.66,0],[9,.5,2.2],['#4a4d4c','iron']);k.pad([12.0,.72,0],[.5,.36,.8],green,[],.14)
    k.track(-13.6,13.4)
  },
  cc7107(k){
    // 18.92 m over the buffers, six wheels of 1.25 m in each half, the axles of a bogie 4.845 m apart
    const green=paint('#2f5d56'),bright=paint('#cfd2cd'),r=.625
    for(const x of [4.55,-4.55])k.bogie(x,[2.4225,0,-2.4225],r,{high:.26,tone:['#3c4546','iron']})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-7.75)/1.0)),z=t*t*(3-2*t),q=Math.sqrt(eased(a,8.92,.75,2.6));return {w:1.485*(.72+.28*q),y0:1.05,ys:3.05-.55*z-.1*(1-q),y1:3.78-.95*z-.15*(1-q),p:2.5+z*.6,tuck:.02}}
    const s=k.skin(form,[...k.tip(-8.9,-.8,7),...k.span(-8.6,-7.7,7),...k.span(-7,7,14),...k.span(7.7,8.6,7),...k.tip(8.9,.8,7)].sort((a,b)=>a-b),green)
    for(const y of [1.3,1.86])s.side(-8.88,8.88,y,y+.07,bright,.014);s.patch(-7.7,7.7,.82,1,paint('#6c7271'),.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(7.95,8.5),.56,1,glass,.016,true);s.patch(...X(7.92,8.52),.97,1,green,.028,true);s.side(...X(7.1,7.65),2.25,2.9,glass,.014);doors(s,[e*6.45],1.15,2.95);s.lamps(e*8.78,1.6,.13,bright,e);k.buffers(e*8.85,e,{wide:2.6,high:.32});for(const q of flip)k.ladder(e*6.45,.45,1.2,1.42,q);k.pantograph(e*5.6,3.76,{high:1.05,down:e>0,tone:dull})}
    for(const x of [-4.8,-3.2,-1.6,0,1.6,3.2,4.8]){s.side(x-.62,x+.62,2.25,2.88,grille,.012);for(let i=0;i<4;i++)s.side(x-.6,x+.6,2.33+i*.15,2.36+i*.15,green,.02)}
    for(const q of flip)k.letters('CC 7107',0,1.6,q*1.498,.2,bright);for(const x of [-2.2,0,2.2])k.box([x,3.86,0],[1.3,.18,1.1],paint('#6c7271'));k.track(-10.6,10.6)
  },
  e103(k){
    // 19.50 m over the buffers, 9.60 m between the bogies, wheels of 1.25 m
    const ivory=paint('#e4d9bd'),wine=paint('#7d1a2a'),grey=paint('#8b9093'),dark=paint('#3a3d40'),r=.625
    for(const x of [4.8,-4.8])k.bogie(x,[2.25,0,-2.25],r,{high:.28,tone:['#2c2f31','iron']})
    const form=x=>{const a=Math.abs(x),t=Math.min(1,Math.max(0,(a-6.7)/2.45)),q=Math.sqrt(eased(a,9.22,1.5,2.5)),z=t**1.35;return {w:1.545*(.55+.45*q),y0:.72+.1*(1-q),ys:2.62-.62*z-.18*(1-q),y1:3.9-1.72*z-.28*(1-q),p:2.35,tuck:.12}}
    const s=k.skin(form,[...k.tip(-9.18,-1.5,9),...k.span(-7.6,-6.6,6),...k.span(-6,6,12),...k.span(6.6,7.6,6),...k.tip(9.18,1.5,9)].sort((a,b)=>a-b),ivory)
    s.side(-9.15,9.15,x=>1.06,x=>1.74,wine,.01);s.side(-9.15,9.15,x=>.76,x=>1.05,dark,.01);s.patch(-6.5,6.5,.78,1,grey,.008,true)
    for(const e of flip){const X=(a,b)=>e>0?[a,b]:[-b,-a];s.patch(...X(7.35,8.25),.56,1,glass,.016,true);s.patch(...X(7.32,8.28),.975,1,ivory,.026,true);s.side(...X(6.55,7.15),2.12,2.66,glass,.014);doors(s,[e*5.95],.8,2.7)
      s.lamps(e*9.0,1.42,.14,ivory,e);k.lamp(e*7.35,3.42,0,.13,ivory,e);k.buffers(e*9.17,e,{tone:dark,wide:2.2,high:.28});k.pantograph(e*5.3,3.88,{high:1.0,down:e>0});}
    for(const y of [1.98,2.36])for(let i=0;i<7;i++)s.side(-5.05+i*1.45-.0,-5.05+i*1.45+1.32,y,y+.3,grille,.012);for(let i=0;i<6;i++)k.bar([-2.2+i*.88,3.9,0],[-2.2+i*.88,4.14,0],.05,['#6b4a34','enamel'],.03,8);k.bar([-2.3,4.16,0],[2.3,4.16,0],.02,copper);k.box([0,.66,0],[2.6,.5,2.2],black);k.track(-11,11)
  },
  shin500(k){
    // The end car: 27 m long, of which 15 m are nose, 3.38 m wide, its round body 3.69 m high. The nose is read off a photograph of car 521-1.
    const silver=paint('#c9cdd0'),violet=paint('#434e96'),slate=paint('#59636e'),r=.43,E=13.5
    for(const x of [7.75,-9.75])k.bogie(x,[1.25,-1.25],r,{high:.2,tone:['#8d9194','iron']})
    const top=through([[-1.5,3.69],[2,3.66],[5,3.52],[7.6,3.24],[8.7,2.96],[9.7,2.62],[10.43,2.36],[11.2,2.13],[12,1.86],[12.83,1.55],[13.2,1.4],[13.42,1.26],[E,1.12]]),low=through([[-1.5,.3],[10.4,.3],[11.3,.48],[12.03,.72],[13.1,.94],[E,1.08]]),side=through([[-1.5,2.0],[5,1.85],[9,1.5],[12,1.22],[E,1.1]]),half=through([[-1.5,1.69],[3,1.66],[7,1.52],[9.5,1.22],[11.4,.82],[12.7,.46],[13.25,.24],[13.44,.11],[E,.02]])
    const s=k.skin(x=>({w:half(x),y0:low(x),ys:side(x),y1:top(x),p:2.05,tuck:.2}),[...k.span(-13.4,-1.5,12),-.5,.6,1.7,2.8,3.9,5,6,7,7.6,8.2,8.7,9.2,9.7,10.1,10.43,10.8,11.2,11.6,12,12.4,12.75,13,13.2,13.33,13.42,13.48],silver)
    // The band of the windows climbs along the cab and covers the top of the nose.
    const rise=through([[1,0],[7,.12],[10.4,.24]]);s.patch(-13.4,10.4,x=>.47+rise(x),x=>.66+rise(x)*.62,violet,.01);s.patch(10.4,13.42,x=>.71,1,violet,.01,true);s.patch(-13.4,7,.84,1,slate,.008,true);s.patch(-13.4,11,.1,.17,slate,.01)
    s.windows(Array.from({length:9},(_,i)=>-11.4+i*1.04),.6,2.1,2.62);doors(s,[-12.6,-1.4],.85,2.7);s.patch(7.25,10.4,x=>.82-Math.max(0,x-8.6)*.035,1,glass,.018,true);for(const x of [8.35])s.patch(x-.04,x+.04,.8,1,silver,.026,true)
    s.side(5.7,6.2,2.0,2.5,glass,.018);doors(s,[4.75],.75,2.65);s.side(11.55,12.05,x=>1.34-(x-11.55)*.08,x=>1.5-(x-11.55)*.12,lampLight,.016)
    k.box([-13.55,2.0,0],[.3,2.9,2.7],['#2a2a2c','rubber']);k.pad([-9.5,3.72,0],[3.4,.3,1.6],slate,[],.12);k.vase([[3.8,.16],[4.4,.13],[4.4,.05]],dull,[-9.5,0,0],14);k.bar([-9.5,4.46,-.85],[-9.5,4.46,.85],.05,dull,.05,10)
    k.track(-14.8,14.6,{sleeper:['#9c988d','iron'],gap:.6})
  },
  eurostar(k){
    // Power car, 22.15 m long, 3.83 m high, bogies 14 m apart. Colours and front after a photograph of No. 3308 in York.
    const white=paint('#e4e3dc'),navy=paint('#22283a'),yellow=paint('#f0a92c'),slate=paint('#55585c'),r=.46,E=11.05
    for(const x of [6.95,-7.05])k.bogie(x,[1.5,-1.5],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-5.3)/(E-5.3)),q=Math.sqrt(Math.max(.006,1-t**3.4));return {w:1.407*(1-.12*t*t)*(.2+.8*q),y0:.4+.2*(1-q),ys:2.7-1.35*t**1.25-.12*(1-q),y1:3.7-2.08*t**1.32-.2*(1-q),p:2.4+t*.6,tuck:.12}}
    const s=k.skin(form,[...k.span(-11,5,16),5.3,5.9,6.6,7.3,8,8.6,9.2,9.7,10.1,10.4,10.65,10.82,10.94,11.01,11.04],white)
    // Yellow from the roof behind the cab down to the lamps, with a dark cap around the window
    const edge=through([[4.9,.66],[6.2,.6],[7.6,.5],[9.2,.38],[10.35,.34]]);s.patch(4.9,10.35,edge,1,yellow,.01,true);s.patch(4.4,8.75,x=>x<7?.74:.74+(x-7)*.03,1,navy,.018,true);s.patch(-11,4.4,.8,1,navy,.01,true)
    s.patch(7.15,8.5,x=>.72+Math.max(0,x-7.9)*.06,1,glass,.026,true);s.side(4.75,5.1,2.15,2.7,glass,.02);doors(s,[4.9,-10.1],.7,2.8,grille,.7)
    s.side(-9.6,3.9,1.0,2.95,slate,.01);for(const x of [-8.2,-6.7,-5.2,-3.7,-2.2,-.7,.8,2.3])s.side(x-.02,x+.02,1.0,2.95,white,.018)
    // Lamps under one glass, a grating between them, a black apron
    s.side(9.85,10.5,x=>1.42-(x-9.85)*.12,x=>1.68-(x-9.85)*.16,['#1c1f24','glass'],.02);s.side(10.05,10.4,x=>1.47-(x-9.85)*.12,x=>1.6-(x-9.85)*.14,lampLight,.03);k.box([10.42,1.62,0],[.12,.16,.5],grille);s.side(-11,10.95,.4,.6,navy,.012)
    k.lamp(6.5,s.point(6.4,1,1)[1]+.02,0,.15,navy);k.letters('EUROSTAR',6.75,1.55,1.41,.3,yellow)
    k.pantograph(-4.2,3.67,{style:'arm',high:1.15,tone:dull});k.pantograph(-8.4,3.67,{style:'arm',down:true,tone:dull});for(let i=0;i<4;i++)k.box([.2+i*1.05,3.76,0],[.8,.14,1.1],slate);k.box([-11,2.05,0],[.2,2.7,2.4],['#2a2a2c','rubber']);k.track(-12.6,12.4,{sleeper:['#9c988d','iron'],gap:.6})
  },
  ice3(k){
    // The end car: 25.835 m long, 2.95 m wide, 3.89 m high. Behind the driver a glass wall, so travellers see the line ahead.
    const pale=paint('#ecece8'),stripe=paint('#c8202c'),r=.46,E=12.9
    for(const x of [8.7,-8.68])k.bogie(x,[1.25,-1.25],r,{high:.2})
    const form=x=>{const t=Math.max(0,(x-7.6)/(E-7.6)),q=Math.sqrt(Math.max(.003,1-t**2.5));return {w:1.475*(.14+.86*q),y0:.34+.24*(1-q),ys:2.6-1.2*t**1.3-.15*(1-q),y1:3.89-2.2*t**1.55-.3*(1-q),p:2.3,tuck:.14}}
    const s=k.skin(form,[...k.span(-12.8,7.2,18),7.6,8.1,8.7,9.3,9.9,...k.tip(E-.02,2.6,13)],pale)
    s.side(-12.8,8.6,1.86,2.72,['#1c2126','glass'],.01);const fall=x=>Math.max(0,x-8)**1.4*.07;s.side(-12.8,12.55,x=>1.18-fall(x),x=>1.42-fall(x),stripe,.013);s.side(-12.8,12.7,.36,.66,paint('#767b7f'),.01)
    s.windows(Array.from({length:12},(_,i)=>-10.9+i*1.36),1.05,1.94,2.62,['#3a464f','glass'],.016);doors(s,[-12.1,6.9],.75,2.75);s.patch(8.9,11.0,x=>.55,1,glass,.016,true);s.side(11.35,12.1,x=>1.36-(x-11.35)*.18,x=>1.56-(x-11.35)*.24,lampLight,.018)
    k.box([12.62,1.02,0],[.05,.02,.7],grille);s.patch(-12.8,7,.88,1,paint('#a9afb1'),.008,true);for(const x of [-8.6,-4.4,-.2,4])k.pad([x,3.9,0],[2.2,.16,1.5],paint('#a9afb1'),[],.06);k.box([-12.84,2.05,0],[.2,2.8,2.5],['#2a2a2c','rubber'])
    k.track(-14.2,14.2,{sleeper:['#9c988d','iron'],gap:.6})
  }
}
