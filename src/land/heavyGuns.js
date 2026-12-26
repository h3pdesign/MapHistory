import {looks} from './greatGuns.js'

// Guns of the 20th century that do not stand on two wheels and a trail: mortars, anti-aircraft guns, guns on a cross or a tripod, rocket launchers, railway guns. All measures in metres. What is estimated is named in docs/armies.md.
const {iron,steel,dark,earth}=looks,brass=['#b08d45','metal'],glass=['#2d3a40','metal'],P=c=>[c,'paint'],up=[0,0,Math.PI/2]
const grey=P('#6b7075'),sand=P('#b39a66'),soviet=P('#5c6a44'),khaki=P('#6a6b4a'),ochre=P('#77704a')

/** A round fixed to its case, lying along z. */
const round=({turned,stays},[x,y,z],cal,long)=>stays(()=>{const r=cal/2;turned([[-long*.5,0],[-long*.5,r*1.25],[long*.1,r*1.25],[long*.16,r]],brass,{centre:[x,y,z],turn:[0,Math.PI/2,0],n:14});turned([[long*.16,r],[long*.3,r],[long*.45,r*.4],[long*.5,0]],iron,{centre:[x,y,z],turn:[0,Math.PI/2,0],n:14})})
/** The barrel with its breech, cradle and recoil cylinders, around the trunnions. b is the part behind them. */
function piece({box,bar,turned,slides},p,paint,cal,L,{back=.28,thick=1,low=true,high=true,brake,kind}={}){
  const b=-L*back,m=b+L,w=cal*thick,r=cal/2
  slides(Math.min(cal*8,L*.18),()=>{
    p.barrel([[b+cal*2,r+w*.62],[b+L*.4,r+w*.56],[b+L*.41,r+w*.4],[m-cal*.8,r+w*.24],[m-cal*.7,r+w*.34],[m,r+w*.32]],cal,paint,32,kind)
    if(brake)turned([[m-cal*.2,r],[m-cal*.2,r+w*.8],[m+cal*.8,r+w*.8],[m+cal*.85,r+w*.35],[m+cal*1.5,r+w*.35],[m+cal*1.55,r+w*.8],[m+cal*2.4,r+w*.7],[m+cal*2.5,r]],paint,{n:24})
    box([b+cal*1,0,0],[cal*2.6,cal*2.8,cal*2.6],paint);box([b+cal*.8,cal*.1,0],[cal*1.2,cal*1.8,cal*2.8],steel);bar([b+cal,cal*.7,cal*1.4],[b+cal*.4,cal*1.9,cal*1.6],cal*.13,iron)
  })
  if(low){box([b+L*.36,-cal*1.75,0],[L*.46,cal*1,cal*1.9],paint);turned([[b+L*.59,cal*.42],[b+L*.61,cal*.42],[b+L*.615,0]],iron,{centre:[0,-cal*1.75,0],n:18})}
  if(high)turned([[b+cal*2.6,0],[b+cal*2.6,cal*.5],[b+L*.5,cal*.5],[b+L*.51,0]],paint,{centre:[0,cal*1.65,0],n:22})
  bar([0,0,-cal*2-.1],[0,0,cal*2+.1],cal*.5,iron,cal*.5,18)
}
/** Four arms with screw jacks, the long ones along x. */
function cross({box,bar,turned,ring},paint,{x=2.2,z=1.8,y=.42,w=.28}={}){
  for(const s of [-1,1]){box([s*x*.55,y,0],[x*.95,w*.8,w],paint);box([0,y,s*z*.55],[w,w*.8,z*.95],paint)
    for(const [a,c] of [[s*x,0],[0,s*z]]){bar([a,0,c],[a,y+w*.9,c],w*.16,iron);turned([[0,w*.75],[.04,w*.75],[.06,w*.25],[.06,0]],iron,{centre:[a,0,c],turn:up,n:20});ring([a,y+w,c],w*.32,.012,iron,[Math.PI/2,0,0],16)}}
}
/** The turning base with two cheeks that hold the trunnions at height H, wheels to lay the gun and two seats. */
function cheeks({box,bar,turned,ring},p,paint,H,{from=.5,z=.26,r=.42,long=.5}={}){
  turned([[from,r],[from+.1,r],[from+.14,r*.85],[from+.26,r*.85],[from+.26,0]],paint,{turn:up,n:36})
  for(const s of [-1,1]){p.plate([[long*.7,from+.22],[long*.32,H+.1],[-long*.32,H+.1],[-long,from+.3],[-long,from+.22]],s*z,.045,paint);ring([.12,H-.18,s*(z+.2)],.12,.013,iron,[0,Math.PI/2,0],22);bar([.12,H-.18,s*(z+.2)],[-.08,H-.18,s*z],.017,iron);box([-long*.7,from+.32,s*(z+.32)],[.3,.045,.28],iron);bar([-long*.7,from+.31,s*(z+.32)],[-long*.2,from+.12,s*z*.9],.02,iron);box([-.02,H-.1,s*(z+.07)],[.24,.3,.11],paint)}
}
/** Ring sights on both sides, for guns against aircraft. */
const rings=({bar,ring},H,z)=>{for(const s of [-1,1]){bar([-.1,H+.05,s*z],[.3,H+.35,s*z],.013,iron);for(const r of [.12,.06])ring([.32,H+.37,s*z],r,.006,iron,[0,Math.PI/2,.7],22)}}
/** A tube on a base plate and two legs. */
function mortar({at,box,bar,turned,ring},p,{cal,L,paint,legs,angle=1.05}){
  const x=Math.cos(angle),y=Math.sin(angle),f=.68
  at([0,.06,0],[0,0,angle],()=>{p.barrel([[-.02,0],[0,cal*.45],[.05,cal*.62],[L-.05,cal*.6],[L-.04,cal*.68],[L,cal*.68]],cal,paint,28);for(const q of [f-.07,f+.03])ring([L*q,0,0],cal*.62,cal*.1,iron,[0,Math.PI/2,0],24)})
  const top=[x*L*f,y*L*f+.06,0];for(const s of [-1,1])bar([top[0]+cal*.4,top[1]-cal*.5,s*cal*.4],[top[0]+legs,0,s*legs*.75],cal*.17,paint)
  for(const s of [-1,1])turned([[0,cal*.5],[.02,cal*.5],[.02,0]],iron,{centre:[top[0]+legs,0,s*legs*.75],turn:up,n:14});bar([top[0]+legs*.55,top[1]*.42,-legs*.42],[top[0]+legs*.55,top[1]*.42,legs*.42],cal*.09,iron)
  bar([top[0]+cal*.6,top[1]-cal*2,0],[top[0]+cal*.6,top[1]+cal*.2,0],cal*.16,steel);bar([top[0]+cal*.5,top[1]-cal*.3,-cal*1.6],[top[0]+cal*.5,top[1]-cal*.3,cal*1.6],cal*.12,steel);ring([top[0]+cal*.5,top[1]-cal*.3,cal*1.7],cal*.42,cal*.06,iron,[],18);box([top[0]-.02,top[1]+cal*.6,-cal*1.3],[cal*.6,cal*1,cal*.5],iron)
}
/** A bomb with fins, standing. */
const bomb=({turned,box,stays},[x,z],cal,long,look)=>stays(()=>{turned([[0,0],[0,cal*.22],[long*.3,cal*.24],[long*.45,cal*.46],[long*.75,cal*.46],[long*.95,cal*.12],[long,0]],look,{centre:[x,0,z],turn:up,n:18});for(const a of [0,Math.PI/3,2*Math.PI/3])box([x,long*.12,z],[cal*.9,long*.2,.004],look,[0,a,0])})
/** Railway wheels on both rails, with their frame. */
function bogie({box,bar,ring},paint,x0,n,step,gauge,r=.47,z0=0,sides=28){
  for(let i=0;i<n;i++){const x=x0+i*step;bar([x,r+.1,z0-gauge],[x,r+.1,z0+gauge],.09,iron,.09,14);for(const s of [-1,1]){bar([x,r+.1,z0+s*(gauge-.09)],[x,r+.1,z0+s*(gauge+.03)],r,iron,r,sides);bar([x,r+.1,z0+s*(gauge+.03)],[x,r+.1,z0+s*(gauge+.08)],r*.32,steel,r*.28,14);if(sides>20)ring([x,r+.1,z0+s*(gauge+.03)],r*.93,.025,steel,[],28)}}
  const l=(n-1)*step;for(const s of [-1,1]){box([x0+l/2,r+.18,z0+s*(gauge+.18)],[l+r*2.2,.34,.09],paint);for(let i=0;i<n;i++)box([x0+i*step,r+.1,z0+s*(gauge+.25)],[.3,.3,.08],iron)}box([x0+l/2,r*2+.24,z0],[l+r*2.2,.24,gauge*2+.4],paint)
}
const track=({box},from,to,gauge,z0=0,step=.75)=>{for(const s of [-1,1])box([(from+to)/2,.05,z0+s*gauge],[to-from,.12,.08],steel);const n=Math.round((to-from)/step);for(let i=0;i<n;i++)box([from+.4+i*(to-from-.8)/(n-1),-.04,z0],[.26,.1,gauge*3.3],dark)}
/** The big tyres of a lorry. */
const tyres=(p,paint,xs,r,w,z)=>{for(const x of xs)for(const s of [-1,1])p.tyre([x,r,s*z],r,w,paint)}

