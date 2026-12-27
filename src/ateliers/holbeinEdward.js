// Holbein paints the little Prince Edward. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/holbeinEdward.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const hampton=place(-0.34,51.4,'Hampton Court'),london=place(-0.13,51.51,'London'),amsterdam=place(4.9,52.37,'Amsterdam'),hanover=place(9.73,52.38,'Hanover','Hannover'),washington=place(-77.02,38.89,'Washington')
export const holbeinEdward=story('holbeinEdward',{
  work:'holbein-edward-vi-as-a-child',outline,line:'#26221d',
  artist:['Hans Holbein the Younger','Hans Holbein der Jüngere'],title:['Edward VI as a Child','Eduard VI. als Kind'],
  parts:['ground','table','gown','sleeves','tablet','cap','hat','feather','face','collar','cuffs','hands','rattle'],primed:['#cdb79c','#b89f82'],under:[[30,26,22],[84,66,50],[142,116,88],[212,190,156]],
  details:{
    0:['Oil on wood, 56.8 by 44 centimetres. The panel hangs in the National Gallery of Art in Washington.','Öl auf Holz, 56,8 mal 44 Zentimeter. Die Tafel hängt in der National Gallery of Art in Washington.'],
    1:['A drawing of the boy’s head by Holbein still exists in Windsor. More than eighty of his sheets are kept there, a who’s who of the Tudor court.','Eine Zeichnung mit dem Kopf des Jungen von Holbein gibt es noch in Windsor. Dort liegen über achtzig seiner Blätter, ein Adressbuch des Tudorhofs.'],
    3:['Laws told everyone what to wear. Cloth of gold was kept for the highest ranks. So a glance at the sleeves was enough to know who sat there.','Gesetze schrieben vor, wer was tragen durfte. Goldstoff war den höchsten Rängen vorbehalten. Ein Blick auf die Ärmel genügte also, um zu wissen, wer da sitzt.'],
    6:['Presents on New Year’s Day were a duty at the English court, and clerks listed them all. Holbein received a gilded cup with a lid from the king in return.','Geschenke zum Neujahrstag waren am englischen Hof Pflicht, und Schreiber führten Listen darüber. Holbein erhielt vom König dafür einen vergoldeten Deckelbecher.'],
    7:['In the 17th century the engraver Wenceslaus Hollar made a print of the picture. It proves today that the panel once belonged to the Earl of Arundel.','Im 17. Jahrhundert stach Wenzel Hollar das Bild in Kupfer. Das Blatt beweist heute, dass die Tafel einmal dem Grafen von Arundel gehörte.']
  },
  chapters:[
    ['1537','room','ground',[hampton,london],
      ['At last a son','Endlich ein Sohn'],
      ['On 12 October 1537 Edward is born at Hampton Court. Henry VIII has waited almost thirty years for an heir and changed the faith of his country. The mother, Jane Seymour, dies twelve days later.','Am 12. Oktober 1537 kommt Eduard in Hampton Court zur Welt. Fast dreißig Jahre hat Heinrich VIII. auf einen Erben gewartet und den Glauben seines Landes geändert. Die Mutter, Jane Seymour, stirbt zwölf Tage später.'],
      ['The king’s painter prepares a panel of oak, 57 centimetres high.','Der Maler des Königs bereitet eine Eichentafel vor, 57 Zentimeter hoch.'],['chalk'],
      {note:['The painter is his self-portrait in coloured chalks from the end of his life. The easel was added.','Der Maler ist sein Selbstbildnis in farbigen Kreiden aus der Zeit kurz vor seinem Tod. Die Staffelei ist ergänzt.']}],
    ['1538',[.5,.5,1.05],'drawing',[london],
      ['How to draw a small child?','Wie zeichnet man ein Kleinkind?'],
      ['Edward is little more than a year old and will hardly have kept still. For his sitters Holbein usually drew the face in chalk and painted from the sheet. He turns the child fully to the front, as was done for kings and saints.','Eduard ist kaum älter als ein Jahr und hat wohl nicht stillgehalten. Meist zeichnet Holbein das Gesicht in Kreide und malt nach dem Blatt. Er zeigt das Kind ganz von vorn, wie sonst Könige und Heilige.'],
      ['The outline of the drawing passes onto the panel.','Der Umriss der Zeichnung kommt auf die Tafel.'],['black','redochre']],
    ['1538',[.5,.55,1.05],'back',[london],
      ['The brown was once blue','Das Braun war einmal blau'],
      ['Behind the child Holbein puts one plain colour. Today it looks grey-brown. It was once blue and has changed over the centuries. In front hangs green cloth, like the parapet of a balcony.','Hinter das Kind setzt Holbein eine einzige Farbe. Heute wirkt sie graubraun. Einst war sie blau und hat sich in Jahrhunderten verändert. Vorn hängt grüner Stoff, wie an der Brüstung eines Balkons.'],
      ['The brush lays the ground as we see it today.','Der Pinsel malt den Grund so, wie wir ihn heute sehen.'],['smalt','lead','malachite']],
    ['1538',[.55,.62,.95],'dress',[hampton,london],
      ['Dressed like a man','Gekleidet wie ein Mann'],
      ['Red cloth with gold braid, sleeves of gold brocade. Nothing here is made for playing. The clothes say what the child cannot say yet: here is the next king.','Rotes Tuch mit goldener Borte, Ärmel aus Goldbrokat. Nichts davon ist zum Spielen gemacht. Die Kleider sagen, was das Kind noch nicht sagen kann: Hier ist der nächste König.'],
      ['Vermilion below, then red lake, which makes it glow.','Unten Zinnober, darüber roter Farblack, der es leuchten lässt.'],['vermilion','lake','ochre']],
    ['1538',[.5,.3,.7],'face',[hampton],
      ['Round cheeks, a serious look','Runde Backen, ernster Blick'],
      ['The face is that of a real child: fair hair under the cap, a small chin, red cheeks. Yet he does not smile. Holbein joins the baby and the ruler in one picture.','Das Gesicht gehört einem echten Kind: helles Haar unter der Haube, kleines Kinn, rote Backen. Doch es lächelt nicht. Holbein vereint das Kleinkind und den Herrscher in einem Bild.'],
      ['Hardly a shadow, the form comes from the finest tones.','Kaum ein Schatten, die Form entsteht aus feinsten Tönen.'],['lead','vermilion','ochre']],
    ['1538',[.42,.45,1],'gold',[london],
      ['A rattle like a sceptre','Eine Rassel wie ein Zepter'],
      ['One hand is raised as if in blessing, the other holds a golden rattle the way a king holds a sceptre. The ostrich feather and the red hat make the small head larger.','Eine Hand ist wie zum Segen erhoben, die andere hält eine goldene Rassel so, wie ein König das Zepter hält. Straußenfeder und roter Hut machen den kleinen Kopf größer.'],
      ['Single hairs of the feather, points of light on the gold.','Einzelne Haare der Feder, Lichtpunkte auf dem Gold.'],['lead','tin','lake']],
    ['1539','easel','verse',[london],
      ['A present for the New Year','Ein Geschenk zu Neujahr'],
      ['The verses are by Richard Morison. Little one, they say, be like your father, the world holds nothing greater. On New Year’s Day 1539 Holbein gives the king a picture of the prince, probably this one.','Die Verse sind von Richard Morison. Kleiner, sagen sie, werde wie dein Vater, Größeres kennt die Welt nicht. Am Neujahrstag 1539 schenkt Holbein dem König ein Bild des Prinzen, wahrscheinlich dieses.'],
      ['Eight lines of capitals, as if cut in stone.','Acht Zeilen in Großbuchstaben, wie in Stein gehauen.'],['black','lead','ochre']],
    ['1937','room','rest',[london,amsterdam,hanover,washington],
      ['King for six years','König für sechs Jahre'],
      ['Edward becomes king at nine and dies at fifteen. The picture passes to the Earl of Arundel, whose collection goes to Amsterdam, and later to the kings of Hanover. Andrew Mellon buys it in 1925 and gives it to the new museum in Washington.','Eduard wird mit neun König und stirbt mit fünfzehn. Das Bild kommt an den Grafen von Arundel, dessen Sammlung nach Amsterdam geht, später an die Könige von Hannover. Andrew Mellon kauft es 1925 und schenkt es dem neuen Museum in Washington.'],
      ['Holbein died in London in 1543, four years before Henry VIII.','Holbein starb 1543 in London, vier Jahre vor Heinrich VIII.'],[],{lines:[[london.at,amsterdam.at],[amsterdam.at,hanover.at],[hanover.at,london.at],[london.at,washington.at]],note:guessed}]
  ],
  layers:{
    back:[...work(.036,'ground','table').map(([a,b,c,d])=>[a,b,c,d*.8]),['tablet','#c9bda4',.03,.2]],dress:work(.02,'gown#a82a22','sleeves#8a5a26'),face:work(.014,'cap','face'),
    gold:work(.01,'hat#a02420','feather','collar','cuffs','hands','rattle'),verse:[['tablet','fine',.012,.7],['all','final',.022,.3]]
  }
})
