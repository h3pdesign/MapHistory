import {strokeOf} from '../fourStroke.js'
import {animate,colours,engineDrawing} from './drawing.js'
import {createEngine} from './motion.js'
import {parts,tour} from './texts.js'

const strokes=[['1 · Intake: the piston draws in air','1 · Ansaugen: Der Kolben saugt Luft ein'],['2 · Compression: the piston presses the air together','2 · Verdichten: Der Kolben presst die Luft zusammen'],['3 · Power: the hot gas pushes the piston','3 · Arbeiten: Das heiße Gas treibt den Kolben'],['4 · Exhaust: the piston pushes the burnt gas out','4 · Ausstoßen: Der Kolben schiebt das verbrannte Gas hinaus']]
/** Diesel's engine of 1897, for page.js. */
export const machine={
  drawing:engineDrawing,animate,create:createEngine,parts,tour,cut:'-520 -178 1104 690',cycle:4*Math.PI,speed:1/4,slowest:1/64,pulse:speed=>Math.max(.2,speed),
  load:{key:'load',max:100,unit:' %',label:['Load','Last']},
  key:[[colours.air,'Air','Luft'],[colours.press,'Hot compressed air','Heiße Druckluft im Zylinder'],[colours.fire,'Fire','Feuer'],[colours.spent,'Burnt gas','Verbranntes Gas'],[colours.fuel,'Fuel','Kraftstoff'],[colours.blast,'Air for the nozzle','Luft für die Düse'],[colours.cold,'Cooling water','Kühlwasser']],
  phrase:s=>s.burning?['3 · Power: the oil burns in the hot air','3 · Arbeiten: Das Öl verbrennt in der heißen Luft']:strokes[strokeOf(s.turn)],
  gauges:[
    [['Speed','Drehzahl'],['turns per minute','Umdrehungen pro Minute'],s=>s.speed*30/Math.PI,0],
    [['Pressure','Druck'],'bar',s=>s.pressure,1],
    [['Heat of the gas','Temperatur des Gases'],'°C',s=>s.heat-273,0],
    [['Fuel per stroke','Kraftstoff je Takt'],'%',s=>s.share*100/.59,0],
    [['Power of the gas','Leistung des Gases'],'kW',s=>s.power,1]
  ],
  chart:{highest:46,marks:[[0,'0'],[10,'10'],[20,'20'],[30,'30'],[40,'40'],[1,'',['pressure of the air','Luftdruck']]],words:[['piston at the top','Kolben oben'],['at the bottom','unten']],
    about:['Pressure in the cylinder over two turns. The lower line is the compression, the upper one the power stroke. The area between them is the work gained.','Druck im Zylinder während zweier Umdrehungen. Die untere Linie ist das Verdichten, die obere der Arbeitstakt. Die Fläche dazwischen ist die gewonnene Arbeit.']},
  intro:['Maschinenfabrik Augsburg, 1897. The first reliable diesel engine gave 20 horsepower at 172 turns a minute. It stands today in the Deutsches Museum in Munich.','Maschinenfabrik Augsburg, 1897. Der erste zuverlässige Dieselmotor leistete 20 PS bei 172 Umdrehungen pro Minute. Er steht heute im Deutschen Museum in München.'],
  note:['Drawn for MapHistory. Bore, stroke, flywheel, speed and power are those given by the Deutsches Museum. Other sizes are estimated, and some parts are moved side by side to be seen, among them bottle, tank and governor. Pressures, heat and power are calculated with a simple model, not measured.','Gezeichnet für MapHistory. Bohrung, Hub, Schwungrad, Drehzahl und Leistung sind die Angaben des Deutschen Museums. Andere Maße sind geschätzt, und einige Teile sind zur besseren Sicht nebeneinander gerückt, darunter Flasche, Tank und Regler. Drücke, Temperaturen und Leistung sind mit einem einfachen Modell berechnet, nicht gemessen.'],
  links:[['Deutsches Museum','https://digital.deutsches-museum.de/en/digital-catalogue/collection-object/3096/']],
  more:['Engraving of this engine','Stich dieses Motors']
}
