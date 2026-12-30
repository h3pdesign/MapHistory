// The halls of the museum of ships and vehicles, for src/shipMuseum.js. A hall takes its models from the register by kind and by the
// first year, from and to included, so a new model finds its place by itself. src/shipHalls.test.js checks that every model has just one hall.
// Keys are the parts of the register. Without a title a hall has the name of its kind.
export const shipHalls={
  ships:[
    {k:['boat'],wall:'#5d6b52',text:['Before there were yards, people crossed water on bundles of reed, hollowed trunks and planks sewn with cord. With such craft they reached the most distant islands.','Bevor es Werften gab, überquerten Menschen das Wasser auf Schilfbündeln, ausgehöhlten Stämmen und mit Schnur vernähten Planken. Mit solchen Fahrzeugen erreichten sie die entlegensten Inseln.']},
    {k:['galley'],wall:'#8a4a32',text:['For more than two thousand years battles at sea were rowed. The ram, the boarding party and later a few guns at the bow decided them, and the men at the oars set the pace.','Mehr als zweitausend Jahre lang wurden Seeschlachten gerudert. Rammsporn, Entermannschaft und später einige Kanonen am Bug entschieden sie, und die Männer an den Riemen bestimmten das Tempo.']},
    {k:['sail'],to:1649,title:['Sailing ships to 1649','Segelschiffe bis 1649'],wall:'#2f5d62',text:['Cogs, caravels and carracks learned to sail against the wind and to stay at sea for months. With them the oceans became roads.','Koggen, Karavellen und Karacken lernten, gegen den Wind zu kreuzen und monatelang auf See zu bleiben. Mit ihnen wurden die Ozeane zu Straßen.']},
    {k:['sail'],from:1650,title:['Sailing ships from 1650','Segelschiffe ab 1650'],wall:'#3f6a83',text:['Merchantmen, whalers, clippers and ships of discovery: sail carried goods, settlers and scholars round the world until steam took over.','Handelsschiffe, Walfänger, Klipper und Forschungsschiffe: Unter Segeln reisten Waren, Siedler und Gelehrte um die Welt, bis der Dampf übernahm.']},
    {k:['line'],to:1739,title:['Ships of the line to 1739','Linienschiffe bis 1739'],wall:'#6d3b2e',text:['Fleets began to fight in one long line, broadside against broadside. Only ships strong enough to stand in it counted, and their sterns were carved and gilded like palaces.','Flotten begannen, in einer langen Linie zu kämpfen, Breitseite gegen Breitseite. Es zählten nur Schiffe, die stark genug für diese Linie waren, und ihre Hecks waren geschnitzt und vergoldet wie Paläste.']},
    {k:['line'],from:1740,title:['Ships of the line from 1740','Linienschiffe ab 1740'],wall:'#7a5a2b',text:['Ships with 74 guns became the backbone of the great navies. In this hall stand ships that fought in the wars up to Napoleon and the last ones built of oak.','Schiffe mit 74 Kanonen wurden zum Rückgrat der großen Flotten. In diesem Saal stehen Schiffe aus den Kriegen bis Napoleon und die letzten aus Eichenholz.']},
    {k:['frigate'],wall:'#40566e',text:['Too light for the line of battle, fast enough for everything else: frigates scouted, protected convoys, hunted prizes and carried news.','Zu leicht für die Schlachtlinie, schnell genug für alles andere: Fregatten klärten auf, schützten Geleitzüge, jagten Prisen und überbrachten Nachrichten.']},
    {k:['small'],wall:'#66705a',text:['Brigs, schooners, sloops and yachts did the daily work of the navies, along coasts and in shallow water where larger ships could not follow.','Briggs, Schoner, Schaluppen und Jachten taten die tägliche Arbeit der Flotten, an Küsten und in flachem Wasser, wohin größere Schiffe nicht folgen konnten.']},
    {k:['steam'],wall:'#5a4a42',text:['At first the engine only helped the sails. Then paddle and screw made ships independent of the wind, and strong hulls took them into the polar ice.','Zuerst half die Maschine nur den Segeln. Dann machten Schaufelrad und Schraube die Schiffe vom Wind unabhängig, und starke Rümpfe trugen sie ins Polareis.']},
    {k:['liner'],wall:'#22384f',text:['Great steamers ran to a timetable between the continents. They carried emigrants below and wealthy travellers above, and their owners fought for the fastest crossing.','Große Dampfer fuhren nach Fahrplan zwischen den Kontinenten. Unten reisten Auswanderer, oben wohlhabende Gäste, und die Reedereien stritten um die schnellste Überfahrt.']},
    {k:['cargo'],wall:'#8a5a34',text:['Freighters, tankers and container ships carry most of the world’s goods. Here you see how they grew.','Frachter, Tanker und Containerschiffe befördern den größten Teil der Waren der Welt. Hier sehen Sie, wie sie wuchsen.']},
    {k:['civil'],wall:'#4f6f6a',text:['Ferries, cruise ships, trawlers, tugs and research ships work every day and seldom make history. A few did, through a voyage, a protest or a disaster.','Fähren, Kreuzfahrtschiffe, Trawler, Schlepper und Forschungsschiffe arbeiten jeden Tag und machen selten Geschichte. Einige taten es doch, durch eine Fahrt, einen Protest oder ein Unglück.']},
    {k:['armour'],to:1905,title:['Ironclads, to 1905','Panzerschiffe bis 1905'],wall:'#4b4f55',text:['Iron plates ended the age of the wooden fleet within a few years. Yards then tried every form: rams, turrets, central batteries, sails and engines on one hull.','Eisenplatten beendeten die Zeit der hölzernen Flotten binnen weniger Jahre. Danach versuchten die Werften jede Form: Rammsporn, Türme, Kasematten, Segel und Maschinen auf einem Rumpf.']},
    {k:['armour'],from:1906,to:1921,title:['Battleships, 1906 to 1921','Schlachtschiffe, 1906 bis 1921'],wall:'#3d5561',text:['HMS Dreadnought of 1906, with one calibre of heavy guns and turbines, made older battleships look outdated. The race that followed led into the First World War.','Die HMS Dreadnought von 1906 ließ mit schweren Geschützen eines Kalibers und Turbinen ältere Schlachtschiffe veraltet aussehen. Das Wettrüsten danach führte in den Ersten Weltkrieg.']},
    {k:['armour'],from:1922,title:['The last battleships, from 1922','Die letzten Schlachtschiffe, ab 1922'],wall:'#2c4350',text:['Treaties limited them at first, then they grew larger than ever. In the Second World War aircraft took their place as the strongest weapon at sea.','Zuerst begrenzten Verträge ihre Größe, dann wuchsen sie über alle Maße. Im Zweiten Weltkrieg nahmen ihnen Flugzeuge den Rang als stärkste Waffe auf See.']},
    {k:['cruiser'],to:1918,title:['Cruisers to 1918','Kreuzer bis 1918'],wall:'#546a5e',text:['Cruisers served far from home. They guarded trade routes and colonies, or hunted the merchant ships of the enemy.','Kreuzer dienten fern der Heimat. Sie bewachten Handelswege und Kolonien oder jagten die Handelsschiffe des Gegners.']},
    {k:['cruiser'],from:1919,title:['Cruisers from 1919','Kreuzer ab 1919'],wall:'#3f6470',text:['After the First World War treaties set the size and the guns of cruisers. In the second they escorted convoys and carriers and fought by night.','Nach dem Ersten Weltkrieg legten Verträge Größe und Geschütze der Kreuzer fest. Im Zweiten begleiteten sie Geleitzüge und Träger und kämpften bei Nacht.']},
    {k:['destroyer'],to:1918,title:['Torpedo boats and destroyers to 1918','Torpedoboote und Zerstörer bis 1918'],wall:'#5b5f49',text:['Small boats with torpedoes could suddenly sink the largest ship. Against them navies built the torpedo boat destroyer, which soon took over their task as well.','Kleine Boote mit Torpedos konnten plötzlich das größte Schiff versenken. Gegen sie bauten die Flotten den Torpedobootzerstörer, der bald auch ihre Aufgabe übernahm.']},
    {k:['destroyer'],from:1919,title:['Destroyers from 1919','Zerstörer ab 1919'],wall:'#48607a',text:['Destroyers protected the fleet against submarines and aircraft, attacked with torpedoes and picked up the shipwrecked. No large ship sailed without them.','Zerstörer schützten die Flotte vor U-Booten und Flugzeugen, griffen mit Torpedos an und nahmen Schiffbrüchige auf. Kein großes Schiff fuhr ohne sie.']},
    {k:['submarine'],to:1918,title:['Submarines to 1918','U-Boote bis 1918'],wall:'#2a5a5c',text:['From single experiments grew a weapon that nearly cut off Britain from its supplies in 1917.','Aus einzelnen Versuchen wurde eine Waffe, die Großbritannien 1917 beinahe vom Nachschub abschnitt.']},
    {k:['submarine'],from:1919,to:1945,title:['Submarines, 1919 to 1945','U-Boote, 1919 bis 1945'],wall:'#1f4a55',text:['These boats were ships that could dive, not true underwater craft: they travelled on the surface and charged their batteries there. Most of the German boats that went on patrol did not come back.','Diese Boote waren Schiffe, die tauchen konnten, keine echten Unterwasserfahrzeuge: Sie fuhren über Wasser und luden dort ihre Batterien. Die meisten deutschen Boote, die auf Feindfahrt gingen, kehrten nicht zurück.']},
    {k:['submarine'],from:1946,title:['Submarines from 1946','U-Boote ab 1946'],wall:'#17384a',text:['With nuclear power a submarine can stay under water for months.','Mit Kernkraft kann ein U-Boot monatelang unter Wasser bleiben.']},
    {k:['carrier'],wall:'#5d6875',text:['A flight deck on a ship moved the battle beyond the horizon. From 1942 the fleets in the Pacific fought without seeing each other.','Ein Flugdeck auf einem Schiff verlegte die Schlacht hinter den Horizont. Ab 1942 kämpften die Flotten im Pazifik, ohne einander zu sehen.']},
    {k:['coast'],wall:'#6c6a4c',text:['Minesweepers, escorts, gunboats and fast attack boats are seldom famous. They kept harbours open and brought convoys home.','Minensucher, Geleitboote, Kanonenboote und Schnellboote sind selten berühmt. Sie hielten Häfen offen und brachten Geleitzüge heim.']},
    {k:['auxiliary'],wall:'#70553f',text:['Merchant ships with hidden guns, tenders, tankers and supply ships: without them no fleet could stay at sea.','Handelsschiffe mit versteckten Geschützen, Tender, Tanker und Versorger: Ohne sie konnte keine Flotte auf See bleiben.']}
  ],
  planes:[
    {k:['pioneer'],wall:'#a98c5b',text:['Wood, wire and cloth: within a few years short hops became flights across the sea.','Holz, Draht und Stoff: Binnen weniger Jahre wurden aus kurzen Sprüngen Flüge über das Meer.']},
    {k:['record'],wall:'#8a6d3f',text:['Between the wars pilots crossed oceans and poles, often alone and without radio.','Zwischen den Kriegen überquerten Piloten Ozeane und Pole, oft allein und ohne Funk.']},
    {k:['airliner'],wall:'#4c7793',text:['The first passengers sat in wicker chairs and needed ear plugs. Flying boats and later metal aircraft joined the continents.','Die ersten Fluggäste saßen in Korbstühlen und brauchten Ohrstöpsel. Flugboote und später Flugzeuge aus Metall verbanden die Kontinente.']},
    {k:['fighter'],wall:'#5a6b4e',text:['From the biplanes of the First World War to the jets: speed, climb and firepower decided over each generation.','Von den Doppeldeckern des Ersten Weltkriegs bis zu den Düsenjägern: Tempo, Steigleistung und Feuerkraft entschieden über jede Generation.']},
    {k:['bomber'],wall:'#4a4d42',text:['Bombers carried the war into the cities. The models show the machines; the map of the bombing war shows what they did.','Bomber trugen den Krieg in die Städte. Die Modelle zeigen die Maschinen, die Karte des Bombenkriegs zeigt, was sie anrichteten.']},
    {k:['scout'],wall:'#77765a',text:['The first task of aircraft in war was to look. Later they also attacked troops on the ground.','Die erste Aufgabe der Flugzeuge im Krieg war das Beobachten. Später griffen sie auch Truppen am Boden an.']},
    {k:['naval'],wall:'#35586f',text:['Folding wings, strong wheels and a hook: these aircraft started from decks and catapults and had to find their ship again.','Klappflügel, starke Fahrwerke und ein Haken: Diese Flugzeuge starteten von Decks und Katapulten und mussten ihr Schiff wiederfinden.']},
    {k:['special'],wall:'#5c5570',text:['Trials, single pieces and giants. Some changed aviation, others never left the drawing board, and their label says so.','Versuche, Einzelstücke und Riesen. Manche veränderten die Luftfahrt, andere kamen nie über das Reißbrett hinaus, und ihr Schild sagt es.']}
  ],
  airships:[{k:['airship'],wall:'#6b7f8c',text:['Lighter than air and longer than most ships: the rigid airships carried post, passengers and in the First World War bombs, until the fire of the Hindenburg in 1937 ended their time.','Leichter als Luft und länger als die meisten Schiffe: Die starren Luftschiffe trugen Post, Fahrgäste und im Ersten Weltkrieg Bomben, bis der Brand der Hindenburg 1937 ihre Zeit beendete.']}],
  arms:[
    {k:['tank'],to:1918,title:['The first tanks, to 1918','Die ersten Panzer, bis 1918'],wall:'#6b5f45',text:['Tracks and armour were to carry soldiers across trenches and wire. The first ones were slow, hot and often broke down.','Ketten und Panzerung sollten Soldaten über Gräben und Stacheldraht bringen. Die ersten waren langsam, heiß und blieben oft liegen.']},
    {k:['tank'],from:1919,to:1945,title:['Tanks, 1919 to 1945','Panzer, 1919 bis 1945'],wall:'#565b3f',text:['In a few years light vehicles grew into machines of fifty tonnes and more. Here stand the ones that were built by the thousand beside single pieces.','In wenigen Jahren wurden aus leichten Fahrzeugen Maschinen von fünfzig Tonnen und mehr. Hier stehen die zu Tausenden gebauten neben Einzelstücken.']},
    {k:['tank'],from:1946,title:['Tanks from 1946','Panzer ab 1946'],wall:'#4e5a50',text:['The main battle tank united the tasks of the medium and the heavy one.','Der Kampfpanzer vereinte die Aufgaben des mittleren und des schweren Panzers.']},
    {k:['cannon'],to:1499,title:['Siege engines and early guns, to 1499','Belagerungsmaschinen und frühe Geschütze, bis 1499'],wall:'#7d6245',text:['Twisted rope, bent wood and falling weights threw stones and bolts. Then came powder, and with it guns that broke the walls of cities.','Verdrehte Seile, gebogenes Holz und fallende Gewichte schleuderten Steine und Bolzen. Dann kam das Pulver und mit ihm Geschütze, die Stadtmauern brachen.']},
    {k:['cannon'],from:1500,to:1849,title:['Guns, 1500 to 1849','Geschütze, 1500 bis 1849'],wall:'#8b3f35',text:['Cast from bronze or iron, loaded from the muzzle and drawn by horses. Their names tell the weight of the ball.','Aus Bronze oder Eisen gegossen, von vorn geladen und von Pferden gezogen. Ihr Name nennt das Gewicht der Kugel.']},
    {k:['cannon'],from:1850,title:['Guns from 1850','Geschütze ab 1850'],wall:'#4d5358',text:['Rifled barrels, loading from behind and recoil brakes made guns shoot further, faster and more precisely.','Gezogene Rohre, Laden von hinten und Rohrrücklauf ließen Geschütze weiter, schneller und genauer schießen.']}
  ],
  ordnance:[
    {k:['torpedo'],wall:'#3a5a66',text:['A torpedo is a small ship of its own, with an engine, a depth gear and a warhead.','Ein Torpedo ist ein kleines Schiff für sich, mit Antrieb, Tiefenregler und Sprengkopf.']},
    {k:['mine'],wall:'#4f5a4b',text:['Mines wait. Some lay in the sea for decades after the war that laid them.','Minen warten. Manche lagen noch Jahrzehnte nach dem Krieg im Meer, für den sie gelegt wurden.']},
    {k:['bomb'],wall:'#55504a',text:['From small bombs dropped by hand to the largest of the Second World War and the first nuclear weapons.','Von kleinen, von Hand geworfenen Bomben bis zu den größten des Zweiten Weltkriegs und den ersten Kernwaffen.']},
    {k:['rocket'],wall:'#5b4a5e',text:['Rockets were fired long before they could be steered. The V-2, built by forced labourers, was the first to reach space.','Raketen wurden lange verschossen, bevor man sie lenken konnte. Die V2, von Zwangsarbeitern gebaut, erreichte als erste den Weltraum.']},
    {k:['shell'],wall:'#6e5a3a',text:['From the ball of stone to the armour-piercing shell: what the guns in the other halls fired.','Von der Steinkugel bis zur Panzergranate: was die Geschütze der anderen Säle verschossen.']}
  ],
  units:[
    {k:['greek'],wall:'#2f6073',text:['Hoplites, archers and the long pikes of Macedonia. Many of these men brought their own arms.','Hopliten, Bogenschützen und die langen Lanzen Makedoniens. Viele dieser Männer brachten ihre Waffen selbst mit.']},
    {k:['roman'],wall:'#7c2f2a',text:['Citizens at first, later professional soldiers who served for decades and also built roads, camps and bridges.','Zuerst Bürger, später Berufssoldaten, die Jahrzehnte dienten und auch Straßen, Lager und Brücken bauten.']},
    {k:['ancient'],wall:'#8d6a3a',text:['Neighbours, opponents and allies of Greeks and Romans, each with their own way to fight.','Nachbarn, Gegner und Verbündete der Griechen und Römer, jeder mit eigener Kampfweise.']},
    {k:['medieval'],wall:'#4f4a63',text:['Riders in mail, bowmen, pikemen and janissaries, until the musket decided the field.','Reiter im Kettenhemd, Bogenschützen, Pikeniere und Janitscharen, bis die Muskete das Feld bestimmte.']},
    {k:['foot'],wall:'#5e5b48',text:['Bright coats helped to tell friend from foe in the smoke. When rifles reached further, armies began to hide in grey, brown and green.','Bunte Röcke halfen, im Pulverdampf Freund und Feind zu unterscheiden. Als Gewehre weiter trugen, versteckten sich die Armeen in Grau, Braun und Grün.']},
    {k:['horse'],wall:'#6a3d3a',text:['Hussars scouted, dragoons and cuirassiers charged. The horse was as important as its rider.','Husaren klärten auf, Dragoner und Kürassiere attackierten. Das Pferd war so wichtig wie sein Reiter.']}
  ],
  cars:[
    {k:['car'],to:1945,title:['Cars to 1945','Autos bis 1945'],wall:'#6b2f2b',text:['From the three wheels of Carl Benz to the car from the assembly line.','Von den drei Rädern des Carl Benz bis zum Auto vom Fließband.']},
    {k:['car'],from:1946,title:['Cars from 1946','Autos ab 1946'],wall:'#3f5f73',text:['Small cars for everyone, sports cars for a few, and forms that are known at a glance.','Kleine Autos für alle, Sportwagen für wenige und Formen, die man auf den ersten Blick erkennt.']}
  ],
  trains:[
    {k:['steamtrain'],wall:'#3f4a3c',text:['For more than a century steam pulled the trains of the world.','Mehr als ein Jahrhundert lang zog der Dampf die Züge der Welt.']},
    {k:['motortrain'],wall:'#7a5530',text:['Diesel engines needed no water and no hours of heating. Fast railcars showed what they could do.','Dieselmotoren brauchten kein Wasser und kein stundenlanges Anheizen. Schnelle Triebwagen zeigten, was sie konnten.']},
    {k:['electrictrain'],wall:'#35527a',text:['With the current from the wire came power for mountains and, later, speeds beyond 300 km/h.','Mit dem Strom aus der Leitung kam die Kraft für Gebirge und später Tempo über 300 km/h.']}
  ]
}
const holds=(h,s)=>h.k.includes(s.k)&&s.y>=(h.from??-Infinity)&&s.y<=(h.to??Infinity)
/** The hall of a model in the halls of a part. */
export const hallOf=(s,halls)=>halls.find(h=>holds(h,s))

