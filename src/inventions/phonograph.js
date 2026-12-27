import {num,say} from '../labs/bench.js'
import {ring,steady,wake} from './sound.js'
import {across,brass,drum,iron,oak,place,steel,upright} from './tools.js'
export const motion=['Turn the crank','Kurbel drehen'],look=[32,20,1]
export function draw(k,s){
  // The crank winds the drum along its screw and back again.
  const turn=t=>{if(s.using)return s.turn;const q=(t+4.5)%18;return (q<9?q-4.5:13.5-q)*3.4},pitch=.012,Y=.74
  k.pad([0,.045,0],[2,.09,1.02],iron,[],.03);k.pad([0,.12,0],[1.78,.07,.82],iron,[],.025);k.box([0,.156,0],[1.66,.006,.7],['#3f4346','iron'])
  for(const x of [-.92,.92])for(const z of [-.42,.42])upright(k,[[0,0],[0,.03],[.012,.03],[.02,.012],[.02,0]],brass,[x,.09,z],14)
  for(const s of [-1,1]){
    const x=s*.66
    k.pad([x,.185,0],[.16,.06,.5],iron)
    k.loft([[.2,.2,.055],[.34,.09,.045],[.56,.07,.04],[Y,.095,.05]].map(([y,w,d])=>k.oval(x,y,0,d,w,20)),iron,{smooth:true})
    k.turned(drum(x-.07,x+.07,.095),iron,{centre:[0,Y,0]});k.turned(drum(x-.085,x+.085,.06),brass,{centre:[0,Y,0]})
    upright(k,[[0,0],[0,.02],[.05,.02],[.055,.034],[.085,.034],[.09,0]],brass,[x,Y+.085,0],16)
  }
  k.moves(t=>place(turn(t)*pitch,Y,0,[turn(t),0,0]),()=>{
    k.turned([[-1.16,0],[-1.16,.036],[1.17,.036],[1.17,0]],steel)
    // The thread that carries the drum on, on the side of the crank's far end
    k.turned([[-1.1,.03],...Array.from({length:40},(_,i)=>[-1.09+i*.0095,i%2?.047:.036]),[-.71,.03]],steel,{n:20})
    // The drum with its groove, the tinfoil around the middle
    k.turned([[-.4,.04],[-.4,.3],[-.385,.306],...Array.from({length:9},(_,i)=>[-.38+i*.009,i%2?.3:.306]),[-.3,.306]],brass,{n:48})
    k.turned([[.3,.306],...Array.from({length:9},(_,i)=>[.308+i*.009,i%2?.3:.306]),[.385,.306],[.4,.3],[.4,.04]],brass,{n:48})
    k.turned([[-.3,.3],...Array.from({length:49},(_,i)=>[-.3+i*.0125,i%2?.3:.31]),[.3,.3]],['#c3c8ca','bright'],{n:48})
    k.box([0,.307,0],[.6,.006,.02],['#8f9496','metal'])
    k.box([1.13,.14,0],[.045,.36,.06],iron);k.turned(drum(1.08,1.18,.055),iron)
    k.turned([[1.14,0],[1.14,.018],[1.2,.018],[1.21,.035],[1.27,.05],[1.36,.044],[1.42,.03],[1.43,0]],oak,{centre:[0,.29,0],n:20})
  })
  // Speaking piece in front, listening piece behind, each with its skin and needle on a bracket
  for(const s of [-1,1])k.at([0,0,0],[0,s>0?0:Math.PI,0],()=>{
    k.pad([0,.185,.36],[.2,.06,.13],iron);k.box([0,.34,.41],[.1,.3,.035],iron);k.box([0,.43,.4],[.15,.06,.05],brass)
    across(k,[[.345,0],[.345,.15],[.36,.165],[.4,.165],[.41,.15],[.5,.13],[.53,.15],[.545,.15],[.545,.115],[.47,.1],[.42,.09],[.42,0]],s>0?brass:iron,[0,Y,0],36)
    across(k,drum(.3,.35,.012),steel,[0,Y,0],10);k.box([0,Y-.07,.325],[.03,.19,.008],steel)
    for(const a of [.5,2.1,3.7,5.3])across(k,drum(.335,.408,.012),steel,[Math.cos(a)*.148,Y+Math.sin(a)*.148,0],10)
    k.bar([-.17,.43,.41],[.17,.43,.41],.014,steel,.014,10)
    for(const x of [-.18,.18])k.turned(drum(-.012,.012,.035),brass,{centre:[x,.43,.41],n:18})
  })
}
// "Mary had a little lamb", the rhyme that Edison spoke into his machine: tone and length in beats
const tune=[[330,1],[294,1],[262,1],[294,1],[330,1],[330,1],[330,2],[294,1],[294,1],[294,2],[330,1],[392,1],[392,2],[330,1],[294,1],[262,1],[294,1],[330,1],[330,1],[330,1],[330,1],[294,1],[294,1],[330,1],[294,1],[262,3]],BEATS=tune.reduce((sum,[,l])=>sum+l,0)
/** First the needle writes a tune into the foil, then it can be played. The foil wears out. */
export function use(b,m){
  const {s}=m,HALF=15.3,foil=steady({f:2600,q:.5})
  Object.assign(s,{using:true,turn:-HALF})
  let mode='',written=0,plays=0,now=0,goal=1,last=-1
  const left=b.reading(say('Foil','Folie')),state=()=>left(!written?say('smooth','glatt'):plays<1?say('fresh groove','frische Rille'):plays<4?say('worn: ','abgenutzt: ')+plays+'×':say('worn out','verbraucht'))
  const begin=to=>{wake();mode=to;last=-1;s.turn=-HALF
    b.tell(to==='write'?say('The skin trembles with the tone, and its needle presses hills and valleys into the tinfoil.','Die Membran zittert mit dem Ton, und ihre Nadel drückt Berge und Täler in die Zinnfolie.'):plays<4?say('The needle runs through the same groove and moves the skin: the machine speaks. Each time the foil gets flatter and the noise louder.','Die Nadel läuft durch dieselbe Rille und bewegt die Membran: Die Maschine spricht. Jedes Mal wird die Folie flacher und das Rauschen lauter.'):say('Little is left of the groove. Put on new foil.','Von der Rille ist kaum etwas übrig. Lege neue Folie auf.'))
    set()}
  const write=b.button(say('Record the tune','Lied aufnehmen'),()=>begin('write')),play=b.button(say('Play it','Abspielen'),()=>begin('play')),fresh=b.button(say('New foil','Neue Folie'),()=>{written=plays=0;set();state()})
  const set=()=>{write.disabled=!!mode||!!written;play.disabled=!!mode||!written;fresh.disabled=!!mode||!written}
  b.slider(say('How fast you turn','Wie schnell du drehst'),{min:.5,max:1.8,step:.05,value:1,show:v=>num(v*100)+' %'},v=>{goal=v})
  m.spot(()=>[1.28,.74+.29*Math.cos(s.turn),.29*Math.sin(s.turn)],.2,()=>{if(!mode)begin(written?'play':'write')},{active:()=>!mode})
  b.onEnd(()=>foil.stop())
  b.tell(say('Turn the crank and a tune goes into the tinfoil. Then play it back.','Drehe die Kurbel, und ein Lied geht in die Zinnfolie. Dann spiele es ab.'));set();state()
  return past=>{
    now+=((mode?goal:0)-now)*Math.min(1,past*5)
    foil.set(mode?(mode==='write'?.012:.03+plays*.022)*Math.min(1,now):0,.5+now*.5)
    if(!mode)return
    s.turn+=past*now*2.6;m.at()
    const at=(s.turn+HALF)/(HALF*2)*(BEATS+1);let sum=0
    const n=tune.findIndex(([,l])=>(sum+=l)>at)
    if(n>=0&&n!==last){last=n;const [f,l]=tune[n],long=l*.46/now,loud=mode==='write'?.24:Math.max(.02,.17-plays*.035);ring({f:f*now,long,loud,type:'triangle'});ring({f:f*now*3,long:long*.6,loud:loud*.35,type:'sawtooth'})}
    if(s.turn>=HALF){if(mode==='write')written=1;else plays++;mode='';set();state()}
  }
}
