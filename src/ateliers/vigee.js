// Élisabeth Vigée Le Brun paints Marie Antoinette with a Rose. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/vigee.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const paris=place(2.35,48.86,'Paris'),versailles=place(2.12,48.8,'Versailles'),lyon=place(4.83,45.76,'Lyon'),rome=place(12.48,41.9,'Rome','Rom'),vienna=place(16.37,48.21,'Vienna','Wien'),petersburg=place(30.32,59.94,'Saint Petersburg','Sankt Petersburg')
export const vigee=story('vigee',{
  work:'vigee-marie-antoinette-with-a-rose',outline,line:'#4a382a',
  artist:['Élisabeth Vigée Le Brun','Élisabeth Vigée Le Brun'],title:['Marie Antoinette with a Rose','Marie Antoinette mit der Rose'],
  parts:['ground','sky','leaves','dress','lace','skin','hair','hat','roses'],primed:['#d9ccb6','#c6b69c'],under:[[50,38,28],[104,84,62],[160,136,106],[220,202,174]],
  details:{
    0:['Oil on canvas, a little over one metre high. This version hangs in the Palace of Versailles.','Öl auf Leinwand, gut einen Meter hoch. Diese Fassung hängt im Schloss Versailles.'],
    1:['The dress was called chemise à la reine and soon everybody wore it. The more cotton Europe wanted, the more enslaved people had to pick it overseas.','Das Kleid hieß Chemise à la reine, und bald trugen es alle. Je mehr Baumwolle Europa wollte, desto mehr Versklavte mussten sie in Übersee pflücken.'],
    3:['Around her neck lie two rows of pearls, a jewel of queens. In 2018 a pearl pendant of hers was sold in Geneva for 36 million dollars.','Um den Hals liegen zwei Reihen Perlen, ein Schmuck der Königinnen. 2018 wurde ein Perlenanhänger aus ihrem Besitz in Genf für 36 Millionen Dollar versteigert.'],
    4:['The painter disliked powder and stiff hair. She asked her sitters to wear their hair loose and draped shawls round them. A whole fashion grew out of it.','Die Malerin mochte weder Puder noch steife Frisuren. Sie bat die Damen, das Haar offen zu tragen, und legte ihnen Tücher um. Daraus wurde eine Mode.'],
    6:['On the same day as she, on 31 May 1783, Adélaïde Labille-Guiard was admitted. With that the four places the Academy allowed to women were full.','Am selben Tag, dem 31. Mai 1783, wurde auch Adélaïde Labille-Guiard aufgenommen. Damit waren die vier Plätze besetzt, die die Akademie Frauen zugestand.']
  },
  chapters:[
    ['1755','room','ground',[paris],
      ['The painter’s daughter','Die Tochter des Malers'],
      ['Élisabeth Vigée is born in Paris in 1755. Her father paints pastels and dies when she is twelve. As a young girl she already earns money for the family with portraits.','Élisabeth Vigée wird 1755 in Paris geboren. Ihr Vater malt Pastelle und stirbt, als sie zwölf ist. Schon als junges Mädchen verdient sie mit Bildnissen Geld für die Familie.'],
      ['The canvas is primed in a warm, light tone.','Die Leinwand ist in einem warmen, hellen Ton grundiert.'],['lead','ochre'],
      {note:['The studio is her own self-portrait of 1790 for the Uffizi in Florence. The canvas is widened and shows our picture.','Das Atelier ist ihr eigenes Selbstbildnis von 1790 für die Uffizien in Florenz. Die Leinwand ist verbreitert und zeigt unser Bild.']}],
    ['1783',[.5,.5,1.15],'drawing',[paris,versailles],
      ['A scandal in muslin','Ein Skandal in Musselin'],
      ['The Queen is of her own age and likes to sit for her. In 1783 she shows her at the Salon in a white muslin dress and a straw hat. People are outraged: a queen in her underclothes. The picture must go.','Die Königin ist so alt wie sie und sitzt ihr gern Modell. 1783 zeigt sie sie im Salon in weißem Musselin und Strohhut. Die Leute sind empört: eine Königin im Unterkleid. Das Bild muss weg.'],
      ['The new version keeps the pose. Only the clothes change.','Die neue Fassung behält die Haltung. Nur die Kleidung ändert sich.'],['chalk']],
    ['1783',[.5,.4,1.05],'garden',[versailles],
      ['A garden at dusk','Ein Garten am Abend'],
      ['The Queen now stands outdoors under dark trees, perhaps as in her garden at Trianon. It is said that everything was finished in about a month.','Die Königin steht nun im Freien unter dunklen Bäumen, vielleicht wie in ihrem Garten am Trianon. In etwa einem Monat soll alles fertig gewesen sein.'],
      ['Dark leaves let skin and silk shine later.','Dunkles Laub lässt später Haut und Seide leuchten.'],['prussian','green','umber']],
    ['1783',[.4,.75,.75],'dress',[versailles,lyon],
      ['Silk for the nation','Seide für die Nation'],
      ['Muslin came from abroad, and the silk weavers of Lyon complained. So she now wears blue-grey French silk with lace and ribbons. The dress is a piece of politics.','Musselin kam aus dem Ausland, und die Seidenweber von Lyon klagten. Nun trägt sie blaugraue französische Seide mit Spitze und Bändern. Das Kleid ist ein Stück Politik.'],
      ['Lace is made of dry white touches over the finished silk.','Spitze entsteht aus trockenen weißen Tupfern über der fertigen Seide.'],['prussian','lead','black'],{lines:[[lyon.at,versailles.at]]}],
    ['1783',[.45,.24,.5],'head',[versailles],
      ['The most brilliant skin','Die strahlendste Haut'],
      ['In her memoirs the painter says the Queen’s skin was so clear that it took no shadow, and she never found the colours for it. She makes the heavy Habsburg lower lip a little softer.','In ihren Erinnerungen schreibt die Malerin, die Haut der Königin sei so klar gewesen, dass sie keinen Schatten annahm, und die Farben dafür habe sie nie gefunden. Die schwere Habsburger Unterlippe macht sie etwas weicher.'],
      ['Thin glazes of red over white, as she had seen in Rubens.','Dünne rote Lasuren über Weiß, wie sie es bei Rubens gesehen hatte.'],['lead','vermilion','lake']],
    ['1783',[.78,.6,.5],'rose',[versailles],
      ['The Queen’s flower','Die Blume der Königin'],
      ['In her hand she holds a pink cabbage rose, her favourite flower, open to the full. It was already there in the picture that caused the scandal.','In der Hand hält sie eine rosa Zentifolie, ihre Lieblingsblume, voll erblüht. Sie war schon auf dem Bild, das den Skandal auslöste.'],
      ['Petal by petal, from the dark heart outwards.','Blatt für Blatt, vom dunklen Herzen nach außen.'],['lake','lead','green']],
    ['1783','easel','last',[paris],
      ['Admitted against the rules','Aufgenommen gegen die Regel'],
      ['The Academy takes hardly any women. In 1783 she is admitted all the same, because the Queen and King want it. The new portrait is a success, and several copies are made.','Die Akademie nimmt kaum Frauen auf. 1783 kommt sie trotzdem hinein, weil die Königin und der König es wollen. Das neue Bildnis ist ein Erfolg, und mehrere Wiederholungen entstehen.'],
      ['Pearls get one light and one reflection.','Perlen bekommen ein Licht und einen Widerschein.'],['lead']],
    ['1789','room','rest',[paris,rome,vienna,petersburg],
      ['Away in a mail coach','Flucht in der Postkutsche'],
      ['In October 1789, when the people fetch the royal family from Versailles, she flees with her daughter. She paints in Rome, Vienna and Saint Petersburg and returns in 1802. She outlives the Queen by almost fifty years.','Als das Volk im Oktober 1789 die königliche Familie aus Versailles holt, flieht sie mit ihrer Tochter. Sie malt in Rom, Wien und Sankt Petersburg und kehrt 1802 zurück. Die Königin überlebt sie um fast fünfzig Jahre.'],
      ['More than 600 portraits are known from her hand.','Mehr als 600 Bildnisse sind von ihrer Hand bekannt.'],[],{lines:[[paris.at,rome.at],[rome.at,vienna.at],[vienna.at,petersburg.at]],note:guessed}]
  ],
  layers:{garden:work(.034,'ground','sky','leaves'),dress:work(.018,'dress#7d8a9c','lace'),head:work(.012,'skin','hair','hat'),rose:work(.01,'roses')}
})
