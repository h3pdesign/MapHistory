import {oldTown} from './oldtown.js'
import {roofOf} from './survey.js'
import {BRICK,EARTH,PAVING,within} from './kit.js'
import {dutch,inQuarter} from './dutchQuarter.js'
import {byHand,classic,landmarks} from './potsdamTownLandmarks.js'

// Potsdam's old town from the survey (scripts/castle_oldtown.py), a member of the region of Potsdam, see region.js.
const WALLS=['#ead9ae','#e6d2b2','#efe6d2','#dfc79c','#e2c9b4','#d9d3bf','#e8dcc0','#d8c7a6','#cfd3c4','#e9cfa8']
// Great houses that keep their measured body and get a front with its order: a ring around them and the front.
const FRONTS=[
  [[[215,410],[262,408],[300,412],[348,424],[322,560],[205,540]],{wall:'#d6a88a',roof:'#54595d',slate:true,front:{ink:'#d6a88a',trim:'#e0d4b8',every:4.1,plinth:4.6,rows:[[1.2,2.6,1.4],[5.6,3.9,1.5,'rect',true],[11,1.9,1.4]],order:[4.6,-1.2],rail:true,figures:3}}],
  [[[366,352],[392,350],[412,384],[382,392]],{wall:'#ead9a8',front:{ink:'#ead9a8',trim:'#efe6cf',every:3.6,rows:[[1.5,3,1.45],[6.3,3.6,1.45,'rect',true],[11.6,2.2,1.3],[16.4,1.3,1.2]],order:[.8,-4],rail:true,figures:2}}],
  [[[364,455],[378,468],[430,470],[435,455],[400,418]],{wall:'#e0cfa8',front:{ink:'#e0cfa8',trim:'#d3c19a',every:4.3,plinth:7.2,rows:[[5.4,3.6,2.1,'round'],[12.2,3.6,1.5,'rect',true],[17.6,2.6,1.4],[22.4,1.9,1.3]],order:[11.4,-1.2],rail:true,figures:3}}],
  [[[50,428],[190,455],[186,475],[48,447]],{wall:'#cf9a7d',front:{ink:'#cf9a7d',trim:'#e0d4b8',every:4.4,rows:[[1.6,3.7,1.9,'round']],order:[.8,-1.1]}}],
  [[[-395,250],[-250,250],[-250,410],[-395,395]],{wall:'#e9d3a0',front:{ink:'#e9d3a0',trim:'#e6dcc2',every:3.7,rows:[[1.3,2.2,1.2],[4.9,2.3,1.2,'rect',true],[8.4,2,1.2],[11.8,1.5,1.1]]}}],
  [[[-330,40],[-298,40],[-298,80],[-330,80]],{wall:'#e6d6b4',front:{ink:'#e6d6b4',trim:'#efe6cf',every:3.9,rows:[[1.1,3.6,1.9,'round'],[6.9,2.2,1.25]],order:[.8,5.9],rail:true,figures:3}}]]
