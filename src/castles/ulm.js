import {inValley} from './valley.js'
import {oldTown} from './oldtown.js'
import {minster} from './ulmMinster.js'
import {HAND,landmarks} from './ulmLandmarks.js'
import {DANUBE,dug,town} from './ulmTown.js'
import around from './towns/ulm.js'
import {SLATE,TILES,within} from './kit.js'

// Bodies of the survey that are left out: the Minster, what ulmLandmarks.js draws by hand, the deck of Neue Straße over the Blau.
const CHURCH=[[2,-200],[144.5,-200],[144.5,-138],[2,-138]],ROAD=[[-215,-20],[-128,-20],[-128,-6],[-215,-6]]
// Houses known from photographs; open: a front that is drawn by hand.
const STYLES=[[-88,82,{wall:'#e9e0c9',timber:false,open:[1,-.06],whole:true,roof:'#6d5b50'}],[40,121,{wall:'#e4ddcf',timber:'#7d4238',floors:4,open:[.485,.874],whole:true,roof:'#8f5747'}],[55.5,114.8,{wall:'#eeeae0',timber:false,floors:4,open:[.41,.91],whole:true,roof:'#8f5747'}],[91,119,{wall:'#eeeae0',timber:false,open:[.305,.952],whole:true,roof:'#99583f'}],
  [120,108,{wall:'#eeeae0',timber:'#2f2a28',roof:'#8d4c40'}],...[[129,104,'#6b544a'],[112,112,'#a0583f'],[103,114,'#99583f'],[82,122,'#99583f'],[73,125,'#a0583f'],[-66,207,'#8f5747'],[-72,185,'#8f5747']].map(([x,z,roof])=>[x,z,{wall:'#eeeae0',timber:false,roof}]),[-57,187,{wall:'#ddd5c4',timber:'#5b3b30',roof:'#8d4c40'}]]
