export default {
  id:'africa',year:-790,theme:'countries',group:'ancient',label:['800 BCE–today · Africa','800 v. Chr.–heute · Afrika'],
  author:'OpenHistoricalMap · Cliopatria · Natural Earth',credit:'OpenHistoricalMap · Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#african-kingdoms',
  overview:['#civilisations?civ=kush','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'F',name:['Africa','Afrika'],view:[17,4,1.75]},
  closeUps:[[-19,-36,52,23,480]],
  span:[-790,2026],box:[-25.4,-34.9,57.8,37.4],routes:'africa',
  load:()=>import('../africaMap.js').then(m=>m.africaMap)
}
