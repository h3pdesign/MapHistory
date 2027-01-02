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
  {id:'maps',files:/^((regional|research|atlas-detail)\/.+\.(webp|avif|tif)|[\w-]+-(detail|modern)\.webp|(waterloo|aarhus|bryrup|rugen)\d*\.(jpg|tif|webp)|(city|roberts|spruner|sduk|janvier|rand|europe)\d+\.webp)$/,name:['Old maps and terrain','Alte Karten und Gelände'],about:['Historical sheets and elevation grids','Historische Blätter und Höhendaten']}
]
export const partOf=file=>parts.find(part=>part.files.test(file))?.id
/** What stands beside a part and what its button does, from the numbers of the app. */
export function situation({id,size:all,here,wanted},loading){
  if(wanted&&here>=all)return {state:'here',action:'remove'}
  if(wanted&&loading===id)return {state:'loading',action:'remove'}
  // Another part comes first.
  if(wanted&&loading)return {state:'waiting',action:'remove'}
  return {state:wanted?'stopped':'away',action:'get'}
}
