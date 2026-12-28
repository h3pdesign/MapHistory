import {castles3d} from '../castles/index.js'
import {cities} from '../plans.js'
import {sheets} from '../planSheets.js'
import {sites as rows} from './sites.js'

// The museum of archaeological and historic sites: its halls, with models on plinths and ground plans on the wall. Whole cities stand in the museum
// of cities, castles in that of castles. lists: the lists of src/castles/lists whose places stand here, so a new one of them needs no line.
// map: the theme of History of the World that belongs to the hall. science: the culture whose hall in the science section belongs to it.
const rooms=[
  {id:'beginnings',wall:'#5f6b4a',title:['Rings and first villages','Ringe und erste Dörfer'],dates:['from 3000 BCE','ab 3000 v. Chr.'],map:'m',
    text:['Before anyone in the north could write, people moved stones, dug ditches and set posts in circles. What they meant by it is lost. What they built can be read from holes in the ground.','Bevor im Norden jemand schreiben konnte, bewegten Menschen Steine, hoben Gräben aus und stellten Pfosten im Kreis auf. Was sie damit meinten, ist verloren. Was sie bauten, lässt sich an Löchern im Boden ablesen.']},
  {id:'rivers',wall:'#a5683a',title:['Mesopotamia, Anatolia and Persia','Mesopotamien, Anatolien und Persien'],dates:['5400 BCE to 640 CE','5400 v. Chr. bis 640 n. Chr.'],map:'S',science:'mesopotamian',
    text:['Between Euphrates and Tigris the first large cities grew, of clay bricks that every generation built on the rubble of the one before. So whole hills arose. Those who dig through them walk backwards through time.','Zwischen Euphrat und Tigris wuchsen die ersten großen Städte, aus Lehmziegeln, die jede Generation auf den Schutt der vorigen setzte. So entstanden ganze Hügel. Wer sie durchgräbt, geht rückwärts durch die Zeit.']},
  {id:'nile',lists:['egypt'],also:['pharos'],wall:'#b0803a',title:['Along the Nile','Am Nil'],dates:['3300 BCE to 640 CE','3300 v. Chr. bis 640 n. Chr.'],map:'E',science:'egyptian',
    text:['Houses of the living were made of mud and are gone. Tombs and temples were made of stone to last for ever. Dry sand kept even paint, wood and paper.','Die Häuser der Lebenden waren aus Lehm und sind vergangen. Gräber und Tempel baute man aus Stein für die Ewigkeit. Der trockene Sand bewahrte sogar Farbe, Holz und Papier.']},
  {id:'aegean',wall:'#3f7580',title:['Crete, Troy and Mycenaean Greece','Kreta, Troja und das mykenische Griechenland'],dates:['3000 to 1100 BCE','3000 bis 1100 v. Chr.'],map:'v',
    text:['For a long time these places were only known from legends of Minos and Helen. Then Schliemann and Evans dug. They found a lost age, and destroyed some of it in their haste.','Lange kannte man diese Orte nur aus den Sagen von Minos und Helena. Dann gruben Schliemann und Evans. Sie fanden ein verlorenes Zeitalter und zerstörten in ihrer Eile auch einen Teil davon.']},
  {id:'greeks',wall:'#456a92',title:['Greek sanctuaries and colonies','Griechische Heiligtümer und Kolonien'],dates:['800 BCE to 400 CE','800 v. Chr. bis 400 n. Chr.'],map:'G',science:'greek',
    text:['All Greeks met at Olympia and Delphi. Others sailed west and founded new cities in Sicily and southern Italy, with straight streets, a market and temples as large as those at home.','In Olympia und Delphi trafen sich alle Griechen. Andere fuhren nach Westen und gründeten neue Städte in Sizilien und Unteritalien, mit geraden Straßen, einem Markt und Tempeln so groß wie daheim.']},
  {id:'romans',wall:'#8e3f34',title:['Cities of the Roman Empire','Städte des Römischen Reiches'],dates:['150 BCE to 600 CE','150 v. Chr. bis 600 n. Chr.'],map:'R',science:'roman',
    text:['From the Danube to the Sahara the same things return: a forum, baths, a theatre, an arena. Some of these cities still live. Others were left to sand, mud or volcanic ash, and tell more for it.','Von der Donau bis zur Sahara kehrt dasselbe wieder: ein Forum, Thermen, ein Theater, eine Arena. Manche dieser Städte leben noch. Andere blieben unter Sand, Schlamm oder Vulkanasche liegen und erzählen deshalb umso mehr.']},
  {id:'north',lists:['vikings'],wall:'#4f6a72',title:['The North and the Vikings','Der Norden und die Wikinger'],dates:['400 to 1100','400 bis 1100'],map:'V',
    text:['The North built in timber, earth and reed. What remains are mounds, ramparts, ships of stone and the dark traces of posts, enough to draw whole towns and fortresses again.','Der Norden baute mit Holz, Erde und Reet. Geblieben sind Hügel, Wälle, Schiffe aus Steinen und die dunklen Spuren von Pfosten, genug, um ganze Städte und Burgen wieder zu zeichnen.']},
  {id:'mesoamerica',lists:['maya'],wall:'#7a4a38',title:['The Maya and Mexico','Die Maya und Mexiko'],dates:['400 BCE to 1521','400 v. Chr. bis 1521'],map:'Y',science:'maya',
    text:['Pyramids here carried temples, and kings had their deeds carved in stone. Since the script of the Maya can be read again, these ruins have names, dates and wars.','Pyramiden trugen hier Tempel, und Könige ließen ihre Taten in Stein hauen. Seit man die Schrift der Maya wieder lesen kann, haben diese Ruinen Namen, Daten und Kriege.']},
  {id:'andes',lists:['inca'],wall:'#8a5a3a',title:['The Andes','Die Anden'],dates:['3000 BCE to 1572','3000 v. Chr. bis 1572'],map:'I',
    text:['Without writing, the wheel or iron, people of the Andes built cities at great heights, terraces on steep slopes and walls whose stones fit together without mortar.','Ohne Schrift, Rad und Eisen bauten die Menschen der Anden Städte in großer Höhe, Terrassen an steilen Hängen und Mauern, deren Steine ohne Mörtel ineinandergreifen.']},
  {id:'asia',wall:'#3f6f56',title:['Southern Asia and Zimbabwe','Südasien und Simbabwe'],dates:['200 BCE to 1767','200 v. Chr. bis 1767'],map:'ű',science:'indian',
    text:['Temples as images of the world, a palace on a rock, royal cities among reservoirs, and in southern Africa stone walls where beads and porcelain from Asia were found.','Tempel als Abbilder der Welt, ein Palast auf einem Felsen, Königsstädte zwischen Wasserbecken und im südlichen Afrika Steinmauern, zwischen denen Perlen und Porzellan aus Asien lagen.']},
  {id:'faith',lists:['monasteries','churches'],wall:'#6a5a78',title:['Monasteries and great churches','Klöster und große Kirchen'],dates:['from the 11th century','ab dem 11. Jahrhundert'],map:'ï',
    text:['Many of these places are still in use, and yet much in them has to be dug up: older churches under the floor, lost cloisters, the traces of those who built them.','Viele dieser Orte sind noch in Gebrauch, und doch muss man manches an ihnen ausgraben: ältere Kirchen unter dem Boden, verschwundene Kreuzgänge, die Spuren derer, die sie bauten.']},
  {id:'memory',lists:['towers','forts'],not:['pharos','berlin'],wall:'#55606b',title:['Monuments and places of memory','Denkmäler und Orte der Erinnerung'],dates:['19th and 20th centuries','19. und 20. Jahrhundert'],map:'A',
    text:['History did not end with antiquity. Archaeologists now also work on battlefields, in camps and in the cities of the last century, and some buildings were made to be remembered.','Geschichte hörte nicht mit der Antike auf. Archäologen arbeiten heute auch auf Schlachtfeldern, in Lagern und in den Städten des letzten Jahrhunderts, und manche Bauten entstanden, um zu erinnern.']}
]
const planned=new Map(cities.map(c=>[c.id,c]))
/** The sites with a ground plan: id, hall, land, about, plan of src/plans.js, model in 3D if there is one, and old plans and views. */
export const sites=new Map(rows.map(s=>{
  const plan=planned.get(s.id)
  return [s.id,{...s,plan,name:plan.name,model:castles3d.find(c=>c.plan===s.id&&rooms.some(r=>r.lists?.includes(c.list))),old:sheets.filter(o=>o.plan===s.id),picture:`./sites/${s.id}.webp`}]
}))
export const halls=rooms.map((r,i)=>({...r,number:i+1,sites:[...sites.values()].filter(s=>s.hall===r.id),
  models:castles3d.filter(c=>r.lists?.includes(c.list)&&!r.not?.includes(c.id)||r.also?.includes(c.id)).sort((a,b)=>a.years[0]-b.years[0])}))
