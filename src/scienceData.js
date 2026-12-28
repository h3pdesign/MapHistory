import {Atom,Cog,Earth,FlaskConical,HeartPulse,Leaf,Orbit,PawPrint,Pi,Telescope} from 'lucide'
import {labs} from './scienceLabs.js'

// Fields, cultures and periods of the science section. The entries come from scripts/science.py.
// Fields: id, name, symbol, colour, what the field is about, and pages that belong to it. The nine colours stay apart for
// colour-blind readers too, and the first of each pair carries white symbols and text.
export const fields=[
  {id:'plants',name:['Plants','Pflanzen'],icon:Leaf,colour:'light-dark(#04890d,#86e05a)',
    text:['From the healing plants of an Egyptian papyrus to a seed vault in the Arctic ice. For a long time people collected what heals. Then they learned to sort, name and breed plants, and at last to understand how a leaf lives on light.','Von den Heilpflanzen eines ägyptischen Papyrus bis zum Saatguttresor im Eis der Arktis. Lange sammelten die Menschen, was heilt. Dann lernten sie, Pflanzen zu ordnen, zu benennen und zu züchten, und schließlich, wie ein Blatt vom Licht lebt.'],
    links:[['#forster','Journeys of the explorers','Reisen der Entdecker']]},
  {id:'animals',name:['Animals','Tiere'],icon:PawPrint,colour:'light-dark(#833500,#f28c38)',
    text:['Aristotle opens fish on Lesbos, a stork brings an arrow from Africa, and a fisherman’s net brings up an animal thought to be long extinct. The entries tell of new species, of lost ones, and of how animals see, sing and learn.','Aristoteles öffnet Fische auf Lesbos, ein Storch bringt einen Pfeil aus Afrika mit, und in einem Fischernetz liegt ein Tier, das als längst ausgestorben gilt. Die Einträge erzählen von neuen und verlorenen Arten und davon, wie Tiere sehen, singen und lernen.'],
    links:[['#forster','Journeys of the explorers','Reisen der Entdecker']]},
  {id:'medicine',name:['Medicine','Medizin'],icon:HeartPulse,colour:'light-dark(#d62a55,#f4537c)',
    text:['Doctors observed first and explained later. The path leads from wounds on a papyrus and the pulse in Alexandria to germs, vaccines and the reading of the human genome.','Ärzte beobachteten zuerst und erklärten später. Der Weg führt von den Wunden auf einem Papyrus und dem Puls in Alexandria zu Erregern, Impfstoffen und zum entzifferten Erbgut des Menschen.'],
    links:[['#history?area=ŝ','German inventors and doctors','Deutsche Erfinder und Ärzte']]},
  {id:'astronomy',name:['Astronomy','Astronomie'],icon:Telescope,colour:'light-dark(#7440e0,#9a78fa)',
    text:['The sky was the first thing that people calculated in advance. The Earth lost its place in the middle, then the Sun did too, and at last our galaxy became one among many.','Der Himmel war das Erste, was Menschen vorausberechneten. Die Erde verlor ihren Platz in der Mitte, dann auch die Sonne, und am Ende war unsere Galaxie eine von vielen.'],
    links:[['#moon','Flights to the Moon','Flüge zum Mond']]},
  {id:'mathematics',name:['Mathematics','Mathematik'],icon:Pi,colour:'light-dark(#9a1585,#e25cc4)',
    text:['Clay tablets, ropes for altars, counting rods and proofs: every culture calculated in its own way. Our numerals come from India by way of Baghdad, our idea of a proof from the Greeks.','Tontafeln, Schnüre für Altäre, Rechenstäbe und Beweise: Jede Kultur rechnete auf ihre Weise. Unsere Ziffern kommen über Bagdad aus Indien, unsere Vorstellung vom Beweis von den Griechen.'],links:[]},
  {id:'physics',name:['Physics','Physik'],icon:Atom,colour:'light-dark(#0b5cc1,#3ea6fa)',
    text:['What is the world made of, and what moves it? Democritus thought of atoms and Archimedes calculated with levers. Two thousand years later experiment and mathematics came together, and most modern machines follow from that.','Woraus besteht die Welt, und was bewegt sie? Demokrit dachte sich Atome, Archimedes rechnete mit Hebeln. Zweitausend Jahre später fanden Experiment und Mathematik zusammen, und daraus folgen die meisten modernen Maschinen.'],links:[]},
  {id:'chemistry',name:['Chemistry','Chemie'],icon:FlaskConical,colour:'light-dark(#946a00,#dcc634)',
    text:['Alchemists learned to distil and to handle acids. In the 18th century chemists weighed even gases, and so the elements appeared one after another.','Alchemisten lernten zu destillieren und mit Säuren umzugehen. Im 18. Jahrhundert wogen Chemiker sogar Gase, und so kam ein Element nach dem anderen zum Vorschein.'],links:[]},
  {id:'earth',name:['The Earth','Die Erde'],icon:Earth,colour:'light-dark(#078388,#34e2c6)',
    text:['How large, how old and how restless is the Earth? Eratosthenes measured it with a shadow. That its continents drift was only proved in the 1960s, by stripes on the sea floor.','Wie groß, wie alt und wie unruhig ist die Erde? Eratosthenes maß sie mit einem Schatten. Dass ihre Kontinente wandern, bewiesen erst in den 1960er Jahren Streifen auf dem Meeresboden.'],links:[]},
  {id:'technology',name:['Technology','Technik'],icon:Cog,colour:'light-dark(#3e4d5a,#98a8b5)',
    text:['Mostly machines and buildings of the Greeks and Romans: cranes, water mills, glass, concrete, geared devices. Later inventions have a gallery of their own.','Vor allem Maschinen und Bauten der Griechen und Römer: Kräne, Wassermühlen, Glas, Beton, Geräte mit Zahnrädern. Spätere Erfindungen haben eine eigene Galerie.'],links:[]}
]
// Cultures: id, name, the civilisation of the comparison, what they gave to science, and maps.
export const cultures=[
  {id:'greek',name:['Greeks','Griechen'],civ:'greece',
    text:['Greek thinkers asked for causes instead of gods and wanted proofs. They worked in Miletus, Athens and Syracuse, and above all in Alexandria, where kings paid for a library and scholars. Many went on writing in Greek under Roman rule, such as Hero, Ptolemy and Galen. Much is known only from later authors.','Griechische Denker fragten nach Ursachen statt nach Göttern und wollten Beweise. Sie wirkten in Milet, Athen und Syrakus und vor allem in Alexandria, wo Könige eine Bibliothek und Gelehrte bezahlten. Viele schrieben auch unter römischer Herrschaft weiter griechisch, etwa Heron, Ptolemaios und Galen. Vieles ist nur durch spätere Autoren bekannt.'],
    links:[['#history?area=G','Map of Greece','Karte von Griechenland'],['#history?area=ģ','Greek and Roman historians','Griechische und römische Historiker']]},
  {id:'roman',name:['Romans','Römer'],civ:'rome',
    text:['The Romans took over Greek knowledge and built with it on a large scale: concrete, blown glass, heated floors, rows of water mills. Pliny and Celsus collected what was known. Their entries also include Greeks who worked for Rome.','Die Römer übernahmen griechisches Wissen und bauten damit im Großen: Beton, geblasenes Glas, beheizte Böden, Reihen von Wassermühlen. Plinius und Celsus sammelten, was man wusste. Zu ihren Einträgen gehören auch Griechen, die für Rom arbeiteten.'],
    links:[['#history?area=R','Map of the Roman Empire','Karte des Römischen Reiches'],['#history?area=ģ','Greek and Roman historians','Griechische und römische Historiker']]},
  {id:'egyptian',name:['Egyptians','Ägypter'],civ:'egypt',
    text:['Egyptian papyri are the oldest books on healing and calculating that can still be read. They set out cases and problems one after another, with the answer, but seldom ask why. Priests watched the stars to know the hours of the night and the time of the flood.','Ägyptische Papyri sind die ältesten lesbaren Bücher über Heilen und Rechnen. Sie reihen Fälle und Aufgaben mit ihrer Lösung aneinander, fragen aber selten nach dem Warum. Priester beobachteten die Sterne, um die Stunden der Nacht und die Zeit der Flut zu kennen.'],
    links:[['#history?area=E','Map of Egypt','Karte von Ägypten']]},
  {id:'mesopotamian',name:['Mesopotamians','Mesopotamier'],civ:'mesopotamia',
    text:['Scribes in Babylon calculated in sixties on wet clay and wrote down the sky night after night for centuries. From these rows of numbers they could foretell eclipses. The Greeks took over their data, their signs of the zodiac and their division of the circle.','Schreiber in Babylon rechneten auf feuchtem Ton mit der Sechzig und hielten jahrhundertelang Nacht für Nacht den Himmel fest. Aus diesen Zahlenreihen sagten sie Finsternisse voraus. Die Griechen übernahmen ihre Daten, ihre Tierkreiszeichen und ihre Teilung des Kreises.'],
    links:[['#history?area=S','Map of Mesopotamia','Karte von Mesopotamien']]},
  {id:'persian',name:['Persians','Perser'],civ:'persia',
    text:['Many of the greatest scholars of the Middle Ages were Persians, among them Avicenna, al-Biruni and Omar Khayyam. They mostly wrote in Arabic, the language of science. Observatories in Maragha and Samarkand measured the stars more exactly than anyone before.','Viele der größten Gelehrten des Mittelalters waren Perser, unter ihnen Avicenna, al-Biruni und Omar Chayyam. Sie schrieben meist arabisch, in der Sprache der Wissenschaft. Sternwarten in Maragha und Samarkand vermaßen die Sterne genauer als alle vor ihnen.'],
    links:[['#history?area=4','Map of Persia','Karte von Persien']]},
  {id:'indian',name:['Indians','Inder'],civ:'india',
    text:['From India come the ten digits and the rules for zero. Mathematicians there often wrote in verse, which pupils learned by heart. In Kerala they found endless series for the circle around 1400, long before Europe. In the 20th century Raman and Bose carried on from there.','Aus Indien kommen die zehn Ziffern und die Regeln für die Null. Mathematiker schrieben dort oft in Versen, die Schüler auswendig lernten. In Kerala fanden sie um 1400 unendliche Reihen für den Kreis, lange vor Europa. Im 20. Jahrhundert machten Raman und Bose sich einen Namen.'],
    links:[['#history?area=J','Map of India','Karte von Indien']]},
  {id:'chinese',name:['Chinese','Chinesen'],civ:'china',
    text:['Chinese astronomers were officials: every new star and every comet had to be reported to the court. So their records reach back more than two thousand years, and researchers still use them. Encyclopaedias described remedies, tools and crafts. Recipes from old books helped to find a remedy for malaria in 1972.','Chinesische Astronomen waren Beamte: Jeder neue Stern und jeder Komet musste dem Hof gemeldet werden. Darum reichen ihre Aufzeichnungen über zweitausend Jahre zurück, und Forschende nutzen sie bis heute. Enzyklopädien beschrieben Heilmittel, Werkzeuge und Handwerk. Rezepte aus alten Büchern halfen 1972, ein Mittel gegen Malaria zu finden.'],
    links:[['#history?area=C','Map of ancient China','Karte des alten China'],['#history?area=ø','Map of modern China','Karte des modernen China']]},
  {id:'islamic',name:['Arabic-speaking scholars','Gelehrte in arabischer Sprache'],civ:'caliphates',
    text:['In Baghdad, Cairo and Córdoba scholars translated Greek, Persian and Indian books and tested what they said. Muslims, Christians and Jews worked in the same language, Arabic. Algebra, optics and the science of remedies grew there, and from the 11th century Europe learned from them.','In Bagdad, Kairo und Córdoba übersetzten Gelehrte griechische, persische und indische Bücher und prüften, was darin stand. Muslime, Christen und Juden arbeiteten in derselben Sprache, dem Arabischen. Algebra, Optik und Arzneikunde wuchsen dort, und seit dem 11. Jahrhundert lernte Europa davon.'],
    links:[['#history?area=L','Map of the caliphates','Karte der Kalifate']]},
  {id:'maya',name:['Maya','Maya'],civ:'maya',
    text:['The Maya had a sign for zero and counted days over thousands of years. Their tables follow Venus and the eclipses with small errors only. Spanish priests burned nearly all their books, and just four are left.','Die Maya hatten ein Zeichen für die Null und zählten Tage über Jahrtausende. Ihre Tafeln folgen der Venus und den Finsternissen mit nur kleinen Fehlern. Spanische Priester verbrannten fast alle ihre Bücher, nur vier sind geblieben.'],
    links:[['#history?area=Y','Map of the Maya','Karte der Maya']]},
  {id:'european',name:['Europeans','Europäer'],civ:'europe',
    text:['For a long time Europe learned from ancient and Arabic books. From the 16th century on people measured and tested for themselves, printed the results and argued about them in public. Academies, universities and later industry paid for research, and expeditions brought plants, animals and knowledge from the colonies, often without naming those who had it first.','Lange lernte Europa aus antiken und arabischen Büchern. Seit dem 16. Jahrhundert maß und prüfte man selbst, druckte die Ergebnisse und stritt öffentlich darüber. Akademien, Universitäten und später die Industrie bezahlten Forschung, und Expeditionen brachten Pflanzen, Tiere und Wissen aus den Kolonien, oft ohne die zu nennen, die es zuerst hatten.'],
    links:[['#history?area=5','Renaissance','Renaissance'],['#history?area=ą','The Enlightenment','Die Aufklärung']]},
  {id:'american',name:['Americas','Amerika'],
    text:['The entries reach from an Aztec book of healing plants to the great telescopes. In the 20th century the United States became the leading country of research, helped by many scholars who had fled from Europe.','Die Einträge reichen von einem aztekischen Buch der Heilpflanzen bis zu den großen Teleskopen. Im 20. Jahrhundert wurden die USA zum führenden Land der Forschung, auch durch viele Gelehrte, die aus Europa geflohen waren.'],
    links:[['#history?area=ä','History of the USA','Geschichte der USA']]},
  {id:'african',name:['Finds in Africa','Funde in Afrika'],
    text:['Finds from Africa tell where humans come from. The entries also show animals and plants that people there had long known when researchers from Europe gave them Latin names.','Funde aus Afrika erzählen, woher der Mensch kommt. Die Einträge zeigen auch Tiere und Pflanzen, die Menschen dort längst kannten, als Forschende aus Europa ihnen lateinische Namen gaben.'],
    links:[['#history?area=F','African kingdoms','Afrikanische Reiche']]},
  {id:'other',name:['Other countries and international','Andere Länder und international'],
    text:['Korea, the Khmer, Japan, Australia and Vietnam have too few entries here for halls of their own, so they share this one. Beside them stands what many countries did together, from the end of smallpox to the first picture of a black hole.','Korea, die Khmer, Japan, Australien und Vietnam haben hier zu wenige Einträge für eigene Säle und teilen sich diesen. Daneben steht, was viele Länder gemeinsam schafften, vom Ende der Pocken bis zum ersten Bild eines Schwarzen Lochs.']}
]
// Periods: first and last year, name, text.
export const periods=[
  [-1900,-601,['Before the Greeks','Vor den Griechen'],['The oldest writings on wounds, triangles and the stars come from Egypt and Mesopotamia.','Die ältesten Schriften über Wunden, Dreiecke und die Sterne kommen aus Ägypten und Mesopotamien.']],
  [-600,-101,['The Greek world','Die griechische Welt'],['Philosophers seek causes, and Alexandria becomes the first centre of research.','Philosophen suchen nach Ursachen, und Alexandria wird zum ersten Zentrum der Forschung.']],
  [-100,499,['The Roman Empire','Das Römische Reich'],['Greek science meets Roman building, and engineers and doctors write their knowledge down.','Griechische Wissenschaft trifft auf römische Baukunst, und Ingenieure und Ärzte schreiben ihr Wissen auf.']],
  [500,1449,['The Middle Ages','Das Mittelalter'],['Baghdad, Cairo, Samarkand, India and China lead. Europe learns from Arabic books.','Bagdad, Kairo, Samarkand, Indien und China gehen voran. Europa lernt aus arabischen Büchern.']],
  [1450,1699,['The new science','Die neue Wissenschaft'],['Printing, voyages, telescope and microscope: people trust their own eyes more than old books.','Buchdruck, Seereisen, Fernrohr und Mikroskop: Man vertraut den eigenen Augen mehr als alten Büchern.']],
  [1700,1799,['The age of Enlightenment','Die Zeit der Aufklärung'],['Linnaeus gives everything a name, chemists weigh gases, and expeditions bring back whole shiploads of plants.','Linné gibt allem einen Namen, Chemiker wiegen Gase, und Expeditionen bringen ganze Schiffsladungen Pflanzen heim.']],
  [1800,1899,['The 19th century','Das 19. Jahrhundert'],['Cells, evolution, elements and germs: science becomes a profession.','Zellen, Evolution, Elemente und Erreger: Wissenschaft wird zum Beruf.']],
  [1900,1945,['1900 to 1945','1900 bis 1945'],['Relativity and quantum physics overturn the old picture of the world. Many researchers have to flee from the National Socialists.','Relativitätstheorie und Quantenphysik werfen das alte Weltbild um. Viele Forschende müssen vor den Nationalsozialisten fliehen.']],
  [1946,2026,['Since 1946','Seit 1946'],['Research becomes international and large: genomes, particles, space, and the climate of the Earth.','Forschung wird international und groß: Erbgut, Teilchen, Weltraum und das Klima der Erde.']]
]
/** The entry that stands large at the head of each period. */
export const leads=['Plimpton 322, triangles in clay','Aristotle studies the animals of a lagoon','Antikythera mechanism','Al-Farisi explains the rainbow','Air grows thinner on the mountain','Cuvier proves that animals die out','HMS Challenger explores the deep sea','Hubble finds galaxies beyond our own','Fountains on a moon of Saturn']
/** Place of a year on the timeline, 0 to 1. Each period gets a share that leaves room for its entries. */
const shares=[.066,.102,.117,.11,.12,.1,.165,.115,.105],starts=shares.map((_,i)=>shares.slice(0,i).reduce((a,b)=>a+b,0))
export const placeOf=year=>{
  const i=Math.max(0,periods.findLastIndex(([from])=>year>=from)),[from,to]=periods[i]
  return starts[i]+shares[i]*Math.min(1,Math.max(0,(year-from)/(to+1-from)))
}
/** The filters of an address such as #science?culture=greek&field=plants. Unknown values are left out. ?lab=id leads to the entry of an experiment. */
/** The section on atoms stands beside the nine fields. It takes its entries from physics and chemistry: those of its experiments and these. */
export const atoms={id:'atoms',name:['Atoms','Atome'],icon:Orbit,colour:'light-dark(#2b3a8f,#93a5ff)',
  text:['Nobody can see an atom with the eye. Yet Maxwell calculated how molecules fly, Thomson found a part of the atom, Rutherford its nucleus, and in the end light and matter turned out to be wave and grain at once. The most famous experiments stand here to be tried.','Kein Auge kann ein Atom sehen. Und doch berechnete Maxwell, wie Moleküle fliegen, Thomson fand einen Teil des Atoms, Rutherford seinen Kern, und am Ende waren Licht und Materie Welle und Korn zugleich. Die berühmtesten Versuche stehen hier zum Ausprobieren.'],links:[]}
