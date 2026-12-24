#!/usr/bin/env python3
"""Build the borders of July 1914 and August 1939 in public/ww1 and public/ww2. Needs shapely and pyshp.

Usage: python3 scripts/worldwars.py ADMIN1_ZIP ADMIN0_ZIP BOUNDARIES_FOLDER
  ADMIN1_ZIP          ne_10m_admin_1_states_provinces.zip from Natural Earth (public domain)
  ADMIN0_ZIP          ne_10m_admin_0_countries.zip from Natural Earth
  BOUNDARIES_FOLDER   simplified geoBoundaries gbOpen files, named such as POL-ADM2.geojson, for
                      POL, DNK, LTU, UKR, BLR, RUS, SVK (ADM2), GRC (ADM3) and BEL (ADM4)

The old states are put together from today's provinces and districts, so a border follows the
present administrative line that lies nearest to the historical one.
"""
import gzip,io,json,sys,zipfile
from collections import defaultdict
from pathlib import Path
import shapefile,shapely
from shapely.geometry import MultiPolygon,box,shape
from shapely.ops import unary_union

root=Path(__file__).resolve().parents[1]
admin1,admin0,folder=map(Path,sys.argv[1:4])

# State: English name | German name | side | year of entry | members. A member is a country code of Natural Earth,
# or a code with provinces after a slash. Sides are those of data/campaigns, - stands for neutral.
# A star before the name leaves the label out. Countries not listed stay neutral under their present names.
STATES={1:'''
German Empire | Deutsches Reich | C | 1914 | DEU; FRA/Bas-Rhin,Haute-Rhin,Moselle; RUS/Kaliningrad; POL/Lower Silesian,Lubusz,West Pomeranian,Pomeranian,Opole,Warmian-Masurian,Greater Poland,Kuyavian-Pomeranian
Austria-Hungary | Österreich-Ungarn | C | 1914 | AUT; HUN; CZE; SVK; SVN; HRV; BIH; POL/Lesser Poland,Subcarpathian; ITA/Bozen,Trento,Gorizia,Trieste; SRB/Južno-Backi,Južno-Banatski,Severno-Backi,Severno-Banatski,Srednje-Banatski,Sremski,Zapadno-Backi; ROU/Alba,Arad,Bihor,Bistrita-Nasaud,Brasov,Caras-Severin,Cluj,Covasna,Harghita,Hunedoara,Maramures,Mures,Salaj,Satu Mare,Sibiu,Suceava,Timis; UKR/L'viv,Ivano-Frankivs'k,Transcarpathia,Ternopil',Chernivtsi
Russian Empire | Russisches Reich | R | 1914 | RUS; FIN; ALD; EST; LVA; LTU; BLR; UKR; MDA; GEO; ARM; AZE; KAZ; KAB; UZB; TKM; KGZ; TJK; POL; TUR/Kars,Ardahan,Artvin,Iğdir
Ottoman Empire | Osmanisches Reich | C | 1914 | TUR; SYR; LBN; ISR; PSX; JOR; IRQ; SAU/Makkah,Al Madinah,Tabuk,Al Bahah,`Asir,Jizan; YEM
Nejd | Nadschd | - | 0 | SAU
Aden | Aden | E | 1914 | YEM/Abyan,Al Mahrah,Hadramawt,Lahij,Shabwah,`Adan,Al Dali'
Serbia | Serbien | E | 1914 | SRB; KOS; MKD
Montenegro | Montenegro | E | 1914 | MNE
Bulgaria | Bulgarien | C | 1915 | BGR
Romania | Rumänien | E | 1916 | ROU; BGR/Dobrich,Silistra
Greece | Griechenland | E | 1917 | GRC
Italy | Italien | E | 1915 | ITA; SMR; VAT
Libya | Libyen | E | 1915 | LBY
Eritrea | Eritrea | E | 1915 | ERI
Italian Somaliland | Italienisch-Somaliland | E | 1915 | SOM
France | Frankreich | E | 1914 | FRA; MCO
Algeria | Algerien | E | 1914 | DZA
Tunisia | Tunesien | E | 1914 | TUN
Morocco | Marokko | E | 1914 | MAR
French West Africa | Französisch-Westafrika | E | 1914 | MLI; SEN; GIN; CIV; BFA; BEN; NER; MRT
French Equatorial Africa | Französisch-Äquatorialafrika | E | 1914 | TCD; CAF; COG; GAB
Madagascar | Madagaskar | E | 1914 | MDG; COM
French Somaliland | Französisch-Somaliland | E | 1914 | DJI
French Indochina | Französisch-Indochina | E | 1914 | VNM; LAO; KHM
*French Pacific | Französischer Pazifik | E | 1914 | NCL; PYF; WLF; VUT; SPM; BLM; MAF; ATF; CLP
United Kingdom | Großbritannien und Irland | E | 1914 | GBR; IRL; IMN; GGY; JEY; GIB; MLT
Canada | Kanada | E | 1914 | CAN
Australia | Australien | E | 1914 | AUS; NFK; CSI; ATC; IOA; HMD
New Zealand | Neuseeland | E | 1914 | NZL; COK; NIU
British India | Britisch-Indien | E | 1914 | IND; PAK; BGD; MMR; KAS
Ceylon | Ceylon | E | 1914 | LKA
*British Malaya and Borneo | Britisch-Malaya und Borneo | E | 1914 | MYS; SGP; BRN
South Africa | Südafrika | E | 1914 | ZAF; LSO; SWZ
Bechuanaland | Betschuanaland | E | 1914 | BWA
Rhodesia | Rhodesien | E | 1914 | ZWE; ZMB; MWI
British East Africa | Britisch-Ostafrika | E | 1914 | KEN; UGA; TZA/Kaskazini-Pemba,Kusini-Pemba,Kaskazini-Unguja,Zanzibar South and Central,Zanzibar West
Anglo-Egyptian Sudan | Anglo-Ägyptischer Sudan | E | 1914 | SDN; SDS
Egypt | Ägypten | E | 1914 | EGY
British Somaliland | Britisch-Somaliland | E | 1914 | SOL
Nigeria | Nigeria | E | 1914 | NGA
Gold Coast | Goldküste | E | 1914 | GHA
*British possessions | Britische Besitzungen | E | 1914 | SLE; GMB; CYP; CYN; ESB; WSB; OMN; ARE; QAT; KWT; BHR; PNG; SLB; FJI; TON; KIR; TUV; GUY; BLZ; JAM; BHS; TTO; BRB; GRD; VCT; LCA; DMA; ATG; KNA; AIA; MSR; VGB; CYM; TCA; BMU; FLK; SGS; SHN; MUS; SYC; IOT; MDV; HKG; PCN; BTN; NPL
Belgium | Belgien | E | 1914 | BEL
Luxembourg | Luxemburg | - | 0 | LUX
Belgian Congo | Belgisch-Kongo | E | 1914 | COD
Portugal | Portugal | E | 1916 | PRT
Angola | Angola | E | 1916 | AGO
Mozambique | Mosambik | E | 1916 | MOZ
*Portuguese possessions | Portugiesische Besitzungen | E | 1916 | GNB; CPV; STP; TLS; IND/Goa; MAC
German East Africa | Deutsch-Ostafrika | C | 1914 | TZA; RWA; BDI
German South West Africa | Deutsch-Südwestafrika | C | 1914 | NAM
Cameroon | Kamerun | C | 1914 | CMR
Togo | Togo | C | 1914 | TGO
German New Guinea | Deutsch-Neuguinea | C | 1914 | PNG/Madang,Morobe,East Sepik,Sandaun,New Ireland,East New Britain,West New Britain,Manus,North Solomons
*German Pacific | Deutscher Pazifik | C | 1914 | WSM; FSM; MHL; PLW; MNP; NRU
Japan | Japan | E | 1914 | JPN
Korea | Korea | E | 1914 | KOR; PRK
Formosa | Formosa | E | 1914 | TWN
China | China | E | 1917 | CHN
Mongolia | Mongolei | - | 0 | MNG
Siam | Siam | E | 1917 | THA
United States | Vereinigte Staaten | E | 1917 | USA; PRI; ASM; UMI; USG; PGA
Philippines | Philippinen | E | 1917 | PHL; GUM
Cuba | Kuba | E | 1917 | CUB
Brazil | Brasilien | E | 1917 | BRA
Liberia | Liberia | E | 1917 | LBR
Persia | Persien | - | 0 | IRN
Dutch East Indies | Niederländisch-Indien | - | 0 | IDN
Dutch Guiana | Niederländisch-Guayana | - | 0 | SUR
Spanish Sahara | Spanisch-Sahara | - | 0 | SAH; MAR/Oued el Dahab,Laâyoune - Boujdour - Sakia El Hamra
Spanish Guinea | Spanisch-Guinea | - | 0 | GNQ
Denmark | Dänemark | - | 0 | DNK; FRO
Iceland | Island | - | 0 | ISL
''',2:'''
German Reich | Deutsches Reich | X | 1939 | DEU; AUT; RUS/Kaliningrad; POL/Lower Silesian,Lubusz,West Pomeranian,Opole,Warmian-Masurian,Pomeranian
Bohemia and Moravia | Böhmen und Mähren | X | 1939 | CZE
Slovakia | Slowakei | X | 1939 | SVK
Hungary | Ungarn | X | 1940 | HUN; UKR/Transcarpathia
Romania | Rumänien | X | 1940 | ROU; MDA; UKR/Chernivtsi; BGR/Dobrich,Silistra
Bulgaria | Bulgarien | X | 1941 | BGR
Finland | Finnland | X | 1941 | FIN; ALD
Italy | Italien | X | 1940 | ITA; SMR; VAT; HRV/Istarska; SVN/Ajdovščina,Bovec,Brda,Cerkno,Divaca,Hrpelje-Kozina,Idrija,Ilirska Bistrica,Izola,Kanal,Kobarid,Komen,Koper,Miren-Kostanjevica,Nova Goriška,Piran,Pivka,Postojna,Sežana,Šempeter-Vrtojba,Tolmin,Vipava
Albania | Albanien | X | 1940 | ALB
Libya | Libyen | X | 1940 | LBY
Italian East Africa | Italienisch-Ostafrika | X | 1940 | ERI; ETH; SOM
Japan | Japan | J | 1937 | JPN
Korea | Korea | J | 1937 | KOR; PRK
Formosa | Formosa | J | 1937 | TWN
Manchukuo | Mandschukuo | J | 1937 | CHN/Liaoning,Jilin,Heilongjiang
*Japanese mandate | Japanisches Mandat | J | 1941 | FSM; MHL; PLW; MNP
Thailand | Thailand | J | 1942 | THA
China | China | N | 1937 | CHN
Soviet Union | Sowjetunion | S | 1941 | RUS; BLR; UKR; MDA/Transnistria,Camenca,Grigoriopol,Stîngă Nistrului; GEO; ARM; AZE; KAZ; KAB; UZB; TKM; KGZ; TJK
Mongolia | Mongolei | S | 1945 | MNG
Poland | Polen | W | 1939 | POL; UKR/L'viv,Ivano-Frankivs'k,Ternopil',Volyn,Rivne; BLR/Brest,Grodno
Yugoslavia | Jugoslawien | W | 1941 | SRB; KOS; MKD; MNE; BIH; HRV; SVN
Greece | Griechenland | W | 1940 | GRC
France | Frankreich | W | 1939 | FRA; MCO
Algeria | Algerien | W | 1939 | DZA
Tunisia | Tunesien | W | 1939 | TUN
Morocco | Marokko | W | 1939 | MAR
Syria and Lebanon | Syrien und Libanon | W | 1939 | SYR; LBN
French West Africa | Französisch-Westafrika | W | 1939 | MLI; SEN; GIN; CIV; BFA; BEN; NER; MRT
French Equatorial Africa | Französisch-Äquatorialafrika | W | 1939 | TCD; CAF; COG; GAB
Cameroon | Kamerun | W | 1939 | CMR
Togo | Togo | W | 1939 | TGO
Madagascar | Madagaskar | W | 1939 | MDG; COM
French Somaliland | Französisch-Somaliland | W | 1939 | DJI
French Indochina | Französisch-Indochina | W | 1939 | VNM; LAO; KHM
*French Pacific | Französischer Pazifik | W | 1939 | NCL; PYF; WLF; VUT; SPM; BLM; MAF; ATF; CLP
United Kingdom | Vereinigtes Königreich | W | 1939 | GBR; IMN; GGY; JEY; GIB; MLT
Canada | Kanada | W | 1939 | CAN
Australia | Australien | W | 1939 | AUS; NFK; CSI; ATC; IOA; HMD
New Guinea | Neuguinea | W | 1939 | PNG
New Zealand | Neuseeland | W | 1939 | NZL; COK; NIU; WSM
British India | Britisch-Indien | W | 1939 | IND; PAK; BGD; KAS
Burma | Birma | W | 1939 | MMR
Ceylon | Ceylon | W | 1939 | LKA
British Malaya | Britisch-Malaya | W | 1939 | MYS; SGP; BRN
South Africa | Südafrika | W | 1939 | ZAF; LSO; SWZ
South West Africa | Südwestafrika | W | 1939 | NAM
Bechuanaland | Betschuanaland | W | 1939 | BWA
Rhodesia | Rhodesien | W | 1939 | ZWE; ZMB; MWI
Kenya and Uganda | Kenia und Uganda | W | 1939 | KEN; UGA
Tanganyika | Tanganjika | W | 1939 | TZA
Anglo-Egyptian Sudan | Anglo-Ägyptischer Sudan | W | 1939 | SDN; SDS
Egypt | Ägypten | W | 1939 | EGY
Palestine | Palästina | W | 1939 | ISR; PSX
Transjordan | Transjordanien | W | 1939 | JOR
British Somaliland | Britisch-Somaliland | W | 1939 | SOL
Aden | Aden | W | 1939 | YEM/Abyan,Al Mahrah,Hadramawt,Lahij,Shabwah,`Adan,Al Dali'
Nigeria | Nigeria | W | 1939 | NGA
Gold Coast | Goldküste | W | 1939 | GHA
*British possessions | Britische Besitzungen | W | 1939 | SLE; GMB; CYP; CYN; ESB; WSB; OMN; ARE; QAT; KWT; BHR; SLB; FJI; TON; KIR; TUV; NRU; GUY; BLZ; JAM; BHS; TTO; BRB; GRD; VCT; LCA; DMA; ATG; KNA; AIA; MSR; VGB; CYM; TCA; BMU; FLK; SGS; SHN; MUS; SYC; IOT; MDV; HKG; PCN; BTN; NPL
Belgium | Belgien | W | 1940 | BEL
Luxembourg | Luxemburg | W | 1940 | LUX
Belgian Congo | Belgisch-Kongo | W | 1940 | COD; RWA; BDI
Netherlands | Niederlande | W | 1940 | NLD
Dutch East Indies | Niederländisch-Indien | W | 1940 | IDN
*Dutch possessions | Niederländische Besitzungen | W | 1940 | SUR; ABW; CUW; SXM
Denmark | Dänemark | W | 1940 | DNK; FRO
Norway | Norwegen | W | 1940 | NOR
United States | Vereinigte Staaten | W | 1941 | USA; PRI; ASM; UMI; USG; PGA; VIR; GUM
Philippines | Philippinen | W | 1941 | PHL
Mexico | Mexiko | W | 1942 | MEX
Brazil | Brasilien | W | 1942 | BRA
Iraq | Irak | W | 1943 | IRQ
Iran | Iran | W | 1943 | IRN
*Portuguese possessions | Portugiesische Besitzungen | - | 0 | AGO; MOZ; GNB; CPV; STP; TLS; IND/Goa; MAC
Spanish Sahara | Spanisch-Sahara | - | 0 | SAH; MAR/Oued el Dahab,Laâyoune - Boujdour - Sakia El Hamra
Spanish Guinea | Spanisch-Guinea | - | 0 | GNQ
Yemen | Jemen | - | 0 | YEM
Iceland | Island | - | 0 | ISL
Turkey | Türkei | - | 0 | TUR
Danzig | Danzig | - | 0 | 
'''}
# Districts that belonged to another state than the rest of their province:
# state | file | provinces, or * for all | districts. A star at the end of a name matches its beginning.
CUTS={1:'''
Russian Empire | POL-ADM2 | Greater Poland | Kalisz,Konin,powiat kaliski,powiat koniński,powiat kolski,powiat turecki,powiat słupecki
Russian Empire | POL-ADM2 | Kuyavian-Pomeranian | Lipno County,Włocławek,powiat rypiński,powiat włocławski,powiat radziejowski,powiat aleksandrowski
Russian Empire | POL-ADM2 | Lesser Poland | powiat olkuski,powiat miechowski,powiat proszowicki
German Empire | POL-ADM2 | Silesian | Bytom,Chorzów,Gliwice,Gliwice County,Jastrzębie-Zdrój,Katowice,Mysłowice,Piekary Śląskie,Racibórz County,Ruda Śląska,Rybnik,powiat rybnicki,Siemianowice Śląskie,Świętochłowice,Tarnowskie Góry County,Tychy,Wodzisław County,Zabrze,Żory,powiat lubliniecki,powiat mikołowski,powiat pszczyński,powiat bieruńsko-lędziński
Austria-Hungary | POL-ADM2 | Silesian | powiat cieszyński,Bielsko-Biała,Bielsko County,powiat żywiecki,Jaworzno
German Empire | DNK-ADM2 | Syddanmark | Haderslev,Aabenraa,Sønderborg,Tønder
German Empire | BEL-ADM4 | * | Amel,Burg-Reuland,Büllingen,Bütgenbach,Eupen,Kelmis,Lontzen,Malmedy,Raeren,Sankt Vith,Waimes
German Empire | LTU-ADM2 | * | Klaipėda City Municipality,Neringos savivaldybė,Pagėgių savivaldybė,Šilutė District Municipality
Russian Empire | UKR-ADM2 | Ternopil' | Kremenets,Lanivtsi,Shumsk
Russian Empire | UKR-ADM2 | Chernivtsi | Khotyn,Kelmentsi,Sokyriany,Novoselytsia
Romania | UKR-ADM2 | Chernivtsi | Hertsa
Bulgaria | GRC-ADM3 | * | Orestiadas,Didymoteichou,Alexandroupolis,Soufliou,Arrianon,Maronias-Sapon,Komotinis,Iasmou,Avdiron,Mykis,Xanthis,Topirou
''',2:'''
German Reich | POL-ADM2 | Silesian | Bytom,Gliwice,Gliwice County,Racibórz County,Zabrze
German Reich | POL-ADM2 | Greater Poland | powiat pilski,powiat złotowski,powiat czarnkowsko-trzcianecki
Poland | POL-ADM2 | Warmian-Masurian | powiat działdowski,powiat nowomiejski
Poland | POL-ADM2 | Pomeranian | Gdynia,powiat pucki,powiat wejherowski,powiat kartuski,powiat kościerski,powiat starogardzki,powiat tczewski,powiat chojnicki
Danzig | POL-ADM2 | Pomeranian | Gdańsk,Sopot,powiat gdański,powiat nowodworski
German Reich | LTU-ADM2 | * | Klaipėda City Municipality,Neringos savivaldybė,Pagėgių savivaldybė,Šilutė District Municipality
Poland | LTU-ADM2 | * | Vilnius city municipality,Vilniaus rajono savivaldybė,Šalčininkų rajono savivaldybė,Trakų rajono savivaldybė,Švenčionių rajono savivaldybė,Varėnos rajono savivaldybė,Druskininkų savivaldybė
Poland | BLR-ADM2 | Minsk | Maladzyechna,Vileyka,Valozhyn,Myadzyel,Stowbtsy,Nyasvizh,Kletsk
Poland | BLR-ADM2 | Vitebsk | Braslaw,Miory,Sharkawshchyna,Hlybokaye,Dokshytsy,Pastavy
Romania | UKR-ADM2 | Odessa | Artsyi,Bilhorod Dnistrovskyi,Bolhrad,Izmali,Kiliia,Reni,Sarata,Tarutyne,Tatarbunary
Hungary | SVK-ADM2 | * | District of Kompr*,District of Dunaj*,District of Nova Zk*,District of Galanta,District of Levice,District of Rimavsk,District of Ronnava,District of Kolice*,District of Kovice*,District of Lucenec,District of Velka Krta
Finland | RUS-ADM2 | * | Vyborgsky District,Käkisalmi District,Lahdenpohja District,Sortavala District,Pitkäranta District,Suojärvi District,Petsamo District
'''}
# Parts split off by a box west, south, east, north, where the districts are missing or do not fit.
BOXES={1:[('Japan','RUS',(141.6,45.8,144.9,50)),('Japan','RUS',(145,43.2,157,51.1)),('Italy','GRC',(26.25,35.3,29.7,37.5))],
 2:[('Japan','RUS',(141.6,45.8,144.9,50)),('Japan','RUS',(145,43.2,157,51.1)),('Italy','GRC',(26.25,35.3,29.7,37.5)),('Manchukuo','CHN',(116.8,41.2,127,54)),('Romania','UKR',(28.2,45.1,29.75,46.1))]}
