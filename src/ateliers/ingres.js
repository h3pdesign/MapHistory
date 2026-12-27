// Jean-Auguste-Dominique Ingres paints Napoleon on his Imperial Throne. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/ingres.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const montauban=place(1.35,44.02,'Montauban'),toulouse=place(1.44,43.6,'Toulouse'),paris=place(2.35,48.86,'Paris'),rome=place(12.48,41.9,'Rome','Rom'),aachen=place(6.08,50.78,'Aachen'),ghent=place(3.72,51.05,'Ghent','Gent'),olympia=place(21.63,37.64,'Olympia')
export const ingres=story('ingres',{
  work:'ingres-napoleon-i-on-his-imperial-throne',outline,line:'#4a3828',
  artist:['Jean-Auguste-Dominique Ingres','Jean-Auguste-Dominique Ingres'],title:['Napoleon I on his Imperial Throne','Napoleon I. auf dem Kaiserthron'],
  parts:['ground','throne','carpet','ermine','red','gold','face','sceptres'],primed:['#e2d7c2','#d2c5ac'],under:[[52,38,27],[108,84,60],[168,142,108],[224,206,176]],
  details:{
    0:['Oil on canvas, 2.60 by 1.63 metres. It hangs in the Army Museum in the Hôtel des Invalides in Paris.','Öl auf Leinwand, 2,60 mal 1,63 Meter. Das Bild hängt im Armeemuseum im Hôtel des Invalides in Paris.'],
    1:['The statue of Zeus at Olympia was lost long ago. Ingres knew it only from descriptions and from small pictures on coins and gems.','Die Zeusstatue von Olympia ist seit langem verloren. Ingres kannte sie nur aus Beschreibungen und von kleinen Bildern auf Münzen und Gemmen.'],
    3:['The bees come from the grave of Childeric, found in Tournai in 1653. There lay some 300 little insects of gold and garnet. In 1831 most of them were stolen in Paris and melted down.','Die Bienen stammen aus dem Grab Childerichs, 1653 in Tournai entdeckt. Dort lagen rund 300 kleine Insekten aus Gold und Granat. 1831 wurden die meisten in Paris gestohlen und eingeschmolzen.'],
    4:['The sceptre is real. It was made in the 14th century for Charles V of France and survived the Revolution. It is in the Louvre today.','Das Zepter gibt es wirklich. Es wurde im 14. Jahrhundert für Karl V. von Frankreich gemacht und überstand die Revolution. Heute ist es im Louvre.'],
    6:['Gothic was an insult then. It meant stiff and out of date. Ingres had really looked at van Eyck, whose altar stood in Paris, and that was just what they could not forgive.','Gotisch war damals ein Schimpfwort. Es hieß steif und veraltet. Ingres hatte wirklich van Eyck studiert, dessen Altar in Paris stand, und genau das verzieh man ihm nicht.']
  },
  chapters:[
    ['1780','room','ground',[montauban,toulouse,paris],
      ['A pupil of David','Ein Schüler Davids'],
      ['Ingres is born in Montauban in 1780 and learns drawing and the violin in Toulouse. In 1797 he comes to Paris, to the studio of Jacques-Louis David. In 1801 he wins the Rome prize, but the state has no money for the journey.','Ingres wird 1780 in Montauban geboren und lernt in Toulouse Zeichnen und Geige. 1797 kommt er nach Paris ins Atelier von Jacques-Louis David. 1801 gewinnt er den Rompreis, doch der Staat hat kein Geld für die Reise.'],
      ['A smooth, light ground, for no brushstroke shall be seen.','Ein glatter, heller Grund, denn kein Pinselstrich soll zu sehen sein.'],['lead','chalk'],
      {lines:[[montauban.at,toulouse.at],[toulouse.at,paris.at]],note:['The studio goes back to his self-portrait as a young man. The canvas before him shows our picture.','Das Atelier geht auf sein Selbstbildnis als junger Mann zurück. Die Leinwand vor ihm zeigt unser Bild.']}],
    ['1806',[.5,.45,1.15],'drawing',[paris,olympia,ghent],
      ['Zeus, God the Father, Napoleon','Zeus, Gottvater, Napoleon'],
      ['How do you paint an emperor who was crowned only two years ago? Ingres takes the pose of the Zeus of Olympia and of God the Father from the altar of Ghent, which French troops had carried off to Paris.','Wie malt man einen Kaiser, der erst seit zwei Jahren gekrönt ist? Ingres nimmt die Haltung des Zeus von Olympia und Gottvaters vom Genter Altar, den französische Truppen nach Paris verschleppt hatten.'],
      ['The line comes first. Drawing is the honesty of art, he said.','Zuerst kommt die Linie. Die Zeichnung sei die Rechtschaffenheit der Kunst, sagte er.'],['black'],{lines:[[olympia.at,paris.at],[ghent.at,paris.at]]}],
    ['1806',[.5,.35,1.1],'throne',[paris],
      ['A halo of gold','Ein Heiligenschein aus Gold'],
      ['The round back of the throne stands behind his head like a halo. On the carpet lies the imperial eagle, and in its border one finds signs of the zodiac.','Die runde Lehne des Throns steht hinter seinem Kopf wie ein Heiligenschein. Auf dem Teppich breitet der kaiserliche Adler die Flügel aus, und am Rand findet man Tierkreiszeichen.'],
      ['Space is almost flat, as in an old altar.','Der Raum ist fast flach wie auf einem alten Altar.'],['ochre','umber','tin']],
    ['1806',[.55,.58,1],'robe',[paris],
      ['Velvet, ermine and bees','Samt, Hermelin und Bienen'],
      ['The bees on the red velvet replace the lilies of the kings. They recall golden insects from the grave of an early Frankish ruler. The robe weighs so much that the man almost disappears in it.','Die Bienen auf dem roten Samt ersetzen die Lilien der Könige. Sie erinnern an goldene Insekten aus dem Grab eines frühen fränkischen Herrschers. Der Mantel ist so mächtig, dass der Mensch fast darin verschwindet.'],
      ['Each hair of the ermine is a single fine stroke.','Jedes Haar des Hermelins ist ein einzelner feiner Strich.'],['lake','vermilion','lead']],
    ['1806',[.45,.38,.95],'signs',[paris,aachen],
      ['The staffs of Charlemagne','Die Zepter Karls des Großen'],
      ['In his right hand he holds the sceptre with the figure of Charlemagne, in his left the hand of justice. At his side is a sword modelled on Charlemagne’s Joyeuse. All of it says: this empire is old. It is two years old.','In der Rechten hält er das Zepter mit der Figur Karls des Großen, in der Linken die Hand der Gerechtigkeit. Das Schwert ist dem Joyeuse Karls des Großen nachgebildet. Alles sagt: Dieses Reich ist alt. Es ist zwei Jahre alt.'],
      ['Gold without gold, only with yellow, brown and white.','Gold ohne Gold, nur mit Gelb, Braun und Weiß.'],['tin','ochre','umber'],{lines:[[aachen.at,paris.at]]}],
    ['1806',[.5,.21,.4],'face',[paris],
      ['A face like a mask','Ein Gesicht wie eine Maske'],
      ['Napoleon did not sit for him. The face is pale and motionless, like that of an idol. The official who looks at the picture for the court finds it Gothic and barbarous, and not at all like the Emperor.','Napoleon saß ihm nicht Modell. Das Gesicht ist blass und unbewegt wie das eines Götzen. Der Gutachter des Hofes findet das Bild gotisch und barbarisch und dem Kaiser gar nicht ähnlich.'],
      ['Skin smooth as porcelain, blended with a soft brush.','Haut glatt wie Porzellan, mit weichem Pinsel vertrieben.'],['lead','vermilion','ochre']],
    ['1806','easel','last',[paris,rome],
      ['Bad news on the way to Rome','Schlechte Nachricht auf dem Weg nach Rom'],
      ['In September 1806 he can at last set out for Rome. On the journey he hears how the critics at the Salon mock his picture. He is deeply hurt and stays in Italy for eighteen years.','Im September 1806 kann er endlich nach Rom aufbrechen. Unterwegs erfährt er, wie die Kritiker im Salon sein Bild verspotten. Er ist tief getroffen und bleibt achtzehn Jahre in Italien.'],
      ['The parliament bought it all the same.','Das Parlament kaufte es trotzdem.'],['lead'],{lines:[[paris.at,rome.at]]}],
    ['1867','room','rest',[paris],
      ['From outcast to master','Vom Verspotteten zum Meister'],
      ['In 1824 he returns in triumph and becomes the head of the French school. He dies in Paris in 1867, aged 86. The picture came to the Invalides in 1832 and hangs there today in the Army Museum.','1824 kehrt er im Triumph zurück und wird das Haupt der französischen Schule. Er stirbt 1867 mit 86 Jahren in Paris. Das Bild kam 1832 ins Hôtel des Invalides und hängt dort heute im Armeemuseum.'],
      ['Today it is one of the best-known faces of the Empire.','Heute ist es eines der bekanntesten Gesichter des Kaiserreichs.'],[],{note:guessed}]
  ],
  layers:{throne:work(.032,'ground','throne','carpet'),robe:work(.022,'red','ermine'),signs:work(.013,'gold','sceptres'),face:work(.01,'face')}
})
