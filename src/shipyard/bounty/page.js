import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded} from './plan.js'
import * as texts from './texts.js'

const got=check()
const places=[[24.8,'Garden and bread room','Garten und Brotkammer'],[31.9,'Cabins of captain and master','Kammern von Kapitän und Steuermann'],[41.6,'Mess place, pumps and main mast','Essplatz, Pumpen und Großmast'],[64,'Hatches, crew and hold','Luken, Mannschaft und Laderaum'],[70,'Windlass and fore platform','Ankerspill und vordere Plattform'],[999,'Galley and store rooms','Kombüse und Lasten']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:11,place:x=>places.find(p=>x<p[0]).slice(1),from:['the after end of the lower deck','vom hinteren Ende des Unterdecks'],
  states:[['With the plants, April 1789','Mit den Pflanzen, April 1789'],['Pots still empty, December 1787','Töpfe noch leer, Dezember 1787']],changing:new Set(['long','cross','lower']),
  head:{small:['Special · The breadfruit voyage 1787 to 1789','Spezial · Die Brotfruchtreise 1787 bis 1789'],title:['The Bounty in detail','Die Bounty im Detail'],
    text:['The small ship of the most famous mutiny, rebuilt as a floating greenhouse for breadfruit trees from Tahiti. These drawings are new. Their lines were measured on the original draughts of the Navy, down to the racks for the pots.','Das kleine Schiff der berühmtesten Meuterei, umgebaut zu einem schwimmenden Gewächshaus für Brotfruchtbäume aus Tahiti. Diese Zeichnungen sind neu. Ihre Linien wurden in den Originalrissen der Marine gemessen, bis hin zu den Gestellen für die Töpfe.'],
    facts:[[['Length of the lower deck','Länge des Unterdecks'],['84 ft 6 in · 25.8 m','84 Fuß 6 Zoll · 25,8 m']],[['Breadth','Breite'],['24 ft 3 in · 7.4 m','24 Fuß 3 Zoll · 7,4 m']],[['Guns','Geschütze'],['4 and 10 swivels','4 und 10 Drehbassen']],[['People on board','Menschen an Bord'],['46','46']],[['Pots on the plan','Töpfe im Plan'],['629','629']],[['Built','Gebaut'],['Hull, about 1784','Hull, um 1784']]]},
  checked:{written:['Written by the Navy or Bligh','Bei der Marine oder Bligh notiert'],text:['Each sheet was measured with its own scale bar or with the distance between the masts. The written lengths were not used for this, so they test the drawing.','Jedes Blatt wurde mit seinem eigenen Maßstab oder mit dem Abstand der Masten gemessen. Die notierten Längen wurden dabei nicht benutzt, sie prüfen also die Zeichnung.'],
    rows:[[['Length of the lower deck','Länge des Unterdecks'],'84 ft 6 in',recorded.deck,got.deck],[['Greatest breadth','Größte Breite'],'24 ft 3 in',recorded.breadth,got.breadth],[['The same on the deck plan','Dieselbe im Decksplan'],'24 ft 3 in',recorded.breadth,got.plan],[['Depth in hold','Raumtiefe'],'11 ft 4 in',recorded.hold,got.hold]]},
  rights:['The draughts belong to Royal Museums Greenwich. The links lead to them. No picture of them is copied here.','Die Risse gehören den Royal Museums Greenwich. Die Links führen dorthin. Kein Bild davon ist hier übernommen.']})
