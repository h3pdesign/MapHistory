// Each large state of Italy has a colour. The smaller courts share one, in three tints.
const look={
  tints:{4:'#b8514a',5:'#7d97c6',6:'#d9a441',7:'#6b5a66',8:'#a59a5c',10:'#c9825f',11:'#7fa46a',12:'#5f9c95',13:'#b08bb8'},
  shades:{8:['#a59a5c','#bfae74','#8f9460']},
  names:{4:'#7a1d17',5:'#28457e',6:'#6f4c08',7:'#33242e',8:'#4c4a22',10:'#72391d',11:'#33521f',12:'#1d534d',13:'#5c3566'},
  keys:{4:['Milan under the Sforza','Mailand unter den Sforza'],11:['Florence','Florenz'],12:['Venice','Venedig'],13:['Papal States','Kirchenstaat'],10:['Naples','Neapel'],5:['France','Frankreich'],
    6:['Aragon, from 1516 Spain','Aragón, ab 1516 Spanien'],7:['Cesare Borgia','Cesare Borgia'],8:['Smaller states','Kleinere Staaten']},
  marks:['Places: ● Leonardo lived or worked here at this time','Orte: ● Leonardo lebte oder arbeitete zu dieser Zeit hier'],
  main:4,dots:[5,11,24,60],
  // Among other maps only his places and the finer Italian states appear.
  own:kind=>kind&&kind!==5&&kind!==6,towns:true
}
export default {
  id:'leonardo',year:1500,theme:'culture',group:'modern',label:['1452–1519 · Leonardo da Vinci','1452–1519 · Leonardo da Vinci'],
  author:'OpenHistoricalMap · Natural Earth · Cliopatria · MapHistory',credit:'OpenHistoricalMap / Natural Earth / Cliopatria / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#leonardo-da-vinci-and-his-time',
  area:{id:'ó',name:['Leonardo da Vinci and his time','Leonardo da Vinci und seine Zeit'],view:[11.2,44,17]},
  overview:['#history?inventions=leonardo','His machines to try, in the museum of inventions','Seine Maschinen zum Ausprobieren, im Museum der Erfindungen'],
  span:[1452,1519],box:[-6,35.5,33,54],routes:'leonardo',
  related:['renaissance','medieval','gallia','germany','ottoman','expansion'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'leonardo',1500,look))
}
