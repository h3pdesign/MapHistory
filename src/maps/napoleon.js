export default {
  id:'napoleon',year:1812,group:'modern',label:['1812 · Napoleonic Europe','1812 · Europa unter Napoleon'],
  author:'Natural Earth',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory#napoleonic-europe',
  area:{id:'N',name:['Napoleonic Europe','Europa unter Napoleon'],view:[14,48,4]},
  load:()=>import('../napoleonMap.js').then(m=>m.napoleonMap)
}
