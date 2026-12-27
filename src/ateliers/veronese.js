// Paolo Veronese paints The Wedding at Cana. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/veronese.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const r=place(11,45.44,'Verona'),v=place(12.34,45.44,'Venice','Venedig'),p=place(2.35,48.86,'Paris')
export const veronese=story('veronese',{
  work:'veronese-the-wedding-at-cana',outline,line:'#3a2c20',
  artist:['Paolo Veronese','Paolo Veronese'],title:['The Wedding at Cana','Die Hochzeit zu Kana'],
  parts:['ground','sky','left','right','tower','balcony','upper','guests','christ','table','music','servants','floor'],primed:['#c8bda6','#aea490'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1528','room','ground',[r,v],
      ['The man from Verona','Der Mann aus Verona'],
      ['Paolo is the son of a stonecutter in Verona, a town full of Roman ruins. In his twenties he comes to Venice and paints ceilings and halls in clear, silvery light.','Paolo ist der Sohn eines Steinmetzen in Verona, einer Stadt voller römischer Ruinen. Mit Mitte zwanzig kommt er nach Venedig und malt Decken und Säle in klarem, silbrigem Licht.'],
      ['Many strips of canvas, sewn together and primed.','Viele Stoffbahnen, zusammengenäht und grundiert.'],['chalk','ochre'],{lines:[[r.at,v.at]],detail:['Oil on canvas, 6.8 × 9.9 metres, Louvre, Paris. It is the largest painting in the museum, and it hangs opposite the Mona Lisa, which would fit into it more than a hundred times.','Öl auf Leinwand, 6,8 × 9,9 Meter, Louvre, Paris. Es ist das größte Gemälde des Museums und hängt gegenüber der Mona Lisa, die mehr als hundertmal hineinpassen würde.'],note:['The painter is a self-portrait. The easel was added, the real canvas fills a whole wall.','Der Maler ist ein Selbstbildnis. Die Staffelei ist ergänzt, die echte Leinwand füllt eine ganze Wand.']}],
    ['1562',[.5,.5,1],'drawing',[v],
      ['A contract for a wall','Ein Vertrag für eine Wand'],
      ['On 6 June 1562 the monks of San Giorgio Maggiore sign a contract with him. The picture is to fill the end wall of their dining hall, built by Palladio. He gets money, meals and a barrel of wine.','Am 6. Juni 1562 schließen die Mönche von San Giorgio Maggiore einen Vertrag mit ihm. Das Bild soll die Stirnwand ihres Speisesaals füllen, den Palladio gebaut hat. Er bekommt Geld, Essen und ein Fass Wein.'],
      ['The lines of the buildings come first.','Zuerst kommen die Linien der Gebäude.'],['black'],{detail:['The columns rise as if the hall simply went on behind the wall. So the monks, who had to eat in silence, sat at the edge of the loudest feast of Venice.','Die Säulen steigen auf, als ginge der Saal hinter der Wand einfach weiter. So saßen die Mönche, die schweigend essen mussten, am Rand des lautesten Festes von Venedig.']}],
    ['1562',[.5,.3,.9],'sky',[v],
      ['A stage of marble','Eine Bühne aus Marmor'],
      ['A poor village wedding in Galilee turns into a feast in a palace. Half of the canvas belongs to the sky and the columns, light as an opera set.','Aus einer armen Dorfhochzeit in Galiläa wird ein Fest im Palast. Die halbe Leinwand gehört dem Himmel und den Säulen, leicht wie ein Bühnenbild.'],
      ['Blue and cool grey, thinly laid.','Blau und kühles Grau, dünn aufgetragen.'],['ultramarine','smalt','lead']],
    ['1563',[.5,.52,.9],'upper',[v],
      ['Behind the balustrade','Hinter der Balustrade'],
      ['Above the heads of the guests servants carry dishes, and right over Christ a man cuts meat. Some see in it a sign of the lamb and the sacrifice that is still to come.','Über den Köpfen der Gäste tragen Diener Schüsseln, und genau über Christus zerteilt ein Mann Fleisch. Manche sehen darin ein Zeichen für das Lamm und das Opfer, das noch kommt.'],
      ['Small figures, each done in a few strokes.','Kleine Figuren, jede in wenigen Strichen.'],['ochre','vermilion','umber']],
    ['1563',[.45,.7,.8],'guests',[v],
      ['The whole world at one table','Die ganze Welt an einem Tisch'],
      ['Some hundred and thirty people eat, drink and talk, among them turbans, monks and dwarfs. Dessert is being served, the wine has run out. At the right a man looks at the glass: it was water.','Rund hundertdreißig Menschen essen, trinken und reden, darunter Turbane, Mönche und Zwerge. Es gibt schon Nachtisch, da geht der Wein aus. Rechts prüft ein Mann das Glas: Eben war es noch Wasser.'],
      ['Silk in every colour that Venice sells.','Seide in allen Farben, die Venedig verkauft.'],['lake','tin','malachite'],{detail:['The bride and groom do not sit in the middle but at the far left end. The place of honour belongs to Christ, who as the only one looks straight at us.','Das Brautpaar sitzt nicht in der Mitte, sondern ganz links am Ende. Der Ehrenplatz gehört Christus, der als Einziger gerade zu uns blickt.']}],
    ['1563',[.5,.78,.5],'music',[v],
      ['A band of painters','Eine Kapelle aus Malern'],
      ['An old tale says that the musicians are the great painters of Venice: Titian in red with the bass, Tintoretto behind him, and Veronese himself in white with the viola.','Eine alte Überlieferung sagt, die Musiker seien die großen Maler Venedigs: Tizian in Rot am Bass, Tintoretto hinter ihm und Veronese selbst in Weiß mit der Viola.'],
      ['White silk against dark wood.','Weiße Seide vor dunklem Holz.'],['lead','ultramarine','ochre'],{detail:['On the table of the musicians stands an hourglass, exactly below Christ. The feast has its time, it says, and so has every life.','Auf dem Tisch der Musiker steht eine Sanduhr, genau unter Christus. Jedes Fest hat seine Zeit, sagt sie, und jedes Leben auch.']}],
    ['1573','easel','last',[v],
      ['Before the Inquisition','Vor der Inquisition'],
      ['For another feast he is questioned in 1573: why are there dogs, drunkards and Germans at the Lord’s table? We painters, he says, take the same freedom as poets and fools. He only changes the title.','Wegen eines anderen Gastmahls wird er 1573 verhört: Warum sitzen da Hunde, Betrunkene und Deutsche am Tisch des Herrn? Wir Maler, sagt er, nehmen uns dieselbe Freiheit wie Dichter und Narren. Er ändert nur den Titel.'],
      ['Highlights on glass, pearls and silk.','Glanzlichter auf Glas, Perlen und Seide.'],['lead']],
    ['1797','room','rest',[v,p],
      ['Cut up for Paris','Zerschnitten für Paris'],
      ['In 1797 French soldiers take the canvas from the wall and cut it into pieces for the journey. After Napoleon’s fall it is called too fragile to go home. Since 2007 a full-size copy hangs in the old hall.','1797 nehmen französische Soldaten die Leinwand von der Wand und zerschneiden sie für die Reise. Nach Napoleons Sturz gilt sie als zu empfindlich für die Heimkehr. Seit 2007 hängt eine Kopie in voller Größe im alten Saal.'],
      ['Venice received a picture by Le Brun in exchange.','Venedig bekam dafür ein Bild von Le Brun.'],[],{lines:[[v.at,p.at]],detail:['Between 1562 and 1563 he needed only some fifteen months for almost seventy square metres. His brother Benedetto helped him.','Für fast siebzig Quadratmeter brauchte er 1562 und 1563 nur etwa fünfzehn Monate. Sein Bruder Benedetto half ihm.'],note:guessed}]
  ],
  layers:{sky:work(.03,'ground','sky','tower','left','right'),upper:work(.02,'balcony','upper','floor'),guests:work(.018,'table','guests','servants'),music:work(.012,'christ','music')}
})
