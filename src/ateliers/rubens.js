// Rubens paints the Honeysuckle Bower. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/rubens.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const antwerp=place(4.4,51.22,'Antwerp','Antwerpen'),mantua=place(10.79,45.16,'Mantua'),rome=place(12.48,41.9,'Rome','Rom'),dusseldorf=place(6.78,51.23,'Düsseldorf'),munich=place(11.58,48.14,'Munich','München')
export const rubens=story('rubens',{
  work:'rubens-the-honeysuckle-bower',outline,line:'#3a2a1e',
  artist:['Peter Paul Rubens','Peter Paul Rubens'],title:['The Honeysuckle Bower','Die Geißblattlaube'],
  parts:['ground','leaves','grass','peter','isabella','skirt','head','hands'],primed:['#cdb88e','#b39c70'],under:[[34,28,20],[80,64,42],[142,114,76],[208,180,136]],
  details:{
    0:['Oil on canvas, later glued onto wood, 178 by 136.5 centimetres. It hangs in the Alte Pinakothek in Munich.','Öl auf Leinwand, später auf Holz geklebt, 178 mal 136,5 Zentimeter. Das Bild hängt in der Alten Pinakothek in München.'],
    1:['The bride’s father, Jan Brant, was a friend of Rubens’ brother Philip and a lover of ancient books. Philip was married to a sister of Isabella’s mother.','Der Brautvater Jan Brant war ein Freund von Rubens’ Bruder Philipp und liebte antike Bücher. Philipp war mit einer Schwester von Isabellas Mutter verheiratet.'],
    2:['In German honeysuckle is called Jelängerjelieber: the longer, the dearer. The plant blooms in June, but the wedding was in October.','Im Deutschen heißt Geißblatt auch Jelängerjelieber, und das passt genau. Es blüht im Juni, die Hochzeit aber war im Oktober.'],
    5:['A year earlier such a couple would have been painted on two panels, each alone. Rubens puts them into one picture, in the open air and full length, as was done for princes.','Ehepaare malte man sonst meist auf zwei Tafeln, jeden für sich. Rubens setzt sie in ein Bild, ins Freie und in ganzer Figur wie Fürsten.'],
    6:['In 1630, aged 53, he marries again: Hélène Fourment, sixteen. He paints her many times, but never again himself as young and open as here.','1630, mit 53, heiratet er wieder: Hélène Fourment, sechzehn. Er malt sie oft, sich selbst aber nie wieder so jung und offen wie hier.']
  },
  chapters:[
    ['1608','room','ground',[antwerp,mantua,rome],
      ['Home from Italy','Heim aus Italien'],
      ['Peter Paul Rubens is born in Siegen in 1577 and grows up in Antwerp. For eight years he works in Italy, mostly for the Duke of Mantua. In 1608 his mother falls ill. He rides home, but comes too late.','Peter Paul Rubens wird 1577 in Siegen geboren und wächst in Antwerpen auf. Acht Jahre arbeitet er in Italien, meist für den Herzog von Mantua. 1608 wird seine Mutter krank. Er reitet heim, doch er kommt zu spät.'],
      ['A light, warm ground lets the later colours glow.','Ein heller, warmer Grund lässt die späteren Farben glühen.'],['ochre','chalk'],{lines:[[antwerp.at,mantua.at],[mantua.at,rome.at]],note:['The painter is his self-portrait of 1623. The easel was added.','Der Maler ist sein Selbstbildnis von 1623. Die Staffelei ist ergänzt.']}],
    ['1609',[.5,.5,1.05],'drawing',[antwerp],
      ['A wedding in October','Eine Hochzeit im Oktober'],
      ['On 3 October 1609 he marries Isabella Brant, eighteen years old, the daughter of a learned city clerk. He is 32. The picture was probably a present for her father.','Am 3. Oktober 1609 heiratet er die achtzehnjährige Isabella Brant, Tochter eines gelehrten Stadtschreibers. Er ist 32. Das Bild war wohl ein Geschenk für ihren Vater.'],
      ['Two people almost as large as life, in one easy curve.','Zwei Menschen fast in Lebensgröße, in einem leichten Bogen.'],['black']],
    ['1609',[.5,.35,1.05],'bower',[antwerp],
      ['Honeysuckle for faithful love','Geißblatt für treue Liebe'],
      ['They sit under honeysuckle, which clings to its support and stands for lasting love. Such gardens of love were well known from old pictures and tapestries.','Sie sitzen unter Geißblatt, das sich an seine Stütze klammert und für dauernde Liebe steht. Solche Liebesgärten kannte man von alten Bildern und Teppichen.'],
      ['The leaves are painted loosely, from dark to light.','Die Blätter sind locker gemalt, vom Dunklen ins Helle.'],['green','umber','tin']],
    ['1609',[.3,.35,.75],'peter',[antwerp],
      ['A gentleman, not a craftsman','Ein Herr, kein Handwerker'],
      ['Rubens shows no brush and no palette. He wears a sword, and his legs are crossed at ease. In the same year he becomes court painter to the Archdukes and may stay in Antwerp, free of tax.','Rubens zeigt weder Pinsel noch Palette. Er trägt einen Degen und hat lässig die Beine gekreuzt. Im selben Jahr wird er Hofmaler der Erzherzöge und darf steuerfrei in Antwerpen bleiben.'],
      ['Brown silk that shimmers in gold.','Braune Seide, die golden schimmert.'],['umber','ochre','black']],
    ['1609',[.68,.45,.85],'isabella',[antwerp],
      ['Isabella in wine red','Isabella in Weinrot'],
      ['She sits lower, on the ground, in a tall straw hat and a huge ruff. The bodice is stitched with gold flowers. The wide silk skirt fills the whole foreground.','Sie sitzt tiefer, auf dem Boden, mit hohem Strohhut und riesiger Halskrause. Das Mieder ist mit goldenen Blumen bestickt. Der weite Seidenrock füllt den ganzen Vordergrund.'],
      ['Red lake in thin coats makes the silk deep.','Roter Farblack in dünnen Schichten macht die Seide tief.'],['lake','lead','tin']],
    ['1609',[.42,.42,.36],'hands',[antwerp],
      ['The heart of the picture','Das Herz des Bildes'],
      ['Her right hand lies on his. The Romans joined right hands at a wedding as a sign of faith. Rubens, who reads Latin every day, puts them near the middle.','Ihre rechte Hand liegt auf seiner. Bei den Römern reichte man sich zur Hochzeit die Rechte als Zeichen der Treue. Rubens, der täglich Latein liest, setzt sie nahe an die Mitte.'],
      ['Blue-grey half tones make the skin look alive.','Blaugraue Halbtöne lassen die Haut lebendig wirken.'],['lead','vermilion','azurite']],
    ['1626','easel','last',[antwerp],
      ['Seventeen years','Siebzehn Jahre'],
      ['They have three children, and Rubens becomes the most sought-after painter in Europe. In 1626 Isabella dies, perhaps of the plague. He writes that he has lost a truly good companion.','Sie bekommen drei Kinder, und Rubens wird der gefragteste Maler Europas. 1626 stirbt Isabella, vielleicht an der Pest. Er schreibt, er habe eine wirklich gute Gefährtin verloren.'],
      ['A few lights on lace, buttons and bracelet.','Ein paar Lichter auf Spitze, Knöpfen und Armband.'],['lead']],
    ['1806','room','rest',[antwerp,dusseldorf,munich],
      ['By way of Düsseldorf to Munich','Über Düsseldorf nach München'],
      ['The Elector Palatine in Düsseldorf collects Rubens like nobody else. In 1806 his gallery is taken to Munich for fear of the French. So the young couple sits in the Alte Pinakothek today.','Der Kurfürst von der Pfalz in Düsseldorf sammelt Rubens wie kein anderer. 1806 bringt man seine Galerie aus Furcht vor den Franzosen nach München. So sitzt das junge Paar heute in der Alten Pinakothek.'],
      ['He painted hundreds of great works, but few so quiet.','Er malte Hunderte großer Werke, aber wenige so stille.'],[],{lines:[[antwerp.at,dusseldorf.at],[dusseldorf.at,munich.at]],note:guessed}]
  ],
  layers:{bower:work(.028,'ground','leaves','grass'),peter:work(.015,'peter'),isabella:work(.015,'isabella','skirt','head'),hands:work(.008,'hands')}
})
