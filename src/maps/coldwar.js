export default {
  id:'coldwar',year:1962,group:'modern',label:['1945–1991 · Cold War','1945–1991 · Kalter Krieg'],
  author:'Natural Earth',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#cold-war',
  area:{id:'ç',name:['Cold War','Kalter Krieg'],view:[25,45,1],years:[1945,1991]},
  span:[1946,1991],box:[-180,-60,180,84],routes:'coldwar',
  related:['ww2','korea','germany','russia','siam','empire','usa','canada','mideast'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'coldwar'))
}
