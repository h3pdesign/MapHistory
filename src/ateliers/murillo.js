// Bartolomé Esteban Murillo paints Grape and Melon Eaters. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/murillo.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const s=place(-5.99,37.39,'Seville','Sevilla'),c=place(-6.29,36.53,'Cádiz'),a=place(4.4,51.22,'Antwerp','Antwerpen'),m=place(11.57,48.14,'Munich','München')
export const murillo=story('murillo',{
  work:'murillo-grape-and-melon-eaters',outline,line:'#3a2c20',
  artist:['Bartolomé Esteban Murillo','Bartolomé Esteban Murillo'],title:['Grape and Melon Eaters','Trauben- und Melonenesser'],
  parts:['ground','wall','floor','basket','left','shirt','right','melon','grapes'],primed:['#7a5236','#6a472e'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1617','room','ground',[s],
      ['The fourteenth child','Das vierzehnte Kind'],
      ['Murillo is the youngest of fourteen children of a barber in Seville. At about ten he has lost both parents. He learns to paint and is said to have sold pictures at the fair, by the yard.','Murillo ist das jüngste von vierzehn Kindern eines Barbiers in Sevilla. Mit etwa zehn hat er beide Eltern verloren. Er lernt malen und soll Bilder auf dem Jahrmarkt verkauft haben, nach der Elle.'],
      ['Reddish brown earth of Seville.','Rotbraune Erde aus Sevilla.'],['redochre','umber'],{detail:['Oil on canvas, about 146 × 104 cm, Alte Pinakothek, Munich. The boys are nearly life-size, a scale until then kept for saints and kings.','Öl auf Leinwand, etwa 146 × 104 cm, Alte Pinakothek, München. Die Jungen sind fast lebensgroß, ein Maß, das sonst Heiligen und Königen zustand.'],note:['The painter is after his self-portrait. The easel was added.','Der Maler ist nach seinem Selbstbildnis. Die Staffelei ist ergänzt.']}],
    ['c. 1646',[.5,.55,1.05],'drawing',[s],
      ['Boys from the street','Jungen von der Straße'],
      ['Seville is rich from the silver of America and full of beggars. Orphans live from odd jobs and theft. Murillo knows these faces and draws two of them.','Sevilla ist reich vom Silber Amerikas und voller Bettler. Waisen leben von kleinen Diensten und Diebstahl. Murillo kennt diese Gesichter und zeichnet zwei von ihnen.'],
      ['Light lines on the dark ground.','Helle Linien auf dunklem Grund.'],['lead']],
    ['c. 1646',[.6,.4,1],'wall',[s],
      ['A corner of the city','Ein Winkel der Stadt'],
      ['A ruined wall and the bare floor are all they have. The light comes sharply from the left, as with Caravaggio, whose manner came to Spain through Naples.','Eine verfallene Mauer und der nackte Boden, mehr haben sie nicht. Das Licht fällt scharf von links wie bei Caravaggio, dessen Art über Neapel nach Spanien kam.'],
      ['Brown over brown.','Braun über Braun.'],['umber','ochre','black']],
    ['c. 1646',[.65,.52,.75],'right',[s],
      ['Cheeks full of melon','Die Backen voll Melone'],
      ['The boy with the knife has his mouth full and looks to see how the other one does it. Nobody begs and nobody prays. For once there is enough.','Der Junge mit dem Messer hat den Mund voll und schaut, wie es der andere macht. Niemand bettelt, niemand betet. Einmal ist genug da.'],
      ['Yellow melon, the loudest colour.','Gelbe Melone, die lauteste Farbe.'],['ochre','tin','lead'],{detail:['On the cut fruit sit two flies. Old painters liked such a jest: whoever tries to brush them away has fallen for the picture.','Auf der angeschnittenen Frucht sitzen zwei Fliegen. Alte Maler liebten den Scherz: Wer sie verscheuchen will, ist auf das Bild hereingefallen.']}],
    ['c. 1646',[.28,.52,.6],'left',[s],
      ['Like a young Bacchus','Wie ein junger Bacchus'],
      ['The other lets the grapes hang into his mouth from above, like the wine god of the ancients. The shirt is torn, the shoulder is brown, the foot is dirty. Beauty and misery lie side by side.','Der andere lässt sich die Trauben von oben in den Mund hängen wie der Weingott der Alten. Das Hemd ist zerrissen, die Schulter braun, der Fuß schmutzig. Schönheit und Elend liegen nebeneinander.'],
      ['Broad white strokes for the shirt.','Breite weiße Striche für das Hemd.'],['lead','ochre','vermilion']],
    ['c. 1646',[.25,.8,.5],'fruit',[s],
      ['A still life on the ground','Ein Stillleben am Boden'],
      ['In the basket shine white and dark grapes, each with its drop of light. Around it lie rinds. Perhaps the fruit is stolen. The painter does not say so and does not judge.','Im Korb glänzen helle und dunkle Trauben, jede mit ihrem Lichttropfen. Ringsum liegen Schalen. Vielleicht ist das Obst gestohlen. Der Maler sagt es nicht und urteilt nicht.'],
      ['One dab for each grape.','Ein Tupfer für jede Traube.'],['green','tin','umber']],
    ['1649','easel','last',[s],
      ['The great plague','Die große Pest'],
      ['In 1649 the plague kills nearly half of Seville. Murillo later paints soft Madonnas for the churches and becomes the best-loved painter of the city. In 1660 he helps to found its academy.','1649 tötet die Pest fast die Hälfte Sevillas. Murillo malt später sanfte Madonnen für die Kirchen und wird der beliebteste Maler der Stadt. 1660 gründet er ihre Akademie mit.'],
      ['Last lights on lips and fruit.','Letzte Lichter auf Lippen und Früchten.'],['lead'],{detail:['In 1682 he fell from a scaffold while working on an altarpiece for Cádiz and died of the injury some months later.','1682 stürzte er bei der Arbeit an einem Altarbild für Cádiz vom Gerüst und starb einige Monate später an den Folgen.']}],
    ['1698','room','rest',[s,a,m],
      ['No one in Spain has them','In Spanien blieb keines'],
      ['Merchants from Flanders bought such scenes and took them north. In 1698 the elector Max Emanuel of Bavaria acquires the picture in Antwerp. Today not one of Murillo’s street boys hangs in Spain.','Kaufleute aus Flandern kauften solche Szenen und nahmen sie mit nach Norden. 1698 erwirbt Kurfürst Max Emanuel von Bayern das Bild in Antwerpen. Heute hängt keiner von Murillos Straßenjungen in Spanien.'],
      ['Gainsborough later painted beggar children after his example.','Gainsborough malte später Bettelkinder nach seinem Vorbild.'],[],{lines:[[s.at,a.at],[a.at,m.at]],note:guessed}]
  ],
  layers:{wall:work(.03,'wall','floor','ground'),right:work(.015,'right','melon'),left:work(.014,'left','shirt'),fruit:work(.01,'basket','grapes')}
})
