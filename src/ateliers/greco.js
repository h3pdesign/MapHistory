// El Greco paints the View of Toledo. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/greco.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const candia=place(25.13,35.34,'Candia, Crete','Candia auf Kreta'),venice=place(12.34,45.44,'Venice','Venedig'),rome=place(12.48,41.9,'Rome','Rom'),toledo=place(-4.02,39.86,'Toledo'),paris=place(2.35,48.86,'Paris'),newyork=place(-74,40.71,'New York')
export const greco=story('greco',{
  work:'greco-view-of-toledo',outline,line:'#d9c49c',
  artist:['El Greco','El Greco'],title:['View of Toledo','Ansicht von Toledo'],
  parts:['ground','sky','hills','river','green','city'],primed:['#7c4531','#633524'],under:[[26,26,24],[60,64,52],[112,120,96],[196,202,186]],
  details:{
    0:['Oil on canvas, 121 by 109 centimetres. It hangs in the Metropolitan Museum in New York.','Öl auf Leinwand, 121 mal 109 Zentimeter. Das Bild hängt im Metropolitan Museum in New York.'],
    2:['When he died, three landscapes stood in his house, two of them of Toledo. This one and a View and Plan of Toledo have survived.','Bei seinem Tod standen drei Landschaften in seinem Haus, zwei davon von Toledo. Erhalten sind diese und eine Ansicht mit Stadtplan.'],
    4:['On the View and Plan he explains in writing why he moved a hospital: it hid the city gate and stood in the way. So he shifted buildings openly and with a reason.','Auf der Ansicht mit Stadtplan erklärt er schriftlich, warum er ein Hospital versetzte: Es verdeckte das Stadttor. Er verschob Gebäude also offen und mit Grund.'],
    5:['The buildings on the cloud may be a monastery that Saint Ildefonsus once visited. Then the picture would show not only a city, but its holy history.','Die Gebäude auf der Wolke könnten ein Kloster sein, in das sich der heilige Ildefons zurückzog. Dann zeigte das Bild nicht nur eine Stadt, sondern ihre heilige Geschichte.'],
    7:['Rilke saw the picture in Paris in 1908 and described it to Rodin in a letter: a storm tears itself open behind the city.','Rilke sah das Bild 1908 in Paris und beschrieb es Rodin in einem Brief: Hinter der Stadt reißt plötzlich ein Gewitter auf.']
  },
  chapters:[
    ['1567','room','ground',[candia,venice,rome],
      ['The Greek','Der Grieche'],
      ['Domenikos Theotokopoulos is born on Crete in 1541 and first paints icons. Around 1567 he goes to Venice, then to Rome. There he learns colour and space. Everyone calls him the Greek.','Domenikos Theotokopoulos wird 1541 auf Kreta geboren und malt zuerst Ikonen. Um 1567 geht er nach Venedig, dann nach Rom. Dort lernt er Farbe und Raum. Alle nennen ihn den Griechen.'],
      ['A red-brown ground that shines through later.','Ein rotbrauner Grund, der später durchscheint.'],['redochre'],{lines:[[candia.at,venice.at],[venice.at,rome.at]],note:['The painter is his Portrait of an Old Man in New York, which many take for a self-portrait. The easel was added.','Der Maler ist sein Bildnis eines alten Mannes in New York, das viele für ein Selbstbildnis halten. Die Staffelei ist ergänzt.']}],
    ['1577',[.5,.5,1.05],'drawing',[rome,toledo],
      ['A new home on the Tagus','Eine neue Heimat am Tajo'],
      ['In 1577 he comes to Toledo. He hopes for work from King Philip II, but the king does not like his altarpiece for the Escorial. So El Greco stays in the city and paints for its churches.','1577 kommt er nach Toledo. Er hofft auf Aufträge König Philipps II., doch dem missfällt sein Altarbild für den Escorial. So bleibt El Greco in der Stadt und malt für ihre Kirchen.'],
      ['The hill, the bridge and the river, in a few lines.','Der Hügel, die Brücke und der Fluss, in wenigen Linien.'],['lead'],{lines:[[rome.at,toledo.at]]}],
    ['c. 1599',[.5,.22,1.05],'sky',[toledo],
      ['A sky like a storm of the soul','Ein Himmel wie ein Seelensturm'],
      ['Nobody in Spain paints landscapes for their own sake at this time. El Greco does. Clouds tear open, and a cold light falls on the city. Is it night, or is a thunderstorm coming?','Niemand in Spanien malt damals Landschaften um ihrer selbst willen. El Greco tut es. Wolken reißen auf, und kaltes Licht fällt auf die Stadt. Ist es Nacht, oder zieht ein Gewitter auf?'],
      ['White is dragged over the wet blue with a broad brush.','Weiß wird mit breitem Pinsel über das nasse Blau gezogen.'],['azurite','lead','black']],
    ['c. 1599',[.45,.72,1],'hills',[toledo],
      ['Green as nowhere in Castile','Grün wie nirgends in Kastilien'],
      ['The hills round Toledo are dry and brown for most of the year. Here they glow green. Tiny people wash clothes and cross the river, and nobody looks up at the sky.','Die Hügel um Toledo sind die meiste Zeit des Jahres trocken und braun. Hier leuchten sie grün. Winzige Menschen waschen Wäsche und queren den Fluss, und niemand schaut zum Himmel.'],
      ['Short strokes stand up like grass in the wind.','Kurze Striche richten sich auf wie Gras im Wind.'],['malachite','ochre','black']],
    ['c. 1599',[.68,.42,.65],'city',[toledo],
      ['A city moved about','Eine umgeräumte Stadt'],
      ['The Alcázar stands on top on the right. The spire of the cathedral could not be seen from here at all. El Greco simply moves it to the left of the palace. He paints what makes Toledo Toledo.','Rechts oben steht der Alcázar. Den Turm der Kathedrale könnte man von hier gar nicht sehen. El Greco rückt ihn einfach links neben den Palast. Er malt, was Toledo zu Toledo macht.'],
      ['Walls are grey shadow with sharp white edges.','Mauern sind grauer Schatten mit scharfen weißen Kanten.'],['lead','black','azurite']],
    ['c. 1599',[.38,.62,.5],'river',[toledo],
      ['The old bridge','Die alte Brücke'],
      ['The Alcántara Bridge has crossed the Tagus since the Romans. Above it on the left stands the castle of San Servando. On what looks like a cloud lies a group of houses that nobody can explain for sure.','Die Alcántara-Brücke führt seit den Römern über den Tajo. Links darüber steht die Burg San Servando. Auf etwas wie einer Wolke liegt eine Gruppe von Häusern, die niemand sicher erklären kann.'],
      ['Dark water with a few touches of light.','Dunkles Wasser mit ein paar Lichtern.'],['black','azurite','lead']],
    ['1614','easel','last',[toledo],
      ['Loved, then forgotten','Geliebt, dann vergessen'],
      ['El Greco dies in Toledo in April 1614. He leaves debts, books in Greek and Italian and pictures nobody understands any more. Perhaps this one was still in his studio.','El Greco stirbt im April 1614 in Toledo. Er hinterlässt Schulden, griechische und italienische Bücher und Bilder, die bald niemand mehr versteht. Vielleicht stand auch dieses noch in seiner Werkstatt.'],
      ['He signs in Greek letters.','Er signiert mit griechischen Buchstaben.'],['black']],
    ['1929','room','rest',[toledo,paris,newyork],
      ['Rediscovered by the moderns','Von den Modernen entdeckt'],
      ['Around 1900 artists see him as one of their own. Louisine Havemeyer buys the view in 1909 and leaves it to the Metropolitan Museum in New York in 1929. Expressionists learn from its sky.','Um 1900 sehen Künstler in ihm einen der Ihren. Louisine Havemeyer kauft die Ansicht 1909 und vermacht sie 1929 dem Metropolitan Museum in New York. Expressionisten lernen von ihrem Himmel.'],
      ['One of the most famous skies in art.','Einer der berühmtesten Himmel der Kunst.'],[],{lines:[[toledo.at,paris.at],[paris.at,newyork.at]],note:guessed}]
  ],
  layers:{sky:work(.034,'sky'),hills:work(.024,'ground','hills','green'),city:work(.01,'city'),river:work(.016,'river')}
})
