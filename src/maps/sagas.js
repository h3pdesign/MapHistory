export default {
  id:'sagas',year:1000,theme:'culture',group:'medieval',label:['Norse sagas · heroes, kings and Icelanders','Nordische Sagas · Helden, Könige und Isländer'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#norse-sagas',
  area:{id:'þ',name:['Norse sagas','Nordische Sagas'],view:[-6,58,5]},
  // The journeys lie over the maps of their time and never replace them.
  span:[320,1171],box:[-60,31,46,73],over:true,aqueducts:false,routes:'sagas',
  related:['vikings','norse','migrations','denmark','britain','germany','byzantium','russia','culture'],
  load:()=>import('../sagasMap.js').then(m=>draw=>m.sagasMap(draw))
}
