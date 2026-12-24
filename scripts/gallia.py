#!/usr/bin/env python3
"""Build the map of French history from Gaul to today. Needs shapely.

Usage: python3 scripts/gallia.py SOURCES
SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson, ne_10m_admin_1_states_provinces.geojson  Natural Earth (public domain)
  donnees/              https://github.com/atlas-ancien-regime: bailliages (CC BY 4.0), provinces and
                        dioceses (CC BY-SA 4.0) of 1789
  post/                 relays_YEAR.csv and roads_YEAR.csv of https://doi.org/10.5281/zenodo.11196161 (ODbL)
It also reads the Roman roads and provinces of public/rome.

Each period is a list of realms made of old districts. A realm takes what the realms above it have left:
  p:province  b:chief town of a bailliage  d:diocese  n:Natural Earth department or province
  c:state of Cliopatria in that year  x:polygon below  =:named group below  *:the rest of the country
The dioceses stand for the Gallic peoples and Roman cities whose lands they mostly continue.
All other states come from Cliopatria.
"""
import collections,csv,json,re,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import shapely
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
# France with its neighbours, without Africa and Scandinavia. src/softEdge.js fades the colours in the east.
WINDOW=Polygon([(-11,35.95),(-5.5,35.95),(-2,36.4),(4,37.7),(11.6,37.7),(12.2,36.4),(17,36.4),(17,57.9),(4,57.9),(4,59),(-11,59)])
AREA='''septimania d:Narbonne;d:Béziers;d:Agde;d:Lodève;d:Montpellier;d:Nîmes;d:Alès (Alais);d:Uzès;d:Carcassonne;d:Alet;d:Elne;d:Saint-Pons-de-Thomières
provence d:Avignon;d:Carpentras;d:Cavaillon;d:Arles;d:Marseille;d:Aix;d:Toulon;d:Fréjus;d:Riez;d:Apt;d:Grasse;d:Vence;d:Nice;d:Digne;d:Senez;d:Glandèves;d:Sisteron;comtat;nice
rhone d:Lyon;d:Vienne;d:Grenoble;d:Chambéry;d:Genève (siège à Annecy);d:Belley;d:Saint-Claude;d:Valence;d:Die;d:Tricastin;d:Vaison;d:Orange;d:Gap;d:Embrun;d:Viviers;d:Besançon;savoy;montbeliard
saone d:Langres;d:Dijon;d:Autun;d:Châlon;d:Mâcon;d:Nevers
bretons d:Vannes;d:Quimper (Cornouaille);d:Saint-Pol-de-Léon;d:Tréguier;d:Saint-Brieuc;d:Saint-Malo;d:Dol
gascony d:Bayonne;d:Dax;d:Aire;d:Auch;d:Lectoure;d:Tarbes;d:Lescar;d:Oloron;d:Comminges;d:Couserans
aquitaine d:Bourges;d:Clermont;d:Saint-Flour;d:Limoges;d:Tulle;d:Poitiers;d:Luçon;d:La Rochelle;d:Saintes;d:Angoulême;d:Périgueux;d:Sarlat
toulouse d:Toulouse;d:Rieux;d:Lavaur;d:Lombez;d:Pamiers;d:Mirepoix;d:Saint-Papoul;d:Albi;d:Castres;d:Rodez;d:Vabres;d:Mende;d:Cahors;d:Montauban
belgica d:Tournai;d:Cambrai;d:Arras;d:Boulogne;d:Saint-Omer;d:Ypres;d:Amiens;d:Noyon;n:West Flanders;n:East Flanders
normans d:Rouen;d:Évreux;d:Lisieux;d:Bayeux;d:Coutances;d:Avranches;d:Séez
flanders n:West Flanders;n:East Flanders
quercy b:Cahors;b:Gourdon;b:Figeac;b:Martel;b:Montauban;b:Lauzerte;b:Rodez;b:Millau;b:Villefranche-de-Rouergue
bordelais b:Bordeaux;b:Libourne;b:Castelmoron-d'Albret;b:Bazas;b:Dax;b:Bayonne;b:Ustaritz;b:Saint-Sever;b:Mont-de-Marsan;b:Tartas;b:Mauléon-Licharre
boulonnais b:Boulogne-sur-Mer;b:Calais;b:Ardres;b:Montreuil
calais b:Calais;b:Ardres
somme b:Amiens;b:Péronne;b:Montdidier;b:Roye;b:Saint-Quentin;b:Abbeville;b:Ham
bresse b:Bourg-en-Bresse;b:Belley;b:Gex
duchy b:Dijon;b:Beaune;b:Auxonne;b:Nuits-Saint-Georges;b:Saint-Jean-de-Losne;b:Autun;b:Montcenis;b:Semur-en-Brionnais;b:Bourbon-Lancy;b:Chalon-sur-Saône;b:Semur-en-Auxois;b:Avallon;b:Arnay-le-Duc;b:Saulieu;b:Châtillon-sur-Seine;b:Charolles;b:Mâcon
lorraine p:Lorraine;p:Barrois;p:Clermontois
bishoprics p:Trois-Évêchés
empire p:Alsace;p:Lorraine;p:Barrois;p:Clermontois;p:Trois-Évêchés;p:Franche-Comté;p:Hainaut;p:Cambrésis;b:Trévoux;montbeliard
savoyard savoy;nice;=bresse
armagnac b:Auch;b:Lectoure;b:L'Isle-Jourdain
bourbon p:Bourbonnais;p:Marche;b:Riom;b:Usson;b:Montaigut;b:Villefranche-sur-Saône;b:Montbrison'''
GROUPS=dict(l.split(' ',1) for l in AREA.splitlines())
POLYGONS={
    # Piedmont, given back to Savoy in 1559.
    'piedmont':[(6.6,44.1),(8.3,44.3),(8.6,45.2),(7.8,46),(6.8,45.9)],
    'march':[(.7,42.85),(.95,42.35),(1.05,42.05),(1.35,41.8),(1.5,41.5),(1.85,41.2),(3.5,41.2),(3.5,42.6)],
    # The share of Lothair in 843 outside today's France, from Frisia to central Italy.
    'middle':[(3.9,53),(4.4,53.7),(8.4,54),(8.5,53),(6.1,51.85),(6.75,51.4),(7,50.9),(7.6,50.3),(7,49.6),(7.4,49.05),(8,49),(7.6,47.6),(8.2,47.6),(7.9,47),(8.4,46.6),(9.2,46.6),(10.4,46.8),(11.2,46.3),(12.3,46.65),(13.4,46.5),(13.75,45.9),(13.7,45.5),(12.9,45.3),(12.7,44.7),(13.9,43.8),(14.9,42.6),(14.3,42),(13.6,41.9),(13.2,41.6),(12.6,41.2),(10,41.3),(6,43),(4,47),(4,50.2),(3.6,50.8)],
    # North and west of the demarcation line of June 1940, drawn by hand through the towns beside it.
    'occupied':[(6.1,46.35),(5.85,46.6),(5.75,46.95),(5.5,47.05),(5.1,46.9),(4.87,46.77),(4.4,46.6),(4.0,46.48),(3.6,46.55),(3.32,46.58),(3.1,46.85),(2.6,47.05),(2.07,47.22),(1.5,47.27),(1.0,47.25),(.75,47.05),(.75,46.6),(.62,46.3),(.45,45.95),(.38,45.6),(.2,45.2),(.05,44.85),(-.2,44.55),(-.35,44.2),(-.5,43.85),(-.77,43.5),(-.95,43.3),(-1.2,43.13),(-1.3,42.9),(-6,42.9),(-6,52),(9,52),(9,47)]}
