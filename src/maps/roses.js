export default {
  id:'roses',year:1455,group:'medieval',label:['1455–1487 · Wars of the Roses','1455–1487 · Rosenkriege'],
  author:'Natural Earth · GSHHG · OpenHistoricalMap · Cliopatria',credit:'Natural Earth / GSHHG / OpenHistoricalMap / Cliopatria',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#wars-of-the-roses',
  area:{id:'õ',name:['Wars of the Roses','Rosenkriege'],view:[-2.4,53.2,20],years:[1455,1487]},
  span:[1455,1487],box:[-11,49.2,2.6,56.2],routes:'roses',
  related:['britain','hundred','gallia','medieval','renaissance'],
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'roses',1455,true,true))
}
