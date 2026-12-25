export default {
  id:'southasia',year:1764,group:'modern',label:['1764–today · States of South Asia','1764–heute · Die Staaten Südasiens'],
  author:'Cliopatria · OpenHistoricalMap · Natural Earth',credit:'Cliopatria · OpenHistoricalMap · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#states-of-south-asia',
  span:[1764,2026],box:[60,5,98,39],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'southasia',12,false))
}
