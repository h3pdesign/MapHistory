import {pave,surveyed} from './survey.js'
import {cathedral,D} from './schwerinDomChurch.js'
import {within} from './kit.js'
import {HALL,market} from './schwerinMarkt.js'
import {town} from './schwerinTown.js'

// The bodies of the survey that are drawn by hand: the cathedral and its cloister.
const CHURCH=[[-54,-24],[-54,22],[60,22],[60,-15],[27.4,-15],[27.4,-44.6],[-33.4,-47],[-35.5,-24]].map(p=>D(...p))
// Houses that the two other churches of the region draw with their own ground.
const THEIRS=[[209,-307],[-422,-215]]
// Whether the middle of one of the body's outlines passes a test.
const some=(b,test)=>b.foot.some(r=>test(...[0,1].map(i=>r.reduce((s,p)=>s+p[i],0)/r.length)))
// The market with its surroundings, paved without lawns and trees.
const SQUARES=[[[14,48],[49,61],[59,65],[49,98],[44,108],[10,100],[2,72],[6,52]]]
export const castle=surveyed({
  id:'schwerindom',region:'schwerindom',office:'mv',survey:300,spot:[11.41456,53.62966],zero:45.9,name:['Schwerin Cathedral','Schweriner Dom'],place:['Schwerin, Germany','Schwerin, Deutschland'],
  stages:[
    [1850,['Before the tall tower','Vor dem hohen Turm'],['The Gothic cathedral still has the low tower of the Romanesque church before it. The old tower follows an engraving of the 19th century; the town around it is that of today, theatre and museum included.','Vor dem gotischen Dom steht noch der niedrige Turm der romanischen Kirche. Der alte Turm folgt einem Stich des 19. Jahrhunderts; die Stadt ringsum ist die von heute, auch Theater und Museum.']],
    [2026,['Today','Heute'],['The cathedral with the tower of 1889 to 1892, 117.5 metres high, above the old town, its market and the lakes.','Der Dom mit dem 117,5 Meter hohen Turm von 1889 bis 1892 über der Altstadt, ihrem Markt und den Seen.']]],
  home:[[-4,36,8],215,14,270],mini:{view:[[-4,30,8],205,24,260],foot:-3},table:[0,0,100,215],
  sights:[
    [['Tower and west front','Turm und Westfront'],[-48,52,0],262,8,190],[['South side and transept','Südseite und Querhaus'],[4,16,20],185,16,105],[['Choir with its ring of chapels','Chor mit Kapellenkranz'],[46,16,0],100,24,95],[['Cloister','Kreuzgang'],[-3,4,-30],350,42,85],
    [['Market and town hall','Markt und Rathaus'],[42,4,70],232,22,85],[['Old town and lakes','Altstadt und Seen'],[80,10,150],320,24,900,,,'park'],
    [['St Paul’s church','Paulskirche'],[-422,30,-215],215,14,190,,,'schwerinpaul'],[['Schelf church','Schelfkirche'],[209,20,-307],200,16,140,,,'schwerinschelf'],
    [['State Theatre and Alter Garten','Staatstheater und Alter Garten'],[176,12,300],180,14,170,,,'park'],[['State Museum','Staatliches Museum'],[250,10,357],238,14,120,,,'park'],[['Schwerin Castle','Schloss Schwerin'],[265,20,575],290,18,260,,,'schwerin']],
  story:[
    ['The first cathedral of Schwerin was consecrated in 1171, a Romanesque church followed in 1248. A relic of the Holy Blood drew pilgrims to it. From about 1270 the brick cathedral of today grew around the old one: the choir was in use in 1326, the transept got its vaults about 1370 and the nave in the early 15th century.','Der erste Dom von Schwerin wurde 1171 geweiht, eine romanische Kirche folgte 1248. Eine Heilig-Blut-Reliquie zog Pilger an. Ab etwa 1270 wuchs um den alten Dom der heutige aus Backstein: 1326 war der Chor in Gebrauch, um 1370 erhielt das Querhaus seine Gewölbe, im frühen 15. Jahrhundert das Langhaus.'],
    ['In the Reformation the relic was destroyed in 1550, and the cathedral became Protestant. For centuries only a low Romanesque tower stood before the high nave. Georg Daniel built the slender one of today from 1889 to 1892. 220 steps lead up to its platform.','In der Reformation wurde die Reliquie 1550 vernichtet und der Dom evangelisch. Jahrhundertelang stand nur ein niedriger romanischer Turm vor dem hohen Langhaus. Den schlanken von heute baute Georg Daniel von 1889 bis 1892. 220 Stufen führen zu seiner Plattform.'],
    ['Three churches tell of the Gothic style in Schwerin: the cathedral, St Paul’s of 1869, which revives it, and the choir of the castle church of 1855. The baroque Schelf church stands on the site of a Gothic hall church, and the church of the Franciscans, pulled down from 1557, stood where the government buildings are.','Drei Kirchen erzählen in Schwerin von der Gotik: der Dom, die Paulskirche von 1869, die sie wieder aufnimmt, und der Chor der Schlosskirche von 1855. Die barocke Schelfkirche steht an der Stelle einer gotischen Hallenkirche, und die Kirche der Franziskaner, ab 1557 abgebrochen, stand am Platz der Regierungsgebäude.']],
  about:['The cathedral is drawn by hand: outline and heights follow the official 3D survey and the surface model, windows, niches, friezes and gables follow photographs by scale. The old tower is estimated from an engraving. Hall with the columns and town hall are drawn too; the front of the town hall is simplified, with estimated windows. The other houses have their measured walls and roofs, but windows and timbers by rule. The town is that of today in both years. The inside is not shown.','Der Dom ist von Hand gezeichnet: Grundriss und Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell, Fenster, Blenden, Friese und Giebel maßstäblich Fotografien. Der alte Turm ist nach einem Stich geschätzt. Auch Säulengebäude und Rathaus sind gezeichnet; die Front des Rathauses ist vereinfacht, ihre Fenster sind geschätzt. Die übrigen Häuser haben ihre gemessenen Mauern und Dächer, Fenster und Fachwerk aber nach Regeln. Die Stadt ist in beiden Jahren die von heute. Das Innere wird nicht gezeigt.'],
  sources:[['Schwerin World Heritage: cathedral','https://www.schwerinwelterbe.de/welterbe-bewahren/das-residenzensemble/gebaeude/dom-st-marien-und-st-johannes-ev-mit-grablege-und-herrschaftsstand/'],['Church in Mecklenburg-Vorpommern: Schwerin Cathedral','https://www.kirche-mv.de/schwerin-domgemeinde/der-schweriner-dom'],['Landtag Mecklenburg-Vorpommern: World Heritage walk','https://www.landtag-mv.de/fileadmin/Publikationen/Publikationen_Archiv/Welterberundgang.pdf'],['University of Gdańsk: Schwerin, the town hall','https://sbt.ug.edu.pl/en/database/iu378-schwerin-the-town-hall/']],
  clear:(x,z)=>SQUARES.some(r=>within(r,x,z)),
  look:{wall:['#e2d8c4',6],without:[[-900,-900],[-900,900],[900,900],[900,-900]]},
  more(k,ground,p,data){for(const r of SQUARES)pave(data,r);cathedral(k);market(k,ground);town(k,data,{timbered:()=>.18,skip:b=>some(b,(x,z)=>HALL.some(([u,v])=>Math.hypot(x-u,z-v)<3)||within(CHURCH,x,z)||THEIRS.some(([u,v])=>Math.hypot(x-u,z-v)<190))})}
})
