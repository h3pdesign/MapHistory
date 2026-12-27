import {looks} from './greatGuns.js'
import {machine} from './engines.js'
import {mix,pivot,move,slinger} from './motion.js'

// More levers that throw with a sling, some pulled by men, some by a weight. All measures in metres; which of them are known is said in docs/armies.md.
const {iron,dark,stone,rope}=looks,ash=['#a07a4c','wood'],bamboo=['#b39a5c','wood'],earth=['#5a4a38','paint']

/** What they share: k and p as in engines.js, go is the throw from slinger(). */
function lever(k,p,oak){
  const {at,bar,ring,tube,loft,ball}=k,{hex,brick,crisp}=p.kit,m=machine(k,p,oak)
  /** An arm of one timber, short metres in front of the axle, with bands of iron and rope. h and w are half its height and width at the axle. */
  function arm(go,high,short,long,h,w,bands=[]){
    k.moves(s=>pivot([0,high,0],s.a,'z'),()=>{
      const size=x=>{const f=x>0?1:1-.62*-x/long;return [h*f,w*f]},cut=(x,e=0)=>{const [a,b]=size(x),H=a+e,W=b+e,c=W*.22;return [[x,-H,c-W],[x,-H,W-c],[x,c-H,W],[x,H-c,W],[x,H,W-c],[x,H,c-W],[x,H-c,-W],[x,c-H,-W]]}
      loft([short,0,-long*.5,-long+.12].map(x=>cut(x)),oak)
      for(const x of [short*.93,.22,-.22,...bands])loft([-.035,.035].map(d=>cut(x+d,.01)),iron)
      for(const f of [.2,.38,.56,.74,.9])for(let i=0;i<6;i++)loft([-.016,.016].map(d=>cut(-long*f+i*.036+d,.016)),rope)
      tip(long)
    })
  }
  const tip=long=>tube([[-long+.14,0,0],[-long,0,0],[-long-.1,.03,0],[-long-.17,.1,0]],[.034,.03,.026,.014],iron,{n:9})
  /** An arm of several rods bound with cord, each at a place [y, z] of the bundle. */
  function bundle(go,high,short,long,rods,r,look){
    const wide=Math.max(...rods.map(([y,z])=>Math.hypot(y,z)))+r
    k.moves(s=>pivot([0,high,0],s.a,'z'),()=>{
      for(const [y,z] of rods)bar([short,y,z],[-long+.1,y*.4,z*.4],r,look,r*.55,12)
      const n=Math.round((long+short)/.5);for(let i=0;i<n;i++)for(let j=0;j<4;j++){const x=short-.12-i*.5-j*.028;ring([x,0,0],wide*(x>0?1:1+.58*x/long)+.006,.014,rope,[0,Math.PI/2,0],18)}
      for(const x of [short-.05,short-.42])m.beam([x,0,-short*.5],[x,0,short*.5],.1,.1,oak,{bands:[.04,.96]})
      brick([0,-wide-.03,0],[.44,.07,wide*1.7],oak);for(const x of [-.15,.15])for(let j=0;j<4;j++)ring([x+(j-1.5)*.028,-.02,0],wide+.05,.015,rope,[0,Math.PI/2,0],18);tip(long)
    })
  }
  /** Ropes for the men, in rows and lines, from the short end down to grips at a height. They are pulled down together. */
  function ropes(go,high,short,rows,lines,low,wide=1.9){
    const a=go.state(0).a;k.moves(s=>move(short*(Math.cos(s.a)-Math.cos(a)),short*(Math.sin(s.a)-Math.sin(a)),0),()=>{
      for(let i=0;i<rows;i++)for(let j=0;j<lines;j++){
        const e=short-(j%2?.42:.05),q=[e*Math.cos(a),high+e*Math.sin(a)],z=(rows>1?i/(rows-1)-.5:0)*short*.92,x=q[0]+.15+j*.32,o=[x,low,z*(wide+j*.1)]
        tube([[q[0],q[1]-.05,z],[q[0]*.55+x*.45,(q[1]+low)/2+.1,z*(1+wide)/2],o],[.013,.012,.011],rope,{n:6,steps:4});if(j<2)ring([q[0],q[1],z+j*.03],.07,.012,rope,[],14)
        bar([o[0],low+.02,o[2]],[o[0],low-.18,o[2]],.02,rope,.013,8);bar([o[0]-.05,low,o[2]],[o[0]+.05,low,o[2]],.012,ash,.012,7)
      }
    })
  }
  /** The axle with its iron ends, and the bearings on top of posts at z = ±half. */
  function axle(high,half,r){
    bar([0,high,-half-r*2.4],[0,high,half+r*2.4],r,oak,r,20)
    for(const s of [-1,1]){at([0,high,s*half],[0,-s*Math.PI/2,0],()=>crisp([[-r,r*1.06],[-r,r*1.7],[r,r*1.7],[r,r*1.06]],iron,{n:28}));ring([0,high,s*(half+r*2.2)],r,.012,iron,[],22)}
  }
  /** A box of planks around the origin, long, high and wide, filled with earth and stones, with iron bands. */
  function box(l,h,w,look=dark){
    const n=Math.max(4,Math.round(h/.2)),t=.05;for(let i=0;i<n;i++){const y=-h/2+(i+.5)*h/n,q=h/n-.012;for(const s of [-1,1]){brick([0,y,s*(w/2-t/2)],[l,q,t],look);brick([s*(l/2-t/2),y,0],[t,q,w-t*2],look)}}
    brick([0,-h/2+.03,0],[l-.02,.06,w-.02],look);brick([0,h*.1,0],[l-t*2,h*.62,w-t*2],['#4a3c2e','paint'])
    for(const y of [-.32,.32]){for(const s of [-1,1]){brick([0,y*h,s*(w/2+.008)],[l+.03,.08,.016],iron);brick([s*(l/2+.008),y*h,0],[.016,.08,w+.03],iron);for(const x of [-.4,-.13,.13,.4])hex([x*l,y*h,s*(w/2+.016)],[0,0,s],.018,iron,.014)}}
    const c=Math.max(2,Math.round(l/.24)),d=Math.max(2,Math.round(w/.24));for(let i=0;i<c;i++)for(let j=0;j<d;j++)ball([(i+.5)/c*(l-.16)-(l-.16)/2+Math.sin(i*7+j)*.03,h*.41+Math.sin(i*5+j*3)*.03,(j+.5)/d*(w-.16)-(w-.16)/2],[.15,.1,.14],(i+j)%4?earth:stone,{n:9})
  }
  /** The roller that winds the arm down, at the back of the frame. hold: how far from the axle its rope takes the arm. */
  function windlass(go,high,hold,[x,y,half,r]){
    const place=a=>[-hold*Math.cos(a),high-hold*Math.sin(a)],far=a=>Math.hypot(place(a)[0]-x,place(a)[1]-y),first=go.state(0).a
    m.winch(x,y,half,r,r*8,s=>(far(first)-far(s.held>.99?s.a:first))/.22)
    m.link(()=>[x,y+r,0],s=>mix([x+.5,y-.5,half*.5],[...place(s.a),0],s.held),.022);k.moves(s=>pivot([0,high,0],s.a,'z'),()=>ring([-hold,-.12,0],.07,.016,iron,[],20))
  }
  return {...m,arm,bundle,ropes,axle,box,windlass}
}
export const trebuchets={
  // One post, dug in and held by a cross of beams. Its fork turns to every side.
  'cn-whirlwind':({k,p})=>{
    const oak=['#80613f','wood'],{bar,ring,ball}=k,{crisp,brick}=p.kit,m=lever(k,p,oak),H=4.4
    const go=slinger({high:H,long:4.1,rest:.55,sling:1.5,stone:2.3,floor:.8,heavy:[60,1.4],men:{arm:1.4,force:3500,until:-.8},swing:3,back:1.4,stroke:0,size:.35});k.cycle(go)
    for(const a of [0,1]){const q=a?z=>[0,.12,z]:x=>[x,.12,0];m.beam(q(-1.6),q(1.6),.18,.2,oak,{bands:[.03,.97],pegs:[.2,.8]})}
    m.beam([0,.05,0],[0,H-.62,0],.26,.26,oak,{up:[1,0,0],bands:[.08,.5,.97]});for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),e=Math.sin(a);m.beam([c*1.4,.2,e*1.4],[c*.12,1.75,e*.12],.12,.11,oak,{pegs:[.06,.95]})}
    crisp([[-.1,.16],[-.1,.2],[.06,.2],[.06,.16]],iron,{centre:[0,H-.62,0],turn:[0,0,Math.PI/2],n:28});brick([0,H-.5,0],[.26,.16,1.02],oak);for(const s of [-1,1]){m.beam([0,H-.48,s*.44],[0,H+.16,s*.44],.18,.12,oak,{up:[1,0,0],bands:[.9],pegs:[.12]});for(let i=0;i<5;i++)ring([0,H-.5,s*(.3+i*.024)],.15,.012,rope,[],18)}
    m.axle(H,.44,.07);m.bundle(go,H,1.45,4.1,[[0,0]],.075,bamboo);m.ropes(go,H,1.4,5,8,2.55,2.4)
    m.sling(go,{r:.075,rope:.009,wide:.07,pile:[-2.3,.2,1.3]});k.stays(()=>{for(let i=0;i<14;i++)ball([-2.3+(i%5)*.16+(i>9?.08:0),i>9?.2:.075,1.3+(i>9?.08:Math.floor(i/5)*.16)],.075,stone,{n:16});for(const h of [0,1,2])ring([1.2,.04+h*.07,-1.3],.22-h*.015,.036,rope,[Math.PI/2,0,0],24)})
    return .72
  },
  // The heaviest of the Chinese handbook: seven rods in one arm
  'cn-seven-pole':({k,p})=>{
    const oak=['#7d5f43','wood'],{ball,ring}=k,m=lever(k,p,oak),H=5.6
    const go=slinger({high:H,long:7.2,rest:.55,sling:3,stone:57,floor:.45,heavy:[420,2.2],men:{arm:2.1,force:22000,until:-.8},swing:3.4,back:2.2,stroke:0,size:.85});k.cycle(go)
    for(const s of [-1,1]){
      m.beam([-2.5,.12,s*1.9],[2.5,.12,s*1.9],.24,.26,oak,{bands:[.03,.97]});for(const x of [-1.95,1.95])m.beam([x,.16,s*1.86],[x*.07,H+.16,s*1.12],.24,.22,oak,{up:[1,0,0],pegs:[.03,.28,.55],bands:[.96]})
      for(const [y,x] of [[1.5,1.62],[3.1,1.0]])m.beam([-x,y,s*(1.86-.74*y/H+.13)],[x,y,s*(1.86-.74*y/H+.13)],.16,.12,oak,{pegs:[.08,.92]});for(let i=0;i<8;i++)ring([0,H+.05+i*.026,s*1.12],.22,.015,rope,[Math.PI/2,0,0],20)
    }
    for(const x of [-2,2]){m.beam([x,.14,-2.2],[x,.14,2.2],.22,.24,oak,{pegs:[.07,.93]});m.beam([x*.8,1.2,-1.75],[x*.8,1.2,1.75],.15,.14,oak,{bands:[.04,.96]})}
    m.axle(H,1.12,.13);m.bundle(go,H,2.15,7.2,[[0,0],...Array.from({length:6},(_,i)=>[Math.sin(i*Math.PI/3)*.11,Math.cos(i*Math.PI/3)*.11])],.056,bamboo);m.ropes(go,H,2.1,11,8,2.8,2.3)
    m.sling(go,{r:.18,rope:.017,wide:.17,pile:[-5,.6,1.9]});k.stays(()=>{for(let i=0;i<9;i++)ball([-5.3+i%3*.4,.18,1.7+Math.floor(i/3)*.4],.18,stone,{n:20});for(const h of [0,1,2,3])ring([-3.4,.06+h*.1,2.5],.36-h*.02,.052,rope,[Math.PI/2,0,0],26)});return .46
  },
  // The small engine of walls and castles, served by 8 to 16
  'perriere':({k,p})=>{
    const oak=['#87683f','wood'],{ball,ring}=k,m=lever(k,p,oak),H=3.4
    const go=slinger({high:H,long:4.6,rest:.36,sling:1.5,stone:6,floor:.3,heavy:[70,1.6],men:{arm:1.1,force:4500,until:-.8},swing:3,back:1.4,stroke:0,size:.4});k.cycle(go)
    for(const s of [-1,1]){
      m.beam([-1.25,.09,s*.95],[1.25,.09,s*.95],.18,.18,oak,{bands:[.04,.96]});for(const x of [-1.05,1.05])m.beam([x,.12,s*.95],[x*.06,H+.02,s*.5],.15,.14,oak,{up:[1,0,0],pegs:[.04,.4],bands:[.95]})
      m.beam([-.66,1.35,s*.86],[.66,1.35,s*.86],.11,.09,oak,{pegs:[.09,.91]});m.beam([0,.12,s*1.18],[0,1.36,s*.93],.11,.1,oak,{up:[1,0,0],pegs:[.05,.94]})
    }
    for(const x of [-1.05,0,1.05])m.beam([x,.1,-1.25],[x,.1,1.25],.15,.16,oak,{pegs:[.08,.92]});m.axle(H,.5,.075);m.arm(go,H,1.15,4.6,.085,.08);m.ropes(go,H,1.05,4,3,2.05,1.7)
    k.moves(s=>pivot([0,H,0],s.a,'z'),()=>{m.beam([1.05,0,-.55],[1.05,0,.55],.09,.09,oak,{bands:[.05,.95]});m.beam([.68,0,-.5],[.68,0,.5],.08,.08,oak,{bands:[.05,.95]})})
    m.sling(go,{r:.1,rope:.011,wide:.09,pile:[-1.6,.28,1.5]});k.stays(()=>{for(let i=0;i<8;i++)ball([-1.6+(i%3)*.21,.1,1.5+Math.floor(i/3)*.21],.1,stone,{n:18});ring([1.3,.05,1.5],.22,.045,rope,[Math.PI/2,0,0],24);ring([1.3,.13,1.5],.19,.045,rope,[Math.PI/2,0,0],24)});return .95
  },
  // Its box is fixed to the arm and swings far over with it
  'mangonel':({k,p})=>{
    const oak=['#70563a','wood'],{bar,ring}=k,m=lever(k,p,oak),H=3.3
    const go=slinger({high:H,long:5.1,rest:.55,sling:3,stone:60,floor:.45,heavy:[700,1.6],weight:{arm:1.55,mass:7000,hang:0},swing:5.6,back:6.5,stroke:9,many:26,size:.85});k.cycle(go)
    for(const s of [-1,1]){
      m.beam([-2.9,.16,s*1.55],[2.3,.16,s*1.55],.32,.32,oak,{bands:[.03,.5,.97]});for(const x of [-1.7,1.7])m.beam([x,.26,s*1.55],[x*.07,H+.12,s*1.05],.27,.25,oak,{up:[1,0,0],pegs:[.04,.35],bands:[.95]});m.beam([0,.26,s*1.55],[0,H-.16,s*1.08],.24,.24,oak,{up:[1,0,0],bands:[.95],pegs:[.05]})
      m.beam([-1.1,1.4,s*1.51],[1.1,1.4,s*1.51],.18,.13,oak,{pegs:[.08,.5,.92]});m.beam([0,.24,s*2.25],[0,H*.62,s*1.36],.18,.18,oak,{up:[1,0,0],pegs:[.05,.95]});m.beam([-2.55,.3,s*.98],[-2.55,1.36,s*.98],.24,.16,oak,{up:[1,0,0],bands:[.8]});m.beam([-1.75,.3,s*.98],[-2.45,1,s*.98],.12,.11,oak,{pegs:[.06,.94]})
    }
    for(const x of [-2.65,-1.2,1.2,2.1])m.beam([x,.14,-1.85],[x,.14,1.85],.26,.28,oak,{pegs:[.07,.93]});m.beam([0,.14,-2.4],[0,.14,2.4],.26,.28,oak,{bands:[.04,.96]});for(const z of [-.2,.2])m.beam([-3.4,.3,z],[.4,.3,z],.05,.3,ash)
    m.axle(H,1.05,.12);m.arm(go,H,1.05,5.1,.2,.18,[-1,-3]);k.moves(s=>pivot([0,H,0],s.a,'z'),()=>k.at([1.62,0,0],[],()=>{m.box(1.25,1.3,1.5);for(const s of [-1,1])m.beam([-1.45,s*.24,0],[-.6,s*.55,0],.1,.14,oak,{pegs:[.1]})}))
    m.windlass(go,H,3,[-2.55,1.25,.88,.11]);m.sling(go,{r:.17,rope:.022,wide:.19,pile:[-.7,.6,2.7]});p.pile(-1.1,2.7,.17,stone,3)
    k.stays(()=>{for(let i=0;i<3;i++)bar([.9,.05,2.6+i*.13],[2.3,.05,2.65+i*.13],.04,ash,.032,10);ring([-2.6,.06,2.5],.28,.055,rope,[Math.PI/2,0,0],26);ring([-2.6,.15,2.5],.24,.055,rope,[Math.PI/2,0,0],26)});return .62
  },
  // Two boxes hang beside a narrow frame, so few men can serve it
  'couillard':({k,p})=>{
    const oak=['#7f6243','wood'],{bar,ring}=k,{hex}=p.kit,m=lever(k,p,oak),H=3.3,z=.92
    const go=slinger({high:H,long:5.1,rest:.55,sling:3.1,stone:40,floor:.45,heavy:[380,1.7],weight:{arm:1.2,mass:2600,hang:1.05},swing:5.6,back:5.4,stroke:7,many:22,size:.7});k.cycle(go)
    for(const s of [-1,1]){
      m.beam([-2.9,.15,s*.42],[2.1,.15,s*.42],.3,.24,oak,{bands:[.03,.4,.97]});m.beam([0,.25,s*.4],[0,H+.18,s*.32],.32,.2,oak,{up:[1,0,0],bands:[.3,.62,.96]});for(const x of [-1.6,1.6])m.beam([x,.25,s*.42],[x*.1,H*.74,s*.34],.2,.17,oak,{up:[1,0,0],pegs:[.04,.96]})
      m.beam([-2.55,.26,s*.6],[-2.55,1.34,s*.6],.22,.15,oak,{up:[1,0,0],bands:[.8]});m.beam([-1.8,.26,s*.6],[-2.46,1,s*.6],.11,.1,oak,{pegs:[.06,.94]})
    }
    for(const x of [-2.6,-1.5,0,1.5])m.beam([x,.13,-1.25],[x,.13,1.25],.24,.26,oak,{pegs:[.1,.9]});m.beam([-3.4,.3,0],[.1,.3,0],.05,.5,ash);m.axle(H,.32,.1)
    m.arm(go,H,1.32,5.1,.17,.15,[-1,-3]);k.moves(s=>pivot([0,H,0],s.a,'z'),()=>{bar([1.2,0,-z-.42],[1.2,0,z+.42],.075,iron,.075,18);for(const s of [-1,1])hex([1.2,0,s*(z+.42)],[0,0,s],.11,iron,.05)})
    k.moves(s=>pivot([...go.end(s.a),0],s.weight,'z'),()=>{for(const s of [-1,1]){k.at([0,-1.12,s*z],[],()=>m.box(.92,1.05,.68));for(const q of [-1,1])for(const e of [-1,1])m.beam([e*.03,.1,s*z+q*.37],[e*.36,-1.5,s*z+q*.37],.11,.05,oak,{up:[0,0,1],bands:[.7]})}})
    m.windlass(go,H,3,[-2.55,1.22,.5,.1]);m.sling(go,{r:.15,rope:.02,wide:.17,pile:[-.6,.55,2]});p.pile(-1,2,.15,stone,3)
    k.stays(()=>{for(let i=0;i<2;i++)bar([.9,.05,1.8+i*.13],[2.2,.05,1.84+i*.13],.036,ash,.03,10);ring([-2.4,.06,1.7],.25,.05,rope,[Math.PI/2,0,0],26)});return .66
  }
}
