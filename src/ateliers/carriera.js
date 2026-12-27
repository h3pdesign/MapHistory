// Rosalba Carriera draws herself as an old woman, in pastel. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/carriera.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const venice=place(12.34,45.44,'Venice','Venedig'),rome=place(12.48,41.9,'Rome','Rom'),paris=place(2.35,48.86,'Paris'),vienna=place(16.37,48.21,'Vienna','Wien'),dresden=place(13.74,51.05,'Dresden')
const chalks=[['#e9dfd0','White chalk','Weiße Kreide'],['#a8573f','Red chalk','Rötel'],['#3a332d','Black chalk','Schwarze Kreide']]
export const carriera=story('carriera',{
  work:'carriera-self-portrait-as-an-old-woman',outline,line:'#3a332d',chalk:true,
  artist:['Rosalba Carriera','Rosalba Carriera'],title:['Self-Portrait as an Old Woman','Selbstbildnis im Alter'],
  parts:['ground','cloak','skin','hair','laurel'],primed:['#98a3aa','#848f97'],under:[[52,50,50],[104,102,102],[152,154,156],[206,204,200]],
  details:{
    0:['Pastel on paper, about 31 by 25 centimetres. It belongs to the Gallerie dell’Accademia in Venice.','Pastell auf Papier, etwa 31 mal 25 Zentimeter. Das Bild gehört den Gallerie dell’Accademia in Venedig.'],
    1:['In a letter of 1719 she tells what bound her chalks: tailor’s chalk and ground shells instead of gum. Too much glue makes a stick hard, too little makes it crumble.','In einem Brief von 1719 verrät sie, was ihre Stifte bindet: Schneiderkreide und gemahlene Muscheln statt Gummi. Zu viel Leim macht den Stift hart, zu wenig lässt ihn bröseln.'],
    2:['Her sister Giovanna helped her with backgrounds and clothes and travelled with her to Paris. When Giovanna died in 1738, Rosalba did not work for months.','Ihre Schwester Giovanna half bei Hintergrund und Kleidern und reiste mit nach Paris. Als Giovanna 1738 starb, arbeitete Rosalba monatelang nicht.'],
    3:['A pastel does not yellow, because there is no oil in it. Her colours are as fresh as on the first day, as long as nobody shakes the sheet.','Ein Pastell vergilbt nicht, denn es enthält kein Öl. Ihre Farben sind frisch wie am ersten Tag, solange niemand das Blatt erschüttert.'],
    6:['The operation for cataract was in May 1749. The doctor pushed the cloudy lens aside with a needle, without anaesthetic. A second try helped only briefly.','Die Operation am grauen Star war im Mai 1749. Der Arzt schob die trübe Linse mit einer Nadel zur Seite, ohne Betäubung. Ein zweiter Versuch half nur kurz.']
  },
  chapters:[
    ['1673','room','ground',[venice],
      ['Lace and snuffboxes','Spitze und Tabakdosen'],
      ['Rosalba Carriera is born in Venice in 1673, the daughter of a clerk and a lace maker. She draws patterns for lace and paints tiny portraits on the lids of snuffboxes for travellers.','Rosalba Carriera wird 1673 in Venedig geboren, als Tochter eines Schreibers und einer Spitzenmacherin. Sie zeichnet Muster für Spitzen und malt für Reisende winzige Bildnisse auf die Deckel von Tabakdosen.'],
      ['Her ground is blue paper, pasted on canvas.','Ihr Grund ist blaues Papier, auf Leinwand geklebt.'],[['#8d9aa2','Blue paper','Blaues Papier']],
      {note:['The studio is her self-portrait with the portrait of her sister. In its place she holds our picture here.','Das Atelier ist ihr Selbstbildnis mit dem Bildnis der Schwester. An dessen Stelle hält sie hier unser Bild.']}],
    ['1705',[.5,.5,1.12],'drawing',[venice,rome],
      ['Admitted for her skill','Aufgenommen für ihr Können'],
      ['In 1705 the Academy of Saint Luke in Rome accepts her, on the strength of a miniature on ivory. By now she works mainly in pastel, with coloured chalks that need no time to dry.','1705 nimmt die Akademie des heiligen Lukas in Rom sie auf, dank einer Miniatur auf Elfenbein. Inzwischen arbeitet sie vor allem in Pastell, mit farbigen Kreiden, die nicht trocknen müssen.'],
      ['Black chalk marks the outline on the blue.','Schwarze Kreide setzt den Umriss auf das Blau.'],[chalks[2]],{lines:[[venice.at,rome.at]]}],
    ['1720',[.5,.35,1.05],'air',[venice,paris],
      ['A year in Paris','Ein Jahr in Paris'],
      ['In 1720 a rich collector invites her to Paris. She draws the boy king Louis XV, meets Watteau, and the Academy makes her a member. Everyone now wants a pastel, and France learns the art from her.','1720 lädt sie ein reicher Sammler nach Paris ein. Sie zeichnet den Knabenkönig Ludwig XV., trifft Watteau und wird Mitglied der Akademie. Nun will jeder ein Pastell, und Frankreich lernt die Kunst von ihr.'],
      ['The background is rubbed in with the finger.','Den Hintergrund reibt sie mit dem Finger ein.'],[chalks[2],['#7d7a78','Grey chalk','Graue Kreide']],{lines:[[venice.at,paris.at]]}],
    ['1730',[.3,.8,.8],'cloak',[venice,vienna,dresden],
      ['A room of her own in Dresden','Ein eigenes Kabinett in Dresden'],
      ['In 1730 she works at the imperial court in Vienna. Her greatest admirer is Augustus III of Saxony, who collects more than 150 of her pastels. In Dresden they fill a whole cabinet.','1730 arbeitet sie am Kaiserhof in Wien. Ihr größter Verehrer ist August III. von Sachsen, der mehr als 150 ihrer Pastelle sammelt. In Dresden füllen sie ein ganzes Kabinett.'],
      ['Broad strokes with the side of the stick.','Breite Striche mit der Seite des Stifts.'],[['#5a4438','Brown chalk','Braune Kreide']],{lines:[[venice.at,vienna.at]]}],
    ['c. 1746',[.55,.42,.7],'skin',[venice],
      ['No flattery','Keine Schmeichelei'],
      ['For years she has made princes and ladies younger. With herself she is strict. She is over seventy, her lips are thin, and one eye looks duller than the other. Her sight is failing.','Jahrelang hat sie Fürsten und Damen jünger gemacht. Mit sich selbst ist sie streng. Sie ist über siebzig, die Lippen sind schmal, und ein Auge wirkt trüber als das andere. Ihr Augenlicht schwindet.'],
      ['Layers of dry colour, softened, then fresh strokes on top.','Schichten trockener Farbe, verwischt, darauf frische Striche.'],[chalks[0],chalks[1]]],
    ['c. 1746',[.47,.28,.75],'laurel',[venice],
      ['Laurel for herself','Lorbeer für sich selbst'],
      ['Grey hair and a wreath of leaves: she shows herself like a poet of antiquity or the Muse of tragedy. An early biographer reports that she herself called the picture Tragedy.','Graues Haar und ein Blätterkranz: Sie zeigt sich wie ein Dichter der Antike oder die Muse der Tragödie. Ein früher Biograf berichtet, sie selbst habe das Bild Tragödie genannt.'],
      ['The leaves are single green strokes, left unblended.','Die Blätter sind einzelne grüne Striche, nicht verwischt.'],[['#6f7a4a','Green chalk','Grüne Kreide'],chalks[0]]],
    ['1749','easel','last',[venice],
      ['The light goes out','Das Licht erlischt'],
      ['In 1749 a doctor operates on her eyes. For a short time she can see again, then everything is dark. This is one of the last pictures she made with her own eyes as judge.','1749 operiert ein Arzt ihre Augen. Für kurze Zeit sieht sie wieder, dann wird alles dunkel. Dies ist eines der letzten Bilder, die sie noch mit eigenen Augen prüfen konnte.'],
      ['Finished pastels go behind glass at once, because the dust is loose.','Fertige Pastelle kommen gleich hinter Glas, denn der Staub haftet nur lose.'],[chalks[0]]],
    ['1757','room','rest',[venice],
      ['Europe’s most wanted woman','Die gefragteste Frau Europas'],
      ['She dies in Venice in 1757, well off and never married. No woman painter before her had been so famous across Europe. The self-portrait is kept in the Accademia, not far from the house on the Grand Canal where she lived.','1757 stirbt sie in Venedig, wohlhabend und unverheiratet. Keine Malerin vor ihr war in Europa so berühmt. Das Selbstbildnis hängt in der Accademia, nicht weit von ihrem Haus am Canal Grande.'],
      ['It is only 31 centimetres high.','Es ist nur 31 Zentimeter hoch.'],[],{note:guessed}]
  ],
  layers:{air:work(.036,'ground'),cloak:work(.026,'cloak'),skin:work(.022,'skin'),laurel:work(.012,'hair','laurel')}
})
