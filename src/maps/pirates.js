export default {
  id:'pirates',year:1700,group:'modern',label:['1523–1830 · Pirates of the Caribbean','1523–1830 · Piraten der Karibik'],
  author:'Natural Earth',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#pirates-of-the-caribbean',
  area:{id:'c',name:['Pirates of the Caribbean','Piraten der Karibik'],view:[-75,18.5,6.4],years:[1690,1730]},
  // Opens with the golden age of piracy. All years together show more than 70 voyages at once.
  closeUps:[[-98,7,-58,31,480]],
  span:[1523,1830],box:[-98,7,-58,36.6],routes:'pirates',
  related:['renaissance','aztec','maya','sevenyears','revolution','denmark','louis','africa','india','britain','expansion','empire'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'pirates'))
}
