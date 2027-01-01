import town from './towns/berlinerdom.js'
import {berlinShapes as shapes} from '../berlinModels.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'

// Berlin Cathedral: the church of the 3D city with its painted windows, doors and figures built in the round. u runs along the church, v across it.
const TURN=148.2,{D,back}=axis(TURN)
const KEEP=[[-53.0,-17.2],[-46.8,-3.6],[-42.9,-0.3],[-40.3,-1.0],[-38.3,2.1],[-41.1,4.4],[-40.4,8.1],[-35.9,13.7],[-31.0,14.4],[-25.3,23.0],[-27.2,26.6],[-26.5,30.1],[-21.6,35.8],[-17.7,34.8],[-15.9,37.8],[-17.2,39.7],[-16.0,44.8],[-11.1,52.7],[-7.0,56.0],[-1.9,54.8],[6.6,49.3],[9.6,45.7],[8.9,43.2],[14.6,39.9],[17.0,43.3],[22.1,43.3],[36.3,34.4],[38.7,29.8],[36.8,26.0],[42.8,21.4],[40.9,17.3],[48.8,11.3],[42.9,0.8],[40.1,-0.1],[36.5,-5.9],[35.2,-9.9],[35.9,-16.7],[33.6,-21.9],[21.3,-30.1],[17.3,-36.2],[17.2,-39.3],[10.9,-48.5],[0.1,-42.5],[1.3,-37.7],[-7.5,-33.7],[-10.1,-34.9],[-19.9,-28.9],[-20.4,-25.8],[-30.8,-17.7],[-35.2,-26.4],[-37.2,-27.3],[-49.5,-21.2]],PLACE=[[-61.9,-11.6],[-46.3,17.4],[-36.9,24.1],[-32.3,39.5],[-18.3,59.7],[-9.3,65.7],[1.7,64.2],[16.3,53.4],[25.8,52.5],[42.4,42.3],[58.6,13.4],[57.6,5.6],[46.6,-8.8],[41.8,-27.5],[27.8,-38.3],[20.0,-53.8],[13.3,-58.2],[4.2,-56.8],[-28.7,-34.1],[-38.7,-37.2],[-54.3,-30.0],[-62.3,-20.9]]
const at=(a0,a1,b0,b1,y0,y1)=>(u,v,y)=>{const [a,b]=[v,-u];return Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1}
const PARTS=[
  [at(0,24,-26,24,36.5,130),['Dome','Kuppel'],['In 1905 it ended at 114 metres in a tall lantern. The dome of today is plainer and reaches 98 metres with its cross.','1905 endete sie mit einer hohen Laterne in 114 Metern Höhe. Die heutige Kuppel ist schlichter und misst mit dem Kreuz 98 Meter.']],
  [at(0,9.5,24,50,-9,45),['Main portal','Hauptportal'],['A triumphal arch with Christ in mosaic: “Come to me, all you who are weary and burdened”.','Ein Triumphbogen mit Christus als Mosaik: „Kommet her zu mir alle, die ihr mühselig und beladen seid“.']],
  [at(22,50,15,50,-9,90),['Corner towers','Ecktürme'],['Two large towers stand beside the front. Until the war they carried open caps of copper; today low domes close them.','Zwei große Türme flankieren die Front. Bis zum Krieg trugen sie offene Hauben aus Kupfer, heute schließen niedrige Kuppeln sie ab.']]]
export function church(k){
  // Until the war with the tall lantern and the memorial church, since the repair with the lower dome.
  for(const [span,year,h] of [[[-1e4,1975],1908,114],[[1976,1e4],2026,98]])k.using({span},()=>carve(k,m=>shapes.dom(m,[],h,0,{turn:TURN,centre:[0,0],year}),{frame:back,parts:PARTS}))
}
export const castle=inTown({
  id:'berlinerdom',name:['Berlin Cathedral','Berliner Dom'],place:['Berlin, Germany','Berlin, Deutschland'],spot:[13.401059,52.51912],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-57.5,35.6,16,16]],reach:114,
  stages:[
    [1905,['New cathedral','Neuer Dom'],['As it was opened in 1905: with a lantern 114 metres high, caps on the towers and the memorial church of the Hohenzollern in the north. The streets around it are those of today.','So wurde er 1905 eingeweiht: mit 114 Meter hoher Laterne, Hauben auf den Türmen und der Denkmalskirche der Hohenzollern im Norden. Die Straßen ringsum sind die von heute.']],
    [2026,['Today','Heute'],['The rebuilt cathedral with a simpler dome and lower corner towers. The memorial church at the north was blown up in 1975.','Der wieder aufgebaute Dom mit vereinfachter Kuppel und niedrigeren Ecktürmen. Die Denkmalskirche im Norden wurde 1975 gesprengt.']]],
  home:[[0,41,0],266,16,224],mini:{view:[[0,43,0],266,12,188]},
  sights:[
    [['Front','Front'],[0,37,0],242,12,161],
    [['Towers and roof','Türme und Dach'],[0,78,0],273,6,101],
    [['The other end','Die andere Seite'],[0,33,0],43,20,168],
    [['In the city','In der Stadt'],[0,25,0],178,32,336]],
  story:[
    ['Two smaller cathedrals stood here before: that of Frederick the Great from 1750 and the same church remade by Schinkel by 1822. Emperor William II wanted a main church for all Protestants.','Zwei kleinere Dome standen hier zuvor: der Friedrichs des Großen von 1750 und derselbe Bau in der Fassung Schinkels von 1822. Kaiser Wilhelm II. wollte eine Hauptkirche für alle Protestanten.'],
    ['Julius Carl Raschdorff began the building in 1894, and it was opened in February 1905. Under it lie the coffins of the Hohenzollern.','Julius Carl Raschdorff begann den Bau 1894, im Februar 1905 wurde er eingeweiht. Darunter stehen die Särge der Hohenzollern.'],
    ['In 1944 a fire bomb hit the lantern, and the dome burned. The rebuilding began in 1975; the dome became lower and plainer, and the memorial church of the Hohenzollern was blown up.','1944 traf eine Brandbombe die Laterne, und die Kuppel brannte aus. 1975 begann der Wiederaufbau; die Kuppel wurde niedriger und schlichter, und die Denkmalskirche der Hohenzollern wurde gesprengt.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['5',['19th century','19. Jahrhundert']]],
  sources:[['Verein für die Geschichte Berlins: Dom','https://www.diegeschichteberlins.de/geschichteberlins/berlin-abc/stichworteag/558-dom.html'],['Berliner Dom: Geschichte','https://www.berlinerdom.de/glaube/unsere-gemeinde/geschichte-der-gemeinde/'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The model of the city in 3D in finer detail: windows, tracery, doors, mouldings, columns and figures are built in the round. The outline follows OpenStreetMap, the main height is measured, and heights in between come by scale from photographs. Doors, ornament and figures are drawn freely after the originals. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Das Modell aus der Stadt in 3D in feinerer Ausführung: Fenster, Maßwerk, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Der Umriss folgt OpenStreetMap, die Haupthöhe ist gemessen, Höhen dazwischen sind nach Fotografien geschätzt. Türen, Schmuck und Figuren sind frei nach dem Original gezeichnet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
