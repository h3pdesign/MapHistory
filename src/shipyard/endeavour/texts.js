import {words} from '../words.js'
import {spars} from './plan.js'

/** Words of the page on Cook's Endeavour, always as [English, German]. */
export const proofs={
  plan:['On the original draughts of 1768 and 1771','In den Originalrissen von 1768 und 1771'],
  record:['Written in Cook’s journal or in official papers','In Cooks Tagebuch oder in Akten genannt'],
  derived:['Worked out from the draughts','Aus den Rissen erschlossen'],
  typical:['Usual for the time, not recorded','Zeitüblich, nicht belegt']
}
const rmg='https://www.rmg.co.uk/collections/objects/rmgc-object-'
export const sources={
  fitted:['Profile and lines, April 1768 (Royal Museums Greenwich, ZAZ7844)','Seitenriss und Linien, April 1768 (Royal Museums Greenwich, ZAZ7844)',rmg+'244405'],
  lines:['The Draught of His Majesty’s Bark Endeavour, about 1768 (ZAZ6588)','The Draught of His Majesty’s Bark Endeavour, um 1768 (ZAZ6588)',rmg+'86379'],
  decks:['All decks as fitted at Deptford, July 1768 (ZAZ6593)','Alle Decks, wie in Deptford ausgerüstet, Juli 1768 (ZAZ6593)',rmg+'86384'],
  later:['All decks and a table of masts and yards, Woolwich, 16 October 1771 (ZAZ6594)','Alle Decks und Tabelle der Masten und Rahen, Woolwich, 16. Oktober 1771 (ZAZ6594)',rmg+'86385'],
  journal:['James Cook, journal of the first voyage, edited by W. J. L. Wharton, 1893','James Cook, Tagebuch der ersten Reise, herausgegeben von W. J. L. Wharton, 1893','https://www.gutenberg.org/ebooks/8106'],
  tracing:['Australian National Maritime Museum, Tracing Endeavour','Australian National Maritime Museum, Tracing Endeavour','https://www.sea.museum/maritime-archaeology/tracing-endeavour'],
  wreck:['Australian National Maritime Museum on the wreck in Newport, 2025','Australian National Maritime Museum über das Wrack in Newport, 2025','https://www.sea.museum/article/australian-national-maritime-museum-releases-final-report-on-endeavourlord-sandwich']
}
export const sheets={
  side:['Side view and rigging','Seitenansicht und Takelage'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],
  quarter:['Upper deck','Oberdeck'],fall:['Cabin deck','Kajütdeck'],lower:['Lower deck','Unterdeck'],hold:['Hold','Laderaum'],
  ends:['Stern, lines and bow','Heck, Linienriss und Bug'],fittings:['Fittings enlarged','Ausrüstung vergrößert']
}
export const notes={
  side:['Hull, rails, chains and swivel posts follow the draught of 1768. Masts and yards have the lengths written down at Woolwich in 1771. The yards are drawn turned fore and aft, so their true length can be seen.','Rumpf, Relings, Rüsteisen und Drehbassenpfosten folgen dem Riss von 1768. Masten und Rahen haben die Längen, die 1771 in Woolwich notiert wurden. Die Rahen sind längs gedreht gezeichnet, damit ihre wahre Länge zu sehen ist.'],
  long:['The ship cut open along the middle. The low decks fore and aft are the “falls” built in for the voyage.','Das Schiff, der Länge nach in der Mitte aufgeschnitten. Die niedrigen Decks vorn und achtern sind die für die Reise eingebauten „falls“.'],
  cross:['Move the cut along the ship. The flat, full bottom of a collier let her stand upright on a beach.','Verschieben Sie den Schnitt entlang des Schiffes. Mit dem flachen, vollen Boden eines Kohlenschiffs konnte sie aufrecht am Strand stehen.'],
  quarter:['After the plan of July 1768. Boats and the places of the guns are filled in.','Nach dem Plan vom Juli 1768. Boote und Plätze der Geschütze sind ergänzt.'],
  fall:['Every cabin as named on the plans. Switch to 1771 to see it after Banks and his people had left.','Jede Kammer, wie in den Plänen benannt. Schalten Sie auf 1771, um das Deck nach dem Auszug von Banks und seinen Leuten zu sehen.'],
  lower:['Every cabin and store as named on the plans of 1768 and 1771. Hammocks are filled in.','Jede Kammer und Last, wie in den Plänen von 1768 und 1771 benannt. Hängematten sind ergänzt.'],
  hold:['The platforms, magazine and pump well stand on the plan. The bread room and the fish room lie under the hatches that carry these names. Casks and coal are filled in.','Plattformen, Pulverkammer und Pumpensod stehen im Plan. Brotkammer und Fischkammer liegen unter den Luken, die diese Namen tragen. Fässer und Kohlen sind ergänzt.'],
  ends:['No draught shows the stern from behind. Its outline comes from the deck plans, windows and carvings are assumed.','Kein Riss zeigt das Heck von hinten. Sein Umriss stammt aus den Decksplänen, Fenster und Schnitzwerk sind angenommen.'],
  fittings:['The badge is redrawn from the side view of 1768. The other pieces are drawn as was usual for the time.','Die Seitentasche ist nach der Seitenansicht von 1768 gezeichnet. Die übrigen Teile sind gezeichnet, wie es damals üblich war.']
}
const cabin=(en,de,a,b)=>({name:[en,de],text:[a,b]})
const own={
  hull:{more:['Built at Whitby in 1764 to carry coal, strong, roomy and flat below. Cook had learned his trade on such ships.','1764 in Whitby für den Kohlentransport gebaut, stark, geräumig und unten flach. Auf solchen Schiffen hatte Cook sein Handwerk gelernt.']},
  gallery:cabin('Badge on the quarter','Seitentasche','A carved frame round one window. A collier had no real quarter gallery.','Ein geschnitzter Rahmen um ein Fenster. Eine richtige Seitengalerie hatte ein Kohlenschiff nicht.'),
  swivels:cabin('Swivel guns','Drehbassen','Small guns that turn on posts. Cook sailed with twelve, and the draught shows six posts on this side.','Kleine Geschütze, drehbar auf Pfosten. Cook fuhr mit zwölf, und der Riss zeigt sechs Pfosten auf dieser Seite.'),
  scuttles:cabin('Air scuttles','Luftpforten','Small shutters in the side that gave light and air to the cabins below.','Kleine Klappen in der Bordwand, die den Kammern darunter Licht und Luft gaben.'),
  timberPorts:cabin('Stern ports','Heckpforten','Two closed openings low in the stern stand on the plan of the lower deck. Through such ports ships took in long timber.','Zwei verschlossene Öffnungen tief im Heck stehen im Plan des Unterdecks. Durch solche Pforten nahmen Schiffe langes Holz an Bord.'),
  rail:{name:['Open rails','Offene Reling'],text:['Rails on posts instead of a closed bulwark. Nettings or cloth could be stretched along them.','Handläufe auf Stützen statt eines geschlossenen Schanzkleids. An ihnen ließen sich Netze oder Tuch spannen.']},
  waistGuns:cabin('Four-pounders amidships','Vierpfünder mittschiffs','Cook had ten carriage guns. In June 1770 guns went overboard to lift the ship off the Great Barrier Reef. Their places and the calibre are assumed.','Cook hatte zehn Geschütze auf Lafetten. Im Juni 1770 gingen Geschütze über Bord, um das Schiff vom Großen Barriereriff zu heben. Ihre Plätze und das Kaliber sind angenommen.'),
  quarterGuns:{name:['Four-pounders on the quarterdeck','Vierpfünder auf dem Achterdeck'],text:['Part of the ten carriage guns. Their places are assumed.','Ein Teil der zehn Geschütze. Ihre Plätze sind angenommen.']},
  marks:{more:['Leaving Madeira on 19 September 1768 she drew 14 feet 8 inches forward and 15 feet 1 inch aft. The waterline here follows that.','Beim Verlassen Madeiras am 19. September 1768 lag sie vorn 14 Fuß 8 Zoll und achtern 15 Fuß 1 Zoll tief. Danach ist die Wasserlinie gezeichnet.']},
  greatCabin:{text:['Shared by Cook and Joseph Banks. Here maps were drawn, and plants and animals were described and sketched.','Cook und Joseph Banks teilten sie sich. Hier wurden Karten gezeichnet und Pflanzen und Tiere beschrieben und skizziert.']},
  captainBed:cabin('Captain’s bed place','Schlafkammer des Kapitäns','Cook’s small sleeping cabin on the port side.','Cooks kleine Schlafkammer an Backbord.'),
  banks:cabin('Mr Banks’s bed place','Schlafkammer von Mr Banks','For the naturalist Joseph Banks, who paid for his own company on board.','Für den Naturforscher Joseph Banks, der seine Begleiter an Bord selbst bezahlte.'),
  green:cabin('Mr Green’s cabin','Kammer von Mr Green','For Charles Green, the astronomer who was to observe the passage of Venus at Tahiti in 1769.','Für Charles Green, den Astronomen, der 1769 auf Tahiti den Durchgang der Venus beobachten sollte.'),
  draughtsmen:cabin('Draughtsmen’s cabins','Kammern der Zeichner','For the artists who came with Banks. Two cabins bear this name.','Für die Zeichner, die mit Banks kamen. Zwei Kammern tragen diesen Namen.'),
  assistants:cabin('Draughtsmen and assistants to Mr Banks','Zeichner und Gehilfen von Mr Banks','The plan gives this cabin to two groups of Banks’s people together.','Der Plan gibt diese Kammer zwei Gruppen von Banks’ Leuten gemeinsam.'),
  steerage:{name:['Lobby','Vorraum'],text:['The small room between the cabins, in front of the great cabin.','Der kleine Raum zwischen den Kammern, vor der großen Kajüte.']},
  pantry:cabin('Pantries','Anrichten','Crockery and food for the cabin table.','Geschirr und Speisen für die Kajüte.'),
  captainCabin:{more:['So named on the plan of 1771.','So im Plan von 1771 benannt.']},
  bedPlace:{text:['A small cabin with a hanging cot, beside the captain’s cabin of 1771.','Eine kleine Kammer mit hängender Koje, neben der Kajüte des Kapitäns von 1771.']},
  lieutenant:cabin('First lieutenant','Erster Leutnant','Officers slept on the lower deck, because the scientists had the better cabins above.','Die Offiziere schliefen im Unterdeck, weil die Gelehrten die besseren Kammern darüber hatten.'),
  secondLieutenant:cabin('Second lieutenant','Zweiter Leutnant','A cabin of little more than six feet by eight.','Eine Kammer von kaum mehr als zwei mal zweieinhalb Metern.'),
  master:cabin('Master','Steuermann','He was responsible for navigation. In 1771 he moved up to the cabin deck.','Er war für die Navigation verantwortlich. 1771 zog er ins Kajütdeck um.'),
  surgeonCabin:cabin('Surgeon','Schiffsarzt','He kept watch over the food against scurvy. In 1771 his cabin lay one deck higher.','Er achtete auf die Kost gegen den Skorbut. 1771 lag seine Kammer ein Deck höher.'),
  gunnerCabin:cabin('Gunner','Stückmeister','He looked after guns and powder.','Er war für Geschütze und Pulver zuständig.'),
  clerk:cabin('Captain’s clerk','Schreiber des Kapitäns','He kept the books and copied letters and journals.','Er führte die Bücher und schrieb Briefe und Tagebücher ab.'),
  mateCabin:cabin('Mate','Steuermannsmaat','A cabin of 1771, where Mr Green’s neighbours had slept before.','Eine Kammer von 1771, wo zuvor Mr Greens Nachbarn geschlafen hatten.'),
  boatswainCabin:cabin('Boatswain’s cabin','Kammer des Bootsmanns','He was responsible for rigging, sails and boats.','Er war für Takelage, Segel und Boote verantwortlich.'),
  boatswainStore:cabin('Boatswain’s store room','Last des Bootsmanns','Ropes, blocks and tar.','Tauwerk, Blöcke und Teer.'),
  carpenterCabin:cabin('Carpenter’s cabin','Kammer des Zimmermanns','The carpenters repaired the bottom on the Endeavour River in 1770.','Die Zimmerleute flickten 1770 am Endeavour River den Boden.'),
  carpenterStore:cabin('Carpenter’s store room','Last des Zimmermanns','Tools, nails and spare timber.','Werkzeug, Nägel und Ersatzholz.'),
  cookCabin:cabin('Cook’s cabin','Kammer des Smutjes','For the ship’s cook, on the plan of 1771.','Für den Schiffskoch, im Plan von 1771.'),
  gunnerStore:cabin('Gunner’s stores','Last des Stückmeisters','Tools and equipment for the guns, close to the magazine.','Werkzeug und Zubehör für die Geschütze, nahe der Pulverkammer.'),
  passage:cabin('Passage to the magazine','Gang zur Pulverkammer','The only way to the powder, closed off from the stores beside it.','Der einzige Weg zum Pulver, abgetrennt von den Lasten daneben.'),
  sailRoom:cabin('Sail rooms','Segelkojen','Spare sails. The plan of 1768 names two of these rooms.','Ersatzsegel. Der Plan von 1768 nennt zwei solche Räume.'),
  stewardRoom:cabin('Steward’s room','Raum des Stewards','Provisions were weighed and handed out here.','Hier wurde der Proviant gewogen und ausgegeben.'),
  slops:cabin('Slop room','Kleiderkammer','“Slops” were ready-made clothes sold to the crew.','„Slops“ hieß die fertige Kleidung, die an die Mannschaft verkauft wurde.'),
  captainStore:cabin('Captain’s store room','Last des Kapitäns','Stores for the cabin table.','Vorräte für den Tisch der Kajüte.'),
  breadHatch:cabin('Hatch to the bread room','Luke zur Brotkammer','A small opening in the floor between the officers’ cabins.','Eine kleine Öffnung im Boden zwischen den Kammern der Offiziere.'),
  afterFall:cabin('After fall','Hinteres Zwischendeck','A deck set in for the voyage, with a cabin on every side. The word on the plans means a deck that lies a step lower.','Ein für die Reise eingezogenes Deck mit Kammern an allen Seiten. Das Wort „fall“ in den Plänen meint ein Deck, das eine Stufe tiefer liegt.'),
  foreFall:cabin('Foremost fall','Vorderes Zwischendeck','A low deck in the bow, so low that nobody could stand upright.','Ein niedriges Deck im Bug, so niedrig, dass niemand aufrecht stehen konnte.'),
  lowerDeck:cabin('Lower deck','Unterdeck','The crew lived amidships between the officers aft and the store rooms forward.','Mittschiffs lebte die Mannschaft, zwischen den Offizieren achtern und den Lasten vorn.'),
  platform:cabin('After platform','Hintere Plattform','A short floor in the hold for provisions.','Ein kurzer Boden im Laderaum für den Proviant.'),
  forePlatform:cabin('Fore platform','Vordere Plattform','Carries the magazine, low in the ship.','Trägt die Pulverkammer, tief im Schiff.'),
  upperDeck:{name:['Main deck','Hauptdeck'],text:['The open middle of the ship with the great hatch. The boats lay above it.','Die offene Mitte des Schiffes mit der Großluke. Darüber lagen die Boote.']},
  handPumps:cabin('Ship’s pumps','Schiffspumpen','Four bored elm trunks round the main mast. On the reef in June 1770 the fourth would not work, and three kept the ship afloat.','Vier durchbohrte Ulmenstämme um den Großmast. Auf dem Riff im Juni 1770 versagte die vierte, drei hielten das Schiff über Wasser.'),
  topsailBitts:cabin('Bitts at the masts','Betinge an den Masten','Posts with a cross beam to which the ropes of the sails were made fast.','Pfosten mit Querbalken, an denen die Taue der Segel belegt wurden.'),
  windlass:{more:['With windlass and capstan together the crew hauled the ship off the reef.','Mit Spill und Gangspill zusammen zog die Mannschaft das Schiff vom Riff.']},
  tiller:{more:['Here it moved above the quarterdeck. The plan of 1771 shows its arc.','Hier bewegte sie sich über dem Achterdeck. Der Plan von 1771 zeigt ihren Bogen.']},
  mizzenMast:{text:['The aftermost mast. It stands on the lower deck, and its topmast is one long pole.','Der hinterste Mast. Er steht auf dem Unterdeck, und seine Stenge ist eine einzige lange Spiere.']},
  ensign:{name:['Red ensign','Rote Flagge'],text:['Flown by many of the king’s ships. Which colour the Endeavour carried is not recorded here.','Von vielen Schiffen des Königs geführt. Welche Farbe die Endeavour trug, ist hier nicht belegt.']},
  sternWindows:{text:['Windows of the great cabin. Their number and the carving are assumed.','Fenster der großen Kajüte. Zahl und Schnitzwerk sind angenommen.']},
  boats:{more:['Cook writes of a longboat, a pinnace and a yawl.','Cook schreibt von Langboot, Pinasse und Jolle.']}
}
const sure={
  plan:{fitted:'hull wales stem keel rudder gallery swivels scuttles rail mainShrouds foreShrouds mizzenShrouds cathead hawse lowerDeck afterFall foreFall quarterDeck upperDeck forecastle keelson',lines:'bodyPlan',
    decks:'greatCabin captainBed banks green draughtsmen assistants steerage pantry lieutenant secondLieutenant master surgeonCabin gunnerCabin clerk boatswainCabin boatswainStore carpenterCabin carpenterStore gunnerStore passage sailRoom stewardRoom slops captainStore breadHatch platform forePlatform magazine lightRoom well handPumps topsailBitts windlass wheel capstan companion mainHatch foreHatch ladder timberPorts galley',
    later:'captainCabin bedPlace mateCabin cookCabin mainMast foreMast mizzenMast bowsprit mainYard mainTopYard mainGallantYard foreYard foreTopYard foreGallantYard crossjack mizzenTopYard gaff spritsailYard tiller'},
  record:{journal:'waistGuns quarterGuns marks boats jib'},
  derived:{decks:'breadRoom fishRoom shotLocker',lines:'bowView sternBody',later:'mainCourse mainTopsail mainGallantSail foreCourse foreTopsail foreGallantSail mizzenTopsail mizzenSail'}
}
/** Ids that are named above but stand on no sheet. */
export const unused=drawn=>[...Object.keys(own),...Object.values(sure).flatMap(o=>Object.values(o).join(' ').split(' '))].filter(id=>!drawn.includes(id))
export const partsOf=(drawn,cuts)=>words(drawn,{...sure,own,spars,cuts,rule:['Written at Woolwich in October 1771.','So im Oktober 1771 in Woolwich notiert.']})
export const story=[
  ['1764',['Launched as Earl of Pembroke','Stapellauf als Earl of Pembroke'],['A collier from the yard of Thomas Fishburn at Whitby.','Ein Kohlenschiff von der Werft Thomas Fishburns in Whitby.']],
  ['1768',['Bought and fitted out','Gekauft und ausgerüstet'],['The Navy bought her in spring and rebuilt her inside at Deptford. On 26 August she left Plymouth with 94 people and provisions for about 18 months.','Im Frühjahr kaufte sie die Marine und baute sie in Deptford innen um. Am 26. August verließ sie Plymouth mit 94 Menschen und Vorräten für etwa 18 Monate.']],
  ['1769',['Tahiti and New Zealand','Tahiti und Neuseeland'],['Observation of the passage of Venus on Tahiti, then the coasts of New Zealand.','Beobachtung des Venusdurchgangs auf Tahiti, danach die Küsten Neuseelands.']],
  ['1770',['On the reef','Auf dem Riff'],['In June she struck the Great Barrier Reef. The crew threw 40 or 50 tons overboard, guns among them, and hauled her free at high water.','Im Juni lief sie auf das Große Barriereriff. Die Mannschaft warf 40 bis 50 Tonnen über Bord, darunter Geschütze, und zog sie bei Hochwasser frei.']],
  ['1771',['Home, and a new refit','Heimkehr und neuer Umbau'],['In October she was measured again at Woolwich. Then she carried stores to the Falkland Islands.','Im Oktober wurde sie in Woolwich neu vermessen. Danach brachte sie Vorräte zu den Falklandinseln.']],
  ['1775',['Sold for £645','Für 645 Pfund verkauft'],['On 7 March. As Lord Sandwich she later carried troops to the American war.','Am 7. März. Als Lord Sandwich brachte sie später Truppen in den Amerikanischen Krieg.']],
  ['1778',['Sunk at Newport','Vor Newport versenkt'],['In August the British sank her with other ships to block the harbour against the French fleet.','Im August versenkten die Briten sie mit anderen Schiffen, um den Hafen gegen die französische Flotte zu sperren.']],
  ['2025',['The wreck','Das Wrack'],['The Australian National Maritime Museum declared the wreck RI 2394 to be hers. The archaeologists of Rhode Island have not ruled out other wrecks.','Das Australian National Maritime Museum erklärte das Wrack RI 2394 für ihres. Die Archäologen in Rhode Island schließen andere Wracks noch nicht aus.']]
]
export const doubts=[
  ['The draughts were measured from pictures 1280 points wide. A line can be off by one to two inches. The scale was set to the written length of 97 feet 8 inches.','Gemessen wurde an Bildern von 1280 Punkten Breite. Eine Linie kann um drei bis fünf Zentimeter abweichen. Der Maßstab wurde nach der notierten Länge von 97 Fuß 8 Zoll eingestellt.'],
  ['The lengths of the masts were written down after the voyage. Topmasts and yards may have been replaced by then.','Die Längen der Masten wurden erst nach der Reise notiert. Stengen und Rahen können bis dahin ersetzt worden sein.'],
  ['No draught shows the stern from behind, so windows and carvings are assumed.','Kein Riss zeigt das Heck von hinten, Fenster und Schnitzwerk sind daher angenommen.'],
  ['The places and the calibre of the ten carriage guns are not on the draughts.','Plätze und Kaliber der zehn Geschütze stehen nicht in den Rissen.'],
  ['All colours, the furniture, the size of the boats and the contents of the rooms are assumed.','Alle Farben, die Möbel, die Größe der Boote und der Inhalt der Räume sind angenommen.']
]
