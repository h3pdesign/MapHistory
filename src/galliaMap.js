import {empireMap} from './empireMap.js'

// French history: the borders, towns and campaigns of empireMap.js. scripts/gallia.py builds the data.
const look={
  fine:true,own:true,
  tints:{1:'#6d8fc4',2:'#a9bedd',3:'#cf8478',4:'#d8b04e',5:'#74675c',6:'#b06a5c'},
  names:{1:'#1f3f78',2:'#42608f',3:'#8a2f28',4:'#7a5510',5:'#4d443a',6:'#7a2a20'},
  keys:{1:['Frankish and French rulers','Fränkische und französische Herrscher'],2:['Vassals and part kingdoms','Vasallen und Teilreiche'],3:['English rule','Englische Herrschaft'],4:['Burgundy','Burgund'],5:['Under German rule','Unter deutscher Herrschaft'],6:['Rome','Rom']}
}
export const galliaMap=draw=>empireMap(draw,'gallia',1789,look)
