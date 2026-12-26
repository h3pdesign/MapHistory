import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded} from './plan.js'
import * as texts from './texts.js'

const got=check()
const places=[[8.5,'Poop cabin with Darwin’s place','Poopkajüte mit Darwins Platz'],[16.6,'Wheel and captain’s cabin','Steuerrad und Kajüte des Kapitäns'],[28.5,'Gunroom and officers’ cabins','Offiziersmesse und Kammern'],[36.6,'Main mast, pumps and midshipmen','Großmast, Pumpen und Seekadetten'],[59.6,'Main hatch, crew and hold','Großluke, Mannschaft und Laderaum'],[75,'Fore hatch, galley and fore mast','Vorluke, Kombüse und Fockmast'],[999,'Forecastle and bow','Back und Bug']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:5,place:x=>places.find(p=>x<p[0]).slice(1),from:['the after end of the upper deck','vom hinteren Ende des Oberdecks'],
  states:[['On the voyage with Darwin, 1831 to 1836','Auf der Reise mit Darwin, 1831 bis 1836'],['As a new brig, 1820','Als neue Brigg, 1820']],changing:new Set(['side','long','cross','top','upper','lower','hold','ends']),
  head:{small:['Special · The voyage of Charles Darwin 1831 to 1836','Spezial · Die Reise von Charles Darwin 1831 bis 1836'],title:['The Beagle in detail','Die Beagle im Detail'],
    text:['A small brig that lay unused for five years became one of the most famous ships in the world. In a cabin of ten by eleven feet Charles Darwin collected what led him to the theory of evolution. These drawings are new. Their lines were measured on the plans of the Navy and on the plan of the cabin itself.','Eine kleine Brigg, die fünf Jahre unbenutzt lag, wurde eines der berühmtesten Schiffe der Welt. In einer Kajüte von zehn mal elf Fuß sammelte Charles Darwin, was ihn zur Evolutionstheorie führte. Diese Zeichnungen sind neu. Ihre Linien wurden in den Plänen der Marine und im Plan der Kajüte selbst gemessen.'],
    facts:[[['Length of the deck','Länge des Decks'],['90 ft · 27.4 m','90 Fuß · 27,4 m']],[['Breadth of the frames','Breite der Spanten'],['24 ft · 7.3 m','24 Fuß · 7,3 m']],[['Burthen','Tragfähigkeit'],['235 tons','235 Tonnen']],[['Guns','Geschütze'],['10 in 1820, 7 on the voyage','10 im Jahr 1820, 7 auf der Reise']],[['People on board','Menschen an Bord'],['74','74']],[['Chronometers','Chronometer'],['22','22']]]},
  checked:{written:['Written on the plan','Im Plan notiert'],text:['Each sheet was measured with its own scale bar. The written lengths were not used for this, so they test the drawing.','Jedes Blatt wurde mit seinem eigenen Maßstab gemessen. Die notierten Längen wurden dabei nicht benutzt, sie prüfen also die Zeichnung.'],
    rows:[[['Length on the deck','Länge auf dem Deck'],'90 ft 0 in',recorded.deck,got.deck],[['Breadth over the frames','Breite über den Spanten'],'24 ft 0 in',recorded.breadth,got.breadth],[['Depth in hold','Raumtiefe'],'11 ft 0 in',recorded.hold,got.hold]]},
  rights:['The plans belong to Royal Museums Greenwich and Cambridge University Library. The links lead to them. No picture of them is copied here.','Die Pläne gehören den Royal Museums Greenwich und der Cambridge University Library. Die Links führen dorthin. Kein Bild davon ist hier übernommen.']})
