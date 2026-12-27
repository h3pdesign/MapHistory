// Claude Lorrain paints Seaport with the Embarkation of the Queen of Sheba. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/claude.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const c=place(5.8,48.4,'Chamagne'),r=place(12.48,41.9,'Rome','Rom'),n=place(14.27,40.85,'Naples','Neapel'),p=place(2.35,48.86,'Paris'),l=place(-0.13,51.51,'London')
export const claude=story('claude',{
  work:'claude-seaport-with-the-embarkation-of-the-queen-of-sheba',outline,line:'#3a2c20',
  artist:['Claude Lorrain','Claude Lorrain'],title:['Seaport with the Embarkation of the Queen of Sheba','Seehafen mit der Einschiffung der Königin von Saba'],
  parts:['ground','sky','sun','sea','ruin','palace','tree','tower','ships','shore','people'],primed:['#c9b795','#ae9f81'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['c. 1600','room','ground',[c,r],
      ['The pastry cook','Der Pastetenbäcker'],
      ['Claude Gellée comes from a village in Lorraine. As a boy he walks to Rome, as a pastry cook, so they say, and cooks for a painter. From him he learns the trade. He never moves away again.','Claude Gellée kommt aus einem Dorf in Lothringen. Als Junge wandert er nach Rom, als Pastetenbäcker, wie man erzählt, und kocht für einen Maler. Von ihm lernt er das Handwerk. Er zieht nie wieder fort.'],
      ['A light, warm ground.','Ein heller, warmer Grund.'],['lead','ochre'],{lines:[[c.at,r.at]],detail:['Oil on canvas, 149 × 197 cm, National Gallery, London. The inventory number is 14: it was among the very first pictures of the gallery in 1824.','Öl auf Leinwand, 149 × 197 cm, National Gallery, London. Die Inventarnummer ist 14: Es gehörte 1824 zu den allerersten Bildern der Galerie.'],note:['The painter is an engraved portrait from later times. The easel was added.','Der Maler ist ein gestochenes Bildnis aus späterer Zeit. Die Staffelei ist ergänzt.']}],
    ['1648',[.5,.5,1],'drawing',[r,p],
      ['An order from a general','Der Auftrag eines Generals'],
      ['The duke of Bouillon commands the pope’s troops and orders two large pictures. Claude draws the lines of the harbour with a ruler. All of them run towards one point on the horizon.','Der Herzog von Bouillon führt die Truppen des Papstes und bestellt zwei große Bilder. Claude zieht die Linien des Hafens mit dem Lineal. Alle laufen auf einen Punkt am Horizont zu.'],
      ['Ruled lines for steps and columns.','Linien mit dem Lineal für Stufen und Säulen.'],['black'],{detail:['The round tower is a greeting to the client, whose family is called de la Tour d’Auvergne. His name also stands on the lowest step at the right.','Der runde Turm ist ein Gruß an den Auftraggeber, dessen Familie de la Tour d’Auvergne heißt. Sein Name steht auch auf der untersten Stufe rechts.']}],
    ['1648',[.45,.3,.9],'sky',[r],
      ['Into the sun','In die Sonne hinein'],
      ['Before Claude hardly anyone put the sun itself into the middle of a picture. He had lain in the fields outside Rome before dawn and watched how the light grows and the colours change.','Vor Claude hat kaum jemand die Sonne selbst in die Mitte eines Bildes gesetzt. Er lag vor Tagesanbruch auf den Feldern vor Rom und sah zu, wie das Licht wächst und die Farben sich wandeln.'],
      ['Yellow passes into blue without a seam.','Gelb geht ohne Naht in Blau über.'],['lead','tin','smalt']],
    ['1648',[.45,.75,.85],'sea',[r],
      ['A path on the water','Ein Weg auf dem Wasser'],
      ['Each small wave takes a little of the sun and passes it on, right up to our feet. No breaker roars. The queen will have a calm voyage.','Jede kleine Welle nimmt ein wenig Sonne und reicht sie weiter, bis vor unsere Füße. Keine Brandung tost. Die Königin wird eine ruhige Fahrt haben.'],
      ['Short horizontal strokes with bright edges.','Kurze waagerechte Striche mit hellen Kanten.'],['ultramarine','green','lead']],
    ['1648',[.5,.45,1],'palace',[r,n],
      ['A harbour that never was','Ein Hafen, den es nie gab'],
      ['On the left stands a ruin, on the right a new palace, and both frame the light like curtains. Such a port exists nowhere. He builds it from Rome, from Naples and from longing.','Links steht eine Ruine, rechts ein neuer Palast, und beide rahmen das Licht wie Vorhänge. Einen solchen Hafen gibt es nirgends. Er baut ihn aus Rom, aus Neapel und aus Sehnsucht.'],
      ['Architecture with a fine brush, dark against the light.','Architektur mit feinem Pinsel, dunkel gegen das Licht.'],['ochre','umber','lead']],
    ['1648',[.75,.68,.5],'people',[r],
      ['The queen is very small','Die Königin ist ganz klein'],
      ['On the steps in the middle distance a lady in red goes down to a boat, wearing a crown. She sets off to test Solomon with riddles. In the Bible she comes with camels, Claude gives her the sea.','Auf der Treppe im Mittelgrund steigt eine Dame in Rot zum Boot hinab, mit Krone. Sie bricht auf, um Salomo mit Rätseln zu prüfen. In der Bibel kommt sie mit Kamelen, Claude schenkt ihr das Meer.'],
      ['Figures a few millimetres high.','Figuren von wenigen Millimetern.'],['vermilion','ultramarine','lead'],{detail:['He used to joke that he sold the landscape and gave the figures away for free. The people on the bridge are single dots.','Er soll gescherzt haben, er verkaufe die Landschaft und gebe die Figuren umsonst dazu. Die Leute auf der Brücke sind einzelne Punkte.']}],
    ['1682','easel','last',[r],
      ['The Book of Truth','Das Buch der Wahrheit'],
      ['Because others forge his pictures, Claude draws each one in a book before it leaves the house, the Liber Veritatis. He dies in Rome in 1682, a rich and quiet man.','Weil andere seine Bilder fälschen, zeichnet Claude jedes in ein Buch, bevor es das Haus verlässt, das Liber Veritatis. Er stirbt 1682 in Rom, ein reicher und stiller Mann.'],
      ['The sun gets its last yellow.','Die Sonne bekommt ihr letztes Gelb.'],['tin']],
    ['1856','room','rest',[p,l],
      ['Turner insists','Turner besteht darauf'],
      ['Turner is said to have wept before a Claude because he could never paint like that. In his will he leaves two pictures to the nation, on condition that they hang beside two by Claude. They still do.','Turner soll vor einem Claude geweint haben, weil er so nie malen könne. In seinem Testament vermacht er dem Staat zwei Bilder, wenn sie neben zwei von Claude hängen. Sie hängen dort noch heute.'],
      ['English parks were laid out to look like Claude’s pictures.','Englische Parks wurden nach Claudes Bildern angelegt.'],[],{lines:[[p.at,l.at]],note:guessed}]
  ],
  layers:{sky:work(.034,'ground','sky','sun'),sea:work(.022,'sea','shore'),palace:work(.018,'ruin','palace','tree','tower','ships'),people:work(.009,'people')}
})
