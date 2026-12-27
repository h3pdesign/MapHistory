import {strokeOf} from '../fourStroke.js'
import {animate,colours,engineDrawing} from './drawing.js'
import {createEngine,sparking} from './motion.js'
import {parts,tour} from './texts.js'

const strokes=[['1 · Intake: the piston draws in the mixture','1 · Ansaugen: Der Kolben saugt das Gemisch ein'],['2 · Compression: the piston presses the mixture together','2 · Verdichten: Der Kolben presst das Gemisch zusammen'],['3 · Power: the hot gas pushes the piston','3 · Arbeiten: Das heiße Gas treibt den Kolben'],['4 · Exhaust: the piston pushes the burnt gas out','4 · Ausstoßen: Der Kolben schiebt das verbrannte Gas hinaus']]
/** The engine of Benz's car of 1886, for page.js. */
export const machine={
  drawing:engineDrawing,animate,create:createEngine,parts,tour,cut:'-450 -138 1000 625',cycle:4*Math.PI,speed:1/8,slowest:1/64,pulse:speed=>Math.max(.15,speed),
  load:{key:'gas',max:100,unit:' %',label:['Gas slide open','Gasschieber offen']},
  key:[[colours.air,'Air','Luft'],[colours.fuel,'Ligroin','Ligroin'],[colours.mixture,'Mixture','Gemisch'],[colours.press,'Mixture under pressure','Verdichtetes Gemisch'],[colours.fire,'Fire','Feuer'],[colours.spent,'Burnt gas','Verbranntes Gas'],[colours.cold,'Cooling water','Kühlwasser']],
  phrase:s=>sparking(s.turn)?['The spark jumps and lights the mixture','Der Funke springt über und zündet das Gemisch']:strokes[strokeOf(s.turn)],
  gauges:[
    [['Speed','Drehzahl'],['turns per minute','Umdrehungen pro Minute'],s=>s.speed*30/Math.PI,0],
    [['Pressure','Druck'],'bar',s=>s.pressure,1],
    [['Heat of the gas','Temperatur des Gases'],'°C',s=>s.heat-273,0],
    [['Power strokes','Arbeitstakte'],['per second','pro Sekunde'],s=>s.speed/(4*Math.PI),1],
    [['Power of the gas','Leistung des Gases'],'kW',s=>s.power,2]
  ],
  chart:{highest:10,marks:[[0,'0'],[5,'5'],[10,'10'],[1,'',['pressure of the air','Luftdruck']]],words:[['piston at the head','Kolben am Kopf'],['at the crank','an der Kurbel']],
    about:['Pressure in the cylinder over two turns. After the spark the line shoots up, then the gas pushes the piston and the pressure falls. The area between the lines is the work gained.','Druck im Zylinder während zweier Umdrehungen. Nach dem Funken schießt die Linie hoch, dann schiebt das Gas den Kolben, und der Druck sinkt. Die Fläche zwischen den Linien ist die gewonnene Arbeit.']},
  intro:['Carl Benz, Mannheim, 1886. The engine of the first car worked in four strokes, with petrol vapour and an electric spark. It gave three quarters of a horsepower at 400 turns a minute.','Carl Benz, Mannheim, 1886. Der Motor des ersten Autos arbeitete in vier Takten, mit Benzindampf und elektrischem Funken. Er leistete eine Dreiviertel-Pferdestärke bei 400 Umdrehungen pro Minute.'],
  note:['Drawn for MapHistory. Bore, stroke, compression, speed and power are those given by Mercedes-Benz, the arrangement follows Benz’s patents and descriptions of the car. Other sizes are estimated, and some parts are moved side by side to be seen, among them carburettor, ignition and tank. Pressures, heat and power are calculated with a simple model, not measured.','Gezeichnet für MapHistory. Bohrung, Hub, Verdichtung, Drehzahl und Leistung sind die Angaben von Mercedes-Benz, die Anordnung folgt den Patenten von Benz und Beschreibungen des Wagens. Andere Maße sind geschätzt, und einige Teile sind zur besseren Sicht nebeneinander gerückt, darunter Vergaser, Zündung und Verdampfungsgefäß. Drücke, Temperaturen und Leistung sind mit einem einfachen Modell berechnet, nicht gemessen.'],
  links:[['Patent DE 37435','https://patents.google.com/patent/DE37435C/de'],['Mercedes-Benz','https://mercedes-benz-publicarchive.com/']],
  more:['The car and its story','Der Wagen und seine Geschichte']
}
