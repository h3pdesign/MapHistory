// Everything that the search on the start page looks through. Each entry: names in both languages, a line below the
// name, a link, and further words that find it.
import {battles} from './battles/index.js'
import {areas} from './maps.js'
import {links} from './links.js'
import {app} from './app.js'
import {records} from './records.js'
import {normalize} from './historyPanel.js'
import {fetch} from './files.js'
import {castles3d,kindOfCastle} from './castles/index.js'
import {regions} from './regions.js'
import germanNames from './de.json' with {type:'json'}
import {stories} from './stories/index.js'
import {lessons} from './lessons/index.js'
import {countries} from './countries/index.js'
import {routes} from './routes/index.js'
import {walks} from './walks/index.js'

const pages=[
  ['Walking tours in 3D','Rundgänge in 3D',links.walks,'walk inside hineingehen begehbar tour fuhrung innen interior 3d'],...walks.map(w=>[w.name[0]+': walk inside',w.name[1]+': Rundgang',links.walks+'?place='+w.id,'walking tour rundgang inside innen interior begehen 3d '+(w.words||'')]),  ['My collections','Meine Sammlungen',links.start+'?library','favourites favorites favoriten merkliste saved gespeichert bookmarks lesezeichen visited castles besuchte burgen carry on weiter'],
  ['What’s new','Neu auf Orbiseum',links.start+'?news','news neues neuigkeiten neuheiten updates latest aktuell'],
  ['Museums','Museen',links.start+'?museums','museum hall saal art kunst science wissenschaft inventions erfindungen'],
  ['Fleets in motion','Flotten in Bewegung',links.fleets,'ships schiffe squadrons geschwader seven years war siebenjahriger krieg voyages fahrten navy marine armada 1588 american war amerikanischer unabhangigkeitskrieg nile nil nelson trafalgar villeneuve tsushima spee emden coronel falkland lepanto ottoman osmanen galleys galeeren jutland skagerrak atlantic convoys geleitzuge u-boats u-boote pq 17 pearl harbor midway carriers flugzeugtrager'],
  ['Guided stories','Geführte Geschichten',links.start+'?stories','tour'],['Lessons for schools','Unterricht für Schulen',links.lessons,'school schule teacher lehrer worksheet arbeitsblatt arbeitsblatter tasks aufgaben print drucken history lesson geschichtsunterricht'],...app?[]:[['Make your own worksheet','Eigenes Arbeitsblatt erstellen',links.lessons+'?own','school schule teacher lehrer worksheet arbeitsblatt create print drucken tasks aufgaben']],['History near you','Geschichte in Ihrer Nähe',links.near,'near me around location nahe umgebung standort umkreis travel reise ausflug trip castles burgen'],['Travel routes','Reiserouten',links.routes,'trip tour journey holiday travel plan reise route reiseroute ausflug urlaub planen rundreise burgentour castle tour road trip'],...routes.map(r=>[...r.name,links.routes+'?id='+r.id,'travel route trip tour reise route rundreise ausflug urlaub']),['Museum newspaper','Museumszeitung',links.newspaper,'news nachrichten zeitung paper gazette today heute week woche day tag on this day an diesem tag'],['History quiz','Geschichtsquiz',links.quiz,'challenge of the day aufgabe des tages game spiel questions fragen practise uben raten guess test wissen knowledge puzzle ratsel'],['Guide for your first visit','Wegweiser für den ersten Besuch',links.guide,'start here where to begin anfang einstieg hier beginnen new visitor neu besucher tour tipps tips help hilfe children kinder family familie'],['Museum passport','Museumspass',links.passport,'my mein pass castle passport burgenpass stamps stempel badges abzeichen awards auszeichnungen visited castles besuchte burgen progress fortschritt'],['On this day','An diesem Tag',links.start+'?today','today heute jahrestag anniversary'],
  ['Maps in 3D','Karten in 3D',links.maps,'terrain relief gelande'],['Research','Forschung',links.research,'archaeology archaologie'],['Heat map of Danish sites','Dichtekarte dänischer Fundstellen',links.heritage,'archaeology archaologie heatmap denmark danemark fund og fortidsminder barrows grabhugel'],['Family trees of rulers','Stammbäume der Herrscher',links.genealogy,'genealogy genealogie kings konige emperors kaiser'],
  ['Artworks and painters','Kunstwerke und Maler',links.art,'art kunst painting gemalde'],['Step into paintings','In Gemälde hineingehen',links.art+'?show=depth','depth tiefe 3d perspective perspektive light licht art kunst painting gemalde'],['Composers and music','Komponisten und Musik',links.music,''],['Fly to the Moon','Zum Mond fliegen',links.moon,'moon landing mondlandung apollo space raumfahrt'],
  ['Zeppelin flyovers','Zeppelinflüge',links.zeppelins,'airships luftschiffe'],['Walk aboard the Bismarck','Rundgang auf der Bismarck',links.aboard,'battleship schlachtschiff tour rundgang 3d walk gehen deck bridge brucke foretop vormars warship kriegsschiff'],['Ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen',links.ships,'museum register models modelle cars autos trains züge lokomotiven tanks panzer cannons kanonen soldiers soldaten'],
  ['Museum of the World Wars','Museum der Weltkriege',links.worldwars,'world war ii world war i ww1 ww2 erster zweiter weltkrieg holocaust armenians armenier resistance widerstand home front heimatfront'],['The bombing war','Der Bombenkrieg',links.worldwars+'?hall=bombing','air raids luftangriffe blitz firestorm feuersturm luftkrieg museum'],['Navies compared','Flotten im Vergleich',links.navies,'fleet marine'],['Armies compared','Armeen im Vergleich',links.armies,''],
  ['Civilisations and their technology','Kulturen und ihre Technik',links.civilisations,'writing schrift iron eisen wheel rad'],['Science and discoveries','Wissenschaft und Entdeckungen',links.science,'medicine medizin plants pflanzen animals tiere'],['Museum of the cultures of science','Museum der Wissenskulturen',links.science+'?cultures','science by culture wissen der kulturen greeks griechen romans romer egyptians agypter mesopotamia mesopotamien babylon persians perser indians inder chinese chinesen arabic arabisch islamic islamisch maya europe europa america amerika africa afrika'],['Museum of inventions','Museum der Erfindungen',links.inventions,'inventors erfinder machines maschinen engines motoren computers'],['Machines at work','Maschinen in Bewegung',links.history+'?specials=running','engines motoren museum'],
  ['Museum of the Enlightenment','Museum der Aufklärung',links.aufklaerung,'aufklarung kant voltaire lessing mendelssohn philosophy philosophie'],['Schiller’s room','Schillers Zimmer',links.aufklaerung+'?schiller','rauber robbers wallenstein tell paper theatre papiertheater'],['The French Revolution: promise and deed','Die Französische Revolution: Wort und Tat',links.aufklaerung+'?revolution','georg forster mainz terror guillotine human rights menschenrechte jakobiner jacobins'],['The circle of Weimar and Jena','Der Kreis von Weimar und Jena',links.aufklaerung+'?circle','goethe schiller herder wieland romantics romantiker schlegel'],
  ['Museum of German history','Museum der deutschen Geschichte',links.germany,'germany deutschland holy roman empire heiliges romisches reich kaiserreich weimar republic republik third reich drittes ddr gdr brd bundesrepublik wall mauer unity einheit reformation 1848'],
  ['Museum of writers','Museum der Schriftsteller',links.writers,'literature literatur poets dichter books bucher novels romane'],
  ['Museum of monks and nuns','Museum der Mönche und Nonnen',links.orders+'&orders=cards','monasteries monastery kloster orders orden'],['Museum of old maps','Museum der alten Karten',links.maps+'?all','cartography kartographie'],['Open lab','Offenes Labor',links.science+'?bench=light','experiments experimente laboratory museum'],['The great astronomers','Die großen Astronomen',links.science+'?astronomers','astronomy astronomie sky himmel museum'],
  ['Museum of cities in 3D','Museum der Städte in 3D',links.cities,'city stadt town old town altstadt model modell table tisch rome rom paris berlin wien vienna'],
  ['Museum of archaeological and historic sites','Museum der archäologischen und historischen Stätten',links.sites,'archaeology archaologie excavation ausgrabung ruins ruinen ground plans grundrisse temples tempel'],
  ['Museum of myths and gods','Museum der Mythen und Götter',links.myths,'myth myths mythos mythen mythology mythologie gods gotter legend legends sagen heroes helden zeus jupiter odin thor loki isis osiris greek griechisch roman romisch norse nordisch egyptian agyptisch'],['The Odyssey on the map','Die Odyssee auf der Karte',links.myths+'?hall=odyssey','odysseus ulysses homer cyclops kyklop sirens sirenen circe kirke calypso ithaca ithaka'],['Labours of Heracles','Arbeiten des Herakles',links.myths+'?hall=heracles','hercules herkules hydra nemea labours labors arbeiten'],['Family tree of the Greek gods','Stammbaum der griechischen Götter',links.myths+'?hall=olympus','olymp olympus hesiod titans titanen hera athena athene apollo aphrodite poseidon hades'],['The world tree Yggdrasil','Der Weltenbaum Yggdrasil',links.myths+'?hall=asgard','asgard midgard edda nine worlds neun welten valhalla walhall'],['Isis and Osiris','Isis und Osiris',links.myths+'?hall=osiris','seth horus anubis nephthys'],['Ragnarök','Ragnarök',links.myths+'?hall=ragnarok','fenrir balder baldur end of the world weltuntergang'],
  ['Museum of the Maya, Aztecs and Inca','Museum der Maya, Azteken und Inka',links.americas,'maya mayas aztecs azteken inca inka olmec olmeken mexico mexiko peru guatemala pre-columbian prakolumbisch andes anden moctezuma pakal atahualpa nazca moche teotihuacan'],['The Sun Stone, the Aztec calendar stone','Der Sonnenstein, der Kalenderstein der Azteken',links.americas+'?hall=sunstone','calendar kalender sun stone piedra del sol tonatiuh'],['Your birthday in Maya numbers','Ihr Geburtstag in Maya-Zahlen',links.americas+'?hall=numbers','maya calendar kalender long count lange zahlung dots bars punkte balken tzolkin haab'],['Tie a number into a khipu','Eine Zahl in ein Khipu knüpfen',links.americas+'?hall=knots','quipu khipu knots knoten cords schnure knotenschrift'],
  ['Egyptian museum','Ägyptisches Museum',links.egypt,'egypt agypten pharaoh pharao pharaohs pharaonen mummy mumie gods gotter tutankhamun tutanchamun cleopatra kleopatra nile nil'],['From mastaba to pyramid','Von der Mastaba zur Pyramide',links.egypt+'?hall=mastaba','mastaba mastabas djoser step pyramid stufenpyramide imhotep saqqara sakkara serdab false door scheintur perneb tomb grab shaft schacht'],
  ['Museum of writing and books','Museum der Schrift und der Bücher',links.writing,'writing schrift schreiben script scripts schriften books bucher alphabet letters buchstaben gutenberg printing buchdruck papyrus cuneiform keilschrift hieroglyphs hieroglyphen clay tablet tontafel'],['Write your name in old scripts','Den eigenen Namen in alten Schriften schreiben',links.writing+'?hall=name','name runes runen ogham hieroglyphs hieroglyphen cuneiform keilschrift braille hangul'],['How a book was made in a monastery','Wie im Kloster ein Buch entstand',links.writing+'?hall=scriptorium','scriptorium skriptorium parchment pergament monk monch manuscript handschrift'],
  ['Museum of medicine','Museum der Medizin',links.medicine,'medicine medizin doctor arzt hospital krankenhaus surgery chirurgie plague pest smallpox pocken cholera ether ather anaesthesia narkose penicillin insulin x-ray rontgen pharmacy apotheke stethoscope vaccination impfung'],['Hunt the cholera of 1854 on the map','Die Cholera von 1854 auf der Karte suchen',links.medicine+'?hall=germs','john snow broad street pump pumpe london'],
  ['Museum of the Islamic world','Museum der islamischen Welt',links.islam,'islam muslim muslims muslime arab arabs araber caliph caliphs kalif kalifen mosque moschee quran koran mecca mekka calligraphy kalligraphie kalligrafie ottoman osmanen mughal moguln taj mahal alhambra carpet teppich'],['The Round City of Baghdad','Die Runde Stadt Bagdad',links.islam+'?hall=baghdad','baghdad bagdad round city runde stadt mansur abbasids abbasiden'],['Use an astrolabe','Ein Astrolabium benutzen',links.islam+'?hall=stars','astrolabe astrolabium stars sterne'],['Make star patterns','Sternmuster machen',links.islam+'?hall=patterns','geometric patterns geometrische muster girih tiles fliesen ornament'],
  ['Museum of China and Japan','Museum Chinas und Japans',links.chinajapan,'china japan asia asien terracotta terrakotta samurai porcelain porzellan jade tea tee ming tang edo'],['How porcelain is made','Wie Porzellan entsteht',links.chinajapan+'?hall=porcelain','kiln ofen glaze glasur kaolin celadon seladon pottery keramik'],['Samurai armour','Die Rüstung der Samurai',links.chinajapan+'?hall=samurai','kabuto helmet helm warrior krieger'],
  ['Roman and Greek museum','Römisch-griechisches Museum',links.antiquity,'rome rom greece griechenland antiquity antike roman greeks romer griechen'],['How to read a Roman inscription','Wie man eine römische Inschrift liest',links.antiquity+'?hall=reading','inscriptions inschriften epigraphy epigraphik latin latein gravestone grabstein altar tombstone stele abbreviations abkurzungen dis manibus'],
  ['Museum of Danish history','Museum der dänischen Geschichte',links.denmark,'denmark danemark vikings wikinger 1864 schleswig christian copenhagen kopenhagen'],
  ['Expeditions and their leaders','Expeditionen und ihre Leiter',links.leaders,'explorers entdecker expeditionsleiter statistics statistik crew mannschaft supplies ausrustung proviant'],
  ['Museum of money and trade','Museum des Geldes und des Handels',links.money,'coin coins munze munzen numismatics numismatik currency wahrung bank banknote banknoten gold silver silber fugger potosi tulip mania tulpenmanie inflation 1923 crash 1929 borsenkrach stock exchange borse share aktie'],
  ['Museum of the slave trade','Museum des Sklavenhandels',links.slavetrade,'slavery sklaverei enslaved versklavte atlantic atlantik arab islam sahara zanzibar sansibar middle passage abolition statistics statistik'],
  ['Museum of spaceflight','Museum der Raumfahrt',links.spaceflight,'space weltraum weltall rocket rakete raketen satellite satellit astronaut kosmonaut cosmonaut station iss mir apollo sojus soyuz nasa esa shuttle mars'],
  ['Museum of music','Museum der Musik',links.instruments,'musical instruments musikinstrumente instrument play spielen sound klang ton hear hören piano klavier guitar gitarre violin geige organ orgel synthesiser synthesizer drum schlagzeug'],
  ['Museum of everyday life','Museum des Alltags',links.everyday,'daily life alltagsleben food essen clothes kleidung wages lohn prices preise houses häuser wohnen kitchen küche family familie'],
  ['Napoleon museum','Napoleon-Museum',links.napoleon,'bonaparte emperor kaiser marshals marschalle ranking rangliste battles won lost schlachten gewonnen verloren grande armee josephine waterloo hat hut wars of liberation befreiungskriege freiheitskriege 1813 lutzow iron cross eisernes kreuz'],
  ['Museum of biology','Museum der Biologie',links.biology,'animals tiere dinosaurs dinosaurier anatomy anatomie human body mensch korper'],['Beginning of life','Beginn des Lebens',links.biology+'?part=life','reproduction fortpflanzung sexual intercourse geschlechtsverkehr sex pregnancy schwangerschaft birth geburt embryo fetus cycle zyklus period regel contraception verhutung womb gebarmutter penis vagina twins zwillinge'],['Museum of chemistry','Museum der Chemie',links.chemistry,'elements elemente periodic table periodensystem atoms atome chemie'],['Chemistry laboratory','Chemielabor',links.chemistry+'?part=lab','experiments experimente chemical lab labor'],['Combine elements','Elemente kombinieren',links.chemistry+'?part=mix','reactions reaktionen compounds verbindungen mix mischen what happens was passiert alloys legierungen'],['Museum of battles','Museum der Schlachten',links.battlefields,'war krieg diorama table model tischmodell tin soldiers zinnsoldaten'],['Museum of castles and palaces','Museum der Burgen und Schlösser',links.castles,'castle burg schloss palace ritter knights fortress festung 3d'],['Parts of a castle','Teile einer Burg',links.castles+'?hall=parts','keep bergfried gatehouse torhaus drawbridge zugbrucke portcullis fallgitter battlements zinnen siege belagerung'],['Compare the sizes of models','Größen von Modellen vergleichen',links.compare,'true scale side by side maßstab größenvergleich size comparison'],['Museum of rulers and historians','Museum der Herrscher und Historiker',links.rulers,'emperors consuls kaiser konsuln shoguns shogune herodotus herodot busts busten coins munzen caesar augustus roman romisch'],['Expeditions','Expeditionen',links.expeditions,'explorers entdecker journeys reisen'],
  // Requests are for the website only.
  ...app?[]:[['Request an exhibit','Exponat wünschen',links.request,'wish wunsch suggest vorschlagen vorschlag missing fehlt add hinzufugen feedback'],['Report an error','Fehler melden',links.report,'mistake wrong falsch bug problem correct berichtigen korrektur broken kaputt feedback']]
]
const also={ű:'archaeology excavation dig ausgrabung grabung fundort fundstaette ruins ruinen prehistory vorgeschichte steinzeit stone age hoehlen caves rock art felsbilder early humans urmenschen',ľ:'longitude navigation chronometer harrison greenwich prime meridian nullmeridian laengengrad breitengrad seeuhr zeitball',ť:'global trade handel container slave trade sklavenhandel silk road seidenstrasse columbian exchange kolumbianischer austausch',2:'world war ii ww2',1:'world war i ww1',R:'roman empire romisches reich rome rom',G:'ancient greece griechenland',V:'vikings wikinger',E:'pharaohs pharaonen'}
// Ships are often searched with the prefix of their navy, which the register leaves out.
const prefixes={britain:'hms',england:'hms',usa:'uss',germany:'sms kms'}
const entry=(names,note,to,more='')=>({names,note,to,words:normalize([...names,more].join(' '))})
const json=file=>fetch('./'+file+'.json').then(r=>{if(!r.ok)throw Error(file);return r.json()})
const bce=y=>y<0?[-y+' BCE',-y+' v. Chr.']:[String(y),String(y)]
const span=(from,to)=>to&&to!==from?[0,1].map(i=>bce(from)[i]+' – '+bce(to)[i]):bce(from)
const both=(a,b)=>[0,1].map(i=>a[i]+' · '+b[i])

