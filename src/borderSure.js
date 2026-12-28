// How sure the borders of each map in src/maps are, for the mark of src/certainty.js. Everything here sums up what
// docs/historical-maps.md says on sources and limits, so change both together. A map has stages of
// [level, English, German, last year], the last without a year, or null if it draws no borders.
// A new map needs a line. Until then its borders count as not known.
const M='measured',R='reconstructed',E='estimated'
const coarse=['Who held which land follows the Cliopatria database, drawn on a coarse grid. The lines run along rivers and ridges close to it and can be 25 km off or more.','Wem welches Land gehörte, folgt der Datenbank Cliopatria, die auf einem groben Raster gezeichnet ist. Die Linien folgen Flüssen und Bergkämmen in der Nähe und können 25 km oder mehr danebenliegen.']
const mixed=[coarse[0]+' Inside the Holy Roman Empire they come from OpenHistoricalMap and are finer.',coarse[1]+' Im Heiligen Römischen Reich stammen sie aus OpenHistoricalMap und sind feiner.']
const open=['The lines come from OpenHistoricalMap, where volunteers draw the borders of each time.','Die Linien stammen aus OpenHistoricalMap, wo Freiwillige die Grenzen der jeweiligen Zeit zeichnen.']
const german=['The lands are those of German history. '+open[0]+' Towns stand for the land around them where no border is recorded.','Die Länder sind die der deutschen Geschichte. '+open[1]+' Wo keine Grenze überliefert ist, stehen Orte für das Land ringsum.']
const pieces=['Put together from provinces or countries of today. Old borders ran differently in places, and close up a line can be several kilometres off.','Aus heutigen Provinzen oder Ländern zusammengesetzt. Alte Grenzen verliefen stellenweise anders, und aus der Nähe kann eine Linie einige Kilometer danebenliegen.']
const towns=['Put together from the municipalities of today. The lines can be some kilometres off.','Aus heutigen Gemeinden zusammengesetzt. Die Linien können einige Kilometer danebenliegen.']
const crown=['Borders and provinces come from HistoGIS of the Austrian Academy of Sciences.','Grenzen und Provinzen stammen aus HistoGIS der Österreichischen Akademie der Wissenschaften.']
const napoleonic=[open[0]+' A few lines, such as the gains of Baden and Bavaria in 1803, are approximate.',open[1]+' Einige Linien, etwa die Gewinne Badens und Bayerns 1803, sind nur ungefähr.']
const abroad=['Countries of today stand for the colonies that became them, elsewhere the lines follow the coarse Cliopatria database. Inland borders were often claims rather than rule on the ground.','Heutige Länder stehen für die Kolonien, aus denen sie wurden, sonst folgen die Linien der groben Datenbank Cliopatria. Grenzen im Landesinneren waren oft nur Ansprüche.']
const ancient=['No source of the time draws a border. The lines were placed by hand after towns, rivers and mountains.','Keine Quelle der Zeit zeichnet eine Grenze. Die Linien wurden von Hand nach Orten, Flüssen und Bergen gelegt.']
const fronts=['The states join provinces of today, in Europe moved to the borders in OpenHistoricalMap. The fronts are drawn by hand between towns: about 10 km off in the west in 1914 to 1918, about 30 km elsewhere and in 1939 to 1945, more in China and Burma.','Die Staaten sind aus heutigen Provinzen zusammengesetzt, in Europa nach den Grenzen in OpenHistoricalMap. Die Fronten sind von Hand zwischen Orten gezeichnet: 1914 bis 1918 im Westen auf etwa 10 km genau, sonst und 1939 bis 1945 auf etwa 30 km, in China und Birma gröber.']
const more=(text,en,de)=>[text[0]+' '+en,text[1]+' '+de]
const old=[E,...coarse],empire=[E,...mixed],lands=[R,...german],war=[E,...fronts],overseas=[E,...abroad]

