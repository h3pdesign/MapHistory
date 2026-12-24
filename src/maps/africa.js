export default {
  id:'africa',year:-790,group:'ancient',label:['800 BCE–1900 · African kingdoms','800 v. Chr.–1900 · Afrikanische Reiche'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#african-kingdoms',
  area:{id:'F',name:['African kingdoms','Afrikanische Reiche'],view:[17,4,1.75]},
  closeUps:[[-19,-36,52,23,480]],
  span:[-790,1900],box:[-17.5,-23.3,45.4,31.6],routes:'africa',
  load:()=>import('../africaMap.js').then(m=>m.africaMap)
}
