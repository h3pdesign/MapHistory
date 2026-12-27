// Jan van Eyck paints the Arnolfini Portrait. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/eyck.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const maaseik=place(5.79,51.1,'Maaseik'),bruges=place(3.22,51.21,'Bruges','Brügge'),lucca=place(10.5,43.84,'Lucca'),mechelen=place(4.48,51.03,'Mechelen'),madrid=place(-3.7,40.42,'Madrid'),vitoria=place(-2.67,42.85,'Vitoria'),london=place(-0.13,51.51,'London')
export const eyck=story('eyck',{
  work:'eyck-the-arnolfini-portrait',outline,line:'#3a2f26',
  artist:['Jan van Eyck','Jan van Eyck'],title:['The Arnolfini Portrait','Die Arnolfini-Hochzeit'],
  parts:['ground','room','window','red','lamp','mirror','man','woman','dog'],primed:['#ece4d0','#d8ccb0'],under:[[38,29,22],[88,68,48],[148,122,90],[206,186,150]],
  details:{
    0:['Oil on three boards of oak, only 82 by 60 centimetres. The panel hangs in the National Gallery in London, number 186 in its list.','Öl auf drei Eichenbrettern, nur 82 mal 60 Zentimeter. Die Tafel hängt in der National Gallery in London, Nummer 186 in ihrem Verzeichnis.'],
    2:['Infrared pictures show that oranges, beads, wooden shoes, dog and chandelier have no drawing below. Van Eyck added them while painting. So they were hardly parts of a secret plan.','Infrarotbilder zeigen: Orangen, Perlenkette, Holzschuhe, Hund und Leuchter haben keine Zeichnung darunter. Van Eyck fügte sie beim Malen hinzu. Zu einem geheimen Plan gehörten sie also kaum.'],
    3:['In the drawing the mirror was larger and had eight sides. Glass mirrors were still small and dear then. One as wide as this may have existed only in paint.','In der Zeichnung war der Spiegel größer und achteckig. Glasspiegel waren damals noch klein und teuer. Einen so breiten gab es vielleicht nur im Bild.'],
    4:['In the drawing his hat sat higher, and van Eyck later enlarged it. Her eyes were lower at first. Now her look goes towards her husband.','In der Zeichnung saß sein Hut höher, später machte van Eyck ihn noch größer. Ihre Augen lagen zuerst tiefer. Nun geht ihr Blick zu ihrem Mann.'],
    6:['Oil paint was known long before van Eyck, although Vasari made him its inventor. New was how he used it: clear coats over a white ground, so that the light comes back from below.','Ölfarbe kannte man lange vor van Eyck, obwohl Vasari ihn zu ihrem Erfinder machte. Neu war sein Umgang damit: klare Schichten über weißem Grund, von dem das Licht zurückkommt.']
  },
  chapters:[
    ['1432','room','ground',[maaseik,bruges],
      ['A house in Bruges','Ein Haus in Brügge'],
      ['Jan van Eyck probably comes from Maaseik on the Meuse. He is court painter to Duke Philip the Good of Burgundy, who also sends him on secret journeys. Around 1432 he buys a house in Bruges, the great market of the north.','Jan van Eyck stammt wohl aus Maaseik an der Maas. Er ist Hofmaler Herzog Philipps des Guten von Burgund, der ihn auch auf geheime Reisen schickt. Um 1432 kauft er ein Haus in Brügge, dem großen Markt des Nordens.'],
      ['An oak panel with a smooth, white ground of chalk.','Eine Eichentafel mit glattem, weißem Kreidegrund.'],['chalk'],{lines:[[maaseik.at,bruges.at]],note:['The painter is his Portrait of a Man of 1433, probably a self-portrait. The room and the easel were added.','Der Maler ist sein Bildnis eines Mannes von 1433, wohl ein Selbstbildnis. Raum und Staffelei sind ergänzt.']}],
    ['1434',[.5,.5,1.05],'drawing',[bruges,lucca],
      ['A merchant from Lucca','Ein Kaufmann aus Lucca'],
      ['The man is probably Giovanni di Nicolao Arnolfini, an Italian merchant who lives in Bruges. Nobody knows his wife’s name for certain. It need not be a wedding, as people long believed.','Der Mann ist wohl Giovanni di Nicolao Arnolfini, ein italienischer Kaufmann in Brügge. Den Namen seiner Frau kennt niemand sicher. Eine Hochzeit muss es nicht sein, auch wenn man das lange glaubte.'],
      ['First he draws only the two people and the room. Many things came later, without a drawing.','Zuerst zeichnet er nur das Paar und den Raum. Vieles kam später ohne Zeichnung dazu.'],['black'],{lines:[[lucca.at,bruges.at]]}],
    ['1434',[.38,.3,.8],'chamber',[bruges],
      ['A room to receive guests','Ein Raum für Gäste'],
      ['The bed does not mean a bedroom. Rich people received guests in such rooms. Oranges lie by the window, dear fruit from the south. A cherry tree blooms or bears fruit outside.','Das Bett macht daraus kein Schlafzimmer. Reiche empfingen in solchen Räumen ihre Gäste. Am Fenster liegen Orangen, teures Obst aus dem Süden. Draußen steht ein Kirschbaum.'],
      ['Thin coats of oil let the light through to the white ground.','Dünne Ölschichten lassen das Licht bis zum weißen Grund durch.'],['lake','vermilion','umber']],
    ['1434',[.5,.26,.36],'mirror',[bruges],
      ['Jan van Eyck was here','Jan van Eyck war hier'],
      ['The round mirror shows the couple from behind and two men in the door. One may be the painter. On the wall stands in fine script: Johannes de eyck fuit hic 1434.','Der runde Spiegel zeigt das Paar von hinten und zwei Männer in der Tür. Einer könnte der Maler sein. An der Wand steht in feiner Schrift: Johannes de eyck fuit hic 1434.'],
      ['Ten tiny scenes from the life of Christ surround the mirror. The brass shines without any gold.','Zehn winzige Szenen aus dem Leben Christi rahmen den Spiegel. Das Messing glänzt ganz ohne Gold.'],['lead','tin','umber']],
    ['1434',[.27,.42,.75],'man',[bruges],
      ['Fur in summer','Pelz im Sommer'],
      ['A straw hat and a dark tabard lined with fur: he shows what he can afford. His raised hand greets the visitors. Van Eyck moved the hand and the feet while he painted and made the face more even.','Ein Strohhut und ein dunkler Umhang mit Pelz: Er zeigt, was er sich leisten kann. Die erhobene Hand grüßt die Besucher. Beim Malen hat van Eyck Hand und Füße verschoben und das Gesicht ebenmäßiger gemacht.'],
      ['Black over deep red makes a warm purple.','Schwarz über tiefem Rot ergibt ein warmes Violett.'],['black','lake','umber']],
    ['1434',[.72,.5,.8],'woman',[bruges],
      ['Metres of green wool','Meterweise grüne Wolle'],
      ['She is not with child. She gathers the heavy gown in front of her, as fashion asked. Only the rich could waste so much cloth. The little dog looks straight at us.','Schwanger ist sie nicht. Sie rafft das schwere Kleid vor sich, wie die Mode es wollte. Nur Reiche konnten so viel Stoff verschwenden. Das Hündchen schaut uns gerade an.'],
      ['Quick strokes for the dog, and near its leg the print of the painter’s thumb.','Schnelle Striche für den Hund, und neben seinem Bein ein Daumenabdruck des Malers.'],['malachite','tin','lead']],
    ['1441','easel','last',[bruges,mechelen,madrid],
      ['From hand to hand','Von Hand zu Hand'],
      ['Van Eyck dies in Bruges in 1441. The nobleman Diego de Guevara gives the picture to Margaret of Austria, regent of the Netherlands in Mechelen. Through her family it comes to the kings of Spain.','Van Eyck stirbt 1441 in Brügge. Der Adlige Diego de Guevara schenkt das Bild Margarete von Österreich, der Statthalterin der Niederlande in Mecheln. Über ihre Familie kommt es zu den Königen von Spanien.'],
      ['Last lights on the pearls, the brass and the eyes.','Letzte Lichter auf Perlen, Messing und Augen.'],['lead'],{lines:[[bruges.at,mechelen.at],[mechelen.at,madrid.at]]}],
    ['1842','room','rest',[madrid,vitoria,london],
      ['Out of the war to London','Aus dem Krieg nach London'],
      ['In the war against Napoleon it leaves the royal palace in Madrid. The Scottish officer James Hay brings it to England. In 1842 the National Gallery buys it, and painters stand amazed before it.','Im Krieg gegen Napoleon verlässt es den Königspalast in Madrid. Der schottische Offizier James Hay bringt es nach England. 1842 kauft es die National Gallery, und die Maler stehen staunend davor.'],
      ['Nearly 600 years old, and the colours still glow.','Fast 600 Jahre alt, und die Farben leuchten noch.'],[],{lines:[[madrid.at,vitoria.at],[vitoria.at,london.at]],note:guessed}]
  ],
  layers:{chamber:work(.024,'ground','room','window','red'),mirror:work(.01,'lamp','mirror'),man:work(.014,'man'),woman:work(.014,'woman#2f4a26','dog')}
})
