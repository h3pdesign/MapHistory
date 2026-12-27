// Rembrandt paints the Night Watch. Layers and pigments after the Rijksmuseum's Operation Night Watch. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/rembrandt.json' with {type:'json'}
import {story,work,place} from './story.js'
const leiden=place(4.497,52.16,'Leiden'),amsterdam=place(4.9,52.373,'Amsterdam')
export const rembrandt=story('rembrandt',{
  work:'rembrandt-the-night-watch',maps:['holland'],outline,line:'#dcc9a2',
  artist:['Rembrandt van Rijn','Rembrandt van Rijn'],title:['The Night Watch','Die Nachtwache'],
  parts:['ground','wall','floor','guards','flag','red','girl','drum','captain','lieutenant'],primed:['#7b6147','#634c36'],under:[[28,21,15],[76,57,39],[138,112,80],[212,190,150]],
  towns:[[4.3571,52.0116,'Delft'],[4.3124,52.08,'The Hague','Den Haag'],[4.64,52.38,'Haarlem'],[5.12,52.09,'Utrecht']],
  details:{
    0:['Oil on canvas, 3.79 by 4.54 metres today. It hangs in the Rijksmuseum in Amsterdam at the end of the Gallery of Honour, in a room built for it.','Öl auf Leinwand, heute 3,79 mal 4,54 Meter. Das Bild hängt im Rijksmuseum in Amsterdam am Ende der Ehrengalerie, in einem eigens gebauten Saal.'],
    3:['The dog looks pale because its paint has worn off. What we see is partly the first sketch in chalky colour.','Der Hund wirkt blass, weil seine Farbe abgerieben ist. Was wir sehen, ist zum Teil die erste Skizze in kreidiger Farbe.'],
    4:['The men show how a musket is used: one loads, one fires, one blows out the pan. Behind the captain once hung a cloud of powder smoke, which has nearly vanished.','Die Männer zeigen, wie man eine Muskete bedient: Einer lädt, einer schießt, einer bläst die Pfanne aus. Hinter dem Hauptmann hing einst eine Rauchwolke, die fast verschwunden ist.'],
    6:['Between two men in the background an eye and a painter’s cap can be made out. Many think that Rembrandt looks at us there.','Zwischen zwei Männern im Hintergrund erkennt man ein Auge und eine Malermütze. Viele glauben, dass uns dort Rembrandt ansieht.'],
    7:['We know the lost strips from a small copy by Gerrit Lundens. In 2021 a computer learned Rembrandt’s style from it, and for a time the missing parts hung beside the canvas as prints.','Die verlorenen Streifen kennen wir aus einer kleinen Kopie von Gerrit Lundens. 2021 malte ein Computer sie in Rembrandts Art nach, und eine Zeit lang hingen sie als Drucke neben dem Bild.']
  },
  chapters:[
    ['1606','room','ground',[leiden,amsterdam],
      ['A miller’s son from Leiden','Ein Müllerssohn aus Leiden'],
      ['Rembrandt van Rijn is born in Leiden in 1606. Around 1631 he moves to Amsterdam and is soon the most wanted portrait painter in the city. In 1639 he buys a large house, far too dear for him.','Rembrandt van Rijn wird 1606 in Leiden geboren. Um 1631 zieht er nach Amsterdam und ist bald der gefragteste Bildnismaler der Stadt. 1639 kauft er ein großes Haus, viel zu teuer für ihn.'],
      ['The canvas is soaked with an oil full of lead, against the damp wall. Over it lies a brown ground with quartz.','Die Leinwand ist mit bleihaltigem Öl getränkt, wegen der feuchten Wand. Darüber liegt ein brauner Grund mit Quarz.'],['umber'],
      {near:120,lines:[[leiden.at,amsterdam.at]],note:['The studio is his small picture The Artist in his Studio, about 1628. The panel was turned round, so that we can see it.','Das Atelier ist sein kleines Bild Der Künstler im Atelier, um 1628. Die Tafel wurde umgedreht, damit wir sie sehen.']}],
    ['1639',[.5,.5,1.02],'drawing',[amsterdam],
      ['Eighteen men and their money','Achtzehn Männer und ihr Geld'],
      ['The civic guard builds a new hall. For it Captain Frans Banninck Cocq and his men want a group portrait. They pay about 100 guilders each, more or less according to their place in the picture.','Die Bürgerwehr baut einen neuen Saal. Dafür wollen Hauptmann Frans Banninck Cocq und seine Leute ein Gruppenbild. Jeder zahlt etwa 100 Gulden, je nach Platz im Bild mehr oder weniger.'],
      ['He sketches with pale paint rich in chalk. Scans found this drawing under the surface.','Er skizziert mit heller, kreidereicher Farbe. Scanner fanden diese Zeichnung unter der Oberfläche.'],['chalk'],{near:120}],
    ['1640',[.5,.3,1],'dark',[amsterdam],
      ['A gate and its shadow','Ein Tor und sein Schatten'],
      ['Other painters line the guards up like pins. Rembrandt lets them stream out of a dark gate at the moment of the order to march. The picture is so large that he probably painted it under a roof in his yard.','Andere Maler stellen die Schützen auf wie Kegel. Rembrandt lässt sie aus einem dunklen Tor strömen, im Augenblick des Befehls zum Abmarsch. Das Bild ist so groß, dass er es wohl unter einem Dach im Hof malte.'],
      ['Transparent browns first, from back to front.','Zuerst durchsichtige Brauntöne, von hinten nach vorn.'],['umber','black'],{near:120}],
    ['1641',[.5,.5,.95],'guards',[amsterdam],
      ['Pikes, drums and second thoughts','Spieße, Trommeln und Änderungen'],
      ['He changes his mind while he works. Scans show feathers on a helmet that he painted out, a leg he moved, a sword he gave up and more spears than we see now.','Bei der Arbeit überlegt er es sich immer wieder anders. Scanner zeigen Federn an einem Helm, die er übermalte, ein verschobenes Bein, ein aufgegebenes Schwert und mehr Spieße als heute.'],
      ['Smalt, a blue glass, has turned grey and brown since then.','Smalte, ein blaues Glas, ist seither grau und braun geworden.'],['smalt','ochre','vermilion'],{near:120}],
    ['1642',[.3,.68,.42],'girl',[amsterdam],
      ['A girl made of light','Ein Mädchen aus Licht'],
      ['Between the men a girl in gold hurries by. The claws of the hen at her belt are the emblem of the company. Some see in her the features of his wife Saskia, who dies in June 1642.','Zwischen den Männern eilt ein Mädchen in Gold vorbei. Die Krallen des Huhns an ihrem Gürtel sind das Zeichen der Kompanie. Manche sehen in ihr die Züge seiner Frau Saskia, die im Juni 1642 stirbt.'],
      ['Thick yellow and white, laid on almost like plaster.','Dickes Gelb und Weiß, fast wie Gips aufgetragen.'],['tin','lead'],{near:120}],
    ['1642',[.55,.72,.5],'leaders',[amsterdam],
      ['Black and gold','Schwarz und Gold'],
      ['The captain in black gives the order, and the shadow of his hand falls on the yellow coat of Lieutenant Willem van Ruytenburch. The hand comes out of the picture towards us.','Der Hauptmann in Schwarz gibt den Befehl, und der Schatten seiner Hand fällt auf den gelben Rock des Leutnants Willem van Ruytenburch. Die Hand kommt aus dem Bild heraus auf uns zu.'],
      ['The gold embroidery holds arsenic pigments that glow yellow and orange.','In der Goldstickerei stecken arsenhaltige Pigmente, die gelb und orange leuchten.'],['orpiment','tin','black','lake'],{near:120}],
    ['1642','easel','last',[amsterdam],
      ['Not a night at all','Gar keine Nacht'],
      ['The picture is hung in 1642. The guards march in daylight, but varnish and soot darkened the picture so much that around 1800 it was called the Night Watch. The name stayed.','1642 wird das Bild aufgehängt. Die Schützen ziehen bei Tageslicht aus, doch Firnis und Ruß machten das Bild so dunkel, dass man es um 1800 Nachtwache nannte. Der Name blieb.'],
      ['He signs on the step in the middle.','Er signiert auf der Stufe in der Mitte.'],['lead'],{near:120}],
    ['1715','room','rest',[amsterdam],
      ['Cut to fit a wall','Zugeschnitten für eine Wand'],
      ['In 1715 the canvas was cut on all four sides to fit between two doors of the town hall. The strips are lost. Since 1885 it hangs in the Rijksmuseum, where it has been examined since 2019 before the eyes of visitors.','1715 schnitt man die Leinwand an allen vier Seiten ab, damit sie im Rathaus zwischen zwei Türen passte. Die Streifen sind verloren. Seit 1885 hängt sie im Rijksmuseum, wo sie seit 2019 vor den Augen der Besucher untersucht wird.'],
      ['Rembrandt went bankrupt in 1656 and died in Amsterdam in 1669.','Rembrandt ging 1656 bankrott und starb 1669 in Amsterdam.'],[],{near:120,note:['Layers and pigments after the Rijksmuseum’s Operation Night Watch. The brush strokes are computed.','Schichten und Pigmente nach der Operation Nachtwache des Rijksmuseums. Die Pinselstriche sind berechnet.']}]
  ],
  layers:{dark:work(.034,'wall','ground','floor'),guards:work(.018,'guards','flag','red','drum'),girl:work(.01,'girl'),leaders:work(.013,'captain','lieutenant')}
})
