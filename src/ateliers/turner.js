// Turner paints the Fighting Temeraire. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/turner.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const london=place(-0.13,51.51,'London'),trafalgar=place(-6.03,36.18,'Trafalgar'),sheerness=place(.76,51.44,'Sheerness'),rotherhithe=place(-0.05,51.5,'Rotherhithe'),margate=place(1.39,51.39,'Margate')
export const turner=story('turner',{
  work:'turner-the-fighting-temeraire',outline,line:'#6a5a48',
  artist:['J. M. W. Turner','William Turner'],title:['The Fighting Temeraire','Die letzte Fahrt der Temeraire'],
  parts:['ground','sky','sunset','water','ship','tug','smoke','buoy'],primed:['#f0e9d6','#e0d5ba'],under:[[70,58,48],[128,108,84],[186,164,128],[232,216,182]],
  details:{
    0:['Oil on canvas, 90.7 by 121.6 centimetres. It hangs in the National Gallery in London.','Öl auf Leinwand, 90,7 mal 121,6 Zentimeter. Das Bild hängt in der National Gallery in London.'],
    1:['Trafalgar was the only battle she ever fought in. Turner gave her the name Fighting. The sailors had called her the Saucy Temeraire.','Trafalgar war ihre einzige Schlacht. Den Beinamen Fighting, die Kämpfende, gab ihr Turner. Die Matrosen hatten sie die freche Temeraire genannt.'],
    4:['In the catalogue he added two lines after the poet Thomas Campbell: the flag which braved the battle and the breeze no longer owns her.','Im Katalog setzte er zwei Zeilen nach dem Dichter Thomas Campbell dazu: Die Fahne, die Schlacht und Sturm bestand, nennt sie nicht länger ihr Eigen.'],
    5:['The tugs were named Samson and London. The trip took two days, always with the tide. Whether Turner saw it, nobody knows.','Die Schlepper hießen Samson und London. Die Fahrt dauerte zwei Tage, immer mit der Flut. Ob Turner sie sah, weiß niemand.'],
    7:['The picture is in an exceptionally good state, better than most by Turner. In 2005 listeners of the BBC voted it the greatest painting in Britain.','Das Bild ist ungewöhnlich gut erhalten, besser als die meisten von Turner. 2005 wählten es Hörer der BBC zum größten Gemälde in Großbritannien.']
  },
  chapters:[
    ['1775','room','ground',[london,margate],
      ['Pictures in the barber’s window','Bilder im Fenster des Barbiers'],
      ['William Turner is born in London in 1775, not far from the Thames. His father, a barber, hangs the boy’s drawings in his shop. At fourteen he enters the Royal Academy.','William Turner wird 1775 in London geboren, nicht weit von der Themse. Sein Vater, ein Barbier, hängt die Zeichnungen des Jungen in den Laden. Mit vierzehn kommt er an die Königliche Akademie.'],
      ['A white ground, so that the light comes from within.','Ein weißer Grund, damit das Licht von innen kommt.'],['lead'],{lines:[[london.at,margate.at]],note:['The painter is his own self-portrait of about 1799. The easel was added.','Der Maler ist sein eigenes Selbstbildnis, um 1799. Die Staffelei ist ergänzt.'],near:52}],
    ['1805',[.5,.5,1.1],'drawing',[trafalgar,london],
      ['The ship that saved the Victory','Das Schiff, das die Victory rettete'],
      ['More than 5,000 oaks went into the Temeraire with her 98 guns. At Trafalgar in 1805 she came to the help of Nelson’s Victory and fought two French ships at once.','Über 5.000 Eichen stecken in der Temeraire mit ihren 98 Kanonen. Bei Trafalgar kam sie 1805 Nelsons Victory zu Hilfe und kämpfte gegen zwei französische Schiffe zugleich.'],
      ['Just a few lines for ship and horizon.','Nur ein paar Linien für Schiff und Horizont.'],['black'],{lines:[[trafalgar.at,london.at]],near:52}],
    ['1838',[.5,.4,1.1],'sky',[sheerness,rotherhithe],
      ['Sold for the price of her wood','Verkauft zum Preis ihres Holzes'],
      ['For years she lies at Sheerness as a store ship. In 1838 the Navy sells her for 5,530 pounds to the shipbreaker John Beatson. In September she is towed up the Thames to Rotherhithe.','Jahrelang liegt sie als Vorratsschiff vor Sheerness. 1838 verkauft die Marine sie für 5.530 Pfund an den Abwracker John Beatson. Im September schleppt man sie die Themse hinauf nach Rotherhithe.'],
      ['Thin colour, wiped and scraped, for the evening air.','Dünne Farbe, gewischt und gekratzt, für die Abendluft.'],['prussian','lead','ochre'],{lines:[[sheerness.at,rotherhithe.at]],near:52}],
    ['1839',[.76,.56,.6],'sunset',[sheerness,rotherhithe],
      ['The sun on the wrong side','Die Sonne auf der falschen Seite'],
      ['The ship travels west, so the sun should set in front of her. Turner lets it go down behind her. He wants a farewell, not a report. On the left the young moon rises.','Das Schiff fährt nach Westen, also müsste die Sonne vor ihm untergehen. Turner lässt sie hinter ihm sinken. Er will einen Abschied, keinen Bericht. Links geht der junge Mond auf.'],
      ['New bright pigments, laid on thickly with brush and knife.','Neue leuchtende Pigmente, dick mit Pinsel und Messer aufgetragen.'],['vermilion','ochre','lead'],{near:52}],
    ['1839',[.26,.6,.5],'ship',[rotherhithe],
      ['A ghost in white and gold','Ein Geist in Weiß und Gold'],
      ['In truth she had no masts any more, and her hull was black and yellow. Turner gives back her masts and makes her pale like a ghost. No flag flies, for she belongs to the Navy no more.','In Wahrheit hatte sie keine Masten mehr, und der Rumpf war schwarz und gelb. Turner gibt ihr die Masten zurück und macht sie blass wie einen Geist. Keine Flagge weht, denn zur Marine gehört sie nicht mehr.'],
      ['Pale strokes, almost without a shadow.','Blasse Striche, fast ohne Schatten.'],['lead','tin','ochre'],{near:52}],
    ['1839',[.36,.66,.42],'tug',[rotherhithe],
      ['Steam pulls sail','Dampf zieht Segel'],
      ['A small black tug with a paddle wheel pulls the giant. Two were hired, Turner paints one. Its smoke blows back through the old masts: the new age takes over from the old.','Ein kleiner schwarzer Schlepper mit Schaufelrad zieht den Riesen. Zwei waren gemietet, Turner malt einen. Sein Rauch zieht durch die alten Masten: Die neue Zeit löst die alte ab.'],
      ['The darkest dark stands right beside the palest light.','Das dunkelste Dunkel steht neben dem blassesten Licht.'],['black','umber','vermilion'],{near:52}],
    ['1839','easel','last',[london],
      ['My darling','Mein Liebling'],
      ['In 1839 he shows it at the Royal Academy, and everyone is moved. He will not sell it, for no price. He calls the picture his darling and keeps it as long as he lives.','1839 zeigt er es in der Königlichen Akademie, und alle sind bewegt. Verkaufen will er es nicht, um keinen Preis. Er nennt das Bild seinen Liebling und behält es, solange er lebt.'],
      ['A last touch of red where the sun meets the water.','Ein letzter Tupfer Rot, wo die Sonne das Wasser trifft.'],['vermilion'],{near:52}],
    ['1851','room','rest',[london],
      ['A gift to the nation','Ein Geschenk an die Nation'],
      ['Turner dies in London in December 1851 and leaves his works to the nation. The Temeraire hangs in the National Gallery. Since 2020 she sails behind his portrait on the 20 pound note.','Turner stirbt im Dezember 1851 in London und vermacht sein Werk der Nation. Die Temeraire hängt in der National Gallery. Seit 2020 fährt sie hinter seinem Bildnis auf dem Schein zu 20 Pfund.'],
      ['He is buried in St Paul’s Cathedral.','Er ist in der St.-Pauls-Kathedrale begraben.'],[],{note:guessed,near:52}]
  ],
  layers:{sky:work(.036,'ground','sky','water'),sunset:work(.022,'sunset'),ship:work(.011,'ship'),tug:work(.01,'tug','smoke','buoy')}
})
