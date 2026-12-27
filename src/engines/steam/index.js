import {animate,colours,engineDrawing} from './drawing.js'
import {atmosphere,boiler,createEngine,topTurn,valves} from './motion.js'
import {parts,tour} from './texts.js'
import {TAU} from '../kit.js'

/** Watt's engine of 1788, for page.js. */
export const machine={
  drawing:engineDrawing,animate,create:createEngine,parts,tour,cut:'-385 -108 960 640',start:topTurn,speed:.5,slowest:1/16,pulse:speed=>Math.max(.35,speed),
  load:{key:'machines',max:43,label:['Polishing machines driven','Angetriebene Poliermaschinen']},
  key:[[colours.steam,'Fresh steam','Frischer Dampf'],[colours.spent,'Spent steam','Verbrauchter Dampf'],[colours.cold,'Cold water','Kaltes Wasser'],[colours.warm,'Warm water','Warmes Wasser']],
  phrase(s){
    const {down,up}=valves(s.turn)
    return down?['Steam above, vacuum below: the piston goes down','Dampf oben, Vakuum unten: Der Kolben sinkt']:up?['Steam below, vacuum above: the piston rises','Dampf unten, Vakuum oben: Der Kolben steigt']:['The valves change over, the flywheel carries on','Die Ventile wechseln, das Schwungrad läuft weiter']
  },
  gauges:[
    [['Double strokes','Doppelhübe'],['per minute','pro Minute'],s=>s.speed*60/TAU,0],
    [['Flywheel','Schwungrad'],['turns per minute','Umdrehungen pro Minute'],s=>s.speed*120/TAU,0],
    [['Pressure above','Druck oben'],'bar',s=>s.above/100,2],[['Pressure below','Druck unten'],'bar',s=>s.below/100,2],
    [['Power of the steam','Leistung des Dampfs'],'kW',s=>s.power,1]
  ],
  chart:{highest:boiler,marks:[[0,'0'],[100,'1'],[atmosphere,'',['pressure of the air','Luftdruck']]],words:[['piston at the top','Kolben oben'],['at the bottom','unten']],
    about:['Pressure above the piston. The larger the area inside the loop, the more work one stroke does. Watt’s workshop drew such diagrams with an instrument, the indicator, and kept it secret for years.','Druck über dem Kolben. Je größer die Fläche in der Schleife, desto mehr Arbeit leistet ein Hub. Watts Werkstatt zeichnete solche Diagramme mit einem Gerät, dem Indikator, und hielt es jahrelang geheim.']},
  intro:['Boulton & Watt, 1788. The first engine with a centrifugal governor drove 43 polishing machines in the Soho Manufactory near Birmingham.','Boulton & Watt, 1788. Die erste Maschine mit Fliehkraftregler trieb 43 Poliermaschinen in der Manufaktur Soho bei Birmingham an.'],
  note:['Drawn for MapHistory. The arrangement follows an engraving in R. H. Thurston, A History of the Growth of the Steam-Engine, with the sun and planet wheels and the governor of the engine of 1788, which stands in the Science Museum in London. Cylinder and stroke have its size. Other sizes are estimated and some parts are moved side by side to be seen. Motion, pressures and power are calculated, not measured.','Gezeichnet für MapHistory. Die Anordnung folgt einem Stich in R. H. Thurston, A History of the Growth of the Steam-Engine, mit den Sonnen- und Planetenrädern und dem Regler der Maschine von 1788, die im Science Museum in London steht. Zylinder und Hub haben deren Größe. Andere Maße sind geschätzt, und einige Teile sind zur besseren Sicht nebeneinander gerückt. Bewegung, Drücke und Leistung sind berechnet, nicht gemessen.'],
  links:[['Science Museum','https://collection.sciencemuseumgroup.org.uk/objects/co50948/rotative-steam-engine-by-boulton-and-watt-1788']],
  more:['Engraving of such an engine','Stich einer solchen Maschine']
}
