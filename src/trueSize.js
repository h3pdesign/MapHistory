import {locate} from './files.js'
// A visitor from behind, 170 units tall, and an open hand, 19 units long.
const visitor='M30 0c5 0 8 4 8 10 0 5-2 9-4 11 6 2 12 4 14 12 2 12 4 27 4 39 0 6 0 12-2 15-3 1-4-3-4-9l-3-26-1 32c0 26-1 51-2 76l4 6c0 3-2 4-5 4h-7l-1.500-70h-1l-1.500 70h-7c-3 0-5-1-5-4l4-6c-1-25-2-50-2-76l-1-32-3 26c0 6-1 10-4 9-2-3-2-9-2-15 0-12 2-27 4-39 2-8 8-10 14-12-2-2-4-6-4-11 0-6 3-10 8-10z'
const ns='http://www.w3.org/2000/svg'
const shape=(tag,attributes)=>{
  const el=document.createElementNS(ns,tag)
  for(const [name,value] of Object.entries(attributes))el.setAttribute(name,value)
  return el
}
/** A work beside a visitor, or beside a hand if it is small, both at the same scale. height and width in centimetres, src its picture, stands for what stands on the floor. */
export function trueSize({height,width,src,stands}){
  const small=Math.max(height,width)<45
  const gap=small?5:35,body=small?11:60,tall=small?19:170
  // Small paintings hang at the height of the eyes, large ones a hand above the floor.
  const lift=small||stands?0:Math.max(25,Math.min(90,150-height/2))
  const top=Math.max(tall,lift+height)*1.08,wide=body+gap+width+(small?4:40)
  const svg=shape('svg',{viewBox:`${small?-2:-20} ${-top} ${wide} ${top*1.02}`,class:'trueSize','aria-hidden':'true'})
  svg.append(shape('rect',{x:-1e4,y:0,width:2e4,height:top,class:'ground'}))
  svg.append(shape('image',{href:locate(src),x:body+gap,y:-lift-height,width,height,preserveAspectRatio:'none'}))
  if(small){
    const hand=shape('g',{transform:'translate(0 -19)',class:'hand'})
    hand.append(shape('path',{d:'M1.800 12V4.800M4 11V2M6.300 11V1.200M8.500 12V2.800M8.600 14.500 11.300 9.500','stroke-width':1.75,'stroke-linecap':'round',fill:'none'}),shape('path',{d:'M.9 10.500h8.500v4.500q0 3-1.900 4h-4.600q-2-1-2-4z'}))
    svg.append(hand)
  }else svg.append(shape('path',{d:visitor,transform:'translate(0 -170)',class:'visitor'}))
  return svg
}
