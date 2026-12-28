// What the overview of the Christian orders tells of monasteries: which order each ground plan of src/plans.js belongs to,
// three model plans with their rooms, the day of monks and nuns by the hour, and the offices of a house.
// Sources: docs/historical-maps.md, "Christian monastic orders".

// Ids of the plans by order. Those under '' belonged to no order.
export const planOrders={
  '':['iona','lindisfarne','clonmacnoise','glendalough'],
  coptic:['anthony','macarius'],syriac:['simeon'],
  orthodox:['sinai','marsaba','lavra','vatopedi','iviron','hilandar','simonopetra','meteora','hosiosloukas','patmos','gelati','studenica','decani','rila','sergius','kirillov','solovki'],
  benedictines:['montecassino','subiaco','saintgall','bobbio','montsaintmichel','farfa','glastonbury','reichenau','fulda','ottobeuren','lorsch','corvey','einsiedeln','melk','pannonhalma','montserrat','weingarten','hirsau','marialaach'],
  cluny:['cluny'],camaldolese:['camaldoli'],carthusians:['chartreuse','certosapavia'],fontevrault:['fontevraud'],
  cistercians:['citeaux','clairvaux','fontenay','tintern','rievaulx','fountains','heiligenkreuz','fossanova','eberbach','maulbronn','wienhausen','poblet','esrum','alcobaca'],
  premonstratensians:['premontre'],knightstemplar:['tomar'],franciscans:['assisi'],dominicans:['batalha'],
  brigittines:['vadstena'],hieronymites:['guadalupe','escorial'],paulines:['jasnagora']
}
export const orderOf=Object.fromEntries(Object.entries(planOrders).flatMap(([order,ids])=>ids.map(id=>[id,order])))

