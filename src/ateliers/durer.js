// Dürer paints the Four Apostles. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/durer.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const nuremberg=place(11.08,49.45,'Nuremberg','Nürnberg'),venice=place(12.34,45.44,'Venice','Venedig'),antwerp=place(4.4,51.22,'Antwerp','Antwerpen'),wittenberg=place(12.65,51.87,'Wittenberg'),munich=place(11.58,48.14,'Munich','München')
export const durer=story('durer',{
  work:'durer-the-four-apostles',outline,line:'#2c241c',
  artist:['Albrecht Dürer','Albrecht Dürer'],title:['The Four Apostles','Die vier Apostel'],
  parts:['ground','floor','peter','john','mark','paul','books'],primed:['#ece2cb','#d6c8a8'],under:[[30,24,20],[78,60,44],[142,116,86],[212,192,158]],
  details:{
    0:['Two panels of lime wood, each 2.12 metres high and only 76 centimetres wide. They hang in the Alte Pinakothek in Munich.','Zwei Tafeln aus Lindenholz, jede 2,12 Meter hoch und nur 76 Zentimeter breit. Sie hängen in der Alten Pinakothek in München.'],
    1:['The narrow form recalls the wings of an altar, but there is no altar between them. In a town that takes saints off the walls, two panels stand alone with the Word.','Die schmale Form erinnert an Altarflügel, doch dazwischen steht kein Altar. In einer Stadt, die Heilige von den Wänden nimmt, bleiben zwei Tafeln allein mit dem Wort.'],
    2:['The name is not quite right. Mark was an evangelist and no apostle. Paul was not one of the Twelve either, but called himself an apostle.','Der Name stimmt nicht ganz. Markus war Evangelist und kein Apostel. Auch Paulus gehörte nicht zu den Zwölf, nannte sich aber selbst Apostel.'],
    4:['In Venice Dürer had seen the great altar of Giovanni Bellini in the church of the Frari. There, too, two saints stand close together on each side wing.','In Venedig hatte Dürer den großen Altar von Giovanni Bellini in der Frarikirche gesehen. Auch dort stehen auf jedem Flügel zwei Heilige dicht beieinander.'],
    5:['The verses come from the letters of Peter, John and Paul and from the Gospel of Mark. Each of the four men speaks with his own text and warns of false prophets.','Die Verse stammen aus den Briefen von Petrus, Johannes und Paulus und aus dem Evangelium des Markus. Jeder der vier spricht mit seinem eigenen Text und warnt vor falschen Propheten.']
  },
  chapters:[
    ['1494','room','ground',[nuremberg,venice],
      ['Twice over the Alps','Zweimal über die Alpen'],
      ['Albrecht Dürer is born in Nuremberg in 1471, the son of a goldsmith. Twice he goes to Venice, in 1494 and in 1505. There, he writes, he is a gentleman. At home he brings the new art to the north.','Albrecht Dürer wird 1471 in Nürnberg geboren, als Sohn eines Goldschmieds. Zweimal geht er nach Venedig, 1494 und 1505. Dort, schreibt er, sei er ein Herr. Daheim bringt er die neue Kunst in den Norden.'],
      ['Two tall panels of lime wood, primed white.','Zwei hohe Tafeln aus Lindenholz, weiß grundiert.'],['chalk'],{lines:[[nuremberg.at,venice.at]],note:['The painter is his self-portrait of 1500, which hangs in the same museum. The easel was added.','Der Maler ist sein Selbstbildnis von 1500, das im selben Museum hängt. Die Staffelei ist ergänzt.']}],
    ['1525',[.5,.5,1.1],'drawing',[nuremberg,wittenberg],
      ['A city changes its faith','Eine Stadt wechselt den Glauben'],
      ['Dürer reads Martin Luther and hopes to draw him one day. In March 1525 the council of Nuremberg breaks with the Pope. But some preachers go much further, and there is unrest in the land.','Dürer liest Martin Luther und möchte ihn einmal zeichnen. Im März 1525 bricht der Rat von Nürnberg mit dem Papst. Doch manche Prediger gehen viel weiter, und es gärt im Land.'],
      ['Four men, larger than life, on narrow boards.','Vier Männer, überlebensgroß, auf schmalen Brettern.'],['black'],{lines:[[wittenberg.at,nuremberg.at]]}],
    ['1526',[.25,.45,.85],'john',[nuremberg],
      ['John in red','Johannes in Rot'],
      ['In front on the left stands John, the apostle Luther loved most. He holds the first words of his Gospel open. The red cloak falls as if it were cut in stone.','Links vorn steht Johannes, der Lieblingsapostel Luthers. Er hält die ersten Worte seines Evangeliums aufgeschlagen. Der rote Mantel fällt, als wäre er in Stein gehauen.'],
      ['Vermilion in the light, deep red lake in the folds.','Zinnober im Licht, tiefer roter Farblack in den Falten.'],['vermilion','lake','tin']],
    ['1526',[.76,.42,.85],'paul',[nuremberg],
      ['Paul in white','Paulus in Weiß'],
      ['On the right stands Paul with book and sword. His cloak is white, yet hardly anywhere is pure white. The eye that looks out at us is wide awake.','Rechts steht Paulus mit Buch und Schwert. Sein Mantel ist weiß, und doch ist kaum irgendwo reines Weiß. Das Auge, das uns anblickt, ist hellwach.'],
      ['Blue-grey and green-grey shadows make the cloth heavy.','Blaugraue und grüngraue Schatten machen den Stoff schwer.'],['lead','azurite','black']],
    ['1526',[.5,.17,.5],'behind',[nuremberg],
      ['Four tempers','Vier Temperamente'],
      ['Behind them stand Peter with the key and Mark with the scroll. Their faces are said to show the four tempers: sanguine, phlegmatic, choleric and melancholic. Peter bows over the Scripture.','Hinter ihnen stehen Petrus mit dem Schlüssel und Markus mit der Schriftrolle. Ihre Gesichter sollen die vier Temperamente zeigen: Sanguiniker, Phlegmatiker, Choleriker und Melancholiker. Petrus beugt sich über die Schrift.'],
      ['Every hair of the beards is a stroke of its own.','Jedes Haar der Bärte ist ein eigener Strich.'],['umber','ochre','lead']],
    ['1526',[.5,.9,.55],'words',[nuremberg],
      ['Words under the feet','Worte unter den Füßen'],
      ['The writing master Johann Neudörffer adds verses from Luther’s Bible below. They warn the rulers not to take human error for the word of God.','Der Schreibmeister Johann Neudörffer setzt Verse aus Luthers Bibel darunter. Sie warnen die Regierenden, menschliche Verführung nicht für Gottes Wort zu halten.'],
      ['On the light strip at the foot stands the writing.','Auf dem hellen Streifen unten steht die Schrift.'],['chalk','black']],
    ['1526','easel','last',[nuremberg,antwerp],
      ['A gift for the city','Ein Geschenk an die Stadt'],
      ['Nobody has ordered the panels. In October 1526 Dürer gives them to the city council as his memorial. He has been ill since a journey to the Netherlands and dies in April 1528.','Niemand hat die Tafeln bestellt. Im Oktober 1526 schenkt Dürer sie dem Rat der Stadt als sein Gedächtnis. Seit einer Reise in die Niederlande ist er krank und stirbt im April 1528.'],
      ['The monogram with A and D is known all over Europe.','Das Monogramm mit A und D kennt ganz Europa.'],['black'],{lines:[[antwerp.at,nuremberg.at]]}],
    ['1627','room','rest',[nuremberg,munich],
      ['Sawn off for a duke','Abgesägt für einen Herzog'],
      ['In 1627 the Catholic Duke Maximilian of Bavaria forces the city to give up the panels. He has the warnings sawn off and sent back. Only around 1922 are words and pictures joined again, in Munich.','1627 zwingt der katholische Herzog Maximilian von Bayern die Stadt, die Tafeln herzugeben. Die Warnungen lässt er absägen und zurückschicken. Erst um 1922 kommen Wort und Bild in München wieder zusammen.'],
      ['They hang in the Alte Pinakothek.','Sie hängen in der Alten Pinakothek.'],[],{lines:[[nuremberg.at,munich.at]],note:guessed}]
  ],
  layers:{john:work(.016,'john'),paul:work(.016,'paul'),behind:work(.012,'ground','peter','mark','books'),words:work(.02,'floor')}
})
