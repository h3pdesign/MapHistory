import {surveyed} from './survey.js'
import {PLASTER,RUBBLE} from './kit.js'

export const castle=surveyed({
  id:'harburg',name:['Harburg Castle','Burg Harburg'],place:['Germany','Deutschland'],spot:[10.687,48.7849],zero:484,survey:140,
  look:{wall:['#d9cbae',PLASTER],trim:'#c2ad88',windows:{wide:.95,high:1.5,every:3.6,story:3.7},parts:[
    [35,10,{name:['Prince’s Building','Fürstenbau'],text:['The old Palas, enlarged for the counts in the 16th century.','Der alte Palas, im 16. Jahrhundert für die Grafen erweitert.']}],
    [6,36,{name:['Hall building','Saalbau'],text:['Finished in 1496, with a festival hall on top.','1496 vollendet, oben mit einem Festsaal.']}],
    [27,-20,{windows:{kind:'pointed',story:8,high:3},name:['Church of Saint Michael','Schlosskirche St. Michael'],text:['Romanesque at its core, burial place of the counts of Oettingen.','Im Kern romanisch, Grablege der Grafen von Oettingen.']}],
    [-28,30,{wall:['#a89a80',RUBBLE],windows:{every:9,story:7},name:['Western keep','Westlicher Bergfried'],text:['One of two keeps from before 1200, also called Thieves’ Tower.','Einer von zwei Bergfrieden aus der Zeit vor 1200, auch Diebsturm genannt.']}],
    [17,36,{wall:['#a89a80',RUBBLE],windows:{every:9,story:7},name:['Eastern keep','Östlicher Bergfried'],text:['The second keep, beside the hall.','Der zweite Bergfried, neben dem Saalbau.']}],
    [-40,16,{name:['Granary and stables','Kastenbau und Marstall'],text:['Corn above, horses below.','Oben Korn, unten Pferde.']}],
    [-44,-7,{name:['Bailiff’s house','Burgvogtei'],text:['House of the officer who ran the castle.','Haus des Vogts, der die Burg verwaltete.']}]
  ]},
  stages:[[2025,['Today','Heute'],['One of the best preserved castles of the Hohenstaufen time in southern Germany.','Eine der am besten erhaltenen Burgen der Stauferzeit in Süddeutschland.']]],
  home:[[0,6,2],145,24,190],
  sights:[[['Court with the well','Hof mit dem Brunnen'],[0,4,4],200,50,95],[['From the Wörnitz','Von der Wörnitz'],[20,4,0],95,8,190],[['Wall walk','Wehrgang'],[-30,6,-15],300,22,120],[['From above','Von oben'],[0,0,0],180,60,240]],
  story:[['The castle watched the road between Nuremberg and Augsburg above the Wörnitz. Around 1150 it is named as “castro Horburc”; the two keeps are from before 1200.','Die Burg bewachte über der Wörnitz die Straße zwischen Nürnberg und Augsburg. Um 1150 wird sie als „castro Horburc“ genannt, die beiden Bergfriede stammen aus der Zeit vor 1200.'],
    ['In 1299 the king pawned it to the counts of Oettingen, who never gave it back. From 1493 to 1549 it was their main seat. Since 2000 it belongs to a foundation of the princely house.','1299 verpfändete der König sie an die Grafen von Oettingen, die sie nie zurückgaben. Von 1493 bis 1549 war sie ihr Hauptsitz. Seit 2000 gehört sie einer Stiftung des fürstlichen Hauses.']],
  sources:[['Castles in Bavaria: Harburg','https://hdbg.eu/burgen/detail/burg-harburg/10']]
})
