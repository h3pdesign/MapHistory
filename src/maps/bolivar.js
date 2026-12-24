export default {
  id:'bolivar',year:1810,group:'modern',label:['1776–1830 · South American independence','1776–1830 · Südamerikas Unabhängigkeit'],
  author:'Natural Earth',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#south-american-wars-of-independence',
  area:{id:'b',name:['South American independence','Südamerikas Unabhängigkeit'],view:[-64,-12.5,2.4],years:[1810,1830]},
  span:[1776,1830],box:[-85,-56,-34,16],routes:'bolivar',
  related:['expansion','empire','revolution','france','napoleon','pirates','inca'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'bolivar'))
}
