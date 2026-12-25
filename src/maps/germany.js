export default {
  id:'germany',year:962,theme:'countries',group:'medieval',label:['843 to today · Germany and the Holy Roman Empire','843 bis heute · Deutschland und das Heilige Römische Reich'],
  author:'OpenHistoricalMap · Cliopatria · Cantoni/Mohr/Weigand · HistoGIS · Viabundus · Wikidata',credit:'OpenHistoricalMap · Cliopatria · Cantoni/Mohr/Weigand · HistoGIS · Viabundus · Wikidata · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#german-history',
  area:{id:'d',name:['Germany and the Holy Roman Empire','Deutschland und Heiliges Römisches Reich'],view:[10.6,50.4,7]},
  closeUps:[[5.8,47.2,15.1,55.1,16000]],
  lead:1,span:[843,2026],box:[2.5,41.5,23,56],land:[5.8,47.2,17,55.1],routes:'germany',
  related:['migrations','vikings','medieval','byzantium','renaissance','thirty','louis','northern','sevenyears','napoleon','france','prussia','denmark','ww1','ww2'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'germany'))
}
