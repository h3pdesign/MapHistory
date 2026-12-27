// Karl Bryullov paints The Last Day of Pompeii. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/bryullov.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const s=place(30.32,59.94,'Saint Petersburg','Sankt Petersburg'),r=place(12.48,41.9,'Rome','Rom'),v=place(14.49,40.75,'Pompeii','Pompeji'),m=place(9.19,45.46,'Milan','Mailand'),p=place(2.35,48.86,'Paris')
export const bryullov=story('bryullov',{
  work:'bryullov-the-last-day-of-pompeii',outline,line:'#3a2c20',
  artist:['Karl Bryullov','Karl Brjullow'],title:['The Last Day of Pompeii','Der letzte Tag von Pompeji'],
  parts:['ground','sky','fire','tombs','statues','road','crowd','woman','family','mother','old'],primed:['#c2a67c','#a8906b'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1799','room','ground',[s,r],
      ['Charles the Great','Karl der Große'],
      ['Karl comes from a family of Huguenot woodcarvers in Saint Petersburg. At nine he enters the academy and wins all medals. In 1822 he goes to Italy with a grant and stays for thirteen years.','Karl stammt aus einer Familie hugenottischer Holzschnitzer in Sankt Petersburg. Mit neun kommt er auf die Akademie und gewinnt alle Medaillen. 1822 geht er mit einem Stipendium nach Italien und bleibt dreizehn Jahre.'],
      ['A warm ground on a giant canvas.','Ein warmer Grund auf einer riesigen Leinwand.'],['ochre','lead'],{lines:[[s.at,r.at]],detail:['Oil on canvas, 457 × 651 cm, Russian Museum, Saint Petersburg. The figures in front are larger than life.','Öl auf Leinwand, 457 × 651 cm, Russisches Museum, Sankt Petersburg. Die vorderen Figuren sind größer als im Leben.'],note:['The painter is his self-portrait of 1848. The easel was added, the real canvas is six and a half metres wide.','Der Maler ist sein Selbstbildnis von 1848. Die Staffelei ist ergänzt, die echte Leinwand ist sechseinhalb Meter breit.']}],
    ['1827',[.5,.5,1],'drawing',[r,v],
      ['A street of tombs','Eine Straße der Gräber'],
      ['In 1827 he stands in the ruins of Pompeii, on the road of tombs outside the gate of Herculaneum. He draws the stones on the spot. This is to be the stage, and nothing on it shall be invented.','1827 steht er in den Ruinen von Pompeji, auf der Gräberstraße vor dem Herkulaner Tor. Er zeichnet die Steine an Ort und Stelle. Das soll die Bühne sein, und nichts darauf erfunden.'],
      ['Sketch follows sketch, for years.','Skizze folgt auf Skizze, jahrelang.'],['black'],{lines:[[r.at,v.at]],detail:['The rich Anatole Demidov ordered the picture and had to wait. Bryullov worked on sketches for years, then painted the canvas in less than one.','Der reiche Anatole Demidow bestellte das Bild und musste warten. Brjullow arbeitete jahrelang an Skizzen und malte die Leinwand dann in kaum einem Jahr.']}],
    ['1832',[.55,.3,.95],'sky',[v],
      ['The mountain opens','Der Berg öffnet sich'],
      ['On a day in the year 79 Vesuvius breaks out. The night is red from the fire and white from the lightning. Two lights fight on one canvas, and nobody had dared to paint them so hard.','An einem Tag im Jahr 79 bricht der Vesuv aus. Die Nacht ist rot vom Feuer und weiß vom Blitz. Zwei Lichter kämpfen auf einer Leinwand, so hart hatte sie noch keiner gemalt.'],
      ['Red under black, still wet.','Rot unter Schwarz, noch nass.'],['black','vermilion','ochre']],
    ['1832',[.82,.3,.5],'statues',[v],
      ['The gods fall','Die Götter stürzen'],
      ['At the right statues tip from the roof. For a moment they hang in the white flash. An age ends here, not only a town. That is how his time understood the picture, soon after the fall of Napoleon.','Rechts kippen Statuen vom Dach. Einen Augenblick lang hängen sie im weißen Blitz. Hier endet ein Zeitalter, nicht nur eine Stadt. So verstand seine Zeit das Bild, bald nach Napoleons Sturz.'],
      ['Cold white on the edges of the stone.','Kaltes Weiß auf den Kanten des Steins.'],['lead','ochre','black']],
    ['1833',[.62,.65,.7],'crowd',[v],
      ['Carry me, leave me','Trag mich, lass mich'],
      ['Two sons carry their old father. Beside them young Pliny begs his mother to flee, and she tells him to go alone. He really wrote this in a letter to Tacitus. In the middle lies a dead woman, and her child reaches for her.','Zwei Söhne tragen den alten Vater. Daneben fleht der junge Plinius seine Mutter an zu fliehen, sie will, dass er allein geht. Das schrieb er wirklich in einem Brief an Tacitus. In der Mitte liegt eine Tote, und ihr Kind greift nach ihr.'],
      ['Yellow silk, the brightest spot.','Gelbe Seide, der hellste Fleck.'],['lead','tin','azurite'],{detail:['The dead woman has fallen from a broken chariot. Excavators had found skeletons in just such positions, and Bryullov laid out some of his groups after them.','Die Tote ist aus einem zerbrochenen Wagen gestürzt. Ausgräber hatten Skelette in solchen Haltungen gefunden, und Brjullow ordnete einige Gruppen danach.']}],
    ['1833',[.25,.6,.6],'family',[v,r],
      ['Two faces he loved','Zwei Gesichter, die er liebte'],
      ['The mother who shields her daughters has the features of Countess Julia Samoilova, the love of his life. Behind, a painter rescues his box of colours on his head. That is Bryullov himself.','Die Mutter, die ihre Töchter schützt, trägt die Züge der Gräfin Julia Samoilowa, der Liebe seines Lebens. Weiter hinten rettet ein Maler seinen Farbkasten auf dem Kopf. Das ist Brjullow selbst.'],
      ['Warm skin against cold light.','Warme Haut gegen kaltes Licht.'],['lead','vermilion','umber'],{detail:['He is the only one who does not run in fear. He turns round and looks at the disaster, as one who must paint it.','Er ist der Einzige, der nicht in Angst flieht. Er dreht sich um und sieht das Unglück an wie einer, der es malen muss.']}],
    ['1834','easel','last',[m,p,s],
      ['Triumph','Triumph'],
      ['Rome queues at his studio, Milan crowns him with flowers. Walter Scott sits before the canvas for a long time and calls it not a picture but an epic. In 1834 Paris gives a gold medal.','Rom steht vor seinem Atelier Schlange, Mailand krönt ihn mit Blumen. Walter Scott sitzt lange vor der Leinwand und nennt sie kein Bild, sondern ein Epos. 1834 verleiht Paris eine Goldmedaille.'],
      ['The last flash on faces and stones.','Der letzte Blitz auf Gesichtern und Steinen.'],['lead'],{lines:[[r.at,m.at],[m.at,p.at],[p.at,s.at]]}],
    ['1852','room','rest',[s,r],
      ['For the emperor','Für den Kaiser'],
      ['Demidov gives the picture to Tsar Nicholas I. Gogol calls it one of the bright events of the century. Bryullov comes home as a hero, but the north makes him ill. In 1852 he dies near Rome.','Demidow schenkt das Bild Zar Nikolaus I. Gogol nennt es eines der hellen Ereignisse des Jahrhunderts. Brjullow kehrt als Held heim, doch der Norden macht ihn krank. 1852 stirbt er bei Rom.'],
      ['In 1834 Bulwer-Lytton wrote his novel The Last Days of Pompeii after seeing it in Milan.','1834 schrieb Bulwer-Lytton den Roman Die letzten Tage von Pompeji, nachdem er es in Mailand gesehen hatte.'],[],{note:guessed}]
  ],
  layers:{sky:work(.032,'ground','sky','fire','tombs'),statues:work(.02,'statues','road'),crowd:work(.014,'crowd','old','woman'),family:work(.013,'family','mother')}
})
