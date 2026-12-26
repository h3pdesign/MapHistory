export default {
  id:'phoenicia',year:-1100,group:'ancient',label:['1100–146 BCE · Phoenicians, Greeks and Carthage','1100–146 v. Chr. · Phönizier, Griechen und Karthago'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#phoenicians-greek-colonies-and-carthage',
  overview:['#civilisations?civ=phoenicia','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'H',name:['Phoenicians, Greeks, Carthage','Phönizier, Griechen, Karthago'],view:[14,38.5,3.6]},
  span:[-1100,-146],box:[-9.8,30.5,42,47.5],routes:'phoenicia',
  related:['greece','rome200','africa'],
  load:()=>import('../phoeniciaMap.js').then(m=>m.phoeniciaMap)
}
