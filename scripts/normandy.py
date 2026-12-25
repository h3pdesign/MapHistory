#!/usr/bin/env python3
"""Build the map of Normandy and the Norman conquest. Needs shapely and numpy.

Usage: python3 scripts/normandy.py SOURCES
SOURCES is the folder that scripts/gallia.py uses. Within France the borders follow provinces, dioceses and bailliages
of 1789 as in that script, elsewhere Cliopatria.

It writes public/normandy. The places stand in PLACES below, with the pages that give their dates.
"""
import json,re
from concurrent.futures import ProcessPoolExecutor
from shapely.geometry import box
from shapely.ops import unary_union
import gallia

gallia.WINDOW=WINDOW=box(-11,42.2,9.2,59.6)
# Kinds: 1 Normandy, 2 other lands of the duke, 3 lands of the house of Anjou, 4 crown of France and the Franks,
# 5 Vikings, 6 Brittany, 7 Anglo-Saxon kingdoms, 0 neighbours.
gallia.GROUPS.update(l.split(' ',1) for l in '''crown d:Paris;d:Orléans;d:Senlis;d:Reims;d:Laon;d:Soissons;d:Châlons;d:Beauvais;d:Amiens;d:Noyon
flemish p:Flandre;p:Artois;=boulonnais;=flanders
imperial p:Alsace;p:Lorraine;p:Barrois;p:Clermontois;p:Trois-Évêchés;p:Hainaut;p:Cambrésis;p:Franche-Comté;=rhone;=provence
blois d:Blois;d:Chartres;d:Tours;d:Troyes;d:Meaux
south =aquitaine;d:Le Puy;=gascony;d:Bordeaux;d:Bazas;d:Agen;d:Condom
plantagenet p:Anjou;p:Saumurois;p:Maine;p:Touraine;p:Poitou;p:Saintonge;p:Aunis;p:Angoumois;p:Limousin;p:Marche;b:Issoudun;b:Châteauroux;b:Vierzon;b:Agen;b:Périgueux;b:Bergerac;b:Sarlat-la-Canéda;b:Bordeaux;b:Libourne;b:Castelmoron-d'Albret;p:Gascogne'''.splitlines())
SAXONS='Anglo-Saxon kingdoms,Angelsächsische Königreiche,7,c:Kingdom of Mercia;c:Kingdom of Northumbria;c:Kingdom of Wessex'
FRANCE='''Flanders,Flandern,0,=flemish
Anjou,Anjou,0,p:Anjou;p:Saumurois
Maine,Maine,0,p:Maine
Blois and Champagne,Blois und Champagne,0,=blois
Burgundy,Burgund,0,=saone;d:Auxerre;d:Sens
Aquitaine and Gascony,Aquitanien und Gascogne,0,=south
Holy Roman Empire,Heiliges Römisches Reich,0,=imperial;c:Holy Roman Empire;c:Kingdom of Arles
Crown lands,Kronland,4,=crown;x:vexin
Toulouse,Toulouse,0,*'''
WIDER=re.sub('Maine,Maine.*\n','',FRANCE)
KINGDOM='''Holy Roman Empire,Heiliges Römisches Reich,0,=imperial;c:Kingdom of Germany
West Francia,Westfrankenreich,4,*'''
ISLES='Wales,Wales,0,c:Kingdom of Gwynedd;c:Kingdom of Powys;c:Brythons'
PERIODS=f'''814|799|842
Bretons,Bretonen,6,=bretons
{SAXONS};c:Kingdom of Sussex
Frankish Empire,Frankenreich,4,*;c:Kingdom of the Franks
850|843|866
Brittany,Bretagne,6,p:Bretagne
{SAXONS};c:Kingdom of East Anglia
Middle Francia,Mittelreich,0,d:Cambrai;=imperial;c:Lotharingia
Vikings,Wikinger,5,c:Viking settlements
West Francia,Westfrankenreich,4,=flanders;*
880|867|910
Brittany,Bretagne,6,p:Bretagne;x:west
{SAXONS}
Danelaw,Danelag,5,c:Danelaw;c:Viking settlements
East Francia,Ostfrankenreich,0,p:Alsace;p:Lorraine;p:Barrois;p:Trois-Évêchés;p:Hainaut;c:East Franks
Burgundy and Provence,Burgund und Provence,0,p:Franche-Comté;=rhone;=provence;c:Lower Burgundy
West Francia,Westfrankenreich,4,=flanders;*
911|911|923
Normandy of Rollo,Normandie Rollos,1,x:seine
Brittany,Bretagne,6,p:Bretagne;x:west
{SAXONS}
Danelaw,Danelag,5,c:Danelaw;c:Viking settlements
West Francia,Westfrankenreich,4,=flanders;*
925|924|932
Normandy,Normandie,1,x:seine;x:middle
Vikings of Nantes,Wikinger von Nantes,5,p:Bretagne;x:west
{SAXONS}
Danelaw,Danelag,5,c:Danelaw;c:Viking settlements
{KINGDOM}
940|933|986
Normandy,Normandie,1,x:duchy
Brittany,Bretagne,6,p:Bretagne
England,England,7,c:Kingdom of England
Vikings,Wikinger,5,c:Danelaw;c:Viking settlements
Flanders,Flandern,0,=flemish
Kingdom of Burgundy,Königreich Burgund,0,p:Franche-Comté;=rhone;=provence;c:Kingdom of Arles
{KINGDOM}
1000|987|1034
Normandy,Normandie,1,x:duchy
Brittany,Bretagne,6,p:Bretagne
England,England,7,c:Kingdom of England
{ISLES}
{FRANCE}
1050|1035|1062
Normandy,Normandie,1,x:duchy;x:south
Brittany,Bretagne,6,p:Bretagne
England,England,7,c:Kingdom of England
{ISLES}
{FRANCE}
1064|1063|1065
Normandy,Normandie,1,x:duchy;x:south
Maine,Maine,2,p:Maine
Brittany,Bretagne,6,p:Bretagne
England,England,7,c:Kingdom of England
{ISLES}
{WIDER}
1075|1066|1086
Normandy,Normandie,1,x:duchy;x:south
Maine,Maine,2,p:Maine
England,England,2,c:Norman England
Brittany,Bretagne,6,p:Bretagne
{ISLES}
{WIDER}
1095|1087|1105
Normandy,Normandie,1,x:duchy;x:south
England,England,2,c:Norman England
Brittany,Bretagne,6,p:Bretagne
{ISLES}
{FRANCE}
1110|1106|1134
Normandy,Normandie,1,x:duchy;x:south
England,England,2,c:Norman England
Brittany,Bretagne,6,p:Bretagne
Anjou and Maine,Anjou und Maine,3,p:Anjou;p:Saumurois;p:Maine;p:Touraine
{ISLES}
{WIDER}
1140|1135|1143
Normandy,Normandie,1,x:duchy;x:south
England,England,2,c:Norman England
Brittany,Bretagne,6,p:Bretagne
Anjou and Maine,Anjou und Maine,3,p:Anjou;p:Saumurois;p:Maine;p:Touraine
{ISLES}
{WIDER}
1150|1144|1153
Norman Vexin,Normannisches Vexin,4,x:epte
Normandy,Normandie,1,x:duchy;x:south
England,England,2,c:Norman England
Brittany,Bretagne,6,p:Bretagne
Anjou and Maine,Anjou und Maine,3,p:Anjou;p:Saumurois;p:Maine;p:Touraine
{ISLES}
{WIDER}
1158|1154|1159
Crown lands,Kronland,4,x:epte;=crown;x:vexin
Normandy,Normandie,1,x:duchy;x:south
Brittany,Bretagne,6,p:Bretagne
{{ANGEVIN}}
1180|1160|1188
Normandy,Normandie,1,x:duchy;x:south
Brittany,Bretagne,3,p:Bretagne
{{ANGEVIN}}
1197|1189|1203
Crown lands,Kronland,4,x:lost;=crown;x:vexin
Normandy,Normandie,1,x:duchy;x:south
Brittany,Bretagne,3,p:Bretagne
{{ANGEVIN}}
1204|1204|1204
Normandy (French),Normandie (französisch),4,x:duchy;x:south
Brittany,Bretagne,6,p:Bretagne
{{ANGEVIN}}'''.replace('{ANGEVIN}',re.sub('Anjou,.*\n|Maine,.*\n|Aquitaine.*\n','',FRANCE).replace('Blois and','''England,England,3,c:Angevin Empire;c:Norman England
Anjou and Aquitaine,Anjou und Aquitanien,3,=plantagenet
Auvergne,Auvergne,0,p:Auvergne
Bourbon,Bourbon,0,p:Bourbonnais
Blois and''',1).replace('=crown;x:vexin','=crown;x:vexin;p:Berry')+'\n'+ISLES.split('\n')[0])
gallia.OWN=re.compile(gallia.OWN.pattern.replace('|Brythons$','').replace('West Franks|','West Franks|Angevins$|County of Vexin|County of Vermandois|Upper Burgundy|Lower Burgundy|'))
gallia.JOIN=[(r'Old Kingdom of Norway|Scandinavian','Norway','Norwegen'),(r'Kingdom of (the Isles|Mann)','Kingdom of the Isles','Königreich der Inseln'),(r'Brythons|Deheubarth|Seisyllwg','Wales','Wales'),(r'Kingdom of Germany|East Franks|Lotharingia','East Francia','Ostfrankenreich'),*gallia.JOIN]

