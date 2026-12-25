// The lands in which the order had its castles and houses, then the realms around them.
const look={
  tints:{1:'#c0605a',4:'#d9a441',5:'#c9825f',6:'#7fa46a',7:'#7d97c6',8:'#b9707c',10:'#a5a06a'},
  names:{1:'#7a1d17',4:'#6f4c08',5:'#72391d',6:'#33521f',7:'#28457e',8:'#6b2430',10:'#4c4a22'},
  keys:{1:['Crusader states, Cyprus','Kreuzfahrerstaaten, Zypern'],4:['Aragon and Catalonia','Aragón und Katalonien'],5:['Castile and León','Kastilien und León'],6:['Portugal','Portugal'],
    7:['France','Frankreich'],8:['England and its king\'s lands','England und Länder seines Königs'],10:['Holy Roman Empire','Heiliges Römisches Reich']},
  marks:['Places: ■ castle · ✚ house · ● seat of the order or main house','Orte: ■ Burg · ✚ Haus · ● Sitz des Ordens oder Haupthaus'],
  main:1,most:6,dots:[5,8,10,13],
  // Among other maps only the castles and houses appear, because the maps of these years draw the realms.
  own:()=>false,towns:true
}
export default {
  id:'templars',year:1185,group:'medieval',label:['1119–1319 · Knights Templar','1119–1319 · Tempelritter'],
  author:'OpenHistoricalMap · Cliopatria · MapHistory',credit:'OpenHistoricalMap / Cliopatria / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#knights-templar',
  area:{id:'é',name:['Knights Templar','Tempelritter'],view:[14,42.5,6]},
  span:[1119,1325],box:[-11,29,45.5,60],routes:'templars',
  related:['crusades','caliphates','gallia','britain','germany','medieval','mongols','expansion'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'templars',1185,look))
}
