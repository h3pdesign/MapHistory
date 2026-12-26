export default {
  id:'uboats',year:1914,group:'modern',label:['U-boats · in both World Wars','U-Boote · in beiden Weltkriegen'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#u-boats',
  area:{id:'ŭ',name:['U-boats 1914–1945','U-Boote 1914–1945'],view:[-22,50,2.4],years:[1914,1945]},
  // The boats lie over the maps of both wars and never replace them.
  span:[1914,1945],box:[-180,-60,180,84],over:true,routes:'uboats',
  navies:['#navies','The navies compared','Die Flotten im Vergleich'],
  overview:['#worldwars','Overview of the World Wars','Überblick über die Weltkriege'],
  related:['ww1','ww2','naval','germany','britain','usa','canada','ideologies'],
  load:()=>import('../uboatsMap.js').then(m=>draw=>m.uboatsMap(draw))
}
