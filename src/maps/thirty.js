export default {
  id:'thirty',year:1618,group:'modern',label:['1618–1648 · Thirty Years’ War','1618–1648 · Dreißigjähriger Krieg'],
  author:'OpenHistoricalMap · HistoGIS · Seshat · Natural Earth · MapHistory',credit:'OpenHistoricalMap / HistoGIS / Seshat / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#thirty-years-war',
  area:{id:'T',name:['Thirty Years’ War','Dreißigjähriger Krieg'],view:[11,50.8,7]},
  closeUps:[[0,43,24,59.5,480]],
  fill:1,span:[1618,1648],box:[-6,42,32,66],routes:'thirty',
  related:['louis','northern','denmark','prussia'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'thirty'))
}
