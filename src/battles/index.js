// The Napoleonic Battles theme. Each entry loads its own module on demand.
// `sea` marks battles between ships, which have no terrain.
// `at` is the battlefield, which ties events of History of the World to the battle.
export const battles=[
  {id:'marengo',year:1800,at:[8.68,44.89],name:['Marengo','Marengo'],date:['14 June 1800','14. Juni 1800'],place:['Piedmont, Italy','Piemont, Italien'],
    sides:['France against Austria','Frankreich gegen Österreich'],outcome:['A lost battle is turned by Desaix and Kellermann in the last hours of the day.','Desaix und Kellermann wenden am Abend eine schon verlorene Schlacht.']},
  {id:'trafalgar',sea:true,year:1805,at:[-6.26,36.29],name:['Trafalgar','Trafalgar'],date:['21 October 1805','21. Oktober 1805'],place:['Off Cape Trafalgar, Spain','Vor Kap Trafalgar, Spanien'],
    sides:['Britain against France and Spain','Großbritannien gegen Frankreich und Spanien'],outcome:['Nelson breaks the enemy line in two columns, wins the sea for Britain and dies in Victory.','Nelson durchbricht die feindliche Linie in zwei Kolonnen, sichert Großbritannien die See und stirbt auf der Victory.']},
  {id:'austerlitz',year:1805,at:[16.76,49.13],name:['Austerlitz','Austerlitz'],date:['2 December 1805','2. Dezember 1805'],place:['Moravia, Czechia','Mähren, Tschechien'],
    sides:['France against Russia and Austria','Frankreich gegen Russland und Österreich'],outcome:['Napoleon lures the Allies south and breaks their centre on the Pratzen Heights.','Napoleon lockt die Verbündeten nach Süden und durchbricht ihre Mitte auf dem Pratzen.']},
  {id:'jena',year:1806,at:[11.57,50.94],name:['Jena','Jena'],date:['14 October 1806','14. Oktober 1806'],place:['Thuringia, Germany','Thüringen, Deutschland'],
    sides:['France against Prussia and Saxony','Frankreich gegen Preußen und Sachsen'],outcome:['The French climb out of the Saale valley by night and defeat Hohenlohe piecemeal.','Die Franzosen ersteigen nachts den Rand des Saaletals und schlagen Hohenlohe Stück für Stück.']},
  {id:'eylau',year:1807,at:[20.64,54.39],name:['Eylau','Preußisch Eylau'],date:['7–8 February 1807','7.–8. Februar 1807'],place:['East Prussia, now Bagrationovsk, Russia','Ostpreußen, heute Bagrationowsk, Russland'],
    sides:['France against Russia and Prussia','Frankreich gegen Russland und Preußen'],outcome:['A battle in driving snow ends without a clear victor and at terrible cost.','Eine Schlacht im Schneesturm endet ohne klaren Sieger und mit furchtbaren Verlusten.']},
  {id:'wagram',year:1809,at:[16.56,48.3],name:['Wagram','Wagram'],date:['5–6 July 1809','5.–6. Juli 1809'],place:['Marchfeld, Austria','Marchfeld, Österreich'],
    sides:['France and its allies against Austria','Frankreich und Verbündete gegen Österreich'],outcome:['Davout turns the Austrian left while a grand battery holds the centre.','Davout umfasst den linken Flügel der Österreicher, eine große Batterie hält die Mitte.']},
  {id:'salamanca',year:1812,at:[-5.63,40.89],name:['Salamanca','Salamanca'],date:['22 July 1812','22. Juli 1812'],place:['Castile and León, Spain','Kastilien und León, Spanien'],
    sides:['Britain, Portugal and Spain against France','Großbritannien, Portugal und Spanien gegen Frankreich'],outcome:['Wellington strikes an overextended French army and wrecks its left wing.','Wellington trifft ein zu weit auseinandergezogenes Heer und zerschlägt dessen linken Flügel.']},
  {id:'borodino',year:1812,at:[35.82,55.52],name:['Borodino','Borodino'],date:['7 September 1812','7. September 1812'],place:['West of Moscow, Russia','Westlich von Moskau, Russland'],
    sides:['France and its allies against Russia','Frankreich und Verbündete gegen Russland'],outcome:['The bloodiest day of the invasion of Russia opens the road to Moscow but decides nothing.','Der blutigste Tag des Russlandfeldzugs öffnet den Weg nach Moskau, entscheidet aber nichts.']},
  {id:'leipzig',year:1813,at:[12.41,51.31],name:['Leipzig','Leipzig'],date:['16–19 October 1813','16.–19. Oktober 1813'],place:['Saxony, Germany','Sachsen, Deutschland'],
    sides:['France and its allies against the Sixth Coalition','Frankreich und Verbündete gegen die sechste Koalition'],outcome:['The Battle of the Nations ends French rule east of the Rhine.','Die Völkerschlacht beendet die französische Herrschaft östlich des Rheins.']},
  {id:'waterloo',year:1815,at:[4.41,50.68],name:['Waterloo','Waterloo'],date:['18 June 1815','18. Juni 1815'],place:['South of Brussels, Belgium','Südlich von Brüssel, Belgien'],
    sides:['France against the Anglo-Allied and Prussian armies','Frankreich gegen Briten, Verbündete und Preußen'],outcome:['Wellington holds the ridge until Blücher arrives. Napoleon’s rule ends.','Wellington hält den Höhenzug, bis Blücher eintrifft. Napoleons Herrschaft endet.']}
]

// Naval battles have the kind w. The battle that an event of History of the World describes, if it has its own page.
export const battleOf=([year,,,kind,,lon,lat])=>kind==='b'||kind==='w'?battles.find(b=>b.year===year&&Math.hypot((b.at[0]-lon)*.65,b.at[1]-lat)<.06):undefined

export async function loadBattle(id){
  const {default:data}=await import(`./${id}.js`)
  return data
}
