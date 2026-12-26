// Holbein paints the Ambassadors. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/holbein.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const augsburg=place(10.9,48.37,'Augsburg'),basel=place(7.59,47.56,'Basel'),london=place(-0.13,51.51,'London'),paris=place(2.35,48.86,'Paris'),polisy=place(4.46,48.05,'Polisy')
export const holbein=story('holbein',{
  work:'holbein-the-ambassadors',outline,line:'#26221d',
  artist:['Hans Holbein the Younger','Hans Holbein der Jüngere'],title:['The Ambassadors','Die Gesandten'],
  parts:['ground','curtain','floor','shelf','globes','lute','left','right','skull'],primed:['#b9b0a0','#9d9484'],under:[[26,26,24],[70,66,56],[128,114,92],[202,184,152]],
  chapters:[
    ['1526','room','ground',[augsburg,basel,london],
      ['Art freezes in Basel','In Basel friert die Kunst'],
      ['Hans Holbein from Augsburg works in Basel. The Reformation leaves painters without church pictures. In 1526 he goes to England with a letter from Erasmus, who writes: here the arts are freezing.','Hans Holbein aus Augsburg arbeitet in Basel. Die Reformation nimmt den Malern die Kirchenbilder. 1526 geht er mit einem Brief des Erasmus nach England, der schreibt: Hier frieren die Künste.'],
      ['Ten boards of oak, more than two metres high and wide.','Zehn Eichenbretter, über zwei Meter hoch und breit.'],['chalk','black'],{lines:[[augsburg.at,basel.at],[basel.at,london.at]],note:['The painter is his self-portrait in coloured chalks from the end of his life. The easel was added.','Der Maler ist sein Selbstbildnis in farbigen Kreiden aus der Zeit kurz vor seinem Tod. Die Staffelei ist ergänzt.']}],
    ['1533',[.5,.5,1.05],'drawing',[paris,london],
      ['Two friends in a hard spring','Zwei Freunde in einem harten Frühling'],
      ['On the left stands Jean de Dinteville, envoy of the King of France in London. His friend Georges de Selve, a bishop, visits him. Henry VIII has just married Anne Boleyn and is breaking with Rome.','Links steht Jean de Dinteville, Gesandter des Königs von Frankreich in London. Sein Freund Georges de Selve, ein Bischof, besucht ihn. Heinrich VIII. hat gerade Anne Boleyn geheiratet und bricht mit Rom.'],
      ['He draws the faces from life and later carries them to the panel.','Die Gesichter zeichnet er nach dem Leben und überträgt sie später auf die Tafel.'],['black'],{lines:[[paris.at,london.at]]}],
    ['1533',[.5,.35,1.05],'room',[london],
      ['Green damask, marble floor','Grüner Damast, Marmorboden'],
      ['A green curtain closes the room. At the very edge on the left it leaves a small silver crucifix free. The floor looks like that of Westminster Abbey.','Ein grüner Vorhang schließt den Raum. Ganz links am Rand lässt er ein kleines silbernes Kruzifix frei. Der Boden gleicht dem in der Westminster Abbey.'],
      ['The pattern of the damask is painted wet into wet.','Das Muster des Damasts ist nass in nass gemalt.'],['malachite','tin','lead']],
    ['1533',[.52,.42,.62],'things',[london,polisy],
      ['Heaven above, earth below','Oben der Himmel, unten die Erde'],
      ['On top stand instruments to measure the sky, below lie a globe, a book of sums, flutes and a lute. One string is broken: harmony is lost. On the globe Holbein has marked Polisy, the envoy’s home.','Oben stehen Geräte zum Messen des Himmels, unten liegen ein Globus, ein Rechenbuch, Flöten und eine Laute. Eine Saite ist gerissen: Die Harmonie ist gestört. Auf dem Globus hat Holbein Polisy eingetragen, die Heimat des Gesandten.'],
      ['Even the notes of a hymn by Luther can be read.','Selbst die Noten eines Lutherliedes kann man lesen.'],['azurite','vermilion','ochre'],{lines:[[london.at,polisy.at]]}],
    ['1533',[.27,.4,.72],'left',[london],
      ['Lynx and pink satin','Luchs und rosa Atlas'],
      ['Dinteville wears pink satin and a coat lined with lynx. On his dagger stands his age, 29. The bishop beside him is dressed quietly, and his 25 years stand on a book.','Dinteville trägt rosa Atlas und einen Mantel mit Luchsfell. Auf seinem Dolch steht sein Alter, 29. Der Bischof neben ihm ist still gekleidet, und seine 25 Jahre stehen auf einem Buch.'],
      ['The fur is made of single hairs, the tassel of real leaf gold.','Der Pelz besteht aus einzelnen Haaren, die Quaste aus echtem Blattgold.'],['lake','lead','black']],
    ['1533',[.5,.86,.6],'skull',[london],
      ['The riddle on the floor','Das Rätsel am Boden'],
      ['A pale shape floats across the floor. Step to the right, close to the wall, and it becomes a skull. Death stands before all that power and learning.','Ein blasses Gebilde schwebt über dem Boden. Tritt man rechts dicht an die Wand, wird es zu einem Schädel. Vor aller Macht und Gelehrsamkeit steht der Tod.'],
      ['He first draws the skull in a grid and then pulls the grid long.','Wohl zeichnet er den Schädel erst in ein Gitter und zieht es dann in die Länge.'],['lead','umber','black']],
    ['1543','easel','last',[london],
      ['The faces of the Tudors','Die Gesichter der Tudors'],
      ['Holbein becomes painter to Henry VIII. We know the king, his wives and his ministers by their looks because of him. In autumn 1543 he dies in London, probably of the plague.','Holbein wird Maler Heinrichs VIII. Durch ihn wissen wir, wie der König, seine Frauen und seine Minister aussahen. Im Herbst 1543 stirbt er in London, wahrscheinlich an der Pest.'],
      ['He signs in the shadow on the floor, on the left.','Er signiert links im Schatten auf dem Boden.'],['black']],
    ['1890','room','rest',[polisy,london],
      ['Back to London','Zurück nach London'],
      ['Dinteville takes the picture home to his castle at Polisy, where a list names it in 1589. In 1890 the National Gallery buys it. For a long time nobody knew who the two men were.','Dinteville nimmt das Bild mit auf sein Schloss Polisy, wo es 1589 in einer Liste steht. 1890 kauft es die National Gallery. Lange wusste niemand, wer die beiden Männer sind.'],
      ['The frame leaves room to look from the side.','Der Rahmen lässt Platz für den Blick von der Seite.'],[],{lines:[[london.at,polisy.at],[polisy.at,london.at]],note:guessed}]
  ],
  layers:{room:work(.03,'ground','curtain','floor'),things:work(.013,'shelf','globes','lute'),left:work(.014,'left','right'),skull:work(.012,'skull')}
})
