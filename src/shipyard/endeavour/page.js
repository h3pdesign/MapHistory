import {shipPage} from '../page.js'
import {ship,enlarged} from './ship.js'
import {check,recorded} from './plan.js'
import * as texts from './texts.js'

const got=check()
const places=[[12,'Great cabin and bread room','Große Kajüte und Brotkammer'],[31,'Cabins and provisions','Kammern und Proviant'],[47,'Pumps and main mast','Pumpen und Großmast'],[65,'Main hatch and hold','Großluke und Laderaum'],[78,'Galley and windlass','Kombüse und Ankerspill'],[999,'Fore mast, stores and magazine','Fockmast, Lasten und Pulverkammer']]
export const createSpecial=host=>shipPage(host,ship,enlarged,texts,{
  at:24,place:x=>places.find(p=>x<p[0]).slice(1),from:['the after end of the lower deck','vom hinteren Ende des Unterdecks'],
  states:[['Cook’s voyage, July 1768','Cooks Reise, Juli 1768'],['After the refit, October 1771','Nach dem Umbau, Oktober 1771']],changing:new Set(['long','cross','fall','lower']),
  head:{small:['Special · Cook’s first voyage 1768 to 1771','Spezial · Cooks erste Reise 1768 bis 1771'],title:['The Endeavour in detail','Die Endeavour im Detail'],
    text:['The Whitby collier in which James Cook sailed round the world with astronomers, naturalists and artists. These drawings are new. Their lines were measured on four original draughts of the Navy, which also name every cabin.','Das Kohlenschiff aus Whitby, mit dem James Cook die Welt umsegelte, an Bord Astronomen, Naturforscher und Zeichner. Diese Zeichnungen sind neu. Ihre Linien wurden in vier Originalrissen der Marine gemessen, die auch jede Kammer benennen.'],
    facts:[[['Length of the lower deck','Länge des Unterdecks'],['97 ft 8 in · 29.8 m','97 Fuß 8 Zoll · 29,8 m']],[['Breadth','Breite'],['29 ft 2 in · 8.9 m','29 Fuß 2 Zoll · 8,9 m']],[['Guns','Geschütze'],['10 and 12 swivels','10 und 12 Drehbassen']],[['People on board','Menschen an Bord'],['94','94']],[['Built','Gebaut'],['Whitby, 1764','Whitby, 1764']],[['Builder','Baumeister'],['Thomas Fishburn','Thomas Fishburn']]]},
  checked:{written:['Written on the draught','Auf dem Riss notiert'],text:['The scale was set to the written length. The breadth was then measured on two different drawings without further help. The plan made at Woolwich in 1771 was measured with its own scale bar.','Der Maßstab wurde nach der notierten Länge eingestellt. Die Breite wurde danach ohne weitere Hilfe in zwei verschiedenen Zeichnungen gemessen. Der Plan aus Woolwich von 1771 wurde mit seinem eigenen Maßstab gemessen.'],
    rows:[[['Length of the lower deck','Länge des Unterdecks'],'97 ft 8 in',recorded.deck,got.deck],[['The same on the plan of 1771','Dieselbe im Plan von 1771'],'97 ft 8 in',recorded.deck,got.later],[['Greatest breadth','Größte Breite'],'29 ft 2 in',recorded.breadth,got.breadth],[['The same on the deck plan','Dieselbe im Decksplan'],'29 ft 2 in',recorded.breadth,got.plan]]},
  rights:['The draughts belong to Royal Museums Greenwich. The links lead to them. No picture of them is copied here.','Die Risse gehören den Royal Museums Greenwich. Die Links führen dorthin. Kein Bild davon ist hier übernommen.']})
