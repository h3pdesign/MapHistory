// The battles with a page of their own. Each entry loads its own module on demand.
// `sea` marks battles between ships, which have no terrain.
// `at` is the battlefield, which ties events of History of the World to the battle.
export const battles=[
  {id:'june',sea:true,year:1794,at:[-18.5,47.8],name:['First of June','Erster Juni'],date:['1 June 1794','1. Juni 1794'],place:['Atlantic, west of Brittany','Atlantik, westlich der Bretagne'],
    sides:['Britain against France','Großbritannien gegen Frankreich'],outcome:['Howe bears down in one broad front and takes six ships. The French grain convoy gets through.','Howe läuft in breiter Front an und erobert sechs Schiffe. Der französische Getreidekonvoi kommt durch.']},
  {id:'stvincent',sea:true,year:1797,at:[-9.4,36.85],name:['Cape St Vincent','Kap St. Vincent'],date:['14 February 1797','14. Februar 1797'],place:['Off Cape St Vincent, Portugal','Vor Kap St. Vincent, Portugal'],
    sides:['Britain against Spain','Großbritannien gegen Spanien'],outcome:['Jervis cuts a fleet of twice his number in two. Nelson leaves the line and boards two ships.','Jervis teilt eine fast doppelt so starke Flotte. Nelson verlässt die Linie und entert zwei Schiffe.']},
  {id:'camperdown',sea:true,year:1797,at:[4.45,52.75],name:['Camperdown','Camperduin'],date:['11 October 1797','11. Oktober 1797'],place:['Off the coast of Holland','Vor der Küste Hollands'],
    sides:['Britain against the Batavian Republic','Großbritannien gegen die Batavische Republik'],outcome:['Duncan breaks through in two groups between the Dutch and their own shallow coast and takes eleven ships.','Duncan bricht in zwei Gruppen zwischen die Niederländer und ihre eigene flache Küste und erobert elf Schiffe.']},
  {id:'nile',sea:true,year:1798,at:[30.1,31.33],name:['Battle of the Nile','Seeschlacht bei Abukir'],date:['1–3 August 1798','1.–3. August 1798'],place:['Aboukir Bay, Egypt','Bucht von Abukir, Ägypten'],
    sides:['Britain against France','Großbritannien gegen Frankreich'],outcome:['Nelson attacks a fleet at anchor by night from both sides. Bonaparte’s army is cut off in Egypt.','Nelson greift eine ankernde Flotte bei Nacht von beiden Seiten an. Bonapartes Heer ist in Ägypten abgeschnitten.']},
  {id:'marengo',year:1800,at:[8.68,44.89],name:['Marengo','Marengo'],date:['14 June 1800','14. Juni 1800'],place:['Piedmont, Italy','Piemont, Italien'],
    sides:['France against Austria','Frankreich gegen Österreich'],outcome:['A lost battle is turned by Desaix and Kellermann in the last hours of the day.','Desaix und Kellermann wenden am Abend eine schon verlorene Schlacht.']},
  {id:'copenhagen',sea:true,year:1801,at:[12.62,55.7],name:['Copenhagen','Kopenhagen'],date:['2 April 1801','2. April 1801'],place:['Off Copenhagen, Denmark','Vor Kopenhagen, Dänemark'],
    sides:['Britain against Denmark and Norway','Großbritannien gegen Dänemark und Norwegen'],outcome:['Nelson turns a blind eye to the order to retreat and breaks the line of old ships that guards the city.','Nelson übersieht den Befehl zum Rückzug und bricht die Linie alter Schiffe, die die Stadt schützt.']},
  {id:'algeciras',sea:true,year:1801,at:[-5.42,36.1],name:['Algeciras','Algeciras'],date:['6 July 1801','6. Juli 1801'],place:['Bay of Gibraltar, Spain','Bucht von Algeciras, Spanien'],
    sides:['Britain against France and Spain','Großbritannien gegen Frankreich und Spanien'],outcome:['Linois beats off twice his number under the guns of the coast and takes HMS Hannibal.','Linois weist im Schutz der Küstenbatterien die doppelte Zahl ab und erobert HMS Hannibal.']},
  {id:'gibraltar',sea:true,year:1801,at:[-5.9,35.95],name:['Strait of Gibraltar','Straße von Gibraltar'],date:['12 and 13 July 1801','12. und 13. Juli 1801'],place:['West of Gibraltar','Westlich von Gibraltar'],
    sides:['Britain against Spain and France','Großbritannien gegen Spanien und Frankreich'],outcome:['Two Spanish three-deckers fire at each other in the dark, collide and blow up.','Zwei spanische Dreidecker beschießen einander im Dunkeln, stoßen zusammen und explodieren.']},
  {id:'finisterre',sea:true,year:1805,at:[-11.5,43.5],name:['Cape Finisterre','Kap Finisterre'],date:['22 July 1805','22. Juli 1805'],place:['Atlantic, off Galicia, Spain','Atlantik, vor Galicien, Spanien'],
    sides:['Britain against France and Spain','Großbritannien gegen Frankreich und Spanien'],outcome:['Calder stops Villeneuve in thick fog and takes two ships. The invasion of England fails.','Calder hält Villeneuve in dichtem Nebel auf und erobert zwei Schiffe. Die Landung in England scheitert.']},
  {id:'trafalgar',sea:true,year:1805,at:[-6.26,36.29],name:['Trafalgar','Trafalgar'],date:['21 October 1805','21. Oktober 1805'],place:['Off Cape Trafalgar, Spain','Vor Kap Trafalgar, Spanien'],
    sides:['Britain against France and Spain','Großbritannien gegen Frankreich und Spanien'],outcome:['Nelson breaks the enemy line in two columns, wins the sea for Britain and dies in Victory.','Nelson durchbricht die feindliche Linie in zwei Kolonnen, sichert Großbritannien die See und stirbt auf der Victory.']},
  {id:'ortegal',sea:true,year:1805,at:[-9,44.3],name:['Cape Ortegal','Kap Ortegal'],date:['4 November 1805','4. November 1805'],place:['Off north-western Spain','Vor Nordwestspanien'],
    sides:['Britain against France','Großbritannien gegen Frankreich'],outcome:['Strachan catches four ships that had escaped from Trafalgar and takes them all.','Strachan stellt vier Schiffe, die von Trafalgar entkommen waren, und erobert sie alle.']},
  {id:'austerlitz',year:1805,at:[16.76,49.13],name:['Austerlitz','Austerlitz'],date:['2 December 1805','2. Dezember 1805'],place:['Moravia, Czechia','Mähren, Tschechien'],
    sides:['France against Russia and Austria','Frankreich gegen Russland und Österreich'],outcome:['Napoleon lures the Allies south and breaks their centre on the Pratzen Heights.','Napoleon lockt die Verbündeten nach Süden und durchbricht ihre Mitte auf dem Pratzen.']},
  {id:'sandomingo',sea:true,year:1806,at:[-70.15,18.2],name:['San Domingo','Santo Domingo'],date:['6 February 1806','6. Februar 1806'],place:['Off the coast of Hispaniola','Vor der Küste Hispaniolas'],
    sides:['Britain against France','Großbritannien gegen Frankreich'],outcome:['Duckworth catches a French squadron in the Caribbean. All five of its ships of the line are lost.','Duckworth stellt ein französisches Geschwader in der Karibik. Alle fünf Linienschiffe gehen verloren.']},
  {id:'jena',year:1806,at:[11.57,50.94],name:['Jena','Jena'],date:['14 October 1806','14. Oktober 1806'],place:['Thuringia, Germany','Thüringen, Deutschland'],
    sides:['France against Prussia and Saxony','Frankreich gegen Preußen und Sachsen'],outcome:['The French climb out of the Saale valley by night and defeat Hohenlohe piecemeal.','Die Franzosen ersteigen nachts den Rand des Saaletals und schlagen Hohenlohe Stück für Stück.']},
  {id:'eylau',year:1807,at:[20.64,54.39],name:['Eylau','Preußisch Eylau'],date:['7–8 February 1807','7.–8. Februar 1807'],place:['East Prussia, now Bagrationovsk, Russia','Ostpreußen, heute Bagrationowsk, Russland'],
    sides:['France against Russia and Prussia','Frankreich gegen Russland und Preußen'],outcome:['A battle in driving snow ends without a clear victor and at terrible cost.','Eine Schlacht im Schneesturm endet ohne klaren Sieger und mit furchtbaren Verlusten.']},
  {id:'wagram',year:1809,at:[16.56,48.3],name:['Wagram','Wagram'],date:['5–6 July 1809','5.–6. Juli 1809'],place:['Marchfeld, Austria','Marchfeld, Österreich'],
    sides:['France and its allies against Austria','Frankreich und Verbündete gegen Österreich'],outcome:['Davout turns the Austrian left while a grand battery holds the centre.','Davout umfasst den linken Flügel der Österreicher, eine große Batterie hält die Mitte.']},
  {id:'grandport',sea:true,year:1810,at:[57.73,-20.39],name:['Grand Port','Grand Port'],date:['20 to 28 August 1810','20. bis 28. August 1810'],place:['Mauritius, Indian Ocean','Mauritius, Indischer Ozean'],
    sides:['Britain against France','Großbritannien gegen Frankreich'],outcome:['Four British frigates are lost among the reefs. The only sea victory on the Arc de Triomphe.','Vier britische Fregatten gehen zwischen den Riffen verloren. Der einzige Seesieg am Arc de Triomphe.']},
  {id:'lissa',sea:true,year:1811,at:[16.2,43.12],name:['Lissa','Lissa'],date:['13 March 1811','13. März 1811'],place:['Off Vis, Croatia','Vor Vis, Kroatien'],
    sides:['Britain against France and Italy','Großbritannien gegen Frankreich und Italien'],outcome:['Hoste beats six frigates with four under the coast of the island and keeps the Adriatic British.','Hoste schlägt dicht unter der Küste mit vier Fregatten sechs gegnerische und behält die Adria.']},
  {id:'salamanca',year:1812,at:[-5.63,40.89],name:['Salamanca','Salamanca'],date:['22 July 1812','22. Juli 1812'],place:['Castile and León, Spain','Kastilien und León, Spanien'],
    sides:['Britain, Portugal and Spain against France','Großbritannien, Portugal und Spanien gegen Frankreich'],outcome:['Wellington strikes an overextended French army and wrecks its left wing.','Wellington trifft ein zu weit auseinandergezogenes Heer und zerschlägt dessen linken Flügel.']},
  {id:'borodino',year:1812,at:[35.82,55.52],name:['Borodino','Borodino'],date:['7 September 1812','7. September 1812'],place:['West of Moscow, Russia','Westlich von Moskau, Russland'],
    sides:['France and its allies against Russia','Frankreich und Verbündete gegen Russland'],outcome:['The bloodiest day of the invasion of Russia opens the road to Moscow but decides nothing.','Der blutigste Tag des Russlandfeldzugs öffnet den Weg nach Moskau, entscheidet aber nichts.']},
  {id:'leipzig',year:1813,at:[12.41,51.31],name:['Leipzig','Leipzig'],date:['16–19 October 1813','16.–19. Oktober 1813'],place:['Saxony, Germany','Sachsen, Deutschland'],
    sides:['France and its allies against the Sixth Coalition','Frankreich und Verbündete gegen die sechste Koalition'],outcome:['The Battle of the Nations ends French rule east of the Rhine.','Die Völkerschlacht beendet die französische Herrschaft östlich des Rheins.']},
  {id:'waterloo',year:1815,at:[4.41,50.68],name:['Waterloo','Waterloo'],date:['18 June 1815','18. Juni 1815'],place:['South of Brussels, Belgium','Südlich von Brüssel, Belgien'],
    sides:['France against the Anglo-Allied and Prussian armies','Frankreich gegen Briten, Verbündete und Preußen'],outcome:['Wellington holds the ridge until Blücher arrives. Napoleon’s rule ends.','Wellington hält den Höhenzug, bis Blücher eintrifft. Napoleons Herrschaft endet.']},
  {id:'gravelotte',year:1870,at:[6.018,49.127],name:['Gravelotte','Gravelotte'],date:['18 August 1870','18. August 1870'],place:['West of Metz, France','Westlich von Metz, Frankreich'],
    sides:['Prussia, Saxony and Hesse against France','Preußen, Sachsen und Hessen gegen Frankreich'],outcome:['The largest battle of the war. The Guard bleeds on the slope of Saint-Privat, but the French are shut up in Metz.','Die größte Schlacht des Krieges. Die Garde verblutet am Hang von Saint-Privat, doch die Franzosen werden in Metz eingeschlossen.']},
  {id:'sedan',year:1870,at:[4.94,49.702],name:['Sedan','Sedan'],date:['1 September 1870','1. September 1870'],place:['Ardennes, France','Ardennen, Frankreich'],
    sides:['Prussia, Bavaria and Saxony against France','Preußen, Bayern und Sachsen gegen Frankreich'],outcome:['Two armies close a ring around Sedan. Napoleon III surrenders, and his empire falls three days later.','Zwei Armeen schließen den Ring um Sedan. Napoleon III. ergibt sich, drei Tage später fällt sein Kaiserreich.']}
]

// Naval battles have the kind w. The battle that an event of History of the World describes, if it has its own page.
export const battleOf=([year,,,kind,,lon,lat])=>kind==='b'||kind==='w'?battles.find(b=>b.year===year&&Math.hypot((b.at[0]-lon)*.65,b.at[1]-lat)<.06):undefined

export async function loadBattle(id){
  const {default:data}=await import(`./${id}.js`)
  return data
}
