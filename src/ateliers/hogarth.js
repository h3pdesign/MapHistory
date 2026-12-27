// William Hogarth paints the first scene of Marriage A-la-Mode. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/hogarth.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const london=place(-.13,51.51,'London'),paris=place(2.35,48.86,'Paris'),chiswick=place(-.26,51.48,'Chiswick')
export const hogarth=story('hogarth',{
  work:'hogarth-marriage-a-la-mode',outline,line:'#3a2a1e',
  artist:['William Hogarth','William Hogarth'],title:['Marriage A-la-Mode','Marriage à-la-mode'],
  parts:['ground','floor','pictures','window','couple','bride','lawyer','merchant','others','earl'],primed:['#b3a48c','#978872'],under:[[40,31,23],[88,70,50],[142,120,92],[196,178,148]],
  details:{
    0:['Oil on canvas, 70 by 91 centimetres, the first of six pictures. All of them hang in the National Gallery in London.','Öl auf Leinwand, 70 mal 91 Zentimeter, das erste von sechs Bildern. Alle hängen in der National Gallery in London.'],
    2:['On the wall screams the Medusa after Caravaggio, on the ceiling Pharaoh drowns in the Red Sea. The new palace has three columns above four, against every rule of building.','An der Wand schreit die Medusa nach Caravaggio, an der Decke ertrinkt der Pharao im Roten Meer. Der neue Palast hat drei Säulen über vieren, gegen jede Regel der Baukunst.'],
    3:['The Earl’s coronet is everywhere: on his crutches, his footstool, even on the side of a dog. The title came from a comedy by John Dryden of 1672.','Die Krone des Grafen ist überall: auf den Krücken, dem Fußschemel, sogar am Hund. Der Titel stammt aus einer Komödie von John Dryden von 1672.'],
    5:['X-rays show that both dogs first lay down. Now one stands and the other sits, and they look away from each other like the couple.','Röntgenbilder zeigen, dass beide Hunde zuerst lagen. Nun steht der eine, der andere sitzt, und sie sehen aneinander vorbei wie das Paar.'],
    7:['One offer of 120 pounds had come in when John Lane appeared on the day of the sale. He raised it to 126. The frames alone had cost Hogarth 24 guineas.','Ein Gebot von 120 Pfund lag vor, als John Lane am Verkaufstag erschien. Er erhöhte auf 126. Allein die Rahmen hatten Hogarth 24 Guineen gekostet.']
  },
  chapters:[
    ['1697','room','ground',[london],
      ['An engraver of London','Ein Stecher aus London'],
      ['William Hogarth is born in London in 1697 and is apprenticed to an engraver of silver. Around 1720 he begins to sell prints of his own. He tells stories in series, like a play in scenes.','William Hogarth wird 1697 in London geboren und geht bei einem Silberstecher in die Lehre. Um 1720 verkauft er eigene Drucke. Er erzählt Geschichten in Serien, wie ein Theaterstück in Szenen.'],
      ['The canvas has a ground of a middle tone.','Die Leinwand hat eine Grundierung in einem mittleren Ton.'],['chalk','umber'],
      {note:['The studio is his own Self-Portrait Painting the Comic Muse, about 1757. The picture on the easel was exchanged.','Das Atelier ist sein eigenes Selbstbildnis mit der komischen Muse, um 1757. Das Bild auf der Staffelei wurde ausgetauscht.']}],
    ['1735',[.5,.5,1.02],'drawing',[london],
      ['Hogarth’s Act','Hogarths Gesetz'],
      ['Print sellers copy his works and pay him nothing. He goes to Parliament, and in 1735 a law gives engravers a right to their own pictures. People still call it Hogarth’s Act.','Händler kopieren seine Blätter und zahlen ihm nichts. Er wendet sich an das Parlament, und 1735 gibt ein Gesetz den Stechern ein Recht an ihren Bildern. Man nennt es bis heute Hogarths Gesetz.'],
      ['The scene is set as on a stage.','Die Szene ist aufgebaut wie auf einer Bühne.'],['coal']],
    ['1743',[.45,.35,.85],'room',[london,paris],
      ['A house full of old masters','Ein Haus voller alter Meister'],
      ['In 1743 he travels to Paris to find engravers. His new story makes fun of fashion. The room of the Earl of Squander is hung with gloomy martyrs, and through the window one sees a new palace for which he has no money.','1743 reist er nach Paris, um Stecher zu finden. Seine neue Geschichte verspottet die Mode. Das Zimmer des Grafen Squander hängt voll düsterer Märtyrer, und vor dem Fenster steht ein neuer Palast, für den ihm das Geld fehlt.'],
      ['The walls come first, then the pictures in the picture.','Zuerst kommen die Wände, dann die Bilder im Bild.'],['umber','ochre','green'],{lines:[[london.at,paris.at]]}],
    ['1743',[.76,.7,.55],'earl',[london],
      ['The Earl shows his tree','Der Graf zeigt seinen Stammbaum'],
      ['The Earl of Squander points to a family tree that grows from William the Conqueror. His foot is bandaged because of gout. Money lies on the table, for he sells his son.','Graf Squander weist auf einen Stammbaum, der aus Wilhelm dem Eroberer wächst. Sein Fuß ist wegen der Gicht verbunden. Auf dem Tisch liegt Geld, denn er verkauft seinen Sohn.'],
      ['Gold thread is a row of quick yellow dots.','Goldfaden ist eine Reihe schneller gelber Tupfer.'],['lake','tin','ochre']],
    ['1743',[.48,.68,.45],'merchant',[london],
      ['The merchant reads the small print','Der Kaufmann liest das Kleingedruckte'],
      ['The alderman of the City of London studies the marriage settlement through his glasses. He pays, and his daughter becomes a countess. No one asks the couple.','Der Ratsherr aus der Londoner City studiert den Ehevertrag durch seine Brille. Er zahlt, und seine Tochter wird Gräfin. Das Paar fragt niemand.'],
      ['Red coat, white paper, grey wig. Every thing has its own brushwork.','Roter Rock, weißes Papier, graue Perücke. Jedes Ding hat seinen eigenen Strich.'],['vermilion','lead','black']],
    ['1743',[.2,.68,.48],'couple',[london],
      ['Bride and groom','Braut und Bräutigam'],
      ['The Viscount looks into the mirror and takes snuff. A black patch on his neck hints at a disease. The bride plays with her ring, and the lawyer Silvertongue already whispers in her ear. At their feet two dogs are chained together.','Der Vicomte schaut in den Spiegel und schnupft Tabak. Ein schwarzer Fleck am Hals deutet auf eine Krankheit. Die Braut spielt mit ihrem Ring, und der Anwalt Silvertongue flüstert ihr schon ins Ohr. Zu ihren Füßen sind zwei Hunde aneinandergekettet.'],
      ['Blue silk and white satin catch most of the light.','Blaue Seide und weißer Atlas fangen das meiste Licht.'],['prussian','lead','lake']],
    ['1745','easel','last',[london,paris],
      ['For a guinea a set','Eine Guinee für die Serie'],
      ['In 1745 the six prints appear, cut by three French engravers and reversed as in a mirror. Each set costs a guinea. In the end the Earl’s son lies stabbed and his wife has taken poison.','1745 erscheinen die sechs Blätter, gestochen von drei Franzosen und seitenverkehrt wie im Spiegel. Die Serie kostet eine Guinee. Am Ende ist der Sohn des Grafen erstochen, und seine Frau hat Gift genommen.'],
      ['The paintings were made as models for the prints.','Die Gemälde entstanden als Vorlagen für die Drucke.'],[]],
    ['1764','room','rest',[london,chiswick],
      ['Two bidders','Zwei Bieter'],
      ['When he auctions the paintings in 1751, only two people bid. All six go for 126 pounds. He dies in London in 1764 and lies in Chiswick. Since 1824 the pictures belong to the National Gallery.','Als er die Gemälde 1751 versteigert, bieten nur zwei Leute. Alle sechs gehen für 126 Pfund weg. Er stirbt 1764 in London und liegt in Chiswick begraben. Seit 1824 gehören die Bilder der National Gallery.'],
      ['He believed in English art when collectors wanted only Italian.','Er glaubte an die englische Kunst, als Sammler nur italienische wollten.'],[],{note:guessed}]
  ],
  layers:{room:work(.026,'ground','pictures','window','floor'),earl:work(.015,'earl','others'),merchant:work(.012,'merchant'),couple:work(.011,'couple','bride','lawyer')}
})