def prepare():
    """The parts of Normandy, on top of the pieces of France."""
    gallia.prepare()
    U=gallia.U
    whole=unary_union([g.buffer(.004) for g in U['p:Normandie']])
    def sees(*names):return unary_union([g for n in names for g in U['d:'+n]]).buffer(.004)
    def courts(*names):return unary_union([g for n in names for g in U['b:'+n]]).buffer(.004)
    south=courts('Alençon','Domfront en Poiraie').intersection(whole)
    duchy=whole.difference(south)
    west=duchy.intersection(sees('Coutances','Avranches'))
    middle=duchy.intersection(sees('Bayeux','Séez')).difference(west)
    epte=courts('Gisors','Les Andelys','Charleval','Lyons-la-Forêt').intersection(whole)
    # The part of the see of Rouen beyond the Epte stayed French.
    french=sees('Rouen').difference(whole)
    U.update({'x:duchy':[duchy],'x:south':[south],'x:west':[west],'x:middle':[middle],'x:seine':[duchy.difference(unary_union([west,middle]))],'x:epte':[epte],
        'x:lost':[courts('Gisors','Vernon','Nonancourt').intersection(whole)],'x:vexin':[french]})

PAGES={'M':'https://mondes-normands.caen.fr/angleterre/','A':'https://mondes-normands.caen.fr/angleterre/patrimoine_architectural/normandie/',
       'E':'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/','H':'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/','C':'https://avalon.law.yale.edu/medieval/','Q':'https://www.wikidata.org/wiki/'}
