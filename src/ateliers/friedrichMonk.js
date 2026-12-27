// Caspar David Friedrich paints the Monk by the Sea. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/friedrichMonk.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const greifswald=place(13.38,54.1,'Greifswald'),dresden=place(13.74,51.05,'Dresden'),berlin=place(13.4,52.52,'Berlin'),rugen=place(13.45,54.4,'Rügen')
export const friedrichMonk=story('friedrichMonk',{
  work:'friedrich-the-monk-by-the-sea',outline,line:'#4a3a2c',
  artist:['Caspar David Friedrich','Caspar David Friedrich'],title:['The Monk by the Sea','Der Mönch am Meer'],
  parts:['ground','light','gloom','sea','dune','monk'],primed:['#cdb48f','#b99c76'],under:[[24,28,42],[56,66,98],[112,124,160],[184,196,214]],
  details:{
    0:['Oil on canvas, 1.10 by 1.715 metres. It hangs in the Alte Nationalgalerie in Berlin beside the Abbey among Oak Trees.','Öl auf Leinwand, 1,10 mal 1,715 Meter. Das Bild hängt in der Alten Nationalgalerie in Berlin neben der Abtei im Eichwald.'],
    1:['Visitors to his studio saw the picture change over two years. Once there was a moon in the sky, once a morning star. In the end he took out everything that tells a story.','Besucher sahen, wie sich das Bild über zwei Jahre veränderte. Einmal stand ein Mond am Himmel, einmal der Morgenstern. Am Ende nahm er alles weg, was etwas erzählt.'],
    2:['The horizon runs straight from edge to edge, and nothing holds it at the sides. In 1810 that was a shock. The eye finds no place to rest.','Der Horizont läuft gerade von Rand zu Rand, und nichts hält ihn an den Seiten. 1810 war das ein Schock. Das Auge findet keinen Halt.'],
    5:['In the Abbey a coffin is carried through the snow. Some therefore see in the pair one story: first the monk thinks of death, then he is buried.','Auf der Abtei wird ein Sarg durch den Schnee getragen. Manche sehen in dem Paar darum eine Geschichte: Erst denkt der Mönch an den Tod, dann wird er begraben.'],
    6:['The text in the newspaper was begun by Clemens Brentano and Achim von Arnim. Kleist changed it so much that they complained. The most famous words are his.','Den Text für die Zeitung begannen Clemens Brentano und Achim von Arnim. Kleist änderte ihn so stark, dass sie sich beschwerten. Die berühmtesten Worte sind von ihm.']
  },
  chapters:[
    ['1808','room','ground',[greifswald,dresden],
      ['Two pictures from one roll','Zwei Bilder von einer Rolle'],
      ['Friedrich, from Greifswald on the Baltic, has lived in Dresden for ten years. In 1808 he begins two large pictures on canvas from the same roll: this one and the Abbey among Oak Trees. They belong together.','Friedrich aus Greifswald an der Ostsee lebt seit zehn Jahren in Dresden. 1808 beginnt er zwei große Bilder auf Leinwand von derselben Rolle: dieses und die Abtei im Eichwald. Sie gehören zusammen.'],
      ['Fine linen with three grounds, the first red, the others light brown.','Feines Leinen mit drei Grundierungen, die erste rot, die anderen hellbraun.'],['redochre','ochre'],
      {lines:[[greifswald.at,dresden.at]],note:['The painter is his self-portrait in chalk of 1800. The easel was added.','Der Maler ist sein Selbstbildnis in Kreide von 1800. Die Staffelei ist ergänzt.']}],
    ['1808',[.5,.5,1.05],'drawing',[rugen,dresden],
      ['Three ships that vanished','Drei Schiffe, die verschwanden'],
      ['From Rügen he brings long drawings of the coast. The shore of one returns here. Infrared light shows that he had also planned three sailing ships. He gave them up, and the sea became empty.','Von Rügen bringt er lange Zeichnungen der Küste mit. Das Ufer einer davon kehrt hier wieder. Infrarotlicht zeigt, dass er auch drei Segelschiffe geplant hatte. Er gab sie auf, und das Meer wurde leer.'],
      ['He draws in pencil on the ground, very exactly.','Er zeichnet mit Bleistift auf den Grund, sehr genau.'],['black'],{lines:[[rugen.at,dresden.at]]}],
    ['1809',[.5,.28,1.05],'sky',[dresden],
      ['Most of it is sky','Fast alles ist Himmel'],
      ['No tree and no rock leads into the picture, as painters then expected. More than three quarters are air. First the sky was dark blue. Only later he added the light in the middle.','Kein Baum und kein Fels führt ins Bild, wie es damals üblich war. Mehr als drei Viertel sind Luft. Zuerst war der Himmel dunkelblau. Erst später kam das Licht in der Mitte dazu.'],
      ['Smalt, a blue glass, lets the ground shine through. Light blue, pink and white follow.','Smalte, ein blaues Glas, lässt den Grund durchscheinen. Hellblau, Rosa und Weiß folgen.'],['smalt','lead','ochre']],
    ['1809',[.5,.62,.85],'gloom',[rugen,dresden],
      ['A wall of cloud','Eine Wand aus Wolken'],
      ['Above the water the air grows dark. Fog, night or a storm that leaves? Nobody can tell. No line of the brush can be seen, the colour seems to have breathed itself onto the canvas.','Über dem Wasser wird die Luft dunkel. Nebel, Nacht oder ein abziehender Sturm? Niemand kann es sagen. Kein Pinselstrich ist zu sehen, die Farbe wirkt wie aufgehaucht.'],
      ['Only one or two very thin coats of paint.','Nur eine oder zwei sehr dünne Farbschichten.'],['smalt','black']],
    ['1809',[.42,.9,.3],'shore',[rugen],
      ['White dunes, black water','Weiße Dünen, schwarzes Wasser'],
      ['The shore is a narrow strip of pale sand. Behind it lies the Baltic, almost black, with small white crests. Gulls fly above. Ships stood for the journey of life with Friedrich. Here there is none.','Das Ufer ist ein schmaler Streifen heller Sand. Dahinter liegt die Ostsee, fast schwarz, mit kleinen weißen Kämmen. Möwen fliegen darüber. Schiffe stehen bei Friedrich für die Lebensreise. Hier fehlen sie.'],
      ['Single white dabs are the waves and the birds.','Einzelne weiße Tupfer sind Wellen und Vögel.'],['black','lead','ochre']],
    ['1810',[.36,.86,.24],'monk',[dresden,berlin],
      ['The only upright line','Die einzige Senkrechte'],
      ['The man is tiny, yet everything turns on him. He holds his chin and looks out. The figure goes back to a drawing book that copied Saint Paul by Raphael. Some see the painter himself in him.','Der Mann ist winzig, und doch hängt alles an ihm. Er stützt das Kinn und blickt hinaus. Die Figur geht auf ein Zeichenbuch zurück, das den Paulus von Raffael nachahmt. Manche sehen in ihm den Maler selbst.'],
      ['A few strokes of brown and black, and a dab for the head.','Ein paar Striche in Braun und Schwarz und ein Tupfer für den Kopf.'],['umber','black','ochre']],
    ['1810','easel','last',[dresden,berlin],
      ['As if the eyelids were cut away','Als wären die Lider weggeschnitten'],
      ['In autumn 1810 both pictures hang in the Berlin Academy. Heinrich von Kleist writes in his newspaper that it is as if one’s eyelids had been cut away. King Frederick William III buys the pair, and Friedrich is famous.','Im Herbst 1810 hängen beide Bilder in der Berliner Akademie. Heinrich von Kleist schreibt in seiner Zeitung, es sei, als ob einem die Augenlider weggeschnitten wären. König Friedrich Wilhelm III. kauft das Paar, und Friedrich ist berühmt.'],
      ['Finished with a varnish of egg white.','Zum Schluss ein Firnis aus Eiweiß.'],[],{lines:[[dresden.at,berlin.at]]}],
    ['2016','room','rest',[berlin],
      ['The monk comes back','Der Mönch kehrt zurück'],
      ['Old repairs and seven yellow varnishes had turned the sky milky and grey. For three years restorers in Berlin remove them. Since 2016 the cool blue is back in the Alte Nationalgalerie.','Alte Ausbesserungen und sieben vergilbte Firnisse hatten den Himmel milchig und grau gemacht. Drei Jahre lang nehmen Restauratorinnen in Berlin sie ab. Seit 2016 ist das kühle Blau in der Alten Nationalgalerie zurück.'],
      ['Nearly all of his own paint has survived.','Fast seine ganze eigene Malerei ist erhalten.'],[],{note:guessed}]
  ],
  layers:{sky:[...work(.05,'ground','light')],gloom:work(.045,'gloom'),shore:work(.02,'sea','dune'),monk:work(.008,'monk')}
})
