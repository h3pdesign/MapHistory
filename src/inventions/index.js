import {landKit} from '../land/kit.js'
const science=async(name,look)=>({build:(await import('../labs/instrumentModels.js'))[name],look})
// The models made for the museum of inventions (src/exhibits.js), each in a file of its own that is loaded when it is shown.
const files={
  press:()=>import('./press.js'),jenny:()=>import('./jenny.js'),pile:()=>import('./pile.js'),morse:()=>import('./morse.js'),
  typewriter:()=>import('./typewriter.js'),telephone:()=>import('./telephone.js'),phonograph:()=>import('./phonograph.js'),bulb:()=>import('./bulb.js'),
  jar:()=>import('./jar.js'),balloon:()=>import('./balloon.js'),jacquard:()=>import('./jacquard.js'),camera:()=>import('./camera.js'),bicycle:()=>import('./bicycle.js'),gramophone:()=>import('./gramophone.js'),enigma:()=>import('./enigma.js'),
  // Instruments of the science museum
  telescope:()=>science('buildTelescope',[-32,14,1]),microscope:()=>science('buildMicroscope',[24,14,1])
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
  bulb:['A lamp with a horseshoe of charred paper, as shown at Menlo Park at the end of 1879. Sizes are estimated.','Eine Lampe mit einem Hufeisen aus verkohltem Papier, wie Ende 1879 in Menlo Park gezeigt. Die Maße sind geschätzt.'],
  jar:['A glass jar lined with foil inside and outside, the form common a few years after 1745, with tongs to discharge it. Sizes are estimated.','Ein innen und außen mit Folie belegtes Glas, die wenige Jahre nach 1745 übliche Form, mit einer Zange zum Entladen. Die Maße sind geschätzt.'],
  balloon:['The balloon of the first free flight with people, 21 November 1783, after contemporary engravings. The ornaments are simplified.','Der Ballon der ersten freien Fahrt mit Menschen am 21. November 1783, nach zeitgenössischen Stichen. Der Schmuck ist vereinfacht.'],
  jacquard:['A hand loom with Jacquard’s machine on top, which reads a chain of punched cards. Reduced to the main parts, sizes are estimated.','Ein Handwebstuhl mit Jacquards Maschine darüber, die eine Kette gelochter Karten liest. Auf die Hauptteile verkürzt, die Maße sind geschätzt.'],
  camera:['A camera of two sliding boxes, as Alphonse Giroux sold it in Paris from 1839. Sizes are estimated.','Eine Kamera aus zwei verschiebbaren Kästen, wie Alphonse Giroux sie ab 1839 in Paris verkaufte. Die Maße sind geschätzt.'],
  bicycle:['The Rover of John Kemp Starley with two almost equal wheels and a chain to the rear one. Simplified, sizes are estimated.','Das Rover von John Kemp Starley mit zwei fast gleichen Rädern und einer Kette zum hinteren. Vereinfacht, die Maße sind geschätzt.'],
  gramophone:['A machine turned by hand for Berliner’s discs, as sold in the 1890s. Sizes are estimated.','Ein von Hand gedrehtes Gerät für Berliners Platten, wie es in den 1890er Jahren verkauft wurde. Die Maße sind geschätzt.'],
  enigma:['Shown as the later army model with three rotors and a plugboard, not as the first design of 1918. The lamps light in an example order, they do not encipher.','Gezeigt ist das spätere Heeresmodell mit drei Walzen und Steckerbrett, nicht der erste Entwurf von 1918. Die Lampen leuchten in einer Beispielfolge, sie verschlüsseln nicht.'],
  telescope:['Galileo’s telescope of about 1610, covered with leather, one year or two after this patent application. The stand is made up.','Galileis mit Leder bezogenes Fernrohr von etwa 1610, ein bis zwei Jahre nach diesem Patentantrag. Der Ständer ist erfunden.'],
  microscope:['Robert Hooke’s microscope after the plate in his book of 1665, much later than the first ones. No early one from 1590 is known for certain.','Robert Hookes Mikroskop nach der Tafel in seinem Buch von 1665, viel jünger als die ersten. Ein sicheres Stück von 1590 ist nicht bekannt.']
}
/** A model for src/planeStage.js. run(seconds) lets its parts move on, motion is the name of the button for it, look the first view. */
const felt='#24443a'
export async function buildInvention(id){
  const {draw,build,motion,look,finish}=await files[id](),k=landKit()
  if(build)return {...build(),felt,look}
  // Everything that moves follows the seconds run.
  k.cycle({state:t=>t})
  draw(k)
  const {cycle,...model}=k.made(),movers=model.group.children.filter(m=>model.parts[m.userData.part]?.kind==='motion').map(m=>[m,model.parts[m.userData.part]])
  const more=finish?.(model)
  let clock=0
  return {...model,muzzles:[],felt,motion,look,...more,dispose(){model.dispose();more?.free()},...movers.length?{run(seconds){
    clock+=seconds
    for(const [mesh,part] of movers)mesh.matrix.multiplyMatrices(part.base,part.pose(clock))
  }}:{}}
}
