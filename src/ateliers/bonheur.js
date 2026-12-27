// Rosa Bonheur paints the Horse Fair. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/bonheur.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const bordeaux=place(-.58,44.84,'Bordeaux'),paris=place(2.35,48.86,'Paris'),perche=place(.62,48.43,'Le Perche'),london=place(-.13,51.51,'London'),windsor=place(-.61,51.48,'Windsor'),by=place(2.79,48.4,'By'),york=place(-73.96,40.78,'New York')
export const bonheur=story('bonheur',{
  work:'bonheur-the-horse-fair',outline,line:'#3a2a1c',
  artist:['Rosa Bonheur','Rosa Bonheur'],title:['The Horse Fair','Der Pferdemarkt'],
  parts:['ground','trees','ground2','far','dark','bay','rear','grey','men'],primed:['#d8ccb4','#c6b898'],under:[[44,33,24],[96,76,54],[152,128,94],[212,192,156]],
  details:{
    0:['Oil on canvas, 2.45 by 5.07 metres. It hangs in the Metropolitan Museum in New York.','Öl auf Leinwand, 2,45 mal 5,07 Meter. Das Bild hängt im Metropolitan Museum in New York.'],
    1:['A doctor had to support the permit, and it was good for six months. One of 1857 still exists. The rule itself was lifted only in 2013.','Die Erlaubnis musste ein Arzt mittragen, und sie galt sechs Monate. Eine von 1857 ist noch erhalten. Die Vorschrift selbst wurde erst 2013 aufgehoben.'],
    3:['The Percherons pulled the omnibuses of Paris. Every coach needed several teams a day. The market was a kind of car dealer for the whole city.','Percherons zogen die Pferdebusse von Paris. Jeder Wagen brauchte am Tag mehrere Gespanne. Der Markt war so etwas wie ein Autohändler für die ganze Stadt.'],
    6:['For the engraver she painted a smaller version, 1.20 metres high. It hangs in the National Gallery in London. The dealer Ernest Gambart made the picture famous with prints.','Für den Kupferstecher malte sie eine kleinere Fassung, 1,20 Meter hoch. Sie hängt in der National Gallery in London. Der Händler Ernest Gambart machte das Bild mit Drucken berühmt.'],
    7:['In 1889 Buffalo Bill came to Paris with his show. She drew his riders and bison and painted him on his white horse.','1889 kam Buffalo Bill mit seiner Schau nach Paris. Sie zeichnete seine Reiter und Bisons und malte ihn auf seinem Schimmel.']
  },
  chapters:[
    ['1822','room','ground',[bordeaux,paris],
      ['A girl who draws animals','Ein Mädchen, das Tiere zeichnet'],
      ['Rosa Bonheur is born in Bordeaux in 1822 and grows up in Paris. Her father, a painter, teaches her himself. She keeps birds, rabbits and even a sheep in the flat, so that she can draw them.','Rosa Bonheur wird 1822 in Bordeaux geboren und wächst in Paris auf. Ihr Vater ist Maler und unterrichtet sie selbst. In der Wohnung hält sie Vögel, Kaninchen und sogar ein Schaf, um sie zu zeichnen.'],
      ['The canvas is five metres wide. She needs a ladder.','Die Leinwand ist fünf Meter breit. Sie braucht eine Leiter.'],['lead','ochre'],
      {lines:[[bordeaux.at,paris.at]],note:['The studio is Rosa Bonheur in her Studio by Georges Achille-Fould, 1893. The picture on the easel was exchanged.','Das Atelier ist Rosa Bonheur in ihrem Atelier von Georges Achille-Fould, 1893. Das Bild auf der Staffelei wurde ausgetauscht.']}],
    ['1852',[.5,.5,1.02],'drawing',[paris],
      ['In trousers, with a permit','In Hosen, mit Genehmigung'],
      ['For a year and a half she goes twice a week to the horse market on the Boulevard de l’Hôpital. She wears men’s clothes, so that nobody stares. For that a woman in Paris needs leave from the police.','Anderthalb Jahre lang geht sie zweimal in der Woche auf den Pferdemarkt am Boulevard de l’Hôpital. Sie trägt Männerkleidung, damit niemand starrt. Dafür braucht eine Frau in Paris eine Erlaubnis der Polizei.'],
      ['Hundreds of studies become one great circle of horses.','Aus Hunderten Studien wird ein großer Kreis von Pferden.'],['coal']],
    ['1852',[.65,.35,.75],'air',[paris],
      ['Dust under the trees','Staub unter den Bäumen'],
      ['The market lies between rows of trees. On the left one can see the dome of the Salpêtrière, the hospital that stands there to this day. Buyers wait on the slope at the right.','Der Markt liegt zwischen Baumreihen. Links erkennt man die Kuppel der Salpêtrière, des Krankenhauses, das bis heute dort steht. Rechts am Hang warten die Käufer.'],
      ['Broad, bold strokes for sky and leaves.','Breite, kräftige Striche für Himmel und Laub.'],['prussian','green','lead']],
    ['1853',[.56,.6,.5],'whites',[paris,perche],
      ['Horses from the Perche','Pferde aus dem Perche'],
      ['The heavy white horses are Percherons, bred to pull great loads. One rears up, and its groom hangs on with all his weight. She called the picture her Parthenon frieze.','Die schweren Schimmel sind Percherons, gezüchtet für große Lasten. Einer steigt, und sein Knecht hängt sich mit ganzem Gewicht daran. Sie nannte das Bild ihren Parthenonfries.'],
      ['The coats are painted much finer than the sky.','Das Fell malt sie viel feiner als den Himmel.'],['lead','black','ochre'],{lines:[[perche.at,paris.at]]}],
    ['1853',[.27,.62,.52],'browns',[paris],
      ['Muscles in motion','Muskeln in Bewegung'],
      ['She has studied bones and muscles in slaughterhouses. That is why each leg bears weight. Among the riders one figure looks out at us, and some believe it is the painter herself.','Knochen und Muskeln hat sie in Schlachthöfen studiert. Deshalb trägt hier jedes Bein Gewicht. Unter den Reitern blickt eine Gestalt zu uns heraus, und manche halten sie für die Malerin selbst.'],
      ['Brown on brown, with lights where the coat shines.','Braun auf Braun, mit Lichtern, wo das Fell glänzt.'],['umber','redochre','black']],
    ['1853',[.45,.85,.8],'dust',[paris],
      ['The noise can be seen','Den Lärm kann man sehen'],
      ['Hooves throw up sand, and dust swallows the legs. At the Salon of 1853 the crowd stands before the picture in wonder. No one had expected such power from a woman of 31.','Hufe werfen Sand auf, und Staub verschluckt die Beine. Im Salon von 1853 steht das Publikum staunend vor dem Bild. Solche Kraft hatte man einer Frau von 31 nicht zugetraut.'],
      ['Rough, dry strokes for the trampled ground.','Raue, trockene Striche für den zertrampelten Boden.'],['ochre','earths','lead']],
    ['1855','easel','last',[paris,london,windsor],
      ['A visit to the Queen','Ein Besuch bei der Königin'],
      ['She works on it once more in 1855, then a dealer shows it all over England. Queen Victoria has it brought to Windsor to see it. In 1865 Rosa Bonheur is the first woman artist to receive the Legion of Honour.','1855 überarbeitet sie es noch einmal, dann zeigt es ein Händler in ganz England. Königin Victoria lässt es nach Windsor bringen. 1865 erhält Rosa Bonheur als erste Künstlerin die Ehrenlegion.'],
      ['The date on the canvas got an extra 5.','Die Jahreszahl auf der Leinwand bekam eine zusätzliche 5.'],['lead'],{lines:[[paris.at,london.at],[london.at,windsor.at]]}],
    ['1887','room','rest',[paris,by,york],
      ['Lions at the castle','Löwen am Schloss'],
      ['With her companion Nathalie Micas she lives in the château of By, among deer and lions. In 1887 Cornelius Vanderbilt gives the Horse Fair to the Metropolitan Museum in New York. She dies in 1899.','Mit ihrer Gefährtin Nathalie Micas lebt sie im Schloss By, zwischen Hirschen und Löwen. 1887 schenkt Cornelius Vanderbilt den Pferdemarkt dem Metropolitan Museum in New York. 1899 stirbt sie.'],
      ['Genius has no gender, said the Empress who brought her the cross.','Genie hat kein Geschlecht, sagte die Kaiserin, die ihr das Kreuz brachte.'],[],{lines:[[by.at,york.at]],note:guessed}]
  ],
  layers:{air:work(.026,'ground','trees'),whites:work(.014,'rear','grey'),browns:work(.013,'dark','bay','men'),dust:work(.018,'ground2','far')}
})
