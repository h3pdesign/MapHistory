#!/usr/bin/env python3
"""Build the borders of Italy in the time of Leonardo da Vinci. Needs shapely and numpy.

Usage: python3 scripts/leonardo.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson, and here also
ne_10m_admin_1_states_provinces.geojson from Natural Earth 5.1.

It writes public/leonardo. Cliopatria is too coarse for Italy, so the Italian states are put together from the
provinces of today, some of them divided below. The other countries come from Cliopatria.
"""
import collections,json,re
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import linemerge,polygonize,unary_union
import empires
from empires import JOIN,KNOWN,at,parts,rings,save,smooth,source

WINDOW=box(-6,35.5,33,54)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1470,1452,1477),(1485,1478,1493),(1495,1494,1498),(1500,1499,1501),(1502,1502,1503),(1505,1504,1508),(1510,1509,1511),(1513,1512,1514),(1517,1515,1519)]
# Classes: 4 Milan, 5 France, 6 Aragon and Spain, 7 Cesare Borgia, 8 smaller states, 10 Naples, 11 Florence, 12 Venice, 13 the pope, 0 neighbour.
STATES={'MI':('Milan','Mailand',4),'FR':('France','Frankreich',5),'AR':('Aragon','Aragón',6),'ES':('Spain','Spanien',6),'BO':('Cesare Borgia','Cesare Borgia',7),
        'NA':('Naples','Neapel',10),'FL':('Florence','Florenz',11),'VE':('Venice','Venedig',12),'PA':('Papal States','Kirchenstaat',13),
        'GE':('Genoa','Genua',8),'MN':('Mantua','Mantua',8),'FE':('Ferrara','Ferrara',8),'UR':('Urbino','Urbino',8),'PE':('Pesaro','Pesaro',8),'SI':('Siena','Siena',8),
        'LU':('Lucca','Lucca',8),'PI':('Pisa','Pisa',8),'PB':('Piombino','Piombino',8),'MF':('Montferrat','Montferrat',8),'SZ':('Saluzzo','Saluzzo',8),'MS':('Massa','Massa',8),
        'RO':('Lordships of Romagna','Herrschaften der Romagna',8),'SM':('San Marino','San Marino',8),
        'SV':('Savoy','Savoyen',0),'CH':('Swiss Confederation','Eidgenossenschaft',0),'HR':('Holy Roman Empire','Heiliges Römisches Reich',0)}
