import {surveyed} from './survey.js'
import {PLASTER,RUBBLE} from './kit.js'

export const castle=surveyed({
  id:'coburg',name:['Veste Coburg','Veste Coburg'],place:['Germany','Deutschland'],spot:[10.98154,50.26414],zero:455,survey:190,reach:160,
  look:{wall:['#c8b593',RUBBLE],trim:'#b79f79',windows:{wide:1.05,high:1.6,every:3.6,story:3.8},dormers:{every:7},parts:[
    [-123,25,{windows:{every:9,story:7},name:['Blue Tower','Blauer Turm'],text:['Its squared stones belong to the oldest walls of the castle.','Seine Buckelquader gehören zu den ältesten Mauern der Burg.']}],
    [-106,-13,{windows:{every:9,story:7},name:['Red Tower','Roter Turm'],text:['The second tower of the western ward.','Der zweite Turm des westlichen Hofes.']}],
    [1,0,{wall:['#d9cfb4',PLASTER],name:['Prince’s Building','Fürstenbau'],text:['The old Palas, home of the dukes until the 20th century, with timber framing on the court side.','Der alte Palas, bis ins 20. Jahrhundert Wohnung der Herzöge, zum Hof hin mit Fachwerk.']}],
    [-25,22,{name:['Stone Bower','Steinerne Kemenate'],text:['With the great hall and a room of inlaid hunting scenes. Luther worked here in 1530.','Mit der Großen Hofstube und einem Zimmer voller Jagdbilder in Einlegearbeit. Hier arbeitete Luther 1530.']}],
    [-71,64,{name:['High House','Hohes Haus'],text:['Armoury of the 15th century, a prison from 1782 to 1860.','Zeughaus des 15. Jahrhunderts, von 1782 bis 1860 Zuchthaus.']}],
    [-63,-3,{name:['Carl Eduard Building','Carl-Eduard-Bau'],text:['Museum wing of the restoration that ended in 1924.','Museumsflügel der Restaurierung, die 1924 endete.']}],
    [41,53,{name:['Tavern','Burgschänke'],text:['The inn in the eastern court.','Das Wirtshaus im östlichen Hof.']}]
  ]},
  stages:[[2025,['Today','Heute'],['One of the largest castles of Germany, with three rings of walls. Bodo Ebhardt restored it from 1906 to 1924.','Eine der größten Burgen Deutschlands, mit drei Mauerringen. Bodo Ebhardt stellte sie von 1906 bis 1924 wieder her.']]],
  home:[[-15,4,20],155,22,290],
  sights:[[['Western court','Westlicher Hof'],[-70,4,25],110,46,130],[['Eastern court','Östlicher Hof'],[15,4,28],85,46,120],[['Towers','Türme'],[-112,8,8],285,12,130],[['Bastions','Bastionen'],[-20,-6,70],180,16,170],[['From above','Von oben'],[-20,0,20],180,60,330]],
  story:[['The rock with a church of Saint Peter is recorded in 1056, the castle in 1225. It fell to the Wettins in 1353. In 1530 Martin Luther, an outlaw, waited here for about half a year while Melanchthon spoke for him at the diet of Augsburg.','Der Berg mit einer Kirche St. Peter ist 1056 bezeugt, die Burg 1225. 1353 kam sie an die Wettiner. 1530 wartete Martin Luther, der in der Reichsacht stand, hier etwa ein halbes Jahr, während Melanchthon in Augsburg für ihn sprach.'],
    ['Wallenstein besieged it in vain in 1632. In the 19th century the dukes of Coburg, related to half the thrones of Europe, first turned the fortress into a romantic picture of the Middle Ages, then had it restored more strictly.','Wallenstein belagerte sie 1632 vergeblich. Im 19. Jahrhundert machten die Coburger Herzöge, mit halb Europa verwandt, aus der Festung zuerst ein romantisches Mittelalterbild und ließen sie dann strenger wiederherstellen.']],
  sources:[['Art Collections of the Veste Coburg','https://veste.kunstsammlungen-coburg.de/en/veste-coburg/outside-area-of-the-veste/'],['Castle Road: Veste Coburg','https://www.burgen.strasse-online.de/6-bamberg-bayreuth/6-18-veste-coburg/']]
})