# Year | first | last year shown | realms as English,German,kind,parts
# Kinds: 0 neighbour, 1 the Frankish and French state, 2 vassal or part kingdom, 3 England, 4 Burgundy,
# 5 under German rule, 6 Rome.
PEOPLES='''Arverni Clermont;Saint-Flour
Aedui Autun;Nevers;Châlon;Mâcon
Sequani Besançon;Saint-Claude;Belley
Lingones Langres;Dijon
Senones Sens;Auxerre
Tricasses Troyes
Carnutes Chartres;Orléans;Blois
Bituriges Cubi Bourges
Parisii Paris
Meldi Meaux
Suessiones Soissons
Remi Reims;Laon;Châlons
Bellovaci Beauvais;Senlis
Ambiani Amiens
Morini Boulogne;Saint-Omer;Ypres
Atrebates Arras
Nervii Cambrai;Tournai
Viromandui Noyon
Veliocasses Rouen
Eburovices Évreux
Lexovii Lisieux
Baiocasses Bayeux
Esuvii Séez
Unelli Coutances;Avranches
Redones Rennes;Dol
Coriosolites Saint-Malo;Saint-Brieuc
Osismii Saint-Pol-de-Léon;Quimper (Cornouaille);Tréguier
Veneti Vannes
Namnetes Nantes
Andecavi Angers
Cenomani Le Mans
Turones Tours
Pictones Poitiers;Luçon
Santones Saintes;La Rochelle;Angoulême
Lemovices Limoges;Tulle
Petrocorii Périgueux;Sarlat
Bituriges Vivisci Bordeaux
Nitiobroges Agen;Condom
Cadurci Cahors;Montauban
Ruteni Rodez;Vabres
Gabali Mende
Vellavi Le Puy
Segusiavi Lyon
Aquitani,Aquitanier Bayonne;Dax;Aire;Bazas;Auch;Lectoure;Tarbes;Lescar;Oloron;Comminges;Couserans;Lombez
Leuci Toul;Nancy;Saint-Dié
Mediomatrici Metz;Verdun
Treveri Trèves
Triboci,Triboker Strasbourg;Spire
Rauraci,Rauriker Bâle
Alpine peoples,Alpenvölker Gap;Embrun;Digne;Senez;Glandèves;Sisteron;Vence;Nice'''
GERMAN={'Arverni':'Arverner','Aedui':'Haeduer','Sequani':'Sequaner','Lingones':'Lingonen','Senones':'Senonen','Tricasses':'Tricassen','Carnutes':'Karnuten','Bituriges Cubi':'Biturigen','Parisii':'Parisier','Meldi':'Melder','Suessiones':'Suessionen','Remi':'Remer','Bellovaci':'Bellovaker','Ambiani':'Ambianer','Morini':'Moriner','Atrebates':'Atrebaten','Nervii':'Nervier','Viromandui':'Viromanduer','Veliocasses':'Veliocassen','Eburovices':'Eburoviken','Lexovii':'Lexovier','Baiocasses':'Baiocassen','Esuvii':'Esuvier','Unelli':'Uneller','Redones':'Redonen','Coriosolites':'Coriosoliten','Osismii':'Osismier','Veneti':'Veneter','Namnetes':'Namneten','Andecavi':'Andekaven','Cenomani':'Cenomanen','Turones':'Turonen','Pictones':'Piktonen','Santones':'Santonen','Lemovices':'Lemoviken','Petrocorii':'Petrocorier','Bituriges Vivisci':'Vivisker','Nitiobroges':'Nitiobrogen','Cadurci':'Kadurker','Ruteni':'Rutener','Gabali':'Gabaler','Vellavi':'Vellaver','Segusiavi':'Segusiaver','Leuci':'Leuker','Mediomatrici':'Mediomatriker','Treveri':'Treverer'}
def people(line):
    # The towns begin at the first diocese name of the list.
    for i in range(1,len(line.split())):
        name,towns=' '.join(line.split()[:i]),' '.join(line.split()[i:])
        if all('d:'+t in DIOCESES for t in towns.split(';')):
            en,_,de=name.partition(',')
            return [en,de or GERMAN[en],0,';'.join('d:'+t for t in towns.split(';'))]
    raise ValueError(line)
