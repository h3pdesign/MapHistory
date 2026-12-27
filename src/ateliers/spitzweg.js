// Spitzweg paints the Poor Poet. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/spitzweg.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const munich=place(11.58,48.14,'Munich','München'),venice=place(12.34,45.44,'Venice','Venedig'),paris=place(2.35,48.86,'Paris'),berlin=place(13.4,52.52,'Berlin')
export const spitzweg=story('spitzweg',{
  work:'spitzweg-the-poor-poet',outline,line:'#3a2c20',
  artist:['Carl Spitzweg','Carl Spitzweg'],title:['The Poor Poet','Der arme Poet'],
  parts:['ground','wall','roof','window','floor','stove','umbrella','bed','poet','books'],primed:['#dccca8','#c6b388'],under:[[42,30,20],[92,70,46],[152,122,84],[214,190,150]],
  details:{
    0:['Oil on canvas, 36.2 by 44.6 centimetres. It belongs to the Neue Pinakothek in Munich, a gift of his nephew Eugen in 1887.','Öl auf Leinwand, 36,2 mal 44,6 Zentimeter. Das Bild gehört der Neuen Pinakothek in München, ein Geschenk seines Neffen Eugen von 1887.'],
    1:['For a model people have named the Munich poet Mathias Etenhueber, who lived a hundred years earlier and was always short of money.','Als Vorbild nannte man den Münchner Dichter Mathias Etenhueber, der hundert Jahre früher lebte und immer in Geldnot war.'],
    4:['One of the big books is called Gradus ad Parnassum, steps to the mountain of the Muses. It was a school book for writing Latin verse.','Eines der großen Bücher heißt Gradus ad Parnassum, Stufen zum Berg der Musen. Es war ein Schulbuch für lateinische Verse.'],
    6:['It was one of the first pictures he showed to the public. After the bad reviews he never signed one with his full name again, people say.','Es war eines der ersten Bilder, die er öffentlich zeigte. Nach den schlechten Kritiken soll er nie wieder mit vollem Namen unterschrieben haben.'],
    7:['In 1976 the artist Ulay took the Berlin version off the wall and hung it in the flat of a Turkish family, as a protest. He gave it back the same day. In 1989 it was stolen for good.','1976 nahm der Künstler Ulay die Berliner Fassung von der Wand und hängte sie als Protest in die Wohnung einer türkischen Familie. Er gab sie am selben Tag zurück. 1989 verschwand sie endgültig.']
  },
  chapters:[
    ['1833','room','ground',[munich],
      ['A pharmacist gives notice','Ein Apotheker kündigt'],
      ['Carl Spitzweg from Munich is trained as a pharmacist, because his father wishes it. During an illness in 1833 he begins to paint. He inherits money, leaves the pharmacy and teaches himself everything.','Carl Spitzweg aus München wird Apotheker, weil der Vater es will. Während einer Krankheit 1833 beginnt er zu malen. Er erbt Geld, verlässt die Apotheke und bringt sich alles selbst bei.'],
      ['A tiny canvas, 36 by 45 centimetres.','Eine winzige Leinwand, 36 mal 45 Zentimeter.'],['ochre','lead'],{note:['The painter is his own self-portrait of about 1842. The easel was added.','Der Maler ist sein eigenes Selbstbildnis, um 1842. Die Staffelei ist ergänzt.']}],
    ['1839',[.5,.5,1.05],'drawing',[munich],
      ['Under the roof','Unter dem Dach'],
      ['An attic somewhere in Munich. Someone lives here who owns almost nothing but books. Spitzweg draws people like him with a sharp pen, as others do for satirical papers.','Eine Dachkammer irgendwo in München. Hier wohnt einer, der fast nichts hat außer Büchern. Spitzweg zeichnet solche Leute mit spitzer Feder, wie andere für Witzblätter.'],
      ['Slanting beams press the room together.','Schräge Balken drücken den Raum zusammen.'],['black']],
    ['1839',[.45,.35,1],'attic',[munich],
      ['Snow on the roofs','Schnee auf den Dächern'],
      ['Cold light falls through the small window onto roofs outside. A line with a towel hangs across the room. Everything is brown and grey, and yet it is cosy.','Durch das kleine Fenster fällt kaltes Licht, draußen liegen Dächer. Quer durch den Raum hängt eine Leine mit einem Tuch. Alles ist braun und grau, und doch ist es gemütlich.'],
      ['Warm browns inside, cool white at the window.','Drinnen warmes Braun, am Fenster kühles Weiß.'],['umber','ochre','lead']],
    ['1839',[.22,.62,.65],'stove',[munich],
      ['Poems for the fire','Gedichte für den Ofen'],
      ['The stove is cold, his hat hangs on the pipe. In front of it lies a bundle of his own manuscripts. On one stands in Latin: third bundle of my works. He seems to burn them for warmth.','Der Ofen ist kalt, am Rohr hängt der Hut. Davor liegt ein Bündel eigener Manuskripte. Auf einem steht auf Latein: drittes Bündel meiner Werke. Er verheizt sie wohl, um sich zu wärmen.'],
      ['Green-black tiles, and white paper in the opening.','Grünschwarze Kacheln und weißes Papier in der Öffnung.'],['black','green','lead']],
    ['1839',[.58,.36,.55],'umbrella',[munich],
      ['An umbrella for a sky','Ein Schirm als Himmel'],
      ['The roof leaks, so he hangs up an umbrella over the bed. On the wall he has scratched the metre of a verse. The great books beside him are his only furniture.','Das Dach ist undicht, also hängt er einen Schirm über das Bett. An die Wand hat er das Versmaß eines Gedichts gekratzt. Die dicken Bücher neben ihm sind seine einzigen Möbel.'],
      ['One dark shape in the middle holds the picture together.','Eine dunkle Form in der Mitte hält das Bild zusammen.'],['black','umber','vermilion']],
    ['1839',[.66,.62,.5],'poet',[munich],
      ['Counting feet or catching a flea?','Versfüße zählen oder Floh fangen?'],
      ['In nightcap and old coat he holds the quill between his teeth. What are his fingers doing? Perhaps he counts the beats of a line. Perhaps he has just caught a flea.','Mit Schlafmütze und altem Rock hält er die Feder zwischen den Zähnen. Was machen seine Finger? Vielleicht zählt er die Hebungen eines Verses. Vielleicht hat er gerade einen Floh erwischt.'],
      ['White pillows with blue and yellow shadows.','Weiße Kissen mit blauen und gelben Schatten.'],['lead','ochre','lake']],
    ['1839','easel','last',[munich,venice,paris],
      ['Laughed at in the art society','Im Kunstverein verlacht'],
      ['In 1839 the Munich art society shows the picture, and the critics do not like it. Is he mocking poetry? Spitzweg is hurt. He travels a lot, to Venice, Paris and London, and paints on with wit.','1839 zeigt der Münchner Kunstverein das Bild, und die Kritik mag es nicht. Verspottet er die Dichtung? Spitzweg ist gekränkt. Er reist viel, nach Venedig, Paris und London, und malt mit Witz weiter.'],
      ['Later he often signs with a little bread roll, a Spitzweck.','Später signiert er oft mit einem Brötchen, einem Spitzweck.'],['black'],{lines:[[munich.at,venice.at],[munich.at,paris.at]]}],
    ['1989','room','rest',[munich,berlin],
      ['Stolen twice','Zweimal gestohlen'],
      ['Spitzweg dies in Munich in 1885. Two years later his nephew gives the picture to the city’s museum. A second version hung in Berlin. In 1989 it was stolen there and has never been found.','Spitzweg stirbt 1885 in München. Zwei Jahre später schenkt sein Neffe das Bild dem Münchner Museum. Eine zweite Fassung hing in Berlin. 1989 wurde sie dort gestohlen und ist bis heute verschwunden.'],
      ['Few pictures are so well loved in Germany.','Nur wenige Bilder sind in Deutschland so beliebt.'],[],{lines:[[munich.at,berlin.at]],note:guessed}]
  ],
  layers:{attic:work(.03,'ground','wall','roof','window','floor'),stove:work(.016,'stove'),umbrella:work(.013,'umbrella','books'),poet:work(.012,'bed','poet')}
})
