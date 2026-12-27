import {surveyed} from './survey.js'
import {ASHLAR,PLAIN,PLASTER} from './kit.js'

export const castle=surveyed({
  id:'eremitagebayreuth',name:['Hermitage, Bayreuth','Eremitage, Bayreuth'],place:['Germany','Deutschland'],spot:[11.62485,49.94897],zero:383,survey:170,reach:170,
  look:{wall:['#c6b596',ASHLAR],trim:'#dccaa4',windows:{kind:'round',wide:1.2,high:2.2,every:3.6,story:4.8},parts:[
    [0,-15,{name:['Old Palace','Altes Schloss'],text:['Built in 1715 for a court that played at being hermits. Wilhelmine added a music room, a Japanese room and a mirror room.','1715 für einen Hof gebaut, der Einsiedler spielte. Wilhelmine fügte Musikzimmer, Japanisches Kabinett und Spiegelkabinett hinzu.']}],
    [-97,88,{wall:['#7d8f9a',PLASTER],windows:{story:9,high:3.4},name:['Temple of the Sun','Sonnentempel'],text:['Middle of the New Palace, covered with glass and coloured stones; on top Apollo drives the horses of the sun.','Mitte des Neuen Schlosses, mit Glas und bunten Steinen besetzt, oben lenkt Apoll die Sonnenpferde.']}],
    [-75,75,{wall:['#7d8f9a',PLASTER],windows:{story:8,high:3.2},name:['New Palace','Neues Schloss'],text:['Curved wings of 1749 to 1753 around a basin with fountains.','Geschwungene Flügel von 1749 bis 1753 um ein Becken mit Wasserspielen.']}],
    [-120,75,{wall:['#7d8f9a',PLASTER],windows:{story:8,high:3.2}}],
    [88,-14,{name:['Water tower','Wasserturm'],text:['It gave the fountains their pressure.','Er gab den Fontänen ihren Druck.']}]
  ]},
  more(k,ground,p){const x=-97,z=62,y=ground(x,z);k.using({ink:'#e8eef0',kind:PLAIN,loose:true},()=>{for(let i=0;i<9;i++)k.cone(x-12+i*3,z-14+Math.abs(i-4)*1.5,.12,.04,y,y+3.6,6)});k.using({ink:'#c9a24a',kind:PLAIN,loose:true},()=>k.cone(-97.5,88,.9,.2,ground(-97,88)+14,ground(-97,88)+16.4,8))},
  stages:[[2025,['Today','Heute'],['A park of the margraves outside Bayreuth with two palaces, grottoes and an artificial ruin.','Ein Park der Markgrafen vor Bayreuth mit zwei Schlössern, Grotten und einer künstlichen Ruine.']]],
  home:[[-40,2,40],200,26,260],
  sights:[[['Temple of the Sun','Sonnentempel'],[-97,4,75],0,20,95],[['Old Palace','Altes Schloss'],[0,6,4],160,28,105],[['Theatre in ruins','Ruinentheater'],[60,0,-55],200,30,80],[['From above','Von oben'],[-20,0,30],180,58,380]],
  story:[['Margrave Georg Wilhelm built the Old Palace in 1715. His courtiers slept in cells and ate plain soup, as a game for summer days. In 1735 Margrave Friedrich gave it to his wife Wilhelmine, the favourite sister of Frederick the Great.','Markgraf Georg Wilhelm baute das Alte Schloss 1715. Seine Hofleute schliefen in Zellen und aßen einfache Suppen, ein Spiel für Sommertage. 1735 schenkte es Markgraf Friedrich seiner Frau Wilhelmine, der Lieblingsschwester Friedrichs des Großen.'],
    ['She wrote, painted and composed, and made the park a stage: Joseph Saint-Pierre built her a theatre in the shape of a Roman ruin in 1743 and the New Palace from 1749. It was burned in 1945 and rebuilt outside.','Sie schrieb, malte und komponierte und machte den Park zur Bühne: Joseph Saint-Pierre baute ihr ab 1743 ein Theater in Gestalt einer römischen Ruine und ab 1749 das Neue Schloss. Es brannte 1945 und wurde außen wieder aufgebaut.']],
  sources:[['Bavarian Palace Administration: Old Palace','https://www.schloesser.bayern.de/deutsch/schloss/objekte/bay_as.htm']]
})
