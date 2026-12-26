import {landKit} from './kit.js'

// Guns that need a form of their own: the first ones, bombards, ship guns, mortars, the heaviest guns, anti-aircraft guns and rockets. All measures in metres, the calibre is the first number of each barrel.
const iron=['#2b2b2c','iron'],steel=['#7b8085','metal'],bronze=['#a97b3c','metal'],old=['#80704a','iron'],black=['#14130f','iron'],rubber=['#23231f','rubber'],oak=['#8a6540','wood'],dark=['#5b4128','wood'],stone=['#a9a498','paint'],rope=['#c4ad7c','fur'],earth=['#8b8b84','paint']
export const looks={iron,steel,bronze,old,black,rubber,oak,dark,stone,rope,earth}
/** The parts that several of these guns share. */
export function parts(k){
  const {at,bar,box,ball,ring,turned,loft}=k
  return {
    /** A smooth or stepped barrel along x with an open mouth. rows run from the breech to the muzzle at x. */
    barrel(rows,cal,look,n=44,kind){const m=rows.at(-1)[0];k.muzzle([m,0,0],cal,kind);turned([...rows,[m,cal/2],[m-cal*1.4,cal*.49]],look,{n});turned([[m-cal*1.4,0],[m-cal*1.36,cal*.495]],black)},
    wheel(p,r,look,{n=12,s=1,rim=.05,hub=.1,tyre=iron}={}){const draw=()=>at(p,[],()=>{ring([0,0,0],r-rim,rim*.9,look,[],56);ring([0,0,0],r-rim*.25,rim*.42,tyre,[],56);for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;bar([Math.cos(a)*hub*.8,Math.sin(a)*hub*.8,-s*.03],[Math.cos(a)*(r-rim*1.4),Math.sin(a)*(r-rim*1.4),0],rim*.62,look,rim*.5,10)}bar([0,0,-hub*1.3],[0,0,hub*1.3],hub,look,hub,20);bar([0,0,s*hub*1.3],[0,0,s*hub*1.6],hub*.55,tyre,hub*.55,16)});if(r>.3&&Math.abs(p[1]-r)<.15)k.wheels(p,r,draw);else draw()},
    /** A wheel with a rubber tyre or a plain disc. */
    tyre(p,r,w,look,rim=rubber){at(p,[0,Math.PI/2,0],()=>{turned([[-w/2,r*.62],[-w/2,r*.92],[-w*.34,r],[w*.34,r],[w/2,r*.92],[w/2,r*.62]],rim,{n:44});turned([[-w*.4,0],[-w*.4,r*.2],[-w*.12,r*.28],[-w*.12,r*.5],[-w*.42,r*.6],[-w*.42,r*.66],[w*.42,r*.66],[w*.42,r*.6],[w*.12,r*.5],[w*.12,r*.28],[w*.4,r*.2],[w*.4,0]],look,{n:36})})},
    /** Balls in a small heap. */
    pile(x,z,r,look,rows=3){k.stays(()=>{for(let l=0;l<rows;l++)for(let i=0;i<rows-l;i++)for(let j=0;j<rows-l;j++)ball([x+(2*i+l)*r,r+l*r*1.42,z+(2*j+l)*r],r,look,{n:18})})},
    /** A plank or plate given as an outline in x and y, with its place and thickness in z. */
    plate(outline,z,t,look){loft([z-t/2,z+t/2].map(q=>outline.map(([x,y])=>[x,y,q])),look)},
    rivets(from,to,n,look=iron,r=.014){for(let i=0;i<n;i++){const f=n>1?i/(n-1):0;ball(from.map((a,m)=>a+(to[m]-a)*f),r,look,{n:6})}}
  }
}
export const greatGuns={
  'cn-heilongjiang':({k,p})=>{
    const {at,box,bar,turned,ring}=k
    at([0,.16,0],[0,0,.06],()=>{
      p.barrel([[-.17,.0165],[-.17,.024],[-.155,.024],[-.15,.02],[-.07,.02],[-.062,.026],[-.045,.033],[-.012,.033],[.004,.026],[.012,.021],[.16,.019],[.162,.0235],[.17,.0235]],.0254,old)
      for(const x of [-.07,.012,.09])ring([x,0,0],.021,.0025,old,[0,Math.PI/2,0]);turned([[0,.004],[.004,.004],[.004,0]],black,{centre:[-.03,.032,0],turn:[0,0,Math.PI/2],n:10})
      bar([-.16,0,0],[-.85,0,0],.0165,oak,.0175,18);for(const x of [-.19,-.2,-.21])ring([x,0,0],.0172,.003,rope,[0,Math.PI/2,0])
    })
    // Two rests hold it up
    for(const x of [.06,-.6]){box([x,.05,0],[.05,.1,.1],dark);for(const s of [-1,1])box([x,.115+(x>0?.03:-.01),s*.034],[.04,.06,.018],dark)}
    return 7
  },
  'se-loshult':({k,p})=>{
    const {at,box,bar,turned,loft}=k
    at([0,.17,0],[0,0,.05],()=>{
      p.barrel([[-.15,0],[-.15,.04],[-.142,.052],[-.11,.06],[-.07,.058],[-.035,.044],[-.005,.034],[.03,.03],[.09,.031],[.125,.036],[.14,.043],[.15,.043]],.036,old)
      turned([[0,.0035],[.004,.0035],[.004,0]],black,{centre:[-.1,.058,0],turn:[0,0,Math.PI/2],n:10})
      // An arrow with an iron head and brass feathers, as in the picture of 1326
      bar([.1,0,0],[.37,0,0],.009,oak);loft([[.36,.013,.012],[.4,.03,.012],[.47,.001,.001]].map(([x,z,y])=>[[x,0,-z],[x,y,0],[x,0,z],[x,-y,0]]),iron)
    })
    box([0,.05,0],[.42,.1,.16],oak);for(const x of [-.11,.08])for(const s of [-1,1])box([x,.12,s*.055],[.05,.07,.03],oak)
    for(const s of [-1,1])bar([-.02,.1,s*.07],[-.02,.2,s*.045],.006,iron);bar([-.02,.205,-.05],[-.02,.205,.05],.006,iron)
    for(const i of [0,1]){bar([-.18,.012,.15+i*.05],[.2,.012,.17+i*.05],.009,oak);loft([[.19,.013,.01],[.23,.028,.01],[.3,.001,.001]].map(([x,z,y])=>[[x,.012,.171+i*.05-z],[x,.012+y,.171+i*.05],[x,.012,.171+i*.05+z],[x,.012-y,.171+i*.05]]),iron)}
    return 9
  },
  'mons-meg':({k,p})=>{
    const {at,box,bar,ring}=k,L=4.04,cal=.495,b=-1.95
    at([0,1.02,0],[0,0,.05],()=>{
      p.barrel([[b,0],[b,.27],[b+.06,.3],[b+.14,.3],[b+.16,.26],[b+1.08,.26],[b+1.1,.31],[b+1.2,.36],[b+1.32,.4],[L+b-.3,.36],[L+b-.28,.42],[L+b-.1,.42],[L+b,.38]],cal,iron)
      for(let i=0;i<8;i++)ring([b+.26+i*.105,0,0],.262,.02,iron,[0,Math.PI/2,0],40);for(let i=0;i<24;i++)ring([b+1.38+i*.1,0,0],.397-i*.0016,.022,iron,[0,Math.PI/2,0],48)
    })
    // The oak carriage with two wheels and a trail
    for(const s of [-1,1]){p.plate([[1.25,.72],[1.25,1.08],[.2,1.1],[-1.9,.86],[-2.9,.32],[-3.05,.02],[-2.75,.02],[-1.7,.5],[-.2,.62]],s*.48,.14,oak);p.wheel([.35,.62,s*.82],.62,oak,{n:10,s,rim:.075,hub:.13});for(const x of [1.05,.1,-.8,-1.7])bar([x,.8,s*.4],[x,.8,s*.58],.03,iron)}
    for(const x of [1.05,.35,-.6,-1.6,-2.6])box([x,x<-2?.3:.62,0],[.18,.16,.9],oak);bar([.35,.62,-.95],[.35,.62,.95],.06,iron);for(const x of [.75,-1.45])for(const s of [-1,1])bar([x,.95,s*.42],[x,1.3,s*.3],.022,iron)
    p.pile(1.2,1.35,cal*.49,stone,2);return .95
  },
  'bu-bombard':({k,p})=>{
    const {at,box,bar,ring}=k,L=2.73,cal=.345,b=-1.45
    at([0,.62,0],[0,0,.07],()=>{
      p.barrel([[b,0],[b,.19],[b+.08,.2],[b+.1,.17],[b+.82,.17],[b+.86,.22],[b+.94,.27],[L+b-.16,.25],[L+b-.14,.3],[L+b-.02,.3],[L+b,.27]],cal,iron)
      for(let i=0;i<7;i++)ring([b+.17+i*.1,0,0],.172,.016,iron,[0,Math.PI/2,0],36);for(let i=0;i<15;i++)ring([b+1.02+i*.108,0,0],.268-i*.001,.018,iron,[0,Math.PI/2,0],44)
    })
    // Bound to a bed of beams, with a stop behind that took the recoil
    for(const s of [-1,1])p.plate([[1.15,.12],[1.15,.52],[-1.55,.44],[-1.9,.44],[-1.9,.12]],s*.3,.22,oak);box([-.35,.27,0],[2.9,.3,.42],oak)
    for(const x of [.9,-.4,-1.6])box([x,.06,0],[.22,.12,1.5],dark);for(const x of [-2.02])box([x,.42,0],[.24,.84,1.1],oak);for(const s of [-1,1]){bar([-2.75,.03,s*.38],[-2.1,.6,s*.38],.075,dark);bar([-2.05,0,s*.62],[-2.05,1,s*.62],.07,dark)}
    for(const [x,r] of [[.55,.29],[-.25,.29],[-1.1,.2]]){const y=.62+x*.07;k.tube([[x,.4,-.42],[x,y+r*.35,-r*1.02],[x,y+r*.8,-r*.62],[x,y+r,0],[x,y+r*.8,r*.62],[x,y+r*.35,r*1.02],[x,.4,.42]],Array(7).fill(.022),rope,{n:8,across:[1,0,0]})}
    p.pile(.7,.95,cal*.49,stone,2);return 1.35
  },
  'ot-dardanelles':({k,p})=>{
    const {at,box,ring}=k,cal=.635,h=.95
    // Two parts that are screwed together: the powder chamber behind, the barrel for the stone ball in front. The sockets took levers for turning.
    at([0,h,0],[],()=>{
      p.barrel([[-2.6,0],[-2.6,.47],[-2.56,.53],[-2.44,.53],[-2.42,.44],[-2.2,.44],[-2.18,.53],[-2.06,.53],[-2.04,.42],[-.98,.42],[-.96,.53],[-.84,.53],[-.82,.45],[-.72,.45],[-.7,.53],[-.58,.53],[-.56,.47],[1.2,.45],[1.22,.49],[1.3,.49],[1.32,.45],[2.2,.46],[2.22,.53],[2.34,.53],[2.36,.47],[2.46,.47],[2.48,.53],[2.6,.53]],cal,old,56)
      for(const x of [-2.31,-.77,2.41])for(let i=0;i<14;i++){const a=i/14*Math.PI*2;box([x,Math.cos(a)*.48,Math.sin(a)*.48],[.1,.09,.07],old,[a,0,0])}
      for(const x of [-1.8,-1.5,-1.2,0,.5,.95,1.7])ring([x,0,0],x<-.9?.422:.462,.014,old,[0,Math.PI/2,0],56)
    })
    for(const x of [-1.8,.1,1.8]){box([x,.16,0],[.36,.32,1.7],oak);for(const s of [-1,1])k.loft([-.16,.16].map(d=>[[x+d,.32,s*.24],[x+d,.32,s*.72],[x+d,.72,s*.62],[x+d,.5,s*.36]]),oak)}
    p.pile(1.1,1.35,cal*.48,['#c9c6bc','paint'],2);return .95
  },
  'ru-tsar':({k,p})=>{
    const {at,box,bar,ring,ball}=k,cal=.89,cast=['#33383a','iron'],b=-2.9,R=.98
    at([0,1.95,0],[0,0,.06],()=>{
      p.barrel([[b,0],[b,.5],[b+.05,.62],[b+.2,.62],[b+.24,.56],[b+1.6,.56],[b+1.64,.62],[b+1.76,.62],[b+1.8,.62],[b+3.4,.6],[b+3.44,.66],[b+3.56,.66],[b+3.6,.6],[b+4.95,.6],[b+4.99,.67],[b+5.3,.67],[b+5.34,.62]],cal,old,60)
      // Bands of ornament and the brackets for the ropes
      for(const x of [b+.5,b+.75,b+1.35,b+2,b+2.3,b+3.1,b+3.9,b+4.2,b+4.7])ring([x,0,0],x<b+1.6?.56:.615,.018,old,[0,Math.PI/2,0],60)
      for(const x of [b+2.15,b+4.05])for(let i=0;i<20;i++){const a=i/20*Math.PI*2;ball([x,Math.cos(a)*.61,Math.sin(a)*.61],[.1,.035,.05],old,{turn:[a,0,0],n:8})}
      for(const x of [b+1,b+2.75,b+3.75,b+4.8])for(const s of [-1,1])k.tube([[x-.14,.5,s*.36],[x-.1,.66,s*.4],[x+.1,.66,s*.4],[x+.14,.5,s*.36]],[.04,.04,.04,.04],old,{n:8})
    })
    // The carriage of 1835, cast iron and only for show
    for(const s of [-1,1]){
      p.plate([[1.35,.75],[1.35,1.75],[.9,1.95],[-.5,1.72],[-1.6,1.45],[-2.7,.75],[-3.35,.55],[-3.4,.05],[-2.7,.05],[-1.9,.3],[-.6,.45],[.6,.45]],s*.72,.16,cast)
      p.wheel([.55,R,s*1.08],R,cast,{n:12,s,rim:.1,hub:.2,tyre:cast});at([.55,R,s*1.08],[],()=>{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ring([Math.cos(a)*.62,Math.sin(a)*.62,0],.1,.024,cast,[],16)}});p.wheel([-2.5,.4,s*.98],.4,cast,{n:8,s,rim:.06,hub:.11,tyre:cast})
      for(const [x,y,r] of [[-.25,1.05,.26],[-1.1,.88,.2],[-1.75,.72,.15],[.95,1.35,.16]])ring([x,y,s*.81],r,.035,cast,[],28)
    }
    for(const x of [1.2,.2,-1.2,-2.6])box([x,x<-2?.4:.8,0],[.22,.3,1.4],cast);bar([.55,R,-1.2],[.55,R,1.2],.1,cast);bar([-2.5,.4,-1.1],[-2.5,.4,1.1],.07,cast)
    for(const [x,z,y] of [[2.9,-.455,0],[2.9,.455,0],[3.69,0,0],[3.16,0,.74]])ball([x,.45+y,z],.45,cast,{n:28})
    return .8
  },
  'gb-32':({k,p})=>{
    const {at,box,bar,tube}=k,cal=.163,L=2.9,b=-1.25,yellow=['#b98a3a','paint']
    for(let i=0;i<9;i++)box([-.35,.03,-.96+i*.24],[4.1,.06,.232],i%2?['#a08258','wood']:['#977a52','wood'])
    k.slides(.55,()=>{
      at([0,.92,0],[0,0,.03],()=>{
        p.barrel([[b-.34,0],[b-.32,.07],[b-.24,.095],[b-.15,.07],[b-.08,.09],[b-.03,.23],[b,.275],[b+.06,.275],[b+.08,.255],[b+.8,.235],[b+.8,.245],[b+.84,.245],[b+.86,.22],[b+1.45,.2],[b+1.45,.212],[b+1.49,.212],[b+1.51,.185],[L+b-.32,.145],[L+b-.3,.16],[L+b-.27,.145],[L+b-.1,.185],[L+b-.03,.19],[L+b,.17]],cal,iron)
        bar([0,-.05,-.42],[0,-.05,.42],.082,iron,.082,20)
        k.ring([b-.46,0,0],.075,.022,iron,[0,Math.PI/2,0])
      })
      for(const s of [-1,1]){p.plate([[.62,.32],[.62,.62],[.3,.86],[-.12,.86],[-.2,.74],[-.5,.72],[-.55,.6],[-.85,.58],[-.9,.46],[-1.2,.44],[-1.2,.26],[-.6,.26],[-.4,.34]],s*.33,.13,yellow);for(const [x,r] of [[.38,.24],[-.95,.2]])bar([x,r+.06,s*.46],[x,r+.06,s*.6],r,dark,r,28);k.ring([-.62,.47,s*.41],.06,.014,iron,[],20);p.plate([[.16,.84],[.12,.95],[-.12,.95],[-.16,.84]],s*.33,.08,iron)}
      for(const [x,y] of [[.38,.3],[-.95,.26]])box([x,y,0],[.2,.2,1],yellow);box([.05,.42,0],[.12,.14,.6],yellow);loftWedge(k,-.95)
    })
    // The breeching rope that stops the recoil, and the tackles
    tube([[1.35,.95,-.92],[.5,.45,-.6],[-.7,.55,-.5],[-1.62,.9,-.12],[-1.72,.9,0],[-1.62,.9,.12],[-.7,.55,.5],[.5,.45,.6],[1.35,.5,.92]],Array(9).fill(.03),rope,{n:8,steps:6,across:[0,1,0]})
    for(const s of [-1,1]){bar([1.35,.53,s*.85],[-.55,.47,s*.44],.012,rope);bar([1.35,.49,s*.85],[-.55,.43,s*.44],.012,rope);for(const [x,y,z] of [[1.2,.51,s*.82],[-.4,.46,s*.48]])k.ball([x,y,z],[.09,.06,.045],oak,{n:10})}
    // The side of the ship with its port, cut away towards the viewer
    box([1.5,.75,-.76],[.3,1.38,.62],['#c9a24a','paint']);box([1.5,.33,.76],[.3,.54,.62],['#c9a24a','paint']);box([1.5,.33,0],[.3,.54,.92],['#c9a24a','paint']);box([1.5,1.55,-.76],[.3,.24,.62],['#2b2622','paint'])
    for(const i of [0,1,2,3])k.ball([-.9+i*cal,.06+cal/2,.86],cal/2,iron,{n:16});bar([-2.1,.1,-.75],[.4,.1,-.8],.022,oak);bar([.4,.1,-.8],[.62,.1,-.805],.075,['#c9bfa5','fur'],.075,14);return 1.45
  },
  'gb-carronade':({k,p})=>{
    const {at,box,bar,tube}=k,cal=.203,yellow=['#b98a3a','paint'],b=-.8
    for(let i=0;i<8;i++)box([-.1,.03,-.84+i*.24],[3.2,.06,.232],i%2?['#a08258','wood']:['#977a52','wood'])
    k.slides(.45,()=>{
      at([0,.8,0],[0,0,.05],()=>{
        p.barrel([[b-.24,0],[b-.22,.05],[b-.14,.07],[b-.08,.06],[b-.04,.16],[b,.215],[b+.07,.215],[b+.09,.2],[b+.6,.19],[b+.6,.2],[b+.65,.2],[b+.67,.175],[b+1.2,.155],[b+1.22,.17],[b+1.3,.17],[b+1.32,.15],[b+1.58,.142]],cal,iron)
        k.ring([b-.3,0,0],.07,.022,iron);bar([b+.35,.2,0],[b+.35,.26,0],.02,iron);bar([b+.3,-.26,-.14],[b+.3,-.26,.14],.06,iron)
      })
      // A lug under the barrel instead of trunnions, on a bed that slides back in a frame
      for(const s of [-1,1])p.plate([[-.62,.5],[-.36,.5],[-.42,.66],[-.56,.66]],s*.1,.06,iron)
      box([-.35,.42,0],[1.5,.16,.42],yellow)
    })
    for(const s of [-1,1])box([-.25,.25,s*.24],[2.05,.18,.12],yellow);box([.72,.25,0],[.14,.18,.4],yellow);box([-1.2,.25,0],[.14,.18,.4],yellow);bar([.62,.06,0],[.62,.5,0],.045,iron);bar([-1.05,.62,0],[-1.05,.36,0],.025,iron)
    for(const s of [-1,1])bar([-1.16,.13,s*.12],[-1.16,.13,s*.2],.075,dark,.075,20)
    tube([[1.05,.85,-.7],[.2,.7,-.45],[-.8,.85,-.2],[-1.13,.84,0],[-.8,.85,.2],[.2,.6,.45],[1.05,.42,.7]],Array(7).fill(.026),rope,{n:8,steps:6,across:[0,1,0]})
    box([1.15,.6,-.66],[.24,1.08,.56],['#c9a24a','paint']);box([1.15,.26,.66],[.24,.4,.56],['#c9a24a','paint']);box([1.15,.26,0],[.24,.4,.78],['#c9a24a','paint'])
    for(const i of [0,1,2])k.ball([-.9+i*cal*1.03,.06+cal/2,.75],cal/2,iron,{n:18});return 1.9
  },
  'us-coehorn':({k,p})=>{
    const {at,box,bar,tube}=k,cal=.148
    box([0,.12,0],[.8,.2,.34],oak);for(const x of [-.28,.28])for(const s of [-1,1])tube([[x-.08,.15,s*.17],[x-.06,.16,s*.25],[x+.06,.16,s*.25],[x+.08,.15,s*.17]],[.012,.012,.012,.012],iron,{n:8,across:[0,1,0]})
    at([-.02,.27,0],[0,0,.785],()=>{p.barrel([[-.13,0],[-.12,.05],[-.09,.085],[-.05,.1],[.1,.1],[.1,.108],[.13,.108],[.135,.098],[.24,.096],[.25,.112],[.29,.112],[.3,.104]],cal,bronze);bar([0,0,-.17],[0,0,.17],.036,bronze,.036,16)})
    for(const s of [-1,1]){p.plate([[-.12,.22],[.1,.22],[.06,.29],[-.08,.29]],s*.135,.05,iron);tube([[-.09,.28,s*.135],[-.06,.32,s*.135],[.02,.32,s*.135],[.05,.28,s*.135]],[.012,.012,.012,.012],iron,{n:8})}
    p.pile(.3,.32,cal*.48,iron,2);return 5
  },
  'us-dictator':({k,p})=>{
    const {at,box,bar}=k,cal=.33,y0=1.12
    // The flat car on which it stood before Petersburg
    for(const s of [-1,1]){box([0,.07,s*.76],[7.4,.12,.07],steel);box([0,.93,s*.75],[6.2,.3,.16],dark)}
    for(let i=0;i<13;i++)box([-3.5+i*.584,-.02,0],[.24,.12,2.5],dark);for(let i=0;i<24;i++)box([-3+i*.261,1.1,0],[.25,.07,2.2],i%2?oak:['#7c5a38','wood'])
    for(const x of [-2.3,-1.4,1.4,2.3]){bar([x,.5,-.95],[x,.5,.95],.05,iron);for(const s of [-1,1]){bar([x,.5,s*.7],[x,.5,s*.82],.37,iron,.37,32);bar([x,.5,s*.82],[x,.5,s*.86],.12,steel,.1,16)}}for(const x of [-1.85,1.85])for(const s of [-1,1])box([x,.55,s*.96],[1.3,.18,.09],iron)
    // The bed of iron plates and the mortar at 45 degrees
    for(const s of [-1,1]){p.plate([[1.05,y0],[1.05,y0+.28],[.42,y0+.95],[-.2,y0+.95],[-1.05,y0+.32],[-1.2,y0]],s*.52,.1,iron);p.rivets([.9,y0+.1,s*.58],[-1.05,y0+.1,s*.58],12);p.wheel([.72,y0+.3,s*.68],.26,iron,{n:6,s,rim:.035,hub:.07})}
    for(const x of [.85,-.9])box([x,y0+.14,0],[.2,.24,1],iron)
    at([.1,y0+.85,0],[0,0,.785],()=>{p.barrel([[-.62,0],[-.6,.2],[-.5,.36],[-.34,.46],[-.12,.49],[.35,.49],[.55,.46],[.72,.44],[.75,.45],[.77,.43]],cal,iron,52);bar([0,0,-.66],[0,0,.66],.15,iron,.15,28);k.tube([[.1,.48,0],[.14,.62,0],[.3,.62,0],[.34,.47,0]],[.035,.035,.035,.035],iron,{n:8})})
    for(const [x,z] of [[-2.2,.5],[-2.2,.14],[-2.55,.32]])k.ball([x,y0+.18,z],.162,iron,{n:18});return .85
  },
  'de-bertha':({k,p})=>{
    const {at,box,bar,turned,loft,ring}=k,grey=['#747a72','paint'],cal=.42,H=2.15,R=.92
    at([0,H,0],[0,0,.88],()=>{
      k.slides(.8,()=>{p.barrel([[-1.35,.36],[-.9,.4],[.3,.4],[.32,.36],[2.9,.33],[2.92,.35],[3.4,.35]],cal,grey,48);box([-1.6,0,0],[.7,.86,1.05],grey);box([-1.72,.05,.62],[.34,.4,.3],steel);bar([-1.7,.05,.78],[-1.7,.05,.95],.05,iron)})
      box([.35,-.47,0],[2.9,.24,.8],grey);for(const s of [-1,1]){turned([[-.9,0],[-.9,.13],[1.9,.13],[2,.08],[2,0]],grey,{centre:[0,.5,s*.24]});p.rivets([-.9,-.42,s*.41],[1.7,-.42,s*.41],14,grey,.02)}bar([0,-.3,-.95],[0,-.3,.95],.17,iron,.17,24)
    })
    for(const s of [-1,1]){
      p.plate([[.75,.75],[.5,1.35],[.2,H+.12],[-.35,H+.12],[-1.2,1.35],[-4.7,.5],[-5.6,.42],[-5.6,.05],[-4.6,.05],[-1.4,.62],[0,.62]],s*.72,.09,grey);p.rivets([-1.3,1.2,s*.78],[-5.2,.4,s*.78],26,grey,.022);p.rivets([.5,1.2,s*.78],[-1.1,1.2,s*.78],11,grey,.022)
      // Wheels with broad plates that kept the gun from sinking in
      p.wheel([0,R+.13,s*1.24],R,grey,{n:10,s,rim:.1,hub:.19});p.wheel([0,R+.13,s*1.42],R,grey,{n:10,s,rim:.1,hub:.19});for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2-Math.PI/2;at([Math.cos(a)*(R+.06),R+.13+Math.sin(a)*(R+.06),s*1.33],[0,0,a],()=>{box([0,0,0],[.07,.42,.56],iron);box([-.05,0,s*.18],[.1,.14,.06],grey)})}
    }
    bar([0,R+.13,-1.6],[0,R+.13,1.6],.11,iron);for(const x of [-1.2,-2.4,-3.6,-4.8])box([x,.95-(-x-1.2)*.2,0],[.3,.3,1.4],grey);box([-5.5,.28,0],[.5,.5,2.2],grey);box([-5.75,.08,0],[.16,.5,2.6],iron)
    box([-2.5,1.12,0],[1.9,.06,1.9],['#8c7a5a','wood'],[0,0,-.0]);for(const s of [-1,1])for(const x of [-3.3,-2.5,-1.7])bar([x,.5,s*.85],[x,1.1,s*.85],.03,iron)
    // The curved shield
    const curve=[-1.75,-1.45,-.95,-.52].map(z=>[z,.95-Math.abs(z)*.22]);for(const s of [-1,1])for(let i=0;i<3;i++){const [z,x]=curve[i],[Z,X]=curve[i+1];loft([0,.035].map(d=>[[x+d,.95,s*z],[X+d,.95,s*Z],[X+d-.3,3.05,s*Z],[x+d-.3,2.85,s*z]]),grey)}
    // Crane arm and a shell on its barrow
    bar([-2.2,1.1,-.8],[-2.2,3.1,-.8],.06,grey);bar([-2.2,3.05,-.8],[-1.3,3.35,-.3],.05,grey);bar([-1.35,3.3,-.33],[-1.35,2.5,-.33],.014,iron)
    turned([[-.6,0],[-.6,.2],[.25,.205],[.5,.15],[.72,.03],[.72,0]],['#8a6a36','paint'],{centre:[-3.4,.42,1.7]});box([-3.4,.17,1.7],[1.1,.08,.4],oak);for(const x of [-3.8,-3])for(const z of [1.5,1.9])ring([x,.12,z],.1,.025,iron)
    return .62
  },
  'at-305':({k,p})=>{
    const {at,box,bar,turned}=k,paint=['#7d8268','paint'],cal=.305,H=1.75
    box([-.3,.16,0],[4.4,.32,2.7],paint);for(const s of [-1,1]){p.rivets([1.8,.33,s*1.2],[-2.4,.33,s*1.2],20,paint,.026);for(const x of [1.5,-.3,-2.1])box([x,.4,s*1.15],[.3,.18,.2],iron)}
    turned([[0,1.2],[.14,1.2],[.18,1.05],[.18,0]],paint,{centre:[-.1,.32,0],turn:[0,0,Math.PI/2],n:56})
    for(const s of [-1,1]){p.plate([[1.05,.5],[.75,1.2],[.32,H+.2],[-.32,H+.2],[-1.05,1.15],[-1.75,.9],[-1.75,.5]],s*.62,.1,paint);p.rivets([.7,1.1,s*.68],[-1.2,1.1,s*.68],10,paint,.024);p.rivets([.95,.62,s*.68],[-1.65,.62,s*.68],14,paint,.024);bar([-.05,H,s*.6],[-.05,H,s*.78],.16,iron,.16,24);k.ring([-.7,1.45,s*.82],.24,.02,iron,[],30);bar([-.7,1.45,s*.66],[-.7,1.45,s*.82],.03,iron)}
    at([-.05,H,0],[0,0,1],()=>{
      k.slides(.6,()=>{p.barrel([[-1.2,.33],[-.9,.34],[.4,.34],[.42,.29],[1.55,.25],[1.57,.27],[1.85,.27]],cal,paint,48);box([-1.32,0,0],[.5,.72,.78],paint);box([-1.36,.03,.46],[.24,.3,.2],steel);bar([-1.36,.03,.55],[-1.36,.03,.72],.035,iron)})
      box([-.05,-.38,0],[1.9,.14,.7],paint);for(const s of [-1,1])turned([[-1,0],[-1,.115],[1.05,.115],[1.12,.07],[1.12,0]],paint,{centre:[0,.46,s*.17]});turned([[-.9,0],[-.9,.13],[.95,.13],[1.02,0]],paint,{centre:[0,-.5,0]})
    })
    // The crane that lifted the shells, and one on its barrow
    bar([-2.15,.32,-.85],[-2.15,2.2,-.85],.055,paint);bar([-2.15,2.15,-.85],[-1.35,2.6,-.3],.045,paint);bar([-1.38,2.58,-.32],[-1.38,1.9,-.32],.012,iron)
    turned([[-.55,0],[-.55,.148],[.2,.15],[.45,.1],[.64,.02],[.64,0]],['#2f3233','iron'],{centre:[-1.7,.66,.75]});box([-1.7,.46,.75],[.9,.07,.3],oak);return .92
  },
  'de-paris':({k,p})=>{
    const {at,box,bar,turned}=k,grey=['#6f7570','paint'],H=3.1,cal=.21
    turned([[0,6.6],[.35,6.6],[.35,0]],earth,{turn:[0,0,Math.PI/2],n:72});k.ring([0,.4,0],5.2,.09,steel,[Math.PI/2,0,0],72)
    // The carriage turns on rollers around a pivot
    for(const s of [-1,1]){p.plate([[5.6,.75],[5.6,1.5],[2.6,2.1],[1.1,H+.35],[-1.1,H+.35],[-3,2.1],[-6.4,1.7],[-6.4,.75]],s*1.05,.14,grey);for(let i=0;i<13;i++)box([-5.8+i*.93,1.15,s*1.14],[.06,.66,.07],grey);bar([0,H,s*.9],[0,H,s*1.4],.34,iron,.34,28);for(const x of [-5,-4.3,4.3,5])bar([x,.72,s*.8],[x,.72,s*1.3],.27,iron,.27,24);box([-3.2,2.25,s*1.75],[5.2,.06,1.1],['#8c7a5a','wood']);for(let i=0;i<5;i++)bar([-5.6+i*1.2,2.25,s*2.25],[-5.6+i*1.2,3.15,s*2.25],.025,iron);for(const y of [2.7,3.15])bar([-5.6,y,s*2.25],[-.8,y,s*2.25],.02,iron)}
    for(const x of [5,2.6,-3,-5.6])box([x,1.15,0],[.5,.7,2.1],grey)
    at([0,H,0],[0,0,.5],()=>{
      const b=-5.2,L=34
      k.slides(.9,()=>{
        p.barrel([[b,0],[b,.62],[b+1.1,.64],[b+1.12,.56],[b+6,.54],[b+6.05,.48],[b+11,.42],[b+16.6,.34],[b+16.7,.27],[b+28,.22],[b+L,.185]],cal,grey,44)
        box([b+.2,0,.0],[.9,1.3,1.5],grey);box([b+.3,.05,.85],[.5,.6,.4],steel)
      })
      box([1.5,-.68,0],[6.4,.34,1.3],grey);for(const s of [-1,1])turned([[-2.6,0],[-2.6,.17],[3.6,.17],[3.8,0]],grey,{centre:[0,-.95,s*.34]})
      // Rods over two posts kept the long tube from bending
      const y=[1.75,1.55];for(const [i,x] of [11.2,17.6].entries()){for(const s of [-1,1])bar([x,.1,s*.3],[x,y[i],s*.12],.05,grey);box([x,y[i],0],[.18,.16,.5],grey);k.ring([x,0,0],.4,.06,grey,[0,Math.PI/2,0])}
      for(const s of [-1,1]){bar([3.4,.45,s*.2],[11.2,y[0],s*.16],.035,iron);bar([11.2,y[0],s*.16],[17.6,y[1],s*.16],.035,iron);bar([17.6,y[1],s*.16],[25.6,.24,s*.08],.035,iron)};k.ring([25.6,0,0],.25,.05,grey,[0,Math.PI/2,0])
    })
    return .16
  },
  'de-flak36':({k,p})=>{
    const {at,box,bar,turned}=k,paint=['#6b7075','paint'],cal=.088,H=1.55
    // A cross of four arms, the two at the sides fold up for the road
    for(const s of [-1,1]){box([s*1.45,.36,0],[2.5,.26,.4],paint);box([0,.34,s*1.45],[.32,.2,2.5],paint);for(const [x,z] of [[s*2.6,0],[0,s*2.65]]){bar([x,0,z],[x,.6,z],.05,iron);turned([[0,.24],[.05,.24],[.07,.08],[.07,0]],iron,{centre:[x,0,z],turn:[0,0,Math.PI/2],n:24});k.ring([x,.62,z],.09,.014,iron,[Math.PI/2,0,0],18)}}
    turned([[.2,.52],[.5,.5],[.56,.36],[1.02,.27],[1.05,.44],[1.14,.44],[1.14,0]],paint,{turn:[0,0,Math.PI/2],n:40})
    for(const s of [-1,1]){p.plate([[.42,1.12],[.24,H+.14],[-.24,H+.14],[-.5,1.3],[-.5,1.12]],s*.33,.06,paint);bar([.2,1.2,s*.44],[.9,1.62,s*.3],.085,paint);k.ring([-.35,1.32,s*.62],.15,.016,iron,[],24);bar([-.35,1.32,s*.36],[-.35,1.32,s*.62],.02,iron);box([-.62,.95,s*.72],[.34,.05,.32],iron);bar([-.62,.94,s*.72],[-.1,.6,s*.35],.025,iron)}
    box([.1,1.35,.58],[.34,.4,.2],paint);turned([[0,.13],[.03,.13],[.03,0]],['#d8d2bd','paint'],{centre:[.1,1.38,.68],turn:[0,-Math.PI/2,0],n:24})
    at([0,H,0],[0,0,.62],()=>{
      k.slides(.8,()=>{
        p.barrel([[-1.05,.13],[-.4,.14],[.9,.135],[.92,.112],[2.1,.098],[2.12,.085],[3.68,.068],[3.7,.074],[3.72,.066]],cal,paint,36)
        box([-1.18,0,0],[.44,.34,.36],paint);box([-1.22,.03,.0],[.2,.24,.4],steel)
      })
      box([.35,-.2,0],[2,.13,.3],paint);turned([[-.75,0],[-.75,.075],[1.35,.075],[1.42,0]],paint,{centre:[0,-.33,0]});turned([[-.7,0],[-.7,.09],[1.15,.09],[1.25,0]],paint,{centre:[0,.235,0]});box([-1.75,-.13,.2],[.9,.03,.24],iron);bar([-1.2,.05,-.2],[-1.35,.3,-.3],.016,iron)
    })
    for(let i=0;i<4;i++){turned([[-.35,0],[-.35,.055],[.12,.055],[.16,.044],[.2,.044],[.42,.012],[.43,0]],['#b08d45','metal'],{centre:[-1.4-i*.14,.35,1.4],turn:[0,0,Math.PI/2],n:16})}
    return 1
  },
  'se-bofors':({k,p})=>{
    const {at,box,bar,turned,loft}=k,paint=['#5f6748','paint'],cal=.04,H=1.35
    for(const s of [-1,1]){box([s*1.15,.62,0],[1.9,.2,.24],paint);box([0,.55,s*.95],[.2,.15,1.7],paint);bar([0,0,s*1.72],[0,.62,s*1.72],.035,iron);bar([s*1.95,0,0],[s*1.95,.7,0],.035,iron);for(const [x,z] of [[0,s*1.72],[s*1.95,0]])turned([[0,.17],[.03,.17],[.05,.05],[.05,0]],iron,{centre:[x,0,z],turn:[0,0,Math.PI/2],n:20});bar([s*1.6,.5,-.8],[s*1.6,.5,.8],.05,iron);for(const q of [-1,1])p.tyre([s*1.6,.46,q*.78],.4,.19,paint)}
    bar([2,.6,0],[3.1,.4,0],.04,paint);k.ring([3.16,.39,0],.06,.018,iron,[Math.PI/2,0,0])
    turned([[.55,.46],[.78,.46],[.8,.4],[.96,.4],[.96,0]],paint,{turn:[0,0,Math.PI/2],n:40});box([-.35,.98,0],[1.1,.05,1.5],paint)
    for(const s of [-1,1]){p.plate([[.35,.95],[.2,H+.12],[-.2,H+.12],[-.45,.95]],s*.24,.05,paint);box([-.05,1.02,s*.72],[.3,.05,.3],iron);bar([-.2,1,s*.72],[-.24,1.36,s*.72],.02,iron);k.ring([.3,1.3,s*.56],.11,.014,iron,[0,Math.PI/2,0],20);bar([.3,1.3,s*.56],[.1,1.25,s*.26],.018,iron)}
    at([0,H,0],[0,0,.7],()=>{
      k.slides(.2,()=>{p.barrel([[-.35,.07],[.25,.075],[.27,.05],[1.1,.042],[1.12,.036],[1.86,.032],[1.88,.036],[1.95,.036],[2.12,.075]],cal,paint,28,'burst');for(let i=0;i<20;i++)k.ring([.3+i*.024,0,0],.055,.006,iron,[0,Math.PI/2,0],16)})
      box([-.55,.02,0],[.72,.26,.22],paint);box([-.5,.27,-.02],[.24,.36,.13],paint);for(let i=0;i<4;i++)turned([[-.16,0],[-.16,.024],[.06,.024],[.09,.019],[.16,.004],[.16,0]],['#b08d45','metal'],{centre:[-.5,.5+i*.055,0],n:10});turned([[.05,0],[.05,.045],[.85,.045],[.87,0]],paint,{centre:[0,-.1,0]});box([-.95,-.05,0],[.2,.14,.16],iron)
    })
    bar([-.05,1.45,-.5],[.35,1.75,-.5],.014,iron);k.ring([.37,1.77,-.5],.1,.007,iron,[0,Math.PI/2,.7],24);bar([-.05,1.45,.5],[.35,1.75,.5],.014,iron);k.ring([.37,1.77,.5],.1,.007,iron,[0,Math.PI/2,.7],24)
    return 1.3
  },
  'ru-katyusha':({k,p})=>{
    const {at,box,bar,turned,loft}=k,green=['#5c6a44','paint'],glass=['#2d3a40','metal']
    for(const s of [-1,1]){box([-.1,.82,s*.42],[5.9,.16,.08],iron);p.tyre([2.05,.47,s*.84],.47,.22,green);for(const x of [-1.05,-2.15])for(const d of [0,.25])p.tyre([x,.47,s*(.72+d)],.47,.21,green)
      loft([[2.72,.6],[2.6,.92],[2.05,1.02],[1.5,.9],[1.15,.62],[.5,.6]].map(([x,y])=>[[x,y,s*.6],[x,y,s*1.06],[x,y+.035,s*1.06],[x,y+.035,s*.6]]),green)
      turned([[0,0],[0,.12],[.09,.12],[.12,0]],['#c9ccc4','metal'],{centre:[2.62,1.12,s*.62],n:20});box([.2,.55,s*1.04],[1,.05,.24],iron)}
    for(const x of [2.05,-1.05,-2.15])bar([x,.47,-.8],[x,.47,.8],.06,iron)
    // Bonnet and cab of the ZIS-6 lorry
    loft([[1.2,1.5,.52],[2.55,1.4,.4]].map(([x,y,w])=>[[x,.86,-w],[x,y-.1,-w],[x,y,-w*.7],[x,y,w*.7],[x,y-.1,w],[x,.86,w]]),green);box([2.58,1.1,0],[.05,.52,.7],iron);for(let i=0;i<9;i++)box([2.61,1.1,-.3+i*.075],[.03,.48,.02],steel);box([2.85,.68,0],[.07,.16,1.7],green);for(const s of [-1,1])for(let i=0;i<8;i++)box([1.5+i*.09,1.15,s*(.5-i*.007)],[.03,.28,.02],iron)
    loft([[.86,.0,.24],[1.5,0,.24],[2.02,.0,.36]].map(([y,,x])=>[[x-.24+.0,y,-.85],[1.22-(y>1.6?.14:0),y,-.85],[1.22-(y>1.6?.14:0),y,.85],[x-.24,y,.85]]),green);box([.62,2.05,0],[1.15,.07,1.74],green)
    for(const s of [-1,1]){box([.68,1.72,s*.855],[.62,.4,.02],glass);bar([.3,1.4,s*.87],[.42,1.4,s*.87],.015,steel)}box([1.17,1.74,0],[.06,.38,1.4],glass,[0,0,.2])
    // Frame and rails: a rocket above and one below each of the eight rails
    for(const s of [-1,1]){box([-1.6,1.02,s*.5],[2.6,.1,.1],green);bar([-2.4,1.05,s*.5],[-2.1,1.62,s*.5],.05,green);bar([-.7,1.05,s*.5],[-.55,2.25,s*.5],.045,green);bar([-1.4,1.05,s*.5],[-.6,2.2,s*.5],.035,green)}box([-2.2,1.35,0],[.2,.5,.9],green)
    at([-2.2,1.62,0],[0,0,.36],()=>{
      for(const x of [.1,1.7,3.4])box([x,0,0],[.09,.1,2.15],green)
      for(let i=0;i<8;i++){const z=-.98+i*.28;box([1.9,.13,z],[5,.13,.025],green);for(const y of [.06,.2])box([1.9,y,z],[5,.018,.07],green)
        for(const y of [.29,-.03])at([.25,y,z],[],()=>k.flies(()=>{k.muzzle([1.46,0,0],.132,'rocket');turned([[-.05,0],[-.05,.05],[.95,.052],[1,.066],[1.25,.066],[1.4,.04],[1.46,0]],['#69705a','paint'],{n:14});for(const a of [.785,2.356])box([.06,0,0],[.2,.004,.3],['#69705a','paint'],[a,0,0])}))}
    })
    return .85
  }
}
function loftWedge(k,x){k.loft([[x-.25,.02],[x+.35,.13]].map(([q,h])=>[[q,.66,-.13],[q,.66+h,-.13],[q,.66+h,.13],[q,.66,.13]]),oak)}
/** form draws a gun or engine with a form of its own. */
export function buildGreatGun(form){const k=landKit();return k.made(form({k,p:parts(k)}))}
