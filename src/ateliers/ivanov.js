// Alexander Ivanov paints the Appearance of Christ before the People. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/ivanov.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const petersburg=place(30.32,59.94,'Saint Petersburg','Sankt Petersburg'),dresden=place(13.74,51.05,'Dresden'),rome=place(12.48,41.9,'Rome','Rom'),jordan=place(35.55,31.84,'River Jordan','Jordan'),marsh=place(13.1,41.45,'Pontine Marshes','Pontinische Sümpfe'),moscow=place(37.62,55.74,'Moscow','Moskau')
export const ivanov=story('ivanov',{
  work:'ivanov-the-appearance-of-christ-before-the-people',outline,line:'#4a3a28',
  artist:['Alexander Ivanov','Alexander Iwanow'],title:['The Appearance of Christ before the People','Christus erscheint dem Volk'],
  parts:['ground','far','hill','trees','bank','john','apostles','people','right','bathers','christ'],primed:['#d6c8ac','#c2b292'],under:[[46,34,24],[98,78,54],[158,134,98],[218,200,164]],
  details:{
    0:['Oil on canvas, 5.40 by 7.50 metres. It hangs in the Tretyakov Gallery in Moscow, in a hall of its own.','Öl auf Leinwand, 5,40 mal 7,50 Meter. Das Bild hängt in der Tretjakow-Galerie in Moskau, in einem eigenen Saal.'],
    1:['In Rome he was close to the Nazarenes round Friedrich Overbeck, German painters who wanted to be as devout as the old masters. Their aim of a picture that converts people became his own.','In Rom stand er den Nazarenern um Friedrich Overbeck nahe, deutschen Malern, die fromm sein wollten wie die alten Meister. Ihr Ziel, mit einem Bild zu bekehren, wurde auch seines.'],
    2:['A second, smaller version of 1.72 by 2.47 metres is in the Russian Museum in Saint Petersburg. He tried out the colours on it.','Eine zweite, kleinere Fassung von 1,72 mal 2,47 Metern ist im Russischen Museum in Sankt Petersburg. An ihr probierte er die Farben aus.'],
    4:['The grey old man at the left edge wears white in the picture, but his reflection in the water is red. Ivanov changed the robe and left the water as it was.','Der Alte am linken Rand trägt im Bild Weiß, doch sein Spiegelbild im Wasser ist rot. Ivanov änderte das Tuch und ließ das Wasser, wie es war.'],
    7:['In 2006 a single study for the head of the slave was sold in Finland for 1.8 million dollars. So much for one step on the way to the picture.','2006 wurde eine einzelne Studie zum Kopf des Sklaven in Finnland für 1,8 Millionen Dollar verkauft. So viel für einen Schritt auf dem Weg zum Bild.']
  },
  chapters:[
    ['1806','room','ground',[petersburg,dresden,rome],
      ['Sent abroad to learn','Zum Lernen ins Ausland'],
      ['Alexander Ivanov is born in Saint Petersburg in 1806, the son of a professor of painting. At eleven he enters the Academy. In 1830 a society for the arts sends him abroad, and by way of Dresden he comes to Rome.','Alexander Iwanow wird 1806 in Sankt Petersburg geboren, als Sohn eines Professors für Malerei. Mit elf kommt er an die Akademie. 1830 schickt ihn ein Kunstverein ins Ausland, und über Dresden kommt er nach Rom.'],
      ['A canvas of 5.40 by 7.50 metres. It fills the whole room.','Eine Leinwand von 5,40 mal 7,50 Metern. Sie füllt den ganzen Raum.'],['lead','ochre'],
      {lines:[[petersburg.at,dresden.at],[dresden.at,rome.at]],note:['The studio is a picture of Ivanov’s own studio in Rome from the 1830s. The painting on the easel was exchanged.','Das Atelier ist ein Bild von Iwanows eigenem Atelier in Rom aus den 1830er Jahren. Das Gemälde auf der Staffelei wurde ausgetauscht.']}],
    ['1837',[.5,.5,1.02],'drawing',[rome,jordan],
      ['The one picture','Das eine Bild'],
      ['He looks for the greatest moment in history and finds it in the Gospel of John. The Baptist sees Jesus coming and says: Behold the Lamb of God. In 1837 he begins the large canvas and moves to a bigger studio the year after.','Er sucht den größten Augenblick der Geschichte und findet ihn im Johannesevangelium. Der Täufer sieht Jesus kommen und sagt: Seht, das Lamm Gottes. 1837 beginnt er die große Leinwand und zieht im Jahr darauf in ein größeres Atelier.'],
      ['Every group is planned to the last hand.','Jede Gruppe ist bis zur letzten Hand geplant.'],['coal']],
    ['c. 1840',[.5,.35,.95],'land',[rome,marsh],
      ['Outdoors with the paintbox','Mit dem Malkasten ins Freie'],
      ['He may not travel to the Jordan. So he studies trees, stones and water in the open air around Rome, down to the Pontine Marshes. These studies are as fresh as those of the Impressionists thirty years later.','An den Jordan darf er nicht reisen. Also studiert er Bäume, Steine und Wasser unter freiem Himmel rund um Rom, bis zu den Pontinischen Sümpfen. Diese Studien sind so frisch wie die der Impressionisten dreißig Jahre später.'],
      ['Blue distance, then the old tree leaf by leaf.','Blaue Ferne, dann der alte Baum, Blatt für Blatt.'],['ultramarine','green','ochre'],{lines:[[rome.at,marsh.at]]}],
    ['c. 1845',[.3,.62,.55],'john',[rome],
      ['The voice in the desert','Der Rufer in der Wüste'],
      ['In his camel skin John the Baptist lifts his arms towards the one who comes. Behind him stand the young apostles. For the heads Ivanov studies ancient statues and living faces and joins them into one.','In seinem Kamelfell hebt Johannes der Täufer die Arme dem entgegen, der kommt. Hinter ihm stehen die jungen Apostel. Für die Köpfe studiert Iwanow antike Statuen und lebende Gesichter und verschmilzt sie.'],
      ['The Baptist is the tallest figure and stands in the middle.','Der Täufer ist die größte Gestalt und steht fast in der Mitte.'],['ochre','earths','lead']],
    ['c. 1850',[.78,.6,.5],'people',[rome],
      ['Gogol among the crowd','Gogol in der Menge'],
      ['The writer Nikolai Gogol often visits him and believes in the picture. In the crowd, the figure nearest to Christ bears his features. Ivanov himself sits below the Baptist, as a wanderer with a staff.','Der Dichter Nikolai Gogol besucht ihn oft und glaubt an das Bild. In der Menge trägt die Gestalt, die Christus am nächsten steht, seine Züge. Iwanow selbst sitzt unter dem Täufer, als Wanderer mit Stab.'],
      ['Doubt, fear, hope: each face answers in its own way.','Zweifel, Angst, Hoffnung: Jedes Gesicht antwortet auf seine Weise.'],['vermilion','ultramarine','lead']],
    ['c. 1855',[.35,.78,.65],'bathers',[rome],
      ['The slave smiles','Der Sklave lächelt'],
      ['In front people dry and dress themselves after baptism. A slave with a rope round his neck lifts his face, and through all his suffering joy breaks out for the first time.','Vorn trocknen sich Menschen nach der Taufe ab und ziehen sich an. Ein Sklave mit einem Strick um den Hals hebt das Gesicht, und durch alles Leid bricht zum ersten Mal Freude.'],
      ['Water, skin and white cloth in full sun.','Wasser, Haut und weißes Tuch in voller Sonne.'],['lead','earths','azurite']],
    ['1857',[.66,.36,.3],'christ',[rome,petersburg],
      ['The smallest figure','Die kleinste Gestalt'],
      ['Christ comes quite alone, far away, and yet every line leads to him. After twenty years and hundreds of studies Ivanov lays down his brush. In May 1858 the canvas reaches Saint Petersburg.','Christus kommt ganz allein, weit entfernt, und doch führt jede Linie zu ihm. Nach zwanzig Jahren und Hunderten Studien legt Iwanow den Pinsel weg. Im Mai 1858 ist die Leinwand in Sankt Petersburg.'],
      ['He stands before the blue mountains, where nothing disturbs the eye.','Er steht vor den blauen Bergen, wo nichts das Auge stört.'],['lead','ultramarine'],{lines:[[rome.at,petersburg.at]]}],
    ['1858','easel','last',[petersburg,moscow],
      ['Too late by a few hours','Um wenige Stunden zu spät'],
      ['The city looks at the picture and shrugs. A few weeks later Ivanov dies of cholera. Only hours after his funeral the message comes that the Tsar buys it for 15,000 roubles. It hangs in the Tretyakov Gallery in Moscow.','Die Stadt sieht das Bild und zuckt die Schultern. Wenige Wochen später stirbt Iwanow an der Cholera. Erst Stunden nach dem Begräbnis kommt die Nachricht, dass der Zar es für 15 000 Rubel kauft. Es hängt in der Tretjakow-Galerie in Moskau.'],
      ['Around 400 studies for it are kept in Moscow and Saint Petersburg.','Rund 400 Studien dazu liegen in Moskau und Sankt Petersburg.'],[],{lines:[[petersburg.at,moscow.at]],note:guessed}]
  ],
  layers:{land:work(.026,'ground','far','hill','trees'),john:work(.013,'john','apostles'),people:work(.012,'people','right'),bathers:work(.014,'bank','bathers'),christ:work(.006,'christ')}
})
