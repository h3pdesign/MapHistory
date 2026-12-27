// Nicolas Poussin paints the Arcadian Shepherds. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/poussin.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const andelys=place(1.41,49.25,'Les Andelys'),paris=place(2.35,48.86,'Paris'),rome=place(12.48,41.9,'Rome','Rom'),arcadia=place(22.3,37.55,'Arcadia','Arkadien'),versailles=place(2.12,48.8,'Versailles')
export const poussin=story('poussin',{
  work:'poussin-the-arcadian-shepherds',outline,line:'#d8c6a2',
  artist:['Nicolas Poussin','Nicolas Poussin'],title:['The Arcadian Shepherds','Die Hirten von Arkadien'],
  parts:['ground','clouds','trees','earth','tomb','shepherds','kneeling','yellow','blue','woman'],primed:['#96694a','#7c5439'],under:[[36,25,18],[86,62,43],[146,114,82],[212,186,146]],
  details:{
    0:['Oil on canvas, about 85 by 121 centimetres. It hangs in the Louvre in Paris.','Öl auf Leinwand, etwa 85 mal 121 Zentimeter. Das Bild hängt im Louvre in Paris.'],
    2:['Around 1627 Poussin had painted the subject before. In that picture, now at Chatsworth in England, the shepherds rush to the tomb and are startled. Here they think.','Um 1627 hatte Poussin das Thema schon einmal gemalt. Auf jenem Bild, heute in Chatsworth in England, stürzen die Hirten erschrocken zum Grab. Hier denken sie nach.'],
    3:['The words come from a picture by Guercino from about 1620. There a skull lies on the stone, with a mouse and a fly. Poussin leaves the skull out.','Die Worte stammen von einem Bild Guercinos um 1620. Dort liegt ein Schädel auf dem Stein, mit Maus und Fliege. Poussin lässt den Schädel weg.'],
    5:['In 1936 Erwin Panofsky wrote a famous essay about these four words. He showed how a threat of Death slowly became a gentle memory of happiness.','1936 schrieb Erwin Panofsky einen berühmten Aufsatz über diese vier Worte. Er zeigte, wie aus der Drohung des Todes langsam eine sanfte Erinnerung an das Glück wurde.'],
    7:['Many treasure hunters believed the tomb stood near Rennes-le-Château in southern France. The tomb they mean was built only in the 20th century.','Schatzsucher glaubten, das Grab stehe bei Rennes-le-Château in Südfrankreich. Das Grab, das sie meinen, wurde erst im 20. Jahrhundert gebaut.']
  },
  chapters:[
    ['1594','room','ground',[andelys,paris,rome],
      ['Three attempts to reach Rome','Drei Anläufe nach Rom'],
      ['Nicolas Poussin is born near Les Andelys in Normandy in 1594. Rome is his goal, but illness and lack of money send him back. In 1624 he finally arrives and stays for almost his whole life.','Nicolas Poussin wird 1594 bei Les Andelys in der Normandie geboren. Rom ist sein Ziel, doch Krankheit und Geldmangel werfen ihn zurück. 1624 kommt er endlich an und bleibt fast sein ganzes Leben.'],
      ['A reddish-brown ground, as was usual in Rome.','Ein rotbrauner Grund, wie er in Rom üblich war.'],['redochre'],
      {lines:[[andelys.at,paris.at],[paris.at,rome.at]],note:['The studio is his own self-portrait of 1650 among his canvases. One of them was exchanged for our picture.','Das Atelier ist sein eigenes Selbstbildnis von 1650 zwischen seinen Leinwänden. Eine davon wurde gegen unser Bild getauscht.']}],
    ['c. 1638',[.5,.5,1.02],'drawing',[rome],
      ['Small figures of wax','Kleine Figuren aus Wachs'],
      ['Before he paints, he builds a stage in a box. He models small figures of wax, dresses them in wet cloth and lets light in through holes. Through a peephole he draws what he sees.','Bevor er malt, baut er eine Bühne in einem Kasten. Er formt kleine Figuren aus Wachs, kleidet sie in nassen Stoff und lässt durch Löcher Licht herein. Durch ein Guckloch zeichnet er, was er sieht.'],
      ['Four figures and a tomb, in perfect balance.','Vier Figuren und ein Grab, in vollkommenem Gleichgewicht.'],['chalk']],
    ['c. 1638',[.5,.3,.95],'land',[rome,arcadia],
      ['The land of happiness','Das Land des Glücks'],
      ['Arcadia is a poor mountain region in Greece. The poets made it a paradise where shepherds sing and love. Poussin gives it the light of the Roman Campagna on a late afternoon.','Arkadien ist eine karge Berggegend in Griechenland. Die Dichter machten daraus ein Paradies, in dem Hirten singen und lieben. Poussin gibt ihm das Licht der römischen Campagna am späten Nachmittag.'],
      ['Sky, trees and earth come before the people.','Himmel, Bäume und Erde kommen vor den Menschen.'],['ultramarine','green','ochre'],{lines:[[rome.at,arcadia.at]]}],
    ['c. 1638',[.55,.55,.55],'tomb',[rome,arcadia],
      ['Four words in stone','Vier Worte im Stein'],
      ['On the tomb stands: Et in Arcadia ego. The verb is missing. It can be the dead man who says that he too lived in Arcadia. Or it is Death himself: even in Arcadia, there am I.','Auf dem Grab steht: Et in Arcadia ego. Das Verb fehlt. Es kann der Tote sein, der sagt, auch er habe in Arkadien gelebt. Oder es ist der Tod selbst: Auch in Arkadien bin ich.'],
      ['The letters are cut into the grey with fine dark lines.','Die Buchstaben gräbt er mit feinen dunklen Linien ins Grau.'],['lead','black','ochre']],
    ['c. 1638',[.37,.58,.55],'shepherds',[rome],
      ['A finger follows the line','Ein Finger folgt der Schrift'],
      ['The kneeling shepherd reads letter by letter. The shadow of his arm falls on the stone, and some see a scythe in it. An old story says that painting began when someone traced a shadow.','Der kniende Hirte liest Buchstabe für Buchstabe. Der Schatten seines Arms fällt auf den Stein, und manche sehen darin eine Sense. Eine alte Geschichte sagt, die Malerei habe begonnen, als jemand einen Schatten nachzeichnete.'],
      ['Skin is modelled in even, calm strokes.','Haut wird in gleichmäßigen, ruhigen Strichen geformt.'],['lead','earths','ultramarine']],
    ['c. 1638',[.68,.58,.55],'woman',[rome],
      ['Who is she?','Wer ist sie?'],
      ['The woman in yellow and blue is no shepherdess. She lays a hand on the young man’s back, calm as an ancient statue. She has been called Reason, Memory or Painting itself.','Die Frau in Gelb und Blau ist keine Hirtin. Sie legt dem jungen Mann die Hand auf den Rücken, ruhig wie eine antike Statue. Man nannte sie Vernunft, Erinnerung oder die Malerei selbst.'],
      ['Pure yellow beside pure blue, the strongest chord of the picture.','Reines Gelb neben reinem Blau, der stärkste Akkord des Bildes.'],['tin','ultramarine','lead']],
    ['1640','easel','last',[rome,paris],
      ['An unwilling court painter','Hofmaler wider Willen'],
      ['In 1640 the King of France calls him to Paris as his first painter. Large orders and rivals wear him out, and in 1642 he returns to Rome. He paints on for a few friends, slowly and without helpers.','1640 holt ihn der König von Frankreich als Ersten Maler nach Paris. Große Aufträge und Rivalen reiben ihn auf, und 1642 kehrt er nach Rom zurück. Dort malt er weiter für wenige Freunde, langsam und ohne Gehilfen.'],
      ['I have neglected nothing, he said of his way of working.','Ich habe nichts vernachlässigt, sagte er über seine Arbeitsweise.'],['lead'],{lines:[[rome.at,paris.at]]}],
    ['1685','room','rest',[rome,versailles,paris],
      ['For the Sun King','Für den Sonnenkönig'],
      ['Poussin dies in Rome in 1665. Twenty years later Louis XIV buys the shepherds for his collection. Since the Revolution they hang in the Louvre, and generations of French painters have learned order from them.','Poussin stirbt 1665 in Rom. Zwanzig Jahre später kauft Ludwig XIV. die Hirten für seine Sammlung. Seit der Revolution hängen sie im Louvre, und Generationen französischer Maler lernten an ihnen Ordnung.'],
      ['The canvas was later made a little larger at the edges.','Die Leinwand wurde später an den Rändern etwas vergrößert.'],[],{lines:[[rome.at,versailles.at]],note:guessed}]
  ],
  layers:{land:work(.03,'ground','clouds','trees','earth'),tomb:work(.018,'tomb'),shepherds:work(.013,'shepherds','kneeling'),woman:work(.011,'woman','yellow','blue')}
})
