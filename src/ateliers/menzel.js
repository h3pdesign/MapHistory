// Adolph von Menzel paints Frederick the Great Playing the Flute at Sanssouci. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/menzel.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const w=place(17.03,51.11,'Breslau'),b=place(13.4,52.52,'Berlin'),p=place(13.04,52.4,'Potsdam')
export const menzel=story('menzel',{
  work:'menzel-frederick-the-great-playing-the-flute-at-sanssouci',outline,line:'#3a2c20',
  artist:['Adolph von Menzel','Adolph von Menzel'],title:['Frederick the Great Playing the Flute at Sanssouci','Das Flötenkonzert Friedrichs des Großen in Sanssouci'],
  parts:['ground','walls','mirrors','floor','chandelier','listeners','king','music','players','chairs','quantz'],primed:['#c9b087','#ae9975'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1815','room','ground',[w,b],
      ['The little man with the pencil','Der kleine Mann mit dem Stift'],
      ['Adolph Menzel comes from Breslau. When his father dies, the boy of sixteen runs the printing shop in Berlin and feeds the family. He is hardly 1.40 metres tall and draws with both hands.','Adolph Menzel kommt aus Breslau. Als der Vater stirbt, führt der Sechzehnjährige in Berlin die Steindruckerei und ernährt die Familie. Er misst kaum 1,40 Meter und zeichnet mit beiden Händen.'],
      ['A light ground on wide canvas.','Ein heller Grund auf breiter Leinwand.'],['lead','ochre'],{lines:[[w.at,b.at]],detail:['Oil on canvas, 142 × 205 cm, Alte Nationalgalerie, Berlin. A small oil sketch of 1848 is there as well. It has all the light, but hardly any faces.','Öl auf Leinwand, 142 × 205 cm, Alte Nationalgalerie, Berlin. Auch eine kleine Ölskizze von 1848 hängt dort. Sie hat schon alles Licht, aber kaum Gesichter.'],note:['The painter is a portrait of the young Menzel. The easel was added.','Der Maler ist ein Bildnis des jungen Menzel. Die Staffelei ist ergänzt.']}],
    ['1840',[.5,.5,1],'drawing',[b,p],
      ['Four hundred drawings','Vierhundert Zeichnungen'],
      ['For a life of Frederick the Great he draws some four hundred pictures for woodcuts. He studies uniforms, buttons and chairs in the palaces. After that nobody knows the king’s world better.','Für ein Leben Friedrichs des Großen zeichnet er rund vierhundert Bilder für Holzstiche. Er studiert Uniformen, Knöpfe und Stühle in den Schlössern. Danach kennt niemand die Welt des Königs besser.'],
      ['Each person has a name and a place.','Jeder Mensch hat einen Namen und einen Platz.'],['black'],{detail:['A sugar manufacturer from Potsdam, Ludwig von Jacobs, ordered the large picture in spring 1850. Menzel finished it in August 1852.','Ein Zuckerfabrikant aus Potsdam, Ludwig von Jacobs, bestellte das große Bild im Frühjahr 1850. Menzel vollendete es im August 1852.']}],
    ['1851',[.5,.3,1],'hall',[p],
      ['The music room','Das Konzertzimmer'],
      ['Sanssouci means without care. In the small palace above the vineyards the king wants to live as a private man. Gold tendrils climb the walls and mirrors double the light. The room is still there.','Sanssouci heißt ohne Sorge. In dem kleinen Schloss über den Weinbergen will der König als Privatmann leben. Goldene Ranken klettern über die Wände, Spiegel verdoppeln das Licht. Den Raum gibt es noch.'],
      ['Brown and gold, blurred like in a mirror.','Braun und Gold, verschwommen wie im Spiegel.'],['umber','ochre','black']],
    ['1851',[.3,.28,.5],'candles',[p],
      ['He painted it for the chandelier','Wegen des Kronleuchters gemalt'],
      ['Menzel says later that he really painted the picture only for the chandelier. Dozens of small flames, each with its glow, and no other light: that had hardly been tried before him.','Menzel sagt später, eigentlich habe er das Bild nur wegen des Kronleuchters gemalt. Dutzende kleine Flammen, jede mit ihrem Schein, und kein anderes Licht: Das hatte vor ihm kaum jemand gewagt.'],
      ['Yellow dots, white in the middle.','Gelbe Punkte, in der Mitte weiß.'],['tin','lead','vermilion']],
    ['1851',[.25,.65,.55],'guests',[p],
      ['The guests','Die Gäste'],
      ['The evening is for his sister Wilhelmine of Bayreuth, who sits on the red sofa. It is 1750, her last visit. The scholar Maupertuis looks bored at the ceiling. Not everyone here loves the flute.','Der Abend gilt seiner Schwester Wilhelmine von Bayreuth, die auf dem roten Sofa sitzt. Es ist 1750, ihr letzter Besuch. Der Gelehrte Maupertuis blickt gelangweilt zur Decke. Nicht jeder hier liebt die Flöte.'],
      ['Silk catches the candlelight.','Seide fängt das Kerzenlicht.'],['lake','lead','ochre']],
    ['1852',[.62,.65,.7],'music',[p],
      ['The king plays, Bach waits','Der König spielt, Bach wartet'],
      ['Frederick plays a solo. At the harpsichord sits Carl Philipp Emanuel Bach, son of the great Bach, and follows him with patience. At the far right the teacher Quantz listens for mistakes.','Friedrich spielt ein Solo. Am Cembalo sitzt Carl Philipp Emanuel Bach, der Sohn des großen Bach, und folgt ihm geduldig. Ganz rechts lauscht der Lehrer Quantz auf Fehler.'],
      ['The dark coat stands out against the light.','Der dunkle Rock hebt sich vom Licht ab.'],['prussian','black','vermilion'],{detail:['Only Quantz was allowed to criticise the king, or to call bravo. The king wrote more than a hundred flute sonatas himself. Three years earlier the old Bach had improvised for him in Potsdam.','Nur Quantz durfte den König tadeln oder Bravo rufen. Der König schrieb selbst über hundert Flötensonaten. Drei Jahre zuvor hatte der alte Bach in Potsdam vor ihm improvisiert.']}],
    ['1852','easel','last',[b],
      ['Too much of a legend','Zu viel Legende'],
      ['The picture hangs as a print in countless German parlours and helps to make Prussia shine. Menzel himself no longer likes it in old age. He paints factories, railways and unmade beds.','Das Bild hängt als Druck in unzähligen deutschen Stuben und lässt Preußen glänzen. Menzel selbst mag es im Alter nicht mehr. Er malt Fabriken, Eisenbahnen und ungemachte Betten.'],
      ['Flames, notes and buttons light up.','Flammen, Noten und Knöpfe leuchten auf.'],['lead','tin'],{detail:['In 1898 he became the first painter in the Order of the Black Eagle and was ennobled. When he died in 1905, the emperor walked behind the coffin.','1898 bekam er als erster Maler den Schwarzen Adlerorden und wurde geadelt. Als er 1905 starb, ging der Kaiser hinter dem Sarg.']}],
    ['1875','room','rest',[p,b],
      ['In the National Gallery','In der Nationalgalerie'],
      ['In the 1870s the picture comes to the new National Gallery in Berlin. It shows Frederick as his admirers wanted him: not as the lord of wars, but as a man with a flute among friends.','In den 1870er Jahren kommt das Bild in die neue Nationalgalerie in Berlin. Es zeigt Friedrich, wie Verehrer ihn wollten: nicht als Kriegsherrn, sondern als Mann mit der Flöte unter Freunden.'],
      ['Its companion, the Round Table at Sanssouci, was lost in the Second World War.','Das Gegenstück, die Tafelrunde in Sanssouci, ging im Zweiten Weltkrieg verloren.'],[],{lines:[[p.at,b.at]],note:guessed}]
  ],
  layers:{hall:work(.03,'ground','walls','mirrors','floor'),candles:work(.012,'chandelier'),guests:work(.014,'listeners'),music:work(.013,'king','music','players','chairs','quantz')}
})
