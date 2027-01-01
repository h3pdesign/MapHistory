import town from './towns/kreuzkirche.js'
import {saxon as shapes} from '../saxonModels.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'

// Kreuzkirche, Dresden: the church of the 3D city with its painted windows, doors and figures built in the round. u runs along the church, v across it.
const TURN=97,{D,back}=axis(TURN)
const KEEP=[[-32.9,-10.4],[-34.2,1.8],[-31.4,6.8],[-33.5,13.7],[-30.6,18.5],[-13.7,20.0],[-12.5,23.5],[1.9,25.4],[4.1,22.2],[20.8,24.6],[29.8,16.1],[32.4,11.1],[37.5,9.5],[39.1,1.2],[37.7,-2.1],[34.2,-3.4],[32.9,-9.5],[29.3,-13.0],[26.2,-19.7],[9.8,-21.4],[8.6,-24.8],[-5.9,-26.7],[-8.1,-23.7],[-23.9,-26.2],[-26.4,-25.3],[-29.2,-21.6],[-28.5,-15.0]],PLACE=[[-38.4,-25.5],[-43.3,16.0],[-37.8,25.5],[-2.6,35.2],[26.1,33.1],[45.4,15.6],[49.0,3.8],[47.4,-5.6],[33.0,-27.1],[-1.2,-36.5],[-32.1,-33.6]]
export function church(k){
  carve(k,m=>shapes.kreuzkirche(m,[],94,0,{turn:TURN,centre:[0,0],year:2026}),{frame:back,parts:[
    [(u,v,y)=>y>24&&Math.abs(v)<9&&u<-14,['Tower','Turm'],['Five bronze bells hang here. A platform at 54 metres looks over the Altmarkt.','Hier hängen fünf Bronzeglocken. Von einer Plattform in 54 Metern Höhe blickt man über den Altmarkt.']],
    [(u,v,y)=>u<-14,['Front','Front'],['Columns carry the porch on the side of the tower.','Säulen tragen die Vorhalle an der Turmseite.']],
    [()=>true,['Nave','Langhaus'],['The Kreuzchor, a choir of boys more than 800 years old, sings here. Inside, rough plaster of 1955 covers the walls.','Hier singt der Kreuzchor, ein mehr als 800 Jahre alter Knabenchor. Innen bedeckt Rauputz von 1955 die Wände.']]]})
}
export const castle=inTown({
  id:'kreuzkirche',name:['Kreuzkirche, Dresden','Kreuzkirche Dresden'],place:['Dresden, Germany','Dresden, Deutschland'],spot:[13.73919,51.04872],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-51.3,-6.3,16,16]],reach:98,
  stages:[[2026,['Today','Heute'],['The church on the Altmarkt, rebuilt outside as it was and plain inside, since 1955.','Die Kirche am Altmarkt, seit 1955 außen in alter Form, innen schlicht wieder aufgebaut.']]],
  home:[[0,34,0],305,16,197],mini:{view:[[0,36,0],305,12,162]},
  sights:[
    [['Front','Front'],[0,31,0],281,12,142],
    [['Towers and roof','Türme und Dach'],[-22,58,-3],312,6,80],
    [['The other end','Die andere Seite'],[0,27,0],82,20,148],
    [['In the city','In der Stadt'],[0,20,0],217,32,296]],
  story:[
    ['A church for merchants, dedicated to Saint Nicholas, stood here from about 1170. A chapel with a relic of the Cross gave it the name it has now.','Eine Kaufmannskirche des heiligen Nikolaus stand hier seit etwa 1170. Eine Kapelle mit einer Kreuzreliquie gab ihr den heutigen Namen.'],
    ['Prussian guns destroyed the church in 1760. When the old tower fell in 1765 a quarrel began between baroque and the new classical taste. Gottlob August Hölzer built the tower from 1781 to 1788; the church was consecrated in 1792.','Preußische Kanonen zerstörten die Kirche 1760. Als 1765 der alte Turm einstürzte, begann ein Streit zwischen Barock und neuem klassizistischen Geschmack. Gottlob August Hölzer baute 1781 bis 1788 den Turm; geweiht wurde die Kirche 1792.'],
    ['It burned again in 1897 and in February 1945. The architects of 1955 left the rough plaster of the interior as it was. The Kreuzchor still sings here.','Sie brannte 1897 und im Februar 1945 erneut. 1955 ließ man den rauen Putz im Inneren stehen. Der Kreuzchor singt hier noch immer.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['6',['Baroque','Barock']]],
  sources:[['Dresden und Sachsen: Kreuzkirche','https://www.dresden-und-sachsen.de/dresden/kreuzkirche.htm'],['City of Dresden: Kreuzkirche','https://www.dresden.de/de/tourismus/sehen/sehenswuerdigkeiten/altstadt/kreuzkirche.php'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The model of the city in 3D in finer detail: windows, tracery, doors, mouldings, columns and figures are built in the round. The outline follows OpenStreetMap, the main height is measured, and heights in between come by scale from photographs. Doors, ornament and figures are drawn freely after the originals. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Das Modell aus der Stadt in 3D in feinerer Ausführung: Fenster, Maßwerk, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Der Umriss folgt OpenStreetMap, die Haupthöhe ist gemessen, Höhen dazwischen sind nach Fotografien geschätzt. Türen, Schmuck und Figuren sind frei nach dem Original gezeichnet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
