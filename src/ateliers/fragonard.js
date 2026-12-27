// Jean-Honoré Fragonard paints The Swing. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/fragonard.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const g=place(6.92,43.66,'Grasse'),p=place(2.35,48.86,'Paris'),r=place(12.48,41.9,'Rome','Rom'),l=place(-0.13,51.51,'London')
export const fragonard=story('fragonard',{
  work:'fragonard-the-swing',outline,line:'#3a2c20',
  artist:['Jean-Honoré Fragonard','Jean-Honoré Fragonard'],title:['The Swing','Die Schaukel'],
  parts:['ground','trees','light','bush','garden','cupid','lover','old','dress','lady','rope'],primed:['#d2c3a2','#b6a98c'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1732','room','ground',[g,p,r],
      ['From the town of perfume','Aus der Stadt der Düfte'],
      ['Fragonard is a glover’s son from Grasse in Provence. In Paris he learns briefly with Chardin, then with Boucher. He wins the prize of Rome. Everyone expects great history from him.','Fragonard ist der Sohn eines Handschuhmachers aus Grasse in der Provence. In Paris lernt er kurz bei Chardin, dann bei Boucher. Er gewinnt den Rompreis. Alle erwarten große Historienbilder von ihm.'],
      ['A light ground on a small canvas.','Ein heller Grund auf kleiner Leinwand.'],['lead','chalk'],{lines:[[g.at,p.at],[p.at,r.at]],detail:['Oil on canvas, 81 × 64 cm, Wallace Collection, London. The full title is The Happy Accidents of the Swing.','Öl auf Leinwand, 81 × 64 cm, Wallace Collection, London. Der volle Titel heißt Die glücklichen Zufälle der Schaukel.'],note:['The painter is a portrait of him in later years. The easel was added.','Der Maler ist ein Bildnis aus späteren Jahren. Die Staffelei ist ergänzt.']}],
    ['1767',[.5,.6,1.05],'drawing',[p],
      ['An indecent order','Ein unanständiger Auftrag'],
      ['A gentleman of the court wants his mistress on a swing, pushed by a bishop, and himself where he can see her legs. The painter Doyen turns red and refuses. He sends the man to Fragonard.','Ein Herr vom Hof wünscht seine Geliebte auf einer Schaukel, angestoßen von einem Bischof, und sich selbst dort, wo er ihre Beine sieht. Der Maler Doyen lehnt entsetzt ab. Er schickt den Mann zu Fragonard.'],
      ['He draws almost nothing and starts with paint.','Er zeichnet fast nichts und beginnt gleich mit Farbe.'],['umber'],{detail:['The story stands in the diary of the writer Charles Collé in October 1767. He does not name the client. A baron de Saint-Julien is often mentioned, but this has not been proved.','Die Geschichte steht im Oktober 1767 im Tagebuch des Schriftstellers Charles Collé. Den Auftraggeber nennt er nicht. Oft fällt der Name eines Barons de Saint-Julien, bewiesen ist das nicht.']}],
    ['1767',[.45,.3,1],'trees',[p],
      ['A park like the sea','Ein Park wie das Meer'],
      ['The trees foam like waves in blue and green. In between a cloud of light opens, just where the swing will fly. He had studied old, overgrown gardens in Tivoli.','Die Bäume schäumen wie Wellen in Blau und Grün. Dazwischen öffnet sich eine Wolke aus Licht, genau dort, wo die Schaukel fliegen wird. In Tivoli hatte er alte, verwilderte Gärten studiert.'],
      ['Loose, wet strokes, blue over brown.','Lockere, nasse Striche, Blau über Braun.'],['prussian','green','umber']],
    ['1767',[.6,.65,1],'garden',[p],
      ['Silence, says the stone','Pst, sagt der Stein'],
      ['On the left a stone Cupid puts a finger to his lips. It is a well-known statue by Falconet, made for Madame de Pompadour. He knows what goes on here and does not tell.','Links legt ein steinerner Amor den Finger an die Lippen. Es ist eine bekannte Statue von Falconet, gemacht für Madame de Pompadour. Er weiß, was hier vorgeht, und verrät nichts.'],
      ['Flowers as dots, stone as mist.','Blumen als Punkte, Stein als Nebel.'],['green','lead','ochre']],
    ['1767',[.45,.75,.95],'men',[p],
      ['Two men, two ends of a rope','Zwei Männer, zwei Enden'],
      ['An older man pulls the ropes in the shade and suspects nothing. In front the young one lies in the roses and stretches out his arm. The bishop of the order has become a harmless husband.','Ein älterer Mann zieht im Schatten an den Seilen und ahnt nichts. Vorn liegt der junge in den Rosen und streckt den Arm aus. Aus dem bestellten Bischof ist ein harmloser Ehemann geworden.'],
      ['The cheeks of the young man are flushed.','Die Wangen des jungen Mannes glühen.'],['lead','black','ochre'],{detail:['At the feet of the old man a small white dog barks. Dogs stand for faithfulness. This one sounds the alarm, and nobody listens.','Vor dem alten Mann bellt ein kleiner weißer Hund. Hunde stehen für Treue. Dieser schlägt Alarm, und niemand hört hin.']}],
    ['1767',[.45,.6,.55],'dress',[p],
      ['A shoe takes off','Ein Schuh fliegt davon'],
      ['Pink silk opens like a blossom in the one ray of sun. The slipper sails towards the statue. In a second all will be over, and he paints exactly this second.','Rosa Seide öffnet sich wie eine Blüte im einzigen Sonnenstrahl. Der Pantoffel segelt auf die Statue zu. In einer Sekunde ist alles vorbei, und genau diese Sekunde malt er.'],
      ['Wet into wet, without a second try.','Nass in nass, ohne zweiten Versuch.'],['lead','vermilion','lake'],{detail:['The cleaning in 2021 showed that he moved her knee and the petticoat while painting, as well as the shoulder of the young man. Else he hardly corrected anything.','Die Reinigung 2021 zeigte, dass er ihr Knie und den Unterrock beim Malen verschob, ebenso die Schulter des jungen Mannes. Sonst verbesserte er kaum etwas.']}],
    ['1789','easel','last',[p,g],
      ['The world of the swing ends','Die Welt der Schaukel endet'],
      ['The Revolution takes his clients, many go to the guillotine. David, the strict painter of the new time, gets him a post at the new museum in the Louvre. In 1806 Fragonard dies, almost forgotten.','Die Revolution nimmt ihm die Kunden, viele enden unter der Guillotine. David, der strenge Maler der neuen Zeit, verschafft ihm eine Stelle am neuen Museum im Louvre. 1806 stirbt Fragonard, fast vergessen.'],
      ['Sparks of white on lace and roses.','Weiße Funken auf Spitze und Rosen.'],['lead']],
    ['1865','room','rest',[p,l],
      ['Bought by a lord','Von einem Lord gekauft'],
      ['In 1865 Lord Hertford buys the picture in Paris, in the same year as the Laughing Cavalier by Hals. Both hang in the Wallace Collection in London. In 2021 the yellow varnish came off.','1865 kauft Lord Hertford das Bild in Paris, im selben Jahr wie den Lachenden Kavalier von Hals. Beide hängen in der Wallace Collection in London. 2021 kam der gelbe Firnis herunter.'],
      ['Films and fashion still quote the flying shoe.','Filme und Mode zitieren den fliegenden Schuh bis heute.'],[],{lines:[[p.at,l.at]],note:guessed}]
  ],
  layers:{trees:work(.03,'trees','light','ground'),garden:work(.018,'bush','garden','cupid'),men:work(.012,'lover','old','rope'),dress:work(.011,'dress','lady')}
})