/**
 * Divides the models of a hall. All of them stand on show if they are few, else the best known ones, by fame, each look (alike) only once and with several nations.
 * What is left goes into drawers by nation; nations with few models share the last drawer, which has the key ''.
 */
export function arrangeHall(models,{many=12,fame,alike}){
  const byYear=(a,b)=>a.y-b.y
  if(models.length<=many*1.5)return {shown:models.toSorted(byYear),drawers:[]}
  const seen=new Set(),rank=new Map(models.map(s=>[s,fame(s)])),shown=[]
  const ranked=models.toSorted((a,b)=>rank.get(b)-rank.get(a)),have={}
  // First no more than a third from one nation, then whatever comes next.
  for(const most of [Math.ceil(many/3),many])for(const s of ranked){
    if(shown.length===many)break
    if(seen.has(alike(s))||(have[s.c]||0)>=most)continue
    seen.add(alike(s))
    have[s.c]=(have[s.c]||0)+1
    shown.push(s)
  }
  const out=new Set(shown),nations=new Map
  for(const s of models)if(!out.has(s))nations.set(s.c,[...nations.get(s.c)||[],s])
  const large=[...nations].filter(([,list])=>list.length>7).sort((a,b)=>b[1].length-a[1].length),rest=[...nations].filter(([,list])=>list.length<8).flatMap(([,list])=>list)
  return {shown:shown.sort(byYear),drawers:[...large,...rest.length?[['',rest]]:[]].map(([c,list])=>[c,list.toSorted(byYear)])}
}

// A picture can stand for several hull measurements. Group by the complete
// model definition and kind, keeping the original ships for links and search.
export function shipDesign(s,model){
  return model?JSON.stringify([s.k,model]):s.id
}

/** Group only the ships that passed the filters. Museum periods stay separate. */
export function shipStacks(ships,byHall=false){
  const groups=new Map(),stacks=new Map()
  for(const s of ships)if(s.design){
    const key=byHall?s.design+'|'+(hallOf(s,shipHalls.ships)?.from??''):s.design
    if(!groups.has(key))groups.set(key,[])
    const list=groups.get(key)
    list.push(s)
    stacks.set(s,list)
  }
  return stacks
}
