const look={
  tints:{1:'#23466e',4:'#d8b96a',5:'#7fa58c',6:'#a9a9a2',7:'#c98f8f',8:'#a88d6d',10:'#b79fc0'},
  names:{1:'#23466e',4:'#6b5216',5:'#2f5540',6:'#4a4a45',7:'#7c3b3b',8:'#5d4527',10:'#5b4168'},
  keys:{4:['Holy Roman Empire','Heiliges Römisches Reich'],5:['Kingdoms of Scandinavia','Königreiche Skandinaviens'],6:['Teutonic Order and Livonia','Deutscher Orden und Livland'],
    7:['England','England'],8:['Novgorod and Moscow','Nowgorod und Moskau'],10:['Poland and Lithuania','Polen und Litauen']},
  marks:['Places: blue ● Hanseatic town · red ● great office (Kontor) · ■ trading post · ○ other town','Orte: blaues ● Hansestadt · rotes ● Kontor · ■ Niederlassung · ○ andere Stadt'],
  // From afar only the leading towns, the great offices and the three main trades, the rest close up or for a shorter time.
  main:1,most:6,lead:['axis1250','bergen1350','bay1370'],dots:[5,14,55,95],own:()=>false,towns:true
}
export default {
  id:'hanse',year:1398,group:'medieval',label:['1143–1669 · Hanseatic League','1143–1669 · Hanse'],
  author:'MapHistory after Wikidata and Viabundus, borders after Cliopatria and OpenHistoricalMap',credit:'Towns: Wikidata (CC0) and Viabundus (CC BY 4.0) · Borders: Cliopatria (CC BY 4.0)',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#hanseatic-league',
  area:{id:'û',name:['Hanseatic League','Hanse'],view:[12.5,55.2,12]},
  span:[1143,1669],box:[-11,46,42,66],routes:'hanse',
  related:['medieval','germany','denmark','prussia','netherlands','russia','britain','renaissance','habsburg','thirty','vikings'],empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'hanse',1398,look))
}