/** The groups in their order of appearance. load() gives the entries, each file is read once. */
export const sources=[
  {id:'themes',name:['Themes','Themen'],load:async()=>[
    ...areas.filter(a=>a.id!=='A').map(a=>entry(a.name,['Theme with map and events','Thema mit Karte und Ereignissen'],'#history?area='+a.id,also[a.id])),
    ...stories.map(s=>entry(s.name,['Guided story','Geführte Geschichte'],links.story+'?id='+s.id,'story geschichte tour')),
    ...lessons.map(l=>entry(l.name,['Lesson with worksheet','Unterrichtsstunde mit Arbeitsblatt'],links.lessons+'?id='+l.id,l.ask.join(' ')+' school schule')),
    ...regions.map(r=>entry([r.name,germanNames[r.name]||r.name],['Old maps in 3D','Alte Karten in 3D'],links.maps+'?region='+r.id,r.maps.map(m=>m.name+' '+m.maker).join(' '))),
    ...castles3d.map(c=>entry(c.name,kindOfCastle(c),c.link,c.place.join(' '))),
    ...pages.map(([en,de,to,more])=>entry([en,de],['Section','Bereich'],to,more))]},
  {id:'events',name:['Events','Ereignisse'],load:async()=>(await records()).map(r=>({names:[r[9],r[10]],note:both(bce(r[0]),[r[7],r[8]]),to:'#history?event='+encodeURIComponent(r[0]+' '+r[9])+'&found',words:r.text,weight:r[4],loose:true}))},
  {id:'battles',name:['Battles in 2D and 3D','Schlachten in 2D und 3D'],load:async()=>battles.map(b=>entry(b.name,both(b.date,b.place),'#'+b.id,[...b.place,...b.sides,b.year,'battle schlacht'].join(' ')))},
  {id:'models',name:['Ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen'],async load(){
    const [ships,air,land,rail,cars]=await Promise.all([json('ships/index'),import('./airRegister.js'),import('./land/register.js'),import('./trains/data.js'),import('./cars/data.js')])
    const own=new Set(ships)
    return [...ships,...air.planeModels,...cars.carModels,...rail.trainModels,...land.landModels].map(s=>({...entry(s.n,span(s.y,s.z),links.ships+'?ship='+encodeURIComponent(s.id),s.k==='tank'?'tank panzer':s.k==='car'?'car auto':s.land?.rail?'train railway locomotive zug eisenbahn lokomotive':own.has(s)?prefixes[s.c]:''),weight:s.s?2:1,picture:s.picture?s.picture.replace('./',''):s.land?land.landPicture(s.id).slice(2):s.p?`ships/models/${s.p}.webp`:''}))
  }},
  {id:'flights',name:['Space and zeppelins','Raumfahrt und Zeppeline'],async load(){
    const [moon,zeppelins]=await Promise.all([json('moon/missions'),json('zeppelins/zeppelins')])
    return [...moon.missions.map(m=>entry(m.n,both([m.a.slice(0,4),m.a.slice(0,4)],m.t),links.moon+'?mission='+m.id)),
      ...zeppelins.flights.map(f=>entry(f.n,[f.y,f.y],links.zeppelins+'?flight='+f.id)),
      ...zeppelins.ships.map(s=>entry(s.n,[s.no+' · '+s.a.slice(0,4),s.no+' · '+s.a.slice(0,4)],links.zeppelins+'?ship='+s.id,s.no)),
      ...zeppelins.people.map(p=>entry(p.n,p.y,links.zeppelins+'?person='+p.id))]
  }},
  {id:'journeys',name:['Journeys','Reisen'],load:async()=>(await (await import('./catalogue.js')).expeditions()).map(r=>entry([r.en,r.de],[r.people+' · '+r.years,r.people+' · '+r.years.replace('BCE','v. Chr.').replace('c. ','ca. ')],links.expeditions+'?route='+r.id,r.people))},
  {id:'art',name:['Art and music','Kunst und Musik'],async load(){
    const {people,works}=await json('art/art'),section=id=>people[id].kind==='musician'?links.music:links.art
    const role={artist:['Artist','Künstler'],musician:['Musician','Musiker']}
    return [...Object.entries(people).filter(([,p])=>p.b[0]).map(([id,p])=>({...entry(p.n,role[p.kind],section(id)+'?person='+id),weight:1})),
      ...works.map(w=>({...entry(w.n,both(people[w.by].n,bce(w.y)),links.art+'?work='+w.id,people[w.by].n.join(' ')),picture:`art/works/${w.id}-s.webp`}))]
  }},
  {id:'writers',name:['Writers and books','Schriftsteller und Bücher'],load:async()=>(await json('writers/writers')).writers.flatMap(w=>[
    {...entry(w.name,both(['Writer','Schriftsteller'],bce((w.born||w.died)[0])),links.writers+'?writer='+w.id,w.land.join(' ')+' poet dichter'),weight:1},
    ...w.works.map(([[year],written,other])=>entry(w.hall===10?[written,other||written]:[other||written,written],both(w.name,bce(year)),links.writers+'?writer='+w.id,[written,...w.name].join(' ')))])},
  {id:'science',name:['Science','Wissenschaft'],async load(){
    const [{rows},{people}]=await Promise.all([json('science/science'),json('science/astronomers')])
    return [...people.map(([id,en,de,[born]])=>({...entry([en,de],both(['Astronomy','Astronomie'],bce(born)),links.science+'?astronomer='+id,'astronomer astronomie'),weight:1})),
      ...rows.map(r=>entry([r[1],r[5]],both(bce(r[0]),[r[9],r[10]]),links.science+'?entry='+encodeURIComponent(r[0]+' '+r[1])))]
  }},
  {id:'biology',name:['Biology','Biologie'],async load(){
    const [{animals},{layers,shown}]=await Promise.all([import('./biology/animals.js'),import('./biology/anatomy.js')])
    return [...animals.map(a=>entry(a.name,a.what,links.biology+'?animal='+a.id,'animal tier')),...shown.map(p=>entry(p.name,both(['Human body','Menschlicher Körper'],layers.find(l=>l.id===p.layer).name),links.biology+'?organ='+p.id,'anatomy anatomie'))]
  }},
  {id:'chemistry',name:['Chemistry','Chemie'],async load(){
    const [{elements},{experiments}]=await Promise.all([import('./chemistry/elements.js'),import('./chemistry/labList.js')])
    return [...elements.map(e=>entry(e.name,both([`${e.sign}, element ${e.number}`,`${e.sign}, Element ${e.number}`],e.shown),links.chemistry+'?element='+e.sign,e.sign+' element')),...experiments.map(own=>entry(own.title,own.ask,links.chemistry+'?lab='+own.id,'experiment labor laboratory chemistry chemie'))]
  }},
  {id:'napoleon',name:['Napoleon museum','Napoleon-Museum'],async load(){
    const {pieces}=await import('./napoleonMuseum/halls.js')
    return [...pieces.values()].map(p=>entry(p.name,p.role||p.what||both(p.painter,[p.year,p.year]),links.napoleon+'?piece='+p.id,'napoleon'))
  }},
  {id:'worldwars',name:['Museum of the World Wars','Museum der Weltkriege'],async load(){
    const {pieces}=await import('./worldWars/halls.js')
    return [...pieces.values()].map(p=>entry(p.name,p.hall.title,links.worldwars+'?piece='+p.id,'world war weltkrieg '+p.year))
  }},
  {id:'slavetrade',name:['Museum of the slave trade','Museum des Sklavenhandels'],async load(){
    const {pieces}=await import('./slaveTradeMuseum/halls.js')
    return [...pieces.values()].map(p=>entry(p.name,p.role||p.what||both(p.painter,p.year),links.slavetrade+'?piece='+p.id,'slave trade sklavenhandel'))
  }},
  {id:'spaceflight',name:['Museum of spaceflight','Museum der Raumfahrt'],async load(){
    const {items}=await import('./spaceflight/halls.js')
    return items.map(x=>entry(x.name,both(x.when,x.who),links.spaceflight+'?item='+x.id,'space raumfahrt weltraum'))
  }},
  {id:'instruments',name:['Museum of music','Museum der Musik'],async load(){
    const {instruments}=await import('./instruments/list.js')
    return instruments.map(x=>entry(x.name,both(x.when,x.where),links.instruments+'?instrument='+x.id,'music musik instrument '+x.short.join(' ')+' '+x.kind.join(' ')))
  }},
  {id:'everyday',name:['Museum of everyday life','Museum des Alltags'],async load(){
    const {homes}=await import('./everyday/homes.js')
    return homes.map(h=>entry(h.name,both(h.when,h.who),links.everyday+'?home='+h.id,'everyday life alltag '+h.where.join(' ')+' '+h.who.join(' ')))
  }},
  {id:'sites',name:['Archaeological and historic sites','Archäologische und historische Stätten'],async load(){
    const {sites}=await import('./siteMuseum/halls.js')
    return [...sites.values()].map(s=>entry(s.name,both(['Ground plan','Grundriss'],s.land),links.sites+'?site='+s.id,'excavation ausgrabung museum'))
  }},
  // The exhibits of the museums of a country's history.
  {id:'countries',name:['Museums of a country’s history','Museen zur Geschichte eines Landes'],async load(){
    const all=await Promise.all(Object.entries(countries).map(async([id,{title,load}])=>(await load()).default.works.map(w=>entry(w.name,title,links[id]+'?piece='+w.id,typeof w.year==='string'?w.year:w.year.join(' ')))))
    return all.flat()
  }},
  {id:'aufklaerung',name:['Museum of the Enlightenment','Museum der Aufklärung'],async load(){
    const [{works},{plays,poems},{load}]=await Promise.all([import('./enlightenmentMuseum/halls.js'),import('./enlightenmentMuseum/schillerTexts.js'),import('./enlightenmentMuseum/people.js')]),{journeys,people}=await load(),two=pair=>[pair[0],pair[1]||pair[0]]
    return [...[...people.values()].map(p=>({...entry(p.name,both(['Person','Person'],p.dates||span(p.born,p.died)),links.aufklaerung+'?person='+p.id),weight:1})),...[...works.values()].map(w=>entry(two(w.name),both(two(w.by),two(w.year)),links.aufklaerung+'?work='+w.id,'aufklarung')),...journeys.map(j=>entry(j.name,both(['Journey','Reise'],span(...j.years)),links.aufklaerung+'?journey='+j.id,'travel')),
      ...plays.map(p=>entry(p.title,['Play by Schiller','Stück von Schiller'],links.aufklaerung+'?schiller&play='+p.id,'theatre theater')),...poems.map(p=>entry(p.title,['Poem by Schiller','Gedicht von Schiller'],links.aufklaerung+'?schiller','ballade'))]
  }},
  // The family trees are large and wait for the first letter that is typed.
  {id:'rulers',name:['Rulers','Herrscher'],late:true,async load(){
    const {thrones,people}=await json('genealogy/genealogy'),found=new Map
    for(const {name,rulers} of thrones)for(const [id,from,to,en] of rulers){
      const old=found.get(id),reign=both(name,span(from,to))
      if(old)old.words+=' '+normalize(name.join(' '))
      else found.set(id,{...entry([en,people[id]?.de||en],reign,links.genealogy+'?person='+id,[...name,...people[id]?.l?.slice(1)||[]].join(' ')),weight:to-from})
    }
    return [...found.values()]
  }}
]
