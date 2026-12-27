// Raphael paints the Sistine Madonna. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/raphael.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const urbino=place(12.64,43.73,'Urbino'),florence=place(11.26,43.77,'Florence','Florenz'),rome=place(12.48,41.9,'Rome','Rom'),piacenza=place(9.7,45.05,'Piacenza'),dresden=place(13.74,51.05,'Dresden'),moscow=place(37.62,55.75,'Moscow','Moskau')
export const raphael=story('raphael',{
  work:'raphael-sistine-madonna',outline,line:'#40301f',
  artist:['Raphael','Raffael'],title:['Sistine Madonna','Sixtinische Madonna'],
  parts:['ground','curtain','clouds','sixtus','barbara','cloak','robe','madonna','child','angels'],primed:['#e6dcc8','#d6c9b0'],under:[[58,44,32],[112,90,66],[168,144,112],[222,206,178]],
  details:{
    0:['Oil on canvas, about 2.70 by 2.01 metres. It hangs in the Gemäldegalerie Alte Meister in Dresden, on a wall of its own.','Öl auf Leinwand, etwa 2,70 mal 2,01 Meter. Das Bild hängt in der Gemäldegalerie Alte Meister in Dresden, an einer eigenen Wand.'],
    1:['It has nothing to do with the Sistine Chapel. The name comes from Saint Sixtus, a pope of the third century who died for his faith. His relics were kept in Piacenza.','Mit der Sixtinischen Kapelle hat es nichts zu tun. Der Name kommt vom heiligen Sixtus, einem Papst des 3. Jahrhunderts, der für seinen Glauben starb. Seine Reliquien lagen in Piacenza.'],
    2:['The sill at the bottom belongs to our world. On it stand the tiara and the elbows of the angels. So the vision seems to begin right behind the altar.','Die Brüstung unten gehört zu unserer Welt. Auf ihr stehen die Tiara und die Ellbogen der Engel. So beginnt die Erscheinung scheinbar gleich hinter dem Altar.'],
    5:['No sketch for the whole picture has come down to us. That is rare with Raphael, who usually prepared everything on paper.','Keine Skizze für das ganze Bild ist erhalten. Das ist selten bei Raffael, der sonst alles auf Papier vorbereitete.'],
    7:['For the monks in Piacenza a copy was painted, which still hangs in their church. In 1822 Jakob Schlesinger traced the original in full size, and German Romantics revered it like a relic.','Für die Mönche in Piacenza wurde eine Kopie gemalt, die noch in ihrer Kirche hängt. 1822 pauste Jakob Schlesinger das Original in voller Größe ab. Die deutschen Romantiker verehrten es wie eine Reliquie.']
  },
  chapters:[
    ['1483','room','ground',[urbino,florence,rome],
      ['A painter’s son from Urbino','Ein Malersohn aus Urbino'],
      ['Raffaello Santi is born in Urbino in 1483 and learns early in his father’s workshop. In Florence he studies Leonardo and Michelangelo. In 1508 Pope Julius II calls him to Rome to paint his rooms.','Raffaello Santi wird 1483 in Urbino geboren und lernt früh in der Werkstatt des Vaters. In Florenz studiert er Leonardo und Michelangelo. 1508 ruft ihn Papst Julius II. nach Rom, um seine Gemächer auszumalen.'],
      ['A large canvas is ready. For altars, painters still mostly used wood.','Eine große Leinwand steht bereit. Für Altäre nahm man sonst meist noch Holz.'],['lead'],
      {lines:[[urbino.at,florence.at],[florence.at,rome.at]],note:['The studio was imagined by Ingres in Raphael and the Fornarina, 1814. The picture on the easel was exchanged.','Das Atelier hat sich Ingres 1814 in Raffael und die Fornarina ausgemalt. Das Bild auf der Staffelei wurde ausgetauscht.']}],
    ['1512',[.5,.5,1.15],'drawing',[rome,piacenza],
      ['Thanks to a town','Dank an eine Stadt'],
      ['In 1512 Piacenza joins the Papal States. The Pope most likely orders the picture for the church of San Sisto there. It is to stand over the high altar, 2.70 metres tall.','1512 schließt sich Piacenza dem Kirchenstaat an. Der Papst bestellt das Bild wohl für die dortige Kirche San Sisto. Es soll über dem Hochaltar stehen, 2,70 Meter hoch.'],
      ['Three figures form a triangle, and the eye rises to the child.','Drei Figuren bilden ein Dreieck, und der Blick steigt zum Kind.'],['coal'],{lines:[[rome.at,piacenza.at]]}],
    ['1512',[.5,.25,1.05],'heaven',[rome],
      ['A curtain opens','Ein Vorhang öffnet sich'],
      ['Two green curtains on a thin rod are drawn aside, as in a theatre. Behind them lies light, not landscape. Seen closely, the clouds are made of the faces of angels.','Zwei grüne Vorhänge an einer dünnen Stange sind beiseitegezogen wie im Theater. Dahinter liegt Licht, keine Landschaft. Aus der Nähe bestehen die Wolken aus Engelsgesichtern.'],
      ['The green holds malachite and orpiment, the white a breath of blue and red.','Im Grün stecken Malachit und Auripigment, im Weiß ein Hauch von Blau und Rot.'],['malachite','orpiment','lead']],
    ['1512',[.22,.65,.62],'sixtus',[rome,piacenza],
      ['A pope with a familiar face','Ein Papst mit bekanntem Gesicht'],
      ['Saint Sixtus shows the people to Mary and points out of the picture. His features recall those of Julius II, and the acorns on his mantle are the sign of the Pope’s family. His tiara stands on the sill.','Der heilige Sixtus empfiehlt Maria die Menschen und weist aus dem Bild heraus. Seine Züge erinnern an Julius II., und die Eicheln auf seinem Mantel sind das Zeichen der Papstfamilie. Seine Tiara steht auf der Brüstung.'],
      ['The golden mantle is ochre over a trace of green earth.','Der goldene Mantel ist Ocker mit etwas grüner Erde.'],['ochre','green','lead']],
    ['1512',[.76,.6,.62],'barbara',[rome,piacenza],
      ['Barbara looks down','Barbara blickt hinab'],
      ['Saint Barbara was honoured at the same altar. Part of her tower shows behind the curtain. She lowers her eyes to the two little angels, and so our gaze follows her.','Die heilige Barbara wurde am selben Altar verehrt. Hinter dem Vorhang schaut ein Stück ihres Turms hervor. Sie senkt den Blick zu den beiden kleinen Engeln, und unser Auge folgt ihr.'],
      ['Yellow silk with lead-tin yellow, and red with vermilion.','Gelbe Seide mit Bleizinngelb, dazu Rot mit Zinnober.'],['tin','vermilion','ultramarine']],
    ['1513',[.5,.35,.6],'madonna',[rome],
      ['She walks towards us','Sie kommt auf uns zu'],
      ['Mary does not sit on a throne. She walks barefoot on the clouds, and her veil fills with wind. Mother and child look grave, perhaps because they face a cross on the other side of the church.','Maria sitzt nicht auf einem Thron. Sie geht barfuß über die Wolken, und Wind bläht ihren Schleier. Mutter und Kind blicken ernst, vielleicht weil ihnen in der Kirche ein Kreuz gegenüberstand.'],
      ['The robe is ultramarine with lead white. The faces come last.','Der Mantel ist Ultramarin mit Bleiweiß. Die Gesichter kommen zuletzt.'],['ultramarine','lead','vermilion']],
    ['1513',[.52,.88,.62],'angels',[rome,piacenza],
      ['Two late guests','Zwei späte Gäste'],
      ['The two little angels at the lower edge were painted last, over the finished clouds. Bored or dreaming, they lean on the sill. Today they appear on cards and cups all over the world.','Die zwei kleinen Engel am unteren Rand kamen zuletzt, über die fertigen Wolken. Gelangweilt oder verträumt lehnen sie auf der Brüstung. Heute kennt man sie von Karten und Tassen in aller Welt.'],
      ['A few light strokes over the white. Then the picture is done.','Ein paar leichte Striche über dem Weiß. Dann ist das Bild fertig.'],['earths','lake']],
    ['1754','easel','last',[piacenza,dresden,moscow],
      ['Make room for the great Raphael','Platz für den großen Raffael'],
      ['Raphael dies in Rome in 1520, aged 37. In 1754 Augustus III of Saxony buys the picture for his gallery after two years of bargaining. In 1945 it is taken to Moscow and returns to Dresden in 1955.','Raffael stirbt 1520 mit 37 Jahren in Rom. 1754 kauft August III. von Sachsen das Bild nach zwei Jahren Verhandlung für seine Galerie. 1945 kommt es nach Moskau und kehrt 1955 nach Dresden zurück.'],
      ['It arrived in Dresden on 1 March 1754.','Am 1. März 1754 traf es in Dresden ein.'],[],{lines:[[piacenza.at,dresden.at]],note:guessed}]
  ],
  layers:{heaven:work(.032,'curtain','ground','clouds'),sixtus:work(.02,'sixtus'),barbara:work(.018,'barbara'),madonna:work(.015,'cloak#6f86a8','robe','madonna','child'),angels:work(.012,'angels')}
})
