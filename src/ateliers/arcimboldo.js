// Giuseppe Arcimboldo paints Rudolf II as Vertumnus. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/arcimboldo.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const m=place(9.19,45.46,'Milan','Mailand'),v=place(16.37,48.21,'Vienna','Wien'),p=place(14.42,50.09,'Prague','Prag'),s=place(17.62,59.7,'Skokloster')
export const arcimboldo=story('arcimboldo',{
  work:'arcimboldo-rudolf-ii-as-vertumnus',outline,line:'#3a2c20',
  artist:['Giuseppe Arcimboldo','Giuseppe Arcimboldo'],title:['Rudolf II as Vertumnus','Rudolf II. als Vertumnus'],
  parts:['ground','cabbage','gourd','neck','face','crown','flowers'],primed:['#d8c6a0','#bbac8b'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1526','room','ground',[m,v],
      ['From glass to the court','Vom Glas an den Hof'],
      ['In Milan Arcimboldo designs windows for the cathedral together with his father. In 1562 the Habsburgs call him to Vienna. He paints portraits, designs costumes and invents feasts.','In Mailand entwirft Arcimboldo mit seinem Vater Fenster für den Dom. 1562 holen ihn die Habsburger nach Wien. Er malt Bildnisse, entwirft Kostüme und erfindet Feste.'],
      ['A smooth panel for fine work.','Eine glatte Tafel für feine Arbeit.'],['chalk'],{lines:[[m.at,v.at]],detail:['Oil on panel, about 70 × 58 cm, Skokloster Castle, Sweden. It is one of his last works, he died two years later.','Öl auf Holz, etwa 70 × 58 cm, Schloss Skokloster, Schweden. Es ist eines seiner letzten Werke, zwei Jahre später starb er.'],note:['The painter is his self-portrait in blue ink. The easel was added.','Der Maler ist sein Selbstbildnis in blauer Tusche. Die Staffelei ist ergänzt.']}],
    ['1591',[.5,.5,1],'drawing',[m,p],
      ['A gift for the emperor','Ein Geschenk für den Kaiser'],
      ['In 1587 the old man may go home to Milan, on condition that he goes on painting for Rudolf II in Prague. He sends a portrait of the emperor. There is not one piece of skin in it.','1587 darf der alte Mann heim nach Mailand, wenn er weiter für Rudolf II. in Prag malt. Er schickt ein Bildnis des Kaisers. Kein Stück Haut ist darauf.'],
      ['The head must be right before the first apple.','Der Kopf muss stimmen, bevor der erste Apfel kommt.'],['umber']],
    ['1591',[.5,.8,1],'cabbage',[m],
      ['Shoulders of cabbage','Schultern aus Kohl'],
      ['The dark ground stays empty, and the body grows from below. Leaves of cabbage lie like a cloak, and a ribbed gourd becomes the chest of a ruler.','Der dunkle Grund bleibt leer, und der Körper wächst von unten. Kohlblätter liegen wie ein Mantel, und ein gerippter Kürbis wird zur Brust eines Herrschers.'],
      ['Green in twenty shades.','Grün in zwanzig Tönen.'],['malachite','green','tin']],
    ['1591',[.4,.75,.8],'flowers',[m],
      ['A sash of flowers','Eine Schärpe aus Blumen'],
      ['Turnips, onions and an aubergine hold up the neck. Across the chest runs a garland of roses, lilies and tulips, where other princes wear their order.','Rüben, Zwiebeln und eine Aubergine tragen den Hals. Über die Brust läuft eine Girlande aus Rosen, Lilien und Tulpen, wo andere Fürsten ihren Orden tragen.'],
      ['Each petal stands alone.','Jedes Blütenblatt steht für sich.'],['lake','lead','vermilion'],{detail:['The plants of all four seasons ripen at once. That is the message: under this emperor an age of gold returns, in which spring never ends.','Pflanzen aller vier Jahreszeiten reifen zugleich. Das ist die Botschaft: Unter diesem Kaiser kehrt ein goldenes Zeitalter zurück, in dem der Frühling nie endet.']}],
    ['1591',[.45,.33,.6],'face',[m],
      ['A pear for a nose','Eine Birne als Nase'],
      ['The cheeks are apples, the nose is a pear, the lips are cherries. Pea pods make the eyelids and a chestnut husk the beard. Rudolf had the heavy jaw of his family, and here it is a joke.','Die Wangen sind Äpfel, die Nase ist eine Birne, die Lippen sind Kirschen. Erbsenschoten bilden die Lider und eine Kastanienschale den Bart. Rudolf hatte das schwere Kinn seiner Familie, hier wird es zum Scherz.'],
      ['Round fruit shines, and a face appears.','Rundes Obst glänzt, und ein Gesicht erscheint.'],['vermilion','ochre','umber'],{detail:['The poet Gregorio Comanini wrote verses that came with the picture. In them the god speaks himself and says that there is an ugliness more beautiful than any beauty.','Der Dichter Gregorio Comanini schrieb Verse, die mit dem Bild kamen. Darin spricht der Gott selbst und sagt, es gebe eine Hässlichkeit, die schöner sei als jede Schönheit.']}],
    ['1591',[.5,.17,.85],'crown',[m,p],
      ['A crown of corn and grapes','Eine Krone aus Korn und Trauben'],
      ['Vertumnus is the Roman god of change, who can take any shape. In Ovid he turns himself into an old woman to win Pomona, the goddess of fruit. So an emperor may be a basket.','Vertumnus ist der römische Gott der Verwandlung, der jede Gestalt annehmen kann. Bei Ovid wird er zur alten Frau, um Pomona zu gewinnen, die Göttin des Obstes. Da darf ein Kaiser auch ein Korb sein.'],
      ['Ears of corn, line by line.','Ähren, Strich für Strich.'],['tin','vermilion','malachite']],
    ['1591','easel','last',[m,p],
      ['Rudolf laughs','Rudolf lacht'],
      ['In Prague the emperor collects clocks, stones, animals and scholars such as Tycho Brahe. He loves the picture. In 1592 he makes the painter a count palatine. In 1593 Arcimboldo dies.','In Prag sammelt der Kaiser Uhren, Steine, Tiere und Gelehrte wie Tycho Brahe. Er liebt das Bild. 1592 macht er den Maler zum Pfalzgrafen. 1593 stirbt Arcimboldo.'],
      ['Drops of light on grapes and cherries.','Lichttropfen auf Trauben und Kirschen.'],['lead'],{lines:[[m.at,p.at]]}],
    ['1648','room','rest',[p,s],
      ['Number 351','Nummer 351'],
      ['In the last months of the Thirty Years’ War Swedish troops plunder Prague Castle. On their list the picture is number 351, a face of fruit. It has been in Sweden ever since.','In den letzten Monaten des Dreißigjährigen Krieges plündern schwedische Truppen die Prager Burg. Auf ihrer Liste ist das Bild Nummer 351, ein Gesicht aus Früchten. Seither ist es in Schweden.'],
      ['The Surrealists made him famous again.','Die Surrealisten machten ihn wieder berühmt.'],[],{lines:[[p.at,s.at]],detail:['For three hundred years such heads were thought to be a joke. Around 1890 a scholar still called the two in Sweden poor art. The great show in Venice in 1987 changed that.','Dreihundert Jahre lang galten solche Köpfe als Spaß. Noch Ende des 19. Jahrhunderts nannte ein Gelehrter die beiden in Schweden schwache Kunst. Erst die große Schau in Venedig 1987 änderte das.'],note:guessed}]
  ],
  layers:{cabbage:work(.025,'ground','cabbage','gourd'),flowers:work(.014,'neck','flowers'),face:work(.013,'face'),crown:work(.014,'crown')}
})
