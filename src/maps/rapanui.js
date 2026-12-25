export default {
  id:'rapanui',year:1300,theme:'countries',group:'medieval',label:['1200 to today · Easter Island','1200 bis heute · Osterinsel'],
  author:'OpenStreetMap · DiNapoli and others · Davis and others · MapHistory',credit:'© OpenStreetMap / Overture Maps / DiNapoli et al. / Davis et al. / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#easter-island',
  area:{id:'ā',name:['Easter Island (Rapa Nui)','Osterinsel (Rapa Nui)'],view:[-109.347,-27.13,800]},
  // The sites lie over the maps of their time and never replace them.
  span:[1200,2026],box:[-109.47,-27.22,-109.21,-27.04],over:true,aqueducts:false,
  closeUps:[[-109.47,-27.22,-109.21,-27.04,60000]],
  related:['megaliths','expansion','colonies','bolivar','ww1','coldwar'],
  load:()=>import('../rapanuiMap.js').then(m=>draw=>m.rapanuiMap(draw))
}
