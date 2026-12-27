// David paints Napoleon Crossing the Alps. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/david.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const paris=place(2.35,48.86,'Paris'),summit=place(7.17,45.87,'Great St Bernard','Großer St. Bernhard'),marengo=place(8.67,44.88,'Marengo'),madrid=place(-3.7,40.42,'Madrid'),newyork=place(-74.71,40.15,'Bordentown'),malmaison=place(2.17,48.87,'Malmaison'),brussels=place(4.35,50.85,'Brussels','Brüssel')
export const david=story('david',{
  work:'david-napoleon-crossing-the-alps',outline,line:'#3c3026',
  artist:['Jacques-Louis David','Jacques-Louis David'],title:['Napoleon Crossing the Alps','Bonaparte beim Überqueren der Alpen'],
  parts:['ground','sky','rocks','horse','mane','cape','man'],primed:['#e8dec4','#d4c6a4'],under:[[40,36,32],[92,82,68],[152,136,112],[214,200,172]],
  details:{
    0:['Oil on canvas, about 2.60 by 2.21 metres. This first version hangs in the Château de Malmaison near Paris.','Öl auf Leinwand, etwa 2,60 mal 2,21 Meter. Diese erste Fassung hängt im Schloss Malmaison bei Paris.'],
    1:['The army marched for days through snow and rested at the hospice on the pass. The monks served bread, cheese and wine. The bill was settled only much later.','Die Armee zog tagelang durch den Schnee und rastete im Hospiz auf dem Pass. Die Mönche reichten Brot, Käse und Wein. Bezahlt wurde die Rechnung erst viel später.'],
    3:['Around 1850 Paul Delaroche painted the crossing as it was: a tired man in a grey coat on a mule, led by a guide. His picture is in the Louvre and in Liverpool.','Um 1850 malte Paul Delaroche den Übergang, wie er war: ein müder Mann im grauen Mantel auf einem Maultier, von einem Führer geleitet. Das Bild gibt es im Louvre und in Liverpool.'],
    5:['In the five versions the cloak changes from yellow to red and the horse from piebald to white and brown. The harness is different each time as well.','In den fünf Fassungen wechselt der Umhang von Gelb zu Rot und das Pferd von Schecke zu Weiß und Braun. Auch das Zaumzeug ist jedes Mal anders.'],
    7:['The version now in Berlin hung in Saint-Cloud. In 1814 Prussian soldiers under Blücher took it, and he gave it to his king.','Die Fassung in Berlin hing einst in Saint-Cloud. 1814 nahmen sie preußische Soldaten unter Blücher mit, und er schenkte sie seinem König.']
  },
  chapters:[
    ['1794','room','ground',[paris],
      ['From the guillotine to Bonaparte','Von der Guillotine zu Bonaparte'],
      ['Jacques-Louis David is the painter of the Revolution. He votes for the death of the King and is a friend of Robespierre. After Robespierre’s fall he sits in prison. Then he meets the young General Bonaparte: here is my hero.','Jacques-Louis David ist der Maler der Revolution. Er stimmt für den Tod des Königs und ist ein Freund Robespierres. Nach dessen Sturz sitzt er im Gefängnis. Dann begegnet er dem jungen General Bonaparte: Das ist mein Held.'],
      ['A white, smooth ground for clear colours.','Ein weißer, glatter Grund für klare Farben.'],['lead'],{note:['The painter is his own self-portrait of 1794, painted in prison. The easel was added.','Der Maler ist sein eigenes Selbstbildnis von 1794, im Gefängnis gemalt. Die Staffelei ist ergänzt.']}],
    ['1800',[.5,.5,1.05],'drawing',[summit,marengo],
      ['An army in the snow','Eine Armee im Schnee'],
      ['In May 1800 Bonaparte leads 40,000 men over the Great St Bernard, a pass 2,469 metres high. The guns are pulled in hollow tree trunks. On 14 June he beats the Austrians at Marengo.','Im Mai 1800 führt Bonaparte 40.000 Mann über den Großen St. Bernhard, einen Pass von 2.469 Metern Höhe. Die Kanonen zieht man in ausgehöhlten Baumstämmen. Am 14. Juni schlägt er die Österreicher bei Marengo.'],
      ['The whole picture climbs along one slanting line.','Das ganze Bild steigt an einer einzigen Schräge empor.'],['black'],{lines:[[summit.at,marengo.at]]}],
    ['1801',[.5,.55,1.05],'mountain',[summit,madrid],
      ['Beside Hannibal and Charlemagne','Neben Hannibal und Karl dem Großen'],
      ['King Charles IV of Spain orders the picture for his palace. In the rock stand three names: Bonaparte, Hannibal and Karolus Magnus. All three crossed the Alps with an army.','König Karl IV. von Spanien bestellt das Bild für seinen Palast. Im Fels stehen drei Namen: Bonaparte, Hannibal und Karolus Magnus. Alle drei zogen mit einem Heer über die Alpen.'],
      ['Cold grey rock, and small soldiers dragging a gun.','Kalter grauer Fels und kleine Soldaten, die ein Geschütz ziehen.'],['prussian','ochre','lead']],
    ['1801',[.42,.45,.85],'horse',[paris,summit],
      ['Calm on a fiery horse','Ruhig auf feurigem Pferd'],
      ['So he wants to be painted. In truth he followed his troops on a mule, led by a mountain guide, in a plain grey coat and in good weather.','So will er gemalt werden. In Wahrheit folgte er seinen Truppen auf einem Maultier, geführt von einem Bergbauern, im schlichten grauen Mantel und bei gutem Wetter.'],
      ['The mane blows forward, for the storm comes from behind.','Die Mähne weht nach vorn, denn der Sturm kommt von hinten.'],['lead','black','umber']],
    ['1801',[.6,.3,.55],'rider',[paris],
      ['A son on a ladder','Ein Sohn auf der Leiter'],
      ['Bonaparte refuses to sit. Nobody asks whether portraits of great men are like them, he says, it is enough that their genius lives in them. So David’s son climbs a ladder in the uniform of Marengo.','Bonaparte will nicht Modell sitzen. Niemand frage, ob Bildnisse großer Männer ähnlich sind, sagt er, es genüge, wenn ihr Geist darin lebe. So steigt Davids Sohn in der Uniform von Marengo auf eine Leiter.'],
      ['Dark blue, white and gold.','Dunkelblau, Weiß und Gold.'],['prussian','lead','tin']],
    ['1801',[.58,.24,.55],'cape',[paris,madrid],
      ['A cloak like a flag','Ein Mantel wie eine Fahne'],
      ['The golden cloak swells in the wind, and the hand points to the summit. In four months the picture is finished. Bonaparte likes it so much that he orders three more.','Der goldene Mantel bläht sich im Wind, und die Hand weist zum Gipfel. In vier Monaten ist das Bild fertig. Bonaparte gefällt es so sehr, dass er drei weitere bestellt.'],
      ['Ochre and yellow, with brown in the deep folds.','Ocker und Gelb, mit Braun in den tiefen Falten.'],['ochre','tin','umber']],
    ['1816','easel','last',[paris,brussels],
      ['Exile with the Emperor','Verbannt wie der Kaiser'],
      ['David becomes first painter of the Emperor. When Napoleon falls and the kings come back, he must leave France. He goes to Brussels and dies there in 1825. His body may not return.','David wird erster Maler des Kaisers. Als Napoleon stürzt und die Könige zurückkehren, muss er Frankreich verlassen. Er geht nach Brüssel und stirbt dort 1825. Auch sein Leichnam darf nicht heim.'],
      ['He signs on the strap across the horse’s chest.','Er signiert auf dem Brustriemen des Pferdes.'],['black'],{lines:[[paris.at,brussels.at]]}],
    ['1949','room','rest',[madrid,newyork,malmaison],
      ['Over the ocean and back','Über den Ozean und zurück'],
      ['This first version goes to Madrid. Napoleon’s brother Joseph, for a time King of Spain, takes it with him to America. In 1949 a descendant leaves it to the museum of Malmaison near Paris.','Diese erste Fassung geht nach Madrid. Napoleons Bruder Joseph, eine Zeit lang König von Spanien, nimmt sie mit nach Amerika. 1949 vermacht eine Nachfahrin sie dem Museum Malmaison bei Paris.'],
      ['Four more versions hang in Berlin, Vienna and Versailles.','Vier weitere Fassungen hängen in Berlin, Wien und Versailles.'],[],{lines:[[madrid.at,newyork.at],[newyork.at,malmaison.at]],note:guessed}]
  ],
  layers:{mountain:work(.032,'ground','sky','rocks'),horse:work(.018,'horse','mane'),rider:work(.012,'man'),cape:work(.014,'cape')}
})
