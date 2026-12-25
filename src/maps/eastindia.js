export default {
  id:'eastindia',year:1600,group:'modern',label:['1600–1874 · East India Company','1600–1874 · Ostindien-Kompanie'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · Natural Earth · MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#east-india-company',
  area:{id:'ē',name:['East India Company','Ostindien-Kompanie'],view:[75,17,2.2],years:[1600,1857]},
  // Its lands stand on the maps of India and the empires, which it never replaces.
  span:[1600,1874],box:[-20,-40,145,56],over:true,aqueducts:false,routes:'eastindia',
  related:['empire','india','expansion','danishcolonies','colonies','sevenyears','sthelena','modernchina','iran','siam','japan','netherlands','britain','louis','revolution','napoleon','africa','naval','pirates'],
  load:()=>import('../eastIndiaMap.js').then(m=>draw=>m.eastIndiaMap(draw))
}