# Parts of provinces: the province, the new name and its outline. What is left keeps the name of the province.
PARTS='''Alessandria|Casale|7.9,45.3 8.52,45.3 8.55,45.05 8.45,44.9 8.55,44.72 8.6,44.5 8,44.4 7.9,44.8
Cuneo|Saluzzo|6.8,44.8 7.35,44.82 7.6,44.72 7.62,44.55 7.4,44.46 6.8,44.42
Cremona|Crema|9.4,45.6 9.85,45.6 9.84,45.38 9.74,45.28 9.4,45.28
Bologna|Imola|11.62,44.7 11.6,44.42 11.45,44.1 11.8,44 12.1,44.2 12.1,44.7
Ravenna|Ravenna town|12.02,44.8 12.03,44.4 12.1,44.1 12.6,44.1 12.6,44.8
Forlì-Cesena|Cesena|12.15,44.4 12.13,44.1 12,43.9 11.9,43.6 12.7,43.6 12.7,44.4
Pesaro e Urbino|Pesaro|12.74,44.1 12.78,43.88 12.86,43.76 13,43.72 13.4,43.6 13.4,44.1
Livorno|Piombino|9.6,43.2 10.5,43.14 10.75,43.08 10.75,42.2 9.6,42.2
Latina|Gaeta|13.32,41.6 13.3,41.35 13.2,41.1 14,41.1 14,41.6
Frosinone|Sora|13.55,42 13.6,41.7 13.55,41.55 13.45,41.4 13.4,41.2 14.2,41.2 14.2,42'''
# The states of about 1470, and after each date what had changed since the one before.
START='''MI|Verbano-Cusio-Ossola,Varese,Como,Sondrio,Cremona,Milano,Lecco,Monza e Brianza,Lodi,Pavia,Novara,Alessandria,Piacenza,Parma,Ticino,Genova,Savona,La Spezia,Imperia,Haute-Corse,Corse-du-Sud
VE|Belluno,Udine,Venezia,Padova,Bergamo,Brescia,Vicenza,Verona,Treviso,Pordenone,Ravenna town,Crema
FL|Firenze,Arezzo,Pisa,Livorno,Pistoia,Prato
PA|Bologna,Cesena,Ancona,Macerata,Fermo,Ascoli Piceno,Perugia,Terni,Rieti,Roma,Viterbo,Latina,Frosinone,Vatican
NA|Gaeta,Sora,Teramo,Pescara,Chieti,Campobasso,Isernia,L'Aquila,Foggia,Barletta-Andria Trani,Bari,Brindisi,Lecce,Taranto,Matera,Potenza,Cosenza,Crotene,Catanzaro,Reggio Calabria,Vibo Valentia,Salerno,Napoli,Caserta,Benevento,Avellino
AR|Trapani,Messina,Palermo,Agrigento,Caltanissetta,Ragusa,Siracusa,Catania,Enna,Carbonia-Iglesias,Sassari,Nuoro,Olbia-Tempio,Oristrano,Medio Campidano,Cagliari,Ogliastra,Malta
FR|Asti
SV|Aoste,Vercelli,Biella,Turin,Cuneo
MN|Mantova
FE|Ferrara,Modena,Reggio Emilia,Rovigo
UR|Pesaro e Urbino
PE|Pesaro
SI|Siena,Grosseto
LU|Lucca
PB|Piombino
MF|Casale
SZ|Saluzzo
MS|Massa-Carrara
RO|Imola,Ravenna,Forlì-Cesena,Rimini
SM|San Marino'''
CHANGES='''1485|GE|Genova,Savona,La Spezia,Imperia,Haute-Corse,Corse-du-Sud
1485|VE|Rovigo
1495|MI|Genova,Savona,La Spezia,Imperia,Haute-Corse,Corse-du-Sud
1495|PI|Pisa
1500|FR|Verbano-Cusio-Ossola,Varese,Como,Sondrio,Milano,Lecco,Monza e Brianza,Lodi,Pavia,Novara,Alessandria,Piacenza,Parma,Ticino,Genova,Savona,La Spezia,Imperia,Haute-Corse,Corse-du-Sud
1500|VE|Cremona
1500|BO|Imola,Forlì-Cesena,Cesena
1502|BO|Ravenna,Rimini,Pesaro,Pesaro e Urbino,Piombino
1502|FR|Gaeta,Sora,Teramo,Pescara,Chieti,Campobasso,Isernia,L'Aquila,Salerno,Napoli,Caserta,Benevento,Avellino
1502|AR|Foggia,Barletta-Andria Trani,Bari,Brindisi,Lecce,Taranto,Matera,Potenza,Cosenza,Crotene,Catanzaro,Reggio Calabria,Vibo Valentia
1505|AR|Gaeta,Sora,Teramo,Pescara,Chieti,Campobasso,Isernia,L'Aquila,Salerno,Napoli,Caserta,Benevento,Avellino
1505|VE|Ravenna,Rimini
1505|PA|Imola,Forlì-Cesena,Cesena
1505|UR|Pesaro e Urbino
1505|PE|Pesaro
1505|PB|Piombino
1510|PA|Ravenna,Ravenna town,Rimini
1510|FR|Cremona,Crema,Bergamo,Brescia
1510|HR|Verona
1510|FE|Rovigo
1510|FL|Pisa
1513|MI|Verbano-Cusio-Ossola,Varese,Como,Milano,Lecco,Monza e Brianza,Lodi,Pavia,Novara,Alessandria,Cremona,Asti
1513|CH|Ticino,Sondrio
1513|PA|Parma,Piacenza,Reggio Emilia,Modena
1513|AR|Bergamo,Brescia
1513|VE|Crema
1513|UR|Pesaro
1513|GE|Genova,Savona,La Spezia,Imperia,Haute-Corse,Corse-du-Sud
1517|FR|Verbano-Cusio-Ossola,Varese,Como,Milano,Lecco,Monza e Brianza,Lodi,Pavia,Novara,Alessandria,Cremona,Asti,Parma,Piacenza,Genova,Savona,La Spezia,Imperia,Haute-Corse,Corse-du-Sud
1517|VE|Bergamo,Brescia,Verona,Rovigo
1517|ES|Gaeta,Sora,Teramo,Pescara,Chieti,Campobasso,Isernia,L'Aquila,Salerno,Napoli,Caserta,Benevento,Avellino,Foggia,Barletta-Andria Trani,Bari,Brindisi,Lecce,Taranto,Matera,Potenza,Cosenza,Crotene,Catanzaro,Reggio Calabria,Vibo Valentia,Trapani,Messina,Palermo,Agrigento,Caltanissetta,Ragusa,Siracusa,Catania,Enna,Carbonia-Iglesias,Sassari,Nuoro,Olbia-Tempio,Oristrano,Medio Campidano,Cagliari,Ogliastra,Malta'''
# States of the source that take a class of their own. Their Italian lands come from the lists above.
OWN={'Republic of Venice':'VE','Crown of Aragon':'AR','Kingdom of Spain':'ES','Spanish Empire':'ES','Republic of Genoa':'GE','House of Savoy':'SV','Duchy of Savoy':'SV','Swiss Confederation':'CH'}
ITALIAN={'Duchy of Milan','Republic of Florence','Papal States','Kingdom of Naples'}

