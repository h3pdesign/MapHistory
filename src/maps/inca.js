export default {
  id:'inca',year:1530,group:'medieval',label:['1530 · Inca Empire','1530 · Inkareich'],
  author:'OpenStreetMap · UNESCO · Cliopatria',credit:'© OpenStreetMap · UNESCO · Cliopatria',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#inca-empire',
  overview:['#civilisations?civ=andes','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'I',name:['Inca','Inka'],view:[-73,-16,4]},
  closeUps:[[-82,-36,-62,2.5,32000]],
  span:[1438,1533],plans:[1200,1572],box:[-81.3,-35.9,-62.5,1.1],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'inca'))
}
