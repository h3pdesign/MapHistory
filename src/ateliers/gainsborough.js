// Thomas Gainsborough paints Mr and Mrs Andrews. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/gainsborough.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const s=place(0.73,52.04,'Sudbury'),l=place(-0.13,51.51,'London'),b=place(-2.36,51.38,'Bath')
export const gainsborough=story('gainsborough',{
  work:'gainsborough-mr-and-mrs-andrews',outline,line:'#3a2c20',
  artist:['Thomas Gainsborough','Thomas Gainsborough'],title:['Mr and Mrs Andrews','Mr und Mrs Andrews'],
  parts:['ground','sky','fields','trees','oak','corn','ground2','bench','andrews','dog','skirt','wife'],primed:['#c49a78','#aa8568'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1727','room','ground',[s,l],
      ['A boy who skips school','Ein Junge, der die Schule schwänzt'],
      ['Thomas is the youngest child of a cloth merchant in Sudbury in Suffolk. Instead of learning he draws the fields. At thirteen he may go to London. At twenty-one he is back, with a wife and no money.','Thomas ist das jüngste Kind eines Tuchhändlers in Sudbury in Suffolk. Statt zu lernen, zeichnet er die Felder. Mit dreizehn darf er nach London. Mit einundzwanzig ist er zurück, mit Frau und ohne Geld.'],
      ['A warm pinkish ground.','Ein warmer, rötlicher Grund.'],['ochre','lead'],{lines:[[s.at,l.at]],detail:['Oil on canvas, 70 × 119 cm, National Gallery, London. The wide shape is unusual: half of a double portrait belongs to the land.','Öl auf Leinwand, 70 × 119 cm, National Gallery, London. Das breite Format ist ungewöhnlich: Die Hälfte eines Doppelbildnisses gehört dem Land.'],note:['The painter is a self-portrait. The easel was added.','Der Maler ist ein Selbstbildnis. Die Staffelei ist ergänzt.']}],
    ['c. 1750',[.5,.5,1],'drawing',[s],
      ['Married at sixteen','Mit sechzehn verheiratet'],
      ['In November 1748 Robert Andrews marries Frances Carter. He is 22, she is 16. Their fathers owned the estate Auberies together. With the wedding the two halves become one.','Im November 1748 heiratet Robert Andrews Frances Carter. Er ist 22, sie 16. Den Vätern gehörte das Gut Auberies gemeinsam. Mit der Hochzeit werden aus zwei Hälften eins.'],
      ['The couple stands quite at the edge.','Das Paar steht ganz am Rand.'],['umber'],{detail:['Gainsborough went to the same grammar school in Sudbury as Robert Andrews. One inherited the fields, the other had to paint them.','Gainsborough besuchte dieselbe Lateinschule in Sudbury wie Robert Andrews. Der eine erbte die Felder, der andere musste sie malen.']}],
    ['c. 1750',[.7,.35,.75],'land',[s],
      ['A cloud is coming','Eine Wolke zieht auf'],
      ['This is no invented Italy but Essex in late summer, with a grey cloud that promises rain. Between the trees one sees the tower of the church in which the two were married.','Das ist kein erfundenes Italien, sondern Essex im Spätsommer, mit einer grauen Wolke, die Regen verspricht. Zwischen den Bäumen sieht man den Turm der Kirche, in der die beiden heirateten.'],
      ['Thin and quick, like a breeze.','Dünn und schnell, wie ein Windhauch.'],['smalt','green','lead']],
    ['c. 1750',[.65,.75,.85],'corn',[s],
      ['Rows of corn','Korn in Reihen'],
      ['The stubble stands in straight lines. Andrews uses the new machine for sowing. He writes to a farming journal about diseases of wheat. The sheep stand in a field of their own, that is modern too.','Die Stoppeln stehen in geraden Linien. Andrews benutzt die neue Sämaschine. Einer Fachzeitschrift schreibt er über Krankheiten des Weizens. Die Schafe haben eine eigene Weide, auch das ist modern.'],
      ['Ears of corn with a fine, stiff brush.','Ähren mit feinem, steifem Pinsel.'],['ochre','tin','umber'],{detail:['The oak under which they pose still stood on the estate in recent times. By 1750 Andrews owned nearly 3,000 acres, about twelve square kilometres.','Die Eiche, unter der sie posieren, stand noch in unserer Zeit auf dem Gut. 1750 besaß Andrews fast 3.000 Acres, etwa zwölf Quadratkilometer.']}],
    ['c. 1750',[.35,.6,.6],'skirt',[s],
      ['A blue dress in a field','Ein blaues Kleid auf dem Acker'],
      ['She sits upright, as on a stage, in a hoop skirt and thin slippers. Perhaps a doll wore the dress in the studio. Her look is cool. Nobody has asked her, it seems.','Sie sitzt aufrecht wie auf einer Bühne, im Reifrock und in dünnen Pantoffeln. Vielleicht trug im Atelier eine Gliederpuppe das Kleid. Ihr Blick ist kühl. Gefragt hat sie wohl niemand.'],
      ['Cold blue against warm corn.','Kaltes Blau gegen warmes Korn.'],['prussian','lead','vermilion'],{detail:['In her lap a patch of canvas is bare. A pheasant, a bag for needlework, a child to come? One sees only a few brown strokes, and no paper explains them.','In ihrem Schoß ist ein Fleck unbemalt. Ein Fasan, ein Beutel für Handarbeit, ein künftiges Kind? Man sieht nur ein paar braune Striche, und kein Papier erklärt sie.']}],
    ['c. 1750',[.18,.5,.5],'andrews',[s],
      ['The gun under his arm','Das Gewehr unter dem Arm'],
      ['He leans there with crossed legs, his jacket open. Only landowners may hunt, so the gun is a title deed. The dog looks up at him. His wife does not.','Er lehnt da mit gekreuzten Beinen, die Jacke offen. Jagen dürfen nur Grundbesitzer, so ist das Gewehr eine Urkunde. Der Hund blickt zu ihm auf. Seine Frau nicht.'],
      ['A stripe of light on the barrel.','Ein Streifen Licht auf dem Lauf.'],['ochre','black','lead']],
    ['1774','easel','last',[s,b,l],
      ['Sick of portraits','Bildnisse satt'],
      ['Gainsborough becomes famous in Bath and London and paints the king. In a letter he sighs: I am sick of portraits, I want to take my viola da gamba and walk off to some sweet village. He dies in 1788.','Gainsborough wird in Bath und London berühmt und malt den König. In einem Brief seufzt er: Ich habe die Bildnisse satt, ich will meine Gambe nehmen und in ein hübsches Dorf ziehen. Er stirbt 1788.'],
      ['Light on silk and leaves.','Licht auf Seide und Laub.'],['lead'],{lines:[[s.at,b.at],[b.at,l.at]]}],
    ['1960','room','rest',[s,l],
      ['Two hundred years at home','Zweihundert Jahre daheim'],
      ['The picture stayed with the family and nobody knew it. Only in 1927 was it shown in Ipswich. In 1960 it came to auction, and the National Gallery bought it with many helpers.','Das Bild blieb in der Familie, und niemand kannte es. Erst 1927 war es in Ipswich zu sehen. 1960 kam es zur Auktion, und die National Gallery kaufte es mit vielen Helfern.'],
      ['Today it stands for England itself.','Heute steht es für England selbst.'],[],{lines:[[s.at,l.at]],detail:['Frances bore nine children and died in 1780 aged 48. Robert married again and lived to be 80. Both lie in the churchyard of Bulmer, near the oak.','Frances bekam neun Kinder und starb 1780 mit 48. Robert heiratete wieder und wurde 80. Beide liegen auf dem Friedhof von Bulmer, nahe der Eiche.'],note:guessed}]
  ],
  layers:{land:work(.028,'sky','trees','fields','ground'),corn:work(.018,'corn','ground2','oak','bench'),skirt:work(.013,'skirt','wife'),andrews:work(.012,'andrews','dog')}
})