SORTS={'c':['Seat of the dukes','Sitz der Herzöge'],'f':['Castle','Burg'],'t':['Abbey','Abtei'],'p':['Viking camp','Lager der Wikinger'],'':['Town','Stadt'],'b':['Cathedral city','Bischofsstadt'],'x':['Battlefield','Schlachtfeld']}
# rank | English | German | position | kind | years shown | date: f founded, d dates from, m first recorded, b existed by, c for about, 7 a century | page | note in English | note in German
# Kinds: c seat of the dukes, f castle, t abbey, p Viking camp, b cathedral city, x battlefield, none for other towns.
PLACES="""0|Rouen|Rouen|1.0993,49.4431|c|799-1204||Mhistoires/2/histoireNorm2_3.htm|Capital of Normandy. Vikings burned it in 841. Under Rollo and his heirs it grew into a rich market on the Seine. It opened its gates to Philip II of France on 24 June 1204.|Hauptstadt der Normandie. Wikinger brannten sie 841 nieder. Unter Rollo und seinen Erben wurde sie zum reichen Markt an der Seine. Am 24. Juni 1204 öffnete sie Philipp II. von Frankreich die Tore.
0|Caen|Caen|-0.3700,49.1830|c|1025-1204|m1025|Mhistoires/3/histoireNorm3_4.htm|William the Conqueror made it his second capital. He began the castle about 1050, and he and Matilda each founded an abbey here. Later the Exchequer, the court of accounts, met in the castle.|Wilhelm der Eroberer machte Caen zu seiner zweiten Hauptstadt. Um 1050 begann er die Burg, und er und Mathilde stifteten hier je eine Abtei. Später tagte in der Burg der Exchequer, der Rechnungshof.
1|Falaise|Falaise|-0.2040,48.8932|c|1027-1204|m1027|Aplaine_falaise/Falaise/0107chateau/index.htm|Castle of the dukes and by tradition the birthplace of William the Conqueror. Henry I had the great keep built about 1123.|Burg der Herzöge und nach der Überlieferung Geburtsort Wilhelms des Eroberers. Heinrich I. ließ um 1123 den großen Wohnturm bauen.
1|Fécamp|Fécamp|0.3822,49.7576|c|927-1204||Efecamp-abbey|Palace of the dukes by the sea. In 1001 Richard II called William of Volpiano here to reform the abbey, a model for the monks of the duchy.|Palast der Herzöge am Meer. 1001 rief Richard II. Wilhelm von Volpiano, um die Abtei zu erneuern, Vorbild für die Mönche des Herzogtums.
1|Bayeux|Bayeux|-0.7030,49.2757|b|799-1204||Ebayeux|Vikings killed two of its bishops, in 844 and 858. Bishop Odo, half-brother of the Conqueror, consecrated the cathedral in 1077.|Wikinger töteten zwei seiner Bischöfe, 844 und 858. Bischof Odo, Halbbruder des Eroberers, weihte 1077 die Kathedrale.
1|Évreux|Évreux|1.1510,49.0246|b|799-1204||Mhistoires/7/histoireNorm7_2.htm|Henry I burned the town in 1119 to drive out rebels who fought for his nephew William Clito.|Heinrich I. brannte die Stadt 1119 nieder, um Aufständische zu vertreiben, die für seinen Neffen Wilhelm Clito kämpften.
2|Lisieux|Lisieux|0.2260,49.1460|b|799-1204||Mhistoires/7/histoireNorm7_2.htm|After his victory of 1106 Henry I held a council of peace here and had castles built without leave torn down.|Nach seinem Sieg von 1106 hielt Heinrich I. hier einen Friedensrat und ließ ohne Erlaubnis gebaute Burgen abreißen.
2|Coutances|Coutances|-1.4440,49.0476|b|799-1204||Mhistoires/2/histoireNorm2_4.htm|The Cotentin belonged to the Bretons from 867 and came to Normandy in 933.|Das Cotentin gehörte ab 867 den Bretonen und kam 933 zur Normandie.
2|Avranches|Avranches|-1.3570,48.6860|b|799-1204||Mhistoires/2/histoireNorm2_4.htm|Its land came to Normandy in 933. The bishopric was restored about 990.|Das Land kam 933 zur Normandie. Um 990 wurde das Bistum erneuert.
2|Sées|Sées|0.1720,48.6055|b|799-1204||Mhistoires/2/histoireNorm2_4.htm|The bishopric was restored about 990, after the Viking raids.|Nach den Wikingerzügen wurde das Bistum um 990 erneuert.
2|Dieppe|Dieppe|1.0780,49.9246||1030-1204||||
2|Barfleur|Barfleur|-1.2640,49.6700||1066-1204||Hwhite-ship|Chief port for England in the 12th century. The White Ship sank outside the harbour in 1120.|Wichtigster Hafen nach England im 12. Jahrhundert. Vor der Einfahrt sank 1120 das Weiße Schiff.
2|Dives|Dives|-0.1010,49.2860||1035-1204||Mhistoires/4/histoireNorm4_3.htm|William gathered his fleet for England on the banks of the Dives in summer 1066.|An den Ufern der Dives sammelte Wilhelm im Sommer 1066 seine Flotte für England.
1|Saint-Valery-sur-Somme|Saint-Valery-sur-Somme|0.6300,50.1880||799-1204||Mhistoires/4/histoireNorm4_3.htm|Storms drove the fleet of 1066 here. It sailed for Pevensey on 27 September.|Stürme trieben die Flotte von 1066 hierher. Am 27. September lief sie nach Pevensey aus.
2|Pont-Audemer|Pont-Audemer|0.5150,49.3550||1025-1204||||
2|Saint-Lô|Saint-Lô|-1.0930,49.1160||799-1204||Mhistoires/2/histoireNorm2_2.htm|Vikings took the fortress in 890.|Wikinger nahmen die Festung 890 ein.
3|Honfleur|Honfleur|0.2330,49.4200||1050-1204||||
1|Mont-Saint-Michel|Mont-Saint-Michel|-1.5114,48.6361|t|799-1204|f708c|Emont-saint-michel-abbey|Church of the Archangel since about 709. Richard I brought Benedictine monks here in 966. The great church on the rock was begun about 1023.|Kirche des Erzengels seit etwa 709. Richard I. holte 966 Benediktiner hierher. Um 1023 begann der Bau der großen Kirche auf dem Felsen.
1|Jumièges|Jumièges|0.8190,49.4320|t|799-1204|f654|Ejumieges-abbey|Vikings plundered it in 841, 845 and 851. Restored in 940 under William Longsword. The Conqueror attended the consecration of the new church in 1067.|Wikinger plünderten sie 841, 845 und 851. Unter Wilhelm Langschwert wurde sie 940 erneuert. Zur Weihe der neuen Kirche kam 1067 der Eroberer.
1|Saint-Wandrille|Saint-Wandrille|0.7660,49.5300|t|799-1204|f7c|Mhistoires/2/histoireNorm2_4.htm|The old Fontenelle. The monks paid six pounds to be spared in 841, but in January 852 the abbey burned. Life returned about 960.|Das alte Fontenelle. 841 kauften sich die Mönche für sechs Pfund frei, doch im Januar 852 brannte die Abtei. Um 960 kehrte das Leben zurück.
2|Saint-Ouen|Saint-Ouen|1.0997,49.4428|t|799-1204||Esaint-ouen-abbey|Abbey in Rouen. The Vikings ended its life in 841. In the time of Rollo its relics came home.|Abtei in Rouen. Die Wikinger beendeten 841 ihr Leben. Zu Rollos Zeit kehrten ihre Reliquien heim.
2|Bernay|Bernay|0.5980,49.0900|t|1013-1204|d1013|Ebernay-abbey|Founded by Judith of Brittany, wife of Richard II. Its church is one of the oldest great Romanesque ones in Normandy.|Gestiftet von Judith von der Bretagne, der Frau Richards II. Die Kirche ist eine der ältesten großen romanischen der Normandie.
1|Le Bec|Le Bec|0.7220,49.2290|t|1034-1204||Elanfranc|The knight Herluin founded it. Under Lanfranc and Anselm its school became famous. Both later became archbishops of Canterbury.|Der Ritter Herluin gründete sie. Unter Lanfranc und Anselm wurde ihre Schule berühmt. Beide wurden später Erzbischöfe von Canterbury.
2|Abbey of Saint-Étienne|Abtei Saint-Étienne|-0.3730,49.1820|t|1063-1204|f1063|Mcultures/gb_fr/culture3_2.htm|The abbey for men in Caen, founded by William. Lanfranc was its first abbot, and the Conqueror lies buried here.|Die Männerabtei in Caen, von Wilhelm gestiftet. Lanfranc war ihr erster Abt, und der Eroberer liegt hier begraben.
2|Abbey of La Trinité|Abtei La Trinité|-0.3530,49.1860|t|1059-1204|f1059|Mcultures/gb_fr/culture3_2.htm|The abbey for women in Caen, founded by Matilda of Flanders.|Die Frauenabtei in Caen, von Mathilde von Flandern gestiftet.
2|Cerisy|Cerisy|-0.9320,49.1970|t|1032-1204|f1032|Mcultures/gb_fr/culture3_2.htm|Founded by Duke Robert the Magnificent.|Gestiftet von Herzog Robert dem Prächtigen.
2|Montivilliers|Montivilliers|0.1930,49.5450|t|1035-1204|f1035|Mcultures/gb_fr/culture3_2.htm|Abbey for women, given its freedom by Duke Robert the Magnificent.|Frauenabtei, von Herzog Robert dem Prächtigen als freie Abtei erneuert.
2|Lessay|Lessay|-1.5290,49.2190|t|1056-1204|f1056c|Acotentin/lessay/Lessay/index.htm|Founded by Turstin Haldup. The rib vaults over the choir, from before 1098, are among the oldest known.|Gestiftet von Turstin Haldup. Die Rippengewölbe über dem Chor von vor 1098 gehören zu den ältesten bekannten.
2|Saint-Évroult|Saint-Évroult|0.4640,48.7910|t|1050-1204|f1050c|Q334237|Abbey of the historian Orderic Vitalis, who wrote the history of the Normans here in the 12th century.|Abtei des Geschichtsschreibers Ordericus Vitalis, der hier im 12. Jahrhundert die Geschichte der Normannen schrieb.
2|Boscherville|Boscherville|0.9650,49.4440|t|1113-1204|d1113|Aroumois/duclair/03-18Boscherville/index.htm|Founded by William of Tancarville. The church was finished about 1130 and has hardly changed.|Gestiftet von Wilhelm von Tancarville. Die Kirche war um 1130 fertig und ist kaum verändert.
2|Savigny|Savigny|-1.0280,48.5020|t|1112-1204|f1112c|Esavigny-abbey|Vitalis, a hermit, founded an order here that spread to England. In 1147 it joined the Cistercians with 32 houses.|Der Einsiedler Vitalis gründete hier einen Orden, der sich bis England ausbreitete. 1147 schloss er sich mit 32 Klöstern den Zisterziensern an.
2|La Trappe|La Trappe|0.5710,48.6330|t|1140-1204|f1140|Ela-trappe-abbey|Founded by Rotrou III, count of Perche. The Trappists are named after it.|Gestiftet von Rotrou III., Graf von Perche. Nach ihr heißen die Trappisten.
3|Saint-Pierre-sur-Dives|Saint-Pierre-sur-Dives|-0.0330,49.0200|t|1046-1204|f1046|Mcultures/gb_fr/culture3_2.htm|Founded by a noble family.|Von einer Adelsfamilie gestiftet.
3|Préaux|Préaux|0.4740,49.3240|t|1034-1204|f1034|Mcultures/gb_fr/culture3_2.htm|One of the first abbeys founded by a noble family. A house for women followed about 1050.|Eine der ersten Abteien, die eine Adelsfamilie stiftete. Um 1050 folgte ein Haus für Frauen.
3|Conches Abbey|Abtei Conches|0.9440,48.9670|t|1035-1204|f1035|Q2820435||
3|Lyre|Lyre|0.7510,48.9190|t|1046-1204|f1046|Q2820312||
3|Montebourg|Montebourg|-1.3740,49.4910|t|1066-1204|f1066c|Q2820629||
3|Ivry Abbey|Abtei Ivry|1.4630,48.8850|t|1071-1204|f1071|Q22950446||
3|Hambye|Hambye|-1.2650,48.9220|t|1145-1204|f1145|Q334358||
3|La Lucerne|La Lucerne|-1.4660,48.7920|t|1143-1204|f1143|Mcultures/gb_fr/culture3_2.htm|House of the Premonstratensian canons.|Stift der Prämonstratenser.
3|Ardenne|Ardenne|-0.4140,49.1970|t|1160-1204|f1160|Mcultures/gb_fr/culture3_2.htm|House of the Premonstratensian canons near Caen.|Stift der Prämonstratenser bei Caen.
3|Bonport|Bonport|1.1350,49.3060|t|1189-1204|f1189|Q1775064|Founded in the first year of Richard the Lionheart.|Im ersten Jahr von Richard Löwenherz gegründet.
3|Fontaine-Guérard|Fontaine-Guérard|1.3090,49.3510|t|1198-1204|f1198|Q2820301||
3|Lonlay|Lonlay|-0.7090,48.6450|t|1015-1204|f1015|Q2820614||
2|Saint-Sauveur|Saint-Sauveur|-1.5310,49.3850|f|1000-1204||Acotentin/stSauveurVicomte/stSauveur/index.htm|Castle of the viscounts of the Cotentin. Nigel II joined the revolt of 1047 and lost his office. His family founded the abbey beside it in 1067.|Burg der Vizegrafen des Cotentin. Nigel II. schloss sich dem Aufstand von 1047 an und verlor sein Amt. Seine Familie stiftete 1067 die Abtei daneben.
1|Château Gaillard|Château Gaillard|1.4030,49.2380|f|1197-1204|d1197|Avexin/lesAndelys/0802lesAndelys/index.htm|Richard the Lionheart had it built within about a year above the Seine to guard the road to Rouen. It fell on 6 March 1204 after a siege of six months.|Richard Löwenherz ließ sie in rund einem Jahr über der Seine bauen, um den Weg nach Rouen zu sichern. Sie fiel am 6. März 1204 nach sechs Monaten Belagerung.
1|Gisors|Gisors|1.7730,49.2800|f|1096-1204|d1096|Avexin/gisors/0707Gisors/index.htm|Key to Normandy on the river Epte. Robert of Bellême built it for William Rufus in 1096 and 1097. Philip II of France took it in 1193.|Schlüssel zur Normandie an der Epte. Robert von Bellême baute sie 1096 und 1097 für Wilhelm Rufus. Philipp II. von Frankreich nahm sie 1193.
2|Château-sur-Epte|Château-sur-Epte|1.6550,49.1840|f|1087-1204|d1087|Avexin/Ecos/0702ChateausurEpte/index.htm|William Rufus had it raised to watch the road from Paris to Rouen.|Wilhelm Rufus ließ sie errichten, um die Straße von Paris nach Rouen zu überwachen.
3|Neaufles|Neaufles|1.7270,49.2760|f|1090-1204|d7:1100|Avexin/gisors/0711Neaufles/index.htm|Round tower on a mound, one of the castles along the Epte.|Runder Turm auf einem Erdhügel, eine der Burgen an der Epte.
2|Arques|Arques|1.1280,49.8810|f|1038-1204|f1038c|Apays_caux/offranville/0501Arques/index.htm|Built by William of Arques, uncle of the Conqueror, who rose against him and had to give it up in 1054. Henry I added the keep.|Gebaut von Wilhelm von Arques, dem Onkel des Eroberers, der sich gegen ihn erhob und sie 1054 aufgeben musste. Heinrich I. fügte den Wohnturm an.
2|Domfront|Domfront|-0.6540,48.5930|f|1010-1204|m7:1100|Apassais/domfront/1701Domfront/index.htm|Castle of the lords of Bellême. The Conqueror took it in 1051. Henry I built the great keep from about 1092.|Burg der Herren von Bellême. Der Eroberer nahm sie 1051 ein. Heinrich I. baute ab etwa 1092 den großen Wohnturm.
2|Alençon|Alençon|0.0910,48.4310|f|1030-1204||Mhistoires/3/histoireNorm3_5.htm|Border castle toward Maine. The count of Anjou besieged it before the Conqueror took it about 1051.|Grenzburg gegen Maine. Der Graf von Anjou belagerte sie, bevor der Eroberer sie um 1051 nahm.
2|Brionne|Brionne|0.7180,49.1960|f|1030-1204||Aroumois/brionne/0905Brionne/index.htm|Besieged after the revolt of 1047 and again in 1090 and 1124. The square keep on the hill dates from the early 12th century.|Nach dem Aufstand von 1047 belagert, dann wieder 1090 und 1124. Der viereckige Wohnturm auf dem Hügel stammt vom frühen 12. Jahrhundert.
2|Ivry|Ivry|1.4600,48.8850|f|1000-1204|d1000c|Mhistoires/2/histoireNorm2_4.htm|One of the oldest stone castles in Normandy, built about 1000 on the border with France.|Eine der ältesten Steinburgen der Normandie, um 1000 an der Grenze zu Frankreich gebaut.
2|Tillières|Tillières|1.0550,48.7570|f|1013-1204||Mhistoires/3/histoireNorm3_1.htm|Border castle on the river Avre, long disputed with the king of France.|Grenzburg an der Avre, lange mit dem König von Frankreich umstritten.
2|Verneuil|Verneuil|0.9280,48.7390|f|1120-1204||||
3|Vernon|Vernon|1.4850,49.0930|f|1123-1204||||
2|Eu|Eu|1.4200,50.0480|f|1000-1204||Mhistoires/3/histoireNorm3_3.htm|Here William married Matilda of Flanders about 1050.|Hier heiratete Wilhelm um 1050 Mathilde von Flandern.
2|Tancarville|Tancarville|0.4630,49.4840|f|1100-1204|m7:1200|Apays_caux/stRomain/03-22Tancarville/index.htm|Castle of the chamberlains of Normandy, on a spur above the Seine.|Burg der Kämmerer der Normandie auf einem Sporn über der Seine.
3|Conches|Conches|0.9420,48.9600|f|1035-1204||Apays_ouche/conches-en-Ouche/0907Conches/index.htm|Seat of the powerful Tosny family. The round keep dates from the late 12th century.|Sitz der mächtigen Familie Tosny. Der runde Wohnturm stammt vom späten 12. Jahrhundert.
3|Bonneville|Bonneville|0.1190,49.3490|f|1059-1204|b1059|Apays_auge/pontEveque/Bonneville/index.htm|Residence of the dukes above the port of Touques.|Residenz der Herzöge über dem Hafen Touques.
2|Lillebonne|Lillebonne|0.5370,49.5180|f|1050-1204||||
2|Cherbourg|Cherbourg|-1.6220,49.6430|f|1026-1204||C ang11.asp|Harbour castle, given up to William Rufus in 1091.|Hafenburg, 1091 an Wilhelm Rufus abgetreten.
3|Valognes|Valognes|-1.4700,49.5090|f|1035-1204||Mhistoires/3/histoireNorm3_2.htm|Here conspirators tried to kill young William. He fled by night across the bay to Falaise.|Hier wollten Verschwörer den jungen Wilhelm töten. Er floh nachts über die Bucht nach Falaise.
3|Mortain|Mortain|-0.9410,48.6490|f|1035-1204||||
3|Bellême|Bellême|0.5610,48.3760|f|1000-1204||||
3|Breteuil|Breteuil|0.9120,48.8370|f|1055-1204||||
2|Val-ès-Dunes|Val-ès-Dunes|-0.1700,49.1000|x|1047-1062||Mhistoires/3/histoireNorm3_2.htm|In 1047 young William and King Henry I of France beat the rebel barons of the west here.|Hier schlugen der junge Wilhelm und König Heinrich I. von Frankreich 1047 die aufständischen Barone des Westens.
2|Varaville|Varaville|-0.1590,49.2540|x|1057-1065||Mhistoires/3/histoireNorm3_5.htm|In 1057 the tide cut the army of the French king in two at this ford, and William attacked.|An dieser Furt teilte die Flut 1057 das Heer des französischen Königs, und Wilhelm griff an.
2|Tinchebray|Tinchebray|-0.7340,48.7630|x|1106-1134||Htinchebrai-battle|Battle of 28 September 1106 between the brothers Henry I and Robert.|Schlacht vom 28. September 1106 zwischen den Brüdern Heinrich I. und Robert.
2|Brémule|Brémule|1.3750,49.3230|x|1119-1134||Hbremule-battle|In 1119 Henry I beat Louis VI of France here.|Hier schlug Heinrich I. 1119 Ludwig VI. von Frankreich.
1|Jeufosse|Jeufosse|1.5500,49.0330|p|852-866|b852|https://sourcebooks.web.fordham.edu/source/843bertin.asp|Winter camp on the Seine in 852 and 856, a base for raids on Paris.|Winterlager an der Seine 852 und 856, Ausgangspunkt für Züge nach Paris.
1|Oissel|Oissel|1.0920,49.3420|p|856-866|b856c|https://www.vsnr.org/wp-content/uploads/2021/11/VSNR_Studies_The-Vikings-In-Brittany.pdf|The island called Oscelle, usually placed near Oissel. Björn built a fort here. Charles the Bald besieged it in vain in 858, and Weland in 861 for pay.|Die Insel Oscelle, meist bei Oissel gesucht. Björn baute hier eine Festung. Karl der Kahle belagerte sie 858 vergeblich, Weland 861 gegen Bezahlung.
1|Pîtres|Pîtres|1.2260,49.3190|p|856-885|b856|Mhistoires/1/histoireNorm1_1.htm|Vikings camped here in 856. Brooches from a woman’s grave show that women came with them. Charles the Bald then blocked the Seine with a fortified bridge.|Hier lagerten Wikinger 856. Fibeln aus einem Frauengrab zeigen, dass auch Frauen mitkamen. Danach sperrte Karl der Kahle die Seine mit einer befestigten Brücke.
1|Nantes|Nantes|-1.5540,47.2180|b|799-1204||https://www.bcd.bzh/becedia/en/node/64856|Stormed on 24 June 843, when the bishop was killed in his cathedral. From 919 to 936 or 937 the seat of Viking rulers of Brittany.|Am 24. Juni 843 erstürmt, der Bischof starb in seiner Kathedrale. Von 919 bis 936 oder 937 Sitz wikingischer Herrscher der Bretagne.
2|Island of Bièce|Insel Bièce|-1.5450,47.2050|p|853-939|b853|https://www.bcd.bzh/becedia/en/node/64856|Island in the Loire at Nantes, base and market of the Loire Vikings for almost 75 years.|Loireinsel bei Nantes, fast 75 Jahre lang Stützpunkt und Markt der Loire-Wikinger.
1|Noirmoutier|Noirmoutier|-2.2450,47.0010|t|799-1204||||
2|Camp de Péran|Camp de Péran|-2.7700,48.4490|p|905-939|b7:1000|https://www.vsnr.org/wp-content/uploads/2021/11/VSNR_Studies_The-Vikings-In-Brittany.pdf|Burnt ring fort. A coin struck at York between about 905 and 925 dates it to the Viking years of Brittany.|Verbrannter Ringwall. Eine zwischen etwa 905 und 925 in York geprägte Münze weist in die Wikingerzeit der Bretagne.
2|Groix|Groix|-3.4600,47.6380|p|900-939|b7:1000|https://www.bcd.bzh/becedia/en/node/64856|Burial of a chief in his ship, found in 1906.|Grab eines Anführers in seinem Schiff, 1906 entdeckt.
2|Trans|Trans|-1.5870,48.4880|p|938-939|b938|https://www.vsnr.org/wp-content/uploads/2021/11/VSNR_Studies_The-Vikings-In-Brittany.pdf|Last fortress of the Vikings in Brittany, stormed in August 939.|Letzte Festung der Wikinger in der Bretagne, im August 939 erstürmt.
2|Landévennec|Landévennec|-4.2670,48.2930|t|799-1204||https://www.bcd.bzh/becedia/en/node/64856|Vikings destroyed the abbey in 913. The monks fled to Francia.|Wikinger zerstörten die Abtei 913. Die Mönche flohen ins Frankenreich.
0|Paris|Paris|2.3488,48.8534||799-1204||||
1|Rennes|Rennes|-1.6780,48.1130|b|799-1204||||
1|Le Mans|Le Mans|0.1990,48.0090|b|799-1204||Mhistoires/3/histoireNorm3_5.htm|William took the town in 1063 and made his son Robert count of Maine.|Wilhelm nahm die Stadt 1063 ein und machte seinen Sohn Robert zum Grafen von Maine.
1|Angers|Angers|-0.5630,47.4710|b|799-1204||||
1|Tours|Tours|0.6850,47.3940|b|799-1204||||
1|Orléans|Orléans|1.9090,47.9020|b|799-1204||||
1|Chartres|Chartres|1.4880,48.4470|b|799-1204||Mhistoires/2/histoireNorm2_2.htm|Rollo was beaten under its walls in 911. The treaty of Saint-Clair followed.|Vor den Mauern der Stadt wurde Rollo 911 geschlagen. Darauf folgte der Vertrag von Saint-Clair.
1|Poitiers|Poitiers|0.3400,46.5800|b|799-1204||||
1|Bordeaux|Bordeaux|-0.5790,44.8380|b|799-1204||||
2|Beauvais|Beauvais|2.0820,49.4320|b|799-1204||||
2|Amiens|Amiens|2.3010,49.8950|b|799-1204||||
0|London|London|-0.0906,51.5115||799-1204||||
1|Tower of London|Tower von London|-0.0760,51.5081|f|1066-1204||Hcastles|William built the White Tower to hold down the city.|Wilhelm baute den White Tower, um die Stadt zu beherrschen.
1|Winchester|Winchester|-1.3110,51.0630|b|799-1204||Mhistoires/5/histoireNorm5_2.htm|Old royal town and seat of the treasury, where the Domesday Book was written.|Alte Königsstadt und Sitz der Schatzkammer, in der das Domesday Book geschrieben wurde.
1|Canterbury|Canterbury|1.0830,51.2800|b|799-1204||||
1|York|York|-1.0820,53.9590|b|799-1204||Cang11.asp|William had two castles built here in 1068. Danes and English stormed them in 1069, and he laid the north waste.|Wilhelm ließ hier 1068 zwei Burgen bauen. Dänen und Engländer erstürmten sie 1069, und er verwüstete den Norden.
1|Pevensey|Pevensey|0.3330,50.8190|f|1066-1204|d1066|Mhistoires/4/histoireNorm4_3.htm|William landed in the bay at the end of September 1066 and used the old Roman fort.|In der Bucht landete Wilhelm Ende September 1066 und nutzte das alte römische Kastell.
2|Hastings|Hastings|0.5850,50.8560|f|1066-1204|d1066|Mhistoires/4/histoireNorm4_3.htm|William built a castle here before the battle.|Hier baute Wilhelm vor der Schlacht eine Burg.
1|Battle|Battle|0.4870,50.9130|t|1067-1204|f1067|Ebattle-abbey|Abbey on the field of the Battle of Hastings, founded by William.|Abtei auf dem Schlachtfeld von Hastings, von Wilhelm gestiftet.
2|Dover|Dover|1.3210,51.1290|f|1066-1204||Hdover-castle|Harbour castle on the Channel. Henry II had the great keep built. It was ready in 1185.|Hafenburg am Kanal. Heinrich II. ließ den großen Wohnturm bauen, der 1185 bereitstand.
2|Rochester|Rochester|0.5020,51.3900|f|1087-1204|d1087c|Hrochester-castle|Begun by Bishop Gundulf for William Rufus. The tall keep was built from 1127 to 1140.|Begonnen von Bischof Gundulf für Wilhelm Rufus. Der hohe Wohnturm entstand von 1127 bis 1140.
2|Windsor|Windsor|-0.6040,51.4840|f|1070-1204||Hwindsor-castle|First built of wood. Henry II replaced it in stone from 1165 to 1179.|Zuerst aus Holz. Heinrich II. ersetzte sie von 1165 bis 1179 durch Stein.
2|Lewes|Lewes|0.0070,50.8680|t|1078-1204|f1078c|Elewes-priory|First house of the Cluniacs in England, founded by William de Warenne and Gundreda.|Erstes Kloster der Cluniazenser in England, gestiftet von Wilhelm von Warenne und Gundreda.
1|Exeter|Exeter|-3.5300,50.7260|f|1068-1204|d1068|Hexeter|The town rose against William and held out for 18 days. He then built the castle.|Die Stadt erhob sich gegen Wilhelm und hielt 18 Tage stand. Danach baute er die Burg.
2|Colchester|Colchester|0.9030,51.8900|f|1076-1204||Mhistoires/6/histoireNorm6_1.htm|The largest Norman keep, set on the base of a Roman temple.|Der größte normannische Wohnturm, auf dem Unterbau eines römischen Tempels.
1|Norwich|Norwich|1.2960,52.6290|f|1067-1204|b1075|Cang11.asp|In 1075 the wife of the rebel Earl Ralph held the castle until she was granted safe passage. The town became a cathedral city in 1094.|1075 hielt die Frau des aufständischen Grafen Ralph die Burg, bis sie freien Abzug erhielt. 1094 wurde die Stadt Bischofssitz.
2|Ely|Ely|0.2640,52.3990|t|799-1204||||
2|Warwick|Warwick|-1.5850,52.2800|f|1068-1204|f1068|Hwarwick-castle|Founded by William on his march to the north.|Von Wilhelm auf dem Zug nach Norden gegründet.
1|Lincoln|Lincoln|-0.5410,53.2350|f|1068-1204|d1068|Cang11.asp|King Stephen was captured here on 2 February 1141.|Hier wurde König Stephan am 2. Februar 1141 gefangen.
1|Durham|Durham|-1.5760,54.7750|b|995-1204||||
2|Newcastle|Newcastle|-1.6100,54.9690|f|1080-1204|f1080|Hnewcastle-upon-tyne|The New Castle was begun by Robert, son of the Conqueror.|Die neue Burg begann Robert, der Sohn des Eroberers.
2|Richmond|Richmond|-1.7380,54.4020|f|1071-1204|d1070c|Hrichmond-castle|Castle of Alan of Brittany, who fought for William.|Burg Alans von der Bretagne, der für Wilhelm kämpfte.
2|Carlisle|Carlisle|-2.9420,54.8970|f|1092-1204|d1092|Cang11.asp|William Rufus took the town in 1092, built the castle and settled farmers from the south.|Wilhelm Rufus nahm die Stadt 1092, baute die Burg und siedelte Bauern aus dem Süden an.
2|Chester|Chester|-2.8920,53.1870||907-1204||||
2|Shrewsbury|Shrewsbury|-2.7490,52.7110||901-1204||||
2|Hereford|Hereford|-2.7100,52.0540|b|799-1204||||
2|Chepstow|Chepstow|-2.6750,51.6440|f|1067-1204|d7:1100|Mhistoires/5/histoireNorm5_1.htm|Stone castle above the Wye, one of the oldest in Britain, gate to Wales.|Steinburg über dem Wye, eine der ältesten Britanniens, das Tor nach Wales.
2|Cardiff|Cardiff|-3.1810,51.4820|f|1081-1204||Mhistoires/7/histoireNorm7_1.htm|Robert, the last duke before Henry I, died here as a prisoner in 1134.|Hier starb Robert, der Herzog vor Heinrich I., 1134 als Gefangener.
2|Pembroke|Pembroke|-4.9210,51.6770|f|1090-1204|d1090c|Hpembroke-castle|Begun about 1090 on a bend of the river. From here Normans crossed to Ireland.|Um 1090 an einer Flussschleife begonnen. Von hier setzten Normannen nach Irland über.
2|Bristol|Bristol|-2.5880,51.4550|f|1070-1204||Mhistoires/8/histoireNorm8_2.htm|Main base of Empress Matilda and Robert of Gloucester in the civil war from 1139.|Hauptstützpunkt der Kaiserin Matilda und Roberts von Gloucester im Bürgerkrieg ab 1139.
2|Oxford|Oxford|-1.2630,51.7520|f|1071-1204||Mhistoires/8/histoireNorm8_2.htm|Stephen besieged Empress Matilda here in 1142, but she escaped.|Stephan belagerte hier 1142 die Kaiserin Matilda, doch sie entkam.
2|Wallingford|Wallingford|-1.1230,51.6030|f|1067-1204||||
2|Southampton|Southampton|-1.4040,50.9020||840-1204||||
0|Dublin|Dublin|-6.2670,53.3440||841-1204||||
2|Waterford|Waterford|-7.1100,52.2600||914-1204||||
2|Trim|Trim|-6.7900,53.5540|f|1172-1204||https://heritageireland.ie/places-to-visit/trim-castle/|Largest Anglo-Norman castle in Ireland. Hugh de Lacy and his heirs built it over about 30 years.|Größte anglonormannische Burg Irlands. Hugo de Lacy und seine Erben bauten rund 30 Jahre daran.
1|Edinburgh|Edinburgh|-3.1950,55.9490||1070-1204||||
1|Bruges|Brügge|3.2247,51.2093||851-1204||||"""

