export default {
  id:'northern',year:1700,group:'modern',label:['1700–1721 · Great Northern War','1700–1721 · Großer Nordischer Krieg'],
  author:'OpenHistoricalMap · Seshat · Natural Earth · MapHistory',credit:'OpenHistoricalMap / Seshat / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#great-northern-war',
  area:{id:'Q',name:['Great Northern War','Großer Nordischer Krieg'],view:[23,56.5,3.6]},
  closeUps:[[4,43,48,71,480]],
  fill:1,span:[1700,1721],box:[2,43,50,71],routes:'northern',
  related:['louis','denmark','prussia','russia'],
  empire:'line',
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'northern'))
}
