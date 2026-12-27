// What the overview of the World Wars leads to, in rows. Each card is
// [address, picture in public, wars it belongs to (1, 2 or both), years, [English, German name], [English, German text]].
// A card whose address the app does not know is left out, so a theme that is still being built can stand here already.
// Its picture is cut to 2:1.
export const themes=[
  {id:'land',name:['On land','Zu Lande'],cards:[
    ['#history?area=1','ww1.webp',[1],'1914–1918',['Map of the First World War','Karte des Ersten Weltkriegs'],['Fronts on 16 dates, 22 campaigns and all events.','Fronten an 16 Tagen, 22 Feldzüge und alle Ereignisse.']],
    ['#history?area=2','ww2.webp',[2],'1937–1945',['Map of the Second World War','Karte des Zweiten Weltkriegs'],['Who held which land on 17 dates, from Nanjing to Hiroshima.','Wer an 17 Tagen welches Land hielt, von Nanking bis Hiroshima.']],
    ['#armies','start/armies.webp',[1,2],'1914–1945',['The armies compared','Die Armeen im Vergleich'],['Strength, land battles, generals and the dead of the great armies, with tanks and soldiers as models.','Stärke, Landschlachten, Generale und Tote der großen Armeen, mit Panzern und Soldaten als Modellen.']],
    ['#ships?part=wonder','army/models/maus.webp',[2],'1942–1945',['German Wunderwaffen','Deutsche Wunderwaffen'],['What was built, what was only planned, and who paid for it.','Was gebaut wurde, was nur geplant war und wer dafür bezahlte.']],
    ['#dday','battles/dday-thumb.webp',[2],'1944',['D-Day, Normandy','D-Day, Normandie'],['The landing on five beaches, phase by phase and in 3D.','Die Landung an fünf Stränden, Phase für Phase und in 3D.']],
    ['#omaha','battles/omaha-thumb.webp',[2],'1944',['Omaha Beach','Omaha Beach'],['The beach with the heaviest losses, phase by phase.','Der Strand mit den schwersten Verlusten, Phase für Phase.']]
  ]},
  {id:'sea',name:['At sea','Auf See'],cards:[
    ['#navies','start/navies.webp',[1,2],'1914–1945',['The navies compared','Die Flotten im Vergleich'],['Ships, losses, victories and the dead of six navies side by side.','Schiffe, Verluste, Siege und Tote von sechs Marinen nebeneinander.']],
    ['#history?area=ŭ','uboats.webp',[1,2],'1914–1945',['U-boats','U-Boote'],['Bases, convoys and the places where 951 boats were lost.','Stützpunkte, Geleitzüge und die Orte, an denen 951 Boote verloren gingen.']],
    ['#coronel','battles/coronel-thumb.webp',[1],'1914',['Coronel','Coronel'],['Spee defeats a British squadron off Chile.','Spee schlägt ein britisches Geschwader vor Chile.']],
    ['#falklands','battles/falklands-thumb.webp',[1],'1914',['Falkland Islands','Falklandinseln'],['Five weeks later the British hunt him down.','Fünf Wochen später stellen ihn die Briten.']],
    ['#jutland','battles/jutland-thumb.webp',[1],'1916',['Jutland','Skagerrak'],['The largest naval battle of the war, on the map and in 3D.','Die größte Seeschlacht des Krieges, auf der Karte und in 3D.']],
    ['#riverplate','battles/riverplate-thumb.webp',[2],'1939',['River Plate','Río de la Plata'],['Three cruisers against the Admiral Graf Spee.','Drei Kreuzer gegen die Admiral Graf Spee.']],
    ['#bismarck','battles/bismarck-thumb.webp',[2],'1941',['Hunt for the Bismarck','Jagd auf die Bismarck'],['Denmark Strait, Swordfish and the last battle, on the map and in 3D.','Dänemarkstraße, Swordfish und das letzte Gefecht, auf der Karte und in 3D.']],
    ['#history?event=1941 Sinking of the Bismarck','ships/bismarck/feature.webp',[2],'1941',['The hunt by day and hour','Die Jagd Tag für Tag'],['Two weeks in May on the map of the Atlantic.','Zwei Wochen im Mai auf der Karte des Atlantiks.']],
    ['#midway','battles/midway-thumb.webp',[2],'1942',['Midway','Midway'],['Japan loses four carriers in one day.','Japan verliert vier Träger an einem Tag.']],
    ['#leyte','battles/leyte-thumb.webp',[2],'1944',['Leyte Gulf','Golf von Leyte'],['Four battles in two days in the Philippines.','Vier Schlachten in zwei Tagen vor den Philippinen.']]
  ]},
  {id:'air',name:['In the air','In der Luft'],cards:[
    ['#zeppelins?flight=mathy1915','start/flyovers/raids.webp',[1],'1915–1918',['Zeppelin raids on Britain','Zeppelinangriffe auf Großbritannien'],['The airships over London, followed in 3D, and the men on both sides.','Die Luftschiffe über London, in 3D verfolgt, und die Männer auf beiden Seiten.']],
    ['#history?area=ĉ','start/raids.webp',[2],'1940–1945',['Bombing of Germany','Bombenkrieg über Deutschland'],['The great raids, and how much of each city was destroyed.','Die großen Angriffe und wie viel von jeder Stadt zerstört wurde.']],
    ['#history?area=ĉ&raids=aircraft','bombing/planes/lancaster.webp',[2],'1940–1945',['Aircraft in 3D','Flugzeuge in 3D'],['Bombers and fighters as models to turn.','Bomber und Jäger als Modelle zum Drehen.']]
  ]},
  {id:'around',name:['Before, between and after','Davor, dazwischen und danach'],cards:[
    ['#history?area=î','habsburg.webp',[1],'1020–1922',['Habsburg Empire','Habsburgerreich'],['The realm that went to war in 1914 and fell apart in 1918.','Das Reich, das 1914 in den Krieg zog und 1918 zerfiel.']],
    ['#history?area=r','russia.webp',[1],'1462–1917',['Russian Empire','Russisches Reich'],['The empire of the tsars up to the revolution.','Das Reich der Zaren bis zur Revolution.']],
    ['#history?area=ñ','',[],'1929–1939',['Great Depression','Weltwirtschaftskrise'],['The slump between the wars and what followed from it.','Die Krise zwischen den Kriegen und ihre Folgen.']],
    ['#history?area=ý','ideologies.webp',[2],'1917–1991',['National Socialism and Communism','Nationalsozialismus und Kommunismus'],['Two dictatorships, their borders, camps and crimes.','Zwei Diktaturen, ihre Grenzen, Lager und Verbrechen.']],
    ['#history?area=ç','coldwar.webp',[2],'1945–1991',['Cold War','Kalter Krieg'],['How the victors of 1945 divided the world.','Wie die Sieger von 1945 die Welt teilten.']],
    ['#history?area=å','mideast.webp',[1],'1918–2026',['Modern Middle East','Moderner Naher Osten'],['The new borders after the end of the Ottoman Empire.','Die neuen Grenzen nach dem Ende des Osmanischen Reichs.']]
  ]}
]
// The dead in millions: soldiers and civilians. Counts differ, so these are rounded.
export const toll=[{soldiers:9,civilians:6},{soldiers:15,civilians:45}]
export const sources=[
  [['LeMO, German Historical Museum: First World War','LeMO, Deutsches Historisches Museum: Erster Weltkrieg'],'https://www.dhm.de/lemo/kapitel/erster-weltkrieg'],
  [['National WWII Museum: deaths in World War II','National WWII Museum: Tote des Zweiten Weltkriegs'],'https://www.nationalww2museum.org/students-teachers/student-resources/research-starters/research-starters-worldwide-deaths-world-war'],
  [['US Holocaust Memorial Museum: numbers of victims','US Holocaust Memorial Museum: Zahl der Opfer'],'https://encyclopedia.ushmm.org/content/en/article/documenting-numbers-of-victims-of-the-holocaust-and-nazi-persecution']
]
