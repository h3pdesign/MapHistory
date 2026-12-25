export default {
  id:'stuart',year:1642,group:'modern',label:['1637–1660 · British Civil Wars','1637–1660 · Britische Bürgerkriege'],
  author:'GSHHG · after S. R. Gardiner',credit:'GSHHG / after S. R. Gardiner / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#british-civil-wars',
  area:{id:'á',name:['British Civil Wars','Britische Bürgerkriege'],view:[-3.7,54.6,13],years:[1637,1660]},
  closeUps:[[-11,49.7,2.1,61.1,4000]],
  span:[1637,1660],box:[-11,49.7,2.1,61.1],routes:'stuart',
  related:['britain','thirty','reformation','roses','louis','empire'],
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'stuart',1642,true))
}
