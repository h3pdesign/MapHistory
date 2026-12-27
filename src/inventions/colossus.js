import {black,drum,iron,oak,place,steel,upright} from './tools.js'
import {face,lamps} from './panels.js'
export const motion=['Run the tape','Den Lochstreifen laufen lassen'],look=[28,20,1.04]
const grey=['#5d625f','enamel'],glass=['#c9d6d6','metal'],glow=['#ffab55','shade'],paper=['#ece4cb','shade']
/** A rack 2.3 metres high, of which one metre here is a little more than two: rows of valves, panels with plugs. */
function rack(k,x,z,w,kind,seed){
  const H=1.02
  k.at([x,0,z],[],()=>{
    for(const s of [-1,1])k.box([s*(w/2-.012),H/2,0],[.024,H,.07],grey);for(const y of [.02,H])k.box([0,y,0],[w,.035,.08],grey)
    k.box([0,H/2,-.02],[w-.04,H-.06,.012],['#3b3e3c','enamel'])
    face(k,[0,H/2,-.01],()=>{
      const spots=[],rows=13
      for(let r=0;r<rows;r++){
        const y=(r-(rows-1)/2)*.071,plugs=kind==='plugs'&&r>4&&r<9
        k.box([0,.006,y+.03],[w-.05,.012,.012],grey)
        const n=Math.round((w-.07)/.034)
        for(let i=0;i<n;i++){
          const X=(i-(n-1)/2)*.034
          if(plugs)upright(k,drum(0,.008,.006),i%3?black:['#a33327','enamel'],[X,.002,y-.012],8)
          else if(kind==='switch'&&r<6)upright(k,[[0,.007],[.008,.007],[.01,.003],[.024,.004],[.026,0]],steel,[X,.002,y],8)
          else{upright(k,[[0,.0105],[.05,.009],[.058,0]],glass,[X,.002,y],7);spots.push([X,.056,y])}
        }
      }
      lamps(k,spots,.0068,glow,{groups:5,pace:.14,share:.6,seed})
      if(kind==='plugs')for(let i=0;i<7;i++){const a=(i-3)*.045,b=((i*5)%7-3)*.042;k.tube([[a,.012,-.06],[(a+b)/2,.05,.0],[b,.012,.09]],.0032,[['#7b2d24','#22211f','#35506b'][i%3],'cloth'],{n:6,steps:6})}
    })
  })
}
export function draw(k){
  // Two bays of racks, one behind the other, joined by trays for the cables
  let x=-.62;[['plugs',.42],['switch',.4],['valves',.44],['valves',.5]].forEach(([kind,w],i)=>{rack(k,x+w/2,-.06,w,kind,i+1);x+=w+.012})
  x=-.62;[.44,.44,.44,.42].forEach((w,i)=>{rack(k,x+w/2,-.62,w,'valves',i+5);x+=w+.012})
  for(const X of [-.5,.25,1.05]){k.box([X,1.06,-.34],[.07,.035,.62],grey);for(let i=0;i<3;i++)k.tube([[X-.02+i*.02,1.085,-.06],[X-.02+i*.02,1.1,-.3],[X-.02+i*.02,1.085,-.62]],.008,black,{n:6})}
  // The bedstead: an endless tape runs over pulleys past the photocells.
  k.at([-1.02,0,.02],[0,.25,0],()=>{
    const W=.52,H=.98;for(const s of [-1,1])for(const z of [-.07,.07])k.box([s*W/2,H/2,z],[.022,H,.022],grey)
    for(const y of [.03,.5,H]){for(const z of [-.07,.07])k.box([0,y,z],[W,.022,.022],grey);for(const s of [-1,1])k.box([s*W/2,y,0],[.022,.022,.16],grey)}
    const Z=.1,wheel=[[-.19,.88],[-.06,.14],[.06,.88],[.19,.14]],R=.045
    for(const [i,[a,b]] of [...wheel,[-.19,.3],[.19,.68]].entries()){k.moves(t=>place(a,b,Z,[0,0,(i%2?1:-1)*t*9]),()=>{k.turned([[-.012,0],[-.012,R+.006],[-.008,R],[.008,R],[.012,R+.006],[.012,0]],['#b08d57','enamel'],{turn:[0,-Math.PI/2,0],n:26});for(let h=0;h<5;h++){const q=h*1.2566;k.turned(drum(.0121,.013,.009),black,{centre:[Math.cos(q)*.027,Math.sin(q)*.027,0],turn:[0,-Math.PI/2,0],n:10})}});k.bar([a,b,-.07],[a,b,Z],.007,steel,.007,8)}
    const strip=(p,q)=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d);k.at([(p[0]+q[0])/2,(p[1]+q[1])/2,Z],[0,0,Math.atan2(d[1],d[0])],()=>k.box([0,0,0],[l,.002,.016],paper))}
    const run=[[-.19-R,.3],[-.19-R,.88],[-.19,.88+R],[-.19+R,.88],[-.06-R,.14],[-.06,.14-R],[-.06+R,.14],[.06-R,.88],[.06,.88+R],[.06+R,.88],[.19-R,.14],[.19,.14-R],[.19+R,.14],[.19+R,.68],[.19,.68+R],[.13,.64],[-.1,.37],[-.19+.02,.3-R],[-.19-R*.8,.3-R*.6],[-.19-R,.3]];run.slice(1).forEach((p,i)=>strip(run[i],p))
    // Holes run up the long left side and past the lens.
    for(let i=0;i<16;i++)k.moves(t=>place(-.19-R-.0016,.3+((t*.9+i*.036)%.576),Z),()=>{for(let h=0;h<5;h++)if((i*3+h*2)%5<3)k.box([0,0,(h-2)*.003],[.001,.004,.002],black)})
    k.box([-.29,.56,Z-.02],[.05,.13,.1],iron);k.turned(drum(0,.05,.018),black,{centre:[-.262,.56,Z],turn:[0,0,0],n:16})
  })
  // Typewriter for the counts on a small table, with a chair
  k.at([-.22,0,.52],[0,-.12,0],()=>{
    k.box([0,.3,0],[.36,.02,.24],oak);for(const X of [-.16,.16])for(const z of [-.1,.1])k.box([X,.145,z],[.02,.29,.02],oak)
    k.pad([0,.34,-.01],[.19,.06,.15],black,[],.01);for(let r=0;r<3;r++)for(let i=0;i<9;i++)upright(k,drum(0,.006,.006),['#d9d2c0','enamel'],[(i-4)*.017,.352-r*.012,.05+r*.017],8);k.turned(drum(-.12,.12,.016),black,{centre:[0,.385,-.05],n:16});k.box([0,.42,-.055],[.12,.08,.003],paper,[-.15,0,0])
    k.box([0,.18,.24],[.16,.014,.15],oak);k.box([0,.29,.31],[.16,.08,.012],oak);for(const X of [-.07,.07])for(const z of [.18,.31])k.box([X,z>.2?.16:.09,z],[.012,z>.2?.32:.18,.012],oak)
  })
}
