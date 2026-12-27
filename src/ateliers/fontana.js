// Lavinia Fontana paints Antonietta Gonsalvus. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/fontana.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const b=place(11.34,44.49,'Bologna'),t=place(-16.6,28.3,'Tenerife','Teneriffa'),p=place(2.35,48.86,'Paris'),m=place(10.33,44.8,'Parma'),r=place(12.48,41.9,'Rome','Rom'),o=place(1.33,47.59,'Blois')
export const fontana=story('fontana',{
  work:'fontana-antonietta-gonsalvus',outline,line:'#3a2c20',
  artist:['Lavinia Fontana','Lavinia Fontana'],title:['Antonietta Gonsalvus','Antonietta Gonsalvus'],
  parts:['ground','dress','sleeve','collar','hair','face','flowers','letter','hands'],primed:['#9a7350','#856445'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1552','room','ground',[b],
      ['The painter feeds the family','Die Malerin ernährt die Familie'],
      ['Lavinia Fontana learns from her father in Bologna. When she marries in 1577, the contract says that she goes on painting. Her husband helps with frames and clothes, and she bears eleven children.','Lavinia Fontana lernt bei ihrem Vater in Bologna. Als sie 1577 heiratet, steht im Vertrag, dass sie weiter malt. Ihr Mann hilft bei Rahmen und Gewändern, und sie bekommt elf Kinder.'],
      ['Brown ground on a small canvas.','Brauner Grund auf einer kleinen Leinwand.'],['umber','lead'],{detail:['Oil on canvas, 57 × 46 cm, Château de Blois. The picture is hardly larger than a newspaper page, as is right for a child.','Öl auf Leinwand, 57 × 46 cm, Schloss Blois. Das Bild ist kaum größer als eine Zeitungsseite, passend für ein Kind.'],note:['The painter is a portrait from her circle that is held to show her. The easel was added.','Die Malerin ist ein Bildnis aus ihrem Umkreis, das sie zeigen soll. Die Staffelei ist ergänzt.']}],
    ['1547',[.5,.45,1],'drawing',[t,p,m],
      ['The man from Tenerife','Der Mann aus Teneriffa'],
      ['Her father Pedro came from Tenerife as a boy, his face covered with hair. He was given to the king of France like an animal. Henry II had him taught Latin and good manners.','Der Vater Pedro kam als Junge aus Teneriffa, das Gesicht von Haar bedeckt. Man schenkte ihn dem König von Frankreich wie ein Tier. Heinrich II. ließ ihn Latein und gute Sitten lernen.'],
      ['A quick outline, a child does not sit still.','Ein schneller Umriss, ein Kind sitzt nicht still.'],['black'],{lines:[[t.at,p.at],[p.at,m.at]],detail:['Pedro Gonzalez married a woman without the condition, and several of their children inherited it. Doctors call it hypertrichosis. It is extremely rare and does no harm to health.','Pedro Gonzalez heiratete eine Frau ohne diese Besonderheit, mehrere Kinder erbten sie. Ärzte nennen sie Hypertrichose. Sie ist äußerst selten und schadet der Gesundheit nicht.']}],
    ['c. 1595',[.45,.78,.8],'dress',[b,m],
      ['A dress of the court','Ein Kleid vom Hof'],
      ['Fontana is famous for cloth and jewels. She gives the girl what she gives every noble lady: brocade, a fine ruff and time. Nobody can see a wild creature here.','Fontana ist berühmt für Stoffe und Schmuck. Sie gibt dem Mädchen, was sie jeder Dame gibt: Brokat, eine feine Krause und Zeit. Niemand kann hier ein wildes Wesen sehen.'],
      ['Small flowers of colour on the brocade.','Kleine Farbblumen auf dem Brokat.'],['tin','ochre','lead']],
    ['c. 1595',[.5,.28,.65],'hair',[b],
      ['Hair like fur','Haar wie Fell'],
      ['She paints the hair softly and follows its direction over brow and cheeks. In it sits a wreath of small flowers. In Bologna the scholar Aldrovandi examines the family and has the girl drawn.','Sie malt das Haar weich und folgt seiner Richtung über Stirn und Wangen. Darin sitzt ein Kranz aus kleinen Blüten. In Bologna untersucht der Gelehrte Aldrovandi die Familie und lässt das Mädchen zeichnen.'],
      ['Fine strokes in warm brown.','Feine Striche in warmem Braun.'],['umber','ochre','lead'],{detail:['Aldrovandi’s book of 1642 shows the family among monsters. Fontana’s picture shows the same girl among people. The two stand for two ways to look at whoever is different.','Aldrovandis Buch von 1642 zeigt die Familie unter den Monstern. Fontanas Bild zeigt dasselbe Mädchen unter den Menschen. Beide stehen für zwei Arten, auf Fremdes zu blicken.']}],
    ['c. 1595',[.5,.37,.4],'face',[b],
      ['The look of a child','Der Blick eines Kindes'],
      ['Antonietta, called Tognina, is about seven or eight. She looks out calmly, almost with a smile. Take away the hair, and she is simply a girl who has her portrait painted.','Antonietta, genannt Tognina, ist etwa sieben oder acht. Sie blickt ruhig, fast lächelnd. Denkt man sich das Haar weg, ist sie einfach ein Mädchen, das porträtiert wird.'],
      ['Two bright points in dark eyes.','Zwei helle Punkte in dunklen Augen.'],['lead','vermilion','umber']],
    ['c. 1595',[.75,.8,.5],'letter',[b,m],
      ['She tells it herself','Sie erzählt es selbst'],
      ['On the sheet stands her story: from the Canary Islands my father Don Pietro was brought to King Henry of France, from there he came to the duke of Parma. I, Antonietta, now live with the marchesa of Soragna.','Auf dem Blatt steht ihre Geschichte: Von den Kanarischen Inseln kam mein Vater Don Pietro zu König Heinrich von Frankreich, von dort zum Herzog von Parma. Ich, Antonietta, lebe nun bei der Marchesa von Soragna.'],
      ['Real writing in thin brown lines.','Echte Schrift in dünnen braunen Linien.'],['lead','ochre','black'],{detail:['The sheet says “I”. In a time that gave such children away as presents, the painter lets the girl speak in her own name.','Auf dem Blatt steht „ich“. In einer Zeit, die solche Kinder verschenkte, lässt die Malerin das Mädchen im eigenen Namen sprechen.']}],
    ['1604','easel','last',[b,r],
      ['To Rome','Nach Rom'],
      ['Soon after 1600 Fontana moves to Rome and paints for popes and envoys. In 1611 a medal is struck in her honour. She dies in 1614, one of the first women to live from large commissions.','Bald nach 1600 zieht Fontana nach Rom und malt für Päpste und Gesandte. 1611 prägt man eine Medaille zu ihren Ehren. Sie stirbt 1614, als eine der ersten Frauen, die von großen Aufträgen lebten.'],
      ['Light on collar and paper.','Licht auf Kragen und Papier.'],['lead'],{lines:[[b.at,r.at]]}],
    ['2023','room','rest',[b,o],
      ['A second portrait','Ein zweites Bildnis'],
      ['What became of Antonietta nobody knows. Her portrait is in the castle of Blois today, once a home of French kings. In 2023 a second version came to light.','Was aus Antonietta wurde, weiß niemand. Ihr Bildnis hängt heute im Schloss Blois, einst ein Sitz der französischen Könige. 2023 tauchte eine zweite Fassung auf.'],
      ['Some link the family with the tale of Beauty and the Beast.','Manche verbinden die Familie mit dem Märchen von der Schönen und dem Biest.'],[],{note:guessed}]
  ],
  layers:{dress:work(.018,'ground','dress','sleeve','collar'),hair:work(.012,'hair','flowers'),face:work(.01,'face'),letter:work(.011,'letter','hands')}
})
