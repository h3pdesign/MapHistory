import {looks} from './greatGuns.js'
import {mix,move,pivot,slinger,solve,span,thrower} from './motion.js'

// The engines from before the cannon: bolt-throwers, stone-throwers and trebuchets. All measures in metres. How they move: motion.js. What the old texts give is named in docs/armies.md, the rest is estimated.
const {iron,bronze,oak,dark,stone,rope,black}=looks,horn=['#b9a27a','wood'],sinew=['#d8c9a4','fur'],hide=['#7a5a3c','leather'],flax=['#cfc3a0','cloth'],ash=['#a07a4c','wood'],pine=['#b08a58','wood'],red=['#8c2f22','paint'],fletch=['#a8452f','paint']

/** What several of the engines share. The last value is the wood of the frame. */
export function machine(k,p,oak=looks.oak){
  const {at,frame,box,bar,ring,tube,loft}=k,{crisp,sheet,hex,brick,crown}=p.kit
  const way=(a,b)=>b.map((q,i)=>q-a[i]),between=(a,b,f)=>a.map((q,i)=>q+(b[i]-q)*f)
  /** A squared timber from a to b, h high and w wide, its edges taken off. At parts of its length sit bands of iron and pegs of wood. */
  function beam(a,b,h,w=h,look=oak,{bands=[],pegs=[],up=[0,1,0]}={}){
    const l=Math.hypot(...way(a,b)),c=Math.min(h,w)*.12,cut=(x,e=0)=>{const H=h/2+e,W=w/2+e;return [[x,-H,c-W],[x,-H,W-c],[x,c-H,W],[x,H-c,W],[x,H,W-c],[x,H,c-W],[x,H-c,-W],[x,c-H,-W]]},e=Math.min(h,w)*.03+.001,q=Math.min(.09,h*.45)
    frame(a,way(a,b),up,()=>{
      loft([cut(0),cut(l)],look)
      for(const f of bands){loft([cut(l*f-q/2,e),cut(l*f+q/2,e)],iron);for(const s of [-1,1])hex([l*f,0,s*(w/2+e)],[0,0,s],q*.2,iron)}
      for(const f of pegs)for(const s of [-1,1])hex([l*f,0,s*w/2],[0,0,s],Math.min(.035,h*.14),dark,Math.min(.012,h*.06))
    })
  }
  /** A rope of n strands laid around each other. */
  function twist(a,b,r,{n=3,look=rope,other=look,turns=Math.hypot(...way(a,b))/(r*11)}={}){
    const l=Math.hypot(...way(a,b)),full=n>4,thick=full?r*3/n:r*.56,R=r-thick,m=Math.max(2,Math.ceil(turns*6))
    frame(a,way(a,b),[0,1,0],()=>{
      for(let j=0;j<n;j++)tube(Array.from({length:m+1},(_,i)=>{const q=(j/n+i/m*turns)*Math.PI*2;return [l*i/m,Math.cos(q)*R,Math.sin(q)*R]}),Array(m+1).fill(thick),j%2?other:look,{n:5,steps:1})
      if(full)bar([0,0,0],[l,0,0],R,look,R,10)
    })
  }
  const cable=(places,r,o)=>{for(let i=1;i<places.length;i++)twist(places[i-1],places[i],r,o)}
  const cord=(...places)=>{for(let i=1;i<places.length;i++)twist(places[i-1],places[i],.007,{look:sinew,turns:7})}
  /** Rope r thick, wound around a drum of radius R that lies along z. */
  function coil(x,y,z0,z1,R,r,look=rope){const turns=(z1-z0)/(r*2.05),m=Math.ceil(turns*10);tube(Array.from({length:m+1},(_,i)=>{const a=i/m*turns*Math.PI*2;return [x+Math.cos(a)*(R+r*.8),y+Math.sin(a)*(R+r*.8),z0+(z1-z0)*i/m]}),Array(m+1).fill(r),look,{n:5,steps:1})}
  /** A wheel with n teeth that lean one way. */
  const teeth=(R,n)=>Array.from({length:n},(_,i)=>[[.8,0],[1,.12]].map(([f,o])=>{const a=(i+o)/n*Math.PI*2;return [Math.cos(a)*R*f,Math.sin(a)*R*f]})).flat()
  /** A bolt along x with its head in front, bound with sinew, and three feathers. */
  function bolt([x,y,z],long,r,feather=['#8f8a78','paint']){
    const u=Math.max(.7,long/.8)
    bar([x-long,y,z],[x-long*.45,y,z],r*.78,ash,r*1.06,10);bar([x-long*.45,y,z],[x,y,z],r*1.06,ash,r*.86,10)
    for(const [f,l] of [[.99,.012],[.77,.012],[.02,.03]])bar([x-long*f,y,z],[x-long*f+l*u,y,z],r*1.12,f<.1?iron:sinew,r*1.12,10)
    bar([x,y,z],[x+.05*u,y,z],r*1.18,iron,r*.72,10);loft([[.045,.7],[.062,1.75],[.075,1.8],[.17,.04]].map(([d,w])=>[[x+d*u,y,z-r*w],[x+d*u,y+r*w,z],[x+d*u,y,z+r*w],[x+d*u,y-r*w,z]]),iron)
    for(const a of [0,2.09,4.19])at([x-long*.88,y,z],[a,0,0],()=>at([0,0,-.0015],[],()=>sheet([[-long*.095,r*.7],[-long*.085,r*2.9],[-long*.06,r*3.4],[long*.03,r*3],[long*.075,r*1.7],[long*.1,r*.8]],.003,feather)))
  }
  /** A roller across the frame, with rope on it, toothed wheels, their catches and bars to turn it. turned: its angle in a state of the cycle. */
  function winch(x,y,half,r,arm=r*4,turned=()=>0){
    k.moves(s=>pivot([x,y,0],turned(s),'z'),()=>roller(half,r,arm))
    for(const s of [-1,1])at([x+r*1.75,y+r*1.75,s*half*.86],[0,0,-2.2],()=>{brick([r*.65,0,0],[r*1.7,r*.32,r*.4],iron);bar([0,0,-r*.5],[0,0,r*.5],r*.2,iron,r*.2,8)})
  }
  function roller(half,r,arm,x=0,y=0){
    bar([x,y,-half],[x,y,half],r,oak,r,20);coil(x,y,-half*.5,half*.5,r,Math.max(.006,r*.16))
    for(const s of [-1,1]){
      const z=s*half*.86,o=s*(half+r*1.5)
      at([x,y,z-r*.18],[],()=>sheet(teeth(r*1.95,18),r*.36,iron))
      beam([x,y,s*half],[x,y,s*(half+r*3)],r*1.7,r*1.7,oak,{up:[Math.cos(.5),Math.sin(.5),0]});for(const q of [.25,2.75]){const n=s*(half+r*q);at([x,y,n],[0,0,.5],()=>brick([0,0,0],[r*1.86,r*1.86,r*.3],iron))}
      for(let i=0;i<2;i++){const a=i*Math.PI/2+.5,z=o+s*(i-.5)*r*.7,c=Math.cos(a),e=Math.sin(a);bar([x,y,z],[x+c*arm,y+e*arm,z],r*.34,ash,r*.25,10);bar([x,y,z],[x-c*arm,y-e*arm,z],r*.34,ash,r*.25,10)}
    }
  }
  /** Lock and claw that hold the string: two fingers on a pin, and the bar below them that lets them go. u is their size. */
  function lock(x,y,u,ride=()=>0){
    k.moves(s=>move(x+ride(s),y,0),()=>{
      const x=0,y=0;brick([x-u*1.1,y+u*.15,0],[u*3.2,u*.3,u*1.5],iron);for(const s of [-1,1])brick([x-u*.7,y+u*.65,s*u*.62],[u*.8,u*.8,u*.2],iron)
      bar([x-u*.7,y+u*.8,-u*.85],[x-u*.7,y+u*.8,u*.85],u*.14,iron,u*.14,8);tube([[x-u*2,y+u*.42,0],[x-u*2.7,y+u*.5,u*.1],[x-u*3.2,y+u*.4,u*.8],[x-u*3.4,y+u*.45,u*1.6]],[u*.16,u*.16,u*.13,u*.17],iron,{n:7,steps:3})
    })
    k.moves(s=>pivot([x-u*.7+ride(s),y+u*.8,0],(1-s.hook)*.95,'z'),()=>{for(const s of [-1,1])tube([[-u*1.5,-u*.05,s*u*.12],[0,u*.25,s*u*.16],[u*.95,u*.15,s*u*.3],[u*1.12,-u*.6,s*u*.3]],[u*.17,u*.22,u*.2,u*.1],iron,{n:7,steps:3})})
  }
  /** A rope between two places that move. */
  function link(from,to,r,o){const rest=k.rest(),a=from(rest),b=to(rest),l=Math.hypot(...way(a,b));k.moves(s=>span(from(s),to(s),l),()=>twist([0,0,0],[l,0,0],r,o))}
  /** The sling of an arm that slinger() of motion.js moves: two double ropes, the pouch, and the stone, of radius r. The next one comes from pile. */
  function sling(go,{r,rope:thick,wide,pile}){
    const rest=go.state(0),l=Math.hypot(...way(go.tip(rest.a),rest.pouch)),turn=s=>s.lean-rest.lean
    k.moves(s=>span([...go.tip(s.a),0],[...s.pouch,0],l),()=>{for(const s of [-1,1])for(const e of [-1,1])twist([0,0,0],[l-e*r*1.2,r*.35*e,s*wide],thick)})
    k.moves(s=>pivot([...s.pouch,0],turn(s),'z'),()=>at([0,0,0],[0,0,go.level?0:rest.lean+Math.PI/2],()=>{k.pad([0,-r*1.2,0],[r*2.2,r*.22,r*1.7],hide,[],r*.1);for(const e of [-1,1]){k.pad([e*r*1.2,-r*.62,0],[r*.2,r*1.2,r*1.7],hide,[0,0,-e*.45],r*.09);k.pad([0,-r*.7,e*r*1.1],[r*1.9,r*.9,r*.16],hide,[e*.4,0,0],r*.07)}}))
    k.moves(s=>{if(!s.stone)return null;const [x,y,z]=mix(pile,[...s.stone,0],s.load);return s.load<1?move(x,y+Math.sin(s.load*Math.PI)*r*4,z):pivot([x,y,z],turn(s),'z')},()=>k.ball([0,0,0],r,stone,{n:28}))
  }
  /** What is shot: it lies at a place of the slider, flies off, and the next one is lifted there from a place on the ground. */
  function shot(from,draw){k.moves(s=>{if(s.fly===null)return null;const [x,y,z]=mix(from,[0,0,0],s.load);return move(x+s.fly,y-s.fall+Math.sin(s.load*Math.PI)*Math.hypot(...from)*.22,z)},draw)}
  /** Two twisted bundles of cord, held in a frame, with an arm in each: the spring of the ancient engines. d is the hole for the bundle, the measure of every other part. half is the distance of the bundles from the middle. The arms swing from open to shut, their angles to the case. With apart each bundle has a frame of its own, as in the stone-throwers. */
  function springs(d,half,{high=4,arm=7,open=.78,shut=1.2,apart=false,...times}={}){
    const h=high*d,W=half+d*1.55
    // The string keeps its length, so its middle and the angle of the arms go together.
    const e0=[-Math.cos(open)*arm*d,Math.sin(open)*arm*d],b0=[d*.78,-d*.62],tip=b0.map((q,i)=>q+(e0[i]-q)*.945),far=Math.hypot(...tip),first=Math.atan2(tip[1],-tip[0]),wide=a=>half+Math.sin(a)*far-d*.14,long=wide(first+shut-open)*1.012,middle=a=>-Math.cos(a)*far-Math.sqrt(Math.max(0,long*long-wide(a)**2))
    const back=middle(first),travel=middle(first+shut-open)-back,at0=s=>back+travel*(1-s.pull),swing=s=>solve(middle,at0(s),first,first+shut-open)-first-s.shake*.035
    k.cycle(thrower({travel,...times}))
    const plates=apart?[-1,1].map(s=>[[-1.12,-.95],[.7,-1.4],[1.14,-1.15],[1.14,1],[-.7,1.42],[-1.12,1.2]].map(([x,z])=>[x*d,s*half+s*z*d])):[[[-.95*d,-W],[.55*d,-W],[1.02*d,.5*d-W],[1.18*d,-half*.5],[1.22*d,0],[1.18*d,half*.5],[1.02*d,W-.5*d],[.55*d,W],[-.95*d,W],[-1.05*d,W-.2*d],[-1.05*d,.2*d-W]]]
    for(const y of [-1,1]){
      // The boards that carry the bundles, with bands of iron nailed around them
      at([0,y>0?h/2:-h/2-d,0],[-Math.PI/2,0,0],()=>{for(const o of plates){
        sheet(o,d,oak);const cx=o.reduce((s,q)=>s+q[0],0)/o.length,cy=o.reduce((s,q)=>s+q[1],0)/o.length,wide=o.map(([a,b])=>[a+Math.sign(a-cx)*d*.035,b+Math.sign(b-cy)*d*.035])
        for(const z of [.07,.74]){at([0,0,z*d],[],()=>sheet(wide,d*.19,iron));wide.forEach((a,i)=>{const b=wide[(i+1)%wide.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/(d*1.05));let nx=(b[1]-a[1])/l,ny=(a[0]-b[0])/l;if(nx*(a[0]-cx)+ny*(a[1]-cy)<0){nx=-nx;ny=-ny}for(let j=0;j<n;j++){const f=(j+.5)/n;hex([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(z+.095)*d],[nx,ny,0],d*.05,iron,d*.04)}})}
      }})
      if(apart)for(const x of [.62,-.62])beam([x*d,y*(h/2+d*.5),-half+d*.9],[x*d,y*(h/2+d*.5),half-d*.9],d*.62,d*.42,oak,{bands:[.25,.75]})
      // Washers of bronze with holes for the pins, the iron bar, and the cords that go around it
      for(const s of [-1,1])at([0,y*(h/2+d),s*half],[0,0,y*Math.PI/2],()=>{
        brick([d*.04,0,0],[d*.08,d*1.8,d*1.8],iron);for(const a of [-1,1])for(const b of [-1,1])hex([d*.08,a*d*.78,b*d*.78],[1,0,0],d*.07,iron,d*.05)
        crisp([[d*.08,d*.86],[d*.17,d*.86],[d*.17,d*.74],[d*.3,d*.66],[d*.58,d*.63],[d*.62,d*.7],[d*.72,d*.7],[d*.74,d*.66],[d*.74,d*.48],[d*.2,d*.48]],bronze,{n:34});crown(d*.165,d*.8,16,d*.035,black)
        brick([d*.83,0,0],[d*.2,d*.24,d*1.8],iron);for(let i=0;i<5;i++){const z=(i-2)*d*.17;tube([[d*.4,-d*.32,z],[d*.82,-d*.25,z],[d*1.02,0,z],[d*.82,d*.25,z],[d*.4,d*.32,z]],Array(5).fill(d*.085),i%2?rope:sinew,{n:6,steps:2})}
      })
    }
    for(const s of [-1,1]){
      twist([0,-h/2-d*.5,s*half],[0,h/2+d*.5,s*half],d*.46,{n:15,turns:.3,look:sinew,other:rope})
      // The outer post is cut out behind, where the arm swings, and bulges in front
      const side=(b,cut)=>[[-.88,-h/2/d],[.72,-h/2/d],[.72+b*.7,-h*.22/d],[.72+b,0],[.72+b*.7,h*.22/d],[.72,h/2/d],[-.88,h/2/d],...cut?[[-.88,h*.17/d],[-.1,h*.1/d],[-.1,-h*.1/d],[-.88,-h*.17/d]]:[]].map(([x,y])=>[x*d,y*d])
      at([0,0,s*(half+d*1.22)-d*.22],[],()=>sheet(side(.3,true),d*.44,oak));at([0,0,s*(half-d*1.12)-d*.2],[],()=>sheet(side(0,false),d*.4,oak))
      for(const x of [-.28,.62]){brick([x*d,0,s*(half+d*1.455)],[d*.16,h*.98,d*.04],iron);for(let i=0;i<6;i++)hex([x*d,(i-2.5)*h*.175,s*(half+d*1.47)],[0,0,s],d*.05,iron,d*.04)}
      for(const y of [-1,1])for(const x of [-.6,.45])hex([x*d,y*h*.44,s*(half+d*1.44)],[0,0,s],d*.07,dark,d*.03)
      // The arm, drawn back
      const e=[e0[0],0,s*e0[1]],b=[b0[0],0,s*b0[1]],l=Math.hypot(...way(b,e));k.moves(q=>pivot([0,0,s*half],s*swing(q)),()=>frame(b,way(b,e),[0,1,0],()=>{
        loft([[0,.22],[.03,.34],[.12,.42],[.22,.42],[.6,.33],[.93,.2],[.945,.19],[.96,.27],[.99,.26],[1,.18]].map(([f,r])=>Array.from({length:12},(_,i)=>{const a=i/6*Math.PI;return [l*f,Math.cos(a)*r*d,Math.sin(a)*r*d*.86]})),ash,{smooth:true})
        for(const [f,r] of [[.35,.41],[.55,.365],[.75,.31]])for(let i=0;i<3;i++)ring([l*f+i*d*.09,0,0],r*d*.96,d*.05,rope,[0,Math.PI/2,0],16);ring([l*.945,0,0],d*.2,d*.07,sinew,[0,Math.PI/2,0],16)
      }))
      link(q=>{const a=first+swing(q);return [-Math.cos(a)*far,0,s*(half+Math.sin(a)*far)]},q=>[at0(q),d*.12,s*d*.14],Math.max(.006,d*.075),{look:sinew,turns:9})
    }
    k.moves(s=>move(at0(s),d*.12,0),()=>twist([0,0,-d*.15],[0,0,d*.15],Math.max(.007,d*.09),{look:sinew,turns:1}));return {back,travel,middle:at0,ride:s=>travel*(1-s.slide)}
  }
  /** The case with its slider, from a little before the spring to the back. The slider is drawn back as far as the string at back; catches run over the toothed bars at both sides. */
  function stock(front,long,wide,deep,{back,ride},look=oak){
    beam([front-long,-deep*.62,0],[front,-deep*.62,0],deep*.84,wide,look,{bands:[.03,.4,.97]});for(const s of [-1,1])beam([front-long,-deep*.12,s*wide*.4],[front,-deep*.12,s*wide*.4],deep*.26,wide*.2,look)
    const w=wide*.29,y=-deep*.2,h=deep*.32,g=wide*.09,q=x=>[[x,y,-w],[x,y,w],[x,y+h*.6,w],[x,y+h,w*.8],[x,y+h,g],[x,y+h-g*.8,g*.5],[x,y+h-g*.8,-g*.5],[x,y+h,-g],[x,y+h,-w*.8],[x,y+h*.6,-w]];k.moves(s=>move(ride(s),0,0),()=>{loft([q(back-long*.07),q(front-long*.12)],ash);for(const s of [-1,1]){at([back-long*.05,deep*.16,s*wide*.4],[0,0,-.35],()=>brick([-deep*.18,0,0],[deep*.5,deep*.09,wide*.08],iron));bar([back-long*.05,deep*.17,s*w*.7],[back-long*.05,deep*.17,s*wide*.45],deep*.05,iron,deep*.05,8)}})
    const n=30,x0=front-long*.97,x1=front-long*.35,step=(x1-x0)/n,saw=[[x1,0],[x0,0],...Array.from({length:n},(_,i)=>[[x0+i*step,deep*.03],[x0+(i+.2)*step,deep*.13]]).flat(),[x1,deep*.03]]
    for(const s of [-1,1])at([0,.01*deep,s*wide*.4-wide*.035],[],()=>sheet(saw,wide*.07,iron))
    lock(back,y+h,deep*.28,ride)
  }
  /** A post on three sills with struts, and on top the iron fork in which the engine turns and tips. gap is the width of what lies in the fork. */
  function post(high,r,reach,gap,struts=3){
    beam([0,r*.4,0],[0,high,0],r*1.9,r*1.9,oak,{bands:[.32,.97],up:[1,0,0]});k.pad([0,r*.6,0],[r*3.2,r*1.1,r*3.2],oak,[],r*.15)
    for(let i=0;i<struts;i++){const a=i/struts*Math.PI*2+Math.PI,c=Math.cos(a),e=Math.sin(a),q=(f,y)=>[c*f,y,e*f];beam(q(r*1.2,r*.75),q(reach,r*.75),r*1.3,r*1.15,oak,{pegs:[.12],bands:[.93]});beam(q(reach*.84,r*1.3),q(r*.7,high*.64),r*.95,r*.95,oak,{pegs:[.05,.95]});bar(q(reach*.92,0),q(reach*.92,r*.3),r*.7,iron,r*.7,8)}
    crisp([[0,r*1.05],[r*.35,r*1.05],[r*.35,r*.6],[r*.6,r*.6],[r*.6,0]],iron,{centre:[0,high,0],turn:[0,0,Math.PI/2],n:24});brick([0,high+r*.7,0],[r*1.1,r*.22,gap+r*.6],iron);for(const s of [-1,1]){brick([0,high+r*1.6,s*(gap/2+r*.2)],[r*.9,r*2,r*.22],iron);hex([0,high+r*2.1,s*(gap/2+r*.3)],[0,0,s],r*.34,iron,r*.3)}
  }
  return {way,beam,twist,cable,coil,cord,bolt,winch,roller,lock,link,shot,sling,springs,stock,post,between}
}
export const engines={
  'gr-gastraphetes':({k,p})=>{
    const {at,bar,tube,ring}=k,{sheet,brick,crisp,hex}=p.kit,m=machine(k,p)
    k.pad([-.1,.02,0],[1.7,.04,.5],dark,[],.012);for(const [x,h] of [[.42,.3],[-.62,.27]]){for(const s of [-1,1])m.beam([x,.04,s*.11],[x,h,s*.03],.03,.03,dark,{up:[1,0,0]});m.beam([x,.13,-.1],[x,.13,.1],.024,.024,dark);tube([[x,h+.05,-.055],[x,h+.005,-.04],[x,h-.01,0],[x,h+.005,.04],[x,h+.05,.055]],[.008,.012,.014,.012,.008],dark,{n:8,across:[1,0,0]})}
    at([0,.36,0],[0,0,.04],()=>{
      // The limbs are drawn stiff and turn at the grip. The archer pushes the slider back against the ground.
      const root=[.66,-.02,0],tip=[.275,.7],long=.867,far=Math.hypot(tip[0]-root[0],tip[1]),first=Math.atan2(root[0]-tip[0],tip[1]),place=a=>[root[0]-Math.sin(first-a)*far,Math.cos(first-a)*far],middle=a=>{const [x,z]=place(a);return x-Math.sqrt(long*long-z*z)},back=middle(0),travel=middle(.4)-back,at0=s=>back+travel*(1-s.pull),bend=s=>solve(middle,at0(s),0,.4)-s.shake*.03,ride=s=>travel*(1-s.slide)
      k.cycle(thrower({travel,snap:.08,wind:[2.4,4.6],stroke:3,many:14,load:[4.8,5.8],time:6.1,size:.12,winds:false}))
      m.stock(.72,1.36,.075,.075,{back,ride})
      // The bow of horn, wood and sinew, bound with cord, drawn, with the string held by the claw
      for(const s of [-1,1]){
        const places=[[.66,-.02,0],[.655,-.02,s*.1],[.62,-.02,s*.27],[.5,-.02,s*.48],[.34,-.02,s*.62],[.27,-.02,s*.69],[.29,-.02,s*.745]]
        k.moves(q=>pivot(root,s*bend(q)),()=>at(root.map(q=>-q),[],()=>{
        tube(places,[[.021,.034],[.021,.034],[.019,.032],[.017,.028],[.013,.02],[.01,.014],[.007,.01]],horn,{n:14,across:[1,0,0]});tube(places.slice(0,6).map(([x,y,z])=>[x+.013,y,z*1.012]),[[.013,.029],[.013,.029],[.012,.027],[.01,.023],[.008,.016],[.006,.01]],sinew,{n:12,across:[1,0,0]})
        for(const [z,x,a] of [[.17,.645,.2],[.4,.553,.75],[.585,.385,.85]])for(let i=0;i<4;i++)at([x+.005,-.02,s*z],[0,s*a,0],()=>ring([0,0,(i-1.5)*.009],.036-z*.022,.0045,rope,[],16),[.7,1,1])
        }))
        m.link(q=>{const [x,z]=place(bend(q));return [x,-.02,s*z]},q=>[at0(q),.02,s*.012],.007,{look:sinew,turns:7})
      }
      k.moves(s=>move(at0(s),.02,0),()=>m.cord([0,0,-.014],[0,0,.014]));k.pad([.66,-.035,0],[.1,.085,.1],oak,[],.012);for(const s of [-1,1])for(const x of [.63,.69])for(let i=0;i<3;i++)m.twist([x,.02,s*(.03+i*.011)],[x,-.075,s*(.03+i*.011)],.005,{look:sinew,turns:3})
      m.shot(m.way([.6,.02,0],k.local([.45,.055,-.2])),()=>m.bolt([.6,.02,0],.86,.008))
      // The archer leaned with the belly on this fork to push the slider back
      tube([[-.66,-.05,.26],[-.79,-.05,.17],[-.85,-.05,0],[-.79,-.05,-.17],[-.66,-.05,-.26]],[[.024,.03],[.028,.036],[.034,.042],[.028,.036],[.024,.03]],oak,{n:16,across:[0,1,0]});at([-.7,-.05-.016,0],[Math.PI/2,0,0],()=>at([0,0,-.032],[],()=>sheet([[.09,-.036],[.09,.036],[-.04,.036],[-.1,.075],[-.13,.04],[-.13,-.04],[-.1,-.075],[-.04,-.036]],.032,oak)));for(const x of [-.63,-.73])hex([x,-.034,0],[0,1,0],.009,iron)
      crisp([[0,.012],[.03,.012],[.03,0]],iron,{centre:[.72,-.05,0],n:16});brick([-.05,-.098,0],[.5,.004,.03],iron)
    })
    k.stays(()=>{for(let i=0;i<4;i++)m.bolt([.42+.02*i,.055,-.17+i*.024-.04],.6,.007)})
    return 2.6
  },
  'gr-polybolos':({k,p})=>{
    const {at,bar,loft,ring}=k,{sheet,brick,hex,circle}=p.kit,m=machine(k,p),d=.075
    m.post(.86,.05,.62,.15)
    at([0,1.0,0],[0,0,.08],()=>{
      const half=d*3.6,go=m.springs(d,half,{shots:4,ahead:[.25,.6],wind:[.72,1.5],stroke:1,load:[1.5,1.72],time:1.8,many:7,size:.2}),{back,ride}=go,turned=s=>-ride(s)/.058;m.stock(.22,1.75,.13,.12,go)
      // The magazine lets one bolt fall after the other into the groove of the roller below it
      const X0=-.8,X1=-.1;for(const s of [-1,1]){loft([-.007,.007].map(q=>[[X0,.05,s*.03+q],[X1,.05,s*.03+q],[X1,.34,s*.11+q],[X0,.34,s*.11+q]]),oak);for(const x of [X0+.05,X1-.05])loft([0,.008].map(q=>[[x-.02,.05,s*(.038+q)],[x+.02,.05,s*(.038+q)],[x+.02,.35,s*(.119+q)],[x-.02,.35,s*(.119+q)]]),iron)}
      for(const x of [X0,X1])loft([-.007,.007].map(q=>[[x+q,.05,-.034],[x+q,.05,.034],[x+q,.34,.112],[x+q,.34,-.112]]),oak)
      for(let r=0;r<5;r++)for(let c=0;c<=r;c++){const y=.09+r*.045,z=(c-r/2)*.034;bar([X0+.02,y,z],[X1-.1,y,z],.0085,ash,.0085,8);bar([X1-.1,y,z],[X1-.02,y,z],.013,iron,.002,8)}
      k.moves(s=>pivot([0,.045,0],s.fly===null?0:s.load*Math.PI,'x'),()=>{bar([X0-.03,0,0],[X1+.03,0,0],.03,bronze,.03,20);for(const x of [X0-.03,X1+.03])hex([x,0,0],[Math.sign(x-X0-.1),0,0],.02,iron,.02)})
      // A flat chain with teeth runs over a five-sided wheel at each end and draws the slider to and fro
      for(const s of [-1,1]){
        const z=s*.105,pitch=.111,wrap=q=>q-Math.round(q/pitch)*pitch;for(const x of [.08,-1.38])k.moves(s=>pivot([x,-.06,0],turned(s),'z'),()=>{at([0,0,z-.014],[],()=>sheet(circle(.058,5),.028,bronze,[[0,0,.02]]));bar([0,0,-.12],[0,0,.12],.02,iron,.02,14)})
        for(const y of [-.006,-.114])k.moves(q=>move(wrap(y>-.05?ride(q):-ride(q)),0,0),()=>{for(let i=0;i<27;i++){const x=.07-i*.0555;brick([x,y,z],[.05,.012,.026],i%2?iron:bronze);bar([x-.0277,y,z-.017],[x-.0277,y,z+.017],.0075,iron,.0075,6);if(i%2)brick([x,y+(y>-.05?.011:-.011),z],[.016,.014,.012],bronze)}})
        for(const [x,o] of [[.08,1],[-1.38,-1]])for(let i=1;i<4;i++){const a=i*Math.PI/4;at([x+o*Math.sin(a)*.057,-.06+Math.cos(a)*.057,z],[0,0,-o*a],()=>brick([0,0,0],[.04,.012,.026],i%2?iron:bronze))}
      }
      m.winch(-1.38,-.06,.17,.028,.24,turned);m.shot([0,.05,0],()=>m.bolt([back+.72,.02,0],.7,.009))
    })
    k.stays(()=>{for(let i=0;i<5;i++)m.bolt([.36+.015*i,.015+(i%2)*.02,.42+i*.035],.7,.009)});return 2
  },
  'gr-lithobolos':({k,p})=>{
    const oak=['#94703f','wood'],{at,ball,ring}=k,m=machine(k,p,oak),d=.23,H=2.05
    // A trestle of beams, pegged and strapped, carries the case
    for(const s of [-1,1]){m.beam([.65,.12,s*1.15],[-3.8,.12,s*1.15],.24,.24,oak,{bands:[.03,.5,.97]});for(const x of [.25,-1.5])m.beam([x,.2,s*1.15],[x-.02,H-.32,s*.38],.18,.18,oak,{pegs:[.06,.95],bands:[.5],up:[1,0,0]});m.beam([-3.6,.2,s*1.1],[-2.9,1.1,s*.3],.16,.15,oak,{pegs:[.08,.92]});m.beam([.18,.45,s*1.09],[-1.45,1.35,s*.75],.11,.09,oak,{pegs:[.04,.96]})}
    for(const x of [.3,-1.5,-3.5])m.beam([x,.14,-1.3],[x,.14,1.3],.2,.22,oak,{pegs:[.06,.94]});for(const x of [.24,-1.52])m.beam([x,H-.42,-.55],[x,H-.42,.55],.2,.22,oak,{bands:[.08,.92]});m.beam([-2.92,1.12,-.42],[-2.92,1.12,.42],.16,.16,oak)
    at([0,H,0],[0,0,.24],()=>{stoneThrower(k,p,m,oak,d,{long:4.1,wide:.62,ball:.105,high:4.4,arm:5.6,near:3.1,winch:[-3.6,.42,.065,.75],pile:[.8,.3,1.55],size:.5})})
    k.stays(()=>{ring([-3.1,.06,1.75],.24,.05,rope,[Math.PI/2,0,0],26);ring([-3.1,.14,1.75],.2,.05,rope,[Math.PI/2,0,0],26);for(let i=0;i<2;i++)k.bar([-2.4,.04,1.6+i*.14],[-1,.04,1.65+i*.14],.03,ash,.025,10)})
    p.pile(.8,1.55,.105,stone,3);return .82
  },
  'ro-scorpion':({k,p})=>{
    const {at,bar}=k,m=machine(k,p),d=.077
    m.post(.88,.046,.66,.14)
    at([0,1.03,0],[0,0,.1],()=>{const half=d*3.5,go=m.springs(d,half,{size:.2}),{back,ride}=go;m.stock(.2,1.46,.12,.11,go);m.link(()=>[-1.16,.02,0],s=>[back-.1+ride(s),.03,0],.008);m.winch(-1.2,-.02,.15,.026,.26,s=>-ride(s)/.026);const tip=[back+.64,.022,0];m.shot(m.way(tip,k.local([.47,.06,.84])),()=>m.bolt(tip,.62,.011,fletch))})
    // The prop behind slides on the sill
    m.beam([-.62,.98,0],[-.52,.08,0],.045,.045,oak,{up:[1,0,0],bands:[.96]})
    k.stays(()=>{for(let i=0;i<6;i++)m.bolt([.35+.02*i,.02+(i%2)*.022,.6+i*.04],.62,.011,fletch);bar([-.35,.02,.62],[-.05,.02,.72],.016,ash);k.pad([-.03,.045,.727],[.07,.09,.12],oak,[0,-.32,0],.01)})
    return 2.1
  },
  'ro-ballista':({k,p})=>{
    const oak=['#6f5539','wood'],{at}=k,m=machine(k,p,oak),d=.29,H=2.75
    for(const s of [-1,1]){m.beam([1.2,.16,s*1.5],[-5,.16,s*1.5],.32,.32,oak,{bands:[.02,.3,.6,.98]});for(const x of [.4,-1.9])m.beam([x,.25,s*1.5],[x-.05,H-.42,s*.52],.25,.25,oak,{bands:[.12,.9],pegs:[.5],up:[1,0,0]});m.beam([-4.6,.25,s*1.45],[-3.7,1.45,s*.45],.22,.2,oak,{pegs:[.08,.92]});m.beam([.36,.4,s*1.4],[-1.85,1.9,s*.75],.16,.13,oak,{pegs:[.04,.5,.96]})}
    for(const x of [.5,-1.9,-4.7])m.beam([x,.18,-1.75],[x,.18,1.75],.28,.32,oak,{bands:[.04,.96],pegs:[.12,.88]});for(const x of [.36,-1.95])m.beam([x,H-.55,-.75],[x,H-.55,.75],.26,.28,oak,{bands:[.07,.93]});m.beam([-3.72,1.46,-.6],[-3.72,1.46,.6],.22,.22,oak)
    at([0,H,0],[0,0,.26],()=>stoneThrower(k,p,m,oak,d,{long:5.4,wide:.8,ball:.135,high:4.6,arm:5.8,near:3.2,winch:[-4.85,.55,.085,.95],plates:true,pile:[1.1,.4,2],size:.7}))
    k.stays(()=>{for(let i=0;i<3;i++)k.bar([-3.6,.05,1.95+i*.13],[-1.6,.05,2+i*.13],.042,ash,.034,10);k.ring([-4.3,.07,2.2],.3,.06,rope,[Math.PI/2,0,0],28);k.ring([-4.3,.17,2.2],.26,.06,rope,[Math.PI/2,0,0],28)})
    p.pile(1.1,2,.135,stone,3);return .62
  },
  'ro-carroballista':({k,p})=>{
    const {at,bar,tube,ring,loft}=k,{crisp,brick,hex,crown}=p.kit,m=machine(k,p),d=.08,R=.52
    // The cart, with its pole for two mules
    for(const s of [-1,1]){
      p.wheel([0,R,s*.72],R,oak,{n:10,s,rim:.05,hub:.09});m.beam([-.95,R+.16,s*.44],[.75,R+.16,s*.44],.12,.09,oak,{bands:[.03,.97],pegs:[.3,.7]});k.pad([0,R+.06,s*.44],[.2,.12,.1],oak,[],.012)
      for(let i=0;i<2;i++)brick([-.15,R+.345+i*.165,s*.47],[1.5,.155,.026],red);for(const x of [-.86,-.38,.1,.56]){m.beam([x,R+.2,s*.497],[x,R+.62,s*.497],.055,.03,oak,{up:[1,0,0]});for(const y of [.33,.52])hex([x,R+y,s*.512],[0,0,s],.011,iron)}m.beam([-.92,R+.61,s*.475],[.62,R+.61,s*.475],.04,.05,oak)
    }
    bar([0,R,-.86],[0,R,.86],.04,iron,.04,16);for(let i=0;i<9;i++){brick([-.82+i*.18,R+.24,0],[.168,.03,.94],pine);for(const s of [-1,1])hex([-.82+i*.18,R+.255,s*.43],[0,1,0],.009,iron,.005)}
    m.beam([-.7,R+.12,0],[2.6,R+.2,0],.075,.08,oak,{bands:[.42,.97]});tube([[2.5,R+.14,-.62],[2.5,R+.25,-.36],[2.5,R+.23,0],[2.5,R+.25,.36],[2.5,R+.14,.62]],[.024,.036,.042,.036,.024],oak,{n:12});for(const z of [-.48,-.22,.22,.48])tube([[2.5,R+.24,z],[2.5,R+.02,z*1.02],[2.5,R-.14,z+(Math.abs(z)<.3?.1:-.1)*Math.sign(z)]],[.012,.011,.01],hide,{n:7});for(let i=0;i<5;i++)ring([2.47+i*.015,R+.21,0],.055,.009,rope,[0,Math.PI/2,0],16);m.beam([2.2,R+.15,0],[2.2,0,0],.04,.04,oak,{up:[1,0,0]})
    for(let i=0;i<2;i++)brick([-.93,R+.345+i*.165,0],[.026,.155,.94],red)
    m.beam([.1,R+.24,0],[.1,1.4,0],.1,.1,oak,{up:[1,0,0],bands:[.1,.92]});for(const q of [[-.45,-.32],[-.45,.32],[.6,-.32],[.6,.32]])m.beam([q[0],R+.26,q[1]],[.1+Math.sign(q[0])*.04,1.2,Math.sign(q[1])*.035],.05,.05,oak,{pegs:[.95]})
    crisp([[0,.055],[.03,.055],[.03,.03],[.05,.03],[.05,0]],iron,{centre:[.1,1.4,0],turn:[0,0,Math.PI/2],n:20});for(const s of [-1,1])brick([.1,1.46,s*.064],[.05,.1,.012],iron)
    at([.1,1.5,0],[0,0,.08],()=>{
      // The frame is of iron: two closed cylinders of bronze, a ladder below, an arch above that leaves the aim free
      const half=.34,h=.3,open=.62,shut=1.12,far=.47,long=(half+far*Math.sin(shut)-.012)*1.012,middle=a=>-Math.cos(a)*far-Math.sqrt(Math.max(0,long*long-(half+far*Math.sin(a)-.012)**2)),back=middle(open),travel=middle(shut)-back,at0=s=>back+travel*(1-s.pull),swing=s=>solve(middle,at0(s),open,shut)-s.shake*.035,ride=s=>travel*(1-s.slide)
      k.cycle(thrower({travel,size:.2}))
      for(const s of [-1,1]){
        crisp([[-h/2,0],[-h/2,d*.84],[-h/2+.016,d*.84],[-h/2+.02,d*.74],[-.03,d*.74],[-.026,d*.79],[.026,d*.79],[.03,d*.74],[h/2-.02,d*.74],[h/2-.016,d*.84],[h/2,d*.84],[h/2,0]],bronze,{centre:[0,0,s*half],turn:[0,0,Math.PI/2],n:36})
        for(const y of [-1,1])at([0,y*h/2,s*half],[0,0,y*Math.PI/2],()=>{
          crisp([[0,d*1.0],[.014,d*1.0],[.014,d*.8],[.03,d*.7],[.062,d*.68],[.066,d*.74],[.074,d*.74],[.076,d*.7],[.076,d*.48],[.02,d*.48]],bronze,{n:34});crown(.014,d*.9,14,.004,black);brick([.082,0,0],[.016,.02,d*1.9],iron);for(let i=0;i<5;i++)tube([[.04,-d*.32,(i-2)*d*.17],[.084,-d*.2,(i-2)*d*.17],[.096,0,(i-2)*d*.17],[.084,d*.2,(i-2)*d*.17],[.04,d*.32,(i-2)*d*.17]],Array(5).fill(d*.08),i%2?rope:sinew,{n:6,steps:2})
        })
        for(const x of [-.082,.082]){bar([x,-h/2-.03,s*half],[x,h/2+.03,s*half],.012,iron,.012,10);for(const y of [-1,1])hex([x,y*(h/2+.03),s*half],[0,y,0],.018,iron,.012)}
        const b=[.03,0,0],e=[-.5,0,0],q=[-1,0,0],l=.53
        k.moves(n=>pivot([0,0,s*half],s*swing(n)),()=>k.frame(b,q,[0,1,0],()=>{loft([[0,.03],[.2,.032],[.6,.025],[.93,.014],[.95,.019],[1,.016]].map(([f,r])=>Array.from({length:10},(_,i)=>{const a=i/5*Math.PI;return [l*f,Math.cos(a)*r,Math.sin(a)*r*.86]})),ash,{smooth:true});for(const f of [.4,.6,.8])for(let i=0;i<3;i++)ring([l*f+i*.008,0,0],.03-.014*f,.004,rope,[0,Math.PI/2,0],14)}));m.link(n=>{const a=swing(n);return [-Math.cos(a)*far,0,s*(half+Math.sin(a)*far)]},n=>[at0(n),.015,s*.012],.007,{look:sinew,turns:7})
      }
      k.moves(s=>move(at0(s),.015,0),()=>m.cord([0,0,-.012],[0,0,.012]))
      for(const x of [-.05,.05])bar([x,-h/2-.02,-half],[x,-h/2-.02,half],.013,iron,.013,10);for(let i=0;i<5;i++)bar([-.05,-h/2-.02,(i-2)*.12],[.05,-h/2-.02,(i-2)*.12],.009,iron,.009,8)
      tube([[0,h/2+.02,-half],[0,h/2+.06,-half*.6],[0,h/2+.17,-half*.24],[0,h/2+.2,0],[0,h/2+.17,half*.24],[0,h/2+.06,half*.6],[0,h/2+.02,half]],Array(7).fill([.022,.01]),iron,{n:10,across:[1,0,0]})
      m.stock(.2,1.42,.11,.1,{back,ride});m.link(()=>[-1.12,.02,0],s=>[back-.1+ride(s),.03,0],.008);m.winch(-1.16,-.02,.15,.026,.24,s=>-ride(s)/.026);const tip=[back+.64,.022,0];m.shot(m.way(tip,k.local([-.05,R+.32,-.26])),()=>m.bolt(tip,.62,.01,fletch))
    })
    for(let i=0;i<7;i++)m.bolt([-.05,R+.275+(i%2)*.022,-.36+i*.032],.62,.01,fletch)
    k.pad([-.66,R+.33,.28],[.3,.16,.24],hide,[],.03);return 1.75
  },
  'ro-onager':({k,p})=>{
    const oak=['#7a5d3e','wood'],{at,bar,ball,ring,tube,pad}=k,{crisp,crown,brick,hex}=p.kit,m=machine(k,p,oak),y=.62
    // Two beams of oak, bowed up in the middle, joined like a frame saw
    for(const s of [-1,1]){
      p.plate([[1.7,.32],[1.72,.36],[1.72,.6],[1.66,.63],[1.2,.78],[.75,.88],[.1,.92],[-.6,.9],[-1.4,.79],[-2.25,.63],[-2.32,.58],[-2.32,.36],[-2.28,.32],[-1.4,.36],[-.6,.42],[.8,.42]],s*.5,.26,oak)
      for(const [x,y0,y1] of [[1.62,.32,.645],[.42,.41,.905],[-.44,.415,.905],[-1.4,.355,.795],[-2.2,.325,.645]]){for(const q of [-1,1])brick([x,(y0+y1)/2,s*.5+q*.134],[.07,y1-y0+.01,.01],iron);for(const v of [y0,y1])brick([x,v,s*.5],[.07,.012,.278],iron);for(const v of [.18,.82])hex([x,y0+(y1-y0)*v,s*.639],[0,0,s],.016,iron)}
      for(const x of [1.45,-2.0])p.wheel([x,.27,s*.78],.27,oak,{n:4,s,rim:.06,hub:.08})
      for(const x of [1.45,.75,-1.1,-2.0])at([x,x>1||x<-1.5?.46:.6,s*.63],[],()=>{brick([0,0,s*.035],[.13,.13,.09],oak);brick([0,0,s*.05],[.035,.24,.03],dark)})
    }
    for(const x of [1.45,.75,-1.1,-2.0])m.beam([x,x>1||x<-1.5?.46:.6,-.4],[x,x>1||x<-1.5?.46:.6,.4],.2,.2);for(const x of [1.45,-2.0])bar([x,.27,-.9],[x,.27,.9],.045,iron,.045,14)
    // The thick twisted rope through both beams, with the washers and bars that tighten it
    m.twist([0,y,-.72],[0,y,.72],.165,{n:16,turns:.55,look:sinew,other:rope})
    for(const s of [-1,1])at([0,y,s*.63],[0,-s*Math.PI/2,0],()=>{crisp([[0,.27],[.025,.27],[.03,.25],[.03,.215],[.06,.2],[.12,.195],[.125,.215],[.15,.215],[.155,.2],[.155,.165],[.03,.165]],iron,{n:40});crown(.028,.242,16,.011,black);bar([.17,-.36,0],[.17,.36,0],.032,iron,.032,12);for(let i=0;i<6;i++)tube([[.1,(i-2.5)*.045,-.11],[.18,(i-2.5)*.045,-.07],[.21,(i-2.5)*.045,0],[.18,(i-2.5)*.045,.07],[.1,(i-2.5)*.045,.11]],Array(5).fill(.022),i%2?rope:sinew,{n:6,steps:2})})
    // The arm stands up from the rope, bound with cord, the sling hangs at its end
    const l=2.75,hold=1.72,go=slinger({high:y,long:2.93,rest:-.24,sling:.95,stone:12,floor:.2,heavy:[60,1.2],cord:{force:4200,slack:-2,stop:-1.6},swing:3.2,back:4.6,stroke:6,size:.6});k.cycle(go);const roll=Math.hypot(1.75-Math.cos(.24)*hold,y+Math.sin(.24)*hold-.93),pull=s=>Math.hypot(1.75-Math.cos(s.a)*hold,y-Math.sin(s.a)*hold-.93)
    // The arm lies back, wound down. Seen from the rope, x points along it.
    k.moves(s=>pivot([0,y,0],s.a+Math.PI,'z'),()=>{k.at([0,0,0],[Math.PI,0,0],()=>{k.loft([[0,.1],[.05,.115],[.3,.105],[.7,.078],[.95,.056],[.97,.064],[1,.05]].map(([f,r])=>Array.from({length:14},(_,i)=>{const a=i/7*Math.PI;return [l*f,Math.cos(a)*r,Math.sin(a)*r]})),ash,{smooth:true});for(const f of [.22,.4,.58,.76,.9])for(let i=0;i<5;i++)ring([l*f+(i-2)*.024,0,0],.117-.052*f,.013,rope,[0,Math.PI/2,0],18);crisp([[l*.955,.066],[l*1.005,.06],[l*1.005,.02]],iron,{n:18});tube([[l,0,0],[l*1.05,0,0],[l*1.09,.03,0],[l*1.11,.075,0]],[.018,.017,.014,.007],iron,{n:8});ring([hold,-.13,0],.06,.016,iron,[],20)})})
    m.sling(go,{r:.135,rope:.013,wide:.1,pile:[-.6,.3,1.25]})
    // The frame with a sack of chaff stops the arm
    for(const s of [-1,1]){m.beam([.72,.8,s*.42],[.46,2,s*.42],.15,.13,oak,{pegs:[.06,.5],bands:[.93],up:[1,0,0]});m.beam([1.5,.55,s*.42],[.56,1.8,s*.42],.12,.11,oak,{pegs:[.06,.94]})}m.beam([.47,1.95,-.56],[.47,1.95,.56],.14,.14,oak,{pegs:[.09,.91]});m.beam([.62,1.34,-.5],[.62,1.34,.5],.11,.11,oak);m.beam([.96,1.27,-.42],[.96,1.27,.42],.08,.08,oak)
    for(let i=0;i<3;i++)pad([.4-i*.055,1.42+i*.2,0],[.27,.225,.84],flax,[0,0,.22],.09);for(const z of [-.3,-.1,.1,.3])at([.345,1.62,z],[0,0,.24],()=>{tube([[-.15,-.33,0],[-.165,0,0],[-.15,.33,0],[0,.38,0],[.17,.3,0]],Array(5).fill(.012),rope,{n:6})})
    m.winch(-1.75,.86,.62,.075,.7,s=>(roll-pull(s))/.12);for(const s of [-1,1])m.beam([-1.75,.66,s*.5],[-1.75,.98,s*.5],.2,.12,oak,{up:[1,0,0]});m.link(()=>[-1.75,.93,0],s=>mix([-1.3,.72,.12],[-Math.cos(s.a)*hold,y-Math.sin(s.a)*hold-.08,0],s.held),.022)
    k.stays(()=>{for(let i=0;i<2;i++)bar([.3,.035,1.35+i*.12],[1.6,.035,1.3+i*.12],.033,ash,.028,10)});p.pile(-.6,1.25,.135,stone,2);return 1.05
  },
  'cn-triple-bow':({k,p})=>{
    const oak=['#6b4a35','wood'],lacquer=['#5a2318','paint'],{at,bar,tube,ring,pad}=k,{sheet,brick,hex}=p.kit,m=machine(k,p,oak),y=1.05
    // A heavy bed on four legs, its tenons go through the posts
    for(const s of [-1,1]){for(const x of [.95,-1.55]){m.beam([x,0,s*.38],[x,1,s*.38],.13,.12,oak,{up:[1,0,0],bands:[.05,.97]});pad([x,.03,s*.38],[.2,.06,.18],oak,[],.015);for(const h of [.24,.92])brick([x+Math.sign(x+.3)*.085,h,s*.38],[.06,.07,.04],oak)}m.beam([-1.5,.24,s*.38],[.9,.24,s*.38],.12,.08);m.beam([-1.75,.92,s*.38],[1.15,.92,s*.38],.14,.1,oak,{pegs:[.07,.93]});for(const [x,e] of [[.95,-1],[-1.55,1]])at([x+e*.065,.85,s*.38-.02],[],()=>sheet([[0,0],[e*.2,0],[e*.16,-.05],[e*.08,-.07],[e*.05,-.15],[0,-.18]],.04,oak))}
    for(const x of [.95,-1.55])for(const h of [.24,.92])m.beam([x,h,-.42],[x,h,.42],.12,.1);for(let i=0;i<4;i++)m.beam([-1.2+i*.6,.92,-.36],[-1.2+i*.6,.92,.36],.07,.06)
    for(const s of [-1,1])m.beam([-2,y,s*.075],[1.5,y,s*.075],.16,.06,oak,{bands:[.02,.35,.65,.98]});brick([-.25,y-.03,0],[3.44,.07,.1],oak);for(const s of [-1,1])brick([-.25,y+.085,s*.05],[3.44,.014,.05],ash)
    // Two bows look forward, the third to the back; their strings are joined and pull together
    // The limbs are drawn stiff and turn at the grip. The cords of the rear bow run to rollers in front and from there back to the claw.
    const travel=.67,back=-.55,at0=s=>back+travel*(1-s.pull),claw=s=>s.hook<1&&s.slide>.99?back:Math.min(back+travel,back+travel*(1-s.slide)),wheel=[1.12,y+.1,.1]
    k.cycle(thrower({travel,snap:.12,wind:[2.4,7.4],stroke:8,many:24,load:[7.6,9],time:9.3,size:.6}))
    const bow=(x,dir,w)=>{
      const far=Math.hypot(.36,w),first=Math.atan2(.36,w)+.25,tip=a=>[x-dir*Math.sin(a)*far,Math.cos(a)*far],long=a=>dir>0?0:Math.hypot(tip(a)[0]-wheel[0],tip(a)[1]-wheel[2]),l=dir>0?Math.hypot(tip(first)[0]-back,tip(first)[1]):long(first)-back
      // How far the limb is bent when the string is at a place: the cord keeps its length.
      const bend=s=>{const m=at0(s);return dir>0?solve(a=>{const [p,q]=tip(-a);return Math.hypot(p-m,q)},l,-first,.25):solve(a=>long(-a),l+m,-first,.25)}
      const angle=s=>-bend(s)-s.shake*-.02
      for(const s of [-1,1]){
        k.moves(q=>pivot([x,y,0],-s*dir*(angle(q)-Math.atan2(.36,w))),()=>k.at([-x,-y,0],[],()=>{
        const f=[[0,0],[-.01,.18],[-.05,.42],[-.17,.7],[-.32,.92],[-.36,1],[-.33,1.07]].map(([a,b])=>[x+dir*a,y,s*w*b]);tube(f,[[.034,.05],[.034,.05],[.032,.048],[.028,.04],[.02,.028],[.014,.02],[.009,.014]],lacquer,{n:14,across:[1,0,0]});tube(f.slice(0,6).map(([a,b,c])=>[a-dir*.018,b,c*.985]),[[.02,.042],[.02,.042],[.019,.04],[.016,.034],[.011,.022],[.007,.015]],horn,{n:12,across:[1,0,0]})
        for(const [a,b,t] of [[.02,.3,.1],[.1,.57,.4],[.24,.81,.6]])for(let i=0;i<5;i++)at([x-dir*a,y,s*w*b],[0,s*dir*t,0],()=>ring([0,0,(i-2)*.013],.055-b*.018,.0065,rope,[],16),[.72,1,1])}))
        const end=q=>{const [a,b]=tip(angle(q));return [a,y,s*b]},o={look:sinew,turns:12},hold=q=>[at0(q),y+.1,s*(dir>0?.02:.05)];if(dir>0)m.link(end,hold,.009,o);else{m.link(end,()=>[wheel[0],wheel[1],s*wheel[2]],.009,o);m.link(()=>[wheel[0],wheel[1],s*wheel[2]],hold,.009,o);bar([wheel[0]-.02,y,s*wheel[2]],[wheel[0]-.02,y+.15,s*wheel[2]],.03,oak,.03,14)}
      }
      pad([x,y,0],[.13,.23,.26],oak,[],.02);for(const q of [-.09,.09])for(const e of [-1,1]){brick([x+e*.07,y,q],[.008,.24,.035],iron);hex([x+e*.074,y+.07,q],[e,0,0],.01,iron)}for(const q of [-.1,.1])ring([x,y+.02,q],.1,.012,rope,[],20)
    }
    bow(1.35,1,1.15);bow(.85,1,1.2);bow(-1.35,-1,1.1)
    k.moves(s=>move(at0(s),y+.1,0),()=>m.twist([0,0,-.06],[0,0,.06],.013,{look:sinew,turns:1}));k.moves(s=>move(claw(s),y+.13,0),()=>{brick([-.07,.02,0],[.14,.03,.09],bronze);for(const s of [-1,1])tube([[-.02,.03,s*.03],[.03,.03,s*.03],[.04,-.02,s*.03]],[.012,.012,.008],bronze,{n:7});ring([-.16,.02,0],.03,.009,iron,[],16)})
    // The lock of bronze with its sight
    at([0,0,-.045],[],()=>sheet([[-.82,y+.08],[-.55,y+.08],[-.55,y+.12],[-.6,y+.17],[-.66,y+.17],[-.68,y+.2],[-.71,y+.32],[-.75,y+.32],[-.76,y+.18],[-.82,y+.16]],.09,bronze));for(const x of [-.6,-.73])bar([x,y+.13,-.06],[x,y+.13,.06],.014,bronze,.014,12);bar([-.74,y+.14,0],[-.8,y+.42,0],.014,bronze,.012,10);k.ball([-.8,y+.43,0],.022,bronze,{n:12})
    // The bolt is as thick as a spear, with fins of iron
    const spear=(x,h,z)=>{bar([x-2.35,h,z],[x,h,z],.022,ash,.022,12);k.loft([[-.06,.028],[.02,.026],[.05,.058],[.12,.05],[.35,.002]].map(([d,w])=>[[x+d,h,z-w],[x+d,h+w*.5,z],[x+d,h,z+w],[x+d,h-w*.5,z]]),iron);for(const a of [.3,2.39,4.49])at([x-2.1,h,z],[a,0,0],()=>at([0,0,-.003],[],()=>sheet([[-.2,.02],[-.2,.1],[-.14,.13],[.02,.12],[.18,.02]],.006,iron)));for(const d of [-1.86,-2.32,-.12])bar([x+d,h,z],[x+d+.035,h,z],.0255,rope,.0255,12)}
    m.shot([-.5,.08-y-.13,1.2],()=>spear(1.82,y+.13,0));m.winch(-1.75,y+.02,.5,.07,.6,s=>-travel*(1-s.slide)/.07);for(const s of [-1,1])m.link(()=>[-1.68,y+.09,s*.05],q=>[claw(q)-.18,y+.15,s*.02],.013)
    k.stays(()=>{for(const i of [0,1,2])spear(1.2+i*.04,.08,.86+i*.17);bar([-1.6,.02,1.05],[-1.6,.02,.8],.02,ash);pad([-1.6,.07,1.1],[.12,.13,.2],oak,[],.02)})
    return 1.2
  },
  'cn-traction':({k,p})=>{
    const oak=['#8b7350','wood'],{at,bar,ball,ring,tube,pad}=k,{crisp,brick}=p.kit,m=machine(k,p,oak),H=3.9
    // Four posts carry the axle of the pole
    for(const s of [-1,1]){
      m.beam([-1.6,.08,s*1.17],[1.6,.08,s*1.17],.16,.18,oak,{bands:[.03,.97]});for(const x of [-1.25,1.25])m.beam([x,.12,s*1.15],[x*.09,H+.12,s*.8],.17,.16,oak,{up:[1,0,0],pegs:[.03,.15,.52],bands:[.97]})
      m.beam([-1.2,.6,s*1.1],[1.2,.6,s*1.1],.11,.09,oak,{pegs:[.07,.93]});m.beam([-.78,2,s*.965],[.78,2,s*.965],.1,.08,oak,{pegs:[.1,.9]});at([0,H-.02,s*.8],[0,-s*Math.PI/2,0],()=>crisp([[-.12,.105],[-.12,.17],[.12,.17],[.12,.105]],iron,{n:28}));for(let i=0;i<7;i++)ring([0,H+.11+i*.022-.066,s*.8],.17,.013,rope,[Math.PI/2,0,0],20)
    }
    for(const x of [-1.1,1.1]){m.beam([x,.1,-1.35],[x,.1,1.35],.14,.16,oak,{pegs:[.07,.93]});m.beam([x*.93,.75,-1.12],[x*.93,.75,1.12],.1,.1)}bar([0,H,-1.02],[0,H,1.02],.1,oak,.1,20);for(const s of [-1,1])ring([0,H,s*.98],.1,.014,iron,[],22)
    // The pole is a bundle of several rods bound with cord
    const go=slinger({high:H,long:5.2,rest:.5,sling:2.2,stone:30,floor:.36,heavy:[220,1.4],men:{arm:1.6,force:9000,until:-.75},swing:3,back:1.6,stroke:0,size:.7}),a=.5;k.cycle(go)
    k.moves(s=>pivot([0,H,0],s.a,'z'),()=>{
      for(const [y,z] of [[.06,.05],[.06,-.05],[-.05,.05],[-.05,-.05],[0,0]])bar([1.75,y,z],[-5,y*.45,z*.45],.055,ash,.032,12);for(let i=0;i<14;i++)for(let j=0;j<4;j++)ring([1.6-i*.48-j*.026,0,0],.125-i*.0045,.014,rope,[0,Math.PI/2,0],16)
      for(const x of [1.68,1.3])m.beam([x,0,-.8],[x,0,.8],.11,.11,oak,{bands:[.03,.97]});for(const s of [-1,1])for(const e of [-1,1])m.twist([1.68,.05*e,s*.06],[1.3,-.05*e,s*.14],.02);brick([0,-.12,0],[.5,.09,.22],oak);for(const x of [-.18,.18])for(let j=0;j<4;j++)ring([x+(j-1.5)*.03,-.03,0],.15,.016,rope,[0,Math.PI/2,0],18);tube([[-4.9,0,0],[-5.1,0,0],[-5.22,-.05,0]],[.03,.024,.012],iron,{n:8})
    })
    // One rope for each two pullers, with a grip at the end. They are pulled down together.
    k.moves(s=>move(1.5*(Math.cos(s.a)-Math.cos(a)),1.5*(Math.sin(s.a)-Math.sin(a)),0),()=>{for(let i=0;i<9;i++)for(let j=0;j<4;j++){
      const z=-.7+i*.175,x=1.05+j*.55,e=j%2?1.3:1.68,q=[e*Math.cos(a),H+e*Math.sin(a),0],o=[x+.35,2.25,z*(2+j*.12)];tube([[q[0],q[1]-.05,z],[q[0]*.6+x*.4+.1,3.2,z*1.5],o],[.014,.013,.011],rope,{n:6,steps:4});if(j<2)ring([q[0],q[1],z+j*.03],.075,.013,rope,[],14)
      bar([o[0],o[1]+.02,o[2]],[o[0]+.01,o[1]-.2,o[2]],.022,rope,.014,8);bar([o[0]-.05,o[1],o[2]],[o[0]+.05,o[1],o[2]],.013,ash,.013,7)
    }})
    // The sling with its stone lies at the lower end
    m.sling(go,{r:.15,rope:.014,wide:.14,pile:[-4.36,.7,1.27]})
    k.stays(()=>{for(let i=0;i<8;i++)ball([-4.2-i%3*.33,.15,1.1+Math.floor(i/3)*.34],.15,stone,{n:20});for(let i=0;i<2;i++)ball([-4.36-i*.33,.41,1.27],.15,stone,{n:20});for(const h of [0,1,2])ring([-2.6,.05+h*.085,1.45],.27-h*.02,.045,rope,[Math.PI/2,0,0],26)})
    return .62
  },
  'trebuchet':({k,p})=>{
    const oak=['#75593c','wood'],{at,bar,ball,ring,tube,pad,loft}=k,{brick,hex,crisp,sheet}=p.kit,m=machine(k,p,oak),H=7.6
    // The base frame and two trestles, each joint pegged
    for(const s of [-1,1]){
      const lean=y=>2.1-.95*y/H;m.beam([5.8,.25,s*2.1],[-12.5,.25,s*2.1],.5,.5,oak,{bands:[.02,.35,.65,.98]})
      for(const x of [-3.6,3.6])m.beam([x,.4,s*2.1],[x*.05,H+.3,s*1.17],.42,.38,oak,{pegs:[.03,.27,.55,.95],up:[1,0,0]});m.beam([0,.4,s*2.1],[0,H-.15,s*1.2],.4,.4,oak,{bands:[.97],pegs:[.04],up:[1,0,0]});for(const [y,w] of [[2.4,2.75],[4.6,1.7]])m.beam([-w,y,s*(lean(y)+.2)],[w,y,s*(lean(y)+.2)],.28,.2,oak,{pegs:[.08,.5,.92]})
      m.beam([0,.45,s*4.1],[0,H*.62,s*1.7],.3,.3,oak,{pegs:[.04,.95],up:[1,0,0]});m.beam([0,.2,s*2.1],[0,.2,s*4.45],.4,.45,oak,{bands:[.95]});at([0,H,s*1.17],[0,-s*Math.PI/2,0],()=>crisp([[-.24,.2],[-.24,.36],[-.18,.4],[.18,.4],[.24,.36],[.24,.2]],iron,{n:36}));at([0,H,s*1.42],[0,-s*Math.PI/2,0],()=>crisp([[0,.27],[.05,.27],[.05,.13],[.09,.12],[.09,0]],iron,{n:28}))
      // The ladder to the axle
      m.beam([-.68,.4,s*2.48],[-.3,6.9,s*1.62],.1,.08,ash,{up:[1,0,0]});m.beam([-1.2,.4,s*2.48],[-.72,6.9,s*1.62],.1,.08,ash,{up:[1,0,0]});for(let i=0;i<14;i++){const f=(i+.6)/14.5;bar([-.64+.38*f,.4+6.5*f,s*(2.48-.86*f)],[-1.24+.48*f,.4+6.5*f,s*(2.48-.86*f)],.032,ash,.032,8)}
    }
    for(const x of [-12.2,-8.6,-4.6,-2.2,3.4,5.5])m.beam([x,.27,-2.45],[x,.27,2.45],.42,.45,oak,{pegs:[.07,.93]});bar([0,H,-1.55],[0,H,1.55],.19,iron,.19,24)
    // The beam of two timbers, bound with iron and rope, held down at the long end
    const go=slinger({high:H,long:10.2,rest:.8,sling:6.2,stone:100,floor:.93,heavy:[2500,3.2],weight:{arm:2.5,mass:8000,hang:3.6},swing:7,back:7,stroke:10,many:30});k.cycle(go)
    k.moves(s=>pivot([0,H,0],s.a,'z'),()=>{
      const cut=(x,h,w)=>{const c=w*.2;return [[x,-h,c-w],[x,-h,w-c],[x,c-h,w],[x,h-c,w],[x,h,w-c],[x,h,c-w],[x,h-c,-w],[x,c-h,-w]]},size=x=>x>0?[.42+.02*(1-x/2.9),.38]:[.44-.029*-x,.38-.0245*-x];loft([2.9,0,-5,-9.8].map(x=>cut(x,...size(x))),oak)
      for(const x of [2.75,2.05,1.1,.45,-.45,-1.5,-4.4,-7.2,-9.6]){const [h,w]=size(x);loft([-.06,.06].map(d=>cut(x+d,h+.014,w+.014)),iron);for(const s of [-1,1])for(const y of [-.5,.5])hex([x,y*h,s*(w+.014)],[0,0,s],.028,iron,.022)}
      for(const x0 of [-2.4,-3.3,-5.6,-6.4,-8.3])for(let i=0;i<7;i++){const x=x0-i*.062,[h,w]=size(x);loft([-.028,.028].map(d=>cut(x+d,h+.03,w+.03)),rope)}
      tube([[-9.75,0,0],[-10.05,0,0],[-10.25,.05,0],[-10.4,.16,0]],[.055,.05,.045,.025],iron,{n:10})
    })
    k.moves(s=>pivot([...go.end(s.a),0],s.weight,'z'),()=>{const X=0,Y=0;bar([X,Y,-1.02],[X,Y,1.02],.13,iron,.13,18);for(const s of [-1,1])hex([X,Y,s*1.0],[0,0,s],.19,iron,.06)
    // The box of planks for earth and lead, its lower corners cut off so that it swings past the ground
    const floor=x=>Math.abs(x)<.78?-4.9:-4.9+(Math.abs(x)-.78)/.66*1.35,W=.78
    for(const s of [-1,1]){
      for(const x of [-1,1])m.beam([X+x*.08,Y+.18,s*.9],[X+x*1.16,Y-2.35,s*.9],.22,.16,oak,{up:[0,0,1],pegs:[.06],bands:[.85]});m.beam([X-.8,Y-1.45,s*.9],[X+.8,Y-1.45,s*.9],.16,.12,oak,{pegs:[.1,.9]})
      for(let i=0;i<9;i++){const x0=-1.44+i*.32+.006,x1=x0+.308;loft([s*(W-.07),s*W].map(z=>[[X+x0,Y+floor(x0),z],[X+x1,Y+floor(x1),z],[X+x1,Y-2.1,z],[X+x0,Y-2.1,z]]),dark)}
      for(const [y,w] of [[-2.25,1.46],[-3.35,1.46],[-4.45,1.02]]){brick([X,Y+y,s*(W+.012)],[w*2,.13,.024],iron);for(let i=0;i<9;i++)hex([X+(i-4)*w*.235,Y+y,s*(W+.024)],[0,0,s],.026,iron,.02)}
    }
    for(const s of [-1,1])for(let i=0;i<9;i++){const y0=i<5?-2.1-i*.29:-3.55-(i-5)*.3375,y1=i<5?y0-.28:y0-.33,x=y=>y>-3.55?1.44:1.44-(-3.55-y)/1.35*.66;loft([-W,W].map(z=>[[X+s*(x(y0)-.07),Y+y0,z],[X+s*x(y0),Y+y0,z],[X+s*x(y1),Y+y1,z],[X+s*(x(y1)-.07),Y+y1,z]]),dark)}
    for(let i=0;i<5;i++)brick([X-.62+i*.31,Y-4.93,0],[.3,.07,W*2],dark);brick([X,Y-2.55,0],[2.76,.5,W*1.8],['#4a3c2e','paint']);for(let i=0;i<54;i++)ball([X-1.22+(i%9)*.305+Math.sin(i*7)*.07,Y-2.28+Math.sin(i*5)*.05,-.62+Math.floor(i/9)*.25+Math.cos(i*3)*.05],[.2,.13,.18],i%5?['#5a4a38','paint']:stone,{n:9})})
    // The sling lies in its channel with the stone
    for(let i=0;i<3;i++)brick([-3.2,.53,(i-1)*.31],[6.8,.08,.3],pine);for(const s of [-1,1])m.beam([-6.6,.62,s*.5],[.2,.62,s*.5],.26,.1,oak,{pegs:[.05,.35,.65,.95]})
    m.sling(go,{r:.24,rope:.036,wide:.26,pile:[2.6,.9,4.4]})
    // Two great wheels, trodden from inside, wind the beam down
    const G=[-11.1,1.95],C=[0,0],R=1.36,rolled=s=>Math.hypot(...m.way([...G],s.held>.99?go.tip(s.a):go.tip(.8)))
    k.moves(s=>pivot([...G,0],-(rolled(s)-rolled(go.state(0)))/.6,'z'),()=>{for(const s of [-1,1]){
      for(const z of [1.55,2.3]){at([C[0],C[1],s*z-.05],[],()=>sheet(p.kit.circle(R,44),.1,oak,[p.kit.circle(R-.15,44)]));for(let i=0;i<4;i++){const q=i*Math.PI/4;m.beam([C[0]+Math.cos(q)*(R-.1),C[1]+Math.sin(q)*(R-.1),s*z],[C[0]-Math.cos(q)*(R-.1),C[1]-Math.sin(q)*(R-.1),s*z],.11,.07,oak)}for(let i=0;i<8;i++){const q=i*Math.PI/4;hex([C[0]+Math.cos(q)*(R-.075),C[1]+Math.sin(q)*(R-.075),s*z+.05],[0,0,1],.03,iron,.015)}}
      for(let i=0;i<22;i++){const q=i/22*Math.PI*2;at([C[0]+Math.cos(q)*(R-.09),C[1]+Math.sin(q)*(R-.09),s*1.925],[0,0,q],()=>brick([0,0,0],[.045,.1,.76],ash))}
    }
    bar([...C,-2.8],[...C,2.8],.14,oak,.14,20);m.coil(...C,-.6,.6,.14,.04)})
    for(const s of [-1,1])for(const z of [1.22,2.66]){m.beam([G[0],.45,s*z],[G[0],G[1]+.28,s*z],.3,.2,oak,{up:[1,0,0],bands:[.86]});m.beam([G[0]+1,.45,s*z],[G[0]+.08,G[1]-.2,s*z],.15,.13,oak,{pegs:[.95]})}
    m.beam([G[0],.32,-2.9],[G[0],.32,2.9],.4,.42);m.beam([G[0]+1,.36,-2.9],[G[0]+1,.36,2.9],.26,.3)
    m.link(()=>[G[0]+.16,G[1],0],s=>mix([-9.3,.55,.4],[...go.tip(s.a),0],s.held),.04)
    p.pile(2.6,4.4,.24,stone,3);return .3
  },
  'springald':({k,p})=>{
    const oak=['#80603e','wood'],{at,bar,ring,tube,pad}=k,{crisp,brick,hex}=p.kit,m=machine(k,p,oak),H=1.35,w=.95,brass=['#b08d45','metal']
    // Drawn back the arms point to the rear, let go they swing inwards past the case and point forward.
    const near=w-.24,far=.62,open=.5,shut=2.86,long=.8,middle=a=>.4-far*Math.cos(a)-Math.sqrt(Math.max(0,long*long-(near-far*Math.sin(a)-.03)**2)),back=middle(open),travel=middle(shut)-back,at0=s=>back+travel*(1-s.pull),swing=s=>solve(middle,at0(s),open,shut)-s.shake*.05,ride=s=>travel*(1-s.slide)
    k.cycle(thrower({travel,snap:.13,wind:[2.4,7],stroke:9,many:18,load:[7.2,8.3],time:8.6,size:.45}))
    // A frame of beams like a bedstead, the springs of hair stand at its front corners and the arms turn inwards
    for(const s of [-1,1]){
      for(const x of [.75,-.6,-1.95])m.beam([x,.1,s*w],[x,H+.82,s*w],.17,.17,oak,{up:[1,0,0],bands:x===-.6?[]:[.03,.97],pegs:[.27,.92]});for(const y of [.62,H+.62])m.beam([-2.12,y,s*w],[.92,y,s*w],.15,.13,oak,{pegs:[.055,.5,.945]});m.beam([-2,.24,s*w],[.8,.24,s*w],.12,.12)
      m.beam([-.55,.72,s*w],[.68,H+.52,s*w],.1,.08,oak,{pegs:[.05,.95]});m.beam([-.65,.72,s*w],[-1.85,H+.52,s*w],.1,.08,oak,{pegs:[.05,.95]})
      const z=s*(w-.24);m.twist([.4,.5,z],[.4,H+.76,z],.1,{n:13,turns:.5,look:dark,other:['#5b4634','fur']});for(let i=0;i<4;i++)for(const y of [.95,1.68])ring([.4,y+i*.024,z],.104,.013,rope,[Math.PI/2,0,0],20)
      for(const y of [-1,1])at([.4,y>0?H+.7:.54,z],[0,0,y*Math.PI/2],()=>{crisp([[0,.17],[.03,.17],[.035,.14],[.09,.13],[.1,.14],[.12,.14],[.12,.09],[.02,.09]],iron,{n:30});bar([.135,0,-.21],[.135,0,.21],.022,iron,.022,10);for(let i=0;i<5;i++)tube([[.07,-.07,(i-2)*.034],[.14,-.045,(i-2)*.034],[.165,0,(i-2)*.034],[.14,.045,(i-2)*.034],[.07,.07,(i-2)*.034]],Array(5).fill(.017),dark,{n:6,steps:2})})
      const b=[.08,0,0],q=[-1,0,0],l=.08+far+.03;k.moves(n=>pivot([.4,1.32,s*near],-s*swing(n)),()=>k.frame(b,q,[0,1,0],()=>{k.loft([[0,.045],[.1,.055],[.5,.048],[.93,.03],[.95,.038],[1,.032]].map(([f,r])=>Array.from({length:12},(_,i)=>{const a=i/6*Math.PI;return [l*f,Math.cos(a)*r,Math.sin(a)*r*.85]})),ash,{smooth:true});for(const f of [.35,.6,.8])for(let i=0;i<4;i++)ring([l*f+i*.015,0,0],.055-.022*f,.008,rope,[0,Math.PI/2,0],16)}));m.link(n=>{const a=swing(n);return [.4-far*Math.cos(a),1.32,s*(near-far*Math.sin(a))]},n=>[at0(n),1.34,s*.03],.011,{look:sinew,turns:9})
      for(const x of [.75,-1.95])at([x,.17,s*1.13],[0,-s*Math.PI/2,0],()=>{crisp([[-.06,0],[-.06,.16],[-.05,.17],[.05,.17],[.06,.16],[.06,.06],[.12,.055],[.12,0]],oak,{n:30});crisp([[.055,.165],[.066,.165],[.066,.14],[.055,.14]],iron,{n:30});hex([.12,0,0],[1,0,0],.03,iron,.03)})
    }
    k.moves(s=>move(at0(s),1.34,0),()=>m.twist([0,0,-.03],[0,0,.03],.013,{look:sinew,turns:1}));for(const x of [.75,-1.95]){bar([x,.17,-1.08],[x,.17,1.08],.035,iron,.035,12);for(const y of [.62,H+.62])m.beam([x,y,-w+.08],[x,y,w-.08],.15,.16)}for(const y of [.62,H+.62])m.beam([.4,y,-w+.06],[.4,y,w-.06],.14,.24,oak,{bands:[.1,.9]});for(const s of [-1,1])m.beam([.75,.72,s*(w-.1)],[.75,1.05,s*.12],.09,.08,oak,{pegs:[.08,.92]})
    m.beam([-2.2,1.22,0],[1.1,1.22,0],.12,.17,oak,{bands:[.02,.35,.98]});for(const s of [-1,1])brick([-.5,1.3,s*.045],[3.1,.03,.045],ash);for(const x of [.75,-1.95])m.beam([x,.68,0],[x,1.17,0],.14,.13,oak,{up:[1,0,0],pegs:[.08]})
    // A long screw draws the string back
    const X=back-.02;k.moves(s=>pivot([ride(s),1.36,0],-ride(s)*28,'x'),()=>{
      bar([X-.05,0,0],[-3.45,0,0],.033,iron,.033,18);tube(Array.from({length:401},(_,i)=>{const a=i/10*Math.PI*2;return [X-.35-i*.0051,Math.cos(a)*.036,Math.sin(a)*.036]}),Array(401).fill(.0085),iron,{n:4,steps:1})
      crisp([[-.05,0],[-.05,.07],[-.03,.08],[.03,.08],[.05,.07],[.05,0]],iron,{centre:[-3.38,0,0],n:24});for(let i=0;i<2;i++){const a=.5+i*Math.PI/2;for(const s of [-1,1]){bar([-3.38,0,0],[-3.38,s*Math.cos(a)*.47,s*Math.sin(a)*.47],.017,ash,.022,10);k.ball([-3.38,s*Math.cos(a)*.47,s*Math.sin(a)*.47],.03,ash,{n:12})}}
    });m.lock(X,1.3,.06,ride);pad([-1.95,1.36,0],[.2,.26,.3],oak,[],.02);for(const s of [-1,1])brick([-1.95+s*.104,1.36,0],[.01,.2,.24],iron)
    m.shot([.2,-1.3,1.6],()=>m.bolt([back+1.23,1.345,0],1.2,.024,brass));k.stays(()=>{for(let i=0;i<4;i++)m.bolt([.5+i*.03,.03,1.45+i*.11],1.2,.022,brass);pad([-1.3,.13,1.55],[.5,.26,.34],oak,[],.02);for(const x of [-1.46,-1.14])brick([x,.135,1.55],[.05,.268,.35],iron)});return 1.35
  },
  'kr-hwacha':({k,p})=>{
    const {at,bar,ring}=k,{sheet,brick,hex,crisp}=p.kit,m=machine(k,p),R=.44
    // The cart with its two long shafts, a prop for the front and grips behind
    for(const s of [-1,1]){
      p.wheel([0,R,s*.62],R,oak,{n:12,s,rim:.05,hub:.08});p.plate([[.62,.78],[.68,.83],[.66,.9],[-.35,.9],[-1.2,.71],[-2.05,.5],[-2.32,.47],[-2.33,.42],[-2.05,.41],[-1.2,.61],[-.35,.77]],s*.42,.08,oak);m.beam([.02,R+.02,s*.42],[.02,.8,s*.42],.17,.1,oak,{up:[1,0,0],pegs:[.8]});for(const x of [.35,-.35,-1.15,-1.9]){const y=x>-.4?.84:.84-(-x-.35)*.24;p.strap(x,y-.07,y+.07,s*.46,s,.05);brick([x,y,s*.485],[.05,.045,.05],oak)}
      m.beam([-2.0,0,s*.3],[-1.85,.47,s*.36],.05,.05,oak,{up:[1,0,0]});ring([-2.2,.445,s*.47],.04,.008,iron,[],16)
    }
    bar([0,R,-.8],[0,R,.8],.04,iron,.04,16);for(const x of [.35,-.35,-1.15,-1.9])m.beam([x,x>-.4?.84:.84-(-x-.35)*.24,-.4],[x,x>-.4?.84:.84-(-x-.35)*.24,.4],.075,.09);m.beam([-1.93,.2,-.36],[-1.93,.2,.36],.045,.045);for(let i=0;i<3;i++)brick([-.55-i*.2,.79-i*.047,0],[.17,.02,.78],pine)
    // The launcher: a case with a hundred round holes, an arrow with its charge of powder in each
    at([-.1,1.02,0],[0,0,.42],()=>{
      const Y=.3,row=r=>.035+r*.0585,col=c=>-.5+c*.111,holes=[];for(let r=0;r<10;r++)for(let c=0;c<10;c++)holes.push([col(c),row(r),.0235])
      for(const x of [.27,-.02])at([x,0,0],[0,-Math.PI/2,0],()=>sheet([[-.575,-.015],[.575,-.015],[.575,.615],[-.575,.615]],.025,pine,holes,6))
      for(const y of [-.035,.635]){brick([.12,y,0],[.32,.035,1.2],oak);for(const x of [.285,-.045])m.beam([x,y,-.68],[x,y,.68],.06,.055,oak,{bands:[.05,.95]})}
      for(const s of [-1,1]){brick([.12,Y,s*.59],[.32,.64,.03],red);for(const x of [.285,-.045])m.beam([x,-.1,s*.6],[x,.7,s*.6],.06,.055,oak,{up:[1,0,0]});ring([.12,Y,s*.615],.05,.009,iron,[],20);hex([.12,Y+.05,s*.605],[0,0,s],.016,iron);m.beam([-.75,-.1,s*.5],[.36,-.1,s*.5],.06,.07,oak,{pegs:[.1,.9]});m.beam([-.62,-.08,s*.5],[-.07,.4,s*.575],.045,.045,oak,{pegs:[.05]})}
      m.beam([-.68,-.1,-.5],[-.68,-.1,.5],.055,.055)
      const paper=['#d9cba6','cloth'];for(let r=9;r>=0;r--)k.flies(()=>{const y=row(r);k.muzzle([.7,y,0],.03,'rocket');for(let c=0;c<10;c++){const z=col(c);bar([-.52,y,z],[.62,y,z],.0055,ash,.0055,6);k.loft([[.6,.006],[.625,.007],[.64,.0145],[.72,.001]].map(([x,w])=>[[x,y,z-w],[x,y+w*.6,z],[x,y,z+w],[x,y-w*.6,z]]),iron);bar([.2,y,z],[.47,y,z],.0195,paper,.0195,10);bar([.47,y,z],[.485,y,z],.0195,paper,.008,10);for(const x of [.24,.44])bar([x,y,z],[x+.012,y,z],.021,rope,.021,8);for(const a of [0,2.09,4.19])at([-.44,y,z],[a,0,0],()=>k.loft([-.001,.001].map(q=>[[-.06,.004,q],[.06,.004,q],[.03,.018,q],[-.055,.02,q]]),paper))}})
    })
    k.stays(()=>{for(let i=0;i<9;i++){const z=.98+(i%3)*.035,y=.02+Math.floor(i/3)*.032;bar([-.7,y,z],[.42,y,z],.0055,ash,.0055,6);bar([0,y,z],[.27,y,z],.0175,['#d9cba6','cloth'],.0175,10);k.loft([[.4,.006],[.42,.014],[.5,.001]].map(([x,w])=>[[x,y,z-w],[x,y+w*.6,z],[x,y,z+w],[x,y-w*.6,z]]),iron)}})
    return 1.9
  }
}
/** What lithobolos and ballista have in common above their trestle: springs, case, claw, winch and the stone in its pouch. */
function stoneThrower(k,p,m,oak,d,{long,wide,ball,high,arm,near,winch:[wx,half,r,reach],plates,pile,size}){
  const {ring,pad,bar}=k,{brick,hex,sheet}=p.kit,{back,middle,ride}=m.springs(d,d*near,{high,arm,open:.78,apart:true,size,snap:.13,wind:[2.4,7.2],stroke:8,many:24,load:[7.4,8.8],time:9.1}),x1=.35,x0=x1-long,u=wide/.62
  for(const s of [-1,1]){
    m.beam([x0,-.2*u,s*.26*u],[x1,-.2*u,s*.26*u],.25*u,.12*u,oak,{bands:[.02,.25,.5,.75,.98],pegs:[.12,.37,.62,.87]});m.beam([x0+.05,-.045*u,s*.15*u],[x1,-.045*u,s*.15*u],.07*u,.1*u,ash)
    // The ladder between the beams, braces to the frame, toothed bars and their catches
    const n=36,a=x0+.2,l=long*.55,t=l/n;k.at([a,-.075*u,s*.31*u],[],()=>k.at([0,0,-.015*u],[],()=>sheet([[l,0],[0,0],...Array.from({length:n},(_,i)=>[[i*t,.015*u],[(i+.2)*t,.05*u]]).flat(),[l,.015*u]],.03*u,iron)))
    m.beam([-d*4.6,-.2*u,s*.32*u],[-d*.9,-.1*u,s*(d*near-d*1.1)],.14*u,.1*u,oak,{pegs:[.06,.94]})
    if(plates)for(const y of [-1,1]){brick([d*1.2,y*d*(high/2-.55),s*d*near],[.03,d*1.1,d*2.1],iron);for(let i=0;i<5;i++)for(const q of [-.4,.4])hex([d*1.2+.015,y*d*(high/2-.55)+q*d,s*d*near+(i-2)*d*.44],[1,0,0],.018,iron)}
  }
  for(let i=0;i<Math.round(long/.42);i++)m.beam([x1-.2-i*.44,-.22*u,-.22*u],[x1-.2-i*.44,-.22*u,.22*u],.12*u,.11*u,oak)
  // Slider with its groove, and the broad band that throws the stone
  const f=back-.42*u,e=back+.9*u;k.moves(s=>move(ride(s),0,0),()=>{brick([(e+f)/2,.0,0],[e-f,.05*u,.19*u],ash);for(const s of [-1,1])m.beam([f,.035*u,s*.085*u],[e,.035*u,s*.085*u],.05*u,.05*u,ash);ring([back-.36*u,.07*u,0],.05*u,.014*u,iron,[Math.PI/2,0,0],18)})
  const lies=[back+ball*1.12,ball+.03*u,0];m.shot(k.local(pile).map((q,i)=>q-lies[i]),()=>k.ball(lies,ball,stone,{n:30}));k.moves(s=>move(middle(s),0,0),()=>{pad([-.01,.1*u,0],[.035*u,.13*u,.3*u],hide,[],.012);for(const s of [-1,1])for(let i=0;i<3;i++)ring([-.01,.1*u,s*(.09+i*.022)*u],.062*u,.009*u,rope,[],14)})
  m.lock(back-.05*u,.05*u,.085*u,ride);m.link(()=>[wx,r*1.05-.04,0],s=>[back-.4*u+ride(s),.07*u,0],.02*u)
  for(const s of [-1,1])k.pad([wx,-.06*u,s*half*.72],[r*4,r*4.4,r*1.5],oak,[],r*.3);m.winch(wx,-.04,half,r,reach,s=>-ride(s)/r);for(const s of [-1,1])bar([wx,-.04,s*half*.6],[wx,-.04,s*half*.84],r*1.3,iron,r*1.3,18)
}