# Rank, English and German name, position, the years of his stays, and what the card says in English and German, with its source.
TREC='https://www.treccani.it/enciclopedia/leonardo-da-vinci_(Dizionario-Biografico)/'
IMOLA='https://www.rct.uk/collection/912284'
LUCE='https://artsandculture.google.com/story/zwURhU_1pPuSIg'
STAYS=[
 (1,'Vinci','','10.9253,43.7834','1452-1467','Leonardo was born on 15 April 1452, by tradition in the hamlet of Anchiano, and grew up here in the house of his grandfather Antonio.','Leonardo kam am 15. April 1452 zur Welt, der Überlieferung nach im Weiler Anchiano, und wuchs hier im Haus seines Großvaters Antonio auf.',TREC),
 (0,'Florence','Florenz','11.2558,43.7731','1467-1482,1500-1508','Pupil and helper of Verrocchio until the later 1470s, then his own master until 1482. Back from 1500 to 1506, and again in the winter of 1507 to 1508.','Schüler und Mitarbeiter Verrocchios bis in die späten 1470er-Jahre, dann selbstständig bis 1482. Wieder hier 1500 bis 1506 und im Winter 1507 auf 1508.',TREC),
 (0,'Milan','Mailand','9.19,45.4642','1482-1499,1506-1513','At the court of Ludovico Sforza from 1482 to 1499, then in the service of the French governors from 1506 to 1513.','Am Hof Ludovico Sforzas von 1482 bis 1499, danach im Dienst der französischen Statthalter von 1506 bis 1513.',TREC),
 (1,'Pavia','','9.1582,45.1847','1490-1513','Called in June 1490, with Francesco di Giorgio, to advise on the new cathedral. He used the library of the castle and later worked with the anatomist Marcantonio della Torre of the university.','Im Juni 1490 mit Francesco di Giorgio als Berater für den neuen Dom gerufen. Er nutzte die Bibliothek des Schlosses und arbeitete später mit dem Anatomen Marcantonio della Torre von der Universität.',TREC),
 (1,'Mantua','','10.7914,45.1564','1499-1500','Guest of Isabella d’Este in the winter of 1499 to 1500. He drew her portrait in chalk but never painted it.','Gast von Isabella d’Este im Winter 1499 auf 1500. Er zeichnete ihr Bildnis in Kreide, malte es aber nie.',TREC),
 (0,'Venice','Venedig','12.3358,45.4375','1500-1500','Here in March 1500. For the republic he studied how to hold the River Isonzo against the Ottomans.','Im März 1500 hier. Für die Republik prüfte er, wie sich der Isonzo gegen die Osmanen halten ließe.',TREC),
 (2,'Tivoli','','12.7986,41.9634','1501-1501','In March 1501 he saw the villa of Hadrian.','Im März 1501 sah er die Villa Hadrians.',TREC),
 (1,'Urbino','','12.6366,43.7252','1502-1502','Here on 30 July 1502 with Cesare Borgia, who had taken the duchy in June.','Am 30. Juli 1502 hier, bei Cesare Borgia, der das Herzogtum im Juni eingenommen hatte.',TREC),
 (1,'Pesaro','','12.9133,43.91','1502-1502','Here on 1 August 1502.','Am 1. August 1502 hier.',TREC),
 (1,'Rimini','','12.5683,44.0594','1502-1502','Here on 8 August 1502.','Am 8. August 1502 hier.',TREC),
 (2,'Cesena','','12.2431,44.1391','1502-1502','Here on 10 and 15 August 1502.','Am 10. und 15. August 1502 hier.',TREC),
 (2,'Cesenatico','','12.3957,44.1994','1502-1502','On 6 September 1502 he drew the harbour and its canal.','Am 6. September 1502 zeichnete er den Hafen und seinen Kanal.',TREC),
 (1,'Imola','','11.7147,44.3531','1502-1502','In the autumn of 1502 he made a plan of the town as if seen straight from above, for Cesare Borgia.','Im Herbst 1502 schuf er für Cesare Borgia einen Plan der Stadt, wie senkrecht von oben gesehen.',IMOLA),
 (1,'Piombino','','10.5267,42.9253','1504-1504','Here in November 1504 to advise its lord, Jacopo IV Appiani, on the fortress.','Im November 1504 hier, um den Stadtherrn Jacopo IV. Appiani bei der Festung zu beraten.',TREC),
 (2,'Fiesole','','11.2936,43.8066','1503-1506','He had land here, and the hills above are where he hoped to see his great bird fly.','Er besaß hier Land, und auf den Hügeln darüber wollte er seinen großen Vogel fliegen sehen.',TREC),
 (1,'Pisa','','10.4017,43.7159','1503-1503','In July 1503 he was in the Florentine camp before the town, about turning the Arno away from it.','Im Juli 1503 war er im florentinischen Lager vor der Stadt. Es ging darum, ihr den Arno abzugraben.',TREC),
 (2,'Vaprio d’Adda','','9.531,45.575','1507-1513','Villa of the Melzi family, the home of his pupil Francesco Melzi. He drew the Adda and its canals here.','Villa der Familie Melzi, Heimat seines Schülers Francesco Melzi. Hier zeichnete er die Adda und ihre Kanäle.',TREC),
 (0,'Rome','Rom','12.4823,41.8955','1513-1516','Lived in the Belvedere of the Vatican from the end of 1513 as a guest of Giuliano de’ Medici, brother of Pope Leo X.','Wohnte ab Ende 1513 im Belvedere des Vatikans, als Gast Giuliano de’ Medicis, des Bruders von Papst Leo X.',TREC),
 (1,'Parma','','10.3279,44.8015','1514-1514','Here on 25 September 1514, at the inn of the Bell.','Am 25. September 1514 hier, im Gasthaus zur Glocke.',TREC),
 (1,'Bologna','','11.3426,44.4939','1515-1515','Here in December 1515, when Leo X and Francis I met.','Im Dezember 1515 hier, als Leo X. und Franz I. sich trafen.',TREC),
 (1,'Amboise','','0.9823,47.4134','1516-1519','Last home, in the manor of Cloux, today Clos Lucé, as painter, engineer and architect of Francis I. He died here on 2 May 1519.','Letztes Zuhause, im Herrenhaus Cloux, heute Clos Lucé, als Maler, Ingenieur und Architekt Franz’ I. Hier starb er am 2. Mai 1519.',LUCE),
 (2,'Romorantin','','1.7436,47.3594','1517-1518','He planned a palace here for the king’s mother, with canals between the rivers.','Hier plante er einen Palast für die Mutter des Königs, mit Kanälen zwischen den Flüssen.',TREC)]
