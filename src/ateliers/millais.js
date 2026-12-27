// Millais paints Ophelia. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/millais.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const southampton=place(-1.4,50.9,'Southampton'),london=place(-0.13,51.51,'London'),ewell=place(-0.25,51.35,'Ewell'),elsinore=place(12.62,56.04,'Elsinore','Helsingör'),paris=place(2.35,48.86,'Paris')
export const millais=story('millais',{
  work:'millais-ophelia',outline,line:'#4a3a2a',
  artist:['John Everett Millais','John Everett Millais'],title:['Ophelia','Ophelia'],
  parts:['ground','bank','willow','roses','water','weed','reeds','dress','face','flowers'],primed:['#f6f1e4','#e8e0cc'],under:[[30,38,24],[72,84,46],[136,138,86],[212,206,166]],
  details:{
    0:['Oil on canvas, 76 by 112 centimetres, rounded at the top. It belongs to Tate Britain in London.','Öl auf Leinwand, 76 mal 112 Zentimeter, oben gerundet. Das Bild gehört der Tate Britain in London.'],
    2:['In the water swam a vole at first. Friends took it for a rabbit, a dog or a cat, so Millais painted it out. A sketch of it is still hidden under the frame.','Im Wasser schwamm zuerst eine Schermaus. Bekannte hielten sie für ein Kaninchen, einen Hund oder eine Katze, also übermalte Millais sie. Eine Skizze davon steckt noch unter dem Rahmen.'],
    3:['A robin sits in the willow, for Ophelia sings of one in the play. The red poppy beside her hand is not in Shakespeare. It stands for sleep and death.','In der Weide sitzt ein Rotkehlchen, denn Ophelia singt im Stück davon. Der rote Mohn neben ihrer Hand steht nicht bei Shakespeare. Er bedeutet Schlaf und Tod.'],
    5:['The bath was in Millais’ house in Gower Street, and it was winter. Her father asked for 50 pounds. In the end they agreed on the doctor’s bill.','Die Wanne stand im Haus von Millais in der Gower Street, und es war Winter. Ihr Vater verlangte 50 Pfund. Man einigte sich auf die Arztrechnung.'],
    7:['Many colours in the box were quite new: chrome and zinc yellow, cobalt blue, chrome green. The chemistry of the 19th century made this meadow possible.','Viele Farben im Kasten waren ganz neu: Chrom- und Zinkgelb, Kobaltblau, Chromgrün. Erst die Chemie des 19. Jahrhunderts machte diese Wiese möglich.']
  },
  chapters:[
    ['1848','room','ground',[southampton,london],
      ['Seven rebels','Sieben Rebellen'],
      ['John Everett Millais enters the Royal Academy at eleven, younger than anyone before. In 1848 he and his friends found the Pre-Raphaelite Brotherhood. They want to paint as truly as before Raphael.','John Everett Millais kommt mit elf Jahren an die Königliche Akademie, jünger als jeder zuvor. 1848 gründet er mit Freunden die Bruderschaft der Präraffaeliten. Sie wollen so wahrhaftig malen wie die Kunst vor Raffael.'],
      ['Zinc white over lead white makes the ground dazzle.','Zinkweiß über Bleiweiß lässt den Grund strahlen.'],['lead'],{lines:[[southampton.at,london.at]],note:['The painter is his own self-portrait of later years, with the palette. The easel was added.','Der Maler ist sein eigenes Selbstbildnis aus späteren Jahren, mit Palette. Die Staffelei ist ergänzt.']}],
    ['1851',[.5,.5,1.1],'drawing',[elsinore,ewell],
      ['A story from Hamlet','Eine Geschichte aus Hamlet'],
      ['In Shakespeare’s play Hamlet kills the father of Ophelia, who loves him. She loses her mind, falls into a brook while picking flowers and sinks, singing. On stage this is only told, never seen.','In Shakespeares Stück tötet Hamlet den Vater von Ophelia, die ihn liebt. Sie verliert den Verstand, fällt beim Blumenpflücken in den Bach und versinkt singend. Auf der Bühne wird das nur erzählt, nie gezeigt.'],
      ['He leaves the place of the figure empty at first.','Den Platz der Figur lässt er zuerst leer.'],['black'],{lines:[[elsinore.at,ewell.at]]}],
    ['1851',[.45,.28,1.05],'bank',[ewell,london],
      ['Five months by the river','Fünf Monate am Fluss'],
      ['From summer to late autumn 1851 Millais sits by the Hogsmill at Ewell and paints leaf by leaf. Flies bite him, a farmer wants to fine him, and the wind nearly blows him in, he complains.','Vom Sommer bis in den Spätherbst 1851 sitzt Millais bei Ewell am Hogsmill und malt Blatt für Blatt. Fliegen stechen, ein Bauer droht mit Strafe, und der Wind weht ihn fast hinein, klagt er.'],
      ['On a good day he finishes a piece as small as a coin.','An einem guten Tag schafft er ein Stück, klein wie eine Münze.'],['green','tin','umber'],{lines:[[london.at,ewell.at]]}],
    ['1851',[.35,.6,.95],'water',[ewell],
      ['Flowers that speak','Blumen, die sprechen'],
      ['Willow means forsaken love, nettles pain, daisies innocence. Shakespeare names many of them. Because he works so long, flowers of several seasons bloom side by side.','Weide bedeutet verlassene Liebe, Nessel Schmerz, Gänseblümchen Unschuld. Shakespeare nennt viele davon. Weil die Arbeit so lange dauert, blühen Blumen verschiedener Jahreszeiten nebeneinander.'],
      ['Pure colours side by side on the wet white.','Reine Farben nebeneinander auf nassem Weiß.'],['green','prussian','vermilion']],
    ['1852',[.6,.68,.75],'dress',[london],
      ['Four pounds for a dress','Vier Pfund für ein Kleid'],
      ['Back in London he buys an old silver-embroidered dress for four pounds. Elizabeth Siddal, nineteen, worked in a hat shop. Now she lies in it in a bathtub, week after week.','Zurück in London kauft er für vier Pfund ein altes, mit Silber besticktes Kleid. Elizabeth Siddal, neunzehn, arbeitete in einem Hutladen. Nun liegt sie darin in einer Badewanne, Woche für Woche.'],
      ['Silver thread is only grey, white and a little ochre.','Silberfaden ist nur Grau, Weiß und etwas Ocker.'],['lead','ochre','black'],{lines:[[ewell.at,london.at]]}],
    ['1852',[.3,.65,.42],'face',[london],
      ['The lamps go out','Die Lampen gehen aus'],
      ['Oil lamps under the tub keep the water warm. One day they go out. Millais notices nothing, and she says nothing. She falls badly ill, and her father makes the painter pay the doctor.','Öllampen unter der Wanne halten das Wasser warm. Eines Tages gehen sie aus. Millais merkt nichts, und sie sagt nichts. Sie wird schwer krank, und ihr Vater lässt den Maler den Arzt bezahlen.'],
      ['Lips open, eyes half open. She still sings.','Lippen offen, Augen halb offen. Noch singt sie.'],['lead','vermilion','lake']],
    ['1852','easel','last',[london,paris],
      ['Shown at the Academy','In der Akademie gezeigt'],
      ['In 1852 the Royal Academy shows Ophelia. Some laugh about the ditch, many are moved. In 1855 Paris sees her too. Elizabeth Siddal becomes a painter herself and marries Dante Gabriel Rossetti.','1852 zeigt die Königliche Akademie Ophelia. Manche spotten über den Graben, viele sind bewegt. 1855 sieht auch Paris sie. Elizabeth Siddal malt selbst und heiratet Dante Gabriel Rossetti.'],
      ['The last flowers float from her hand.','Die letzten Blumen treiben aus ihrer Hand.'],['vermilion'],{lines:[[london.at,paris.at]]}],
    ['1896','room','rest',[london],
      ['From rebel to president','Vom Rebellen zum Präsidenten'],
      ['Millais becomes rich, a baronet and in 1896 president of the Academy, only months before he dies. Henry Tate gives Ophelia to the nation. She is among the most loved pictures of Tate Britain.','Millais wird reich, Baronet und 1896 Präsident der Akademie, nur Monate vor seinem Tod. Henry Tate schenkt Ophelia der Nation. Sie gehört zu den beliebtesten Bildern der Tate Britain.'],
      ['The river at Ewell still flows there.','Der Fluss bei Ewell fließt noch heute.'],[],{note:guessed}]
  ],
  layers:{bank:work(.02,'ground','bank','willow','roses'),water:work(.016,'water','weed','reeds'),dress:work(.012,'dress'),face:work(.008,'face','flowers')}
})
