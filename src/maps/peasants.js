export default {
  id:'peasants',year:1525,group:'modern',label:['1524–1526 · Peasants’ War','1524–1526 · Bauernkrieg'],
  author:'MapHistory · OpenHistoricalMap',credit:'MapHistory / OpenHistoricalMap',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#peasants-war',
  area:{id:'ß',name:['Peasants’ War','Bauernkrieg 1525'],view:[10.3,49,13]},
  closeUps:[[5.5,45.5,16.5,52,480]],
  span:[1524,1526],box:[5.5,45.2,16,52],routes:'peasants',
  related:['germany','reformation','renaissance','habsburg','thirty'],
  load:()=>import('../peasantsMap.js').then(m=>draw=>m.peasantsMap(draw))
}