# Label positions where the middle of the largest part is not the best place.
LABELS={'German Empire':(10.6,51.6),'Austria-Hungary':(18.6,47.3),'Russian Empire':(40,56),'Ottoman Empire':(34,39),'Soviet Union':(42,56),'German Reich':(10.4,51),
 'France':(2.4,46.8),'Italy':(12.6,42.9),'United Kingdom':(-1.6,52.9),'Norway':(9,61),'United States':(-98,39.5),'Canada':(-101,56),'Denmark':(9.2,56),'Greece':(22,39.4),
 'Japan':(138.2,36.4),'Croatia':(16,45),'British India':(78,22.5),'China':(104,33),'Romania':(25.6,44.7),'Persia':(54.5,32.5),'Yugoslavia':(19,44.2),'Poland':(20.4,52),'Finland':(26,63)}

EUROPE=box(-12,27,50,71)
FINE,WIDE,WORLD=.004,.02,.06

def table(file):
    archive=zipfile.ZipFile(file)
    name=next(n for n in archive.namelist() if n.endswith('.shp'))[:-4]
    part=lambda end:io.BytesIO(archive.read(name+end))
    return shapefile.Reader(shp=part('.shp'),dbf=part('.dbf'),shx=part('.shx'),encoding='utf-8')
polygons=lambda g:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>1e-9]
provinces=[]
for item in table(admin1).iterShapeRecords():
    code=item.record['adm0_a3']
    if code!='ATA':provinces.append((code,item.record['name'],shapely.set_precision(shapely.make_valid(shape(item.shape.__geo_interface__)),1e-5)))
