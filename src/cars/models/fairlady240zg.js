import {coachwork} from '../japan.js'
import {black,dark,red,steel} from '../parts.js'

export const build=()=>coachwork({
  length:4.305,width:1.69,height:1.285,axles:[[-1.191,1.345],[1.114,1.355]],tyre:[.321,.175,.182,steel,12,{cap:black}],
  base:.198,waist:.872,round:.09,nose:-.22,tail:-.035,paint:['#7e2936','lacquer'],trim:dark,flare:black,
  cabin:[-1.963,.492,-1.037,-.067,.227],windows:[[2.09,2.731],[2.837,4.211]],seatX:-.298,doors:[[-.856,.408]],
  details({kit,both,grille,front,rear}){
    grille(.417,.515,.142,3)
    const {ball,pad,tube,bar}=kit
    pad([rear,.616,0],[.038,.232,1.399],dark,[],.017)
    both(z=>{
      // Dark buckets beneath the two inclined headlight covers
      ball([front-.218,.627,.605*z],[.246,.112,.119],dark)
      ball([front-.174,.662,.605*z],[.219,.091,.114],['#b6c1bc','pane'])
      ball([front-.068,.678,.605*z],[.069,.069,.089],['#e1ddc2','lens'])
      for(const h of [.286,.504])pad([rear-.018,.622,h*z],[.048,.148,.194],red,[],.018)
      tube([[.467,.879,.462*z],[1.08,.842,.456*z],[1.663,.751,.409*z],[1.932,.684,.361*z]],.009,steel)
      bar([1.31,.762,.691*z],[1.28,.953,.72*z],.014,black)
      ball([1.291,.959,.72*z],[.089,.052,.061],black)
    })
  }
})
