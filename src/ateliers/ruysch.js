// Rachel Ruysch paints Flowers on a Marble Slab. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/ruysch.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const hague=place(4.3,52.08,'The Hague','Den Haag'),amsterdam=place(4.9,52.37,'Amsterdam'),dusseldorf=place(6.78,51.23,'Düsseldorf'),florence=place(11.26,43.77,'Florence','Florenz')
export const ruysch=story('ruysch',{
  work:'ruysch-flowers-on-a-marble-slab',outline,line:'#d2bc94',
  artist:['Rachel Ruysch','Rachel Ruysch'],title:['Flowers on a Marble Slab','Blumen auf einer Marmorplatte'],
  maps:['holland'],
  parts:['ground','slab','leaves','iris','poppies','white','roses'],primed:['#5c4a3a','#46382c'],under:[[24,22,20],[60,52,42],[116,98,76],[198,178,148]],
  details:{
    0:['Oil on canvas, 48.5 by 39.5 centimetres. It hangs in the Rijksmuseum in Amsterdam, bought in 1908 with the help of the Rembrandt Society.','Öl auf Leinwand, 48,5 mal 39,5 Zentimeter. Das Bild hängt im Rijksmuseum in Amsterdam, 1908 mit Hilfe des Rembrandt-Vereins gekauft.'],
    1:['Her father had a secret way of keeping bodies fresh for years. She and her sister are said to have dressed his displays with lace and flowers. In 1717 Tsar Peter the Great bought the collection.','Ihr Vater hatte ein Geheimnis, wie man Körper jahrelang frisch hält. Sie und ihre Schwester sollen die Stücke mit Spitze und Blumen geschmückt haben. 1717 kaufte Zar Peter der Große die Sammlung.'],
    2:['For moss and forest floor some painters pressed real plants or butterfly wings into the wet paint. Traces of this have been found in the circle of Ruysch, too.','Für Moos und Waldboden drückten manche Maler echte Pflanzen oder Schmetterlingsflügel in die nasse Farbe. Spuren davon fand man auch im Kreis von Ruysch.'],
    3:['More than ten kinds of flowers stand here, and many insects. Amsterdam’s botanical garden received plants from all over the world, and her father was its professor.','Mehr als zehn Blumenarten stehen hier, dazu viele Insekten. In den Botanischen Garten von Amsterdam kamen Pflanzen aus aller Welt, und ihr Vater war dort Professor.'],
    7:['In 2024 and 2025 Munich, Toledo in Ohio and Boston gave her the first large exhibition of her own, almost 300 years after her death.','2024 und 2025 widmeten ihr München, Toledo in Ohio und Boston die erste große Einzelausstellung, fast 300 Jahre nach ihrem Tod.']
  },
  chapters:[
    ['1664','room','ground',[hague,amsterdam],
      ['A house full of wonders','Ein Haus voller Wunder'],
      ['Rachel Ruysch is born in The Hague in 1664 and grows up in Amsterdam. Her father, a professor of anatomy and botany, fills five rooms with plants, shells and preserved animals. She learns to look closely.','Rachel Ruysch wird 1664 in Den Haag geboren und wächst in Amsterdam auf. Ihr Vater, Professor für Anatomie und Botanik, füllt fünf Räume mit Pflanzen, Muscheln und präparierten Tieren. Sie lernt, genau hinzusehen.'],
      ['A dark ground, for the flowers shall shine out of the shade.','Ein dunkler Grund, denn die Blumen sollen aus dem Schatten leuchten.'],['umber'],{lines:[[hague.at,amsterdam.at]],note:['The painter is her portrait by Godfried Schalcken. The easel was added.','Die Malerin ist ihr Bildnis von Godfried Schalcken. Die Staffelei ist ergänzt.'],near:95}],
    ['1679',[.5,.5,1.05],'drawing',[amsterdam],
      ['Apprentice at fifteen','Mit fünfzehn in der Lehre'],
      ['At fifteen she may learn with Willem van Aelst, a famous painter of flowers. That is rare for a girl. From him she takes the loose bouquet that leans to one side.','Mit fünfzehn darf sie bei Willem van Aelst lernen, einem berühmten Blumenmaler. Für ein Mädchen ist das selten. Von ihm hat sie den lockeren Strauß, der sich zur Seite neigt.'],
      ['A long curve runs from the iris down to the fallen rose.','Ein langer Bogen führt von der Iris bis zur gefallenen Rose.'],['chalk'],{near:95}],
    ['1716',[.5,.55,1],'leaves',[amsterdam],
      ['Leaves in the half-light','Blätter im Halbdunkel'],
      ['Curling leaves, thin stems and small blossoms make the space. Beetles, flies and butterflies hide between them. Everything will fade: that is the quiet lesson of such pictures.','Gerollte Blätter, dünne Stiele und kleine Blüten schaffen den Raum. Käfer, Fliegen und Schmetterlinge verstecken sich dazwischen. Alles wird vergehen: Das ist die stille Lehre solcher Bilder.'],
      ['The marble slab comes first, then the dark green.','Zuerst kommt die Marmorplatte, dann das dunkle Grün.'],['green','umber','black'],{near:95}],
    ['1716',[.38,.6,.6],'white',[amsterdam],
      ['Flowers that never met','Blumen, die sich nie trafen'],
      ['Spring and late summer bloom together here. No garden could offer that on one day. She paints from studies and, where she can, from the living flower.','Frühling und Spätsommer blühen hier zugleich. Kein Garten könnte das an einem Tag bieten. Sie malt nach Studien und, wo sie kann, nach der lebenden Blume.'],
      ['White petals take on the colours of their neighbours.','Weiße Blätter nehmen die Farben ihrer Nachbarn an.'],['lead','tin','green'],{near:95}],
    ['1716',[.5,.45,.6],'poppies',[amsterdam,dusseldorf],
      ['Painter to the Elector','Malerin des Kurfürsten'],
      ['In 1708 the Elector Palatine in Düsseldorf makes her his court painter. She may stay at home in Amsterdam and sends him pictures. She has ten children and never stops painting.','1708 ernennt der Kurfürst von der Pfalz in Düsseldorf sie zur Hofmalerin. Sie darf daheim in Amsterdam bleiben und schickt ihm Bilder. Sie hat zehn Kinder und hört nie auf zu malen.'],
      ['Vermilion under red lake makes the poppy burn.','Zinnober unter rotem Farblack lässt den Mohn brennen.'],['vermilion','lake','ochre'],{lines:[[amsterdam.at,dusseldorf.at]],near:95}],
    ['1716',[.58,.68,.5],'roses',[amsterdam,florence],
      ['A rose from a hundred petals','Eine Rose aus hundert Blättern'],
      ['The heavy pink rose was a new kind, bred in Holland. Her pictures cost more than many by Rembrandt did. The Elector gives some of them to the Medici in Florence.','Die schwere rosa Rose war eine neue, in Holland gezüchtete Sorte. Ihre Bilder kosteten mehr als viele von Rembrandt zu seiner Zeit. Der Kurfürst schenkt einige den Medici in Florenz.'],
      ['Glaze upon glaze, from the dark heart to the light edge.','Lasur über Lasur, vom dunklen Herzen zum hellen Rand.'],['lake','lead','vermilion'],{lines:[[dusseldorf.at,florence.at]],near:95}],
    ['1722','easel','last',[amsterdam],
      ['First prize','Der Hauptgewinn'],
      ['When the Elector dies in 1716, his payments end. In 1722 she and her husband Juriaen Pool, a portrait painter, win 75,000 guilders in the lottery. She paints on, though less.','Als der Kurfürst 1716 stirbt, enden seine Zahlungen. 1722 gewinnt sie mit ihrem Mann, dem Porträtmaler Juriaen Pool, 75.000 Gulden in der Lotterie. Sie malt weiter, wenn auch weniger.'],
      ['Dew, pollen and the legs of insects need the finest brush.','Tau, Blütenstaub und Insektenbeine brauchen den feinsten Pinsel.'],['lead','tin'],{near:95}],
    ['1750','room','rest',[amsterdam],
      ['Proud of her age','Stolz auf ihr Alter'],
      ['In 1747 she writes her age beside her name: 83. She dies in Amsterdam in 1750. Eleven poets had praised her in a book. This bouquet hangs in the Rijksmuseum.','1747 schreibt sie ihr Alter neben den Namen: 83. 1750 stirbt sie in Amsterdam. Elf Dichter hatten sie in einem Buch gerühmt. Dieser Strauß hängt im Rijksmuseum.'],
      ['About a hundred of her pictures are known today.','Rund hundert ihrer Bilder kennt man heute.'],[],{note:guessed,near:95}]
  ],
  layers:{leaves:work(.022,'ground','slab','leaves'),white:work(.012,'white'),poppies:work(.011,'poppies','iris'),roses:work(.011,'roses')}
})
