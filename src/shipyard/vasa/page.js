import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded,SWEDISH} from './plan.js'
import * as texts from './texts.js'

const got=check(),m=v=>v/SWEDISH
const places=[[4,'Stern galleries','Heckgalerien'],[28,'Great cabin, upper cabin and mizzen mast','Große und obere Kajüte, Besanmast'],[37,'Helmsman and whipstaff','Rudergänger und Kolderstock'],[69,'Stores, pumps and after capstan','Vorräte, Pumpen und hinteres Gangspill'],[76,'Main mast, the widest part','Großmast, breiteste Stelle'],[87,'Brick galley','Gemauerte Kombüse'],[115,'Guns, crew and stores','Geschütze, Mannschaft und Vorräte'],[127,'Anchor cable','Ankertau'],[138,'Riding bitts','Ankerbetinge'],[999,'Fore mast and bow','Fockmast und Bug']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:82,foot:SWEDISH,place:x=>places.find(p=>x<p[0]).slice(1),from:['the sternpost','vom Achtersteven'],
  states:[['Ready for sea, August 1628','Seeklar, August 1628'],['In the museum today','Heute im Museum']],changing:new Set(['side','ends']),
  head:{small:['Special · Stockholm 1628 and 1961','Spezial · Stockholm 1628 und 1961'],title:['The Vasa in detail','Die Vasa im Detail'],
    text:['The proud ship of King Gustav Adolf sank on her first day and rose again after 333 years, almost whole. These drawings are new. They were measured on the surveys of the real ship, from the ballast stones to the crowned king on the stern.','Das stolze Schiff König Gustav Adolfs sank am ersten Tag und kam nach 333 Jahren fast vollständig wieder herauf. Diese Zeichnungen sind neu. Sie wurden an Aufmaßen des echten Schiffs gemessen, von den Ballaststeinen bis zum gekrönten König am Heck.'],
    facts:[[['Length with bowsprit','Länge mit Bugspriet'],['69 m','69 m']],[['Breadth','Breite'],['11.7 m','11,7 m']],[['Height of the main mast','Höhe des Großmasts'],['52.4 m','52,4 m']],[['Guns','Geschütze'],['64','64']],[['Planned crew','Geplante Besatzung'],['450','450']],[['Lost','Gesunken'],['10 August 1628','10. August 1628']]]},
  checked:{written:['Given by the museum','Vom Museum angegeben'],text:['The survey drawing was scaled by the marks on its base line. The museum’s figures were not used for this, so they test the drawing.','Der Maßstab kommt von den Marken auf der Grundlinie des Aufmaßes. Die Angaben des Museums wurden dabei nicht benutzt, sie prüfen also die Zeichnung.'],
    rows:[[['Length between the posts','Länge zwischen den Steven'],'47.7 m',m(recorded.length),m(got.length)],[['Greatest breadth','Größte Breite'],'11.7 m',m(recorded.breadth),m(got.breadth)],[['Height of the stern','Höhe des Hecks'],'19.3 m',m(recorded.stern),m(got.stern)],[['Main mast from the keel','Großmast ab Kiel'],'52.4 m',m(recorded.mast),m(got.mast)]]},
  rights:['The survey drawings belong to the Vasa Museum and their authors. The links lead to them. No picture of them is copied here.','Die Aufmaße gehören dem Vasa-Museum und ihren Verfassern. Die Links führen dorthin. Kein Bild davon ist hier übernommen.']})
