export default {
  id:'weimar',year:1794,theme:'culture',group:'modern',label:['1749–1832 · Goethe, Schiller and their circle','1749–1832 · Goethe, Schiller und ihr Kreis'],
  author:'MapHistory · Deutsche Biographie',credit:'MapHistory / Deutsche Biographie',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#goethe-schiller-and-their-circle',
  area:{id:'ŵ',name:['Goethe, Schiller and their circle','Goethe, Schiller und ihr Kreis'],view:[10.8,50.9,17],years:[1794,1805]},
  closeUps:[[5.5,45.5,16.5,55,480]],
  // The people lie over the maps of their time and never replace them.
  span:[1749,1832],over:true,routes:'weimar',
  related:['germany','prussia','sevenyears','revolution','napoleon','habsburg','switzerland','inventions'],
  load:()=>import('../weimarMap.js').then(m=>draw=>m.weimarMap(draw))
}
