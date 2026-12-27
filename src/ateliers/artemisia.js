// Artemisia Gentileschi paints herself as the Allegory of Painting. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/artemisia.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const rome=place(12.48,41.9,'Rome','Rom'),florence=place(11.26,43.77,'Florence','Florenz'),venice=place(12.34,45.44,'Venice','Venedig'),naples=place(14.27,40.85,'Naples','Neapel'),london=place(-.13,51.51,'London')
export const artemisia=story('artemisia',{
  work:'artemisia-self-portrait-as-the-allegory-of-painting',outline,line:'#e2cfa8',
  artist:['Artemisia Gentileschi','Artemisia Gentileschi'],title:['Self-Portrait as the Allegory of Painting','Selbstbildnis als Allegorie der Malerei'],
  parts:['ground','skin','hair','sleeve','lace','bodice','table'],primed:['#7a5c3e','#5f452d'],under:[[26,19,14],[70,51,35],[134,106,76],[214,188,150]],
  details:{
    0:['Oil on canvas, 98.6 by 75.2 centimetres. It belongs to the Royal Collection in Britain.','Öl auf Leinwand, 98,6 mal 75,2 Zentimeter. Das Bild gehört der britischen Königlichen Sammlung.'],
    2:['She learned to read and write only as a grown woman in Florence. Letters by her found in 2011 show a clever business woman, who was often in debt.','Lesen und Schreiben lernte sie erst als Erwachsene in Florenz. 2011 gefundene Briefe zeigen eine kluge Geschäftsfrau, die oft Schulden hatte.'],
    3:['The silk changes from green to violet. For the handbook such cloth stood for the many colours a painter commands.','Die Seide wechselt von Grün zu Violett. Im Handbuch steht ein solcher Stoff für die vielen Farben, über die ein Maler gebietet.'],
    4:['She leans on a stone for grinding colours. Paint did not come in tubes. Every morning a helper rubbed powder and oil together on such a slab.','Sie stützt sich auf einen Reibstein. Farbe kam nicht aus der Tube. Jeden Morgen rieb ein Gehilfe auf so einer Platte Pulver und Öl zusammen.'],
    6:['Below the palette stand the letters A.G.F.: Artemisia Gentileschi made this. In 2023 another picture from her time in London, Susanna, was recognised in the King’s stores.','Unter der Palette stehen die Buchstaben A.G.F.: Artemisia Gentileschi hat es gemacht. 2023 erkannte man im Lager des Königs ein weiteres Bild aus ihrer Londoner Zeit, eine Susanna.']
  },
  chapters:[
    ['1593','room','ground',[rome],
      ['Trained by her father','Beim Vater gelernt'],
      ['Artemisia Gentileschi is born in Rome in 1593. Her father Orazio, a painter in the manner of Caravaggio, teaches her and is proud of her. At seventeen she signs her first great picture.','Artemisia Gentileschi wird 1593 in Rom geboren. Ihr Vater Orazio malt in der Art Caravaggios, unterrichtet sie und ist stolz auf sie. Mit siebzehn signiert sie ihr erstes großes Bild.'],
      ['The brown ground will stay visible in the finished work.','Der braune Grund wird im fertigen Bild sichtbar bleiben.'],['umber'],
      {note:['The studio is this very painting. A canvas was set before her, and on it the picture grows a second time.','Das Atelier ist dieses Gemälde selbst. Vor sie wurde eine Leinwand gesetzt, auf der das Bild ein zweites Mal entsteht.']}],
    ['1612',[.5,.5,1.12],'drawing',[rome,florence],
      ['The trial','Der Prozess'],
      ['The painter Agostino Tassi rapes her in 1611. Her father takes him to court. She is questioned under torture and does not waver, and Tassi is convicted. In 1612 she marries and moves to Florence.','1611 vergewaltigt sie der Maler Agostino Tassi. Ihr Vater bringt ihn vor Gericht. Sie wird unter Folter befragt und bleibt bei ihrer Aussage, und Tassi wird verurteilt. 1612 heiratet sie und zieht nach Florenz.'],
      ['To see herself from the side she probably needs two mirrors.','Um sich von der Seite zu sehen, braucht sie wohl zwei Spiegel.'],['lead'],{lines:[[rome.at,florence.at]]}],
    ['1616',[.55,.3,.95],'ground2',[florence,rome,venice],
      ['First woman in the Academy','Die erste Frau in der Akademie'],
      ['In Florence the Medici and Galileo think highly of her. In 1616 she is the first woman to join the Academy of Design. Later she works in Rome and Venice and raises her daughter to be a painter too.','In Florenz schätzen sie die Medici und Galilei. 1616 wird sie als erste Frau in die Akademie der Zeichenkunst aufgenommen. Später arbeitet sie in Rom und Venedig und erzieht auch ihre Tochter zur Malerin.'],
      ['Behind her there is hardly more than the thinly covered ground.','Hinter ihr ist kaum mehr als der dünn übermalte Grund.'],['umber','ochre'],{lines:[[florence.at,rome.at],[rome.at,venice.at]]}],
    ['1638',[.68,.65,.75],'sleeve',[naples,london],
      ['To London, to the King','Nach London zum König'],
      ['She has lived in Naples since about 1630. King Charles I of England calls her to London, where her old father works for him. She arrives around 1638, and he dies the next year.','Seit etwa 1630 lebt sie in Neapel. König Karl I. von England ruft sie nach London, wo ihr alter Vater für ihn arbeitet. Um 1638 kommt sie an, im Jahr darauf stirbt er.'],
      ['Green silk shimmers, and under the arm the bare ground serves as shadow.','Grüne Seide schillert, und unter dem Arm dient der nackte Grund als Schatten.'],['green','lead','umber'],{lines:[[naples.at,london.at]]}],
    ['c. 1639',[.45,.3,.7],'skin',[london],
      ['A woman at work','Eine Frau bei der Arbeit'],
      ['She does not look at us. She leans round the canvas, her arm raised, all attention on the work. No one had shown himself painting from such a bold angle.','Sie sieht uns nicht an. Sie beugt sich um die Leinwand, den Arm erhoben, ganz bei der Arbeit. In so kühnem Winkel hatte sich noch niemand beim Malen gezeigt.'],
      ['Light falls on forehead, hand and breast, the rest sinks into brown.','Licht fällt auf Stirn, Hand und Brust, der Rest versinkt im Braun.'],['lead','vermilion','earths']],
    ['c. 1639',[.55,.38,.6],'signs',[london],
      ['A mask on a chain','Eine Maske an der Kette'],
      ['A handbook of symbols describes Painting as a beautiful woman with untidy black hair and a gold chain with a mask. It also gives her a cloth over the mouth, for painting is silent. Artemisia leaves the gag out.','Ein Handbuch der Sinnbilder beschreibt die Malerei als schöne Frau mit wirrem schwarzem Haar und einer Goldkette mit Maske. Auch ein Tuch vor dem Mund gehört dazu, denn Malerei ist stumm. Den Knebel lässt Artemisia weg.'],
      ['Loose strands of hair and a chain of small yellow dots.','Lose Haarsträhnen und eine Kette aus kleinen gelben Tupfern.'],['black','tin','ochre']],
    ['c. 1639','easel','last',[london],
      ['Something no man could do','Was kein Mann konnte'],
      ['Painting was always shown as a woman. Every male painter had to stand beside her. Artemisia can be both in one, the artist and the art. She signs with her initials on the table.','Die Malerei wurde immer als Frau dargestellt. Jeder Maler musste neben ihr stehen. Artemisia kann beides in einem sein, die Künstlerin und die Kunst. Sie signiert mit ihren Initialen auf dem Tisch.'],
      ['The palette in her left hand is touched in at the end.','Die Palette in der linken Hand kommt zum Schluss.'],['lead','lake']],
    ['1651','room','rest',[london,naples],
      ['Twenty pounds','Zwanzig Pfund'],
      ['After the King’s execution his collection is sold. In 1651 the picture goes for 20 pounds, and Charles II gets it back. Artemisia has long returned to Naples, where she dies after 1654. It still belongs to the Royal Collection.','Nach der Hinrichtung des Königs wird seine Sammlung verkauft. 1651 geht das Bild für 20 Pfund weg, Karl II. holt es zurück. Artemisia ist längst wieder in Neapel, wo sie nach 1654 stirbt. Das Bild gehört bis heute der königlichen Sammlung.'],
      ['She wrote to a patron: I will show you what a woman can do.','Einem Auftraggeber schrieb sie: Ich werde zeigen, was eine Frau kann.'],[],{lines:[[london.at,naples.at]],note:guessed}]
  ],
  layers:{ground2:work(.036,'ground'),sleeve:work(.024,'sleeve','table'),skin:work(.016,'skin','bodice'),signs:work(.012,'hair','lace')}
})