export const borders={
  africa:[[E,'Few of these lands had surveyed borders, so all lines before about 1885 are approximate, and many smaller states are missing.','Nur wenige dieser Länder hatten vermessene Grenzen. Alle Linien vor etwa 1885 sind daher ungefähr, und viele kleinere Staaten fehlen.',1884],
    [R,...more(open,'Some, such as Spanish Morocco and Tangier, are set by hand. Lines across the Sahara and in the Horn of Africa stayed disputed.','Einige, etwa Spanisch-Marokko und Tanger, sind von Hand gesetzt. Linien in der Sahara und am Horn von Afrika blieben umstritten.')]],
  alexander:[[E,...more(coarse,'The eastern edge is drawn by hand. Borders of ancient empires were zones rather than lines.','Der Ostrand ist von Hand gezeichnet. Grenzen antiker Reiche waren eher Zonen als Linien.')]],
  archaeology:null,
  antarctica:[[R,'The claims follow the first official act of each state, along degrees of longitude. The Antarctic Treaty has suspended them since 1961.','Die Ansprüche folgen dem ersten amtlichen Akt jedes Staates, entlang von Längengraden. Der Antarktisvertrag lässt sie seit 1961 ruhen.']],arctic:null,
  australia:[[E,'The line between settled land and land that was only claimed is a rough guide by hand. Colony borders are put together from the states of today, meridians and parallels.','Die Linie zwischen besiedeltem und nur beanspruchtem Land ist von Hand grob gezogen. Die Grenzen der Kolonien sind aus heutigen Bundesstaaten, Längen- und Breitengraden zusammengesetzt.',1900],[R,...pieces]],
  aviation:null,
  aztec:[[E,...more(coarse,'The lakes and their islands were drawn by hand.','Die Seen und ihre Inseln wurden von Hand gezeichnet.')]],
  bolivar:[[R,...more(pieces,'The limits of Indigenous lands are schematic.','Die Grenzen indigener Gebiete sind schematisch.')]],
  bombing:[war],
  britain:[[E,'Borders before about 1100 are drawn by hand and only approximate.','Grenzen vor etwa 1100 sind von Hand gezeichnet und nur ungefähr.',1100],
    [R,'The border between England and Scotland follows OpenHistoricalMap, mostly after the Ordnance Survey. Highland lordships and Irish kingdoms are drawn by hand and approximate.','Die Grenze zwischen England und Schottland folgt OpenHistoricalMap, meist nach dem Ordnance Survey. Herrschaften der Highlands und irische Königreiche sind von Hand gezeichnet und nur ungefähr.',1921],
    [M,'The lines come from OpenHistoricalMap, mostly after the Boundary-Line of the Ordnance Survey and, in Ireland, the boundary survey of the US State Department (LSIB).','Die Linien stammen aus OpenHistoricalMap, meist nach Boundary-Line des Ordnance Survey und in Irland nach den Grenzdaten des US-Außenministeriums (LSIB).']],
  byzantium:[[E,...more(mixed,'In the Balkans and Anatolia no open source records the real line for most of these years.','Für den Balkan und Anatolien überliefert keine offene Quelle den wirklichen Verlauf in den meisten dieser Jahre.')]],
  caliphates:[[E,...more(coarse,'In the Sahara and in Arabia they were zones of influence.','In der Sahara und in Arabien waren es Einflusszonen.')]],
  canada:[[E,...more(pieces,'Pale colours are claims over the lands of First Nations and Inuit. The settled part of New France, the watershed of Hudson Bay and the border of Quebec are drawn by hand.','Blasse Farben sind Ansprüche auf Länder der First Nations und Inuit. Der besiedelte Teil Neufrankreichs, die Wasserscheide der Hudson Bay und die Grenze Quebecs sind von Hand gezeichnet.'),1866],[R,...pieces]],
  castles:null,
  china:null,
  christianity:[[E,...more(coarse,'Ireland, the Picts and the Saxons are drawn roughly by hand.','Irland, die Pikten und die Sachsen sind grob von Hand gezeichnet.')]],
  civilwar:[[R,...pieces]],
  coldwar:[[R,...more(pieces,'The Berlin Wall is drawn roughly, and disputed land follows Natural Earth.','Die Berliner Mauer ist grob gezeichnet, umstrittene Gebiete folgen Natural Earth.')]],
  colonies:[overseas],
  crusades:[[E,...more(mixed,'The crusader states are drawn by hand and follow rivers and ridges between known places.','Die Kreuzfahrerstaaten sind von Hand gezeichnet und folgen zwischen bekannten Orten Flüssen und Bergkämmen.')]],
  culture:null,
  danishcolonies:[overseas],
  denmark:[[E,...more(towns,'The east of Finland and the north of Sweden are approximate.','Der Osten Finnlands und der Norden Schwedens sind ungefähr.'),1522],
    [R,...more(towns,'Schleswig from 1773 follows OpenHistoricalMap.','Schleswig folgt ab 1773 OpenHistoricalMap.')]],
  depression:null,diesel:null,
  eastindia:[[E,...more(coarse,'Before 1764 many limits were set by hand from the districts of today.','Vor 1764 wurden viele Grenzen von Hand nach heutigen Distrikten gesetzt.'),1857],[R,...open]],
  egypt:null,
  empire:[overseas],
  enlightenment:[lands],
  expansion:[[E,...more(coarse,'Inland limits are rough and corrected by hand.','Grenzen im Landesinneren sind grob und von Hand berichtigt.')]],
  fairs:null,
  france:[[R,'France and its provinces follow the Atlas de l’Ancien Régime. Elsewhere provinces of today are joined and cut by hand, and those lines can be 10 to 20 km off.','Frankreich und seine Provinzen folgen dem Atlas de l’Ancien Régime. Sonst sind heutige Provinzen zusammengesetzt und von Hand geteilt. Diese Linien können 10 bis 20 km danebenliegen.']],
  gallia:[[E,'Gallic peoples and medieval fiefs are put together from the districts of 1789, which often kept older limits. The division of 843 was drawn by hand.','Gallische Völker und mittelalterliche Lehen sind aus den Bezirken von 1789 zusammengesetzt, die oft ältere Grenzen bewahrten. Die Teilung von 843 wurde von Hand gezeichnet.',1500],
    [R,'Put together from the districts of 1789 in the Atlas Ancien Régime.','Aus den Bezirken von 1789 im Atlas Ancien Régime zusammengesetzt.',1814],
    [R,...more(open,'The demarcation line of 1940 was drawn by hand.','Die Demarkationslinie von 1940 wurde von Hand gezeichnet.')]],
  germany:[[E,...more(coarse,'From 962 the border of the Empire comes from OpenHistoricalMap. The duchies from 925 to 1180 are drawn by hand.','Ab 962 stammt die Grenze des Reichs aus OpenHistoricalMap. Die Herzogtümer von 925 bis 1180 sind von Hand gezeichnet.'),1180],
    [R,...more(open,'Some territories are recorded only for later years. Many small ones follow the ruler of the nearest town.','Einige Gebiete sind erst für spätere Jahre überliefert. Viele kleine folgen dem Herrn des nächsten Ortes.'),1805],
    [R,...napoleonic,1814],[R,'From HistoGIS and OpenHistoricalMap. The zones within Baden-Württemberg and the border through Berlin are drawn by hand.','Aus HistoGIS und OpenHistoricalMap. Die Zonen in Baden-Württemberg und die Grenze durch Berlin sind von Hand gezeichnet.']],
  gothic:null,
  gothicwar:[[E,'No map of the land held on these days was found. A province stands for whoever held most of its towns, so a real limit can lie 50 km away or more.','Eine Karte der Machtgebiete an diesen Tagen fand sich nicht. Eine Provinz steht für den, der die meisten ihrer Orte hielt. Eine wirkliche Grenze kann 50 km oder mehr entfernt liegen.']],
  greatwall:null,
  greece:[[E,'Tints along the coast are belts around towns, not borders. Lands are put together by hand or follow the coarse Cliopatria database.','Farben an der Küste sind Streifen um Orte, keine Grenzen. Länder sind von Hand zusammengesetzt oder folgen der groben Datenbank Cliopatria.']],
  habsburg:[[E,...more(mixed,'Several lands were corrected by hand.','Mehrere Länder wurden von Hand berichtigt.'),1804],[R,...napoleonic,1814],[R,...crown]],
  hanse:[empire],hawaii:null,
  historians:[[E,'The lands are those of the map of each time. They are put together by hand or follow the coarse Cliopatria database.','Die Länder sind die der Karte der jeweiligen Zeit. Sie sind von Hand zusammengesetzt oder folgen der groben Datenbank Cliopatria.']],
  hittites:[[E,...more(ancient,'Least certain are the west (Arzawa, Mira, Wilusa) and the lands of the Kaska.','Am unsichersten sind der Westen (Arzawa, Mira, Wilusa) und die Länder der Kaška.')]],
  hundred:[[E,'In France, today’s arrondissements stand for whoever held their chief towns. Real control was a patchwork of castles. Elsewhere the lines follow the coarse Cliopatria database.','In Frankreich stehen heutige Arrondissements für den, der ihre Hauptorte hielt. Wirklich war es ein Flickenteppich von Burgen. Sonst folgen die Linien der groben Datenbank Cliopatria.']],
  ideologies:[[R,...more(open,'Outside Europe countries and provinces of today stand in. The fronts of the Russian Civil War in 1918 and 1919 can be 100 km off or more.','Außerhalb Europas stehen heutige Länder und Provinzen. Die Fronten des Russischen Bürgerkriegs 1918 und 1919 können 100 km oder mehr danebenliegen.')]],
  inca:[old],
  india:[old],
  inventions:null,inventors:[lands],
  iran:[[E,...more(coarse,'Least certain are the deserts, Central Asia and all lines before 550 BCE.','Am unsichersten sind die Wüsten, Zentralasien und alle Linien vor 550 v. Chr.')]],
  japan:[[E,'The borders of the Yamato kings and of the Emishi are estimates, laid along the municipalities of today.','Die Grenzen der Yamato-Könige und der Emishi sind Schätzungen, gelegt entlang heutiger Gemeinden.',794],[R,...towns]],
  korea:[[E,'No source gives exact borders before the 15th century. They are drawn by the counties of today, in North Korea by hand.','Keine Quelle nennt genaue Grenzen vor dem 15. Jahrhundert. Sie sind nach heutigen Landkreisen gezeichnet, in Nordkorea von Hand.',1400],
    [R,'Put together from the counties of today. In North Korea the divisions are drawn by hand through known places.','Aus heutigen Landkreisen zusammengesetzt. In Nordkorea sind die Teilungen von Hand durch bekannte Orte gezeichnet.']],
  leonardo:[[E,...more(mixed,'In Italy provinces of today are joined, in ten cases divided by hand.','In Italien sind heutige Provinzen zusammengesetzt, in zehn Fällen von Hand geteilt.')]],
  liners:null,
  louis:[[E,'France follows its old districts in the Atlas Ancien Régime. '+mixed[0],'Frankreich folgt seinen alten Bezirken im Atlas Ancien Régime. '+mixed[1]]],
  malta:null,
  maya:[[E,...more(coarse,'The outline marks the Maya city-states around 750, not a border.','Der Umriss zeigt die Stadtstaaten der Maya um 750, keine Grenze.')]],
  medieval:[[E,...more(mixed,'Small lordships are missing. Seen alone, the map shows the borders of 1400 in every year.','Kleine Herrschaften fehlen. Allein gezeigt hat die Karte in jedem Jahr die Grenzen von 1400.')]],
  megaliths:null,
  mesopotamia:[[E,'No ancient text draws a border. Each town gets the land nearest to it on foot, and studies of the old coast differ by tens of kilometres.','Kein alter Text zeichnet eine Grenze. Jeder Ort erhält das Land, das zu Fuß am nächsten liegt. Studien zur alten Küste weichen um Dutzende Kilometer voneinander ab.']],
  mideast:[[R,'From Natural Earth. The Israeli lines in Sinai, the zones in southern Lebanon and lands of armed groups are drawn by hand. Many borders in Arabia were surveyed only late in the 20th century and are shown as they run today.','Aus Natural Earth. Die israelischen Linien im Sinai, die Zonen im Südlibanon und Gebiete bewaffneter Gruppen sind von Hand gezeichnet. Viele Grenzen in Arabien wurden erst spät im 20. Jahrhundert vermessen und sind wie heute gezeigt.']],
  migrations:[old],
  minoans:[[E,'The colours show cultures. They are not borders of states.','Die Farben zeigen Kulturen, keine Staatsgrenzen.']],
  modernchina:[[E,...more(coarse,'Lands of rebels, warlords, Communists and of the Japanese occupation are estimates.','Gebiete von Aufständischen, Kriegsherren, Kommunisten und der japanischen Besatzung sind Schätzungen.'),1950],
    [R,'From Natural Earth. Disputed land is shown with whoever holds it.','Aus Natural Earth. Umstrittenes Land ist bei dem gezeigt, der es hält.']],
  mongols:[[E,...more(mixed,'Borders in the steppe were never lines on the ground.','Grenzen in der Steppe waren nie Linien im Gelände.')]],
  moon:null,
  napoleon:[[R,...napoleonic]],
  natives:[[E,'Homelands overlapped and moved, so the shapes are soft and approximate. Land cessions from 1784 follow Royce, reservations are those of today.','Heimatgebiete überschnitten und verschoben sich, die Formen sind daher weich und ungefähr. Landabtretungen ab 1784 folgen Royce, Reservate sind die heutigen.']],
  naval:null,
  netherlands:[[E,...more(towns,'Before 1100 the lands are rough.','Vor 1100 sind die Länder nur grob.'),1100],[R,...more(towns,'Small enclaves are left out.','Kleine Enklaven fehlen.')]],
  normandy:[[E,'No text describes the borders of 911. In France old districts of 1789 are joined, elsewhere the lines follow the coarse Cliopatria database.','Kein Text beschreibt die Grenzen von 911. In Frankreich sind alte Bezirke von 1789 zusammengesetzt, sonst folgen die Linien der groben Datenbank Cliopatria.']],
  norse:null,northern:[empire],orders:null,ottoman:[empire],peasants:[lands],
  peloponnesian:[[E,...ancient]],
  phoenicia:[[E,'The tint along a coast is a belt around each town, not a border. The lands of Carthage and Rome are placed by hand.','Die Farbe an der Küste ist ein Streifen um jeden Ort, keine Grenze. Die Länder Karthagos und Roms sind von Hand gelegt.']],
  pirates:[[R,...more(pieces,'Paler land was only claimed.','Blasseres Land war nur beansprucht.')]],
  prussia:[[E,...mixed,1806],[R,...napoleonic,1814],[R,...crown,1918],[R,'The Prussia of 1914 in HistoGIS within the borders of OpenHistoricalMap.','Das Preußen von 1914 in HistoGIS in den Grenzen von OpenHistoricalMap.']],
  rapanui:null,
  reformation:[[R,...more(open,'Small lordships are hidden. Outside the Holy Roman Empire most lines are approximate.','Kleine Herrschaften fehlen. Außerhalb des Heiligen Römischen Reichs sind die meisten Linien nur ungefähr.')]],
  renaissance:[[E,...more(mixed,'Italian states are put together from the provinces of today. Seen alone, the map shows the borders of 1494 in every year.','Italienische Staaten sind aus heutigen Provinzen zusammengesetzt. Allein gezeigt hat die Karte in jedem Jahr die Grenzen von 1494.')]],
  revolution:[[R,...more(pieces,'The Line of 1763 and the edges of the Floridas were set by hand.','Die Linie von 1763 und die Ränder der Floridas wurden von Hand gesetzt.')]],
  rockets:null,
  rome200:[[R,'Province borders run between known forts, customs posts, passes and towns. Between these points they follow the easiest river or ridge and can be many kilometres off. Deserts and mountains are least certain.','Provinzgrenzen verlaufen zwischen bekannten Kastellen, Zollstationen, Pässen und Orten. Dazwischen folgen sie dem nächsten Fluss oder Bergkamm und können viele Kilometer danebenliegen. Wüsten und Gebirge sind am unsichersten.']],
  roses:[[E,'Who held each county is a judgement by hand. The counties are put together from the districts of today.','Wer welche Grafschaft hielt, ist von Hand beurteilt. Die Grafschaften sind aus heutigen Bezirken zusammengesetzt.']],
  russia:[[E,...more(mixed,'In Siberia and the steppe the lines mark claims rather than firm control.','In Sibirien und der Steppe zeigen die Linien eher Ansprüche als feste Herrschaft.')]],
  sagas:null,science:null,
  seleucids:[old],
  sevenyears:[[E,'Put together from provinces of today, cut by hand where a border of 1756 crossed them. In Germany the lines can be 10 to 30 km off. In North America the claims had no fixed limits.','Aus heutigen Provinzen zusammengesetzt und von Hand geteilt, wo eine Grenze von 1756 sie querte. In Deutschland können die Linien 10 bis 30 km danebenliegen. In Nordamerika hatten die Ansprüche keine festen Grenzen.']],
  shogun:[[R,...more(towns,'Each province goes to the house that held most of it, small lords are left out.','Jede Provinz gehört dem Haus, das den größten Teil hielt, kleine Herren fehlen.')]],
  siam:[[E,...more(coarse,'Kings of this region ruled towns and people rather than drawn borders.','Könige dieser Region herrschten über Orte und Menschen, nicht über gezeichnete Grenzen.'),1949],[R,'From Natural Earth, a simplified map of the countries of today.','Aus Natural Earth, einer vereinfachten Karte der heutigen Länder.']],
  sicily:[[E,'A district changes hands with its towns, because no open data show who held which valley. The lands in Africa and Albania are strips drawn by hand.','Ein Bezirk wechselt mit seinen Orten den Herrn, denn keine offenen Daten zeigen, wem welches Tal gehörte. Die Gebiete in Afrika und Albanien sind von Hand gezeichnete Streifen.']],
  southasia:[[...old,1857],[R,'From Natural Earth, Hyderabad and Kalat in 1947 and 1948 from OpenHistoricalMap. Disputed land is shown with whoever holds it.','Aus Natural Earth, Hyderabad und Kalat 1947 und 1948 aus OpenHistoricalMap. Umstrittenes Land ist bei dem gezeigt, der es hält.']],
  steam:null,sthelena:null,
  stuart:[[E,'The colours tell who controlled an area. On some days they are traced from old atlases, to about 5 km. On the others a whole county stands for its garrisons, and a real limit can lie 20 km away or more.','Die Farben zeigen, wer ein Gebiet beherrschte. An einigen Tagen sind sie nach alten Atlanten gezeichnet, auf etwa 5 km genau. An den übrigen steht eine ganze Grafschaft für ihre Garnisonen, und eine wirkliche Grenze kann 20 km oder mehr entfernt liegen.']],
  swedishwars:[[R,...more(towns,'Lands further away are only a frame.','Weiter entfernte Länder bilden nur den Rahmen.')]],
  switzerland:[[E,'Laid along the municipalities of today. Before 1218 the borders are rough, before 888 they only sketch peoples and realms.','Entlang heutiger Gemeinden gelegt. Vor 1218 sind die Grenzen grob, vor 888 deuten sie Völker und Reiche nur an.',1217],[R,...more(towns,'Small enclaves are left out.','Kleine Enklaven fehlen.')]],
  tahiti:null,technology:null,
  templars:[empire],thirty:[empire],
  longitude:null,
  trade:null,
  uboats:[war],
  usa:[[E,...more(pieces,'The map shows claims, not who lived on the land. Colonial claims overlapped, and their inland borders are drawn as simple lines.','Die Karte zeigt Ansprüche, nicht wer auf dem Land lebte. Ansprüche der Kolonien überschnitten sich, ihre Grenzen im Landesinneren sind einfache Linien.'),1783],[R,...pieces]],
  venice:[[E,...more(mixed,'The narrow lands in Dalmatia before 1409, those in Albania and Greece, and Ragusa are drawn by hand.','Die schmalen Gebiete in Dalmatien vor 1409, die in Albanien und Griechenland und Ragusa sind von Hand gezeichnet.')]],
  vietnam:[[E,'A war without fixed fronts. Days traced from declassified US maps are right to about 10 to 25 km, all other days can be 50 km off or more.','Ein Krieg ohne feste Fronten. Tage nach freigegebenen US-Karten sind auf etwa 10 bis 25 km genau, alle anderen können 50 km oder mehr danebenliegen.']],
  vikings:[[E,...more(coarse,'No map of borders survives from this time.','Aus dieser Zeit ist keine Karte mit Grenzen erhalten.')]],
  weimar:[lands],
  wrecks:null,
  ww1:[war],ww2:[war],
  zeppelins:null
}
// These show the lands of another map, and only when they stand alone.
const borrowed=new Set(['bombing','enlightenment','historians','inventors','peasants','uboats','weimar'])
/** What the mark says on the borders of a map in a year: {level,why}, or null if the map draws none. together: several maps share the view. */
export function borderSure(id,year,together=false){
  if(together&&borrowed.has(id))return null
  if(!(id in borders))return {level:'unknown',why:null}
  if(!borders[id])return null
  const [level,...why]=borders[id].find(([,,,until=Infinity])=>year<=until)
  return {level,why:why.slice(0,2)}
}
