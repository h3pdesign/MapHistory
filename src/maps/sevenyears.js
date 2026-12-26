export default {
  id:'sevenyears',year:1756,group:'modern',label:['1753–1763 · Seven Years’ War','1753–1763 · Siebenjähriger Krieg'],
  author:'OpenHistoricalMap · Natural Earth · Cliopatria',credit:'OpenHistoricalMap · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#seven-years-war',
  area:{id:'7',name:['Seven Years’ War','Siebenjähriger Krieg'],view:[13,51.3,4.5]},
  fill:1,span:[1753,1763],box:[-130,-10,140,72],land:[-24.5,34,60,71.2],routes:'sevenyears',
  related:['louis','revolution','india','prussia','russia','britain'],
  navies:['#navies?war=seven','The navies compared','Die Flotten im Vergleich'],
  armies:['#armies?war=seven','The armies compared','Die Armeen im Vergleich'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'sevenyears'))
}
