export default {
  id:'ottoman',year:1453,group:'modern',label:['1299–1699 · Ottoman Empire','1299–1699 · Osmanisches Reich'],
  author:'OpenHistoricalMap · Cliopatria · OpenStreetMap',credit:'OpenHistoricalMap · Cliopatria · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#byzantium-and-the-ottoman-empire',
  area:{id:'3',name:['Ottoman Empire','Osmanisches Reich'],view:[27,38,3.6]},
  span:[1299,1699],box:[-2.2,11.8,56.2,53.2],routes:'ottoman',
  related:['caliphates','thirty','russia'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'ottoman',1683))
}
