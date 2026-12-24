export default {
  id:'ottoman',year:1453,group:'modern',label:['1299–1699 · Ottoman Empire','1299–1699 · Osmanisches Reich'],
  author:'Cliopatria · OpenStreetMap',credit:'Cliopatria · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory#byzantium-and-the-ottoman-empire',
  area:{id:'3',name:['Ottoman Empire','Osmanisches Reich'],view:[27,38,3.6]},
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'ottoman',1683))
}