PERIODS='''-60|-600|-53
Rome,Rom,6,*;corse
480|396|486
Franks,Franken,1,=belgica;d:Metz;d:Verdun;d:Toul;d:Nancy;d:Saint-Dié;d:Trèves;c:Salian Franks;c:Ripuarian Franks;c:Kingdom of the Franks
Burgundians,Burgunden,4,=rhone;=saone;c:Burgundian Kingdom
Alemanni,Alemannen,0,p:Alsace;c:Kingdom of Alamannia
Bretons,Bretonen,0,=bretons
Realm of Syagrius,Reich des Syagrius,6,=normans;d:Paris;d:Le Mans;d:Angers;d:Rennes;d:Nantes;d:Chartres;d:Orléans;d:Blois;d:Sens;d:Auxerre;d:Meaux;d:Troyes;d:Beauvais;d:Senlis;d:Soissons;d:Laon;d:Reims;d:Châlons
Visigoths,Westgoten,0,*;c:Visigothic Kingdom
511|487|533
Visigoths,Westgoten,0,=septimania;c:Visigothic Kingdom
Ostrogoths,Ostgoten,0,=provence;c:Ostrogothic Kingdom
Burgundians,Burgunden,4,=rhone;=saone;c:Burgundian Kingdom
Bretons,Bretonen,0,=bretons
Kingdom of the Franks,Frankenreich,1,*;c:Kingdom of the Franks
590|534|612
Visigoths,Westgoten,0,=septimania;c:Visigothic Kingdom
Bretons,Bretonen,0,=bretons
Neustria,Neustrien,2,=normans;=belgica;d:Beauvais;d:Le Mans;d:Angers;d:Rennes;d:Nantes
Burgundy,Burgund,4,=rhone;=saone;=provence;d:Orléans;d:Blois;d:Chartres;d:Paris;d:Sens;d:Auxerre;d:Troyes;d:Bourges;d:Périgueux;d:Sarlat;d:Angoulême;d:Saintes;d:La Rochelle;d:Agen;d:Condom;d:Toulouse;d:Rieux;d:Lavaur;d:Pamiers;d:Mirepoix;d:Saint-Papoul
Austrasia,Austrasien,1,*;c:Kingdom of the Franks
687|613|750
Visigoths,Westgoten,0,=septimania;c:Visigothic Kingdom
Bretons,Bretonen,0,=bretons
Gascony,Gascogne,2,=gascony
Aquitaine,Aquitanien,2,=aquitaine;=toulouse;d:Le Puy;d:Bordeaux;d:Bazas;d:Agen;d:Condom
Frankish kingdom,Frankenreich,1,*;c:Kingdom of the Franks
814|751|842
Bretons,Bretonen,0,=bretons
Frankish Empire,Frankenreich,1,*;c:Kingdom of the Franks;c:Duchy of Gascony
843|843|887
Brittany,Bretagne,0,p:Bretagne
Papal States,Kirchenstaat,0,c:Papal States
West Francia,Westfrankenreich,1,=flanders;x:march;d:Tournai;d:Arras;d:Saint-Omer;d:Ypres;d:Boulogne
Middle Francia,Mittelreich,2,d:Cambrai;d:Toul;d:Nancy;d:Saint-Dié;d:Metz;d:Verdun;d:Trèves;d:Liège;d:Besançon;d:Strasbourg;d:Bâle;=rhone;=provence;p:Alsace;x:middle;corse
West Francia,Westfrankenreich,1,*
East Francia,Ostfrankenreich,0,c:Kingdom of the Franks
987|888|1153
Brittany,Bretagne,2,p:Bretagne
Normandy,Normandie,2,p:Normandie
Flanders,Flandern,2,p:Flandre;p:Artois;=boulonnais;=flanders
Vermandois,Vermandois,2,b:Péronne;b:Saint-Quentin;b:Montdidier;b:Roye;b:Ham
Anjou,Anjou,2,p:Anjou;p:Saumurois
Maine,Maine,2,p:Maine
Blois and Champagne,Blois und Champagne,2,d:Blois;d:Chartres;d:Tours;d:Troyes;d:Meaux
Duchy of Burgundy,Herzogtum Burgund,2,=saone;d:Auxerre;d:Sens
Aquitaine,Aquitanien,2,=aquitaine;d:Le Puy
Gascony,Gascogne,2,=gascony;d:Bordeaux;d:Bazas;d:Agen;d:Condom
Catalan counties,Katalanische Grafschaften,0,p:Roussillon;c:County of Barcelona;c:County of Besalú;c:County of Rosellón;c:County of Pallars;c:County of Ribagorza
Holy Roman Empire,Heiliges Römisches Reich,0,p:Alsace;p:Lorraine;p:Barrois;p:Clermontois;p:Trois-Évêchés;p:Hainaut;p:Cambrésis;c:Holy Roman Empire
Kingdom of Burgundy,Königreich Burgund,4,=rhone;=provence;c:Kingdom of Arles
Crown lands and bishoprics,Kronland und Bistümer,1,d:Paris;d:Orléans;d:Senlis;d:Reims;d:Laon;d:Soissons;d:Châlons;d:Beauvais;d:Amiens;d:Noyon
Toulouse,Toulouse,2,*
1180|1154|1203
Brittany,Bretagne,3,p:Bretagne
Angevin Empire,Angevinisches Reich,3,p:Normandie;p:Anjou;p:Saumurois;p:Maine;p:Touraine;p:Poitou;p:Saintonge;p:Aunis;p:Angoumois;p:Limousin;p:Marche;b:Issoudun;b:Châteauroux;b:Vierzon;b:Agen;b:Périgueux;b:Bergerac;b:Sarlat-la-Canéda;b:Bordeaux;b:Libourne;b:Castelmoron-d'Albret;p:Gascogne;c:Angevin Empire
Flanders,Flandern,2,p:Flandre;p:Artois;=boulonnais;=somme;=flanders
Blois and Champagne,Blois und Champagne,2,d:Reims;d:Troyes;d:Meaux;d:Châlons;b:Blois;b:Romorantin-Lanthenay;b:Chartres;b:Vendôme;b:Mondoubleau
Burgundy,Burgund,2,=duchy;b:Chaumont;b:Langres
Nevers,Nevers,2,p:Nivernais;b:Auxerre
Bourbon,Bourbon,2,p:Bourbonnais
Auvergne,Auvergne,2,p:Auvergne
Toulouse,Toulouse,2,p:Languedoc;p:Foix;=quercy
Crown of Aragon,Krone Aragón,0,p:Roussillon;p:Béarn;p:Provence;c:Crown of Aragon
Holy Roman Empire,Heiliges Römisches Reich,0,=empire;p:Dauphiné;p:Lyonnais;=savoyard;comtat;c:Holy Roman Empire;c:Kingdom of Arles
Crown lands,Kronland,1,*
1230|1204|1258
Brittany,Bretagne,2,p:Bretagne
Flanders,Flandern,2,p:Flandre;=flanders
Blois and Champagne,Blois und Champagne,2,d:Reims;d:Troyes;d:Meaux;d:Châlons;b:Blois;b:Romorantin-Lanthenay;b:Chartres
Burgundy,Burgund,2,=duchy;b:Chaumont;b:Langres
Nevers,Nevers,2,p:Nivernais;b:Auxerre
Bourbon,Bourbon,2,p:Bourbonnais
La Marche,La Marche,2,p:Marche;p:Angoumois
Limousin,Limousin,2,p:Limousin;b:Périgueux;b:Bergerac;b:Sarlat-la-Canéda
Toulouse,Toulouse,2,b:Toulouse;b:Castelnaudary;b:Castres;b:Agen;p:Foix;=quercy
Guyenne,Guyenne,3,=bordelais;p:Gascogne;p:Béarn
Crown of Aragon,Krone Aragón,0,p:Roussillon;b:Montpellier;c:Crown of Aragon
Provence,Provence,0,p:Provence;comtat
Holy Roman Empire,Heiliges Römisches Reich,0,=empire;p:Dauphiné;p:Lyonnais;=savoyard;c:Holy Roman Empire;c:Kingdom of Arles
Crown lands,Kronland,1,*
1328|1259|1336
Brittany,Bretagne,2,p:Bretagne
Flanders,Flandern,2,=flanders
Artois,Artois,2,p:Artois
Burgundy,Burgund,2,=duchy
Nevers,Nevers,2,p:Nivernais
Bourbon,Bourbon,2,p:Bourbonnais;p:Marche
Blois,Blois,2,b:Blois;b:Romorantin-Lanthenay
Foix and Béarn,Foix und Béarn,2,p:Foix;p:Béarn
Armagnac,Armagnac,2,=armagnac
Guyenne,Guyenne,3,=bordelais
Ponthieu,Ponthieu,3,b:Abbeville
Crown of Aragon,Krone Aragón,0,p:Roussillon;b:Montpellier;c:Crown of Aragon;c:Kingdom of Majorca
Provence,Provence,0,p:Provence
Papal lands,Päpstliches Land,0,comtat
Dauphiné,Dauphiné,0,p:Dauphiné
Savoy,Savoyen,0,=savoyard;c:County of Savoy
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Crown lands,Kronland,1,*
1360|1337|1369
Brittany,Bretagne,2,p:Bretagne
Flanders,Flandern,2,=flanders
Burgundy,Burgund,2,=duchy;p:Artois
Nevers,Nevers,2,p:Nivernais
Bourbon,Bourbon,2,p:Bourbonnais;p:Marche
Foix and Béarn,Foix und Béarn,2,p:Foix;p:Béarn
Aquitaine,Aquitanien,3,p:Guyenne;p:Gascogne;p:Poitou;p:Saintonge;p:Aunis;p:Angoumois;p:Limousin
Ponthieu,Ponthieu,3,b:Abbeville
Calais,Calais,3,=calais
Crown of Aragon,Krone Aragón,0,p:Roussillon;c:Crown of Aragon
Provence,Provence,0,p:Provence
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,=savoyard;c:County of Savoy
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Crown lands,Kronland,1,*
1400|1370|1415
Brittany,Bretagne,2,p:Bretagne
Calais,Calais,3,=calais
Guyenne,Guyenne,3,=bordelais
Burgundian lands,Burgundische Länder,4,=duchy;p:Artois;p:Flandre;p:Franche-Comté;p:Nivernais;=flanders
Bourbon,Bourbon,2,=bourbon
Foix and Béarn,Foix und Béarn,2,p:Foix;p:Béarn
Armagnac,Armagnac,2,=armagnac;b:Rodez;b:Millau
Crown of Aragon,Krone Aragón,0,p:Roussillon;c:Crown of Aragon
Provence,Provence,0,p:Provence
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,=savoyard;c:County of Savoy
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Crown lands,Kronland,1,*
1429|1416|1452
Brittany,Bretagne,2,p:Bretagne
Calais,Calais,3,=calais
Guyenne,Guyenne,3,=bordelais
Burgundian lands,Burgundische Länder,4,=duchy;p:Artois;p:Flandre;p:Franche-Comté;p:Nivernais;=flanders;=boulonnais;b:Péronne;b:Montdidier;b:Roye;b:Saint-Quentin;b:Ham;c:Duchy of Burgundy
English France,Englisches Frankreich,3,p:Normandie;p:Île-de-France;p:Perche;p:Picardie;b:Chartres;b:Étampes;d:Reims;d:Troyes;d:Meaux;d:Châlons;d:Sens;d:Langres
Foix and Béarn,Foix und Béarn,2,p:Foix;p:Béarn
Armagnac,Armagnac,2,=armagnac;b:Rodez;b:Millau
Crown of Aragon,Krone Aragón,0,p:Roussillon;c:Crown of Aragon
Provence,Provence,0,p:Provence
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,=savoyard;c:Duchy of Savoy
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Charles VII,Karl VII.,1,*
1470|1453|1476
Brittany,Bretagne,2,p:Bretagne
Calais,Calais,3,=calais
Burgundian lands,Burgundische Länder,4,=duchy;p:Artois;p:Flandre;p:Franche-Comté;=flanders;=boulonnais;=somme;c:Duchy of Burgundy
Nevers,Nevers,2,p:Nivernais
Bourbon,Bourbon,2,=bourbon
House of Anjou,Haus Anjou,2,p:Provence
House of Anjou,Haus Anjou,2,p:Anjou;p:Maine;p:Saumurois
Foix and Béarn,Foix und Béarn,2,p:Foix;p:Béarn
Armagnac,Armagnac,2,=armagnac;b:Rodez;b:Millau
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,=savoyard;c:Duchy of Savoy
Lorraine,Lothringen,0,=lorraine
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Crown lands,Kronland,1,*
1484|1477|1531
Brittany,Bretagne,2,p:Bretagne
Calais,Calais,3,=calais
Habsburg lands,Habsburger Länder,0,p:Artois;p:Flandre;p:Franche-Comté;p:Hainaut;=flanders;b:Charolles;c:House of Habsburg
Bourbon,Bourbon,2,=bourbon
Navarre and Foix,Navarra und Foix,2,p:Foix;p:Béarn
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,=savoyard;c:Duchy of Savoy
Lorraine,Lothringen,0,=lorraine
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Kingdom of France,Königreich Frankreich,1,*
1559|1532|1600
Navarre,Navarra,2,p:Béarn
Spanish Habsburgs,Spanische Habsburger,0,p:Artois;p:Flandre;p:Franche-Comté;p:Hainaut;=flanders;b:Charolles;p:Roussillon;c:Kingdom of Spain
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,=savoyard;x:piedmont
Lorraine,Lothringen,0,=lorraine
Kingdom of France,Königreich Frankreich,1,=bishoprics
Holy Roman Empire,Heiliges Römisches Reich,0,=empire
Kingdom of France,Königreich Frankreich,1,*
1601|1601|1641
Spanish Habsburgs,Spanische Habsburger,0,p:Artois;p:Flandre;p:Franche-Comté;p:Hainaut;p:Cambrésis;=flanders;b:Charolles;p:Roussillon;c:Iberian Union
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,savoy;nice;c:House of Savoy
Lorraine,Lothringen,0,=lorraine
Holy Roman Empire,Heiliges Römisches Reich,0,p:Alsace;montbeliard
Kingdom of France,Königreich Frankreich,1,*
1661|1642|1677
Spanish Habsburgs,Spanische Habsburger,0,p:Flandre;b:Saint-Omer;b:Aire-sur-la-Lys;p:Franche-Comté;b:Valenciennes;b:Bouchain;b:Condé-sur-l'Escaut;b:Maubeuge;b:Bavay;p:Cambrésis;=flanders;b:Charolles;c:Kingdom of Spain
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,savoy;nice;c:House of Savoy
Lorraine,Lothringen,0,p:Lorraine;p:Barrois
Holy Roman Empire,Heiliges Römisches Reich,0,montbeliard
Kingdom of France,Königreich Frankreich,1,*
1715|1678|1765
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,savoy;nice;c:House of Savoy
Lorraine,Lothringen,0,p:Lorraine;p:Barrois
Holy Roman Empire,Heiliges Römisches Reich,0,montbeliard
Kingdom of France,Königreich Frankreich,1,*
1789|1766|1791
Papal lands,Päpstliches Land,0,comtat
Savoy,Savoyen,0,savoy;nice;c:Kingdom of Sardinia
Holy Roman Empire,Heiliges Römisches Reich,0,montbeliard
Kingdom of France,Königreich Frankreich,1,*;corse
1812|1792|1814
French Empire,Französisches Kaiserreich,1,*;corse;c:First French Empire
1815|1815|1859
Kingdom of Sardinia,Königreich Sardinien,0,savoy;nice;c:Kingdom of Sardinia
France,Frankreich,1,*;corse
1860|1860|1870
French Empire,Französisches Kaiserreich,1,*;corse
1871|1871|1918
Alsace-Lorraine,Elsass-Lothringen,5,n:Moselle;n:Bas-Rhin;n:Haute-Rhin
French Republic,Französische Republik,1,*;corse
1919|1919|1939
French Republic,Französische Republik,1,*;corse
1942|1940|1944
Annexed by Germany,Von Deutschland annektiert,5,n:Moselle;n:Bas-Rhin;n:Haute-Rhin
Occupied zone,Besetzte Zone,5,x:occupied
Free zone (Vichy),Freie Zone (Vichy),1,*;corse
1950|1945|2100
French Republic,Französische Republik,1,*;corse'''
# States of Cliopatria whose land the tables above describe.
OWN=re.compile(r"^(French|First French|Second French|Bourbon Kingdom|Vichy|Kingdom of (France|the Franks|Arles|Soissons|Brittany|Majorca)|West Franks|Salian|Ripuarian|Brythons$|Breton Kingdoms|Aquitaine|Duchy of (Normandy|Brittany|Aquitaine|Gascony|Burgundy|Lorraine)|County of (Toulouse|Flanders|Champagne|Nevers|Bl|Poitou|Auvergne|Périgord|Touraine|Anjou|Armagnac|Foix|Artois|Maine|Béarn|Boulogne|Barcelona|Besalú|Rosellón|Pallars|Ribagorza|Savoy)|House of (Bourbon|Valois)|Dauphiné|Free County|Comtat|Gall)")
JOIN=[(r'Kingdom of Asturias','Asturias','Asturien'),(r'Emirate of Córdoba','Córdoba','Córdoba'),(r'Caliphate of Córdoba','Caliphate of Córdoba','Kalifat von Córdoba'),
    (r'Kingdom of (Mercia|Wessex|Sussex|Kent|Essex|East Anglia)|Anglo-Saxon|Hwicce|Wihtgar','Anglo-Saxons','Angelsachsen'),
    (r'Powys|Brycheiniog|Morgannwg|Gwent|Gwynedd|Dumnonia|Dyfed|Deheubarth','Britons','Briten'),
    (r'Holy Roman Empire|Electorate|House of (Ascania|Luxembourg)|Margraviate|County of (Brabant|Holland)|Duchy of (Bavaria|Luxembourg)','Holy Roman Empire','Heiliges Römisches Reich'),
    (r'House of Habsburg|Habsburg Monarchy','Habsburg lands','Habsburger Länder'),
    (r'(Kingdom|Crown) of (Castile|León)','Castile and León','Kastilien und León'),
    (r'Spain$','Spain','Spanien'),(r'Iberian Union','Spanish Habsburgs','Spanische Habsburger'),
    (r'Crown of Aragon|County of (Urgell|Berga|Ampuria|Aragon)','Crown of Aragon','Krone Aragón'),(r'Kingdom of (Navarre|Pamplona)','Navarre','Navarra'),
    (r'Kingdom of England|Commonwealth of England','England','England'),(r'Great Britain','Great Britain','Großbritannien'),(r'United Kingdom','United Kingdom','Vereinigtes Königreich'),
    (r'Swiss|Helvetic','Swiss Confederation','Eidgenossenschaft'),(r'(House|Duchy|County) of Savoy','Savoy','Savoyen'),
    (r'Dutch Republic','Dutch Republic','Niederlande'),(r'Netherlands','Netherlands','Niederlande'),(r'Kingdom of Belgium','Belgium','Belgien'),
    (r'Duchy of Milan','Milan','Mailand'),(r'Republic of Genoa','Genoa','Genua'),(r'Republic of Pisa','Pisa','Pisa'),(r'Republic of Venice','Venice','Venedig'),
    (r'Florence|Tuscany','Tuscany','Toskana'),(r'Lombards','Lombards','Langobarden'),(r'Kingdom of Italy|Republic of Italy','Italy','Italien'),
    (r'German Empire|Weimar|Nazi|Federal Republic|German Democratic','Germany','Deutschland'),
    (r'German Confederation|Kingdom of (Bavaria|Württemberg|Hanover|Prussia|Saxony)|Baden|Hesse|Nassau|Brunswick|Saxe|Waldeck|Lippe|Hohenzollern|Westphalia|Würzburg|Regensberg|Berg$','German states','Deutsche Staaten'),
    (r'Austria','Austria','Österreich'),(r'Alamannia','Alemanni','Alemannen'),(r'Frisia','Frisians','Friesen'),(r'Thuringia','Thuringians','Thüringer'),(r'Bavarians','Bavarians','Baiern'),
    (r'Suebi','Suebi','Sueben'),(r'Greek City','Greek cities','Griechische Städte'),(r'Giudicato','Sardinia','Sardinien'),(r'Byzantine|Eastern Roman','Byzantium','Byzanz'),(r'Vandal','Vandals','Vandalen'),(r'Corsican Republic','Corsican Republic','Korsische Republik'),(r'Roman (Republic|Empire)','Rome','Rom'),
    (r'Capetian House of Anjou','Provence','Provence'),(r'Germanic|Germani','Germanic peoples','Germanen'),
    (r'Kingdom of Sardinia','Sardinia-Piedmont','Sardinien-Piemont'),(r'^Luxembourg','Luxembourg','Luxemburg'),(r'Modena|Parma','Italian duchies','Italienische Herzogtümer'),
    (r'Scotland|Kingdom of Alba','Scotland','Schottland'),(r'Dál Riata|Strathclyde|Picts','Scots and Britons','Schotten und Briten'),(r'Northumbria|Bernicia|Deira|Lindsey','Anglo-Saxons','Angelsachsen'),
    (r'Earldom of|Éire|Kingdom of (Connacht|Munster|Leinster)|Ireland|Irish','Ireland','Irland'),(r'Portug|Estado Novo','Portugal','Portugal'),(r'Granada','Granada','Granada'),(r'Almohad','Almohads','Almohaden'),
    (r'Umayyad','Caliphate','Kalifat'),(r'Naples \(Napoleonic|Kingdom of Naples','Naples','Neapel'),(r'Two Sicilies','Two Sicilies','Beide Sizilien'),(r'Sicily','Sicily','Sizilien'),(r'Papal States','Papal States','Kirchenstaat'),
    (r'Benevento|Salerno','Benevento','Benevent'),(r'Bohemia','Bohemia','Böhmen'),(r'Avar','Avars','Awaren'),(r'Moravia|Nitra','Great Moravia','Großmähren'),(r'Hungar','Hungary','Ungarn'),(r'Croatia','Croatia','Kroatien'),
    (r'Czechoslovakia','Czechoslovakia','Tschechoslowakei'),(r'Yugoslavia','Yugoslavia','Jugoslawien'),(r'Ottoman','Ottoman Empire','Osmanisches Reich'),(r'Poland|Polish|Silesia|Wrocław|Opole|Pomerania|Jagiellon|Warsaw','Poland','Polen'),
    (r'Denmark-Norway','Denmark-Norway','Dänemark-Norwegen'),(r'Denmark','Denmark','Dänemark'),(r'Kalmar','Kalmar Union','Kalmarer Union'),(r'Scandinavian|Norse|Viking','Norse','Nordleute'),(r'Swed','Sweden','Schweden'),
    (r'Brandenburg-Prussia|Oldenburg|Mecklenburg|Lübeck|Reuss|Confederation of the Rhine|Frankfurt','German states','Deutsche Staaten'),(r'Obotrites','Obotrites','Abodriten'),(r'Wittelsbach|Aquileia','Holy Roman Empire','Heiliges Römisches Reich'),
    (r'Soviet','Soviet zone','Sowjetische Zone'),(r'Ostrogoth','Ostrogoths','Ostgoten'),(r'Carantania','Carantania','Karantanien'),(r'Bosnia','Bosnia','Bosnien'),(r'Styria','Holy Roman Empire','Heiliges Römisches Reich')]