// Model plans, 400 by 300 with north at the top. A room: kind, shape as [x,y,w,h] or a path, where its number stands,
// name and text in English and German. Rooms without a name only fill the picture.
const cells=[]
for(let i=0;i<6;i++)cells.push(['x',[226+i*26,38,16,13]],['o',[226+i*26,26,24,12]],['x',[226+i*26,215,16,13]],['o',[226+i*26,228,24,12]])
for(let i=0;i<5;i++)cells.push(['x',[362,66+i*28,13,16]],['o',[375,66+i*28,12,25]])
export const models=[
  {id:'abbey',name:['An abbey','Eine Abtei'],about:['The common pattern of Benedictines and Cistercians, for monks and nuns alike. All rooms lie around the cloister, so that one could go dry-shod from bed to church and from church to table.','Das übliche Muster der Benediktiner und Zisterzienser, für Mönche wie für Nonnen. Alle Räume liegen um den Kreuzgang, sodass man trockenen Fußes vom Bett in die Kirche und von der Kirche zu Tisch kam.'],
    path:'M8 8H392V292H8Z',rooms:[
    ['h','M0 262Q120 250 200 266T400 258V270Q300 276 200 278T0 274Z'],
    ['o',[290,28,70,46],[325,51],['Cemetery','Friedhof'],['Monks and nuns were buried beside the choir of their church.','Mönche und Nonnen wurden neben dem Chor ihrer Kirche begraben.']],
    ['o',[290,190,78,52],[329,216],['Gardens','Gärten'],['Herbs for the sick grew beside the infirmary, vegetables and fruit near the kitchen.','Kräuter für die Kranken wuchsen beim Krankenhaus, Gemüse und Obst nahe der Küche.']],
    ['A',[136,104,72,68],[172,138],['Cloister','Kreuzgang'],['The centre of daily life. The oldest sat and worked in the walk beside the church, which had the sun. Novices were taught in the east walk.','Die Mitte des täglichen Lebens. Die Ältesten saßen und arbeiteten im sonnigen Gang an der Kirche. Im Ostgang lernten die Novizen.'],'walk'],
    ['t','M88 52H196V32H226V52H262Q278 52 278 70T262 88H226V104H196V88H88Z',[160,70],['Church','Kirche'],['The heart of the house, where all met seven times a day and once at night. In the north it stood on the north side, as a shelter from the wind. Behind a grille or a screen, the nuns sang apart from the people.','Das Herz des Hauses, in dem sich alle siebenmal am Tag und einmal in der Nacht trafen. Im Norden stand sie an der Nordseite, als Schutz vor dem Wind. Hinter einem Gitter oder einer Schranke sangen die Nonnen, getrennt vom Volk.']],
    ['x',[211,104,30,22],[226,115],['Chapter house','Kapitelsaal'],['Here a chapter of the rule was read each morning. The house settled its business, and faults were named and punished.','Hier wurde jeden Morgen ein Kapitel der Regel gelesen. Man beriet die Geschäfte, und Verstöße wurden genannt und bestraft.']],
    ['x',[211,128,24,40],[223,148],['Dormitory','Schlafsaal'],['On the upper floor, with stairs into the church for the night service. All slept in their clothes, in one room at first, and a candle burned until morning.','Im Obergeschoss, mit einer Treppe in die Kirche für den Gottesdienst in der Nacht. Alle schliefen in ihren Kleidern, zuerst in einem einzigen Raum, und eine Kerze brannte bis zum Morgen.']],
    ['x',[211,172,24,24],[223,184],['Warming room','Wärmestube'],['The one common fire. In England it burned from 1 November until Easter.','Das einzige gemeinsame Feuer. In England brannte es vom 1. November bis Ostern.']],
    ['x',[160,175,26,56],[173,203],['Refectory','Refektorium'],['The dining hall, as far from the church as possible because of noise and smells. All ate in silence while one read aloud. Cistercians built it at a right angle to the cloister, others along it.','Der Speisesaal, wegen Lärm und Gerüchen möglichst weit von der Kirche. Alle aßen schweigend, während einer vorlas. Bei den Zisterziensern stand er quer zum Kreuzgang, bei anderen längs.']],
    ['x',[132,175,24,28],[144,189],['Kitchen','Küche'],['The brothers cooked in weekly turns. Beans, vegetables and soup were the base of the meal.','Die Brüder kochten wochenweise im Wechsel. Bohnen, Gemüse und Suppe waren die Grundlage des Essens.']],
    ['x',[108,92,25,111],[120,146],['Cellar and lay brothers','Keller und Laienbrüder'],['Stores below. In Cistercian houses the lay brothers, who worked the fields, lived above and in the west, apart from the monks.','Unten die Vorräte. Bei den Zisterziensern lebten die Laienbrüder, die die Felder bestellten, darüber und im Westen, getrennt von den Mönchen.']],
    ['x',[290,104,54,34],[317,121],['Infirmary','Krankenhaus'],['For the sick and the old, often with a chapel and a kitchen of its own. The Rule of Benedict puts their care above all else.','Für Kranke und Alte, oft mit eigener Kapelle und Küche. Die Regel Benedikts stellt ihre Pflege über alles andere.']],
    ['x',[40,52,30,38],[55,71],['Guest house','Gästehaus'],['Travellers, pilgrims and relatives stayed here, away from the cloister.','Reisende, Pilger und Verwandte wohnten hier, abseits der Klausur.']],
    ['f',[14,126,22,32],[25,142],['Gatehouse and almonry','Torhaus und Almosenhaus'],['A wise old porter answered every knock. The poor received food and clothes here, and boys were sometimes taught.','Ein weiser alter Pförtner antwortete auf jedes Klopfen. Hier bekamen die Armen Essen und Kleidung, und manchmal lernten hier Jungen.']],
    ['x',[60,236,42,20],[81,246],['Mill and workshops','Mühle und Werkstätten'],['Benedict wanted water, mill, garden and workshops within the walls, so that nobody had to leave.','Benedikt wollte Wasser, Mühle, Garten und Werkstätten innerhalb der Mauern, damit niemand hinausgehen musste.']]
  ]},
  {id:'charterhouse',name:['A charterhouse','Eine Kartause'],about:['Carthusians live as hermits side by side. Each has a small house with a garden. They meet in church, and only on Sundays and feasts at table.','Kartäuser leben als Einsiedler Seite an Seite. Jeder hat ein kleines Haus mit Garten. Sie treffen sich in der Kirche und nur an Sonn- und Festtagen bei Tisch.'],
    path:'M10 14H392V286H10Z',rooms:[
    ...cells,
    ['A',[226,66,122,136],[287,120],['Great cloister','Großer Kreuzgang'],['A long walk joins the cells. The graves often lie in the middle of the green.','Ein langer Gang verbindet die Zellen. In der Mitte des Grüns liegen oft die Gräber.'],'walk'],
    ['A',[278,150,34,30],[295,165],['Cemetery','Friedhof'],['The monks are buried within sight of the cells.','Die Mönche werden in Sichtweite der Zellen begraben.']],
    ['x',[362,94,13,16],[368,102],['A cell','Eine Zelle'],['A house for one: store room and workshop below, above them a small library and the room with bed, table, stove and a place to pray. A brother puts the food through a hatch beside the door.','Ein Haus für einen: unten Vorratsraum und Werkstatt, darüber eine kleine Bibliothek und der Raum mit Bett, Tisch, Ofen und einem Platz zum Beten. Das Essen reicht ein Bruder durch eine Luke neben der Tür.'],'here'],
    ['o',[375,94,12,25],[381,115],['Garden of a cell','Garten einer Zelle'],['Every monk digs his own.','Jeder Mönch bestellt seinen eigenen.'],'here'],
    ['t','M122 66H198Q212 66 212 80T198 94H122Z',[160,80],['Church','Kirche'],['Small and plain. The monks sing the night service here for two and a half to three hours.','Klein und schlicht. Hier singen die Mönche zweieinhalb bis drei Stunden lang den Gottesdienst der Nacht.']],
    ['A',[142,104,46,38],[165,123],['Small cloister','Kleiner Kreuzgang'],['The rooms that all share lie around it.','Um ihn liegen die gemeinsamen Räume.'],'walk'],
    ['x',[191,104,22,38],[202,123],['Chapter house','Kapitelsaal'],['For the meetings of the community.','Für die Versammlungen der Gemeinschaft.']],
    ['x',[142,145,46,20],[165,155],['Refectory','Refektorium'],['Used on Sundays and feasts. On other days each eats alone.','Nur an Sonn- und Festtagen genutzt. An den anderen Tagen isst jeder allein.']],
    ['x',[117,104,22,61],[128,135],['Library and prior','Bibliothek und Prior'],['The prior has a cell like the others, near the entrance.','Der Prior hat eine Zelle wie die anderen, nahe am Eingang.']],
    ['x','M40 180H104V240H40ZM52 192H92V228H52Z',[46,186],['Court of the lay brothers','Hof der Laienbrüder'],['Brothers cook, bake, build and farm, so that the monks can keep their silence.','Brüder kochen, backen, bauen und bestellen das Land, damit die Mönche ihr Schweigen halten können.']],
    ['x',[40,60,44,24],[62,72],['Guests','Gäste'],['Outside the silence of the great cloister.','Außerhalb der Stille des großen Kreuzgangs.']],
    ['f',[4,122,20,28],[14,136],['Gate','Tor'],['The only way in.','Der einzige Eingang.']]
  ]},
  {id:'eastern',name:['A monastery of the East','Ein Kloster des Ostens'],about:['On Mount Athos, in the Balkans, in Russia and in the deserts the church stands free in the middle of the court. Cells and stores lean against a wall like that of a fortress. No two are alike.','Auf dem Athos, auf dem Balkan, in Russland und in den Wüsten steht die Kirche frei in der Mitte des Hofs. Zellen und Vorräte lehnen sich an eine Mauer wie bei einer Festung. Keines gleicht dem anderen.'],
    path:'M52 40L330 26 372 128 340 268 84 276 28 160Z',rooms:[
    ['f','M52 40L330 26 372 128 340 268 84 276 28 160ZM78 64L313 52 344 130 316 244 98 250 58 160Z',[340,190],['Wall and cells','Mauer und Zellen'],['Monks or nuns live in the ranges along the wall, several floors high. Raids of pirates and nomads made the wall necessary.','Mönche oder Nonnen wohnen in den Flügeln an der Mauer, mehrere Stockwerke hoch. Überfälle von Piraten und Nomaden machten die Mauer nötig.']],
    ['t','M196 124H214Q216 110 230 110T246 124H262Q276 126 276 140T262 156H246Q244 170 230 170T214 156H196Z',[228,140],['Main church','Hauptkirche'],['The katholikon. On Mount Athos it has round bays to the north and south for two choirs that answer each other.','Das Katholikon. Auf dem Athos hat es im Norden und Süden runde Buchten für zwei Chöre, die einander antworten.']],
    ['x','M100 120H122V104H142V120H164V158H142V174H122V158H100Z',[132,139],['Refectory','Refektorium'],['The trapeza, often opposite the door of the church, for the way from service to table is short. Its walls are painted like those of the church.','Die Trapeza, oft gegenüber der Kirchentür, denn vom Gottesdienst zum Essen ist es nicht weit. Ihre Wände sind bemalt wie die der Kirche.']],
    ['h','M180 132A8 8 0 1 0 180.1 132Z',[180,140],['Fountain','Brunnen'],['The phiale, a basin under a small dome, where the water is blessed.','Die Phiale, ein Becken unter einer kleinen Kuppel, in dem das Wasser geweiht wird.']],
    ['f',[284,60,28,28],[298,74],['Tower','Turm'],['The last refuge, and a safe place for books and treasures.','Die letzte Zuflucht und ein sicherer Ort für Bücher und Schätze.']],
    ['t','M256 206H274Q282 206 282 214T274 222H256Z',[267,214],['Chapels','Kapellen'],['Large houses have a dozen or more, also between the cells.','Große Häuser haben ein Dutzend oder mehr, auch zwischen den Zellen.']],
    ['x',[120,206,56,24],[148,218],['Stores, bakery, guests','Vorräte, Bäckerei, Gäste'],['Oil, wine and grain, an oven, and rooms for pilgrims.','Öl, Wein und Korn, ein Backofen und Räume für Pilger.']],
    ['f',[186,246,34,34],[203,263],['Gate','Tor'],['The only entrance, closed at sunset. In the desert some houses had none and pulled visitors up in a basket.','Der einzige Eingang, bei Sonnenuntergang geschlossen. In der Wüste hatten manche Häuser keinen und zogen Besucher in einem Korb hinauf.']],
    ['o','M344 40H392V116L376 120 340 34Z',[374,74],['Gardens and fields','Gärten und Felder'],['Vines, olives and vegetables lie outside the wall.','Wein, Oliven und Gemüse liegen außerhalb der Mauer.']]
  ]}
]

