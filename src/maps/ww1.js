export default {
  id:'ww1',year:1914,group:'modern',label:['1914 · First World War','1914 · Erster Weltkrieg'],
  author:'Natural Earth · geoBoundaries',credit:'geoBoundaries · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory#world-wars',
  area:{id:'1',name:['First World War','Erster Weltkrieg'],view:[18,48,3],years:[1914,1918]},
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'ww1',1914))
}
