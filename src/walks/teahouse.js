// A tea room of two mats after Tai-an in Yamazaki near Kyoto, which Sen no Rikyu is said to have built around 1582, and a small garden in front of it.
// z runs to the south, where guests come from; the alcove is on the north side.
import {block,boards,clay,hex,kit,luck,plain,pole,ridge} from './homes.js'
import {headOf,limb,palette} from './army.js'

const {sin,cos,PI,abs,round,max,min,hypot,sqrt,exp}=Math
const F=.5,H=.955,CEIL=F+1.86,sun=[.5,.62,.6]
export const about={id:'teahouse',eye:1.5,pace:1.25,exposure:1.25,walk:{cell:.08,box:[-5.6,5.6,-.95,10.2],low:-.3,high:3.2,figure:{tall:1.6,step:.44,body:.16}}}
const wall=clay('#8d7a58'),dark=clay('#66573f'),post=[.46,.4,.37],bamboo=[.74,.68,.42],straw=[.47,.45,.25]

/** The host, who kneels and sits on his heels, knees along x: an old man in a black robe with a soft cap, as painters showed Rikyu. */
function host(k){
  const tint=palette({painted:1,seed:3.2,robe:'#2b2a2b',under:'#d9d0bd',trousers:'#2b2a2b',more:{skin:'#c39a78',hair:'#8d857c',lips:'#a86a58'}}),ink='fired',line=(l,y)=>{let i=1;while(i<l.length-1&&l[i][0]<y)i++;const [a,p]=l[i-1],[b,q]=l[i],t=max(0,min(1,(y-a)/(b-a))),e=t*t*(3-2*t);return p+(q-p)*e}
  const wide=[[0,.25],[.2,.235],[.42,.19],[.62,.2],[.74,.19],[.82,.13],[.88,.07],[.92,.055]],deep=[[0,.2],[.2,.175],[.42,.145],[.62,.15],[.74,.135],[.82,.1],[.88,.07],[.92,.055]]
  k.use(ink,[1,1,1],()=>{
    // Robe about the body, crossed over the chest
    const fold=(a,y)=>.006*sin(y*30+2.2*cos(a+.5))*max(0,1-abs(y-.38)*3)+.005*sin(a*7+y*6)
    k.sheet(44,34,(u,v)=>{const a=u*2*PI,y=.01+.89*v,f=fold(a,y);return [-.07+.05*(y<.5?0:(y-.5))+(line(deep,y)+f)*cos(a),y,-(line(wide,y)+f)*sin(a)]},{tint:(u,v,p)=>tint('robe',p,.3-fold(u*2*PI,.01+.89*v)*45)})
    // Lap: the cloth lies over both thighs and falls between and beside them
    k.sheet(40,26,(u,v)=>{const a=u*PI,x=-.16+.56*v,end=v>.86?sqrt(max(0,1-((v-.86)/.14)**2)):1,z=.245*cos(a)*(.94+.06*end),q=abs(z),h=(.155+.03*exp(-(((q-.115)/.07)**2))-.03*exp(-((q/.035)**2)))*sin(a)**.5*end;return [x,max(.002,h+.005*sin(x*34+q*22)*sin(a)*end),z]},{both:true,tint:(u,v,p)=>tint('robe',p,.3-.45*sin(p[0]*34+abs(p[2])*22))})
    // Collars: a light one below a dark one
    for(const [o,part] of [[.03,'under'],[.041,'robe']])for(const s of [-1,1])k.sheet(3,18,(u,v)=>{const t=v,w=(u-.5)*(part==='under'?.05:.045),y=.58+.31*t,a=s*(.06+1.45*t**2.2),b=a*-1+w*3*s;return [-.07+.05*(y-.5)+(line(deep,y)+o)*cos(b),y+(part==='under'?.016:0),-(line(wide,y)+o)*sin(b)]},{both:true,tint:(u,v,p)=>tint(part,p,u<.1?.6:.1)})
    for(const s of [-1,1])limb(k,3,tint,s,[[-.065,.7,s*.185],[-.02,.47,s*.285],[.2,.325,s*.14]],{turned:-60*s})
  })
  k.at({x:-.2,y:-.545,tip:-7},()=>{k.use(ink,[1,1,1],()=>headOf(k,3,tint,{seed:5.4,hair:'none',beard:4}))
    // The cap of a tea master
    k.at({y:1.62},()=>k.use('cloth',[.02,.018,.02],()=>{k.sheet(40,6,(u,v)=>{const a=u*2*PI,g=1.06+.05*v;return [-.008+.1*g*cos(a),.052+.018*cos(a)+.062*v,-.0875*g*sin(a)]},{both:true});k.sheet(40,8,(u,v)=>{const a=u*2*PI,q=(1-v)*1.11;return [-.008+.1*q*cos(a),.114+.018*cos(a)+.02*sin(v*PI/2)+.004*sin(a*5)*(1-v)*v*4,-.0875*q*sin(a)]})}))})
}
export function build(){
  const k=kit({grid:.3}),next=luck(5)
  k.zone('in',{ambient:[.15,.13,.1],sky:[.5,.55,.6],sun:{to:sun,power:[1.1,.95,.7]},sees:['out','far'],near:['out'],cube:.05,bounce:.9})
  k.zone('out',{ambient:[.15,.165,.15],sky:[.6,.66,.68],sun:{to:sun,power:[2.1,1.85,1.4]},sees:['in','far'],near:['in'],open:true,cube:.11,bounce:.5})
  k.zone('far',{ambient:[.15,.165,.15],sky:[.6,.66,.68],sun:{to:sun,power:[2.1,1.85,1.4]},sees:['out','in'],open:true,cube:3})

  // --- The room: two mats, the hearth in the corner, one mat behind sliding doors ---
  k.zone('in')
  const mat=(x0,x1,z0,z1,hole)=>{const lay=(a,b,c,d)=>k.use('tatami',straw.map(v=>v*(.95+next()*.1)),()=>k.box(a,b,F-.05,F,c,d,{skip:'y'}));if(hole){const [a,b,c,d]=hole;if(a>x0)lay(x0,a,z0,z1);lay(b,x1,z0,z1);if(c>z0)lay(a,b,z0,c);lay(a,b,d,z1)}else lay(x0,x1,z0,z1)
    k.use('cloth',[.025,.03,.05],()=>{for(const x of [x0,x1-.03])for(const [c,d] of hole&&x<hole[1]?[[hole[3],z1]]:[[z0,z1]])k.box(x,x+.03,F-.01,F+.004,c,d,{skip:'y'})})}
  const fire=[-H,-H+.43,-H,-H+.43]
  mat(-H,0,-H,H,fire);mat(0,H,-H,H);mat(-1.94,-1.24,-H,H);boards(k,[-1.24,-H-.02,-H,H],F-.05,F,.24,'z',next,post)
  k.use('pine',[.16,.11,.08],()=>{const [a,b,c,d]=fire;k.box(a,b,F-.06,F+.008,d-.035,d);k.box(b-.035,b,F-.06,F+.008,c,d)})
  k.use('stone',[.62,.58,.52],()=>k.box(fire[0],fire[1],F-.3,F-.2,fire[2],fire[3]))
  k.at({x:-.745,z:-.745},()=>{
    k.ghost(()=>k.use('glow',[3.2,.75,.16],()=>{for(let i=0;i<7;i++){const a=i*.9;k.ball(.085*cos(a),F-.17,.085*sin(a),.035,6)}}))
    k.use('dark',[.05,.042,.038],()=>{k.lathe(0,0,[[0,F-.14],[.09,F-.135],[.135,F-.07],[.145,F+.02],[.135,F+.1],[.085,F+.145],[.065,F+.15],[.065,F+.17],[.056,F+.17]],28);for(const s of [-1,1])k.at({x:s*.137,y:F+.1},()=>k.pipe([[0,-.014,-.012],[s*.018,0,0],[0,.014,.012]],.007,5))})
    k.use('brass',[.5,.3,.16],()=>k.lathe(0,0,[[.062,F+.17],[.055,F+.18],[.012,F+.186],[.014,F+.2],[0,F+.207]],22))})
  k.lamp(-.62,F+.1,-.6,[.6,.25,.08],{size:.15,reach:1.6})

  // Walls of dark clay mixed with straw, posts with their bark, both sides
  const wallOf=(axis,[a,b],at,out,y0,y1,holes)=>{for(const side of [0,1]){k.zone(side?'out':'in');k.use('straw',side?wall:dark.map(v=>v*1.25),()=>{const t=side?[at+out*.03,at+out*.06]:[at,at+out*.03];block(k,axis,[a,b],t.sort((p,q)=>p-q),side?y0:max(F,y0),side?y1:min(y1,CEIL+.02),holes)})}k.zone('in')}
  const door=[.2,.92,F+.03,F+.82],lattice=[.06,.9,F+1.14,F+1.6],e1=[-.78,-.22,F+.52,F+1.08],e2=[.08,.72,F+.72,F+1.32],slide=[-.12,.9,F+.01,F+1.55],alcove=[-.31,H,F,F+1.62]
  wallOf('x',[-1.96,H],H,1,0,F+.95,[door]);wallOf('x',[-1.96,H],H,1,F+.95,2.75,[lattice]);wallOf('z',[-1.7,H],H,1,0,2.6,[e1,e2]);wallOf('x',[-1.96,-.35],-H,-1,0,2.6,[]);wallOf('z',[-H,H],-1.96,-1,0,2.6,[])
  k.zone('in');k.use('straw',dark.map(v=>v*1.2),()=>{block(k,'z',[-H,H],[-H-.04,-H],F,CEIL,[slide]);k.box(-.3,H,F+1.62,CEIL,-H-.03,-H)})
  const log=(x,z,r=.045,y1=CEIL,ink=post)=>k.use('pine',ink,()=>k.pipe([[x,F-.1,z],[x+.006,F+.9,z],[x,y1,z]],r,10));log(H-.01,-H+.01);log(H-.01,H-.01);log(-H,H-.01);log(-H,-H+.01,.04);log(-.33,-H+.005,.052,CEIL,[.4,.33,.28])
  k.use('linen',[.62,.6,.54],()=>{const h=F+.27;k.box(-H+.002,-.4,F,h,-H+.001,-H+.003,{skip:'z'});k.box(-H+.001,-H+.003,F,h,-H,-.14,{skip:'x'});k.box(H-.003,H-.001,F,F+.5,-H,H,{skip:'X'});k.box(-H,.14,F,F+.5,H-.003,H-.001,{skip:'Z'})})
  // Windows: paper that shines, before it reeds left bare in the clay
  const pane=(axis,[a,b,y0,y1],at,out,grid)=>{k.zone('in');const put=(p,q,l,h,d0,d1)=>axis==='x'?k.box(p,q,l,h,...[at+out*d0,at+out*d1].sort((m,n)=>m-n)):k.box(...[at+out*d0,at+out*d1].sort((m,n)=>m-n),l,h,p,q)
    k.ghost(()=>k.use('glow',[.82,.72,.52],()=>put(a,b,y0,y1,-.012,-.008)));k.use('pine',post,()=>{for(const q of [a-.015,b-.005])put(q,q+.02,y0-.02,y1+.02,-.03,-.005);for(const q of [y0-.02,(y0+y1)/2-.006,y1])put(a,b,q,q+.018,-.026,-.01);if(grid)k.ghost(()=>k.use('glow',[.56,.48,.34],()=>{for(let x=a+.035;x<b;x+=.055)put(x,x+.009,y0,y1,-.0135,-.0125);for(let y=y0+.055;y<y1;y+=.1)put(a,b,y,y+.009,-.0137,-.0127)}));for(let i=1;i<4;i++)put(a+(b-a)*i/4-.004,a+(b-a)*i/4+.004,y0,y1,-.022,-.012)})
    k.zone('out');const rod=(p,q,r)=>k.use('pine',bamboo,()=>k.pipe(axis==='x'?[[p[0],p[1],at+out*.045],[q[0],q[1],at+out*.045]]:[[at+out*.045,p[1],p[0]],[at+out*.045,q[1],q[0]]],r,5))
    if(grid){for(let x=a+.03;x<b;x+=.055)rod([x,y0],[x+(next()-.5)*.02,y1],.007);for(let y=y0+.05;y<y1;y+=.1)rod([a,y],[b,y+(next()-.5)*.02],.007)}else for(let x=a+.05;x<b;x+=.09)rod([x,y0],[x,y1],.013);k.zone('in')}
  pane('x',lattice,H,1,false);pane('z',e1,H,1,true);pane('z',e2,H,1,true)
  k.lamp(.48,F+1.36,.78,[.7,.62,.48],{size:.35,reach:4});k.lamp(.78,F+.8,-.5,[.5,.46,.36],{size:.3,reach:3.5});k.lamp(.78,F+1,.4,[.62,.56,.44],{size:.3,reach:3.5})
  // The small door, pushed aside
  k.use('pine',[.66,.53,.4],()=>{k.box(-.5,.19,F+.02,F+.83,H-.03,H-.008);for(const x of [-.35,-.12,.06])k.box(x,x+.025,F+.02,F+.83,H-.042,H-.03)});for(const z of ['in','out']){k.zone(z);const s=z==='in'?[H-.01,H+.03]:[H+.03,H+.075];k.use('pine',post,()=>{k.box(.16,.96,F-.03,F+.03,...s);k.box(.16,.96,F+.82,F+.87,...s);k.box(.165,.2,F,F+.84,...s);k.box(.92,.955,F,F+.84,...s)})}
  // Sliding doors of paper to the small room; one stands open
  k.zone('in');k.use('linen',[.86,.82,.72],()=>k.box(-H-.03,-H-.012,F+.01,F+1.55,-.12,.42));k.use('pine',[.2,.14,.1],()=>{for(const z of [-.12,.4])k.box(-H-.034,-H-.008,F+.01,F+1.55,z,z+.02);k.box(-H-.045,-H+.004,F+1.55,F+1.59,-.14,.92)})
  k.lamp(-1.5,F+1.2,.2,[.5,.45,.36],{size:.3,reach:3})
  // The alcove: clay drawn round all corners and over its ceiling
  k.use('straw',dark.map(v=>v*1.3),()=>{const A=alcove[0],B=alcove[1],D=-1.66,top=F+1.66,c=.13;const ring=[[A,-H],[A,D+c],[A+c*.3,D+c*.3],[A+c,D],[B-c,D],[B-c*.3,D+c*.3],[B,D+c],[B,-H]]
    for(let i=0;i<ring.length-1;i++){const [x0,z0]=ring[i],[x1,z1]=ring[i+1];k.quad([x0,F,z0],[x1,F,z1],[x1,top,z1],[x0,top,z0],{cut:.18})}k.quad([A,top,D],[B,top,D],[B,top,-H],[A,top,-H],{cut:.2});k.quad([A,F+.09,-H],[B,F+.09,-H],[B,F+.09,D],[A,F+.09,D],{cut:.2})})
  k.use('pine',[.25,.18,.13],()=>{for(const [x,y] of [[.02,.085],[.37,.05],[.66,.09]])k.at({x,y:F+y,z:-H+.066,roll:90},()=>k.lathe(0,0,[[.019,-.004],[.013,.004],[.005,.0045],[0,.002]],12))})
  k.use('pine',[.5,.42,.36],()=>{k.pipe([[alcove[0],F+.055,-H+.02],[.4,F+.06,-H+.02],[H-.02,F+.055,-H+.02]],.05,10);k.pipe([[alcove[0],F+1.66,-H+.01],[H-.02,F+1.67,-H+.01]],.035,8)})
  // A scroll with one large sign, a vase of bamboo with a camellia
  k.use('linen',[.86,.8,.66],()=>k.box(.14,.54,F+.42,F+1.5,-1.63,-1.625));k.use('linen',[1,.97,.88],()=>k.box(.18,.5,F+.6,F+1.34,-1.624,-1.622));for(const y of [F+.41,F+1.5])k.use('pine',[.1,.07,.05],()=>k.pipe([[.11,y,-1.62],[.57,y,-1.62]],.012,8))
  // The character for "one", then "sun": few strokes, drawn with a brush of uneven breadth
  k.use('dark',[.02,.018,.016],()=>{const stroke=(a,b,w=.02)=>k.sheet(10,2,(u,v)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+.006*sin(u*6)+(v-.5)*w*(1.25-.6*sin(u*PI)),-1.6205],{both:true});stroke([.245,F+1.16],[.44,F+1.175],.03);const up=(x,y0,y1,w)=>k.sheet(2,8,(u,v)=>[x+.004*sin(v*5)+(u-.5)*w*(1.2-.5*sin(v*PI)),y0+(y1-y0)*v,-1.6204],{both:true});up(.27,F+.72,F+.96,.022);up(.42,F+.71,F+.97,.026);stroke([.27,F+.965],[.42,F+.97]);stroke([.28,F+.845],[.415,F+.85],.015);stroke([.27,F+.725],[.42,F+.72])})
  k.use('pine',[.85,.68,.42],()=>k.lathe(.72,-1.34,[[.045,F+.09],[.048,F+.2],[.052,F+.205],[.047,F+.21],[.046,F+.33],[.038,F+.33],[.036,F+.2]],16));k.use('pine',[.3,.24,.16],()=>k.pipe([[.72,F+.3,-1.34],[.7,F+.42,-1.33],[.66,F+.5,-1.3]],.005,5))
  k.use('leaves',[.7,.8,.6],()=>{for(const [x,y,a] of [[.7,F+.42,20],[.67,F+.48,200],[.69,F+.45,110],[.72,F+.38,300]])k.at({x,y,z:-1.33,turn:a,tip:20},()=>k.sheet(4,3,(u,v)=>[u*.085,.012*sin(u*PI),(v-.5)*.05*sin(u*PI)**.7],{both:true}))});k.use('cloth',[.72,.06,.07],()=>{for(let i=0;i<6;i++)k.at({x:.655,y:F+.515,z:-1.29,turn:i*60,tip:38},()=>k.sheet(4,3,(u,v)=>[u*.036,.012*u*u,(v-.5)*.036*sin(.3+u*2.4)],{both:true}))});k.use('glow',[1.1,.8,.2],()=>k.ball(.655,F+.53,-1.29,.007,6))
  // Ceilings: reeds woven flat above the host and before the alcove, the bare slope of the roof above the guest
  k.use('linen',[.6,.5,.34],()=>{k.box(-H,0,CEIL,CEIL+.02,-H,H);k.box(0,H,CEIL,CEIL+.02,-H,-.1);k.box(-1.96,-H,CEIL-.12,CEIL-.1,-H,H)})
  for(let z=-.8;z<H;z+=.38)k.use('pine',bamboo.map(v=>v*.8),()=>{k.pipe([[-H,CEIL-.01,z],[0,CEIL-.01,z]],.011,6);if(z<-.1)k.pipe([[0,CEIL-.01,z],[H,CEIL-.01,z]],.011,6)})
  const slope=z=>CEIL+.16-(z+.1)*.27;k.use('linen',[.66,.54,.36],()=>{k.quad([0,slope(-.1)+.02,-.1],[H,slope(-.1)+.02,-.1],[H,slope(H)+.02,H],[0,slope(H)+.02,H]);k.quad([0,CEIL,-.1],[H,CEIL,-.1],[H,slope(-.1)+.02,-.1],[0,slope(-.1)+.02,-.1])});for(let x=.08;x<H;x+=.21)k.use('pine',bamboo,()=>k.pipe([[x,slope(-.1),-.1],[x,slope(H),H]],.014,7));k.use('straw',dark.map(v=>v*1.2),()=>k.quad([0,CEIL,H],[0,slope(H)+.02,H],[0,slope(-.1)+.02,-.1],[0,CEIL,-.1]))
  k.use('pine',post,()=>k.pipe([[0,CEIL-.03,-.1],[H,CEIL-.03,-.1]],.022,8))

  // --- The host and what he needs ---
  k.at({x:-.52,y:F,z:.22,turn:78},()=>host(k))
  const glaze=[.03,.027,.027],bowl=(x,z,ink,y=F,tea)=>{k.use('lino',ink,()=>k.lathe(x,z,[[.027,y],[.03,y+.008],[.05,y+.018],[.057,y+.045],[.056,y+.085],[.051,y+.085],[.05,y+.045],[.02,y+.02],[0,y+.018]],24));if(tea)k.use('lino',[.16,.28,.05],()=>k.lathe(x,z,[[.048,y+.04],[0,y+.041]],20))}
  bowl(-.36,-.3,glaze,F,true);bowl(.16,-.28,[.5,.44,.36])
  k.use('terra',[.33,.24,.17],()=>k.lathe(-.12,-.72,[[.06,F],[.085,F+.05],[.083,F+.14],[.07,F+.16],[.064,F+.16]],20));k.use('dark',[.03,.02,.02],()=>{k.lathe(-.12,-.72,[[.072,F+.16],[.068,F+.17],[.01,F+.175],[.014,F+.19],[0,F+.195]],20);k.lathe(-.24,-.5,[[.028,F],[.034,F+.02],[.034,F+.045],[.03,F+.06],[0,F+.065]],18)})
  // Whisk, spoon, ladle on its rest, wiping cloth
  k.use('pine',bamboo,()=>{k.lathe(-.27,-.32,[[.012,F],[.012,F+.05],[.026,F+.07],[.022,F+.105],[.004,F+.09]],20);k.pipe([[-.31,F+.066,-.5],[-.2,F+.068,-.5],[-.155,F+.074,-.5]],.003,5);k.pipe([[-.62,F+.215,-.7],[-.42,F+.13,-.42],[-.3,F+.07,-.24]],.0045,6);k.lathe(-.665,-.745,[[.026,F+.17],[.028,F+.21],[.025,F+.21],[.023,F+.175],[0,F+.175]],16);k.lathe(-.44,-.42,[[.024,F],[.024,F+.045],[.02,F+.045],[.02,F+.01]],14)})
  // The small room: a shelf with bowls and a jar
  k.use('pine',post,()=>{k.box(-1.95,-1.3,F+1.02,F+1.04,-H,-.6)});for(const [x,c] of [[-1.8,[.5,.44,.36]],[-1.6,glaze],[-1.42,[.42,.3,.2]]])bowl(x,-.8,c,F+1.04)
  k.use('terra',[.42,.27,.17],()=>k.lathe(-1.7,-.72,[[.1,F],[.16,F+.14],[.15,F+.28],[.08,F+.36],[.09,F+.4],[.07,F+.4]],20));k.use('pine',[.8,.66,.46],()=>{k.lathe(-1.38,-.74,[[.1,F],[.11,F+.17],[.1,F+.17],[.09,F+.02],[0,F+.02]],18);for(const x of [-1.47,-1.29])k.box(x-.01,x+.01,F+.1,F+.3,-.755,-.725);k.box(-1.48,-1.28,F+.28,F+.3,-.755,-.725)})

  // --- Outside: foundation stones, roof of thin shingles, rack for the swords ---
  k.zone('out');k.use('pine',post,()=>{for(const [x,z] of [[-1.96,H+.03],[-H,H+.03],[.1,H+.035],[H+.03,H+.03],[H+.03,-H],[H+.03,-1.72],[-1.99,-H]])k.pipe([[x,.05,z],[x,2.6,z]],.05,8)});for(const [x,z] of [[-1.96,H+.05],[-H,H+.05],[H+.05,H+.05],[H+.05,-H],[H+.05,-1.7]])k.use('limestone',[0.21,0.21,0.20],()=>k.ball(x,.02,z,.13,8,.08))
  k.use('dark',[.04,.035,.03],()=>k.box(-1.96,H,.02,F-.07,-1.68,H-.02,{cut:.6}));k.use('straw',wall,()=>{k.box(-.33,H+.05,.25,2.6,-1.75,-1.7);k.box(-.34,-.3,.25,2.6,-1.75,-H-.03)})
  const RX=-.5,ridgeY=3.45,eave=2.3,wide=2.05,Z0=-2.15,Z1=1.55,shingle=[.3,.27,.235]
  const gable=s=>k.use('straw',wall,()=>{const z=s>0?H+.05:-1.72,a=[-2,2.58,z],b=[1,2.58,z],c=[RX,ridgeY-.1,z];s>0?k.tri(a,b,c):k.tri(b,a,c)});gable(1);gable(-1)
  const cover=(P,n,len,ink=shingle)=>{n*=2;for(let i=0;i<n;i++)for(let s=-next()*.1;s<len;){const w=.09+next()*.06,c=ink.map(v=>v*(.7+next()*.6));k.use('shingle',c,()=>P(i/n,(i+1.3)/n,max(0,s),min(len,s+w-.003)));s+=w}}
  for(const s of [-1,1]){const p=(t,z,d)=>[RX+s*t*wide,ridgeY-(ridgeY-eave)*t+d,Z0+z];cover((a,b,z0,z1)=>{const q=[p(b,z0,.05),p(b,z1,.05),p(a,z1,.015),p(a,z0,.015)];s>0?k.quad(...q.reverse()):k.quad(...q)},11,Z1-Z0);k.use('pine',post,()=>{const q=[p(0,0,-.05),p(0,Z1-Z0,-.05),p(1.03,Z1-Z0,-.05),p(1.03,0,-.05)];s>0?k.quad(...q.reverse()):k.quad(...q)});k.use('pine',post,()=>{for(const z of [0,Z1-Z0]){const a=p(0,z,0),b=p(1.03,z,0);k.pipe([a,b],.045,6)}})}
  k.use('pine',shingle,()=>k.box(RX-.12,RX+.12,ridgeY,ridgeY+.09,Z0-.02,Z1+.02))
  // A lower roof over the small door
  {const p=(t,x,d)=>[-2.15+x,2.52-.5*t+d,H+.05+t*1.25];cover((a,b,x0,x1)=>k.quad(p(b,x0,.045),p(b,x1,.045),p(a,x1,.015),p(a,x0,.015)),8,3.35);k.use('pine',post,()=>{k.quad(p(1.02,0,-.03),p(1.02,3.35,-.03),p(0,3.35,-.03),p(0,0,-.03));for(let x=.1;x<3.35;x+=.45)k.pipe([p(0,x,-.06),p(1,x,-.06)],.024,6);k.pipe([p(.92,-.02,-.11),p(.92,3.37,-.11)],.04,8)});for(const x of [-2.02,1.08])pole(k,[x,0,2.25],[x,2.0,2.25],.045,post)}
  k.at({x:-.72,y:1.25,z:H+.06},()=>{k.use('pine',post,()=>{for(const x of [-.42,.42])k.box(x-.02,x+.02,-.2,.32,0,.04);for(const y of [-.1,.16])k.box(-.44,.44,y,y+.02,0,.17)});k.use('lino',[.05,.02,.02],()=>k.pipe([[-.4,.2,.09],[0,.225,.09],[.34,.2,.09]],.018,8));k.use('cloth',hex('#2f3c55'),()=>k.pipe([[.2,.2,.09],[.4,.18,.09]],.021,8));k.use('brass',()=>k.pipe([[.185,.206,.09],[.197,.204,.09]],.04,12))})
  const stone=(x,z,r,y=.06,ink=[.24,.24,.22])=>k.use('limestone',ink.map(v=>v*(.85+next()*.3)),()=>{const a=next()*6;k.sheet(28,9,(u,v)=>{const t=u*2*PI,q=r*(1+.13*sin(t*2+a)+.07*sin(t*3+a*2)+.025*sin(t*7+a)),e=min(1,v/.45),f=v<.45?1:(1-(v-.45)/.55)*.97+.0001,w=q*(v<.45?.96+.06*sin(e*PI/2):f);return [x+w*cos(t),v<.45?-.03+(y+.02)*sin(e*PI/2):y-.01+.016*(1-f*f)+.006*sin(x*9+w*21*cos(t)+a)*f,z-w*.82*sin(t)]})})
  stone(.56,1.42,.34,.27);stone(.5,1.95,.24,.1)

  // --- The garden: a waiting bench, a gate, stepping stones in moss, a basin and a lantern ---
  const moss=(u,v)=>{const t=.5+.5*sin(u*41+4*sin(v*17))*sin(v*33);return [.1+.07*t,.155+.06*t,.04+.02*t]}
  k.use('carpet',()=>k.sheet(56,64,(u,v)=>[-6+12*u,.035*sin(u*13)*sin(v*15)-.015,10.6-14*v],{tint:moss,uv:(u,v)=>[u*12,v*14]}))
  const path=[[3.1,8.35],[2.55,8.05],[1.95,7.85],[1.35,7.55],[.75,7.3],[.15,7.0],[-.35,6.6],[-.6,6.1],[-.7,5.6],[-.95,5.1],[-1.25,4.65],[-1.5,4.15],[-1.45,3.6],[-.95,3.15],[-.4,2.85],[.1,2.5]];path.forEach(([x,z],i)=>stone(x+(next()-.5)*.1,z,i===7?.33:.21+next()*.06,.05+next()*.02))
  // Bench under a small roof
  k.at({x:3.9,z:8.3},()=>{k.use('pine',post,()=>{for(const [x,z] of [[-.55,-1],[-.55,1],[.6,-1],[.6,1]])k.pipe([[x,0,z],[x,x<0?1.95:2.3,z]],.045,8);k.box(.05,.55,.4,.44,-.95,.95);for(const z of [-.85,.85])k.box(.1,.5,0,.4,z-.03,z+.03)});k.use('straw',wall,()=>{k.box(.57,.63,.1,2.25,-1,1);for(const z of [-1,.97])k.box(-.1,.6,.1,2,z,z+.03)});const p=(t,x,d)=>[.95-1.75*t,2.5-.55*t+d,-1.25+x];cover((a,b,x0,x1)=>k.quad(p(a,x0,.015),p(b,x0,.045),p(b,x1,.045),p(a,x1,.015)),7,2.5);k.use('pine',post,()=>k.quad(p(0,2.5,-.03),p(1,2.5,-.03),p(1,0,-.03),p(0,0,-.03)));for(const z of [-.45,.15])k.use('carpet',[.62,.5,.3],()=>k.lathe(.3,z,[[.17,.44],[.18,.46],[.17,.48],[0,.48]],18))})
  // Fences of bamboo; a light gate between the outer and the inner garden
  const fence=(a,b,h)=>{const n=round(hypot(b[0]-a[0],b[1]-a[1])/.075);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;k.use('pine',bamboo.map(v=>v*(.6+next()*.35)),()=>k.cyl(x,z,.03,0,h+next()*.03,5))}for(const y of [h*.3,h*.82])for(const s of [-1,1]){const o=s*.04,d=b[0]===a[0]?[o,0]:[0,o];pole(k,[a[0]+d[0],y,a[1]+d[1]],[b[0]+d[0],y,b[1]+d[1]],.016,bamboo,5)}}
  fence([-5.8,10.3],[5.8,10.3],1.75);fence([-5.8,-3],[-5.8,10.3],1.75);fence([5.8,-3],[5.8,10.3],1.75);fence([-5.8,6.1],[-1.25,6.1],.85);fence([.05,6.1],[5.8,6.1],.85)
  for(const x of [-1.17,-.03])pole(k,[x,0,6.1],[x,2.0,6.1],.05,post);{const p=(t,x,d)=>[-1.5+x,2.22-.3*abs(t)+d,6.1+t*.5];for(const s of [-1,1])cover((a,b,x0,x1)=>{const q=[p(s*b,x0,.04),p(s*b,x1,.04),p(s*a,x1,.01),p(s*a,x0,.01)];s>0?k.quad(...q):k.quad(...q.reverse())},4,1.8);k.use('pine',post,()=>{for(const s of [-1,1]){const q=[p(0,0,-.03),p(0,1.8,-.03),p(s,1.8,-.03),p(s,0,-.03)];s>0?k.quad(...q):k.quad(...q.reverse())}k.pipe([[-1.45,1.93,6.1],[.25,1.93,6.1]],.035,7)})}
  k.at({x:-.07,z:6.06,turn:72},()=>{for(let i=0;i<9;i++)k.use('pine',bamboo.map(v=>v*.8),()=>k.pipe([[-.06-i*.115,.1,0],[-.06-i*.115,1.15,0]],.011,5));for(const y of [.2,.65,1.1])pole(k,[0,y,.015],[-1.03,y,.015],.016,bamboo,6)})
  // Basin with ladle, lantern of stone
  k.at({x:-2.35,z:3.75},()=>{k.use('limestone',[0.20,0.20,0.19],()=>k.sheet(44,16,(u,v)=>{const a=u*2*PI,l=[[.31,-.03],[.345,.08],[.35,.2],[.325,.33],[.28,.405],[.225,.425],[.175,.42],[.16,.38],[.15,.335],[.0001,.33]],i=min(8.999,v*9),n=i|0,t=i-n,q=l[n][0]+(l[n+1][0]-l[n][0])*t,y=l[n][1]+(l[n+1][1]-l[n][1])*t,w=v<.6?1+.05*sin(a*2+1)+.03*sin(a*5+y*9)+.015*sin(a*11+y*23):1;return [q*w*cos(a),y+(v<.6?.01*sin(a*3):0),-q*w*sin(a)]}));k.use('clear',[.5,.62,.66],()=>k.lathe(0,0,[[.165,.4],[0,.4]],20));k.use('pine',bamboo,()=>{k.pipe([[-.28,.44,.1],[.3,.44,.1]],.012,6);k.pipe([[-.28,.44,-.06],[.3,.44,-.06]],.012,6);k.pipe([[.04,.47,-.2],[.02,.47,.2]],.007,5);k.lathe(.045,-.23,[[.03,.44],[.033,.5],[.03,.5],[.028,.45]],12)})});stone(-1.9,3.95,.24,.07);for(const [x,z,r] of [[-2.9,4.05,.22],[-2.85,3.4,.26],[-2.3,3.2,.2]])k.use('limestone',[0.19,0.19,0.18],()=>k.ball(x,.05,z,r,9,r*.75))
  k.at({x:-3.05,z:2.85},()=>{k.use('limestone',[0.24,0.24,0.22],()=>{k.lathe(0,0,[[.24,0],[.25,.1],[.14,.16],[.1,.22],[.1,.72],[.13,.78],[.24,.88],[.24,.95],[.15,.97]],6);for(let i=0;i<6;i++){const a=(i+.5)/6*2*PI;k.at({x:.15*cos(a)*.9,z:-.15*sin(a)*.9,turn:i*60+30},()=>k.box(-.025,.025,.96,1.24,-.03,.03))}k.lathe(0,0,[[.14,1.24],[.34,1.25],[.33,1.3],[.12,1.46],[.05,1.48],[.08,1.54],[.06,1.6],[0,1.66]],6)});k.ghost(()=>k.use('glow',[2.6,1.5,.6],()=>k.lathe(0,0,[[.1,.99],[.1,1.22]],6)));k.lamp(0,1.1,0,[.7,.42,.16],{size:.12,reach:2.5})})
  // Trees: trunks, clouds of leaves; pine, maple, bamboo behind the fence
  const cloud=(x,y,z,r,ink,n,flat=.6,size=.2)=>k.use('leaves',()=>{size*=.6;for(let i=0;i<n*2.3;i++){const a=next()*2*PI,e=next()*2-1,q=r*(.55+.45*next()),c=hypot(1,0)*Math.sqrt(1-e*e);const t=.65+next()*.6;k.use('leaves',ink.map(v=>v*t),()=>k.at({x:x+q*c*cos(a),y:y+q*e*flat,z:z+q*c*sin(a),turn:next()*360,tip:next()*70-35,roll:next()*60-30},()=>{const a=[-size*.8,0,size*.5],b=[size*.3,0,size*.75],c=[size,0,-size*.3],d=[-size*.2,0,-size*.7];k.quad(a,b,c,d);k.quad(d,c,b,a)}))}})
  const tree=(x,z,h,ink,{r=1,n=170,size=.16,bark=[.34,.28,.22],lean=.3}={})=>{k.use('pine',bark,()=>{k.pipe([[x,-.1,z],[x+lean*.4,h*.35,z+.1],[x+lean,h*.7,z-.1],[x+lean*.8,h,z]],t=>.1*(1-.75*t),8);for(let i=0;i<4;i++){const a=i*1.7+x,y=h*(.5+i*.11);k.pipe([[x+lean*.7,y,z],[x+lean*.7+r*.75*cos(a),y+.25,z+r*.75*sin(a)]],t=>.035*(1-.7*t),6)}});for(let i=0;i<5;i++){const a=i*1.3+x;cloud(x+lean*.7+(i?r*.7*cos(a):0),h*(.62+i*.1),z+(i?r*.7*sin(a):0),r*.62,ink,n/5|0,.5,size)}}