// Kinds of hours with their colours.
export const hours={p:['Prayer','Gebet','#b04a33'],r:['Reading and study','Lesung und Studium','#2f6f8f'],w:['Work','Arbeit','#5f8a3c'],m:['Meals','Mahlzeiten','#d39a2c'],c:['Council and talk','Rat und Gespräch','#8a6a9e'],s:['Rest and sleep','Ruhe und Schlaf','#4a5568']}
// Days from midnight: hour at which each part begins, its kind and what is done. figure: order, second figure or not.
const night=[[0,'p','Matins and Lauds in the dark church','Matutin und Laudes in der dunklen Kirche'],[1.75,'s','Back to bed for the second sleep','Zurück ins Bett zum zweiten Schlaf'],[7,'p','Prime at daybreak','Prim bei Tagesanbruch'],
  [7.4,'m','Washing in the cloister, then a little bread with ale or wine, taken standing','Waschen im Kreuzgang, dann etwas Brot mit Bier oder Wein, im Stehen'],[8.5,'p','Morning mass','Morgenmesse'],[9,'c','Chapter: a piece of the rule, business and faults','Kapitel: ein Stück der Regel, Geschäfte und Verstöße'],
  [9.5,'c','Talk in the cloister, now it is allowed','Gespräch im Kreuzgang, jetzt ist es erlaubt'],[10,'p','High mass','Hochamt'],[11,'m','Dinner in silence, one reads aloud','Mittagessen in Stille, einer liest vor']]
