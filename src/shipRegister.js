import {createElement,ArrowLeft,ArrowUpRight,Box,ChevronLeft,ChevronRight,Compass,Globe,Landmark,LayoutGrid,MapPin,Rotate3d,Ruler,SlidersHorizontal,Swords} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {openLink} from './links.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {battles} from './battles/index.js'
import {yearText} from './artData.js'
import {fetch} from './files.js'
import {areas} from './maps.js'
import {specials} from './shipSpecials.js'
import {landFacts,landModels,landPicture} from './land/register.js'
import {ordnance,ordnanceOf} from './land/ordnance.js'
import {airFacts,airshipModels,planeModels} from './airRegister.js'
import {carFacts,carModels} from './cars/data.js'
import {trainFacts,trainModels} from './trains/data.js'
import {bands,gunBadge,gunBand,gunWords} from './shipGuns.js'
import {histories} from './museumStudies.js'
import {modelTools} from './modelTools.js'
import {driveOf} from './motors.js'
import {wonderGroups,wonderLinks,wonderName,wonderSources,wonderText,wonders} from './wonderWeapons.js'
import {century,grouped,tileWall} from './tileWall.js'
import {museumNav,sizeSlider} from './museum.js'
import {shipDesign,shipStacks} from './shipHalls.js'
import {shipMuseum} from './shipMuseum.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {landLevel,shipLevel,sureMark} from './certainty.js'
import './shipRegister.css'

const t=(en,de)=>language==='de'?de:en
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae').replaceAll('ł','l').replace(/[ʻ’']/g,'')
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const icon=createElement
const number=n=>n.toLocaleString(language==='de'?'de':'en')
const metres=n=>number(Math.round(n*10)/10)

const periods=[
  ['antiquity',-9999,499,['Antiquity','Antike']],['medieval',500,1449,['Middle Ages','Mittelalter']],['discovery',1450,1649,['Age of discovery','Zeit der Entdeckungen']],
  ['sail',1650,1819,['Age of sail','Große Zeit der Segler']],['steam',1820,1899,['Sail and steam','Segel und Dampf']],['modern',1900,9999,['Since 1900','Seit 1900']]
]
const kinds={
  galley:['Rowed warships','Ruderschiffe','Rowed warship','Ruderschiff'],sail:['Sailing ships','Segelschiffe','Sailing ship','Segelschiff'],line:['Ships of the line','Linienschiffe','Ship of the line','Linienschiff'],frigate:['Frigates and corvettes','Fregatten und Korvetten','Frigate or corvette','Fregatte oder Korvette'],small:['Brigs, schooners, yachts','Briggs, Schoner, Jachten','Small sailing vessel','Kleines Segelschiff'],
  liner:['Ocean liners','Ozeanliner','Ocean liner','Ozeandampfer'],steam:['Steamers and polar ships','Dampfer und Polarschiffe','Steamer','Dampfschiff'],armour:['Ironclads and battleships','Panzerschiffe und Schlachtschiffe','Battleship','Schlachtschiff'],cruiser:['Cruisers','Kreuzer','Cruiser','Kreuzer'],destroyer:['Destroyers and torpedo boats','Zerstörer und Torpedoboote','Destroyer','Zerstörer'],carrier:['Aircraft carriers','Flugzeugträger','Aircraft carrier','Flugzeugträger'],boat:['Boats, canoes, rafts','Boote, Kanus, Flöße','Boat or raft','Boot oder Floß'],
  submarine:['Submarines','U-Boote','Submarine','U-Boot'],coast:['Minesweepers, escorts, fast attack boats','Minensucher, Geleitboote, Schnellboote','Small warship','Kleines Kriegsschiff'],auxiliary:['Auxiliary cruisers and support ships','Hilfskreuzer und Hilfsschiffe','Auxiliary ship','Hilfsschiff'],
  cargo:['Merchant ships: freighters, tankers, container ships','Handelsschiffe: Frachter, Tanker, Containerschiffe','Merchant ship','Handelsschiff'],
  civil:['Ferries, cruise ships, fishing boats, tugs and research ships','Fähren, Kreuzfahrtschiffe, Fischereischiffe, Schlepper und Forschungsschiffe','Civil vessel','Ziviles Schiff'],
  tank:['Tanks and armoured cars','Panzer und Spähwagen','Tank or armoured vehicle','Panzer oder gepanzertes Fahrzeug'],cannon:['Artillery','Geschütze','Artillery piece','Geschütz'],greek:['Soldiers of the Greek world','Soldaten der griechischen Welt','Unit of the Greek world','Einheit der griechischen Welt'],roman:['Roman soldiers','Römische Soldaten','Roman unit','Römische Einheit'],ancient:['Other warriors of antiquity','Weitere Krieger der Antike','Unit of antiquity','Einheit der Antike'],medieval:['Soldiers, 632 to 1718','Soldaten, 632 bis 1718','Unit before 1756','Einheit vor 1756'],foot:['Infantry, 1756 to 1989','Infanterie, 1756 bis 1989','Infantry','Infanterie'],horse:['Cavalry, 1756 to 1870','Kavallerie, 1756 bis 1870','Cavalry','Kavallerie'],
  pioneer:['Aircraft of the pioneers','Flugzeuge der Pioniere','Early aircraft','Frühes Flugzeug'],record:['Aircraft of the record flights','Flugzeuge der Rekordflüge','Record aircraft','Rekordflugzeug'],airliner:['Airliners and flying boats','Verkehrsflugzeuge und Flugboote','Airliner','Verkehrsflugzeug'],
  fighter:['Fighters','Jagdflugzeuge','Fighter','Jagdflugzeug'],bomber:['Bombers','Bomber','Bomber','Bomber'],scout:['Reconnaissance and ground attack aircraft','Aufklärer und Schlachtflugzeuge','Reconnaissance aircraft','Aufklärungsflugzeug'],special:['Special and experimental aircraft','Sonderflugzeuge und Versuchsmuster','Special aircraft','Sonderflugzeug'],naval:['Aircraft of carriers and warships','Flugzeuge der Träger und Kriegsschiffe','Naval aircraft','Marineflugzeug'],airship:['Airships','Luftschiffe','Airship','Luftschiff'],
  steamtrain:['Steam locomotives','Dampflokomotiven','Steam locomotive','Dampflokomotive'],motortrain:['Diesel locomotives and railcars','Diesellokomotiven und Triebwagen','Locomotive or railcar with an engine','Motorlokomotive oder Triebwagen'],electrictrain:['Electric locomotives and high-speed trains','Elektrische Lokomotiven und Hochgeschwindigkeitszüge','Electric train','Elektrischer Zug'],
  car:['Cars','Autos','Car','Auto'],
  torpedo:['Torpedoes','Torpedos','Torpedo','Torpedo'],mine:['Sea mines and depth charges','Seeminen und Wasserbomben','Sea mine or depth charge','Seemine oder Wasserbombe'],bomb:['Bombs','Bomben','Bomb','Bombe'],rocket:['Rockets and flying bombs','Raketen und Flugbomben','Rocket','Rakete'],shell:['Shells and shot','Granaten und Kugeln','Shell or shot','Granate oder Kugel']
}
const countries={
  estonia:['Estonia','Estland'],bahamas:['Bahamas','Bahamas'],
  assyria:['Assyria','Assyrien'],scythia:['Scythians','Skythen'],dacia:['Dacia','Dakien'],byzantium:['Byzantine Empire','Byzantinisches Reich'],switzerland:['Switzerland','Schweiz'],aztec:['Aztecs','Azteken'],transvaal:['Boer republics','Burenrepubliken'],vietnam:['Vietnam','Vietnam'],
  gaul:['Gauls','Gallier'],numidia:['Numidia','Numidien'],normandy:['Normandy','Normandie'],crusaders:['Crusader states','Kreuzfahrerstaaten'],mongols:['Mongols','Mongolen'],zulu:['Zulu Kingdom','Zulu-Königreich'],finland:['Finland','Finnland'],
  egypt:['Egypt','Ägypten'],greece:['Greeks','Griechen'],macedon:['Macedonia','Makedonien'],thrace:['Thrace','Thrakien'],phoenicia:['Phoenicians','Phönizier'],persia:['Persian Empire','Perserreich'],carthage:['Carthage','Karthago'],rome:['Rome','Rom'],india:['India','Indien'],arabia:['Arabia','Arabien'],china:['China','China'],japan:['Japan','Japan'],korea:['Korea','Korea'],norse:['Norse','Nordleute'],germanic:['Germanic peoples','Germanen'],rus:['Rus','Rus'],
  venice:['Venice','Venedig'],genoa:['Genoa','Genua'],papal:['Papal States','Kirchenstaat'],malta:['Malta','Malta'],ottoman:['Ottoman Empire','Osmanisches Reich'],portugal:['Portugal','Portugal'],spain:['Spain','Spanien'],england:['England','England'],scotland:['Scotland','Schottland'],britain:['Britain','Großbritannien'],ireland:['Ireland','Irland'],france:['France','Frankreich'],netherlands:['Netherlands','Niederlande'],
  denmark:['Denmark and Norway','Dänemark und Norwegen'],norway:['Norway','Norwegen'],sweden:['Sweden','Schweden'],holstein:['Holstein','Holstein'],germany:['Germany and Prussia','Deutschland und Preußen'],austria:['Austria','Österreich'],italy:['Italy','Italien'],russia:['Russia and Soviet Union','Russland und Sowjetunion'],poland:['Poland','Polen'],hungary:['Hungary','Ungarn'],romania:['Romania','Rumänien'],ukraine:['Ukraine','Ukraine'],belgium:['Belgium','Belgien'],
  usa:['United States','Vereinigte Staaten'],confederate:['Confederate States','Konföderierte Staaten'],canada:['Canada','Kanada'],newfoundland:['Newfoundland','Neufundland'],firstnations:['First Nations','First Nations'],argentina:['Argentina','Argentinien'],brazil:['Brazil','Brasilien'],qatar:['Qatar','Katar'],singapore:['Singapore','Singapur'],peru:['Peru','Peru'],chile:['Chile','Chile'],hawaii:['Hawaii','Hawaii'],thailand:['Thailand','Thailand'],yugoslavia:['Yugoslavia','Jugoslawien'],estonia:['Estonia','Estland'],latvia:['Latvia','Lettland'],bulgaria:['Bulgaria','Bulgarien'],australia:['Australia','Australien'],many:['Many peoples','Viele Völker']
}
// Whether a model shows something that was built. The number stands as b in an entry of any part of the register; without one it was built, a prototype too.
const builds=[['Built','Gebaut'],['Begun, never finished','Begonnen, nie fertig'],['Only planned','Nur geplant'],['Under construction','Im Bau'],['Planned, not yet begun','Geplant, noch nicht begonnen']]
export const known={periods,kinds,countries,builds}
/** The mark of a model that was never finished or only planned, nothing for one that was built. */
export const buildMark=b=>b&&make('span','buildMark mark'+b,t(...builds[b]))
// The parts of the register: name and the kinds that belong to it.
const parts={ships:[['Ships','Schiffe'],Object.keys(kinds).slice(0,Object.keys(kinds).indexOf('tank'))],planes:[['Aircraft','Flugzeuge'],['pioneer','record','airliner','fighter','bomber','scout','special','naval']],airships:[['Airships','Luftschiffe'],['airship']],arms:[['Tanks and guns','Panzer und Geschütze'],['tank','cannon']],ordnance:[['Torpedoes, bombs and shells','Torpedos, Bomben und Granaten'],['torpedo','mine','bomb','rocket','shell']],units:[['Soldiers','Soldaten'],['greek','roman','ancient','medieval','foot','horse']]}
// The cars and trains, and the Wunderwaffen, which are taken from all other parts. They stand on lines of their own, because scripts/tv-collections.mjs reads the one above.
parts.cars=[['Cars','Autos'],['car']]
parts.trains=[['Trains','Züge'],['steamtrain','motortrain','electrictrain']]
parts.wonder=[wonderName,[]]
const inPart=(s,part)=>!part||(part==='wonder'?wonders.has(s.id):parts[part][1].includes(s.k))
// Which stage a model gets: a wide one for what is long and low, an upright one for soldiers, unless their pikes are long.
const longKinds=new Set(['steamtrain','motortrain','electrictrain','airship','torpedo']),pikes=new Set(['phalangite','landsknecht','se-pikeman'])
const partOf=s=>Object.keys(parts).find(id=>parts[id][1].includes(s.k))
// Models measured on plans or photographs of the very ship: what the look rests on, and where the plans are.
const small=['Portholes follow the deck layout. Where plans lack individual measurements, their size and spacing are estimates. Ladders, vents and other fittings are typical of the period. Paint is simplified.','Die Bullaugen folgen dem Decksverlauf. Wo Einzelmaße in den Plänen fehlen, sind Größe und Abstand geschätzt. Leitern, Lüfter und andere Details sind zeittypisch. Der Anstrich ist vereinfacht.']
const boats=['Differences between single boats, small fittings and paint are not shown.','Unterschiede zwischen einzelnen Booten, kleine Aufbauten und Anstriche sind nicht gezeigt.']
const scharnhorstPlans=[['General plans of the Scharnhorst, 1936 (Bundesarchiv)','https://archive.org/details/yn125bogp1936'],['Lines plan of the Scharnhorst, 1935 (Bundesarchiv)','https://archive.org/details/yn125td1935']]
const hipperPlans=[['General plans of the Blücher, 1939 (Bundesarchiv)','https://archive.org/details/yn246ga1939'],['General plans of the Prinz Eugen, 1937 (Bundesarchiv)','https://archive.org/details/yn564ga1937'],['Lines plan of the Prinz Eugen, 1940 (Bundesarchiv)','https://archive.org/details/yn564td1940']]
const sevenPlan=[['General plan of U 570, David Taylor Model Basin, 1942 (uboatarchive.net)','https://www.uboatarchive.net/U-570/U-570GeneralPlan.htm']],silhouettes=[['Recognition drawings of German U-boats, US Navy (historyofwar.org)','https://www.historyofwar.org/Pictures/pictures_plan_uboats.html']]
const ninePlan=[['Plans in the sketch book of the type IX C/40 (uboatarchive.net)','https://www.uboatarchive.net/Manual/IXCSkizzenbuch.htm'],...silhouettes]
// American ships on the booklet of general plans of one ship, which stands for her class: item on archive.org, ship, year of the plans
const navyPlans={southcarolina:['bb26bogp1915','South Carolina',1915],delaware:['bb28bogp1919','Delaware',1919],florida:['bb30bogp1923','Florida',1923],wyoming:['bb32bogp19xx','Wyoming'],arkansas:['bb33bogp1944','Arkansas',1944],idaho:['bb40bogp1944','New Mexico',1944],
  langley22:['cv1ga1922','Langley',1922],ranger:['cv4bogp1944','Ranger',1944],wasp40:['cv7bogp1942','Wasp',1942],sangamon:['cve28bogp1945','Chenango',1945],charger:['cve30bogp1944v1','Charger',1944],wolverine:['ix64bogp1943','Wolverine',1943],
  omaha:['cl4bogp1943','Omaha',1943],pensacola43:['ca24bogp1941','Pensacola',1941],northampton45:['ca27bogp1945','Chester',1945],neworleans43:['ca37bogp193x','Tuscaloosa'],brooklyn43:['cl46bogp19xx','Phoenix'],cleveland43:['cl89bogp1946','Miami',1946],mahan36:['dd384bogp1937','Dunlap',1937],bagley37:['dd391bogp1942','Henley',1942]}
