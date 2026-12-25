export default {
  id:'canada',year:1885,theme:'countries',group:'modern',label:['1000–today · Canada','1000–heute · Kanada'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#canada',
  area:{id:'ö',name:['Canada','Kanada'],view:[-92,57,2.3]},
  span:[1604,2026],box:[-172,37,-11,84],land:[-141,42,-52,84],routes:'canada',
  closeUps:[[-81,41.5,-69,49,240],[-68,43,-52,52,160]],
  related:['vikings','gallia','empire','sevenyears','revolution','arctic','russia','ww1','ww2','usa','natives'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'canada',12))
}
