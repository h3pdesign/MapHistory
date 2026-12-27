export default {
  id:'canada',year:1885,theme:'countries',group:'modern',label:['1000–today · Canada','1000–heute · Kanada'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#canada',
  area:{id:'ö',name:['Canada','Kanada'],view:[-92,57,2.3]},
  span:[1604,2026],box:[-172,37,-11,84],land:[-141,42,-52,84],routes:'canada',
  closeUps:[[-73.66,45.43,-73.45,45.58,16000],[-75.78,45.36,-75.61,45.49,16000],[-71.31,46.75,-71.11,46.88,16000],[-81,41.5,-69,49,240],[-68,43,-52,52,160]],
  related:['vikings','gallia','empire','sevenyears','revolution','arctic','russia','ww1','ww2','usa','natives'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'canada',12))
}
