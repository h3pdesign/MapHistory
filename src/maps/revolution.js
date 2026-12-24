export default {
  id:'revolution',year:1775,group:'modern',label:['1775–1783 · American War of Independence','1775–1783 · Amerikanischer Unabhängigkeitskrieg'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#american-war-of-independence',
  area:{id:'W',name:['American War of Independence','Amerikanischer Unabhängigkeitskrieg'],view:[-76.5,38.6,5.2]},
  closeUps:[[-93,24,-59,50,480]],
  span:[1763,1783],box:[-93,24.6,-59.7,50],routes:'revolution',
  related:['france','civilwar','britain'],
  load:()=>import('../statesMap.js').then(m=>draw=>m.statesMap(draw,'revolution',{tints:['#c98a63','#8faa6c','#d6b85f','#7fa48f','#b78fa6','#a84a43'],pale:5}))
}
