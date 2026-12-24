export default {
  id:'expansion',year:1492,group:'modern',label:['1415–1800 · Spanish, Portuguese and Dutch expansion','1415–1800 · Spanische, portugiesische und niederländische Expansion'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#spanish-portuguese-and-dutch-expansion',
  area:{id:'i',name:['Spanish, Portuguese and Dutch expansion','Spanische, portugiesische und niederländische Expansion'],view:[-28,12,1.35],years:[1415,1794]},
  span:[1415,1800],box:[-180,-57,180,60],land:[-120,-45,-34,24],routes:'expansion',
  related:['renaissance','aztec','maya','inca','africa','india','china','ottoman','sevenyears','revolution','britain'],
  load:()=>import('../colonialMap.js').then(m=>draw=>m.colonialMap(draw,'expansion'))
}
