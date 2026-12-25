export default {
  id:'mongols',year:1206,group:'medieval',label:['1162–1758 · Mongols, Timur and the Silk Road','1162–1758 · Mongolen, Timur und Seidenstraße'],
  author:'OpenHistoricalMap · Cliopatria · Kovács · MapHistory',credit:'OpenHistoricalMap · Cliopatria · Kovács · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#mongols-timur-and-the-silk-road',
  area:{id:'K',name:['Mongols, Timur & Silk Road','Mongolen, Timur & Seidenstraße'],view:[76,42,1.9]},
  fill:3,span:[1162,1758],box:[14,-9.5,142.1,66],routes:'mongols',
  related:['china','india','russia','iran','ottoman','greatwall'],
  load:()=>import('../mongolMap.js').then(m=>m.mongolMap)
}
