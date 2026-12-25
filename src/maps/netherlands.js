export default {
  id:'netherlands',year:1650,theme:'countries',group:'modern',label:['History of the Netherlands · Republic to today','Geschichte der Niederlande · Republik bis heute'],
  author:'geoBoundaries · Viabundus · M. R. Groenhuijzen · Overture Maps · Wikidata',credit:'geoBoundaries (CC BY 4.0) · Viabundus (CC BY 4.0) · Groenhuijzen, Zenodo 25073721 (CC BY 4.0) · GSHHG (LGPL) · © OpenStreetMap contributors, Overture Maps (ODbL) · Wikidata (CC0)',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#netherlands',
  // The whole history of the Netherlands: borders, coast and polders by year, towns, routes, events.
  area:{id:'ë',name:['Netherlands','Niederlande'],view:[4.9,51.6,35]},
  closeUps:[[2.3,49.4,7.4,53.7,16000]],
  span:[-9000,2026],box:[2.3,49.4,7.4,53.7],routes:'netherlands',related:['rome200','vikings','christianity','medieval','hundred','renaissance','habsburg','thirty','louis','expansion','colonies','france','napoleon','germany','gallia','britain','empire','japan','ww1','ww2','coldwar'],
  load:()=>import('../kingdomMap.js').then(m=>draw=>m.kingdomMap(draw,'netherlands'))
}
