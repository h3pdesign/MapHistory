export default {
  id:'inca',year:1530,group:'medieval',label:['1530 · Inca Empire','1530 · Inkareich'],
  author:'OpenStreetMap · UNESCO · Cliopatria',credit:'© OpenStreetMap · UNESCO · Cliopatria',source:'https://github.com/h3pdesign/MapHistory#inca-empire',
  area:{id:'I',name:['Inca','Inka'],view:[-73,-14.5,3]},
  closeUps:[[-82,-36,-62,2.5,16000]],
  load:()=>import('../siteMap.js').then(m=>draw=>m.siteMap(draw,'inca'))
}
