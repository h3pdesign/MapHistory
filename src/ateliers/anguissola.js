// Sofonisba Anguissola paints the Chess Game. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/anguissola.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const cremona=place(10.02,45.13,'Cremona'),rome=place(12.48,41.9,'Rome','Rom'),madrid=place(-3.7,40.42,'Madrid'),genoa=place(8.93,44.41,'Genoa','Genua'),palermo=place(13.36,38.12,'Palermo'),poznan=place(16.93,52.41,'Poznań','Posen')
export const anguissola=story('anguissola',{
  work:'anguissola-the-chess-game',outline,line:'#33261c',
  artist:['Sofonisba Anguissola','Sofonisba Anguissola'],title:['The Chess Game','Das Schachspiel'],
  parts:['ground','landscape','oak','lucia','europa','minerva','maid','faces','board'],primed:['#cbb896','#b5a07c'],under:[[42,32,22],[92,72,50],[150,124,88],[206,184,146]],
  details:{
    0:['Oil on canvas, 72 by 97 centimetres. It belongs to the Raczyński Foundation and hangs in the National Museum in Poznań.','Öl auf Leinwand, 72 mal 97 Zentimeter. Das Bild gehört der Raczyński-Stiftung und hängt im Nationalmuseum in Posen.'],
    1:['She sends drawings to Rome, and her father writes to Michelangelo to thank him for his advice. The sheet with the crying boy still exists. It is in Naples.','Sie schickt Zeichnungen nach Rom, und der Vater dankt Michelangelo brieflich für seinen Rat. Das Blatt mit dem weinenden Jungen gibt es noch. Es liegt in Neapel.'],
    4:['Lucia became a painter as well, and so did Europa. Minerva wrote and studied Latin. Lucia died young, before she was thirty.','Auch Lucia wurde Malerin, ebenso Europa. Minerva schrieb und lernte Latein. Lucia starb jung, noch vor ihrem dreißigsten Jahr.'],
    5:['Lucia holds a queen she has just taken. Around 1500 the queen had become the strongest piece on the board. In Italy people called it the game of the mad queen.','Lucia hält eine geschlagene Dame in der Hand. Um 1500 war die Dame zur stärksten Figur geworden. In Italien sprach man vom Schach der wütenden Dame.'],
    7:['In 1823 Count Atanazy Raczyński bought the picture in Paris. Before that it had belonged to Lucien Bonaparte, a brother of Napoleon.','1823 kaufte Graf Athanasius Raczyński das Bild in Paris. Davor hatte es Lucien Bonaparte gehört, einem Bruder Napoleons.']
  },
  chapters:[
    ['c. 1532','room','ground',[cremona],
      ['Six sisters and a brother','Sechs Schwestern und ein Bruder'],
      ['Sofonisba Anguissola is born in Cremona around 1532, the eldest of seven children of a nobleman. Her father wants his daughters to be taught like sons. From about 1546 she learns with the painter Bernardino Campi.','Sofonisba Anguissola wird um 1532 in Cremona geboren, als ältestes von sieben Kindern eines Adligen. Ihr Vater lässt die Töchter unterrichten wie Söhne. Ab etwa 1546 lernt sie bei dem Maler Bernardino Campi.'],
      ['A canvas with a warm ground stands on the easel.','Auf der Staffelei steht eine Leinwand mit warmem Grund.'],['ochre','lead'],
      {note:['The studio is her own Self-Portrait at the Easel, now in Łańcut. The canvas is widened and shows our picture.','Das Atelier ist ihr eigenes Selbstbildnis an der Staffelei, heute in Łańcut. Die Leinwand ist verbreitert und zeigt unser Bild.']}],
    ['1554',[.5,.5,1.02],'drawing',[cremona,rome],
      ['A test from Michelangelo','Eine Prüfung von Michelangelo'],
      ['Michelangelo sees her drawing of a laughing girl and says a crying boy would be harder. She sends him her little brother, bitten by a crab. The old master is impressed.','Michelangelo sieht ihre Zeichnung eines lachenden Mädchens und meint, ein weinender Junge sei schwerer. Sie schickt ihm ihren kleinen Bruder, den ein Krebs zwickt. Der alte Meister ist beeindruckt.'],
      ['She may not study the naked body as men do. So she draws her family.','Akte studieren wie die Männer darf sie nicht. Also zeichnet sie ihre Familie.'],['black'],{lines:[[cremona.at,rome.at]]}],
    ['1555',[.5,.28,.95],'garden',[cremona],
      ['A garden by the river','Ein Garten am Fluss'],
      ['The table stands under an oak. Behind it the land falls away towards a blue river and hills. It is no real view of Cremona, which lies in a plain.','Der Tisch steht unter einer Eiche. Dahinter fällt das Land zu einem blauen Fluss und Hügeln ab. Eine echte Ansicht ist es nicht, denn Cremona liegt in der Ebene.'],
      ['Far things are blue and soft, near leaves dark and sharp.','Fernes wird blau und weich, nahes Laub dunkel und scharf.'],['azurite','green','umber']],
    ['1555',[.45,.62,.95],'dresses',[cremona],
      ['Gold on brocade','Gold auf Brokat'],
      ['The sisters wear their best. Every thread of the brocade is there, and each pearl in the hair. Wealth is shown, but above all the skill of the eldest.','Die Schwestern tragen ihr Bestes. Jeder Faden des Brokats ist da und jede Perle im Haar. Gezeigt wird Wohlstand, vor allem aber das Können der Ältesten.'],
      ['Small strokes of yellow and white lie on dark cloth.','Kleine Striche in Gelb und Weiß liegen auf dunklem Stoff.'],['tin','lake','lead']],
    ['1555',[.42,.3,.62],'faces',[cremona],
      ['Lucia, Europa, Minerva','Lucia, Europa, Minerva'],
      ['Lucia on the left looks at us, sure of her move. Minerva raises her hand as if to speak. Little Europa in the middle laughs at her. The old maid at the edge watches.','Links blickt Lucia uns an, ihres Zuges sicher. Minerva hebt die Hand, als wolle sie etwas sagen. In der Mitte lacht die kleine Europa sie an. Am Rand sieht die alte Magd zu.'],
      ['Three moods in three faces, painted with a small soft brush.','Drei Stimmungen in drei Gesichtern, gemalt mit kleinem weichem Pinsel.'],['lead','vermilion','earths']],
    ['1555',[.45,.83,.62],'board',[cremona],
      ['A game for the mind','Ein Spiel für den Verstand'],
      ['Chess was thought to need the reason of men. Here women play it and enjoy it. On the edge of the board she writes in Latin that Sofonisba Anguissola, Amilcare’s daughter, painted her three sisters and a maid from life.','Schach galt als Spiel, das männlichen Verstand braucht. Hier spielen es Frauen und haben Freude daran. Auf den Rand des Brettes schreibt sie auf Latein, dass Sofonisba Anguissola, Amilcares Tochter, ihre drei Schwestern und eine Magd nach dem Leben gemalt hat.'],
      ['The carpet comes stitch by stitch, the letters last.','Der Teppich entsteht Stich für Stich, zuletzt kommt die Schrift.'],['vermilion','lead','black']],
    ['1559','easel','last',[cremona,madrid],
      ['Painter to a queen','Malerin einer Königin'],
      ['Vasari sees the picture in the family’s house and writes that the figures only lack speech. In 1559 she goes to the court of Philip II as lady-in-waiting and teaches the young queen Elisabeth to draw.','Vasari sieht das Bild im Haus der Familie und schreibt, den Figuren fehle nur noch die Sprache. 1559 geht sie als Hofdame zu Philipp II. und lehrt die junge Königin Elisabeth das Zeichnen.'],
      ['Last lights on jewels and eyes.','Letzte Lichter auf Schmuck und Augen.'],['lead'],{lines:[[cremona.at,madrid.at]]}],
    ['1624','room','rest',[genoa,palermo,poznan],
      ['A visit from Van Dyck','Besuch von Van Dyck'],
      ['She marries twice and lives in Genoa for about 35 years. In 1624 the young Van Dyck draws her in Palermo, old, nearly blind and with a clear mind. She dies there in 1625. The Chess Game now hangs in Poznań.','Sie heiratet zweimal und lebt etwa 35 Jahre in Genua. 1624 zeichnet sie der junge Van Dyck in Palermo, alt, fast blind und hellwach. Dort stirbt sie 1625. Das Schachspiel hängt heute in Posen.'],
      ['He noted down what she told him about the right light for a portrait.','Er notierte, was sie ihm über das richtige Licht für ein Bildnis sagte.'],[],{lines:[[genoa.at,palermo.at]],note:guessed}]
  ],
  layers:{garden:work(.028,'landscape','oak','ground'),dresses:work(.016,'lucia','europa','minerva','maid'),faces:work(.01,'faces'),board:work(.014,'board')}
})
