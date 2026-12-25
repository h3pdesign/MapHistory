export default {
  id:'danishcolonies',year:1755,theme:'countries',group:'modern',label:['1616 to today · Danish and Brandenburg colonies','1616 bis heute · Dänische und Brandenburger Kolonien'],
  author:'OpenStreetMap · Copernicus · Cliopatria · MapHistory',credit:'© OpenStreetMap / Overture Maps / Copernicus DEM (© DLR, Airbus) / Cliopatria / MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#danish-and-brandenburg-colonies',
  area:{id:'ď',name:['Danish and Brandenburg colonies','Dänische und Brandenburger Kolonien'],view:[-20,25,2]},
  // The sites lie over the maps of their time and never replace them.
  span:[1616,2026],box:[-90,-60,130,84],over:true,aqueducts:false,routes:'danishcolonies',
  closeUps:[[-65.12,17.64,-64.53,18.43,60000],[79.82,11,79.87,11.05,60000],[88.32,22.73,88.365,22.775,60000],[-2.16,4.72,1.01,5.98,60000],[-52.2,64.05,-51.68,64.2,40000]],
  related:['colonies','denmark','prussia','pirates','expansion','africa','india','vikings','norse','arctic','empire','naval'],
  load:()=>import('../danishColonies.js').then(m=>draw=>m.danishColonies(draw))
}
