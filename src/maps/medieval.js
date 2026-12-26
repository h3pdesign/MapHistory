export default {
  id:'medieval',year:1400,group:'medieval',label:['1400 · Medieval Europe','1400 · Europa im Mittelalter'],
  author:'OpenHistoricalMap · Viabundus · Cliopatria · Villuga',credit:'OpenHistoricalMap · Viabundus · Cliopatria · Oksanen/Brookes · Ferreira-Lopes · Itiner-e',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#medieval-europe',
  overview:['#civilisations?civ=europe','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'D',name:['Medieval Europe','Europa im Mittelalter'],view:[10,48.5,4]},
  fill:1,span:[1101,1469],box:[-24.5,34.6,60,71.2],
  related:['renaissance','mongols','britain','denmark'],
  load:()=>import('../medievalMap.js').then(m=>draw=>m.medievalMap(draw))
}