const middle=b=>{const r=b.foot[0];return [0,1].map(i=>r.reduce((t,p)=>t+p[i],0)/r.length)}
function more(k,ground,p,data){
  const own=b=>!b.foot.length&&b.base>20||b.foot.length&&(within(CHURCH,...middle(b))||within(ROAD,...middle(b))||HAND.some(([x,z])=>b.foot.some(r=>within(r,x,z))))
  town(k,ground);oldTown(k,data,{styles:STYLES,timbered:()=>.18,skip:own})
  landmarks(k,ground)
  minster(k)
}
const made=inValley(around,{river:DANUBE,roofs:[['#7d5145',TILES],['#8a5848',TILES],['#6f4b42',TILES],['#5a5553',SLATE]]},{
  id:'ulm',name:['Ulm and its Minster','Ulm mit seinem Münster'],place:['On the Danube, Baden-Württemberg, Germany','An der Donau, Baden-Württemberg'],office:'bw',survey:320,spot:[9.9915,48.3970],zero:478,
  stages:[
    [1543,['The great tower ends at 70 metres under an emergency roof, the choir towers are stumps, and no half arches prop the nave.','Der Hauptturm endet bei 70 Metern unter einem Notdach, die Chortürme sind Stümpfe, und keine Strebebögen stützen das Mittelschiff.'],['The work stops','Der Bau ruht']],
    [1880,['Half arches prop the nave and both choir towers are finished. The great tower still waits for its upper half.','Strebebögen stützen das Mittelschiff, und beide Chortürme sind fertig. Dem Hauptturm fehlt noch die obere Hälfte.'],['Before the last tower','Vor dem letzten Turm']],
    [2026,['Complete since 1890, with a spire of 161.53 metres.','Seit 1890 vollendet, mit einem Turm von 161,53 Metern.'],['Today','Heute']]
  ],
  home:[[40,55,-165],235,14,290],mini:{view:[[66,66,-168],215,20,400],foot:-1},table:[60,-150,200,170],
  sights:[
    [['Minster from the square','Münster vom Platz'],[24,72,-169],262,2,230],
    [['Main portal','Hauptportal'],[14,14,-169],262,10,42],
    [['Openwork spire','Durchbrochener Turmhelm'],[24.6,128,-169],240,8,95,2026],
    [['Emergency roof of 1543','Notdach von 1543'],[24.6,72,-169],240,10,95,1543],
    [['Half arches of the nave','Strebebögen des Mittelschiffs'],[62,28,-160],185,24,95,2026],
    [['Choir and its towers','Chor und Chortürme'],[118,45,-168],110,14,140,2026],
    [['Town hall, south gable','Rathaus, Südgiebel'],[127,8,-13],165,14,70],
    [['Town hall, clock','Rathaus, Uhr'],[127,8,-13],130,12,65],
    [['Fishermen’s quarter','Fischerviertel'],[-20,0,150],165,34,110],
    [['Leaning House','Schiefes Haus'],[-28,-2,150],115,14,34],
    [['Butchers’ Tower','Metzgerturm'],[138,10,107],160,8,80],
    [['Wall on the Danube','Stadtmauer an der Donau'],[60,0,150],165,16,260],
    [['New Building','Neuer Bau'],[-88,4,-50],290,26,120],
    [['Town from the south','Stadt von Süden'],[20,20,0],178,26,640]
  ],
  story:[
    ['On 30 June 1377 the citizens of Ulm laid the foundation stone of a new parish church inside their walls and paid for it themselves. The first master was Heinrich Parler. Ulrich von Ensingen, called in 1392, planned a tower higher than any other. The church was consecrated in 1405.','Am 30. Juni 1377 legten die Ulmer Bürger den Grundstein einer neuen Pfarrkirche in ihren Mauern und bezahlten sie selbst. Erster Meister war Heinrich Parler. Ulrich von Ensingen, 1392 berufen, plante einen Turm, höher als jeder andere. 1405 wurde die Kirche geweiht.'],
    ['In 1492 stones fell from the vault of the tower during a sermon, and its master Matthäus Böblinger had to go. Burkhard Engelberg made the tower safe and divided the wide aisles with slim columns. Ulm turned to the Reformation in 1530, and in 1543 the work stopped for 300 years.','1492 fielen während einer Predigt Steine aus dem Gewölbe des Turms, und sein Meister Matthäus Böblinger musste gehen. Burkhard Engelberg sicherte den Turm und teilte die breiten Seitenschiffe durch schlanke Säulen. 1530 entschied sich Ulm für die Reformation, und 1543 ruhte der Bau für 300 Jahre.'],
    ['Work began again in 1844: first the half arches that the nave had never had, then the choir towers. August Beyer raised the great tower from 1885 after Böblinger’s plan. On 31 May 1890 it stood complete, the highest church tower on Earth until October 2025.','1844 ging es weiter: zuerst mit den Strebebögen, die dem Mittelschiff immer gefehlt hatten, dann mit den Chortürmen. August Beyer führte den Hauptturm ab 1885 nach Böblingers Plan auf. Am 31. Mai 1890 war er vollendet, der höchste Kirchturm der Erde bis Oktober 2025.'],
    ['An air raid on 17 December 1944 destroyed most of the old town. The Minster was hardly touched. By the Blau, where fishermen, tanners and millers had lived, many old houses still stand, as does the wall that the town built along the Danube in 1480.','Ein Luftangriff zerstörte am 17. Dezember 1944 den größten Teil der Altstadt. Das Münster blieb fast unversehrt. An der Blau, wo Fischer, Gerber und Müller lebten, stehen noch viele alte Häuser, ebenso die Mauer, die sich die Stadt 1480 an der Donau baute.']
  ],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[
    ['Stadtarchiv Ulm: the Minster (in German)','https://stadtarchiv.ulm.de/-/media/archiv/downloads/ugin/kirchen/ulmer-muenster.pdf'],
    ['Deutsche Stiftung Denkmalschutz: Ulm Minster (in German)','https://www.denkmalschutz.de/denkmal/ulmer-muenster.html'],
    ['The misericords and history of Ulm Minster','https://misericords.co.uk/ulm.html'],
    ['Tourismus Ulm: town hall (in German)','https://tourismus.ulm.de/de/entdecken/sehen-und-erleben/sehenswuerdigkeiten/historisches/rathaus-ulm'],
    ['Tourismus Ulm: Butchers’ Tower (in German)','https://tourismus.ulm.de/de/entdecken/sehen-und-erleben/sehenswuerdigkeiten/historisches/metzgerturm-ulm'],
    ['Tourismus Ulm: city wall (in German)','https://tourismus.ulm.de/de/entdecken/sehen-und-erleben/sehenswuerdigkeiten/historisches/stadtmauer-ulm'],
    ['History of the Leaning House (in German)','https://www.hotelschiefeshausulm.de/historie.html'],
    ['Stadt Ulm: the New Building (in German)','https://www.ulm.de/tourismus/stadtgeschichte/schicksalstage-und-orte/neuer-bau'],
    ['Stadtarchiv Ulm: the oath and its house (in German)','https://stadtarchiv.ulm.de/ausstellungen/schwoertradition'],
    ['Bauforschung Baden-Württemberg: Saint Valentine’s Chapel (in German)','https://www.bauforschung-bw.de/objekt/id/207851626610/weitere-seite/3/st-valentinskapelle-a-204-2-in-89073-ulm/'],
    ['Stadtbibliothek Ulm: architecture (in German)','https://stadtbibliothek.ulm.de/vor-ort/zentralbibliothek/architektur']
  ],
  about:['Outlines, eaves and ridges of the Minster and of 1,665 houses come from the official 3D survey, the ground from the state’s height model. The great tower follows an old measured elevation of its west front, by scale. Windows, tracery, pinnacles, portal and flying buttresses were drawn after photographs; figures and small ornament are simplified. The states of 1543 and 1880 follow old views and are estimated in detail. Town hall, Butchers’ Tower, Leaning House, New Building, Fish Box, Oath House, library and some fronts on the Danube are drawn by hand after photographs. The windows, timbers and colours of all other houses follow a rule. The town around is that of today in every year; only the library of 2004 comes and goes. The inside is not drawn.','Umrisse, Traufen und Firste des Münsters und von 1.665 Häusern stammen aus dem amtlichen 3D-Modell, der Boden aus dem Höhenmodell des Landes. Der Hauptturm folgt einem alten vermessenen Aufriss der Westfassade, nach Maßstab. Fenster, Maßwerk, Fialen, Portal und Strebebögen sind nach Fotografien gezeichnet, Figuren und kleiner Schmuck vereinfacht. Die Zustände von 1543 und 1880 folgen alten Ansichten und sind im Einzelnen geschätzt. Rathaus, Metzgerturm, Schiefes Haus, Neuer Bau, Fischkasten, Schwörhaus, Bibliothek und einige Häuser an der Donau sind von Hand nach Fotografien gezeichnet. Fenster, Fachwerk und Farben aller anderen Häuser folgen einer Regel. Die Stadt ringsum ist in jedem Jahr die von heute, nur die Bibliothek von 2004 kommt und geht. Das Innere ist nicht gezeichnet.'],
  look:{openings:(k,g,data)=>{for(const b of data)if(!b.foot.length)b.skip=true;return []},wall:['#e2d8c4',6],without:[[-900,-900],[-900,900],[900,900],[900,-900]]},more})
export const castle={...made,land:(x,z,...rest)=>dug(x,z,made.land(x,z,...rest))}
