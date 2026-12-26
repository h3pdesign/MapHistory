export default {
  id:'ww1',year:1914,group:'modern',label:['1914 · First World War','1914 · Erster Weltkrieg'],
  author:'Natural Earth · geoBoundaries',credit:'geoBoundaries · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#world-wars',
  area:{id:'1',name:['First World War','Erster Weltkrieg'],view:[18,48,3],years:[1914,1918]},
  span:[1914,1918],box:[-180,-60,180,84],routes:'ww1',
  overview:['#worldwars?war=1','Overview of the World Wars','Überblick über die Weltkriege'],
  navies:['#navies?war=1','The navies compared','Die Flotten im Vergleich'],
  armies:['#armies?war=1','The armies compared','Die Armeen im Vergleich'],
  related:['ww2','britain','prussia','russia'],
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'ww1',1914,true))
}
