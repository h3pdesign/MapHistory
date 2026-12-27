import {surveyed} from './survey.js'
import {PLASTER} from './kit.js'

export const castle=surveyed({
  id:'burghausen',name:['Burghausen Castle','Burg Burghausen'],place:['Germany','Deutschland'],spot:[12.82923,48.15641],zero:413,survey:215,reach:200,
  look:{wall:['#d6c5a3',PLASTER],trim:'#bda680',windows:{wide:1,high:1.5,every:3.8,story:3.8},parts:[
    [-38,64,{name:['Palas','Palas'],text:['Home of the dukes, today a museum. Its roof has a platform with a view over the Salzach to Austria.','Wohnung der Herzöge, heute Museum. Auf dem Dach blickt man über die Salzach nach Österreich.']}],
    [-13,49,{windows:{kind:'pointed',high:3,story:9},name:['Chapel of Saint Elizabeth','Burgkapelle St. Elisabeth'],text:['The inner chapel of the 13th century.','Die innere Kapelle aus dem 13. Jahrhundert.']}],
    [20,30,{name:['Main castle','Hauptburg'],text:['Hall and Bower around the innermost court, begun under Heinrich XIII.','Dürnitz und Kemenate um den innersten Hof, unter Heinrich XIII. begonnen.']}],
    [50,-40,{name:['Armoury','Zeughaus'],text:['Three storeys for corn and guns, with an inscription of 1427.','Drei Geschosse für Korn und Geschütze, mit einer Inschrift von 1427.']}],
    [-17,-36,{windows:{every:6,story:6},name:['Saint George’s Gate','Georgstor'],text:['Georg the Rich closed the inner castle with this gate in 1494.','Georg der Reiche schloss 1494 mit diesem Tor die innere Burg.']}]
  ]},
  stages:[[2025,['Today','Heute'],['The southern end of the castle ridge. The other courts go on to the north beyond the edge of the model.','Das südliche Ende des Burgbergs. Die übrigen Höfe setzen sich nach Norden über den Rand des Modells hinaus fort.']]],
  home:[[0,2,20],140,22,260],
  sights:[[['Main castle','Hauptburg'],[-10,6,45],150,24,140],[['Over the Salzach','Über der Salzach'],[0,0,20],115,9,270],[['Along the ridge','Den Bergrücken entlang'],[20,4,-40],190,22,220],[['Inner court','Innerer Burghof'],[-10,6,45],60,52,95],[['From above','Von oben'],[0,0,0],180,60,420]],
  story:[['On a rock between the Salzach and the Wöhrsee six courts follow one another, each closed by its own gate, ditch and drawbridge. With 1,051 metres it is called the longest castle of the world.','Auf einem Felsrücken zwischen Salzach und Wöhrsee folgen sechs Höfe aufeinander, jeder mit eigenem Tor, Graben und Zugbrücke. Mit 1.051 Metern gilt sie als längste Burg der Welt.'],
    ['Duke Heinrich XIII built the main castle in the second half of the 13th century. The dukes of Lower Bavaria kept their treasure, their wives and their prisoners here. Georg the Rich, afraid of the Turks and the emperor, made it stronger until his death in 1503.','Herzog Heinrich XIII. baute die Hauptburg in der zweiten Hälfte des 13. Jahrhunderts. Die Herzöge von Niederbayern bewahrten hier ihren Schatz, ihre Frauen und ihre Gefangenen. Georg der Reiche verstärkte sie bis zu seinem Tod 1503.']],
  sources:[['Visit Burghausen: the courts of the castle','https://visit-burghausen.com/weltlaengste-burg/burghoefe']]
})
