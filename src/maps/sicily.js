// The states of the south from the first Norman knights to Frederick II, then the empires around them.
const look={
  tints:{1:'#a4321f',4:'#d98a4e',5:'#a5a06a',6:'#a88bb5',7:'#7fa46a',8:'#7d97c6',10:'#d3bd74',11:'#c9a0a0'},
  names:{1:'#7a1d17',4:'#74330f',5:'#4c4a22',6:'#4f3560',7:'#33521f',8:'#28457e',10:'#5e4a12',11:'#6b3a3a'},
  keys:{4:['Normans, Kingdom of Sicily','Normannen, Königreich Sizilien'],5:['Lombard principalities','Langobardische Fürstentümer'],6:['Byzantine Empire','Byzantinisches Reich'],7:['Muslim Sicily','Muslimisches Sizilien'],
    8:['Naples, Gaeta, Amalfi','Neapel, Gaeta, Amalfi'],10:['Holy Roman Empire','Heiliges Römisches Reich'],11:['Papal States','Kirchenstaat']},
  marks:['Places: ■ castle · ✚ church or abbey · ● seat of a ruler · ○ town','Orte: ■ Burg · ✚ Kirche oder Abtei · ● Herrschersitz · ○ Stadt'],
  // From afar only the way from Normandy, the conquest of Sicily and the wars of Roger II, the rest close up or for a shorter time.
  main:4,most:6,lead:['hauteville','sicily1061','roger1127'],dots:[5,13,34,75],
  // Among other maps only the towns and castles appear, because the maps of these years draw the realms.
  own:()=>false,towns:true
}
export default {
  id:'sicily',year:1150,group:'medieval',label:['999–1250 · Normans in Sicily and southern Italy','999–1250 · Normannen in Sizilien und Süditalien'],
  author:'MapHistory after Treccani, OpenHistoricalMap and Cliopatria',credit:'Borders: OpenHistoricalMap (ODbL) and Cliopatria (CC BY 4.0)',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#normans-in-sicily-and-southern-italy',
  area:{id:'ò',name:['Norman Sicily','Normannisches Sizilien'],view:[14.5,39.3,20]},
  span:[999,1250],box:[4,30.5,31,47.5],routes:'sicily',
  related:['normandy','medieval','byzantium','caliphates','crusades','templars','germany','christianity','orders','vikings','africa'],empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'sicily',1150,look))
}
