export default {
  id:'napoleon',year:1812,group:'modern',label:['1800–1815 · Napoleonic Europe','1800–1815 · Europa unter Napoleon'],
  author:'Natural Earth',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#napoleonic-europe',
  area:{id:'N',name:['Napoleonic Europe','Europa unter Napoleon'],view:[14,48,4]},
  fill:1,span:[1800,1815],box:[-24.5,22,60,71.2],routes:'napoleon',
  related:['france','sevenyears','britain','denmark','prussia','germany','habsburg','russia','ottoman'],
  navies:['#navies?war=napoleon','The navies compared','Die Flotten im Vergleich'],
  armies:['#armies?war=napoleon','The armies compared','Die Armeen im Vergleich'],
  load:()=>import('../napoleonMap.js').then(m=>m.napoleonMap)
}
