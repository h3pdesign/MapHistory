export default {
  id:'aztec',year:1519,group:'medieval',label:['1519 · Aztec Empire','1519 · Aztekenreich'],
  author:'OpenStreetMap · Cliopatria',credit:'© OpenStreetMap · Cliopatria',source:'https://github.com/h3pdesign/MapHistory#aztec-empire',
  area:{id:'Z',name:['Aztecs','Azteken'],view:[-98.3,18.6,13]},
  closeUps:[[-105,14,-94,23,16000]],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'aztec'))
}
