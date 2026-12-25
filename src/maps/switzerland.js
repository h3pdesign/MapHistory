export default {
  id:'switzerland',year:1513,theme:'countries',group:'modern',label:['History of Switzerland · Confederation to today','Geschichte der Schweiz · Eidgenossenschaft bis heute'],
  author:'geoBoundaries · Overture Maps · Wikidata',credit:'geoBoundaries (CC BY 4.0) · © OpenStreetMap contributors, Overture Maps (ODbL) · Wikidata (CC0)',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#switzerland',
  // The whole history of Switzerland: the Confederation with its allied and subject lands by year, towns, routes, events.
  area:{id:'ì',name:['Switzerland','Schweiz'],view:[8.25,46.8,60]},
  closeUps:[[5.9,45.75,10.55,47.85,16000]],
  span:[-13000,2026],box:[5.9,45.7,10.6,47.9],routes:'switzerland',related:['rome200','migrations','christianity','orders','medieval','gothic','habsburg','germany','renaissance','reformation','venice','peasants','thirty','france','napoleon','gallia','ww1','ww2'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'switzerland'))
}
