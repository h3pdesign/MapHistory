import {inValley} from './valley.js'
import town from './towns/boosenburg.js'
import {both,land} from './ruedesheim.js'
import {arc,RUBBLE} from './kit.js'

const AT=[27.2,-77.8]
export const castle=inValley(town,{river:-8.7,castles:[[0,0,15],[-27,78,24]]},{
  id:'boosenburg',name:['Boosenburg','Boosenburg'],place:['Rüdesheim, Germany','Rüdesheim, Deutschland'],spot:[7.91813,49.97836],zero:84,office:'ie',park:60,reach:120,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  level:[[arc(-23,44,92,0,360,40),land(AT)]],clear:(x,z)=>Math.hypot(x+AT[0]-8,z+AT[1]+30)<74,mini:{view:[[-4,21,-2],200,12,104],foot:3},
  soil:{uGrass:'#728546',uDry:'#8f8a5c',uSoil:'#8b7a62',uRock:'#7d7265',uTree:'#4a6033',uPath:'#b0a690',uWater:'#4f6558'},look:{wall:['#918a7d',RUBBLE]},
  more:(k,ground,p)=>k.using({ink:'#918a7d',kind:RUBBLE},()=>both(k,ground,p,AT,true)),
  about:['The ground plan and the heights follow the plans and sections by August von Cohausen, published by Ferdinand Luthmer in 1902 and laid on the map of today. Only the keep is left of what they show. Its lowest metres lie hidden today, their share is estimated from photographs like the villa beside it.','Grundriss und Höhen folgen den Plänen und Schnitten von August von Cohausen, die Ferdinand Luthmer 1902 veröffentlichte, gelegt auf die heutige Karte. Von dem, was sie zeigen, steht nur noch der Bergfried. Seine untersten Meter sind heute verdeckt, ihr Anteil ist wie die Villa daneben nach Fotografien geschätzt.'],
  stages:[[2025,['Today','Heute'],['The keep, the villa beside it and the vineyards.','Der Bergfried, die Villa daneben und die Weinberge.']]],
  home:[[-4,18,-2],205,8,84],
  sights:[[['Keep','Bergfried'],[-10,22,-4],238,2,50],[['Villa and terrace','Villa und Terrasse'],[0,10,6],180,6,44],[['Both castles','Beide Burgen'],[-14,14,36],32,16,120],[['From above','Von oben'],[-2,10,0],200,52,90]],
  story:[
    ['Knights of Rüdesheim built this castle, probably in the 12th century, a stone\'s throw above the Brömserburg. After a feud with the archbishop of Mainz it became his fief in the 1270s.','Ritter von Rüdesheim bauten diese Burg wohl im 12. Jahrhundert, einen Steinwurf oberhalb der Brömserburg. Nach einer Fehde mit dem Mainzer Erzbischof wurde sie in den 1270er Jahren dessen Lehen.'],
    ['The family Boos of Waldeck inherited it in 1474 and gave it its name.','Die Familie Boos von Waldeck erbte sie 1474 und gab ihr den Namen.'],
    ['It was a ruin when a count of Schönborn bought it in 1830. The keep was repaired in 1991. The estate is private.','Sie war eine Ruine, als ein Graf von Schönborn sie 1830 kaufte. Der Bergfried wurde 1991 instand gesetzt. Das Anwesen ist in Privatbesitz.']],
  sources:[['Rüdesheim: Boosenburg','https://www.ruedesheim.de/en/rhine-culture/boosenburg-oberburg-castle/poi.html'],['Burgenwelt: Boosenburg','https://burgenwelt.org/deutschland/boosenburg/Burgenwelt-Boosenburg-Deutschland.pdf'],['Luthmer: Die Bau- und Kunstdenkmäler des Rheingaues, 1902 (ground plans and sections)','https://commons.wikimedia.org/wiki/Category:Boosenburg']]
})
