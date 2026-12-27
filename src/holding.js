/**
 * Tells whether a finger or the mouse holds a slider. While it does, a player must not write the value: on iPhone and iPad that ends the drag.
 * The focus tells nothing there, since a touch gives a slider none.
 */
export function holding(range){
  let held=false
  range.addEventListener('pointerdown',()=>{held=true;addEventListener('pointerup',()=>{held=false},{once:true})})
  range.addEventListener('input',()=>{held=true})
  for(const end of ['pointercancel','change'])range.addEventListener(end,()=>{held=false})
  return ()=>held
}
