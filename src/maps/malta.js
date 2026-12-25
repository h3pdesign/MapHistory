export default {
  id:'malta',year:-3600,theme:'countries',group:'ancient',label:['6500 BCE to today · Malta','6500 v. Chr. bis heute · Malta'],
  author:'Wikidata · OpenStreetMap · Megalithic Portal · MapHistory',credit:'© OpenStreetMap / Overture Maps / Wikidata / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#malta',
  area:{id:'à',name:['Malta','Malta'],view:[14.39,35.94,400]},
  // The sites lie over the maps of their time and never replace them.
  span:[-6500,2026],box:[14.17,35.78,14.6,36.1],over:true,aqueducts:false,
  closeUps:[[14.17,35.78,14.6,36.1,60000]],
  related:['megaliths','phoenicia','rome200','christianity','caliphates','medieval','crusades','orders','ottoman','renaissance','naval','wrecks','napoleon','empire','ww2'],
  load:()=>import('../maltaMap.js').then(m=>draw=>m.maltaMap(draw))
}