TOWNS='''0|Naples|Neapel||14.2577,40.8399
0|Genoa|Genua||8.9342,44.4076
0|Paris|||2.3488,48.8534
0|Constantinople|Konstantinopel|Istanbul|28.9497,41.0136
1|Ferrara|||11.6198,44.8381
1|Siena|||11.3308,43.3186
1|Lucca|||10.5027,43.8429
1|Perugia|||12.3888,43.1122
1|Turin|||7.6869,45.0703
1|Geneva|Genf||6.1432,46.2044
1|Lyon|||4.8357,45.764
1|Avignon|||4.8057,43.9493
1|Marseille|||5.3698,43.2965
1|Barcelona|||2.1774,41.3829
1|Palermo|||13.3615,38.1157
1|Bari|||16.8719,41.1257
1|Verona|||10.9916,45.4384
1|Trent|Trient||11.1211,46.0679
1|Augsburg|||10.8986,48.3717
1|Nuremberg|Nürnberg||11.0767,49.4521
1|Vienna|Wien||16.3721,48.2085
1|Basel|||7.5886,47.5596
1|Bruges|Brügge||3.2247,51.2093
1|Antwerp|Antwerpen||4.4003,51.2205
1|Innsbruck|||11.3945,47.2627
1|Ragusa|Ragusa|Dubrovnik|18.1077,42.6409
1|Budapest (Buda)|Ofen||19.0344,47.4979
2|Novara|||8.6200,45.4469
2|Bergamo|||9.6773,45.6983
2|Brescia|||10.2118,45.5416
2|Cremona|||10.0227,45.1332
2|Piacenza|||9.6926,45.0526
2|Lodi|||9.5034,45.3142
2|Como|||9.0832,45.8081
2|Vigevano|||8.8542,45.3167
2|Modena|||10.9252,44.6471
2|Reggio|||10.6313,44.6983
2|Asti|||8.2064,44.9001
2|Casale|||8.4529,45.1333
2|Saluzzo|||7.4918,44.6446
2|Padua|||11.8768,45.4064
2|Vicenza|||11.5475,45.5455
2|Treviso|||12.2430,45.6669
2|Udine|||13.2346,46.0711
2|Gradisca|||13.5008,45.8906
2|Ravenna|||12.1996,44.4175
2|Faenza|||11.8828,44.2856
2|Forlì|||12.0408,44.2227
2|Senigallia|||13.2177,43.7133
2|Ancona|||13.5170,43.6158
2|Camerino|||13.0685,43.1354
2|Arezzo|||11.8823,43.4633
2|Volterra|||10.8610,43.4019
2|Livorno|||10.3106,43.5519
2|Pistoia|||10.9173,43.9333
2|Prato|||11.0969,43.8805
2|Viterbo|||12.1067,42.4207
2|L’Aquila|||13.3995,42.3498
2|Capua|||14.2140,41.1056
2|Gaeta|||13.5722,41.2141
2|Barletta|||16.2810,41.3182
2|Otranto|||18.4911,40.1465
2|Messina|||15.5561,38.1938
2|Chambéry|||5.9178,45.5646
2|Grenoble|||5.7245,45.1885
2|Blois|||1.3359,47.5861
2|Tours|||0.6848,47.3941
2|Orléans|||1.9093,47.9030
2|Loches|||0.9993,47.1285
2|Bellinzona|||9.0244,46.1946'''

