export default {
  id:'china',year:-221,group:'ancient',label:['Ancient China · Han Empire','Altes China · Han-Reich'],
  author:'OpenStreetMap · Natural Earth',credit:'© OpenStreetMap · Natural Earth',source:'https://github.com/h3pdesign/MapHistory#ancient-china',
  area:{id:'C',name:['China','China'],view:[108,34,3.2]},
  rivers:[97,20,123.5,42.5],
  // The pits of the Terracotta Army and the imperial tombs need a closer zoom than towns do.
  closeUps:[[108.2,34,109.6,34.7,16000]],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'china'))
}
