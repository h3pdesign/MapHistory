// Jacopo Tintoretto paints The Last Supper. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/tintoretto.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const v=place(12.34,45.44,'Venice','Venedig')
export const tintoretto=story('tintoretto',{
  work:'tintoretto-the-last-supper',outline,line:'#3a2c20',
  artist:['Jacopo Tintoretto','Jacopo Tintoretto'],title:['The Last Supper','Das Abendmahl'],
  parts:['ground','room','lamp','angels','floor','table','apostles','christ','servants','basket'],primed:['#5a3a28','#4e3222'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['c. 1518','room','ground',[v],
      ['The little dyer','Der kleine Färber'],
      ['Jacopo Robusti is the son of a silk dyer, a tintore, and so all call him Tintoretto. They say that Titian threw him out of the workshop after a few days. He learns alone.','Jacopo Robusti ist der Sohn eines Seidenfärbers, eines tintore, und so nennen ihn alle Tintoretto. Tizian, heißt es, warf ihn nach wenigen Tagen aus der Werkstatt. Er lernt allein.'],
      ['A dark brown ground, that saves time.','Ein dunkelbrauner Grund, das spart Zeit.'],['umber','redochre'],{detail:['Oil on canvas, 3.7 × 5.7 metres, church of San Giorgio Maggiore, Venice. It still hangs in the choir for which it was painted.','Öl auf Leinwand, 3,7 × 5,7 Meter, Kirche San Giorgio Maggiore, Venedig. Das Bild hängt noch immer im Chor, für den es gemalt wurde.'],note:['The painter is his self-portrait as a young man. The easel was added, the real canvas is almost six metres wide.','Der Maler ist sein Selbstbildnis als junger Mann. Die Staffelei ist ergänzt, die echte Leinwand ist fast sechs Meter breit.']}],
    ['c. 1592',[.5,.5,1],'drawing',[v],
      ['Dolls in a box','Puppen in der Schachtel'],
      ['For difficult scenes he models small figures of wax, puts them into a box like a stage and lights them with candles. So he finds shadows that nobody else would invent.','Für schwierige Szenen formt er kleine Figuren aus Wachs, stellt sie in einen Kasten wie auf eine Bühne und beleuchtet sie mit Kerzen. So findet er Schatten, die niemand sonst erfinden würde.'],
      ['White lines on the dark canvas.','Weiße Linien auf der dunklen Leinwand.'],['lead']],
    ['c. 1592',[.7,.45,.8],'room',[v],
      ['The table runs away','Der Tisch läuft davon'],
      ['Leonardo set the table straight across. Here it runs aslant into the dark, and the servants stand in front. From the nave of the church the painted table seems to continue the altar.','Leonardo stellte den Tisch quer. Hier läuft er schräg ins Dunkel, und vorn stehen die Diener. Vom Kirchenschiff aus scheint der gemalte Tisch den Altar fortzusetzen.'],
      ['Broad strokes, the ground stays visible.','Breite Striche, der Grund bleibt sichtbar.'],['umber','black','ochre'],{detail:['The painting works from two sides: the people in the nave look along the table, and the monks behind the altar stood right beside it.','Das Bild wirkt von zwei Seiten: Die Leute im Schiff blicken den Tisch entlang, und die Mönche hinter dem Altar standen direkt daneben.']}],
    ['c. 1592',[.4,.52,.75],'table',[v],
      ['Bread for everyone','Brot für alle'],
      ['The apostles are simple men, half in shadow. It is not the moment of betrayal. Christ gives them bread, the first communion, as the priest does at the altar beside the picture.','Die Apostel sind einfache Männer, halb im Schatten. Es geht nicht um den Verrat. Christus reicht ihnen das Brot, die erste Kommunion, so wie der Priester am Altar neben dem Bild.'],
      ['Lights are dragged dry over the dark.','Lichter werden trocken über das Dunkel gezogen.'],['lead','vermilion','azurite']],
    ['c. 1592',[.5,.35,.5],'christ',[v],
      ['Two kinds of light','Zwei Arten von Licht'],
      ['A lamp of oil smokes under the ceiling. The stronger light comes from Christ himself. It strikes the table and leaves the unbelieving servants dark.','Unter der Decke raucht eine Öllampe. Das stärkere Licht kommt von Christus selbst. Es trifft den Tisch und lässt die ahnungslosen Diener dunkel.'],
      ['Yellow white, set thickly around the head.','Gelbliches Weiß, dick um den Kopf gesetzt.'],['lead','tin','vermilion'],{detail:['One man sits alone on the near side of the table, with his back to us and without a halo. He is taken for Judas.','Ein Mann sitzt allein auf der vorderen Seite des Tisches, mit dem Rücken zu uns und ohne Heiligenschein. Man hält ihn für Judas.']}],
    ['c. 1592',[.65,.55,.8],'angels',[v],
      ['Angels of smoke','Engel aus Rauch'],
      ['Nobody at the table notices that the smoke turns into angels. Meanwhile a maid kneels at a basket, and a cat looks to see whether something falls off for her.','Niemand am Tisch merkt, dass aus dem Rauch Engel werden. Vorn kniet eine Magd am Korb, und eine Katze schaut, ob etwas für sie abfällt.'],
      ['Drawn with a dry brush, almost only white.','Mit trockenem Pinsel gezeichnet, fast nur Weiß.'],['lead','ochre','black']],
    ['1594','easel','last',[v],
      ['The last pictures','Die letzten Bilder'],
      ['Tintoretto is over seventy, and his son Domenico and helpers paint with him. For the same church he makes an Entombment. In May 1594 he dies of a fever.','Tintoretto ist über siebzig, sein Sohn Domenico und Gehilfen malen mit. Für dieselbe Kirche entsteht noch eine Grablegung. Im Mai 1594 stirbt er an einem Fieber.'],
      ['Last sparks on glass and metal.','Letzte Funken auf Glas und Metall.'],['lead'],{detail:['His daughter Marietta was a painter as well and worked in his shop dressed as a boy when she was a child. She died some years before him.','Auch seine Tochter Marietta war Malerin und arbeitete als Kind in Jungenkleidern in seiner Werkstatt. Sie starb einige Jahre vor ihm.']}],
    ['2025','room','rest',[v],
      ['Still in its place','Noch am alten Platz'],
      ['Napoleon’s men took many pictures from Venice, this one stayed. In 2025 restorers set up a laboratory in the sacristy, take off brown varnish and hang it in the choir again.','Napoleons Leute nahmen viele Bilder aus Venedig mit, dieses blieb. 2025 richten Restauratoren in der Sakristei ein Labor ein, nehmen braunen Firnis ab und hängen es wieder in den Chor.'],
      ['The church was designed by Andrea Palladio.','Die Kirche entwarf Andrea Palladio.'],[],{note:guessed}]
  ],
  layers:{room:work(.03,'ground','room','floor'),table:work(.018,'table','apostles'),christ:work(.012,'christ','lamp'),angels:work(.014,'angels','servants','basket')}
})
