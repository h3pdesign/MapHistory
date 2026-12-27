// Géricault paints the Raft of the Medusa. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/gericault.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const rouen=place(1.1,49.44,'Rouen'),paris=place(2.35,48.86,'Paris'),rochefort=place(-0.96,45.94,'Rochefort'),arguin=place(-17,20.2,'Bank of Arguin','Bank von Arguin'),senegal=place(-16.5,16.02,'Saint-Louis'),london=place(-0.13,51.51,'London'),dublin=place(-6.26,53.35,'Dublin')
export const gericault=story('gericault',{
  work:'gericault-the-raft-of-the-medusa',outline,line:'#4a3826',
  artist:['Théodore Géricault','Théodore Géricault'],title:['The Raft of the Medusa','Das Floß der Medusa'],
  parts:['ground','sky','sea','raft','sail','signal','waving','father','dead'],primed:['#dccba2','#c4b084'],under:[[30,26,18],[74,62,40],[136,112,72],[206,180,130]],
  details:{
    0:['Oil on canvas, 4.91 by 7.16 metres. The people are larger than life. It hangs in the Louvre in Paris, in the red Salle Mollien.','Öl auf Leinwand, 4,91 mal 7,16 Meter. Die Menschen sind größer als in Wirklichkeit. Das Bild hängt im Louvre in Paris, im roten Mollien-Saal.'],
    1:['The raft was some 20 metres long and 7 wide, and the men stood up to the waist in water. There were casks of wine, but hardly anything to eat.','Das Floß war etwa 20 Meter lang und 7 breit, und die Männer standen bis zur Hüfte im Wasser. Es gab Fässer mit Wein, aber kaum etwas zu essen.'],
    2:['He tried other moments first: the mutiny, the hunger, the rescue. In the end he chose the one when a ship is in sight and does not see them yet.','Er versuchte zuerst andere Momente: die Meuterei, den Hunger, die Rettung. Am Ende wählte er den, in dem ein Schiff zu sehen ist, das sie noch nicht bemerkt.'],
    3:['A pupil tells how he worked: in silence, on a small part at a time, with thick oil that dried fast. Each piece had to be finished by the evening.','Ein Schüler erzählt, wie er arbeitete: still, immer an einem kleinen Stück, mit dickem Öl, das schnell trocknete. Jedes Stück musste bis zum Abend fertig sein.'],
    6:['The canvas darkens and cannot be saved from it. So in 1859 and 1860 two painters made a copy in full size. It is in the museum in Amiens.','Das Bild dunkelt nach, und dagegen hilft nichts. Darum malten zwei Künstler 1859 und 1860 eine Kopie in voller Größe. Sie ist im Museum von Amiens.']
  },
  chapters:[
    ['1816','room','ground',[rochefort,arguin,senegal],
      ['A captain without a sea','Ein Kapitän ohne Meer'],
      ['In summer 1816 the frigate Méduse sails for Senegal. Her captain has not commanded a ship for some twenty-five years and owes his post to the King’s favour. On 2 July he runs her onto a sandbank.','Im Sommer 1816 segelt die Fregatte Méduse nach Senegal. Ihr Kapitän hat seit rund fünfundzwanzig Jahren kein Schiff geführt und verdankt den Posten der Gunst des Königs. Am 2. Juli setzt er sie auf eine Sandbank.'],
      ['A canvas of five by seven metres.','Eine Leinwand von fünf mal sieben Metern.'],['ochre','lead'],{lines:[[rochefort.at,arguin.at]],note:['The painter is his portrait by Horace Vernet, about 1822. The easel was added.','Der Maler ist sein Bildnis von Horace Vernet, um 1822. Die Staffelei ist ergänzt.']}],
    ['1816',[.5,.5,1.1],'drawing',[arguin,senegal],
      ['Thirteen days','Dreizehn Tage'],
      ['The boats are too few. About 150 people must go on a raft of planks and masts. The boats cut the rope and row away. After thirteen days of hunger, murder and madness, fifteen are alive.','Es gibt zu wenige Boote. Rund 150 Menschen müssen auf ein Floß aus Planken und Masten. Die Boote kappen das Seil und rudern davon. Nach dreizehn Tagen voll Hunger, Mord und Wahnsinn leben noch fünfzehn.'],
      ['He draws straight onto the white canvas and paints figure by figure.','Er zeichnet direkt auf die weiße Leinwand und malt Figur um Figur.'],['black']],
    ['1818',[.5,.4,1.1],'sea',[rouen,paris],
      ['A witness builds a model','Ein Zeuge baut ein Modell'],
      ['Théodore Géricault from Rouen is 27 and rich. He talks with two survivors, Corréard and Savigny. The ship’s carpenter builds him a small raft. He puts wax figures on it and tries out the scene.','Théodore Géricault aus Rouen ist 27 und wohlhabend. Er spricht mit zwei Überlebenden, Corréard und Savigny. Der Schiffszimmermann baut ihm ein kleines Floß. Darauf stellt er Wachsfiguren und erprobt die Szene.'],
      ['The wind fills the sail and drives the raft away from rescue.','Der Wind füllt das Segel und treibt das Floß von der Rettung weg.'],['black','prussian','ochre'],{lines:[[rouen.at,paris.at]]}],
    ['1819',[.35,.75,.8],'dead',[paris],
      ['Sketches in the hospital','Skizzen im Krankenhaus'],
      ['He draws the sick and the dead in the Beaujon hospital near his studio. He shaves his head, so that he cannot go out, and sees almost nobody for months. The young Delacroix lies as a model.','Im Hospital Beaujon nahe seinem Atelier zeichnet er Kranke und Tote. Er schert sich den Kopf, um nicht ausgehen zu können, und sieht monatelang fast niemanden. Der junge Delacroix liegt ihm Modell.'],
      ['Pale bodies in brown shade, as in Caravaggio.','Bleiche Körper in braunem Schatten, wie bei Caravaggio.'],['lead','umber','green']],
    ['1819',[.58,.52,.7],'waving',[paris],
      ['A pyramid of hope','Eine Pyramide aus Hoffnung'],
      ['From the dead in front the bodies climb up to those who wave. In the shade by the mast stand the two witnesses. First comes despair, then doubt, then hope.','Von den Toten vorn steigen die Körper hinauf zu denen, die winken. Im Schatten am Mast stehen die beiden Zeugen. Zuerst kommt Verzweiflung, dann Zweifel, dann Hoffnung.'],
      ['Every arm points the same way.','Jeder Arm weist in dieselbe Richtung.'],['umber','ochre','lead']],
    ['1819',[.7,.28,.45],'signal',[arguin,paris],
      ['A black man on top','Ein Schwarzer an der Spitze'],
      ['The man who waves the cloth at the very top is black. The model was Joseph from Haiti. Géricault is against the slave trade, which goes on in secret. Far off, tiny, is the sail of the Argus.','Ganz oben schwenkt ein Schwarzer das Tuch. Modell stand Joseph aus Haiti. Géricault ist gegen den Sklavenhandel, der heimlich weitergeht. Weit weg, winzig, ist das Segel der Argus.'],
      ['A red and a white cloth against the light.','Ein rotes und ein weißes Tuch gegen das Licht.'],['vermilion','umber','lead']],
    ['1819','easel','last',[paris,london,dublin],
      ['A scandal at the Salon','Ein Skandal im Salon'],
      ['At the Salon of 1819 it is called only Shipwreck Scene, but everyone knows which one. Critics are divided. In London about 40,000 people pay to see it. In Dublin it is shown as well.','Im Salon von 1819 heißt es nur Szene eines Schiffbruchs, doch alle wissen, welcher gemeint ist. Die Kritik ist gespalten. In London zahlen rund 40.000 Menschen, um es zu sehen. Auch Dublin zeigt es.'],
      ['Dark brown with bitumen, which has cracked and blackened.','Dunkles Braun mit Asphalt, der gerissen und nachgedunkelt ist.'],['umber'],{lines:[[paris.at,london.at],[london.at,dublin.at]]}],
    ['1824','room','rest',[paris],
      ['He did not live to see it','Er erlebte es nicht mehr'],
      ['Géricault dies in January 1824, only 32, after falls from his horse and a long illness. The state buys the raft from his estate. It hangs in the Louvre, near the pictures of Delacroix.','Géricault stirbt im Januar 1824 mit nur 32 Jahren, nach Stürzen vom Pferd und langer Krankheit. Der Staat kauft das Floß aus seinem Nachlass. Es hängt im Louvre, nahe den Bildern von Delacroix.'],
      ['On his tomb he lies in bronze, brush in hand.','Auf seinem Grab liegt er in Bronze, den Pinsel in der Hand.'],[],{note:guessed}]
  ],
  layers:{sea:work(.034,'ground','sky','sea','raft','sail'),dead:work(.015,'father','dead'),waving:work(.014,'waving'),signal:work(.01,'signal')}
})
