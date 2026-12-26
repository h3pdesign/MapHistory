export default {
  id:'greece',year:-800,group:'ancient',label:['1100–30 BCE · Greek world','1100–30 v. Chr. · Griechische Welt'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#greek-world',
  overview:['#civilisations?civ=greece','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'G',name:['Greek world','Griechische Welt'],view:[26,37,5]},
  span:[-800,-146],joined:true,
  load:()=>import('../greekMap.js').then(m=>m.greekMap)
}