export const heavyGuns={
  'gb-stokes':({k,p})=>{
    k.box([-.03,.03,0],[.42,.05,.5],iron,[0,0,.12]);mortar(k,p,{cal:.0813,L:1.295,paint:khaki,legs:.42})
    for(let i=0;i<4;i++){const c=[-.05+i*.13,.05,.62];k.turned([[-.05,0],[-.05,.03],[.05,.03],[.05,.039],[.24,.039],[.24,.03],[.3,.03],[.3,0]],['#4b4f3d','paint'],{centre:c,turn:up,n:16})};return 2.3
  },
  'ru-120mortar':({k,p})=>{
    k.turned([[0,.5],[.03,.5],[.07,.2],[.1,.12],[.1,0]],iron,{turn:up,n:36});for(let i=0;i<6;i++)k.box([0,.05,0],[.92,.05,.03],iron,[0,i*Math.PI/6,0])
    mortar(k,p,{cal:.12,L:1.86,paint:soviet,legs:.55});for(let i=0;i<3;i++)bomb(k,[.05+i*.26,.85],.12,.62,P('#4d5a3c'));return 1.9
  },
  'de-minenwerfer':({k,p})=>{
    const {at,box,bar,turned,ring}=k,g=P('#6f7a70')
    // A round base, on it a cradle that turns; two wheels were put on to move it
    turned([[0,.55],[.05,.55],[.09,.42],[.09,0]],g,{turn:up,n:40});turned([[.09,.3],[.14,.3],[.14,0]],iron,{turn:up,n:30});for(const s of [-1,1]){p.plate([[.24,.12],[.1,.5],[-.12,.5],[-.3,.12]],s*.13,.03,g);p.wheel([0,.33,s*.62],.33,g,{n:10,s,rim:.045,hub:.07})}bar([0,.33,-.64],[0,.33,.64],.022,iron)
    at([0,.46,0],[0,0,.8],()=>{p.barrel([[-.16,0],[-.16,.062],[-.02,.066],[0,.054],[.24,.05],[.25,.056]],.0758,g,30);box([.02,-.095,0],[.34,.06,.17],g);for(const s of [-1,1])turned([[-.14,0],[-.14,.026],[.2,.026],[.22,0]],steel,{centre:[0,-.075,s*.075],n:16});bar([0,0,-.16],[0,0,.16],.022,iron)})
    ring([-.12,.36,-.22],.08,.01,iron,[],20);bar([-.12,.36,-.22],[-.12,.36,-.1],.012,iron);bar([.02,.5,.18],[.02,.72,.18],.012,iron);box([.02,.74,.18],[.06,.07,.05],iron);for(const s of [-1,1])bar([-.4,.1,s*.2],[-1.05,.05,s*.1],.022,iron);bar([-1.05,.05,-.14],[-1.05,.05,.14],.022,iron)
    for(let i=0;i<4;i++)turned([[0,0],[0,.037],[.17,.037],[.24,.02],[.27,0]],iron,{centre:[-.1+i*.12,0,1.02],turn:up,n:16});return 2.6
  },
  'gb-2pdr':({k,p})=>{
    const {at,box,bar,ball,turned}=k,H=.82
    // Three legs on the ground, the wheels are taken off for firing
    for(const a of [0,2.1,-2.1])at([0,0,0],[0,a,0],()=>{bar([.15,.34,0],[1.5,.07,0],.065,khaki,.05,14);turned([[0,.15],[.04,.15],[.04,0]],iron,{centre:[1.5,0,0],turn:up,n:18})})
    turned([[.26,.3],[.5,.3],[.54,.22],[.6,.22],[.6,0]],khaki,{turn:up,n:36});for(const s of [-1,1])p.plate([[.25,.55],[.12,H+.06],[-.12,H+.06],[-.35,.55]],s*.12,.03,khaki)
    at([0,H,0],[0,0,.02],()=>piece(k,p,khaki,.04,2.08,{thick:1.3,high:false}))
    // A high shield on three sides, a box of rounds behind it
    const plate=a=>k.loft([0,.014].map(d=>a.map(([x,y,z])=>[x-d,y,z])),khaki);for(const s of [-1,1]){plate([[.42,.45,s*.1],[.42,.45,s*.62],[.22,1.45,s*.62],[.22,1.45,s*.1]]);k.loft([0,.014].map(d=>[[.42,.45,s*(.62-d)],[-.25,.5,s*(.78-d)],[-.3,1.25,s*(.78-d)],[.22,1.45,s*(.62-d)]]),khaki)}plate([[.42,.45,-.1],[.42,.45,.1],[.38,.72,.1],[.38,.72,-.1]]);plate([[.33,.95,-.1],[.33,.95,.1],[.22,1.45,.1],[.22,1.45,-.1]])
    box([-.62,.62,.35],[.3,.05,.3],iron);bar([-.62,.6,.35],[-.1,.5,.1],.02,iron);box([-.5,.72,-.52],[.36,.4,.16],khaki);for(let i=0;i<4;i++)round(k,[-1.1,.05,.75+i*.0001+i*.1-.15],.04,.34);for(const s of [-1,1])p.tyre([-1.45,.36,s*.85-.0],.36,.15,khaki);return 1.9
  },
  'de-pak43':({k,p})=>{
    const {at,bar,box,loft}=k,H=1.18,paint=['#b39a66','#6e6a43','#7a4e33'],q=[paint,'paint']
    cross(k,sand,{x:2.35,z:1.75,y:.36,w:.26});cheeks(k,p,sand,H,{from:.45,z:.27,long:.55})
    at([0,H,0],[0,0,.03],()=>piece(k,p,q,.088,6.35,{back:.24,thick:.95,brake:true}))
    // A wide shield, sloped and hardly higher than the gun
    const plate=a=>loft([0,.016].map(d=>a.map(([x,y,z])=>[x-d,y,z])),q);for(const s of [-1,1]){plate([[.95,.62,s*.2],[.72,.62,s*1.15],[.2,1.68,s*.95],[.42,1.68,s*.2]]);bar([.55,1.1,s*.7],[-.1,.9,s*.28],.02,iron)}plate([[.95,.62,-.2],[.95,.62,.2],[.86,.86,.2],[.86,.86,-.2]]);plate([[.62,1.42,-.2],[.62,1.42,.2],[.42,1.68,.2],[.42,1.68,-.2]])
    for(let i=0;i<4;i++)round(k,[-1.6-i*.15,.07,1.2],.088,1.15);return 1
  },
  'de-flakvierling':({k,p})=>{
    const {at,box,bar,turned,ring}=k,H=1.18
    // A triangle of steel as base, with three jacks
    const c=[0,1,2].map(i=>[Math.cos(i*2.094)*1.05,Math.sin(i*2.094)*1.05]);c.forEach(([x,z],i)=>{const [u,v]=c[(i+1)%3];bar([x,.2,z],[u,.2,v],.055,grey,.055,14);bar([x,.2,z],[0,.24,0],.05,grey);bar([x,0,z],[x,.42,z],.025,iron);turned([[0,.16],[.03,.16],[.03,0]],iron,{centre:[x,0,z],turn:up,n:20});ring([x,.43,z],.07,.01,iron,[Math.PI/2,0,0],16)})
    turned([[.2,.5],[.34,.5],[.38,.42],[.46,.42],[.46,0]],grey,{turn:up,n:36});for(const s of [-1,1])p.plate([[.3,.45],[.15,H+.12],[-.15,H+.12],[-.4,.45]],s*.2,.05,grey);box([0,H,0],[.34,.42,.34],grey);box([-.62,.62,0],[.32,.05,.4],iron);box([-.8,.82,0],[.05,.36,.4],iron);bar([-.62,.6,0],[-.2,.42,0],.03,iron)
    for(const s of [-1,1])for(const y of [-.17,.17])at([0,H+y,s*.42],[0,0,.45],()=>{
      k.slides(.08,()=>{p.barrel([[-.4,.0],[-.4,.03],[.45,.028],[.47,.022],[.92,.018]],.02,iron,18,'burst');turned([[.92,.02],[.92,.03],[1.05,.03],[1.06,.02]],iron,{n:16})});box([-.32,0,0],[.95,.085,.075],['#4c5054','iron']);box([.2,-.05,0],[.55,.05,.07],grey)
      // Each gun has its magazine of 20 rounds at the outer side
      k.loft([0,.12,.24,.34].map((z,i)=>[[-.1,-.03-i*.012,s*(z+.04)],[.09,-.03-i*.012,s*(z+.04)],[.09,.03-i*.012,s*(z+.04)],[-.1,.03-i*.012,s*(z+.04)]]),iron)
    })
    for(const s of [-1,1])bar([0,H,s*.17],[0,H,s*.38],.05,grey)
    // Shield in three parts and the sight above
    for(const s of [-1,1])k.loft([0,.012].map(d=>[[.42-d,.62,s*.14],[.36-d,.62,s*.92],[.2-d,1.72,s*.86],[.26-d,1.72,s*.14]]),grey);box([.4,.78,0],[.02,.34,.28],grey);bar([-.1,H+.2,0],[-.1,1.86,0],.02,iron);box([-.1,1.9,0],[.16,.1,.18],iron);ring([.14,1.9,0],.11,.007,iron,[0,Math.PI/2,0],24)
    for(let i=0;i<3;i++)box([-1+i*.16,.07,1.3],[.1,.14,.32],grey);return 1.9
  },
  'de-nebelwerfer':({k,p})=>{
    const {at,box,bar,turned,ring}=k,H=1.05,R=.48,cal=.158,g=grey
    for(const s of [-1,1]){p.tyre([0,R,s*.72],R,.16,g);bar([-.05,R+.05,s*.2],[-2,.12,s*.75],.055,g,.045,16);k.loft([0,.03].map(d=>[[-1.95,.26,s*.6],[-1.95,.26,s*.9],[-2.1+d,-.02,s*.95],[-2.1+d,-.02,s*.55]]),g);p.plate([[.22,R],[.1,H],[-.14,H],[-.35,R]],s*.24,.03,g)}bar([0,R,-.8],[0,R,.8],.045,iron);bar([.2,R,0],[.75,.04,0],.04,g);turned([[0,.14],[.03,.14],[.03,0]],iron,{centre:[.75,0,0],turn:up,n:18})
    at([0,H,0],[0,0,.6],()=>{for(const x of [-.42,.02,.46])ring([x,0,0],.25,.022,g,[0,Math.PI/2,0],36)
      for(let i=0;i<6;i++){const a=i*Math.PI/3,y=Math.cos(a)*.185,z=Math.sin(a)*.185;turned([[-.6,cal/2],[-.6,cal/2+.007],[.68,cal/2+.007],[.68,cal/2],[-.6,cal/2]],g,{centre:[0,y,z],n:26});k.flies(()=>{k.muzzle([.75,y,z],cal,'rocket');if(i%2)turned([[.35,.07],[.62,.055],[.74,.02],[.75,0]],P('#4d5546'),{centre:[0,y,z],n:18})});for(let j=0;j<3;j++)box([.05+j*.1,y*1.46,z*1.46],[.05,.012,.012],iron)}bar([-.55,0,0],[.6,0,0],.03,iron)})
    ring([-.2,.86,-.36],.1,.012,iron,[],20);bar([-.2,.86,-.36],[-.2,.86,-.2],.014,iron);box([-.1,H+.12,-.34],[.08,.16,.06],iron)
    for(let i=0;i<4;i++)turned([[-.48,0],[-.48,.07],[.32,.075],[.36,.055],[.46,.025],[.48,0]],P('#4d5546'),{centre:[-.35-i*.17,.075,1.25],turn:[0,Math.PI/2,0],n:20});return 1.75
  },
  'gb-37aa':({k,p})=>{
    cross(k,khaki,{x:2.3,z:2.1,y:.5,w:.3});cheeks(k,p,khaki,1.65,{from:.6,z:.33,r:.6,long:.6});k.box([-.4,.92,0],[1.6,.05,1.9],khaki)
    k.at([0,1.65,0],[0,0,.75],()=>piece(k,p,khaki,.094,4.956,{back:.3,thick:1.1}))
    // The round went into a tray that swung behind the breech
    k.at([-1.3,1.0,.42],[0,0,.75],()=>k.box([0,0,0],[.9,.04,.24],iron));k.turned([[0,.13],[.03,.13],[.03,0]],['#d8d2bd','paint'],{centre:[.05,1.55,.44],turn:[0,-Math.PI/2,0],n:22});for(let i=0;i<4;i++)round(k,[-1.9-i*.15,.07,1.5],.094,1.1);return 1.05
  },
  'ru-37aa':({k,p})=>{
    const {at,box,bar,turned,ring}=k,H=1.25
    for(const s of [-1,1]){box([s*1.1,.56,0],[1.9,.18,.22],soviet);box([0,.5,s*.8],[.18,.14,1.4],soviet);bar([0,0,s*1.45],[0,.58,s*1.45],.03,iron);turned([[0,.16],[.04,.16],[.04,0]],iron,{centre:[0,0,s*1.45],turn:up,n:18});tyres(p,soviet,[s*1.45],.4,.17,.72);bar([s*1.45,.4,-.7],[s*1.45,.4,.7],.045,iron)}bar([1.95,.55,0],[2.9,.38,0],.04,soviet);ring([2.95,.38,0],.05,.015,iron,[Math.PI/2,0,0])
    cheeks(k,p,soviet,H,{from:.64,z:.22,r:.42,long:.45});box([-.35,.88,0],[1,.04,1.4],soviet)
    at([0,H,0],[0,0,.65],()=>{k.slides(.18,()=>{p.barrel([[-.35,.065],[.25,.07],[.27,.045],[1.6,.032],[2.1,.028]],.037,soviet,26,'burst');turned([[2.1,.02],[2.1,.036],[2.3,.075],[2.31,.066],[2.12,.02]],iron,{n:24});for(let i=0;i<16;i++)ring([.3+i*.03,0,0],.052,.006,iron,[0,Math.PI/2,0],14)});box([-.55,0,0],[.75,.24,.2],soviet);box([-.5,.24,0],[.22,.3,.13],soviet);for(let i=0;i<4;i++)turned([[-.14,0],[-.14,.022],[.05,.022],[.1,.017],[.17,0]],brass,{centre:[-.5,.42+i*.05,0],n:10});turned([[0,.04],[.8,.04],[.82,0]],soviet,{centre:[0,-.1,0]})})
    rings(k,H+.2,.42);return 1.5
  },
  'ru-85aa':({k,p})=>{
    const {box,bar}=k;cross(k,soviet,{x:2.3,z:1.9,y:.58,w:.28});for(const s of [-1,1]){tyres(p,soviet,[s*1.65],.46,.2,.8);bar([s*1.65,.46,-.8],[s*1.65,.46,.8],.05,iron)};cheeks(k,p,soviet,1.55,{from:.68,z:.3,r:.5,long:.55});box([-.35,.95,0],[1.4,.05,1.6],soviet)
    k.at([0,1.55,0],[0,0,.7],()=>piece(k,p,soviet,.085,4.7,{back:.28,brake:true}))
    for(const s of [-1,1])k.loft([0,.014].map(d=>[[.62-d,1.0,s*.2],[.5-d,1.0,s*.95],[.36-d,1.9,s*.9],[.48-d,1.9,s*.2]]),soviet);for(let i=0;i<4;i++)round(k,[-1.4-i*.14,.06,1.45],.085,1);return 1.1
  },
  'jp-88aa':({k,p})=>{
    const {at,bar,box,turned}=k,H=1.5
    // Five legs spread like a star, each with a screw at its end
    for(let i=0;i<5;i++)at([0,0,0],[0,i*Math.PI*.4+.63,0],()=>{bar([.12,.42,0],[1.9,.2,0],.08,ochre,.055,16);bar([1.9,0,0],[1.9,.42,0],.028,iron);turned([[0,.17],[.04,.17],[.04,0]],iron,{centre:[1.9,0,0],turn:up,n:18})})
    turned([[.25,.3],[.5,.3],[.55,.2],[1.05,.17],[1.08,.3],[1.16,.3],[1.16,0]],ochre,{turn:up,n:36});cheeks(k,p,ochre,H,{from:.9,z:.24,r:.3,long:.4})
    at([0,H,0],[0,0,.75],()=>piece(k,p,ochre,.075,3.315,{back:.32}));for(let i=0;i<4;i++)round(k,[-1-i*.12,.055,1.4],.075,.75);return 1.4
  },
  'it-90':({k,p})=>{
    const g=P('#8a8456');cross(k,g,{x:2.4,z:2.2,y:.42,w:.32});cheeks(k,p,g,1.5,{from:.55,z:.32,r:.55,long:.55});k.at([0,1.5,0],[0,0,.6],()=>piece(k,p,g,.09,4.736,{back:.26}));k.turned([[0,.13],[.03,.13],[.03,0]],['#d8d2bd','paint'],{centre:[.05,1.4,.42],turn:[0,-Math.PI/2,0],n:22});for(let i=0;i<4;i++)round(k,[-1.5-i*.14,.065,1.5],.09,1.1);return 1.05
  },
  'ru-b4':({k,p})=>{
    const {at,box,bar,turned,loft}=k,H=2.05
    // Tracks like those of a tractor carry it
    for(const s of [-1,1]){const z=s*1.05,rows=[];for(let i=0;i<=40;i++){const f=i/40*Math.PI*2,x=Math.cos(f)*1.75,y=.55+Math.sin(f)*.5;rows.push([Math.sign(x)*Math.min(1.75,Math.abs(x)*1.12),y])}
      for(let i=0;i<40;i++){const [x,y]=rows[i],[u,v]=rows[i+1];at([(x+u)/2,(y+v)/2,z],[0,0,Math.atan2(v-y,u-x)],()=>box([0,0,0],[Math.hypot(u-x,v-y)*.92,.06,.5],iron))}
      for(const x of [-1.35,1.35])bar([x,.55,z-.2],[x,.55,z+.2],.42,soviet,.42,26);for(let i=0;i<5;i++)bar([-.9+i*.45,.28,z-.2],[-.9+i*.45,.28,z+.2],.2,soviet,.2,18);box([0,.6,z],[2.3,.3,.3],soviet)}
    bar([0,.75,-1],[0,.75,1],.14,iron);for(const s of [-1,1]){p.plate([[.9,.7],[.35,H+.1],[-.35,H+.1],[-1.6,1.2],[-4.6,.45],[-4.7,.1],[-4.2,.1],[-1.4,.72]],s*.5,.08,soviet);p.rivets([.6,.9,s*.55],[-1.4,1.0,s*.55],12)}for(const x of [.5,-1.4,-2.8,-4.2])box([x,x>-2?.95:.55-(x+2.8)*-.12,0],[.16,.26,1],soviet);loft([0,.05].map(d=>[[-4.4,.55,-.7],[-4.4,.55,.7],[-4.9+d,-.02,.75],[-4.9+d,-.02,-.75]]),soviet);for(const s of [-1,1])box([-.9,1.05,s*.95],[1.2,.04,.7],soviet)
    at([0,H,0],[0,0,.7],()=>piece(k,p,soviet,.203,4.89,{back:.32,thick:.95}));for(let i=0;i<3;i++)turned([[0,0],[0,.1],[.55,.1],[.8,.06],[.92,0]],iron,{centre:[-1.6-i*.3,0,1.75],turn:up,n:20});bar([-3.2,.9,.25],[-3.2,2.1,.25],.03,iron);bar([-3.2,2.1,.25],[-2.5,2.25,.25],.03,iron);return .8
  },
  'ru-d30':({k,p})=>{
    const {at,box,bar,turned,loft}=k,H=1.05,g=P('#59663f')
    // Three trails spread evenly, the wheels are lifted, so that it turns all round
    for(const a of [0,2.094,-2.094])at([0,0,0],[0,a+Math.PI,0],()=>{bar([.2,.42,0],[2.9,.16,0],.085,g,.065,16);loft([0,.03].map(d=>[[2.8,.24,-.16],[2.8,.24,.16],[2.98-d,-.04,.2],[2.98-d,-.04,-.2]]),g)})
    turned([[.02,.45],[.08,.45],[.12,.3],[.62,.3],[.62,0]],g,{turn:up,n:36});for(const s of [-1,1]){p.plate([[.3,.55],[.18,H+.12],[-.18,H+.12],[-.4,.55]],s*.23,.04,g);p.tyre([.1,.72,s*.98],.44,.24,g);bar([.1,.72,s*.9],[-.05,.6,s*.25],.045,g);loft([0,.014].map(d=>[[.4-d,.62,s*.2],[.34-d,.7,s*.78],[.2-d,1.62,s*.72],[.26-d,1.62,s*.2]]),g)}
    at([0,H,0],[0,0,.35],()=>piece(k,p,g,.122,4.875,{back:.25,low:false,brake:true}));for(let i=0;i<4;i++)turned([[0,0],[0,.06],[.36,.06],[.5,.03],[.56,0]],iron,{centre:[-.5-i*.2,0,1.6],turn:up,n:18});return 1.15
  },
  'ru-zu23':({k,p})=>{
    const {at,box,bar,turned,ring}=k,H=.95,g=P('#59663f')
    // The wheels lie flat at the sides when it fires
    for(const a of [0,2.094,-2.094])at([0,0,0],[0,a,0],()=>{bar([.1,.22,0],[1.05,.1,0],.05,g);turned([[0,.15],[.04,.15],[.04,0]],iron,{centre:[1.05,0,0],turn:up,n:18})});for(const s of [-1,1]){at([-.05,.2,s*1.0],[Math.PI/2*.92,0,0],()=>p.tyre([0,0,0],.33,.16,g));bar([0,.25,s*.3],[-.05,.22,s*.95],.035,g)}
    turned([[.12,.32],[.3,.32],[.34,.26],[.44,.26],[.44,0]],g,{turn:up,n:32});for(const s of [-1,1])p.plate([[.22,.42],[.12,H+.08],[-.12,H+.08],[-.3,.42]],s*.13,.03,g);bar([0,H,-.34],[0,H,.34],.04,iron)
    for(const s of [-1,1])at([0,H,s*.2],[0,0,.5],()=>{k.slides(.1,()=>{p.barrel([[-.35,.0],[-.35,.045],[.5,.045],[.52,.03],[1.7,.024]],.023,iron,20,'burst');turned([[1.7,.016],[1.7,.034],[1.9,.055],[1.91,.046],[1.72,.014]],iron,{n:20})});box([-.4,0,0],[.75,.14,.12],['#4c5054','iron']);bar([.62,.04,0],[.95,.04,0],.012,iron)})
    for(const s of [-1,1]){box([-.1,.86,s*.55],[.46,.34,.22],g);for(let i=0;i<7;i++)turned([[-.1,0],[-.1,.016],[.06,.016],[.12,0]],brass,{centre:[-.05,1.05+Math.sin(i/6*Math.PI)*.04,s*(.28+i*.03)],n:9})}box([-.75,.52,.18],[.3,.05,.3],iron);box([-.9,.7,.18],[.04,.32,.3],iron);bar([-.75,.5,.18],[-.15,.34,.05],.025,iron);bar([-.2,H,.02],[-.35,1.32,.02],.016,iron);box([-.35,1.35,.02],[.14,.1,.12],iron);return 1.8
  },
  'ru-s60':({k,p})=>{
    const {at,box,bar,turned,loft}=k,H=1.4,g=P('#59663f');cross(k,g,{x:2.1,z:1.9,y:.55,w:.26});for(const s of [-1,1]){tyres(p,g,[s*1.5],.45,.2,.85);bar([s*1.5,.45,-.85],[s*1.5,.45,.85],.05,iron)};cheeks(k,p,g,H,{from:.64,z:.28,r:.5,long:.5});box([-.35,.9,0],[1.2,.05,1.6],g)
    at([0,H,0],[0,0,.65],()=>{piece(k,p,g,.057,4.39,{back:.26,thick:1.1,high:false,kind:'burst'});for(let i=0;i<14;i++)k.ring([.35+i*.045,0,0],.075,.008,iron,[0,Math.PI/2,0],16);turned([[3.24,.03],[3.24,.075],[3.36,.075],[3.37,.045],[3.44,.045],[3.45,.075],[3.56,.07],[3.56,.03]],iron,{n:22});for(let i=0;i<4;i++)turned([[-.17,0],[-.17,.036],[.05,.036],[.12,.027],[.24,0]],brass,{centre:[-.75,.05,.2+i*.078],n:12});box([-.75,-.02,.32],[.34,.04,.4],g)})
    for(const s of [-1,1])loft([0,.014].map(d=>[[.62-d,.95,s*.18],[.45-d,.95,s*1.0],[.3-d,1.85,s*.95],[.47-d,1.85,s*.18]]),g);rings(k,H+.35,.55);return 1.15
  },
  'ru-grad':({k,p})=>{
    const {at,box,bar,turned,loft}=k,g=P('#59663f'),front=3.55
    for(const s of [-1,1]){box([-.1,.98,s*.45],[7.2,.2,.09],iron);for(const x of [2.55,-1.25,-2.65])p.tyre([x,.6,s*1.02],.6,.36,g);loft([[3.6,1.0],[3.5,1.35],[2.95,1.45],[2.2,1.42],[1.85,1.0]].map(([x,y])=>[[x,y,s*.7],[x,y,s*1.3],[x,y+.04,s*1.3],[x,y+.04,s*.7]]),g);turned([[0,0],[0,.11],[.06,.11],[.08,0]],['#d5d6cc','metal'],{centre:[front,1.22,s*.98],n:18});box([.95,.95,s*1.08],[.9,.5,.34],g)}for(const x of [2.55,-1.25,-2.65])bar([x,.6,-.95],[x,.6,.95],.09,iron);box([front+.12,.92,0],[.1,.24,2.5],g)
    // Bonnet and cab of the Ural-375D
    loft([[2,1.95,.72],[3.45,1.82,.62]].map(([x,y,w])=>[[x,1.1,-w],[x,y-.1,-w],[x,y,-w*.75],[x,y,w*.75],[x,y-.1,w],[x,1.1,w]]),g);for(let i=0;i<8;i++)box([3.48,1.45,-.42+i*.12],[.04,.5,.05],iron)
    loft([[1.1,0],[1.95,0],[2.6,.22]].map(([y,d])=>[[.55,y,-1.12],[2.05-d,y,-1.12],[2.05-d,y,1.12],[.55,y,1.12]]),g);loft([[2.6,1.1],[2.68,1]].map(([y,z])=>[[.55,y,-z],[1.83,y,-z],[1.83,y,z],[.55,y,z]]),g);for(const s of [-1,1]){box([1.96,2.24,s*.52],[.03,.46,.92],glass,[0,0,.32]);box([1.2,2.25,s*1.125],[.72,.44,.02],glass);bar([1.5,1.55,s*1.14],[1.3,1.55,s*1.14],.015,steel)}
    // Four rows of ten tubes, turned a little and raised
    box([-1.9,1.2,0],[3.3,.16,2.2],g);turned([[1.25,.75],[1.5,.75],[1.5,0]],g,{centre:[-2.3,0,0],turn:up,n:32})
    at([-2.3,1.5,0],[0,.0,0],()=>{for(const s of [-1,1]){p.plate([[.4,0],[.2,.62],[-.6,.62],[-.8,0]],s*.78,.06,g);bar([.6,.1,s*.5],[1.2,.95,s*.5],.05,steel)}at([-.35,.62,0],[0,0,.38],()=>{for(let r=0;r<4;r++)for(let c=0;c<10;c++){const y=.12+r*.155,z=-.72+c*.16;turned([[-.75,.061],[-.75,.071],[2.25,.071],[2.25,.061],[-.75,.061]],g,{centre:[0,y,z],n:12});if((r+c)%3)k.flies(()=>{k.muzzle([2.24,y,z],.122,'rocket');turned([[2.0,.058],[2.16,.05],[2.24,0]],P('#74785c'),{centre:[0,y,z],n:10})})}for(const x of [-.5,.7,1.9])for(const s of [-1,1])box([x,.35,s*.83],[.07,.68,.03],g);for(const x of [-.5,.7,1.9])for(const y of [.02,.68])box([x,y,0],[.07,.03,1.68],g)})})
    return .75
  },
  'de-k5':({k,p})=>{
    const {at,box,bar,turned}=k,g=['#6b7075','paint'],H=4.05;track(k,-13.6,13.6,.72)
    bogie(k,g,-12.2,6,1.35,.72,.47);bogie(k,g,5.4,6,1.35,.72,.47)
    // A long box girder between two bogies carries the gun
    for(const s of [-1,1]){p.plate([[13,1.6],[13,2.1],[9.2,2.4],[4,3.1],[1,H+.25],[-1,H+.25],[-3.4,3.1],[-9,2.7],[-13,2.4],[-13,1.6],[-6,1.35],[4.5,1.35]],s*1,.12,g);for(let i=0;i<15;i++)box([-11+i*1.55,2.0,s*1.07],[.07,.8,.05],g);bar([0,H,s*.8],[0,H,s*1.2],.3,iron,.3,24);box([-8.6,2.55,s*1.42],[7,.06,.75],iron);for(let i=0;i<6;i++)bar([-11.8+i*1.3,2.55,s*1.76],[-11.8+i*1.3,3.5,s*1.76],.025,iron);bar([-11.8,3.5,s*1.76],[-5.3,3.5,s*1.76],.025,iron)}for(const x of [12.4,9,5,-4,-8,-12.4])box([x,1.95,0],[.4,.7,2],g)
    at([0,H,0],[0,0,.55],()=>{const b=-4.2;k.slides(1,()=>{p.barrel([[b,.52],[b+4.5,.52],[b+4.55,.44],[b+9,.38],[b+15,.29],[b+21.2,.23],[b+21.54,.24]],.283,g,40);box([b-.3,0,0],[1.1,1.15,1.1],g);box([b-.4,.05,.6],[.5,.5,.3],steel)});box([-.4,-.72,0],[4.6,.4,1],g);for(const s of [-1,1])turned([[-3,0],[-3,.17],[2.6,.17],[2.75,0]],g,{centre:[0,.72,s*.3],n:22})})
    bar([-11.8,2.7,.0],[-11.8,4.5,0],.06,iron);bar([-11.8,4.5,0],[-10,4.8,0],.05,iron);for(let i=0;i<2;i++)turned([[-.6,0],[-.6,.14],[.2,.14],[.55,.05],[.62,0]],iron,{centre:[-9.8+i*.0,2.8,.5-i*.35],n:18});return .2
  },
  'de-dora':({k,p})=>{
    const {at,box,bar,turned}=k,g=['#6b7075','paint'],H=7.9;for(const s of [-1,1])track(k,-21,21,.72,s*2.4,1.2)
    // Two double tracks carry it: ten axles in each of the four trucks
    for(const s of [-1,1])for(const x of [-18.9,3.6])bogie(k,g,x,10,1.7,.72,.47,s*2.4,16)
    for(const s of [-1,1]){p.plate([[20.5,1.5],[20.5,2.5],[15,3.4],[8,3.4],[3,5.6],[1.8,H+.8],[-1.8,H+.8],[-4,5.6],[-8,4.4],[-20.5,4.4],[-20.5,1.5]],s*2.35,.5,g);for(let i=0;i<20;i++)box([-19+i*2,2.45,s*2.65],[.12,1.7,.1],g);bar([0,H,s*1.6],[0,H,s*2.75],.7,iron,.7,28)
      box([-13,4.45,s*3.1],[14.5,.1,1.4],iron);for(let i=0;i<9;i++)bar([-20+i*1.8,4.45,s*3.75],[-20+i*1.8,5.5,s*3.75],.04,iron);for(const y of [5,5.5])bar([-20,y,s*3.75],[-5.6,y,s*3.75],.035,iron);for(let i=0;i<10;i++)box([4.5+i*.55,3.6+(i>4?0:(4-i)*.42),s*2.95],[.5,.06,.7],iron)
      // Cranes at the back lift shell and charge to the breech
      bar([-19,4.4,s*2],[-19,8.6,s*2],.16,g);bar([-15.5,4.4,s*2],[-15.5,8.6,s*2],.16,g);box([-17.2,8.7,s*2],[4.4,.3,.3],g)}
    box([-17.2,8.75,0],[.6,.35,4.6],g);bar([-17.2,8.6,1.1],[-17.2,6.4,1.1],.03,iron);for(const x of [19.5,13,-6,-12,-19.5])box([x,3,0],[.8,1.2,4.6],g);box([-13,4.4,0],[14,.14,4.4],iron)
    at([0,H,0],[0,0,.62],()=>{const b=-7.6,L=32.48;k.slides(2.4,()=>{p.barrel([[b,1.45],[b+8,1.45],[b+8.1,1.2],[b+16,1.08],[b+16.1,.95],[b+26,.75],[b+L-.4,.66],[b+L,.68]],.8,g,48);box([b-.6,0,0],[2.6,3,3],g);box([b-.8,.1,1.6],[1.4,1.3,.6],steel)});box([-1,-1.85,0],[8,.8,2.6],g);for(const s of [-1,1])for(const y of [-1.75,1.75])turned([[-5,0],[-5,.36],[4.5,.36],[4.8,0]],g,{centre:[0,y,s*.8],n:22})})
    for(let i=0;i<2;i++)turned([[-1.7,0],[-1.7,.4],[.7,.4],[1.6,.14],[1.75,0]],iron,{centre:[-13,4.95,-1+i*1.4],n:24});return .11
  }
}
