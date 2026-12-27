import {landKit} from './kit.js'
import {gunKit} from './gunKit.js'

// Guns that need a form of their own: the first ones, bombards, ship guns, mortars, the heaviest guns, anti-aircraft guns and rockets. All measures in metres, the calibre is the first number of each barrel.
const iron=['#2b2b2c','iron'],steel=['#7b8085','metal'],bronze=['#a97b3c','metal'],old=['#80704a','iron'],black=['#14130f','iron'],rubber=['#23231f','rubber'],oak=['#8a6540','wood'],dark=['#5b4128','wood'],stone=['#a9a498','paint'],rope=['#c4ad7c','fur'],earth=['#8b8b84','paint']
export const looks={iron,steel,bronze,old,black,rubber,oak,dark,stone,rope,earth}
const brass=['#b3924a','metal']
/** The parts that several of these guns share. kit holds those of gunKit.js. */
export function parts(k){
  const {at,bar,ball}=k,kit=gunKit(k,iron),{crisp,sheet,hex}=kit
  return {
    kit,
    /** A smooth or stepped barrel along x with an open mouth. rows run from the breech to the muzzle at x; every corner stays sharp. */
    barrel(rows,cal,look,n=44,kind,grooves=0){const m=rows.at(-1)[0];k.muzzle([m,0,0],cal,kind);crisp([...rows,[m,cal*.53]],look,{n});kit.bore(m,cal,look,{grooves:cal<.03?0:grooves,deep:1.4,edge:.06})},
    wheel(p,r,look,{n=12,s=1,rim=.05,hub=.1,tyre=iron}={}){
      const free=!(r>.3&&Math.abs(p[1]-r)<.15)
      if(r>.3)kit.wheel(p,s,look[1]==='wood'?{kind:'cart',r,n,w:rim*1.5,look,strakes:true,bands:tyre,free}:{kind:'wood',r,n,w:rim*1.4,look,tyre,free})
      else at(p,[0,-s*Math.PI/2,0],()=>{const w=rim*.9;crisp([[-w,0],[-w,r*.94],[-w*.8,r],[w*.8,r],[w,r*.94],[w,r*.8],[w*.6,r*.76],[w*.6,hub*1.3],[w*1.5,hub],[w*1.5,hub*.5],[w*2,hub*.45],[w*2,0]],look,{n:32});if(look[1]==='wood')crisp([[w*.55,r*.8],[w*1.08,r*.8],[w*1.08,r*.7],[w*.55,r*.7]],tyre,{n:32});kit.crown(w*(look[1]==='wood'?1.08:.6),r*.75,6,r*.045,tyre)})
    },
    /** A wheel with a rubber tyre and a disc, or with a solid one. */
    tyre(p,r,w,look,o={}){kit.wheel(p,p[2]<0?-1:1,{kind:'air',r,w,n:6,size:.07,tread:'rib',look,free:true,...o})},
    /** Balls in a small heap. */
    pile(x,z,r,look,rows=3){k.stays(()=>{for(let l=0;l<rows;l++)for(let i=0;i<rows-l;i++)for(let j=0;j<rows-l;j++)ball([x+(2*i+l)*r,r+l*r*1.42,z+(2*j+l)*r],r,look,{n:r>.15?28:18})})},
    /** A plank or plate given as an outline in x and y, with its place and thickness in z. */
    plate(outline,z,t,look,holes){at([0,0,z-t/2],[],()=>sheet(outline,t,look,holes))},
    rivets(from,to,n,look=iron,r=.014){for(let i=0;i<n;i++){const f=n>1?i/(n-1):0;ball(from.map((a,m)=>a+(to[m]-a)*f),r,look,{n:8})}},
    /** A block of few triangles, for what is small and often. */
    block:kit.brick,
    /** Iron band over a beam that is w thick, from y0 up to y1 on side s, held by nails. */
    strap(x,y0,y1,z,s,w=.05,look=iron){this.block([x,(y0+y1)/2,z+s*.004],[w,y1-y0,.008],look);for(const q of [.15,.85])hex([x,y0+(y1-y0)*q,z+s*.008],[0,0,s],w*.28,look)},
    /** Railing along x at one side: posts with two bars. */
    railing(x0,x1,y,z,n,h=.95,r=.018){for(let i=0;i<n;i++)bar([x0+(x1-x0)*i/(n-1),y,z],[x0+(x1-x0)*i/(n-1),y+h,z],r,iron,r,8);for(const q of [.5,1])bar([x0,y+h*q,z],[x1,y+h*q,z],r*.8,iron,r*.8,8)},
    /** Seat with a back, facing forward. */
    seat([x,y,z],from,look=iron){kit.seat([x,y,z],from,look);k.tube([[x-.13,y,z-.09],[x-.2,y+.24,z-.1],[x-.2,y+.24,z+.1],[x-.13,y,z+.09]],[.01,.01,.01,.01],look,{n:6});k.pad([x-.205,y+.21,z],[.025,.13,.24],['#4a3626','leather'],[],.01)}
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
    const {at,box,bar,tube,ring}=k,{hex,rivets,crisp,rounded,sheet}=p.kit,cal=.163,L=2.9,b=-1.25,yellow=['#b98a3a','paint']
    deck(k,p,-2.4,1.62,1.08);side(k,p,1.42,1.06,.62,1.4,1.85,.43)
    k.slides(.55,()=>{
      at([0,.92,0],[0,0,.03],()=>{
        p.barrel([[b-.34,0],[b-.33,.05],[b-.29,.085],[b-.24,.095],[b-.19,.085],[b-.15,.06],[b-.12,.06],[b-.09,.09],[b-.06,.17],[b-.04,.225],[b-.02,.25],[b,.25],[b,.275],[b+.06,.275],[b+.06,.262],[b+.085,.255],[b+.34,.248],[b+.34,.256],[b+.37,.256],[b+.37,.247],[b+.8,.236],[b+.8,.248],[b+.84,.248],[b+.84,.224],[b+1.45,.2],[b+1.45,.212],[b+1.49,.212],[b+1.49,.186],[b+1.95,.166],[b+1.95,.174],[b+1.98,.174],[b+1.98,.165],[L+b-.32,.145],[L+b-.32,.158],[L+b-.28,.158],[L+b-.28,.144],[L+b-.2,.152],[L+b-.1,.185],[L+b-.07,.19],[L+b-.07,.2],[L+b-.03,.2],[L+b-.01,.18],[L+b,.17]],cal,iron,48)
        bar([0,-.05,-.42],[0,-.05,.42],.082,iron,.082,24);for(const s of [-1,1])crisp([[.21,.11],[.24,.11],[.24,.082]],iron,{centre:[0,-.05,0],turn:[0,-s*Math.PI/2,0],n:24})
        // Loop for the breeching rope on the cascabel, vent field with the flintlock and its lanyard, number of the gun
        ring([b-.24,.13,0],.07,.024,iron,[0,Math.PI/2,0],24);p.block([b+.17,.258,0],[.2,.014,.09],iron)
        p.block([b+.16,.275,.075],[.13,.05,.02],brass);k.pad([b+.12,.32,.08],[.05,.06,.022],brass,[0,0,.5],.008);tube([[b+.18,.29,.08],[b+.21,.34,.08],[b+.16,.37,.08]],[.012,.01,.007],iron,{n:7});p.block([b+.165,.375,.08],[.03,.012,.016],stone);tube([[b+.1,.3,.08],[b-.1,.2,.12],[b-.45,-.02,.16],[b-.62,-.3,.18]],[.006,.006,.006,.006],rope,{n:6,steps:4});bar([b-.62,-.32,.13],[b-.62,-.3,.23],.011,oak,.011,8)
      })
      for(const s of [-1,1]){
        p.plate([[.62,.32],[.62,.62],[.58,.66],[.32,.72],[.3,.86],[.1,.86],[.085,.82],[.05,.8],[0,.79],[-.05,.8],[-.085,.82],[-.1,.86],[-.14,.86],[-.2,.74],[-.46,.74],[-.52,.7],[-.55,.6],[-.8,.6],[-.86,.56],[-.9,.46],[-1.14,.46],[-1.2,.42],[-1.2,.26],[-.6,.26],[-.52,.33],[-.4,.36],[-.1,.36],[.05,.32]],s*.33,.13,yellow)
        // Square over the trunnion with its keys, bolts that go down through the cheek, ring bolts for the tackles
        tube([[.27,.865,s*.33],[.1,.875,s*.33],[.075,.95,s*.33],[0,.985,s*.33],[-.075,.95,s*.33],[-.1,.875,s*.33],[-.2,.865,s*.33]],Array(7).fill(.018),iron,{n:8,steps:3,across:[0,0,1]});for(const x of [.2,-.15])bar([x,.86,s*.33],[x,.93,s*.33],.018,iron,.014,8)
        for(const [x,y] of [[.52,.69],[.36,.74],[-.32,.75],[-.68,.61],[-1.02,.47]])hex([x,y-.01,s*.33],[0,1,0],.026,iron,.016);for(const [x,y] of [[.5,.42],[.12,.62],[-.3,.5],[-.78,.44]]){hex([x,y,s*.395],[0,0,s],.022,iron,.014)}
        for(const [x,y] of [[-.55,.45],[.3,.5],[-1.08,.36]]){ring([x,y-.045,s*.425],.05,.012,iron,[],22);bar([x,y,s*.39],[x,y,s*.43],.014,iron,.014,8)}
        // Trucks of elm with an iron band and a wooden pin
        for(const [x,r] of [[.38,.24],[-.95,.2]])at([x,r+.06,s*.53],[0,-s*Math.PI/2,0],()=>{crisp([[-.07,0],[-.07,r*.97],[-.062,r],[.062,r],[.07,r*.97],[.07,r*.3],[.07,0]],['#7a4a2c','wood'],{n:36});crisp([[.066,r*.8],[.074,r*.8],[.074,r*.72],[.066,r*.72]],iron,{n:36});crisp([[.06,.075],[.13,.07],[.13,0]],oak,{n:20});bar([.105,-.12,0],[.105,.12,0],.012,iron,.012,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;hex([.07,Math.cos(a)*r*.5,Math.sin(a)*r*.5],[1,0,0],.012,iron)}})
      }
      for(const [x,y] of [[.38,.3],[-.95,.26]])box([x,y,0],[.2,.2,.96],yellow);box([.05,.42,0],[.12,.14,.6],yellow);bar([-.3,.5,-.42],[-.3,.5,.42],.018,iron);bar([-.72,.46,-.42],[-.72,.46,.42],.018,iron)
      // Stool bed with the quoin that sets the height
      box([-.62,.62,0],[.85,.05,.44],oak);k.loft([[-1.05,.03],[-.45,.135]].map(([q,h])=>[[q,.645,-.12],[q,.645+h,-.12],[q,.645+h,.12],[q,.645,.12]]),oak);crisp([[-.14,0],[-.13,.03],[-.09,.034],[-.05,.018],[0,.018]],oak,{centre:[-1.05,.66,0],n:14})
    })
    // The breeching rope that stops the recoil, and the tackles: two ropes between a double and a single block
    tube([[1.24,.92,-.78],[1.1,.72,-.74],[.5,.45,-.62],[-.7,.55,-.5],[-1.42,.94,-.14],[-1.5,1.03,0],[-1.42,.94,.14],[-.7,.55,.5],[.5,.45,.62],[1.12,.5,.76],[1.24,.52,.78]],Array(11).fill(.032),rope,{n:10,steps:6,across:[0,1,0]})
    for(const s of [-1,1]){const y=s<0?.92:.52;ring([1.24,y-.04,s*.78],.075,.017,iron,[0,.0,0],22);bar([1.24,y,s*.78],[1.31,y,s*.78],.024,iron)
      for(const [o,e] of [[.03,0],[0,.02],[-.03,-.01]])bar([1.08,.44+o,s*(.8+e)],[-.33,.45+o,s*(.52+e)],.0095,rope,.0095,7);for(const [x,z] of [[1.12,.8],[-.38,.5]]){k.ball([x,.44,s*z],[.085,.062,.042],oak,{n:14});crisp([[-.012,.056],[-.012,.063],[.012,.063],[.012,.056]],iron,{centre:[x,.44,s*z],n:18});tube([[x+(x>0?.08:-.08),.44,s*z],[x+(x>0?.14:-.13),.46,s*(z+.0)],[x+(x>0?.17:-.16),.43,s*(z-.01)]],[.011,.011,.008],iron,{n:6})}
      tube([[1.08,.4,s*.82],[.4,.2,s*.86],[-.1,.08,s*.94],[-.5,.075,s*.9],[-.45,.075,s*.78],[-.15,.078,s*.8]],[.0095,.0095,.0095,.0095,.0095,.0095],rope,{n:6,steps:5,across:[0,1,0]})}
    // Shot in its rack, rammer and sponge, handspike, bucket, a cartridge box
    box([-1.6,.1,.84],[1.0,.08,.2],oak);for(let i=0;i<5;i++)k.ball([-2+i*.195,.19,.84],cal/2,iron,{n:20})
    bar([-2.3,.1,-.72],[.75,.1,-.82],.02,oak,.02,10);bar([.75,.1,-.82],[1.0,.1,-.828],.074,['#c9bfa5','fur'],.07,18);bar([-2.35,.1,-.9],[.5,.1,-.95],.02,oak,.02,10);bar([.5,.1,-.95],[.64,.1,-.953],.072,oak,.072,18)
    k.loft([[0,.02],[.8,.035],[1.3,.05],[1.5,.03]].map(([d,w])=>[[-2.2+d,.08-w*.4,.5-w],[-2.2+d,.08-w*.4,.5+w],[-2.2+d,.08+w,.5+w],[-2.2+d,.08+w,.5-w]]),oak);bucket(k,p,[-2.05,.06,-.4]);return 1.45
  },
  'gb-carronade':({k,p})=>{
    const {at,box,bar,tube,ring}=k,{hex,rivets,crisp}=p.kit,cal=.203,yellow=['#b98a3a','paint'],b=-.8
    deck(k,p,-1.75,1.4,1.0);side(k,p,1.17,.98,.52,1.2,1.5,.4)
    k.slides(.45,()=>{
      at([0,.8,0],[0,0,.05],()=>{
        p.barrel([[b-.13,0],[b-.13,.06],[b-.07,.075],[b-.05,.15],[b-.02,.195],[b,.2],[b,.215],[b+.06,.215],[b+.06,.202],[b+.09,.198],[b+.6,.19],[b+.6,.2],[b+.65,.2],[b+.65,.178],[b+1.2,.157],[b+1.2,.168],[b+1.24,.168],[b+1.24,.155],[b+1.42,.151],[b+1.42,.162],[b+1.47,.162],[b+1.47,.15],[b+1.58,.142]],cal,iron,48)
        // Breeching ring, elevating screw through the cascabel, sight, flintlock
        ring([b-.02,.255,0],.062,.022,iron,[0,Math.PI/2,0],24);p.block([b+.36,.215,0],[.03,.07,.018],iron);p.block([b+1.3,.17,0],[.03,.04,.016],iron);crisp([[-.09,.06],[-.09,.085],[.05,.085],[.05,.06]],iron,{centre:[b-.17,0,0],turn:[0,0,Math.PI/2],n:22})
        p.block([b+.17,.22,.05],[.12,.045,.018],brass);tube([[b+.18,.24,.05],[b+.21,.29,.05],[b+.16,.31,.05]],[.012,.01,.007],iron,{n:7})
        // The lug below, held by a bolt between two eyes
        at([0,0,-.05],[],()=>p.kit.sheet([[b+.26,-.17],[b+.6,-.17],[b+.5,-.29],[b+.36,-.29]],.1,iron))
      })
      for(const s of [-1,1]){at([0,0,s*.1-.035],[],()=>p.kit.sheet([[-.66,.52],[-.26,.52],[-.35,.65],[-.46,.66],[-.57,.65]],.07,iron));hex([-.4,.575,s*.135],[0,0,s],.04,iron,.03)}p.block([-.42,.515,0],[.6,.03,.36],iron);for(const x of [-.66,-.18])for(const s of [-1,1])hex([x,.53,s*.14],[0,1,0],.022,iron)
      k.pad([-.35,.43,0],[1.5,.15,.42],yellow,[],.02);for(const x of [-.98,.28])for(const s of [-1,1])p.strap(x,.37,.49,s*.21,s,.06)
      const n=12;crisp([[.5,0],[.5,.05],[.53,.05],...Array.from({length:n},(_,i)=>[[.54+i*.03,.026],[.555+i*.03,.034]]).flat(),[.93,.03],[.95,.03],[.95,0]],iron,{centre:[-.97,0,0],turn:[0,0,Math.PI/2],n:18});for(const a of [0,Math.PI/2])bar([-.97-Math.cos(a)*.14,.96,-Math.sin(a)*.14],[-.97+Math.cos(a)*.14,.96,Math.sin(a)*.14],.014,iron,.014,10)
    })
    // The slide with its slot turns on a bolt at the ship's side; trucks behind run across the deck
    for(const s of [-1,1]){k.pad([-.25,.26,s*.2],[2.05,.16,.22],yellow,[],.02);rivets([-1.15,.26,s*.31],[.7,.26,s*.31],[0,0,s],.3,.018,iron);for(const x of [-1.05,-.2,.62])p.strap(x,.18,.34,s*.31,s,.05);ring([-.75,.2,s*.35],.05,.012,iron,[],20)}
    for(const x of [.72,-1.2])k.pad([x,.26,0],[.14,.17,.44],yellow,[],.02);bar([.72,.06,0],[.72,.4,0],.045,iron,.045,18);hex([.72,.4,0],[0,1,0],.06,iron,.04);k.pad([.93,.26,0],[.3,.06,.18],iron,[],.015)
    for(const s of [-1,1])at([-1.12,.14,s*.18],[0,-Math.PI/2,.0],()=>{});for(const s of [-1,1])at([-1.1,.13,s*.2],[],()=>{crisp([[-.045,0],[-.045,.07],[.045,.07],[.045,0]],iron,{n:26});box([0,.05,.0],[.16,.03,.05],iron)})
    tube([[1.0,.84,-.72],[.88,.68,-.68],[.2,.68,-.45],[-.72,.98,-.13],[-.85,1.03,0],[-.72,.98,.13],[.2,.6,.45],[.9,.46,.68],[1.0,.45,.72]],Array(9).fill(.028),rope,{n:10,steps:6,across:[0,1,0]});for(const s of [-1,1]){const y=s<0?.84:.45;ring([1.0,y-.04,s*.72],.07,.016,iron,[],22);bar([1.0,y,s*.72],[1.07,y,s*.72],.022,iron)}
    box([-1.05,.1,.76],[.95,.08,.24],oak);for(let i=0;i<4;i++)k.ball([-1.38+i*.225,.21,.76],cal/2,iron,{n:22});bucket(k,p,[-1.5,.06,-.6]);bar([-1.6,.1,-.82],[.5,.1,-.85],.02,oak,.02,10);bar([.5,.1,-.85],[.72,.1,-.853],.09,['#c9bfa5','fur'],.085,18);return 1.9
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
}
/** Planks of a ship's deck from x0 to x1, w to each side, with nails and dark seams. */
function deck(k,p,x0,x1,w){const n=Math.round(w*2/.2),q=w*2/n;p.block([(x0+x1)/2,.024,0],[x1-x0,.04,w*2],black);for(let i=0;i<n;i++){const z=-w+q*(i+.5),j=x0+(x1-x0)*(.3+(i*7%5)*.1);for(const [a,b] of [[x0,j],[j+.008,x1]]){p.block([(a+b)/2,.045,z],[b-a,.03,q-.01],i%2?['#a08258','wood']:['#977a52','wood']);for(const x of [a+.05,b-.05])for(const s of [-1,1])p.kit.hex([x,.06,z+s*q*.28],[0,1,0],.008,oak,.001)}}}
/** The side of a wooden ship at x with a gun port from y0 to y1, port wide to each side; cut down on the right so that the gun can be seen. Planks inside and outside, ribs between them. */
function side(k,p,x,w,y0,y1,top,port){
  const ochre=['#c9a24a','paint'],tar=['#2b2622','paint'],h=(y1-y0)/4,row=(y,z0,z1,out,look)=>p.block([x+(out?.13:-.13),y+h/2,(z0+z1)/2],[.07,h-.008,z1-z0],look)
  for(let y=y1;y+h*.5<top;y+=h)for(const out of [0,1])row(y,-w,port+.1,out,out?tar:ochre)
  for(let y=y1-h;y>-.02;y-=h)for(const out of [0,1]){row(y,-w,y<y0-.01?w:-port,out,out&&y<y0-h*1.5?tar:ochre)}
  // Ribs, and the frame of the port
  for(const z of [-w+.09,-w+.33])p.block([x,top/2,z],[.19,top-.04,.16],oak);for(const z of [w-.09,w-.35,.15,-.15])p.block([x,y0/2-.02,z],[.19,y0-.05,.16],oak)
  for(const s of [-1,1])p.block([x,s<0?(y0+y1)/2:y0-.03,s*(port+.05)],[.2,s<0?y1-y0:.06,.1],['#8e2f22','paint']);p.block([x,y0-.03,0],[.31,.06,port*2],['#8e2f22','paint']);p.block([x,y1+.03,0],[.3,.06,port*2+.2],['#8e2f22','paint'])
  // The lid, held open by a rope
  k.at([x+.18,y1+.03,0],[0,0,.32],()=>{const l=y1-y0-.04;for(let i=0;i<3;i++)p.block([l*(i+.5)/3+.02,0,0],[l/3-.008,.05,port*2-.03],ochre);p.block([l/2+.02,-.036,0],[l,.022,port*2-.06],['#8e2f22','paint']);for(const s of [-1,1]){p.block([l*.42,.032,s*port*.6],[l*.84,.012,.05],iron);for(const q of [.15,.45,.75])p.kit.hex([l*q,.038,s*port*.6],[0,1,0],.012,iron);k.ring([l*.86,.06,s*port*.6],.03,.008,iron,[Math.PI/2,0,0],14)}})
  for(const s of [-1,1])k.bar([x+.18+(y1-y0)*.8,y1+.32,s*port*.6],[x+.165,Math.min(top-.03,y1+.52),s*port*.5],.009,rope,.009,7)
}
/** A bucket of staves with hoops and a rope as its handle. */
function bucket({at,ring,tube},p,[x,y,z]){at([x,y,z],[],()=>{const t=[0,0,Math.PI/2];p.kit.crisp([[0,0],[0,.12],[.27,.15],[.27,.135],[.05,.11],[.05,0]],oak,{turn:t,n:22});for(const h of [.05,.21])ring([0,h,0],.121+h*.11,.009,iron,[Math.PI/2,0,0],26);p.kit.crisp([[.2,0],[.2,.13]],['#4d6166','metal'],{turn:t,n:22});tube([[0,.26,-.145],[0,.4,-.1],[0,.44,0],[0,.4,.1],[0,.26,.145]],[.009,.009,.009,.009,.009],rope,{n:6,across:[1,0,0]})})}
/** form draws a gun or engine with a form of its own. */
export function buildGreatGun(form){const k=landKit();return k.made(form({k,p:parts(k)}))}
