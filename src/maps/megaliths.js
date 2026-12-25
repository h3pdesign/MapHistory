export default {
  id:'megaliths',year:-3000,theme:'culture',group:'ancient',label:['Megalithic sites worldwide','Megalithische Stätten der Welt'],
  author:'OpenStreetMap · Wikidata · National Monuments Service · Historic England',credit:'© OpenStreetMap / Wikidata / National Monuments Service / © Historic England / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#megalithic-sites',
  area:{id:'m',name:['Megalithic sites','Megalithische Stätten'],view:[4,47,5],years:[-5000,-1500]},
  // City plans of these years only, such as Stonehenge. Aqueducts belong to later times.
  closeUps:[[-180,-60,180,75,20000],[-1.875,51.155,-1.755,51.215,250000]],plans:[-9600,-1000],aqueducts:false,
  span:[-9600,1700],over:true,
  related:['britain','denmark','gallia','germany','egypt','mesopotamia','phoenicia','india','china','africa'],
  load:()=>import('../megalithMap.js').then(m=>draw=>m.megalithMap(draw))
}
