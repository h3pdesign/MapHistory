export default {
  id:'arctic',year:1893,theme:'countries',group:'modern',label:['1550–today · The Arctic','1550–heute · Die Arktis'],
  author:'NOAA/NSIDC · Natural Earth · MapHistory',credit:'NOAA/NSIDC · Natural Earth · OpenStreetMap · ESA WorldCover · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#arctic-and-antarctica',
  area:{id:'a',name:['Arctic','Arktis'],view:[0,90,2],years:[1550,2026]},
  span:[1550,2026],box:[-180,66,180,90],over:true,related:['vikings','russia','ww2','antarctica'],
  load:()=>import('../polarMap.js').then(m=>m.polarMap('arctic'))
}
