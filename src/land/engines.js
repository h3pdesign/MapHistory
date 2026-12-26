import {looks} from './greatGuns.js'

// The engines from before the cannon: bolt-throwers, stone-throwers and trebuchets. All measures in metres. What the old texts give is named in docs/armies.md, the rest is estimated.
const {iron,bronze,oak,dark,stone,rope}=looks,horn=['#b9a27a','wood'],sinew=['#d8c9a4','fur'],hide=['#7a5a3c','leather'],flax=['#cfc3a0','cloth'],ash=['#a07a4c','wood'],pine=['#b08a58','wood'],red=['#8c2f22','paint']

/** What several of the engines share. The last value is the wood of the frame. */
function machine(k,p,oak=looks.oak){
  const {at,box,bar,ring,turned,loft,tube}=k
  const cord=(...places)=>{for(let i=1;i<places.length;i++)bar(places[i-1],places[i],.007,sinew,.007,8)}
  /** A bolt along x with its head in front and three feathers. */
  function bolt([x,y,z],long,r,feather=['#8f8a78','paint']){
    bar([x-long,y,z],[x,y,z],r,ash,r*.9,10);loft([[0,1],[.04,2.1],[.16,.02]].map(([d,w])=>[[x+d*long,y,z-r*w],[x+d*long,y+r*w,z],[x+d*long,y,z+r*w],[x+d*long,y-r*w,z]]),iron)
    for(const a of [0,2.09,4.19])at([x-long*.88,y,z],[a,0,0],()=>loft([-.0015,.0015].map(q=>[[-long*.09,0,q],[long*.1,0,q],[long*.04,r*3.4,q],[-long*.09,r*3.4,q]]),feather))
  }
  /** A roller across the frame with a ratchet and bars to turn it. */
  function winch(x,y,half,r,arm=r*4){
    bar([x,y,-half],[x,y,half],r,oak,r,20);bar([x,y,-half*.45],[x,y,half*.45],r*1.35,rope,r*1.35,18)
    for(const s of [-1,1]){turned([[0,r*1.7],[.02,r*1.7],[.02,0]],iron,{centre:[x,y,s*half*.98],turn:[0,-s*Math.PI/2,0],n:18});for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;bar([x,y,s*(half+.05)],[x+Math.cos(a)*arm,y+Math.sin(a)*arm,s*(half+.05)],r*.32,ash,r*.26,10)}}
  }
  /** Two twisted bundles of cord, held in a frame, with an arm in each: the spring of the ancient engines. d is the hole for the bundle, the measure of every other part. half is the distance of the bundles from the middle. */
  function springs(d,half,{high=4,arm=7,drawn=9,open=.95,plates}={}){
    const h=high*d,W=plates||oak
    for(const y of [-1,1]){
      box([0,y*(h/2+d*.5),0],[d*2.1,d,half*2+d*3.2],W)
      if(!plates)for(const z of [-half,half])for(const x of [-1,1])box([x*d*1.08,y*(h/2+d*.5),z],[d*.07,d*.86,d*2.6],iron)
      for(const s of [-1,1])at([0,y*(h/2+d),s*half],[0,0,y*Math.PI/2],()=>{turned([[0,d*.95],[d*.12,d*.95],[d*.16,d*.72],[d*.62,d*.72],[d*.62,d*.5]],bronze,{n:28});bar([d*.66,0,-d*.95],[d*.66,0,d*.95],d*.14,iron,d*.14,8);turned([[d*.55,d*.48],[d*.8,d*.4],[d*.86,0]],sinew,{n:18})})
    }
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){const a=i/9*Math.PI*2;bar([Math.cos(a)*d*.3,-h/2-d*.4,s*half+Math.sin(a)*d*.3],[Math.cos(a+1.3)*d*.3,h/2+d*.4,s*half+Math.sin(a+1.3)*d*.3],d*.2,i%2?sinew:rope,d*.2,8)}
      for(const q of [-1,1])box([0,0,s*half+q*d*1.25],[d*1.7,h,d*.5],W);if(!plates)for(const x of [-.86,.86])box([x*d,0,s*half+d*1.52*s],[d*.1,h*.9,d*.12],iron)
      // The arm, drawn back
      const e=[-Math.cos(open)*arm*d,0,s*(half+Math.sin(open)*arm*d)];bar([d*.7,0,s*(half-d*.5)],e,d*.42,ash,d*.25,14);ring(e,d*.27,d*.07,iron,[0,-s*(Math.PI/2-open)+Math.PI/2,0],16)
      cord(e,[-drawn*d,d*.1,0])
    }
    return -drawn*d
  }
  /** The case with its slider, from a little before the spring to the back. */
  function stock(front,long,wide,deep,look=oak){box([front-long/2,-deep*.6,0],[long,deep,wide],look);box([front-long/2,-deep*.02,0],[long*.98,deep*.2,wide*.55],ash);for(const s of [-1,1])box([front-long*.62,-deep*.5,s*(wide/2+.006)],[long*.5,deep*.22,.012],iron)}
  /** A round post on a base with struts. */
  function post(high,r,reach,struts=3){
    bar([0,0,0],[0,high,0],r*1.15,oak,r,20);ring([0,high*.96,0],r*1.05,r*.18,iron,[Math.PI/2,0,0],22);ring([0,high*.3,0],r*1.14,r*.18,iron,[Math.PI/2,0,0],22)
    for(let i=0;i<struts;i++){const a=i/struts*Math.PI*2+Math.PI;bar([0,r*.7,0],[Math.cos(a)*reach,r*.7,Math.sin(a)*reach],r*.75,oak,r*.65,10);bar([Math.cos(a)*reach*.9,r*.8,Math.sin(a)*reach*.9],[Math.cos(a)*r,high*.62,Math.sin(a)*r],r*.55,oak,r*.5,10)}
  }
  return {cord,bolt,winch,springs,stock,post}
}
export const engines={
  'gr-gastraphetes':({k,p})=>{
    const {at,box,bar,tube,loft}=k,m=machine(k,p)
    box([-.1,.02,0],[1.7,.04,.5],dark);for(const [x,h] of [[.42,.3],[-.62,.27]])for(const s of [-1,1])bar([x,.03,s*.1],[x,h,s*.015],.018,dark)
    at([0,.36,0],[0,0,.04],()=>{
      m.stock(.72,1.45,.075,.09);box([-.2,.012,0],[1.15,.022,.036],ash)
      // The bow of horn, wood and sinew, drawn, with the string held by the claw
      for(const s of [-1,1]){tube([[.66,-.02,0],[.63,-.02,s*.24],[.5,-.02,s*.48],[.33,-.02,s*.64],[.27,-.02,s*.7]],[[.02,.032],[.019,.032],[.017,.028],[.013,.02],[.01,.013]],horn,{n:12,across:[1,0,0]});m.cord([.27,-.02,s*.69],[-.25,.035,0])}
      box([.66,-.02,0],[.07,.075,.12],oak);for(const s of [-1,1])m.cord([.7,.03,s*.05],[.6,-.075,s*.05]);box([-.27,.045,0],[.05,.03,.04],iron);bar([-.3,.06,0],[-.42,.05,0],.007,iron)
      m.bolt([.72,.04,0],.86,.008)
      for(const s of [-1,1])for(let i=0;i<14;i++)box([-.62+i*.045,-.02,s*.045],[.022,.02,.012],iron)
      // The archer leaned with the belly on this fork to push the slider back
      tube([[-.66,-.05,.24],[-.8,-.05,.16],[-.84,-.05,0],[-.8,-.05,-.16],[-.66,-.05,-.24]],[.03,.034,.04,.034,.03],oak,{n:12,across:[0,1,0]});box([-.78,-.05,0],[.14,.06,.07],oak)
    })
    return 2.6
  },
  'gr-polybolos':({k,p})=>{
    const {at,box,bar,ring}=k,m=machine(k,p),d=.075
    m.post(.9,.055,.62)
    at([0,1.0,0],[0,0,.08],()=>{
      const half=d*3.6;m.springs(d,half,{drawn:9.5});m.stock(.22,1.75,.13,.12)
      // The magazine that lets one bolt fall after the other, and the flat chain at the sides
      for(const s of [-1,1])k.loft([-.006,.006].map(q=>[[-.75,.04,s*.045+q],[-.09,.04,s*.045+q],[-.09,.34,s*.1+q],[-.75,.34,s*.1+q]]),oak);box([-.42,.34,0],[.66,.012,.2],oak);for(let i=0;i<4;i++)for(let j=0;j<=i;j++)bar([-.74,.1+i*.05,(j-i/2)*.045],[-.1,.1+i*.05,(j-i/2)*.045],.009,ash);bar([-.72,.055,0],[-.1,.055,0],.03,dark,.03,16)
      for(const s of [-1,1]){for(const x of [.08,-1.38])k.turned([[-.02,0],[-.02,.055],[.02,.055],[.02,0]],bronze,{centre:[x,-.06,s*.1],turn:[0,Math.PI/2,0],n:10});for(let i=0;i<26;i++)for(const y of [-.005,-.115])box([.06-i*.0562,y,s*.1],[.046,.012,.026],i%2?iron:bronze)}
      m.winch(-1.38,-.06,.17,.028,.24);m.bolt([.5,.03,0],.7,.009)
    })
    return 2
  },
  'gr-lithobolos':({k,p})=>{
    const oak=['#94703f','wood'];const {at,box,bar,ball}=k,m=machine(k,p,oak),d=.23,H=2.05
    // A trestle of beams carries the case
    for(const s of [-1,1]){box([-1.6,.12,s*1.15],[4.4,.24,.24],oak);for(const x of [.25,-1.5])bar([x,.2,s*1.15],[x-.02,H-.35,s*.36],.1,oak,.09,12);bar([-3.6,.2,s*1.15],[-2.9,1.05,s*.3],.085,oak)}
    for(const x of [.3,-1.5,-3.5])box([x,.14,0],[.26,.2,2.5],oak);for(const x of [.24,-1.52])box([x,H-.42,0],[.22,.2,1],oak)
    at([0,H,0],[0,0,.24],()=>{
      const half=d*3.1,back=m.springs(d,half,{high:4.4,arm:5.6,drawn:9.4,open:.85})
      for(const s of [-1,1]){box([-1.75,-.2,s*.26],[4.2,.24,.12],oak);box([-1.75,-.05,s*.15],[4.1,.06,.09],ash)}for(let i=0;i<9;i++)box([.2-i*.48,-.22,0],[.1,.12,.5],oak)
      ball([back+.12,.1,0],.105,stone,{n:26});box([back-.02,.06,0],[.12,.14,.26],hide);box([back-.18,.02,0],[.22,.1,.16],iron);bar([back-.28,0,0],[-3.5,-.02,0],.018,rope)
      m.winch(-3.6,-.04,.42,.065,.75)
    })
    p.pile(.8,1.55,.105,stone,3);return .82
  },
  'ro-scorpion':({k,p})=>{
    const {at,box,bar}=k,m=machine(k,p),d=.077
    m.post(.92,.05,.66)
    at([0,1.03,0],[0,0,.1],()=>{
      const half=d*3.5,back=m.springs(d,half,{drawn:9.2});m.stock(.2,1.46,.12,.11);box([.09,0,0],[.03,.09,.13],iron)
      box([back-.05,.045,0],[.11,.045,.06],iron);bar([back-.1,.06,0],[back-.22,.1,0],.008,iron);bar([back-.1,.03,0],[-1.16,.02,0],.008,rope);m.winch(-1.2,-.02,.15,.026,.26);m.bolt([.02,.035,0],.62,.011,['#a8452f','paint'])
    })
    bar([-.05,.42,0],[-.85,.02,0],.028,oak);for(let i=0;i<4;i++)m.bolt([.35+.02*i,.02,.62+i*.06],.62,.011,['#a8452f','paint'])
    return 2.1
  },
  'ro-ballista':({k,p})=>{
    const oak=['#6f5539','wood'];const {at,box,bar,ball}=k,m=machine(k,p,oak),d=.29,H=2.75
    for(const s of [-1,1]){box([-1.9,.16,s*1.5],[6.2,.32,.32],oak);for(const x of [.4,-1.9])bar([x,.25,s*1.5],[x-.05,H-.45,s*.5],.14,oak,.12,12);bar([-4.6,.25,s*1.5],[-3.7,1.35,s*.45],.12,oak);bar([.4,.3,s*1.42],[-1.9,1.9,s*.62],.07,oak)}
    for(const x of [.5,-1.9,-4.7])box([x,.18,0],[.34,.28,3.3],oak);for(const x of [.36,-1.95])box([x,H-.55,0],[.28,.26,1.4],oak)
    at([0,H,0],[0,0,.26],()=>{
      const half=d*3.2,back=m.springs(d,half,{high:4.6,arm:5.8,drawn:9.6,open:.85})
      for(const s of [-1,1]){box([-2.3,-.26,s*.34],[5.6,.32,.16],oak);box([-2.3,-.06,s*.2],[5.4,.08,.12],ash);for(let i=0;i<7;i++)box([.2-i*.82,-.26,s*.43],[.1,.34,.02],iron)}for(let i=0;i<10;i++)box([.2-i*.6,-.28,0],[.13,.16,.62],oak)
      // Plates of iron hold the frame together
      for(const s of [-1,1])for(const y of [-1,1])box([.32,y*.78,s*half],[.03,.34,.9],iron)
      ball([back+.16,.12,0],.135,stone,{n:28});box([back-.02,.08,0],[.16,.18,.36],hide);box([back-.24,.03,0],[.3,.13,.2],iron);bar([back-.36,0,0],[-4.7,-.02,0],.024,rope)
      m.winch(-4.85,-.04,.55,.085,.95)
    })
    p.pile(1.1,2,.135,stone,3);return .62
  },
  'ro-carroballista':({k,p})=>{
    const {at,box,bar,tube,ring,turned}=k,m=machine(k,p),d=.08,R=.52
    // The cart, with its pole for two mules
    for(const s of [-1,1]){p.wheel([0,R,s*.72],R,oak,{n:10,s,rim:.05,hub:.09});box([-.1,R+.16,s*.44],[1.7,.12,.09],oak);box([-.15,R+.42,s*.47],[1.5,.36,.03],red);for(const x of [-.8,-.15,.5])box([x,R+.42,s*.495],[.05,.38,.03],oak)}
    bar([0,R,-.82],[0,R,.82],.04,iron);for(let i=0;i<9;i++)box([-.82+i*.18,R+.24,0],[.165,.03,.94],pine);bar([.6,R+.14,0],[2.6,R+.2,0],.045,oak,.035);bar([2.5,R+.22,-.55],[2.5,R+.22,.55],.035,oak);box([-.93,R+.34,0],[.03,.2,.94],red)
    bar([.1,R+.24,0],[.1,1.42,0],.06,oak);for(const s of [-1,1])bar([-.4,R+.26,s*.3],[.08,1.28,s*.03],.035,oak)
    at([.1,1.5,0],[0,0,.08],()=>{
      // The frame is of iron: two closed cylinders of bronze, a ladder below, an arch above that leaves the aim free
      const half=.34,h=.3
      for(const s of [-1,1]){turned([[-h/2,0],[-h/2,d*.75],[h/2,d*.75],[h/2,0]],bronze,{centre:[0,0,s*half],turn:[0,0,Math.PI/2],n:28});for(const y of [-1,1]){turned([[0,d*.95],[.02,d*.95],[.03,d*.7],[.07,d*.7],[.07,0]],bronze,{centre:[0,y*h/2,s*half],turn:[0,0,y*Math.PI/2],n:26});bar([-d*.8,y*(h/2+.075),s*half],[d*.8,y*(h/2+.075),s*half],.011,iron)}
        for(const x of [-.075,.075])bar([x,-h/2-.02,s*half],[x,h/2+.02,s*half],.011,iron)
        const e=[-.42,0,s*(half+.3)];bar([.03,0,s*(half-.03)],e,.024,iron,.015,12);m.cord(e,[-.66,.02,0])}
      for(const y of [-h/2-.02])for(const x of [-.05,.05])bar([x,y,-half],[x,y,half],.013,iron);tube([[0,h/2+.02,-half],[0,h/2+.06,-half*.6],[0,h/2+.17,-half*.24],[0,h/2+.2,0],[0,h/2+.17,half*.24],[0,h/2+.06,half*.6],[0,h/2+.02,half]],Array(7).fill(.016),iron,{n:10,across:[1,0,0]})
      m.stock(.2,1.42,.11,.1);box([-.7,.04,0],[.1,.04,.055],iron);bar([-.76,.03,0],[-1.12,.02,0],.008,rope);m.winch(-1.16,-.02,.15,.026,.24);m.bolt([.04,.035,0],.62,.01,['#a8452f','paint'])
    })
    for(let i=0;i<5;i++)m.bolt([-.05,R+.29+(i%2)*.03,-.3+i*.045],.62,.01,['#a8452f','paint']);return 1.75
  },
  'ro-onager':({k,p})=>{
    const oak=['#7a5d3e','wood'];const {at,box,bar,ball,ring,turned,tube,pad}=k,m=machine(k,p,oak),y=.62
    // Two beams of oak, bowed up in the middle, joined like a frame saw
    for(const s of [-1,1]){p.plate([[1.7,.3],[1.7,.62],[.8,.9],[-.6,.9],[-2.3,.62],[-2.3,.3],[-.6,.42],[.8,.42]],s*.5,.26,oak);for(const x of [1.45,-2.0]){p.wheel([x,.27,s*.78],.27,oak,{n:4,s,rim:.06,hub:.08})}}
    for(const x of [1.45,.75,-1.1,-2.0])box([x,x>1||x<-1.5?.46:.6,0],[.2,.2,.86],oak);for(const x of [1.45,-2.0])bar([x,.27,-.86],[x,.27,.86],.045,iron)
    // The thick twisted rope through both beams, with the pins that tighten it
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;bar([Math.cos(a)*.1,y+Math.sin(a)*.1,-.68],[Math.cos(a+1.6)*.1,y+Math.sin(a+1.6)*.1,.68],.055,i%2?rope:sinew,.055,8)}
    for(const s of [-1,1]){turned([[0,.24],[.05,.24],[.06,.17],[.14,.17],[.14,0]],iron,{centre:[0,y,s*.63],turn:[0,-s*Math.PI/2,0],n:26});bar([-.26,y,s*.8],[.26,y,s*.8],.035,iron)}
    // The arm stands up from the rope, the sling hangs at its end
    const top=[-1.32,2.3,0];bar([.02,y-.12,0],top,.1,ash,.06,16);for(const f of [.25,.45,.65,.85]){ring([top[0]*f,y+(top[1]-y)*f,0],.092-.03*f,.014,rope,[0,Math.PI/2,-.9],18)}
    bar(top,[-1.42,2.46,0],.018,iron);for(const s of [-1,1])tube([[-1.4,2.4,0],[-1.75,1.95,s*.05],[-1.98,1.55,s*.09]],[.012,.012,.012],rope,{n:7});ball([-2.02,1.48,0],.135,stone,{n:24});pad([-2.02,1.4,0],[.34,.05,.24],hide,[],.02)
    // The frame with a sack of chaff stops the arm
    for(const s of [-1,1]){bar([.72,.8,s*.42],[.46,1.95,s*.42],.075,oak);bar([1.5,.55,s*.42],[.5,1.75,s*.42],.06,oak)}bar([.47,1.92,-.52],[.47,1.92,.52],.07,oak);bar([.6,1.38,-.5],[.6,1.38,.5],.05,oak);pad([.36,1.62,0],[.26,.66,.8],flax,[0,0,.22],.1);for(const q of [-.24,0,.24])ring([.36,1.62,q],.26,.012,rope,[0,0,.22],24)
    m.winch(-1.75,.8,.62,.075,.7);bar([-1.0,1.93,0],[-1.7,.86,0],.02,rope)
    p.pile(-.6,1.25,.135,stone,2);return 1.05
  },
  'cn-triple-bow':({k,p})=>{
    const oak=['#6b4a35','wood'];const {at,box,bar,tube}=k,m=machine(k,p,oak),y=1.05
    // A heavy bed on four legs
    for(const s of [-1,1]){for(const x of [.95,-1.55])box([x,.5,s*.38],[.13,1,.12],oak);box([-.3,.24,s*.38],[2.6,.12,.08],oak);box([-.3,.92,s*.38],[2.9,.14,.1],oak)}for(const x of [.95,-1.55])for(const h of [.24,.92])box([x,h,0],[.1,.12,.8],oak)
    box([-.25,y,0],[3.5,.15,.2],oak);box([-.25,y+.085,0],[3.4,.03,.1],ash)
    // Two bows look forward, the third to the back; their strings are joined and pull together
    const bow=(x,dir,w,pull)=>{for(const s of [-1,1]){tube([[x,y,0],[x-dir*.03,y,s*w*.35],[x-dir*.17,y,s*w*.7],[x-dir*.36,y,s*w]],[[.035,.05],[.034,.05],[.028,.04],[.016,.022]],horn,{n:12,across:[1,0,0]});m.cord([x-dir*.36,y,s*w],[pull,y+.1,0])}box([x,y,0],[.12,.2,.3],oak);for(const q of [-.07,.07])k.ring([x,y,q],.075,.012,rope,[],18)}
    bow(1.35,1,1.15,-.55);bow(.85,1,1.2,-.6);bow(-1.35,-1,1.1,-.62)
    box([-.68,y+.12,0],[.16,.1,.1],bronze);bar([-.74,y+.14,0],[-.78,y+.32,0],.016,bronze)
    // The bolt is as thick as a spear, with fins of iron
    bar([-.6,y+.13,0],[1.75,y+.13,0],.022,ash);k.loft([[1.75,.03],[1.84,.055],[2.1,.002]].map(([x,w])=>[[x,y+.13,-w],[x,y+.13+w*.6,0],[x,y+.13,w],[x,y+.13-w*.6,0]]),iron);for(const a of [.3,2.39,4.49])at([-.35,y+.13,0],[a,0,0],()=>box([0,.07,0],[.36,.12,.006],iron))
    m.winch(-1.75,y-.02,.5,.07,.6);for(const s of [-1,1])bar([-1.68,y+.06,s*.05],[-.76,y+.11,s*.03],.014,rope)
    for(const i of [0,1]){bar([-1,.03,.9+i*.14],[1.2,.03,.9+i*.14],.022,ash);k.loft([[1.2,.03],[1.29,.055],[1.55,.002]].map(([x,w])=>[[x,.03,.9+i*.14-w],[x,.03+w*.5,.9+i*.14],[x,.03,.9+i*.14+w],[x,.03-w*.5,.9+i*.14]]),iron)}
    return 1.2
  },
  'cn-traction':({k,p})=>{
    const oak=['#8b7350','wood'];const {at,box,bar,ball,ring,tube,pad}=k,H=3.9
    // Four posts carry the axle of the pole
    for(const s of [-1,1]){for(const x of [-1.25,1.25])bar([x,0,s*1.15],[x*.12,H,s*.8],.1,oak,.08,14);bar([-1.05,.55,s*1.1],[1.05,.55,s*1.1],.06,oak);bar([-.62,2,s*.95],[.62,2,s*.95],.05,oak);ring([0,H-.02,s*.8],.13,.03,iron,[],20)}
    for(const x of [-1.1,1.1])bar([x,.5,-1.1],[x,.5,1.1],.06,oak);bar([0,H,-.98],[0,H,.98],.1,oak,.1,18)
    // The pole is a bundle of several rods bound with cord
    const a=.42,front=[1.75*Math.cos(a),H+1.75*Math.sin(a),0],back=[-5*Math.cos(a),H-5*Math.sin(a),0];at([0,H,0],[0,0,a],()=>{for(const [y,z] of [[.06,.05],[.06,-.05],[-.05,.05],[-.05,-.05],[0,0]])bar([1.75,y,z],[-5,y*.45,z*.45],.055,ash,.032,10);for(let i=0;i<14;i++)ring([1.6-i*.48,0,0],.125-i*.0045,.016,rope,[0,Math.PI/2,0],18);bar([1.68,0,-.75],[1.68,0,.75],.06,oak)})
    // One rope for each two pullers
    for(let i=0;i<9;i++)for(let j=0;j<4;j++){const z=-.7+i*.175,x=1.05+j*.55;tube([[front[0]-.05,front[1]-.03,z],[front[0]*.6+x*.4+.1,2.7,z*1.5],[x+.35,1.15,z*(2+j*.12)]],[.014,.013,.011],rope,{n:6,steps:3});bar([x+.35,1.17,z*(2+j*.12)],[x+.36,.95,z*(2+j*.12)],.022,rope,.014,8)}
    // The sling with its stone lies at the lower end
    for(const s of [-1,1])tube([back,[back[0]-.35,back[1]-.55,s*.12],[back[0]+.3,.32,s*.14]],[.014,.014,.014],rope,{n:7});pad([back[0]+.42,.2,0],[.5,.05,.34],hide,[],.02);ball([back[0]+.42,.35,0],.15,stone,{n:24});for(let i=0;i<5;i++)ball([-4.2-i%3*.33,.15,1.1+Math.floor(i/3)*.34],.15,stone,{n:18})
    return .62
  },
  'trebuchet':({k,p})=>{
    const oak=['#75593c','wood'];const {at,box,bar,ball,ring,tube,pad,wedge}=k,H=7.6
    // The base frame and two trestles
    for(const s of [-1,1]){box([-1.2,.25,s*2.1],[14,.5,.5],oak);for(const x of [-3.6,3.6])bar([x,.4,s*2.1],[x*.04,H+.3,s*1.15],.26,oak,.21,14);bar([0,.4,s*2.1],[0,H-.2,s*1.2],.24,oak,.2,14);for(const [y,w] of [[2.4,2.55],[4.6,1.45]])bar([-w,y,s*(2.1-.95*y/H)],[w,y,s*(2.1-.95*y/H)],.15,oak);bar([0,.4,s*4.1],[0,H*.62,s*1.6],.17,oak);box([0,.2,s*3.2],[.45,.4,2.4],oak);ring([0,H,s*1.12],.3,.07,iron,[],24)
      for(let i=0;i<9;i++)box([-.42,.75+i*.7,s*(2.32-.1*i)],[.5,.07,.07],ash)}
    for(const x of [-7.9,-4.6,-2.2,3.4,5.5])box([x,.25,0],[.45,.42,4.4],oak);bar([0,H,-1.75],[0,H,1.75],.19,iron,.19,20)
    // The beam, held down at the long end, and the box full of earth and lead
    const a=.82,at0=(x,y=0)=>[x*Math.cos(a)-y*Math.sin(a),H+x*Math.sin(a)+y*Math.cos(a),0]
    at([0,H,0],[0,0,a],()=>{k.loft([[2.9,.42,.36],[0,.44,.38],[-5,.3,.26],[-9.8,.15,.14]].map(([x,h,w])=>[[x,-h,-w],[x,h,-w],[x,h,w],[x,-h,w]]),oak);for(let i=0;i<11;i++)box([2.6-i*1.1,0,0],[.12,.96-.06*i,.86-.055*i],iron)})
    const hang=at0(2.5);bar([hang[0],hang[1],-1.05],[hang[0],hang[1],1.05],.15,iron,.15,16)
    for(const s of [-1,1])for(const x of [-1.05,1.05])bar([hang[0],hang[1],s*.8],[hang[0]+x,hang[1]-2.2,s*.92],.1,oak)
    wedge([hang[0]-1.05,hang[0]+1.05,.78],hang[1]-5,[hang[0]-1.45,hang[0]+1.45,.95],hang[1]-2.1,dark);for(const y of [-4.7,-3.6,-2.4])for(const s of [-1,1])box([hang[0],hang[1]+y,s*(.83+.045*(y+4.7))],[2.4+.28*(y+4.7),.14,.06],iron);for(let i=0;i<40;i++)ball([hang[0]-1.2+(i%8)*.34,hang[1]-2.08,-.75+Math.floor(i/8)*.36],[.22,.12,.2],['#5a4a38','paint'],{n:8})
    // The sling lies in its channel with the stone
    const tip=at0(-9.8);box([-3.6,.55,0],[7.6,.1,.9],pine);for(const s of [-1,1])box([-3.6,.68,s*.45],[7.6,.24,.08],oak)
    bar(tip,[tip[0]-.35,tip[1]-.3,0],.05,iron);for(const s of [-1,1])tube([[tip[0]-.25,tip[1]-.2,0],[tip[0]-.2,.75,s*.15],[-3,.66,s*.22],[-.9,.7,s*.24]],[.035,.035,.035,.035],rope,{n:7});pad([-.6,.66,0],[1,.09,.62],hide,[],.03);ball([-.55,.93,0],.24,stone,{n:26})
    // Two great wheels wind the beam down
    for(const s of [-1,1]){ring([-7,1.35,s*1.6],1.05,.08,oak,[],40);for(let i=0;i<4;i++){const q=i*Math.PI/4;bar([-7+Math.cos(q)*1.05,1.35+Math.sin(q)*1.05,s*1.6],[-7-Math.cos(q)*1.05,1.35-Math.sin(q)*1.05,s*1.6],.05,oak)}box([-7,.9,s*1.25],[.4,1.3,.25],oak)}
    bar([-7,1.35,-1.75],[-7,1.35,1.75],.16,oak,.16,18);bar([-7,1.35,-.5],[-7,1.35,.5],.24,rope,.24,18);bar([-7,1.55,0],[tip[0]+.4,tip[1]+.2,0],.035,rope)
    p.pile(2.6,4.4,.24,stone,3);return .3
  },
  'springald':({k,p})=>{
    const oak=['#80603e','wood'];const {at,box,bar,turned}=k,m=machine(k,p,oak),H=1.35,w=.95
    // A frame of beams like a bedstead, the springs of hair stand at its front corners and the arms turn inwards
    for(const s of [-1,1]){box([-.6,.62,s*w],[2.9,.16,.16],oak);box([-.6,H+.62,s*w],[2.9,.16,.16],oak);for(const x of [.75,-.6,-1.95])box([x,(H+.7)/2,s*w],[.17,H+.7,.17],oak);bar([-.7,.72,s*w],[.6,H+.5,s*w],.045,oak)
      for(let i=0;i<9;i++){const a=i/9*Math.PI*2;bar([.4+Math.cos(a)*.06,.55,s*(w-.24)+Math.sin(a)*.06],[.4+Math.cos(a+1.4)*.06,H+.72,s*(w-.24)+Math.sin(a+1.4)*.06],.038,i%2?dark:rope,.038,8)}
      for(const y of [.52,H+.74])at([.4,y,s*(w-.24)],[0,0,y>1?Math.PI/2:-Math.PI/2],()=>{turned([[0,.15],[.05,.15],[.05,0]],iron,{n:22});bar([.07,0,-.17],[.07,0,.17],.025,iron)})
      const e=[-.32,1.32,s*.2];bar([.44,1.32,s*(w-.2)],e,.05,ash,.032,12);m.cord(e,[-.95,1.34,0])}
    for(const x of [.75,-1.95])for(const y of [.62,H+.62])box([x,y,0],[.17,.16,w*2],oak);for(const y of [.62,H+.62])box([.4,y,0],[.24,.14,w*2],oak)
    box([-.55,1.24,0],[3.3,.1,.16],oak);box([-.55,1.3,0],[3.1,.03,.07],ash);for(const x of [.75,-1.95])box([x,.92,0],[.12,.6,.14],oak)
    // A long screw draws the string back
    bar([-1.02,1.34,0],[-2.75,1.34,0],.035,iron,.035,16);for(let i=0;i<34;i++)k.ring([-1.35-i*.04,1.34,0],.037,.008,iron,[0,Math.PI/2,.12],14);box([-1.0,1.34,0],[.12,.1,.12],iron);box([-1.95,1.34,0],[.2,.24,.3],oak);for(let i=0;i<2;i++){const a=.5+i*Math.PI/2;bar([-2.7,1.34+Math.cos(a)*.45,Math.sin(a)*.45],[-2.7,1.34-Math.cos(a)*.45,-Math.sin(a)*.45],.022,ash)}
    m.bolt([.3,1.36,0],1.2,.024,['#b08d45','metal']);for(let i=0;i<3;i++)m.bolt([.5,.03,1.4+i*.12],1.2,.022,['#b08d45','metal']);return 1.35
  },
  'kr-hwacha':({k,p})=>{
    const {at,box,bar,turned}=k,R=.44
    for(const s of [-1,1]){p.wheel([0,R,s*.62],R,oak,{n:12,s,rim:.05,hub:.08});p.plate([[.45,.78],[.45,.9],[-.35,.9],[-2.05,.5],[-2.05,.38],[-.35,.76]],s*.42,.08,oak);box([.02,R+.24,s*.42],[.16,.36,.1],oak);bar([-2.0,.44,s*.42],[-2.25,.44,s*.42],.03,oak)}
    bar([0,R,-.72],[0,R,.72],.04,iron);for(const x of [.35,-.35,-1.15,-1.9])box([x,x>-.4?.84:.84-(-x-.35)*.24,0],[.09,.08,.86],oak)
    // The launcher: a board with a hundred holes, an arrow with its charge in each
    at([-.1,1.02,0],[0,0,.42],()=>{
      box([.12,.3,0],[.34,.62,1.16],red);box([.3,.3,0],[.02,.66,1.2],oak);for(const y of [-.03,.63])box([.12,y,0],[.4,.05,1.22],oak);for(const s of [-1,1])box([-.25,.02,s*.5],[.9,.06,.08],oak)
      for(let r=9;r>=0;r--)k.flies(()=>{const y=.035+r*.0585;k.muzzle([.7,y,0],.03,'rocket');for(let c=0;c<10;c++){const z=-.5+c*.111;bar([-.52,y,z],[.62,y,z],.0055,ash,.0055,6);k.loft([[.62,.009],[.65,.014],[.7,.001]].map(([x,w])=>[[x,y,z-w],[x,y+w,z],[x,y,z+w],[x,y-w,z]]),iron);bar([.36,y-.004,z],[.5,y-.004,z],.013,['#cbb892','cloth'],.013,8);box([-.46,y,z],[.1,.026,.002],['#e6dfc8','paint'])}})
    })
    return 1.9
  }
}
