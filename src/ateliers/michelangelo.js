// Michelangelo paints The Creation of Adam. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/michelangelo.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const f=place(11.25,43.77,'Florence','Florenz'),r=place(12.454,41.903,'Rome','Rom'),k=place(10.3,44.08,'Carrara'),c=place(11.98,43.65,'Caprese')
export const michelangelo=story('michelangelo',{
  work:'michelangelo-the-creation-of-adam',outline,line:'#3a2c20',
  artist:['Michelangelo','Michelangelo'],title:['The Creation of Adam','Die Erschaffung Adams'],
  parts:['ground','hill','adam','mantle','angels','god','scarf'],primed:['#d9cfba','#bcb4a1'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1475','room','ground',[c,f],
      ['I am no painter','Ich bin kein Maler'],
      ['Michelangelo Buonarroti is born in Caprese and learns for a while with the painter Ghirlandaio in Florence. But he wants to carve stone. With his Pietà and his David he is famous before he is thirty.','Michelangelo Buonarroti wird in Caprese geboren und lernt eine Weile beim Maler Ghirlandaio in Florenz. Doch er will Stein behauen. Mit Pietà und David ist er vor dreißig berühmt.'],
      ['Fresh lime plaster, still wet.','Frischer Kalkputz, noch feucht.'],['lead'],{lines:[[c.at,f.at]],detail:['Fresco, about 2.8 × 5.7 metres, Sistine Chapel, Vatican. It is the fourth of nine scenes along the middle of a ceiling some 40 metres long.','Fresko, etwa 2,8 × 5,7 Meter, Sixtinische Kapelle, Vatikan. Es ist die vierte von neun Szenen in der Mitte einer rund 40 Meter langen Decke.'],note:['The painter is a portrait by his pupil Daniele da Volterra. In truth he painted this fresco on the ceiling. Here it stands on an easel so that one can watch.','Der Maler ist ein Bildnis seines Schülers Daniele da Volterra. In Wahrheit malte er dieses Fresko an die Decke. Hier steht es auf einer Staffelei, damit man zusehen kann.']}],
    ['1508',[.5,.5,1],'drawing',[f,r],
      ['An order from the pope','Ein Befehl des Papstes'],
      ['Julius II calls him to Rome in 1508. Twelve apostles are planned. Michelangelo calls that a poor thing and gets a free hand. In the end there are more than three hundred figures.','Julius II. ruft ihn 1508 nach Rom. Geplant sind zwölf Apostel. Michelangelo nennt das eine ärmliche Sache und bekommt freie Hand. Am Ende sind es mehr als dreihundert Figuren.'],
      ['The drawing on paper is pressed or pricked into the wet plaster.','Die Zeichnung auf Papier wird in den feuchten Putz geritzt oder gepaust.'],['black'],{lines:[[f.at,r.at]],detail:['He did not lie on his back. He stood on a scaffold of his own design, his head bent backwards. In a poem he mocks himself: my beard points to heaven, and the brush drips on my face.','Er lag nicht auf dem Rücken. Er stand auf einem selbst entworfenen Gerüst, den Kopf im Nacken. In einem Gedicht spottet er: Der Bart zeigt zum Himmel, und der Pinsel tropft mir ins Gesicht.']}],
    ['1511',[.2,.6,.6],'hill',[r],
      ['A race with the plaster','Ein Wettlauf mit dem Putz'],
      ['True fresco means painting into wet plaster. Each morning only as much is laid on as can be painted by evening. What dries too early must be knocked off again.','Echtes Fresko heißt, in nassen Putz zu malen. Jeden Morgen wird nur so viel aufgetragen, wie bis zum Abend bemalt ist. Was zu früh trocknet, muss wieder abgeschlagen werden.'],
      ['Earths and lime, no costly blue.','Erden und Kalk, kein teures Blau.'],['green','ochre','smalt']],
    ['1511',[.2,.55,.55],'adam',[r],
      ['A body wakes','Ein Körper erwacht'],
      ['Adam lies on the bare earth like a statue that has just been carved. He is complete, but he has no strength yet. The hand hangs from the wrist and waits.','Adam liegt auf der nackten Erde wie eine Statue, die eben behauen wurde. Er ist vollendet, aber noch ohne Kraft. Die Hand hängt vom Gelenk und wartet.'],
      ['Seams in the plaster still show the days of work.','Nähte im Putz zeigen bis heute die Tagewerke.'],['ochre','redochre','lead'],{detail:['The seams show that Adam was painted in about four days, and the whole scene in about sixteen.','Nach den Nähten zu urteilen, entstand Adam in etwa vier Tagen und die ganze Szene in etwa sechzehn.']}],
    ['1511',[.75,.4,.6],'mantle',[r],
      ['A cloak full of angels','Ein Mantel voller Engel'],
      ['God does not stand, he flies. His cloak swells like a sail and carries a crowd of angels. Whom does he hold in his arm? Some say Eve, who is not made yet, others say Wisdom.','Gott steht nicht, er fliegt. Sein Mantel bläht sich wie ein Segel und trägt eine Schar Engel. Wen hält er im Arm? Manche sagen Eva, die noch nicht erschaffen ist, andere die Weisheit.'],
      ['Purple-brown behind light skin.','Purpurbraun hinter heller Haut.'],['redochre','green','umber'],{detail:['In 1990 an American doctor pointed out that the outline of the cloak looks like a cut through a human brain. Michelangelo had dissected bodies. Whether he meant it, nobody knows.','1990 fiel einem amerikanischen Arzt auf, dass der Umriss des Mantels einem Schnitt durch das menschliche Gehirn gleicht. Michelangelo hatte Leichen seziert. Ob er es so meinte, weiß niemand.']}],
    ['1511',[.52,.4,.45],'god',[r],
      ['The gap','Die Lücke'],
      ['Before him God had stood on the ground and touched or blessed Adam. Michelangelo leaves a gap between two fingers. In it lies everything: a spark, a breath, a life.','Vor ihm stand Gott auf dem Boden und berührte oder segnete Adam. Michelangelo lässt eine Lücke zwischen zwei Fingern. In ihr liegt alles: ein Funke, ein Atemzug, ein Leben.'],
      ['The finest hatching sits on the hands.','Auf den Händen liegt die feinste Schraffur.'],['lead','redochre','black'],{detail:['The most famous finger is not by him. Cracks in the vault damaged Adam’s hand, and around 1565 Domenico Carnevali repainted part of it.','Der berühmteste Finger ist nicht von ihm. Risse im Gewölbe beschädigten Adams Hand, und um 1565 malte Domenico Carnevali einen Teil davon neu.']}],
    ['1512','easel','last',[r],
      ['The ceiling is open','Die Decke wird enthüllt'],
      ['After four years the chapel is opened on the eve of All Saints in 1512. Vasari says the whole world came running. The painter is thirty-seven and his eyes are ruined for months.','Nach vier Jahren wird die Kapelle am Vorabend von Allerheiligen 1512 geöffnet. Vasari sagt, die ganze Welt sei herbeigelaufen. Der Maler ist siebenunddreißig, und seine Augen sind für Monate verdorben.'],
      ['A few accents are set when the plaster is dry.','Einige Akzente kommen auf den trockenen Putz.'],['lead']],
    ['1980','room','rest',[r],
      ['Colour under the soot','Farbe unter dem Ruß'],
      ['Candle smoke and glue darkened the ceiling for centuries. From 1980 restorers clean it bit by bit. Bright green, pink and violet come to light, and a long dispute begins.','Kerzenrauch und Leim verdunkelten die Decke über Jahrhunderte. Ab 1980 wird sie Stück für Stück gereinigt. Helles Grün, Rosa und Violett kommen ans Licht, und ein langer Streit beginnt.'],
      ['Michelangelo dies in Rome in 1564, aged 88.','Michelangelo stirbt 1564 in Rom, mit 88 Jahren.'],[],{detail:['The cleaning mixture lay on the paint for about three minutes and was then taken off with a sponge and water. The work in the chapel lasted until 1994.','Die Reinigungspaste lag etwa drei Minuten auf der Farbe und wurde dann mit Schwamm und Wasser abgenommen. Die Arbeit in der Kapelle dauerte bis 1994.'],note:guessed}]
  ],
  layers:{hill:work(.03,'ground','hill'),adam:work(.018,'adam'),mantle:work(.02,'mantle','angels','scarf'),god:work(.013,'god')}
})