known={(code,name) for code,name,_ in provinces}
names={r['ADM0_A3']:(r['NAME_EN'],r['NAME_DE']) for r in table(admin0).iterRecords()}
districts={}
def district(file):
    if file not in districts:
        data=json.loads((folder/(file+'.geojson')).read_text())
        districts[file]=[(f['properties']['shapeName'].strip(),shapely.make_valid(shape(f['geometry']))) for f in data['features']]
    return districts[file]

def build(number):
    states,owner={},{}
    for line in STATES[number].strip().splitlines():
        en,de,side,year,members=[v.strip() for v in (line+' ').split('|')]
        key=en.lstrip('*')
        states[key]=dict(en='' if en!=key else key,de='' if en!=key else de,side=side,year=int(year),parts=[])
        for member in filter(None,members.split('; ')):
            code,_,some=member.strip().partition('/')
            for name in some.split(',') if some else [None]:
                assert name is None or (code,name) in known,(code,name)
                assert (code,name) not in owner,(code,name)
                owner[code,name]=key
    pieces=[]
    for code,name,geometry in provinces:
        key=owner.get((code,name)) or owner.get((code,None))
        if not key:
            en,de=names[code]
            key=en
            states.setdefault(key,dict(en=en,de=de,side='-',year=0,parts=[]))
        pieces.append([code,name,geometry,key])
    def split(state,test,near,far):
        for code,name,geometry,key in list(pieces):
            if not test(code,name) or key==state or not geometry.intersects(near):continue
            inside=geometry.intersection(near)
            if inside.area<1e-5:continue
            # What lies outside the district file, such as a finer coast, goes to the nearer side.
            rest=polygons(geometry.difference(near))
            # Slivers along a border that both sources draw a little differently stay with the larger part.
            thin=lambda p:p.area<.03 and p.buffer(-.02).is_empty
            taken=[p for p in polygons(inside) if not thin(p)]
            keep=[p for p in polygons(inside) if thin(p)]
            if not taken:continue
            fingers=[]
            for part in rest:
                body=part.buffer(-.025).buffer(.035).intersection(part)
                for piece in polygons(part.difference(body)) if body.area else []:
                    if piece.area>2e-5 and piece.distance(near)<.001:fingers.append(piece)
            if fingers:rest=[q for p in rest for q in polygons(p.difference(unary_union(fingers)))]
            taken+=fingers
            for part in rest:
                other=part.intersection(far).area
                if part.distance(near)<.001 and (thin(part) or other<part.area*.2 and part.area<.05):taken.append(part)
                else:keep.append(part)
            pieces.remove([code,name,geometry,key])
            pieces.append([code,name,unary_union(taken),state])
            if keep:pieces.append([code,name,unary_union(keep),key])
    for line in CUTS[number].strip().splitlines():
        state,file,where,some=[v.strip() for v in line.split('|')]
        assert state in states,state
        wanted=[]
        for name in some.split(','):
            found=[g for n,g in district(file) if n==name or name.endswith('*') and n.startswith(name[:-1])]
            assert found,(file,name)
            wanted+=found
        near=unary_union(wanted)
        far=unary_union([g for _,g in district(file) if not any(g is w for w in wanted) and g.distance(near)<1])
        code=file[:3]
        provinces_in=where.split(',')
        assert where=='*' or all((code,n) in known for n in provinces_in),where
        split(state,lambda c,n:c==code and (where=='*' or n in provinces_in),near,far.difference(near))
    for state,code,edges in BOXES[number]:
        near=box(*edges)
        for piece in list(pieces):
            if piece[0]!=code or piece[3]==state or not piece[2].intersects(near):continue
            pieces.remove(piece)
            rest=piece[2].difference(near)
            pieces.append([*piece[:2],piece[2].intersection(near),state])
            if rest.area:pieces.append([*piece[:2],rest,piece[3]])
    parts=defaultdict(list)
    for *_,geometry,key in pieces:parts[key].append(geometry)
    keys=[k for k in states if parts[k]]
    print(number,'without area:',[k for k in states if not parts[k]])
    shapes=[]
    for key in keys:
        whole=unary_union([g.buffer(2e-5,join_style='mitre') for g in parts[key]]).buffer(-2e-5,join_style='mitre')
        shapes.append(MultiPolygon([p for p in polygons(whole) if p.area>2e-5]))
    # Small enclaves come from slivers between the sources or from lakes. The state around them takes them.
    filled=[[type(p)(r) for p in g.geoms for r in p.interiors if type(p)(r).area<.06] for g in shapes]
    for i,holes in enumerate(filled):
        if not holes:continue
        gone=unary_union(holes)
        shapes=[MultiPolygon(polygons(unary_union([g,gone]))) if i==j else MultiPolygon(polygons(g.difference(gone))) if g.intersects(gone) else g for j,g in enumerate(shapes)]
    outlines(number,keys,states,shapes)