def rounded(points):
    """Cut the corners of a closed line."""
    for _ in range(3):
        after=np.roll(points,-1,0)
        points=np.stack([points*.75+after*.25,points*.25+after*.75],1).reshape(-1,2)
    return Polygon(points)
def flat(g):return shapely.MultiPolygon(parts(g))
def exact(g):return shapely.set_precision(g,1e-4)

CELLS={}
def prepare():
    empires.prepare()
    # Coarser coasts for the borders alone, which the map cuts at the finer ones.
    empires.LAND=unary_union([p for p in parts(empires.LAND.intersection(WINDOW).simplify(.005)) if p.area>.0005])
    found=collections.defaultdict(list)
    for f in json.load(open(source/'ne_10m_admin_1_states_provinces.geojson'))['features']:
        country,name=f['properties']['adm0_a3'],f['properties']['name']
        name={'SMR':'San Marino','MLT':'Malta','VAT':'Vatican'}.get(country,name)
        if country in ('ITA','SMR','MLT','VAT') or name in ('Ticino','Haute-Corse','Corse-du-Sud'):found[name].append(shape(f['geometry']).buffer(0))
    whole=shapely.coverage_simplify([unary_union(shapes) for shapes in found.values()],.004)
    CELLS.update(zip(found,whole))
    for whole,name,outline in (l.split('|') for l in PARTS.splitlines()):
        piece=CELLS[whole].intersection(rounded(np.array([at(p) for p in outline.split()])))
        assert piece.area>.01,name
        CELLS[name],CELLS[whole]=piece,CELLS[whole].difference(piece)

def italy(year):
    """The provinces of each Italian state."""
    owner={name:state for state,names in (l.split('|') for l in START.splitlines()) for name in names.split(',')}
    for since,state,names in (l.split('|') for l in CHANGES.splitlines()):
        if int(since)<=year:
            assert set(names.split(','))<=set(owner),names
            owner.update(dict.fromkeys(names.split(','),state))
    assert set(CELLS)-set(owner)<={'Bozen','Trento','Gorizia','Trieste'},set(CELLS)-set(owner)
    states=collections.defaultdict(list)
    for name,state in owner.items():states[STATES[state]].append(CELLS[name])
    return states

