import {bodywork,hole,span,table} from '../bodywork.js'
import {amber,black,chrome,dark,lamp,lens,red,rolling,seat,steering,wheel} from '../parts.js'

// Lamborghini Miura P400 of 1966. Shaped after its measurements and photographs from the front, rear and side.
const paint=['#e0621a','lacquer'],silver=['#c3c6c8','metal'],mesh=['#1d1e20','metal'],hide=['#1d1c1d','leather'],slat=['#17181a','paint']
const lines=table(`
  -1.83,.3,0 -1.82,.3,.4 -1.74,.29,.62 -1.4,.24,.74 -.9,.17,.735 0,.155,.73 .8,.16,.735 1.3,.2,.73 1.62,.21,.67 1.9,.215,.56 2.07,.22,.32 2.12,.22,0
  -1.96,.44,0 -1.95,.44,.46 -1.87,.44,.71 -1.45,.42,.85 -.9,.34,.845 0,.3,.83 .8,.32,.85 1.3,.36,.86 1.66,.35,.8 2,.335,.66 2.19,.33,.38 2.25,.33,0
  -2.03,.58,0 -2.02,.58,.5 -1.94,.58,.745 -1.45,.6,.865 -.9,.55,.835 0,.49,.8 .8,.52,.835 1.3,.575,.85 1.66,.54,.79 1.98,.48,.64 2.155,.455,.36 2.21,.45,0
  -2.07,.7,0 -2.06,.7,.5 -1.98,.7,.73 -1.45,.76,.825 -.9,.72,.79 0,.61,.755 .8,.66,.775 1.28,.71,.765 1.6,.655,.7 1.91,.575,.55 2.07,.54,.3 2.115,.535,0
  -2.08,.79,0 -2.07,.79,.46 -1.99,.79,.66 -1.45,.875,.72 -.9,.83,.7 0,.68,.68 .8,.735,.66 1.2,.775,.63 1.52,.72,.57 1.79,.64,.43 1.93,.6,.23 1.97,.592,0
  -1.95,.81,0 -1.94,.81,.36 -1.88,.815,.5 -1.4,.885,.55 -.9,.88,.56 0,.72,.56 .75,.745,.45 1.1,.755,.42 1.38,.72,.37 1.63,.665,.28 1.75,.632,.15 1.79,.625,0
  -1.8,.82,0,-2.6 -1.35,.88,0 -.9,.89,0 0,.75,0 .65,.765,0 1,.735,0 1.25,.712,0 1.45,.688,0,1.85 1.6,.663,0,2.5`,[-2.6,-2.2,-1.96],[1.72,2.0,2.28,2.5])
const T=[0,.7,1.2,2,3,4,4.4,5],ring=t=>t.split(' ').map((p,i)=>[...p.split(',').map(Number),T[i]])
const cabin=[
  ring('-1.98,.8,0 -1.94,.8,.32 -1.8,.81,.47 -1.35,.83,.6 -.62,.77,.71 .2,.7,.695 .56,.71,.57 .88,.755,0'),
  ring('-1.72,.845,0 -1.69,.845,.31 -1.55,.85,.45 -1.17,.865,.57 -.6,.83,.67 .1,.78,.655 .42,.785,.54 .72,.82,0'),
  ring('-1.3,.915,0 -1.28,.915,.3 -1.18,.915,.42 -.95,.915,.52 -.55,.895,.61 -.02,.865,.592 .23,.865,.49 .49,.895,0'),
  ring('-.86,.985,0 -.85,.985,.28 -.8,.982,.39 -.69,.977,.46 -.45,.967,.525 -.13,.947,.512 .03,.945,.425 .23,.97,0'),
  ring('-.6,1.025,0 -.6,1.023,.24 -.58,1.018,.33 -.52,1.012,.385 -.4,1.008,.42 -.22,.997,.405 -.12,.995,.335 .04,1.01,0'),
  [[-.5,1.04,0,0],[-.47,1.045,0,1.2],[-.43,1.049,0,2],[-.35,1.05,0,3],[-.22,1.044,0,4],[-.1,1.034,0,5]]
]

