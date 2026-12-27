import * as T from 'three'
import {buildModel} from '../inventions/index.js'
import {across,black,brass,dark,drum,iron,letter,oak,place,steel,upright} from '../inventions/tools.js'
import {angles,signs} from './telegraph.js'

// The objects of the Napoleon museum (objects.js), drawn about two metres large like those of src/inventions.
const gold=['#d2a63c','bright'],enamel=['#f3f1ea','enamel'],felt=['#2b2826','cloth'],stone=['#cdc5b4','enamel'],bronze=['#5f7768','metal'],green=['#2f6a45','cloth'],linen=['#e9e2d0','cloth'],leather=['#7c1f22','leather']
const {PI,cos,sin,abs,sqrt,hypot}=Math

/** The hat, corners to the sides, seen from the front (+x). */
function hat(k){
  upright(k,[[0,0],[0,.34],[.03,.35],[.06,.3],[.1,.07],[.36,.05],[.42,.09],[.46,.07],[.62,.06],[.66,.2],[.66,0]],oak)
  k.at([0,.56,0],[],()=>{
    k.ball([0,.12,0],[.3,.26,.34],felt,{n:30})
    // Two brims turned up against the crown, the one behind is higher.
    for(const [s,high] of [[1,.45],[-1,.6]]){
      const rings=[],edge=[],n=30,thick=.022
      for(let i=0;i<=n;i++){
        const u=-1+2*i/n,a=1-u*u,z=u*.9,low=-.07+.13*a-.1*(1-a)**3,top=low+.09+high*(.96*a**.62),out=s*(.05+.33*a**.6),bend=j=>s*(.02+.1*a)*sin(j*PI),row=[]
        for(let j=0;j<=8;j++){const f=j/8;row.push([out*(1-.62*f)+bend(f)*.9,low+(top-low)*f,z])}
        rings.push([...row.map(([x,y,z])=>[x+s*thick,y,z]),...row.toReversed().map(([x,y,z])=>[x-s*thick,y,z])])
        edge.push(row.at(-1))
      }
      k.loft(rings,felt,{smooth:true});k.tube(edge,.026,['#1a1817','cloth'],{n:8,steps:2})
    }
    // Cockade, loop and button on the left of the wearer
    k.at([.372,.27,-.34],[0,.32,.14],()=>{
      for(const [r,c,x] of [[.105,'#b3262b',0],[.078,'#f1ede2',.012],[.048,'#27407f',.024]])k.turned(drum(0,.016,r),[c,'cloth'],{centre:[x,0,0],n:32})
      k.bar([.034,.03,0],[.02,-.26,.03],.014,black,.014,8);k.turned(drum(0,.02,.026),black,{centre:[.02,-.27,.03],n:16})
    })
  })
}
/** The eagle of 1804 on its plinth with the number of the regiment. */
function eagle(k){
  upright(k,[[0,0],[0,.13],[.05,.13],[.09,.075],[.2,.075],[.24,.11],[.28,.11],[.3,0]],gold)
  k.box([0,.42,0],[.3,.24,.62],gold);k.box([0,.31,0],[.35,.035,.67],gold);k.box([0,.535,0],[.35,.035,.67],gold)
  k.box([.156,.42,0],[.012,.15,.026],gold);k.box([.156,.475,.022],[.012,.024,.03],gold,[.7,0,0]);k.box([.156,.35,0],[.012,.02,.075],gold)
  // The thunderbolt of Jupiter under the right claw
  k.at([0,.6,0],[],()=>{across(k,[[-.3,0],[-.27,.035],[-.05,.05],[0,.03],[.05,.05],[.27,.035],[.3,0]],gold);for(const e of [-1,1])for(const a of [-.35,0,.35])k.bar([0,0,e*.24],[a*.3,abs(a)*.2,e*.42],.016,gold,.004,8)})
  const body=[[-.3,.72,0],[-.18,.86,0],[-.03,1.08,0],[.05,1.32,0],[.05,1.5,0],[.04,1.66,.02],[.06,1.76,.03]]
  k.tube(body,[[.1,.03],[.13,.08],[.19,.15],[.2,.17],[.13,.12],[.085,.085],[.08,.08]],gold,{n:20,steps:8,relief:(u,w)=>.007*sin(u*95+(Math.round(w*4)%2)*PI)})
  // The head looks to its right.
  k.ball([.08,1.8,.06],[.09,.088,.11],gold,{n:20});k.tube([[.09,1.815,.13],[.1,1.81,.2],[.1,1.765,.245],[.1,1.735,.24]],[.05,.042,.022,.006],gold,{n:12});for(const e of [-1,1])k.ball([.08+e*.062,1.83,.11],.016,black,{n:10})
  for(const e of [-1,1]){
    k.tube([[-.02,1.05,e*.12],[.02,.86,e*.15],[.04,.7,e*.15]],[.085,.062,.035],gold,{n:14})
    const y=e>0?.66:.57
    for(const a of [-.45,0,.45])k.tube([[.04,.7,e*.15],[.13,y+.03,e*.15+a*.12],[.18,y-.02,e*.15+a*.17]],[.022,.02,.006],gold,{n:8,steps:3})
    // Half open wings: the arm, then three rows of feathers.
    k.tube([[-.02,1.42,e*.13],[-.05,1.6,e*.27],[-.06,1.66,e*.42],[-.05,1.56,e*.55]],[[.06,.07],[.06,.065],[.05,.05],[.02,.03]],gold,{n:12,steps:6})
    const feather=(from,to,wide,x)=>{const d=[to[0]-from[0],to[1]-from[1]],l=hypot(...d),n=[-d[1]/l,d[0]/l],row=(f,w)=>{const p=[from[0]+d[0]*f,from[1]+d[1]*f];return [[x+.018,p[1],p[0]],[x+.002,p[1]+n[1]*w,p[0]+n[0]*w],[x-.014,p[1],p[0]],[x+.002,p[1]-n[1]*w,p[0]-n[0]*w]]};k.loft([row(0,wide*.6),row(.3,wide),row(.8,wide*.95),row(.95,wide*.6),row(1,wide*.08)],gold)}
    for(let i=0;i<9;i++){const f=i/8;feather([e*(.2+.36*f),1.42+.2*sin(f*2.2)],[e*(.24+.5*f),.72+.42*f*f],.048,-.08-.004*i)}
    for(let i=0;i<8;i++){const f=i/7;feather([e*(.18+.36*f),1.46+.17*sin(f*2.2)],[e*(.22+.42*f),1.06+.3*f*f],.045,-.05-.003*i)}
    for(let i=0;i<7;i++){const f=i/6;feather([e*(.16+.36*f),1.5+.14*sin(f*2.3)],[e*(.19+.39*f),1.28+.2*f*f],.042,-.018-.003*i)}
  }
  for(let i=-2;i<=2;i++)k.tube([[-.16,.94,i*.03],[-.28,.74,i*.06],[-.33,.6,i*.085]],[[.04,.016],[.05,.016],[.03,.01]],gold,{n:10,steps:4})
}
/** The star of the Legion of Honour in its first form, without a crown. */
function star(k){
  const flat=(points,z0,z1,look)=>k.loft([points.map(([x,y])=>[x,y,z0]),points.map(([x,y])=>[x,y,z1])],look),at=(a,r)=>[sin(a)*r,1+cos(a)*r]
  for(let i=0;i<5;i++){
    const a=i*PI*2/5,arm=(m,z0,z1,look)=>{for(const e of [-1,1]){
      const pts=[at(a,.18),at(a+e*.42*m,.24),at(a+e*.255*m,.86*(m<1?.965:1)),at(a,.66*(m<1?1.02:1))]
      const mid=pts.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0])
      k.loft([pts.map(([x,y])=>[x,y,z0]),pts.map(([x,y])=>[x,y,z1]),pts.map(([x,y])=>[x+(mid[0]-x)*.2,y+(mid[1]-y)*.2,z1+.022])],look)}}
    arm(1.12,-.03,.012,gold);arm(.9,.012,.03,enamel)
    for(const e of [-1,1])k.ball([...at(a+e*.27,.885),0],.034,gold,{n:14})
  }
  // The wreath, oak on one side and laurel on the other
  for(let i=0;i<40;i++){const a=(i+.5)/40*PI*2,oakSide=sin(a)>0,r=.46+(i%2?.034:-.034);k.ball([...at(a,r),.012],[oakSide?.045:.03,oakSide?.03:.058,.014],['#3d7a45','enamel'],{turn:[0,0,-a+(oakSide?.5:PI/2-.25)],n:10})}
  k.at([0,1,0],[],()=>k.ring([0,0,.01],.46,.012,gold,[],60))
  const disc=(r,z0,z1,look)=>k.at([0,1,z0],[0,-PI/2,0],()=>k.turned([[0,0],[0,r],[z1-z0,r],[z1-z0,0]],look,{n:48}))
  disc(.3,.03,.052,gold);disc(.28,.05,.06,['#2b4b94','enamel']);disc(.19,.06,.07,gold)
  for(let i=0;i<30;i++)if(i%15>1)k.box([...at(i/30*PI*2,.235),.066],[.014,.04,.01],gold,[0,0,-i/30*PI*2])
  // The emperor in profile with his laurels
  const head=[[-.05,-.13],[.05,-.13],[.045,-.075],[.085,-.07],[.082,-.045],[.092,-.03],[.086,-.012],[.108,.004],[.088,.035],[.09,.07],[.055,.12],[-.01,.135],[-.07,.105],[-.092,.045],[-.075,-.02],[-.045,-.06]].map(([x,y])=>[x*1.15,1+y*1.15])
  flat(head,.07,.092,['#e5bd55','bright']);for(let i=0;i<6;i++)k.ball([-.09+i*.034,1+.06+.055*sin(i*.6),.095],[.024,.012,.008],['#a87c22','bright'],{turn:[0,0,.5],n:8})
  k.at([0,1.9,0],[],()=>k.ring([0,0,0],.045,.013,gold));k.at([0,1.97,0],[0,PI/2,0],()=>k.ring([0,0,0],.062,.012,gold))
  k.loft([[[-.13,2.55,-.012],[.13,2.55,-.012],[.13,2.55,.012],[-.13,2.55,.012]],[[-.13,2.13,-.012],[.13,2.13,-.012],[.13,2.13,.012],[-.13,2.13,.012]],[[-.03,1.99,-.016],[.03,1.99,-.016],[.03,1.99,.016],[-.03,1.99,.016]]],['#a51c26','cloth'])
  // A stand holds it up.
  k.pad([0,.03,-.1],[.8,.06,.36],dark,[],.02);k.bar([0,.05,-.12],[0,2.5,-.12],.018,brass);k.bar([-.17,2.54,-.02],[.17,2.54,-.02],.016,brass);k.bar([0,2.5,-.12],[0,2.54,-.02],.014,brass);k.bar([0,1,-.12],[0,1,-.02],.014,brass)
}
/** The folding camp bed with its canopy. */
function bed(k){
  const L=.92,W=.45,top=.46
  for(const e of [-1,1]){
    for(const x of [-L,0,L]){k.bar([x,.09,e*W],[x,top,e*W],.017,steel);k.ball([x,.05,e*W],[.05,.05,.022],brass,{n:16});k.bar([x,.06,e*W],[x,.12,e*W],.025,brass)}
    k.bar([-L,top,e*W],[L,top,e*W],.016,steel)
    for(const s of [-1,1]){k.bar([s*L,.14,e*W],[0,top-.02,e*W],.008,steel);k.bar([0,.14,e*W],[s*L,top-.02,e*W],.008,steel);k.bar([s*L,top,e*W],[s*L,1.52,e*W],.014,steel);k.ball([s*L,top,e*W],.027,brass,{n:12});k.ball([s*L,1.95,0],.03,brass,{n:12});k.bar([s*L,1.52,e*W],[s*L,1.92,0],.012,steel)}
  }
  for(const x of [-L,L]){k.bar([x,top,-W],[x,top,W],.014,steel);k.bar([x,1.52,-W],[x,1.52,W],.012,steel);k.bar([x,.72,-W],[x,.72,W],.01,steel)}
  k.bar([-L,1.92,0],[L,1.92,0],.013,steel)
  // Mattress, blanket and pillows
  k.pad([0,top+.075,0],[1.76,.13,.84],linen,[],.05);for(let i=0;i<9;i++)k.box([-.8+i*.2,top+.142,0],[.035,.004,.8],['#6d86a8','cloth'])
  k.pad([.28,top+.12,0],[1.16,.09,.88],['#d9d3c2','cloth'],[],.04);k.pad([-.29,top+.17,0],[.14,.03,.88],linen,[],.014)
  k.pad([-.68,top+.2,0],[.3,.13,.7],linen,[0,0,.2],.06)
  // The canopy of green silk, a roof with a scalloped edge and curtains drawn to the corners
  for(const e of [-1,1]){
    k.loft([-1,1].map(s=>[[s*(L+.03),1.945,0],[s*(L+.03),1.53,e*(W+.03)],[s*(L+.03),1.515,e*(W+.02)],[s*(L+.03),1.925,0]]),green)
    for(let i=0;i<12;i++){const x=-L-.03+(i+.5)*(2*L+.06)/12;k.ball([x,1.5,e*(W+.03)],[.076,.085,.008],green,{n:12})}
    for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*(L-.02-i*.05);k.tube([[x,1.52,e*(W+.01)],[s*(L-.03-i*.022),1.1,e*(W+.03)],[s*(L-.03-i*.035),.62,e*(W+.03)]],[[.03,.028],[.018,.026],[.034,.03]],green,{n:8,steps:4})}
  }
  k.loft([0,1].map(i=>[[-L-.028-i*.008,1.92,0],[-L-.028-i*.008,1.52,W],[-L-.028-i*.008,.66,W],[-L-.028-i*.008,.66,-W],[-L-.028-i*.008,1.52,-W]]),green)
}
/** A station of Chappe’s telegraph on its tower. state.at tells the angles of beam and arms, and telegraph.js moves them. */
function telegraph(k,o){
  k.loft([.0,.03].map(y=>k.oval(0,y,0,.78,.72,30)),['#66713d','cloth'])
  k.loft([[.03,.3],[.62,.27]].map(([y,r])=>[[-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r]]),stone);for(const y of [.2,.4,.62])k.box([0,y,0],[.62-y*.06,.022,.62-y*.06],['#b4ab98','enamel'])
  k.box([.285,.13,0],[.02,.2,.11],dark);for(const z of [-.14,.14])k.box([.279,.47,z],[.016,.09,.07],['#23292c','enamel']);k.box([.283,.32,0],[.012,.07,.06],['#23292c','enamel'])
  k.loft([[[-.31,.62,-.31],[.31,.62,-.31],[.31,.62,.31],[-.31,.62,.31]],[[-.05,.82,-.05],[.05,.82,-.05],[.05,.82,.05],[-.05,.82,.05]]],['#5d6970','cloth'])
  k.bar([0,.7,0],[0,1.62,0],.022,dark);for(let i=0;i<7;i++)k.bar([0,.88+i*.1,-.055],[0,.88+i*.1,.055],.007,dark);for(const e of [-1,1])k.bar([0,.72,e*.17],[0,1.3,0],.006,iron)
  o.at||=[0,0,0]
  const beam=.46,spin=(y,z,a)=>place(0,y,z,[a,0,0])
  const arm=(e,at)=>k.moves(()=>{const [b]=o.at;return new T.Matrix4().makeRotationX(-b).setPosition(.035,1.6,0).multiply(spin(0,e*beam,-at()))},()=>{
    // At rest an arm lies back over the beam.
    k.box([.012,0,-e*.15],[.014,.045,.33],black);for(let i=0;i<8;i++)k.box([.021,0,-e*(.02+i*.038)],[.006,.04,.007],iron)
    k.bar([.012,0,0],[.012,0,e*.12],.006,iron);k.ball([.012,0,e*.13],.018,iron,{n:10})
  })
  k.moves(()=>new T.Matrix4().makeRotationX(-o.at[0]).setPosition(.035,1.6,0),()=>{k.box([0,0,0],[.018,.062,beam*2],black);for(let i=0;i<22;i++)k.box([.011,0,-beam+.04+i*.04],[.006,.054,.008],iron);k.bar([-.05,0,0],[.02,0,0],.018,iron)})
  arm(1,()=>o.at[1]);arm(-1,()=>o.at[2])
}
/** The column on the Place Vendôme, 44 metres high. */
function column(k){
  for(const [y,h,w] of [[.02,.04,.62],[.055,.03,.54],[.18,.22,.4],[.3,.025,.46],[.325,.025,.42]])k.box([0,y,0],[w,h,w],y>.1?bronze:stone)
  k.box([.202,.15,0],[.006,.13,.08],['#33443b','metal']);for(const e of [-1,1])for(const x of [-1,1]){k.ball([x*.2,.36,e*.2],[.03,.034,.03],bronze,{n:12});for(const z of [-1,1])k.box([x*.2+.02*z,.375,e*.2],[.03,.03,.01],bronze,[0,0,z*.5])}
  const low=.36,high=1.62,r=f=>.098-.014*f
  upright(k,[[.335,0],[.335,.125],[.36,.125],[.375,r(0)],[high,r(1)],[high+.01,.095],[high+.03,.1],[high+.05,.1],[high+.05,0]],bronze,[0,0,0],40)
  // The band winds 22 times up the shaft, with soldiers, guns and horses in relief.
  const turns=22,path=[];for(let i=0;i<=turns*20;i++){const f=i/(turns*20),a=f*turns*PI*2;path.push([cos(a)*(r(f)+.001),low+.03+(high-low-.05)*f,sin(a)*(r(f)+.001)])}
  k.tube(path,.0034,['#7f9887','metal'],{n:5,steps:1})
  for(let i=0;i<turns*30;i++){const f=(i+.5)/(turns*30),a=f*turns*PI*2,big=(i*7)%5;k.ball([cos(a)*r(f),low+.058+(high-low-.05)*f,sin(a)*r(f)],[.0055,.013+big*.0016,.0045+(i%7===3?.007:0)],bronze,{turn:[0,-a,0],n:6})}
  k.box([0,high+.07,0],[.25,.035,.25],bronze);for(const e of [-1,1]){k.bar([-.12,high+.12,e*.12],[.12,high+.12,e*.12],.004,iron);k.bar([e*.12,high+.12,-.12],[e*.12,high+.12,.12],.004,iron)}for(const x of [-1,1])for(const z of [-1,1])k.bar([x*.12,high+.08,z*.12],[x*.12,high+.125,z*.12],.005,iron)
  upright(k,[[high+.085,0],[high+.085,.075],[high+.16,.072],[high+.2,.05],[high+.22,.045],[high+.225,0]],bronze)
  // The emperor as a Roman, with a globe
  k.at([0,high+.22,0],[],()=>{for(const e of [-1,1])k.tube([[0,0,e*.014],[.004,.05,e*.014],[0,.1,e*.012]],[.009,.011,.015],bronze,{n:10});k.tube([[0,.08,0],[0,.13,0],[0,.18,0],[0,.195,0]],[[.03,.022],[.026,.02],[.03,.02],[.01,.01]],bronze,{n:14});k.ball([.003,.217,0],[.016,.02,.015],bronze,{n:14});k.loft([[[-.018,.19,-.032],[-.008,.19,-.036],[-.008,.19,.036],[-.018,.19,.032]],[[-.045,.01,-.04],[-.03,.01,-.044],[-.03,.01,.044],[-.045,.01,.04]]],bronze)
    k.tube([[0,.18,.032],[.02,.14,.048],[.055,.145,.05]],[.01,.008,.006],bronze,{n:8});k.ball([.066,.158,.05],.014,bronze,{n:12});k.tube([[0,.18,-.032],[.01,.13,-.05],[.012,.1,-.045]],[.01,.008,.006],bronze,{n:8});k.bar([.012,.1,-.047],[-.02,.01,-.06],.004,bronze)})
}
/** The Code of 1804, a copy bound in red leather, and one that lies open. */
function code(k){
  k.at([-.68,.02,.05],[0,.12,0],()=>{
    k.box([0,.13,0],[1.28,.2,.86],['#efe6cf','cloth']);for(let i=0;i<9;i++)k.box([.006,.05+i*.02,0],[1.284,.003,.864],['#d6c9a8','cloth'])
    for(const y of [.015,.245])k.pad([0,y,0],[1.36,.03,.94],leather,[],.012);k.pad([-.03,.13,-.46],[1.3,.25,.035],leather,[],.016)
    for(let i=0;i<5;i++)k.pad([-.5+i*.25,.13,-.478],[.05,.255,.018],gold,[],.006)
    for(const e of [-1,1]){k.box([0,.262,e*.41],[1.22,.004,.012],gold);k.box([e*.61,.262,0],[.012,.004,.82],gold)}
    k.at([.02,.262,0],[],()=>{'CODE'.split('').forEach((s,i)=>letter(k,s,[-.33+i*.22,0,-.12],.17,gold));'CIVIL'.split('').forEach((s,i)=>letter(k,s,[-.37+i*.185,0,.16],.14,gold))})
  })
  k.at([.82,.02,.12],[0,-.22,0],()=>{
    for(const e of [-1,1]){
      k.box([e*.27,.012,0],[.56,.02,.74],leather,[0,0,e*.02])
      const n=14,rows=[0,1].map(z=>[...Array.from({length:n+1},(_,i)=>[e*i/n*.52,.05+.065*sin(PI*sqrt(i/n)*.9),(z-.5)*.69]),[e*.53,.022,(z-.5)*.69],[0,.022,(z-.5)*.69]])
      k.loft(rows,['#f4ecd8','cloth'])
      for(let j=0;j<13;j++){const f=.3,y=.05+.065*sin(PI*sqrt(f)*.9);k.box([e*(.14+.17*.99),y+(j<1?.012:.01),-.27+j*.044],[j%5===4?.2:.3,.004,.009],['#55493a','cloth'],[0,0,-e*.105])}
    }
    k.tube([[0,.112,-.36],[.02,.1,.1],[.03,.05,.4],[.05,-.02,.5]],[[.018,.003],[.018,.003],[.018,.003],[.018,.003]],['#2a4180','cloth'],{n:8})
  })
}
/** The Iron Cross of 1813 from the back, with letters, leaves and year, on its ribbon. */
function ironCross(k){
  const iron=['#1d1f22','satin'],raised=['#4a4e53','satin'],silver=['#c9ccd0','bright'],mid=1.05
  // One arm, waist to edge, with sides that swing out; a full cross of four
  const arm=(waist,end,wide)=>{const n=14,side=e=>[[e*waist,0],...Array.from({length:n+1},(_,i)=>{const f=i/n;return [e*(waist+(wide-waist)*(f*.35+.65*f**2.4)),waist+(end-waist)*f]})];return [...side(-1),...side(1).reverse()]}
  // The two bars of the cross pass through each other, one a hair higher.
  const cross=(waist,end,wide,z0,z1,look)=>{for(let i=0;i<4;i++){const a=i*PI/2,up=i%2*.0006,pts=arm(waist,end,wide).map(([x,y])=>[x*cos(a)+y*sin(a),mid+y*cos(a)-x*sin(a)]);k.loft([pts.map(([x,y])=>[x,y,z0]),pts.map(([x,y])=>[x,y,z1+up])],look)}}
  cross(.17,.72,.45,-.04,.04,silver);cross(.145,.665,.4,-.045,.046,iron)
  const line=(points,r=.013)=>k.tube(points.map(([x,y])=>[x,y,.05]),points.map(()=>[r,r]),raised,{n:8})
  // Crown and the king's letters above
  const top=mid+.42
  line([[-.1,top+.1],[.1,top+.1]]);line([[-.1,top+.1],[-.125,top+.155],[-.07,top+.19],[0,top+.165],[.07,top+.19],[.125,top+.155],[.1,top+.1]],.01);line([[0,top+.1],[0,top+.2]],.01)
  line([[-.13,top-.09],[-.13,top+.05],[-.045,top+.05]]);line([[-.13,top-.015],[-.06,top-.015]])
  line([[-.005,top+.05],[.035,top-.09],[.072,top+.02],[.11,top-.09],[.15,top+.05]])
  // Three oak leaves in the middle, lobed, each with its rib
  for(const a of [0,2.15,-2.15]){
    const half=[[.012,.015],[.034,.04],[.026,.056],[.05,.082],[.038,.1],[.05,.128],[.034,.142],[.03,.165],[0,.182]],turn=([x,y])=>[x*cos(a)+y*sin(a),mid+y*cos(a)-x*sin(a)]
    const edge=[...half.map(([x,y])=>[-x,y]),...half.slice(0,-1).reverse()].map(turn)
    k.loft([edge.map(([x,y])=>[x,y,.044]),edge.map(([x,y])=>[x,y,.056])],raised)
    line([turn([0,.02]),turn([0,.16])],.006)
  }
  // The year below
  const low=mid-.45,digit={1:[[[-.012,.05],[.014,.07],[.014,-.07]]],8:[[[0,.004],[-.03,.036],[0,.07],[.03,.036],[0,.004],[-.036,-.034],[0,-.07],[.036,-.034],[0,.004]]],3:[[[-.03,.055],[0,.07],[.03,.036],[-.004,.006],[.034,-.034],[0,-.07],[-.034,-.05]]]}
  ;[1,8,1,3].forEach((d,i)=>{for(const way of digit[d])line(way.map(([x,y])=>[x-.15+i*.1,low+y]),.0105)})
  k.at([0,mid+.77,0],[],()=>k.ring([0,0,0],.05,.013,silver));k.at([0,mid+.85,0],[0,PI/2,0],()=>k.ring([0,0,0],.062,.012,silver))
  // Black ribbon with white edges
  const strip=(x0,x1,z,look)=>k.loft([[2.62,1],[2.1,1],[1.9,.3]].map(([y,f])=>[[x0*f,y,-z],[x1*f,y,-z],[x1*f,y,z],[x0*f,y,z]]),look)
  strip(-.19,.19,.01,['#17181a','cloth']);for(const e of [-1,1])strip(...[e*.125,e*.17].sort((a,b)=>a-b),.013,['#eeeae0','cloth'])
  k.pad([0,.03,-.1],[.86,.06,.36],dark,[],.02);k.bar([0,.05,-.14],[0,2.58,-.14],.018,brass);k.bar([-.23,2.62,-.02],[.23,2.62,-.02],.016,brass);k.bar([0,2.58,-.14],[0,2.62,-.02],.014,brass);k.bar([0,mid,-.14],[0,mid,-.04],.014,brass)
}
const makers={'iron-cross':{draw:ironCross,look:[12,3,1]},hat:{draw:hat,look:[62,9,1]},eagle:{draw:eagle,look:[66,6,1]},star:{draw:star,look:[8,3,1]},'camp-bed':{draw:bed,look:[34,12,1]},chappe:{draw:telegraph,look:[68,7,1]},column:{draw:column,look:[50,5,1]},code:{draw:code,look:[2,34,1]}}
export const modelled=Object.keys(makers)
/** One of the objects for planeStage. That of the telegraph has send(sign), and passes its message on by itself until then. */
export async function buildObject(id){
  const model=await buildModel(makers[id])
  if(id!=='chappe')return model
  const want=[0,0,0];let clock=0,chosen=false
  model.send=(i,step)=>{chosen=true;want[i]+=step*PI/4;return want.map(a=>Math.round(a/(PI/4)))}
  // Each sign stands for a while, then beam and arms turn to the next.
  model.run=seconds=>{
    clock+=seconds
    if(!chosen)angles(signs[Math.floor(clock/3)%signs.length]).forEach((a,i)=>{want[i]=a})
    model.state.at.forEach((a,i)=>{const d=want[i]-a;model.state.at[i]=abs(d)<.002?want[i]:a+Math.sign(d)*Math.min(abs(d),seconds*1.5)})
    model.pose(clock)
  }
  return model
}
