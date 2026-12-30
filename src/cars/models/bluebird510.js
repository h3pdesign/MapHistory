import {coachwork} from '../japan.js'
import {amber,black,chrome,red,seat} from '../parts.js'

export const build=()=>coachwork({
  length:4.145,width:1.56,height:1.435,axles:[[-1.287,1.26],[1.133,1.275]],tyre:[.298,.146,.169],
  base:.234,waist:.898,tail:-.005,nose:-.038,paint:['#c9d4bf','lacquer'],
  cabin:[-1.955,.765,-1.741,.326,.128],windows:[[1.43,2.4],[2.5,3.21],[3.3,4.23]],seatX:.007,doors:[[-1.013,-.27],[-.27,.655]],
  details({kit,both,grille,lamps,rear,c,draw}){
    grille(.628,.705,.18,6)
    for(const z of [.47,.62])lamps(.645,z,.069)
    seat(kit,[-.846,.415,0],1.13,['#735443','leather'],{deep:.414,back:.476,pleats:12})
    both(z=>{
      kit.pad([rear+.009,.691,z*.635],[.052,.286,.105],chrome,[],.012)
      for(const [y,look] of [[.756,amber],[.622,red]])kit.pad([rear-.019,y,z*.635],[.029,.116,.085],look,[],.009)
    })
    kit.pad([rear-.029,.748,0],[.031,.037,.239],chrome,[],.01)
    draw.trim(c,[[1.31,.24],[1.31,1.5],[1.31,2.8],[1.31,3.72]],.004,black)
  }
})
