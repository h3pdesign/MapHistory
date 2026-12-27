// Botticelli paints Primavera. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/botticelli.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const florence=place(11.26,43.77,'Florence','Florenz'),rome=place(12.48,41.9,'Rome','Rom'),castello=place(11.23,43.82,'Castello'),cyprus=place(32.42,34.76,'Paphos, Cyprus','Paphos, Zypern')
export const botticelli=story('botticelli',{
  work:'botticelli-primavera',outline,line:'#2e2a24',
  artist:['Sandro Botticelli','Sandro Botticelli'],title:['Primavera','Primavera'],
  parts:['ground','meadow','trees','zephyr','mercury','graces','flora','chloris','venus','cupid'],primed:['#e6dcc2','#cfc2a0'],under:[[26,30,24],[66,70,50],[134,120,86],[214,196,156]],
  details:{
    0:['Tempera with some oil on boards of poplar, 2.07 by 3.19 metres. The figures are almost life-size. It hangs in the Uffizi in Florence.','Tempera mit etwas Öl auf Pappelbrettern, 2,07 mal 3,19 Meter. Die Figuren sind fast lebensgroß. Das Bild hängt in den Uffizien in Florenz.'],
    1:['In the house in Via Larga it hung above a lettuccio, a wooden seat with a high back. So one looked up at it, and the meadow lay at the height of the eyes.','Im Haus an der Via Larga hing es über einem Lettuccio, einer Holzbank mit hoher Lehne. Man sah also zu ihm auf, und die Wiese lag in Augenhöhe.'],
    2:['The botanist Guido Moggi counted them in 1984: about 500 plants in all, among them 55 daisies and 46 violets. The orange trees carry flowers and fruit at once.','Der Botaniker Guido Moggi zählte 1984 nach: insgesamt etwa 500 Pflanzen, darunter 55 Gänseblümchen und 46 Veilchen. Die Orangenbäume tragen zugleich Blüten und Früchte.'],
    4:['One reads the picture from right to left: wind, bloom, love, dance, clear sky. Some see in it the months of spring, from March with its storms to May with Mercury.','Man liest das Bild von rechts nach links: Wind, Blüte, Liebe, Tanz, klarer Himmel. Manche sehen darin die Frühlingsmonate, vom stürmischen März bis zum Mai mit Merkur.'],
    7:['Part of the dark green was once lighter, for the green pigment has browned with age. The name Primavera was never Botticelli’s own.','Ein Teil des dunklen Grüns war früher heller, denn das grüne Pigment ist mit der Zeit braun geworden. Der Name Primavera stammt nicht von Botticelli.']
  },
  chapters:[
    ['c. 1445','room','ground',[florence],
      ['A tanner’s son','Der Sohn eines Gerbers'],
      ['Sandro Botticelli is born in Florence around 1445, the son of a tanner. He learns with the friar Filippo Lippi. By 1470 he has his own workshop, and the Medici family likes his work.','Sandro Botticelli wird um 1445 in Florenz geboren, als Sohn eines Gerbers. Er lernt bei dem Mönch Filippo Lippi. 1470 hat er eine eigene Werkstatt, und die Familie Medici schätzt seine Arbeit.'],
      ['Wooden panels joined to a surface of more than three metres.','Holztafeln, zusammengefügt auf über drei Meter Breite.'],['chalk'],{note:['The painter looks out of his Adoration of the Magi, where he probably painted himself around 1475. The easel was added.','Der Maler schaut aus seiner Anbetung der Könige, wo er sich um 1475 wohl selbst gemalt hat. Die Staffelei ist ergänzt.']}],
    ['c. 1480',[.5,.5,1.1],'drawing',[florence],
      ['For a young Medici','Für einen jungen Medici'],
      ['The picture hangs in the town house of Lorenzo di Pierfrancesco de’ Medici, a cousin of Lorenzo the Magnificent. Perhaps it was made for his wedding in 1482. No document tells us for sure.','Das Bild hängt im Stadthaus von Lorenzo di Pierfrancesco de’ Medici, einem Vetter Lorenzos des Prächtigen. Vielleicht entstand es zu seiner Hochzeit 1482. Kein Dokument sagt es sicher.'],
      ['Nine figures in a row, drawn as if they were dancing.','Neun Figuren in einer Reihe, gezeichnet wie im Tanz.'],['black']],
    ['c. 1480',[.5,.4,1.1],'garden',[florence],
      ['A meadow of 138 flowers','Eine Wiese mit 138 Blumen'],
      ['Botanists could name 138 of the flowering plants, of 28 kinds. Most flower around Florence in spring. The oranges stand for the Medici family.','Botaniker konnten 138 der blühenden Pflanzen bestimmen, aus 28 Arten. Die meisten blühen im Frühling rund um Florenz. Die Orangen stehen für die Familie Medici.'],
      ['The dark wood comes first. Flowers and fruit are set on it one by one.','Zuerst kommt der dunkle Wald. Blumen und Früchte werden einzeln daraufgesetzt.'],['malachite','black','tin']],
    ['c. 1480',[.74,.52,.8],'spring',[florence],
      ['The wind and the nymph','Der Wind und die Nymphe'],
      ['From the right blows Zephyr, the west wind, and seizes the nymph Chloris. Flowers fall from her mouth. She becomes Flora, who walks beside her and strews roses. So the poet Ovid tells it.','Von rechts stürmt Zephyr, der Westwind, und greift nach der Nymphe Chloris. Blumen fallen aus ihrem Mund. Sie wird zu Flora, die neben ihr geht und Rosen streut. So erzählt es der Dichter Ovid.'],
      ['Egg makes the paint dry fast, so he draws with a fine brush, line by line.','Ei lässt die Farbe schnell trocknen, also zeichnet er mit feinem Pinsel, Linie für Linie.'],['azurite','lead','vermilion']],
    ['c. 1480',[.24,.52,.8],'graces',[florence],
      ['Three Graces and Mercury','Drei Grazien und Merkur'],
      ['Three Graces dance in a ring in thin veils. Beside them Mercury drives away the last clouds with his staff. Above them Cupid takes aim, blindfolded.','Drei Grazien tanzen im Kreis in dünnen Schleiern. Neben ihnen vertreibt Merkur mit seinem Stab die letzten Wolken. Über ihnen zielt Amor mit verbundenen Augen.'],
      ['Veils are only a few white lines over the skin.','Schleier sind nur ein paar weiße Linien über der Haut.'],['lead','ochre','lake']],
    ['c. 1480',[.5,.4,.62],'venus',[florence,cyprus],
      ['Venus in her garden','Venus in ihrem Garten'],
      ['In the middle stands Venus, a little further back than the rest. Behind her the myrtle, her plant, forms an arch. The goddess of love came ashore on Cyprus, the Greeks said.','In der Mitte steht Venus, etwas weiter hinten als die anderen. Hinter ihr bildet die Myrte, ihre Pflanze, einen Bogen. Die Göttin der Liebe stieg in Zypern an Land, sagten die Griechen.'],
      ['A red cloak marks the centre.','Ein roter Mantel betont die Mitte.'],['vermilion','lake','lead'],{lines:[[cyprus.at,florence.at]]}],
    ['1481','easel','last',[florence,rome],
      ['To Rome and back','Nach Rom und zurück'],
      ['In 1481 the Pope calls Botticelli to Rome to paint walls of the Sistine Chapel. Back in Florence he hears the sermons of Savonarola, and his pictures become stern. He dies in 1510, out of fashion.','1481 ruft der Papst Botticelli nach Rom, wo er Wände der Sixtinischen Kapelle malt. Zurück in Florenz hört er die Predigten Savonarolas, und seine Bilder werden streng. 1510 stirbt er, aus der Mode gekommen.'],
      ['Gold touches for the hair and the arrow.','Goldene Tupfer für das Haar und den Pfeil.'],['tin'],{lines:[[florence.at,rome.at]]}],
    ['1919','room','rest',[castello,florence],
      ['Found again after 300 years','Nach 300 Jahren wiederentdeckt'],
      ['Around 1550 Giorgio Vasari sees the picture in the Medici villa of Castello and gives it its name. Then it is forgotten. Only the 19th century loves Botticelli again. Since 1919 it hangs in the Uffizi.','Um 1550 sieht Giorgio Vasari das Bild in der Medici-Villa Castello und gibt ihm seinen Namen. Dann wird es vergessen. Erst das 19. Jahrhundert liebt Botticelli wieder. Seit 1919 hängt es in den Uffizien.'],
      ['Cleaning in 1982 brought the flowers back to light.','Die Reinigung von 1982 brachte die Blumen wieder ans Licht.'],[],{lines:[[castello.at,florence.at]],note:guessed}]
  ],
  layers:{garden:work(.03,'ground','meadow','trees'),spring:work(.014,'zephyr','chloris','flora'),graces:work(.013,'graces','mercury','cupid'),venus:work(.011,'venus')}
})
