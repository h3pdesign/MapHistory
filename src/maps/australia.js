export default {
  id:'australia',year:1901,theme:'countries',group:'modern',label:['History of Australia · Ice Age to today','Geschichte Australiens · Eiszeit bis heute'],
  author:'Natural Earth · Wikidata · MapHistory',credit:'Natural Earth / Wikidata / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#history-of-australia',
  area:{id:'æ',name:['History of Australia','Geschichte Australiens'],view:[134,-27,4.2]},
  closeUps:[[144.87,-37.89,145.05,-37.74,16000],[112,-44,154,-9,480],[151.15,-33.91,151.27,-33.82,16000]],
  span:[-63000,2026],box:[112.8,-43.8,153.8,-9.2],routes:'australia',
  related:['empire','colonies','expansion','britain','antarctica','naval','depression','inventions','ww1','ww2','coldwar'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'australia','australia',Infinity))
}
