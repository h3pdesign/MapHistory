export default {
  id:'northern',year:1700,group:'modern',label:['1700–1721 · Great Northern War','1700–1721 · Großer Nordischer Krieg'],
  author:'Seshat · Natural Earth · MapHistory',credit:'Seshat / MapHistory',source:'https://github.com/h3pdesign/MapHistory#great-northern-war',
  area:{id:'Q',name:['Great Northern War','Großer Nordischer Krieg'],view:[23,56.5,3.6]},
  closeUps:[[4,43,48,71,480]],
  load:()=>import('../statesMap.js').then(m=>draw=>m.statesMap(draw,'northern'))
}
