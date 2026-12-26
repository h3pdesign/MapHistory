export default {
  id:'minoans',year:-2990,group:'ancient',label:['3000–1100 BCE · Minoan world','3000–1100 v. Chr. · Minoische Welt'],
  author:'Natural Earth · Pleiades · MapHistory',credit:'Pleiades · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#minoan-world',
  overview:['#civilisations?civ=minoans','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'v',name:['Minoan world','Minoische Welt'],view:[25.6,36.2,16],years:[-3000,-1100]},
  // Ground plans need a closer zoom than towns do.
  closeUps:[[23.2,34.7,26.5,35.8,40000],[25.145,35.285,25.18,35.312,120000],[24.78,35.04,24.83,35.07,120000],[25.47,35.28,25.51,35.305,120000],[26.245,35.088,26.275,35.108,120000],[25.39,36.342,25.418,36.362,120000]],
  span:[-3000,-1100],box:[20.2,34.7,28.5,39.7],routes:'minoans',
  related:['greece','egypt','phoenicia','mesopotamia','hittites','wrecks'],
  load:()=>import('../minoanMap.js').then(m=>m.minoanMap)
}
