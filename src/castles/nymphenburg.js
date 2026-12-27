import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'nymphenburg',name:['Nymphenburg Palace','Schloss Nymphenburg'],place:['Germany','Deutschland'],spot:[11.5031,48.1583],zero:517,survey:245,reach:200,park:120,
  look:{wall:['#ece5d2',PLASTER],trim:'#f6f1e4',eaves:.5,windows:{wide:1.3,high:2.2,every:3.7,story:4.6},parts:[
    [14,-3,{name:['Central pavilion','Mittelpavillon'],text:['The villa of 1664, with the Stone Hall two storeys high inside.','Die Villa von 1664, innen mit dem zwei Geschosse hohen Steinernen Saal.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The summer palace of the electors with canals on both sides. The whole front measures 538 metres.','Das Sommerschloss der Kurfürsten mit Kanälen auf beiden Seiten. Die ganze Front misst 538 Meter.']]],
  home:[[10,6,0],110,18,300],
  sights:[[['From the canal','Vom Kanal'],[10,8,0],90,6,180],[['Garden front','Gartenseite'],[10,6,0],290,14,190],[['From above','Von oben'],[10,0,0],180,55,420]],
  story:[['Elector Ferdinand Maria gave the estate to his wife Henriette Adelaide of Savoy after she had borne an heir. In 1664 Agostino Barelli began a square villa like those of her home near Turin.','Kurfürst Ferdinand Maria schenkte das Gut seiner Frau Henriette Adelaide von Savoyen nach der Geburt des Erben. 1664 begann Agostino Barelli eine würfelförmige Villa wie die ihrer Heimat bei Turin.'],
    ['The heir, Max Emanuel, made a palace of it: canals from 1701, galleries and pavilions from 1702, then years of exile. From 1715 Joseph Effner completed the plan. The Stone Hall got its present ceiling between 1755 and 1758.','Dieser Erbe, Max Emanuel, machte ein Schloss daraus: ab 1701 Kanäle, ab 1702 Galerien und Pavillons, dann Jahre des Exils. Ab 1715 vollendete Joseph Effner den Plan. Der Steinerne Saal erhielt zwischen 1755 und 1758 seine heutige Decke.']],
  sources:[['South German Baroque: Nymphenburg','https://www.sueddeutscher-barock.ch/In-Werke/h-r/Nymphenburg_Schloss.html']]
})
