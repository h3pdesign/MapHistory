export default {
  id:'korea',year:1443,theme:'countries',group:'medieval',label:['Korean history · Korea through the ages','Koreanische Geschichte · Korea im Wandel der Zeit'],
  author:'OpenStreetMap · Overture Maps · Wikidata',credit:'© OpenStreetMap / Overture Maps / Wikidata / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#korean-history',
  overview:['#civilisations?civ=korea','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'o',name:['Korea','Korea'],view:[127.6,38.2,14.5]},
  rivers:[124,33,131,43.1,130],
  // Close zoom in Korea and at the first capitals of Goguryeo and Balhae.
  closeUps:[[124,33,131,43.1,16000],[125,40.8,130,44.4,4000]],
  span:[-1000,2026],box:[119,33,135,46],land:[124,33,131,43.1],routes:'korea',related:['china','mongols','russia','ww2','megaliths','naval'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'korea'))
}
