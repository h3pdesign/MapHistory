export default {
  id:'civilwar',year:1861,group:'modern',label:['1861–1865 · American Civil War','1861–1865 · Amerikanischer Bürgerkrieg'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#american-civil-war',
  area:{id:'X',name:['American Civil War','Amerikanischer Bürgerkrieg'],view:[-87.5,36.3,5]},
  closeUps:[[-108,24,-74,50,480]],
  span:[1861,1865],box:[-124.7,24.6,-67,49.4],routes:'civilwar',
  load:()=>import('../statesMap.js').then(m=>draw=>m.statesMap(draw,'civilwar',{tints:['#7d9cc0','#e0c25a','#cf6f55','#a9a58c'],pale:3,key:[
    ['Union states','Staaten der Union'],['Slave states in the Union','Sklavenstaaten in der Union'],['Confederate states','Konföderierte Staaten'],['Territories','Territorien']
  ]}))
}
