export default {
  id:'norse',year:1000,theme:'countries',group:'medieval',label:['870 to 1450 · Vikings settle Iceland and Greenland','870 bis 1450 · Wikinger besiedeln Island und Grönland'],
  author:'TransIce · MapHistory',credit:'© TransIce project (CC BY 4.0) / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#norse-iceland-and-greenland',
  area:{id:'ð',name:['Norse Iceland and Greenland','Island und Grönland der Wikinger'],view:[-33,64,14]},
  // The sites lie over the maps of their time and never replace them.
  span:[870,1450],box:[-57.5,51,-13,73.5],over:true,aqueducts:false,routes:'norse',
  related:['vikings','denmark','canada','arctic','natives','christianity','orders','medieval','hanse','reformation'],
  load:()=>import('../norseMap.js').then(m=>draw=>m.norseMap(draw))
}
