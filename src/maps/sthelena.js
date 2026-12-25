export default {
  id:'sthelena',year:1815,theme:'countries',group:'modern',label:['1502 to today · St Helena and Napoleon’s exile','1502 bis heute · St. Helena und Napoleons Exil'],
  author:'OpenStreetMap · Copernicus · MapHistory',credit:'© OpenStreetMap / Overture Maps / Copernicus DEM (© DLR, Airbus) / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#st-helena',
  area:{id:'ĥ',name:['St Helena','St. Helena'],view:[-5.712,-15.965,900]},
  // The sites lie over the maps of their time and never replace them.
  span:[1502,2026],box:[-5.81,-16.05,-5.62,-15.88],over:true,aqueducts:false,routes:'sthelena',
  closeUps:[[-5.81,-16.05,-5.62,-15.88,60000]],
  related:['napoleon','gallia','empire','expansion','netherlands','colonies','africa','naval','ww2'],
  load:()=>import('../sthelenaMap.js').then(m=>draw=>m.sthelenaMap(draw))
}