const smallPlans={cyclops10:['ac4bogp1916','Cyclops',1916],kanawha15:['ao3bogp1944','Cuyama',1944],vestal09:['ar4bogp1936v2','Vestal',1936],dixie93:['ad1bogp1917','Dixie',1917],
  wright21:['av1bogp1944','Wright',1944],aroostook17:['cm4bogp192x','Shawmut'],relief20:['ah1bogp1945','Relief',1945],barnegat41:['avp10bogp1943','Barnegat',1943],
  gilliam44:['apa57bogp1943','Gilliam',1943],hayes41:['ap39bogp1942','President Hayes',1942],jamestown44:['agp13bogp1944','Cyrene',1944],lst42:['lst1bogp1942v2','LST-1',1942],
  lsd43:['lsd8bogp1960','White Marsh',1960],lci42:['lcil351bogp194x','LCI(L)-351'],erie36:['pg50bogp1936','Erie',1936],panay28:['pr5bogp1929','Panay',1929],
  campbell36:['wpg34bogp1936','Ingham',1936],auk42:['am55bogp1943','Raven',1943],bird18:['am35bogp1923','Whippoorwill',1923],eagle18:['pe1bogp1922','Eagle 1',1922],
  sc42:['sc1013bogp194x','SC-1013'],pc42:['pc461bogp1945','PC-461',1945]}
