import {drum,place,upright} from '../../inventions/tools.js'
import {bronze,gold,hole,spread,walnut} from './parts.js'

const jade=['#6f7d5c','bright'],lacquer=['#5b1f17','enamel'],black=['#1d1715','enamel'],ochre=['#c98f3a','enamel']
/** A bronze bell of almond form, its mouth cut in a curve, hanging from the origin: h high. */
function bell(k,h,look,long=true){
  const a=h*.44,b=h*.33,ring=(y,s,arch=0)=>Array.from({length:28},(_,i)=>{const q=i/28*Math.PI*2,c=Math.cos(q),sn=Math.sin(q),e=Math.sign(sn)*Math.abs(sn)**1.25;return [a*s*c,y+arch*(1-c*c),b*s*e]})
  const top=-h*(long?.36:.16)
  k.loft([ring(top,.74),ring(top-h*.2,.82),ring(top-h*.45,.92),ring(top-h*.74,1,.16*h)],look,{smooth:true})
  if(long){k.bar([0,top,0],[0,top+h*.3,0],h*.062,look,h*.05,14);k.ring([0,top+h*.14,0],h*.075,h*.018,look,[Math.PI/2,0,0],18)}
  k.ring([0,-h*.02,0],h*.055,h*.016,look,[0,Math.PI/2,0],16)
  // Bosses in three rows on each face
  for(const s of [-1,1])for(let r=0;r<3;r++)for(const x of [-.6,-.42,-.24,.24,.42,.6]){const y=top-h*(.1+r*.105),w=.78+r*.045,z=b*w*Math.sqrt(1-x*x)**1.25;k.ball([x*a*w,y,s*z],[h*.026,h*.026,h*.04],gold,{n:8})}
  for(const s of [-1,1])k.ball([0,top-h*.52,s*b*.93],[h*.07,h*.05,h*.012],gold,{n:12})
}
const third={0:4,2:4,4:4,5:4,7:3,9:4,11:4}
// The 65 bells of Marquis Yi of Zeng on their stand of two arms: 19 above, 33 in the middle, 13 large ones below. The 15 bells of the middle row in front are played here.
export const bells={felt:'#433b34',look:[20,12,1.15],
  draw(k,m){
    const L=2.2,D=.95,x0=-L/2,beam=(y,r)=>{k.box([0,y,0],[L+.06,r,r*.9],lacquer);k.box([x0,y,-D/2],[r*.9,r,D],lacquer);for(let i=0;i<16;i++)k.box([x0+.07+i*(L-.14)/15,y,r*.46],[.06,r*.42,.006],i%2?ochre:black);for(let i=0;i<7;i++)k.box([x0-r*.46,y,-.09-i*.12],[.006,r*.42,.05],i%2?ochre:black);for(const p of [[-x0+.05,y,0,0],[x0,y,-D-.03,1]])k.box([p[0],y,p[2]],p[3]?[r*1.15,r*1.2,.07]:[.07,r*1.2,r*1.15],gold)}
    beam(.66,.075);beam(1.2,.07)
    // The top row hangs from three small frames.
    for(const [a,b] of [[-.72,-.16],[-.02,.42],[.56,1]]){k.box([(a+b)/2,1.56,0],[b-a,.045,.045],lacquer);for(const x of [a+.03,b-.03])k.box([x,1.39,0],[.035,.34,.035],lacquer)}
    // Warriors of bronze carry the beams on head and hands.
    const man=(x,z,y,h)=>k.at([x,y,z],[],()=>{upright(k,[[0,0],[0,h*.19],[h*.06,h*.2],[h*.38,h*.15],[h*.44,h*.12],[h*.7,h*.15],[h*.78,h*.07],[h*.8,h*.05],[h*.8,0]],jade,[0,0,0],20);k.ball([0,h*.87,0],[h*.085,h*.1,h*.09],jade,{n:16});upright(k,drum(h*.94,h,h*.1),black,[0,0,0],16);for(const s of [-1,1])k.tube([[s*h*.14,h*.7,0],[s*h*.26,h*.74,h*.04],[s*h*.2,h*.97,h*.02]],[h*.045,h*.038,h*.03],jade,{n:10});k.box([0,h*.4,h*.13],[h*.22,h*.03,h*.03],black)})
    for(const [x,z] of [[x0,0],[.15,0],[-x0-.03,0],[x0,-D]]){upright(k,[[0,0],[0,.13],[.02,.14],[.05,.08],[.06,0]],bronze,[x,0,z],24);man(x,z,.05,.575)}
    for(const [x,z] of [[x0,0],[.15,0],[-x0-.03,0],[x0,-D]])man(x,z,.7,.465)
    const low=m.notes.filter(n=>n%12 in third).slice(0,15)
    low.forEach((n,i)=>{const h=.36-.145*i/14,x=-.985+i*.139+(i>7?.035:0);m.key(n,{pivot:[x,1.17,0],rest:[0,-.25,0],turn:[-.14,0,0],side:p=>Math.abs(p.x)>h*.2&&n+third[n%12]<=m.notes.at(-1)?n+third[n%12]:n},()=>bell(k,h,bronze))})
    const still=(x,y,z,h,turn=0,look=bronze,long=true)=>k.at([x,y,z],[0,turn,0],()=>bell(k,h,look,long))
    spread(18,0,1).forEach((u,i)=>still(x0,1.17,-.13-Math.floor(i/2)*.092,.2-.05*u,Math.PI/2+(i%2?.3:-.3),jade))
    for(const [i,x] of spread(9,-.88,1).entries())if(Math.abs(x-.15)>.1)still(x,.63,0,.58-i*.02,0,i===4?gold:bronze,true)
    for(const z of [-.24,-.47,-.7])still(x0,.63,z,.54,Math.PI/2)
    still(.3,.63,0,.4,0);for(const [a,b,c] of [[-.72,-.16,7],[-.02,.42,6],[.56,1,6]])for(const x of spread(c,a+.07,b-.07))still(x,1.545,0,.115,0,jade,false)
  }}

