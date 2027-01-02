import {drum,upright} from '../../inventions/tools.js'
import {bone,bronze,gold,hole,spread,walnut} from './parts.js'

const old=['#cdb98d','leather'],lapis=['#274a8c','enamel'],shell=['#e9dfc8','enamel'],red=['#8e2f22','enamel'],tar=['#1f1a17','enamel']
// The flute of Hohle Fels: a wing bone with five holes and a notch to blow on, 21.8 cm long and 8 mm thick, drawn nine times as large
const holes=[-.3,-.06,.17,.4,.62]
export const boneflute={felt:'#5c4a3c',look:[14,34,1],glow:.11,
  light:(note,m)=>{const open=m.notes.indexOf(note);return open<0?[]:open?holes.slice(5-open).map(x=>[x,.47,0]):[[-.97,.45,0]]},
  draw(k,m){
    for(const x of [-.62,.66]){k.pad([x,.02,0],[.22,.04,.3],walnut,[],.015);k.bar([x,.03,0],[x,.3,0],.012,['#8b8d8c','metal']);k.ring([x,.385,0],.085,.008,['#8b8d8c','metal'],[0,Math.PI/2,0],24)}
    k.at([0,.39,0],[],()=>{
      k.tube([[-.97,0,0],[-.9,.004,0],[-.7,0,.004],[-.3,-.008,0],[.1,-.01,-.004],[.5,-.004,0],[.8,.004,.003],[.98,.012,.006]],[[.082,.07],[.072,.064],[.064,.058],[.06,.055],[.061,.056],[.064,.058],[.07,.062],[.078,.066]],old,{n:22,steps:8})
      k.turned([[-.002,0],[-.002,.054],[.002,.054],[.002,0]],hole,{centre:[-.971,0,0],n:24});k.turned([[-.002,0],[-.002,.05],[.002,.05],[.002,0]],hole,{centre:[.981,.012,.006],n:24})
      // The notch whose edge splits the breath
      for(const s of [-1,1])k.box([-.935,.066,s*.018],[.08,.016,.012],['#a88f62','leather'],[0,s*.4,0])
      k.loft([[[-.975,.072,-.03],[-.975,.072,.03],[-.89,.064,0]],[[-.975,.04,-.03],[-.975,.04,.03],[-.89,.05,0]]],hole)
      // It was found in twelve pieces.
      for(const [x,a] of [[-.72,.4],[-.45,-.3],[-.16,.5],[.06,-.5],[.3,.35],[.52,-.25],[.78,.4]])k.ring([x,-.004,0],.0605,.0022,['#6d5a3a','shade'],[0,Math.PI/2+a*.35,0],28)
      holes.forEach((x,i)=>{const y=.05;upright(k,[[0,0],[0,.027],[.006,.03],[.009,.024],[.0095,0]],['#a48b5d','leather'],[x,y-.003,0],20);upright(k,drum(0,.0105,.02),hole,[x,y-.003,0],20);m.spot(m.notes[5-i],[x,.44,-.04],[x,.44,.04],.085)})
      m.spot(m.notes[0],[-.97,.4,0],[-.8,.4,0],.1)
      // Fine cuts beside the holes, which may have helped to measure
      for(const x of [-.38,-.34,.1,.33,.56])k.box([x,.0565,.02],[.004,.003,.03],['#7c6740','shade'])
    })
  }}

