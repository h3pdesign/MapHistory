import {words} from '../words.js'
import {spars,guessed} from './plan.js'

/** Words of the page on HMS Beagle, always as [English, German]. */
export const proofs={
  plan:['On original plans of the class or of the cabin','In Originalplänen der Klasse oder der Kajüte'],
  record:['Described by FitzRoy or King, or in a table of the Navy','Von FitzRoy oder King beschrieben oder in einer Tabelle der Marine'],
  derived:['Worked out from plans and reports','Aus Plänen und Berichten erschlossen'],
  typical:['Usual for the time, not recorded','Zeitüblich, nicht belegt']
}
const rmg='https://www.rmg.co.uk/collections/objects/rmgc-object-'
export const sources={
  profile:['Inboard profile and decks of the brigs of 235 tons, 1807 (Royal Museums Greenwich, ZAZ5135)','Längsschnitt und Decks der Briggs von 235 Tonnen, 1807 (Royal Museums Greenwich, ZAZ5135)',rmg+'84926'],
  sheer:['Side, waterlines and stern of the class, 23 February 1808 (ZAZ5138)','Seitenriss, Wasserlinien und Heck der Klasse, 23. Februar 1808 (ZAZ5138)',rmg+'84929'],
  body:['Body plan of the class, 1823 (ZAZ5140)','Spantriss der Klasse, 1823 (ZAZ5140)',rmg+'84931'],
  rooms:['Decks with all rooms by name, used at Woolwich in 1817 (ZAZ4855)','Decks mit allen Räumen beim Namen, 1817 in Woolwich benutzt (ZAZ4855)',rmg+'84646'],
  cabin:['Plan of the poop cabin with Darwin’s notes (Cambridge University Library, shown by the Darwin Correspondence Project)','Plan der Poopkajüte mit Darwins Notizen (Cambridge University Library, gezeigt vom Darwin Correspondence Project)','https://www.darwinproject.ac.uk/sites/default/files/beagle_index.html'],
  fitzroy:['Robert FitzRoy, Narrative of the Surveying Voyages, volume 2, 1839, pages 17 to 21, 82 and 125','Robert FitzRoy, Narrative of the Surveying Voyages, Band 2, 1839, Seiten 17 bis 21, 82 und 125','https://archive.org/details/b33288136_0002'],
  king:['Section and upper deck in 1832, from sketches by the midshipman Philip Gidley King (National Library of Medicine)','Schnitt und Oberdeck 1832, nach Skizzen des Seekadetten Philip Gidley King (National Library of Medicine)','https://collections.nlm.nih.gov/catalog/nlm:nlmuid-101592168-img'],
  edye:['John Edye, Calculations relating to the Equipment of Ships, 1832, page 111','John Edye, Calculations relating to the Equipment of Ships, 1832, Seite 111','https://archive.org/details/calculationsrel00edyegoog/page/111/mode/1up'],
  darling:['Lois Darling, HMS Beagle: further research (Darwin Online)','Lois Darling, HMS Beagle: weitere Forschungen (Darwin Online)','https://darwin-online.org.uk/converted/pdf/Darling_HMS_Beagle_A6739.pdf'],
  chancellor:['Gordon Chancellor on the Beagle (Darwin Online)','Gordon Chancellor über die Beagle (Darwin Online)','https://darwin-online.org.uk/converted/Ancillary/2007_ChancellorBeagle_A245.html'],
  life:['H.M.S. Beagle, 1820 to 1870 (American Scientist)','H.M.S. Beagle, 1820 bis 1870 (American Scientist)','https://www.americanscientist.org/article/h-m-s-beagle-1820-1870']
}
export const sheets={
  side:['Side view and rigging','Seitenansicht und Takelage'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],
  top:['Poop, forecastle and boats','Poop, Back und Boote'],upper:['Upper deck with the poop cabin','Oberdeck mit der Poopkajüte'],lower:['Lower deck','Unterdeck'],hold:['Hold','Laderaum'],
  ends:['Stern, lines and bow','Heck, Linienriss und Bug'],fittings:['Fittings enlarged','Ausrüstung vergrößert']
}
export const notes={
  side:['Hull, ports and chains follow the plans of the class. Masts and yards have the sizes the Navy listed for a brig of ten guns. The yards are drawn turned fore and aft, so their true length can be seen.','Rumpf, Pforten und Rüsteisen folgen den Plänen der Klasse. Masten und Rahen haben die Maße, die die Marine für eine Brigg von zehn Geschützen auflistete. Die Rahen sind längs gedreht gezeichnet, damit ihre wahre Länge zu sehen ist.'],
  long:['The ship cut open along the middle. For the voyage the upper deck was raised, and poop and forecastle were built on it. Switch to 1820 to see the bare brig.','Das Schiff, der Länge nach in der Mitte aufgeschnitten. Für die Reise wurde das Oberdeck angehoben, darauf kamen Poop und Back. Schalten Sie auf 1820 um, um die kahle Brigg zu sehen.'],
  cross:['Move the cut along the ship. Right aft it passes through the cabin where Darwin worked and slept.','Verschieben Sie den Schnitt entlang des Schiffes. Ganz achtern führt er durch die Kajüte, in der Darwin arbeitete und schlief.'],
  top:['Seven boats on a ship of 90 feet: two lie one inside the other, two over the quarterdeck, two hang at the sides and one at the stern. In 1820 there was only one open deck.','Sieben Boote auf einem Schiff von 90 Fuß: Zwei liegen ineinander, zwei über dem Achterdeck, zwei hängen an den Seiten und eins am Heck. 1820 gab es nur ein offenes Deck.'],
  upper:['The poop cabin follows its original plan. Guns stand where FitzRoy describes them.','Die Poopkajüte folgt ihrem Originalplan. Die Geschütze stehen, wo FitzRoy sie beschreibt.'],
  lower:['The cabins aft follow the plans of the class. For the voyage the store rooms forward are left out, because King shows mess tables and a sick bay there.','Die Kammern achtern folgen den Plänen der Klasse. Für die Reise fehlen die Lasten im Vorschiff, weil King dort Esstische und ein Lazarett zeigt.'],
  hold:['On the voyage after King’s section, with iron water tanks. In 1820 as was usual, with casks.','Auf der Reise nach Kings Schnitt, mit eisernen Wassertanks. 1820 wie üblich mit Fässern.'],
  ends:['Stern board and frames follow the plans. The windows in the stern ports are assumed.','Heckspiegel und Spanten folgen den Plänen. Die Fenster in den Heckpforten sind angenommen.'],
  fittings:['The cabin is redrawn from its plan. The other pieces are drawn as was usual for the time.','Die Kajüte ist nach ihrem Plan gezeichnet. Die übrigen Teile sind gezeichnet, wie es damals üblich war.']
}
const item=(en,de,a,b)=>({name:[en,de],text:[a,b]})
const own={
  hull:{more:['Launched at Woolwich on 11 May 1820. In 1831 two-inch fir planks, a layer of felt and new copper were put on her bottom.','Am 11. Mai 1820 in Woolwich vom Stapel gelaufen. 1831 erhielt der Boden zwei Zoll dicke Fichtenplanken, eine Lage Filz und neues Kupfer.']},
  poopCabin:item('Poop cabin','Poopkajüte','About ten by eleven feet for three men. At the great table Stokes drew the charts and Darwin sat with his microscope. At night Darwin and the midshipman King slung their hammocks above it. The mizzen mast passes through the room.','Etwa zehn mal elf Fuß für drei Männer. Am großen Tisch zeichnete Stokes die Karten, und Darwin saß dort mit seinem Mikroskop. Nachts hängten Darwin und der Seekadett King ihre Hängematten darüber. Der Besanmast geht durch den Raum.'),
  waterCloset:item('Passage and water closet','Gang und Abort','A narrow space beside the cabin. Lois Darling reads it as the passage to the water closet.','Ein schmaler Raum neben der Kajüte. Lois Darling deutet ihn als Gang zum Abort.'),
  stokesCabin:item('Stokes’s cabin','Kammer von Stokes','John Lort Stokes, mate and assistant surveyor, slept here. The room juts into the poop cabin.','Hier schlief John Lort Stokes, Maat und Vermessungsgehilfe. Der Raum ragt in die Poopkajüte hinein.'),
  chronometers:item('Chronometers','Chronometer','Twenty-two clocks for finding the longitude. They stood in sawdust on two shelves in a small cabin low in the ship, which hardly anyone was allowed to enter. Its exact place is assumed.','Zweiundzwanzig Uhren für die Bestimmung der Länge. Sie standen in Sägemehl auf zwei Borden in einer kleinen Kammer tief im Schiff, die kaum jemand betreten durfte. Ihr genauer Platz ist angenommen.'),
  captainCabin:item('Captain’s cabin','Kajüte des Kapitäns','FitzRoy’s own room. Darwin shared his meals here for almost five years.','FitzRoys eigener Raum. Darwin aß hier fast fünf Jahre lang mit ihm.'),
  captainSkylight:item('Captain’s skylight','Oberlicht des Kapitäns','The only daylight in the captain’s cabin, which has no windows.','Das einzige Tageslicht in der fensterlosen Kajüte des Kapitäns.'),
  gunroomSkylight:item('Gunroom skylight','Oberlicht der Offiziersmesse','FitzRoy calls the skylights large. King shows this one over the officers’ table.','FitzRoy nennt die Oberlichter groß. King zeigt dieses über dem Tisch der Offiziere.'),
  poopSkylight:item('Skylight of the poop cabin','Oberlicht der Poopkajüte','It lit the chart table.','Es beleuchtete den Kartentisch.'),
  gunroom:item('Gunroom','Offiziersmesse','Mess room on the plan of the class. Lieutenants, master, surgeon and purser ate here. Its floor lies ten inches lower than the rest of the deck.','Im Plan der Klasse „Mess Room“. Hier aßen Leutnants, Steuermann, Arzt und Zahlmeister. Der Boden liegt zehn Zoll tiefer als das übrige Deck.'),
  master:item('Master','Steuermann','On the voyage Edward Main Chaffers.','Auf der Reise Edward Main Chaffers.'),
  surgeonCabin:item('Surgeon','Schiffsarzt','On the voyage first Robert McCormick, from April 1832 Benjamin Bynoe.','Auf der Reise zuerst Robert McCormick, ab April 1832 Benjamin Bynoe.'),
  purser:item('Purser','Zahlmeister','On the voyage George Rowlett. He died at sea in June 1834.','Auf der Reise George Rowlett. Er starb im Juni 1834 auf See.'),
  firstLieutenant:item('First lieutenant','Erster Leutnant','On the voyage John Clements Wickham, who grumbled about the mess Darwin made on deck.','Auf der Reise John Clements Wickham, der über Darwins Unordnung an Deck schimpfte.'),
  secondLieutenant:item('Second lieutenant','Zweiter Leutnant','On the voyage Bartholomew James Sulivan.','Auf der Reise Bartholomew James Sulivan.'),
  midshipmen:item('Midshipmen’s berth','Messe der Seekadetten','The plan names it so. King shows it just abaft the main mast.','So nennt sie der Plan. King zeigt sie dicht hinter dem Großmast.'),
  dispensary:item('Dispensary','Apotheke','Named on the plan of the class.','Im Plan der Klasse so benannt.'),
  boatswain:item('Boatswain','Bootsmann','Named on the plan used at Woolwich.','In dem in Woolwich benutzten Plan so benannt.'),
  gunner:item('Gunner','Stückmeister','Named on the plan used at Woolwich.','In dem in Woolwich benutzten Plan so benannt.'),
  steward:item('Captain’s steward','Steward des Kapitäns','Named on the plan used at Woolwich.','In dem in Woolwich benutzten Plan so benannt.'),
  carpenterCabin:item('Carpenter','Zimmermann','On the voyage the carpenter was Jonathan May, who built boats and rebuilt a schooner.','Auf der Reise war Jonathan May Zimmermann, der Boote baute und einen Schoner erneuerte.'),
  boatswainBin:item('Boatswain’s store bin','Verschlag des Bootsmanns','Ropes and blocks at hand along the side.','Tauwerk und Blöcke griffbereit an der Bordwand.'),
  carpenterBin:item('Carpenter’s store bin','Verschlag des Zimmermanns','Tools and nails at hand along the side.','Werkzeug und Nägel griffbereit an der Bordwand.'),
  gunnerBin:item('Gunner’s store bin','Verschlag des Stückmeisters','Equipment for the guns.','Zubehör für die Geschütze.'),
  boatswainCabin:item('Boatswain’s cabin','Kammer des Bootsmanns','On the older plan the boatswain slept here beside the galley.','Im älteren Plan schlief der Bootsmann hier neben der Kombüse.'),
  carpenterFore:item('Carpenter’s cabin','Kammer des Zimmermanns','On the older plan the carpenter slept here.','Im älteren Plan schlief der Zimmermann hier.'),
  boatswainStore:item('Boatswain’s store room','Last des Bootsmanns','Reached through a scuttle beside the fore mast.','Durch eine Luke neben dem Fockmast zu erreichen.'),
  carpenterStore:item('Carpenter’s store room','Last des Zimmermanns','Reached through a scuttle beside the fore mast.','Durch eine Luke neben dem Fockmast zu erreichen.'),
  gunnerStore:item('Gunner’s store room','Last des Stückmeisters','A note on the plan says: no stores before this bulkhead.','Eine Notiz im Plan sagt: keine Vorräte vor diesem Schott.'),
  sailRoom:item('Sail room','Segelkoje','A low bin in the middle of the deck. The crew slept around it.','Ein niedriger Verschlag mitten im Deck. Die Mannschaft schlief ringsum.'),
  pantry:item('Pantry','Anrichte','Named on the plan of the class.','Im Plan der Klasse so benannt.'),
  breadRoom:item('Bread room','Brotkammer','Ship’s biscuit in the narrow end of the ship.','Schiffszwieback im schmalen Ende des Schiffes.'),
  captainStore:item('Captain’s store room','Last des Kapitäns','King’s section shows it behind the captain’s cabin.','Kings Schnitt zeigt sie hinter der Kajüte des Kapitäns.'),
  slops:item('Gunroom stores and clothes','Vorräte und Kleiderkammer','Stores of the officers, and clothes sold to the crew.','Vorräte der Offiziere und Kleidung, die an die Mannschaft verkauft wurde.'),
  chainLocker:item('Sails and chain cable','Segel und Ankerkette','King puts spare sails above and the chain below.','King setzt die Ersatzsegel nach oben und die Kette nach unten.'),
  sickBay:item('Sick bay','Lazarett','Lockers and hammocks in the bow, as King shows it.','Bankkisten und Hängematten im Bug, wie King es zeigt.'),
  sixPounders:item('Brass six-pounders','Sechspfünder aus Messing','Two stood forward, two aft. All large guns were of brass, and FitzRoy thought that this was one reason why the compasses hardly erred.','Zwei standen vorn, zwei achtern. Alle großen Geschütze waren aus Messing. FitzRoy sah darin einen Grund, warum die Kompasse kaum abwichen.'),
  ninePounders:item('Brass nine-pounders','Neunpfünder aus Messing','The heaviest guns on the voyage, abaft the main mast.','Die schwersten Geschütze der Reise, hinter dem Großmast.'),
  shutPorts:item('Empty ports','Leere Pforten','On a surveying voyage most of the guns stayed ashore. In the storm of 13 January 1833 the ship shook the sea off through her ports.','Auf der Vermessungsfahrt blieben die meisten Geschütze an Land. Im Sturm vom 13. Januar 1833 schüttelte das Schiff die See durch die Pforten ab.'),
  carronades:item('Carronades','Karronaden','Eight short eighteen-pounders were the main armament of the class.','Acht kurze Achtzehnpfünder waren die Hauptbewaffnung der Klasse.'),
  longSixes:item('Long six-pounders','Lange Sechspfünder','Two long guns forward to fire at a ship that was chased.','Zwei lange Geschütze vorn, um auf ein verfolgtes Schiff zu schießen.'),
  boatGun:item('Boat carronade','Bootskarronade','A small six-pounder on the forecastle that could be put into a boat.','Ein kleiner Sechspfünder auf der Back, der auch in ein Boot gesetzt werden konnte.'),
  whaleboats:item('Whaleboats','Walboote','Two of 28 feet lay on beams over the quarterdeck, two of 25 feet hung at the sides. The coast was surveyed from such boats. One was torn away by the sea on 13 January 1833.','Zwei von 28 Fuß lagen auf Balken über dem Achterdeck, zwei von 25 Fuß hingen an den Seiten. Aus solchen Booten wurde die Küste vermessen. Eins riss die See am 13. Januar 1833 fort.'),
  jollyBoat:item('Dinghy','Jolle','The smallest boat, carried across the stern.','Das kleinste Boot, quer am Heck getragen.'),
  boats:{text:['The yawl with the cutter inside it, as low on the deck as possible.','Die Yawl mit dem Kutter darin, so tief wie möglich an Deck.']},
  spareSpars:item('Spare spars','Ersatzspieren','FitzRoy: the booms lay close to the bulwark on each side of the waist.','FitzRoy: Die Spieren lagen dicht am Schanzkleid zu beiden Seiten der Kuhl.'),
  compass:item('Azimuth compass','Peilkompass','High on the poop. FitzRoy had the ship swung round to test how far her iron drew the needle. It was less than one degree.','Hoch auf der Poop. FitzRoy ließ das Schiff im Kreis drehen, um zu prüfen, wie stark sein Eisen die Nadel ablenkt. Es war weniger als ein Grad.'),
  poopLadders:item('Ladders and flag lockers','Leitern und Flaggenkisten','Two short ladders to the poop, with chests for the signal flags beside them.','Zwei kurze Leitern zur Poop, daneben Kisten für die Signalflaggen.'),
  companion:item('Companion','Niedergang','A hood over the stairs to the officers’ cabins.','Ein Häuschen über der Treppe zu den Kammern der Offiziere.'),
  sternPorts:item('Stern ports','Heckpforten','Two openings for guns in the stern board. On the voyage bookcases stood in front of them.','Zwei Öffnungen für Geschütze im Heckspiegel. Auf der Reise standen Bücherschränke davor.'),
  breadScuttle:item('Scuttle to the bread room','Luke zur Brotkammer','Named on the plan of the class.','Im Plan der Klasse so benannt.'),
  galleyGrating:item('Grating over the galley','Gräting über der Kombüse','It let heat and smoke out.','Sie ließ Hitze und Rauch hinaus.'),
  galley:{more:['On the voyage it was one of Frazer’s stoves with an oven. Where it stood is disputed.','Auf der Reise war es ein Herd von Frazer mit Backofen. Wo er stand, ist umstritten.']},
  windlass:{text:['A patent windlass took the place of the capstan in 1831.','Ein Patent-Ankerspill ersetzte 1831 das stehende Gangspill.']},
  capstan:{more:['Replaced by a windlass in 1831.','1831 durch ein liegendes Ankerspill ersetzt.']},
  flushDeck:item('Upper deck as built','Oberdeck wie gebaut','One open deck without any house on it. In bad weather it was often under water, which gave these brigs a bad name.','Ein offenes Deck ohne jeden Aufbau. Bei schlechtem Wetter stand es oft unter Wasser, was diesen Briggs einen schlechten Ruf eintrug.'),
  upperDeck:{more:['In 1831 FitzRoy had it raised by eight inches aft and twelve forward. The ship lay better in the sea, and below it men could almost stand.','1831 ließ FitzRoy es achtern um acht, vorn um zwölf Zoll anheben. Das Schiff lag besser in der See, und darunter konnte man fast stehen.']},
  lowerDeck:item('Lower deck','Unterdeck','Only about five feet high as built. More than seventy people lived on it.','Wie gebaut nur etwa fünf Fuß hoch. Mehr als siebzig Menschen lebten darauf.'),
  forecastle:item('Forecastle','Back','A short deck over the bow, added for the surveying voyages. Anchor gear and windlass stood dry beneath it.','Ein kurzes Deck über dem Bug, für die Vermessungsfahrten ergänzt. Darunter stand das Ankerspill im Trockenen.'),
  poop:{text:['A short deck over the poop cabin and the wheel, added for the surveying voyages.','Ein kurzes Deck über Poopkajüte und Steuerrad, für die Vermessungsfahrten ergänzt.']},
  hold:{text:['On the voyage iron tanks for water, with beef and pork in casks above them.','Auf der Reise eiserne Tanks für Wasser, darüber Rind- und Schweinefleisch in Fässern.']},
  mizzenMast:{text:['Added for the first surveying voyage. It made the brig a bark, which is easier to handle with few men. Its size is an estimate.','Für die erste Vermessungsfahrt ergänzt. Er machte aus der Brigg eine Bark, die sich mit wenigen Leuten leichter führen lässt. Seine Größe ist geschätzt.']},
  gaff:item('Gaff and boom','Gaffel und Baum','They spread the sail aft. As a brig she had it on the main mast, as a bark on the mizzen.','Sie spannen das hintere Segel. Als Brigg trug sie es am Großmast, als Bark am Besanmast.'),
  figurehead:{text:['King drew the head of a beagle. Other pictures of the ship show none, and the plan of the class has a plain scroll, drawn here for 1820.','King zeichnete den Kopf eines Beagles. Andere Bilder des Schiffes zeigen keinen, und der Plan der Klasse hat eine schlichte Volute, hier für 1820 gezeichnet.']},
  ensign:{name:['White ensign','Weiße Flagge'],text:['One of the three flags of the Navy. Which one she flew is assumed.','Eine der drei Flaggen der Marine. Welche sie führte, ist angenommen.']}
}
const sure={
  plan:{profile:'flushDeck lowerDeck breadScuttle galleyGrating mainHatch foreHatch ladder capstan handPumps bitts bell keelson pantry gunroom master surgeonCabin purser firstLieutenant secondLieutenant well breadRoom steps',
    sheer:'hull wales stem keel rudder head hawse cathead mainShrouds foreShrouds sternPorts',body:'bodyPlan bowView sternBody',
    rooms:'midshipmen dispensary boatswain gunner steward carpenterCabin boatswainBin carpenterBin gunnerBin boatswainCabin carpenterFore boatswainStore carpenterStore gunnerStore sailRoom',cabin:'poopCabin tiller'},
  record:{fitzroy:'chronometers sixPounders ninePounders boatGun whaleboats jollyBoat boats spareSpars windlass compass captainCabin galley',king:'captainStore slops chainLocker sickBay hold coal spiritRoom magazine captainSkylight gunroomSkylight poopSkylight poopLadders poop forecastle mess figurehead',
    edye:'mainMast foreMast bowsprit mainYard foreYard mainTopYard foreTopYard mainGallantYard foreGallantYard spritsailYard',life:'carronades longSixes',darling:'waterCloset stokesCabin'},
  derived:{fitzroy:'upperDeck shutPorts wheel','king darling':'mizzenMast mizzenShrouds gaff companion',chancellor:'rail'}
}
/** Ids that are named above but stand on no sheet. */
export const unused=drawn=>[...Object.keys(own),...Object.values(sure).flatMap(o=>Object.values(o).join(' ').split(' '))].filter(id=>!drawn.includes(id))
export const partsOf=(drawn,cuts)=>words(drawn,{...sure,own,spars:{...spars,mizzen:guessed.mizzen},cuts})
export const story=[
  ['1820',['Launched at Woolwich','Stapellauf in Woolwich'],['On 11 May, as one of more than a hundred brigs of ten guns. There was no war for her, and she lay idle for five years.','Am 11. Mai, als eine von über hundert Briggs mit zehn Geschützen. Einen Krieg gab es für sie nicht, sie lag fünf Jahre still.']],
  ['1826',['First voyage','Erste Reise'],['With a third mast she went to survey the coasts of Patagonia and Tierra del Fuego. Her captain Pringle Stokes took his life there in 1828. Robert FitzRoy brought the ship home in 1830.','Mit einem dritten Mast ging sie an die Vermessung der Küsten Patagoniens und Feuerlands. Ihr Kapitän Pringle Stokes nahm sich dort 1828 das Leben. Robert FitzRoy brachte das Schiff 1830 heim.']],
  ['1831',['With Darwin on board','Mit Darwin an Bord'],['She left Devonport on 27 December with 74 people. Among them were the 22-year-old Charles Darwin and three Fuegians who were going home.','Am 27. Dezember verließ sie Devonport mit 74 Menschen. Darunter waren der 22-jährige Charles Darwin und drei Feuerländer auf dem Weg nach Hause.']],
  ['1833',['Nearly lost','Fast verloren'],['On 13 January near Cape Horn three huge waves laid her on her side. She rose again and lost only a boat.','Am 13. Januar nahe Kap Hoorn warfen drei riesige Wellen sie auf die Seite. Sie richtete sich wieder auf und verlor nur ein Boot.']],
  ['1836',['Home again','Wieder daheim'],['On 2 October she reached Falmouth, after South America, the Galápagos, Tahiti, Australia and the Cape. Darwin’s notes from the voyage became the ground of his theory of evolution.','Am 2. Oktober erreichte sie Falmouth, nach Südamerika, den Galápagosinseln, Tahiti, Australien und dem Kap. Darwins Aufzeichnungen wurden zur Grundlage seiner Evolutionstheorie.']],
  ['1837',['Third voyage','Dritte Reise'],['Until 1843 she surveyed the coasts of Australia under Wickham and Stokes.','Bis 1843 vermaß sie unter Wickham und Stokes die Küsten Australiens.']],
  ['1870',['Sold','Verkauft'],['From 1845 she lay near Paglesham in Essex as a watch vessel against smugglers. In 1870 she was sold for 525 pounds. What became of her after that is not certain.','Ab 1845 lag sie bei Paglesham in Essex als Wachschiff gegen Schmuggler. 1870 wurde sie für 525 Pfund verkauft. Was danach mit ihr geschah, ist nicht sicher.']]
]
export const doubts=[
  ['No plan is known that shows the Beagle herself. The hull follows the plans of her class. One of them was used at Woolwich, where she was built.','Ein Plan der Beagle selbst ist nicht bekannt. Der Rumpf folgt den Plänen ihrer Klasse. Einer davon wurde in Woolwich benutzt, wo sie gebaut wurde.'],
  ['The plans were measured from pictures 1280 points wide. A line can be off by one to two inches.','Gemessen wurde an Bildern von 1280 Punkten Breite. Eine Linie kann um drei bis fünf Zentimeter abweichen.'],
  ['King drew his section from memory many years later, and its proportions are wrong. Only the order of rooms and fittings is taken from it.','King zeichnete seinen Schnitt viele Jahre später aus dem Gedächtnis, und die Proportionen stimmen nicht. Nur die Reihenfolge von Räumen und Ausrüstung ist daraus übernommen.'],
  ['Heights of poop, forecastle and bulwark, the size of mizzen mast and spanker, and the arrangement of the lower deck on the voyage are estimates.','Die Höhen von Poop, Back und Schanzkleid, die Größe von Besanmast und Besansegel und die Einteilung des Unterdecks auf der Reise sind geschätzt.'],
  ['FitzRoy also carried large trysails between the masts. They are not drawn, because they would hide the square sails.','FitzRoy führte auch große Gaffelsegel zwischen den Masten. Sie sind nicht gezeichnet, weil sie die Rahsegel verdecken würden.'],
  ['The narrow white band is seen in pictures of the ship. All other colours, the furniture outside the poop cabin and the contents of the rooms are assumed.','Den schmalen weißen Streifen zeigen Bilder des Schiffes. Alle anderen Farben, die Möbel außerhalb der Poopkajüte und der Inhalt der Räume sind angenommen.']
]
