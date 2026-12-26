import {words} from '../words.js'
import {spars} from './plan.js'

/** Words of the page on USS Constitution, always as [English, German]. */
export const proofs={
  plan:['Drawn on the plans of the Navy','In den Plänen der Marine gezeichnet'],
  record:['Named in the records','In den Berichten genannt'],
  derived:['Worked out from the plans','Aus den Plänen erschlossen'],
  typical:['Usual for the time, not recorded','Zeitüblich, nicht belegt']
}
const museum='https://ussconstitutionmuseum.org/',files=museum+'wp-content/uploads/',page=museum+'discover-learn/modeler-resources/'
export const sources={
  draught:['Sheer, half-breadth and body plan, traced from a copy of the draught of 1794 (No. 14925)','Seitenriss, Wasserlinien und Spanten, nach einer Kopie des Risses von 1794 (Nr. 14925)',files+'2020/01/14925-BodyPlan.pdf'],
  profile:['Inboard profile, Boston Navy Yard, 1931 (No. 27772)','Längsschnitt, Marinewerft Boston, 1931 (Nr. 27772)',files+'dlm_uploads/2020/01/27772-InbdProfile.pdf'],
  spar:['Spar deck, 1931 (No. 24422)','Oberes Deck, 1931 (Nr. 24422)',files+'dlm_uploads/2020/01/24422-SparDeckArrangement.pdf'],
  gun:['Gun deck, 1931 (No. 24423)','Batteriedeck, 1931 (Nr. 24423)',files+'dlm_uploads/2020/01/24423-GunDeckArrangement.pdf'],
  orlop:['Orlop, 1927, drawn after plans and letters from 1794 on (No. 22673)','Orlopdeck, 1927, nach Plänen und Briefen seit 1794 (Nr. 22673)',files+'dlm_uploads/2020/01/22673-OrlopArrangement.pdf'],
  rig:['Spar and rigging plan (No. 21227)','Plan der Masten, Rahen und Takelage (Nr. 21227)',files+'dlm_uploads/2020/01/21227-SparRigging.pdf'],
  martin:['Tyrone G. Martin, Constitution Close Up: letters and logbooks on masts, colours, stern and figurehead','Tyrone G. Martin, Constitution Close Up: Briefe und Logbücher zu Masten, Farben, Heck und Galionsfigur',files+'dlm_uploads/2020/01/closeup_martin.pdf'],
  facts:['USS Constitution Museum, facts on ship, guns and boats of 1812','USS Constitution Museum, Angaben zu Schiff, Geschützen und Booten von 1812',museum+'uss-constitution-facts/'],
  navy:['Naval History and Heritage Command, history of the ship','Naval History and Heritage Command, Geschichte des Schiffes','https://www.history.navy.mil/research/histories/ship-histories/danfs/c/constitution.html'],
  guerriere:['Naval History Magazine, May 2012, on the fight with the Guerriere','Naval History Magazine, Mai 2012, über das Gefecht mit der Guerriere','https://www.usni.org/magazines/naval-history-magazine/2012/may/americas-frigate-triumphs'],
  all:['All plans of the ship at the USS Constitution Museum','Alle Pläne des Schiffes beim USS Constitution Museum',page]
}
export const sheets={
  side:['Side view and rigging','Seitenansicht und Takelage'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],
  spar:['Spar deck','Oberes Deck'],gun:['Gun deck','Batteriedeck'],berth:['Berth deck','Wohndeck'],orlop:['Orlop','Orlopdeck'],hold:['Hold','Laderaum'],
  ends:['Stern, lines and bow','Heck, Linienriss und Bug'],fittings:['Fittings enlarged','Ausrüstung vergrößert']
}
export const notes={
  side:['The yards are drawn turned fore and aft, so their true length can be seen. At sea they stood across the ship.','Die Rahen sind längs gedreht gezeichnet, damit ihre wahre Länge zu sehen ist. Auf See standen sie quer zum Schiff.'],
  long:['The ship cut open along the middle. Cabins and guns along the side are shown behind the cut.','Das Schiff, der Länge nach in der Mitte aufgeschnitten. Kammern und Geschütze an der Seite erscheinen hinter dem Schnitt.'],
  cross:['Move the cut along the ship. The shape at every place is worked out from the waterlines of the draught of 1794.','Verschieben Sie den Schnitt entlang des Schiffes. Die Form an jeder Stelle ist aus den Wasserlinien des Risses von 1794 berechnet.'],
  spar:['Ladders, capstan, wheel and boats stand as on the plan of 1931. The guns are those of the year chosen above.','Niedergänge, Gangspill, Steuerrad und Boote stehen wie im Plan von 1931. Die Geschütze sind die des oben gewählten Jahres.'],
  gun:['Ports after the draught of 1794, everything else after the plan of 1931. The anchor chains shown there came later and are left out.','Pforten nach dem Riss von 1794, alles andere nach dem Plan von 1931. Die dort gezeigten Ankerketten kamen später und fehlen hier.'],
  berth:['Walls and names follow the inboard profile of 1931. The number of cabins along the sides is assumed.','Wände und Namen folgen dem Längsschnitt von 1931. Die Zahl der Kammern an den Seiten ist angenommen.'],
  orlop:['Two decks with the open main hold between them. Rooms and names follow the plan of 1927.','Zwei Decks, dazwischen der offene Laderaum. Räume und Namen folgen dem Plan von 1927.'],
  hold:['Stores aft, pump well at the main mast, casks amidships and powder forward.','Hinten Vorräte, am Großmast der Pumpensod, mittschiffs Fässer und vorn das Pulver.'],
  ends:['Left the stern, in the middle the frames, right the bow. The carvings are drawn freely after descriptions.','Links das Heck, in der Mitte die Spanten, rechts der Bug. Das Schnitzwerk ist frei nach Beschreibungen gezeichnet.'],
  fittings:['Single fittings at a larger scale, drawn as was usual for a ship of this size.','Einzelne Teile in größerem Maßstab, gezeichnet wie bei einem Schiff dieser Größe üblich.']
}
const royal=(en,de)=>({name:[`${en} royal yard`,`${de}`],text:['The highest yard of this mast, for light winds.','Die oberste Rah dieses Mastes, für leichten Wind.']})
const royalSail=(en,de)=>({name:[`${en} royal`,`${de}`],text:['The highest and smallest square sail of this mast.','Das oberste und kleinste Rahsegel dieses Mastes.']})
const own={
  hull:{more:['In August 1812 a sailor saw a British shot fail to pierce her and cried: “Huzza! Her sides are made of iron!” So she became Old Ironsides.','Im August 1812 sah ein Matrose, wie eine britische Kugel nicht durchschlug, und rief: „Hurra! Ihre Seiten sind aus Eisen!“ So wurde sie zu Old Ironsides.']},
  wales:{more:['White band in 1812: the logbook has it painted white in April 1811. As built it was yellow ochre.','Weißes Band 1812: Laut Logbuch wurde es im April 1811 weiß gestrichen. Nach dem Bau war es ockergelb.']},
  sparDeck:{name:['Spar deck','Oberes Deck'],text:['The open deck above the guns, from the stern to the bow. She was steered and fought from here. Its light upper battery made her stronger than the frigates of other navies.','Das offene Deck über der Batterie, vom Heck bis zum Bug. Von hier wurde gesteuert und das Gefecht geführt. Seine leichtere obere Batterie machte sie stärker als die Fregatten anderer Marinen.']},
  berthDeck:{name:['Berth deck','Wohndeck'],text:['No guns stand here. About 450 men lived on board in 1812. Officers slept aft in cabins, the crew forward in hammocks, the sick right in the bow.','Hier stehen keine Geschütze. 1812 lebten etwa 450 Mann an Bord. Hinten schliefen die Offiziere in Kammern, davor die Mannschaft in Hängematten, ganz vorn die Kranken.']},
  foreOrlop:{name:['Fore orlop','Vorderes Orlopdeck'],text:['A separate low deck before the main hold, with sail rooms and the general storeroom. The way to the powder led through it.','Ein eigenes niedriges Deck vor dem Laderaum mit Segelkammern und dem großen Vorratsraum. Hier führte der Weg zum Pulver hindurch.']},
  waist:{name:['Waist with the boats','Kuhl mit den Booten'],text:['A long opening above the gun deck. Beams lie across it, and the boats rest on them.','Eine lange Öffnung über dem Batteriedeck. Balken liegen quer darüber, und auf ihnen stehen die Boote.']},
  netting:{name:['Netting','Netze'],text:['As built, waist and forecastle had no solid side. Netting on iron stanchions closed them. By 1809 solid bulwarks had taken its place.','Nach dem Bau hatten Kuhl und Back keine feste Seite. Netze an eisernen Stützen schlossen sie ab. Bis 1809 traten feste Schanzkleider an ihre Stelle.']},
  lowerGuns:{name:['Gun deck battery','Hauptbatterie'],text:['Thirty long guns for shot of 24 pounds, fifteen a side. Most frigates of the time carried 18-pounders. A gun needed 7 to 14 men and reached about 1,200 yards, 1.1 km.','Dreißig lange Geschütze für Kugeln von 24 Pfund, fünfzehn auf jeder Seite. Die meisten Fregatten der Zeit hatten 18-Pfünder. Ein Geschütz brauchte 7 bis 14 Mann und reichte etwa 1.200 Yards, 1,1 km.']},
  carronades:{more:['Twenty-four 32-pounders stood here in 1812. They needed 4 to 8 men each and reached about 400 yards.','1812 standen hier vierundzwanzig 32-Pfünder. Jede brauchte 4 bis 8 Mann und reichte etwa 400 Yards.']},
  quarterGuns:{more:['As built the quarterdeck had seven ports a side. Lists of the first guns differ: the Navy names 16 for shot of 18 pounds and ten or more for 12 pounds. Seven a side are drawn.','Nach dem Bau hatte das Achterdeck sieben Pforten auf jeder Seite. Die Listen der ersten Geschütze weichen ab: Die Marine nennt 16 für 18 Pfund und zehn oder mehr für 12 Pfund. Gezeichnet sind sieben je Seite.']},
  chaser:{name:['Bow chaser','Jagdgeschütz'],text:['One long 18-pounder in 1812. It could be moved to fire ahead. Its exact place is assumed.','1812 ein langer 18-Pfünder. Er ließ sich so stellen, dass er nach vorn feuerte. Der genaue Platz ist angenommen.']},
  figurehead:{text:['As built, Hercules with his club, after a design of William Rush. A collision with the USS President destroyed him in September 1804. After that she carried only a carved scroll, as in 1812. Both are drawn freely.','Nach dem Bau Herkules mit der Keule, entworfen von William Rush. Ein Zusammenstoß mit der USS President zerstörte ihn im September 1804. Danach trug sie nur noch eine geschnitzte Volute, so auch 1812. Beide sind frei gezeichnet.']},
  sternBody:{text:['As built with an eagle in the middle between Liberty and Justice. In 1808 a simpler stern took its place. The carving is drawn freely.','Nach dem Bau mit einem Adler in der Mitte zwischen Freiheit und Gerechtigkeit. 1808 kam ein schlichteres Heck. Das Schnitzwerk ist frei gezeichnet.']},
  sternWindows:{text:['They light the cabin of the captain. In October 1812, after the fight with the Guerriere, five carved drops between them were renewed.','Sie geben der Kajüte des Kapitäns Licht. Im Oktober 1812, nach dem Gefecht mit der Guerriere, wurden fünf geschnitzte Gehänge dazwischen erneuert.']},
  gallery:{more:['Its windows and carving stand on the draught of 1794.','Fenster und Schnitzwerk stehen auf dem Riss von 1794.']},
  greatCabin:{name:['After cabin','Hintere Kajüte'],text:['The room of the captain, or of a commodore, right below the stern windows, with a stateroom on either side.','Der Raum des Kapitäns oder eines Kommodore, direkt an den Heckfenstern, mit einer Schlafkammer auf jeder Seite.']},
  diningCabin:{name:['Captain’s cabin','Kajüte des Kapitäns'],text:['Two guns on each side stood in the cabin. Before a fight the walls came down and it became part of the battery.','Auf jeder Seite standen zwei Geschütze in der Kajüte. Vor einem Gefecht wurden die Wände entfernt, und sie wurde Teil der Batterie.']},
  officers:{name:['Officers’ cabins','Kammern der Offiziere'],text:['Small rooms along both sides of the wardroom.','Kleine Räume auf beiden Seiten der Offiziersmesse.']},
  steerage:{name:['Steerage','Steerage'],text:['Quarters of the midshipmen and other junior officers, between wardroom and crew.','Unterkunft der Midshipmen und anderer junger Offiziere, zwischen Offiziersmesse und Mannschaft.']},
  pantry:{name:['Wardroom pantry','Anrichte der Offiziere'],text:['Dishes and stores for the officers’ table, right aft around the tiller.','Geschirr und Vorräte für den Tisch der Offiziere, ganz hinten um die Ruderpinne.']},
  sickBerth:{name:['Sick bay','Krankenrevier'],text:['For the sick, forward on the berth deck. A locker for medicines lay before it.','Für die Kranken, vorn im Wohndeck. Davor lag ein Spind für Arzneien.']},
  surgeon:{name:['Rooms of the surgeon’s mates','Kammern der Hilfsärzte'],text:['On both sides of the cockpit, close to the wounded.','Auf beiden Seiten des Cockpits, nahe bei den Verwundeten.']},
  orlopStores:{name:['Store rooms of purser, captain and marines','Vorratsräume von Zahlmeister, Kapitän und Marineinfanterie'],text:['Four small rooms between cockpit and cable tier.','Vier kleine Räume zwischen Cockpit und Ankertauen.']},
  wetStores:{name:['Purser’s wet stores','Nasse Vorräte des Zahlmeisters'],text:['Vinegar, molasses and other goods in casks. The purser sold part of his stores to the crew.','Essig, Melasse und andere Waren in Fässern. Einen Teil seiner Vorräte verkaufte der Zahlmeister an die Mannschaft.']},
  store:{name:['After hold','Hinterer Laderaum'],text:['The narrow space under the after orlop. The plan of 1931 puts a magazine right aft here. What lay here in 1812 is not known.','Der schmale Raum unter dem hinteren Orlopdeck. Der Plan von 1931 zeigt hier ganz hinten eine Pulverkammer. Was 1812 hier lag, ist nicht bekannt.']},
  sailRoom:{name:['Sail rooms','Segelkammern'],text:['Spare canvas on both sides of the passage to the magazine.','Ersatzsegel auf beiden Seiten des Gangs zur Pulverkammer.']},
  storeroom:{name:['General storeroom','Großer Vorratsraum'],text:['Boatswain and carpenter kept rope, tools and spare parts on its shelves.','Bootsmann und Zimmermann hatten auf den Regalen Tauwerk, Werkzeug und Ersatzteile.']},
  paint:{name:['Paint and oil room','Raum für Farbe und Öl'],text:['Right in the bow, far from the galley fire.','Ganz vorn im Bug, weit weg vom Feuer der Kombüse.']},
  boats:{more:['In 1812 she had a launch of 36 feet, two whaleboats, four cutters and a gig. Two of them are drawn.','1812 hatte sie eine Barkasse von 36 Fuß, zwei Walboote, vier Kutter und eine Gig. Zwei davon sind gezeichnet.']},
  ensign:{name:['Flag with fifteen stripes','Flagge mit fünfzehn Streifen'],text:['From 1795 to 1818 the flag of the United States had fifteen stars and fifteen stripes.','Von 1795 bis 1818 hatte die Flagge der Vereinigten Staaten fünfzehn Sterne und fünfzehn Streifen.']},
  boom:{name:['Spanker boom','Besanbaum'],text:['56 feet long. It reaches far over the stern and spreads the foot of the spanker.','56 Fuß lang. Er ragt weit über das Heck hinaus und hält die Unterkante des Besans.']},
  mainMast:{more:['Built up from many pieces and held by iron hoops. In June 1803 it consisted of 28 pieces.','Aus vielen Stücken zusammengesetzt und von Eisenringen gehalten. Im Juni 1803 waren es 28 Teile.']},
  mainRoyalYard:royal('Main','Großroyalrah'),foreRoyalYard:royal('Fore','Vorroyalrah'),mizzenRoyalYard:royal('Mizzen','Kreuzroyalrah'),mainRoyalSail:royalSail('Main','Großroyal'),foreRoyalSail:royalSail('Fore','Vorroyal'),mizzenRoyalSail:royalSail('Mizzen','Kreuzroyal')
}
const sure={
  plan:{draught:'hull bodyPlan wales stem keel rudder transoms lowerGuns gallery cathead steps mainShrouds foreShrouds mizzenShrouds head hawse',profile:'keelson pillars berthDeck wardroom pantry steerage sickBerth spiritRoom wetStores mainMast foreMast mizzenMast tiller magazine',spar:'sparDeck waist capstan wheel skylight',gun:'gunDeck greatCabin diningCabin bedPlace galley manger bitts handPumps mainHatch foreHatch ladder',orlop:'orlop foreOrlop breadRoom cockpit surgeon orlopStores cables sailRoom storeroom paint lightRoom hold',
    rig:'bowsprit gaff boom mainYard mainTopYard mainGallantYard mainRoyalYard foreYard foreTopYard foreGallantYard foreRoyalYard crossjack mizzenTopYard mizzenGallantYard mizzenRoyalYard spritsailYard stays'},
  record:{martin:'figurehead sternBody sternWindows netting quarterGuns',facts:'carronades chaser boats'},
  derived:{draught:'bowView futtocks rail',profile:'well officers',rig:'mainCourse mainTopsail mainGallantSail mainRoyalSail foreCourse foreTopsail foreGallantSail foreRoyalSail mizzenTopsail mizzenGallantSail mizzenRoyalSail mizzenSail jib staysail lines'}
}
/** Ids that are named above but stand on no sheet. */
export const unused=drawn=>[...Object.keys(own),...Object.values(sure).flatMap(o=>Object.values(o).join(' ').split(' '))].filter(id=>!drawn.includes(id))
export const partsOf=(drawn,cuts)=>words(drawn,{...sure,own,spars,cuts,rule:['After the spar and rigging plan of the Navy.','Nach dem Takelplan der Marine.']})
export const story=[
  ['1794',['Six frigates','Sechs Fregatten'],['On 27 March Congress ordered six frigates. The draught by Joshua Humphreys is the plan on which these drawings rest.','Am 27. März bestellte der Kongress sechs Fregatten. Der Riss von Joshua Humphreys ist der Plan, auf dem diese Zeichnungen beruhen.']],
  ['1797',['Launched at Boston','Stapellauf in Boston'],['On 21 October at Edmund Hartt’s yard. On 23 July 1798 she put to sea.','Am 21. Oktober auf der Werft von Edmund Hartt. Am 23. Juli 1798 ging sie in See.']],
  ['1804',['Off Tripoli','Vor Tripolis'],['Flagship of Edward Preble. In August she fired on the ships and batteries of the harbour.','Flaggschiff von Edward Preble. Im August beschoss sie Schiffe und Batterien des Hafens.']],
  ['1812',['A narrow escape','Knapp entkommen'],['In July a British squadron nearly caught her in a calm. Her men towed her with boats and hauled her forward on anchors until she got away.','Im Juli hätte ein britisches Geschwader sie bei Flaute fast gefangen. Die Männer schleppten sie mit Booten und zogen sie an Ankern vorwärts, bis sie entkam.']],
  ['1812',['The Guerriere','Die Guerriere'],['On 19 August Isaac Hull beat the British frigate in about half an hour. From this day she was called Old Ironsides.','Am 19. August besiegte Isaac Hull die britische Fregatte in etwa einer halben Stunde. Seit diesem Tag heißt sie Old Ironsides.']],
  ['1812',['The Java','Die Java'],['On 29 December William Bainbridge beat the frigate Java off Brazil.','Am 29. Dezember besiegte William Bainbridge vor Brasilien die Fregatte Java.']],
  ['1815',['Two ships in one evening','Zwei Schiffe an einem Abend'],['On 20 February Charles Stewart took the Cyane and the Levant.','Am 20. Februar nahm Charles Stewart die Cyane und die Levant.']],
  ['1844',['Around the world','Um die Welt'],['In March John Percival left on a voyage around the world that took 30 months.','Im März brach John Percival zu einer Weltumsegelung auf, die 30 Monate dauerte.']],
  ['1931',['Restored','Wiederhergestellt'],['After four years in the yard at Boston she was in commission again on 1 July and visited 90 ports. The plans used here were drawn during this work.','Nach vier Jahren auf der Werft in Boston war sie am 1. Juli wieder im Dienst und besuchte 90 Häfen. Bei dieser Arbeit entstanden die hier benutzten Pläne.']]
]
export const doubts=[
  ['Hull and ports come from the draught of 1794, rooms and fittings mostly from plans of 1927 to 1931. The ship was changed often in between. What the rooms looked like in 1812 is only partly known.','Rumpf und Pforten stammen aus dem Riss von 1794, Räume und Einbauten meist aus Plänen von 1927 bis 1931. Dazwischen wurde das Schiff oft verändert. Wie die Räume 1812 aussahen, ist nur zum Teil bekannt.'],
  ['The decks are placed by the heights written on the draught. On the plan of 1931 they lie about a foot higher and are less curved.','Die Decks liegen nach den Höhen, die auf dem Riss stehen. Im Plan von 1931 liegen sie etwa einen Fuß höher und sind weniger gekrümmt.'],
  ['Masts and yards follow the later rigging plan. Lists of 1801 give the same length for main and fore mast, but another for the mizzen. The masts stand as on the draught. The fore mast stands about three and a half feet further aft today.','Masten und Rahen folgen dem späteren Takelplan. Listen von 1801 nennen für Groß- und Fockmast dieselbe Länge, für den Kreuzmast eine andere. Die Masten stehen wie im Riss. Heute steht der Fockmast gut einen Meter weiter hinten.'],
  ['Most lengths of upper masts and yards were measured on the plan, thicknesses are partly estimated.','Die meisten Längen von Stengen und Rahen sind im Plan gemessen, die Dicken teils geschätzt.'],
  ['Where the single 18-pounder stood and which spar deck ports had guns in 1812 is assumed.','Wo der einzelne 18-Pfünder stand und welche oberen Pforten 1812 Geschütze hatten, ist angenommen.'],
  ['Figurehead, eagle and carvings are drawn freely. So are furniture, casks and most small fittings.','Galionsfigur, Adler und Schnitzwerk sind frei gezeichnet, ebenso Möbel, Fässer und die meisten kleinen Teile.']
]
