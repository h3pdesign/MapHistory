import {createDrawing} from '../../shipDrawing.js'
import {draw} from './draw.js'
import {check,given,roman,sections} from './plan.js'
import * as texts from './texts.js'

const got=check(),section=x=>roman[Math.max(0,Math.min(21,sections.findIndex(s=>s>x)-1))]
export const createSpecial=host=>createDrawing(host,{...texts,draw,foot:1,reach:[1,240],mini:[-90,2620,-560,680],at:123,
  place:x=>[`Section ${section(x)}`,`Abteilung ${section(x)}`],from:['the after end of the waterline','vom hinteren Ende der Wasserlinie'],
  shown:['Water','Wasser'],states:[['Grey, from 21 May 1941','Grau, ab 21. Mai 1941'],['Baltic stripes, spring 1941','Ostseestreifen, Frühjahr 1941']],changing:new Set(['side','above']),
  head:{small:['Special · Hamburg 1936 to 27 May 1941','Spezial · Hamburg 1936 bis 27. Mai 1941'],title:['The Bismarck in detail','Die Bismarck im Detail'],
    text:['The largest German warship of her time, lost on her first voyage after nine days at sea. These drawings are new. They follow the frame numbers, heights and armour thicknesses that are on record, and every part tells how sure it is.','Das größte deutsche Kriegsschiff seiner Zeit, auf der ersten Fahrt nach neun Tagen verloren. Diese Zeichnungen sind neu. Sie folgen den überlieferten Spanten, Höhen und Panzerdicken, und jeder Teil sagt, wie sicher er ist.'],
    facts:[[['Length','Länge'],['251 m','251 m']],[['Beam','Breite'],['36 m','36 m']],[['Full load','Voll beladen'],['51,760 t','51.760 t']],[['Main guns','Hauptgeschütze'],['8 × 38 cm','8 × 38 cm']],[['Speed','Geschwindigkeit'],['30.1 knots','30,1 Knoten']],[['Crew','Besatzung'],['more than 2,200','mehr als 2200']]]},
  checked:{title:['Checked against the figures','An den Maßen geprüft'],written:['In the source','In der Quelle'],text:['The hull was shaped until it had the figures on record. The table compares them with the finished drawing.','Der Rumpf wurde so lange geformt, bis er die überlieferten Zahlen hatte. Die Tabelle vergleicht sie mit der fertigen Zeichnung.'],
    rows:[[['Length over all','Länge über alles'],'251 m',given.length,got.length],[['Length on the waterline','Länge der Wasserlinie'],'241.55 m',given.waterline,got.waterline],[['Beam','Breite'],'36 m',given.beam,got.beam],[['Area of the waterline, m²','Fläche der Wasserlinie, m²'],'5740',given.plane,got.plane,true],
      [['Fullness of the hull, percent of the box around it','Völligkeit des Rumpfs, Prozent des umschließenden Quaders'],'55',given.block*100,got.block*100,true],[['Fullness amidships, percent','Völligkeit mittschiffs, Prozent'],'97',given.midship*100,got.midship*100,true]]},
  rights:['The drawings are made for this atlas from figures. No picture from the sources is copied.','Die Zeichnungen sind für diesen Atlas aus Zahlen entstanden. Kein Bild aus den Quellen ist übernommen.']})