const measuredModels={
  ...Object.fromEntries(Object.entries(smallPlans).map(([kind,[item,ship,year]])=>[kind,[`Hull, houses, funnel, masts and guns are measured on the US Navy’s general plans of the ${ship}${year?` of ${year}`:''}. Changes made at other times and differences between sisters are not shown. `+small[0],
    `Rumpf, Aufbauten, Schornstein, Masten und Geschütze sind nach den Generalplänen der US-Marine für die ${ship}${year?` von ${year}`:''} vermessen. Umbauten aus anderer Zeit und Unterschiede zwischen Schwesterschiffen sind nicht gezeigt. `+small[1],[[`General plans, USS ${ship}${year?', '+year:''}`,'https://archive.org/details/'+item]]]])),
  ...Object.fromEntries(Object.entries(navyPlans).map(([kind,[item,ship,year]])=>[kind,[`Lengths, heights, turrets, decks, funnels and masts are measured on the US Navy’s general plans of the ${ship}${year?` of ${year}`:''}. Changes made at other times and differences between sisters are not shown. `+small[0],
    `Längen, Höhen, Türme, Decks, Schornsteine und Masten sind nach den Generalplänen der US-Marine für die ${ship}${year?` von ${year}`:''} vermessen. Umbauten aus anderer Zeit und Unterschiede zwischen Schwesterschiffen sind nicht gezeigt. `+small[1],[[`General plans, USS ${ship}${year?', '+year:''}`,'https://archive.org/details/'+item]]]])),
  ...Object.fromEntries([['balao43','ss301bogp1945v2','Roncador',1945],['sargo39','ss197bogp1944','Seawolf',1944],['h13','ss30bogp19xx','H-3']].map(([kind,item,ship,year])=>[kind,[`Tower, bridge, periscopes, masts, guns and the line of the deck are measured on the US Navy’s general plans of the ${ship}${year?` of ${year}`:''}. The form under water is estimated. `+small[0],
    `Turm, Brücke, Sehrohre, Masten, Geschütze und Deckslinie sind nach den Generalplänen der US-Marine für die ${ship}${year?` von ${year}`:''} vermessen. Die Form unter Wasser ist geschätzt. `+small[1],[[`General plans, USS ${ship}${year?', '+year:''}`,'https://archive.org/details/'+item]]]])),
  victory1805:['Hull, decks and gun ports are measured on the plans of the ship in Greenwich, scale 1:48. Masts, yards and ropes follow the rules printed by David Steel in 1794. The carvings, the places of the crew and the sails set are drawn freely.','Rumpf, Decks und Stückpforten sind nach den Plänen des Schiffs in Greenwich im Maßstab 1:48 vermessen. Masten, Rahen und Tauwerk folgen den Regeln, die David Steel 1794 drucken ließ. Schnitzwerk, Plätze der Mannschaft und gesetzte Segel sind frei gezeichnet.',[['Plans of the Victory: lines and gun ports (ZAZ0120, Royal Museums Greenwich)','https://www.rmg.co.uk/collections/objects/rmgc-object-79911'],['Plans of the Victory: inboard profile (ZAZ0122, Royal Museums Greenwich)','https://www.rmg.co.uk/collections/objects/rmgc-object-79913'],['David Steel, Elements and Practice of Rigging, 1794','https://archive.org/details/bim_eighteenth-century_the-elements-and-practic_steel-david_1794_1']]],
  bismarck41:['The model is measured on the general plans of her yard, scale 1:200. The plans show no boats; those follow the plans of her sister Tirpitz. '+small[0],'Das Modell ist nach den Generalplänen der Werft im Maßstab 1:200 vermessen. Boote fehlen auf den Plänen, sie folgen denen der Schwester Tirpitz. '+small[1],[['General plans of the Bismarck, Blohm & Voss (Bundesarchiv)','https://archive.org/details/yn509bogp193x'],['General plans of the Tirpitz, 1939 (Bundesarchiv)','https://archive.org/details/yn128bogp1939']]],
  tirpitz41:['Hull and superstructure are measured on the general plans of her sister Bismarck, scale 1:200, and compared with the plans of the Tirpitz of 1939. Boats and cranes follow her own plans. Changes made during the war are not shown. '+small[0],'Rumpf und Aufbauten sind nach den Generalplänen der Schwester Bismarck im Maßstab 1:200 vermessen und mit den Plänen der Tirpitz von 1939 verglichen. Boote und Kräne folgen ihren eigenen Plänen. Umbauten im Krieg fehlen. '+small[1],[['General plans of the Tirpitz, 1939 (Bundesarchiv)','https://archive.org/details/yn128bogp1939'],['General plans of the Bismarck, Blohm & Voss (Bundesarchiv)','https://archive.org/details/yn509bogp193x']]],
  spee:['The model is measured on the general plans of her yard, scale 1:200. '+small[0],'Das Modell ist nach den Generalplänen der Werft im Maßstab 1:200 vermessen. '+small[1],[['General plans of the Admiral Graf Spee, 1934 (Bundesarchiv)','https://archive.org/details/yn124bogp1934']]],
  scheer34:['No plans of the Admiral Scheer were found. The model follows the plans of her sister Admiral Graf Spee and shows her before the refit of 1940, with her own beam. '+small[0],'Pläne der Admiral Scheer haben sich nicht gefunden. Das Modell folgt den Plänen der Schwester Admiral Graf Spee und zeigt sie vor dem Umbau von 1940, mit ihrer eigenen Breite. '+small[1],[['General plans of her sister Admiral Graf Spee, 1934 (Bundesarchiv)','https://archive.org/details/yn124bogp1934']]],
  yamato:['No plan of the yard was found that can be used freely. Hull, turrets, tower, funnel and masts are measured on photographs: the trials of October 1941, the fitting out, the view from the air, and her sister Musashi in 1944. The breadths and the places of the light guns are estimated. She is shown as in 1944, with six more twin 12.7 cm mounts where two turrets stood before. '+small[0],'Ein frei nutzbarer Plan der Werft hat sich nicht gefunden. Rumpf, Türme, Turmmast, Schornstein und Masten sind auf Fotos vermessen: Probefahrt im Oktober 1941, Ausrüstung, Luftbild und die Schwester Musashi 1944. Breiten und Plätze der leichten Geschütze sind geschätzt. Gezeigt ist sie wie 1944, mit sechs weiteren 12,7-cm-Zwillingen, wo vorher zwei Türme standen. '+small[1],[['Yamato on her trials, 30 October 1941 (US Navy photograph)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-fornv/japan/japsh-xz/yamato.htm'],['Musashi leaving Brunei, October 1944 (US Navy photograph)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-fornv/japan/japsh-m/musashi.htm'],['Combined Fleet, record of the Yamato','http://www.combinedfleet.com/yamato.htm']]],
  musashi:['No plan of the yard was found that can be used freely. The model is measured on photographs of the Musashi in 1944 and of her sister Yamato. The breadths and the places of the light guns are estimated. She is shown as in 1944, with light guns where two turrets stood before. '+small[0],'Ein frei nutzbarer Plan der Werft hat sich nicht gefunden. Das Modell ist auf Fotos der Musashi von 1944 und der Schwester Yamato vermessen. Breiten und Plätze der leichten Geschütze sind geschätzt. Gezeigt ist sie wie 1944, mit leichten Geschützen, wo vorher zwei Türme standen. '+small[1],[['Yamato on her trials, 30 October 1941 (US Navy photograph)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-fornv/japan/japsh-xz/yamato.htm'],['Musashi leaving Brunei, October 1944 (US Navy photograph)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-fornv/japan/japsh-m/musashi.htm'],['Combined Fleet, record of the Musashi','http://www.combinedfleet.com/musashi.htm']]],
  iowa:['Hull and superstructure are measured on the US Navy’s general plans of her sister Missouri of 1944 and on the docking plan of the class. The open bridge round the conning tower, as Iowa and New Jersey first had it, follows photographs, and the breadth at the waterline is partly estimated. Both ships are shown in plain blue-grey; the camouflage pattern the Iowa wore in 1944 is left out. '+small[0],'Rumpf und Aufbauten sind nach den Generalplänen der US-Marine für die Schwester Missouri von 1944 und dem Dockplan der Klasse vermessen. Die offene Brücke um den Kommandoturm, wie Iowa und New Jersey sie zuerst hatten, folgt Fotos, die Breite an der Wasserlinie ist teilweise geschätzt. Beide Schiffe sind einfarbig blaugrau gezeigt, das Tarnmuster der Iowa von 1944 fehlt. '+small[1],[['General plans of the Missouri, 1944 (US Navy)','https://archive.org/details/bb63bogp1944'],['Docking plan of the Iowa class (US Navy)','https://archive.org/details/bb61classgad194x'],['Photographs of the Iowa, US Navy (ibiblio.org)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-usn/usnsh-i/bb61.htm'],['The bridge of the New Jersey (New Jersey State Library)','https://dspace.njstatelib.org/items/9923a2df-06d0-4987-a3ca-3dcbdf3a5767']]],
  fletcher:['The model is measured on the US Navy’s general plans of the Sigsbee of 1944. It stands for all ships of the class with the square bridge. '+small[0],'Das Modell ist nach den Generalplänen der US-Marine für die Sigsbee von 1944 vermessen. Es steht für alle Schiffe der Klasse mit eckiger Brücke. '+small[1],[['Booklet of General Plans, USS Sigsbee, 1944','https://archive.org/details/dd502bogp1944']]],
  deutschland33:['The model is measured on the general plans of her yard, scale 1:200, and shows her in her first years. '+small[0],'Das Modell ist nach den Generalplänen der Werft im Maßstab 1:200 vermessen und zeigt sie in ihren ersten Jahren. '+small[1],[['General plans of the Deutschland (Bundesarchiv)','https://archive.org/details/yn219bogp193x']]],
  scharnhorst39:['The model is measured on the general plans of the Scharnhorst, 1:200, and shows her after the changes of 1939. The later bow, funnel cap and mainmast follow photographs. '+small[0],'Das Modell ist nach den Generalplänen der Scharnhorst im Maßstab 1:200 vermessen und zeigt sie nach dem Umbau von 1939. Der spätere Bug, die Schornsteinkappe und der Großmast folgen Fotos. '+small[1],[...scharnhorstPlans,['Photographs of the Scharnhorst, US Navy (ibiblio.org)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-fornv/germany/gersh-s/scharn2.htm']]],
  gneisenau38:['The model is measured on the general plans of the Scharnhorst class, 1:200. The bow and the funnel cap added in 1939 follow photographs. '+small[0],'Das Modell ist nach den Generalplänen der Scharnhorst-Klasse im Maßstab 1:200 vermessen. Der 1939 geänderte Bug und die Schornsteinkappe folgen Fotos. '+small[1],scharnhorstPlans],
  hipper39:['Admiral Hipper and Blücher are shown after the general plans of the Blücher of August 1939, 1:100. Differences between the two ships are not shown. '+small[0],'Admiral Hipper und Blücher sind nach den Generalplänen der Blücher vom August 1939 im Maßstab 1:100 dargestellt. Unterschiede zwischen beiden Schiffen sind nicht gezeigt. '+small[1],hipperPlans],
  eugen41:['The hull is measured on the general plans of the Prinz Eugen of November 1937 and the lines plan of 1940. Those plans still show an earlier mast, so tower and masts follow the plans of her sister Blücher of 1939. Changes made during the war are not shown. '+small[0],'Der Rumpf ist nach den Generalplänen der Prinz Eugen vom November 1937 und dem Linienriss von 1940 vermessen. Diese Pläne zeigen noch einen früheren Mast, deshalb folgen Turm und Masten den Plänen der Schwester Blücher von 1939. Änderungen während des Krieges sind nicht gezeigt. '+small[1],hipperPlans],
  seydlitz39:['This ship was never finished as a cruiser. The model follows the plans of the Prinz Eugen and Blücher with this ship’s own size, and shows her as planned. '+small[0],'Dieses Schiff wurde als Kreuzer nie fertig. Das Modell folgt den Plänen der Prinz Eugen und der Blücher mit den eigenen Maßen des Schiffs und zeigt es, wie es geplant war. '+small[1],hipperPlans],
  ...Object.fromEntries(['uviia','uviib','uviic','uviic41','uviid','uviif'].map(k=>[k,k==='uviic'?
    ['The model is measured on the general plan of U 570, a type VII C boat captured in 1941. It stands for all boats of the type. '+boats[0],'Das Modell ist nach dem Generalplan von U 570 vermessen, einem 1941 erbeuteten Boot des Typs VII C. Es steht für alle Boote des Typs. '+boats[1],sevenPlan]:
    ['The model carries the hull and tower of the type VII C, measured on the general plan of U 570, to the size of this type. Guns and platforms follow recognition drawings of the US Navy. '+boats[0],'Das Modell überträgt Rumpf und Turm des Typs VII C, vermessen nach dem Generalplan von U 570, auf die Größe dieses Typs. Geschütze und Plattformen folgen Erkennungszeichnungen der US-Marine. '+boats[1],[...sevenPlan,...silhouettes]]])),
  uxxi:['Hull and tower are measured on photographs of U 3008, a boat of this type that the US Navy tested after the war. Beam, draught and height come from the navy’s design study of the type. '+boats[0],'Rumpf und Turm sind auf Fotos von U 3008 vermessen, einem Boot dieses Typs, das die US-Marine nach dem Krieg erprobte. Breite, Tiefgang und Höhe stammen aus ihrer Studie über den Typ. '+boats[1],[['Photographs of U 3008, US Navy (ibiblio.org)','https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-usn/usnsh-u/u3008.htm'],['Design study of the type XXI, US Navy, 1946 (uboatarchive.net)','https://www.uboatarchive.net/Design/DesignStudiesTypeXXI.htm']]],
  ...Object.fromEntries(['uix','uixb','uixc','uixc40','uixd'].map(k=>[k,k==='uixc40'?
    ['The model is measured on the boat’s plans in the German sketch book of the type IX C/40: side, deck, cross-sections and tower. Guns follow recognition drawings of the US Navy. '+boats[0],'Das Modell ist nach den Bootsplänen im deutschen Skizzenbuch des Typs IX C/40 vermessen: Seitenansicht, Deck, Querschnitte und Turm. Die Geschütze folgen Erkennungszeichnungen der US-Marine. '+boats[1],ninePlan]:
    ['The model carries the hull of the type IX C/40, measured on the plans in its German sketch book, to the size of this type. Guns and platforms follow recognition drawings of the US Navy. '+boats[0],'Das Modell überträgt den Rumpf des Typs IX C/40, vermessen nach den Plänen im deutschen Skizzenbuch, auf die Größe dieses Typs. Geschütze und Plattformen folgen Erkennungszeichnungen der US-Marine. '+boats[1],ninePlan]])),
  uxb:['The model is measured on the plans of the Germaniawerft in Kiel, which built the type: hull, tower, guns and the 30 mine shafts as drawn in 1941. The breadth of the deck is estimated. '+boats[0],'Das Modell ist nach den Plänen der Bauwerft vermessen, der Germaniawerft in Kiel: Rumpf, Turm, Geschütze und die 30 Minenschächte wie 1941 gezeichnet. Die Breite des Decks ist geschätzt. '+boats[1],[['Plans in the handbook of the type X B, Germaniawerft (uboatarchive.net)','https://www.uboatarchive.net/Manual/ManualXB.htm'],...silhouettes]],
  uxiv:['The model follows what the crews of U 459 and U 464 told the Royal Navy: length, beam, draught, the deck five metres broad and the guns. The lines of the hull are taken from the related type IX. '+boats[0],'Das Modell folgt den Angaben der Besatzungen von U 459 und U 464 gegenüber der Royal Navy: Länge, Breite, Tiefgang, das fünf Meter breite Deck und die Geschütze. Die Linien des Rumpfes stammen vom verwandten Typ IX. '+boats[1],[['Report on the crew of U 464, Royal Navy, 1942 (uboatarchive.net)','https://www.uboatarchive.net/Int/U-464INT.htm'],['Report on the crew of U 459, Royal Navy, 1943 (uboatarchive.net)','https://www.uboatarchive.net/Int/U-459INT.htm'],...silhouettes]]
}
// The themes of History of the World by their mark, as in the ships of index.json. A ship can belong to several.
const themes=new Map(areas.map(a=>[a.id,a.name]))
const eventLink=([year,title])=>'#history?event='+encodeURIComponent(year+' '+title)
// Type, theme, country and period put the ships into groups, the others into one row.
const orders={kind:['By type','Nach Typ'],theme:['By theme','Nach Thema'],country:['By nationality','Nach Nationalität'],period:['By period','Nach Zeit'],year:['By year','Nach Jahr'],name:['By name','Nach Namen'],length:['By length','Nach Länge'],guns:['By guns','Nach Geschützen']}

