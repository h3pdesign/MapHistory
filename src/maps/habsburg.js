export default {
  id:'habsburg',year:1278,group:'modern',label:['1020–1918 · Habsburg Empire','1020–1918 · Habsburgerreich'],
  author:'OpenHistoricalMap · Cliopatria · HistoGIS · Natural Earth',credit:'OpenHistoricalMap · Cliopatria · HistoGIS · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#habsburg-empire',
  area:{id:'î',name:['Habsburg Empire','Habsburgerreich'],view:[13,46.5,4]},
  span:[1020,1922],box:[-10,35.5,28.5,55],land:[-10,35.5,28.5,55],routes:'habsburg',
  related:['medieval','renaissance','germany','netherlands','expansion','colonies','thirty','ottoman','louis','sevenyears','prussia','france','napoleon','gallia','russia','ww1'],
  empire:'line',
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'habsburg',12))
}
