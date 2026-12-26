export default {
  id:'egypt',year:-3000,group:'ancient',label:['Ancient Egypt','Altes Ägypten'],
  author:'OpenStreetMap · Pleiades',credit:'© OpenStreetMap · Pleiades',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#ancient-egypt',
  overview:['#civilisations?civ=egypt','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'E',name:['Egypt','Ägypten'],view:[31,27,6]},
  rivers:[29.4,21.9,33.4,31.7],
  // Pyramids and temples need a closer zoom than towns do.
  closeUps:[[24.6,21.8,36.2,31.75,40000]],
  span:[-3000,-30],box:[24.6,21.8,36.2,31.75],
  related:['greece','mesopotamia','alexander','rome200','africa'],
  load:()=>import('../nileMap.js').then(m=>m.nileMap)
}
