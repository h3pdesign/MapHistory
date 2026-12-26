import {side,long,cross,crossReach,deckUpper,deckGun,deckLower,deckHold,ends,fittings} from './resolution/draw.js'
import {check,recorded,spars,fx} from './resolution/plan.js'
import {proofs,sources,sheets,notes,parts,nameYards,story,doubts} from './resolution/texts.js'
import {createDrawing} from './shipDrawing.js'

nameYards(spars)
const got=check()
const places=[[fx(440),'Bread room','Brotkammer'],[fx(580),'After platform','Hintere Plattform'],[fx(660),'After hold','Hinterer Laderaum'],[fx(726),'Pumps and main mast','Pumpen und Großmast'],[fx(905),'Main hold','Laderaum'],[fx(1043),'Galley','Kombüse'],[200,'Magazine and fore mast','Pulverkammer und Fockmast']]
/** The page on Cook's Resolution in the ships register: drawings from src/resolution, words from texts.js. */
export const createSpecial=host=>createDrawing(host,{
  proofs,sources,sheets,notes,parts,story,doubts,
  draw:{side,long,cross:o=>cross(o.at,o),upper:deckUpper,gun:deckGun,lower:deckLower,hold:deckHold,ends,fittings},
  reach:crossReach,at:62,mini:[-190,1500,-505,565],place:x=>places.find(p=>x<p[0]).slice(1),from:['the after end of the lower deck','vom hinteren Ende des unteren Decks'],
  // Sheets that look different with Banks's works.
  states:[['As she sailed, July 1772','Bei der Abfahrt, Juli 1772'],['Spring 1772, built up for Banks','Frühjahr 1772, für Banks aufgestockt']],changing:new Set(['side','long','cross','upper','ends']),
  head:{small:['Special · Whitby 1770 to 1782','Spezial · Whitby 1770 bis 1782'],title:['Cook’s Resolution in detail','Cooks Resolution im Detail'],text:['James Cook wrote that she suited the voyage as well as if she had been built for it. These drawings are new. Their lines were measured on four plans which the Navy drew at Deptford in 1771 and 1772 and which are kept in Greenwich.','James Cook schrieb, sie eigne sich für die Reise so gut, als wäre sie dafür gebaut worden. Diese Zeichnungen sind neu. Ihre Linien wurden in vier Plänen gemessen, die die Marine 1771 und 1772 in Deptford zeichnete und die in Greenwich liegen.'],
    facts:[[['Lower deck','Unteres Deck'],['110 ft 8 in · 33.7 m','33,7 m']],[['Breadth','Breite'],['30 ft 5½ in · 9.3 m','9,3 m']],[['Burthen','Tragfähigkeit'],['462 tons','462 Tonnen (alte Rechnung)']],[['Draught at sailing','Tiefgang bei Abfahrt'],['15 ft 10 in · 4.8 m','4,8 m']],[['Crew','Besatzung'],['112','112']],[['Guns','Kanonen'],['12, and 12 swivels','12, dazu 12 Drehbassen']]]},
  checked:{written:['Written in 1771 and 1772','1771 und 1772 notiert'],text:['The figures stand on the plans themselves. The drawings were also laid over the pictures of the plans: hull, decks, ports, masts and cabin walls fall on the old lines. In the literature 35 feet 3½ inches is often given for the breadth. The plan has 30 feet 5½ inches, and only that gives 462 tons.','Die Zahlen stehen auf den Plänen selbst. Die Zeichnungen wurden außerdem über die Bilder der Pläne gelegt: Rumpf, Decks, Pforten, Masten und Kammerwände liegen auf den alten Linien. In der Literatur steht oft eine Breite von 35 Fuß 3½ Zoll. Der Plan nennt 30 Fuß 5½ Zoll, und nur damit ergeben sich 462 Tonnen.'],
    rows:[[['Length on the lower deck','Länge im unteren Deck'],'110 ft 8 in',recorded.deck,got.deck],[['The same on the deck plan','Dieselbe im Decksplan'],'110 ft 8 in',recorded.deck,got.deckPlan],[['Greatest breadth','Größte Breite'],'30 ft 5½ in',recorded.breadth,got.breadth],[['The same on the deck plan','Dieselbe im Decksplan'],'30 ft 5½ in',recorded.breadth,got.planBreadth],[['Depth in hold','Raumtiefe'],'13 ft 1½ in',recorded.hold,got.hold],[['Tonnage by the old rule','Tonnage nach alter Regel'],'462',462,got.tons,true]]},
  rights:['The four plans are in Royal Museums Greenwich. The links show the originals. No picture of them is copied here.','Die vier Pläne liegen in den Royal Museums Greenwich. Die Links zeigen die Originale. Kein Bild davon ist hier übernommen.']})
