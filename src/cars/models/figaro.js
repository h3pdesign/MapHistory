import {coachwork} from '../japan.js'
import {chrome,red} from '../parts.js'

const ivory=['#f4ecda','paint']
export const build=()=>coachwork({
  length:3.74,width:1.63,height:1.365,axles:[[-1.205,1.335],[1.095,1.35]],tyre:[.268,.165,.155,ivory,12,{white:.173,whiteTo:.194}],
  base:.224,waist:.844,round:.104,nose:-.071,tail:-.051,paint:['#63ada0','lacquer'],roof:ivory,cloth:['#f3e7d3','leather'],
  cabin:[-1.236,.689,-.756,.201,.232,true],windows:[[1.613,2.486],[2.598,4.188]],seatX:-.019,doors:[[-.692,.611]],
  details({kit,both,grille,lamps,rear,c,draw}){
    grille(.563,.333,.157,17,true);lamps(.648,.587,.109)
    both(z=>{
      kit.ball([rear+.023,.612,z*.621],[.054,.103,.08],chrome)
      kit.ball([rear-.009,.612,z*.621],[.044,.088,.064],red)
    })
    draw.trim(c,[[1.36,.41],[1.36,1.46],[1.36,2.9],[1.36,3.81],[1.49,4.14],[2.3,4.23],[3.1,4.23],[4,4.23],[4.32,4.08]],.013,chrome)
  }
})
