// Joseph Wright paints the Bird in the Air Pump. Sources: docs/art-and-music.md, At the easel.
import outline from './outlines/wright.json' with {type:'json'}
import {story,work,place,guessed} from './story.js'
const derby=place(-1.48,52.92,'Derby'),london=place(-0.13,51.51,'London'),birmingham=place(-1.9,52.48,'Birmingham'),magdeburg=place(11.63,52.13,'Magdeburg')
export const wright=story('wright',{
  work:'wright-an-experiment-on-a-bird-in-the-air-pump',outline,line:'#d8b888',
  artist:['Joseph Wright of Derby','Joseph Wright of Derby'],title:['An Experiment on a Bird in the Air Pump','Das Experiment mit dem Vogel in der Luftpumpe'],
  parts:['ground','moon','pump','left','man','lecturer','father','girls','thinker','boy','light'],primed:['#70543c','#54402e'],under:[[20,16,13],[56,40,27],[118,84,50],[212,170,112]],
  details:{
    0:['Oil on canvas, 1.83 by 2.44 metres, dated 1768. It hangs in the National Gallery in London.','Öl auf Leinwand, 1,83 mal 2,44 Meter, datiert 1768. Das Bild hängt in der National Gallery in London.'],
    1:['Two hollow half spheres lie on the table. Guericke had shown with such a pair that two teams of horses cannot pull them apart once the air is out.','Auf dem Tisch liegen zwei hohle Halbkugeln. Mit solchen hatte Guericke gezeigt, dass zwei Pferdegespanne sie nicht trennen, sobald die Luft heraus ist.'],
    3:['The first sketch is on the back of a self-portrait by Wright. There a common songbird was in the glass, a lark or a thrush. The white cockatoo came later, because it shines.','Die erste Skizze ist auf der Rückseite eines Selbstbildnisses. Dort saß ein einfacher Singvogel im Glas, eine Lerche oder Drossel. Der weiße Kakadu kam später, weil er leuchtet.'],
    5:['In the glass on the table something pale swims in cloudy water, probably a piece of a skull. It is a memento mori in the laboratory.','Im Glas auf dem Tisch schwimmt etwas Blasses in trübem Wasser, wohl ein Stück Schädel. Es ist ein Memento mori im Labor.'],
    6:['In September 1768 the picture was shown again, for the visit of the King of Denmark, Christian VII. The King was nineteen and saw all the sights of London.','Im September 1768 wurde das Bild noch einmal gezeigt, zum Besuch des dänischen Königs Christian VII. Der König war neunzehn und sah sich ganz London an.']
  },
  chapters:[
    ['1734','room','ground',[derby,london],
      ['A painter far from the capital','Ein Maler fern der Hauptstadt'],
      ['Joseph Wright is born in Derby in 1734, the son of a lawyer. He learns portrait painting in London and goes home. There, in the Midlands, factories and machines are changing the world.','Joseph Wright wird 1734 in Derby geboren, als Sohn eines Anwalts. In London lernt er Porträtmalerei und kehrt heim. Dort in Mittelengland verändern Fabriken und Maschinen gerade die Welt.'],
      ['A dark ground for a night piece.','Ein dunkler Grund für ein Nachtstück.'],['umber'],{lines:[[derby.at,london.at],[london.at,derby.at]],note:['The painter is his own self-portrait of about 1765. The easel was added.','Der Maler ist sein eigenes Selbstbildnis, um 1765. Die Staffelei ist ergänzt.']}],
    ['1768',[.5,.5,1.05],'drawing',[magdeburg,derby],
      ['A pump against nothing','Eine Pumpe für das Nichts'],
      ['Otto von Guericke of Magdeburg built the first air pump around 1650. A century later lecturers travel round with one and show the power of air to families in their parlours.','Otto von Guericke aus Magdeburg baute um 1650 die erste Luftpumpe. Hundert Jahre später ziehen Vortragende damit umher und zeigen Familien im Salon die Kraft der Luft.'],
      ['In a first oil sketch the lecturer still stood at the side.','In einer ersten Ölskizze stand der Vortragende noch am Rand.'],['chalk'],{lines:[[magdeburg.at,derby.at]]}],
    ['1768',[.5,.5,1.05],'night',[derby],
      ['A cloudy moon','Ein Mond hinter Wolken'],
      ['Outside is full moon, inside burns one candle. Friends of science in Birmingham met at full moon, so that they could ride home safely. Wright knew some of these Lunar men.','Draußen ist Vollmond, drinnen brennt eine Kerze. Freunde der Wissenschaft in Birmingham trafen sich bei Vollmond, um sicher heimzureiten. Wright kannte einige dieser Mondmänner.'],
      ['Almost black, but never quite: brown, green and blue live in it.','Fast schwarz, aber nie ganz: Braun, Grün und Blau leben darin.'],['black','umber','prussian'],{lines:[[birmingham.at,derby.at]]}],
    ['1768',[.45,.35,.6],'lecturer',[derby],
      ['One hand on the valve','Eine Hand am Ventil'],
      ['The bird sinks down, for the air has been pumped out. If the lecturer opens the valve, it lives. He looks at us as if we had to decide. In truth a bladder was often used instead of a bird.','Der Vogel sinkt, denn die Luft ist abgepumpt. Öffnet der Vortragende das Ventil, lebt er. Er sieht uns an, als müssten wir entscheiden. In Wahrheit nahm man statt des Vogels oft eine Blase.'],
      ['A white cockatoo, far too precious for a real experiment.','Ein weißer Kakadu, viel zu kostbar für einen echten Versuch.'],['vermilion','lead','umber']],
    ['1768',[.3,.5,.62],'watchers',[derby],
      ['The lovers do not look','Das Paar schaut nicht hin'],
      ['On the left Thomas Coltman and Mary Barlow only have eyes for each other. They are friends of the painter and marry in 1769. The man in front takes the time with his watch.','Links haben Thomas Coltman und Mary Barlow nur Augen füreinander. Sie sind Freunde des Malers und heiraten 1769. Der Mann vorn misst mit seiner Uhr die Zeit.'],
      ['The nearer to the candle, the warmer the skin.','Je näher an der Kerze, desto wärmer die Haut.'],['lead','ochre','lake']],
    ['1768',[.65,.58,.6],'girls',[derby],
      ['The girl who cannot watch','Das Mädchen, das nicht hinsehen kann'],
      ['The father comforts his elder daughter, who hides her eyes. The little one looks up in wonder. On the right an old man stares at the glass with the skull and thinks of death.','Der Vater tröstet die ältere Tochter, die sich die Augen zuhält. Die Kleine schaut staunend hinauf. Rechts starrt ein alter Mann auf das Glas mit dem Schädel und denkt an den Tod.'],
      ['The candle itself stays hidden behind the glass.','Die Kerze selbst bleibt hinter dem Glas verborgen.'],['tin','vermilion','lead']],
    ['1768','easel','last',[derby,london],
      ['Sold to a doctor','An einen Arzt verkauft'],
      ['Wright shows the picture in London in 1768, and visitors are amazed. Dr Benjamin Bates buys it for 200 pounds. Ordinary people and a machine are painted here as large as saints and kings.','1768 zeigt Wright das Bild in London, und die Besucher staunen. Der Arzt Benjamin Bates kauft es für 200 Pfund. Gewöhnliche Menschen und eine Maschine sind hier so groß gemalt wie Heilige und Könige.'],
      ['Last the glints on glass, brass and watch.','Zuletzt die Funken auf Glas, Messing und Uhr.'],['tin'],{lines:[[derby.at,london.at]]}],
    ['1863','room','rest',[derby,london],
      ['The light of reason','Das Licht der Vernunft'],
      ['Wright works mostly in Derby and dies there in 1797. In 1863 the picture is given to the National Gallery. Few works show the Age of Enlightenment so well, with its hope and its cold side.','Wright arbeitet meist in Derby und stirbt dort 1797. 1863 kommt das Bild als Geschenk in die National Gallery. Kaum ein Werk zeigt das Zeitalter der Aufklärung so gut, mit seiner Hoffnung und seiner Kälte.'],
      ['The boy at the window waits. Will the cage be needed?','Der Junge am Fenster wartet. Wird der Käfig noch gebraucht?'],[],{lines:[[derby.at,london.at]],note:guessed}]
  ],
  layers:{night:work(.034,'ground','moon'),lecturer:work(.013,'pump','lecturer'),watchers:work(.014,'left','man','boy'),girls:work(.013,'father','girls','thinker','light')}
})
