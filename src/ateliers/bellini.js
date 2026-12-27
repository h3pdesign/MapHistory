// Giovanni Bellini paints Doge Leonardo Loredan. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/bellini.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const v=place(12.34,45.44,'Venice','Venedig'),l=place(-0.13,51.51,'London'),p=place(11.88,45.41,'Padua')
export const bellini=story('bellini',{
  work:'bellini-doge-leonardo-loredan',outline,line:'#3a2c20',
  artist:['Giovanni Bellini','Giovanni Bellini'],title:['Doge Leonardo Loredan','Der Doge Leonardo Loredan'],
  parts:['ground','parapet','robe','face','cap','beads'],primed:['#efe8d8','#cfc9bb'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['c. 1435','room','ground',[v,p],
      ['A family of painters','Eine Familie von Malern'],
      ['Giovanni Bellini grows up in a workshop in Venice. His father Jacopo paints, his brother Gentile too, and his sister marries Andrea Mantegna, the great painter of Padua.','Giovanni Bellini wächst in einer Werkstatt in Venedig auf. Vater Jacopo malt, Bruder Gentile auch, und die Schwester heiratet Andrea Mantegna, den großen Maler aus Padua.'],
      ['White ground on a panel of poplar.','Weißer Grund auf einer Tafel aus Pappelholz.'],['lead','chalk'],{lines:[[p.at,v.at]],detail:['Oil on poplar, 61 × 45 cm, National Gallery, London. The picture is smaller than the fame of its sitter suggests: the head is well under life size.','Öl auf Pappelholz, 61 × 45 cm, National Gallery, London. Das Bild ist kleiner, als der Ruhm des Mannes erwarten lässt: Der Kopf ist deutlich unter Lebensgröße.'],note:['The painter is a portrait said to show Bellini, probably from his circle. The easel was added.','Der Maler ist ein Bildnis, das Bellini zeigen soll, wohl aus seinem Umkreis. Die Staffelei ist ergänzt.']}],
    ['1501',[.5,.45,1],'drawing',[v],
      ['Venice chooses a doge','Venedig wählt einen Dogen'],
      ['In October 1501 the nobles elect Leonardo Loredan as head of the republic. He may wear gold, but he may not open letters from abroad alone. Bellini is the painter of the state.','Im Oktober 1501 wählen die Adligen Leonardo Loredan zum Oberhaupt der Republik. Er darf Gold tragen, aber Briefe aus dem Ausland nicht allein öffnen. Bellini ist der Maler des Staates.'],
      ['Fine lines fix the outline of the bust.','Feine Linien legen den Umriss der Büste fest.'],['black'],{detail:['Earlier doges were painted in strict profile, as on a coin. Loredan turns towards us by three quarters. In 1502 a poem by Lidio Catti already praises Bellini for this likeness.','Frühere Dogen malte man streng im Profil, wie auf einer Münze. Loredan wendet sich uns im Dreiviertelprofil zu. Schon 1502 rühmt ein Gedicht von Lidio Catti Bellini als seinen Porträtisten.']}],
    ['1501',[.5,.4,1],'blue',[v],
      ['A sky without clouds','Ein Himmel ohne Wolken'],
      ['Nothing distracts from the man, no curtain and no window. The ground is a deep blue that grows lighter towards the bottom, as the sky does over the lagoon.','Nichts lenkt von dem Mann ab, kein Vorhang und kein Fenster. Der Grund ist ein tiefes Blau, das nach unten heller wird wie der Himmel über der Lagune.'],
      ['Ultramarine with white, blended until no stroke is left.','Ultramarin mit Weiß, vertrieben, bis kein Strich mehr bleibt.'],['ultramarine','lead']],
    ['1501',[.5,.72,.85],'robe',[v],
      ['Gold without gold','Gold ohne Gold'],
      ['The robe of silk damask is woven with metal thread. Bellini uses no gold leaf. He sets short, thick strokes of yellow and white that catch the real light of the room.','Das Gewand aus Seidendamast ist mit Metallfäden durchwebt. Bellini nimmt kein Blattgold. Er setzt kurze, dicke Striche in Gelb und Weiß, die das echte Licht im Raum fangen.'],
      ['The paint stands up where the thread shines.','Wo der Faden glänzt, steht die Farbe erhaben.'],['lead','tin','ochre'],{detail:['The pomegranate pattern stands upside down on his chest. It was right side up on his back, which people saw when he walked in processions. The big buttons are called campanoni d’oro, golden bells.','Das Granatapfelmuster steht auf der Brust auf dem Kopf. Richtig herum saß es auf dem Rücken, den man bei Prozessionen sah. Die großen Knöpfe heißen campanoni d’oro, goldene Glocken.']}],
    ['1501',[.48,.33,.5],'face',[v],
      ['Two halves of a face','Zwei Hälften eines Gesichts'],
      ['The lit side of the mouth is stern, the shaded one almost smiles. Light comes from the left, as in pictures from Flanders, and finds each fold around the eyes.','Die helle Seite des Mundes ist streng, die dunkle lächelt fast. Das Licht kommt von links wie auf Bildern aus Flandern und findet jede Falte um die Augen.'],
      ['Thin layers of oil let the skin glow.','Dünne Schichten Öl lassen die Haut leuchten.'],['lead','ochre','vermilion'],{detail:['The horned cap, the corno, is the crown of Venice. Under it the doge wears a linen cap whose strings hang down beside the face.','Die gehörnte Mütze, der corno, ist die Krone Venedigs. Darunter trägt der Doge eine Leinenhaube, deren Bänder neben dem Gesicht herabhängen.']}],
    ['1501',[.5,.9,.7],'parapet',[v],
      ['A name on paper','Ein Name auf Papier'],
      ['A parapet of marble cuts off the body and makes the doge look like a bust. On it sticks a small sheet, once folded: IOANNES BELLINVS. Only the paint knows that it is not there.','Eine Brüstung aus Marmor schneidet den Körper ab und macht den Dogen zur Büste. Daran klebt ein kleiner, einst gefalteter Zettel: IOANNES BELLINVS. Nur die Farbe weiß, dass es ihn nicht gibt.'],
      ['The last thing is the signature.','Zuletzt kommt die Unterschrift.'],['redochre','umber','lead']],
    ['1509','easel','last',[v],
      ['The republic against all','Die Republik gegen alle'],
      ['In 1509 the pope, the emperor, France and Spain unite against Venice. Loredan stays calm and gives his own silver to the war chest. The city survives. Dürer writes that Bellini is very old and still the best.','1509 verbünden sich Papst, Kaiser, Frankreich und Spanien gegen Venedig. Loredan bleibt ruhig und gibt eigenes Silber für die Kriegskasse. Die Stadt übersteht es. Dürer schreibt, Bellini sei sehr alt und noch immer der Beste.'],
      ['Light touches on eyes and cap.','Helle Tupfer auf Augen und Mütze.'],['lead']],
    ['1844','room','rest',[v,l],
      ['From a palace to London','Aus einem Palast nach London'],
      ['Bellini dies in 1516, Loredan in 1521. After the fall of the republic a British lord takes the picture from the Grimani palace. In 1844 the National Gallery buys it from William Beckford.','Bellini stirbt 1516, Loredan 1521. Nach dem Ende der Republik holt ein britischer Lord das Bild aus dem Palast der Grimani. 1844 kauft es die National Gallery von William Beckford.'],
      ['Giorgione and Titian learned in his workshop.','Giorgione und Tizian lernten in seiner Werkstatt.'],[],{lines:[[v.at,l.at]],detail:['The row of doges in the council hall, painted by Gentile Bellini, burned in 1577. This small panel escaped, probably because it hung in a private house.','Die Reihe der Dogen im Ratssaal, gemalt von Gentile Bellini, verbrannte 1577. Diese kleine Tafel entging dem Feuer, wohl weil sie in einem Privathaus hing.'],note:guessed}]
  ],
  layers:{blue:work(.04,'ground'),robe:work(.02,'robe','beads'),face:work(.013,'face','cap'),parapet:work(.02,'parapet')}
})
