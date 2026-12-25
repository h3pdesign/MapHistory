// Venice from the first doge to the last: the lagoon, the mainland and the lands overseas.
const look={
  tints:{1:'#b5322b',2:'#dd9a86',4:'#6a9a72',5:'#a88ab0',6:'#7f9cc9'},
  names:{1:'#7a1a17',2:'#86402f',4:'#1f5230',5:'#5d3a68',6:'#2a4878'},
  keys:{1:['Republic of Venice','Republik Venedig'],2:['Venetian lords, protection','Venezianische Herren, Schutz'],4:['Ottomans','Osmanen'],5:['Byzantium','Byzanz'],6:['Genoa','Genua']},
  marks:['Red dots: seat of the doge and towns · squares: fortresses · crosses: quarters of merchants abroad','Rote Punkte: Sitz des Dogen und Städte · Quadrate: Festungen · Kreuze: Viertel der Kaufleute im Ausland'],
  main:1,most:5,lead:['romania','alexandria','flanders'],
  // The mainland is small, so its colour has to last until the towns are close.
  fade:2.1,
  // Byzantium, the Ottomans, the Renaissance and others draw these lands among all maps.
  own:()=>false,towns:true
}
export default {
  id:'venice',year:1495,group:'medieval',label:['697–1797 · Republic of Venice','697–1797 · Republik Venedig'],
  author:'OpenHistoricalMap · Cliopatria · MapHistory',credit:'OpenHistoricalMap / Cliopatria / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#republic-of-venice',
  area:{id:'è',name:['Republic of Venice','Republik Venedig'],view:[20,40.9,10.5]},
  span:[697,1797],box:[8.6,34.2,36.4,47.3],routes:'venice',
  related:['byzantium','crusades','ottoman','renaissance','medieval','leonardo','habsburg','mongols','france','naval'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'venice',1495,look))
}
