import {startCities} from '../startCities.js'
import {cityOf} from '../links.js'
import {castles3d} from '../castles/index.js'

// The museum of cities in 3D: its halls. A new city of src/startCities.js needs no line here: it stands in the hall of antiquity if its years
// begin before 500, among the capitals if it is named there, and otherwise among the residences and trading cities.
const capital=['paris','vienna','berlin','prague','lisbon']
/** Every city: id, address of its view in 3D, first and last year, name, one sentence, and its table in the hall. */
export const cities=startCities.map(([link,,years,name,about])=>{const id=cityOf(link);return {id,link,years,name,about,table:`./cities/${id}.webp`}})
/** The table of a city in one of its periods. */
export const tableOf=(city,year)=>`./cities/${city.id}-${year}.avif`
// Whole old towns that belong to the castles in 3D, as they stand today.
const towns=['regensburg','hameln','rothenburg','ulm','wismar','potsdamtown'].map(id=>castles3d.find(c=>c.id===id))
export const halls=[
  {id:'antiquity',wall:'#a5573c',title:['Antiquity','Antike'],dates:['to the 7th century','bis ins 7. Jahrhundert'],cities:cities.filter(c=>c.years[0]<500),
    text:['Athens grew around a rock with temples, Rome from huts on a hill to a city of perhaps a million people. Excavations and ancient writers tell where the great buildings stood. The streets of small houses between them are filled in as was usual.','Athen wuchs um einen Felsen mit Tempeln, Rom von Hütten auf einem Hügel zu einer Stadt mit vielleicht einer Million Menschen. Ausgrabungen und antike Autoren verraten, wo die großen Bauten standen. Die Gassen mit kleinen Häusern dazwischen sind nach dem Üblichen ergänzt.']},
  {id:'capitals',wall:'#3f5f86',title:['Capitals of Europe','Hauptstädte Europas'],dates:['from the 16th century to today','vom 16. Jahrhundert bis heute'],cities:cities.filter(c=>capital.includes(c.id)),
    text:['Kings wanted squares, axes and palaces, and the ring of walls became too tight. Where bastions fell, boulevards and parks took their place. In the 19th century railways and tenements carried each city far beyond its old edge.','Könige wollten Plätze, Achsen und Paläste, und der Ring der Mauern wurde zu eng. Wo Bastionen fielen, entstanden Boulevards und Parks. Im 19. Jahrhundert trugen Eisenbahn und Mietshäuser jede Stadt weit über ihren alten Rand hinaus.']},
  {id:'residences',wall:'#5d6b3f',title:['Residences and trading cities','Residenzen und Handelsstädte'],dates:['from the 17th century','ab dem 17. Jahrhundert'],cities:cities.filter(c=>c.years[0]>=500&&!capital.includes(c.id)),
    text:['Germany had no single centre. Electors, dukes and landgraves built their own small capitals, while free cities and ports lived from fairs and ships. Much of what stands on these tables burned in the bombing raids of the Second World War.','Deutschland hatte keine einzelne Mitte. Kurfürsten, Herzöge und Landgrafen bauten eigene kleine Hauptstädte, freie Städte und Häfen lebten von Messen und Schiffen. Vieles, was auf diesen Tischen steht, verbrannte in den Bombennächten des Zweiten Weltkriegs.']},
  {id:'towns',wall:'#7a4a55',title:['Old towns of today','Altstädte von heute'],dates:['as they stand now','wie sie heute stehen'],towns,
    text:['These old towns still stand, or stand again. Official surveys give the outline and the height of each house, so the models show them as they are now. They open in the museum of castles and palaces.','Diese Altstädte stehen noch oder wieder. Amtliche Vermessungen liefern Umriss und Höhe jedes Hauses, die Modelle zeigen sie also so, wie sie jetzt sind. Sie öffnen sich im Museum der Burgen und Schlösser.']}
].map((hall,i)=>({...hall,number:i+1}))
export const hallOf=city=>halls.find(h=>h.cities?.includes(city))
