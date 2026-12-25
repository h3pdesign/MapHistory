export default {
  id:'antarctica',year:1911,theme:'countries',group:'modern',label:['1772–today · Antarctica','1772–heute · Antarktis'],
  author:'REMA/PGC · NOAA/NSIDC · MapHistory',credit:'REMA/PGC (CC BY 4.0) · © OpenStreetMap contributors · NOAA/NSIDC · Greene et al. 2022 · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#arctic-and-antarctica',
  area:{id:'s',name:['Antarctica','Antarktis'],view:[0,-90,2.4],years:[1772,2026]},
  span:[1772,2026],box:[-180,-90,180,-60],over:true,related:['arctic'],
  load:()=>import('../polarMap.js').then(m=>m.polarMap('antarctica'))
}
