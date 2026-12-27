import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'schleissheim',name:['Schleissheim Palaces','Schlossanlage Schleißheim'],place:['Germany','Deutschland'],spot:[11.56101,48.24884],zero:484,survey:240,reach:200,park:100,
  look:{wall:['#ece3cd',PLASTER],trim:'#f5efdf',eaves:.5,windows:{kind:'round',wide:1.4,high:2.7,every:3.9,story:5.4},parts:[
    [0,30,{name:['New Palace','Neues Schloss'],text:['One wing of the four that were planned, with a state staircase, a great hall and a gallery for the paintings of Max Emanuel.','Einer von vier geplanten Flügeln, mit Prunktreppenhaus, Festsaal und einer Galerie für die Gemälde Max Emanuels.']}],
    [-142,0,{windows:{kind:'rect',wide:1.1,high:1.8,story:4.2},name:['Old Palace','Altes Schloss'],text:['Country seat of the dukes from the early 17th century.','Landsitz der Herzöge vom Anfang des 17. Jahrhunderts.']}],
    [-214,7,{windows:{every:6,kind:'rect'},name:['Gate tower','Torturm'],text:['Tower with a clock over the way into the farmyards.','Uhrturm über der Einfahrt in die Wirtschaftshöfe.']}]
  ]},
  stages:[[2025,['Today','Heute'],['Two palaces face each other across a small garden; to the east begins one of the few French gardens of the time of Louis XIV that kept its plan.','Zwei Schlösser stehen sich an einem kleinen Garten gegenüber, nach Osten beginnt einer der wenigen erhaltenen Barockgärten.']]],
  home:[[40,4,40],70,26,360],
  sights:[[['Garden front','Gartenseite'],[8,10,40],90,9,230],[['Flower beds','Blumenparterre'],[90,0,42],110,38,210],[['Between the palaces','Zwischen den Schlössern'],[-70,4,0],210,28,190],[['From above','Von oben'],[0,0,20],90,60,480]],
  story:[['Duke Wilhelm V, who had given up his throne, withdrew to farms and hermitages here around 1600; his son Maximilian built the Old Palace. Max Emanuel hoped for a crown and ordered a palace fit for that. The shell stood from 1701 to 1704; then he lost the war and lived in France until 1715.','Herzog Wilhelm V. zog sich um 1600 hierher zu Landgütern und Einsiedeleien zurück, sein Sohn Maximilian baute das Alte Schloss. Max Emanuel hoffte auf eine Königskrone und bestellte ein passendes Schloss. Von 1701 bis 1704 entstand der Rohbau, dann verlor er den Krieg und lebte bis 1715 in Frankreich.'],
    ['Joseph Effner finished it from 1719, with frescoes by Cosmas Damian Asam and Jacopo Amigoni and stucco by Johann Baptist Zimmermann. The elector died in 1726, when his palace had just been completed.','Joseph Effner vollendete es ab 1719, mit Fresken von Cosmas Damian Asam und Jacopo Amigoni und Stuck von Johann Baptist Zimmermann. Der Kurfürst starb 1726, als sein Schloss gerade fertig war.']],
  sources:[['Bavarian Palace Administration: New Palace','https://www.schloesser.bayern.de/deutsch/schloss/objekte/schl_ns.htm']]
})
