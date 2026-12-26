export default {
  id:'aztec',year:1519,group:'medieval',label:['1519 · Aztec Empire','1519 · Aztekenreich'],
  author:'OpenStreetMap · Cliopatria',credit:'© OpenStreetMap · Cliopatria',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#aztec-empire',
  overview:['#civilisations?civ=mexico','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'Z',name:['Aztecs','Azteken'],view:[-98.3,18.6,13]},
  closeUps:[[-105,14,-94,23,16000]],
  span:[1428,1521],plans:[-100,1521],box:[-104.2,14.5,-91.8,21.7],
  related:['maya','inca'],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'aztec'))
}
