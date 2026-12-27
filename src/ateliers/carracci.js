// Annibale Carracci paints The Bean Eater. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/carracci.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const b=place(11.34,44.49,'Bologna'),r=place(12.48,41.9,'Rome','Rom'),v=place(12.34,45.44,'Venice','Venedig')
export const carracci=story('carracci',{
  work:'carracci-the-bean-eater',outline,line:'#3a2c20',
  artist:['Annibale Carracci','Annibale Carracci'],title:['The Bean Eater','Der Bohnenesser'],
  parts:['ground','window','cloth','coat','face','hat','spoon','beans','food','jug'],primed:['#a8885e','#927651'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1560','room','ground',[b],
      ['Three from Bologna','Drei aus Bologna'],
      ['Annibale is a tailor’s son. With his brother Agostino and his cousin Ludovico he founds an academy in Bologna around 1582. Its rule is simple: draw what you see, every day and everywhere.','Annibale ist der Sohn eines Schneiders. Mit seinem Bruder Agostino und dem Vetter Ludovico gründet er um 1582 in Bologna eine Akademie. Die Regel ist einfach: Zeichne, was du siehst, jeden Tag und überall.'],
      ['A brownish ground on coarse canvas.','Ein bräunlicher Grund auf grober Leinwand.'],['ochre','umber'],{detail:['Oil on canvas, 57 × 68 cm, Galleria Colonna, Rome. Nobody seems to have ordered it. He probably painted it for himself, as an experiment.','Öl auf Leinwand, 57 × 68 cm, Galleria Colonna, Rom. Offenbar hat es niemand bestellt. Wahrscheinlich malte er es für sich, als Versuch.'],note:['The painter is a profile held to be Carracci’s own. The easel was added.','Der Maler ist ein Profil, das als Carraccis eigenes gilt. Die Staffelei ist ergänzt.']}],
    ['c. 1585',[.5,.5,1],'drawing',[b],
      ['Caught in the act','Auf frischer Tat'],
      ['It looks like a snapshot. The mouth is open, juice drips from the spoon, and the man looks up as if we had just come through the door without knocking.','Es wirkt wie ein Schnappschuss. Der Mund ist offen, vom Löffel tropft es, und der Mann blickt auf, als wären wir ohne Klopfen durch die Tür gekommen.'],
      ['A few strokes with the brush.','Ein paar Striche mit dem Pinsel.'],['umber']],
    ['c. 1585',[.35,.3,.7],'coat',[b],
      ['A room with one window','Eine Stube mit einem Fenster'],
      ['Light falls through a barred window on a coarse jacket. Around the same time Annibale paints a butcher’s shop, large as an altar picture. Nobody in Italy has painted working people like this.','Licht fällt durch ein vergittertes Fenster auf eine grobe Jacke. Um dieselbe Zeit malt Annibale einen Fleischerladen, groß wie ein Altarbild. So hat in Italien noch niemand Arbeiter gemalt.'],
      ['Rough strokes, coarse like the cloth.','Raue Striche, grob wie der Stoff.'],['umber','lead','black']],
    ['c. 1585',[.45,.8,.95],'cloth',[b],
      ['The table is set','Der Tisch ist gedeckt'],
      ['A white cloth, a striped jug, wine in a glass with a foot. The man is not a beggar. He sits down to eat properly, with bread, knife and clean linen.','Ein weißes Tuch, ein gestreifter Krug, Wein im Glas mit Fuß. Der Mann ist kein Bettler. Er setzt sich ordentlich zu Tisch, mit Brot, Messer und sauberem Leinen.'],
      ['White with grey, pasty and dry.','Weiß mit Grau, pastos und trocken.'],['lead','ochre','umber']],
    ['c. 1585',[.4,.78,.7],'food',[b],
      ['What Bologna eats','Was Bologna isst'],
      ['White beans, spring onions, bread and a flat pie of chard: food without meat. Books of the time say that beans and onions suit peasants. Lords eat birds.','Weiße Bohnen, Frühlingszwiebeln, Brot und ein flacher Kuchen mit Mangold: Essen ohne Fleisch. Bücher der Zeit sagen, Bohnen und Zwiebeln seien für Bauern gut. Herren essen Vögel.'],
      ['Each bean gets one dab.','Jede Bohne bekommt einen Tupfer.'],['ochre','green','umber'],{detail:['The pie is thought to be an erbazzone, filled with chard or spinach. It is still baked in the region today.','Der Kuchen gilt als erbazzone, gefüllt mit Mangold oder Spinat. In der Gegend backt man ihn bis heute.']}],
    ['c. 1585',[.45,.28,.6],'face',[b],
      ['Do not disturb','Bitte nicht stören'],
      ['The straw hat has seen better days. Under it the eyes ask what we want here. No joke is made about the man, although such scenes were usually meant to be laughed at.','Der Strohhut hat bessere Tage gesehen. Darunter fragen die Augen, was wir hier wollen. Niemand macht sich über den Mann lustig, obwohl man über solche Szenen sonst lachen sollte.'],
      ['Quick, wet strokes around the eyes.','Schnelle, nasse Striche um die Augen.'],['tin','vermilion','ochre'],{detail:['The hand with the spoon is broad and brown, the forehead under the hat is light. That is how someone looks who works in the fields.','Die Hand mit dem Löffel ist breit und braun, die Stirn unter dem Hut hell. So sieht jemand aus, der auf dem Feld arbeitet.']}],
    ['1595','easel','last',[b,r],
      ['Gods for a cardinal','Götter für einen Kardinal'],
      ['In 1595 Cardinal Farnese calls him to Rome. On the ceiling of his palace he paints the loves of the gods. For years of work he gets a wretched sum. He falls ill with sorrow and dies in 1609.','1595 holt ihn Kardinal Farnese nach Rom. An die Decke seines Palastes malt er die Liebschaften der Götter. Für die jahrelange Arbeit bekommt er einen Hungerlohn. Er wird schwermütig und stirbt 1609.'],
      ['The drop on the spoon comes last.','Der Tropfen am Löffel kommt zuletzt.'],['lead'],{lines:[[b.at,r.at]]}],
    ['1679','room','rest',[r],
      ['Beside Raphael','Neben Raffael'],
      ['He is buried in the Pantheon, close to Raphael, as he had wished. The Bean Eater is recorded in Rome in 1679 with the Pallavicini and later with the Colonna, who show it to this day.','Er wird im Pantheon begraben, nahe bei Raffael, wie er es sich gewünscht hat. Der Bohnenesser ist 1679 in Rom bei den Pallavicini verzeichnet, später bei den Colonna, die ihn bis heute zeigen.'],
      ['Caravaggio came to Rome at the same time.','Zur selben Zeit kam Caravaggio nach Rom.'],[],{detail:['For a long time people thought the picture was by other painters from Bologna, among them Passerotti, who also painted shops and market women.','Lange schrieb man das Bild anderen Malern aus Bologna zu, etwa Passerotti, der ebenfalls Läden und Marktfrauen malte.'],note:guessed}]
  ],
  layers:{coat:work(.024,'ground','window','coat'),cloth:work(.02,'cloth','jug'),food:work(.013,'food','beans'),face:work(.013,'hat','face','spoon')}
})
