// Caspar David Friedrich paints the Wanderer above the Sea of Fog. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/friedrich.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const greifswald=place(13.38,54.1,'Greifswald'),copenhagen=place(12.57,55.68,'Copenhagen','Kopenhagen'),dresden=place(13.74,51.05,'Dresden'),hamburg=place(9.99,53.55,'Hamburg')
const crown=place(14.25,50.91,'Kaiserkrone'),rose=place(14.33,50.83,'Rosenberg','Rosenberg')
export const friedrich=story('friedrich',{
  work:'friedrich-wanderer-above-the-sea-of-fog',outline,line:'#4a3a2c',
  artist:['Caspar David Friedrich','Caspar David Friedrich'],title:['Wanderer above the Sea of Fog','Der Wanderer über dem Nebelmeer'],
  parts:['ground','mist','hills','rock','man'],primed:['#e6dcc6','#d8ccb2'],under:[[70,58,46],[128,108,84],[186,166,136],[226,212,186]],
  details:{
    0:['Oil on canvas, 94.8 by 74.8 centimetres. It hangs in the Hamburger Kunsthalle.','Öl auf Leinwand, 94,8 mal 74,8 Zentimeter. Das Bild hängt in der Hamburger Kunsthalle.'],
    1:['The Kaiserkrone is what is left of a table mountain above the village of Schöna. Today a painters’ trail with signs leads past the places he drew.','Die Kaiserkrone ist der Rest eines Tafelbergs über dem Dorf Schöna. Heute führt ein Malerweg mit Tafeln an den Orten vorbei, die er zeichnete.'],
    3:['The horizon runs exactly behind the man’s heart and chest, and the slopes on both sides fall towards him. So all lines meet in a person, not in a mountain.','Der Horizont läuft genau hinter der Brust des Mannes, und die Hänge auf beiden Seiten fallen auf ihn zu. Alle Linien treffen sich also in einem Menschen, nicht in einem Berg.'],
    6:['Friedrich did not invent the figure seen from behind, but nobody used it so often. It asks us to step into its place.','Friedrich hat die Rückenfigur nicht erfunden, aber niemand setzte sie so oft ein. Sie lädt uns ein, an ihre Stelle zu treten.'],
    7:['No letter and no list from his lifetime mentions the picture. It came to light only in the 20th century, in the art trade.','Kein Brief und keine Liste aus seiner Lebenszeit nennt das Bild. Es tauchte erst im 20. Jahrhundert im Kunsthandel auf.']
  },
  chapters:[
    ['1774','room','ground',[greifswald,copenhagen,dresden],
      ['A chandler’s son from the Baltic','Ein Seifensiedersohn von der Ostsee'],
      ['Caspar David Friedrich is born in Greifswald in 1774 and studies in Copenhagen. In 1798 he settles in Dresden. He stays there for the rest of his life, close to the mountains he paints.','Caspar David Friedrich wird 1774 in Greifswald geboren und studiert in Kopenhagen. 1798 lässt er sich in Dresden nieder. Dort bleibt er sein Leben lang, nahe bei den Bergen, die er malt.'],
      ['The room is bare. An easel, a chair and a table are all he wants around him.','Der Raum ist kahl. Eine Staffelei, ein Stuhl und ein Tisch, mehr will er nicht um sich haben.'],['chalk'],
      {lines:[[greifswald.at,copenhagen.at],[copenhagen.at,dresden.at]],note:['The studio is a painting by his friend Georg Friedrich Kersting, 1811. The picture on the easel was exchanged.','Das Atelier ist ein Gemälde seines Freundes Georg Friedrich Kersting von 1811. Das Bild auf der Staffelei wurde ausgetauscht.']}],
    ['1813',[.5,.55,1.05],'drawing',[dresden,crown,rose],
      ['Rocks from a sketchbook','Felsen aus dem Skizzenbuch'],
      ['In 1813 he hides from the war in Saxon Switzerland and draws rocks and trees. Years later he builds his landscapes from such sheets. The wanderer stands on a block of the Kaiserkrone.','1813 weicht er vor dem Krieg in die Sächsische Schweiz aus und zeichnet Felsen und Bäume. Jahre später baut er aus solchen Blättern seine Landschaften. Der Wanderer steht auf einem Block der Kaiserkrone.'],
      ['He draws everything on the pale ground before he paints. The lines are found under many of his pictures.','Er zeichnet alles auf den hellen Grund, bevor er malt. Unter vielen seiner Bilder sind die Linien nachweisbar.'],['umber'],{lines:[[dresden.at,crown.at]]}],
    ['c. 1817',[.5,.4,1.1],'sky',[dresden],
      ['A sky of glass','Ein Himmel aus Glas'],
      ['The painter lets no one speak while he works on the air. His wife tells visitors that on such days he must not be disturbed. For him the sky is a kind of prayer.','Wenn er an der Luft malt, darf ihn niemand ansprechen. Seine Frau sagt Besuchern, an solchen Tagen sei er nicht zu stören. Der Himmel ist für ihn eine Art Gebet.'],
      ['Thin, clear coats let the light ground shine through. For blue he long preferred smalt, which is ground glass.','Dünne, durchscheinende Schichten lassen den hellen Grund leuchten. Als Blau zog er lange Smalte vor, gemahlenes Glas.'],['smalt','lead']],
    ['c. 1817',[.45,.5,.9],'hills',[crown,rose,dresden],
      ['A landscape that does not exist','Eine Landschaft, die es nicht gibt'],
      ['Each mountain is real, but no place shows them together. The Rosenberg in Bohemia rises on the horizon, and other peaks come from walks years apart.','Jeder Berg ist echt, doch nirgends sieht man sie so beisammen. Am Horizont steht der böhmische Rosenberg, andere Gipfel stammen von Wanderungen aus verschiedenen Jahren.'],
      ['The far peaks come first, pale and blue, because the air lies between.','Zuerst kommen die fernen Gipfel, blass und blau, weil die Luft dazwischen liegt.'],['smalt','ochre']],
    ['c. 1818',[.5,.6,.95],'mist',[crown,dresden],
      ['The fog','Der Nebel'],
      ['Fog rises between the rocks like a sea. Friedrich wrote that a landscape in mist seems wider and more sublime, and that it draws the imagination like a veiled girl.','Zwischen den Felsen steigt Nebel auf wie ein Meer. Friedrich schrieb, eine Landschaft im Nebel erscheine weiter und erhabener und spanne die Fantasie wie ein verschleiertes Mädchen.'],
      ['He sets white and blue in soft dabs, one beside the other.','Weiß und Blau setzt er in weichen Tupfen nebeneinander.'],['lead','smalt']],
    ['c. 1818',[.5,.82,.8],'rock',[crown,dresden],
      ['Dark ground to stand on','Dunkler Boden unter den Füßen'],
      ['Only the rock in front is near and firm. It rises like a pyramid and leads the eye to the man. There is no path that would tell how he came up here.','Nur der Fels vorn ist nah und fest. Er steigt wie eine Pyramide an und führt den Blick zu dem Mann. Kein Weg verrät, wie er heraufkam.'],
      ['Browns and black in many thin layers, with the grass added last.','Braun und Schwarz in vielen dünnen Schichten, zuletzt das Gras.'],['umber','black']],
    ['c. 1818',[.5,.47,.36],'man',[dresden,greifswald],
      ['A man from behind','Ein Mann von hinten'],
      ['We see what he sees, but not his face. His green coat recalls the volunteers of the wars against Napoleon. Who he is has never been settled.','Wir sehen, was er sieht, aber nicht sein Gesicht. Sein grüner Rock erinnert an die Freiwilligen der Kriege gegen Napoleon. Wer er ist, blieb ungeklärt.'],
      ['The wind in his hair is painted with single strokes.','Den Wind in seinem Haar malt er mit einzelnen Strichen.'],['green','black','ochre']],
    ['1840','easel','last',[dresden,hamburg],
      ['Forgotten and found again','Vergessen und wiederentdeckt'],
      ['When he dies in Dresden in 1840, his art is out of fashion. Only around 1900 is he rediscovered. In 1970 the Wanderer comes to the Hamburger Kunsthalle and becomes the image of a whole age.','Als er 1840 in Dresden stirbt, ist seine Kunst aus der Mode. Erst um 1900 wird er wiederentdeckt. 1970 kommt der Wanderer in die Hamburger Kunsthalle und wird zum Sinnbild einer ganzen Epoche.'],
      ['He rarely signed his pictures.','Seine Bilder signierte er nur selten.'],[],{lines:[[dresden.at,hamburg.at]],note:guessed}]
  ],
  layers:{sky:work(.035,'ground'),hills:work(.022,'hills'),mist:work(.032,'mist'),rock:work(.024,'rock#6b5a48'),man:work(.012,'man#4c5a48')}
})
