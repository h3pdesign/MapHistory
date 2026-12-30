import {coachwork} from '../japan.js'
import {black,chrome,dark,steel} from '../parts.js'

const paint=['#7b8871','paint'],cloth=['#b5a682','leather']
export const build=()=>coachwork({
  length:3.77,width:1.715,height:1.98,axles:[[-1.084,1.404],[1.116,1.386]],tyre:[.368,.176,.208,paint,6,{cap:black}],
  base:.392,waist:1.174,paint,trim:steel,roof:cloth,flare:paint,
  cabin:[-1.793,.621,-1.741,.49,.078],windows:[[1.63,2.66],[2.954,4.225]],seatX:.03,doors:[[-.386,.581]],
  details({kit,both,grille,lamps,front,rear,w,c,draw}){
    grille(.858,.35,.419,10,true);lamps(.94,.564,.115)
    const {bar,pad,box}=kit
    both(z=>{
      pad([1.13,.91,z*.779],[1.18,.084,.173],paint,[],.024)
      box([0,.31,z*.834],[1.353,.058,.129],dark)
      for(const y of [.648,.979])box([.57,y,z*.85],[.108,.049,.03],steel)
      bar([front+.032,.748,z*.731],[front+.032,1.088,z*.731],.016,chrome)
      for(let i=0;i<5;i++)box([.838+i*.064,1.042,z*.838],[.026,.127,.018],dark)
      bar([rear-.044,.609,z*.81],[rear-.044,1.098,z*.81],.014,steel)
    })
    draw.trim(c,[[5,.46],[5,1.52],[5,2.76],[5,3.6]],.018,paint,{sides:[1]})
    for(const t of [1.32,2.82])draw.trim(c,[[t,.23],[t,1.59],[t,2.94],[t,3.86]],.033,cloth)
  }
})
