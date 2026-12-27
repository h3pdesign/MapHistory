// Jan Steen paints The Feast of Saint Nicholas. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/steen.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const l=place(4.49,52.16,'Leiden'),h=place(4.64,52.38,'Haarlem'),a=place(4.9,52.37,'Amsterdam')
export const steen=story('steen',{
  work:'steen-the-feast-of-saint-nicholas',outline,line:'#3a2c20',
  artist:['Jan Steen','Jan Steen'],title:['The Feast of Saint Nicholas','Das Nikolausfest'],
  maps:['holland'],
  parts:['ground','room','hearth','floor','crying','others','boy','mother','girl','sweets'],primed:['#c7b28c','#ad9a79'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1626','room','ground',[l,h],
      ['A brewer’s son','Ein Brauersohn'],
      ['Jan Steen comes from a family of Catholic brewers in Leiden. He runs a brewery himself and later an inn, neither with much luck. From 1661 he lives in Haarlem and paints his best pictures.','Jan Steen stammt aus einer Familie katholischer Brauer in Leiden. Er führt selbst eine Brauerei und später ein Wirtshaus, beides ohne viel Glück. Ab 1661 lebt er in Haarlem und malt seine besten Bilder.'],
      ['A warm, light ground.','Ein warmer, heller Grund.'],['ochre','lead'],{lines:[[l.at,h.at]],detail:['Oil on canvas, 82 × 70.5 cm, Rijksmuseum, Amsterdam. Steen painted the feast several times. This version is the most famous one.','Öl auf Leinwand, 82 × 70,5 cm, Rijksmuseum, Amsterdam. Steen malte das Fest mehrmals. Diese Fassung ist die berühmteste.'],note:['The painter is his self-portrait. The easel was added.','Der Maler ist sein Selbstbildnis. Die Staffelei ist ergänzt.'],near:95}],
    ['c. 1666',[.5,.5,1.05],'drawing',[h],
      ['Ten people, one morning','Zehn Menschen, ein Morgen'],
      ['It is the sixth of December. In the night the saint has ridden over the roofs and filled the shoes. Steen places ten people so that one look leads to the next.','Es ist der sechste Dezember. In der Nacht ist der Heilige über die Dächer geritten und hat die Schuhe gefüllt. Steen stellt zehn Menschen so, dass ein Blick zum nächsten führt.'],
      ['Two diagonals cross on the mother’s lap.','Zwei Schrägen kreuzen sich im Schoß der Mutter.'],['umber'],{near:95}],
    ['c. 1666',[.55,.3,.95],'room',[h],
      ['The way he came','Der Weg, den er kam'],
      ['The bed stands beside the chimney, and up there he must have come in. On the right the children look up the flue and sing their thanks. The rest of the room stays brown and quiet.','Das Bett steht neben dem Kamin, und dort oben muss er hereingekommen sein. Rechts schauen die Kinder in den Schlot und singen ihren Dank. Der Rest der Stube bleibt braun und still.'],
      ['Dark first, the lights wait.','Erst das Dunkel, die Lichter warten.'],['umber','redochre','black'],{near:95}],
    ['c. 1666',[.2,.5,.55],'boy',[h],
      ['Only a rod','Nur eine Rute'],
      ['The big boy cries: in his shoe there are only birch twigs. His brother laughs and points at it. But behind the curtain of the bed the grandmother beckons. Something is hidden there.','Der große Junge weint: In seinem Schuh stecken nur Birkenreiser. Der Bruder lacht und zeigt darauf. Aber hinter dem Bettvorhang winkt die Großmutter. Dort ist etwas versteckt.'],
      ['Each face gets its own feeling.','Jedes Gesicht bekommt sein eigenes Gefühl.'],['black','ochre','lead'],{detail:['The laughing boy holds a kolf stick. The game was played on streets and frozen canals and is one of the ancestors of golf and hockey.','Der lachende Junge hält einen Kolfschläger. Das Spiel spielte man auf Straßen und zugefrorenen Kanälen, es ist mit Golf und Hockey verwandt.'],near:95}],
    ['c. 1666',[.42,.68,.5],'girl',[h],
      ['A doll with a halo','Eine Puppe mit Heiligenschein'],
      ['The little girl does not give her treasure away. The doll is John the Baptist with his cross. In the Protestant republic many preachers want to forbid the feast and its saints. Steen is a Catholic and smiles.','Das kleine Mädchen gibt seinen Schatz nicht her. Die Puppe ist Johannes der Täufer mit dem Kreuz. In der protestantischen Republik wollen viele Prediger das Fest und seine Heiligen verbieten. Steen ist katholisch und lächelt.'],
      ['Yellow silk is the brightest spot.','Die gelbe Seide ist der hellste Fleck.'],['tin','ochre','lead'],{detail:['In 1663, for example, Arnhem forbade the baking of figures of saints for the day. It did not help much. Saint Nicholas travelled with emigrants to America and became Santa Claus.','Arnheim verbot zum Beispiel 1663, zum Fest Heiligenfiguren zu backen. Es half wenig. Sankt Nikolaus reiste mit Auswanderern nach Amerika und wurde zu Santa Claus.'],near:95}],
    ['c. 1666',[.5,.8,.95],'mother',[h],
      ['Waffles, nuts, a big white loaf','Waffeln, Nüsse und ein großes weißes Brot'],
      ['Mother holds out her arms. At the front lie waffles, apples and gingerbread, and at the right leans a great loaf shaped like a diamond, the duivekater, baked only for feasts.','Die Mutter streckt die Arme aus. Vorn liegen Waffeln, Äpfel und Lebkuchen, und rechts lehnt ein großes Brot in Rautenform, der duivekater, den man nur zu Festen backt.'],
      ['Crusts and nuts in thick paint.','Krusten und Nüsse in dicker Farbe.'],['vermilion','ochre','umber'],{near:95}],
    ['1672','easel','last',[l,h],
      ['A Jan Steen household','Ein Haushalt wie bei Jan Steen'],
      ['In 1672 the French invade and nobody buys pictures. Steen opens a tavern in Leiden and dies there in 1679. The Dutch still say of an untidy home that it is a Jan Steen household.','1672 fallen die Franzosen ein, und niemand kauft Bilder. Steen eröffnet in Leiden ein Wirtshaus und stirbt dort 1679. In den Niederlanden heißt ein unordentliches Zuhause bis heute ein Haushalt von Jan Steen.'],
      ['Glints on nuts, buttons and tears.','Glanz auf Nüssen, Knöpfen und Tränen.'],['lead'],{lines:[[h.at,l.at]],detail:['He often put himself and his family into his pictures, usually as the one who laughs loudest.','Oft malte er sich und seine Familie in die Bilder, meist als den, der am lautesten lacht.'],near:95}],
    ['1885','room','rest',[h,a],
      ['In the new museum','Im neuen Museum'],
      ['Today the picture hangs in Amsterdam in the Rijksmuseum, which moved into its new building in 1885 and made the Golden Age a national legend. Each December Dutch children still put out a shoe.','Heute hängt das Bild in Amsterdam im Rijksmuseum, das 1885 seinen Neubau bezog und das Goldene Zeitalter zur nationalen Legende machte. Noch immer stellen niederländische Kinder im Dezember einen Schuh hinaus.'],
      ['Saint Nicholas was bishop of Myra, in what is now Turkey.','Sankt Nikolaus war Bischof von Myra, in der heutigen Türkei.'],[],{lines:[[h.at,a.at]],note:guessed,near:95}]
  ],
  layers:{room:work(.028,'ground','room','hearth','floor'),boy:work(.013,'crying','others','boy'),girl:work(.012,'girl'),mother:work(.013,'mother','sweets')}
})
