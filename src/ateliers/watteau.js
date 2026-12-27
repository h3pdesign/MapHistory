// Watteau paints the Pilgrimage to Cythera. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/watteau.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const valenciennes=place(3.52,50.36,'Valenciennes'),paris=place(2.35,48.86,'Paris'),cythera=place(23,36.25,'Cythera','Kythera'),london=place(-0.13,51.51,'London'),nogent=place(2.48,48.84,'Nogent-sur-Marne'),berlin=place(13.3,52.52,'Berlin')
export const watteau=story('watteau',{
  work:'watteau-pilgrimage-to-cythera',outline,line:'#3c2c20',
  artist:['Antoine Watteau','Antoine Watteau'],title:['Pilgrimage to Cythera','Einschiffung nach Kythera'],
  parts:['ground','sky','far','trees','hill','boat','couples'],primed:['#d6c096','#bca478'],under:[[44,38,26],[96,82,54],[158,138,96],[216,200,160]],
  details:{
    0:['Oil on canvas, 1.29 by 1.94 metres. It hangs in the Louvre in Paris.','Öl auf Leinwand, 1,29 mal 1,94 Meter. Das Bild hängt im Louvre in Paris.'],
    1:['The Academy ranked painting: history at the top, landscape and still life at the bottom. In its records the clerk crossed out Watteau’s title and wrote instead: a fête galante.','Die Akademie ordnete die Malerei nach Rang: Geschichte oben, Landschaft und Stillleben unten. Im Protokoll strich der Schreiber Watteaus Titel und setzte dafür: ein galantes Fest.'],
    3:['The hat, the shell and the staff belong to pilgrims on their way to Santiago. Here they walk for love. The bow and quiver of Cupid hang on the statue.','Hut, Muschel und Stab gehören zu Pilgern auf dem Weg nach Santiago. Hier wandern sie für die Liebe. An der Statue hängen Bogen und Köcher von Amor.'],
    5:['In 1961 the scholar Michael Levey turned the old title round: they stand on the island already and are leaving. The roses on the statue would then be their thanks.','1961 drehte der Forscher Michael Levey den alten Titel um: Sie sind schon auf der Insel und brechen auf. Die Rosen an der Statue wären dann ihr Dank.'],
    7:['The second version, in Charlottenburg Palace, is nearly as large and tells more: more couples, more cupids and a ship with a mast. Frederick the Great bought it.','Die zweite Fassung im Schloss Charlottenburg ist fast gleich groß und erzählt mehr: mehr Paare, mehr Amoretten und ein Schiff mit Mast. Friedrich der Große kaufte sie.']
  },
  chapters:[
    ['1702','room','ground',[valenciennes,paris],
      ['A roofer’s son','Der Sohn eines Dachdeckers'],
      ['Antoine Watteau is born in 1684 in Valenciennes, the son of a roofer. As a young man he walks to Paris and copies cheap pictures of saints for a living. His lungs are weak all his life.','Antoine Watteau wird 1684 in Valenciennes geboren, als Sohn eines Dachdeckers. Als junger Mann geht er nach Paris und kopiert für Geld billige Heiligenbilder. Seine Lunge ist zeitlebens krank.'],
      ['A light ground, almost two metres wide.','Ein heller Grund, fast zwei Meter breit.'],['chalk','ochre'],{lines:[[valenciennes.at,paris.at]],note:['The painter is the pastel that Rosalba Carriera drew of him in 1721. Photo from Wikimedia Commons, CC BY-SA 4.0, changed. The easel was added.','Der Maler ist das Pastell, das Rosalba Carriera 1721 von ihm zeichnete. Foto von Wikimedia Commons, CC BY-SA 4.0, verändert. Die Staffelei ist ergänzt.']}],
    ['1712',[.5,.5,1.1],'drawing',[paris],
      ['Five years late','Fünf Jahre zu spät'],
      ['In 1712 the Royal Academy accepts him. He still owes it a picture and may choose the subject himself. Again and again they remind him. In August 1717 he delivers at last.','1712 nimmt ihn die Königliche Akademie auf. Ein Bild ist er ihr noch schuldig und darf das Thema selbst wählen. Immer wieder mahnt man ihn. Im August 1717 liefert er endlich.'],
      ['The figures come from his books, full of drawings in three chalks.','Die Figuren kommen aus seinen Büchern voller Zeichnungen in drei Kreiden.'],['redochre','black','chalk']],
    ['1717',[.4,.32,1],'distance',[paris,cythera],
      ['The island of Venus','Die Insel der Venus'],
      ['Cythera is a rocky Greek island where Venus was honoured. On the stages of Paris people joke about pilgrims to Cythera. Watteau turns the joke into a dream with blue mountains.','Kythera ist eine felsige griechische Insel, auf der Venus verehrt wurde. Auf den Bühnen von Paris scherzt man über Pilger nach Kythera. Watteau macht aus dem Scherz einen Traum mit blauen Bergen.'],
      ['Very thin paint, almost like watercolour.','Sehr dünne Farbe, fast wie Aquarell.'],['ultramarine','lead','ochre'],{lines:[[paris.at,cythera.at]]}],
    ['1717',[.72,.45,.85],'park',[paris],
      ['A park at evening','Ein Park am Abend'],
      ['Under old trees stands a statue of Venus, hung with roses. Watteau had studied Rubens and the Venetians in the house of the banker Crozat. Their warm light is in these leaves.','Unter alten Bäumen steht eine Statue der Venus, mit Rosen behängt. Beim Bankier Crozat hatte Watteau Rubens und die Venezianer studiert. Ihr warmes Licht liegt in diesen Blättern.'],
      ['Feathery strokes of brown and gold.','Federleichte Striche in Braun und Gold.'],['umber','green','tin']],
    ['1717',[.6,.68,.62],'couples',[paris],
      ['Three couples, one story','Drei Paare, eine Geschichte'],
      ['Read from the right: one still listens, one gets up, one already leaves, and the lady looks back. It could be a single couple at three moments. All carry a pilgrim’s staff and cape.','Lies von rechts: Ein Paar lauscht noch, eines steht auf, eines geht schon, und die Dame blickt zurück. Es könnte ein einziges Paar in drei Augenblicken sein. Alle tragen Pilgerstab und Umhang.'],
      ['Silk is a flicker of pink, white and blue.','Seide ist ein Flackern aus Rosa, Weiß und Blau.'],['lake','lead','tin']],
    ['1717',[.16,.65,.5],'boat',[paris,cythera],
      ['Arriving or leaving?','Ankunft oder Abschied?'],
      ['A golden boat waits, and cupids swirl up into the sky. Do they set out for the island, or must they leave it? For more than sixty years scholars have argued. The picture does not tell.','Ein goldenes Boot wartet, und Liebesgötter wirbeln in den Himmel. Brechen sie zur Insel auf, oder müssen sie sie verlassen? Seit über sechzig Jahren streitet die Forschung. Das Bild verrät es nicht.'],
      ['The cupids are hardly more than pink breath.','Die Putten sind kaum mehr als ein rosa Hauch.'],['vermilion','lead','ochre']],
    ['1721','easel','last',[paris,london,nogent],
      ['Dead at thirty-six','Tot mit sechsunddreißig'],
      ['The Academy invents a new kind of painting for him, the fête galante. In London he looks for a doctor in vain. In July 1721 he dies of consumption at Nogent, only 36 years old.','Die Akademie erfindet für ihn eine neue Gattung, die Fête galante. In London sucht er vergeblich Hilfe bei einem Arzt. Im Juli 1721 stirbt er in Nogent an der Schwindsucht, erst 36 Jahre alt.'],
      ['Last touches on satin and hair.','Letzte Tupfer auf Atlas und Haar.'],['lead'],{lines:[[paris.at,london.at],[london.at,nogent.at]]}],
    ['1795','room','rest',[paris,berlin],
      ['Pelted with bread','Mit Brot beworfen'],
      ['After the Revolution such elegance is hated. Students of David are said to have thrown balls of bread at it. Today it is one of the treasures of the Louvre. A second version hangs in Berlin.','Nach der Revolution ist solche Eleganz verhasst. Schüler Davids sollen es mit Brotkugeln beworfen haben. Heute gehört es zu den Schätzen des Louvre. Eine zweite Fassung hängt in Berlin.'],
      ['Debussy set the happy island to music.','Debussy machte aus der glücklichen Insel Musik.'],[],{lines:[[paris.at,berlin.at]],note:guessed}]
  ],
  layers:{distance:work(.034,'sky','far'),park:work(.024,'ground','trees','hill'),couples:work(.01,'couples'),boat:work(.01,'boat')}
})