def period(job):
    year,first,last=job
    land=empires.LAND
    drawn=italy(year);found=collections.defaultdict(list)
    peninsula=unary_union([a for shapes in drawn.values() for a in shapes])
    for p,g in empires.FEATURES:
        name=p['Name']
        if not p['FromYear']<=year<=p['ToYear'] or name in ITALIAN:continue
        area=shapely.make_valid(shape(g)).intersection(WINDOW)
        if name=='Republic of Genoa':area=area.intersection(box(20,30,40,50)) # Liguria and Corsica stand above.
        if area.is_empty:continue
        label=STATES[OWN[name]] if name in OWN else KNOWN.get(name) or next(((en,de,0) for pattern,en,de in JOIN if re.search(pattern,name)),(name,'',9))
        if label[:2]==STATES['FR'][:2]:label=STATES['FR']
        found[label if name in OWN or label==STATES['FR'] or label[2]==9 else (*label[:2],0)].append(area)
    areas,used=[],exact(peninsula)
    for label in sorted({*drawn,*found},key=lambda l:sum(a.area for a in found.get(l,[]))):
        other=flat(shapely.difference(exact(unary_union([a.buffer(.004) for a in found.get(label,[])])),used,grid_size=1e-4))
        used=unary_union([used,other])
        areas.append([label,flat(unary_union([exact(a) for a in drawn.get(label,[])]+[other]))])
    # Close the gaps on land, then carry all out to sea, where the coast cuts them.
    grid=dict(grid_size=1e-4)
    gaps=flat(shapely.difference(land,used,**grid))
    sea=shapely.difference(unary_union([WINDOW.difference(land),land.boundary.simplify(.03).buffer(.05,quad_segs=1)]),used,**grid);sea=flat(sea)
    for open_,steps in ((gaps,(.05,.15,.4)),(sea,(.06,.2,.4))):
        for reach in steps:
            for entry in areas:
                gain=flat(shapely.intersection(entry[1].simplify(.02).buffer(reach,quad_segs=1),open_,**grid))
                open_=flat(shapely.difference(open_,gain,**grid))
                entry[1]=flat(shapely.union(entry[1],gain,**grid))
    near=unary_union([a.boundary for shapes in drawn.values() for a in shapes]).buffer(.012);shapely.prepare(near)
    net=shapely.union_all([exact(a.boundary) for _,a in areas],grid_size=1e-4)
    arcs=[l.simplify(.008) if near.contains(l.interpolate(.5,normalized=True)) else smooth(l).simplify(.02) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas];shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(shapely.union_all(arcs,grid_size=1e-4)):
        spot=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(spot)),None)
        if owner is not None and cell.area>.002:cells[owner].append(cell)
    done,rows=[],[]
    for (label,_),c in zip(areas,cells):
        if not c:continue
        area=unary_union(c);close=area.buffer(.08)
        taken=collections.Counter(t for t,a in done if a.intersects(close))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=label
        shown=max(parts(area.intersection(land)),key=lambda p:p.area,default=None)
        if shown is None:continue
        if kind==9 or shown.area<.9 and not kind:en=de=''
        spot=shapely.maximum_inscribed_circle(shown.simplify(.01 if shown.area<3 else .05),tolerance=.03).coords[0]
        rows.append([en,de,round(spot[0],2),round(spot[1],2),0 if kind==9 else kind,shade,rings(area,.008 if area.intersects(peninsula) else .02,1000,.002)])
    rows.sort(key=lambda r:r[4])
    print(year,[r[0] for r in rows if r[0]],flush=True)
    return dict(year=year,first=first,last=last,realms=rows,provinces=[])

def places():
    rows=[]
    for rank,en,de,where,years,*text in STAYS:
        stays=[tuple(map(int,s.split('-'))) for s in years.split(',')]
        when=', '.join(str(a) if a==b else f'{a}–{b}' for a,b in stays)
        card=[[],['',0,0,''],[f'Leonardo was here ({when})',f'Leonardo war hier ({when})'],text]
        # A red dot with a card during his stays, a plain one before, between and after them.
        since=1452
        for first,last in stays:
            if first>since:rows.append([rank,*at(where),en,de,'','','',since,first-1])
            rows.append([rank,*at(where),en,de,'','','c',first,last,card])
            since=last+1
        if since<=1519:rows.append([rank,*at(where),en,de,'','','',since,1519])
    for row in TOWNS.splitlines():
        rank,en,de,other,where=row.split('|')
        rows.append([int(rank),*at(where),en,de,other,'',''])
    return rows

if __name__=='__main__':
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(period,PERIODS))
    empires.prepare()
    land=empires.LAND.intersection(WINDOW)
    save('leonardo','map',dict(land=rings(land,.015,1000,.0015),periods=done,places=places()))
    save('leonardo','detail',dict(land=rings(land,.0015,10000,.00002)))