def outlines(number,keys,states,shapes):
    folder=root/f'public/ww{number}'
    folder.mkdir(exist_ok=True)
    label=[]
    for key,geometry in zip(keys,shapes):
        largest=max(geometry.geoms,key=lambda p:p.area)
        point=LABELS.get(key) or shapely.maximum_inscribed_circle(largest,tolerance=.05).coords[0]
        label.append([round(point[0],2),round(point[1],2)])
    snapped=[shapely.set_precision(g,1e-4) for g in shapes]
    def coverage(tolerance):return shapely.coverage_simplify(snapped,tolerance)
    def ring(points,unit):
        out,last=[],(0,0)
        for x,y in points[:-1]:
            p=(round(x*unit),round(y*unit))
            if out and p==last:continue
            out+=[p[0]-last[0],p[1]-last[1]];last=p
        return out if len(out)>=6 else None
    def rings(geometry,unit,smallest,keep=None):
        parts=sorted(polygons(geometry),key=lambda p:-p.area)
        found=[]
        for i,p in enumerate(parts):
            if i and p.area<smallest(p):continue
            for line in [p.exterior,*p.interiors]:
                points=[*line.coords]
                if keep:points=[c for c in points if keep(c)]
                if len(points)>3 and (r:=ring(points,unit)):found.append(r)
        return found
    overview=[rings(g,1000,lambda p:.02) for g in coverage(WORLD)]
    rough={c for g in coverage(WIDE) for p in polygons(g) for line in [p.exterior,*p.interiors] for c in line.coords}
    west,south,east,north=EUROPE.bounds
    keep=lambda c:west<c[0]<east and south<c[1]<north or c in rough
    detail=[rings(g,10000,lambda p:.00015 if EUROPE.intersects(p) else .001,keep) for g in coverage(FINE)]
    data=dict(states=[[states[k]['en'],states[k]['de'],*at,states[k]['side'],states[k]['year'],shape] for k,at,shape in zip(keys,label,overview)])
    for name,content in [('map',data),('detail',detail)]:
        text=json.dumps(content,ensure_ascii=False,separators=(',',':'))+'\n'
        (folder/(name+'.json')).write_text(text)
        print(name,len(states),'states',len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
for number in STATES:build(number)
