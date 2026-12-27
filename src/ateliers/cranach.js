// Lucas Cranach the Elder paints Martin Luther. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/cranach.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const k=place(11.33,50.24,'Kronach'),w=place(12.65,51.87,'Wittenberg'),v=place(16.37,48.21,'Vienna','Wien'),m=place(11.33,50.98,'Weimar'),c=place(10.98,50.26,'Coburg')
export const cranach=story('cranach',{
  work:'cranach-martin-luther',outline,line:'#3a2c20',
  artist:['Lucas Cranach the Elder','Lucas Cranach der Ältere'],title:['Martin Luther','Martin Luther'],
  parts:['ground','gown','face','hat','hair'],primed:['#e8dfc8','#c9c2ae'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1472','room','ground',[k,v,w],
      ['A man named after his town','Ein Mann, der wie seine Stadt heißt'],
      ['Lucas is born in Kronach in Franconia and later takes its name. After wild early years in Vienna he comes to Wittenberg in 1505, as court painter to the elector of Saxony.','Lucas wird in Kronach in Franken geboren und nennt sich später nach der Stadt. Nach wilden Anfängen in Wien kommt er 1505 nach Wittenberg, als Hofmaler des Kurfürsten von Sachsen.'],
      ['Chalk ground on a thin board of beech.','Kreidegrund auf einem dünnen Brett aus Buche.'],['chalk'],{lines:[[k.at,v.at],[v.at,w.at]],detail:['Oil on beech, about 39 × 26 cm, Veste Coburg. The rings of the wood show that the tree was felled around 1522. Boards from the same trunk lie under other pictures of the workshop.','Öl auf Buche, etwa 39 × 26 cm, Veste Coburg. Die Jahresringe zeigen, dass der Baum um 1522 gefällt wurde. Bretter aus demselben Stamm tragen andere Bilder der Werkstatt.'],note:['The painter is his portrait at 77, from 1550, probably by his son Lucas. The easel was added.','Der Maler ist sein Bildnis mit 77 Jahren von 1550, wohl von seinem Sohn Lucas. Die Staffelei ist ergänzt.']}],
    ['1525',[.5,.45,1],'drawing',[w],
      ['A friend next door','Ein Freund von nebenan'],
      ['Cranach and Luther live a few steps apart. In 1525 the painter is a witness when Luther marries Katharina von Bora, and soon godfather to their first son.','Cranach und Luther wohnen wenige Schritte voneinander. 1525 ist der Maler Zeuge, als Luther Katharina von Bora heiratet, und bald darauf Pate ihres ersten Sohnes.'],
      ['The workshop has a pattern of the head and repeats it.','Die Werkstatt hat ein Muster des Kopfes und wiederholt es.'],['black'],{detail:['Every few years Cranach drew Luther anew: as a lean monk in 1520, as a bearded Junker Jörg in 1521 and 1522, then as a husband, and as a preacher in a black gown.','Alle paar Jahre nahm Cranach Luther neu auf: 1520 als hageren Mönch, 1521 und 1522 als bärtigen Junker Jörg, dann als Ehemann und als Prediger im schwarzen Talar.']}],
    ['1528',[.5,.4,1],'blue',[w],
      ['A plain blue wall','Eine schlichte blaue Wand'],
      ['No room, no book, no saint. Before the even blue the outline stands as clear as on a poster. Whoever has seen it once knows the man again.','Kein Zimmer, kein Buch, kein Heiliger. Vor dem gleichmäßigen Blau steht der Umriss so klar wie auf einem Plakat. Wer ihn einmal gesehen hat, erkennt den Mann wieder.'],
      ['Blue and white, laid on evenly in one go.','Blau und Weiß, gleichmäßig in einem Zug.'],['azurite','lead']],
    ['1528',[.5,.82,.9],'gown',[w],
      ['Black from the shop','Schwarz aus dem Laden'],
      ['Cranach is a busy man. He owns the pharmacy, sells wine, runs a printing press and has houses in the best street. Many hands work for him, and black gowns are quickly painted.','Cranach ist ein Geschäftsmann. Er besitzt die Apotheke, handelt mit Wein, betreibt eine Druckerei und hat Häuser in bester Lage. Viele Hände arbeiten für ihn, und schwarze Talare sind schnell gemalt.'],
      ['Few folds, a hard edge.','Wenige Falten, eine harte Kante.'],['black','umber'],{detail:['His press printed Luther’s German New Testament in 1522, with Cranach’s own woodcuts for the Apocalypse.','Aus seiner Druckerei kam 1522 Luthers deutsches Neues Testament, mit Cranachs eigenen Holzschnitten zur Apokalypse.']}],
    ['1528',[.52,.45,.6],'face',[w],
      ['A face for all','Ein Gesicht für alle'],
      ['Luther is 44, no longer the thin monk. The eyes stand a little aslant and the chin is heavy. Portraits like this go out by the dozen to princes and towns and make him the best-known man in the empire.','Luther ist 44 und kein magerer Mönch mehr. Die Augen stehen etwas schräg, das Kinn ist schwer. Solche Bildnisse gehen dutzendweise an Fürsten und Städte und machen ihn zum bekanntesten Mann im Reich.'],
      ['Skin almost without shadow.','Haut fast ohne Schatten.'],['lead','vermilion','ochre']],
    ['1528',[.45,.27,.8],'hat',[w],
      ['A cap and one curl','Ein Barett und eine Locke'],
      ['The beret is that of a scholar. Fine loops of hair peep out, drawn one by one. At the left edge Cranach sets his sign, a small winged serpent, and the year 1528.','Das Barett ist das eines Gelehrten. Feine Haarschlingen schauen heraus, einzeln gezogen. An den linken Rand setzt Cranach sein Zeichen, eine kleine geflügelte Schlange, und die Jahreszahl 1528.'],
      ['Hair by hair with the smallest brush.','Haar für Haar mit dem kleinsten Pinsel.'],['black','umber'],{detail:['The elector gave him the serpent with a ring in its mouth as a coat of arms in 1508. It served as a trade mark, for the master as for his sons and journeymen.','Die Schlange mit dem Ring im Maul gab ihm der Kurfürst 1508 als Wappen. Sie diente als Markenzeichen, für den Meister wie für Söhne und Gesellen.']}],
    ['1547','easel','last',[w,m],
      ['Loyal to the prince','Dem Fürsten treu'],
      ['In 1547 the emperor captures the elector at Mühlberg. Cranach, once mayor of Wittenberg, follows his master into captivity at the age of 77 and dies in Weimar in 1553.','1547 nimmt der Kaiser den Kurfürsten bei Mühlberg gefangen. Cranach, einst Bürgermeister von Wittenberg, folgt seinem Herrn mit 77 Jahren in die Gefangenschaft und stirbt 1553 in Weimar.'],
      ['Two lights in the eyes, and he looks at you.','Zwei Lichter in den Augen, und er blickt dich an.'],['lead'],{lines:[[w.at,m.at]]}],
    ['1954','room','rest',[w,c],
      ['Which Luther is it?','Welcher Luther ist es?'],
      ['The workshop left some thousand pictures behind. For each one people must ask how much the master did himself. This one came from private hands and has been on loan in Coburg since 1984.','Die Werkstatt hinterließ rund tausend Bilder. Bei jedem muss man fragen, wie viel der Meister selbst tat. Dieses kam aus Privatbesitz und ist seit 1984 als Leihgabe in Coburg.'],
      ['Luther waited in Coburg castle in 1530, during the Diet of Augsburg.','Auf der Veste Coburg wartete Luther 1530, während des Reichstags in Augsburg.'],[],{note:guessed}]
  ],
  layers:{blue:work(.035,'ground'),gown:work(.026,'gown'),face:work(.015,'face'),hat:work(.018,'hat','hair')}
})