const marble=['#94632f','wood']
// A kithara as on Greek vases: a deep wooden box, two carved arms, a yoke, and the strings between
export const kithara={felt:'#33496b',look:[-16,8,1],
  draw(k,m){
    const body=[[-.34,.1],[-.4,.34],[-.45,.62],[.45,.62],[.4,.34],[.34,.1],[.18,.07],[-.18,.07]]
    k.loft([-.1,-.085,.065,.08].map((z,i)=>body.map(([x,y])=>[x*(i%3?1:.97),.35+(y-.35)*(i%3?1:.97),z])),marble)
    k.loft([.08,.084].map(z=>body.map(([x,y])=>[x*.9,.35+(y-.35)*.87,z])),['#b07c40','wood'])
    for(const s of [-1,1]){
      const at=([x,y,z=0])=>[s*x,y,z]
      k.tube([[.4,.58],[.43,.76],[.47,.94],[.4,1.1],[.37,1.18]].map(at),[[.05,.075],[.045,.07],[.036,.05],[.03,.04],[.028,.034]],marble,{n:14})
      k.tube([[.36,.62],[.3,.74],[.26,.9],[.33,1],[.37,1.12]].map(at),[[.045,.07],[.03,.055],[.022,.04],[.024,.036],[.026,.034]],marble,{n:14})
      k.ring([s*.36,.8,0],.045,.014,['#7d4f24','wood'],[],20);k.ring([s*.38,1.05,.01],.035,.011,['#7d4f24','wood'],[],18)
      k.box([s*.37,1.34,0],[.055,.36,.06],marble);k.ball([s*.33,.37,.084],[.05,.05,.01],gold,{n:16})
    }
    k.bar([-.56,1.42,.02],[.56,1.42,.02],.026,walnut,.026,16);for(const s of [-1,1])k.turned(drum(-.015,.015,.07),gold,{centre:[s*.56,1.42,.02],n:28})
    k.box([0,.3,.1],[.36,.03,.035],walnut);k.box([0,.16,.088],[.26,.05,.02],gold)
    m.notes.forEach((n,i)=>{const x=spread(8,.235,-.235)[i],b=spread(8,.15,-.15)[i];k.turned(drum(-.016,.016,.034),['#b9a272','leather'],{centre:[x,1.42,.02],n:16});k.bar([b,.31,.118],[b*.8,.175,.1],.004,['#eadfbe','enamel'],.004,6);m.string(n,[x,1.42,.055],[b,.312,.118],{r:.0052,wide:.026,hit:.036})})
    // The plectrum on its cord and the sash for the wrist
    k.tube([[.42,.56,.08],[.5,.4,.12],[.46,.24,.13],[.5,.16,.13]],.005,['#9b2c25','cloth'],{n:6});k.loft([[[.48,.17,.125],[.52,.17,.125],[.51,.03,.13],[.49,.03,.13]],[[.48,.17,.135],[.52,.17,.135],[.51,.03,.14],[.49,.03,.14]]],['#e9dfc8','enamel'])
    k.tube([[-.42,.9,0],[-.52,.74,.05],[-.5,.5,.1],[-.44,.34,.09]],[[.03,.006],[.04,.006],[.04,.006],[.05,.006]],['#9b2c25','cloth'],{n:8});k.pad([0,.035,0],[.9,.07,.36],walnut,[],.02)
  }}

