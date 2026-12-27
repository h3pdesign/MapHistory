import {surveyed} from './survey.js'
import {ASHLAR} from './kit.js'

export const castle=surveyed({
  id:'plassenburg',name:['Plassenburg','Plassenburg'],place:['Germany','Deutschland'],spot:[11.4647,50.1082],zero:411,survey:190,reach:170,
  look:{wall:['#bcab90',ASHLAR],trim:'#a5957a',windows:{wide:1.05,high:1.7,every:3.7,story:4.2},dormers:{every:8},parts:[
    [-60,20,{name:['Upper castle','Hochburg'],text:['Four wings around the Beautiful Court, whose arcades are covered with carved portraits and leaves.','Vier Flügel um den Schönen Hof, dessen Arkaden mit gemeißelten Bildnissen und Ranken bedeckt sind.']}],
    [-19,68,{name:['Armoury','Arsenalbau'],text:['Built in the lower ward for the weapons of the margraves.','Im unteren Hof für die Waffen der Markgrafen gebaut.']}],
    [9,-40,{name:['Barracks','Kaserne'],text:['Buildings around the lower court, used as barracks in the 18th century.','Bauten um den unteren Hof, im 18. Jahrhundert Kaserne.']}],
    [23,9,{windows:null,name:['Christian’s Tower','Christiansturm'],text:['The gate tower with the portal of 1607.','Der Torturm mit dem Portal von 1607.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The castle of the margraves above Kulmbach, without the outer works that were blown up in 1806.','Die Burg der Markgrafen über Kulmbach, ohne die Außenwerke, die ab 1806 gesprengt wurden.']]],
  home:[[-25,6,5],200,22,270],
  sights:[[['Beautiful Court','Schöner Hof'],[-62,10,30],130,50,100],[['From the town','Von der Stadt'],[-60,8,20],245,8,230],[['Lower court','Unterer Hof'],[5,4,0],110,42,130],[['From above','Von oben'],[-20,0,10],180,60,330]],
  story:[['The castle is first named in 1135. The counts of Andechs built it at this place around 1240, and in 1340 it came to the Zollerns, who ruled Franconia from here. In 1430 it withstood the Hussites.','Die Burg wird 1135 zuerst genannt. Die Grafen von Andechs bauten sie um 1240 an diese Stelle, 1340 kam sie an die Zollern, die von hier ihr fränkisches Land regierten. 1430 hielt sie den Hussiten stand.'],
    ['The wild margrave Albrecht Alcibiades made war on half the Empire; his enemies burned the castle in 1554. Georg Friedrich had it rebuilt until 1569 by Caspar Vischer as one of the finest courts of the Renaissance in Germany. In 1806 it surrendered to Bavarians and French, and its works were blown up.','Der wilde Markgraf Albrecht Alcibiades führte Krieg gegen das halbe Reich, 1554 brannten seine Gegner die Burg nieder. Georg Friedrich ließ sie bis 1569 von Caspar Vischer neu bauen, mit einem der schönsten Renaissancehöfe Deutschlands. 1806 ergab sie sich Bayern und Franzosen, und die Festungswerke wurden gesprengt.']],
  sources:[['Castles in Bavaria: Plassenburg','https://hdbg.eu/burgen/detail/burgschloss-plassenburg/90']]
})