// The great lyre from grave 789 of Ur: a box with a bull's head of gold and a beard of lapis lazuli
const strings=m=>m.notes.map((n,i)=>[n,[.48-i*.072,1.52,0],[.2-i*.033,.5,.075]])
export const bulllyre={felt:'#6a3f35',look:[-24,12,1],
  draw(k,m){
    const box=[[-.62,.12],[.42,.12],[.34,.62],[-.6,.66]]
    k.loft([-.1,.1].map(z=>box.map(([x,y])=>[x,y,z])),walnut)
    k.loft([.1,.108].map(z=>box.map(([x,y])=>[x*.965-.003,.39+(y-.39)*.93,z])),tar)
    // Bands of shell, red stone and lapis along the edges
    const edge=(a,b,z=.112)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(d/.045),t=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<n;i++)k.box([a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n,z],[d/n*.88,.032,.012],[lapis,shell,red][i%3],[0,0,t])}
    edge([-.58,.15],[.39,.15]);edge([-.565,.62],[.32,.585]);edge([.39,.18],[.33,.56])
    // The panel under the head: four scenes cut in shell
    for(let i=0;i<4;i++){const y=.575-i*.118;k.box([-.535,y,.114],[.11,.1,.012],tar);k.ball([-.54,y+.022,.12],[.016,.016,.006],shell,{n:10});k.box([-.54,y-.01,.121],[.034,.045,.006],shell);k.box([-.515,y-.004,.121],[.04,.01,.006],shell,[0,0,.5]);for(const s of [-1,1])k.box([-.54+s*.012,y-.036,.121],[.01,.022,.006],shell)}
    // Two arms and the yoke
    const arm=(a,b)=>{k.bar(a,b,.036,walnut,.032,16);for(let i=0;i<9;i++){const u=.28+i*.072,p=a.map((v,j)=>v+(b[j]-v)*u);k.at(p,[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])],()=>k.turned(drum(-.014,.014,.0385),[lapis,shell,red][i%3],{n:20}))}}
    arm([-.47,.6,0],[-.66,1.6,0]);arm([.27,.56,0],[.62,1.62,0]);k.bar([-.78,1.55,0],[.74,1.6,0],.034,walnut,.034,16)
    for(const [x,y] of [[-.78,1.55],[.74,1.6]])k.ball([x,y,0],.042,gold,{n:16})
    for(const [n,a,b] of strings(m)){const y=1.577+.033*(a[0]/.76),A=[a[0],y,.036];k.at([a[0],y,0],[0,0,.033],()=>{k.turned(drum(-.014,.014,.04),['#b9a272','leather'],{n:16});k.bar([0,.03,0],[0,.13,-.03],.007,bone,.006,8)});m.string(n,A,b,{r:.0048,wide:.024,hit:.036})}
    k.box([.035,.492,.088],[.44,.034,.05],walnut,[0,0,-.04])
    // The head of the bull
    k.at([-.7,.62,0],[0,0,.12],()=>{
      k.tube([[.1,-.02,0],[.02,.06,0],[-.06,.1,0]],[[.095,.11],[.1,.115],[.098,.11]],gold,{n:20})
      k.tube([[-.03,.12,0],[-.1,.1,0],[-.18,.045,0],[-.245,-.005,0]],[[.1,.1],[.088,.088],[.062,.056],[.05,.042]],gold,{n:20,steps:6});k.ball([-.25,-.01,0],[.032,.044,.05],gold,{n:16})
      for(const s of [-1,1]){
        k.tube([[-.05,.19,s*.045],[-.055,.26,s*.09],[-.09,.33,s*.08],[-.12,.37,s*.045]],[.02,.018,.012,.004],gold,{n:12});k.ball([-.02,.15,s*.13],[.03,.018,.062],gold,{turn:[s*-.35,0,0],n:14})
        k.ball([-.135,.11,s*.064],[.022,.018,.01],shell,{n:12});k.ball([-.14,.11,s*.071],[.011,.012,.007],lapis,{n:10});k.ball([-.283,.004,s*.02],.006,tar,{n:8})
      }
      for(let i=0;i<5;i++)k.ball([-.07-.016*i,.2-.012*i,0],[.022,.018,.05-.006*i],lapis,{n:12})
      // The beard falls in waves.
      for(let i=-3;i<=3;i++)k.tube([[-.19,-.03,i*.016],[-.2,-.14,i*.022],[-.17,-.25,i*.02],[-.2,-.34+Math.abs(i)*.018,i*.014]],[.014,.016,.015,.009],lapis,{n:8})
    })
  }}

