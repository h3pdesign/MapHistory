// Jean-Étienne Liotard paints The Chocolate Girl. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/liotard.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const g=place(6.14,46.2,'Geneva','Genf'),k=place(28.97,41.01,'Constantinople','Konstantinopel'),w=place(16.37,48.21,'Vienna','Wien'),v=place(12.34,45.44,'Venice','Venedig'),d=place(13.74,51.05,'Dresden')
export const liotard=story('liotard',{
  work:'liotard-the-chocolate-girl',outline,line:'#3a2c20',chalk:true,
  artist:['Jean-Étienne Liotard','Jean-Étienne Liotard'],title:['The Chocolate Girl','Das Schokoladenmädchen'],
  parts:['ground','floor','skirt','apron','jacket','scarf','face','cap','arms','tray','shoe'],primed:['#e9dcc2','#cabfa8'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1702','room','ground',[g,k,w],
      ['The Turkish painter','Der türkische Maler'],
      ['Liotard comes from Geneva. He lives in Constantinople for four years, grows a long beard and dresses as a Turk. In 1743 he arrives in Vienna like this, and the whole court wants to be drawn by him.','Liotard kommt aus Genf. Vier Jahre lebt er in Konstantinopel, lässt sich einen langen Bart wachsen und kleidet sich türkisch. So kommt er 1743 nach Wien, und der ganze Hof will von ihm gezeichnet werden.'],
      ['Not canvas but parchment waits on the easel.','Auf der Staffelei wartet keine Leinwand, sondern Pergament.'],[['#ece6d6','Chalk','Kreide']],{lines:[[g.at,k.at],[k.at,w.at]],detail:['Pastel on parchment, about 83 × 53 cm, Gemäldegalerie Alte Meister, Dresden. Pastel is almost pure pigment with a little binder. It does not yellow, but it must not be touched.','Pastell auf Pergament, etwa 83 × 53 cm, Gemäldegalerie Alte Meister, Dresden. Pastell ist fast reines Pigment mit wenig Bindemittel. Es vergilbt nicht, darf aber nicht berührt werden.'],note:['The painter is his self-portrait in old age. The easel was added.','Der Maler ist sein Selbstbildnis im Alter. Die Staffelei ist ergänzt.']}],
    ['c. 1744',[.5,.5,1.4],'drawing',[w],
      ['A maid as large as a duchess','Eine Magd, groß wie eine Herzogin'],
      ['She is not a noble lady and tells no story. She carries a tray, no more. Liotard shows her from head to toe in pure profile, as one otherwise shows only rulers.','Sie ist keine Dame und erzählt keine Geschichte. Sie trägt ein Tablett, mehr nicht. Liotard zeigt sie von Kopf bis Fuß im reinen Profil, wie sonst nur Herrscher.'],
      ['One clear outline without a mistake.','Ein klarer Umriss ohne Fehler.'],[['#3a332d','Black chalk','Schwarze Kreide']],{detail:['Later people told a tale that she was Nannerl Baldauf, a servant who married a prince. There is no proof. Who she was remains unknown.','Später erzählte man, sie sei Nannerl Baldauf gewesen, eine Dienerin, die einen Fürsten heiratete. Belege gibt es nicht. Wer sie war, bleibt unbekannt.']}],
    ['c. 1744',[.5,.6,1.3],'room',[w],
      ['Nothing but light','Nichts als Licht'],
      ['Behind her is only a bright wall, and below it a floor that rises gently. There are hardly any shadows. In this it resembles paintings from China, and people noticed that even then.','Hinter ihr ist nur eine helle Wand, darunter ein Boden, der sanft ansteigt. Schatten gibt es kaum. Darin gleicht es Malerei aus China, und das fiel schon damals auf.'],
      ['Powder, rubbed in with the finger.','Pulver, mit dem Finger verrieben.'],[['#e9dfd0','White chalk','Weiße Kreide'],['#b07a35','Ochre chalk','Ockerkreide'],['#3a332d','Black chalk','Schwarze Kreide']]],
    ['c. 1744',[.45,.65,1.1],'skirt',[w],
      ['Folds in the apron','Falten in der Schürze'],
      ['The white apron has been folded in the cupboard, and one still sees the creases. Under it shines a grey silk skirt. The little shoe looks out as if she had just made a step.','Die weiße Schürze lag gefaltet im Schrank, man sieht noch die Knicke. Darunter schimmert ein grauer Seidenrock. Der kleine Schuh schaut hervor, als hätte sie eben einen Schritt getan.'],
      ['White on white, chalk beside chalk.','Weiß auf Weiß, Kreide neben Kreide.'],[['#e9dfd0','White chalk','Weiße Kreide'],['#3a332d','Black chalk','Schwarze Kreide'],['#7f8c99','Blue-grey chalk','Blaugraue Kreide']]],
    ['c. 1744',[.42,.25,.9],'jacket',[w],
      ['Seen, not invented','Gesehen, nicht erfunden'],
      ['Liotard hates visible strokes. In nature, he says, there are none. So he smooths each surface until only velvet, linen and skin remain. In 1781 he even writes a book about it.','Liotard hasst sichtbare Striche. In der Natur, sagt er, gibt es keine. Also glättet er jede Fläche, bis nur noch Samt, Leinen und Haut übrig sind. 1781 schreibt er sogar ein Buch darüber.'],
      ['Golden brown, warm against the grey.','Goldbraun, warm gegen das Grau.'],[['#b07a35','Ochre chalk','Ockerkreide'],['#a8573f','Red chalk','Rötel'],['#e9dfd0','White chalk','Weiße Kreide']]],
    ['c. 1744',[.62,.2,.75],'tray',[w,d],
      ['A window in the glass','Ein Fenster im Glas'],
      ['Chocolate comes from America and costs twice as much as coffee. The cup is of Meissen porcelain and stands in a silver holder, so that nothing spills. In the water glass one sees the window of the room.','Schokolade kommt aus Amerika und kostet doppelt so viel wie Kaffee. Die Tasse ist aus Meißner Porzellan und steht in einem silbernen Halter, damit nichts verschüttet wird. Im Wasserglas sieht man das Fenster des Zimmers.'],
      ['The smallest strokes, with a sharpened chalk.','Die kleinsten Striche, mit gespitzter Kreide.'],[['#e9dfd0','White chalk','Weiße Kreide'],['#a8573f','Red chalk','Rötel'],['#3a332d','Black chalk','Schwarze Kreide']],{detail:['The holder is called a trembleuse, from the French word for trembling. It was made for people who drank in bed or had unsteady hands.','Der Halter heißt Trembleuse, nach dem französischen Wort für zittern. Er war für alle, die im Bett tranken oder unsichere Hände hatten.']}],
    ['1745','easel','last',[w,v,d],
      ['A Holbein in pastel','Ein Holbein in Pastell'],
      ['In Venice Count Algarotti buys the picture for the elector of Saxony and calls it a Holbein in pastel. Rosalba Carriera, the queen of this art, says she has never seen a finer one.','In Venedig kauft Graf Algarotti das Bild für den Kurfürsten von Sachsen und nennt es einen Holbein in Pastell. Rosalba Carriera, die Königin dieser Kunst, sagt, ein schöneres habe sie nie gesehen.'],
      ['Light on glass and porcelain.','Licht auf Glas und Porzellan.'],[['#e9dfd0','White chalk','Weiße Kreide']],{lines:[[w.at,v.at],[v.at,d.at]],detail:['Dresden had the largest collection of pastels in Europe, more than a hundred by Carriera alone. Her self-portrait as an old woman is there too and is painted in this section.','Dresden besaß die größte Pastellsammlung Europas, allein von Carriera über hundert Blätter. Auch ihr Selbstbildnis im Alter war dort und wird in diesem Bereich gemalt.']}],
    ['1789','room','rest',[g,d],
      ['On every tin','Auf jeder Dose'],
      ['Liotard dies in Geneva in 1789. In the 19th century the girl becomes the most copied picture of Dresden, on cups, on prints and on cocoa tins. In America a chocolate firm makes her its trade mark.','Liotard stirbt 1789 in Genf. Im 19. Jahrhundert wird das Mädchen zum meistkopierten Bild Dresdens, auf Tassen, Drucken und Kakaodosen. In Amerika macht eine Schokoladenfirma sie zu ihrem Zeichen.'],
      ['Parchment moves with the damp, so the pastel hardly ever travels.','Pergament arbeitet bei Feuchtigkeit, darum reist das Pastell fast nie.'],[],{note:guessed}]
  ],
  layers:{room:work(.034,'ground','floor'),skirt:work(.02,'skirt','apron','shoe'),jacket:work(.013,'jacket','scarf','arms'),tray:work(.009,'face','cap','tray')}
})
