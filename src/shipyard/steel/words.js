/** Words that the pages on steel ships share, always as [English, German]. A ship adds its own parts and replaces any of these. Every ship names its yard plan yard in its sources. */
export {proofs} from '../bismarck/texts.js'
export const p=(proof,from,name,text,cut)=>({proof,from:from?from.split(' '):[],name,text,...cut!=null&&{cut}})
export const sheets={side:['Side view','Seitenansicht'],long:['Lengthwise section','Längsschnitt'],cross:['Cross-section','Querschnitt'],decks:['Deck by deck','Deck für Deck'],above:['From above','Von oben'],armour:['Armour','Panzerung'],enlarged:['Turret and details','Turm und Einzelheiten']}
export const rights=['The drawings are made for this atlas from measurements and figures. No picture from the sources is copied.','Die Zeichnungen sind für diesen Atlas aus Messungen und Zahlen entstanden. Kein Bild aus den Quellen ist übernommen.']
export const tracedPorts=p('plan','yard',['Portholes','Bullaugen'],['The centres follow the side elevation. The diameters are approximate.','Die Mittelpunkte folgen der Seitenansicht. Die Durchmesser sind geschätzt.'])
export const common={
  aerials:p('typical','',['Aerials','Antennen'],['Wires for wireless between the masts and the ends of the ship. Their run is simplified.','Drähte für den Funk zwischen den Masten und den Enden des Schiffs. Ihr Verlauf ist vereinfacht.']),
  anchor:p('plan','yard',['Anchors','Anker'],['Stockless anchors, drawn up into the side.','Stocklose Anker, in die Bordwand eingezogen.']),
  bottom:p('typical','',['Bottom paint','Unterwasseranstrich'],['Red paint against rust and growth, with a dark band at the waterline that hides oil and dirt.','Rote Farbe gegen Rost und Bewuchs, mit einem dunklen Streifen an der Wasserlinie, auf dem Öl und Schmutz nicht auffallen.']),
  breakwater:p('plan','yard',['Breakwater','Wellenbrecher'],['A low wall that throws water coming over the bow to the sides.','Eine niedrige Wand, die über den Bug kommendes Wasser zur Seite lenkt.']),
  bulkheads:p('plan','yard',['Bulkheads','Schotten'],['Watertight walls across the ship. If one space is flooded, the next stays dry.','Wasserdichte Wände quer durch das Schiff. Läuft ein Raum voll, bleibt der nächste trocken.']),
  capstan:p('plan','yard',['Capstans','Spille'],['They haul the anchor chains and lines.','Sie holen Ankerketten und Leinen ein.']),
  catapult:p('typical','',['Catapult','Katapult'],['It threw a seaplane into the air by compressed air. Its beam is drawn in simple form.','Es schleuderte ein Wasserflugzeug mit Druckluft in die Luft. Sein Träger ist einfach gezeichnet.']),
  chain:p('plan','yard',['Chain locker','Kettenkasten'],['Here the anchor chains lie when the ship is at sea.','Hier liegen auf See die Ankerketten.']),
  decks:p('plan','yard',['Decks','Decks'],['The decks and platforms at the heights measured on the yard plan.','Die Decks und Plattformen in den Höhen, die im Werftplan gemessen sind.']),
  hatches:p('typical','',['Hatches','Luken'],['Way down to the lower decks. Only a few are drawn.','Zugänge zu den unteren Decks. Nur einige sind gezeichnet.']),
  jack:p('typical','',['Flagstaffs','Flaggenstöcke'],['For jack and ensign in harbour.','Für Gösch und Flagge im Hafen.']),
  keels:p('typical','',['Bilge keels','Schlingerkiele'],['Fins along the turn of the hull that dampen the rolling. Their size is assumed.','Flossen an der Rundung des Rumpfs, die das Schlingern dämpfen. Ihre Größe ist angenommen.']),
  planks:p('typical','',['Deck planks','Decksplanken'],['Teak on steel. It keeps the deck cooler and gives a sure footing.','Teak auf Stahl. Es hält das Deck kühler und gibt sicheren Tritt.']),
  ports:p('typical','',['Portholes','Bullaugen'],['The rows follow the decks and leave the armour and anchors clear. Their spacing and diameters are estimates.','Die Reihen folgen den Decks und sparen Panzerung und Anker aus. Abstände und Durchmesser sind geschätzt.']),
  rails:p('typical','',['Rails','Reling'],['Posts and wires, laid flat where guns fire over them.','Stützen und Drähte, wo Geschütze darüber feuern, umgelegt.']),
  sea:p('derived','yard',['Water','Wasser'],['The waterline of the drawing.','Die Wasserlinie der Zeichnung.']),
  shell:p('plan','yard',['Hull','Bordwand'],['The shape of the hull at this place.','Die Form des Rumpfs an dieser Stelle.']),
  waterline:p('plan','yard',['Hull at the waterline','Rumpf in der Wasserlinie'],['The blue line shows the hull at the height of the water.','Die blaue Linie zeigt den Rumpf in Höhe des Wassers.']),
  upperDeck:p('plan','yard',['Upper deck','Oberdeck'],['The highest deck that runs the whole length of the ship.','Das oberste durchlaufende Deck.'])
}
