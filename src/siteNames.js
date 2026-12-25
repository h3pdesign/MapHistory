// German names for the maps of siteMap.js, whose data holds English ones. A name comes from the list, or else from the
// rules for buildings and sites below. What neither knows is a proper name and stays as it is.
const list=text=>Object.fromEntries(text.trim().split(/\s*[;\n]\s*/).map(entry=>entry.split('=')))
const names=list(`
Western Desert=Westliche Wüste; Eastern Desert=Östliche Wüste; Lower Egypt=Unterägypten; Upper Egypt=Oberägypten; Lower Nubia=Unternubien
site unknown=Lage unbekannt; Faiyum=Faijum; Wadi Natrun=Wadi an-Natrun; Luxor Temple=Luxor-Tempel; Great Temple of the Aten=Großer Aton-Tempel; Royal Wadi=Königliches Wadi
Valley of the Queens=Tal der Königinnen; Valley of the Kings=Tal der Könige; West Valley=Westtal; Workmen's Village=Arbeiterdorf
Thebes=Theben; Akhetaten=Achet-Aton; Giza=Gizeh; Saqqara=Sakkara; Dahshur=Dahschur; Lisht=Lischt; Itj-tawy nearby=bei Itj-taui; Menat-Khufu nearby=bei Menat-Chufu
Avaris=Auaris; Shedet=Schedet; Crocodilopolis=Krokodilopolis; Heracleopolis=Herakleopolis; Asyut=Assiut; Aswan=Assuan
Coptos=Koptos; Kharga=Charga; Dakhla=Dachla; Canopus=Kanopus; Akhet-Khufu=Achet-Chufu; Akhmim=Achmim
Alexandria on the Tigris=Alexandria am Tigris; Porphyrites mountain=Berg Porphyrites
Northwest Village=Nordwestdorf; Footpath Station=Station am Fußweg; Abu Hegilig South=Abu Hegilig Süd; Sikait Middle=Sikait Mitte
Awlad Azzaz Site=Awlad Azzaz; Damietta Branch=Nilarm von Damiette; Crocodile Necropolis=Krokodilnekropole
Great Palace=Großer Palast; North Palace=Nordpalast; South Palace=Südpalast; Great Pyramid of Giza=Große Pyramide von Gizeh; The Great Sphinx=Große Sphinx
Red Pyramid=Rote Pyramide; Bent Pyramid=Knickpyramide; Meidum Pyramid=Pyramide von Meidum; Satellite Pyramid=Nebenpyramide; Subsidiary pyramid=Nebenpyramide
Buried Pyramid=Begrabene Pyramide; White Pyramid=Weiße Pyramide; Headless Pyramid=Kopflose Pyramide; South Saqqara Pyramid=Pyramide von Sakkara-Süd
Pyramid of Elefantine=Pyramide von Elephantine; Mortuary Temple=Totentempel; Solar temple=Sonnentempel; Birth House=Geburtshaus; Kalabsha Temple (moved)=Tempel von Kalabscha (versetzt)
Chapel of the White Queen=Kapelle der Weißen Königin; Boat Pits=Bootsgruben; Boat pits=Bootsgruben; Upper Terrace=Obere Terrasse; Opet Temple=Tempel der Opet; Amon Temple=Tempel des Amun
Temple of Hathor and Nefertari=Tempel der Hathor und der Nefertari; Tomb of Ptahhotep and his son=Grab des Ptahhotep und seines Sohnes
First Pylon=Erster Pylon; Peristyle Hall of Thutmose IV=Peristylhalle von Thutmosis IV.; Amenhotep III Court=Hof von Amenhotep III.; Wadjet Hall=Wadjet-Halle
Southern storerooms=Südliche Magazine; Sokarian chambers=Räume des Sokar; Eastern colonnade of Taharqa=Östliche Kolonnade des Taharqa; Offering rooms=Opferräume; Hall of Offering=Opferhalle
First Hypostile Hall (Pronaos)=Erste Säulenhalle (Pronaos); Second Hypostile Hall (Festival Hall)=Zweite Säulenhalle (Festhalle); Sanctuary=Sanktuar
Tomb of Unfinished=Unvollendetes Grab; Unfinished Tomb=Unvollendetes Grab; Tomb of Anonymus=Grab, unbekannt; Animal Tomb=Tiergrab; Tomb of Coptic hermitage=Grab, koptische Einsiedelei
Anonymus tomb=Grab, unbekannt; Anonymus Tomb=Grab, unbekannt; Anoniymus tomb=Grab, unbekannt; Anonymus queen tomb=Grab einer unbekannten Königin
Princess Anonymus tomb=Grab einer unbekannten Prinzessin; Princess Anonymus or Queen tomb=Grab einer unbekannten Prinzessin oder Königin; Quenn tuy tomb=Grab der Königin Tuja; Henutmire Queen tomb=Grab der Königin Henutmire
Queen Minefer & Prince Pareherunemef tomb=Grab der Königin Minefer und des Prinzen Pareherwenemef; Prince Baki and princess Hatneferet tomb=Grab des Prinzen Baki und der Prinzessin Hatneferet
Anonymus princess and Duatentipet Queen tomb=Grab einer unbekannten Prinzessin und der Königin Duatentopet; Tomb of Prince Kwa Em Waset=Grab des Prinzen Chaemwaset; Vizier Imhotep tomb=Grab des Wesirs Imhotep
Prince Minemhat and Hamenhetep tomb=Grab der Prinzen Minemhat und Amenhotep; Princess Merytra (I) and princess Urmerutes tomb=Grab der Prinzessinnen Merytra (I) und Urmerutes
The Second Portico=Zweiter Portikus; left lower portico=Unterer Portikus links; right lower portico=Unterer Portikus rechts
Barque Chapel of Hakoris=Barkenkapelle des Hakoris; Temple Barque Chapel of Ramesses III=Barkenkapelle von Ramses III.; Imperial Cult Chapel=Kapelle des Kaiserkults; Bubastite Portal=Bubastidenportal
Central Bark Shrine=Barkenschrein; Botanical Gardens of Thutmose III=Botanischer Garten von Thutmosis III.; Contra Temple=Gegentempel; Trajan's Kiosk=Kiosk des Trajan
Older Temple of Kalabsha=Älterer Tempel von Kalabscha; Nilometer of the Khnum Temple=Nilometer des Chnum-Tempels; Kom Ombo temple Well=Brunnen des Tempels von Kom Ombo; Chapelle d'Hathor=Kapelle der Hathor
Ayn-Manawir Temple=Tempel von Ayn Manawir
Upper Mesopotamia=Obermesopotamien; Syrian Desert=Syrische Wüste; Assyria=Assyrien; Lower Sea=Unteres Meer; Middle Euphrates=Mittlerer Euphrat; Sealand=Meerland
Palaces of Nineveh=Paläste von Ninive; Arsenal of Esarhaddon=Zeughaus Asarhaddons; Royal Citadel=Königliche Zitadelle; Precinct of Anu=Bezirk des Anu; Precinct of Inanna=Bezirk der Inanna; Acropole=Akropolis
Nineveh=Ninive; Dur-Sharrukin=Dur-Scharrukin; Kish=Kisch; Lagash=Lagasch; Eshnunna=Eschnunna; Shubat-Enlil=Schubat-Enlil; Carchemish=Karkemisch; Karkamish=Karkamisch
Shuruppak=Schuruppak; Mashkan-shapir=Maschkan-schapir; Shaduppum=Schaduppum; Urkesh=Urkesch; Washukanni?=Waschukanni?; Ctesiphon=Ktesiphon; Ecbatana=Ekbatana; Seleucia=Seleukia
Tuttul of the south=Tuttul im Süden; Shanidar Cave=Höhle von Schanidar; Kar-Shalmaneser=Kar-Salmanassar; Aqueduct of Sennacherib=Aquädukt Sanheribs; Jerwan Aqueduct=Aquädukt von Jerwan; Mount Judi=Berg Dschudi
Zahhak Castle=Burg Zahhak; Tang-i Var Rock Relief=Felsrelief von Tang-i Var; Mosul=Mossul
Royal Palace of Qatna=Königspalast von Qatna; Camp of Diocletian at Palmyra=Diokletianslager in Palmyra; Temple of Ba'al at Palmyra=Baal-Tempel in Palmyra; Temple of Al-Lat at Palmyra=Al-Lat-Tempel in Palmyra; Temple of Nabu at Palmyra=Nabu-Tempel in Palmyra
Review Palace=Zeughaus; New Year's Festival House=Neujahrsfesthaus; New Palace=Neuer Palast; Old Palace=Alter Palast; Great Ziggurat of Ashur=Große Zikkurat von Assur
Northwest Palace of Ashurnasirpal II=Nordwestpalast Assurnasirpals II.; Ezida, Temple of Nabu=Ezida, Tempel des Nabu; Ebabbar, Temple of Shamash=Ebabbar, Tempel des Schamasch; Ekishnugal, Precinct of Nanna=Ekischnugal, Bezirk des Nanna
Fort Shalmaneser=Fort Salmanassar; Great Mosque of Samarra=Große Moschee von Samarra; Dur-Kurigalzu ziggurat=Zikkurat von Dur-Kurigalzu; Southern Palace of Nebuchadnezzar=Südpalast Nebukadnezars
Etemenanki, Tower of Babel=Etemenanki, Turm zu Babel; Processional Way=Prozessionsstraße; Outer Wall of Babylon=Äußere Mauer von Babylon; Ishtar Gate=Ischtar-Tor
Acropolis palace at Jebel Khalid=Palast der Akropolis von Dschebel Chalid; Enclosures A to D=Anlagen A bis D; Crown Prince's Palace=Kronprinzenpalast; Greek Theatre=Griechisches Theater; Royal Cemetery=Königsfriedhof
House of Ea-nasir=Haus des Ea-nasir; Agora of Palmyra=Agora von Palmyra
Western Regions=Westliche Regionen; Tibetan Plateau=Hochland von Tibet; Han Empire=Han-Reich; South Sea=Südmeer; Yellow Sea=Gelbes Meer; East Sea=Ostmeer; Taklamakan Desert=Taklamakan; Qinghai Lake=Qinghai-See
Hexi Corridor=Hexi-Korridor; Sichuan Basin=Becken von Sichuan; Yangtze=Jangtse; Yellow River=Gelber Fluss; Central Plain=Zentralebene; Bohai Sea=Bohai-Meer; Lake Dian=Dian-See; Lake Tai=Tai-See; Dongting Lake=Dongting-See
West River=Westfluss; Former course of the Yellow River=Früherer Lauf des Gelben Flusses
capital=Hauptstadt; old Hangu Pass=alter Hangu-Pass; home of Confucius=Heimat des Konfuzius; Protector General=Generalprotektor; Jade Gate=Jadetor; frontier forts=Grenzfestungen; irrigation=Bewässerung
Mausoleum of the First Emperor=Mausoleum des Ersten Kaisers; last Shang capital=letzte Hauptstadt der Shang; post station=Poststation; Lingqu Canal=Lingqu-Kanal; Qin capital=Hauptstadt der Qin; early Qin capital=frühe Hauptstadt der Qin
Emperor Wu=Kaiser Wu; Emperor Jing=Kaiser Jing; Emperor Gaozu=Kaiser Gaozu; Emperor Wen=Kaiser Wen; Emperor Xuan=Kaiser Xuan; Emperor Zhao=Kaiser Zhao; Emperor Cheng=Kaiser Cheng; Emperor Yuan=Kaiser Yuan; Emperor Hui=Kaiser Hui
tombs of Liu Sheng=Gräber des Liu Sheng; tomb of Liu He=Grab des Liu He; copper=Kupfer; iron and salt=Eisen und Salz; home of the Zhou=Heimat der Zhou; Western Zhou=Westliche Zhou; capital of Chu=Hauptstadt von Chu
Tomb of Marquis Yi of Zeng=Grab des Markgrafen Yi von Zeng; Qin archive=Archiv der Qin; from 366 CE=seit 366 n. Chr.; from 1420 CE=seit 1420
Terracotta Army=Terrakotta-Armee; tombs of Liang=Gräber von Liang; kings of Dian=Könige von Dian; ironworks=Eisenhütte; Lower Yan Capital=Untere Hauptstadt von Yan; capital of Jin=Hauptstadt von Jin; Qin laws=Gesetze der Qin
north=Norden; south=Süden; early Shang=frühe Shang; Zheng and Han=Zheng und Han; capital of Wei=Hauptstadt von Wei; capital of Zhongshan=Hauptstadt von Zhongshan; Forbidden City=Verbotene Stadt; Temple of Heaven=Himmelstempel
Shang city=Stadt der Shang; palaces and temples=Paläste und Tempel; Tomb of the Marquis of Haihun=Grab des Markgrafen von Haihun; Tomb of Empress Dowager Bo=Grab der Kaiserinwitwe Bo; Tomb of the First Emperor=Grab des Ersten Kaisers
Tomb of Empress Shangguan=Grab der Kaiserin Shangguan; Tomb of Empress Lü=Grab der Kaiserin Lü; Tomb of Empress Dou=Grab der Kaiserin Dou; Tomb of Emperor Wen=Grab des Kaisers Wen; Han Hangu Pass=Hangu-Pass der Han
Pit of the Officials=Grube der Beamten; Pit of the Stone Armour=Grube der Steinpanzer; Pit of the Acrobats=Grube der Akrobaten
Gate of Divine Might=Tor der Göttlichen Macht; Palace of Heavenly Purity=Palast der Himmlischen Reinheit; Hall of Preserving Harmony=Halle der Erhaltung der Harmonie; Hall of Supreme Harmony=Halle der Höchsten Harmonie; Gate of Supreme Harmony=Tor der Höchsten Harmonie
Meridian Gate=Mittagstor; East Glorious Gate=Osttor (Donghuamen); West Glorious Gate=Westtor (Xihuamen); Hall of Great Perfection=Halle der Großen Vollendung; Gate of Great Perfection=Tor der Großen Vollendung
Hall of Mental Cultivation=Halle der Pflege des Geistes; Palace of Earthly Tranquility=Palast der Irdischen Ruhe; Hall of Central Harmony=Halle der Mittleren Harmonie; Hall of Prayer for Good Harvests=Halle des Erntegebets
Imperial Vault of Heaven=Halle des Himmelsgewölbes; Kuiwen Pavilion=Kuiwen-Pavillon
Zhoukoudian Peking Man=Zhoukoudian, Pekingmensch; Nihewan Basin=Nihewan-Becken; Yinqueshan Han Slips=Bambustexte der Han von Yinqueshan; Lei Cheng Uk Han Tomb Museum=Museum des Han-Grabes Lei Cheng Uk; Helan Mountains perietal art=Felsbilder im Helan-Gebirge
Ancient Linzi=Altes Linzi; Ancient Tongguan=Altes Tongguan; Ancient Weicheng=Altes Weicheng; Ancient Xingyang=Altes Xingyang; Yadong Custom House=Zollhaus Yadong; Fat Tau Chau Custom Station=Zollstation Fat Tau Chau; Miran fort=Festung Miran
South Lopnor=Süd-Lop-Nor; Sanhaizi Tombs and Deer Stone=Gräber und Hirschstein von Sanhaizi; Karuo culture=Karuo-Kultur; Graveyard of the National Heroes=Friedhof der Nationalhelden; Hami Tianshan Beilu cemetery=Gräberfeld Tianshan Beilu in Hami
Tomb Pagodas of Qiongzhu Temple=Grabpagoden des Qiongzhu-Tempels; Great Stone Tombs of Liangshan=Große Steingräber von Liangshan; Fan Min Statue and Stele=Statue und Stele des Fan Min; Hanging Coffins of Bo=Hängende Särge der Bo
Mogou Site (including cemetery)=Mogou mit Gräberfeld; Shuijing Street Distillery=Brennerei in der Shuijing-Straße; Jianmen Shudao National Park=Nationalpark Jianmen Shudao; Laojunshan Saltpeter Cave=Salpeterhöhle von Laojunshan
Eastern Thousand Buddha Caves=Östliche Tausend-Buddha-Höhlen; Tongjiang Thousand Buddha Caves=Tausend-Buddha-Höhlen von Tongjiang; Wolongshan Thousand Buddha Caves=Tausend-Buddha-Höhlen von Wolongshan; Thousand-buddha Grottoes, Nanjing=Tausend-Buddha-Grotten von Nanjing
Pilu Cave Stone Carvings=Steinreliefs der Pilu-Höhle; Laogulou Administrative Office=Amtssitz Laogulou; Shen Fujun Towers=Türme des Shen Fujun; Cave Sites in Bubing Basin=Höhlenfundplätze im Bubing-Becken; Granary Site at Sunjianantou=Speicher von Sunjianantou
South Grotto Temple=Südlicher Grottentempel; North Grotto Temple=Nördlicher Grottentempel; Zinc-Smelting Sites in Chongqing=Zinkhütten in Chongqing; Palace of Nine Perfections=Palast der Neun Vollendungen
Yunling Mausoleum of Han=Yunling-Mausoleum der Han; East Mausoleum of Qin=Östliches Mausoleum der Qin; Hui Mausoleum of Tang=Hui-Mausoleum der Tang; Shunling Mausoleum (Later Zhou)=Shunling-Mausoleum (Spätere Zhou); Tomb of Duke of Qin at Taigongmiao=Grab eines Herzogs von Qin in Taigongmiao
Remains of Shahe Ancient Bridge=Reste der alten Brücke von Shahe; Liye Daban Site and Tombs=Gräber von Liye Daban; Old Fortress in Fenghuang=Alte Festung in Fenghuang; Eighteen Tombs of the Tang Dynasty=Achtzehn Gräber der Tang; Cang Jie Temple and Tomb=Tempel und Grab des Cang Jie
Machi City Ruins and Zhaowan Tombs=Stadtruinen von Machi und Gräber von Zhaowan; Chengyi Canal-Granary=Kanalspeicher Chengyi; Great Wall of Wei=Große Mauer von Wei; Guyang Qin Great Wall=Große Mauer der Qin bei Guyang; Underground Great Wall=Unterirdische Große Mauer
Qin Cities=Städte der Qin; Lady Xian's Grave=Grab der Frau Xian; Linhe Old=Altes Linhe; Shiwang Coin Manufacturing=Münzstätte Shiwang; Marquis of Chongling's=Grab des Markgrafen von Chongling; Horinger Eastern Han Painted Tombs=Bemalte Gräber der Östlichen Han in Horinger
Jinancheng of Chu=Jinancheng der Chu; Wangcheng of Eastern Zhou Dynasty=Königsstadt der Östlichen Zhou; Luoyang City Tiantang=Tiantang in Luoyang; Shuikoushan Lead-zinc Mining=Blei- und Zinkbergwerk Shuikoushan; Tongmuling Mining=Bergwerk Tongmuling
Altar of Empress Wu Zetian=Altar der Kaiserin Wu Zetian; Xihetou Tunnel Warfare=Kampftunnel von Xihetou; Ranzhuang Tunnel Warfare=Kampftunnel von Ranzhuang; west gate of Guangzhou City Wall=Westtor der Stadtmauer von Guangzhou; Southern Han Mausoleums Museum=Museum der Mausoleen der Südlichen Han
Later Han Mausoleums=Mausoleen der Späteren Han; Dong'ao Bay Dune=Düne der Dong'ao-Bucht; Anshan Dune=Düne Anshan; Haogang Midden=Muschelhaufen Haogang; Guye Midden=Muschelhaufen Guye; Archeological Mengzhuang=Fundplatz Mengzhuang
Xuchang Man in Lingjing=Mensch von Xuchang in Lingjing; Battle of Shanggao=Schlacht von Shanggao; Hualin Paper Mill=Papiermühle Hualin; Sizhou Paper Mill=Papiermühle Sizhou; Damingfu Old Town=Altstadt Damingfu; Xingcheng Old Town=Altstadt Xingcheng
Tombs of Dingtao King=Gräber der Könige von Dingtao; Ancient Copper Mine in Tongling=Altes Kupferbergwerk in Tongling; Congzang Mass Burial Tombs=Massengräber von Congzang; Remains of Tuqiao Lock=Reste der Schleuse Tuqiao; Guangyangcheng burial=Grab von Guangyangcheng
Xiaotang Mountain Han Shrine=Schrein der Han am Berg Xiaotang; Luxian Ancient City Site Park=Park der alten Stadt Luxian; Three Kingdoms Site Park=Park der Drei Reiche; Remain of Fushan Xihuang Temple=Reste des Xihuang-Tempels in Fushan
Tombs of Han Dynasty Kings of Lu=Gräber der Han-Könige von Lu; Tombs of Han Dynasty Kings of Chu=Gräber der Han-Könige von Chu; Xianren Cave and Diaotonghuan=Höhle Xianren und Diaotonghuan; Former Chung Hsing Coal Mining Co.=Frühere Kohlengesellschaft Chung Hsing
Xianzitan Petroglyphs=Felsbilder von Xianzitan; Mogushan North=Mogushan Nord; Yongling South=Yongling Süd; Gold Mine in Baojia=Goldbergwerk in Baojia; Wufushan Silver-Lead Mine=Silber- und Bleibergwerk Wufushan; Minyue State's Imperial=Kaiserstadt des Staates Minyue
Former Kulangsu Municipal Council=Früherer Stadtrat von Kulangsu; Tangshan earthquake=Erdbeben von Tangshan; Daqingshan Breakout Battle, Linyi=Schlacht von Daqingshan, Linyi; Mausoleums of Tian Qi King=Mausoleen der Könige von Tian Qi; Mausoleums of the Zhao Kings=Mausoleen der Könige von Zhao
Pucheng mound tombs=Hügelgräber von Pucheng; Stone Ram and Tiger Tombs=Gräber mit Steinwiddern und Steintigern; Southern Clan Office=Südliches Sippenamt; Maritime Trade Office (Quanzhou)=Seehandelsamt (Quanzhou); Remains of Deji Gate=Reste des Deji-Tors; Sanzuodian Stone=Steinstadt Sanzuodian
Remains of Buildings in Zhongshan=Gebäudereste in Zhongshan; Dayishan Stone Coffin Tombs=Steinsarggräber von Dayishan; Qin Dynasty Beidahe Palace=Palast der Qin in Beidahe; Haitan Strait Underwater=Unterwasserfunde in der Haitan-Straße; of Gongchen Temple=Gongchen-Tempel
Captial of Fu State=Hauptstadt des Staates Fu; Liyushan-Laohuling Dam=Damm Liyushan-Laohuling; Japanese Gas Test Site at Bayanhan=Japanisches Giftgas-Versuchsgelände in Bayanhan; Tianzhu Mountain Cliff stone=Felsinschriften am Berg Tianzhu; Fanshan Alum Mine=Alaunbergwerk Fanshan
Dolmens in South Zhejiang=Dolmen im Süden von Zhejiang; Yuzhou City Ruins and Tombs=Stadtruinen und Gräber von Yuzhou; Cunliji City Ruins and Tombs=Stadtruinen und Gräber von Cunliji; Suzhou Weaving Department=Weberei von Suzhou; Quyu Sluice=Schleuse Quyu; Landmine Warfare at Zhaotuan=Minenkrieg in Zhaotuan
Taicang Maritime Granary=Seespeicher Taicang; Korean Embassy Site, Ningbo=Koreanische Gesandtschaft, Ningbo; Yongfeng Warehouse=Lagerhaus Yongfeng; Qian'ao Ancient=Altes Qian'ao; Coastal Defences at Zhenhai=Küstenbefestigung von Zhenhai; Hua'ao Barrack=Kaserne Hua'ao
Cities of Yehe Tribe=Städte der Yehe; Wula Tribe=Wula; Puyu Road=Puyu-Straße; Baoshan - Liudaogou Bronze Works=Bronzewerkstätten Baoshan-Liudaogou; Aihui New City vestiges=Reste der Neustadt von Aihui; Oroqen Altar of Divine Spring=Altar der Göttlichen Quelle der Oroqen
Changbai Mountain Temple=Tempel des Changbai-Gebirges; Wentehebu City Ruins and Peiyou=Stadtruinen von Wentehebu und Peiyou; Baisigou Square Pagoda=Quadratische Pagode von Baisigou; Yinshan Homo sapiens=Homo sapiens von Yinshan
Shuiliandong - Daxiangshan Caves=Höhlen Shuiliandong und Daxiangshan; Qiang People Cemetery, Ningqiang=Gräberfeld der Qiang, Ningqiang; Sui People Tombs of Qiannan=Gräber der Sui in Qiannan; Five Temple Caves=Fünf-Tempel-Höhlen; Granary=Speicher
Guanyin Cave Site, Qianxi=Höhle Guanyin, Qianxi; Luotuoshi Paleolithic=Luotuoshi, Altsteinzeit; Qiancheng Chu-Han Tomb=Chu-Han-Grab von Qiancheng; Qiduoshan Cave Rock Art=Felsbilder der Qiduoshan-Höhle; Jiazha'erjia Cave Mural=Wandmalerei der Jiazha'erjia-Höhle; Yinsuo Island=Insel Yinsuo
Jiuri Mountain Rock Inscriptions=Felsinschriften am Berg Jiuri; rock paintings of Zhuozi Mountain=Felsbilder am Berg Zhuozi; Rock Paintings of Hua Mountain=Felsbilder am Berg Hua; Stone inscriptions in Duxiu Hill=Steininschriften am Hügel Duxiu
Boshenwahei Rock Painting=Felsbilder von Boshenwahei; Ancient "Tai" State=Alter Staat „Tai“; Biyang State=Staat Biyang
Highlands=Hochland; Southern Lowlands=Südliches Tiefland; Northern Lowlands=Nördliches Tiefland; Pacific Coast=Pazifikküste; Belize Valley=Belize-Tal; Lost World=Verlorene Welt; Great Plaza=Großer Platz; Great Ball Court=Großer Ballspielplatz
Sacred Cenote=Heiliger Cenote; Acropolis=Akropolis; Olmec=Olmeken; North Group=Nordgruppe; South Group=Südgruppe; House of the Four Kings=Haus der Vier Könige; Palace of the Governor=Gouverneurspalast; Nunnery Quadrangle=Nonnenviereck
Pyramid of the Magician=Pyramide des Zauberers; Great Pyramid=Große Pyramide; South Pyramid=Südpyramide; East Pyramid=Ostpyramide; West Pyramid=Westpyramide; Yaxkán Quadrangle=Yaxkán-Viereck; Southeast Quadrangle=Südost-Viereck
Pyramid of the Lost World 5C-54=Pyramide der Verlorenen Welt 5C-54; Plaza of the Seven Temples=Platz der Sieben Tempel; South Acropolis=Südakropolis; North Acropolis=Nordakropolis; Central Acropolis=Zentralakropolis; Small Acropolis=Kleine Akropolis; Great Acropolis=Große Akropolis; La Gran acrópolis=Große Akropolis
Twin Pyramid Complex=Zwillingspyramiden; Twin Pyramids=Zwillingspyramiden; Twin Pyramid=Zwillingspyramide; High Temple=Hoher Tempel; The Observatory or Caracol=Observatorium oder Caracol; Group of the Thousand Columns=Gruppe der Tausend Säulen
Ball Court=Ballspielplatz; Ball Court (west)=Ballspielplatz (West); Ball Court (east)=Ballspielplatz (Ost); Platform of the Knives=Plattform der Messer; North Temple=Nordtempel; South Temple=Südtempel; House of the Old Woman=Haus der Alten; Palace of the Masks=Palast der Masken
Talud-Tablero Temple=Talud-Tablero-Tempel; Temple of the Jaguar Priest, Temple III=Tempel des Jaguarpriesters, Tempel III; Building of the Columns=Gebäude der Säulen; Building of the Pilasters=Gebäude der Pilaster; Building of the Toucans=Gebäude der Tukane; Building of the Captives=Gebäude der Gefangenen
Jaguar Temple=Jaguartempel; Platform of Skulls or Tzompantli=Schädelplattform oder Tzompantli; B4 - Temple of the Masonry Altars=B4, Tempel der gemauerten Altäre; Oval Palace=Ovaler Palast; Temple XVII, of the Warriors=Tempel XVII, der Krieger; Macanxoc Group=Macanxoc-Gruppe; Cobá Group=Cobá-Gruppe; Palace Group=Palastgruppe
Southwest Temple=Südwesttempel; Northwest Temple=Nordwesttempel; House of the Moon=Haus des Mondes; House of the Sun=Haus der Sonne; House of the Deer=Haus des Hirsches; House of the Metates=Haus der Mahlsteine; House of the Turtles=Haus der Schildkröten; House of the Royal Insignia=Haus der Königlichen Insignien
House of the Chultun=Haus des Chultun; House of the Columns=Haus der Säulen; House of the Northwest=Nordwesthaus; House of the Pastel=Haus des Pastells; House of the Cenote=Haus des Cenote; House of the Eagles=Haus der Adler; Second House=Zweites Haus; Red House=Rotes Haus; Round Pyramid=Runde Pyramide; Round Altar=Runder Altar; Round platform=Runde Plattform
Structure Dz-15 (Chaac Palace)=Struktur Dz-15 (Chaac-Palast); Structure Ma-1 (The Pyramid)=Struktur Ma-1 (Pyramide); Ca-5 (Palace of the Initial Series)=Ca-5 (Palast der Initialserie); Ca-6 (Palace of the Initial Series)=Ca-6 (Palast der Initialserie); Structure Ca-7 (Chich Palace)=Struktur Ca-7 (Chich-Palast)
Structure Dz-8 (The Castle)=Struktur Dz-8 (Burg); Structure Dz-10 (Ball Court west)=Struktur Dz-10 (Ballspielplatz West); Structure Dz-10 (Ball Court east)=Struktur Dz-10 (Ballspielplatz Ost); Structure Dz-12 (Sauna)=Struktur Dz-12 (Schwitzbad); Structure Ma-6 (Junquillos Palace)=Struktur Ma-6 (Junquillos-Palast)
Ca-3 (Pop Palace)=Ca-3 (Pop-Palast); Ca-8 (Devil's Palace)=Ca-8 (Palast des Teufels); Platform of the Stelae=Plattform der Stelen; Palace of the Stelae=Palast der Stelen; Bat Palace (Temple III)=Fledermauspalast (Tempel III); Group of the Bats=Gruppe der Fledermäuse; Palace, Group 1=Palast, Gruppe 1
Group Q West Pyramid=Gruppe Q, Westpyramide; Group Q East Pyramid=Gruppe Q, Ostpyramide; Group Q Stela Enclosure=Gruppe Q, Stelenbezirk; Temple of the Inscriptions (Temple VI)=Tempel der Inschriften (Tempel VI); Mask Temple=Maskentempel; Central Altar=Zentralaltar; Temple Xtoloc=Xtoloc-Tempel
Northern Temple or Temple of The Bearded Man=Nordtempel oder Tempel des Bärtigen; Venus Platform=Venusplattform; The Palace=Palast; The Labyrinth=Labyrinth; Jaguar Throne=Jaguarthron; Altar of the Glyphs=Altar der Glyphen; Dance Platform=Tanzplattform; Platform of the Tombs=Plattform der Gräber
Platform of the Eagles and Jaguars=Plattform der Adler und Jaguare; Funerary Platform 13=Grabplattform 13; Great Platform=Große Plattform; Temple of the 7 Dolls=Tempel der Sieben Puppen
Tarascan state=Reich der Tarasken; Independent=Unabhängig; Basin of Mexico=Becken von Mexiko; Lake Xaltocan=Xaltocan-See; Lake Texcoco=Texcoco-See; Lake Chalco=Chalco-See; Lake Xochimilco=Xochimilco-See; Moctezuma's palace=Palast Moctezumas; Citadel=Zitadelle; Avenue of the Dead=Straße der Toten
Mexico City=Mexiko-Stadt; Tlaxcala, independent=Tlaxcala, unabhängig; Tarascan capital=Hauptstadt der Tarasken; Zapotec=Zapoteken; Market city=Marktstadt; Tula, Toltec=Tula, Tolteken; Totonac=Totonaken; Tepanec capital=Hauptstadt der Tepaneken; Huejotzingo, independent=Huejotzingo, unabhängig; Mixtec, independent=Mixteken, unabhängig
Green obsidian=Grüner Obsidian; Trading port=Handelshafen; Springs=Quellen; Royal gardens=Königliche Gärten; New Fire ceremony=Neufeuer-Zeremonie; Mount Tlaloc=Berg Tlaloc; Shrine=Heiligtum; Border fort=Grenzfestung; Mixtec=Mixteken; Zapotec capital=Hauptstadt der Zapoteken; Zapotec fort=Festung der Zapoteken
Olmec style, c. 700 BCE=Olmekischer Stil, um 700 v. Chr.; Olmec, c. 1200 BCE=Olmeken, um 1200 v. Chr.; Otumba quarry=Steinbruch Otumba; Burnt Palace=Verbrannter Palast; Circular Pyramid=Rundpyramide; Feathered Serpent Pyramid=Pyramide der Gefiederten Schlange; West Plaza Compound=Anlage am Westplatz
Palace of the Jaguars=Palast der Jaguare; Palace of the Sun=Palast der Sonne; Palace of the Columns=Palast der Säulen; Pyramid of the Moon=Mondpyramide; Pyramid of the Sun=Sonnenpyramide; Pyramid of the Niches=Nischenpyramide; Pyramid B, Atlantean figures=Pyramide B, Atlanten; Pyramid=Pyramide; Adosada Platform=Adosada-Plattform
Templo Mayor of Tlatelolco=Templo Mayor von Tlatelolco; Altar of the Entwined Serpents=Altar der Verschlungenen Schlangen; Altar of Chicomacatl=Altar des Chicomacatl; Calendar Temple=Kalendertempel; New Fire Pyramid=Neufeuer-Pyramide; New Fire Altar=Neufeuer-Altar; Walls of the Citadel=Mauern der Zitadelle; Half Moon=Halbmond
Residence of Tomb 56=Residenz von Grab 56; Water Temple=Wassertempel; Red Temple, south=Roter Tempel, Süd; Red Temple, north=Roter Tempel, Nord; Triple Tomb=Dreifachgrab; Mound J=Hügel J
North-western quarter=Nordwestviertel; South-western quarter=Südwestviertel; North-eastern quarter=Nordostviertel; South-eastern quarter=Südostviertel; Chimú kingdom until c. 1470=Königreich Chimú bis um 1470; Refuge 1537–1572=Zuflucht 1537–1572; Sacred Valley=Heiliges Tal
Remains of Taizang Pagoda=Reste der Taizang-Pagode; Remains of the Old Balikun=Reste des alten Balikun; White Pagoda Temple=Tempel der Weißen Pagode; Mozuizi and Wubashan Tombs=Gräber von Mozuizi und Wubashan; Baoshan and Hansumu Tombs=Gräber von Baoshan und Hansumu; Gangshang and Loushang Cemetery=Gräberfeld Gangshang und Loushang
West Zhaojia Village Unnamed Que=Unbenannter Que von West-Zhaojia; East Zhaojia Village Unnamed Que=Unbenannter Que von Ost-Zhaojia; Remains of Shi'erliancheng Beacons=Reste der Signaltürme von Shi'erliancheng; Ancient City Wall of Chaling=Alte Stadtmauer von Chaling; Mount Xiqiao Quarry=Steinbruch am Berg Xiqiao; Gaolou Zhou Dynasty cemetery=Gräberfeld der Zhou in Gaolou
Xing State Cemetery=Friedhof des Staates Xing; Burial Mounds of South Anhui=Grabhügel im Süden von Anhui; Inscriptions at Yulin Temple=Inschriften am Yulin-Tempel; Longxing Temple at Jiangzhou=Longxing-Tempel in Jiangzhou; Chu State Tombs at Jiuli=Gräber des Staates Chu in Jiuli; Han Dynasty Suoxian=Suoxian der Han
Theater at Cyrrus/Hagioupolis=Theater von Kyrrhos; Temple Of Hathor=Tempel der Hathor; Nebettauy tomb=Grab der Königin Nebettaui; Nefertari-Merymut tomb=Grab der Königin Nefertari; Palace G=Palast G
Round tower=Rundturm; Main square=Hauptplatz; Sun temple=Sonnentempel; Sacred Rock=Heiliger Felsen; Main Temple=Haupttempel; Three Windows=Drei Fenster; Funerary Rock=Grabfelsen; Chimú capital=Hauptstadt der Chimú; Rope bridge=Seilbrücke; Nazca Lines=Nazca-Linien; Titicaca shrine=Heiligtum am Titicacasee
Island of the Sun=Sonneninsel; Island of the Moon=Mondinsel; Mountain shrine=Bergheiligtum; Wari, c. 600–1000=Wari, um 600–1000; 2,400 storehouses=2.400 Speicher; Silver mine=Silberbergwerk; Copper smelter=Kupferhütte; Chachapoyas province=Provinz Chachapoyas; Aconquija region=Region Aconquija
Quarry Pyramid=Steinbruchpyramide; Central Pyramid=Zentralpyramide; Lesser Pyramid=Kleine Pyramide; Gallery Pyramid=Galeriepyramide; Temple of the Sun and the Moon=Tempel der Sonne und des Mondes; Group of the Three Doorways=Gruppe der Drei Tore
`)
// How the owner of a building follows it. Names that are not here follow after "von".
const owners=list(`
Hathor=der Hathor; Isis=der Isis; Khonsu=des Chons; Khnum=des Chnum; Ptah=des Ptah; Augustus=des Augustus; Arsenuphis=des Arsenuphis; Harendotes=des Harendotes; Dedwen=des Dedwen; Anubis=des Anubis; Serapis=des Serapis; Kamutef=des Kamutef
Osiris=des Osiris; Alexander the Great=Alexanders des Großen; Ishtar=der Ischtar; Ishtar of Akkad=der Ischtar von Akkad; Baalshamin=des Baalschamin; Anu and Adad=des Anu und des Adad; Nabu=des Nabu; Nabu sha Hare=des Nabu scha Hare; Ashur=des Assur
Shamash=des Schamasch; Enlil=des Enlil; Shara=des Schara; Marduk=des Marduk; the Sebetti=der Sebettu; Sin and Shamash=des Sin und des Schamasch; Ninmakh=der Ninmach; Ashratum=der Aschratum; Wiraqocha=des Wiraqocha; Ehecatl-Quetzalcoatl=des Ehecatl-Quetzalcoatl; Tepoztecatl=des Tepoztecatl; Kukulcán=des Kukulcán
Khufu=des Cheops; Khafre=des Chephren; Menkaure=des Mykerinos; Djoser=des Djoser; Djedefre=des Djedefre; Nyuserre=des Niuserre
the Sun=der Sonne; the South=des Südens; the Five Storeys=der Fünf Stockwerke; the Inscriptions=der Inschriften; the Cross=des Kreuzes; the Foliated Cross=des Blattkreuzes; the skulls=der Schädel; the Skull=des Schädels; the Owl=der Eule; the Wall Panels=der Wandtafeln
the Warriors=der Krieger; the Big Tables=der Großen Tische; the Count=des Grafen; the Murals=der Wandmalereien; the Frescoes=der Fresken; the Masks=der Masken; the Relief Stairways=der Relieftreppen; the Lintels=der Türstürze; the Painted Niches=der Bemalten Nischen
the Fisherman=des Fischers; the Cormorants=der Kormorane; the Jaguars=der Jaguare; the Sea=des Meeres; the Wind=des Windes; the Condor=des Kondors
`)
const kings={Senusret:'Sesostris',Ramesses:'Ramses',Rameses:'Ramses',Thutmose:'Thutmosis',Amenhetep:'Amenhotep',Seti:'Sethos',Nebuchadnezzar:'Nebukadnezar'}
const reign=/\b(Senusret|Ramesses|Rameses|Thutmose|Amenhotep|Amenhetep|Amenemhet|Seti|Pepi|Merenre|Khentkawes|Hetepheres|Meritites|Nectanebo|Seshmnofer|Sargon) ([IVX]+)\b/g
const who=name=>name.replace(reign,(_,king,number)=>`${kings[king]||king} ${number}.`).replace('called','genannt').replace(' and ',' und ')
const of=name=>{
  const [,owner,rest]=name.match(/^(.*?)( \(.*\))?$/)
  return owners[owner]?owners[owner]+(rest||''):/^Osiris /.test(name)?'des '+name:'von '+(names[name]||who(name))
}
// Buildings and what they are in German, before "of" and a name.
const built=list(`
Great Temple=Großer Tempel; Funerary Temple=Totentempel; Funerary temple=Totentempel; Valley Temple=Taltempel; Sun Temple=Sonnenheiligtum; Temple=Tempel; Pyramid=Pyramide; Mastaba=Mastaba; Tomb=Grab; Shrine=Schrein; Chapel=Kapelle; White Chapel=Weiße Kapelle; Red Chapel=Rote Kapelle
Alabaster Chapel=Alabasterkapelle; Foregate=Vortor; Gateway=Tor; Kiosk=Kiosk; Vestibule=Vorhalle; Hall=Halle; Palace=Palast; Ziggurat=Zikkurat; City Wall=Stadtmauer; City wall=Stadtmauer; City Walls=Stadtmauern; Theater=Theater; Theatre=Theater; Pagoda=Pagode
Grottoes=Grotten; Mausoleum=Mausoleum; Burial Mounds=Grabhügel; Ancient City=Alte Stadt; Capital=Hauptstadt; Remains=Reste; Stone Inscriptions=Steininschriften; Inscriptions=Inschriften; Tang Tombs=Tang-Gräber
`)
// The same for names in front, as in "Leitai Han Tombs", the longest first.
const sorts=Object.entries(list(`
Buddhist Temple=Buddhistischer Tempel; Temple Grottoes=Tempelgrotten; Temple Pagoda=Tempelpagode; Temple cliff tombs=Felsgräber am Tempel; Temple=Tempel; Han Tombs=Han-Gräber; Chu Tombs=Chu-Gräber; Turpan Tombs=Tubo-Gräber; Cremation Tombs=Brandgräber; Cairn Tombs=Steinhügelgräber; Cairn Burials=Steinhügelgräber; Stone Tombs=Steingräber
Cliff Tombs=Felsgräber; cliff tombs=Felsgräber; Rock Tombs=Felsgräber; Ancient Tombs=Alte Gräber; North Tombs=Nordgräber; River Tombs=Flussgräber; Tombs=Gräber; tombs=Gräber; tomb complex=Gräberfeld; Tomb Complex=Gräberfeld; Tomb=Grab; tomb=Grab; Ancient Cemetery=Altes Gräberfeld
Cemetery=Gräberfeld; cemetery=Gräberfeld; Graveyard=Gräberfeld; Grottoes=Grotten; grottoes=Grotten; Grotto=Grotte; Caves=Höhlen; caves=Höhlen; Cave=Höhle; Palace=Palast; Mausoleum=Mausoleum; Fortress=Festung; Fort=Festung; Fortification=Befestigung; Beacon Tower=Signalturm; Beacons=Signaltürme
Cliff Inscriptions=Felsinschriften; Stone Inscriptions=Steininschriften; Rock Paintings=Felsbilder; Rock Art=Felsbilder; Rock Carvings=Felsreliefs; Copper Mine=Kupferbergwerk; Jade Mine=Jadebergwerk; Mercury Mine=Quecksilberbergwerk; Iron Mine=Eisenbergwerk; Iron Works=Eisenhütte; Liquor Brewery=Brennerei; Brewery=Brennerei; Granary=Speicher
Unnamed Que=Unbenannter Que; Stone Que=Stein-Que; Ancient City Wall=Alte Stadtmauer; ancient city=Alte Stadt; City Ruins=Stadtruinen; City Ruin=Stadtruine; City Wall=Stadtmauer; Bridge=Brücke; Stupa=Stupa; Quarry=Steinbruch; Commandery=Kommandantur; Circuit=Bezirk; Pyramid=Pyramide; Acropolis=Akropolis; Man=Mensch
`)).sort(([a],[b])=>b.length-a.length)
const era=(text,bce)=>text+(bce?' v. Chr.':'')
const rules=[
  [/^c\. (.+?)( BCE)?$/,(_,years,bce)=>'um '+era(years,bce).replace(' BCE–',' v. Chr.–').replace(' CE',' n. Chr.')],
  [/^(Structure|Building|Temple|Group|Platform|Tomb|Pit|Pylon|Pyramid) ((?:[A-Z]{0,3}[ -]?|[A-Z][a-z]-)?[\dIVXA-Z][\dA-Z.-]*(?: [IVX]+)?)$/,(_,kind,number)=>({Structure:'Struktur',Building:'Gebäude',Temple:'Tempel',Group:'Gruppe',Platform:'Plattform',Tomb:'Grab',Pit:'Grube',Pylon:'Pylon',Pyramid:'Pyramide'})[kind]+' '+number],
  [/^(\d+)(?:nd|rd|th) Pylon$/,(_,number)=>number+'. Pylon'],
  [/^Queen's Pyramid, (.+)$/,(_,number)=>'Königinnenpyramide '+number],
  [/^Tombs (TT.+) & (.+)$/,(_,a,b)=>`Gräber ${a} und ${b}`],
  [/^(G\d+) Tomb of (.+)$/,(_,number,name)=>number+' Grab '+of(name)],
  [/^Tomb of (?:Q|q)ueen (.+)$/,(_,name)=>'Grab der Königin '+name],
  [/^Tomb of Wei Qing$/,()=>'Grab des Wei Qing'],
  [/^(Queen|Princess|Prince) (.+) [Tt]omb$/,(_,title,name)=>`Grab ${{Queen:'der Königin',Princess:'der Prinzessin',Prince:'des Prinzen'}[title]} ${name}`],
  [/^Capital of (?:the |Kingdom )?(.+?)( State| Kingdom)?( in .+)?$/,(_,name,state,where)=>'Hauptstadt '+(state?'des Staates ':'von ')+who(name)+(where||'')],
  [/^(Cliff|Stone|Han|Western Zhou|Eastern Zhou|Ancient)? ?(Tombs?|tombs|Inscriptions|inscriptions|Beacons|Que|Burial Mounds|Iron Works|Remains) (?:of|at|in|on the|near|around|along) (.+)$/,(_,sort,kind,name)=>{
    const what=/^[Tt]ombs$/.test(kind)?'Gräber':kind==='Tomb'?'Grab':{inscriptions:'Inschriften',Inscriptions:'Inschriften',Beacons:'Signaltürme','Burial Mounds':'Grabhügel','Iron Works':'Eisenhütten',Remains:'Reste'}[kind]||kind
    const first={Cliff:'Fels'+what.toLowerCase(),Stone:'Stein'+what.toLowerCase(),Han:what+' der Han','Western Zhou':what+' der Westlichen Zhou','Eastern Zhou':what+' der Östlichen Zhou',Ancient:'Alte '+what}[sort]||what
    return first+' '+(sort||kind!=='Tomb'?place(name):of(name))
  }],
  [/^Ancient City (?:of )?(.+)$/,(_,name)=>'Alte Stadt '+name.replace(/^"(.*)"$/,'„$1“').replace(/^Yu State$/,'des Staates Yu').replace(' Circuit','')],
  [/^(.+?) of (.+)$/,(all,kind,name)=>(built[kind]||built[kind[0]+kind.slice(1).toLowerCase()])?(built[kind]||built[kind[0]+kind.slice(1).toLowerCase()])+' '+of(name):all],
  [/^Temple at (.+)$/,(_,name)=>'Tempel von '+name],
  [/^(?:Mount) (.+)$/,(_,name)=>'Berg '+name],
  [/^(.+) Pass$/,(_,name)=>name+'-Pass'],
  [/^(.+) Canal$/,(_,name)=>name+'-Kanal'],
  [/^(.+) River$/,(_,name)=>name+'-Fluss'],
  [/^(.+) (?:Mountains|mountains)$/,(_,name)=>name+'-Gebirge'],
  [/^(.+) Mountain$/,(_,name)=>'Berg '+name],
  [/^(.+?) Site, (.+)$/,(_,name,town)=>name+', '+town],
  [/^(.+?)(?:, (.+)| (\(.+\)))?$/,(all,name,town,note)=>{
    const sort=sorts.find(([kind])=>name.endsWith(' '+kind))
    if(!sort)return who(all).replace(' & ',' und ')
    const own=name.slice(0,-sort[0].length-1),what=sort[1]
    const words=/^(Mensch|Buddhistischer|Tempel|Palast|Mausoleum|Pyramide|Akropolis|Brücke|Stupa|Bezirk)$/.test(what)?own+'-'+what:what==='Mensch'?what+' von '+own:/^(Unbenannter|Stein-Que)/.test(what)?what+' von '+own:/^(Höhlen?|Grotten?|Signalt|Festung|.*bergwerk|Eisenh|Speicher|Brennerei|Gräberfeld)/.test(what)?what+' '+own:what+' von '+own
    return words+(town?', '+town:note?' '+note:'')
  }]
]
const place=name=>/ (Mountain|River|Lake|Gorge|Prefecture)$/.test(name)?{Mountain:'am Berg ',River:'am Fluss ',Lake:'am See ',Gorge:'in der Schlucht ',Prefecture:'in der Präfektur '}[name.match(/\w+$/)[0]]+name.replace(/ \w+$/,''):name.startsWith('Mount ')?'am Berg '+name.slice(6):'von '+(name.endsWith(' Temple')?name.slice(0,-7)+'-Tempel':name)
export function german(name){
  if(!name)return name
  if(name.includes(' · '))return name.split(' · ').map(german).join(' · ')
  if(Object.hasOwn(names,name))return names[name]
  const [rule,write]=rules.find(([rule])=>rule.test(name))
  return name.replace(rule,write)
}
