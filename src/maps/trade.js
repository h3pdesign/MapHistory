export default {
  id:'trade',year:1866,theme:'sea',group:'modern',label:['World trade · 3000 BCE to today','Welthandel · 3000 v. Chr. bis heute'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#world-trade',
  area:{id:'ť',name:['World trade','Welthandel'],view:[40,18,1.2],years:[-3000,2026]},
  // Ports, straits and routes lie over the borders of their time.
  span:[-3000,2026],over:true,routes:'trade',
  related:['phoenicia','hanse','venice','mongols','india','africa','expansion','eastindia','danishcolonies','colonies','empire','pirates','usa','steam','liners','depression','mideast','modernchina'],
  load:()=>import('../tradeMap.js').then(m=>draw=>m.tradeMap(draw))
}
