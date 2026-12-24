export default {
  id:'africa',year:-790,group:'ancient',label:['800 BCE–1900 · African kingdoms','800 v. Chr.–1900 · Afrikanische Reiche'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory#african-kingdoms',
  area:{id:'F',name:['African kingdoms','Afrikanische Reiche'],view:[17,4,1.75]},
  closeUps:[[-19,-36,52,23,480]],
  load:()=>import('../africaMap.js').then(m=>m.africaMap)
}