// A lur of the kind from Brudevælte: a bronze tube in a wide double curve with a flat ornamented disc around its mouth
const way=[[-.34,.62,.3],[-.22,.5,.34],[.02,.34,.3],[.34,.36,.14],[.58,.66,-.04],[.6,1.04,-.14],[.4,1.38,-.16],[.06,1.54,-.1],[-.3,1.58,.02],[-.52,1.6,.12]]
export const lur={felt:'#4d5238',look:[-38,8,1.1],glow:.1,
  // As many bellies of the wave as the number of the natural tone
  light:(note,m)=>{const n=m.notes.indexOf(note)+2;return m.line?spread(n,0,1).map((_,i)=>m.line(((i+.5)/n))):[]},
  draw(k,m){
    const line=u=>{const s=u*(way.length-1),i=Math.min(way.length-2,Math.floor(s)),f=s-i;const [a,b,c,d]=[way[Math.max(0,i-1)],way[i],way[i+1],way[Math.min(way.length-1,i+2)]];return [0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f**3))}
    m.line=line
    k.tube(way,way.map((_,i)=>.014+.03*(i/(way.length-1))**1.25),bronze,{n:20,steps:12})
    for(const u of [.1,.22,.34,.46,.58,.7,.82,.92]){const a=line(u),b=line(Math.min(1,u+.01)),r=.014+.03*u**1.25;k.frame(a,b.map((v,i)=>v-a[i]),[0,1,.1],()=>k.turned([[-.016,0],[-.016,r+.003],[-.008,r+.011],[.008,r+.011],[.016,r+.003],[.016,0]],gold,{n:22}))}
    const [end,near]=[way.at(-1),line(.985)]
    k.frame(end,end.map((v,i)=>v-near[i]),[0,1,0],()=>{
      k.turned([[-.02,.045],[-.008,.06],[0,.19],[.008,.19],[.01,.07],[.006,.042],[-.02,.038]],gold,{n:48});k.turned([[-.012,0],[-.012,.041],[-.01,.041],[-.01,0]],hole,{n:24})
      for(let i=0;i<6;i++){const a=i*Math.PI/3;k.ball([.008,Math.cos(a)*.128,Math.sin(a)*.128],[.014,.036,.036],gold,{n:18});for(const r of [.05,.042])k.ring([.011,Math.cos(a)*.128,Math.sin(a)*.128],r,.0025,bronze,[0,Math.PI/2,0],24)}
      for(const r of [.075,.182])k.ring([.01,0,0],r,.004,bronze,[0,Math.PI/2,0],48)
    })
    const mouth=way[0],next=line(.02);k.frame(mouth,next.map((v,i)=>v-mouth[i]),[0,1,0],()=>k.turned([[-.05,.012],[-.052,.034],[-.046,.037],[-.02,.02],[.01,.016],[.03,.018],[.03,0],[-.02,0],[-.03,.006]],gold,{n:24}))
    // Small plates that rattle on a chain below the mouthpiece
    for(let i=0;i<5;i++){const x=-.31+i*.022;k.bar([x,.58-i*.02,.31],[x,.5-i*.02,.31],.0025,bronze,.0025,6);k.box([x,.475-i*.02,.31],[.018,.05,.004],bronze)}
    k.pad([.05,.03,.1],[1.1,.06,.62],walnut,[],.03);for(const u of [.3,.66]){const p=line(u);k.bar([p[0],.05,p[2]],[p[0],p[1]-.02,p[2]],.012,walnut,.01,10)}
    const p=line(.9);k.bar([p[0],.05,p[2]],[p[0],p[1]-.03,p[2]],.012,walnut,.01,10)
    m.notes.forEach((n,i)=>{const a=(i+.15)/m.notes.length,b=(i+.85)/m.notes.length;m.spot(n,line(a),line(b),.1)})
  }}
