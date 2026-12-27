import {coach} from '../shell.js'
import {landKit} from '../../land/kit.js'
import {rolling,steel,can} from '../parts.js'

// Benz Patent-Motorwagen of 1886, the first of its kind. Measured on photographs of two replicas from the side and one from behind.
const green=['#1f4534','lacquer'],copper=['#b5653a','metal'],brass=['#c49a40','metal'],red=['#8a1a1c','lacquer'],oak=['#b98236','wood'],hide=['#1b1a1a','leather'],iron=['#3c3e40','iron'],solid=['#1c1d1d','rubber'],oiled=['#54351f','leather']
/** A wire wheel with a solid tyre. n spokes run from both ends of the hub. */
function wire(r,n,hub){
  const kit=landKit(),{ring,bar,turned}=kit,inner=r-.03,axle=[0,-Math.PI/2,0]
  ring([0,0,0],r-.012,.0125,solid,[],72);ring([0,0,0],r-.03,.011,green,[],72)
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=a+(i%4<2?.55:-.55),z=i%2?hub:-hub;bar([Math.cos(b)*.035,Math.sin(b)*.035,z],[Math.cos(a)*inner,Math.sin(a)*inner,0],.0026,green,.0026,6)}
  turned([[-hub-.03,.018],[-hub-.012,.018],[-hub-.01,.045],[-hub+.004,.045],[-hub+.008,.024],[hub-.008,.024],[hub-.004,.05],[hub+.01,.05],[hub+.014,.03],[hub+.035,.028],[hub+.045,.016],[hub+.05,.001]],brass,{turn:axle,n:32})
  return kit.made()
}
export function build(){
  const kit=landKit(),draw=coach(kit),{at,bar,ball,box,pad,tube,turned,ring}=kit,both=f=>{for(const z of [1,-1])f(z)},R=-.725,F=.725
  // Fork of the front wheel, its head, and the curved tube of the frame
  both(z=>{bar([F,.365,.05*z],[F,.79,.05*z],.011,green,.013);ball([F,.365,.062*z],.018,brass)});pad([F,.795,0],[.05,.03,.14],green,[],.01);bar([F,.8,0],[F,.96,0],.017,green);ball([F,.97,0],[.016,.022,.016],brass)
  both(z=>tube([[F-.01,.86,0],[.62,.86,.03*z],[.5,.78,.12*z],[.4,.63,.28*z],[.3,.575,.36*z],[0,.565,.37*z],[-.3,.57,.37*z],[-.72,.6,.37*z],[-1.02,.62,.36*z]],.0155,green,{n:12,steps:6}))
  for(const [x,y] of [[.33,.58],[0,.565],[-.3,.57],[-1.02,.62]])bar([x,y,-.37],[x,y,.37],.0125,green)
  // Slatted foot board that curves up to the seat
  const floor=k=>{const x=.4-k*.5;return k<1?[x,.605]:[-.1-.1*Math.sin((k-1)*1.5),.605+.36*(k-1)]}
  for(let i=0;i<19;i++){const k=i/18*1.95,[x,y]=floor(k),[u,v]=floor(k+.02);pad([x,y,0],[.05,.014,.74],oak,[0,0,Math.atan2(v-y,u-x)],.005)}
  both(z=>tube([[.42,.59,.36*z],[.2,.585,.37*z],[-.05,.59,.37*z],[-.17,.7,.37*z],[-.2,.94,.36*z]],.012,green,{n:10,steps:5}))
  // Steering column with its crank, rod to the fork
  bar([.29,.56,0],[.29,1.3,0],.013,green);turned([[0,.028],[.03,.026],[.05,.016]],green,{centre:[.29,.61,0],turn:[0,0,Math.PI/2]});tube([[.29,1.3,0],[.24,1.31,0],[.17,1.29,0]],[[.012,.007],[.01,.006],[.01,.007]],steel,{n:8});bar([.17,1.29,0],[.17,1.33,0],.006,steel);turned([[0,.012],[.03,.018],[.07,.014],[.085,.001]],oak,{centre:[.17,1.325,0],turn:[0,0,Math.PI/2],n:18});ring([.29,1.265,0],.036,.004,steel,[Math.PI/2,0,0],28)
  bar([.29,.67,.02],[F,.83,.05],.007,steel);bar([.29,.67,0],[.29,.67,.03],.012,steel)
  // Seat for two on its springs, with arms and a back of leather
  pad([-.2,.985,0],[.4,.075,1.02],oak,[],.025);pad([-.19,1.045,0],[.42,.06,1.04],hide,[],.028);for(let i=0;i<4;i++)for(let j=0;j<9;j++)ball([-.32+i*.09,1.076,(j-4)*.11],[.008,.004,.008],hide,{n:6})
  pad([-.44,1.32,0],[.05,.12,1],hide,[0,0,.18],.024);for(const q of [-.3,0,.3])tube([[-.38,.97,q],[-.41,1.15,q],[-.43,1.29,q]],.009,green,{n:8})
  both(z=>{tube([[-.02,1.02,.5*z],[-.02,1.12,.52*z],[-.1,1.19,.52*z],[-.38,1.2,.52*z],[-.43,1.3,.5*z]],.0085,green,{n:8,steps:5});pad([-.2,1.205,.52*z],[.22,.022,.05],hide,[],.01);tube([[-.37,.97,.45*z],[-.4,1.2,.47*z],[-.42,1.3,.47*z]],.009,green,{n:8})
    for(const [x,s] of [[-.06,1],[-.34,-1]])tube([[x,.94,.38*z],[x+.05*s,.88,.38*z],[x-.02*s,.8,.38*z],[x,.7,.38*z],[x,.58,.37*z]],[[.02,.004],[.02,.004],[.02,.004],[.02,.004],[.02,.004]],green,{n:8,steps:5})
    // Elliptic springs above the axle
    for(let i=0;i<3;i++){const l=.3-i*.055;for(const s of [1,-1])tube([[R-l,.6,.41*z],[R,.6+s*(.045+i*.007),.41*z],[R+l,.6,.41*z]],[[.018,.003],[.018,.003],[.018,.003]],green,{n:6,steps:6})}
    bar([R,.5625,.41*z],[R,.56,.41*z+.001],.03,green)
    // Chain from the cross shaft to the wheel, with its sprockets
    ring([-.17,.5,.47*z],.045,.009,steel,[],28);can(kit,[-.17,.5,.47*z],.045,.012,steel,'z');ring([R,.5625,.5*z],.15,.008,steel,[],56);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;bar([R,.5625,.5*z],[R+Math.cos(a)*.15,.5625+Math.sin(a)*.15,.5*z],.006,steel)}
    const chain=[...Array(9)].map((_,i)=>{const a=-Math.PI/2+i/8*Math.PI;return [-.17+Math.cos(a)*.052,.5+Math.sin(a)*.052]}).concat([...Array(17)].map((_,i)=>{const a=Math.PI/2+.1+i/16*(Math.PI*1-.2);return [R+Math.cos(a)*.158,.5625+Math.sin(a)*.158]}));chain.push(chain[0])
    for(let i=0;i<chain.length-1;i++){const [a,b]=[chain[i],chain[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/.028));for(let k=0;k<n;k++){const f=(k+.5)/n;pad([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,.49*z],[.021,.012,.013],iron,[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])],.003)}}
  })
  bar([R,.5625,-.56],[R,.5625,.56],.016,steel);bar([-.17,.5,-.47],[-.17,.5,.47],.014,steel);ball([-.17,.5,.1],[.06,.075,.09],iron)
  // Brake lever
  tube([[-.16,.55,.43],[-.17,.8,.45],[-.14,1.15,.47],[-.1,1.42,.48]],[[.007,.016],[.007,.015],[.007,.013],[.008,.01]],green,{n:8});turned([[0,.011],[.03,.015],[.09,.013],[.1,.001]],green,{centre:[-.103,1.4,.48],turn:[0,0,Math.PI/2-.1],n:16})
  // The engine: one lying cylinder in a red frame, crank with its rod, a big flywheel that lies flat below
  both(z=>tube([[-.36,.74,.1*z],[-.7,.74,.12*z],[-1.02,.72,.13*z]],[[.03,.012],[.026,.012],[.03,.012]],red,{n:8}));box([-1.03,.72,0],[.03,.06,.28],red)
  turned([[-.3,.001],[-.3,.075],[-.27,.08],[-.265,.062],[-.02,.062],[-.015,.085],[.02,.085],[.02,.001]],iron,{centre:[-.42,.76,0],n:36});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ball([-.395,.76+Math.sin(a)*.074,Math.cos(a)*.074],.008,brass,{n:8})}
  bar([-.72,.76,0],[-.95,.75,.045],.011,steel);can(kit,[-.97,.72,.045],.024,.05,brass);bar([-.97,.92,0],[-.97,.6,0],.017,steel);pad([-.97,.76,.025],[.05,.022,.11],steel,[],.008);pad([-.97,.68,.025],[.05,.022,.11],steel,[],.008)
  const fly=[-.97,.6];ring([fly[0],fly[1],0],.34,.022,['#6b5140','iron'],[Math.PI/2,0,0],80);ring([fly[0],fly[1]+.004,0],.318,.012,red,[Math.PI/2,0,0],80);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,p=(r,b)=>[fly[0]+Math.cos(a+b)*r,fly[1],Math.sin(a+b)*r];tube([p(.03,0),p(.13,.35),p(.23,.42),p(.32,.15)],[[.02,.014],[.017,.012],[.015,.011],[.02,.013]],red,{n:8,steps:5})}can(kit,[fly[0],fly[1],0],.045,.07,red)
  // Bevel wheels to the cross shaft with the belt pulley and its leather belt
  turned([[-.012,.02],[-.012,.055],[.016,.085],[.022,.08],[.012,.02]],steel,{centre:[-.97,.94,0],turn:[0,0,Math.PI/2],n:32});at([-.97,.96,.075],[0,Math.PI/2,0],()=>turned([[-.012,.02],[-.012,.055],[.016,.085],[.022,.08],[.012,.02]],steel,{n:32}))
  bar([-.97,.965,-.05],[-.97,.965,.42],.013,steel);at([-.97,.965,.27],[0,Math.PI/2,0],()=>turned([[-.09,.02],[-.09,.12],[-.082,.125],[.082,.125],[.09,.12],[.09,.02]],steel,{n:40}));both(z=>pad([-.97,.84,.38*z],[.05,.25,.012],red,[],.004))
  const belt=[[-.97,.965,.129],[-.17,.5,.075]],[A,B]=belt,slope=Math.atan2(A[1]-B[1],A[0]-B[0]);for(const q of [1,-1]){const n=[-Math.sin(slope)*q,Math.cos(slope)*q];tube([[A[0]+n[0]*A[2],A[1]+n[1]*A[2],.27],[B[0]+n[0]*.078,B[1]+n[1]*.078,.27]],[[.03,.003],[.03,.003]],oiled,{n:6})}can(kit,[-.17,.5,.27],.075,.09,steel,'z')
  // Copper water tank with its pipes, brass vessel for the fuel vapour, wooden box of the ignition
  turned([[0,.001],[0,.098],[.19,.098],[.198,.09],[.205,.04],[.225,.036],[.23,.02],[.25,.012],[.255,.001]],copper,{centre:[-.62,.93,0],turn:[0,0,Math.PI/2],n:44});for(const y of [.94,1.115])ring([-.62,y,0],.099,.004,brass,[Math.PI/2,0,0],48);tube([[-.53,1.08,0],[-.47,1.09,0],[-.45,1,0],[-.46,.83,0]],.012,copper,{n:10,steps:5});tube([[-.68,.94,.04],[-.72,.88,.05],[-.66,.82,.04]],.012,copper,{n:10})
  at([-.72,.9,-.25],[0,Math.PI/2,0],()=>turned([[-.11,.001],[-.11,.05],[-.105,.082],[.105,.082],[.11,.05],[.11,.001]],brass,{n:40}));for(const z of [-.32,-.18])ring([-.72,.9,z],.083,.005,brass,[],44);can(kit,[-.72,.99,-.25],.016,.03,brass);tube([[-.66,.9,-.16],[-.58,.86,-.1],[-.5,.84,-.05]],.01,brass,{n:8})
  pad([-.62,.72,.25],[.26,.16,.12],oak,[],.008);can(kit,[-.42,.56,-.18],.06,.2,copper);ring([-.42,.65,-.18],.061,.004,brass,[Math.PI/2,0,0],36);tube([[-.42,.46,-.18],[-.42,.4,-.18],[-.6,.38,-.15]],.012,copper,{n:10})
  turned([[0,.02],[.03,.02],[.034,.026],[.09,.026],[.095,.012]],brass,{centre:[-.5,.82,.03],turn:[0,0,Math.PI/2],n:20});tube([[-.36,.7,.05],[-.36,.48,.08],[-.5,.42,.1],[-.95,.42,.12]],.016,iron,{n:10})
  const rear=wire(.5625,72,.05),front=wire(.365,48,.04)
  return rolling(kit.made(),[[R,.5625,.6,rear],[R,.5625,-.6,rear],[F,.365,0,front]])
}
