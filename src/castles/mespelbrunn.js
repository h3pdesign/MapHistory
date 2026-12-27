import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'mespelbrunn',name:['Mespelbrunn Castle','Schloss Mespelbrunn'],place:['Germany','Deutschland'],spot:[9.307,49.9054],zero:273,survey:75,park:35,mini:{view:[[26,5,0],285,24,100],foot:-2},
  look:{wall:['#d8ccb4',PLASTER],trim:'#a5745f',windows:{wide:1,high:1.5,every:3.3,story:3.6,frame:'#a5745f'},parts:[
    [12,-1,{windows:{every:6,story:7},name:['Round tower','Rundturm'],text:['The only part left from the fortified house of 1427.','Der einzige Rest des befestigten Hauses von 1427.']}],
    [20,10,{name:['Castle','Schloss'],text:['Three wings around a tiny court that opens to the water. The family of the counts of Ingelheim, heirs of the Echters, still lives in the south wing.','Drei Flügel um einen winzigen Hof, der sich zum Wasser öffnet. Im Südflügel wohnen bis heute die Grafen von Ingelheim, die Erben der Echter.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The castle in its pond in a side valley of the Spessart.','Das Schloss in seinem Weiher in einem Seitental des Spessarts.']]],
  home:[[22,5,2],285,16,85],
  sights:[],
  story:[['On 1 May 1412 the archbishop of Mainz gave his forester Hamann Echter a site by a pond. The son of Hamann, of the same name, fortified the house from 1427 with walls, towers and a moat.','Am 1. Mai 1412 schenkte der Mainzer Erzbischof seinem Forstmeister Hamann Echter einen Platz an einem Weiher. Dessen gleichnamiger Sohn befestigte das Haus ab 1427 mit Mauern, Türmen und Wassergraben.'],
    ['Peter Echter and Gertraud of Adelsheim turned it into the Renaissance house of today, which was ready in 1569. Their son Julius became prince-bishop of Würzburg and founded its university. Hidden in the forest, the castle came through the Thirty Years’ War unharmed.','Peter Echter und Gertraud von Adelsheim machten daraus das Renaissanceschloss von heute, fertig 1569. Ihr Sohn Julius wurde Fürstbischof von Würzburg und gründete dort die Universität. Im Wald verborgen überstand das Schloss den Dreißigjährigen Krieg unbeschadet.']],
  sources:[['Castle Landscape: Mespelbrunn','https://burglandschaft.de/burg-land-schaft/wasserschloss-mespelbrunn/historisches/']]
})
