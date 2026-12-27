// Judith Leyster paints her Self-Portrait. Layers after the National Gallery of Art, Washington. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/leyster.json' with {type:'json'}
import {story,work,place} from './story.js'
const haarlem=place(4.64,52.38,'Haarlem'),amsterdam=place(4.9,52.373,'Amsterdam'),heemstede=place(4.62,52.35,'Heemstede'),utrecht=place(5.12,52.09,'Utrecht'),paris=place(2.35,48.86,'Paris'),washington=place(-77.02,38.89,'Washington')
export const leyster=story('leyster',{
  work:'leyster-self-portrait',maps:['holland'],outline,line:'#3a2e22',
  artist:['Judith Leyster','Judith Leyster'],title:['Self-Portrait','Selbstbildnis'],
  parts:['ground','easel','player','dress','sleeve','collar','cap','face','hand','palette'],primed:['#a5937b','#8e7c65'],under:[[34,27,21],[84,68,51],[146,126,100],[212,196,168]],
  towns:[[4.3124,52.08,'The Hague','Den Haag'],[4.497,52.16,'Leiden']],
  details:{
    0:['Oil on canvas, 74.6 by 65 centimetres. It hangs in the National Gallery of Art in Washington, a gift of Mr and Mrs Robert Woods Bliss.','Öl auf Leinwand, 74,6 mal 65 Zentimeter. Das Bild hängt in der National Gallery of Art in Washington, ein Geschenk des Ehepaars Bliss.'],
    1:['At the lower left, under the red skirt, a piece of the canvas is missing. It was replaced long ago by a finer cloth. In the restoration of 1992 the patch was kept.','Unten links, unter dem roten Rock, fehlt ein Stück Leinwand. Es wurde vor langer Zeit durch feineres Gewebe ersetzt. Bei der Restaurierung 1992 blieb der Flicken.'],
    2:['In her left hand are about twenty brushes, a palette and a cloth. Nobody needs that many for a fiddler. She is showing off, and does it with a wink.','In der linken Hand hält sie etwa zwanzig Pinsel, eine Palette und ein Tuch. So viele braucht niemand für einen Geiger. Sie gibt an, und das mit Augenzwinkern.'],
    4:['The pupil who ran away was called Willem Woutersz. His mother was to pay eight guilders and paid four. Hals had to pay a fine as well.','Der entlaufene Schüler hieß Willem Woutersz. Seine Mutter sollte acht Gulden zahlen und zahlte vier. Auch Hals musste eine Strafe zahlen.'],
    7:['The scholar Cornelis Hofstede de Groot found the mark on the Merry Couple in the Louvre. On this self-portrait it was Abraham Bredius who recognised her.','Der Forscher Cornelis Hofstede de Groot fand das Zeichen auf dem Lustigen Paar im Louvre. Auf diesem Selbstbildnis erkannte sie Abraham Bredius.']
  },
  chapters:[
    ['1609','room','ground',[haarlem,utrecht],
      ['Named after a brewery','Nach einer Brauerei benannt'],
      ['Judith Leyster is born in Haarlem in 1609. The name comes from her father’s brewery and means lodestar. In 1625 the business is bankrupt, and the family moves away for a while, to the land near Utrecht.','Judith Leyster wird 1609 in Haarlem geboren. Der Name kommt von der Brauerei des Vaters und bedeutet Leitstern. 1625 ist das Geschäft bankrott, und die Familie zieht für eine Weile in die Gegend von Utrecht.'],
      ['Over a thin white ground lies a grey-brown tone.','Über einem dünnen weißen Grund liegt ein graubrauner Ton.'],['chalk','umber'],
      {near:120,lines:[[haarlem.at,utrecht.at]],note:['The studio is this very self-portrait. The canvas on her easel was enlarged and shows the picture itself.','Das Atelier ist dieses Selbstbildnis selbst. Die Leinwand auf ihrer Staffelei wurde vergrößert und zeigt das Bild noch einmal.']}],
    ['c. 1630',[.5,.5,1.1],'drawing',[haarlem],
      ['Just a moment','Nur einen Augenblick'],
      ['She sits down with a swing, her arm over the back of the chair, and turns to us as if we had just come in. She is about 21 and laughs with open lips. That was thought improper for a lady.','Sie sitzt mit Schwung, den Arm über der Stuhllehne, und dreht sich zu uns, als wären wir gerade hereingekommen. Sie ist etwa 21 und lächelt mit offenem Mund. Für eine Dame galt das als unschicklich.'],
      ['The pose is set in a few loose lines.','Die Haltung steht mit wenigen lockeren Linien.'],['umber'],{near:120}],
    ['c. 1630',[.35,.75,.8],'dress',[haarlem],
      ['Too fine for work','Zu fein für die Arbeit'],
      ['Nobody paints in such clothes. The stiff collar and the silk say that painting is no dirty trade. She wants customers, and this picture is her shop sign.','In solchen Kleidern malt niemand. Der steife Kragen und die Seide sagen, dass Malen kein schmutziges Handwerk ist. Sie will Kunden, und dieses Bild ist ihr Aushängeschild.'],
      ['The red skirt is an opaque pink with clear red glazes over it.','Der rote Rock ist ein deckendes Rosa mit klaren roten Lasuren darüber.'],['lake','lead','black'],{near:120}],
    ['c. 1630',[.38,.42,.6],'white',[haarlem],
      ['Lace with a dry brush','Spitze mit trockenem Pinsel'],
      ['She has looked closely at Frans Hals, the great painter of Haarlem, and may have worked with him. Like him she sets quick strokes and leaves them as they are.','Frans Hals, den großen Maler von Haarlem, hat sie genau studiert und vielleicht bei ihm gearbeitet. Wie er setzt sie schnelle Striche und lässt sie stehen.'],
      ['The cuffs are laid wet over dry paint, in one go.','Die Manschetten kommen nass über trockene Farbe, in einem Zug.'],['lead','black'],{near:120}],
    ['c. 1630',[.36,.36,.36],'face',[haarlem],
      ['She laughs at us','Sie lacht uns an'],
      ['In 1633 she is the first woman whom the Haarlem guild is known to have accepted as a master painter. She has pupils. When one of them runs away to Frans Hals, she goes before the guild and is paid.','1633 nimmt die Haarlemer Zunft sie auf, als erste Frau, die man dort als Malermeisterin kennt. Sie hat Schüler. Als ihr einer zu Frans Hals davonläuft, geht sie vor die Zunft und bekommt Geld.'],
      ['Moist lights on the lip and in the eyes.','Feuchte Lichter auf der Lippe und in den Augen.'],['lead','vermilion','earths'],{near:120}],
    ['c. 1630',[.78,.45,.6],'player',[haarlem],
      ['A face under the fiddler','Ein Gesicht unter dem Geiger'],
      ['The merry fiddler comes from one of her successful pictures. Infrared light revealed that at first a woman’s head stood on the easel, perhaps her own. The advertisement was better with the fiddler.','Der fröhliche Geiger stammt aus einem ihrer erfolgreichen Bilder. Infrarotlicht verriet, dass auf der Staffelei zuerst ein Frauenkopf stand, vielleicht ihr eigener. Mit dem Geiger war die Werbung besser.'],
      ['Thin blue-grey and pink, looser than the rest.','Dünnes Blaugrau und Rosa, lockerer als der Rest.'],['smalt','lead','lake'],{near:120}],
    ['1636','easel','last',[haarlem,amsterdam,heemstede],
      ['Marriage to a colleague','Heirat mit einem Kollegen'],
      ['In 1636 she marries the painter Jan Miense Molenaer. They move to Amsterdam and later live in Heemstede. Few works from this time are known. She has children and probably runs the business. She dies in 1660.','1636 heiratet sie den Maler Jan Miense Molenaer. Sie ziehen nach Amsterdam und leben später in Heemstede. Aus dieser Zeit kennt man kaum Werke. Sie hat Kinder und führt wohl das Geschäft. 1660 stirbt sie.'],
      ['She holds a whole bundle of brushes, and one is at work.','Sie hält ein ganzes Bündel Pinsel, und einer ist bei der Arbeit.'],['lead'],{near:120,lines:[[haarlem.at,amsterdam.at],[amsterdam.at,heemstede.at]]}],
    ['1893','room','rest',[haarlem,paris,washington],
      ['The star under the signature','Der Stern unter der Signatur'],
      ['After her death she is forgotten, and her pictures are sold as works of Frans Hals. In 1893 her mark is found on one of them, a J and an L with a star. This portrait came to the National Gallery in Washington in 1949.','Nach ihrem Tod wird sie vergessen, und ihre Bilder gehen als Werke von Frans Hals durch den Handel. 1893 findet man auf einem ihr Zeichen, ein J und ein L mit einem Stern. Dieses Bildnis kam 1949 in die National Gallery in Washington.'],
      ['The lodestar shines again.','Der Leitstern leuchtet wieder.'],[],{note:['Layers after the National Gallery of Art, Washington. The order of work is a reconstruction, the brush strokes are computed.','Schichten nach der National Gallery of Art in Washington. Die Reihenfolge der Arbeit ist eine Rekonstruktion, die Pinselstriche sind berechnet.']}]
  ],
  layers:{dress:work(.024,'ground','dress#b86a72','sleeve'),white:work(.014,'collar','cap'),face:work(.012,'face','hand'),player:work(.016,'easel','player','palette')}
})
