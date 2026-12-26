import {words} from '../words.js'
import {spars} from './plan.js'

/** Words of the page on the Dannebroge, always as [English, German]. */
export const proofs={
  plan:['On the original drawings of 1770 to 1772','In den Originalzeichnungen von 1770 bis 1772'],
  record:['Named in the records','In den Berichten genannt'],
  derived:['Worked out from the drawings','Aus den Zeichnungen erschlossen'],
  typical:['Usual for the time, not recorded','Zeitüblich, nicht belegt']
}
const trap='https://trap.lex.dk/Dannebroge_(1772)'
export const sources={
  lines:['Lines of Holsteen and Dannebroge, Nyholm (Rigsarkivet, A 1170f)','Linienriss von Holsteen und Dannebroge, Nyholm (Rigsarkivet, A 1170f)',trap],
  profile:['Section and lower deck of ships 44 and 45 (Rigsarkivet, A 1170a)','Längsschnitt und unteres Deck der Schiffe 44 und 45 (Rigsarkivet, A 1170a)',trap],
  hold:['Hold and orlop with the names of the rooms (Rigsarkivet, A 1170c)','Laderaum und Orlop mit den Namen der Räume (Rigsarkivet, A 1170c)',trap],
  sails:['Sails, with a table of masts and yards, 27 June 1772 (Rigsarkivet, A 1170d)','Segelriss mit Tabelle der Masten und Rahen, 27. Juni 1772 (Rigsarkivet, A 1170d)',trap],
  ornaments:['Proposal for the ornaments of stern, gallery and bow, 6 October 1772 (Rigsarkivet, b 70)','Entwurf für den Schmuck von Heck, Galerie und Galion, 6. Oktober 1772 (Rigsarkivet, b 70)',trap],
  wreck:['Viking Ship Museum, Roskilde, on the wreck, 2 April 2026','Wikingerschiffsmuseum Roskilde über das Wrack, 2. April 2026','https://www.vikingeskibsmuseet.dk/en/news/flagship-dannebroge-found-225-years-after-battle-of-copenhagen'],
  anderson:['R. C. Anderson, Naval Wars in the Baltic, 1910, on the battle','R. C. Anderson, Naval Wars in the Baltic, 1910, über die Schlacht','https://archive.org/details/navalwarsinbalti00andeuoft']
}
export const sheets={
  side:['Side view and rigging','Seitenansicht und Takelage'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],
  quarter:['Quarterdeck and forecastle','Achterdeck und Back'],upper:['Upper gun deck','Oberes Batteriedeck'],lower:['Lower gun deck','Unteres Batteriedeck'],orlop:['Orlop','Orlopdeck'],hold:['Hold','Laderaum'],
  ends:['Stern, lines and bow','Heck, Linienriss und Bug'],fittings:['Fittings enlarged','Ausrüstung vergrößert']
}
export const notes={
  side:['Masts, yards and sails follow the sail plan and its table. The yards are drawn turned fore and aft, so their true length can be seen. In 1801 she had no rigging. That the lower masts still stood is assumed.','Masten, Rahen und Segel folgen dem Segelriss und seiner Tabelle. Die Rahen sind längs gedreht gezeichnet, damit ihre wahre Länge zu sehen ist. 1801 war sie abgetakelt. Dass die Untermasten noch standen, ist angenommen.'],
  long:['The ship cut open along the middle, after the drawings A 1170a and A 1170c.','Das Schiff, der Länge nach in der Mitte aufgeschnitten, nach den Zeichnungen A 1170a und A 1170c.'],
  cross:['Move the cut along the ship. The shape at every place is worked out from the waterlines of the plan.','Verschieben Sie den Schnitt entlang des Schiffes. Die Form an jeder Stelle ist aus den Wasserlinien des Plans berechnet.'],
  quarter:['No plan of this deck is known. Outline, ports, masts and hatches come from lines and section.','Von diesem Deck ist kein Plan bekannt. Umriss, Pforten, Masten und Luken stammen aus Linienriss und Längsschnitt.'],
  upper:['No plan of this deck is known. Outline, ports, masts, capstans and galley come from lines and section.','Von diesem Deck ist kein Plan bekannt. Umriss, Pforten, Masten, Gangspille und Kombüse stammen aus Linienriss und Längsschnitt.'],
  lower:['Outline, hatches, bitts, capstans and pumps stand on the plan of this deck.','Umriss, Luken, Betinge, Gangspille und Pumpen stehen im Plan dieses Decks.'],
  orlop:['Rooms as on the original, with the old Danish names. Their contents are filled in.','Räume wie im Original, mit den alten dänischen Namen. Der Inhalt ist ergänzt.'],
  hold:['Powder chests, shot lockers, pump well, coal and brandy cellar lie where the original names them. Casks are filled in.','Pulverkisten, Kugelkisten, Pumpensod, Kohlen und Branntweinkeller liegen, wo das Original sie nennt. Fässer sind ergänzt.'],
  ends:['Stern and gallery are redrawn from the sheet of ornaments of 1772, a little simplified.','Heck und Galerie sind nach dem Schmuckentwurf von 1772 neu gezeichnet, etwas vereinfacht.'],
  fittings:['Figurehead and medallion after the sheet of 1772. The other pieces are drawn as was usual for a ship of this size.','Galionsfigur und Medaillon nach dem Blatt von 1772. Die übrigen Teile sind gezeichnet, wie es bei einem Schiff dieser Größe üblich war.']
}
const own={
  figurehead:{text:['A warrior in armour with a crowned helmet, a sword and a flying cloak, as drawn in October 1772. The colours are assumed.','Ein Krieger in Rüstung mit gekröntem Helm, Schwert und wehendem Mantel, wie im Oktober 1772 gezeichnet. Die Farben sind angenommen.']},
  gallery:{more:['Between the windows runs a band with the cross of the Order of the Dannebrog. A large cross fills the medallion below.','Zwischen den Fenstern läuft ein Band mit dem Kreuz des Dannebrogordens. Ein großes Kreuz füllt das Medaillon darunter.']},
  sternWindows:{name:['Stern windows and carvings','Heckfenster und Schnitzwerk'],text:['Two rows of windows, a band of Dannebrog crosses, a board with the name and a crowned shield on top.','Zwei Fensterreihen, ein Band aus Dannebrogkreuzen, eine Tafel mit dem Namen und oben ein gekrönter Schild.']},
  ensign:{name:['Danish naval ensign','Dänische Kriegsflagge'],text:['The split flag of the navy, the white cross on red that gave the ship her name.','Die gespaltene Flagge der Marine, das weiße Kreuz auf Rot, nach dem das Schiff hieß.']},
  greatCabin:{name:['Cabin of the commander','Kajüte des Befehlshabers']},
  hull:{more:['Her sister was the Holsteen, built from the same drawings.','Ihr Schwesterschiff war die Holsteen, gebaut nach denselben Zeichnungen.']},
  gaff:{name:['Mizzen yard','Besanrute'],text:['A long slanting yard of the old kind, 80 feet, with the sail set only behind the mast.','Eine lange schräge Rute alter Art, 80 Fuß, mit einem Segel nur hinter dem Mast.']},
  mizzenMast:{text:['The aftermost mast. By its length of 72 feet and the sail plan it ended on the lower gun deck and did not reach the keel. Its topmast is one long pole.','Der hinterste Mast. Nach seiner Länge von 72 Fuß und dem Segelriss endete er auf dem unteren Batteriedeck und reichte nicht bis zum Kiel. Seine Stenge ist eine einzige lange Spiere.']},
  gunDeck:{name:['Lower gun deck','Unteres Batteriedeck']},upperDeck:{name:['Upper gun deck','Oberes Batteriedeck']},
  lowerGuns:{more:['Twelve ports on each side. The calibre is assumed at 24 pounds.','Zwölf Pforten auf jeder Seite. Das Kaliber ist mit 24 Pfund angenommen.']},
  upperGuns:{more:['Twelve ports on each side. The calibre is assumed at 12 pounds.','Zwölf Pforten auf jeder Seite. Das Kaliber ist mit 12 Pfund angenommen.']},
  quarterGuns:{more:['With the two on each side of the forecastle they make up the 60 guns.','Mit den zwei je Seite auf der Back ergeben sie die 60 Geschütze.']},
  foreGuns:{more:['Their places are assumed.','Ihre Plätze sind angenommen.']},
  magazine:{name:['Powder chests','Pulverkisten'],text:['“Krudt Kisten” on the original: the powder in chests in a closed room below the powder room.','„Krudt Kisten“ im Original: das Pulver in Kisten in einem geschlossenen Raum unter der Pulverkammer.']},
  powderRoom:{name:['Powder room','Pulverkammer'],text:['“Krudt Kammeret”. Cartridges were filled here, with light through a lantern in the wall.','„Krudt Kammeret“. Hier wurden Kartuschen gefüllt, beleuchtet durch eine Laterne in der Wand.']},
  foreMagazine:{name:['Fore powder chest','Vordere Pulverkiste'],text:['A second, smaller store of powder near the bow.','Ein zweiter, kleinerer Pulvervorrat nahe dem Bug.']},
  breadStore:{name:['Bread rooms','Brotkammern'],text:['“Brød” stands four times on this deck. Bread for more than 500 men took much room.','„Brød“ steht viermal auf diesem Deck. Brot für mehr als 500 Mann brauchte viel Platz.']},
  sailRoom:{name:['Sail room','Segelkoje'],text:['“Sejl Køje”: spare sails.','„Sejl Køje“: Ersatzsegel.']},
  passage:{name:['Carpenter’s walk','Zimmermannsgang'],text:['“Løbegangen”: a passage along the side, so that the carpenter could reach shot holes at the waterline.','„Løbegangen“: ein Gang an der Bordwand, damit der Zimmermann Schusslöcher an der Wasserlinie erreichte.']},
  cook:{name:['Cook’s stores','Vorräte des Kochs'],text:['The writing on the original is hard to read here, so the use is not certain.','Die Schrift im Original ist hier schwer lesbar, die Nutzung ist also nicht sicher.']},
  peas:{name:['Peas','Erbsen'],text:['Dried peas, on the original “Erter”.','Getrocknete Erbsen, im Original „Erter“.']},
  bacon:{name:['Bacon','Speck'],text:['Salted pork, on the original “Flesk”.','Gesalzenes Schweinefleisch, im Original „Flesk“.']},
  orlopStores:{text:['On the original the stores of the ship’s craftsmen and the boatswain’s store, “Hellegattet”.','Im Original die Lasten der Handwerker und das „Hellegattet“, die Last des Bootsmanns.']},
  shotLocker:{more:['The original names a separate chest for each calibre.','Das Original nennt für jedes Kaliber eine eigene Kiste.']},
  coal:{more:['“Kul” on the original.','„Kul“ im Original.']},
  spiritRoom:{name:['Brandy cellar','Branntweinkeller'],text:['“Brændevins Kælder” on the original.','„Brændevins Kælder“ im Original.']},
  tiller:{proof:'typical'}
}
const sure={
  plan:{lines:'hull bodyPlan wales stem keel lowerGuns upperGuns quarterGuns mainShrouds foreShrouds mizzenShrouds',profile:'gunDeck upperDeck quarterDeck forecastle poop capstan bitts chainPumps galley foreHatch mainHatch ladder keelson pillars transoms breasthooks',hold:'orlop magazine powderRoom foreMagazine breadStore breadRoom sailRoom passage peas bacon orlopStores shotLocker coal spiritRoom well',
    sails:'mainMast foreMast mizzenMast bowsprit gaff mainYard mainTopYard mainGallantYard foreYard foreTopYard foreGallantYard crossjack mizzenTopYard spritsailYard mainCourse mainTopsail mainGallantSail foreCourse foreTopsail foreGallantSail mizzenTopsail mizzenSail jib staysail',ornaments:'figurehead gallery sternWindows sternBody head hawse cathead'},
  derived:{lines:'bowView waist rudder',profile:'greatCabin wardroom',hold:'cook hold'}
}
/** Ids that are named above but stand on no sheet. */
export const unused=drawn=>[...Object.keys(own),...Object.values(sure).flatMap(o=>Object.values(o).join(' ').split(' '))].filter(id=>!drawn.includes(id))
const inDanish={units:[' in Danish measure',' in dänischem Maß'],rule:['Written on the sail plan.','So steht es auf dem Segelriss.']}
export const partsOf=(drawn,cuts)=>words(drawn,{...sure,own,spars,cuts,...inDanish})
export const story=[
  ['1770',['Begun at Nyholm','Baubeginn auf Nyholm'],['On 21 May, at the naval yard in Copenhagen, under Frederik Michael Krabbe.','Am 21. Mai auf der Marinewerft in Kopenhagen, unter Frederik Michael Krabbe.']],
  ['1772',['Launched','Stapellauf'],['On 11 April. In June the sails and in October the carvings were drawn.','Am 11. April. Im Juni wurden die Segel, im Oktober das Schnitzwerk gezeichnet.']],
  ['1774',['Ready for sea','Seeklar'],['A ship of the line with 60 guns and a planned crew of 559.','Ein Linienschiff mit 60 Geschützen und einer vorgesehenen Besatzung von 559 Mann.']],
  ['1801',['Blockship before Copenhagen','Blockschiff vor Kopenhagen'],['Stripped of her rigging she lay in the line of defence, flagship of Commodore Olfert Fischer. About 357 men were on board.','Abgetakelt lag sie in der Verteidigungslinie, Flaggschiff des Kommandeurs Olfert Fischer. Etwa 357 Mann waren an Bord.']],
  ['2 April 1801',['The battle','Die Schlacht'],['Nelson’s Elephant and the Glatton fought her at close range. About half past eleven she took fire, and Fischer moved his flag to the Holsteen. In the afternoon she drifted north and blew up. The lists name 53 killed, 51 wounded and 19 missing.','Nelsons Elephant und die Glatton bekämpften sie aus nächster Nähe. Gegen halb zwölf geriet sie in Brand, und Fischer ging mit seiner Flagge auf die Holsteen. Am Nachmittag trieb sie nach Norden und explodierte. Die Listen nennen 53 Tote, 51 Verwundete und 19 Vermisste.']],
  ['2026',['Found again','Wiedergefunden'],['On 2 April, 225 years after the battle, the Viking Ship Museum announced that divers had found the wreck in the harbour. The timbers fit these drawings, and the wood was felled in the right years.','Am 2. April, 225 Jahre nach der Schlacht, gab das Wikingerschiffsmuseum bekannt, dass Taucher das Wrack im Hafen gefunden haben. Die Hölzer passen zu diesen Zeichnungen, und auch die Jahresringe passen.']]
]
export const doubts=[
  ['The drawings were measured from small pictures, 800 points wide. A line can be off by three to four inches. The scale was set to the written length of 158 feet.','Gemessen wurde an kleinen Bildern von 800 Punkten Breite. Eine Linie kann um acht bis zehn Zentimeter abweichen. Der Maßstab wurde nach der notierten Länge von 158 Fuß eingestellt.'],
  ['The drawings show Holsteen and Dannebroge as planned. The ship as built may have differed in details.','Die Zeichnungen zeigen Holsteen und Dannebroge, wie sie geplant waren. Das gebaute Schiff kann in Einzelheiten abweichen.'],
  ['Some words in old Danish handwriting are hard to read.','Einige Wörter in alter dänischer Handschrift sind schwer zu lesen.'],
  ['How far she was cut down for 1801 is not known from a drawing. Guns were changed and partly removed, but the page shows all of them.','Wie weit sie für 1801 umgebaut wurde, ist nicht aus einer Zeichnung bekannt. Geschütze wurden geändert und zum Teil entfernt, hier sind noch alle zu sehen.'],
  ['The calibres of the guns, all colours, the furniture and the contents of the rooms are assumed.','Die Kaliber der Geschütze, alle Farben, die Möbel und der Inhalt der Räume sind angenommen.']
]
