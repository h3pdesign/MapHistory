// Diego Velázquez paints Las Meninas. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/velazquez.json' with {type:'json'}
import {story,work,place} from './story.js'
const seville=place(-5.99,37.39,'Seville','Sevilla'),madrid=place(-3.7,40.42,'Madrid'),rome=place(12.48,41.9,'Rome','Rom')
export const velazquez=story('velazquez',{
  work:'velazquez-las-meninas',outline,line:'#4a3c2c',
  artist:['Diego Velázquez','Diego Velázquez'],title:['Las Meninas','Las Meninas'],
  parts:['ground','canvas','floor','light','court','painter','maids','infanta','dog'],primed:['#c2b092','#ab9878'],under:[[34,28,22],[80,66,50],[140,122,98],[208,194,168]],
  details:{
    0:['Oil on canvas, about 3.2 by 2.8 metres. It hangs in the Prado in Madrid, in the middle of the museum.','Öl auf Leinwand, etwa 3,2 mal 2,8 Meter. Das Bild hängt im Prado in Madrid, in der Mitte des Museums.'],
    1:['It has not always had this name. A list of 1794 calls it the family of Philip IV. Las Meninas appears only in the 19th century.','So hieß es nicht immer. Eine Liste von 1794 nennt es die Familie Philipps IV. Der Name Las Meninas kommt erst im 19. Jahrhundert auf.'],
    3:['The large pictures on the rear wall are copies after Rubens. They show how gods punish Arachne and Marsyas, who dared to rival them in art.','Die großen Bilder an der Rückwand sind Kopien nach Rubens. Sie zeigen, wie Götter Arachne und Marsyas strafen, die sich mit ihnen in der Kunst messen wollten.'],
    4:['We know nearly everyone by name. María Agustina Sarmiento offers the jug, Isabel de Velasco curtsies. Behind them stand Marcela de Ulloa and a guard.','Wir kennen fast alle mit Namen. María Agustina Sarmiento reicht den Krug, Isabel de Velasco macht einen Knicks. Dahinter stehen Marcela de Ulloa und ein Wächter.'],
    6:['For the order of Santiago he had to prove noble birth. More than a hundred witnesses were heard, and some swore he had never painted for money. In the end the Pope helped.','Für den Santiagoorden musste er adlige Herkunft beweisen. Mehr als hundert Zeugen wurden gehört, und manche schworen, er habe nie für Geld gemalt. Am Ende half der Papst.']
  },
  chapters:[
    ['1599','room','ground',[seville,madrid],
      ['From Seville to the King','Von Sevilla zum König'],
      ['Diego Velázquez is baptised in Seville in June 1599 and learns with Francisco Pacheco, whose daughter he marries. In 1623 he paints the young King Philip IV in Madrid. From then on no one else may portray him.','Diego Velázquez wird im Juni 1599 in Sevilla getauft und lernt bei Francisco Pacheco, dessen Tochter er heiratet. 1623 malt er in Madrid den jungen König Philipp IV. Von da an darf ihn kein anderer mehr porträtieren.'],
      ['The ground is beige, a mixture of lead white and ochre.','Der Grund ist beige, eine Mischung aus Bleiweiß und Ocker.'],['lead','ochre'],
      {lines:[[seville.at,madrid.at]],note:['The studio is Las Meninas itself. The great canvas, of which we see only the back there, was turned towards us.','Das Atelier ist Las Meninas selbst. Die große Leinwand, von der man dort nur die Rückseite sieht, wurde zu uns gedreht.']}],
    ['1656',[.5,.5,1.1],'drawing',[madrid],
      ['A room in the palace','Ein Raum im Palast'],
      ['The scene takes place in the Alcázar, in the rooms of a prince who has died. The painter has his workshop there. The King likes to come by and has a chair of his own.','Die Szene spielt im Alcázar, in den Räumen eines verstorbenen Prinzen. Dort hat der Maler seine Werkstatt. Der König schaut gern vorbei und hat einen eigenen Stuhl.'],
      ['Few lines are enough. He finds the rest with the brush.','Wenige Linien genügen. Den Rest findet er mit dem Pinsel.'],['umber']],
    ['1656',[.55,.35,1],'room',[madrid,rome],
      ['Painted air','Gemalte Luft'],
      ['More than half of the picture is an almost empty room. He has been to Italy twice, last from 1648 to 1651, and has seen how Venice paints light. Here you feel the air between the figures.','Mehr als die Hälfte des Bildes ist ein fast leerer Raum. Zweimal war er in Italien, zuletzt von 1648 bis 1651, und sah, wie Venedig das Licht malt. Hier spürt man die Luft zwischen den Figuren.'],
      ['Thin greys and browns, in places hardly covering the ground.','Dünne Grau- und Brauntöne, die den Grund stellenweise kaum decken.'],['black','umber','lead'],{lines:[[madrid.at,rome.at]]}],
    ['1656',[.5,.58,.38],'light',[madrid],
      ['The mirror and the door','Der Spiegel und die Tür'],
      ['In a mirror at the back the King and Queen appear. Are they standing where we stand? Or does the mirror show the canvas? In the bright doorway the Queen’s chamberlain José Nieto pauses.','Hinten im Spiegel erscheinen König und Königin. Stehen sie dort, wo wir stehen? Oder zeigt der Spiegel die Leinwand? In der hellen Tür hält der Hofmarschall José Nieto inne.'],
      ['The brightest spot lies at the farthest point of the room.','Die hellste Stelle liegt am fernsten Punkt des Raums.'],['lead','ochre']],
    ['1656',[.48,.75,.45],'infanta',[madrid],
      ['The princess in the middle','Die Prinzessin in der Mitte'],
      ['The Infanta Margarita is five. Two maids of honour, the meninas, attend her, and one offers water in a small red jug. Later the child will be Empress in Vienna and die at 21.','Die Infantin Margarita ist fünf. Zwei Hofdamen, die Meninas, kümmern sich um sie, eine reicht Wasser in einem roten Krüglein. Später wird das Kind Kaiserin in Wien und stirbt mit 21.'],
      ['From close by there are only spots. From afar they turn into silk.','Aus der Nähe sind es nur Flecken. Aus der Ferne werden sie zu Seide.'],['azurite','lead','ultramarine','vermilion']],
    ['1656',[.78,.8,.5],'court',[madrid],
      ['Mari Bárbola and Nicolasito','Mari Bárbola und Nicolasito'],
      ['On the right stand two people of short stature who belong to the court. Velázquez gives Mari Bárbola the same dignity as the princess. Nicolasito nudges the sleepy dog with his foot.','Rechts stehen zwei kleinwüchsige Menschen, die zum Hof gehören. Velázquez gibt Mari Bárbola dieselbe Würde wie der Prinzessin. Nicolasito stupst mit dem Fuß den müden Hund an.'],
      ['The red stocking mixes vermilion with red lake.','Der rote Strumpf mischt Zinnober mit rotem Farblack.'],['vermilion','lake','smalt']],
    ['1659',[.24,.63,.5],'painter',[madrid],
      ['A cross for the painter','Ein Kreuz für den Maler'],
      ['He puts himself in the picture, brush in hand, among the royal family. That is bold for a craftsman. In 1659 the King makes him a knight of Santiago, and the red cross is added on his chest afterwards.','Er stellt sich selbst ins Bild, den Pinsel in der Hand, mitten in die Königsfamilie. Für einen Handwerker ist das kühn. 1659 macht ihn der König zum Ritter von Santiago, und das rote Kreuz auf der Brust kommt nachträglich hinzu.'],
      ['Black, white and a few dabs for the palette.','Schwarz, Weiß und ein paar Tupfer für die Palette.'],['black','vermilion','lead']],
    ['1734','room','last',[madrid],
      ['The theology of painting','Die Theologie der Malerei'],
      ['Velázquez dies in 1660. When the palace burns in 1734, the picture is saved from the flames. The painter Luca Giordano called it the theology of painting, and Picasso painted 58 versions of it. It hangs in the Prado.','Velázquez stirbt 1660. Als 1734 der Palast brennt, wird das Bild aus den Flammen gerettet. Der Maler Luca Giordano nannte es die Theologie der Malerei, und Picasso malte 58 Varianten davon. Es hängt im Prado.'],
      ['The large canvas in the picture still turns its back to us.','Die große Leinwand im Bild dreht uns noch immer den Rücken zu.'],[],{note:['Pigments after samples published by ColourLex. The order of work is a reconstruction, the brush strokes are computed.','Pigmente nach Proben, veröffentlicht von ColourLex. Die Reihenfolge der Arbeit ist eine Rekonstruktion, die Pinselstriche sind berechnet.']}]
  ],
  layers:{room:work(.034,'ground','canvas','floor'),light:work(.01,'light'),infanta:work(.013,'maids','infanta'),court:work(.014,'court','dog'),painter:work(.012,'painter')}
})
