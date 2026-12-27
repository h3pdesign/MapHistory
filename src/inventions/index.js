import {landKit} from '../land/kit.js'
const science=async(name,look)=>{const [models,uses]=await Promise.all([import('../labs/instrumentModels.js'),import('./lenses.js')]);return {build:models[name],use:uses[name],look}}
// The models made for the museum of inventions (src/exhibits.js), each in a file of its own that is loaded when it is shown.
const files={
  press:()=>import('./press.js'),jenny:()=>import('./jenny.js'),pile:()=>import('./pile.js'),morse:()=>import('./morse.js'),
  typewriter:()=>import('./typewriter.js'),telephone:()=>import('./telephone.js'),phonograph:()=>import('./phonograph.js'),bulb:()=>import('./bulb.js'),
  jar:()=>import('./jar.js'),balloon:()=>import('./balloon.js'),jacquard:()=>import('./jacquard.js'),camera:()=>import('./camera.js'),bicycle:()=>import('./bicycle.js'),gramophone:()=>import('./gramophone.js'),enigma:()=>import('./enigma.js'),
  sphere:()=>import('./sphere.js'),sextant:()=>import('./sextant.js'),chronometer:()=>import('./chronometer.js'),gin:()=>import('./gin.js'),highwheel:()=>import('./highwheel.js'),xray:()=>import('./xray.js'),marconi:()=>import('./marconi.js'),baird:()=>import('./baird.js'),
  // Instruments of the science museum
  telescope:()=>science('buildTelescope',[-32,14,1]),microscope:()=>science('buildMicroscope',[24,14,1]),
  reflector:()=>import('../observatory/reflector.js'),fakhri:()=>import('../observatory/fakhri.js'),
  // Computers, with the helps of panels.js
  abacus:()=>import('./abacus.js'),pascaline:()=>import('./pascaline.js'),difference:()=>import('./difference.js'),tabulator:()=>import('./tabulator.js'),z3:()=>import('./z3.js'),
  bombe:()=>import('./bombe.js'),colossus:()=>import('./colossus.js'),eniac:()=>import('./eniac.js'),baby:()=>import('./baby.js'),transistor:()=>import('./transistor.js'),
  agc:()=>import('./agc.js'),i4004:()=>import('./i4004.js'),altair:()=>import('./altair.js'),apple1:()=>import('./apple1.js')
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
  enigma:['Shown as the later army model with three rotors and a plugboard, not as the first design of 1918. It enciphers with the wiring of the real rotors I, II and III and the cables that are plugged in.','Gezeigt ist das spätere Heeresmodell mit drei Walzen und Steckerbrett, nicht der erste Entwurf von 1918. Es verschlüsselt mit der Verdrahtung der echten Walzen I, II und III und den gesteckten Kabeln.'],
  sphere:['Reconstruction after Hero’s description. No sphere of his time is preserved, so shape and size are open.','Rekonstruktion nach Herons Beschreibung. Keine Kugel aus seiner Zeit ist erhalten, Form und Größe sind also offen.'],
  sextant:['A brass sextant with the parts common around 1800, some decades after the first one. Simplified, sizes are estimated.','Ein Sextant aus Messing mit den um 1800 üblichen Teilen, einige Jahrzehnte nach dem ersten. Vereinfacht, die Maße sind geschätzt.'],
  chronometer:['Harrison’s fourth sea watch, 13 centimetres wide. The painted ornaments are simplified and the stand is made up. The minutes pass sixty times as fast.','Harrisons vierte Seeuhr, 13 Zentimeter breit. Der gemalte Schmuck ist vereinfacht, der Ständer erfunden. Die Minuten vergehen sechzigmal so schnell.'],
  gin:['Drawn after the principle of Whitney’s patent, with one side cut open. Sizes are estimated.','Nach dem Prinzip von Whitneys Patent gezeichnet, eine Seite ist aufgeschnitten. Die Maße sind geschätzt.'],
  highwheel:['A high bicycle with the levers that tighten the spokes of the Ariel. Simplified, sizes are estimated.','Ein Hochrad mit den Hebeln, die beim Ariel die Speichen spannen. Vereinfacht, die Maße sind geschätzt.'],
  xray:['Tube, induction coil and shining screen as in the first experiments. How they stand is made up. The shadow of the hand recalls the photograph of 22 December 1895.','Röhre, Funkeninduktor und Leuchtschirm wie bei den ersten Versuchen. Die Anordnung ist erfunden. Der Schatten der Hand erinnert an die Aufnahme vom 22. Dezember 1895.'],
  marconi:['Transmitter and receiver of the first experiments, side by side instead of hundreds of metres apart. Simplified, sizes are estimated.','Sender und Empfänger der ersten Versuche, nebeneinander statt Hunderte Meter entfernt. Vereinfacht, die Maße sind geschätzt.'],
  baird:['The principle of Baird’s transmitter with a disc of thirty holes and the doll he used for tests. How the parts stand is estimated.','Das Prinzip von Bairds Sender mit einer Scheibe mit dreißig Löchern und der Puppe seiner Versuche. Die Anordnung der Teile ist geschätzt.'],
  telescope:['Galileo’s telescope of about 1610, covered with leather, one year or two after this patent application. The stand is made up.','Galileis mit Leder bezogenes Fernrohr von etwa 1610, ein bis zwei Jahre nach diesem Patentantrag. Der Ständer ist erfunden.'],
  microscope:['Robert Hooke’s microscope after the plate in his book of 1665, much later than the first ones. No early one from 1590 is known for certain.','Robert Hookes Mikroskop nach der Tafel in seinem Buch von 1665, viel jünger als die ersten. Ein sicheres Stück von 1590 ist nicht bekannt.'],
  reflector:['Drawn after the telescope Newton gave to the Royal Society in 1671 and a replica of it, about eight times as large. Small parts are estimated.','Nach dem Fernrohr, das Newton 1671 der Royal Society gab, und einem Nachbau davon, etwa achtfach vergrößert. Kleine Teile sind geschätzt.'],
  fakhri:['Reconstruction. Only the lower part of the arc in the rock is preserved. Its radius of 40 metres is measured, the round building with three storeys follows the foundations and reports, its ornaments are made up.','Rekonstruktion. Erhalten ist nur der untere Teil des Bogens im Fels. Sein Radius von 40 Metern ist gemessen, der runde Bau mit drei Stockwerken folgt den Grundmauern und Berichten, sein Schmuck ist erfunden.'],
  abacus:['A Chinese abacus with two beads above the bar and five below, a form that was common for centuries. Sizes are estimated.','Ein chinesischer Abakus mit zwei Kugeln über und fünf unter dem Steg, eine über Jahrhunderte übliche Form. Die Maße sind geschätzt.'],
  pascaline:['A Pascaline for money, about 45 centimetres wide, with six wheels for livres, one for twenty sous and one for twelve deniers. The inside and small parts are simplified.','Eine Pascaline für Geld, etwa 45 Zentimeter breit, mit sechs Rädern für Livres, einem für zwanzig Sous und einem für zwölf Deniers. Das Innere und kleine Teile sind vereinfacht.'],
  difference:['The part of the machine that Joseph Clement put together in 1832, 71 centimetres high. The model really calculates square numbers. Wheels and drive are simplified.','Der Teil der Maschine, den Joseph Clement 1832 zusammensetzte, 71 Zentimeter hoch. Das Modell rechnet die Quadratzahlen wirklich aus. Räder und Antrieb sind vereinfacht.'],
  tabulator:['The tabulator of the census of 1890 with forty counters, card press and sorting box. Proportions are estimated from photographs.','Die Zählmaschine der Volkszählung von 1890 mit vierzig Zählern, Kartenpresse und Sortierkasten. Die Proportionen sind nach Fotografien geschätzt.'],
  z3:['No photograph of the first Z3 survived the bombs. The model follows the descriptions and the rebuilt machine: memory on the left, calculating unit on the right. Fewer relays are drawn, and their flicker is only an example. The lamps show the true figures of the sum.','Kein Foto der ersten Z3 hat die Bomben überstanden. Das Modell folgt den Beschreibungen und dem Nachbau: links der Speicher, rechts das Rechenwerk. Gezeichnet sind weniger Relais, und ihr Flackern ist nur ein Beispiel. Die Lampen zeigen die echten Stellen der Rechnung.'],
  bombe:['A Bombe as built at Letchworth, with 108 drums in three banks. Proportions, colours and speed are estimated.','Eine Bombe, wie sie in Letchworth gebaut wurde, mit 108 Trommeln in drei Blöcken. Proportionen, Farben und Tempo sind geschätzt.'],
  colossus:['Eight racks 2.3 metres high in two rows and the frame for the tape, called the bedstead. The contents of the racks are simplified, the lamps flicker only as an example. The counting is real, on a tape made up for it.','Acht 2,3 Meter hohe Gestelle in zwei Reihen und der Rahmen für den Lochstreifen, das „Bettgestell“. Der Inhalt der Gestelle ist vereinfacht, die Lampen flackern nur als Beispiel. Gezählt wird wirklich, auf einem dafür erfundenen Streifen.'],
  eniac:['Forty units in the shape of a U, as they stood in Philadelphia, without the room. Which unit stands where is simplified. The five adders at the back show true figures of the flight, the other lamps flicker only as an example.','Vierzig Einheiten in U-Form, wie sie in Philadelphia standen, ohne den Raum. Welche Einheit wo steht, ist vereinfacht. Die fünf Rechenwerke hinten zeigen echte Ziffern des Fluges, die anderen Lampen flackern nur als Beispiel.'],
  baby:['Seven racks with the screen in the middle, after photographs and the replica in Manchester. Sizes are estimated. The dots on the screen are the true content of its memory, with a program written for this model after the first one.','Sieben Gestelle mit dem Bildschirm in der Mitte, nach Fotografien und dem Nachbau in Manchester. Die Maße sind geschätzt. Die Punkte auf dem Schirm sind der wirkliche Inhalt des Speichers, mit einem für dieses Modell nach dem ersten geschriebenen Programm.'],
  transistor:['The first transistor, drawn about thirty times as large. The wedge of plastic was 32 millimetres wide. The stand around it is simplified.','Der erste Transistor, etwa dreißigfach vergrößert. Der Keil aus Kunststoff war 32 Millimeter breit. Der Ständer darum ist vereinfacht.'],
  agc:['The display unit with its nineteen keys, 20 centimetres wide, and the computer behind it. The figures shorten the landing of Apollo 11 to half a minute, the values between are made up.','Die Anzeige mit ihren neunzehn Tasten, 20 Zentimeter breit, dahinter der Rechner. Die Ziffern verkürzen die Landung von Apollo 11 auf eine halbe Minute, die Werte dazwischen sind erfunden.'],
  i4004:['An Intel 4004 in its first package of white ceramic, much enlarged. The lid is taken off. The pattern on the chip is only hinted at.','Ein Intel 4004 in seinem ersten Gehäuse aus weißer Keramik, stark vergrößert. Der Deckel ist abgenommen. Das Muster auf dem Chip ist nur angedeutet.'],
  altair:['The Altair 8800 with its switches and 36 lamps. It runs true programs for its processor. Proportions are estimated from photographs.','Der Altair 8800 mit seinen Schaltern und 36 Lampen. Er führt echte Programme für seinen Prozessor aus. Die Proportionen sind nach Fotografien geschätzt.'],
  apple1:['The board of the first Apple, 41 by 24 centimetres, as it was sold. Keyboard, screen, power supply and case were up to the buyer. Small parts are simplified.','Die Platine des ersten Apple, 41 mal 24 Zentimeter, wie sie verkauft wurde. Tastatur, Bildschirm, Netzteil und Gehäuse waren Sache des Käufers. Kleine Teile sind vereinfacht.']
}
/** A model for src/planeStage.js. run(seconds) lets its parts move on, motion is the name of the button for it, look the first view. */
const felt='#24443a'
export const buildInvention=async id=>buildModel(await files[id]())
/** The same for the module of a model that does not stand in this museum. */
export async function buildModel({draw,build,motion,look,finish,use}){
  const k=landKit()
  if(build)return {...build(),felt,look,use,pose(){},state:{}}
  // Everything that moves follows the seconds run.
  // rolls: the parts stay apart in the Apple TV app too.
  k.cycle({state:t=>t,rolls:true})
  // What a use of the model has changed, see use.js
  const state={}
  draw(k,state)
  const {cycle,...model}=k.made(),movers=model.group.children.filter(m=>model.parts[m.userData.part]?.kind==='motion').map(m=>[m,model.parts[m.userData.part]])
  const more=finish?.(model)
  let clock=0
  const pose=seconds=>{for(const [mesh,part] of movers)mesh.matrix.multiplyMatrices(part.base,part.pose(seconds))}
  return {...model,muzzles:[],felt,motion,look,...more,use,pose,state,dispose(){model.dispose();more?.free()},...movers.length?{run(seconds){
    clock+=seconds
    pose(clock)
  }}:{}}
}
