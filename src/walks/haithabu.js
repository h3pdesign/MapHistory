// A house in Haithabu around 890, from the plank street through its three rooms. Furniture, people and the back wall come from src/everyday/models/haithabu.js;
// the front, the whole roof and the neighbours are added here.
import {aboutHome,blaze,block,boards,clay,furnish,hex,kit,luck,plain,pole,ridge} from './homes.js'
import {roman} from './romans.js'

const {sin,cos,PI,abs,hypot,min,max}=Math
export const about=aboutHome('haithabu',[-9,9,-8.2,2.6],6,{exposure:1.2})
const X=5.1,Z=2.3,H=2,RIDGE=4.16,EAVE=1.84,OUT=2.85,sun=[.38,.52,-.76]
const daub=clay('#b59b72'),oak=[.34,.27,.21],straw=clay('#a58c56')

/** One side of a thatched roof: s -1 or 1. hole [x0,x1] leaves the top open for the smoke. */
function thatch(k,x0,x1,s,{ridge=RIDGE,eave=EAVE,out=OUT,hole,z=0,zones=true}={}){
  const P=(t,d)=>[eave+(ridge-eave)*t+d,z+s*out*(1-t)],nap=(x,t)=>.02*sin(x*31+t*40)+.016*sin(x*83-t*17)
  for(const [a,b,top] of hole?[[x0,hole[0],1],[hole[0],hole[1],.84],[hole[1],x1,1]]:[[x0,x1,1]]){
    const nx=max(2,Math.round((b-a)/.3)),sheet=(d,flip,c)=>k.use('carpet',c,()=>k.sheet(nx,12,(u,v)=>{const x=(flip?1-u:u)*(b-a)+a,t=v*top,[y,q]=P(t,d+nap(x,t)*(d?1.4:.5)+(d?.05*(1-(v*6%1)):0));return [x,y,q]},{uv:(u,v)=>[u*(b-a),v*3]}))
    if(zones)k.zone('in');sheet(0,s>0,straw.map(v=>v*.9));if(zones)k.zone('out');sheet(.26,s<0,straw)
  }
  k.use('carpet',straw.map(v=>v*.8),()=>{const [a,c]=P(0,-.02),[b]=P(0,.28);s>0?k.quad([x0,a,c],[x1,a,c],[x1,b,c],[x0,b,c]):k.quad([x1,a,c],[x0,a,c],[x0,b,c],[x1,b,c]);for(const [x,f] of [[x0,1],[x1,-1]]){const l=P(0,0),m=P(0,.28),n=P(1,.28),o=P(1,0),q=[l,o,n,m].map(([y,w])=>[x,y,w]);f*s>0?k.quad(...q):k.quad(...q.reverse())}})
  if(zones)k.zone('in')
}
export function build(model){
  const k=kit({grid:.35}),next=luck(4)
  k.zone('in',{ambient:[.085,.075,.06],sky:[1.3,1.4,1.5],sun:{to:sun,power:[2.6,2.3,1.8]},sees:['out'],near:['out'],cube:.08,bounce:1})
  k.zone('out',{ambient:[.16,.16,.15],sky:[.55,.6,.68],sun:{to:sun,power:[1.3,1.12,.85]},sees:['in'],near:['in'],open:true,cube:.14,bounce:.5})
  furnish(k,model,{
    // The museum shows a strip of the roof, and a bench that runs across the door.
    drop:(x,y,z,finish,colour)=>colour==='#a58c56'||y>3.9&&z<-.02||z<-1.3&&y<.5&&x>-1.78&&x<1.95&&(colour==='#8a7452'||['wood','fur'].includes(finish)&&x>-1.75&&x<1.95&&y>.35&&(finish==='fur'||z>-2.2))||abs(x+.3)<.5&&z<-2.28&&y<1.85&&z>-2.5&&finish==='wood'&&abs(z+2.35)<.04,
    outer:(x,y,z,nx,ny,nz)=>z<-Z-.01&&nz<.5||x<-X-.05||x>X+.05||abs(z)>Z+.1,
    look:colour=>colour==='#b59b72'?['plaster',daub]:undefined
  })
  const wall=(axis,along,at,side,y0,y1,holes)=>{k.zone('in');k.use('plaster',daub,()=>block(k,axis,along,side>0?[at,at+.08]:[at-.08,at],y0,y1,holes));k.zone('out');k.use('plaster',daub,()=>block(k,axis,along,side>0?[at+.08,at+.16]:[at-.16,at-.08],y0,y1,holes));k.zone('in')}
  wall('x',[-X,X],Z,1,0,H);wall('z',[-Z,Z],X,1,.5,H)
  k.use('plaster',daub,()=>{for(const x of [-1.9,2])block(k,'z',[-.35,Z],[x-.06,x+.06],.3,H,[[-.05,.85,.3,1.85]])})
  k.use('pine',[.75,.62,.5],()=>{for(let i=0;i<18;i++){const a=-Z+i*Z/9,b=a+Z/9-.006,h=z=>RIDGE-.08-(RIDGE-.08-H)*abs(z)/Z;k.quad([X-.05,H,a],[X-.05,H,b],[X-.05,h(b),b],[X-.05,h(a),a]);k.zone('out');k.quad([X+.05,H,b],[X+.05,H,a],[X+.05,h(a),a],[X+.05,h(b),b]);k.zone('in')}})
  for(let i=0;i<11;i++){const x=-X+i*X/5;pole(k,[x,0,Z-.1],[x,H+.1,Z-.1],.07,oak,9);k.zone('out');pole(k,[x,0,Z+.75],[x,H-.05,Z+.1],.065,oak,9);k.zone('in')}
  for(const s of [-1,1]){for(const x of [-3.5,-1.9,-.55,.75,2,3.5])pole(k,[x,H,s*Z],[x,RIDGE-.1,0],.06,oak,9);pole(k,[-X,H+.08,s*(Z-.05)],[X,H+.08,s*(Z-.05)],.08,oak,9);thatch(k,-X-.3,X+.3,s,{hole:[-.4,.6]})}
  for(const x of [-1.9,2])pole(k,[x,H+.1,-Z],[x,H+.1,Z],.07,oak,9)
  // Benches of earth on both sides of the door, with skins
  k.use('plaster',clay('#8a7452'),()=>{k.box(-1.8,-.85,0,.42,-Z,-1.35);k.box(.45,1.9,0,.42,-Z,-1.35)});boards(k,[-1.78,-.87,-2.2,-1.33],.42,.45,.26);boards(k,[.47,1.88,-2.2,-1.33],.42,.45,.26)
  k.use('carpet',clay('#7a5a46'),()=>k.soft(.6,1.8,.45,.48,-2.1,-1.45,.014));k.use('carpet',clay('#d2c7b2'),()=>k.soft(-1.75,-.9,.45,.48,-2.1,-1.45,.014))
  // The door stands open to the street.
  for(const x of [-.73,.23])pole(k,[x,0,-Z-.02],[x,1.95,-Z-.02],.05,oak,8);pole(k,[-.85,1.93,-Z-.02],[.35,1.93,-Z-.02],.05,oak,8)
  k.at({x:.24,z:-Z+.06,turn:105},()=>{boards(k,[-.84,0,-.02,.02],.03,1.78,.21,'z',next,[.8,.66,.5]);k.use('dark',()=>{for(const y of [.4,1.4])k.box(-.8,-.02,y,y+.05,.02,.03)})})
  // Light: hearth, oven, door and smoke hole
  blaze(k,.1,.5,.35,2.6,[1,.5,.2],{size:.2,reach:8});blaze(k,3.5,.3,-1.1,.7,[1,.42,.14],{reach:3.5});k.lamp(-.25,1.3,-2.1,[2.6,2.8,3],{size:1,reach:7});k.lamp(.1,3.7,0,[2,2.2,2.5],{size:.8,reach:7})
  for(const [x,y,z] of [[-3.35,1.55,2.1],[3.3,1.5,2.1]]){k.use('terra',clay('#6a4a38'),()=>k.lathe(x,z,[[.03,y],[.06,y+.03],[.055,y+.035],[0,y+.02]],12));k.use('pine',()=>k.box(x-.12,x+.12,y-.03,y,z-.1,Z));k.ghost(()=>k.use('glow',[4,2.2,.7],()=>k.lathe(x,z,[[.01,y+.03],[.013,y+.06],[0,y+.1]],6)));blaze(k,x,y+.12,z-.05,1.5,[1,.62,.3])}

  // The street of planks, fences, neighbours and the land behind them
  k.zone('out');boards(k,[-30,30,-5.3,-3.9],-.03,.04,.24,'x',next,[.62,.55,.48]);for(let x=-29.5;x<30;x+=1.6)k.use('pine',[.5,.43,.37],()=>k.box(x,x+.14,-.06,0,-5.45,-3.75));boards(k,[-.72,.22,-3.9,-2.35],-.02,.04,.24,'z',next,[.62,.55,.48])
  k.use('limestone',()=>k.sheet(50,40,(u,v)=>[u*80-40,-.04,20-v*52],{tint:(u,v)=>{const z=20-v*52,t=.5+.5*sin(u*77)*sin(v*53),path=hypot(0,z+4.6)<2.4+t;return hex(path?'#8b7654':t>.45?'#7c8a4a':'#8d8a52')}}))
  const house=(x,z,l,w,turn)=>k.at({x,z,turn},()=>{const tone=daub.map(v=>v*(.85+next()*.3)),y=3.9;k.use('plaster',tone,()=>{k.box(-l,l,0,1.9,-w,w,{cut:1});});k.use('pine',[.62,.5,.4],()=>{k.plate([[-w,1.9],[w,1.9],[0,y-.1]],-l,l,'x');k.box(-.45,.45,0,1.75,-w-.03,-w);k.box(-.45,.45,0,1.75,w,w+.03)});for(let i=-4;i<=4;i++)for(const s of [-1,1])pole(k,[i*l/4,0,s*(w+.7)],[i*l/4,1.9,s*w],.06,oak,6);for(const s of [-1,1])thatch(k,-l-.3,l+.3,s,{ridge:y,eave:1.65,out:w+.5,zones:false})})
  for(const [x,z,l,w,t] of [[-12.6,0,4.6,2.1,0],[12.8,.2,4.9,2.2,0],[-6.6,-9.6,4.4,2.1,0],[4.4,-9.9,5,2.2,0],[15.5,-9.5,4.3,2,0],[-17.5,-9.8,4.8,2.2,0],[-4,-16.5,4.6,2.1,0],[8,-17,4.8,2.2,0]])house(x,z,l,w,t)
  for(const [a,b,z] of [[-30,-9.4,-3.3],[-7.4,-5.9,-3.2],[6,7.4,-3.2],[-1.4,-1,-6.6]])for(let x=a;x<b;x+=.13){const h=.95+.12*sin(x*9);pole(k,[x,0,z+.03*sin(x*23)],[x+.02,h,z],.035,[.5,.41,.33],5)}
  const look=(x,z,turn,more)=>k.at({x,z,turn},()=>roman(k,{dress:'tunic',ink:'#5b6f63',edge:'#8c3f33',hair:'#8a5f35',skin:'#d3a27e',seed:next()*9,fine:.7,...more}))
  look(-3.6,-4.5,160,{beard:true});look(5.2,-4.3,200,{dress:'stola',ink:'#7a3f36',under:'#d9cfb8',veil:'#d9cfb8',beard:false});look(-8.6,-4.9,20,{ink:'#8a6a45',tall:.98})
  for(const [x,z] of [[2.4,-3],[2.95,-2.95]])k.use('pine',[.6,.48,.38],()=>{k.lathe(x,z,[[.23,0],[.29,.35],[.25,.72],[.22,.72],[.24,.5],[0,.5]],18)})
  for(let i=0;i<22;i++){const a=i%6,b=i/6|0;k.at({x:-3.9+a*.22,y:.1+b*.19,z:-2.95+.02*(i%3),turn:90},()=>{k.use('pine',[.5,.4,.32],()=>k.pipe([[-.3,0,0],[.3,0,0]],.095,8))})}
  plain(k,-.25,(u,v)=>sin(u*70+v*20)*sin(v*40)>.1?'#7f8f4e':'#8e9556',{from:30});ridge(k,700,a=>26+10*sin(a*3)+8*sin(a*8+1),-4,[.33,.42,.36],[.36,.45,.42])
  const done=k.done();done.sky={sun,zenith:'#4c76a4',horizon:'#cfd8da',glow:'#ffe3b8',cloud:.6};done.start={at:[-2.3,.04,-4.7],to:[-.2,1.3,-2.3]};return done
}
