export default {
  id:'maya',year:250,group:'ancient',label:['The Maya','Die Maya'],
  author:'OpenStreetMap · Cliopatria',credit:'© OpenStreetMap · Cliopatria',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#the-maya',
  overview:['#civilisations?civ=maya','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'Y',name:['Maya','Maya'],view:[-90,17.4,12]},
  closeUps:[[-94.2,13,-86,22,16000]],
  span:[250,900],plans:[-1000,1697],box:[-94.2,13.5,-86.7,21.6],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'maya'))
}
