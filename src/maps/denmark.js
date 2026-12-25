export default {
  id:'denmark',year:965,theme:'countries',group:'medieval',label:['Danish history · Denmark through the ages','Dänische Geschichte · Dänemark im Wandel der Zeit'],
  author:'geoBoundaries · Viabundus · OpenStreetMap · Wikidata',credit:'geoBoundaries / Viabundus / © OpenStreetMap / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#denmark',
  area:{id:'6',name:['Denmark','Dänemark'],view:[11.2,56,20]},
  // Close zoom in Denmark, Schleswig and Scania, where the relief is fine.
  closeUps:[[7.9,54.35,15.3,57.85,16000]],
  span:[-11000,2026],box:[7.9,54.3,15.3,57.9],routes:'denmark',related:['vikings','medieval','renaissance','thirty','northern','napoleon','ww1','ww2'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'denmark'))
}
