export default {
  id:'ideologies',year:1938,group:'modern',label:['1917–1991 · National Socialism and Communism','1917–1991 · Nationalsozialismus und Kommunismus'],
  author:'Natural Earth and OpenHistoricalMap',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#national-socialism-and-communism',
  area:{id:'ý',name:['National Socialism and Communism','Nationalsozialismus und Kommunismus'],view:[24,52,3],years:[1917,1991]},
  // The world wars and the Cold War have maps of their own, so all regions show this one between them.
  span:[1919,1936],box:[-180,-60,180,84],routes:'ideologies',
  related:['ww1','ww2','coldwar','germany','russia','prussia','depression','modernchina','vietnam','siam','korea','gallia','mideast'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'ideologies'))
}
