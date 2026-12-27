import {surveyed} from './survey.js'
import {ASHLAR} from './kit.js'

export const castle=surveyed({
  id:'johannisburg',name:['Johannisburg Palace','Schloss Johannisburg'],place:['Germany','Deutschland'],spot:[9.14167,49.97603],zero:131,survey:110,
  look:{wall:['#a5745f',ASHLAR],trim:'#b8917c',eaves:.5,windows:{wide:1.35,high:2.1,every:4,story:5},dormers:{every:8,w:1.6,h:1.8},parts:[
    [0,-45,{name:['Palace','Schloss'],text:['Four equal wings of red sandstone and four towers around a square court. In the north wing stands the keep of the castle that burned in 1552.','Vier gleiche Flügel aus rotem Sandstein und vier Türme um einen quadratischen Hof. Im Nordflügel steht der Bergfried der Burg, die 1552 niederbrannte.']}],
    [-60,0,{windows:null}],
    [30,78,{windows:null}]
  ]},
  stages:[[2025,['Today','Heute'],['The second residence of the archbishops of Mainz above the Main, rebuilt after the war.','Die zweite Residenz der Mainzer Erzbischöfe über dem Main, nach dem Krieg wieder aufgebaut.']]],
  home:[[0,12,4],205,18,210],
  sights:[[['From the Main','Vom Main'],[-10,12,10],225,6,210],[['Court','Hof'],[0,8,0],150,48,130],[['Corner tower','Eckturm'],[46,20,40],140,10,95],[['From above','Von oben'],[0,0,0],160,60,210]],
  story:[['Archbishop Johann Schweikard of Kronberg had the palace built from 1605 where his castle had burned in the war of 1552. Georg Ridinger of Strasbourg planned a square so regular that it looks the same from every side; only the old keep breaks the order. It was consecrated on 17 February 1614.','Erzbischof Johann Schweikard von Kronberg ließ das Schloss ab 1605 dort bauen, wo seine Burg im Krieg von 1552 verbrannt war. Der Straßburger Georg Ridinger plante ein so regelmäßiges Viereck, dass es von jeder Seite gleich aussieht. Nur der alte Bergfried stört die Ordnung. Am 17. Februar 1614 wurde es geweiht.'],
    ['The last elector had the rooms made classical by Emanuel Herigoyen. The palace burned out in 1945 and was rebuilt from 1954 to 1964. It holds paintings of the Cranach workshop and a large collection of cork models of Rome’s ruins.','Der letzte Kurfürst ließ die Räume von Emanuel Herigoyen klassizistisch umgestalten. 1945 brannte das Schloss aus, von 1954 bis 1964 wurde es wieder aufgebaut. Es zeigt Bilder aus der Werkstatt Cranachs und eine große Sammlung von Korkmodellen römischer Ruinen.']],
  sources:[['Bavarian Palace Administration: building history','https://www.schloesser-aschaffenburg.de/deutsch/johannisburg/baugeschichte.htm']]
})
