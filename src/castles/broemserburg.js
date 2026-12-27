import {inValley} from './valley.js'
import town from './towns/broemserburg.js'
import {both,land} from './ruedesheim.js'
import {arc,RUBBLE} from './kit.js'

const AT=[0,0]
export const castle=inValley(town,{river:-8.7,castles:[[27,-78,15]]},{
  id:'broemserburg',name:['Brömserburg','Brömserburg'],place:['Rüdesheim, Germany','Rüdesheim, Deutschland'],spot:[7.91775,49.97766],zero:84,office:'ie',park:60,reach:120,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  level:[[arc(4,-34,92,0,360,40),land(AT)]],clear:(x,z)=>Math.hypot(x+AT[0]-8,z+AT[1]+30)<74,mini:{view:[[0,9,0],125,14,72],foot:0},
  soil:{uGrass:'#728546',uDry:'#8f8a5c',uSoil:'#8b7a62',uRock:'#7d7265',uTree:'#4a6033',uPath:'#b0a690',uWater:'#4f6558'},look:{wall:['#918a7d',RUBBLE]},
  more:(k,ground,p)=>k.using({ink:'#918a7d',kind:RUBBLE},()=>both(k,ground,p,AT,false)),
  about:['The ground plan and the heights follow the plans and sections by August von Cohausen, published by Ferdinand Luthmer in 1902 and laid on the map of today. The broken edges at the south-east corner and the windows are read off photographs. No open survey was at hand, so the slope of the ground is only known roughly.','Grundriss und Höhen folgen den Plänen und Schnitten von August von Cohausen, die Ferdinand Luthmer 1902 veröffentlichte, gelegt auf die heutige Karte. Die Bruchkanten an der Südostecke und die Fenster sind von Fotografien abgelesen. Eine offene Vermessung war nicht verfügbar, daher ist die Neigung des Geländes nur grob bekannt.'],
  stages:[[2025,['Today','Heute'],['The castle as it has stood since the blast of 1640, repaired in the 19th century.','Die Burg, wie sie seit der Sprengung von 1640 steht, ausgebessert im 19. Jahrhundert.']]],
  home:[[2,9,0],222,14,72],
  sights:[[['Gate side','Torseite'],[-12,8,6],248,5,46],[['Broken corner','Gesprengte Ecke'],[10,10,4],128,10,50],[['Rhine front with balcony','Rheinfront mit Balkon'],[2,9,12],195,5,44],[['Both castles','Beide Burgen'],[10,12,-36],212,12,120],[['From above','Von oben'],[0,8,0],170,56,72]],
  story:[
    ['Archbishops of Mainz stayed here and took toll from ships, until the new castle Ehrenfels took over that task around 1220. The knights of Rüdesheim held it afterwards as a fief, later the Brömser family, whose name it kept.','Erzbischöfe von Mainz wohnten hier und kassierten Zoll von den Schiffen, bis um 1220 die neue Burg Ehrenfels das übernahm. Danach hatten die Ritter von Rüdesheim sie als Lehen, später die Familie Brömser, deren Name blieb.'],
    ['French troops took the castle in the Thirty Years\' War and blew up part of it as they left in 1640.','Französische Truppen besetzten die Burg im Dreißigjährigen Krieg und sprengten bei ihrem Abzug 1640 einen Teil.'],
    ['The counts of Ingelheim made rooms in the ruin from 1806 on. Goethe, Mendelssohn and Paganini came to see it. A museum of wine filled it from 1949 to 2017.','Ab 1806 richteten die Grafen von Ingelheim in der Ruine Wohnräume ein. Goethe, Mendelssohn und Paganini besuchten sie. Von 1949 bis 2017 war hier ein Weinmuseum.']],
  sources:[['KuLaDig: Brömserburg','https://www.kuladig.de/Objektansicht/Drucken/KLD-327233'],['Burgenwelt: Brömserburg','https://burgenwelt.org/deutschland/broemser/Burgenwelt-Broemserburg-Deutschland.pdf'],['Luthmer: Die Bau- und Kunstdenkmäler des Rheingaues, 1902 (ground plans and sections)','https://commons.wikimedia.org/wiki/Category:Brömserburg']]
})
