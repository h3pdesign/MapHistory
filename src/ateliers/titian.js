// Titian paints Charles V at Mühlberg. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/titian.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const pieve=place(12.37,46.43,'Pieve di Cadore'),venice=place(12.34,45.44,'Venice','Venedig'),augsburg=place(10.9,48.37,'Augsburg'),muhlberg=place(13.22,51.43,'Mühlberg'),brussels=place(4.35,50.85,'Brussels','Brüssel'),madrid=place(-3.7,40.42,'Madrid'),yuste=place(-5.74,40.11,'Yuste')
export const titian=story('titian',{
  work:'titian-charles-v-at-muhlberg',outline,line:'#e0cfa8',
  artist:['Titian','Tizian'],title:['Charles V at Mühlberg','Karl V. bei Mühlberg'],
  parts:['ground','land','trees','horse','cloth','rider','plume','lance'],primed:['#8a6a48','#6e5236'],under:[[32,23,16],[74,53,35],[132,100,66],[202,170,122]],
  details:{
    0:['Oil on canvas, 3.35 by 2.83 metres. It hangs in the Prado in Madrid and became the model for riders on throne room walls all over Europe.','Öl auf Leinwand, 3,35 mal 2,83 Meter. Das Bild hängt im Prado in Madrid und wurde zum Vorbild für Herrscher zu Pferd in ganz Europa.'],
    1:['X-rays show a different start. Charles sat lower, looked at us and held the lance in both hands.','Röntgenbilder zeigen einen anderen Anfang. Karl saß tiefer, blickte uns an und hielt die Lanze mit beiden Händen.'],
    3:['When the canvas stood out of doors to dry in Augsburg, it fell and was torn at the horse. The Augsburg painter Christoph Amberger helped with the repair.','Als die Leinwand in Augsburg zum Trocknen im Freien stand, stürzte sie um und riss am Pferd. Der Augsburger Maler Christoph Amberger half beim Ausbessern.'],
    4:['The armour was made around 1544 by Desiderius Helmschmid in Augsburg. On the breastplate one can see the Virgin and Child. Few portraits can still be compared with the real thing.','Die Rüstung schuf um 1544 Desiderius Helmschmid in Augsburg. Auf der Brust sieht man Maria mit dem Kind. Nur wenige Porträts lassen sich noch mit dem echten Stück vergleichen.'],
    7:['In the Civil War the picture travelled by lorry as far as Geneva. In 2000 and 2001 the Prado cleaned it, and the evening sky became deep again.','Im Bürgerkrieg reiste das Bild auf Lastwagen bis nach Genf. 2000 und 2001 reinigte es der Prado, und der Abendhimmel bekam wieder Tiefe.']
  },
  chapters:[
    ['1548','room','ground',[pieve,venice,augsburg],
      ['Over the Alps in January','Im Januar über die Alpen'],
      ['Titian comes from Pieve di Cadore in the mountains and is the most famous painter of Venice. In January 1548 Emperor Charles V calls him to Augsburg. Though about sixty, he crosses the Alps in the snow.','Tizian stammt aus Pieve di Cadore in den Bergen und ist der berühmteste Maler Venedigs. Im Januar 1548 ruft ihn Kaiser Karl V. nach Augsburg. Mit etwa sechzig Jahren zieht er durch den Schnee über die Alpen.'],
      ['The canvas is 3.35 metres high.','Die Leinwand ist 3,35 Meter hoch.'],['redochre'],
      {lines:[[venice.at,augsburg.at]],note:['The studio was imagined by Joseph Nicolas Robert-Fleury in the 19th century. The canvas is widened and shows our picture.','Das Atelier hat sich Joseph Nicolas Robert-Fleury im 19. Jahrhundert ausgemalt. Die Leinwand ist verbreitert und zeigt unser Bild.']}],
    ['1547',[.5,.5,1.1],'drawing',[muhlberg,augsburg],
      ['The battle on the Elbe','Die Schlacht an der Elbe'],
      ['On 24 April 1547 the Emperor beats the Protestant princes near Mühlberg. The Elector of Saxony is captured. Charles suffers from gout and was carried in a litter for part of the way.','Am 24. April 1547 schlägt der Kaiser bei Mühlberg die protestantischen Fürsten. Der Kurfürst von Sachsen wird gefangen. Karl leidet an Gicht und wurde einen Teil des Weges in einer Sänfte getragen.'],
      ['On the canvas he sits upright like a Roman emperor.','Auf der Leinwand sitzt er aufrecht wie ein römischer Kaiser.'],['lead'],{lines:[[muhlberg.at,augsburg.at]]}],
    ['1548',[.62,.35,.95],'land',[augsburg,muhlberg],
      ['Evening sky without enemies','Abendhimmel ohne Feinde'],
      ['The writer Aretino advises him to add Fame and Religion and a beaten foe under the hooves. Titian leaves all that out. There is only a river, a wood and a burning sky.','Der Dichter Aretino rät ihm, den Ruhm, den Glauben und einen besiegten Feind unter den Hufen dazuzumalen. Tizian lässt all das weg. Da sind nur ein Fluss, ein Wald und ein glühender Himmel.'],
      ['Red and gold glow through the clouds in thin coats.','Rot und Gold glühen in dünnen Schichten durch die Wolken.'],['azurite','vermilion','ochre']],
    ['1548',[.42,.65,.75],'horse',[augsburg],
      ['A dark horse','Ein dunkles Pferd'],
      ['The horse comes out of the shade of the trees and lifts its front legs. Red cloth and a red plume match the sash of the rider, for red was the colour of the imperial side.','Das Pferd kommt aus dem Schatten der Bäume und hebt die Vorderbeine. Rotes Tuch und roter Federbusch passen zur Schärpe des Reiters, denn Rot war die Farbe der Kaiserlichen.'],
      ['Soft edges join horse and dusk.','Weiche Ränder verbinden Pferd und Dämmerung.'],['umber','lake','vermilion']],
    ['1548',[.43,.4,.55],'armour',[augsburg,madrid],
      ['Steel that still exists','Stahl, den es noch gibt'],
      ['Titian paints the armour that Charles wore on the day of the battle. It is kept in the royal armoury in Madrid. Around the neck hangs the Golden Fleece.','Tizian malt die Rüstung, die Karl am Tag der Schlacht trug. Sie wird in der königlichen Rüstkammer in Madrid bewahrt. Um den Hals hängt das Goldene Vlies.'],
      ['Steel is dark grey, and a few thick white lights make it shine.','Stahl ist dunkles Grau, und ein paar dicke weiße Lichter lassen ihn glänzen.'],['black','lead','tin'],{lines:[[augsburg.at,madrid.at]]}],
    ['1548',[.43,.27,.3],'lance',[augsburg],
      ['A tired face','Ein müdes Gesicht'],
      ['Pale, with grey in the beard and the heavy chin of the Habsburgs, he looks past us into the distance. In his hand is a short lance, as Roman emperors carried it when they set out to war.','Blass, mit grauem Bart und dem schweren Kinn der Habsburger, schaut er an uns vorbei in die Ferne. In der Hand hält er eine kurze Lanze, wie römische Kaiser sie beim Auszug in den Krieg trugen.'],
      ['The lance is one long, sure stroke.','Die Lanze ist ein einziger langer, sicherer Strich.'],['lead','vermilion','ochre']],
    ['1556','easel','last',[augsburg,brussels,yuste],
      ['The Emperor steps down','Der Kaiser dankt ab'],
      ['Eight years later Charles gives up his crowns in Brussels and retires to the monastery of Yuste. His sister Mary of Hungary owns the picture. It comes to Spain with the family.','Acht Jahre später legt Karl in Brüssel seine Kronen nieder und zieht sich ins Kloster Yuste zurück. Das Bild gehört seiner Schwester Maria von Ungarn. Mit der Familie kommt es nach Spanien.'],
      ['Titian often finished with his fingers, a pupil said.','Oft vollendete Tizian mit den Fingern, sagte ein Schüler.'],['lake'],{lines:[[augsburg.at,brussels.at],[brussels.at,yuste.at]]}],
    ['1734','room','rest',[madrid],
      ['Out of the fire','Aus dem Feuer'],
      ['When the royal palace in Madrid burns in 1734, the picture is saved, though damaged. Rubens and Velázquez learned from it how to paint a ruler on horseback. It hangs in the Prado.','Als 1734 der Königspalast in Madrid brennt, wird das Bild gerettet, wenn auch beschädigt. Rubens und Velázquez lernten von ihm, wie man einen Herrscher zu Pferd malt. Es hängt im Prado.'],
      ['Titian himself worked on until he died in Venice in 1576.','Tizian selbst malte weiter, bis er 1576 in Venedig starb.'],[],{note:guessed}]
  ],
  layers:{land:work(.034,'ground','land','trees'),horse:work(.02,'horse#4a382c','cloth'),armour:work(.014,'rider'),lance:work(.008,'plume','lance')}
})
