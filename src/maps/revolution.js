export default {
  id:'revolution',year:1775,group:'modern',label:['1775–1783 · American War of Independence','1775–1783 · Amerikanischer Unabhängigkeitskrieg'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory#american-war-of-independence',
  area:{id:'W',name:['American War of Independence','Amerikanischer Unabhängigkeitskrieg'],view:[-76.5,38.6,5.2]},
  closeUps:[[-93,24,-59,50,480]],
  load:()=>import('../revolutionMap.js').then(m=>m.revolutionMap)
}
