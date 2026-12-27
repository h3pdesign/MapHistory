// Caravaggio paints the Supper at Emmaus. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/caravaggio.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const milan=place(9.19,45.46,'Milan','Mailand'),rome=place(12.48,41.9,'Rome','Rom'),jerusalem=place(35.23,31.78,'Jerusalem'),naples=place(14.27,40.85,'Naples','Neapel'),malta=place(14.51,35.9,'Malta'),ercole=place(11.2,42.39,'Porto Ercole'),london=place(-0.13,51.51,'London')
export const caravaggio=story('caravaggio',{
  work:'caravaggio-the-supper-at-emmaus',outline,line:'#d8b98a',
  artist:['Caravaggio','Caravaggio'],title:['The Supper at Emmaus','Das Abendmahl in Emmaus'],
  parts:['ground','wall','chair','cloth','keeper','cleophas','pilgrim','christ','food'],primed:['#5e4030','#483024'],under:[[22,18,16],[58,42,32],[116,88,64],[204,170,130]],
  details:{
    0:['Oil on canvas, 141 by 196 centimetres. It hangs in the National Gallery in London.','Öl auf Leinwand, 141 mal 196 Zentimeter. Das Bild hängt in der National Gallery in London.'],
    1:['He scratched short lines into the wet ground with the end of the brush. They marked where a model had to sit when it came back the next day.','Mit dem Pinselstiel ritzte er kurze Linien in den feuchten Grund. Sie zeigten, wo ein Modell sitzen musste, wenn es am nächsten Tag wiederkam.'],
    3:['Caravaggio moved the knee of one disciple behind the carpet, not in front of it. So nothing distracts from the arms.','Das Knie des einen Jüngers schob Caravaggio hinter den Teppich statt davor. So lenkt nichts von den Armen ab.'],
    5:['The shadow of the basket on the cloth looks like a fish with a tail. The fish is an old sign for Christ. Whether that is meant or chance, nobody can say.','Der Schatten des Korbes auf dem Tuch sieht aus wie ein Fisch mit Schwanz. Der Fisch ist ein altes Zeichen für Christus. Ob das Absicht ist, kann niemand sagen.'],
    6:['In 1606, after his flight, he painted the same supper again. That picture is in Milan. The basket is gone, Christ is older, and there is hardly any gesture.','1606, nach seiner Flucht, malte er dasselbe Mahl noch einmal. Das Bild ist in Mailand. Der Korb fehlt, Christus ist älter, und es gibt kaum eine Geste.']
  },
  chapters:[
    ['1592','room','ground',[milan,rome],
      ['A young man from Lombardy','Ein junger Mann aus der Lombardei'],
      ['Michelangelo Merisi is named after the small town of Caravaggio near Milan. As a young man he comes to Rome, poor and quick to anger. He paints fruit, card sharps and boys, straight from life.','Michelangelo Merisi heißt nach dem Städtchen Caravaggio bei Mailand. Als junger Mann kommt er nach Rom, arm und jähzornig. Er malt Früchte, Falschspieler und Jungen, direkt nach dem Leben.'],
      ['A dark brown ground. Light will come last.','Ein dunkelbrauner Grund. Das Licht kommt zuletzt.'],['umber','redochre'],{lines:[[milan.at,rome.at]],note:['The painter is a chalk drawing by Ottavio Leoni, who knew him. No self-portrait at the easel exists. The easel was added.','Der Maler ist eine Kreidezeichnung von Ottavio Leoni, der ihn kannte. Ein Selbstbildnis an der Staffelei gibt es nicht. Die Staffelei ist ergänzt.']}],
    ['1601',[.5,.5,1.05],'drawing',[jerusalem,rome],
      ['On the road to Emmaus','Auf dem Weg nach Emmaus'],
      ['Two disciples leave Jerusalem after the death of Jesus. A stranger walks with them. At supper in Emmaus he blesses the bread, and they know him. In that moment he will vanish.','Zwei Jünger verlassen nach dem Tod Jesu Jerusalem. Ein Fremder geht mit ihnen. Beim Abendessen in Emmaus segnet er das Brot, und sie erkennen ihn. Im selben Augenblick wird er verschwinden.'],
      ['No drawings by him survive. He works directly on the canvas, with models before him.','Zeichnungen von ihm sind nicht erhalten. Er arbeitet direkt auf der Leinwand, mit Modellen vor sich.'],['lead'],{lines:[[jerusalem.at,rome.at]]}],
    ['1601',[.5,.35,1.05],'wall',[rome],
      ['A bare wall','Eine kahle Wand'],
      ['The patron is Ciriaco Mattei, a rich Roman nobleman. No halo, no angels: only a wall, a table and a chair. A hard light falls from the upper left, as from a cellar window.','Auftraggeber ist Ciriaco Mattei, ein reicher römischer Adliger. Kein Heiligenschein, keine Engel: nur eine Wand, ein Tisch und ein Stuhl. Hartes Licht fällt von links oben, wie aus einem Kellerfenster.'],
      ['The shadow behind the head of Christ takes the place of a halo.','Der Schatten hinter dem Kopf Christi ersetzt den Heiligenschein.'],['umber','black','ochre']],
    ['1601',[.24,.45,.7],'keeper',[rome],
      ['One sees nothing','Einer sieht nichts'],
      ['The innkeeper keeps his cap on and does not understand. Cleophas on the left is about to jump up. His elbow comes through a hole in the sleeve and almost out of the picture.','Der Wirt behält die Mütze auf und versteht nichts. Kleophas links will gerade aufspringen. Sein Ellbogen kommt durch ein Loch im Ärmel und fast aus dem Bild.'],
      ['Green cloth, and a small patch of white in the tear.','Grüner Stoff, und im Riss ein kleiner weißer Fleck.'],['green','black','lead']],
    ['1601',[.68,.45,.75],'christ',[rome],
      ['A young Christ without a beard','Ein junger Christus ohne Bart'],
      ['He is young, soft and beardless, so the friends did not know him. The other disciple wears a pilgrim’s shell and flings out his arms like a cross. One hand reaches towards us, one into the dark.','Er ist jung, weich und bartlos, darum erkannten ihn die Freunde nicht. Der andere Jünger trägt eine Pilgermuschel und breitet die Arme aus wie ein Kreuz. Eine Hand greift zu uns, eine ins Dunkel.'],
      ['Skin and red cloth step out of the brown ground.','Haut und rotes Tuch treten aus dem braunen Grund.'],['vermilion','lake','lead']],
    ['1601',[.55,.72,.55],'food',[rome],
      ['A basket on the edge','Ein Korb am Rand'],
      ['Bread, a roast fowl, water and wine. The basket stands over the edge of the table and seems about to fall. The fruit is of autumn, although Easter is in spring, a critic complains later.','Brot, ein gebratenes Huhn, Wasser und Wein. Der Korb ragt über die Tischkante und scheint gleich zu fallen. Es sind Herbstfrüchte, obwohl Ostern im Frühling liegt, tadelt später ein Kritiker.'],
      ['Under the wine glass a brush drawing was found.','Unter dem Weinglas fand man eine Pinselzeichnung.'],['lead','tin','green']],
    ['1606','easel','last',[rome,naples,malta],
      ['A man on the run','Ein Mann auf der Flucht'],
      ['In May 1606 Caravaggio kills a man in a fight and flees from Rome. He paints in Naples, on Malta and in Sicily, always moving on, and his pictures grow darker and emptier.','Im Mai 1606 tötet Caravaggio in einem Streit einen Mann und flieht aus Rom. Er malt in Neapel, auf Malta und in Sizilien, immer auf dem Sprung, und seine Bilder werden dunkler und leerer.'],
      ['One last light on the glass and the grapes.','Ein letztes Licht auf Glas und Trauben.'],['lead'],{lines:[[rome.at,naples.at],[naples.at,malta.at]]}],
    ['1839','room','rest',[ercole,rome,london],
      ['Dead on the way to pardon','Tot auf dem Weg zur Gnade'],
      ['He dies in July 1610 in Porto Ercole, on his way back to Rome, where a pardon awaits him. The Supper passes through the Borghese collection. In 1839 it is the first Caravaggio in the National Gallery.','Er stirbt im Juli 1610 in Porto Ercole, auf dem Rückweg nach Rom, wo die Begnadigung wartet. Das Abendmahl geht durch die Sammlung Borghese. 1839 ist es der erste Caravaggio der National Gallery.'],
      ['Rembrandt, Velázquez and Ribera learned from his light.','Rembrandt, Velázquez und Ribera lernten von seinem Licht.'],[],{lines:[[rome.at,london.at]],note:guessed}]
  ],
  layers:{wall:work(.034,'ground','wall','chair','cloth'),keeper:work(.016,'keeper','cleophas'),christ:work(.014,'christ','pilgrim'),food:work(.01,'food')}
})
