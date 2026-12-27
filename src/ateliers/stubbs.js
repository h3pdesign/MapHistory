// Stubbs paints Whistlejacket. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/stubbs.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const liverpool=place(-2.98,53.41,'Liverpool'),horkstow=place(-0.51,53.65,'Horkstow'),york=place(-1.08,53.96,'York'),wentworth=place(-1.42,53.48,'Wentworth'),london=place(-0.13,51.51,'London'),rome=place(12.48,41.9,'Rome','Rom')
export const stubbs=story('stubbs',{
  work:'stubbs-whistlejacket',outline,line:'#4a3826',
  artist:['George Stubbs','George Stubbs'],title:['Whistlejacket','Whistlejacket'],
  parts:['ground','tail','body','legs','head'],primed:['#d2c6a6','#beb08a'],under:[[44,30,18],[96,66,38],[152,116,72],[212,186,140]],
  details:{
    0:['Oil on canvas, 2.92 by 2.46 metres. It hangs in the National Gallery in London.','Öl auf Leinwand, 2,92 mal 2,46 Meter. Das Bild hängt in der National Gallery in London.'],
    1:['He was foaled in Northumberland in 1749, a grandson of the famous Godolphin Arabian. At York he beat a horse called Brutus by one length, for a stake of 2,000 guineas.','Er kam 1749 in Northumberland zur Welt, ein Enkel des berühmten Godolphin Arabian. In York schlug er um eine Länge den Hengst Brutus, und es ging um 2000 Guineen.'],
    2:['In 1772 Horace Walpole noted that George III was to have sat on it, until Rockingham went over to the opposition. No other source says so.','1772 notierte Horace Walpole, dass George III. darauf sitzen sollte, bis Rockingham zur Opposition ging. Keine andere Quelle sagt das.'],
    3:['No loom was wide enough. The canvas is sewn together from two pieces, with a seam 64 centimetres from the left edge.','Kein Webstuhl war breit genug. Die Leinwand ist aus zwei Stücken genäht, die Naht läuft 64 Zentimeter vom linken Rand.'],
    5:['Tiny splashes of grey-brown paint lie all over the ground. They come from Stubbs himself, who worked fast on this huge surface.','Über den ganzen Grund verteilt liegen winzige graubraune Farbspritzer. Sie stammen von Stubbs selbst, der auf dieser riesigen Fläche schnell arbeitete.']
  },
  chapters:[
    ['1756','room','ground',[liverpool,horkstow],
      ['Eighteen months with dead horses','Achtzehn Monate mit toten Pferden'],
      ['George Stubbs is the son of a leather worker in Liverpool. In 1756 he rents a lonely farmhouse at Horkstow. There he dissects horses for eighteen months and draws every muscle, layer by layer.','George Stubbs ist der Sohn eines Lederhandwerkers aus Liverpool. 1756 mietet er ein einsames Bauernhaus in Horkstow. Dort seziert er achtzehn Monate lang Pferde und zeichnet jeden Muskel, Schicht um Schicht.'],
      ['A canvas almost three metres high.','Eine Leinwand von fast drei Metern Höhe.'],['lead','ochre'],{lines:[[liverpool.at,horkstow.at]],note:['The painter is his own self-portrait with the brush in his hand. The oval was filled up at the corners and the easel added.','Der Maler ist sein eigenes Selbstbildnis mit dem Pinsel in der Hand. Das Oval ist in den Ecken ergänzt, ebenso die Staffelei.']}],
    ['1762',[.5,.5,1.05],'drawing',[york,wentworth],
      ['A winner with a bad temper','Ein Sieger mit schlechter Laune'],
      ['Whistlejacket is a chestnut stallion of Arabian blood, named after a cough medicine. In 1759 he wins a famous race at York. Then he goes to stud with the Marquess of Rockingham at Wentworth.','Whistlejacket ist ein fuchsfarbener Hengst mit arabischem Blut, benannt nach einem Hustenmittel. 1759 gewinnt er ein berühmtes Rennen in York. Danach steht er als Zuchthengst beim Marquess of Rockingham in Wentworth.'],
      ['He knows what lies under the skin before he draws the outline.','Er weiß, was unter der Haut liegt, bevor er den Umriss zieht.'],['black'],{lines:[[york.at,wentworth.at]]}],
    ['1762',[.35,.55,.8],'body',[wentworth],
      ['No meadow, no rider','Keine Wiese, kein Reiter'],
      ['Portraits of horses usually had a groom, a stable or a racecourse. Here is nothing. People later said a king was meant to sit on his back, but nothing proves it.','Zu Pferdebildnissen gehörten sonst ein Stallknecht, ein Stall oder eine Rennbahn. Hier ist nichts. Später hieß es, ein König sollte auf dem Rücken sitzen, doch dafür gibt es keinen Beleg.'],
      ['Around the horse stays the calm colour of the ground.','Um das Pferd bleibt die ruhige Farbe des Grundes.'],['redochre','ochre','umber']],
    ['1762',[.6,.72,.8],'legs',[wentworth,rome],
      ['Like a Roman statue','Wie eine römische Statue'],
      ['He rears up as in the old pictures of kings on horseback. Rockingham collected ancient sculpture from his journey to Italy. Now a horse has its monument, without a ruler.','Er steigt wie auf den alten Reiterbildern der Könige. Rockingham sammelte antike Skulpturen von seiner Italienreise. Nun hat ein Pferd sein Denkmal, ohne Herrscher.'],
      ['Two small shadows under the hooves are all the floor there is.','Zwei kleine Schatten unter den Hufen sind der ganze Boden.'],['umber','black'],{lines:[[rome.at,wentworth.at]]}],
    ['1762',[.72,.33,.5],'head',[wentworth],
      ['An eye full of fear','Ein Auge voller Unruhe'],
      ['Veins stand out on the head, the nostrils are wide. The eye rolls towards us. Stubbs gives the animal a character of its own, as others do with people.','Adern treten am Kopf hervor, die Nüstern sind weit. Das Auge rollt zu uns herüber. Stubbs gibt dem Tier ein eigenes Wesen, wie andere es bei Menschen tun.'],
      ['A white star, and one point of light in the eye.','Eine weiße Blesse und ein Lichtpunkt im Auge.'],['black','lead','redochre']],
    ['1762',[.15,.75,.5],'tail',[wentworth],
      ['The horse attacks the picture','Das Pferd greift das Bild an'],
      ['It is told that the stallion saw the canvas in the yard, took it for a rival and wanted to attack it. The painter had to drive him off with his palette and stick.','Man erzählt, der Hengst habe die Leinwand im Hof gesehen, für einen Rivalen gehalten und angreifen wollen. Der Maler musste ihn mit Palette und Malstock vertreiben.'],
      ['Long, light strokes for the tail, from red to white.','Lange, leichte Striche für den Schweif, von Rot bis Weiß.'],['lead','ochre']],
    ['1766','easel','last',[horkstow,london],
      ['A book for doctors and riders','Ein Buch für Ärzte und Reiter'],
      ['In 1766 The Anatomy of the Horse appears in London. No engraver wanted the job, so Stubbs cut all the plates himself. Later he paints a zebra, a rhinoceros and a kangaroo.','1766 erscheint in London Die Anatomie des Pferdes. Kein Stecher wollte den Auftrag, also stach Stubbs alle Platten selbst. Später malt er ein Zebra, ein Nashorn und ein Känguru.'],
      ['The coat gets its copper shine last.','Zuletzt bekommt das Fell seinen Kupferglanz.'],['ochre'],{lines:[[horkstow.at,london.at]]}],
    ['1997','room','rest',[wentworth,london],
      ['From the great house to the gallery','Vom Landsitz ins Museum'],
      ['For more than 200 years the picture stays with the heirs of the Marquess. In 1997 the National Gallery buys it. Since then he rears above the visitors, as large as life.','Über 200 Jahre bleibt das Bild bei den Erben des Marquess. 1997 kauft es die National Gallery. Seitdem steigt er dort über den Besuchern, so groß wie im Leben.'],
      ['Stubbs died in London in 1806, aged 81.','Stubbs starb 1806 in London, mit 81 Jahren.'],[],{lines:[[wentworth.at,london.at]],note:guessed}]
  ],
  layers:{body:work(.024,'ground','body#5a3018'),legs:work(.012,'legs'),head:work(.013,'head'),tail:work(.012,'tail')}
})
