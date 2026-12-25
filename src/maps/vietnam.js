export default {
  id:'vietnam',year:1968,group:'modern',label:['1945–1975 · Vietnam War','1945–1975 · Vietnamkrieg'],
  author:'Natural Earth · after CIA maps',credit:'MapHistory, after declassified CIA maps',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#vietnam-war',
  area:{id:'â',name:['Vietnam War','Vietnamkrieg'],view:[106,15.6,7.5],years:[1945,1975]},
  span:[1945,1975],box:[97,8,110,24],routes:'vietnam',
  related:['coldwar','gallia','colonies','usa','modernchina','siam','korea','australia','ww2'],
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'vietnam',1945,true,true))
}
