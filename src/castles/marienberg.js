import {surveyed} from './survey.js'
import {ASHLAR,PLASTER,TILES} from './kit.js'

export const castle=surveyed({
  id:'marienberg',name:['Marienberg Fortress','Festung Marienberg'],place:['Germany','Deutschland'],spot:[9.9215,49.7898],zero:266,survey:200,reach:170,
  look:{wall:['#d8c9a8',PLASTER],trim:'#c0a884',windows:{wide:1.05,high:1.7,every:3.6,story:3.9},dormers:{every:7},parts:[
    [-51,4,{windows:{every:9,story:8},name:['Keep','Bergfried'],text:['Round tower of the 13th century in the middle of the court, with a dungeon below.','Runder Turm des 13. Jahrhunderts mitten im Hof, unten mit einem Verlies.']}],
    [-16,-5,{windows:{kind:'round',story:9,every:4,high:3},name:['Church of Saint Mary','Marienkirche'],text:['A round church on foundations of around 1000. A first church stood here in 706.','Eine Rundkirche auf Mauern der Zeit um 1000. Eine erste Kirche stand hier schon 706.']}],
    [-11,9,{wall:['#c7ab86',ASHLAR],windows:null,name:['Well house','Brunnentempel'],text:['The well below is 102 metres deep.','Der Brunnen darunter ist 102 Meter tief.']}],
    [20,26,{windows:{every:8,story:6},name:['Randersacker Tower','Randersackerer Turm'],text:['Round tower at the corner towards the river.','Runder Eckturm zum Fluss hin.']}],
    [29,-39,{windows:{every:8,story:6},name:['Saint Mary’s Tower','Marienturm'],text:['Corner tower with a cap of the time of Bishop Echter.','Eckturm mit einer Haube aus der Zeit des Bischofs Echter.']}],
    [-113,-26,{windows:{every:8,story:6},name:['Saint Kilian’s Tower','Kiliansturm'],text:['Finished in 1607.','1607 vollendet.']}],
    [-60,-20,{roof:['#7a4c3c',TILES],name:['Residence of the bishops','Residenz der Bischöfe'],text:['Four wings around the court. They burned out in 1945.','Vier Flügel um den Hof. 1945 brannten sie aus.']}],
    [-60,38,{roof:['#7a4c3c',TILES]}]
  ]},
  stages:[[2025,['Today','Heute'],['The fortress above the Main, with vineyards up to its bastions.','Die Festung über dem Main, mit Weinbergen bis an die Bastionen.']]],
  home:[[-30,2,6],135,19,330],
  sights:[[['From the old bridge','Von der alten Mainbrücke'],[-20,6,10],72,8,300],[['Inner court','Innerer Hof'],[-45,6,2],110,50,130],[['Bastions','Bastionen'],[60,-14,60],150,20,220],[['Outer ward','Vorburg'],[-140,2,5],290,28,190],[['From above','Von oben'],[-40,0,10],180,60,400]],
  story:[['The hill was a refuge long before the castle: a church was consecrated here in 706. Bishop Konrad of Querfurt fortified it in 1201, and from 1253 the bishops of Würzburg lived up here, safe from their own citizens. In 1525 some 15,000 peasants besieged about 400 defenders for weeks and could not take it.','Der Berg war Zuflucht lange vor der Burg: 706 wurde hier eine Kirche geweiht. Bischof Konrad von Querfurt befestigte ihn 1201, und ab 1253 wohnten die Würzburger Bischöfe hier oben, sicher vor den eigenen Bürgern. 1525 belagerten rund 15.000 Bauern wochenlang etwa 400 Verteidiger und kamen nicht hinein.'],
    ['The Swedes of Gustavus Adolphus did: they stormed the castle on 18 October 1631. Afterwards the bishops had the ring of bastions built. When they moved to the new Residence in the town in 1719, only the garrison stayed.','Den Schweden Gustav Adolfs gelang es: Sie stürmten die Burg am 18. Oktober 1631. Danach ließen die Bischöfe den Kranz der Bastionen bauen. Als sie 1719 in die Stadt zogen, blieb nur die Garnison.']],
  sources:[['Historical Lexicon of Bavaria','https://www.historisches-lexikon-bayerns.de/Lexikon/W%C3%BCrzburg,_Festung_Marienberg']]
})
