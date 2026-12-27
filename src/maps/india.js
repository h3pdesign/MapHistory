export default {
  id:'india',year:-321,theme:'countries',group:'ancient',label:['2600 BCE–1707 · India','2600 v. Chr.–1707 · Indien'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#india',
  overview:['#civilisations?civ=india','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'J',name:['India','Indien'],view:[79,23,4.2]},
  closeUps:[[77.1,28.5,77.35,28.75,16000],[88.25,22.45,88.45,22.68,16000]],
  span:[-2600,1707],box:[40,5.9,96.6,43.6],routes:'india',
  load:()=>import('../indiaMap.js').then(m=>m.indiaMap)
}
