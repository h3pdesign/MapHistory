// Frans Hals paints the Laughing Cavalier. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/hals.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const antwerp=place(4.4,51.22,'Antwerp','Antwerpen'),haarlem=place(4.64,52.38,'Haarlem'),paris=place(2.35,48.86,'Paris'),london=place(-0.13,51.51,'London')
export const hals=story('hals',{
  work:'hals-the-laughing-cavalier',outline,line:'#3a2c20',
  artist:['Frans Hals','Frans Hals'],title:['The Laughing Cavalier','Der lachende Kavalier'],
  maps:['holland'],
  parts:['ground','coat','sleeve','collar','lace','face','hat'],primed:['#c8b18a','#ae966c'],under:[[28,26,24],[72,64,52],[134,118,92],[206,188,154]],
  details:{
    0:['Oil on canvas, 83 by 67 centimetres. It hangs in the Wallace Collection in London. In Latin stands on it: aged 26, in the year 1624.','Öl auf Leinwand, 83 mal 67 Zentimeter. Das Bild hängt in der Wallace Collection in London. Auf Latein steht darauf: im Alter von 26, im Jahr 1624.'],
    2:['Black was the most expensive colour for cloth, and Haarlem lived from cloth. A buyer there could tell at a glance what such a sash had cost.','Schwarz war die teuerste Farbe für Stoff, und Haarlem lebte vom Tuch. Ein Käufer dort sah sofort, was so eine Schärpe gekostet hatte.'],
    3:['Among the signs are also the staff and the winged hat of Mercury, the god of merchants, and horns of plenty. They speak for a man of business who hopes for luck.','Unter den Zeichen sind auch Stab und Flügelhut von Merkur, dem Gott der Kaufleute, und Füllhörner. Sie passen zu einem Geschäftsmann, der auf Glück hofft.'],
    5:['We look up at him a little, and his arm comes towards us. That gives him his pride. At normal height the picture would tell a much quieter story.','Wir sehen ein wenig zu ihm auf, und sein Arm kommt uns entgegen. Das macht ihn so stolz. Auf Augenhöhe wäre das Bild viel stiller.'],
    7:['The title came up only around 1888, in the press. By the will of the family the Wallace Collection lent nothing for more than a hundred years. In 2023 the Cavalier travelled for the first time.','Der Titel kam erst um 1888 auf. Mehr als hundert Jahre verlieh die Wallace Collection nach dem Willen der Familie nichts. 2023 ging der Kavalier zum ersten Mal auf Reisen.']
  },
  chapters:[
    ['1585','room','ground',[antwerp,haarlem],
      ['Refugees from the south','Flüchtlinge aus dem Süden'],
      ['Frans Hals is born in Antwerp around 1582. When the Spanish take the city in 1585, his family flees to Haarlem in the north. There he stays for the rest of his long life.','Frans Hals wird um 1582 in Antwerpen geboren. Als die Spanier 1585 die Stadt nehmen, flieht die Familie nach Haarlem in den Norden. Dort bleibt er sein ganzes langes Leben.'],
      ['A light brown ground on canvas.','Ein hellbrauner Grund auf Leinwand.'],['ochre','lead'],{lines:[[antwerp.at,haarlem.at]],note:['The painter is an old copy of his lost self-portrait. The easel was added.','Der Maler ist eine alte Kopie seines verlorenen Selbstbildnisses. Die Staffelei ist ergänzt.'],near:95}],
    ['1624',[.5,.5,1.05],'drawing',[haarlem],
      ['Aged 26, in the year 1624','26 Jahre alt, im Jahr 1624'],
      ['At the top on the right stands his age, but not his name. Perhaps he is Tieleman Roosterman, a cloth merchant. Nobody has proved it. He is no soldier, and he does not really laugh.','Oben rechts steht sein Alter, aber nicht sein Name. Vielleicht ist es der Tuchhändler Tieleman Roosterman. Bewiesen hat das niemand. Ein Soldat ist er nicht, und richtig lachen tut er auch nicht.'],
      ['No drawing by Hals is known. He begins with the brush.','Von Hals kennt man keine Zeichnung. Er beginnt mit dem Pinsel.'],['umber'],{near:95}],
    ['1624',[.5,.6,1.05],'coat',[haarlem],
      ['Twenty-seven blacks','Siebenundzwanzig Schwarz'],
      ['Van Gogh later counts no fewer than twenty-seven blacks in the work of Frans Hals. Here warm and cold black lie side by side, and the silk shines.','Van Gogh zählt später bei Frans Hals nicht weniger als siebenundzwanzig verschiedene Schwarz. Hier liegen warmes und kaltes Schwarz nebeneinander, und die Seide glänzt.'],
      ['Wide strokes follow the folds.','Breite Striche folgen den Falten.'],['black','umber','lead'],{near:95}],
    ['1624',[.7,.68,.6],'sleeve',[haarlem],
      ['Arrows, flames and bees','Pfeile, Flammen und Bienen'],
      ['The sleeve is a riddle in gold thread: arrows of Cupid, flames, bees and lovers’ knots. Perhaps he is looking for a wife, or has found one. The elbow pushes out of the picture.','Der Ärmel ist ein Rätsel in Goldfaden: Pfeile Amors, Flammen, Bienen und Liebesknoten. Vielleicht sucht er eine Frau oder hat sie schon. Der Ellbogen drängt aus dem Bild.'],
      ['Each stitch is one quick dab.','Jeder Stich ist ein schneller Tupfer.'],['tin','ochre','vermilion'],{near:95}],
    ['1624',[.5,.5,.65],'collar',[haarlem],
      ['Lace without a needle','Spitze ohne Nadel'],
      ['From far away one could count the threads of the lace. From close up there are only strokes of white and grey. Haarlem bleaches the finest linen in Europe.','Von Weitem könnte man die Fäden der Spitze zählen. Von Nahem sind es nur Striche in Weiß und Grau. Haarlem bleicht das feinste Leinen Europas.'],
      ['White on grey, wet into wet.','Weiß auf Grau, nass in nass.'],['lead','black'],{near:95}],
    ['1624',[.46,.26,.45],'face',[haarlem],
      ['A smile that follows you','Ein Lächeln, das dir folgt'],
      ['The moustache is brushed upwards, the mouth is closed. Only the eyes laugh. They follow the viewer round the room, for he looks straight out of the canvas.','Der Schnurrbart ist hochgebürstet, der Mund geschlossen. Nur die Augen lachen. Sie folgen dem Betrachter durch den Raum, denn er blickt gerade aus der Leinwand.'],
      ['Under the hat the shadow falls, and red wakes the cheeks.','Unter dem Hut liegt Schatten, und Rot weckt die Wangen.'],['lead','vermilion','ochre'],{near:95}],
    ['1666','easel','last',[haarlem],
      ['Poor in old age','Arm im Alter'],
      ['Hals has many children and always debts. In the end the city of Haarlem pays him a small pension. He paints until past eighty and dies in 1666. Fashion now wants smooth pictures.','Hals hat viele Kinder und immer Schulden. Am Ende zahlt ihm die Stadt Haarlem eine kleine Rente. Er malt bis über achtzig und stirbt 1666. Die Mode will nun glatte Bilder.'],
      ['The last sparks sit on the gold thread.','Die letzten Funken sitzen auf dem Goldfaden.'],['tin'],{near:95}],
    ['1865','room','rest',[paris,london],
      ['A battle of the rich','Eine Schlacht der Reichen'],
      ['At an auction in Paris in 1865 Lord Hertford outbids Baron Rothschild and pays 51,000 francs, many times the estimate. In London the picture gets its name, and Hals is famous again.','Bei einer Versteigerung in Paris überbietet Lord Hertford 1865 den Baron Rothschild und zahlt 51.000 Francs, ein Vielfaches der Schätzung. In London bekommt das Bild seinen Namen, und Hals ist wieder berühmt.'],
      ['Manet and van Gogh studied his open strokes.','Manet und van Gogh studierten seine offenen Striche.'],[],{lines:[[paris.at,london.at]],note:guessed,near:95}]
  ],
  layers:{coat:work(.026,'ground','coat'),sleeve:work(.01,'sleeve'),collar:work(.012,'collar','lace'),face:work(.013,'hat','face')}
})
