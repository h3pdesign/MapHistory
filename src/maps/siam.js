export default {
  id:'siam',year:1210,theme:'countries',group:'medieval',label:['50–today · Khmer Empire and Thailand','50–heute · Khmer-Reich und Thailand'],
  author:'Cliopatria · Natural Earth · OpenStreetMap',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#khmer-empire-and-thailand',
  overview:['#civilisations?civ=khmer','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'y',name:['Khmer Empire and Thailand','Khmer-Reich und Thailand'],view:[102.6,13.6,5.2]},
  span:[50,2026],box:[92,0,110,22],land:[92,0,110,22],routes:'siam',
  closeUps:[[100.41,13.68,100.59,13.83,16000],[103.7,13.28,104.04,13.52,16000],[100.5,14.3,100.64,14.41,16000],[99.66,16.97,99.75,17.06,16000]],
  related:['china','india','mongols','expansion','empire','louis','gallia','ww2'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'siam',12))
}
