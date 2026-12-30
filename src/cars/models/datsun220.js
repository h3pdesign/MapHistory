import {coachwork} from '../japan.js'
import {chrome,red,steel} from '../parts.js'

const paint=['#367884','lacquer']
export const build=()=>coachwork({
  length:3.742,width:1.466,height:1.625,axles:[[-1.11,1.18],[1.09,1.17]],tyre:[.323,.15,.18,paint],
  base:.31,waist:.951,round:.069,tail:-.06,nose:-.043,paint,
  cabin:[-.44,.757,-.33,.54,.106],windows:[[1.53,4.22]],seatX:.049,doors:[[-.353,.65]],
  details({kit,both,grille,lamps,rear,w}){
    grille(.652,.401,.219,4);lamps(.755,.534,.093)
    // Ribbed load floor, rolled upper edges, corner posts and tailgate hinges
    const {pad,bar,box}=kit
    box([-1.093,.98,0],[1.397,.03,1.33],steel)
    for(let i=-6;i<=6;i++)box([-1.093,1,i*.099],[1.39,.012,.078],paint)
    both(z=>{
      pad([-1.108,1.076,z*(w-.049)],[1.403,.347,.071],paint,[],.022)
      bar([rear,1.257,z*.69],[-.408,1.257,z*.69],.019,paint)
      for(const x of [rear+.041,-1.088,-.468])box([x,1.056,z*.719],[.055,.389,.036],paint)
      pad([rear-.01,.803,z*.551],[.041,.104,.067],red,[],.016)
      bar([rear-.02,.939,z*.33],[rear-.02,.939,z*.55],.022,chrome)
    })
    for(const x of [rear,-.435])pad([x,1.073,0],[.055,.346,1.38],paint,[],.016)
    for(const y of [.999,1.18])box([rear-.027,y,0],[.028,.03,1.194],paint)
  }
})
