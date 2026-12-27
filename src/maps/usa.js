export default {
  id:'usa',year:1803,theme:'countries',group:'modern',label:['History of the USA · colonies to today','Geschichte der USA · Kolonien bis heute'],
  author:'Natural Earth · Wikidata · MapHistory',credit:'Natural Earth / Wikidata / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#history-of-the-united-states',
  area:{id:'ä',name:['History of the USA','Geschichte der USA'],view:[-97,38.5,4.2]},
  closeUps:[[-125,24,-66.5,49.5,480],[-74.27,40.48,-73.69,40.93,16000],[-122.57,37.68,-122.3,37.86,16000],[-71.2,42.27,-70.95,42.44,16000],[-77.15,38.8,-76.9,39.02,16000],[-75.25,39.88,-75.05,40.03,16000],[-87.75,41.78,-87.5,41.98,16000]],
  lead:1,span:[1565,2026],box:[-125,24.4,-66.8,49.4],routes:'usa',
  related:['expansion','empire','britain','gallia','louis','pirates','sevenyears','revolution','france','napoleon','bolivar','russia','civilwar','inventions','naval','ww1','ww2'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'usa','usa',Infinity))
}
