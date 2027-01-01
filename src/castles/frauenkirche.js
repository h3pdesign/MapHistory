import town from './towns/frauenkirche.js'
import {saxon as shapes} from '../saxonModels.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'

// Frauenkirche, Dresden: the church of the 3D city with its painted windows, doors and figures built in the round. u runs along the church, v across it.
const TURN=104.4,{D,back}=axis(TURN)
const KEEP=[[-26.2,8.6],[-19.6,19.5],[-13.1,19.1],[-11.6,20.8],[4.4,23.3],[9.2,26.2],[19.3,20.2],[18.8,14.5],[22.2,14.8],[27.8,11.6],[30.4,3.4],[26.7,-3.4],[23.3,-4.8],[26.2,-10.3],[20.2,-19.5],[13.5,-19.6],[12.2,-21.3],[-1.6,-24.5],[-3.5,-23.6],[-9.7,-26.5],[-19.6,-20.0],[-19.2,-13.3],[-22.2,-8.6],[-23.5,4.1]],PLACE=[[-36.1,7.3],[-25.5,27.6],[9.0,36.2],[23.6,29.5],[34.7,18.8],[40.4,3.7],[35.0,-15.2],[26.6,-27.2],[-10.1,-36.4],[-27.8,-25.7]]
export function church(k){
  carve(k,m=>shapes.frauenkirche(m,[],91.2,0,{turn:TURN,centre:[0,0],year:2026}),{frame:back,parts:[
    [(u,v,y)=>y>62,['Lantern','Laterne'],['From the platform at 67 metres one sees the whole valley of the Elbe. The golden cross was a gift from Britain.','Von der Plattform in 67 Metern Höhe sieht man das ganze Elbtal. Das goldene Kreuz ist ein Geschenk aus Großbritannien.']],
    [(u,v,y)=>y>37&&Math.hypot(u,v)<15,['Stone bell','Steinerne Glocke'],['The dome swells outwards like a bell. It is made of sandstone in two shells, with a ramp between them.','Die Kuppel schwingt nach unten aus wie eine Glocke. Sie besteht aus zwei Schalen aus Sandstein, dazwischen führt eine Rampe nach oben.']],
    [(u,v,y)=>y>24&&Math.hypot(u,v)>=15,['Stair towers','Treppentürme'],['Four towers stand over the corners. Their stairs lead up to the galleries.','Vier Türme stehen über den Ecken. Ihre Treppen führen zu den Emporen.']],
    [()=>true,['Walls','Mauern'],['The dark stones are old ones, found in the rubble and put back where they had been. The light ones were cut new.','Die dunklen Steine sind alt, aus dem Schutt geborgen und an ihren alten Platz zurückgesetzt. Die hellen sind neu gehauen.']]]})
}
export const castle=inTown({
  id:'frauenkirche',name:['Frauenkirche, Dresden','Frauenkirche Dresden'],place:['Dresden, Germany','Dresden, Deutschland'],spot:[13.741584,51.051952],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-44.1,-11.3,16,16]],reach:92,
  stages:[[2026,['Today','Heute'],['Rebuilt and consecrated on 30 October 2005. Dark stones are old ones, light stones are new.','Wieder aufgebaut und am 30. Oktober 2005 geweiht. Die dunklen Steine sind alt, die hellen neu.']]],
  home:[[0,33,0],312,16,193],mini:{view:[[0,35,0],312,12,159]},
  sights:[
    [['Front','Front'],[0,30,0],288,12,139],
    [['Towers and roof','Türme und Dach'],[0,63,0],319,6,87],
    [['The other end','Die andere Seite'],[0,26,0],89,20,145],
    [['In the city','In der Stadt'],[0,20,0],224,32,290]],
  story:[
    ['George Bähr, a master carpenter, built the church for the Protestant citizens of Dresden from 1726. He dared to make the whole dome of stone; it weighs about 12,000 tonnes. Bähr died in 1738, and the work was finished in 1743.','George Bähr, ein Ratszimmermeister, baute die Kirche ab 1726 für die evangelischen Bürger Dresdens. Er wagte es, die ganze Kuppel aus Stein zu bauen; sie wiegt etwa 12.000 Tonnen. Bähr starb 1738, vollendet wurde der Bau 1743.'],
    ['Bombs set Dresden on fire on the night of 13 February 1945. The church burned out. On the morning of 15 February its glowing piers gave way, and the dome came down.','In der Nacht des 13. Februar 1945 setzten Bomben Dresden in Brand. Die Kirche brannte aus. Am Vormittag des 15. Februar gaben die glühenden Pfeiler nach, und die Kuppel stürzte ein.'],
    ['For nearly fifty years a hill of 22,000 cubic metres of rubble lay here as a memorial. From 1993 it was cleared stone by stone, and thousands of old blocks went back into the walls.','Fast fünfzig Jahre lag hier ein Trümmerberg von 22.000 Kubikmetern als Mahnmal. Ab 1993 wurde er Stein für Stein abgetragen, und Tausende alte Blöcke kamen zurück in die Mauern.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['6',['Baroque','Barock']]],
  sources:[['Stadtwiki Dresden: Frauenkirche','https://www.stadtwikidd.de/wiki/Frauenkirche'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The model of the city in 3D in finer detail: windows, tracery, doors, mouldings, columns and figures are built in the round. The outline follows OpenStreetMap, the main height is measured, and heights in between come by scale from photographs. Doors, ornament and figures are drawn freely after the originals. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Das Modell aus der Stadt in 3D in feinerer Ausführung: Fenster, Maßwerk, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Der Umriss folgt OpenStreetMap, die Haupthöhe ist gemessen, Höhen dazwischen sind nach Fotografien geschätzt. Türen, Schmuck und Figuren sind frei nach dem Original gezeichnet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
