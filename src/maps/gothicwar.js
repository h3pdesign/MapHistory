export default {
  id:'gothicwar',year:536,group:'ancient',label:['526–562 · Struggle for Rome','526–562 · Ein Kampf um Rom'],
  author:'GSHHG · after Procopius and T. Hodgkin',credit:'GSHHG / after Procopius, T. Hodgkin / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#struggle-for-rome',
  area:{id:'ŕ',name:['Struggle for Rome · Gothic War','Ein Kampf um Rom · Gotenkrieg'],view:[13,42.1,13],years:[526,562]},
  closeUps:[[6,36,20,47.5,4000]],
  span:[526,562],box:[6,36,20,47.5],routes:'gothicwar',
  related:['migrations','byzantium','christianity','orders'],
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'gothicwar',536,true,true))
}
