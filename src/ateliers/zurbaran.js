// Francisco de Zurbarán paints the Agnus Dei. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/zurbaran.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const fuente=place(-6.31,38.25,'Fuente de Cantos'),llerena=place(-6.02,38.24,'Llerena'),seville=place(-5.99,37.39,'Seville','Sevilla'),madrid=place(-3.7,40.42,'Madrid'),lima=place(-77.04,-12.05,'Lima')
export const zurbaran=story('zurbaran',{
  work:'zurbaran-agnus-dei',outline,line:'#d8c8a4',
  artist:['Francisco de Zurbarán','Francisco de Zurbarán'],title:['Agnus Dei','Agnus Dei'],
  parts:['ground','table','lamb','horns','legs'],primed:['#6e5238','#54402c'],under:[[22,17,13],[66,50,36],[128,104,76],[208,188,150]],
  details:{
    0:['Oil on canvas, 37.3 by 62 centimetres. It hangs in the Prado in Madrid. The back still bears the wax seals of King Ferdinand VII.','Öl auf Leinwand, 37,3 mal 62 Zentimeter. Das Bild hängt im Prado in Madrid. Auf der Rückseite kleben noch die Wachssiegel von König Ferdinand VII.'],
    1:['Painters in Seville also painted the wooden figures of saints that carvers made. So Zurbarán learned to make flat things look as if one could take hold of them.','Maler in Sevilla bemalten auch die Holzfiguren der Bildschnitzer. So lernte Zurbarán, Flaches so zu malen, dass man danach greifen möchte.'],
    3:['The animal is between eight and twelve months old. Until the 18th century Spain guarded its merino sheep strictly and let almost none leave the country.','Das Tier ist acht bis zwölf Monate alt. Bis ins 18. Jahrhundert hütete Spanien seine Merinoschafe streng und ließ kaum eines aus dem Land.'],
    4:['The writer Antonio Palomino tells of a collector who owned such a lamb by Zurbarán. He valued it more than a hundred living ones.','Der Schriftsteller Antonio Palomino erzählt von einem Sammler, der so ein Lamm von Zurbarán besaß. Es war ihm lieber als hundert lebendige.'],
    6:['When a halo and a few words were added, the still life became a holy picture. The Prado takes its own version, without both, for the finest of all.','Mit einem Heiligenschein und ein paar Worten wurde aus dem Stillleben ein Andachtsbild. Der Prado hält seine Fassung ohne beides für die schönste.']
  },
  chapters:[
    ['1598','room','ground',[fuente,seville],
      ['A shopkeeper’s son from Extremadura','Ein Krämersohn aus der Extremadura'],
      ['Francisco de Zurbarán is baptised in Fuente de Cantos in November 1598. At fifteen he is apprenticed to a painter in Seville. He grows up in a land of shepherds and wool.','Francisco de Zurbarán wird im November 1598 in Fuente de Cantos getauft. Mit fünfzehn geht er in Sevilla bei einem Maler in die Lehre. Er wächst in einem Land der Hirten und der Wolle auf.'],
      ['The canvas is small and has a brown ground.','Die Leinwand ist klein und braun grundiert.'],['umber'],
      {lines:[[fuente.at,seville.at]],note:['The studio picture is his own Saint Luke before the Crucified, in which many see a self-portrait. The easel was added.','Das Atelierbild ist sein eigener Heiliger Lukas vor dem Gekreuzigten, in dem viele ein Selbstbildnis sehen. Die Staffelei wurde ergänzt.']}],
    ['1629',[.5,.5,1.02],'drawing',[llerena,seville],
      ['Seville asks him to stay','Sevilla bittet ihn zu bleiben'],
      ['For years he has his workshop in Llerena and paints for the monasteries of Seville. In 1629 the city council asks him to move there. When the guild demands an examination, he refuses, and the council backs him.','Jahrelang hat er seine Werkstatt in Llerena und malt für die Klöster von Sevilla. 1629 bittet ihn der Stadtrat, dorthin zu ziehen. Als die Zunft eine Prüfung verlangt, weigert er sich, und der Rat stützt ihn.'],
      ['One animal and one table. Nothing else.','Ein Tier und ein Tisch. Sonst nichts.'],['chalk'],{lines:[[llerena.at,seville.at]]}],
    ['c. 1637',[.5,.4,1],'dark',[seville],
      ['Before the black','Vor dem Schwarz'],
      ['No landscape, no wall, no halo. The darkness makes the animal seem close enough to touch. A single light falls from the left, as in a cell.','Keine Landschaft, keine Wand, kein Heiligenschein. Die Dunkelheit rückt das Tier zum Greifen nah. Ein einziges Licht fällt von links, wie in einer Zelle.'],
      ['Thin dark paint at first, and then the grey table.','Zuerst dünne dunkle Farbe, dann der graue Tisch.'],['black','umber']],
    ['c. 1637',[.5,.45,.85],'lamb',[seville],
      ['Wool one could touch','Wolle zum Anfassen'],
      ['It is a merino lamb, the breed that made Spain rich. Curl by curl he follows the fleece, clean at the back and dusty at the belly. He must have had the animal before him.','Es ist ein Merinolamm, die Rasse, die Spanien reich machte. Locke für Locke folgt er dem Fell, sauber am Rücken und staubig am Bauch. Das Tier muss vor ihm gelegen haben.'],
      ['Thick paint for the curls, twisted with a stiff brush.','Dicke Farbe für die Locken, gedreht mit einem harten Pinsel.'],['lead','ochre','umber']],
    ['c. 1637',[.24,.55,.42],'head',[seville],
      ['It is still alive','Es lebt noch'],
      ['The eyes are half open. The lamb does not struggle. Other versions carry a halo or words from the Bible, but here silence is enough.','Die Augen sind halb offen. Das Lamm wehrt sich nicht. Andere Fassungen tragen einen Heiligenschein oder Bibelworte, hier genügt die Stille.'],
      ['The horns get a warm, smooth line of light.','Die Hörner bekommen eine warme, glatte Lichtkante.'],['ochre','lead','black']],
    ['c. 1637',[.62,.68,.42],'legs',[seville],
      ['Four feet and a rope','Vier Füße und ein Strick'],
      ['The legs are crossed and tied, ready for the sacrifice. Every believer in Seville understood: this is Christ, the Lamb of God, who takes away the sins of the world.','Die Beine sind gekreuzt und gebunden, bereit zum Opfer. Jeder Gläubige in Sevilla verstand: Das ist Christus, das Lamm Gottes, das die Sünde der Welt trägt.'],
      ['Thin light strokes twist into a cord.','Dünne helle Striche drehen sich zu einem Strick.'],['lead','umber']],
    ['1639','easel','last',[seville,lima],
      ['Pictures for Peru','Bilder für Peru'],
      ['Six versions of the lamb are known, dated ones from 1631, 1632 and 1639. When orders in Seville dry up, his workshop ships whole series of saints to Lima and Buenos Aires.','Sechs Fassungen des Lamms sind bekannt, datierte von 1631, 1632 und 1639. Als die Aufträge in Sevilla ausbleiben, verschifft seine Werkstatt ganze Heiligenserien nach Lima und Buenos Aires.'],
      ['Last lights on the wool.','Letzte Lichter auf der Wolle.'],['lead'],{lines:[[seville.at,lima.at]]}],
    ['1664','room','rest',[seville,madrid],
      ['Poor in Madrid','Arm in Madrid'],
      ['Taste changes, and people now love the softer Murillo. In 1658 Zurbarán moves to Madrid and dies there in 1664. The Prado bought this lamb only in 1986, and today it is one of its best-loved pictures.','Der Geschmack ändert sich, und man liebt nun den weicheren Murillo. 1658 zieht Zurbarán nach Madrid und stirbt dort 1664. Der Prado bekam dieses Lamm erst 1986, und heute ist es eines seiner beliebtesten Bilder.'],
      ['It is just 62 centimetres wide.','Es ist nur 62 Zentimeter breit.'],[],{lines:[[seville.at,madrid.at]],note:guessed}]
  ],
  layers:{dark:work(.036,'ground','table'),lamb:work(.02,'lamb'),head:work(.01,'horns'),legs:work(.011,'legs')}
})
