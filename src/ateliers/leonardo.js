// Leonardo da Vinci paints the Mona Lisa. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/leonardo.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const vinci=place(10.92,43.78,'Vinci'),florence=place(11.26,43.77,'Florence','Florenz'),milan=place(9.19,45.46,'Milan','Mailand'),rome=place(12.48,41.9,'Rome','Rom'),amboise=place(.98,47.41,'Amboise'),paris=place(2.35,48.86,'Paris')
export const leonardo=story('leonardo',{
  work:'leonardo-mona-lisa',outline,line:'#3a2c20',
  artist:['Leonardo da Vinci','Leonardo da Vinci'],title:['Mona Lisa','Mona Lisa'],
  parts:['ground','land','dress','skin','hair','hands'],primed:['#ece4d2','#ddd2ba'],under:[[44,33,22],[98,74,48],[158,128,88],[214,190,150]],
  details:{
    0:['Oil on one thin board of poplar, about 77 by 53 centimetres. It hangs in the Louvre in the Salle des États, behind armoured glass.','Öl auf einem einzigen dünnen Pappelbrett, etwa 77 mal 53 Zentimeter. Es hängt im Louvre im Ständesaal hinter Panzerglas.'],
    2:['All four edges still have a ridge where the paint ended against the first frame. So nothing was ever cut off, although the two columns at the sides are hardly to be seen.','An allen vier Rändern blieb ein kleiner Wulst, wo die Farbe am ersten Rahmen endete. Es wurde also nie etwas abgeschnitten, obwohl die zwei Säulen am Rand kaum zu sehen sind.'],
    4:['The board has bent a little and has an old crack of 11 centimetres, which starts at the top. Two wooden pieces were set in from behind to hold it.','Das Brett hat sich leicht gewölbt und oben einen alten Riss von 11 Zentimetern. Zwei eingesetzte Hölzer halten ihn von hinten.'],
    5:['In 2023 chemists found a rare lead compound in a tiny speck of the ground. Leonardo seems to have cooked his oil with lead oxide, so that thick layers would dry.','2023 fanden Chemiker in einem winzigen Splitter der Grundierung eine seltene Bleiverbindung. Leonardo kochte sein Öl wohl mit Bleioxid, damit dicke Schichten trocknen.'],
    7:['In 1956 a man threw a stone at her. A small spot by the left elbow was hurt and repaired. The glass has protected her ever since.','1956 warf ein Mann einen Stein nach ihr. Eine kleine Stelle am linken Ellbogen wurde beschädigt und ausgebessert. Seitdem schützt sie das Glas.']
  },
  chapters:[
    ['1452','room','ground',[vinci,florence,milan],
      ['A notary’s son from Vinci','Der Sohn eines Notars aus Vinci'],
      ['Leonardo is born near Vinci in 1452, the son of a notary and a peasant girl. He learns painting in Florence and serves the duke of Milan for seventeen years. In 1500 he comes back to Florence.','Leonardo wird 1452 bei Vinci geboren, als Sohn eines Notars und eines Bauernmädchens. Er lernt das Malen in Florenz und dient siebzehn Jahre dem Herzog von Mailand. 1500 kehrt er nach Florenz zurück.'],
      ['He paints on a board of poplar with a white ground of lead white.','Er malt auf einer Tafel aus Pappelholz mit einem weißen Grund aus Bleiweiß.'],['lead'],
      {lines:[[vinci.at,florence.at],[florence.at,milan.at]],note:['The studio was imagined by Cesare Maccari in 1863. The picture on the easel was exchanged.','Das Atelier hat sich Cesare Maccari 1863 ausgemalt. Das Bild auf der Staffelei wurde ausgetauscht.']}],
    ['1503',[.5,.5,1.15],'drawing',[florence],
      ['The wife of a silk merchant','Die Frau eines Seidenhändlers'],
      ['Francesco del Giocondo deals in silk. His wife Lisa Gherardini is 24. In October 1503 an official in Florence notes in the margin of a book that Leonardo is at work on her head.','Francesco del Giocondo handelt mit Seide. Seine Frau Lisa Gherardini ist 24. Im Oktober 1503 notiert ein Florentiner Beamter am Rand eines Buches, dass Leonardo an ihrem Kopf arbeitet.'],
      ['The outline is set. He changed the position of one finger later.','Der Umriss steht. Die Lage eines Fingers änderte er später.'],['black']],
    ['c. 1503','easel','under',[florence],
      ['Light and shade first','Zuerst Licht und Schatten'],
      ['She sits on a balcony and turns to us by a quarter. That was new in Florence, where ladies were shown in profile. An unfinished picture by Leonardo reveals how he began, with brown shadows on white.','Sie sitzt auf einem Balkon und wendet sich uns zu. Das war neu in Florenz, wo man Damen im Profil zeigte. Ein unvollendetes Bild Leonardos verrät, wie er begann, mit braunen Schatten auf Weiß.'],
      ['Thin brown paint models the whole figure.','Dünne braune Farbe formt die ganze Gestalt.'],['umber','black']],
    ['c. 1505',[.5,.33,1.1],'land',[florence,milan],
      ['A dream landscape','Eine Traumlandschaft'],
      ['Behind her roads wind towards lakes and cold mountains. The land on the left lies lower than on the right, and no one has found it on a map for certain. Leonardo knew the Alps from Milan.','Hinter ihr winden sich Wege zu Seen und kalten Bergen. Links liegt das Land tiefer als rechts, und niemand hat es je sicher auf einer Karte gefunden. Von Mailand aus kannte Leonardo die Alpen.'],
      ['The farther away, the paler and bluer. He called it the perspective of the air.','Je weiter weg, desto blasser und blauer. Er nannte es die Perspektive der Luft.'],['azurite','umber','lead']],
    ['c. 1506',[.5,.68,1.05],'dress',[florence],
      ['A dress without jewels','Ein Kleid ohne Schmuck'],
      ['The merchant’s wife wears no ring and no necklace. A fine veil lies over her hair. Old varnish has made the dress much darker than it once was.','Die Kaufmannsfrau trägt keinen Ring und keine Kette. Über dem Haar liegt ein feiner Schleier. Alter Firnis hat das Kleid viel dunkler gemacht, als es einmal war.'],
      ['Dark glazes over brown, with tiny folds along the neck.','Dunkle Lasuren über Braun, mit winzigen Falten am Ausschnitt.'],['umber','black','ochre']],
    ['c. 1506',[.48,.3,.42],'skin',[florence],
      ['Layers thinner than a hair','Schichten, dünner als ein Haar'],
      ['There is no line in this face. Shadows form in many clear coats, some only one or two thousandths of a millimetre thick. X-rays at the Louvre measured them. Leonardo called the effect sfumato, like smoke.','In diesem Gesicht gibt es keine Linie. Schatten entstehen aus vielen klaren Schichten, manche nur ein bis zwei Tausendstel Millimeter dick. Röntgenstrahlen im Louvre haben sie gemessen. Leonardo nannte es sfumato, wie Rauch.'],
      ['Each layer has to dry before the next one can follow.','Jede Schicht muss trocknen, bevor die nächste folgen kann.'],['lead','vermilion','umber']],
    ['1516',[.5,.83,.65],'hands',[rome,amboise],
      ['Over the Alps on a mule','Auf dem Maultier über die Alpen'],
      ['He never hands the portrait over. At the age of 64 he follows King Francis I to France, and pictures travel with him. He dies near Amboise on 2 May 1519.','Er gibt das Bildnis nie aus der Hand. Mit 64 Jahren folgt er König Franz I. nach Frankreich, und Bilder reisen mit ihm. Am 2. Mai 1519 stirbt er bei Amboise.'],
      ['The hands rest on the arm of the chair, right over left.','Die Hände ruhen auf der Lehne des Stuhls, die rechte über der linken.'],['lead','ochre'],{lines:[[rome.at,amboise.at]]}],
    ['1911','easel','last',[paris,florence],
      ['The empty wall','Die leere Wand'],
      ['The king keeps the picture, and since the Revolution it belongs to the Louvre. On 21 August 1911 the glazier Vincenzo Peruggia carries it out under his smock. It turns up in Florence in 1913 and is the most famous picture in the world.','Der König behält das Bild, seit der Revolution gehört es dem Louvre. Am 21. August 1911 trägt es der Handwerker Vincenzo Peruggia unter seinem Kittel hinaus. 1913 taucht es in Florenz auf und ist nun das berühmteste Bild der Welt.'],
      ['A yellow varnish still lies over the blue of the sky.','Über dem Blau des Himmels liegt bis heute ein gelber Firnis.'],[],{lines:[[paris.at,florence.at]],note:guessed}]
  ],
  layers:{land:work(.03,'ground','land'),dress:work(.03,'dress'),skin:work(.016,'hair','skin'),hands:work(.016,'hands')}
})
