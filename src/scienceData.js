import {Atom,Cog,Earth,FlaskConical,HeartPulse,Leaf,PawPrint,Pi,Telescope} from 'lucide'

// Fields, cultures and periods of the science section. The entries come from scripts/science.py.
// Fields: id, name, symbol, colour, what the field is about, and pages that belong to it.
export const fields=[
  {id:'plants',name:['Plants','Pflanzen'],icon:Leaf,colour:'light-dark(#3b7a2e,#8fc97d)',
    text:['From the healing plants of an Egyptian papyrus to a seed vault in the Arctic ice. For a long time people collected what heals. Then they learned to sort, name and breed plants, and at last to understand how a leaf lives on light.','Von den Heilpflanzen eines ägyptischen Papyrus bis zum Saatguttresor im Eis der Arktis. Lange sammelten die Menschen, was heilt. Dann lernten sie, Pflanzen zu ordnen, zu benennen und zu züchten, und schließlich, wie ein Blatt vom Licht lebt.'],
    links:[['#forster','Journeys of the explorers','Reisen der Entdecker']]},
  {id:'animals',name:['Animals','Tiere'],icon:PawPrint,colour:'light-dark(#a3581c,#e8a66b)',
    text:['Aristotle opens fish on Lesbos, a stork brings an arrow from Africa, and a fisherman’s net brings up an animal thought to be long extinct. The entries tell of new species, of lost ones, and of how animals see, sing and learn.','Aristoteles öffnet Fische auf Lesbos, ein Storch bringt einen Pfeil aus Afrika mit, und in einem Fischernetz liegt ein Tier, das als längst ausgestorben gilt. Die Einträge erzählen von neuen und verlorenen Arten und davon, wie Tiere sehen, singen und lernen.'],
    links:[['#forster','Journeys of the explorers','Reisen der Entdecker']]},
  {id:'medicine',name:['Medicine','Medizin'],icon:HeartPulse,colour:'light-dark(#b03a48,#f0959f)',
    text:['Doctors observed first and explained later. The path leads from wounds on a papyrus and the pulse in Alexandria to germs, vaccines and the reading of the human genome.','Ärzte beobachteten zuerst und erklärten später. Der Weg führt von den Wunden auf einem Papyrus und dem Puls in Alexandria zu Erregern, Impfstoffen und zum entzifferten Erbgut des Menschen.'],
    links:[['#history?area=ŝ','German inventors and doctors','Deutsche Erfinder und Ärzte']]},
  {id:'astronomy',name:['Astronomy','Astronomie'],icon:Telescope,colour:'light-dark(#3d4fa8,#a3b1f5)',
    text:['The sky was the first thing that people calculated in advance. The Earth lost its place in the middle, then the Sun did too, and at last our galaxy became one among many.','Der Himmel war das Erste, was Menschen vorausberechneten. Die Erde verlor ihren Platz in der Mitte, dann auch die Sonne, und am Ende war unsere Galaxie eine von vielen.'],
    links:[['#moon','Flights to the Moon','Flüge zum Mond']]},
  {id:'mathematics',name:['Mathematics','Mathematik'],icon:Pi,colour:'light-dark(#7a3f9d,#cf9cec)',
    text:['Clay tablets, ropes for altars, counting rods and proofs: every culture calculated in its own way. Our numerals come from India by way of Baghdad, our idea of a proof from the Greeks.','Tontafeln, Schnüre für Altäre, Rechenstäbe und Beweise: Jede Kultur rechnete auf ihre Weise. Unsere Ziffern kommen über Bagdad aus Indien, unsere Vorstellung vom Beweis von den Griechen.'],links:[]},
  {id:'physics',name:['Physics','Physik'],icon:Atom,colour:'light-dark(#1c6f9c,#7fc4ea)',
    text:['What is the world made of, and what moves it? Democritus thought of atoms and Archimedes calculated with levers. Two thousand years later experiment and mathematics came together, and most modern machines follow from that.','Woraus besteht die Welt, und was bewegt sie? Demokrit dachte sich Atome, Archimedes rechnete mit Hebeln. Zweitausend Jahre später fanden Experiment und Mathematik zusammen, und daraus folgen die meisten modernen Maschinen.'],links:[]},
  {id:'chemistry',name:['Chemistry','Chemie'],icon:FlaskConical,colour:'light-dark(#8a6d00,#e0c25a)',
    text:['Alchemists learned to distil and to handle acids. In the 18th century chemists weighed even gases, and so the elements appeared one after another.','Alchemisten lernten zu destillieren und mit Säuren umzugehen. Im 18. Jahrhundert wogen Chemiker sogar Gase, und so kam ein Element nach dem anderen zum Vorschein.'],links:[]},
  {id:'earth',name:['The Earth','Die Erde'],icon:Earth,colour:'light-dark(#8c5a4a,#dba793)',
    text:['How large, how old and how restless is the Earth? Eratosthenes measured it with a shadow. That its continents drift was only proved in the 1960s, by stripes on the sea floor.','Wie groß, wie alt und wie unruhig ist die Erde? Eratosthenes maß sie mit einem Schatten. Dass ihre Kontinente wandern, bewiesen erst in den 1960er Jahren Streifen auf dem Meeresboden.'],links:[]},
  {id:'technology',name:['Technology','Technik'],icon:Cog,colour:'light-dark(#4f6068,#a9bcc5)',
    text:['Mostly machines and buildings of the Greeks and Romans: cranes, water mills, glass, concrete, geared devices. Later inventions have a gallery of their own.','Vor allem Maschinen und Bauten der Griechen und Römer: Kräne, Wassermühlen, Glas, Beton, Geräte mit Zahnrädern. Spätere Erfindungen haben eine eigene Galerie.'],links:[]}
]
// Cultures: id, name, the civilisation of the comparison, and a text where there is more to say.
export const cultures=[
  {id:'greek',name:['Greeks','Griechen'],civ:'greece',
    text:['Greek thinkers asked for causes instead of gods and wanted proofs. They worked in Miletus, Athens and Syracuse, and above all in Alexandria, where kings paid for a library and scholars. Many went on writing in Greek under Roman rule, such as Hero, Ptolemy and Galen. Much is known only from later authors.','Griechische Denker fragten nach Ursachen statt nach Göttern und wollten Beweise. Sie wirkten in Milet, Athen und Syrakus und vor allem in Alexandria, wo Könige eine Bibliothek und Gelehrte bezahlten. Viele schrieben auch unter römischer Herrschaft weiter griechisch, etwa Heron, Ptolemaios und Galen. Vieles ist nur durch spätere Autoren bekannt.'],
    links:[['#history?area=G','Map of Greece','Karte von Griechenland'],['#history?area=ģ','Greek and Roman historians','Griechische und römische Historiker']]},
  {id:'roman',name:['Romans','Römer'],civ:'rome',
    text:['The Romans took over Greek knowledge and built with it on a large scale: concrete, blown glass, heated floors, rows of water mills. Pliny and Celsus collected what was known. Their entries also include Greeks who worked for Rome.','Die Römer übernahmen griechisches Wissen und bauten damit im Großen: Beton, geblasenes Glas, beheizte Böden, Reihen von Wassermühlen. Plinius und Celsus sammelten, was man wusste. Zu ihren Einträgen gehören auch Griechen, die für Rom arbeiteten.'],
    links:[['#history?area=R','Map of the Roman Empire','Karte des Römischen Reiches'],['#history?area=ģ','Greek and Roman historians','Griechische und römische Historiker']]},
  {id:'egyptian',name:['Egyptians','Ägypter'],civ:'egypt'},
  {id:'mesopotamian',name:['Mesopotamians','Mesopotamier'],civ:'mesopotamia'},
  {id:'persian',name:['Persians','Perser'],civ:'persia'},
  {id:'indian',name:['Indians','Inder'],civ:'india'},
  {id:'chinese',name:['Chinese','Chinesen'],civ:'china'},
  {id:'islamic',name:['Arabic-speaking scholars','Gelehrte in arabischer Sprache'],civ:'caliphates'},
  {id:'maya',name:['Maya','Maya'],civ:'maya'},
  {id:'european',name:['Europeans','Europäer'],civ:'europe'},
  {id:'american',name:['Americas','Amerika']},
  {id:'african',name:['Finds in Africa','Funde in Afrika']},
  {id:'other',name:['Other countries and international','Andere Länder und international']}
]
// Periods: first and last year, name, text.
export const periods=[
  [-1800,-601,['Before the Greeks','Vor den Griechen'],['The oldest writings on wounds, triangles and the stars come from Egypt and Mesopotamia.','Die ältesten Schriften über Wunden, Dreiecke und die Sterne kommen aus Ägypten und Mesopotamien.']],
  [-600,-101,['The Greek world','Die griechische Welt'],['Philosophers seek causes, and Alexandria becomes the first centre of research.','Philosophen suchen nach Ursachen, und Alexandria wird zum ersten Zentrum der Forschung.']],
  [-100,499,['The Roman Empire','Das Römische Reich'],['Greek science meets Roman building, and engineers and doctors write their knowledge down.','Griechische Wissenschaft trifft auf römische Baukunst, und Ingenieure und Ärzte schreiben ihr Wissen auf.']],
  [500,1449,['The Middle Ages','Das Mittelalter'],['Baghdad, Cairo, Samarkand, India and China lead. Europe learns from Arabic books.','Bagdad, Kairo, Samarkand, Indien und China gehen voran. Europa lernt aus arabischen Büchern.']],
  [1450,1699,['The new science','Die neue Wissenschaft'],['Printing, voyages, telescope and microscope: people trust their own eyes more than old books.','Buchdruck, Seereisen, Fernrohr und Mikroskop: Man vertraut den eigenen Augen mehr als alten Büchern.']],
  [1700,1799,['The age of Enlightenment','Die Zeit der Aufklärung'],['Linnaeus gives everything a name, chemists weigh gases, and expeditions bring back whole shiploads of plants.','Linné gibt allem einen Namen, Chemiker wiegen Gase, und Expeditionen bringen ganze Schiffsladungen Pflanzen heim.']],
  [1800,1899,['The 19th century','Das 19. Jahrhundert'],['Cells, evolution, elements and germs: science becomes a profession.','Zellen, Evolution, Elemente und Erreger: Wissenschaft wird zum Beruf.']],
  [1900,1945,['1900 to 1945','1900 bis 1945'],['Relativity and quantum physics overturn the old picture of the world. Many researchers have to flee from the National Socialists.','Relativitätstheorie und Quantenphysik werfen das alte Weltbild um. Viele Forschende müssen vor den Nationalsozialisten fliehen.']],
  [1946,2026,['Since 1946','Seit 1946'],['Research becomes international and large: genomes, particles, space, and the climate of the Earth.','Forschung wird international und groß: Erbgut, Teilchen, Weltraum und das Klima der Erde.']]
]
/** Place of a year on the timeline, 0 to 1. Each period gets a share that leaves room for its entries. */
const shares=[.055,.115,.15,.1,.12,.11,.16,.1,.09],starts=shares.map((_,i)=>shares.slice(0,i).reduce((a,b)=>a+b,0))
export const placeOf=year=>{
  const i=Math.max(0,periods.findLastIndex(([from])=>year>=from)),[from,to]=periods[i]
  return starts[i]+shares[i]*Math.min(1,Math.max(0,(year-from)/(to+1-from)))
}
/** The filters of an address such as #science?culture=greek&field=plants. Unknown values are left out. */
export function filtersOf(address,rows){
  const query=new URLSearchParams(address.split('?')[1]),known=(name,list)=>list.some(({id})=>id===query.get(name))?query.get(name):''
  const entry=query.get('entry')
  return {field:known('field',fields),culture:known('culture',cultures),entry:entry&&rows.find(row=>row[0]+' '+row[1]===entry)||null}
}
/** The entries that fit field, culture and search words, which may name people and places in both languages. */
export function matching(rows,{field='',culture='',words=''}){
  const plain=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),parts=plain(words).split(/\s+/).filter(Boolean)
  return rows.filter(row=>(!field||row[2]===field)&&(!culture||row[3]===culture)&&(!parts.length||(text=>parts.every(part=>text.includes(part)))(plain([row[0],row[1],row[5],...row.slice(9,13),...row[15].flat()].join(' ')))))
}
