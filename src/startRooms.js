// The four ways in from the start page, each a page of its own behind #start?ID, and the tiles at the top of those pages.
// What moves through the page itself, such as the large pictures above the cards, comes below the tiles, see src/start.js.
import {links} from './links.js'
import {battles} from './battles/index.js'
import {castles3d} from './castles/index.js'
import {lessons} from './lessons/index.js'
import {museums} from './museums.js'
import {startCities} from './startCities.js'
import {pages as walkPages,walks} from './walks/index.js'

const many=walks.length+walkPages.length
// id, name, text on the way in, sentence at the head of its page, picture.
export const ways=[
  {id:'explore',name:['Explore','Entdecken'],note:['Maps, journeys and battles through time','Karten, Reisen und Schlachten durch die Zeit'],image:'start/themes/mongols.avif',
    text:['The whole of history on a globe with a timeline. Choose a time, a journey or a battle, and look around.','Die ganze Geschichte auf einem Globus mit Zeitleiste. Wählen Sie eine Zeit, eine Reise oder eine Schlacht und sehen Sie sich um.']},
  {id:'museums',name:['Museums','Museen'],note:[`${museums.length} museums, from Egypt to the World Wars`,`${museums.length} Museen, von Ägypten bis zu den Weltkriegen`],image:'start/antiquity.webp',
    text:['Walk through them, from hall to hall. Another museum stands in front on each visit.','Gehen Sie hindurch, von Saal zu Saal. Bei jedem Besuch steht ein anderes Museum vorn.']},
  {id:'places',name:['3D places','Orte in 3D'],note:['Walk through cities, castles and ships','Gehen Sie durch Städte, Burgen und Schiffe'],image:'start/castle-neuschwanstein.webp',
    text:['Rebuilt from surveys and plans. Fly over them, or walk in at eye level.','Nachgebaut nach Vermessungen und Plänen. Fliegen Sie darüber, oder treten Sie ein und sehen Sie alles auf Augenhöhe.']},
  {id:'stories',name:['Stories','Geschichten'],note:['Sit back and be led, or test yourself','Lassen Sie sich führen, oder testen Sie Ihr Wissen'],image:'art/works/friedrich-wanderer-above-the-sea-of-fog.webp',
    text:['Five to eight minutes each, through maps, battles, ships and cities. Stop wherever you like.','Fünf bis acht Minuten lang, durch Karten, Schlachten, Schiffe und Städte. Halten Sie an, wo Sie möchten.']}
]
// Groups of tiles by page: name of the group, then name, text, address and picture of each tile. The first tile of a group marked large is twice as large.
export const tiles={
  explore:[
    {name:['Through time','Durch die Zeit'],large:true,tiles:[
      [['History of the World','Weltgeschichte'],['Every theme from the Ice Age to today','Jedes Thema von der Eiszeit bis heute'],links.history,'start/history.webp'],
      [['Rulers and family trees','Herrscher und Stammbäume'],['Who ruled Europe from 324 to today','Wer Europa von 324 bis heute regierte'],links.genealogy,'start/genealogy.webp'],
      [['Civilisations compared','Kulturen im Vergleich'],['Who could write, sail or cast iron, and when','Wer schreiben, segeln oder Eisen gießen konnte, und wann'],links.civilisations,'start/civilisations.webp'],
      [['World trade','Welthandel'],['Goods and routes since 3000 BCE','Waren und Wege seit 3000 v. Chr.'],links.trade,'start/themes/hanse.avif'],
      [['Social Spaces and Structures','Soziale Räume und Strukturen'],['Research, the PhD project','Forschung, das Promotionsprojekt'],links.research,'start/research.webp']]},
    {name:['On the way','Unterwegs'],large:true,tiles:[
      [['Discovering the World','Discovering the World'],['Journeys by sea, land, ice and air','Reisen über See, Land, Eis und durch die Luft'],links.expeditions,'start/journeys/magellan.avif'],
      [['Fly to the Moon','Zum Mond fliegen'],['Landings and flights in 3D','Landungen und Flüge in 3D'],links.moon,'start/moon.webp'],
      [['Zeppelin flyovers','Zeppelinflüge'],['Great journeys over mountains and seas','Große Fahrten über Berge und Meere'],links.zeppelins,'start/zeppelins.webp'],
      [['Travel routes','Reiserouten'],['Castles of the Rhine or Loire, day by day','Burgen am Rhein oder Schlösser der Loire, Tag für Tag'],links.routes,'start/castle-marksburg.webp'],
      [['History near you','Geschichte in Ihrer Nähe'],['Castles and old stones around you','Burgen und alte Steine rund um Sie'],links.near,'start/castle-wilhelmshoehe.webp']]},
    {name:['Battles and maps','Schlachten und Karten'],tiles:[
      [['Battles','Schlachten'],[`${battles.length} battles, phase by phase`,`${battles.length} Schlachten, Phase für Phase`],links.battles,'start/battles.webp'],
      [['Fleets in motion','Flotten in Bewegung'],['Squadrons at sea, day by day','Geschwader auf See, Tag für Tag'],links.fleets,'start/fleets-ships.webp'],
      [['Bombing war','Bombenkrieg'],['Germany’s cities, 1940 to 1945','Deutschlands Städte, 1940 bis 1945'],links.raids,'start/raids.webp'],
      [['Old maps in 3D','Alte Karten in 3D'],['Laid over the real terrain','Über das echte Gelände gelegt'],links.maps,'start/map-model.webp']]}
  ],
  places:[
    {name:['Walk in','Hineingehen'],large:true,tiles:[
      [['Walking tours in 3D','Rundgänge in 3D'],[`Titanic, Forum Romanum, Hagia Sophia, ${many} in all`,`Titanic, Forum Romanum, Hagia Sophia, ${many} insgesamt`],links.walks,'walks/titanic-large.avif'],
      [['Aboard the Bismarck','An Bord der Bismarck'],['Fourteen stops from bow to foretop','Vierzehn Orte vom Bug bis zum Vormars'],links.aboard,'start/aboard/cover.webp'],
      [['The Seven Wonders','Die Sieben Weltwunder'],['From Giza to the Colossus','Von Gizeh bis zum Koloss'],links.sites+'?hall=wonders','start/castle-colossus.webp'],
      [['Inside the great churches','In den großen Kirchen'],['Hagia Sophia, Chartres, St Peter’s','Hagia Sophia, Chartres, Petersdom'],links.walks+'?place=chartres','walks/chartres.webp'],
      [['Hanging Gardens of Babylon','Hängende Gärten von Babylon'],['Babylon, around 570 BCE','Babylon, um 570 v. Chr.'],links.walks+'?place=babylon','walks/babylon.webp']]},
    {name:['Look from above','Von oben'],tiles:[
      [['Cities in 3D','Städte in 3D'],[`${startCities.length} cities that grow through the years`,`${startCities.length} Städte, die über die Jahre wachsen`],links.cities,'start/city-rome.webp'],
      [['Castles and palaces','Burgen und Schlösser'],[`${castles3d.length} to turn, some to cut open`,`${castles3d.length} zum Drehen, einige zum Aufschneiden`],links.castles,'start/castle-krak.webp'],
      [['Sea battles in 3D','Seeschlachten in 3D'],['From Salamis to the Bismarck','Von Salamis bis zur Bismarck'],'#bismarck-3d','start/seabattles.webp'],
      [['The map of castles','Die Karte der Burgen'],['From the Atlantic to the Holy Land','Vom Atlantik bis ins Heilige Land'],links.history+'?area=ã&years=1000-1900&at=9,49,12','start/themes/castles.avif']]}
  ],
  stories:[
    {name:['Learn and collect','Lernen und sammeln'],tiles:[
      [['Lessons for schools','Unterricht für Schulen'],[`${lessons.length} lessons with sheets to print`,`${lessons.length} Stunden mit Blättern zum Drucken`],links.lessons,'countries/egypt/granary.webp'],
      [['History quiz','Geschichtsquiz'],['By subject, or the challenge of the day','Nach Themen, oder die Aufgabe des Tages'],links.quiz,'start/castle-hohenklingen.webp'],
      [['My passport','Mein Pass'],['Stamps and badges','Stempel und Abzeichen'],links.passport,'start/passport.webp'],
      [['Museum newspaper','Museumszeitung'],['Every day a new front page','Jeden Tag eine neue Titelseite'],links.newspaper,'start/history.webp']]}
  ]
}
