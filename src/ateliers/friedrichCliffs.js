// Caspar David Friedrich paints the Chalk Cliffs on Rügen. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/friedrichCliffs.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const greifswald=place(13.38,54.1,'Greifswald'),dresden=place(13.74,51.05,'Dresden'),stralsund=place(13.09,54.31,'Stralsund'),cliffs=place(13.66,54.57,'Stubbenkammer'),winterthur=place(8.73,47.5,'Winterthur'),leipzig=place(12.37,51.34,'Leipzig')
export const friedrichCliffs=story('friedrichCliffs',{
  work:'friedrich-chalk-cliffs-on-rugen',outline,line:'#4a3a2c',
  artist:['Caspar David Friedrich','Caspar David Friedrich'],title:['Chalk Cliffs on Rügen','Kreidefelsen auf Rügen'],
  parts:['ground','sea','chalk','trees','grass','woman','kneeling','man'],primed:['#d3c7ab','#c2b393'],under:[[60,50,38],[112,98,74],[172,156,124],[224,212,184]],
  details:{
    0:['Oil on canvas, 90.5 by 71 centimetres. It hangs in the Kunst Museum Winterthur, in the Reinhart am Stadtgarten house.','Öl auf Leinwand, 90,5 mal 71 Zentimeter. Das Bild hängt im Kunst Museum Winterthur, im Haus Reinhart am Stadtgarten.'],
    1:['The coast loses about 30 centimetres a year to the sea. The Wissower Klinken, long wrongly taken for this view, broke off in February 2005.','Die Küste verliert im Jahr etwa 30 Zentimeter an das Meer. Die Wissower Klinken, die man lange für diese Aussicht hielt, brachen im Februar 2005 ab.'],
    2:['Three people stand in front, and three boats sail behind them. The museum therefore sees in the boats the same three once more, on the journey of life.','Vorn sind drei Menschen, hinten segeln drei Boote. Das Museum sieht in den Booten deshalb dieselben drei noch einmal, auf der Reise des Lebens.'],
    5:['Some read the clothes as virtues: red for love, blue for faith, and green for hope in the leaves. Friedrich himself wrote nothing about it.','Manche lesen die Kleider als Tugenden: Rot für die Liebe, Blau für den Glauben und im Laub Grün für die Hoffnung. Friedrich selbst schrieb dazu nichts.'],
    7:['For a long time the picture passed for a work of Carl Blechen. Only around 1920 was it given back to Friedrich.','Lange galt das Bild als Werk von Carl Blechen. Erst um 1920 schrieb man es wieder Friedrich zu.']
  },
  chapters:[
    ['1818','room','ground',[dresden,greifswald,stralsund,cliffs],
      ['A journey for two, or three','Eine Reise zu zweit, oder zu dritt'],
      ['In January 1818 Friedrich, 43, marries Caroline Bommer in Dresden. In summer he shows her his home: Greifswald, Stralsund and the island of Rügen. His brother Christian comes along.','Im Januar 1818 heiratet Friedrich mit 43 Jahren in Dresden Caroline Bommer. Im Sommer zeigt er ihr seine Heimat: Greifswald, Stralsund und die Insel Rügen. Sein Bruder Christian ist dabei.'],
      ['Back in the bare studio, he begins on a light ground.','Zurück im kahlen Atelier beginnt er auf hellem Grund.'],['chalk','ochre'],
      {lines:[[dresden.at,greifswald.at],[greifswald.at,stralsund.at],[stralsund.at,cliffs.at]],note:['The studio is a painting by his friend Georg Friedrich Kersting, 1811. The picture on the easel was exchanged.','Das Atelier ist ein Gemälde seines Freundes Georg Friedrich Kersting von 1811. Das Bild auf der Staffelei wurde ausgetauscht.']}],
    ['1815',[.5,.6,1.05],'drawing',[cliffs,dresden],
      ['Two cliffs become one','Aus zwei Felsen wird einer'],
      ['On 11 August 1815 he had drawn the Kleine Stubbenkammer. For the picture he joins it with the Grosse Stubbenkammer. Whoever looks for this view on Rügen looks in vain.','Am 11. August 1815 hatte er die Kleine Stubbenkammer gezeichnet. Für das Bild fügt er sie mit der Großen zusammen. Wer diese Aussicht auf Rügen sucht, sucht vergeblich.'],
      ['Every point of rock is drawn before he takes a brush.','Jede Felsspitze ist gezeichnet, bevor er zum Pinsel greift.'],['umber'],{lines:[[cliffs.at,dresden.at]]}],
    ['1818',[.45,.45,.75],'sea',[cliffs],
      ['A sea like a wall','Ein Meer wie eine Wand'],
      ['The sea rises high in the picture and turns from blue to pink. It hardly has depth. The small sails have been read as ships of life. The farthest is only a dot on the horizon.','Das Meer steigt im Bild hoch hinauf und wechselt von Blau zu Rosa. Tiefe hat es kaum. Die kleinen Segel hat man als Lebensschiffe gedeutet. Das fernste ist nur ein Punkt am Horizont.'],
      ['Many thin coats, with fine short strokes for the waves.','Viele dünne Schichten, mit feinen kurzen Strichen für die Wellen.'],['smalt','lake','lead']],
    ['1818',[.45,.68,.85],'chalk',[cliffs],
      ['White as teeth','Weiß wie Zähne'],
      ['The cliffs are of chalk, more than sixty million years old, from the shells of tiny sea creatures. In the picture they stand in full light. The museum in Winterthur sees death in the white and life in the green.','Die Felsen sind aus Kreide, über sechzig Millionen Jahre alt, aus den Schalen winziger Meerestiere. Im Bild stehen sie im vollen Licht. Das Museum in Winterthur sieht im Weiß den Tod und im Grün das Leben.'],
      ['White with a little yellow, and cool grey in the clefts.','Weiß mit etwas Gelb, in den Spalten kühles Grau.'],['lead','ochre']],
    ['1818',[.5,.22,1],'trees',[cliffs,dresden],
      ['A heart of leaves','Ein Herz aus Blättern'],
      ['Two trees bend towards each other until their branches touch. With grass and rock they frame the abyss. The meeting branches have been compared with a wedding picture.','Zwei Bäume neigen sich zueinander, bis sich ihre Zweige berühren. Mit Gras und Fels rahmen sie den Abgrund. Die Zweige, die sich treffen, hat man mit einem Hochzeitsbild verglichen.'],
      ['Leaf after leaf with a pointed brush, dark on the bright air.','Blatt für Blatt mit spitzem Pinsel, dunkel auf heller Luft.'],['green','umber','ochre']],
    ['1818',[.5,.9,.82],'people',[cliffs,greifswald],
      ['One points, one crawls, one dreams','Eine zeigt, einer kriecht, einer träumt'],
      ['The woman in red holds on to a bush and points down. The man on his knees has laid his hat aside. The third looks far out, in the old German dress of those who hoped for freedom. Perhaps they are Caroline, Friedrich and Christian.','Die Frau in Rot hält sich am Busch und zeigt hinab. Der Mann auf den Knien hat den Hut abgelegt. Der Dritte blickt weit hinaus, in der altdeutschen Tracht derer, die auf Freiheit hofften. Vielleicht sind es Caroline, Friedrich und Christian.'],
      ['Red, blue and brown, the only strong colours near the edge.','Rot, Blau und Braun, die einzigen kräftigen Farben am Rand.'],['vermilion','lake','prussian']],
    ['1826','easel','last',[dresden,leipzig],
      ['Once more, without people','Noch einmal, ohne Menschen'],
      ['Around 1826 he paints the cliffs again in watercolour. This time nobody stands there. The sheet is in Leipzig today. His fame fades in these years, and in 1840 he dies in Dresden.','Um 1826 malt er die Felsen noch einmal als Aquarell. Diesmal steht niemand dort. Das Blatt ist heute in Leipzig. Sein Ruhm verblasst in diesen Jahren, und 1840 stirbt er in Dresden.'],
      ['Last the single blades of grass in the light.','Zuletzt die einzelnen Halme im Licht.'],['tin'],{lines:[[dresden.at,leipzig.at]]}],
    ['1930','room','rest',[cliffs,winterthur],
      ['From the Baltic to Switzerland','Von der Ostsee in die Schweiz'],
      ['In 1930 the collector Oskar Reinhart buys the picture for Winterthur, where it still hangs. One of the most famous views of the Baltic is now at home near the Alps.','1930 kauft der Sammler Oskar Reinhart das Bild für Winterthur, wo es bis heute hängt. Eine der berühmtesten Ansichten der Ostsee ist nun nahe den Alpen zu Hause.'],
      ['One of his most daring pictures, says the museum, and one of his most colourful.','Eines seiner kühnsten Bilder, sagt das Museum, und eines seiner farbigsten.'],[],{lines:[[cliffs.at,winterthur.at]],note:guessed}]
  ],
  layers:{sea:work(.03,'ground','sea'),chalk:work(.02,'chalk'),trees:work(.016,'trees#5a5a34'),people:[...work(.02,'grass#6b5a34'),...work(.012,'woman#7a2420','kneeling#24383c','man#4a3a2c')].map(([a,b,c,d])=>[a,b,c,d/2])}
})
