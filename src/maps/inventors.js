export default {
  id:'inventors',year:1886,theme:'technology',group:'modern',label:['1800–1945 · German inventors','1800–1945 · Deutsche Erfinder'],
  author:'MapHistory · Deutsche Biographie',credit:'MapHistory / Deutsche Biographie',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#german-inventors',
  area:{id:'ŝ',name:['German inventors','Deutsche Erfinder'],view:[10,50.8,13],years:[1871,1914]},
  // Berlin has several works close together.
  closeUps:[[5.5,46.5,15.5,55,900]],
  // The people lie over the maps of their time and never replace them.
  span:[1800,1945],over:true,
  related:['inventions','fairs','germany','prussia','ww1','ww2','ideologies','depression','britain','russia','usa'],
  load:()=>import('../inventorsMap.js').then(m=>draw=>m.inventorsMap(draw))
}