const CHURCH=[[200,-215],[268,-215],[268,-165],[200,-165]]
const COURT=[[257,440],[262,427],[277,431],[290,421],[302,424],[306,437],[323,441],[318,461],[311,482],[308,502],[304,513],[286,508],[287,500],[270,496],[268,505],[249,501],[251,490],[255,470]]
const LAWNS=[[[265.7,450.5],[281,453],[274.5,485],[259,482]],[[293.8,456],[309.8,459],[303,492.6],[287.6,489.5]]]
function build(k,ground,data=[]){
  const quarter={wall:'#9d6e5e',timber:false,front:dutch(k)},grand=FRONTS.map(([ring,{front,...own}])=>[ring,{timber:false,...own,front:classic(k,front)}])
  const style=b=>{
    const r=b.foot[0];if(!r)return
    const [x,z]=[0,1].map(j=>r.reduce((s,p)=>s+p[j],0)/r.length),great=grand.find(([ring])=>within(ring,x,z)&&b.top-b.base>6.5)
    return inQuarter(x,z)?quarter:great?great[1]:within(CHURCH,x,z)?{kind:BRICK,wall:'#cda97a',gothic:{w:1.6,h:4.6,y:3.4}}:{timber:false,wall:WALLS[Math.abs(Math.round(x*7+z*3))%WALLS.length]}
  }
  oldTown(k,data,{style,skip:byHand,roofs:b=>b.above&&roofOf(b,null,1.15)})
  landmarks(k,ground)
  // The court of the City Palace: red paving and two lawns.
  const y=ground(284,465)
  k.using({ink:'#a08a82',kind:PAVING,loose:true},()=>k.lid(COURT,y+.12))
  k.using({ink:'#697f49',kind:EARTH,loose:true},()=>{for(const r of LAWNS)k.lid(r,y+.2)})
}
export const castle={
  id:'potsdamtown',region:'potsdam',town:true,office:'bb',unit:50,name:['Potsdam: old town and Dutch Quarter','Potsdam: Altstadt und Holländisches Viertel'],place:['Germany','Deutschland'],spot:[13.05634,52.39932],zero:32,
  usual:2026,seed:5,reach:120,dem:'potsdamtown',farthest:1600,haze:.00009,air:['#7fa8d2','#dbe4e8'],sun:[205,40],
  soil:{uGrass:'#586f3b',uDry:'#78854c',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230'},land:(x,z,natural)=>natural,
  // Circles [x, z, radius] without trees, where the survey took a gate for one.
  lawns:[[-249,-361,7],[-546,-27,20],[107,-461,11],[272,466,17],[298,472,17],[284,445,17],[288,486,14]],
  themes:[['A',['Germany','Deutschland']],['c',['Prussia','Preußen']]],cuts:[],
  stages:[[2026,['The old town between Havel and the three gates of its second extension: the Dutch Quarter in the north, the Old Market with St Nicholas and the City Palace in the south.','Die Altstadt zwischen der Havel und den drei Toren der zweiten Stadterweiterung: im Norden das Holländische Viertel, im Süden der Alte Markt mit Nikolaikirche und Stadtschloss.'],['Potsdam today','Potsdam heute']]],
  about:['Outlines, roofs and ground come from the official 3D survey, the colours of the roofs from the aerial picture. Three gates, the churches of St Nicholas and of the Huguenots, the towers of the Garrison Church, of St Peter and Paul and of the Old Town Hall, the obelisk, the Fortuna Gate and the temple on the orphanage are drawn by hand on measured heights. For their fronts no photographs could be used here, so ornament, windows and figures follow descriptions and are simplified. In the Dutch Quarter gables and eaves stand as measured; how windows, doors and shutters are set follows the two types of house there, not each single house. All other windows and wall colours follow a rule. Aerial picture and survey are some years old: building sites at the Old Market may look different today.','Umrisse, Dächer und Boden stammen aus der amtlichen 3D-Vermessung, die Farben der Dächer aus dem Luftbild. Drei Stadttore, Nikolaikirche und Französische Kirche, die Türme von Garnisonkirche, St. Peter und Paul und Altem Rathaus, der Obelisk, das Fortunaportal und der Tempel auf dem Waisenhaus sind auf gemessenen Höhen von Hand gezeichnet. Für ihre Fronten konnten hier keine Fotografien benutzt werden; Schmuck, Fenster und Figuren folgen deshalb Beschreibungen und sind vereinfacht. Im Holländischen Viertel stehen Giebel und Traufen wie gemessen; Fenster, Türen und Läden folgen den beiden Haustypen dort, nicht jedem einzelnen Haus. Alle übrigen Fenster und Wandfarben folgen einer Regel. Luftbild und Vermessung sind einige Jahre alt: Baustellen am Alten Markt können heute anders aussehen.'],
  home:[[285,8,-400],196,17,210],mini:{view:[[314,34,345],216,14,175],foot:1},cover:[[300,14,360],168,20,330],table:[0,0,600,560],
  sights:[
    [['Dutch Quarter, Mittelstraße','Holländisches Viertel, Mittelstraße'],[235,5,-400.6],78.6,2.5,74],
    [['Dutch Quarter from above','Holländisches Viertel von oben'],[275,4,-400],196,28,330],
    [['Nauen Gate','Nauener Tor'],[107.3,9,-461],180,8,70],
    [["Hunter's Gate",'Jägertor'],[-249,4.5,-360.7],169,7,24],
    [['Brandenburg Gate','Brandenburger Tor'],[-562,8,-26],88,7,40],
    [['Brandenburg Gate, field side','Brandenburger Tor, Feldseite'],[-562,8,-26],282,8,60],
    [['St Peter and Paul','St. Peter und Paul'],[222,20,-187],281,10,130],
    [['French Church','Französische Kirche'],[432,9,-138],171,9,60],
    [['Old Market','Alter Markt'],[318,18,372],150,13,170],
    [['St Nicholas','Nikolaikirche'],[313.5,34,340],162,8,150],
    [['Old Town Hall','Altes Rathaus'],[381,14,374],283,12,58],
    [['City Palace and Fortuna Gate','Stadtschloss und Fortunaportal'],[294,10,424],340,21,92],
    [['City Palace, south front','Stadtschloss, Südseite'],[272,10,535],191,13,130],
    [['Garrison Church, tower','Garnisonkirche, Turm'],[-171,28,425],150,8,130],
    [['Military Orphanage','Militärwaisenhaus'],[-340,14,335],140,24,190],
    [['Whole old town','Ganze Altstadt'],[0,0,20],190,33,1050]],
  story:[
    ['Potsdam was a small town on the Havel until Elector Frederick William had a palace built here from 1662. King Frederick William I made it a garrison and enlarged it twice, from 1722 and from 1733; soldiers were lodged with the citizens, a room to the street for each household.','Potsdam war eine kleine Stadt an der Havel, bis Kurfürst Friedrich Wilhelm hier ab 1662 ein Schloss bauen ließ. König Friedrich Wilhelm I. machte sie zur Garnison und erweiterte sie zweimal, ab 1722 und ab 1733; die Soldaten wohnten bei den Bürgern, in jedem Haushalt eine Stube zur Straße.'],
    ['For the second extension the king wanted Dutch craftsmen. From 1733 to 1742 Jan Bouman built four blocks with 134 houses of plain brick for them. Fewer came than hoped; tradesmen, artists and soldiers moved in as well.','Für die zweite Erweiterung wollte der König holländische Handwerker. Jan Bouman baute von 1733 bis 1742 für sie vier Karrees mit 134 Häusern aus unverputztem Backstein. Es kamen weniger als erhofft; auch Händler, Künstler und Soldaten zogen ein.'],
    ['On 14 April 1945 bombs destroyed large parts of the old town. The City Palace, the canal and the ruin of the Garrison Church were removed after the war. The Dutch Quarter, long neglected, has been a listed monument since 1979 and was restored from the 1990s on.','Am 14. April 1945 zerstörten Bomben große Teile der Altstadt. Stadtschloss, Stadtkanal und die Ruine der Garnisonkirche wurden nach dem Krieg beseitigt. Das lange vernachlässigte Holländische Viertel steht seit 1979 unter Denkmalschutz und wurde seit den 1990er Jahren erneuert.'],
    ['Since 2014 the parliament of Brandenburg has met behind the rebuilt fronts of the City Palace. Around the Old Market further houses have been built again on their old plots.','Seit 2014 tagt hinter den wieder aufgebauten Fronten des Stadtschlosses der Landtag Brandenburg. Rund um den Alten Markt sind weitere Häuser auf ihren alten Grundstücken neu entstanden.']],
  sources:[['Town of Potsdam, Dutch Quarter','https://www.potsdam.de/en/content/dutch-quarter'],['Town of Potsdam, Between Brandenburg and Nauen Gates','https://www.potsdam.de/de/content/between-brandenburg-and-nauen-gates'],['Town of Potsdam, Old Market Square','https://www.potsdam.de/de/content/old-market-square-and-friendship-island'],['Town of Potsdam, Breite Straße','https://www.potsdam.de/de/content/along-breite-strasse'],['ProPotsdam, Renewal of the Dutch Quarter, 2014','https://ProPotsdam.de/fileadmin/user_upload/SAN-HV-2014_v900_Ansicht100dpi_S1-29_web.pdf'],['GeoBasis-DE/LGB, dl-de/by-2-0, changed','https://geobasis-bb.de/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  build
}
