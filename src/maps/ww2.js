export default {
  id:'ww2',year:1939,group:'modern',label:['1939 · Second World War','1939 · Zweiter Weltkrieg'],
  author:'Natural Earth · geoBoundaries',credit:'geoBoundaries · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#world-wars',
  area:{id:'2',name:['Second World War','Zweiter Weltkrieg'],view:[20,48,3],years:[1937,1945]},
  span:[1937,1945],box:[-180,-60,180,84],routes:'ww2',
  overview:['#worldwars?war=2','Overview of the World Wars','Überblick über die Weltkriege'],
  navies:['#navies?war=2','The navies compared','Die Flotten im Vergleich'],
  armies:['#armies?war=2','The armies compared','Die Armeen im Vergleich'],
  related:['britain','denmark','russia'],
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'ww2',1939,true))
}