export const halls=[...fields,atoms]
export const ofAtoms=new Set([...labs.filter(({atom})=>atom).flatMap(({entries})=>entries),
  '-430 Democritus explains the world by atoms','1803 Dalton\'s atomic theory','1895 Röntgen discovers X-rays','1912 X-rays show the inside of crystals',
  '1924 Bose counts light in a new way','1930 Cyclotron','1932 Chadwick discovers the neutron','1935 Yukawa predicts the meson',
  '1939 Pauling explains how atoms hold together','1949 Radiocarbon tells the age','1956 The ghost particle is caught','1956 Madame Wu shows that nature knows left from right',
  '1964 Quarks, the smallest parts','1981 Scanning tunnelling microscope','1982 Particles that stay linked over a distance','1995 Atoms march in step',
  '1998 Neutrinos have a mass','2004 Graphene','2008 Large Hadron Collider starts','2012 The Higgs boson is found'
])
/** Tells whether an entry belongs to a field or to the section on atoms. */
export const within=(row,field)=>field==='atoms'?ofAtoms.has(row[0]+' '+row[1]):row[2]===field
export function filtersOf(address,rows,paths=[]){
  const query=new URLSearchParams(address.split('?')[1]),known=(name,list)=>list.some(({id})=>id===query.get(name))?query.get(name):''
  const entry=query.get('entry')||labs.find(({id})=>id===query.get('lab'))?.entries[0]
  return {field:known('field',halls),culture:known('culture',cultures),path:paths.find(([id])=>id===query.get('path'))?.[0]||'',entry:entry&&rows.find(row=>row[0]+' '+row[1]===entry)||null}
}
/** The entries that fit field, culture and search words, which may name people and places in both languages. */
export function matching(rows,{field='',culture='',words=''}){
  const plain=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),parts=plain(words).split(/\s+/).filter(Boolean)
  return rows.filter(row=>(!field||within(row,field))&&(!culture||row[3]===culture)&&(!parts.length||(text=>parts.every(part=>text.includes(part)))(plain([row[0],row[1],row[5],...row.slice(9,13),...row[15].flat()].join(' ')))))
}