/** The register: ships of the journeys and sea battles, aircraft, airships, cars, trains, tanks, guns and soldiers as a museum (src/shipMuseum.js) or as a gallery, and a page for each with its model on a stand. */
export function createShips(leave){
  const el=make('dialog')
  el.id='ships'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="shipTools"><input type="search"><button type="button" data-more aria-expanded="false" aria-controls="shipFilters"></button><select data-order></select><div class="shipViews" role="group"></div><span role="status"></span><div class="shipPeriods shipParts" role="group"></div>
      <div id="shipFilters" role="group" hidden><select data-kind></select><select data-country></select><select data-theme></select><select data-build></select><button type="button" data-story aria-pressed="false"></button><button type="button" data-clear></button><div class="shipPeriods" role="group"></div><div class="gunLegend"></div></div>
      <div class="shipPeriods shipNations" role="group"></div></div>
    <div class="shipWall"><p class="shipLead"></p><div class="wonderLead" hidden></div><section class="shipSpecials"><div class="wallHead"><h2></h2></div><div></div></section><div class="shipTiles"></div><button class="shipMore"></button></div>
    <article class="shipOne" tabindex="-1" hidden></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),wall=q('.shipWall'),tiles=q('.shipTiles'),one=q('.shipOne'),search=q('[type=search]'),kind=q('[data-kind]'),country=q('[data-country]'),theme=q('[data-theme]'),build=q('[data-build]'),order=q('[data-order]'),story=q('[data-story]'),more=q('.shipMore'),filters=q('#shipFilters'),filterButton=q('[data-more]'),partChips=q('.shipParts'),chips=q('.shipPeriods:not(.shipParts,.shipNations)'),nations=q('.shipNations'),views=q('.shipViews'),slider=sizeSlider(wall,'.shipTile'),wonderLead=q('.wonderLead')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  let ships=[],byId=new Map,details,history,found=[],period='',part='',guns='',fought=null,current=null,special=null,stage=null,turn=0,top=0,clear=null,view='museum'
  try{if(localStorage.getItem('maphistory.register')==='gallery')view='gallery'}catch{}

  const nameOf=s=>t(...s.n),picture=s=>s.picture||(s.land?landPicture(s.id):`./ships/models/${s.p}.webp`)
  const typeOf=s=>t(...details.ships[s.id].type||kinds[s.k].slice(2))
  const span=s=>s.z&&s.z!==s.y?s.y<0&&s.z<0?`${-s.y}–${yearText({y:s.z})}`:`${yearText({y:s.y})} – ${yearText({y:s.z})}`:yearText({y:s.y})
  const image=(s,lazy)=>Object.assign(new Image(432,288),{src:picture(s),alt:'',decoding:'async',className:s.k==='airship'?'whole':'',...lazy&&{loading:'lazy'}})
  /** The number of guns or the heaviest gun of a ship, in the colour of its band. */
  const badgeOf=s=>s.land||s.m?undefined:gunBadge(s.g,details.arms[details.ships[s.id].arms]?.w)
  const badge=b=>Object.assign(make('span','gunBadge gun'+b.level,t(...b.words)),{title:b.scale==='sail'?t('Number of guns','Zahl der Kanonen'):t('Heaviest guns','Schwerste Geschütze')})
  let allStacks=new Map(),stacks=new Map()
  const stackName=s=>{
    const n=stacks.get(s)?.length
    return n>1?t(`${number(n)} vessels`,`${number(n)} Schiffe`):''
  }
  function tile(s){
    const b=button('shipTile',()=>show(s),image(s,true),s.badge&&badge(s.badge),buildMark(s.b),make('strong','',nameOf(s)),make('small','',`${span(s)} · ${t(...countries[s.c])}`),make('small','',typeOf(s)),order.value==='length'&&s.l&&make('small','',t(`${metres(s.l)} m long`,`${metres(s.l)} m lang`)),s.m&&make('small','',t(`about ${s.m} men`,`etwa ${s.m} Mann`)))
    const count=stackName(s)
    if(count)b.append(make('small','shipStack',count))
    b.dataset.ship=s.id
    return b
  }
  const rows=tileWall({host:tiles,root:wall,more,tile})
  const within=(s,p)=>s.y<=p[2]&&(s.z||s.y)>=p[1]
  // The best known ships stand for their group.
  const fame=s=>(specials[s.id]?1000:0)+(s.s?100:0)+(details.ships[s.id].battles?.length||0)*10+Math.min(9,history.ships[s.id]?.length||0)-(s.t?500:0)
  const museum=shipMuseum({t,stackName,kinds,countries,parts,wonderGroups,nameOf,typeOf,span,picture,fame,inPart,show:s=>show(s),mark:s=>buildMark(s.b),
    // Ships of one class or with the same picture look alike.
    alike:s=>s.land?s.id:details.ships[s.id].as??s.p,
    enter(id){leaving();choosePart(id)},
    specials:()=>Object.entries(specials).map(([id,{title,cover}])=>({name:t(...title),cover,open:()=>showSpecial(id)})),
    lobbyLinks:()=>make('div','shipLinks',inward(t('Compare sizes','Größen vergleichen'),'#compare'))})
  wall.after(museum.el)
  views.after(slider)
  addEventListener('museumsize',rows.refit)
  const inMuseum=()=>view==='museum',room=()=>inMuseum()?museum.scroller:wall
  /** Shows the museum or the gallery, or neither beside the page of a model. */
  function openRoom(open){
    wall.hidden=!open||inMuseum()
    museum.el.hidden=!open||!inMuseum()
    q('.shipTools').hidden=!open
  }
  function arrange(plain){
    if(inMuseum()){
      tiles.replaceChildren()
      found=museum.draw(found,{part,plain,lead:part==='wonder'&&wonderLead})
      return
    }
    museum.scroller.replaceChildren()
    q('.shipLead').after(wonderLead)
    const groups={
      kind:()=>[kind,grouped(found,s=>s.k,Object.keys(kinds)),id=>t(...kinds[id])],
      country:()=>{
        const list=grouped(found,s=>s.c,Object.keys(countries))
        // Countries with a few ships share the last group.
        const large=list.filter(([,ships])=>ships.length>4).sort((a,b)=>b[1].length-a[1].length),rest=list.filter(([,ships])=>ships.length<5)
        return [country,large.length&&rest.length>1?[...large,['',rest.flatMap(([,ships])=>ships)]]:list,id=>id?t(...countries[id]):t('Other countries','Andere Länder')]
      },
      theme:()=>[theme,grouped(found,s=>[...s.a||''].filter(id=>!theme.value||id===theme.value),[...themes.keys()]).sort((a,b)=>b[1].length-a[1].length),id=>t(...themes.get(id))],
      period:()=>[null,grouped(found,s=>periods.filter(p=>within(s,p)).map(p=>p[0]),periods.map(p=>p[0]).filter(id=>!period||id===period)),id=>t(...periods.find(p=>p[0]===id)[3])]
    }[order.value==='country'&&country.value?'kind':order.value]?.()
    if(part==='wonder'&&order.value==='kind')return rows.groups(wonderGroups.map(([name,ids])=>({title:t(...name),items:ids.map(id=>byId.get(id)).filter(s=>found.includes(s))})).filter(g=>g.items.length))
    if(groups?.[1].length>1){
      const [field,list,title]=groups
      return rows.groups(list.map(([id,items])=>({title:title(id),items:items.toSorted((a,b)=>fame(b)-fame(a)),open:id?()=>{
        leaving()
        field?field.value=id:period=id
        filter()
      }:null})))
    }
    if(order.value==='name')return rows.list(found.toSorted((a,b)=>nameOf(a).localeCompare(nameOf(b),language,{numeric:true})),s=>normalize(nameOf(s)).match(/[a-z]/)?.[0].toUpperCase())
    if(order.value==='length')return rows.list(found.toSorted((a,b)=>(b.l||0)-(a.l||0)))
    if(order.value==='guns'){
      const rank=s=>s.badge?(s.badge.scale==='sail'?1e6:0)+s.badge.value*100+(s.badge.scale==='steel'?parseInt(s.badge.words[0]):0):-1
      return rows.list(found.toSorted((a,b)=>rank(b)-rank(a)),s=>s.badge?`${scaleName(s.badge.scale)}: ${t(...bands[s.badge.scale][6-s.badge.level][1])}`:t('Guns not known here','Geschütze hier nicht bekannt'))
    }
    rows.list(found,order.value==='year'?s=>century(s.y):null)
  }
  const scaleName=scale=>({sail:t('Guns under sail','Kanonen unter Segeln'),steel:t('Heaviest gun of steel ships','Schwerstes Geschütz stählerner Schiffe'),shot:t('Weight of the shot','Gewicht der Kugel')})[scale]
  /** The colours of the guns. In the register each band is a button that shows its ships only. */
  const legend=(scale,choose)=>make('div','gunBands',make('span','',scale==='steel'&&!choose?t('Calibre','Kaliber'):scaleName(scale)),...bands[scale].map(([,words],i)=>{
    const level=6-i,name=`gunBadge gun${level}`,id=scale+level
    if(!choose)return make('span',name,t(...words))
    const b=button(name,()=>{guns=guns===id?'':id;filter()},t(...words))
    b.dataset.guns=id
    return b
  }))
  /** A button for each nationality among the models that fit the other filters, the one with the most models first. */
  function nationChips(fitting){
    const counts=new Map,held=nations.contains(document.activeElement),left=nations.scrollLeft
    for(const s of fitting)counts.set(s.c,(counts.get(s.c)||0)+1)
    if(country.value&&!counts.has(country.value))counts.set(country.value,0)
    const chip=(id,name,n)=>{const b=button('',()=>{country.value=country.value===id?'':id;filter()},name,make('small','',number(n)));b.setAttribute('aria-pressed',String(country.value===id));return b}
    nations.replaceChildren(chip('',t('All nationalities','Alle Nationalitäten'),fitting.length),...[...counts].sort((a,b)=>b[1]-a[1]).map(([id,n])=>chip(id,t(...countries[id]),n)))
    nations.scrollLeft=left
    if(held)nations.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  // The models of one battle, as long as its name stands in the search.
  const inFight=s=>!fought||(details.ships[s.id].battles?.map(b=>b[0])||s.land?.battles||[]).includes(fought.id)
  function filter(){
    if(fought&&!fought.name.includes(search.value))fought=null
    const terms=normalize(search.value.trim()).split(/\s+/),time=periods.find(p=>p[0]===period)
    const fitting=ships.filter(s=>inPart(s,part)&&inFight(s)&&(!kind.value||s.k===kind.value)&&(!theme.value||s.a?.includes(theme.value))&&(!build.value||(s.b||0)===+build.value)&&(story.getAttribute('aria-pressed')!=='true'||s.s)&&(!guns||s.badge&&s.badge.scale+s.badge.level===guns)&&(!time||within(s,time))&&terms.every(w=>s.words.includes(w)))
    found=country.value?fitting.filter(s=>s.c===country.value):fitting
    nationChips(fitting)
    // The button tells how many of the filters behind it are in use.
    const used=[kind.value,country.value,theme.value,build.value,period,guns,story.getAttribute('aria-pressed')==='true'].filter(Boolean).length
    filterButton.replaceChildren(icon(SlidersHorizontal),t('Filters','Filter'),...used?[make('small','',String(used))]:[])
    q('[data-clear]').disabled=!used
    // The ships found stand at the top.
    q('.shipSpecials').hidden=!!(part&&part!=='ships'||order.value!=='kind'||terms[0]||kind.value||country.value||theme.value||build.value||guns||time||story.getAttribute('aria-pressed')==='true')
    const plain=!used&&!terms[0]
    order.hidden=nations.hidden=slider.hidden=inMuseum()
    for(const b of views.children)b.setAttribute('aria-pressed',String(b.dataset.view===view))
    // The lobby shows a few of all models only, so the number is taken before.
    const total=found.length
    stacks=part!=='wonder'&&(inMuseum()||order.value==='kind')?shipStacks(found,inMuseum()):new Map()
    if(stacks.size)found=found.filter(s=>!stacks.has(s)||stacks.get(s)[0]===s)
    const shown=found.length
    arrange(plain)
    if(!found.length&&!inMuseum())tiles.append(make('p','nothing',t('No model matches. Try fewer filters.','Kein Modell passt dazu. Versuchen Sie es mit weniger Filtern.')))
    wonderLead.hidden=part!=='wonder'
    q('.shipLead').hidden=part==='wonder'
    q('[role=status]').textContent=shown<total?t(`${number(total)} entries · ${number(shown)} models`,`${number(total)} Einträge · ${number(shown)} Modelle`):t(`${number(total)} models`,`${number(total)} Modelle`)
    q('.gunLegend').hidden=!!(part&&part!=='ships'||kind.value&&!parts.ships[1].includes(kind.value))
    for(const b of q('.gunLegend').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.guns===guns))
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.period===period))
    for(const b of partChips.children){const on=b.dataset.part===part;b.setAttribute('aria-pressed',String(on));if(on)partChips.scrollLeft=Math.max(0,b.offsetLeft+b.offsetWidth-partChips.clientWidth)}
  }
  function options(select,all,list){
    const chosen=select.value,before=chosen||list[0][0]
    select.replaceChildren(...all?[new Option(all,'')]:[],...list.map(([id,name])=>new Option(name,id)))
    select.value=all&&!chosen?'':before
  }

  const outward=(text,href)=>Object.assign(make('a','',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
  const inward=(text,hash,sign)=>button('',()=>openLink(hash),sign&&icon(sign),text)
  function battleRow([id,...rest],type,d){
    const b=battles.find(b=>b.id===id),place=make('div','',make('span','year',yearText({y:b.year})),button('shipTitle',()=>openLink('#'+id),t(...b.name)))
    const where=[inward(t('Battle in 3D','Schlacht in 3D'),`#${id}-3d`,Box),details.onMap[id]&&inward(t('On the map','Auf der Karte'),eventLink(details.onMap[id]),MapPin)].filter(Boolean)
    if(type)return make('li','',place,make('p','',t(`${rest[0]} ships of this type`,rest[0]===1?'1 Schiff dieses Typs':`${rest[0]} Schiffe dieses Typs`).replace(/^1 ships/,'1 ship')),make('div','shipLinks',...where))
    const [leader,guns,losses,split,fate]=rest,men=guns&&d.men
    const loss=split?[t('killed','Tote'),t('wounded','Verwundete')].map((w,i)=>split[i]==null?'':`${number(split[i])} ${w}`).filter(Boolean).join(', '):Array.isArray(losses)?t(...losses):losses?t(`${number(losses)} casualties`,`${number(losses)} Verluste`):''
    return make('li','',place,fate&&make('p','',t(...fate)+(/[.!?]$/.test(t(...fate))?'':'.')),make('small','',[leader&&t(...leader),guns?men?t(`about ${number(guns)} men`,`etwa ${number(guns)} Mann`):t(`${number(guns)} guns`,`${number(guns)} Kanonen`):'',loss].filter(Boolean).join(' · ')),make('div','shipLinks',...where))
  }
  function gunSection(arms,count){
    const notes=[]
    if(count)notes.push(t(`${number(count)} ${count===1?'gun':'guns'} in all, by the sources of the battle.`,`Insgesamt ${number(count)} ${count===1?'Kanone':'Kanonen'}, nach den Quellen der Schlacht.`))
    if(!arms)notes.push(t('The size of her guns and their place on board are not known here yet.','Die Kaliber und der Platz der Geschütze an Bord sind hier noch nicht bekannt.'))
    else if(arms.u)notes.push(t('This is the usual armament of ships of this navy with so many guns, not a list for this very ship.','Das ist die übliche Bewaffnung von Schiffen dieser Marine mit so vielen Kanonen, keine Liste genau dieses Schiffs.'))
    else notes.push(t(`As in ${arms.y}.`,`Stand ${arms.y}.`))
    if(arms)notes.push(arms.s?t('Source: ','Quelle: '):t('Not yet compared with a source.','Noch nicht mit einer Quelle verglichen.'))
    return section(t('Guns','Bewaffnung'),arms&&make('ul','shipGuns',...arms.w.map(w=>{const [n,what,where]=gunWords(w,t,number);return make('li','',make('b','',n+(/^\d+$/.test(n)&&w!=='ram'&&!/planes|mines/.test(w)?' ×':'')),make('span','',what,where&&make('small','',where)))})),make('p','',notes.join(' '),arms?.s&&outward(arms.s[0],arms.s[1])))
  }
  const section=(title,...parts)=>make('section','',make('h3','',title),...parts)
  /** The guns with their number in large figures, and a dot in the colour of the calibre for each of them, deck by deck. */
  function gunDisplay(s,arms,count){
    const box=gunSection(arms,count),b=badgeOf(s),list=box.querySelector('.shipGuns')
    list?.childNodes.forEach((li,i)=>{
      const g=gunBand(arms.w[i])
      if(!g)return
      li.classList.add('gun'+g.level)
      if(g.n)li.append(Object.assign(make('span',arms.w[i].includes('/')?'gunDots mixed':'gunDots',...Array.from({length:g.n},()=>make('i'))),{ariaHidden:'true'}))
    })
    if(b){
      const [n,...rest]=t(...b.words).split(' ')
      box.querySelector('h3').after(make('p','gunTotal gun'+b.level,make('strong','',b.scale==='sail'?n:t(...b.words)),make('span','',b.scale==='sail'?rest.join(' '):t('heaviest guns','schwerste Geschütze'))))
    }
    const scale=arms?.w.map(gunBand).find(Boolean)?.scale
    if(scale)list.after(legend(scale),...arms.w.some(w=>w.includes('/'))?[make('p','',t('Rings stand for guns of mixed sizes, in the colour of the heaviest.','Ringe stehen für Geschütze gemischter Kaliber, in der Farbe des schwersten.'))]:[])
    else if(b)box.querySelector('.gunTotal').after(legend('sail'))
    return box
  }
  // A date of the history, such as 1805, 1805-10, 1805-10-21, or two of them with .. between.
  const dateText=date=>date.split('..').map(part=>{
    const [y,m,d]=part.split('-')
    return m?new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{year:'numeric',month:'short',...d&&{day:'numeric'},timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d||1))):y
  }).join(' – ')
  function historySection(s){
    const rows=history.ships[s.id]
    return section(t('History and deployments','Geschichte und Einsätze'),rows?make('ol','shipHistory',...rows.map(([date,en,de])=>make('li','',make('span','year',dateText(date)),make('span','',t(en,de))))):make('p','',t('No dated history of this ship with a source has been added yet. Her part in the battles and voyages of this atlas stands below.','Eine Geschichte dieses Schiffs mit Daten und Quelle fehlt hier noch. Ihr Anteil an den Schlachten und Reisen dieses Atlas steht unten.')))
  }
  /** The events and themes of History of the World to which a ship belongs. */
  function atlasSections(s,d){
    const named=[...s.a||''].filter(id=>themes.has(id))
    // Place centres from the history index and data/campaigns/uboats.txt (Sabang).
    // Only name a deployment when its dated service record explicitly names the port.
    const ports=[['Brest',-4.495,48.381],['Dakar',-17.45,14.67],['New York',-73.987,40.756],['Sabang',95.2,5.95]]
    const spots=new Map()
    for(const [date,en] of history.ships[s.id]||[]){
      const year=/^([0-9]{4})/.exec(date)?.[1]
      if(!year)continue
      for(const [port,x,y] of ports){
        if(!new RegExp('(?:^|(?:at|to|in|from|de|off|Shells) )'+port+'(?:$|[ ,;.])').test(en))continue
        const title=port+' · '+year
        spots.set(title,inward(title,'#history?area=A&years='+year+'-'+year+'&at='+x+','+y+',20',MapPin))
      }
    }
    const dates=inward(t('World map','Weltkarte')+' · '+yearText({y:s.y}),'#history?area=A&years='+s.y+'-'+s.y,Globe)
    return [section(t('In the atlas','Im Atlas'),make('div','shipLinks',dates,...spots.values())),d.events&&section(t('Events','Ereignisse'),make('ul','shipRows shipEvents',...d.events.map(i=>details.events[i]).map(e=>make('li','',make('div','',make('span','year',yearText({y:e[0]})),button('shipTitle',()=>openLink(eventLink(e)),t(e[1],e[2]))))))),
      !!named.length&&section(t('Themes','Themen'),make('div','shipLinks',...named.map(id=>inward(t(...themes.get(id)),'#history?area='+id,Globe))))]
  }
  const weaponsOf=s=>ordnanceOf(s,details.arms[details.ships[s.id].arms]?.w,details.ships[s.id].type?.[0])
  const lengthOf=o=>parseFloat([o.facts.long||0].flat()[0])
  /** The weapons of a ship, a vehicle or a gun, each with its own page. */
  function weaponSection(s){
    const list=weaponsOf(s).map(o=>byId.get(o.id))
    return !!list.length&&make('section','landNear',make('h3','',s.land?s.k==='cannon'?t('What it fired','Was es verschoss'):t('Its weapons','Seine Waffen'):t('Torpedoes, bombs and shells','Torpedos, Bomben und Granaten')),
      !s.land&&make('p','',t('Types that her navy had in use at her time and that fit her guns or tubes. What lay on board on a given day is not known here.','Arten, die ihre Marine zu ihrer Zeit in Gebrauch hatte und die zu ihren Geschützen oder Rohren passen. Was an einem bestimmten Tag an Bord lag, ist hier nicht bekannt.')),make('div','shipTiles',...list.map(tile)))
  }
  /** What carried or fired a weapon, the best known first. */
  function carrierSection(s){
    const o=ordnance.find(o=>o.id===s.id),all=o?ships.filter(x=>x!==s&&weaponsOf(x).includes(o)):[],list=all.toSorted((a,b)=>!!b.land-!!a.land||fame(b)-fame(a)).slice(0,12)
    return !!list.length&&make('section','landNear',make('h3','',t('Carried or fired by','Getragen oder verschossen von')),all.length>list.length&&make('p','',t(`${list.length} of ${number(all.length)} models in this register that fit it by navy, year and guns.`,`${list.length} von ${number(all.length)} Modellen dieses Registers, die nach Marine, Jahr und Bewaffnung dazu passen.`)),make('div','shipTiles',...list.map(tile)))
  }
  /** The page of any model: its name and years on the wall, the model below them, then the figures and what is told about it. shape is long, tall or nothing. */
  function layout(s,type,shape,host,sure,glance,facts,...rest){
    const row=([a,b])=>{const dd=make('dd','',b);return make('div',dd.textContent.length>20?'wide':'',make('dt','',a),dd)}
    return make('div','shipPage '+shape,
      make('div','shipRoom',make('div','shipHead',make('div','',make('p','kicker',`${type} · ${t(...countries[s.c])}`,buildMark(s.b)),make('h2','',nameOf(s))),make('dl','shipGlance',...glance.map(row)),sure),
        make('figure','',host,make('figcaption','',icon(Rotate3d),make('span','',t('Drag to turn, pinch or scroll to come closer. Close up, two fingers or the right mouse button move it.','Ziehen zum Drehen, zwei Finger oder Mausrad für nah und fern. Aus der Nähe verschieben es zwei Finger oder die rechte Maustaste.'))))),
      make('div','shipTold',!!facts.length&&make('dl','shipSpecs',...facts.map(row)),...rest))
  }
  /** Ships of the same class, or else of the same kind, navy and time, the nearest in years first. */
  function sisters(s,d){
    if(s.t)return
    const near=list=>list.toSorted((a,b)=>Math.abs(a.y-s.y)-Math.abs(b.y-s.y)||fame(b)-fame(a)).slice(0,6),others=ships.filter(o=>o!==s&&!o.land&&!o.t&&o.k===s.k)
    const same=d.type&&/class|type/i.test(d.type[0])?others.filter(o=>details.ships[o.id].type?.[0]===d.type[0]):[],list=near(same.length?same:others.filter(o=>o.c===s.c&&Math.abs(o.y-s.y)<=30))
    return !!list.length&&make('section','landNear',make('h3','',same.length?t('Of the same class','Aus derselben Klasse'):t('Of the same navy and time','Aus derselben Marine und Zeit')),make('div','shipTiles',...list.map(tile)))
  }
  function page(s,d){
    const type=typeOf(s),plain=d.guns&&!d.steel&&/battle|fine/.test(d.model.model)
    const year=d.built&&/^\d+$/.test(d.built[0])?String(d.built[0]):'',place=d.built?.length>1&&t(d.built[1],d.built[2]),built=(s.b?[place,year&&t(`launched ${year}`,`Stapellauf ${year}`)]:[year,place]).filter(Boolean).join(', ')
    const size=d.size&&t(`${metres(d.size[0])} m long, ${metres(d.size[1])} m wide`,`${metres(d.size[0])} m lang, ${metres(d.size[1])} m breit`)+(d.rough?t(' (estimated)',' (geschätzt)'):d.between?t(' (length between the perpendiculars)',' (Länge zwischen den Loten)'):'')
    const glance=[[s.b?t('Year','Jahr'):d.model.model==='liner'?t('In service','Im Dienst'):d.as==null?t('In this atlas','In diesem Atlas'):t('Years','Jahre'),span(s)],[s.b?t('Yard','Werft'):t('Built','Gebaut'),built],[t('Fate','Verbleib'),d.fate&&t(...d.fate)]].filter(f=>f[1])
    const facts=[[t('Status','Stand'),t(...builds[s.b||0])],[t('Type','Typ'),d.kind?make('details','shipKind',make('summary','',type),make('p','',t(...d.kind))):type],[t('Size','Größe'),size],[d.model.model==='voyage'||d.model.model==='liner'||!d.guns?t('Rig and engines','Antrieb'):t('Rig','Takelung'),d.rig&&t(...d.rig)],[t('Men on board','Menschen an Bord'),d.men&&!d.crew&&t(`about ${number(d.men)}`,`etwa ${number(d.men)}`)],[t('Crew','Besatzung'),d.crew&&t(...d.crew)]].filter(f=>f[1])
    const doubts=[(s.b===1||s.b===2)&&t('This ship was never finished, so no photograph shows her complete. The model shows what was planned.','Dieses Schiff wurde nie fertig, deshalb zeigt es kein Foto vollständig. Das Modell zeigt, was geplant war.'),d.look&&t(...d.look),d.model.flag==='german1938'&&t('The flag is the war ensign with the swastika, which the navy of Nazi Germany flew from 7 November 1935 to 1945. It is shown only as part of the historical record.','Die Flagge ist die Reichskriegsflagge mit dem Hakenkreuz, die die Marine des nationalsozialistischen Deutschlands vom 7. November 1935 bis 1945 führte. Sie ist nur als Teil der geschichtlichen Darstellung zu sehen.'),d.model.model==='liner'&&t('The model has the length and beam of this ship, and her own number and place of funnels, masts, decks and boats. Porthole positions follow available plan tracings or are estimated deck by deck. Diameters, small fittings and paint shades are approximate.','Das Modell hat Länge und Breite dieses Schiffs und zeigt Zahl und Lage seiner Schornsteine, Masten, Decks und Boote. Die Lage der Bullaugen folgt vorhandenen Planzeichnungen oder wird je Deck geschätzt. Durchmesser, kleine Beschläge und Farbtöne sind angenähert.'),/battle|fine/.test(d.model.model)&&(measuredModels[d.model.kind]?t(...measuredModels[d.model.kind]):d.typical?t('The model shows this type of ship in the size of the class. The place of funnels, masts, guns and deckhouses is assumed and was not compared with plans or photographs.','Das Modell zeigt diese Art Schiff in der Größe der Klasse. Die Lage von Schornsteinen, Masten, Geschützen und Aufbauten ist angenommen und wurde nicht mit Plänen oder Fotos verglichen.'):s.k==='submarine'&&/reactor/i.test(d.rig?.[0])?t('The model follows the published length, beam and draught of the class and photographs, not a yard plan. The shape under water, the propeller, and the places of reactor, engine room and sonar inside are estimated, because navies keep them secret. Differences between single boats are not shown, and a number on the sail is that of the first boat.','Das Modell folgt den veröffentlichten Maßen der Klasse und Fotos, keinem Werftplan. Die Form unter Wasser, die Schraube und die Lage von Reaktor, Maschinenraum und Sonar im Inneren sind geschätzt, weil die Marinen sie geheim halten. Unterschiede zwischen einzelnen Booten sind nicht gezeigt, und eine Nummer am Turm ist die des ersten Boots.'):d.steel?t('The model is built after the class of this ship: length, beam, turrets, funnels and masts. Portholes follow the deck layout. Where plans lack individual measurements, their size and spacing are estimates. Ladders, vents and other fittings are typical of the period. Paint is simplified.','Das Modell ist nach der Klasse dieses Schiffs gebaut: Länge, Breite, Türme, Schornsteine und Masten. Die Bullaugen folgen dem Decksverlauf. Wo Einzelmaße in den Plänen fehlen, sind Größe und Abstand geschätzt. Leitern, Lüfter und andere Details sind zeittypisch. Der Anstrich ist vereinfacht.'):s.t?t('The model shows what such ships of this navy looked like at the time. The paint is assumed.','Das Modell zeigt, wie solche Schiffe dieser Marine damals aussahen. Der Anstrich ist angenommen.'):d.measured?t('The model has the length and beam of this very ship and, where the usual armament for her number of guns is known, the ports on the lowest gun deck that go with it. The form of the hull, the stern, the carvings, the rig and the paint are those of her type and time, not taken from a plan of her own.','Das Modell hat die Länge und Breite genau dieses Schiffs und, wo die übliche Bewaffnung für seine Kanonenzahl bekannt ist, die passenden Stückpforten im untersten Batteriedeck. Form des Rumpfs, Heck, Schnitzereien, Takelung und Anstrich sind die seines Typs und seiner Zeit, nicht nach einem eigenen Plan.'):t('This is not yet a model of this very ship. It shows how ships of her size were built and rigged in her navy at that time. Her exact hull, her stern, the carvings and the paint are assumed. Models after the ships’ own plans follow, the best-known ships first.','Das ist noch kein Modell genau dieses Schiffs. Es zeigt, wie Schiffe dieser Größe damals in dieser Marine gebaut und getakelt wurden. Die genaue Form des Rumpfs und des Hecks, die Schnitzereien und der Anstrich sind angenommen. Modelle nach den eigenen Plänen der Schiffe folgen, die bekanntesten zuerst.')),
      d.battles&&d.battles.length>1&&!s.t&&t('Ships with the same name, navy and size in battles less than 30 years apart are taken for the same ship.','Schiffe mit gleichem Namen, gleicher Marine und Größe in Schlachten mit weniger als 30 Jahren Abstand gelten hier als dasselbe Schiff.')].filter(Boolean)
    const plans=d.model.kind in measuredModels,level=shipLevel(s.id,d,plans,s.b),own=level==='reconstructed'&&!plans&&d.look
    // A ship built after her wreck or a replica has words of her own, which the general ones on her type would contradict.
    if(own)doubts.splice(0,doubts.length,t(...own))
    // The words on the flag say nothing on how exact the model is.
    const looks=doubts.filter(words=>!/^(The flag is|Die Flagge ist) /.test(words))
    const arms=details.arms[d.arms]
    const sources=new Map([...d.measured?[[d.measured[1],d.measured[0]]]:[],...(measuredModels[d.model.kind]?.[2]||[]).map(([n,u])=>[u,n]),...arms?.s?[[arms.s[1],arms.s[0]]]:[],...(history.ships[s.id]||[]).map(row=>history.sources[row[3]]).map(([n,u])=>[u,n]),...(d.see||[]).map(([n,u])=>[u,n]),...d.data?[[`https://www.wikidata.org/wiki/${d.data}`,t('Wikidata, for year, yard and size (CC0)','Wikidata, für Jahr, Werft und Größe (CC0)')]]:[],...(d.battles||[]).flatMap(([id])=>details.battles[id]).map(([n,u])=>[u,n]),...(d.voyages||[]).filter(v=>v[6]).map(v=>[v[6],t(v[4],v[5])])])
    const texts=d.story?[t(...d.story)]:[],host=make('div','shipStage',Object.assign(image(s),{alt:t(`Model of the ship ${nameOf(s)}`,`Modell des Schiffs ${nameOf(s)}`)}))
    const other=d.link&&byId.get(d.link)
    const box=layout(s,type,d.steel?'long':'',host,sureMark('model',looks.length?level:'unknown',looks.join(' ')),glance,facts,
      make('div','shipText',specials[s.id]&&specialLink(s.id),s.id==='bismarck'&&button('shipSpecial',()=>openLink('#aboard'),Object.assign(new Image(960,640),{src:'./start/aboard/bridge.webp',alt:''}),make('span','',make('small','',t('3D tour','3D-Rundgang')),make('strong','',t('Walk aboard the Bismarck','Rundgang auf der Bismarck')),make('span','',t('Her decks and bridges at sea, by day, by night and in a storm.','Ihre Decks und Brücken auf See, bei Tag, bei Nacht und im Sturm.')))),...texts.map(x=>make('p','',x)),d.unsure&&make('p','shipUnsure',d.unsure==='all'?t('This text was written from general knowledge and has not been confirmed with a source yet.','Dieser Text beruht auf allgemeinem Wissen und ist noch nicht mit einer Quelle belegt.'):t('Parts of this text have not been confirmed with a source yet.','Teile dieses Textes sind noch nicht mit einer Quelle belegt.')),
        (arms||plain||d.steel)&&gunDisplay(s,arms,plain&&d.guns),
        !s.t&&historySection(s),
        d.voyages?.length&&section(t('Voyages','Reisen'),make('ul','shipRows',...d.voyages.map(([id,y,years,people,en,de])=>make('li','',make('div','',make('span','year',language==='de'?years.replace('BCE','v. Chr.').replace('c. ','ca. '):years),button('shipTitle',()=>openLink('#forster?route='+id),people)),make('p','',t(en,de)),make('div','shipLinks',inward(t('Follow the voyage','Reise verfolgen'),'#forster?route='+id,Compass)))))),
        d.battles?.length&&section(t('Battles','Schlachten'),make('ul','shipRows',...d.battles.map(b=>battleRow(b,s.t,d)))),
        ...atlasSections(s,d),
        d.days&&section(t('Day by day','Tag für Tag'),make('div','shipLinks',inward(t(d.days[1],d.days[2]),d.days[0],Compass))),
        other&&make('div','shipLinks',inward(t('See also: ','Siehe auch: ')+nameOf(other)+', '+span(other),'#ships?ship='+other.id)),
        !!doubts.length&&section(t('How sure is the look?','Wie sicher ist das Aussehen?'),make('p','',doubts.join(' '))),
        !!sources.size&&make('details','',make('summary','',t('Sources','Quellen')),make('ul','',...[...sources].map(([u,n])=>make('li','',outward(n,u)))))),weaponSection(s),sisters(s,d))
    return [box,host,type]
  }
  /** What is said on how sure the look of a land model or an aircraft is. */
  const landLook=({k,land:d})=>d.look?t(...d.look):k==='tank'?t('The model has the size of the sources where one is given, and the known plan of wheels, turret and gun. Small fittings are simplified, and the paint is one that was in use, not that of a certain vehicle.','Das Modell hat die Maße der Quellen, wo sie genannt sind, und die bekannte Anordnung von Rädern, Turm und Kanone. Kleine Teile sind vereinfacht. Der Anstrich war so in Gebrauch, gehört aber zu keinem bestimmten Fahrzeug.'):k==='cannon'?t('Calibre, barrel and wheels follow the sources where they give them. The carriage shows the usual form of its army, details are simplified.','Kaliber, Rohr und Räder folgen den Quellen, soweit sie Angaben machen. Die Lafette zeigt die übliche Form ihrer Armee, Einzelheiten sind vereinfacht.'):t('Painted figures in the usual dress and arms of the unit. Dress changed with year, rank and supply. Shades and small details are approximate, and not every one is backed by the sources below.','Bemalte Figuren in der üblichen Kleidung und Bewaffnung der Einheit. Die Kleidung änderte sich mit Jahr, Rang und Nachschub. Farbtöne und Kleinigkeiten sind angenähert und nicht alle durch die Quellen unten belegt.')
  /** The page of a tank, a field gun, a unit, an aircraft or an airship. */
  function landPage(s){
    const d=s.land,host=make('div','shipStage',Object.assign(image(s),{alt:t(`Model: ${nameOf(s)}`,`Modell: ${nameOf(s)}`)}))
    // Three facts stand with the name, the others below the model.
    const known=(d.car?carFacts:d.rail?trainFacts:d.air?airFacts:landFacts)(d,t,number)
    const near=ships.filter(o=>o.land&&o!==s&&o.a[0]===s.a[0]&&partOf(o)===partOf(s)).sort((a,b)=>(b.c===s.c)-(a.c===s.c)||Math.abs(a.y-s.y)-Math.abs(b.y-s.y)).slice(0,6)
    const soldiers=parts.units[1].includes(s.k),shape=soldiers&&!pikes.has(s.id)?'tall':longKinds.has(s.k)?'long':''
    const box=layout(s,typeOf(s),shape,host,sureMark('model',landLevel(s),landLook(s)),[[t('Years','Jahre'),span(s)],...known.slice(0,2)],[...soldiers?[]:[[t('Status','Stand'),t(...builds[s.b||0])]],...known.slice(2)],
      make('div','shipText',make('p','',t(...d.text)),
        d.battles&&section(t('Battles in 3D','Schlachten in 3D'),make('div','shipLinks',...d.battles.map(id=>{const b=battles.find(b=>b.id===id);return inward(`${t(...b.name)}, ${yearText({y:b.year})}`,`#${id}-3d`,Box)}))),
        d.events&&section(t('Events','Ereignisse'),make('ul','shipRows shipEvents',...d.events.map(e=>make('li','',make('div','',make('span','year',yearText({y:+e.split(' ')[0]})),button('shipTitle',()=>openLink('#history?event='+encodeURIComponent(e)),t(e.slice(e.indexOf(' ')+1),d.german[e]))))))),
        !!d.links?.length&&section(t('More on it','Mehr dazu'),make('div','shipLinks',...d.links.map(([name,to])=>inward(t(...name),to,to.startsWith('#forster')?Compass:null)))),
        wonders.has(s.id)&&make('div','shipLinks',inward(t('All German Wunderwaffen','Alle deutschen Wunderwaffen'),'#ships?part=wonder')),
        section(t('Themes','Themen'),make('div','shipLinks',...[...s.a].map(id=>inward(t(...themes.get(id)),'#history?area='+id,Globe)))),
        section(t('How sure is the look?','Wie sicher ist das Aussehen?'),make('p','',landLook(s))),
        make('details','',make('summary','',t('Sources','Quellen')),make('ul','',...d.sources.map(([n,u])=>make('li','',outward(Array.isArray(n)?t(n[0],n[1]||n[0]):n,u)))))),
      weaponSection(s),carrierSection(s),
      !!near.length&&make('section','landNear',make('h3','',t('Of the same time','Aus derselben Zeit')),make('div','shipTiles',...near.map(tile))))
    return [box,host,typeOf(s)]
  }
  function bar(s){
    const head=stacks.get(s)?.[0]??s
    const list=found.includes(head)?found:ships,i=list.indexOf(list===found?head:s),step=by=>{const n=list[i+by];return Object.assign(button('',()=>show(n,false),by<0&&icon(ChevronLeft),make('span','',n?nameOf(n):''),by>0&&icon(ChevronRight)),{disabled:!n,title:by<0?t('Previous model','Voriges Modell'):t('Next model','Nächstes Modell')})}
    return make('div','shipBar',button('all',()=>back(),icon(ArrowLeft),inMuseum()?t('Back to the museum','Zurück ins Museum'):t('Whole register','Ganzes Register')),button('sizes',()=>openLink('#compare?a='+encodeURIComponent(s.id)),icon(Ruler),make('span','',t('Compare size','Größe vergleichen'))),make('div','spacer'),step(-1),step(1))
  }
  /** The way to a special from the page of its ship. */
  const specialLink=id=>{const {title,text,cover}=specials[id];return button('shipSpecial',()=>showSpecial(id),cover&&Object.assign(new Image(960,640),{src:cover,alt:''}),make('span','',make('small','',t('Special','Spezial')),make('strong','',t(...title)),make('span','',t(...text))))}
  const specialCard=id=>{
    const {title,text,cover}=specials[id],card=button('shipTile',()=>showSpecial(id),Object.assign(new Image(960,640),{src:cover,alt:'',loading:'lazy'}),make('strong','',t(...title)))
    if(text)card.title=t(...text)
    return card
  }
  function quiet(){leaveFullScreen();stage?.dispose();stage=null;clear?.();clear=null;turn++}
  /** Opens the page of a special, from src/shipSpecials.js. */
  async function showSpecial(id){
    leaving()
    quiet()
    const mine=turn,s=byId.get(id),host=make('div','shipSpecialPage')
    if(one.hidden)top=room().scrollTop
    current=null
    special=id
    one.replaceChildren(make('div','shipBar',button('all',()=>back(),icon(ArrowLeft),inMuseum()?t('Back to the museum','Zurück ins Museum'):t('Whole register','Ganzes Register')),make('div','spacer'),button('',()=>show(s),make('span','',nameOf(s)),icon(ChevronRight))),host)
    one.hidden=false
    openRoom(false)
    one.scrollTop=0
    one.focus({preventScroll:true})
    const {createSpecial}=await specials[id].load()
    if(mine!==turn)return
    clear=createSpecial(host)
    const d=details.ships[id],fill=()=>{
      const journeys=(d.voyages||[]).map(([route,,,people,en,de])=>inward(`${people}: ${t(en,de)}`,'#forster?route='+route,Compass))
      const fights=(d.battles||[]).map(([battle])=>inward(t(...battles.find(b=>b.id===battle).name),'#'+battle,Swords))
      ties.replaceChildren(...[!!journeys.length&&section(t('Journeys','Reisen'),make('div','shipLinks',...journeys)),!!fights.length&&section(t('Battles','Schlachten'),make('div','shipLinks',...fights)),...atlasSections(s,d)].filter(Boolean))
    },ties=make('div','shipText shipTies')
    one.append(ties)
    const stop=onLanguage(fill),end=clear
    clear=()=>{stop();end?.()}
  }
  /** A model as src/partFacts.js wants it, like the entries of src/compareData.js. */
  function partEntry(s,d){
    if(!s.land){const [l,w]=d.size||[];return {id:s.id,kind:s.k,model:{ship:d.model},ship:{...s,type:d.type?.[0],arms:details.arms[d.arms],rig:d.rig,crew:d.crew},size:{l,w}}}
    return {id:s.id,kind:s.k,group:parts.ordnance[1].includes(s.k)?'ordnance':'',model:{[s.land.car?'car':s.land.rail?'train':s.land.air?'air':'land']:s.id},land:s.land}
  }
  // The ships beside one are leafed through, which is no step of its own.
  async function show(s,step=s!==current){
    if(step)leaving()
    quiet()
    const mine=turn
    if(one.hidden)top=room().scrollTop
    current=s
    special=null
    const d=details.ships[s.id],[box,host,type]=s.land?landPage(s):page(s,d),drive=driveOf(s,d),beside=weaponsOf(s).filter(o=>o.id!=='ro-v1').sort((a,b)=>lengthOf(b)-lengthOf(a)).slice(0,3),weapons=beside.map(o=>o.id)
    one.replaceChildren(bar(s),box)
    const list=stacks.get(s)??allStacks.get(s)
    if(list?.length>1){
      const pick=make('select','',...list.map(v=>new Option([nameOf(v),span(v),t(...countries[v.c]),v.b&&t(...builds[v.b])].filter(Boolean).join(' · '),v.id,false,v===s)))
      pick.onchange=()=>{show(byId.get(pick.value),false);one.querySelector('.shipVariants select')?.focus({preventScroll:true})}
      box.before(make('label','shipVariants',t(`${number(list.length)} vessels sharing this model`,`${number(list.length)} Schiffe mit diesem Modell`),pick))
    }
    const fits=histories.find(list=>list.includes(s.id))?.map(id=>byId.get(id))
    if(fits?.every(Boolean)){
      const pick=make('select','',...fits.map(v=>new Option(nameOf(v)+' · '+span(v),v.id,false,v===s)))
      pick.onchange=()=>show(byId.get(pick.value),false)
      box.before(make('label','shipVariants',t('Historical fit','Bauzustand'),pick,inward(t('Compare fits','Zustände vergleichen'),'#compare?a='+fits[0].id+'&b='+fits[1].id)))
    }
    one.hidden=false
    openRoom(false)
    one.scrollTop=0
    one.focus({preventScroll:true})
    const grown=growInto(host,'contain')
    el.dispatchEvent(new CustomEvent('shipchange',{detail:s.id}))
    try{
      const [{modelParts},{shipStage},{planeStage},{buildLand,buildAir,buildTrain,build}]=await Promise.all([import('./partCard.js'),...s.land?[{},import('./planeStage.js'),s.land.car?import('./cars/build.js').then(m=>m.carOf(s.id)):s.land.rail?import('./trains/build.js'):s.land.air?import('./airModel.js'):import('./land/build.js')]:[import('./shipStage.js'),{},{}]])
      // The picture stays until the model stands, and for good where there is no WebGL.
      await (grown||new Promise(r=>setTimeout(r,60)))
      if(mine!==turn||!el.open)return
      if(s.land)stage=planeStage(host,s.land.car?build():s.land.rail?buildTrain(s.id):s.land.air?buildAir(s.id,innerWidth>900):buildLand(s.id),{title:nameOf(s),sub:s.land.air||s.land.car?[span(s),s.l&&metres(s.l)+' m'].filter(Boolean).join(' · '):`${type} · ${span(s)}`,year:s.y,arms:{...drive?.arms,model:s.id},weapons,label:t(`Model: ${nameOf(s)}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell: ${nameOf(s)}. Mit den Pfeiltasten drehen, mit Plus und Minus näher heran oder weiter weg, mit Umschalt und Pfeiltasten verschieben.`)})
      else{stage=shipStage(host,d.model,{title:nameOf(s),sub:s.t?span(s):`${type} · ${span(s)}`,year:s.y,named:!s.t,weapons,arms:{weapons:details.arms[d.arms]?.w,count:d.guns},label:t(`Model of the ship ${nameOf(s)}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell des Schiffs ${nameOf(s)}. Mit den Pfeiltasten drehen, mit Plus und Minus näher heran oder weiter weg, mit Umschalt und Pfeiltasten verschieben.`)})
      stage.view(12,14,1.03,false)}
      host.classList.add('ready')
      if(weapons.length)host.parentElement.querySelector('figcaption').append(make('span','stageWeapons',`${t('In front','Davor')}: ${beside.map(o=>t(...o.n)).join(', ')}, ${stage.times>1?t(`drawn ${stage.times} times larger than the model`,`${stage.times}-mal größer gezeichnet als das Modell`):t('at the same scale as the model','im selben Maßstab wie das Modell')}`))
      if(longKinds.has(s.k))stage.view(18,9,1)
      host.append(fullScreenButton(host.parentElement));host.after(modelTools(stage,{id:s.id,drive,guns:true,expected:d?.size,accuracy:!s.land&&(d.measured||measuredModels[d.model.kind])?2:!s.land&&d.size&&!d.rough?1:0}))
      modelParts(stage,partEntry(s,d),host.parentElement)
    }catch(e){console.warn(e);host.parentElement.classList.add('flat')}
  }
  /** Leads from a ship back to the wall. */
  function back(){
    if(one.hidden)return false
    leaving()
    quiet()
    const id=current?.id
    current=special=null
    one.hidden=true
    openRoom(true)
    room().scrollTop=top
    room().querySelector(`[data-ship="${id}"]`)?.focus({preventScroll:true})
    el.dispatchEvent(new CustomEvent('shipchange',{detail:null}))
    return true
  }
  function render(){
    el.setAttribute('aria-label',t('Ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen'))
    q('h1').textContent=t('Ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen')
    q('[data-back]').title=t('Back','Zurück')
    q('.shipTools .museumNav')?.remove()
    q('.shipTools').prepend(museumNav('ships'))
    search.placeholder=t('Ship, aircraft, car, train, tank, bomb, unit or battle','Schiff, Flugzeug, Auto, Zug, Panzer, Bombe, Einheit oder Schlacht')
    search.setAttribute('aria-label',t('Search the register','Register durchsuchen'))
    kind.setAttribute('aria-label',t('Type','Typ'))
    country.setAttribute('aria-label',t('Nationality','Nationalität'))
    nations.setAttribute('aria-label',t('Nationality','Nationalität'))
    story.textContent=t('With a story','Mit Geschichte')
    chips.setAttribute('aria-label',t('Period','Zeit'))
    const has=field=>new Set(ships.map(s=>s[field]))
    order.setAttribute('aria-label',t('Order','Sortierung'))
    more.textContent=t('Show more models','Weitere Modelle zeigen')
    options(order,null,Object.entries(orders).map(([id,n])=>[id,t(...n)]))
    options(kind,t('All types','Alle Typen'),Object.entries(kinds).filter(([id])=>ships.some(s=>s.k===id&&inPart(s,part))).map(([id,n])=>[id,t(...n)]))
    theme.setAttribute('aria-label',t('Theme','Thema'))
    options(theme,t('All themes','Alle Themen'),[...themes].filter(([id])=>ships.some(s=>s.a?.includes(id))).map(([id,n])=>[id,t(...n)]).sort((a,b)=>a[1].localeCompare(b[1],language)))
    build.setAttribute('aria-label',t('Built or not','Gebaut oder nicht'))
    options(build,t('Built or not','Gebaut oder nicht'),builds.map((n,i)=>[i,t(...n)]))
    options(country,t('All nationalities','Alle Nationalitäten'),Object.entries(countries).filter(([id])=>has('c').has(id)).map(([id,n])=>[id,t(...n)]).sort((a,b)=>a[1].localeCompare(b[1],language)))
    partChips.setAttribute('aria-label',t('Part of the register','Teil des Registers'))
    partChips.replaceChildren(...[['',[['Everything','Alles']]],...Object.entries(parts)].map(([id,[n]])=>{const b=button('',()=>choosePart(id),t(...n));b.dataset.part=id;return b}))
    chips.replaceChildren(...[['','','',['All periods','Alle Zeiten']],...periods].map(([id,,,n])=>{const b=button('',()=>{period=id;filter()},t(...n));b.dataset.period=id;return b}))
    q('[data-clear]').textContent=t('Clear filters','Filter löschen')
    q('.shipLead').replaceChildren(t('Ships, aircraft, cars, trains, tanks, guns and soldiers from antiquity to our time. Choose a model to turn it and read its story.','Schiffe, Flugzeuge, Autos, Züge, Panzer, Geschütze und Soldaten von der Antike bis in unsere Zeit. Wählen Sie ein Modell, um es zu drehen und seine Geschichte zu lesen.'),
      make('span','shipLinks',button('',()=>{search.value='Kriegsmarine';part='';clearFilters();render()},'Kriegsmarine'),inward(t('Compare sizes','Größen vergleichen'),'#compare'),inward(t('Rockets, machines, cities','Raketen, Maschinen, Städte'),'#models'),inward(t('Castles','Burgen'),'#castles'),inward(t('Navies compared','Flotten im Vergleich'),'#navies'),inward(t('Armies compared','Armeen im Vergleich'),'#armies')))
    wonderLead.replaceChildren(make('div','',...wonderText.map(([name,text])=>make('section','',make('h3','',t(...name)),make('p','',t(...text))))),make('div','shipLinks',...wonderLinks.map(([name,to])=>inward(t(...name),to))),
      make('details','',make('summary','',t('Sources','Quellen')),make('ul','',...wonderSources.map(([name,to])=>make('li','',outward(t(...name),to))))))
    q('.gunLegend').replaceChildren(legend('sail',true),legend('steel',true))
    q('.shipSpecials h2').replaceChildren(t('Ships in full detail','Schiffe in allen Einzelheiten'),make('small','',String(Object.keys(specials).length)))
    q('.shipSpecials>div:last-child').replaceChildren(...Object.keys(specials).map(specialCard))
    views.setAttribute('aria-label',t('View','Ansicht'))
    views.replaceChildren(...[['museum',Landmark,t('Museum','Museum')],['gallery',LayoutGrid,t('Gallery','Galerie')]].map(([id,sign,name])=>{const b=button('',()=>chooseView(id),icon(sign),name);b.dataset.view=id;return b}))
    filter()
    if(current)show(current)
    else if(one.hidden)openRoom(true)
  }
  // The ship of a battle by its name there. Ships without a name of their own have a page for their type only.
  const bare=name=>normalize(name).replace(/^(hms|uss|sms|css) /,'').replace(/ \((wreck|wrack)\)$/,'')
  const inBattle=query=>query.has('name')&&ships.find(s=>!s.t&&bare(s.n[0])===bare(query.get('name'))&&details.ships[s.id].battles?.some(b=>b[0]===query.get('battle')))
  function clearFilters(){
    kind.value=country.value=theme.value=build.value=period=guns=''
    story.setAttribute('aria-pressed','false')
  }
  /** Changes between museum and gallery. The choice is kept for the next visit. */
  function chooseView(id){
    if(id===view)return
    view=id
    try{localStorage.setItem('maphistory.register',id)}catch{}
    filter()
    openRoom(true)
  }
  function choosePart(id){
    part=id
    if(id&&kind.value&&!ships.some(s=>s.k===kind.value&&inPart(s,id)))kind.value=''
    render()
  }
  let loading
  const load=()=>loading??=Promise.all(['ships/index','ships/details','ships/history','zeppelins/zeppelins'].map(n=>fetch(`./${n}.json`).then(r=>{if(!r.ok)throw Error(t('The ships could not be loaded.','Die Schiffe konnten nicht geladen werden.'));return r.json()}))).then(([list,more,past,zeppelins])=>{
    const others=[...planeModels,...airshipModels(zeppelins),...carModels,...trainModels,...landModels]
    details=more
    history=past
    ships=list
    for(const s of ships){
      // The ships of the Kriegsmarine have the facts of their class in common.
      const d=Object.assign(more.ships[s.id],more.classes[more.ships[s.id].as])
      s.design=shipDesign(s,d.model)
      s.s=!!d.story
      s.l=d.size?.[0]
      s.badge=badgeOf(s)
      byId.set(s.id,s)
      s.words=normalize([...s.n,...kinds[s.k],...countries[s.c],...[...s.a||''].flatMap(id=>themes.get(id)||[]),...s.c==='germany'&&s.y>1919&&d.steel?['Kriegsmarine']:[],...d.type||[],...s.b?builds[s.b]:[],s.y,s.z||'',...(d.built||[]).slice(1),...(d.voyages||[]).flatMap(v=>v.slice(3,6)),...(d.battles||[]).flatMap(b=>[...battles.find(x=>x.id===b[0])?.name||[],b[1]&&b[1].length?b[1][0]:''])].join(' '))
    }
    allStacks=shipStacks(ships)
    for(const s of others){
      details.ships[s.id]={type:s.type}
      // The events that data/model-atlas.txt names, beside those of the model's own file
      const more=(details.tied[s.id]||[]).map(i=>details.events[i])
      if(more.length)s.land={...s.land,events:[...new Set([...s.land.events||[],...more.map(([year,en])=>year+' '+en)])].sort((a,b)=>parseInt(a)-parseInt(b)),german:{...s.land.german,...Object.fromEntries(more.map(([year,en,de])=>[year+' '+en,de]))}}
      byId.set(s.id,s)
      s.words=normalize([...s.n,...kinds[s.k],...s.type,...s.b?builds[s.b]:[],...countries[s.c],...[...s.a].flatMap(id=>themes.get(id)||[]),s.y,...(s.land.events||[]),...Object.values(s.land.german||{}),...(s.land.links||[]).flatMap(l=>l[0]),...(s.land.battles||[]).flatMap(id=>battles.find(b=>b.id===id)?.name||[])].join(' '))
    }
    ships=[...ships,...others]
    onLanguage(render)
  }).catch(e=>{loading=null;throw e})
  search.oninput=kind.onchange=country.onchange=theme.onchange=build.onchange=order.onchange=filter
  story.onclick=()=>{story.setAttribute('aria-pressed',String(story.getAttribute('aria-pressed')!=='true'));filter()}
  filterButton.onclick=()=>{
    filters.hidden=!filters.hidden
    filterButton.setAttribute('aria-expanded',String(!filters.hidden))
  }
  q('[data-clear]').onclick=()=>{clearFilters();filter()}
  q('[data-back]').onclick=()=>back()||leave()
  el.addEventListener('close',quiet)
  el.place=()=>{
    const ship=current,page=special,above=top,count=rows.shown,fight=fought,chosen=[search,kind,country,theme,build,order].map(field=>field.value),was=period,which=part,band=guns,told=story.getAttribute('aria-pressed'),seen=view
    return ()=>{
      view=seen
      part=which
      render()
      ;[search,kind,country,theme,build,order].forEach((field,i)=>{field.value=chosen[i]})
      fought=fight
      period=was
      guns=band
      story.setAttribute('aria-pressed',told)
      filter()
      while(rows.shown<count&&!more.hidden)rows.draw()
      if(ship)show(ship)
      else if(page)showSpecial(page)
      else room().scrollTop=above
      top=above
    }
  }
  el.start=async link=>{
    await load()
    if(!el.open)el.showModal()
    const query=new URLSearchParams(link.split('?')[1]),s=byId.get(query.get('ship'))||inBattle(query),special=query.get('special')
    if(Object.hasOwn(specials,special||''))return showSpecial(special)
    if(s)return show(s)
    back()
    if(link.includes('?')){
      // An order is one of the gallery.
      if(['museum','gallery'].includes(query.get('view')))view=query.get('view')
      else if(query.has('order'))view='gallery'
      part=Object.hasOwn(parts,query.get('part')||'')?query.get('part'):''
      render()
      fought=battles.find(b=>b.id===query.get('battle'))||null
      search.value=query.get('q')||fought?.name[language==='de'?1:0]||'';kind.value=query.get('type')||'';country.value=query.get('country')||'';theme.value=query.get('theme')||'';build.value=query.get('build')||'';order.value=Object.hasOwn(orders,query.get('order')||'')?query.get('order'):'kind';period=query.get('period')||'';guns='';story.setAttribute('aria-pressed',String(query.has('stories')))
      filter()
      openRoom(true)
    }
  }
  closeButton({name:'ships',view:el,watch:[one],open:()=>!one.hidden&&'ship',close:back})
  return el
}