const green=[.55,.8,.5],red=[3.6,.5,.35];for(const [x,z,h,c,rr,n,size] of [[-4.3,2.2,3.5,green,1.35,1000,.13],[3.1,3.1,3.1,red,1.35,1100,.1],[4.6,5.2,3.9,green,1.35,900,.14],[-4.4,8.1,3.6,[3.4,.85,.3],1.35,1000,.1],[-3.2,-1.6,4.2,green,1.6,900,.15],[3.3,-1.9,4.4,green,1.6,900,.15]])tree(x,z,h,c,{r:rr,n,size,lean:x>0?-.3:.3})
  for(const [x,z,r] of [[1.9,2.2,.42],[2.5,1.6,.55],[-2.9,1.6,.45],[-4.9,4.7,.55],[2.4,5.3,.48],[1.3,5.1,.32],[4.9,2.4,.6],[-3.6,5.2,.36],[1.7,9.6,.5],[-1.5,9.5,.6],[-3.1,9.4,.45],[-2.5,7.4,.36]])cloud(x,r*.55,z,r,[.55,.85,.5],round(190*r/.5),.75,.085)
  for(let i=0;i<46;i++){const x=-7.5+next()*15,z=(i%2?-4.2:-6)-next()*1.8,h=5.5+next()*2.5;k.use('pine',[.5,.62,.28],()=>k.pipe([[x,-2,z],[x,0,z],[x+.1,h*.6,z],[x+.5*(next()-.3),h,z+.2]],t=>.035*(1-.6*t),5));cloud(x+.2,h*.82,z,.9,[.75,1,.5],30,1.2,.2)}
  for(let i=0;i<150;i++){const x=-5+next()*10,z=1.9+next()*8;if(path.some(p=>hypot(p[0]-x,p[1]-z)<.32))continue;k.ghost(()=>k.use('leaves',[1.7,.45+next()*.5,.25],()=>k.at({x,y:.035,z,turn:next()*360,tip:next()*16-8},()=>k.quad([-.035,0,.03],[.035,0,.03],[.03,0,-.03],[-.03,0,-.03]))))}
  k.zone('far');plain(k,-.12,(u,v)=>['#6b7448','#5f6b42','#747c50'][(u*48+v*29|0)%3],{from:4});ridge(k,900,a=>120+60*sin(a*3+1)+34*sin(a*7)+12*sin(a*19),-20,[.34,.42,.4],[.3,.39,.38])
  k.zone('out');k.link([[.56,.3,1.5],[.56,F,.45]],{inside:true})
  const done=k.done();done.sky={sun,zenith:'#6f9cc4',horizon:'#dfe2d6',glow:'#ffe3b0',cloud:.55};done.start={at:[2.9,0,8.3],to:[-.6,1.1,6.1]};return done
}
