export default {
  id:'orders',year:1200,group:'medieval',label:['270 to today · Christian monastic orders','270 bis heute · Christliche Orden'],
  author:'Wikidata · MapHistory',credit:'Wikidata / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#christian-monastic-orders',
  area:{id:'ú',name:['Christian monastic orders','Christliche Orden'],view:[8,47,5],years:[1050,1200]},
  // The houses lie over the maps of their time and never replace them.
  span:[270,2026],over:true,routes:'orders',aqueducts:false,
  related:['christianity','byzantium','medieval','crusades','templars','gallia','germany','britain','denmark','prussia','russia','renaissance','leonardo','expansion','colonies','japan','revolution','napoleon','egypt','usa','canada','ww2'],
  load:()=>import('../ordersMap.js').then(m=>draw=>m.ordersMap(draw))
}
