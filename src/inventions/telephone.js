import {num,say} from '../labs/bench.js'
import {steady,wake} from './sound.js'
import {across,brass,dark,drum,green,iron,oak,place,post,steel,upright} from './tools.js'
export const look=[-28,22,1.02]
export function draw(k,o){
  const Y=.62,wire=['#3f6b4e','cloth']
  // Transmitter: a cone to speak into, a skin behind it, and a coil on a pillar
  k.at([-.42,0,.1],[],()=>{
    k.pad([0,.06,0],[1.3,.12,.56],dark,[],.03);k.pad([0,.128,0],[1.2,.02,.46],dark)
    k.turned([[-.86,.1],[-.86,.125],[-.83,.125],[-.72,.085],[-.68,.088],[-.2,.225],[-.17,.225],[-.17,.205],[-.68,.07],[-.74,.07],[-.83,.105]],['#2b2523','enamel'],{centre:[0,Y,0],n:40})
    for(const x of [-.17,-.06])k.turned([[-.018,.2],[-.018,.27],[.018,.27],[.018,.2]],brass,{centre:[x,Y,0],n:40})
    k.moves(t=>place(-.115+(o.shake||0)*.022,Y,0),()=>{k.turned(drum(-.004,.004,.25),['#d8c39a','leather'],{n:40});k.turned(drum(-.012,.012,.045),steel,{centre:[.015,0,0]})})
    for(const z of [-.27,.27])for(const x of [-.17,-.06])k.box([x,.37,z*.75],[.03,.5,.05],brass)
    k.box([-.115,.15,0],[.2,.03,.5],brass)
    for(const a of [.5,1.57,2.64,3.6,4.71,5.8]){const c=Math.cos(a)*.235,s=Math.sin(a)*.235;k.bar([-.21,Y+s,c],[-.02,Y+s,c],.011,steel,.011,10);k.turned(drum(-.022,-.004,.024),brass,{centre:[-.01,Y+s,c],n:12})}
    for(const x of [-.17,-.06])upright(k,[[0,0],[0,.016],[.1,.016],[.11,.032],[.14,.032],[.145,0]],brass,[x,Y+.26,0],14)
    k.turned(drum(-.07,.36,.03),steel,{centre:[0,Y,0]});k.turned([[-.02,0],[-.02,.12],[0,.12],[0,.1],[.24,.1],[.24,.12],[.26,.12],[.26,0]],dark,{centre:[0,Y,0],n:32})
    for(let i=0;i<20;i++)k.ring([.012+i*.0115,Y,0],.1,.0062,wire,[0,Math.PI/2,0],26)
    upright(k,[[.13,0],[.13,.09],[.16,.09],[.17,.04],[.3,.03],[.45,.034],[.5,.045],[.52,.03],[.54,.05],[.72,.045],[.76,.02],[.78,.028],[.8,0]],brass,[.36,0,0],24)
    for(const z of [-.13,.13])post(k,.54,.138,z,1.1)
    for(const z of [-.13,.13])k.tube([[.54,.2,z],[.46,.17,z*.8],[.3,.3,z*.6],[.24,Y-.09,z*.3]],.008,wire,{n:6})
  })
  // Receiver: an iron tube with a coil inside and a thin lid, on its own board
  k.at([.86,0,.1],[],()=>{
    k.pad([0,.05,0],[.66,.1,.56],oak,[],.03)
    upright(k,[[.1,0],[.1,.2],[.13,.2],[.13,.165],[.6,.165],[.6,.14],[.2,.14],[.2,0]],iron,[-.03,0,0],40)
    upright(k,drum(.2,.57,.05),steel,[-.03,0,0]);upright(k,drum(.3,.54,.105),wire,[-.03,0,0])
    // The lid is lifted at one side, so that the coil is seen.
    k.moves(t=>place(-.2,.605,0,[0,0,.5+(o.shake||0)*.05]),()=>upright(k,drum(0,.012,.168),steel,[.168,0,0],40))
    k.box([-.205,.55,0],[.03,.14,.06],brass)
    for(const z of [-.17,.17])post(k,.24,.1,z,1.1)
    for(const z of [-.17,.17])k.tube([[.24,.17,z],[.2,.13,z*.8],[.13,.14,z*.4]],.008,wire,{n:6})
  })
  // The line between them
  k.tube([[.12,.21,.23],[.24,.06,.3],[.42,.012,.44],[.75,.012,.5],[1.12,.012,.44],[1.24,.05,.33],[1.1,.18,.27]],.009,green,{n:7,steps:7})
  k.tube([[.12,.21,-.03],[.26,.05,-.1],[.44,.012,-.26],[.75,.012,-.3],[1.1,.012,-.24],[1.24,.05,-.13],[1.1,.18,-.07]],.009,green,{n:7,steps:7})
}
/** A tone sung into the cone: the skin trembles, the current in the wire copies it, the lid at the other end trembles too. */
export function use(b,m){
  const {s}=m,tones=[1,3].map(n=>steady({tone:220*n,f:1500,q:.9}));let pitch=220,loud=.6,on=false,cut=false,time=0,now=0
  s.shake=0
  const view=m.inset(say('Current in the wire','Strom im Draht'),(c,z)=>{
    c.fillStyle='#0a1512';c.fillRect(0,0,z,z);c.strokeStyle='#28473c';c.lineWidth=1.5;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,i*z/6);c.lineTo(z,i*z/6);c.moveTo(i*z/6,0);c.lineTo(i*z/6,z);c.stroke()}
    c.strokeStyle='#7df0b0';c.lineWidth=5;c.beginPath();for(let x=0;x<=z;x+=3){const a=x/z*pitch/36+time*3,y=z/2-(cut?0:now)*z*.36*(Math.sin(a)+.35*Math.sin(a*2+.6)+.18*Math.sin(a*3));x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()
  },{round:false})
  const heard=b.reading(say('At the other end','Am anderen Ende')),tell=()=>b.tell(cut?say('The wire is cut. The skin still trembles, but nothing arrives.','Der Draht ist unterbrochen. Die Membran zittert noch, aber es kommt nichts an.'):say('Not on and off as in the telegraph: the current swells and sinks just as the voice does. That is why speech gets through. On 10 March 1876 Bell called his assistant: “Mr. Watson, come here, I want to see you.”','Nicht an und aus wie beim Telegrafen: Der Strom schwillt an und ab, genau wie die Stimme. Deshalb kommt Sprache durch. Am 10. März 1876 rief Bell seinen Gehilfen: „Mr. Watson, kommen Sie her, ich möchte Sie sehen.“'))
  const press=()=>{wake();on=true},release=()=>{on=false}
  b.slider(say('Pitch of your voice','Höhe deiner Stimme'),{min:110,max:660,step:10,value:pitch,show:v=>num(v)+' Hz'},v=>{pitch=v})
  b.slider(say('Loudness','Lautstärke'),{min:.1,max:1,step:.1,value:loud,show:v=>num(v*100)+' %'},v=>{loud=v})
  m.hold(say('Sing into it','Hineinsingen'),press,release).classList.add('main')
  const wire=b.button(say('Cut the wire','Draht trennen'),()=>{cut=!cut;wire.textContent=cut?say('Join the wire','Draht verbinden'):say('Cut the wire','Draht trennen');tell()})
  m.spot([-1.25,.62,.1],.24,press,{release});b.onEnd(()=>tones.forEach(tone=>tone.stop()));tell()
  return past=>{
    time+=past;now+=((on?loud:0)-now)*Math.min(1,past*12);if(!on&&now<.004)now=0
    s.shake=now*Math.sin(time*43);m.at();view();tones.forEach((tone,i)=>tone.set(cut?0:now*(i?.03:.09),pitch/220))
    heard(now<.02?say('silence','Stille'):cut?say('nothing arrives','nichts kommt an'):say('the tone, thin but clear','der Ton, dünn, aber klar'))
  }
}
