// Delacroix paints Liberty Leading the People. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/delacroix.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const paris=place(2.35,48.86,'Paris'),tangier=place(-5.81,35.77,'Tangier','Tanger'),lens=place(2.82,50.43,'Lens')
export const delacroix=story('delacroix',{
  work:'delacroix-liberty-leading-the-people',outline,line:'#3e3024',
  artist:['Eugène Delacroix','Eugène Delacroix'],title:['Liberty Leading the People','Die Freiheit führt das Volk'],
  parts:['ground','smoke','city','rubble','fallen','crowd','hat','boy','kneeling','liberty','flag'],primed:['#d6c5a0','#bda980'],under:[[34,30,26],[80,70,56],[140,124,98],[208,192,158]],
  details:{
    0:['Oil on canvas, 2.60 by 3.25 metres. It hangs in the Louvre in Paris, in the Salle Mollien.','Öl auf Leinwand, 2,60 mal 3,25 Meter. Das Bild hängt im Louvre in Paris, im Mollien-Saal.'],
    2:['After the cleaning one sees each house on the right for itself. Shots flash from the windows, small strokes of pink.','Seit der Reinigung erkennt man rechts jedes Haus für sich. Aus den Fenstern blitzen Schüsse, kleine rosa Striche.'],
    3:['At the lower left an old leather shoe came to light in 2024. Under the yellow varnish it had looked like one more paving stone.','Unten links kam 2024 ein alter Lederschuh zum Vorschein. Unter dem gelben Firnis hatte er wie ein weiterer Pflasterstein ausgesehen.'],
    5:['Her dress is painted grey first, with yellow above that grows thinner towards the feet. In 1949 a restorer had made it yellow all over.','Ihr Kleid ist erst grau gemalt, darüber liegt Gelb, das nach unten dünner wird. 1949 hatte ein Restaurator daraus ein gleichmäßiges Gelb gemacht.'],
    7:['From 1978 to 1995 Liberty was on the French 100 franc note, together with the painter. In 1999 the canvas flew to Tokyo in a special plane.','Von 1978 bis 1995 war die Freiheit mit dem Maler auf dem französischen 100-Franc-Schein zu sehen. 1999 flog das Bild in einer Sondermaschine nach Tokio.']
  },
  chapters:[
    ['1830','room','ground',[paris],
      ['Three days in July','Drei Tage im Juli'],
      ['On 27 July 1830 Paris rises, for King Charles X has gagged the press and sent the deputies home. After three days of fighting he flees. Eugène Delacroix, 32, has seen the barricades.','Am 27. Juli 1830 erhebt sich Paris, denn König Karl X. hat die Presse geknebelt und die Abgeordneten heimgeschickt. Nach drei Tagen Kampf flieht er. Eugène Delacroix, 32, hat die Barrikaden gesehen.'],
      ['A canvas of more than three metres.','Eine Leinwand von über drei Metern.'],['ochre','lead'],{note:['The painter is his own self-portrait of about 1837. The easel was added.','Der Maler ist sein eigenes Selbstbildnis, um 1837. Die Staffelei ist ergänzt.']}],
    ['1830',[.5,.5,1.05],'drawing',[paris],
      ['For the fatherland, with a brush','Fürs Vaterland, mit dem Pinsel'],
      ['I have taken up a modern subject, a barricade, he writes to his brother in October. If I have not fought for my country, at least I shall paint for it. By December the picture is done.','Ich habe ein modernes Thema begonnen, eine Barrikade, schreibt er im Oktober seinem Bruder. Habe ich auch nicht für mein Land gekämpft, so will ich doch für es malen. Im Dezember ist das Bild fertig.'],
      ['A pyramid once more, as in the Raft of the Medusa.','Wieder eine Pyramide, wie im Floß der Medusa.'],['black']],
    ['1830',[.6,.35,1.05],'smoke',[paris],
      ['Notre-Dame in the smoke','Notre-Dame im Rauch'],
      ['On the right the towers of Notre-Dame rise from the powder smoke. On 28 July the tricolour really flew there. The light comes from behind, as if the sun rose over the fighting.','Rechts ragen die Türme von Notre-Dame aus dem Pulverdampf. Am 28. Juli wehte dort wirklich die Trikolore. Das Licht kommt von hinten, als ginge über dem Kampf die Sonne auf.'],
      ['Loose strokes of white, blue and yellow for the smoke.','Lockere Striche in Weiß, Blau und Gelb für den Rauch.'],['lead','prussian','ochre']],
    ['1830',[.45,.8,.95],'fallen',[paris],
      ['The price','Der Preis'],
      ['Dead soldiers of the King and dead citizens lie side by side on the paving stones. About 800 people from the city lost their lives. The crowd must climb over them to come to us.','Tote Soldaten des Königs und tote Bürger liegen nebeneinander auf dem Pflaster. Rund 800 Menschen aus der Stadt kamen ums Leben. Die Menge muss über sie steigen, um zu uns zu kommen.'],
      ['Grey and brown, with small echoes of blue, white and red.','Grau und Braun, mit kleinen Echos von Blau, Weiß und Rot.'],['umber','black','prussian']],
    ['1830',[.3,.45,.75],'fighters',[paris],
      ['Top hat and sabre','Zylinder und Säbel'],
      ['A worker with a sabre, a man in a top hat with a hunting gun, a boy with two pistols: all classes fight together. That was the dream. The boy later reminds people of Gavroche in Victor Hugo.','Ein Arbeiter mit Säbel, ein Mann im Zylinder mit Jagdflinte, ein Junge mit zwei Pistolen: Alle Schichten kämpfen gemeinsam. So war der Traum. Der Junge erinnert später an Gavroche bei Victor Hugo.'],
      ['The boy runs in front of Liberty, not beside her.','Der Junge läuft vor der Freiheit, nicht neben ihr.'],['black','umber','lead']],
    ['1830',[.56,.25,.6],'liberty',[paris],
      ['Goddess and woman of the people','Göttin und Frau aus dem Volk'],
      ['She has the profile of an ancient goddess and the bare feet of a market woman. She wears the red cap of the freed slaves. In her hands are a flag and a modern gun.','Sie hat das Profil einer antiken Göttin und die bloßen Füße einer Marktfrau. Sie trägt die rote Mütze der befreiten Sklaven. In den Händen hält sie eine Fahne und ein modernes Gewehr.'],
      ['Blue, white and red are nowhere as pure as in the flag.','Nirgends sind Blau, Weiß und Rot so rein wie in der Fahne.'],['vermilion','lead','prussian']],
    ['1832','easel','last',[paris,tangier],
      ['Too hot for the museum','Zu heiß für das Museum'],
      ['The new king’s government buys the picture for 3,000 francs and soon hides it, for it might stir people up. In 1832 Delacroix travels to Morocco and comes back with books full of colour.','Die Regierung des neuen Königs kauft das Bild für 3.000 Francs und versteckt es bald, denn es könnte aufwiegeln. 1832 reist Delacroix nach Marokko und kommt mit Büchern voller Farben zurück.'],
      ['He signs in red on a beam of the barricade.','Er signiert rot auf einem Balken der Barrikade.'],['vermilion'],{lines:[[paris.at,tangier.at]]}],
    ['2024','room','rest',[paris,lens],
      ['The colours come back','Die Farben kehren zurück'],
      ['Since 1874 Liberty hangs in the Louvre. In 2024 restorers take off eight layers of yellow varnish. Her dress is light grey with gold after all, and the sky is blue again.','Seit 1874 hängt die Freiheit im Louvre. 2024 nehmen Restauratorinnen acht Schichten gelben Firnis ab. Ihr Kleid ist doch hellgrau mit Gold, und der Himmel ist wieder blau.'],
      ['Delacroix died in Paris in 1863.','Delacroix starb 1863 in Paris.'],[],{note:guessed}]
  ],
  layers:{smoke:work(.034,'ground','smoke','city'),fallen:work(.018,'rubble','fallen'),fighters:work(.014,'crowd','hat','boy','kneeling'),liberty:work(.012,'liberty','flag')}
})