# Names of the provinces, shown between these years.
SHOWN='''Alsace|Elsass
Anjou|Anjou
Artois|Artois
Auvergne|Auvergne
Berry|Berry
Bourbonnais|Bourbonnais
Bourgogne|Burgund|Burgundy
Bretagne|Bretagne|Brittany
Béarn|Béarn
Champagne|Champagne
Corse|Korsika|Corsica
Dauphiné|Dauphiné
Flandre|Flandern|Flanders
Franche-Comté|Franche-Comté
Gascogne|Gascogne|Gascony
Guyenne|Guyenne
Languedoc|Languedoc
Limousin|Limousin
Lorraine|Lothringen
Lyonnais|Lyonnais
Maine|Maine
Marche|Marche
Nivernais|Nivernais
Normandie|Normandie|Normandy
Orléanais|Orléanais
Picardie|Picardie|Picardy
Poitou|Poitou
Provence|Provence
Roussillon|Roussillon
Saintonge|Saintonge
Touraine|Touraine
Île-de-France|Île-de-France'''
# Rank, name, German, older name, position, kind: c seat of rulers, f fortress.
TOWNS='''0|Paris||Lutetia|2.3488,48.8534|c
0|Lyon||Lugdunum|4.8207,45.7597|c
0|Marseille||Massalia|5.3698,43.2965|
1|Bordeaux||Burdigala|-.5792,44.8378|
1|Toulouse||Tolosa|1.4442,43.6047|c
1|Rouen||Rotomagus|1.0993,49.4431|
1|Reims||Durocortorum|4.0317,49.2583|
1|Strasbourg|Straßburg|Argentorate|7.7521,48.5734|
1|Metz||Divodurum|6.1757,49.1193|c
1|Nantes||Condevincum|-1.5536,47.2184|c
1|Lille|||3.0573,50.6292|f
1|Tours||Caesarodunum|.6848,47.3941|
1|Dijon||Divio|5.0415,47.322|c
1|Orléans||Cenabum|1.9093,47.903|
1|Avignon||Avenio|4.8057,43.9493|c
1|Narbonne||Narbo Martius|3.0036,43.1839|
1|Nice|Nizza|Nikaia|7.262,43.7102|
1|Brussels|Brüssel||4.3517,50.8503|
1|London||Londinium|-.1276,51.5072|c
1|Barcelona||Barcino|2.1734,41.3851|
1|Milan|Mailand|Mediolanum|9.19,45.4642|
1|Geneva|Genf|Genava|6.1432,46.2044|
1|Cologne|Köln|Colonia Agrippina|6.9603,50.9375|
1|Trier||Augusta Treverorum|6.6371,49.7499|c
2|Arles||Arelate|4.6278,43.6766|c
2|Nîmes||Nemausus|4.3601,43.8367|
2|Autun||Augustodunum|4.299,46.9511|
2|Clermont-Ferrand||Augustonemetum|3.087,45.7772|
2|Limoges||Augustoritum|1.2611,45.8336|
2|Poitiers||Limonum|.3404,46.5802|
2|Bourges||Avaricum|2.3988,47.081|c
2|Troyes||Augustobona|4.0744,48.2973|
2|Amiens||Samarobriva|2.2957,49.8941|
2|Rennes||Condate|-1.6778,48.1173|
2|Angers||Juliomagus|-.5632,47.4712|c
2|Le Mans||Vindunum|.1996,48.0061|
2|Caen|||-.3707,49.1829|c
2|Besançon||Vesontio|6.0241,47.2378|f
2|Grenoble||Cularo|5.7245,45.1885|
2|Montpellier|||3.8767,43.6108|
2|Toulon||Telo Martius|5.928,43.1242|f
2|Brest|||-4.4861,48.3904|f
2|La Rochelle|||-1.1511,46.1603|f
2|Bayonne||Lapurdum|-1.4748,43.4929|f
2|Perpignan|||2.8956,42.6887|f
2|Calais|||1.8587,50.9513|f
2|Nancy|||6.1844,48.6921|c
2|Versailles|||2.1301,48.8049|c
2|Aachen||Aquae Granni|6.0839,50.7753|c
2|Vichy||Aquae Calidae|3.4258,46.1278|c
2|Le Havre|||.1077,49.4944|f
2|Verdun||Verodunum|5.3829,49.1599|f
2|Bruges|Brügge||3.2247,51.2093|
2|Ghent|Gent||3.7174,51.0543|
2|Luxembourg|Luxemburg||6.1296,49.6116|f
2|Turin||Augusta Taurinorum|7.6869,45.0703|c
2|Genoa|Genua|Genua|8.9463,44.4056|
2|Basel||Basilia|7.5886,47.5596|
2|Ajaccio|||8.7369,41.9192|
2|Bastia|||9.4503,42.6977|f
2|Soissons||Augusta Suessionum|3.3236,49.3817|c
2|Saint-Étienne|||4.3872,45.4397|
2|Mulhouse|Mülhausen||7.3359,47.7508|
3|Saintes||Mediolanum Santonum|-.6331,45.7461|
3|Périgueux||Vesunna|.7184,45.184|
3|Cahors||Divona|1.4414,44.4475|
3|Rodez||Segodunum|2.5728,44.3506|
3|Albi||Albiga|2.148,43.9289|
3|Carcassonne||Carcaso|2.3639,43.2061|f
3|Béziers||Baeterrae|3.2114,43.3411|
3|Aix-en-Provence||Aquae Sextiae|5.4474,43.5297|c
3|Orange||Arausio|4.8086,44.1381|
3|Vienne||Vienna|4.8744,45.5256|
3|Valence||Valentia|4.8924,44.9334|
3|Chambéry|||5.9178,45.5646|c
3|Annecy|||6.1294,45.8992|
3|Gap||Vapincum|6.0786,44.5594|
3|Chalon-sur-Saône||Cabillonum|4.8528,46.7808|
3|Mâcon||Matisco|4.8322,46.3069|
3|Nevers||Noviodunum|3.1577,46.9896|
3|Auxerre||Autessiodurum|3.5736,47.7981|
3|Sens||Agedincum|3.2831,48.1978|
3|Langres||Andemantunnum|5.3339,47.8625|f
3|Châlons-en-Champagne||Durocatalaunum|4.3631,48.9567|
3|Laon||Laudunum|3.6244,49.5642|
3|Beauvais||Caesaromagus|2.0807,49.4295|
3|Chartres||Autricum|1.4891,48.4439|
3|Blois|||1.335,47.5861|c
3|Évreux||Mediolanum Aulercorum|1.151,49.0241|
3|Bayeux||Augustodurum|-.7024,49.2764|
3|Cherbourg|||-1.6221,49.6337|f
3|Saint-Malo||Aletum|-2.0257,48.6493|f
3|Vannes||Darioritum|-2.7603,47.6559|
3|Quimper|||-4.0979,47.996|
3|Angoulême||Iculisma|.1562,45.6484|
3|Pau|||-.3708,43.2951|c
3|Tarbes||Turba|.0781,43.2329|
3|Auch||Augusta Auscorum|.5852,43.6465|
3|Foix|||1.6053,42.9653|f
3|Montauban|||1.355,44.0176|
3|Le Puy|||3.8853,45.0428|
3|Moulins|||3.3334,46.5663|c
3|Aurillac|||2.4447,44.9261|
3|Arras||Nemetacum|2.7819,50.291|
3|Dunkirk|Dünkirchen||2.3768,51.0344|f
3|Boulogne||Gesoriacum|1.6147,50.7264|
3|Cambrai||Camaracum|3.2353,50.1767|
3|Sedan|||4.9402,49.7019|f
3|Toul||Tullum|5.8917,48.6751|
3|Colmar|||7.3556,48.0794|
3|Belfort|||6.8628,47.638|f
3|Dole|||5.4897,47.0922|
3|Niort|||-.4646,46.3237|
3|Lourdes|||-.0461,43.0947|
3|Arcachon|||-1.1678,44.6611|
3|Alesia||Alise-Sainte-Reine|4.5006,47.5372|
3|Bibracte||Mont Beuvray|4.0375,46.923|
3|Gergovia||Gergovie|3.1256,45.7097|'''

