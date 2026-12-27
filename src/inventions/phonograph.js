import {across,brass,drum,iron,oak,place,steel,upright} from './tools.js'
export const motion=['Turn the crank','Kurbel drehen'],look=[32,20,1]
export function draw(k){
  // The crank winds the drum along its screw and back again.
  const turn=t=>{const q=(t+4.5)%18;return (q<9?q-4.5:13.5-q)*3.4},pitch=.012,Y=.74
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
