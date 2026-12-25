export default {
  id:'louis',year:1643,group:'modern',label:['1643–1715 · Louis XIV','1643–1715 · Ludwig XIV.'],
  author:'OpenHistoricalMap · Atlas Ancien Régime · Cliopatria',credit:'OpenHistoricalMap / Atlas Ancien Régime / Seshat / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#louis-xiv',
  area:{id:'8',name:['France under Louis XIV','Frankreich unter Ludwig XIV.'],view:[4,47.5,4.5]},
  closeUps:[[-5.5,42,11.5,53,480],[2.072,48.789,2.15,48.824,80000]],
  // In the view of all maps the Thirty Years' War map shows the years to 1648.
  fill:1,span:[1649,1715],box:[-11,34,42,71.4],routes:'louis',
  related:['thirty','sevenyears','northern','france'],
  empire:'line',
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'louis'))
}