// The water organ: pumps press air into a bell of bronze that stands in water, and the water keeps the pressure even. Wide keys open the pipes above.
export const hydraulis={felt:'#7a5a40',look:[24,12,1.1],glow:.07,
  light:(note,m)=>{const i=m.notes.indexOf(note);return i<0?[]:[[pipe(i),1.02,.115]]},
  draw(k,m){
    k.pad([0,.05,0],[1.9,.1,.86],['#b9ab90','shade'],[],.02)
    upright(k,[[.1,0],[.1,.36],[.13,.38],[.16,.34],[.5,.34],[.53,.38],[.56,.38],[.58,.3],[.58,0]],bronze,[0,0,0],40)
    for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;k.bar([Math.cos(a)*.35,.16,Math.sin(a)*.35],[Math.cos(a)*.35,.5,Math.sin(a)*.35],.018,gold,.018,10)}
    k.box([0,.69,0],[1.26,.22,.36],walnut);for(const y of [.59,.79])k.box([0,y,0],[1.3,.025,.4],gold)
    for(const s of [-1,1])k.ball([s*.48,.69,.184],[.05,.05,.014],gold,{n:18})
    m.notes.forEach((n,i)=>{
      const x=pipe(i),h=.86*2**(-(n-60)/16),r=.032*2**(-(n-60)/26)
      for(const [z,f] of [[.09,1],[-.02,.52],[-.11,.36]]){
        upright(k,[[.8,0],[.8,r*.4],[.87,r],[.95,r],[.95,0]],bronze,[x,0,z],18);k.box([x,.965,z+r*.55],[r*1.2,.028,r],hole);upright(k,[[.95,r*.55],[.985,r],[.95+h*f,r],[.95+h*f,r*.86],[.9501,r*.5]],gold,[x,0,z],18)
      }
      m.spot(n,[x,.84,.12],[x,.95+h,.12],.05)
      // A broad slider that the finger presses down
      m.key(n,{pivot:[x,.72,.2],turn:[.16,0,0]},()=>{k.pad([0,0,.15],[.07,.022,.3],['#e2d8be','enamel'],[],.006);k.box([0,0,.295],[.07,.026,.016],gold)})
    })
    for(const [y,z] of [[1.3,.13],[1.12,.13]])k.bar([-.62,y,z],[.62,y-.0,z],.012,gold,.012,10)
    for(const s of [-1,1]){
      k.at([s*.74,0,0],[],()=>{
        upright(k,[[.1,0],[.1,.15],[.13,.15],[.14,.13],[.44,.13],[.45,.15],[.48,.15],[.48,0]],gold,[0,0,0],30);k.tube([[0,.44,-.1],[-s*.1,.52,-.16],[-s*.34,.5,-.1]],.022,bronze,{n:10})
        m.runs(t=>place(0,.07*Math.sin(t*5+(s>0?0:Math.PI)),0),()=>{k.bar([0,.4,0],[0,.74,0],.016,bronze,.016,10);k.bar([0,.74,-.16],[0,.74,.16],.016,walnut,.016,10)})
      })
    }
  }}
const pipe=i=>-.54+i*.09
