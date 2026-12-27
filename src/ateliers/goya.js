// Francisco de Goya paints The Third of May 1808. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/goya.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const fuendetodos=place(-.96,41.35,'Fuendetodos'),madrid=place(-3.7,40.42,'Madrid'),cadiz=place(-6.29,36.53,'Cádiz'),bordeaux=place(-.58,44.84,'Bordeaux'),benicarlo=place(.43,40.42,'Benicarló'),geneva=place(6.14,46.2,'Geneva','Genf')
export const goya=story('goya',{
  work:'goya-the-third-of-may-1808',outline,line:'#e2d6bc',
  artist:['Francisco de Goya','Francisco de Goya'],title:['The Third of May 1808','Der 3. Mai 1808'],
  parts:['ground','hill','city','floor','crowd','dead','soldiers','martyr','lantern'],primed:['#8a5f42','#6e4831'],under:[[26,20,16],[62,45,32],[122,94,64],[204,180,134]],
  details:{
    0:['Oil on canvas, 2.68 by 3.47 metres. It hangs in the Prado in Madrid beside its companion, the 2nd of May.','Öl auf Leinwand, 2,68 mal 3,47 Meter. Das Bild hängt im Prado in Madrid neben seinem Gegenstück, dem 2. Mai.'],
    1:['The place is the hill of Príncipe Pío. The dead lay there for days, until monks buried 43 of them. Their little cemetery near the river still exists.','Der Ort ist der Hügel Príncipe Pío. Die Toten lagen dort tagelang, bis Mönche 43 von ihnen begruben. Ihr kleiner Friedhof am Fluss besteht noch.'],
    3:['At the same time Goya made more than eighty etchings, the Disasters of War. He never dared to publish them. They came out in 1863, 35 years after his death.','Zur selben Zeit schuf Goya mehr als achtzig Radierungen, die Schrecken des Krieges. Er wagte nie, sie herauszugeben. Sie erschienen erst 1863, 35 Jahre nach seinem Tod.'],
    6:['Goya had stayed at court under the French king and had even painted a medallion for him. After the war he had to answer for it before a commission, which cleared him.','Goya war unter dem französischen König am Hof geblieben und hatte sogar ein Medaillon für ihn gemalt. Nach dem Krieg musste er sich dafür verantworten und wurde freigesprochen.'],
    7:['Until 2008 the missing pieces at the left edge were simply filled with a red-brown tone, as a memory of the war. Then they were painted in after old photographs.','Bis 2008 waren die Fehlstellen am linken Rand nur rotbraun gefüllt, als Erinnerung an den Krieg. Dann ergänzte man sie nach alten Fotografien.']
  },
  chapters:[
    ['1746','room','ground',[fuendetodos,madrid],
      ['From Aragon to the king’s court','Aus Aragón an den Hof des Königs'],
      ['Francisco de Goya is born in Fuendetodos in 1746 and rises to be first painter of the Spanish king. An illness in 1793 leaves him deaf. From then on his pictures grow darker.','Francisco de Goya wird 1746 in Fuendetodos geboren und steigt zum Ersten Maler des spanischen Königs auf. Eine Krankheit macht ihn 1793 taub. Seitdem werden seine Bilder dunkler.'],
      ['Reddish earth covers the canvas.','Rötliche Erde bedeckt die Leinwand.'],['redochre'],
      {lines:[[fuendetodos.at,madrid.at]],note:['The studio is his own Self-Portrait in the Studio, about 1790 to 1795. Its canvas is widened and shows our picture. The hat held candles for work at night.','Das Atelier ist sein eigenes Selbstbildnis im Atelier, um 1790 bis 1795. Die Leinwand ist verbreitert und zeigt unser Bild. Der Hut trug Kerzen für die Arbeit bei Nacht.']}],
    ['1808',[.5,.5,1.02],'drawing',[madrid],
      ['An uprising and its revenge','Ein Aufstand und seine Vergeltung'],
      ['On 2 May 1808 the people of Madrid rise against Napoleon’s troops. During the night and the next morning the French shoot hundreds of prisoners. Goya lives in the city. Whether he saw it is not known.','Am 2. Mai 1808 erhebt sich das Volk von Madrid gegen Napoleons Truppen. In der Nacht und am Morgen darauf erschießen die Franzosen Hunderte Gefangene. Goya lebt in der Stadt. Ob er es sah, ist unbekannt.'],
      ['The rifles form one straight line towards the victims.','Die Gewehre bilden eine gerade Linie auf die Opfer zu.'],['lead']],
    ['1814',[.6,.25,.85],'night',[madrid,cadiz],
      ['A commission after the war','Ein Auftrag nach dem Krieg'],
      ['In February 1814 the regency orders pictures of the glorious deeds against the tyrant of Europe. Goya gets 1,500 reales a month and his materials. He begins with the black sky.','Im Februar 1814 bestellt die Regentschaft Bilder der glorreichen Taten gegen den Tyrannen Europas. Goya erhält 1500 Reales im Monat und das Material. Er beginnt mit dem schwarzen Himmel.'],
      ['No star and no moon. The towers behind can hardly be made out.','Kein Stern, kein Mond. Die Türme dahinter sind kaum zu erkennen.'],['black','umber']],
    ['1814',[.77,.62,.52],'soldiers',[madrid],
      ['A wall of backs','Eine Mauer aus Rücken'],
      ['The firing squad has no faces. Coats, sabres and knapsacks stand in step like one machine. Never before had a painter shown war so coldly from behind.','Das Erschießungskommando hat keine Gesichter. Mäntel, Säbel und Tornister stehen im Gleichschritt wie eine Maschine. So kalt, von hinten, hatte noch kein Maler den Krieg gezeigt.'],
      ['Grey and brown, with a single light along each barrel.','Grau und Braun, mit einem einzigen Licht auf jedem Lauf.'],['black','ochre','lead']],
    ['1814',[.27,.65,.55],'crowd',[madrid],
      ['Those who wait','Die Wartenden'],
      ['A long line of prisoners climbs the hill. Some cover their eyes, a monk folds his hands. In front lie the ones who were shot before, in their blood.','Ein langer Zug von Gefangenen steigt den Hügel herauf. Manche halten sich die Augen zu, ein Mönch faltet die Hände. Vorn liegen die, die zuvor erschossen wurden, in ihrem Blut.'],
      ['The blood is wiped on with a dry brush, thick and scratched.','Das Blut ist mit trockenem Pinsel aufgerieben, dick und zerkratzt.'],['lake','vermilion','earths']],
    ['1814',[.33,.56,.36],'martyr',[madrid],
      ['The man in the white shirt','Der Mann im weißen Hemd'],
      ['He kneels, and yet he is the tallest of all. His arms are stretched out as on a cross, and his right palm shows a mark like the wound of Christ. He is no hero of rank but a man of the street.','Er kniet und ist doch der Größte von allen. Die Arme sind ausgebreitet wie am Kreuz, und seine rechte Handfläche trägt ein Mal wie die Wunde Christi. Er ist kein Held von Rang, sondern ein Mann von der Straße.'],
      ['The brightest white of the whole picture, set in a few strokes.','Das hellste Weiß des ganzen Bildes, in wenigen Strichen gesetzt.'],['lead','tin']],
    ['1814','easel','lantern',[madrid,bordeaux],
      ['A lantern on the ground','Eine Laterne am Boden'],
      ['All light comes from one square lantern. The king seems to have had little use for such a picture, and it went into the stores. In 1824 Goya leaves for France, where he dies in Bordeaux in 1828.','Alles Licht kommt aus einer einzigen eckigen Laterne. Der König konnte mit dem Bild wohl wenig anfangen, es kam ins Depot. 1824 geht Goya nach Frankreich, wo er 1828 in Bordeaux stirbt.'],
      ['Yellow and white, then the last touches everywhere.','Gelb und Weiß, dann die letzten Tupfer überall.'],['tin','lead'],{lines:[[madrid.at,bordeaux.at]]}],
    ['1938','room','rest',[madrid,benicarlo,geneva],
      ['A lorry in another war','Ein Lastwagen in einem anderen Krieg'],
      ['During the Civil War the Prado’s pictures are brought to safety. In March 1938 the lorry with Goya’s two canvases has an accident in Benicarló, and both are torn. The last traces were repaired in 2008.','Im Bürgerkrieg werden die Bilder des Prado in Sicherheit gebracht. Im März 1938 verunglückt der Lastwagen mit Goyas beiden Leinwänden in Benicarló, und beide reißen. Die letzten Spuren wurden 2008 behoben.'],
      ['Manet and Picasso both learned from this picture.','Manet und Picasso haben beide von diesem Bild gelernt.'],[],{lines:[[madrid.at,benicarlo.at],[benicarlo.at,geneva.at]],note:guessed}]
  ],
  layers:{night:work(.034,'ground','city','hill','floor'),soldiers:work(.02,'soldiers'),crowd:work(.018,'crowd','dead'),martyr:work(.012,'martyr'),
    lantern:[['lantern','soft',.014,.12],['lantern','fine',.007,.18],['all','final',.022,.7]]}
})
