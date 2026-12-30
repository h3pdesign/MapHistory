import {coachwork} from '../japan.js'
import {amber,black,dark,lens,red,steel} from '../parts.js'

const paint=['#495364','lacquer']
function alloy({kit,across,h,rim}){
  across([[0,.001],[0,.06],[h*.76,.06],[h*.8,.001]],steel)
  for(let i=0;i<5;i++){
    kit.at([0,0,0],[0,0,i*2*Math.PI/5],()=>{
      kit.pad([0,rim*.56,h*.56],[.046,rim*.84,.034],steel,[],.009)
      kit.ball([0,.034,h*.785],.009,black)
    })
  }
}
export const build=()=>coachwork({
  length:4.545,width:1.755,height:1.34,axles:[[-1.331,1.48],[1.284,1.48]],tyre:[.316,.225,.207,steel,5,{style:'spokes',draw:alloy}],
  base:.174,waist:.848,tail:.051,nose:-.098,paint,trim:black,
  cabin:[-1.471,.929,-.787,.259,.198],windows:[[1.83,2.786],[2.869,4.239]],seatX:.047,doors:[[-.628,.769]],
  details({kit,both,front,rear,grille}){
    const {pad,ball}=kit
    grille(.604,.336,.096,2)
    pad([front,.301,0],[.117,.236,1.669],paint,[],.049)
    pad([front+.056,.265,0],[.023,.128,.879],dark,[],.011)
    pad([rear+.157,1.088,0],[.213,.054,1.609],paint,[0,0,-.074],.023)
    both(z=>{
      pad([rear+.141,.973,.727*z],[.243,.209,.061],paint,[0,0,-.25],.025)
      for(const r of [.427,.659]){
        ball([rear-.006,.669,z*r],[.04,.105,.105],dark)
        ball([rear-.022,.669,z*r],[.036,.092,.092],red)
      }
      pad([front-.013,.595,.566*z],[.068,.119,.408],lens,[0,-z*.144,0],.021)
      pad([front-.058,.595,.761*z],[.063,.107,.068],amber,[0,-z*.35,0],.019)
      pad([front+.038,.297,.63*z],[.045,.098,.21],black,[],.018)
      pad([0,.203,z*.852],[1.93,.085,.064],paint,[],.021)
    })
  }
})
