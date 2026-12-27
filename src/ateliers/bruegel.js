// Bruegel paints the Tower of Babel. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/bruegel.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const antwerp=place(4.4,51.22,'Antwerp','Antwerpen'),rome=place(12.48,41.9,'Rome','Rom'),brussels=place(4.35,50.85,'Brussels','Brüssel'),babylon=place(44.42,32.54,'Babylon'),prague=place(14.42,50.09,'Prague','Prag'),vienna=place(16.37,48.21,'Vienna','Wien')
export const bruegel=story('bruegel',{
  work:'bruegel-the-tower-of-babel',outline,line:'#3a3026',
  artist:['Pieter Bruegel the Elder','Pieter Bruegel der Ältere'],title:['The Tower of Babel','Der Turmbau zu Babel'],
  parts:['ground','sky','town','sea','hill','tower','king'],primed:['#ebe1c8','#d8caa8'],under:[[44,36,28],[96,78,56],[158,134,100],[214,196,160]],
  details:{
    0:['Oil on oak, 114 by 155 centimetres and almost 4 centimetres thick. It hangs in the Kunsthistorisches Museum in Vienna.','Öl auf Eichenholz, 114 mal 155 Zentimeter und fast 4 Zentimeter dick. Das Bild hängt im Kunsthistorischen Museum in Wien.'],
    1:['The Bible does not say what the tower looked like. Most painters before Bruegel drew a slim, square one. His round giant became the tower everyone has in mind.','Die Bibel sagt nicht, wie der Turm aussah. Vor Bruegel malte man ihn meist schlank und eckig. Sein runder Riese wurde zu dem Turm, den heute jeder vor Augen hat.'],
    3:['The core of the tower is living rock. The builders cut it away and wall it in at once. So below they are still laying the first stones while above they are in the clouds.','Der Kern des Turms ist gewachsener Fels. Die Bauleute hauen ihn ab und ummauern ihn zugleich. Unten legen sie noch die ersten Steine, oben sind sie schon in den Wolken.'],
    4:['The big crane has a wheel in which men walk like hamsters. Such machines are known from real sites, for example from the cathedral of Antwerp.','Der große Kran hat ein Rad, in dem Männer laufen wie Hamster. Solche Maschinen gab es wirklich, etwa an der Kathedrale von Antwerpen.'],
    6:['In 1566 Jonghelinck pledged his pictures to the city of Antwerp as security for a friend’s debt of 16,000 guilders. Among them were sixteen works by Bruegel.','1566 verpfändete Jonghelinck seine Bilder der Stadt Antwerpen als Sicherheit für die Schuld eines Freundes von 16.000 Gulden. Darunter waren sechzehn Werke von Bruegel.']
  },
  chapters:[
    ['1552','room','ground',[antwerp,rome],
      ['He swallowed the Alps','Er verschluckte die Alpen'],
      ['Pieter Bruegel becomes a master in Antwerp in 1551 and soon travels to Italy. On the way home he draws the mountains. He swallowed the Alps and spat them out again on his panels, a biographer jokes.','Pieter Bruegel wird 1551 Meister in Antwerpen und reist bald nach Italien. Auf dem Heimweg zeichnet er die Berge. Er habe die Alpen verschluckt und auf seinen Tafeln wieder ausgespuckt, scherzt ein Biograf.'],
      ['An oak panel with a thin white ground.','Eine Eichentafel mit dünnem weißem Grund.'],['chalk'],{lines:[[antwerp.at,rome.at]],note:['The painter is his own drawing The Painter and the Buyer, about 1566. The buyer was left out, the easel added. Whether Bruegel drew himself is not known.','Der Maler stammt aus seiner Zeichnung Maler und Käufer, um 1566. Der Käufer fehlt hier, die Staffelei ist ergänzt. Ob Bruegel sich selbst gezeichnet hat, ist unbekannt.']}],
    ['1563',[.5,.5,1.1],'drawing',[babylon,antwerp],
      ['A tower up to heaven','Ein Turm bis zum Himmel'],
      ['The Bible tells how people in Babylon want to build up to heaven. God confuses their languages and they scatter. Antwerp at this time is itself a city where many languages are heard.','Die Bibel erzählt, wie die Menschen in Babylon bis zum Himmel bauen wollen. Gott verwirrt ihre Sprachen, und sie zerstreuen sich. Auch in Antwerpen hört man damals viele Sprachen.'],
      ['A fine drawing sets out every arch.','Eine feine Zeichnung legt jeden Bogen fest.'],['black'],{lines:[[babylon.at,antwerp.at]]}],
    ['1563',[.5,.4,1.1],'land',[antwerp],
      ['Babylon in Flanders','Babylon in Flandern'],
      ['The plain and the town look like home. On the right lies a harbour with rafts and big ships, for Antwerp lives from its port. Bricks, timber and stone arrive by water.','Ebene und Stadt sehen aus wie daheim. Rechts liegt ein Hafen mit Flößen und großen Schiffen, denn Antwerpen lebt von seinem Hafen. Ziegel, Holz und Stein kommen über das Wasser.'],
      ['From brown in front to green and blue far away.','Von Braun vorn über Grün zu Blau in der Ferne.'],['azurite','malachite','lead']],
    ['1563',[.55,.35,.8],'tower',[rome,antwerp],
      ['The Colosseum in the clouds','Das Kolosseum in den Wolken'],
      ['Arches over arches, as Bruegel saw them at the Colosseum in Rome. The ramp winds up like a screw, but the arches stand at right angles to the slope. So the whole tower leans. It can never be finished.','Bögen über Bögen, wie Bruegel sie am Kolosseum in Rom sah. Die Rampe windet sich wie eine Schraube, doch die Bögen stehen senkrecht zur Schräge. So neigt sich der ganze Turm. Er kann nie fertig werden.'],
      ['Pale stone outside, raw red brick inside.','Außen heller Stein, innen rohe rote Ziegel.'],['ochre','redochre','lead'],{lines:[[rome.at,antwerp.at]]}],
    ['1563',[.55,.55,.45],'workers',[antwerp],
      ['Cranes, ladders, washing','Kräne, Leitern, Wäsche'],
      ['Hundreds of tiny people work here. A crane with a treadwheel lifts a stone. Some have moved into the arches and cook. Bruegel knew building sites: a canal was being dug to Brussels.','Hunderte winziger Menschen arbeiten hier. Ein Kran mit Tretrad hebt einen Stein. Manche sind in die Bögen eingezogen und kochen. Bruegel kannte Baustellen: Damals grub man einen Kanal nach Brüssel.'],
      ['A single dab of the brush is a mason.','Ein einziger Tupfer ist ein Maurer.'],['umber','vermilion','lead']],
    ['1563',[.2,.82,.45],'king',[antwerp,babylon],
      ['The king visits the site','Der König besucht die Baustelle'],
      ['A king comes to see the work, and the stonemasons fall on their knees. He is thought to be Nimrod, the mighty hunter of the Bible. He does not notice that the tower is sinking.','Ein König besichtigt den Bau, und die Steinmetze fallen auf die Knie. Man hält ihn für Nimrod, den gewaltigen Jäger der Bibel. Dass der Turm schon einsinkt, merkt er nicht.'],
      ['On a stone block in front stand name and year.','Auf einem Steinblock vorn stehen Name und Jahr.'],['azurite','vermilion','tin']],
    ['1563','easel','last',[antwerp,brussels],
      ['A wedding and a merchant','Eine Hochzeit und ein Kaufmann'],
      ['In the same year Bruegel marries the daughter of his teacher and moves to Brussels. The Antwerp merchant Niclaes Jonghelinck owns the tower and more than a dozen of his pictures.','Im selben Jahr heiratet Bruegel die Tochter seines Lehrers und zieht nach Brüssel. Der Antwerpener Kaufmann Niclaes Jonghelinck besitzt den Turm und mehr als ein Dutzend seiner Bilder.'],
      ['A cloud is drawn across the top, for the tower is that high.','Eine Wolke zieht vor die Spitze, so hoch ist der Turm.'],['lead'],{lines:[[antwerp.at,brussels.at]]}],
    ['1569','room','rest',[brussels,prague,vienna],
      ['Into the Emperor’s hands','In die Hände des Kaisers'],
      ['Bruegel dies in Brussels in 1569, still quite young. His sons Pieter and Jan become painters too. Emperor Rudolf II in Prague collects his works. So the greatest treasure of Bruegels hangs in Vienna.','Bruegel stirbt 1569 in Brüssel, noch recht jung. Auch seine Söhne Pieter und Jan werden Maler. Kaiser Rudolf II. in Prag sammelt seine Werke. So hängt der größte Schatz an Bruegels in Wien.'],
      ['A second, smaller Tower of Babel is in Rotterdam.','Ein zweiter, kleinerer Turmbau ist in Rotterdam.'],[],{lines:[[brussels.at,prague.at],[prague.at,vienna.at]],note:guessed}]
  ],
  layers:{land:work(.03,'ground','sky','town','sea'),tower:work(.013,'tower'),workers:work(.02,'hill'),king:work(.008,'king')}
})
