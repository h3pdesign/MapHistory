import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'trausnitz',name:['Trausnitz Castle','Burg Trausnitz'],place:['Germany','Deutschland'],spot:[12.1524,48.5316],zero:466,survey:135,mini:{view:[[0,4,0],195,28,190],foot:7},
  look:{wall:['#ddd0b6',PLASTER],trim:'#c9b795',windows:{wide:1.05,high:1.6,every:3.5,story:3.7},parts:[
    [-43,-2,{windows:{pair:true},name:['Prince’s Building','Fürstenbau'],text:['Rooms of the dukes, with the Fools’ Stairs: life-size figures of the Italian comedy painted on the walls. A fire in 1961 destroyed most of the other paintings.','Räume der Herzöge, mit der Narrentreppe: lebensgroße Figuren der italienischen Komödie auf den Wänden. Ein Brand zerstörte 1961 die meisten anderen Malereien.']}],
    [-39,39,{windows:{every:7,story:5.5},name:['Wittelsbach Tower','Wittelsbacher Turm'],text:['The keep above the gate.','Der Bergfried über dem Tor.']}],
    [-24,-30,{name:['Hall building','Dürnitztrakt'],text:['The vaulted hall in which the household ate, from the 13th century.','Die gewölbte Halle, in der das Gefolge aß, aus dem 13. Jahrhundert.']}],
    [11,-30,{name:['Ladies’ Building','Damenstock'],text:['Today the ducal chamber of art and wonders.','Heute herzogliche Kunst- und Wunderkammer.']}],
    [47,-9,{name:['Court stables','Hofstall'],text:['Stables in the outer ward.','Stall in der Vorburg.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The castle above Landshut, a residence of the dukes of Lower Bavaria for almost 300 years.','Die Burg über Landshut, fast 300 Jahre lang Residenz der niederbayerischen Herzöge.']]],
  home:[[-8,4,6],195,24,220],
  sights:[[['Inner court','Innerer Hof'],[-18,6,2],80,52,85],[['Above the town','Über der Stadt'],[-30,8,-5],310,8,170],[['Outer walls','Äußere Mauern'],[60,-4,60],140,22,200],[['From above','Von oben'],[0,0,10],180,60,300]],
  story:[['Duke Ludwig of Kelheim founded castle and town of Landshut in 1204. In 1235 Emperor Frederick II was a guest here. From 1255 to 1503 the dukes of Lower Bavaria ruled from this hill, the last three so wealthy that they are called the Rich.','Herzog Ludwig der Kelheimer gründete Burg und Stadt Landshut 1204. 1235 war Kaiser Friedrich II. hier zu Gast. Von 1255 bis 1503 regierten die Herzöge von Niederbayern von diesem Berg aus, die letzten drei so vermögend, dass sie die Reichen heißen.'],
    ['The wedding of Georg the Rich with Hedwig of Poland in 1475 is still played by the town every four years. Crown Prince Wilhelm lived here from 1568 to 1579 with musicians and actors and had the rooms painted in the Italian manner.','Die Hochzeit Georgs des Reichen mit Hedwig von Polen 1475 spielt die Stadt bis heute alle vier Jahre nach. Erbprinz Wilhelm lebte hier von 1568 bis 1579 mit Musikern und Schauspielern und ließ die Räume nach italienischer Art ausmalen.']],
  sources:[['Bavarian Palace Administration: Trausnitz','https://www.burg-trausnitz.de/deutsch/burg/']]
})
