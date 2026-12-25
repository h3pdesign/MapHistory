export default {
  id:'renaissance',year:1494,theme:'culture',group:'modern',label:['1494 · Renaissance Europe','1494 · Europa in der Renaissance'],
  author:'OpenHistoricalMap · Cliopatria',credit:'OpenHistoricalMap · Cliopatria',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#renaissance-europe',
  area:{id:'5',name:['Renaissance','Renaissance'],view:[11,46,5]},
  fill:1,span:[1470,1577],box:[-24.5,34.6,60,71.2],routes:'renaissance',
  related:['ottoman','thirty','aztec'],
  load:()=>import('../renaissanceMap.js').then(m=>m.renaissanceMap)
}
