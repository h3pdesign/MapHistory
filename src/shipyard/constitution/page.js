import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded} from './plan.js'
import * as texts from './texts.js'

const got=check()
const places=[[13,'Wardroom pantry and bread room','Anrichte und Brotkammer'],[45,'Wardroom and officers’ cabins','Offiziersmesse und Kammern'],[63,'Steerage and capstan','Steerage und Gangspill'],[80,'Pumps and main mast','Pumpen und Großmast'],[126,'Main hold and boats','Laderaum und Boote'],[142,'Magazine and sail rooms','Pulverkammer und Segelkammern'],[157,'Galley and fore mast','Kombüse und Fockmast'],[999,'Sick bay and bow','Krankenrevier und Bug']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:102,place:x=>places.find(p=>x<p[0]).slice(1),from:['the after perpendicular','vom hinteren Lot'],
  states:[['In the war of 1812','Im Krieg von 1812'],['On her first cruise, 1798','Auf der ersten Fahrt, 1798']],changing:new Set(['side','long','cross','spar','ends']),
  head:{small:['Special · Boston 1797 to today','Spezial · Boston 1797 bis heute'],title:['USS Constitution in detail','USS Constitution im Detail'],
    text:['Old Ironsides, the frigate that beat the Guerriere and the Java in 1812 and is still a commissioned ship of the US Navy. These drawings are new. Their lines were measured on the draught of 1794 and on the plans of the Boston Navy Yard.','Old Ironsides, die Fregatte, die 1812 die Guerriere und die Java besiegte und bis heute ein Schiff der US-Marine im Dienst ist. Diese Zeichnungen sind neu. Ihre Linien wurden im Riss von 1794 und in den Plänen der Marinewerft Boston gemessen.'],
    facts:[[['Between perpendiculars','Zwischen den Loten'],['174 ft 10½ in · 53.3 m','53,3 m']],[['Breadth of the frames','Breite der Spanten'],['43 ft 6 in · 13.3 m','13,3 m']],[['Depth in hold','Raumtiefe'],['14 ft 3 in · 4.3 m','4,3 m']],[['Guns in 1812','Geschütze 1812'],['55','55']],[['Crew in 1812','Besatzung 1812'],['about 450','etwa 450']],[['Designer','Entwurf'],['Joshua Humphreys','Joshua Humphreys']]]},
  checked:{written:['Written in the sources','In den Quellen angegeben'],text:['Length and breadth stand on the draught of 1794. The height of the main mast is given by the museum for the real ship. In the drawing it follows from the lengths of its three spars.','Länge und Breite stehen auf dem Riss von 1794. Die Höhe des Großmastes nennt das Museum für das wirkliche Schiff. In der Zeichnung ergibt sie sich aus den Längen seiner drei Teile.'],
    rows:[[['Between perpendiculars','Zwischen den Loten'],'174 ft 10½ in',recorded.deck,got.deck],[['Breadth of the frames','Breite der Spanten'],'43 ft 6 in',recorded.breadth,got.breadth],[['Main mast above the spar deck','Großmast über dem oberen Deck'],'172 ft',recorded.mast,got.mast]]},
  rights:['The plans were drawn for the US Navy and are published by the USS Constitution Museum. The links show them. No picture of them is copied here.','Die Pläne wurden für die US-Marine gezeichnet und vom USS Constitution Museum veröffentlicht. Die Links zeigen sie. Kein Bild davon ist hier übernommen.']})
