export default {
  id:'russia',year:1547,theme:'countries',group:'modern',label:['1462–1917 · Russian Empire','1462–1917 · Russisches Reich'],
  author:'OpenHistoricalMap · Cliopatria · Natural Earth · MapHistory',credit:'OpenHistoricalMap · Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#russian-empire',
  area:{id:'r',name:['Russian Empire','Russisches Reich'],view:[88,58,1.9],years:[1462,1917]},
  // Events of other themes reach from Kievan Rus to the Soviet Union, the map from 1462 to 1917.
  // The World Wars continue from 1914 in the view of all maps.
  fill:3,span:[1462,1913],box:[14,34,232,82.5],routes:'russia',related:['mongols','renaissance'],
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'russia',1914,{main:1,most:8,fine:true,
    tints:{1:'#4c8291',2:'#97b8b4'},names:{1:'#1c4a57',2:'#38625f'},
    keys:{1:['Russia','Russland'],2:['Autonomous or protected','Autonom oder unter Schutz']}}))
}
