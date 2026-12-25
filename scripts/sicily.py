#!/usr/bin/env python3
"""Build the map of the Normans in southern Italy and Sicily. Needs shapely and numpy.

Usage: python3 scripts/sicily.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson.

It writes public/sicily. The borders in the south are put together from the pieces in data/sicily-regions.txt, whose
owners stand in HELD. Neighbours come from Cliopatria, as in scripts/crusades.py. Towns, castles and churches stand in PLACES.
"""
import collections,json,re
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import shapely
from shapely.geometry import Polygon,box,mapping,shape
from shapely.ops import unary_union
import crusades,empires
from empires import KNOWN,at,rings,source

WINDOW=box(4,30.5,31,47.5)
# Classes: 4 Normans and Kingdom of Sicily, 5 Lombard principalities, 6 Byzantium, 7 Muslim Sicily, 8 duchies on the coast,
# 10 Holy Roman Empire, 11 Papal States.
STATES={'A':('Duchy of Apulia','Herzogtum Apulien',4),'a':('County of Apulia','Grafschaft Apulien',4),'V':('Aversa (Normans)','Aversa (Normannen)',4),'T':('Principality of Taranto','Fürstentum Tarent',4),
        'R':('Principality of Capua','Fürstentum Capua (Normannen)',4),'G':('County of Sicily','Grafschaft Sizilien',4),'K':('Kingdom of Sicily','Königreich Sizilien',4),
        'B':('Benevento','Benevent',5),'S':('Salerno','Salerno',5),'C':('Capua','Capua',5),'Y':('Byzantine Empire','Byzantinisches Reich',6),
        'M':('Emirate of Sicily','Emirat Sizilien',7),'m':('Emirs of Sicily','Emire Siziliens',7),'D':('Naples','Neapel',8),'E':('Gaeta','Gaeta',8),'F':('Amalfi','Amalfi',8),
        'P':('Papal States','Kirchenstaat',11),'H':('Holy Roman Empire','Heiliges Römisches Reich',10)}
SICILY='MES PAL TRA AGR ENN CAT SYR NOT';MAINLAND='CAPI TRO MEL BAR LUC TAR OTR CAN CAM CAS'
# Year of the borders, first and last year for which they are shown, then the pieces of each state.
HELD=f'''1000|999|1029|H:ABR B:MOL,BNP,BEN C:CAP D:NAP,AVE E:GAE F:AMA S:SAL Y:{MAINLAND} M:{SICILY},MAL
1035|1030|1037|H:ABR B:MOL,BNP,BEN C:CAP V:AVE D:NAP E:GAE F:AMA S:SAL Y:{MAINLAND} M:{SICILY},MAL
1040|1038|1041|H:ABR B:MOL,BNP,BEN V:AVE D:NAP S:SAL,CAP,AMA,GAE Y:{MAINLAND},MES,CAT,SYR M:PAL,TRA,AGR,ENN,NOT,MAL
1045|1042|1052|H:ABR B:MOL,BNP,BEN V:AVE D:NAP S:SAL,CAP,AMA,GAE a:MEL,TRO,CAPI,LUC Y:BAR,TAR,OTR,CAN,CAM,CAS m:{SICILY},MAL
1055|1053|1058|H:ABR B:BNP P:BEN V:AVE C:CAP D:NAP E:GAE F:AMA S:SAL a:MEL,TRO,CAPI,LUC,MOL,CAN Y:BAR,TAR,OTR,CAM,CAS m:{SICILY},MAL
1060|1059|1060|H:ABR B:BNP P:BEN R:CAP,AVE D:NAP E:GAE F:AMA S:SAL A:MEL,TRO,CAPI,LUC,MOL,CAN,CAM,CAS Y:BAR,TAR,OTR m:{SICILY},MAL
1066|1061|1070|H:ABR B:BNP P:BEN R:CAP,AVE,GAE D:NAP F:AMA S:SAL A:MEL,TRO,CAPI,LUC,MOL,CAN,CAM,CAS,TAR,MES Y:BAR,OTR m:PAL,TRA,AGR,ENN,CAT,SYR,NOT,MAL
1073|1071|1075|H:ABR B:BNP P:BEN R:CAP,AVE,GAE D:NAP F:AMA S:SAL A:{MAINLAND},MOL G:MES,PAL,CAT m:TRA,AGR,ENN,SYR,NOT,MAL
1078|1076|1080|H:ABR P:BEN R:CAP,AVE,GAE D:NAP A:{MAINLAND},MOL,BNP,SAL,AMA G:MES,PAL,CAT,TRA m:AGR,ENN,SYR,NOT,MAL
1083|1081|1085|H:ABR P:BEN R:CAP,AVE,GAE D:NAP A:{MAINLAND},MOL,BNP,SAL,AMA,ALB G:MES,PAL,CAT,TRA m:AGR,ENN,SYR,NOT,MAL
1088|1086|1090|H:ABR P:BEN R:CAP,AVE,GAE D:NAP A:CAPI,TRO,MEL,BAR,LUC,CAN,CAM,MOL,BNP,SAL,AMA T:TAR,OTR G:CAS,MES,PAL,CAT,TRA,AGR,ENN,SYR m:NOT,MAL
1100|1091|1127|H:ABR P:BEN R:CAP,AVE,GAE D:NAP A:CAPI,TRO,MEL,LUC,CAN,CAM,MOL,BNP,SAL,AMA T:BAR,TAR,OTR G:CAS,{SICILY},MAL
1130|1128|1138|H:ABR P:BEN D:NAP K:CAP,AVE,GAE,{MAINLAND},MOL,BNP,SAL,AMA,{SICILY},MAL
1145|1139|1147|P:BEN K:ABR,NAP,CAP,AVE,GAE,{MAINLAND},MOL,BNP,SAL,AMA,{SICILY},MAL,DJE
1150|1148|1159|P:BEN K:ABR,NAP,CAP,AVE,GAE,{MAINLAND},MOL,BNP,SAL,AMA,{SICILY},MAL,AFR
1175|1160|1193|P:BEN K:ABR,NAP,CAP,AVE,GAE,{MAINLAND},MOL,BNP,SAL,AMA,{SICILY},MAL
1200|1194|1219|P:BEN K:ABR,NAP,CAP,AVE,GAE,{MAINLAND},MOL,BNP,SAL,AMA,{SICILY},MAL
1235|1220|1250|P:BEN K:ABR,NAP,CAP,AVE,GAE,{MAINLAND},MOL,BNP,SAL,AMA,{SICILY},MAL'''
PERIODS=[tuple(map(int,l.split('|')[:3])) for l in HELD.splitlines()]
# Lands across the sea, drawn by hand: Albania 1081-1085, Djerba, and the coast of Africa from Tripoli to Susa.
ABROAD={'ALB':'19,40.2 19.7,40.1 20.4,40.25 21.1,40.3 21.45,40.55 21.2,40.8 20.5,40.95 20.2,41.3 19.9,41.6 19.2,41.6',
        'DJE':'10.65,33.62 11.1,33.62 11.15,33.95 10.65,33.95',
        'AFR':'10.3,36.1 10.25,35.8 10.4,35.4 10.45,35 10.25,34.5 9.85,34.1 9.95,33.7 10.5,33.35 11.1,32.95 12,32.55 13.2,32.6 13.6,32.6 13.6,33.2 12,33.4 11.4,34 11.3,35.6 10.9,36.1'}
