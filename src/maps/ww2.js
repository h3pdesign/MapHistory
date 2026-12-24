export default {
  id:'ww2',year:1939,group:'modern',label:['1939 · Second World War','1939 · Zweiter Weltkrieg'],
  author:'Natural Earth · geoBoundaries',credit:'geoBoundaries · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory#world-wars',
  area:{id:'2',name:['Second World War','Zweiter Weltkrieg'],view:[20,48,3],years:[1937,1945]},
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'ww2',1939))
}
