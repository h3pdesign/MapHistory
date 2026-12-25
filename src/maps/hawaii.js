export default {
  id:'hawaii',year:1795,theme:'countries',group:'modern',label:['1200 to today · Hawaii','1200 bis heute · Hawaii'],
  author:'OpenStreetMap · Wikidata · MapHistory',credit:'© OpenStreetMap / Overture Maps / Wikidata / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#hawaii',
  area:{id:'ħ',name:['Hawaii','Hawaii'],view:[-157.4,20.6,34]},
  // The sites lie over the maps of their time and never replace them.
  span:[1200,2026],box:[-160.6,18.8,-154.7,22.35],over:true,aqueducts:false,routes:'hawaii',
  closeUps:[[-160.6,18.8,-154.7,22.35,60000]],
  related:['tahiti','rapanui','usa','empire','russia','japan','megaliths','ww2','coldwar','inventions'],
  load:()=>import('../hawaiiMap.js').then(m=>draw=>m.hawaiiMap(draw))
}