NEIGHBOURS={'Zirid Dynasty':('Zirids','Ziriden',0),'Hammadid Dynasty':('Hammadids','Hammadiden',0),'Hafsids':('Hafsids','Hafsiden',0),'Hafsid Dynasty':('Hafsids','Hafsiden',0),
            'Almohad Caliphate':('Almohads','Almohaden',0),'Almohad Dynasty':('Almohads','Almohaden',0),'Republic of Venice':('Venice','Venedig',0)}
# Lands that the source lists on their own and that belonged to a larger realm, and older states of the south, which HELD replaces.
JOINED=[(r'Kingdom of (Arles|Burgundy|Bohemia|Italy|Germany)|Holy Roman Empire Minor States|House of (Ascania|Wittelsbach|Luxembourg|Habsburg)|Duchy of (Bavaria|Spoleto)|March of Tuscany|County of Savoy|Dauphiné|Patriarchate of Aquileia|Margraviate of .*','Holy Roman Empire'),
        (r'Angevins|Duchy of (Aquitaine|Burgundy)|County of (?!Savoy).*|Capetian House of Anjou','Kingdom of France')]
SOUTH=r'Emirate of Sicily|Duchy of (Benevento|Naples|Amalfi|Gaeta)|Principality of (Salerno|Capua|Benevento|Taranto)|Norman Italy|Kingdom of Sicily'

def regions():
    found=collections.defaultdict(list)
    for line in (crusades.root/'data/sicily-regions.txt').read_text().splitlines():
        if line[0]!='#':
            name,outline=line.split('|');found[name].append(Polygon([at(p) for p in outline.split()]))
    return {k:shapely.make_valid(unary_union(v)) for k,v in found.items()}|{k:Polygon(crusades.rounded(np.array([at(p) for p in v.split()]))) for k,v in ABROAD.items()}

