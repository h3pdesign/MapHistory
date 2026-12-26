import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded} from './plan.js'
import * as texts from './texts.js'

const got=check()
const places=[[33,'Bread room and mizzen mast','Brotkammer und Kreuzmast'],[56,'Cockpit','Cockpit'],[73.4,'After hold','Hinterer Laderaum'],[86,'Pumps and main mast','Pumpen und Großmast'],[127,'Main hold and cable tier','Laderaum und Ankertaue'],[139,'Fore hatch','Vorluke'],[162,'Galley and magazine','Kombüse und Pulverkammer'],[999,'Fore mast and bow','Fockmast und Bug']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:75,place:x=>places.find(p=>x<p[0]).slice(1),from:['the after end of the lower gun deck','vom hinteren Ende des unteren Batteriedecks'],
  states:[['At Trafalgar, October 1805','Bei Trafalgar, Oktober 1805'],['As built, 1765','Nach dem Bau, 1765']],changing:new Set(['side','long','cross','quarter','upper','orlop','ends']),
  head:{small:['Special · Chatham 1765 to today','Spezial · Chatham 1765 bis heute'],title:['Nelson’s Victory in detail','Nelsons Victory im Detail'],
    text:['A hundred guns on three decks, more than 800 men, and the ship on which Nelson won and died at Trafalgar. These drawings are new. Their lines were measured on seven plans kept in Greenwich.','Hundert Geschütze auf drei Decks, mehr als 800 Mann und das Schiff, auf dem Nelson bei Trafalgar siegte und starb. Diese Zeichnungen sind neu. Ihre Linien wurden in sieben Plänen gemessen, die in Greenwich liegen.'],
    facts:[[['Lower gun deck','Unteres Batteriedeck'],['186 ft · 56.7 m','56,7 m']],[['Breadth','Breite'],['51 ft 10 in · 15.8 m','15,8 m']],[['Depth in hold','Raumtiefe'],['21 ft 6 in · 6.6 m','6,6 m']],[['Burthen','Tragfähigkeit'],['2142 tons','2142 Tonnen (alte Rechnung)']],[['Built','Gebaut'],['Chatham, 1765','Chatham, 1765']],[['Designer','Entwurf'],['Thomas Slade','Thomas Slade']]]},
  checked:{written:['Written on the plan','Auf dem Plan notiert'],text:['The figures stand in the table on one of the plans. The hull is drawn to the outside of the frames, and the breadth over them is given separately from the greatest breadth over the planks.','Die Zahlen stehen in der Tabelle auf einem der Pläne. Der Rumpf ist bis zur Außenseite der Spanten gezeichnet. Die Breite darüber ist getrennt von der größten Breite über die Planken angegeben.'],
    rows:[[['Length on the lower gun deck','Länge im unteren Batteriedeck'],'186 ft',recorded.deck,got.deck],[['Breadth over the frames','Breite über die Spanten'],'50 ft 6 in',recorded.moulded,got.breadth],[['The same on the deck plan','Dieselbe im Decksplan'],'50 ft 6 in',recorded.moulded,got.plan],[['Depth in hold','Raumtiefe'],'21 ft 6 in',recorded.hold,got.hold]]},
  rights:['The plans are in Royal Museums Greenwich. The links show the originals. No picture of them is copied here.','Die Pläne liegen in den Royal Museums Greenwich. Die Links zeigen die Originale. Kein Bild davon ist hier übernommen.']})