def link(page):
    if page.startswith('http'):return page
    return PAGES[page[0]]+page[1:].strip()
def places():
    out=[]
    for row in PLACES.splitlines():
        rank,en,de,where,kind,years,date,page,*note=row.split('|')
        lon,lat=map(float,where.split(','));first,last=map(int,years.split('-'))
        base=[int(rank),lon,lat,en,de,'','',{'b':'','x':''}.get(kind,kind),first,last]
        if page:
            url=link(page);dates=[]
            if date:
                kindof,about=date[0],date.endswith('c')
                century=re.match(r'.7:?(\d*)',date)
                # A century is given by its last year.
                if century and not re.fullmatch(r'.\d{3,4}c?',date):dates=[[kindof,int(century[1] or 700),7,0,url]]
                else:dates=[[kindof,int(re.sub(r'\D','',date)),9,int(about),url]]
            base.append([dates,['',0,0,''],SORTS[kind],[*note,url]])
        out.append(base)
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    folder=gallia.root/'public/normandy';folder.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (folder/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB')

if __name__=='__main__':
    listed=places()
    jobs=[]
    for line in PERIODS.splitlines():
        if re.match(r'\d+\|',line):jobs.append([line])
        else:jobs[-1].append(line)
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(gallia.period,jobs))
    prepare()
    land=gallia.COAST.intersection(WINDOW)
    save('map',dict(land=gallia.rings(land.simplify(.012),1000,.0015),periods=[gallia.split(p)[0] for p in done],places=listed))
    save('detail',dict(land=gallia.rings(land.simplify(.0012),10000,.00001)))