export const days=[
  {name:['An abbey in winter','Eine Abtei im Winter'],figure:['benedictines',0],about:['English monks of the late Middle Ages','Englische Mönche im späten Mittelalter'],parts:[...night,
    [12,'w','Work: writing, teaching, kitchen, accounts, garden','Arbeit: Schreiben, Unterricht, Küche, Rechnungen, Garten'],[17,'p','Vespers','Vesper'],[17.75,'m','Supper on great feasts, on other days only a drink','Abendessen an hohen Festen, sonst nur ein Getränk'],
    [18.5,'r','One reads to all in the chapter house','Einer liest allen im Kapitelsaal vor'],[19,'p','Compline, then silence','Komplet, dann Schweigen'],[19.5,'s','Asleep by half past seven','Um halb acht im Bett']]},
  {name:['A nunnery in summer','Ein Frauenkloster im Sommer'],figure:['benedictines',1],about:['Nuns kept the same hours. In summer all goes an hour later, with a rest at noon','Nonnen hielten dieselben Zeiten. Im Sommer ist alles eine Stunde später, mit einer Ruhe am Mittag'],parts:[...night,
    [11.6,'s','An hour of rest in the heat','Eine Stunde Ruhe in der Hitze'],[12.6,'p','None','Non'],[13,'w','Work: needlework, books, teaching girls, accounts, garden','Arbeit: Handarbeit, Bücher, Unterricht für Mädchen, Rechnungen, Garten'],[18,'p','Vespers','Vesper'],
    [18.75,'m','Supper: one good dish, with cheese or fruit','Abendessen: ein gutes Gericht, dazu Käse oder Obst'],[19.5,'r','One reads to all in the chapter house','Eine liest allen im Kapitelsaal vor'],[20,'p','Compline, then silence','Komplet, dann Schweigen'],[20.5,'s','Asleep by half past eight','Um halb neun im Bett']]},
  {name:['A charterhouse','Eine Kartause'],figure:['carthusians',0],about:['The hermits’ day as told in 1908. Almost all of it is spent alone','Der Tag der Einsiedler nach einem Bericht von 1908. Fast alles geschieht allein'],parts:[
    [0,'p','Matins and Lauds, sung in church for up to three hours','Matutin und Laudes, bis zu drei Stunden in der Kirche gesungen'],[2.25,'s','Second sleep','Zweiter Schlaf'],[5.5,'p','The bell wakes him. Prime in the cell','Die Glocke weckt ihn. Prim in der Zelle'],[6.75,'p','Mass in church','Messe in der Kirche'],
    [8,'w','Prayer, reading and work in the cell','Gebet, Lesung und Arbeit in der Zelle'],[10,'m','Dinner from the hatch, alone','Mittagessen aus der Luke, allein'],[10.75,'s','Free time in his garden or cell','Freie Zeit in seinem Garten oder seiner Zelle'],[12.25,'r','None, then reading, study and handiwork','Non, dann Lesung, Studium und Handarbeit'],
    [14.75,'p','Vespers in church','Vesper in der Kirche'],[16,'m','A light supper, then study','Ein leichtes Abendessen, dann Studium'],[17.75,'p','Compline in the cell','Komplet in der Zelle'],[18.5,'s','First sleep','Erster Schlaf'],[22.75,'p','He rises to pray in the cell','Er steht auf und betet in der Zelle'],[23.75,'p','To church for Matins','In die Kirche zur Matutin']]}
]
export const partAt=(day,hour)=>day.parts.findLast(([from])=>from<=hour)

