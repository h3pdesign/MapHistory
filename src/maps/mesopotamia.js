export default {
  id:'mesopotamia',year:-3300,group:'ancient',label:['Mesopotamia','Mesopotamien'],
  author:'OpenStreetMap · CIGS · Pleiades · O. Pedersén · AWMC · MapHistory',credit:'© OpenStreetMap · CIGS · Pleiades · O. Pedersén · AWMC · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#mesopotamia',
  overview:['#civilisations?civ=mesopotamia','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'S',name:['Mesopotamia','Mesopotamien'],view:[44,33.6,11]},
  rivers:[37.5,30,49.3,37.9],
  // Ground plans need a closer zoom than towns do.
  closeUps:[[36.7,29.2,49.6,38.2,40000]],
  span:[-3300,-539],box:[37.6,29.9,50.2,37.6],
  related:['alexander','caliphates','phoenicia'],
  load:()=>import('../mesopotamiaMap.js').then(m=>m.mesopotamiaMap)
}
