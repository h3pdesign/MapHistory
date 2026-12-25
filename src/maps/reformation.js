// The public church of each realm, set by its ruler or its estates, then the towns of the Reformation and of the Catholic reform.
const look={
  tints:{1:'#d3a13c',2:'#4f78bd',3:'#3f9a86',4:'#8d6cc0',5:'#b58f86',6:'#a9998f',7:'#a3ab86'},
  names:{1:'#6b4708',2:'#1f3d70',3:'#14564a',4:'#4b2f78',5:'#6a3f36',6:'#54473f',7:'#4d5533'},
  keys:{1:['Catholic','Katholisch'],2:['Lutheran','Lutherisch'],3:['Reformed','Reformiert'],4:['Church of England','Kirche von England'],5:['Several churches side by side','Mehrere Kirchen nebeneinander'],6:['Orthodox','Orthodox'],7:['Muslim rule','Muslimische Herrschaft']},
  marks:['The colour shows the public church of a land, not what everyone there believed.\nPlaces: ● centre of the Reformation · ○ town that joined it · ■ Catholic reform','Die Farbe zeigt die öffentliche Kirche eines Landes, nicht den Glauben aller Menschen dort.\nOrte: ● Zentrum der Reformation · ○ Stadt der Reformation · ■ katholische Reform'],
  eras:[[1517,1530,'Beginnings','Anfänge'],[1531,1555,'War and peace','Krieg und Frieden'],[1556,1580,'Geneva and Trent','Genf und Trient'],[1581,1618,'Two camps','Zwei Lager']],
  main:1,most:6,dots:[4,9,22,45],
  // Among other maps only the places and journeys appear, because the maps of these years draw the realms.
  fine:true,faith:true,own:()=>false,towns:true
}
export default {
  id:'reformation',year:1560,theme:'culture',group:'modern',label:['1517–1618 · Reformation','1517–1618 · Reformation'],
  author:'OpenHistoricalMap · Cliopatria · MapHistory',credit:'OpenHistoricalMap / Cliopatria / Cantoni et al. / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#reformation',
  area:{id:'í',name:['Reformation','Reformation'],view:[10,50.5,6]},
  span:[1517,1618],box:[-25,35,46,71],over:true,routes:'reformation',
  related:['christianity','orders','renaissance','leonardo','germany','thirty','habsburg','prussia','gallia','britain','stuart','netherlands','denmark'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'reformation',1560,look))
}
