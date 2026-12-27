import {landKit} from './kit.js'
import {gunKit} from './gunKit.js'
import {named} from '../partMarks.js'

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
    barrel:named('barrel',(rows,cal,look,n=44,kind,grooves=0)=>{const m=rows.at(-1)[0];k.muzzle([m,0,0],cal,kind);crisp([...rows,[m,cal*.53]],look,{n});kit.bore(m,cal,look,{grooves:cal<.03?0:grooves,deep:1.4,edge:.06})}),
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
    const {at,bar,ring}=k,{crisp,hex}=p.kit
    at([0,.16,0],[0,0,.06],()=>{
      p.barrel([[-.17,.0165],[-.17,.0235],[-.166,.025],[-.157,.025],[-.153,.0205],[-.07,.02],[-.062,.026],[-.045,.033],[-.028,.0345],[-.012,.033],[.004,.026],[.012,.021],[.16,.019],[.162,.0235],[.17,.0235]],.0254,old,52)
      // Cast rings, worn by the centuries, and the touch hole
      for(const x of [-.075,.012,.05,.09,.13])crisp([[x-.004,.0185],[x-.003,.0225],[x+.003,.0225],[x+.004,.0185]],old,{n:44});for(const x of [-.115,-.16])ring([x,0,0],.0208,.0018,old,[0,Math.PI/2,0],40);crisp([[0,.0065],[.0015,.006],[.0015,.0035]],old,{centre:[-.03,.0338,0],turn:[0,0,Math.PI/2],n:16});crisp([[.0,.0036],[.0012,0]],black,{centre:[-.03,.034,0],turn:[0,0,Math.PI/2],n:12})
      bar([-.155,0,0],[-.85,0,0],.0165,oak,.0175,24);for(let i=0;i<8;i++)ring([-.182-i*.0055,0,0],.0172,.0028,rope,[0,Math.PI/2,0],28);crisp([[-.862,0],[-.862,.012],[-.856,.0185],[-.82,.0185],[-.82,.017]],iron,{n:24});k.tube([[-.0305,.034,0],[-.034,.045,.002],[-.045,.052,.006],[-.052,.066,.004]],[.0016,.0016,.0014,.0012],rope,{n:6})
    })
    // Two rests hold it up, pegged into a board
    for(const x of [.06,-.6]){k.pad([x,.045,0],[.05,.09,.1],dark,[],.006);for(const s of [-1,1])k.pad([x,.11+(x>0?.03:-.012),s*.034],[.04,.075,.018],dark,[],.005);for(const s of [-1,1])hex([x,.06,s*.05],[0,0,s],.006,oak,.002)}k.pad([-.27,.006,0],[.86,.02,.16],['#4a3524','wood'],[],.005)
    return 7
  },
  'se-loshult':({k,p})=>{
    const {at,bar,loft,tube}=k,{crisp,hex}=p.kit
    const arrow=()=>{bar([.0,0,0],[.27,0,0],.009,oak,.0085,14);loft([[.255,.011,.011],[.275,.012,.012],[.285,.03,.007],[.37,.001,.001]].map(([x,z,y])=>[[x,0,-z],[x,y,0],[x,0,z],[x,-y,0]]),iron);for(let i=0;i<6;i++)k.ring([.004+i*.006,0,0],.0095,.0018,rope,[0,Math.PI/2,0],14)}
    at([0,.17,0],[0,0,.05],()=>{
      p.barrel([[-.15,0],[-.149,.022],[-.142,.045],[-.128,.055],[-.11,.06],[-.09,.0605],[-.07,.058],[-.035,.044],[-.005,.034],[.03,.03],[.09,.031],[.125,.036],[.14,.043],[.147,.0445],[.15,.043]],.036,old,56)
      crisp([[0,.009],[.002,.0085],[.002,.0045]],old,{centre:[-.1,.0595,0],turn:[0,0,Math.PI/2],n:18});crisp([[0,.0045],[.0015,0]],black,{centre:[-.1,.06,0],turn:[0,0,Math.PI/2],n:12})
      // An arrow with an iron head and brass feathers, as in the picture of 1326
      at([.1,0,0],[],arrow)
    })
    for(let i=0;i<2;i++)k.pad([0,.025+i*.05,0],[.42,.048,.16],i?oak:['#7c5a38','wood'],[],.006);for(const x of [-.11,.08])for(const s of [-1,1])k.pad([x,.12,s*.055],[.05,.07,.03],oak,[],.006);for(const x of [-.18,.18])for(const s of [-1,1])p.strap(x,.006,.094,s*.08,s,.02)
    for(const s of [-1,1])tube([[-.02,.1,s*.07],[-.02,.17,s*.062],[-.02,.205,s*.045],[-.02,.219,s*.02],[-.02,.221,0]],Array(5).fill(.0055),iron,{n:8});for(const s of [-1,1])hex([-.02,.1,s*.075],[0,1,0],.01,iron,.006)
    for(const i of [0,1])at([-.12,.014,.15+i*.05],[0,-.05,0],()=>{arrow();for(const a of [0,2.1,-2.1])at([.05,0,0],[a,0,0],()=>loft([[-.02,.028],[.05,.012]].map(([x,h])=>[[x,.008,-.0008],[x,.008,.0008],[x,h,.0008],[x,h,-.0008]]),brass))});return 9
  },
  'mons-meg':({k,p})=>{
    const {at,box,bar,ring}=k,{crisp,hex,rivets}=p.kit,L=4.04,cal=.495,b=-1.95,wood=['#4a3c30','wood']
    at([0,1.22,0],[0,0,.05],()=>{
      // Powder chamber behind, in front the barrel of long iron staves held by hoops; sockets for the levers that screwed both together
      p.barrel([[b,0],[b,.24],[b+.03,.27],[b+.06,.3],[b+.14,.3],[b+.14,.262],[b+1.06,.258],[b+1.06,.31],[b+1.2,.31],[b+1.2,.36],[b+1.32,.4],[L+b-.3,.36],[L+b-.3,.42],[L+b-.24,.43],[L+b-.1,.42],[L+b-.08,.4],[L+b,.38]],cal,iron,56)
      for(let i=0;i<9;i++)crisp([[b+.17+i*.1,.255],[b+.175+i*.1,.268],[b+.185+i*.1,.272],[b+.255+i*.1,.272],[b+.262+i*.1,.268],[b+.266+i*.1,.255]],iron,{n:44})
      // The hoops lie close together, a few stand out
      for(let i=0;i<24;i++){const x=b+1.33+i*.1,r=.4-i*.0016,q=i%6===1?.034:.011;crisp([[x+.002,r-.01],[x+.006,r+q-.004],[x+.014,r+q],[x+.084,r+q],[x+.092,r+q-.004],[x+.096,r-.01]],iron,{n:52})}
      for(const x of [b+.1,b+1.13])for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=x<b+1?.3:.315;p.block([x,Math.cos(a)*r,Math.sin(a)*r],[.06,.03,.07],black,[a,0,0])}hex([b+.95,.27,0],[0,1,0],.02,black,.004)
    })
    // The carriage of dark oak on four low wheels, as it stands in Edinburgh, bound with iron
    for(const s of [-1,1]){
      p.plate([[1.3,.42],[1.3,1.0],[1.22,1.08],[.9,1.1],[.82,1.02],[-.9,.96],[-1.0,1.02],[-1.5,1.0],[-1.72,.86],[-1.72,.42]],s*.46,.16,wood);for(const [x,y1] of [[1.12,1.07],[.1,.98],[-.62,.96],[-1.58,.92]])p.strap(x,.43,y1,s*.54,s,.08);for(const y of [.5,.9])p.block([-.2,y,s*.545],[2.96,.05,.012],iron);rivets([1.2,.5,s*.55],[-1.6,.5,s*.55],[0,0,s],.2,.018,iron);rivets([1.2,.9,s*.55],[-1.6,.9,s*.55],[0,0,s],.2,.018,iron)
      for(const [x,r] of [[.72,.42],[-1.1,.36]]){p.kit.wheel([x,r,s*.72],s,{kind:'cart',r,n:8,w:.13,look:wood,strakes:true});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;hex([x+Math.cos(a)*r*.82,r+Math.sin(a)*r*.82,s*.79],[0,0,s],.016,iron)}}
      ring([-.2,.7,s*.56],.07,.016,iron,[],22);bar([-.2,.77,s*.5],[-.2,.77,s*.59],.02,iron,.02,8)
    }
    for(const x of [1.15,.1,-.75,-1.55])k.pad([x,.62,0],[.2,.3,.8],wood,[],.02);for(const [x,r] of [[.72,.42],[-1.1,.36]]){bar([x,r,-.86],[x,r,.86],.05,iron,.05,20);k.pad([x,r+.05,0],[.2,.16,1.0],wood,[],.02)}
    p.pile(1.0,1.4,cal*.49,stone,2);return .95
  },
  'bu-bombard':({k,p})=>{
    const {at,box,bar,ring,tube}=k,{crisp,hex}=p.kit,L=2.73,cal=.345,b=-1.45
    at([0,.62,0],[0,0,.07],()=>{
      p.barrel([[b,0],[b,.17],[b+.02,.2],[b+.08,.2],[b+.09,.17],[b+.82,.17],[b+.86,.22],[b+.94,.27],[L+b-.16,.25],[L+b-.16,.3],[L+b-.03,.3],[L+b,.27]],cal,iron,48)
      for(let i=0;i<8;i++){const x=b+.11+i*.089;crisp([[x,.165],[x+.006,.188],[x+.062,.188],[x+.068,.165]],iron,{n:40})}for(let i=0;i<15;i++){const x=b+.97+i*.108,r=.267-i*.0012,q=i%4===2?.036:.022;crisp([[x,r-.01],[x+.008,r+q],[x+.082,r+q],[x+.09,r-.01]],iron,{n:44})}hex([b+.7,.186,0],[0,1,0],.016,black,.004)
      for(const x of [b+1.25,b+2.2])for(const s of [-1,1]){hex([x,.25,s*.12],[0,1,0],.03,iron,.05);ring([x,.33,s*.12],.06,.014,iron,[0,Math.PI/2,0],20)}
    })
    // Bound to a bed of beams, with a stop behind that took the recoil
    for(const s of [-1,1]){p.plate([[1.15,.12],[1.15,.5],[1.1,.54],[-1.55,.44],[-1.9,.44],[-1.9,.12]],s*.3,.22,oak);for(const x of [.95,.1,-.75,-1.6])p.strap(x,.13,.49+(x-.5)*.02,s*.41,s,.07)}box([-.35,.27,0],[2.9,.3,.42],oak)
    for(const x of [.9,-.4,-1.6]){k.pad([x,.06,0],[.22,.12,1.5],dark,[],.015);for(const s of [-1,1])bar([x,.02,s*.58],[x,.34,s*.55],.026,dark,.03,10)}for(let i=0;i<4;i++)p.block([-2.02,.13+i*.215,0],[.2,.208,1.16],i%2?oak:['#7c5a38','wood']);for(const s of [-1,1]){bar([-2.75,.03,s*.38],[-2.13,.62,s*.38],.075,dark,.07,16);bar([-2.2,0,s*.62],[-2.2,1.05,s*.62],.07,dark,.06,16);bar([-1.88,0,s*.66],[-1.88,.95,s*.66],.06,dark,.055,16);bar([-2.8,-.02,s*.38],[-2.72,.24,s*.38],.04,dark,.045,10)}
    // Ropes, each laid twice and knotted at the side
    for(const [x,r] of [[.55,.292],[-.25,.292],[-1.1,.19]]){const y=.62+x*.07;for(const o of [-.028,.028])tube([[x+o,.4,-.43],[x+o,y+r*.35,-r*1.02],[x+o,y+r*.8,-r*.62],[x+o,y+r,0],[x+o,y+r*.8,r*.62],[x+o,y+r*.35,r*1.02],[x+o,.4,.43],[x+o,.2,.425]],Array(8).fill(.019),rope,{n:8,across:[1,0,0]});k.ball([x,.4,.45],[.05,.04,.03],rope,{n:12});for(const o of [-.03,.03])tube([[x+o,.38,.46],[x+o*2,.25,.47],[x+o*2.4,.14,.45]],[.013,.012,.01],rope,{n:6})}
    p.pile(.7,.95,cal*.49,stone,2);return 1.35
  },
  'ot-dardanelles':({k,p})=>{
    const {at}=k,{crisp}=p.kit,cal=.635,h=.95,turn=[0,Math.PI/2,0]
    // Two parts that are screwed together: the powder chamber behind, the barrel for the stone ball in front. The sockets took levers for turning.
    at([0,h,0],[],()=>{
      p.barrel([[-2.6,0],[-2.6,.5],[-2.57,.53],[-2.44,.53],[-2.44,.44],[-2.2,.44],[-2.2,.53],[-2.06,.53],[-2.06,.425],[-.98,.42],[-.98,.53],[-.84,.53],[-.84,.45],[-.72,.45],[-.72,.53],[-.58,.53],[-.58,.47],[1.2,.45],[1.2,.49],[1.32,.49],[1.32,.45],[2.2,.455],[2.2,.53],[2.34,.53],[2.34,.47],[2.46,.47],[2.46,.53],[2.57,.53],[2.6,.505]],cal,old,72)
      for(const x of [-2.32,-.78,2.4])for(let i=0;i<16;i++){const a=i/16*Math.PI*2;k.pad([x,Math.cos(a)*.485,Math.sin(a)*.485],[.12,.085,.075],old,[a,0,0],.012)}
      // Mouldings, bands of leaves and the inscription at the mouth
      for(const x of [-1.8,-1.5,-1.2,-.2,0,.5,.95,1.7]){const r=x<-.9?.422:.458;crisp([[x-.03,r-.01],[x-.03,r+.008],[x-.014,r+.02],[x+.014,r+.02],[x+.03,r+.008],[x+.03,r-.01]],old,{n:60})}for(const x of [-.42,.75,1.9])for(let i=0;i<28;i++){const a=i/28*Math.PI*2,r=x>1?.456:.46;p.block([x,Math.cos(a)*r,Math.sin(a)*r],[.13,.016,.03],old,[a,i%2?.5:-.5,0])}
      for(let i=0;i<44;i++){const a=i/44*Math.PI*2;p.block([2.601,Math.cos(a)*.425,Math.sin(a)*.425],[.012,.05+(i*7%5)*.01,.012+(i%3)*.012],old,[a,0,0])}crisp([[2.59,.37],[2.61,.375],[2.61,.385],[2.59,.39]],old,{n:60});crisp([[2.59,.465],[2.61,.47],[2.61,.48],[2.59,.485]],old,{n:60});p.kit.hex([-1.02,.42,0],[0,1,0],.03,black,.006)
    })
    // Cradles of beams with wedges and dowels
    for(const x of [-1.8,.1,1.8]){for(const y of [.085,.245])k.pad([x,y,0],[.36,.155,1.7],y>.2?oak:['#7c5a38','wood'],[],.02);for(const s of [-1,1]){k.loft([-.16,.16].map(d=>[[x+d,.32,s*.24],[x+d,.32,s*.72],[x+d,.72,s*.62],[x+d,.5,s*.36]]),oak);k.bar([x,.52,s*.72],[x,.42,s*.4],.022,dark,.022,10);k.bar([x+.1,.0,s*.78],[x+.1,.36,s*.78],.03,dark,.035,10);p.strap(x-.1,.02,.31,s*.85,s,.06)}}
    p.pile(1.1,1.35,cal*.48,['#c9c6bc','paint'],2);return .95
  },
  'ru-tsar':({k,p})=>{
    const {at,box,bar,ring,ball,tube}=k,{crisp}=p.kit,cal=.89,cast=['#33383a','iron'],patina=['#4b5a50','iron'],b=-2.9,R=.98
    at([0,1.95,0],[0,0,.06],()=>{
      p.barrel([[b,0],[b,.5],[b+.03,.6],[b+.05,.64],[b+.2,.64],[b+.2,.565],[b+1.6,.56],[b+1.6,.64],[b+1.8,.64],[b+1.8,.615],[b+3.4,.6],[b+3.4,.67],[b+3.58,.67],[b+3.58,.6],[b+4.95,.6],[b+4.95,.68],[b+5.0,.7],[b+5.28,.7],[b+5.34,.66]],cal,patina,72)
      // Mouldings, friezes of leaves, eight brackets for the ropes and the tsar on horseback
      for(const x of [b+.5,b+.8,b+1.35,b+2,b+2.35,b+3.1,b+3.85,b+4.25,b+4.7]){const r=x<b+1.6?.562:x<b+3.4?.61:.6;crisp([[x-.035,r-.01],[x-.03,r+.012],[x-.012,r+.022],[x+.012,r+.022],[x+.03,r+.012],[x+.035,r-.01]],patina,{n:64})}
      for(const [x,r,l] of [[b+.65,.565,.16],[b+2.17,.612,.2],[b+4.05,.602,.2],[b+5.14,.7,.16]])for(let i=0;i<26;i++){const a=i/26*Math.PI*2;for(const e of [-1,1])ball([x+e*l*.2,Math.cos(a)*r,Math.sin(a)*r],[l*.34,.02,.03],patina,{turn:[a,e*.7,0],n:6});p.block([x,Math.cos(a+.12)*r,Math.sin(a+.12)*r],[.03,.03,.03],patina,[a+.12,.78,0])}
      for(const x of [b+1,b+2.75,b+3.72,b+4.75])for(const s of [-1,1]){const r=x<b+1.6?.56:.605;tube([[x-.16,r*.8,s*r*.59],[x-.13,r*.99,s*r*.72],[x,r*1.03,s*r*.75],[x+.13,r*.99,s*r*.72],[x+.16,r*.8,s*r*.59]],[.045,.045,.05,.045,.045],patina,{n:12,steps:3});for(const q of [-.155,.155])ball([x+q,r*.8,s*r*.6],[.07,.05,.05],patina,{n:10})}
      at([b+4.5,.0,.0],[.95,0,0],()=>{ball([0,.6,0],[.14,.05,.06],patina,{n:14});ball([.12,.61,.05],[.07,.04,.035],patina,{n:12});ball([.0,.61,.09],[.05,.04,.06],patina,{n:12});ball([.01,.62,.16],[.03,.035,.03],patina,{n:10});for(const [x,l] of [[-.1,-.03],[-.04,.0],[.07,.03],[.12,.05]])tube([[x,.6,-.04],[x+l,.605,-.13]],[.018,.01],patina,{n:6})})
      for(let i=0;i<34;i++){const a=.55+i*.045;p.block([b+4.9,Math.cos(-a)*.602,Math.sin(-a)*.602],[.04,.012,.014+(i%3)*.006],patina,[-a,0,0])}
    })
    // The carriage of 1835, cast iron and only for show, with scrolls and a lion's head in front
    for(const s of [-1,1]){
      p.plate([[1.35,.75],[1.38,1.6],[1.3,1.75],[.9,1.95],[.5,1.86],[-.5,1.72],[-1.6,1.5],[-2.7,1.2],[-3.25,.95],[-3.4,.7],[-3.35,.4],[-2.7,.35],[-1.9,.4],[-.6,.45],[.6,.45]],s*.72,.16,cast);for(const [a,c] of [[[1.25,1.68],[.9,1.86]],[[.9,1.86],[-.5,1.63]],[[-.5,1.63],[-1.58,1.36]],[[-1.58,1.41],[-2.68,1.11]],[[-2.68,1.11],[-3.22,.87]],[[1.25,.82],[.55,.54]],[[.55,.54],[-.6,.54]],[[-.6,.54],[-1.95,.49]],[[-1.95,.49],[-2.7,.44]],[[1.28,1.6],[1.27,.85]]])bar([...a,s*.805],[...c,s*.805],.024,cast,.024,8)
      p.wheel([.55,R,s*1.08],R,cast,{n:12,s,rim:.1,hub:.2,tyre:cast});at([.55,R,s*1.08],[],()=>{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ring([Math.cos(a)*.62,Math.sin(a)*.62,0],.1,.024,cast,[],20);for(const e of [-1,1])ring([Math.cos(a+e*.13)*.79,Math.sin(a+e*.13)*.79,0],.045,.016,cast,[],14)}});p.wheel([-2.25,.68,s*1.08],.68,cast,{n:10,s,rim:.08,hub:.16,tyre:cast});at([-2.25,.68,s*1.08],[],()=>{for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ring([Math.cos(a)*.42,Math.sin(a)*.42,0],.075,.02,cast,[],16)}})
      // Scrolls and leaves on the cheeks
      const scroll=(x,y,r,t,d=1)=>{const l=Array.from({length:14},(_,i)=>{const f=i/13,a=t+d*f*Math.PI*3.2,q=r*(1-f*.86);return [x+Math.cos(a)*q,y+Math.sin(a)*q,s*.808]});tube(l,l.map((_,i)=>.03-i*.0012),cast,{n:7,steps:3,across:[0,0,1]});ball([x,y,s*.81],[r*.2,r*.2,.03],cast,{n:12})};scroll(-.25,1.08,.3,1.2);scroll(-1.12,.92,.24,1.0,-1);scroll(-1.75,.72,.16,.8);scroll(-2.9,.8,.16,.8,-1);scroll(.95,1.38,.19,2);for(const [x,y,a] of [[-.7,1.1,.4],[-1.45,.95,.6],[-.68,.8,-.4],[-2.0,.78,.7],[.35,1.3,.2]])ball([x,y,s*.8],[.13,.035,.025],cast,{turn:[0,0,a],n:12})
    }
    at([1.42,1.25,0],[],()=>{ball([0,0,0],[.12,.26,.26],cast,{n:22});ball([.12,-.06,0],[.12,.1,.12],cast,{n:16});for(let i=0;i<14;i++){const a=i/14*Math.PI*2;ball([-.02,Math.cos(a)*.27,Math.sin(a)*.27],[.06,.11,.05],cast,{turn:[a,0,0],n:9})}for(const s of [-1,1]){ball([.11,.07,s*.09],[.03,.03,.04],cast,{n:9});ball([-.0,.2,s*.18],[.04,.06,.05],cast,{n:9})}})
    for(const x of [1.2,.2,-1.2,-2.6])k.pad([x,x<-2?.75:.8,0],[.22,.3,1.4],cast,[],.03);box([1.28,1.2,0],[.12,.8,1.36],cast);bar([.55,R,-1.2],[.55,R,1.2],.1,cast,.1,24);bar([-2.25,.68,-1.15],[-2.25,.68,1.15],.08,cast,.08,20)
    for(const [x,z,y] of [[2.9,-.455,0],[2.9,.455,0],[3.69,0,0],[3.16,0,.74]]){ball([x,.45+y,z],.45,cast,{n:36});ring([x,.45+y,z],.452,.006,cast,[.3,0,0],44)}
    return .8
  },
  'gb-32':({k,p})=>{
    const {at,box,bar,tube,ring}=k,{hex,crisp}=p.kit,cal=.163,L=2.9,b=-1.25,yellow=['#b98a3a','paint']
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
    const {at,bar,tube}=k,{crisp,hex}=p.kit,cal=.148
    k.pad([0,.12,0],[.8,.2,.34],oak,[],.014);for(const x of [-.28,.28])for(const s of [-1,1]){tube([[x-.08,.15,s*.17],[x-.07,.155,s*.225],[x-.05,.155,s*.25],[x+.05,.155,s*.25],[x+.07,.155,s*.225],[x+.08,.15,s*.17]],Array(6).fill(.0115),iron,{n:10,steps:4,across:[0,1,0]});for(const o of [-.08,.08])crisp([[0,.03],[.006,.028],[.006,0]],iron,{centre:[x+o,.15,s*.17],turn:[0,-s*Math.PI/2,0],n:16})}for(const s of [-1,1])p.block([s*.36,.221,0],[.05,.004,.3],iron)
    at([-.02,.27,0],[0,0,.785],()=>{
      p.barrel([[-.13,0],[-.128,.035],[-.115,.06],[-.09,.085],[-.05,.1],[-.02,.103],[-.02,.109],[.0,.109],[.0,.1],[.1,.1],[.1,.108],[.105,.111],[.125,.111],[.13,.108],[.13,.098],[.235,.096],[.235,.104],[.245,.112],[.285,.114],[.295,.108],[.3,.1]],cal,bronze,56);bar([-.0,0,-.17],[0,0,.17],.036,bronze,.036,28);for(const s of [-1,1])tube([[.05,.096,s*.02],[.055,.13,s*.022],[.095,.13,s*.022],[.1,.096,s*.02]],[.008,.008,.008,.008],bronze,{n:8});hex([-.075,.09,0],[-.3,.95,0],.006,black,.002)
      crisp([[.3,.1],[.301,.097],[.301,.08]],bronze,{n:48})
    })
    for(const s of [-1,1]){p.plate([[-.15,.22],[.13,.22],[.12,.235],[.075,.25],[.05,.3],[-.09,.3],[-.11,.25],[-.14,.235]],s*.135,.045,iron);tube([[-.105,.3,s*.135],[-.07,.305,s*.135],[-.055,.33,s*.135],[-.02,.345,s*.135],[.015,.33,s*.135],[.03,.305,s*.135],[.065,.3,s*.135]],Array(7).fill(.011),iron,{n:8,steps:3});for(const x of [-.09,.05])hex([x,.305,s*.135],[0,1,0],.012,iron,.01)}
    p.pile(.3,.32,cal*.48,iron,2);k.stays(()=>{for(let i=0;i<3;i++){crisp([[0,0],[0,.045],[.09,.045],[.1,.02],[.11,.02],[.11,0]],['#cbbf9f','cloth'],{centre:[-.32+i*.11,0,.33],turn:[0,0,Math.PI/2],n:18})}bar([-.38,.012,-.27],[.2,.012,-.3],.011,oak,.011,8);bar([.2,.012,-.3],[.3,.04,-.305],.05,['#c9bfa5','fur'],.05,14)});return 5
  },
  'us-dictator':({k,p})=>{
    const {at,box,bar,tube}=k,{crisp,hex,rivets,crown}=p.kit,cal=.33,y0=1.12
    // The flat car on which it stood before Petersburg, on rails with sleepers and spikes
    for(const s of [-1,1]){k.loft([-3.7,3.7].map(x=>[[-.065,0],[.065,0],[.065,.015],[.014,.03],[.014,.08],[.034,.09],[.034,.12],[-.034,.12],[-.034,.09],[-.014,.08],[-.014,.03],[-.065,.015]].map(([a,y])=>[x,y+.01,s*.76+a])),steel);box([0,.93,s*.75],[6.2,.3,.16],dark);for(let i=0;i<8;i++)hex([-2.8+i*.8,.93,s*.83],[0,0,s],.025,iron);for(const x of [-2.6,-.9,.9,2.6]){tube([[x-.07,1.0,s*.83],[x-.07,1.08,s*.9],[x+.07,1.08,s*.9],[x+.07,1.0,s*.83]],[.016,.016,.016,.016],iron,{n:7});p.block([x,.99,s*.84],[.2,.09,.02],iron)}
      // Truss rod below the beam
      tube([[-2.9,.98,s*.6],[-.9,.6,s*.6],[.9,.6,s*.6],[2.9,.98,s*.6]],[.018,.018,.018,.018],iron,{n:8,steps:2});for(const x of [-.9,.9])bar([x,.6,s*.6],[x,.8,s*.6],.03,iron,.035,10)}
    for(let i=0;i<13;i++){const x=-3.5+i*.584;p.block([x,-.04,0],[.24,.1,2.5],i%3?dark:['#4a3524','wood']);for(const s of [-1,1])for(const o of [-.07,.07])hex([x+o,.02,s*.76+o*1.15],[0,1,0],.016,iron)}for(let i=0;i<24;i++){p.block([-3+i*.261,1.1,0],[.25,.07,2.2],i%2?oak:['#7c5a38','wood']);for(const s of [-1,1])for(const o of [-.06,.06])hex([-3+i*.261+o,1.135,s*.75],[0,1,0],.011,iron,.004)}for(const x of [3.13,-3.13]){box([x,.93,0],[.14,.3,1.66],dark);crisp([[0,.09],[.05,.09],[.05,.05],[.2,.05],[.2,.08],[.24,.08],[.24,0]],iron,{centre:[x,.93,0],turn:[0,x<0?Math.PI:0,0],n:20})}
    // Two trucks with bars, springs, spoked wheels with flanges
    for(const x of [-2.3,-1.4,1.4,2.3]){bar([x,.5,-.95],[x,.5,.95],.05,iron,.05,16);for(const s of [-1,1])at([x,.5,s*.76],[0,-s*Math.PI/2,0],()=>{crisp([[-.09,.3],[-.09,.41],[-.06,.41],[-.05,.37],[.06,.36],[.06,.3],[-.09,.3]],iron,{n:36});crisp([[-.07,0],[-.07,.1],[.09,.09],[.09,0]],iron,{n:20});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.loft([[.08,.035],[.31,.025]].map(([r,w])=>[[-.02,Math.cos(a)*r-Math.sin(a)*w,Math.sin(a)*r+Math.cos(a)*w],[.025,Math.cos(a)*r-Math.sin(a)*w,Math.sin(a)*r+Math.cos(a)*w],[.025,Math.cos(a)*r+Math.sin(a)*w,Math.sin(a)*r-Math.cos(a)*w],[-.02,Math.cos(a)*r+Math.sin(a)*w,Math.sin(a)*r-Math.cos(a)*w]]),iron)}})}
    for(const x of [-1.85,1.85]){box([x,.72,0],[.3,.16,1.8],dark);for(const s of [-1,1]){p.block([x,.64,s*.94],[1.24,.05,.07],iron);p.block([x,.4,s*.94],[1.1,.04,.06],iron);for(const o of [-.45,.45]){k.pad([x+o,.5,s*.96],[.2,.22,.16],iron,[],.02);hex([x+o,.5,s*1.04],[0,0,s],.05,iron,.02)}for(const o of [-.1,.1])p.kit.crisp(Array.from({length:9},(_,i)=>[.42+i*.026,i%2?.045:.06]),iron,{centre:[x+o,0,s*.94],turn:[0,0,Math.PI/2],n:12})}}
    // The bed of iron plates and the mortar at 45 degrees
    for(const s of [-1,1]){
      p.plate([[1.05,y0],[1.05,y0+.28],[.98,y0+.36],[.46,y0+.92],[.36,y0+.98],[-.14,y0+.98],[-.24,y0+.92],[-1.05,y0+.34],[-1.2,y0+.2],[-1.2,y0]],s*.52,.09,iron,[[[.75,y0+.14],[.75,y0+.26],[.55,y0+.46],[.35,y0+.14]],[[-.8,y0+.14],[-.8,y0+.26],[-.4,y0+.5],[-.25,y0+.14]]]);const line=(a,c)=>rivets([...a,s*.565],[...c,s*.565],[0,0,s],.12,.016,iron);line([.98,y0+.06],[-1.12,y0+.06]);line([.94,y0+.3],[.42,y0+.86]);line([-.22,y0+.84],[-1.08,y0+.24])
      p.kit.wheel([.72,y0+.3,s*.68],s,{kind:'spoke',r:.26,n:6,w:.08,look:iron,rim:'iron',free:true});at([.1,y0+.85,s*.565],[0,-s*Math.PI/2,0],()=>{crisp([[0,.22],[.03,.22],[.03,.16]],iron,{n:30});crown(.03,.19,10,.014,iron)})
    }
    for(const x of [.85,-.9])k.pad([x,y0+.14,0],[.2,.24,1],iron,[],.02);for(const x of [.95,-1.1])for(const s of [-1,1])k.pad([x,y0+.04,s*.65],[.2,.08,.2],oak,[],.012)
    at([.1,y0+.85,0],[0,0,.785],()=>{p.barrel([[-.62,0],[-.61,.14],[-.56,.27],[-.47,.38],[-.34,.455],[-.18,.485],[-.05,.49],[.35,.49],[.48,.478],[.6,.45],[.7,.44],[.75,.445],[.77,.43]],cal,iron,64);bar([0,0,-.7],[0,0,.7],.15,iron,.15,32);tube([[.1,.46,0],[.12,.58,0],[.16,.63,0],[.28,.63,0],[.32,.58,0],[.34,.46,0]],Array(6).fill(.032),iron,{n:12,steps:3});hex([-.3,.46,.0],[-.4,.9,0],.02,black,.004);for(let i=0;i<6;i++)p.block([-.5-.0*i,(i-2.5)*.075,0],[.3,.03,.12],iron);crisp([[.77,.4],[.771,.36],[.771,.3]],iron,{n:48})})
    k.stays(()=>{for(const [x,z,y] of [[-2.2,.5,0],[-2.2,.16,0],[-2.52,.33,0],[-2.3,.33,.27]]){k.ball([x,y0+.18+y,z],.162,iron,{n:26});if(y)tube([[x-.04,y0+.33+y,z],[x-.03,y0+.38+y,z],[x+.03,y0+.38+y,z],[x+.04,y0+.33+y,z]],[.01,.01,.01,.01],iron,{n:6})}p.kit.crate([-2.55,1.135,-.6],[.6,.34,.4]);bar([-2.8,1.16,-.98],[-1.2,1.16,-1.0],.025,oak,.025,10);bar([-1.2,1.16,-1.0],[-1.0,1.28,-1.0],.13,['#c9bfa5','fur'],.13,18)});return .85
  }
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
