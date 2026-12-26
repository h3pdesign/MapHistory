export default {
  id:'tahiti',year:1767,theme:'countries',group:'modern',label:['1050 to today · Tahiti','1050 bis heute · Tahiti'],
  author:'OpenStreetMap · Wikidata · MapHistory',credit:'© OpenStreetMap / Overture Maps / Wikidata / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#tahiti-and-the-society-islands',
  overview:['#civilisations?civ=polynesia','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'ţ',name:['Tahiti and the Society Islands','Tahiti und die Gesellschaftsinseln'],view:[-150.6,-17.05,58]},
  // The sites lie over the maps of their time and never replace them.
  span:[1050,2026],box:[-152.4,-18,-149,-16.1],over:true,aqueducts:false,routes:'tahiti',
  closeUps:[[-152.4,-18,-149,-16.1,60000]],
  related:['rapanui','gallia','empire','expansion','colonies','megaliths','ww1','ww2','coldwar'],
  load:()=>import('../tahitiMap.js').then(m=>draw=>m.tahitiMap(draw))
}
