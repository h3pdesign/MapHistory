// Anthony van Dyck paints Charles I at the Hunt. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/dyck.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const a=place(4.4,51.22,'Antwerp','Antwerpen'),g=place(8.93,44.41,'Genoa','Genua'),l=place(-0.13,51.51,'London'),p=place(2.35,48.86,'Paris')
export const dyck=story('dyck',{
  work:'dyck-charles-i-at-the-hunt',outline,line:'#3a2c20',
  artist:['Anthony van Dyck','Anthonis van Dyck'],title:['Charles I at the Hunt','Karl I. auf der Jagd'],
  parts:['ground','sky','tree','land','horse','grooms','doublet','head','legs','stick'],primed:['#a89a84','#928572'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1599','room','ground',[a,g,l],
      ['Rubens’s best pupil','Der beste Schüler von Rubens'],
      ['Anthony is the son of a silk merchant in Antwerp. At eighteen he helps Rubens, who calls him the best of his pupils. In Genoa he learns how nobles wish to look. In 1632 London calls.','Anthonis ist der Sohn eines Seidenhändlers in Antwerpen. Mit achtzehn hilft er Rubens, der ihn seinen besten Schüler nennt. In Genua lernt er, wie Adlige aussehen wollen. 1632 ruft London.'],
      ['A grey-brown ground on a tall canvas.','Ein graubrauner Grund auf hoher Leinwand.'],['lead','umber'],{lines:[[a.at,g.at],[g.at,l.at]],detail:['Oil on canvas, 266 × 207 cm, Louvre, Paris. The king is almost life-size and looks down on whoever stands before him.','Öl auf Leinwand, 266 × 207 cm, Louvre, Paris. Der König ist fast lebensgroß und blickt auf jeden herab, der vor ihm steht.'],note:['The painter is a self-portrait. The easel was added, the real canvas is more than two and a half metres high.','Der Maler ist ein Selbstbildnis. Die Staffelei ist ergänzt, die echte Leinwand ist über zweieinhalb Meter hoch.']}],
    ['c. 1635',[.45,.5,1.05],'drawing',[l],
      ['One hour and no more','Eine Stunde, nicht mehr'],
      ['The king makes him a knight and gives him a house by the Thames. Van Dyck never paints longer than an hour at one sitter. He draws the pose on blue paper, and helpers lay it in.','Der König schlägt ihn zum Ritter und gibt ihm ein Haus an der Themse. Van Dyck malt nie länger als eine Stunde an einer Person. Er zeichnet die Haltung auf blaues Papier, und Gehilfen legen sie an.'],
      ['Figure and horse are placed.','Figur und Pferd finden ihren Platz.'],['black'],{detail:['Hands were painted from models who were paid for it, and clothes were left in the studio. So a busy man could finish several portraits in a week.','Hände malte er nach bezahlten Modellen, und die Kleider blieben im Atelier. So konnte ein gefragter Mann mehrere Bildnisse in einer Woche schaffen.']}],
    ['c. 1635',[.5,.3,1],'land',[l],
      ['A roof of leaves','Ein Dach aus Blättern'],
      ['The great tree bends over the king like the canopy above a throne. Behind him the land opens to the water. It is a real English sky, soft and never quite dry.','Der große Baum neigt sich über den König wie der Baldachin über einen Thron. Dahinter öffnet sich das Land zum Wasser. Es ist ein echter englischer Himmel, weich und nie ganz trocken.'],
      ['Thin colour that lets the ground shine through.','Dünne Farbe, die den Grund durchscheinen lässt.'],['smalt','lead','green']],
    ['c. 1635',[.7,.55,.75],'horse',[l],
      ['Even the horse bows','Sogar das Pferd verneigt sich'],
      ['The king has dismounted. A groom holds the horse, a page carries a cloak. The animal lowers its head, as if it too had to bow. Three bodies in brown make one white one shine.','Der König ist abgestiegen. Ein Stallknecht hält das Pferd, ein Page trägt den Mantel. Das Tier senkt den Kopf, als müsste auch es sich verneigen. Drei Körper in Braun lassen einen in Weiß leuchten.'],
      ['The mane in long, loose strokes.','Die Mähne in langen, lockeren Strichen.'],['ochre','umber','lead'],{detail:['The horse rubs the foam from its mouth on its leg, as a hot horse does after a ride. Van Dyck saw it in life, and it looks like courtesy.','Das Pferd reibt sich den Schaum vom Maul am Bein, wie es ein erhitztes Pferd nach dem Ritt tut. Van Dyck hat es im Leben gesehen, und es wirkt wie Höflichkeit.']}],
    ['c. 1635',[.32,.5,.65],'doublet',[l],
      ['Silk in the woods','Seide im Wald'],
      ['Silver satin, red breeches, soft boots, a glove in his hand: nobody hunts like this. The elbow points at us. In an English portrait that means that one owes nobody an account.','Silberner Satin, rote Hosen, weiche Stiefel, ein Handschuh in der Hand: So jagt niemand. Der Ellbogen zeigt auf uns. Das heißt auf englischen Bildnissen: Ich bin niemandem Rechenschaft schuldig.'],
      ['Zigzag lights on the satin.','Lichter im Zickzack auf dem Satin.'],['lead','vermilion','ochre']],
    ['c. 1635',[.32,.3,.45],'head',[l],
      ['A small king grows','Ein kleiner König wächst'],
      ['Charles is small and he stammers. Van Dyck puts him on a rise, gives him a wide hat and makes us look up. No crown, no sceptre. Only a Latin line on a stone names the king.','Karl ist klein und stottert. Van Dyck stellt ihn auf eine Anhöhe, gibt ihm einen breiten Hut und lässt uns aufblicken. Keine Krone, kein Zepter. Nur eine lateinische Zeile auf einem Stein nennt den König.'],
      ['The hat frames the pale face.','Der Hut rahmt das blasse Gesicht.'],['lead','black','vermilion'],{detail:['From one ear hangs a pearl. Charles is said to have worn it still on the day of his execution in January 1649.','An einem Ohr hängt eine Perle. Karl soll sie noch am Tag seiner Hinrichtung im Januar 1649 getragen haben.']}],
    ['1638','easel','last',[l],
      ['Half the price','Der halbe Preis'],
      ['In his bill of 1638 the painter asks 200 pounds for the picture. The court crosses it out and writes 100. Van Dyck dies in 1641, only 42 years old. A year later the civil war begins.','In seiner Rechnung von 1638 verlangt der Maler 200 Pfund für das Bild. Der Hof streicht das und schreibt 100. Van Dyck stirbt 1641 mit nur 42 Jahren. Ein Jahr später beginnt der Bürgerkrieg.'],
      ['Last lights on sword and spurs.','Letzte Lichter auf Degen und Sporen.'],['lead']],
    ['1775','room','rest',[l,p],
      ['A warning for Louis','Eine Warnung für Ludwig'],
      ['The picture reaches Paris, nobody knows quite how. Madame du Barry buys it in 1771. In 1775 it is sold to Louis XVI for 24,000 livres. He too will lose his head, in 1793.','Das Bild kommt nach Paris, keiner weiß genau wie. 1771 kauft es Madame du Barry. 1775 geht es für 24.000 Livres an Ludwig XVI. Auch er wird den Kopf verlieren, 1793.'],
      ['Gainsborough and Reynolds learned from van Dyck.','Gainsborough und Reynolds lernten von van Dyck.'],[],{lines:[[l.at,p.at]],note:guessed}]
  ],
  layers:{land:work(.03,'ground','sky','tree','land'),horse:work(.018,'horse','grooms'),doublet:work(.014,'doublet','legs','stick'),head:work(.011,'head')}
})
