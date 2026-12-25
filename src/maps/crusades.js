// The four states of the crusaders in the Levant, then the lands that lasted longer.
const look={
  tints:{1:'#c0605a',2:'#4f9a8a',3:'#6f8fc4',4:'#9a7bb5',5:'#d2954a',6:'#6b7080',7:'#93a5c8',8:'#9db06a'},
  names:{1:'#7a1d17',2:'#1c574b',3:'#1f3f7a',4:'#4f2f73',5:'#7c4709',6:'#30343f',7:'#3b4d78',8:'#46562a'},
  keys:{1:['Kingdom of Jerusalem','Königreich Jerusalem'],2:['County of Tripoli','Grafschaft Tripolis'],3:['Principality of Antioch','Fürstentum Antiochia'],
    4:['County of Edessa','Grafschaft Edessa'],5:['Kingdom of Cyprus','Königreich Zypern'],6:['Hospitallers, Smyrna','Johanniter, Smyrna'],
    7:['Latin Greece','Lateinisches Griechenland'],8:['Armenian Cilicia','Armenisches Kilikien']},
  main:1,most:8
}
export default {
  id:'crusades',year:1185,group:'medieval',label:['1095–1522 · Crusades','1095–1522 · Kreuzzüge'],
  author:'OpenHistoricalMap · Cliopatria · MapHistory',credit:'OpenHistoricalMap / Cliopatria / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#crusades-and-crusader-states',
  area:{id:'k',name:['Crusades','Kreuzzüge'],view:[34.6,34.2,15]},
  span:[1095,1522],box:[10,25.5,47.5,48],routes:'crusades',
  related:['medieval','byzantium','caliphates','ottoman','gallia','germany','britain','mongols','prussia','denmark'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'crusades',1185,look))
}
