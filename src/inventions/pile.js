import {brass,copper,drum,glass,oak,upright} from './tools.js'
export const look=[24,14,1]
const silver=['#d9dcdd','bright'],zinc=['#7c868c','metal'],board=['#a88d63','cloth']
export function draw(k){
  k.pad([0,.045,0],[1.75,.09,.8],['#6b4527','wood'],[],.03)
  upright(k,[[.09,0],[.09,.34],[.13,.36],[.17,.34],[.18,.3],[.2,.28],[.2,0]],oak,[0,0,0],44)
  // Pairs of silver and zinc, wet pasteboard between them
  const step=.0635,n=20
  for(let i=0;i<n;i++){
    const y=.2+i*step,wobble=[Math.sin(i*2.3)*.006,0,Math.cos(i*1.7)*.006]
    upright(k,[[0,0],[0,.193],[.004,.2],[.016,.2],[.02,.193],[.02,0]],silver,[wobble[0],y,wobble[2]],40)
    upright(k,[[0,0],[0,.196],[.004,.203],[.02,.203],[.024,.196],[.024,0]],zinc,[wobble[2],y+.02,wobble[0]],40)
    if(i<n-1)upright(k,drum(0,step-.044,.186),board,[wobble[0],y+.044,-wobble[2]],32)
  }
  const top=.2+n*step-.02
  upright(k,[[0,0],[0,.28],[.02,.3],[.06,.3],[.08,.28],[.1,.12],[.14,.05],[.19,.06],[.22,.04],[.23,0]],oak,[0,top+.005,0],44)
  for(const a of [.5,2.6,4.7])k.bar([Math.cos(a)*.243,.18,Math.sin(a)*.243],[Math.cos(a)*.243,top+.05,Math.sin(a)*.243],.017,glass,.017,14)
  // From both ends a wire leads into a cup of salt water.
  for(const s of [-1,1]){
    k.at([s*.62,.09,.06],[],()=>{
      upright(k,[[0,0],[0,.13],[.02,.14],[.24,.17],[.26,.175],[.26,.16],[.24,.155],[.03,.125],[.03,0]],glass,[0,0,0],36)
      upright(k,drum(.035,.17,.138),['#a9cdd0','lens'],[0,0,0],32)
    })
    const end=[s*.6,.18,.07]
    k.tube(s<0?[[-.19,.215,0],[-.3,.23,.02],[-.4,.36,.05],[-.52,.44,.07],[-.59,.36,.07],end]:[[.19,top-.012,0],[.34,top+.02,.01],[.5,top-.2,.03],[.6,.9,.05],[.62,.5,.07],end],.0115,copper,{n:8,steps:8})
    k.box([s*.2,s<0?.215:top-.012,0],[.05,.016,.05],brass)
  }
}
