export default {
  id:'prussia',year:1701,group:'modern',label:['1226–1947 · Prussia','1226–1947 · Preußen'],
  author:'OpenHistoricalMap · Cliopatria · HistoGIS · Natural Earth',credit:'OpenHistoricalMap · Cliopatria · HistoGIS · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#prussia',
  area:{id:'p',name:['Prussia','Preußen'],view:[14.5,52.7,5.6]},
  span:[1226,1947],box:[5.8,49,23,56],land:[5.8,49,23,56],routes:'prussia',
  related:['medieval','renaissance','thirty','northern','sevenyears','napoleon','denmark','louis','france','russia','germany','ww1','ww2'],
  empire:'line',
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'prussia',12))
}