export function build(){
  const mouth=hole([1.87,2.5],[1.05,1.93],.2,.4,{ends:'a'}),tail=hole([-2.6,-2.03],[1.0,2.0],.06,.3,{ends:'b'})
  const {kit,draw,s,c,both,fit,seam}=bodywork({paint,
    body:{lines,below:3.6,arches:[{x:-1.252,y:.33,r:.385,high:.36},{x:1.252,y:.32,r:.38,high:.35}],cols:[...span(1.5,2.5,24),...span(-2.6,-1.95,14)],holes:[mouth,tail],open:{from:-1.6,to:.42,z:t=>t<-.8?.42:t>.1?.48:.58,lo:3.8}},
    cabin:{lines:cabin,panes:{door:[hole([3.03,3.95],[.35,3.05],.05,.35),{trim:chrome,r:.006}],screen:[hole([4.08,5],[.35,3.9],.1,.35,{ends:'a'}),{middle:'b',trim:black,r:.009}],back:[hole([0,1.3],[.35,3.55],.12,.4,{ends:'b'}),{middle:'a',look:dark,trim:paint,r:.012}]}}
  }),{at,box,bar,pad,ball,tube,turned,ring:hoop}=kit
  // Slats over the engine instead of a rear window
  for(let i=0;i<6;i++){const v=.62+i*.55,row=span(0,1.22,12).map(t=>c.at(t,v)),all=[...row.toReversed().map(p=>[p[0],p[1],-p[2]]),...row.slice(1)];draw.grid([all.map(([x,y,z])=>[x+.075,y+.034,z]),all.map(([x,y,z])=>[x-.06,y+.004,z])],slat);draw.grid([all.map(([x,y,z])=>[x-.06,y-.004,z]),all.map(([x,y,z])=>[x+.075,y+.026,z])],slat);draw.strip(all.map(([x,y,z])=>[[x-.06,y,z],[0,1,0]]),.006,slat,{n:6})}
  // Mouth with bars, two lamps in its corners
  draw.sink(s,mouth,.06,mesh,{ground:dark});draw.frame(s,mouth,.007,black,{middle:'b'})
  for(let i=0;i<4;i++){const right=span(1.95,2.5,14).map(t=>{const v=s.find(t,.27+i*.028,1,0,3);return v>mouth.low(t)&&v<mouth.high(t)?s.at(t,v):null}).filter(Boolean);if(right.length>1)draw.strip([...right,...right.toReversed().slice(1).map(p=>[p[0],p[1],-p[2]])].map(([x,y,z])=>[[x-.02,y,z],[1,0,0]]),.0035,['#4a4c4f','metal'],{n:5})}
  // Tail: a net of dark sheet between the lamps
  draw.sink(s,tail,.03,mesh,{ground:dark});draw.frame(s,tail,.007,black,{middle:'a'})
  for(let i=0;i<34;i++){const z=(i-16.5)*.04;for(const k of [1,-1])bar([-1.955-.0*z,.45,z],[-2.005,.575,z+k*.04],.003,mesh,.003,4)}
  both(z=>{
    at([2.115,.338,.5*z],[0,-.45*z,0],()=>{pad([0,0,0],[.03,.05,.13],chrome,[],.012);pad([.01,0,0],[.02,.038,.055],lens,[],.008);pad([.01,0,.035*z],[.02,.038,.04],amber,[],.008)})
    // The lamps lie back in the wing, with lashes above and below
    { const place=t=>s.at(t,s.find(t,.555,2,2.4,5.4));let t=1.4;while(place(t)[0]<1.76&&t<2.4)t+=.005
      const p=place(t),q=place(t+.02),n=s.normal(t,s.find(t,.555,2,2.4,5.4)),d=Math.hypot(...q.map((w,i)=>w-p[i]))
      kit.frame([p[0]+n[0]*.004,p[1]+n[1]*.004,p[2]*z],q.map((w,i)=>(w-p[i])/d*(i===2?z:1)),[n[0],n[1],n[2]*z],()=>{
        ball([-.01,-.008,0],[.205,.02,.13],black);turned([[.0,.1],[.014,.1],[.024,.085],[.034,.05],[.037,.001]],lens,{n:36,turn:[0,0,Math.PI/2]});at([0,.006,0],[Math.PI/2,0,0],()=>hoop([0,0,0],.101,.006,chrome,[],40))
        for(let i=0;i<11;i++)for(const e of [1,-1]){const w=(i-5)*.018,a=Math.sqrt(1-(w/.128)**2);bar([e*.106*Math.sqrt(1-(w/.106)**2)-.005,.01,w],[e*.188*a-.01,.008,w*1.08],.0035,['#9a9da0','metal'],.0035,4)}})}
    // Rear lamps, exhausts
    at([-2.045,.655,.56*z],[0,.18*z,0],()=>{pad([0,0,0],[.03,.1,.24],chrome,[],.02);pad([-.01,0,-.035*z],[.025,.08,.14],red,[],.015);pad([-.01,0,.075*z],[.025,.08,.065],amber,[],.015)})
    for(const q of [.3,.38]){tube([[-1.6,.27,q*z],[-1.9,.27,q*z],[-1.99,.275,q*z]],[[.024,.024],[.026,.026],[.034,.034]],chrome,{n:16});ball([-1.988,.275,q*z],[.004,.028,.028],dark)}
    pad([-1.975,.375,.42*z],[.03,.03,.42],chrome,[0,.12*z,0],.012)
    // Sill in silver and the inlets behind the door
    fit(0,.235,()=>pad([0,.002,0],[1.5,.02,.12],silver,[],.02),{hi:1.4})
    seat(kit,[-.3,.27,.3*z],.44,hide,{back:.56,lean:.62,pleats:6,deep:.48,thick:.1})
    seam([[-.62,.76],[-.64,.6],[-.6,.35],[-.52,.27]],.003,black,{smooth:true});seam([[-.52,.27],[.52,.27]]);seam([[.52,.27],[.62,.45],[.58,.68]],.003,black,{smooth:true});for(let i=0;i<3;i++)fit(-.72+.0*i,.3+i*.045,()=>pad([0,.002,0],[.16-i*.02,.012,.022],dark,[],.005),{hi:3})
    // Outlets on the bonnet
    { const h=hole([1.05,1.27],[t=>s.find(t,.43,2,4,6),t=>s.find(t,.05,2,4,6)],.02,.06);draw.pane(s,h,slat,{off:.002,sides:[z]});draw.frame(s,h,.004,paint,{off:.002,sides:[z]});for(let i=0;i<12;i++){const q=.075+i*.03;draw.trim(s,span(1.06,1.26,4).map(x=>[x,s.find(x,q,2,4,6)]),.005,['#3a3c3f','metal'],{off:.005,sides:[z]})}}
    fit(1.72,.4,()=>pad([0,.006,0],[.075,.016,.026],amber,[],.008))
    tube([[.74,.8,(z>0?.36:-.06)],[.66,.835,(z>0?.22:-.2)],[.54,.875,(z>0?.06:-.38)]],.0035,black,{n:6})
  })
  // Slats of the rear quarter, joints of the lids
  for(let i=0;i<4;i++)both(z=>{const h=hole([2.5+i*.11,2.56+i*.11],[1.1,2.7],0,0,{ends:''});draw.pane(c,h,slat,{off:.001,sides:[z]})})
  draw.trim(s,span(3.0,6,30).map(v=>[.72+.14*Math.max(0,(v-4)/2),v]),.0028,black,{n:4})
  // Inside: a broad tunnel and round instruments
  box([-.1,.18,0],[1.3,.03,1.3],black);pad([.42,.66,0],[.2,.12,1.1],black,[0,0,-.2],.05);pad([0,.36,0],[1,.22,.17],black,[],.05);box([-.72,.5,0],[.03,.62,1.2],dark)
  for(const q of [-.22,-.4])at([.3,.71,q],[0,Math.PI/2,0],()=>hoop([0,0,0],.05,.006,chrome,[],30));for(let i=0;i<6;i++)at([.3,.6,-.13+i*.05],[0,Math.PI/2,0],()=>hoop([0,0,0],.02,.003,chrome,[],20))
  steering(kit,[.1,.64,-.31],.18,{look:['#6d4021','wood'],lean:.4,column:.28,thick:.01});bar([.05,.46,0],[.03,.57,0],.006,chrome);ball([.03,.58,0],.02,black);ball([2.18,.49,0],[.012,.022,.018],['#c79b3b','metal'])
  box([-1.25,.45,0],[1.0,.5,1.05],dark);box([0,.16,0],[1.9,.03,1.3],dark);box([1.35,.26,0],[1.1,.06,.8],dark);for(const x of [-1.252,1.252])bar([x,.33,-.6],[x,.33,.6],.03,dark)
  const cast=({kit,h,rim})=>{
    // Forged of light metal, held by one nut with three ears
    const {turned,at,box:slab,pad,ball}=kit,look=silver,face=[0,-Math.PI/2,0]
    turned([[h*.5,rim-.01],[h*.42,rim*.86],[h*.3,rim*.84],[-h*.2,rim*.84]],look,{n:56,turn:face});turned([[h*.55,.001],[h*.55,rim*.28],[h*.42,rim*.36],[h*.1,rim*.4]],look,{n:40,turn:face})
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;at([Math.cos(a)*rim*.6,Math.sin(a)*rim*.6,h*.32],[0,0,a],()=>pad([0,0,0],[rim*.62,rim*.13,h*.22],look,[0,.12,0],.01))}
    ball([0,0,h*.62],[.035,.035,.02],chrome);for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.3;at([Math.cos(a)*.04,Math.sin(a)*.04,h*.64],[0,0,a],()=>ball([0,0,0],[.032,.011,.009],chrome))}
  }
  const front=wheel({r:.32,wide:.205,rim:.192,style:'spokes',colour:silver,draw:cast}),rear=wheel({r:.33,wide:.21,rim:.192,style:'spokes',colour:silver,draw:cast})
  return rolling(kit.made(),[[-1.252,.33,.706,rear],[-1.252,.33,-.706,rear],[1.252,.32,.706,front],[1.252,.32,-.706,front]])
}
