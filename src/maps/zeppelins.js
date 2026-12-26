export default {
  id:'zeppelins',year:1929,theme:'technology',group:'modern',label:['Zeppelins and airships · 1900 to 1940','Zeppeline und Luftschiffe · 1900 bis 1940'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/zeppelins.md',
  area:{id:'ž',name:['Zeppelins and airships','Zeppeline und Luftschiffe'],view:[-4,48,4],years:[1900,1940]},
  overview:['#worldwars?war=1','Overview of the World Wars','Überblick über die Weltkriege'],
  // Bases, losses and flights lie over the borders of their time.
  span:[1900,1940],over:true,routes:'zeppelins',
  related:['inventions','inventors','ww1','liners','depression','ideologies','germany','bombing'],
  load:()=>import('../zeppelinsMap.js').then(m=>draw=>m.zeppelinsMap(draw))
}
