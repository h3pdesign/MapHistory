export default {
  id:'china',year:-221,group:'ancient',label:['Ancient China · Han Empire','Altes China · Han-Reich'],
  author:'OpenStreetMap · Natural Earth',credit:'© OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#ancient-china',
  overview:['#civilisations?civ=china','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'C',name:['China','China'],view:[108,34,3.2]},
  rivers:[97,20,123.5,42.5],
  // The pits of the Terracotta Army, the imperial tombs and the Forbidden City need a closer zoom than towns do.
  closeUps:[[108.2,34,109.6,34.7,16000],[118.65,31.95,118.93,32.15,16000],[116.2,39.75,116.6,40.05,16000],[116.9,35.5,117.1,35.7,16000],[73,20,124,45,1500]],
  span:[-221,220],box:[73,16.8,134.4,50.7],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'china'))
}
