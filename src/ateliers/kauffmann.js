// Angelica Kauffmann paints Self-Portrait. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/kauffmann.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const c=place(9.53,46.85,'Chur'),s=place(9.85,47.45,'Schwarzenberg'),l=place(-0.13,51.51,'London'),r=place(12.48,41.9,'Rome','Rom'),m=place(11.57,48.14,'Munich','München')
export const kauffmann=story('kauffmann',{
  work:'kauffmann-self-portrait',outline,line:'#3a2c20',
  artist:['Angelica Kauffmann','Angelika Kauffmann'],title:['Self-Portrait','Selbstbildnis'],
  parts:['ground','shawl','blouse','skin','hair','turban','board','hands'],primed:['#cdb893','#b2a07f'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1741','room','ground',[c,s,r],
      ['A child prodigy','Ein Wunderkind'],
      ['Angelica is born in Chur. Her father, a travelling painter from Vorarlberg, takes her with him through Switzerland and Italy. At twelve she paints a bishop. She speaks four languages and sings.','Angelika wird in Chur geboren. Der Vater, ein wandernder Maler aus Vorarlberg, nimmt sie mit durch die Schweiz und Italien. Mit zwölf malt sie einen Bischof. Sie spricht vier Sprachen und singt.'],
      ['A warm ground on canvas.','Ein warmer Grund auf Leinwand.'],['ochre','lead'],{lines:[[c.at,r.at]],detail:['Oil on canvas, 65 × 51 cm, Neue Pinakothek, Munich. King Ludwig I of Bavaria acquired it in 1826.','Öl auf Leinwand, 65 × 51 cm, Neue Pinakothek, München. König Ludwig I. von Bayern erwarb es 1826.'],note:['The painter and the picture are the same: she shows herself with a pen and a folder. The easel was added.','Malerin und Bild sind dieselbe Person: Sie zeigt sich mit Stift und Mappe. Die Staffelei ist ergänzt.']}],
    ['c. 1784',[.5,.5,1],'drawing',[r],
      ['Music or painting?','Musik oder Malerei?'],
      ['As a girl she could have become a singer. A priest, so the story goes, advised her to paint. At fifty she still paints herself between the two arts, as Hercules at the crossroads.','Als Mädchen hätte sie Sängerin werden können. Ein Priester, so heißt es, riet ihr zur Malerei. Noch mit fünfzig malt sie sich zwischen beiden Künsten, wie Herkules am Scheideweg.'],
      ['She knows this face from many mirrors.','Dieses Gesicht kennt sie aus vielen Spiegeln.'],['black']],
    ['c. 1784',[.6,.3,.95],'dark',[r,l],
      ['One of two women','Eine von zwei Frauen'],
      ['In London everyone is mad about her. In 1768 the king founds the Royal Academy, and two women are among its members: Mary Moser and Angelica Kauffman. The next women painters are elected in the 20th century.','London ist verrückt nach ihr. 1768 gründet der König die Royal Academy, darunter zwei Frauen: Mary Moser und Angelika Kauffmann. Die nächsten Malerinnen wählt man erst im 20. Jahrhundert.'],
      ['Green-brown, soft and without a room.','Grünbraun, weich und ohne Raum.'],['green','umber','black'],{detail:['In Zoffany’s picture of the academicians all the men stand around the naked model. The two women hang on the wall as portraits: drawing from the nude was not proper for them.','Auf Zoffanys Bild der Akademie stehen alle Männer um das nackte Modell. Die beiden Frauen hängen als Bildnisse an der Wand: Aktzeichnen galt für sie als unschicklich.']}],
    ['c. 1784',[.35,.75,.8],'shawl',[r],
      ['No jewels','Kein Schmuck'],
      ['She wears a white blouse and a brown shawl, almost like the statues of old Rome. The fashion of the court with powder and hoops means nothing to her. She presents a mind at work.','Sie trägt eine weiße Bluse und ein braunes Tuch, fast wie die Statuen des alten Rom. Die Hofmode mit Puder und Reifrock ist ihr gleich. Sie zeigt einen Geist bei der Arbeit.'],
      ['Long, soft folds.','Lange, weiche Falten.'],['ochre','umber','lead']],
    ['c. 1784',[.43,.3,.6],'head',[r],
      ['Forty and calm','Vierzig und gelassen'],
      ['Behind her lies a bad story: in 1767 she married a Swedish count who was no count and already had a wife. She paid him off. Now she looks at us as if nothing could upset her.','Hinter ihr liegt eine böse Geschichte: 1767 heiratete sie einen schwedischen Grafen, der kein Graf war und schon eine Frau hatte. Sie kaufte sich frei. Nun blickt sie uns an, als könnte sie nichts erschüttern.'],
      ['Skin in thin glazes, a scarf round the hair.','Haut in dünnen Lasuren, ein Tuch um das Haar.'],['lead','vermilion','umber']],
    ['c. 1784',[.6,.8,.7],'hands',[r],
      ['The hand that earns','Die Hand, die verdient'],
      ['The hand with the pen lies in the light. It feeds the household. In 1781 she has married the painter Antonio Zucchi, and a contract secures her own money. He keeps the accounts and lists every picture.','Die Hand mit dem Stift liegt im Licht. Sie ernährt den Haushalt. 1781 hat sie den Maler Antonio Zucchi geheiratet, und ein Vertrag sichert ihr eigenes Geld. Er führt die Bücher und notiert jedes Bild.'],
      ['The tool is hardly more than one stroke.','Das Werkzeug ist kaum mehr als ein Strich.'],['ochre','lead','black']],
    ['1787','easel','last',[r],
      ['Goethe comes on Sundays','Sonntags kommt Goethe'],
      ['Her house near the Spanish Steps is the heart of Rome. Goethe reads his Iphigenia aloud to her and writes that she has an incredible talent, for a woman truly immense. She paints him. He finds it no likeness.','Ihr Haus nahe der Spanischen Treppe ist das Herz Roms. Goethe liest ihr seine Iphigenie vor und schreibt, sie habe ein unglaubliches und als Weib wirklich ungeheures Talent. Sie malt ihn. Er findet sich nicht getroffen.'],
      ['Light on lips and eyes.','Licht auf Lippen und Augen.'],['lead']],
    ['1807','room','rest',[r,m],
      ['A funeral like Raphael’s','Ein Begräbnis wie für Raffael'],
      ['When she dies in Rome in 1807, Canova arranges the funeral. As with Raphael, two of her pictures are carried behind the coffin, and the members of the academy walk along.','Als sie 1807 in Rom stirbt, ordnet Canova das Begräbnis. Wie bei Raffael trägt man zwei ihrer Bilder hinter dem Sarg her, und die Mitglieder der Akademie gehen mit.'],
      ['In Schwarzenberg one can still see the apostles she painted as a girl.','In Schwarzenberg sieht man noch die Apostel, die sie als Mädchen malte.'],[],{detail:['Of her history pictures, hundreds were engraved and printed on fans, porcelain and furniture. A saying went round in London: the whole world is angelicamad.','Hunderte ihrer Bilder wurden gestochen und auf Fächer, Porzellan und Möbel gedruckt. In London ging das Wort um: Die ganze Welt ist angelicamad, verrückt nach Angelika.'],note:guessed}]
  ],
  layers:{dark:work(.034,'ground'),shawl:work(.02,'shawl','blouse'),head:work(.013,'hair','turban','skin'),hands:work(.012,'board','hands')}
})
