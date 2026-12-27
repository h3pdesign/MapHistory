// Jean-Siméon Chardin paints The House of Cards. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/chardin.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const p=place(2.35,48.86,'Paris'),l=place(-0.13,51.51,'London')
export const chardin=story('chardin',{
  work:'chardin-the-house-of-cards',outline,line:'#3a2c20',
  artist:['Jean-Siméon Chardin','Jean-Siméon Chardin'],title:['The House of Cards','Das Kartenhaus'],
  parts:['ground','table','wood','coat','scarf','face','hat','hands','cards'],primed:['#b9a07a','#a08b6a'],under:[[34,28,22],[84,68,50],[146,122,92],[212,196,164]],
  chapters:[
    ['1699','room','ground',[p],
      ['Billiard tables for the king','Billardtische für den König'],
      ['Chardin’s father makes billiard tables for the king in Paris. The son has little schooling and works slowly. In 1728 the academy accepts him at once, for a picture of a dead ray.','Chardins Vater baut in Paris Billardtische für den König. Der Sohn hat wenig Schule und arbeitet langsam. 1728 nimmt ihn die Akademie sofort auf, für das Bild eines toten Rochens.'],
      ['A grey-brown ground.','Ein graubrauner Grund.'],['lead','ochre'],{detail:['Oil on canvas, 60 × 72 cm, National Gallery, London. Chardin painted the subject at least four times. This is probably the last version.','Öl auf Leinwand, 60 × 72 cm, National Gallery, London. Chardin malte das Thema mindestens viermal. Dies ist wohl die letzte Fassung.'],note:['The painter is his self-portrait in pastel at the age of 71. The easel was added.','Der Maler ist sein Selbstbildnis in Pastell mit 71 Jahren. Die Staffelei ist ergänzt.']}],
    ['c. 1740',[.5,.5,1],'drawing',[p],
      ['The son of a friend','Der Sohn eines Freundes'],
      ['The boy is Jean-Alexandre Le Noir. His father deals in furniture and will later be a witness at Chardin’s wedding. So a painter from a joiner’s family paints a boy from a joiner’s family.','Der Junge ist Jean-Alexandre Le Noir. Sein Vater handelt mit Möbeln und wird später Trauzeuge bei Chardin. So malt ein Maler aus einer Tischlerfamilie einen Jungen aus einer Tischlerfamilie.'],
      ['He never draws much, he compares.','Viel zeichnet er nie, er vergleicht.'],['umber']],
    ['c. 1740',[.6,.35,.9],'wall',[p],
      ['A wall full of air','Eine Wand voller Luft'],
      ['Nothing hangs on the wall, and yet it is not empty. Grey, green and brown lie crumbled side by side, so that the air itself seems to stand still.','An der Wand hängt nichts, und doch ist sie nicht leer. Grau, Grün und Braun liegen bröselig nebeneinander, sodass die Luft selbst stillzustehen scheint.'],
      ['Many thin layers, each left to dry.','Viele dünne Schichten, jede darf trocknen.'],['ochre','umber','lead'],{detail:['He never let anyone watch him work and would not say how he did it. A colleague once asked with what he painted, if not with colours. With feeling, was the answer.','Er ließ sich nie bei der Arbeit zusehen und verriet nicht, wie er es machte. Ein Kollege fragte, womit er male, wenn nicht mit Farben. Mit dem Gefühl, war die Antwort.']}],
    ['c. 1740',[.55,.82,.9],'table',[p],
      ['A drawer stands open','Eine Schublade steht offen'],
      ['A card table with green baize, a drawer pulled out towards us. It opens the picture to the front, and one would like to push it shut. On the cloth lie a coin and a counter from an earlier game.','Ein Kartentisch mit grünem Tuch, eine Schublade ragt zu uns heraus. Sie öffnet das Bild nach vorn, und man möchte sie zuschieben. Auf dem Tuch liegen eine Münze und eine Spielmarke von einer früheren Partie.'],
      ['Warm wood under cool green.','Warmes Holz unter kühlem Grün.'],['green','redochre','umber']],
    ['c. 1740',[.4,.5,.75],'coat',[p],
      ['Quite still','Ganz still'],
      ['The elbows rest on the edge, for a breath would be enough and the house falls. The coat repeats the brown of the wall. Only the blue scarf breaks the silence.','Die Ellbogen ruhen auf der Kante, denn ein Hauch genügt, und das Haus fällt. Der Rock wiederholt das Braun der Wand. Nur das blaue Halstuch bricht die Stille.'],
      ['Dry paint, dragged over the grain.','Trockene Farbe, über das Korn gezogen.'],['umber','azurite','lead']],
    ['c. 1740',[.62,.45,.8],'face',[p],
      ['Lost in the game','Im Spiel versunken'],
      ['He looks at the back of a card and has forgotten us. The first floor stands. In the engraving of 1743 a verse asks grown-ups whether their own plans are any more solid.','Er betrachtet die Rückseite einer Karte und hat uns vergessen. Der erste Stock steht. Auf dem Kupferstich von 1743 fragt ein Vers die Erwachsenen, ob ihre eigenen Pläne fester stehen.'],
      ['The hat is the only strong black.','Der Hut ist das einzige kräftige Schwarz.'],['lead','vermilion','black'],{detail:['Spade and club stand upright at the right, both black. Noir is French for black, and the boy’s name is Le Noir. That may be a small joke among friends.','Rechts stehen Pik und Kreuz aufrecht, beide schwarz. Noir heißt schwarz, und der Junge heißt Le Noir. Das kann ein kleiner Scherz unter Freunden sein.']}],
    ['1741','easel','last',[p],
      ['The great magician','Der große Zauberer'],
      ['The picture is probably shown at the Salon of 1741. The philosopher Diderot later calls him the great magician. When oil paint hurts his eyes in old age, Chardin turns to pastels.','Das Bild ist wohl 1741 im Salon zu sehen. Der Philosoph Diderot nennt ihn später den großen Zauberer. Als ihm im Alter die Ölfarben die Augen verderben, greift Chardin zu Pastellkreiden.'],
      ['A light on the brass knob, done.','Ein Licht auf dem Messingknopf, fertig.'],['lead'],{detail:['In the self-portrait beside the easel he wears a cloth and spectacles. That is how plainly he showed himself at the Salon before all Paris.','Auf dem Selbstbildnis neben der Staffelei trägt er Tuch und Brille. So schlicht zeigte er sich im Salon vor ganz Paris.']}],
    ['1925','room','rest',[p,l],
      ['Forgotten and found','Vergessen und gefunden'],
      ['Chardin dies in 1779, and soon only gods and heroes count. In 1850 the picture may have been sold for 255 francs. In 1925 a lady leaves it to the National Gallery. Cézanne and Morandi learned from him.','Chardin stirbt 1779, und bald zählen nur noch Götter und Helden. 1850 ging das Bild wohl für 255 Francs weg. 1925 vermacht es eine Dame der National Gallery. Cézanne und Morandi lernten von ihm.'],
      ['Other versions are in Washington and Paris.','Andere Fassungen sind in Washington und Paris.'],[],{lines:[[p.at,l.at]],note:guessed}]
  ],
  layers:{wall:work(.036,'ground'),table:work(.02,'wood','table'),coat:work(.017,'coat','scarf'),face:work(.012,'face','hat','hands','cards')}
})
