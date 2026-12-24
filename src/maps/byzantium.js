export default {
  id:'byzantium',year:565,group:'medieval',label:['330–1453 · Byzantine Empire','330–1453 · Byzantinisches Reich'],
  author:'Cliopatria · OpenStreetMap',credit:'Cliopatria · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory#byzantium-and-the-ottoman-empire',
  area:{id:'B',name:['Byzantine Empire','Byzantinisches Reich'],view:[26,38.5,4.6]},
  // The plan of Constantinople.
  closeUps:[[28.8,40.9,29.15,41.15,16000]],
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'byzantium',565))
}
