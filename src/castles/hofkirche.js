import town from './towns/hofkirche.js'
import {saxon as shapes} from '../saxonModels.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'

// Hofkirche, Dresden: the church of the 3D city with its painted windows, doors and figures built in the round. u runs along the church, v across it.
const TURN=64,{D,back}=axis(TURN)
const KEEP=[[-45.8,4.5],[-42.7,7.6],[-45.3,17.0],[-41.6,24.8],[-32.5,28.4],[-30.6,34.6],[-20.4,38.0],[-15.7,35.5],[-12.1,37.6],[36.9,13.7],[37.1,10.2],[43.0,7.3],[46.5,-2.9],[46.1,-5.7],[42.6,-7.4],[46.6,-17.4],[41.0,-26.8],[32.2,-29.2],[32.9,-33.0],[30.6,-35.2],[21.0,-38.5],[15.7,-35.8],[11.9,-37.6],[-37.0,-13.9],[-37.5,-9.7],[-43.0,-7.1]],PLACE=[[-55.2,-2.3],[-51.5,28.7],[-36.6,42.6],[-21.8,47.9],[-9.5,47.2],[44.4,20.4],[56.3,-0.6],[56.1,-20.8],[50.3,-31.6],[35.4,-44.0],[22.1,-48.4],[9.3,-47.3],[-44.0,-21.1]]
export function church(k){
  carve(k,m=>shapes.hofkirche(m,[],86,0,{turn:TURN,centre:[0,0],year:2026}),{frame:back,parts:[
    [(u,v,y)=>u>24&&Math.abs(v)<9&&y>12,['Tower','Turm'],['It is open from floor to floor, so that wind and light pass through. It looks light in spite of its 86 metres.','Er ist von Geschoss zu Geschoss offen, Wind und Licht gehen hindurch. So wirkt er trotz seiner 86 Meter leicht.']],
    [(u,v,y)=>u>24&&Math.abs(v)<12,['Entrance','Eingang'],['Lorenzo Mattielli carved the figures at the tower: the evangelists and the virtues.','Lorenzo Mattielli schuf die Figuren am Turm: die Evangelisten und die Tugenden.']],
    [(u,v,y)=>y>=18,['High nave','Hohes Mittelschiff'],['Inside, a walk for processions runs around the nave, because Catholics were not allowed to hold them in the streets.','Innen umgibt ein Gang für Prozessionen das Mittelschiff, denn auf der Straße durften die Katholiken keine abhalten.']],
    [()=>true,['Saints on the balustrade','Heilige auf der Balustrade'],['Figures of saints more than three metres high stand on the railings all around.','Ringsum stehen auf den Brüstungen mehr als drei Meter hohe Heiligenfiguren.']]]})
}
export const castle=inTown({
  id:'hofkirche',name:['Hofkirche, Dresden','Hofkirche Dresden'],place:['Dresden, Germany','Dresden, Deutschland'],spot:[13.73735,51.0535],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[56.2,-27.4,16,16]],reach:109,sun:[95,40],
  stages:[[2026,['Today','Heute'],['The cathedral of today between the palace and the Elbe, with its open tower.','Die heutige Kathedrale zwischen Schloss und Elbe mit ihrem durchbrochenen Turm.']]],
  home:[[0,31,0],92,16,186],mini:{view:[[0,33,0],92,12,152]},
  sights:[
    [['Front','Front'],[0,28,0],68,12,134],
    [['Towers and roof','Türme und Dach'],[36,52,-18],100,6,75],
    [['The other end','Die andere Seite'],[0,25,0],229,20,140],
    [['In the city','In der Stadt'],[0,19,0],4,32,279]],
  story:[
    ['Augustus the Strong became Catholic to be king of Poland, but his Saxons stayed Protestant. His son called the Roman architect Gaetano Chiaveri, who began the church in 1739.','August der Starke wurde katholisch, um König von Polen zu sein, doch seine Sachsen blieben evangelisch. Sein Sohn holte den römischen Architekten Gaetano Chiaveri, der 1739 mit dem Bau begann.'],
    ['In 1746 people said the vault would fall. The painter Anton Raphael Mengs and his father climbed it to prove that it was safe. Chiaveri left in 1749; the church was consecrated in 1751, and the tower was ready by 1756.','1746 hieß es, das Gewölbe werde einstürzen. Der Maler Anton Raphael Mengs und sein Vater stiegen hinauf, um zu zeigen, dass es hielt. Chiaveri ging 1749; geweiht wurde die Kirche 1751, der Turm war spätestens 1756 fertig.'],
    ['Lorenzo Mattielli made the saints on the parapets, each about three and a half metres tall. Bombs broke the vaults in 1945. Since 1980 the church has been the cathedral of the diocese.','Lorenzo Mattielli schuf die Heiligen auf den Brüstungen, jeder etwa dreieinhalb Meter groß. 1945 zerschlugen Bomben die Gewölbe. Seit 1980 ist die Kirche Kathedrale des Bistums.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['6',['Baroque','Barock']]],
  sources:[['Stadtwiki Dresden: Hofkirche','https://www.stadtwikidd.de/wiki/Hofkirche'],['City of Dresden: Kathedrale','https://www.dresden.de/de/tourismus/sehen/sehenswuerdigkeiten/altstadt/kathedrale.php'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The model of the city in 3D in finer detail: windows, tracery, doors, mouldings, columns and figures are built in the round. The outline follows OpenStreetMap, the main height is measured, and heights in between come by scale from photographs. Doors, ornament and figures are drawn freely after the originals. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Das Modell aus der Stadt in 3D in feinerer Ausführung: Fenster, Maßwerk, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Der Umriss folgt OpenStreetMap, die Haupthöhe ist gemessen, Höhen dazwischen sind nach Fotografien geschätzt. Türen, Schmuck und Figuren sind frei nach dem Original gezeichnet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
