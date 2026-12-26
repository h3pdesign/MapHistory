export default {
  id:'japan',year:1603,theme:'countries',group:'medieval',label:['Japanese history · Japan through the ages','Japanische Geschichte · Japan im Wandel der Zeit'],
  author:'Overture Maps · OpenStreetMap · Natural Earth · Wikidata',credit:'Overture Maps / © OpenStreetMap / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#japan-and-the-shoguns',
  overview:['#civilisations?civ=japan','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'j',name:['Japan','Japan'],view:[137,37,11]},
  closeUps:[[129,30.9,146,45.6,16000]],
  span:[-14000,2026],box:[122.9,24,146,45.6],routes:'japan',lineage:['shoguns','All shoguns and their families','Alle Shōgune und ihre Familien'],related:['shogun','korea','china','mongols','expansion','russia','ww1','ww2','naval'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'japan'))
}
