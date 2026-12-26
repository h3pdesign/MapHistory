export default {
  id:'enlightenment',year:1784,theme:'culture',group:'modern',label:['1687–1804 · The Enlightenment','1687–1804 · Die Aufklärung'],
  author:'MapHistory · Deutsche Biographie · Stanford Encyclopedia of Philosophy',credit:'MapHistory / Deutsche Biographie / SEP',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#the-enlightenment',
  area:{id:'ą',name:['The Enlightenment','Aufklärung'],view:[8.5,50,10],years:[1750,1784]},
  closeUps:[[-9.5,36,31,60.5,480]],
  // The people lie over the maps of their time and never replace them.
  span:[1687,1804],over:true,routes:'enlightenment',
  related:['weimar','france','revolution','usa','prussia','germany','gallia','britain','habsburg','russia','denmark','switzerland','louis','sevenyears','inventions','culture'],
  load:()=>import('../weimarMap.js').then(m=>draw=>m.weimarMap(draw,'enlightenment'))
}
