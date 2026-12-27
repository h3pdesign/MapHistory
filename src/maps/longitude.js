export default {
  id:'longitude',year:1761,theme:'sea',group:'modern',label:['Finding the longitude · 150 BCE to today','Die Suche nach dem Längengrad · 150 v. Chr. bis heute'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#finding-the-longitude',
  area:{id:'ľ',name:['Finding the longitude','Suche nach dem Längengrad'],view:[-28,28,1.5],years:[1700,1800]},
  // Meridians and voyages lie over the borders of their time.
  span:[-150,2026],over:true,routes:'longitude',
  related:['science','inventions','enlightenment','expansion','netherlands','louis','britain','empire','eastindia','naval','tahiti','sthelena','australia','trade','liners'],
  load:()=>import('../longitudeMap.js').then(m=>draw=>m.longitudeMap(draw))
}
