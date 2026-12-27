import {across,brass,dark,drum,green,iron,oak,post,steel,upright} from './tools.js'
export const look=[-28,22,1.02]
export function draw(k){
  const Y=.62,wire=['#3f6b4e','cloth']
  // Transmitter: a cone to speak into, a skin behind it, and a coil on a pillar
  k.at([-.42,0,.1],[],()=>{
    k.pad([0,.06,0],[1.3,.12,.56],dark,[],.03);k.pad([0,.128,0],[1.2,.02,.46],dark)
    k.turned([[-.86,.1],[-.86,.125],[-.83,.125],[-.72,.085],[-.68,.088],[-.2,.225],[-.17,.225],[-.17,.205],[-.68,.07],[-.74,.07],[-.83,.105]],['#2b2523','enamel'],{centre:[0,Y,0],n:40})
    for(const x of [-.17,-.06])k.turned([[-.018,.2],[-.018,.27],[.018,.27],[.018,.2]],brass,{centre:[x,Y,0],n:40})
    k.turned(drum(-.004,.004,.25),['#d8c39a','leather'],{centre:[-.115,Y,0],n:40});k.turned(drum(-.012,.012,.045),steel,{centre:[-.1,Y,0]})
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
    k.at([-.2,.605,0],[0,0,.5],()=>upright(k,drum(0,.012,.168),steel,[.168,0,0],40))
    k.box([-.205,.55,0],[.03,.14,.06],brass)
    for(const z of [-.17,.17])post(k,.24,.1,z,1.1)
    for(const z of [-.17,.17])k.tube([[.24,.17,z],[.2,.13,z*.8],[.13,.14,z*.4]],.008,wire,{n:6})
  })
  // The line between them
  k.tube([[.12,.21,.23],[.24,.06,.3],[.42,.012,.44],[.75,.012,.5],[1.12,.012,.44],[1.24,.05,.33],[1.1,.18,.27]],.009,green,{n:7,steps:7})
  k.tube([[.12,.21,-.03],[.26,.05,-.1],[.44,.012,-.26],[.75,.012,-.3],[1.1,.012,-.24],[1.24,.05,-.13],[1.1,.18,-.07]],.009,green,{n:7,steps:7})
}
