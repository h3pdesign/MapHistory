// The large files that the iPhone, iPad, Vision Pro and Mac apps download instead of carrying them: id, which files, and
// the names in Settings (src/downloads.js). A file belongs to the first part that fits. Texts, lists and everything the
// start page shows stay in the app, and so does all program code. scripts/app-parts.mjs takes the files out.
const media='.+\\.(webp|avif|jpg|png|tif|dem|bin|mp3)$'
const folders=(...names)=>new RegExp(`^(${names.join('|')})/${media}`)
export const parts=[
  // The two coarsest levels of the globe stay.
  {id:'globe',files:/^earth\/[2-9]-.+\.webp$/,name:['Globe close up','Globus aus der Nähe'],about:['Relief of all lands and seas','Relief aller Länder und Meere']},
  {id:'music',files:/^music\/.+\.mp3$/,name:['Music','Musik'],about:['Historical recordings by period and theme','Historische Aufnahmen nach Zeit und Thema']},
  {id:'art',files:folders('art'),name:['Art','Kunst'],about:['Paintings, sculptures and artists','Gemälde, Skulpturen und Künstler']},
  {id:'castles',files:folders('castles'),name:['Castles and palaces','Burgen und Schlösser'],about:['Landscapes and pictures of all models','Landschaften und Bilder aller Modelle']},
  {id:'battles',files:folders('battles'),name:['Battles','Schlachten'],about:['Plans, terrain and pictures','Pläne, Gelände und Bilder']},
  {id:'plans',files:/^(plans\/.+\.(json|dem|avif|webp)|cities\/.+\.(avif|webp))$/,name:['Cities','Städte'],about:['City plans and their surroundings','Stadtpläne und ihre Umgebung']},
  {id:'ships',files:folders('ships'),name:['Ships and vehicles','Schiffe und Fahrzeuge'],about:['Pictures of the register','Bilder des Registers']},
  {id:'science',files:folders('science','inventions','inventors','specials'),name:['Science and inventions','Wissenschaft und Erfindungen'],about:['Pictures of discoveries, machines and inventors','Bilder von Entdeckungen, Maschinen und Erfindern']},
  {id:'museums',files:folders('countries','napoleon','worldwars','aufklaerung','slavetrade','army'),name:['Museums','Museen'],about:['Exhibits of the countries, wars and the Enlightenment','Exponate der Länder, der Kriege und der Aufklärung']},
  {id:'people',files:folders('genealogy','lineages'),name:['Rulers and families','Herrscher und Familien'],about:['Portraits for the family trees','Porträts der Stammbäume']},
  {id:'expeditions',files:folders('expeditions'),name:['Expeditions','Expeditionen'],about:['Pictures of journeys and leaders','Bilder der Reisen und ihrer Leiter']},
  {id:'moon',files:folders('moon'),name:['The Moon','Der Mond'],about:['Surface, landing sites and launches','Oberfläche, Landeplätze und Starts']},
  // The page reads the map of Aarhus whenever it opens, so that one stays, with its small pictures. The start page lays
  // the sheet of the Grand Canyon over its model.
  {id:'maps',files:/^(?!aarhus\.(tif|jpg)$|regional\/(small\/[\w-]*aarhus|canyon\/1886\.avif$))((regional|research|atlas-detail)\/.+\.(webp|avif|tif)|[\w-]+-(detail|modern)\.webp|(waterloo|aarhus|bryrup|rugen)\d*\.(jpg|tif|webp)|(city|roberts|spruner|sduk|janvier|rand|europe)\d+\.webp)$/,name:['Old maps and terrain','Alte Karten und Gelände'],about:['Historical sheets and elevation grids','Historische Blätter und Höhendaten']}
]
// What the pages of the start page show of these folders: whole groups where the choice changes or grows, else single names.
// src/parts.test.js compares it with the lists of the start page. Without a connection a missing one is an empty frame.
const stays=new RegExp('^('+[
  'art/works/.+-s','art/works/(ancient-alexander-mosaic|ancient-augustus-of-prima-porta|david-napoleon-crossing-the-alps|friedrich-wanderer-above-the-sea-of-fog|medieval-deesis-mosaic-in-hagia-sophia|phidias-parthenon-frieze|raphael-the-school-of-athens)',
  'art/people/(dio|diodorus|josephus|livy|pausanias|sallust|strabo|suetonius|tacitus)',
  'battles/(tables/[^/]+|[^/]+-thumb)','expeditions/portraits/.+-s','lineages/((cut|shoguns)/.+|rome/justinian)','moon/photos/.+','science/labs/bench-.+',
  'science/(archimedes-tests-the-golden-crown|antikythera-mechanism|a-cup-that-changes-its-colour|durer-draws-a-rhinoceros-he-never-saw|banks-and-solander-at-botany-bay|the-stork-with-an-arrow-from-africa|archaeopteryx-half-reptile-and-half-bird|rontgen-discovers-x-rays|a-fish-from-the-time-of-the-dinosaurs|the-first-picture-of-a-black-hole)',
 
  'ships/([^/]+/cover|arizona/feature|sprites/b(74|90|100))','ships/models/(liner-.+|fram|framdrift|maud|jeanbart-french|richelieu-french|monitor-union|santamaria|titanic|trireme|yamato-japan)',
  'inventions/models/(agc|altair|apple1|baby|bombe|colossus|difference|eniac|enigma|pascaline|tabulator|z3|machine-(hero|pyreolophore|diesel-1897))',
  'army/models/(cuirassier|fr-12|gb-9|highlander|hoplite-sparta|legionary|mark1|old-guard|phalangite|poilu|red-army|sherman|t34|tiger1|zieten)',
  'aufklaerung/tennis-court','countries/egypt/granary','countries/germany/(defenestration|rolling|wall61|worms)','slavetrade/equiano','worldwars/museum/(books|truce)'
].join('|')+')\\.webp$')
export const partOf=file=>stays.test(file)?undefined:parts.find(part=>part.files.test(file))?.id
/** What stands beside a part and what its button does, from the numbers of the app. */
export function situation({id,size:all,here,wanted},loading){
  if(wanted&&here>=all)return {state:'here',action:'remove'}
  if(wanted&&loading===id)return {state:'loading',action:'remove'}
  // Another part comes first.
  if(wanted&&loading)return {state:'waiting',action:'remove'}
  return {state:wanted?'stopped':'away',action:'get'}
}
