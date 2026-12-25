export default {
  id:'britain',year:1296,theme:'countries',group:'medieval',label:['British and Scottish history · Britain through the ages','Britische und schottische Geschichte · Britannien im Wandel der Zeit'],
  author:'GSHHG · OpenHistoricalMap · Itiner-e · Gough Map study · Atlas of Hillforts · Historic England',credit:'GSHHG / OpenHistoricalMap / Itiner-e / Gough Map study / Atlas of Hillforts / © Historic England / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#britain-and-scotland',
  area:{id:'g',name:['Britain and Scotland','Großbritannien und Schottland'],view:[-4,54.6,12.5]},
  // Close zoom on both islands, down to single walls along Hadrian's Wall and to single stones at Stonehenge.
  closeUps:[[-11,49.7,2.1,61.1,4000],[-2.8,49.1,-1.95,49.75,4000],[-3.3,54.88,-1.4,55.07,80000],[-1.875,51.155,-1.755,51.215,250000]],
  span:[-9000,2026],box:[-11,49.1,2.1,61.1],routes:'britain',related:['rome200','migrations','vikings','medieval','renaissance','sevenyears','revolution','napoleon','ww1','ww2','denmark','louis','france','hundred'],
  load:()=>import('../britainMap.js').then(m=>draw=>m.britainMap(draw))
}
