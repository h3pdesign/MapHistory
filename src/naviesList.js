// Every battleship, battlecruiser, aircraft carrier and cruiser that six navies lost in the World Wars, with the losses
// of other navies that they sank. docs/ships.md tells what counts and where it comes from. One ship in each line:
// navy, kind, name | date | cause, who sank it | place or attacker in English | in German, where it differs
// Kinds: b battleship, k battlecruiser, c aircraft carrier, e escort carrier, r cruiser.
// Causes: g gunfire and torpedoes of ships, s submarine, a aircraft, m mine, t torpedo craft and frogmen, c coast guns, x explosion, w wreck or collision, o own crew.
// Who: a navy, ot for another country, - for nobody. Aircraft and coast guns count for their country.
const first=`
de b Pommern|1916-06-01|t uk|Jutland|Skagerrak
de k Lützow|1916-06-01|g uk|Jutland|Skagerrak
de r Magdeburg|1914-08-26|w -|Aground at Odensholm, blown up|Vor Odensholm gestrandet, gesprengt
de r Mainz|1914-08-28|g uk|Heligoland Bight|Helgoländer Bucht
de r Köln|1914-08-28|g uk|Heligoland Bight|Helgoländer Bucht
de r Ariadne|1914-08-28|g uk|Heligoland Bight|Helgoländer Bucht
de r Hela|1914-09-13|s uk|E 9 off Heligoland|E 9 vor Helgoland
de r Yorck|1914-11-04|m -|German minefield in the Jade|Deutsche Minensperre in der Jade
de r Karlsruhe|1914-11-04|x -|Western Atlantic|Westlicher Atlantik
de r Emden|1914-11-09|g uk|HMAS Sydney, Cocos Islands|HMAS Sydney, Kokosinseln
de r Friedrich Carl|1914-11-17|m ru|Off Memel|Vor Memel
de r Scharnhorst|1914-12-08|g uk|Falkland Islands|Falklandinseln
de r Gneisenau|1914-12-08|g uk|Falkland Islands|Falklandinseln
de r Leipzig|1914-12-08|g uk|Falkland Islands|Falklandinseln
de r Nürnberg|1914-12-08|g uk|Falkland Islands|Falklandinseln
de r Blücher|1915-01-24|g uk|Dogger Bank|Doggerbank
de r Dresden|1915-03-14|g uk|Juan Fernández Islands, scuttled under fire|Juan-Fernández-Inseln, unter Beschuss selbst versenkt
de r Königsberg|1915-07-11|g uk|Rufiji Delta|Rufiji-Delta
de r Prinz Adalbert|1915-10-23|s uk|E 8 off Libau|E 8 vor Libau
de r Undine|1915-11-07|s uk|E 19, Baltic|E 19, Ostsee
de r Bremen|1915-12-17|m ru|Eastern Baltic|Östliche Ostsee
de r Wiesbaden|1916-06-01|g uk|Jutland|Skagerrak
de r Rostock|1916-06-01|g uk|Jutland|Skagerrak
de r Frauenlob|1916-05-31|g uk|Jutland|Skagerrak
de r Elbing|1916-06-01|w -|Jutland, rammed by the German Posen|Skagerrak, von der deutschen Posen gerammt
uk b Audacious|1914-10-27|m de|Mine of the Berlin, north of Ireland|Mine der Berlin, nördlich von Irland
uk b Bulwark|1914-11-26|x -|Sheerness
uk b Formidable|1915-01-01|s de|U 24, English Channel|U 24, Ärmelkanal
uk b Irresistible|1915-03-18|m ot|Turkish mines, Dardanelles|Türkische Minen, Dardanellen
uk b Ocean|1915-03-18|m ot|Turkish mines, Dardanelles|Türkische Minen, Dardanellen
uk b Goliath|1915-05-13|t ot|Turkish destroyer, Dardanelles|Türkischer Zerstörer, Dardanellen
uk b Triumph|1915-05-25|s de|U 21, Dardanelles|U 21, Dardanellen
uk b Majestic|1915-05-27|s de|U 21, Dardanelles|U 21, Dardanellen
uk b King Edward VII|1916-01-06|m de|Mine of the Möwe, off Cape Wrath|Mine der Möwe, vor Cape Wrath
uk b Russell|1916-04-27|m de|Mine of U 73, off Malta|Mine von U 73, vor Malta
uk b Cornwallis|1917-01-09|s de|U 32, off Malta|U 32, vor Malta
uk b Vanguard|1917-07-09|x -|Scapa Flow
uk b Britannia|1918-11-09|s de|UB 50, off Cape Trafalgar|UB 50, vor Kap Trafalgar
uk k Indefatigable|1916-05-31|g de|Jutland|Skagerrak
uk k Queen Mary|1916-05-31|g de|Jutland|Skagerrak
uk k Invincible|1916-05-31|g de|Jutland|Skagerrak
uk c Hermes|1914-10-31|s de|U 27, Strait of Dover|U 27, Straße von Dover
uk c Ben-my-Chree|1917-01-11|c ot|Turkish guns, Kastellorizo|Türkische Geschütze, Kastellorizo
uk c Campania|1918-11-05|w -|Collision, Firth of Forth|Kollision, Firth of Forth
uk r Amphion|1914-08-06|m de|Mine of the Königin Luise, North Sea|Mine der Königin Luise, Nordsee
uk r Pathfinder|1914-09-05|s de|U 21, North Sea|U 21, Nordsee
uk r Pegasus|1914-09-20|g de|Königsberg, Zanzibar|Königsberg, Sansibar
uk r Aboukir|1914-09-22|s de|U 9, North Sea|U 9, Nordsee
uk r Hogue|1914-09-22|s de|U 9, North Sea|U 9, Nordsee
uk r Cressy|1914-09-22|s de|U 9, North Sea|U 9, Nordsee
uk r Hawke|1914-10-15|s de|U 9, North Sea|U 9, Nordsee
uk r Good Hope|1914-11-01|g de|Coronel
uk r Monmouth|1914-11-01|g de|Coronel
uk r Argyll|1915-10-28|w -|Wrecked, Scotland|Gestrandet, Schottland
uk r Natal|1915-12-30|x -|Cromarty Firth
uk r Arethusa|1916-02-11|m de|Off Felixstowe|Vor Felixstowe
uk r Defence|1916-05-31|g de|Jutland|Skagerrak
uk r Black Prince|1916-06-01|g de|Jutland|Skagerrak
uk r Warrior|1916-06-01|g de|Jutland|Skagerrak
uk r Hampshire|1916-06-05|m de|Mine of U 75, Orkney, with Lord Kitchener|Mine von U 75, Orkney, mit Lord Kitchener
uk r Nottingham|1916-08-19|s de|U 52, North Sea|U 52, Nordsee
uk r Falmouth|1916-08-20|s de|U 66 and U 63, North Sea|U 66 und U 63, Nordsee
uk r Ariadne|1917-07-26|s de|UC 65, English Channel|UC 65, Ärmelkanal
uk r Drake|1917-10-02|s de|U 79, North Channel|U 79, Nordkanal
uk r Thetis|1918-04-23|o -|Blockship, Zeebrugge|Blockschiff, Zeebrugge
uk r Intrepid|1918-04-23|o -|Blockship, Zeebrugge|Blockschiff, Zeebrugge
uk r Iphigenia|1918-04-23|o -|Blockship, Zeebrugge|Blockschiff, Zeebrugge
uk r Brilliant|1918-04-23|o -|Blockship, Ostend|Blockschiff, Ostende
uk r Sirius|1918-04-23|o -|Blockship, Ostend|Blockschiff, Ostende
uk r Vindictive|1918-05-10|o -|Blockship, Ostend|Blockschiff, Ostende
fr b Bouvet|1915-03-18|m ot|Turkish mine, Dardanelles|Türkische Mine, Dardanellen
fr b Suffren|1916-11-26|s de|U 52, off Lisbon|U 52, vor Lissabon
fr b Gaulois|1916-12-27|s de|UB 47, Aegean|UB 47, Ägäis
fr b Danton|1917-03-19|s de|U 64, off Sardinia|U 64, vor Sardinien
fr r Léon Gambetta|1915-04-27|s ot|Austrian U 5, Ionian Sea|Österreichisches U 5, Ionisches Meer
fr r Amiral Charner|1916-02-08|s de|U 21, off Beirut|U 21, vor Beirut
fr r Kléber|1917-06-27|m de|Mine of UC 61, off Brest|Mine von UC 61, vor Brest
fr r Châteaurenault|1917-12-14|s de|UC 38, Ionian Sea|UC 38, Ionisches Meer
fr r Dupetit-Thouars|1918-08-07|s de|U 62, Atlantic|U 62, Atlantik
ru b Imperatritsa Mariya|1916-10-20|x -|Sevastopol|Sewastopol
ru b Peresvet|1917-01-04|m de|Mine of U 73, Port Said|Mine von U 73, Port Said
ru b Slava|1917-10-17|g de|Moon Sound|Moonsund
ru b Svobodnaya Rossiya|1918-06-18|o -|Scuttled at Novorossiysk|Selbst versenkt, Noworossijsk
ru r Pallada|1914-10-11|s de|U 26, Gulf of Finland|U 26, Finnischer Meerbusen
ru r Zhemchug|1914-10-28|g de|Emden, Penang|Emden, Penang
us r San Diego|1918-07-19|m de|Mine of U 156, off New York|Mine von U 156, vor New York
jp r Takachiho|1914-10-18|t de|Torpedo boat S 90, Tsingtao|Torpedoboot S 90, Tsingtau
jp r Kasagi|1916|w -|Wrecked in the north of Japan|Im Norden Japans gestrandet
jp k Tsukuba|1917-01-14|x -|Yokosuka
jp r Otowa|1917|w -|Wrecked on the coast of Japan|An der Küste Japans gestrandet
jp b Kawachi|1918-07-12|x -|Tokuyama Bay|Bucht von Tokuyama
ot r Zenta (Austria)|1914-08-16|g fr|Off Antivari|Vor Antivari|Zenta (Österreich)
ot r Kaiserin Elisabeth (Austria)|1914-11-02|o -|Scuttled at Tsingtao|Selbst versenkt, Tsingtau|Kaiserin Elisabeth (Österreich)
ot b Mesudiye (Turkey)|1914-12-13|s uk|B 11, Dardanelles|B 11, Dardanellen|Mesudiye (Türkei)
ot r Mecidiye (Turkey)|1915-04-03|m ru|Off Odessa, raised by the Russians|Vor Odessa, von den Russen gehoben|Mecidiye (Türkei)
ot r Amalfi (Italy)|1915-07-07|s de|UB 14, Adriatic|UB 14, Adria|Amalfi (Italien)
ot r Giuseppe Garibaldi (Italy)|1915-07-18|s ot|Austrian U 4, Adriatic|Österreichisches U 4, Adria|Giuseppe Garibaldi (Italien)
ot b Barbaros Hayreddin (Turkey)|1915-08-08|s uk|E 11, Dardanelles|E 11, Dardanellen|Barbaros Hayreddin (Türkei)
ot b Benedetto Brin (Italy)|1915-09-27|x -|Brindisi||Benedetto Brin (Italien)
ot b Leonardo da Vinci (Italy)|1916-08-02|x -|Taranto|Tarent|Leonardo da Vinci (Italien)
ot b Regina Margherita (Italy)|1916-12-11|m de|Mine of UC 14, off Valona|Mine von UC 14, vor Valona|Regina Margherita (Italien)
ot b Wien (Austria)|1917-12-10|t ot|Italian torpedo boat, Trieste|Italienisches Torpedoboot, Triest|Wien (Österreich)
ot r Midilli, once Breslau (Turkey)|1918-01-20|m uk|Off Imbros|Vor Imbros|Midilli, früher Breslau (Türkei)
ot b Szent István (Austria)|1918-06-10|t ot|Italian torpedo boat, Adriatic|Italienisches Torpedoboot, Adria|Szent István (Österreich)
ot b Viribus Unitis (Austria)|1918-11-01|t ot|Italian frogmen, Pola|Italienische Kampfschwimmer, Pola|Viribus Unitis (Österreich)`
const second=`
de b Admiral Graf Spee|1939-12-17|g uk|River Plate, scuttled after the battle|Río de la Plata, nach dem Gefecht selbst versenkt
de r Blücher|1940-04-09|c ot|Norwegian coast guns, Oslofjord|Norwegische Küstengeschütze, Oslofjord
de r Karlsruhe|1940-04-09|s uk|Truant, off Kristiansand|Truant, vor Kristiansand
de r Königsberg|1940-04-10|a uk|Bergen
de b Bismarck|1941-05-27|g uk|North Atlantic|Nordatlantik
de r Niobe|1943-12-22|t uk|Adriatic|Adria
de k Scharnhorst|1943-12-26|g uk|North Cape|Nordkap
de b Tirpitz|1944-11-12|a uk|Tromsø
de b Schleswig-Holstein|1944-12-18|a uk|Gotenhafen
de k Gneisenau|1945-03-27|a uk|Bombed at Kiel in 1942, blockship at Gotenhafen|1942 in Kiel bombardiert, Blockschiff in Gotenhafen
de r Köln|1945-03-30|a us|Wilhelmshaven
de b Admiral Scheer|1945-04-09|a uk|Kiel
de r Admiral Hipper|1945-05-03|a uk|Bombed at Kiel, then blown up|In Kiel bombardiert, dann gesprengt
de r Emden|1945-05-03|a uk|Bombed at Kiel, then blown up|In Kiel bombardiert, dann gesprengt
de b Schlesien|1945-05-04|m uk|Off Swinemünde|Vor Swinemünde
de b Lützow|1945-05-04|a uk|Bombed at Swinemünde, then blown up|Bei Swinemünde bombardiert, dann gesprengt
uk c Courageous|1939-09-17|s de|U 29, southwest of Ireland|U 29, südwestlich von Irland
uk b Royal Oak|1939-10-14|s de|U 47, Scapa Flow
uk r Effingham|1940-05-18|w -|Wrecked, Norway|Gestrandet, Norwegen
uk r Curlew|1940-05-26|a de|Norway|Norwegen
uk c Glorious|1940-06-08|g de|Scharnhorst and Gneisenau, off Norway|Scharnhorst und Gneisenau, vor Norwegen
uk r Calypso|1940-06-12|s ot|Italian Bagnolini, south of Crete|Italienische Bagnolini, südlich von Kreta
uk r Southampton|1941-01-11|a de|Central Mediterranean|Mittleres Mittelmeer
uk r York|1941-03-26|t ot|Italian explosive boats, Crete|Italienische Sprengboote, Kreta
uk r Bonaventure|1941-03-31|s ot|Italian Ambra, south of Crete|Italienische Ambra, südlich von Kreta
uk r Gloucester|1941-05-22|a de|Crete|Kreta
uk r Fiji|1941-05-22|a de|Crete|Kreta
uk k Hood|1941-05-24|g de|Bismarck, Denmark Strait|Bismarck, Dänemarkstraße
uk r Calcutta|1941-06-01|a de|Off Egypt|Vor Ägypten
uk c Ark Royal|1941-11-14|s de|U 81, off Gibraltar|U 81, vor Gibraltar
uk r Sydney (Australia)|1941-11-19|g de|Raider Kormoran, off Western Australia|Hilfskreuzer Kormoran, vor Westaustralien|Sydney (Australien)
uk r Dunedin|1941-11-24|s de|U 124, Atlantic|U 124, Atlantik
uk b Barham|1941-11-25|s de|U 331, off Egypt|U 331, vor Ägypten
uk b Prince of Wales|1941-12-10|a jp|Off Malaya|Vor Malaya
uk k Repulse|1941-12-10|a jp|Off Malaya|Vor Malaya
uk r Galatea|1941-12-15|s de|U 557, off Alexandria|U 557, vor Alexandria
uk r Neptune|1941-12-19|m ot|Italian mines, off Tripoli|Italienische Minen, vor Tripolis
uk e Audacity|1941-12-21|s de|U 751, Atlantic|U 751, Atlantik
uk r Perth (Australia)|1942-03-01|g jp|Sunda Strait|Sundastraße|Perth (Australien)
uk r Exeter|1942-03-01|g jp|Java Sea|Javasee
uk r Naiad|1942-03-11|s de|U 565, off Egypt|U 565, vor Ägypten
uk r Dorsetshire|1942-04-05|a jp|Off Ceylon|Vor Ceylon
uk r Cornwall|1942-04-05|a jp|Off Ceylon|Vor Ceylon
uk c Hermes|1942-04-09|a jp|Off Ceylon|Vor Ceylon
uk r Edinburgh|1942-05-02|g de|U 456 and destroyers, Barents Sea|U 456 und Zerstörer, Barentssee
uk r Trinidad|1942-05-15|a de|Barents Sea|Barentssee
uk r Hermione|1942-06-16|s de|U 205, south of Crete|U 205, südlich von Kreta
uk r Canberra (Australia)|1942-08-09|g jp|Savo Island|Savo|Canberra (Australien)
uk c Eagle|1942-08-11|s de|U 73, western Mediterranean|U 73, westliches Mittelmeer
uk r Cairo|1942-08-12|s ot|Italian Axum, off Tunisia|Italienische Axum, vor Tunesien
uk r Manchester|1942-08-13|t ot|Italian motor torpedo boats, off Tunisia|Italienische Schnellboote, vor Tunesien
uk r Coventry|1942-09-14|a de|Eastern Mediterranean|Östliches Mittelmeer
uk r Curacoa|1942-10-02|w -|Collision with the Queen Mary|Kollision mit der Queen Mary
uk e Avenger|1942-11-15|s de|U 155, off Gibraltar|U 155, vor Gibraltar
uk e Dasher|1943-03-27|x -|Firth of Clyde
uk r Carlisle|1943-10-09|a de|Off Rhodes, never repaired|Vor Rhodos, nie repariert
uk r Charybdis|1943-10-23|t de|Torpedo boats, English Channel|Torpedoboote, Ärmelkanal
uk r Spartan|1944-01-29|a de|Anzio
uk r Penelope|1944-02-18|s de|U 410, off Anzio|U 410, vor Anzio
uk r Durban|1944-06-09|o -|Blockship, Normandy|Blockschiff, Normandie
uk r Dragon (Polish crew)|1944-07-08|t de|Manned torpedo, Normandy|Kleinst-U-Boot, Normandie|Dragon (polnische Besatzung)
fr r Pluton|1939-09-13|x -|Casablanca
fr b Bretagne|1940-07-03|g uk|Mers el-Kébir
fr r Primauguet|1942-11-08|g us|Casablanca
fr k Strasbourg|1942-11-27|o -|Toulon
fr k Dunkerque|1942-11-27|o -|Toulon
fr b Provence|1942-11-27|o -|Toulon
fr c Commandant Teste|1942-11-27|o -|Seaplane carrier, Toulon|Seeflugzeugträger, Toulon
fr r Algérie|1942-11-27|o -|Toulon
fr r Colbert|1942-11-27|o -|Toulon
fr r Foch|1942-11-27|o -|Toulon
fr r Dupleix|1942-11-27|o -|Toulon
fr r La Galissonnière|1942-11-27|o -|Toulon
fr r Jean de Vienne|1942-11-27|o -|Toulon
fr r Marseillaise|1942-11-27|o -|Toulon
fr r Lamotte-Picquet|1945-01-12|a us|Near Saigon|Bei Saigon
ru b Marat|1941-09-23|a de|Kronstadt, later a battery|Kronstadt, später Batterie
ru r Chervona Ukraina|1941-11-12|a de|Sevastopol|Sewastopol
us b Arizona|1941-12-07|a jp|Pearl Harbor
us b Oklahoma|1941-12-07|a jp|Pearl Harbor
us r Houston|1942-03-01|g jp|Sunda Strait|Sundastraße
us c Lexington|1942-05-08|a jp|Coral Sea|Korallenmeer
us c Yorktown|1942-06-07|s jp|Midway, aircraft and I 168|Midway, Flugzeuge und I 168
us r Astoria|1942-08-09|g jp|Savo Island|Savo
us r Quincy|1942-08-09|g jp|Savo Island|Savo
us r Vincennes|1942-08-09|g jp|Savo Island|Savo
us c Wasp|1942-09-15|s jp|I 19, Solomon Islands|I 19, Salomonen
us c Hornet|1942-10-26|a jp|Santa Cruz Islands|Santa-Cruz-Inseln
us r Atlanta|1942-11-13|g jp|Guadalcanal
us r Juneau|1942-11-13|s jp|I 26, Guadalcanal
us r Northampton|1942-11-30|g jp|Tassafaronga
us r Chicago|1943-01-30|a jp|Rennell Island|Rennell
us r Helena|1943-07-06|g jp|Kula Gulf|Kula-Golf
us e Liscome Bay|1943-11-24|s jp|I 175, Gilbert Islands|I 175, Gilbertinseln
us e Block Island|1944-05-29|s de|U 549, Atlantic|U 549, Atlantik
us c Princeton|1944-10-24|a jp|Leyte Gulf|Golf von Leyte
us e Gambier Bay|1944-10-25|g jp|Leyte Gulf, off Samar|Golf von Leyte, vor Samar
us e St. Lo|1944-10-25|a jp|Leyte Gulf, kamikaze|Golf von Leyte, Kamikaze
us e Ommaney Bay|1945-01-04|a jp|Philippines, kamikaze|Philippinen, Kamikaze
us e Bismarck Sea|1945-02-21|a jp|Iwo Jima, kamikaze|Iwojima, Kamikaze
us r Indianapolis|1945-07-30|s jp|I 58, Philippine Sea|I 58, Philippinensee
jp c Shoho|1942-05-07|a us|Coral Sea|Korallenmeer
jp c Akagi|1942-06-05|a us|Midway
jp c Kaga|1942-06-04|a us|Midway
jp c Soryu|1942-06-04|a us|Midway
jp c Hiryu|1942-06-05|a us|Midway
jp r Mikuma|1942-06-06|a us|Midway
jp r Kako|1942-08-10|s us|S-44, Bismarck Archipelago|S-44, Bismarck-Archipel
jp c Ryujo|1942-08-24|a us|Eastern Solomons|Östliche Salomonen
jp r Furutaka|1942-10-11|g us|Cape Esperance|Kap Esperance
jp r Yura|1942-10-25|a us|Guadalcanal
jp b Hiei|1942-11-13|a us|Guadalcanal
jp r Kinugasa|1942-11-14|a us|Guadalcanal
jp b Kirishima|1942-11-15|g us|Guadalcanal
jp r Tenryu|1942-12-18|s us|Bismarck Sea|Bismarcksee
jp b Mutsu|1943-06-08|x -|Hashirajima
jp r Jintsu|1943-07-13|g us|Kolombangara
jp r Sendai|1943-11-02|g us|Empress Augusta Bay|Kaiserin-Augusta-Bucht
jp e Chuyo|1943-12-04|s us|Sailfish, off Japan|Sailfish, vor Japan
jp r Kuma|1944-01-11|s uk|Tally-Ho, off Penang|Tally-Ho, vor Penang
jp r Agano|1944-02-16|s us|Off Truk|Vor Truk
jp r Naka|1944-02-17|a us|Truk
jp r Katori|1944-02-17|g us|Truk
jp r Tatsuta|1944-03-13|s us|Off Japan|Vor Japan
jp r Yubari|1944-04-27|s us|Palau
jp c Shokaku|1944-06-19|s us|Cavalla, Philippine Sea|Cavalla, Philippinensee
jp c Taiho|1944-06-19|s us|Albacore, Philippine Sea|Albacore, Philippinensee
jp c Hiyo|1944-06-20|a us|Philippine Sea|Philippinensee
jp r Oi|1944-07-19|s us|South China Sea|Südchinesisches Meer
jp r Nagara|1944-08-07|s us|Off Kyushu|Vor Kyushu
jp e Taiyo|1944-08-18|s us|Off Luzon|Vor Luzon
jp r Natori|1944-08-18|s us|East of Samar|Östlich von Samar
jp e Unyo|1944-09-16|s us|South China Sea|Südchinesisches Meer
jp r Atago|1944-10-23|s us|Leyte Gulf, Palawan|Golf von Leyte, Palawan
jp r Maya|1944-10-23|s us|Leyte Gulf, Palawan|Golf von Leyte, Palawan
jp b Musashi|1944-10-24|a us|Leyte Gulf, Sibuyan Sea|Golf von Leyte, Sibuyan-See
jp b Fuso|1944-10-25|g us|Leyte Gulf, Surigao Strait|Golf von Leyte, Surigao-Straße
jp b Yamashiro|1944-10-25|g us|Leyte Gulf, Surigao Strait|Golf von Leyte, Surigao-Straße
jp r Mogami|1944-10-25|a us|Leyte Gulf, Surigao Strait|Golf von Leyte, Surigao-Straße
jp c Zuikaku|1944-10-25|a us|Leyte Gulf, Cape Engaño|Golf von Leyte, Kap Engaño
jp c Zuiho|1944-10-25|a us|Leyte Gulf, Cape Engaño|Golf von Leyte, Kap Engaño
jp c Chitose|1944-10-25|a us|Leyte Gulf, Cape Engaño|Golf von Leyte, Kap Engaño
jp c Chiyoda|1944-10-25|a us|Leyte Gulf, Cape Engaño|Golf von Leyte, Kap Engaño
jp r Chikuma|1944-10-25|a us|Leyte Gulf, off Samar|Golf von Leyte, vor Samar
jp r Chokai|1944-10-25|a us|Leyte Gulf, off Samar|Golf von Leyte, vor Samar
jp r Suzuya|1944-10-25|a us|Leyte Gulf, off Samar|Golf von Leyte, vor Samar
jp r Tama|1944-10-25|s us|Leyte Gulf, Cape Engaño|Golf von Leyte, Kap Engaño
jp r Kinu|1944-10-26|a us|Leyte Gulf|Golf von Leyte
jp r Noshiro|1944-10-26|a us|Leyte Gulf|Golf von Leyte
jp r Abukuma|1944-10-26|a us|Leyte Gulf|Golf von Leyte
jp r Nachi|1944-11-05|a us|Manila Bay|Bucht von Manila
jp r Kiso|1944-11-13|a us|Manila Bay|Bucht von Manila
jp e Shinyo|1944-11-17|s us|Yellow Sea|Gelbes Meer
jp b Kongo|1944-11-21|s us|Sealion, off Taiwan|Sealion, vor Taiwan
jp r Kumano|1944-11-25|a us|Luzon
jp c Shinano|1944-11-29|s us|Archerfish, off Japan|Archerfish, vor Japan
jp c Unryu|1944-12-19|s us|East China Sea|Ostchinesisches Meer
jp r Kashii|1945-01-12|a us|Off Indochina|Vor Indochina
jp b Yamato|1945-04-07|a us|On the way to Okinawa|Auf der Fahrt nach Okinawa
jp r Yahagi|1945-04-07|a us|On the way to Okinawa|Auf der Fahrt nach Okinawa
jp r Isuzu|1945-04-07|s us|Off Sumbawa|Vor Sumbawa
jp r Haguro|1945-05-16|g uk|British destroyers, Strait of Malacca|Britische Zerstörer, Straße von Malakka
jp r Ashigara|1945-06-08|s uk|Trenchant, Bangka Strait|Trenchant, Bangkastraße
jp r Kasuga|1945-07-18|a us|Yokosuka
jp b Hyuga|1945-07-24|a us|Kure
jp r Tone|1945-07-24|a us|Kure
jp c Amagi|1945-07-24|a us|Kure
jp e Kaiyo|1945-07-24|a us|Beppu Bay|Bucht von Beppu
jp b Haruna|1945-07-28|a us|Kure
jp b Ise|1945-07-28|a us|Kure
jp r Aoba|1945-07-28|a us|Kure
jp r Oyodo|1945-07-28|a us|Kure
jp r Izumo|1945-07-28|a us|Kure
jp r Iwate|1945-07-28|a us|Kure
ot r Bartolomeo Colleoni (Italy)|1940-07-19|g uk|Cape Spada, Crete|Kap Spada, Kreta|Bartolomeo Colleoni (Italien)
ot b Conte di Cavour (Italy)|1940-11-12|a uk|Taranto, raised but never back in service|Tarent, gehoben, aber nie wieder im Dienst|Conte di Cavour (Italien)
ot r San Giorgio (Italy)|1941-01-22|a uk|Bombed at Tobruk, then scuttled|In Tobruk bombardiert, dann selbst versenkt|San Giorgio (Italien)
ot r Armando Diaz (Italy)|1941-02-25|s uk|Upright, off Tunisia|Upright, vor Tunesien|Armando Diaz (Italien)
ot r Zara (Italy)|1941-03-29|g uk|Cape Matapan|Kap Matapan|Zara (Italien)
ot r Fiume (Italy)|1941-03-29|g uk|Cape Matapan|Kap Matapan|Fiume (Italien)
ot r Pola (Italy)|1941-03-29|g uk|Cape Matapan|Kap Matapan|Pola (Italien)
ot r Alberto di Giussano (Italy)|1941-12-13|g uk|Cape Bon|Kap Bon|Alberto di Giussano (Italien)
ot r Alberico da Barbiano (Italy)|1941-12-13|g uk|Cape Bon|Kap Bon|Alberico da Barbiano (Italien)
ot r De Ruyter (Netherlands)|1942-02-27|g jp|Java Sea|Javasee|De Ruyter (Niederlande)
ot r Java (Netherlands)|1942-02-27|g jp|Java Sea|Javasee|Java (Niederlande)
ot r Giovanni delle Bande Nere (Italy)|1942-04-01|s uk|Urge, off Stromboli|Urge, vor Stromboli|Giovanni delle Bande Nere (Italien)
ot r Trento (Italy)|1942-06-15|s uk|Umbra, Ionian Sea|Umbra, Ionisches Meer|Trento (Italien)
ot r Muzio Attendolo (Italy)|1942-12-04|a us|Naples|Neapel|Muzio Attendolo (Italien)
ot r Trieste (Italy)|1943-04-10|a us|La Maddalena||Trieste (Italien)
ot r Bari (Italy)|1943-06-28|a us|Livorno||Bari (Italien)
ot b Roma (Italy)|1943-09-09|a de|Off Sardinia, after the Italian armistice|Vor Sardinien, nach dem Waffenstillstand Italiens|Roma (Italien)`
const read=text=>text.trim().split('\n').map(line=>{
  const [head,date,end,en,de,german]=line.split('|'),[,navy,kind,name]=/^(\w\w) (\w) (.+)$/.exec(head),[cause,by]=end.split(' ')
  return {navy,kind,name:[name,german||name],date,cause,by,place:[en,de||en]}
})
/** The large warships lost in the First and in the Second World War. */
export const lost=[read(first),read(second)]