def prepare():
    """Cut the land for this map and put the states of the south among those of the source."""
    empires.prepare()
    empires.LAND=unary_union([shape(f['geometry']).buffer(0).intersection(box(2,28.5,33,49.5)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    crusades.WINDOW=WINDOW;crusades.STATES=crusades.FILL='';crusades.CRUSADERS=set();crusades.PROVINCES='1115|1188|Oultrejordain|Oultrejordain|35.75,30.8'
    pieces=regions();mine,taken={},{}
    for line in HELD.splitlines():
        year,_,_,text=line.split('|')
        states=[(s,re.split('[ ,]',names)) for s,names in re.findall(r'(\w):(.*?)(?= \w:|$)',text)]
        assert len(sum((n for _,n in states),[]))==len(set(sum((n for _,n in states),[]))),year
        assert set(pieces)-set(ABROAD)<=set(sum((n for _,n in states),[])),(year,set(pieces)-set(sum((n for _,n in states),[])))
        taken[int(year)]=unary_union([pieces[n] for _,names in states for n in names])
        for s,names in states:empires.FEATURES.append((dict(Name='south '+s,FromYear=int(year),ToYear=int(year)),mapping(unary_union([pieces[n].buffer(.002) for n in names]))))
    own={'south '+s:label for s,label in STATES.items()}
    crusades.OWN=own|{'Holy Roman Empire':STATES['H'],'Papal States':STATES['P'],'Byzantine Empire':STATES['Y']}
    KNOWN.update(NEIGHBOURS)
    # Borders of the south keep their detail, those of the source are smoothed as before.
    south=unary_union(list(pieces.values())).buffer(.05);shapely.prepare(south)
    smooth=crusades.smooth
    crusades.smooth=lambda line:line.simplify(.004) if south.contains(line.interpolate(.5,normalized=True)) else smooth(line)
    crusades.rings=lambda area,within,unit,least:rings(area,.006 if south.intersects(area.representative_point()) or area.intersects(south) and area.area<12 else .03,unit,max(least,.003))
    before=crusades.neighbour
    def neighbour(name,area,year):
        if name.startswith('south '):return [(name,area)]
        if re.fullmatch(SOUTH,name):return []
        # Without the slivers along the coast where the borders of the source run a little differently.
        area=unary_union([p for p in empires.parts(area.difference(taken[year].buffer(.03)),'Polygon') if p.area>.02])
        for pattern,realm in JOINED:
            if re.fullmatch(pattern,name):return [(realm,area)]
        return before(name,area,year)
    crusades.neighbour=neighbour

# Where the facts on a place come from: an article of the Treccani encyclopedias with the letter of the work, or a page.
WORKS={'A':"Enciclopedia-dell'-Arte-Medievale",'E':'Enciclopedia-Italiana','D':'Dizionario-Biografico','F':'Federiciana'}
def page(text):return text if text.startswith('https') else 'https://www.treccani.it/enciclopedia/{}_({})/'.format(text[:-2],WORKS[text[-1]])
# rank | English | German | today's name | in German | position | kind | years | source | note in English and German
# Kinds: c seat of a ruler, f castle or fortress, t cathedral or monastery, none for other towns.
PLACES='''0|Palermo||||13.3535,38.1110|c|1072-1250|ruggero-ii-re-di-sicilia:D|Taken in January 1072 after a siege of five months. Capital of the counts from 1112 and of the kingdom from 1130, with a large Muslim and Greek population.|Im Januar 1072 nach fünf Monaten Belagerung eingenommen. Ab 1112 Hauptstadt der Grafen und ab 1130 des Königreichs, mit vielen muslimischen und griechischen Einwohnern.
0|Palermo||||13.3535,38.1110|c|999-1071|palermo:A|Seat of the emirs of Sicily and one of the great cities of the Muslim Mediterranean.|Sitz der Emire Siziliens und eine der großen Städte des muslimischen Mittelmeers.
0|Salerno||||14.7600,40.6800|c|999-1127|salerno:A|Capital of the last great Lombard prince and from 1076 of Robert Guiscard. Its cathedral was consecrated in 1084, and its physicians were famous across Europe.|Hauptstadt des letzten großen langobardischen Fürsten und ab 1076 Robert Guiskards. Der Dom wurde 1084 geweiht, und die Ärzte der Stadt waren in ganz Europa berühmt.
0|Salerno||||14.7600,40.6800||1128-1250|salerno:A|Capital of the last great Lombard prince and from 1076 of Robert Guiscard. Its cathedral was consecrated in 1084, and its physicians were famous across Europe.|Hauptstadt des letzten großen langobardischen Fürsten und ab 1076 Robert Guiskards. Der Dom wurde 1084 geweiht, und die Ärzte der Stadt waren in ganz Europa berühmt.
0|Bari||||16.8700,41.1300|c|999-1070|melo-da-bari:D|Seat of the Byzantine governor, the catepan. Melo led a revolt here in 1009.|Sitz des byzantinischen Statthalters, des Katepans. Melo führte hier 1009 einen Aufstand an.
0|Bari||||16.8700,41.1300||1071-1250|bari:A|The last Byzantine city of Italy, taken by Robert Guiscard in 1071. William I destroyed it in 1156 after a revolt and spared the church of St Nicholas.|Die letzte byzantinische Stadt Italiens, 1071 von Robert Guiskard eingenommen. Wilhelm I. zerstörte sie 1156 nach einem Aufstand und schonte die Kirche des heiligen Nikolaus.
0|Naples|Neapel|Napoli||14.2550,40.8480|c|999-1139|rainulfo-drengot:D|Seat of a duke. Naples submitted to Roger II only in 1139.|Sitz eines Herzogs. Erst 1139 unterwarf sich Neapel Roger II.
0|Naples|Neapel|Napoli||14.2550,40.8480||1140-1250|studio-di-napoli:F|Frederick II founded the university in 1224, the first one set up by a ruler, to train officials for his kingdom.|Friedrich II. gründete 1224 die Universität, die erste Gründung durch einen Herrscher, um Beamte für sein Königreich auszubilden.
0|Messina||||15.5540,38.1930||999-1250|messina:A|The gate of Sicily, taken in May 1061. Port of the crusaders, where Richard of England and Philip of France wintered in 1190. The new cathedral was consecrated in 1197.|Das Tor Siziliens, im Mai 1061 eingenommen. Hafen der Kreuzfahrer, in dem Richard von England und Philipp von Frankreich 1190 überwinterten. Der neue Dom wurde 1197 geweiht.
0|Melfi||||15.6530,40.9960|c|1041-1080|melfi:A|First seat of the Normans in Apulia. Twelve chiefs divided the land in 1042, the pope made Robert Guiscard a duke here in 1059, and Frederick II issued his laws here in 1231.|Der erste Sitz der Normannen in Apulien. Zwölf Anführer teilten 1042 das Land auf, 1059 machte der Papst hier Robert Guiskard zum Herzog, und 1231 erließ Friedrich II. hier seine Gesetze.
0|Melfi||||15.6530,40.9960||1081-1250|melfi:A|First seat of the Normans in Apulia. Twelve chiefs divided the land in 1042, the pope made Robert Guiscard a duke here in 1059, and Frederick II issued his laws here in 1231.|Der erste Sitz der Normannen in Apulien. Zwölf Anführer teilten 1042 das Land auf, 1059 machte der Papst hier Robert Guiskard zum Herzog, und 1231 erließ Friedrich II. hier seine Gesetze.
0|Capua||||14.2130,41.1070|c|999-1156|capua:A|Seat of Lombard princes and from 1058 to 1062 won by the Normans of Aversa. Frederick II built his gate with ancient and new statues at the bridge from 1233 to 1240.|Sitz langobardischer Fürsten, von 1058 bis 1062 von den Normannen aus Aversa erobert. An der Brücke baute Friedrich II. von 1233 bis 1240 sein Tor mit antiken und neuen Statuen.
0|Capua||||14.2130,41.1070||1157-1250|capua:A|Seat of Lombard princes and from 1058 to 1062 won by the Normans of Aversa. Frederick II built his gate with ancient and new statues at the bridge from 1233 to 1240.|Sitz langobardischer Fürsten, von 1058 bis 1062 von den Normannen aus Aversa erobert. An der Brücke baute Friedrich II. von 1233 bis 1240 sein Tor mit antiken und neuen Statuen.
0|Benevento|Benevent|||14.7810,41.1300|c|999-1077|benevento:A|Old seat of the Lombard princes. The town gave itself to the pope in 1051 and remained papal inside the kingdom.|Alter Sitz der langobardischen Fürsten. 1051 gab sich die Stadt dem Papst und blieb mitten im Königreich päpstlich.
0|Benevento|Benevent|||14.7810,41.1300||1078-1250|benevento:A|Old seat of the Lombard princes. The town gave itself to the pope in 1051 and remained papal inside the kingdom.|Alter Sitz der langobardischen Fürsten. 1051 gab sich die Stadt dem Papst und blieb mitten im Königreich päpstlich.
1|Aversa||||14.2070,40.9730|c|1030-1062|aversa:A|The first land of the Normans in Italy, given to Rainulf Drengot by the duke of Naples in 1030.|Das erste Land der Normannen in Italien, 1030 vom Herzog von Neapel an Rainulf Drengot gegeben.
1|Aversa||||14.2070,40.9730||1063-1250|aversa:A|The first land of the Normans in Italy, given to Rainulf Drengot by the duke of Naples in 1030.|Das erste Land der Normannen in Italien, 1030 vom Herzog von Neapel an Rainulf Drengot gegeben.
1|Mileto||||16.0670,38.6080|c|1059-1111|ruggero-i-conte-di-sicilia-e-calabria:D|Main seat of Count Roger I. He married Judith of Évreux here in 1061 and died here in 1101. Roger II was born here in 1095.|Hauptsitz Graf Rogers I. Hier heiratete er 1061 Judith von Évreux, und hier starb er 1101. Roger II. kam 1095 hier zur Welt.
1|Mileto||||16.0670,38.6080||1112-1250|ruggero-i-conte-di-sicilia-e-calabria:D|Main seat of Count Roger I. He married Judith of Évreux here in 1061 and died here in 1101. Roger II was born here in 1095.|Hauptsitz Graf Rogers I. Hier heiratete er 1061 Judith von Évreux, und hier starb er 1101. Roger II. kam 1095 hier zur Welt.
1|Troina||||14.5970,37.7850|c|1063-1090|ruggero-i-conte-di-sicilia-e-calabria:D|Base of Count Roger I in the mountains of Sicily and first Latin bishopric of the island in 1080. Here he met Pope Urban II in 1088.|Stützpunkt Graf Rogers I. in den Bergen Siziliens und 1080 das erste lateinische Bistum der Insel. 1088 traf er hier Papst Urban II.
1|Troina||||14.5970,37.7850||1091-1250|ruggero-i-conte-di-sicilia-e-calabria:D|Base of Count Roger I in the mountains of Sicily and first Latin bishopric of the island in 1080. Here he met Pope Urban II in 1088.|Stützpunkt Graf Rogers I. in den Bergen Siziliens und 1080 das erste lateinische Bistum der Insel. 1088 traf er hier Papst Urban II.
1|Amalfi||||14.6020,40.6340|c|999-1130|amalfi:A|A trading town with houses as far as Constantinople. Robert Guiscard protected it from 1073, and Roger II took its last freedom in 1131.|Eine Handelsstadt mit Niederlassungen bis Konstantinopel. Robert Guiskard nahm sie 1073 unter seinen Schutz, und Roger II. nahm ihr 1131 die letzte Freiheit.
1|Amalfi||||14.6020,40.6340||1131-1250|ruggero-ii-re-di-sicilia:D|Fleets from Pisa plundered the town in the war against Roger II, in 1135.|Flotten aus Pisa plünderten die Stadt 1135 im Krieg gegen Roger II.
1|Gaeta||||13.5720,41.2110|c|999-1140|gaeta:A|Seat of a duke. The princes of Capua took it over from the 1060s. The cathedral was consecrated in 1106.|Sitz eines Herzogs. Seit den 1060er Jahren gehörte es den Fürsten von Capua. Der Dom wurde 1106 geweiht.
1|Gaeta||||13.5720,41.2110|f|1141-1250|gaeta:A|Papal troops tore down the castle in 1229. Frederick II took the town back in 1233 and built the castle anew, larger than before.|Päpstliche Truppen rissen die Burg 1229 nieder. Friedrich II. gewann die Stadt 1233 zurück und baute die Burg größer wieder auf.
1|Taranto|Tarent|||17.2300,40.4750|c|1086-1250|boemondo-i:D|Centre of the lands that Bohemond, son of Robert Guiscard, won from his brother Roger Borsa in 1086. They became a principality.|Mittelpunkt der Länder, die Bohemund, Sohn Robert Guiskards, 1086 seinem Bruder Roger Borsa abgewann. Aus ihnen wurde ein Fürstentum.
1|Taranto|Tarent|||17.2300,40.4750||999-1085|argiro:D|A Byzantine port that Normans and Byzantines fought over from the 1040s.|Ein byzantinischer Hafen, um den Normannen und Byzantiner seit den 1040er Jahren kämpften.
1|Brindisi||||17.9460,40.6380||999-1250|brindisi:A|Port for the Holy Land. William I beat the Byzantines here in 1156, and Frederick II sailed from here on his crusade in 1228. He also built the castle.|Hafen für das Heilige Land. Wilhelm I. schlug hier 1156 die Byzantiner, und Friedrich II. brach von hier 1228 zu seinem Kreuzzug auf. Er baute auch die Burg.
1|Otranto||||18.4900,40.1470||999-1250|otranto:A|Norman from 1068 and port for the crossing to Albania. The floor of the cathedral is one great mosaic of 1163 to 1165, made by the priest Pantaleone.|Ab 1068 normannisch und Hafen für die Überfahrt nach Albanien. Der Boden des Doms ist ein einziges großes Mosaik von 1163 bis 1165, geschaffen vom Priester Pantaleone.
1|Trani||||16.4180,41.2800||999-1250|trani:A|A rich port. The cathedral by the sea was begun for St Nicholas the Pilgrim, who died here in 1094. Frederick II built the castle, finished in 1249.|Ein reicher Hafen. Der Dom am Meer wurde für den heiligen Nikolaus den Pilger begonnen, der hier 1094 starb. Friedrich II. baute die Burg, die 1249 fertig war.
1|Reggio|Reggio|Reggio di Calabria||15.6480,38.1100||999-1250|ruggero-i-conte-di-sicilia-e-calabria:D|Last great Byzantine town of Calabria. It fell to Robert Guiscard and Roger in 1059, and the way to Sicily lay open.|Die letzte große byzantinische Stadt Kalabriens. Sie fiel 1059 an Robert Guiskard und Roger, und der Weg nach Sizilien war frei.
1|Catania||||15.0870,37.5020||999-1250|catania:A|Seat of the emir Ibn al-Thumna, who called the Normans to Sicily. Bishopric from 1091. The earthquake of 1169 killed about 15,000 people.|Sitz des Emirs Ibn al-Thumna, der die Normannen nach Sizilien rief. Bistum ab 1091. Das Erdbeben von 1169 tötete rund 15.000 Menschen.
1|Syracuse|Syrakus|Siracusa||15.2930,37.0600||999-1250|siracusa:A|Held by the Byzantines again from 1038 to 1040 and Norman from 1085 or 1086. The cathedral stands in a Greek temple.|Von 1038 bis 1040 noch einmal byzantinisch und ab 1085 oder 1086 normannisch. Der Dom steht in einem griechischen Tempel.
1|Agrigento (Girgenti)|Agrigent (Girgenti)|||13.5760,37.3110||999-1250|agrigento:A|Taken in 1086. Count Roger founded the bishopric and built a castle.|1086 eingenommen. Graf Roger gründete das Bistum und baute eine Burg.
1|Enna (Castrogiovanni)||||14.2860,37.5660|f|999-1250|enna:E|The strongest fortress of Muslim Sicily. Its lord Ibn Hammud gave it up in 1087 and became a Christian. Frederick II often stayed here.|Die stärkste Festung des muslimischen Siziliens. Ihr Herr Ibn Hammud übergab sie 1087 und wurde Christ. Friedrich II. hielt sich oft hier auf.
1|Trapani||||12.5080,38.0170||999-1250|ruggero-i-conte-di-sicilia-e-calabria:D|Taken in 1077.|1077 eingenommen.
1|Mazara||Mazara del Vallo||12.5880,37.6520||999-1250|mazara:E|Here the Muslim conquest had begun in 827. It gave itself to the Normans in 1072. Count Roger founded the cathedral in 1075.|Hier hatte 827 die muslimische Eroberung begonnen. 1072 ergab es sich den Normannen. Graf Roger gründete 1075 den Dom.
1|Foggia||||15.5440,41.4620|c|1223-1250|foggia:F|Frederick II built a palace here in 1223 and preferred the plain of Apulia to all other lands. Only an arch of the palace remains.|Friedrich II. baute hier 1223 einen Palast und zog die Ebene Apuliens allen anderen Ländern vor. Vom Palast blieb nur ein Bogen.
1|Lucera||||15.3370,41.5070|f|1223-1250|saraceni-di-sicilia:F|Frederick II moved the rebellious Muslims of Sicily here from the 1220s. They kept their faith and served as his guard. His palace stood by 1240.|Friedrich II. siedelte die aufständischen Muslime Siziliens seit den 1220er Jahren hierher um. Sie behielten ihren Glauben und dienten ihm als Garde. Um 1240 stand sein Palast.
1|Cefalù||||14.0230,38.0400|t|1131-1250|cefalu:A|The cathedral that Roger II founded in 1131, meant as his burial church. The mosaic of Christ in the apse dates from 1148.|Der Dom, den Roger II. 1131 gründete und als Grabkirche vorsah. Das Mosaik mit Christus in der Apsis stammt von 1148.
1|Monreale||||13.2920,38.0820|t|1174-1250|monreale:A|William II founded the abbey in 1174. Golden mosaics cover the walls of the church, and more than 200 columns stand in the cloister.|Wilhelm II. gründete die Abtei 1174. Goldene Mosaiken bedecken die Wände der Kirche, und im Kreuzgang stehen über 200 Säulen.
1|Montecassino||||13.8140,41.4900|t|999-1250|montecassino:E|Mother house of the Benedictines. Under Abbot Desiderius, a friend of the Normans, a new church was consecrated in 1071.|Das Mutterkloster der Benediktiner. Unter Abt Desiderius, einem Freund der Normannen, wurde 1071 eine neue Kirche geweiht.
1|Venosa||||15.8260,40.9690|t|1046-1250|venosa:E|The abbey of the Holy Trinity, founded in 1046 and consecrated in 1059. Robert Guiscard and his brothers are buried here. The great second church was never finished.|Die Abtei der Heiligen Dreifaltigkeit, 1046 gegründet und 1059 geweiht. Hier liegen Robert Guiskard und seine Brüder. Die große zweite Kirche wurde nie vollendet.
1|Monte Sant'Angelo|Monte Sant’Angelo|||15.9550,41.7080|t|999-1250|monte-sant-angelo:A|Cave church of the Archangel Michael and goal of Norman pilgrims. Its bronze doors came from Constantinople in 1076.|Höhlenkirche des Erzengels Michael und Ziel normannischer Pilger. Ihre Bronzetüren kamen 1076 aus Konstantinopel.
1|Castel del Monte||||16.2710,41.0850|f|1240-1250|castel-del-monte:F|The eight-sided castle of Frederick II, first recorded in January 1240. What he meant it for is still debated.|Die achteckige Burg Friedrichs II., im Januar 1240 erstmals erwähnt. Wozu er sie bestimmte, ist bis heute umstritten.
1|Tripoli|Tripolis|||13.1870,32.8950||999-1145|ruggero-ii-re-di-sicilia:D|A port under local lords.|Ein Hafen unter örtlichen Herren.
1|Tripoli|Tripolis|||13.1870,32.8950|f|1146-1158|ruggero-ii-re-di-sicilia:D|Taken by the fleet of Roger II in June 1146. Sicily lost it around 1158.|Im Juni 1146 von der Flotte Rogers II. eingenommen. Um 1158 verlor Sizilien die Stadt.
1|Mahdia|Mahdia|||11.0620,35.5050|c|999-1147|ruggero-ii-re-di-sicilia:D|Seat of the Zirid emirs. A first Sicilian attack failed in 1123.|Sitz der Emire aus dem Haus der Ziriden. Ein erster sizilianischer Angriff scheiterte 1123.
1|Mahdia|Mahdia|||11.0620,35.5050|f|1148-1160|guglielmo-i-d-altavilla-re-di-sicilia:D|Taken by George of Antioch on 22 June 1148. The Almohads won it in January 1160, the end of Sicilian rule in Africa.|Von Georg von Antiochia am 22. Juni 1148 eingenommen. Im Januar 1160 eroberten es die Almohaden, das Ende der sizilianischen Herrschaft in Afrika.
1|Durazzo||Durrës||19.4500,41.3130||999-1250|durazzo:E|The gate to the road to Constantinople. Robert Guiscard beat the emperor here in October 1081 and took the town in February 1082.|Das Tor zur Straße nach Konstantinopel. Robert Guiskard schlug hier im Oktober 1081 den Kaiser und nahm die Stadt im Februar 1082.
1|Rome|Rom|||12.4800,41.9000|c|999-1250|roberto-guiscardo:E|In 1084 Robert Guiscard freed Pope Gregory VII from the castle of Sant'Angelo, and his army burnt parts of the city.|1084 befreite Robert Guiskard Papst Gregor VII. aus der Engelsburg, und sein Heer brannte Teile der Stadt nieder.
1|Corfu|Korfu|||19.9200,39.6200|f|1081-1250|ruggero-ii-re-di-sicilia:D|Taken by Robert Guiscard in 1081 and by the fleet of Roger II in 1147. The Byzantines won it back in 1149 after a long siege.|1081 von Robert Guiskard und 1147 von der Flotte Rogers II. genommen. 1149 gewannen es die Byzantiner nach langer Belagerung zurück.
1|Constantinople|Konstantinopel|Istanbul||28.9700,41.0100|c|999-1250|ruggero-ii-re-di-sicilia:D|In 1149 a Sicilian fleet appeared before the city and shot arrows at the palace.|1149 erschien eine sizilianische Flotte vor der Stadt und schoss Pfeile auf den Palast.
1|Thessalonica|Thessalonike|||22.9500,40.6400||999-1250|salonicco:E|Second city of Byzantium. The army of William II took and plundered it in August 1185.|Die zweite Stadt von Byzanz. Das Heer Wilhelms II. nahm und plünderte sie im August 1185.
2|Lecce||||18.1720,40.3520||999-1250|lecce:E|Seat of Norman counts. Tancred of Lecce built the church of Saints Nicholas and Cataldus in 1180 and became king in 1190.|Sitz normannischer Grafen. Tankred von Lecce baute 1180 die Kirche der Heiligen Nikolaus und Cataldus und wurde 1190 König.
2|Barletta||||16.2830,41.3190||1050-1250|barletta:A|Grew when Cannae was destroyed in 1083 and Bari in 1156. A port for the Holy Land.|Wuchs, als 1083 Cannae und 1156 Bari zerstört wurden. Ein Hafen für das Heilige Land.
2|Canosa||Canosa di Puglia||16.0670,41.2230|t|1101-1250|canosa-di-puglia:E|The cathedral was consecrated in 1101. Beside it stands the domed tomb of Bohemond, prince of Antioch.|Der Dom wurde 1101 geweiht. Neben ihm steht das Kuppelgrab Bohemunds, des Fürsten von Antiochia.
2|Bitonto||||16.6900,41.1080|t|1175-1250|bitonto:E|The cathedral was built from 1175 to 1200 and follows St Nicholas in Bari.|Der Dom wurde von 1175 bis 1200 gebaut und folgt St. Nikolaus in Bari.
2|Acerenza||||15.9400,40.7960|t|1080-1250|acerenza:A|A hill fortress, Norman from 1061. Its cathedral was begun around 1080.|Eine Bergfestung, ab 1061 normannisch. Ihr Dom wurde um 1080 begonnen.
2|Matera||||16.6100,40.6660||999-1250|matera:A|Norman from 1061. The cathedral was built from about 1223 to 1270.|Ab 1061 normannisch. Der Dom entstand von etwa 1223 bis 1270.
2|Troia||||15.3100,41.3600||1019-1250|melo-da-bari:D|Fortress of the catepan Basil Boioannes, who settled Normans here after his victory over Melo.|Festung des Katepans Basileios Boioannes, der hier nach seinem Sieg über Melo Normannen ansiedelte.
2|Ariano||Ariano Irpino||15.0890,41.1530|c|1140-1250|assise-di-ariano:F|Here Roger II is thought to have proclaimed the laws of his kingdom in 1140.|Hier soll Roger II. 1140 die Gesetze seines Königreichs verkündet haben.
2|Civitate (battle, 1053)|Civitate (Schlacht 1053)|San Paolo di Civitate||15.2630,41.7600|f|1053-1250|argiro:D|On 18 June 1053 the Normans beat the army of Pope Leo IX and took him prisoner.|Am 18. Juni 1053 schlugen die Normannen das Heer Papst Leos IX. und nahmen ihn gefangen.
2|Cannae (battle, 1018)|Cannae (Schlacht 1018)|Canne della Battaglia||16.1520,41.2960|f|1018-1083|melo-da-bari:D|On the Ofanto the Byzantines crushed Melo and his Normans in October 1018. Robert Guiscard destroyed the town in 1083.|Am Ofanto schlugen die Byzantiner im Oktober 1018 Melo und seine Normannen vernichtend. Robert Guiskard zerstörte die Stadt 1083.
2|Conversano||||17.1140,40.9690|f|1054-1250|ruggero-ii-re-di-sicilia:D|Seat of powerful Norman counts, often in revolt against the dukes and kings.|Sitz mächtiger normannischer Grafen, die sich oft gegen Herzöge und Könige auflehnten.
2|Bovino||||15.3420,41.2510|f|1045-1250|drogone-d-altavilla:D|Taken by Drogo of Hauteville in 1045.|1045 von Drogo von Hauteville eingenommen.
2|Sant'Angelo in Formis|Sant’Angelo in Formis|||14.2590,41.1180|t|1072-1250|sant-angelo-in-formis:A|Richard I of Capua gave the church to Montecassino in 1072. Abbot Desiderius built it anew and had it painted.|Richard I. von Capua schenkte die Kirche 1072 Montecassino. Abt Desiderius baute sie neu und ließ sie ausmalen.
2|Ravello||||14.6120,40.6490|t|1086-1250|ravello:E|Rich merchants gave the cathedral its bronze doors in 1179, made by Barisanus of Trani.|Reiche Kaufleute schenkten dem Dom 1179 die Bronzetüren des Barisanus von Trani.
2|Chieti||||14.1670,42.3510||999-1250|chieti:E|Taken by the Normans in 1078. The rest of the Abruzzo followed from 1140.|1078 von den Normannen genommen. Die übrigen Abruzzen folgten ab 1140.
2|Cosenza||||16.2540,39.2880|f|999-1250|cosenza:A|The castle was rebuilt around 1132 and under Frederick II. He gave the cathedral a golden cross in 1222.|Die Burg wurde um 1132 und unter Friedrich II. neu gebaut. Dem Dom schenkte er 1222 ein goldenes Kreuz.
2|San Marco Argentano||||16.1240,39.5560|f|1050-1250|san-marco-argentano:E|The Normans built the round tower, 22 metres high. The castle around it has vanished.|Die Normannen bauten den runden Turm von 22 Metern Höhe. Die Burg um ihn ist verschwunden.
2|Rossano||||16.6340,39.5760||999-1250|rossano:E|Centre of Greek monks and scribes. The monastery of the Patirion nearby was founded between 1101 and 1105.|Zentrum griechischer Mönche und Schreiber. Das nahe Kloster Patirion entstand zwischen 1101 und 1105.
2|Santa Severina||||16.9130,39.1480|f|1074-1250|santa-severina:E|Fell in 1073 or 1074 after a long siege. The Normans built the castle.|Fiel 1073 oder 1074 nach langer Belagerung. Die Normannen bauten die Burg.
2|Serra San Bruno||||16.3200,38.5640|t|1091-1250|serra-san-bruno:E|Count Roger gave Bruno of Cologne, founder of the Carthusians, land for a hermitage. Bruno died here in 1101.|Graf Roger gab Bruno von Köln, dem Gründer der Kartäuser, Land für eine Einsiedelei. Bruno starb hier 1101.
2|Stilo||||16.4680,38.4790|t|999-1250|https://cultura.gov.it/luogo/la-cattolica|The Cattolica, a small Greek church with five domes, built by monks from the east around the year 1000.|Die Cattolica, eine kleine griechische Kirche mit fünf Kuppeln, um das Jahr 1000 von Mönchen aus dem Osten erbaut.
2|Rometta||||15.4140,38.1710|f|999-1250|ruggero-i-conte-di-sicilia-e-calabria:D|The first fortress after Messina to open its gates, in 1061.|Nach Messina öffnete 1061 als erste diese Festung ihre Tore.
2|Cerami (battle, 1063)|Cerami (Schlacht 1063)|||14.5070,37.8100|f|1063-1250|ruggero-i-conte-di-sicilia-e-calabria:D|A few hundred knights of Count Roger beat a much larger army from Sicily and Africa in the summer of 1063.|Einige Hundert Ritter Graf Rogers schlugen im Sommer 1063 ein viel größeres Heer aus Sizilien und Afrika.
2|Taormina||||15.2870,37.8520|f|999-1250|taormina:E|Besieged and taken in 1079.|1079 belagert und eingenommen.
2|Paternò||||14.8960,37.5690|f|1072-1250|https://fondoambiente.it/luoghi/castello-normanno-paterno|Built by Count Roger I in 1072 to guard the valley of the Simeto.|1072 von Graf Roger I. gebaut, um das Tal des Simeto zu sichern.
2|Adrano||||14.8330,37.6620|f|1072-1250|https://fondoambiente.it/luoghi/castello-normanno-adrano|The tower is traditionally credited to Count Roger I, who took the town around 1070.|Der Wohnturm gilt als Werk Graf Rogers I., der die Stadt um 1070 einnahm.
2|Butera||||14.1840,37.1900|f|999-1250|ruggero-i-conte-di-sicilia-e-calabria:D|One of the last Muslim fortresses, taken in 1088.|Eine der letzten muslimischen Festungen, 1088 eingenommen.
2|Noto||Noto Antica||15.0250,36.9440|f|999-1250|ruggero-i-conte-di-sicilia-e-calabria:D|The last Muslim town of Sicily. It submitted in 1091 and ended thirty years of war.|Die letzte muslimische Stadt Siziliens. Sie ergab sich 1091 und beendete dreißig Jahre Krieg.
2|Caccamo||||13.6650,37.9350|f|1150-1250|matteo-bonello:D|Castle of Matthew Bonello, who murdered the minister Maio of Bari in 1160 and led the revolt against William I.|Burg des Matthäus Bonello, der 1160 den Minister Maio von Bari ermordete und den Aufstand gegen Wilhelm I. anführte.
2|Erice||||12.5920,38.0350|f|1100-1250|https://www.italia.it/it/sicilia/cosa-fare/castelli-occidentali-tra-palermo-e-trapani|A Norman castle of the 12th century on the remains of the temple of Venus.|Eine normannische Burg des 12. Jahrhunderts auf den Resten des Venustempels.
2|Maniace||||14.8590,37.8630|t|1174-1250|https://bronteinsieme.it/BrIns_en/2st_en/per_nor_en.html|Abbey founded by William II and his mother Margaret of Navarre in 1174, named after the Byzantine general of 1040.|Abtei, 1174 von Wilhelm II. und seiner Mutter Margarete von Navarra gegründet und nach dem byzantinischen Feldherrn von 1040 benannt.
2|Agrò (Saints Peter and Paul)|Agrò (Peter und Paul)|Casalvecchio Siculo||15.3150,37.9530|t|1116-1250|messina:A|A Greek monastery church of 1116, renewed in 1172 after the earthquake, with patterns of coloured stone like Arab buildings.|Eine griechische Klosterkirche von 1116, nach dem Erdbeben 1172 erneuert, mit Mustern aus farbigem Stein wie an arabischen Bauten.
2|Malta (Mdina)||||14.4030,35.8860|f|999-1250|malta:E|Count Roger landed in 1091 and ended Muslim rule. Many Muslims stayed and kept their Arabic speech.|Graf Roger landete 1091 und beendete die muslimische Herrschaft. Viele Muslime blieben und behielten ihre arabische Sprache.
2|Djerba|Dscherba|||10.8580,33.8750|f|1135-1160|ruggero-ii-re-di-sicilia:D|The first land in Africa that Roger II conquered, in 1135.|Das erste Land in Afrika, das Roger II. eroberte, im Jahr 1135.
2|Sfax||||10.7620,34.7350|f|1148-1156|ruggero-ii-re-di-sicilia:D|Taken on 12 July 1148 and lost in a revolt in 1156.|Am 12. Juli 1148 eingenommen und 1156 durch einen Aufstand verloren.
2|Susa|Sousse|Sousse||10.6380,35.8260|f|1148-1159|ruggero-ii-re-di-sicilia:D|Taken on 1 July 1148.|Am 1. Juli 1148 eingenommen.
2|Bona||Annaba||7.7600,36.9000|f|1153-1160|ruggero-ii-re-di-sicilia:D|Taken by the fleet of Roger II in 1153, his last conquest.|1153 von der Flotte Rogers II. eingenommen, seine letzte Eroberung.
2|Thebes|Theben|||23.3170,38.3200||999-1250|ruggero-ii-re-di-sicilia:D|Plundered by George of Antioch in 1147. The silk weavers were taken to Palermo.|1147 von Georg von Antiochia geplündert. Die Seidenweber wurden nach Palermo gebracht.
2|Avlona||Vlorë|Vlora|19.4870,40.4650||999-1250|roberto-guiscardo:E|Landing place of Robert Guiscard in 1081.|Landeplatz Robert Guiskards im Jahr 1081.
2|Castel Fiorentino||Torremaggiore||15.1900,41.6400|f|1020-1250|https://www.historytoday.com/archive/death-emperor-frederick-ii|Frederick II died here in December 1250.|Hier starb Friedrich II. im Dezember 1250.
3|Palermo, Palatine Chapel|Palermo, Cappella Palatina|||13.3535,38.1108|t|1132-1250|palermo:A|Chapel of the royal palace, built from about 1130 to 1140, with Byzantine mosaics and a carved Arab ceiling.|Kapelle des Königspalastes, von etwa 1130 bis 1140 erbaut, mit byzantinischen Mosaiken und einer geschnitzten arabischen Decke.
3|Palermo, La Martorana||||13.3627,38.1149|t|1143-1250|giorgio-d-antiochia:D|Church of the admiral George of Antioch, 1143. A mosaic shows Christ crowning Roger II.|Kirche des Admirals Georg von Antiochia, 1143. Ein Mosaik zeigt, wie Christus Roger II. krönt.
3|Palermo, San Cataldo||||13.3621,38.1148|t|1154-1250|palermo:A|A small church with three red domes, built around 1154 to 1160.|Eine kleine Kirche mit drei roten Kuppeln, um 1154 bis 1160 erbaut.
3|Palermo, Cathedral|Palermo, Dom|||13.3562,38.1144|t|1185-1250|palermo:A|Consecrated in 1185. Roger II, Henry VI, Constance and Frederick II lie here in sarcophagi of porphyry and marble.|1185 geweiht. Hier ruhen Roger II., Heinrich VI., Konstanze und Friedrich II. in Sarkophagen aus Porphyr und Marmor.
3|Palermo, La Zisa||||13.3414,38.1166|f|1166-1250|palermo:A|Summer palace in Arab style, begun by William I and finished by William II.|Sommerpalast im arabischen Stil, von Wilhelm I. begonnen und von Wilhelm II. vollendet.
3|Palermo, San Giovanni degli Eremiti||||13.3547,38.1098|t|1140-1250|https://whc.unesco.org/en/list/1487|A monastery church with five domes beside the palace, from the time of Roger II.|Eine Klosterkirche mit fünf Kuppeln neben dem Palast, aus der Zeit Rogers II.
3|Palermo, La Favara (Maredolce)||||13.3795,38.0930|f|1130-1250|palermo:A|A country palace beside an artificial lake, used by Roger II.|Ein Landschloss an einem künstlichen See, das Roger II. nutzte.
3|Bari, Saint Nicholas|Bari, St. Nikolaus|||16.8703,41.1303|t|1087-1250|bari:A|Built for the bones of St Nicholas, which sailors brought from Myra in 1087. The pope consecrated the altar of the crypt in 1089.|Für die Gebeine des heiligen Nikolaus erbaut, die Seeleute 1087 aus Myra brachten. Der Papst weihte 1089 den Altar der Krypta.
3|Syracuse, Castello Maniace|Syrakus, Castello Maniace|||15.2951,37.0535|f|1239-1250|https://www.italia.it/it/sicilia/siracusa/castello-maniace-siracusa-ortigia|Castle that Riccardo da Lentini built for Frederick II in 1239.|Burg, die Riccardo da Lentini 1239 für Friedrich II. baute.
3|Catania, Castello Ursino||||15.0843,37.4993|f|1239-1250|https://www.italia.it/it/sicilia/catania/luoghi-della-cultura/castello-ursino|Built for Frederick II in the 13th century. The lava of 1669 flowed around it.|Im 13. Jahrhundert für Friedrich II. erbaut. Die Lava von 1669 floss um sie herum.
3|Otranto, Casole Monastery|Otranto, Kloster Casole|||18.4900,40.1250|t|1099-1250|otranto:A|A Greek monastery founded in 1099, famous for its library.|Ein griechisches Kloster, 1099 gegründet und berühmt für seine Bibliothek.
3|Bari Castle|Burg von Bari|||16.8664,41.1287|f|1220-1250|bari:A|Built under Frederick II around an older core that may be Norman. The castle before it was destroyed in 1156.|Unter Friedrich II. um einen älteren, vielleicht normannischen Kern gebaut. Die Burg davor wurde 1156 zerstört.'''
SORTS={'c':['Seat of a ruler','Sitz eines Herrschers'],'f':['Castle or fortress','Burg oder Festung'],'t':['Cathedral or monastery','Dom oder Kloster'],'':['Town','Stadt']}

def places():
    out=[]
    for row in PLACES.splitlines():
        rank,en,de,later,anders,where,kind,years,source_,*note=row.split('|')
        assert len(note)==2,row
        out.append([int(rank),*at(where),en,de,later,anders,kind,*map(int,years.split('-')),[[],['',0,0,''],SORTS[kind],[*note,page(source_)]]])
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    out=crusades.root/'public/sicily';out.mkdir(exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(name,(out/(name+'.json')).stat().st_size//1024,'KB')

if __name__=='__main__':
    listed=places()
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(crusades.period,PERIODS))
    prepare()
    land=empires.LAND.intersection(WINDOW)
    save('map',dict(land=rings(land,.02,1000,.0015),periods=done,places=listed))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
