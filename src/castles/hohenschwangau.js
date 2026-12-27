import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'hohenschwangau',name:['Hohenschwangau Castle','Schloss Hohenschwangau'],place:['Germany','Deutschland'],spot:[10.73606,47.55557],zero:859,survey:110,
  look:{wall:['#d2b678',PLASTER],trim:'#e2d2a6',windows:{kind:'pointed',wide:1.3,high:2.2,every:3.8,story:4.4},battle:true,parts:[
    [0,3,{name:['Main building','Hauptbau'],text:['The old keep of the knights of Schwangau, rebuilt with four towers. The rooms of the royal family have more than 90 wall paintings of German legends.','Der alte Wohnturm der Ritter von Schwangau, mit vier Türmen neu gebaut. In den Räumen der Königsfamilie erzählen über 90 Wandbilder deutsche Sagen.']}],
    [60,-8,{name:['Lower building','Niederer Bau'],text:['Wing beside the main building, with battlements like it.','Flügel neben dem Hauptbau, mit Zinnen wie dieser.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The yellow castle of 1837 above the Alpsee, still owned by the house of Wittelsbach through a foundation.','Das gelbe Schloss von 1837 über dem Alpsee, über eine Stiftung bis heute im Besitz des Hauses Wittelsbach.']]],
  home:[[24,6,-2],150,20,150],
  sights:[[['From the village','Vom Dorf'],[20,4,0],125,10,190],[['Towers','Türme'],[2,14,-3],215,14,85],[['Lower building','Niederer Bau'],[56,4,-7],20,24,80],[['From above','Von oben'],[22,0,-4],180,58,150]],
  story:[['The castle of Schwanstein is recorded from the 12th century. The knights of Schwangau held it until the 16th century; the Napoleonic wars left a ruin. In 1832 Crown Prince Maximilian bought it on a walk through the mountains.','Die Burg Schwanstein ist seit dem 12. Jahrhundert bezeugt. Bis ins 16. Jahrhundert gehörte sie den Rittern von Schwangau, die napoleonischen Kriege ließen eine Ruine zurück. 1832 erwarb sie Kronprinz Maximilian.'],
    ['He had it rebuilt from 1833 to 1837, and gave the work not to an architect but to Domenico Quaglio, a painter of buildings and stage sets. Maximilian’s son Ludwig II spent his summers here among the pictures of the swan knight, and later watched Neuschwanstein rise from here.','Er ließ sie von 1833 bis 1837 neu aufbauen und betraute damit keinen Baumeister, sondern Domenico Quaglio, einen Maler von Architektur und Bühnenbildern. Maximilians Sohn Ludwig II. verbrachte hier seine Sommer unter Bildern des Schwanenritters und sah später von hier aus Neuschwanstein wachsen.']],
  sources:[['Hohenschwangau Castle','https://www.hohenschwangau.de/schloss-hohenschwangau']]
})
