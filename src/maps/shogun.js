export default {
  id:'shogun',year:1600,group:'medieval',label:['Shoguns and samurai · 1185 to 1868','Shōgune und Samurai · 1185 bis 1868'],
  author:'Overture Maps · OpenStreetMap · Wikidata',credit:'Overture Maps / © OpenStreetMap / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#japan-and-the-shoguns',
  area:{id:'t',name:['Shoguns of Japan','Shōgune Japans'],view:[136,35.4,17],years:[1185,1869]},
  closeUps:[[129,30.9,146,45.6,16000]],
  span:[1185,1869],joined:true,box:[129,30.9,142.2,41.6],routes:'shogun',lineage:['shoguns','All shoguns and their families','Alle Shōgune und ihre Familien'],related:['japan','korea','mongols','expansion'],
  // The map of Japan shows the same campaigns, so the view of all maps leaves this one out. The close views are those of the map of Japan.
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'shogun','japan'))
}
