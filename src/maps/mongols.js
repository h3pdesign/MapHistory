export default {
  id:'mongols',year:1206,group:'medieval',label:['1206–1368 · Mongol Empire and Silk Road','1206–1368 · Mongolenreich und Seidenstraße'],
  author:'Cliopatria · Kovács · MapHistory',credit:'Cliopatria · Kovács · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#mongol-empire-and-silk-road',
  area:{id:'K',name:['Mongol Empire & Silk Road','Mongolenreich & Seidenstraße'],view:[76,42,1.9]},
  span:[1206,1368],box:[14,-9.5,142.1,66],routes:'mongols',
  related:['china','india','russia'],
  load:()=>import('../mongolMap.js').then(m=>m.mongolMap)
}
