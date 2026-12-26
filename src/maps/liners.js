export default {
  id:'liners',year:1912,theme:'culture',group:'modern',label:['Famous ocean liners · 1838 to today','Berühmte Ozeanliner · 1838 bis heute'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#famous-ocean-liners',
  area:{id:'ł',name:['Famous ocean liners','Berühmte Ozeanliner'],view:[-32,44,2.3],years:[1838,2026]},
  // Ports, shipyards and voyages lie over the borders of their time.
  span:[1838,2026],over:true,routes:'liners',
  related:['steam','inventions','empire','uboats','usa','canada','germany','ideologies'],
  load:()=>import('../linersMap.js').then(m=>draw=>m.linersMap(draw))
}