def parts(g,kind='Polygon'):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def solid(g):return shapely.MultiPolygon(parts(g))
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b,*_ in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out
def rings(g,unit,least):
    return [pack(r.coords,unit) for p in parts(g) if p.area>least for r in [p.exterior,*(i for i in p.interiors if Polygon(i).area>least)]]
def read(file,fine=.004):
    # Closer than the map can show, but light enough to join hundreds of pieces quickly.
    return [(f['properties'],shapely.make_valid(shapely.set_precision(shape(f['geometry']).simplify(fine),1e-5))) for f in json.load(open(source/file))['features'] if f['geometry']]
def merged(shapes):return unary_union([s.buffer(.006,quad_segs=1) for s in shapes]).buffer(-.005,quad_segs=1) if shapes else Polygon()

U=collections.defaultdict(list)
def prepare():
    """All pieces by their mark and name, and the outlines that the periods need."""
    global DIOCESES,LAND,STATES,HOME
    for mark,file,key in (('p','provinces','nom'),('b','bailliages','chef_lieu'),('d','dioceses','nom')):
        for p,g in read(f'donnees/{file}/{file}_1789.geojson'):
            # Corsica is a piece of its own. Bailliages of the same town belong together.
            if p[key] and g.centroid.x<8.4:U[mark+':'+p[key]].append(g)
    old=merged([g for k,v in U.items() if k[0] in 'pb' for g in v])
    modern=[]
    for p,g in read('ne_10m_admin_1_states_provinces.geojson'):
        if p['admin'] in ('France','Belgium') and g.intersects(WINDOW):
            U['n:'+p['name']].append(g)
            if p['admin']=='France':modern.append((p['name'],g))
    U['corse']=[g.buffer(.05) for n,g in modern if 'Cors' in n]
    U['savoy']=[g for n,g in modern if n in ('Savoie','Haute-Savoie')]
    now=merged([g for n,g in modern if 'Cors' not in n])
    rest=now.difference(unary_union([old,*U['savoy']]))
    U['nice']=[rest.intersection(box(6.8,43.4,7.8,44.5))]
    U['comtat']=[rest.intersection(box(4.6,43.7,5.8,44.5))]
    U['montbeliard']=[p for p in parts(rest.intersection(box(6,47,7.7,48.4))) if p.area>.01]
    HOME=unary_union([old,now])
    for k,v in POLYGONS.items():
        area=Polygon(v).buffer(0)
        U['x:'+k]=[area.intersection(HOME) if k=='occupied' else area.difference(HOME)]
    DIOCESES={k for k in U if k[:2]=='d:'}
    global COAST
    COAST=unary_union([shape(f['geometry']).buffer(0).intersection(WINDOW.buffer(.5)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    LAND=shapely.make_valid(COAST.simplify(.004))
    STATES=[(p['Name'],p['FromYear'],p['ToYear'],g.intersection(WINDOW)) for p,g in read('cliopatria.geojson') if p['Type']=='POLITY' and p['Name'][0]!='(' and g.intersects(WINDOW)]

def pieces(text,states,spent):
    out=[]
    for token in text.split(';'):
        if token[0]=='=':out+=pieces(GROUPS[token[1:]],states,spent)
        elif token[:2]=='c:':
            # Outside France only: inside, the old districts are more exact.
            if token[2:] not in states:print('missing',token);continue
            spent.add(token[2:]);out.append(states[token[2:]].difference(HOME))
        elif token=='*':out.append(HOME)
        else:
            assert token in U,token
            out+=U[token]
    return out

def period(job):
    head,*rows=job
    year,first,last=map(int,head.split('|'))
    states={}
    for name,a,b,g in STATES:
        if a<=year<=b:states[name]=unary_union([states[name],g]) if name in states else g
    realms=[r.split(',',3) for r in rows]
    if year==-60:realms=[people(l) for l in PEOPLES.splitlines()]+realms
    found,used,spent={},Polygon(),set()
    def take(label,shapes):
        nonlocal used
        area=shapely.make_valid(merged([s for s in shapes if not s.is_empty])).difference(used)
        used=unary_union([used,area])
        found[label]=unary_union([found[label],area]) if label in found else area
    if year==120:
        # The provinces of the Roman map, which reach a little too far where the coast is coarse.
        for name,_,_,_,shapes in json.loads((root/'public/rome/map.json').read_text())['provinces']:
            area=[]
            for r in shapes:
                x=y=0;ring=[]
                for i in range(0,len(r),2):x+=r[i];y+=r[i+1];ring.append((x/1000,y/1000))
                area.append(Polygon(ring).buffer(0))
            whole=unary_union(area).intersection(WINDOW)
            if whole.area>.02:take((name,name,6),[whole])
    for en,de,kind,text in realms:take((en,de,int(kind)),pieces(text,states,spent))
    labels={l[0]:l for l in found}
    strangers=[]
    for name,g in sorted(states.items(),key=lambda s:s[1].area):
        if name in spent or OWN.search(name) or year==120:continue
        label=next(((en,de,0) for pattern,en,de in JOIN if re.search(pattern,name)),None)
        if not label:strangers.append(name);label=(name,'',9)
        if label[0]=='England' and year>=1154 or label[0]=='Rome':label=(*label[:2],3 if label[0]=='England' else 6)
        take(labels.get(label[0],label),[g.difference(HOME)] if name!='Corsican Republic' else [g])
        labels.setdefault(label[0],label)
    areas=[[l,solid(shapely.make_valid(a.intersection(WINDOW)))] for l,a in found.items() if not a.is_empty]
    # Close the gaps between the sources, then carry each area out to sea. The viewer cuts it at the coast.
    for reach,free in ((.12,LAND),(.3,WINDOW)):
        open_=solid(WINDOW.intersection(free).difference(unary_union([a for _,a in areas])))
        for entry in sorted(areas,key=lambda e:-e[0][2]%9):
            gain=solid(entry[1].buffer(reach,quad_segs=2).intersection(open_,grid_size=1e-5))
            open_=solid(open_.difference(gain,grid_size=1e-5))
            entry[1]=solid(entry[1]).union(gain,grid_size=1e-5).buffer(.002,quad_segs=1).buffer(-.002,quad_segs=1)
    # One net of borders, so that neighbours share their line after it is made simpler.
    net=shapely.union_all([a.boundary for _,a in areas],grid_size=1e-5)
    arcs=[l.simplify(.012) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas];shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        inside=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
        if owner is not None:cells[owner].append(cell)
    done,out=[],[]
    for (label,_),c in zip(areas,cells):
        if not c:continue
        area=unary_union(c).buffer(.006,join_style='mitre').buffer(-.012,join_style='mitre').buffer(.006,join_style='mitre')
        near=area.buffer(.05)
        taken=collections.Counter(t for t,a in done if a.intersects(near))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=label
        shown=max(parts(solid(shapely.make_valid(area)).intersection(solid(LAND),grid_size=1e-5)),key=lambda p:p.area,default=None)
        if shown is None:continue
        if kind==9 or shown.area<(.05 if year==-60 or kind else .25):en=de='';kind=0 if kind==9 else kind
        # The middle of the widest place keeps the name on land.
        spot=shapely.maximum_inscribed_circle(shown.simplify(.03),tolerance=.05).coords[0]
        out.append([en,de,round(spot[0],2),round(spot[1],2),kind,shade,rings(area,1000,.002)])
    out.sort(key=lambda r:r[4])
    names=[]
    if 1600<year<1800:
        for line in SHOWN.splitlines():
            fr,de,*en=line.split('|')
            if fr=='Corse':
                if year==1789:names.append([en[0],de,9.1,42.2])
                continue
            g=max(parts(unary_union(U['p:'+fr])),key=lambda p:p.area)
            spot=shapely.maximum_inscribed_circle(g.simplify(.02),tolerance=.05).coords[0]
            names.append([en[0] if en else fr,de,round(spot[0],2),round(spot[1],2)])
    print(year,len(out),'realms','unnamed: '+', '.join(strangers) if strangers else '',flush=True)
    return dict(year=year,first=first,last=last,realms=out,provinces=names)

def roads():
    """Relays, stretches of post road with the years in which they are listed, and Roman roads."""
    years=(1632,1708,1733,1758,1783,1810,1833)
    relays,links={},collections.Counter()
    for bit,year in enumerate(years):
        for r in csv.DictReader(open(source/f'post/relays_{year}.csv')):relays[r['IDREL']]=(float(r['COORDINATES_4326_X']),float(r['COORDINATES_4326_Y']))
        for a,b in {tuple(sorted((r['IDREL_A'],r['IDREL_B']))) for r in csv.DictReader(open(source/f'post/roads_{year}.csv'))}:
            if a in relays and b in relays and a!=b:links[a,b]|=1<<bit
    order={k:i for i,k in enumerate(sorted({k for pair in links for k in pair},key=int))}
    france=HOME.buffer(.05);shapely.prepare(france)
    roman=[]
    for kind,*steps in json.loads((root/'public/rome/map.json').read_text())['roads']:
        x=y=0;line=[]
        for i in range(0,len(steps),2):x+=steps[i];y+=steps[i+1];line.append((x/1000,y/1000))
        if any(france.contains(Point(p)) for p in line[::3]):roman.append([kind,*steps])
    print(len(order),'relays,',len(links),'stretches of post road,',len(roman),'Roman roads')
    return dict(years=years,relays=[[round(v,3) for v in relays[k]] for k in order],post=[[order[a],order[b],bits] for (a,b),bits in links.items()],roman=roman)

def lines(rings,fine):
    """The rings of one period cut where borders meet, so that neighbours share each line. A ring lists
    its lines by number, ~n backwards."""
    loops=[]
    for ring in rings:
        x=y=0;line=[]
        for a,b in zip(ring[::2],ring[1::2]):
            x+=a;y+=b
            if not line or line[-1]!=(x,y):line.append((x,y))
        if line[0]==line[-1]:line.pop()
        loops.append(line)
    beside={}
    for line in loops:
        for i,q in enumerate(line):
            pair={line[i-1],line[(i+1)%len(line)]}
            beside[q]=pair if beside.get(q,pair)==pair else None
    known,arcs={},[]
    def add(line):
        back=line[::-1];forward=line<=back;key=tuple(line if forward else back)
        if key not in known:
            known[key]=len(arcs)
            arcs.append([(round(x),round(y)) for x,y in LineString(key).simplify(fine).coords])
        return known[key] if forward else ~known[key]
    out=[]
    for line in loops:
        cuts=[i for i,q in enumerate(line) if beside[q] is None] or [line.index(min(line))]
        line=line[cuts[0]:]+line[:cuts[0]+1];cuts=[c-cuts[0] for c in cuts]
        out.append([add(line[a:b+1]) for a,b in zip(cuts,[*cuts[1:],len(line)-1])])
    return arcs,out
def steps(line):return [v for (x,y),(u,w) in zip(line,[(0,0),*line]) for v in (x-u,y-w)]

def split(period):
    """The overview of a period, and its exact borders for a file of their own."""
    rings=[r for realm in period['realms'] for r in realm[6]]
    arcs,exact=lines(rings,8);rough,wide=lines(rings,60)
    fine,overview,exact,wide=[],[],iter(exact),iter(wide)
    for realm in period['realms']:
        fine.append([next(exact) for _ in realm[6]])
        joined=[[p for n in next(wide) for p in (rough[n] if n>=0 else rough[~n][::-1])[1:]] for _ in realm[6]]
        overview.append([*realm[:6],[steps([*r,r[0]]) for r in joined if len(r)>2 and Polygon(r).area>4000]])
    return {**period,'realms':overview},dict(lines=[steps(a) for a in arcs],realms=fine)

def save(name,data):
    out=root/'public/gallia';out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB')

# Towns without Roman roots, from about the year in which they are first named or were founded.
LATER=dict(l.rsplit(' ',1) for l in '''Lille 1066
Brussels 979
Caen 1025
Montpellier 985
Brest 1240
La Rochelle 1130
Perpignan 927
Calais 1181
Nancy 1061
Versailles 1038
Le Havre 1517
Bruges 850
Ghent 630
Luxembourg 963
Ajaccio 1492
Bastia 1380
Saint-Étienne 1195
Mulhouse 803
Chambéry 1057
Annecy 1107
Blois 584
Cherbourg 1026
Quimper 600
Pau 1100
Foix 1002
Montauban 1144
Le Puy 590
Moulins 990
Aurillac 894
Dunkirk 1067
Sedan 1424
Colmar 823
Belfort 1226
Dole 1000
Niort 940
Lourdes 778
Arcachon 1857'''.splitlines())

if __name__=='__main__':
    jobs=[]
    for line in PERIODS.splitlines():
        if re.match(r'-?\d+\|',line):jobs.append([line])
        else:jobs[-1].append(line)
    jobs.insert(1,['120|-52|395'])
    with ProcessPoolExecutor(3,initializer=prepare) as pool:done=list(pool.map(period,jobs))
    prepare()
    land=COAST.intersection(WINDOW)
    towns=[]
    for row in TOWNS.splitlines():
        rank,en,de,old,where,kind=row.split('|')
        towns.append([int(rank),*map(float,where.split(',')),en,de,old,'',kind,*([int(LATER[en])] if en in LATER else [])])
    exact=[split(p) for p in done]
    for p,fine in exact:save(str(p['year']),fine)
    done=[p for p,_ in exact]
    save('map',dict(land=rings(land.simplify(.01),1000,.001),periods=done,places=towns))
    save('detail',dict(land=rings(land.simplify(.0008),10000,.00001)))
    save('roads',roads())
