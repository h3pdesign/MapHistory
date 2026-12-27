import {landKit} from '../land/kit.js'
// The models made for the museum of inventions (src/exhibits.js), each in a file of its own that is loaded when it is shown.
const files={
  press:()=>import('./press.js'),jenny:()=>import('./jenny.js'),pile:()=>import('./pile.js'),morse:()=>import('./morse.js'),
  typewriter:()=>import('./typewriter.js'),telephone:()=>import('./telephone.js'),phonograph:()=>import('./phonograph.js'),bulb:()=>import('./bulb.js')
}
/** What each model follows, and what of it is estimated. */
export const looks={
  press:['Reconstruction. No picture of Gutenberg’s own press survives; this one follows wooden presses of later centuries.','Rekonstruktion. Von Gutenbergs eigener Presse gibt es kein Bild; diese folgt Holzpressen späterer Jahrhunderte.'],
  jenny:['Drawn after the principle of Hargreaves’s machine with eight spindles. Sizes and details of the frame are estimated.','Nach dem Prinzip der Maschine von Hargreaves mit acht Spindeln gezeichnet. Maße und Einzelheiten des Gestells sind geschätzt.'],
  pile:['Drawn after the pile Volta described in 1800, discs of silver and zinc between glass rods. Sizes are estimated.','Nach der Säule gezeichnet, die Volta 1800 beschrieb, Scheiben aus Silber und Zink zwischen Glasstäben. Die Maße sind geschätzt.'],
  morse:['A key and a register that embosses dots and dashes, as used on the first lines. Simplified, sizes are estimated.','Eine Taste und ein Schreiber, der Punkte und Striche einprägt, wie auf den ersten Linien. Vereinfacht, die Maße sind geschätzt.'],
  typewriter:['Shown as Remington sold it from 1874, with the decorated case. Sizes and ornaments are estimated.','So gezeigt, wie Remington sie ab 1874 verkaufte, mit dem verzierten Gehäuse. Maße und Schmuck sind geschätzt.'],
  telephone:['Transmitter and receiver as shown at Philadelphia in 1876, drawn after photographs. Sizes are estimated.','Sender und Empfänger, wie sie 1876 in Philadelphia gezeigt wurden, nach Fotografien gezeichnet. Die Maße sind geschätzt.'],
  phonograph:['Drawn after photographs of the first phonograph. Sizes are estimated.','Nach Fotografien des ersten Phonographen gezeichnet. Die Maße sind geschätzt.'],
  bulb:['A lamp with a horseshoe of charred paper, as shown at Menlo Park at the end of 1879. Sizes are estimated.','Eine Lampe mit einem Hufeisen aus verkohltem Papier, wie Ende 1879 in Menlo Park gezeigt. Die Maße sind geschätzt.']
}
/** A model for src/planeStage.js. run(seconds) lets its parts move on, motion is the name of the button for it, look the first view. */
export async function buildInvention(id){
  const {draw,motion,look,finish}=await files[id](),k=landKit()
  // Everything that moves follows the seconds run.
  k.cycle({state:t=>t})
  draw(k)
  const {cycle,...model}=k.made(),movers=model.group.children.filter(m=>model.parts[m.userData.part]?.kind==='motion').map(m=>[m,model.parts[m.userData.part]])
  const more=finish?.(model)
  let clock=0
  return {...model,muzzles:[],felt:'#24443a',motion,look,...more,dispose(){model.dispose();more?.free()},...movers.length?{run(seconds){
    clock+=seconds
    for(const [mesh,part] of movers)mesh.matrix.multiplyMatrices(part.base,part.pose(clock))
  }}:{}}
}
