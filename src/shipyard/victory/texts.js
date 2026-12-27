import {words} from '../words.js'
import {spars} from './plan.js'

/** Words of the page on HMS Victory, always as [English, German]. */
export const proofs={
  plan:['Drawn on the plans in Greenwich','In den Plänen in Greenwich gezeichnet'],
  record:['Named in the records','In den Berichten genannt'],
  derived:['Worked out from the plans or the rules of the time','Aus den Plänen oder den Regeln der Zeit erschlossen'],
  typical:['Usual for the time, not recorded','Zeitüblich, nicht belegt']
}
const rmg='https://www.rmg.co.uk/collections/objects/rmgc-object-'
export const sources={
  lines:['Lines, ports and wales (ZAZ0120)','Linienriss, Pforten und Barghölzer (ZAZ0120)',rmg+'79911'],
  table:['Inboard works with the table of dimensions and guns (ZAZ0121)','Einbauten mit Tabelle der Maße und Geschütze (ZAZ0121)',rmg+'79912'],
  profile:['Inboard profile (ZAZ0122)','Längsschnitt (ZAZ0122)',rmg+'79913'],
  orlop:['Orlop (ZAZ0123)','Orlopdeck (ZAZ0123)',rmg+'79914'],
  gun:['Lower gun deck (ZAZ0124)','Unteres Batteriedeck (ZAZ0124)',rmg+'79915'],
  middle:['Middle gun deck (ZAZ0125)','Mittleres Batteriedeck (ZAZ0125)',rmg+'79916'],
  upper:['Upper gun deck (ZAZ0126)','Oberes Batteriedeck (ZAZ0126)',rmg+'79917'],
  arms:['Guns carried at Trafalgar, Royal Museums Greenwich','Geschütze bei Trafalgar, Royal Museums Greenwich',rmg+'66475'],
  first:['Model of the first figurehead, Royal Museums Greenwich','Modell der ersten Galionsfigur, Royal Museums Greenwich',rmg+'68489'],
  tate:['J. M. W. Turner’s sketch of the figurehead, with notes, Tate','J. M. W. Turners Skizze der Galionsfigur mit Erläuterungen, Tate','https://www.tate.org.uk/art/research-publications/jmw-turner/joseph-mallord-william-turner-figurehead-of-the-victory-r1139269'],
  beatty:['William Beatty, surgeon of the Victory, Authentic Narrative of the Death of Lord Nelson, 1807','William Beatty, Schiffsarzt der Victory, Authentic Narrative of the Death of Lord Nelson, 1807','https://www.gutenberg.org/ebooks/15233'],
  short:['A Short History of H.M.S. Victory, Portsmouth 1891','A Short History of H.M.S. Victory, Portsmouth 1891','https://www.gutenberg.org/ebooks/40847'],
  steel:['David Steel, Elements and Practice of Rigging, 1794, rules for masts and yards','David Steel, Elements and Practice of Rigging, 1794, Regeln für Masten und Rahen','https://archive.org/details/bim_eighteenth-century_the-elements-and-practic_steel-david_1794_1']
}
export const sheets={
  side:['Side view and rigging','Seitenansicht und Takelage'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],
  quarter:['Quarterdeck, poop, forecastle','Achterdeck, Poop und Back'],upper:['Upper gun deck','Oberes Batteriedeck'],middle:['Middle gun deck','Mittleres Batteriedeck'],lower:['Lower gun deck','Unteres Batteriedeck'],orlop:['Orlop','Orlopdeck'],hold:['Hold','Laderaum'],
  ends:['Stern, lines and bow','Heck, Linienriss und Bug'],fittings:['Fittings enlarged','Ausrüstung vergrößert']
}
const deck=(n,m)=>[`Outline, masts and ports follow the plan of this deck. ${n}`,`Umriss, Masten und Pforten folgen dem Plan dieses Decks. ${m}`]
export const notes={
  side:['The yards are drawn turned fore and aft, so their true length can be seen. At sea they stood across the ship.','Die Rahen sind längs gedreht gezeichnet, damit ihre wahre Länge zu sehen ist. Auf See standen sie quer zum Schiff.'],
  long:['The ship cut open along the middle. Cabins and guns along the side are shown behind the cut.','Das Schiff, der Länge nach in der Mitte aufgeschnitten. Kammern und Geschütze an der Seite erscheinen hinter dem Schnitt.'],
  cross:['Move the cut along the ship. The shape at every place is worked out from the waterlines of the plan.','Verschieben Sie den Schnitt entlang des Schiffes. Die Form an jeder Stelle ist aus den Wasserlinien des Plans berechnet.'],
  quarter:['Quarterdeck and forecastle with the open waist between them. Boats lie over the waist on beams.','Achterdeck und Back, dazwischen die offene Kuhl. Darüber liegen die Boote auf Balken.'],
  upper:deck('Furniture is filled in as was usual.','Die Möbel sind zeitüblich ergänzt.'),
  middle:deck('Tables and hammocks are shown at a few places only. All free space was filled with them.','Tische und Hängematten sind nur an einigen Stellen gezeigt. Tatsächlich war jeder freie Platz damit gefüllt.'),
  lower:deck('Most of the crew slept here.','Hier schlief der größte Teil der Mannschaft.'),
  orlop:['Outline and masts follow the plan. The use of single rooms is assumed where the plan gives no name that can be read.','Umriss und Masten folgen dem Plan. Wo kein lesbarer Name steht, ist die Nutzung einzelner Räume angenommen.'],
  hold:['The rooms are placed after the inboard profile. Casks are filled in as was usual.','Die Räume liegen nach dem Längsschnitt. Fässer sind zeitüblich ergänzt.'],
  ends:['Left the stern, in the middle the frames, right the bow. The carvings are drawn freely, those of 1805 after the restored ship, those of 1765 after descriptions.','Links das Heck, in der Mitte die Spanten, rechts der Bug. Das Schnitzwerk ist frei gezeichnet, das von 1805 nach dem restaurierten Schiff, das von 1765 nach Beschreibungen.'],
  fittings:['Single fittings at a larger scale, drawn as was usual for a ship of this size.','Einzelne Teile in größerem Maßstab, gezeichnet wie bei einem Schiff dieser Größe üblich.']
}
const own={
  hull:{more:['Slade’s design was so good that ships were still copied from it 40 years later.','Slades Entwurf war so gut, dass er noch 40 Jahre später nachgebaut wurde.']},
  nelson:{name:['Where Nelson died','Wo Nelson starb'],text:['On the port side at the foremost end of the cockpit, on a mattress against one of the ship’s knees. He was brought down soon after a quarter past one on 21 October 1805 and lived a little over three hours. The exact spot is drawn after this description.','An Backbord am vorderen Ende des Cockpits, auf einer Matratze an einem der Knie des Schiffes. Am 21. Oktober 1805 wurde er bald nach Viertel nach eins heruntergebracht und lebte noch gut drei Stunden. Die Stelle ist nach dieser Beschreibung gezeichnet.']},
  quarterDeck:{more:['Nelson was shot here while walking with Captain Hardy, just before the hatchway. The ball came from the mizzen top of the Redoutable.','Hier wurde Nelson getroffen, als er mit Kapitän Hardy auf und ab ging, kurz vor der Luke. Die Kugel kam aus dem Kreuzmars der Redoutable.']},
  tiller:{more:['At Trafalgar the ropes were shot through. Even while he was being carried down, Nelson ordered new ones.','Bei Trafalgar wurden die Taue zerschossen. Noch während man ihn hinuntertrug, ließ Nelson neue einziehen.']},
  middleDeck:{more:['After the battle a guard stood here beside the cask of brandy that held Nelson’s body.','Nach der Schlacht stand hier eine Wache neben dem Fass Branntwein mit Nelsons Leichnam.']},
  figurehead:{text:['In 1805 the crowned royal arms between two carved children, one with a blue and one with a red sash. George Williams carved it in 1801. At Trafalgar one figure lost a leg and the other an arm. The ship’s history of 1891 speaks of a sailor and a marine instead. The first figurehead of 1765 was a much larger group around a bust of George III with laurel, Britannia on one side and Victory on the other. It is drawn here in a simple form.','1805 das gekrönte königliche Wappen zwischen zwei geschnitzten Kindern, eines mit blauer und eines mit roter Schärpe. George Williams schnitzte es 1801. Bei Trafalgar verlor eine Figur ein Bein und die andere einen Arm. Die Schiffsgeschichte von 1891 nennt stattdessen einen Matrosen und einen Seesoldaten. Die erste Galionsfigur von 1765 war eine viel größere Gruppe um eine Büste Georgs III. mit Lorbeer, auf einer Seite Britannia, auf der anderen Victoria. Sie ist hier vereinfacht gezeichnet.']},
  gallery:{more:['In 1765 with open walks, closed in the great repair of 1800 to 1803.','1765 mit offenen Umgängen, bei der großen Instandsetzung von 1800 bis 1803 geschlossen.']},
  sternBody:{text:['Three rows of windows, for wardroom, admiral and captain. In 1765 two open walks with balusters ran before them. By 1805 the stern was closed and the balusters were only decoration.','Drei Fensterreihen für Offiziersmesse, Admiral und Kapitän. 1765 lagen davor zwei offene Umgänge mit Balustern. 1805 war das Heck geschlossen und die Baluster nur noch Zierde.']},
  greatCabin:{name:['Nelson’s great cabin','Nelsons große Kajüte']},
  captainCabin:{name:['Hardy’s cabin','Hardys Kajüte']},
  carronades:{more:['Two 68-pounders were put on the forecastle in 1803. About half past twelve the port guns fired one after another into the stern windows of the Bucentaure.','1803 kamen zwei 68-Pfünder auf die Back. Gegen halb eins feuerten die Backbordgeschütze nacheinander in die Heckfenster der Bucentaure.']},
  lowerGuns:{more:['30 guns for shot of 32 pounds.','30 Geschütze für Kugeln von 32 Pfund.']},
  middleGuns:{more:['28 guns for shot of 24 pounds in 1805. The foremost port on each side has none.','1805 waren es 28 Geschütze für Kugeln von 24 Pfund. Die vorderste Pforte jeder Seite ist leer.']},
  upperGuns:{more:['30 guns for shot of 12 pounds.','30 Geschütze für Kugeln von 12 Pfund.']},
  mainGallantSail:{more:['At Trafalgar a shot through this sail told that the enemy was in range.','Bei Trafalgar zeigte ein Schuss durch dieses Segel, dass der Feind in Reichweite war.']},
  wheel:{more:['When the tiller ropes were shot away at Trafalgar, the master went below to have the helm moved from there.','Als bei Trafalgar die Rudertaue zerschossen waren, ging der Steuermann nach unten und ließ das Ruder von dort legen.']},
  flags:{name:['Battle flags','Gefechtsflaggen'],text:['Before the battle the ships hoisted union jacks at the fore topmast stay and the topgallant stay, so that friends would know each other in the smoke. At the fore masthead flies the St George’s cross of a vice-admiral of the white.','Vor der Schlacht setzten die Schiffe Unionsflaggen am Vorstengestag und am Bramstag, damit sie sich im Rauch erkannten. Am Fockmast weht das Georgskreuz eines Vizeadmirals der Weißen Flagge.']},
  hammocks:{name:['Hammock nettings','Hängemattennetze'],text:['By day the crew’s rolled hammocks were stowed in nets along the rail. In battle they stopped musket balls.','Tagsüber lagen die gerollten Hängematten der Mannschaft in Netzen auf der Reling. Im Gefecht hielten sie Musketenkugeln auf.']},
  foreMast:{more:['The British mast hoops were yellow and those of the enemy black. Nelson had two ships repaint theirs, so that nobody fired on a friend.','Die Mastringe der Briten waren gelb, die des Gegners schwarz. Nelson ließ zwei Schiffe ihre umstreichen, damit niemand auf Freunde schoss.']},
  mizzenMast:{more:['Shot away at Trafalgar.','Bei Trafalgar über Bord geschossen.']},
  ensign:{more:['White ensigns were flown at Trafalgar by order. The one of 1765 has no red saltire, which came with the union with Ireland in 1801.','Bei Trafalgar wurde auf Befehl die weiße Flagge geführt. Der von 1765 fehlt das rote Schrägkreuz, das mit der Union mit Irland 1801 kam.']},
  gunDeck:{name:['Lower gun deck','Unteres Batteriedeck']},
  upperDeck:{name:['Upper gun deck','Oberes Batteriedeck']},
  sickBerth:{more:['Shown for 1805.','Gezeigt für 1805.']}
}
const sure={
  plan:{'lines':'hull bodyPlan wales stem keel rudder','lines arms':'middleGuns lowerGuns upperGuns quarterGuns','profile':'transoms keelson pillars forecastle quarterDeck poop','gun':'gunDeck','middle':'middleDeck','upper':'upperDeck','orlop':'orlop'},
  record:{'beatty':'nelson cockpit tiller wheel mainGallantSail flags','tate first short':'figurehead','arms short':'carronades','beatty short':'ensign','table':'futtocks'},
  derived:{'lines':'bowView gallery sternBody sternWindows head waist mainShrouds foreShrouds mizzenShrouds','profile':'well magazine breadRoom hold foreHatch mainHatch ladder capstan bitts chainPumps galley','steel':'mainMast foreMast mizzenMast bowsprit gaff mainYard mainTopYard mainGallantYard foreYard foreTopYard foreGallantYard crossjack mizzenTopYard mizzenGallantYard spritsailYard mainCourse mainTopsail foreCourse foreTopsail foreGallantSail mizzenTopsail mizzenGallantSail','middle':'wardroom','upper':'greatCabin diningCabin steerage bedPlace','table':'captainCabin'}
}
/** Ids that are named above but stand on no sheet. */
export const unused=drawn=>[...Object.keys(own),...Object.values(sure).flatMap(o=>Object.values(o).join(' ').split(' '))].filter(id=>!drawn.includes(id))
export const partsOf=(drawn,cuts)=>words(drawn,{...sure,own,spars,cuts,rule:['By Steel’s rules of 1794 for a ship of this length and breadth.','Nach Steels Regeln von 1794 für ein Schiff dieser Länge und Breite.']})
export const story=[
  ['1765',['Launched at Chatham','Stapellauf in Chatham'],['On 7 May, to a design by Thomas Slade. England was at peace, so she lay unused at her moorings for 13 years.','Am 7. Mai, nach einem Entwurf von Thomas Slade. England hatte Frieden, und so lag sie 13 Jahre ungenutzt vor Anker.']],
  ['1778',['To sea at last','Endlich auf See'],['War with France made her flagship of Admiral Keppel. In July he fought the French off Ushant without a result.','Der Krieg mit Frankreich machte sie zum Flaggschiff von Admiral Keppel. Im Juli kämpfte er vor Ushant ohne Entscheidung gegen die Franzosen.']],
  ['1797',['Cape St Vincent','Kap St. Vincent'],['Flagship of Sir John Jervis when 15 British ships beat 27 Spanish on 14 February. One man was killed on board.','Flaggschiff von Sir John Jervis, als 15 britische am 14. Februar 27 spanische Schiffe schlugen. An Bord fiel ein Mann.']],
  ['1803',['Rebuilt, with Nelson on board','Umgebaut, mit Nelson an Bord'],['After a great repair at Chatham with a closed stern and a lighter figurehead she became Nelson’s flagship off Toulon.','Nach einer großen Instandsetzung in Chatham mit geschlossenem Heck und leichterer Galionsfigur wurde sie Nelsons Flaggschiff vor Toulon.']],
  ['1805',['Trafalgar','Trafalgar'],['On 21 October she led one of the two columns through the enemy line. Nelson was shot and died on board. The ship lost 57 killed and 103 wounded and her mizzen mast.','Am 21. Oktober führte sie eine der beiden Kolonnen durch die feindliche Linie. Nelson wurde getroffen und starb an Bord. Das Schiff verlor 57 Tote, 103 Verwundete und den Kreuzmast.']],
  ['1808',['In the Baltic','In der Ostsee'],['Flagship of Sir James Saumarez for most years until 1812. That November she was paid off for the last time.','Bis 1812 in den meisten Jahren Flaggschiff von Sir James Saumarez. Im November wurde sie zum letzten Mal außer Dienst gestellt.']],
  ['1825',['Portsmouth harbour','Hafen von Portsmouth'],['Flagship in the harbour, and every 21 October a wreath at each masthead.','Flaggschiff im Hafen, und jeden 21. Oktober ein Kranz an jeder Mastspitze.']],
  ['1922',['Into dry dock','Ins Trockendock'],['She was moved to the old dock at Portsmouth where she can still be visited, and restored to the look of 1805.','Sie kam in das alte Dock in Portsmouth, wo man sie bis heute besuchen kann, und wurde auf den Stand von 1805 gebracht.']]
]
export const doubts=[
  ['The plans were measured from pictures on the museum’s website. A line can be off by about two inches.','Gemessen wurde an Bildern von der Website des Museums. Eine Linie kann um etwa fünf Zentimeter abweichen.'],
  ['The plans in Greenwich are not all from the same year. Hull, decks and ports are the same for both states here. Stern, figurehead, channels, bottom and colours differ.','Die Pläne in Greenwich stammen nicht alle aus demselben Jahr. Rumpf, Decks und Pforten sind hier für beide Zustände gleich. Heck, Galionsfigur, Rüsten, Boden und Farben unterscheiden sich.'],
  ['The breadth is given as 51 feet 10 inches on one plan and 52 feet in the history of 1891, the tonnage as 2142 and 2162.','Die Breite steht auf einem Plan mit 51 Fuß 10 Zoll und in der Schiffsgeschichte von 1891 mit 52 Fuß, die Tragfähigkeit mit 2142 und 2162 Tonnen.'],
  ['Masts and yards follow the general rules of 1794, not a list of this ship. Real lengths may differ by some feet.','Masten und Rahen folgen den allgemeinen Regeln von 1794, nicht einer Liste dieses Schiffes. Die wahren Längen können um einige Fuß abweichen.'],
  ['Stern, bow and paint of 1805 follow the restored ship and photographs of it, not a drawing of that year. The exact shades are debated. Carvings of 1765 are drawn freely after the museum’s descriptions.','Heck, Bug und Anstrich von 1805 folgen dem restaurierten Schiff und Fotos davon, nicht einer Zeichnung aus jenem Jahr. Über die genauen Farbtöne wird gestritten. Das Schnitzwerk von 1765 ist frei nach den Beschreibungen des Museums gezeichnet.'],
  ['Furniture, casks, blocks and most fittings are drawn as was usual around 1800.','Möbel, Fässer, Blöcke und die meisten Ausrüstungsteile sind gezeichnet, wie es um 1800 üblich war.']
]
