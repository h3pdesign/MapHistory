// Gustave Courbet paints A Burial at Ornans. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/courbet.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const ornans=place(6.14,47.11,'Ornans'),paris=place(2.35,48.86,'Paris'),besancon=place(6.02,47.24,'Besançon'),dijon=place(5.04,47.32,'Dijon'),vevey=place(6.86,46.45,'La Tour-de-Peilz')
export const courbet=story('courbet',{
  work:'courbet-a-burial-at-ornans',outline,line:'#e6dcc4',
  artist:['Gustave Courbet','Gustave Courbet'],title:['A Burial at Ornans','Ein Begräbnis in Ornans'],
  parts:['ground','hills','grave','mourners','white','beadles','gravedigger','veteran','dog','cross'],primed:['#4a3a2a','#372a1e'],under:[[20,16,13],[44,34,25],[92,74,55],[176,152,120]],
  details:{
    0:['Oil on canvas, 3.15 by 6.68 metres, sewn from three lengths and a strip on top. It hangs in the Musée d’Orsay in Paris.','Öl auf Leinwand, 3,15 mal 6,68 Meter, aus drei Bahnen und einem Streifen oben genäht. Das Bild hängt im Musée d’Orsay in Paris.'],
    1:['X-rays show that the train of people was first arranged in another way. Courbet moved the priest by 28 centimetres and added some mourners without any drawing.','Röntgenbilder zeigen, dass der Zug zuerst anders geordnet war. Courbet verschob den Priester um 28 Zentimeter und fügte Trauernde ohne Vorzeichnung hinzu.'],
    3:['About fifty people stand here, men on one side and women on the other, as in church. The village had opened its new cemetery only in 1848.','Etwa fünfzig Menschen stehen hier, Männer und Frauen getrennt wie in der Kirche. Den neuen Friedhof hatte das Dorf erst 1848 eröffnet.'],
    5:['The old man in blue wears the clothes of 1793. It is probably a greeting to Courbet’s grandfather, a man of the Revolution who had died in 1848.','Der alte Mann in Blau trägt die Kleider von 1793. Es ist wohl ein Gruß an Courbets Großvater, einen Mann der Revolution, der 1848 gestorben war.'],
    7:['In 1984 the canvas got twelve new coats of varnish, which turned yellow. From 2024 the museum restored it before the eyes of the visitors.','1984 bekam das Bild zwölf neue Schichten Firnis, die gelb wurden. Ab 2024 restaurierte es das Museum vor den Augen der Besucher.']
  },
  chapters:[
    ['1819','room','ground',[ornans,paris],
      ['A farmer’s son from the Jura','Ein Bauernsohn aus dem Jura'],
      ['Gustave Courbet is born in Ornans in 1819. At twenty he goes to Paris and learns mostly by copying old masters in the Louvre. He speaks with the accent of his valley and is proud of it.','Gustave Courbet wird 1819 in Ornans geboren. Mit zwanzig geht er nach Paris und lernt vor allem, indem er im Louvre alte Meister kopiert. Er spricht den Dialekt seines Tals und ist stolz darauf.'],
      ['He likes to begin on a dark ground and work up to the light.','Er beginnt gern auf dunklem Grund und arbeitet sich zum Licht vor.'],['umber'],
      {lines:[[ornans.at,paris.at]],note:['The studio is his own great picture The Painter’s Studio of 1855, cropped. The landscape on the easel was exchanged.','Das Atelier ist ein Ausschnitt aus seinem großen Bild Das Atelier des Malers von 1855. Die Landschaft auf der Staffelei wurde ausgetauscht.']}],
    ['1849',[.5,.5,1.02],'drawing',[ornans],
      ['Seven metres in a village','Sieben Meter in einem Dorf'],
      ['A medal at the Salon gives him the right to show what he likes. In the winter he stretches a canvas of 3.15 by 6.68 metres in Ornans. The room is so narrow that he can hardly step back.','Eine Medaille im Salon gibt ihm das Recht, zu zeigen, was er will. Im Winter spannt er in Ornans eine Leinwand von 3,15 mal 6,68 Metern auf. Der Raum ist so eng, dass er kaum zurücktreten kann.'],
      ['The figures stand in a long row, as in a village photograph.','Die Figuren stehen in einer langen Reihe wie auf einem Dorffoto.'],['chalk']],
    ['1849',[.5,.35,.8],'hills',[ornans],
      ['The cliffs of home','Die Felsen der Heimat'],
      ['The pale rocks above the valley of the Loue close the scene like a wall. The sky is heavy. Only the crucifix rises above the horizon, over a grave whose dead we do not know.','Die hellen Felsen über dem Tal der Loue schließen die Szene wie eine Mauer. Der Himmel ist schwer. Nur das Kruzifix ragt über den Horizont, über einem Grab, dessen Toten wir nicht kennen.'],
      ['Sky and rock are laid in with broad strokes.','Himmel und Felsen legt er mit breiten Strichen an.'],['lead','ochre','black']],
    ['1849',[.72,.55,.55],'mourners',[ornans],
      ['The whole village sits for him','Das ganze Dorf sitzt Modell'],
      ['Mayor, priest and neighbours come one after the other to be painted, life-size. His father, his mother and his sisters are among them. Everybody wants to be in the picture.','Bürgermeister, Pfarrer und Nachbarn kommen nacheinander, um sich malen zu lassen, in Lebensgröße. Sein Vater, seine Mutter und seine Schwestern sind dabei. Jeder will auf das Bild.'],
      ['Black beside black. Each coat gets its own tone.','Schwarz neben Schwarz. Jeder Rock bekommt seinen eigenen Ton.'],['black','umber']],
    ['1850',[.24,.55,.45],'church',[ornans],
      ['Red noses','Rote Nasen'],
      ['The two beadles in red look as if they had been drinking. The choirboys are bored. No one floats to heaven here, and that is what the critics will not forgive.','Die beiden Kirchendiener in Rot sehen aus, als hätten sie getrunken. Die Messdiener langweilen sich. Hier schwebt niemand gen Himmel, und genau das wird die Kritik nicht verzeihen.'],
      ['White shirts and red robes are the only bright colours.','Weiße Hemden und rote Roben sind die einzigen hellen Farben.'],['vermilion','lead','lake']],
    ['1850',[.54,.72,.5],'grave',[ornans],
      ['A dog at the grave','Ein Hund am Grab'],
      ['The gravedigger kneels and waits. An old man in the dress of the Revolution stretches out his hand. A dog looks away. The open grave is cut by the edge of the picture, right before our feet.','Der Totengräber kniet und wartet. Ein Alter in der Tracht der Revolution streckt die Hand aus. Ein Hund schaut weg. Das offene Grab ist vom Bildrand angeschnitten, direkt vor unseren Füßen.'],
      ['Earth is painted with earth, thick and rough.','Erde wird mit Erdfarben gemalt, dick und rau.'],['earths','ochre','lead']],
    ['1850','easel','last',[ornans,besancon,dijon,paris],
      ['Scandal in Paris','Skandal in Paris'],
      ['He first shows the picture in Besançon and Dijon. At the Salon in Paris critics speak of vulgar ugliness, for this size belongs to kings and gods. Courbet says he buried Romanticism in Ornans.','Zuerst zeigt er das Bild in Besançon und Dijon. Im Pariser Salon spricht die Kritik von vulgärer Hässlichkeit, denn dieses Format gehört Königen und Göttern. Courbet sagt, er habe in Ornans die Romantik begraben.'],
      ['Last touches of light on faces and linen.','Letzte Lichter auf Gesichtern und Leinen.'],['lead'],{lines:[[ornans.at,besancon.at],[besancon.at,dijon.at],[dijon.at,paris.at]]}],
    ['1877','room','rest',[paris,vevey,ornans],
      ['Exile by the lake','Exil am See'],
      ['After the Paris Commune of 1871 he goes to prison and is to pay for the toppled Vendôme Column. He flees to Switzerland and dies there in 1877. His sister Juliette gives the Burial to the state in 1881. It hangs in the Musée d’Orsay.','Nach der Pariser Kommune von 1871 kommt er in Haft und soll für die gestürzte Vendôme-Säule zahlen. Er flieht in die Schweiz und stirbt dort 1877. Seine Schwester Juliette schenkt das Begräbnis 1881 dem Staat. Es hängt im Musée d’Orsay.'],
      ['More than forty people, all of them real.','Mehr als vierzig Menschen, und alle sind echt.'],[],{lines:[[paris.at,vevey.at]],note:guessed}]
  ],
  layers:{hills:work(.02,'ground','hills'),mourners:work(.014,'mourners'),church:work(.01,'white','beadles','cross'),grave:work(.012,'grave','gravedigger','veteran','dog')}
})