// Who does what: names for men and women, and what the office brings.
export const offices=[
  ['Abbot and abbess','Abt und Äbtissin','Rule the house for life and answer for every soul. Euphemia of Wherwell doubled her nuns from 40 to 80 and built them an infirmary, a mill and gardens before 1257.','Leiten das Haus auf Lebenszeit und haften für jede Seele. Euphemia von Wherwell verdoppelte die Zahl ihrer Nonnen von 40 auf 80 und baute vor 1257 ein Krankenhaus, eine Mühle und Gärten.'],
  ['Prior and prioress','Prior und Priorin','Second in rank. Keep order in the cloister and make the round with a lantern at night.','Die Zweiten im Rang. Halten Ordnung in der Klausur und gehen nachts mit der Laterne herum.'],
  ['Cantor','Kantor und Kantorin','Leads the singing and keeps the books and the archive.','Leitet den Gesang und hütet Bücher und Archiv.'],
  ['Sacristan','Sakristan und Sakristanin','Cares for church, candles, vestments and bells.','Sorgt für Kirche, Kerzen, Gewänder und Glocken.'],
  ['Cellarer','Cellerar und Cellerarin','Buys and stores all food, and hires the servants. Often away at farms and markets.','Kauft und lagert alle Lebensmittel und stellt die Dienstleute ein. Oft auf Höfen und Märkten unterwegs.'],
  ['Infirmarian','Krankenbruder und Krankenschwester','Looks after the sick and the old, and must be gentle and good-tempered.','Pflegt Kranke und Alte und muss sanft und guter Laune sein.'],
  ['Almoner','Almosenier','Gives food and clothes to the poor and visits the old and the blind.','Gibt den Armen Essen und Kleidung und besucht Alte und Blinde.'],
  ['Guest master','Gastmeister und Gastmeisterin','Receives travellers. The good name of the house depends on this office.','Empfängt die Reisenden. An diesem Amt hängt der gute Ruf des Hauses.'],
  ['Chamberlain','Kämmerer','Looks after clothes, shoes and bedding and gives the old ones to the poor.','Kümmert sich um Kleidung, Schuhe und Betten und gibt das Alte den Armen.'],
  ['Novice master','Novizenmeister und Novizenmeisterin','Teaches the newcomers for a year and tests whether they should stay.','Unterrichtet die Neuen ein Jahr lang und prüft, ob sie bleiben sollen.']
]

// What a figure is called, by the first letter of its habit and its family.
const names={monk:['Monk','Mönch'],friar:['Friar','Bettelmönch'],canon:['Canon','Chorherr'],brother:['Brother','Bruder'],priest:['Priest','Priester'],knight:['Knight','Ritter'],nun:['Nun','Nonne'],canoness:['Canoness','Chorfrau'],sister:['Sister','Schwester']}
function kind([figure],family,key){
  if(figure==='X')return names.knight
  if(figure==='C')return key==='holyghosthosp'?names.canon:key==='christianschools'?names.brother:names.priest
  if(figure==='N')return key==='holysepulchre'?names.canoness:'KSP'.includes(family)&&!['sacredheart','goodshepherd'].includes(key)?names.sister:names.nun
  return family==='A'&&key!=='gilbertines'?names.canon:'FDCM'.includes(family)?names.friar:family==='K'?names.brother:names.monk
}
/** The figures of an order from overview.json as [name, habit, words, source], none to two. */
export function figuresOf(way,family){
  const [key,,,,,,,spec,words,source]=way
  return [spec&&[kind(spec,family,key),spec,words,source],way[13]].filter(Boolean)
}
