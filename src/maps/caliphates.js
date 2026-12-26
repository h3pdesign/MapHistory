export default {
  id:'caliphates',year:750,group:'medieval',label:['622–1258 · The Caliphates','622–1258 · Die Kalifate'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#the-caliphates',
  overview:['#civilisations?civ=caliphates','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'L',name:['Islam and the Caliphates','Islam und die Kalifate'],view:[36,31,2.3]},
  span:[622,1258],box:[-18,5,90,48],routes:'caliphates',
  related:['mongols','india','africa','medieval'],
  load:()=>import('../caliphateMap.js').then(m=>m.caliphateMap)
}
