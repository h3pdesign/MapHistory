import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded} from './plan.js'
import * as texts from './texts.js'

const got=check()
const places=[[15,'Wells of rudder and screw','Schächte für Ruder und Schraube'],[24,'Four-berth cabins','Viererkammern'],[38,'Saloon above the engine','Salon über der Maschine'],[50.5,'Galley, coal and boiler','Kombüse, Kohle und Kessel'],[62,'Chart room and dynamo','Kartenhaus und Dynamo'],[92.5,'Main hold','Hauptladeraum'],[109.5,'Fore-hold and windlass','Vorraum und Ankerspill'],[999,'Bow','Bug']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:70,place:x=>places.find(p=>x<p[0]).slice(1),from:['the stern','vom Heck'],
  states:[['Under sail, 1893','Unter Segeln, 1893'],['Frozen in the ice, 1894','Eingefroren im Eis, 1894']],changing:new Set(['side','long','cross','main']),
  head:{small:['Special · Nansen’s drift through the ice 1893 to 1896','Spezial · Nansens Drift durch das Eis 1893 bis 1896'],title:['The Fram in detail','Die Fram im Detail'],
    text:['The strongest wooden ship of its time, round as a nutshell, so that the ice would lift her and not crush her. These drawings are new. Their lines were measured on the plates that her builder Colin Archer published.','Das stärkste Holzschiff seiner Zeit, rund wie eine Nussschale, damit das Eis es hebt und nicht zerdrückt. Diese Zeichnungen sind neu. Ihre Linien wurden auf den Tafeln gemessen, die der Erbauer Colin Archer veröffentlichte.'],
    facts:[[['Greatest length','Größte Länge'],['128 ft · 39.0 m','128 Fuß · 39,0 m']],[['Breadth','Breite'],['36 ft · 11.0 m','36 Fuß · 11,0 m']],[['Thickness of the sides','Dicke der Seiten'],['24 to 28 in · 60 to 70 cm','24 bis 28 Zoll · 60 bis 70 cm']],[['Engine','Maschine'],['220 hp, 6 to 7 knots','220 PS, 6 bis 7 Knoten']],[['People on board','Menschen an Bord'],['13','13']],[['Built','Gebaut'],['Larvik, 1892','Larvik, 1892']]]},
  checked:{written:['Written by Archer or Nansen','Von Archer oder Nansen genannt'],text:['Each plate was measured with its own scale. The written sizes were not used for this, so they test the drawing.','Jede Tafel wurde mit ihrem eigenen Maßstab gemessen. Die genannten Maße wurden dabei nicht benutzt, sie prüfen also die Zeichnung.'],
    rows:[[['Greatest length','Größte Länge'],'128 ft',recorded.length,got.length],[['Length at the waterline','Länge in der Wasserlinie'],'119 ft',recorded.water,got.water],[['Greatest breadth','Größte Breite'],'36 ft',recorded.breadth,got.breadth],[['Crow’s nest above the water','Krähennest über dem Wasser'],'100 ft',recorded.nest,got.nest]]},
  rights:['The plates were printed in 1900. The links lead to the scanned books. No picture of them is copied here.','Die Tafeln wurden 1900 gedruckt. Die Links führen zu den gescannten Büchern. Kein Bild davon ist hier übernommen.']})
