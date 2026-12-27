import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'weissenstein',name:['Weissenstein Palace, Pommersfelden','Schloss Weißenstein, Pommersfelden'],place:['Germany','Deutschland'],spot:[10.82087,49.76309],zero:284,survey:150,
  look:{wall:['#d6c4a2',PLASTER],trim:'#c4b08e',eaves:.6,windows:{wide:1.3,high:2.3,every:3.9,story:4.8},dormers:{every:7},parts:[
    [0,0,{name:['Palace','Schloss'],text:['The projecting middle holds a staircase as large as a church, behind it the grotto and above that the Marble Hall.','Der vorspringende Mittelbau birgt ein Treppenhaus, groß wie eine Kirche, dahinter die Grotte und darüber den Marmorsaal.']}],
    [0,75,{windows:{story:7,kind:'round',high:2.6},name:['Stables','Marstall'],text:['A curved front by Maximilian von Welsch facing the palace, with an oval hall for the horses to be shown in.','Eine geschwungene Front von Maximilian von Welsch gegenüber dem Schloss, mit ovalem Saal zum Vorführen der Pferde.']}]
  ]},
  stages:[[2025,['Today','Heute'],['Palace, court and stables of the counts of Schönborn, never damaged in a war.','Schloss, Hof und Marstall der Grafen von Schönborn, in keinem Krieg beschädigt.']]],
  home:[[0,8,20],195,20,230],
  sights:[[['Court of honour','Ehrenhof'],[0,8,20],180,10,130],[['Garden front','Gartenseite'],[0,8,-20],20,14,140],[['Stables','Marstall'],[5,4,80],10,24,130],[['From above','Von oben'],[0,0,35],180,58,300]],
  story:[['Lothar Franz of Schönborn, elector of Mainz and bishop of Bamberg, called himself bitten by the building worm. He had this palace put up from 1711 to 1718 for himself, not for his office.','Lothar Franz von Schönborn, Kurfürst von Mainz und Bischof von Bamberg, nannte sich selbst vom Bauwurm gebissen. Dieses Schloss ließ er von 1711 bis 1718 für sich bauen, nicht für sein Amt.'],
    ['Johann Dientzenhofer drew the plan, Johann Lukas von Hildebrandt sent ideas from Vienna, and the owner himself designed the staircase. Fitting out the rooms took another ten years.','Johann Dientzenhofer zeichnete den Plan, Johann Lukas von Hildebrandt schickte Ideen aus Wien, und der Bauherr selbst mischte beim Treppenhaus mit. Der Ausbau der Räume dauerte noch einmal zehn Jahre.']],
  sources:[['Counts of Schönborn: history of the palace','https://www.schoenborn.de/schloss-weissenstein/geschichte/']]
})
