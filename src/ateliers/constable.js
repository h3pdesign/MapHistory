// Constable paints the Hay Wain. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/constable.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const flatford=place(1.02,51.96,'Flatford'),london=place(-0.13,51.51,'London'),paris=place(2.35,48.86,'Paris')
export const constable=story('constable',{
  work:'constable-the-hay-wain',outline,line:'#33271c',
  artist:['John Constable','John Constable'],title:['The Hay Wain','Der Heuwagen'],
  parts:['ground','sky','trees','meadow','house','water','shore','cart','dog'],primed:['#b8835c','#9c6a46'],under:[[38,32,22],[84,74,48],[142,128,92],[206,196,166]],
  details:{
    0:['Oil on canvas, 1.30 by 1.85 metres. It hangs in the National Gallery in London.','Öl auf Leinwand, 1,30 mal 1,85 Meter. Das Bild hängt in der National Gallery in London.'],
    1:['He called these canvases his six-footers. A size like that was meant for history and myth. He used it for a wagon in a stream.','Er nannte diese Bilder seine Sechsfüßer. Ein solches Format war für Geschichte und Sage gedacht. Er nahm es für einen Karren im Bach.'],
    3:['The scene looks from the forecourt of Flatford Mill over the mill stream. The house and the mill belong to the National Trust, and visitors can stand on the very spot.','Man blickt vom Vorplatz der Mühle in Flatford über den Mühlbach. Haus und Mühle gehören dem National Trust, und man kann an derselben Stelle stehen.'],
    5:['The wagon has low sides, better for timber than for hay. John Dunthorne drew it for him in the cold of February 1821. A barrel in the water was painted out, but still shows through.','Der Wagen hat niedrige Seiten, eher für Holz als für Heu. John Dunthorne zeichnete ihn im kalten Februar 1821 für ihn. Ein Fass im Wasser wurde übermalt, schimmert aber noch durch.'],
    6:['The dealer John Arrowsmith first offered 70 pounds, and Constable refused. In 1824 he sold it to him with two other pictures for 250. He never went to fetch his medal.','Der Händler John Arrowsmith bot zuerst 70 Pfund, und Constable lehnte ab. 1824 verkaufte er es ihm mit zwei anderen Bildern für 250. Seine Medaille holte er nie ab.']
  },
  chapters:[
    ['1776','room','ground',[flatford,london],
      ['The miller’s son','Der Sohn des Müllers'],
      ['John Constable is born in East Bergholt in 1776. His father owns the mill at Flatford on the River Stour. The boy is to become a miller, but he wants to paint. These scenes made me a painter, he says later.','John Constable wird 1776 in East Bergholt geboren. Seinem Vater gehört die Mühle von Flatford am Fluss Stour. Der Junge soll Müller werden, doch er will malen. Diese Bilder machten mich zum Maler, sagt er später.'],
      ['A warm, reddish-brown ground wakes the greens.','Ein warmer rotbrauner Grund weckt das Grün.'],['redochre'],{lines:[[flatford.at,london.at]],note:['The painter is his portrait by Daniel Gardner, 1796. Photo: Stephencdickson, CC BY-SA 4.0, changed. The easel was added.','Der Maler ist sein Bildnis von Daniel Gardner, 1796. Foto: Stephencdickson, CC BY-SA 4.0, verändert. Die Staffelei ist ergänzt.'],near:52}],
    ['1820',[.5,.5,1.1],'drawing',[london,flatford],
      ['Painted far from the river','Fern vom Fluss gemalt'],
      ['Constable lives in London now and has only sketches from home. First he paints the whole scene once as a trial, in full size. For the wagon a friend in the village sends him a drawing.','Constable lebt nun in London und hat nur Skizzen von daheim. Zuerst malt er die ganze Szene einmal zur Probe, in voller Größe. Für den Wagen schickt ihm ein Freund aus dem Dorf eine Zeichnung.'],
      ['The large sketch is in the Victoria and Albert Museum.','Die große Skizze ist im Victoria and Albert Museum.'],['black'],{lines:[[flatford.at,london.at]],near:52}],
    ['1821',[.6,.3,1],'sky',[flatford],
      ['Real weather','Echtes Wetter'],
      ['The sky is the chief organ of feeling in a landscape, he writes. He studies clouds like a scientist and notes day, hour and wind on the back of each sketch. Here a shower has just passed.','Der Himmel sei in einer Landschaft das wichtigste Organ des Gefühls, schreibt er. Er erforscht Wolken wie ein Naturforscher und notiert Tag, Stunde und Wind auf der Rückseite. Hier ist gerade ein Schauer vorbei.'],
      ['Grey underneath, white where the sun hits.','Unten grau, weiß, wo die Sonne trifft.'],['prussian','lead','black'],{near:52}],
    ['1821',[.3,.45,.85],'trees',[flatford],
      ['Willy Lott’s house','Das Haus von Willy Lott'],
      ['The farmer Willy Lott lives on the left. It is said that in over eighty years he hardly spent a night away from home. The house still stands. Behind it are elms, each a portrait of its own.','Links wohnt der Bauer Willy Lott. Man sagt, er habe in über achtzig Jahren kaum eine Nacht anderswo verbracht. Das Haus steht heute noch. Dahinter wachsen Ulmen, jede ein eigenes Bildnis.'],
      ['Many different greens side by side, not one brown sauce.','Viele verschiedene Grün nebeneinander, keine braune Soße.'],['green','tin','umber'],{near:52}],
    ['1821',[.6,.75,.9],'water',[flatford],
      ['Snow of light','Schnee aus Licht'],
      ['Wind and sun play on the river. Constable sets small dots of pure white. Mockers call it Constable’s snow. On the far meadow tiny people are making hay.','Wind und Sonne spielen auf dem Fluss. Constable setzt kleine Punkte aus reinem Weiß. Spötter nennen es Constables Schnee. Auf der Wiese in der Ferne machen winzige Menschen Heu.'],
      ['Quick flicks of the palette knife.','Schnelle Spritzer mit dem Palettmesser.'],['lead','umber','green'],{near:52}],
    ['1821',[.6,.78,.45],'cart',[flatford],
      ['Noon at the ford','Mittag an der Furt'],
      ['The empty wagon stands in the shallow water. Perhaps the wheels are cooling, for wood shrinks in the heat. The dog waits on the bank. A horse with a rider was painted over at the end.','Der leere Wagen steht im flachen Wasser. Vielleicht kühlen die Räder, denn Holz schrumpft bei Hitze. Der Hund wartet am Ufer. Ein Pferd mit Reiter wurde am Ende übermalt.'],
      ['A little red on the harness makes all the green greener.','Etwas Rot am Geschirr macht alles Grün noch grüner.'],['vermilion','umber','black'],{near:52}],
    ['1824','easel','last',[london,paris],
      ['Gold from Paris','Gold aus Paris'],
      ['At the Royal Academy it finds no buyer in 1821. A dealer takes it to Paris. At the Salon of 1824 it is a sensation, the King awards a gold medal, and Delacroix looks at it closely.','In der Königlichen Akademie findet es 1821 keinen Käufer. Ein Händler bringt es nach Paris. Im Salon von 1824 ist es eine Sensation, der König verleiht eine Goldmedaille, und Delacroix schaut genau hin.'],
      ['Constable himself never left England.','Constable selbst hat England nie verlassen.'],['lead'],{lines:[[london.at,paris.at]],near:52}],
    ['1886','room','rest',[paris,london],
      ['England as people dream it','England, wie man es sich träumt'],
      ['Constable dies in London in 1837, without great fame. In 1886 the Hay Wain is given to the National Gallery. Now it hangs on biscuit tins and calendars, though it was once a bold picture.','Constable stirbt 1837 in London, ohne großen Ruhm. 1886 kommt der Heuwagen als Geschenk in die National Gallery. Heute ziert er Keksdosen und Kalender, obwohl er einst ein kühnes Bild war.'],
      ['He called it simply Landscape: Noon.','Er selbst nannte es einfach Landschaft: Mittag.'],[],{lines:[[paris.at,london.at]],note:guessed,near:52}]
  ],
  layers:{sky:work(.034,'sky'),trees:work(.02,'ground','trees','house'),water:work(.018,'meadow','water','shore'),cart:work(.009,'cart','dog')}
})
