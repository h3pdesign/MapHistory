// Holbein paints Hermann von Wedigh. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/holbeinWedigh.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const basel=place(7.59,47.56,'Basel'),cologne=place(6.96,50.94,'Cologne','Köln'),london=place(-0.13,51.51,'London'),newYork=place(-73.96,40.78,'New York')
export const holbeinWedigh=story('holbeinWedigh',{
  work:'holbein-hermann-von-wedigh',outline,line:'#26221d',
  artist:['Hans Holbein the Younger','Hans Holbein der Jüngere'],title:['Hermann von Wedigh','Hermann von Wedigh'],
  parts:['ground','table','coat','fur','shirt','hair','face','hat','hands','gloves','book'],primed:['#d8cfbc','#c3b89f'],under:[[26,26,24],[70,66,56],[128,114,92],[202,184,152]],
  details:{
    0:['Oil and gold on oak, 42 by 32 centimetres, with a narrow strip added at the bottom. The panel belongs to the Metropolitan Museum in New York.','Öl und Gold auf Eichenholz, 42 mal 32 Zentimeter, unten mit einem schmalen Streifen ergänzt. Die Tafel gehört dem Metropolitan Museum in New York.'],
    1:['The Steelyard was a town within the town: its own wharf, halls, scales and laws, close to London Bridge. Holbein painted several of its men, and each could show friends at home how he looked.','Der Stalhof war eine Stadt in der Stadt: eigener Kai, eigene Hallen, Waagen und Gesetze, nahe der London Bridge. Holbein malte mehrere seiner Männer, und jeder konnte so der Heimat zeigen, wie er aussah.'],
    3:['Such a black needed several baths of dye, often with woad blue below. It was the colour of rich townspeople who wished to look serious.','Ein solches Schwarz brauchte mehrere Färbebäder, oft über blauem Waid. Es war die Farbe reicher Bürger, die ernst wirken wollten.'],
    4:['Nobody has ever doubted that Holbein painted this portrait. That is rare for him, for he was copied early and often.','Niemand hat je bezweifelt, dass Holbein dieses Bildnis malte. Das ist bei ihm selten, denn er wurde früh und oft kopiert.'],
    5:['In the play by Terence the line begins: flattery makes friends. It may be a motto, or a compliment to a painter who does not flatter.','Bei Terenz beginnt der Vers so: Nachgiebigkeit schafft Freunde. Vielleicht ist es ein Wahlspruch, vielleicht ein Lob für einen Maler, der nicht schmeichelt.']
  },
  chapters:[
    ['1532','room','ground',[basel,cologne,london],
      ['Back to England','Zurück nach England'],
      ['Holbein has spent four years in Basel, where hardly anyone orders pictures any more. In 1532 he returns to London. There he paints German merchants, and in the same year this young man from Cologne.','Vier Jahre war Holbein in Basel, wo kaum noch jemand Bilder bestellt. 1532 kehrt er nach London zurück. Dort malt er deutsche Kaufleute, und im selben Jahr diesen jungen Mann aus Köln.'],
      ['An oak panel, 42 centimetres high, with a smooth white ground.','Eine Eichentafel, 42 Zentimeter hoch, mit glattem weißem Grund.'],['chalk'],
      {lines:[[basel.at,cologne.at],[cologne.at,london.at]],note:['The painter is his self-portrait in coloured chalks from the end of his life. The easel was added.','Der Maler ist sein Selbstbildnis in farbigen Kreiden aus der Zeit kurz vor seinem Tod. Die Staffelei ist ergänzt.']}],
    ['1532',[.5,.5,1.05],'drawing',[cologne,london],
      ['Merchant or patrician?','Kaufmann oder Patrizier?'],
      ['The Wedighs are one of the leading families of Cologne. For a long time he was seen as a merchant of the Steelyard, the German trading post in London. A newer study thinks Holbein met him on the way, in Cologne.','Die Wedighs gehören zu den führenden Familien Kölns. Lange galt er als Kaufmann des Stalhofs, der deutschen Niederlassung in London. Eine neuere Studie meint, Holbein habe ihn unterwegs in Köln getroffen.'],
      ['The outlines come first, thin and sure.','Zuerst die Umrisse, dünn und sicher.'],['black']],
    ['1532',[.5,.4,1.05],'blue',[london],
      ['A blue without a room','Ein Blau ohne Raum'],
      ['No wall, no window. An even blue pushes the man forward, as if he sat right in front of us. The green table is the same edge at which we stand.','Keine Wand, kein Fenster. Ein gleichmäßiges Blau rückt den Mann nach vorn, als säße er direkt vor uns. Der grüne Tisch ist die Kante, an der auch wir stehen.'],
      ['Blue and green are laid in flat and dense.','Blau und Grün, flach und dicht aufgetragen.'],['azurite','lead','malachite']],
    ['1532',[.5,.6,.95],'coat',[cologne],
      ['Black that shines','Schwarz, das glänzt'],
      ['He wears a black cloak lined with fur and a shirt with fine white stitching. Black cloth of this quality was expensive. Holbein shows its sheen with a few cool lights.','Er trägt einen schwarzen, mit Pelz gefütterten Mantel und ein Hemd mit feiner weißer Stickerei. Schwarzer Stoff dieser Güte war teuer. Holbein zeigt den Glanz mit wenigen kühlen Lichtern.'],
      ['Black, grey and a little blue. The fur is drawn hair by hair.','Schwarz, Grau und etwas Blau. Der Pelz entsteht Haar für Haar.'],['black','lead','ochre']],
    ['1532',[.48,.22,.6],'face',[london],
      ['Twenty-nine years old','Neunundzwanzig Jahre alt'],
      ['He looks straight at us and gives nothing away. One can see the first shadow of a beard, and that one half of the face lies in a softer light. The Metropolitan Museum counts the portrait among Holbein’s best preserved.','Er sieht uns gerade an und verrät nichts. Man erkennt den ersten Schatten eines Barts, und dass eine Hälfte des Gesichts in weicherem Licht liegt. Das Metropolitan Museum zählt das Bildnis zu den am besten erhaltenen Holbeins.'],
      ['Transitions so fine that no stroke remains visible.','Übergänge, so fein, dass kein Strich sichtbar bleibt.'],['lead','vermilion','umber']],
    ['1532','easel','things',[cologne],
      ['Truth breeds hatred','Wahrheit gebiert Hass'],
      ['The ring shows the arms of his family, the edge of the book his name, HER WID. On the cover stands H. H. for the painter. The slip quotes the Roman Terence: truth breeds hatred. Why he chose it, nobody knows.','Der Ring zeigt das Wappen der Familie, der Schnitt des Buchs seinen Namen, HER WID. Auf dem Deckel steht H. H. für den Maler. Der Zettel zitiert den Römer Terenz: Wahrheit gebiert Hass. Warum er das wählte, weiß niemand.'],
      ['The finest brush, for clasps, letters and the ring.','Der feinste Pinsel, für Schließen, Buchstaben und den Ring.'],['umber','tin','lead']],
    ['1532',[.5,.3,1.05],'gold',[london,cologne],
      ['Letters of gold','Buchstaben aus Gold'],
      ['Left and right of the head he writes: in the year 1532, at the age of 29. By 1539 the picture is in Cologne, where the painter Barthel Bruyn uses it as a model.','Links und rechts vom Kopf schreibt er: im Jahr 1532, im Alter von 29. Spätestens 1539 ist das Bild in Köln, wo es dem Maler Barthel Bruyn als Vorbild dient.'],
      ['Real gold on the finished blue.','Echtes Gold auf dem fertigen Blau.'],['azurite','tin'],{lines:[[london.at,cologne.at]]}],
    ['1940','room','rest',[cologne,newYork],
      ['A gift to New York','Ein Geschenk an New York'],
      ['The collector Edward Harkness leaves the panel to the Metropolitan Museum in 1940. Hermann von Wedigh became a judge and alderman in Cologne and died in 1560. He has remained 29.','Der Sammler Edward Harkness vermacht die Tafel 1940 dem Metropolitan Museum. Hermann von Wedigh wurde Richter und Ratsherr in Köln und starb 1560. Hier ist er 29 geblieben.'],
      ['The museum gives the picture free for everyone to use.','Das Museum gibt das Bild für alle frei.'],[],{lines:[[cologne.at,newYork.at]],note:guessed}]
  ],
  layers:{
    blue:[['ground','#1b67a6',.04,.4],['ground','#1b67a6',.018,.25],...work(.03,'table').map(([a,b,c,d])=>[a,b,c,d*.35])],
    coat:[...work(.026,'coat'),...work(.012,'fur','shirt')].map(([a,b,c,d])=>[a,b,c,d/2]),face:work(.013,'face','hair','hat'),things:work(.01,'hands','gloves','book'),
    gold:[['ground','fine',.02,.7],['all','final',.022,.3]]
  }
})
